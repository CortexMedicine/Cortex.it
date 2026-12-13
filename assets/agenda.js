/* Cortex: Agenda, la pagina. Tre viste: Oggi (il piano del giorno), Sessione (appelli e calendario), Libretto (voti e media).
   Qui si disegna e si raccolgono le scelte; i conti, il salvataggio e il piano stanno in agenda-motore.js. */
(function () {
  'use strict';
  const A = window.CortexAgenda; if (!A) return;
  const $ = (s, el) => (el || document).querySelector(s), $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CATALOGO = ((window.CATALOGO || {}).corsi || []).filter(c => c.href && A.CORSI[c.slug]);

  /* ================= testi, numeri e date ================= */
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const pl = (n, uno, tanti) => num(n) + ' ' + (n === 1 ? uno : tanti);
  const virgola = (x, d) => x.toFixed(d == null ? 2 : d).replace('.', ',');
  const dec = x => String(Math.round(x * 100) / 100).replace('.', ',');                                  // 28,5 e non 28,50
  const leggiNumero = t => parseFloat(String(t).replace(',', '.'));
  const parti = n => { const d = new Date(n * 86400000); return { g: d.getUTCDate(), m: d.getUTCMonth(), a: d.getUTCFullYear(), s: A.settimana(n) }; };
  const anno = p => p.a === parti(A.oggi()).a ? '' : ' ' + p.a;
  const dataLunga = n => { const p = parti(n); return GIORNI[p.s] + ' ' + p.g + ' ' + MESI[p.m] + anno(p); };
  const dataCorta = n => { const p = parti(n); return p.g + ' ' + MESI[p.m].slice(0, 3); };
  const quando = n => n === 0 ? 'oggi' : n === 1 ? 'domani' : n < 0 ? (n === -1 ? 'ieri' : pl(-n, 'giorno', 'giorni') + ' fa') : 'tra ' + n + ' giorni';
  const { tempo, aParole } = A, tempoGrande = sec => tempo(sec).replace(/ (h|min)/g, '<i>$1</i>');          // numeri grandi, unita' piccole
  // «Cardiologia e Chirurgia cardiovascolare» → «Cardiologia»: il nome che si usa parlando
  const corto = slug => A.CORSI[slug].t.split(/,| e /)[0];
  const nomeDi = corsi => corsi.map(corto).join(' + ');
  const colore = es => es && es.corsi.length ? A.CORSI[es.corsi[0]].c : '#9DB2FF';
  const SVG = (d, extra) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/></svg>';
  const IC = {
    via: SVG('M5 12h13M12 6l6 6-6 6'), piu: SVG('M12 5v14M5 12h14'), ok: SVG('M5 12.5l4.5 4.5L19 7.5'), chiudi: SVG('M6 6l12 12M18 6L6 18'), prima: SVG('M15 5l-7 7 7 7'), dopo: SVG('M9 5l7 7-7 7'),
    s: SVG('M12 7v5l3.5 2M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z'), r: SVG('M4.5 11a7.6 7.6 0 0 1 13.4-4L20 9M20 4v5h-5M19.5 13a7.6 7.6 0 0 1-13.4 4L4 15M4 20v-5h5'),
    n: SVG('M12 19V9M12 13c0-4 2.5-6 7-6 0 4.5-2.5 6.5-7 6.5M12 15.5c0-3-2-5-6.5-5 0 3.5 2 5.5 6.5 5.5'), g: SVG('M3.5 8V5.5A2 2 0 0 1 5.5 3.5H8M16 3.5h2.5a2 2 0 0 1 2 2V8M20.5 16v2.5a2 2 0 0 1-2 2H16M8 20.5H5.5a2 2 0 0 1-2-2V16M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z'),
    o: SVG('M4 12.5C4 8 7.5 5 12 5s8 3 8 7-3.5 7-8 7c-1.2 0-2.3-.2-3.3-.6L4.5 20l1-3.3C4.5 15.5 4 14 4 12.5z'), x: SVG('M5 12h9M10 7l5 5-5 5M19 6v12')
  };

  /* «Prepara l'esame», dalle pagine delle materie: agenda.html?prepara=chimica,fisica&data=2027-01-11 apre il modulo gia' compilato.
     Con ?corso=… (la barra dei corsi) il corso e' gia' scelto solo se l'Agenda e' ancora vuota */
  const INVITO = (() => {
    const q = new URLSearchParams(location.search), data = q.get('data') || '';
    return { corsi: (q.get('prepara') || q.get('corso') || '').split(',').filter((c, i, t) => A.CORSI[c] && t.indexOf(c) === i), data: A.numero(data) > A.oggi() ? data : '', apri: !!q.get('prepara') };
  })();
  const pulisciIndirizzo = () => { INVITO.apri = false; if (location.search) try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {} };
  function invito() {
    if (!INVITO.apri || !INVITO.corsi.length || $('#og-inizio')) return;                                   // con l'Agenda vuota il modulo e' gia' nella pagina
    const es = A.inArrivo(S).find(e => INVITO.corsi.every(c => e.corsi.indexOf(c) >= 0)); pulisciIndirizzo();
    if (es && es.piano) messaggio(es.nome + ' è già nella tua Agenda'); else foglio(es || null, es ? { piano: true } : { corsi: INVITO.corsi, data: INVITO.data });
  }

  /* ================= stato ================= */
  let S = A.leggi(), D = {}, SIT = null, PREV = [], rete = true, vista = 'oggi';
  const viste = ['oggi', 'sessione', 'libretto'];

  async function carica() {
    try { const r = await A.prepara(); S = r.s; D = r.dati; rete = true; } catch (e) { S = A.leggi(); rete = false; }
    ricava(); premia(); disegna();
  }
  function ricava() {
    SIT = A.situazione(S);
    PREV = A.conPiano(S).filter(es => es.corsi.every(c => D[c])).map(es => ({ es, giorni: A.previsione(S, es, D) }));
  }
  const premia = () => { const P = window.CortexProfilo; if (SIT && SIT.chiuso && P && P.premiaPiano) P.premiaPiano(); };
  function disegna() { ({ oggi: disegnaOggi, sessione: disegnaSessione, libretto: disegnaLibretto })[vista](); }

  // un messaggio in basso, con «Annulla» quando si e' tolto qualcosa
  const NON_SALVA = 'Non riesco a salvare: il browser non ha spazio, o blocca il salvataggio (per esempio in navigazione anonima).';
  let tMess = 0, fallito = 0;
  function messaggio(testo, annulla) {
    if (Date.now() - fallito < 500 && testo !== NON_SALVA) return;                    // «voto aggiunto» non deve coprire l'errore
    const el = $('#ag-messaggio'); clearTimeout(tMess); el.textContent = testo;
    if (annulla) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Annulla'; b.onclick = () => { el.classList.remove('su'); annulla(); }; el.append(b); }
    el.classList.add('su'); tMess = setTimeout(() => el.classList.remove('su'), annulla ? 8000 : 4200);
  }

  /* ================= le tre viste ================= */
  function mostra(v, conFuoco) {
    vista = viste.indexOf(v) >= 0 ? v : 'oggi';
    viste.forEach(x => { $('#v-' + x).hidden = x !== vista; });
    $$('#ag-schede a').forEach(a => { if (a.dataset.vista === vista) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    goccia(); disegna();
    if (conFuoco) window.scrollTo({ top: 0, behavior: RIDOTTO ? 'auto' : 'smooth' });
  }
  function goccia() { const a = $('#ag-schede a[aria-current]'), g = $('.ag-goccia'); if (a && g) { g.style.width = a.offsetWidth + 'px'; g.style.transform = 'translateX(' + a.offsetLeft + 'px)'; } }
  function vaiA(v) { try { history.pushState(null, '', '#' + v); } catch (e) {} mostra(v, true); }

  /* ================= OGGI ================= */
  function disegnaOggi() {
    const box = $('#v-oggi'), g = A.oggi(), arrivo = A.inArrivo(S), piani = A.conPiano(S), esiti = A.daRegistrare(S);
    if (!arrivo.length && !esiti.length) { if (!$('#og-inizio', box)) inizio(box); return; }
    const lato = [contaGiorni(arrivo), settimana(), insisti()].filter(Boolean).join('');
    box.innerHTML = esiti.map(cartaEsito).join('') +
      (arrivo.length ? '<div class="og-griglia"><div class="og-sx">' + eroe(piani, arrivo) + compitiHtml() + '</div><aside class="og-dx">' + lato + '</aside></div>' + villiHtml() : inizioBreve());
    if (arrivo.length) { livello(); assone(); villi(); }
  }

  /* --- la testata: che cosa c'e' da fare oggi, in una frase --- */
  function eroe(piani, arrivo) {
    const g = A.oggi(), sit = SIT, esame = arrivo.find(e => A.mancano(e) === 0), prossimo = arrivo[0], az = [];
    let occ = dataLunga(g), tit, testo = '', cellula = true;
    const via = t => { const v = sit.prossimo; return v ? '<button type="button" class="btn-grad" data-fai="via">' + t + IC.via + '</button><p class="og-poi">' + poi(v) + '</p>' : ''; };
    const avanti = piani.some(e => D[e.corsi[0]]) ? '<button type="button" class="btn-vetro" data-fai="avanti">' + IC.x + 'Mi porto avanti, 15 minuti</button>' : '';
    if (esame) {
      tit = 'Oggi c\'è l\'esame: <em>in bocca al lupo</em>'; testo = '<b>' + esc(esame.nome) + '</b>' + (esame.nota ? ', ' + esc(esame.nota) : '') + '. Per oggi niente domande nuove: quello che sai, lo sai.';
      if (sit.n && !sit.chiuso) az.push(via('Ripassa per gli altri esami')); else cellula = false;
    } else if (!piani.length) {
      const suo = arrivo.find(e => e.corsi.length); cellula = false; tit = esc((suo || prossimo).nome) + ' <em>' + quando(A.mancano(suo || prossimo)) + '</em>';
      testo = suo ? 'L\'appello è in calendario. Vuoi sapere cosa fare ogni giorno per arrivarci?' : 'L\'appello è in calendario. Per gli esami che trovi su Cortex ti preparo anche il piano di ripasso, giorno per giorno.';
      az.push(suo ? '<button type="button" class="btn-grad" data-fai="modifica" data-id="' + suo.id + '" data-piano="1">Prepara il piano' + IC.via + '</button>' : '<button type="button" class="btn-grad" data-fai="nuovo">Aggiungi un esame' + IC.via + '</button>');
    } else if (!sit.pronto) {
      cellula = false; tit = 'Non riesco a <em>preparare il piano</em>'; testo = rete ? 'Ricarica la pagina tra un momento.' : 'Per calcolare i compiti di oggi serve la connessione, solo la prima volta che apri l\'Agenda ogni giorno.';
      az.push('<button type="button" class="btn-grad" data-fai="riprova">Riprova</button>');
    } else if (!sit.n && piani.every(e => A.numero(e.piano.da) > g)) {
      cellula = false; const da = Math.min(...piani.map(e => A.numero(e.piano.da)));
      tit = 'Si comincia <em>' + (da === g + 1 ? 'domani' : GIORNI[A.settimana(da)] + (da - g > 6 ? ' ' + dataCorta(da) : '')) + '</em>'; testo = 'Il piano per ' + esc(piani[0].nome) + ' è pronto. Fino ad allora sei libero, oppure ti porti avanti.'; az.push(avanti);
    } else if (sit.libero) {
      cellula = false; tit = 'Oggi <em>riposo</em>'; testo = 'È un giorno libero: il piano ne tiene già conto.'; az.push(sit.prossimo ? via('Continua a portarti avanti') : '<button type="button" class="btn-vetro" data-fai="studia-oggi">Studio anche oggi</button>' + avanti);
    } else if (!sit.n) {
      tit = 'Oggi <em>niente da fare</em>'; testo = 'Hai già visto tutto il programma e non c\'è niente da ripassare. Le flashcard tornano da sole alla scadenza.'; az.push(avanti);
    } else if (sit.chiuso) {
      const d = domani(); tit = 'Per oggi <em>hai finito</em>'; testo = (sit.n === 1 ? 'Fatto' : 'Fatti tutti e ' + num(sit.n)) + '. ' + d; az.push(sit.prossimo ? via('Continua a portarti avanti') : avanti);
    } else {
      const resta = sit.n - sit.f, finale = sit.esami.every(e => e.finale || !e.n);
      tit = sit.f ? (resta === 1 ? 'Ne resta <em>uno</em>' : 'Ne restano <em>' + num(resta) + '</em>') : 'Oggi <em>' + pl(sit.n, 'esercizio', 'esercizi') + '</em>';
      const chi = piani.length === 1 ? esc(piani[0].nome) + ' ' + quando(A.mancano(piani[0])) : piani.slice(0, -1).map(e => esc(e.nome)).join(', ') + ' e ' + esc(piani[piani.length - 1].nome);
      testo = 'Circa ' + aParole(sit.w - sit.wf) + (finale ? '. Ultimi giorni: solo ripasso, niente di nuovo.' : sit.f ? ' e per oggi sei a posto.' : ', per arrivare pronto a ' + chi + '.');
      az.push(via(sit.f ? 'Continua' : 'Comincia'));
    }
    return '<section class="og-eroe' + (cellula ? '' : ' sola') + (sit.chiuso ? ' chiuso' : '') + '">' + (cellula ? cellulaHtml(sit) : '') +
      '<div class="og-dice"><p class="occhiello"><span>Oggi</span>' + occ + '</p><h2>' + tit + '</h2><p class="lead">' + testo + '</p><div class="og-az">' + az.join('') + '</div>' + avviso(sit) + '</div></section>';
  }
  const poi = v => v.c.k === 's' ? 'Prima la simulazione: 30 domande a tempo' : 'Prima: ' + esc(nomeCompito(v).t) + (v.es.corsi.length > 1 ? ' (' + esc(corto(v.c.s)) + ')' : '') + ', ' + pl(A.blocco(v).length, 'esercizio', 'esercizi');
  function domani() {
    const x = PREV.map(p => p.giorni[1]).filter(Boolean), sec = x.reduce((n, y) => n + y.sec, 0); if (!x.length) return 'Domani c\'è l\'esame: vai a dormire presto.';
    return x.every(y => y.libero) ? 'Domani è un giorno libero.' : sec ? 'Domani ti aspetta circa ' + aParole(sec) + '.' : '';
  }
  // l'avviso del mattino dopo: che fine ha fatto quello che non hai finito
  function avviso(sit) {
    const a = sit.av; if (!a || !sit.n || sit.chiuso || a.visto) return '';                 // nei giorni liberi e il giorno dell'esame non serve
    const min = s => Math.round(s / 60), piu = a.dopo && a.prima ? min(a.dopo) - min(a.prima) : 0, dove = 'è già distribuito sui giorni che restano' + (piu > 2 ? ': oggi circa ' + pl(piu, 'minuto', 'minuti') + ' in più' : ', quasi senza differenza');
    const t = a.saltati ? (a.saltati === 1 ? 'Hai saltato un giorno' : 'Hai saltato ' + a.saltati + ' giorni') + '. Quello che mancava ' + dove + '.' : (a.resti === 1 ? 'L\'esercizio rimasto' : 'I ' + num(a.resti) + ' esercizi rimasti') + ' dall\'ultima volta: il piano è rifatto e ' + (a.resti === 1 ? 'lo ritrovi' : 'li ritrovi') + ' nei prossimi giorni.';
    return '<p class="og-avviso">' + IC.r + '<span>' + t + '</span><button type="button" data-fai="visto" aria-label="Chiudi l\'avviso">' + IC.chiudi + '</button></p>';
  }

  /* --- la cellula che si riempie man mano che chiudi i compiti --- */
  function cellulaHtml(sit) {
    const semi = [.055, .075, .045, .08, .05], forme = [0, 2.1, 4.2, 0].map(f => A.goccia(160, 160, 132, semi, f)), vals = forme.join(';');
    const muovi = RIDOTTO ? '' : '<animate attributeName="d" dur="16s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.33;.66;1" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1" values="' + vals + '"/>';
    const onda = (h, l) => { let d = 'M0,' + h; for (let x = 0; x < 4; x++) d += ' q' + l / 4 + ',-' + h + ' ' + l / 2 + ',0 t' + l / 2 + ',0'; return d + ' V340 H0 Z'; };
    return '<div class="og-cellula" role="img" aria-label="Piano di oggi: ' + sit.f + ' di ' + sit.n + ' fatti"><svg viewBox="0 0 320 320" aria-hidden="true"><defs>' +
      '<linearGradient id="cel-g" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#3DF5A6"/><stop offset=".5" stop-color="#5B8CFF"/><stop offset="1" stop-color="#FF4D9D"/></linearGradient>' +
      '<radialGradient id="cel-f" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#1A2750" stop-opacity=".9"/><stop offset="1" stop-color="#070B17" stop-opacity=".95"/></radialGradient>' +
      '<clipPath id="cel-c"><path d="' + forme[0] + '">' + muovi + '</path></clipPath></defs>' +
      '<g clip-path="url(#cel-c)"><rect width="320" height="320" fill="url(#cel-f)"/><g class="cel-livello"><path class="cel-onda dietro" d="' + onda(13, 320) + '" fill="url(#cel-g)"/><path class="cel-onda" d="' + onda(9, 320) + '" fill="url(#cel-g)"/></g>' +
      '<g class="cel-organelli" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><g transform="translate(86 112) rotate(-28)"><rect x="-25" y="-12" width="50" height="24" rx="12"/><path d="M-15 -11v13M-7 11v-13M1 -11v13M9 11v-13M16 -9v11"/></g><g transform="translate(236 222) rotate(22)"><rect x="-25" y="-12" width="50" height="24" rx="12"/><path d="M-15 -11v13M-7 11v-13M1 -11v13M9 11v-13M16 -9v11"/></g><circle cx="232" cy="100" r="7"/><circle cx="250" cy="119" r="3.5"/><circle cx="217" cy="84" r="2.5"/><circle cx="84" cy="216" r="5"/><circle cx="102" cy="233" r="3"/></g></g>' +
      '<path class="cel-membrana" d="' + forme[0] + '" fill="none" stroke="url(#cel-g)" stroke-width="3">' + muovi + '</path></svg>' +
      '<p class="cel-testo">' + (sit.chiuso ? '<b class="cel-ok">' + IC.ok + '</b><span>piano chiuso</span>' : !sit.n ? '<b>0</b><span>per oggi</span>' : '<b>' + num(sit.f) + '</b><span>di ' + num(sit.n) + '</span>') + '</p></div>';
  }
  function livello() {                                         // il livello sale dopo un istante, cosi' si vede riempire
    const l = $('.cel-livello'); if (!l) return; const p = SIT.w ? SIT.wf / SIT.w : 0, y = SIT.chiuso ? -14 : 296 - p * 268;
    const metti = () => { l.style.transform = 'translateY(' + y.toFixed(1) + 'px)'; };
    if (RIDOTTO) metti(); else { l.style.transform = 'translateY(320px)'; requestAnimationFrame(() => requestAnimationFrame(metti)); }
  }

  /* --- i compiti, come nodi lungo un assone --- */
  function nomeCompito(v) {
    const c = v.c, f = c.ids.filter(i => i.charAt(0) === 'f').length, d = c.ids.length - f;
    const quali = (a, b) => [d ? pl(d, 'domanda' + a, 'domande' + b) : '', f ? pl(f, 'flashcard', 'flashcard') : ''].filter(Boolean).join(' e ');
    if (c.k === 's') return { t: 'Simulazione d\'esame', s: '30 domande a tempo, come all\'appello' };
    if (c.k === 'r') return { t: 'Ripasso', s: quali(' da rivedere', ' da rivedere') + (d && f ? ' in scadenza' : '') };
    if (c.k === 'g') return { t: 'Figure da riconoscere', s: pl(c.ids.length, 'struttura nuova', 'strutture nuove') };
    if (c.k === 'o') return { t: 'Interrogazione', s: pl(c.ids.length, 'domanda aperta', 'domande aperte') + ', da dire a voce' };
    const altri = c.t.length - 1; return { t: c.t[0], cod: A.codici(c), s: (altri ? (altri === 1 ? 'e «' + c.t[1] + '»' : 'e altri ' + altri + ' capitoli') + ' · ' : '') + quali(d === 1 ? ' nuova' : '', ' nuove') };
  }
  function compitiHtml() {
    // un gruppo per esame; se l'esame ha piu' corsi, un gruppo per corso, ognuno con il suo colore
    const gruppi = SIT.esami.filter(e => e.compiti.length).flatMap(e => e.es.corsi.length < 2 ? [{ e, vv: e.compiti, c: colore(e.es), t: e.es.nome, q: quando(A.mancano(e.es)) }]
      : [...new Set(e.compiti.map(v => v.c.s))].map(slug => ({ e, vv: e.compiti.filter(v => v.c.s === slug), c: A.CORSI[slug].c, t: corto(slug), q: '' })));
    if (!gruppi.length) return '';
    let primo = true;
    return '<section class="og-compiti" aria-label="Compiti di oggi">' + gruppi.map(x => {
      const conta = x.vv.filter(v => v.c.k !== 'x'), n = conta.reduce((t, v) => t + v.n, 0), f = conta.reduce((t, v) => t + v.f, 0), w = conta.reduce((t, v) => t + v.w, 0);
      return '<div class="og-gruppo" style="--c:' + x.c + '">' + (gruppi.length > 1 ? '<h3>' + esc(x.t) + '<small>' + [n ? (f ? num(f) + ' di ' + num(n) : tempo(w)) : '', x.q].filter(Boolean).join(' · ') + '</small></h3>' : '<h3>I compiti di oggi<small>' + tempo(w) + ' in tutto</small></h3>') +
      '<ol class="assone">' + x.vv.map(v => {
        const n = nomeCompito(v), fatto = !v.restano.length, ora = !fatto && primo; if (ora) primo = false;
        return '<li class="' + (fatto ? 'fatto' : ora ? 'ora' : '') + '"><button type="button" data-fai="compito" data-e="' + SIT.esami.indexOf(x.e) + '" data-i="' + x.e.compiti.indexOf(v) + '"' + (fatto ? ' disabled' : '') + '>' +
          '<i class="as-nodo" style="--p:' + (v.f / v.n * 100).toFixed(1) + '">' + (fatto ? IC.ok : IC[v.c.k]) + '</i><span class="comp-testo"><b>' + (v.c.k === 'x' ? '<em>In più</em> ' : '') + (n.cod ? '<code>' + n.cod + '</code> ' : '') + esc(n.t) + '</b><small>' + esc(n.s) + '</small></span>' +
          '<span class="comp-lato">' + (fatto ? 'Fatto' : v.f ? num(v.f) + ' di ' + num(v.n) : tempo(v.w)) + '</span></button></li>';
      }).join('') + '</ol></div>';
    }).join('') + '</section>';
  }
  // la linea che unisce i nodi: una curva dolce, con un impulso che corre verso il prossimo compito
  function assone() {
    $$('.assone').forEach(ol => {
      const vecchia = $('.assone-filo', ol.parentNode); if (vecchia) vecchia.remove();
      const nodi = $$('.as-nodo', ol); if (nodi.length < 2) return;
      const r0 = ol.getBoundingClientRect(), p = nodi.map(n => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2 - r0.left, r.top + r.height / 2 - r0.top]; });
      let d = 'M' + p[0].join(','), fin = ''; const lis = $$('li', ol), ora = lis.findIndex(l => l.classList.contains('ora')), tratto = (a, b, i) => { const k = (b[1] - a[1]) / 2, s = (i % 2 ? -1 : 1) * 15; return ' C' + [a[0] + s, a[1] + k * .8, b[0] + s, b[1] - k * .8, b[0], b[1]].map(x => x.toFixed(1)).join(','); };
      for (let i = 1; i < p.length; i++) { d += tratto(p[i - 1], p[i], i); if (i === ora) fin = 'M' + p[i - 1].join(',') + tratto(p[i - 1], p[i], i); }
      ol.insertAdjacentHTML('beforebegin', '<svg class="assone-filo" aria-hidden="true" style="top:' + ol.offsetTop + 'px;left:' + ol.offsetLeft + 'px" width="' + r0.width + '" height="' + r0.height + '"><path d="' + d + '"/>' + (fin && !RIDOTTO ? '<circle r="4"><animateMotion dur="2.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".5 0 .3 1" path="' + fin + '"/></circle>' : '') + '</svg>');
    });
  }

  /* --- la colonna a lato --- */
  const barraPrep = pr => '<div class="prep" aria-hidden="true">' + [['a', pr.sicure], ['b', pr.viste - pr.sicure], ['', pr.n - pr.viste]].filter(x => x[1]).map(x => '<i class="' + x[0] + '" style="flex:' + x[1] + '"></i>').join('') + '</div>';
  function contaGiorni(arrivo) {
    return '<section class="lato-carta"><h3>Conto alla rovescia</h3><ul class="conti">' + arrivo.slice(0, 4).map((e, i) => {
      const n = A.mancano(e), iscr = e.iscr && !e.iscritto && A.numero(e.iscr) >= A.oggi() ? A.numero(e.iscr) - A.oggi() : -1, pr = e.piano && e.corsi.every(c => D[c]) ? A.preparazione(e, D) : null;
      return '<li class="' + (i ? '' : 'primo') + '" style="--c:' + colore(e) + '"><a href="#sessione" data-fai="vista" data-vista="sessione"><b' + (n ? (n > 99 ? ' class="tre"' : '') + '>' + n + '<small>' + (n === 1 ? 'giorno' : 'giorni') + '</small>' : ' class="oggi">oggi') + '</b><span><strong>' + esc(e.nome) + '</strong><small>' + dataLunga(A.numero(e.data)) + '</small></span></a>' +
        (pr && pr.n ? barraPrep(pr) + '<p class="prep-testo">' + num(pr.viste) + ' viste su ' + num(pr.n) + (pr.sicure ? ', ' + num(pr.sicure) + (pr.sicure === 1 ? ' consolidata' : ' consolidate') : '') + '</p>' : '') +
        (iscr >= 0 && iscr <= 10 ? '<p class="iscr">Le iscrizioni chiudono ' + (iscr ? quando(iscr) : 'oggi') + '<button type="button" data-fai="iscritto" data-id="' + e.id + '">Iscrizione fatta</button></p>' : '') + '</li>';
    }).join('') + '</ul></section>';
  }
  function settimana() {
    if (!A.conPiano(S).length && !Object.keys(S.giorni).length) return '';
    const g = A.oggi(), P = window.CortexProfilo, r = P && P.riassunto ? P.riassunto() : null, serie = r ? r.serie : 0;
    const gg = Array.from({ length: 7 }, (_, i) => { const n = g - 6 + i, k = A.chiave(n), x = S.giorni[k] || {}, vale = !!(P && P.giornoFatto && P.giornoFatto(k)), tutto = x.c || vale && !x.n, q = tutto ? 1 : x.n ? Math.min(.9, x.f / x.n) : 0; return { n, q, st: tutto ? 'pieno' : x.l ? 'libero' : (q ? 'meta' : n === g ? 'adesso' : 'niente') + (vale ? ' vale' : ''), d: x.c ? 'piano chiuso' : x.n ? x.f + ' di ' + x.n : vale ? 'hai studiato' : x.l ? 'libero' : 'nessun piano' }; });
    return '<section class="lato-carta"><h3>Giorni di fila<b>' + serie + '</b></h3><ol class="sette">' + gg.map(x => '<li class="' + x.st + '" title="' + dataLunga(x.n) + ': ' + x.d + '"><i style="--q:' + x.q.toFixed(2) + '"></i><span aria-hidden="true">' + GIORNI[A.settimana(x.n)].charAt(0) + '</span><span class="solo-voce">' + dataLunga(x.n) + ': ' + x.d + '</span></li>').join('') + '</ol><p>Per la serie basta studiare un po\' ogni giorno, anche senza chiudere tutto il piano. I giorni liberi non la interrompono.</p></section>';
  }
  let DEB = [];
  function insisti() {
    DEB = A.conPiano(S).filter(es => A.mancano(es) > 0 && es.corsi.every(c => D[c])).flatMap(es => A.deboli(es, D, 3).map(x => Object.assign(x, { es }))).sort((a, b) => b.sb - a.sb).slice(0, 4).filter(x => x.voci.length);
    if (!DEB.length) return '';
    return '<section class="lato-carta"><h3>Dove insistere</h3><ul class="deboli">' + DEB.map((x, i) => '<li style="--c:' + A.CORSI[x.slug].c + '"><button type="button" data-fai="debole" data-i="' + i + '"><span><b>' + esc(x.t) + '</b><small>' + esc(x.cap.t) + ' · ' + pl(x.sb, 'errore', 'errori') + ' su ' + x.viste + '</small></span>' + IC.via + '</button></li>').join('') + '</ul></section>';
  }

  /* --- da qui all'esame: un villo per ogni giorno, alto quanto il tempo da studiare --- */
  let sel = 0;
  const giorniVilli = () => {
    const g = A.oggi(), fine = Math.max(...PREV.map(p => A.numero(p.es.data)));
    return Array.from({ length: fine - g + 1 }, (_, i) => { const voci = PREV.map(p => ({ es: p.es, x: p.giorni[i] })).filter(v => v.x); return { g: g + i, voci, sec: voci.reduce((n, v) => n + v.x.sec, 0), esami: A.inArrivo(S).filter(e => A.numero(e.data) === g + i), libero: !A.studia(S, g + i) }; });
  };
  function villiHtml() {
    if (!PREV.some(p => A.mancano(p.es) > 0)) return '';
    return '<section class="og-villi"><header><h2>Da qui <em>all\'esame</em></h2><ul class="vi-legenda">' + (PREV.length > 1 ? PREV : []).map(p => '<li style="--c:' + colore(p.es) + '"><i></i>' + esc(p.es.nome) + '</li>').join('') + '<li class="vi-chiave" style="--c:' + (PREV.length > 1 ? '#9AA6C0' : colore(PREV[0].es)) + '"><i></i>domande nuove<i class="chiaro"></i>ripasso</li></ul></header>' +
      '<div class="vi-scorri"><div class="vi-campo" id="villi" tabindex="0" role="slider" aria-label="Giorni da qui all\'esame: frecce per scorrere"></div></div><div class="vi-giorno" id="vi-giorno" aria-live="polite"></div></section>';
  }
  function villi() {
    const host = $('#villi'); if (!host) return;
    const gg = giorniVilli(), largo = host.parentNode.clientWidth, sx = 40, passo = Math.max(largo < 700 ? 17 : 10, Math.min(46, (largo - sx - 14) / gg.length)), W = Math.max(largo, sx + passo * gg.length + 14), H = 250, base = H - 34, cima = 46;
    const picco = Math.max(1800, ...gg.map(x => x.sec)), tacca = picco <= 3600 ? 1800 : picco <= 10800 ? 3600 : 7200, alto = s => s / picco * (base - cima), sp = Math.min(24, passo * .68);
    const X = i => sx + passo * (i + .5), villo = (x, y0, y1, punta) => { const a = x - sp / 2, b = x + sp / 2, r = punta ? Math.min(sp / 2, y0 - y1) : 0; return 'M' + a + ',' + y0 + ' V' + (y1 + r) + (r ? ' Q' + a + ',' + y1 + ' ' + x + ',' + y1 + ' Q' + b + ',' + y1 + ' ' + b + ',' + (y1 + r) : ' H' + b) + ' V' + y0 + 'Z'; };
    let righe = '', corpi = '', sotto = '', ultimo = -99;
    for (let t = tacca; t <= picco; t += tacca) righe += '<path class="vi-riga" d="M' + sx + ',' + (base - alto(t)) + ' H' + W + '"/><text class="vi-tacca" x="' + (sx - 8) + '" y="' + (base - alto(t) + 4) + '">' + tempo(t).replace(' min', '′') + '</text>';
    gg.forEach((x, i) => {
      const pezzi = []; x.voci.forEach(v => { const rip = v.x.ripasso + v.x.sim * 1800; if (rip > 30) pezzi.push([rip, colore(v.es), 1]); if (v.x.nuove > 30) pezzi.push([v.x.nuove, colore(v.es), 0]); });
      let y = base, dentro = ''; pezzi.forEach(([s, c, chiaro], k) => { const h = Math.max(3, alto(s)), su = y - h; dentro += '<path class="' + (chiaro ? 'chiaro' : '') + '" style="--c:' + c + '" d="' + villo(X(i), y, su, k === pezzi.length - 1) + '"/>'; y = su - 2; });
      if (!pezzi.length && !x.esami.length) dentro = '<circle class="vi-libero" cx="' + X(i) + '" cy="' + (base - 4) + '" r="2.6"/>';
      corpi += '<g class="vi-corpo" data-i="' + i + '" style="--i:' + i + ';transform-origin:' + X(i) + 'px ' + base + 'px">' + dentro + '</g>';
      x.esami.forEach((e, k) => { const dx = X(i) > W - 120, q = 14 + k * 17; corpi += '<g class="vi-esame" style="--c:' + colore(e) + '"><path d="M' + X(i) + ',' + base + ' V' + (q + 4) + '"/><circle cx="' + X(i) + '" cy="' + q + '" r="5"/><text x="' + (X(i) + (dx ? -11 : 11)) + '" y="' + (q + 4) + '" text-anchor="' + (dx ? 'end' : 'start') + '">' + esc(e.nome) + '</text></g>'; });
      if (i === 0 || x.esami.length || X(i) - ultimo > 74 && !gg.slice(i + 1, i + Math.ceil(60 / passo)).some(z => z.esami.length) && A.settimana(x.g) === 1) { sotto += '<text class="vi-data" x="' + X(i) + '" y="' + (base + 22) + '" text-anchor="' + (i ? X(i) > W - 40 ? 'end' : 'middle' : 'middle') + '">' + (i ? dataCorta(x.g) : 'oggi') + '</text>'; ultimo = X(i); }
    });
    host.style.width = W + 'px';
    host.innerHTML = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><rect class="vi-scelto" y="' + (cima - 12) + '" width="' + passo + '" height="' + (base - cima + 12) + '" rx="' + passo / 2 + '"/>' + righe + '<path class="vi-base" d="M' + sx + ',' + base + ' H' + W + '"/>' + corpi + sotto + '</svg>';
    const scelto = $('.vi-scelto', host), corpiEl = $$('.vi-corpo', host);
    const piega = i => { if (!RIDOTTO) corpiEl.forEach((c, k) => { const d = k - i; c.style.transform = i < 0 || Math.abs(d) > 4 ? '' : d ? 'skewX(' + (-Math.sign(d) * 6 / Math.abs(d)).toFixed(1) + 'deg)' : 'scaleY(1.05)'; }); };
    const scegli = i => {
      sel = Math.max(0, Math.min(gg.length - 1, i)); scelto.setAttribute('x', X(sel) - passo / 2);
      leggiGiorno(gg[sel]); host.setAttribute('aria-valuemin', 0); host.setAttribute('aria-valuemax', gg.length - 1); host.setAttribute('aria-valuenow', sel); host.setAttribute('aria-valuetext', dataLunga(gg[sel].g) + ': ' + (gg[sel].sec ? aParole(gg[sel].sec) : 'niente da studiare'));
    };
    const doveX = e => Math.floor((e.clientX - host.getBoundingClientRect().left - sx) / passo);
    host.onpointermove = e => { if (e.pointerType === 'mouse') { const i = doveX(e); if (i >= 0 && i < gg.length) { piega(i); if (i !== sel) scegli(i); } } };
    host.onpointerleave = () => piega(-1);
    host.onclick = e => scegli(doveX(e));
    host.onkeydown = e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7, Home: -999, End: 999 }[e.key]; if (!d) return; e.preventDefault(); scegli(sel + d); const c = host.parentNode, x = X(sel); if (x < c.scrollLeft + 60 || x > c.scrollLeft + c.clientWidth - 60) c.scrollLeft = x - c.clientWidth / 2; };
    scegli(Math.min(sel, gg.length - 1));
  }
  function leggiGiorno(x) {
    const el = $('#vi-giorno'), g = A.oggi(), righe = x.voci.filter(v => v.x.sec).map(v => {
      const c = v.x.capitoli, pezzi = [v.x.sim ? 'una simulazione' : '', v.x.nuove > 30 ? tempo(v.x.nuove) + ' di domande nuove' : '', v.x.ripasso > 30 ? tempo(v.x.ripasso) + ' di ripasso' : ''].filter(Boolean).join(', ');
      return '<li style="--c:' + colore(v.es) + '"><i></i><span><b>' + esc(v.es.nome) + '</b>: ' + pezzi + (c.length ? '<small>' + c.slice(0, 3).map(esc).join(' · ') + (c.length > 3 ? ' e altri ' + (c.length - 3) : '') + '</small>' : '') + '</span></li>';
    });
    const prima = x.voci.length && x.voci.every(v => v.x.prima);
    el.innerHTML = '<p><b>' + (x.sec ? (x.g === g ? '' : 'circa ') + aParole(x.sec) : x.esami.length ? 'Esame' : x.libero ? 'Libero' : prima ? 'Non è ancora cominciato' : 'Niente da studiare') + '</b><span>' + (x.g === g ? 'oggi, ' : x.g === g + 1 ? 'domani, ' : '') + dataLunga(x.g) + '</span></p><ul>' + x.esami.map(e => '<li style="--c:' + colore(e) + '"><i></i><span><b>' + esc(e.nome) + '</b>' + (e.nota ? ': ' + esc(e.nota) : '') + '</span></li>').join('') + righe.join('') + '</ul>' +
      (x.esami.length && !x.voci.length ? '' : '<button type="button" class="btn-vetro piccolo" data-fai="giorno" data-g="' + x.g + '">' + (x.libero ? 'Quel giorno studio' : x.g === g ? 'Oggi non studio' : 'Quel giorno non studio') + '</button>');
  }

  /* --- dopo l'esame: com'e' andata --- */
  const tasti = (fai, extra) => '<div class="tasti" role="group" aria-label="Voto">' + A.VOTI.map(v => '<button type="button" data-fai="' + fai + '" data-v="' + v + '"' + (extra || '') + '>' + (v > 30 ? '30L' : v) + '</button>').join('') + '</div>';
  function cartaEsito(e) {
    return '<section class="esito" style="--c:' + colore(e) + '" data-id="' + e.id + '"><div><p class="occhiello"><span>Esame</span>' + dataLunga(A.numero(e.data)) + '</p><h2>Com\'è andata <em>' + esc(e.nome) + '</em>?</h2><p>Segna il voto: va nel libretto e la media si aggiorna.</p></div>' +
      '<div class="esito-dx">' + (e.cfu ? '' : '<label class="ag-campo breve"><span>CFU</span><input type="text" inputmode="decimal" class="esito-cfu" placeholder="es. 9" maxlength="4"></label>') + tasti('esito') +
      '<p class="esito-altro"><button type="button" data-fai="esito" data-v="0">Idoneità</button>' + (e.corsi.length > 1 ? '<button type="button" data-fai="dividi" data-id="' + e.id + '">Erano esami separati: un voto per ciascuno</button>' : '') + '<button type="button" data-fai="rinvia" data-id="' + e.id + '">Non l\'ho passato o non l\'ho dato</button><button type="button" data-fai="togli" data-id="' + e.id + '">Toglilo dall\'Agenda</button></p></div></section>';
  }

  /* --- la prima volta --- */
  function inizio(box) {
    box.innerHTML = '<div class="og-inizio" id="og-inizio"><div class="in-testa"><p class="occhiello"><span>Agenda</span>Il piano di ripasso</p><h2>Quando hai <em>il prossimo esame?</em></h2><p class="lead">Scegli l\'esame e la data. Cortex divide capitoli, domande e flashcard nei giorni che restano, e ogni giorno ti dice cosa fare.</p></div><form class="modulo" novalidate></form></div>';
    modulo($('form', box), null, { corsi: INVITO.corsi, data: INVITO.data, inizio: true });
  }
  const inizioBreve = () => '<section class="og-eroe sola"><div class="og-dice"><p class="occhiello"><span>Oggi</span>' + dataLunga(A.oggi()) + '</p><h2>E adesso, <em>il prossimo?</em></h2><p class="lead">Aggiungi il prossimo esame e ti preparo il piano.</p><div class="og-az"><button type="button" class="btn-grad" data-fai="nuovo">Aggiungi un esame' + IC.via + '</button></div></div></section>';

  /* ================= SESSIONE ================= */
  let mese = null;
  function disegnaSessione() {
    const box = $('#v-sessione'), arrivo = A.inArrivo(S);
    box.innerHTML = '<header class="vi-testa"><div><h2>La tua <em>sessione</em></h2><p>' + (arrivo.length ? (arrivo.length === 1 ? 'Un esame in programma' : arrivo.length + ' esami in programma') + '. Il primo è ' + quando(A.mancano(arrivo[0])) + '.' : 'Metti qui gli appelli: tengo io il conto dei giorni.') + '</p></div><button type="button" class="btn-grad" data-fai="nuovo">' + IC.piu + 'Aggiungi un esame</button></header>' +
      '<div class="se-griglia"><div class="se-esami">' + A.daRegistrare(S).map(cartaEsito).join('') + (arrivo.map(cartaEsame).join('') || '<p class="ag-vuoto">Ancora nessun esame. Aggiungine uno: bastano il nome e la data.</p>') + '</div><div class="se-dx"><div id="calendario"></div>' + liberi(S.riposo, 'riposo') + '</div></div>';
    calendario();
  }
  function cartaEsame(e) {
    const n = A.mancano(e), pr = e.piano && e.corsi.every(c => D[c]) ? A.preparazione(e, D) : null, p = PREV.find(x => x.es.id === e.id), futuro = p ? p.giorni.filter(x => x.sec) : [], medio = futuro.length ? futuro.reduce((t, x) => t + x.sec, 0) / futuro.length : 0;
    const iscr = e.iscr && !e.iscritto ? A.numero(e.iscr) - A.oggi() : null;
    return '<article class="esame" style="--c:' + colore(e) + '"><div class="esame-conto"><svg viewBox="0 0 120 120" aria-hidden="true"><path d="' + A.goccia(60, 60, 50, [.06, .08, .05], e.nome.length) + '"/></svg><b' + (n > 99 ? ' class="tre"' : '') + '>' + n + '</b><small>' + (n === 1 ? 'giorno' : 'giorni') + '</small></div><div class="esame-testo"><h3>' + esc(e.nome) + '</h3><p>' + dataLunga(A.numero(e.data)) + (e.nota ? ' · ' + esc(e.nota) : '') + (e.cfu ? ' · ' + cfuTesto(e.cfu) + '\u00a0CFU' : '') + '</p>' +
      (e.piano ? '<p class="esame-piano">' + (pr && pr.n ? 'Piano ' + A.MISURE.find(m => m.id === e.piano.misura).nome.toLowerCase() + ': ' + num(pr.viste) + ' viste su ' + num(pr.n) + (medio ? ', circa ' + tempo(medio) + ' al giorno' : '') : 'Piano attivo') + '</p>' + (pr && pr.n ? barraPrep(pr) : '') : '') +
      (iscr != null && iscr >= 0 ? '<p class="iscr">Le iscrizioni chiudono ' + (iscr ? quando(iscr) + ', ' + dataCorta(A.numero(e.iscr)) : 'oggi') + '<button type="button" data-fai="iscritto" data-id="' + e.id + '">Iscrizione fatta</button></p>' : iscr != null ? '<p class="iscr tardi">Le iscrizioni sono chiuse dal ' + dataCorta(A.numero(e.iscr)) + '<button type="button" data-fai="iscritto" data-id="' + e.id + '">Sono iscritto</button></p>' : '') +
      (e.altre.length ? '<p class="altre">Altri appelli' + e.altre.map(d => '<button type="button" data-fai="sposta" data-id="' + e.id + '" data-d="' + d + '" title="Passa a questo appello">' + dataCorta(A.numero(d)) + '</button>').join('') + '</p>' : '') +
      '</div><div class="esame-az">' + (e.piano || !e.corsi.length ? '' : '<button type="button" class="btn-grad piccolo" data-fai="modifica" data-piano="1" data-id="' + e.id + '">Prepara il piano</button>') + '<button type="button" class="btn-vetro piccolo" data-fai="modifica" data-id="' + e.id + '">Modifica</button></div></article>';
  }
  const ORDINE7 = [1, 2, 3, 4, 5, 6, 0];
  function liberi(attivi, fai) {
    return '<fieldset class="liberi"><legend>Giorni liberi ogni settimana</legend><div>' + ORDINE7.map(g => '<button type="button" data-fai="' + fai + '" data-g="' + g + '" aria-pressed="' + (attivi.indexOf(g) >= 0) + '" aria-label="' + GIORNI[g] + '">' + GIORNI[g].slice(0, 3) + '</button>').join('') + '</div></fieldset>';
  }
  function calendario() {
    const el = $('#calendario'), g = A.oggi(), p = parti(g); if (!mese) mese = { a: p.a, m: p.m };
    const primo = Math.round(Date.UTC(mese.a, mese.m, 1) / 86400000), quanti = new Date(Date.UTC(mese.a, mese.m + 1, 0)).getUTCDate(), vuoti = (A.settimana(primo) + 6) % 7, esami = S.esami.filter(e => !e.chiuso);
    const picco = Math.max(1800, ...PREV.flatMap(x => x.giorni.map(y => y.sec)));
    let celle = '<i></i>'.repeat(vuoti);
    for (let d = 0; d < quanti; d++) {
      const n = primo + d, ee = esami.filter(e => A.numero(e.data) === n), altre = esami.filter(e => e.altre.some(x => A.numero(x) === n)), libero = n >= g && !A.studia(S, n), voci = PREV.map(x => ({ es: x.es, x: x.giorni[n - g] })).filter(v => v.x && v.x.sec), r = S.giorni[A.chiave(n)] || {}, sec = voci.reduce((t, v) => t + v.x.sec, 0);
      const dentro = voci.map(v => '<s style="--c:' + colore(v.es) + ';height:' + Math.max(8, v.x.sec / picco * 100).toFixed(0) + '%"></s>').join('');
      const dice = dataLunga(n) + (ee.length ? ': ' + ee.map(e => e.nome).join(', ') : '') + (libero ? ': libero' : sec ? ': circa ' + aParole(sec) : '') + (n < g && r.c ? ': piano chiuso' : '');
      celle += '<button type="button" class="' + [n === g ? 'oggi' : '', n < g ? 'passato' : '', libero ? 'libero' : '', ee.length ? 'esame' : '', r.c ? 'chiuso' : ''].filter(Boolean).join(' ') + '" data-fai="giorno" data-g="' + n + '"' + (n < g || ee.length ? ' disabled' : '') + (ee.length ? ' style="--c:' + colore(ee[0]) + '"' : '') + ' aria-label="' + esc(dice) + '" title="' + esc(dice) + '"><span>' + (d + 1) + '</span>' + (dentro ? '<em>' + dentro + '</em>' : '') + (altre.length ? '<u style="--c:' + colore(altre[0]) + '"></u>' : '') + '</button>';
    }
    el.innerHTML = '<section class="cal"><header><button type="button" data-fai="mese" data-d="-1" aria-label="Mese precedente">' + IC.prima + '</button><h3>' + MESI[mese.m] + ' ' + mese.a + '</h3><button type="button" data-fai="mese" data-d="1" aria-label="Mese successivo">' + IC.dopo + '</button></header><div class="cal-sett" aria-hidden="true">' + ORDINE7.map(x => '<span>' + GIORNI[x].charAt(0) + '</span>').join('') + '</div><div class="cal-giorni">' + celle + '</div><p>' + (PREV.length ? 'Tocca un giorno per renderlo libero, o di studio: il piano si sistema da solo.' : 'Tocca un giorno per segnarlo libero.') + '</p></section>';
  }

  /* ================= LIBRETTO ================= */
  let modificaVoto = '', tasto = 0, conCfu = '';
  const optVoti = v => '<option value="">Voto</option>' + A.VOTI.slice().reverse().map(x => '<option value="' + x + '"' + (x === v ? ' selected' : '') + '>' + (x > 30 ? '30 e lode' : x) + '</option>').join('') + '<option value="0"' + (v === 0 ? ' selected' : '') + '>Idoneità</option>';
  const cfuTesto = dec;
  function rigaVoto(x) {
    if (x && modificaVoto !== x.id) return '<li><button type="button" data-fai="apri-voto" data-id="' + x.id + '"><span class="lib-nome">' + esc(x.nome) + (x.data ? '<small>' + dataCorta(A.numero(x.data)) + ' ' + parti(A.numero(x.data)).a + '</small>' : '') + '</span><span class="lib-cfu">' + (x.cfu ? cfuTesto(x.cfu) + ' CFU' : 'CFU?') + '</span><b class="' + (x.voto > 30 ? 'lode' : x.voto ? '' : 'ido') + '">' + (x.voto > 30 ? '30L' : x.voto || 'Id.') + '</b></button></li>';
    const v = x || { id: '', nome: '', cfu: '', voto: null, data: '' };
    return (x ? '<li class="apre">' : '') + '<form class="lib-form" data-id="' + v.id + '" novalidate><label class="ag-campo nome"><span>Esame</span><input type="text" name="nome" value="' + esc(v.nome) + '" maxlength="60" list="nomi-esami" autocomplete="off" placeholder="Nome dell\'esame"></label><label class="ag-campo"><span>CFU</span><input type="text" inputmode="decimal" name="cfu" value="' + (v.cfu ? cfuTesto(v.cfu) : '') + '" maxlength="4" placeholder="0"></label><label class="ag-campo"><span>Voto</span><select name="voto">' + optVoti(v.voto) + '</select></label>' +
      (x ? '<label class="ag-campo"><span>Data</span><input type="date" name="data" value="' + v.data + '"></label>' : '') + '<div class="lib-az"><button type="submit" class="btn-grad piccolo">' + (x ? 'Salva' : IC.piu + 'Aggiungi') + '</button>' + (x ? '<button type="button" class="testuale" data-fai="chiudi-voto">Annulla</button><button type="button" class="testuale ko" data-fai="togli-voto" data-id="' + v.id + '">Elimina</button>' : '') + '</div></form>' + (x ? '</li>' : '');
  }
  function disegnaLibretto() {
    const box = $('#v-libretto'), c = A.carriera(S), L = S.laurea, ordinati = S.libretto.slice().sort((a, b) => (b.data || '') < (a.data || '') ? -1 : (b.data || '') > (a.data || '') ? 1 : b.t - a.t);
    box.innerHTML = '<header class="vi-testa"><div><h2>Il tuo <em>libretto</em></h2><p>' + (c.esami ? pl(c.esami, 'esame registrato', 'esami registrati') + (c.lodi ? ', ' + pl(c.lodi, 'lode', 'lodi') : '') + '.' : 'Segna voti e crediti: media e base di laurea si calcolano da sole.') + '</p></div></header>' +
      '<div class="lib-numeri"><div class="lib-num grande"><span>Media ponderata</span><b>' + (c.media ? virgola(c.media) : '—') + '</b><small>' + (c.media ? 'aritmetica ' + virgola(c.aritmetica) + (c.senzaCfu ? ' · ' + pl(c.senzaCfu, 'esame senza CFU non conta', 'esami senza CFU non contano') : '') : 'comincia dal primo esame') + '</small>' + andamento() + '</div>' +
      '<div class="lib-num"><span>Base di laurea</span><b>' + (c.media ? virgola(c.base, 1) : '—') + '</b><small>su 110, dalla media</small></div>' +
      '<div class="lib-num"><span>Crediti</span><b>' + cfuTesto(c.cfu) + '</b><small>su ' + c.cfuTot + '</small><div class="barra"><i style="width:' + Math.min(100, c.cfu / c.cfuTot * 100).toFixed(1) + '%"></i></div></div></div>' +
      '<div class="lib-griglia"><div class="lib-sx"><section class="lib-carta"><h3>Esami dati</h3>' + rigaVoto(null) + '<ul class="lib-lista">' + ordinati.map(rigaVoto).join('') + '</ul>' + (ordinati.length ? '' : '<p class="ag-vuoto">Il primo esame che aggiungi compare qui.</p>') + '</section></div>' +
      '<div class="lib-dx">' + serveHtml() + laureaHtml(c, L) + '</div></div><datalist id="nomi-esami">' + CATALOGO.map(x => '<option value="' + esc(x.titolo) + '">').join('') + '</datalist>';
  }
  // come si e' mossa la media, esame dopo esame
  function andamento() {
    const v = S.libretto.filter(x => x.voto && x.cfu > 0).sort((a, b) => (a.data || '9') < (b.data || '9') ? -1 : (a.data || '9') > (b.data || '9') ? 1 : a.t - b.t); if (v.length < 3) return '';
    const vale = A.carriera(S).vale; let s = 0, w = 0; const m = v.map(x => { s += vale(x.voto) * x.cfu; w += x.cfu; return s / w; }), W = 300, H = 78, min = Math.min(...v.map(x => vale(x.voto)), ...m) - .6, max = Math.max(30, ...m) + .6, X = i => 8 + i * (W - 16) / (v.length - 1), Y = y => H - 8 - (y - min) / (max - min) * (H - 16);
    let d = 'M' + X(0) + ',' + Y(m[0]).toFixed(1); for (let i = 1; i < m.length; i++) { const k = (X(i) - X(i - 1)) / 2; d += ' C' + [X(i - 1) + k, Y(m[i - 1]), X(i) - k, Y(m[i]), X(i), Y(m[i])].map(z => z.toFixed(1)).join(','); }
    return '<figure class="andamento"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Andamento della media: da ' + virgola(m[0]) + ' a ' + virgola(m[m.length - 1]) + '"><path d="' + d + '"/>' + v.map((x, i) => '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(vale(x.voto)).toFixed(1) + '" r="4"><title>' + esc(x.nome) + ': ' + A.nomeVoto(x.voto) + ', media ' + virgola(m[i]) + '</title></circle>').join('') + '</svg><figcaption><i></i>media<b></b>voti</figcaption></figure>';
  }
  // «quanto mi serve»: la tastiera dei voti e il voto minimo per arrivare a una media
  function serveHtml() {
    const c = A.carriera(S), L = S.laurea, prossimi = A.inArrivo(S).filter(e => e.cfu), es = prossimi.find(e => String(e.id) === conCfu), cfu = es ? es.cfu : +conCfu > 0 ? +conCfu : prossimi.length ? prossimi[0].cfu : 6;
    if (!conCfu) conCfu = prossimi.length ? prossimi[0].id : '6';
    const scelta = '<label class="ag-campo"><span>Per quale esame</span><select data-cambia="serve-esame">' + prossimi.map(e => '<option value="' + e.id + '"' + (e.id === conCfu ? ' selected' : '') + '>' + esc(e.nome) + ' (' + cfuTesto(e.cfu) + ' CFU)</option>').join('') + [3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18].map(n => '<option value="' + n + '"' + (String(n) === conCfu ? ' selected' : '') + '>Un esame da ' + n + ' CFU</option>').join('') + '</select></label>';
    if (!c.media) return '<section class="lib-carta"><h3>Quanto mi serve?</h3><p class="ag-vuoto">Aggiungi almeno un esame con voto e crediti: poi ti dico che voto serve al prossimo per arrivare alla media che vuoi.</p></section>';
    const v = tasto || 0, dopo = v ? c.con(v, cfu) : 0, delta = dopo - c.media, m = L.mira, k = m ? m.k : 'media', voluta = m ? (k === 'base' ? A.mediaDaBase(m.v) : m.v) : 0;
    let dice = ''; if (m) {
      const x = c.serve(voluta, cfu), minimo = A.VOTI.find(y => c.vale(y) >= x - 1e-9), n = (k === 'base' ? 'la base' : 'la media') + ' ad almeno ' + dec(m.v);
      if (x <= 18) dice = c.media >= voluta - 1e-9 ? 'Ci sei già: con qualsiasi voto a questo esame resti sopra.' : 'Basta passarlo: con 18 porti ' + n + '.';
      else if (minimo) dice = '<b>' + (minimo > 30 ? '30 e lode' : minimo) + '</b> Con ' + (minimo > 30 ? 'la lode' : minimo + (minimo < 30 ? ' o più' : '')) + ' porti ' + n + '.';
      else { const top = c.vale(31), serve = top > voluta ? (voluta * c.cfuVoto - c.somma) / (top - voluta) : Infinity, restano = Math.max(0, c.cfuTot - c.cfu); dice = 'Con un esame solo non si può. ' + (serve <= restano ? 'Ci arrivi prendendo il massimo in esami per circa ' + num(Math.ceil(serve - 1e-6)) + ' CFU.' : 'Anche con il massimo in tutti gli esami che restano, non ci si arriva: prova con un obiettivo più basso.'); }
    }
    return '<section class="lib-carta serve"><h3>Quanto mi serve?</h3>' + scelta + '<p class="serve-guida">Tocca un voto e guarda dove finisce la media.</p>' + tasti('prova').replace('data-v="' + v + '"', 'data-v="' + v + '" aria-pressed="true"') +
      '<p class="serve-dopo" aria-live="polite">' + (v ? 'Con ' + (v > 30 ? '30 e lode' : v) + ' la media va a <b>' + virgola(dopo) + '</b> <i class="' + (delta >= 0 ? 'su' : 'giu') + '">' + (delta >= 0 ? '+' : '−') + virgola(Math.abs(delta)) + '</i>, la base a <b>' + virgola(A.base(dopo), 1) + '</b>.' : 'Ora la media è <b>' + virgola(c.media) + '</b>.') + '</p>' +
      '<div class="mira"><span>Voglio portare</span><select data-cambia="mira-k" aria-label="Che cosa"><option value="media"' + (k === 'media' ? ' selected' : '') + '>la media</option><option value="base"' + (k === 'base' ? ' selected' : '') + '>la base di laurea</option></select><span class="mira-a">a<input type="text" inputmode="decimal" data-cambia="mira-v" maxlength="6" aria-label="Valore" placeholder="' + (k === 'base' ? '102' : '28') + '" value="' + (m ? dec(m.v) : '') + '"></span></div>' + (dice ? '<p class="mira-dice">' + dice + '</p>' : '') + '</section>';
  }
  function laureaHtml(c, L) {
    return '<section class="lib-carta lib-laurea"><h3>Verso la laurea</h3><ul><li><span>Base, dalla media</span><b>' + (c.media ? virgola(c.base, 1) : '—') + '</b></li>' + L.bonus.map((b, i) => '<li><input type="text" data-cambia="bonus-n" data-i="' + i + '" value="' + esc(b.n) + '" maxlength="40" aria-label="Nome del bonus"><input type="text" inputmode="decimal" data-cambia="bonus-p" data-i="' + i + '" value="' + (b.p ? dec(b.p) : '') + '" placeholder="0" maxlength="5" aria-label="Punti per ' + esc(b.n) + '"><button type="button" data-fai="togli-bonus" data-i="' + i + '" aria-label="Togli ' + esc(b.n) + '">' + IC.chiudi + '</button></li>').join('') + '</ul>' +
      (L.bonus.length < 8 ? '<button type="button" class="testuale" data-fai="piu-bonus">' + IC.piu + 'Aggiungi un bonus</button>' : '') + '<p class="laurea-tot"><span>Voto di laurea stimato</span><b>' + (c.media ? virgola(Math.min(110, c.finale), 1) + (c.finale > 110 ? '<small>oltre il 110 di ' + virgola(c.finale - 110, 1) + '</small>' : '') : '—') + '</b></p>' +
      '<details><summary>Regole della tua sede</summary><p>Punti bonus, arrotondamenti e peso della lode cambiano da un\'università all\'altra: controlla il regolamento del tuo corso e scrivi qui i valori giusti.</p><div class="regole"><label class="ag-campo"><span>Crediti totali</span><input type="text" inputmode="numeric" data-cambia="l-cfu" value="' + L.cfu + '" maxlength="3"></label><label class="ag-campo"><span>Il 30 e lode vale</span><select data-cambia="l-lode">' + [30, 30.5, 31, 32, 33].map(x => '<option value="' + x + '"' + (x === L.lode ? ' selected' : '') + '>' + dec(x) + '</option>').join('') + '</select></label></div></details></section>';
  }

  /* ================= il modulo dell'esame: serve per cominciare, aggiungere e modificare ================= */
  let F = null, giro = 0;
  function modulo(form, es, opz) {
    opz = opz || {}; const ora = new Date().getHours(), da = A.chiave(A.oggi() + (ora >= 21 ? 1 : 0));
    F = es ? JSON.parse(JSON.stringify(es)) : { id: A.idNuovo(), nome: '', corsi: [], data: '', altre: [], cfu: 0, nota: '', iscr: '', iscritto: 0, piano: null };
    Object.assign(F, { form, es, opz, nomeSuo: !!es && es.nome !== nomeDi(es.corsi), riposo: S.riposo.slice(), cerca: '', aperto: !F.corsi.length, senza: !!es && !es.piano && !opz.piano, p: Object.assign({ da, misura: '', tipi: { q: 1, f: 1, o: 1, g: 1 }, fuori: {} }, F.piano || {}) });
    if (!es && opz.corsi && opz.corsi.length) { F.corsi = opz.corsi.slice(); F.aperto = false; }
    if (!es && opz.data) F.data = opz.data;
    if (F.piano && A.numero(F.p.da) < A.oggi()) F.cominciato = F.p.da;
    form.innerHTML = '<div class="mo-passo" data-p="corsi"></div><div class="mo-passo" data-p="data"></div><div class="mo-passo" data-p="misura" aria-live="polite"></div><div class="mo-passo" data-p="altro"></div><div class="mo-piede"></div>';
    ['corsi', 'data', 'misura', 'altro', 'piede'].forEach(ridisegna); calcolaStime();
  }
  const pezzo = p => p === 'piede' ? $('.mo-piede', F.form) : $('[data-p="' + p + '"]', F.form);
  const senzaSegni = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function trovati() {
    const q = senzaSegni(F.cerca).trim(), conProgressi = slug => { const c = CATALOGO.find(x => x.slug === slug); try { return !!(c && localStorage.getItem(c.progressi.chiave)); } catch (e) { return false; } };
    return CATALOGO.filter(c => !q || senzaSegni(c.titolo + ' ' + (c.parole || []).join(' ')).indexOf(q) >= 0).map(c => [conProgressi(c.slug) ? 0 : 1, c]).sort((a, b) => a[0] - b[0] || a[1].anno - b[1].anno || a[1].ordine - b[1].ordine).map(x => x[1]);
  }
  const gettone = (slug, su) => '<button type="button" class="ag-gettone" data-mo="corso" data-s="' + slug + '" aria-pressed="' + su + '" style="--c:' + A.CORSI[slug].c + '"><i>' + A.CORSI[slug].s + '</i>' + esc(corto(slug)) + (su ? IC.chiudi : '') + '</button>';
  function elencoCorsi() { const t = trovati(); return t.filter(c => F.corsi.indexOf(c.slug) < 0).map(c => gettone(c.slug, false)).join('') || (F.cerca.trim() && !F.corsi.length ? '<p class="mo-nota">Non è tra i corsi di Cortex. Va in calendario con il nome «' + esc(F.cerca.trim()) + '», senza piano di ripasso.</p>' : ''); }
  function ridisegna(p) {
    const el = pezzo(p), g = A.oggi();
    if (p === 'corsi') el.innerHTML = '<h3>Che esame è?</h3><div class="ag-gettoni scelti">' + F.corsi.map(s => gettone(s, true)).join('') + (F.corsi.length && !F.aperto ? '<button type="button" class="ag-gettone piu" data-mo="apri">' + IC.piu + 'un altro corso, se l\'esame è integrato</button>' : '') + '</div>' +
      (F.aperto ? '<label class="ag-campo"><span class="solo-voce">Cerca il corso</span><input type="text" data-mo="cerca" value="' + esc(F.cerca) + '" placeholder="' + (F.corsi.length ? 'Cerca un altro corso' : 'Cerca: cardiologia, anatomia…') + '" autocomplete="off" maxlength="60"></label><div class="ag-gettoni elenco">' + elencoCorsi() + '</div>' : '');
    if (p === 'data') el.innerHTML = '<h3>Quando?</h3><div class="mo-data"><label class="ag-campo"><span class="solo-voce">Data dell\'appello</span><input type="date" data-mo="data" value="' + F.data + '" min="' + A.chiave(g) + '"></label><p class="mo-quando">' + (F.data ? (A.numero(F.data) < g ? 'Questa data è già passata.' : '<b>' + quando(A.numero(F.data) - g) + '</b>, ' + dataLunga(A.numero(F.data))) : 'Il giorno dell\'appello, anche se non è ancora sicuro: si cambia quando vuoi.') + '</p></div>';
    if (p === 'misura') disegnaMisura(el);
    if (p === 'altro') disegnaAltro(el);
    if (p === 'piede') {
      const ok = (F.corsi.length || F.cerca.trim() || F.nome) && F.data && A.numero(F.data) >= g, pianoOk = F.corsi.length && !F.senza;
      el.innerHTML = '<button type="submit" class="btn-grad"' + (ok ? '' : ' disabled') + '>' + (pianoOk && !(F.es && F.es.piano) ? 'Crea il piano' : F.es ? 'Salva' : 'Metti in calendario') + IC.via + '</button>' + (F.es ? '<button type="button" class="testuale ko" data-mo="elimina">Elimina l\'esame</button>' : F.opz.inizio ? '' : '<button type="button" class="testuale" data-mo="chiudi">Annulla</button>') + '<p class="mo-errore" role="alert"></p>';
    }
  }
  function disegnaMisura(el) {
    el.hidden = !F.corsi.length || !F.data || A.numero(F.data) < A.oggi(); if (el.hidden) return;
    const st = F.stime; let corpo;
    if (F.senza) corpo = '<p class="mo-nota">Solo in calendario, senza piano. <button type="button" class="testuale" data-mo="con-piano">Prepara il piano</button></p>';
    else if (st === 'rete') corpo = '<p class="mo-nota">Non riesco a leggere il programma del corso: controlla la connessione. <button type="button" class="testuale" data-mo="stime">Riprova</button></p>';
    else if (st === 'zero') corpo = '<p class="mo-nota">Non restano giorni di studio prima di questa data: puoi metterlo in calendario, oppure togliere qualche giorno libero.</p>';
    else corpo = '<div class="misure" role="radiogroup" aria-label="Quanto vuoi fare">' + A.MISURE.map(m => {
      const x = st && st[m.id], su = F.p.misura === m.id, duro = x && x.sec > A.TANTO;
      return '<button type="button" role="radio" aria-checked="' + su + '" class="misura' + (duro ? ' duro' : '') + '" data-mo="misura" data-m="' + m.id + '"><span>' + m.nome + '</span><b>' + (x ? (x.sec > 14 * 3600 ? '14<i>h e più</i>' : tempoGrande(x.sec)) : '…') + '<small>al giorno</small></b><small>' + (x ? (x.nuove ? (x.viste ? num(x.nuove) + ' esercizi nuovi' : num(x.n) + ' esercizi') + (m.id === 'tutto' ? ', tutto il programma' : ', da tutti i capitoli') : 'hai già visto tutto: solo ripasso') : 'calcolo…') + (st && st.bene === m.id ? '<em>Adatto al tempo che hai</em>' : '') + '</small></button>';
    }).join('') + '</div>' + (st ? (() => { const x = st[F.p.misura]; return x ? '<p class="mo-nota">' + (x.D === 1 && x.F === 0 ? 'Un solo giorno di studio' : pl(x.D, 'giorno', 'giorni') + ' di studio' + (x.F ? ' e poi ' + pl(x.F, 'giorno', 'giorni') + ' di solo ripasso' : '')) + (x.sec > A.TANTO ? '. È tanto: valuta un piano più corto o un altro appello.' : '.') + '</p>' : ''; })() : '');
    el.innerHTML = '<h3>Quanto vuoi fare?</h3>' + corpo;
  }
  function disegnaAltro(el) {
    const g = A.oggi(), aperti = $$('details', el).map(d => d.open), piano = F.corsi.length && !F.senza && F.data, inizi = [[g, 'oggi'], [g + 1, 'domani']], da = A.numero(F.p.da), tipi = [['q', 'Quiz e vero/falso'], ['f', 'Flashcard'], ['o', 'Domande aperte'], ['g', 'Figure']].filter(([t]) => F.corsi.some(c => !D[c] || D[c].quanti[t]));
    el.innerHTML = (piano ? (F.cominciato ? '' : '<div class="mo-riga"><span>Comincio</span><div class="ag-gettoni">' + inizi.map(([n, t]) => '<button type="button" class="ag-gettone" data-mo="da" data-d="' + A.chiave(n) + '" aria-pressed="' + (n === da) + '">' + t + '</button>').join('') + '<label class="ag-gettone' + (da > g + 1 ? ' su' : '') + '">' + (da > g + 1 ? dataCorta(da) : 'un altro giorno') + '<input type="date" data-mo="da" min="' + A.chiave(g) + '"' + (F.data ? ' max="' + A.chiave(A.numero(F.data) - 1) + '"' : '') + ' value="' + (da > g + 1 ? F.p.da : '') + '" aria-label="Comincio un altro giorno"></label></div></div>') +
      liberi(F.riposo, 'mo-riposo').replace(/data-fai/g, 'data-mo').replace('Giorni liberi ogni settimana', 'Giorni in cui non studi') +
      '<details' + (aperti[0] ? ' open' : '') + '><summary>Che cosa mettere nel piano</summary><div class="ag-gettoni">' + tipi.map(([t, n]) => '<button type="button" class="ag-gettone" data-mo="tipo" data-t="' + t + '" aria-pressed="' + !!F.p.tipi[t] + '">' + n + '</button>').join('') + '</div>' +
      F.corsi.filter(c => D[c]).map(c => '<h4>' + esc(corto(c)) + ': capitoli</h4><div class="capitoli">' + D[c].parti.map(p => '<div><p>' + esc(p.t) + '</p>' + p.capitoli.map(k => '<label><input type="checkbox" data-mo="cap" data-s="' + c + '" value="' + k.id + '"' + ((F.p.fuori[c] || []).indexOf(k.id) < 0 ? ' checked' : '') + '><span><code>' + k.cod + '</code> ' + esc(k.t) + '</span></label>').join('') + '</div>').join('') + '</div>').join('') +
      '<label class="ag-campo breve"><span>Ultimi giorni di solo ripasso</span><select data-mo="finale"><option value="">automatico' + (F.stime && F.stime.tutto ? ' (' + F.stime.tutto.Fauto + ')' : '') + '</option>' + [0, 1, 2, 3, 4, 5, 6, 7, 10, 14].map(n => '<option value="' + n + '"' + (F.p.finale === n ? ' selected' : '') + '>' + (n ? pl(n, 'giorno', 'giorni') : 'nessuno') + '</option>').join('') + '</select></label>' + (F.es ? '' : '<button type="button" class="testuale" data-mo="senza-piano">Non mi serve un piano: solo il calendario</button>') + '</details>' : '') +
      '<details' + (aperti[piano ? 1 : 0] ? ' open' : '') + '><summary>Nome, CFU, aula, iscrizioni e altri appelli</summary><div class="mo-campi"><label class="ag-campo largo"><span>Nome dell\'esame</span><input type="text" data-mo="nome" value="' + esc(F.nomeSuo ? F.nome : nomeDi(F.corsi) || F.cerca) + '" maxlength="60" autocomplete="off"></label><label class="ag-campo"><span>CFU</span><input type="text" inputmode="decimal" data-mo="cfu" value="' + (F.cfu ? cfuTesto(F.cfu) : '') + '" maxlength="4" placeholder="es. 9"></label><label class="ag-campo"><span>Ora e aula</span><input type="text" data-mo="nota" value="' + esc(F.nota) + '" maxlength="60" placeholder="9:00, aula 3"></label><label class="ag-campo"><span>Iscrizioni entro il</span><input type="date" data-mo="iscr" value="' + F.iscr + '"></label>' +
      '<div class="ag-campo largo"><span>Altri appelli, se questo salta</span><div class="mo-altre">' + F.altre.map((d, i) => '<button type="button" class="ag-gettone" data-mo="via-altra" data-i="' + i + '" aria-pressed="true" aria-label="Togli l\'appello del ' + dataCorta(A.numero(d)) + '">' + dataCorta(A.numero(d)) + IC.chiudi + '</button>').join('') + '<label class="ag-gettone piu">' + IC.piu + 'data<input type="date" data-mo="altra" min="' + A.chiave(g) + '" aria-label="Aggiungi un appello"></label></div></div></div></details>';
  }
  // i minuti al giorno delle tre misure, calcolati con i progressi che hai gia'
  async function calcolaStime() {
    const mio = ++giro, g = A.oggi(); F.stime = null; if (!F.corsi.length) { ridisegna('misura'); ridisegna('altro'); return; }
    const chi = F; try { await Promise.all(F.corsi.map(c => A.corso(c).then(x => { D[c] = x; }))); } catch (e) { if (mio === giro && F === chi) { F.stime = 'rete'; ridisegna('misura'); } return; }
    if (mio !== giro || F !== chi) return;
    if (F.data && A.numero(F.data) >= g) {
      const s = Object.assign({}, S, { riposo: F.riposo }), st = {}; let vuoto = false;
      A.MISURE.forEach(m => { const x = A.stima(s, { corsi: F.corsi, data: F.data, piano: Object.assign({ finale: null }, F.p, { misura: m.id }) }, D); if (!x) vuoto = true; else { x.Fauto = A.finaleAuto(x.G); st[m.id] = x; } });
      if (vuoto) F.stime = 'zero';
      else { st.bene = (A.MISURE.find(m => st[m.id].sec <= 7200) || A.MISURE[2]).id; F.stime = st; if (!F.p.misura) F.p.misura = st.bene; }
    }
    ridisegna('misura'); ridisegna('altro'); ridisegna('piede');
  }
  function salvaModulo() {
    const nome = (F.nomeSuo ? F.nome : nomeDi(F.corsi) || F.cerca).trim() || 'Esame', t = Date.now(), st = F.stime && F.stime[F.p.misura]; let piano = null;
    if (F.corsi.length && !F.senza && F.stime !== 'zero') {
      if (!st) { $('.mo-errore', F.form).textContent = 'Un momento: sto ancora calcolando il piano.'; return; }
      if (st.n === 0) { $('.mo-errore', F.form).textContent = 'Così nel piano non c\'è niente: scegli almeno un capitolo e un tipo di esercizio.'; return; }
      piano = { da: F.p.da, misura: F.p.misura, q: F.es && F.es.piano && F.es.piano.misura === F.p.misura && F.p.misura !== 'breve' ? F.es.piano.q : st.q, tipi: F.p.tipi, fuori: F.p.fuori, finale: F.p.finale };
      const p = F.es && F.es.piano, uguale = p && JSON.stringify([p.misura, p.tipi, p.fuori, p.finale, F.es.corsi, F.es.data]) === JSON.stringify([piano.misura, piano.tipi, piano.fuori, piano.finale, F.corsi, F.data]); if (uguale) { piano.ritmo = p.ritmo; piano.q = p.q; }
    }
    const nuovo = !F.es, dati = { id: F.id, nome, corsi: F.corsi, data: F.data, altre: F.altre, cfu: F.cfu, nota: F.nota, iscr: F.iscr, iscritto: F.iscritto, t, piano }, riposo = F.riposo;
    A.cambia(s => { const i = s.esami.findIndex(e => e.id === dati.id); if (i >= 0) s.esami[i] = dati; else s.esami.push(dati); if (s.riposo.slice().sort().join() !== riposo.slice().sort().join()) { s.riposo = riposo; s.riposoT = t; } });
    pulisciIndirizzo(); chiudiFoglio(); F = null; messaggio(nuovo ? (piano ? 'Piano pronto: si comincia' : nome + ' è in calendario') : 'Salvato'); if (nuovo && vista !== 'sessione') mostra('oggi', true);
  }
  function suModulo(e) {
    const el = e.target.closest('[data-mo]'); if (!el || !F) return; const k = el.dataset.mo, tipo = e.type, g = A.oggi();
    if (tipo === 'click' && el.tagName === 'BUTTON') {
      if (k === 'corso') { const s = el.dataset.s, i = F.corsi.indexOf(s); if (i >= 0) { F.corsi.splice(i, 1); delete F.p.fuori[s]; } else F.corsi.push(s); F.cerca = ''; F.aperto = !F.corsi.length; F.senza = F.senza && !!F.es && !F.corsi.length; ridisegna('corsi'); ridisegna('piede'); calcolaStime(); if (F.corsi.length && !F.data) { const d = $('input[data-mo="data"]', F.form); if (d) d.focus({ preventScroll: true }); } }
      else if (k === 'apri') { F.aperto = true; ridisegna('corsi'); $('input[data-mo="cerca"]', F.form).focus(); }
      else if (k === 'misura') { F.p.misura = el.dataset.m; ridisegna('misura'); const b = $('[data-m="' + F.p.misura + '"]', F.form); if (b) b.focus({ preventScroll: true }); }
      else if (k === 'da') { F.p.da = el.dataset.d; calcolaStime(); }
      else if (k === 'mo-riposo') { const n = +el.dataset.g, i = F.riposo.indexOf(n); if (i >= 0) F.riposo.splice(i, 1); else if (F.riposo.length < 6) F.riposo.push(n); calcolaStime(); }
      else if (k === 'tipo') { const t = el.dataset.t; F.p.tipi[t] = F.p.tipi[t] ? 0 : 1; calcolaStime(); }
      else if (k === 'senza-piano') { F.senza = true; ridisegna('misura'); ridisegna('altro'); ridisegna('piede'); }
      else if (k === 'con-piano') { F.senza = false; calcolaStime(); ridisegna('piede'); }
      else if (k === 'via-altra') { F.altre.splice(+el.dataset.i, 1); ridisegna('altro'); }
      else if (k === 'stime') calcolaStime(); else if (k === 'chiudi') chiudiFoglio(); else if (k === 'elimina') { const id = F.id; chiudiFoglio(); togliEsame(id); }
      return;
    }
    const v = el.value;
    if (tipo === 'input') {
      if (k === 'cerca') { F.cerca = v; $('.ag-gettoni.elenco', F.form).innerHTML = elencoCorsi(); if (!F.nomeSuo) { const n = $('input[data-mo="nome"]', F.form); if (n) n.value = nomeDi(F.corsi) || F.cerca; } ridisegna('piede'); }
      else if (k === 'nome') { F.nome = v; F.nomeSuo = !!v.trim(); } else if (k === 'nota') F.nota = v; else if (k === 'cfu') F.cfu = Math.max(0, Math.min(60, leggiNumero(v) || 0));
    }
    if (tipo === 'change') {
      if (k === 'data') { F.data = v; if (v && A.numero(F.p.da) >= A.numero(v)) F.p.da = A.chiave(g); ridisegna('data'); ridisegna('piede'); calcolaStime(); }
      else if (k === 'da' && v) { F.p.da = v; calcolaStime(); } else if (k === 'iscr') { F.iscr = v; F.iscritto = 0; }
      else if (k === 'altra' && v) { if (v !== F.data && F.altre.indexOf(v) < 0) F.altre.push(v); F.altre.sort(); ridisegna('altro'); }
      else if (k === 'finale') { if (v === '') delete F.p.finale; else F.p.finale = +v; calcolaStime(); }
      else if (k === 'cap') { const s = el.dataset.s, f = F.p.fuori[s] = (F.p.fuori[s] || []).filter(x => x !== v); if (!el.checked) f.push(v); if (!f.length) delete F.p.fuori[s]; calcolaStime(); }
    }
  }

  // il modulo in una finestra, dalle altre viste
  function foglio(es, opz) {
    let d = $('#ag-foglio'); if (!d) { d = document.createElement('dialog'); d.id = 'ag-foglio'; d.className = 'foglio'; document.body.append(d); d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => { d.innerHTML = ''; if ($('#og-inizio')) $('#v-oggi').innerHTML = ''; disegna(); }); ascolta(d); }
    d.innerHTML = '<header><h2>' + (es ? esc(es.nome) : 'Un altro <em>esame</em>') + '</h2><button type="button" class="foglio-x" aria-label="Chiudi">' + IC.chiudi + '</button></header><form class="modulo" novalidate></form>';
    $('.foglio-x', d).onclick = () => d.close(); modulo($('form', d), es, opz); d.showModal();
  }
  function chiudiFoglio() { const d = $('#ag-foglio'); if (d && d.open) d.close(); }

  /* ================= azioni ================= */
  function togliEsame(id) {
    const e = A.leggi().esami.find(x => x.id === id); if (!e) return;
    A.cambia(s => { s.esami = s.esami.filter(x => x.id !== id); s.via[id] = Date.now(); });
    messaggio(e.nome + ' tolto dall\'Agenda.', () => A.cambia(s => { delete s.via[id]; s.esami.push(Object.assign(e, { t: Date.now() })); }));
  }
  function cambiaEsame(id, fn) { A.cambia(s => { const e = s.esami.find(x => x.id === id); if (e) { fn(e, s); e.t = Date.now(); } }); }
  const trova = id => S.esami.find(e => e.id === id);
  const FAI = {
    via: () => { if (SIT.prossimo) A.avvia(SIT.prossimo); },
    compito: el => { const v = SIT.esami[+el.dataset.e].compiti[+el.dataset.i]; if (v && v.restano.length) A.avvia(v); },
    debole: el => { const x = DEB[+el.dataset.i]; if (x) A.avviaVoci(x.slug, x.voci.map(v => v.id), x.t); },
    avanti: async el => { el.disabled = true; const piani = A.conPiano(S); for (const e of piani) { const c = await A.portaAvanti(e.id).catch(() => null); if (c) { A.avvia(A.situazione().prossimo); return; } } el.disabled = false; messaggio('Non c\'è altro da anticipare: hai già visto tutto il programma.'); },
    vista: el => vaiA(el.dataset.vista), riprova: () => carica(), nuovo: () => foglio(null), modifica: el => foglio(trova(el.dataset.id), { piano: !!el.dataset.piano }),
    visto: () => A.cambia(s => { if (s.oggi && s.oggi.av) s.oggi.av.visto = 1; }),
    'studia-oggi': () => A.cambia(s => { s.speciali[A.chiave(A.oggi())] = 1; }),
    giorno: el => { const n = +el.dataset.g, k = A.chiave(n), era = A.studia(S, n); A.cambia(s => { const solito = s.riposo.indexOf(A.settimana(n)) < 0; if (solito === !era) delete s.speciali[k]; else s.speciali[k] = era ? 0 : 1; }); messaggio(dataLunga(n) + (era ? ': giorno libero' : ': si studia')); },
    riposo: el => { const n = +el.dataset.g; A.cambia(s => { const i = s.riposo.indexOf(n); if (i >= 0) s.riposo.splice(i, 1); else if (s.riposo.length < 6) s.riposo.push(n); s.riposoT = Date.now(); }); },
    mese: el => { const m = mese.m + +el.dataset.d; mese = { a: mese.a + Math.floor(m / 12), m: (m + 12) % 12 }; calendario(); },
    iscritto: el => cambiaEsame(el.dataset.id, e => { e.iscritto = 1; }),
    sposta: el => { const d = el.dataset.d; cambiaEsame(el.dataset.id, e => { e.altre = e.altre.filter(x => x !== d).concat(A.numero(e.data) >= A.oggi() ? e.data : []); e.data = d; e.iscr = ''; e.iscritto = 0; }); messaggio('Appello spostato al ' + dataCorta(A.numero(d)) + ': il piano è rifatto.'); },
    togli: el => togliEsame(el.dataset.id),
    dividi: el => A.cambia(s => { const i = s.esami.findIndex(x => x.id === el.dataset.id), e = s.esami[i], t = Date.now(); s.esami.splice(i, 1, ...e.corsi.map(c => Object.assign({}, e, { id: A.idNuovo(), nome: corto(c), corsi: [c], cfu: 0, piano: null, t }))); s.via[e.id] = t; }),
    rinvia: el => { const e = trova(el.dataset.id), dopo = e.altre.find(d => A.numero(d) > A.oggi()); foglio(Object.assign({}, e, { data: dopo || '', altre: e.altre.filter(d => d !== dopo), iscr: '', iscritto: 0 })); },
    esito: el => {
      const carta = el.closest('.esito'), id = carta.dataset.id, v = +el.dataset.v, campo = $('.esito-cfu', carta), cfu = campo ? Math.max(0, leggiNumero(campo.value) || 0) : 0, prima = A.carriera(S).media;
      if (campo && !cfu && v) { campo.focus(); campo.closest('.ag-campo').classList.add('serve'); messaggio('Scrivi i CFU: servono per la media ponderata.'); return; }
      A.cambia(s => { const e = s.esami.find(x => x.id === id); s.libretto.push({ id: A.idNuovo(), nome: e.nome, cfu: e.cfu || cfu, voto: v, data: e.data, t: Date.now() }); e.chiuso = 1; e.piano = null; e.t = Date.now(); });
      const dopo = A.carriera(A.leggi()).media; messaggio(v ? A.nomeVoto(v) + ' nel libretto: ' + (prima ? 'media da ' + virgola(prima) + ' a ' + virgola(dopo) : 'la media parte da ' + virgola(dopo)) : 'Idoneità registrata nel libretto');
    },
    'apri-voto': el => { modificaVoto = el.dataset.id; disegnaLibretto(); const i = $('.lib-lista input'); if (i) i.focus(); }, 'chiudi-voto': () => { modificaVoto = ''; disegnaLibretto(); },
    'togli-voto': el => { const id = el.dataset.id, x = S.libretto.find(y => y.id === id); modificaVoto = ''; A.cambia(s => { s.libretto = s.libretto.filter(y => y.id !== id); s.via[id] = Date.now(); }); messaggio(x.nome + ' tolto dal libretto.', () => A.cambia(s => { delete s.via[id]; s.libretto.push(Object.assign(x, { t: Date.now() })); })); },
    prova: el => { tasto = tasto === +el.dataset.v ? 0 : +el.dataset.v; const t = tasto; ridisegnaServe(); const b = $('.serve [data-v="' + (t || el.dataset.v) + '"]'); if (b) b.focus({ preventScroll: true }); },
    'togli-bonus': el => A.cambia(s => { s.laurea.bonus.splice(+el.dataset.i, 1); s.laurea.t = Date.now(); }), 'piu-bonus': () => { A.cambia(s => { s.laurea.bonus.push({ n: 'Bonus', p: 0 }); s.laurea.t = Date.now(); }); }
  };
  function ridisegnaServe() { const el = $('.lib-carta.serve'); if (el) el.outerHTML = serveHtml(); }
  function laurea(fn) { A.cambia(s => { fn(s.laurea); s.laurea.t = Date.now(); }); }
  const CAMBIA = {
    'serve-esame': v => { conCfu = v; ridisegnaServe(); },
    'mira-k': v => { const m = S.laurea.mira; laurea(l => { l.mira = m ? { k: v, v: v === 'base' ? Math.round(A.base(m.v) * 10) / 10 : Math.round(A.mediaDaBase(m.v) * 100) / 100 } : { k: v, v: v === 'base' ? 100 : 27 }; }); },
    'mira-v': v => { const n = leggiNumero(v), k = S.laurea.mira ? S.laurea.mira.k : 'media'; laurea(l => { l.mira = n > 0 ? { k: n > 33 ? 'base' : k, v: Math.min(n > 33 || k === 'base' ? 110 : 33, n) } : null; }); },
    'bonus-n': (v, el) => laurea(l => { l.bonus[+el.dataset.i].n = v.trim() || 'Bonus'; }), 'bonus-p': (v, el) => laurea(l => { l.bonus[+el.dataset.i].p = leggiNumero(v) || 0; }),
    'l-cfu': v => laurea(l => { l.cfu = leggiNumero(v) || 360; }), 'l-lode': v => laurea(l => { l.lode = +v; })
  };
  function salvaVoto(form) {
    const d = new FormData(form), id = form.dataset.id, nome = String(d.get('nome') || '').trim(), cfu = Math.max(0, leggiNumero(d.get('cfu')) || 0), voto = d.get('voto');
    const male = !nome ? 'nome' : voto === '' ? 'voto' : +voto && !cfu ? 'cfu' : ''; if (male) { const el = form.elements[male]; el.closest('.ag-campo').classList.add('serve'); el.focus(); return; }
    A.cambia(s => { const x = { id: id || A.idNuovo(), nome, cfu, voto: +voto, data: String(d.get('data') || ''), t: Date.now() }, i = s.libretto.findIndex(y => y.id === id); if (i >= 0) s.libretto[i] = x; else s.libretto.push(x); });
    modificaVoto = ''; if (!id) { const i = $('.lib-form input'); if (i) i.focus(); }
  }
  function ascolta(radice) {
    radice.addEventListener('click', e => { const el = e.target.closest('[data-fai]'); if (el && FAI[el.dataset.fai]) { e.preventDefault(); FAI[el.dataset.fai](el); } else suModulo(e); });
    radice.addEventListener('input', e => { const c = e.target.closest('.ag-campo.serve'); if (c) c.classList.remove('serve'); suModulo(e); });
    radice.addEventListener('change', e => { const el = e.target.closest('[data-cambia]'); if (el) CAMBIA[el.dataset.cambia](el.value, el); else suModulo(e); });
    radice.addEventListener('submit', e => { e.preventDefault(); if (e.target.classList.contains('lib-form')) salvaVoto(e.target); else if (F && F.form === e.target) salvaModulo(); });
  }

  /* ================= si parte ================= */
  const pagina = $('#agenda'); ascolta(pagina);
  $$('#ag-schede a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); if (a.dataset.vista !== vista) vaiA(a.dataset.vista); }));
  window.addEventListener('popstate', () => mostra(location.hash.slice(1)));
  // ogni salvataggio rifa' il piano e ridisegna
  A.su((s, ok) => { if (!ok) { fallito = Date.now(); messaggio(NON_SALVA); } else if (fallito) { fallito = 0; $('#ag-messaggio').classList.remove('su'); } carica(); });
  window.addEventListener('storage', e => { if (!e.key || e.key === A.K || /-allenamento-v1$/.test(e.key)) carica(); });
  window.addEventListener('pageshow', e => { if (e.persisted) carica(); });
  let giorno = A.oggi(); document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (giorno !== A.oggi()) { giorno = A.oggi(); mese = null; } carica(); } });
  let tR = 0, largo = innerWidth; window.addEventListener('resize', () => { clearTimeout(tR); tR = setTimeout(() => { goccia(); if (innerWidth !== largo) { largo = innerWidth; if (vista === 'oggi') { assone(); villi(); } } }, 150); });
  document.addEventListener('DOMContentLoaded', () => { premia(); if (vista === 'oggi' && SIT) disegna(); });      // profilo.js arriva dopo: solo adesso si sanno i giorni di fila
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { goccia(); if (vista === 'oggi') assone(); });
  vista = viste.indexOf(location.hash.slice(1)) >= 0 ? location.hash.slice(1) : 'oggi';
  ricava(); if (!A.conPiano(S).length || SIT.pronto) mostra(vista); else { viste.forEach(x => { $('#v-' + x).hidden = x !== vista; }); goccia(); }
  carica().then(invito);
})();
