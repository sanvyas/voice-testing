/* Munshi site: Ink & Cobalt v2. No libraries, no build step.
   Effects (from the design-ideas library): ink reveal (P03/E01) is the hero; E08 headline masks; E04 dust for the lost order;
   E06 phone flip; E09 ring of shops. Everything has a calm fallback (prefers-reduced-motion, touch). */
(() => {
'use strict';
const CONFIG = {
  CONTACT_URL: '',   // set to a WhatsApp / form link to show the "Talk to us" button
};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => 1 - Math.pow(1 - t, 3);
const inOut = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function whenVisible(el, cb, opts = { threshold: 0.05 }) {
  const io = new IntersectionObserver((es) => es.forEach((e) => cb(e.isIntersecting, e)), opts);
  io.observe(el);
  return io;
}

/* ---------------- language ---------------- */
const T = {
  en: {
    nav_how: 'How it works', nav_listen: 'Hear a call', nav_shops: 'Shops', nav_faq: 'Questions', nav_try: 'Try it',
    hero_l1: 'Busy at the counter?', hero_l2: 'Munshi picks up.',
    hero_sub: 'Missed calls are lost orders. Munshi answers in your caller’s language, notes the order and tells you who to call back.',
    hero_cta1: 'Try Munshi', hero_cta2: 'Hear a real call', hero_fine: 'Early access. Munshi tells every caller it is an AI.',
    hero_ledger: 'Answered. Noted. Done.', hero_hint: 'Move across the card',
    cost_h: 'One missed call can be a whole order.',
    cost_t1: 'Ramesh calls for 10 kg atta and 2 kg sugar.', cost_t2: 'You are billing someone else. Nobody picks up.', cost_t3: 'The order goes to the shop next door.',
    cost_fine: 'An example. Your numbers will differ.', cost_label: 'Order lost. Scroll to watch it go.',
    calc_h: 'What does your counter lose?', calc_l1: 'Calls you miss on a busy day', calc_l2: 'Average order', calc_l3: 'Callers who would have ordered', calc_l4: 'Days open each month',
    calc_lost: 'Orders that go next door', calc_per: 'a month', calc_save: 'If Munshi picks up half of them', calc_note: 'Half is an example, not a promise.',
    calc_cta: 'See how Munshi catches them', calc_fine: 'An estimate from the numbers you set. Munshi can pick up calls only once your phone line is connected.',
    how_h: 'Five steps, one call.',
    s1_t: 'Picks up', s1_p: 'When you cannot, Munshi answers and says it is an AI.',
    s2_t: 'Talks and notes', s2_p: 'A voice conversation in Hindi, Hinglish or English. The order fills in as it is spoken.',
    s3_t: 'Sorts', s3_p: 'Needs you, good to know, not worth it.',
    s4_t: 'Tells you', s4_p: 'One line, the order note and a button to call back.',
    s5_t: 'Messages the caller', s5_p: 'Your address and hours on WhatsApp. Never a price.',
    p_ringing: 'ringing… 0:20', p_answered: 'Munshi (AI) answered', p_order: 'Order, live', p_sorted: 'Today’s calls', p_greet: 'Good evening',
    p_waiting: 'call waiting for you', p_summary: '10 kg atta, 2 kg sugar, tomorrow morning, home delivery.', how_note_owner: 'The owner’s phone', how_note_caller: 'The caller’s phone',
    listen_h: 'Hear a real call.', listen_title: 'Ramesh orders from Sharma Kirana',
    listen_demo: 'Demo recording. Both voices are synthetic.', listen_caller: 'caller', listen_ai: 'AI assistant', listen_script: 'Read the transcript',
    shops_h: 'Built for your kind of counter.', shops_sub: 'Tell Munshi your address, hours and rules once.',
    faq_h: 'Questions shop owners ask.',
    q1: 'Do callers know it is an AI?', a1: 'Yes. Munshi says so at the start of every call.',
    q2: 'Will it quote prices or promise delivery?', a2: 'No. It writes down what the caller wants and sends your address and hours. You decide the price and the promise.',
    q3: 'Which languages does it speak?', a3: 'Hindi, Hinglish and English.',
    q4: 'What do I see after a call?', a4: 'One line on your home screen, the order note and a button to call back. Calls are sorted into needs you, good to know and not worth it.',
    q5: 'Can I use it on my shop’s number today?', a5: 'Not yet for every shop. The app and test calls work now. Connecting your phone line and sending WhatsApp messages is being rolled out with early-access shops.',
    q6: 'What does it cost?', a6: 'We have not published pricing yet.',
    q7: 'What happens to my customers’ data?', a7: 'Read the privacy policy for what is stored and how to export or delete it.',
    end_h: 'Busy? Munshi is here.', end_p: 'Munshi is in early access. Open the app, make a test call from inside it and watch your own call get written down.',
    end_cta: 'Try Munshi', end_cta2: 'Talk to us',
    foot_ai: 'Munshi is an AI assistant and tells every caller so.', foot_status: 'Phone-line connection and WhatsApp messaging are being rolled out with early-access shops.',
    card_writes: 'Munshi writes',
  },
  hi: {
    nav_how: 'कैसे काम करता है', nav_listen: 'call सुनिए', nav_shops: 'दुकानें', nav_faq: 'सवाल', nav_try: 'आज़माइए',
    hero_l1: 'Counter पर busy हैं?', hero_l2: 'मुंशी उठाता है।',
    hero_sub: 'Missed call यानी हाथ से गया order। मुंशी आपके caller की भाषा में बात करता है, order लिख लेता है और बताता है किसे call back करना है।',
    hero_cta1: 'Munshi आज़माइए', hero_cta2: 'एक असली call सुनिए', hero_fine: 'Early access। Munshi हर caller को बताता है कि वह AI है।',
    hero_ledger: 'उठाया। लिखा। हो गया।', hero_hint: 'कार्ड पर उँगली या cursor चलाइए',
    cost_h: 'एक missed call, पूरा order।',
    cost_t1: 'रमेश 10 kg आटा और 2 kg चीनी के लिए call करते हैं।', cost_t2: 'आप किसी और का बिल बना रहे हैं। कोई नहीं उठाता।', cost_t3: 'Order बगल की दुकान चला जाता है।',
    cost_fine: 'एक उदाहरण। आपके आँकड़े अलग होंगे।', cost_label: 'Order गया। Scroll करके देखिए।',
    calc_h: 'आपका counter कितना खोता है?', calc_l1: 'Busy दिन में कितनी calls छूटती हैं', calc_l2: 'औसत order', calc_l3: 'कितने caller order करते', calc_l4: 'महीने में कितने दिन दुकान खुली',
    calc_lost: 'बगल की दुकान गया order', calc_per: 'महीने में', calc_save: 'अगर मुंशी इनमें से आधी उठा ले', calc_note: 'आधा एक उदाहरण है, वादा नहीं।',
    calc_cta: 'देखिए मुंशी कैसे पकड़ता है', calc_fine: 'आपके डाले आँकड़ों से अंदाज़ा। Munshi calls तभी उठा सकता है जब आपकी phone line जुड़ी हो।',
    how_h: 'पाँच कदम, एक call।',
    s1_t: 'उठाता है', s1_p: 'आप न उठा पाएँ, तो मुंशी उठाता है और बताता है कि वह AI है।',
    s2_t: 'बात करता है, लिखता है', s2_p: 'Hindi, Hinglish या English में आवाज़ में बात। जैसे-जैसे caller बोलता है, order भरता जाता है।',
    s3_t: 'छाँटता है', s3_p: 'आपके लिए, जानने लायक, काम की नहीं।',
    s4_t: 'आपको बताता है', s4_p: 'एक line, order note और call back का button।',
    s5_t: 'Caller को message भेजता है', s5_p: 'आपका पता और समय WhatsApp पर। कभी कोई price नहीं।',
    p_ringing: 'बज रहा है… 0:20', p_answered: 'Munshi (AI) ने उठाया', p_order: 'Order, live', p_sorted: 'आज की calls', p_greet: 'शुभ संध्या',
    p_waiting: 'call आपके इंतज़ार में', p_summary: '10 kg आटा, 2 kg चीनी, कल सुबह, घर पर delivery।', how_note_owner: 'मालिक का phone', how_note_caller: 'Caller का phone',
    listen_h: 'एक असली call सुनिए।', listen_title: 'रमेश, शर्मा किराना से order करते हैं',
    listen_demo: 'Demo recording। दोनों आवाज़ें synthetic (बनावटी) हैं।', listen_caller: 'caller', listen_ai: 'AI असिस्टेंट', listen_script: 'Transcript पढ़िए',
    shops_h: 'आपके तरह के counter के लिए।', shops_sub: 'पता, समय और नियम मुंशी को एक बार बताइए।',
    faq_h: 'दुकानदार ये पूछते हैं।',
    q1: 'क्या caller को पता चलता है कि यह AI है?', a1: 'हाँ। हर call की शुरुआत में मुंशी खुद बताता है।',
    q2: 'क्या यह price बताएगा या delivery का वादा करेगा?', a2: 'नहीं। यह सिर्फ़ लिखता है कि caller को क्या चाहिए, और आपका पता और समय भेजता है। Price और वादा आप तय करते हैं।',
    q3: 'कौन सी भाषाएँ बोलता है?', a3: 'Hindi, Hinglish और English।',
    q4: 'Call के बाद मुझे क्या दिखता है?', a4: 'Home screen पर एक line, order note और call back का button। Calls तीन हिस्सों में छँटती हैं: आपके लिए, जानने लायक, काम की नहीं।',
    q5: 'क्या आज मैं इसे अपनी दुकान के number पर चला सकता हूँ?', a5: 'अभी हर दुकान के लिए नहीं। App और test calls अभी चलते हैं। Phone line जोड़ना और WhatsApp message भेजना early-access दुकानों के साथ धीरे-धीरे शुरू हो रहा है।',
    q6: 'इसकी कीमत क्या है?', a6: 'हमने अभी कीमत प्रकाशित नहीं की है।',
    q7: 'मेरे customers के data का क्या होता है?', a7: 'क्या store होता है और उसे कैसे export या delete करें, यह privacy policy में पढ़िए।',
    end_h: 'Busy हैं? मुंशी है ना।', end_p: 'Munshi अभी early access में है। App खोलिए, उसके अंदर से एक test call कीजिए और अपनी ही call को लिखा जाते देखिए।',
    end_cta: 'Munshi आज़माइए', end_cta2: 'हमसे बात कीजिए',
    foot_ai: 'Munshi AI असिस्टेंट है और हर caller को बताता है।', foot_status: 'Phone-line connection और WhatsApp messaging, early-access दुकानों के साथ धीरे-धीरे शुरू हो रहे हैं।',
    card_writes: 'Munshi ने लिखा',
  },
};
const SHOPS = [
  { en: ['Kirana', 'Hands full at the counter.', '10 kg atta, 2 kg sugar, tomorrow morning, home delivery.'], hi: ['किराना', 'काउंटर पर हाथ भरे हैं।', '10 kg आटा, 2 kg चीनी, कल सुबह, घर पर delivery।'] },
  { en: ['Salon', "Hands in a client's hair.", 'Bridal enquiry. Call back after the client.'], hi: ['सैलून', 'क्लाइंट के बालों में हाथ।', 'Bridal enquiry। Client के बाद call back।'] },
  { en: ['Clinic', 'A patient in the chair.', 'Name and problem noted. No medical advice; the doctor will call.'], hi: ['क्लिनिक', 'मरीज़ कुर्सी पर है।', 'नाम और समस्या नोट। कोई medical सलाह नहीं; डॉक्टर call करेंगे।'] },
  { en: ['Garage', 'Under the car.', 'Car model and fault, ready for the estimate call.'], hi: ['गैराज', 'गाड़ी के नीचे।', 'गाड़ी का model और fault, estimate call के लिए तैयार।'] },
  { en: ['Coaching', 'Class in progress.', 'Admission enquiry: which batch, what time.'], hi: ['कोचिंग', 'क्लास चल रही है।', 'Admission enquiry: कौन सा batch, कब।'] },
  { en: ['Sweet shop', 'Festival rush.', 'Box order, quantity, pickup time.'], hi: ['मिठाई की दुकान', 'त्योहार की भीड़।', 'Box order, मात्रा, pickup का समय।'] },
  { en: ['Workshop', 'On the shop floor.', 'Item, quantity, deadline. The owner calls back with the quote.'], hi: ['फ़ैक्टरी', 'फ़्लोर पर।', 'Item, मात्रा, deadline। Quote के साथ मालिक call करेंगे।'] },
  { en: ['Bakery', 'Ovens full, hands in flour.', 'Cake order for Sunday: size, flavour, pickup time.'], hi: ['बेकरी', 'ओवन भरा है, हाथों में आटा।', 'रविवार का cake order: size, flavour, pickup का समय।'] },
  { en: ['Phone repair', 'Mid-repair at the bench.', 'Phone model and fault noted; the owner calls with an estimate.'], hi: ['मोबाइल रिपेयर', 'बेंच पर repair चल रही है।', 'Phone का model और fault नोट; estimate के लिए मालिक call करेंगे।'] },
  { en: ['Pharmacy', 'A queue at the counter.', 'Medicine name noted. No medical advice; the pharmacist will call.'], hi: ['फ़ार्मेसी', 'काउंटर पर लाइन है।', 'दवा का नाम नोट। कोई medical सलाह नहीं; फ़ार्मासिस्ट call करेंगे।'] },
];
let LANG = 'en';
function pickLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'hi' || q === 'en') return q;
  try { const s = localStorage.getItem('munshi-lang'); if (s === 'hi' || s === 'en') return s; } catch (e) { /* storage blocked */ }
  return (navigator.language || '').toLowerCase().startsWith('hi') ? 'hi' : 'en';
}
function setLang(l, persist) {
  LANG = l;
  document.documentElement.lang = l;
  $$('[data-i18n]').forEach((el) => { const v = T[l][el.dataset.i18n]; if (v != null) el.innerHTML = v; });
  renderShops();
  updateCalc(true);
  updatePhoneNote();
  if (persist) { try { localStorage.setItem('munshi-lang', l); } catch (e) { /* ignore */ } }
}
$('#lang').addEventListener('click', () => setLang(LANG === 'en' ? 'hi' : 'en', true));

/* ---------------- E08 headline masks ---------------- */
function initReveal() {
  const els = $$('.rv');
  els.forEach((el, i) => el.style.setProperty('--rd', (i % 3) * 0.12 + 's'));
  // observe the unmasked parent line: a clipped element is reported as not intersecting
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.querySelectorAll('.rv').forEach((r) => r.classList.add('in')); io.unobserve(e.target); } }), { threshold: 0.25 });
  new Set(els.map((el) => el.parentElement)).forEach((p) => io.observe(p));
  setTimeout(() => $$('.hero .rv').forEach((r) => r.classList.add('in')), 2200);   // failsafe: the opening headline is never left hidden
}

/* ---------------- hero: ink reveal (P03 / E01) ---------------- */
function initInk() {
  const arch = $('#arch'), cv = $('#ink');
  if (reduce) { cv.style.display = 'none'; $('#hint').style.display = 'none'; return; }
  const ctx = cv.getContext('2d');
  const night = document.createElement('canvas'), nctx = night.getContext('2d');
  const ink = document.createElement('canvas'), ictx = ink.getContext('2d');
  const SC = 0.5;
  let W, H, dpr, active = false, user = false, last = null, t0 = performance.now(), prev = t0;
  const mkBrush = (rgb) => { const b = document.createElement('canvas'); b.width = b.height = 128; const c = b.getContext('2d'); const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.55, `rgba(${rgb},.85)`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return b; };
  const brush = mkBrush('255,255,255');
  const handset = new Path2D('M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z');

  function drawNight() {   // the top layer: a flat grey "missed call" that the visitor wipes away
    nctx.setTransform(dpr, 0, 0, dpr, 0, 0); nctx.clearRect(0, 0, W, H);
    nctx.fillStyle = '#DEDDD6'; nctx.fillRect(0, 0, W, H);
    nctx.strokeStyle = 'rgba(11,11,15,.09)'; nctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 46) { nctx.beginPath(); nctx.moveTo(x + .5, 0); nctx.lineTo(x + .5, H); nctx.stroke(); }
    for (let y = 0; y <= H; y += 46) { nctx.beginPath(); nctx.moveTo(0, y + .5); nctx.lineTo(W, y + .5); nctx.stroke(); }
    nctx.save(); nctx.translate(W / 2, H * 0.34);
    nctx.strokeStyle = 'rgba(11,11,15,.28)'; nctx.lineWidth = 1.5; nctx.beginPath(); nctx.arc(0, 0, 78, 0, 6.28); nctx.stroke();
    nctx.fillStyle = '#0B0B0F'; nctx.beginPath(); nctx.arc(0, 0, 54, 0, 6.28); nctx.fill();
    nctx.rotate(Math.PI * 0.75); nctx.scale(2.6, 2.6); nctx.translate(-12, -12); nctx.fillStyle = '#F3F2ED'; nctx.fill(handset); nctx.restore();
    nctx.textAlign = 'center';
    nctx.fillStyle = '#0B0B0F'; nctx.font = `700 ${Math.round(W * 0.2)}px Anek, sans-serif`; nctx.fillText('7:42', W / 2, H * 0.69);
    nctx.fillStyle = '#5E5F69'; nctx.font = `600 ${Math.round(W * 0.04)}px Anek, sans-serif`; nctx.fillText('Missed call', W / 2, H * 0.755);
    nctx.fillStyle = '#0B0B0F'; nctx.font = `500 ${Math.round(W * 0.06)}px Anek, sans-serif`; nctx.fillText('Ramesh Kumar', W / 2, H * 0.83);
  }
  function size() {
    W = arch.clientWidth; H = arch.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; night.width = W * dpr; night.height = H * dpr;
    ink.width = Math.ceil(W * SC); ink.height = Math.ceil(H * SC);
    drawNight();
  }
  function stamp(x, y, r) {
    ictx.drawImage(brush, (x - r) * SC, (y - r) * SC, r * 2 * SC, r * 2 * SC);
  }
  function move(x, y) {
    if (last) {
      const dx = x - last.x, dy = y - last.y, d = Math.hypot(dx, dy), r = clamp(34 + d * 1.1, 34, 96), n = Math.max(1, Math.ceil(d / (r * 0.3)));
      for (let i = 1; i <= n; i++) { const k = i / n, w = Math.sin((x + y) * 0.05 + i) * 5; stamp(lerp(last.x, x, k) + w, lerp(last.y, y, k) - w, r * (0.9 + 0.2 * Math.sin(i * 1.7))); }
    } else stamp(x, y, 40);
    last = { x, y };
  }
  function rel(e) { const b = arch.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top, b]; }
  arch.addEventListener('pointermove', (e) => { const [x, y] = rel(e); user = true; move(x, y); $('#hint').style.opacity = 0; });
  arch.addEventListener('pointerdown', (e) => { const [x, y] = rel(e); user = true; last = null; move(x, y); });
  arch.addEventListener('pointerleave', () => { last = null; });
  arch.addEventListener('pointercancel', () => { last = null; });

  function frame(now) {
    if (!active) { prev = now; return requestAnimationFrame(frame); }
    const dt = Math.min(64, now - prev); prev = now;
    ictx.globalCompositeOperation = 'destination-out'; ictx.fillStyle = `rgba(0,0,0,${1 - Math.pow(0.9965, dt / 16.7)})`; ictx.fillRect(0, 0, ink.width, ink.height);
    ictx.globalCompositeOperation = 'source-over';
    if (!user) {   // a scripted sweep teaches the gesture, then the visitor takes over
      const k = (now - t0 - 900) / 3400;
      if (k > 0 && k < 1) move(W * (0.5 + 0.3 * Math.sin(k * 6.28 * 1.1 + 0.6)), H * (0.28 + 0.5 * k + 0.1 * Math.sin(k * 6.28 * 2)));
      else if (k >= 1) last = null;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
    ctx.drawImage(night, 0, 0, W, H);
    ctx.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 3; k++) ctx.drawImage(ink, 0, 0, W, H);   // three passes: the erase turns solid, the edge stays soft
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(frame);
  }
  whenVisible(arch, (v) => { active = v; });
  addEventListener('resize', size);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { size(); t0 = performance.now(); requestAnimationFrame(frame); });
}

/* ---------------- cost: the lost order turns to dust (E04) ---------------- */
function initDust() {
  const cv = $('#dust'), ctx = cv.getContext('2d');
  let W, H, dpr, P = [], vis = false, t0 = 0, mx = -999, my = -999;
  const staticMode = reduce;
  function build() {
    dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
    const off = document.createElement('canvas'); off.width = W; off.height = H; const o = off.getContext('2d');
    let fs = H * 0.95; o.font = `700 ${fs}px Anek, sans-serif`; const tw = o.measureText('₹650').width; if (tw > W * 0.92) { fs *= (W * 0.92) / tw; o.font = `700 ${fs}px Anek, sans-serif`; }
    o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#fff'; o.fillText('₹650', W / 2, H * 0.54);
    const d = o.getImageData(0, 0, W, H).data, step = W < 520 ? 5 : 4; P = [];
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
      if (d[(y * W + x) * 4 + 3] > 140) {
        const a = rnd() * 6.28, r = 40 + rnd() * 380;
        P.push({ hx: x, hy: y, sx: rnd() * W, sy: rnd() * H, ex: Math.cos(a - 0.5) * r + 160 + rnd() * 280, ey: Math.sin(a - 0.5) * r * 0.6 - 120 - rnd() * 160, s: 1.6 + rnd() * 2.2, ph: rnd() * 6.28, c: `hsl(0,0%,${72 + rnd() * 24}%)` });
      }
    }
  }
  function progress() { const b = cv.getBoundingClientRect(); return clamp((innerHeight * 0.3 - (b.top + b.height / 2)) / (innerHeight * 0.3), 0, 1); }   // formed in the reading position, dissolves as you scroll on
  function draw(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const p = staticMode ? 0 : inOut(progress()), form = staticMode ? 1 : ease(clamp((now - t0) / 1800, 0, 1));
    for (const q of P) {
      const wob = Math.sin(now / 700 + q.ph) * 1.2 * (0.3 + p * 3);
      let x = lerp(lerp(q.sx, q.hx, form), q.hx + q.ex, p) + wob, y = lerp(lerp(q.sy, q.hy, form), q.hy + q.ey, p) + Math.cos(now / 800 + q.ph) * 1.2 * (0.3 + p * 3);
      const dx = x - mx, dy = y - my, dd = Math.hypot(dx, dy);
      if (dd < 80) { const f = (80 - dd) / 80; x += (dx / (dd || 1)) * f * 38; y += (dy / (dd || 1)) * f * 38; }
      ctx.globalAlpha = (1 - p * 0.92) * (0.35 + 0.65 * form);
      ctx.fillStyle = q.c; ctx.fillRect(x, y, q.s, q.s);
    }
    ctx.globalAlpha = 1;
  }
  function loop(now) { if (vis) draw(now); requestAnimationFrame(loop); }
  cv.addEventListener('pointermove', (e) => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; });
  cv.addEventListener('pointerleave', () => { mx = my = -999; });
  whenVisible(cv, (v) => { vis = v; if (v && !t0) t0 = performance.now(); });
  addEventListener('resize', build);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { build(); if (staticMode) draw(0); else requestAnimationFrame(loop); });
}

/* ---------------- how it works: scroll-linked phone (E06) ---------------- */
function updatePhoneNote() { const n = $('#phoneNote'), h = $('#how'); if (n && h) n.textContent = T[LANG][h.dataset.active === '5' ? 'how_note_caller' : 'how_note_owner']; }
function initHow() {
  const how = $('#how');
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { how.dataset.active = e.target.dataset.step; updatePhoneNote(); } }), { rootMargin: innerWidth < 900 ? '-64% 0px -26% 0px' : '-45% 0px -45% 0px' });
  $$('.step').forEach((s) => io.observe(s));
}

/* ---------------- listen: the recorded call ---------------- */
function initListen(data) {
  const audio = new Audio('audio/call.mp3'); audio.preload = 'metadata';
  let blobTried = false;   // if the host refuses the media URL, fetch the file and play it from a blob
  audio.addEventListener('error', () => {
    if (blobTried) return; blobTried = true;
    fetch('audio/call.mp3').then((r) => r.blob()).then((b) => { audio.src = URL.createObjectURL(b); }).catch(() => { /* leave the player silent */ });
  });
  const play = $('#play'), seek = $('#seek'), cap = $('#pcap'), ptime = $('#ptime');
  const parties = { caller: $('#pCaller'), ai: $('#pAi') };
  const FPS = 30, turns = data.turns, DUR = data.total;
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  ptime.textContent = `0:00 / ${fmt(DUR)}`;
  const tr = $('#transcript');
  turns.forEach((t, i) => { const li = document.createElement('li'); li.className = t.who; li.innerHTML = `<button type="button"><b>${t.who === 'ai' ? 'Munshi' : 'Ramesh'}</b><span>${t.text}</span></button>`; li.firstChild.addEventListener('click', () => { audio.currentTime = Math.max(0, t.start - 0.1); audio.play(); }); tr.appendChild(li); });
  const bars = (party, env, on, t) => {
    const cv = $('canvas', party), c = cv.getContext('2d'), w = cv.width, h = cv.height, n = 44, bw = w / n;
    c.clearRect(0, 0, w, h);
    const lvl = on ? (env[Math.round(t * FPS)] || 0) : 0;
    for (let i = 0; i < n; i++) {
      const amp = on ? 0.14 + 0.86 * lvl * Math.abs(Math.sin(t * 9 + i * 0.7) * Math.cos(t * 4.3 + i * 1.3)) : 0.06;
      const bh = Math.max(3, amp * h * 0.95);
      c.fillStyle = on ? (party.classList.contains('ai') ? '#CCFF3D' : '#FFFFFF') : 'rgba(255,255,255,.22)';
      c.beginPath(); c.roundRect ? c.roundRect(i * bw + 2, (h - bh) / 2, bw - 5, bh, 3) : c.rect(i * bw + 2, (h - bh) / 2, bw - 5, bh); c.fill();
    }
  };
  let lastTurn = -2;
  function render() {
    const t = audio.currentTime || 0;
    const idx = turns.findIndex((x) => t >= x.start - 0.05 && t < x.end + 0.15);
    const speaking = idx >= 0 ? turns[idx] : null;
    parties.caller.classList.toggle('on', !!speaking && speaking.who === 'caller');
    parties.ai.classList.toggle('on', !!speaking && speaking.who === 'ai');
    bars(parties.caller, data.env_caller, !!speaking && speaking.who === 'caller', t);
    bars(parties.ai, data.env_ai, !!speaking && speaking.who === 'ai', t);
    const showIdx = idx >= 0 ? idx : Math.max(0, turns.findLastIndex((x) => t >= x.start));
    const cur = turns[showIdx];
    if (cur && (t > 0.05 || audio.paused === false)) {
      const words = cur.text.split(' ');
      const p = clamp((t - cur.start) / (cur.end - cur.start), 0, 1), wl = words.map((w) => w.length + 1.5), tot = wl.reduce((a, b) => a + b, 0);
      let acc = 0, now = 0; for (let k = 0; k < words.length; k++) { acc += wl[k]; if (p * tot >= acc) now = k + 1; }
      if (showIdx !== lastTurn || true) cap.innerHTML = words.map((w, k) => `<span class="w ${p >= 1 || k < now ? 'd' : k === now ? 'n' : ''}">${w}</span>`).join(' ');
      lastTurn = showIdx;
    } else if (t <= 0.05) cap.textContent = '…';
    seek.value = Math.round((t / DUR) * 1000); ptime.textContent = `${fmt(t)} / ${fmt(DUR)}`;
  }
  let raf = 0; const tick = () => { render(); raf = requestAnimationFrame(tick); };
  const setPlaying = (p) => { play.setAttribute('aria-pressed', p); play.setAttribute('aria-label', p ? 'Pause the call' : 'Play the call'); };
  play.addEventListener('click', () => { if (audio.paused) { if (audio.currentTime >= DUR - 0.2) audio.currentTime = 0; audio.play(); } else audio.pause(); });
  audio.addEventListener('play', () => { setPlaying(true); cancelAnimationFrame(raf); tick(); });
  audio.addEventListener('pause', () => { setPlaying(false); cancelAnimationFrame(raf); render(); });
  audio.addEventListener('ended', () => { setPlaying(false); cancelAnimationFrame(raf); render(); });
  seek.addEventListener('input', () => { audio.currentTime = (seek.value / 1000) * DUR; render(); });
  render();
}

/* ---------------- shops: every trade at a glance ---------------- */
let renderShops = () => {};
function initShops() {
  const grid = $('#shopGrid');
  renderShops = () => {
    grid.innerHTML = SHOPS.map((s) => { const [t, m, w] = s[LANG]; return `<article class="rc"><h3>${t}</h3><p class="moment">${m}</p><p class="writes"><small>${T[LANG].card_writes}</small>${w}</p></article>`; }).join('');
  };
  renderShops();
}

/* ---------------- calculator: the visitor's own numbers, an estimate and never a promise ---------------- */
let updateCalc = () => {};
function initCalc() {
  const ids = ['i1', 'i2', 'i3', 'i4'], el = ids.map((i) => $('#' + i));
  const fmtINR = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const shown = { loss: 0, save: 0 }; let raf = 0;
  const tween = (key, node, to) => {
    const from = shown[key]; const t0 = performance.now();
    if (reduce) { shown[key] = to; node.textContent = fmtINR(to); return; }
    const step = (now) => { const k = clamp((now - t0) / 450, 0, 1); shown[key] = lerp(from, to, ease(k)); node.textContent = fmtINR(shown[key]); if (k < 1) raf = requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  updateCalc = (instant) => {
    const [calls, avg, pct, days] = el.map((e) => +e.value);
    el.forEach((e) => e.style.setProperty('--pct', ((e.value - e.min) / (e.max - e.min)) * 100 + '%'));
    $('#o1').textContent = calls; $('#o2').textContent = fmtINR(avg); $('#o3').textContent = pct + '%'; $('#o4').textContent = days;
    const loss = calls * (pct / 100) * avg * days;
    if (instant) { shown.loss = loss; shown.save = loss / 2; $('#loss').textContent = fmtINR(loss); $('#save').textContent = fmtINR(loss / 2); return; }
    cancelAnimationFrame(raf); tween('loss', $('#loss'), loss); tween('save', $('#save'), loss / 2);
  };
  el.forEach((e) => e.addEventListener('input', () => updateCalc(false)));
  updateCalc(true);
}

/* ---------------- small things that make it feel finished ---------------- */
function initProgress() {
  const bar = $('#progress'); if (!bar) return;
  let tick = false;
  const set = () => { tick = false; const h = document.documentElement; const max = h.scrollHeight - innerHeight; bar.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max, 0, 1) : 0})`; };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(set); } }, { passive: true }); set();
}
function initDock() {
  const dock = $('#dock'), hero = $('#hero'), end = $('#closing'), calc = $('#calc'); if (!dock) return;
  let heroOut = false, endIn = false, calcIn = false;
  const upd = () => dock.classList.toggle('on', heroOut && !endIn && !calcIn);
  if (calc) new IntersectionObserver((es) => { calcIn = es[0].isIntersecting; upd(); }, { threshold: 0.1 }).observe(calc);
  new IntersectionObserver((es) => { heroOut = !es[0].isIntersecting; upd(); }, { threshold: 0.15 }).observe(hero);
  new IntersectionObserver((es) => { endIn = es[0].isIntersecting; upd(); }, { threshold: 0.2 }).observe(end);
}
function initSpot() {
  if (coarse) return;
  $$('.player').forEach((el) => el.addEventListener('pointermove', (e) => { const b = el.getBoundingClientRect(); el.style.setProperty('--mx', e.clientX - b.left + 'px'); el.style.setProperty('--my', e.clientY - b.top + 'px'); }, { passive: true }));
}

/* ---------------- boot ---------------- */
function boot() {
  setLang(pickLang(), false);
  if (CONFIG.CONTACT_URL) { const c = $('#cta-contact'); c.href = CONFIG.CONTACT_URL; c.hidden = false; }
  initShops(); initCalc(); setLang(LANG, false);
  initReveal(); initHow(); initProgress(); initDock(); initSpot();
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { initInk(); initDust(); });
  fetch('data/call.json').then((r) => r.json()).then(initListen).catch(() => { $('#listen').hidden = true; });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
