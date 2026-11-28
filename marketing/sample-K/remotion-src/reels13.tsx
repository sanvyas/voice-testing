import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import call from './k4_call.json';
import { Logo } from './ui';
import { BODY, FONT } from './fonts';
import { Handset } from './reels5';

/* K5: the value story.
   Missed call = lost order -> Munshi picks up, talks (the recorded call, unchanged), notes the order live, sorts,
   tells the owner, sends the caller a WhatsApp message -> what that is worth, and the numbers it improves.
   Shorter than K4: no 20 s wait on screen, no separate order-noting scene (the order card fills in during the call).
   All names, rupees and counts are examples (उदाहरण). The recorded call (Sarvam voices) is reused as is. */

/* ---------------- tokens + helpers ---------------- */
const K = { ink: '#07110E', mint: '#8EF0C6', green: '#1FA37A', deep: '#0B7A5B', gold: '#FFB020', goldSoft: '#FFD27A', red: '#FF5A5F', redDeep: '#C62828', cream: '#F6F2EA', text: '#0F1F1B', muted: '#5B6B66', line: '#E4E0D6' };
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const eo = Easing.bezier(0.16, 1, 0.3, 1);
const ip = (f: number, a: [number, number], b: [number, number], e: (t: number) => number = eo) => interpolate(f, a, b, { ...cl, easing: e });
const useSpr = (delay = 0, damping = 14, stiffness = 170) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return spring({ frame: f - delay, fps, config: { damping, stiffness } }); };
const rupee = (n: number) => '₹' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const GLASS = (o = 0.1): React.CSSProperties => ({ background: `linear-gradient(150deg, rgba(255,255,255,${o + 0.05}) 0%, rgba(255,255,255,${Math.max(o - 0.04, 0.02)}) 100%)`, border: '1.5px solid rgba(255,255,255,.17)', boxShadow: '0 24px 64px rgba(0,0,0,.40), inset 0 1px 0 rgba(255,255,255,.20)' });

/* ---------------- timeline ---------------- */
const FPS = 30;
const LINES = call.turns.map((t) => ({ who: t.who as 'ai' | 'caller', at: Math.round(t.start * FPS), dur: Math.round((t.end - t.start) * FPS), text: t.text }));
const LAST_END = Math.max(...LINES.map((l) => l.at + l.dur));
const VOICE0 = 62;   // C-local frame where the voice-call screen takes over
const AUDIO0 = 44;   // C-local frame where the recording starts (its first word lands 12 frames after the screen change)
const FT = VOICE0 - AUDIO0; // VoiceCall-local frame f -> recording frame f + FT
const C_LEN = AUDIO0 + LAST_END + 24;
const T = { A: 0, B: 120, C: 210, D: 210 + C_LEN, E: 0, F: 0, H1: 0, H2: 0, G: 0, END: 0 };
T.E = T.D + 220; T.F = T.E + 120; T.H1 = T.F + 180; T.H2 = T.H1 + 165; T.G = T.H2 + 195; T.END = T.G + 150;

/* ---------------- backdrop, text, phone ---------------- */
const Backdrop: React.FC<{ hue?: 'green' | 'red' | 'gold' }> = ({ hue = 'green' }) => {
  const f = useCurrentFrame();
  const [a, b] = hue === 'red' ? ['rgba(255,90,95,.30)', 'rgba(110,28,40,.40)'] : hue === 'gold' ? ['rgba(255,176,32,.20)', 'rgba(31,163,122,.34)'] : ['rgba(31,163,122,.40)', 'rgba(11,122,91,.36)'];
  return (
    <AbsoluteFill style={{ background: K.ink }}>
      <AbsoluteFill style={{ background: `radial-gradient(900px 800px at ${22 + 8 * Math.sin(f / 90)}% ${16 + 5 * Math.cos(f / 70)}%, ${a}, transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(1100px 900px at ${82 + 6 * Math.cos(f / 80)}% ${84 + 4 * Math.sin(f / 60)}%, ${b}, transparent 72%)` }} />
      <AbsoluteFill style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)', backgroundSize: '96px 96px', backgroundPosition: `0 ${f * 0.35}px`, WebkitMaskImage: 'radial-gradient(circle at 50% 45%, #000 12%, transparent 70%)', maskImage: 'radial-gradient(circle at 50% 45%, #000 12%, transparent 70%)' }} />
      {Array.from({ length: 22 }).map((_, i) => {
        const x = (i * 137.5) % 1080; const sp = 0.25 + (i % 5) * 0.13; const y = (((i * 271) % 1920) - f * sp + 1920 * 10) % 1920; const s = 4 + (i % 4) * 2.2;
        return <div key={i} style={{ position: 'absolute', left: x + Math.sin(f / 50 + i) * 14, top: y, width: s, height: s, borderRadius: s, background: i % 3 === 0 ? K.gold : K.mint, opacity: 0.10 + (i % 4) * 0.07, boxShadow: `0 0 ${s * 3}px ${i % 3 === 0 ? K.gold : K.mint}` }} />;
      })}
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, transparent 52%, rgba(0,0,0,.62) 100%)' }} />
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile('img/noise.png')})`, opacity: 0.08, mixBlendMode: 'overlay' }} />
    </AbsoluteFill>
  );
};
const LightBackdrop: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: K.cream }}>
      <AbsoluteFill style={{ background: `radial-gradient(900px 760px at ${85 + 5 * Math.sin(f / 80)}% 6%, rgba(31,163,122,.22), transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(900px 800px at 6% ${88 + 4 * Math.cos(f / 70)}%, rgba(255,176,32,.18), transparent 70%)` }} />
      <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(15,31,27,.10) 1.5px, transparent 1.5px)', backgroundSize: '44px 44px', WebkitMaskImage: 'radial-gradient(circle at 50% 40%, #000 10%, transparent 75%)', maskImage: 'radial-gradient(circle at 50% 40%, #000 10%, transparent 75%)' }} />
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile('img/noise.png')})`, opacity: 0.05, mixBlendMode: 'multiply' }} />
    </AbsoluteFill>
  );
};

type Word = [string, boolean?];
const GRAD: Record<string, string> = { mint: 'linear-gradient(90deg,#B7FFE0,#5FEAB0)', red: 'linear-gradient(90deg,#FF9A9E,#FF5A5F)', gold: 'linear-gradient(90deg,#FFE29A,#FFB020)', ink: 'linear-gradient(90deg,#0B7A5B,#1FA37A)' };
const Hl: React.FC<{ words: Word[]; top: number; size?: number; tone?: 'mint' | 'red' | 'gold' | 'ink'; dark?: boolean; start?: number; step?: number }> = ({ words, top, size = 96, tone = 'mint', dark = true, start = 0, step = 7 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${size * 0.26}px`, fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.2, letterSpacing: -1 }}>
      {words.map(([w, h], i) => {
        const s = spring({ frame: f - start - i * step, fps, config: { damping: 16, stiffness: 170 } });
        const base: React.CSSProperties = { display: 'inline-block', whiteSpace: 'pre', opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 46}px) scale(${0.92 + 0.08 * s})`, filter: `blur(${(1 - s) * 10}px)` };
        return h
          ? <span key={i} style={{ ...base, background: GRAD[tone], WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', filter: `blur(${(1 - s) * 10}px) drop-shadow(0 0 22px ${tone === 'red' ? 'rgba(255,90,95,.45)' : tone === 'gold' ? 'rgba(255,176,32,.45)' : 'rgba(142,240,198,.40)'})` }}>{w}</span>
          : <span key={i} style={{ ...base, color: dark ? '#fff' : K.text }}>{w}</span>;
      })}
    </div>
  );
};

const PW = 700, PH = 1200;
const Phone: React.FC<{ children: React.ReactNode; top?: number; delay?: number; tilt?: number }> = ({ children, top = 470, delay = 0, tilt = 0 }) => {
  const f = useCurrentFrame();
  const s = useSpr(delay, 20, 100);
  const fy = Math.sin(f / 26) * 6;
  const sheen = ((f * 3) % 900) - 300;
  return (
    <div style={{ position: 'absolute', left: (1080 - PW) / 2, top, width: PW, height: PH, borderRadius: 104, padding: 7, background: 'linear-gradient(145deg,#8C9B96 0%,#2A3733 22%,#0B1210 55%,#52635D 100%)', boxShadow: '0 70px 140px rgba(0,0,0,.65), 0 0 170px rgba(31,163,122,.26)', transform: `translateY(${(1 - s) * 600 + fy}px) perspective(2600px) rotateX(${(1 - s) * 18}deg) rotateY(${tilt}deg)`, opacity: Math.min(1, s * 2.2), transformOrigin: '50% 45%' }}>
      <div style={{ position: 'absolute', left: -5, top: 230, width: 6, height: 90, borderRadius: 3, background: '#47564F' }} />
      <div style={{ position: 'absolute', left: -5, top: 350, width: 6, height: 130, borderRadius: 3, background: '#47564F' }} />
      <div style={{ position: 'absolute', right: -5, top: 300, width: 6, height: 170, borderRadius: 3, background: '#47564F' }} />
      <div style={{ width: '100%', height: '100%', borderRadius: 97, background: '#020605', padding: 11 }}>
        <div style={{ position: 'relative', width: PW - 14 - 22, height: PH - 14 - 22, borderRadius: 86, overflow: 'hidden', background: '#101C18', fontFamily: BODY }}>
          <div style={{ position: 'absolute', top: 16, left: (PW - 36) / 2 - 72, width: 144, height: 40, borderRadius: 20, background: '#020605', zIndex: 60 }} />
          {children}
          <div style={{ position: 'absolute', inset: 0, zIndex: 55, pointerEvents: 'none', background: `linear-gradient(115deg, transparent ${sheen - 120}px, rgba(255,255,255,.07) ${sheen}px, transparent ${sheen + 120}px)` }} />
        </div>
      </div>
    </div>
  );
};

/* ---------------- scene plumbing: circle wipe with a glowing edge ---------------- */
const Scene: React.FC<{ from: number; dur: number; reveal?: boolean; children: React.ReactNode }> = ({ from, dur, reveal = true, children }) => (
  <Sequence from={from} durationInFrames={dur}>
    <Wipe enabled={reveal}>{children}</Wipe>
  </Sequence>
);
const Wipe: React.FC<{ enabled: boolean; children: React.ReactNode; at?: [number, number]; len?: number }> = ({ enabled, children, at = [540, 1500], len = 18 }) => {
  const f = useCurrentFrame();
  const p = enabled ? ip(f, [0, len], [0, 1], Easing.out(Easing.cubic)) : 1;
  const r = p * 2500;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `circle(${r}px at ${at[0]}px ${at[1]}px)` }}>{children}</AbsoluteFill>
      {enabled && p < 1 && <div style={{ position: 'absolute', left: at[0] - r, top: at[1] - r, width: r * 2, height: r * 2, borderRadius: '50%', border: '7px solid rgba(142,240,198,.85)', boxShadow: '0 0 70px rgba(142,240,198,.8), inset 0 0 70px rgba(142,240,198,.35)', opacity: 1 - p * 0.85 }} />}
    </AbsoluteFill>
  );
};

/* ---------------- global tracker + tag ---------------- */
const STEPS: [string, number, number, number][] = [
  ['उठाता है', T.C, T.C + VOICE0, 235], ['बात + order नोट', T.C + VOICE0, T.D, 330], ['छाँटता है', T.D, T.E, 250], ['आपको बताता है', T.E, T.F, 295], ['WhatsApp भेजता है', T.F, T.H1, 345],
];
const Tracker: React.FC<{ light: boolean }> = ({ light }) => {
  const f = useCurrentFrame();
  const vis = Math.min(ip(f, [T.C, T.C + 14], [0, 1]), ip(f, [T.H1 - 8, T.H1 + 6], [1, 0]));
  if (vis <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 84, display: 'flex', justifyContent: 'center', gap: 12, opacity: vis, transform: `translateY(${(1 - vis) * -30}px)` }}>
      {STEPS.map(([label, s, e, w], i) => {
        const a = interpolate(f, [s, s + 10, e, e + 10], [0, 1, 1, 0], cl);
        const done = f >= e + 4;
        const on = a > 0.5;
        const bg = on ? (light ? 'linear-gradient(135deg,#17352D,#0B1B16)' : 'linear-gradient(135deg,#B7FFE0,#5FEAB0)') : done ? (light ? 'linear-gradient(135deg,#1FA37A,#0B7A5B)' : 'linear-gradient(135deg,#1FA37A,#0B7A5B)') : light ? 'rgba(15,31,27,.07)' : 'rgba(255,255,255,.09)';
        const fg = on ? (light ? '#fff' : K.ink) : done ? '#fff' : light ? K.muted : 'rgba(255,255,255,.65)';
        return (
          <div key={label} style={{ height: 62, width: 62 + a * w, borderRadius: 31, background: bg, border: `2px solid ${on || done ? 'transparent' : light ? 'rgba(15,31,27,.16)' : 'rgba(255,255,255,.2)'}`, boxShadow: on ? `0 0 34px ${light ? 'rgba(15,31,27,.3)' : 'rgba(142,240,198,.6)'}` : 'none', color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 800, fontSize: 30 }}>
            <span>{done && !on ? '✓' : i + 1}</span>
            <span style={{ width: a * (w - 40), opacity: a, marginLeft: a * 12, overflow: 'hidden' }}>{label}</span>
          </div>
        );
      })}
    </div>
  );
};
const ExTag: React.FC<{ light: boolean }> = ({ light }) => {
  const f = useCurrentFrame();
  const o = ip(f, [T.G - 6, T.G + 6], [1, 0]);
  return <div style={{ position: 'absolute', right: 36, top: 100, opacity: o, background: light ? '#FFE9BF' : 'rgba(255,176,32,.18)', border: '2px solid #FFB020', color: light ? '#7A4B00' : K.goldSoft, fontFamily: BODY, fontWeight: 700, fontSize: 27, padding: '6px 18px', borderRadius: 999 }}>उदाहरण</div>;
};

/* ---------------- icons ---------------- */
const Check: React.FC<{ size?: number; bg?: string }> = ({ size = 38, bg = K.green }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: bg, display: 'grid', placeItems: 'center', flex: 'none', boxShadow: `0 0 ${size * 0.5}px ${bg}66` }}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);
const Cross: React.FC<{ size?: number; bg?: string }> = ({ size = 38, bg = K.redDeep }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: bg, display: 'grid', placeItems: 'center', flex: 'none' }}>
    <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" /></svg>
  </div>
);
const Pin: React.FC<{ color?: string }> = ({ color = K.green }) => <svg width="34" height="34" viewBox="0 0 24 24"><path fill={color} d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" /></svg>;
const Clock: React.FC<{ color?: string }> = ({ color = K.green }) => <svg width="34" height="34" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="none" stroke={color} strokeWidth="2.4" /><path d="M12 6.5V12l3.6 2.2" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" /></svg>;
const WaIcon: React.FC<{ size?: number }> = ({ size = 56 }) => <div style={{ width: size, height: size, borderRadius: size * 0.28, background: '#25D366', display: 'grid', placeItems: 'center', flex: 'none' }}><Handset size={size * 0.62} /></div>;
const Icon: React.FC<{ kind: 'star' | 'info' | 'ban' | 'inbox' | 'box' | 'chat' | 'call' | 'rupee'; size?: number; color?: string }> = ({ kind, size = 40, color = '#fff' }) => {
  const p = {
    star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z',
    info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z',
    ban: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 0 1 6.3 12.9L7.1 5.7A8 8 0 0 1 12 4zM5.7 7.1l11.2 11.2A8 8 0 0 1 5.7 7.1z',
    inbox: 'M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm0 12h-4a3 3 0 0 1-6 0H5V5h14v10z',
    box: 'M21 7.5l-9-5-9 5v9l9 5 9-5v-9zM12 4.6l6 3.3-6 3.3-6-3.3 6-3.3zM5 9.6l6 3.3v6.5l-6-3.3V9.6zm8 9.8v-6.5l6-3.3v6.5l-6 3.3z',
    chat: 'M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z',
    call: 'M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z',
    rupee: 'M6 4h12v2.4h-3.6c.9.7 1.5 1.6 1.7 2.8H18v2.4h-1.9c-.4 2.6-2.4 4.3-5.4 4.4L16.6 21h-3L7.6 15.8v-2.2h2.9c1.8 0 2.9-.7 3.2-2H6V9.2h7.5C13.1 8.1 12.1 7.4 10.5 7.4H6V4z',
  }[kind];
  return <svg width={size} height={size} viewBox="0 0 24 24"><path fill={color} d={p} /></svg>;
};

/* =================== A: a missed call can cost the order (4 s) =================== */
const TimeRow: React.FC<{ y: number; at: number; time: string; title: string; sub: string; tone: 'gray' | 'amber' | 'red'; icon: React.ReactNode }> = ({ y, at, time, title, sub, tone, icon }) => {
  const s = useSpr(at, 15, 170);
  const c = { gray: ['rgba(255,255,255,.35)', '#fff'], amber: ['rgba(255,176,32,.7)', K.goldSoft], red: ['rgba(255,90,95,.8)', '#FFB3B5'] }[tone];
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: y, height: 178, opacity: Math.min(1, s * 2), transform: `translateX(${(1 - s) * 140}px)` }}>
      <div style={{ position: 'absolute', left: 0, top: 44, width: 90, height: 90, borderRadius: 45, background: 'rgba(7,17,14,.9)', border: `4px solid ${c[0]}`, display: 'grid', placeItems: 'center', boxShadow: `0 0 36px ${c[0]}` }}>{icon}</div>
      <div style={{ position: 'absolute', left: 126, right: 0, top: 0, bottom: 0, borderRadius: 38, ...GLASS(0.09), borderColor: c[0], padding: '24px 32px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}><span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: c[1] }}>{time}</span><span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: '#fff' }}>{title}</span></div>
        <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 33, color: 'rgba(255,255,255,.72)', marginTop: 10 }}>{sub}</div>
      </div>
    </div>
  );
};
const SceneA: React.FC = () => {
  const f = useCurrentFrame();
  const stamp = useSpr(80, 9, 120);
  const line = ip(f, [20, 78], [0, 1], Easing.inOut(Easing.cubic));
  const flash = interpolate(f, [80, 84, 100], [0, 0.35, 0], cl);
  const shake = f >= 80 && f < 96 ? Math.sin(f * 2.2) * 8 * (1 - (f - 80) / 16) : 0;
  const ring = Math.sin(f * 1.8) * 12 * (f < 36 ? 1 : 0);
  return (
    <AbsoluteFill>
      <Backdrop hue="red" />
      <Hl words={[['आप busy थे,', false], ['call miss हो गया…', true]]} top={150} size={92} tone="red" step={8} />
      <div style={{ position: 'absolute', left: 60 + 45 - 2, top: 610, width: 4, height: 600 * line, background: 'linear-gradient(180deg, rgba(255,255,255,.5), rgba(255,90,95,.9))', borderRadius: 2 }} />
      <TimeRow y={520} at={10} time="7:42" title="Ramesh का call" sub="फ़ोन बज रहा है…" tone="gray" icon={<div style={{ transform: `rotate(${ring}deg)` }}><Handset size={50} /></div>} />
      <TimeRow y={750} at={34} time="7:42" title="आप busy — miss" sub="किसी ने नहीं उठाया" tone="amber" icon={<Cross size={56} bg={K.redDeep} />} />
      <TimeRow y={980} at={58} time="7:50" title="Order दूसरी दुकान गया" sub="10 kg आटा + 2 kg चीनी" tone="red" icon={<Icon kind="rupee" size={46} color={K.gold} />} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1235, textAlign: 'center', transform: `scale(${2.6 - 1.6 * stamp}) rotate(${-7 + 7 * stamp + shake}deg)`, opacity: Math.min(1, stamp * 3) }}>
        <div style={{ display: 'inline-block', fontFamily: FONT, fontWeight: 800, fontSize: 230, letterSpacing: -6, lineHeight: 1, background: GRAD.red, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 0 50px rgba(255,90,95,.6))' }}>−{rupee(650)}</div>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1510, textAlign: 'center', fontFamily: BODY, fontWeight: 700, fontSize: 46, color: 'rgba(255,255,255,.9)', opacity: ip(f, [92, 108], [0, 1]) }}>एक missed call = एक गया हुआ order</div>
      <AbsoluteFill style={{ background: `rgba(255,90,95,${flash})` }} />
    </AbsoluteFill>
  );
};

/* =================== B: product reveal (3 s) =================== */
const SceneB: React.FC = () => {
  const f = useCurrentFrame();
  const s = useSpr(0, 10, 120);
  const word = useSpr(14, 15, 150);
  const l2 = useSpr(30, 16, 150);
  const l3 = useSpr(40, 14, 150);
  const l4 = useSpr(56, 18, 140);
  return (
    <AbsoluteFill>
      <Backdrop />
      {[0, 1, 2].map((k) => { const p = ip(f, [k * 7, k * 7 + 40], [0, 1]); return <div key={k} style={{ position: 'absolute', left: 540 - (200 + p * 480), top: 640 - (200 + p * 480), width: 400 + p * 960, height: 400 + p * 960, borderRadius: '50%', border: '4px solid rgba(142,240,198,.7)', opacity: (1 - p) * 0.8 }} />; })}
      {Array.from({ length: 18 }).map((_, i) => { const a = (i / 18) * Math.PI * 2; const d = ip(f, [0, 34], [80, 460 + (i % 3) * 90]); const o = ip(f, [0, 8, 40], [0, 1, 0]); return <div key={i} style={{ position: 'absolute', left: 540 + Math.cos(a) * d - 9, top: 640 + Math.sin(a) * d - 9, width: 18, height: 18, borderRadius: 9, background: i % 2 ? K.mint : K.gold, opacity: o, boxShadow: `0 0 20px ${i % 2 ? K.mint : K.gold}` }} />; })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 430, display: 'flex', justifyContent: 'center', transform: `scale(${s}) rotate(${(1 - s) * -25}deg)`, opacity: Math.min(1, s * 2) }}>
        <div style={{ filter: 'drop-shadow(0 0 80px rgba(142,240,198,.65))' }}><Logo size={420} /></div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 200, letterSpacing: -4, color: '#fff', textShadow: '0 0 70px rgba(142,240,198,.55), 0 6px 30px rgba(0,0,0,.4)', transform: `translateY(${(1 - word) * 60}px) scale(${0.94 + 0.06 * word})`, opacity: Math.min(1, word * 1.6) }}>Munshi</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1130, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 60, color: K.mint, transform: `translateY(${(1 - l2) * 40}px)`, opacity: Math.min(1, l2 * 1.6) }}>आपके business का</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1215, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 140, color: '#fff', lineHeight: 1.1, transform: `scale(${0.8 + 0.2 * l3})`, opacity: Math.min(1, l3 * 1.6) }}><span style={{ background: GRAD.mint, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>AI</span> असिस्टेंट</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1430, textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 52, color: '#D5E4DE', opacity: Math.min(1, l4 * 1.6), transform: `translateY(${(1 - l4) * 30}px)` }}>जो आपकी तरफ़ से call उठाता है।</div>
    </AbsoluteFill>
  );
};

/* =================== C: picks up (fast) + the recorded call, noting the order live =================== */
const CallScreen: React.FC = () => {
  const f = useCurrentFrame();
  const secs = Math.floor(ip(f, [4, 34], [0, 20], Easing.linear));
  const answered = f >= 38;
  const banner = ip(f, [38, 52], [-220, 0]);
  const shake = Math.sin(f * 1.7) * 10 * (answered ? 0 : 1);
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg,#1B5C48 0%,#0B1613 74%)' }}>
      {!answered && <div style={{ position: 'absolute', top: 112, width: '100%', textAlign: 'center', color: '#B9D3CB', fontFamily: BODY, fontSize: 30, fontWeight: 600 }}>Sharma Kirana · incoming call</div>}
      <div style={{ position: 'absolute', top: 250, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'relative', width: 230, height: 230 }}>
          {!answered && [0, 1, 2].map((k) => { const p = ((f + k * 10) % 30) / 30; return <div key={k} style={{ position: 'absolute', left: -p * 100, top: -p * 100, width: 230 + p * 200, height: 230 + p * 200, borderRadius: '50%', border: '3px solid rgba(142,240,198,.65)', opacity: 1 - p }} />; })}
          <div style={{ width: 230, height: 230, borderRadius: 115, background: 'linear-gradient(145deg,#2BD39A,#0B7A5B)', display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 84, color: '#fff', boxShadow: '0 20px 60px rgba(31,163,122,.5)' }}>RK</div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 530, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 68, color: '#fff' }}>Ramesh Kumar</div>
      <div style={{ position: 'absolute', top: 625, width: '100%', textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 40, color: '#B9D3CB' }}>बज रहा है… 0:{String(secs).padStart(2, '0')}</div>
      {f >= 30 && <div style={{ position: 'absolute', top: 715, left: 40, right: 40, textAlign: 'center', fontFamily: BODY, fontWeight: 700, fontSize: 38, color: K.goldSoft, opacity: ip(f, [30, 40], [0, 1]) }}>20 सेकंड तक किसी ने नहीं उठाया</div>}
      <div style={{ position: 'absolute', bottom: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 190 }}>
        <div style={{ width: 130, height: 130, borderRadius: 65, background: '#E5484D', display: 'grid', placeItems: 'center' }}><div style={{ transform: 'rotate(135deg)' }}><Handset size={70} /></div></div>
        <div style={{ width: 130, height: 130, borderRadius: 65, background: '#25D366', display: 'grid', placeItems: 'center', transform: `rotate(${shake}deg)`, boxShadow: '0 0 40px rgba(37,211,102,.6)' }}><Handset size={70} /></div>
      </div>
      <div style={{ position: 'absolute', top: 72, left: 24, right: 24, height: 128, borderRadius: 40, background: 'linear-gradient(135deg,#B7FFE0,#5FEAB0)', display: 'flex', alignItems: 'center', gap: 22, padding: '0 30px', transform: `translateY(${banner}px)`, zIndex: 40, boxShadow: '0 20px 50px rgba(0,0,0,.4)' }}>
        <Check size={64} bg={K.deep} />
        <div><div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: K.ink }}>Munshi (AI) ने उठाया</div><div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 28, color: '#0B5A43' }}>आपकी तरफ़ से बात शुरू</div></div>
      </div>
    </AbsoluteFill>
  );
};

const speaking = (ft: number, party: 'ai' | 'caller') => Math.max(0, ...LINES.filter((l) => l.who === party).map((l) => interpolate(ft, [l.at - 2, l.at + 3, l.at + l.dur - 3, l.at + l.dur + 4], [0, 1, 1, 0], cl)));
const level = (ft: number, party: 'ai' | 'caller') => ((party === 'ai' ? call.env_ai : call.env_caller)[Math.max(0, Math.round(ft))] ?? 0);
const Bars: React.FC<{ amp: number; on: boolean; color: string; seed: number }> = ({ amp, on, color, seed }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, height: 54 }}>
      {Array.from({ length: 33 }).map((_, i) => {
        const h = 5 + (2 + 46 * amp) * Math.abs(Math.sin(f * 0.43 + i * 0.8 + seed) * Math.cos(f * 0.19 + i * 1.3));
        return <div key={i} style={{ width: 8, height: h, borderRadius: 4, background: on ? color : 'rgba(255,255,255,.26)', boxShadow: on ? `0 0 12px ${color}` : 'none' }} />;
      })}
    </div>
  );
};
const Party: React.FC<{ ai?: boolean; amp: number; lvl: number }> = ({ ai, amp, lvl }) => (
  <div style={{ height: 190, borderRadius: 40, ...GLASS(amp > 0.5 ? 0.13 : 0.06), border: `2.5px solid ${amp > 0.5 ? K.mint : 'rgba(255,255,255,.14)'}`, boxShadow: `0 0 ${amp * 56}px rgba(142,240,198,${amp * 0.42}), 0 18px 44px rgba(0,0,0,.35)`, opacity: 0.74 + 0.26 * amp, padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: 6 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      {ai ? <div style={{ width: 92, height: 92, flex: 'none' }}><Logo size={92} /></div> : <div style={{ width: 92, height: 92, borderRadius: 46, background: 'linear-gradient(145deg,#2BD39A,#0B7A5B)', display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 36, color: '#fff', flex: 'none' }}>RK</div>}
      <div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 37, color: '#fff', whiteSpace: 'nowrap' }}>{ai ? 'Munshi · AI असिस्टेंट' : 'Ramesh (caller)'}</div>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 28, color: amp > 0.5 ? K.mint : '#9DB3AC' }}>{amp > 0.5 ? (ai ? 'बोल रहा है…' : 'बोल रहे हैं…') : (ai ? 'सुन रहा है' : 'सुन रहे हैं')}</div>
      </div>
    </div>
    <Bars amp={amp > 0.5 ? 0.18 + 0.82 * lvl : 0} on={amp > 0.5} color={ai ? K.mint : '#fff'} seed={ai ? 0 : 3} />
  </div>
);
const Caption: React.FC<{ ft: number }> = ({ ft }) => {
  const active = [...LINES].reverse().find((l) => ft >= l.at);
  return (
    <div style={{ height: 208, borderRadius: 38, background: 'rgba(0,0,0,.42)', border: '1.5px solid rgba(255,255,255,.12)', padding: '14px 26px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 6 }}>
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 21, letterSpacing: 2, color: '#9DB3AC' }}>LIVE CAPTION</div>
        {active && <div style={{ background: active.who === 'ai' ? 'linear-gradient(135deg,#B7FFE0,#5FEAB0)' : '#fff', color: K.ink, fontFamily: FONT, fontWeight: 800, fontSize: 23, padding: '2px 16px', borderRadius: 999 }}>{active.who === 'ai' ? 'Munshi (AI)' : 'Ramesh'}</div>}
      </div>
      {!active && <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 38, color: 'rgba(255,255,255,.6)' }}>कॉल जुड़ गई है…</div>}
      {active && (() => {
        const words = active.text.split(' '); const p = Math.min(1, (ft - active.at) / active.dur); const wl = words.map((w) => w.length + 1.5); const tot = wl.reduce((a, b) => a + b, 0); let acc = 0; let idx = 0; for (let k = 0; k < words.length; k++) { acc += wl[k]; if (p * tot >= acc) idx = k + 1; }
        return <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: active.text.length > 44 ? 36 : 40, lineHeight: 1.34 }}>{words.map((w, i) => <span key={i} style={{ color: p >= 1 || i < idx ? '#fff' : i === idx ? K.mint : 'rgba(255,255,255,.32)', marginRight: 11, display: 'inline-block' }}>{w}</span>)}</div>;
      })()}
    </div>
  );
};

const FIELDS: { label: string; value: string; at: number; span?: boolean }[] = [
  { label: 'आइटम', value: 'आटा 10 kg · चीनी 2 kg', at: LINES[3].at + Math.round(LINES[3].dur * 0.75), span: true },
  { label: 'कब', value: 'कल सुबह', at: LINES[5].at + Math.round(LINES[5].dur * 0.7) },
  { label: 'Delivery', value: 'घर पर', at: LINES[7].at + Math.round(LINES[7].dur * 0.3) },
  { label: 'पता', value: '21, मेन बाज़ार', at: LINES[7].at + Math.round(LINES[7].dur * 0.65) },
  { label: 'नाम', value: 'रमेश कुमार', at: LINES[7].at + Math.round(LINES[7].dur * 0.95) },
];
const ORDER_DONE = LINES[8].at + Math.round(LINES[8].dur * 0.8);
const OrderField: React.FC<{ ft: number; fld: (typeof FIELDS)[number] }> = ({ ft, fld }) => {
  const filled = ft >= fld.at;
  const k = ip(ft, [fld.at, fld.at + 14], [0, 1]);
  const flash = interpolate(ft, [fld.at, fld.at + 4, fld.at + 26], [0, 1, 0], cl);
  return (
    <div style={{ gridColumn: fld.span ? 'span 2' : 'span 1', height: 60, borderRadius: 20, background: filled ? `rgba(142,240,198,${0.10 + flash * 0.3})` : 'rgba(255,255,255,.05)', border: `2px ${filled ? 'solid' : 'dashed'} ${filled ? 'rgba(142,240,198,.6)' : 'rgba(255,255,255,.18)'}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', boxShadow: flash > 0.05 ? `0 0 ${flash * 30}px rgba(142,240,198,.6)` : 'none', overflow: 'hidden' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 19, color: filled ? K.mint : 'rgba(255,255,255,.42)', lineHeight: 1.1 }}>{fld.label}</div>
        {filled
          ? <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 25, color: '#fff', whiteSpace: 'nowrap', lineHeight: 1.15, opacity: k, transform: `translateY(${(1 - k) * 8}px)` }}>{fld.value}</div>
          : <div style={{ width: '70%', height: 9, borderRadius: 5, background: 'rgba(255,255,255,.14)', marginTop: 9 }} />}
      </div>
      {filled && <div style={{ transform: `scale(${k})`, flex: 'none' }}><Check size={28} /></div>}
    </div>
  );
};
const LiveOrder: React.FC<{ ft: number }> = ({ ft }) => {
  const done = ft >= ORDER_DONE;
  const dk = ip(ft, [ORDER_DONE, ORDER_DONE + 12], [0, 1]);
  const flash = interpolate(ft, [ORDER_DONE, ORDER_DONE + 4, ORDER_DONE + 30], [0, 1, 0], cl);
  return (
    <div style={{ height: 282, borderRadius: 38, ...GLASS(0.08), border: `2.5px solid ${done ? K.mint : 'rgba(255,255,255,.16)'}`, boxShadow: `0 0 ${flash * 70}px rgba(142,240,198,${flash * 0.6}), 0 18px 44px rgba(0,0,0,.35)`, padding: '14px 18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 48 }}>
        {done ? <Check size={36} /> : <div style={{ width: 30, height: 30, borderRadius: 15, border: '5px solid rgba(255,255,255,.2)', borderTopColor: K.mint, transform: `rotate(${ft * 14}deg)` }} />}
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 31, color: '#fff' }}>{done ? 'ऑर्डर नोट हो गया' : 'ऑर्डर नोट हो रहा है…'}</div>
        <div style={{ marginLeft: 'auto', fontFamily: BODY, fontWeight: 800, fontSize: 21, letterSpacing: 2, color: K.mint, opacity: done ? dk : 0.7 }}>{done ? 'SAVED' : 'LIVE'}</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 6 }}>{FIELDS.map((fld) => <OrderField key={fld.label} ft={ft} fld={fld} />)}</div>
    </div>
  );
};
const VoiceCall: React.FC = () => {
  const f = useCurrentFrame();
  const ft = f + FT;
  const t = 20 + Math.floor(ft / 30);
  const dot = 0.55 + 0.45 * Math.abs(Math.sin(f / 9));
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg,#17503F 0%,#0B1613 52%)' }}>
      <div style={{ position: 'absolute', top: 62, left: 26, right: 26, height: 124, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: '#fff' }}>Ramesh Kumar</div>
          <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 27, color: K.mint }}>कॉल चालू · 0{Math.floor(t / 60)}:{String(t % 60).padStart(2, '0')}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,90,95,.18)', border: '2px solid #FF5A5F', borderRadius: 999, padding: '8px 22px' }}>
          <div style={{ width: 16, height: 16, borderRadius: 8, background: '#FF5A5F', opacity: dot, boxShadow: '0 0 14px #FF5A5F' }} />
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 27, color: '#fff' }}>LIVE call</div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 198, left: 22, right: 22 }}><Party amp={speaking(ft, 'caller')} lvl={level(ft, 'caller')} /></div>
      <div style={{ position: 'absolute', top: 400, left: 22, right: 22 }}><Party ai amp={speaking(ft, 'ai')} lvl={level(ft, 'ai')} /></div>
      <div style={{ position: 'absolute', top: 602, left: 22, right: 22 }}><Caption ft={ft} /></div>
      <div style={{ position: 'absolute', top: 822, left: 22, right: 22 }}><LiveOrder ft={ft} /></div>
    </AbsoluteFill>
  );
};
const SceneC: React.FC = () => (
  <AbsoluteFill>
    <Backdrop />
    <Sequence from={0} durationInFrames={VOICE0 + 4}><Hl words={[['कोई न उठाए,', false], ['Munshi उठाता है।', true]]} top={185} size={90} step={6} /></Sequence>
    <Sequence from={VOICE0 + 4} durationInFrames={C_LEN}><Hl words={[['आवाज़ में बात,', false], ['order live नोट।', true]]} top={185} size={90} step={6} /></Sequence>
    <Phone top={470} tilt={-4}>
      <Sequence from={0} durationInFrames={VOICE0 + 16}><CallScreen /></Sequence>
      <Sequence from={VOICE0} durationInFrames={C_LEN}><Wipe enabled at={[334, 800]} len={14}><VoiceCall /></Wipe></Sequence>
    </Phone>
  </AbsoluteFill>
);

/* =================== D: sorts (light, 7 s) =================== */
const LANES = [
  { en: 'Needs you', hi: 'आपके लिए', bg: 'linear-gradient(160deg,#FFF1E2,#FFE3C8)', br: '#F5BE8A', ac: '#B4480A', y: 640, icon: 'star' as const },
  { en: 'Good to know', hi: 'बस जानकारी', bg: 'linear-gradient(160deg,#E6F7EF,#D0F0E1)', br: '#8AD3B0', ac: '#07573F', y: 896, icon: 'info' as const },
  { en: 'Not worth it', hi: 'ज़रूरी नहीं', bg: 'linear-gradient(160deg,#EEF1F0,#E1E6E4)', br: '#C5CEC9', ac: '#53625C', y: 1152, icon: 'ban' as const },
];
const LaneBox: React.FC<{ i: number; land: number }> = ({ i, land }) => {
  const f = useCurrentFrame(); const L = LANES[i];
  const s = useSpr(4 + i * 5, 16, 150);
  const pulse = interpolate(f, [land, land + 6, land + 24], [0, 1, 0], cl);
  const filled = f >= land;
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: L.y, height: 236, borderRadius: 46, background: L.bg, border: `4px solid ${L.br}`, boxShadow: `0 ${14 + pulse * 10}px ${34 + pulse * 40}px ${filled ? L.ac + '33' : 'rgba(15,31,27,.10)'}`, transform: `translateY(${(1 - s) * 80}px) scale(${1 + pulse * 0.02})`, opacity: Math.min(1, s * 2) }}>
      <div style={{ position: 'absolute', left: 34, top: 16, display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 46, height: 46, borderRadius: 23, background: L.ac, display: 'grid', placeItems: 'center' }}><Icon kind={L.icon} size={28} /></div>
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: L.ac }}>{L.en}</span>
        <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 29, color: L.ac, opacity: 0.8 }}>· {L.hi}</span>
      </div>
      <div style={{ position: 'absolute', right: 30, top: 14, minWidth: 52, height: 52, borderRadius: 26, background: L.ac, color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 32, display: 'grid', placeItems: 'center', transform: `scale(${1 + pulse * 0.4})` }}>{filled ? 1 : 0}</div>
    </div>
  );
};
const MiniWave: React.FC<{ on: boolean }> = ({ on }) => {
  const f = useCurrentFrame();
  return <div style={{ display: 'flex', alignItems: 'center', gap: 5, height: 44 }}>{Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ width: 7, height: on ? 8 + 32 * Math.abs(Math.sin(f * 0.45 + i * 0.9)) : 8, borderRadius: 4, background: K.green }} />)}</div>;
};
const SortCard: React.FC<{ spawn: number; fly: number; lane: 0 | 1 | 2; ini: string; ic: string; title: string; post: string; chip: string; chipBg: string; chipFg: string }> = ({ spawn, fly, lane, ini, ic, title, post, chip, chipBg, chipFg }) => {
  const f = useCurrentFrame();
  if (f < spawn) return null;
  const L = LANES[lane];
  const x = ip(f, [spawn, spawn + 14], [1150, 100]);
  const y = ip(f, [fly, fly + 22], [470, L.y + 70], Easing.bezier(0.34, 1.35, 0.64, 1));
  const landed = f >= fly + 16;
  const jig = f < spawn + 16 ? Math.sin(f * 1.6) * 3 : 0;
  const land = interpolate(f, [fly + 16, fly + 22, fly + 40], [0, 1, 0], cl);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 146, borderRadius: 38, background: '#fff', border: `4px solid ${landed ? L.br : K.line}`, boxShadow: '0 20px 48px rgba(15,31,27,.22)', display: 'flex', alignItems: 'center', gap: 24, padding: '0 30px', transform: `rotate(${jig}deg) scale(${1 + land * 0.03})`, zIndex: 10 }}>
      <div style={{ width: 88, height: 88, borderRadius: 44, background: ic, display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 34, color: '#fff', flex: 'none' }}>{ini}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: K.text }}>{title}</div>
        <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 28, color: K.muted, whiteSpace: 'nowrap' }}>{landed ? post : 'Munshi आवाज़ में बात कर रहा है…'}</div>
      </div>
      {!landed && <MiniWave on={f >= spawn + 12 && f < fly} />}
      {landed && <div style={{ background: chipBg, color: chipFg, fontFamily: FONT, fontWeight: 800, fontSize: 27, padding: '10px 22px', borderRadius: 999, whiteSpace: 'nowrap', opacity: ip(f, [fly + 18, fly + 28], [0, 1]), transform: `scale(${0.8 + 0.2 * ip(f, [fly + 18, fly + 30], [0, 1])})` }}>{chip}</div>}
    </div>
  );
};
const SceneD: React.FC = () => {
  const f = useCurrentFrame();
  const cnt = useSpr(172, 13, 170);
  return (
    <AbsoluteFill>
      <LightBackdrop />
      <Hl words={[['कौन सा call ज़रूरी?', false], ['Munshi छाँटता है।', true]]} top={195} size={84} tone="ink" dark={false} step={8} />
      <div style={{ position: 'absolute', left: 100, top: 470, width: 880, height: 146, borderRadius: 38, border: '4px dashed rgba(15,31,27,.26)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontFamily: BODY, fontWeight: 700, fontSize: 33, color: 'rgba(15,31,27,.42)', opacity: Math.min(ip(f, [6, 20], [0, 1]), ip(f, [160, 176], [1, 0])) }}><span style={{ fontSize: 42 }}>↓</span> अगला call यहाँ आएगा</div>
      {[0, 1, 2].map((i) => <LaneBox key={i} i={i} land={[52, 108, 164][i]} />)}
      <SortCard spawn={10} fly={30} lane={0} ini="RK" ic="linear-gradient(145deg,#2BD39A,#0B7A5B)" title="Ramesh Kumar" post="ऑर्डर: 10 kg आटा, 2 kg चीनी" chip="To do 2" chipBg="#FFEBD9" chipFg="#B4480A" />
      <SortCard spawn={66} fly={86} lane={1} ini="?" ic="linear-gradient(145deg,#8FB0A5,#5F8479)" title="अनजान नंबर" post="पूछा: दुकान कब खुली है?" chip="WhatsApp ✓" chipBg="#DDF3EA" chipFg="#07573F" />
      <SortCard spawn={122} fly={142} lane={2} ini="QL" ic="linear-gradient(145deg,#A5B0AC,#74827D)" title="Quick Loan Offer" post="सेल्स call" chip="अलग रखा" chipBg="#E4E8E6" chipFg="#4A5853" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1450, display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * cnt})`, opacity: Math.min(1, cnt * 2) }}>
        <div style={{ background: 'linear-gradient(135deg,#17352D,#0B1B16)', borderRadius: 60, padding: '22px 52px', display: 'flex', alignItems: 'center', gap: 26, boxShadow: '0 24px 60px rgba(15,31,27,.4)' }}>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 84, color: '#fff', lineHeight: 1 }}>3</span>
          <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36, color: '#B9D3CB' }}>call आए →</span>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 84, lineHeight: 1, background: GRAD.mint, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>1</span>
          <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36, color: '#fff' }}>आपके लिए</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1588, textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 34, color: K.muted, opacity: ip(f, [188, 202], [0, 1]) }}>बाकी दो Munshi ने संभाल लिए।</div>
    </AbsoluteFill>
  );
};

/* =================== E: tells the owner (4 s): the app's home + the call =================== */
const OwnerHome: React.FC<{ f: number }> = ({ f }) => {
  const card = useSpr(8, 15, 150);
  const bump = interpolate(f, [18, 24, 40], [1, 1.35, 1], cl);
  const hint = ip(f, [30, 44], [0, 1]);
  return (
    <AbsoluteFill style={{ background: '#F4F6F5' }}>
      <div style={{ padding: '84px 28px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 28, color: K.muted }}>शुभ संध्या</div><div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 56, color: K.text }}>शर्मा जी</div></div>
        <div style={{ background: '#DDF3EA', borderRadius: 999, padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 12, fontFamily: FONT, fontWeight: 800, fontSize: 27, color: '#07573F' }}><div style={{ width: 14, height: 14, borderRadius: 7, background: K.deep }} />Assistant on</div>
      </div>
      <div style={{ margin: '26px 24px 0', borderRadius: 44, background: 'linear-gradient(150deg,#14241F,#0A1411)', padding: '28px 32px', boxShadow: '0 22px 50px rgba(15,31,27,.35)' }}>
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 25, letterSpacing: 2, color: '#FFB878' }}>NEEDS YOU</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 112, color: '#fff', lineHeight: 1.1, transform: `scale(${bump})`, transformOrigin: 'left center' }}>1</div>
          <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 29, color: '#C7D6D1', textAlign: 'right', lineHeight: 1.35 }}>call आपके reply का<br />इंतज़ार कर रहा है</div>
        </div>
        <div style={{ height: 2, background: 'rgba(255,255,255,.14)', margin: '14px 0' }} />
        <div style={{ display: 'flex', gap: 40, fontFamily: BODY, fontWeight: 600, fontSize: 28, color: '#C7D6D1' }}><span><b style={{ color: '#fff', fontFamily: FONT, fontSize: 36 }}>12</b> answered this week</span><span><b style={{ color: '#fff', fontFamily: FONT, fontSize: 36 }}>4</b> not worth your time</span></div>
      </div>
      <div style={{ margin: '24px 24px 0', borderRadius: 38, background: '#fff', border: `3px solid ${hint > 0.5 ? K.green : '#E3E9E6'}`, padding: '24px 28px', display: 'flex', gap: 22, boxShadow: hint > 0.5 ? '0 0 0 8px rgba(31,163,122,.15)' : 'none', transform: `translateY(${(1 - card) * 220}px)`, opacity: Math.min(1, card * 2) }}>
        <div style={{ width: 86, height: 86, borderRadius: 43, background: '#DDF3EA', display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 34, color: '#07573F', flex: 'none' }}>RK</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: K.text }}>Ramesh Kumar</span><span style={{ fontFamily: BODY, fontSize: 25, color: K.muted }}>अभी</span></div>
          <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 31, color: '#33433E', lineHeight: 1.38, marginTop: 6 }}>कल सुबह 10 kg आटा और 2 kg चीनी, घर पर delivery।</div>
          <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>{[['2 to do', '#FFEBD9', '#B4480A'], ['order', '#EEF1F0', '#53625C'], ['WhatsApp भेजा', '#DDF3EA', '#07573F']].map(([t, b, c]) => <span key={t} style={{ background: b, color: c, fontFamily: BODY, fontWeight: 700, fontSize: 24, padding: '6px 18px', borderRadius: 999 }}>{t}</span>)}</div>
        </div>
      </div>
      {f >= 46 && <div style={{ position: 'absolute', left: 520, top: 860, width: 110, height: 110, borderRadius: 55, border: '6px solid rgba(255,176,32,.95)', transform: `scale(${0.4 + ip(f, [46, 60], [0, 1])})`, opacity: 1 - ip(f, [46, 60], [0, 0.7]) }} />}
    </AbsoluteFill>
  );
};
const OwnerDetail: React.FC = () => {
  const f = useCurrentFrame();
  const rows: [string, string][] = [['आइटम', 'आटा 10 kg · चीनी 2 kg'], ['कब', 'कल सुबह'], ['पता', '21, मेन बाज़ार']];
  const btn = useSpr(36, 14, 170);
  const pressed = f >= 52;
  const tap = ip(f, [48, 64], [0, 1]);
  return (
    <AbsoluteFill style={{ background: '#F4F6F5' }}>
      <div style={{ padding: '86px 28px 0' }}>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, color: K.deep }}>‹ Calls</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 14 }}>
          <div style={{ width: 92, height: 92, borderRadius: 46, background: '#DDF3EA', display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 36, color: '#07573F' }}>RK</div>
          <div><div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 48, color: K.text }}>Ramesh Kumar</div><div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 26, color: K.muted }}>Phone call · अभी · Hinglish</div></div>
        </div>
      </div>
      <div style={{ margin: '22px 24px 0', background: '#fff', border: `2px solid ${K.line}`, borderRadius: 36, padding: '22px 28px' }}>
        <div style={{ display: 'flex', gap: 10 }}><span style={{ background: '#FFEBD9', color: '#B4480A', fontFamily: BODY, fontWeight: 700, fontSize: 25, padding: '6px 18px', borderRadius: 999 }}>Needs you</span><span style={{ background: '#EEF1F0', color: '#53625C', fontFamily: BODY, fontWeight: 700, fontSize: 25, padding: '6px 18px', borderRadius: 999 }}>order</span></div>
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 36, color: K.text, lineHeight: 1.38, marginTop: 14 }}>Ramesh को कल सुबह 10 kg आटा और 2 kg चीनी चाहिए, घर पर delivery।</div>
      </div>
      <div style={{ margin: '18px 24px 0', background: '#fff', border: `2px solid ${K.line}`, borderRadius: 36, padding: '18px 28px 6px' }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: K.text, marginBottom: 6 }}>Order note</div>
        {rows.map(([l, v], i) => { const s = spring({ frame: f - (14 + i * 6), fps: 30, config: { damping: 14, stiffness: 200 } }); return <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 0', borderTop: `2px solid ${K.line}`, opacity: Math.min(1, s * 2), transform: `translateX(${(1 - s) * -50}px)` }}><Check size={34} /><span style={{ fontFamily: BODY, fontWeight: 600, fontSize: 26, color: K.muted, width: 120 }}>{l}</span><span style={{ fontFamily: BODY, fontWeight: 800, fontSize: 32, color: K.text }}>{v}</span></div>; })}
      </div>
      <div style={{ position: 'absolute', left: 24, right: 24, bottom: 36, transform: `translateY(${(1 - btn) * 140}px) scale(${pressed ? 0.97 : 1})`, opacity: Math.min(1, btn * 2) }}>
        <div style={{ background: pressed ? '#07573F' : 'linear-gradient(135deg,#1FA37A,#0B7A5B)', borderRadius: 999, height: 104, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: '#fff', boxShadow: '0 14px 36px rgba(11,122,91,.45)' }}><Handset size={46} /> Call back +91 98765 43210</div>
        {f >= 48 && <div style={{ position: 'absolute', left: '50%', top: '50%', width: 120, height: 120, marginLeft: -60, marginTop: -60, borderRadius: 60, border: '6px solid rgba(255,176,32,.95)', transform: `scale(${0.4 + tap})`, opacity: 1 - tap * 0.7 }} />}
      </div>
    </AbsoluteFill>
  );
};
const OwnerApp: React.FC = () => {
  const f = useCurrentFrame();
  const sw = ip(f, [54, 68], [0, 1], Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${-sw * 668}px)` }}><OwnerHome f={f} /></AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${(1 - sw) * 668}px)` }}><Sequence from={56} durationInFrames={80}><OwnerDetail /></Sequence></AbsoluteFill>
    </AbsoluteFill>
  );
};
const SceneE: React.FC = () => (
  <AbsoluteFill>
    <Backdrop />
    <Hl words={[['आपको मिलता है', false], ['एक line, एक tap।', true]]} top={185} size={90} step={7} />
    <Phone top={470} tilt={3}><OwnerApp /></Phone>
  </AbsoluteFill>
);

/* =================== F: WhatsApp message to the caller (6 s) =================== */
const SceneF: React.FC = () => {
  const f = useCurrentFrame();
  const ban = interpolate(f, [4, 18, 40, 54], [-240, 0, 0, -240], cl);
  const bub = useSpr(46, 14, 170);
  const rep = useSpr(142, 14, 190);
  const tick = f >= 122;
  const chip = useSpr(4, 15, 170);
  return (
    <AbsoluteFill>
      <Backdrop />
      <Hl words={[['Caller को भी', false], ['WhatsApp मैसेज।', true]]} top={150} size={88} step={7} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 405, display: 'flex', justifyContent: 'center', opacity: Math.min(1, chip * 2), transform: `scale(${0.8 + 0.2 * chip})` }}>
        <div style={{ ...GLASS(0.08), borderColor: 'rgba(142,240,198,.5)', color: K.mint, fontFamily: BODY, fontWeight: 700, fontSize: 32, padding: '6px 28px', borderRadius: 999 }}>Ramesh के phone पर</div>
      </div>
      <Phone top={480} tilt={-3}>
        <AbsoluteFill style={{ background: '#ECE5DD' }}>
          <div style={{ background: '#075E54', padding: '84px 28px 22px', display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 82, height: 82, borderRadius: 41, background: '#DCF8C6', display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 38, color: '#075E54' }}>श</div>
            <div><div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 38, color: '#fff' }}>शर्मा किराना</div><div style={{ fontFamily: BODY, fontSize: 26, color: '#B5D9D2' }}>WhatsApp · business · AI assistant</div></div>
          </div>
          <div style={{ padding: '30px 22px', display: 'flex', flexDirection: 'column', gap: 26 }}>
            <div style={{ alignSelf: 'center', background: '#E1F2FB', borderRadius: 14, padding: '6px 22px', fontFamily: BODY, fontWeight: 600, fontSize: 24, color: '#4A6572' }}>आज</div>
            <div style={{ alignSelf: 'flex-start', maxWidth: 612, background: '#fff', borderRadius: 30, borderTopLeftRadius: 8, padding: '24px 28px 14px', boxShadow: '0 1px 4px rgba(0,0,0,.2)', transform: `scale(${0.7 + 0.3 * bub})`, opacity: Math.min(1, bub * 2), transformOrigin: 'left top' }}>
              <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 35, color: '#111', lineHeight: 1.42 }}>नमस्ते रमेश जी! मैं शर्मा किराना का AI असिस्टेंट हूँ। आपकी call नोट हो गई है।</div>
              <div style={{ marginTop: 14, background: '#F0F7F4', borderRadius: 18, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 14, fontFamily: BODY, fontWeight: 700, fontSize: 34, color: '#0F3D31', opacity: ip(f, [70, 82], [0, 1]) }}><Pin />21, Main Bazaar</div>
              <div style={{ marginTop: 10, background: '#F0F7F4', borderRadius: 18, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 14, fontFamily: BODY, fontWeight: 700, fontSize: 34, color: '#0F3D31', opacity: ip(f, [88, 100], [0, 1]) }}><Clock />रोज़ 8 am – 9 pm</div>
              <div style={{ marginTop: 14, fontFamily: BODY, fontWeight: 600, fontSize: 32, color: '#333', lineHeight: 1.4, opacity: ip(f, [104, 116], [0, 1]) }}>कुछ जोड़ना हो तो यहीं reply करें, मालिक आपसे बात करेंगे।</div>
              <div style={{ textAlign: 'right', fontFamily: BODY, fontSize: 22, color: '#6b7a76', marginTop: 4 }}>7:52 pm <span style={{ color: tick ? '#34B7F1' : '#9AA9A4', marginLeft: 6, fontWeight: 800 }}>✓✓</span></div>
            </div>
            <div style={{ alignSelf: 'flex-end', maxWidth: 420, background: '#DCF8C6', borderRadius: 30, borderTopRightRadius: 8, padding: '16px 24px 10px', fontFamily: BODY, fontWeight: 600, fontSize: 32, color: '#111', boxShadow: '0 1px 4px rgba(0,0,0,.2)', transform: `scale(${0.7 + 0.3 * rep})`, opacity: Math.min(1, rep * 2), transformOrigin: 'right top' }}>ठीक है, धन्यवाद।<div style={{ textAlign: 'right', fontSize: 22, color: '#6b7a76' }}>7:53 pm</div></div>
          </div>
          <div style={{ position: 'absolute', top: 70, left: 22, right: 22, height: 118, borderRadius: 34, background: 'rgba(255,255,255,.97)', display: 'flex', alignItems: 'center', gap: 20, padding: '0 24px', transform: `translateY(${ban}px)`, zIndex: 40, boxShadow: '0 16px 44px rgba(0,0,0,.35)' }}>
            <WaIcon size={66} />
            <div><div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 30, color: '#111' }}>शर्मा किराना</div><div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 27, color: '#444' }}>आपकी call नोट हो गई है…</div></div>
          </div>
        </AbsoluteFill>
      </Phone>
    </AbsoluteFill>
  );
};

/* =================== H1: the difference (5.5 s) =================== */
const Flow: React.FC<{ items: string[]; at: number; ok: boolean }> = ({ items, at, ok }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'nowrap' }}>
      {items.map((t, i) => {
        const s = spring({ frame: f - at - i * 12, fps, config: { damping: 15, stiffness: 190 } });
        return (
          <React.Fragment key={t}>
            {i > 0 && <div style={{ opacity: s, color: ok ? K.mint : 'rgba(255,255,255,.4)', fontFamily: FONT, fontWeight: 800, fontSize: 34 }}>→</div>}
            <div style={{ opacity: Math.min(1, s * 2), transform: `scale(${0.7 + 0.3 * s})`, background: ok ? 'rgba(142,240,198,.14)' : 'rgba(255,255,255,.07)', border: `2px solid ${ok ? 'rgba(142,240,198,.55)' : 'rgba(255,90,95,.45)'}`, color: ok ? '#E9FFF5' : '#FFD0D2', fontFamily: BODY, fontWeight: 700, fontSize: 29, padding: '10px 20px', borderRadius: 999, whiteSpace: 'nowrap' }}>{t}</div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
const SceneH1: React.FC = () => {
  const f = useCurrentFrame();
  const p1 = useSpr(8, 16, 130);
  const p2 = useSpr(62, 16, 130);
  const zero = useSpr(34, 14, 170);
  const money = Math.round(ip(f, [96, 130], [0, 650], Easing.out(Easing.cubic)));
  const glow = interpolate(f, [128, 134, 160], [0, 1, 0.35], cl);
  return (
    <AbsoluteFill>
      <Backdrop hue="gold" />
      <Hl words={[['एक call,', false], [`${rupee(650)} का फ़र्क़।`, true]]} top={150} size={86} tone="gold" step={8} />
      <div style={{ position: 'absolute', left: 50, right: 50, top: 560, height: 380, borderRadius: 54, ...GLASS(0.07), borderColor: 'rgba(255,90,95,.5)', padding: '30px 34px', transform: `translateY(${(1 - p1) * 160}px)`, opacity: Math.min(1, p1 * 2) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><Cross size={46} bg={K.redDeep} /><span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: '#FFB3B5' }}>बिना Munshi</span></div>
        <div style={{ marginTop: 26 }}><Flow items={['Call miss', 'ग्राहक दूसरी दुकान']} at={22} ok={false} /></div>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end', gap: 18, marginTop: 20, transform: `scale(${0.6 + 0.4 * zero})`, transformOrigin: 'right center', opacity: Math.min(1, zero * 2) }}>
          <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 34, color: 'rgba(255,255,255,.65)' }}>order की कमाई</span>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 130, lineHeight: 1, color: '#FF7A7E', textShadow: '0 0 40px rgba(255,90,95,.5)' }}>₹0</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 50, right: 50, top: 985, height: 470, borderRadius: 54, ...GLASS(0.09), borderColor: `rgba(142,240,198,${0.45 + glow * 0.5})`, boxShadow: `0 24px 64px rgba(0,0,0,.4), 0 0 ${glow * 90}px rgba(255,176,32,${glow * 0.55}), inset 0 1px 0 rgba(255,255,255,.2)`, padding: '30px 34px', transform: `translateY(${(1 - p2) * 200}px)`, opacity: Math.min(1, p2 * 2) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><Check size={46} /><span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: K.mint }}>Munshi के साथ</span></div>
        <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Flow items={['Call उठा', 'Order नोट']} at={76} ok />
          <Flow items={['WhatsApp गया', 'Call back एक tap']} at={96} ok />
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end', gap: 18, marginTop: 14 }}>
          <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 34, color: 'rgba(255,255,255,.75)' }}>order बचा</span>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 150, lineHeight: 1, background: GRAD.gold, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', filter: `drop-shadow(0 0 ${20 + glow * 40}px rgba(255,176,32,.6))`, transform: `scale(${1 + glow * 0.06})`, transformOrigin: 'right center' }}>{rupee(money)}</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1500, textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 36, color: 'rgba(255,255,255,.7)', opacity: ip(f, [136, 150], [0, 1]) }}>(उदाहरण: एक छोटे order की कीमत)</div>
    </AbsoluteFill>
  );
};

/* =================== H2: the numbers it improves (6.5 s) =================== */
const KPI: React.FC<{ i: number; n: number; prefix?: string; label: string; sub: string; icon: 'call' | 'box' | 'star' | 'ban' | 'chat' | 'rupee'; accent: string; at: number }> = ({ i, n, prefix = '', label, sub, icon, accent, at }) => {
  const f = useCurrentFrame();
  const s = useSpr(at, 15, 150);
  const v = Math.round(ip(f, [at + 4, at + 38], [0, n], Easing.out(Easing.cubic)));
  const x = 50 + (i % 2) * 484; const y = 540 + Math.floor(i / 2) * 330;
  const shown = prefix === '₹' ? rupee(v) : String(v);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 496 - 12, height: 298, borderRadius: 48, ...GLASS(0.09), borderColor: `${accent}77`, padding: '26px 30px', transform: `translateY(${(1 - s) * 120}px) scale(${0.92 + 0.08 * s})`, opacity: Math.min(1, s * 2), overflow: 'hidden' }}>
      <div style={{ position: 'absolute', right: -40, top: -40, width: 170, height: 170, borderRadius: 85, background: accent, opacity: 0.18, filter: 'blur(18px)' }} />
      <div style={{ width: 58, height: 58, borderRadius: 29, background: accent, display: 'grid', placeItems: 'center', boxShadow: `0 0 28px ${accent}88` }}><Icon kind={icon} size={32} color={K.ink} /></div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 112, lineHeight: 1.05, color: '#fff', marginTop: 14, letterSpacing: -2 }}>{shown}</div>
      <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 31, color: '#fff', marginTop: 4, lineHeight: 1.25 }}>{label}</div>
      <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 25, color: 'rgba(255,255,255,.62)', marginTop: 2 }}>{sub}</div>
    </div>
  );
};
const SceneH2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Backdrop />
      <Hl words={[['हर हफ़्ते', false], ['का फ़ायदा', true]]} top={150} size={96} step={8} />
      <KPI i={0} n={12} label="calls Munshi ने उठाए" sub="आप busy थे" icon="call" accent={K.mint} at={14} />
      <KPI i={1} n={5} label="orders नोट हुए" sub="नाम, पता, items, समय" icon="box" accent={K.gold} at={26} />
      <KPI i={2} n={3} label="सिर्फ़ आपके लिए" sub="Needs you" icon="star" accent="#FFB878" at={38} />
      <KPI i={3} n={4} label="बेकार calls अलग" sub="Not worth it" icon="ban" accent="#B6C2BD" at={50} />
      <KPI i={4} n={9} label="callers को WhatsApp" sub="पता + समय भेजा" icon="chat" accent="#25D366" at={62} />
      <KPI i={5} n={3400} prefix="₹" label="के orders संभले" sub="miss होते तो जा सकते थे" icon="rupee" accent={K.gold} at={74} />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1560, textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 34, color: 'rgba(255,255,255,.7)', opacity: ip(f, [120, 136], [0, 1]) }}>उदाहरण · आपके numbers अलग होंगे</div>
    </AbsoluteFill>
  );
};

/* =================== G: end card =================== */
const SceneG: React.FC = () => {
  const l = useSpr(0, 10, 120);
  const w = useSpr(10, 14, 150);
  const t = useSpr(20, 15, 150);
  const b = useSpr(30, 13, 190);
  const n = useSpr(42, 16, 150);
  const a = useSpr(52, 16, 150);
  const f = useCurrentFrame();
  const pulse = 1 + 0.025 * Math.sin(f / 7);
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 32 }}>
        <div style={{ transform: `scale(${l})`, opacity: Math.min(1, l * 2), filter: 'drop-shadow(0 0 70px rgba(142,240,198,.6))' }}><Logo size={230} /></div>
        <div style={{ fontFamily: FONT, fontSize: 130, fontWeight: 800, color: '#fff', letterSpacing: -3, transform: `translateY(${(1 - w) * 50}px)`, opacity: Math.min(1, w * 2) }}>Munshi</div>
        <div style={{ fontFamily: FONT, fontSize: 60, fontWeight: 800, textAlign: 'center', padding: '0 80px', lineHeight: 1.25, transform: `translateY(${(1 - t) * 40}px)`, opacity: Math.min(1, t * 2) }}><span style={{ background: GRAD.mint, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>आप busy हैं? Munshi है ना।</span></div>
        <div style={{ transform: `scale(${(0.7 + 0.3 * b) * pulse})`, opacity: Math.min(1, b * 2), background: 'linear-gradient(135deg,#2BD39A,#0B7A5B)', color: '#fff', fontFamily: FONT, fontSize: 56, fontWeight: 800, padding: '28px 58px', borderRadius: 999, boxShadow: '0 16px 50px rgba(31,163,122,.55)', textAlign: 'center', lineHeight: 1.2 }}>Comment करें: <span style={{ color: '#FFF3C4' }}>MUNSHI</span></div>
        <div style={{ fontFamily: BODY, fontSize: 40, color: '#E3EFEA', fontWeight: 600, textAlign: 'center', padding: '0 80px', lineHeight: 1.35, opacity: Math.min(1, n * 2), transform: `translateY(${(1 - n) * 30}px)` }}>दिलचस्पी है? हम आपसे संपर्क करेंगे।</div>
        <div style={{ fontFamily: BODY, fontSize: 30, color: '#9DB3AC', fontWeight: 600, opacity: Math.min(1, a * 2) }}>Munshi AI असिस्टेंट है, और कॉलर को बताता है।</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* =================== the reel =================== */
const SFX = (at: number, file: string, volume = 0.5, dur = 60) => <Sequence key={`${file}${at}`} from={at} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/${file}`)} volume={volume} /></Sequence>;
const DUCK: [number, number][] = LINES.map((l) => [T.C + AUDIO0 + l.at, T.C + AUDIO0 + l.at + l.dur]);
const bedVol = (fr: number) => DUCK.reduce((v, [a, b]) => Math.min(v, interpolate(fr, [a - 12, a, b, b + 18], [0.4, 0.1, 0.1, 0.4], cl)), 0.4);

export const K5: React.FC = () => {
  const f = useCurrentFrame();
  const light = f >= T.D + 8 && f < T.E + 8;
  return (
    <AbsoluteFill style={{ background: K.ink }}>
      <Scene from={T.A} dur={T.B - T.A + 18} reveal={false}><SceneA /></Scene>
      <Scene from={T.B} dur={T.C - T.B + 18}><SceneB /></Scene>
      <Scene from={T.C} dur={T.D - T.C + 18}><SceneC /></Scene>
      <Scene from={T.D} dur={T.E - T.D + 18}><SceneD /></Scene>
      <Scene from={T.E} dur={T.F - T.E + 18}><SceneE /></Scene>
      <Scene from={T.F} dur={T.H1 - T.F + 18}><SceneF /></Scene>
      <Scene from={T.H1} dur={T.H2 - T.H1 + 18}><SceneH1 /></Scene>
      <Scene from={T.H2} dur={T.G - T.H2 + 18}><SceneH2 /></Scene>
      <Scene from={T.G} dur={T.END - T.G}><SceneG /></Scene>
      <Tracker light={light} />
      <ExTag light={light} />

      <Audio src={staticFile('sfx/k5-bed.wav')} volume={bedVol} />
      <Sequence from={T.C + AUDIO0} durationInFrames={Math.round(call.total * FPS) + 10} layout="none"><Audio src={staticFile('voice/k4_call.wav')} volume={1} /></Sequence>

      {SFX(0, 'ring.wav', 0.45, 36)}
      {[T.B, T.C, T.D, T.E, T.F, T.H1, T.H2, T.G].map((a) => SFX(a, 'whoosh.wav', 0.3, 40))}
      {[10, 34, 58].map((a) => SFX(a, 'pop.wav', 0.3, 20))}
      {SFX(80, 'ding.wav', 0.5, 40)}
      {[T.C + 2, T.C + 14].map((a) => SFX(a, 'ring.wav', 0.3, 30))}
      {SFX(T.C + 40, 'ding.wav', 0.5)}
      {FIELDS.map((fl) => SFX(T.C + AUDIO0 + fl.at, 'tick.wav', 0.45, 20))}
      {SFX(T.C + AUDIO0 + ORDER_DONE, 'ding.wav', 0.5)}
      {[52, 108, 164].map((a) => SFX(T.D + a + 2, 'tick.wav', 0.5, 20))}
      {SFX(T.D + 174, 'ding.wav', 0.5)}
      {SFX(T.E + 18, 'pop.wav', 0.4, 20)}
      {SFX(T.E + 50, 'tick.wav', 0.4, 20)}
      {SFX(T.E + 100, 'ding.wav', 0.5)}
      {SFX(T.F + 6, 'pop.wav', 0.4, 20)}
      {SFX(T.F + 46, 'pop.wav', 0.35, 20)}
      {SFX(T.F + 122, 'tick.wav', 0.4, 20)}
      {SFX(T.F + 142, 'pop.wav', 0.35, 20)}
      {SFX(T.H1 + 36, 'tick.wav', 0.5, 20)}
      {SFX(T.H1 + 126, 'ding.wav', 0.6)}
      {[14, 26, 38, 50, 62, 74].map((a) => SFX(T.H2 + a, 'pop.wav', 0.3, 20))}
      {SFX(T.G + 30, 'ding.wav', 0.5)}
    </AbsoluteFill>
  );
};

export const k5Dur = { K5: T.END };
