// Git-Hooks für alle Werkzeuge: greifen bei jedem Commit und Push, egal ob Claude, Codex oder ein Mensch ihn auslöst.
// Damit gelten die wichtigsten Regeln aus CLAUDE.md auch dort, wo es keine Claude-Hooks gibt (Codex, Terminal, Editor).
// Aufruf über die Wrapper in .githooks/ (eingerichtet von `npm ci` bzw. `make setup` über das Skript "prepare"):
//   install            Hooks aktivieren (git config core.hooksPath .githooks)
//   pre-commit         kein Commit auf main, keine .env-Dateien, PDF/Office nur unter abgabe/, bei Code: Lint und Typprüfung
//   commit-msg <datei> Betreff beginnt mit F-XX:, BUG-XX: oder A-XX:; KI-Co-Author- und „Generated with“-Zeilen fliegen raus
//   pre-push           kein Push nach main, `make check` grün, Doku passt zum Stand (make docs-check)
// Notausgang für Menschen: `git commit --no-verify` bzw. `git push --no-verify`. Agenten dürfen ihn nicht nutzen.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PROTECTED_BRANCHES = new Set(['main', 'master']);
const CODE_PATTERN = /^(src\/|supabase\/|e2e\/|tests\/|package(-lock)?\.json$|tsconfig[^/]*\.json$|[^/]*\.config\.[cm]?[jt]s$)/;
const ENV_PATTERN = /(^|\/)\.env(\.[^/]*)?$/;
/** Office- und PDF-Dateien gehören nur zur Abgabe; anderswo sind es meist versehentlich kopierte fremde Unterlagen. */
const DOCUMENT_PATTERN = /\.(pdf|docx?|pptx?|xlsx?|odt|key|pages)$/i;
const SUBJECT_PATTERN = /^(F|BUG|A)-\d+:\s+\S/;
const EXEMPT_SUBJECT = /^(Merge |Revert |fixup! |squash! |amend! )/;
const AI_TRAILER = /^\s*Co-Authored-By:.*(claude|anthropic|codex|openai|chatgpt|copilot|cursor|gemini)/i;
const AI_FOOTER = /(Generated with|Erstellt mit|Created with).*(Claude|Codex|ChatGPT|Copilot|OpenAI)|^\s*🤖/i;

/** Führt git im Projektordner aus und liefert die Ausgabe ohne Zeilenumbruch am Ende. */
function runGit(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
}

/** Bricht den Hook mit einer Begründung ab. Der Text erscheint im Terminal bzw. beim Agenten. */
function fail(message) {
  process.stderr.write(`\n✖ Projektregel: ${message}\n\n`);
  process.exit(1);
}

/** Führt ein npm-Skript sichtbar aus und liefert true, wenn es grün ist. */
function runNpmScript(script) {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const result = spawnSync(npm, ['run', '--silent', script], { cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32' });
  return result.status === 0;
}

/** Liest den aktuellen Branch, leer bei losgelöstem HEAD. */
function readCurrentBranch() {
  try {
    return runGit(['symbolic-ref', '--short', 'HEAD']);
  } catch {
    return '';
  }
}

/** Aktiviert die Hooks für dieses Repository. Fehler (kein Git, CI ohne Repo) werden ignoriert. */
function install() {
  try {
    runGit(['config', 'core.hooksPath', '.githooks']);
    console.log('Git-Hooks aktiv (.githooks/).');
  } catch {
    console.log('Git-Hooks nicht eingerichtet (kein Git-Repository).');
  }
}

/** Prüft vor jedem Commit Branch, .env-Dateien und bei Code-Änderungen Lint und Typen. */
function preCommit() {
  if (PROTECTED_BRANCHES.has(readCurrentBranch())) {
    fail('Kein Commit direkt auf main. Lege einen Branch an: git switch -c feature/F-XX-kurzname');
  }
  const staged = runGit(['diff', '--cached', '--name-only', '--diff-filter=ACMR']).split('\n').filter(Boolean);
  const envFiles = staged.filter((file) => ENV_PATTERN.test(file) && !file.endsWith('.env.example'));
  if (envFiles.length > 0) fail(`.env-Dateien gehören nicht ins Repository: ${envFiles.join(', ')}`);
  const foreignDocuments = staged.filter((file) => DOCUMENT_PATTERN.test(file) && !file.startsWith('abgabe/'));
  if (foreignDocuments.length > 0) {
    fail(`PDF- und Office-Dateien gehören nur nach abgabe/: ${foreignDocuments.join(', ')}`);
  }
  if (!staged.some((file) => CODE_PATTERN.test(file))) return;
  // Tests laufen erst beim Push: der Test-Commit enthält absichtlich noch fehlschlagende Tests (erst Tests, dann Code).
  if (!runNpmScript('lint') || !runNpmScript('typecheck')) fail('Lint oder Typprüfung ist rot. Erst beheben, dann committen.');
}

/** Bereinigt die Commit-Nachricht und prüft den Betreff auf die Feature-ID. */
function commitMessage(messageFile) {
  const original = readFileSync(messageFile, 'utf8');
  const lines = original.split('\n').filter((line) => !AI_TRAILER.test(line) && !AI_FOOTER.test(line));
  const cleaned = `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`;
  if (cleaned !== original) writeFileSync(messageFile, cleaned);
  const subject = lines.find((line) => line.trim() !== '' && !line.startsWith('#')) ?? '';
  if (EXEMPT_SUBJECT.test(subject) || SUBJECT_PATTERN.test(subject)) return;
  fail(`Der Betreff beginnt mit der ID aus dem Issue, zum Beispiel "F-12: Filter nach Uhrzeit" (BUG-XX, A-XX, F-00 für Allgemeines).\n  Bisher: "${subject}"`);
}

/** Prüft vor jedem Push Ziel-Branch, `make check` und den Doku-Abgleich. */
function prePush() {
  const updates = readFileSync(0, 'utf8').split('\n').filter(Boolean);
  if (updates.some((line) => PROTECTED_BRANCHES.has((line.split(' ')[2] ?? '').replace('refs/heads/', '')))) {
    fail('Kein Push direkt nach main. Pushe deinen Branch und öffne einen Pull Request nach develop.');
  }
  if (!runNpmScript('lint') || !runNpmScript('typecheck') || !runNpmScript('test')) {
    fail('make check ist rot. Erst beheben, dann pushen.');
  }
  const docs = spawnSync(process.execPath, [path.join(ROOT, 'scripts/docs-check.mjs'), '--warn-without-audit'], { cwd: ROOT, stdio: 'inherit' });
  if (docs.status !== 0) {
    fail('Doku und Abgabe passen nicht zum Stand. Schreibt Claude oder Codex: „Gleich die Doku ab.“ Danach erneut pushen.');
  }
}

const [command, argument] = process.argv.slice(2);
const commands = { install, 'pre-commit': preCommit, 'commit-msg': () => commitMessage(argument), 'pre-push': prePush };
if (!commands[command]) fail(`Unbekannter Hook "${command}". Erlaubt: ${Object.keys(commands).join(', ')}`);
commands[command]();
