# Worked example: Munshi (an AI call assistant for Indian shops)

Read this for the reasoning. Do not reuse the palette, fonts or layouts for another product; derive new ones with the same method.

## The brief and the situation
Audience: shop owners (kirana, salon, clinic, garage) on mid-range Android phones, mobile data, Hindi first. Situation: busy at the counter, the phone rings, nobody answers, the order goes to the shop next door. One promise: Munshi picks up, notes the order, tells you who to call back. One action: try it.

## Round 1 failed. Why (and how the cause was found)
The first look used five hues (indigo, gold, vermilion, cream, teal), gold gradients and glow on text, a starfield, rotated "stamps", handwriting and wedding-card display fonts, a different fade on every section. The user said it looked cheap. The reference sites they loved (Lando Norris, Lusion, Outpace, Shopify Editions, MANA, Tezza) all do the opposite: a near-neutral ground, black or white type, one saturated accent, confident type, restraint. Lesson: when told "cheap", count hues, gradients, glows and decorative fonts and compare with the references; it is rarely about one colour.

## Round 2 (better, still not "perfect"). What the user asked for next
"Font style, transitions, colours more; every pixel reviewed; relevance so people interact." That became the method in this skill:
1. **Font by specimen.** Eight candidates rendered side by side on the real Hindi + English headline and on the brand colour. The serif pair mismatched across scripts; one Devanagari-first grotesk (Anek Devanagari) made Hindi and English read as one voice. Subsetting the variable font to 400 to 700 cut weight.
2. **Colour by numbers.** Computed contrast for every pair: muted white on cobalt was 4.07:1 (fails), fixed to 88% white. Lime is never text on paper (1.05:1). Colours got jobs: cobalt = Munshi, lime = answered or saved, grey on ink = lost money.
3. **Relevance first.** The hook changed from "The phone rang" to the viewer's own situation ("Counter पर busy, फ़ोन बज रहा है।"). The site headline became "Busy at the counter? Munshi picks up." The film ended with a question that invites a comment.
4. **Interactivity that helps the decision.** A missed-call calculator on the visitor's own numbers (labelled an estimate, with an honest "half is an example, not a promise") and a grid of ten shop types replaced decorative effects (a 3D ring and animated counters).
5. **Objections answered.** A Questions section: do callers know it is an AI, will it quote prices (no), languages, what you see after a call, can I use it today (honest: not for every shop yet), cost (not published yet), data.
6. **Transitions that carry meaning.** The ringing button grows into the next scene (iris); a colour panel wipes; the cobalt ledger card, with its content, grows to fill the next scene (a match cut). Found by frame-by-frame review that the first version hid the card's content with a blank rectangle, then rebuilt it so the real card grows.
7. **Objective review.** Hallmark's local linter took the site from 168 failures to the few that are its own house style. It caught real mistakes: uppercase tracked labels, hidden-at-rest content that needs scripts, an animation on height, a canvas without a label, a body `overflow-x:hidden` that breaks sticky positioning.
8. **Fix the small things the eye finds:** headline wrapping to three lines, a dark olive halo on slider thumbs, a stray confetti streak in one frame, overlapping title and logo, text overflowing a phone mock. Every one was found by looking at stills of the actual render.

## Order of work that worked
Situation and promise, then references into principles, then type specimen, then colour with contrast table, then structure and copy, then build, then render and review at sizes, then lint and numbers, then batch fixes, then frame strips of every transition, then audio levels, then commit and preview, then report what is unproven.

## Honesty decisions worth repeating
Examples are labelled examples; the AI voice is disclosed; "early access" is stated; WhatsApp and phone-line features not yet live are described as being rolled out; no invented testimonials or customer counts; a contact button stays hidden until a real channel exists.
