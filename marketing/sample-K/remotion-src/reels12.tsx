import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Badge, Bg, C, EndCard, Logo } from './ui';
import { BODY, FONT } from './fonts';
import { Handset, KW, Light } from './reels5';
import call from './k4_call.json';
import { Check, Clock, Glow, Lane, LANES, MissedCard, OrderRow, PhoneFrame, Pin, Scene, WaIcon, cl, ip, useSpr } from './reels10';

/* K3: the slow, voice-first version of K2.
   - The call is a real VOICE call: two voice panels (caller / Munshi) with live waveforms, live captions with the
     spoken word highlighted, and the actual voices playing. No chat bubbles.
   - Every beat is held long enough to read. Scene lengths are driven by the length of the spoken lines.
   30 fps. Timeline (frames): A hook 0-105 | B reveal 105-270 | C picks up + voice call 270-1140 | D sorts 1140-1470
   | E order 1470-1725 | F WhatsApp 1725-1995 | G end card 1995-2160.
   Voices are placeholder Piper Hindi voices (non-commercial licence): replace before this is posted as an ad.
   All names, numbers and lines are examples (उदाहरण). */

const FPS = 30;
const LINES = call.turns.map((t) => ({ who: t.who as 'ai' | 'caller', at: Math.round(t.start * FPS), dur: Math.round((t.end - t.start) * FPS), text: t.text }));
const CALL_FRAMES = Math.round(call.total * FPS);
const LAST_END = Math.max(...LINES.map((l) => l.at + l.dur));
const VOICE0 = 135; // scene-C frame where the voice-call screen takes over
const C_LEN = VOICE0 + CALL_FRAMES + 45;
const T = { A: 0, B: 105, C: 270, D: 270 + C_LEN, E: 270 + C_LEN + 330, F: 270 + C_LEN + 330 + 255, G: 270 + C_LEN + 330 + 255 + 270, END: 270 + C_LEN + 330 + 255 + 270 + 165 };

/* ---------- tracker + tag (global) ---------- */
const STEPS: [string, number, number, number][] = [
  ['उठाता है', T.C, T.C + VOICE0, 250], ['बात करता है', T.C + VOICE0, T.D, 300], ['छाँटता है', T.D, T.E, 255], ['नोट करता है', T.E, T.F, 290], ['WhatsApp भेजता है', T.F, T.G, 360],
];
const Tracker: React.FC<{ light: boolean }> = ({ light }) => {
  const f = useCurrentFrame();
  const vis = Math.min(ip(f, [T.C, T.C + 14], [0, 1]), ip(f, [T.G - 6, T.G + 6], [1, 0]));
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
  const o = ip(f, [T.G - 6, T.G + 6], [1, 0]);
  return <div style={{ position: 'absolute', right: 36, top: 100, opacity: o, background: light ? '#FFE9BF' : 'rgba(255,176,32,.18)', border: '2px solid #FFB020', color: light ? '#7A4B00' : '#FFD27A', fontFamily: BODY, fontWeight: 700, fontSize: 27, padding: '6px 18px', borderRadius: 999 }}>उदाहरण</div>;
};

/* =================== A: hook (3.5 s) =================== */
const SceneA: React.FC = () => {
  const f = useCurrentFrame();
  const shake = Math.sin(f * 1.6) * 14 * (f % 30 < 20 ? 1 : 0.25);
  const pill = useSpr(74, 12, 200);
  return (
    <AbsoluteFill>
      <Bg /><Glow />
      <KW words={[['काम में हैं,', false], ['call कौन उठाए?', true]]} size={100} top={170} dark align="center" step={8} />
      {['Ramesh Kumar', 'अनजान नंबर', 'सप्लायर', 'Sunita ji'].map((n, i) => <MissedCard key={n} name={n} at={12 + i * 16} i={i} />)}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1100, display: 'flex', justifyContent: 'center', transform: `scale(${0.5 + 0.5 * pill})`, opacity: Math.min(1, pill * 2) }}>
        <div style={{ background: '#C62828', color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 44, padding: '14px 40px', borderRadius: 999, boxShadow: '0 10px 40px rgba(198,40,40,.5)' }}>4 missed calls</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1280, display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'relative', width: 240, height: 240 }}>
          {[0, 1, 2].map((k) => { const p = ((f + k * 18) % 54) / 54; return <div key={k} style={{ position: 'absolute', left: 120 - (120 + p * 190), top: 120 - (120 + p * 190), width: 240 + p * 380, height: 240 + p * 380, borderRadius: '50%', border: '4px solid rgba(142,240,198,.7)', opacity: (1 - p) * 0.6 }} />; })}
          <div style={{ position: 'absolute', inset: 0, borderRadius: 120, background: `linear-gradient(145deg, ${C.green2}, ${C.green})`, display: 'grid', placeItems: 'center', boxShadow: '0 20px 60px rgba(31,163,122,.5)', transform: `rotate(${shake}deg)` }}><Handset size={130} /></div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* =================== B: product reveal (5.5 s) =================== */
const SceneB: React.FC = () => {
  const f = useCurrentFrame();
  const s = useSpr(0, 11, 110);
  const word = useSpr(24, 15, 140);
  const l2 = useSpr(50, 16, 150);
  const l3 = useSpr(66, 14, 150);
  const l4 = useSpr(104, 18, 130);
  return (
    <AbsoluteFill>
      <Bg /><Glow />
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i / 16) * Math.PI * 2; const d = ip(f, [0, 44], [60, 430 + (i % 3) * 70]); const o = ip(f, [0, 10, 50], [0, 1, 0]);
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

/* =================== C: picks up, then a real voice call =================== */
const CallScreen: React.FC = () => {
  const f = useCurrentFrame();
  const secs = Math.floor(ip(f, [8, 100], [0, 20], Easing.linear));
  const answered = f >= 118;
  const banner = ip(f, [118, 136], [-220, 0]);
  const shake = Math.sin(f * 1.7) * 10 * (answered ? 0 : 1);
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg,#1B5C48 0%,#0F1F1B 72%)' }}>
      {!answered && <div style={{ position: 'absolute', top: 110, width: '100%', textAlign: 'center', color: '#B9D3CB', fontFamily: BODY, fontSize: 30, fontWeight: 600 }}>Sharma Kirana · incoming call</div>}
      <div style={{ position: 'absolute', top: 250, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'relative', width: 230, height: 230 }}>
          {!answered && [0, 1].map((k) => { const p = ((f + k * 22) % 44) / 44; return <div key={k} style={{ position: 'absolute', left: -p * 80, top: -p * 80, width: 230 + p * 160, height: 230 + p * 160, borderRadius: '50%', border: '3px solid rgba(142,240,198,.6)', opacity: 1 - p }} />; })}
          <div style={{ width: 230, height: 230, borderRadius: 115, background: C.green2, display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 84, color: '#fff' }}>RK</div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 530, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 68, color: '#fff' }}>Ramesh Kumar</div>
      <div style={{ position: 'absolute', top: 625, width: '100%', textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 40, color: '#B9D3CB' }}>बज रहा है… 0:{String(secs).padStart(2, '0')}</div>
      {f >= 96 && <div style={{ position: 'absolute', top: 715, left: 40, right: 40, textAlign: 'center', fontFamily: BODY, fontWeight: 700, fontSize: 38, color: '#FFD27A', opacity: ip(f, [96, 110], [0, 1]) }}>20 सेकंड तक किसी ने नहीं उठाया</div>}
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

const speaking = (f: number, party: 'ai' | 'caller') =>
  Math.max(0, ...LINES.filter((l) => l.who === party).map((l) => interpolate(f, [l.at - 2, l.at + 3, l.at + l.dur - 3, l.at + l.dur + 4], [0, 1, 1, 0], cl)));
const level = (f: number, party: 'ai' | 'caller') => ((party === 'ai' ? call.env_ai : call.env_caller)[Math.max(0, Math.round(f))] ?? 0);

const Bars: React.FC<{ amp: number; on: boolean; color: string; seed: number }> = ({ amp, on, color, seed }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, height: 76 }}>
      {Array.from({ length: 31 }).map((_, i) => {
        const h = 6 + (3 + 62 * amp) * Math.abs(Math.sin(f * 0.43 + i * 0.8 + seed) * Math.cos(f * 0.19 + i * 1.3));
        return <div key={i} style={{ width: 8, height: h, borderRadius: 4, background: on ? color : 'rgba(255,255,255,.28)' }} />;
      })}
    </div>
  );
};
const Party: React.FC<{ ai?: boolean; amp: number; lvl: number }> = ({ ai, amp, lvl }) => (
  <div style={{ height: 270, borderRadius: 44, background: 'rgba(255,255,255,.06)', border: `3px solid ${amp > 0.5 ? C.mint : 'rgba(255,255,255,.14)'}`, boxShadow: `0 0 ${amp * 60}px rgba(142,240,198,${amp * 0.45})`, opacity: 0.72 + 0.28 * amp, padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 12 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
      {ai ? <div style={{ width: 118, height: 118, flex: 'none' }}><Logo size={118} /></div> : <div style={{ width: 118, height: 118, borderRadius: 59, background: C.green2, display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 44, color: '#fff', flex: 'none' }}>RK</div>}
      <div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#fff', whiteSpace: 'nowrap' }}>{ai ? 'Munshi · AI असिस्टेंट' : 'Ramesh (caller)'}</div>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, color: amp > 0.5 ? C.mint : '#9DB3AC' }}>{amp > 0.5 ? (ai ? 'बोल रहा है…' : 'बोल रहे हैं…') : (ai ? 'सुन रहा है' : 'सुन रहे हैं')}</div>
      </div>
    </div>
    <Bars amp={amp > 0.5 ? 0.18 + 0.82 * lvl : 0} on={amp > 0.5} color={ai ? C.mint : '#fff'} seed={ai ? 0 : 3} />
  </div>
);
const Caption: React.FC<{ f: number }> = ({ f }) => {
  const done = f >= LAST_END + 14;
  const active = [...LINES].reverse().find((l) => f >= l.at);
  const spin = useSpr(LAST_END + 14, 15, 180);
  const rot = f * 14;
  return (
    <div style={{ height: 236, borderRadius: 40, background: 'rgba(0,0,0,.38)', border: '2px solid rgba(255,255,255,.12)', padding: '16px 26px', position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: '#9DB3AC' }}>LIVE CAPTION</div>
        {active && !done && <div style={{ background: active.who === 'ai' ? C.mint : '#fff', color: C.ink, fontFamily: FONT, fontWeight: 800, fontSize: 24, padding: '2px 16px', borderRadius: 999 }}>{active.who === 'ai' ? 'Munshi (AI)' : 'Ramesh'}</div>}
      </div>
      {!active && <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 40, color: 'rgba(255,255,255,.6)' }}>कॉल जुड़ गई है…</div>}
      {active && !done && (() => {
        const words = active.text.split(' '); const p = Math.min(1, (f - active.at) / active.dur); const wl = words.map((w) => w.length + 1.5); const tot = wl.reduce((a, b) => a + b, 0); let acc = 0; let idx = 0; for (let k = 0; k < words.length; k++) { acc += wl[k]; if (p * tot >= acc) idx = k + 1; }
        return <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: active.text.length > 44 ? 37 : 42, lineHeight: 1.36 }}>{words.map((w, i) => <span key={i} style={{ color: p >= 1 || i < idx ? '#fff' : i === idx ? C.mint : 'rgba(255,255,255,.32)', marginRight: 12, display: 'inline-block' }}>{w}</span>)}</div>;
      })()}
      {done && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, opacity: Math.min(1, spin * 2), transform: `scale(${0.85 + 0.15 * spin})` }}>
          <div style={{ width: 54, height: 54, borderRadius: 27, border: '7px solid rgba(255,255,255,.25)', borderTopColor: C.mint, transform: `rotate(${rot}deg)` }} />
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#fff' }}>ऑर्डर नोट हो रहा है…</div>
        </div>
      )}
    </div>
  );
};
const CtlIcon: React.FC<{ kind: 'mic' | 'keys' | 'spk' | 'end'; on?: boolean }> = ({ kind, on }) => (
  <div style={{ width: 78, height: 78, borderRadius: 39, background: kind === 'end' ? '#E5484D' : on ? C.mint : 'rgba(255,255,255,.12)', display: 'grid', placeItems: 'center' }}>
    {kind === 'mic' && <svg width="38" height="38" viewBox="0 0 24 24"><path fill="#fff" d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11h-2z" /></svg>}
    {kind === 'keys' && <svg width="38" height="38" viewBox="0 0 24 24">{[5, 12, 19].flatMap((x) => [5, 12, 19].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={2.1} fill="#fff" />))}</svg>}
    {kind === 'spk' && <svg width="40" height="40" viewBox="0 0 24 24"><path fill={on ? C.ink : '#fff'} d="M3 9v6h4l5 5V4L7 9H3z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke={on ? C.ink : '#fff'} strokeWidth="2" strokeLinecap="round" /></svg>}
    {kind === 'end' && <div style={{ transform: 'rotate(135deg)' }}><Handset size={42} /></div>}
  </div>
);
const VoiceCall: React.FC = () => {
  const f = useCurrentFrame();
  const t = 20 + Math.floor(f / 30);
  const dot = 0.55 + 0.45 * Math.abs(Math.sin(f / 9));
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg,#17503F 0%,#0F1F1B 55%)' }}>
      <div style={{ position: 'absolute', top: 66, left: 28, right: 28, height: 148, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 46, color: '#fff' }}>Ramesh Kumar</div>
          <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 28, color: C.mint }}>कॉल चालू · 0{Math.floor(t / 60)}:{String(t % 60).padStart(2, '0')}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(229,72,77,.18)', border: '2px solid #E5484D', borderRadius: 999, padding: '8px 22px' }}>
          <div style={{ width: 16, height: 16, borderRadius: 8, background: '#E5484D', opacity: dot }} />
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: '#fff' }}>LIVE call</div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 228, left: 24, right: 24 }}><Party amp={speaking(f, 'caller')} lvl={level(f, 'caller')} /></div>
      <div style={{ position: 'absolute', top: 514, left: 24, right: 24 }}><Party ai amp={speaking(f, 'ai')} lvl={level(f, 'ai')} /></div>
      <div style={{ position: 'absolute', top: 802, left: 24, right: 24 }}><Caption f={f} /></div>
      <div style={{ position: 'absolute', top: 1056, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 34 }}>
        <CtlIcon kind="mic" /><CtlIcon kind="keys" /><CtlIcon kind="spk" on /><CtlIcon kind="end" />
      </div>
    </AbsoluteFill>
  );
};
const SceneC: React.FC = () => (
  <AbsoluteFill>
    <Bg /><Glow />
    <Sequence from={0} durationInFrames={138}><KW words={[['आप busy?', false], ['Munshi उठाएगा।', true]]} size={96} top={190} dark align="center" step={7} /></Sequence>
    <Sequence from={138} durationInFrames={C_LEN}><KW words={[['आवाज़ में', false], ['बात करता है', true]]} size={96} top={190} dark align="center" step={7} /></Sequence>
    <PhoneFrame top={470}>
      <Sequence from={0} durationInFrames={152}><CallScreen /></Sequence>
      <Sequence from={VOICE0} durationInFrames={C_LEN}><RevealMask at="50% 70%" len={14}><VoiceCall /></RevealMask></Sequence>
    </PhoneFrame>
  </AbsoluteFill>
);
const RevealMask: React.FC<{ children: React.ReactNode; at?: string; len?: number }> = ({ children, at = '50% 78%', len = 16 }) => {
  const f = useCurrentFrame();
  const r = ip(f, [0, len], [0, 2400], Easing.out(Easing.cubic));
  return <AbsoluteFill style={{ clipPath: `circle(${r}px at ${at})` }}>{children}</AbsoluteFill>;
};

/* =================== D: sorts (light, 11 s) =================== */
const MiniWave: React.FC<{ on: boolean }> = ({ on }) => {
  const f = useCurrentFrame();
  return <div style={{ display: 'flex', alignItems: 'center', gap: 5, height: 44 }}>{Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ width: 7, height: on ? 8 + 32 * Math.abs(Math.sin(f * 0.45 + i * 0.9)) : 8, borderRadius: 4, background: C.green2 }} />)}</div>;
};
const SortCard: React.FC<{ spawn: number; fly: number; lane: 0 | 1 | 2; ini: string; ic: string; title: string; post: string; chip: string; chipBg: string; chipFg: string }> = ({ spawn, fly, lane, ini, ic, title, post, chip, chipBg, chipFg }) => {
  const f = useCurrentFrame();
  if (f < spawn) return null;
  const L = LANES[lane];
  const x = ip(f, [spawn, spawn + 16], [1150, 100]);
  const y = ip(f, [fly, fly + 26], [470, L.y + 84], Easing.bezier(0.34, 1.35, 0.64, 1));
  const landed = f >= fly + 20;
  const jig = f < spawn + 18 ? Math.sin(f * 1.6) * 3 : 0;
  const land = interpolate(f, [fly + 20, fly + 26, fly + 44], [0, 1, 0], cl);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 152, borderRadius: 38, background: '#fff', border: `4px solid ${landed ? L.br : C.line}`, boxShadow: '0 18px 44px rgba(15,31,27,.20)', display: 'flex', alignItems: 'center', gap: 24, padding: '0 30px', transform: `rotate(${jig}deg) scale(${1 + land * 0.03})`, zIndex: 10 }}>
      <div style={{ width: 90, height: 90, borderRadius: 45, background: ic, display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 36, color: '#fff', flex: 'none' }}>{ini}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 42, color: C.ink }}>{title}</div>
        <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 29, color: C.muted, whiteSpace: 'nowrap' }}>{landed ? post : 'Munshi आवाज़ में बात कर रहा है…'}</div>
      </div>
      {!landed && <MiniWave on={f >= spawn + 14 && f < fly} />}
      {landed && <div style={{ background: chipBg, color: chipFg, fontFamily: FONT, fontWeight: 800, fontSize: 28, padding: '10px 22px', borderRadius: 999, whiteSpace: 'nowrap', opacity: ip(f, [fly + 22, fly + 34], [0, 1]), transform: `scale(${0.8 + 0.2 * ip(f, [fly + 22, fly + 36], [0, 1])})` }}>{chip}</div>}
    </div>
  );
};
const SceneD: React.FC = () => {
  const f = useCurrentFrame();
  const cnt = useSpr(282, 13, 170);
  return (
    <AbsoluteFill>
      <Light />
      <KW words={[['कौन सा call ज़रूरी?', false], ['Munshi छाँटता है।', true]]} size={84} top={205} align="center" step={8} />
      {[0, 1, 2].map((i) => <Lane key={i} i={i} land={[80, 170, 260][i]} />)}
      <div style={{ position: 'absolute', left: 100, top: 470, width: 880, height: 152, borderRadius: 38, border: '4px dashed rgba(15,31,27,.28)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontFamily: BODY, fontWeight: 700, fontSize: 34, color: 'rgba(15,31,27,.45)', opacity: Math.min(ip(f, [6, 20], [0, 1]), ip(f, [262, 282], [1, 0])) }}>
        <span style={{ fontSize: 44 }}>↓</span> अगला call यहाँ आएगा
      </div>
      <SortCard spawn={20} fly={62} lane={0} ini="RK" ic={C.green2} title="Ramesh Kumar" post="ऑर्डर: 10 kg आटा, 2 kg चीनी" chip="To do 2" chipBg="#FFEBD9" chipFg={C.warn} />
      <SortCard spawn={110} fly={152} lane={1} ini="?" ic="#7C9A90" title="अनजान नंबर" post="पूछा: दुकान कब खुली है?" chip="WhatsApp ✓" chipBg="#DDF3EA" chipFg="#07573F" />
      <SortCard spawn={200} fly={242} lane={2} ini="QL" ic="#8D9A96" title="Quick Loan Offer" post="सेल्स call" chip="अलग रखा" chipBg="#E4E8E6" chipFg="#4A5853" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1470, display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * cnt})`, opacity: Math.min(1, cnt * 2) }}>
        <div style={{ background: C.ink, borderRadius: 56, padding: '22px 50px', display: 'flex', alignItems: 'center', gap: 26, boxShadow: '0 20px 50px rgba(15,31,27,.35)' }}>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 84, color: '#fff', lineHeight: 1 }}>3</span>
          <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36, color: '#B9D3CB' }}>call आए →</span>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 84, color: C.mint, lineHeight: 1 }}>1</span>
          <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36, color: '#fff' }}>आपके लिए</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1606, textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 34, color: C.muted, opacity: ip(f, [306, 320], [0, 1]) }}>बाकी दो Munshi ने संभाल लिए।</div>
    </AbsoluteFill>
  );
};

/* =================== E: order noted (8.5 s) =================== */
const OwnerScreen: React.FC = () => {
  const f = useCurrentFrame();
  const text = 'Ramesh को कल सुबह 10 kg आटा और 2 kg चीनी चाहिए, घर पर delivery।';
  const shown = text.slice(0, Math.max(0, Math.floor((f - 24) * 0.9)));
  const btn = useSpr(196, 14, 170);
  const pressed = f >= 214;
  const tap = ip(f, [210, 228], [0, 1]);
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
        <OrderRow label="आइटम" value="आटा 10 kg · चीनी 2 kg" at={100} />
        <OrderRow label="कब" value="कल सुबह" at={120} />
        <OrderRow label="Delivery" value="घर पर" at={140} />
        <OrderRow label="पता" value="21, Main Bazaar" at={160} />
        <OrderRow label="फ़ोन" value="98765 43210" at={180} />
      </div>
      <div style={{ position: 'absolute', left: 24, right: 24, bottom: 34, transform: `translateY(${(1 - btn) * 140}px) scale(${pressed ? 0.97 : 1})`, opacity: Math.min(1, btn * 2) }}>
        <div style={{ background: pressed ? '#07573F' : C.green, borderRadius: 999, height: 104, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: '#fff' }}><Handset size={46} /> Call back +91 98765 43210</div>
        {f >= 210 && <div style={{ position: 'absolute', left: '50%', top: '50%', width: 120, height: 120, marginLeft: -60, marginTop: -60, borderRadius: 60, border: '6px solid rgba(255,176,32,.95)', transform: `scale(${0.4 + tap})`, opacity: 1 - tap * 0.7 }} />}
      </div>
    </AbsoluteFill>
  );
};
const SceneE: React.FC = () => (
  <AbsoluteFill>
    <Bg /><Glow />
    <KW words={[['ऑर्डर', false], ['नोट', true], ['हो गया।', false]]} size={98} top={190} dark align="center" step={8} />
    <Sequence from={30} durationInFrames={230}><div style={{ position: 'absolute', left: 60, right: 60, top: 322, textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 42, color: '#D5E4DE' }}>एक line में summary · एक tap में call back</div></Sequence>
    <PhoneFrame top={470}><OwnerScreen /></PhoneFrame>
  </AbsoluteFill>
);

/* =================== F: WhatsApp message to the caller (9 s) =================== */
const SceneF: React.FC = () => {
  const f = useCurrentFrame();
  const ban = interpolate(f, [10, 28, 70, 88], [-240, 0, 0, -240], cl);
  const bub = useSpr(80, 14, 170);
  const rep = useSpr(222, 14, 190);
  const tick = f >= 208;
  const chip = useSpr(6, 15, 170);
  return (
    <AbsoluteFill>
      <Bg /><Glow />
      <KW words={[['Caller', true], ['को भी', false]]} size={88} top={150} dark align="center" step={8} />
      <KW words={[['WhatsApp', true], ['मैसेज।', false]]} size={88} top={252} dark align="center" step={8} start={14} />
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
              <div style={{ marginTop: 14, background: '#F0F7F4', borderRadius: 18, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 14, fontFamily: BODY, fontWeight: 700, fontSize: 34, color: '#0F3D31', opacity: ip(f, [120, 134], [0, 1]) }}><Pin />21, Main Bazaar</div>
              <div style={{ marginTop: 10, background: '#F0F7F4', borderRadius: 18, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 14, fontFamily: BODY, fontWeight: 700, fontSize: 34, color: '#0F3D31', opacity: ip(f, [150, 164], [0, 1]) }}><Clock />रोज़ 8 am – 9 pm</div>
              <div style={{ marginTop: 14, fontFamily: BODY, fontWeight: 600, fontSize: 32, color: '#333', lineHeight: 1.4, opacity: ip(f, [180, 194], [0, 1]) }}>कुछ जोड़ना हो तो यहीं reply करें, मालिक आपसे बात करेंगे।</div>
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

const SceneG: React.FC = () => <AbsoluteFill><Bg /><Glow /><EndCard /></AbsoluteFill>;

/* =================== the reel =================== */
const SFX = (at: number, file: string, volume = 0.5, dur = 60) => <Sequence key={`${file}${at}`} from={at} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/${file}`)} volume={volume} /></Sequence>;
const DUCK: [number, number][] = LINES.map((l) => [T.C + VOICE0 + l.at, T.C + VOICE0 + l.at + l.dur]);
const bedVol = (fr: number) => DUCK.reduce((v, [a, b]) => Math.min(v, interpolate(fr, [a - 12, a, b, b + 18], [0.4, 0.1, 0.1, 0.4], cl)), 0.4);

export const K4: React.FC = () => {
  const f = useCurrentFrame();
  const light = f >= T.D + 8 && f < T.E + 8;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Scene from={T.A} dur={T.B - T.A + 16} reveal={false}><SceneA /></Scene>
      <Scene from={T.B} dur={T.C - T.B + 16}><SceneB /></Scene>
      <Scene from={T.C} dur={T.D - T.C + 16}><SceneC /></Scene>
      <Scene from={T.D} dur={T.E - T.D + 16}><SceneD /></Scene>
      <Scene from={T.E} dur={T.F - T.E + 16}><SceneE /></Scene>
      <Scene from={T.F} dur={T.G - T.F + 16}><SceneF /></Scene>
      <Scene from={T.G} dur={T.END - T.G}><SceneG /></Scene>
      <Tracker light={light} />
      <ExTag light={light} />

      <Audio src={staticFile('sfx/k4-bed.wav')} volume={bedVol} />
      <Sequence from={T.C + VOICE0} durationInFrames={CALL_FRAMES + 10} layout="none"><Audio src={staticFile('voice/k4_call.wav')} volume={1} /></Sequence>

      {SFX(0, 'ring.wav', 0.45, 60)}
      {[12, 28, 44, 60].map((a) => SFX(a, 'pop.wav', 0.3, 20))}
      {[T.B, T.C, T.D, T.E, T.F, T.G].map((a) => SFX(a, 'whoosh.wav', 0.3, 40))}
      {[T.C + 8, T.C + 52].map((a) => SFX(a, 'ring.wav', 0.35, 45))}
      {SFX(T.C + 120, 'ding.wav', 0.5)}
      {[80, 170, 260].map((a) => SFX(T.D + a + 2, 'tick.wav', 0.5, 20))}
      {SFX(T.D + 284, 'ding.wav', 0.5)}
      {[100, 120, 140, 160, 180].map((a) => SFX(T.E + a, 'tick.wav', 0.4, 20))}
      {SFX(T.E + 212, 'ding.wav', 0.5)}
      {SFX(T.F + 12, 'pop.wav', 0.4, 20)}
      {SFX(T.F + 80, 'pop.wav', 0.35, 20)}
      {SFX(T.F + 208, 'tick.wav', 0.4, 20)}
      {SFX(T.F + 222, 'pop.wav', 0.35, 20)}
      {SFX(T.G + 22, 'ding.wav', 0.5)}
    </AbsoluteFill>
  );
};

export const k4Dur = { K4: T.END };
