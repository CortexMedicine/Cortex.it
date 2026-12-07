/* Cortex · torre.js
   «La torre della sessione»: si scelgono da uno a tre corsi e si sale, un piano per ogni risposta giusta. A ogni piano tre porte,
   cioe' tre capitoli; ogni cinque piani un caso clinico. Tre appelli: finiti quelli, la sessione e' finita.
   Gli aiuti si guadagnano salendo: il bigino toglie due risposte sbagliate, il cambio sostituisce la domanda. */
(function () {
  'use strict';
  const G = window.CortexGiochi; if (!G) return;
  const CHIAVE = 'cortex-torre-v1', MAX_CORSI = 3, OGNI_CASO = 5, SERIE_BIGINO = 4, PIENO = 3;
  const ROMANI = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  const nomeAnno = a => (a === 0 ? 'Semestre Filtro' : (ROMANI[a - 1] || a) + ' anno');
  const leggi = () => { const s = G.leggi(CHIAVE, {}); s.record = +s.record || 0; G.diOggi(s); return s; };
  const PORTA = oro => `<svg viewBox="0 0 60 84" aria-hidden="true"><path d="M6 82V30C6 15 16 4 30 4s24 11 24 26v52z" fill="var(--anta)" stroke="var(--telaio)" stroke-width="3" stroke-linejoin="round"/><path d="M19 34c0-7 5-12 11-12s11 5 11 12v8H19z" fill="var(--vetro-porta)" stroke="var(--telaio)" stroke-width="2"/><circle cx="43" cy="56" r="2.6" fill="var(--telaio)"/>${oro ? '<path d="M30 60l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.6-4.5 2.6 1-5-3.7-3.4 5-.6z" fill="var(--telaio)"/>' : ''}</svg>`;

  function monta(el) {
    el.innerHTML = '<div class="tr"><p class="tr-attesa">Apro la torre…</p></div>';
    const radice = el.firstChild;
    let st = null, dati = [], scelti = [], tutti = [], pianoDisegnato = -1;
    const cambiaSalvato = f => { const s = leggi(), di = G.diOggi(s); f(s, di); G.scrivi(CHIAVE, s); };
    const $ = q => radice.querySelector(q);

    /* ---------- la scelta degli esami ---------- */
    function scelta(errore) {
      st = null; dati = [];
      const s = leggi(), studiati = {}; G.studiati().forEach(c => { studiati[c.slug] = 1; });
      const ci = x => tutti.some(c => c.slug === x);
      if (!scelti.length) { scelti = (Array.isArray(s.corsi) ? s.corsi : []).filter(ci).slice(0, MAX_CORSI); if (!scelti.length) scelti = G.studiati().slice(0, 2).map(c => c.slug); if (!scelti.length && tutti.length === 1) scelti = [tutti[0].slug]; }
      const anni = []; tutti.forEach(c => { if (anni.indexOf(c.anno) < 0) anni.push(c.anno); }); anni.sort((a, b) => a - b);
      const sospesa = s.partita && Array.isArray(s.partita.corsi) && s.partita.corsi.every(ci) && s.partita.vite > 0 ? s.partita : null;
      radice.innerHTML = `<div class="tr-scelta gi-pannello">
        <h2>Che esami hai in questa sessione?</h2>
        <p class="tr-sotto">Scegline da uno a tre: le porte della torre sono i loro capitoli.${s.record ? ' Il tuo record è il piano ' + s.record + '.' : ''}</p>
        ${errore ? `<p class="tr-errore" role="alert">${G.esc(errore)}</p>` : ''}
        ${sospesa ? `<p class="tr-sospesa">Hai una salita in sospeso al piano ${+sospesa.piano || 0}. <button type="button" class="gi-sec" data-fa="riprendi">Riprendila</button></p>` : ''}
        ${anni.map(a => `<div class="tr-anno"><h3>${nomeAnno(a)}</h3><div class="tr-corsi">${tutti.filter(c => c.anno === a).map(c => `<button type="button" class="tr-corso" data-slug="${G.esc(c.slug)}" aria-pressed="false" style="--tinta:${G.esc(c.colore || '#5B8CFF')}"><i aria-hidden="true">${G.esc(c.sigla || '')}</i><span>${G.esc(c.titolo)}</span>${studiati[c.slug] ? '<em>ci hai studiato</em>' : ''}</button>`).join('')}</div></div>`).join('')}
        <div class="gi-azioni tr-via"><button type="button" class="btn-grad" data-fa="entra">Entra nella torre</button><button type="button" class="gi-sec" data-fa="giorno">Torre del giorno</button><span class="tr-quanti" aria-live="polite"></span></div>
        <p class="tr-nota">Ogni salita costa una vita; riprendere una salita in sospeso è gratis. Torre del giorno: stesse porte e stesse domande per chi sceglie gli stessi esami, e il primo tentativo di oggi è gratis.</p>
      </div>`;
      segnaScelti();
    }
    function segnaScelti() {
      radice.querySelectorAll('.tr-corso').forEach(b => { const su = scelti.indexOf(b.getAttribute('data-slug')) >= 0; b.setAttribute('aria-pressed', su ? 'true' : 'false'); b.disabled = !su && scelti.length >= MAX_CORSI; });
      const n = scelti.length, q = $('.tr-quanti');
      if (q) q.textContent = n === 0 ? 'Scegli almeno un esame.' : n === 1 ? 'Un esame scelto.' : n + ' esami scelti' + (n >= MAX_CORSI ? ': è il massimo.' : '.');
      radice.querySelectorAll('[data-fa="entra"],[data-fa="giorno"]').forEach(b => { b.disabled = !n; });
    }

    /* ---------- si entra ---------- */
    function leggiCorsi(slug) {
      const lista = tutti.filter(c => slug.indexOf(c.slug) >= 0);
      radice.innerHTML = '<p class="tr-attesa">Preparo la torre: leggo ' + (lista.length === 1 ? 'il corso' : 'i corsi') + '…</p>';
      return Promise.all(lista.map(c => G.leggiCorso(c).then(d => d, () => null))).then(ris => ris.filter(d => d && d.capitoli.length));
    }
    function entra(tipo) {
      if (!scelti.length) return;
      // ogni salita costa una vita; la prima torre del giorno di oggi e' gratis
      const gratis = tipo === 'giorno' && !leggi().di.gratisGiorno;
      if (!G.vita('torre', gratis)) { const indietro = st ? () => fine() : () => scelta(); if (st) st.fase = 'fine'; G.senzaVite(st ? $('.tr-stanza') : radice, indietro); return; }
      if (gratis) cambiaSalvato((s, di) => { di.gratisGiorno = 1; });
      leggiCorsi(scelti).then(letti => {
        if (!letti.length) { scelta('Non riesco a leggere i corsi scelti: controlla la connessione e riprova.'); return; }
        dati = letti; const slug = dati.map(d => d.slug).sort();
        const seme = tipo === 'giorno' ? G.semeDa('torre ' + G.oggi() + ' ' + slug.join('+')) : G.semeNuovo();
        st = { tipo: tipo === 'giorno' ? 'giorno' : 'libera', seme, rnd: G.casuale(seme), corsi: slug, piano: 0, vite: PIENO, bigini: 1, cambi: 1, serie: 0, meglio: 0, giuste: 0, sbagliate: 0, casi: 0, usate: {}, casiUsati: {}, errori: [], recordPrima: leggi().record };
        cambiaSalvato((s, di) => { s.corsi = slug; di.torri = (+di.torri || 0) + 1; });
        parti();
      });
    }
    function riprendi() {
      const p = leggi().partita; if (!p) return scelta();
      leggiCorsi(p.corsi).then(letti => {
        if (!letti.length) { scelta('Non riesco a leggere i corsi di quella salita: controlla la connessione e riprova.'); return; }
        dati = letti; const mappa = l => { const o = {}; (Array.isArray(l) ? l : []).forEach(k => { o[k] = 1; }); return o; };
        st = { tipo: p.tipo === 'giorno' ? 'giorno' : 'libera', seme: p.seme >>> 0, rnd: G.casuale(p.a >>> 0), corsi: dati.map(d => d.slug).sort(), piano: +p.piano || 0, vite: Math.max(1, Math.min(PIENO, +p.vite || 1)), bigini: Math.min(PIENO, +p.bigini || 0), cambi: Math.min(PIENO, +p.cambi || 0),
          serie: +p.serie || 0, meglio: +p.meglio || 0, giuste: +p.giuste || 0, sbagliate: +p.sbagliate || 0, casi: +p.casi || 0, usate: mappa(p.usate), casiUsati: mappa(p.casiUsati), errori: Array.isArray(p.errori) ? p.errori : [], recordPrima: +p.recordPrima || 0 };
        scelti = st.corsi.slice(); parti();
      });
    }
    function parti() {
      st.sbagliate0 = {}; dati.forEach(d => { st.sbagliate0[d.slug] = st.tipo === 'giorno' ? {} : G.progressiDi(d.chiave).sbagliate; });
      st.io = G.avatar('viso'); pianoDisegnato = -1;
      radice.innerHTML = `<div class="tr-gioco"><aside class="tr-torre" aria-hidden="true"><ol></ol></aside><div class="tr-destra"><div class="tr-hud"></div><div class="tr-stanza"></div></div></div>`;
      prossimo();
    }
    // la salita si ritrova ricaricando la pagina: si riparte dall'inizio del piano a cui si era
    function ricorda() {
      if (!st) return;
      cambiaSalvato((s, di) => {
        if (st.piano > s.record) s.record = st.piano;
        if (st.piano > (+di.piano || 0)) di.piano = st.piano;
        s.partita = st.vite > 0 ? { tipo: st.tipo, seme: st.seme, a: st.rnd.stato(), corsi: st.corsi, piano: st.piano, vite: st.vite, bigini: st.bigini, cambi: st.cambi, serie: st.serie, meglio: st.meglio, giuste: st.giuste, sbagliate: st.sbagliate, casi: st.casi,
          usate: Object.keys(st.usate).slice(-600), casiUsati: Object.keys(st.casiUsati), errori: st.errori.slice(-40), recordPrima: st.recordPrima } : null;
      });
    }

    /* ---------- disegno: torre, cruscotto, stanza ---------- */
    function torre() {
      const ol = $('.tr-torre ol'); if (!ol) return;
      const base = Math.max(0, st.piano - 1), righe = [];
      for (let p = base + 5; p >= base; p--) {
        const caso = p > 0 && p % OGNI_CASO === 0;
        righe.push(`<li class="${p === st.piano ? 'qui' : p < st.piano ? 'fatto' : 'sopra'}${caso ? ' caso' : ''}"><span class="tr-num">${p === 0 ? 'T' : p}</span><span class="tr-vano">${p === st.piano ? `<span class="tr-io">${st.io || ''}</span>` : caso ? '<span class="tr-segno">caso clinico</span>' : '<i></i><i></i><i></i>'}</span></li>`);
      }
      ol.innerHTML = righe.join('');
      if (pianoDisegnato >= 0 && st.piano > pianoDisegnato) { ol.classList.remove('sale'); void ol.offsetWidth; ol.classList.add('sale'); }
      pianoDisegnato = st.piano;
    }
    function hud() {
      const h = $('.tr-hud'); if (!h) return;
      const inDomanda = st.fase === 'domanda' || st.fase === 'caso-domanda', inCaso = st.fase === 'caso' || st.fase === 'caso-domanda', manca = OGNI_CASO - (st.piano % OGNI_CASO);
      let verso = '';
      if (st.fase !== 'fine') verso = (st.tipo === 'giorno' ? 'Torre del giorno · ' : '') + (inCaso ? (st.prova && !st.prova.caso ? 'Prova scritta in corso' : 'Caso clinico in corso') : 'Caso clinico al piano ' + (st.piano + manca));
      h.innerHTML = `<span class="tr-conto"><small>Piano</small><b>${st.piano}</b></span>
        <span class="tr-conto tr-appelli" role="img" aria-label="Appelli rimasti: ${st.vite} su ${PIENO}"><small>Appelli</small><span>${'<i class="su"></i>'.repeat(Math.max(0, st.vite))}${'<i></i>'.repeat(Math.max(0, PIENO - st.vite))}</span></span>
        <button type="button" class="gi-sec tr-aiuto" data-fa="bigino" ${inDomanda && !st.senzaAiuti && !st.biginoUsato && st.bigini > 0 ? '' : 'disabled'} title="Toglie due risposte sbagliate">Bigino <b>${st.bigini}</b><small>toglie 2 risposte</small></button>
        <button type="button" class="gi-sec tr-aiuto" data-fa="cambio" ${st.fase === 'domanda' && !st.senzaAiuti && st.cambi > 0 ? '' : 'disabled'} title="Cambia la domanda con un'altra dello stesso capitolo">Cambio domanda <b>${st.cambi}</b></button>
        <span class="tr-verso">${G.esc(verso)}</span>`;
    }
    const stanza = html => {
      const z = $('.tr-stanza'); if (z.__domanda && typeof z.__domanda.__via === 'function') z.__domanda.__via(); z.__domanda = null; z.innerHTML = html;
      // se chi gioca era sceso a leggere la spiegazione, la stanza nuova torna sotto gli occhi (cruscotto compreso)
      const r = $('.tr-destra').getBoundingClientRect(); if (r.top < 60 || r.top > innerHeight - 160) G.scorri($('.tr-destra'), 100);
      return z;
    };

    /* ---------- le porte ---------- */
    function prossimo() {
      if (st.vite <= 0) { fine(); if (window.CortexVite) window.CortexVite.fineParita('torre'); return; }      // la salita e' finita: annuncio di fine partita
      ricorda();
      st.senzaAiuti = false; st.biginoUsato = false;
      if ((st.piano + 1) % OGNI_CASO === 0) return caso();
      st.porte = nuovePorte(); st.fase = 'porte';
      stanza(`<div class="tr-porte-fuori"><h2 tabindex="-1">Piano ${st.piano + 1}: scegli una porta</h2><div class="tr-porte">${st.porte.map((p, i) => `<button type="button" class="tr-porta${p.oro ? ' oro' : ''}" data-porta="${i}">
          <span class="tr-anta">${PORTA(p.oro)}</span><span class="tr-targa"><small>${G.esc(p.dati.titolo)}</small><b>${G.esc(p.cap.t)}</b>${p.oro ? '<em class="tr-oro">Porta d\'oro: niente aiuti, in palio un cambio domanda</em>' : p.rivedere ? `<em>${p.rivedere === 1 ? 'Una domanda' : p.rivedere + ' domande'} da rivedere</em>` : ''}</span></button>`).join('')}</div></div>`);
      hud(); torre();
    }
    function nuovePorte() {
      const rnd = st.rnd, giro = G.mescola(dati, rnd), porte = [], presi = {};
      // una porta per corso finche' ce ne sono, poi si ricomincia il giro: capitoli sempre diversi
      for (let i = 0; porte.length < 3 && i < 12; i++) {
        const d = giro[i % giro.length], liberi = d.capitoli.filter(c => !presi[d.slug + '|' + c.id]);
        if (!liberi.length) continue;
        const c = liberi[Math.floor(rnd() * liberi.length)]; presi[d.slug + '|' + c.id] = 1;
        porte.push({ cap: c, dati: d, oro: false, rivedere: 0 });
      }
      if (st.piano >= 2 && porte.length > 1 && rnd() < .3) porte[Math.floor(rnd() * porte.length)].oro = true;
      porte.forEach(p => { const sb = st.sbagliate0[p.dati.slug] || {}; p.rivedere = p.cap.quiz.filter(q => sb[q.id] && !st.usate[q.id]).length; });
      return porte;
    }
    function domandaDi(p) {
      let libere = p.cap.quiz.filter(q => !st.usate[q.id]);
      if (!libere.length) { p.cap.quiz.forEach(q => { delete st.usate[q.id]; }); libere = p.cap.quiz.slice(); }
      const sb = st.sbagliate0[p.dati.slug] || {}, mie = libere.filter(q => sb[q.id]);
      const d = mie.length && Math.random() < .75 ? mie[Math.floor(Math.random() * mie.length)] : libere[Math.floor(st.rnd() * libere.length)];
      st.usate[d.id] = 1; return d;
    }
    const segnaErrore = (slug, corso, cap) => { if (!st.errori.some(e => e.slug === slug && e.cap === cap)) st.errori.push({ slug, corso, cap }); };
    function apriPorta(i) {
      const p = st.porte && st.porte[i]; if (!p || st.fase !== 'porte') return;
      st.porta = p; st.senzaAiuti = !!p.oro; chiedo();
    }
    function chiedo() {
      const p = st.porta, d = domandaDi(p);
      st.fase = 'domanda'; st.biginoUsato = false;
      const z = stanza('<div class="tr-domanda"></div>'), dove = z.firstChild; z.__domanda = dove; hud();
      G.chiedi(dove, d, { rnd: st.rnd, sopra: 'Per salire al piano ' + (st.piano + 1) + ' · ' + p.dati.titolo + ' · ' + p.cap.t + (p.oro ? ' · porta d\'oro' : ''), dopo: giusta => {
        let nota = '';
        if (giusta) {
          st.piano++; st.giuste++; st.serie++; if (st.serie > st.meglio) st.meglio = st.serie;
          if (p.oro) { if (st.cambi < PIENO) { st.cambi++; nota = 'Porta d\'oro: hai guadagnato un cambio domanda.'; } else nota = 'Porta d\'oro: di cambi ne hai già ' + PIENO + '.'; }
          if (st.serie % SERIE_BIGINO === 0 && st.bigini < PIENO) { st.bigini++; nota += (nota ? ' ' : '') + st.serie + ' risposte giuste di fila: hai guadagnato un bigino.'; }
          cambiaSalvato((s, di) => { di.giuste = (+di.giuste || 0) + 1; });
        } else { st.vite--; st.sbagliate++; st.serie = 0; segnaErrore(p.dati.slug, p.dati.titolo, p.cap.t); }
        st.fase = 'esito'; ricorda(); hud(); torre();
        if (giusta) G.alProfilo();
        return { voto: giusta ? 'Giusto: sali al piano ' + st.piano + '.' : st.vite > 0 ? 'Sbagliato: perdi un appello.' : 'Sbagliato: era l\'ultimo appello.', nota, avanti: giusta ? 'Avanti' : st.vite > 0 ? 'Riprova il piano' : 'Vedi com\'è andata' };
      } }).then(prossimo);
    }

    /* ---------- ogni cinque piani: il caso clinico ---------- */
    function caso() {
      const rnd = st.rnd; let lista = [];
      const raccogli = () => dati.forEach(d => d.casi.forEach((c, i) => { const k = d.slug + '#' + i; if (!st.casiUsati[k]) lista.push({ c, k }); }));
      raccogli(); if (!lista.length) { st.casiUsati = {}; raccogli(); }
      let prova;
      if (lista.length) { const x = lista[Math.floor(rnd() * lista.length)]; st.casiUsati[x.k] = 1; prova = { caso: true, t: x.c.t, intro: x.c.intro, corso: x.c.corso, slug: x.c.slug, passi: x.c.passi }; }
      else { const porte = nuovePorte(); prova = { caso: false, t: 'Prova scritta', intro: 'In questi corsi non ci sono casi clinici: al loro posto, ' + (porte.length === 1 ? 'una domanda' : porte.length + ' domande di fila') + '.', corso: '', slug: '', passi: porte.map(p => domandaDi(p)) }; }
      st.fase = 'caso'; st.prova = prova; st.passo = -1; st.erroriCaso = 0;
      stanza(`<div class="tr-caso"><p class="tr-occhiello">Per salire al piano ${st.piano + 1} · ${prova.caso ? 'caso clinico' : 'prova scritta'}${prova.corso ? ' · ' + G.esc(prova.corso) : ''}</p><h2 tabindex="-1">${G.esc(prova.t)}</h2><p class="tr-intro">${G.esc(prova.intro)}</p>
        <p class="tr-regola">${prova.passi.length === 1 ? 'Una domanda' : prova.passi.length + ' domande di fila'}. Al primo errore perdi un appello, gli altri errori non costano. Se non sbagli niente guadagni un appello.</p><div class="gi-azioni"><button type="button" class="btn-grad piccolo" data-fa="caso-via">Comincia</button></div></div>`);
      hud(); torre();
    }
    function passoCaso() {
      const prova = st.prova; st.passo++;
      const d = prova.passi[st.passo]; if (!d) return fineCaso();
      st.fase = 'caso-domanda'; st.biginoUsato = false; st.senzaAiuti = false;
      const z = stanza(`<details class="tr-caso-testo"${prova.caso ? ' open' : ''}><summary>${G.esc(prova.t)}</summary><p>${G.esc(prova.intro)}</p></details><div class="tr-domanda"></div>`), dove = z.lastChild; z.__domanda = dove; hud();
      G.chiedi(dove, d, { rnd: st.rnd, sopra: (prova.caso ? 'Caso clinico' : 'Prova scritta') + ' · domanda ' + (st.passo + 1) + ' di ' + prova.passi.length, info: d.info || '', dopo: giusta => {
        if (giusta) { st.giuste++; cambiaSalvato((s, di) => { di.giuste = (+di.giuste || 0) + 1; }); }
        else { st.sbagliate++; st.erroriCaso++; st.serie = 0; if (st.erroriCaso === 1) st.vite--; segnaErrore(prova.slug || d.slug || '', prova.corso || d.corso || '', prova.caso ? 'Caso clinico: ' + prova.t : d.cap || ''); }
        st.fase = 'esito'; ricorda(); hud();
        return { voto: giusta ? 'Giusto.' : st.erroriCaso > 1 ? 'Sbagliato.' : st.vite > 0 ? 'Sbagliato: perdi un appello.' : 'Sbagliato: era l\'ultimo appello.', avanti: st.vite <= 0 ? 'Vedi com\'è andata' : st.passo === prova.passi.length - 1 ? (prova.caso ? 'Chiudi il caso' : 'Chiudi la prova') : 'Avanti' };
      } }).then(() => { if (st.vite <= 0) { fine(); if (window.CortexVite) window.CortexVite.fineParita('torre'); } else passoCaso(); });
    }
    function fineCaso() {
      const prova = st.prova; st.piano++; st.casi++;
      let premio;
      if (st.erroriCaso) premio = (st.erroriCaso === 1 ? 'Un errore' : st.erroriCaso + ' errori') + ': niente premio, ma il piano è tuo.';
      else if (st.vite < PIENO) { st.vite++; premio = 'Nessun errore: hai guadagnato un appello.'; }
      else if (st.bigini < PIENO) { st.bigini++; premio = 'Nessun errore: di appelli ne hai già ' + PIENO + ', quindi prendi un bigino.'; }
      else premio = 'Nessun errore.';
      cambiaSalvato((s, di) => { di.casi = (+di.casi || 0) + 1; });
      st.fase = 'pausa'; ricorda();
      stanza(`<div class="tr-caso"><p class="tr-occhiello">${prova.caso ? 'Caso chiuso' : 'Prova finita'}</p><h2 tabindex="-1">Sei al piano ${st.piano}</h2><p class="tr-intro">${premio}</p><div class="gi-azioni"><button type="button" class="btn-grad piccolo" data-fa="avanti">Continua a salire</button></div></div>`);
      hud(); torre(); G.alProfilo();
    }

    /* ---------- la fine ---------- */
    function fine() {
      const prima = st.recordPrima;
      st.fase = 'fine'; ricorda();
      const perCorso = {}; st.errori.forEach(e => { const k = e.slug || e.corso; (perCorso[k] = perCorso[k] || { slug: e.slug, corso: e.corso, cap: [] }).cap.push(e.cap); });
      const ripasso = Object.keys(perCorso).map(k => perCorso[k]);
      stanza(`<div class="tr-fine"><p class="tr-occhiello">${st.tipo === 'giorno' ? 'Torre del giorno' : 'Sessione finita'}</p><h2 tabindex="-1">${st.piano === 0 ? 'Nessun piano superato' : 'Piano ' + st.piano + ' raggiunto'}</h2>
        <p class="tr-intro">${st.piano > prima ? 'È il tuo nuovo record.' : prima ? 'Il tuo record resta il piano ' + prima + '.' : 'Gli appelli sono finiti.'}</p>
        <dl class="tr-numeri"><div><dt>Risposte giuste</dt><dd>${st.giuste}</dd></div><div><dt>Giuste di fila</dt><dd>${st.meglio}</dd></div><div><dt>Casi clinici chiusi</dt><dd>${st.casi}</dd></div></dl>
        ${ripasso.length ? `<div class="tr-ripasso"><h3>Da ripassare</h3><ul>${ripasso.map(r => `<li>${r.slug ? `<a href="${G.esc(new URL('corsi/' + r.slug + '/index.html', G.BASE).href)}">${G.esc(r.corso)}</a>` : `<b>${G.esc(r.corso)}</b>`}<span>${r.cap.map(G.esc).join(' · ')}</span></li>`).join('')}</ul></div>` : ''}
        <div class="gi-azioni"><button type="button" class="btn-grad piccolo" data-fa="ancora">${st.tipo === 'giorno' ? 'Riprova la torre del giorno' : 'Risali con gli stessi esami'}</button><button type="button" class="gi-sec" data-fa="cambia">Cambia esami</button><button type="button" class="gi-sec" data-fa="dillo">Condividi</button></div></div>`);
      hud(); torre(); G.alProfilo();
    }

    /* ---------- comandi ---------- */
    radice.addEventListener('click', ev => {
      const c = ev.target.closest('.tr-corso');
      if (c) { const slug = c.getAttribute('data-slug'), i = scelti.indexOf(slug); if (i >= 0) scelti.splice(i, 1); else if (scelti.length < MAX_CORSI) scelti.push(slug); segnaScelti(); return; }
      const porta = ev.target.closest('[data-porta]'); if (porta) { apriPorta(+porta.getAttribute('data-porta')); return; }
      const b = ev.target.closest('[data-fa]'); if (!b || b.disabled) return;
      const che = b.getAttribute('data-fa');
      if (che === 'entra') entra('libera'); else if (che === 'giorno') entra('giorno'); else if (che === 'riprendi') riprendi();
      else if (che === 'caso-via') passoCaso(); else if (che === 'avanti') prossimo();
      else if (che === 'ancora') { const t = st.tipo; scelti = st.corsi.slice(); entra(t); }
      else if (che === 'cambia') scelta();
      else if (che === 'dillo') G.condividi((st.tipo === 'giorno' ? 'Torre del giorno su Cortex' : 'La torre della sessione su Cortex') + ': ho raggiunto il piano ' + st.piano + ' (' + dati.map(d => d.titolo).join(', ') + ').', new URL('torre.html', G.BASE).href, b);
      else if (che === 'bigino') { const dove = $('.tr-domanda'); if (dove && dove.__dimezza && dove.__dimezza()) { st.bigini--; st.biginoUsato = true; hud(); } }
      else if (che === 'cambio') { if (st.fase === 'domanda' && !st.senzaAiuti && st.cambi > 0) { st.cambi--; chiedo(); } }
    });
    document.addEventListener('keydown', ev => {
      if (!st || st.fase !== 'porte' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const n = '123'.indexOf(ev.key); if (n < 0 || !st.porte[n]) return;
      const t = ev.target, tag = t && t.tagName; if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      ev.preventDefault(); apriPorta(n);
    });

    G.conCatalogo().then(() => { tutti = G.corsi().slice().sort((a, b) => a.anno - b.anno || String(a.titolo).localeCompare(String(b.titolo), 'it')); if (!tutti.length) { radice.innerHTML = '<p class="tr-attesa">Non riesco a leggere l\'elenco dei corsi: ricarica la pagina.</p>'; return; } scelta(); });
    // per le prove
    el.__torre = { stato: () => (st ? { fase: st.fase, piano: st.piano, vite: st.vite, bigini: st.bigini, cambi: st.cambi, serie: st.serie, giuste: st.giuste, casi: st.casi, tipo: st.tipo, seme: st.seme, corsi: st.corsi, porte: (st.porte || []).map(p => ({ corso: p.dati.slug, cap: p.cap.id, oro: p.oro })), errori: st.errori.length, passo: st.passo, prova: st.prova ? { caso: st.prova.caso, passi: st.prova.passi.length } : null } : { fase: 'scelta', scelti: scelti.slice() }),
      metti: o => { Object.assign(st, o); hud(); torre(); }, prossimo, scegli: l => { scelti = l.slice(); segnaScelti(); } };
  }
  const avvia = () => document.querySelectorAll('[data-torre]').forEach(el => { if (!el.__torre) monta(el); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia); else avvia();
})();
