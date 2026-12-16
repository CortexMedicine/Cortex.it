/* Cortex: Agenda, la pagina. Due viste: Calendario (oggi, i giorni da qui agli esami, gli appelli) e Libretto (voti e media).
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
  const dataMese = n => { const p = parti(n); return p.g + ' ' + MESI[p.m]; };          // lo spazio non va a capo: il numero resta col suo mese
  const quando = n => n === 0 ? 'oggi' : n === 1 ? 'domani' : n < 0 ? (n === -1 ? 'ieri' : pl(-n, 'giorno', 'giorni') + ' fa') : 'tra ' + n + ' giorni';
  const { aParole } = A, tempo = sec => A.tempo(sec).replace(/ /g, ' '), tempoGrande = sec => A.tempo(sec).replace(/ (h|min)/g, '<i>$1</i>');          // numeri grandi, unita' piccole
  const tempoStretto = sec => { const [, h, m] = /^(?:(\d+) h ?)?(?:(\d+) min)?$/.exec(A.tempo(sec)); return !h ? m + '′' : m ? h + 'h' + m.padStart(2, '0') : h + ' h'; };      // «1h20», «40′»: nelle caselle piccole
  // «Cardiologia e Chirurgia cardiovascolare» → «Cardiologia»: il nome che si usa parlando
  const corto = slug => A.CORSI[slug].t.split(/,| e /)[0];
  const nomeDi = corsi => corsi.map(corto).join(' + ');
  const colore = es => es && es.corsi.length && A.CORSI[es.corsi[0]] ? A.CORSI[es.corsi[0]].c : '#9DB2FF';
  const cfuTesto = dec;
  const SVG = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const IC = {
    via: SVG('M5 12h13M12 6l6 6-6 6'), piu: SVG('M12 5v14M5 12h14'), pdf: SVG('M6 3.5h7.5L18 8v12.5H6zM13.5 3.5V8H18'), ok: SVG('M5 12.5l4.5 4.5L19 7.5'), chiudi: SVG('M6 6l12 12M18 6L6 18'),
    rifatto: SVG('M4.5 11a7.6 7.6 0 0 1 13.4-4L20 9M20 4v5h-5M19.5 13a7.6 7.6 0 0 1-13.4 4L4 15M4 20v-5h5'), data: SVG('M5 5.5h14A1.5 1.5 0 0 1 20.5 7v11.5A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5zM3.5 10h17M8 3v4M16 3v4')
  };

  // ridisegnare un pezzo di pagina senza perdere il posto di chi usa la tastiera
  function conFuoco(box, fai) {
    const a = document.activeElement, dentro = a && a !== document.body && box.contains(a), d = dentro ? a.dataset : {}, chi = ['fai', 'mo', 'cambia'].find(k => d[k]);
    const q = !dentro ? '' : chi ? '[data-' + chi + '="' + d[chi] + '"]' + ['g', 'id', 'd', 'v', 'e', 'i', 'su', 'vista'].filter(k => d[k] != null).map(k => '[data-' + k + '="' + d[k] + '"]').join('') : a.name && a.form && a.form.dataset.id != null ? 'form[data-id="' + a.form.dataset.id + '"] [name="' + a.name + '"]' : '';
    fai(); if (q && !box.contains(document.activeElement)) { const b = $(q, box); if (b) b.focus({ preventScroll: true }); }
  }
  // porta un elemento a essere come un altro toccando solo quello che cambia: le barre scorrono da sole e il fuoco resta dov'e'
  function trasforma(a, b) {
    [...a.attributes].forEach(x => { if (!b.hasAttribute(x.name)) a.removeAttribute(x.name); });
    [...b.attributes].forEach(x => { if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value); });
    const va = [...a.childNodes], vb = [...b.childNodes];
    if (va.length !== vb.length || va.some((x, i) => x.nodeName !== vb[i].nodeName)) { a.replaceChildren(...vb); return; }
    va.forEach((x, i) => { if (x.nodeType === 3) { if (x.data !== vb[i].data) x.data = vb[i].data; } else trasforma(x, vb[i]); });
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
  const VISTE = ['calendario', 'libretto'], quale = h => VISTE.indexOf(h) >= 0 ? h : 'calendario';          // i vecchi indirizzi (#oggi, #sessione) portano al calendario
  let S = A.leggi(), D = {}, SIT = null, PREV = [], rete = true, vista = quale(location.hash.slice(1));

  async function carica() {
    try { const r = await A.prepara(); S = r.s; D = r.dati; rete = true; } catch (e) { S = A.leggi(); rete = false; }
    ricava(); premia(); disegna();
  }
  function ricava() { SIT = A.situazione(S); PREV = prevDi(S); }
  const premia = () => { const P = window.CortexProfilo; if (SIT && SIT.chiuso && P && P.premiaPiano) P.premiaPiano(); };
  function disegna() {
    conFuoco($('#v-' + vista), vista === 'libretto' ? disegnaLibretto : disegnaCalendario);
    const vuota = !S.esami.length && !S.libretto.length, sp = $('.ag-spiega'); sp.hidden = vista !== 'calendario';        // a chi ha gia' un piano la spiegazione resta chiusa, in fondo
    if (sp.dataset.vuota !== String(vuota)) { sp.dataset.vuota = vuota; sp.open = vuota; }
    $('#ag-nuovo').hidden = vista === 'libretto' || !A.inArrivo(S).length;                                // senza esami il pulsante c'e' gia', piu' grande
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

  /* ================= le due viste ================= */
  function mostra(v, inCima) {
    vista = quale(v); chiudiBolla(); scheda(); disegna();
    if (inCima) window.scrollTo({ top: 0, behavior: RIDOTTO ? 'auto' : 'smooth' });
  }
  function scheda() {
    VISTE.forEach(x => { $('#v-' + x).hidden = x !== vista; });
    $$('#ag-schede a').forEach(a => { if (a.dataset.vista === vista) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  function vaiA(v) { try { history.pushState(null, '', '#' + v); } catch (e) {} mostra(v, true); }

  function disegnaCalendario() {
    const box = $('#v-calendario'), arrivo = A.inArrivo(S);
    if (!arrivo.length) { if (!$('#og-inizio', box)) inizio(box); }
    else if (!$('.due', box)) { GI = null; box.innerHTML = '<div class="esiti"></div><div class="due"><div class="col"><section class="og-pan pan" aria-label="Oggi"></section><section class="og-sett pan" aria-labelledby="st-titolo"></section><section class="og-deboli pan" aria-labelledby="in-titolo"></section></div><div class="col"><section class="cal" aria-labelledby="cal-titolo"></section><section class="esami" aria-labelledby="es-titolo"></section></div></div>'; }
    $('.esiti', box).innerHTML = A.daRegistrare(S).map(cartaEsito).join(''); if (!arrivo.length) return;
    $('.og-pan', box).innerHTML = oggiHtml(arrivo); calendario($('.cal', box)); $('.esami', box).innerHTML = esamiHtml(arrivo);
    const deb = $('.og-deboli', box); deb.innerHTML = insisti(); deb.hidden = !DEB.length;
    const st = $('.og-sett', box); st.innerHTML = settimanaHtml(); st.hidden = !st.innerHTML;
  }

  /* ================= OGGI: il pannello a sinistra ================= */
  function oggiHtml(arrivo) {
    const g = A.oggi(), p = parti(g), sit = SIT, piani = A.conPiano(S), esame = arrivo.find(e => A.mancano(e) === 0), prossimo = arrivo[0], attivo = sit.pronto && sit.n > 0 && !sit.libero;
    const tasto = (t, fai, extra) => '<button type="button" class="btn-grad" data-fai="' + fai + '"' + (extra || '') + '>' + t + IC.via + '</button>';
    const via = t => sit.prossimo ? tasto(t, 'via') + '<p class="og-poi">' + poi(sit.prossimo) + '</p>' : '';
    const avanti = piani.some(e => D[e.corsi[0]]) ? '<button type="button" class="btn-vetro" data-fai="avanti">Mi porto avanti, 15 minuti</button>' : '';
    let tit = '', testo = '', az = '';
    if (esame) {
      tit = 'Oggi c\'è l\'esame: <em>in bocca al lupo</em>'; testo = '<b>' + esc(esame.nome) + '</b>' + (esame.nota ? ', ' + esc(esame.nota) : '') + '. Per oggi niente domande nuove: quello che sai, lo sai.';
      if (sit.n && !sit.chiuso) az = via('Ripassa per gli altri');
    } else if (!piani.length) {
      const suo = arrivo.find(e => e.corsi.length); tit = esc((suo || prossimo).nome) + ' <em>' + quando(A.mancano(suo || prossimo)) + '</em>';
      testo = suo ? 'L\'appello è in calendario. Vuoi sapere cosa fare ogni giorno per arrivarci?' : 'L\'appello è in calendario. Per gli esami che trovi su Cortex ti preparo anche il piano di ripasso, giorno per giorno.';
      az = suo ? tasto('Prepara il piano', 'modifica', ' data-id="' + suo.id + '" data-piano="1"') : tasto('Aggiungi un esame', 'nuovo');
    } else if (!sit.pronto) {
      tit = 'Non riesco a <em>preparare il piano</em>'; testo = rete ? 'Ricarica la pagina tra un momento.' : 'Per calcolare i compiti di oggi serve la connessione, solo la prima volta che apri l\'Agenda ogni giorno.'; az = tasto('Riprova', 'riprova');
    } else if (!sit.n && piani.every(e => A.numero(e.piano.da) > g)) {
      const da = Math.min(...piani.map(e => A.numero(e.piano.da)));
      tit = 'Si comincia <em>' + (da === g + 1 ? 'domani' : GIORNI[A.settimana(da)] + (da - g > 6 ? ' ' + dataCorta(da) : '')) + '</em>'; testo = 'Il piano per ' + esc(piani[0].nome) + ' è pronto. Fino ad allora non c\'è niente da fare: se vuoi, puoi portarti avanti.'; az = avanti;
    } else if (sit.libero) {
      tit = 'Oggi <em>riposo</em>'; const senza = piani.find(e => A.mancano(e) > 0 && !A.giorniDiStudio(S, Math.max(g, A.numero(e.piano.da)), A.numero(e.data) - 1).length);
      testo = senza ? 'Ma non resta nessun altro giorno per preparare ' + esc(senza.nome) + '.' : 'Il piano ne tiene già conto: quello che c\'è da fare è sugli altri giorni.'; az = sit.prossimo ? via('Continua a portarti avanti') : '<button type="button" class="btn-vetro" data-fai="giorno" data-g="' + g + '">Studio anche oggi</button>' + avanti;
    } else if (!sit.n) { tit = 'Oggi <em>niente da fare</em>'; testo = 'Hai già visto tutto il programma e non c\'è niente da ripassare. Le flashcard tornano da sole alla scadenza.'; az = avanti; }
    else if (sit.chiuso) { tit = 'Per oggi <em>hai finito</em>'; testo = domani(); az = sit.prossimo ? via('Continua a portarti avanti') : avanti; }
    else if (!sit.prossimo) { tit = 'Resta <em>il tuo materiale</em>'; testo = 'Quando l\'hai studiato, segnalo come fatto nei compiti di oggi.'; }
    else az = tasto(sit.f ? 'Continua' : 'Comincia', 'via') + (sit.esami.every(e => e.finale || !e.n) ? '<p class="og-poi">Ultimi giorni: solo ripasso, niente di nuovo.</p>' : '');
    if (attivo && A.leggero(S, g)) az += '<p class="og-poi">Giorno leggero: circa metà del solito.</p>';
    const resta = sit.n - sit.f, conto = !attivo ? '' : '<p class="og-resta"><strong>' + (sit.chiuso ? (sit.n === 1 ? 'Fatto' : 'Fatti tutti e ' + num(sit.n)) : !sit.f ? pl(sit.n, 'esercizio', 'esercizi') : resta === 1 ? 'Ne resta uno' : 'Ne restano ' + num(resta)) + '</strong><span>' + (sit.chiuso ? tempo(sit.w) : 'circa ' + tempo(sit.w - sit.wf)) + '</span></p>' +
      '<div class="riga-barra" role="img" aria-label="Fatti ' + num(sit.f) + ' esercizi su ' + num(sit.n) + '"><i style="width:' + (sit.chiuso ? 100 : sit.w ? sit.wf / sit.w * 100 : 0).toFixed(1) + '%"></i></div>';
    return '<div class="og-sx"><h2 class="og-data" aria-label="Oggi, ' + dataLunga(g) + '"><b>' + p.g + '</b><span>' + GIORNI[p.s] + '<small>' + MESI[p.m] + '</small></span></h2>' +
      (tit ? '<div class="og-dice"><h3>' + tit + '</h3>' + (testo ? '<p>' + testo + '</p>' : '') + '</div>' : '') + conto + (az ? '<div class="og-az">' + az + '</div>' : '') + avvisi(arrivo, sit) + '</div>' +
      '<div class="og-dx">' + (sit.pronto ? compitiHtml() : '') + piedeOggi(sit, g, esame) + '</div>';
  }
  const poi = v => v.c.k === 's' ? 'Prima la simulazione: 30 domande a tempo' : 'Prima: ' + esc(nomeCompito(v).t) + (v.es.corsi.length > 1 ? ' (' + esc(corto(v.c.s)) + ')' : '') + ', ' + pl(A.blocco(v).length, 'esercizio', 'esercizi');
  function domani() {
    const x = PREV.map(p => p.giorni[1]).filter(Boolean), sec = x.reduce((n, y) => n + y.sec, 0); if (!x.length) return 'Domani c\'è l\'esame: vai a dormire presto.';
    return x.every(y => y.libero) ? 'Domani riposo.' : sec ? 'Domani ti aspetta circa ' + aParole(sec) + '.' : '';
  }
  // in fondo al pannello: i giorni di fila, e il modo di saltare oggi finche' non si e' cominciato
  function piedeOggi(sit, g, esame) {
    const P = window.CortexProfilo, r = P && P.riassunto ? P.riassunto() : null, serie = r ? r.serie : 0, salta = sit.pronto && sit.n && !sit.f && !sit.libero && !esame;
    return (serie > 1 || salta) ? '<p class="og-piede">' + (serie > 1 ? '<span title="Il riposo non interrompe i giorni di fila"><b>' + serie + '</b> giorni di fila</span>' : '') + (salta ? '<button type="button" class="testuale" data-fai="giorno" data-g="' + g + '">Oggi non studio</button>' : '') + '</p>' : '';
  }
  // che fine ha fatto quello che non hai finito ieri, e le iscrizioni che stanno per chiudere
  function avvisi(arrivo, sit) {
    const a = sit.av, g = A.oggi(), out = [], min = s => Math.round(s / 60);
    if (a && sit.n && !sit.chiuso && !a.visto) {                                            // nei giorni di riposo e il giorno dell'esame non serve
      const piu = a.dopo && a.prima ? min(a.dopo) - min(a.prima) : 0, dove = 'è già distribuito sui giorni che restano' + (piu > 2 ? ': oggi circa ' + pl(piu, 'minuto', 'minuti') + ' in più' : ', quasi senza differenza');
      const t = a.saltati ? (a.saltati === 1 ? 'Hai saltato un giorno' : 'Hai saltato ' + a.saltati + ' giorni') + '. Quello che mancava ' + dove + '.' : (a.resti === 1 ? 'L\'esercizio rimasto' : 'I ' + num(a.resti) + ' esercizi rimasti') + ' dall\'ultima volta: il piano è rifatto e ' + (a.resti === 1 ? 'lo ritrovi' : 'li ritrovi') + ' nei prossimi giorni.';
      out.push('<p class="avviso">' + IC.rifatto + '<span>' + t + '</span><button type="button" class="avviso-x" data-fai="visto" aria-label="Chiudi l\'avviso">' + IC.chiudi + '</button></p>');
    }
    arrivo.forEach(e => { const n = e.iscr && !e.iscritto ? A.numero(e.iscr) - g : -1; if (n >= 0 && n <= 10) out.push('<p class="avviso caldo">' + IC.data + '<span>' + esc(e.nome) + ': le iscrizioni chiudono ' + (n ? quando(n) : '<b>oggi</b>') + '</span><button type="button" data-fai="iscritto" data-id="' + e.id + '" aria-label="Iscrizione a ' + esc(e.nome) + ' fatta">Fatta</button></p>'); });
    return out.join('');
  }

  /* --- i compiti, divisi per esame: la casella si riempie mentre li fai --- */
  function nomeCompito(v) {
    const c = v.c, f = c.ids.filter(i => i.charAt(0) === 'f').length, d = c.ids.length - f;
    const quali = [d ? pl(d, 'domanda', 'domande') : '', f ? pl(f, 'flashcard', 'flashcard') : ''].filter(Boolean).join(' e ');
    if (c.k === 's') return { t: 'Simulazione d\'esame', s: '30 domande a tempo' };
    if (c.k === 'c') return { t: c.nome || 'Caso clinico', s: c.t[0] };
    if (c.k === 'm') return { t: c.t[0], s: pezzoMio(c) };
    if (c.k === 'r') return { t: 'Ripasso', s: quali };
    if (c.k === 'g') return { t: 'Figure da riconoscere', s: pl(c.ids.length, 'struttura', 'strutture') };
    if (c.k === 'o') return { t: 'Interrogazione', s: pl(c.ids.length, 'domanda', 'domande') + ' a voce' };
    const altri = c.t.length - 1; return { t: c.t[0], s: quali + (altri ? ', con ' + (altri === 1 ? '«' + c.t[1] + '»' : 'altri ' + altri + ' capitoli') : '') };
  }
  // «pagine 121–142», «lezione 5»
  const pezzoMio = c => { const U = A.UNITA[c.u] || A.UNITA.pagine; return c.da === c.a ? U[1] + ' ' + c.da : U[2] + ' ' + c.da + '–' + c.a; };
  function compitiHtml() {
    // un gruppo per esame; se l'esame ha piu' corsi, un gruppo per corso, ognuno con il suo colore
    const gruppi = SIT.esami.filter(e => e.compiti.length).flatMap(e => {
      const q = quando(A.mancano(e.es)); if (e.es.corsi.length < 2) return [{ e, vv: e.compiti, c: colore(e.es), t: e.es.nome, q }];
      return [...new Set(e.compiti.map(v => v.c.s))].map((slug, i) => ({ e, vv: e.compiti.filter(v => v.c.s === slug), c: A.CORSI[slug].c, t: corto(slug), q: i ? '' : q }));
    });
    return gruppi.map(x => '<div class="og-gruppo" style="--c:' + x.c + '"><h3><i></i>' + esc(x.t) + (x.q ? '<small>' + x.q + '</small>' : '') + '</h3><ul>' + x.vv.map(v => {
      const n = nomeCompito(v), fatto = !v.restano.length, ora = v === SIT.prossimo, mio = v.c.k === 'm';         // il materiale tuo si spunta qui, e si toglie la spunta
      return '<li class="' + (fatto ? 'fatto' : ora ? 'ora' : '') + (mio ? ' mio' : '') + '"><button type="button" data-fai="' + (mio ? 'mio' : 'compito') + '" data-e="' + SIT.esami.indexOf(x.e) + '" data-i="' + x.e.compiti.indexOf(v) + '"' + (fatto && !mio ? ' disabled' : '') + (mio ? ' aria-pressed="' + fatto + '" title="' + (fatto ? 'Togli la spunta' : 'Segna come fatto') + '"' : '') + '><i class="casella" style="--p:' + Math.round(v.f / v.n * 100) + '">' + (fatto ? IC.ok : mio ? '' : IC.via) + '</i>' +
        '<span><b>' + (v.c.k === 'x' ? '<em>In più</em> ' : '') + esc(n.t) + '</b><small>' + esc(n.s) + '</small></span><span class="og-tempo">' + (fatto ? '<span class="solo-voce">fatto</span>' : mio ? tempo(v.w) : v.f ? num(v.f) + ' di ' + num(v.n) : tempo(v.w)) + '</span></button></li>';
    }).join('') + '</ul></div>').join('');
  }

  /* ================= gli esami, sotto il calendario, e dove insistere, sotto i compiti di oggi ================= */
  const barraPrep = pr => '<div class="prep" aria-hidden="true">' + [['a', pr.sicure], ['b', pr.viste - pr.sicure]].filter(x => x[1] > 0).map(x => '<i class="' + x[0] + '" style="width:' + (x[1] / pr.n * 100).toFixed(1) + '%"></i>').join('') + '</div>';
  const esamiHtml = arrivo => '<div class="es-testa"><h3 id="es-titolo">' + (arrivo.length > 1 ? 'I tuoi esami' : 'Il tuo esame') + '</h3><button type="button" class="testuale" data-fai="nuovo">' + IC.piu + 'Aggiungi</button></div><ul>' + arrivo.map(rigaEsame).join('') + '</ul>';
  function rigaEsame(e) {
    const n = A.mancano(e), pr = e.piano && e.corsi.every(c => D[c]) ? A.preparazione(e, D) : null, p = PREV.find(x => x.es.id === e.id), futuro = p ? p.giorni.filter(x => x.sec) : [], medio = futuro.length ? futuro.reduce((t, x) => t + x.sec, 0) / futuro.length : 0;
    const iscr = e.iscr && !e.iscritto ? A.numero(e.iscr) - A.oggi() : null, chiuse = iscr != null && iscr < 0;
    return '<li class="esame" style="--c:' + colore(e) + '"><p class="es-conto"><b' + (n > 99 ? ' class="tre"' : n ? '' : ' class="og"') + '>' + (n || 'oggi') + '</b>' + (n ? '<span>' + (n === 1 ? 'giorno' : 'giorni') + '</span>' : '') + '</p><div><header><h4>' + esc(e.nome) + '</h4><span class="es-az"><button type="button" class="testuale" data-fai="modifica" data-id="' + e.id + '" aria-label="Modifica ' + esc(e.nome) + '">Modifica</button><button type="button" class="testuale ko" data-fai="togli" data-id="' + e.id + '" aria-label="Togli ' + esc(e.nome) + ' dall\'Agenda">Togli</button></span></header>' +
      '<p class="es-dove">' + [dataLunga(A.numero(e.data)), e.nota ? esc(e.nota) : '', e.cfu ? cfuTesto(e.cfu) + ' CFU' : ''].filter(Boolean).join(' · ') + '</p>' +
      (pr && pr.n ? '<div class="es-piano">' + barraPrep(pr) + '<p><span>' + num(pr.viste) + ' viste su ' + num(pr.n) + (pr.sicure ? ', ' + num(pr.sicure) + (pr.sicure === 1 ? ' consolidata' : ' consolidate') : '') + '</span><span>piano ' + A.MISURE.find(m => m.id === e.piano.misura).nome.toLowerCase() + (medio ? ', ' + tempo(medio) + ' al giorno' : '') + '</span></p></div>' : '') +
      (iscr != null ? '<p class="es-riga' + (chiuse ? ' tardi' : '') + '"><span>' + (chiuse ? 'Iscrizioni chiuse dal ' + dataMese(A.numero(e.iscr)) : iscr > 1 ? 'Iscrizioni fino al ' + dataMese(A.numero(e.iscr)) : 'Le iscrizioni chiudono ' + quando(iscr)) + '</span><button type="button" data-fai="iscritto" data-id="' + e.id + '">Iscrizione fatta</button></p>' : '') +
      e.mio.map(m => { const U = A.UNITA[m.u], tot = m.a - m.da + 1, f = m.f - m.da + 1; return '<div class="es-mio"><p><span>' + esc(m.t) + '</span><span>' + (f >= tot ? 'finito' : num(f) + ' di ' + num(tot) + ' ' + U[2]) + '</span></p><div class="riga-barra" aria-hidden="true"><i style="width:' + (f / tot * 100).toFixed(1) + '%"></i></div></div>'; }).join('') +
      (e.altre.length ? '<p class="es-riga"><span>Altri appelli</span>' + e.altre.map(d => '<button type="button" data-fai="sposta" data-id="' + e.id + '" data-d="' + d + '" title="Passa a questo appello">' + dataCorta(A.numero(d)) + '</button>').join('') + '</p>' : '') +
      (e.piano || !e.corsi.length ? '' : '<button type="button" class="btn-grad piccolo" data-fai="modifica" data-piano="1" data-id="' + e.id + '">Prepara il piano</button>') + '</div></li>';
  }
  /* --- com'e' andata la settimana scorsa: si fotografa una volta, il lunedi' (o alla prima apertura), e resta fino al lunedi' dopo --- */
  function settimanaHtml() {
    const lun = A.lunediDi(A.oggi()) - 7, k = A.chiave(lun), b = S.sett[k]; if (!b || b.vuota || b.visto) return '';
    const tot = b.sec.reduce((a, x) => a + x, 0), max = Math.max(...b.sec, 1), p1 = parti(lun), p2 = parti(lun + 6), prima = S.sett[A.chiave(lun - 7)], tot0 = prima && prima.sec ? prima.sec.reduce((a, x) => a + x, 0) : 0;
    const periodo = p1.m === p2.m ? p1.g + '–' + p2.g + ' ' + MESI[p2.m] : dataMese(lun) + ' – ' + dataMese(lun + 6), cifre = [];
    if (b.pv) cifre.push([b.pc + '<small> su ' + b.pv + '</small>', b.pv === 1 ? 'giorno con il piano finito' : 'giorni con il piano finito']);
    if (tot) cifre.push([tempo(tot).replace(/\s(h|min)\b/g, '<small> $1</small>'), 'di esercizi, a stima']);
    if (b.n) cifre.push([Math.round(b.ok / b.n * 100) + '<small>%</small>', 'giuste, su ' + pl(b.n, 'esercizio', 'esercizi')]);
    const quota = b.q ? b.f / b.q : 0, voti = b.sim.filter(Boolean), dice = [
      b.q ? (quota >= .9 ? 'Hai seguito il piano quasi alla lettera.' : 'Hai fatto il ' + Math.round(quota * 100) + '% di quello che chiedeva il piano: il resto è già sui prossimi giorni.') : '',
      b.casi || b.sim.length ? 'In più: ' + [b.casi ? pl(b.casi, 'caso clinico', 'casi clinici') : '', b.sim.length ? pl(b.sim.length, 'simulazione', 'simulazioni') + (voti.length ? ' (' + voti.join(', ') + ')' : '') : ''].filter(Boolean).join(' e ') + '.' : '',
      tot0 && tot ? 'Rispetto alla settimana prima, ' + (Math.abs(tot - tot0) < tot0 * .05 ? 'tempo quasi uguale.' : (tot > tot0 ? '+' : '−') + Math.round(Math.abs(tot - tot0) / tot0 * 100) + '% di tempo.') : ''].filter(Boolean).join(' ');
    return '<header><div><h3 id="st-titolo">La settimana <em>scorsa</em></h3><p>' + periodo + '</p></div><button type="button" class="avviso-x" data-fai="sett-visto" data-k="' + k + '" aria-label="Chiudi il riassunto della settimana">' + IC.chiudi + '</button></header>' +
      (cifre.length ? '<dl class="st-cifre">' + cifre.map(([a, b2]) => '<div><dt>' + b2 + '</dt><dd>' + a + '</dd></div>').join('') + '</dl>' : '') +
      (tot ? '<div class="st-barre" role="img" aria-label="Tempo di esercizi giorno per giorno: ' + b.sec.map((x, i) => GIORNI[(i + 1) % 7] + ' ' + (x ? tempo(x) : 'niente')).join(', ') + '">' + b.sec.map((x, i) => '<span' + (b.riposo.indexOf(i) >= 0 ? ' class="riposo"' : '') + '><i style="height:' + (x ? Math.max(4, x / max * 100) : 0).toFixed(1) + '%"></i><small>' + 'LMMGVSD'[i] + '</small></span>').join('') + '</div>' : '') +
      (dice ? '<p class="st-dice">' + dice + '</p>' : '');
  }
  let DEB = [];
  function insisti() {
    DEB = A.conPiano(S).filter(es => A.mancano(es) > 0 && es.corsi.every(c => D[c])).flatMap(es => A.deboli(es, D, 4).map(x => Object.assign(x, { es }))).sort((a, b) => b.sb - a.sb).slice(0, 4).filter(x => x.voci.length);
    return !DEB.length ? '' : '<h3 id="in-titolo">Dove insistere</h3><p>I paragrafi in cui hai sbagliato di più.</p><ul class="deboli">' + DEB.map((x, i) => '<li style="--c:' + A.CORSI[x.slug].c + '"><button type="button" data-fai="debole" data-i="' + i + '"><i></i><span><b>' + esc(x.t) + '</b><small>' + pl(x.sb, 'errore', 'errori') + ' su ' + x.viste + (x.cap.t === x.t ? '' : ', in «' + esc(x.cap.t) + '»') + '</small></span>' + IC.via + '</button></li>').join('') + '</ul>';
  }

  /* --- dopo l'esame: com'e' andata --- */
  const tasti = (fai, v) => '<div class="tasti" role="group" aria-label="Voto">' + A.VOTI.map(x => '<button type="button" data-fai="' + fai + '" data-v="' + x + '"' + (x === v ? ' aria-pressed="true"' : '') + '>' + (x > 30 ? '30L' : x) + '</button>').join('') + '</div>';
  function cartaEsito(e) {
    return '<section class="esito pan" style="--c:' + colore(e) + '" data-id="' + e.id + '"><div><h2>Com\'è andata <em>' + esc(e.nome) + '</em>?</h2><p>L\'esame era ' + dataLunga(A.numero(e.data)) + '. Segna il voto: va nel libretto e la media si aggiorna.</p></div>' +
      '<div class="esito-dx">' + (e.cfu ? '' : '<label class="ag-campo breve"><span>CFU</span><input type="text" inputmode="decimal" class="esito-cfu" placeholder="es. 9" maxlength="4"></label>') + tasti('esito') +
      '<p class="esito-altro"><button type="button" data-fai="esito" data-v="0">Idoneità</button>' + (e.corsi.length > 1 ? '<button type="button" data-fai="dividi" data-id="' + e.id + '">Erano esami separati: un voto per ciascuno</button>' : '') + '<button type="button" data-fai="rinvia" data-id="' + e.id + '">Non l\'ho passato o non l\'ho dato</button><button type="button" data-fai="togli" data-id="' + e.id + '">Toglilo dall\'Agenda</button></p></div></section>';
  }

  /* --- la prima volta --- */
  function inizio(box) {
    box.innerHTML = '<div class="esiti"></div><div class="og-inizio" id="og-inizio"><div class="in-testa"><h2>Quando hai <em>il prossimo esame?</em></h2><p class="lead">Scegli l\'esame e la data. Cortex divide capitoli, domande e flashcard nei giorni che restano, e ogni giorno ti dice cosa fare.</p></div><form class="modulo pan" novalidate></form></div>';
    modulo($('form', box), null, { corsi: INVITO.corsi, data: INVITO.data, inizio: true });
  }

  /* ================= IL CALENDARIO: da questa settimana all'ultimo esame =================
     Ogni casella dice quanto c'e' da fare e per quale esame. Un clic passa da studio a riposo, trascinando se ne cambiano tante, gli interruttori in alto valgono ogni settimana.
     Mentre si trascina i conti si rifanno, ma si salva solo quando si lascia. Con il dito il primo tocco apre il giorno, perche' non c'e' modo di passarci sopra. */
  const ORDINE7 = [1, 2, 3, 4, 5, 6, 0];
  const interruttori = (riposo, attr) => '<div class="sette" role="group" aria-label="Ogni settimana">' + ORDINE7.map(g => '<button type="button" role="switch" class="interr" aria-checked="' + (riposo.indexOf(g) < 0) + '" ' + attr + ' data-g="' + g + '" aria-label="Studio ' + (g ? 'ogni ' : 'la ') + GIORNI[g] + '"><span aria-hidden="true">' + GIORNI[g].slice(0, 3) + '</span><i aria-hidden="true"></i></button>').join('') + '</div>';
  let GI = null, tuttoAperto = false, TRA = null, trattoOra = 0, dito = false;                     // GI: che cosa c'e' nella griglia adesso; TRA: il trascinamento in corso; dito: l'ultimo gesto era un tocco
  const prevDi = s => A.conPiano(s).filter(es => es.corsi.every(c => D[c])).map(es => ({ es, giorni: A.previsione(s, es, D) }));
  const ultimoGiorno = () => { const a = A.inArrivo(S); return a.length ? A.numero(a[a.length - 1].data) : 0; };
  const esameDel = n => S.esami.find(e => !e.chiuso && A.numero(e.data) === n), fermo = n => n < A.oggi() || !!esameDel(n);

  // tutto quello che si vede di un giorno: studio o riposo, quanto c'e' da fare e per quali esami, com'e' andata se e' passato
  function giornoDi(n, s, prev) {
    const g = A.oggi(), P = window.CortexProfilo, ora = n === g && s.oggi && SIT.pronto && SIT.n && !SIT.libero ? SIT : null, vivi = s.esami.filter(e => !e.chiuso), k = A.chiave(n), r = s.giorni[k] || {}, vale = n <= g && !!(P && P.giornoFatto && P.giornoFatto(k));
    const voci = prev.map(p => { const x = p.giorni[n - g], e = ora && ora.esami.find(y => y.es.id === p.es.id); return { es: p.es, x, sec: e ? e.w - e.wf : x ? x.sec : 0 }; });      // di oggi conta quello che resta
    return { n, voci, chiuso: !!(ora && ora.chiuso), sec: voci.reduce((t, v) => t + v.sec, 0), esami: vivi.filter(e => A.numero(e.data) === n), altre: vivi.filter(e => e.altre.some(d => A.numero(d) === n)), iscr: n < g ? [] : vivi.filter(e => !e.iscritto && e.iscr && A.numero(e.iscr) === n && A.numero(e.data) >= g),
      passato: n < g, oggi: n === g, acceso: n < g ? !r.l : A.studia(s, n), leggero: n >= g && A.leggero(s, n), senza: !prev.length, prima: prev.length > 0 && prev.every(p => A.numero(p.es.piano.da) > n), fatto: r.c || vale && !r.n ? 1 : r.n ? Math.min(.95, r.f / r.n) : 0, r };
  }
  function cella(d, fine) {
    const p = parti(d.n), g = A.oggi(), data = '<b>' + p.g + (p.g === 1 || d.n === GI.lun ? '<u>' + MESI[p.m].slice(0, 3) + '</u>' : '') + '</b>', e = d.esami[0], cosa = (a, b) => '<span class="gg-cosa"><span class="lungo">' + a + '</span><span class="corto">' + (b || a) + '</span></span>';
    if (d.n > fine) return '<button type="button" class="gg fuori" disabled aria-hidden="true" tabindex="-1">' + data + '</button>';
    const stato = e ? 'appello' : d.passato ? 'passato' : d.acceso ? 'studio' + (d.leggero ? ' leggero' : '') : 'riposo', dice = (d.oggi ? 'Oggi, ' : '') + dataLunga(d.n) + ': ' + (e ? 'esame, ' + d.esami.map(x => x.nome).join(' e ') : d.passato ? esitoDi(d) : !d.acceso ? 'riposo' : d.chiuso ? 'piano finito' : (d.leggero ? 'giorno leggero' : 'studio') + (d.sec ? ', circa ' + aParole(d.sec) : '')) +
      (d.iscr.length ? '. Chiudono le iscrizioni a ' + d.iscr[0].nome : '') + (d.altre.length ? '. Altro appello di ' + d.altre[0].nome : '');
    const segni = d.iscr.map(() => '<s class="iscr"></s>').concat(d.altre.map(x => '<s style="--c:' + colore(x) + '"></s>')).join(''), barra = (pezzi, cl) => '<span class="gg-carico' + (cl || '') + '">' + pezzi.map(([c, q]) => '<i style="--c:' + c + ';--q:' + Math.min(100, q * 100).toFixed(1) + '"></i>').join('') + '</span>';
    return '<button type="button" class="gg ' + stato + (d.oggi ? ' oggi' : '') + '" data-fai="giorno" data-g="' + d.n + '" ' + (d.passato ? 'aria-disabled="true"' : e ? 'aria-haspopup="dialog"' : 'aria-pressed="' + d.acceso + '"') + ' aria-label="' + esc(dice) + '" tabindex="' + (d.n === GI.fuoco ? 0 : -1) + '" style="--r:' + Math.floor((d.n - GI.lun) / 7) + (e ? ';--c:' + colore(e) : '') + '">' + data + (segni ? '<span class="gg-segni">' + segni + '</span>' : '') +
      (e ? '<strong>' + esc(e.nome.length > 13 ? e.nome.split(/[\s,+]/).find(x => x.length > 3) || e.nome : e.nome) + '</strong>' + cosa('esame') : d.passato ? cosa(!d.acceso ? 'riposo' : d.fatto === 1 ? 'fatto' : d.r.n ? num(d.r.f) + ' di ' + num(d.r.n) : '', !d.acceso || d.fatto === 1 || !d.r.n ? '' : d.r.f + '/' + d.r.n) + barra([['var(--fitc)', d.fatto]], d.fatto ? '' : ' vuota')
        : d.chiuso ? cosa('fatto') + barra([['#12B877', 1]]) : cosa(!d.acceso ? 'riposo' : d.sec ? tempo(d.sec) : '', d.acceso && d.sec ? tempoStretto(d.sec) : '') + barra(d.voci.map(v => [colore(v.es), d.acceso ? v.sec / GI.pieno : 0]), d.acceso && !d.senza && !d.prima ? '' : ' vuota')) + '</button>';
  }
  const esitoDi = d => d.r.c ? 'piano chiuso' : d.r.n ? d.r.f + ' esercizi fatti su ' + d.r.n : d.fatto ? 'hai studiato' : d.acceso ? 'nessun piano' : 'riposo';

  // quanti giorni di studio e di riposo da oggi all'ultimo esame, e quanto c'e' da fare in media da domani al primo esame: dopo, il ritmo e' un altro e la media non direbbe niente
  function conti(s, prev) {
    const g = A.oggi(), fine = ultimoGiorno(), es = new Set(A.inArrivo(s).map(e => A.numero(e.data))), sec = []; let studio = 0, riposo = 0, leggeri = 0;
    for (let n = g; n < fine; n++) { const su = A.studia(s, n); if (!es.has(n)) { if (su) studio++; else riposo++; if (su && A.leggero(s, n)) leggeri++; } sec.push(su && !es.has(n) ? prev.reduce((t, p) => t + (p.giorni[n - g] ? p.giorni[n - g].sec : 0), 0) : 0); }
    const primo = A.inArrivo(s).find(e => e.piano && A.mancano(e) > 1), pieni = primo ? sec.slice(1, A.mancano(primo)).filter(x => x) : [], senza = prev.find(p => A.mancano(p.es) > 0 && !A.giorniDiStudio(s, Math.max(g, A.numero(p.es.piano.da)), A.numero(p.es.data) - 1).length);
    return { studio, riposo, leggeri, sec, primo, medio: pieni.length ? pieni.reduce((a, b) => a + b, 0) / pieni.length : 0, senza: senza ? senza.es : null };
  }
  // che cosa succede agli altri giorni: la differenza media, in minuti, sui giorni in cui si studia sia prima sia dopo, fino al primo esame che viene dopo il giorno n
  function peso(dopo, prima, n) {
    const e = A.inArrivo(S).find(x => x.piano && A.numero(x.data) > n), d = dopo.sec.slice(1, e ? A.mancano(e) : 0).map((x, i) => x && prima.sec[i + 1] ? x - prima.sec[i + 1] : null).filter(x => x != null);
    return d.length ? Math.round(d.reduce((a, b) => a + b, 0) / d.length / 60) : 0;
  }
  const copia = s => Object.assign({}, s, { speciali: Object.assign({}, s.speciali), riposo: s.riposo.slice() });
  // un giorno e' di studio (1), leggero (.5) o di riposo (0); un clic passa al successivo
  const statoDi = (s, n) => !A.studia(s, n) ? 0 : A.leggero(s, n) ? .5 : 1, dopoDi = x => x === 1 ? .5 : x === .5 ? 0 : 1;
  const NOME_STATO = { 1: ['si studia', 'giorni di studio'], .5: ['è un giorno leggero', 'giorni leggeri'], 0: ['si riposa', 'giorni di riposo'] };
  const metti = (s, n, v) => { const k = A.chiave(n), base = s.riposo.indexOf(A.settimana(n)) < 0 ? 1 : 0; if (v === base) delete s.speciali[k]; else s.speciali[k] = v; };
  // come verrebbe il piano con queste scelte, senza salvarle
  function prova(fn) { const s = copia(S), era = A.studia(S, A.oggi()); fn(s); if (A.studia(s, A.oggi()) !== era) s.oggi = null; const prev = prevDi(s); return { s, prev, c: conti(s, prev) }; }
  // si salva, e il messaggio dice quanto costa; «Annulla» rimette com'era. da: il primo giorno che cambia, su: se si studia
  function salvaGiorni(fn, testo, da, su) {
    const x = prova(fn), m = peso(x.c, prova(() => {}).c, da), prima = { speciali: Object.assign({}, S.speciali), riposo: S.riposo.slice() }, uguale = (a, b) => a.slice().sort().join() === b.slice().sort().join();
    const costo = x.c.senza ? 'così non resta nessun giorno per preparare ' + x.c.senza.nome : !x.c.primo ? '' : (su ? m < 0 : m > 0) ? 'circa ' + (Math.abs(m) === 1 ? 'un minuto' : Math.abs(m) < 60 ? Math.abs(m) + ' minuti' : aParole(Math.abs(m) * 60)) + ' in ' + (su ? 'meno' : 'più') + ' negli altri giorni' : 'gli altri giorni restano quasi uguali';
    if (BO.modo === 'dito' && BO.n === da) BO.detto = costo;                                        // il giorno e' aperto, con «Studio» e «Riposo» sotto il dito: si legge li', e per tornare indietro basta toccare l'altro
    A.cambia(s => { fn(s); if (!uguale(s.riposo, prima.riposo)) s.riposoT = Date.now(); });
    if (BO.detto == null) messaggio(testo + (costo ? ': ' + costo : ''), () => A.cambia(s => { if (!uguale(s.riposo, prima.riposo)) s.riposoT = Date.now(); s.speciali = prima.speciali; s.riposo = prima.riposo; }));
  }

  function calendario(box) {
    const g = A.oggi(), fine = ultimoGiorno(), ce = fine > g; box.hidden = !ce; if (!ce) { box.innerHTML = ''; GI = null; return; }
    const lun = g - (A.settimana(g) + 6) % 7, settimane = Math.ceil((fine - lun + 1) / 7), righe = tuttoAperto || settimane <= 9 ? settimane : 8, chiave = [lun, righe].join();
    if (!GI || GI.chiave !== chiave || !$('#cal-griglia', box)) {
      GI = { chiave, lun, righe, fuoco: g }; BO = {};
      box.innerHTML = '<header><h2 id="cal-titolo"></h2><p class="cal-dice" aria-live="polite"></p></header><div class="cal-testa">' + interruttori(S.riposo, 'data-fai="riposo"') + '</div>' +
        '<div class="cal-griglia" id="cal-griglia" role="group" aria-label="I giorni fino all\'ultimo esame: frecce per spostarti, spazio per passare da studio a leggero a riposo">' + '<button type="button" class="gg"></button>'.repeat(righe * 7) + '</div><footer class="cal-piede"></footer><div class="bolla" id="bolla" hidden></div>';
      const gr = $('#cal-griglia', box); trascina(gr); tastiera(gr);
    }
    const p = parti(fine), lontano = fine - g > 330 ? ' ' + p.a : ''; $('#cal-titolo').innerHTML = 'Da oggi al <em>' + dataMese(fine) + lontano + '</em>';
    $('.cal-piede', box).innerHTML = (righe < settimane ? '<button type="button" class="btn-vetro piccolo" data-fai="tutti-giorni">Mostra fino al ' + dataMese(fine) + '</button>' : '') +
      (PREV.length > 1 ? '<ul class="cal-legenda" aria-label="Colori degli esami">' + PREV.map(x => '<li style="--c:' + colore(x.es) + '"><i></i>' + esc(x.es.nome) + '</li>').join('') + '</ul>' : '') +
      '<p><span class="col-mouse">Clicca un giorno per passare da studio a leggero a riposo</span><span class="col-dito">Tocca un giorno per aprirlo</span>, trascina per cambiarne tanti. Gli interruttori in alto valgono ogni settimana.</p>';
    vestiGiorni(S, PREV); if (BO.n != null) apriBolla(BO.n, BO.modo);
  }
  // si toccano solo le caselle diverse da prima: cosi' le barre scorrono, e il fuoco resta dov'e'
  function vestiGiorni(s, prev, prima, n0) {
    const gr = $('#cal-griglia'); if (!gr) return; const c = conti(s, prev), dopo = prima ? peso(c, prima, n0) : 0, fine = ultimoGiorno(), q = document.createElement('template');
    if (!prima) GI.pieno = Math.max(5400, ...c.sec) * 1.06;                                        // la barra piena vale il giorno piu' lungo, e almeno un'ora e mezza; mentre si trascina la misura non cambia
    $$('.gg', gr).forEach((b, i) => { q.innerHTML = cella(giornoDi(GI.lun + i, s, prev), fine); trasforma(b, q.content.firstChild); });
    $$('.cal-testa .interr').forEach(b => b.setAttribute('aria-checked', s.riposo.indexOf(+b.dataset.g) < 0));
    $('.cal-dice').innerHTML = c.senza ? '<b class="peggio">Non resta nessun giorno per preparare ' + esc(c.senza.nome) + '.</b>' : (c.studio ? 'Studi <b>' + c.studio + '</b> ' + (c.studio === 1 ? 'giorno' : 'giorni') + (c.leggeri ? ' (<b>' + c.leggeri + '</b> ' + (c.leggeri === 1 ? 'leggero' : 'leggeri') + ')' : '') + (c.riposo ? ' e ne riposi <b>' + c.riposo + '</b>' : ', nessuno di riposo') : 'Riposi tutti i giorni') + '.' +
      (c.medio ? ' In media <b>' + tempo(c.medio) + '</b> al giorno fino al ' + dataMese(A.numero(c.primo.data)) + (dopo ? ' <i class="' + (dopo > 0 ? 'peggio' : 'meglio') + '">' + (dopo > 0 ? '+' : '−') + Math.abs(dopo) + ' min</i>' : '') + '.' : '');
  }

  /* --- la bolla: che cosa c'e' dentro un giorno. Col mouse compare passandoci sopra, con la tastiera arrivandoci; con il dito si tocca il giorno
     e si apre in fondo allo schermo, cosi' il calendario resta libero e si passa da un giorno all'altro --- */
  let BO = {};
  function dentro(n, modo) {
    const d = giornoDi(n, S, PREV), g = A.oggi(), su = d.acceso, riga = (c, a, b, s) => '<li style="--c:' + c + '"><i></i><span>' + a + (s ? '<small>' + s + '</small>' : '') + '</span>' + (b ? '<em>' + b + '</em>' : '') + '</li>';
    const voci = d.passato || !su || d.chiuso ? [] : d.voci.filter(v => v.x && v.sec), cap = c => c.slice(0, 2).map(esc).join(', ') + (c.length > 2 ? ' e ' + (c.length === 3 ? 'un altro capitolo' : 'altri ' + (c.length - 2) + ' capitoli') : '');
    const righe = d.esami.map(e => riga(colore(e), 'Esame di ' + esc(e.nome), '', [e.nota ? esc(e.nota) : '', quando(n - g)].filter(Boolean).join(' · '))).concat(
      d.iscr.map(e => riga('var(--warn)', 'Chiudono le iscrizioni a ' + esc(e.nome))), d.altre.map(e => riga(colore(e), 'Altro appello di ' + esc(e.nome))),
      voci.map(v => riga(colore(v.es), esc(v.es.nome), tempo(v.sec), [v.x.sim ? 'simulazione' : '', v.x.caso ? 'un ' + v.x.caso.toLowerCase() : '', v.x.capitoli.length ? cap(v.x.capitoli) : '', v.x.nuove < 30 && !v.x.sim && !v.x.caso && v.x.ripasso ? 'solo ripasso' : '', v.x.mio ? 'il tuo materiale' : ''].filter(Boolean).join(', '))));
    const vuoto = voci.length || d.esami.length ? '' : d.passato ? (d.r.n ? num(d.r.f) + ' esercizi fatti su ' + num(d.r.n) : d.fatto ? 'Hai studiato' : su ? 'Nessun piano' : 'Riposo') : !su ? 'Riposo' : d.chiuso ? 'Per oggi hai finito' : d.prima ? 'Il piano non è ancora cominciato' : 'Niente da studiare';
    const scelta = modo === 'dito' ? (d.esami.length ? '<button type="button" class="testuale" data-fai="modifica" data-id="' + d.esami[0].id + '">Modifica l\'esame</button>' : d.passato ? '' : '<div class="bo-scelta" role="group" aria-label="' + dataLunga(n) + '">' + [[1, 'Studio'], [.5, 'Leggero'], [0, 'Riposo']].map(([x, t]) => '<button type="button" data-fai="giorno" data-g="' + n + '" data-su="' + x + '" aria-pressed="' + (statoDi(S, n) === x) + '">' + t + '</button>').join('') + '</div>' + (BO.detto ? '<p class="bo-come" role="status">' + esc(BO.detto.charAt(0).toUpperCase() + BO.detto.slice(1)) + '.</p>' : ''))
      : d.passato ? '' : '<p class="bo-come">' + (modo === 'tasti' ? 'Spazio' : 'Clicca') + ' per ' + (d.esami.length ? 'modificare l\'esame' : { 1: 'un giorno leggero', .5: 'riposare', 0: 'studiare' }[statoDi(S, n)]) + '</p>';
    return '<h3>' + (d.oggi ? 'oggi, ' : n === g + 1 ? 'domani, ' : '') + dataLunga(n) + '</h3>' + (d.leggero && !d.esami.length ? '<p class="bo-leggero">Giorno leggero: metà del carico</p>' : '') + (vuoto ? '<p>' + vuoto + '</p>' : '') + (righe.length ? '<ul>' + righe.join('') + '</ul>' : '') + scelta;
  }
  function apriBolla(n, modo) {
    const box = $('.cal'), el = $('#bolla'), b = $('#cal-griglia .gg[data-g="' + n + '"]'); clearTimeout(BO.t); if (!el || !b) { chiudiBolla(); return; }
    if (BO.el && BO.el !== b) BO.el.classList.remove('aperto'); const nuova = el.hidden; BO = { n, modo, el: b, detto: BO.n === n ? BO.detto : null }; b.classList.toggle('aperto', modo === 'dito'); conFuoco(el, () => { el.innerHTML = dentro(n, modo); }); el.className = 'bolla' + (modo === 'dito' ? ' dito' : ''); el.hidden = false;
    if (modo === 'dito') {
      el.style.cssText = ''; $('#ag-messaggio').classList.remove('su'); const sotto = b.getBoundingClientRect().bottom + 14 - el.getBoundingClientRect().top; if (sotto > 0) scrollBy({ top: sotto, behavior: RIDOTTO ? 'auto' : 'smooth' });
      if (nuova && !RIDOTTO) el.animate([{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' }); return;
    }
    const r = b.getBoundingClientRect(), R = box.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, m = r.left + r.width / 2, x = Math.max(12, Math.min(document.documentElement.clientWidth - w - 12, m - w / 2)), sopra = r.top - h - 12 > 84 || r.bottom + h + 12 > innerHeight && r.top > innerHeight - r.bottom;
    el.style.left = (x - R.left).toFixed(1) + 'px'; el.style.top = ((sopra ? r.top - h - 11 : r.bottom + 11) - R.top).toFixed(1) + 'px'; el.style.setProperty('--x', Math.max(22, Math.min(w - 22, m - x)).toFixed(1) + 'px'); el.classList.toggle('giu', !sopra);
    if (nuova && !RIDOTTO) el.animate([{ opacity: 0, transform: 'translateY(' + (sopra ? 6 : -6) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 170, easing: 'ease-out' });
  }
  function chiudiBolla() { clearTimeout(BO.t); if (BO.el) BO.el.classList.remove('aperto'); BO = {}; const el = $('#bolla'); if (el) el.hidden = true; }
  // col mouse la prima volta aspetta un istante, poi segue senza attese
  function sfiora(n) {
    if (n === BO.n && BO.modo === 'mouse') { clearTimeout(BO.t); return; } clearTimeout(BO.t);
    if (n == null) BO.t = setTimeout(chiudiBolla, 140); else if (BO.n != null) apriBolla(n, 'mouse'); else BO.t = setTimeout(() => apriBolla(n, 'mouse'), 240);
  }

  function trascina(gr) {
    const sotto = e => { const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest('.gg[data-g]'); return b && gr.contains(b) ? +b.dataset.g : null; };
    const tratto = t => { const l = []; for (let n = Math.min(t.da, t.a); n <= Math.max(t.da, t.a); n++) if (!fermo(n)) l.push(n); return l; };
    const stendi = () => { const l = tratto(TRA), x = prova(s => l.forEach(n => metti(s, n, TRA.su))); chiudiBolla(); vestiGiorni(x.s, x.prev, TRA.prima, Math.min(TRA.da, TRA.a)); gr.classList.add('tira'); $$('.gg', gr).forEach(b => b.classList.toggle('preso', l.indexOf(+b.dataset.g) >= 0)); };
    const lascia = () => { clearTimeout(TRA && TRA.timer); TRA = null; gr.classList.remove('tira'); $$('.preso', gr).forEach(b => b.classList.remove('preso')); };
    gr.addEventListener('pointerdown', e => {
      dito = e.pointerType !== 'mouse'; const b = e.target.closest('.gg[data-g]'); if (!b || e.button > 0 || TRA || fermo(+b.dataset.g)) return; const n = +b.dataset.g;
      TRA = { id: e.pointerId, da: n, a: n, su: dopoDi(statoDi(S, n)), x: e.clientX, y: e.clientY, vivo: false, dito, prima: conti(S, PREV) };
      if (dito) TRA.timer = setTimeout(() => { if (TRA && !TRA.vivo) { TRA.vivo = true; try { navigator.vibrate && navigator.vibrate(10); } catch (x) {} stendi(); } }, 320);      // tenendo premuto si puo' trascinare anche in verticale
    });
    gr.addEventListener('pointermove', e => {
      if (!TRA || e.pointerId !== TRA.id) { if (!TRA && e.pointerType === 'mouse') sfiora(sotto(e)); return; }
      const n = sotto(e); if (!TRA.vivo) { if (TRA.dito ? Math.abs(e.clientX - TRA.x) < 10 : n == null || n === TRA.da) return; TRA.vivo = true; clearTimeout(TRA.timer); try { gr.setPointerCapture(e.pointerId); } catch (x) {} }
      if (n != null && n !== TRA.a || !gr.classList.contains('tira')) { if (n != null) TRA.a = n; stendi(); }
    });
    gr.addEventListener('pointerleave', e => { if (!TRA && e.pointerType === 'mouse') sfiora(null); });
    gr.addEventListener('pointerup', e => {
      if (!TRA || e.pointerId !== TRA.id) return; const t = TRA, l = t.vivo ? tratto(t) : []; lascia(); if (!t.vivo) return; trattoOra = Date.now(); if (!l.length) { vestiGiorni(S, PREV); return; }
      GI.fuoco = t.a; salvaGiorni(s => l.forEach(n => metti(s, n, t.su)), l.length === 1 ? dataLunga(l[0]) + ' ' + NOME_STATO[t.su][0] : l.length + ' ' + NOME_STATO[t.su][1], l[0], t.su === 1);
    });
    gr.addEventListener('pointercancel', () => { if (TRA) { const v = TRA.vivo; lascia(); if (v) vestiGiorni(S, PREV); } });
    gr.addEventListener('touchmove', e => { if (TRA && TRA.vivo) e.preventDefault(); }, { passive: false });
    gr.addEventListener('contextmenu', e => { if (TRA && TRA.dito) e.preventDefault(); });
  }
  function tastiera(gr) {
    gr.addEventListener('keydown', e => {
      dito = false; const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key], b = e.target.closest('.gg[data-g]'); if (!b || !d && e.key !== 'Home' && e.key !== 'End') return; e.preventDefault();
      const n = +b.dataset.g, v = d ? n + d : e.key === 'Home' ? n - (A.settimana(n) + 6) % 7 : n + (7 - A.settimana(n)) % 7, x = $('.gg[data-g="' + v + '"]', gr); if (!x) return; b.tabIndex = -1; x.tabIndex = 0; x.focus();
    });
    gr.addEventListener('focusin', e => { const b = e.target.closest('.gg[data-g]'); if (!b) return; $$('.gg[tabindex="0"]', gr).forEach(x => { x.tabIndex = -1; }); b.tabIndex = 0; GI.fuoco = +b.dataset.g; if (!dito && b.matches(':focus-visible')) apriBolla(GI.fuoco, 'tasti'); });
    gr.addEventListener('focusout', e => { if (BO.modo === 'tasti' && !gr.contains(e.relatedTarget)) chiudiBolla(); });
  }
  document.addEventListener('pointerdown', e => { if (BO.modo && BO.modo !== 'mouse' && !e.target.closest('#bolla, #cal-griglia')) chiudiBolla(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && BO.n != null) chiudiBolla(); });
  window.addEventListener('scroll', () => { if (BO.modo !== 'dito') return; const r = BO.el.getBoundingClientRect(); if (r.bottom < 70 || r.top > innerHeight) chiudiBolla(); }, { passive: true });

  /* ================= LIBRETTO ================= */
  let modificaVoto = '';
  const optVoti = v => '<option value="">Voto</option>' + A.VOTI.slice().reverse().map(x => '<option value="' + x + '"' + (x === v ? ' selected' : '') + '>' + (x > 30 ? '30 e lode' : x) + '</option>').join('') + '<option value="0"' + (v === 0 ? ' selected' : '') + '>Idoneità</option>';
  function rigaVoto(x) {
    if (x && modificaVoto !== x.id) return '<li><button type="button" data-fai="apri-voto" data-id="' + x.id + '"><span class="lib-nome">' + esc(x.nome) + (x.data ? '<small>' + dataCorta(A.numero(x.data)) + ' ' + parti(A.numero(x.data)).a + '</small>' : '') + '</span><span class="lib-cfu">' + (x.cfu ? cfuTesto(x.cfu) + ' CFU' : 'CFU?') + '</span><b class="' + (x.voto > 30 ? 'lode' : x.voto ? '' : 'ido') + '">' + (x.voto > 30 ? '30L' : x.voto || 'Id.') + '</b></button></li>';
    const v = x || { id: '', nome: '', cfu: '', voto: null, data: '' };
    return (x ? '<li class="apre">' : '') + '<form class="lib-form' + (x ? '' : ' nuovo') + '" data-id="' + v.id + '" novalidate><label class="ag-campo nome"><span>Esame</span><input type="text" name="nome" value="' + esc(v.nome) + '" maxlength="60" list="nomi-esami" autocomplete="off" placeholder="Nome dell\'esame"></label><label class="ag-campo"><span>CFU</span><input type="text" inputmode="decimal" name="cfu" value="' + (v.cfu ? cfuTesto(v.cfu) : '') + '" maxlength="4" placeholder="0"></label><label class="ag-campo"><span>Voto</span><select name="voto">' + optVoti(v.voto) + '</select></label>' +
      (x ? '<label class="ag-campo"><span>Data</span><input type="date" name="data" value="' + v.data + '"></label>' : '') + (x ? '<div class="lib-az"><button type="submit" class="btn-grad piccolo">Salva</button><button type="button" class="testuale" data-fai="chiudi-voto">Annulla</button><button type="button" class="testuale ko" data-fai="togli-voto" data-id="' + v.id + '">Elimina</button></div></form></li>' : '<button type="submit" class="btn-grad tondo" aria-label="Aggiungi al libretto" title="Aggiungi al libretto">' + IC.piu + '</button></form>');
  }
  function disegnaLibretto() {
    const box = $('#v-libretto'), c = A.carriera(S), L = S.laurea, ordinati = S.libretto.slice().sort((a, b) => (b.data || '9') < (a.data || '9') ? -1 : (b.data || '9') > (a.data || '9') ? 1 : b.t - a.t);      // senza data: e' l'ultimo che hai scritto, sta in cima
    box.innerHTML = '<div class="li"><section class="li-sx pan" aria-label="La tua media"><div class="li-media"><p class="li-voto"><span>media ponderata</span><b>' + (c.media ? virgola(c.media) : '—') + '</b></p>' +
      (c.media ? '<p class="og-resta"><strong>' + cfuTesto(c.cfu) + ' crediti</strong><span>su ' + c.cfuTot + '</span></p><div class="riga-barra" aria-hidden="true"><i style="width:' + Math.min(100, c.cfu / c.cfuTot * 100).toFixed(1) + '%"></i></div><dl><div><dt>Base di laurea</dt><dd>' + virgola(c.base, 1) + '</dd></div><div><dt>Media aritmetica</dt><dd>' + virgola(c.aritmetica) + '</dd></div></dl>' + (c.senzaCfu ? '<p class="li-nota">' + pl(c.senzaCfu, 'esame senza CFU non conta', 'esami senza CFU non contano') + ' nella media.</p>' : '')
        : '<p class="li-nota">Segna voti e crediti: media e base di laurea si calcolano da sole.</p>') + '</div></section>' +
      '<div class="li-dx"><section class="li-corso" aria-labelledby="li-titolo"><header><h2 id="li-titolo">Il tuo <em>libretto</em></h2><p class="cal-dice">' + (c.esami ? '<b>' + c.esami + '</b> ' + (c.esami === 1 ? 'esame' : 'esami') + (c.lodi ? ', <b>' + c.lodi + '</b> con la lode' : '') + '.' : 'Il primo esame che aggiungi compare qui.') + '</p></header>' + (c.media ? '<figure><div id="percorso"></div><figcaption></figcaption></figure>' : '') + '</section>' +
      '<section class="li-lista" aria-labelledby="li-dati"><h3 id="li-dati">Esami dati</h3>' + rigaVoto(null) + '<ul class="lib-lista">' + ordinati.map(rigaVoto).join('') + '</ul></section></div>' + laureaHtml(c, L) + '</div><datalist id="nomi-esami">' + CATALOGO.map(x => '<option value="' + esc(x.titolo) + '">').join('') + '</datalist>';
    percorso();
  }
  /* il percorso: la linea e' la media, ogni punto e' un voto e lo stelo dice quanto la tira su o giu' */
  let PE = null;
  const curva = p => p.reduce((d, [x, y], i) => { if (!i) return 'M' + x.toFixed(1) + ',' + y.toFixed(1); const k = (x - p[i - 1][0]) / 2; return d + ' C' + [p[i - 1][0] + k, p[i - 1][1], x - k, y, x, y].map(z => z.toFixed(1)).join(','); }, '');
  function percorso() {
    const box = $('#percorso'), W = box ? box.clientWidth : 0; if (!W) return;
    const c = A.carriera(S), v = S.libretto.filter(x => x.voto && x.cfu > 0).sort((a, b) => (a.data || '9') < (b.data || '9') ? -1 : (a.data || '9') > (b.data || '9') ? 1 : a.t - b.t);
    let s = 0, w = 0; const m = v.map(x => { s += c.vale(x.voto) * x.cfu; w += x.cfu; return s / w; }), ora = m[m.length - 1], stretto = W < 480, H = stretto ? 214 : 262, N = v.length;
    const voti = v.map(x => Math.min(31, x.voto)), alto = Math.max(31, ...m) + 1.1, basso = Math.min(25, ...voti) - 1.5, sx = 30, fondo = 28, Y = y => 6 + (alto - y) / (alto - basso) * (H - fondo - 6);
    const largo = Math.min(stretto ? 62 : 112, (W - sx - 26 - (stretto ? 20 : 44)) / Math.max(1, N - 1)), X = i => sx + 26 + i * largo, primo = n => n.split(/[\s,(]/)[0], dice = x => x > 30 ? '30L' : String(x);
    const chiave = [W, N, v.map(x => x.id + x.voto + '/' + x.cfu + x.nome).join()].join('|'), anni = v.map((x, i) => x.data && (!i || (v[i - 1].data || '').slice(0, 4) !== x.data.slice(0, 4)) ? x.data.slice(0, 4) : '');
    if (box.dataset.chiave !== chiave) {
      const voto = (i, t, cl) => '<g class="pe-voto ' + cl + '" data-i="' + i + '"><circle class="pe-presa" r="' + Math.min(20, Math.max(9, largo / 2)).toFixed(1) + '"/><circle class="pe-punto" r="' + (largo < 16 ? 3.5 : 5) + '"/>' + (largo > 21 ? '<text y="-13">' + t + '</text>' : '') + '</g>', nome = (i, t) => '<text class="pe-nome" x="' + X(i).toFixed(1) + '" y="' + (H - 4) + '">' + t + '</text>';
      box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Il percorso dei voti: la media va da ' + virgola(m[0]) + ' a ' + virgola(ora) + ' in ' + pl(N, 'esame', 'esami') + '"><defs><linearGradient id="pe-fluo" gradientUnits="userSpaceOnUse" x1="' + X(0) + '" y1="0" x2="' + (X(N - 1) + 1) + '" y2="0"><stop offset="0" stop-color="#3DF5A6"/><stop offset=".5" stop-color="#5B8CFF"/><stop offset="1" stop-color="#FF4D9D"/></linearGradient></defs>' +
        [18, 21, 24, 27, 30].map(n => '<g class="pe-riga" data-v="' + n + '"><path d="M' + sx + ',0H' + W + '"/><text x="' + (sx - 10) + '" y="4">' + n + '</text></g>').join('') + '<g class="pe-steli">' + '<path/>'.repeat(N) + '</g><path class="pe-alone"/><path class="pe-media"/>' +
        v.map((x, i) => largo > 58 ? nome(i, esc(primo(x.nome))) : anni[i] ? nome(i, anni[i]) : '').join('') + v.map((x, i) => voto(i, dice(x.voto), x.voto > 30 ? 'lode' : '')).join('') + '</svg>';
      if (largo > 58) $$('.pe-nome', box).forEach(t => { const n = t.textContent; for (let k = n.length - 1; k > 2 && t.getComputedTextLength() > largo - 7; k--) t.textContent = n.slice(0, k) + '.'; });
      box.dataset.chiave = chiave;
    }
    const posa = (el, x, y) => { el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; }, sul = i => m[i], dove = i => voti[i];
    $$('.pe-riga', box).forEach(r => { const n = +r.dataset.v; r.classList.toggle('fuori', n < basso); posa(r, 0, Y(n)); });
    $$('.pe-voto', box).forEach((g, i) => { posa(g, X(i), Y(dove(i))); g.classList.toggle('sotto', dove(i) < sul(i) - .02); });      // il numero sta dalla parte opposta alla linea
    $$('.pe-steli path', box).forEach((p, i) => p.setAttribute('d', 'M' + X(i).toFixed(1) + ',' + Y(sul(i)).toFixed(1) + 'V' + Y(dove(i)).toFixed(1)));
    const linea = curva(m.map((y, i) => [X(i), Y(y)])) + (N < 2 ? 'h.1' : ''); $('.pe-media', box).setAttribute('d', linea); $('.pe-alone', box).setAttribute('d', linea);
    PE = { v, m }; racconta(null);
  }
  function racconta(i) {
    const el = $('.li-corso figcaption'); if (!el || !PE) return; const x = i == null ? null : PE.v[i], prima = i ? PE.m[i - 1] : 0;
    el.innerHTML = i == null ? 'La linea è la tua media, ogni punto un voto.' : x ? '<b>' + esc(x.nome) + '</b>, ' + A.nomeVoto(x.voto) + ', ' + cfuTesto(x.cfu) + ' CFU' + (x.data ? ', ' + dataCorta(A.numero(x.data)) + ' ' + parti(A.numero(x.data)).a : '') + '. La media ' + (!i ? 'parte da ' + virgola(PE.m[0]) : Math.abs(PE.m[i] - prima) < .005 ? 'resta a ' + virgola(PE.m[i]) : PE.m[i] > prima ? 'sale a ' + virgola(PE.m[i]) : 'scende a ' + virgola(PE.m[i])) + '.' : '';
  }
  function laureaHtml(c, L) {
    return '<section class="li-laurea pan"><h3>Verso la laurea</h3><ul><li><span>Base, dalla media</span><b>' + (c.media ? virgola(c.base, 1) : '—') + '</b></li>' + L.bonus.map((b, i) => '<li><input type="text" data-cambia="bonus-n" data-i="' + i + '" value="' + esc(b.n) + '" maxlength="40" aria-label="Nome del bonus"><input type="text" inputmode="decimal" data-cambia="bonus-p" data-i="' + i + '" value="' + (b.p ? dec(b.p) : '') + '" placeholder="0" maxlength="5" aria-label="Punti per ' + esc(b.n) + '"><button type="button" data-fai="togli-bonus" data-i="' + i + '" aria-label="Togli ' + esc(b.n) + '">' + IC.chiudi + '</button></li>').join('') + '</ul>' +
      (L.bonus.length < 8 ? '<button type="button" class="testuale" data-fai="piu-bonus">' + IC.piu + 'Aggiungi un bonus</button>' : '') + '<p class="laurea-tot"><span>Voto di laurea stimato</span><b>' + (c.media ? (c.finale < 110 ? virgola(c.finale, 1) : '110') + (c.finale > 110.04 ? '<small>e ' + virgola(c.finale - 110, 1) + ' punti in più</small>' : '') : '—') + '</b></p>' +
      '<details><summary>Regole della tua sede</summary><p>Punti bonus, arrotondamenti e peso della lode cambiano da un\'università all\'altra: controlla il regolamento del tuo corso e scrivi qui i valori giusti.</p><div class="regole"><label class="ag-campo"><span>Crediti totali</span><input type="text" inputmode="numeric" data-cambia="l-cfu" value="' + L.cfu + '" maxlength="3"></label><label class="ag-campo"><span>Il 30 e lode vale</span><select data-cambia="l-lode">' + [30, 30.5, 31, 32, 33].map(x => '<option value="' + x + '"' + (x === L.lode ? ' selected' : '') + '>' + dec(x) + '</option>').join('') + '</select></label></div></details></section>';
  }

  /* ================= il modulo dell'esame: serve per cominciare, aggiungere e modificare ================= */
  let F = null, giro = 0;
  function modulo(form, es, opz) {
    opz = opz || {}; const ora = new Date().getHours(), da = A.chiave(A.oggi() + (ora >= 21 ? 1 : 0));
    F = es ? JSON.parse(JSON.stringify(es)) : { id: A.idNuovo(), nome: '', corsi: [], data: '', altre: [], cfu: 0, nota: '', iscr: '', iscritto: 0, piano: null };
    Object.assign(F, { form, es, opz, nomeSuo: !!es && es.nome !== nomeDi(es.corsi), riposo: S.riposo.slice(), cerca: '', aperto: !F.corsi.length, senza: !!es && (!es.piano || soloMio(es)) && !opz.piano, mio: (F.mio || []).map(m => Object.assign({}, m)), p: Object.assign({ da, misura: '', tipi: { q: 1, f: 1, o: 1, g: 1, c: 1 }, fuori: {} }, F.piano || {}) });
    if (soloMio(F)) F.p.tipi = { q: 1, f: 1, o: 1, g: 1, c: 1 };
    if (!es && opz.corsi && opz.corsi.length) { F.corsi = opz.corsi.slice(); F.aperto = false; }
    if (!es && opz.data) F.data = opz.data;
    if (F.piano && A.numero(F.p.da) < A.oggi()) F.cominciato = F.p.da;
    form.innerHTML = '<div class="mo-passo" data-p="corsi"></div><div class="mo-passo" data-p="data"></div><div class="mo-passo" data-p="misura" aria-live="polite"></div><div class="mo-passo" data-p="altro"></div><div class="mo-passo" data-p="mio"></div><div class="mo-piede"></div>';
    ['corsi', 'data', 'misura', 'altro', 'mio', 'piede'].forEach(ridisegna); calcolaStime();
  }
  // un piano fatto solo del materiale tuo: nessun esercizio di Cortex
  const soloMio = es => !!es.piano && ['q', 'f', 'o', 'g'].every(x => !es.piano.tipi[x]);
  const pezzo = p => p === 'piede' ? $('.mo-piede', F.form) : $('[data-p="' + p + '"]', F.form);
  const senzaSegni = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function trovati() {
    const q = senzaSegni(F.cerca).trim(), conProgressi = slug => { const c = CATALOGO.find(x => x.slug === slug); try { return !!(c && localStorage.getItem(c.progressi.chiave)); } catch (e) { return false; } };
    return CATALOGO.filter(c => !q || senzaSegni(c.titolo + ' ' + (c.parole || []).join(' ')).indexOf(q) >= 0).map(c => [conProgressi(c.slug) ? 0 : 1, c]).sort((a, b) => a[0] - b[0] || a[1].anno - b[1].anno || a[1].ordine - b[1].ordine).map(x => x[1]);
  }
  const gettone = (slug, su) => '<button type="button" class="ag-gettone" data-mo="corso" data-s="' + slug + '" aria-pressed="' + su + '" style="--c:' + A.CORSI[slug].c + '"><i></i>' + esc(corto(slug)) + (su ? IC.chiudi : '') + '</button>';
  function elencoCorsi() { const t = trovati(); return t.filter(c => F.corsi.indexOf(c.slug) < 0).map(c => gettone(c.slug, false)).join('') || (F.cerca.trim() && !F.corsi.length ? '<p class="mo-nota">Non è tra i corsi di Cortex. Va in calendario con il nome «' + esc(F.cerca.trim()) + '», senza piano di ripasso.</p>' : ''); }
  function ridisegna(p) {
    const el = pezzo(p), g = A.oggi();
    if (p === 'corsi') el.innerHTML = '<h3>Che esame è?</h3><div class="ag-gettoni scelti">' + F.corsi.map(s => gettone(s, true)).join('') + (F.corsi.length && !F.aperto ? '<button type="button" class="ag-gettone piu" data-mo="apri">' + IC.piu + 'un altro corso, se l\'esame è integrato</button>' : '') + '</div>' +
      (F.aperto ? '<label class="ag-campo"><span class="solo-voce">Cerca il corso</span><input type="text" data-mo="cerca" value="' + esc(F.cerca) + '" placeholder="' + (F.corsi.length ? 'Cerca un altro corso' : 'Cerca: cardiologia, anatomia…') + '" autocomplete="off" maxlength="60"></label><div class="ag-gettoni elenco">' + elencoCorsi() + '</div>' : '');
    if (p === 'data') el.innerHTML = '<h3>Quando?</h3><div class="mo-data"><label class="ag-campo"><span class="solo-voce">Data dell\'appello</span><input type="date" data-mo="data" value="' + F.data + '" min="' + A.chiave(g) + '"></label><p class="mo-quando">' + (F.data ? (A.numero(F.data) < g ? 'Questa data è già passata.' : '<b>' + quando(A.numero(F.data) - g) + '</b>, ' + dataLunga(A.numero(F.data))) : 'Il giorno dell\'appello, anche se non è ancora sicuro: si cambia quando vuoi.') + '</p></div>';
    if (p === 'misura') disegnaMisura(el);
    if (p === 'altro') disegnaAltro(el);
    if (p === 'mio') disegnaMio(el);
    if (p === 'piede') {
      const ok = (F.corsi.length || F.cerca.trim() || F.nome) && F.data && A.numero(F.data) >= g, pianoOk = F.corsi.length && !F.senza || mieBuone().length;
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
      return '<button type="button" role="radio" aria-checked="' + su + '" class="misura' + (duro ? ' duro' : '') + '" data-mo="misura" data-m="' + m.id + '"><span>' + m.nome + '</span><b>' + (x ? (x.sec > 14 * 3600 ? '14<i>h e più</i>' : tempoGrande(x.sec)) : '…') + '<small>al giorno</small></b><small>' + (x ? (x.nuove ? (x.viste ? num(x.nuove) + ' esercizi nuovi' : num(x.n) + ' esercizi') + (m.id === 'tutto' ? ', tutto il programma' : ', da tutti i capitoli') : 'hai già visto tutto: solo ripasso') : 'calcolo…') + (st && st.bene === m.id ? '<em>Adatto al tuo tempo</em>' : '') + '</small></button>';
    }).join('') + '</div>' + (st ? (() => { const x = st[F.p.misura]; return x ? '<p class="mo-nota">' + (x.D === 1 && x.F === 0 ? 'Un solo giorno di studio' : pl(x.D, 'giorno', 'giorni') + ' di studio' + (x.F ? ' e poi ' + pl(x.F, 'giorno', 'giorni') + ' di solo ripasso' : '')) + (x.sec > A.TANTO ? '. È tanto: valuta un piano più corto o un altro appello.' : '.') + '</p>' : ''; })() : '');
    el.innerHTML = '<h3>Quanto vuoi fare?</h3>' + corpo;
  }
  function disegnaAltro(el) {
    const g = A.oggi(), aperti = $$('details', el).map(d => d.open), piano = F.corsi.length && !F.senza && F.data, inizi = [[g, 'oggi'], [g + 1, 'domani']], da = A.numero(F.p.da), tipi = [['q', 'Quiz e vero/falso'], ['f', 'Flashcard'], ['o', 'Domande aperte'], ['g', 'Figure'], ['c', (F.corsi.every(c => D[c] && D[c].nomeCasi[0] !== 'Caso clinico') ? 'Problemi guidati' : 'Casi clinici') + ', negli ultimi giorni']].filter(([t]) => F.corsi.some(c => !D[c] || D[c].quanti[t]));
    el.innerHTML = (piano ? (F.cominciato ? '' : '<div class="mo-riga"><span>Comincio</span><div class="ag-gettoni">' + inizi.map(([n, t]) => '<button type="button" class="ag-gettone" data-mo="da" data-d="' + A.chiave(n) + '" aria-pressed="' + (n === da) + '">' + t + '</button>').join('') + '<label class="ag-gettone' + (da > g + 1 ? ' su' : '') + '">' + (da > g + 1 ? dataCorta(da) : 'un altro giorno') + '<input type="date" data-mo="da" min="' + A.chiave(g) + '"' + (F.data ? ' max="' + A.chiave(A.numero(F.data) - 1) + '"' : '') + ' value="' + (da > g + 1 ? F.p.da : '') + '" aria-label="Comincio un altro giorno"></label></div></div>') +
      '<div class="mo-giorni"><p>In quali giorni studi?</p>' + interruttori(F.riposo, 'data-mo="mo-riposo"') + '</div>' +
      '<details' + (aperti[0] ? ' open' : '') + '><summary>Che cosa mettere nel piano</summary><div class="ag-gettoni">' + tipi.map(([t, n]) => '<button type="button" class="ag-gettone" data-mo="tipo" data-t="' + t + '" aria-pressed="' + !!F.p.tipi[t] + '">' + n + '</button>').join('') + '</div>' +
      F.corsi.filter(c => D[c]).map(c => '<h4>' + esc(corto(c)) + ': capitoli</h4><div class="capitoli">' + D[c].parti.map(p => '<div><p>' + esc(p.t) + '</p>' + p.capitoli.map(k => '<label><input type="checkbox" data-mo="cap" data-s="' + c + '" value="' + k.id + '"' + ((F.p.fuori[c] || []).indexOf(k.id) < 0 ? ' checked' : '') + '><span><code>' + k.cod + '</code> ' + esc(k.t) + '</span></label>').join('') + '</div>').join('') + '</div>').join('') +
      '<label class="ag-campo breve"><span>Ultimi giorni di solo ripasso</span><select data-mo="finale"><option value="">automatico' + (F.stime && F.stime.tutto ? ' (' + F.stime.tutto.Fauto + ')' : '') + '</option>' + [0, 1, 2, 3, 4, 5, 6, 7, 10, 14].map(n => '<option value="' + n + '"' + (F.p.finale === n ? ' selected' : '') + '>' + (n ? pl(n, 'giorno', 'giorni') : 'nessuno') + '</option>').join('') + '</select></label>' + (F.es ? '' : '<button type="button" class="testuale" data-mo="senza-piano">Non mi serve un piano: solo il calendario</button>') + '</details>' : '') +
      '<details' + (aperti[piano ? 1 : 0] ? ' open' : '') + '><summary>Nome, CFU, aula, iscrizioni e altri appelli</summary><div class="mo-campi"><label class="ag-campo largo"><span>Nome dell\'esame</span><input type="text" data-mo="nome" value="' + esc(F.nomeSuo ? F.nome : nomeDi(F.corsi) || F.cerca) + '" maxlength="60" autocomplete="off"></label><label class="ag-campo"><span>CFU</span><input type="text" inputmode="decimal" data-mo="cfu" value="' + (F.cfu ? cfuTesto(F.cfu) : '') + '" maxlength="4" placeholder="es. 9"></label><label class="ag-campo"><span>Ora e aula</span><input type="text" data-mo="nota" value="' + esc(F.nota) + '" maxlength="60" placeholder="9:00, aula 3"></label><label class="ag-campo"><span>Iscrizioni entro il</span><input type="date" data-mo="iscr" value="' + F.iscr + '"></label>' +
      '<div class="ag-campo largo"><span>Altri appelli, se questo salta</span><div class="mo-altre">' + F.altre.map((d, i) => '<button type="button" class="ag-gettone" data-mo="via-altra" data-i="' + i + '" aria-pressed="true" aria-label="Togli l\'appello del ' + dataCorta(A.numero(d)) + '">' + dataCorta(A.numero(d)) + IC.chiudi + '</button>').join('') + '<label class="ag-gettone piu">' + IC.piu + 'data<input type="date" data-mo="altra" min="' + A.chiave(g) + '" aria-label="Aggiungi un appello"></label></div></div></div></details>';
  }
  // il materiale tuo: che cosa, da dove a dove, quanto vale ogni pezzo, fin dove sei arrivato
  const mieBuone = () => F.mio.filter(m => m.a > 0 && m.a >= m.da);
  function disegnaMio(el) {
    const aperto = $('details', el) ? $('details', el).open : F.mio.length > 0, opz = u => Object.keys(A.UNITA).map(x => '<option value="' + x + '"' + (x === u ? ' selected' : '') + '>' + x + '</option>').join('');
    el.innerHTML = '<details' + (aperto ? ' open' : '') + '><summary>Il tuo materiale: libri, dispense, lezioni</summary><p class="mo-nota">Lo divido nei giorni di studio insieme al resto, e finisce prima degli ultimi giorni di ripasso. Ogni giorno lo spunti quando l\'hai fatto.</p>' +
      F.mio.map((m, i) => { const U = A.UNITA[m.u]; return '<div class="mo-mio"><label class="ag-campo largo"><span>Che cosa</span><input type="text" data-mo="mio-t" data-i="' + i + '" value="' + esc(m.t) + '" maxlength="50" placeholder="Libro di testo, dispense del professore…" autocomplete="off"></label>' +
        '<label class="ag-campo"><span>Si conta in</span><select data-mo="mio-u" data-i="' + i + '">' + opz(m.u) + '</select></label><label class="ag-campo"><span>Dalla</span><input type="text" inputmode="numeric" data-mo="mio-da" data-i="' + i + '" value="' + (m.da || '') + '" maxlength="5" placeholder="1"></label><label class="ag-campo"><span>Alla</span><input type="text" inputmode="numeric" data-mo="mio-a" data-i="' + i + '" value="' + (m.a || '') + '" maxlength="5" placeholder="es. 420"></label>' +
        '<label class="ag-campo"><span>Minuti per ' + U[1] + '</span><input type="text" inputmode="decimal" data-mo="mio-min" data-i="' + i + '" value="' + dec(m.min) + '" maxlength="5"></label><label class="ag-campo"><span>Fatto fino alla</span><input type="text" inputmode="numeric" data-mo="mio-f" data-i="' + i + '" value="' + (m.f >= m.da ? m.f : '') + '" maxlength="5" placeholder="niente"></label>' +
        '<button type="button" class="testuale ko" data-mo="mio-via" data-i="' + i + '">Togli</button></div>'; }).join('') +
      (F.mio.length < 8 ? '<div class="mo-mio-az"><button type="button" class="testuale" data-mo="mio-piu">' + IC.piu + (F.mio.length ? 'Aggiungi altro materiale' : 'Aggiungi un libro, dispense o lezioni') + '</button>' +
        '<button type="button" class="testuale" data-mo="pdf"' + (F.pdfInCorso ? ' disabled' : '') + '>' + IC.pdf + 'Prendi le pagine da un PDF</button><input type="file" data-mo="pdf-file" accept="application/pdf,.pdf" multiple hidden></div>' : '') +
      '<p class="mo-nota mo-pdf" role="status">' + esc(F.pdfTesto || (F.mio.length < 8 ? NOTA_PDF : '')) + '</p></details>';
  }
  /* --- dal PDF al materiale: si contano le pagine qui (assets/pdf-pagine.js), il file non va da nessuna parte --- */
  const NOTA_PDF = 'Del PDF conto solo le pagine, qui sul dispositivo: il file non viene caricato da nessuna parte.';
  // «Harrison_principi-di-medicina (1).pdf» diventa «Harrison principi di medicina»
  function nomeDaFile(n) {
    let t = n.replace(/\.pdf$/i, '').replace(/\s*\(\d+\)$/, '');
    if (!/\s/.test(t)) t = t.replace(/[_.\-]+/g, ' '); else t = t.replace(/_+/g, ' ');
    t = t.replace(/\s+/g, ' ').trim(); if (t === t.toLowerCase()) t = t.charAt(0).toUpperCase() + t.slice(1);
    if (t.length > 50) t = t.slice(0, 49).replace(/\s+\S*$/, '') + '…';
    return t || 'Il tuo PDF';
  }
  function statoPdf(testo) { F.pdfTesto = testo; const p = $('.mo-pdf', F.form); if (p) p.textContent = testo; }
  async function leggiPdf(el) {
    const scelti = [...el.files], chi = F; el.value = ''; if (!scelti.length || !window.CortexPdf) return;
    const posto = 8 - F.mio.length, presi = scelti.slice(0, posto), esiti = []; let primoVuoto = -1, aggiunti = 0;
    F.pdfInCorso = true; const b = $('[data-mo="pdf"]', F.form); if (b) b.disabled = true;
    statoPdf('Conto le pagine di ' + (presi.length > 1 ? presi.length + ' PDF' : '«' + presi[0].name + '»') + '…');
    for (const f of presi) {
      let r = null, errore = '';
      try { r = await CortexPdf.pagine(f); } catch (e) { errore = e.message; }
      if (F !== chi) return;                                                       // il modulo e' stato chiuso nel frattempo
      if (errore === 'nonpdf') { esiti.push('«' + f.name + '» non sembra un PDF'); continue; }
      const t = nomeDaFile(f.name), u = r && r.orizzontale ? 'slide' : 'pagine', U = A.UNITA[u];
      F.mio.push({ id: A.idNuovo(), t, u, da: 1, a: r ? r.pagine : 0, f: 0, min: U[0] });
      if (r) { esiti.push('«' + t + '», ' + pl(r.pagine, U[1], U[2])); aggiunti++; }
      else { esiti.push('di «' + t + '» non riesco a contare le pagine: scrivi tu fin dove arriva'); if (primoVuoto < 0) primoVuoto = F.mio.length - 1; }
    }
    if (scelti.length > posto) esiti.push(pl(scelti.length - posto, 'PDF', 'PDF') + ' non ' + (scelti.length - posto === 1 ? 'è entrato' : 'sono entrati') + ': al massimo 8 materiali per esame');
    F.pdfInCorso = false; F.pdfTesto = ''; ridisegna('mio'); ridisegna('piede');
    const testo = (aggiunti ? (aggiunti === 1 ? 'Aggiunto ' : 'Aggiunti ') : '') + esiti.join('; ') + '.';
    const dove = primoVuoto >= 0 ? $('input[data-mo="mio-a"][data-i="' + primoVuoto + '"]', F.form) : $('[data-mo="pdf"]', F.form) || $('[data-mo="mio-t"]', F.form);
    if (dove) dove.focus({ preventScroll: primoVuoto < 0 });
    setTimeout(() => { if (F === chi) statoPdf(testo.charAt(0).toUpperCase() + testo.slice(1)); }, 80);   // dopo il ridisegno, cosi' chi usa un lettore di schermo lo sente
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
    const mio = mieBuone().map(m => ({ id: m.id, t: m.t.trim() || 'Il tuo materiale', u: m.u, da: m.da, a: m.a, f: Math.min(m.a, Math.max(m.da - 1, m.f)), min: m.min }));
    if (!piano && mio.length) piano = { da: F.p.da, misura: 'tutto', q: 1, tipi: { q: 0, f: 0, o: 0, g: 0, c: 0 }, fuori: {} };        // solo il materiale tuo
    const nuovo = !F.es, dati = { id: F.id, nome, corsi: F.corsi, data: F.data, altre: F.altre, cfu: F.cfu, nota: F.nota, iscr: F.iscr, iscritto: F.iscritto, t, piano, mio }, riposo = F.riposo;
    A.cambia(s => { const i = s.esami.findIndex(e => e.id === dati.id); if (i >= 0) s.esami[i] = dati; else s.esami.push(dati); if (s.riposo.slice().sort().join() !== riposo.slice().sort().join()) { s.riposo = riposo; s.riposoT = t; } });
    pulisciIndirizzo(); chiudiFoglio(); F = null; messaggio(nuovo ? (piano ? 'Piano pronto: si comincia' : nome + ' è in calendario') : 'Salvato'); if (nuovo) mostra('calendario', true);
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
      else if (k === 'con-piano') { F.senza = false; if (['q', 'f', 'o', 'g'].every(x => !F.p.tipi[x])) F.p.tipi = { q: 1, f: 1, o: 1, g: 1, c: 1 }; calcolaStime(); ridisegna('piede'); }
      else if (k === 'via-altra') { F.altre.splice(+el.dataset.i, 1); ridisegna('altro'); }
      else if (k === 'mio-piu') { F.mio.push({ id: A.idNuovo(), t: '', u: 'pagine', da: 1, a: 0, f: 0, min: A.UNITA.pagine[0] }); ridisegna('mio'); ridisegna('piede'); const i = $$('input[data-mo="mio-t"]', F.form).pop(); if (i) i.focus(); }
      else if (k === 'mio-via') { F.mio.splice(+el.dataset.i, 1); F.pdfTesto = ''; ridisegna('mio'); ridisegna('piede'); }
      else if (k === 'pdf') { const i = $('input[data-mo="pdf-file"]', F.form); if (i) i.click(); }
      else if (k === 'stime') calcolaStime(); else if (k === 'chiudi') chiudiFoglio(); else if (k === 'elimina') { const id = F.id; chiudiFoglio(); togliEsame(id); }
      return;
    }
    const v = el.value;
    if (tipo === 'input') {
      if (k === 'cerca') { F.cerca = v; $('.ag-gettoni.elenco', F.form).innerHTML = elencoCorsi(); if (!F.nomeSuo) { const n = $('input[data-mo="nome"]', F.form); if (n) n.value = nomeDi(F.corsi) || F.cerca; } ridisegna('piede'); }
      else if (k.indexOf('mio-') === 0 && k !== 'mio-u') { const m = F.mio[+el.dataset.i], n = Math.round(leggiNumero(v)); if (!m) return; if (k === 'mio-t') m.t = v; else if (k === 'mio-min') m.min = Math.max(.5, Math.min(240, leggiNumero(v) || A.UNITA[m.u][0])); else if (k === 'mio-f') m.f = n >= 0 ? n : m.da - 1; else { m[k.slice(4)] = n >= 0 ? n : 0; if (k === 'mio-da' && !(m.f >= m.da)) m.f = m.da - 1; } ridisegna('piede'); }
      else if (k === 'nome') { F.nome = v; F.nomeSuo = !!v.trim(); } else if (k === 'nota') F.nota = v; else if (k === 'cfu') F.cfu = Math.max(0, Math.min(60, leggiNumero(v) || 0));
    }
    if (tipo === 'change') {
      if (k === 'data') { F.data = v; if (v && A.numero(F.p.da) >= A.numero(v)) F.p.da = A.chiave(g); ridisegna('data'); ridisegna('piede'); calcolaStime(); }
      else if (k === 'da' && v) { F.p.da = v; calcolaStime(); } else if (k === 'iscr') { F.iscr = v; F.iscritto = 0; }
      else if (k === 'altra' && v) { if (v !== F.data && F.altre.indexOf(v) < 0) F.altre.push(v); F.altre.sort(); ridisegna('altro'); }
      else if (k === 'pdf-file') leggiPdf(el);
      else if (k === 'mio-u') { const m = F.mio[+el.dataset.i]; if (m) { if (m.min === A.UNITA[m.u][0]) m.min = A.UNITA[v][0]; m.u = v; ridisegna('mio'); } }
      else if (k === 'finale') { if (v === '') delete F.p.finale; else F.p.finale = +v; calcolaStime(); }
      else if (k === 'cap') { const s = el.dataset.s, f = F.p.fuori[s] = (F.p.fuori[s] || []).filter(x => x !== v); if (!el.checked) f.push(v); if (!f.length) delete F.p.fuori[s]; calcolaStime(); }
    }
  }

  // il modulo in una finestra, dalle altre viste
  function foglio(es, opz) {
    let d = $('#ag-foglio'); if (!d) { d = document.createElement('dialog'); d.id = 'ag-foglio'; d.className = 'foglio'; document.body.append(d); d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => { d.innerHTML = ''; if ($('#og-inizio')) $('#v-calendario').innerHTML = ''; disegna(); }); ascolta(d); }
    d.innerHTML = '<header><h2>' + (es ? esc(es.nome) : 'Il prossimo <em>esame</em>') + '</h2><button type="button" class="foglio-x" aria-label="Chiudi">' + IC.chiudi + '</button></header><form class="modulo" novalidate></form>';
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
    mio: el => {
      const v = SIT.esami[+el.dataset.e].compiti[+el.dataset.i]; if (!v || v.c.k !== 'm') return; const id = v.es.id, c = v.c, su = !c.ok;
      A.cambia(s => { const x = s.oggi && s.oggi.e[id], z = x && x.c.find(y => y.k === 'm' && y.id === c.id), e = s.esami.find(y => y.id === id), m = e && e.mio.find(y => y.id === c.id); if (!z) return;
        z.ok = su ? 1 : 0; if (m) { m.f = su ? Math.max(m.f, z.a) : Math.min(m.f, z.da - 1); e.t = Date.now(); } });
      A.aggiorna(); if (su) messaggio(c.t[0] + ': segnato come fatto');
    },
    'sett-visto': el => A.cambia(s => { const x = s.sett[el.dataset.k]; if (x) x.visto = 1; }),
    debole: el => { const x = DEB[+el.dataset.i]; if (x) A.avviaVoci(x.slug, x.voci.map(v => v.id), x.t); },
    avanti: async el => { el.disabled = true; const piani = A.conPiano(S); for (const e of piani) { const c = await A.portaAvanti(e.id).catch(() => null); if (c) { A.avvia(A.situazione().prossimo); return; } } el.disabled = false; messaggio('Non c\'è altro da anticipare: hai già visto tutto il programma.'); },
    riprova: () => carica(), nuovo: () => foglio(null), modifica: el => foglio(trova(el.dataset.id), { piano: !!el.dataset.piano }),
    visto: () => A.cambia(s => { if (s.oggi && s.oggi.av) s.oggi.av.visto = 1; }),
    giorno: el => {
      const n = +el.dataset.g, casella = el.classList.contains('gg'), e = esameDel(n); if (Date.now() - trattoOra < 350) return;                // il clic che segue un trascinamento non conta
      if (casella && dito && BO.n !== n) { apriBolla(n, 'dito'); return; }                        // con il dito il primo tocco apre il giorno, il secondo lo cambia
      if (n < A.oggi()) return; if (e) { chiudiBolla(); if (!dito) foglio(e); return; }
      const ora = statoDi(S, n), v = el.dataset.su ? +el.dataset.su : dopoDi(ora); if (v === ora) return;
      if (GI) GI.fuoco = n; salvaGiorni(s => metti(s, n, v), dataLunga(n) + ' ' + NOME_STATO[v][0], n, v > ora);
    },
    riposo: el => {
      const n = +el.dataset.g, su = S.riposo.indexOf(n) >= 0; if (!su && S.riposo.length > 5) { messaggio(UNO_ACCESO); el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); return; }
      const gr = $('#cal-griglia'); if (gr) { gr.classList.add('cascata'); clearTimeout(gr._t); gr._t = setTimeout(() => gr.classList.remove('cascata'), 900); }
      // l'interruttore vale per tutta la colonna: le eccezioni di quel giorno si tolgono, e se si torna indietro si ritrovano
      const g = A.oggi(), suoi = Object.keys(S.speciali).filter(k => A.numero(k) >= g && A.settimana(A.numero(k)) === n), torna = su && ECC[n] || {}; if (!su) ECC[n] = Object.fromEntries(suoi.map(k => [k, S.speciali[k]]));
      salvaGiorni(s => { suoi.forEach(k => { delete s.speciali[k]; }); s.riposo = su ? s.riposo.filter(x => x !== n) : s.riposo.concat(n); Object.assign(s.speciali, torna); }, (n ? 'Ogni ' : 'La ') + GIORNI[n] + (su ? ' si studia' : ' si riposa'), g, su);
    },
    'tutti-giorni': () => { tuttoAperto = true; disegna(); const b = $('#cal-griglia .gg[data-g="' + (GI.lun + 56) + '"]'); if (b) b.focus({ preventScroll: true }); },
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
    'togli-bonus': el => A.cambia(s => { s.laurea.bonus.splice(+el.dataset.i, 1); s.laurea.t = Date.now(); }), 'piu-bonus': () => { A.cambia(s => { s.laurea.bonus.push({ n: 'Bonus', p: 0 }); s.laurea.t = Date.now(); }); }
  };
  function laurea(fn) { A.cambia(s => { fn(s.laurea); s.laurea.t = Date.now(); }); }
  const CAMBIA = {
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
  let tR = 0, largo = innerWidth; window.addEventListener('resize', () => { clearTimeout(tR); tR = setTimeout(() => { if (innerWidth === largo) return; largo = innerWidth; chiudiBolla(); if (vista === 'libretto') percorso(); }, 150); });
  // il percorso dei voti si legge passandoci sopra, o toccando un punto
  let letta = null; pagina.addEventListener('pointerover', e => { const g = e.target.closest('.pe-voto'), i = g ? +g.dataset.i : null; if (i === letta) return; letta = i; $$('.pe-voto.qui').forEach(x => x.classList.remove('qui')); if (g) g.classList.add('qui'); racconta(i); });
  document.addEventListener('DOMContentLoaded', () => { premia(); if (vista === 'calendario' && SIT) disegna(); });      // profilo.js arriva dopo: solo adesso si sanno i giorni di fila
  ricava(); if (!A.conPiano(S).length || SIT.pronto) mostra(vista); else scheda();
  carica().then(invito);
})();
