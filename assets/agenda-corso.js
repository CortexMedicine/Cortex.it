/* Cortex: l'Agenda dentro i corsi. Lo carica profilo.js, insieme ad agenda-motore.js, quando c'e' un piano di ripasso.
   - A fine sessione mostra a che punto e' il piano di oggi e fa partire il compito dopo, anche se e' di un altro corso.
   - Se la sessione e' partita dall'Agenda (window.__cortexAgenda, lo scrive il ponte della pagina del corso), chi esce dalla sessione torna li'.
   Se questo file non si carica il corso funziona come sempre: i risultati si salvano e il piano li conta alla prossima apertura dell'Agenda. */
(function () {
  'use strict';
  const A = window.CortexAgenda, sess = document.getElementById('sess');
  if (!A || !sess || window.__cortexAgendaCorso) return;
  window.__cortexAgendaCorso = true;
  const AGENDA = A.RADICE + 'agenda.html', SLUG = (location.pathname.match(/\/corsi\/([^\/]+)\//) || [])[1] || '';
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let dallAgenda = !!window.__cortexAgenda, chiusoQui = false;

  const st = document.createElement('style');
  st.textContent = `
.ag-fine{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:6px 18px;margin:2px 0;padding:16px 18px;border-radius:22px;overflow:hidden;isolation:isolate;font-family:var(--f-body,system-ui,sans-serif);
  background:radial-gradient(420px 200px at 0 0,rgba(61,245,166,.13),transparent 70%),radial-gradient(420px 220px at 100% 100%,rgba(255,77,157,.12),transparent 70%),var(--vetro,rgba(255,255,255,.04));border:1px solid var(--bordo-2,rgba(255,255,255,.15))}
.ag-fine .ag-mini{width:88px;height:88px;display:block;overflow:visible;filter:drop-shadow(0 8px 22px rgba(91,140,255,.35))}
.ag-fine h3{margin:0;font:700 1.12rem/1.25 var(--f-display,"Syne",system-ui,sans-serif);letter-spacing:-.01em;color:var(--ink,#EEF3FF)}
.ag-fine p{margin:4px 0 0;color:var(--ink-2,#B4BED3);font-size:.92rem;line-height:1.45}
.ag-fine p b{color:var(--ink,#EEF3FF);font-weight:600}
.ag-az{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;margin-top:10px}
.ag-az a.ag-torna{color:var(--ink-2,#B4BED3);font-weight:600;font-size:.92rem;text-underline-offset:4px;padding:8px 0}
.ag-az a.ag-torna:hover{color:var(--ink,#EEF3FF)}
.ag-az a.btn{text-decoration:none}
.ag-fine.chiuso .ag-mini{animation:ag-festa .9s cubic-bezier(.34,1.56,.64,1)}
@keyframes ag-festa{0%{transform:scale(.6) rotate(-12deg)}60%{transform:scale(1.1) rotate(4deg)}}
.ag-nota{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin:0 0 18px;padding:12px 16px;border-radius:16px;border:1px solid var(--bordo-2,rgba(255,255,255,.15));background:var(--vetro,rgba(255,255,255,.04));color:var(--ink-2,#B4BED3);font-size:.94rem}
.ag-nota b{color:var(--ink,#EEF3FF)}
.ag-nota a{margin-left:auto;color:var(--ink,#EEF3FF);font-weight:600;text-underline-offset:4px}
@media (max-width:480px){.ag-fine{padding:14px;gap:4px 14px}.ag-fine .ag-mini{width:72px;height:72px}.ag-az .btn{width:100%}.ag-az a.ag-torna{margin:0 auto}.ag-nota a{margin-left:0}}
@media (prefers-reduced-motion:reduce){.ag-fine.chiuso .ag-mini{animation:none}}`;
  document.head.appendChild(st);

  /* ---------- tornare all'Agenda ---------- */
  function torna() { dallAgenda = false; location.replace(AGENDA); }
  // la pagina del corso lo chiede ogni volta che si esce da una sessione, prima di ricaricarsi
  window.__cortexRitorno = function () {
    if (!dallAgenda) return false;
    try { if (sessionStorage.getItem('cortex-riparti')) return false; } catch (e) {}          // «Ripeti gli errori», «Rifai la sessione»: si resta qui
    torna(); return true;
  };
  // chi sceglie una scheda del corso vuole restare nel corso
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-view]')) { dallAgenda = false; window.__cortexAgenda = undefined; } }, true);

  /* ---------- fine sessione ---------- */
  const quanti = n => n === 1 ? '1 esercizio' : n + ' esercizi';
  function poi(v) {
    const dove = v.c.s === SLUG ? '' : ' di ' + A.CORSI[v.c.s].t.split(/,| e /)[0];
    return '<b>' + esc(A.etichetta(v.c)) + '</b>' + dove + (v.c.k === 's' ? '' : ', ' + quanti(A.blocco(v).length));
  }
  function diFila() { try { const n = window.CortexProfilo.riassunto().serie; return n > 1 ? n + ' giorni di fila. ' : ''; } catch (e) { return ''; } }
  function avanti() { const v = A.situazione().prossimo; if (v) A.avvia(v); else torna(); }

  function disegna() {
    const scheda = sess.querySelector('.qcard'), testa = scheda && scheda.querySelector('.result-head');
    if (!testa || scheda.querySelector('.ag-fine')) return;
    // la risposta appena data si salverebbe tra un attimo: si salva subito, cosi' il conto e' giusto
    try { if (window.__cortexSalva) window.__cortexSalva(); } catch (e) {}
    const sit = A.aggiorna();
    if (sit.appenaChiuso) chiusoQui = true;
    if (!sit.pronto || !sit.esami.length || !dallAgenda && (!sit.n || sit.chiuso && !chiusoQui)) return;
    if (sit.chiuso) { try { window.CortexProfilo.premiaPiano(); } catch (e) {} }
    const manca = sit.n - sit.f, v = sit.prossimo, el = document.createElement('section');
    el.className = 'ag-fine' + (sit.appenaChiuso ? ' chiuso' : ''); el.setAttribute('aria-label', 'Il piano di oggi');
    const titolo = sit.chiuso || !sit.n ? 'Per oggi hai finito' : manca === 1 ? 'Ne resta uno' : 'Ne restano ' + manca;
    const testo = sit.chiuso || !sit.n ? (sit.n > 1 ? 'Fatti tutti e ' + sit.n + '. ' : '') + diFila() + (v ? 'Se vuoi, continua a portarti avanti.' : 'A domani.')
      : 'Circa ' + A.aParole(sit.w - sit.wf) + ' per chiudere il piano di oggi.' + (v ? ' Poi: ' + poi(v) + '.' : '');
    el.innerHTML = A.miniCellula(sit) + '<div><h3>' + titolo + '</h3><p>' + testo + '</p></div><div class="ag-az">' +
      (v ? '<button type="button" class="btn primary" data-ag="avanti">' + (sit.chiuso ? 'Continua' : 'Avanti con il piano') + '</button><a class="ag-torna" href="' + esc(AGENDA) + '">' + (dallAgenda ? 'Torna all\'Agenda' : 'Apri l\'Agenda') + '</a>'
        : '<a class="btn primary" href="' + esc(AGENDA) + '">' + (dallAgenda ? 'Torna all\'Agenda' : 'Apri l\'Agenda') + '</a>') + '</div>';
    el.addEventListener('click', e => { if (e.target.closest('[data-ag="avanti"]')) avanti(); });
    (scheda.querySelector('.cxp-fine') || testa).after(el);
    if (dallAgenda) { const occhiello = scheda.querySelector('.eyebrow'); if (occhiello && /^Ripasso concluso/.test(occhiello.textContent)) occhiello.textContent = 'Compito concluso'; pulsanti(scheda, v && !sit.chiuso); }
  }
  // i pulsanti in fondo: dall'Agenda si torna all'Agenda, e il ripasso lo decide il piano
  function pulsanti(scheda, conAvanti) {
    const riga = Array.from(scheda.querySelectorAll('.actions')).pop(); if (!riga) return;
    riga.querySelectorAll('button').forEach(b => {
      const t = b.textContent.trim();
      if (/^Ripassa ancora/.test(t)) b.remove();
      else if (/^Torna a/.test(t)) b.textContent = 'Torna all\'Agenda';
    });
    if (conAvanti && scheda.querySelector('.review-list')) {
      riga.querySelectorAll('.btn.primary').forEach(b => b.classList.remove('primary'));
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn primary'; b.textContent = 'Avanti con il piano'; b.addEventListener('click', avanti); riga.prepend(b);
    }
  }
  new MutationObserver(disegna).observe(sess, { childList: true });

  /* ---------- la simulazione chiesta dal piano ---------- */
  const esame = document.getElementById('v-esame');
  function nota() {
    if (!dallAgenda || !esame || esame.hidden || esame.querySelector('.ag-nota')) return;
    const sim = A.situazione().esami.some(e => e.compiti.some(v => v.c.k === 's' && v.c.s === SLUG && v.restano.length)); if (!sim) return;
    const p = document.createElement('p'); p.className = 'ag-nota';
    p.innerHTML = '<span><b>È nel piano di oggi.</b> Appena la consegni, il compito è fatto.</span><a href="' + esc(AGENDA) + '">Torna all\'Agenda</a>';
    esame.prepend(p);
  }
  if (esame) new MutationObserver(nota).observe(esame, { childList: true, attributes: true, attributeFilter: ['hidden'] });

  // il piano di oggi si decide alla prima apertura del giorno, anche se e' quella di un corso: cosi' conta da subito
  A.prepara().then(() => { disegna(); nota(); }).catch(() => {});
})();
