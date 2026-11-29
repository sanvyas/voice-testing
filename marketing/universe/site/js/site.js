/* Munshi site: Midnight & Marigold. No libraries, no build step.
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
    nav_how: 'How it works', nav_listen: 'Hear a call', nav_shops: 'Shops', nav_try: 'Try it',
    hero_eyebrow: 'AI call assistant for shops · early access', hero_l1: 'The phone rang.', hero_l2: '<em>Munshi</em> wrote it down.',
    hero_sub: "When you can't pick up, Munshi does. It talks to your caller in their language, notes the order, and sorts the calls that matter from the ones that don't.",
    hero_cta1: 'Try Munshi', hero_cta2: 'Hear a real call', hero_fine: 'Munshi tells every caller that it is an AI.',
    hero_ledger: 'Answered. Written. Done.', hero_hint: 'Move across the window',
    cost_eyebrow: 'The cost of a missed call', cost_h: 'One missed call can be a <em>whole order</em>.',
    cost_t1: 'Ramesh calls for 10 kg atta and 2 kg sugar.', cost_t2: 'You are billing someone else. Nobody picks up.', cost_t3: 'The order is at the shop next door.',
    cost_fine: 'Example. Your numbers will differ.', cost_label: 'order value lost · scroll to watch it go',
    how_eyebrow: 'Five steps. One call.', how_h: 'Munshi is the scribe <em>at the centre</em> of every call.',
    s1_t: 'Picks up', s1_p: 'If nobody answers, Munshi does, and tells the caller it is an AI.',
    s2_t: 'Talks and notes', s2_p: 'A real voice conversation in Hindi, Hinglish or English. The order fills in as it is spoken.',
    s3_t: 'Sorts', s3_p: 'Needs you, Good to know, Not worth it. Sales calls are set aside.',
    s4_t: 'Tells you', s4_p: 'One line, the order note, and one tap to call back.',
    s5_t: 'Messages the caller', s5_p: 'A WhatsApp message with your address and hours. Never a price.',
    p_ringing: 'ringing… 0:20', p_answered: 'Munshi (AI) answered', p_order: 'Order, live', p_sorted: "Today's calls", p_greet: 'Good evening',
    p_waiting: 'call waiting for you', p_summary: '10 kg atta, 2 kg sugar, tomorrow morning, home delivery.', how_note_owner: "The owner's phone", how_note_caller: "The caller's phone",
    listen_eyebrow: 'Hear it', listen_h: 'A real call, <em>start to finish</em>.', listen_title: 'Ramesh orders from Sharma Kirana',
    listen_demo: 'Demo recording. Both voices are synthetic.', listen_caller: 'caller', listen_ai: 'AI assistant', listen_script: 'Read the transcript',
    shops_eyebrow: 'Every kind of counter', shops_h: 'Built for <em>your</em> shop.',
    shops_sub: "Tell Munshi your address, hours and rules once. It writes down what each caller needs and never promises what you haven't.", shops_hint: 'Drag or swipe',
    num_eyebrow: 'On your home screen', num_h: 'The day, <em>at a glance</em>.',
    k1: 'Needs you', k1s: 'calls waiting for your reply', k2: 'Answered this week', k2s: 'by Munshi, while you were busy', k3: 'Not worth your time', k3s: 'set aside for you', k4: 'in orders noted', k4s: 'example figure',
    num_fine: 'Example numbers. The first three are counts the app shows today; the app does not total order value yet.',
    end_h: 'Busy? <em>Munshi</em> is here.', end_p: 'Munshi is in early access. Open the app, make a test call from inside it, and watch your own call get written down.',
    end_cta: 'Open the app', end_cta2: 'Talk to us',
    foot_ai: 'Munshi is an AI assistant and tells every caller so.', foot_status: 'Phone-line connection and WhatsApp messaging are being rolled out with early-access shops.',
    card_writes: 'Munshi writes',
  },
  hi: {
    nav_how: 'कैसे काम करता है', nav_listen: 'call सुनिए', nav_shops: 'दुकानें', nav_try: 'आज़माइए',
    hero_eyebrow: 'दुकानों के लिए AI call असिस्टेंट · early access', hero_l1: 'फ़ोन बजा।', hero_l2: '<em>मुंशी</em> ने लिख लिया।',
    hero_sub: 'आप न उठा पाएँ, तो Munshi उठाता है। आपके caller से उनकी भाषा में बात करता है, order लिख लेता है, और ज़रूरी calls को बेकार calls से अलग कर देता है।',
    hero_cta1: 'Munshi आज़माइए', hero_cta2: 'एक असली call सुनिए', hero_fine: 'Munshi हर caller को बताता है कि वह AI है।',
    hero_ledger: 'उठाया। लिखा। हो गया।', hero_hint: 'खिड़की पर उँगली या cursor चलाइए',
    cost_eyebrow: 'Missed call की कीमत', cost_h: 'एक missed call, <em>पूरा order</em> गया।',
    cost_t1: 'रमेश 10 kg आटा और 2 kg चीनी के लिए call करते हैं।', cost_t2: 'आप किसी और का बिल बना रहे हैं। कोई नहीं उठाता।', cost_t3: 'Order बगल की दुकान पर चला जाता है।',
    cost_fine: 'उदाहरण। आपके आँकड़े अलग होंगे।', cost_label: 'खोया हुआ order · scroll करके देखिए',
    how_eyebrow: 'पाँच कदम। एक call।', how_h: 'हर call के <em>केंद्र में</em> Munshi, आपका मुंशी।',
    s1_t: 'उठाता है', s1_p: 'कोई न उठाए, तो Munshi उठाता है और caller को बता देता है कि वह AI है।',
    s2_t: 'बात करता है, लिखता है', s2_p: 'Hindi, Hinglish या English में आवाज़ में बात। जैसे-जैसे caller बोलता है, order भरता जाता है।',
    s3_t: 'छाँटता है', s3_p: 'Needs you, Good to know, Not worth it। सेल्स calls अलग रख दी जाती हैं।',
    s4_t: 'आपको बताता है', s4_p: 'एक line, order note, और एक tap में call back।',
    s5_t: 'Caller को message भेजता है', s5_p: 'आपका पता और समय WhatsApp पर। कभी कोई price नहीं।',
    p_ringing: 'बज रहा है… 0:20', p_answered: 'Munshi (AI) ने उठाया', p_order: 'Order, live', p_sorted: 'आज की calls', p_greet: 'शुभ संध्या',
    p_waiting: 'call आपके इंतज़ार में', p_summary: '10 kg आटा, 2 kg चीनी, कल सुबह, घर पर delivery।', how_note_owner: 'मालिक का phone', how_note_caller: 'Caller का phone',
    listen_eyebrow: 'सुनिए', listen_h: 'एक पूरी call, <em>शुरू से आख़िर</em>।', listen_title: 'रमेश, शर्मा किराना से order करते हैं',
    listen_demo: 'Demo recording। दोनों आवाज़ें synthetic (बनावटी) हैं।', listen_caller: 'caller', listen_ai: 'AI असिस्टेंट', listen_script: 'Transcript पढ़िए',
    shops_eyebrow: 'हर तरह का counter', shops_h: '<em>आपकी</em> दुकान के लिए।',
    shops_sub: 'पता, समय और नियम Munshi को एक बार बताइए। वह हर caller की ज़रूरत लिख लेता है, और वह वादा नहीं करता जो आपने नहीं किया।', shops_hint: 'drag या swipe कीजिए',
    num_eyebrow: 'आपकी home screen पर', num_h: 'पूरा दिन, <em>एक नज़र में</em>।',
    k1: 'आपके लिए', k1s: 'जिन calls को आपके reply का इंतज़ार है', k2: 'इस हफ़्ते उठाई गईं', k2s: 'जब आप busy थे, Munshi ने उठाईं', k3: 'आपके समय के लायक नहीं', k3s: 'आपके लिए अलग रखी गईं', k4: 'के orders नोट हुए', k4s: 'उदाहरण आँकड़ा',
    num_fine: 'उदाहरण आँकड़े। पहले तीन वो counts हैं जो app आज दिखाता है; app अभी order की कुल कीमत नहीं जोड़ता।',
    end_h: 'Busy हैं? <em>मुंशी</em> है ना।', end_p: 'Munshi अभी early access में है। App खोलिए, उसके अंदर से एक test call कीजिए, और अपनी ही call को लिखा जाते देखिए।',
    end_cta: 'App खोलिए', end_cta2: 'हमसे बात कीजिए',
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
  renderRing();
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

/* ---------------- starfield with comets (calls) ---------------- */
function initStars() {
  const cv = $('#stars'), ctx = cv.getContext('2d');
  let W, H, dpr, stars = [], comet = null, nextComet = 2500, px = 0, py = 0, last = performance.now();
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((W * H) / (coarse ? 14000 : 9000));
    stars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() * 0.9 + 0.1, tw: Math.random() * 6.28 }));
    if (reduce) draw(0);
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      const a = 0.25 + 0.55 * s.z * (0.6 + 0.4 * Math.sin(t / 900 + s.tw));
      ctx.fillStyle = `rgba(255,${230 - s.z * 40 | 0},${190 - s.z * 60 | 0},${a})`;
      ctx.fillRect(s.x + px * s.z * 16, s.y + py * s.z * 12, s.z * 1.7 + 0.3, s.z * 1.7 + 0.3);
    }
    if (comet) {
      const k = comet.t, x = lerp(comet.x0, comet.x1, k), y = lerp(comet.y0, comet.y1, k);
      const g = ctx.createLinearGradient(x, y, x - comet.dx * 0.18, y - comet.dy * 0.18);
      g.addColorStop(0, 'rgba(255,210,122,.95)'); g.addColorStop(1, 'rgba(255,138,31,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - comet.dx * 0.18, y - comet.dy * 0.18); ctx.stroke();
      ctx.fillStyle = '#FFE7B0'; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.28); ctx.fill();
    }
  }
  function loop(now) {
    const dt = now - last; last = now;
    nextComet -= dt;
    if (!comet && nextComet <= 0) {
      const x0 = W * (0.5 + Math.random() * 0.6), y0 = -20, x1 = x0 - W * (0.5 + Math.random() * 0.3), y1 = H * (0.35 + Math.random() * 0.4);
      comet = { x0, y0, x1, y1, dx: x1 - x0, dy: y1 - y0, t: 0 }; nextComet = 6000 + Math.random() * 4000;
    }
    if (comet) { comet.t += dt / 1400; if (comet.t >= 1) comet = null; }
    draw(now);
    requestAnimationFrame(loop);
  }
  addEventListener('resize', size); size();
  addEventListener('pointermove', (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });
  if (!reduce) requestAnimationFrame(loop);
}

/* ---------------- hero: ink reveal (P03 / E01) ---------------- */
function initInk() {
  const arch = $('#arch'), cv = $('#ink');
  if (reduce) { cv.style.display = 'none'; $('#hint').style.display = 'none'; return; }
  const ctx = cv.getContext('2d');
  const night = document.createElement('canvas'), nctx = night.getContext('2d');
  const ink = document.createElement('canvas'), ictx = ink.getContext('2d');
  const glow = document.createElement('canvas'), gctx = glow.getContext('2d');
  const SC = 0.5;
  let W, H, dpr, active = false, user = false, last = null, t0 = performance.now(), prev = t0;
  const mkBrush = (rgb) => { const b = document.createElement('canvas'); b.width = b.height = 128; const c = b.getContext('2d'); const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.55, `rgba(${rgb},.85)`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return b; };
  const brush = mkBrush('255,255,255'), gbrush = mkBrush('255,181,46');
  const handset = new Path2D('M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z');

  function drawNight() {
    nctx.setTransform(dpr, 0, 0, dpr, 0, 0); nctx.clearRect(0, 0, W, H);
    const g = nctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#221d66'); g.addColorStop(0.55, '#0d0b2c'); g.addColorStop(1, '#06051a');
    nctx.fillStyle = g; nctx.fillRect(0, 0, W, H);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) { nctx.fillStyle = `rgba(255,230,190,${0.15 + rnd() * 0.6})`; const s = rnd() * 1.8 + 0.4; nctx.fillRect(rnd() * W, rnd() * H, s, s); }
    for (let i = 1; i <= 4; i++) { nctx.strokeStyle = `rgba(255,181,46,${0.2 - i * 0.035})`; nctx.lineWidth = 1.5; nctx.beginPath(); nctx.arc(W / 2, H * 0.4, 56 + i * 48, 0, 6.28); nctx.stroke(); }
    nctx.save(); nctx.translate(W / 2, H * 0.4);
    const rg = nctx.createRadialGradient(0, 0, 0, 0, 0, 74); rg.addColorStop(0, 'rgba(242,69,46,.95)'); rg.addColorStop(1, 'rgba(242,69,46,.55)');
    nctx.fillStyle = rg; nctx.beginPath(); nctx.arc(0, 0, 62, 0, 6.28); nctx.fill();
    nctx.rotate(Math.PI * 0.75); nctx.scale(3, 3); nctx.translate(-12, -12); nctx.fillStyle = '#fff'; nctx.fill(handset); nctx.restore();
    nctx.textAlign = 'center';
    nctx.fillStyle = '#FFD27A'; nctx.font = `${Math.round(W * 0.2)}px "Rozha One"`; nctx.fillText('7:42', W / 2, H * 0.69);
    nctx.fillStyle = '#ff8b7b'; nctx.font = `600 ${Math.round(W * 0.052)}px Hind, sans-serif`; nctx.fillText('MISSED CALL', W / 2, H * 0.755);
    nctx.fillStyle = 'rgba(244,238,219,.7)'; nctx.font = `500 ${Math.round(W * 0.05)}px Hind, sans-serif`; nctx.fillText('Ramesh Kumar', W / 2, H * 0.815);
  }
  function size() {
    W = arch.clientWidth; H = arch.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; night.width = W * dpr; night.height = H * dpr;
    ink.width = glow.width = Math.ceil(W * SC); ink.height = glow.height = Math.ceil(H * SC);
    drawNight();
  }
  function stamp(x, y, r) {
    ictx.drawImage(brush, (x - r) * SC, (y - r) * SC, r * 2 * SC, r * 2 * SC);
    gctx.drawImage(gbrush, (x - r * 1.9) * SC, (y - r * 1.9) * SC, r * 3.8 * SC, r * 3.8 * SC);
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
    gctx.globalCompositeOperation = 'destination-out'; gctx.fillStyle = `rgba(0,0,0,${1 - Math.pow(0.985, dt / 16.7)})`; gctx.fillRect(0, 0, glow.width, glow.height);
    ictx.globalCompositeOperation = 'source-over'; gctx.globalCompositeOperation = 'source-over';
    if (!user) {   // a scripted sweep teaches the gesture, then the visitor takes over
      const k = (now - t0 - 900) / 3400;
      if (k > 0 && k < 1) move(W * (0.5 + 0.3 * Math.sin(k * 6.28 * 1.1 + 0.6)), H * (0.28 + 0.5 * k + 0.1 * Math.sin(k * 6.28 * 2)));
      else if (k >= 1) last = null;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
    ctx.drawImage(night, 0, 0, W, H);
    ctx.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 3; k++) ctx.drawImage(ink, 0, 0, W, H);   // three passes: the erase turns solid, the edge stays soft
    ctx.globalCompositeOperation = 'destination-over'; ctx.globalAlpha = 0.6; ctx.drawImage(glow, 0, 0, W, H);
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
    let fs = H * 0.95; o.font = `${fs}px "Rozha One"`; const tw = o.measureText('₹650').width; if (tw > W * 0.92) { fs *= (W * 0.92) / tw; o.font = `${fs}px "Rozha One"`; }
    o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#fff'; o.fillText('₹650', W / 2, H * 0.54);
    const d = o.getImageData(0, 0, W, H).data, step = W < 520 ? 5 : 4; P = [];
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
      if (d[(y * W + x) * 4 + 3] > 140) {
        const a = rnd() * 6.28, r = 40 + rnd() * 380;
        P.push({ hx: x, hy: y, sx: rnd() * W, sy: rnd() * H, ex: Math.cos(a - 0.5) * r + 160 + rnd() * 280, ey: Math.sin(a - 0.5) * r * 0.6 - 120 - rnd() * 160, s: 1.6 + rnd() * 2.2, ph: rnd() * 6.28, c: `hsl(${34 + (y / H) * 16},100%,${56 + rnd() * 14}%)` });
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
      c.fillStyle = on ? (party.classList.contains('ai') ? '#FFB52E' : '#F4EEDB') : 'rgba(244,238,219,.22)';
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

/* ---------------- shops: a concave ring of cards (E09) ---------------- */
let renderRing = () => {};
function initRing() {
  const stage = $('#ringStage'), ring = $('#ring');
  const n = SHOPS.length, step = 360 / n, flat = reduce || innerWidth < 700;
  let angle = 0, vel = 0, drag = false, lastX = 0, hover = false, vis = false, R = 420;
  const cardsHTML = (xf) => SHOPS.map((s, i) => { const [t, m, w] = s[LANG]; return `<article class="rc" ${xf ? `style="transform:${xf(i)}"` : ''}><h3>${t}</h3><p class="moment">${m}</p><p class="writes"><small>${T[LANG].card_writes}</small>${w}</p></article>`; }).join('');
  if (flat) {   // phones and reduced motion: a plain swipeable row
    stage.classList.add('static'); ring.classList.add('static');
    renderRing = () => { ring.innerHTML = cardsHTML(null); };
    renderRing(); return;
  }
  renderRing = () => { ring.innerHTML = cardsHTML((i) => `rotateY(${i * step}deg) translateZ(${-R}px)`); };
  function geom() {
    const cw = 250; R = Math.round((cw + 28) / (2 * Math.sin(Math.PI / n)));
    ring.style.width = cw + 'px'; ring.style.height = Math.round(cw * 1.36) + 'px'; renderRing();
  }
  function apply() { ring.style.transform = `translateZ(${Math.round(R * 0.86)}px) rotateX(-3deg) rotateY(${angle}deg)`; }
  stage.addEventListener('pointerdown', (e) => { drag = true; lastX = e.clientX; vel = 0; stage.setPointerCapture(e.pointerId); stage.style.cursor = 'grabbing'; });
  stage.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - lastX; lastX = e.clientX; angle -= dx * 0.22; vel = -dx * 0.22; });
  const up = () => { drag = false; stage.style.cursor = 'grab'; };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('mouseenter', () => { hover = true; }); stage.addEventListener('mouseleave', () => { hover = false; });
  whenVisible(stage, (v) => { vis = v; });
  stage.style.touchAction = 'pan-y'; stage.style.cursor = 'grab';
  let prev = performance.now();
  (function loop(now) {
    const dt = Math.min(50, now - prev); prev = now;
    if (vis) { if (!drag) { angle += vel; vel *= 0.94; if (Math.abs(vel) < 0.02 && !hover) angle += dt * 0.008; } apply(); }
    requestAnimationFrame(loop);
  })(prev);
  addEventListener('resize', geom); geom(); apply();
}

/* ---------------- numbers ---------------- */
function initCounters() {
  $$('[data-count]').forEach((el) => {
    const to = +el.dataset.count, pre = el.dataset.prefix || '';
    const set = (v) => { el.textContent = pre + Math.round(v).toLocaleString('en-IN'); };
    if (reduce) return set(to);
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); const t0 = performance.now(); (function f(now) { const k = clamp((now - t0) / 1500, 0, 1); set(to * ease(k)); if (k < 1) requestAnimationFrame(f); })(t0); } }, { threshold: 0.5 });
    io.observe(el);
  });
}

/* ---------------- boot ---------------- */
function boot() {
  setLang(pickLang(), false);
  if (CONFIG.CONTACT_URL) { const c = $('#cta-contact'); c.href = CONFIG.CONTACT_URL; c.hidden = false; }
  initRing(); setLang(LANG, false);
  initStars(); initReveal(); initHow(); initCounters();
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { initInk(); initDust(); });
  fetch('data/call.json').then((r) => r.json()).then(initListen).catch(() => { $('#listen').hidden = true; });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
