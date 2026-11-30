// Orders Munshi noted from calls: what was asked for, when and where, with one tap to call the person back.
import { h, mount } from '/lab/ui.js';
import { A } from '../net.js';
import { t, clock, dayLabel, money } from '../i18n.js';
import { icon, toast, telLink } from '../kit.js';
import { go, shell, refreshBadge } from '../shell.js';

const RANGES = [['today', ['आज', 'Today']], ['7d', ['7 दिन', '7 days']]];
const phoneOf = (p) => (p && /^\+?\d{6,}$/.test(p.replace(/\s/g, '')) ? p.replace(/\s/g, '') : null);
// WhatsApp opens on the owner's own phone with the message typed. Nothing is sent by Munshi, so no Meta approval is needed.
const waDigits = (p) => { const d = String(p || '').replace(/\D/g, ''); return d.length === 10 ? '91' + d : d.length >= 11 && d.length <= 15 ? d : null; };
const waLink = (r) => {
  const d = waDigits(r.phone); if (!d) return null;
  const shop = (shell.profile && shell.profile.business_name) || '';
  const list = r.items.map((i) => itemText(i)).join(', ');
  const how = r.mode === 'delivery' ? t(['डिलीवरी', 'delivery']) : r.mode === 'pickup' ? t(['लेने आएँगे', 'pickup']) : '';
  const msg = t([`नमस्ते ${r.name}, आपका ऑर्डर मिल गया: ${list}.${how || r.when ? ' ' + [how, r.when].filter(Boolean).join(', ') + '.' : ''} ${shop}`, `Hello ${r.name}, we have your order: ${list}.${how || r.when ? ' ' + [how, r.when].filter(Boolean).join(', ') + '.' : ''} ${shop}`]).trim();
  return `https://wa.me/${d}?text=${encodeURIComponent(msg)}`;
};
const NEXT = { new: ['packed', ['पैक हो गया', 'Packed'], 'box'], packed: ['done', ['पहुँच गया', 'Delivered'], 'check'] };
const itemText = (i) => [i.qty_n, i.unit, i.name].filter((x) => x !== null && x !== undefined && x !== '').join(' ');

export async function render(root) {
  let range = 'today'; let rows = []; let packing = []; let loaded = false;
  const body = h('div', { class: 'scroll' });

  async function fetchOrders() {
    try { const d = await A(`/orders?range=${range}`); rows = d.orders; packing = d.packing || []; }
    catch (e) { toast(e.message, { bad: true }); }
    loaded = true; draw();
  }

  async function setStatus(r, status) {
    try { await A(`/orders/${encodeURIComponent(r.id)}`, { method: 'PUT', body: { status } }); await fetchOrders(); refreshBadge(); window.dispatchEvent(new Event('munshi-changed')); }
    catch (e) { toast(e.message, { bad: true }); }
  }
  const STATE_LABEL = { new: ['नया', 'New'], packed: ['पैक', 'Packed'], done: ['पहुँच गया', 'Delivered'] };

  function packingCard() {
    if (!packing.length) return null;
    return h('details', { class: 'cardw packing', open: true },
      h('summary', {}, icon('box', 22), ' ', t(['पैक करने की सूची', 'Packing list']), h('span', { class: 'muted' }, ' · ' + t([`${packing.length} चीज़ें`, `${packing.length} items`]))),
      ...packing.map((g) => h('div', { class: 'pk' },
        h('span', { class: 'pk-n' }, g.name),
        h('b', { class: 'pk-q' }, g.qty !== null ? [g.qty, g.unit].filter((x) => x !== '').join(' ') : t([`${g.orders} ऑर्डर`, `${g.orders} orders`])),
        g.price ? h('span', { class: 'pk-p' }, money(g.price)) : null)));
  }

  function card(r) {
    const phone = phoneOf(r.phone);
    const when = [r.mode === 'delivery' ? t(['डिलीवरी', 'Delivery']) : r.mode === 'pickup' ? t(['लेने आएँगे', 'Pickup']) : '', r.when].filter(Boolean).join(' · ');
    const wa = waLink(r); const next = NEXT[r.status];
    return h('div', { class: 'ordercard' + (r.status === 'done' ? ' done' : ' open') },
      h('button', { class: 'oc-top', onclick: () => go(`#/thread/${encodeURIComponent(r.key)}`) },
        h('div', { class: 'oc-name' }, h('b', {}, r.name), h('span', {}, r.days_ago > 0 ? dayLabel(r.days_ago) : clock(r.at))),
        h('span', { class: 'ostate ' + r.status }, t(STATE_LABEL[r.status])),
        r.items.length ? h('ul', { class: 'oc-items' }, ...r.items.map((i) => h('li', {}, itemText(i)))) : h('p', { class: 'oc-sum' }, r.summary),
        when || r.address ? h('div', { class: 'oc-meta' }, when ? h('span', {}, when) : null, r.address ? h('span', {}, r.address) : null) : null),
      h('div', { class: 'oc-act' },
        next ? h('button', { class: 'pill-btn solid', onclick: () => setStatus(r, next[0]) }, icon(next[2], 20), ' ' + t(next[1])) : h('button', { class: 'pill-btn quiet', onclick: () => setStatus(r, 'new') }, t(['वापस खोलें', 'Reopen'])),
        wa && r.status !== 'done' ? h('a', { class: 'pill-btn wa', href: wa, target: '_blank', rel: 'noopener' }, icon('send', 20), ' ' + t(['WhatsApp पर बताएँ', 'Tell on WhatsApp'])) : null,
        phone ? h('a', { class: 'pill-btn', href: telLink(phone) }, icon('phone', 20), ' ' + t(['कॉल करें', 'Call back'])) : null,
        h('button', { class: 'pill-btn quiet', onclick: () => go(`#/thread/${encodeURIComponent(r.key)}`) }, t(['खोलें', 'Open']))));
  }

  function draw() {
    mount(body,
      h('div', { class: 'seg', role: 'tablist' }, ...RANGES.map(([k, l]) => h('button', { class: range === k ? 'on' : '', role: 'tab', 'aria-selected': String(range === k), onclick: () => { range = k; loaded = false; draw(); fetchOrders(); } }, t(l)))),
      !loaded ? h('div', { class: 'spin' }, t(['देख रहे हैं…', 'Loading…']))
        : rows.length === 0 ? h('div', { class: 'empty' }, h('div', { class: 'ring' }, icon('check', 32)), h('b', {}, range === 'today' ? t(['आज कोई ऑर्डर नहीं', 'No orders today']) : t(['7 दिन में कोई ऑर्डर नहीं', 'No orders in 7 days'])),
          h('p', {}, t(['जब कोई ऑर्डर की कॉल आएगी, Munshi यहाँ लिख देगा।', 'When someone calls to order, Munshi will write it here.'])),
          range === 'today' ? h('button', { class: 'link', onclick: () => { range = '7d'; loaded = false; draw(); fetchOrders(); } }, t(['पिछले 7 दिन देखें', 'See the last 7 days'])) : null)
          : h('div', { class: 'orders' }, h('div', { class: 'lead', style: 'margin:12px 0 8px' }, t([`${rows.length} ऑर्डर`, `${rows.length} order${rows.length === 1 ? '' : 's'}`])), packingCard(), ...rows.map(card)));
  }

  mount(root, h('div', { class: 'col' },
    h('div', { class: 'sub-top' },
      h('button', { class: 'btn-ic', 'aria-label': t(['वापस', 'Back']), onclick: () => go('#/calls') }, icon('back', 28)),
      h('h1', {}, t(['ऑर्डर', 'Orders']))),
    body));
  draw();
  await fetchOrders();
}
