/* Cortex · schermo.js — i giochi a schermo intero (Corsa in corsia, Mitosi, La torre della sessione, Sopravvivi alla laurea).
   Non e' un file a se': i montaggi lo mettono in testa a corsa.js e a giochi.js (la prima copia che arriva definisce window.CortexSchermo).
   Dove il browser lo permette si usa lo schermo intero vero (Fullscreen API). Dove no (Safari su iPhone, una cornice che non lo consente)
   il gioco copre la finestra: e' lo «schermo intero finto», che si chiude con «Esci», con Esc o tornando indietro.
   Con opz.orizzontale, sugli schermi touch il gioco si gioca in orizzontale: si chiede al browser di bloccare lo schermo in orizzontale e,
   se la finestra resta verticale (iPhone, rotazione bloccata), il campo (opz.ruota, un elemento) gira di 90 gradi. Ruota in senso orario:
   si legge girando il telefono verso sinistra, con il tasto laterale in alto, come nella maggior parte dei giochi.
   Classi sull'elemento: cx-pieno (a schermo intero), cx-finto (lo schermo intero finto), cx-tocco (schermo touch), cx-ruota (campo girato).
   Variabili CSS sull'elemento: --cx-w / --cx-h (la finestra), --cx-st --cx-sr --cx-sb --cx-sl (i margini sicuri: tacca, barra in basso). */
(function () {
  'use strict';
  if (window.CortexSchermo) return;
  const d = document, radice = d.documentElement;
  const veroAperto = () => d.fullscreenElement || d.webkitFullscreenElement || null;
  const puoVero = el => !!(d.fullscreenEnabled || d.webkitFullscreenEnabled) && typeof (el.requestFullscreen || el.webkitRequestFullscreen) === 'function';
  const tocco = () => !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  const iscritti = new Map();           // elemento -> opzioni
  let attivo = null;                    // { el, opz, modo: 'vero' | 'finto', confermato, storia }

  const STILE = `
html.cx-aperto,html.cx-aperto body{overflow:hidden!important;overscroll-behavior:none}
.cx-pieno{box-sizing:border-box;background:var(--bg,#05070D);color:var(--ink,#EEF3FF)}
.cx-finto{position:fixed!important;left:0!important;top:0!important;right:auto!important;bottom:auto!important;width:var(--cx-w,100vw)!important;height:var(--cx-h,100vh)!important;max-width:none!important;max-height:none!important;margin:0!important;border-radius:0!important;z-index:2147481000!important;overscroll-behavior:contain}
.cx-pieno:fullscreen{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important;border-radius:0!important}
.cx-pieno:-webkit-full-screen{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important;border-radius:0!important}
.cx-schermo{display:inline-flex;align-items:center;justify-content:center;gap:7px}
.cx-schermo svg{width:15px;height:15px;flex:none}
.cx-consiglio{position:fixed;left:50%;bottom:calc(14px + var(--cx-sb,0px));transform:translateX(-50%);z-index:50;width:max-content;max-width:min(92%,470px);padding:10px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.22);background:rgba(5,7,13,.94);color:#EEF3FF;font:500 .86rem/1.4 system-ui,-apple-system,sans-serif;text-align:center;cursor:pointer}
.cx-sonda{position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}`;
  function stile() {
    if (d.getElementById('cx-schermo-stile')) return;
    const s = d.createElement('style'); s.id = 'cx-schermo-stile'; s.textContent = STILE; d.head.appendChild(s);
  }
  // i margini sicuri (tacca, angoli arrotondati, barra in basso): li legge una sonda con padding: env(...)
  let sonda = null;
  function margini() {
    if (!sonda) { sonda = d.createElement('div'); sonda.className = 'cx-sonda'; sonda.setAttribute('aria-hidden', 'true'); d.body.appendChild(sonda); }
    const c = getComputedStyle(sonda), px = v => Math.max(0, Math.round(parseFloat(v) || 0));
    return { t: px(c.paddingTop), r: px(c.paddingRight), b: px(c.paddingBottom), l: px(c.paddingLeft) };
  }

  /* --- che forma ha lo schermo: si rimisura a ogni cambio (rotazione, barre del browser che compaiono) --- */
  function misura() {
    const a = attivo; if (!a) return;
    const el = a.el, w = Math.round(window.innerWidth), h = Math.round(window.innerHeight), m = margini();
    el.style.setProperty('--cx-w', w + 'px'); el.style.setProperty('--cx-h', h + 'px');
    el.style.setProperty('--cx-st', m.t + 'px'); el.style.setProperty('--cx-sr', m.r + 'px'); el.style.setProperty('--cx-sb', m.b + 'px'); el.style.setProperty('--cx-sl', m.l + 'px');
    el.classList.toggle('cx-tocco', tocco());
    el.classList.toggle('cx-ruota', !!a.opz.orizzontale && tocco() && h > w);
    avvisa(el, a.opz);
  }
  let tMisura = 0;
  const rimisura = () => { if (!attivo) return; misura(); clearTimeout(tMisura); tMisura = setTimeout(misura, 320); };     // (dopo una rotazione certi browser danno le misure giuste solo un attimo dopo)

  /* --- chi gioca viene avvisato: i pulsanti cambiano scritta, il gioco si rimisura --- */
  function stato(el) {
    const a = attivo && attivo.el === el ? attivo : null;
    return { pieno: !!a, modo: a ? a.modo : '', tocco: !!a && el.classList.contains('cx-tocco'), ruota: !!a && el.classList.contains('cx-ruota') };
  }
  function avvisa(el, opz) {
    const s = stato(el);
    el.querySelectorAll('.cx-schermo').forEach(b => {
      b.setAttribute('aria-pressed', s.pieno ? 'true' : 'false');
      b.setAttribute('aria-label', s.pieno ? 'Esci dallo schermo intero' : 'Gioca a schermo intero');
      b.title = (s.pieno ? 'Esci dallo schermo intero' : 'Gioca a schermo intero') + (opz && opz.tasto ? ' (F)' : '');
      const t = b.querySelector('span'); if (t) t.textContent = s.pieno ? 'Esci' : 'Schermo intero';
      const i = b.querySelector('svg'); if (i) i.innerHTML = s.pieno ? ICONA_ESCI : ICONA_ENTRA;
    });
    if (opz && typeof opz.cambia === 'function') { try { opz.cambia(s); } catch (e) {} }
    try { el.dispatchEvent(new CustomEvent('cortex:schermo', { bubbles: true, detail: s })); } catch (e) {}
  }

  /* --- entrare --- */
  function entra(el) {
    if (!el || (attivo && attivo.el === el)) return;
    if (attivo) esci(attivo.el);
    stile();
    const opz = iscritti.get(el) || {};
    attivo = { el, opz, modo: '', confermato: false, storia: false };
    radice.classList.add('cx-aperto');
    if (puoVero(el)) {
      attivo.modo = 'vero';
      const ripiega = () => { if (attivo && attivo.el === el && !attivo.confermato) finto(); };
      let p; try { p = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : el.webkitRequestFullscreen(); } catch (e) { p = Promise.reject(e); }
      if (p && typeof p.then === 'function') p.then(() => { if (attivo && attivo.el === el && veroAperto() === el) conferma(); }, ripiega);
      // certi browser (e certe app che mostrano le pagine) non rispondono mai: dopo un attimo si va avanti con lo schermo intero finto
      setTimeout(() => { if (attivo && attivo.el === el && !attivo.confermato) { if (veroAperto() === el) conferma(); else finto(); } }, 1200);
    } else finto();
  }
  // lo schermo intero vero e' partito
  function conferma() {
    const a = attivo; if (!a || a.confermato) return;
    a.confermato = true; a.quando = Date.now(); a.el.classList.add('cx-pieno');
    guardia.observe(d.body, { childList: true });
    if (a.opz.orizzontale && tocco() && screen.orientation && typeof screen.orientation.lock === 'function') { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }
    misura();
  }
  // lo schermo intero finto: il gioco copre la finestra. Un passo in piu' nella cronologia: «indietro» (anche lo scorrimento dal bordo su iPhone) chiude questo, non la pagina
  function finto() {
    const a = attivo; if (!a) return;
    a.modo = 'finto'; a.confermato = true; guardia.disconnect();
    a.el.classList.add('cx-pieno', 'cx-finto');
    try { history.pushState({ cxPieno: 1 }, ''); a.storia = true; } catch (e) {}
    misura();
    consiglioIphone(a);
  }
  // su iPhone Safari non lascia nascondere le sue barre a nessuna pagina: lo schermo davvero intero c'e' solo aprendo il sito
  // dall'icona sulla schermata Home. Lo si dice (al massimo tre volte), ma non dentro un'altra pagina (l'anteprima) e non a chi l'ha gia' fatto
  function consiglioIphone(a) {
    const ios = /iPhone|iPod/.test(navigator.userAgent), app = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    let fuori = true; try { fuori = window.top === window; } catch (e) { fuori = false; }
    if (!ios || app || !fuori) return;
    let n = 0; try { n = +localStorage.getItem('cx-consiglio-home') || 0; localStorage.setItem('cx-consiglio-home', n + 1); } catch (e) {}
    if (n >= 3) return;
    const dove = (typeof a.opz.avvisi === 'function' && a.opz.avvisi()) || a.el, c = d.createElement('div');
    c.className = 'cx-consiglio'; c.setAttribute('role', 'status');
    c.textContent = 'Su iPhone Safari lascia sempre visibili le sue barre. Per giocare a schermo davvero intero: Condividi › «Aggiungi alla schermata Home», poi apri il gioco dall\'icona.';
    c.addEventListener('click', () => c.remove());
    dove.appendChild(c); setTimeout(() => c.remove(), 9000);
  }

  /* --- uscire --- */
  function esci(el) {
    const a = attivo; if (!a || (el && a.el !== el)) return;
    attivo = null; clearTimeout(tMisura);
    guardia.disconnect();
    a.el.classList.remove('cx-pieno', 'cx-finto', 'cx-tocco', 'cx-ruota');
    ['--cx-w', '--cx-h', '--cx-st', '--cx-sr', '--cx-sb', '--cx-sl'].forEach(v => a.el.style.removeProperty(v));
    radice.classList.remove('cx-aperto');
    if (veroAperto() === a.el) { try { const p = (d.exitFullscreen || d.webkitExitFullscreen).call(d); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
    try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
    if (a.storia && history.state && history.state.cxPieno) { try { history.back(); } catch (e) {} }
    avvisa(a.el, a.opz);
  }
  const alterna = el => { if (attivo && attivo.el === el) esci(el); else entra(el); };

  // il browser ha chiuso lo schermo intero vero (Esc, il tasto indietro del telefono, un'altra app)
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(n => d.addEventListener(n, () => {
    const a = attivo; if (!a || a.modo !== 'vero') return;
    if (veroAperto() === a.el) conferma();
    else if (a.confermato && Date.now() - (a.quando || 0) < 350) { a.el.classList.remove('cx-pieno'); a.confermato = false; finto(); }
    else if (a.confermato) esci(a.el);
  }));
  ['fullscreenerror', 'webkitfullscreenerror'].forEach(n => d.addEventListener(n, () => { const a = attivo; if (a && a.modo === 'vero' && !a.confermato) finto(); }));
  // «indietro» nello schermo intero finto
  window.addEventListener('popstate', () => { const a = attivo; if (a && a.storia && !(history.state && history.state.cxPieno)) { a.storia = false; esci(a.el); } });
  d.addEventListener('keydown', ev => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === 'Escape' && attivo && attivo.modo === 'finto') { esci(attivo.el); return; }
    // F: schermo intero (se nella pagina c'e' un gioco che lo vuole), tranne mentre si scrive
    if ((ev.key === 'f' || ev.key === 'F') && !ev.repeat) {
      const t = ev.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      const chi = attivo ? attivo.el : [...iscritti.keys()].find(x => iscritti.get(x).tasto && d.body.contains(x));
      if (chi && (iscritti.get(chi) || {}).tasto) { ev.preventDefault(); alterna(chi); }
    }
  });
  window.addEventListener('resize', rimisura);
  window.addEventListener('orientationchange', rimisura);
  // allo schermo intero vero sfugge cio' che si apre fuori dal gioco (un annuncio, un video con premio): per quello si esce
  const guardia = typeof MutationObserver === 'function' ? new MutationObserver(lista => {
    const a = attivo; if (!a || a.modo !== 'vero') return;
    for (const m of lista) for (const n of m.addedNodes) if (n.nodeType === 1 && n.getAttribute('aria-modal') === 'true' && !a.el.contains(n)) { esci(a.el); return; }
  }) : { observe() {}, disconnect() {} };
  d.addEventListener('cortex:pubblicita', ev => { const a = attivo; if (a && a.modo === 'vero' && ev.detail && ev.detail.stato === 'via') esci(a.el); });

  /* --- il pulsante --- */
  const ICONA_ENTRA = '<path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
  const ICONA_ESCI = '<path d="M6 2v4H2M14 6h-4V2M10 14v-4h4M2 10h4v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
  function bottone(el, classe) {
    stile();
    const b = d.createElement('button'); b.type = 'button'; b.className = 'cx-schermo' + (classe ? ' ' + classe : '');
    b.innerHTML = '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">' + ICONA_ENTRA + '</svg><span>Schermo intero</span>';
    b.addEventListener('click', ev => { alterna(el); if (ev.detail) { try { b.blur(); } catch (e) {} } });      // (dopo un clic il fuoco non resta sul pulsante: Spazio deve far saltare, non uscire)
    setTimeout(() => avvisa(el, iscritti.get(el)), 0);
    return b;
  }
  // opz: orizzontale (sugli schermi touch si gioca in orizzontale), tasto (F apre e chiude), cambia(stato) (avvisata a ogni cambio),
  //      avvisi() (dove mettere i consigli: nella corsa il campo, che puo' essere girato)
  function iscrivi(el, opz) { stile(); iscritti.set(el, opz || {}); return { entra: () => entra(el), esci: () => esci(el), alterna: () => alterna(el), stato: () => stato(el) }; }

  window.CortexSchermo = { iscrivi, bottone, entra, esci, alterna, stato, puoVero };
})();
/* Cortex · giochi.js
   Cio' che i giochi nuovi hanno in comune (Mitosi, La torre della sessione, Sopravvivi alla laurea): salvataggi, numeri a caso
   ripetibili, le domande prese dai corsi e il riquadro in cui si risponde. La corsa in corsia fa da se', nel suo file.
   Le risposte date nei giochi restano nei giochi: non toccano i progressi dei corsi e non valgono exp di studio. */
(function () {
  'use strict';
  const SCRIPT = document.currentScript;
  const BASE = SCRIPT && SCRIPT.src ? new URL('..', SCRIPT.src).href : new URL('.', document.baseURI).href;      // la cartella del sito
  const anteprima = () => typeof window.__anteprimaVai === 'function';                                           // dentro l'anteprima c'e' un corso solo
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = n => Math.round(n).toLocaleString('it-IT');
  const oggi = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  // numeri a caso che si possono ripetere: stesso seme, stessa fila di numeri
  function casuale(seme) { let a = seme >>> 0; const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.stato = () => a; return f; }
  const semeDa = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const semeNuovo = () => (Math.random() * 4294967296) >>> 0;
  const mescola = (lista, rnd) => { const a = lista.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor((rnd || Math.random)() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const leggi = (chiave, vuoto) => { try { const o = JSON.parse(localStorage.getItem(chiave) || 'null'); return o && typeof o === 'object' ? o : vuoto; } catch (e) { return vuoto; } };
  const scrivi = (chiave, o) => { try { localStorage.setItem(chiave, JSON.stringify(o)); } catch (e) {} };
  // i conti di oggi di un gioco (li leggono le missioni del giorno): tornano a zero quando cambia la data
  function diOggi(salvato) { if (!salvato.di || salvato.di.giorno !== oggi()) salvato.di = { giorno: oggi() }; return salvato.di; }
  const alProfilo = () => { try { if (window.CortexProfilo && window.CortexProfilo.dalGioco) window.CortexProfilo.dalGioco(); } catch (e) {} };
  const nomeGiocatore = () => { try { return window.CortexProfilo ? (window.CortexProfilo.riassunto().nome || '') : ''; } catch (e) { return ''; } };
  // il disegno dell'avatar di chi gioca (taglio: 'viso', 'busto', 'intero', 'lato'): e' una tela che avatar.js dipinge da se' appena entra in pagina; stringa vuota se il profilo non c'e'
  function avatar(taglio) { try { return window.CortexAvatar && window.CortexProfilo ? window.CortexAvatar.svg(window.CortexProfilo.riassunto().avatar, { taglio: taglio || 'busto' }) : ''; } catch (e) { return ''; } }

  /* ---------- i corsi ---------- */
  function conCatalogo() {
    if (window.CATALOGO) return Promise.resolve();
    return new Promise(fatto => { const s = document.createElement('script'); s.src = new URL('catalogo.js', BASE).href; s.onload = s.onerror = () => fatto(); document.head.appendChild(s); });
  }
  // i corsi su cui si puo' giocare (nell'anteprima solo Fisica)
  function corsi() {
    const tutti = ((window.CATALOGO || {}).corsi || []).filter(c => c && c.href && c.slug && c.titolo);
    return anteprima() ? tutti.filter(c => c.slug === 'fisica') : tutti;
  }
  const chiaveDi = c => (c && c.progressi && c.progressi.chiave) || (c && c.slug ? c.slug + '-allenamento-v1' : '');
  // dai progressi salvati da un corso: le domande a scelta multipla sbagliate l'ultima volta e quando si e' studiato l'ultima volta
  function progressiDi(chiave) {
    const out = { sbagliate: {}, quante: 0, ultimo: 0, viste: 0 };
    try {
      const s = JSON.parse(localStorage.getItem(chiave) || 'null'), prog = s && s.prog && typeof s.prog === 'object' ? s.prog : {};
      for (const id in prog) { const r = prog[id]; if (!r || typeof r !== 'object') continue; out.viste++; if (+r.t > out.ultimo) out.ultimo = +r.t; if (id.charAt(0) === 'm' && id.charAt(1) === '-' && typeof r.r === 'string' && r.r.slice(-1) === '0') { out.sbagliate[id] = 1; out.quante++; } }
    } catch (e) {}
    return out;
  }
  // i corsi in cui si e' studiato, dal piu' recente
  function studiati() { return corsi().map(c => ({ c, p: progressiDi(chiaveDi(c)) })).filter(x => x.p.viste > 0).sort((a, b) => b.p.ultimo - a.p.ultimo).map(x => x.c); }

  /* ---------- leggere un corso: capitoli, domande, vero o falso, casi clinici ----------
     Nei corsi il materiale e' scritto una riga per voce: P(numero,"parte"), C("nome","capitolo"), M("domanda","giusta","sbagliata",...,"spiegazione"),
     V("frase",1 o 0,"spiegazione"); i casi clinici sono oggetti: CASE({t,intro,steps:[{info,q,o:[giusta,...],e}]}). */
  // un caso clinico e' scritto come oggetto di JavaScript (chiavi senza virgolette): lo porto a JSON a mano, senza eseguire niente,
  // cosi' si legge anche dove le pagine non possono eseguire testo come codice
  function inJson(src) {
    let out = '', i = 0; const n = src.length;
    while (i < n) {
      const c = src[i];
      if (c === '"') { let j = i + 1; while (j < n && src[j] !== '"') j += src[j] === '\\' ? 2 : 1; out += src.slice(i, j + 1); i = j + 1; continue; }
      if (/[A-Za-z_$]/.test(c)) { let j = i + 1; while (j < n && /[\w$]/.test(src[j])) j++; const parola = src.slice(i, j); let k = j; while (k < n && /\s/.test(src[k])) k++; out += src[k] === ':' ? '"' + parola + '"' : parola; i = j; continue; }
      if (c === ',') { let k = i + 1; while (k < n && /\s/.test(src[k])) k++; if (src[k] === '}' || src[k] === ']') { i++; continue; } }      // una virgola prima della chiusura: in JSON non ci va
      out += c; i++;
    }
    return out;
  }
  const codice = s => { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return (x >>> 0).toString(36); };
  function analizza(testo, corso) {
    const out = { slug: corso.slug, titolo: corso.titolo, chiave: chiaveDi(corso), capitoli: [], quiz: [], vf: [], casi: [] }, visti = {};
    let parte = '', cap = null, m;
    const righe = /^(P|C|M|V)\((.*)\);?[ \t]*$/gm;
    while ((m = righe.exec(testo))) {
      let a; try { a = JSON.parse('[' + m[2] + ']'); } catch (e) { continue; }
      if (m[1] === 'P') { parte = String(a[1] || ''); continue; }
      if (m[1] === 'C') { cap = { id: String(a[0]), t: String(a[1] || ''), parte, corso: corso.titolo, slug: corso.slug, quiz: [], vf: [] }; out.capitoli.push(cap); continue; }
      if (!cap) continue;
      if (m[1] === 'M') {
        if (a.length < 5 || !a.every(x => typeof x === 'string')) continue;
        let id = 'm-' + codice(cap.id + '|' + a[0]); while (visti[id]) id += 'z'; visti[id] = 1;          // lo stesso nome che la domanda ha nei progressi del corso
        if (a[0].length <= 280 && a.slice(1, -1).every(x => x.length <= 150)) { const d = { id, q: a[0], giusta: a[1], altre: a.slice(2, -1), e: a[a.length - 1], corso: corso.titolo, slug: corso.slug, cap: cap.t }; cap.quiz.push(d); out.quiz.push(d); }
      } else if (typeof a[0] === 'string' && a[0].length <= 280) { const d = { q: a[0], vero: !!a[1], e: String(a[2] || ''), corso: corso.titolo, cap: cap.t }; cap.vf.push(d); out.vf.push(d); }
    }
    out.capitoli = out.capitoli.filter(c => c.quiz.length >= 4);
    const casi = /^CASE\((\{[\s\S]*?\})\);[ \t]*$/gm;
    while ((m = casi.exec(testo))) {
      try {
        const c = JSON.parse(inJson(m[1]));
        const passi = (c && Array.isArray(c.steps) ? c.steps : []).filter(s => s && typeof s.q === 'string' && Array.isArray(s.o) && s.o.length >= 2 && s.o.every(x => typeof x === 'string'))
          .map(s => ({ info: typeof s.info === 'string' ? s.info : '', q: s.q, giusta: s.o[0], altre: s.o.slice(1), e: typeof s.e === 'string' ? s.e : '' }));
        if (passi.length >= 2) out.casi.push({ t: String(c.t || 'Caso clinico'), intro: String(c.intro || ''), passi, corso: corso.titolo, slug: corso.slug });
      } catch (e) {}
    }
    return out;
  }
  const letti = {};
  function leggiCorso(corso) {
    if (!letti[corso.slug]) letti[corso.slug] = fetch(new URL(corso.href, BASE).href).then(r => { if (!r.ok) throw new Error('corso'); return r.text(); }).then(t => { const d = analizza(t, corso); if (!d.quiz.length) throw new Error('vuoto'); return d; }).catch(e => { delete letti[corso.slug]; throw e; });
    return letti[corso.slug];
  }
  // domande di riserva, se un corso non si riesce a leggere (per esempio senza rete)
  const DI_RISERVA = [
    ['Quante camere ha il cuore umano?', 'Quattro', 'Due', 'Tre', 'Sei', 'Due atri e due ventricoli.'],
    ['Quale organo produce l\'insulina?', 'Il pancreas', 'Il fegato', 'La milza', 'Il rene', 'La producono le cellule beta delle isole pancreatiche.'],
    ['Qual è l\'osso più lungo del corpo umano?', 'Il femore', 'La tibia', 'L\'omero', 'Il perone', 'Il femore, nella coscia.'],
    ['Quale proteina trasporta l\'ossigeno nei globuli rossi?', 'L\'emoglobina', 'La mioglobina', 'L\'albumina', 'La ferritina', 'Ogni molecola di emoglobina lega fino a quattro molecole di ossigeno.'],
    ['Quanti cromosomi ha una cellula somatica umana?', '46', '23', '44', '48', '23 coppie: 22 di autosomi e una di cromosomi sessuali.'],
    ['Qual è l\'unità funzionale del rene?', 'Il nefrone', 'L\'alveolo', 'L\'epatocita', 'Il sarcomero', 'Ogni rene ne contiene circa un milione.'],
    ['Quale vitamina si forma nella pelle con l\'esposizione al sole?', 'La vitamina D', 'La vitamina C', 'La vitamina K', 'La vitamina B12', 'I raggi UVB avviano la sintesi della vitamina D nella cute.'],
    ['Quale parte dell\'encefalo coordina equilibrio e movimenti fini?', 'Il cervelletto', 'Il talamo', 'L\'ippocampo', 'Il bulbo', 'Il cervelletto regola coordinazione, equilibrio e tono muscolare.']
  ].map(a => ({ id: '', q: a[0], giusta: a[1], altre: a.slice(2, 5), e: a[5], corso: 'Cultura medica', cap: '' }));
  const aCaso = (lista, peso) => { let tot = 0; const p = lista.map(x => { const v = peso(x) || 0; tot += v; return v; }); if (!(tot > 0)) return null; let k = Math.random() * tot; for (let i = 0; i < lista.length; i++) { k -= p[i]; if (k <= 0) return lista[i]; } return lista[lista.length - 1]; };
  /* una domanda per chi gioca (serve a Mitosi e agli esami del primo anno).
     opz.slug: da quale corso; altrimenti prima i corsi con errori da rivedere, poi quelli studiati, poi il semestre filtro.
     Quattro volte su cinque, se nel corso ci sono domande sbagliate, ne esce una di quelle. */
  function unaDomanda(opz) {
    opz = opz || {};
    return conCatalogo().then(() => {
      const tutti = corsi(); let c = opz.slug ? tutti.find(x => x.slug === opz.slug) : null;
      if (!c && !opz.slug) c = aCaso(tutti, x => progressiDi(chiaveDi(x)).quante) || aCaso(studiati(), () => 1) || aCaso(tutti.filter(x => x.anno === 0), () => 1) || aCaso(tutti, () => 1);
      if (!c) c = tutti[0];
      if (!c) throw new Error('nessun corso');
      return leggiCorso(c);
    }).then(dati => {
      const sb = progressiDi(dati.chiave).sbagliate, mie = dati.quiz.filter(x => sb[x.id]);
      if (mie.length && Math.random() < .8) return Object.assign({ sbagliata: true }, mie[Math.floor(Math.random() * mie.length)]);
      return dati.quiz[Math.floor(Math.random() * dati.quiz.length)];
    }).catch(() => DI_RISERVA[Math.floor(Math.random() * DI_RISERVA.length)]);
  }

  // n domande diverse dello stesso corso (per gli esami del primo anno); se il corso non si riesce a leggere, quelle di riserva
  function domande(slug, n) {
    return conCatalogo().then(() => { const c = corsi().find(x => x.slug === slug) || (anteprima() ? corsi()[0] : null); if (!c) throw new Error('corso'); return leggiCorso(c); })
      .then(d => mescola(d.quiz).slice(0, n)).catch(() => mescola(DI_RISERVA).slice(0, n));
  }

  /* ---------- il riquadro di una domanda ----------
     Mette la domanda dentro `dove` e promette l'esito, { giusta }, quando chi gioca ha letto la risposta e preme «Avanti».
     opz: sopra (riga piccola in alto), info (un fatto nuovo, nei casi clinici), rnd (per mescolare le risposte in modo ripetibile),
          quante (quante risposte mostrare), avanti (testo del pulsante), bene/male (il verdetto),
          dopo(giusta): chiamata appena si risponde; puo' restituire { voto, nota, avanti } per cambiare cio' che si legge. */
  function chiedi(dove, d, opz) {
    opz = opz || {};
    return new Promise(fine => {
      if (typeof dove.__via === 'function') dove.__via();
      const rnd = opz.rnd || Math.random, risposte = mescola([{ t: d.giusta, ok: true }].concat(d.altre.slice(0, (opz.quante || 4) - 1).map(t => ({ t, ok: false }))), rnd);
      dove.innerHTML = '<div class="gq">' + (opz.sopra ? '<p class="gq-sopra">' + esc(opz.sopra) + '</p>' : '') + (opz.info ? '<p class="gq-info">' + esc(opz.info) + '</p>' : '') +
        '<p class="gq-domanda" tabindex="-1">' + esc(d.q) + '</p><div class="gq-opzioni">' + risposte.map((r, i) => '<button type="button" data-i="' + i + '"><span class="gq-n" aria-hidden="true">' + (i + 1) + '</span><span>' + esc(r.t) + '</span></button>').join('') + '</div><div class="gq-esito" hidden aria-live="polite"></div></div>';
      const bott = [...dove.querySelectorAll('.gq-opzioni button')], esito = dove.querySelector('.gq-esito');
      let risposto = false;
      const scegli = b => {
        if (risposto || b.disabled || b.hidden) return; risposto = true;
        const giusta = risposte[+b.getAttribute('data-i')].ok;
        bott.forEach(x => { x.disabled = true; if (risposte[+x.getAttribute('data-i')].ok) x.classList.add('giusta'); else if (x === b) x.classList.add('sbagliata'); });
        document.removeEventListener('keydown', tasti); dove.__via = null;
        const x = (typeof opz.dopo === 'function' && opz.dopo(giusta)) || {};
        esito.hidden = false;
        esito.innerHTML = '<p class="gq-voto ' + (giusta ? 'ok' : 'ko') + '">' + esc(x.voto || (giusta ? (opz.bene || 'Giusto.') : (opz.male || 'Sbagliato.'))) + '</p>' + (d.e ? '<p class="gq-perche">' + esc(d.e) + '</p>' : '') +
          (x.nota ? '<p class="gq-nota">' + esc(x.nota) + '</p>' : '') + '<button type="button" class="btn-grad piccolo gq-avanti">' + esc(x.avanti || opz.avanti || 'Avanti') + '</button>';
        const av = esito.querySelector('.gq-avanti'); av.addEventListener('click', () => fine({ giusta })); try { av.focus({ preventScroll: true }); } catch (e) {}
      };
      const tasti = ev => { if (ev.ctrlKey || ev.metaKey || ev.altKey) return; const n = '12345'.indexOf(ev.key); if (n >= 0 && bott[n] && document.body.contains(bott[n])) { ev.preventDefault(); scegli(bott[n]); } };
      bott.forEach(b => b.addEventListener('click', () => scegli(b)));
      document.addEventListener('keydown', tasti);
      dove.__via = () => document.removeEventListener('keydown', tasti);
      // per gli aiuti: toglie due risposte sbagliate
      dove.__dimezza = () => { if (risposto) return false; const sb = mescola(bott.filter(x => !risposte[+x.getAttribute('data-i')].ok && !x.hidden), rnd).slice(0, 2); sb.forEach(x => { x.hidden = true; }); return sb.length > 0; };
    });
  }
  // condividere un testo con un collegamento: sul telefono il foglio di condivisione, altrove si copia
  function condividi(testo, url, bottone) {
    const fatto = msg => { if (!bottone) return; const prima = bottone.textContent; bottone.textContent = msg; setTimeout(() => { bottone.textContent = prima; }, 1800); };
    const tutto = testo + (url ? ' ' + url : '');
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { navigator.share({ text: testo, url: url || undefined }).catch(() => {}); return; }
    try { navigator.clipboard.writeText(tutto).then(() => fatto('Copiato'), () => fatto('Non riesco a copiare')); } catch (e) { fatto('Non riesco a copiare'); }
  }

  /* ---------- la sala giochi: sotto ogni gioco, il record di chi guarda ---------- */
  function sala() {
    const corsa = leggi('cortex-corsa-v2', {}), mitosi = leggi('cortex-mitosi-v1', {}), torre = leggi('cortex-torre-v1', {}), storia = leggi('cortex-primo-anno-v1', {}), amb = leggi('cortex-ambulatorio-v1', {}), ecg = leggi('cortex-ecg-v1', {}), orale = leggi('cortex-orale-v1', {}), viaggio = leggi('cortex-viaggio-v1', {});
    const LIV = ['', 'Atomo', 'Molecola', 'Proteina', 'Organello', 'Cellula', 'Tessuto', 'Organo', 'Apparato', 'Organismo', 'Matricola', 'Medico', 'Primario', 'Nobel'];
    const testi = {
      corsa: +corsa.record > 0 ? 'Record: ' + fmt(corsa.record) + ' m' + (corsa.laurea ? ' · laureato' : '') : '',
      mitosi: +mitosi.record > 0 ? 'Record: ' + fmt(mitosi.record) + ' punti' + (LIV[+mitosi.massimo] ? ' · fino a ' + LIV[+mitosi.massimo] : '') : '',
      torre: +torre.record > 0 ? 'Record: piano ' + fmt(torre.record) : '',
      storia: storia.finali && Object.keys(storia.finali).length ? 'Finali trovati: ' + Object.keys(storia.finali).length + (storia.quanti ? ' su ' + storia.quanti : '') : '',
      ecg: +ecg.record > 0 ? 'Record: ' + fmt(ecg.record) + ' punti' + (+ecg.giusti > 0 ? ' · ' + fmt(ecg.giusti) + (+ecg.giusti === 1 ? ' ECG riconosciuto' : ' ECG riconosciuti') : '') : '',
      viaggio: +viaggio.record > 0 ? 'Record: ' + fmt(viaggio.record) + ' punti' + (+viaggio.capi > 0 ? ' · ' + fmt(viaggio.capi) + (+viaggio.capi === 1 ? ' capo battuto' : ' capi battuti') : '') : '',
      orale: +orale.superati > 0 ? 'Esami superati: ' + fmt(orale.superati) + ' su 27' + (+orale.somma > 0 ? ' · media ' + String(Math.round(orale.somma / orale.superati * 10) / 10).replace('.', ',') : '') + (+orale.lodi > 0 ? ' · ' + orale.lodi + (+orale.lodi === 1 ? ' lode' : ' lodi') : '') : '',
      ambulatorio: +amb.pazienti > 0 ? 'Pazienti visitati: ' + fmt(amb.pazienti) + (+amb.somma > 0 ? ' · media ' + String(Math.round(amb.somma / amb.pazienti * 10) / 10).replace('.', ',') + '/30' : '') + (+amb.lodi > 0 ? ' · ' + amb.lodi + (+amb.lodi === 1 ? ' lode' : ' lodi') : '') : ''
    };
    document.querySelectorAll('[data-record]').forEach(el => { el.textContent = testi[el.getAttribute('data-record')] || ''; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sala); else sala();

  /* ---------- le vite (vite.js), in comune fra i giochi ----------
     vita(gioco, gratis): una partita nuova costa una vita; true se si puo' giocare (gratis: non ne toglie).
     senzaVite(dove, indietro): al posto del gioco, il riquadro delle vite finite (studiare o guardare un video);
     quando le vite tornano, si torna da sola alla schermata di prima. */
  function vita(gioco, gratis) { const V = window.CortexVite; if (!V || gratis) return true; return V.usa(gioco); }
  function senzaVite(dove, indietro) {
    if (typeof dove.__senzaVite === 'function') dove.__senzaVite();
    dove.innerHTML = '<div class="gi-senzavite"><div data-vite></div><div class="gi-azioni"><button type="button" class="gi-sec" data-gv-indietro>Indietro</button></div></div>';
    const via = () => { window.removeEventListener('cortex:vite', ascolta); dove.__senzaVite = null; };
    const ascolta = () => { if (!dove.querySelector('.gi-senzavite')) return via(); const V = window.CortexVite; if (V && V.puoGiocare()) { via(); indietro(); } };
    dove.__senzaVite = via;
    window.addEventListener('cortex:vite', ascolta);
    dove.querySelector('[data-gv-indietro]').addEventListener('click', () => { via(); indietro(); });
    if (window.CortexVite) window.CortexVite.disegna();
  }

  /* ---------- lo schermo intero (schermo.js, in testa a questo file) ----------
     Il gioco sta in un riquadro (gi-schermo) con una barra sopra: nella barra il pulsante «Schermo intero» e, a schermo intero, il nome del gioco.
     Se il gioco dice qual e' il suo tutorial (data-guida="nome"), nella barra c'e' anche «Come si gioca»: lo apre profilo.js (data-cx-video),
     e la prima volta parte da solo (data-cx-video-auto).
     E' il riquadro intero che va a schermo intero; giochi.js arriva con defer, quindi la pagina e' gia' letta e i giochi si montano dopo. */
  function schermoIntero() {
    const S = window.CortexSchermo; if (!S) return;
    document.querySelectorAll('.gi-gioco').forEach(g => {
      if (!g.parentNode || g.parentNode.classList.contains('gi-schermo')) return;
      const box = document.createElement('div'); box.className = 'gi-schermo';
      const barra = document.createElement('div'); barra.className = 'gi-barra';
      const h1 = document.querySelector('main h1');
      const guida = g.getAttribute('data-guida');
      barra.innerHTML = '<span class="gi-barra-nome">' + esc(h1 ? h1.textContent.trim() : '') + '</span>' +
        (guida ? '<button type="button" class="gi-sec gi-tutorial" data-cx-video="' + esc(guida) + '" data-cx-video-auto><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" fill="currentColor"/></svg>Come si gioca<span class="gi-tutorial-s"> · 15 s</span></button>' : '');
      g.parentNode.insertBefore(box, g); box.appendChild(barra); box.appendChild(g);
      S.iscrivi(box, { tasto: true });
      barra.appendChild(S.bottone(box, 'gi-sec'));
    });
  }
  schermoIntero();
  // porta un elemento sotto gli occhi: a schermo intero scorre il riquadro del gioco, altrimenti la pagina
  function scorri(el, margine) {
    try {
      const r = el.getBoundingClientRect(), box = el.closest('.cx-pieno');
      if (box) { const b = box.getBoundingClientRect(); box.scrollTop = Math.max(0, box.scrollTop + r.top - b.top - (margine || 0)); }
      else window.scrollTo(0, Math.max(0, window.scrollY + r.top - (margine || 0)));
    } catch (e) {}
  }

  window.CortexGiochi = { BASE, anteprima, esc, fmt, oggi, casuale, semeDa, semeNuovo, mescola, leggi, scrivi, diOggi, alProfilo, nomeGiocatore, avatar,
    conCatalogo, corsi, studiati, chiaveDi, progressiDi, leggiCorso, analizza, unaDomanda, domande, chiedi, condividi, DI_RISERVA, vita, senzaVite, scorri };
})();
