---
name: design-ideas
description: A library of visual and interaction ideas for websites, videos and reels, and the rule for using it. Use BEFORE building or restyling any website, landing page, page section, web animation, video, reel, ad, motion graphic or slide deck, even when the user does not mention design: search the library, shortlist the best ideas for the brief, tell the user which ones you chose and why, then build. Also use whenever the user shares new design inspiration (a video, screenshots, links, a site) so it is added to the library.
---

# Design ideas: search first, then build

> For the thinking process (situation first, references to principles, type/colour/motion system, render-review-fix loop, honesty rules, app UX), use the `premium-design-process` skill together with this library. This library holds effects; that skill decides what to do and why.


The library is `library.md` in this folder: 10 web and video effects (E01 to E10), the "AI slop" test, a listicle reel format, and 24 designs with their image, video and "vibe-code" prompts from Marina Budarina's collection (patterns P01 to P08). Reference frames are in `refs/`. Each idea says where it was seen, what the source said, how to build it for the web, how to translate it into a Remotion video or reel, and how it could fit Munshi.

## The rule (every time)
When asked to create a website, landing page, section, web animation, video, reel, ad or motion piece, even a small one, do this before writing code:
1. **Read the brief as tags.** Medium (web, video, reel), goal (explain, sell, delight, onboard, prove), mood, content (product, portrait, steps, many items, numbers), audience and device. For Munshi: shop owners on mid-range and low-end Android phones, often on mobile data.
2. **Search the library.** Read the index in `library.md`, then `grep -n -i "tags:.*<tag>" library.md` for each tag. Read M01 ("AI slop" test). For reels also read R01 and the `reel-craft` skill.
3. **Shortlist 2 to 4 ideas, then choose one hero and at most one or two supporting ideas.** Reject the rest with a reason (cost, device, fit with the story, risk of a claim we cannot back).
4. **Say it in four lines or fewer before building:** "Ideas used: E08 clip-path reveal (hero: ...), E06 product flip (transition: ...). Skipped: E04 (too heavy for phones)." If nothing in the library fits, say so and build without it. Do not force an effect.
5. **Build it** with the fallbacks below (web) or the frame-driven translation (video and reels).
6. **Check it** against the checklists below.
7. **Use the idea, never the assets.** The effects are techniques. Do not copy another site's images, brand, copy, code or layout.

## Selection guide (goal to ideas)
| Goal | Try |
|---|---|
| Explain the product in steps | E02 flythrough, E09 cylinder carousel, E10 agentic build (reels: R01) |
| Reveal a story or before/after | E01 liquid cursor reveal, E08 clip-path reveal |
| One memorable hero object | E04 particles, E03 object momentum, E06 product flip |
| Show many items (cases, trades, features) | E09, E07 tunnel, E05 genie scroll |
| Cheapest, safest, works on any phone | E08, E05 (CSS or light JS), E09 (CSS 3D) |
| Transitions in a video | E01, E06, E07, E05 |
| Show AI doing the work | E10 |
| Educational list reel | R01 |
| One premium hero that runs on ordinary hardware | P02 cursor- or scroll-scrubbed video, P03 spotlight reveal, E08 |
| A dark product-launch page | P07 (with P02 for the video background) |
| Build a complex interactive without getting mush | P04 staged prompts |
| Turn a screenshot into a coded screen (our app screens) | P05 |
| Brief an image or video generator, or plan b-roll | P06 (then P01 to use the asset) |

## Using the prompt collection (P01 to P08, D01 to D24)
- **Source:** Marina Budarina's curated prompts, https://budarina.design/prompts. Credit her when you quote or adapt a prompt.
- **The repo is public, so it holds summaries, not her prompts.** To read the full prompt of a design, run `python3 .claude/skills/design-ideas/fetch_budarina_prompts.py` (add `--images` for the pictures). It writes to `~/.claude/design-ideas-cache/budarina/` (outside the repo) and needs the hosts `budarina.design` and `framerusercontent.com`, which are on the environment's allowlist. Never paste those prompts into repo files; quote only a short line if you must.
- **Vibe-code prompts** (D04, D05, D08, D13, D14, D16, D18, D24) can be adapted and used straight away to build a page: rewrite them for the Munshi brand and claims, keep the structure (for example P03 is one HTML file with two image files to swap).
- **Image and video prompts** (P06) are briefs for generators we do not have here (the prompts name Nano Banana Pro, Seedance 2.0, Grok). Use them to write briefs for tools the user has, or build the equivalent clip with Remotion (P01).
- **People in AI images:** realistic AI people need the platform's AI label; never imitate a real person; an "identity anchor" on a real person needs their consent.
- **Do not copy** her designs, subjects or compositions; use the techniques (reveal, scrub, staging, anatomy, structure) with our own subjects.

## Munshi defaults
- **The owner app (the PWA at `/assistant/`)** runs on mid and low-end phones: no WebGL there. Subtle CSS only (E08 is fine). The app must stay fast and usable first.
- **Marketing or landing pages:** one hero effect at most. Lazy-load the heavy part after first paint, show a static poster until it is ready, keep the first load small, respect `prefers-reduced-motion`, keep the real text in the page (not only in a canvas), and do not hijack scrolling without an easy way out.
- **Videos and reels:** follow `reel-craft` (pacing, voice, claims, examples labelled उदाहरण). Use the "Video" line of each idea. Frame-driven only: use `interpolate` and `spring`, not CSS transitions. Keep an effect under about two seconds unless it is the hero of the scene.
- **Claims:** an effect must never imply something the product cannot do (for example E10 is an illustration of AI working, not proof of live agents unless it is real).

## Web build checklist
- Works without the effect: static fallback, poster image, or plain layout.
- `prefers-reduced-motion` honoured; keyboard and screen reader still reach the content.
- Heavy code and assets load after first paint; capped pixel ratio; paused when off screen.
- Tested at phone width and on a throttled CPU; no jank on a mid-range phone, or the effect is switched off there.
- One hero effect on the screen at a time.

## Video and reel checklist
- The effect serves the story (it says something about the product), not decoration.
- Rendered stills checked at several frames, including mid-transition; final mp4 checked for glitches (a gradient-clipped text under a filtered parent rendered as a white box once: avoid that combination).
- No text under Instagram's bottom 270 px or top 250 px.

## Adding new ideas
(The repo is public: for third-party prompts or articles write your own summary with credit and a link; do not paste the full text. If the source is a page you will need again, add a small fetch script like `fetch_budarina_prompts.py` that caches outside the repo.)
When the user shares new inspiration (video, screenshots, links, a site):
1. Read it fully: for a video, frames about every 2 s plus the caption strip about every 0.6 s; for sites, the page and a screenshot. Say what could not be read.
2. Add entries with the next id (E11, E12, ...) in the same format: id, tags, seen, **[source]** wording, why not slop, build, video, use/avoid, Munshi fit. Mark what came from the source and what are your own notes.
3. Update the index table and the selection guide above; add readable reference frames to `refs/` if useful.
4. Keep the two copies identical (`.claude/skills/design-ideas/` in the repo and `/root/.claude/skills/design-ideas/`), commit and push.

## Lessons from the first full build (marketing/universe: a site and a film)
- **Colour and type rules (learned the hard way: the first "Midnight & Marigold" build was rejected as cheap).** The reference sites the user admired (Lando Norris, Lusion, Outpace, Shopify Editions, MANA, Tezza) all use a near-neutral ground (off-white, black, or one flat colour field), black or white type, and ONE saturated accent, with large confident type. So: (1) maximum three hues in total: a neutral pair, one brand colour, one signal colour; (2) never put a gradient, glow or shadow-glow on type or buttons, never use a starfield, rotated "stamps", handwriting fonts or a cream-paper-and-gold look unless the brief is about a festival; (3) give each colour a job (for Munshi: cobalt is the brand, lime means answered, live or saved, grey on ink means lost); (4) a premium display serif (Instrument Serif, with Tiro Devanagari Hindi for Hindi) over a plain sans (Inter, Hind) and a small mono for labels; (5) alternate full-bleed colour fields with rounded stacked-card edges instead of one dark page; (6) before building, look at the user's reference frames in `refs/` and write the palette down in two lines. "Cheap test": more than three hues, any gradient on type, or any drop-shadow glow means redo.
- **The result (current):** "Ink & Cobalt" v2: paper #F4F3EF, ink #0C0D12, cobalt #2A44FF, lime #CCFF3D, one type family (Anek Devanagari, 400 to 700; its Latin and Devanagari are drawn together, unlike the Instrument Serif + Tiro pair we tried first). Muted text on cobalt must be white at 88% or more (74% failed AA at 4.07:1). Site: `marketing/universe/site` (standalone, no build step). Film: `marketing/universe/video`. Chosen ideas: a wipe reveal (P03/E01) from a grey "missed call" to a cobalt "answered" card as the hero, E08 headlines, E04 dust for the lost ₹650 (grey on ink, then ink on lime when saved), E06 phone flip, E09 concave ring; the film used E04, E07, E08, E06 and the call written live into a ledger.
- **An `IntersectionObserver` ignores a target hidden by `clip-path`.** Observe the unclipped parent and reveal the child, or the mask never opens.
- **Never leave a headline hidden if scripts are slow:** start the hidden state only under a `.js` class set by a one-line inline script, and add a short timeout failsafe for the opening headline.
- **A canvas ink reveal** needs three erase passes (`destination-out`) to turn solid while the soft edge stays; keep a separate, slower-fading glow canvas drawn with `destination-over`.
- **Frame-driven particles** must be a pure function of the frame (a start, a home and a scatter position per particle, interpolated) so Remotion's parallel render stays consistent; wait for the display font with `delayRender` before sampling the text.
- **Publishing a preview as an Artifact:** the page is a fragment (no `<html>`/`<head>`/`<body>`); the files publish alongside it; a dark-only look still sets `color-scheme: dark` on `:root`; query strings do not survive (use the hash or a button for language); load Google Fonts as a fallback. `marketing/universe/build_artifact.py` converts the standalone page.
- **The shell safety checker** can reject a command that contains `$$` (it reads it as a risky expansion) even when nothing is deleted: put JavaScript that uses `$$` in files written or edited with the file tools, not in shell heredocs. Do not use `rm` with a glob; overwrite files instead.

## Review rules from four public design skills (summarised, with credit)
The user shared four open-source design skills; their ideas are summarised here in our own words, not copied. Sources: Impeccable by Paul Bakaus (github.com/pbakaus/impeccable), Hallmark by Nutlope / Together AI (github.com/nutlope/hallmark, MIT), taste-skill by Leonxlnx (github.com/leonxlnx/taste-skill, MIT) and landing-page-design by Elaya Design (github.com/elayadesign/ai-design-skills). Hallmark's `skills/hallmark/scripts/sloplint.mjs` runs locally (pure Node, no install) and is worth running on any page: `node sloplint.mjs <index.html>`. Its colour-token, 4px-grid and "stamp" rules are its own house style; the others caught real mistakes in the first Munshi build.
- **AI tells to remove:** a small label above every heading; tracked uppercase labels; one coloured word in a headline; section numbers; a "big number, small label" tile row; same-size icon cards as the page structure; gradient text; glass or blur as decoration; a fade-in on every section; monospace used as a costume.
- **Type:** display size at most 6rem (96px), tracking no tighter than -0.04em, balanced headings, `text-wrap: pretty` on body, tabular numerals for figures, body measure 45 to 75 characters. On dark grounds add a little weight and line height.
- **One authored moment, not many:** one or two focal moments per page; the hero enters once; hover never moves the element under the pointer (change colour or move a child); hidden-at-rest states only under a `.js` class; animate transform and opacity, not height.
- **Browser surfaces are part of the design:** theme `::selection`, scrollbar, caret, `accent-color` and focus rings.
- **Conversion structure (landing pages):** one offer, one audience, one primary action; hero says the outcome for the audience; one proof signal; problem then solution; three to five steps; objections answered in a Questions section; the final call to action repeats the first; copy is specific, in sentence case, with no filler words, and no invented facts (a missing fact becomes an honest "not published yet").
- **Interactive relevance beats decoration:** a calculator that takes the visitor's own numbers (clearly an estimate) and a grid where they can find their own trade did more for relevance than a 3D ring.
- **Video:** the same ideas apply: sentence-case labels, one family of type, colour with a job, hard cuts hidden by designed transitions (an iris from the ringing button, a card that grows into the next scene, colour wipes), a first frame that already names the viewer's situation, and a closing question that invites a comment.

## Sources log
- 2026-11-29: Marina Budarina's "Curated Collection of Prompts" (https://budarina.design/prompts), 24 designs: D01 to D24 and P01 to P08. Read from the page's embedded data (the prompts are not visible on the page, only behind each copy button) and the design images. The web-fetch tool and a direct fetch needed the two hosts added to the environment allowlist first. The page also advertises a paid web-design eBook; it was not read or used.
- 2026-11-29: Four design skills shared by the user (Impeccable, Hallmark, taste-skill, Elaya's landing-page-design): read from shallow clones kept outside the repo; ideas summarised above.
- 2026-11-29: "10 website effects that don't feel like AI slop" (a creator reel, 58 s): E01 to E10, M01, R01. Audio not transcribed; captions read at 0.6 s steps; sites named only where visible on screen; the creator's promised link list ("Comment SITES") was not received.
