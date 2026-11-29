# Design ideas library

How to read this file: every idea has an id, `tags:` (grep these), where it was seen, what the source said, why it is not "AI slop", how to build it (web), how to translate it to video/reel (Remotion, frame-driven), when to use or avoid it, and how it could fit Munshi.
Provenance is marked: **[source]** = from the source video (captions read frame by frame; the audio was not transcribed), **[notes]** = my suggestions, not from the source. Do not treat [notes] as facts about the reference sites.
Prompts: section "Designs with prompts" (P01 to P08, D01 to D24) comes from Marina Budarina's curated prompt collection (https://budarina.design/prompts). The repo is public, so it holds my summaries and attribution only; the full prompt text is fetched on demand with `fetch_budarina_prompts.py` (see SKILL.md).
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
| P01 | Image to video to code pipeline | web, video | medium | AI still, then a 6 to 8 s video, then a page built around it |
| P02 | Cursor- or scroll-scrubbed video hero | web | low-medium | The video's playhead follows the cursor or the scroll |
| P03 | Spotlight reveal hero | web | **low** | A soft light follows the cursor and reveals a second image |
| P04 | Staged build prompts | process | none | Build a complex interactive in 7 checked stages |
| P05 | UI from a screenshot: improve, don't copy | web | none | Attach a reference; fix fonts, alignment and spacing; spec the interactions |
| P06 | Prompt anatomy for images and videos | video, reel | none | Sections, identity anchor, locked camera, flat colour field |
| P07 | Dark product landing structure | web | medium | Snap sections, big product name, counting stats, spec chips |
| P08 | Gesture-controlled hero | web | high | Open hand plays the video, fist pauses it (webcam) |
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

---

# Designs with prompts (source: Marina Budarina, https://budarina.design/prompts)

24 designs, each with the prompt(s) that made it: an image prompt, a video prompt and/or a "vibe-code" prompt (a prompt that builds a site or app). The designs are AI-made (image, video and code tools named in the prompts include Nano Banana Pro, Seedance 2.0 via Higgsfield, Grok, Claude, Framer). **[source]** below means read from the page and its prompts; **[notes]** are mine. Full prompt text: `python3 .claude/skills/design-ideas/fetch_budarina_prompts.py` (writes to `~/.claude/design-ideas-cache/budarina/`, not to the repo).

## The 24 designs
| id | slug | prompts there | what it is | key technique |
|---|---|---|---|---|
| D01 | woman-with-imac | image, video | A woman behind a red iMac in a white studio; a 6 s camera arc ends on her first-person view of the screen showing her portfolio | one continuous camera move; start and end frames as references |
| D02 | imac-view | image | The end frame of D01: her point of view of a pink iMac with the portfolio | the "last frame" still |
| D03 | portfolio-illustration-grok | image, video | Flat geometric portrait on deep blue with huge name type and small HUD text | animate lightly: leaves shiver, slow blink, hair moves |
| D04 | jelly-app | vibe-code (7 stages) | "JELLY STUDY": a browser 3D playground, a jelly pear slice you can slice and stack | staged prompts, P04 |
| D05 | atlas-ui | vibe-code | "Living Atlas": a cream and green species explorer with a 3D viewer and detail panel | UI from a screenshot, P05 |
| D06 | koi-fish | image, video | A koi on a flat blood-red field with oversized white "CREATE DAILY" type | one subject, one flat colour, type behind the subject |
| D07 | stickers-application | image | A hyperreal floating octopus poster with stickers applied | template: "based on the object: X" + provided stickers |
| D08 | personal-brand | image, video, vibe-code | Portrait with a floating glass profile card; a video scrubbed by the cursor | CursorScrubVideo component, P02 |
| D09 | grace | image, video | A 16:9 cinematic editorial portrait; an 8 s locked-camera video | locked camera, micro-movements only |
| D10 | cinematic-portrait | image | Portrait on seamless crimson with warm backlit rim light | the crimson and rim-light look |
| D11 | silhouette | image | The portrait turned into a silhouette | remove key light, keep rim |
| D12 | a-mysterious-robed-figure | image | A crimson-robed figure at the top of blue stone stairs between red walls | complementary colour contrast |
| D13 | claude-prompt | vibe-code | Dark hero "A vision of future augmentation": two stacked images, a light reveals the second | spotlight reveal, P03 |
| D14 | electric-delivery | vibe-code | "Meet Helper Model RV2": dark product page, full-screen video that advances as you move through 3 snapped sections | P07 + P02 (scroll-scrubbed) |
| D15 | electric-car | image | A photoreal 3D render of a white autonomous vehicle in a flower meadow | the still that becomes D14's video |
| D16 | furry-creature-copy | vibe-code | Hero "YOUR IMAGINATION, BUT UNHINGED": video scrubs with horizontal mouse movement | P02 |
| D17 | furry-creature | image, video | A 3D animated orange furry creature in a magical meadow; a calm head-turn video | the asset for D16 |
| D18 | hero-section | vibe-code | Dark portfolio hero, origami face reel; a webcam hand-tracking window (open hand plays, fist pauses) | P08 |
| D19 | origami-portrait | image, video | A folded-photo origami face; a video where it crumples into a tight paper sculpture | before/after transformation clip |
| D20 | cinematic-landscape-copy | image | A stone arch bridge over a misty valley with a castle at blue dusk | cinematic landscape wording |
| D21 | cinematic-landscape | image | The same bridge by day with mountains and two tiny figures | scale cues |
| D22 | project-name | image | Editorial portrait on orange-red, "ROLE & AESTHETIC" template | P06 anatomy |
| D23 | prompt | image | The same portrait extended with a cybernetic exoskin ("body augmentation system") | consistent design language across a figure |
| D24 | dark-industrial-landing-page | vibe-code | "POWERED BY AMBER CORE": 5 scroll sections around a 3D drone-jet model | P07, React Three Fiber |

## P01 · Image to video to code pipeline
- tags: web, video, pipeline, hero, ai-assets, scrub, landing
- **[source]** the same chain appears three times: D15 (image) to D14 (page with that video as the background); D17 (image and head-turn video) to D16 (page that scrubs it); D01 and D02 (start and end frames) to a portfolio hero. Step 1: an image prompt makes the hero still. Step 2: a video prompt animates it for 6 to 8 s, with the camera locked or one continuous move, and "no zoom, no cuts". Step 3: a vibe-code prompt builds the page around the video with one interaction (P02).
- **Why not slop [notes]:** one art-directed asset, animated gently, with an interaction that uses it, instead of many generic sections.
- **Munshi fit [notes]:** this environment has no image or video generator, but our Remotion pipeline can render the hero video (for example a 6 s orbit around a phone, ring to answered). Use that as the scrub video. If the user generates stills elsewhere, write the prompts with P06.
- **Cautions:** AI images of realistic people need the platform's AI label and must never imitate a real person (see `reel-craft`); an "identity from the reference photo" prompt needs the person's consent.

## P02 · Cursor- or scroll-scrubbed video hero
- tags: web, hero, video, scrub, cursor, scroll, framer, low-cost, landing, interaction
- **[source]** D08 gives a full spec for a Framer code component `CursorScrubVideo`: the cursor position drives the playhead; props for axis (horizontal or vertical), reverse, tracking area (the component or the whole window), smoothing (0.02 to 1, default 0.22; lower is more inertia), object-fit, poster frame, border radius. The video is `muted`, `playsInline`, `preload="auto"`, never autoplays; on mount it calls `load()`, runs a silent `play()` then `pause()` to force the browser to buffer frames, sets `currentTime = 0`. D16: scrub by horizontal mouse movement (mouse right = start, left = end). D14: the video advances as you move through three snapping sections.
- **Build [notes]:** easing the playhead (a lerp of the target time) hides the coarse steps; scrubbing is smooth only if the video has frequent keyframes (re-encode with a short GOP). There is no hover on phones: map touch-drag or scroll to the playhead, or play a short loop.
- **Video [notes]:** the same idea in a reel is simply a camera move; the scrub is a web-only interaction.
- **Use when:** one premium hero that must run on ordinary hardware. **Avoid:** long videos (large files, slow start).
- **Munshi fit:** a landing hero where moving the cursor orbits a phone showing a call coming in.

## P03 · Spotlight reveal hero
- tags: web, hero, reveal, cursor, image, low-cost, single-file, spotlight
- **[source]** D13: "a single HTML file: a full-screen hero with a spotlight reveal." Two images stack. The top shows normally; a soft round light follows the cursor, trailing slightly, with a feathered edge, and reveals the second image beneath "like a flashlight". On top: small logo and nav, a big headline on the left, a paragraph and button, three small stats bottom-right. Dark, white text, monospace, minimal; on phones the nav becomes a hamburger with a full-screen overlay; images are swapped by replacing `front.jpg` and `back.jpg`; no build tools.
- **Build [notes]:** a CSS `mask-image: radial-gradient(...)` positioned by the pointer (with a lerp for the trailing), no WebGL. On touch, follow the finger or run a slow automatic sweep.
- **Use when:** a before/after or "what you see, what is underneath" idea. It is the cheap cousin of E01.
- **Munshi fit:** front = a missed call, back = Munshi answered and the order saved.

## P04 · Staged build prompts
- tags: process, web, vibe-code, complex, interactive, quality, staging
- **[source]** D04 ("Jelly Study") opens: "Use these prompts one at a time in the same project. Check each stage before sending the next." Seven stages: 1 visual foundation (interface, one detailed 3D object, camera controls only); 2 make it behave (soft-body feel); 3 other objects and editing controls; 4 real slicing; 5 stacking; 6 camera and mobile; 7 tune feel and performance. Rules inside: separate rendering, geometry, physics and interface code; show controls for future features as visibly disabled, not pretending to work; the visual direction avoids "dashboard cards, gradients, decorative badges, and large call-to-action buttons" and puts typography behind the 3D object.
- **Why it matters [notes]:** asking for appearance, behaviour and physics all at once gives mush; staging gives control, and the "avoid" list is a good anti-slop prompt line.
- **Munshi fit:** build a "try Munshi" interactive demo (a visitor starts a call and sees the summary and order card) in stages; use the same "avoid" list.

## P05 · UI from a screenshot: improve, don't copy
- tags: web, ui, prompt, reference, alignment, typography, 3d-viewer, tabs, component
- **[source]** D05 ("Living Atlas"): attach a UI screenshot as the visual reference and say "do not copy it 1:1; improve font consistency, alignment and spacing while keeping structure, layout regions and tone". Then an explicit spec: layout regions; one serif for headings and one sans for the rest with a strict type scale; a shared baseline grid; equal padding in every card; the nav's right side sharing its edges with the detail panel below; icon-only rail buttons in uniform hit areas with tooltips; a tab-switch animation with durations (the old model slides out right and scales down, about 250 to 300 ms ease-in; the new one slides in from the left, ease-out; the text cross-fades in sync); a 3D `.glb` viewer that fills its stage, keeps relative scale between models and sits at the top z-index so extremities are not clipped. Deliverable: a responsive component with the interaction fully implemented, "not a static mockup".
- **Munshi fit [notes]:** the best template for briefing any of our own app screens: attach a screenshot, name the regions, set the alignment rules and the animation timings, and demand working interactions.

## P06 · Prompt anatomy for images and videos
- tags: video, reel, image, prompt, ai-assets, camera, lighting, identity, palette, brief
- **[source]** patterns repeated across D01, D07, D09, D17, D19, D22, D23:
  - Sections with capitalised headers: ROLE & AESTHETIC; IDENTITY ANCHOR (a strict constraint to keep the exact face, skin tone and hairstyle of the attached reference); SCENE CONTEXT; ACTIVE REFERENCES (image 1 is the subject, image 2 is the last frame); WARDROBE & STYLING; lighting; materials ("forged matte carbon fibre..."); camera.
  - Explicit "NOT" lists to stop typical failures ("NOT lying on the desk, NOT slumped").
  - Video prompts name the duration and aspect ("6 seconds", "8 seconds, 16:9, 1080") and either one continuous camera move between a start and an end frame, or a fully locked camera: "no zoom, no push-in, no pan, no tilt, no dolly, no shake", with only micro-movements and breathing.
  - A signature look: one saturated flat colour field (crimson, orange-red, teal, blood red) behind one hero subject, strong warm backlight for a rim light, soft key on the face.
  - A template form: "Create a vibrant advertising 3D poster based on the object: X ... float in mid-air, no shadow, hyperrealistic micro-textures ... apply all provided stickers".
- **Munshi fit [notes]:** briefs for ad stills and b-roll in the Munshi look (a flat green or ink field, one hero object such as a phone or a shop counter, a warm rim light), with a "NOT" list (no fake brands, no real faces).
- **Cautions:** label AI-generated realistic people; do not use an identity anchor on a real person without consent; keep examples neutral.

## P07 · Dark product landing structure
- tags: web, landing, product, dark, sections, snap, counters, specs, 3d, scroll, react-three-fiber
- **[source]** D14: the whole page is a video that advances as you move through 3 sections; no normal scrolling, sections snap with a smooth transition and content fades up. An always-visible header (small rounded logo left; a white pill nav with a hamburger and a frosted dark button "JOIN THE CLUB" right). Section 1: a small uppercase label, a massive product name, two buttons (one solid white, one frosted), a "SCROLL" label. Section 2: a headline bottom-left and three large statistics with counting animation bottom-right. Section 3: a bold heading, a large percentage, three big spec values, four small bordered spec chips and two buttons. Style: pure black, white text, Inter Semi Bold headings, monospace labels, a dark gradient over the video. D24: a hero "POWERED BY [PRODUCT]" with a precision grid overlay; five scroll-triggered sections, each showing another angle of a 3D model with four stat cards; a final CTA; a scroll progress indicator; a smooth hand-off from scroll-driven camera to orbit controls; stack React, Vite, Tailwind, Framer Motion, React Three Fiber, WebGL fallback and model preloading.
- **Munshi fit [notes]:** keep the skeleton (hero, three or five snapped sections, counting stats, one CTA) but in the Munshi look and with our real claims; the counting KPI tiles already exist in the K5 reel. Skip the 3D model unless it earns its place (M01).

## P08 · Gesture-controlled hero
- tags: web, hero, gesture, webcam, hand-tracking, desktop, novelty
- **[source]** D18: a dark portfolio hero with a looping video reel mirrored on the right and a small floating, draggable camera window showing the visitor's webcam with a hand-tracking skeleton; an open hand plays the video, a closed fist pauses it.
- **[notes]** memorable, but it needs camera permission, is desktop-only and raises privacy questions. Poor fit for shop owners on phones; at most a playful demo on a desktop page, with a clear opt-in.
