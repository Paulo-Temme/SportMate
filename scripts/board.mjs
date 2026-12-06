// Board-Statistik für Management-Dokument und Präsentationen (Aufgabenstellung §4, §5: Board/Tickets, Burndown, Fortschritt).
// Liest Issues und Pull Requests über die GitHub-Kommandozeile `gh` und schreibt docs/management/board.md:
// Issues je Art, Bereich und Person; Burnup (angelegt/geschlossen je Tag); Burndown je Milestone; Pull Requests und Reviews je Person.
// Zählt nur, bewertet nicht. Aufruf: make board   (braucht `gh auth login` mit Lesezugriff auf das Repository)
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const TARGET = 'docs/management/board.md';

/** Führt gh aus und liefert die JSON-Ausgabe als Objekt. */
function runGh(args) {
  return JSON.parse(execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));
}

/** Liefert das Datum JJJJ-MM-TT eines Zeitstempels oder null. */
function toDay(timestamp) {
  return timestamp ? timestamp.slice(0, 10) : null;
}

/** Liefert alle Tage von start bis end (einschließlich) als JJJJ-MM-TT. */
function listDays(start, end) {
  const days = [];
  for (let day = new Date(`${start}T00:00:00Z`); day <= new Date(`${end}T00:00:00Z`); day.setUTCDate(day.getUTCDate() + 1)) {
    days.push(day.toISOString().slice(0, 10));
  }
  return days;
}

/** Liefert die Labels eines Issues mit einem Präfix, ohne Präfix, zum Beispiel "bereich:qa" → ["qa"]. */
function labelsWithPrefix(issue, prefix) {
  return issue.labels.map((label) => label.name).filter((name) => name.startsWith(prefix)).map((name) => name.slice(prefix.length));
}

/** Zählt Werte und liefert Zeilen [Wert, Anzahl], absteigend sortiert. */
function countBy(values) {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

/** Baut eine Markdown-Tabelle. */
function toTable(header, rows) {
  if (rows.length === 0) return '_keine Daten_';
  return [`| ${header.join(' | ')} |`, `| ${header.map(() => '---').join(' | ')} |`, ...rows.map((row) => `| ${row.join(' | ')} |`)].join('\n');
}

/** Burnup: je Tag Summe angelegter und geschlossener Issues. */
function buildBurnup(issues, today) {
  const created = issues.map((issue) => toDay(issue.createdAt)).sort();
  if (created.length === 0) return [];
  return listDays(created[0], today).map((day) => [
    day,
    issues.filter((issue) => toDay(issue.createdAt) <= day).length,
    issues.filter((issue) => issue.closedAt && toDay(issue.closedAt) <= day).length,
  ]);
}

/** Burndown je Milestone: offene Issues des Milestones je Tag bis zur Fälligkeit oder bis heute. */
function buildBurndown(issues, milestoneTitle, dueOn, today) {
  const inMilestone = issues.filter((issue) => issue.milestone?.title === milestoneTitle);
  if (inMilestone.length === 0) return [];
  const start = inMilestone.map((issue) => toDay(issue.createdAt)).sort()[0];
  const end = dueOn && toDay(dueOn) < today ? toDay(dueOn) : today;
  return listDays(start, end).map((day) => [
    day,
    inMilestone.filter((issue) => toDay(issue.createdAt) <= day && !(issue.closedAt && toDay(issue.closedAt) <= day)).length,
  ]);
}

function main() {
  const repo = execFileSync('gh', ['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner'], { encoding: 'utf8' }).trim();
  const issues = runGh(['issue', 'list', '--repo', repo, '--state', 'all', '--limit', '1000', '--json', 'number,title,state,createdAt,closedAt,labels,assignees,milestone']);
  const pulls = runGh(['pr', 'list', '--repo', repo, '--state', 'all', '--limit', '500', '--json', 'number,title,state,author,createdAt,mergedAt,reviews']);
  const milestones = runGh(['api', `repos/${repo}/milestones?state=all`]);
  const today = new Date().toISOString().slice(0, 10);

  const kinds = issues.map((issue) => issue.labels.map((label) => label.name).find((name) => ['story', 'bug', 'aufgabe'].includes(name)) ?? 'ohne Art');
  const areas = issues.flatMap((issue) => {
    const found = labelsWithPrefix(issue, 'bereich:');
    return found.length > 0 ? found : ['ohne Bereich'];
  });
  const people = issues.flatMap((issue) => (issue.assignees.length > 0 ? issue.assignees.map((person) => person.login) : ['nicht zugewiesen']));
  const openPerPerson = countBy(issues.filter((issue) => issue.state === 'OPEN').flatMap((issue) => (issue.assignees.length > 0 ? issue.assignees.map((p) => p.login) : ['nicht zugewiesen'])));
  const reviews = pulls.flatMap((pull) => pull.reviews.map((review) => review.author?.login ?? 'unbekannt'));

  const sections = [
    '# Board-Statistik',
    '',
    `Erzeugt von \`make board\` am ${today} aus ${repo}. Nicht von Hand ändern.`,
    `Issues: ${issues.length} (offen ${issues.filter((i) => i.state === 'OPEN').length}, geschlossen ${issues.filter((i) => i.state === 'CLOSED').length}) · Pull Requests: ${pulls.length} (gemergt ${pulls.filter((p) => p.mergedAt).length})`,
    `Davon nachgetragen (Arbeit vor Einführung des Boards): ${issues.filter((i) => labelsWithPrefix(i, '').includes('nachgetragen')).length}`,
    '',
    '## Issues je Art',
    toTable(['Art', 'Anzahl'], countBy(kinds)),
    '',
    '## Issues je Bereich',
    toTable(['Bereich', 'Anzahl'], countBy(areas)),
    '',
    '## Issues je Person (zugewiesen, alle / offen)',
    toTable(['Person', 'alle', 'offen'], countBy(people).map(([person, total]) => [person, total, openPerPerson.find(([name]) => name === person)?.[1] ?? 0])),
    '',
    '## Burnup (Summe angelegt / geschlossen je Tag)',
    toTable(['Tag', 'angelegt', 'geschlossen'], buildBurnup(issues, today)),
    '',
    ...milestones.flatMap((milestone) => [
      `## Burndown ${milestone.title}${milestone.due_on ? ` (fällig ${toDay(milestone.due_on)})` : ''}`,
      toTable(['Tag', 'offen'], buildBurndown(issues, milestone.title, milestone.due_on, today)),
      '',
    ]),
    '## Pull Requests je Person (Autor)',
    toTable(['Person', 'Pull Requests'], countBy(pulls.map((pull) => pull.author?.login ?? 'unbekannt'))),
    '',
    '## Reviews je Person',
    toTable(['Person', 'Reviews'], countBy(reviews)),
    '',
  ];
  writeFileSync(TARGET, sections.join('\n'));
  console.log(`${TARGET} geschrieben: ${issues.length} Issues, ${pulls.length} Pull Requests, ${milestones.length} Milestones.`);
}

main();
