// Rendert alle Diagramme des Katalogs docs/diagramme/*.md (je Datei ein Mermaid-Block) nach docs/diagramme/svg/
// als SVG (für Dokumente) und PNG (für Folien, python-pptx kann kein SVG). Prüft dabei die Syntax.
// Ausgabe: je Datei "ok" oder die Fehlermeldung von Mermaid; Exit-Code 1, wenn ein Diagramm fehlerhaft ist.
// Aufruf: make diagrams   (braucht Netz für mermaid von cdn.jsdelivr.net und `npx playwright install chromium`)
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CATALOG = path.join(ROOT, 'docs', 'diagramme');
const OUT = path.join(CATALOG, 'svg');
// Gleiche Version wie abgabe/build_pdfs.mjs, damit Katalog und PDFs gleich aussehen.
const MERMAID = 'https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js';
const MERMAID_BLOCK = /```mermaid\s*\n([\s\S]*?)```/g;

/** Liefert die Mermaid-Blöcke einer Katalogdatei. Mehr als ein Block wird nummeriert. */
function readDiagramSources(fileName) {
  const text = readFileSync(path.join(CATALOG, fileName), 'utf8');
  return [...text.matchAll(MERMAID_BLOCK)].map((match) => match[1]);
}

/** Rendert einen Mermaid-Quelltext auf der offenen Seite. Liefert { svg } oder { error }. */
async function renderDiagram(page, source, id) {
  return page.evaluate(
    async ({ source, id }) => {
      try {
        const { svg } = await window.mermaid.render(id, source);
        document.getElementById('stage').innerHTML = svg;
        return { svg };
      } catch (error) {
        return { error: String(error?.message ?? error) };
      }
    },
    { source, id },
  );
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const files = readdirSync(CATALOG).filter((name) => name.endsWith('.md') && name !== 'README.md').sort();
  if (files.length === 0) {
    console.log('Keine Diagramme im Katalog docs/diagramme/.');
    return;
  }
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  await page.setContent(`<!doctype html><html><body style="margin:0;background:#fff"><div id="stage" style="display:inline-block;padding:16px"></div>
    <script src="${MERMAID}"></script></body></html>`);
  await page.waitForFunction(() => window.mermaid !== undefined, null, { timeout: 60_000 });
  await page.evaluate(() =>
    window.mermaid.initialize({ startOnLoad: false, theme: 'neutral', flowchart: { htmlLabels: false }, sequence: { wrap: true, noteMargin: 10 }, fontFamily: 'Segoe UI, Arial, sans-serif' }),
  );
  let failures = 0;
  for (const file of files) {
    const sources = readDiagramSources(file);
    if (sources.length === 0) {
      console.log(`FEHLT  ${file}: kein Mermaid-Block`);
      failures += 1;
      continue;
    }
    for (const [index, source] of sources.entries()) {
      const base = path.basename(file, '.md') + (sources.length > 1 ? `-${index + 1}` : '');
      const result = await renderDiagram(page, source, `d${failures}${index}${Date.now()}`);
      if (result.error) {
        console.log(`FEHLER ${base}: ${result.error.split('\n')[0]}`);
        failures += 1;
        continue;
      }
      const standalone = result.svg.includes('xmlns=') ? result.svg : result.svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
      writeFileSync(path.join(OUT, `${base}.svg`), standalone);
      await page.locator('#stage').screenshot({ path: path.join(OUT, `${base}.png`) });
      console.log(`ok     ${base}`);
    }
  }
  await browser.close();
  console.log(failures === 0 ? `Alle ${files.length} Diagrammdateien gerendert.` : `${failures} Diagramm(e) fehlerhaft.`);
  if (failures > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
