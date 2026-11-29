# Design ideas library

How to read this file: every idea has an id, `tags:` (grep these), where it was seen, what the source said, why it is not "AI slop", how to build it (web), how to translate it to video/reel (Remotion, frame-driven), when to use or avoid it, and how it could fit Munshi.
Provenance is marked: **[source]** = from the source video (captions read frame by frame; the audio was not transcribed), **[notes]** = my suggestions, not from the source. Do not treat [notes] as facts about the reference sites.
Search it: `grep -n -i "tags:.*\(scroll\|3d\)" .claude/skills/design-ideas/library.md` or read the index.

## Index

| id | idea | medium | cost | one-line use |
|---|---|---|---|---|
| E01 | Liquid cursor reveal | web, video | medium (GPU) | A second image appears where the cursor stirs a fluid |
| E02 | 3D page flythrough | web, video | high | The whole page becomes a 3D world the scroll flies through |
| E03 | Object click momentum | web, video | medium | Objects with physics; the cursor knocks them; click changes colour |
| E04 | Particle disintegration | web, video | high | A model of ~150,000 particles scatters under the cursor |
| E05 | Genie scroll | web, video | low-medium | Cards pinch like the Mac genie effect while scrolling, snap back when you stop |
| E06 | 3D product flip | web, video | medium | Scrolling spins a 3D product and swaps its label mid-turn |
| E07 | Hyperspace tunnel | web, video | high | Scroll flies you down a tunnel of media that stretches to warp speed |
| E08 | Clip-path reveal | web, video | **low** | The page is hidden under a mask that grows from a thin line to full screen |
| E09 | Cylinder carousel | web, video | low-medium | A carousel bent around a giant tilted 3D cylinder |
| E10 | Agentic build | web, video | medium | A swarm of labelled cursors builds the site from scratch as you scroll |
| M01 | The "AI slop" test | all | none | Decide whether an effect earns its place |
| R01 | Listicle reel with real-site recordings | reel | low | "10 X that ..." with a numbered list, screen recordings, keyword CTA |

---

## E01 · Liquid cursor reveal
- tags: web, video, hero, cursor, webgl, reveal, image, portrait, fluid, before-after
- **Seen:** the Lando Norris official site (a portrait; moving the cursor swirls the top image away and shows a racing-helmet image underneath).
- **[source]** "Your cursor stirs a fluid simulation that reveals a second image underneath."
- **Why not slop:** it answers the hand with inertia and swirl, and the second image carries meaning (the person, then the racing).
- **Build (web) [notes]:** a WebGL fluid simulation (ping-pong framebuffers for velocity and dye); use the dye texture as a mask in a fragment shader that mixes image A and image B; OGL or three.js. Fallback: a radial CSS mask that follows the pointer. Touch: drag. `prefers-reduced-motion`: show image A only.
- **Video (Remotion) [notes]:** a noise-thresholded or metaball mask that moves along a scripted path to wipe from scene A to scene B (frame-driven, no GPU needed).
- **Use when:** a portrait, product or before/after hero. **Avoid:** text-heavy heroes, low-end phones without a fallback.
- **Munshi fit:** wipe from "missed call, order lost" to "Munshi picked up, order saved"; a landing hero with the owner's photo revealing the handled call underneath.

## E02 · 3D page flythrough
- tags: web, video, hero, scroll, 3d, camera, journey, perspective, how-it-works, webgl
- **Seen:** Shopify Editions (Fall '26): a blue ribbon "road" with cards and wireframe diagrams in perspective, colour zones changing from blue to purple as you scroll.
- **[source]** "Using Chrome's HTML in canvas API you can get the entire page back into a 3D world as you scroll."
- **Why not slop:** the page is a place you travel through, so scroll position means distance, and the layout is built for depth instead of stacked rectangles.
- **Build (web) [notes]:** "HTML in canvas" is an experimental Chrome feature: confirm support before relying on it. Safer: a scroll-linked camera along a curve in three.js with CSS3DRenderer, or plain CSS 3D (`perspective`, `translateZ`, `rotateX`) with GSAP ScrollTrigger. Keep real text in the DOM so it stays accessible.
- **Video [notes]:** a camera path through a road of cards with a perspective grid and fog; colour zones change per step.
- **Use when:** a "how it works" section with 4 to 6 steps; a product tour. **Avoid:** content-heavy pages, slow phones.
- **Munshi fit:** the five steps (picks up, talks, sorts, tells you, WhatsApp) as stations on one road, replacing the step tracker.

## E03 · Object click momentum
- tags: web, video, 3d, physics, cursor, click, color, playful, webgl, interaction
- **Seen:** Lusion (lusion.co): cross-shaped 3D pieces in green, black, white, purple, yellow.
- **[source]** "Every object has its own physics and your cursor knocks them around while changing the color as you click."
- **Why not slop:** real collisions and momentum feel physical; the click changes the whole palette, which is a small, memorable reward.
- **Build (web) [notes]:** a physics engine (Rapier or cannon-es) with instanced meshes; pointer raycast applies an impulse; a click tweens a colour uniform. Cap the object count (tens, not hundreds, on phones).
- **Video [notes]:** springs and simple collision in Remotion (frame-driven integrators), objects knocked by a scripted cursor; palette swap on each hit.
- **Use when:** a playful hero, a brand with energy. **Avoid:** serious or dense information pages.
- **Munshi fit:** KPI tiles that get knocked around and settle; calls bouncing in the sorting scene.

## E04 · Particle disintegration
- tags: web, video, 3d, particles, cursor, hero, webgl, gpgpu, mascot, dissolve, loss
- **Seen:** Igloo (igloo.inc): a mascot built from particles on a studio turntable.
- **[source]** "Imagine 150,000 particles used to create a 3D model that scatters as your cursor passes through them."
- **Why not slop:** the object is real and touchable, and it recovers; the scatter is a response, not a loop.
- **Build (web) [notes]:** GPGPU particles (position textures ping-ponged in three.js), targets sampled from the mesh surface, curl noise, cursor repulsion, spring back to the target. 20,000 to 40,000 particles on phones; 150,000 only on desktop GPUs.
- **Video [notes]:** a few thousand particles with frame-driven noise; reverse the scatter to assemble a logo.
- **Use when:** one hero object that matters (a mascot, logo, product). **Avoid:** several of them on a page; low-end devices.
- **Munshi fit:** the lost order dissolving into particles (loss scene); the waveform assembling into the म logo (reveal scene).

## E05 · Genie scroll
- tags: web, video, scroll, cards, list, warp, transition, velocity, portfolio, low-cost
- **Seen:** a portfolio list on a black page (cards numbered 3, 4, 7, 8; titles such as Tezza, Hero Collective, Forner) on a "Synchronized Digital Studio" page.
- **[source]** "The cards pinch like the Mac genie effect as you scroll, snap back when you stop."
- **Why not slop:** the distortion is tied to scroll velocity, so it feels like inertia, and it settles to a clean layout.
- **Build (web) [notes]:** read scroll velocity (Lenis), apply a bend/skew per card via CSS transform or a vertex shader (OGL planes), ease back with a spring when velocity is zero.
- **Video [notes]:** cards pinch toward a point during a transition, then relax; keep the pinch under a second.
- **Use when:** a list of cards or cases. **Avoid:** forms and reading text (distortion hurts legibility while moving).
- **Munshi fit:** the call list in the app demo; a "Needs you" card warping into the owner's phone.

## E06 · 3D product flip
- tags: web, video, 3d, product, scroll, spin, swap, colour, ecommerce, flip, transition
- **Seen:** MANA (a drink brand): the can, with the background colour, illustrations and flavour name (Melon & Mint, Grapefruit) changing.
- **[source]** "Scrolling spins a 3D model around and swaps its label mid-turn."
- **Why not slop:** the swap is hidden at the edge-on moment of the turn, so the change feels like one object, not a slideshow.
- **Build (web) [notes]:** a GLB model in three.js or react-three-fiber, rotation tied to scroll progress, texture swap at 90 degrees, palette tweened with CSS variables, GSAP ScrollTrigger (scrub).
- **Video [notes]:** `rotateY` on a card or phone mockup; swap the face content at 90 degrees.
- **Use when:** a product with variants. **Avoid:** products without a strong silhouette.
- **Munshi fit:** one phone that spins from the caller's side (call, WhatsApp) to the owner's side (summary, order, Call back), replacing two separate phone scenes.

## E07 · Hyperspace tunnel
- tags: web, video, 3d, scroll, tunnel, gallery, media, warp, transition, velocity, webgl
- **Seen:** a media gallery tunnel (the site itself is not identifiable from the recording; a small yellow ball sits at the centre).
- **[source]** "Scrolling flies you down a tunnel of media assets as the walls stretch to warp-speed."
- **Why not slop:** speed is tied to scroll velocity and the media are real content; the stretch at high speed is the payoff.
- **Build (web) [notes]:** rings of media planes on a cylinder, camera z driven by scroll with wrap-around, stretch and field of view increase with velocity. Lazy-load textures.
- **Video [notes]:** a radial zoom through a ring of thumbnails as a scene transition; ramp the speed in and out.
- **Use when:** a gallery or archive with many assets. **Avoid:** short pages with little media.
- **Munshi fit:** a transition into the call scene; many calls flying past (14 calls reduced to 3).

## E08 · Clip-path reveal
- tags: web, video, reveal, text, hero, clip-path, scroll, low-cost, accessible, headline
- **Seen:** a "We Make Interfaces" homepage (EST. 2006, 0->1): a dark liquid-metal image sits behind the words, which slide apart.
- **[source]** "The homepage is hidden under a mask that grows from a thin line to the full screen."
- **Why not slop:** one precise move with strong type; nothing else competes with it.
- **Build (web) [notes]:** CSS `clip-path: inset()` or `polygon()` animated by scroll (GSAP ScrollTrigger, or CSS scroll-driven animations where supported); words move with `translateX`. Cheap, accessible, works on low-end phones: the best return for effort.
- **Video [notes]:** a thin line that opens to reveal a phone or headline; use for the reveal and the end card.
- **Use when:** almost any hero or section opening. **Avoid:** none in particular; do not stack it with heavy 3D on the same screen.
- **Munshi fit:** the first idea to try on a Munshi landing page; reveal the phone from a thin line.

## E09 · Cylinder carousel
- tags: web, video, 3d, carousel, cards, drag, cylinder, portfolio, features, gallery
- **Seen:** Outpace Studios ("The design & technology studio"): project cards curved around a cylinder, a hand cursor, client logos below.
- **[source]** "Basically a carousel just bent around a giant 3D tilted cylinder."
- **Why not slop:** it is still a carousel (familiar) but with real depth and drag inertia.
- **Build (web) [notes]:** CSS 3D: each card `rotateY(i * step) translateZ(radius)`, the container rotates with drag and inertia; or three.js with curved planes. Keep a keyboard and swipe fallback.
- **Video [notes]:** cards on a rotating ring with slight tilt; use to show several examples.
- **Use when:** showing 5 to 12 items (cases, trades, features). **Avoid:** two or three items.
- **Munshi fit:** "for every business": kirana, salon, clinic, garage, coaching on one ring; later, testimonials.

## E10 · Agentic build
- tags: web, video, agents, ai, cursors, build, onboarding, setup, scroll, demo, multiplayer
- **Seen:** a portfolio page ("PORTFOLIO", "Hello, I'm SAHIR.") covered by many named cursors, selection boxes with size tags, and a bottom bar reading roughly "18 agents, 25 / 254 layers, Touring, 1x".
- **[source]** "This is where a swarm of cursors build the site from scratch as you scroll."
- **Why not slop:** it shows AI doing the work visibly, like a multiplayer design tool, instead of saying "AI-powered".
- **Build (web) [notes]:** a scripted timeline of DOM changes replayed by labelled pointer sprites, tied to scroll progress. It must be a clearly labelled visualisation, not a claim about real agents unless it is real.
- **Video [notes]:** named cursors with selection boxes assembling a screen; end on the finished screen.
- **Use when:** explaining an AI product or a setup flow. **Avoid:** implying capabilities that do not exist.
- **Munshi fit:** the "set up in about 10 minutes" scene: cursors filling the shop profile, timings and rates; label it as an illustration.

---

## M01 · The "AI slop" test
- tags: all, web, video, reel, principles, quality, review
- **[source]** the video's whole premise: effects "that don't feel like AI slop".
- **[notes] Slop signals:** a generic purple-blue gradient with glass cards; a centred hero with three feature cards; stock icons; the same easing and the same entrance on everything; decorative motion that says nothing about the product.
- **[notes] Not slop:** one signature interaction that is physical (fluid, physics, particles, a camera moving through space) and tied to the story; restraint everywhere else (strong type, space, real content); polish at the edges (cursor states, loading, easing, settle).
- **Rule:** one hero effect per page or reel; supporting effects are quieter. If an effect does not say something about the product, drop it. Choose an effect because the story needs it, not because it is impressive.

## R01 · Listicle reel with real-site recordings (the creator's own format)
- tags: reel, listicle, screen-recording, captions, cta, education, 58s
- **[source]** the structure of the 58 s video:
  - Hook on camera at 0 s: "10 website effects that don't feel like AI slop", with the numbered list (two columns of five) pinned at the top, empty at first.
  - Each effect: the name as a bold caption in the centre with a small thumbnail held in the hand, then 4 to 6 s of the real site recorded full screen, with word-by-word captions (2 to 4 words about every 0.6 s). The current item's entry on the pinned list is highlighted in orange.
  - Back to the face every 3 to 4 items (at about 0 s, 26 s, 46 s, 56 s).
  - The call to action: Comment "SITES" (the keyword in yellow) and links to all the sites are sent.
- **Why it works [notes]:** the pinned list gives progress and a reason to stay to the end; each beat is one idea with one real example; the keyword CTA turns a save into a comment.
- **Munshi fit:** "5 calls your shop loses every week" or "5 things Munshi does", with the app's real screens as the recordings and "Comment ORDER" as the keyword. Follow the `reel-craft` rules on claims.
