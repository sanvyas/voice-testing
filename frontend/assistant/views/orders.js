// Orders Munshi noted from calls: what was asked for, when and where, with one tap to call the person back.
import { h, mount } from '/lab/ui.js';
import { A } from '../net.js';
import { t, clock, dayLabel } from '../i18n.js';
import { icon, toast, telLink } from '../kit.js';
import { go } from '../shell.js';

const RANGES = [['today', ['आज', 'Today']], ['7d', ['7 दिन', '7 days']]];
const phoneOf = (p) => (p && /^\+?\d{6,}$/.test(p.replace(/\s/g, '')) ? p.replace(/\s/g, '') : null);
const itemText = (i) => [i.qty_n, i.unit, i.name].filter((x) => x !== null && x !== undefined && x !== '').join(' ');

export async function render(root) {
  let range = 'today'; let rows = []; let loaded = false;
  const body = h('div', { class: 'scroll' });

  async function fetchOrders() {
    try { rows = (await A(`/orders?range=${range}`)).orders; }
    catch (e) { toast(e.message, { bad: true }); }
    loaded = true; draw();
  }

  function card(r) {
    const phone = phoneOf(r.phone);
    const when = [r.mode === 'delivery' ? t(['डिलीवरी', 'Delivery']) : r.mode === 'pickup' ? t(['लेने आएँगे', 'Pickup']) : '', r.when].filter(Boolean).join(' · ');
    return h('div', { class: 'ordercard' + (r.reviewed ? '' : ' open') },
      h('button', { class: 'oc-top', onclick: () => go(`#/thread/${encodeURIComponent(r.key)}`) },
        h('div', { class: 'oc-name' }, h('b', {}, r.name), h('span', {}, r.days_ago > 0 ? dayLabel(r.days_ago) : clock(r.at))),
        r.items.length ? h('ul', { class: 'oc-items' }, ...r.items.map((i) => h('li', {}, itemText(i)))) : h('p', { class: 'oc-sum' }, r.summary),
        when || r.address ? h('div', { class: 'oc-meta' }, when ? h('span', {}, when) : null, r.address ? h('span', {}, r.address) : null) : null),
      h('div', { class: 'oc-act' },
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
          : h('div', { class: 'orders' }, h('div', { class: 'lead', style: 'margin:12px 0 8px' }, t([`${rows.length} ऑर्डर`, `${rows.length} order${rows.length === 1 ? '' : 's'}`])), ...rows.map(card)));
  }

  mount(root, h('div', { class: 'col' },
    h('div', { class: 'sub-top' },
      h('button', { class: 'btn-ic', 'aria-label': t(['वापस', 'Back']), onclick: () => go('#/calls') }, icon('back', 28)),
      h('h1', {}, t(['ऑर्डर', 'Orders']))),
    body));
  draw();
  await fetchOrders();
}
