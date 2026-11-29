import React, { useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import call from './k4_call.json';
import { BODY2, DISPLAY, HAND } from './fonts2';

/* "Munshi, the scribe": a 42 s brand film in the Midnight & Marigold identity.
   Ideas from the design-ideas library: E04 (the lost order turns to dust, and comes back), E07 (a hyperspace rush into the title),
   E08 (headlines open from a thin line), E06 (the phone flips from the owner to the caller), plus ink writing the call as it is spoken.
   The call is the recorded demo (synthetic voices); every name and rupee is an example. */

const U = { night: '#0A0920', night2: '#14123B', gold: '#FFB52E', gold2: '#FFD27A', saffron: '#FF8A1F', verm: '#F2452E', paper: '#FFF1D2', paper2: '#F4DDAA', ink: '#1B1530', blue: '#2A38B8', teal: '#19D3C0', text: '#F4EEDB', muted: '#B9B3D6' };
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const eo = Easing.bezier(0.16, 1, 0.3, 1);
const ip = (f: number, a: [number, number], b: [number, number], e: (t: number) => number = eo) => interpolate(f, a, b, { ...cl, easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const useSpr = (delay = 0, damping = 14, stiffness = 170) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return spring({ frame: f - delay, fps, config: { damping, stiffness } }); };
const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const GOLDTXT = 'linear-gradient(95deg,#FFE7A8,#FFB52E 55%,#FF8A1F)';

/* scene lengths (frames at 30 fps) */
const D = { S1: 105, S2: 135, S3: 75, S4: 90, S5: 555, S6: 90, S7: 105, S8: 120 };
const T0 = { S1: 0, S2: 105, S3: 240, S4: 315, S5: 405, S6: 960, S7: 1050, S8: 1155 };
export const filmDur = 1275;

/* ---------------- building blocks ---------------- */
const Canvas: React.FC<{ draw: (c: CanvasRenderingContext2D, f: number) => void }> = ({ draw }) => {
  const ref = useRef<HTMLCanvasElement>(null); const f = useCurrentFrame();
  useLayoutEffect(() => { const c = ref.current!.getContext('2d')!; c.clearRect(0, 0, 1080, 1920); draw(c, f); });
  return <canvas ref={ref} width={1080} height={1920} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};
const STARS = (() => { const r = rng(5); return Array.from({ length: 160 }, () => ({ x: r() * 1080, y: r() * 1920, z: r() * 0.9 + 0.1, p: r() * 6.28 })); })();
const Sky: React.FC<{ tint?: 'night' | 'red' | 'gold' }> = ({ tint = 'night' }) => {
  const f = useCurrentFrame();
  const a = tint === 'red' ? 'rgba(242,69,46,.30)' : tint === 'gold' ? 'rgba(255,181,46,.20)' : 'rgba(80,60,190,.38)';
  return (
    <AbsoluteFill style={{ background: U.night }}>
      <AbsoluteFill style={{ background: `radial-gradient(1000px 900px at ${25 + 8 * Math.sin(f / 70)}% ${16 + 5 * Math.cos(f / 60)}%, ${a}, transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(1200px 1000px at ${80 + 6 * Math.cos(f / 80)}% ${86 + 4 * Math.sin(f / 50)}%, rgba(150,40,90,.30), transparent 72%)` }} />
      <Canvas draw={(c, fr) => { for (const s of STARS) { const al = 0.25 + 0.6 * s.z * (0.6 + 0.4 * Math.sin(fr / 12 + s.p)); c.fillStyle = `rgba(255,${230 - s.z * 40 | 0},${190 - s.z * 60 | 0},${al})`; c.fillRect(s.x, (s.y - fr * s.z * 0.2 + 3840) % 1920, s.z * 2.4 + 0.4, s.z * 2.4 + 0.4); } }} />
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 46%, transparent 50%, rgba(0,0,0,.62) 100%)' }} />
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile('img/noise.png')})`, opacity: 0.07, mixBlendMode: 'overlay' }} />
    </AbsoluteFill>
  );
};
/** E08: opens from a thin line. */
const Reveal: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number }> = ({ at, children, style, dur = 30 }) => {
  const f = useCurrentFrame(); const k = ip(f, [at, at + dur], [0, 1]); const inset = (1 - k) * 50 - k * 22;
  return <div style={{ clipPath: `inset(${inset}% -4% ${inset}% -4%)`, transform: `translateY(${(1 - k) * 34}px)`, opacity: Math.min(1, k * 3), ...style }}>{children}</div>;
};
const Gold: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({ children, size, style }) => (
  <span style={{ fontFamily: DISPLAY, fontSize: size, lineHeight: 1.08, background: GOLDTXT, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 0 28px rgba(255,160,40,.45))', ...style }}>{children}</span>
);
const Fade: React.FC<{ children: React.ReactNode; inF?: number; outF?: number; dur: number }> = ({ children, inF = 8, outF = 8, dur }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: Math.min(ip(f, [0, inF], [0, 1]), ip(f, [dur - outF, dur], [1, 0])) }}>{children}</AbsoluteFill>;
};
const Coin: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><defs><radialGradient id="cg" cx="32%" cy="28%" r="80%"><stop offset="0" stopColor="#FFE7A8" /><stop offset=".55" stopColor="#FFB52E" /><stop offset="1" stopColor="#E06A00" /></radialGradient></defs>
    <circle cx="50" cy="50" r="48" fill="url(#cg)" /><path d="M27 33h46a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H48L34 79V67h-7a6 6 0 0 1-6-6V39a6 6 0 0 1 6-6z" fill={U.night} />
    <text x="50" y="62" textAnchor="middle" fontFamily={DISPLAY} fontSize="34" fill="#FFB52E">म</text></svg>
);
const Handset: React.FC<{ size: number; color?: string }> = ({ size, color = '#fff' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path fill={color} d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" /></svg>
);
const ExTag: React.FC = () => <div style={{ position: 'absolute', right: 56, top: 120, fontFamily: BODY2, fontWeight: 700, fontSize: 30, color: U.gold2, background: 'rgba(255,176,32,.16)', border: '2px solid #FFB020', padding: '6px 20px', borderRadius: 999 }}>उदाहरण</div>;

/* ---------------- dust (E04): text made of particles ---------------- */
type Pt = { hx: number; hy: number; sx: number; sy: number; ex: number; ey: number; s: number; ph: number; c: string };
function useDust(text: string, px: number, cy: number, step: number): Pt[] {
  const [pts, setPts] = useState<Pt[]>([]);
  useLayoutEffect(() => {
    const h = delayRender('dust');
    document.fonts.load(`400 ${px}px "Rozha One"`, text).then(() => {
      const off = document.createElement('canvas'); off.width = 1080; off.height = 700; const o = off.getContext('2d')!;
      o.font = `${px}px "Rozha One"`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#fff'; o.fillText(text, 540, 350);
      const d = o.getImageData(0, 0, 1080, 700).data; const r = rng(11); const P: Pt[] = [];
      for (let y = 0; y < 700; y += step) for (let x = 0; x < 1080; x += step) if (d[(y * 1080 + x) * 4 + 3] > 140) {
        const a = r() * 6.28, rr = 60 + r() * 520;
        P.push({ hx: x, hy: y + cy - 350, sx: r() * 1080, sy: r() * 1920, ex: Math.cos(a) * rr * 0.6 + 260 + r() * 360, ey: -160 - r() * 700 + Math.sin(a) * rr * 0.4, s: 3 + r() * 4, ph: r() * 6.28, c: `hsl(${34 + (y / 700) * 18},100%,${58 + r() * 14}%)` });
      }
      setPts(P); continueRender(h);
    }).catch(() => continueRender(h));
  }, []);
  return pts;
}
const DustCanvas: React.FC<{ pts: Pt[]; form: number; gone: number }> = ({ pts, form, gone }) => (
  <Canvas draw={(c, f) => {
    const g = Easing.inOut(Easing.cubic)(gone);
    for (const q of pts) {
      const wob = Math.sin(f / 5 + q.ph) * 2.4 * (0.3 + g * 3);
      const x = lerp(lerp(q.sx, q.hx, form), q.hx + q.ex, g) + wob, y = lerp(lerp(q.sy, q.hy, form), q.hy + q.ey, g) + Math.cos(f / 6 + q.ph) * 2.4 * (0.3 + g * 3);
      c.globalAlpha = (1 - g * 0.94) * (0.3 + 0.7 * form); c.fillStyle = q.c; c.fillRect(x, y, q.s, q.s);
    }
    c.globalAlpha = 1;
  }} />
);

/* =================== S1: the phone rang =================== */
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const k = ip(f, [0, 26], [0, 1], Easing.in(Easing.cubic));
  const burst = f >= 26 ? ip(f, [26, 60], [0, 1]) : 0;
  const shake = f >= 26 ? Math.sin(f * 2.1) * 13 * (f % 30 < 20 ? 1 : 0.25) : 0;
  const cx = 540, cy = 1070;
  return (
    <AbsoluteFill>
      <Sky />
      <div style={{ position: 'absolute', left: 130, top: 560, width: 820, height: 1060, borderRadius: '410px 410px 36px 36px', border: '3px solid rgba(255,181,46,.65)', boxShadow: '0 0 0 14px rgba(255,181,46,.07), 0 0 0 15px rgba(255,181,46,.35), 0 0 160px rgba(255,138,31,.25), inset 0 0 120px rgba(20,18,80,.8)', background: 'linear-gradient(#1c1858,#0b0a2a)' }} />
      <Canvas draw={(c, fr) => {
        const x = lerp(1010, cx, k), y = lerp(-40, cy, k), len = 380 * (1 - k * 0.2);
        if (k < 1) { const g = c.createLinearGradient(x, y, x + len * 0.55, y - len); g.addColorStop(0, 'rgba(255,230,160,.95)'); g.addColorStop(1, 'rgba(255,138,31,0)'); c.strokeStyle = g; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + len * 0.55, y - len); c.stroke(); c.fillStyle = '#FFF0C0'; c.beginPath(); c.arc(x, y, 9, 0, 6.28); c.fill(); }
        for (let i = 0; i < 3; i++) { const p = (((fr - 26) + i * 24) % 72) / 72; if (fr >= 26 && p >= 0) { c.strokeStyle = `rgba(255,181,46,${(1 - p) * 0.55})`; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, 130 + p * 330, 0, 6.28); c.stroke(); } }
        if (burst > 0 && burst < 1) { c.strokeStyle = `rgba(255,240,200,${(1 - burst) * 0.9})`; c.lineWidth = 10; c.beginPath(); c.arc(cx, cy, 90 + burst * 700, 0, 6.28); c.stroke(); }
      }} />
      <div style={{ position: 'absolute', left: cx - 150, top: cy - 150, width: 300, height: 300, borderRadius: 150, background: 'radial-gradient(circle at 35% 30%,#FF7A5C,#E23A22 65%,#A82210)', boxShadow: '0 0 110px rgba(242,69,46,.6)', display: 'grid', placeItems: 'center', opacity: ip(f, [20, 30], [0, 1]), transform: `rotate(${shake}deg) scale(${0.7 + 0.3 * ip(f, [20, 40], [0, 1])})` }}><Handset size={170} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 215, textAlign: 'center' }}><Reveal at={6}><Gold size={210}>फ़ोन बजा।</Gold></Reveal></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 468, textAlign: 'center', fontFamily: BODY2, fontWeight: 600, fontSize: 56, color: U.muted, opacity: ip(f, [30, 48], [0, 1]) }}>7:42 शाम</div>
      <ExTag />
    </AbsoluteFill>
  );
};

/* =================== S2: the lost order turns to dust =================== */
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const pts = useDust('₹650', 430, 930, 6);
  const form = Easing.out(Easing.cubic)(ip(f, [0, 34], [0, 1], (t) => t));
  const gone = ip(f, [64, 126], [0, 1], (t) => t);
  const tint = ip(f, [40, 90], [0, 1]);
  return (
    <AbsoluteFill>
      <Sky tint="red" />
      <AbsoluteFill style={{ background: `rgba(242,69,46,${0.1 * tint})` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 235, textAlign: 'center' }}><Reveal at={6}><span style={{ fontFamily: DISPLAY, fontSize: 150, color: '#fff', lineHeight: 1.1 }}>आप busy थे।</span></Reveal></div>
      <DustCanvas pts={pts} form={form} gone={gone} />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1290, textAlign: 'center', opacity: ip(f, [58, 78], [0, 1]), transform: `translateY(${(1 - ip(f, [58, 80], [0, 1])) * 30}px)` }}>
        <div style={{ fontFamily: BODY2, fontWeight: 700, fontSize: 64, color: '#fff', lineHeight: 1.3 }}>Order बगल की दुकान<br />चला गया।</div>
        <div style={{ margin: '28px auto 0', width: 220, height: 6, borderRadius: 3, background: U.verm, boxShadow: '0 0 30px rgba(242,69,46,.8)' }} />
      </div>
      <ExTag />
    </AbsoluteFill>
  );
};

/* =================== S3: hyperspace rush (E07) =================== */
const STREAKS = (() => { const r = rng(21); return Array.from({ length: 260 }, () => ({ a: r() * 6.28, v: 0.4 + r() * 1.6, o: r(), g: r() > 0.55 })); })();
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const sp = Math.pow(f / 70, 2.2);
  const flash = ip(f, [58, 74], [0, 1]);
  return (
    <AbsoluteFill>
      <Sky />
      <Canvas draw={(c, fr) => {
        const cx = 540, cy = 930, s = Math.pow(fr / 70, 2.2);
        for (const st of STREAKS) {
          const r0 = ((st.o * 900 + fr * 30 * st.v * (0.3 + s * 3)) % 1500), len = 40 + s * 520 * st.v, r1 = r0 + len;
          const al = Math.min(1, r0 / 300) * 0.9;
          c.strokeStyle = st.g ? `rgba(255,200,100,${al})` : `rgba(255,255,255,${al * 0.8})`; c.lineWidth = 2 + s * 5 * st.v;
          c.beginPath(); c.moveTo(cx + Math.cos(st.a) * r0, cy + Math.sin(st.a) * r0); c.lineTo(cx + Math.cos(st.a) * r1, cy + Math.sin(st.a) * r1); c.stroke();
        }
        const g = c.createRadialGradient(cx, cy, 0, cx, cy, 80 + s * 700); g.addColorStop(0, `rgba(255,236,190,${0.5 + s * 0.5})`); g.addColorStop(1, 'rgba(255,181,46,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
      }} />
      <AbsoluteFill style={{ background: `rgba(255,244,214,${flash})` }} />
    </AbsoluteFill>
  );
};

/* =================== S4: the title =================== */
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const coin = useSpr(2, 12, 110);
  const settle = ip(f, [0, 50], [1.06, 1]);
  return (
    <AbsoluteFill>
      <Sky tint="gold" />
      <Canvas draw={(c, fr) => { for (let i = 0; i < 70; i++) { const r = rng(300 + i); const x = r() * 1080, sp = 0.4 + r() * 1.2, y = 1920 - ((fr * sp * 6 + r() * 1920) % 1920); c.fillStyle = `rgba(255,${190 + r() * 40 | 0},90,${0.25 + r() * 0.5})`; c.beginPath(); c.arc(x + Math.sin(fr / 20 + i) * 14, y, 2 + r() * 3.2, 0, 6.28); c.fill(); } }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', transform: `rotateY(${(1 - coin) * 180}deg) scale(${coin})`, filter: 'drop-shadow(0 0 70px rgba(255,170,40,.6))' }}><Coin size={330} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 590, textAlign: 'center', transform: `scale(${settle})` }}><Reveal at={14} dur={34}><Gold size={340}>मुंशी</Gold></Reveal></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 985, textAlign: 'center', fontFamily: DISPLAY, fontSize: 100, color: '#fff', opacity: ip(f, [30, 46], [0, 1]) }}>Munshi</div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1130, textAlign: 'center', opacity: ip(f, [42, 60], [0, 1]), transform: `translateY(${(1 - ip(f, [42, 62], [0, 1])) * 26}px)` }}>
        <div style={{ fontFamily: BODY2, fontWeight: 700, fontSize: 60, color: U.gold2 }}>आपके business का AI असिस्टेंट</div>
        <div style={{ fontFamily: BODY2, fontWeight: 500, fontSize: 50, color: U.muted, marginTop: 14 }}>जो आपकी तरफ़ से call उठाता है।</div>
      </div>
    </AbsoluteFill>
  );
};

/* =================== S5: the call, written in ink =================== */
const AUDIO0 = 20, FILE0 = 27;   // local frame where the audio starts; the frame in the recording it starts from (0.9 s)
const WRITE: { who: 'ai' | 'caller'; t0: number; t1: number; lines: string[] }[] = [
  { who: 'ai', t0: 23, t1: 179, lines: ['हेलो, शर्मा किराना।', 'मैं Munshi, यहाँ की', 'AI असिस्टेंट। जी बताइए?'] },
  { who: 'caller', t0: 191, t1: 233, lines: ['हाँ… भैया हैं क्या?'] },
  { who: 'ai', t0: 242, t1: 356, lines: ['वो अभी थोड़ा busy हैं।', 'मैं नोट कर लेती हूँ,', 'बताइए, क्या चाहिए था?'] },
  { who: 'caller', t0: 368, t1: 485, lines: ['अच्छा। वो… 10 किलो आटा,', 'और 2 किलो चीनी।'] },
];
const ORDER: { label: string; value: string; at: number }[] = [
  { label: 'आइटम', value: 'आटा 10 kg · चीनी 2 kg', at: 458 },
  { label: 'कब', value: 'कल सुबह', at: 500 },
  { label: 'पता', value: 'घर पर · 21, मेन बाज़ार', at: 516 },
  { label: 'नाम', value: 'रमेश कुमार', at: 532 },
];
const STAMP_AT = 548;
const LINE_H = 68;
const Line: React.FC<{ text: string; p: number; col: string; tilt: number }> = ({ text, p, col, tilt }) => {
  const ref = useRef<HTMLDivElement>(null); const [w, setW] = useState(0);
  useLayoutEffect(() => { if (ref.current) setW(ref.current.scrollWidth); }, [text]);
  return (
    <div style={{ position: 'relative', height: LINE_H, transform: `rotate(${tilt}deg)` }}>
      <div ref={ref} style={{ position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', fontFamily: HAND, fontWeight: 400, fontSize: 46, lineHeight: `${LINE_H}px`, color: col, clipPath: `inset(-10% ${(1 - p) * 100}% -10% 0)` }}>{text}</div>
      {p > 0 && p < 1 && <div style={{ position: 'absolute', left: p * w - 7, top: 28, width: 14, height: 14, borderRadius: 7, background: U.gold, boxShadow: '0 0 22px 8px rgba(255,181,46,.8)' }} />}
    </div>
  );
};
const Written: React.FC<{ w: (typeof WRITE)[number]; top: number }> = ({ w, top }) => {
  const f = useCurrentFrame();
  const total = w.lines.reduce((a, l) => a + l.length, 0); let acc = 0;
  const col = w.who === 'ai' ? U.ink : U.blue;
  return (
    <div style={{ position: 'absolute', left: 0, top, width: 800 }}>
      <div style={{ position: 'absolute', left: -92, top: 8, width: 52, height: 52, borderRadius: 26, background: w.who === 'ai' ? 'linear-gradient(135deg,#FFE7A8,#FF8A1F)' : 'linear-gradient(135deg,#6C63FF,#2A38B8)', color: w.who === 'ai' ? U.ink : '#fff', display: 'grid', placeItems: 'center', fontFamily: w.who === 'ai' ? DISPLAY : BODY2, fontWeight: 700, fontSize: w.who === 'ai' ? 30 : 20, opacity: ip(f, [w.t0 - 4, w.t0 + 4], [0, 1]) }}>{w.who === 'ai' ? 'म' : 'RK'}</div>
      {w.lines.map((ln, i) => {
        const a0 = acc / total, a1 = (acc + ln.length) / total; acc += ln.length;
        const p = ip(f, [w.t0 + a0 * (w.t1 - w.t0), w.t0 + a1 * (w.t1 - w.t0)], [0, 1], (t) => t);
        return <Line key={i} text={ln} p={p} col={col} tilt={i % 2 ? 0.5 : -0.4} />;
      })}
    </div>
  );
};
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const ff = Math.min(call.env_ai.length - 1, f - AUDIO0 + FILE0);
  const speaker = WRITE.find((w) => f >= w.t0 - 2 && f <= w.t1 + 4)?.who;
  const lvl = speaker === 'ai' ? call.env_ai[ff] : speaker === 'caller' ? call.env_caller[ff] : 0;
  const push = ip(f, [0, 555], [0.95, 1.03], (t) => t);
  const stamp = ip(f, [STAMP_AT, STAMP_AT + 7], [0, 1], Easing.in(Easing.cubic));
  const shake = f >= STAMP_AT + 7 && f < STAMP_AT + 22 ? Math.sin(f * 3) * 9 * (1 - (f - STAMP_AT - 7) / 15) : 0;
  const tops = [0, 3, 4, 7].map((n, i) => n * LINE_H + i * 24);
  return (
    <AbsoluteFill>
      <Sky />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 200, textAlign: 'center', lineHeight: 1.12 }}><Reveal at={4} dur={26}><span style={{ fontFamily: DISPLAY, fontSize: 100, color: '#fff' }}>बात करता है,<br /><Gold size={100}>लिखता जाता है।</Gold></span></Reveal></div>
      <Canvas draw={(c) => {
        const n = 46, w = 920 / n, x0 = 80, y0 = 455;
        for (let i = 0; i < n; i++) { const amp = speaker ? 0.12 + 0.88 * lvl * Math.abs(Math.sin(f * 0.45 + i * 0.7) * Math.cos(f * 0.19 + i * 1.3)) : 0.05; const h = Math.max(6, amp * 90); c.fillStyle = speaker === 'caller' ? '#F4EEDB' : '#FFB52E'; c.globalAlpha = speaker ? 0.95 : 0.3; c.fillRect(x0 + i * w + 3, y0 - h / 2, w - 7, h); }
        c.globalAlpha = 1;
      }} />
      <div style={{ position: 'absolute', left: 80, top: 502, fontFamily: BODY2, fontWeight: 700, fontSize: 28, letterSpacing: 2, color: speaker === 'caller' ? U.text : U.gold, opacity: speaker ? 1 : 0.4 }}>{speaker === 'caller' ? 'RAMESH · CALLER' : speaker === 'ai' ? 'MUNSHI · AI ASSISTANT' : 'LIVE CALL'}</div>
      <div style={{ position: 'absolute', left: 70, top: 548, width: 940, height: 1060, borderRadius: 22, transform: `perspective(2000px) rotateX(${ip(f, [0, 60], [14, 3])}deg) scale(${push}) translate(${shake}px, ${shake * 0.6}px)`, transformOrigin: '50% 40%', background: `linear-gradient(${U.paper},${U.paper2})`, boxShadow: '0 50px 120px rgba(0,0,0,.6), 0 0 120px rgba(255,181,46,.18)', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(to bottom, transparent 0 67px, rgba(190,70,45,.16) 67px 68px)', backgroundPosition: '0 24px' }} />
        <div style={{ position: 'absolute', left: 110, top: 0, bottom: 0, width: 3, background: 'rgba(220,60,40,.42)' }} />
        <div style={{ position: 'absolute', right: 70, top: 0, width: 34, height: 150, background: 'linear-gradient(#19D3C0,#0FA59A)', clipPath: 'polygon(0 0,100% 0,100% 100%,50% 84%,0 100%)' }} />
        <div style={{ position: 'absolute', left: 140, top: 22, width: 700, display: 'flex', justifyContent: 'space-between', fontFamily: HAND, fontWeight: 700, fontSize: 40, color: U.ink, borderBottom: `3px solid ${U.ink}`, paddingBottom: 4 }}><span>खाता</span><span>7:42 शाम</span></div>
        <div style={{ position: 'absolute', left: 150, top: 100 }}>{WRITE.map((w, i) => <Written key={i} w={w} top={tops[i]} />)}</div>
        <div style={{ position: 'absolute', left: 140, top: 805, width: 730, height: 235, border: `3px double ${U.ink}`, borderRadius: 10, padding: '8px 22px' }}>
          <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 36, color: U.verm, height: 46 }}>ऑर्डर</div>
          {ORDER.map((o, i) => { const k = ip(f, [o.at, o.at + 8], [0, 1]); return <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 16, height: 40, opacity: k, transform: `translateX(${(1 - k) * -24}px)` }}><span style={{ fontFamily: BODY2, fontWeight: 600, fontSize: 24, color: '#6a5a3a', width: 90 }}>{o.label}</span><span style={{ fontFamily: HAND, fontSize: 36, color: U.ink, whiteSpace: 'nowrap' }}>{o.value}</span><span style={{ marginLeft: 'auto', color: U.verm, fontFamily: HAND, fontWeight: 700, fontSize: 34 }}>✓</span></div>; })}
        </div>
        <div style={{ position: 'absolute', right: 52, top: 845, transform: `rotate(-10deg) scale(${2.6 - 1.6 * stamp})`, opacity: stamp, border: `6px solid ${U.verm}`, borderRadius: 18, padding: '6px 26px', color: U.verm, fontFamily: HAND, fontWeight: 700, fontSize: 70, mixBlendMode: 'multiply', boxShadow: `inset 0 0 0 3px rgba(242,69,46,.3)` }}>नोट हो गया ✓</div>
      </div>
      <Canvas draw={(c, fr) => {
        const k = fr - STAMP_AT; if (k < 7 || k > 40) return; const p = (k - 7) / 33;
        for (let i = 0; i < 46; i++) { const r = rng(900 + i); const a = r() * 6.28, d = (60 + r() * 380) * Easing.out(Easing.cubic)(p); c.fillStyle = `rgba(255,${160 + r() * 80 | 0},60,${(1 - p) * 0.9})`; c.beginPath(); c.arc(760 + Math.cos(a) * d, 1470 + Math.sin(a) * d * 0.7, 3 + r() * 4, 0, 6.28); c.fill(); }
      }} />
    </AbsoluteFill>
  );
};

/* =================== S6: owner's phone flips to the caller's (E06) =================== */
const Frame: React.FC<{ children: React.ReactNode; back?: boolean }> = ({ children, back }) => (
  <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: back ? 'rotateY(180deg)' : undefined, borderRadius: 90, padding: 8, background: 'linear-gradient(145deg,#9d95c9,#2a2658 25%,#0b0a24 55%,#6a62a0)', boxShadow: '0 60px 120px rgba(0,0,0,.6), 0 0 140px rgba(255,181,46,.18)' }}>
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 82, overflow: 'hidden', background: back ? '#ECE5DD' : 'linear-gradient(180deg,#1A1650,#0A0920 65%)' }}><div style={{ position: 'absolute', top: 18, left: '50%', width: 150, height: 42, marginLeft: -75, borderRadius: 21, background: '#000', zIndex: 5 }} />{children}</div>
  </div>
);
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const flip = ip(f, [36, 74], [0, 1], Easing.inOut(Easing.cubic));
  const enter = useSpr(0, 18, 110);
  return (
    <AbsoluteFill>
      <Sky />
      <div style={{ position: 'absolute', left: 50, right: 50, top: 215, textAlign: 'center', lineHeight: 1.14 }}><Reveal at={4} dur={26}><span style={{ fontFamily: DISPLAY, fontSize: 100, color: '#fff' }}>आपको <Gold size={100}>एक line।</Gold><br />Caller को message।</span></Reveal></div>
      <div style={{ position: 'absolute', left: 250, top: 560, width: 580, height: 1090, perspective: 2600, transform: `translateY(${(1 - enter) * 500}px) scale(${1 + Math.sin(flip * Math.PI) * 0.06})` }}>
        <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${flip * 180}deg)` }}>
          <Frame>
            <div style={{ position: 'absolute', inset: 0, padding: '110px 34px 34px', color: '#fff', fontFamily: BODY2 }}>
              <div style={{ fontSize: 30, color: U.muted }}>शुभ संध्या</div><div style={{ fontFamily: DISPLAY, fontSize: 56 }}>शर्मा जी</div>
              <div style={{ marginTop: 26, padding: 28, borderRadius: 36, background: 'linear-gradient(150deg,#2a2468,#120f3a)', border: '2px solid rgba(255,210,122,.3)' }}><div style={{ fontSize: 24, letterSpacing: 3, color: '#ffb878', fontWeight: 700 }}>NEEDS YOU</div><div style={{ fontFamily: DISPLAY, fontSize: 120, lineHeight: 1.05 }}>1</div></div>
              <div style={{ marginTop: 22, padding: 26, borderRadius: 32, background: U.paper, color: U.ink }}><div style={{ fontWeight: 700, fontSize: 38 }}>Ramesh Kumar</div><div style={{ fontSize: 31, lineHeight: 1.35, marginTop: 6 }}>10 kg आटा, 2 kg चीनी, कल सुबह, घर पर delivery।</div></div>
              <div style={{ marginTop: 26, padding: 26, borderRadius: 999, textAlign: 'center', background: 'linear-gradient(135deg,#FFE7A8,#FF8A1F)', color: U.ink, fontWeight: 700, fontSize: 38 }}>Call back</div>
            </div>
          </Frame>
          <Frame back>
            <div style={{ position: 'absolute', inset: 0, fontFamily: BODY2, color: '#111' }}>
              <div style={{ background: '#075E54', color: '#fff', padding: '96px 28px 22px', display: 'flex', gap: 18, alignItems: 'center' }}><div style={{ width: 74, height: 74, borderRadius: 37, background: 'linear-gradient(135deg,#FFE7A8,#FF8A1F)', color: U.ink, display: 'grid', placeItems: 'center', fontFamily: DISPLAY, fontSize: 40 }}>श</div><div><div style={{ fontWeight: 700, fontSize: 36 }}>शर्मा किराना</div><div style={{ fontSize: 24, color: '#b5d9d2' }}>business · AI assistant</div></div></div>
              <div style={{ padding: 26 }}>
                <div style={{ background: '#fff', borderRadius: '8px 28px 28px 28px', padding: '22px 24px', fontSize: 31, lineHeight: 1.42, boxShadow: '0 1px 4px rgba(0,0,0,.2)' }}>नमस्ते रमेश जी! मैं शर्मा किराना का AI असिस्टेंट हूँ। आपकी call नोट हो गई है।
                  <div style={{ marginTop: 14, background: '#F0F7F4', borderRadius: 14, padding: '8px 14px', fontWeight: 600 }}>21, Main Bazaar</div>
                  <div style={{ marginTop: 8, background: '#F0F7F4', borderRadius: 14, padding: '8px 14px', fontWeight: 600 }}>8 am – 9 pm</div>
                </div>
              </div>
            </div>
          </Frame>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* =================== S7: the dust comes back =================== */
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const pts = useDust('₹650', 430, 960, 6);
  const form = ip(f, [8, 58], [0, 1], (t) => Easing.out(Easing.cubic)(t));
  const glow = ip(f, [58, 70, 100], [0, 1, 0.5]);
  return (
    <AbsoluteFill>
      <Sky tint="gold" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 235, textAlign: 'center' }}><Reveal at={4}><Gold size={150}>ऑर्डर बच गया।</Gold></Reveal></div>
      <AbsoluteFill style={{ background: `radial-gradient(600px 400px at 50% 50%, rgba(255,181,46,${0.28 * glow}), transparent 70%)` }} />
      <DustCanvas pts={pts} form={form} gone={0} />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1290, textAlign: 'center', fontFamily: BODY2, fontWeight: 600, fontSize: 56, color: '#fff', opacity: ip(f, [60, 80], [0, 1]) }}>एक call का फ़र्क़।</div>
      <ExTag />
    </AbsoluteFill>
  );
};

/* =================== S8: end card =================== */
const S8: React.FC = () => {
  const f = useCurrentFrame();
  const coin = useSpr(0, 12, 120);
  return (
    <AbsoluteFill>
      <Sky />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', transform: `scale(${coin})`, filter: 'drop-shadow(0 0 70px rgba(255,170,40,.55))' }}><Coin size={250} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 610, textAlign: 'center', fontFamily: DISPLAY, fontSize: 200, color: '#fff', opacity: ip(f, [8, 24], [0, 1]) }}>Munshi</div>
      <div style={{ position: 'absolute', left: 50, right: 50, top: 880, textAlign: 'center', opacity: ip(f, [20, 38], [0, 1]) }}><Gold size={96}>आप busy हैं?<br />मुंशी है ना।</Gold></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1210, display: 'flex', justifyContent: 'center', opacity: ip(f, [34, 50], [0, 1]), transform: `scale(${0.8 + 0.2 * ip(f, [34, 54], [0, 1])})` }}><div style={{ background: 'linear-gradient(135deg,#FFE7A8,#FFB52E 55%,#FF8A1F)', color: U.ink, fontFamily: BODY2, fontWeight: 700, fontSize: 60, padding: '26px 60px', borderRadius: 999, boxShadow: '0 16px 60px rgba(255,138,31,.5)' }}>Comment करें: MUNSHI</div></div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1380, textAlign: 'center', fontFamily: BODY2, fontWeight: 500, fontSize: 36, color: U.muted, lineHeight: 1.4, opacity: ip(f, [50, 66], [0, 1]) }}>Munshi AI असिस्टेंट है, और हर caller को बताता है।<br />नाम और रकम उदाहरण हैं।</div>
    </AbsoluteFill>
  );
};

/* =================== the film =================== */
const SFX = (at: number, file: string, volume = 0.5, dur = 60) => <Sequence key={`${file}${at}`} from={at} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/${file}`)} volume={volume} /></Sequence>;
const DUCK: [number, number][] = WRITE.map((w) => [T0.S5 + w.t0, T0.S5 + w.t1]);
const musicVol = (fr: number) => DUCK.reduce((v, [a, b]) => Math.min(v, interpolate(fr, [a - 14, a, b, b + 20], [0.75, 0.3, 0.3, 0.75], cl)), 0.75);

export const U1: React.FC = () => (
  <AbsoluteFill style={{ background: U.night }}>
    <Sequence from={T0.S1} durationInFrames={D.S1 + 8}><Fade inF={1} dur={D.S1 + 8}><S1 /></Fade></Sequence>
    <Sequence from={T0.S2} durationInFrames={D.S2 + 8}><Fade dur={D.S2 + 8}><S2 /></Fade></Sequence>
    <Sequence from={T0.S3} durationInFrames={D.S3 + 6}><Fade inF={6} outF={6} dur={D.S3 + 6}><S3 /></Fade></Sequence>
    <Sequence from={T0.S4} durationInFrames={D.S4 + 8}><Fade inF={6} dur={D.S4 + 8}><S4 /></Fade></Sequence>
    <Sequence from={T0.S5} durationInFrames={D.S5 + 8}><Fade dur={D.S5 + 8}><S5 /></Fade></Sequence>
    <Sequence from={T0.S6} durationInFrames={D.S6 + 8}><Fade dur={D.S6 + 8}><S6 /></Fade></Sequence>
    <Sequence from={T0.S7} durationInFrames={D.S7 + 8}><Fade dur={D.S7 + 8}><S7 /></Fade></Sequence>
    <Sequence from={T0.S8} durationInFrames={D.S8}><Fade outF={14} dur={D.S8}><S8 /></Fade></Sequence>

    <Audio src={staticFile('sfx/film-music.wav')} volume={musicVol} />
    <Sequence from={T0.S5 + AUDIO0} durationInFrames={490} layout="none"><Audio src={staticFile('voice/k4_call.wav')} startFrom={FILE0} endAt={FILE0 + 480} volume={1} /></Sequence>
    {SFX(2, 'ring.wav', 0.5, 40)}{SFX(40, 'ring.wav', 0.4, 40)}
    {SFX(24, 'whoosh.wav', 0.4, 40)}{SFX(T0.S2 + 64, 'whoosh.wav', 0.35, 50)}{SFX(T0.S3 + 4, 'whoosh.wav', 0.5, 70)}{SFX(T0.S4, 'thump.wav', 0.9, 40)}
    {SFX(T0.S5 - 2, 'whoosh.wav', 0.3, 40)}
    {[ORDER[0].at, ORDER[1].at, ORDER[2].at, ORDER[3].at].map((a) => SFX(T0.S5 + a, 'tick.wav', 0.5, 20))}
    {SFX(T0.S5 + STAMP_AT + 6, 'thump.wav', 1, 40)}{SFX(T0.S5 + STAMP_AT + 10, 'ding.wav', 0.5, 50)}
    {SFX(T0.S6 + 34, 'whoosh.wav', 0.4, 40)}{SFX(T0.S7 + 56, 'ding.wav', 0.6, 50)}{SFX(T0.S8 + 30, 'ding.wav', 0.5, 50)}
  </AbsoluteFill>
);
