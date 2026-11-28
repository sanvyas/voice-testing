import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Badge, Bg, Bubble, C, EndCard, Hi, Phone, Pop } from './ui';
import { BODY, FONT } from './fonts';
import { Tag } from './reels5';

/* Set K: sample reel in the "one phone, one story" style. 120 BPM, one headline per bar (60 frames).
   One call from ring to WhatsApp reply. The caller, the order and every line are examples (उदाहरण).
   Music is original (marketing/sample-K/make_bed.py). */

const BAR = 60;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const Head: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Pop style={{ position: 'absolute', left: 60, right: 60, top: 200, textAlign: 'center' }}>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 86, color: '#fff', lineHeight: 1.18, letterSpacing: -1 }}>{children}</div>
  </Pop>
);

const CallScreen: React.FC<{ f: number }> = ({ f }) => {
  const secs = 85 + Math.floor(f / 30);
  const t = `0${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  const ai = f >= 60;
  const btn = (l: string) => <div key={l} style={{ width: 118, height: 118, borderRadius: 59, background: '#EEF1F0', display: 'grid', placeItems: 'center', fontSize: 22, fontWeight: 600, color: C.muted }}>{l}</div>;
  return (
    <AbsoluteFill style={{ background: '#fff', alignItems: 'center' }}>
      <div style={{ marginTop: 130, width: 150, height: 150, borderRadius: 75, background: '#E5ECE9', display: 'grid', placeItems: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 56, color: C.muted }}>MJ</div>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 50, color: C.ink, marginTop: 22 }}>Meera Joshi</div>
      <div style={{ fontFamily: BODY, fontSize: 27, color: C.muted, marginTop: 6 }}>Mobile · {t}</div>
      <div style={{ height: 64, marginTop: 22 }}>
        {ai ? <Pop from="scale"><Badge tone="ok">Munshi (AI) ने call उठाया</Badge></Pop> : null}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,118px)', gap: 30, marginTop: 52 }}>
        {['Mute', 'Keypad', 'Speaker', 'Hold', 'Add', 'Record'].map(btn)}
      </div>
      <div style={{ marginTop: 60, width: 118, height: 118, borderRadius: 59, background: '#E5484D' }} />
    </AbsoluteFill>
  );
};

const Transcript: React.FC = () => (
  <AbsoluteFill style={{ background: C.ground }}>
    <div style={{ padding: '78px 34px 16px', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.ink }}>Meera Joshi · live</div>
    <div style={{ padding: '10px 26px', display: 'flex', flexDirection: 'column', gap: 22, marginTop: 40 }}>
      <Bubble who="them" delay={4} maxWidth={420}>कल सुबह 10 kg आटा मिलेगा?</Bubble>
      <Bubble who="me" delay={26} maxWidth={440}>नमस्ते, मैं Munshi हूँ, AI असिस्टेंट। आपका नाम और पता बताइए।</Bubble>
    </div>
  </AbsoluteFill>
);

const Spinner: React.FC = () => {
  const f = useCurrentFrame();
  return <div style={{ width: 64, height: 64, borderRadius: 32, border: '7px solid #D5E4DE', borderTopColor: C.green, transform: `rotate(${f * 14}deg)` }} />;
};

const AppScreen: React.FC = () => {
  const f = useCurrentFrame();
  const done = f >= 45;
  const pressed = f >= 106;
  const tapP = interpolate(f, [100, 118], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: C.ground }}>
      <div style={{ padding: '78px 34px 12px' }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.ink }}>Meera Joshi</div>
        <div style={{ display: 'flex', gap: 10, marginTop: 10 }}><Badge tone="warn">Needs you</Badge><Badge>Phone call</Badge></div>
      </div>
      <div style={{ margin: '14px 26px 0', background: '#fff', border: `2px solid ${C.line}`, borderRadius: 28, padding: '22px 26px', minHeight: 190 }}>
        {!done ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, paddingTop: 34 }}>
            <Spinner /><div style={{ fontFamily: BODY, fontSize: 28, fontWeight: 600, color: C.muted }}>AI summary बना रहा है…</div>
          </div>
        ) : (
          <Pop delay={45}>
            <div style={{ fontFamily: BODY, fontSize: 24, fontWeight: 700, color: C.green }}>Summary</div>
            <div style={{ fontFamily: BODY, fontSize: 31, fontWeight: 700, color: C.ink, lineHeight: 1.35, marginTop: 6 }}>10 kg आटा, कल सुबह। नंबर और पता नोट है।</div>
          </Pop>
        )}
      </div>
      {f >= 60 ? (
        <Pop from="up" delay={60}>
          <div style={{ margin: '18px 26px 0', background: '#fff', border: `2px solid ${C.line}`, borderRadius: 28, padding: '22px 26px' }}>
            <div style={{ fontFamily: BODY, fontSize: 24, fontWeight: 700, color: C.green }}>WhatsApp reply · तैयार</div>
            <div style={{ background: C.wa, borderRadius: 22, borderTopRightRadius: 6, padding: '16px 20px', marginTop: 12, fontFamily: BODY, fontSize: 29, fontWeight: 600, color: '#111', lineHeight: 1.4 }}>
              नमस्ते मीरा जी, आपका ऑर्डर नोट है: 10 kg आटा, कल सुबह। हम confirm करके बताते हैं।
            </div>
            <div style={{ position: 'relative', marginTop: 20 }}>
              <div style={{ background: pressed ? '#07573F' : C.green, color: '#fff', borderRadius: 999, padding: '20px 0', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 34, transform: pressed ? 'scale(.97)' : 'none' }}>
                {pressed ? 'भेज दिया ✓' : 'भेजें'}
              </div>
              {f >= 100 ? <div style={{ position: 'absolute', left: '50%', top: '50%', width: 110, height: 110, marginLeft: -55, marginTop: -55, borderRadius: 55, border: '6px solid rgba(255,176,32,.9)', transform: `scale(${0.4 + tapP * 0.9})`, opacity: 1 - tapP * 0.6 }} /> : null}
            </div>
          </div>
        </Pop>
      ) : null}
    </AbsoluteFill>
  );
};

export const K1: React.FC = () => {
  const f = useCurrentFrame();
  const ry = interpolate(f, [0, 120, 180], [-15, -6, 0], clamp);
  const rx = interpolate(f, [0, 120, 180], [7, 3, 0], clamp);
  const zoom = interpolate(f, [240, 285, 300, 325], [0.95, 1.2, 1.2, 0.95], clamp);
  const sc = f < 240 ? interpolate(f, [0, 240], [0.9, 0.95], clamp) : zoom;
  const ty = interpolate(f, [240, 285, 300, 325], [0, 40, 40, 0], clamp);
  const out = interpolate(f, [322, 332], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Bg />
      <Sequence from={0} durationInFrames={332}>
        <AbsoluteFill style={{ opacity: out }}>
          <AbsoluteFill style={{ transform: `perspective(2400px) rotateY(${ry}deg) rotateX(${rx}deg) translateY(${ty}px) scale(${sc})`, transformOrigin: '50% 58%' }}>
            <Phone top={570}>
              <Sequence from={0} durationInFrames={120}><CallScreen f={f} /></Sequence>
              <Sequence from={120} durationInFrames={60}><Transcript /></Sequence>
              <Sequence from={180} durationInFrames={152}><AppScreen /></Sequence>
            </Phone>
          </AbsoluteFill>
          <Sequence from={0} durationInFrames={BAR}><Head>आपका फ़ोन।</Head></Sequence>
          <Sequence from={BAR} durationInFrames={BAR}><Head>अब <Hi>AI</Hi> के साथ।</Head></Sequence>
          <Sequence from={2 * BAR} durationInFrames={BAR}><Head>हिंदी में<br /><Hi>पूरी बात।</Hi></Head></Sequence>
          <Sequence from={3 * BAR} durationInFrames={BAR}><Head><Hi>AI</Hi> से summary।</Head></Sequence>
          <Sequence from={4 * BAR} durationInFrames={BAR}><Head>WhatsApp <Hi>reply</Hi><br />तैयार।</Head></Sequence>
          <Tag dark>उदाहरण</Tag>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={330} durationInFrames={150}><EndCard /></Sequence>

      <Audio src={staticFile('sfx/k-bed.wav')} volume={0.85} />
      <Sequence from={0} durationInFrames={40} layout="none"><Audio src={staticFile('sfx/ring.wav')} volume={0.3} /></Sequence>
      <Sequence from={280} durationInFrames={60} layout="none"><Audio src={staticFile('sfx/ding.wav')} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};

export const kDur = { K1: 480 };
