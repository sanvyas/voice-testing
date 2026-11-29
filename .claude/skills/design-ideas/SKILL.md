---
name: design-ideas
description: A library of visual and interaction ideas for websites, videos and reels, and the rule for using it. Use BEFORE building or restyling any website, landing page, page section, web animation, video, reel, ad, motion graphic or slide deck, even when the user does not mention design: search the library, shortlist the best ideas for the brief, tell the user which ones you chose and why, then build. Also use whenever the user shares new design inspiration (a video, screenshots, links, a site) so it is added to the library.
---

# Design ideas: search first, then build

The library is `library.md` in this folder (10 web and video effects, the "AI slop" test, and a listicle reel format). Reference frames are in `refs/`. Each idea says where it was seen, what the source said, how to build it for the web, how to translate it into a Remotion video or reel, and how it could fit Munshi.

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
When the user shares new inspiration (video, screenshots, links, a site):
1. Read it fully: for a video, frames about every 2 s plus the caption strip about every 0.6 s; for sites, the page and a screenshot. Say what could not be read.
2. Add entries with the next id (E11, E12, ...) in the same format: id, tags, seen, **[source]** wording, why not slop, build, video, use/avoid, Munshi fit. Mark what came from the source and what are your own notes.
3. Update the index table and the selection guide above; add readable reference frames to `refs/` if useful.
4. Keep the two copies identical (`.claude/skills/design-ideas/` in the repo and `/root/.claude/skills/design-ideas/`), commit and push.

## Sources log
- 2026-11-29: "10 website effects that don't feel like AI slop" (a creator reel, 58 s): E01 to E10, M01, R01. Audio not transcribed; captions read at 0.6 s steps; sites named only where visible on screen; the creator's promised link list ("Comment SITES") was not received.
