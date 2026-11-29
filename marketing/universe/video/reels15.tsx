import React, { useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import call from './k4_call.json';
import { BODY2, DISPLAY, MONO } from './fonts3';

/* "Munshi, the scribe": a 42 s brand film in the Ink & Cobalt identity.
   Flat colour fields (paper, ink, cobalt, lime), big serif type, mono labels, no glow and no gradients on type.
   Colour has a job: grey/white on ink is the order that is LOST; ink on lime is the order that is SAVED; cobalt is Munshi.
   Ideas from the design-ideas library: E04 (the lost order turns to dust, and comes back), E07 (a rush into the title),
   E08 (headlines open from a thin line), E06 (the phone flips from the owner to the caller), plus the call written as it is spoken.
   The call is the recorded demo (synthetic voices); every name and rupee is an example. */

const U = { paper: '#F3F2ED', ink: '#0B0B0F', ink2: '#16161C', cobalt: '#2B45FF', lime: '#CCFF3D', grey: '#6B6B73', soft: '#9C9CA6' };
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const eo = Easing.bezier(0.16, 1, 0.3, 1);
const ip = (f: number, a: [number, number], b: [number, number], e: (t: number) => number = eo) => interpolate(f, a, b, { ...cl, easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const useSpr = (delay = 0, damping = 14, stiffness = 170) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return spring({ frame: f - delay, fps, config: { damping, stiffness } }); };
const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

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
type FieldKind = 'paper' | 'ink' | 'cobalt' | 'lime';
const FIELD: Record<FieldKind, { bg: string; grid: string }> = {
  paper: { bg: U.paper, grid: 'rgba(11,11,15,.07)' },
  ink: { bg: U.ink, grid: 'rgba(255,255,255,.06)' },
  cobalt: { bg: U.cobalt, grid: 'rgba(255,255,255,.09)' },
  lime: { bg: U.lime, grid: 'rgba(11,11,15,.09)' },
};
/** A flat colour field with a faint blueprint grid that drifts slowly. */
const Field: React.FC<{ kind: FieldKind }> = ({ kind }) => {
  const f = useCurrentFrame(); const { bg, grid } = FIELD[kind];
  return <AbsoluteFill style={{ background: bg, backgroundImage: `linear-gradient(${grid} 2px,transparent 2px),linear-gradient(90deg,${grid} 2px,transparent 2px)`, backgroundSize: '108px 108px', backgroundPosition: `${f * 0.5}px ${f * 0.5}px` }} />;
};
/** E08: opens from a thin line. */
const Reveal: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number }> = ({ at, children, style, dur = 30 }) => {
  const f = useCurrentFrame(); const k = ip(f, [at, at + dur], [0, 1]); const inset = (1 - k) * 50 - k * 22;
  return <div style={{ clipPath: `inset(${inset}% -4% ${inset}% -4%)`, transform: `translateY(${(1 - k) * 34}px)`, opacity: Math.min(1, k * 3), ...style }}>{children}</div>;
};
const Em: React.FC<{ children: React.ReactNode; color: string }> = ({ children, color }) => <span style={{ fontStyle: 'italic', color }}>{children}</span>;
const Fade: React.FC<{ children: React.ReactNode; inF?: number; outF?: number; dur: number }> = ({ children, inF = 8, outF = 8, dur }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: Math.min(ip(f, [0, inF], [0, 1]), ip(f, [dur - outF, dur], [1, 0])) }}>{children}</AbsoluteFill>;
};
/** The mark: a rounded square holding the Devanagari "म". */
const Mark: React.FC<{ size: number; bg: string; fg: string }> = ({ size, bg, fg }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.28, background: bg, color: fg, display: 'grid', placeItems: 'center', fontFamily: DISPLAY, fontSize: size * 0.62, lineHeight: 1, paddingBottom: size * 0.05 }}>म</div>
);
const Handset: React.FC<{ size: number; color?: string }> = ({ size, color = '#fff' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path fill={color} d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" /></svg>
);
const ExTag: React.FC<{ dark?: boolean; top?: number }> = ({ dark, top = 1540 }) => (
  <div style={{ position: 'absolute', left: 60, top, fontFamily: MONO, fontWeight: 500, fontSize: 28, letterSpacing: 2, color: dark ? '#fff' : U.ink, border: `2px solid ${dark ? 'rgba(255,255,255,.6)' : 'rgba(11,11,15,.55)'}`, padding: '8px 22px', borderRadius: 999 }}>उदाहरण · EXAMPLE</div>
);
const Label: React.FC<{ children: React.ReactNode; color: string; style?: React.CSSProperties }> = ({ children, color, style }) => (
  <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 30, letterSpacing: 4, textTransform: 'uppercase', color, ...style }}>{children}</div>
);

/* ---------------- dust (E04): text made of particles ---------------- */
type Pt = { hx: number; hy: number; sx: number; sy: number; ex: number; ey: number; s: number; ph: number; c: string };
function useDust(text: string, px: number, cy: number, step: number, shade: (r: () => number, yn: number) => string): Pt[] {
  const [pts, setPts] = useState<Pt[]>([]);
  useLayoutEffect(() => {
    const h = delayRender('dust');
    Promise.all([document.fonts.load(`400 ${px}px "Instrument Serif"`, text), document.fonts.load(`400 ${px}px "Tiro Devanagari Hindi"`, text)]).then(() => {
      const off = document.createElement('canvas'); off.width = 1080; off.height = 700; const o = off.getContext('2d')!;
      o.font = `${px}px ${DISPLAY}`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#fff'; o.fillText(text, 540, 350);
      const d = o.getImageData(0, 0, 1080, 700).data; const r = rng(11); const P: Pt[] = [];
      for (let y = 0; y < 700; y += step) for (let x = 0; x < 1080; x += step) if (d[(y * 1080 + x) * 4 + 3] > 140) {
        const a = r() * 6.28, rr = 60 + r() * 520;
        P.push({ hx: x, hy: y + cy - 350, sx: r() * 1080, sy: r() * 1920, ex: Math.cos(a) * rr * 0.6 + 260 + r() * 360, ey: -160 - r() * 700 + Math.sin(a) * rr * 0.4, s: 3 + r() * 4, ph: r() * 6.28, c: shade(r, y / 700) });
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

/* =================== S1: the phone rang (paper) =================== */
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const pop = useSpr(6, 13, 150);
  const shake = f >= 26 ? Math.sin(f * 2.1) * 12 * (f % 30 < 20 ? 1 : 0.25) : 0;
  const cx = 540, cy = 1060;
  return (
    <AbsoluteFill>
      <Field kind="paper" />
      <Canvas draw={(c, fr) => {
        for (let i = 0; i < 4; i++) { const p = (((fr - 24) + i * 22) % 88) / 88; if (fr >= 24 && p >= 0) { c.strokeStyle = `rgba(11,11,15,${(1 - p) * 0.55})`; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, 150 + p * 330, 0, 6.28); c.stroke(); } }
        c.strokeStyle = 'rgba(11,11,15,.28)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, 190, 0, 6.28); c.stroke();
      }} />
      <div style={{ position: 'absolute', left: cx - 150, top: cy - 150, width: 300, height: 300, borderRadius: 150, background: U.ink, display: 'grid', placeItems: 'center', transform: `scale(${pop}) rotate(${shake}deg)` }}><Handset size={160} color={U.paper} /></div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 250, textAlign: 'center' }}><Reveal at={6}><span style={{ fontFamily: DISPLAY, fontSize: 220, lineHeight: 1.05, color: U.ink }}>फ़ोन बजा।</span></Reveal></div>
      <Label color={U.grey} style={{ position: 'absolute', left: 0, right: 0, top: 525, textAlign: 'center', opacity: ip(f, [30, 48], [0, 1]) }}>7:42 शाम · Ramesh Kumar</Label>
      <ExTag />
    </AbsoluteFill>
  );
};

/* =================== S2: the lost order turns to dust (ink) =================== */
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const pts = useDust('₹650', 430, 930, 6, (r) => `hsl(0,0%,${70 + r() * 26}%)`);
  const form = Easing.out(Easing.cubic)(ip(f, [0, 34], [0, 1], (t) => t));
  const gone = ip(f, [64, 126], [0, 1], (t) => t);
  return (
    <AbsoluteFill>
      <Field kind="ink" />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 250, textAlign: 'center' }}><Reveal at={6}><span style={{ fontFamily: DISPLAY, fontSize: 170, color: '#fff', lineHeight: 1.1 }}>आप <Em color={U.soft}>busy</Em> थे।</span></Reveal></div>
      <DustCanvas pts={pts} form={form} gone={gone} />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1290, textAlign: 'center', opacity: ip(f, [58, 78], [0, 1]), transform: `translateY(${(1 - ip(f, [58, 80], [0, 1])) * 30}px)` }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 84, color: '#fff', lineHeight: 1.18 }}>Order बगल की दुकान<br />चला गया।</div>
        <Label color={U.soft} style={{ marginTop: 26 }}>7:50 शाम · − ₹650</Label>
      </div>
      <ExTag dark />
    </AbsoluteFill>
  );
};

/* =================== S3: the rush into the title (cobalt, E07) =================== */
const STREAKS = (() => { const r = rng(21); return Array.from({ length: 220 }, () => ({ a: r() * 6.28, v: 0.4 + r() * 1.6, o: r(), g: r() > 0.8 })); })();
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const flash = ip(f, [58, 74], [0, 1]);
  return (
    <AbsoluteFill>
      <Field kind="cobalt" />
      <Canvas draw={(c, fr) => {
        const cx = 540, cy = 930, s = Math.pow(fr / 70, 2.2);
        for (const st of STREAKS) {
          const r0 = ((st.o * 900 + fr * 30 * st.v * (0.3 + s * 3)) % 1500), len = 40 + s * 520 * st.v, r1 = r0 + len;
          const al = Math.min(1, r0 / 300) * 0.95;
          c.strokeStyle = st.g ? `rgba(204,255,61,${al})` : `rgba(255,255,255,${al * 0.85})`; c.lineWidth = 2 + s * 5 * st.v;
          c.beginPath(); c.moveTo(cx + Math.cos(st.a) * r0, cy + Math.sin(st.a) * r0); c.lineTo(cx + Math.cos(st.a) * r1, cy + Math.sin(st.a) * r1); c.stroke();
        }
      }} />
      <AbsoluteFill style={{ background: `rgba(243,242,237,${flash})` }} />
    </AbsoluteFill>
  );
};

/* =================== S4: the title (cobalt) =================== */
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const mark = useSpr(2, 12, 110);
  const settle = ip(f, [0, 50], [1.05, 1]);
  return (
    <AbsoluteFill>
      <Field kind="cobalt" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 270, display: 'flex', justifyContent: 'center', transform: `scale(${mark})` }}><Mark size={280} bg={U.ink} fg="#fff" /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 590, textAlign: 'center', transform: `scale(${settle})` }}><Reveal at={14} dur={34}><span style={{ fontFamily: DISPLAY, fontSize: 380, lineHeight: 1.1, color: '#fff' }}>मुंशी</span></Reveal></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1050, textAlign: 'center', fontFamily: DISPLAY, fontStyle: 'italic', fontSize: 130, color: U.lime, opacity: ip(f, [30, 46], [0, 1]) }}>Munshi</div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1250, textAlign: 'center', opacity: ip(f, [42, 60], [0, 1]), transform: `translateY(${(1 - ip(f, [42, 62], [0, 1])) * 26}px)` }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 70, color: '#fff', lineHeight: 1.2 }}>आपके business का AI असिस्टेंट</div>
        <div style={{ fontFamily: BODY2, fontWeight: 400, fontSize: 44, color: 'rgba(255,255,255,.78)', marginTop: 16 }}>जो आपकी तरफ़ से call उठाता है।</div>
      </div>
    </AbsoluteFill>
  );
};

/* =================== S5: the call, written as it is spoken (paper + cobalt ledger) =================== */
const AUDIO0 = 20, FILE0 = 27;   // local frame where the audio starts; the frame in the recording it starts from (0.9 s)
const WRITE: { who: 'ai' | 'caller'; t0: number; t1: number; lines: string[] }[] = [
  { who: 'ai', t0: 23, t1: 179, lines: ['हेलो, शर्मा किराना।', 'मैं Munshi, यहाँ की', 'AI असिस्टेंट। जी बताइए?'] },
  { who: 'caller', t0: 191, t1: 233, lines: ['हाँ… भैया हैं क्या?'] },
  { who: 'ai', t0: 242, t1: 356, lines: ['वो अभी थोड़ा busy हैं।', 'मैं नोट कर लेती हूँ,', 'बताइए, क्या चाहिए था?'] },
  { who: 'caller', t0: 368, t1: 485, lines: ['अच्छा। वो… 10 किलो आटा,', 'और 2 किलो चीनी।'] },
];
const ORDER: { label: string; value: string; at: number }[] = [
  { label: 'ITEMS', value: 'आटा 10 kg · चीनी 2 kg', at: 458 },
  { label: 'WHEN', value: 'कल सुबह', at: 500 },
  { label: 'WHERE', value: 'घर पर · 21, मेन बाज़ार', at: 516 },
  { label: 'NAME', value: 'रमेश कुमार', at: 532 },
];
const STAMP_AT = 548;
const LINE_H = 56;
const Line: React.FC<{ text: string; p: number; col: string }> = ({ text, p, col }) => {
  const ref = useRef<HTMLDivElement>(null); const [w, setW] = useState(0);
  useLayoutEffect(() => { if (ref.current) setW(ref.current.scrollWidth); }, [text]);
  return (
    <div style={{ position: 'relative', height: LINE_H }}>
      <div ref={ref} style={{ position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', fontFamily: DISPLAY, fontSize: 46, lineHeight: `${LINE_H}px`, color: col, clipPath: `inset(-10% ${(1 - p) * 100}% -10% 0)` }}>{text}</div>
      {p > 0 && p < 1 && <div style={{ position: 'absolute', left: p * w - 2, top: 8, width: 4, height: 40, background: col }} />}
    </div>
  );
};
const Written: React.FC<{ w: (typeof WRITE)[number]; top: number }> = ({ w, top }) => {
  const f = useCurrentFrame();
  const total = w.lines.reduce((a, l) => a + l.length, 0); let acc = 0;
  const col = w.who === 'ai' ? '#fff' : U.lime;
  return (
    <div style={{ position: 'absolute', left: 0, top, width: 800 }}>
      <div style={{ position: 'absolute', left: -84, top: 6, width: 44, height: 44, borderRadius: 22, background: w.who === 'ai' ? U.ink : U.lime, color: w.who === 'ai' ? '#fff' : U.ink, display: 'grid', placeItems: 'center', fontFamily: w.who === 'ai' ? DISPLAY : BODY2, fontWeight: 600, fontSize: w.who === 'ai' ? 30 : 19, opacity: ip(f, [w.t0 - 4, w.t0 + 4], [0, 1]) }}>{w.who === 'ai' ? 'म' : 'RK'}</div>
      {w.lines.map((ln, i) => {
        const a0 = acc / total, a1 = (acc + ln.length) / total; acc += ln.length;
        const p = ip(f, [w.t0 + a0 * (w.t1 - w.t0), w.t0 + a1 * (w.t1 - w.t0)], [0, 1], (t) => t);
        return <Line key={i} text={ln} p={p} col={col} />;
      })}
    </div>
  );
};
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const ff = Math.min(call.env_ai.length - 1, f - AUDIO0 + FILE0);
  const speaker = WRITE.find((w) => f >= w.t0 - 2 && f <= w.t1 + 4)?.who;
  const lvl = speaker === 'ai' ? call.env_ai[ff] : speaker === 'caller' ? call.env_caller[ff] : 0;
  const push = ip(f, [0, 555], [0.97, 1.02], (t) => t);
  const stamp = ip(f, [STAMP_AT, STAMP_AT + 7], [0, 1], Easing.in(Easing.cubic));
  const shake = f >= STAMP_AT + 7 && f < STAMP_AT + 22 ? Math.sin(f * 3) * 9 * (1 - (f - STAMP_AT - 7) / 15) : 0;
  const tops = [0, 3, 4, 7].map((n, i) => n * LINE_H + i * 20);
  return (
    <AbsoluteFill>
      <Field kind="paper" />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 215, textAlign: 'center', lineHeight: 1.1 }}><Reveal at={4} dur={26}><span style={{ fontFamily: DISPLAY, fontSize: 104, color: U.ink }}>बात करता है,<br /><Em color={U.cobalt}>लिखता जाता है।</Em></span></Reveal></div>
      <Canvas draw={(c) => {
        const n = 46, w = 920 / n, x0 = 80, y0 = 500;
        for (let i = 0; i < n; i++) { const amp = speaker ? 0.12 + 0.88 * lvl * Math.abs(Math.sin(f * 0.45 + i * 0.7) * Math.cos(f * 0.19 + i * 1.3)) : 0.05; const h = Math.max(6, amp * 90); c.fillStyle = speaker === 'caller' ? U.ink : U.cobalt; c.globalAlpha = speaker ? 1 : 0.25; c.fillRect(x0 + i * w + 3, y0 - h / 2, w - 7, h); }
        c.globalAlpha = 1;
      }} />
      <Label color={speaker === 'caller' ? U.ink : U.cobalt} style={{ position: 'absolute', left: 80, top: 548, fontSize: 26, opacity: speaker ? 1 : 0.45 }}>{speaker === 'caller' ? 'Ramesh · caller' : speaker === 'ai' ? 'Munshi · AI assistant' : 'Live call'}</Label>
      <div style={{ position: 'absolute', left: 70, top: 590, width: 940, height: 1050, borderRadius: 30, transform: `perspective(2000px) rotateX(${ip(f, [0, 60], [12, 2])}deg) scale(${push}) translate(${shake}px, ${shake * 0.6}px)`, transformOrigin: '50% 40%', background: U.cobalt, backgroundImage: 'linear-gradient(rgba(255,255,255,.08) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.08) 2px,transparent 2px)', backgroundSize: '94px 94px', boxShadow: '0 50px 90px -30px rgba(11,11,15,.55)' }}>
        <div style={{ position: 'absolute', left: 60, top: 40, width: 820, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 500, fontSize: 26, letterSpacing: 3, color: 'rgba(255,255,255,.85)' }}><span>MUNSHI · खाता</span><span>7:42 PM</span></div>
        <div style={{ position: 'absolute', left: 150, top: 100 }}>{WRITE.map((w, i) => <Written key={i} w={w} top={tops[i]} />)}</div>
        <div style={{ position: 'absolute', left: 60, top: 705, width: 820, borderTop: '2px solid rgba(255,255,255,.5)' }}>
          <Label color={U.lime} style={{ fontSize: 24, height: 44, display: 'flex', alignItems: 'center' }}>Order · noted</Label>
          {ORDER.map((o, i) => { const k = ip(f, [o.at, o.at + 8], [0, 1]); return <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 16, height: 48, opacity: k, transform: `translateX(${(1 - k) * -24}px)` }}><span style={{ fontFamily: MONO, fontWeight: 500, fontSize: 21, letterSpacing: 2, color: 'rgba(255,255,255,.7)', width: 130 }}>{o.label}</span><span style={{ fontFamily: DISPLAY, fontSize: 42, color: '#fff', whiteSpace: 'nowrap' }}>{o.value}</span></div>; })}
        </div>
        <div style={{ position: 'absolute', right: 40, top: 945, transform: `rotate(-4deg) scale(${2.4 - 1.4 * stamp})`, opacity: stamp, background: U.lime, color: U.ink, borderRadius: 999, padding: '10px 40px 16px', fontFamily: DISPLAY, fontSize: 74, boxShadow: '0 20px 40px -16px rgba(11,11,15,.55)' }}>✓ नोट हो गया</div>
      </div>
      <Canvas draw={(c, fr) => {
        const k = fr - STAMP_AT; if (k < 7 || k > 40) return; const p = (k - 7) / 33;
        for (let i = 0; i < 40; i++) { const r = rng(900 + i); const a = r() * 6.28, d = (60 + r() * 380) * Easing.out(Easing.cubic)(p); c.fillStyle = r() > 0.5 ? `rgba(204,255,61,${(1 - p)})` : `rgba(255,255,255,${(1 - p)})`; c.fillRect(760 + Math.cos(a) * d, 1500 + Math.sin(a) * d * 0.7, 6 + r() * 6, 6 + r() * 6); }
      }} />
    </AbsoluteFill>
  );
};

/* =================== S6: the owner's phone flips to the caller's (cobalt, E06) =================== */
const Frame: React.FC<{ children: React.ReactNode; back?: boolean }> = ({ children, back }) => (
  <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: back ? 'rotateY(180deg)' : undefined, borderRadius: 90, padding: 12, background: U.ink, boxShadow: 'inset 0 0 0 3px #3a3a42, 0 60px 90px -30px rgba(11,11,15,.7)' }}>
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 78, overflow: 'hidden', background: back ? '#ECE5DD' : '#fff' }}><div style={{ position: 'absolute', top: 18, left: '50%', width: 150, height: 42, marginLeft: -75, borderRadius: 21, background: '#000', zIndex: 5 }} />{children}</div>
  </div>
);
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const flip = ip(f, [36, 74], [0, 1], Easing.inOut(Easing.cubic));
  const enter = useSpr(0, 18, 110);
  return (
    <AbsoluteFill>
      <Field kind="cobalt" />
      <div style={{ position: 'absolute', left: 50, right: 50, top: 230, textAlign: 'center', lineHeight: 1.1 }}><Reveal at={4} dur={26}><span style={{ fontFamily: DISPLAY, fontSize: 112, color: '#fff' }}>आपको <Em color={U.lime}>एक line।</Em><br />Caller को message।</span></Reveal></div>
      <div style={{ position: 'absolute', left: 250, top: 570, width: 580, height: 1090, perspective: 2600, transform: `translateY(${(1 - enter) * 500}px) scale(${1 + Math.sin(flip * Math.PI) * 0.06})` }}>
        <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${flip * 180}deg)` }}>
          <Frame>
            <div style={{ position: 'absolute', inset: 0, padding: '110px 34px 34px', color: U.ink, fontFamily: BODY2 }}>
              <div style={{ fontSize: 28, color: U.grey }}>शुभ संध्या</div><div style={{ fontFamily: DISPLAY, fontSize: 64, lineHeight: 1.1 }}>शर्मा जी</div>
              <div style={{ marginTop: 24, padding: 28, borderRadius: 36, background: U.cobalt, color: '#fff' }}><Label color="rgba(255,255,255,.85)" style={{ fontSize: 22, letterSpacing: 3 }}>Needs you</Label><div style={{ fontFamily: DISPLAY, fontSize: 150, lineHeight: 1 }}>1</div></div>
              <div style={{ marginTop: 22, padding: 26, borderRadius: 32, background: U.paper }}><div style={{ fontWeight: 600, fontSize: 38 }}>Ramesh Kumar</div><div style={{ fontSize: 30, lineHeight: 1.35, marginTop: 6, color: '#3d3d44' }}>10 kg आटा, 2 kg चीनी, कल सुबह, घर पर delivery।</div></div>
              <div style={{ marginTop: 26, padding: 26, borderRadius: 999, textAlign: 'center', background: U.ink, color: '#fff', fontWeight: 500, fontSize: 38 }}>Call back</div>
              <div style={{ marginTop: 18, display: 'grid', gap: 10 }}>
                <div style={{ padding: '12px 22px', borderRadius: 24, background: U.paper }}><div style={{ fontFamily: DISPLAY, fontSize: 34 }}>Good to know</div><div style={{ fontSize: 23, color: '#3d3d44' }}>Opening hours · WhatsApp sent</div></div>
                <div style={{ padding: '12px 22px', borderRadius: 24, boxShadow: 'inset 0 0 0 2px #DADAD5', color: U.grey }}><div style={{ fontFamily: DISPLAY, fontSize: 34 }}>Not worth it</div><div style={{ fontSize: 23 }}>Quick Loan Offer</div></div>
              </div>
            </div>
          </Frame>
          <Frame back>
            <div style={{ position: 'absolute', inset: 0, fontFamily: BODY2, color: '#111' }}>
              <div style={{ background: '#075E54', color: '#fff', padding: '96px 28px 22px', display: 'flex', gap: 18, alignItems: 'center' }}><div style={{ width: 74, height: 74, borderRadius: 37, background: U.ink, color: '#fff', display: 'grid', placeItems: 'center', fontFamily: DISPLAY, fontSize: 40 }}>श</div><div><div style={{ fontWeight: 600, fontSize: 36 }}>शर्मा किराना</div><div style={{ fontSize: 24, color: '#b5d9d2' }}>business · AI assistant</div></div></div>
              <div style={{ padding: 26 }}>
                <div style={{ background: '#fff', borderRadius: '8px 28px 28px 28px', padding: '22px 24px', fontSize: 31, lineHeight: 1.42, boxShadow: '0 1px 4px rgba(0,0,0,.2)' }}>नमस्ते रमेश जी! मैं शर्मा किराना का AI असिस्टेंट हूँ। आपकी call नोट हो गई है।
                  <div style={{ marginTop: 14, background: '#F0F7F4', borderRadius: 14, padding: '8px 14px', fontWeight: 600 }}>21, Main Bazaar</div>
                  <div style={{ marginTop: 8, background: '#F0F7F4', borderRadius: 14, padding: '8px 14px', fontWeight: 600 }}>8 am – 9 pm</div>
                </div>
                <div style={{ marginTop: 16, marginLeft: 'auto', width: 'fit-content', background: '#DCF8C6', borderRadius: '28px 8px 28px 28px', padding: '16px 24px', fontSize: 31 }}>ठीक है, धन्यवाद।</div>
              </div>
            </div>
          </Frame>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* =================== S7: the dust comes back (lime) =================== */
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const pts = useDust('₹650', 430, 960, 6, (r) => `hsl(240,12%,${4 + r() * 14}%)`);
  const form = ip(f, [8, 58], [0, 1], (t) => Easing.out(Easing.cubic)(t));
  return (
    <AbsoluteFill>
      <Field kind="lime" />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 250, textAlign: 'center' }}><Reveal at={4}><span style={{ fontFamily: DISPLAY, fontSize: 170, lineHeight: 1.1, color: U.ink }}>ऑर्डर <Em color={U.cobalt}>बच गया।</Em></span></Reveal></div>
      <DustCanvas pts={pts} form={form} gone={0} />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1290, textAlign: 'center', fontFamily: DISPLAY, fontSize: 84, color: U.ink, opacity: ip(f, [60, 80], [0, 1]) }}>एक call का फ़र्क़।</div>
      <ExTag />
    </AbsoluteFill>
  );
};

/* =================== S8: end card (ink) =================== */
const S8: React.FC = () => {
  const f = useCurrentFrame();
  const mark = useSpr(0, 12, 120);
  return (
    <AbsoluteFill>
      <Field kind="ink" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', transform: `scale(${mark})` }}><Mark size={230} bg={U.lime} fg={U.ink} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 570, textAlign: 'center', fontFamily: DISPLAY, fontSize: 230, lineHeight: 1.1, color: '#fff', opacity: ip(f, [8, 24], [0, 1]) }}>Munshi</div>
      <div style={{ position: 'absolute', left: 50, right: 50, top: 860, textAlign: 'center', opacity: ip(f, [20, 38], [0, 1]), fontFamily: DISPLAY, fontSize: 104, lineHeight: 1.18, color: '#fff' }}>आप busy हैं?<br /><Em color={U.lime}>मुंशी है ना।</Em></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1200, display: 'flex', justifyContent: 'center', opacity: ip(f, [34, 50], [0, 1]), transform: `scale(${0.85 + 0.15 * ip(f, [34, 54], [0, 1])})` }}><div style={{ background: U.lime, color: U.ink, fontFamily: BODY2, fontWeight: 600, fontSize: 56, padding: '26px 58px', borderRadius: 999 }}>Comment करें: MUNSHI</div></div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1370, textAlign: 'center', fontFamily: BODY2, fontWeight: 400, fontSize: 34, color: U.soft, lineHeight: 1.45, opacity: ip(f, [50, 66], [0, 1]) }}>Munshi AI असिस्टेंट है, और हर caller को बताता है।<br />नाम और रकम उदाहरण हैं।</div>
    </AbsoluteFill>
  );
};

/* =================== the film =================== */
const SFX = (at: number, file: string, volume = 0.5, dur = 60) => <Sequence key={`${file}${at}`} from={at} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/${file}`)} volume={volume} /></Sequence>;
const DUCK: [number, number][] = WRITE.map((w) => [T0.S5 + w.t0, T0.S5 + w.t1]);
const musicVol = (fr: number) => DUCK.reduce((v, [a, b]) => Math.min(v, interpolate(fr, [a - 14, a, b, b + 20], [0.75, 0.3, 0.3, 0.75], cl)), 0.75);

export const U1: React.FC = () => (
  <AbsoluteFill style={{ background: U.ink }}>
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
