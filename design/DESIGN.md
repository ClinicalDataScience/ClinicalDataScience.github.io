# Design system: Clinical Data Science website

Design lives in `design/`; copy lives in `content/`. Nothing in this folder contains text a visitor reads, except figure labels.

## Tokens (`site.css`)
| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | #FFFFFF | #0C1210 | page ground |
| `--ink` | #0E1512 | #E6ECE8 | text, hairlines (at 25 % in figures) |
| `--mute` | #4F5A55 | #9DA9A3 | secondary text, figure labels |
| `--g` | #007E36 | #5CC47A | the one accent: LMU green |
| `--soft` | #F2F5F2 | #141C18 | feature boxes |
| `--rule` | #DDE3DE | #26302B | dividers |

Type: Instrument Sans 400/500/600 for text; IBM Plex Mono 400/500 for labels (12 px, letter-spacing .05em, uppercase). Layout: one column, 1200 px max, hairline rules, sections stack on phones. Logo: `brand/cds-logo-black-teal.png` (original, 1716 × 811), shown in the header at 44 px height from `public/brand/cds-logo.png` and, in dark mode, `public/brand/cds-logo-dark.png` (black letters recoloured to the dark-mode ink #E6ECE8; the teal wave #2AA198 unchanged). Favicon: the wave and the "c" cropped from the logo, in `public/favicon.svg` (light and dark versions inside, switched by prefers-color-scheme), `public/favicon-32.png` and `public/apple-touch-icon.png` (180 px, white ground). The earlier wordmark (three lines converging into a green dot) is retired.

## Figures
Every figure is a module in `figures/` and appears in `gallery.html`.

**Contract.** `CDS.figures.<name> = { build(W, H) -> state, draw(ctx, state, s, W, H) }`. `stage.js` handles device pixel ratio, resizing, start on first scroll into view, pausing off-screen, dark mode, and reduced motion. `s` is seconds since start; under `prefers-reduced-motion` it is 99, so `draw` must give a complete still at large `s`. Colours come from `CDS.col` (`ink`, `g`, `mute`, `bg`, `soft`). Helpers: `CDS.clamp`, `CDS.ease`, `CDS.bez`, `CDS.along`, `CDS.MONO`. Mount with `<canvas data-figure="name">` and `CDS.mountAll()`. On the site, `src/components/Figure.astro` places the canvas and `src/layouts/Base.astro` loads `stage.js`, then `_sketch.js` if needed, then only the figures the page uses. A figure ships once it is listed in `src/lib/figure-names.mjs` and `src/lib/figures.ts`; sketches (`r1-*` to `r4-*`) and `ct-report.js` stay in the gallery.

**Style, as set by the approved smartCCC timelines figure.**
- Hairlines in ink at 25 % opacity, 1 px. Events as small circles: hollow ink or filled green.
- Green only for what matters: flowing data points, active events, the destination node.
- Motion has a reading direction (left to right), draws in once over about 2 to 3 s, then settles into a slow loop: points flowing, a soft pulse. No scan lines, no flashing.
- Labels in Plex Mono, 10 to 11 px, uppercase, in `--mute`; green only for the destination's name.
- Lots of empty space. A few hundred marks per frame, not thousands.
- Below 560 px width: fewer lines, fewer labels, same idea.
- No gradients, no glow, no 3D, no stock medical imagery, no invented numbers.

**Status of figures** (see the gallery for each)
| Figure | Status | Used in |
|---|---|---|
| `timelines` | approved | smartCCC feature, research line 01 |
| `ctReport` | retired (5 Dec) | none; replaced as hero by `evidence` |
| `r1Anatomy`, `r1Snapshot`, `r1Single`, `r1Pixels`, `r1Halves`, `r1Dense`, `r1Sweep`, `r1Nodule` | candidate (round 1 sketches, A to H) | none; contrast set, awaiting Michael's sort |

**Files.** Refined figures: `evidence.js`, `embeddings.js`, `cases.js`, `model-to-data.js`, `sources.js`. They use shared drawing helpers in `figures/_sketch.js` (`CDS.sk`), so a page that mounts one of them loads `stage.js`, then `_sketch.js`, then the figure. `timelines.js` needs only `stage.js`. Files named `r1-*`, `r2-*`, `r3-*` are sketches from the three rounds and are loaded by the gallery only.

**Round 1 contrast set.** Eight rough sketches at the top of the gallery. Each keeps the timelines figure and changes one thing: A abstraction (anatomy drawn in hairlines), B subject (one moment, no time axis), C scale (one patient), D vocabulary (pixel grid), E composition (two halves and a link), F density, G motion (scan line), H message (model finds the nodule). Shared helpers for sketches are in `figures/_sketch.js`.

| `evidence` | refined from sketch I; approved 5 Dec 2026 | hero (`hero_figure` in `content/site.yml`) |
| `embeddings` | refined from sketch L; approved 5 Dec 2026 | research line 02 as a whole, and the AI-BAY-HEALTH project |
| `cases` | refined from sketch N; approved 5 Dec 2026 | autoPET project |
| `modelToData` | refined from sketch P; approved 5 Dec 2026 | research line 03 and the thoracic imaging project |
| `sources` | refined from sketch Q; approved 5 Dec 2026 | clinical agents project |
| `r2Evidence` (I) | sketch; superseded by `evidence` | none |
| `r2Byproduct` (J) | set aside (hero went to I) | none |
| `r2CtFlow` (K) | candidate; "nice", not picked for AI-BAY-HEALTH | none |
| `r3Embed` (L), `r3Cases` (N), `r3ModelToData` (P), `r3Sources` (Q) | sketches; superseded by the refined figures above | none |
| `r4ThreeModels` (S), `r4Braid` (T) | set aside (round 4): "i don't fully agree with either"; line 02 reuses `embeddings` | none |
| `r3Domains` (M), `r3Screening` (O), `r3Weave` (R) | set aside (not picked in round 3) | none |

**Slots changed.** On 5 Dec the research lines in `content/research/` were merged from five to three: 01 Real-world oncology data, 02 Multimodal AI and evaluation (AI-BAY-HEALTH, autoPET, clinical agents), 03 AI in thoracic imaging. The earlier slot table (02 to 05, in the internal figures handoff) predates this. Round 3 therefore proposes figures per project (AI-BAY-HEALTH, autoPET, clinical agents) and for the thoracic line; Michael decided on 5 Dec that line 02 as a whole reuses the AI-BAY-HEALTH figure (`embeddings`).

## Figure principles
**Status: confirmed by Michael on 5 Dec 2026** ("Yes, go ahead", after reading the list). Sources: his sort of round 1 (A, C, D, F, H feel right; B nice but second to D; E and G left out), his reasons for E and G, and his notes on round 2.

1. **One reading direction, one destination.** A figure reads left to right and ends in one place (a node, a result). Connections follow that direction; no link that arcs over the top to join two separate halves. (E: "the arc in the top felt wrong".)
2. **Motion is continuous flow.** Lines draw in once, then points keep travelling and the destination pulses softly. No scan lines or sweeps. (G: "the sweep felt too much like a one-time event, the continuously flowing points were more fitting (and calmer to look at)".)
3. **Anatomy is allowed when the subject is anatomy**, drawn as an outline or grid, not as illustration. Suited to the thoracic line. (A: "might be very useful for the thoracic AI research line"; K, with the pixel CT slice: "nice".)
4. **Two dialects, same grammar:** hairlines with circles, or a square pixel grid. The pixel grid is welcome, not a flaw. (D preferred over B; J "fine, graphically".)
5. **Density is free.** Sparse or dense both work as long as direction and destination stay readable. (F chosen.)
6. **Scale follows the place.** Many patients into one for headline figures; a single patient for detail views inside a longer description. (C: "would fit in nicely in a more detailed description at some place".)
7. **Plain stories are fine.** A figure may tell a familiar story of radiology AI if it is true of the work. (H chosen.)
8. **Direction beats symmetry.** A hub with spokes is acceptable but second choice to a figure with a reading direction. (B: "nice but".)
9. **Draw the data we have, in the form it has.** Timelines, images, reports. No tables: "we don't have tabular data anyway", and a grid of cells did not read as a repository. (E.)
10. **A figure about evidence shows the evidence.** The destination can open into a small result panel, and that panel must look like a real plot: fine steps, censoring ticks, axis ticks, not a coarse cartoon. Curves stay schematic and carry no numbers. (I: "the survival plot is too coarse"; J: "we could still use an evidence panel".)

What this says about `ctReport`: the pixel grid, the anatomy and the message were not the problem. The likely causes are the long link over the top (P1) and the scan line (P2). Sketch K (`r2CtFlow`) removes both and Michael finds it "nice"; `ctReport` was retired on 5 Dec when Michael picked sketch I as hero.
