import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Badge, Bg, C, EndCard, Logo } from './ui';
import { BODY, FONT } from './fonts';
import { Handset, KW, Light } from './reels5';

/* K2: "What Munshi does", in the order the owner cares about.
   Munshi picks up, talks, sorts, notes the order, and sends the caller a WhatsApp message.
   One story (Sharma Kirana, Ramesh's order). Every name, number and line is an example (उदाहरण).
   30 fps, 120 BPM: one bar = 60 frames. Timeline (frames):
   A hook 0-48 | B product reveal 48-120 | C picks up + talks 120-300 | D sorts 300-480 | E notes the order 480-600 | F WhatsApp 600-720 | G end card 720-870 */

export const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const eo = Easing.bezier(0.16, 1, 0.3, 1);
export const ip = (f: number, a: [number, number], b: [number, number], easing: (t: number) => number = eo) => interpolate(f, a, b, { ...cl, easing });
export const useSpr = (delay = 0, damping = 14, stiffness = 170) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, stiffness } });
};

/* ---------- scene plumbing ---------- */
export const RevealMask: React.FC<{ children: React.ReactNode; enabled?: boolean; at?: string; len?: number }> = ({ children, enabled = true, at = '50% 78%', len = 16 }) => {
  const f = useCurrentFrame();
  const r = enabled ? ip(f, [0, len], [0, 2400], Easing.out(Easing.cubic)) : 2400;
  return <AbsoluteFill style={{ clipPath: `circle(${r}px at ${at})` }}>{children}</AbsoluteFill>;
};
export const Scene: React.FC<{ from: number; dur: number; reveal?: boolean; children: React.ReactNode }> = ({ from, dur, reveal = true, children }) => (
  <Sequence from={from} durationInFrames={dur}><RevealMask enabled={reveal}>{children}</RevealMask></Sequence>
);
export const Glow: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: `radial-gradient(760px 640px at ${50 + 28 * Math.sin(f / 70)}% ${62 + 10 * Math.cos(f / 55)}%, rgba(31,163,122,.30), transparent 70%)` }} />;
};

/* ---------- the five-step tracker (always tells the viewer where we are) ---------- */
const STEPS: [string, number, number, number][] = [
  ['उठाता है', 120, 165, 250], ['बात करता है', 165, 300, 300], ['छाँटता है', 300, 480, 255], ['नोट करता है', 480, 600, 290], ['WhatsApp भेजता है', 600, 720, 360],
];
const Tracker: React.FC<{ light: boolean }> = ({ light }) => {
  const f = useCurrentFrame();
  const vis = Math.min(ip(f, [120, 134], [0, 1]), ip(f, [714, 726], [1, 0]));
  if (vis <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 84, display: 'flex', justifyContent: 'center', gap: 12, opacity: vis, transform: `translateY(${(1 - vis) * -30}px)` }}>
      {STEPS.map(([label, s, e, w], i) => {
        const a = interpolate(f, [s, s + 10, e, e + 10], [0, 1, 1, 0], cl);
        const done = f >= e + 4;
        const bg = a > 0.5 ? (light ? C.ink : C.mint) : done ? (light ? C.green : C.green2) : light ? 'rgba(15,31,27,.07)' : 'rgba(255,255,255,.10)';
        const fg = a > 0.5 ? (light ? '#fff' : C.ink) : done ? '#fff' : light ? C.muted : 'rgba(255,255,255,.65)';
        return (
          <div key={label} style={{ height: 62, width: 62 + a * w, borderRadius: 31, background: bg, border: `3px solid ${a > 0.5 || done ? 'transparent' : light ? 'rgba(15,31,27,.18)' : 'rgba(255,255,255,.25)'}`, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 800, fontSize: 31 }}>
            <span>{done && a < 0.5 ? '✓' : i + 1}</span>
            <span style={{ width: a * (w - 40), opacity: a, marginLeft: a * 12, overflow: 'hidden' }}>{label}</span>
          </div>
        );
      })}
    </div>
  );
};

const ExTag: React.FC<{ light: boolean }> = ({ light }) => {
  const f = useCurrentFrame();
  const o = ip(f, [714, 726], [1, 0]);
  return <div style={{ position: 'absolute', right: 36, top: 100, opacity: o, background: light ? '#FFE9BF' : 'rgba(255,176,32,.18)', border: '2px solid #FFB020', color: light ? '#7A4B00' : '#FFD27A', fontFamily: BODY, fontWeight: 700, fontSize: 27, padding: '6px 18px', borderRadius: 999 }}>उदाहरण</div>;
};

/* ---------- a big phone ---------- */
const PW = 700, PH = 1200;
export const PhoneFrame: React.FC<{ children: React.ReactNode; top?: number; delay?: number }> = ({ children, top = 470, delay = 0 }) => {
  const f = useCurrentFrame();
  const s = useSpr(delay, 20, 105);
  const fy = Math.sin(f / 24) * 6;
  return (
    <div style={{ position: 'absolute', left: (1080 - PW) / 2, top, width: PW, height: PH, borderRadius: 96, background: '#05100C', padding: 16, boxShadow: '0 50px 110px rgba(0,0,0,.6), 0 0 0 3px #26433A, 0 0 130px rgba(31,163,122,.28)', transform: `translateY(${(1 - s) * 560 + fy}px) perspective(2400px) rotateX(${(1 - s) * 16}deg)`, opacity: Math.min(1, s * 2.2), transformOrigin: '50% 40%' }}>
      <div style={{ position: 'relative', width: PW - 32, height: PH - 32, borderRadius: 80, overflow: 'hidden', background: C.ground, fontFamily: BODY }}>
        <div style={{ position: 'absolute', top: 16, left: (PW - 32) / 2 - 70, width: 140, height: 38, borderRadius: 19, background: '#05100C', zIndex: 30 }} />
        {children}
      </div>
    </div>
  );
};

/* ---------- small icons ---------- */
export const Check: React.FC<{ size?: number; bg?: string }> = ({ size = 38, bg = C.green2 }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: bg, display: 'grid', placeItems: 'center', flex: 'none' }}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);
export const Pin: React.FC<{ color?: string }> = ({ color = C.green }) => <svg width="34" height="34" viewBox="0 0 24 24"><path fill={color} d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" /></svg>;
export const Clock: React.FC<{ color?: string }> = ({ color = C.green }) => <svg width="34" height="34" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="none" stroke={color} strokeWidth="2.4" /><path d="M12 6.5V12l3.6 2.2" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" /></svg>;
export const WaIcon: React.FC<{ size?: number }> = ({ size = 56 }) => <div style={{ width: size, height: size, borderRadius: size * 0.28, background: '#25D366', display: 'grid', placeItems: 'center', flex: 'none' }}><Handset size={size * 0.62} /></div>;

/* =================== A: hook =================== */
export const MissedCard: React.FC<{ name: string; at: number; i: number }> = ({ name, at, i }) => {
  const s = useSpr(at, 15, 190);
  return (
    <div style={{ position: 'absolute', left: 90, right: 90, top: 540 + i * 134, height: 116, borderRadius: 32, background: 'rgba(255,255,255,.09)', border: '2px solid rgba(255,255,255,.16)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px', transform: `translateX(${(1 - s) * 900}px) scale(${0.96 + 0.04 * s})`, opacity: Math.min(1, s * 2) }}>
      <div style={{ width: 66, height: 66, borderRadius: 33, background: '#E5484D', display: 'grid', placeItems: 'center' }}><div style={{ transform: 'rotate(135deg)' }}><Handset size={38} /></div></div>
      <div style={{ flex: 1 }}><div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 42, color: '#fff' }}>{name}</div><div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 28, color: '#FF9C9C' }}>Missed call</div></div>
      <div style={{ width: 18, height: 18, borderRadius: 9, background: '#E5484D' }} />
    </div>
  );
};
const SceneA: React.FC = () => {
  const f = useCurrentFrame();
  const shake = Math.sin(f * 1.9) * 14 * (f % 24 < 17 ? 1 : 0.25);
  const pill = useSpr(34, 12, 220);
  return (
    <AbsoluteFill>
      <Bg /><Glow />
      <KW words={[['काम में हैं,', false], ['call कौन उठाए?', true]]} size={100} top={170} dark align="center" step={5} />
      {['Ramesh Kumar', 'अनजान नंबर', 'सप्लायर', 'Sunita ji'].map((n, i) => <MissedCard key={n} name={n} at={4 + i * 8} i={i} />)}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1100, display: 'flex', justifyContent: 'center', transform: `scale(${0.5 + 0.5 * pill})`, opacity: Math.min(1, pill * 2) }}>
        <div style={{ background: '#C62828', color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 44, padding: '14px 40px', borderRadius: 999, boxShadow: '0 10px 40px rgba(198,40,40,.5)' }}>4 missed calls</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1280, display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'relative', width: 240, height: 240 }}>
          {[0, 1, 2].map((k) => { const p = ((f + k * 14) % 42) / 42; return <div key={k} style={{ position: 'absolute', left: 120 - (120 + p * 190), top: 120 - (120 + p * 190), width: 240 + p * 380, height: 240 + p * 380, borderRadius: '50%', border: '4px solid rgba(142,240,198,.7)', opacity: (1 - p) * 0.6 }} />; })}
          <div style={{ position: 'absolute', inset: 0, borderRadius: 120, background: `linear-gradient(145deg, ${C.green2}, ${C.green})`, display: 'grid', placeItems: 'center', boxShadow: '0 20px 60px rgba(31,163,122,.5)', transform: `rotate(${shake}deg)` }}><Handset size={130} /></div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* =================== B: product reveal =================== */
const SceneB: React.FC = () => {
  const f = useCurrentFrame();
  const s = useSpr(0, 10, 130);
  const word = useSpr(10, 14, 170);
  const l2 = useSpr(20, 16, 170);
  const l3 = useSpr(26, 14, 170);
  const l4 = useSpr(40, 18, 150);
  return (
    <AbsoluteFill>
      <Bg /><Glow />
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i / 16) * Math.PI * 2; const d = ip(f, [0, 30], [60, 430 + (i % 3) * 70]); const o = ip(f, [0, 8, 34], [0, 1, 0]);
        return <div key={i} style={{ position: 'absolute', left: 540 + Math.cos(a) * d - 9, top: 620 + Math.sin(a) * d - 9, width: 18, height: 18, borderRadius: 9, background: i % 2 ? C.mint : '#FFB020', opacity: o }} />;
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 410, display: 'flex', justifyContent: 'center', transform: `scale(${s})`, opacity: Math.min(1, s * 2) }}>
        <div style={{ filter: 'drop-shadow(0 0 70px rgba(142,240,198,.55))' }}><Logo size={420} /></div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 200, color: '#fff', letterSpacing: -4, transform: `translateY(${(1 - word) * 60}px)`, opacity: Math.min(1, word * 1.6) }}>Munshi</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1130, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 60, color: C.mint, transform: `translateY(${(1 - l2) * 40}px)`, opacity: Math.min(1, l2 * 1.6) }}>आपके business का</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1215, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 140, color: '#fff', lineHeight: 1.1, transform: `scale(${0.8 + 0.2 * l3})`, opacity: Math.min(1, l3 * 1.6) }}><span style={{ color: C.mint }}>AI</span> असिस्टेंट</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1430, textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 52, color: '#D5E4DE', opacity: Math.min(1, l4 * 1.6), transform: `translateY(${(1 - l4) * 30}px)` }}>जो आपकी तरफ़ से call उठाता है।</div>
    </AbsoluteFill>
  );
};

/* =================== C: picks up and talks =================== */
const CallScreen: React.FC = () => {
  const f = useCurrentFrame();
  const secs = Math.round(ip(f, [0, 36], [14, 20], Easing.linear));
  const answered = f >= 38;
  const banner = ip(f, [38, 50], [-220, 0]);
  const shake = Math.sin(f * 1.7) * 10 * (answered ? 0 : 1);
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg,#1B5C48 0%,#0F1F1B 72%)' }}>
      {!answered && <div style={{ position: 'absolute', top: 110, width: '100%', textAlign: 'center', color: '#B9D3CB', fontFamily: BODY, fontSize: 30, fontWeight: 600 }}>Sharma Kirana · incoming call</div>}
      <div style={{ position: 'absolute', top: 250, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'relative', width: 230, height: 230 }}>
          {!answered && [0, 1].map((k) => { const p = ((f + k * 18) % 36) / 36; return <div key={k} style={{ position: 'absolute', left: -p * 80, top: -p * 80, width: 230 + p * 160, height: 230 + p * 160, borderRadius: '50%', border: '3px solid rgba(142,240,198,.6)', opacity: 1 - p }} />; })}
          <div style={{ width: 230, height: 230, borderRadius: 115, background: C.green2, display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 84, color: '#fff' }}>RK</div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 530, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 68, color: '#fff' }}>Ramesh Kumar</div>
      <div style={{ position: 'absolute', top: 625, width: '100%', textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 38, color: '#B9D3CB' }}>बज रहा है… 0:{String(secs).padStart(2, '0')}</div>
      {f >= 30 && <div style={{ position: 'absolute', top: 715, left: 40, right: 40, textAlign: 'center', fontFamily: BODY, fontWeight: 700, fontSize: 36, color: '#FFD27A', opacity: ip(f, [30, 40], [0, 1]) }}>20 सेकंड तक किसी ने नहीं उठाया</div>}
      <div style={{ position: 'absolute', bottom: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 190 }}>
        <div style={{ width: 130, height: 130, borderRadius: 65, background: '#E5484D', display: 'grid', placeItems: 'center' }}><div style={{ transform: 'rotate(135deg)' }}><Handset size={70} /></div></div>
        <div style={{ width: 130, height: 130, borderRadius: 65, background: '#25D366', display: 'grid', placeItems: 'center', transform: `rotate(${shake}deg)` }}><Handset size={70} /></div>
      </div>
      <div style={{ position: 'absolute', top: 70, left: 24, right: 24, height: 128, borderRadius: 40, background: C.mint, display: 'flex', alignItems: 'center', gap: 22, padding: '0 30px', transform: `translateY(${banner}px)`, zIndex: 40, boxShadow: '0 20px 50px rgba(0,0,0,.35)' }}>
        <Check size={64} bg={C.green} />
        <div><div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.ink }}>Munshi (AI) ने उठाया</div><div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 28, color: '#0B5A43' }}>आपकी तरफ़ से बात शुरू</div></div>
      </div>
    </AbsoluteFill>
  );
};

const Dots: React.FC<{ ai?: boolean }> = ({ ai }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ alignSelf: ai ? 'flex-end' : 'flex-start', background: ai ? C.green : '#fff', borderRadius: 34, padding: '22px 30px', display: 'flex', gap: 11, boxShadow: '0 2px 10px rgba(15,31,27,.12)' }}>
      {[0, 1, 2].map((i) => { const b = Math.abs(Math.sin(f / 4.5 - i * 0.9)); return <div key={i} style={{ width: 15, height: 15, borderRadius: 8, background: ai ? '#fff' : '#9AA9A4', opacity: 0.45 + 0.55 * b, transform: `translateY(${-b * 9}px)` }} />; })}
    </div>
  );
};
const Msg: React.FC<{ ai?: boolean; at: number; children: React.ReactNode }> = ({ ai, at, children }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < at - 14) return null;
  if (f < at) return <Dots ai={ai} />;
  const s = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 210 } });
  return (
    <div style={{ alignSelf: ai ? 'flex-end' : 'flex-start', maxWidth: 560, background: ai ? C.green : '#fff', color: ai ? '#fff' : C.ink, borderRadius: 34, borderBottomRightRadius: ai ? 8 : 34, borderBottomLeftRadius: ai ? 34 : 8, padding: '20px 28px', fontFamily: BODY, fontWeight: 600, fontSize: 38, lineHeight: 1.42, boxShadow: '0 2px 10px rgba(15,31,27,.14)', transform: `scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 2), transformOrigin: ai ? 'right bottom' : 'left bottom' }}>
      {ai && <div style={{ display: 'inline-block', background: 'rgba(255,255,255,.2)', borderRadius: 999, padding: '2px 16px', fontSize: 24, fontWeight: 800, marginBottom: 8 }}>AI · Munshi</div>}
      <div>{children}</div>
    </div>
  );
};
const Wave: React.FC<{ speaking: number }> = ({ speaking }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 56 }}>
      {Array.from({ length: 11 }).map((_, i) => { const h = 8 + (6 + 38 * speaking) * Math.abs(Math.sin(f * 0.42 + i * 0.75) * Math.cos(f * 0.17 + i)); return <div key={i} style={{ width: 8, height: h, borderRadius: 4, background: speaking > 0.5 ? C.mint : 'rgba(255,255,255,.4)' }} />; })}
    </div>
  );
};
const ChatScreen: React.FC = () => {
  const f = useCurrentFrame();
  const w1 = interpolate(f, [16, 20, 42, 46], [0, 1, 1, 0], cl);
  const w2 = interpolate(f, [78, 82, 102, 106], [0, 1, 1, 0], cl);
  const speaking = Math.max(w1, w2);
  const foot = useSpr(128, 15, 180);
  return (
    <AbsoluteFill style={{ background: C.ground }}>
      <div style={{ height: 250, background: 'linear-gradient(180deg,#17503F,#0F1F1B)', padding: '78px 30px 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 76, height: 76, borderRadius: 38, background: C.green2, display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 30, color: '#fff' }}>RK</div>
          <div><div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: '#fff', whiteSpace: 'nowrap' }}>Ramesh Kumar</div><div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 26, whiteSpace: 'nowrap', color: speaking > 0.5 ? C.mint : '#B9D3CB' }}>{speaking > 0.5 ? 'Munshi बोल रहा है…' : 'Munshi सुन रहा है…'}</div></div>
          <div style={{ marginLeft: 'auto' }}><Wave speaking={speaking} /></div>
        </div>
      </div>
      <div style={{ padding: '34px 24px', display: 'flex', flexDirection: 'column', gap: 28 }}>
        <Msg ai at={16}>नमस्ते! मैं Munshi, शर्मा किराना का AI असिस्टेंट हूँ। बताइए, क्या चाहिए?</Msg>
        <Msg at={48}>10 kg आटा और 2 kg चीनी, कल सुबह।</Msg>
        <Msg ai at={78}>ठीक है, नोट कर लिया। आपका नाम और पता बताइए?</Msg>
        <Msg at={108}>रमेश कुमार, 21 Main Bazaar।</Msg>
      </div>
      <div style={{ position: 'absolute', left: 30, right: 30, bottom: 36, height: 92, borderRadius: 46, background: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 34, transform: `translateY(${(1 - foot) * 160}px)`, opacity: Math.min(1, foot * 2) }}>
        <Check size={44} /> नाम, पता, order — सब note हो रहा है
      </div>
    </AbsoluteFill>
  );
};
const SceneC: React.FC = () => (
  <AbsoluteFill>
    <Bg /><Glow />
    <Sequence from={0} durationInFrames={46}><KW words={[['आप busy?', false], ['Munshi उठाएगा।', true]]} size={96} top={190} dark align="center" step={5} /></Sequence>
    <Sequence from={46} durationInFrames={150}><KW words={[['बात भी करता है', true], ['आपकी तरफ़ से।', false]]} size={96} top={190} dark align="center" step={5} /></Sequence>
    <PhoneFrame top={470}>
      <Sequence from={0} durationInFrames={72}><CallScreen /></Sequence>
      <Sequence from={52} durationInFrames={144}><RevealMask at="50% 70%" len={14}><ChatScreen /></RevealMask></Sequence>
    </PhoneFrame>
  </AbsoluteFill>
);

/* =================== D: sorts (light) =================== */
export const LANES = [
  { en: 'Needs you', hi: 'आपके लिए', bg: '#FFF3E8', br: '#F2C79E', ac: C.warn, y: 650 },
  { en: 'Good to know', hi: 'बस जानकारी', bg: '#E9F6F0', br: '#9AD6B8', ac: '#07573F', y: 912 },
  { en: 'Not worth it', hi: 'ज़रूरी नहीं', bg: '#EEF1F0', br: '#CBD3D0', ac: '#5B6B66', y: 1174 },
];
export const Lane: React.FC<{ i: number; land: number }> = ({ i, land }) => {
  const f = useCurrentFrame(); const L = LANES[i];
  const s = useSpr(4 + i * 5, 16, 150);
  const pulse = interpolate(f, [land, land + 6, land + 24], [0, 1, 0], cl);
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: L.y, height: 240, borderRadius: 44, background: L.bg, border: `4px solid ${L.br}`, boxShadow: `0 0 ${pulse * 70}px ${pulse * 14}px ${L.ac}44`, transform: `translateY(${(1 - s) * 80}px) scale(${1 + pulse * 0.02})`, opacity: Math.min(1, s * 2) }}>
      <div style={{ position: 'absolute', left: 36, top: 18, display: 'flex', alignItems: 'baseline', gap: 16 }}>
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: L.ac }}>{L.en}</span>
        <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 29, color: L.ac, opacity: 0.8 }}>· {L.hi}</span>
      </div>
    </div>
  );
};
const SortCard: React.FC<{ spawn: number; fly: number; lane: 0 | 1 | 2; ini: string; ic: string; title: string; pre: string; post: string; chip: string; chipBg: string; chipFg: string }> = ({ spawn, fly, lane, ini, ic, title, pre, post, chip, chipBg, chipFg }) => {
  const f = useCurrentFrame();
  if (f < spawn) return null;
  const L = LANES[lane];
  const x = ip(f, [spawn, spawn + 14], [1150, 100]);
  const y = ip(f, [fly, fly + 24], [470, L.y + 84], Easing.bezier(0.34, 1.35, 0.64, 1));
  const landed = f >= fly + 18;
  const jig = f < fly ? Math.sin(f * 1.6) * 3 : 0;
  const land = interpolate(f, [fly + 18, fly + 24, fly + 40], [0, 1, 0], cl);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 152, borderRadius: 38, background: '#fff', border: `4px solid ${landed ? L.br : C.line}`, boxShadow: '0 18px 44px rgba(15,31,27,.20)', display: 'flex', alignItems: 'center', gap: 24, padding: '0 30px', transform: `rotate(${jig}deg) scale(${1 + land * 0.03})`, zIndex: 10 }}>
      <div style={{ width: 90, height: 90, borderRadius: 45, background: ic, display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 36, color: '#fff', flex: 'none' }}>{ini}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 42, color: C.ink }}>{title}</div>
        <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 29, color: C.muted, whiteSpace: 'nowrap' }}>{landed ? post : pre}</div>
      </div>
      {landed && <div style={{ background: chipBg, color: chipFg, fontFamily: FONT, fontWeight: 800, fontSize: 28, padding: '10px 22px', borderRadius: 999, whiteSpace: 'nowrap', opacity: ip(f, [fly + 20, fly + 30], [0, 1]), transform: `scale(${0.8 + 0.2 * ip(f, [fly + 20, fly + 32], [0, 1])})` }}>{chip}</div>}
    </div>
  );
};
const SceneD: React.FC = () => {
  const cnt = useSpr(120, 13, 190);
  return (
    <AbsoluteFill>
      <Light />
      <KW words={[['कौन सा call ज़रूरी?', false], ['Munshi छाँटता है।', true]]} size={84} top={205} align="center" step={6} />
      {[0, 1, 2].map((i) => <Lane key={i} i={i} land={[34, 70, 106][i] + 18} />)}
      <SortCard spawn={4} fly={16} lane={0} ini="RK" ic={C.green2} title="Ramesh Kumar" pre="Munshi बात कर रहा है…" post="ऑर्डर: 10 kg आटा, 2 kg चीनी" chip="To do 2" chipBg="#FFEBD9" chipFg={C.warn} />
      <SortCard spawn={42} fly={52} lane={1} ini="?" ic="#7C9A90" title="अनजान नंबर" pre="Munshi बात कर रहा है…" post="पूछा: दुकान कब खुली है?" chip="WhatsApp ✓" chipBg="#DDF3EA" chipFg="#07573F" />
      <SortCard spawn={78} fly={88} lane={2} ini="QL" ic="#8D9A96" title="Quick Loan Offer" pre="Munshi बात कर रहा है…" post="सेल्स call" chip="अलग रखा" chipBg="#E4E8E6" chipFg="#4A5853" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1470, display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * cnt})`, opacity: Math.min(1, cnt * 2) }}>
        <div style={{ background: C.ink, borderRadius: 56, padding: '22px 50px', display: 'flex', alignItems: 'center', gap: 26, boxShadow: '0 20px 50px rgba(15,31,27,.35)' }}>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 84, color: '#fff', lineHeight: 1 }}>3</span>
          <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36, color: '#B9D3CB' }}>call आए →</span>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 84, color: C.mint, lineHeight: 1 }}>1</span>
          <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36, color: '#fff' }}>आपके लिए</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1606, textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 34, color: C.muted, opacity: ip(useCurrentFrame(), [134, 148], [0, 1]) }}>बाकी दो Munshi ने संभाल लिए।</div>
    </AbsoluteFill>
  );
};

/* =================== E: notes the order =================== */
export const OrderRow: React.FC<{ label: string; value: string; at: number }> = ({ label, value, at }) => {
  const s = useSpr(at, 14, 200);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '13px 0', borderTop: `2px solid ${C.line}`, opacity: Math.min(1, s * 2), transform: `translateX(${(1 - s) * -60}px)` }}>
      <div style={{ opacity: s }}><Check size={36} /></div>
      <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 27, color: C.muted, width: 128 }}>{label}</div>
      <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 33, color: C.ink, flex: 1 }}>{value}</div>
    </div>
  );
};
const OwnerScreen: React.FC = () => {
  const f = useCurrentFrame();
  const text = 'Ramesh को कल सुबह 10 kg आटा और 2 kg चीनी चाहिए, घर पर delivery।';
  const shown = text.slice(0, Math.max(0, Math.floor((f - 14) * 1.15)));
  const btn = useSpr(98, 14, 190);
  const pressed = f >= 112;
  const tap = ip(f, [108, 124], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.ground }}>
      <div style={{ padding: '86px 30px 0' }}>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, color: C.green }}>‹ Calls</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 14 }}>
          <div style={{ width: 92, height: 92, borderRadius: 46, background: '#FFF3C4', display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 36, color: '#7A5A00' }}>RK</div>
          <div><div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 48, color: C.ink }}>Ramesh Kumar</div><div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 26, color: C.muted }}>Phone call · अभी · Hinglish</div></div>
        </div>
      </div>
      <div style={{ margin: '24px 24px 0', background: '#fff', border: `2px solid ${C.line}`, borderRadius: 34, padding: '22px 26px', minHeight: 205 }}>
        <div style={{ display: 'flex', gap: 10 }}><Badge tone="warn">Needs you</Badge><Badge>order</Badge></div>
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 35, color: C.ink, lineHeight: 1.4, marginTop: 14 }}>{shown}<span style={{ opacity: f % 16 < 8 && shown.length < text.length ? 1 : 0, color: C.green }}>|</span></div>
      </div>
      <div style={{ margin: '18px 24px 0', background: '#fff', border: `2px solid ${C.line}`, borderRadius: 34, padding: '20px 26px 8px' }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: C.ink, marginBottom: 10 }}>Order note</div>
        <OrderRow label="आइटम" value="आटा 10 kg · चीनी 2 kg" at={36} />
        <OrderRow label="कब" value="कल सुबह" at={48} />
        <OrderRow label="Delivery" value="घर पर" at={60} />
        <OrderRow label="पता" value="21, Main Bazaar" at={72} />
        <OrderRow label="फ़ोन" value="98765 43210" at={84} />
      </div>
      <div style={{ position: 'absolute', left: 24, right: 24, bottom: 34, transform: `translateY(${(1 - btn) * 140}px) scale(${pressed ? 0.97 : 1})`, opacity: Math.min(1, btn * 2) }}>
        <div style={{ background: pressed ? '#07573F' : C.green, borderRadius: 999, height: 104, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: '#fff' }}><Handset size={46} /> Call back +91 98765 43210</div>
        {f >= 108 && <div style={{ position: 'absolute', left: '50%', top: '50%', width: 120, height: 120, marginLeft: -60, marginTop: -60, borderRadius: 60, border: '6px solid rgba(255,176,32,.95)', transform: `scale(${0.4 + tap})`, opacity: 1 - tap * 0.7 }} />}
      </div>
    </AbsoluteFill>
  );
};
const SceneE: React.FC = () => (
  <AbsoluteFill>
    <Bg /><Glow />
    <KW words={[['ऑर्डर', false], ['नोट', true], ['हो गया।', false]]} size={98} top={190} dark align="center" step={5} />
    <Sequence from={14} durationInFrames={110}><div style={{ position: 'absolute', left: 60, right: 60, top: 322, textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 42, color: '#D5E4DE' }}>एक line में summary · एक tap में call back</div></Sequence>
    <PhoneFrame top={470}><OwnerScreen /></PhoneFrame>
  </AbsoluteFill>
);

/* =================== F: WhatsApp message to the caller =================== */
const SceneF: React.FC = () => {
  const f = useCurrentFrame();
  const ban = interpolate(f, [6, 18, 36, 46], [-240, 0, 0, -240], cl);
  const bub = useSpr(40, 14, 190);
  const rep = useSpr(106, 14, 200);
  const tick = f >= 92;
  const chip = useSpr(4, 15, 190);
  return (
    <AbsoluteFill>
      <Bg /><Glow />
      <KW words={[['Caller', true], ['को भी', false]]} size={88} top={150} dark align="center" step={5} />
      <KW words={[['WhatsApp', true], ['मैसेज।', false]]} size={88} top={252} dark align="center" step={5} start={8} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 410, display: 'flex', justifyContent: 'center', opacity: Math.min(1, chip * 2), transform: `scale(${0.8 + 0.2 * chip})` }}>
        <div style={{ background: 'rgba(142,240,198,.14)', border: '2px solid rgba(142,240,198,.5)', color: C.mint, fontFamily: BODY, fontWeight: 700, fontSize: 32, padding: '6px 28px', borderRadius: 999 }}>Ramesh के phone पर</div>
      </div>
      <PhoneFrame top={480}>
        <AbsoluteFill style={{ background: '#ECE5DD' }}>
          <div style={{ background: '#075E54', padding: '84px 28px 22px', display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 82, height: 82, borderRadius: 41, background: '#DCF8C6', display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 38, color: '#075E54' }}>श</div>
            <div><div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 38, color: '#fff' }}>शर्मा किराना</div><div style={{ fontFamily: BODY, fontSize: 26, color: '#B5D9D2' }}>WhatsApp · business · AI assistant</div></div>
          </div>
          <div style={{ padding: '30px 22px', display: 'flex', flexDirection: 'column', gap: 26 }}>
            <div style={{ alignSelf: 'center', background: '#E1F2FB', borderRadius: 14, padding: '6px 22px', fontFamily: BODY, fontWeight: 600, fontSize: 24, color: '#4A6572' }}>आज</div>
            <div style={{ alignSelf: 'flex-start', maxWidth: 612, background: '#fff', borderRadius: 30, borderTopLeftRadius: 8, padding: '24px 28px 14px', boxShadow: '0 1px 4px rgba(0,0,0,.2)', transform: `scale(${0.7 + 0.3 * bub})`, opacity: Math.min(1, bub * 2), transformOrigin: 'left top' }}>
              <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 35, color: '#111', lineHeight: 1.42 }}>नमस्ते रमेश जी! मैं शर्मा किराना का AI असिस्टेंट हूँ। आपकी call नोट हो गई है।</div>
              <div style={{ marginTop: 14, background: '#F0F7F4', borderRadius: 18, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 14, fontFamily: BODY, fontWeight: 700, fontSize: 34, color: '#0F3D31', opacity: ip(f, [52, 62], [0, 1]) }}><Pin />21, Main Bazaar</div>
              <div style={{ marginTop: 10, background: '#F0F7F4', borderRadius: 18, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 14, fontFamily: BODY, fontWeight: 700, fontSize: 34, color: '#0F3D31', opacity: ip(f, [62, 72], [0, 1]) }}><Clock />रोज़ 8 am – 9 pm</div>
              <div style={{ marginTop: 14, fontFamily: BODY, fontWeight: 600, fontSize: 32, color: '#333', lineHeight: 1.4, opacity: ip(f, [72, 82], [0, 1]) }}>कुछ जोड़ना हो तो यहीं reply करें, मालिक आपसे बात करेंगे।</div>
              <div style={{ textAlign: 'right', fontFamily: BODY, fontSize: 22, color: '#6b7a76', marginTop: 4 }}>7:52 pm <span style={{ color: tick ? '#34B7F1' : '#9AA9A4', marginLeft: 6, fontWeight: 800 }}>✓✓</span></div>
            </div>
            <div style={{ alignSelf: 'flex-end', maxWidth: 420, background: '#DCF8C6', borderRadius: 30, borderTopRightRadius: 8, padding: '16px 24px 10px', fontFamily: BODY, fontWeight: 600, fontSize: 32, color: '#111', boxShadow: '0 1px 4px rgba(0,0,0,.2)', transform: `scale(${0.7 + 0.3 * rep})`, opacity: Math.min(1, rep * 2), transformOrigin: 'right top' }}>ठीक है, धन्यवाद।<div style={{ textAlign: 'right', fontSize: 22, color: '#6b7a76' }}>7:53 pm</div></div>
          </div>
          <div style={{ position: 'absolute', top: 70, left: 22, right: 22, height: 118, borderRadius: 34, background: 'rgba(255,255,255,.97)', display: 'flex', alignItems: 'center', gap: 20, padding: '0 24px', transform: `translateY(${ban}px)`, zIndex: 40, boxShadow: '0 16px 44px rgba(0,0,0,.35)' }}>
            <WaIcon size={66} />
            <div><div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 30, color: '#111' }}>शर्मा किराना</div><div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 27, color: '#444' }}>आपकी call नोट हो गई है…</div></div>
          </div>
        </AbsoluteFill>
      </PhoneFrame>
    </AbsoluteFill>
  );
};

/* =================== G: end card =================== */
const SceneG: React.FC = () => <AbsoluteFill><Bg /><Glow /><EndCard /></AbsoluteFill>;

/* =================== the reel =================== */
const SFX = (at: number, file: string, volume = 0.5, dur = 60) => <Sequence key={`${file}${at}`} from={at} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/${file}`)} volume={volume} /></Sequence>;

export const K2: React.FC = () => {
  const f = useCurrentFrame();
  const light = f >= 312 && f < 492;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Scene from={0} dur={64} reveal={false}><SceneA /></Scene>
      <Scene from={48} dur={88}><SceneB /></Scene>
      <Scene from={120} dur={196}><SceneC /></Scene>
      <Scene from={300} dur={196}><SceneD /></Scene>
      <Scene from={480} dur={136}><SceneE /></Scene>
      <Scene from={600} dur={136}><SceneF /></Scene>
      <Scene from={720} dur={150}><SceneG /></Scene>
      <Tracker light={light} />
      <ExTag light={light} />

      <Audio src={staticFile('sfx/k2-bed.wav')} volume={0.8} />
      {SFX(0, 'ring.wav', 0.45, 48)}
      {[4, 12, 20, 28].map((a) => SFX(a, 'pop.wav', 0.3, 20))}
      {[48, 120, 300, 480, 600, 720].map((a) => SFX(a, 'whoosh.wav', 0.35, 40))}
      {SFX(158, 'ding.wav', 0.5)}
      {[178, 212, 242, 272].map((a) => SFX(a, 'pop.wav', 0.3, 20))}
      {[334, 370, 406].map((a) => SFX(a, 'tick.wav', 0.5, 20))}
      {SFX(420, 'ding.wav', 0.5)}
      {[516, 528, 540, 552, 564].map((a) => SFX(a, 'tick.wav', 0.4, 20))}
      {SFX(592, 'ding.wav', 0.5)}
      {SFX(608, 'whoosh.wav', 0.25, 30)}
      {SFX(640, 'pop.wav', 0.35, 20)}
      {SFX(692, 'tick.wav', 0.4, 20)}
      {SFX(706, 'pop.wav', 0.35, 20)}
      {SFX(742, 'ding.wav', 0.5)}
    </AbsoluteFill>
  );
};

export const k2Dur = { K2: 870 };
