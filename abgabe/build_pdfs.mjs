// Baut aus den Abgabedokumenten (abgabe/*.md) abgabefertige PDFs mit den Dateinamen aus der Aufgabenstellung (§10).
// Jedes PDF bekommt: Deckblatt (Titel, Kurs, Team, Hauptverantwortliche, Autorinnen und Autoren mit Anteil, Stand, Links),
// Inhaltsverzeichnis mit Seitenzahlen, Abbildungs- und Tabellenverzeichnis, automatisch nummerierte Kapitel, Abbildungen
// und Tabellen, Fußzeile mit Seitenzahl. Mermaid-Diagramme werden gerendert und zusätzlich als SVG nach abgabe/diagramme/ gelegt.
// Ablauf: Markdown → HTML (marked) → Aufbereitung → Mermaid → Seitenumbruch (Paged.js) → PDF (Playwright-Chromium).
// Angaben für das Deckblatt: abgabe/meta.json. Aufruf: make pdf (braucht Netz für die CDN-Skripte und `npx playwright install chromium`).
//
// Schreibkonventionen für die Markdown-Dateien (siehe docs/schreibstil.md):
// - Kapitelüberschriften ohne Nummern schreiben; die Nummern vergibt dieses Skript (## Kapitel, ### Abschnitt).
// - Abbildung: Zeile direkt nach dem Diagramm oder Bild: "Abbildung: <Titel>". Ohne diese Zeile gilt die Überschrift darüber.
// - Tabelle mit Eintrag im Tabellenverzeichnis: Zeile direkt vor der Tabelle: "Tabelle: <Titel>".
// - Kein eigenes Inhaltsverzeichnis, kein Kopf mit Metadaten, kein Kapitel "Lücken" (das steht in abgabe/LUECKEN.md).
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const ABGABE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.dirname(ABGABE);
const OUT = path.join(ABGABE, 'pdf');
const DIAGRAMS = path.join(ABGABE, 'diagramme');
const BUILD = path.join(OUT, '.build');
const META = JSON.parse(readFileSync(path.join(ABGABE, 'meta.json'), 'utf8'));

const MARKED = 'https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js';
const MERMAID = 'https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js';
const PAGED = 'https://cdn.jsdelivr.net/npm/pagedjs@0.4.3/dist/paged.polyfill.min.js';

/** Zieldatei je Dokument relativ zu abgabe/pdf; o = hauptverantwortliche Person. */
const TARGETS = {
  requirements: (o) => `${o}_requirements.pdf`,
  design: (o) => `${o}_design.pdf`,
  implementation: (o) => `${o}_implementation/${o}_implementation.pdf`,
  installation: (o) => `${o}_installation.pdf`,
  testing: (o) => `${o}_testing.pdf`,
  management: (o) => `${o}_management.pdf`,
  feedback: (o) => `${o}_feedback.pdf`,
};

const STYLE = `
  @page { size: A4; margin: 24mm 20mm 22mm 22mm;
    @bottom-left { content: string(doctitle); font-size: 8pt; color: #6b6f76; }
    @bottom-right { content: "Seite " counter(page) " von " counter(pages); font-size: 8pt; color: #6b6f76; } }
  @page cover { margin: 30mm 24mm; @bottom-left { content: none; } @bottom-right { content: none; } }
  :root { --ink: #1c1e21; --ink-2: #5a5f66; --line: #d4d6da; --accent: #1f3a5f; --soft: #f4f5f7; }
  html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { font-family: "Helvetica Neue", Helvetica, Arial, "Segoe UI", sans-serif; color: var(--ink);
         font-size: 10.5pt; line-height: 1.5; margin: 0; hyphens: auto; }
  .doctitle { string-set: doctitle content(text); display: none; }

  /* Deckblatt */
  .cover { page: cover; break-after: page; display: flex; flex-direction: column; min-height: 230mm; }
  .cover .course { font-size: 10pt; color: var(--ink-2); letter-spacing: .02em; }
  .cover .product { font-size: 13pt; font-weight: 600; color: var(--accent); margin-top: 60mm; }
  .cover h1.title { font-size: 26pt; line-height: 1.15; margin: 3mm 0 3mm; font-weight: 700; border: none; }
  .cover .subtitle { font-size: 12pt; color: var(--ink-2); margin-bottom: 14mm; }
  .cover .rule { height: 2px; background: var(--accent); width: 40mm; margin-bottom: 10mm; }
  .cover table { width: 100%; border: none; font-size: 10pt; margin-top: auto; }
  .cover td { border: none; border-bottom: 1px solid var(--line); padding: 2mm 0; }
  .cover td:first-child { width: 48mm; color: var(--ink-2); }

  /* Verzeichnisse */
  .front { break-after: page; }
  .front h2 { font-size: 15pt; margin: 0 0 5mm; border: none; color: var(--ink); }
  .front h2 + ol, .front ol { list-style: none; padding: 0; margin: 0 0 9mm; }
  .front li { margin: 0; }
  .front li a { display: flex; color: var(--ink); text-decoration: none; padding: .9mm 0; border-bottom: 1px dotted var(--line); }
  .front li a::after { content: target-counter(attr(href), page); margin-left: auto; padding-left: 4mm; color: var(--ink-2); }
  .front li.level-2 a { font-weight: 600; margin-top: 1.6mm; }
  .front li.level-3 a { padding-left: 8mm; font-size: 9.8pt; }
  .front .nr { display: inline-block; min-width: 11mm; }

  /* Inhalt */
  h2 { font-size: 15pt; color: var(--ink); margin: 0 0 4mm; padding-bottom: 1.5mm; border-bottom: 1px solid var(--line);
       break-before: page; break-after: avoid; }
  h3 { font-size: 12pt; margin: 7mm 0 2mm; break-after: avoid; }
  h4, h5 { font-size: 10.5pt; margin: 5mm 0 1.5mm; break-after: avoid; }
  h2 .nr, h3 .nr { color: var(--accent); margin-right: 3mm; }
  p, li { orphans: 3; widows: 3; }
  p { margin: 0 0 2.6mm; text-align: justify; }
  a { color: var(--accent); text-decoration: none; }
  code, pre, td code { hyphens: manual; }
  code { font-family: Menlo, Consolas, monospace; font-size: 8.6pt; background: var(--soft); padding: 0 2px; border-radius: 2px; }
  pre { background: var(--soft); border: 1px solid var(--line); border-radius: 3px; padding: 3mm; white-space: pre-wrap;
        overflow-wrap: anywhere; font-size: 8.4pt; break-inside: avoid; }
  pre code { background: none; padding: 0; }
  table { border-collapse: collapse; width: 100%; margin: 2mm 0 5mm; font-size: 8.8pt; line-height: 1.35; }
  th, td { border: 1px solid var(--line); padding: 1.4mm 1.8mm; vertical-align: top; text-align: left; overflow-wrap: break-word; }
  th { background: var(--soft); font-weight: 600; }
  tr { break-inside: avoid; }
  thead:has(th:empty:first-child + th:empty:last-child) { display: none; }
  caption.table-caption { caption-side: top; text-align: left; font-size: 9pt; color: var(--ink-2); padding-bottom: 1.5mm; }
  figure { margin: 4mm 0 6mm; break-inside: avoid; text-align: center; }
  figure .mermaid svg { max-width: 100% !important; height: auto; max-height: 200mm; }
  figure img { max-width: 100%; max-height: 150mm; }
  figcaption { font-size: 9pt; color: var(--ink-2); margin-top: 2mm; }
  .caption-label { font-weight: 600; color: var(--ink); }
  img { max-width: 100%; }
  .screens img { max-height: 110mm; }
  blockquote { margin: 3mm 0; padding: 1mm 4mm; border-left: 3px solid var(--line); color: var(--ink-2); }
  .pagebreak { break-after: page; }
  .diagram-error { color: #a00; font-size: 8pt; }
`;

/** Läuft im Browser: wandelt Markdown in das fertige, nummerierte Dokument. */
function prepareDocument({ markdown, meta }) {
  const content = document.getElementById('content');
  content.innerHTML = window.marked.parse(markdown, { gfm: true });
  const warnings = [];
  const text = (node) => node.textContent.replace(/\s+/g, ' ').trim();
  const stripNumber = (value) => value.replace(/^\d+(\.\d+)*\.?\s+/, '');
  const removeUntilNextH2 = (heading) => {
    let node = heading.nextElementSibling;
    while (node && node.tagName !== 'H2') {
      const next = node.nextElementSibling;
      node.remove();
      node = next;
    }
    heading.remove();
  };

  // Alter Kopf: Titel, Metadaten-Tabelle, Umbruch, eigenes Inhaltsverzeichnis, Kapitel "Lücken" entfernen.
  const firstTitle = content.querySelector('h1');
  if (firstTitle) {
    let next = firstTitle.nextElementSibling;
    while (next && (next.tagName === 'TABLE' || next.classList.contains('pagebreak'))) {
      const after = next.nextElementSibling;
      next.remove();
      next = after;
    }
    firstTitle.remove();
  }
  for (const heading of [...content.querySelectorAll('h2')]) {
    const title = stripNumber(text(heading));
    if (/^Inhalt(sverzeichnis)?$/i.test(title)) removeUntilNextH2(heading);
    else if (/^Lücken\b/i.test(title)) {
      warnings.push('Kapitel „Lücken“ nicht ins PDF übernommen – es gehört nach abgabe/LUECKEN.md.');
      removeUntilNextH2(heading);
    }
  }

  // Kapitel nummerieren und verlinkbar machen.
  const tocEntries = [];
  let chapter = 0;
  let section = 0;
  content.querySelectorAll('h2, h3').forEach((heading, index) => {
    const title = stripNumber(text(heading));
    let number;
    if (heading.tagName === 'H2') {
      chapter += 1;
      section = 0;
      number = `${chapter}`;
    } else {
      section += 1;
      number = chapter > 0 ? `${chapter}.${section}` : `${section}`;
    }
    heading.id = `kap-${index}`;
    heading.innerHTML = `<span class="nr">${number}</span>${title.replace(/</g, '&lt;')}`;
    tocEntries.push({ id: heading.id, number, title, level: heading.tagName === 'H2' ? 2 : 3 });
  });

  const precedingHeadingText = (node) => {
    let current = node;
    while (current) {
      let sibling = current.previousElementSibling;
      while (sibling) {
        if (/^H[2-4]$/.test(sibling.tagName)) return stripNumber(text(sibling).replace(/^\d+(\.\d+)*\s*/, ''));
        sibling = sibling.previousElementSibling;
      }
      current = current.parentElement === content ? null : current.parentElement;
    }
    return '';
  };
  const takeCaption = (paragraph, label) => {
    if (!paragraph || paragraph.tagName !== 'P') return null;
    const match = text(paragraph).match(new RegExp(`^${label}\\s*:\\s*(.+)$`));
    if (!match) return null;
    paragraph.remove();
    return match[1].replace(/^\*+|\*+$/g, '');
  };

  // Abbildungen: Mermaid-Blöcke und alleinstehende Bilder.
  const figures = [];
  const addFigure = (node, body, fallback) => {
    const caption = takeCaption(node.nextElementSibling, 'Abbildung') ?? fallback ?? precedingHeadingText(node);
    const figure = document.createElement('figure');
    const number = figures.length + 1;
    figure.id = `abb-${number}`;
    figure.appendChild(body);
    const figcaption = document.createElement('figcaption');
    figcaption.innerHTML = `<span class="caption-label">Abbildung ${number}:</span> `;
    figcaption.appendChild(document.createTextNode(caption));
    figure.appendChild(figcaption);
    node.replaceWith(figure);
    figures.push({ id: figure.id, number, title: caption });
  };
  for (const code of [...content.querySelectorAll('pre > code.language-mermaid')]) {
    const diagram = document.createElement('div');
    diagram.className = 'mermaid';
    diagram.textContent = code.textContent;
    addFigure(code.parentElement, diagram);
  }
  for (const paragraph of [...content.querySelectorAll('p')]) {
    const images = paragraph.querySelectorAll('img');
    if (images.length !== 1 || text(paragraph) !== '' || paragraph.closest('table, .screens')) continue;
    const image = images[0];
    addFigure(paragraph, image.cloneNode(true), image.alt || null);
  }

  // Tabellen mit Zeile "Tabelle: …" davor bekommen Nummer, Beschriftung und Eintrag im Verzeichnis.
  const tables = [];
  for (const table of [...content.querySelectorAll('table')]) {
    const title = takeCaption(table.previousElementSibling, 'Tabelle');
    if (!title) continue;
    const number = tables.length + 1;
    table.id = `tab-${number}`;
    const caption = document.createElement('caption');
    caption.className = 'table-caption';
    caption.innerHTML = `<span class="caption-label">Tabelle ${number}:</span> `;
    caption.appendChild(document.createTextNode(title));
    table.prepend(caption);
    tables.push({ id: table.id, number, title });
  }

  // Deckblatt und Verzeichnisse.
  const escape = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const rows = [
    ['Kurs', `${meta.kurs}, ${meta.hochschule}`],
    ['Lehrender', meta.lehrender],
    ['Team', meta.team.join(', ')],
    ['Hauptverantwortlich', meta.owner],
    ['Autorinnen und Autoren (Anteil)', meta.authors === 'offen' ? '–' : meta.authors],
    ['Stand', meta.stand],
    ['Repository', `<a href="${meta.repository}">${escape(meta.repository)}</a> (Branch ${escape(meta.branch)})`],
    ['Lauffähige Version', `<a href="${meta.live}">${escape(meta.live)}</a>`],
  ];
  const list = (entries, render) => entries.map(render).join('');
  const front = `
    <section class="cover">
      <div class="doctitle">${escape(meta.produkt)} · ${escape(meta.title)}</div>
      <div class="course">${escape(meta.kurs)} · ${escape(meta.hochschule)}</div>
      <div class="product">${escape(meta.produkt)}</div>
      <h1 class="title">${escape(meta.title)}</h1>
      <div class="subtitle">${escape(meta.untertitel)}</div>
      <div class="rule"></div>
      <table>${rows.map(([key, value]) => `<tr><td>${key}</td><td>${key === 'Repository' || key === 'Lauffähige Version' ? value : escape(value)}</td></tr>`).join('')}</table>
    </section>
    <section class="front">
      <h2 class="front-title">Inhaltsverzeichnis</h2>
      <ol>${list(tocEntries, (e) => `<li class="level-${e.level}"><a href="#${e.id}"><span class="nr">${e.number}</span>${escape(e.title)}</a></li>`)}</ol>
      ${figures.length ? `<h2 class="front-title">Abbildungsverzeichnis</h2><ol>${list(figures, (e) => `<li class="level-3"><a href="#${e.id}"><span class="nr">${e.number}</span>${escape(e.title)}</a></li>`)}</ol>` : ''}
      ${tables.length ? `<h2 class="front-title">Tabellenverzeichnis</h2><ol>${list(tables, (e) => `<li class="level-3"><a href="#${e.id}"><span class="nr">${e.number}</span>${escape(e.title)}</a></li>`)}</ol>` : ''}
    </section>`;
  content.insertAdjacentHTML('afterbegin', front);
  return { warnings, figures: figures.length, tables: tables.length, chapters: chapter };
}

function buildHtml(baseHref) {
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><base href="${baseHref}">
<style>${STYLE}</style>
<script>window.PagedConfig = { auto: false };</script>
<script src="${MARKED}"></script><script src="${MERMAID}"></script><script src="${PAGED}"></script></head>
<body><main id="content"></main></body></html>`;
}

/** Rendert alle Mermaid-Diagramme der Seite. Liefert Fehlertexte. */
async function renderDiagrams(page) {
  return page.evaluate(async () => {
    window.mermaid.initialize({ startOnLoad: false, theme: 'neutral', flowchart: { htmlLabels: false }, sequence: { wrap: true, noteMargin: 10 }, fontFamily: 'Helvetica Neue, Arial, sans-serif' });
    const errors = [];
    for (const node of document.querySelectorAll('.mermaid')) {
      try {
        await window.mermaid.run({ nodes: [node] });
      } catch (error) {
        errors.push(String(error?.message ?? error).split('\n')[0]);
        node.insertAdjacentHTML('beforeend', '<p class="diagram-error">Diagramm konnte nicht gerendert werden.</p>');
      }
    }
    return errors;
  });
}

function archive(target, paths) {
  execFileSync('git', ['archive', '--format=zip', '-o', target, 'HEAD', ...paths], { cwd: REPO });
}

async function main() {
  rmSync(BUILD, { recursive: true, force: true });
  mkdirSync(BUILD, { recursive: true });
  mkdirSync(DIAGRAMS, { recursive: true });
  const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: REPO }).toString().trim();
  const today = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const browser = await chromium.launch();
  const results = [];
  for (const [key, document] of Object.entries(META.dokumente)) {
    const page = await browser.newPage();
    const markdown = readFileSync(path.join(ABGABE, `${key}.md`), 'utf8');
    const htmlPath = path.join(BUILD, `${key}.html`);
    writeFileSync(htmlPath, buildHtml(pathToFileURL(ABGABE + path.sep).href));
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle' });
    const meta = { ...META, title: document.titel, owner: document.hauptverantwortlich, authors: document.autoren, stand: `${today} (Commit ${commit})` };
    const prepared = await page.evaluate(prepareDocument, { markdown, meta });
    const diagramErrors = await renderDiagrams(page);
    const svgs = await page.$$eval('.mermaid svg', (nodes) => nodes.map((node) => node.outerHTML));
    svgs.forEach((svg, index) => {
      const standalone = svg.includes('xmlns=') ? svg : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
      writeFileSync(path.join(DIAGRAMS, `${key}-${String(index + 1).padStart(2, '0')}.svg`), standalone);
    });
    await page.evaluate(async () => {
      await Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((resolve) => { img.onload = img.onerror = resolve; }))));
      await window.PagedPolyfill.preview();
    });
    const target = path.join(OUT, TARGETS[key](document.hauptverantwortlich));
    mkdirSync(path.dirname(target), { recursive: true });
    await page.pdf({ path: target, preferCSSPageSize: true, printBackground: true });
    const pages = await page.$$eval('.pagedjs_page', (nodes) => nodes.length);
    const warnings = [...prepared.warnings, ...diagramErrors.map((e) => `Diagramm fehlerhaft: ${e}`)];
    if (document.autoren === 'offen') warnings.push('Autorinnen und Autoren mit Anteil fehlen (abgabe/meta.json).');
    results.push({ target: path.relative(ABGABE, target), pages, ...prepared, warnings });
    await page.close();
  }
  await browser.close();

  const owners = Object.fromEntries(Object.entries(META.dokumente).map(([key, d]) => [key, d.hauptverantwortlich]));
  const implementation = path.join(OUT, `${owners.implementation}_implementation`);
  const testing = path.join(OUT, `${owners.testing}_testing`);
  mkdirSync(implementation, { recursive: true });
  mkdirSync(testing, { recursive: true });
  const links = `Repository: ${META.repository} (Branch ${META.branch})\nLauffähige Version: ${META.live}\nQuellcode-Stand im Archiv: Commit ${commit}\n`;
  writeFileSync(path.join(implementation, 'REPOSITORY.txt'), links);
  writeFileSync(path.join(OUT, 'LINKS.txt'), links);
  for (const folder of [implementation, testing]) {
    for (const file of readdirSync(folder)) if (/^SportMate-(quellcode|testcode)-.*\.zip$/.test(file)) rmSync(path.join(folder, file));
  }
  archive(path.join(implementation, `SportMate-quellcode-${commit}.zip`), []);
  archive(path.join(testing, `SportMate-testcode-${commit}.zip`), ['e2e', 'tests', 'vitest.config.mts', 'playwright.config.ts']);
  rmSync(BUILD, { recursive: true, force: true });

  for (const result of results) {
    console.log(`${result.target}: ${result.pages} Seiten, ${result.chapters} Kapitel, ${result.figures} Abbildungen, ${result.tables} Tabellen im Verzeichnis`);
    for (const warning of result.warnings) console.log(`  Warnung: ${warning}`);
  }
  console.log(`Quellcode- und Testcode-Archiv aus Commit ${commit} (nur committeter Stand).`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
