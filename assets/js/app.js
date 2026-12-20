/*
 * Pazto Specialty Coffee — data & helper
 * Data utama dibaca dari Google Sheet "00 Control Panel - Pazto Website".
 * Jika sheet tidak bisa dibaca (belum dibagikan / offline), website memakai data cadangan di folder /data.
 */
// Akar website (folder tempat index.html utama), dihitung dari lokasi file ini
const PAZTO_ROOT = (document.currentScript && document.currentScript.src || location.href).replace(/assets\/js\/app\.js.*$/, '');

const PAZTO_CONFIG = {
  sheetId: '1mWu1mGqSoaHMc8NkjXPR9v1yQ9_NZe-xI_EMXnfG_g8',
  fallback: {
    settings: 'data/settings.json',
    menu: 'data/menu.json',
    promo: 'data/promo.json',
  },
};

function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  const head = (rows.shift() || []).map(h => h.trim());
  return rows.filter(r => r.some(v => v.trim() !== '')).map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
}

async function fetchSheet(tab) {
  if (!PAZTO_CONFIG.sheetId) throw new Error('no sheet');
  const url = `https://docs.google.com/spreadsheets/d/${PAZTO_CONFIG.sheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tab)}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('sheet ' + res.status);
  const text = await res.text();
  if (text.trim().startsWith('<')) throw new Error('sheet not public');
  return parseCSV(text);
}

const yes = v => v === true || /^(ya|yes|true|1)$/i.test(String(v).trim());
const num = v => (v === '' || v === null || v === undefined || isNaN(Number(v))) ? null : Number(v);

function normalizeMenu(rows) {
  return rows
    .map(r => ({
      kategori: r.kategori,
      nama: r.nama,
      hot: num(r.harga_hot ?? r.hot),
      iced: num(r.harga_iced ?? r.iced),
      harga: num(r.harga),
      deskripsi: r.deskripsi || '',
      gambar: r.gambar || '',
      unggulan: yes(r.unggulan),
      tampil: r.tampil === undefined ? true : yes(r.tampil),
    }))
    .filter(m => m.nama && m.tampil);
}

function rupiah(k) {
  if (k === null || k === undefined || k === '') return '';
  const n = Number(k);
  const full = n < 1000 ? n * 1000 : n;
  return 'Rp' + full.toLocaleString('id-ID');
}
function shortK(k) {
  if (k === null || k === undefined || k === '') return '–';
  const n = Number(k);
  return (n >= 1000 ? Math.round(n / 1000) : n) + 'K';
}

document.addEventListener('alpine:init', () => {
  Alpine.store('site', {
    loaded: false,
    source: 'cadangan',
    settings: {},
    menu: [],
    promo: [],
    get categories() { return [...new Set(this.menu.map(m => m.kategori))]; },
    get featured() { return this.menu.filter(m => m.unggulan); },
    get activePromo() { return this.promo.filter(p => yes(p.tampil)); },
    s(key, def = '') { return this.settings[key] || def; },
    waLink(text = 'Halo Pazto, saya mau tanya') {
      const n = (this.settings.whatsapp || '').replace(/\D/g, '');
      return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : '';
    },
    rupiah, shortK,
    asset(p) { if (!p) return null; return /^(https?:|data:|\.\.?\/|\/)/.test(p) ? p : PAZTO_ROOT + p; },
    async init() {
      const local = async p => (await fetch(PAZTO_ROOT + p)).json();
      try {
        const [s, m, p] = await Promise.all([local(PAZTO_CONFIG.fallback.settings), local(PAZTO_CONFIG.fallback.menu), local(PAZTO_CONFIG.fallback.promo)]);
        this.settings = s; this.menu = normalizeMenu(m); this.promo = p;
      } catch (e) { console.warn('Data cadangan gagal dimuat', e); }
      this.loaded = true;
      try {
        const [s, m, p] = await Promise.all([fetchSheet('Pengaturan'), fetchSheet('Menu'), fetchSheet('Promo')]);
        const settings = Object.fromEntries(s.filter(r => r.kunci).map(r => [r.kunci, r.nilai]));
        if (Object.keys(settings).length) this.settings = { ...this.settings, ...settings };
        const menu = normalizeMenu(m);
        if (menu.length) this.menu = menu;
        this.promo = p;
        this.source = 'google-sheet';
      } catch (e) { console.info('Memakai data cadangan:', e.message); }
    },
  });
});
