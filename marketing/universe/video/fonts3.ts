import { continueRender, delayRender, staticFile } from 'remotion';

const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const DEVA = 'U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+20F0,U+25CC,U+A830-A839,U+A8E0-A8FF';

const load = (family: string, file: string, weight: string, style: string, unicodeRange?: string) => {
  const h = delayRender(`font ${file}`);
  const desc: Record<string, string> = { weight, style };
  if (unicodeRange) desc.unicodeRange = unicodeRange;
  const face = new FontFace(family, `url(${staticFile(`fonts3/${file}`)}) format('woff2')`, desc as FontFaceDescriptors);
  face.load().then(() => { document.fonts.add(face); continueRender(h); }).catch((e) => { console.error('font failed', file, e); continueRender(h); });
};

load('Instrument Serif', 'instrument-serif-latin-400-normal.woff2', '400', 'normal');
load('Instrument Serif', 'instrument-serif-latin-400-italic.woff2', '400', 'italic');
['normal', 'italic'].forEach((st) => {
  load('Tiro Devanagari Hindi', `tiro-devanagari-hindi-devanagari-400-${st}.woff2`, '400', st, DEVA);
  load('Tiro Devanagari Hindi', `tiro-devanagari-hindi-latin-400-${st}.woff2`, '400', st, LATIN);
});
['400', '500', '600'].forEach((w) => load('Inter', `inter-latin-${w}-normal.woff2`, w, 'normal', LATIN));
['400', '600'].forEach((w) => load('Hind', `hind-devanagari-${w}-normal.woff2`, w, 'normal', DEVA));
load('JetBrains Mono', 'jetbrains-mono-latin-500-normal.woff2', '500', 'normal');

export const DISPLAY = "'Instrument Serif','Tiro Devanagari Hindi','Noto Serif Devanagari',Georgia,serif";
export const BODY2 = "'Inter','Hind','Noto Sans Devanagari',sans-serif";
export const MONO = "'JetBrains Mono','Hind',monospace";
