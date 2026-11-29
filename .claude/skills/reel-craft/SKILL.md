---
name: reel-craft
description: How to design and produce short vertical reels (Instagram/YouTube Shorts) that sell an app. Learned from a study of seven real reels by Equal AI (an AI call assistant) and, since then, from building and iterating the Munshi value-story reel (K1 to K5) with the owner. Use whenever the user asks for reels, ads, post ideas, captions or video scripts for Munshi (or any app), wants to study what a competitor's reels do, wants a reel reviewed, or wants a reel built or edited with Remotion. Gives the building blocks, the approved value-story pattern, how to make a voice call sound human, pacing and visual rules, production notes, a brief template, a checklist, and what not to copy.
---

# Reel craft: learn the method, never copy the visuals

Before building any reel or video, also run the `design-ideas` skill (search its library for effects and motion ideas, pick one hero idea, say which you chose). This skill covers story, pacing, voice and claims; `design-ideas` covers visual and interaction ideas.

Source 1: seven public reels read with the `instagram-post-reader` skill (caption, counts, sample comments, frames viewed; audio was not transcribed). Counts are as of the fetch, Nov 2026. Comment counts include low-quality and off-topic comments, so treat ratios as a rough signal only.
Source 2: five iterations of one Munshi reel (K1 to K5, `marketing/sample-K/`) with the owner's feedback on each. That feedback is the strongest signal in this file; see "What the owner rejected" below.

## What the seven did

| # | Format | Likes / comments | What it does |
|---|---|---|---|
| 1 | Cinematic brand film (absurd metaphor: people burdened in a gym; relief when the product arrives) | 3,625 / 175 | One visual metaphor for the pain, one-line caption, "tag someone who needs this" CTA |
| 2 | Motion-graphics explainer (objects fly in, missed-call moments: driving, holiday), kinetic text | 265 / 17 | Escalating list of life's demands, then "a call still jumps the queue"; long story caption; product UI last |
| 3 | Founder to camera + big number ("100 million calls") + app walkthrough | 461 / 16 | Milestone announcement for a new feature; number reveal as proof; UI to finish |
| 4 | Creator skit (actor says everyday call lines, subtitled) | 1,010 / 24 | Personal testimony, relatable lines, tagging, trending music |
| 5 | Feature launch ("Actions": handling a call is half the job) | 355 / 168 | Reframe the job, floating action chips, real screens with Call back/Add to calendar; ends with a question |
| 6 | Influencer explainer: talking head + b-roll + live chat demo | 384 / 92 | Hook question, live demo of the AI talking in the viewer's language, "Comment KEYWORD and I'll send the link" |
| 7 | Creator + stock/AI b-roll, a sourced spam stat | 393 / 29 | "Gatekeeper" idea, stat infographic with source, hook question "Hate guessing calls?" |
| 8 | (Owner's reference, 164 s) Screen recording of a real-estate AI voice agent: dashboard + live call over it, then a talking head | not fetched | The call itself is the proof: a long, natural, back-and-forth recording played over the product screen; ends "Comment 'AI'" |

## Building blocks (use these)
1. **Hook in 1.5 seconds.** A question, a pain line, a sound (a ringing phone), or a metaphor. Never a logo first. (Equal's reels open with "Sorry to interrupt your scroll", a gym metaphor, or a face saying a relatable line.)
2. **One idea per reel.** One pain, one feature, one number. Equal's best structure: pain, reframe, product screen, close. (Exception: the value-story explainer below, which shows the whole product.)
3. **Kinetic text, one key word highlighted.** Words appear in time with the idea; the keyword takes the brand colour. Captions stay inside the safe area.
4. **Rhythm: a visual change every 1.5 to 3 seconds**, and alternate light and dark scenes so the eye resets. Never faster than the viewer can read: see "Pacing".
5. **Show the product doing the job.** A real-looking screen with action buttons (Call back, WhatsApp, To-do) beats a feature list. Show the result for the owner (one line, one tap).
6. **One number, shown big.** A counter that climbs, then the arithmetic. If it is invented, label it **उदाहरण** and say numbers will differ.
7. **Show it in the viewer's language.** Hinglish or Hindi lines, as a live transcript. (Reel 6's live demo in Hindi chat did the most to make it feel real.)
8. **A specific comment prompt.** Equal's keyword CTA and its direct question drew the most comments relative to likes. Ask for something small: a keyword, a number, a choice.
9. **Sound.** A ring, a ding, a quiet bed, and, when a voice is shown, a real voice (see "Make the call sound human"). Music ducks under speech.
10. **Length.** 15 to 30 seconds for a single idea; the end card takes 5 to 6 seconds. A reel that has to explain the whole product can run 60 to 80 seconds if every beat is held (see "Pacing and length").
11. **Name the product in the first 7 seconds** and say in one line what it is ("Munshi, आपके business का AI असिस्टेंट, जो आपकी तरफ़ से call उठाता है"). The first Munshi sample never said what the product was and was called "trash".
12. **Show the money.** A missed call costs an order: show the rupees lost, then the same call handled. Always an example, always labelled.

## The value-story explainer (approved by the owner: K5, 77 s)
Use when the reel must make a viewer understand the whole product, not one feature. Source: `marketing/sample-K/remotion-src/reels13.tsx` (composition `K5`), 30 fps, 1080x1920.
Beat map:
1. **Loss hook (0 to 4 s).** A timeline: "7:42 Ramesh का call", "आप busy: miss", "7:50 order दूसरी दुकान गया", then a big red "-₹650" stamp and "एक missed call = एक गया हुआ order".
2. **Reveal (to 7 s).** Logo, "Munshi", "आपके business का AI असिस्टेंट", "जो आपकी तरफ़ से call उठाता है".
3. **Picks up (to about 9.5 s).** The 20 s ring is fast-forwarded (timer 0:00 to 0:20 in about a second), banner "Munshi (AI) ने उठाया".
4. **The recorded call (about 35 s).** A voice-call screen (not a chat): a panel for the caller and one for Munshi, live waveforms, live captions with the spoken word highlighted, a LIVE-call badge and a running timer, and a live order card that fills field by field at the moment each detail is spoken (items, when, delivery, address, name), ending "ऑर्डर नोट हो गया".
5. **Sorts (7 s, light scene).** Three calls drop into Needs you / Good to know / Not worth it (the product's own labels) with counts on each lane, then "3 call आए, 1 आपके लिए".
6. **Tells the owner (4 s).** The app's real home layout in Hindi (NEEDS YOU, answered this week, not worth your time), tap into the call: one-line summary, order note, Call back.
7. **WhatsApp to the caller (6 s).** A notification banner, then the product's own message (address and hours, never a price), and the caller's reply.
8. **The difference (5.5 s).** "बिना Munshi: ₹0" against "Munshi के साथ: ₹650" with the counter climbing.
9. **KPI tiles (6.5 s).** Six tiles. The app really shows answered, needs you and not worth it; orders, WhatsApp sent and the rupee value are examples. Footnote: "उदाहरण · आपके numbers अलग होंगे".
10. **End card (5 s).** Munshi, "आप busy हैं? Munshi है ना।", "Comment करें: MUNSHI", the AI line.
A five-step tracker (1 उठाता है, 2 बात + order नोट, 3 छाँटता है, 4 आपको बताता है, 5 WhatsApp भेजता है) stays at the top from the picking-up scene to the WhatsApp scene so the viewer always knows which step they are watching.

## Make the call sound human (the owner rejected two versions before approving K4)
- **No paragraph turns, no robotic voice.** K3 (four formal lines of 4 to 6 s, an identical 0.6 s gap, free Piper voices) was rejected as "looks like AI".
- **What the owner's reference does** (measured from the audio, not heard): about 27 speech bursts in 58 s, a typical burst about a second, the longest about 4 s, gaps mostly 0.2 to 1.0 s with a few 2 to 3 s pauses, one continuous recording at a steady level, no music under the call.
- **Script rules** (the approved script is the 10 turns in `marketing/sample-K/make_call_sarvam.py`): Munshi says it is an AI in its first line; the caller opens with a real question ("हाँ... भैया हैं क्या?"); fillers and fragments ("अच्छा। वो... दस किलो आटा"); Munshi repeats the order back and asks one thing at a time (when, then delivery and address); it closes with "मालिक आपसे बात करेंगे", never a price or a promise; the last caller line starts slightly over the end of Munshi's line (-0.15 s). Write numbers as words in the spoken text and as digits in the caption.
- **Voices:** Sarvam text-to-speech, model `bulbul:v3`, Munshi "ritu" (female, pace 1.0), caller "amit" (male, pace 1.05), 24 kHz. Generate each turn separately, trim silence, place the turns on a timeline with a per-turn gap (0.2 to 0.5 s), add faint line noise (about -58 dB), band-limit to 260 Hz to 4.2 kHz with light compression, loudnorm to -16 LUFS, so it sounds like a call heard on a speaker.
- **Drive the picture from the audio.** Caption word highlight by word length across the turn's real duration; waveform height from the real loudness curve (30 values per second, in the JSON the script writes); speaking state from the turn times; order-card fields fill on the frame the detail is spoken. Set the scene length from the audio (last turn end plus a short tail).
- **Mix:** music bed about -19 dB on its own, ducked to roughly 25% under speech (12-frame attack, 18-frame release), voices at full level. Check with ffmpeg that the voice window is not quieter than the music-only part.
- **Licence and honesty.** The free Piper hi_IN voices are non-commercial: never in ads. Sarvam needs a plan that allows ad use (check its terms). The reel must not sound better than the product's real calls: put the same voice engine in the app (`backend/tts.py`) or call the reel a sample.
- **Sandbox limits:** Edge TTS (`speech.platform.bing.com`) and HuggingFace are blocked by the session proxy. `piper-tts` installs from PyPI and runs the local models. Sarvam works after `request_credential` for host `api.sarvam.ai` with header `api-subscription-key` (send a placeholder value, the proxy adds the key).
- Voice must read as voice: real audio, two-party panels, LIVE badge, call timer, waveform. A chat-bubble layout makes viewers think the call is text.

## Pacing and length (the owner said "too fast, I am not able to understand")
- Hold every headline 3 s or more and every card or screen at least 2 s after it finishes animating.
- Time scenes to the speech, not the speech to the scenes.
- Cut waiting, not content: fast-forward the 20 s ring; fold "noting the order" into the call as a live card instead of a separate scene.
- Adding scenes must not add length: trim elsewhere. K5 added two value scenes and still went from 83 s to 77 s.
- One idea per scene; at most two headline lines; never more than six items on a screen.

## Visual system (the owner said "graphics are pathetic", then "aesthetics need improvement")
- **Dark scenes:** near-black green base, two slowly drifting radial glows, a faint perspective grid under a radial mask, about 22 slow particles, a vignette and a static noise overlay (overlay blend, 8%). Red-tinted for loss, gold-tinted for money. One light cream scene (the sort) to reset the eye.
- **Cards:** glass (gradient fill, 1.5 px light border, inset highlight, deep shadow). Gold for money, red for loss, mint for Munshi. Use the app's real labels (Needs you, Good to know, Not worth it, Call back).
- **Phone:** titanium-gradient bezel, black inner bezel, side buttons, dynamic island, a slow screen sheen, a 3D tilt of about 4 degrees and a slow float. Large (700x1200) so on-screen text is at least 25 px.
- **Type:** Space Grotesk plus Noto Sans Devanagari 800. The key word gets a gradient and a glow; words blur in with a spring.
- **Transitions:** circle wipe from the lower middle with a glowing ring on its edge, 18 frames; the old scene stays underneath for the overlap.
- **Fit check:** grid cells overflow. Stack a label over its value and test the longest string.
- **Instagram safe area:** keep text between y 250 and y 1650.

## Production notes (Remotion, tested)
- The Remotion project lives in the session scratchpad (`reels/munshi-reels`), not in the repo. The sources for the sample are saved in `marketing/sample-K/remotion-src` (`reels13.tsx` imports `reels10.tsx`, `reels5.tsx`, `ui.tsx`, `fonts.ts` from the earlier batches). The browser path is set in `remotion.config.ts`.
- Before a full render, render about 20 stills (`remotion still ... --frame=N`) across all scenes, tile them into contact sheets and fix what they show. A full 77 s render takes 5 to 6 minutes: run it in the background.
- **Bug:** `background-clip: text` on a gradient with pixel stops, inside a parent with a `filter`, rendered the text as a white rectangle for part of the scene. Use plain text with `textShadow` for the wordmark. After the final render, look at a dense frame strip of the mp4 for such boxes.
- **Fix audio only:** re-render with `--codec=aac` (seconds), then mux onto the existing video with ffmpeg `-c:v copy`.
- Music: `marketing/sample-K/make_bed.py out.wav <seconds>` makes the original 120 BPM bed (no third-party audio).

## What the owner rejected, in order (do not repeat)
1. K1: "trash": a tiny phone, one call, never said what the product is, flat graphics.
2. K2: "better, but too fast", and the call looked like text chat.
3. K3: slower, a real voice-call screen, but the voice and the stiff lines "look like AI".
4. K4: a natural recorded call: approved ("keep this recording", do not use Sarvam again for this reel).
5. K5: added the value story and the KPIs, shorter, new visuals: approved ("this is good").

## Brief template (fill before building)
- Viewer: who (restaurant, sweet shop, salon, factory, clinic) and the moment (rush, night, festival).
- Pain in their words (one line), and the rupees it costs (example):
- One idea / one number / one product screen (or: which steps of the value story):
- Hook (first 1.5 s, text + sound):
- Where the product is named and defined (by 7 s):
- Scene list with seconds and light/dark; every beat at least 2 to 3 s:
- If there is a call: script (short turns), who speaks, the voice engine and its licence:
- Example data, each labelled उदाहरण:
- Comment prompt and DM follow-up:
- What we must not claim (see below):

## Checklist before shipping
- Hook works muted, first frame readable on a phone.
- The product is named and defined by 7 s.
- One idea per scene. Keyword highlighted. Every beat held long enough to read.
- Product screen shown; owner result shown; the rupees shown as an example.
- If there is a call: it is a real voice (two-party panels, LIVE badge, waveform), the script has short natural turns, the voice licence allows ads, the music ducks under it.
- Every number labelled as an example or sourced. KPI tiles only claim what the app really shows; the rest are labelled examples.
- Munshi says it is an AI; no promise of "never miss a call", no price or discount promised.
- Total length not longer than the previous approved version unless asked.
- Comment prompt is specific; DM follow-up ready (see the captions files).
- Final mp4 checked frame by frame (dense strip) for glitches, and audio levels measured.

## Do not copy
- Their scenes, actors, logos, colours, lines or music. Use our own: green/ink, the म bubble, Hindi copy, our own examples.
- **AI-generated lookalikes of real celebrities or founders** (reel 7 used them). Avoid: it risks a false endorsement and platform action.
- **Regional or state references used as a joke.** Two of the seven reels drew hundreds of abusive comments over a regional reference in a related video. Keep examples neutral.
- Claims we cannot back: testimonials, "100 million calls", compatibility with other apps (a viewer asked Equal whether it works alongside Truecaller; answer it only after testing ours). Also not built yet: a weekly "calls we caught" report, a hang-up count, push reminders, booking, payment links.

## Open questions this study could not answer
Watch time and shares (not public), what the captions' hashtags did for reach, and how K5 performs. The owner's reference call was measured for timing only, not heard or transcribed.

## Munshi format library (vary the format, not just the words)
Do not make a batch with one look. Each reel should use a different format and prove a different offer. Built so far (Remotion, `reels5.tsx`, `reels6.tsx`, `reels13.tsx`):
- **Value story (K5, 77 s):** missed call costs the order, Munshi picks up and talks (recorded call), notes the order live, sorts, tells the owner, WhatsApps the caller, rupee difference, KPI tiles. The template for any "show the whole product" reel.
- **24-hour dial** (24x7: sleep, travel, lunch, family, busy line)
- **Self-sorting inbox** (spam set aside, "Needs you" highlighted, WhatsApp-answered, always-ring VIP)
- **Race for the order** (two shops, progress bars: the missed call loses the order)
- **Call-recording player** with live captions (polite, price from board, no promise, Hindi/English, summary + WhatsApp confirmation). Needs voices with a commercial licence: the free Hindi Piper voices (AI4Bharat/IIT Madras data) are non-commercial only, so do not use them in ads; use the owner's own recording, Sarvam (plan permitting), Google Cloud TTS or Chatterbox (DeepInfra).
- **Photo of the rate list -> board; spoken update; 3-step setup**
- Earlier: end-to-end story (F1), KPIs (F3), bottleneck list (F4), no-misbehaving (F5), number reveal (G3), phone-ring choice (G1), half-the-job action chips (G2), inside-a-call (G4).
Ideas not yet built: owner's day vs Munshi's day split screen, festival rush (many calls at once), "what Munshi never says" strike-through list, a customer-language montage, weekly report card (only after the app builds it), WhatsApp-first query handling.
