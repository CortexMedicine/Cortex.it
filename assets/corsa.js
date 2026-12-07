/* Cortex · schermo.js — i giochi a schermo intero (Corsa in corsia, Mitosi, La torre della sessione, Sopravvivi al primo anno).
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
/* Cortex · Corsa in corsia
   Il minigioco del sito: il tuo avatar corre lungo i sei anni di Medicina saltando libri e carrelli e schivando virus e notifiche.
   Un solo file, nessuna libreria. Tutto e' disegnato in pixel: gli ostacoli nascono da piccoli SVG a bordi netti passati su una tela,
   gli sfondi sono colorati un rettangolo alla volta. Il percorso dipende solo dal "seme" della corsa e dalla distanza, mai dal tempo
   o dallo schermo: per questo due persone con lo stesso seme trovano gli stessi ostacoli (sfide e corsa del giorno). */
(function () {
  'use strict';
  const K = '#0B0820';
  // attrezzi per disegnare gli ostacoli: r = rettangolo con il contorno (occupa esattamente x..x+w, y..y+h), q = rettangolo pieno,
  // o = cerchio con il contorno, p = forma con il contorno, l = tratto
  const r = (x, y, w, h, f, rx) => `<rect x="${x + .5}" y="${y + .5}" width="${w - 1}" height="${h - 1}"${rx ? ` rx="${rx}"` : ''} fill="${f}" stroke="${K}"/>`;
  const q = (x, y, w, h, f, op) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${op ? ` opacity="${op}"` : ''}/>`;
  const o = (cx, cy, rr, f) => `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="${f}" stroke="${K}"/>`;
  const p = (d, f) => `<path d="${d}" fill="${f}" stroke="${K}" stroke-linejoin="round"/>`;
  const l = (d, col, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w || 1}"/>`;
  // la targhetta dei bonus: 22 x 22, bordo del colore del bonus e un riflesso in alto (cosi' si capisce che e' una cosa da prendere)
  const targa = col => `<rect x="1" y="1" width="20" height="20" rx="5" fill="#0B1230" stroke="${col}" stroke-width="2"/><rect x="4" y="3" width="8" height="1" fill="#fff" opacity=".35"/>`;
  const LIBRI = ['#E2424F', '#4F7DF5', '#27C99A', '#F4BC3E', '#8E61F2', '#F5538F'];

  // w, h in pixel di gioco · virus: 1 = lo fermano mascherina e vaccino · bonus: 1 = potenziamento · d(n) = il disegno (n cambia la variante)
  const ARTE = {
    libri: { w: 28, h: 32, d: n => { let s = ''; const larg = [24, 26, 22, 20], dx = [2, 0, 4, 1]; for (let i = 0; i < 4; i++) { const y = 24 - i * 8; s += r(dx[i], y, larg[i], 8, LIBRI[(n + i * 2) % 6]) + q(dx[i] + 3, y + 2, 2, 4, '#fff', .7) + q(dx[i] + larg[i] - 7, y + 3, 4, 2, '#fff', .45); } return s; } },
    zaino: { w: 24, h: 28, d: n => l('M8 4Q12 -2 16 4', K, 3) + l('M8 4Q12 -2 16 4', '#9AA6C4', 1) + r(2, 3, 20, 25, ['#5B8CFF', '#F5538F', '#27C99A', '#F4BC3E'][n % 4], 6) + r(5, 14, 14, 10, '#232B55', 3) + q(8, 8, 8, 2, '#fff', .6) + q(11, 17, 2, 3, '#FFD86B') },
    aeroplanino: { w: 26, h: 13, d: () => p('M.5 6.5L25.5 .5L16.5 12.5L12.5 8.5Z', '#EEF3FF') + l('M12.5 8.5L25.5 .5', '#9AA6C4') + q(4, 6, 6, 1, '#C9D2E8') },
    beuta: { w: 20, h: 28, d: n => p('M7.5 .5H12.5V9.5L19.5 24.5Q19.5 27.5 16.5 27.5H3.5Q.5 27.5 .5 24.5L7.5 9.5Z', '#DCEBFF') + `<path d="M4.6 17H15.4L18.6 24.4Q18.6 26.6 16.4 26.6H3.6Q1.4 26.6 1.4 24.4Z" fill="${['#3DF5A6', '#FF4D9D', '#45E6FF', '#FFC94D'][n % 4]}"/>` + q(6, 0, 8, 2, '#9AA6C4') + q(8, 20, 2, 2, '#fff', .8) + q(12, 23, 1, 1, '#fff', .8) + q(9, 11, 1, 4, '#fff', .6) },
    microscopio: { w: 24, h: 32, d: () => r(1, 28, 22, 4, '#3A4360') + p('M5.5 28.5V10.5Q5.5 4.5 11.5 4.5H13.5V8.5H11.5Q9.5 8.5 9.5 10.5V28.5Z', '#7C88A8') + p('M12.5 2.5L17.5 .5L21.5 12.5L16.5 14.5Z', '#C9D2E8') + r(9, 19, 13, 3, '#5B6580') + q(16, 14, 3, 3, '#45E6FF') + q(15, 3, 2, 2, '#fff', .7) },
    molecola: { w: 26, h: 18, d: () => l('M7 13L13 7M19 13L13 7', K, 4) + l('M7 13L13 7M19 13L13 7', '#C9D2E8', 2) + o(13, 7, 5.5, '#E2424F') + o(5.5, 13.5, 3.5, '#EEF3FF') + o(20.5, 13.5, 3.5, '#EEF3FF') + q(11, 4, 2, 2, '#fff', .7) },
    virus: { w: 22, h: 22, virus: 1, d: n => { const c = ['#B06BFF', '#3DF5A6', '#FF8A2E'][n % 3]; return [[0, 10], [19, 10], [10, 0], [10, 19], [3, 3], [16, 3], [3, 16], [16, 16]].map(a => r(a[0], a[1], 3, 3, c)).join('') + l('M3 11H19M11 3V19M5.5 5.5L16.5 16.5M16.5 5.5L5.5 16.5', K, 2) + o(11, 11, 7, c) + q(8, 9, 2, 3, K) + q(13, 9, 2, 3, K) + l('M7 7L10 8.5M15 7L12 8.5', K) + q(9, 14, 4, 1, K) + q(7, 6, 2, 1, '#fff', .6); } },
    batterio: { w: 30, h: 16, virus: 1, d: () => l('M4 6Q0 5 1 2M4 11Q1 12 0 15', '#1FB57F', 1) + r(4, 2, 26, 12, '#3DF5A6', 6) + q(8, 4, 4, 1, '#fff', .7) + q(19, 6, 2, 3, K) + q(24, 6, 2, 3, K) + q(20, 11, 5, 1, K) + q(10, 9, 2, 2, '#1FB57F') + q(14, 6, 2, 2, '#1FB57F') },
    carrello: { w: 34, h: 30, d: () => r(6, 0, 5, 3, '#FF8A2E') + r(13, 0, 4, 3, '#45E6FF') + r(21, 0, 6, 3, '#EEF3FF') + r(1, 2, 32, 4, '#9AA6C4') + r(3, 6, 28, 18, '#E9EEF8') + q(4, 14, 26, 1, '#9AA6C4') + q(8, 9, 5, 2, '#7C88A8') + q(8, 18, 5, 2, '#7C88A8') + q(23, 8, 2, 6, '#E2424F') + q(21, 10, 6, 2, '#E2424F') + q(6, 24, 2, 3, '#5B6580') + q(26, 24, 2, 3, '#5B6580') + o(7, 27, 2.5, '#3A4360') + o(27, 27, 2.5, '#3A4360') },
    cartello: { w: 18, h: 26, d: () => p('M5.5 .5H12.5L17.5 25.5H.5Z', '#FFC94D') + q(8, 6, 2, 9, K) + q(8, 17, 2, 2, K) + q(3, 22, 12, 1, '#C28A14') },
    siringa: { w: 30, h: 10, d: () => l('M0 5H7', '#C9D2E8', 1) + r(7, 2, 16, 6, '#EEF3FF') + q(8, 3, 9, 4, '#FF4D9D') + q(12, 2, 1, 2, '#7C88A8') + q(16, 2, 1, 2, '#7C88A8') + r(23, 4, 4, 2, '#9AA6C4') + r(26, 1, 3, 8, '#9AA6C4') },
    bombola: { w: 14, h: 34, d: () => r(4, 0, 6, 5, '#9AA6C4') + r(1, 4, 12, 30, '#27C99A', 5) + q(2, 12, 10, 5, '#EEF3FF') + q(3, 7, 2, 4, '#fff', .5) + q(6, 13, 2, 3, '#27C99A') },
    barella: { w: 44, h: 20, d: () => l('M8 10L16 17M36 10L28 17M8 17H36', K, 4) + l('M8 10L16 17M36 10L28 17M8 17H36', '#7C88A8', 2) + r(0, 4, 44, 6, '#E9EEF8', 2) + r(1, 1, 12, 5, '#9FD0FF', 2) + q(14, 6, 28, 2, '#5B8CFF') + o(8, 17, 2.5, '#3A4360') + o(36, 17, 2.5, '#3A4360') },
    bisturi: { w: 26, h: 8, d: () => r(10, 2, 16, 4, '#9AA6C4') + p('M.5 4.5L10.5 1.5V6.5Z', '#EEF3FF') + q(14, 3, 8, 1, '#5B6580') },
    // la placca aterosclerotica: un cuore giallo di grasso sotto il cappuccio fibroso chiaro, con le fessure del colesterolo
    placca: { w: 36, h: 16, d: () => p('M.5 15.5Q3 5 11 7Q17 0 25 5Q33 4 35.5 15.5Z', '#F6D9DC') + p('M4.5 15.5Q6 9 12 10Q17 5 24 8.5Q30 8 31.5 15.5Z', '#F4BC3E') + `<g fill="#FFE39A"><circle cx="11" cy="13" r="1.6"/><circle cx="21" cy="11" r="1.8"/><circle cx="26" cy="13.5" r="1.3"/><circle cx="16" cy="13.5" r="1"/></g>` + l('M14 12L17 10M23 14L26 11.5', '#FFF6D6', 1) + q(13, 5, 4, 1, '#fff', .8) + q(24, 5, 3, 1, '#fff', .6) },
    // il globulo rosso: un disco con il centro piu' chiaro (il pallore centrale della biconcavita') e il bordo in rilievo
    globulo: { w: 24, h: 24, d: () => o(12, 12, 11, '#D93445') + `<circle cx="12" cy="12" r="8.5" fill="#E8505F"/><circle cx="12.5" cy="12.5" r="5" fill="#F58A93"/><circle cx="13" cy="13" r="3" fill="#F9A9B0"/>` + q(5, 6, 2, 4, '#fff', .55) + q(7, 4, 4, 2, '#fff', .55) + q(16, 19, 4, 1, '#A8232E') + q(19, 16, 1, 3, '#A8232E') },
    // il globulo bianco (un neutrofilo): contorno a gobbe, nucleo viola a tre lobi uniti, granuli
    bianco: { w: 22, h: 22, d: () => p('M5.5 4.5Q8 1.5 11.5 3.5Q14 .5 17.5 3.5Q21.5 5.5 19.5 9.5Q21.5 13 19.5 16.5Q18 21 13.5 19.5Q10 21.5 7.5 19.5Q2.5 20 2.5 15.5Q.5 12 2.5 9.5Q1.5 5.5 5.5 4.5Z', '#EEE8FF') + `<g fill="#7A4FD6"><circle cx="7.5" cy="9" r="2.6"/><circle cx="12" cy="12.5" r="2.6"/><circle cx="15.5" cy="8" r="2.4"/><rect x="8" y="9.5" width="4" height="2"/><rect x="12.5" y="8.5" width="2" height="3"/></g>` + q(5, 15, 1, 1, '#FF8AC0') + q(9, 17, 1, 1, '#FF8AC0') + q(16, 14, 1, 1, '#FF8AC0') + q(17, 17, 1, 1, '#FF8AC0') + q(4, 12, 1, 1, '#FF8AC0') + q(6, 5, 2, 1, '#fff', .8) },
    notifica: { w: 24, h: 18, d: () => p('M3.5 .5H20.5Q23.5 .5 23.5 3.5V10.5Q23.5 13.5 20.5 13.5H11.5L6.5 17.5V13.5H3.5Q.5 13.5 .5 10.5V3.5Q.5 .5 3.5 .5Z', '#FF4D9D') + q(11, 3, 2, 5, '#fff') + q(11, 9, 2, 2, '#fff') },
    libretto: { w: 18, h: 14, d: () => r(0, 0, 18, 14, '#2A4FBF', 2) + q(3, 3, 12, 3, '#EEF3FF') + q(3, 8, 8, 1, '#9FB6FF') + q(3, 10, 6, 1, '#9FB6FF') },
    scrivania: { w: 44, h: 24, d: () => r(0, 0, 44, 6, '#8A5A2B') + r(3, 6, 38, 12, '#6B4420') + q(8, 9, 10, 6, '#55351A') + q(26, 9, 10, 6, '#55351A') + o(8, 21, 2.5, '#3A4360') + o(36, 21, 2.5, '#3A4360') },
    // i potenziamenti stanno in una targhetta di 22 x 22 del loro colore, per distinguerli a colpo d'occhio dagli ostacoli.
    // colore: la targhetta, l'alone intorno e la riga in alto quando e' attivo
    // il caffe': la tazzina fumante sul piattino
    caffe: { w: 22, h: 22, bonus: 1, colore: '#FFC94D', d: () => targa('#FFC94D') + l('M8 8Q6.5 6.5 8 5Q9.5 3.5 8 2.5M12 8Q10.5 6.5 12 5Q13.5 3.5 12 2.5', '#C9D2E8') + l('M14.5 11.5H17.5V14.5H14.5', K, 3) + l('M14.5 11.5H17.5V14.5H14.5', '#EEF3FF', 1) + r(4, 9, 11, 8, '#EEF3FF', 2) + q(5, 10, 9, 2, '#6B4420') + q(6, 13, 2, 2, '#fff', .8) + r(3, 16, 15, 3, '#C9D2E8', 1) },
    // il camice di piombo: un camice visto davanti, con il collo a V, i bottoni e le tasche
    camice: { w: 22, h: 22, bonus: 1, colore: '#45E6FF', d: () => targa('#45E6FF') + p('M7.5 3.5L9.5 4.5L11 6.5L12.5 4.5L14.5 3.5L18.5 6.5L16.5 9.5V18.5H5.5V9.5L3.5 6.5Z', '#EEF3FF') + p('M9.5 4.5L11 9.5L12.5 4.5', '#1FB5A8') + q(11, 10, 1, 8, '#9AA6C4') + q(7, 13, 3, 1, '#9AA6C4') + q(13, 13, 3, 1, '#9AA6C4') + q(14, 9, 2, 2, '#5B8CFF') + q(6, 8, 1, 9, '#C9D2E8') },
    // la mascherina chirurgica: le pieghe e gli elastici dietro le orecchie
    mascherina: { w: 22, h: 22, bonus: 1, colore: '#3DF5A6', d: () => targa('#3DF5A6') + l('M5 8.5Q2 11 5 14.5M17 8.5Q20 11 17 14.5', '#EEF3FF') + p('M5.5 7.5Q11 5.5 16.5 7.5V14.5Q11 17.5 5.5 14.5Z', '#9FD0FF') + q(6, 9, 10, 1, '#5B8CFF') + q(6, 11, 10, 1, '#5B8CFF') + q(6, 13, 10, 1, '#5B8CFF') + q(8, 7, 5, 1, '#fff', .7) },
    // il vaccino: una siringa piccola in diagonale, con una goccia sull'ago
    vaccino: { w: 22, h: 22, bonus: 1, colore: '#FF4D9D', d: () => targa('#FF4D9D') + `<g transform="rotate(-45 11 11)">${r(6, 9, 9, 5, '#EEF3FF') + q(7, 10, 5, 3, '#FF4D9D') + q(4, 10, 2, 3, '#9AA6C4') + r(2, 8, 3, 7, '#9AA6C4') + q(15, 11, 5, 1, '#C9D2E8') + q(9, 9, 1, 2, '#7C88A8') + q(12, 9, 1, 2, '#7C88A8')}</g>` + q(17, 3, 2, 2, '#FF8AC0') }
  };
  const immagine = sorgente => new Promise((si, no) => { const im = new Image(); im.onload = () => si(im); im.onerror = () => no(new Error('corsa')); im.src = sorgente; });
  // dalla sagoma un contorno scuro di un pixel tutto intorno: la tela e' due pixel piu' larga e piu' alta del disegno
  function contorna(im, w, h) {
    const t = document.createElement('canvas'); t.width = w + 2; t.height = h + 2;
    const x = t.getContext('2d'), s = document.createElement('canvas'); s.width = w; s.height = h;
    const y = s.getContext('2d'); y.drawImage(im, 0, 0, w, h); y.globalCompositeOperation = 'source-in'; y.fillStyle = K; y.fillRect(0, 0, w, h);
    x.drawImage(s, 0, 1); x.drawImage(s, 2, 1); x.drawImage(s, 1, 0); x.drawImage(s, 1, 2); x.drawImage(im, 1, 1, w, h);
    return t;
  }
  const VARIANTI = { libri: 4, zaino: 4, beuta: 4, virus: 3 };
  // tutte le figurine pronte: sprite[nome][variante] = tela
  function preparaArte() {
    const sprite = {}, attese = [];
    Object.keys(ARTE).forEach(nome => {
      const a = ARTE[nome]; sprite[nome] = [];
      for (let n = 0; n < (VARIANTI[nome] || 1); n++) {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${a.w}" height="${a.h}" viewBox="0 0 ${a.w} ${a.h}" shape-rendering="crispEdges">${a.d(n)}</svg>`;
        attese.push(immagine('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)).then(im => { sprite[nome][n] = contorna(im, a.w, a.h); }));
      }
    });
    return Promise.all(attese).then(() => sprite);
  }

  /* ---------- gli ambienti: uno per anno di corso ---------- */
  const R = (x, c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  const disco = (x, c, cx, cy, rg) => { x.fillStyle = c; for (let dy = -rg; dy <= rg; dy++) { const m = Math.round(Math.sqrt(rg * rg - dy * dy)); x.fillRect(cx - m, cy + dy, m * 2, 1); } };
  function casuale(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // terra e aria = gli ostacoli propri dell'ambiente · pav = pavimento [colore, bordo, segni] · fondo = il muro lontano, largo 320
  const AMBIENTI = [
    { id: 'biblioteca', nome: 'Biblioteca', terra: ['libri', 'libri', 'zaino'], aria: ['aeroplanino'], pav: ['#3A2A1E', '#6B4420', '#2B1D12'],
      fondo(x, w, h, rnd) {
        R(x, '#1B2148', 0, 0, w, h);
        const tinte = ['#5A2A36', '#2A3C78', '#1F5A4A', '#6B5320', '#463078', '#6B2C50'];
        for (let sx = 6; sx < w; sx += 104) {
          R(x, '#2B1D12', sx, 12, 92, h - 12);
          for (let sy = 18; sy < h - 22; sy += 30) {
            R(x, '#150E08', sx + 4, sy, 84, 25);
            for (let bx = sx + 6; bx < sx + 82;) { const bw = 4 + ((rnd() * 4) | 0), bh = 12 + ((rnd() * 11) | 0); if (rnd() > .12) R(x, tinte[(rnd() * 6) | 0], bx, sy + 25 - bh, bw, bh); bx += bw + 1; }
          }
        }
      } },
    { id: 'laboratorio', nome: 'Laboratorio', terra: ['beuta', 'microscopio', 'beuta'], aria: ['molecola'], pav: ['#1C3A44', '#3E7482', '#12303A'],
      fondo(x, w, h, rnd) {
        R(x, '#12303A', 0, 0, w, h);
        for (let a = 0; a < w; a += 20) R(x, '#16393F', a, 0, 1, h);
        for (let b = 0; b < h; b += 20) R(x, '#16393F', 0, b, w, 1);
        // la tavola periodica appesa e una mensola di flaconi
        R(x, '#0C2028', 22, 20, 100, 52); for (let i = 0; i < 18; i++) for (let j = 0; j < 7; j++) if (rnd() > .28 && !(j < 3 && i > 1 && i < 12)) R(x, ['#2E6E7E', '#3C8C6A', '#8A6A2E', '#7A3E6E'][(i + j) % 4], 26 + i * 5.2 | 0, 24 + j * 6.4 | 0, 4, 5);
        R(x, '#0C2028', 170, 44, 120, 4); for (let i = 0; i < 9; i++) { const bh = 10 + ((rnd() * 12) | 0); R(x, ['#2E7E6E', '#7E2E5E', '#2E5E8E', '#8E7A2E'][i % 4], 176 + i * 12, 44 - bh, 8, bh); R(x, '#0C2028', 178 + i * 12, 44 - bh - 3, 4, 3); }
        R(x, '#0C2028', 0, h - 40, w, 40); R(x, '#2B5563', 0, h - 40, w, 3);
        for (let i = 0; i < 6; i++) R(x, '#16393F', 14 + i * 54, h - 30, 40, 22);
      } },
    { id: 'vetrino', nome: 'Al microscopio', terra: ['virus', 'batterio', 'batterio'], aria: ['virus'], pav: ['#3A1C4E', '#7A3E96', '#2A1438'],
      fondo(x, w, h, rnd) {
        R(x, '#2A1438', 0, 0, w, h);
        for (let i = 0; i < 16; i++) { const cx = (rnd() * w) | 0, cy = (rnd() * (h - 20)) | 0, rg = 10 + ((rnd() * 14) | 0); disco(x, '#3E1F52', cx, cy, rg); disco(x, '#4A2560', cx, cy, rg - 3); disco(x, '#5E2E86', cx + ((rnd() * 6) | 0) - 3, cy + ((rnd() * 6) | 0) - 3, Math.max(3, rg / 3 | 0)); }
      } },
    { id: 'reparto', nome: 'Reparto', terra: ['carrello', 'cartello', 'cartello'], aria: ['siringa'], pav: ['#26375C', '#5A76B0', '#1B2A48'],
      fondo(x, w, h) {
        R(x, '#24365A', 0, 0, w, h); R(x, '#1B2A48', 0, h - 46, w, 46); R(x, '#4A6090', 0, h - 48, w, 3);
        for (let a = 20; a < w; a += 60) R(x, '#FFF6C9', a, 4, 24, 3);
        for (let dx = 30; dx < w; dx += 160) {
          R(x, '#16233E', dx - 2, 38, 54, h - 38); R(x, '#31508A', dx, 40, 50, h - 40); R(x, '#9FD0FF', dx + 14, 50, 22, 26); R(x, '#C9D2E8', dx + 40, 108, 5, 3);
          R(x, '#16233E', dx + 62, 60, 26, 12); R(x, '#3DF5A6', dx + 66, 64, 18, 4);
        }
        disco(x, '#EEF3FF', 250, 30, 10); disco(x, '#24365A', 250, 30, 8); R(x, '#EEF3FF', 250, 24, 1, 7); R(x, '#EEF3FF', 250, 30, 5, 1);
      } },
    { id: 'sala', nome: 'Sala operatoria', terra: ['bombola', 'barella', 'bombola'], aria: ['bisturi'], pav: ['#14484D', '#3E9A9E', '#0F3A3E'],
      fondo(x, w, h) {
        R(x, '#0F3A3E', 0, 0, w, h);
        for (let a = 0; a < w; a += 16) R(x, '#14484D', a, 0, 1, h);
        for (let b = 0; b < h; b += 16) R(x, '#14484D', 0, b, w, 1);
        for (const cx of [90, 250]) { R(x, '#0A2A2E', cx - 2, 0, 4, 16); disco(x, '#0A2A2E', cx, 30, 22); disco(x, '#C9F2F0', cx, 30, 18); for (const d of [[-8, -6], [8, -6], [0, 6], [-9, 6], [9, 6]]) disco(x, '#FFFFFF', cx + d[0], 30 + d[1], 3); }
        R(x, '#061E22', 150, 64, 46, 30); R(x, '#0A2A2E', 152, 66, 42, 26);
        const ecg = [0, 0, 0, -1, 0, 0, -8, 8, -2, 0, 0, -2, -3, -2, 0, 0, 0, -1, 0, 0, -8, 8, -2, 0, 0, -2, -3, -2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        for (let i = 0; i < 40; i++) R(x, '#3DF5A6', 153 + i, 80 + ecg[i], 1, 2);
      } },
    { id: 'vaso', nome: 'Dentro un vaso', terra: ['placca', 'globulo', 'globulo'], aria: ['bianco'], pav: ['#8A1C2C', '#E2596A', '#651020'],
      fondo(x, w, h, rnd) {
        R(x, '#4A0D18', 0, 0, w, h);
        for (let i = 0; i < 22; i++) { const cx = (rnd() * w) | 0, cy = 24 + ((rnd() * (h - 50)) | 0), rg = 6 + ((rnd() * 7) | 0); disco(x, '#651020', cx, cy, rg); disco(x, '#571020', cx, cy, rg / 2 | 0); }
        for (let a = 0; a < w; a += 2) { const k = Math.round(10 + 5 * Math.sin(a / 320 * Math.PI * 4) + 2 * Math.sin(a / 320 * Math.PI * 10)); R(x, '#8A1C2C', a, 0, 2, k); R(x, '#B02C40', a, k, 2, 2); }
      } }
  ];
  function preparaFondi(alt) {
    const out = {};
    AMBIENTI.forEach((a, i) => { const t = document.createElement('canvas'); t.width = 320; t.height = alt; a.fondo(t.getContext('2d'), 320, alt, casuale(77 + i * 13)); out[a.id] = t; });
    return out;
  }

  /* ---------- nemici nuovi della corsa e cose che lanciano i boss ---------- */
  Object.assign(ARTE, {
    // alti: si superano solo con il salto pieno
    scala: { w: 18, h: 46, d: () => l('M5 2L2 45M13 2L16 45', K, 5) + l('M5 2L2 45M13 2L16 45', '#C98A45', 3) + q(5, 10, 8, 2, '#8A5A2B') + q(4, 20, 10, 2, '#8A5A2B') + q(4, 30, 10, 2, '#8A5A2B') + q(3, 39, 12, 2, '#8A5A2B') + r(3, 0, 12, 4, '#8A5A2B', 1) },
    buretta: { w: 16, h: 46, d: () => r(0, 42, 16, 4, '#3A4360', 1) + q(4, 2, 2, 40, '#9AA6C4') + r(3, 11, 11, 3, '#5B6580') + r(3, 27, 11, 3, '#5B6580') + r(10, 3, 5, 31, '#DCEBFF', 1) + q(11, 13, 3, 20, '#FF4D9D') + q(12, 34, 1, 5, '#9AA6C4') + q(11, 6, 2, 1, '#7C88A8') + q(11, 9, 2, 1, '#7C88A8') },
    flebo: { w: 16, h: 48, d: () => r(1, 44, 14, 4, '#5B6580', 1) + q(8, 3, 2, 41, '#9AA6C4') + q(2, 2, 12, 2, '#9AA6C4') + q(2, 4, 2, 3, '#9AA6C4') + r(0, 7, 8, 14, '#DCEBFF', 2) + q(1, 13, 6, 7, '#45E6FF') + q(2, 9, 2, 3, '#fff', .7) + l('M4.5 21V31Q4.5 34 8 34', '#C9D2E8') },
    // l'anticorpo: la Y delle due catene pesanti (gialle) con le catene leggere all'esterno delle braccia (azzurre) e le punte che legano l'antigene
    anticorpo: { w: 22, h: 44, d: () => r(7, 20, 4, 24, '#F4BC3E', 1) + r(11, 20, 4, 24, '#E0A93A', 1) + p('M8.5 22.5L3.5 9.5L7.5 7.5L12.5 18.5Z', '#F4BC3E') + p('M13.5 22.5L18.5 9.5L14.5 7.5L9.5 18.5Z', '#E0A93A') + p('M3.5 9.5L.5 2.5L3.5 1.5L6.5 8.5Z', '#9FD0FF') + p('M18.5 9.5L21.5 2.5L18.5 1.5L15.5 8.5Z', '#9FD0FF') + p('M6.5 14.5L2.5 6.5', '#9FD0FF') + q(1, 0, 3, 2, '#FF4D9D') + q(18, 0, 3, 2, '#FF4D9D') + q(9, 30, 1, 10, '#fff', .45) + q(12, 25, 2, 1, '#2B3352') },
    // arrivano di corsa
    carrellolibri: { w: 32, h: 30, d: () => r(1, 1, 30, 23, '#6B4420', 1) + q(3, 3, 26, 8, '#150E08') + q(3, 13, 26, 8, '#150E08') + [0, 1, 2, 3, 4, 5].map(i => q(4 + i * 4, 4 + (i % 2), 3, 7 - (i % 2), LIBRI[i]) + q(5 + i * 4, 14 + ((i + 1) % 2), 3, 7 - ((i + 1) % 2), LIBRI[(i + 3) % 6])).join('') + q(8, 24, 2, 3, '#5B6580') + q(22, 24, 2, 3, '#5B6580') + o(9, 27, 2.5, '#3A4360') + o(23, 27, 2.5, '#3A4360') },
    sgabello: { w: 22, h: 24, d: () => r(1, 0, 20, 6, '#27C99A', 3) + q(4, 1, 8, 1, '#fff', .5) + q(10, 6, 2, 9, '#9AA6C4') + l('M3 20L11 15L19 20', K, 4) + l('M3 20L11 15L19 20', '#7C88A8', 2) + o(3, 21, 2.5, '#3A4360') + o(11, 21, 2.5, '#3A4360') + o(19, 21, 2.5, '#3A4360') },
    sedia: { w: 26, h: 28, d: () => q(1, 0, 5, 2, '#9AA6C4') + r(4, 0, 4, 15, '#5B8CFF', 1) + r(6, 11, 15, 4, '#5B8CFF', 1) + l('M20 14L24 23', K, 4) + l('M20 14L24 23', '#9AA6C4', 2) + o(11, 18, 9, '#3A4360') + `<circle cx="11" cy="18" r="5" fill="#1B2238"/>` + q(10, 17, 2, 2, '#C9D2E8') + o(23, 25, 2.5, '#3A4360') },
    // rimbalzano
    pallina: { w: 12, h: 12, d: n => n % 3 === 0 ? o(6, 6, 5.5, '#EEF3FF') + l('M3 5L6 7L9 4M4 9L7 8', '#9AA6C4') : n % 3 === 1 ? o(6, 6, 5.5, '#FFD86B') + q(4, 4, 1, 2, K) + q(7, 4, 1, 2, K) + q(4, 8, 4, 1, K) : o(6, 6, 5.5, '#FF8A2E') + l('M2 6H10M6 2V10', '#C2560F') },
    // ondeggiano
    moscerino: { w: 16, h: 12, d: () => p('M5.5 6.5L2.5 .5L8.5 3.5Z', '#DCEBFF') + p('M8.5 3.5L13.5 .5L11.5 6.5Z', '#C9D2E8') + o(8, 8, 3.5, '#2B3352') + q(4, 7, 2, 2, '#E2424F') + q(11, 9, 3, 1, '#2B3352') },
    // lunghi e bassi: sotto ci si resta abbassati per un po'
    neon: { w: 84, h: 12, d: () => q(9, 0, 1, 6, '#9AA6C4') + q(74, 0, 1, 8, '#9AA6C4') + r(2, 5, 80, 7, '#FFF6C9', 3) + q(3, 7, 4, 3, '#9AA6C4') + q(77, 7, 4, 3, '#9AA6C4') + q(24, 7, 16, 2, '#fff') + q(52, 9, 12, 1, '#E8D98A') },
    // nel vetrino: la doppia elica del DNA (due filamenti e le basi appaiate in mezzo)
    filamento: { w: 84, h: 12, d: () => { let s = ''; const B = ['#FFD86B', '#3DF5A6', '#FF4D9D', '#9FD0FF']; for (let x = 4, i = 0; x < 82; x += 4, i++) { const a = Math.abs(Math.sin((x - 2) / 80 * Math.PI * 4)); if (a > .25) s += q(x, Math.round(6 - a * 4) + 1, 2, Math.max(1, Math.round(a * 8) - 2), B[i % 4]); } return l('M2 2Q12 13 22 6T42 6T62 6T82 6', K, 4) + l('M2 10Q12 -1 22 6T42 6T62 6T82 6', K, 4) + s + l('M2 2Q12 13 22 6T42 6T62 6T82 6', '#45E6FF', 2) + l('M2 10Q12 -1 22 6T42 6T62 6T82 6', '#FF8AC0', 2); } },
    // nel vaso: una rete di fibrina con due globuli rossi impigliati (l'inizio di un trombo)
    fibrina: { w: 84, h: 12, d: () => l('M1 3L20 10L41 2L62 10L83 3M1 9L22 2L42 10L63 2L83 9M10 1L14 11M52 1L48 11M70 1L74 11', K, 3) + l('M1 3L20 10L41 2L62 10L83 3M1 9L22 2L42 10L63 2L83 9M10 1L14 11M52 1L48 11M70 1L74 11', '#F3DDB0', 1) + o(31, 6, 3.5, '#E2424F') + `<circle cx="31" cy="6" r="1.4" fill="#F58A93"/>` + o(57, 6, 3.5, '#E2424F') + `<circle cx="57" cy="6" r="1.4" fill="#F58A93"/>` },
    // decollano da terra e si fermano all'altezza della testa
    drone: { w: 24, h: 14, d: () => q(1, 2, 8, 1, '#C9D2E8') + q(15, 2, 8, 1, '#C9D2E8') + q(4, 3, 2, 3, '#7C88A8') + q(18, 3, 2, 3, '#7C88A8') + q(3, 5, 18, 2, '#7C88A8') + r(7, 4, 10, 8, '#2B3352', 3) + q(10, 7, 4, 3, '#45E6FF') + q(11, 8, 1, 1, '#fff') + q(8, 12, 1, 2, '#7C88A8') + q(15, 12, 1, 2, '#7C88A8') },
    bolla: { w: 18, h: 18, d: () => `<circle cx="9" cy="9" r="8" fill="#BFEFFF" opacity=".62" stroke="${K}"/>` + `<circle cx="9" cy="9" r="5.5" fill="none" stroke="#fff" stroke-width="1" opacity=".5"/>` + q(5, 4, 3, 2, '#fff') + q(4, 6, 1, 2, '#fff', .8) },
    // ti precedono e poi si fermano di colpo
    // il robot che porta i farmaci in corsia: corpo bianco con la croce, lo schermo con gli occhi, l'antenna e le ruote
    robot: { w: 28, h: 16, d: () => q(13, 0, 1, 3, '#9AA6C4') + q(12, 0, 3, 1, '#FF4D5E') + o(7, 14, 2, '#3A4360') + o(21, 14, 2, '#3A4360') + r(1, 3, 26, 10, '#E9EEF8', 4) + q(2, 10, 24, 2, '#C9D2E8') + r(14, 4, 11, 6, '#1B2238', 2) + q(17, 6, 2, 2, '#45E6FF') + q(21, 6, 2, 2, '#45E6FF') + q(6, 5, 2, 6, '#E2424F') + q(4, 7, 6, 2, '#E2424F') },
    // cadono dall'alto e restano dove sono caduti
    tomo: { w: 22, h: 12, d: n => r(0, 0, 22, 12, LIBRI[(n * 2 + 4) % 6], 1) + q(2, 8, 18, 2, '#EEF3FF') + q(2, 2, 2, 5, '#fff', .6) + q(8, 3, 9, 2, '#FFD86B') },
    scatola: { w: 20, h: 16, d: () => r(0, 1, 20, 15, '#EEF3FF', 2) + q(1, 2, 18, 3, '#C9D2E8') + q(8, 0, 4, 2, '#9AA6C4') + q(9, 7, 2, 7, '#E2424F') + q(6, 9, 8, 3, '#E2424F') },
    // piccoli e veloci, arrivano in fila
    topo: { w: 18, h: 10, d: () => l('M3 8Q0 7 0 3', K, 3) + l('M3 8Q0 7 0 3', '#F7B8C8', 1) + p('M2.5 9.5Q2.5 3.5 9.5 3.5Q15 3.5 17.5 8.5V9.5Z', '#EEF3FF') + o(12, 3, 2.2, '#F7B8C8') + q(14, 6, 1, 1, K) + q(16, 8, 2, 1, '#F26A75') + q(5, 9, 3, 1, '#C9D2E8') + q(11, 9, 3, 1, '#C9D2E8') },
    // larghe e basse: ci vuole il salto lungo
    pozza: { w: 60, h: 6, d: n => { const c = ['#8A5A2B', '#3DF5A6', '#5B8CFF', '#FFD86B'][n % 4], c2 = ['#B37A45', '#A8FFD9', '#9FD0FF', '#FFF0B5'][n % 4]; return p('M3.5 5.5Q-.5 2.5 8.5 2.5Q17 .5 28 1.5Q43 .5 52 2.5Q60.5 2.5 56.5 5.5Z', c) + q(8, 3, 12, 1, c2) + q(33, 2, 14, 1, c2) + q(22, 4, 7, 1, c2, .8) + q(44, 4, 6, 1, c2, .6) + q(6, 2, 2, 1, '#fff', .8) + q(30, 1, 2, 1, '#fff', .8); } },
    // ---- le cose che lanciano i boss ----
    modulo: { w: 16, h: 12, d: () => r(0, 0, 16, 12, '#EEF3FF', 1) + q(3, 3, 10, 1, '#9AA6C4') + q(3, 5, 8, 1, '#9AA6C4') + q(3, 7, 5, 1, '#9AA6C4') + q(10, 7, 4, 3, '#E2424F', .85) },
    timbro: { w: 16, h: 18, d: () => r(5, 0, 6, 9, '#8A5A2B', 2) + q(6, 2, 1, 5, '#C98A45') + r(1, 8, 14, 7, '#5B6580', 1) + q(2, 15, 12, 3, '#E2424F') },
    lattina: { w: 12, h: 16, d: n => { const c = ['#E2424F', '#4F7DF5', '#27C99A'][n % 3]; return r(0, 1, 12, 14, c, 3) + q(2, 0, 8, 2, '#C9D2E8') + q(2, 14, 8, 2, '#9AA6C4') + q(2, 6, 8, 4, '#fff', .75) + q(3, 3, 2, 2, '#fff', .5); } },
    osso: { w: 24, h: 10, d: () => r(4, 3, 16, 4, '#EEF3FF', 1) + o(3, 2.5, 2.5, '#EEF3FF') + o(3, 7.5, 2.5, '#EEF3FF') + o(21, 2.5, 2.5, '#EEF3FF') + o(21, 7.5, 2.5, '#EEF3FF') + q(6, 4, 12, 1, '#fff') },
    spora: { w: 14, h: 14, virus: 1, d: () => [[6, 0], [6, 12], [0, 6], [12, 6], [1, 1], [11, 1], [1, 11], [11, 11]].map(a => q(a[0], a[1], 2, 2, '#1FB57F')).join('') + o(7, 7, 5, '#3DF5A6') + q(5, 5, 1, 2, K) + q(8, 5, 1, 2, K) + q(5, 9, 4, 1, K) },
    cartella: { w: 18, h: 14, d: () => q(2, 0, 7, 3, '#C28A14') + r(0, 2, 18, 12, '#F4BC3E', 1) + r(4, 5, 10, 6, '#EEF3FF') + q(8, 6, 2, 4, '#E2424F') + q(7, 7, 4, 2, '#E2424F') },
    domanda: { w: 16, h: 16, d: () => p('M3.5 .5H12.5Q15.5 .5 15.5 3.5V9.5Q15.5 12.5 12.5 12.5H8.5L4.5 15.5V12.5H3.5Q.5 12.5 .5 9.5V3.5Q.5 .5 3.5 .5Z', '#B06BFF') + q(6, 2, 4, 2, '#fff') + q(9, 4, 2, 2, '#fff') + q(7, 6, 3, 1, '#fff') + q(7, 7, 2, 1, '#fff') + q(7, 9, 2, 2, '#fff') },
    muro: { w: 20, h: 46, d: () => [0, 1, 2, 3].map(i => r(i % 2, 34 - i * 11 + (i === 3 ? 1 : 0), 20 - (i % 2) * 2, 12 - (i === 3 ? 1 : 0), LIBRI[(i * 2 + 1) % 6], 1) + q(2 + (i % 2), 37 - i * 11, 2, 6, '#fff', .7) + q(8, 38 - i * 11, 8, 2, '#fff', .35)).join('') },
    letto: { w: 48, h: 40, d: () => q(41, 0, 2, 22, '#9AA6C4') + q(35, 0, 8, 2, '#9AA6C4') + r(33, 2, 7, 10, '#DCEBFF', 2) + q(34, 6, 5, 5, '#FF4D9D') + r(43, 8, 5, 20, '#9AA6C4', 1) + r(0, 13, 5, 15, '#9AA6C4', 1) + r(3, 19, 42, 8, '#E9EEF8', 2) + r(7, 15, 27, 8, '#5B8CFF', 3) + q(10, 17, 11, 1, '#9FD0FF') + r(34, 16, 8, 5, '#EEF3FF', 2) + q(6, 27, 2, 9, '#5B6580') + q(40, 27, 2, 9, '#5B6580') + q(8, 31, 32, 2, '#7C88A8') + o(7, 37, 2.5, '#3A4360') + o(41, 37, 2.5, '#3A4360') }
  });
  Object.assign(VARIANTI, { pallina: 3, lattina: 3, tomo: 3, pozza: 4 });
  // che cosa c'e' in piu' in ogni ambiente: alti = da salto pieno, corsa = arrivano veloci (o partono di scatto da fermi), rimb = rimbalzano, onda = ondeggiano, tuffo = planano a terra,
  // lungo = soffitto basso, sale = decollano da terra, scappa = ti precedono e poi si fermano, cade = cadono dall'alto, branco = piccoli in fila, pozza = il colore della pozza
  const IN_PIU = {
    biblioteca: { alti: ['scala'], corsa: ['carrellolibri'], rimb: ['pallina'], onda: ['aeroplanino'], tuffo: ['aeroplanino'], lungo: 'neon', sale: ['drone'], scappa: ['robot'], cade: ['tomo'], branco: 'topo', pozza: 0 },
    laboratorio: { alti: ['buretta'], corsa: ['sgabello'], rimb: ['pallina', 'molecola'], onda: ['moscerino'], tuffo: ['molecola'], lungo: 'neon', sale: ['bolla', 'drone'], scappa: ['robot'], cade: ['beuta'], branco: 'topo', pozza: 1 },
    vetrino: { alti: ['anticorpo'], corsa: ['batterio'], rimb: ['virus'], onda: ['batterio'], tuffo: ['virus'], lungo: 'filamento', sale: ['bolla'], scappa: ['globulo'], cade: ['virus'], branco: 'spora', pozza: 1 },
    reparto: { alti: ['flebo'], corsa: ['sedia'], rimb: ['pallina'], onda: ['moscerino'], tuffo: ['siringa'], lungo: 'neon', sale: ['drone'], scappa: ['robot'], cade: ['scatola'], branco: 'topo', pozza: 2 },
    sala: { alti: ['flebo'], corsa: ['barella', 'sgabello'], rimb: ['pallina'], onda: ['moscerino'], tuffo: ['bisturi'], lungo: 'neon', sale: ['drone'], scappa: ['robot'], cade: ['scatola'], branco: 'topo', pozza: 2 },
    vaso: { alti: ['anticorpo'], corsa: ['globulo'], rimb: ['bianco'], onda: ['bianco'], tuffo: ['bianco'], lungo: 'fibrina', sale: ['bolla'], scappa: ['globulo'], cade: ['globulo'], branco: 'spora', pozza: 3 }
  };
  AMBIENTI.forEach(a => Object.assign(a, IN_PIU[a.id]));
  // le combinazioni: [secondi dal primo, che cosa] · t = a terra, a = in aria, A = alto da salto pieno, L = soffitto lungo, P = pozza · da = da quanti metri compaiono
  const COMBO = [
    { da: 220, v: [[0, 't'], [.52, 'a']] },                      // salta e subito giu'
    { da: 220, v: [[0, 'a'], [.58, 't']] },                      // giu' e subito salta
    { da: 320, v: [[0, 't'], [.76, 't'], [1.52, 't']] },         // tre salti a ritmo
    { da: 420, v: [[0, 'a'], [.58, 't'], [1.12, 'a']] },         // giu', salta, giu'
    { da: 520, v: [[0, 't'], [.78, 'A']] },                      // un salto e poi il salto pieno
    { da: 600, v: [[0, 'a'], [.2, 'a'], [.4, 'a']] },            // tre di fila sopra la testa: si resta giu'
    { da: 700, v: [[0, 't'], [.54, 'L']] },                      // un salto e poi sotto il soffitto basso
    { da: 850, v: [[0, 'A'], [.82, 'a'], [1.42, 't']] },
    { da: 500, v: [[0, 'P'], [.66, 'a']] },                      // il salto lungo sulla pozza e poi giu'
    { da: 650, v: [[0, 'a'], [.62, 'P']] }                       // giu' e poi il salto lungo
  ];

  /* ---------- il protagonista: un medico che corre spingendo una barella ----------
     Ogni posa e' un disegno largo 64 e alto 52: il medico a sinistra, la barella con il paziente davanti a lui. I piedi e le ruote poggiano sul bordo basso. */
  const M = { pelle: '#F0C8A0', collo: '#D9AE88', capelli: '#4A2F1E', camice: '#EEF3FF', piega: '#C9D2E8', divisa: '#1FB5A8', divisa2: '#178F86', scarpa: '#F7F8FC', suola: '#7C88A8' };
  // la barella: maniglia, telaio, materasso, il paziente sotto il lenzuolo. giro = le ruote girano, su = di quanto si solleva il paziente (nei salti)
  const barellaM = (giro, su) =>
    q(23, 22, 2, 12, '#7C88A8') + r(20, 19, 7, 4, '#3A4360', 1) +
    l('M31 36L42 46M57 36L46 46', K, 4) + l('M31 36L42 46M57 36L46 46', '#9AA6C4', 2) + q(36, 42, 16, 2, '#7C88A8') +
    r(25, 32, 38, 4, '#9AA6C4') + r(26, 28, 37, 5, '#E9EEF8', 2) +
    r(27, 25 - su, 10, 4, '#9FD0FF', 2) +
    o(32, 22.5 - su, 3.5, M.pelle) + q(29, 19 - su, 6, 2, '#7A4A22') + q(34, 22 - su, 1, 1, K) +
    p(`M35.5 ${28.5 - su}Q36.5 ${22.5 - su} 43.5 ${23.5 - su}L55.5 ${24.5 - su}Q57 ${20.5 - su} 60.5 ${22.5 - su}Q62.5 ${24.5 - su} 61.5 ${28.5 - su}Z`, '#7FE3C4') +
    q(41, 25 - su, 11, 1, '#fff', .55) +
    o(31, 48.5, 3, '#3A4360') + o(57, 48.5, 3, '#3A4360') +
    (giro ? q(31, 47, 1, 3, '#C9D2E8') + q(57, 47, 1, 3, '#C9D2E8') : q(30, 48, 3, 1, '#C9D2E8') + q(56, 48, 3, 1, '#C9D2E8'));
  const gambaM = (d, col) => l(d, K, 6) + l(d, col, 4);
  const piedeM = (x, y) => r(x, y, 7, 4, M.scarpa, 1) + q(x + 1, y + 3, 5, 1, M.suola);
  // dal bacino in su: il camice lungo fino a meta' coscia, aperto davanti sulla divisa, con il lembo di dietro che si apre
  // nella corsa (lembo = di quanto l'orlo posteriore va indietro e in su), il fonendoscopio, il braccio teso verso la maniglia, la testa
  const bustoM = lembo => {
    const [dx, dy] = lembo;
    return p(`M9.5 17.5H17.5L19.5 29.5L18.5 37.5H${(8.5 - dx * .3).toFixed(1)}L${(6.5 - dx).toFixed(1)} ${(37.5 - dy).toFixed(1)}L${(7.5 - dx * .4).toFixed(1)} ${(33.5 - dy * .5).toFixed(1)}L8.5 27.5Z`, M.camice) +
      q(17, 19, 2, 9, M.divisa) + q(18, 19, 1, 9, M.divisa2) +                       // la divisa, dove il camice e' aperto
      q(9, 20, 2, 9, M.piega) + q(10, 29, 1, 7, M.piega) + q(14, 31, 4, 1, M.piega) + // pieghe e tasca
      q(12, 17, 5, 2, M.divisa) + l('M12.5 18.5Q12 24.5 15.5 25', '#2B3352') + q(15, 24, 2, 2, '#9AA6C4') +   // collo della divisa e fonendoscopio
      q(15, 27, 2, 3, '#5B8CFF') +                                                     // il cartellino
      q(12, 20, 9, 3, M.camice) + q(13, 23, 8, 1, M.piega) + q(19, 20, 1, 3, M.piega) +   // la manica: bianca sul camice, si vede per l'ombra sotto e per il polsino
      r(21, 19, 4, 5, M.pelle, 1) +
      q(13, 15, 4, 3, M.collo) + r(9, 5, 11, 11, M.pelle, 4) +
      p('M9.5 11.5V8.5Q9.5 4.5 14.5 4.5H16.5Q19.5 4.5 19.5 7.5H14.5Q13.5 7.5 13.5 9.5V11.5Z', M.capelli) +
      q(16, 9, 2, 2, K) + q(17, 13, 2, 1, '#B9705A');
  };
  const medico = {
    ferma: () => gambaM('M10 33V46', M.divisa2) + piedeM(7, 47) + gambaM('M14 33V46', M.divisa) + piedeM(11, 47) + bustoM([0, 0]) + barellaM(0, 0),
    c1: () => gambaM('M11 33L7 40L3 44', M.divisa2) + piedeM(0, 43) + gambaM('M13 33L18 41L20 46', M.divisa) + piedeM(18, 47) + bustoM([3, 2]) + barellaM(0, 0),
    c2: () => gambaM('M12 33L17 38L14 43', M.divisa2) + piedeM(12, 43) + gambaM('M13 33L13 41L12 46', M.divisa) + piedeM(10, 47) + `<g transform="translate(0 -1)">${bustoM([3.5, 3])}</g>` + barellaM(1, 0),
    c3: () => gambaM('M12 33L17 41L19 46', M.divisa2) + piedeM(17, 47) + gambaM('M13 33L8 40L4 44', M.divisa) + piedeM(1, 43) + bustoM([3, 2]) + barellaM(0, 0),
    c4: () => gambaM('M12 33L12 41L11 46', M.divisa2) + piedeM(9, 47) + gambaM('M13 33L18 38L15 43', M.divisa) + piedeM(13, 43) + `<g transform="translate(0 -1)">${bustoM([3.5, 3])}</g>` + barellaM(1, 0),
    salto: () => gambaM('M12 33L17 39L11 43', M.divisa2) + piedeM(7, 42) + gambaM('M13 33L19 37L15 42', M.divisa) + piedeM(13, 42) + bustoM([4.5, 6]) + barellaM(1, 2),
    // abbassato: accovacciato dietro la barella, la schiena curva e il camice che scende fino a terra
    giu: () => gambaM('M6 41L12 45L7 47', M.divisa2) + piedeM(3, 47) + gambaM('M8 41L16 44L11 47', M.divisa) + piedeM(9, 47) +
      p('M8.5 31.5H13.5L17.5 35.5L16.5 42.5H11.5L3.5 45.5L4.5 37.5Z', M.camice) +
      q(15, 34, 2, 5, M.divisa) + q(5, 39, 2, 5, M.piega) + q(7, 35, 2, 4, M.piega) + q(12, 39, 3, 1, M.piega) +
      p('M13.5 33.5L20.5 27.5L23.5 30.5L16.5 37.5Z', M.camice) + q(16, 35, 5, 1, M.piega) + r(21, 25, 4, 5, M.pelle, 1) +
      r(13, 23, 11, 11, M.pelle, 4) + p('M13.5 29.5V26.5Q13.5 22.5 18.5 22.5H20.5Q23.5 22.5 23.5 25.5H18.5Q17.5 25.5 17.5 27.5V29.5Z', M.capelli) + q(20, 27, 2, 2, K) + q(21, 31, 2, 1, '#B9705A') +
      barellaM(0, 0)
  };
  Object.keys(medico).forEach(n => { ARTE['medico-' + n] = { w: 64, h: 52, d: medico[n] }; });

  /* ---------- i boss: dieci, ognuno con il suo aspetto e il suo modo di attaccare ---------- */
  Object.assign(ARTE, {
    'boss-sportello': { w: 50, h: 76, d: () =>
      r(6, 0, 38, 8, '#E2424F', 2) + q(10, 2, 30, 1, '#fff') + q(10, 4, 20, 1, '#fff', .8) +
      r(2, 8, 46, 62, '#6B4420', 2) + q(4, 10, 2, 58, '#8A5A2B') +
      r(8, 12, 34, 28, '#16233E', 3) + q(11, 15, 3, 22, '#9FD0FF', .3) + q(15, 15, 1, 22, '#9FD0FF', .2) +
      o(26, 25, 6, '#F0C8A0') + q(20, 18, 12, 4, '#3B2A20') + r(21, 23, 5, 4, '#16233E', 1) + r(27, 23, 5, 4, '#16233E', 1) + q(24, 29, 5, 1, '#B9705A') + r(18, 31, 16, 9, '#5B8CFF', 2) +
      r(0, 40, 50, 6, '#8A5A2B', 1) + q(12, 48, 26, 3, '#150E08') + q(14, 49, 12, 1, '#EEF3FF') +
      r(32, 54, 12, 9, '#0B1230', 1) + q(34, 56, 3, 5, '#3DF5A6') + q(39, 56, 3, 5, '#3DF5A6') +
      r(6, 54, 20, 10, '#55351A', 1) + q(8, 56, 16, 1, '#8A5A2B') + q(8, 59, 16, 1, '#8A5A2B') +
      o(10, 72, 3.5, '#3A4360') + o(40, 72, 3.5, '#3A4360') + q(9, 72, 2, 1, '#C9D2E8') + q(39, 72, 2, 1, '#C9D2E8') },
    'boss-distributore': { w: 44, h: 76, d: () =>
      r(1, 0, 42, 70, '#B3273A', 3) + q(3, 2, 2, 66, '#D8475A') +
      r(5, 5, 24, 42, '#0B1230', 2) + [0, 1, 2].map(i => q(7, 18 + i * 9, 20, 1, '#3A4360') + [0, 1, 2, 3].map(j => q(8 + j * 5, 12 + i * 9 + (i === 0 ? 4 : 0), 4, i === 0 ? 2 : 6, ['#27C99A', '#F4BC3E', '#4F7DF5', '#F5538F'][(i + j) % 4])).join('')).join('') +
      q(8, 8, 6, 4, '#FFE08A') + q(19, 8, 6, 4, '#FFE08A') + q(11, 9, 2, 3, K) + q(20, 9, 2, 3, K) + l('M7 6.5L14 8.5M26 6.5L19 8.5', K, 1) +
      r(32, 6, 8, 16, '#2B3352', 1) + q(34, 8, 4, 3, '#3DF5A6') + q(34, 13, 1, 1, '#C9D2E8') + q(36, 13, 1, 1, '#C9D2E8') + q(38, 13, 1, 1, '#C9D2E8') + q(34, 16, 1, 1, '#C9D2E8') + q(36, 16, 1, 1, '#C9D2E8') + q(38, 16, 1, 1, '#C9D2E8') +
      r(34, 26, 4, 8, '#150E08', 1) + q(35, 28, 2, 4, '#FFD86B') +
      r(5, 51, 24, 12, '#150E08', 2) + q(7, 60, 20, 2, '#3A4360') + p('M9.5 53.5H24.5L22.5 58.5H11.5Z', '#2B0A10') + q(12, 54, 3, 1, '#fff') + q(17, 54, 3, 1, '#fff') +
      o(9, 72, 3.5, '#3A4360') + o(35, 72, 3.5, '#3A4360') + q(8, 72, 2, 1, '#C9D2E8') + q(34, 72, 2, 1, '#C9D2E8') },
    'boss-scheletro': { w: 38, h: 80, d: () =>
      r(8, 75, 26, 5, '#3A4360', 1) + o(11, 77, 2.5, '#1B2238') + o(31, 77, 2.5, '#1B2238') + q(30, 2, 2, 73, '#9AA6C4') + q(16, 2, 16, 2, '#9AA6C4') + q(16, 4, 2, 3, '#9AA6C4') +
      l('M10 26L3 18L6 9', K, 5) + l('M10 26L3 18L6 9', '#EEF3FF', 3) + l('M26 26L29 37L26 47', K, 5) + l('M26 26L29 37L26 47', '#EEF3FF', 3) +
      l('M14 53L13 64L14 74', K, 5) + l('M14 53L13 64L14 74', '#EEF3FF', 3) + l('M22 53L23 64L22 74', K, 5) + l('M22 53L23 64L22 74', '#EEF3FF', 3) + q(9, 73, 6, 2, '#EEF3FF') + q(21, 73, 6, 2, '#EEF3FF') +
      q(17, 21, 2, 28, '#DCE3F2') + r(9, 24, 18, 4, '#EEF3FF', 1) + r(10, 30, 16, 4, '#EEF3FF', 1) + r(11, 36, 14, 4, '#EEF3FF', 1) +
      p('M10.5 46.5H25.5L23.5 54.5H12.5Z', '#EEF3FF') + q(16, 49, 4, 3, K) +
      r(10, 6, 16, 14, '#EEF3FF', 6) + q(12, 10, 4, 5, K) + q(19, 10, 4, 5, K) + q(13, 12, 2, 2, '#FF4D9D') + q(20, 12, 2, 2, '#FF4D9D') + q(17, 15, 2, 2, K) + r(12, 18, 12, 5, '#DCE3F2', 1) + q(15, 19, 1, 3, K) + q(18, 19, 1, 3, K) + q(21, 19, 1, 3, K) +
      r(1, 5, 9, 4, '#EEF3FF', 2) },
    'boss-supervirus': { w: 62, h: 62, d: () => {
      const c = '#B06BFF', c2 = '#8E4BE0'; let s = '';
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x1 = 31 + Math.cos(a) * 20, y1 = 31 + Math.sin(a) * 20, x2 = 31 + Math.cos(a) * 28, y2 = 31 + Math.sin(a) * 28; s += l(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, K, 6) + l(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, c2, 4) + o(Math.round(x2), Math.round(y2), 3.5, '#FF4D9D'); }
      return s + o(31, 31, 21, c) + `<circle cx="27" cy="26" r="15" fill="#C48BFF" opacity=".5"/>` + q(20, 15, 8, 3, '#fff', .5) +
        r(18, 23, 10, 10, '#fff', 3) + r(34, 23, 10, 10, '#fff', 3) + q(21, 26, 4, 5, K) + q(35, 26, 4, 5, K) + l('M15 20L28 24M47 20L34 24', K, 3) +
        p('M21.5 38.5H40.5L37.5 46.5H24.5Z', '#2B0A30') + q(25, 39, 3, 3, '#fff') + q(30, 39, 3, 3, '#fff') + q(35, 39, 3, 3, '#fff'); } },
    'boss-defibrillatore': { w: 56, h: 70, d: () =>
      l('M12 34Q2 30 5 18', K, 4) + l('M12 34Q2 30 5 18', '#2B3352', 2) + l('M46 36Q55 32 51 22', K, 4) + l('M46 36Q55 32 51 22', '#2B3352', 2) +
      r(0, 6, 10, 13, '#F4BC3E', 2) + q(2, 8, 6, 2, '#3A4360') + q(4, 12, 2, 5, K) + r(46, 10, 10, 13, '#F4BC3E', 2) + q(48, 12, 6, 2, '#3A4360') + q(50, 16, 2, 5, K) +
      r(9, 30, 38, 34, '#E2424F', 3) + q(11, 32, 2, 30, '#F26A75') + [0, 1, 2].map(i => q(13, 40 + i * 8, 30, 1, '#A8232E') + q(24, 35 + i * 8, 8, 2, '#EEF3FF')).join('') + p('M39.5 49.5L43.5 49.5L41.5 53.5H44.5L39.5 60.5L40.5 55.5H38.5Z', '#FFD86B') +
      r(12, 6, 32, 24, '#1B2238', 3) + r(15, 9, 26, 16, '#06231C', 1) + l('M16 18H21L23 11L27 23L29 18H33L35 14L37 18H40', '#3DF5A6', 1) + q(17, 11, 4, 2, '#3DF5A6') + q(35, 21, 4, 2, '#FF4D9D') + q(17, 26, 3, 2, '#E2424F') + q(22, 26, 3, 2, '#F4BC3E') +
      o(16, 66, 3.5, '#3A4360') + o(40, 66, 3.5, '#3A4360') + q(15, 66, 2, 1, '#C9D2E8') + q(39, 66, 2, 1, '#C9D2E8') },
    'boss-cercapersone': { w: 44, h: 62, d: () =>
      q(31, 2, 3, 10, '#9AA6C4') + r(29, 0, 7, 4, '#E2424F', 2) +
      r(2, 9, 40, 48, '#2B3352', 6) + q(4, 12, 2, 42, '#414B74') + r(38, 16, 5, 14, '#1B2238', 1) +
      r(7, 14, 28, 20, '#9FE870', 2) + q(9, 16, 24, 1, '#C8F5A8') + q(12, 20, 5, 7, K) + q(25, 20, 5, 7, K) + q(13, 21, 2, 2, '#9FE870') + q(26, 21, 2, 2, '#9FE870') + l('M10 18L18 20M32 18L24 20', K, 2) + q(16, 30, 10, 2, K) +
      r(7, 38, 9, 7, '#5B6580', 2) + r(18, 38, 9, 7, '#5B6580', 2) + r(29, 38, 7, 7, '#E2424F', 2) + q(8, 48, 26, 1, '#151B33') + q(8, 51, 26, 1, '#151B33') + q(8, 54, 18, 1, '#151B33') +
      l('M0 22L-1 22', K) + q(12, 58, 6, 4, '#3A4360') + q(26, 58, 6, 4, '#3A4360') },
    'boss-tavolo': { w: 92, h: 30, d: () =>
      r(0, 0, 92, 9, '#1F7A5E', 2) + q(2, 2, 88, 1, '#2FA07E') + r(3, 9, 86, 15, '#17513F', 1) + q(4, 20, 84, 2, '#F4BC3E') + q(4, 12, 84, 1, '#1F6A52') +
      [14, 40, 66].map(x => r(x, 2, 12, 5, '#EEF3FF', 1) + q(x + 2, 4, 8, 1, '#7C88A8')).join('') + q(6, 0, 2, 3, '#C9D2E8') + q(84, 0, 2, 3, '#C9D2E8') +
      q(10, 24, 2, 3, '#5B6580') + q(80, 24, 2, 3, '#5B6580') + o(11, 27, 2.5, '#3A4360') + o(81, 27, 2.5, '#3A4360') },
    'boss-sgabello': { w: 22, h: 16, d: () => r(1, 0, 20, 5, '#3E9A9E', 2) + q(10, 5, 2, 5, '#9AA6C4') + l('M3 12L11 9L19 12', K, 4) + l('M3 12L11 9L19 12', '#7C88A8', 2) + o(3, 13, 2.5, '#3A4360') + o(19, 13, 2.5, '#3A4360') }
  });
  // quote alternate (true = alta: ci si abbassa; false = bassa: si salta), mai tre uguali di fila
  const alterna = (r, quante, pAlta) => { const out = []; let a = null, b = null; for (let i = 0; i < quante; i++) { let alta = r() < pAlta; if (alta === a && alta === b) alta = !alta; b = a; a = alta; out.push(alta); } return out; };
  /* grado: 1 facile, 2 medio, 3 difficile, 4 difficilissimo · mano = da che altezza lancia · fronte = dal centro al suo bordo davanti · vola = sta sospeso
     mosse(r, n) = l'elenco dei suoi attacchi (r = i numeri a caso della corsa, n = quanti boss sono gia' passati): dt = secondi dall'attacco prima,
     tipo = la figurina, alto = passa alto (ci si abbassa), mov = come si muove, tv = secondi di volo, prima = secondi in cui lo si vede fermo prima del lancio */
  const BOSS = [
    { id: 'professore', nome: 'Il Professore', grado: 1, mano: 34, fronte: 34, aiuto: 'Salta i libretti bassi, abbassati sotto quelli alti',
      mosse: (r, n) => alterna(r, 7 + Math.min(4, n), .45).map(alto => ({ dt: 1, tipo: 'libretto', alto })) },
    { id: 'segreteria', nome: 'La Segreteria', grado: 1, mano: 28, fronte: 26, aiuto: 'I moduli arrivano a coppie: un salto solo. Sotto i timbri ci si abbassa',
      mosse: (r, n) => { const out = []; let timbri = 0; for (let i = 0; i < 6 + Math.min(3, n); i++) { if (timbri < 2 && r() < .4) { timbri++; out.push({ dt: 1.05, tipo: 'timbro', alto: true }); } else { timbri = 0; out.push({ dt: 1.05, tipo: 'modulo', tv: .62, prima: .62 }, { dt: .13, tipo: 'modulo', tv: .62, prima: .62 }); } } return out; } },
    { id: 'distributore', nome: 'Il Distributore', grado: 1, mano: 22, fronte: 23, aiuto: 'Lattine rosse: saltale. Lattine blu: ti passano sopra, non saltare',
      mosse: (r, n) => alterna(r, 6 + Math.min(3, n), .5).map(apice => ({ dt: 1.15, tipo: 'lattina', n: apice ? 1 : 0, mov: 'rimbalza', apice, P: .62, A: 64, tv: .93 })) },
    { id: 'scheletro', nome: 'Lo Scheletro', grado: 1, mano: 72, fronte: 20, aiuto: 'Le ossa cadono davanti a te e restano a terra: saltale',
      mosse: (r, n) => { const out = []; for (let i = 0; i < 6 + Math.min(3, n); i++) { out.push({ dt: 1.05, tipo: 'osso', mov: 'lancio', atterra: .55, tv: 1.15, arco: 48 }); if (r() < .3) out.push({ dt: .12, tipo: 'osso', mov: 'lancio', atterra: .55, tv: 1.15, arco: 64 }); } return out; } },
    { id: 'supervirus', nome: 'Il Supervirus', grado: 2, mano: 44, fronte: 32, vola: true, aiuto: 'Le spore arrivano alla quota da cui partono. Mascherina e vaccino le fermano',
      mosse: (r, n) => alterna(r, 10 + Math.min(4, n), .5).map(alto => ({ dt: .8, tipo: 'spora', mov: 'onda', alto, P: .7, tv: .7 })) },
    { id: 'chirurgo', nome: 'Il Chirurgo', grado: 2, mano: 36, fronte: 36, aiuto: 'Bisturi veloci. Quelli che lampeggiano cambiano quota in volo',
      mosse: (r, n) => { let finte = 0; return alterna(r, 10 + Math.min(4, n), .45).map((alto, i) => { const f = i > 1 && finte < 3 && r() < .3; if (f) finte++; return f ? { dt: .86, tipo: 'bisturi', mov: 'finta', alto, cambi: 1, quando: .3, tv: .64 } : { dt: .78, tipo: 'bisturi', alto, tv: .5, prima: .36 }; }); } },
    { id: 'defibrillatore', nome: 'Il Defibrillatore', grado: 2, mano: 52, fronte: 29, aiuto: 'Scarica a terra: salta quando parte. Scarica alta: resta giù finché dura',
      mosse: (r, n) => alterna(r, 7 + Math.min(3, n), .5).map(alto => alto ? { dt: 1, mov: 'raggio', alto: true, dura: .8 + r() * .4, avviso: .6 } : { dt: 1, mov: 'raggio', alto: false, dura: .24, avviso: .6 }) },
    { id: 'primario', nome: 'Il Primario', grado: 3, mano: 34, fronte: 49, aiuto: 'Cartelle cliniche a raffica. Quando lancia il letto serve il salto pieno',
      mosse: (r, n) => { const out = []; let dal = 0; alterna(r, 11 + Math.min(4, n), .45).forEach(alto => { dal++; if (dal >= 3 && r() < .45) { dal = 0; out.push({ dt: .95, tipo: 'letto', tv: .56, prima: .5 }); } else out.push({ dt: .66, tipo: 'cartella', alto, tv: .5 }); }); return out; } },
    { id: 'cercapersone', nome: 'Il Cercapersone', grado: 3, mano: 46, fronte: 23, vola: true, buio: true, vista: 162, aiuto: 'Al buio le notifiche si vedono solo alla partenza e da vicino: ricorda la quota',
      mosse: (r, n) => alterna(r, 10 + Math.min(3, n), .5).map((alto, i) => ({ dt: i % 3 === 2 ? .95 : .66, tipo: 'notifica', alto, tv: .56, prima: .5 })) },
    { id: 'commissione', nome: 'La Commissione', grado: 4, mano: 36, fronte: 51, aiuto: 'Libretti a raffica, domande che cambiano quota due volte, muri di libri da salto pieno',
      mosse: (r, n) => { const out = []; alterna(r, 14 + Math.min(4, n), .45).forEach((alto, i) => { const k = r();
        if (i % 5 === 4) out.push({ dt: .8, tipo: 'muro', tv: .7, prima: .4 });
        else if (k < .28) out.push({ dt: .72, tipo: 'domanda', mov: 'finta', alto, cambi: 2, quando: .27, tv: .9 });
        else if (k < .46 && !alto) out.push({ dt: .64, tipo: 'libretto' }, { dt: .16, tipo: 'libretto' });
        else out.push({ dt: .62, tipo: 'libretto', alto, tv: .48 }); });
        out.push({ dt: .9, mov: 'raggio', alto: true, dura: 1.1, avviso: .5 }, { dt: .7, mov: 'raggio', alto: false, dura: .26, avviso: .5 });
        return out; } }
  ];

  /* ---------- la musica ----------
     Due brani originali a 8 bit, suonati dal browser nota per nota (nessun file audio): il tema della corsa e quello, piu' teso, dei boss.
     Ogni battuta ha sedici passi (sedicesimi). Una voce si scrive cosi': il nome della nota dove attacca, "-" finche' dura, "." dove tace.
     Basso, arpeggio e batteria nascono dall'accordo della battuta. */
  const MUSICA = (() => {
    const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, APERTO = 9500;           // APERTO: il filtro d'uscita quando la musica e' in primo piano (toglie il fruscio piu' acuto)
    const hz = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); return 440 * Math.pow(2, (SEMI[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
    const voce = s => { const t = s.split(' '), out = []; for (let i = 0; i < 16; i++) { if (!t[i] || t[i] === '.' || t[i] === '-') continue; let n = 1; while (i + n < 16 && t[i + n] === '-') n++; out.push([i, hz(t[i]), n]); } return out; };
    // accordo: [la nota del basso, le tre note dell'arpeggio]
    const ACC = { Am: ['A2', 'A4 C5 E5'], F: ['F2', 'A4 C5 F5'], C: ['C3', 'G4 C5 E5'], G: ['G2', 'G4 B4 D5'], E: ['E2', 'G#4 B4 E5'], Em: ['E2', 'G4 B4 E5'], Bb: ['A#2', 'A#4 D5 F5'], A: ['A2', 'A4 C#5 E5'], D: ['D3', 'A4 D5 F#5'] };
    const BASSI = {            // di quanti semitoni sale il basso a ogni passo (null = tace)
      corsa: [0, null, 12, null, 0, null, 12, null, 0, null, 12, null, 7, null, 12, null],
      largo: [0, null, 0, null, 12, null, 0, null, 0, null, 12, null, 0, null, 12, null],
      galoppo: [0, null, 0, 0, 0, null, 0, 0, 0, null, 0, 0, 0, null, 7, 12],
      fermo: [0, null, null, null, null, null, null, null, 0, null, null, null, null, null, null, null]
    };
    const ARP = { su: [0, 1, 2, 1], largo: [0, 2, 1, 2] };
    function battuta(acc, lead, opz) {
      const a = ACC[acc], radice = hz(a[0]), note = a[1].split(' ').map(hz), o = opz || {};
      return { lead: voce(lead), basso: BASSI[o.basso || 'corsa'].map(x => x == null ? 0 : radice * Math.pow(2, x / 12)), arp: Array.from({ length: 16 }, (_, i) => note[ARP[o.arp || 'su'][i % 4]] * (o.arpSu ? 2 : 1)),
        k: o.k || 'k.....k.k.......', s: o.s || '....s.......s...', h: o.h || 'h.h.h.h.h.h.h.h.' };
    }
    const B = { basso: 'largo', arp: 'largo', k: 'k...k...k...k...', h: 'h.o.h.o.h.o.h.o.' };
    const X = { basso: 'galoppo', k: 'k..k..k.k..k..k.', h: 'hhhhhhhhhhhhhhhh' };
    const TEMA = [
      battuta('Am', 'E5 . A5 E5 . . C6 - B5 . A5 E5 . . A5 .'),
      battuta('F', 'F5 . A5 F5 . . C6 - A5 . G5 F5 . . A5 .'),
      battuta('C', 'E5 . G5 E5 . . C6 - D6 . C6 G5 . . E5 .'),
      battuta('G', 'D5 . G5 D5 . . B5 - A5 . G5 D5 . . G5 .', { s: '....s.......s.ss' }),
      battuta('Am', 'E5 . A5 E5 . . C6 - E6 . D6 C6 . . A5 .'),
      battuta('F', 'F5 . A5 F5 . . C6 - F6 . E6 C6 . . A5 .'),
      battuta('G', 'G5 . B5 . D6 . G6 - F6 . D6 . B5 . G5 .'),
      battuta('E', 'E5 . G#5 . B5 . E6 - D6 . B5 . G#5 E5 G#5 B5', { s: '....s...s...ssss' })
    ];
    const PONTE = [
      battuta('F', 'A5 - - - C6 - F6 - - - E6 - C6 - A5 -', B),
      battuta('G', 'B5 - - - D6 - G6 - - - F6 - D6 - B5 -', B),
      battuta('Em', 'G5 - B5 - E6 - - - D6 - B5 - G5 - - -', B),
      battuta('Am', 'A5 - C6 - E6 - - - C6 - A5 - E5 - - -', B),
      battuta('F', 'A5 - - - C6 - F6 - - - G6 - F6 - C6 -', B),
      battuta('G', 'B5 - - - D6 - G6 - - - F6 - G6 - D6 -', B),
      battuta('E', 'E5 - G#5 - B5 - E6 - G#6 - - - E6 - B5 -', B),
      battuta('E', 'B5 . B5 . B5 . B5 . E6 E6 E6 E6 G#6 G#6 G#6 G#6', Object.assign({}, B, { s: 's.s.s.s.ssssssss', h: '................' }))
    ];
    const BRANI = {
      // il tema: due volte il motivo, poi il ponte, e da capo. bpm = battiti al minuto all'inizio; spinta = quanti se ne aggiungono man mano che la corsa accelera
      corsa: { bpm: 146, spinta: 14, battute: TEMA.concat(TEMA, PONTE), arpDa: 128 },
      boss: { bpm: 156, spinta: 12, arpDa: 0, battute: [
        battuta('Am', 'A5 . E5 A5 C6 . B5 A5 E5 . A5 B5 C6 - E6 -', X),
        battuta('Am', 'D6 . C6 B5 A5 . G#5 A5 B5 - - - E5 G#5 B5 E6', X),
        battuta('Bb', 'F6 . D6 A#5 F5 . A#5 D6 F6 . E6 D6 A#5 - D6 -', X),
        battuta('Bb', 'E6 . D6 A#5 A5 . A#5 D6 F6 - - - F5 A#5 D6 F6', X),
        battuta('Am', 'E6 . C6 A5 E5 . A5 C6 E6 . D6 C6 B5 - A5 -', X),
        battuta('Am', 'C6 B5 A5 E5 A5 . B5 C6 D6 C6 B5 A5 G#5 - B5 -', X),
        battuta('G', 'D6 . B5 G5 D5 . G5 B5 D6 . G6 F6 D6 - B5 -', X),
        battuta('E', 'E6 E6 . E6 G#6 G#6 . G#6 B5 - D6 - F6 E6 D6 B5', Object.assign({}, X, { s: '....s...s.s.ssss' }))
      ] },
      // due sigle che suonano una volta sola: boss battuto (poi riparte il tema) e fine corsa
      vittoria: { bpm: 150, spinta: 0, arpDa: 0, unaVolta: true, poi: 'corsa', battute: [battuta('A', 'A5 C#6 E6 A6 - - - . E6 . A6 - - - - -', { basso: 'largo', arpSu: true, k: 'k...k...k.......', s: '....s.......ssss', h: 'h.h.h.h.o.......' })] },
      // la laurea: quattro battute di festa, poi di nuovo il tema
      laurea: { bpm: 138, spinta: 0, arpDa: 0, unaVolta: true, poi: 'corsa', battute: [
        battuta('A', 'A5 - A5 A5 C#6 - E6 - A6 - - - E6 - A6 -', { basso: 'largo', arpSu: true, k: 'k...k...k...k...', s: '....s.......s.ss', h: 'h.h.h.h.h.h.h.h.' }),
        battuta('D', 'F#6 - - - D6 - F#6 - A6 - - - F#6 - D6 -', { basso: 'largo', arpSu: true, k: 'k...k...k...k...', h: 'h.h.h.h.h.h.h.h.' }),
        battuta('E', 'E6 - G#6 - B6 - - - G#6 - E6 - B5 - E6 -', { basso: 'largo', arpSu: true, k: 'k...k...k...k...', s: '....s.......ssss', h: 'h.h.h.h.h.h.h.h.' }),
        battuta('A', 'A6 - - - - - - - E6 - C#6 - A5 - - -', { basso: 'largo', arpSu: true, k: 'k...k...k.......', s: '....s...s.......', h: 'h.h.h.h.o.......' })
      ] },
      fine: { bpm: 96, spinta: 0, arpDa: 999, unaVolta: true, battute: [battuta('Am', 'E5 - D5 - C5 - B4 - A4 - - - - - - -', { basso: 'fermo', k: 'k...............', s: '................', h: '................' })] }
    };

    /* --- gli strumenti: onde quadre strette per melodia e arpeggio, triangolo per il basso, rumore per la batteria --- */
    let presi = null;           // durante un passo: dove finiscono le sorgenti create (il giradischi le stacca se le note in coda non servono piu')
    function attrezzi(ctx) {
      if (ctx.__cortex) return ctx.__cortex;
      const onda = duty => { const n = 30, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) re[k] = Math.sin(k * Math.PI * duty) / k; return ctx.createPeriodicWave(re, im); };
      const rumore = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = rumore.getChannelData(0);
      let seme = 20261202; for (let i = 0; i < d.length; i++) { seme = (Math.imul(seme, 1664525) + 1013904223) >>> 0; d[i] = seme / 2147483648 - 1; }
      return (ctx.__cortex = { p25: onda(.25), p12: onda(.125), p50: onda(.5), rumore });
    }
    function tono(ctx, dest, onda, f, t, dur, vol, tenuta, vibrato) {
      const o = ctx.createOscillator(), g = ctx.createGain(), fin = t + dur;
      if (typeof onda === 'string') o.type = onda; else o.setPeriodicWave(onda);
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.setTargetAtTime(vol * tenuta, t + .004, .06); g.gain.setTargetAtTime(0, fin - .018, .01);
      if (vibrato && dur > .32) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 6; lg.gain.setValueAtTime(0, t + .12); lg.gain.linearRampToValueAtTime(9, t + .3); l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(fin + .05); }
      o.connect(g); g.connect(dest); o.start(t); o.stop(fin + .06); if (presi) presi.push(o);
    }
    function cassa(ctx, dest, t, vol) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(52, t + .09);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .17);
      o.connect(g); g.connect(dest); o.start(t); o.stop(t + .19); if (presi) presi.push(o);
    }
    function fruscio(ctx, dest, K, t, vol, tipo, freq, coda) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = K.rumore; f.type = tipo; f.frequency.value = freq; f.Q.value = .7;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + coda);
      s.connect(f); f.connect(g); g.connect(dest); s.start(t, (t * 7.31) % .7, coda + .03); if (presi) presi.push(s);
    }
    // un passo (un sedicesimo) del brano: n = quanti passi dall'inizio, t = quando, d = quanto dura; nodi (facoltativo) raccoglie le sorgenti create
    function passo(ctx, dest, nome, n, t, d, nodi) {
      presi = nodi || null;
      try { suonaPasso(ctx, dest, nome, n, t, d); } finally { presi = null; }
    }
    function suonaPasso(ctx, dest, nome, n, t, d) {
      const br = BRANI[nome], bat = br.battute[Math.floor(n / 16) % br.battute.length], s = n % 16, K = attrezzi(ctx);
      for (const e of bat.lead) if (e[0] === s) tono(ctx, dest, K.p25, e[1], t, e[2] * d * .93, .4, .72, true);
      if (n >= br.arpDa) tono(ctx, dest, K.p12, bat.arp[s], t, d * .8, .1, .5);
      const fb = bat.basso[s];
      if (fb) { const corto = bat.basso[(s + 1) % 16] > 0; tono(ctx, dest, 'triangle', fb, t, d * (corto ? .85 : 1.7), corto ? .3 : .36, .85); tono(ctx, dest, K.p50, fb * 2, t, d * .85, .075, .45); }       // la seconda voce, un'ottava sopra, e' quella che si sente dagli altoparlanti piccoli
      if (bat.k[s] === 'k') { cassa(ctx, dest, t, .6); fruscio(ctx, dest, K, t, .14, 'lowpass', 1200, .03); }
      if (bat.s[s] === 's') { const rullo = bat.s[(s + 15) % 16] === 's' || bat.s[(s + 1) % 16] === 's'; fruscio(ctx, dest, K, t, rullo ? .2 + s * .012 : .34, 'bandpass', 2100, rullo ? .07 : .13); tono(ctx, dest, 'triangle', 196, t, .05, rullo ? .1 : .2, .3); }
      if (bat.h[s] === 'h') fruscio(ctx, dest, K, t, s % 4 === 0 ? .1 : .06, 'highpass', 7600, .035);
      else if (bat.h[s] === 'o') fruscio(ctx, dest, K, t, .09, 'highpass', 6800, .13);
      // nell'edizione di Natale, sul tema e sui boss, tintinnano i campanelli della slitta
      if (stato.natale && !br.unaVolta && s % 2 === 0) { fruscio(ctx, dest, K, t, s % 4 === 0 ? .1 : .06, 'bandpass', 5600, .09); tono(ctx, dest, 'sine', s % 4 === 0 ? 3136 : 3951, t, .07, .028, .3); }
    }
    // l'uscita: un compressore perche' i picchi non gracchino, un filtro che si chiude quando la musica deve restare in sottofondo, il volume
    function catena(ctx, vol) {
      const ingresso = ctx.createGain(), comp = ctx.createDynamicsCompressor(), filtro = ctx.createBiquadFilter(), volume = ctx.createGain();
      comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .12;
      filtro.type = 'lowpass'; filtro.frequency.value = APERTO; filtro.Q.value = .4; volume.gain.value = vol;
      ingresso.connect(comp); comp.connect(filtro); filtro.connect(volume); volume.connect(ctx.destination);
      return { ingresso, filtro, volume, vol };
    }
    const stato = { natale: false };
    const durata = (nome, metri) => 60 / (BRANI[nome].bpm + BRANI[nome].spinta * Math.min(1, (metri || 0) / 3000)) / 4;
    return { BRANI, passo, catena, durata, APERTO, VOLUME: .42, stato };
  })();

  /* --- il giradischi: tiene il tempo e mette in coda le note prima che servano ---
     Sul telefono, mentre il dito resta sullo schermo (un salto tenuto), il browser rimanda i timer della pagina: con poche note in coda la musica
     restava muta finche' il timer non ripartiva. Per questo le note si mettono in coda con quasi mezzo secondo di anticipo e il giradischi si sveglia
     da tre parti: il timer, ogni fotogramma (requestAnimationFrame, che il browser non rimanda) e ogni tocco.
     Le note in coda si possono togliere: quando cambia il brano (o il passo, con la camomilla) si riparte dal prossimo battere, non dalla fine della coda. */
  const VOLUME_MUSICA = MUSICA.VOLUME, ANTICIPO = .45;
  const giradischi = { cat: null, timer: 0, quadro: 0, n: 0, t: 0, brano: '', voluto: '', vivo: false, coda: [], lentoUsato: 1, metri: () => 0, lento: () => 1 };
  function musicaAvanti() {
    const D = giradischi; if (!D.vivo || !audio || audio.state !== 'running') return;
    const ora = audio.currentTime;
    while (D.coda.length && D.coda[0].t < ora - 1) D.coda.shift();                  // i passi gia' suonati escono dalla coda
    if (D.t < ora) { D.t = ora + .03; D.coda.length = 0; }                            // rimasto indietro: si riparte da adesso
    const lento = D.lento();
    if (lento !== D.lentoUsato) { D.lentoUsato = lento; riprendiDa(p => true); }     // la camomilla rallenta (o finisce): conta da subito, non dopo la coda
    while (D.t < ora + ANTICIPO) {
      if (D.voluto !== D.brano && (D.n % 4 === 0 || !MUSICA.BRANI[D.brano])) { D.brano = D.voluto; D.n = 0; }      // il cambio di brano cade sul battere
      const br = MUSICA.BRANI[D.brano];
      if (br.unaVolta && D.n >= br.battute.length * 16) { if (br.poi) { D.brano = D.voluto = br.poi; D.n = 0; continue; } D.vivo = false; clearInterval(D.timer); return; }
      const d = MUSICA.durata(D.brano, D.metri()) / lento, nodi = [];
      MUSICA.passo(audio, D.cat.ingresso, D.brano, D.n, D.t, d, nodi);
      D.coda.push({ t: D.t, n: D.n, brano: D.brano, nodi });
      D.t += d; D.n++;
    }
  }
  // toglie dalla coda i passi non ancora suonati, dal primo che va bene («buono») in poi, e il giradischi riparte da li'
  function riprendiDa(buono) {
    const D = giradischi; if (!audio || !D.coda.length) return false;
    const i = D.coda.findIndex(p => p.t >= audio.currentTime + .05 && buono(p)); if (i < 0) return false;
    const via = D.coda.splice(i);
    via.forEach(p => p.nodi.forEach(x => { try { x.disconnect(); } catch (e) {} }));
    D.t = via[0].t; D.n = via[0].n; D.brano = via[0].brano;
    return true;
  }
  function giraFotogramma() { const D = giradischi; D.quadro = 0; if (!D.vivo) return; musicaAvanti(); D.quadro = requestAnimationFrame(giraFotogramma); }
  // mette su un brano ('corsa', 'boss', 'vittoria', 'fine'); daCapo = ricomincia anche se sta gia' suonando quello
  function musicaVia(brano, daCapo) {
    if (!leggi().musica) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const D = giradischi; D.cat = D.cat || MUSICA.catena(audio, VOLUME_MUSICA);
      const ora = audio.currentTime; D.cat.volume.gain.cancelScheduledValues(ora); D.cat.volume.gain.setTargetAtTime(VOLUME_MUSICA, ora, .03);
      const prima = D.voluto; D.voluto = brano;
      if (!D.vivo) { riprendiDa(p => true); D.vivo = true; D.brano = ''; D.n = 0; D.t = ora + .06; D.coda.length = 0; D.lentoUsato = D.lento(); clearInterval(D.timer); D.timer = setInterval(musicaAvanti, 25); }
      else if (daCapo) { if (riprendiDa(p => true)) D.t = Math.max(D.t, ora + .03); D.brano = ''; D.n = 0; }
      else if (prima !== brano) riprendiDa(p => p.n % 4 === 0);
      if (!D.quadro) D.quadro = requestAnimationFrame(giraFotogramma);
      musicaAvanti();
    } catch (e) {}
  }
  function musicaCambia(brano) { const D = giradischi; if (!D.vivo || D.voluto === brano) return; D.voluto = brano; riprendiDa(p => p.n % 4 === 0); musicaAvanti(); }
  function musicaFerma() {
    const D = giradischi; D.vivo = false; clearInterval(D.timer); if (D.quadro) { cancelAnimationFrame(D.quadro); D.quadro = 0; }
    riprendiDa(p => true); D.coda.length = 0;
    if (D.cat && audio) { try { D.cat.volume.gain.cancelScheduledValues(audio.currentTime); D.cat.volume.gain.setTargetAtTime(0, audio.currentTime, .04); } catch (e) {} }
  }
  // ogni tocco sveglia il giradischi (il gestore del tocco non viene rimandato come i timer)
  ['pointerdown', 'touchstart'].forEach(n => window.addEventListener(n, () => { if (giradischi.vivo) musicaAvanti(); }, { capture: true, passive: true }));
  // in sottofondo (durante la domanda salvavita): piu' piano e ovattata
  function musicaSotto(si) {
    const D = giradischi; if (!D.cat || !audio) return;
    try { const ora = audio.currentTime; D.cat.filtro.frequency.cancelScheduledValues(ora); D.cat.filtro.frequency.setTargetAtTime(si ? 650 : MUSICA.APERTO, ora, .08); D.cat.volume.gain.cancelScheduledValues(ora); D.cat.volume.gain.setTargetAtTime(VOLUME_MUSICA * (si ? .55 : 1), ora, .08); } catch (e) {}
  }

  /* ---------- le novita': due bonus e il cappello di Natale ---------- */
  Object.assign(ARTE, {
    // l'adrenalina: il fulmine (salti una seconda volta in aria)
    adrenalina: { w: 22, h: 22, bonus: 1, colore: '#FF8A2E', d: () => targa('#FF8A2E') + `<path d="M14 2L5 12.5H10L7.5 20L17.5 9H12.5L15.5 2Z" fill="#FFD86B"/>` + q(11, 6, 2, 2, '#fff', .85) + q(10, 15, 1, 2, '#FFB547') },
    // la camomilla: il fiore, petali bianchi e cuore giallo (tutto rallenta). Il caffe' e' una tazzina: qui niente tazze, per non confonderli
    camomilla: { w: 22, h: 22, bonus: 1, colore: '#B06BFF', d: () => targa('#B06BFF') + l('M11 13V19', '#27C99A', 2) + p('M11.5 17.5Q14 14.5 16.5 15.5Q14.5 18.5 11.5 17.5Z', '#27C99A') + [[11, 4], [15, 6], [16.5, 10], [15, 13.5], [7, 13.5], [5.5, 10], [7, 6]].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="2.3" fill="#FFFFFF" stroke="${K}" stroke-width=".6"/>`).join('') + o(11, 9.5, 3, '#FFD86B') + q(10, 8, 1, 1, '#fff', .8) },
    // il cappello rosso: la punta cade all'indietro (il medico guarda a destra)
    cappello: { w: 16, h: 10, d: () => p('M13.5 8.5Q12.5 1.5 6.5 1.5Q2.5 2.5 2.5 6.5L4.5 5.5Q6.5 4.5 6.5 8.5Z', '#E2424F') + r(4, 7, 12, 3, '#EEF3FF', 1) + o(2.5, 7, 2, '#EEF3FF') }
  });
  /* ---------- le regole ---------- */
  let AV = window.CortexAvatar;                // avatar.js puo' arrivare dopo questo file: lo si rilegge al momento di montare il gioco (disegna i boss in carne e ossa)
  const ALT = 200, TERRA_Y = 172;             // il campo e' alto 200 pixel di gioco; piedi e ruote poggiano a 172
  const GIOC_CX = 46;                          // la colonna del giocatore sullo schermo: li' cade il centro del suo ingombro (medico piu' barella)
  const PXM = 14;                              // pixel di gioco per ogni metro contato
  const GRAV = 1560, SALTO = -490, PASSO = 1 / 120;       // il salto pieno: 77 pixel di altezza, poco piu' di sei decimi in aria
  const TAGLIO = -210, SALTO_MIN = -34;                   // lasciando il tasto il salto si accorcia, ma mai sotto i 34 pixel: anche un tocco veloce supera un ostacolo basso
  const T_SALTO = -2 * SALTO / GRAV;
  const TEMPO = .95;                           // il gioco scorre al 95% del tempo vero: ogni reazione e ogni salto hanno il 5% di tempo in piu'
  const ANNO_M = 1000, MAPPA_M = 750, BOSS_M = 1000, TURNO_M = 500;      // metri: un anno di corso, una mappa (l'ambiente), un boss, mezzo turno di giorno e mezzo di notte
  const LAUREA_M = 10000;                      // sei anni e quattro tappe da mille metri: in fondo aspetta la Commissione di laurea
  const TAPPE = ['Tirocinio', 'Internato', 'Tesi', 'Seduta di laurea'];
  const LENTO = .6;                            // con la camomilla il gioco scorre al 60%
  const CORSE_LIBERE = 3, EXP_PER_CORSA = 50, CORSE_MAX = 20;
  const GRADI = ['', 'facile', 'medio', 'difficile', 'difficilissimo'];
  const SCRIPT = document.currentScript;
  const BASE = SCRIPT && SCRIPT.src ? new URL('..', SCRIPT.src).href : new URL('.', document.baseURI).href;
  const vel = m => 300 + Math.min(300, m * .1);           // pixel al secondo: dipende dai metri fatti, non dal tempo
  const ambDi = m => Math.floor(m / MAPPA_M) % AMBIENTI.length;
  const tappaDi = m => Math.floor(m / ANNO_M);            // 0-5 = i sei anni, 6-9 = le tappe verso la laurea, da 10 in poi la specializzazione
  const nomeTappa = t => t < 6 ? (t + 1) + '° anno' : t < 6 + TAPPE.length ? TAPPE[t - 6] : 'Specializzazione';
  const annoDi = m => nomeTappa(tappaDi(m));
  const doveFinisce = t => t < 6 ? 'al ' + (t + 1) + '° anno' : t < 6 + TAPPE.length ? ['durante il tirocinio', 'durante l\'internato', 'durante la tesi', 'alla seduta di laurea'][t - 6] : 'in specializzazione';
  const semeDa = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const fmt = n => Math.round(n).toLocaleString('it-IT');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const oggi = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  // le edizioni speciali: per ora solo quella di Natale, dal 1° al 26 dicembre di ogni anno. Cambiano l'aspetto, mai il percorso
  const EDIZIONI = [{ id: 'natale', nome: 'Edizione di Natale', dal: 1201, al: 1226 }];
  function edizione(giorno) {
    if (!giorno && senzaLimite()) { try { const f = localStorage.getItem('anteprima-natale'); if (f === 'no') return null; const e = EDIZIONI.find(x => x.id === f); if (e) return e; } catch (e) {} }      // nell'anteprima la si puo' accendere e spegnere a mano
    const d = giorno || new Date(), n = (d.getMonth() + 1) * 100 + d.getDate();
    return EDIZIONI.find(e => n >= e.dal && n <= e.al) || null;
  }
  /* ---------- cio' che resta salvato (solo in questo browser) ---------- */
  const CHIAVE = 'cortex-corsa-v2';
  const acceso = { suoni: false };            // copia dell'interruttore dei suoni, per non rileggere il salvataggio a ogni nota
  function leggi() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(CHIAVE) || '{}') || {}; } catch (e) { s = {}; }
    if (s.giorno !== oggi()) { s.giorno = oggi(); s.usate = 0; s.provati = []; s.giornaliera = 0; s.migliorGiorno = 0; s.di = null; }
    s.di = s.di || { corse: 0, metri: 0, meglio: 0, bonus: 0, boss: 0, salvate: 0 };      // i numeri di oggi: servono alle missioni del giorno
    acceso.suoni = !!s.suoni;
    s.record = s.record || 0; s.boss = s.boss || 0; s.battuti = s.battuti || {};       // battuti: quante volte e' caduto ogni boss
    return s;
  }
  function scrivi(s) { try { localStorage.setItem(CHIAVE, JSON.stringify(s)); } catch (e) {} }
  // Si gioca studiando: ogni corsa costa una vita, in comune con gli altri giochi (le conta vite.js):
  // cinque al giorno, piu' una ogni 50 exp guadagnati nei corsi; quelle non usate restano, fino a 10.
  const senzaLimite = () => typeof window.__anteprimaVai === 'function';      // nell'anteprima: boss di prova, edizione, corso di Fisica
  function corse() {
    const V = window.CortexVite;
    if (V) { const v = V.stato(); return { tot: v.tot, usate: v.usate, restano: v.infinite ? 99 : v.restano, exp: v.exp, mancano: v.mancano, alMassimo: v.alMassimo, infinite: v.infinite, video: v.videoPronto }; }
    const s = leggi(), P = window.CortexProfilo;
    let exp = 0; try { exp = P ? P.riassunto().expOggi || 0 : 0; } catch (e) {}
    const tot = Math.min(CORSE_MAX, CORSE_LIBERE + Math.floor(exp / EXP_PER_CORSA));
    return { tot, usate: s.usate, restano: Math.max(0, tot - s.usate), exp, mancano: EXP_PER_CORSA - (exp % EXP_PER_CORSA), alMassimo: tot >= CORSE_MAX, infinite: false, video: false };
  }

  /* ---------- le domande salvavita: arrivano dalle pagine dei corsi, cosi' sono sempre quelle aggiornate ---------- */
  const DI_RISERVA = [
    ['Quante camere ha il cuore umano?', 'Quattro', 'Due', 'Tre', 'Sei', 'Due atri e due ventricoli.'],
    ['Quale organo produce l\'insulina?', 'Il pancreas', 'Il fegato', 'La milza', 'Il rene', 'La producono le cellule beta delle isole pancreatiche.'],
    ['Qual è l\'osso più lungo del corpo umano?', 'Il femore', 'La tibia', 'L\'omero', 'Il perone', 'Il femore, nella coscia.'],
    ['Quale proteina trasporta l\'ossigeno nei globuli rossi?', 'L\'emoglobina', 'La mioglobina', 'L\'albumina', 'La ferritina', 'Ogni molecola di emoglobina lega fino a quattro molecole di ossigeno.'],
    ['Quanti cromosomi ha una cellula somatica umana?', '46', '23', '44', '48', '23 coppie: 22 di autosomi e una di cromosomi sessuali.'],
    ['Qual è l\'unità funzionale del rene?', 'Il nefrone', 'L\'alveolo', 'L\'epatocita', 'Il sarcomero', 'Ogni rene ne contiene circa un milione.'],
    ['Quale vitamina si forma nella pelle con l\'esposizione al sole?', 'La vitamina D', 'La vitamina C', 'La vitamina K', 'La vitamina B12', 'I raggi UVB avviano la sintesi della vitamina D nella cute.'],
    ['Quale parte dell\'encefalo coordina equilibrio e movimenti fini?', 'Il cervelletto', 'Il talamo', 'L\'ippocampo', 'Il bulbo', 'Il cervelletto regola coordinazione, equilibrio e tono muscolare.']
  ].map(a => ({ q: a[0], giusta: a[1], altre: a.slice(2, 5), e: a[5], corso: 'Medicina' }));
  let domande = null, attesaDomande = null, corsoScelto = null;
  // nei corsi le domande a scelta multipla sono scritte cosi': M("domanda","risposta giusta","sbagliata",...,"spiegazione"); e ogni capitolo comincia con C("nome",...).
  // Ogni domanda prende lo stesso nome che ha nei progressi salvati dal corso ("m-" piu' un codice fatto da capitolo e testo): cosi' si riconoscono quelle sbagliate
  const codice = s => { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return (x >>> 0).toString(36); };
  function estrai(testo, titolo) {
    const out = [], re = /^(?:C\("((?:[^"\\]|\\.)*)"|M\((".*")\);?\s*$)/gm, visti = {};
    let m, cap = '';
    while ((m = re.exec(testo))) {
      if (m[1] !== undefined) { try { cap = JSON.parse('"' + m[1] + '"'); } catch (e) { cap = m[1]; } continue; }
      try {
        const a = JSON.parse('[' + m[2] + ']');
        if (a.length < 5 || !a.every(x => typeof x === 'string')) continue;
        let id = 'm-' + codice(cap + '|' + a[0]); while (visti[id]) id += 'z'; visti[id] = 1;
        if (a[0].length <= 170 && a.slice(1, -1).every(x => x.length <= 80)) out.push({ id, q: a[0], giusta: a[1], altre: a.slice(2, -1).slice(0, 3), e: a[a.length - 1], corso: titolo });
      } catch (e) {}
    }
    return out;
  }
  // i progressi di un corso: quali domande a scelta multipla hai sbagliato l'ultima volta, e quando hai studiato l'ultima volta
  function progressiDi(chiave) {
    const out = { sbagliate: {}, quante: 0, ultimo: 0 };
    try {
      const s = JSON.parse(localStorage.getItem(chiave) || 'null'), prog = s && s.prog && typeof s.prog === 'object' ? s.prog : {};
      for (const id in prog) { const r = prog[id]; if (!r || typeof r !== 'object') continue; if (+r.t > out.ultimo) out.ultimo = +r.t; if (id.charAt(0) === 'm' && id.charAt(1) === '-' && typeof r.r === 'string' && r.r.slice(-1) === '0') { out.sbagliate[id] = 1; out.quante++; } }
    } catch (e) {}
    return out;
  }
  const corsiConProgressi = () => ((window.CATALOGO || {}).corsi || []).filter(c => c && c.href && c.progressi && c.progressi.chiave);
  // l'ultimo corso in cui hai studiato (per tornarci quando le corse sono finite)
  function ultimoCorso() { let meglio = null, quando = 0; corsiConProgressi().forEach(c => { const u = progressiDi(c.progressi.chiave).ultimo; if (u > quando) { quando = u; meglio = c; } }); return meglio; }
  function conCatalogo() {
    if (window.CATALOGO) return Promise.resolve();
    return new Promise(fatto => { const s = document.createElement('script'); s.src = new URL('catalogo.js', BASE).href; s.onload = s.onerror = () => fatto(); document.head.appendChild(s); });
  }
  // il corso da cui pescare: uno di quelli in cui ti sei allenato (piu' esercizi, piu' probabile), altrimenti uno a caso
  function scegliCorso() {
    if (senzaLimite()) return { href: 'corsi/fisica/index.html', titolo: 'Fisica', chiave: 'fisica-allenamento-v1' };      // nell'anteprima c'e' un corso solo
    const aCaso = (lista, peso) => { let tot = 0; const p = lista.map(c => { const x = peso(c) || 0; tot += x; return x; }); if (!(tot > 0)) return null; let k = Math.random() * tot; for (let i = 0; i < lista.length; i++) { k -= p[i]; if (k <= 0) return lista[i]; } return lista[lista.length - 1]; };
    const forma = c => ({ href: c.href, titolo: c.titolo, chiave: c.progressi.chiave });
    // prima i corsi in cui hai domande sbagliate da rivedere: piu' ne hai, piu' e' probabile che esca quello
    const conErrori = aCaso(corsiConProgressi(), c => progressiDi(c.progressi.chiave).quante);
    if (conErrori) return forma(conErrori);
    let studiati = [];
    try { studiati = (window.CortexProfilo ? window.CortexProfilo.spille() : []).filter(s => s.corso && s.fatti > 0 && s.href); } catch (e) {}
    const st = aCaso(studiati, x => x.fatti);
    if (st) { const c = corsiConProgressi().find(x => x.href === st.href); return { href: st.href, titolo: st.nome, chiave: c ? c.progressi.chiave : '' }; }
    let tutti = (window.CATALOGO && window.CATALOGO.corsi) || [];
    const primi = tutti.filter(c => c.anno === 0); if (primi.length) tutti = primi;          // chi non ha ancora studiato qui parte dal semestre filtro
    if (tutti.length) { const c = tutti[Math.floor(Math.random() * tutti.length)]; return { href: c.href, titolo: c.titolo, chiave: c.progressi && c.progressi.chiave || '' }; }
    return { href: 'corsi/fisica/index.html', titolo: 'Fisica', chiave: 'fisica-allenamento-v1' };
  }
  function caricaDomande() {
    if (attesaDomande) return attesaDomande;
    const leggiCorso = c => fetch(new URL(c.href, BASE).href).then(r => r.ok ? r.text() : Promise.reject(new Error('corso'))).then(t => { const d = estrai(t, c.titolo); if (!d.length) throw new Error('vuoto'); return d; });
    attesaDomande = conCatalogo().then(() => { corsoScelto = scegliCorso(); return leggiCorso(corsoScelto); }).catch(() => { corsoScelto = { href: 'corsi/fisica/index.html', titolo: 'Fisica', chiave: 'fisica-allenamento-v1' }; return leggiCorso(corsoScelto); }).then(d => { domande = d; }).catch(() => { domande = []; });
    return attesaDomande;
  }
  // la domanda salvavita: quattro volte su cinque una di quelle che nel corso hai sbagliato (se ce ne sono), altrimenti una a caso
  function unaDomanda() {
    const d = domande && domande.length ? domande : DI_RISERVA;
    if (d !== DI_RISERVA && corsoScelto && corsoScelto.chiave && Math.random() < .8) {
      const sb = progressiDi(corsoScelto.chiave).sbagliate, mie = d.filter(x => sb[x.id]);
      if (mie.length) return Object.assign({ sbagliata: true }, mie[Math.floor(Math.random() * mie.length)]);
    }
    return d[Math.floor(Math.random() * d.length)];
  }

  /* ---------- suoni: quattro note fatte al momento, spente finche' non le accendi ---------- */
  let audio = null;
  function suona(tipo) {
    if (!acceso.suoni) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const note = { salto: [[520, .07]], bonus: [[660, .07], [880, .1]], colpo: [[150, .22]], boss: [[220, .12], [220, .12], [330, .2]] }[tipo] || [];
      let t = audio.currentTime;
      note.forEach(n => { const osc = audio.createOscillator(), g = audio.createGain(); osc.type = tipo === 'colpo' ? 'sawtooth' : 'square'; osc.frequency.value = n[0]; g.gain.setValueAtTime(giradischi.vivo ? .1 : .05, t); g.gain.exponentialRampToValueAtTime(.001, t + n[1]); osc.connect(g); g.connect(audio.destination); osc.start(t); osc.stop(t + n[1]); t += n[1]; });
    } catch (e) {}
  }

  const SCHELETRO = `
<div class="cg-campo">
  <canvas class="cg-tela" width="400" height="200" role="img" aria-label="Corsa in corsia: il tuo avatar corre spingendo una barella e deve saltare gli ostacoli"></canvas>
  <div class="cg-zona cg-zona-giu" aria-hidden="true"><span>Tieni qui: abbassati</span></div><div class="cg-zona cg-zona-su" aria-hidden="true"><span>Tocca qui: salta</span></div>
  <div class="cg-hud" aria-hidden="true"><span class="cg-metri">0 m</span><span class="cg-anno"></span><span class="cg-effetti"></span></div>
  <div class="cg-boss" hidden><span data-cg="boss"></span><b><i></i></b></div>
  <p class="cg-aiuto" hidden></p>
  <p class="cg-banda" hidden></p>
  <p class="cg-guida" hidden></p>
  <div class="cg-velo cg-inizio">
    <span class="cg-edizione" hidden></span>
    <p class="cg-titolo">Corsa in corsia</p>
    <p class="cg-testo" data-cg="invito">Carico la corsia…</p>
    <div class="cg-azioni"><button type="button" class="btn-grad cg-via" disabled>Corri</button><button type="button" class="cg-sec cg-giorno">Corsa del giorno</button><button type="button" class="cg-sec cg-sessione" hidden>Sessione d'esami</button><a class="cg-sec cg-studia" hidden></a><button type="button" class="cg-sec cg-video" hidden>Guarda un video: +3 vite</button></div>
    <p class="cg-nota" data-cg="corse"></p>
  </div>
  <div class="cg-velo cg-fine" hidden>
    <p class="cg-titolo" data-cg="esito"></p>
    <p class="cg-testo" data-cg="dettagli"></p>
    <div class="cg-azioni"><button type="button" class="btn-grad cg-ancora">Corri ancora</button><button type="button" class="cg-sec cg-sfida">Sfida un amico</button><button type="button" class="cg-sec cg-cartolina">Cartolina</button><button type="button" class="cg-sec cg-altra"></button><a class="cg-sec cg-studia" hidden></a><button type="button" class="cg-sec cg-video" hidden>Guarda un video: +3 vite</button></div>
    <div class="cg-link" hidden><input type="text" readonly aria-label="Link della sfida"><button type="button" class="cg-sec cg-copia">Copia</button></div>
    <p class="cg-nota" data-cg="corse2"></p>
  </div>
  <div class="cg-velo cg-quiz" hidden role="dialog" aria-label="Domanda salvavita">
    <p class="cg-occhiello">Domanda salvavita · <span data-cg="corso"></span></p>
    <p class="cg-domanda"></p>
    <div class="cg-opzioni"></div>
    <div class="cg-tempo"><i></i></div>
    <p class="cg-spiega" hidden></p>
  </div>
  <div class="cg-velo cg-laurea" hidden role="dialog" aria-label="Laurea">
    <p class="cg-occhiello" data-cg="laurea-sopra"></p>
    <p class="cg-titolo" data-cg="laurea-titolo">Laurea!</p>
    <canvas class="cg-pergamena" width="1600" height="1000" role="img" aria-label="La tua pergamena di laurea in Corsa in corsia"></canvas>
    <label class="cg-nome"><span>Il nome sulla pergamena</span><input type="text" maxlength="28" autocomplete="off" spellcheck="false"></label>
    <div class="cg-azioni"><button type="button" class="btn-grad cg-continua">Continua in Specializzazione</button><button type="button" class="cg-sec cg-salva">Salva la pergamena</button></div>
  </div>
  <div class="cg-velo cg-pausa" hidden><p class="cg-titolo">In pausa</p><div class="cg-azioni"><button type="button" class="btn-grad cg-riprendi">Riprendi</button></div></div>
  <div class="cg-angolo"><button type="button" class="cg-tondo cg-ferma" aria-label="Pausa" title="Pausa"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3v10M11 3v10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button><button type="button" class="cg-tondo cg-esci" aria-label="Esci dallo schermo intero" title="Esci dallo schermo intero"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2v4H2M14 6h-4V2M10 14v-4h4M2 10h4v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
</div>
<div class="cg-tasti"><button type="button" class="cg-giu">Abbassati</button><button type="button" class="cg-su">Salta</button></div>
<div class="cg-sotto"><span data-cg="stato"></span><span data-cg="record"></span><span class="cg-audio"><button type="button" class="cg-musica" aria-pressed="false">Musica: no</button><button type="button" class="cg-suoni" aria-pressed="false">Suoni: no</button></span></div>`;

  function monta(el) {
    if (el.__corsa) return el.__corsa;
    el.classList.add('cg'); el.innerHTML = SCHELETRO;
    const $ = s => el.querySelector(s), dato = n => el.querySelector('[data-cg="' + n + '"]');
    const tela = $('.cg-tela'), ctx = tela.getContext('2d');
    let larg = 400, sprite = null, fondi = null, corpi = null;     // corpi: i boss gia' montati, pronti da disegnare
    let fase = 'carica';                       // carica, attesa, corsa, pausa, quiz, fine
    let w = null, modo = { tipo: 'libera' }, ultimo = 0, accumulo = 0, tHud = 0, tBanda = 0, tQuiz = 0, punti = 0;
    const tasti = { giu: false, su: false }, coda = [];
    const ditoGrosso = !!(window.matchMedia && window.matchMedia('(pointer:coarse)').matches);
    const laterali = () => el.classList.contains('cx-pieno') && el.classList.contains('cx-tocco');     // a schermo intero su un telefono: a sinistra ci si abbassa, a destra si salta
    // un segnale per il resto della pagina: 'via' quando parte una corsa, 'fine' quando finisce (li' si puo' agganciare un annuncio fra una corsa e l'altra)
    const segnala = (stato, metri) => { try { document.dispatchEvent(new CustomEvent('cortex:corsa', { detail: { stato, metri: metri || 0 } })); } catch (e) {} };
    let fattore = 1;                             // sugli schermi stretti si vede meno strada: li' si corre un po' piu' piano
    const corre = m => vel(m) * fattore * (w.caffe > 0 ? 1.35 : 1);
    const stazione = () => Math.min(larg - GIOC_CX - 56, 400);     // dove si piazza il boss: a quanti pixel dalla colonna del giocatore
    // spille e missioni del sito guardano il salvataggio del gioco: a fine corsa (e alla laurea) glielo si fa sapere
    const alProfilo = () => { try { if (window.CortexProfilo && window.CortexProfilo.dalGioco) window.CortexProfilo.dalGioco(); } catch (e) {} };
    let giustaOra = '', natale = false, vuoleGuida = false;     // natale: l'edizione di dicembre e' in corso · vuoleGuida: la prossima corsa e' quella guidata
    giradischi.metri = () => (w ? w.x / PXM : 0);          // la musica accelera un poco insieme alla corsa
    // solo nell'anteprima: si puo' scegliere un boss da provare, e la corsa parte poco prima di lui
    const diProva = () => { if (!senzaLimite()) return null; let id = ''; try { id = localStorage.getItem('anteprima-boss') || ''; } catch (e) {} const b = BOSS.find(x => x.id === id); return id === 'laurea' ? { da: LAUREA_M - 70, nome: 'la laurea' } : b ? { da: BOSS_M - 70, boss: id, nome: b.nome } : null; };
    giradischi.lento = () => (w && fase === 'corsa' && w.camomilla > 0 ? .78 : 1);      // con la camomilla rallenta anche la musica

    /* --- misure: i pixel di gioco diventano 1, 2 o 3 pixel dello schermo, mai una via di mezzo --- */
    function misura() {
      const campo = $('.cg-campo'), cssW = Math.max(280, Math.round(campo.clientWidth || 400)), cssH = campo.clientHeight;
      if (el.classList.contains('cx-pieno') && cssH > 120) {
        // a schermo intero il campo riempie tutto lo schermo: il mondo resta alto ALT e si vede tanta strada quanta ne sta nella forma dello schermo
        // (sugli schermi meno larghi la corsa va un po' piu' piano, come sul telefono in verticale: vedi «fattore»). Solo su uno schermo piu' alto
        // che largo (una finestra stretta del computer) il campo resta in mezzo, per non scendere sotto i 280 pixel di strada
        const s = Math.min(cssH / ALT, cssW / 280);
        larg = Math.round(cssW / s); tela.width = larg; tela.height = ALT; tela.style.height = Math.round(ALT * s) + 'px';
      } else {
        const scala = Math.max(1, Math.floor(cssW / 340));
        larg = Math.round(cssW / scala); tela.width = larg; tela.height = ALT; tela.style.height = (ALT * scala) + 'px';
      }
      fattore = Math.min(1, Math.max(.9, larg / 430));
      ctx.imageSmoothingEnabled = false; disegna();
    }

    /* --- una corsa: tutto lo stato sta qui --- */
    function nuovoMondo(seme, opz) {
      const b = casuale(seme ^ 0x9E3779B9), da = opz && opz.da ? opz.da * PXM : 0, ses = !!(opz && opz.sessione);
      return { seme, rnd: casuale(seme), rndB: b, rndS: casuale(seme ^ 0x51ED270B), x: da, t: 0, y: 0, vy: 0, aTerra: true, giu: false, buffer: 0, ost: [], bonus: [], pezzi: [],
        prossimoX: da + (ses ? 420 : 760), prossimoBonusX: ses ? Infinity : da + 4200 + b() * 2400, bossN: Math.floor((da / PXM + 45) / BOSS_M), boss: null, inArrivo: [], uscita: null, battuti: [], incontrati: [], elenco: [], fatti: 0, sacco: [], ultimoBoss: -1,
        forza: (opz && opz.boss) || null, sessione: ses, prova: false, amb: ambDi(da / PXM), tappa: tappaDi(da / PXM), notte: false, scudo: false, vaccini: 0, caffe: 0, maschera: 0, adrenalina: 0, bis: false, camomilla: 0, invinc: 0, salvavita: false,
        laureato: false, guida: null, chiusura: 0, t0: 0,
        conta: { bonus: 0, caffe: 0, salti: 0, salvata: 0 } };                      // conta: cio' che serve alle missioni e al riepilogo
    }

    /* --- i nemici che si muovono ---
       Ogni nemico ha un punto X della corsia in cui incrocia il giocatore. Dove si trova prima di arrivarci dipende solo dai secondi che
       mancano a quell'incrocio (t): cosi' gli attacchi restano gli stessi per chiunque ripeta il percorso, su qualunque schermo. */
    const quotaBassa = h => TERRA_Y - h - 1, quotaAlta = h => TERRA_Y - 36 - h;
    const liscio = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
    function quota(o, t) {
      const giu = quotaBassa(o.h), su = quotaAlta(o.h);
      // chi rimbalza: se e' destinato a passare sopra la testa continua a saltare alto; se arriva basso i rimbalzi si smorzano, e lo si vede
      if (o.mov === 'rimbalza') {
        const f = o.ferma || 0;
        if (!f) return giu - o.A * (o.apice ? 1 : Math.min(1, .15 + Math.max(0, t) / .4)) * Math.abs(Math.sin(Math.PI * (t + (o.apice ? o.P / 2 : 0)) / o.P));      // le lattine dei boss
        // nella corsa normale l'ultimo tratto (f secondi) non inganna: chi arriva basso ha gia' smesso di rimbalzare e rotola a terra,
        // chi passa sopra la testa sta facendo un ultimo balzo lungo e alto
        if (!o.apice) { const tt = Math.max(0, t - f); return giu - o.A * Math.min(1, tt / .5) * Math.abs(Math.sin(Math.PI * tt / o.P)); }
        const F = f + .25;
        return t < F ? giu - 108 * Math.max(0, 1 - (t / F) * (t / F)) : giu - o.A * Math.abs(Math.sin(Math.PI * (t - F) / o.P));
      }
      if (o.mov === 'onda') return (giu + su) / 2 + (giu - su) / 2 * Math.cos(2 * Math.PI * Math.max(0, t - (o.ferma || 0)) / o.P) * (o.alto ? -1 : 1);      // negli ultimi secondi (ferma) e' gia' alla quota a cui passera', e ci resta
      if (o.mov === 'finta') {               // cambia quota in volo: una volta, o due (va e torna)
        const fin = o.alto ? su : giu, altra = o.alto ? giu : su, a = liscio((t - o.quando) / .14);
        return fin + (altra - fin) * (o.cambi === 2 ? a - liscio((t - o.quando - .34) / .14) : a);
      }
      return o.alto ? su : giu;
    }
    function aggiorna(o) {
      const vr = vel(o.X / PXM) * fattore, u = o.X - w.x, t = u / vr;
      o.t = t;
      if (o.mov === 'raggio') { o.avviso = t > 0 && t <= o.prima; o.via = t <= 0 && t >= -o.dura; if (t < -o.dura) o.morto = true; return; }
      if (!o.boss) {
        if (o.mov === 'scappa') {               // ti precede per un po' (resta quasi alla stessa distanza), poi si ferma: da li' e' un ostacolo fermo
          const u1 = o.fermo * vr, u2 = u1 + o.fuga * vr;
          o.inFuga = u > u1 && u <= u2; o.x = w.x + (u <= u1 ? u : u <= u2 ? u1 + (u - u1) * .12 : u1 + (u2 - u1) * .12 + (u - u2)); o.y = quotaBassa(o.h); return;
        }
        if (o.mov === 'cade') {                 // cade dall'alto nel punto X e ci resta: finche' e' in aria si vede la sua ombra a terra
          o.inVolo = t > o.atterra; o.x = o.X; const s = Math.min(1, (t - o.atterra) / .45);
          o.y = quotaBassa(o.h) - (o.inVolo ? (TERRA_Y + 24) * s * s : 0); return;
        }
        if (o.mov === 'agguato') {              // sta fermo piu' in la', poi parte di scatto verso il giocatore (prima trema, per avvisare)
          const u1 = Math.min(o.scatto * vr, .62 * (larg - GIOC_CX) / o.k);        // parte quando e' gia' ben dentro lo schermo: prima lo si vede fermo
          o.pronto = u > u1 && u < u1 + .34 * vr; o.x = w.x + (u > u1 ? o.k * u1 + (u - u1) : o.k * u); o.y = quotaBassa(o.h); return;
        }
        o.x = w.x + o.k * u; o.y = quota(o, t); return;
      }
      // i colpi dei boss: prima fermi "in mano" (cosi' si vede a che quota partiranno), poi in volo per tv secondi
      const D = stazione() - o.fronte - o.w - 2, Dr = 400 - o.fronte - o.w - 2;
      let tv = o.tv, prima = o.prima;
      if ((o.mov === 'dritto' || o.mov === 'rimbalza') && D < Dr) { tv = o.tv * D / Dr; prima += o.tv - tv; }     // questi colpi volano alla stessa velocita' su ogni schermo: dove il boss e' piu' vicino restano piu' a lungo "in mano"
      o.tvE = tv; o.inMano = t > tv && t <= tv + prima; o.via = t <= tv; o.inVolo = false;
      if (t > tv) { o.x = w.x + D; o.y = o.mov === 'lancio' ? o.yMano : quota(o, tv); return; }
      if (o.mov === 'lancio') {               // una parabola che finisce a terra davanti al giocatore: da li' in poi resta ferma dov'e'
        const tL = Math.min(o.atterra, Math.max(.22, (D - 44) / vr)), giu = quotaBassa(o.h);      // atterra sempre fra il boss e il giocatore
        if (t > tL) { const s = (t - tL) / (o.tv - tL); o.x = w.x + tL * vr + (D - tL * vr) * s; o.y = giu + (o.yMano - giu) * s - o.arco * 4 * s * (1 - s); o.inVolo = true; }
        else { o.x = o.X; o.y = giu; }
        return;
      }
      o.x = w.x + D * t / tv; o.y = quota(o, t);
    }

    /* --- la corsia: nemici, combinazioni e boss nascono da qui, in ordine di distanza --- */
    const uno = lista => lista[Math.floor(w.rnd() * lista.length)];
    function nemico(tipo, X, extra) {
      const a = ARTE[tipo];
      return Object.assign({ tipo, n: Math.floor(w.rnd() * (VARIANTI[tipo] || 1)), X, x: X, w: a.w, h: a.h, y: TERRA_Y - a.h, virus: !!a.virus }, extra || {});
    }
    function inAria(amb, X) {
      const q2 = w.rnd(), o = nemico(q2 < .4 ? 'virus' : q2 < .65 ? 'notifica' : uno(amb.aria), X);
      o.alto = true; o.y = quotaAlta(o.h); return o;
    }
    function lungo(amb, X) { const o = nemico(amb.lungo, X); o.alto = true; o.y = quotaAlta(o.h); return o; }
    // mette un nemico (o una combinazione) a partire da X e dice dove si puo' mettere il prossimo
    function unNemico(X, mx, amb, v) {
      const r = w.rnd, scelte = [[46, 'terra']];
      if (mx >= 60) scelte.push([24, 'aria']);
      if (mx >= 180) scelte.push([7, 'alto']);
      if (mx >= 220) scelte.push([mx < 800 ? 9 : 14, 'combo']);
      if (mx >= 260) scelte.push([8, 'corsa']);
      if (mx >= 330) scelte.push([6, 'lungo']);
      const presto = mx < 800;                                    // i primi incontri con i nemici a zigzag sono piu' radi
      if (mx >= 380) scelte.push([presto ? 4 : 7, 'rimb']);
      if (mx >= 450) scelte.push([presto ? 4 : 6, 'onda']);
      if (mx >= 520) scelte.push([presto ? 3 : 5, 'tuffo']);
      if (mx >= 240) scelte.push([6, 'pozza']);
      if (mx >= 300) scelte.push([5, 'scappa']);
      if (mx >= 420) scelte.push([5, 'cade']);
      if (mx >= 480) scelte.push([presto ? 3 : 4, 'sale']);
      if (mx >= 560) scelte.push([5, 'branco']);
      if (mx >= 700) scelte.push([4, 'agguato']);
      let tot = 0; scelte.forEach(s => { tot += s[0]; });
      let k = r() * tot, cosa = 'terra';
      for (const s of scelte) { k -= s[0]; if (k < 0) { cosa = s[1]; break; } }
      let fin = X, extra = 0;
      // chi si muove a zigzag smette di farlo un po' prima di arrivare: 'ferma' = da quanti secondi prima dell'incrocio vola dritto alla sua quota.
      // All'inizio e' tanto (sette decimi) e il nemico si avvicina piano; piu' avanti il margine si accorcia, ma resta sempre il tempo di reagire
      const ferma = mx <= 800 ? .7 : mx >= 3000 ? .45 : .7 - .25 * (mx - 800) / 2200, dopo = v * (presto ? .3 : .15);
      // chi cambia quota mentre arriva (zigzag, rimbalzi, finte) ha un po' piu' di margine degli altri: si ferma alla sua quota otto
      // centesimi prima (fz) e arriva un filo piu' piano (kz, da 1,05 a 1,15 volte la corsia invece che da 1,1 a 1,25)
      const fz = ferma + .08, kz = mx <= 800 ? 1.05 : Math.min(1.15, 1.05 + .1 * (mx - 800) / 1200), quando = Math.max(.5, fz - .08);
      const metti = o => { w.ost.push(o); fin = Math.max(fin, o.X + o.w); return o; };
      if (cosa === 'terra') {
        const piccolo = mx < 150 ? amb.terra.slice().sort((p1, p2) => ARTE[p1].w * ARTE[p1].h - ARTE[p2].w * ARTE[p2].h)[0] : null;      // i primi metri sono per prendere la mano
        const o = metti(nemico(piccolo || uno(amb.terra), X)), a = ARTE[o.tipo];
        if (mx > 600 && a.w <= 20 && r() < .25) { o.doppio = true; o.w = a.w * 2 + 2; fin = X + o.w; }
      }
      else if (cosa === 'aria') { metti(inAria(amb, X)); extra = v * .08; }
      else if (cosa === 'alto') { metti(nemico(uno(amb.alti), X)); extra = v * .06; }
      else if (cosa === 'corsa') { metti(nemico(uno(amb.corsa), X, { mov: 'corre', k: 1.6 })); extra = v * .2; }
      else if (cosa === 'lungo') { metti(lungo(amb, X)); extra = v * .12; }
      else if (cosa === 'rimb') { const apice = r() < .5; metti(nemico(uno(amb.rimb), X, { mov: 'rimbalza', k: kz, P: .56, A: 62, apice, ferma: fz })); extra = dopo; }
      else if (cosa === 'onda') { const alto = r() < .5; metti(nemico(uno(amb.onda), X, { mov: 'onda', k: kz, P: .8, alto, ferma: fz })); extra = dopo; }
      else if (cosa === 'tuffo') { metti(nemico(uno(amb.tuffo), X, { mov: 'finta', k: kz, cambi: 1, quando, alto: false })); extra = dopo; }
      else if (cosa === 'sale') { metti(nemico(uno(amb.sale), X, { mov: 'finta', k: kz, cambi: 1, quando, alto: true })); extra = dopo; }
      else if (cosa === 'pozza') { metti(nemico('pozza', X, { n: amb.pozza })); extra = v * .08; }
      else if (cosa === 'scappa') { X = Math.round(X + v); fin = X; metti(nemico(uno(amb.scappa), X, { mov: 'scappa', fermo: ferma + .15, fuga: 1.1 })); extra = v * .1; }       // davanti gli serve strada libera, per non incrociare l'ostacolo di prima
      else if (cosa === 'cade') { metti(nemico(uno(amb.cade), X, { mov: 'cade', atterra: Math.max(.45, ferma - .05) })); extra = v * .1; }
      else if (cosa === 'agguato') { metti(nemico(uno(amb.corsa), X, { mov: 'agguato', k: 1.5, scatto: ferma + .15 })); extra = v * .2; }
      else if (cosa === 'branco') { const quanti = mx < 1500 ? 2 : 3, passo2 = Math.round(v * .1); for (let i = 0; i < quanti; i++) metti(nemico(amb.branco, X + i * passo2, { mov: 'corre', k: 1.45 })); extra = v * .2; }
      else {
        const possibili = COMBO.filter(c => mx >= c.da), c = possibili[Math.floor(r() * possibili.length)];
        const basse = amb.terra.filter(t => ARTE[t].w <= 36 && ARTE[t].h <= 34);
        c.v.forEach(p => {
          const x = Math.round(X + p[0] * v);
          if (p[1] === 't') metti(nemico(uno(basse.length ? basse : amb.terra), x));
          else if (p[1] === 'a') metti(inAria(amb, x));
          else if (p[1] === 'A') metti(nemico(uno(amb.alti), x));
          else if (p[1] === 'P') metti(nemico('pozza', x, { n: amb.pozza }));
          else metti(lungo(amb, x));
        });
        extra = v * .1;
      }
      return fin + v * .66 + 32 + extra + r() * v * (mx < 150 ? .9 : .55);
    }
    // i boss escono da un sacchetto rimescolato: a caso, ma mai lo stesso due volte finche' non sono passati tutti e dieci
    const ULTIMO = BOSS.findIndex(b => b.id === 'commissione');      // la Commissione chiude la laurea: prima dei 10 000 metri non esce dal sacchetto
    function prossimoBoss(k) {
      if (w.forza) { const f = BOSS.find(b => b.id === w.forza); if (f) return f; }
      if (w.sessione) return BOSS[Math.min(w.fatti, BOSS.length - 1)];           // sessione d'esami: tutti e dieci, dal piu' facile al piu' difficile
      if (k * BOSS_M === LAUREA_M) { w.ultimoBoss = ULTIMO; return BOSS[ULTIMO]; }
      if (!w.sacco.length) {
        w.sacco = BOSS.map((b, i) => i).filter(i => i !== ULTIMO || k * BOSS_M > LAUREA_M);
        for (let i = w.sacco.length - 1; i > 0; i--) { const j = Math.floor(w.rndS() * (i + 1)), t = w.sacco[i]; w.sacco[i] = w.sacco[j]; w.sacco[j] = t; }
        if (w.sacco[w.sacco.length - 1] === w.ultimoBoss) w.sacco.unshift(w.sacco.pop());
      }
      w.ultimoBoss = w.sacco.pop(); return BOSS[w.ultimoBoss];
    }
    function creaBoss(k, x0) {
      const v = vel(x0 / PXM), def = prossimoBoss(k), g = def.grado, n = w.fatti++;
      const ritmo = Math.max(.86, 1 - .035 * n), tv0 = [0, .78, .66, .56, .5][g], prima0 = [0, .5, .42, .36, .32][g];
      let X = x0 + v * 2, primo = 0, ultimo = '';                 // ultimo: 's' = l'attacco prima voleva un salto, 'g' = voleva stare giu'
      def.mosse(w.rnd, n).forEach(m => {
        const raggio = m.mov === 'raggio', salto = raggio ? !m.alto : (!m.alto && !m.apice), sotto = !!m.alto;
        let dt = m.dt;
        if (dt > .25) {                                            // (sotto i .25 e' il secondo di una coppia: si salta insieme al primo)
          dt *= ritmo;
          if (ultimo === 's' && salto) dt = Math.max(dt, .76);      // dopo un salto serve il tempo di tornare a terra
          else if (ultimo === 's' && sotto) dt = Math.max(dt, .52);
          else if (ultimo === 'g' && salto) dt = Math.max(dt, .48);
          else if (ultimo === 's' || salto) dt = Math.max(dt, .5);
        }
        X = Math.round(X + dt * v); if (!primo) primo = X;
        if (raggio) { w.ost.push({ tipo: 'raggio', mov: 'raggio', boss: true, n: 0, X, x: X, y: 0, w: 0, h: 0, alto: !!m.alto, dura: m.dura, prima: m.avviso || .6, via: false }); X = Math.round(X + m.dura * v); }
        else {
          const a = ARTE[m.tipo];
          w.ost.push({ tipo: m.tipo, n: m.n || 0, boss: true, X, x: X, y: 0, w: a.w, h: a.h, mov: m.mov || 'dritto', alto: !!m.alto, apice: !!m.apice, virus: !!a.virus,
            tv: m.tv || tv0, prima: m.prima || prima0, P: m.P, A: m.A, quando: m.quando, cambi: m.cambi, atterra: m.atterra, arco: m.arco || 46, yMano: TERRA_Y - def.mano, fronte: def.fronte, via: false });
        }
        ultimo = salto ? 's' : sotto ? 'g' : '';
      });
      w.bossN = k; w.elenco.push(def.id);
      const nb = { def, k, x0, primo, fine: Math.round(X + v * .7), detto: false, laurea: !w.sessione && !w.forza && k * BOSS_M === LAUREA_M };
      if (w.boss) w.inArrivo.push(nb); else w.boss = nb;                    // nella sessione d'esami il prossimo nasce quando quello di prima e' ancora in scena
      w.prossimoX = nb.fine + Math.round(v * (w.sessione ? 2.2 : 1.2));
    }
    function genera() {
      while (w.prossimoX < w.x + larg + 280) {
        const mx = w.prossimoX / PXM, k = Math.floor((mx + 45) / BOSS_M);
        if (w.sessione) { if (w.fatti >= BOSS.length) { w.prossimoX = Infinity; break; } creaBoss(w.fatti + 1, w.prossimoX); continue; }       // solo boss, uno dopo l'altro
        if (k > w.bossN) { creaBoss(k, k * BOSS_M * PXM); continue; }
        w.prossimoX = Math.round(unNemico(w.prossimoX, mx, AMBIENTI[ambDi(mx)], vel(mx)));
      }
      while (w.prossimoBonusX < w.x + larg + 90) {
        const b = w.boss; let x = w.prossimoBonusX;
        if (w.ost.some(o => o.alto && !o.boss && o.X > x - 90 && o.X < x + 90)) x += 130;          // mai sopra un ostacolo da schivare abbassandosi
        if (!(b && x > b.x0 - 500 && x < b.fine + 700)) w.bonus.push({ tipo: tipoBonus(w.rndB()), x, y: TERRA_Y - 92 });
        w.prossimoBonusX += 5200 + w.rndB() * 3600;
      }
    }

    const tipoBonus = q2 => q2 < .24 ? 'caffe' : q2 < .46 ? 'camice' : q2 < .62 ? 'mascherina' : q2 < .74 ? 'vaccino' : q2 < .87 ? 'adrenalina' : 'camomilla';
    /* --- i nemici ad altezza di testa ---
       Cambia direzione solo chi lampeggia: chi ondeggia, chi rimbalza e chi fa una finta. Partono da destra, cambiano quota mentre
       arrivano e a meta' strada si fermano alla quota a cui passeranno; lampeggiano per tutto il tragitto, cosi' si riconoscono subito.
       Tutti gli altri volano dritti: si passano abbassandosi (o, con il salto giusto, saltandoli). Quelli appesi al soffitto (neon,
       filamento, fibrina) non si muovono, ma hanno l'ingombro fino in cima (si vedono i fili): non si saltano.
       I colpi dei boss seguono le regole di ogni boss (le lattine rimbalzano fino all'ultimo, le spore ondeggiano): fra loro lampeggia
       solo chi fa una finta, finche' non cambia quota */
    const APPESI = { neon: [9, 74, '#7C88A8'], filamento: [12, 70, '#5E7FA8'], fibrina: [10, 70, '#B89A6E'] };
    const lampeggiaChi = o => !o.morto && (o.boss ? o.mov === 'finta' && o.t > o.quando + .14 : (o.mov === 'onda' || o.mov === 'rimbalza' || o.mov === 'finta') && o.t > 0);
    /* --- urti --- */
    const tocca = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    // l'ingombro del giocatore: il medico (dietro) e la barella con il paziente (davanti)
    const scatole = () => w.giu
      ? [{ x: w.x - 25, y: TERRA_Y - 28, w: 12, h: 27 }, { x: w.x - 7, y: TERRA_Y - 26, w: 29, h: 25 }]
      : [{ x: w.x - 26, y: TERRA_Y - 44 + w.y, w: 12, h: 43 }, { x: w.x - 7, y: TERRA_Y - 26 + w.y, w: 29, h: 25 }];
    function scoppia(o) {
      o.morto = true;
      const px = o.mov === 'raggio' ? w.x : o.x + o.w / 2, py = o.mov === 'raggio' ? TERRA_Y - 30 : o.y + o.h / 2;
      for (let i = 0; i < 6; i++) w.pezzi.push({ x: px, y: py, vx: (Math.random() - .3) * 160, vy: -60 - Math.random() * 140, t: .5 });
    }
    function collisioni() {
      const io = scatole();
      const presa = { x: w.x - 32, y: io[0].y - 6, w: 62, h: 52 };
      for (const b of w.bonus) if (!b.preso && tocca(presa, { x: b.x, y: b.y, w: ARTE[b.tipo].w, h: ARTE[b.tipo].h })) {
        b.preso = true; suona('bonus'); w.conta.bonus++;
        if (b.tipo === 'caffe') { w.caffe = 5; w.conta.caffe++; annuncia('Caffè', 'Per 5 secondi travolgi tutto'); }
        else if (b.tipo === 'adrenalina') { w.adrenalina = 8; annuncia('Adrenalina', 'Per 8 secondi puoi saltare una seconda volta in aria'); }
        else if (b.tipo === 'camomilla') { w.camomilla = 6 * LENTO * TEMPO; annuncia('Camomilla', 'Per 6 secondi tutto rallenta'); }
        else if (b.tipo === 'camice') { w.scudo = true; annuncia('Camice di piombo', 'Assorbe il prossimo colpo'); }
        else if (b.tipo === 'mascherina') { w.maschera = 10; annuncia('Mascherina', '10 secondi immune a virus e batteri'); }
        else { w.vaccini = Math.min(2, w.vaccini + 1); annuncia('Vaccino', 'Ferma il prossimo virus che ti tocca'); }
      }
      for (const o of w.ost) {
        if (o.morto || o.via === false || o.inVolo) continue;
        let colpito;
        if (o.mov === 'raggio') { const y1 = o.alto ? TERRA_Y - 58 : TERRA_Y - 9, y2 = o.alto ? TERRA_Y - 36 : TERRA_Y; colpito = io.some(b => b.y < y2 && b.y + b.h > y1); }
        else { if (o.x - w.x > 70 || o.x + o.w < w.x - 70) continue; const z = APPESI[o.tipo] && o.alto ? { x: o.x + 3, y: -200, w: o.w - 6, h: o.y + o.h + 200 } : { x: o.x + 3, y: o.y + 3, w: o.w - 6, h: o.h - 3 }; colpito = io.some(b => tocca(b, z)); }
        if (!colpito) continue;
        if (w.urti) { if (w.urti.indexOf(o) < 0) w.urti.push(o); continue; }      // (le prove: si segna l'urto e la corsa va avanti)
        if (o.lez) { o.X = o.x = Math.round(w.x + 600); if (w.guida) w.guida.riprova = o.lez; w.invinc = Math.max(w.invinc, .5); suona('colpo'); continue; }      // nella corsa guidata non ci si fa male: l'ostacolo torna davanti e si riprova
        if (w.caffe > 0) { scoppia(o); continue; }
        if (w.invinc > 0) continue;
        if (o.virus && w.maschera > 0) { scoppia(o); continue; }
        if (o.virus && w.vaccini > 0) { w.vaccini--; scoppia(o); continue; }
        if (w.scudo) { w.scudo = false; w.invinc = 1.2; scoppia(o); suona('colpo'); continue; }
        suona('colpo');
        if (!w.salvavita) { w.salvavita = true; apriQuiz(o); } else finisci();
        return;
      }
    }

    function salta() {
      if (!w.aTerra) {
        // con l'adrenalina in aria si puo' saltare una seconda volta
        if (w.adrenalina > 0 && !w.bis) { w.bis = true; w.vy = SALTO * .92; w.buffer = 0; w.conta.salti++; suona('salto'); for (let i = 0; i < 5; i++) w.pezzi.push({ x: w.x - 14 + i * 7, y: TERRA_Y - 3 + w.y, vx: -70 + i * 35, vy: 30, t: .28 }); return; }
        w.buffer = .12; return;
      }
      w.vy = SALTO; w.aTerra = false; w.y = -.01; w.buffer = 0; w.bis = false; w.conta.salti++; suona('salto');
    }
    function molla() { tasti.su = false; }
    function passo(dt) {
      const m = w.x / PXM;
      if (w.chiusura && w.x > w.chiusura) { finisci(); return; }           // sessione d'esami finita: la corsa si chiude da sola
      w.x += corre(m) * dt; w.t += dt;
      if (w.buffer > 0) w.buffer -= dt;
      if (!w.aTerra) {
        w.vy += GRAV * (tasti.giu ? 2.3 : 1) * dt; w.y += w.vy * dt;
        if (!tasti.su && w.vy < TAGLIO && w.y <= SALTO_MIN && !(w.guida && w.guida.o && w.guida.o.lez === 1)) w.vy = TAGLIO;      // (nella prima lezione anche un tocco breve fa il salto pieno)
        if (w.y < -122) { w.y = -122; if (w.vy < 0) w.vy = 0; }               // il soffitto: con il doppio salto ci si arriva
        if (w.y >= 0) { w.y = 0; w.vy = 0; w.aTerra = true; if (w.buffer > 0) salta(); }
      }
      w.giu = w.aTerra && tasti.giu;
      if (w.caffe > 0) { w.caffe = Math.max(0, w.caffe - dt); if (!w.caffe) w.invinc = Math.max(w.invinc, 1); }          // finito il caffe' resta un attimo per rimettersi in riga
      if (w.maschera > 0) w.maschera = Math.max(0, w.maschera - dt);
      if (w.adrenalina > 0) w.adrenalina = Math.max(0, w.adrenalina - dt);
      if (w.camomilla > 0) w.camomilla = Math.max(0, w.camomilla - dt);
      if (w.invinc > 0) w.invinc = Math.max(0, w.invinc - dt);
      genera();
      for (const o of w.ost) if (o.mov && !o.morto) aggiorna(o);
      // la mappa cambia ogni 750 metri, l'anno ogni 1000: l'anno nuovo arriva insieme a un boss, e lo si annuncia quando il boss e' battuto
      const a = ambDi(m), inScena = !!(w.boss && w.boss.detto) || w.sessione;
      if (a !== w.amb) { w.amb = a; if (!inScena) annuncia(AMBIENTI[a].nome, nomeTappa(w.tappa)); }
      // l'anno nuovo comincia quando l'esame e' passato: finche' il boss dei mille metri e' in scena si resta in quello vecchio
      const tp = tappaDi(m);
      if (tp !== w.tappa && !inScena) { w.tappa = tp; annuncia(nomeTappa(tp), ''); }
      if (w.guida) {                                                          // la corsa guidata: quale lezione viene adesso
        const G = w.guida, o = w.ost.find(z => z.lez && !z.morto && z.X + z.w + 70 > w.x) || null;
        if (o !== G.o || (o && o.X !== G.X)) { G.o = o; G.X = o ? o.X : 0; if (o) { const v = corre(m); G.ideale = o.alto ? 22 / v + .3 : T_SALTO / 2 - (o.w / 2 + 2) / v; } }
        if (!o) { w.guida = null; w.prossimoX = Math.round(w.x + 760); const s = leggi(); s.guidata = true; scrivi(s); annuncia('Ora tocca a te', 'Buona corsa'); }      // da qui la corsia si riempie come in ogni corsa
      }
      const n = Math.floor(m / TURNO_M) % 2 === 1;
      if (n !== w.notte) { w.notte = n; if (!w.boss || !w.boss.detto) annuncia(n ? 'Turno di notte' : 'Turno di giorno', n ? 'Luci basse: occhi aperti' : ''); }
      const b = w.boss;
      if (b) {
        if (!b.detto && w.x > b.x0 - 240) { b.detto = true; w.incontrati.push(b.def.id); coda.length = 0; tBanda = 1; annuncia(b.def.nome, b.laurea ? 'Seduta di laurea: è l\'ultimo esame' : w.sessione ? 'Esame ' + (w.battuti.length + 1) + ' di ' + BOSS.length : 'Boss ' + GRADI[b.def.grado], 2300); suona('boss'); musicaCambia('boss'); }     // il boss si presenta subito: gli altri annunci gli cedono il posto
        if (w.x > b.fine) {
          w.boss = w.inArrivo.shift() || null; w.battuti.push(b.def.id); w.uscita = { def: b.def, x: w.x };
          const tutti = w.sessione && w.battuti.length >= BOSS.length;
          annuncia(b.def.nome + ': battuto', w.sessione ? 'Esame ' + w.battuti.length + ' di ' + BOSS.length + ' superato' : 'Boss ' + GRADI[b.def.grado] + ' superato'); suona('bonus');
          if (!w.sessione) { w.tappa = tp; if (!b.laurea) annuncia(nomeTappa(tp), 'Esame superato'); }
          if (!w.sessione || tutti) musicaCambia('vittoria');
          if (tutti) w.chiusura = w.x + corre(m) * 1.5;
          else w.bonus.push({ tipo: tipoBonus(w.rndB()), x: b.fine + 380, y: TERRA_Y - 92 });
          if (b.laurea) { w.laureato = true; laurea(); }
        }
      }
      collisioni();
      if (w.ost.length > 30) w.ost = w.ost.filter(o => !o.morto && (o.mov ? o.X > w.x - 900 : o.x + o.w > w.x - 140));
      if (w.bonus.length > 12) w.bonus = w.bonus.filter(z => z.x > w.x - 140);
      for (const z of w.pezzi) { z.t -= dt; z.x += z.vx * dt; z.y += z.vy * dt; z.vy += 600 * dt; }
      if (w.pezzi.length) w.pezzi = w.pezzi.filter(z => z.t > 0);
    }

    /* --- disegno --- */
    function disegnaBoss(def, cx) {
      const k = corpi && corpi[def.id]; if (!k) return;
      const trema = w.ost.some(o => o.inMano && !o.morto) ? Math.floor(w.t * 30) % 2 : 0;
      ctx.drawImage(k.t, Math.round(cx - k.t.width / 2) + trema, TERRA_Y - k.t.height + 1 - (def.vola ? 14 + Math.round(Math.sin(w.t * 4) * 3) : 0));
    }
    function disegnaRaggio(o, fin) {
      const c = ctx, y1 = o.alto ? TERRA_Y - 57 : TERRA_Y - 9, hh = o.alto ? 20 : 8;
      if (o.avviso) { if (Math.floor(w.t * 14) % 2) { c.fillStyle = 'rgba(255,224,138,.85)'; for (let a = 0; a < fin; a += 10) c.fillRect(a, y1 + (hh >> 1), 6, 1); } return; }
      if (!o.via) return;
      const f = Math.floor(w.t * 30);
      c.fillStyle = 'rgba(69,230,255,.4)'; c.fillRect(0, y1 - 2, fin, hh + 4);
      c.fillStyle = '#FFE08A'; for (let a = -((f * 7) % 12), i = f; a < fin; a += 12, i++) { c.fillRect(a, y1 + (i & 1 ? 1 : hh - 4), 6, 3); c.fillRect(a + 6, y1 + (i & 1 ? hh - 4 : 1), 6, 3); }
      c.fillStyle = '#fff'; c.fillRect(0, y1 + (hh >> 1) - 1, fin, 2);
    }
    // l'edizione di Natale: un filo di luci in alto e la neve che scende. Solo disegno: il percorso non cambia
    function luci(c, x0, t) {
      const via = x0 * .3, n0 = Math.floor(via / 24), acceso = Math.floor(t * 2), TINTE = ['#FF4D5E', '#FFD86B', '#3DF5A6', '#45E6FF'];
      for (let n = n0 - 1, a = Math.round(n * 24 - via); a < larg + 24; n++, a += 24) {
        const k = ((n % 4) + 4) % 4, y = [3, 5, 6, 5][k];
        c.fillStyle = K; c.fillRect(a, y, 24, 1);
        c.fillStyle = K; c.fillRect(a + 10, y + 1, 5, 6);
        c.globalAlpha = (n + acceso) % 2 ? 1 : .4; c.fillStyle = TINTE[k]; c.fillRect(a + 11, y + 2, 3, 4); c.globalAlpha = 1;
      }
    }
    // la neve: ogni fiocco ha i suoi numeri (posto, velocita', dondolio, profondita') presi da un generatore e non da una formula a righe,
    // cosi' i fiocchi non si mettono in fila e non si radunano mai in un punto. Cade con il tempo vero (t in secondi): se la corsa rallenta
    // o si ferma, la neve continua a scendere uguale. x0 = quanto si e' corsi: i fiocchi vicini scorrono con la corsia, quelli lontani meno
    const FIOCCHI = (() => {
      const g = casuale(2412), out = [];
      for (let i = 0; i < 96; i++) {
        const z = g();                                   // profondita': 0 lontano (piccolo, lento, tenue), 1 vicino
        out.push({ x: g(), y: g(), z, v: 10 + z * 18 + g() * 6, amp: 1.5 + g() * 3.5, om: .5 + g() * 1.1, fase: g() * 6.283, vento: 3 + g() * 5, g: z > .74 ? 2 : 1, a: +(.4 + z * .55).toFixed(2) });
      }
      return out;
    })();
    function neve(c, x0, t) {
      const H = TERRA_Y + 6, W = larg + 12, n = Math.min(FIOCCHI.length, Math.round(larg / 8));
      c.fillStyle = '#FFFFFF';
      for (let i = 0; i < n; i++) {
        const f = FIOCCHI[i], y = ((f.y * H + f.v * t) % H) - 3;
        const x = ((((f.x * W - x0 * (.02 + f.z * .07) - f.vento * t + f.amp * Math.sin(f.om * t + f.fase)) % W) + W) % W) - 6;
        c.globalAlpha = f.a; c.fillRect(Math.round(x), Math.round(y), f.g, f.g);
      }
      c.globalAlpha = 1;
    }
    const oraVera = () => performance.now() / 1000;
    // sulla schermata d'inizio, a Natale, la neve continua a scendere: 25 fotogrammi al secondo, solo se il campo si vede,
    // la scheda e' davanti e non e' chiesto di ridurre il movimento
    let neveId = 0, neveUltima = 0, campoVisto = true, guardiano = null;
    const fermo = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    function neveViva() {
      if (!guardiano && typeof IntersectionObserver === 'function') {
        try { guardiano = new IntersectionObserver(v => { campoVisto = v.some(x => x.isIntersecting); if (campoVisto) neveViva(); }); guardiano.observe(tela); } catch (e) { guardiano = 1; }
      }
      if (neveId) return;
      const giro = ora => {
        neveId = 0;
        if (!natale || fase !== 'attesa' || w || document.hidden || !campoVisto || fermo()) return;
        neveId = requestAnimationFrame(giro);
        if (ora - neveUltima < 38) return;
        neveUltima = ora; disegna();
      };
      neveId = requestAnimationFrame(giro);
    }
    const CAPPELLO = { ferma: [5, -3], c1: [5, -3], c2: [5, -4], c3: [5, -3], c4: [5, -4], salto: [5, -3], giu: [9, 15] };     // dove sta la testa del medico in ogni posa
    function disegna() {
      if (!fondi) { ctx.fillStyle = '#0B1020'; ctx.fillRect(0, 0, larg, ALT); return; }
      const c = ctx, x0 = w ? w.x : 0, m = x0 / PXM, amb = AMBIENTI[ambDi(m)], cam = x0 - GIOC_CX;
      const muro = fondi[amb.id], via = Math.floor(x0 * .3) % muro.width;
      for (let a = -via; a < larg; a += muro.width) c.drawImage(muro, a, 0);
      c.fillStyle = amb.pav[0]; c.fillRect(0, TERRA_Y, larg, ALT - TERRA_Y);
      c.fillStyle = amb.pav[1]; c.fillRect(0, TERRA_Y, larg, 2);
      c.fillStyle = amb.pav[2]; for (let a = -(Math.floor(x0) % 28); a < larg; a += 28) c.fillRect(a, TERRA_Y + 9, 12, 2);
      if (w && w.notte) { c.fillStyle = 'rgba(3,5,22,.44)'; c.fillRect(0, 0, larg, ALT); }
      if (natale) luci(c, x0, w ? w.t : 0);
      if (!w) {
        if (sprite) { c.drawImage(sprite['medico-ferma'][0], GIOC_CX - 35, TERRA_Y - 53); if (natale) c.drawImage(sprite.cappello[0], GIOC_CX - 35 + CAPPELLO.ferma[0], TERRA_Y - 53 + CAPPELLO.ferma[1]); }
        if (natale) neve(c, 0, oraVera());
        return;
      }
      // il boss entra da destra, resta in fondo finche' attacca, poi se ne va
      const b = w.boss, B = stazione(); let bx = null;
      if (b && b.detto) { bx = GIOC_CX + B + (larg - GIOC_CX - B + 70) * (1 - liscio((w.x - (b.x0 - 240)) / 320)); disegnaBoss(b.def, bx); }
      else if (w.uscita) { const e = (w.x - w.uscita.x) / 360; if (e >= 1) w.uscita = null; else disegnaBoss(w.uscita.def, GIOC_CX + B + e * e * (larg - B + 90)); }
      // al buio si vede solo vicino al giocatore (per vista pixel davanti a lui): il resto della corsia sparisce, tranne lo schermo acceso del boss
      const buio = b && b.def.buio && b.detto ? liscio((w.x - b.x0) / 300) * (1 - liscio((w.x - (b.fine - 260)) / 260)) : 0, vista = b && b.def.vista || 116;
      if (buio > 0) {
        const x1 = GIOC_CX + vista;
        for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(2,3,12,' + (buio * (.22 + i * .22)).toFixed(2) + ')'; c.fillRect(x1 + i * 12, 0, i < 3 ? 12 : larg, ALT); }
        if (bx != null) { c.globalAlpha = .55 * buio; disegnaBoss(b.def, bx); c.globalAlpha = 1; }
      }
      const lampeggia = Math.floor(w.t * 16) % 2 === 0;
      for (const o of w.ost) {
        if (o.morto) continue;
        if (o.mov === 'raggio') { disegnaRaggio(o, bx == null ? larg : Math.round(bx - 16)); continue; }
        if (o.boss && !o.via && !o.inMano) continue;
        if (buio > .5 && o.boss && !o.inMano && o.x - w.x > vista + 8) continue;
        const sx = Math.round(o.x - cam);
        if (sx > larg + 4 || sx + o.w < -4) {
          // chi arriva di corsa si annuncia sul bordo, un attimo prima di comparire
          if (!o.boss && o.k > 1.4 && sx > larg && sx < larg + 320) { const y = Math.round(o.y + o.h / 2 - 6), xx = larg - 13 - (lampeggia ? 2 : 0); c.fillStyle = K; c.fillRect(xx - 1, y - 1, 10, 14); c.fillStyle = lampeggia ? '#FFE08A' : '#FFC94D'; c.fillRect(xx, y, 8, 12); c.fillStyle = K; c.fillRect(xx + 3, y + 2, 2, 5); c.fillRect(xx + 3, y + 9, 2, 2); }
          continue;
        }
        const s = sprite[o.tipo][o.n] || sprite[o.tipo][0], sy = Math.round(o.y) + (!o.mov && o.alto && o.w < 60 ? Math.round(Math.sin((w.t * 6) + o.X * .05) * 2) : 0);
        const appeso = o.alto && APPESI[o.tipo]; if (appeso) { c.fillStyle = appeso[2]; c.fillRect(sx + appeso[0], 0, 1, sy + 2); c.fillRect(sx + appeso[1], 0, 1, sy + 2); }      // appesi al soffitto: si vedono i fili
        if (o.inVolo) { const ox = Math.round(o.X - cam); c.fillStyle = 'rgba(5,6,15,.55)'; c.fillRect(ox + 2, TERRA_Y - 1, o.w - 4, 3); if (lampeggia) { c.fillStyle = '#FFE08A'; c.fillRect(ox, TERRA_Y - 2, 2, 2); c.fillRect(ox + o.w - 2, TERRA_Y - 2, 2, 2); } }      // dove cadra'
        if (o.inMano && buio > .5) { c.fillStyle = 'rgba(159,232,112,.4)'; c.fillRect(sx - 4, sy - 4, o.w + 8, o.h + 8); }
        if (lampeggia && lampeggiaChi(o)) { c.fillStyle = '#fff'; c.fillRect(sx - 2, sy - 2, o.w + 4, o.h + 4); }     // cambia quota mentre arriva: lampeggia (vedi lampeggiaChi)
        if (o.inFuga) { c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 3; i++) c.fillRect(sx - 6 - ((w.t * 200 + i * 9) % 16), sy + 3 + i * 4, 6, 1); }      // scappa davanti a te
        if (o.pronto && lampeggia) { c.fillStyle = '#FFE08A'; c.fillRect(sx - 2, sy - 2, o.w + 4, o.h + 4); }                                    // sta per partire di scatto
        if (o.inMano && o.t - o.tvE < .1 && !lampeggia) continue;
        c.drawImage(s, sx - 1 + (o.pronto ? (Math.floor(w.t * 40) % 2) * 2 - 1 : 0), sy - 1);
        if (o.doppio) c.drawImage(sprite[o.tipo][(o.n + 1) % sprite[o.tipo].length], sx + ARTE[o.tipo].w + 1, sy - 1);
      }
      // i bonus: la targhetta che ondeggia, un alone del suo colore che pulsa e una scintilla che si accende e si spegne
      for (const z of w.bonus) {
        if (z.preso) continue;
        const sx = Math.round(z.x - cam), a = ARTE[z.tipo]; if (sx > larg + 8 || sx < -32) continue;
        const sy = z.y - 1 + Math.round(Math.sin(w.t * 5 + z.x) * 3), pulsa = .5 + .5 * Math.sin(w.t * 6 + z.x * .01);
        c.globalAlpha = .16 + .16 * pulsa; c.fillStyle = a.colore || '#FFE08A';
        c.fillRect(sx - 4, sy + 3, a.w + 6, a.h - 4); c.fillRect(sx + 1, sy - 2, a.w - 4, a.h + 6); c.globalAlpha = 1;
        c.drawImage(sprite[z.tipo][0], sx - 1, sy);
        const k = Math.floor(w.t * 3 + z.x * .01) % 4;
        if (k < 2) { const px = sx + (k ? a.w + 1 : -3), py = sy + (k ? 1 : a.h - 3); c.fillStyle = '#FFFFFF'; c.fillRect(px, py - 1, 1, 3); c.fillRect(px - 1, py, 3, 1); }
      }
      // il giocatore: il medico e la sua barella
      const su = Math.round(w.y), posa = fase === 'attesa' ? 'ferma' : !w.aTerra ? 'salto' : w.giu ? 'giu' : 'c' + (1 + Math.floor(w.x / 30) % 4);
      c.fillStyle = 'rgba(5,6,15,.38)'; const om = Math.max(14, 56 + su / 2); c.fillRect(Math.round(GIOC_CX - om / 2), TERRA_Y - 1, Math.round(om), 3);
      if (w.caffe > 0) { c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) c.fillRect(GIOC_CX - 36 - ((w.t * 240 + i * 17) % 22), TERRA_Y - 44 + i * 11 + su, 10, 1); }
      if (!(w.invinc > 0 && Math.floor(w.t * 14) % 2)) {
        c.drawImage(sprite['medico-' + posa][0], GIOC_CX - 35, TERRA_Y - 53 + su);
        if (natale) c.drawImage(sprite.cappello[0], GIOC_CX - 35 + CAPPELLO[posa][0], TERRA_Y - 53 + su + CAPPELLO[posa][1]);
      }
      let ix = GIOC_CX - 30; const iy = TERRA_Y - (w.giu ? 58 : 74) + su - (natale ? 8 : 0);          // (a Natale un po' piu' su: sotto c'e' il cappello)
      if (w.scudo) { c.drawImage(sprite.camice[0], ix, iy); ix += 23; }
      if (w.maschera > 0) { c.drawImage(sprite.mascherina[0], ix, iy); ix += 23; }
      for (let i = 0; i < w.vaccini; i++) { c.drawImage(sprite.vaccino[0], ix, iy); ix += 23; }
      if (w.adrenalina > 0 && (w.adrenalina > 1.5 || Math.floor(w.t * 8) % 2)) { c.drawImage(sprite.adrenalina[0], ix, iy); ix += 23; }        // quando sta per finire lampeggia
      if (w.camomilla > 0) { c.drawImage(sprite.camomilla[0], ix, iy); ix += 23; }
      c.fillStyle = '#FFE08A'; for (const z of w.pezzi) c.fillRect(Math.round(z.x - cam), Math.round(z.y), 3, 3);
      if (w.camomilla > 0) { c.fillStyle = 'rgba(176,107,255,' + (.13 * Math.min(1, w.camomilla / .4)).toFixed(3) + ')'; c.fillRect(0, 0, larg, ALT); }     // un velo lilla finche' dura la camomilla
      if (natale) neve(c, x0, oraVera());
    }
    function hud() {
      const m = w ? w.x / PXM : 0;
      $('.cg-metri').textContent = fmt(Math.floor(m)) + ' m';
      $('.cg-anno').textContent = !w ? '' : w.sessione ? 'Sessione d\'esami · ' + Math.min(BOSS.length, w.battuti.length + 1) + ' di ' + BOSS.length : nomeTappa(w.tappa) + ' · ' + AMBIENTI[ambDi(m)].nome + (w.notte ? ' · notte' : '');
      const fx = [];
      if (w && w.adrenalina > 0) fx.push('Adrenalina ' + Math.ceil(w.adrenalina) + ' s');
      if (w && w.camomilla > 0) fx.push('Camomilla ' + Math.ceil(w.camomilla / (LENTO * TEMPO)) + ' s');
      if (w && w.caffe > 0) fx.push('Caffè ' + Math.ceil(w.caffe) + ' s');
      if (w && w.maschera > 0) fx.push('Mascherina ' + Math.ceil(w.maschera) + ' s');
      if (w && w.scudo) fx.push('Camice');
      if (w && w.vaccini > 0) fx.push('Vaccino' + (w.vaccini > 1 ? ' ×' + w.vaccini : ''));
      $('.cg-effetti').textContent = fx.join(' · ');
      const bb = $('.cg-boss'), b = w && w.boss;
      if (b && b.detto) {
        bb.hidden = false; dato('boss').textContent = b.def.nome + ' · ' + GRADI[b.def.grado];
        const ai = $('.cg-aiuto'); if (ai.textContent !== b.def.aiuto) ai.textContent = b.def.aiuto; ai.hidden = false;
        bb.querySelector('i').style.width = Math.round(100 * (1 - Math.max(0, Math.min(1, (w.x - b.primo + 300) / (b.fine - b.primo + 300))))) + '%';
      } else { bb.hidden = true; $('.cg-aiuto').hidden = true; }
      // la corsa guidata: che cosa premere, quando l'ostacolo e' vicino
      const gd = $('.cg-guida'), G = w && w.guida, o = G && G.o;
      if (o && fase === 'corsa' && (o.X - w.x) / corre(m) < G.ideale + 1.25) {
        const riprova = G.riprova === o.lez;
        const lat = laterali();
        const t = o.alto ? (lat ? 'Tieni il dito a sinistra finché il virus è passato' : ditoGrosso ? 'Tieni premuto «Abbassati» finché il virus è passato' : 'Tieni premuta la freccia giù finché il virus è passato')
          : o.lez === 3 ? (riprova ? 'Più a lungo: ' : 'Ostacolo alto: ') + (lat ? 'tieni il dito a destra' : ditoGrosso ? 'tieni il dito sul campo' : 'tieni premuto Spazio') + ' per saltare più in alto'
          : (riprova ? 'Riprova: ' : '') + (lat ? 'Tocca a destra per saltare' : ditoGrosso ? 'Tocca il campo per saltare' : 'Premi Spazio per saltare');
        if (gd.textContent !== t) gd.textContent = t; gd.hidden = false;
      } else gd.hidden = true;
    }
    // quanto scorre il tempo: tutto, il 60% con la camomilla, e nella corsa guidata rallenta fino a fermarsi finche' non si fa la mossa giusta
    function freno() {
      let f = w.camomilla > 0 ? LENTO : 1;
      const G = w.guida, o = G && G.o;
      if (o) {
        const t = (o.X - w.x) / corre(w.x / PXM), fatto = o.alto ? tasti.giu : !w.aTerra;
        if (!fatto && t > -(o.w + 30) / corre(w.x / PXM)) f *= t > G.ideale + .5 ? 1 : t > G.ideale ? Math.max(.1, (t - G.ideale) / .5) : 0;
      }
      return f;
    }
    // gli annunci passano uno alla volta: se ne arrivano due insieme (un anno nuovo e un boss) il secondo aspetta
    function annuncia(titolo, sotto, ms) { coda.push([titolo, sotto || '', ms || 2100]); if (coda.length > 4) coda.shift(); }
    function banda(ora) {
      if (tBanda && ora < tBanda) return;
      const b = $('.cg-banda');
      if (!coda.length) { if (tBanda) { b.hidden = true; tBanda = 0; } return; }
      const a = coda.shift(); b.innerHTML = '<b>' + esc(a[0]) + '</b>' + (a[1] ? '<span>' + esc(a[1]) + '</span>' : ''); b.hidden = false;
      tBanda = ora + (coda.length ? Math.min(a[2], 1300) : a[2]);
    }
    function ciclo() {
      if (fase !== 'corsa') return;
      requestAnimationFrame(ciclo);
      const ora = performance.now(); accumulo += Math.min(.1, (ora - ultimo) / 1000) * TEMPO * freno(); ultimo = ora;
      while (accumulo >= PASSO && fase === 'corsa') { passo(PASSO); accumulo -= PASSO; }
      if (fase !== 'corsa') return;                                           // la corsa si e' chiusa o messa in attesa dentro il passo (fine, domanda, laurea)
      disegna();
      if (ora > tHud) { tHud = ora + 100; hud(); banda(ora); }
    }

    /* --- schermate --- */
    const mostra = quale => { ['inizio', 'fine', 'quiz', 'pausa', 'laurea'].forEach(n => { $('.cg-' + n).hidden = n !== quale; }); el.classList.toggle('cg-in-corsa', !quale); if (quale === 'pausa') copiaAudio(); if (quale) { $('.cg-banda').hidden = true; $('.cg-guida').hidden = true; tBanda = 0; coda.length = 0; }
      const f = document.activeElement; if (f && f !== document.body && el.contains(f) && f.closest('[hidden]')) f.blur();     // il fuoco non resta su un pulsante nascosto
      el.classList.toggle('cg-alto', quale === 'quiz' || quale === 'fine'); el.classList.toggle('cg-altissimo', quale === 'laurea'); };
    function testoCorse() {
      const pr = senzaLimite() ? diProva() : null, prova = pr ? ' Boss di prova: ' + pr.nome + '.' : '';
      const c = corse();
      if (c.infinite) return 'Anteprima: vite infinite.' + prova;
      // la prima corsa del giorno non costa vite: lo si dice qui, dove si sceglie
      const giornoGratis = !leggi().giornaliera, delGiorno = modo.tipo === 'giorno';
      return (c.restano > 0 ? 'Ogni corsa costa una vita: ne hai ' + c.restano + ' su ' + c.tot + '.' + (giornoGratis ? (delGiorno ? ' Questa, la prima di oggi, è gratis.' : ' La corsa del giorno, la prima volta, è gratis.') : '')
        : (giornoGratis && !delGiorno ? 'Per oggi le vite sono finite, ma la corsa del giorno, la prima volta, è gratis. ' : 'Per oggi le vite sono finite. ') + (c.alMassimo ? 'Con lo studio oggi hai già preso tutte le ' + CORSE_MAX + ' vite possibili.' : 'Ogni ' + EXP_PER_CORSA + ' exp di studio ne vale un\'altra: ti mancano ' + c.mancano + ' exp.') + (c.video ? ' Un video pubblicitario, guardato fino in fondo, ne vale 3.' : '')) + prova;
    }
    // la prima corsa del giorno e la prima prova di una sfida ricevuta non costano vite
    const gratis = m => { const s = leggi(); return corse().infinite || (m.tipo === 'giorno' && !s.giornaliera) || (m.tipo === 'sfida' && (s.provati || []).indexOf(m.seme) < 0); };
    function statoSotto() {
      const s = leggi(), c = corse();
      // le vite sotto il campo solo dove la pagina non ha gia' il riquadro delle vite (per esempio nella pagina «non trovata»)
      const st = dato('stato'); st.hidden = !!document.querySelector('[data-vite]');
      st.textContent = c.infinite ? 'Vite infinite (anteprima)' : 'Vite: ' + c.restano + ' su ' + c.tot;
      const visti = Object.keys(s.battuti).length;
      dato('record').textContent = 'Record: ' + fmt(s.record) + ' m' + (visti ? ' · boss battuti: ' + visti + ' su ' + BOSS.length : '') + (s.laurea ? ' · laurea' : '');
      const b = $('.cg-suoni'); b.textContent = 'Suoni: ' + (s.suoni ? 'sì' : 'no'); b.setAttribute('aria-pressed', s.suoni ? 'true' : 'false');
      document.querySelectorAll('[data-corsa-fai="pergamena"]').forEach(b => { b.hidden = !s.laurea; });      // il pulsante della pergamena, nella pagina, compare a chi si e' laureato
      const bm = $('.cg-musica'); bm.textContent = 'Musica: ' + (s.musica ? 'sì' : 'no'); bm.setAttribute('aria-pressed', s.musica ? 'true' : 'false');
    }
    function mostraInizio() {
      const ed = edizione(); natale = !!ed && ed.id === 'natale'; MUSICA.stato.natale = natale;
      fase = 'attesa'; w = null; mostra('inizio'); disegna(); hud();
      const edz = $('.cg-edizione'); edz.hidden = !ed; if (ed) edz.textContent = ed.nome;
      // la sessione d'esami si apre a chi ha battuto almeno una volta tutti e dieci i boss
      const aperta = senzaLimite() || Object.keys(leggi().battuti).length >= BOSS.length;
      $('.cg-sessione').hidden = !aperta || modo.tipo === 'sfida'; el.classList.toggle('cg-tre', aperta && modo.tipo !== 'sfida');
      const puo = gratis(modo) || corse().restano > 0, via = $('.cg-via');
      via.disabled = !puo;
      dato('invito').innerHTML = modo.tipo === 'sfida'
        ? '<b>' + esc(modo.bersaglio.nome || 'Un amico') + '</b> ti sfida: ' + fmt(modo.bersaglio.punti) + ' m da battere, sullo stesso percorso.'
        : modo.tipo === 'giorno' ? 'Corsa del giorno: oggi il percorso è uguale per tutti.' + (leggi().migliorGiorno ? ' Il tuo meglio di oggi: ' + fmt(leggi().migliorGiorno) + ' m.' : '')
        : puo ? (laterali() ? 'Tocca a destra per saltare. Tieni il dito a sinistra per abbassarti sotto virus e notifiche.' : ditoGrosso ? 'Tocca il campo per saltare. Con «Abbassati» passi sotto virus e notifiche.' : 'Spazio o freccia su per saltare, freccia giù per abbassarti.') : 'Vite finite per oggi: si guadagnano studiando' + (corse().video ? ', oppure con un video.' : '.');
      via.textContent = modo.tipo === 'sfida' ? 'Accetta la sfida' : 'Corri';
      if (modo.tipo === 'sessione') modo = { tipo: 'libera' };                // dalla schermata iniziale «Corri» e' sempre la corsa libera
      $('.cg-sessione').disabled = !puo;
      $('.cg-giorno').hidden = modo.tipo === 'giorno';
      dato('corse').textContent = testoCorse(); statoSotto(); studia(puo);
      if (natale) neveViva();
    }
    // quando le vite sono finite: un collegamento per tornare a studiare la' dove ti eri fermato (50 exp valgono una vita) e, se c'e', il video
    function studia(puo) {
      const c = corse(), mostrare = !puo && !c.infinite && !c.alMassimo;
      el.querySelectorAll('.cg-video').forEach(b => { b.hidden = puo || c.infinite || !c.video; });
      el.querySelectorAll('.cg-studia').forEach(a => { a.hidden = !mostrare; });
      if (!mostrare) return;
      const mancano = c.mancano;
      const metti = corso => el.querySelectorAll('.cg-studia').forEach(a => { a.href = new URL(corso ? corso.href : 'index.html', BASE).href; a.textContent = 'Studia ' + mancano + ' exp' + (corso ? ' in ' + corso.titolo : '') + ' e torna a correre'; });
      metti(null); conCatalogo().then(() => metti(ultimoCorso())).catch(() => {});
    }
    function aggiornaVite() {
      if (fase === 'attesa') mostraInizio();
      else if (fase === 'fine') { const puo = gratis(modo) || corse().restano > 0; $('.cg-ancora').disabled = !puo; dato('corse2').textContent = testoCorse(); studia(puo); statoSotto(); }
    }
    function avvia(nuovo) {
      if (fase === 'carica' || fase === 'corsa' || fase === 'quiz' || fase === 'laurea') return;
      if (nuovo) modo = nuovo;
      const voglio = vuoleGuida; vuoleGuida = false;
      const s = leggi(), libera = gratis(modo);
      if (!libera) {
        const V = window.CortexVite;
        if (V ? !V.usa('corsa') : corse().restano <= 0) { mostraInizio(); return; }
        if (!V) s.usate++;
      }
      if (modo.tipo === 'giorno') s.giornaliera = (s.giornaliera || 0) + 1;
      if (modo.tipo === 'sfida') s.provati = (s.provati || []).concat([modo.seme]).slice(-30);
      s.totali = (s.totali || 0) + 1; s.di.corse++;
      // la prima corsa libera e' guidata: i primi tre ostacoli rallentano e mostrano che cosa premere (si puo' rifare da «Rifai la corsa guidata»)
      const guidata = modo.tipo === 'libera' && (voglio || (!s.guidata && !s.record && !diProva()));
      scrivi(s);
      const ed = edizione(); natale = !!ed && ed.id === 'natale'; MUSICA.stato.natale = natale;
      w = nuovoMondo(modo.tipo === 'giorno' ? semeDa('giorno ' + oggi()) : modo.tipo === 'sfida' ? modo.seme : (Math.random() * 4294967296) >>> 0, modo.tipo === 'sessione' ? { sessione: true } : guidata ? null : diProva());
      if (guidata) lezioni();
      fase = 'corsa'; mostra(''); aiutoZone(); tasti.giu = tasti.su = false; ultimo = performance.now(); accumulo = 0; caricaDomande(); statoSotto(); musicaVia('corsa', true);
      if (w.sessione) annuncia('Sessione d\'esami', 'Dieci boss, uno dopo l\'altro'); else if (w.guida) annuncia('Prima corsa', 'Ti mostro i comandi'); else annuncia(annoDi(w.x / PXM), AMBIENTI[ambDi(w.x / PXM)].nome);
      requestAnimationFrame(ciclo); segnala('via'); portaInVista();
    }
    // sul telefono il campo puo' essere mezzo fuori schermo quando si preme «Corri»: lo si porta in vista, con i pulsanti sotto
    function portaInVista() {
      try {
        const c = el.querySelector('.cg-campo').getBoundingClientRect(), t = el.querySelector('.cg-tasti');
        const giu = t && t.offsetParent ? t.getBoundingClientRect().bottom : c.bottom, sopra = 84;
        if (c.top >= sopra && giu <= innerHeight) return;
        const piano = matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: Math.max(0, scrollY + c.top - sopra), behavior: piano ? 'auto' : 'smooth' });      // il campo subito sotto la barra del sito
      } catch (e) {}
    }
    // la corsa guidata: tre ostacoli fissi, uno per mossa (salto, abbassarsi, salto tenuto). Finche' ci sono loro non nasce altro
    function lezioni() {
      const fai = (tipo, X, lez, alto) => { const o = nemico(tipo, X); o.lez = lez; if (alto) { o.alto = true; o.y = quotaAlta(o.h); } w.ost.push(o); };
      fai('libri', 900, 1); fai('virus', 1750, 2, true); fai('scala', 2600, 3);
      w.guida = { o: null, X: 0, ideale: 0, riprova: 0 }; w.prossimoX = Infinity;
    }
    function finisci() {
      fase = 'fine'; punti = Math.floor(w.x / PXM); musicaSotto(false); musicaVia('fine', true);
      const s = leggi(), nuovoRecord = !w.sessione && punti > s.record, nb = w.battuti.length;
      if (nuovoRecord) s.record = punti;
      if (!w.sessione && nb > s.boss) s.boss = nb;
      // i totali di sempre e quelli di oggi (per spille e missioni)
      s.metri = (s.metri || 0) + punti;
      const di = s.di; di.metri += punti; di.bonus += w.conta.bonus; di.boss += nb; di.salvate += w.conta.salvata; if (punti > di.meglio && !w.sessione) di.meglio = punti;
      const secondi = Math.round(w.t / TEMPO);
      if (w.sessione) { const z = s.sessione = s.sessione || { meglio: 0, tempo: 0 }; if (nb > z.meglio) z.meglio = nb; if (nb >= BOSS.length && (!z.tempo || secondi < z.tempo)) z.tempo = secondi; }
      w.battuti.forEach(id => { s.battuti[id] = (s.battuti[id] || 0) + 1; });
      s.visti = s.visti || {}; w.incontrati.forEach(id => { s.visti[id] = 1; });
      // (i boss battuti e incontrati restano scritti subito: se ne occupano l'album, le spille e le missioni)
      if (modo.tipo === 'giorno' && punti > (s.migliorGiorno || 0)) s.migliorGiorno = punti;
      scrivi(s); alProfilo();
      const durata = n => Math.floor(n / 60) + ' min ' + String(n % 60).padStart(2, '0') + ' s', fermato = w.boss && w.boss.detto ? ' Ti ha fermato ' + w.boss.def.nome.replace(/^(Il|Lo|La) /, m => m.toLowerCase()) + '.' : '';
      let esito = 'Hai corso ' + fmt(punti) + ' m';
      if (w.sessione) esito = nb >= BOSS.length ? 'Sessione d\'esami superata' : 'Sessione d\'esami: ' + nb + ' su ' + BOSS.length;
      if (modo.tipo === 'sfida') { const b = modo.bersaglio; esito = punti > b.punti ? 'Sfida vinta: ' + fmt(punti) + ' m contro ' + fmt(b.punti) : 'Ti mancavano ' + fmt(b.punti - punti + 1) + ' m per battere ' + (b.nome || 'il tuo amico'); }
      dato('esito').textContent = esito;
      dato('dettagli').textContent = w.sessione
        ? (nb >= BOSS.length ? 'Tutti e dieci i boss, in ' + durata(secondi) + '.' : (nb ? nb + (nb === 1 ? ' esame superato.' : ' esami superati.') : 'Nessun esame superato.') + fermato) + ' Il tuo meglio: ' + s.sessione.meglio + ' su ' + BOSS.length + (s.sessione.tempo ? ', in ' + durata(s.sessione.tempo) : '') + '.'
        : (nuovoRecord ? 'Nuovo record! ' : 'Record: ' + fmt(s.record) + ' m. ') + 'La corsa finisce ' + doveFinisce(w.tappa) + (nb ? ', con ' + nb + ' boss ' + (nb === 1 ? 'battuto' : 'battuti') : '') + '.' + (w.laureato ? ' In questa corsa ti sei laureato.' : '') + fermato +
          (modo.tipo === 'giorno' ? ' Meglio di oggi nella corsa del giorno: ' + fmt(s.migliorGiorno) + ' m.' : '');
      const puo = gratis(modo) || corse().restano > 0;
      $('.cg-ancora').disabled = !puo; $('.cg-ancora').textContent = modo.tipo === 'libera' ? 'Corri ancora' : 'Riprova';
      $('.cg-sfida').hidden = !!w.sessione;
      $('.cg-altra').textContent = modo.tipo === 'libera' ? 'Corsa del giorno' : 'Corsa libera';
      $('.cg-link').hidden = true; dato('corse2').textContent = testoCorse();
      studia(puo); mostra('fine'); hud(); statoSotto(); disegna(); album(); segnala('fine', punti);
      if (window.CortexVite) window.CortexVite.fineParita('corsa');      // un annuncio di fine partita ogni due corse (lo decide vite.js)
    }
    function apriQuiz(ostacolo) {
      fase = 'quiz'; musicaSotto(true);
      const d = unaDomanda(), opz = [d.giusta].concat(d.altre).map(t => ({ t, ok: t === d.giusta })).sort(() => Math.random() - .5);
      giustaOra = d.giusta; dato('corso').textContent = d.corso + (d.sbagliata ? ' · nel corso l\'avevi sbagliata' : ''); $('.cg-domanda').textContent = d.q; $('.cg-spiega').hidden = true;
      const box = $('.cg-opzioni'); box.innerHTML = opz.map((x, i) => '<button type="button" data-i="' + i + '">' + esc(x.t) + '</button>').join('');
      const barra = $('.cg-tempo i'); barra.style.transition = 'none'; barra.style.width = '100%';
      requestAnimationFrame(() => { barra.style.transition = 'width 20s linear'; barra.style.width = '0%'; });
      mostra('quiz'); const primo = box.querySelector('button'); if (primo) primo.focus({ preventScroll: true });
      const chiudi = giusta => {
        clearTimeout(tQuiz); box.onclick = null;
        box.querySelectorAll('button').forEach((b, i) => { b.disabled = true; b.classList.add(opz[i].ok ? 'giusta' : 'altra'); });
        barra.style.transition = 'none';
        const sp = $('.cg-spiega'); sp.textContent = (giusta ? 'Giusto: si riparte. ' : 'Risposta sbagliata. ') + d.e; sp.hidden = false;
        setTimeout(() => {
          if (fase !== 'quiz') return;
          if (giusta) { w.conta.salvata++; ostacolo.morto = true; const avanti = vel(w.x / PXM) * 1.3; w.ost.forEach(o => { if (o.X > w.x - 90 && o.X < w.x + avanti) o.morto = true; }); w.invinc = 2.2; tasti.su = tasti.giu = false; musicaSotto(false); fase = 'corsa'; mostra(''); ultimo = performance.now(); accumulo = 0; requestAnimationFrame(ciclo); }
          else finisci();
        }, giusta ? 1500 : 2600);
      };
      box.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const x = opz[+b.dataset.i]; b.classList.add('scelta'); chiudi(x.ok); };
      tQuiz = setTimeout(() => chiudi(false), 20000);
    }
    function pausa() { if (fase === 'corsa') { fase = 'pausa'; mostra('pausa'); if (audio && audio.state === 'running') audio.suspend(); } }
    function riprendi() { if (fase === 'pausa') { fase = 'corsa'; mostra(''); if (audio) audio.resume(); if (leggi().musica && !giradischi.vivo) musicaVia(w.boss && w.boss.detto ? 'boss' : 'corsa', true); ultimo = performance.now(); accumulo = 0; requestAnimationFrame(ciclo); } }
    function sfida() {
      let nome = ''; try { nome = window.CortexProfilo ? (window.CortexProfilo.riassunto().nome || '') : ''; } catch (e) {}
      const u = new URL('corsa.html', BASE); u.hash = 'sfida=' + w.seme.toString(36) + '.' + punti + (nome ? '.' + encodeURIComponent(nome) : '');
      const testo = 'Ho corso ' + fmt(punti) + ' m in Corsa in corsia, il minigioco di Cortex. Stesso percorso: riesci a battermi?';
      const aMano = () => { const box = $('.cg-link'); box.hidden = false; const i = box.querySelector('input'); i.value = u.href; i.focus(); i.select(); };
      if (navigator.share) navigator.share({ title: 'Corsa in corsia', text: testo, url: u.href }).catch(aMano); else aMano();
    }

    /* --- la laurea: battuta la Commissione ai 10 000 metri la corsa si ferma per la festa e poi riprende, in specializzazione --- */
    const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
    const dataLunga = iso => { const p = String(iso).split('-'); return (+p[2] === 1 ? '1°' : +p[2]) + ' ' + MESI[+p[1] - 1] + ' ' + p[0]; };
    function laurea() {
      const s = leggi(); let nome = ''; try { nome = window.CortexProfilo ? (window.CortexProfilo.riassunto().nome || '') : ''; } catch (e) {}
      if (!s.laurea) s.laurea = { data: oggi(), corsa: s.totali || 1, nome };          // resta la prima: data e numero della corsa non cambiano piu'
      s.lauree = (s.lauree || 0) + 1; scrivi(s); segnala('laurea', LAUREA_M);
      if (!w.prova) alProfilo();
      if (w.prova) return;                                                             // nelle corse simulate niente schermata
      fase = 'laurea'; musicaVia('laurea', true); pergamena(true);
    }
    // la pergamena si apre alla laurea (la corsa aspetta) oppure dopo, dalla pagina, per rivederla e salvarla
    let tornaA = 'inizio';
    function pergamena(inCorsa) {
      const L = leggi().laurea; if (!L) return;
      if (!inCorsa) tornaA = fase === 'fine' ? 'fine' : 'inizio';
      dato('laurea-sopra').textContent = inCorsa ? fmt(LAUREA_M) + ' metri · Commissione battuta' : 'Laurea del ' + dataLunga(L.data);
      dato('laurea-titolo').textContent = inCorsa ? 'Laurea!' : 'La tua pergamena';
      $('.cg-nome input').value = L.nome || '';
      $('.cg-continua').textContent = inCorsa ? 'Continua in Specializzazione' : 'Chiudi';
      mostra('laurea'); disegnaPergamena($('.cg-pergamena'), L);
      // i caratteri del sito possono arrivare un attimo dopo: quando ci sono la si ridisegna
      if (document.fonts && document.fonts.load) Promise.all(['800 96px Syne', 'italic 60px "Instrument Serif"', '500 30px "IBM Plex Mono"', '500 34px "Plus Jakarta Sans"'].map(f => document.fonts.load(f))).then(() => { if (!$('.cg-laurea').hidden && leggi().laurea) disegnaPergamena($('.cg-pergamena'), leggi().laurea); }).catch(() => {});
    }
    function chiudiPergamena() {
      if (fase === 'laurea') { fase = 'corsa'; mostra(''); tasti.su = tasti.giu = false; w.invinc = Math.max(w.invinc, 2); annuncia('Specializzazione', 'Da qui in poi la corsa non finisce più'); ultimo = performance.now(); accumulo = 0; requestAnimationFrame(ciclo); }
      else if (tornaA === 'fine' && fase === 'fine') mostra('fine');
      else mostraInizio();
    }
    const CARATTERI = { titolo: 'Syne, "Plus Jakarta Sans", system-ui, sans-serif', testo: '"Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif', mono: '"IBM Plex Mono", ui-monospace, Consolas, monospace', corsivo: '"Instrument Serif", Georgia, serif' };
    const sfumatura = (c, x1, x2) => { const g = c.createLinearGradient(x1, 0, x2, 0); g.addColorStop(0, '#3DF5A6'); g.addColorStop(.48, '#5B8CFF'); g.addColorStop(1, '#FF4D9D'); return g; };
    // rimpicciolisce il carattere finche' il testo non sta nella larghezza data
    function scrivi2(c, testo, x, y, peso, corpo, famiglia, largMax) {
      let px = corpo; do { c.font = peso + ' ' + px + 'px ' + famiglia; if (c.measureText(testo).width <= largMax) break; px -= 2; } while (px > 16);
      c.fillText(testo, x, y);
    }
    function disegnaPergamena(tela2, L) {
      const c = tela2.getContext('2d'), W = tela2.width, H = tela2.height;
      const fondo = c.createLinearGradient(0, 0, 0, H); fondo.addColorStop(0, '#0C1436'); fondo.addColorStop(1, '#05070D');
      c.fillStyle = fondo; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,.045)'; for (let y = 70; y < H; y += 40) for (let x = 70 + (y / 40 % 2) * 20; x < W; x += 40) c.fillRect(x, y, 3, 3);
      // la cornice: una riga con i colori del sito, una sottile dentro
      c.lineWidth = 6; c.strokeStyle = sfumatura(c, 40, W - 40); c.strokeRect(43, 43, W - 86, H - 86);
      c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.2)'; c.strokeRect(64, 64, W - 128, H - 128);
      c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      c.fillStyle = '#B4BED3'; c.font = '500 30px ' + CARATTERI.mono; c.fillText('Cortex · Corsa in corsia', W / 2, 150);
      c.fillStyle = sfumatura(c, W / 2 - 420, W / 2 + 420); scrivi2(c, 'Laurea in corsia', W / 2, 272, '800', 118, CARATTERI.titolo, W - 260);
      c.fillStyle = '#B4BED3'; c.font = 'italic 50px ' + CARATTERI.corsivo; c.fillText('si attesta che', W / 2, 356);
      const nome = (L.nome || '').trim();
      if (nome) { c.fillStyle = '#EEF3FF'; scrivi2(c, nome, W / 2, 462, '700', 90, CARATTERI.titolo, W - 320); }
      else { c.fillStyle = 'rgba(255,255,255,.35)'; for (let x = W / 2 - 330; x < W / 2 + 330; x += 22) c.fillRect(x, 452, 12, 3); }
      c.fillStyle = '#EEF3FF'; c.font = '500 38px ' + CARATTERI.testo;
      c.fillText('ha percorso ' + fmt(LAUREA_M) + ' metri di corsia spingendo una barella', W / 2, 546);
      c.fillText('e ha battuto la Commissione di laurea', W / 2, 598);
      c.fillStyle = '#FFE08A'; c.font = '500 30px ' + CARATTERI.mono; c.fillText(dataLunga(L.data) + ' · alla corsa n. ' + fmt(L.corsa || 1), W / 2, 668);
      // sotto: il medico con la barella da una parte, la Commissione dall'altra, sulla stessa corsia
      c.imageSmoothingEnabled = false;
      const base = H - 118;
      c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(110, base, W - 220, 4);
      if (sprite) { const m = sprite['medico-c1'][0]; c.drawImage(m, 150, base - m.height * 4 + 4, m.width * 4, m.height * 4); if (natale) { const k = sprite.cappello[0]; c.drawImage(k, 150 + CAPPELLO.c1[0] * 4, base - m.height * 4 + 4 + CAPPELLO.c1[1] * 4, k.width * 4, k.height * 4); } }
      const com = corpi && corpi.commissione && corpi.commissione.t;
      if (com) c.drawImage(com, W - 150 - com.width * 3, base - com.height * 3 + 3, com.width * 3, com.height * 3);
      c.fillStyle = '#7D89A3'; c.font = '500 26px ' + CARATTERI.mono; c.fillText('cortexmed.it', W / 2, H - 82);
    }
    /* un'immagine fatta qui (pergamena, cartolina): si apre in un riquadro, con «Condividi» (dove il browser lo permette), «Scarica» e «Chiudi».
       Prima si scaricava o si condivideva da sola, ma non sempre andava: su iPhone la condivisione partita dopo la preparazione dell'immagine
       non vale piu' come tocco e viene rifiutata, e dentro una cornice (l'anteprima) scaricare e' spesso bloccato. Cosi' invece l'immagine
       si vede subito, si salva anche tenendola premuta (o con il clic destro), e «Condividi» parte proprio dal tocco sul pulsante. */
    function salvaImmagine(tela2, nomeFile, titolo, extra) {
      const vecchio = document.querySelector('.cg-immagine'); if (vecchio) vecchio.remove();
      let url = ''; try { url = tela2.toDataURL('image/png'); } catch (e) { return; }
      const prima = document.activeElement;
      const v = document.createElement('div'); v.className = 'cg-immagine'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', titolo);
      v.innerHTML = `<div class="cg-immagine-in"><img src="${url}" alt="${esc(titolo)}"><p class="cg-immagine-nota" aria-live="polite">${ditoGrosso ? 'Se i pulsanti non funzionano, tieni premuto sull\'immagine e scegli «Salva immagine».' : 'Puoi anche fare clic destro sull\'immagine e scegliere «Salva immagine con nome».'}</p>` +
        `<div class="cg-immagine-azioni"><button type="button" class="btn-grad piccolo" data-im="condividi" hidden>Condividi</button><button type="button" class="cg-sec" data-im="scarica">Scarica l'immagine</button><button type="button" class="cg-sec" data-im="chiudi">Chiudi</button></div></div>`;
      (el.classList.contains('cx-pieno') ? $('.cg-campo') : document.body).appendChild(v);
      const nota = v.querySelector('.cg-immagine-nota'), bc = v.querySelector('[data-im="condividi"]');
      // il file per la condivisione si prepara subito, cosi' al tocco su «Condividi» e' gia' pronto
      let file = null, dati = null;
      try {
        tela2.toBlob(blob => {
          if (!blob || !document.body.contains(v)) return;
          try { file = new File([blob], nomeFile, { type: 'image/png' }); } catch (e) { return; }
          if (!navigator.share || !navigator.canShare) return;
          const pieni = Object.assign({ files: [file], title: titolo }, extra || {}), soloFile = { files: [file], title: titolo };
          try { dati = navigator.canShare(pieni) ? pieni : navigator.canShare(soloFile) ? soloFile : null; } catch (e) { dati = null; }
          if (dati) bc.hidden = false;
        }, 'image/png');
      } catch (e) {}
      const chiudi = () => { v.remove(); document.removeEventListener('keydown', esci, true); try { if (prima && prima.focus) prima.focus({ preventScroll: true }); } catch (e) {} };
      const esci = ev => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); chiudi(); } };
      document.addEventListener('keydown', esci, true);
      v.addEventListener('click', ev => {
        if (ev.target === v) return chiudi();                                                   // clic fuori dall'immagine
        const b = ev.target.closest('[data-im]'); if (!b) return;
        const che = b.getAttribute('data-im');
        if (che === 'chiudi') chiudi();
        else if (che === 'condividi' && dati) navigator.share(dati).catch(err => { if (!err || err.name !== 'AbortError') nota.textContent = 'La condivisione non è riuscita: scarica l\'immagine oppure ' + (ditoGrosso ? 'tienila premuta.' : 'salvala con il clic destro.'); });
        else if (che === 'scarica') {
          try { const a = document.createElement('a'); a.href = url; a.download = nomeFile; document.body.appendChild(a); a.click(); a.remove(); } catch (e) {}
          nota.textContent = 'Se lo scaricamento non parte, ' + (ditoGrosso ? 'tieni premuto sull\'immagine e scegli «Salva immagine».' : 'fai clic destro sull\'immagine e scegli «Salva immagine con nome».');
        }
      });
      try { v.querySelector('[data-im="chiudi"]').focus({ preventScroll: true }); } catch (e) {}
      return v;
    }
    /* --- l'album dei boss: dieci figurine, in ombra finche' non li batti. Sta nella pagina del gioco, dove c'e' un elemento con data-corsa-album --- */
    function album() {
      const box = document.querySelector('[data-corsa-album]'); if (!box || !corpi) return;
      const s = leggi(), visti = s.visti || {}, battuti = s.battuti, quanti = BOSS.filter(b => battuti[b.id]).length;
      box.innerHTML = '<div class="ab-testa"><h2>Album dei boss</h2><p>' + (quanti ? quanti + ' su ' + BOSS.length + (quanti === 1 ? ' battuto' : ' battuti') : 'Ancora nessuno battuto') + '. Di ognuno vedi il trucco per batterlo dopo averlo incontrato.</p></div><ul class="ab-griglia">' + BOSS.map(b => {
        const n = battuti[b.id] || 0, visto = n > 0 || !!visti[b.id];
        return '<li class="ab-carta' + (n ? ' presa' : visto ? ' vista' : '') + '"><canvas data-boss="' + b.id + '" width="112" height="84" role="img" aria-label="' + esc(n ? b.nome : visto ? b.nome + ', non ancora battuto' : 'Boss non ancora incontrato') + '"></canvas>' +
          '<b>' + (visto ? esc(b.nome) : '???') + '</b><span class="ab-grado">' + GRADI[b.grado] + (n ? ' · battuto ' + (n === 1 ? 'una volta' : n + ' volte') : visto ? ' · mai battuto' : '') + '</span>' +
          (visto ? '<p>' + esc(b.aiuto) + '</p>' : '') + '</li>';
      }).join('') + '</ul>';
      box.querySelectorAll('canvas[data-boss]').forEach(t => {
        const id = t.getAttribute('data-boss'), im = corpi[id] && corpi[id].t; if (!im) return;
        const x = t.getContext('2d'); x.imageSmoothingEnabled = false;
        x.drawImage(im, Math.round((t.width - im.width) / 2), t.height - im.height - 2);
        if (!battuti[id]) { x.globalCompositeOperation = 'source-in'; x.fillStyle = visti[id] ? '#3A4672' : '#1C2444'; x.fillRect(0, 0, t.width, t.height); x.globalCompositeOperation = 'source-over'; }      // in ombra
      });
    }

    /* --- la cartolina: l'esito della corsa in un'immagine alta, da storia (1080 x 1920) --- */
    function cartolina() {
      if (!w) return;
      const W = 1080, H = 1920, t = document.createElement('canvas'); t.width = W; t.height = H;
      const c = t.getContext('2d'), nb = w.battuti.length;
      let nome = ''; try { nome = window.CortexProfilo ? (window.CortexProfilo.riassunto().nome || '') : ''; } catch (e) {}
      const disegnaTutto = () => {
        const fondo = c.createLinearGradient(0, 0, 0, H); fondo.addColorStop(0, '#0C1436'); fondo.addColorStop(.55, '#070A18'); fondo.addColorStop(1, '#05070D');
        c.fillStyle = fondo; c.fillRect(0, 0, W, H);
        const alone = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
        alone(140, 260, 700, 'rgba(61,245,166,.16)'); alone(W - 100, H - 420, 760, 'rgba(255,77,157,.15)');
        c.textAlign = 'center'; c.textBaseline = 'alphabetic';
        c.fillStyle = '#B4BED3'; c.font = '500 40px ' + CARATTERI.mono; c.fillText('Cortex · Corsa in corsia', W / 2, 150);
        c.fillStyle = '#EEF3FF'; scrivi2(c, w.sessione ? (nome ? nome + ', sessione d\'esami' : 'Sessione d\'esami') : nome ? nome + ' ha corso' : 'Ho corso', W / 2, 272, '600', 60, CARATTERI.testo, W - 200);
        c.fillStyle = sfumatura(c, 120, W - 120); scrivi2(c, w.sessione ? nb + ' su ' + BOSS.length : fmt(punti) + ' m', W / 2, 492, '800', 240, CARATTERI.titolo, W - 140);
        c.fillStyle = '#EEF3FF'; c.font = '500 44px ' + CARATTERI.testo;
        const righe = w.sessione ? [nb >= BOSS.length ? 'Tutti e dieci i boss, uno dopo l\'altro' : 'boss battuti uno dopo l\'altro'] : [(w.laureato ? 'Laurea presa · ' : '') + nomeTappa(w.tappa) + ' · ' + (nb === 1 ? '1 boss battuto' : nb + ' boss battuti')];
        righe.forEach((r, i) => c.fillText(r, W / 2, 584 + i * 60));
        // la scena: l'ultimo fotogramma della corsa, ingrandito a pixel netti dentro una cornice
        const lato = Math.min(tela.width, 320), k = 3, sw = lato * k, sh = ALT * k, sx = (W - sw) / 2, sy = 716;
        c.imageSmoothingEnabled = false;
        c.fillStyle = sfumatura(c, sx, sx + sw); c.fillRect(sx - 6, sy - 6, sw + 12, sh + 12);
        c.drawImage(tela, 0, 0, lato, ALT, sx, sy, sw, sh);
        // sotto: le figurine dei boss battuti
        let y = sy + sh + 52;
        const vinti = w.battuti.slice(-6).map(id => corpi && corpi[id] && corpi[id].t).filter(Boolean);
        if (vinti.length) {
          const kk = 2, gap = 26, tot = vinti.reduce((a, im) => a + im.width * kk, 0) + gap * (vinti.length - 1), alt = Math.max.apply(null, vinti.map(im => im.height * kk));
          let x = (W - Math.min(tot, W - 120)) / 2; const stretta = tot > W - 120 ? (W - 120) / tot : 1;
          vinti.forEach(im => { const ww = im.width * kk * stretta, hh = im.height * kk * stretta; c.drawImage(im, Math.round(x), Math.round(y + alt * stretta - hh), Math.round(ww), Math.round(hh)); x += ww + gap * stretta; });
          y += alt * stretta + 46;
          c.fillStyle = '#7D89A3'; c.font = '500 30px ' + CARATTERI.mono; c.fillText(nb > vinti.length ? 'gli ultimi ' + vinti.length + ' boss battuti' : nb === 1 ? 'il boss battuto' : 'i boss battuti', W / 2, y);
        }
        c.fillStyle = '#EEF3FF'; c.font = '700 58px ' + CARATTERI.titolo; c.fillText(w.sessione ? 'Riesci a fare di meglio?' : 'Riesci a battermi?', W / 2, H - 196);
        c.fillStyle = sfumatura(c, W / 2 - 200, W / 2 + 200); c.font = '600 46px ' + CARATTERI.mono; c.fillText('cortexmed.it', W / 2, H - 112);
      };
      let nomeFile = 'corsa-in-corsia-' + (w.sessione ? 'sessione' : punti + '-m') + '.png', extra = null;
      if (!w.sessione) { const u = new URL('corsa.html', BASE); u.hash = 'sfida=' + w.seme.toString(36) + '.' + punti + (nome ? '.' + encodeURIComponent(nome) : ''); extra = { text: 'Ho corso ' + fmt(punti) + ' m in Corsa in corsia, il minigioco di Cortex. Stesso percorso: riesci a battermi?', url: u.href }; }
      const via = () => { disegnaTutto(); salvaImmagine(t, nomeFile, 'Corsa in corsia', extra); };
      if (document.fonts && document.fonts.load) Promise.all(['800 240px Syne', '700 58px Syne', '500 40px "IBM Plex Mono"', '500 44px "Plus Jakarta Sans"'].map(f => document.fonts.load(f))).then(via, via); else via();
      return t;
    }
    /* --- comandi --- */
    const premiSalto = () => { if (fase === 'corsa') { tasti.su = true; salta(); } else if (fase === 'attesa' && !$('.cg-via').disabled) avvia(); };
    tela.addEventListener('pointerdown', ev => { ev.preventDefault(); premiSalto(); });
    tela.addEventListener('pointerup', molla); tela.addEventListener('pointercancel', molla); window.addEventListener('pointerup', molla);
    const su = $('.cg-su'), giu = $('.cg-giu');
    su.addEventListener('pointerdown', ev => { ev.preventDefault(); premiSalto(); }); su.addEventListener('pointerup', molla); su.addEventListener('pointerleave', molla);
    giu.addEventListener('pointerdown', ev => { ev.preventDefault(); tasti.giu = true; });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => giu.addEventListener(n, () => { tasti.giu = false; }));
    const inVista = () => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < (window.innerHeight || 800); };
    window.addEventListener('keydown', ev => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const t = ev.target, campo = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
      if (campo || fase === 'quiz' || fase === 'carica' || document.querySelector('.cg-immagine')) return;
      const salto = ev.code === 'Space' || ev.code === 'ArrowUp' || ev.code === 'KeyW', sotto = ev.code === 'ArrowDown' || ev.code === 'KeyS';
      if (fase === 'corsa') {
        if (salto) { ev.preventDefault(); if (!ev.repeat) { tasti.su = true; salta(); } }
        else if (sotto) { ev.preventDefault(); tasti.giu = true; }
        else if (ev.code === 'KeyP' || ev.code === 'Escape') pausa();
      } else if (inVista() && !(t && t.tagName === 'BUTTON') && !(t && t.tagName === 'A')) {
        if (salto || ev.code === 'Enter') { if (fase === 'pausa') { ev.preventDefault(); riprendi(); } else if (fase === 'attesa' && !$('.cg-via').disabled) { ev.preventDefault(); avvia(); } else if (fase === 'fine' && !$('.cg-ancora').disabled && ev.code === 'Enter') { ev.preventDefault(); avvia(); } }
      }
    });
    window.addEventListener('keyup', ev => { if (ev.code === 'Space' || ev.code === 'ArrowUp' || ev.code === 'KeyW') molla(); else if (ev.code === 'ArrowDown' || ev.code === 'KeyS') tasti.giu = false; });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { pausa(); if (audio && audio.state === 'running') audio.suspend(); } else { if (audio && fase !== 'pausa') audio.resume(); if (natale && fase === 'attesa') neveViva(); } });
    $('.cg-via').addEventListener('click', () => avvia());
    $('.cg-ancora').addEventListener('click', () => avvia());
    $('.cg-giorno').addEventListener('click', () => avvia({ tipo: 'giorno' }));
    $('.cg-altra').addEventListener('click', () => { modo = modo.tipo === 'libera' ? { tipo: 'giorno' } : { tipo: 'libera' }; if (gratis(modo) || corse().restano > 0) { fase = 'attesa'; avvia(); } else mostraInizio(); });
    $('.cg-sfida').addEventListener('click', sfida);
    // vite finite: il video (vite.js lo mostra; le vite arrivano solo se e' stato guardato fino in fondo)
    el.querySelectorAll('.cg-video').forEach(b => b.addEventListener('click', () => { const V = window.CortexVite; if (!V) return; b.disabled = true; V.guardaVideo().then(() => { b.disabled = false; aggiornaVite(); }); }));
    // le vite cambiano (studio in un'altra scheda, un video, la mezzanotte): la schermata ferma si aggiorna
    // (a fine giro: se la vita e' stata appena usata da «Corri», la corsa e' gia' partita e non c'e' niente da ridisegnare)
    window.addEventListener('cortex:vite', () => setTimeout(aggiornaVite, 0));
    // durante un annuncio (il video con premio o quello di fine partita) la corsa si ferma e suoni e musica tacciono
    let zittiti = false;
    document.addEventListener('cortex:pubblicita', ev => {
      const che = ev.detail && ev.detail.stato;
      if (che === 'via') { pausa(); if (audio && audio.state === 'running') { audio.suspend(); zittiti = true; } }
      else if (che === 'fine' && zittiti) { zittiti = false; if (audio && fase !== 'pausa' && !document.hidden) audio.resume(); }
    });
    $('.cg-cartolina').addEventListener('click', cartolina);
    $('.cg-copia').addEventListener('click', () => { const i = $('.cg-link input'); i.select(); try { if (navigator.clipboard) navigator.clipboard.writeText(i.value); else document.execCommand('copy'); $('.cg-copia').textContent = 'Copiato'; } catch (e) {} });
    $('.cg-riprendi').addEventListener('click', riprendi);
    $('.cg-sessione').addEventListener('click', () => avvia({ tipo: 'sessione' }));
    $('.cg-continua').addEventListener('click', chiudiPergamena);
    $('.cg-salva').addEventListener('click', () => salvaImmagine($('.cg-pergamena'), 'laurea-corsa-in-corsia.png', 'Laurea in corsia'));
    $('.cg-nome input').addEventListener('input', ev => { const s = leggi(); if (!s.laurea) return; s.laurea.nome = ev.target.value.replace(/\s+/g, ' ').trim().slice(0, 28); scrivi(s); disegnaPergamena($('.cg-pergamena'), s.laurea); });
    // dalla pagina del gioco: i pulsanti con data-corsa-fai chiedono la corsa guidata o la pergamena
    document.addEventListener('click', ev => {
      const b = ev.target && ev.target.closest ? ev.target.closest('[data-corsa-fai]') : null; if (!b || (fase !== 'attesa' && fase !== 'fine')) return;
      const che = b.getAttribute('data-corsa-fai');
      if (che === 'guida') { vuoleGuida = true; modo = { tipo: 'libera' }; fase = 'attesa'; try { el.scrollIntoView({ block: 'center' }); } catch (e) {} avvia(); }
      else if (che === 'pergamena' && leggi().laurea) { try { el.scrollIntoView({ block: 'center' }); } catch (e) {} pergamena(false); }
    });
    // certi telefoni fanno partire l'audio solo quando il dito si alza: se e' rimasto fermo lo si sveglia al primo tocco utile
    const sveglia = () => { if (audio && audio.state === 'suspended' && fase !== 'pausa' && !document.hidden && (giradischi.vivo || leggi().suoni)) { try { audio.resume(); } catch (e) {} } };
    ['pointerup', 'touchend', 'click', 'keyup'].forEach(n => window.addEventListener(n, sveglia, true));
    $('.cg-suoni').addEventListener('click', () => { const s = leggi(); s.suoni = !s.suoni; scrivi(s); statoSotto(); });
    // la musica si accende e si spegne qui: se la accendi a gioco fermo parte subito, cosi' la senti
    $('.cg-musica').addEventListener('click', () => {
      const s = leggi(); s.musica = !s.musica; scrivi(s); statoSotto();
      if (!s.musica) musicaFerma();
      else if (fase !== 'pausa' && fase !== 'carica') { musicaVia(w && w.boss && w.boss.detto ? 'boss' : 'corsa', true); if (fase === 'quiz') musicaSotto(true); }
    });
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { if (fase !== 'corsa' || el.classList.contains('cx-pieno')) misura(); }).observe($('.cg-campo'));

    /* --- a schermo intero (schermo.js). Sul telefono si gioca in orizzontale e il campo e' diviso in due: tenendo il dito
       a sinistra ci si abbassa, toccando a destra si salta (tenendolo, il salto e' piu' alto). In alto a destra: pausa e uscita. --- */
    const S = window.CortexSchermo;
    let primaSchermo = { pieno: false, ruota: false };
    function suSchermo(s) {
      // entrando, uscendo o girando il campo la corsa si ferma: si riprende quando tutto e' al suo posto
      if ((s.pieno !== primaSchermo.pieno || s.ruota !== primaSchermo.ruota) && fase === 'corsa') pausa();
      primaSchermo = { pieno: s.pieno, ruota: s.ruota };
      tasti.su = tasti.giu = false; zone.forEach(z => z.classList.remove('premuta'));
      requestAnimationFrame(() => { misura(); if (fase === 'attesa') mostraInizio(); });
    }
    if (S) {
      S.iscrivi(el, { orizzontale: true, tasto: true, cambia: suSchermo, avvisi: () => $('.cg-campo') });
      $('.cg-audio').appendChild(S.bottone(el, 'cg-pillola'));
      $('.cg-esci').addEventListener('click', () => S.esci(el));
    }
    $('.cg-ferma').addEventListener('click', () => pausa());
    ['musica', 'suoni'].forEach(k => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cg-sec cg-solo-pieno'; b.setAttribute('data-cg-audio', k);
      b.addEventListener('click', () => { $('.cg-' + k).click(); copiaAudio(); });
      $('.cg-pausa .cg-azioni').appendChild(b);
    });
    copiaAudio();
    const zonaSu = $('.cg-zona-su'), zonaGiu = $('.cg-zona-giu'), zone = [zonaSu, zonaGiu];
    zonaSu.addEventListener('pointerdown', ev => { ev.preventDefault(); zonaSu.classList.add('premuta'); premiSalto(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => zonaSu.addEventListener(n, () => { zonaSu.classList.remove('premuta'); molla(); }));
    zonaGiu.addEventListener('pointerdown', ev => { ev.preventDefault(); zonaGiu.classList.add('premuta'); tasti.giu = true; });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => zonaGiu.addEventListener(n, () => { zonaGiu.classList.remove('premuta'); tasti.giu = false; }));
    // all'inizio di ogni corsa, per un attimo, le due meta' dicono che cosa fanno
    let tZone = 0;
    function copiaAudio() { el.querySelectorAll('[data-cg-audio]').forEach(b => { const o = $('.cg-' + b.getAttribute('data-cg-audio')); b.textContent = o.textContent; b.setAttribute('aria-pressed', o.getAttribute('aria-pressed') || 'false'); }); }
    function aiutoZone() { if (!laterali()) return; el.classList.add('cg-zone-aiuto'); clearTimeout(tZone); tZone = setTimeout(() => el.classList.remove('cg-zone-aiuto'), 2800); }

    /* --- si parte: una sfida arriva dal link (#sfida=seme.metri.nome), la corsa del giorno da #giorno --- */
    if (el.getAttribute('data-corsa') !== '404') {
      const h = /[#&]sfida=([0-9a-z]+)\.(\d+)(?:\.([^&]*))?/.exec(location.hash || '');
      if (h) { let nome = ''; try { nome = decodeURIComponent(h[3] || '').slice(0, 24); } catch (e) {} modo = { tipo: 'sfida', seme: parseInt(h[1], 36) >>> 0, bersaglio: { punti: Math.min(999999, +h[2]), nome } }; }
      else if (/[#&]giorno\b/.test(location.hash || '')) modo = { tipo: 'giorno' };
    }
    // i boss in carne e ossa li disegna lo stesso motore degli avatar del sito, visti di lato
    const UMANI = {
      professore: { specie: 's-umano', pelle: 'p2', capelli: 'c-rasato', tinta: 't-grigio', barba: 'ba-piena', occhiali: 'g-tondi', sopracciglia: 's-folte', bocca: 'b-neutra', occhi: 'o-decisi', vestito: 'v-camicia', colore: 'k-rosso', collo: 'a-papillon' },
      chirurgo: { specie: 's-umano', pelle: 'p3', capelli: 'c-corto', tinta: 't-moro', occhi: 'o-decisi', sopracciglia: 's-decise', bocca: 'b-neutra', viso: 'm-mascherina', testa: 'h-cuffia', vestito: 'v-divisa', colore: 'k-menta' },
      primario: { specie: 's-umano', pelle: 'p2', capelli: 'c-ciuffo', tinta: 't-grigio', occhi: 'o-decisi', sopracciglia: 's-alzato', bocca: 'b-ghigno', occhiali: 'g-squadrati', vestito: 'v-primario', colore: 'k-notte', collo: 'a-fonendo' },
      c1: { specie: 's-umano', pelle: 'p1', capelli: 'c-chignon', tinta: 't-grigio', occhi: 'o-ciglia', sopracciglia: 's-arcuate', bocca: 'b-piccola', occhiali: 'g-tondi', vestito: 'v-dolcevita', colore: 'k-viola' },
      c2: { specie: 's-umano', pelle: 'p3', capelli: 'c-calvo', tinta: 't-grigio', barba: 'ba-lunga', occhi: 'o-decisi', sopracciglia: 's-folte', bocca: 'b-neutra', occhiali: 'g-monocolo', vestito: 'v-smoking', colore: 'k-nero', collo: 'a-medaglia' },
      c3: { specie: 's-umano', pelle: 'p5', capelli: 'c-ricci', tinta: 't-nero', occhi: 'o-assonnati', sopracciglia: 's-dritte', bocca: 'b-neutra', occhiali: 'g-squadrati', vestito: 'v-camicia', colore: 'k-blu', collo: 'a-cartellino' }
    };
    function montaBoss(S, U) {
      const tela2 = (wd, hg, f) => { const t = document.createElement('canvas'); t.width = wd; t.height = hg; const x = t.getContext('2d'); x.imageSmoothingEnabled = false; f(x, hg); return { t }; };
      const gira = (x, im, dx, hg, su) => { x.save(); x.translate(dx + im.width, hg - im.height - (su || 0)); x.scale(-1, 1); x.drawImage(im, 0, 0); x.restore(); };     // guarda verso sinistra, i piedi sul bordo basso
      const s = n => S[n][0], sotto = (x, im, dx, hg) => x.drawImage(im, dx, hg - im.height);
      // a Natale il Primario porta il cappello rosso: si cerca dov'e' la cima della sua testa e lo si appoggia li', girato come lui
      const cappello = (x, im, dx, hg) => {
        let cy = 2, cx = im.width / 2;
        try {
          const t = document.createElement('canvas'); t.width = im.width; t.height = im.height; const y = t.getContext('2d'); y.drawImage(im, 0, 0);
          const d = y.getImageData(0, 0, t.width, t.height).data, riga = r => { let a = -1, b = -1; for (let i = 0; i < t.width; i++) if (d[(r * t.width + i) * 4 + 3] > 60) { if (a < 0) a = i; b = i; } return [a, b]; };
          for (let r = 0; r < t.height; r++) { const p = riga(r); if (p[0] >= 0 && p[1] - p[0] >= 3) { const q = riga(Math.min(t.height - 1, r + 6)); cy = r; cx = q[0] >= 0 ? (q[0] + q[1]) / 2 : (p[0] + p[1]) / 2; break; } }
        } catch (e) {}
        const k = s('cappello'), hx = Math.round(dx + im.width - cx - 8), hy = hg - im.height + cy - 7;
        x.save(); x.translate(hx + k.width, hy); x.scale(-1, 1); x.drawImage(k, 0, 0); x.restore();
      };
      return {
        professore: tela2(70, 70, (x, hg) => { gira(x, U.professore, 24, hg); sotto(x, s('scrivania'), 0, hg); }),
        segreteria: { t: s('boss-sportello') }, distributore: { t: s('boss-distributore') }, scheletro: { t: s('boss-scheletro') }, supervirus: { t: s('boss-supervirus') },
        chirurgo: tela2(74, 70, (x, hg) => { gira(x, U.chirurgo, 28, hg); sotto(x, s('carrello'), 0, hg); }),
        defibrillatore: { t: s('boss-defibrillatore') },
        primario: tela2(100, 78, (x, hg) => { gira(x, U.primario, 54, hg); if (natale) cappello(x, U.primario, 54, hg); sotto(x, s('letto'), 0, hg); }),
        cercapersone: { t: s('boss-cercapersone') },
        commissione: tela2(104, 74, (x, hg) => { gira(x, U.c1, 2, hg, 8); gira(x, U.c3, 62, hg, 8); gira(x, U.c2, 32, hg, 14); sotto(x, s('boss-tavolo'), 5, hg); })
      };
    }
    const figura = (cfg, n) => AV.figura(cfg, 'lato', n, { posa: '', terra: false });
    { const ed = edizione(); natale = !!ed && ed.id === 'natale'; }
    fondi = preparaFondi(TERRA_Y); misura();
    Promise.all([preparaArte(), figura(UMANI.professore, 44), figura(UMANI.chirurgo, 44), figura(UMANI.primario, 44), figura(UMANI.c1, 38), figura(UMANI.c2, 38), figura(UMANI.c3, 38)]).then(t => {
      sprite = t[0]; corpi = montaBoss(sprite, { professore: t[1], chirurgo: t[2], primario: t[3], c1: t[4], c2: t[5], c3: t[6] });
      mostraInizio(); album(); icone();
    }).catch(() => { dato('invito').textContent = 'Non riesco a caricare il gioco su questo browser.'; });

    // nella pagina del gioco, la legenda dei bonus mostra le stesse targhette che si incontrano in corsia (data-corsa-icona="caffe" ...)
    function icone() {
      document.querySelectorAll('canvas[data-corsa-icona]').forEach(t => {
        const s = sprite[t.getAttribute('data-corsa-icona')]; if (!s || t.__fatta) return;
        t.__fatta = true; t.width = s[0].width * 2; t.height = s[0].height * 2;
        const x = t.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(s[0], 0, 0, t.width, t.height);
      });
    }

    /* --- per le prove: lo stato, il percorso, e corse simulate da un giocatore automatico --- */
    const gauss = () => Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) * Math.cos(6.283185 * Math.random());
    // il giocatore automatico guarda i nemici in arrivo e decide: giu', salto o niente. sigma = il suo errore di tempismo, in secondi
    function automatico(sigma) {
      tasti.giu = false; tasti.su = true;
      const v = corre(w.x / PXM), bassi = []; let giu = false, salto = false, errSalto = 0;
      for (const o of w.ost) {
        if (o.morto) continue;
        const u = o.X - w.x; if (u > v * 1.3) break;
        if (sigma && o.err == null) o.err = gauss() * sigma;
        const err = o.err || 0, vr = vel(o.X / PXM) * fattore;
        if (o.mov === 'raggio') {
          const fine = o.X + o.dura * vr; if (w.x > fine + 6) continue;
          if (o.alto) { if (u / v < .16 + err) giu = true; }
          else { const centro = ((o.X + fine) / 2 - w.x) / v; if (centro > -.1 && centro <= T_SALTO / 2 + err) salto = true; }
          continue;
        }
        if (o.apice) continue;
        const c = (o.boss ? (o.mov === 'lancio' ? vr : (stazione() - o.fronte - o.w - 2) / (o.tvE || o.tv)) : (o.k || 1) * vr) * (v / vr);      // a quanti pixel al secondo si avvicina
        const ts = u / v + (o.w / 2) / c;                          // secondi a quando il suo centro e' sulla colonna del giocatore
        if (ts < -(o.w / 2 + 34) / c) continue;                    // gia' alle spalle
        if (o.alto) { if (ts < .1 + (o.w / 2 + 34) / c + err) giu = true; }
        else { if (!bassi.length) errSalto = err; bassi.push(ts); }
      }
      // gli ostacoli bassi che arrivano a meno di tre decimi uno dall'altro si saltano insieme: il salto si centra sul gruppo
      if (bassi.length) { let fin = bassi[0]; for (let i = 1; i < bassi.length && bassi[i] - fin <= .3; i++) fin = bassi[i]; const centro = (bassi[0] + fin) / 2; if (centro <= T_SALTO / 2 + errSalto && centro > -.05) salto = true; }
      if (giu) tasti.giu = true; else if (salto && w.aTerra) salta();
    }
    // (per le prove) chi prova a saltare i nemici ad altezza di testa invece di abbassarsi: salto pieno, centrato su di loro
    function saltaGliAlti() {
      const v = corre(w.x / PXM);
      for (const o of w.ost) {
        if (o.morto || !o.alto || o.mov === 'raggio' || o.via === false || o.x + o.w < w.x - 26) continue;
        const c = o.boss ? (stazione() - o.fronte - o.w - 2) / (o.tvE || o.tv) : (o.k || 1) * v, ts = (o.x + o.w / 2 - w.x) / c;
        if (ts > 0 && ts <= T_SALTO / 2 && w.aTerra) { tasti.su = true; salta(); }
        break;
      }
    }
    el.__corsa = {
      stato: () => ({ fase, modo: modo.tipo, giusta: giustaOra, salvavita: w ? w.salvavita : false, m: w ? w.x / PXM : 0, y: w ? w.y : 0, larg, seme: w ? w.seme : 0,
        boss: w && w.boss ? w.boss.def.id : '', battuti: w ? w.battuti.slice() : [], natale,
        adrenalina: w ? w.adrenalina : 0, camomilla: w ? w.camomilla : 0, bis: w ? w.bis : false, freno: w && fase === 'corsa' ? freno() : 1,
        guida: w && w.guida ? (w.guida.o ? w.guida.o.lez : 0) : -1, sessione: w ? w.sessione : false, laureato: w ? w.laureato : false, tappa: w ? nomeTappa(w.tappa) : '', mappa: w ? AMBIENTI[ambDi(w.x / PXM)].nome : '', bonus: w ? w.bonus.filter(b => !b.preso).map(b => b.tipo + '@' + Math.round(b.x - w.x)) : [],
        ost: w ? w.ost.filter(o => !o.morto && o.X > w.x - 20).slice(0, 6).map(o => ({ tipo: o.tipo, x: Math.round(o.X - w.x), alto: !!o.alto, mov: o.mov || '', apice: !!o.apice, lampo: lampeggiaChi(o), su: Math.round(TERRA_Y - o.y - o.h), t: o.t == null ? null : +o.t.toFixed(3) })) : [] }),
      avvia, pausa, riprendi, album, cartolina, domanda: () => { const d = unaDomanda(); return { id: d.id || '', q: d.q, sbagliata: !!d.sbagliata, corso: d.corso }; }, pronte: () => caricaDomande().then(() => (domande || []).length), edizioneIl: (anno, mese, giorno) => { const e = edizione(new Date(anno, mese - 1, giorno)); return e ? e.id : ''; },
      figurine: () => sprite, corpi: () => corpi, musica: MUSICA, giradischi: () => ({ vivo: giradischi.vivo, brano: giradischi.brano, voluto: giradischi.voluto, n: giradischi.n, audio: audio ? audio.state : '', filtro: giradischi.cat ? Math.round(giradischi.cat.filtro.frequency.value) : 0, volume: giradischi.cat ? +giradischi.cat.volume.gain.value.toFixed(3) : 0 }), boss: () => BOSS.map(b => ({ id: b.id, nome: b.nome, grado: b.grado, aiuto: b.aiuto })),
      // un ostacolo addosso al giocatore, con i bonus che dico io. Che cosa succede?
      urto: (extra, o) => {
        w = nuovoMondo(1); Object.assign(w, extra || {}); fase = 'corsa';
        w.ost = [Object.assign({ tipo: 'libri', n: 0, X: w.x - 5, x: w.x - 5, w: 28, h: 32, y: TERRA_Y - 32 }, o || {})];
        collisioni();
        const esito = { fase, scoppiato: w.ost[0].morto === true, scudo: w.scudo, vaccini: w.vaccini, salvavita: w.salvavita, protetto: w.invinc > 0 };
        clearTimeout(tQuiz); coda.length = 0; w = null; fase = 'attesa'; mostraInizio(); return esito;
      },
      // ...e un bonus sulla strada del giocatore
      prendi: tipo => {
        w = nuovoMondo(1); fase = 'corsa'; w.y = -40; w.aTerra = false; w.bonus = [{ tipo, x: w.x - 4, y: TERRA_Y - 92 }];
        collisioni();
        const esito = { preso: w.bonus[0].preso === true, scudo: w.scudo, vaccini: w.vaccini, caffe: w.caffe, maschera: w.maschera, adrenalina: w.adrenalina, camomilla: +w.camomilla.toFixed(2) };
        coda.length = 0; w = null; fase = 'attesa'; mostraInizio(); return esito;
      },
      // il percorso di un seme fino a tot metri: nemici (con il loro modo di muoversi), bonus e boss, nell'ordine in cui si incontrano
      percorso: (seme, metri, opz) => {
        const prima = w, fin = metri * PXM, out = []; w = nuovoMondo(seme, opz);
        while (w.x < fin + 400) { w.x += 200; genera(); }
        w.ost.forEach(o => { if (o.X < fin) out.push(o.tipo + (o.mov ? ':' + o.mov : '') + (o.alto ? '^' : o.apice ? '~' : '_') + o.X); });
        w.bonus.forEach(b => { if (b.x < fin) out.push('+' + b.tipo + Math.round(b.x)); });
        w.elenco.forEach(id => out.push('boss:' + id));
        w = prima; coda.length = 0; return out;
      },
      // dove stanno i boss (in metri: da dove si presentano a dove finiscono) e quali bonus nascono
      conti: (seme, metri, opz) => {
        const prima = w, fin = metri * PXM, zone = []; w = nuovoMondo(seme, opz); let ultimo = null;
        while (w.x < fin + 400) { w.x += 200; genera(); const b = w.boss; if (b && b !== ultimo) { ultimo = b; zone.push([b.def.id, Math.round(b.x0 / PXM), Math.round(b.fine / PXM)]); } if (b && w.x > b.fine) w.boss = w.inArrivo.shift() || null; }
        const tipi = {}; w.bonus.forEach(b => { tipi[b.tipo] = (tipi[b.tipo] || 0) + 1; });
        w = prima; coda.length = 0; return { zone, bonus: tipi };
      },
      // una corsa giocata dal giocatore automatico (abile = false: non tocca i comandi). opz: { da: metri di partenza, boss: quale boss forzare }
      simula: (seme, limite, abile, sigma, opz) => {
        const salvaFase = fase; w = nuovoMondo(seme, opz); w.prova = true; fase = 'corsa'; let passi = 0, finita = false, contro = '';
        while (!finita && w.x / PXM < limite && passi++ < 4e6) {
          if (abile === false) { tasti.giu = false; tasti.su = false; } else automatico(sigma);
          if (w.boss && w.boss.detto) contro = w.boss.def.id;
          passo(PASSO);
          if (fase === 'quiz') { clearTimeout(tQuiz); fase = 'corsa'; finita = true; }
          if (fase === 'fine') finita = true;
        }
        const esito = { m: Math.floor(w.x / PXM), battuti: w.battuti.slice(), finita, contro: finita ? contro : '', elenco: w.elenco.slice(), laureato: w.laureato, t: +w.t.toFixed(1), bonus: w.conta.bonus };
        tasti.giu = tasti.su = false; coda.length = 0; w = null; fase = salvaFase === 'corsa' ? 'attesa' : salvaFase; mostraInizio();
        return esito;
      },
      // una corsa in cui il giocatore salta gli ostacoli bassi ma non si abbassa mai: per ogni nemico che passa ad altezza di testa,
      // se lo ha toccato o no (nessuno dovrebbe passare senza toccarlo). Gli urti si contano e basta: la corsa va avanti.
      // opz.saltaAlti: invece di restare in piedi, prova a saltarli (con il salto pieno, centrato su di loro)
      senzaGiu: (seme, metri, opz) => {
        const salvaFase = fase; w = nuovoMondo(seme, opz); w.prova = true; w.urti = []; fase = 'corsa'; let passi = 0;
        const conto = {}, visti = new Set(), saltaAlti = !!(opz && opz.saltaAlti);
        while (w.x / PXM < metri && passi++ < 4e6) {
          automatico(0); tasti.giu = false;
          if (saltaAlti) saltaGliAlti();
          passo(PASSO);
          for (const o of w.ost) {
            if (visti.has(o) || !o.alto || o.mov === 'raggio' ? false : o.x + o.w < w.x - 40) {
              visti.add(o); const k = (o.boss ? 'boss:' : '') + o.tipo + (o.mov ? ':' + o.mov : ''), c = conto[k] || (conto[k] = { toccati: 0, passati: 0, esempi: [] });
              if (w.urti.indexOf(o) >= 0) c.toccati++; else { c.passati++; if (c.esempi.length < 3) c.esempi.push(Math.round(o.X / PXM) + ' m'); }
            }
            if (o.mov === 'raggio' && o.alto && !visti.has(o) && w.x > o.X + o.dura * vel(o.X / PXM) * fattore + 10) { visti.add(o); const c = conto['boss:raggio-alto'] || (conto['boss:raggio-alto'] = { toccati: 0, passati: 0, esempi: [] }); if (w.urti.indexOf(o) >= 0) c.toccati++; else c.passati++; }
          }
          if (fase !== 'corsa') break;
        }
        tasti.giu = tasti.su = false; coda.length = 0; w = null; fase = salvaFase === 'corsa' ? 'attesa' : salvaFase; mostraInizio();
        return conto;
      },
      // (per le prove) una corsa automatica: per ogni nemico, se lampeggia in ogni istante in cui e' sullo schermo prima di incrociarti,
      // e da quanti secondi prima dell'incrocio non cambia piu' quota (per chi rimbalza alto: mai, passa sopra la testa)
      lampi: (seme, metri, opz) => {
        const salvaFase = fase; w = nuovoMondo(seme, opz); w.prova = true; fase = 'corsa'; let passi = 0;
        const dati = new Map(), cam = () => w.x - GIOC_CX;
        while (w.x / PXM < metri && passi++ < 4e6) {
          automatico(0); w.invinc = 5; passo(PASSO);
          for (const o of w.ost) {
            if (o.morto || o.mov === 'raggio' || (o.boss && !o.via && !o.inMano)) continue;
            const sx = o.x - cam(); if (sx > larg || sx + o.w < 0 || o.t == null && o.mov) continue;
            const d = dati.get(o) || (dati.set(o, { tipo: (o.boss ? 'boss:' : '') + o.tipo + (o.mov ? ':' + o.mov : '') + (o.mov === 'rimbalza' && o.apice ? '~' : ''), m: Math.round(o.X / PXM), visto: 0, lampi: 0, y: null, fermo: null, prima: o.t }), dati.get(o));
            if (o.t != null && o.t <= 0) continue;
            d.visto++; if (lampeggiaChi(o)) d.lampi++;
            if (d.y !== null && Math.abs(o.y - d.y) > .5) d.fermo = o.t;          // l'ultima volta che ha cambiato quota
            d.y = o.y;
          }
          if (fase !== 'corsa') break;
        }
        tasti.giu = tasti.su = false; coda.length = 0; w = null; fase = salvaFase === 'corsa' ? 'attesa' : salvaFase; mostraInizio();
        return [...dati.values()].filter(d => d.visto);
      },
      // porta una corsa simulata fino a un certo punto e la lascia ferma li', disegnata
      fotogramma: (seme, metri, extra, opz) => {
        w = nuovoMondo(seme, opz); w.prova = true; fase = 'corsa'; let passi = 0;
        while (w.x / PXM < metri && passi++ < 4e6) { automatico(0); if (opz && opz.saltaAlti) { tasti.giu = false; saltaGliAlti(); } w.invinc = 5; passo(PASSO); }
        w.invinc = 0; w.prova = false; tasti.su = tasti.giu = false; Object.assign(w, extra || {}); fase = 'pausa'; mostra(''); disegna(); hud(); coda.length = 0; $('.cg-banda').hidden = true;
        return { m: Math.floor(w.x / PXM), boss: w.boss ? w.boss.def.id : '' };
      }
    };
    return el.__corsa;
  }
  function tutte() { AV = window.CortexAvatar; if (!AV || !AV.figura) return; document.querySelectorAll('[data-corsa]').forEach(monta); }
  window.CortexCorsa = { monta: el => { AV = window.CortexAvatar; return monta(el); } };
  if (window.CortexAvatar && document.readyState !== 'loading') tutte(); else document.addEventListener('DOMContentLoaded', tutte);
})();
