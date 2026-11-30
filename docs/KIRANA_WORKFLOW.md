# Munshi for a kirana (grocery) shop: the workflow

Status: Phases 0 to 3 below are built and tested locally; see section 7 for what is not live. Kirana shops ship first. The clinic and other appointment businesses come later (`docs/APPOINTMENT_BUSINESSES.md`).

## 1. Who this is for
A shop owner (or the family member at the counter), often with little schooling, who talks in Hindi or Hinglish, keeps a paper notebook, uses WhatsApp, and is serving a customer when the phone rings. Little time, one hand, mobile data. They will not read a manual and will forget to update anything that takes more than a few seconds.

## 2. The job, in the owner's words
1. "Pick up the phone for me when I am busy."
2. "Write down what they want, and who they are."
3. "Do not tell them a wrong rate or say I have something when I do not."
4. "Tell me what to pack, and let the customer know I got it."

## 3. The workflow, end to end
| Step | What happens | Where the owner touches it |
|---|---|---|
| Set up | Phone number and 6-digit code, name, shop type "Grocery", timing and address, say a few rates, dial the forwarding code | About five minutes; the rates step can be skipped |
| A call comes in | Munshi answers, says it is an AI, takes the order (items, quantity, delivery or pickup, when, address) and a name | Nothing |
| Rate question | Fresh price: said as it is. A few days old: "usually about ₹X, the shop will confirm". Older, or no price: "the shop will tell you", the order is still taken | Nothing |
| Orders screen | Packing list at the top (the same item across orders added up), then one card per order | Tap **Packed**, then **Delivered** |
| Tell the customer | **Tell on WhatsApp** opens the owner's own WhatsApp with the message typed. The owner presses send | One tap and send |
| Keep rates current | One line, spoken or typed: "aata 42, chini 48, kaju katli khatam" | Shop info → the box at the top |

## 4. Design rules for owners who miss updates
- **Start from the common items.** About 30 usual staples (atta, rice, sugar, dals, oil, ghee, masala, biscuits) are put on the board with no price. Nothing to type item by item; the owner only says the prices.
- **One line updates many items.** Plain text matching with Hinglish spellings ("aata" finds "Atta (आटा)"). It is not a model guess: an item that does not match is shown as "Not found" with an **Add as new** button, never silently invented.
- **A missed update fails safe.** Price older than 7 days is not quoted. Stock and availability are trusted for 2 days. Both windows are settings; 0 for the price window turns the soft "usually" off.
- **No price means no quote, but still an order.** Munshi never invents a rate.
- **Stock is a tap or a word.** "Khatam" marks sold out. No counting, no quantities.
- **Nothing blocks.** Every optional step has Skip. Munshi works from day one.
- **No money totals.** The packing list adds up quantities only and shows the board price beside the item. Bills, credit (khata or udhaar) and returns are left out on purpose.
- **Done is one thing.** Delivered is the same as "reviewed", so the order also leaves "Needs you".

## 5. Phases
- **Phase 0 (done).** The 401 on the notifications and live-update calls is fixed (shared sign-in helper, polling instead of a stream) with a test that fails if any screen calls the API without the sign-in token. The shop type is stored.
- **Phase 1 (done).** Graceful staleness; shop type; starter staples; alias matching; the say-it-in-one-line box in onboarding and in Shop info.
- **Phase 2 (done).** Orders as a working list: New → Packed → Delivered, packing list, WhatsApp confirm link, a demo order with items.
- **Phase 3 (later).** Weekly "anything finished?" nudge (needs outgoing messages); supplier reorder list from what callers asked for and was sold out; a repeat-customer shortcut; Munshi sending the confirmation itself.

## 6. Risks and open points
- **The 7-day price window is a trade-off.** Longer means fewer "ask the shop" answers but a higher chance of quoting an old price. It is one setting per shop.
- **Voice price entry depends on the speech-to-text being available** (the mic only shows when it is). Typing always works.
- **Aliases cover common Hinglish spellings,** not every dialect. The "Not found" path is the safety net, and the unmatched words are a list to grow the table from.
- **WhatsApp confirm needs a phone number the caller gave.** Without a number the button is not shown.
- **Test with real owners.** Two or three real kirana owners should try the rates line and the confirm tap before anything else is built.

## 7. What is not live
- The Android APK in the "latest" release still has the old icon and colours; it has not been rebuilt.
- Outgoing WhatsApp from Munshi itself (reminders, nudges) needs a Meta business account, approved templates and customer consent.
- Khata, billing, GST, supplier ordering and inventory counts are intentionally left out.
