# Munshi for appointment businesses (starting with a dental clinic)

Status: design for review. Nothing here is built yet. The picture is `docs/munshi-clinic-map.png` (source `docs/clinic-map.html`).

## 1. What the reel is, read honestly
SkillTree's reel "Every AI Agent A Dental Clinic Needs" (Instagram, 51 s) is a lead magnet: the call to action is "Comment MAP", and 12 of the 12 sample comments say just "Map". I read the caption, 12 sample comments and frames across the video. I did not transcribe the audio. The "58 agents" and the dashboard numbers (64 calls answered, 96% chairs filled) are labelled "illustrative", so they are not evidence of results.

What is worth keeping is the structure:
1. It starts from what the clinic already runs on.
2. Jobs are grouped into departments (front desk, recalls, no-shows, treatment plans, claims, reviews, clinic ops), one job per agent.
3. Every agent reads one shared knowledge base (price list, policies, FAQs).
4. Anything that reaches a patient waits for the owner's yes ("treatment plans wait for the dentist").
5. The owner gets one page each morning: who is booked, who is overdue, what was missed.
6. Each job has a written workflow.

## 2. Why we do not copy the reel
- Its top row is Google Calendar, Gmail, Stripe and Drive. Our owners keep a paper register and use WhatsApp, and some use Practo. Plugging in tools they do not have cannot be step one. Munshi should quietly become the place the work lives.
- Dentist is one case of a pattern. We already have two families: **order shops** (kirana, sweets, bakery, pharmacy), which Munshi covers, and **appointment businesses** (clinic, salon, coaching, garage, phone repair), which need a front desk, follow-ups and reminders. Build one appointment flow and let a template per kind fill it in. Do not build a dentist-only product.

## 3. The five questions (premium-design-process)
1. **Who and when?** A clinic owner or the receptionist, with a patient in the chair and the phone ringing. Hindi first, one hand, mobile data.
2. **Problem and promise.** Missed calls are lost patients, and a paper diary does not remind anyone. Promise: Munshi answers, writes down what the patient needs and when they can come, and tells you what needs your yes. One action: confirm.
3. **Mode.** Operate (an app people use between patients). Clarity and speed beat decoration.
4. **Context.** Cheap Android phone, flaky data, low confidence with apps, and no time for set-up.
5. **What we must not claim.** Munshi does not promise a slot, a price or a treatment. It gives no medical advice. Outgoing WhatsApp is not live on a real Meta account yet. Health details are sensitive personal data under India's data protection law (DPDP).

## 4. Munshi today against the clinic map
| Clinic job | Munshi today | Gap |
|---|---|---|
| Call answerer, after-hours line | Live. Says it is an AI, notes the call | none |
| New patient intake | Name and need are noted per call | no clinic-specific questions |
| Booking | An "appointment" call becomes Needs you; the prompt forbids promising | no appointment record, no confirm step |
| Knowledge base (fees, FAQs) | Live: Shop info with freshness and "callers asked" | none for priced items in board mode: a price older than the window is already said as "usually about ₹X, the shop will confirm" (7 days, adjustable) and older than that it is not quoted. Fees written as plain facts (not board items) are not covered yet |
| Waits for the owner | Live: Needs you tab, replies are suggestions | |
| Morning page | A small "Today" strip | not a page, no appointments in it |
| Reminders, recalls, no-shows, quotes, reviews | Not built | needs outgoing messages |
| Stock | Not built | |
| Kind of business | The "What do you do?" chip only writes one sentence of text | the kind is not stored and changes nothing |

The corpus already has a "Smile Dental Clinic" pack (27 clinic conversations, 339 in total), so the call wording can be tested.

## 5. Designing for owners who do not update things
These rules come before any feature.
- **Booking is a request plus one tap.** Munshi never writes into a diary the owner will not keep current. The caller gives a preferred day and time; it lands in Needs you as "Ravi, tooth pain, Thursday evening"; the owner taps Confirm, Change or Decline. Confirming opens the owner's own WhatsApp (or phone) with the message already typed, so it works without any WhatsApp approval from Meta.
- **A missed update must fail safe.** (The board already does this for priced items; see `docs/KIRANA_WORKFLOW.md`. Clinic fees would reuse it.) A fee that was not confirmed in the last 30 days is said as "usually about ₹X, the doctor will confirm", never as a firm figure. Timings and holiday closures are asked about, not assumed.
- **One question a day, never a form.** On the morning page: "Still ₹800 for a scaling? Yes / Change." Skipping costs nothing; the answer only affects how firmly Munshi states the fact.
- **Learn from callers instead of asking owners to type.** If three people ask about whitening and there is no entry, it shows up as "Callers asked about whitening. Add the price?" (this list already exists).
- **Stock is a tap, not a count.** One button, "Finished", on items patients or the doctor name. No quantities.
- **Nothing blocks.** Every optional step can be skipped, and Munshi works from day one with the pre-filled template.

## 6. Onboarding for an uneducated, non-technical owner
Required: three things, under five minutes.
1. **Phone number and the 6-digit code** (exists).
2. **"What do you do?" Pick Dentist / Clinic.** This now matters: the kind loads a pre-filled template (typical treatments, common questions, the "no medical advice, doctor will call" rule, urgent-call rules, sensible opening hours). One screen asks only the doctor's name and the clinic name, then shows "Here is what Munshi will say. Correct?" with one tap.
3. **Dial the code** so missed calls reach Munshi (exists). Munshi does nothing until this is done, so it stays the first thing on the home screen.

Everything else arrives later, one card at a time on the home screen, each skippable:
- Fees: photograph the fee board or say them aloud (exists).
- "Tell me your clinic days": a tap per day, defaults to the template.
- Phone-book import so regular patients are recognised (exists).

## 7. The appointment flow in detail (Phase 1)
States: **requested → confirmed / changed / declined → done / no-show**.
- Munshi asks the caller four things in plain words: name, what the problem is, preferred day and time, and a callback number. It then says "I have noted this. The clinic will confirm."
- Urgent signals (severe pain, swelling, bleeding after treatment) mark the call urgent, put it at the top, and trigger an owner alert. Munshi gives no medical advice and suggests that the patient can go to the nearest hospital if it is an emergency.
- The request sits in a new **Appointments** list reached from the home strip. The owner sees today and the next 7 days. One tap sets Confirmed and opens WhatsApp with "Namaste Ravi, your appointment is Thursday 6 pm."
- **Data kept:** name, phone, reason (a short note, not a record), preferred time, status. No diagnosis or images. Existing retention, export and delete rules apply.

Technical sketch: an `appointments` table (business_id, call_id, name, phone, reason, preferred_text, scheduled_at, status, urgent, created_at); endpoints to list and update; a `kind` field on the business that selects the template; the summary prompt returns an `appointment` block next to `order`. The orders endpoint added in the last release is the pattern to copy.

## 8. Phases
**Phase 0 (small, do first).** Fix the 401 on `/events` and `/push/key` so new calls and the morning notification arrive on their own (found during the app review; still open). Store the business `kind`.
**Phase 1 (no outgoing messages needed).**
1. Kind templates for clinic and salon (services, FAQs, rules, urgent keywords).
2. Appointment requests with one-tap confirm via the owner's own WhatsApp.
3. The morning page with the one question of the day.
4. Fail-safe wording for unconfirmed fees.
5. "Finished" tap for stock.
**Phase 2 (needs Munshi to send WhatsApp itself).** Needs the Meta business account, approved message templates and patients' consent: day-before reminders, no-show follow-up, waitlist offer, six-month recall, quote follow-up after the doctor's yes.
**Phase 3.** Review asks, weekly stock nudge, insurance papers, calendar or Practo links if a clinic wants them.

## 9. Risks and open points
- Outgoing WhatsApp (Phase 2) depends on Meta approval and opt-in; until then reminders would be the owner tapping a button.
- Health information is sensitive: keep the minimum, say so in the privacy policy, and review it with a lawyer before clinics go live.
- Munshi must never present itself as medical advice. The "safety" test conversations in the corpus (13) should be extended for dental urgency before launch.
- The dentist's day is short and noisy. Test the flow with two or three real clinics before building Phase 2.

## 10. What we need from you
1. Confirm the order: appointment businesses first, clinics first among them.
2. Two or three clinic or salon owners (or their receptionists) who will look at the Phase 1 screens and say what is missing. The real list of calls they get matters more than the reel.
