import { continueRender, delayRender, staticFile } from 'remotion';

const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const DEVA = 'U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+20F0,U+25CC,U+A830-A839,U+A8E0-A8FF';

const load = (family: string, file: string, weight: string, unicodeRange: string) => {
  const h = delayRender(`font ${file}`);
  const face = new FontFace(family, `url(${staticFile(`fonts2/${file}`)}) format('woff2')`, { weight, unicodeRange } as FontFaceDescriptors);
  face.load().then(() => { document.fonts.add(face); continueRender(h); }).catch((e) => { console.error('font failed', file, e); continueRender(h); });
};

load('Rozha One', 'rozha-one-latin-400-normal.woff2', '400', LATIN);
load('Rozha One', 'rozha-one-devanagari-400-normal.woff2', '400', DEVA);
['400', '700'].forEach((w) => { load('Kalam', `kalam-latin-${w}-normal.woff2`, w, LATIN); load('Kalam', `kalam-devanagari-${w}-normal.woff2`, w, DEVA); });
['400', '500', '600', '700'].forEach((w) => { load('Hind', `hind-latin-${w}-normal.woff2`, w, LATIN); load('Hind', `hind-devanagari-${w}-normal.woff2`, w, DEVA); });

export const DISPLAY = "'Rozha One','Noto Serif Devanagari',Georgia,serif";
export const HAND = "'Kalam','Noto Sans Devanagari',cursive";
export const BODY2 = "'Hind','Noto Sans Devanagari',sans-serif";
