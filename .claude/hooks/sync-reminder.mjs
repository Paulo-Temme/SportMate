// Hook am Sitzungsende (Stop). Hat sich eine Quelle (Code, Doku, Specs, Abgabetexte) seit dem letzten Abgleich geändert, hält er Claude einmal an:
// Doku, Diagramme und Abgabedokumente sollen nachgezogen werden (/sync), bevor die Antwort endet.
// Eingabe: JSON auf stdin (stop_hook_active). Ausgabe: {"decision":"block","reason":...} oder nichts.
// Ohne bisherigen Abgleich zählen nur nicht committete Änderungen; dann soll /sync vollständig laufen.
import { readFileSync } from 'node:fs';
import { findUnsyncedChanges } from '../../scripts/docs-check.mjs';

function main() {
  let input = {};
  try {
    input = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    return;
  }
  if (input.stop_hook_active) return; // Schon einmal angehalten: nicht in eine Schleife laufen.
  let result;
  try {
    result = findUnsyncedChanges({ includeWorkingTree: true });
  } catch {
    return; // Kein Git-Repo oder git fehlt: nichts entscheiden.
  }
  if (result.error || result.files.length === 0) return;
  const fileList = `${result.files.slice(0, 8).join(', ')}${result.files.length > 8 ? ' …' : ''}`;
  const changed = result.commit
    ? `Seit dem letzten Abgleich (${result.commit}) wurden Quellen geändert: ${fileList}.`
    : `Es wurden Quellen geändert (${fileList}), und es gab noch keinen Abgleich.`;
  const reason = [
    changed,
    'Wartest du gerade an einem Freigabepunkt (STOPP) auf den Menschen oder hast du den Abgleich in dieser Antwort schon ausgeführt,',
    'beende deine Antwort wie geplant.',
    `Sonst führe jetzt den Abgleich aus: lies \`.claude/commands/sync.md\` und arbeite es ab${result.commit ? '' : ' (Umfang: vollständig)'}.`,
    'Die Rollen entscheiden selbst, ob Architektur, Diagramme, Abgabedokumente, PDFs oder Präsentationen nachgezogen werden müssen;',
    'ist nichts nötig, hält der auditor nur den neuen Stand fest. Wurde Anwendungscode ohne Story geändert, sage es dem Menschen',
    'und schlage ein nachgetragenes Issue vor (tracker, Auftrag plan).',
  ].join(' ');
  process.stdout.write(JSON.stringify({ decision: 'block', reason }));
}

main();
