// Prüft, ob Doku und Abgabedokumente zum Code passen (Aufgabenstellung §7.3 „Konsistenz zur Architektur“, KP-61).
// Regeln: (1) Seit dem letzten Konsistenzbericht (docs/konsistenz.md, Zeile "Stand: <commit>") hat sich keine Quelle
// geändert (Code, Doku, Specs, Abgabetexte), die nicht abgeglichen wurde. Commits des Abgleichs selbst ("Doku an Stand") zählen nicht. (2) Der letzte Bericht hat keine blockierenden Befunde.
// (3) Die Abgabedokumente enthalten keine internen Arbeitsnotizen (Lücken-Kapitel, Agentenvermerke, "Entwurf vom").
// Aufruf: make docs-check (CI bei jedem Pull Request), mit --warn-without-audit im Push-Hook (fehlender erster Abgleich nur Hinweis).
// Regel (1) ist ohne --strict nur ein Hinweis: abgeglichen wird gesammelt vor Abgaben und Präsentationen (A-02).
// make docs-check STRICT=1 (in /sync und /abgabe) prüft streng. Exit-Code 1 mit Begründung, wenn eine Regel verletzt ist.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const REPORT = 'docs/konsistenz.md';
/** Quellen, deren Änderung Architektur, Diagramme, Abgabe oder Präsentationen betreffen kann. */
const SOURCE_PATHS = [
  'src',
  'supabase/migrations',
  'e2e',
  'tests',
  'package.json',
  'docs',
  'specs',
  'abgabe/meta.json',
  ':(glob)abgabe/*.md',
  ':(exclude)docs/konsistenz.md',
];
/** Betreff der Commits, mit denen der Abgleich selbst seine Ergebnisse festhält (siehe /sync). */
const SYNC_COMMIT = /Doku an Stand/;
const SUBMISSION_DOCUMENTS = ['requirements', 'design', 'implementation', 'installation', 'testing', 'management', 'feedback'];
/** Interne Arbeitsnotizen, die nicht in die Abgabe gehören. Gaps stehen in abgabe/LUECKEN.md. */
const INTERNAL_MARKERS = [
  { pattern: /^#{1,6}\s+(\d+(\.\d+)*\.?\s+)?Lücken\b/m, reason: 'Kapitel „Lücken“ gehört nach abgabe/LUECKEN.md' },
  { pattern: /zusammengestellt von der Agentenrolle|Agentenrolle reporter|\(Rolle (architect|reporter|planner|analyst)\)/i, reason: 'Arbeitsvermerk einer Agentenrolle (KI-Einsatz gehört beschrieben ins Management-Dokument, nicht als Vermerk)' },
  { pattern: /Entwurf vom \d/, reason: 'Vermerk „Entwurf vom …“' },
];

/** Führt git im Projektordner aus. keepIndent: führende Leerzeichen behalten (nötig für `git status --porcelain`). */
function runGit(args, { keepIndent = false } = {}) {
  const output = execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  return keepIndent ? output.trimEnd() : output.trim();
}

/** Liest Stand-Commit und Zahl blockierender Befunde aus dem Konsistenzbericht. */
export function readAuditState() {
  const file = path.join(ROOT, REPORT);
  if (!existsSync(file)) return { commit: null, blocking: null };
  const text = readFileSync(file, 'utf8');
  const commit = text.match(/^Stand:\s*`?([0-9a-f]{7,40})`?/m)?.[1] ?? null;
  const blocking = Number(text.match(/(\d+)\s+blockierende/)?.[1] ?? 0);
  return { commit, blocking };
}

/** Zeitpunkt der letzten Änderung einer Datei im Projekt in Millisekunden, 0 wenn sie fehlt. */
function modifiedAt(relativePath) {
  const file = path.join(ROOT, relativePath);
  return existsSync(file) ? statSync(file).mtimeMs : 0;
}

/**
 * Liefert nicht committete Quelldateien, die nach `since` (Millisekunden) geändert wurden.
 * So zählt ein eben gelaufener, noch nicht committeter Abgleich nicht erneut als offene Änderung.
 */
function listWorkingTreeChanges(since) {
  return runGit(['status', '--porcelain', '--', ...SOURCE_PATHS], { keepIndent: true })
    .split('\n')
    .filter(Boolean)
    .map((line) => line.slice(3).replace(/^"|"$/g, ''))
    .map((entry) => entry.split(' -> ').pop())
    .filter((file) => !existsSync(path.join(ROOT, file)) || modifiedAt(file) > since);
}

/**
 * Liefert Quelldateien (Code, Doku, Specs, Abgabetexte), die seit dem letzten Abgleich geändert wurden.
 * includeWorkingTree: auch nicht committete Änderungen zählen (für den Hook am Sitzungsende).
 * Rückgabe: { commit, files }; ohne Bericht commit null und nur nicht committete Änderungen; { error } bei unbekanntem Commit.
 */
export function findUnsyncedChanges({ includeWorkingTree = false } = {}) {
  const { commit } = readAuditState();
  const working = includeWorkingTree ? listWorkingTreeChanges(commit ? modifiedAt(REPORT) : 0) : [];
  if (!commit) return { commit: null, files: working };
  try {
    runGit(['cat-file', '-e', `${commit}^{commit}`]);
  } catch {
    return { commit, files: [], error: `Commit ${commit} aus ${REPORT} ist in dieser Historie nicht vorhanden.` };
  }
  const committed = runGit(['log', '--format=%H%x09%s', `${commit}..HEAD`])
    .split('\n')
    .filter(Boolean)
    .map((line) => line.split('\t'))
    .filter(([, subject]) => !SYNC_COMMIT.test(subject ?? ''))
    .flatMap(([hash]) => runGit(['diff-tree', '--no-commit-id', '--name-only', '-r', hash, '--', ...SOURCE_PATHS]).split('\n'))
    .filter(Boolean);
  return { commit, files: [...new Set([...committed, ...working])] };
}

/** Liefert gefundene interne Arbeitsnotizen in den Abgabedokumenten als Liste von Texten. */
export function findInternalMarkers() {
  const findings = [];
  for (const name of SUBMISSION_DOCUMENTS) {
    const file = path.join(ROOT, 'abgabe', `${name}.md`);
    if (!existsSync(file)) continue;
    const text = readFileSync(file, 'utf8');
    for (const marker of INTERNAL_MARKERS) if (marker.pattern.test(text)) findings.push(`abgabe/${name}.md: ${marker.reason}`);
  }
  return findings;
}

function main() {
  const problems = [];
  const { commit, blocking } = readAuditState();
  if (!commit && process.argv.includes('--warn-without-audit')) {
    console.warn('Hinweis: Es gab noch keinen Doku-Abgleich. Schreibt Claude oder Codex: „Gleich die komplette Doku ab.“');
  } else if (!commit) {
    problems.push(`${REPORT} enthält noch keinen Abgleich. Schreibt Claude: „Gleich die komplette Doku ab.“`);
  } else {
    const { files, error } = findUnsyncedChanges();
    if (error) problems.push(error);
    if (files.length > 0) {
      const message = `Seit dem letzten Abgleich (${commit}) geändert, Doku und Abgabe nicht nachgezogen. Vor der nächsten Abgabe schreibt Claude: „Gleich die Doku ab.“ Dateien:\n  ${files.slice(0, 20).join('\n  ')}${files.length > 20 ? `\n  … und ${files.length - 20} weitere` : ''}`;
      if (process.argv.includes('--strict')) problems.push(message);
      else console.warn(`Hinweis: ${message}`);
    }
    if (blocking > 0) problems.push(`${REPORT} meldet ${blocking} blockierende Befunde. Schreibt Claude: „Behebe die Befunde aus dem Konsistenzbericht.“`);
  }
  problems.push(...findInternalMarkers());
  if (problems.length === 0) {
    console.log(commit ? `Doku passt zum Code (abgeglichen auf ${commit}), Abgabedokumente ohne interne Notizen.` : 'Abgabedokumente ohne interne Notizen.');
    return;
  }
  console.error(`Doku-Prüfung fehlgeschlagen:\n- ${problems.join('\n- ')}`);
  process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
