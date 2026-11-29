---
name: premium-design-process
description: A repeatable thinking process for making a website, app screen, landing page, video or reel look and feel premium and easy to use, and for reviewing it like a strict design director. Use whenever the user asks to design, redesign, polish, "make it premium", "make it UX friendly", fix colours, fonts or transitions, improve an app's UI or UX, or says something looks cheap, AI-made or confusing. It teaches the logic (situation first, references to principles, one system for type, colour and motion, a render-review-fix loop with objective checks, honesty rules), not a look to copy. Works for any product and any language, including Hindi.
---

# Premium design process: think first, then build, then review like a stranger

This skill is a way of thinking. It does not hold a style to copy. Every project derives its own palette, type and motion from its own audience and references, then proves the result with checks. A worked example (Munshi: a site, a film and an app) is in `reference/worked-example.md`; read it for the reasoning, never reuse its colours or layouts unless the user asks.

Use together with `design-ideas` (effects library) and, for reels, `reel-craft`. This skill decides what to do and why; those supply techniques.

## 0. The five questions (answer in writing before any pixel)
1. **Who is looking, and what is happening to them right now?** Name the situation in their words (for a shop owner: "busy at the counter, the phone is ringing").
2. **What is the one problem and the one promise?** One offer, one audience, one primary action. Everything else is support.
3. **What mode is this surface in?** *Persuade* (landing page, ad, reel: earn attention and one action), *Operate* (app, dashboard, settings: finish a task fast), *Read* (docs), *Experience* (portfolio). Mode decides how bold to be: Persuade commits to a point of view; Operate wins on clarity, speed and consistency.
4. **What does the device and context demand?** Cheap phone, mobile data, glare, one hand, a loud shop, a first language that is not English. Design for the hardest real case.
5. **What must we never claim?** List what is not built, not tested or not licensed. The design may not imply it. Use honest placeholders ("pricing not published yet") instead of invented facts.

## 1. Turn the user's references into principles (never into copies)
- Read every reference fully: for a video, frames about every 2 seconds plus a caption strip; for a site, the page and a screenshot. Say what could not be read.
- Write each reference down as **two lines of principle**: what it does (for example "near-neutral ground, black type, one saturated accent, huge confident type") and why it feels premium. Reject surface features (its photos, brand, layout).
- When the user says "this looks cheap", find the cause in their references, not in taste: count hues, find gradients on type, glows, decorative fonts, uniform fades, mismatched fonts. The first Munshi build failed for exactly these reasons.

## 2. Build one system, then apply it everywhere (web, app and video share it)
**Type.** Choose by specimen, not memory: render the real headline in 5 or more candidates side by side (and on the brand colour). For mixed scripts, prefer one family whose scripts are drawn together; two fonts "paired" across scripts usually mismatch. One family, 3 or 4 sizes with clear steps, sentence case, labels untracked. Display size at most about 96px on web; tracking no tighter than -0.04em; give non-Latin scripts more line height. Body 16px or more, 45 to 75 characters per line.

**Colour.** Neutral pair (warm paper and cool ink), ONE brand colour, ONE signal colour. Give each colour a job and keep to it (brand = the product, signal = success or live, grey on dark = loss). No gradients on text, no glow; tonal gradients only on large fields for depth. Check contrast numerically for every text and background pair (4.5:1 body, 3:1 large and controls); muted text on the brand colour is where it usually fails. Never rely on colour alone for meaning.

**Motion.** One authored moment per page, not a fade on every section. Everything else is feedback or continuity. Arrive with a long soft landing (cubic-bezier(.16,1,.3,1)); transitions commit in and out (cubic-bezier(.7,0,.2,1)). Exit faster than entry. The hovered element stays still; a child or the colour changes. Hidden-at-rest states only when scripts add a class, so content never stays invisible. Always a reduced-motion path.

**Copy.** Specific beats vague ("5 missed calls a day" over "save time"). Buttons are a verb plus an object. Sentence case. No filler words (revolutionize, seamless, effortless...). Typographic quotes. Errors say what failed and what to do next. Hindi or other languages are written by thinking in that language, not by translating word for word.

**Structure (landing pages).** Hero says the outcome for the audience; one proof signal; problem then solution; three to five steps; objections answered in a Questions section; the final call to action repeats the first. One section per screen when possible. Replace "big number, small label" tile rows with something that is true and useful.

**Interactive relevance beats decoration.** If a visitor can type their own numbers (a calculator, clearly labelled as an estimate) or find their own trade in a grid, relevance and engagement rise more than from a 3D effect. Prefer the plain thing that helps the visitor decide.

## 3. The loop: render, review as a stranger, fix, measure
Repeat until a pass finds nothing material.
1. **Render at the sizes it ships:** desktop and 390px phone, every language, key states (empty, loading, error, hover, focus). For video: a frame strip every 2 to 3 seconds plus every transition frame by frame.
2. **Review as a stranger in 3 seconds:** what is this, who is it for, what do I do next? Then list defects in plain words: overlaps, clipped text, orphan words, inconsistent spacing, anything that looks assembled instead of designed.
3. **Run objective checks:** contrast table; a slop linter if available (Hallmark's `sloplint.mjs` runs locally in pure Node; ignore its house rules about token placement); word count per screen; safe zones for social platforms (leave about 250px at the top and 270px at the bottom of a 1920px reel); audio levels; keyboard focus order.
4. **Fix in batches** (fix everything one look shows before looking again), then re-render the same frames to confirm.
5. **Fresh-eyes pass last:** look at the final output as if you had never seen it, and say what is still wrong.

## 4. AI tells to remove (these make work look machine-made)
A small label above every heading; tracked uppercase labels; one coloured word in a headline; section numbers; hero-metric tiles (big number plus small label); same-size icon cards as the structure; gradient text; glass or glow as decoration; a fade-in on every section; monospace used as a costume; five or more hues; decorative or handwriting fonts; emoji as icons; stock "thanks" forms that send nothing; invented testimonials, logos or figures.

## 5. Video and reels: extra logic
- **First frame already names the viewer's situation** (text visible at frame 0, motion starts at once). The hook is relevance, not a logo.
- **Story order:** their situation, what it costs, the product acts, proof in their own words (the real conversation written on screen), the saving, one invitation (a question that asks for a comment).
- **Hard cuts hidden by designed transitions** that carry meaning: the object the viewer was looking at becomes the next scene (iris from a button, a card that grows into the full screen), or a colour panel wipes. Never a default crossfade.
- **Sound is part of the design:** duck music under speech, sync ticks and hits to on-screen events, measure levels (speech clearly above the bed).
- **Sound-off still works:** the key words are on screen.
- **Label examples as examples; say when a voice is synthetic or the product is an AI.**

## 6. App and product UI (Operate mode): the same logic, calmer
See `reference/app-ux-principles.md`. In short: one primary action per screen, the most common task reachable with one thumb in two taps, plain language in the user's first language, large touch targets, visible system status, forgiving errors, honest empty states that teach the next step, and no decoration that costs speed on a cheap phone.

## 7. Deliver like a professional
- Say in three or four lines which ideas you chose, which you skipped and why, before building.
- Save the work in the repo, commit and push; republish any preview; send the file.
- Report faithfully: what was checked and how, what was not, what claims remain unproven, and the one or two decisions only the owner can make.
- Record what you learned in the relevant skill so the next chat starts smarter.

Credits for ideas summarised here: Impeccable (Paul Bakaus), Hallmark (Nutlope, Together AI), taste-skill (Leonxlnx), landing-page-design (Elaya Design), and the "AI slop" effects video summarised in `design-ideas`. Their texts are not copied.
