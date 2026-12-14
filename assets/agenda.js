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
  const dataMese = n => { const p = parti(n); return p.g + '\u00a0' + MESI[p.m]; };          // lo spazio non va a capo: il numero resta col suo mese
  const quando = n => n === 0 ? 'oggi' : n === 1 ? 'domani' : n < 0 ? (n === -1 ? 'ieri' : pl(-n, 'giorno', 'giorni') + ' fa') : 'tra ' + n + ' giorni';
  const { aParole } = A, tempo = sec => A.tempo(sec).replace(/ /g, '\u00a0'), tempoGrande = sec => A.tempo(sec).replace(/ (h|min)/g, '<i>$1</i>');          // numeri grandi, unita' piccole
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

  const LUNA = '<svg class="luna" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.4 14.6A8.6 8.6 0 0 1 9.4 3.6a8.6 8.6 0 1 0 11 11z" fill="currentColor"/></svg>';
  // ridisegnare un pezzo di pagina senza perdere il posto di chi usa la tastiera
  function conFuoco(box, fai) {
    const a = document.activeElement, dentro = a && a !== document.body && box.contains(a), d = dentro ? a.dataset : {}, chi = ['fai', 'mo', 'cambia'].find(k => d[k]);
    const q = !dentro ? '' : chi ? '[data-' + chi + '="' + d[chi] + '"]' + ['g', 'id', 'd', 'v', 'i', 'vista'].filter(k => d[k] != null).map(k => '[data-' + k + '="' + d[k] + '"]').join('') : a.name && a.form && a.form.dataset.id != null ? 'form[data-id="' + a.form.dataset.id + '"] [name="' + a.name + '"]' : '';
    fai(); if (q) { const b = $(q, box); if (b) b.focus({ preventScroll: true }); }
  }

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
  function disegna() {
    const box = $('#v-' + vista); conFuoco(box, { oggi: disegnaOggi, sessione: disegnaSessione, libretto: disegnaLibretto }[vista]);
    const vuota = !S.esami.length && !S.libretto.length, sp = $('.ag-spiega'); sp.hidden = vista !== 'oggi';        // a chi ha gia' un piano la spiegazione resta chiusa, in fondo a Oggi
    if (sp.dataset.vuota !== String(vuota)) { sp.dataset.vuota = vuota; sp.open = vuota; }
    $('#ag-nuovo').hidden = vista === 'oggi' ? !!$('#og-inizio') : vista === 'sessione' && !A.inArrivo(S).length;      // li' il bottone c'e' gia', piu' grande
  }

  // un messaggio in basso, con «Annulla» quando si e' tolto qualcosa
  const NON_SALVA = 'Non riesco a salvare: il browser non ha spazio, o blocca il salvataggio (per esempio in navigazione anonima).';
  let tMess = 0, fallito = 0;
  function messaggio(testo, annulla) {
    if (Date.now() - fallito < 500 && testo !== NON_SALVA) return;                    // «voto aggiunto» non deve coprire l'errore
    const el = $('#ag-messaggio'); clearTimeout(tMess); el.textContent = testo.charAt(0).toUpperCase() + testo.slice(1);
    if (annulla) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Annulla'; b.onclick = () => { el.classList.remove('su'); annulla(); }; el.append(b); }
    el.classList.add('su'); tMess = setTimeout(() => el.classList.remove('su'), annulla ? 8000 : 4200);
  }

  /* ================= le tre viste ================= */
  function mostra(v, conFuoco) {
    vista = viste.indexOf(v) >= 0 ? v : 'oggi'; scheda(); disegna();
    if (conFuoco) window.scrollTo({ top: 0, behavior: RIDOTTO ? 'auto' : 'smooth' });
  }
  function scheda() {
    viste.forEach(x => { $('#v-' + x).hidden = x !== vista; });
    $$('#ag-schede a').forEach(a => { if (a.dataset.vista === vista) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    goccia();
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
      cellula = false; tit = 'Oggi <em>riposo</em>'; testo = 'Il piano ne tiene già conto: quello che c\'è da fare è sugli altri giorni.'; az.push(sit.prossimo ? via('Continua a portarti avanti') : '<button type="button" class="btn-vetro" data-fai="giorno" data-g="' + g + '">Studio anche oggi</button>' + avanti);
    } else if (!sit.n) {
      tit = 'Oggi <em>niente da fare</em>'; testo = 'Hai già visto tutto il programma e non c\'è niente da ripassare. Le flashcard tornano da sole alla scadenza.'; az.push(avanti);
    } else if (sit.chiuso) {
      const d = domani(); tit = 'Per oggi <em>hai finito</em>'; testo = (sit.n === 1 ? 'Fatto' : 'Fatti tutti e ' + num(sit.n)) + '. ' + d; az.push(sit.prossimo ? via('Continua a portarti avanti') : avanti);
    } else {
      const resta = sit.n - sit.f, finale = sit.esami.every(e => e.finale || !e.n);
      tit = sit.f ? (resta === 1 ? 'Ne resta <em>uno</em>' : 'Ne restano <em>' + num(resta) + '</em>') : 'Oggi <em>' + pl(sit.n, 'esercizio', 'esercizi') + '</em>';
      const chi = piani.length === 1 ? esc(piani[0].nome) + ' ' + quando(A.mancano(piani[0])) : piani.slice(0, -1).map(e => esc(e.nome)).join(', ') + ' e ' + esc(piani[piani.length - 1].nome);
      testo = 'Circa ' + aParole(sit.w - sit.wf) + (finale ? '. Ultimi giorni: solo ripasso, niente di nuovo.' : sit.f ? ' e per oggi sei a posto.' : ', per arrivare pronto a ' + chi + '.');
      az.push(via(sit.f ? 'Continua' : 'Comincia') + (sit.f ? '' : '<button type="button" class="testuale og-riposa" data-fai="giorno" data-g="' + g + '">' + LUNA + 'Oggi non studio</button>'));
    }
    return '<section class="og-eroe' + (cellula ? '' : ' sola') + (sit.chiuso ? ' chiuso' : '') + '">' + (cellula ? cellulaHtml(sit) : '') +
      '<div class="og-dice"><p class="occhiello"><span>Oggi</span>' + occ + '</p><h2>' + tit + '</h2><p class="lead">' + testo + '</p><div class="og-az">' + az.join('') + '</div>' + avviso(sit) + '</div></section>';
  }
  const poi = v => v.c.k === 's' ? 'Prima la simulazione: 30 domande a tempo' : 'Prima: ' + esc(nomeCompito(v).t) + (v.es.corsi.length > 1 ? ' (' + esc(corto(v.c.s)) + ')' : '') + ', ' + pl(A.blocco(v).length, 'esercizio', 'esercizi');
  function domani() {
    const x = PREV.map(p => p.giorni[1]).filter(Boolean), sec = x.reduce((n, y) => n + y.sec, 0); if (!x.length) return 'Domani c\'è l\'esame: vai a dormire presto.';
    return x.every(y => y.libero) ? 'Domani riposo.' : sec ? 'Domani ti aspetta circa ' + aParole(sec) + '.' : '';
  }
  // l'avviso del mattino dopo: che fine ha fatto quello che non hai finito
  function avviso(sit) {
    const a = sit.av; if (!a || !sit.n || sit.chiuso || a.visto) return '';                 // nei giorni di riposo e il giorno dell'esame non serve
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
  // la settimana: i giorni passati dicono com'e' andata, quelli che devono venire si accendono e si spengono
  function settimana() {
    if (!A.conPiano(S).length && !Object.keys(S.giorni).length) return '';
    const g = A.oggi(), lun = g - (A.settimana(g) + 6) % 7, P = window.CortexProfilo, r = P && P.riassunto ? P.riassunto() : null, serie = r ? r.serie : 0;
    return '<section class="lato-carta la-sett"><h3>La settimana' + (serie ? '<b>' + serie + '<small>' + (serie === 1 ? 'giorno' : 'giorni') + ' di fila</small></b>' : '') + '</h3><div class="gi-griglia corta"><div class="gi-riga">' +
      Array.from({ length: 7 }, (_, i) => cella(giornoDi(lun + i, S, PREV), true)).join('') + '</div></div><p>' + (g < lun + 6 ? 'Tocca un giorno per accenderlo o spegnerlo. ' : '') + 'Il riposo non interrompe i giorni di fila. <a href="#sessione" data-fai="vista" data-vista="sessione">Tutti i giorni</a></p></section>';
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
    for (let t = tacca; t <= picco; t += tacca) righe += '<path class="vi-riga" d="M' + sx + ',' + (base - alto(t)) + ' H' + W + '"/><text class="vi-tacca" x="' + (sx - 8) + '" y="' + (base - alto(t) + 4) + '">' + A.tempo(t).replace(' min', '′') + '</text>';
    gg.forEach((x, i) => {
      const pezzi = []; x.voci.forEach(v => { const rip = v.x.ripasso + v.x.sim * 1800; if (rip > 30) pezzi.push([rip, colore(v.es), 1]); if (v.x.nuove > 30) pezzi.push([v.x.nuove, colore(v.es), 0]); });
      let y = base, dentro = ''; pezzi.forEach(([s, c, chiaro], k) => { const h = Math.max(3, alto(s)), su = y - h; dentro += '<path class="' + (chiaro ? 'chiaro' : '') + '" style="--c:' + c + '" d="' + villo(X(i), y, su, k === pezzi.length - 1) + '"/>'; y = su - 2; });
      if (!pezzi.length && !x.esami.length) dentro = x.libero ? '<path class="vi-luna" transform="translate(' + (X(i) - 6) + ' ' + (base - 16) + ') scale(.5)" d="M20.4 14.6A8.6 8.6 0 0 1 9.4 3.6a8.6 8.6 0 1 0 11 11z"/>' : '<circle class="vi-libero" cx="' + X(i) + '" cy="' + (base - 4) + '" r="2.6"/>';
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
    el.innerHTML = '<p><b>' + (x.sec ? (x.g === g ? '' : 'circa ') + aParole(x.sec) : x.esami.length ? 'Esame' : x.libero ? 'Riposo' : prima ? 'Non è ancora cominciato' : 'Niente da studiare') + '</b><span>' + (x.g === g ? 'oggi, ' : x.g === g + 1 ? 'domani, ' : '') + dataLunga(x.g) + '</span></p><ul>' + x.esami.map(e => '<li style="--c:' + colore(e) + '"><i></i><span><b>' + esc(e.nome) + '</b>' + (e.nota ? ': ' + esc(e.nota) : '') + '</span></li>').join('') + righe.join('') + '</ul>' +
      (x.esami.length ? '' : '<button type="button" role="switch" aria-checked="' + !x.libero + '" class="interr lungo" data-fai="giorno" data-g="' + x.g + '"><span>' + (x.g === g ? 'Oggi' : x.g === g + 1 ? 'Domani' : 'Quel giorno') + (x.libero ? ' riposo' : ' studio') + '</span><i aria-hidden="true">' + LUNA + '</i></button>');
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
  const QUANTI = ['', 'Un esame', 'Due esami', 'Tre esami', 'Quattro esami', 'Cinque esami', 'Sei esami'];
  function disegnaSessione() {
    const box = $('#v-sessione'), arrivo = A.inArrivo(S), esiti = A.daRegistrare(S);
    if (!$('.se-cima', box)) box.innerHTML = '<div class="se-cima"></div><div class="se-giorni"></div>';
    $('.se-cima', box).innerHTML = esiti.map(cartaEsito).join('') + '<header class="vi-testa"><h2>' + (arrivo.length ? (QUANTI[arrivo.length] || arrivo.length + ' esami') + ', <em>' + (arrivo.length > 1 ? 'il primo ' : '') + quando(A.mancano(arrivo[0])) + '</em>' : 'Quando hai <em>il prossimo esame?</em>') + '</h2>' + (arrivo.length ? '' : '<p>Bastano il nome e la data: tengo io il conto dei giorni.</p><button type="button" class="btn-grad" data-fai="nuovo">' + IC.piu + 'Aggiungi un esame</button>') + '</header>' +
      (arrivo.length ? '<div class="se-esami">' + arrivo.map(cartaEsame).join('') + '</div>' : '');
    giorni($('.se-giorni', box));
  }
  function cartaEsame(e) {
    const n = A.mancano(e), pr = e.piano && e.corsi.every(c => D[c]) ? A.preparazione(e, D) : null, p = PREV.find(x => x.es.id === e.id), futuro = p ? p.giorni.filter(x => x.sec) : [], medio = futuro.length ? futuro.reduce((t, x) => t + x.sec, 0) / futuro.length : 0;
    const iscr = e.iscr && !e.iscritto ? A.numero(e.iscr) - A.oggi() : null;
    return '<article class="esame" style="--c:' + colore(e) + '"><div class="esame-conto"><svg viewBox="0 0 120 120" aria-hidden="true"><path d="' + A.goccia(60, 60, 50, [.06, .08, .05], e.nome.length) + '"/></svg><b' + (n > 99 ? ' class="tre"' : '') + '>' + n + '</b><small>' + (n === 1 ? 'giorno' : 'giorni') + '</small></div><div class="esame-testo"><div class="esame-cima"><h3>' + esc(e.nome) + '</h3><button type="button" class="testuale" data-fai="modifica" data-id="' + e.id + '" aria-label="Modifica ' + esc(e.nome) + '">Modifica</button></div>' +
      '<p>' + dataLunga(A.numero(e.data)) + '</p>' + (e.nota || e.cfu ? '<p>' + [e.nota ? esc(e.nota) : '', e.cfu ? cfuTesto(e.cfu) + '\u00a0CFU' : ''].filter(Boolean).join(' · ') + '</p>' : '') +
      (e.piano ? '<p class="esame-piano">' + (pr && pr.n ? 'Piano ' + A.MISURE.find(m => m.id === e.piano.misura).nome.toLowerCase() + ': ' + num(pr.viste) + ' viste su ' + num(pr.n) + (medio ? ', circa ' + tempo(medio) + ' al giorno' : '') : 'Piano attivo') + '</p>' + (pr && pr.n ? barraPrep(pr) : '') : '') +
      (iscr != null && iscr >= 0 ? '<p class="iscr"><span>' + (iscr > 1 ? 'Iscrizioni fino al ' + dataMese(A.numero(e.iscr)) : 'Le iscrizioni chiudono ' + quando(iscr)) + '</span><button type="button" data-fai="iscritto" data-id="' + e.id + '">Iscrizione fatta</button></p>' : iscr != null ? '<p class="iscr tardi"><span>Iscrizioni chiuse dal ' + dataMese(A.numero(e.iscr)) + '</span><button type="button" data-fai="iscritto" data-id="' + e.id + '">Sono iscritto</button></p>' : '') +
      (e.altre.length ? '<p class="altre">Altri appelli' + e.altre.map(d => '<button type="button" data-fai="sposta" data-id="' + e.id + '" data-d="' + d + '" title="Passa a questo appello">' + dataCorta(A.numero(d)) + '</button>').join('') + '</p>' : '') +
      (e.piano || !e.corsi.length ? '' : '<button type="button" class="btn-grad piccolo" data-fai="modifica" data-piano="1" data-id="' + e.id + '">Prepara il piano</button>') + '</div></article>';
  }

  /* ================= i giorni: accesi si studia, spenti si riposa =================
     Sette fili di luci, uno per giorno della settimana. L'interruttore in cima vale per tutta la colonna, ogni settimana; una cellula vale per quel giorno solo.
     Si tocca per cambiarne una, si trascina per cambiarne tante: mentre si trascina i conti si rifanno, ma si salva solo quando si lascia. */
  const ORDINE7 = [1, 2, 3, 4, 5, 6, 0];
  const interruttori = (riposo, attr) => '<div class="accendi" role="group" aria-label="Ogni settimana">' + ORDINE7.map(g => '<button type="button" role="switch" aria-checked="' + (riposo.indexOf(g) < 0) + '" class="interr" ' + attr + ' data-g="' + g + '" aria-label="Studio ' + (g ? 'ogni ' : 'la ') + GIORNI[g] + '"><i aria-hidden="true">' + LUNA + '</i><span aria-hidden="true">' + GIORNI[g].slice(0, 3) + '</span></button>').join('') + '</div>';
  // tutto quello che si vede di un giorno: acceso o spento, quanto c'e' da fare e per quali esami, com'e' andata se e' passato
  function giornoDi(n, s, prev) {
    const g = A.oggi(), P = window.CortexProfilo, voci = prev.map(p => ({ es: p.es, x: p.giorni[n - g] })).filter(v => v.x && v.x.sec), vivi = s.esami.filter(e => !e.chiuso), k = A.chiave(n), r = s.giorni[k] || {}, vale = n <= g && !!(P && P.giornoFatto && P.giornoFatto(k));
    return { n, voci, sec: voci.reduce((t, v) => t + v.x.sec, 0), esami: vivi.filter(e => A.numero(e.data) === n), altre: vivi.filter(e => e.altre.some(d => A.numero(d) === n)), passato: n < g, oggi: n === g, acceso: n < g ? !r.l : A.studia(s, n), prima: prev.length > 0 && prev.every(p => A.numero(p.es.piano.da) > n),
      fatto: r.c || vale && !r.n ? 1 : r.n ? Math.min(.9, r.f / r.n) : 0, vale, r };
  }
  const GONFIA = [[1200, .8], [2700, .87], [5400, .94], [Infinity, 1]];                          // fino a 20 minuti, a 45, a un'ora e mezza, di piu': la cellula e' piu' grande se c'e' piu' da fare
  // la cellula ha il colore dell'esame che quel giorno prende piu' tempo; gli altri esami sono cellule figlie attaccate a lei, grandi quanto la loro parte
  function cella(d, corta) {
    const p = parti(d.n), voci = d.voci.slice().sort((a, b) => b.x.sec - a.x.sec), fermo = d.passato || d.esami.length > 0, tinta = d.esami.length ? colore(d.esami[0]) : voci.length ? colore(voci[0].es) : '';
    const stato = d.esami.length ? 'appello' : d.passato ? 'passato' + (d.acceso ? '' : ' spento') + (d.fatto === 1 ? ' pieno' : d.fatto || d.vale ? ' meta' : '') : d.acceso ? 'acceso' + (d.sec ? '' : ' scarico') : 'spento';
    const figlie = fermo || !d.acceso ? '' : voci.slice(1, 3).map(v => '<span class="figlia" style="--c:' + colore(v.es) + ';--d:' + Math.round(11 + 17 * Math.sqrt(v.x.sec / d.sec)) + '"></span>').join('');
    const sotto = d.esami.length ? '<span>' + esc(d.esami[0].nome) + '</span><span>esame</span>' : d.oggi ? 'oggi' : p.g === 1 && p.s !== 1 && !d.passato ? MESI[p.m].slice(0, 3) : '', dice = dataLunga(d.n) + ': ' + (d.esami.length ? 'esame, ' + d.esami.map(e => e.nome).join(' e ') : d.passato ? (d.r.c ? 'piano chiuso' : d.r.n ? d.r.f + ' di ' + d.r.n + ' fatti' : d.vale ? 'hai studiato' : d.acceso ? 'nessun piano' : 'riposo') : d.acceso ? 'studio' + (d.sec ? ', circa ' + aParole(d.sec) : '') : 'riposo') + (d.altre.length ? ' (altro appello di ' + d.altre[0].nome + ')' : '');
    return '<button type="button" class="gg ' + stato + (d.oggi ? ' oggi' : '') + '" data-fai="giorno" data-g="' + d.n + '"' + (fermo ? ' aria-disabled="true"' : ' aria-pressed="' + d.acceso + '"') + ' aria-label="' + esc(dice) + '"' + (corta ? ' title="' + esc(dice) + '"' : ' tabindex="-1"') + ' style="' + (tinta ? '--c:' + tinta + ';' : '') + '--q:' + (d.acceso && d.sec && !fermo ? GONFIA.find(x => d.sec <= x[0])[1] : 1) + (d.passato || d.oggi ? ';--p:' + Math.round(d.fatto * 100) : '') + '">' +
      (corta ? '<span class="gg-nome" aria-hidden="true">' + GIORNI[A.settimana(d.n)].charAt(0).toUpperCase() + '</span>' : '') + '<i aria-hidden="true">' + (d.passato && d.fatto === 1 ? IC.ok : '<b>' + p.g + '</b>') + figlie + (d.acceso || d.esami.length ? '' : LUNA) + (d.altre.length ? '<u style="--c:' + colore(d.altre[0]) + '"></u>' : '') + '</i>' + (corta ? '' : '<small aria-hidden="true">' + sotto + '</small>') + '</button>';
  }

  let GI = null, tuttoAperto = false, TRA = null, trattoOra = 0;                                  // GI: che cosa c'e' nella griglia adesso; TRA: il trascinamento in corso
  const prevDi = s => A.conPiano(s).filter(es => es.corsi.every(c => D[c])).map(es => ({ es, giorni: A.previsione(s, es, D) }));
  const ultimoGiorno = () => { const a = A.inArrivo(S); return a.length ? A.numero(a[a.length - 1].data) : 0; };
  // quanti giorni accesi e spenti da oggi all'ultimo esame, e quanto c'e' da fare in media da domani al primo esame: dopo, il ritmo e' un altro e la media non direbbe niente
  function conti(s, prev) {
    const g = A.oggi(), fine = ultimoGiorno(), es = new Set(A.inArrivo(s).map(e => A.numero(e.data))), sec = []; let studio = 0, riposo = 0;
    for (let n = g; n < fine; n++) { const su = A.studia(s, n); if (!es.has(n)) { if (su) studio++; else riposo++; } sec.push(su ? prev.reduce((t, p) => t + (p.giorni[n - g] ? p.giorni[n - g].sec : 0), 0) : 0); }
    const primo = A.inArrivo(s).find(e => e.piano && A.mancano(e) > 1), pieni = primo ? sec.slice(1, A.mancano(primo)).filter(x => x) : [], senza = prev.find(p => A.mancano(p.es) > 0 && !A.giorniDiStudio(s, Math.max(g, A.numero(p.es.piano.da)), A.numero(p.es.data) - 1).length);
    return { studio, riposo, sec, primo, medio: pieni.length ? pieni.reduce((a, b) => a + b, 0) / pieni.length : 0, senza: senza ? senza.es : null };
  }
  // che cosa succede agli altri giorni: la differenza media, in minuti, sui giorni in cui si studia sia prima sia dopo, fino al primo esame che viene dopo il giorno n
  function peso(dopo, prima, n) {
    const e = A.inArrivo(S).find(x => x.piano && A.numero(x.data) > n), d = dopo.sec.slice(1, e ? A.mancano(e) : 0).map((x, i) => x && prima.sec[i + 1] ? x - prima.sec[i + 1] : null).filter(x => x != null);
    return d.length ? Math.round(d.reduce((a, b) => a + b, 0) / d.length / 60) : 0;
  }
  const copia = s => Object.assign({}, s, { speciali: Object.assign({}, s.speciali), riposo: s.riposo.slice() });
  const metti = (s, n, su) => { const k = A.chiave(n); if ((s.riposo.indexOf(A.settimana(n)) < 0) === su) delete s.speciali[k]; else s.speciali[k] = su ? 1 : 0; };
  // come verrebbe il piano con queste scelte, senza salvarle
  function prova(fn) { const s = copia(S), era = A.studia(S, A.oggi()); fn(s); if (A.studia(s, A.oggi()) !== era) s.oggi = null; const prev = prevDi(s); return { s, prev, c: conti(s, prev) }; }
  // si salva, e il messaggio dice quanto costa; «Annulla» rimette com'era. da: il primo giorno che cambia, su: se si accende
  function salvaGiorni(fn, testo, da, su) {
    const x = prova(fn), m = peso(x.c, prova(() => {}).c, da), prima = { speciali: Object.assign({}, S.speciali), riposo: S.riposo.slice() }, uguale = (a, b) => a.slice().sort().join() === b.slice().sort().join();
    const costo = x.c.senza ? ': così non resta nessun giorno per preparare ' + x.c.senza.nome : !x.c.primo ? '' : (su ? m < 0 : m > 0) ? ': circa ' + (Math.abs(m) === 1 ? 'un minuto' : Math.abs(m) < 60 ? Math.abs(m) + ' minuti' : aParole(Math.abs(m) * 60)) + ' in ' + (su ? 'meno' : 'più') + ' negli altri giorni' : ': gli altri giorni restano quasi uguali';
    A.cambia(s => { fn(s); if (!uguale(s.riposo, prima.riposo)) s.riposoT = Date.now(); });
    messaggio(testo + costo, () => A.cambia(s => { if (!uguale(s.riposo, prima.riposo)) s.riposoT = Date.now(); s.speciali = prima.speciali; s.riposo = prima.riposo; }));
  }

  // i tre gesti, disegnati con le stesse cellule
  const GESTI = [['<circle cx="7" cy="8" r="6" fill="currentColor" stroke="none"/><path d="M17 8h5M19.8 5.4L22.4 8l-2.6 2.6"/><circle cx="32" cy="8" r="5.6" stroke-dasharray="2.6 2.1"/>', 'Tocca un giorno per cambiarlo'],
    ['<circle cx="7" cy="8" r="5.6" stroke-dasharray="2.6 2.1"/><circle cx="20" cy="8" r="5.6" stroke-dasharray="2.6 2.1"/><circle cx="33" cy="8" r="5.6" stroke-dasharray="2.6 2.1"/><path class="scia" d="M5 8h30"/>', 'Trascina per cambiarne tanti'],
    ['<rect x="15" y=".8" width="10" height="14.4" rx="5"/><circle cx="20" cy="5.6" r="2.7" fill="currentColor" stroke="none"/>', 'Interruttori: ogni settimana']];
  function giorni(box) {
    const g = A.oggi(), fine = ultimoGiorno(); if (!fine || fine <= g) { box.innerHTML = ''; GI = null; return; }
    const lun = g - (A.settimana(g) + 6) % 7, settimane = Math.ceil((fine - lun + 1) / 7), righe = tuttoAperto || settimane <= 9 ? settimane : 8, chiave = [lun, righe, settimane].join();
    if (!GI || GI.chiave !== chiave || !$('.giorni', box)) {
      GI = { chiave, lun, righe, fuoco: g, letto: g };
      const mese = r => !r ? parti(g).m : parti(lun + r * 7).m;                                  // il mese si scrive alla prima riga che comincia in quel mese; il giorno 1 ha il suo sotto
      box.innerHTML = '<section class="giorni" aria-labelledby="gi-titolo"><div class="gi-info"><h2 id="gi-titolo">I tuoi <em>giorni</em></h2><p class="gi-dice">Accesi si studia, spenti si riposa. ' + (A.conPiano(S).length ? 'Il piano si rifà da solo sui giorni accesi.' : 'Quando prepari un piano, si divide sui giorni accesi.') + '</p><div class="gi-conti" aria-live="polite"></div><div class="gi-legge" aria-hidden="true"></div><ul class="gi-come">' + GESTI.map(x => '<li><svg viewBox="0 0 40 16" aria-hidden="true">' + x[0] + '</svg><span>' + x[1] + '</span></li>').join(' ') + '</ul></div>' +
        '<div class="gi-piano"><div class="gi-testa"></div><div class="gi-griglia" id="gi-griglia" role="group" aria-label="I giorni fino all\'esame: frecce per spostarti, spazio per accendere o spegnere"></div>' + (righe < settimane ? '<button type="button" class="testuale gi-tutto" data-fai="tutti-giorni">Mostra fino al ' + dataMese(fine) + '</button>' : '') + '</div></section>';
      const gr = $('#gi-griglia', box); gr.innerHTML = Array.from({ length: righe }, (_, r) => '<div class="gi-riga" style="--r:' + r + '"><span class="gi-mese" aria-hidden="true">' + (!r || mese(r) !== mese(r - 1) ? MESI[mese(r)].slice(0, 3) : '') + '</span>' + '<button type="button" class="gg"></button>'.repeat(7) + '</div>').join(''); trascina(gr); tastiera(gr);
    }
    vestiGiorni(S, PREV);
  }
  // si cambiano solo le cellule diverse da prima: cosi' il colore si accende e si spegne, e il fuoco resta dov'e'
  function vestiGiorni(s, prev, prima, n0) {
    const gr = $('#gi-griglia'); if (!gr) return; const c = conti(s, prev), dopo = prima ? peso(c, prima, n0) : 0, fine = ultimoGiorno();
    $$('.gg', gr).forEach((b, i) => {
      const n = GI.lun + i, q = document.createElement('template'); if (n > fine) { b.className = 'gg fuori'; b.disabled = true; b.innerHTML = ''; return; }
      q.innerHTML = cella(giornoDi(n, s, prev)); const x = q.content.firstChild; x.tabIndex = n === GI.fuoco ? 0 : -1; if (n + 7 > Math.min(fine, GI.lun + GI.righe * 7 - 1)) x.classList.add('ultimo');
      if (b.dataset.html === x.outerHTML) return; const h = x.outerHTML; [...b.attributes].forEach(a => { if (!x.hasAttribute(a.name)) b.removeAttribute(a.name); }); [...x.attributes].forEach(a => b.setAttribute(a.name, a.value)); b.dataset.html = h;
      const i1 = b.querySelector('i'), i2 = x.querySelector('i'); if (i1) { if (i1.innerHTML !== i2.innerHTML) i1.innerHTML = i2.innerHTML; b.querySelector('small').innerHTML = x.querySelector('small').innerHTML; } else b.innerHTML = x.innerHTML;
    });
    const t = $('.gi-testa'), h = interruttori(s.riposo, 'data-fai="riposo"'); if (!t.firstChild) t.innerHTML = h; else $$('.interr', t).forEach(b => b.setAttribute('aria-checked', s.riposo.indexOf(+b.dataset.g) < 0));
    $$('.interr', t).forEach((b, i) => { b.dataset.filo = s.riposo.indexOf(+b.dataset.g) < 0 ? 'su' : 'giu'; });
    $('.gi-conti').innerHTML = '<p><b>' + c.studio + '</b><span>' + (c.studio === 1 ? 'giorno' : 'giorni') + ' di studio</span></p><p><b>' + c.riposo + '</b><span>' + (c.riposo === 1 ? 'giorno' : 'giorni') + ' di riposo</span></p>' +
      (c.senza ? '<p class="gi-medio male">Non resta nessun giorno per preparare ' + esc(c.senza.nome) + '.</p>' : c.medio ? '<p class="gi-medio"><b>' + tempoGrande(c.medio) + '</b>' + (dopo ? '<i class="' + (dopo > 0 ? 'su' : 'giu') + '">' + (dopo > 0 ? '+' : '−') + Math.abs(dopo) + ' min</i>' : '') + '<span>al giorno, fino al ' + dataMese(A.numero(c.primo.data)) + '</span></p>' : '');
    if (!prima) leggi(GI.letto);
  }
  // che cosa c'e' dentro un giorno: quello sotto il mouse o sotto le frecce, altrimenti oggi. Fa anche da legenda dei colori
  function leggi(n) {
    const el = $('.gi-legge'); if (!el) return; GI.letto = n = n == null ? A.oggi() : n;
    const d = giornoDi(n, S, PREV), cap = d.voci.flatMap(v => v.x.capitoli), riga = (c, a, b) => '<p' + (c ? ' style="--c:' + c + '"><i></i>' : '>') + '<span>' + a + '</span>' + (b ? '<em>' + b + '</em>' : '') + '</p>';
    el.innerHTML = '<b>' + (d.oggi ? 'oggi, ' : '') + dataLunga(n) + '</b>' + d.esami.map(e => riga(colore(e), 'Esame di ' + esc(e.nome))).join('') +
      (d.passato ? riga('', d.r.n ? num(d.r.f) + ' esercizi fatti su ' + num(d.r.n) : d.vale ? 'Hai studiato' : d.acceso ? 'Nessun piano' : 'Riposo') : d.voci.length ? d.voci.map(v => riga(colore(v.es), esc(v.es.nome), tempo(v.x.sec))).join('') : d.esami.length ? '' : riga('', !d.acceso ? 'Riposo' : d.prima ? 'Il piano non è ancora cominciato' : 'Niente da studiare')) +
      (cap.length ? '<small>' + esc(cap[0]) + (cap.length > 1 ? ' e ' + (cap.length === 2 ? 'un altro capitolo' : 'altri ' + (cap.length - 1) + ' capitoli') : '') + '</small>' : d.voci.length ? '<small>Solo ripasso</small>' : '');
  }
  const fermo = n => n < A.oggi() || S.esami.some(e => !e.chiuso && A.numero(e.data) === n);
  function trascina(gr) {
    const sotto = e => { const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest('.gg[data-g]'); return b && gr.contains(b) ? +b.dataset.g : null; };
    const tratto = t => { const l = []; for (let n = Math.min(t.da, t.a); n <= Math.max(t.da, t.a); n++) if (!fermo(n)) l.push(n); return l; };
    const stendi = () => { const l = tratto(TRA), x = prova(s => l.forEach(n => metti(s, n, TRA.su))); vestiGiorni(x.s, x.prev, TRA.prima, Math.min(TRA.da, TRA.a)); gr.classList.add('tira'); $$('.gg', gr).forEach(b => b.classList.toggle('preso', l.indexOf(+b.dataset.g) >= 0)); };
    const lascia = () => { clearTimeout(TRA && TRA.timer); TRA = null; gr.classList.remove('tira'); $$('.preso', gr).forEach(b => b.classList.remove('preso')); };
    gr.addEventListener('pointerdown', e => {
      const b = e.target.closest('.gg[data-g]'); if (!b || e.button > 0 || TRA || fermo(+b.dataset.g)) return; const n = +b.dataset.g;
      TRA = { id: e.pointerId, da: n, a: n, su: !A.studia(S, n), x: e.clientX, y: e.clientY, vivo: false, dito: e.pointerType === 'touch', prima: conti(S, PREV) };
      if (TRA.dito) TRA.timer = setTimeout(() => { if (TRA && !TRA.vivo) { TRA.vivo = true; try { navigator.vibrate && navigator.vibrate(10); } catch (x) {} stendi(); } }, 280);      // tenendo premuto si puo' trascinare anche in verticale
    });
    gr.addEventListener('pointermove', e => {
      if (!TRA || e.pointerId !== TRA.id) { if (!TRA && e.pointerType === 'mouse') { const n = sotto(e); if ((n == null ? A.oggi() : n) !== GI.letto) leggi(n); } return; }
      const n = sotto(e); if (!TRA.vivo) { if (TRA.dito ? Math.abs(e.clientX - TRA.x) < 10 : n == null || n === TRA.da) return; TRA.vivo = true; clearTimeout(TRA.timer); try { gr.setPointerCapture(e.pointerId); } catch (x) {} }
      if (n != null && n !== TRA.a || !gr.classList.contains('tira')) { if (n != null) TRA.a = n; stendi(); }
    });
    gr.addEventListener('pointerleave', () => { if (!TRA) leggi(null); });
    gr.addEventListener('pointerup', e => {
      if (!TRA || e.pointerId !== TRA.id) return; const t = TRA, l = t.vivo ? tratto(t) : []; lascia(); if (!t.vivo) return; trattoOra = Date.now(); if (!l.length) { vestiGiorni(S, PREV); return; }
      GI.fuoco = t.a; salvaGiorni(s => l.forEach(n => metti(s, n, t.su)), l.length === 1 ? dataLunga(l[0]) + (t.su ? ' si studia' : ' si riposa') : l.length + (t.su ? ' giorni di studio' : ' giorni di riposo'), l[0], t.su);
    });
    gr.addEventListener('pointercancel', () => { if (TRA) { const v = TRA.vivo; lascia(); if (v) vestiGiorni(S, PREV); } });
    gr.addEventListener('touchmove', e => { if (TRA && TRA.vivo) e.preventDefault(); }, { passive: false });
    gr.addEventListener('contextmenu', e => { if (TRA && TRA.dito) e.preventDefault(); });
  }
  function tastiera(gr) {
    gr.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key], b = e.target.closest('.gg[data-g]'); if (!b || !d && e.key !== 'Home' && e.key !== 'End') return; e.preventDefault();
      const n = +b.dataset.g, v = d ? n + d : e.key === 'Home' ? n - (A.settimana(n) + 6) % 7 : n + (7 - A.settimana(n)) % 7, x = $('.gg[data-g="' + v + '"]', gr); if (!x) return; b.tabIndex = -1; x.tabIndex = 0; x.focus();
    });
    gr.addEventListener('focusin', e => { const b = e.target.closest('.gg[data-g]'); if (b) { $$('.gg[tabindex="0"]', gr).forEach(x => { x.tabIndex = -1; }); b.tabIndex = 0; GI.fuoco = +b.dataset.g; leggi(GI.fuoco); } });
  }

  /* ================= LIBRETTO ================= */
  let modificaVoto = '', tasto = 0, conCfu = '';
  const optVoti = v => '<option value="">Voto</option>' + A.VOTI.slice().reverse().map(x => '<option value="' + x + '"' + (x === v ? ' selected' : '') + '>' + (x > 30 ? '30 e lode' : x) + '</option>').join('') + '<option value="0"' + (v === 0 ? ' selected' : '') + '>Idoneità</option>';
  const cfuTesto = dec;
  function rigaVoto(x) {
    if (x && modificaVoto !== x.id) return '<li><button type="button" data-fai="apri-voto" data-id="' + x.id + '"><span class="lib-nome">' + esc(x.nome) + (x.data ? '<small>' + dataCorta(A.numero(x.data)) + ' ' + parti(A.numero(x.data)).a + '</small>' : '') + '</span><span class="lib-cfu">' + (x.cfu ? cfuTesto(x.cfu) + ' CFU' : 'CFU?') + '</span><b class="' + (x.voto > 30 ? 'lode' : x.voto ? '' : 'ido') + '">' + (x.voto > 30 ? '30L' : x.voto || 'Id.') + '</b></button></li>';
    const v = x || { id: '', nome: '', cfu: '', voto: null, data: '' };
    return (x ? '<li class="apre">' : '') + '<form class="lib-form' + (x ? '' : ' nuovo') + '" data-id="' + v.id + '" novalidate><label class="ag-campo nome"><span>Esame</span><input type="text" name="nome" value="' + esc(v.nome) + '" maxlength="60" list="nomi-esami" autocomplete="off" placeholder="Nome dell\'esame"></label><label class="ag-campo"><span>CFU</span><input type="text" inputmode="decimal" name="cfu" value="' + (v.cfu ? cfuTesto(v.cfu) : '') + '" maxlength="4" placeholder="0"></label><label class="ag-campo"><span>Voto</span><select name="voto">' + optVoti(v.voto) + '</select></label>' +
      (x ? '<label class="ag-campo"><span>Data</span><input type="date" name="data" value="' + v.data + '"></label>' : '') + (x ? '<div class="lib-az"><button type="submit" class="btn-grad piccolo">Salva</button><button type="button" class="testuale" data-fai="chiudi-voto">Annulla</button><button type="button" class="testuale ko" data-fai="togli-voto" data-id="' + v.id + '">Elimina</button></div></form></li>' : '<button type="submit" class="btn-grad tondo" aria-label="Aggiungi al libretto" title="Aggiungi al libretto">' + IC.piu + '</button></form>');
  }
  function disegnaLibretto() {
    const box = $('#v-libretto'), c = A.carriera(S), L = S.laurea, ordinati = S.libretto.slice().sort((a, b) => (b.data || '9') < (a.data || '9') ? -1 : (b.data || '9') > (a.data || '9') ? 1 : b.t - a.t);      // senza data: e' l'ultimo che hai scritto, sta in cima
    box.innerHTML = '<header class="vi-testa"><h2>Il tuo <em>libretto</em></h2><p>' + (c.esami ? pl(c.esami, 'esame registrato', 'esami registrati') + (c.lodi ? ', ' + pl(c.lodi, 'lode', 'lodi') : '') + '.' : 'Segna voti e crediti: media e base di laurea si calcolano da sole.') + '</p></header>' +
      (c.media ? '<section class="lib-testa"><div class="lib-media"><span>Media ponderata</span><b>' + virgola(c.media) + '</b><small>aritmetica ' + virgola(c.aritmetica) + (c.senzaCfu ? ' · ' + pl(c.senzaCfu, 'esame senza CFU non conta', 'esami senza CFU non contano') : '') + '</small>' +
        '<div class="lib-due"><p><span>Base di laurea</span><b>' + virgola(c.base, 1) + '</b><small>su 110</small></p><p><span>Crediti</span><b>' + cfuTesto(c.cfu) + '</b><small>su ' + c.cfuTot + '</small></p></div><div class="barra" aria-hidden="true"><i style="width:' + Math.min(100, c.cfu / c.cfuTot * 100).toFixed(1) + '%"></i></div></div>' +
        '<figure class="lib-corso"><div id="percorso"></div><figcaption></figcaption></figure></section>' : '') +
      '<div class="lib-griglia"><div class="lib-sx"><section class="lib-carta"><h3>Esami dati</h3>' + rigaVoto(null) + '<ul class="lib-lista">' + ordinati.map(rigaVoto).join('') + '</ul>' + (ordinati.length ? '' : '<p class="ag-vuoto">Il primo esame che aggiungi compare qui.</p>') + '</section></div>' +
      '<div class="lib-dx">' + serveHtml() + laureaHtml(c, L) + '</div></div><datalist id="nomi-esami">' + CATALOGO.map(x => '<option value="' + esc(x.titolo) + '">').join('') + '</datalist>';
    percorso();
  }
  /* il percorso: una cellula per esame, alta quanto il voto e grande quanto i crediti; la linea e' la media che si muove.
     In fondo, tratteggiato, il prossimo esame: si alza e si abbassa con i tasti di «Quanto mi serve?» */
  let PE = null;
  const curva = p => p.reduce((d, [x, y], i) => { if (!i) return 'M' + x.toFixed(1) + ',' + y.toFixed(1); const k = (x - p[i - 1][0]) / 2; return d + ' C' + [p[i - 1][0] + k, p[i - 1][1], x - k, y, x, y].map(z => z.toFixed(1)).join(','); }, '');
  function percorso() {
    const box = $('#percorso'), W = box ? box.clientWidth : 0; if (!W) return;
    const c = A.carriera(S), v = S.libretto.filter(x => x.voto && x.cfu > 0).sort((a, b) => (a.data || '9') < (b.data || '9') ? -1 : (a.data || '9') > (b.data || '9') ? 1 : a.t - b.t), es = A.inArrivo(S).find(e => String(e.id) === conCfu), cfu = es ? es.cfu : +conCfu || 6;
    let s = 0, w = 0; const m = v.map(x => { s += c.vale(x.voto) * x.cfu; w += x.cfu; return s / w; }), ora = m[m.length - 1], dopo = tasto ? c.con(tasto, cfu) : ora, H = W < 480 ? 210 : 270, N = v.length, stretto = W < 480;
    const voti = v.map(x => Math.min(31, x.voto)), q = Math.min(31, tasto || Math.round(ora)), alto = Math.max(31, ...m, dopo) + .9, basso = Math.min(25, ...voti, tasto || 99) - 1.3, sx = 34, fondo = 26, Y = y => 8 + (alto - y) / (alto - basso) * (H - fondo - 8);
    const largo = Math.min(stretto ? 64 : 104, (W - sx - 26 - (stretto ? 18 : 40)) / N), k = Math.max(.6, Math.min(1, largo / 42)), X = i => sx + 26 + i * largo, raggio = n => Math.max(10.5, 5.1 * Math.sqrt(Math.min(30, n))) * k, primo = n => n.split(/[\s,(]/)[0];
    const chiave = [W, N, v.map(x => x.id + x.voto + '/' + x.cfu + x.nome).join(), es ? es.id : '', cfu].join('|'), anni = v.map((x, i) => x.data && (!i || (v[i - 1].data || '').slice(0, 4) !== x.data.slice(0, 4)) ? x.data.slice(0, 4) : '');
    if (box.dataset.chiave !== chiave) {
      const cel = (i, r, t, cl) => '<g class="pe-cel ' + cl + '" data-i="' + i + '"><path d="' + A.goccia(0, 0, r, [.05, .07, .045, .06], i * 1.7 + 1) + '"/>' + (r > 9.4 ? '<text y="' + (r * .02 + 4.4).toFixed(1) + '" style="font-size:' + (t.length > 2 ? Math.min(12, r * .78) : Math.min(15, r * .92)).toFixed(1) + 'px">' + t + '</text>' : '') + '</g>';
      box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Il percorso dei voti: la media va da ' + virgola(m[0]) + ' a ' + virgola(ora) + ' in ' + pl(N, 'esame', 'esami') + '"><defs><linearGradient id="pe-fluo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3DF5A6"/><stop offset=".5" stop-color="#5B8CFF"/><stop offset="1" stop-color="#FF4D9D"/></linearGradient></defs>' +
        [18, 21, 24, 27, 30].map(n => '<g class="pe-riga" data-v="' + n + '"><path d="M' + sx + ',0H' + W + '"/><text x="' + (sx - 10) + '" y="4">' + n + '</text></g>').join('') + '<path class="pe-media"/><path class="pe-poi"/>' +
        v.map((x, i) => (largo > 58 ? '<text class="pe-nome" x="' + X(i).toFixed(1) + '" y="' + (H - 4) + '">' + esc(primo(x.nome)) + '</text>' : anni[i] ? '<text class="pe-nome" x="' + X(i).toFixed(1) + '" y="' + (H - 4) + '">' + anni[i] + '</text>' : '')).join('') + (largo > 58 ? '<text class="pe-nome" x="' + X(N).toFixed(1) + '" y="' + (H - 4) + '">' + (es ? esc(primo(es.nome)) : 'prossimo') + '</text>' : '') +
        v.map((x, i) => cel(i, raggio(x.cfu), x.voto > 30 ? '30L' : String(x.voto), x.voto > 30 ? 'lode' : '')).join('') + cel(N, raggio(cfu), '?', 'forse') + '</svg>';
      if (largo > 58) $$('.pe-nome', box).forEach(t => { const n = t.textContent; for (let k = n.length - 1; k > 2 && t.getComputedTextLength() > largo - 7; k--) t.textContent = n.slice(0, k) + '.'; });
      box.dataset.chiave = chiave;
    }
    const posa = (el, x, y) => { el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; };
    $$('.pe-riga', box).forEach(r => { const n = +r.dataset.v; r.classList.toggle('fuori', n < basso); posa(r, 0, Y(n)); });
    $$('.pe-cel', box).forEach((g, i) => posa(g, X(i), Y(i < N ? voti[i] : q)));
    const f = $('.pe-cel.forse', box), ft = $('text', f); f.classList.toggle('detto', !!tasto); if (ft) ft.textContent = tasto ? (tasto > 30 ? '30L' : tasto) : '?';
    $('.pe-media', box).setAttribute('d', curva(m.map((y, i) => [X(i), Y(y)]))); $('.pe-poi', box).setAttribute('d', curva([[X(N - 1), Y(ora)], [X(N), Y(dopo)]]));
    PE = { v, m, es, cfu, dopo }; racconta(null);
  }
  function racconta(i) {
    const el = $('.lib-corso figcaption'); if (!el || !PE) return; const x = i == null ? null : PE.v[i], prima = i ? PE.m[i - 1] : 0, chi = PE.es ? PE.es.nome : 'un esame da ' + dec(PE.cfu) + ' CFU';
    el.innerHTML = i == null ? 'Ogni cellula è un esame, grande quanto i suoi crediti. <i></i>La linea è la media.' : x ? '<b>' + esc(x.nome) + '</b>, ' + A.nomeVoto(x.voto) + ', ' + cfuTesto(x.cfu) + ' CFU' + (x.data ? ', ' + dataCorta(A.numero(x.data)) + ' ' + parti(A.numero(x.data)).a : '') + '. La media ' + (!i ? 'parte da ' + virgola(PE.m[0]) : Math.abs(PE.m[i] - prima) < .005 ? 'resta a ' + virgola(PE.m[i]) : PE.m[i] > prima ? 'sale a ' + virgola(PE.m[i]) : 'scende a ' + virgola(PE.m[i])) + '.' :
      tasto ? 'Con ' + A.nomeVoto(tasto) + ' a <b>' + esc(chi) + '</b> la media va a ' + virgola(PE.dopo) + '.' : 'Il prossimo: <b>' + esc(chi) + '</b>. Prova un voto in «Quanto mi serve?» e guarda come si muove la media.';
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
      '<div class="mira"><span>Voglio portare</span><span class="mira-b"><select data-cambia="mira-k" aria-label="Che cosa"><option value="media"' + (k === 'media' ? ' selected' : '') + '>la media</option><option value="base"' + (k === 'base' ? ' selected' : '') + '>la base di laurea</option></select><span class="mira-a">a<input type="text" inputmode="decimal" data-cambia="mira-v" maxlength="6" aria-label="Valore" placeholder="' + (k === 'base' ? '102' : '28') + '" value="' + (m ? dec(m.v) : '') + '"></span></span></div>' + (dice ? '<p class="mira-dice">' + dice + '</p>' : '') + '</section>';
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
    else if (st === 'zero') corpo = '<p class="mo-nota">Non restano giorni di studio prima di questa data: puoi metterlo in calendario, oppure accendere qualche giorno in più.</p>';
    else corpo = '<div class="misure" role="radiogroup" aria-label="Quanto vuoi fare">' + A.MISURE.map(m => {
      const x = st && st[m.id], su = F.p.misura === m.id, duro = x && x.sec > A.TANTO;
      return '<button type="button" role="radio" aria-checked="' + su + '" class="misura' + (duro ? ' duro' : '') + '" data-mo="misura" data-m="' + m.id + '"><span>' + m.nome + '</span><b>' + (x ? (x.sec > 14 * 3600 ? '14<i>h e più</i>' : tempoGrande(x.sec)) : '…') + '<small>al giorno</small></b><small>' + (x ? (x.nuove ? (x.viste ? num(x.nuove) + ' esercizi nuovi' : num(x.n) + ' esercizi') + (m.id === 'tutto' ? ', tutto il programma' : ', da tutti i capitoli') : 'hai già visto tutto: solo ripasso') : 'calcolo…') + (st && st.bene === m.id ? '<em>Adatto al tempo che hai</em>' : '') + '</small></button>';
    }).join('') + '</div>' + (st ? (() => { const x = st[F.p.misura]; return x ? '<p class="mo-nota">' + (x.D === 1 && x.F === 0 ? 'Un solo giorno di studio' : pl(x.D, 'giorno', 'giorni') + ' di studio' + (x.F ? ' e poi ' + pl(x.F, 'giorno', 'giorni') + ' di solo ripasso' : '')) + (x.sec > A.TANTO ? '. È tanto: valuta un piano più corto o un altro appello.' : '.') + '</p>' : ''; })() : '');
    el.innerHTML = '<h3>Quanto vuoi fare?</h3>' + corpo;
  }
  function disegnaAltro(el) {
    const g = A.oggi(), aperti = $$('details', el).map(d => d.open), piano = F.corsi.length && !F.senza && F.data, inizi = [[g, 'oggi'], [g + 1, 'domani']], da = A.numero(F.p.da), tipi = [['q', 'Quiz e vero/falso'], ['f', 'Flashcard'], ['o', 'Domande aperte'], ['g', 'Figure']].filter(([t]) => F.corsi.some(c => !D[c] || D[c].quanti[t]));
    el.innerHTML = (piano ? (F.cominciato ? '' : '<div class="mo-riga"><span>Comincio</span><div class="ag-gettoni">' + inizi.map(([n, t]) => '<button type="button" class="ag-gettone" data-mo="da" data-d="' + A.chiave(n) + '" aria-pressed="' + (n === da) + '">' + t + '</button>').join('') + '<label class="ag-gettone' + (da > g + 1 ? ' su' : '') + '">' + (da > g + 1 ? dataCorta(da) : 'un altro giorno') + '<input type="date" data-mo="da" min="' + A.chiave(g) + '"' + (F.data ? ' max="' + A.chiave(A.numero(F.data) - 1) + '"' : '') + ' value="' + (da > g + 1 ? F.p.da : '') + '" aria-label="Comincio un altro giorno"></label></div></div>') +
      '<div class="mo-giorni"><p>In quali giorni studi?</p>' + interruttori(F.riposo, 'data-mo="mo-riposo"') + '</div>' +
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
      else if (k === 'mo-riposo') { const n = +el.dataset.g, i = F.riposo.indexOf(n); if (i >= 0) F.riposo.splice(i, 1); else if (F.riposo.length < 6) F.riposo.push(n); else { messaggio(UNO_ACCESO); return; } el.setAttribute('aria-checked', i >= 0); calcolaStime(); }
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
  const UNO_ACCESO = 'Almeno un giorno alla settimana deve restare acceso.', ECC = {};
  const FAI = {
    via: () => { if (SIT.prossimo) A.avvia(SIT.prossimo); },
    compito: el => { const v = SIT.esami[+el.dataset.e].compiti[+el.dataset.i]; if (v && v.restano.length) A.avvia(v); },
    debole: el => { const x = DEB[+el.dataset.i]; if (x) A.avviaVoci(x.slug, x.voci.map(v => v.id), x.t); },
    avanti: async el => { el.disabled = true; const piani = A.conPiano(S); for (const e of piani) { const c = await A.portaAvanti(e.id).catch(() => null); if (c) { A.avvia(A.situazione().prossimo); return; } } el.disabled = false; messaggio('Non c\'è altro da anticipare: hai già visto tutto il programma.'); },
    vista: el => vaiA(el.dataset.vista), riprova: () => carica(), nuovo: () => foglio(null), modifica: el => foglio(trova(el.dataset.id), { piano: !!el.dataset.piano }),
    visto: () => A.cambia(s => { if (s.oggi && s.oggi.av) s.oggi.av.visto = 1; }),
    giorno: el => {
      const n = +el.dataset.g, su = !A.studia(S, n); if (Date.now() - trattoOra < 350) return;                // il clic che segue un trascinamento non conta
      if (fermo(n)) { const e = S.esami.find(x => !x.chiuso && A.numero(x.data) === n); messaggio(e ? dataLunga(n) + ' c\'è ' + e.nome : dataLunga(n) + ' è già passato'); return; }
      if (GI) GI.fuoco = n; salvaGiorni(s => metti(s, n, su), dataLunga(n) + (su ? ' si studia' : ' si riposa'), n, su);
    },
    riposo: el => {
      const n = +el.dataset.g, su = S.riposo.indexOf(n) >= 0; if (!su && S.riposo.length > 5) { messaggio(UNO_ACCESO); el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); return; }
      const gr = $('#gi-griglia'); if (gr) { gr.classList.add('cascata'); clearTimeout(gr._t); gr._t = setTimeout(() => gr.classList.remove('cascata'), 900); }
      // l'interruttore vale per tutta la colonna: le eccezioni di quel giorno si tolgono, e se si torna indietro si ritrovano
      const g = A.oggi(), suoi = Object.keys(S.speciali).filter(k => A.numero(k) >= g && A.settimana(A.numero(k)) === n), torna = su && ECC[n] || {}; if (!su) ECC[n] = Object.fromEntries(suoi.map(k => [k, S.speciali[k]]));
      salvaGiorni(s => { suoi.forEach(k => { delete s.speciali[k]; }); s.riposo = su ? s.riposo.filter(x => x !== n) : s.riposo.concat(n); Object.assign(s.speciali, torna); }, (n ? 'Ogni ' : 'La ') + GIORNI[n] + (su ? ' si studia' : ' si riposa'), g, su);
    },
    'tutti-giorni': () => { tuttoAperto = true; disegna(); const b = $('#gi-griglia .gg[data-g="' + (GI.lun + 56) + '"]'); if (b) b.focus({ preventScroll: true }); },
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
  function ridisegnaServe() { const el = $('.lib-carta.serve'); if (el) el.outerHTML = serveHtml(); percorso(); }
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
  let giorno = A.oggi(); document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (giorno !== A.oggi()) giorno = A.oggi(); carica(); } });
  let tR = 0, largo = innerWidth; window.addEventListener('resize', () => { clearTimeout(tR); tR = setTimeout(() => { goccia(); if (innerWidth !== largo) { largo = innerWidth; if (vista === 'oggi') { assone(); villi(); } else if (vista === 'libretto') percorso(); } }, 150); });
  // il percorso dei voti si legge passandoci sopra, o toccando una cellula
  let letta = null; pagina.addEventListener('pointerover', e => { const g = e.target.closest('.pe-cel'), i = g ? +g.dataset.i : null; if (i === letta) return; letta = i; $$('.pe-cel.qui').forEach(x => x.classList.remove('qui')); if (g) g.classList.add('qui'); racconta(i); });
  document.addEventListener('DOMContentLoaded', () => { premia(); if (vista === 'oggi' && SIT) disegna(); });      // profilo.js arriva dopo: solo adesso si sanno i giorni di fila
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { goccia(); if (vista === 'oggi') assone(); });
  vista = viste.indexOf(location.hash.slice(1)) >= 0 ? location.hash.slice(1) : 'oggi';
  ricava(); if (!A.conPiano(S).length || SIT.pronto) mostra(vista); else scheda();
  carica().then(invito);
})();
