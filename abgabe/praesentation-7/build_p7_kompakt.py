# -*- coding: utf-8 -*-
"""Kompakte Praesentation 7 "Abschluss" (SportMate, 16.12.2026).

Aufruf:  python build_p7_kompakt.py
Ausgabe: SportMate_P7_kompakt.pptx im selben Ordner.

Stil, Farben und Helfer wie abgabe/praesentation-6/build_p6_kompakt.py. 6 Folien, eine Kernaussage pro Folie,
Details in den Sprechernotizen. Letzte Folie leitet in die Live-Demo ueber.

Quellen der Zahlen:
- Vitest: make check am 15.12.2026 auf develop @1fa951c; Coverage: npx vitest run --coverage auf @c68c63a.
- Playwright: Lauf am 15.12.2026 auf develop @1fa951c (npx playwright test), nach Anpassung der Tests an F-72/F-74/F-80.
- Nutzertest: docs/testing/nutzertests/2026-12-08-runde-1/auswertung.md (NT1).
- Fehler: docs/testing/fehlerprotokoll.md. F-57/F-58 per PR #36, #34, #56 gemergt.
- "Was lief gut" ist ein Vorschlag (Orchestrator) und vom Team zu bestaetigen; "lief schlecht" stammt vom Team.
"""
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent
SHOTS = REPO / "docs" / "testing" / "screenshots"
OUT = HERE / "SportMate_P7_kompakt.pptx"

# ---------------------------------------------------------------- ZAHLEN
DATUM_PRAES = "16.12.2026"
LIVE_URL = "sportmate-gamma.vercel.app"
TEAM = ["Julien", "Renat", "Paulo", "Niklas"]

VITEST_OK, VITEST_SKIP = 1616, 2
E2E_OK, E2E_FAIL, E2E_SKIP = 317, 3, 2   # 3 wackelig (scheitern nur gelegentlich unter Last)
COVERAGE = "95 %"                         # src/lib, Zeilen 95,52 %
COMMITS = 389
BUGS_GESAMT, BUGS_BEHOBEN = 6, 5

SPRECHER = {1: "Julien", 2: "Paulo", 3: "Niklas", 4: "Niklas", 5: "Renat", 6: "Paulo"}

# ---------------------------------------------------------------- DESIGN (wie P5/P6, docs/design.md)
BG = RGBColor(0xF7, 0xF6, 0xF2)
SURFACE = RGBColor(0xFF, 0xFF, 0xFF)
INK = RGBColor(0x15, 0x17, 0x1A)
INK2 = RGBColor(0x5B, 0x60, 0x68)
MUTED = RGBColor(0x9A, 0x9F, 0xA6)
LINE = RGBColor(0xE7, 0xE5, 0xDF)
ACCENT = RGBColor(0xE8, 0x55, 0x2B)
GOOD = RGBColor(0x2E, 0x7D, 0x4F)
WARN = RGBColor(0xB7, 0x79, 0x1F)
FONT = "Arial"

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
BLANK = prs.slide_layouts[6]
W = 13.333
M = 0.8
N_FOLIEN = 6


# ---------------------------------------------------------------- HELFER (aus P6)
def text(slide, x, y, w, h, paras, size=20, color=INK, bold=False, align=PP_ALIGN.LEFT,
         anchor=MSO_ANCHOR.TOP, spacing=1.1, space_after=6):
    """paras: str | list[str | list[(text, dict)]]. Ein dict kann size/bold/color setzen."""
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.auto_size = None
    tf.vertical_anchor = anchor
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Inches(0)
    if isinstance(paras, str):
        paras = [paras]
    for i, p in enumerate(paras):
        para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        para.alignment = align
        para.line_spacing = spacing
        para.space_after = Pt(space_after)
        for t, st in ([(p, {})] if isinstance(p, str) else p):
            r = para.add_run()
            r.text = t
            f = r.font
            f.size = Pt(st.get("size", size))
            f.bold = st.get("bold", bold)
            f.color.rgb = st.get("color", color)
            f.name = FONT
    return tb


def shape(slide, kind, x, y, w, h, fill=SURFACE, line=LINE, line_w=1.0, radius=None):
    s = slide.shapes.add_shape(kind, Inches(x), Inches(y), Inches(w), Inches(h))
    if radius is not None:
        s.adjustments[0] = radius
    if fill is None:
        s.fill.background()
    else:
        s.fill.solid()
        s.fill.fore_color.rgb = fill
    if line is None:
        s.line.fill.background()
    else:
        s.line.color.rgb = line
        s.line.width = Pt(line_w)
    s.shadow.inherit = False
    s.text_frame.text = ""
    return s


def box(slide, x, y, w, h, **kw):
    kind = MSO_SHAPE.ROUNDED_RECTANGLE if kw.get("radius") is not None else MSO_SHAPE.RECTANGLE
    return shape(slide, kind, x, y, w, h, **kw)


def hline(slide, x, y, w, color=LINE, weight=1.0):
    return box(slide, x, y, w, weight / 72.0, fill=color, line=None)


def dot(slide, x, y, color, d=0.22):
    return shape(slide, MSO_SHAPE.OVAL, x, y, d, d, fill=color, line=None)


def wordmark(slide, x, y, size, color=INK):
    text(slide, x, y, 6, size / 50, [[("sportmate", {"bold": True, "color": color}),
                                      (".", {"bold": True, "color": ACCENT})]], size=size)


def background(slide, color=BG):
    slide.background.fill.solid()
    slide.background.fill.fore_color.rgb = color


def base(n, headline):
    """Ruhiges Grundgeruest: Wortmarke, Seitenzahl, Satz-Ueberschrift."""
    s = prs.slides.add_slide(BLANK)
    background(s)
    wordmark(s, M, 0.43, 16)
    text(s, W - M - 2, 0.47, 2, 0.3, f"{n:02d} / {N_FOLIEN:02d}", size=12, color=MUTED, align=PP_ALIGN.RIGHT)
    text(s, M, 1.0, W - 2 * M, 1.0, headline, size=36, bold=True, spacing=1.0)
    return s


def picture(slide, path, x, y, h):
    pic = slide.shapes.add_picture(str(path), Inches(x), Inches(y))
    ratio = pic.image.size[0] / pic.image.size[1]
    pic.height = Inches(h)
    pic.width = Inches(h * ratio)
    pic.line.color.rgb = LINE
    pic.line.width = Pt(1)
    return pic


def notes(slide, n, body):
    slide.notes_slide.notes_text_frame.text = f"Sprecher (Vorschlag): {SPRECHER[n]}\n\n" + body.strip()


# ================================================================ FOLIE 1 Titel
s = prs.slides.add_slide(BLANK)
background(s)
text(s, M, 1.25, 7, 0.3, "SOFTWAREPROJEKT · PRÄSENTATION 7", size=14, color=INK2, bold=True)
wordmark(s, M - 0.05, 1.7, 80)
text(s, M, 3.2, 7.8, 0.8, "Abschluss & Projektabgabe", size=40, bold=True)
text(s, M, 4.15, 7.5, 0.9, "Sport in Flensburg finden – spontan und gemeinsam.", size=20, color=INK2)
hline(s, M, 5.35, 6.6)
text(s, M, 5.55, 7.5, 0.4, " · ".join(TEAM), size=18, bold=True)
text(s, M, 6.0, 7.5, 0.4, [[(f"{DATUM_PRAES}  ·  ", {"color": INK2}), (LIVE_URL, {"color": INK})]], size=18)
picture(s, SHOTS / "entdecken-mobil.png", 9.35, 0.5, 6.5)
notes(s, 1, """
Redetext (ca. 20 Sekunden):
Hallo, wir sind Team SportMate. Heute ist unsere Abschlusspräsentation.
Wir zeigen kurz, was SportMate heute kann, wie gut wir getestet haben, was wir aus dem Projekt mitnehmen,
und zum Schluss die App live.
""")

# ================================================================ FOLIE 2 Was SportMate kann
s = base(2, "Das kann SportMate heute")
cards = [("01", "Treffen finden", "Karte, Liste und Filter nach Sportart, Zeit, Niveau und Alter"),
         ("02", "Mitmachen & organisieren", "Mit einem Klick teilnehmen oder selbst ein Treffen anlegen"),
         ("03", "Halle anfragen", "Betreiber bestätigen, Bezahlung im Testmodus über Stripe"),
         ("04", "Profil & Sicherheit", "Eigenes Profil, Teilnehmende melden und blockieren")]
cw, cg = (W - 2 * M - 3 * 0.3) / 4, 0.3
for i, (nr, h, t) in enumerate(cards):
    xx = M + i * (cw + cg)
    box(s, xx, 2.4, cw, 3.1, fill=SURFACE, line=LINE, radius=0.06)
    text(s, xx + 0.3, 2.65, cw - 0.6, 0.5, nr, size=28, bold=True, color=ACCENT)
    text(s, xx + 0.3, 3.35, cw - 0.6, 0.8, h, size=21, bold=True, spacing=1.0)
    text(s, xx + 0.3, 4.2, cw - 0.6, 1.2, t, size=15, color=INK2, spacing=1.1)
stats = [(str(COMMITS), "Commits im Projekt-Repository"), ("4", "Personen, feste Rollen"), ("online", LIVE_URL)]
colw = (W - 2 * M - 2 * 0.6) / 3
for i, (zahl, lab) in enumerate(stats):
    xx = M + i * (colw + 0.6)
    text(s, xx, 5.85, colw, 0.7, zahl, size=36, bold=True, spacing=0.9)
    text(s, xx, 6.55, colw, 0.4, lab, size=15, color=INK2)
notes(s, 2, """
Redetext (ca. 1 Minute):
SportMate ist eine Web-App für Flensburg: Man findet Sporttreffen in der Nähe, sieht vorher alles Wichtige –
Zeit, Ort, Niveau, Kosten, freie Plätze – und ist mit einem Klick dabei. Wer selbst etwas organisieren will, legt in drei Schritten ein Treffen an.
Dazu kommt der Hallenpilot: Gruppen fragen eine Halle an, Betreiber bestätigen, und seit P6 lässt sich eine Buchung im Testmodus über Stripe bezahlen.
Neu seit P6 sind außerdem Profile sowie Melden und Blockieren von Teilnehmenden, damit Treffen mit Fremden sicherer werden.
Die App ist die ganze Zeit online erreichbar.
""")

# ================================================================ FOLIE 3 Wie wir pruefen
s = base(3, "Jede Änderung wird mehrfach geprüft")
kz = [(f"{VITEST_OK:,}".replace(",", "."), "automatische Tests", "prüfen die Logik der App, z. B. Regeln fürs Teilnehmen"),
      (f"{E2E_OK:,}".replace(",", "."), f"von {E2E_OK + E2E_FAIL} Klickpfaden grün", "spielen echte Nutzerwege durch – auf Handy und Desktop"),
      (COVERAGE, "der Kernlogik getestet", "Anteil der Codezeilen, die ein Test ausführt")]
colw = (W - 2 * M - 2 * 0.6) / 3
for i, (zahl, lab, sub) in enumerate(kz):
    xx = M + i * (colw + 0.6)
    hline(s, xx, 2.35, colw, color=INK, weight=1.5)
    text(s, xx, 2.5, colw, 1.0, zahl, size=60, bold=True, spacing=0.9)
    text(s, xx, 3.55, colw, 0.4, lab, size=20, bold=True)
    text(s, xx, 4.0, colw, 0.8, sub, size=15, color=INK2)
steps = ["Test zuerst schreiben", "Funktion bauen", "Alle Tests grün", "Review durch zweite Person", "Merge & live"]
sy = 5.55
sw = (W - 2 * M) / len(steps)
box(s, M, sy - 0.25, W - 2 * M, 1.35, fill=SURFACE, line=LINE, radius=0.08)
for i, st in enumerate(steps):
    xx = M + i * sw
    dot(s, xx + 0.35, sy + 0.1, ACCENT if i == len(steps) - 1 else INK, d=0.24)
    if i < len(steps) - 1:
        hline(s, xx + 0.65, sy + 0.21, sw - 0.45, color=MUTED, weight=1.5)
    text(s, xx + 0.3, sy + 0.5, sw - 0.3, 0.5, st, size=15, bold=True)
notes(s, 3, f"""
Kriterium: Qualitätsdiskussion (Testergebnisse).

Redetext (ca. 1 Minute):
Qualität sichern wir auf mehreren Ebenen. Unten seht ihr unseren Ablauf für jede Änderung:
Zuerst wird ein Test geschrieben, der fehlschlägt, dann die Funktion gebaut. Erst wenn alle Tests grün sind,
schaut eine zweite Person über den Pull Request – erst dann wird gemergt und die Änderung geht live.

Die Zahlen oben stammen aus dem Lauf vom 15.12.2026 auf dem aktuellen Stand:
{VITEST_OK} automatische Tests bestanden ({VITEST_SKIP} bewusst übersprungen, das sind Tests gegen die echte Datenbank, die Zugangsdaten brauchen),
{E2E_OK} von {E2E_OK + E2E_FAIL} Klickpfaden mit Playwright grün, auf einem Handy- und einem Desktop-Profil ({E2E_SKIP} übersprungen, z. B. reine Handy-Fälle im Desktop-Profil).
Die {E2E_FAIL} übrigen sind wackelig: Sie scheitern nur gelegentlich, wenn viele Tests gleichzeitig laufen; in Wiederholungen sind sie meist grün.
Gut für die Qualitätsdiskussion: Nach den Bezahl-Funktionen waren zunächst 69 Klickpfade rot. Die meisten Tests waren nur veraltet,
aber zwei Fehler waren echt und sind jetzt behoben: Nach dem Bezahlen eines Anteils ging es zur falschen Seite zurück,
und auf dem Handy verdeckte das Demo-Banner einen Knopf auf der Karte. Genau dafür haben wir die Klickpfade.
Außerdem werden {COVERAGE} der Codezeilen in unserer Kernlogik von Tests ausgeführt.
Typprüfung und Linter laufen bei jedem Commit mit.
""")

# ================================================================ FOLIE 4 Was die Tests zeigen
s = base(4, "Der Kern trägt – mit klaren Grenzen")
lw = (W - 2 * M - 0.5) / 2
# links: Ergebnisse
box(s, M, 2.3, lw, 4.5, fill=SURFACE, line=LINE, radius=0.05)
text(s, M + 0.4, 2.55, lw - 0.8, 0.3, "ERGEBNISSE", size=14, bold=True, color=GOOD)
res = [("5 von 5", "Aufgaben im Nutzertest ohne Hilfe gelöst"),
       ("4,0 von 5", "Bewertung im Fragebogen, „sieht ansprechend aus“: 5"),
       (f"{BUGS_BEHOBEN} von {BUGS_GESAMT}", "gefundene Fehler behoben, jeweils mit Test abgesichert")]
for i, (zahl, t) in enumerate(res):
    yy = 3.0 + i * 0.85
    text(s, M + 0.4, yy, 1.9, 0.6, zahl, size=24, bold=True, anchor=MSO_ANCHOR.MIDDLE, space_after=0)
    text(s, M + 2.35, yy, lw - 2.75, 0.6, t, size=15, color=INK2, anchor=MSO_ANCHOR.MIDDLE, space_after=0)
hline(s, M + 0.4, 5.6, lw - 0.8)
text(s, M + 0.4, 5.75, lw - 0.8, 0.9,
     [[("Schwachstelle war das Erstellen eines Treffens", {"bold": True, "color": INK}),
       (" (Endzeit, Altersangabe). Beides haben wir danach verbessert.", {})]], size=15, color=INK2)
# rechts: Grenzen
rx = M + lw + 0.5
box(s, rx, 2.3, lw, 4.5, fill=SURFACE, line=WARN, line_w=1.5, radius=0.05)
text(s, rx + 0.4, 2.55, lw - 0.8, 0.3, "GRENZEN – EHRLICH GESAGT", size=14, bold=True, color=WARN)
lim = [("Wenige Testpersonen", "Nur eine Person hat den Nutzertest vollständig durchlaufen."),
       ("Datenbank teils von Hand geprüft", "Rechte und Doppelbuchungsschutz nicht vollautomatisch."),
       ("Bezahlen nur im Testmodus", "Keine echten Zahlungen, kein echter Hallenbetreiber.")]
for i, (h, t) in enumerate(lim):
    yy = 3.0 + i * 1.15
    dot(s, rx + 0.4, yy + 0.08, WARN, d=0.16)
    text(s, rx + 0.75, yy, lw - 1.15, 0.4, h, size=18, bold=True)
    text(s, rx + 0.75, yy + 0.4, lw - 1.15, 0.6, t, size=15, color=INK2)
notes(s, 4, f"""
Kriterium: Qualitätsdiskussion ist fundiert – Stärken und Grenzen.

Redetext (ca. 1,5 Minuten):
Was sagen die Tests? Im Nutzertest am 08.12. hat eine Person außerhalb des Teams alle fünf Aufgaben ohne Hilfe gelöst:
Treffen finden, Details lesen, teilnehmen, absagen und selbst ein Treffen erstellen. Finden und Teilnehmen ging in Sekunden,
das Erstellen dauerte zwei Minuten. Im Fragebogen kam im Schnitt 4,0 von 5 heraus; am besten bewertet: die App sieht ansprechend aus.
Die Schwachstelle war das Erstellen: Die Endzeit blieb stehen, wenn man den Beginn änderte, und die Altersangabe wirkte wie eine Bedingung.
Daraus wurden zwei Stories (F-57, F-58), beide sind inzwischen gemergt.
Im Fehlerprotokoll stehen {BUGS_GESAMT} Fehler, {BUGS_BEHOBEN} davon behoben; offen ist BUG-06, ein Fokusproblem im Belegungskalender.

Genauso wichtig sind die Grenzen:
Erstens hatten wir zu wenige Testpersonen – eine Person ist ein Eindruck, keine Statistik.
Zweitens: Die Datenbankregeln für Rechte und gegen Doppelbuchungen haben wir teils nur von Hand geprüft, nicht automatisch in jeder Pipeline.
Drittens läuft das Bezahlen nur im Stripe-Testmodus, und kein echter Hallenbetreiber hat den Pilot genutzt.
Außerdem lässt sich der Mutation Score unseres Messtools unter Windows nicht verlässlich messen.
""")

# ================================================================ FOLIE 5 Reflexion
s = base(5, "Reflexion: Langsamer Start, starker Endspurt")
cols = [("LIEF GUT", GOOD, ["Mit Agenten-Ablauf sehr hohes Tempo",
                           "Feste Rollen, klare Zuständigkeiten",
                           "App früh online, immer echter Stand"]),
        ("LIEF SCHLECHT", ACCENT, ["Ideenfindung hat lange gedauert",
                                   "Anfangsphase ohne klaren Plan",
                                   "KI-Agenten-Strategie erst spät gestartet"]),
        ("NÄCHSTES MAL", INK, ["Arbeitsweise in Woche 1 festlegen",
                               "Früher mit mehr Personen testen",
                               "Gleichmäßig arbeiten statt Endspurt"])]
cw3 = (W - 2 * M - 2 * 0.4) / 3
for i, (lab, col, items) in enumerate(cols):
    xx = M + i * (cw3 + 0.4)
    box(s, xx, 2.35, cw3, 4.35, fill=SURFACE, line=LINE, radius=0.05)
    dot(s, xx + 0.4, 2.72, col, d=0.22)
    text(s, xx + 0.8, 2.66, cw3 - 1.2, 0.35, lab, size=16, bold=True, color=col)
    for j, it in enumerate(items):
        yy = 3.4 + j * 1.0
        hline(s, xx + 0.4, yy - 0.15, cw3 - 0.8)
        text(s, xx + 0.4, yy, cw3 - 0.8, 0.8, it, size=19, spacing=1.05)

notes(s, 5, """
Kriterium: Reflexion – was lief gut, was schlecht, was würden wir anders machen.
HINWEIS: „Lief gut“ ist ein Vorschlag und vom Team vor der Präsentation zu bestätigen oder anzupassen.

Redetext (ca. 1,5 Minuten):
Unser Projekt hatte einen langsamen Start und einen starken Endspurt. Im Projekt-Repository sieht man das an den Commits:
lange passierte wenig, dann kamen zwei große Schübe – Ende November vor P5 und Anfang Dezember vor P6.

Was lief schlecht? Die Ideenfindung hat lange gedauert, und die Anfangsphase war unklar: Wir wussten lange nicht genau,
wie wir arbeiten wollen. Unsere Strategie mit KI-Agenten – feste Rollen für Planen, Testen, Programmieren und Review –
haben wir erst spät entwickelt und begonnen.

Was lief gut? Sobald dieser Ablauf stand, ging es sehr schnell: allein in der Woche ab dem 07.12. über 300 Commits.
Die festen Rollen im Team – Anforderungen, Design, Implementierung, Management und Testen – haben Abstimmung gespart.
Und weil die App früh online war, konnten wir in jeder Präsentation den echten Stand zeigen.

Was würden wir anders machen? Die Arbeitsweise gleich in der ersten Woche festlegen, früher und mit mehr echten Personen testen,
und gleichmäßiger arbeiten statt in Endspurts.
""")

# ================================================================ FOLIE 6 Demo
s = prs.slides.add_slide(BLANK)
background(s, INK)
wordmark(s, M, 0.43, 16, color=SURFACE)
text(s, W - M - 2, 0.47, 2, 0.3, f"{N_FOLIEN:02d} / {N_FOLIEN:02d}", size=12, color=MUTED, align=PP_ALIGN.RIGHT)
text(s, M, 1.9, W - 2 * M, 0.4, "LIVE-DEMO", size=16, bold=True, color=ACCENT)
text(s, M, 2.4, W - 2 * M, 2.2, "Jetzt zeigen wir euch SportMate.", size=60, bold=True, color=SURFACE, spacing=0.95)
flow = ["Treffen finden", "Teilnehmen", "Treffen erstellen", "Halle anfragen & bezahlen"]
fw = (W - 2 * M) / len(flow)
for i, f in enumerate(flow):
    xx = M + i * fw
    text(s, xx, 4.95, 0.5, 0.4, str(i + 1), size=20, bold=True, color=ACCENT)
    text(s, xx + 0.45, 4.95, fw - 0.6, 0.8, f, size=20, bold=True, color=SURFACE)
box(s, M, 6.15, 4.6, 0.55, fill=SURFACE, line=None, radius=0.5)
text(s, M, 6.15, 4.6, 0.55, LIVE_URL, size=17, bold=True, color=INK, align=PP_ALIGN.CENTER,
     anchor=MSO_ANCHOR.MIDDLE, space_after=0)
notes(s, 6, f"""
Kriterium: Demo der finalen, lauffähigen Software.

Überleitung: Genug Folien – jetzt zeigen wir euch SportMate live.

Demo-Ablauf (ca. 5 Minuten), im Browser unter https://{LIVE_URL}, am besten in der Handy-Ansicht:
1. Treffen finden: Startseite, „Treffen entdecken“, Filter Sportart, Karte und Liste.
2. Teilnehmen: Treffen öffnen, Details zeigen, mit Testkonto anmelden, „Jetzt teilnehmen“ → „Du bist dabei“, wieder absagen.
3. Treffen erstellen: Drei-Schritte-Assistent, Ort auf der Karte, veröffentlichen.
4. Halle anfragen und bezahlen: Bereich „Hallen“, Halle öffnen, Belegungskalender, Zeit anfragen, als Betreiber bestätigen,
   Zahlung im Stripe-Testmodus.

VOR DER DEMO PRÜFEN: Testkonten bereithalten (keine Zugangsdaten auf Folien), Seed-Treffen liegen evtl. in der Vergangenheit
(vorher auffrischen), ob Stripe live oder nur im Demo-Modus läuft (stripe/ZUGAENGE.md). Danach angelegte Treffen/Anfragen absagen.
""")

prs.save(OUT)
print(f"gespeichert: {OUT}")
