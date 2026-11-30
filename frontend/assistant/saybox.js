// "Say it in one line": type or speak prices and stock ("aata 42, chini 48, kaju katli khatam") and the board is updated.
// This is the easiest way to keep rates current: no screen of fields, and the matching is plain text, never a guess by a model.
import { h, mount } from '/lab/ui.js';
import { A, apiForm, getConfig } from './net.js';
import { t, getLang } from './i18n.js';
import { icon, toast } from './kit.js';
import { makeListener, canRecord } from './listener.js';

const FILE = (blob) => `speech.${blob.type.includes('mp4') ? 'm4a' : blob.type.includes('ogg') ? 'ogg' : 'webm'}`;
const FINISHED = /\s*\b(khatam|khtm|finished|sold out|nahi hai|nahin hai)\b\s*|\s*(खत्म|ख़त्म|नहीं है)\s*/gi;
const short = (name) => name.replace(/\s*\(.*\)\s*$/, '');

/** onDone(result) runs after every update so the screen around it can redraw. */
export function SayBox({ onDone, hint } = {}) {
  const listener = makeListener(); let recording = false; let busy = false;
  const area = h('textarea', { rows: 2, maxlength: 500, placeholder: t(['जैसे: आटा 42, चीनी 48, काजू कतली खत्म', 'For example: atta 42, sugar 48, kaju katli finished']), 'aria-label': t(['रेट या स्टॉक बताइए', 'Say the rates or stock']) });
  const note = h('div', { class: 'saynote', role: 'status', 'aria-live': 'polite' });
  const send = h('button', { class: 'big inline', onclick: run }, icon('check', 22), t(['अपडेट करें', 'Update']));
  const mic = canRecord ? h('button', { class: 'mic roundmic', hidden: true, 'aria-label': t(['बोलकर बताएँ', 'Speak it']), onclick: speak }, icon('mic', 26)) : null;
  if (mic) getConfig().then((cfg) => { mic.hidden = !cfg.stt_ready; }).catch(() => {});

  function missRow(text) {
    const m = text.match(/^(.*?)(\d[\d.,]*)\s*$/); const sold = FINISHED.test(text); FINISHED.lastIndex = 0;
    const name = (m ? m[1] : text).replace(FINISHED, ' ').replace(/\s+/g, ' ').trim(); const price = m ? m[2] : '';
    const row = h('div', { class: 'saymiss' }, h('span', {}, t(['नहीं मिला: ', 'Not found: ']) + text));
    if (name && name.length > 1) row.append(h('button', { class: 'pill-btn', onclick: async () => {
      try { await A('/board', { method: 'POST', body: { name, price, status: sold ? 'sold_out' : price ? 'in_stock' : 'ask' } }); row.remove(); toast(t(['नई चीज़ जोड़ी', 'Item added'])); if (onDone) onDone(); } catch (e) { toast(e.message, { bad: true }); }
    } }, t(['नई चीज़ जोड़ें', 'Add as new'])));
    return row;
  }
  function show(r) {
    const done = r.changed.map((c) => short(c.name) + (c.status === 'sold_out' ? ' ' + t(['खत्म', 'finished']) : c.price ? ' ' + c.price.replace(/^Rs /, '₹') : '')).join(', ');
    mount(note, r.changed.length ? h('div', { class: 'sayok' }, icon('check', 18), h('span', {}, t([`${r.changed.length} बदले: `, `${r.changed.length} updated: `]) + done)) : null, ...(r.unmatched || []).map(missRow));
  }
  async function run() {
    const text = area.value.trim(); if (!text || busy) return; busy = true; send.disabled = true;
    try { const r = await A('/board/say', { method: 'POST', body: { text } }); area.value = ''; show(r); if (onDone) onDone(r); }
    catch (e) { toast(e.message, { bad: true }); }
    finally { busy = false; send.disabled = false; }
  }
  async function speak() {
    if (recording) { listener.cancel(); return; }
    recording = true; mic.classList.add('rec');
    try {
      const got = await listener.listen({ silenceMs: 1800, waitMs: 8000 });
      if (got) {
        const form = new FormData(); form.append('file', got.blob, FILE(got.blob)); form.append('language', getLang() === 'hi' ? 'hi-IN' : 'en-IN');
        const r = await apiForm('/transcribe', form);
        if (r.text) { area.value = (area.value ? area.value + ', ' : '') + r.text; area.focus(); } else toast(t(['सुनाई नहीं दिया। फिर बोलें।', 'Did not catch that. Try again.']), { bad: true });
      }
    } catch (e) { toast(e.name === 'NotAllowedError' ? t(['ब्राउज़र में माइक की अनुमति दें।', 'Allow the microphone in your browser.']) : e.message, { bad: true }); }
    finally { recording = false; mic.classList.remove('rec'); }
  }
  return h('div', { class: 'saybox' }, hint ? h('div', { class: 'sayhint' }, hint) : null, area, h('div', { class: 'sayrow' }, mic, send), note);
}
