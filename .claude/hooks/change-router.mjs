// Hook bei jeder Eingabe (UserPromptSubmit). Die Menschen tippen keine Befehle, sondern schreiben einfach, was sie wollen.
// Der Hook gibt Claude jedes Mal die Zuordnung mit: welcher Ablauf aus `.claude/commands/` zu dieser Eingabe passt.
// Jeder Ablauf, der etwas ändert, endet mit dem Abgleich (sync), der selbst entscheidet, ob Doku, Diagramme,
// Abgabedokumente, PDFs oder Präsentationen nachgezogen werden müssen.
// Eingabe: JSON auf stdin (prompt). Ausgabe: Text auf stdout, den Claude als Zusatzkontext erhält; Exit-Code immer 0.
// Mit --liste gibt er die Zuordnung ohne Eingabe aus (für Codex, siehe AGENTS.md). Eine Quelle für beide Werkzeuge.
import { readFileSync } from 'node:fs';

const ROUTES = [
  ['die App soll etwas Neues können, etwas anders machen oder etwas nicht mehr können (Funktion, Oberfläche, Filter, Datenbank, Texte)', 'aenderung'],
  ['eine bestimmte, schon freigegebene Story F-XX umsetzen oder weiterführen', 'feature'],
  ['ein neues Epic oder ein größeres Ziel aus der Vision planen', 'epic'],
  ['Rückmeldung echter Personen außerhalb des Teams (Gespräch, Umfrage, Mail, Notizen) einpflegen', 'feedback'],
  ['einen Nutzertest vorbereiten oder Ergebnisse eines Nutzertests auswerten', 'nutzertest'],
  ['eine Retrospektive, ein Problem im Team, geleistete Stunden oder Praktiken festhalten', 'retro'],
  ['Issues, Board, Fehler-Tickets oder Burndown abgleichen', 'board'],
  ['einen Pull Request für eine fertige Story öffnen (Branch ist gepusht)', 'pr'],
  ['eine Präsentation vorbereiten (Folien, Sprechernotizen, Checkliste)', 'praesentation'],
  ['die Abgabedokumente oder PDFs zusammenstellen', 'abgabe'],
  ['Diagramme erstellen oder überarbeiten', 'diagramme'],
  ['prüfen, ob Doku, Diagramme und Code zusammenpassen', 'audit'],
  ['Doku und Abgabe ausdrücklich an den Stand anpassen', 'sync'],
  ['wissen, wo das Projekt steht oder was als Nächstes zu tun ist', 'status'],
];

const HINT = [
  'Projektregel (Hook): Die Menschen tippen keine Befehle. Ordne diese Eingabe selbst einem Ablauf zu:',
  ...ROUTES.map(([wish, command]) => `- ${wish} → \`.claude/commands/${command}.md\``),
  'Passt ein Ablauf: lies die Datei und arbeite sie ab, mit dieser Eingabe als $ARGUMENTS. Sage dem Menschen in einem kurzen',
  'Satz, was du machst (ohne Befehlsnamen als Aufgabe für ihn). Passen mehrere: in der Reihenfolge der Liste.',
  'Passt keiner (Frage, Erklärung, Kleinigkeit): antworte direkt. Änderst du dabei Dateien in `docs/`, `specs/` oder `abgabe/`,',
  'arbeite danach `.claude/commands/sync.md` ab, damit alles Abhängige nachzieht. Anwendungscode änderst du nie ohne Story.',
  'Freigabepunkte (STOPP) der Abläufe gelten weiter: dort fragst du den Menschen und wartest.',
].join('\n');

function main() {
  // Codex und Menschen holen sich dieselbe Zuordnung mit: node .claude/hooks/change-router.mjs --liste
  if (process.argv.includes('--liste')) {
    process.stdout.write(`${HINT}\n`);
    return;
  }
  let input = {};
  try {
    input = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    return;
  }
  const prompt = typeof input.prompt === 'string' ? input.prompt.trim() : '';
  if (prompt === '' || prompt.startsWith('/')) return; // Wer doch einen Befehl tippt, steuert den Ablauf selbst.
  process.stdout.write(HINT);
}

main();
