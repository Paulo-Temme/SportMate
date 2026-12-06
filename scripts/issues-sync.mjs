// Gleicht die Issues auf GitHub mit dem Backlog ab: je Story genau ein Issue, ohne dass jemand es von Hand anlegt.
// Läuft automatisch in der GitHub Action .github/workflows/issues.yml, sobald docs/backlog.md auf develop geändert ist
// (also nach dem Merge eines Pull Requests: das Review des Pull Requests ist die Freigabe).
//
// Regeln:
// - Story ohne Issue → Issue anlegen. Story „umgesetzt“ → Issue gleich geschlossen, Label `nachgetragen`, mit Commits.
// - Story mit Issue → Titel, Text und Labels nachziehen, wenn sich das Backlog geändert hat. Nur Issues mit dem Marker
//   `<!-- sportmate-id: F-XX -->` (vom tracker oder von diesem Skript angelegt); Status wird nie wieder geöffnet.
// - Story „entfernt“ → offenes Issue schließen (nicht geplant). Story ohne Issue und „entfernt“ → nichts anlegen.
// - Zuweisung: Spalte „Wer“ im Backlog → GitHub-Konto aus docs/management/team.md (nur wenn dort eingetragen).
//
// Zweiter Auftrag (--close-merged): Wird ein Pull Request nach develop gemergt, schließt das Skript die Issues, die er mit
// „Closes #12“, „Fixes #12“ oder „Resolves #12“ nennt. GitHub selbst tut das nur bei Merges in den Standard-Branch (main).
//
// Aufruf: node scripts/issues-sync.mjs [--dry-run]
//         node scripts/issues-sync.mjs --close-merged [--dry-run]   (liest den Pull Request aus GITHUB_EVENT_PATH)
//   In der Action: GITHUB_TOKEN und GITHUB_REPOSITORY kommen von GitHub.
//   Lokal ohne Token: zeigt nur, was angelegt würde. Mit Token (GITHUB_TOKEN=$(gh auth token)) und --dry-run:
//   vergleicht mit den echten Issues, ändert aber nichts.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const API = 'https://api.github.com';
const MARKER = /<!--\s*sportmate-id:\s*(F-\d+)\s*-->/;
const STORY_ID = /^F-\d+$/;
const CREATE_PAUSE_MS = 1200; // GitHub begrenzt das schnelle Anlegen vieler Issues hintereinander.

const LABEL_COLORS = {
  story: '1d76db',
  nachgetragen: 'bfdadc',
  'bereich:implementierung': '5319e7',
  'prio:must': 'b60205',
  'prio:should': 'd93f0b',
  'prio:could': 'fbca04',
  'prio:wont': 'cccccc',
  'groesse:S': 'c2e0c6',
  'groesse:M': '7fd3a0',
  'groesse:L': '0e8a16',
};
const EPIC_COLOR = '0052cc';

/** Zerlegt eine Markdown-Tabellenzeile in Zellen. */
function splitRow(line) {
  return line.split('|').slice(1, -1).map((cell) => cell.trim());
}

/**
 * Liest die Stories aus dem Backlog: Übersichtstabelle (Priorität, Status, Wer) und Story-Blöcke (Text, Kriterien).
 * Eingaben: Inhalt von docs/backlog.md. Rückgabe: Stories in Reihenfolge der Übersicht.
 * Fehler: wirft, wenn eine Story der Übersicht keinen Block hat (Backlog kaputt, lieber nichts anlegen).
 */
export function parseBacklog(markdown) {
  const lines = markdown.split(/\r?\n/);
  const rows = [];
  let epic = '';
  for (const line of lines) {
    if (!/^\|[^|]*\|\s*F-\d+\s*\|/.test(line)) continue;
    const [epicCell, id, title, source, size, priority, release, status, owner] = splitRow(line);
    if (epicCell) epic = epicCell;
    rows.push({ id, title, source, size, priority, release, status, owner, epic });
  }

  const blocks = new Map();
  let epicHeading = '';
  let goalHeading = '';
  let current = null;
  for (const line of lines) {
    const epicMatch = line.match(/^## (E-\d+ .+)$/);
    const goalMatch = line.match(/^### (Teilziel .+)$/);
    const storyMatch = line.match(/^#### (F-\d+) (.+)$/);
    if (epicMatch || goalMatch || storyMatch || /^## /.test(line)) current = null;
    if (epicMatch) epicHeading = epicMatch[1];
    if (goalMatch) goalHeading = goalMatch[1];
    if (storyMatch) {
      current = { epicHeading, goalHeading, lines: [] };
      blocks.set(storyMatch[1], current);
      continue;
    }
    if (current) current.lines.push(line);
  }

  return rows.map((row) => {
    const block = blocks.get(row.id);
    if (!block) throw new Error(`Backlog: zu ${row.id} fehlt der Abschnitt "#### ${row.id} …".`);
    const field = (name) => block.lines.find((line) => line.startsWith(`- **${name}:**`))?.replace(`- **${name}:**`, '').trim() ?? '';
    const criteria = block.lines.filter((line) => /^\s+- AK\d+/.test(line)).map((line) => line.trim().replace(/^- /, ''));
    return { ...row, epicHeading: block.epicHeading, goalHeading: block.goalHeading, story: field('User Story'), sourceText: field('Quelle'), criteria };
  });
}

/**
 * Liest die GitHub-Konten aus der Teamtabelle. Platzhalter wie „offen“ zählen nicht.
 * Eingaben: Inhalt von docs/management/team.md. Rückgabe: Map Person → Konto (ohne @).
 */
export function parseTeamAccounts(markdown) {
  const accounts = new Map();
  for (const line of markdown.split(/\r?\n/)) {
    if (!line.startsWith('|') || /^\|\s*(Person|---)/.test(line)) continue;
    const [person, account] = splitRow(line);
    const handle = (account ?? '').replace(/^@/, '').replace(/`/g, '').trim();
    if (person && /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(handle) && handle.toLowerCase() !== 'offen') accounts.set(person, handle);
  }
  return accounts;
}

/** Kurzform der Priorität für das Label, zum Beispiel "Won't" → "wont". */
function priorityLabel(priority) {
  const key = priority.toLowerCase().replace(/[^a-z]/g, '');
  return ['must', 'should', 'could', 'wont'].includes(key) ? `prio:${key}` : null;
}

/** Status der Story vereinfacht: removed, done oder open. */
export function classifyStatus(status) {
  const value = status.toLowerCase();
  if (value.startsWith('entfernt')) return 'removed';
  if (value.startsWith('umgesetzt')) return 'done';
  return 'open';
}

/**
 * Baut Titel, Text, Labels und Zuweisung des Issues zu einer Story.
 * Eingaben: Story, Konten aus team.md, Commits der Story (Kurzform "abc1234 F-12: …"). Rückgabe: gewünschtes Issue.
 */
export function buildIssue(story, accounts, commits = []) {
  const kind = classifyStatus(story.status);
  const epicId = story.epic.match(/E-\d+/)?.[0] ?? story.epicHeading.match(/E-\d+/)?.[0];
  const labels = ['story', 'bereich:implementierung', priorityLabel(story.priority), story.size ? `groesse:${story.size}` : null, epicId ? `epic:${epicId}` : null];
  if (kind === 'done') labels.push('nachgetragen');
  const assignee = accounts.get(story.owner);
  const body = [
    `<!-- sportmate-id: ${story.id} -->`,
    `> Automatisch aus \`docs/backlog.md\` angelegt und aktuell gehalten. Änderungen bitte im Backlog machen (Pull Request),`,
    `> nicht hier im Text: der nächste Abgleich überschreibt ihn. Kommentare im Issue bleiben erhalten.`,
    '',
    `**Epic:** ${story.epicHeading} · **${story.goalHeading}**`,
    `**Priorität:** ${story.priority} · **Größe:** ${story.size} · **Release 1:** ${story.release} · **Status im Backlog:** ${story.status}`,
    '',
    `**User Story:** ${story.story}`,
    '',
    `**Quelle:** ${story.sourceText || story.source}`,
    '',
    '**Akzeptanzkriterien**',
    '',
    ...(story.criteria.length > 0 ? story.criteria.map((criterion) => `- ${criterion}`) : ['- noch keine (siehe Backlog)']),
  ];
  if (kind === 'done') {
    body.push('', '**Nachgetragen:** Die Story war schon umgesetzt, bevor es Issues gab.');
    body.push(commits.length > 0 ? `Commits: ${commits.map((commit) => `\`${commit}\``).join(', ')}` : 'Commits: keine mit dieser ID im Betreff gefunden.');
  }
  body.push('', `Branch: \`feature/${story.id}-<kurzname>\` · Pull Request nach \`develop\` mit „Closes #<diese Nummer>“.`);
  return { id: story.id, kind, title: `${story.id}: ${story.title}`, body: body.join('\n'), labels: labels.filter(Boolean), assignees: assignee ? [assignee] : [] };
}

/** Labelnamen eines Issues von GitHub. */
function labelNames(issue) {
  return issue.labels.map((label) => (typeof label === 'string' ? label : label.name));
}

/** Labels, die dieses Skript verwaltet. Alle anderen (zum Beispiel von Hand gesetzte) bleiben unangetastet. */
function isManagedLabel(name) {
  return ['story', 'nachgetragen', 'bereich:implementierung'].includes(name) || /^(prio|groesse|epic):/.test(name);
}

/** Gewünschte Labels plus die von Hand gesetzten, die das Skript nicht verwaltet. */
function mergeLabels(existingNames, wantedNames) {
  return [...new Set([...existingNames.filter((name) => !isManagedLabel(name)), ...wantedNames])].sort();
}

/**
 * Vergleicht gewünschte mit vorhandenen Issues und liefert die nötigen Schritte. Ändert nichts.
 * Eingaben: gewünschte Issues, vorhandene Issues von GitHub (ohne Pull Requests).
 * Rückgabe: Liste von { action: create | update | close, issue, number? }.
 */
export function planChanges(wanted, existing) {
  const byId = new Map();
  for (const issue of existing) {
    const id = (issue.body ?? '').match(MARKER)?.[1];
    if (id && !byId.has(id)) byId.set(id, issue);
  }
  const steps = [];
  for (const issue of wanted) {
    const found = byId.get(issue.id);
    if (!found) {
      if (issue.kind !== 'removed') steps.push({ action: 'create', issue });
      continue;
    }
    const labels = mergeLabels(labelNames(found), issue.labels);
    const labelsChanged = JSON.stringify([...labelNames(found)].sort()) !== JSON.stringify(labels);
    if (found.title !== issue.title || (found.body ?? '').trim() !== issue.body.trim() || labelsChanged) {
      steps.push({ action: 'update', issue: { ...issue, labels }, number: found.number });
    }
    if (issue.kind === 'removed' && found.state === 'open') steps.push({ action: 'close', issue, number: found.number });
  }
  return steps;
}

/**
 * Findet die Issues, die ein Pull Request schließen soll („Closes #12“, „fixes #3“, „Resolves: #7“).
 * Eingaben: Titel und Text des Pull Requests. Rückgabe: Issue-Nummern ohne Doppelte, aufsteigend.
 */
export function findClosingReferences(text) {
  const numbers = [...(text ?? '').matchAll(/\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s*:?\s+#(\d+)\b/gi)].map((match) => Number(match[1]));
  return [...new Set(numbers)].sort((first, second) => first - second);
}

/** Commits, deren Betreff mit der Story-ID beginnt (für nachgetragene Issues). Leer ohne Git-Historie. */
function findCommits(id) {
  try {
    const output = execFileSync('git', ['log', '--format=%h %s', '--extended-regexp', `--grep=^${id}:`], { cwd: ROOT, encoding: 'utf8' });
    return output.split('\n').filter(Boolean).slice(0, 10);
  } catch {
    return [];
  }
}

/** Kleiner Client für die GitHub-REST-API mit dem Token der Action. */
function createGithub(token, repository) {
  async function request(method, url, body) {
    const response = await fetch(url.startsWith('http') ? url : `${API}/repos/${repository}${url}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'sportmate-issues-sync' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) throw new Error(`GitHub ${method} ${url}: ${response.status} ${await response.text()}`);
    return { data: response.status === 204 ? null : await response.json(), next: response.headers.get('link')?.match(/<([^>]+)>;\s*rel="next"/)?.[1] };
  }
  return {
    async listIssues() {
      const issues = [];
      let url = '/issues?state=all&per_page=100';
      while (url) {
        const page = await request('GET', url);
        issues.push(...page.data.filter((issue) => !issue.pull_request));
        url = page.next;
      }
      return issues;
    },
    async ensureLabels(names) {
      const present = new Set();
      let url = '/labels?per_page=100';
      while (url) {
        const page = await request('GET', url);
        page.data.forEach((label) => present.add(label.name));
        url = page.next;
      }
      for (const name of names) {
        if (present.has(name)) continue;
        await request('POST', '/labels', { name, color: LABEL_COLORS[name] ?? (name.startsWith('epic:') ? EPIC_COLOR : 'ededed') });
      }
    },
    get: async (number) => (await request('GET', `/issues/${number}`)).data,
    create: (issue) => request('POST', '/issues', { title: issue.title, body: issue.body, labels: issue.labels, assignees: issue.assignees }),
    update: (number, fields) => request('PATCH', `/issues/${number}`, fields),
    comment: (number, body) => request('POST', `/issues/${number}/comments`, { body }),
  };
}

const pause = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

/** Führt die geplanten Schritte auf GitHub aus. */
async function applySteps(github, steps) {
  for (const step of steps) {
    const { issue } = step;
    if (step.action === 'create') {
      const { data } = await github.create(issue).catch((error) => {
        // Konto aus team.md hat (noch) keinen Zugriff aufs Repository: ohne Zuweisung anlegen statt abbrechen.
        if (issue.assignees.length === 0) throw error;
        console.log(`Hinweis: ${issue.assignees.join(', ')} kann nicht zugewiesen werden, ${issue.id} wird ohne Zuweisung angelegt.`);
        return github.create({ ...issue, assignees: [] });
      });
      if (issue.kind === 'done') await github.update(data.number, { state: 'closed', state_reason: 'completed' });
      console.log(`angelegt  #${data.number} ${issue.title}${issue.kind === 'done' ? ' (geschlossen, nachgetragen)' : ''}`);
      await pause(CREATE_PAUSE_MS);
    } else if (step.action === 'update') {
      await github.update(step.number, { title: issue.title, body: issue.body, labels: issue.labels });
      console.log(`geändert  #${step.number} ${issue.title}`);
    } else {
      await github.comment(step.number, 'Die Story steht im Backlog auf „entfernt“. Issue automatisch geschlossen.');
      await github.update(step.number, { state: 'closed', state_reason: 'not_planned' });
      console.log(`geschlossen #${step.number} ${issue.title}`);
    }
  }
}

/** Schließt die Issues, die ein nach develop gemergter Pull Request nennt. Bereits geschlossene bleiben, wie sie sind. */
export async function closeMergedReferences(github, event, dryRun) {
  const pullRequest = event.pull_request;
  if (!pullRequest?.merged) {
    console.log('Pull Request nicht gemergt, nichts zu tun.');
    return;
  }
  const numbers = findClosingReferences(`${pullRequest.title}\n${pullRequest.body ?? ''}`);
  if (numbers.length === 0) console.log(`PR #${pullRequest.number} nennt kein Issue mit „Closes #…“.`);
  const mergedOn = (pullRequest.merged_at ?? '').slice(0, 10);
  for (const number of numbers) {
    const issue = await github.get(number);
    if (issue.pull_request || issue.state !== 'open') {
      console.log(`übersprungen #${number} (${issue.pull_request ? 'ist ein Pull Request' : 'schon geschlossen'})`);
      continue;
    }
    if (dryRun) {
      console.log(`würde schließen #${number} ${issue.title}`);
      continue;
    }
    await github.comment(number, `Erledigt mit PR #${pullRequest.number} (gemergt nach \`${pullRequest.base.ref}\` am ${mergedOn}).`);
    await github.update(number, { state: 'closed', state_reason: 'completed' });
    console.log(`geschlossen #${number} ${issue.title}`);
  }
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const token = process.env.GITHUB_TOKEN ?? '';
  const repository = process.env.GITHUB_REPOSITORY ?? '';
  if (process.argv.includes('--close-merged')) {
    if (!token || !repository || !process.env.GITHUB_EVENT_PATH) throw new Error('--close-merged läuft nur in der GitHub Action (Token und Ereignis fehlen).');
    await closeMergedReferences(createGithub(token, repository), JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')), dryRun);
    return;
  }
  const stories = parseBacklog(readFileSync(path.join(ROOT, 'docs/backlog.md'), 'utf8')).filter((story) => STORY_ID.test(story.id));
  const accounts = parseTeamAccounts(readFileSync(path.join(ROOT, 'docs/management/team.md'), 'utf8'));
  const wanted = stories.map((story) => buildIssue(story, accounts, classifyStatus(story.status) === 'done' ? findCommits(story.id) : []));

  if (!token || !repository) {
    if (!dryRun) throw new Error('GITHUB_TOKEN und GITHUB_REPOSITORY fehlen. Lokal nur mit --dry-run aufrufen.');
    const steps = planChanges(wanted, []);
    console.log(`Probelauf ohne GitHub: ${stories.length} Stories, ${steps.length} Issues würden angelegt (falls noch keine existieren).`);
    steps.forEach((step) => console.log(`  ${step.issue.kind === 'done' ? 'anlegen+schließen' : 'anlegen'}  ${step.issue.title}  [${step.issue.labels.join(', ')}]${step.issue.assignees.length ? ` → ${step.issue.assignees.join(', ')}` : ''}`));
    return;
  }

  const github = createGithub(token, repository);
  const steps = planChanges(wanted, await github.listIssues());
  const counts = ['create', 'update', 'close'].map((action) => `${steps.filter((step) => step.action === action).length} ${action}`);
  console.log(`${stories.length} Stories im Backlog · ${counts.join(' · ')}`);
  if (dryRun) {
    steps.forEach((step) => console.log(`  ${step.action}${step.number ? ` #${step.number}` : ''}  ${step.issue.title}`));
    return;
  }
  await github.ensureLabels([...new Set(steps.flatMap((step) => step.issue.labels))]);
  await applySteps(github, steps);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`Issue-Abgleich fehlgeschlagen: ${error.message}`);
    process.exit(1);
  });
}
