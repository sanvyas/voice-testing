import React, { useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import call from './k4_call.json';
import { FONT } from './fonts4';

/* "Munshi, the scribe": a 42 s brand film. Identity: Ink & Cobalt, one type family (Anek Devanagari), flat-ish colour fields with a little tonal depth.
   Colour has a job: grey/white on ink = the order that is LOST; ink on lime = the order that is SAVED; cobalt = Munshi.
   Story: the viewer's own situation (busy at the counter, phone ringing) -> what it costs -> Munshi picks up -> the call is written live ->
   one line for the owner, one message for the caller -> the order is saved -> a question that invites a comment.
   Transitions are designed, not faded: the ringing button becomes the next scene (iris), the ledger card grows into the next scene (match cut),
   colour panels wipe. Ideas from the design-ideas library: E04 dust, E07 rush, E08 line-open headlines, E06 phone flip.
   The call is the recorded demo (synthetic voices); every name and rupee is an example. */

const U = { ink: '#0C0D12', ink2: '#14161F', paper: '#F4F3EF', cobalt: '#2A44FF', cobaltHi: '#4660FF', cobaltDeep: '#1C30CC', lime: '#CCFF3D', grey: '#5E5F69', soft: '#A3A6B5' };
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const eo = Easing.bezier(0.16, 1, 0.3, 1);          // arrive: fast start, long soft landing
const eio = Easing.bezier(0.7, 0, 0.2, 1);          // transitions: committed in and out
const ip = (f: number, a: [number, number], b: [number, number], e: (t: number) => number = eo) => interpolate(f, a, b, { ...cl, easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const useSpr = (delay = 0, damping = 14, stiffness = 170) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return spring({ frame: f - delay, fps, config: { damping, stiffness } }); };
const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* scene lengths and starts (frames at 30 fps). The music and sound effects are timed to these starts. */
const D = { S1: 105, S2: 135, S3: 75, S4: 90, S5: 555, S6: 90, S7: 105, S8: 120 };
const T0 = { S1: 0, S2: 105, S3: 240, S4: 315, S5: 405, S6: 960, S7: 1050, S8: 1155 };
export const filmDur = 1275;
const TR = 14;   // length of a transition, ending exactly on the next scene's first frame

/* type: one family. Hindi needs more leading than Latin; display sizes keep a touch of negative tracking. */
const T = (size: number, weight = 600, lh = 1.18): React.CSSProperties => ({ fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: lh, letterSpacing: '-0.012em' });

/* ---------------- building blocks ---------------- */
const Canvas: React.FC<{ draw: (c: CanvasRenderingContext2D, f: number) => void }> = ({ draw }) => {
  const ref = useRef<HTMLCanvasElement>(null); const f = useCurrentFrame();
  useLayoutEffect(() => { const c = ref.current!.getContext('2d')!; c.clearRect(0, 0, 1080, 1920); draw(c, f); });
  return <canvas ref={ref} width={1080} height={1920} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};
type FieldKind = 'paper' | 'ink' | 'cobalt' | 'lime';
const FIELD: Record<FieldKind, { bg: string; grid: string }> = {
  paper: { bg: 'radial-gradient(90% 55% at 50% 0%, #FFFFFF 0%, #F4F3EF 62%, #EBE9E2 100%)', grid: 'rgba(12,13,18,.055)' },
  ink: { bg: 'radial-gradient(85% 55% at 78% 0%, #1B1F33 0%, #0C0D12 68%)', grid: 'rgba(255,255,255,.05)' },
  cobalt: { bg: 'radial-gradient(115% 70% at 18% 0%, #4660FF 0%, #2A44FF 52%, #1C30CC 100%)', grid: 'rgba(255,255,255,.085)' },
  lime: { bg: 'radial-gradient(95% 60% at 50% 18%, #D9FF66 0%, #CCFF3D 62%, #C0F52E 100%)', grid: 'rgba(12,13,18,.085)' },
};
/** A colour field with a faint blueprint grid that drifts slowly and a fine film grain. */
const Field: React.FC<{ kind: FieldKind }> = ({ kind }) => {
  const f = useCurrentFrame(); const { bg, grid } = FIELD[kind];
  return (
    <AbsoluteFill style={{ background: bg }}>
      <AbsoluteFill style={{ opacity: ip(f, [0, 12], [0, 1]), backgroundImage: `linear-gradient(${grid} 2px,transparent 2px),linear-gradient(90deg,${grid} 2px,transparent 2px)`, backgroundSize: '108px 108px', backgroundPosition: `${f * 0.5}px ${f * 0.5}px` }} />
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile('img/noise.png')})`, opacity: kind === 'paper' ? 0.05 : 0.07, mixBlendMode: 'overlay' }} />
    </AbsoluteFill>
  );
};
/** E08: opens from a thin line. */
const Reveal: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number }> = ({ at, children, style, dur = 26 }) => {
  const f = useCurrentFrame(); const k = ip(f, [at, at + dur], [0, 1]); const inset = (1 - k) * 50 - k * 22;
  return <div style={{ clipPath: `inset(${inset}% -4% ${inset}% -4%)`, transform: `translateY(${(1 - k) * 30}px)`, opacity: Math.min(1, k * 3), ...style }}>{children}</div>;
};
/** A slow camera push so no frame is ever static. */
const Push: React.FC<{ children: React.ReactNode; dur: number; from?: number; to?: number; origin?: string }> = ({ children, dur, from = 1, to = 1.035, origin = '50% 45%' }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ transform: `scale(${ip(f, [0, dur], [from, to], (t) => t)})`, transformOrigin: origin }}>{children}</AbsoluteFill>;
};
/** The mark: a rounded square holding the Devanagari "म". */
const Mark: React.FC<{ size: number; bg: string; fg: string }> = ({ size, bg, fg }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.28, background: bg, color: fg, display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 600, fontSize: size * 0.6, lineHeight: 1, paddingBottom: size * 0.04, boxShadow: '0 30px 60px -24px rgba(12,13,18,.55)' }}>म</div>
);
const Handset: React.FC<{ size: number; color?: string }> = ({ size, color = '#fff' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path fill={color} d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" /></svg>
);
const Label: React.FC<{ children: React.ReactNode; color: string; style?: React.CSSProperties }> = ({ children, color, style }) => (
  <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 30, color, ...style }}>{children}</div>
);
const ExTag: React.FC<{ dark?: boolean; top?: number }> = ({ dark, top = 1540 }) => (
  <div style={{ position: 'absolute', left: 60, top, fontFamily: FONT, fontWeight: 600, fontSize: 28, color: dark ? '#fff' : U.ink, border: `2px solid ${dark ? 'rgba(255,255,255,.55)' : 'rgba(12,13,18,.5)'}`, padding: '8px 22px', borderRadius: 999 }}>उदाहरण · EXAMPLE</div>
);

/* ---------------- designed transitions: each ends fully covering the frame in the NEXT scene's colour ---------------- */
const Tr: React.FC<{ children: (k: number) => React.ReactNode }> = ({ children }) => { const f = useCurrentFrame(); return <AbsoluteFill>{children(ip(f, [0, TR - 1], [0, 1], eio))}</AbsoluteFill>; };
const Iris: React.FC<{ kind: FieldKind; cx: number; cy: number; r0: number }> = ({ kind, cx, cy, r0 }) => (
  <Tr>{(k) => { const r = lerp(r0, 1750, k); return <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: '50%', background: kind === 'ink' ? U.ink : kind === 'lime' ? U.lime : kind === 'cobalt' ? U.cobalt : U.paper }} />; }}</Tr>
);
const Wipe: React.FC<{ kind: FieldKind; from: 'bottom' | 'right' | 'top' }> = ({ kind, from }) => (
  <Tr>{(k) => {
    const rest = (1 - k) * 100;
    const clip = from === 'bottom' ? `inset(${rest}% 0 0 0)` : from === 'top' ? `inset(0 0 ${rest}% 0)` : `inset(0 0 0 ${rest}%)`;
    return <div style={{ position: 'absolute', inset: 0, clipPath: clip, background: FIELD[kind].bg }} />;
  }}</Tr>
);
/** Match cut: a rounded card grows into the full-screen next scene. */
const Grow: React.FC<{ kind: FieldKind; x: number; y: number; w: number; h: number; r: number }> = ({ kind, x, y, w, h, r }) => (
  <Tr>{(k) => <div style={{ position: 'absolute', left: lerp(x, 0, k), top: lerp(y, 0, k), width: lerp(w, 1080, k), height: lerp(h, 1920, k), borderRadius: lerp(r, 0, k), background: FIELD[kind].bg }} />}</Tr>
);

/* ---------------- dust (E04): text made of particles ---------------- */
type Pt = { hx: number; hy: number; sx: number; sy: number; ex: number; ey: number; s: number; ph: number; c: string };
function useDust(text: string, px: number, cy: number, step: number, shade: (r: () => number, yn: number) => string): Pt[] {
  const [pts, setPts] = useState<Pt[]>([]);
  useLayoutEffect(() => {
    const h = delayRender('dust');
    document.fonts.load(`700 ${px}px Anek`, text).then(() => {
      const off = document.createElement('canvas'); off.width = 1080; off.height = 700; const o = off.getContext('2d')!;
      o.font = `700 ${px}px ${FONT}`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#fff'; o.fillText(text, 540, 350);
      const d = o.getImageData(0, 0, 1080, 700).data; const r = rng(11); const P: Pt[] = [];
      for (let y = 0; y < 700; y += step) for (let x = 0; x < 1080; x += step) if (d[(y * 1080 + x) * 4 + 3] > 140) {
        const a = r() * 6.28, rr = 60 + r() * 520;
        P.push({ hx: x, hy: y + cy - 350, sx: r() * 1080, sy: r() * 1920, ex: Math.cos(a) * rr * 0.6 + 260 + r() * 360, ey: -90 - r() * 420 + Math.sin(a) * rr * 0.3, s: 3 + r() * 4, ph: r() * 6.28, c: shade(r, y / 700) });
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

/* =================== S1: the viewer's own situation (paper) =================== */
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const pop = useSpr(-4, 13, 150);
  const shake = f >= 12 ? Math.sin(f * 2.1) * 11 * (f % 30 < 20 ? 1 : 0.25) : 0;
  const cx = 540, cy = 1110;
  return (
    <AbsoluteFill>
      <Field kind="paper" />
      <Push dur={D.S1} from={1.02} to={1} origin="50% 58%">
        <Canvas draw={(c, fr) => {
          for (let i = 0; i < 4; i++) { const p = (((fr - 8) + i * 22) % 88) / 88; if (fr >= 8 && p >= 0) { c.strokeStyle = `rgba(42,68,255,${(1 - p) * 0.5})`; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, 150 + p * 330, 0, 6.28); c.stroke(); } }
        }} />
        <div style={{ position: 'absolute', left: cx - 150, top: cy - 150, width: 300, height: 300, borderRadius: 150, background: U.ink, display: 'grid', placeItems: 'center', transform: `scale(${pop}) rotate(${f > 88 ? 0 : shake}deg)`, boxShadow: '0 40px 70px -30px rgba(12,13,18,.6)' }}><Handset size={160} color={U.paper} /></div>
        <div style={{ position: 'absolute', left: 60, right: 60, top: 250, textAlign: 'center', color: U.ink }}>
          <Reveal at={-10} dur={16}><div style={T(132, 600, 1.16)}>Counter पर busy,</div></Reveal>
          <Reveal at={-2} dur={16}><div style={{ ...T(132, 600, 1.16), color: U.cobalt }}>फ़ोन बज रहा है।</div></Reveal>
        </div>
        <Label color={U.grey} style={{ position: 'absolute', left: 0, right: 0, top: 636, textAlign: 'center', fontSize: 32, opacity: ip(f, [10, 24], [0, 1]) }}>7:42 शाम · ग्राहक का call</Label>
        <ExTag />
      </Push>
    </AbsoluteFill>
  );
};

/* =================== S2: what it costs (ink): the lost order turns to dust =================== */
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const pts = useDust('₹650', 430, 930, 6, (r) => `hsl(0,0%,${72 + r() * 26}%)`);
  const form = Easing.out(Easing.cubic)(ip(f, [6, 40], [0, 1], (t) => t));
  const gone = ip(f, [66, 126], [0, 1], (t) => t);
  return (
    <AbsoluteFill>
      <Field kind="ink" />
      <Push dur={D.S2} from={1} to={1.03}>
        <div style={{ position: 'absolute', left: 60, right: 60, top: 255, textAlign: 'center', color: '#fff' }}><Reveal at={4}><div style={{ ...T(124, 600, 1.16), whiteSpace: 'nowrap' }}>आपने नहीं उठाया।</div></Reveal></div>
        <DustCanvas pts={pts} form={form} gone={gone} />
        <div style={{ position: 'absolute', left: 60, right: 60, top: 1290, textAlign: 'center', opacity: ip(f, [60, 80], [0, 1]), transform: `translateY(${(1 - ip(f, [60, 82], [0, 1])) * 30}px)` }}>
          <div style={{ ...T(84, 600, 1.2), color: '#fff' }}>Order बगल की दुकान<br />चला गया।</div>
          <Label color={U.soft} style={{ marginTop: 26 }}>7:50 शाम · − ₹650</Label>
        </div>
        <ExTag dark />
      </Push>
    </AbsoluteFill>
  );
};

/* =================== S3: the rush into the title (cobalt, E07) =================== */
const STREAKS = (() => { const r = rng(21); return Array.from({ length: 220 }, () => ({ a: r() * 6.28, v: 0.4 + r() * 1.6, o: r(), g: r() > 0.8 })); })();
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const flash = ip(f, [60, 74], [0, 1], eio);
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
      <AbsoluteFill style={{ background: `rgba(244,243,239,${flash})` }} />
    </AbsoluteFill>
  );
};

/* =================== S4: the title (cobalt) =================== */
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const mark = useSpr(2, 12, 110);
  return (
    <AbsoluteFill>
      <Field kind="cobalt" />
      <Push dur={D.S4} from={1.05} to={1}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center', transform: `scale(${mark})` }}><Mark size={250} bg={U.ink} fg="#fff" /></div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 580, textAlign: 'center', color: '#fff' }}><Reveal at={12} dur={32}><div style={{ ...T(400, 700, 1.15), letterSpacing: '-0.02em' }}>मुंशी</div></Reveal></div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1110, textAlign: 'center', ...T(112, 500, 1.1), color: U.lime, opacity: ip(f, [30, 46], [0, 1]), transform: `translateY(${(1 - ip(f, [30, 48], [0, 1])) * 16}px)` }}>Munshi</div>
        <div style={{ position: 'absolute', left: 60, right: 60, top: 1290, textAlign: 'center', opacity: ip(f, [42, 60], [0, 1]), transform: `translateY(${(1 - ip(f, [42, 62], [0, 1])) * 26}px)` }}>
          <div style={{ ...T(62, 500, 1.25), color: '#fff' }}>आपके business का AI असिस्टेंट</div>
          <div style={{ ...T(44, 400, 1.3), color: 'rgba(255,255,255,.88)', marginTop: 12 }}>जो आपकी तरफ़ से call उठाता है।</div>
        </div>
      </Push>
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
  { label: 'Items', value: 'आटा 10 kg · चीनी 2 kg', at: 452 },
  { label: 'When', value: 'कल सुबह', at: 474 },
  { label: 'Where', value: 'घर पर · 21, मेन बाज़ार', at: 490 },
  { label: 'Name', value: 'रमेश कुमार', at: 506 },
];
const STAMP_AT = 522;
const CARD = { x: 70, y: 590, w: 940, h: 1050, r: 30 };
const LINE_H = 56;
const Line: React.FC<{ text: string; p: number; col: string }> = ({ text, p, col }) => {
  const ref = useRef<HTMLDivElement>(null); const [w, setW] = useState(0);
  useLayoutEffect(() => { if (ref.current) setW(ref.current.scrollWidth); }, [text]);
  return (
    <div style={{ position: 'relative', height: LINE_H }}>
      <div ref={ref} style={{ position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', ...T(46, 500, 1), lineHeight: `${LINE_H}px`, color: col, clipPath: `inset(-10% ${(1 - p) * 100}% -10% 0)` }}>{text}</div>
      {p > 0 && p < 1 && <div style={{ position: 'absolute', left: p * w - 2, top: 9, width: 4, height: 38, borderRadius: 2, background: col }} />}
    </div>
  );
};
const Written: React.FC<{ w: (typeof WRITE)[number]; top: number }> = ({ w, top }) => {
  const f = useCurrentFrame();
  const total = w.lines.reduce((a, l) => a + l.length, 0); let acc = 0;
  const col = w.who === 'ai' ? '#fff' : U.lime;
  return (
    <div style={{ position: 'absolute', left: 0, top, width: 800 }}>
      <div style={{ position: 'absolute', left: -84, top: 6, width: 44, height: 44, borderRadius: 22, background: w.who === 'ai' ? U.ink : U.lime, color: w.who === 'ai' ? '#fff' : U.ink, display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 700, fontSize: w.who === 'ai' ? 26 : 17, opacity: ip(f, [w.t0 - 4, w.t0 + 4], [0, 1]) }}>{w.who === 'ai' ? 'म' : 'RK'}</div>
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
  const push = ip(f, [0, 540], [0.97, 1.0], (t) => t);
  const stamp = ip(f, [STAMP_AT, STAMP_AT + 7], [0, 1], Easing.in(Easing.cubic));
  const shake = f >= STAMP_AT + 7 && f < STAMP_AT + 22 ? Math.sin(f * 3) * 8 * (1 - (f - STAMP_AT - 7) / 15) : 0;
  const tops = [0, 3, 4, 7].map((n, i) => n * LINE_H + i * 20);
  const grow = ip(f, [D.S5 - TR, D.S5 - 1], [0, 1], eio);   // the real card grows into the next scene
  const rest = 1 - grow;
  return (
    <AbsoluteFill>
      <Field kind="paper" />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 215, textAlign: 'center', color: U.ink, opacity: rest }}><Reveal at={4}><div style={T(104, 600, 1.16)}>बात करता है,<br /><span style={{ color: U.cobalt }}>लिखता जाता है।</span></div></Reveal></div>
      <AbsoluteFill style={{ opacity: rest }}><Canvas draw={(c) => {
        const n = 46, w = 920 / n, x0 = 80, y0 = 500;
        for (let i = 0; i < n; i++) { const amp = speaker ? 0.12 + 0.88 * lvl * Math.abs(Math.sin(f * 0.45 + i * 0.7) * Math.cos(f * 0.19 + i * 1.3)) : 0.05; const h = Math.max(6, amp * 90); c.fillStyle = speaker === 'caller' ? U.ink : U.cobalt; c.globalAlpha = speaker ? 1 : 0.22; c.beginPath(); c.roundRect(x0 + i * w + 3, y0 - h / 2, w - 7, h, 3); c.fill(); }
        c.globalAlpha = 1;
      }} /></AbsoluteFill>
      <Label color={speaker === 'caller' ? U.ink : U.cobalt} style={{ position: 'absolute', left: 80, top: 548, fontSize: 24, opacity: (speaker ? 1 : 0.45) * rest }}>{speaker === 'caller' ? 'Ramesh · caller' : speaker === 'ai' ? 'Munshi · AI assistant' : 'Live call'}</Label>
      <div style={{ position: 'absolute', left: lerp(CARD.x, 0, grow), top: lerp(CARD.y, 0, grow), width: lerp(CARD.w, 1080, grow), height: lerp(CARD.h, 1920, grow), borderRadius: lerp(CARD.r, 0, grow), transform: `perspective(2000px) rotateX(${lerp(ip(f, [0, 60], [12, 2]), 0, grow)}deg) scale(${lerp(push, 1, grow)}) translate(${shake * rest}px, ${shake * 0.6 * rest}px)`, transformOrigin: '50% 40%', background: FIELD.cobalt.bg, boxShadow: `0 60px 90px -36px rgba(12,13,18,${0.6 * rest}), 0 2px 0 rgba(255,255,255,.18) inset` }}>
        <div style={{ position: 'absolute', inset: 0, opacity: rest }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: CARD.r, backgroundImage: 'linear-gradient(rgba(255,255,255,.08) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.08) 2px,transparent 2px)', backgroundSize: '94px 94px' }} />
        <div style={{ position: 'absolute', left: 60, top: 40, width: 820, display: 'flex', justifyContent: 'space-between', ...T(26, 600, 1), color: 'rgba(255,255,255,.92)' }}><span>Munshi · खाता</span><span>7:42 PM</span></div>
        <div style={{ position: 'absolute', left: 150, top: 100 }}>{WRITE.map((w, i) => <Written key={i} w={w} top={tops[i]} />)}</div>
        <div style={{ position: 'absolute', left: 60, top: 705, width: 820, borderTop: '2px solid rgba(255,255,255,.5)' }}>
          <Label color={U.lime} style={{ fontSize: 26, height: 44, display: 'flex', alignItems: 'center' }}>Order noted</Label>
          {ORDER.map((o, i) => { const k = ip(f, [o.at, o.at + 8], [0, 1]); return <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 16, height: 48, opacity: k, transform: `translateX(${(1 - k) * -24}px)` }}><span style={{ ...T(24, 600, 1), color: 'rgba(255,255,255,.82)', width: 130 }}>{o.label}</span><span style={{ ...T(40, 500, 1.1), color: '#fff', whiteSpace: 'nowrap' }}>{o.value}</span></div>; })}
        </div>
        <div style={{ position: 'absolute', right: 40, top: 945, transform: `rotate(-3deg) scale(${2.4 - 1.4 * stamp})`, opacity: stamp, background: U.lime, color: U.ink, borderRadius: 999, padding: '10px 40px 14px', ...T(66, 700, 1.1), boxShadow: '0 22px 40px -16px rgba(12,13,18,.6)' }}>✓ नोट हो गया</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* =================== S6: the owner's phone flips to the caller's (cobalt, E06) =================== */
const Frame: React.FC<{ children: React.ReactNode; back?: boolean }> = ({ children, back }) => (
  <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: back ? 'rotateY(180deg)' : undefined, borderRadius: 90, padding: 12, background: U.ink, boxShadow: 'inset 0 0 0 3px #3a3d4a, 0 70px 90px -30px rgba(12,13,18,.75)' }}>
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 78, overflow: 'hidden', background: back ? '#ECE5DD' : '#fff' }}><div style={{ position: 'absolute', top: 18, left: '50%', width: 150, height: 42, marginLeft: -75, borderRadius: 21, background: '#000', zIndex: 5 }} />{children}</div>
  </div>
);
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const flip = ip(f, [36, 74], [0, 1], Easing.inOut(Easing.cubic));
  const enter = useSpr(0, 18, 110);
  const float = Math.sin(f / 14) * 6;
  return (
    <AbsoluteFill>
      <Field kind="cobalt" />
      <div style={{ position: 'absolute', left: 50, right: 50, top: 230, textAlign: 'center', color: '#fff' }}><Reveal at={4}><div style={T(108, 600, 1.16)}>आपको <span style={{ color: U.lime }}>एक line।</span><br />Caller को message।</div></Reveal></div>
      <div style={{ position: 'absolute', left: 250, top: 570, width: 580, height: 1090, perspective: 2600, transform: `translateY(${(1 - enter) * 500 + float}px) scale(${1 + Math.sin(flip * Math.PI) * 0.06})` }}>
        <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${flip * 180}deg)` }}>
          <Frame>
            <div style={{ position: 'absolute', inset: 0, padding: '98px 30px 30px', color: U.ink, fontFamily: FONT }}>
              <div style={{ fontSize: 26, color: U.grey }}>शुभ संध्या</div><div style={T(56, 600, 1.12)}>शर्मा जी</div>
              <div style={{ marginTop: 16, padding: '20px 26px', borderRadius: 34, background: U.cobalt, color: '#fff' }}><Label color="rgba(255,255,255,.9)" style={{ fontSize: 21 }}>Needs you</Label><div style={{ ...T(112, 600, 1), marginTop: 4 }}>1</div></div>
              <div style={{ marginTop: 14, padding: '20px 24px', borderRadius: 30, background: '#F4F3EF' }}><div style={{ fontWeight: 600, fontSize: 36 }}>Ramesh Kumar</div><div style={{ fontSize: 28, lineHeight: 1.35, marginTop: 4, color: '#3d3f4a' }}>10 kg आटा, 2 kg चीनी, कल सुबह, घर पर delivery।</div></div>
              <div style={{ marginTop: 16, padding: 20, borderRadius: 999, textAlign: 'center', background: U.ink, color: '#fff', fontWeight: 500, fontSize: 36 }}>Call back</div>
              <div style={{ marginTop: 14, display: 'grid', gap: 8 }}>
                <div style={{ padding: '12px 22px', borderRadius: 24, background: '#F4F3EF' }}><div style={{ fontWeight: 600, fontSize: 30 }}>Good to know</div><div style={{ fontSize: 23, color: '#3d3f4a' }}>Opening hours · WhatsApp sent</div></div>
                <div style={{ padding: '12px 22px', borderRadius: 24, boxShadow: 'inset 0 0 0 2px #DADAD5', color: U.grey }}><div style={{ fontWeight: 600, fontSize: 30 }}>Not worth it</div><div style={{ fontSize: 23 }}>Quick Loan Offer</div></div>
              </div>
            </div>
          </Frame>
          <Frame back>
            <div style={{ position: 'absolute', inset: 0, fontFamily: FONT, color: '#111' }}>
              <div style={{ background: '#075E54', color: '#fff', padding: '96px 28px 22px', display: 'flex', gap: 18, alignItems: 'center' }}><div style={{ width: 74, height: 74, borderRadius: 37, background: U.ink, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 600, fontSize: 38 }}>श</div><div><div style={{ fontWeight: 600, fontSize: 36 }}>शर्मा किराना</div><div style={{ fontSize: 24, color: '#b5d9d2' }}>business · AI assistant</div></div></div>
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
  const pts = useDust('₹650', 430, 960, 6, (r) => `hsl(232,24%,${5 + r() * 14}%)`);
  const form = ip(f, [6, 56], [0, 1], (t) => Easing.out(Easing.cubic)(t));
  return (
    <AbsoluteFill>
      <Field kind="lime" />
      <Push dur={D.S7} from={1} to={1.03}>
        <div style={{ position: 'absolute', left: 60, right: 60, top: 255, textAlign: 'center', color: U.ink }}><Reveal at={4}><div style={T(160, 600, 1.16)}>ऑर्डर <span style={{ color: U.cobaltDeep }}>बच गया।</span></div></Reveal></div>
        <DustCanvas pts={pts} form={form} gone={0} />
        <div style={{ position: 'absolute', left: 60, right: 60, top: 1290, textAlign: 'center', ...T(84, 600, 1.2), color: U.ink, opacity: ip(f, [60, 80], [0, 1]), transform: `translateY(${(1 - ip(f, [60, 82], [0, 1])) * 24}px)` }}>एक call का फ़र्क़।</div>
        <ExTag />
      </Push>
    </AbsoluteFill>
  );
};

/* =================== S8: end card with a question that invites a comment (ink) =================== */
const S8: React.FC = () => {
  const f = useCurrentFrame();
  const mark = useSpr(0, 12, 120);
  return (
    <AbsoluteFill>
      <Field kind="ink" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', transform: `scale(${mark})` }}><Mark size={200} bg={U.lime} fg={U.ink} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', ...T(210, 600, 1.1), color: '#fff', opacity: ip(f, [8, 24], [0, 1]) }}>Munshi</div>
      <div style={{ position: 'absolute', left: 50, right: 50, top: 740, textAlign: 'center', opacity: ip(f, [18, 36], [0, 1]), transform: `translateY(${(1 - ip(f, [18, 38], [0, 1])) * 24}px)`, ...T(104, 600, 1.16), color: '#fff' }}>आप busy हैं?<br /><span style={{ color: U.lime }}>मुंशी है ना।</span></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1090, display: 'flex', justifyContent: 'center', opacity: ip(f, [32, 48], [0, 1]), transform: `scale(${0.88 + 0.12 * ip(f, [32, 52], [0, 1])})` }}><div style={{ background: U.lime, color: U.ink, ...T(56, 700, 1.1), padding: '26px 58px 30px', borderRadius: 999 }}>Comment करें: MUNSHI</div></div>
      <div style={{ position: 'absolute', left: 70, right: 70, top: 1270, textAlign: 'center', ...T(46, 500, 1.35), color: '#fff', opacity: ip(f, [46, 62], [0, 1]) }}>रोज़ कितने call miss होते हैं?<br />नीचे लिखिए।</div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1448, textAlign: 'center', ...T(30, 400, 1.45), color: U.soft, opacity: ip(f, [60, 76], [0, 1]) }}>Munshi AI असिस्टेंट है, और हर caller को बताता है। नाम और रकम उदाहरण हैं।</div>
    </AbsoluteFill>
  );
};

/* =================== the film =================== */
const SFX = (at: number, file: string, volume = 0.5, dur = 60) => <Sequence key={`${file}${at}`} from={at} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/${file}`)} volume={volume} /></Sequence>;
const DUCK: [number, number][] = WRITE.map((w) => [T0.S5 + w.t0, T0.S5 + w.t1]);
const musicVol = (fr: number) => DUCK.reduce((v, [a, b]) => Math.min(v, interpolate(fr, [a - 14, a, b, b + 20], [0.75, 0.3, 0.3, 0.75], cl)), 0.75);
const FadeOut: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill style={{ background: U.ink, opacity: ip(f, [0, 13], [0, 1], (t) => t) }} />; };

export const U1: React.FC = () => (
  <AbsoluteFill style={{ background: U.ink }}>
    {/* scenes: hard cuts; the transitions below hide every cut */}
    <Sequence from={T0.S1} durationInFrames={D.S1}><S1 /></Sequence>
    <Sequence from={T0.S2} durationInFrames={D.S2}><S2 /></Sequence>
    <Sequence from={T0.S3} durationInFrames={D.S3}><S3 /></Sequence>
    <Sequence from={T0.S4} durationInFrames={D.S4}><S4 /></Sequence>
    <Sequence from={T0.S5} durationInFrames={D.S5}><S5 /></Sequence>
    <Sequence from={T0.S6} durationInFrames={D.S6}><S6 /></Sequence>
    <Sequence from={T0.S7} durationInFrames={D.S7}><S7 /></Sequence>
    <Sequence from={T0.S8} durationInFrames={D.S8}><S8 /></Sequence>

    {/* transitions (each ends on the first frame of the next scene) */}
    <Sequence from={T0.S2 - TR} durationInFrames={TR}><Iris kind="ink" cx={540} cy={1110} r0={150} /></Sequence>
    <Sequence from={T0.S3 - TR} durationInFrames={TR}><Wipe kind="cobalt" from="bottom" /></Sequence>
    <Sequence from={T0.S5 - TR} durationInFrames={TR}><Wipe kind="paper" from="right" /></Sequence>
    <Sequence from={T0.S7 - TR} durationInFrames={TR}><Iris kind="lime" cx={540} cy={1115} r0={20} /></Sequence>
    <Sequence from={T0.S8 - TR} durationInFrames={TR}><Wipe kind="ink" from="top" /></Sequence>
    <Sequence from={filmDur - 14} durationInFrames={14}><FadeOut /></Sequence>

    <Audio src={staticFile('sfx/film-music.wav')} volume={musicVol} />
    <Sequence from={T0.S5 + AUDIO0} durationInFrames={490} layout="none"><Audio src={staticFile('voice/k4_call.wav')} startFrom={FILE0} endAt={FILE0 + 480} volume={1} /></Sequence>
    {SFX(2, 'ring.wav', 0.5, 40)}{SFX(40, 'ring.wav', 0.4, 40)}
    {SFX(T0.S2 - TR, 'whoosh.wav', 0.35, 30)}{SFX(T0.S2 + 66, 'whoosh.wav', 0.35, 50)}{SFX(T0.S3 - TR, 'whoosh.wav', 0.3, 30)}{SFX(T0.S3 + 4, 'whoosh.wav', 0.5, 70)}{SFX(T0.S4, 'thump.wav', 0.9, 40)}
    {SFX(T0.S5 - TR, 'whoosh.wav', 0.3, 30)}
    {[ORDER[0].at, ORDER[1].at, ORDER[2].at, ORDER[3].at].map((a) => SFX(T0.S5 + a, 'tick.wav', 0.5, 20))}
    {SFX(T0.S5 + STAMP_AT + 6, 'thump.wav', 1, 40)}{SFX(T0.S5 + STAMP_AT + 10, 'ding.wav', 0.5, 50)}
    {SFX(T0.S6 - TR, 'whoosh.wav', 0.4, 30)}{SFX(T0.S6 + 34, 'whoosh.wav', 0.4, 40)}{SFX(T0.S7 - TR, 'whoosh.wav', 0.35, 30)}{SFX(T0.S7 + 56, 'ding.wav', 0.6, 50)}{SFX(T0.S8 - TR, 'whoosh.wav', 0.3, 30)}{SFX(T0.S8 + 32, 'ding.wav', 0.5, 50)}
  </AbsoluteFill>
);
