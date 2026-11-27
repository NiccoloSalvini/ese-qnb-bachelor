# CLAUDE.md — Quantitative Business Methods, Bachelor (ESE Florence)

Course repository *and* course website of *Quantitative Business Methods* for the ESE
**Bachelor**, Florence, from A.Y. 2026–2027 on. It started on 16 November 2026 as a copy of the
MBA module (`NiccoloSalvini/ese-qnb`, *MBA03 Research & Quantitative Business Methods*), history
included, so that improvements can be carried across with `git cherry-pick` (the MBA repo is
the remote `mba`, push disabled on purpose — never push there from here).

**For now the content is the MBA's, unchanged.** What is still MBA-specific and to be set for the
Bachelor class: dates (shown as TBA on the home page; the dates inside drills, homework, notes and
the midterm briefing are still last term's), the module code, the Moodle course id, the assessment
details (the Bachelor criteria are slightly less strict than the postgraduate ones and will be
given by Niccolò), and who teaches weeks 6–10. Do not invent any of these: ask.

Live site: <https://niccolosalvini.github.io/ese-qnb-bachelor/> (redirects to the current year,
<https://niccolosalvini.github.io/ese-qnb-bachelor/2026-27/>) · Repo: `NiccoloSalvini/ese-qnb-bachelor` (public)

How a session is designed and what a session pack contains: the project skill
`.claude/skills/ese-qnb-bachelor-method/`.

Sibling of `~/dev/ese-qnb` (MBA) and `~/dev/ese-ai` (same site skeleton, same brand). Read
ese-ai's `CLAUDE.md` for the Quarto/GitHub Pages gotchas; they all apply here.

## One repo, one URL per academic year

The course is meant to run for several years. The repo is one; each year is a folder on the
`gh-pages` branch, so a new year never overwrites an old one:

- `Makefile` holds `AY ?= 2026-27`; `_quarto.yml` has `site-url: …/ese-qnb-bachelor/2026-27/`.
- `make deploy` renders and runs `scripts/publish.sh $(AY)`: it replaces only the `$(AY)/`
  folder on `gh-pages`, leaves the other years alone, and rewrites the root `index.html` as a
  redirect to the most recent year folder.
- At the end of a year: `make freeze` tags the source as `aa-2026-27`. To start the next one,
  bump `AY` in the Makefile and `site-url` (and the "A.Y." strings) — then edit the materials in
  place. The old year stays online at its own URL, frozen.

## Confidentiality — read before writing anything

The repo is **public**. ESE official documents (syllabus PDF, midterm guidelines,
exam and resit papers with model answers) live outside the repo, in each lecturer's
own folder (Niccolò's MBA documents were in `~/Downloads/ese-qnb-material/`; where the Bachelor ones are: ask), and are **never** copied here: no exam item, no
model answer, no midterm case function. Drills and homework use the same *form*
with different functions and numbers. `syllabus/` is gitignored as a guard.
Grading material, feedback and the handover to the colleague stay private.

## Commands

```bash
make preview   # quarto preview
make build     # quarto render -> _site/
make deploy    # render locally, publish _site/ into the $(AY)/ folder of gh-pages
make freeze    # end of a year: tag the source (aa-<AY>)
make clean
```

No CI. Rendered here, `_site/` pushed into its year folder on the `gh-pages` branch.

## Layout

```
week-NN/
  notes.md            tutor-only plan and script — NOT rendered
  slides/weekNN.tex   (week 1 only) beamer (metropolis) PDF deck, kept for printing; new weeks have no beamer deck
  slides/weekNN.pdf   (week 1 only) compiled deck (resource) — TinyTeX needs metropolis + pgfplots (tlmgr install)
  check_drills.py     every drill of drills.md solved in Python with an assert on the published answer; stops at the
                      first mismatch. Not rendered. Run: `uv run --no-project --with sympy --with scipy --with numpy
                      --with pandas --with plotly --with matplotlib python week-NN/check_drills.py` (weeks 1–7)
  drills.md           in-class exercises, exam format, worked solutions in a <details> block — rendered
  homework.md         drill set + memo to the Board — rendered
  diagnostic.md       (week 1) anonymous placement test — NOT rendered (would defeat its purpose)
anim/src/weekNN_scenes.py  manim scenes, two per week, 10-12s each; common.py holds the palette and the
                      Arno Bikes functions. `bash anim/render.sh [weekNN]` renders at 720p30, copies the
                      mp4 into anim/out/ and a poster frame into anim/frames/. Needs the manim venv at
                      ~/.venvs/sbd-animations. Clips and posters are then copied into lectures/media/.
midterm/briefing.md   how to read the brief and write the report — method only, none of the brief's content
lectures/NN-slug.qmd  THE deck shown in class: revealjs with the ESE theme (lectures/ese.scss), clips embedded
                      as <video poster=...> from lectures/media/, figures as SVG from lectures/figs.py (matplotlib)
                      (plus lectures/figs_w04_gordon.py and figs_w05_immunisation.py for the beyond-the-syllabus blocks)
lectures/widgets/     kit.js (pills you drag, charts you drag on, the ESE palette) and w01.js … w05.js, one file per
                      week of widgets: the interactive charts on the slides. Listed as resources in _quarto.yml
lectures/_metadata.yml every visual option of the revealjs decks; a lecture file sets title, subtitle, author, content
index.qmd             schedule table = home page; assessment scheme; readings
setup.qmd             "How to work": what to bring, homework hand-in, the slides, exam-style writing
styles.scss, _fonts.html, images/   copied from ese-ai (ESE brand: red #AF1F25, gold #CDBA80, Source Sans 3)
```

`_quarto.yml` lists rendered files explicitly. Add a week by dropping the folder
in and replacing the `—` cells in the week's row of `index.qmd`.

## Decks: revealjs first, beamer for the PDF

The deck the students see is `lectures/NN-slug.qmd` (revealjs), same convention
as `sbd_26_27/lectures/`: section slides
`## [Block A]{.section-kicker} Title {.section-slide background-color="#AF1F25"}`;
widget slides: a plain `## Title`, an optional `[the bet …]{.qw-ask}` line, then a raw HTML block with
`<div class="qw" data-w="name"></div>` (rules below); `{.lab}` frames survive only as styling (midterm, quiz);
PAPER frames `## D1, D2 {.paper background-color="#eceff0"}`;
clip frames `## Title {.clip background-color="#000000"}` with a raw `<video class="clipvideo" controls poster="media/x_poster.png">`
(the `{{< video >}}` shortcode gives a black box with a tiny play button on a black manim clip);
a one-line slide is `## Text {.statement}`;
"Bet" = `callout-important`, "Board sentence" = `callout-tip`; math is KaTeX.
Figures are SVGs written by `lectures/figs.py` (matplotlib, brand colours, `svg.fonttype: none`
so the page's webfont renders the labels). Copy the mp4 and a poster PNG into
`lectures/media/`. The beamer `.tex` stays as the printable PDF; keep the two in step or drop the PDF.

Reveal font gotcha (as in ese-ai): `ese.scss` re-sets `--r-main-font` in the rules
section with quoted names, because Quarto interpolates the SCSS variable unquoted
and `Source Sans 3` unquoted is invalid CSS.

## The board: drawing on the slides (`_extensions/ese-board/`)

Our own revealjs plugin, enabled for every deck in `lectures/_metadata.yml`
(`revealjs-plugins: [ese-board]`); it replaces Quarto's `chalkboard`, which must stay off (both
want the C and B keys). `C` draws on the slide, `B` opens a blank board (one per slide, with
pages), `P H L E` pen / highlighter / laser / eraser (also right-drag or the pen's eraser end),
`1–6` colour, `[ ]` size, Shift for a straight line, `⌘Z` undo, `Delete` clear the page,
`G` board background (plain, squared, dots, ruled, axes, first quadrant, dark), `N` new page,
`Esc` stop. A small pen and board button sit bottom-left when not drawing.

Ink is SVG in slide coordinates (1280×720), drawn with perfect-freehand (vendored, MIT, licence
next to it). It is saved per deck in the browser's localStorage, can be downloaded and reloaded
as JSON (⋯ menu), a board page saves as PNG, and annotations are printed with `?print-pdf`.
Ink colours switch to a light palette on dark slides (section, LAB, clip) and on the dark board.
Self-contained: to use it in another Quarto site, copy the folder and add the metadata line.

## Two traps in the clips, both cost a re-render

`ax.plot(self.method, ...)` fails with `cannot pickle '_thread.lock'`: manim caches the plotted
function and pickling a bound method drags the Scene, locks included. Plotted functions must be
module level. And `get_riemann_rectangles` defaults to **left** endpoints — compute the displayed
approximation the same way, or the drawing and the number disagree. (The midpoint rule is exact for
a straight line, which shows no convergence at all.)

## Every number is verified before it ships

Drills, homework and the mock have worked solutions, and every one was checked with sympy before
being committed: derivatives, limits, integrals, bond prices, durations, NPV and IRR. Three of my own
slips were caught that way. When you change a number in a drill, re-run the check —
`week-NN/check_drills.py` does exactly this for the week's drills, on purpose.

## Widgets: numbers you drag, on the slide

Since 27 Nov 2026 the decks of weeks 1–5 have no Colab notebooks and no manim clips: what the clip
showed and what the LAB slide asked the class to slide in Colab is now a widget on the slide, in the
style of sbd_26_27's lecture 18 (the perceptron). Niccolò asked for "quegli js fighi che se trascino
cambiano", and for Colab to go entirely.

- `lectures/widgets/kit.js` is the shared kit: `QW.register(name, mount)`, `pill()` + `bindPills()`
  (a dotted number you drag left/right; `{list:[…]}` for steps like 1, 2, 4, 12, 52, 365, ∞),
  `bindButtons()` (presets as `data-set='{"F":72000}'`), `frame()` for an SVG chart (axes, curves,
  bands, dots, clip), `dragChart()` (drag across a chart to move one x), `num`/`eur` formatting with
  thousands commas and a real minus. Numbers in KaTeX fonts, words in Source Sans 3.
- A deck loads the kit and its week's file in its front matter (`include-after-body: text: <script …>`).
  A widget reads options from its `data-` attributes (the bond widget: `data-conv="0|1"`).
- Each widget recomputes its numbers live, so it must agree with the deck and drills to the cent:
  where the drill rounds first (D_mod = 7.72, C = 75.0) the widget rounds the same way. After a change,
  load the deck and click every preset; the defaults and presets reproduce the deck's numbers
  (break-even 100, roots 63.4/236.6, NPV +592/+319/+139/−23 and IRR 14.6%, compounding 1,120 → 1,127.50,
  duration 92.28, convexity 92.66, truth 92.64).
- Text in SVG at 16 px or more, labels placed off the lines, and check at 1280×720: the deck centres
  whatever follows the title, so a widget plus a `.qw-ask` line must stay under ~520 px.
- The mp4 clips of weeks 1–5 stay in `lectures/media/` and `anim/` but no deck uses them.

## Weeks 6–10 (Vincenzo's half)

Same deck conventions and Niccolò's skeleton (four questions from the founder, bet → picture →
one formula → Board sentence), manim clips in anim/src/week07_*.py (venv ~/.venvs/ese-manim; the
Homebrew ffmpeg on this Mac is broken, render.sh makes posters with PyAV) and interactive apps in
lectures/apps/w07_*.html. Weeks 6 and 7 have a check_drills.py like weeks 1–5. The exam allows a calculator,
the standard normal table (or `NORM.S.DIST`) and paper, so the decks show formula, substitution,
number, one-sentence business reading; no textbook page references, no exam coaching.
lectures/figs_w07.py writes the week's SVGs; lectures/check_w07.py asserts every number in deck,
drills and homework (scipy.stats): run both with python3.11 before committing. The source handouts
live outside the repo in ~/Desktop/ese/dispense/.

## Weekly loop

Session → next day: deck, drill solutions and homework online (`make deploy`)
→ next session, first 15–20' on the homework at the board. Homework is on paper and
formative: nothing is handed in or graded.

## Moodle

Site: <https://esestudents.com> (**no `www`** — the other host answers
`requirecorrectaccess`). Moodle 4.5.10. The Bachelor course id is
**TBC** (the MBA's was 2546, `MBA003_262701_FL`; the AI course is 2531).

Access is through `mcp-moodle-teacher` (own server,
<https://github.com/NiccoloSalvini/mcp-moodle-teacher>), wired in `.mcp.json`.
It reads enrolments, submissions, what is missing and the gradebook, and writes
a grade with feedback or a news-forum announcement. The published `moodle-mcp`
packages are student-side and were dropped.

Token: each lecturer's own, in this repo's `.env` (gitignored, mode 600; copy
`.env.template`). The server repo is private: once invited, clone it with
`gh repo clone NiccoloSalvini/mcp-moodle-teacher ~/dev/mcp-moodle-teacher`, then run
`MOODLE_SITE=https://esestudents.com bash ~/dev/mcp-moodle-teacher/scripts/get-moodle-token.sh`.
The script writes the token into the server repo's own `.env`: copy the
`MOODLE_TOKEN=` line into this repo's `.env`.
Export it before launching Claude Code: `set -a; . .env; set +a`. *Preferences >
Security keys* is empty for lecturer accounts — the role lacks
`moodle/webservice:createtoken`, which is why the script exists.

**Materials cannot be uploaded through the API**: Moodle core has no web service
that creates a module. The course page carries links to this site instead.
