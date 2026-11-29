import { continueRender, delayRender, staticFile } from 'remotion';

/* One family for everything: Anek Devanagari (variable, 400 to 700). Its Latin and Devanagari are drawn together, so mixed lines such as
   "आप busy थे" sit on one baseline with one colour of texture. */
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const DEVA = 'U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+20F0,U+25CC,U+A830-A839,U+A8E0-A8FF';

const load = (file: string, unicodeRange: string) => {
  const h = delayRender(`font ${file}`);
  const face = new FontFace('Anek', `url(${staticFile(`fonts4/${file}`)}) format('woff2')`, { weight: '400 700', style: 'normal', unicodeRange } as FontFaceDescriptors);
  face.load().then(() => { document.fonts.add(face); continueRender(h); }).catch((e) => { console.error('font failed', file, e); continueRender(h); });
};
load('anek-devanagari-400-700.woff2', DEVA);
load('anek-latin-400-700.woff2', LATIN);

export const FONT = "'Anek','Noto Sans Devanagari',system-ui,sans-serif";
