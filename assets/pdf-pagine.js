/* Cortex: quante pagine ha un PDF. Il file si legge qui, sul dispositivo, e non va da nessuna parte.
   Se ne leggono solo pochi pezzi: la fine, dove sta l'indice degli oggetti, poi la radice delle pagine (/Count) e la
   prima pagina (/MediaBox, per capire se sono slide). Cosi' va bene anche un libro scansionato da centinaia di MB.
   Se l'indice e' rotto si prova il dizionario della «linearizzazione» all'inizio del file e, per i file non troppo
   grandi, si cercano le pagine in tutto il file. Risponde { pagine, orizzontale }, oppure un errore. */
(function () {
  'use strict';
  const TUTTO_MAX = 96 * 1048576;                         // oltre, niente ricerca in tutto il file: troppa memoria per un telefono
  const SPAZIO = /[\0\t\n\f\r ]/, LIMITE = /[()<>\[\]{}\/%]/;

  /* ---- byte e testo ---- */
  const testo = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return s; };
  const pezzo = async (f, a, b) => new Uint8Array(await f.slice(Math.max(0, a), Math.min(f.size, b)).arrayBuffer());

  // FlateDecode con il decompressore del browser; se il flusso finisce male si tiene quello che e' uscito
  async function sgonfia(u8, crudo) {
    if (typeof DecompressionStream === 'undefined') throw new Error('decompressore');
    const ds = new DecompressionStream(crudo ? 'deflate-raw' : 'deflate'), w = ds.writable.getWriter(), r = ds.readable.getReader(), parti = [];
    w.write(u8).catch(() => {}); w.close().catch(() => {});
    let n = 0;
    try { for (;;) { const x = await r.read(); if (x.done) break; parti.push(x.value); n += x.value.length; } }
    catch (e) { if (!n) { if (!crudo) return sgonfia(u8, true); throw e; } }
    const out = new Uint8Array(n); let o = 0; for (const p of parti) { out.set(p, o); o += p.length; }
    return out;
  }

  // i predittori PNG, che si usano soprattutto negli indici compressi
  function predittore(u8, p) {
    const tipo = p.Predictor || 1; if (tipo === 1) return u8; if (tipo < 10) throw new Error('predittore');
    const colori = p.Colors || 1, bit = p.BitsPerComponent || 8, col = p.Columns || 1, bpp = Math.max(1, Math.ceil(colori * bit / 8)), riga = Math.ceil(col * colori * bit / 8);
    const righe = Math.floor(u8.length / (riga + 1)), out = new Uint8Array(righe * riga);
    for (let r = 0; r < righe; r++) {
      const f = u8[r * (riga + 1)], da = r * (riga + 1) + 1, o = r * riga;
      for (let i = 0; i < riga; i++) {
        const x = u8[da + i], a = i >= bpp ? out[o + i - bpp] : 0, b = r ? out[o - riga + i] : 0, c = r && i >= bpp ? out[o - riga + i - bpp] : 0;
        let v;
        if (f === 0) v = x; else if (f === 1) v = x + a; else if (f === 2) v = x + b; else if (f === 3) v = x + ((a + b) >> 1);
        else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v = x + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); }
        else throw new Error('predittore');
        out[o + i] = v & 255;
      }
    }
    return out;
  }

  /* ---- un valore PDF dal testo: dizionari, liste, nomi, numeri e riferimenti (le stringhe si saltano) ---- */
  function salta(s, i) {
    for (;;) {
      while (i < s.length && SPAZIO.test(s[i])) i++;
      if (s[i] !== '%') return i;
      while (i < s.length && s[i] !== '\n' && s[i] !== '\r') i++;
    }
  }
  function parola(s, i) { const a = i; while (i < s.length && !SPAZIO.test(s[i]) && !LIMITE.test(s[i])) i++; return [s.slice(a, i), i]; }
  function valore(s, i) {
    i = salta(s, i); const c = s[i];
    if (i >= s.length) throw new Error('fine');
    if (c === '<' && s[i + 1] === '<') {
      const d = {}; i += 2;
      for (;;) {
        i = salta(s, i);
        if (s[i] === '>' && s[i + 1] === '>') return [d, i + 2];
        if (s[i] !== '/') throw new Error('chiave');
        const [k, j] = parola(s, i + 1), [v, h] = valore(s, j); d[k] = v; i = h;
      }
    }
    if (c === '[') {
      const a = []; i++;
      for (;;) { i = salta(s, i); if (s[i] === ']') return [a, i + 1]; const [v, j] = valore(s, i); a.push(v); i = j; }
    }
    if (c === '/') { const [n, j] = parola(s, i + 1); return ['/' + n, j]; }
    if (c === '(') {
      let p = 1; i++;
      while (p) { if (i >= s.length) throw new Error('stringa'); const x = s[i++]; if (x === '\\') i++; else if (x === '(') p++; else if (x === ')') p--; }
      return [{ s: 1 }, i];
    }
    if (c === '<') { const j = s.indexOf('>', i); if (j < 0) throw new Error('esadecimale'); return [{ s: 1 }, j + 1]; }
    const [w, j] = parola(s, i); if (!w) throw new Error('valore');
    if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(w)) {
      if (/^\d+$/.test(w)) {                                // «12 0 R» e' un riferimento
        const [g, h] = parola(s, salta(s, j)), m = salta(s, h);
        if (/^\d+$/.test(g) && s[m] === 'R' && (m + 1 >= s.length || SPAZIO.test(s[m + 1]) || LIMITE.test(s[m + 1]))) return [{ r: +w, g: +g }, m + 1];
      }
      return [+w, j];
    }
    if (w === 'true' || w === 'false') return [w === 'true', j];
    if (w === 'null') return [null, j];
    return [{ k: w }, j];
  }
  const dizionario = v => !!v && typeof v === 'object' && !Array.isArray(v) && v.r == null && v.s == null && v.k == null;

  /* ---- il documento, a pezzi ---- */
  async function risolvi(doc, v) { for (let n = 0; v && v.r != null && n < 32; n++) v = await oggetto(doc, v.r); return v; }

  async function oggetto(doc, num) {
    if (doc.cache.has(num)) return doc.cache.get(num);
    const e = doc.xref.get(num); let v = null;
    if (e && e.o != null) v = await diretto(doc, num, e.o);
    else if (e && e.s != null) v = await inContenitore(doc, e.s, num);
    doc.cache.set(num, v); return v;
  }

  // un oggetto scritto in chiaro nel file: «12 0 obj << ... >> endobj», o con un flusso dopo il dizionario
  async function diretto(doc, num, o) {
    for (let n = 8192; ; n *= 8) {
      const s = testo(await pezzo(doc.f, o, o + n)), m = /^\s*(\d+)\s+(\d+)\s+obj\b/.exec(s);
      if (!m || +m[1] !== num) return null;                                       // l'indice punta nel posto sbagliato
      try {
        const [v, j] = valore(s, m[0].length), k = salta(s, j);
        if (dizionario(v) && s.startsWith('stream', k)) { let a = k + 6; if (s[a] === '\r') a++; if (s[a] === '\n') a++; v.__flusso = o + a; }
        return v;
      } catch (e) { if (o + n >= doc.f.size || n > 16 * 1048576) return null; }  // l'oggetto e' piu' lungo del pezzo letto
    }
  }

  // i dati di un flusso, decompressi
  async function flusso(doc, d, indiceNoto) {
    let n = indiceNoto ? await risolvi(doc, d.Length) : d.Length;
    if (!(typeof n === 'number' && n >= 0)) {                                     // la lunghezza non si sa: si cerca «endstream»
      for (let fino = 65536; ; fino *= 4) {
        const s = testo(await pezzo(doc.f, d.__flusso, d.__flusso + fino)), e = s.indexOf('endstream');
        if (e >= 0) { n = e; break; }
        if (d.__flusso + fino >= doc.f.size || fino > 64 * 1048576) throw new Error('flusso');
      }
    }
    let u = await pezzo(doc.f, d.__flusso, d.__flusso + n);
    const filtri = [].concat(d.Filter || []), parametri = [].concat(d.DecodeParms || []);
    for (let i = 0; i < filtri.length; i++) {
      if (filtri[i] !== '/FlateDecode' && filtri[i] !== '/Fl') throw new Error('filtro');
      u = await sgonfia(u);
      const p = indiceNoto ? await risolvi(doc, parametri[i]) : parametri[i];
      if (dizionario(p) && p.Predictor > 1) u = predittore(u, p);
    }
    return u;
  }

  // gli oggetti compressi insieme dentro un contenitore (/Type /ObjStm)
  async function inContenitore(doc, sn, num) {
    let c = doc.contenitori.get(sn);
    if (!c) {
      if (doc.cifrato) throw new Error('cifrato');                               // i contenitori sono cifrati come gli altri flussi
      const d = await oggetto(doc, sn); if (!d || d.__flusso == null) return null;
      const s = testo(await flusso(doc, d, true)), primo = await risolvi(doc, d.First), quanti = await risolvi(doc, d.N), dove = new Map();
      const t = s.slice(0, primo).trim().split(/\s+/).map(Number);
      for (let k = 0; k + 1 < t.length && k < 2 * quanti; k += 2) dove.set(t[k], primo + t[k + 1]);
      c = { s, dove }; doc.contenitori.set(sn, c);
    }
    const a = c.dove.get(num); return a == null ? null : valore(c.s, a)[0];
  }

  // una sezione dell'indice: la tabella classica («xref») o un indice compresso (/Type /XRef). Risponde il trailer
  async function sezione(doc, o) {
    const f = doc.f, s = testo(await pezzo(f, o, o + 65536)), i = salta(s, 0);
    if (s.startsWith('xref', i)) {
      let tutto = s, fine = s.indexOf('trailer');
      for (let fino = o + 65536; fine < 0 && fino < f.size && tutto.length < 32 * 1048576; fino += 1048576) { tutto += testo(await pezzo(f, fino, fino + 1048576)); fine = tutto.indexOf('trailer'); }
      if (fine < 0) return null;
      const t = tutto.slice(i + 4, fine).trim().split(/\s+/);
      for (let k = 0; k + 1 < t.length; ) {
        let num = +t[k]; const quanti = +t[k + 1]; k += 2; if (!(num >= 0 && quanti >= 0)) return null;
        for (let e = 0; e < quanti && k + 2 < t.length; e++, num++, k += 3) if (t[k + 2] === 'n' && +t[k] > 0 && !doc.xref.has(num)) doc.xref.set(num, { o: +t[k] });
      }
      const tr = valore(tutto, fine + 7)[0]; return dizionario(tr) ? tr : null;
    }
    const m = /^\s*\d+\s+\d+\s+obj\b/.exec(s); if (!m) return null;
    const [d, j] = valore(s, m[0].length), k = salta(s, j);
    if (!dizionario(d) || d.Type !== '/XRef' || !Array.isArray(d.W) || !s.startsWith('stream', k)) return null;
    let a = k + 6; if (s[a] === '\r') a++; if (s[a] === '\n') a++; d.__flusso = o + a;
    const u = await flusso(doc, d, false), W = d.W, largo = W[0] + W[1] + W[2], indice = Array.isArray(d.Index) ? d.Index : [0, d.Size];
    const campo = (p, n) => { let v = 0; for (let z = 0; z < n; z++) v = v * 256 + u[p + z]; return v; };
    let p = 0;
    for (let q = 0; q + 1 < indice.length; q += 2) {
      for (let num = indice[q], e = 0; e < indice[q + 1] && p + largo <= u.length; e++, num++, p += largo) {
        const tipo = W[0] ? campo(p, W[0]) : 1, b = campo(p + W[0], W[1]), c = campo(p + W[0] + W[1], W[2]);
        if (doc.xref.has(num)) continue;
        if (tipo === 1 && b > 0) doc.xref.set(num, { o: b }); else if (tipo === 2) doc.xref.set(num, { s: b, i: c });
      }
    }
    return d;                                                                    // il dizionario dell'indice fa anche da trailer
  }

  // la via principale: indice, catalogo, radice delle pagine
  async function conIndice(f) {
    const doc = { f, xref: new Map(), cache: new Map(), contenitori: new Map(), cifrato: false };
    const coda = testo(await pezzo(f, f.size - 4096, f.size)), re = /startxref\s+(\d+)/g; let x, inizio = -1;
    while ((x = re.exec(coda))) inizio = +x[1];
    if (!(inizio > 0 && inizio < f.size)) return null;
    let trailer = null; const visti = new Set();
    for (let o = inizio; o > 0 && !visti.has(o) && visti.size < 64; ) {        // dalla sezione piu' nuova alle precedenti
      visti.add(o); const t = await sezione(doc, o); if (!t) break;
      if (!trailer && t.Root) trailer = t;
      if (typeof t.XRefStm === 'number') { visti.add(t.XRefStm); await sezione(doc, t.XRefStm); }  // i file «ibridi»
      o = typeof t.Prev === 'number' ? t.Prev : 0;
    }
    if (!trailer) return null;
    doc.cifrato = trailer.Encrypt != null;
    const catalogo = await risolvi(doc, trailer.Root), radice = dizionario(catalogo) ? await risolvi(doc, catalogo.Pages) : null;
    if (!dizionario(radice)) return null;
    const n = await risolvi(doc, radice.Count); if (!(typeof n === 'number' && n > 0)) return null;
    let largo = false; try { largo = await orizzontale(doc, radice); } catch (e) {}
    return { pagine: Math.round(n), orizzontale: largo };
  }

  // la prima pagina e' piu' larga che alta? Allora sono slide. /MediaBox e /Rotate si ereditano dai nodi sopra
  async function orizzontale(doc, nodo) {
    let box = null, giro = 0;
    for (let n = 0; dizionario(nodo) && n < 32; n++) {
      if (nodo.MediaBox != null) box = await risolvi(doc, nodo.MediaBox);
      if (nodo.Rotate != null) giro = await risolvi(doc, nodo.Rotate);
      if (nodo.Type === '/Page' || nodo.Kids == null) break;
      const figli = await risolvi(doc, nodo.Kids); if (!Array.isArray(figli) || !figli.length) break;
      nodo = await risolvi(doc, figli[0]);
    }
    return misura(box, giro);
  }
  function misura(box, giro) {
    if (!Array.isArray(box) || box.length < 4 || box.some(x => typeof x !== 'number')) return false;
    let w = Math.abs(box[2] - box[0]), h = Math.abs(box[3] - box[1]); if (Math.abs(+giro || 0) % 180 === 90) [w, h] = [h, w];
    return w > h * 1.1;
  }

  // i PDF «ottimizzati per il web» dicono il numero di pagine nel primo oggetto
  async function linearizzato(f) {
    const s = testo(await pezzo(f, 0, 4096)), i = s.indexOf('/Linearized'); if (i < 0) return null;
    const a = s.lastIndexOf('<<', i); if (a < 0) return null;
    const d = valore(s, a)[0]; return dizionario(d) && d.N > 0 ? { pagine: Math.round(d.N), orizzontale: false } : null;
  }

  // l'ultima strada: si contano gli oggetti pagina in tutto il file, contenitori compressi compresi
  async function tuttoIlFile(f) {
    const s = testo(await pezzo(f, 0, f.size)), testi = [s];
    for (const m of s.matchAll(/\/Type\s*\/ObjStm\b/g)) {
      const a = s.indexOf('stream', m.index), b = a < 0 ? -1 : s.indexOf('endstream', a); if (a < 0 || b < 0 || a - m.index > 2048) continue;
      let c = a + 6; if (s[c] === '\r') c++; if (s[c] === '\n') c++;
      try { testi.push(testo(await sgonfia(Uint8Array.from(s.slice(c, b), x => x.charCodeAt(0))))); } catch (e) {}
    }
    let n = 0, box = null;
    for (const t of testi) {
      n += (t.match(/\/Type\s*\/Page\b/g) || []).length;
      if (!box) { const m = /\/MediaBox\s*\[\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*\]/.exec(t); if (m) box = m.slice(1).map(Number); }
    }
    return n > 0 ? { pagine: n, orizzontale: misura(box, 0) } : null;
  }

  async function pagine(f) {
    const testa = testo(await pezzo(f, 0, 1024)); if (testa.indexOf('%PDF-') < 0) throw new Error('nonpdf');
    for (const via of [conIndice, linearizzato, x => x.size <= TUTTO_MAX ? tuttoIlFile(x) : null]) {
      try { const r = await via(f); if (r && r.pagine > 0 && r.pagine < 100000) return r; } catch (e) {}
    }
    throw new Error('pagine');
  }

  window.CortexPdf = { pagine };
})();
