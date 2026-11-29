# App and product UI (Operate mode): the logic, with the Munshi owner app as the worked example

Operate mode: the person is trying to finish a task, often tired, busy or one-handed. Clarity, speed and consistency beat expression. Brand lives in precise details, not in effects. Everything here is a way of thinking; adapt it, do not copy the screens.

## 1. Audit before you change anything
1. **Run the real app** (a local dev server with a demo account is best; the live site otherwise). Click every route and every link. Screenshot at 390px, in each language and in light and dark.
2. **Write the user's three jobs** (for a shop owner: call this person back, see what was ordered, keep the shop details true) and count the taps each takes. Anything common that takes more than two taps, or hides behind a gesture, is a finding.
3. **Look for the blocking step:** what must happen before the product works at all? If it is buried, it is the first thing to fix.
4. **Treat the audit as a bug hunt too.** Clicking through everything found: an Orders screen that was always empty (the home screen counted orders but the list called an endpoint that ignored its filters and read the wrong key), a "call back" action missing for numbers that start with "+", onboarding chips clipped by a flex rule, redundant labels ("Reply needed: reply"), and text colours that were unreadable in dark mode. Fix functional bugs in the same pass and add a test for each.

## 2. Principles that produced the Munshi changes
- **Put the blocking step first and make it a card, not a chip.** A tiny "setup pending" chip became a full-width card with progress and one button ("Last step: dial one code").
- **The common job is one visible tap.** A phone-icon button on every row replaced a hidden long-press. Keep the gesture as a shortcut, never the only path.
- **Numbers link to the list they count, and the list must match.** The "Today Munshi handled 3 calls, 2 orders" strip is a button to Orders. Add a test that the count and the list agree.
- **One bulk action beats seven identical buttons.** "All still right" on the out-of-date group, with a compact check icon per row for exceptions.
- **Empty states teach the next step.** No calls yet gets a "Try Munshi now" button; "nothing pending" offers "See all calls".
- **Say what will happen before an unfamiliar flow.** The test-call screen now shows three plain steps (tap, speak like a customer, see what you would get).
- **Settings: group by purpose, show choices.** "Your shop / App / Account"; language and theme are visible segmented choices, not rows that cycle when tapped.
- **Plain, first-language words.** Hindi first, English one tap away; labels name the action; no jargon. Value in one line on the sign-in screen.
- **Be honest in controls.** A payment button is secondary while payments are not live; a warning says why.
- **Do not hide the status twice.** When the setup card shows status, drop the redundant chip.

## 3. Visual system for an app
- One type family, self-hosted and precached by the service worker (offline and slow data matter). For Hindi and English use a family whose scripts are drawn together.
- Tokens, not literals: brand, on-brand text, a dark panel and its text, lime or accent only on dark panels, a functional warm colour for "needs you", red for errors. Keep a separate token for text on brand fills, because brand colours that work in light mode (white text) fail in dark mode (needs dark text).
- Define dark mode explicitly and screenshot it; a token that flips to light (like the ink colour) can silently make white-on-"dark" panels unreadable.
- Touch targets 44px or more; primary controls in the thumb zone; a visible focus ring; reduced-motion respected; selection colour themed.
- Keep effects off the app: no WebGL, no heavy shadows or blur on cheap phones.

## 4. PWA and store details to remember when you change fonts or brand
- Content-Security-Policy must allow the font source (`font-src 'self'` for self-hosted fonts).
- Bump the service-worker cache name and add new assets to the precache, or users keep the old look.
- Update `theme-color` (light and dark), `manifest.json` colours and the icons (the maskable icon needs a safe zone).
- An Android trusted-web-activity APK keeps its own icon and colours: rebuild and re-release it to pick up a rebrand.

## 5. Verification loop
Render, screenshot, fix in batches, re-render. Run the full test suite and note failures that already existed (check by stashing your changes). Compare before and after contact sheets side by side. Say what was not verified (live deploy, real devices, real telephony).
