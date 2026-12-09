# -*- coding: utf-8 -*-
"""Kompakte Praesentation 6 "Nutzertests & Reifegrad" (SportMate, 09.12.2026).

Aufruf:  python build_p6_kompakt.py
Ausgabe: SportMate_P6_kompakt.pptx im selben Ordner.

Stil, Farben und Helfer wie abgabe/praesentation-5/build_p5_kompakt.py: 8 Folien, eine Kernaussage pro Folie als
Satz-Ueberschrift, Details und Kriterium in den Sprechernotizen.

WICHTIG: Die Ergebnisse des Nutzertests lagen beim Bauen (07.12.2026) noch NICHT vor. Alle Stellen mit
PLATZHALTER ("[folgt – vor P6 eintragen]") muessen vor der Praesentation mit echten Werten aus
docs/feedback/roh/ bzw. docs/feedback.md gefuellt werden – dafuer den Block ERGEBNISSE unten ausfuellen und das
Skript neu laufen lassen. Nichts schaetzen, nichts erfinden.

Quellen der Zahlen (vorher nachgeprueft):
- Laeufe nach dem ID-Abgleich (07.12.2026, Stand de30622): make check gruen (Vitest 506 bestanden / 2 uebersprungen,
  ESLint 0, tsc 0), npx playwright test 186 bestanden / 2 uebersprungen. src/lib/venues 100 % Zeilen laut
  Reviewer-Eintraegen in specs/F-33, F-34, F-35, F-43, F-49, F-50/log.md (Stand 7685d8a).
- ID-Abgleich mit Renats Backlog-Gliederung E-7/E-8: docs/decisions/0013-id-abgleich-hallenpilot.md
  (Pilot F-36 -> F-42/F-43, F-37 -> F-49, F-38 -> F-50).
- docs/backlog.md: Release 1 = 14 Stories, 11 umgesetzt, 3 teilweise (F-12, F-13, F-22); E-7/E-8: F-33, F-34, F-35, F-37, F-39, F-40, F-42, F-43, F-49, F-50 "teilweise", F-38 und F-41 offen
  (Demo-Modus gruen, Migration 0003 nicht angewendet, menschliche Freigabe fehlt); FB-28, SIM-05, H-3b.
- docs/testing/nutzertest-plan.md: Aufgaben A1–A6, Messgroessen, SUS, Ziel 5 Personen, NFR-1 ≤ 120 s.
- docs/tech-debt.md: 4 offene Eintraege vom 07.12.2026.
- abgabe/LUECKEN.md Abschnitt A: A3, A4, A7, A9, A10, A11.
"""
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.dml import MSO_LINE
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent
SHOTS = REPO / "docs" / "testing" / "screenshots"
SHOTS_E8 = REPO / "specs" / "F-43" / "screenshots"
SHOTS_F39 = REPO / "specs" / "F-39" / "screenshots"
OUT = HERE / "SportMate_P6_kompakt.pptx"

# ---------------------------------------------------------------- ZAHLEN
STAND = "07.12.2026"
COMMIT = "de30622"                         # develop nach Merge origin/develop und ID-Abgleich (ADR-0013)
DATUM_PRAES = "09.12.2026"
DATUM_ABGABE = "16.12.2026"
LIVE_URL = "sportmate-gamma.vercel.app"
TEAM = ["Julien", "Renat", "Paulo", "Niklas"]

VITEST_OK, VITEST_SKIP = 506, 2            # make check nach dem ID-Abgleich
E2E_OK, E2E_SKIP = 186, 2                  # npx playwright test, ebd.
COV_VENUES_ZEILEN = "100 %"                # src/lib/venues, Zeilen
TSC_FEHLER, ESLINT_BEFUNDE = 0, 0
VITEST_VOR_E8 = 308                        # Ausgangslage develop @92d070d (specs/F-33/log.md)
R1_STORIES, R1_UMGESETZT, R1_TEILWEISE = 14, 11, 3
E8_STORIES = 10                            # E-7/E-8 nach Renats Gliederung: teilweise (F-38, F-41 offen)
TECH_DEBT_OFFEN = 4                        # docs/tech-debt.md, Status "offen"
NUTZERTEST_ZIEL_PERSONEN = 5               # nutzertest-plan.md, Abschnitt 3 (Ziel, kein Ergebnis)

# ---------------------------------------------------------------- ERGEBNISSE (vor P6 eintragen!)
PLATZHALTER = "[folgt – vor P6 eintragen]"
ERG_PERSONEN = PLATZHALTER                 # z. B. "5"
ERG_SUS_MITTEL = PLATZHALTER               # Mittelwert 0–100
ERG_NFR1 = PLATZHALTER                     # z. B. "x von n in ≤ 120 s ohne Hilfe"
ERG_AUFGABEN = {                           # Aufgabe -> (Erfolg ohne Hilfe "x von n", Kernbeobachtung)
    "A1": (PLATZHALTER, PLATZHALTER),
    "A2": (PLATZHALTER, PLATZHALTER),
    "A3": (PLATZHALTER, PLATZHALTER),
    "A4": (PLATZHALTER, PLATZHALTER),
    "A5": (PLATZHALTER, PLATZHALTER),
    "A6": (PLATZHALTER, PLATZHALTER),
}
ERG_KONSEQUENZEN = [                       # (Befund, Konsequenz, Story/FB-ID) – nur aus dem Register uebernehmen
    (PLATZHALTER, PLATZHALTER, PLATZHALTER),
    (PLATZHALTER, PLATZHALTER, PLATZHALTER),
    (PLATZHALTER, PLATZHALTER, PLATZHALTER),
]

# Wer spricht welche Folie (Vorschlag, je zwei Folien pro Person, vom Team anzupassen)
SPRECHER = {1: "Julien", 2: "Paulo", 3: "Julien", 4: "Niklas", 5: "Julien",
            6: "Paulo", 7: "Niklas", 8: "Renat"}

# ---------------------------------------------------------------- DESIGN (wie P5, docs/design.md)
BG = RGBColor(0xF7, 0xF6, 0xF2)
SURFACE = RGBColor(0xFF, 0xFF, 0xFF)
INK = RGBColor(0x15, 0x17, 0x1A)
INK2 = RGBColor(0x5B, 0x60, 0x68)
MUTED = RGBColor(0x9A, 0x9F, 0xA6)
LINE = RGBColor(0xE7, 0xE5, 0xDF)
ACCENT = RGBColor(0xE8, 0x55, 0x2B)
WARN = RGBColor(0xB7, 0x79, 0x1F)
FONT = "Arial"
MONO = "Consolas"

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
BLANK = prs.slide_layouts[6]
W = 13.333
M = 0.8
N_FOLIEN = 8


# ---------------------------------------------------------------- HELFER (aus P5 uebernommen)
def text(slide, x, y, w, h, paras, size=20, color=INK, bold=False, align=PP_ALIGN.LEFT,
         anchor=MSO_ANCHOR.TOP, spacing=1.1, space_after=6, mono=False):
    """paras: str | list[str | list[(text, dict)]]. Ein dict kann size/bold/color/mono setzen."""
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
            f.name = MONO if st.get("mono", mono) else FONT
    return tb


def shape(slide, kind, x, y, w, h, fill=SURFACE, line=LINE, line_w=1.0, radius=None, dash=False):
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
        if dash:
            s.line.dash_style = MSO_LINE.DASH
    s.shadow.inherit = False
    s.text_frame.text = ""
    return s


def box(slide, x, y, w, h, **kw):
    kind = MSO_SHAPE.ROUNDED_RECTANGLE if kw.get("radius") is not None else MSO_SHAPE.RECTANGLE
    return shape(slide, kind, x, y, w, h, **kw)


def hline(slide, x, y, w, color=LINE, weight=1.0):
    return box(slide, x, y, w, weight / 72.0, fill=color, line=None)


def arrow(slide, x, y, w=0.5, color=MUTED):
    """Schlanker Pfeil nach rechts: Linie plus kleine Spitze."""
    hline(slide, x, y, w - 0.12, color=color, weight=2)
    tri = shape(slide, MSO_SHAPE.ISOSCELES_TRIANGLE, x + w - 0.16, y - 0.075, 0.16, 0.18, fill=color, line=None)
    tri.rotation = 90


def wordmark(slide, x, y, size):
    text(slide, x, y, 6, size / 50, [[("sportmate", {"bold": True}), (".", {"bold": True, "color": ACCENT})]], size=size)


def base(n, headline):
    """Ruhiges Grundgeruest: Wortmarke, Seitenzahl, Satz-Ueberschrift."""
    s = prs.slides.add_slide(BLANK)
    s.background.fill.solid()
    s.background.fill.fore_color.rgb = BG
    wordmark(s, M, 0.43, 16)
    text(s, W - M - 2, 0.47, 2, 0.3, f"{n:02d} / {N_FOLIEN:02d}", size=12, color=MUTED, align=PP_ALIGN.RIGHT)
    text(s, M, 1.0, W - 2 * M, 1.3, headline, size=36, bold=True, spacing=1.0)
    return s


def value(slide, x, y, w, h, wert, size=16, align=PP_ALIGN.LEFT, bold=True):
    """Ergebniswert; ist er noch ein Platzhalter, wird er gestrichelt und in Warnfarbe gezeigt."""
    if wert == PLATZHALTER:
        box(slide, x, y, w, h, fill=None, line=WARN, line_w=1.25, radius=0.15, dash=True)
        text(slide, x + 0.12, y, w - 0.24, h, wert, size=size, bold=True, color=WARN, align=align,
             anchor=MSO_ANCHOR.MIDDLE, space_after=0)
    else:
        text(slide, x, y, w, h, wert, size=size, bold=bold, color=INK, align=align, anchor=MSO_ANCHOR.MIDDLE,
             space_after=0)


def picture(slide, path, x, y, h, crop=None):
    """Screenshot mit feiner Rahmenlinie; crop = (links, oben, rechts, unten) als Anteile."""
    pic = slide.shapes.add_picture(str(path), Inches(x), Inches(y))
    if crop:
        pic.crop_left, pic.crop_top, pic.crop_right, pic.crop_bottom = crop
    ratio = pic.image.size[0] * (1 - (crop[0] + crop[2] if crop else 0)) / (
        pic.image.size[1] * (1 - (crop[1] + crop[3] if crop else 0)))
    pic.height = Inches(h)
    pic.width = Inches(h * ratio)
    pic.line.color.rgb = LINE
    pic.line.width = Pt(1)
    return pic


def notes(slide, n, body):
    slide.notes_slide.notes_text_frame.text = f"Sprecher (Vorschlag): {SPRECHER[n]}\n\n" + body.strip()


# ================================================================ FOLIE 1 Titel
s = prs.slides.add_slide(BLANK)
s.background.fill.solid()
s.background.fill.fore_color.rgb = BG
text(s, M, 1.25, 7, 0.3, "SOFTWAREPROJEKT · PRÄSENTATION 6", size=14, color=INK2, bold=True)
wordmark(s, M - 0.05, 1.7, 80)
text(s, M, 3.2, 7.5, 0.8, "Nutzertests & Reifegrad", size=40, bold=True)
text(s, M, 4.15, 7.5, 0.5, "Was echte Menschen mit SportMate erleben – und was noch fehlt.", size=20, color=INK2)
hline(s, M, 5.35, 6.6)
text(s, M, 5.55, 7.5, 0.4, " · ".join(TEAM), size=18, bold=True)
text(s, M, 6.0, 7.5, 0.4, [[(f"{DATUM_PRAES}  ·  ", {"color": INK2}), (LIVE_URL, {"color": INK})]], size=18)
picture(s, SHOTS_E8 / "mobil-390-betreiberbereich.png", 9.35, 0.5, 6.5)
notes(s, 1, f"""
Kriterium: Einstieg; Überblick über alle vier P6-Kriterien.

Redetext (ca. 30 Sekunden):
Guten Tag, wir sind Team SportMate. Heute: Nutzertests und Reifegrad.
Wir zeigen vier Dinge: erstens, wie wir mit realen Personen getestet haben, zweitens, was dabei herauskam und was wir daraus ableiten,
drittens die laufende App online unter {LIVE_URL}, und viertens, wie weit wir sind und was bis zur Abgabe am {DATUM_ABGABE} noch fehlt.
Rechts seht ihr das Neueste seit P5: den Betreiberbereich des Hallen-Buchungspiloten.

Hintergrund: Alle Zahlen stammen aus den Prüfläufen vom {STAND} (make check und Playwright nach dem ID-Abgleich), Stand develop {COMMIT}.
""")

# ================================================================ FOLIE 2 Seit P5
s = base(2, "Seit P5 haben wir den Hallen-Buchungspilot gebaut")
stories = [("F-33", "Halle anfragen", "Status „Angefragt“"),
           ("F-34", "Preis & Storno", "vor dem Absenden"),
           ("F-35", "Betreiber entscheidet", "nur einmal bestätigt"),
           ("F-42/43", "Halle anbieten", "Rolle vergibt das Team"),
           ("F-49", "Kalender", "Belegung je Halle"),
           ("F-50", "Treffen + Halle", "an Buchung gekoppelt")]
cw, cg, cy, chh = 1.78, 0.21, 2.45, 1.65
for i, (fid, name, sub) in enumerate(stories):
    xx = M + i * (cw + cg)
    box(s, xx, cy, cw, chh, fill=SURFACE, line=LINE, radius=0.08)
    text(s, xx + 0.2, cy + 0.18, cw - 0.3, 0.3, fid, size=14, bold=True, color=ACCENT, mono=True)
    text(s, xx + 0.2, cy + 0.5, cw - 0.3, 0.6, name, size=17, bold=True, spacing=1.0)
    text(s, xx + 0.2, cy + 1.15, cw - 0.3, 0.4, sub, size=13, color=INK2, spacing=1.0)
kz = [(str(VITEST_OK), "Tests bestanden", f"Vitest, {VITEST_SKIP} übersprungen"),
      (str(E2E_OK), "Klickpfade bestanden", f"Playwright, {E2E_SKIP} übersprungen"),
      (COV_VENUES_ZEILEN, "Zeilen abgedeckt", "Kernlogik Hallen (src/lib/venues)")]
colw = (W - 2 * M - 2 * 0.6) / 3
for i, (zahl, lab, sub) in enumerate(kz):
    xx = M + i * (colw + 0.6)
    hline(s, xx, 4.4, colw, color=INK, weight=1.5)
    text(s, xx, 4.5, colw, 0.95, zahl, size=56, bold=True, spacing=0.9)
    text(s, xx, 5.45, colw, 0.4, lab, size=20, bold=True)
    text(s, xx, 5.85, colw, 0.4, sub, size=16, color=INK2)
text(s, M, 6.55, W - 2 * M, 0.4, "Status „teilweise“: Tests im Demo-Modus grün, einzelne Kriterien weichen ab, die Migration ist noch nicht live.",
     size=16, color=WARN, bold=True)
notes(s, 2, f"""
Kriterium 4: Fortschritt seit P5 ist klar.

Redetext (ca. 1 Minute):
Seit P5 haben wir den Sportstätten-Buchungspilot umgesetzt, gebaut in sechs Paketen. Nach dem Abgleich mit unserer Backlog-Gliederung
(E-7 Hallen finden und anfragen, E-8 Hallen anbieten; ADR-0013) verteilt sich das auf {E8_STORIES} Stories, alle „teilweise“.
Eine Gruppe fragt eine Halle an und sieht den Status „Angefragt – noch keine verbindliche Buchung“ (F-33),
Preis und Stornobedingungen stehen vor dem Absenden da (F-34). Die Betreiberin bestätigt oder lehnt ab, eine Zeit kann nur einmal bestätigt werden (F-35).
Hallen erscheinen in Entdecken auf Karte und Liste (F-37), eigene Anfragen stehen unter „Meine Anfragen“ (F-40).
Betreiber pflegen ihre Hallen (F-43); die Betreiberrolle vergibt nur das Team, im Demo-Modus gibt es dafür einen gekennzeichneten Umschalter (F-42).
Jede Halle hat einen Belegungskalender (F-49), und ein Treffen lässt sich an eine bestätigte Buchung koppeln (F-50).
Entschieden hat das Team das am 07.12.2026 (ADR-0011). Abweichungen von einzelnen Akzeptanzkriterien stehen im Backlog, z. B. fehlt der Ablehnungsgrund (F-35).

Zahlen aus dem Reviewer-Lauf vom {STAND}: make check grün mit {VITEST_OK} bestandenen Vitest-Tests und {VITEST_SKIP} übersprungenen
(vor E-8 waren es {VITEST_VOR_E8}), ESLint {ESLINT_BEFUNDE} Befunde, tsc {TSC_FEHLER} Fehler. Playwright: {E2E_OK} bestanden, {E2E_SKIP} übersprungen, auf Handy- und Desktop-Profil.
Die neue Kernlogik in src/lib/venues ist zu {COV_VENUES_ZEILEN} der Zeilen abgedeckt.

Ehrlich: Im Backlog stehen alle {E8_STORIES} Stories auf „teilweise“. Im Demo-Modus sind alle automatischen Akzeptanzkriterien grün,
aber die Datenbank-Migration 0003 ist noch nicht in Supabase eingespielt, die Supabase-Seite ist nur manuell prüfbar (F-35 AK5),
und die menschliche Freigabe von Schema und Rechten fehlt.
""")

# ================================================================ FOLIE 3 Nutzertest Vorgehen
s = base(3, "Im Nutzertest lösen echte Personen sechs Aufgaben in der Live-App")
aufgaben = [("A1", "Worum geht es?", "Startseite erklären"),
            ("A2", "Volleyball finden", "Treffen mit freien Plätzen"),
            ("A3", "Vor dem Zusagen", "Kosten, Niveau, Plätze …"),
            ("A4", "Teilnehmen & absagen", "bis „Du bist dabei“"),
            ("A5", "Treffen erstellen", "Badminton, Samstag 10 Uhr"),
            ("A6", "Halle anfragen", "Ist sie danach fest gebucht?")]
lx, lw_ = M, 7.3
for i, (nr, name, sub) in enumerate(aufgaben):
    yy = 2.4 + i * 0.7
    text(s, lx, yy, 0.7, 0.5, nr, size=20, bold=True, color=ACCENT if nr == "A6" else MUTED, mono=True)
    text(s, lx + 0.8, yy, 3.2, 0.5, name, size=20, bold=True)
    text(s, lx + 4.0, yy + 0.03, lw_ - 4.0, 0.5, sub, size=17, color=INK2)
    if i < 5:
        hline(s, lx, yy + 0.58, lw_)
rx = M + lw_ + 0.5
rw = W - M - rx
box(s, rx, 2.4, rw, 4.05, fill=SURFACE, line=LINE, radius=0.05)
text(s, rx + 0.35, 2.65, rw - 0.7, 0.3, "WIR MESSEN", size=14, bold=True, color=INK2)
mess = [("Erfolg je Aufgabe", "ohne Hilfe · mit Hilfe · Abbruch"),
        ("Zeit bis zum Beitritt", "Ziel: höchstens 2 Minuten (NFR-1)"),
        ("SUS-Fragebogen", "10 Aussagen, Wert 0–100"),
        ("Laut denken", "wörtliche Beobachtungen")]
for i, (h, t) in enumerate(mess):
    yy = 3.1 + i * 0.8
    text(s, rx + 0.35, yy, rw - 0.7, 0.35, h, size=18, bold=True)
    text(s, rx + 0.35, yy + 0.36, rw - 0.7, 0.35, t, size=15, color=INK2)
text(s, M, 6.7, W - 2 * M, 0.4,
     f"Auf dem Smartphone · Ziel {NUTZERTEST_ZIEL_PERSONEN} Personen außerhalb des Teams · Moderation hilft erst nach 60 Sekunden",
     size=16, color=INK2)
notes(s, 3, """
Kriterium 1: End-User-Tests mit realen Personen wurden durchgeführt. Quelle: docs/testing/nutzertest-plan.md.

Redetext (ca. 1 Minute):
Für den Nutzertest haben wir einen festen Plan. Ziel sind fünf Personen außerhalb des Teams, mindestens vier aus der Hauptzielgruppe,
also Sportinteressierte, zuerst Studierende in Flensburg. Teammitglieder und Mitentwickler zählen nicht.
Jede Sitzung dauert etwa 25 bis 30 Minuten, auf einem Smartphone mit der Live-App und vorbereiteten Testkonten, damit niemand eigene Daten eingibt.
Eine Person moderiert, eine protokolliert und stoppt die Zeit. Die Person denkt laut.

Die sechs Aufgaben nennen das Ziel, nicht den Weg: A1 die Startseite erklären, A2 ein Volleyball-Treffen mit freien Plätzen finden,
A3 vor dem Zusagen Kosten, Mitbringen, Niveau und freie Plätze nennen, A4 teilnehmen und wieder absagen,
A5 selbst ein Badminton-Treffen einstellen, und A6 neu für den Hallenpilot: eine Halle anfragen und erklären, ob sie danach fest gebucht ist.

Gemessen wird: Erfolg je Aufgabe (ohne Hilfe, mit Hilfe, abgebrochen), die Zeit bis „Du bist dabei“ – NFR-1 verlangt höchstens zwei Minuten
für mindestens vier von fünf Personen –, Umwege und Hilfen, und am Ende der SUS-Fragebogen mit zehn Aussagen, Wert 0 bis 100.
Hilfe gibt es erst nach 60 Sekunden ohne Fortschritt, Abbruch nach drei Minuten.
Einverständnis wird vorher eingeholt; im Repository stehen nur Kürzel P-01 bis P-05, keine Namen.

VOR P6 ERGÄNZEN: Datum, Ort und tatsächliche Anzahl der Sitzungen.
""")

# ================================================================ FOLIE 4 Ergebnisse
s = base(4, "Ergebnisse: So kamen die Testpersonen zurecht")
tiles = [("Personen getestet", ERG_PERSONEN), ("SUS-Mittelwert (0–100)", ERG_SUS_MITTEL),
         ("NFR-1: Beitritt ≤ 2 Min. ohne Hilfe", ERG_NFR1)]
tw = (W - 2 * M - 2 * 0.4) / 3
for i, (lab, wert) in enumerate(tiles):
    xx = M + i * (tw + 0.4)
    hline(s, xx, 2.3, tw, color=INK, weight=1.5)
    text(s, xx, 2.42, tw, 0.35, lab, size=15, bold=True, color=INK2)
    value(s, xx, 2.85, tw, 0.55, wert, size=16)
cols = [("AUFGABE", 3.6), ("ERFOLG OHNE HILFE", 3.4), ("KERNBEOBACHTUNG", W - 2 * M - 7.0)]
ty = 3.75
xx = M
for lab, cwid in cols:
    text(s, xx, ty, cwid, 0.3, lab, size=12, bold=True, color=INK2)
    xx += cwid
hline(s, M, ty + 0.35, W - 2 * M, color=INK, weight=1)
namen = {"A1": "Worum geht es?", "A2": "Volleyball finden", "A3": "Vor dem Zusagen",
         "A4": "Teilnehmen & absagen", "A5": "Treffen erstellen", "A6": "Halle anfragen"}
rh = 0.5
for i, (nr, (erfolg, beob)) in enumerate(ERG_AUFGABEN.items()):
    yy = ty + 0.45 + i * rh
    text(s, M, yy, cols[0][1], rh - 0.08, [[(nr + "  ", {"bold": True, "mono": True, "color": MUTED}), (namen[nr], {})]],
         size=16, anchor=MSO_ANCHOR.MIDDLE, space_after=0)
    value(s, M + cols[0][1], yy + 0.04, cols[1][1] - 0.3, rh - 0.12, erfolg, size=13)
    value(s, M + cols[0][1] + cols[1][1], yy + 0.04, cols[2][1], rh - 0.12, beob, size=13)
    if i < 5:
        hline(s, M, yy + rh - 0.03, W - 2 * M)
notes(s, 4, f"""
Kriterium 2: Ergebnisse sind dargestellt.

ACHTUNG: Beim Bauen der Folien ({STAND}) lagen noch keine Ergebnisse vor. Alle gestrichelten Felder „{PLATZHALTER}“
vor der Präsentation ausfüllen – im Block ERGEBNISSE von build_p6_kompakt.py, dann Skript neu laufen lassen.
Werte nur aus den Protokollen in docs/feedback/roh/ und dem Register docs/feedback.md (FB-59 ff.) übernehmen. Nichts schätzen.
Liegen bis P6 weniger als fünf Protokolle vor, die echte Anzahl nennen und sagen, dass der Test weiterläuft.

Redetext (Gerüst, ca. 1 Minute):
Wir haben mit [Anzahl] Personen getestet, [Rolle/Altersgruppe kurz].
Der SUS-Mittelwert liegt bei [Wert]; Einzelwerte von [min] bis [max]. Bei so wenigen Personen ist das ein Eindruck, keine Statistik.
NFR-1, also Beitritt in höchstens zwei Minuten ohne Hilfe: [x von n] – damit ist die Hypothese H-2 [bestätigt / nicht bestätigt]
(bestätigt nur bei mindestens 4 von 5).
Je Aufgabe: [Aufgaben mit Problemen zuerst nennen, eine Kernbeobachtung, höchstens ein wörtliches Zitat mit Kürzel P-0x].
Besonders A6: Haben die Personen verstanden, dass „Angefragt“ noch keine Buchung ist?
""")

# ================================================================ FOLIE 5 Konsequenzen
s = base(5, "Aus jedem Befund wird eine Konsequenz")
lw2 = 7.9
heads = [("BEFUND", 0.0), ("KONSEQUENZ", 2.8), ("STORY / FB", 5.6)]
for lab, off in heads:
    text(s, M + off, 2.35, 2.3, 0.3, lab, size=12, bold=True, color=INK2)
for i, (bef, kon, sto) in enumerate(ERG_KONSEQUENZEN):
    yy = 2.75 + i * 0.95
    for off, wert, wd in [(0.0, bef, 2.3), (2.8, kon, 2.3), (5.6, sto, 2.3)]:
        value(s, M + off, yy, wd, 0.7, wert, size=11)
    arrow(s, M + 2.36, yy + 0.35, w=0.38)
    arrow(s, M + 5.16, yy + 0.35, w=0.38)
text(s, M, 5.75, lw2, 0.9, "Bedienprobleme kommen mit Schweregrad ins Board; das Team entscheidet, was bis zur Abgabe umgesetzt wird.",
     size=15, color=INK2)
rx = M + lw2 + 0.45
rw = W - M - rx
box(s, rx, 2.35, rw, 4.3, fill=SURFACE, line=WARN, line_w=1.5, radius=0.05)
text(s, rx + 0.3, 2.6, rw - 0.6, 0.3, "EHRLICH ZUM HALLENPILOT", size=13, bold=True, color=WARN)
text(s, rx + 0.3, 3.0, rw - 0.6, 3.5,
     ["Die Betreiberseite beruht auf einer Annahme.",
      [("Kein realer Betreiber hat zugesagt ", {}), ("(FB-28)", {"color": INK2})],
      [("Betreiber-Sicht nur KI-simuliert ", {}), ("(SIM-05)", {"color": INK2})],
      [("Aufgabe A6 prüft das mit echten Personen – bis dahin bleibt H-3b offen.", {"bold": True})]],
     size=15, spacing=1.05, space_after=10)
notes(s, 5, f"""
Kriterium 2: Abgeleitete Konsequenzen sind dargestellt.

ACHTUNG: Die drei Zeilen Befund → Konsequenz → Story sind Platzhalter. Erst füllen, wenn /feedback die Protokolle ins Register
übernommen hat (FB-59 ff.) und das Team die Konsequenzen entschieden hat. Nur echte Befunde, keine Vermutungen.
Vorgehen laut Plan (Abschnitt 8): Bedienprobleme mit Schweregrad – kritisch: Aufgabe nicht lösbar, hoch: nur mit Hilfe,
mittel: Umweg, niedrig: Irritation – als Ticket ins Board; Hypothesen H-2, H-4 und NFR-1 neu bewerten.

Redetext (ca. 1 Minute):
Links seht ihr, wie aus Beobachtungen Arbeit wird: Jeder Befund bekommt eine Konsequenz und landet als Story oder Feedback-ID im Backlog.
[Die zwei, drei wichtigsten Befunde mit Konsequenz nennen.]

Rechts das, was wir offen sagen wollen: Der Hallenpilot steht auf einer dünnen Grundlage.
Kein realer Betreiber hat eine Kooperation zugesagt, das ist FB-28. Die Sicht einer Hallenbetreiberin stammt aus SIM-05, einer KI-Simulation,
also nur eine Annahme. Und nur eine von vier befragten Personen nannte die Platzsuche als Hauptproblem (FB-07).
Wir haben den Pilot trotzdem gebaut, weil das Team es am 07.12.2026 so entschieden hat (ADR-0011) – aber wir behaupten nicht, dass er gebraucht wird.
Deshalb prüft Aufgabe A6 im Nutzertest, ob echte Personen den Status „Angefragt – noch keine verbindliche Buchung“ verstehen.
Wenn möglich, testet eine Person aus dem Betrieb einer Sportstätte mit; sonst aus Sicht einer Gruppenverantwortlichen.
Bis dahin bleibt die Hypothese H-3b offen.
""")

# ================================================================ FOLIE 6 Live-Demo
s = base(6, "Live-Demo: SportMate läuft online")
demo = [(SHOTS / "entdecken-mobil.png", None, "Treffen finden", "Karte, Liste, Filter"),
        (SHOTS / "detail-mobil.png", None, "Prüfen & beitreten", "Plätze, Niveau, Kosten"),
        (SHOTS_F39 / "mobil-390-halle-anfrage.png", None, "Halle anfragen", "Karte, Ausstattung, Preis"),
        (SHOTS_E8 / "mobil-390-betreiberbereich.png", None, "Betreiber bestätigt", "oder lehnt ab")]
colw = (W - 2 * M) / 4
ph = 3.45
for i, (path, crop, h, t) in enumerate(demo):
    cx = M + i * colw
    pic = picture(s, path, cx, 2.2, ph, crop)
    pic.left = Inches(cx + (colw - pic.width / 914400) / 2 - 0.1)
    text(s, cx + 0.1, 5.8, 0.5, 0.4, str(i + 1), size=20, bold=True, color=ACCENT)
    text(s, cx + 0.5, 5.8, colw - 0.6, 0.4, h, size=18, bold=True)
    text(s, cx + 0.5, 6.2, colw - 0.6, 0.4, t, size=14, color=INK2)
box(s, W - M - 4.2, 6.75, 4.2, 0.45, fill=INK, line=None, radius=0.5)
text(s, W - M - 4.2, 6.75, 4.2, 0.45, "https://" + LIVE_URL, size=15, bold=True, color=SURFACE, mono=True,
     align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, space_after=0)
notes(s, 6, f"""
Kriterium 3: Eine lauffähige Software (online) wird gezeigt – https://{LIVE_URL}

Demo-Ablauf (ca. 2 Minuten), live im Browser, Handy-Ansicht:
1. Treffen finden: Startseite öffnen, „Entdecken“, Sportart-Filter Volleyball, Treffen auf der Karte und in der Liste.
2. Prüfen und beitreten: Treffen öffnen, Plätze, Niveau, Kosten, Mitbringen zeigen; mit Testkonto anmelden, „Jetzt teilnehmen“ → „Du bist dabei“, dann wieder absagen.
3. Halle anfragen: Bereich „Hallen“, Halle öffnen, Karte, Ausstattung und Belegungskalender ansehen, Zeit anfragen; Preis und Storno stehen vor dem Absenden da; Status „Angefragt – noch keine verbindliche Buchung“.
4. Betreiber entscheidet: als Betreiber-Testkonto in den Betreiberbereich, Anfrage bestätigen; im Kalender ist die Zeit danach belegt.

VOR DER DEMO PRÜFEN:
- Schritte 3 und 4 brauchen in der Live-App (Supabase) die Migration 0003. Sie ist laut Backlog noch nicht eingespielt.
  Ist sie bis P6 nicht live, die Schritte 3–4 lokal im Demo-Modus zeigen (make setup, ohne Supabase-Variablen) und das offen sagen.
- Ob die aktuelle Version auf Vercel bereitgestellt ist, vorher im Browser prüfen (Vercel-Branch ist laut LUECKEN.md nicht dokumentiert).
- Testkonten bereithalten; keine Zugangsdaten auf Folien oder im Repository. Von der Demo angelegte Treffen/Anfragen danach absagen.

Die Screenshots auf der Folie stammen aus dem Demo-Modus (Testdaten) und dienen als Rückfallebene.
""")

# ================================================================ FOLIE 7 Reifegrad
s = base(7, "Reifegrad: Release 1 steht, der Hallenpilot braucht noch die Datenbank")
cards = [("RELEASE 1", f"{R1_UMGESETZT} von {R1_STORIES}", "Stories umgesetzt",
          f"{R1_TEILWEISE} teilweise: F-12, F-13, F-22 – Wortlaut der Kriterien oder ein Test fehlt."),
         ("HALLENPILOT E-7/E-8", f"{E8_STORIES} teilweise", "Stories, F-38 und F-41 offen",
          "Demo-Modus grün. Offen: Migration 0003, Supabase-Tests, Freigabe."),
         ("AUTOMATISCHE PRÜFUNG", f"{VITEST_OK} + {E2E_OK}", "Tests + Klickpfade grün",
          f"tsc {TSC_FEHLER} Fehler, ESLint {ESLINT_BEFUNDE} Befunde, je {VITEST_SKIP} bewusst übersprungen.")]
cw3 = (W - 2 * M - 2 * 0.4) / 3
for i, (lab, big, sub, body) in enumerate(cards):
    xx = M + i * (cw3 + 0.4)
    box(s, xx, 2.4, cw3, 2.75, fill=SURFACE, line=WARN if i == 1 else LINE, line_w=1.5 if i == 1 else 1.0, radius=0.05)
    text(s, xx + 0.35, 2.62, cw3 - 0.7, 0.3, lab, size=13, bold=True, color=WARN if i == 1 else INK2)
    text(s, xx + 0.35, 2.98, cw3 - 0.7, 0.7, big, size=36, bold=True, spacing=0.95)
    text(s, xx + 0.35, 3.68, cw3 - 0.7, 0.35, sub, size=16, bold=True)
    text(s, xx + 0.35, 4.1, cw3 - 0.7, 0.95, body, size=14, color=INK2, spacing=1.05)
text(s, M, 5.45, W - 2 * M, 0.35, f"OFFENE TECHNISCHE SCHULDEN ({TECH_DEBT_OFFEN}, docs/tech-debt.md)", size=13, bold=True, color=INK2)
debts = ["Supabase-Tests für Rechte und Konfliktschutz fehlen",
         "Module events und venues hängen gegenseitig ab",
         "Kleine Unschärfen in der Oberfläche",
         "Betreiberin kann die eigene Halle anfragen"]
dw = (W - 2 * M - 0.5) / 2
for i, d in enumerate(debts):
    xx = M + (i % 2) * (dw + 0.5)
    yy = 5.9 + (i // 2) * 0.55
    text(s, xx, yy, dw, 0.5, [[("·  ", {"bold": True, "color": ACCENT if i == 0 else MUTED}), (d, {})]], size=15)
notes(s, 7, f"""
Kriterium 4 (Reifegrad) und Kriterium 3 (lauffähige Software). Quellen: docs/backlog.md, specs/F-3x/log.md, docs/tech-debt.md.

Redetext (ca. 1 Minute):
Wie reif ist SportMate? Release 1, also der Umfang für P5, hat {R1_STORIES} Stories: {R1_UMGESETZT} umgesetzt, {R1_TEILWEISE} teilweise.
Bei F-12 und F-13 weicht der Wortlaut der Akzeptanzkriterien von der Umsetzung ab oder ein Test fehlt, bei F-22 fehlt ein echter Paralleltest
für zwei Personen, die gleichzeitig den letzten Platz nehmen.
Der Hallenpilot: {E8_STORIES} Stories „teilweise“, F-38 (Filter) und F-41 (Hinweis bei Entscheidung) offen. Im Demo-Modus sind alle automatischen Kriterien grün, aber die Migration 0003
ist nicht eingespielt, deshalb fehlen die Supabase-Tests für Row Level Security, die RPC-Funktionen und den Schutz vor Doppelbuchung.
Das ist auch der wichtigste offene Eintrag bei den technischen Schulden.

Automatische Prüfung: {VITEST_OK} Vitest-Tests und {E2E_OK} Playwright-Klickpfade bestanden, je {VITEST_SKIP} bewusst übersprungen
(die Supabase-Tests ohne Zugangsdaten bzw. nur-Handy-/nur-Desktop-Fälle), tsc und ESLint ohne Befund.

Die vier offenen Schulden vom {STAND}: fehlende Supabase-Integrationstests für den Pilot; eine gegenseitige Abhängigkeit
zwischen den Kernlogik-Modulen events und venues (besser: gemeinsamer Fehlertyp); der Gruppen-Marker sagt „Treffen“ auch bei Hallen;
und eine Betreiberin kann ihre eigene Halle anfragen – ohne Schaden, aber nicht geregelt.
""")

# ================================================================ FOLIE 8 Bis zur Abgabe
s = base(8, f"Bis zur Abgabe am {DATUM_ABGABE} bleiben sieben Aufgaben")
todo = [("Nutzertest auswerten", "Ergebnisse eintragen, Konsequenzen entscheiden", "A7"),
        ("Migration 0003 live", "einspielen und mit Supabase testen", "Tech-Debt"),
        ("Menschliches Review", "Migrationen und Login/Rechte selbst lesen", "A11"),
        ("Freigaben eintragen", "Vision, Architektur, Backlog, Specs", "A10"),
        ("Board-Link", "eintragen und Lehrende einladen", "A3"),
        ("Zeiterfassung", "nur echte Stunden nachtragen", "A4"),
        ("Retro & Reflexion", "je Iteration, P7 am 16.12.", "A9")]
colw2 = (W - 2 * M - 0.6) / 2
for i, (h, t, ref) in enumerate(todo):
    col, row = (0, i) if i < 4 else (1, i - 4)
    xx = M + col * (colw2 + 0.6)
    yy = 2.35 + row * 0.9
    shape(s, MSO_SHAPE.OVAL, xx, yy + 0.06, 0.26, 0.26, fill=None, line=ACCENT if i < 2 else INK2, line_w=1.75)
    text(s, xx + 0.45, yy, colw2 - 1.6, 0.4, h, size=19, bold=True)
    text(s, xx + 0.45, yy + 0.38, colw2 - 0.6, 0.4, t, size=15, color=INK2)
    text(s, xx + colw2 - 1.2, yy + 0.03, 1.2, 0.35, ref, size=12, color=MUTED, align=PP_ALIGN.RIGHT, mono=True)
hline(s, M, 6.15, W - 2 * M)
text(s, M, 6.35, 6, 0.5, "Danke. Fragen?", size=24, bold=True)
text(s, W - M - 6, 6.38, 6, 0.5, LIVE_URL, size=20, color=INK2, align=PP_ALIGN.RIGHT)
notes(s, 8, f"""
Kriterium 4: Verbleibende Aufgaben bis zur Abgabe sind klar. Quelle: abgabe/LUECKEN.md Abschnitt A, docs/tech-debt.md.

Redetext (ca. 1 Minute):
Bis zur Abgabe am {DATUM_ABGABE} bleiben sieben Aufgaben, die zwei orangefarbenen zuerst.
Erstens den Nutzertest fertig auswerten: Protokolle in docs/feedback/roh/, dann ins Register und in die Ergebnistabellen der Abgabe – nur echte Werte (A7).
Zweitens die Migration 0003 in Supabase einspielen und den Pilot mit der echten Datenbank testen, inklusive der fehlenden Integrationstests.
Drittens liest ein Mensch aus dem Team die Migrationen 0001 bis 0003 und den Login- und Rechte-Code selbst (A11) – das verlangt unser Review-Leitfaden.
Viertens Freigaben mit Datum und Name: Vision, Architektur, ADRs, Backlog, Specs, und die Konsequenzen aus dem Feedback entscheiden (A10).
Dann der Link zum Projekt-Board mit Einladung an die Lehrenden (A3), die Zeiterfassung mit echten Stunden (A4)
und Retrospektiven und Reflexion für P7 am 16.12. (A9).

Danke. Wir beantworten gern Fragen oder zeigen weitere Teile der App.
""")

prs.save(OUT)
print(f"gespeichert: {OUT}")
