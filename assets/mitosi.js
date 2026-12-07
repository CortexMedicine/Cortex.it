/* Cortex · mitosi.js
   «Mitosi»: quattro per quattro, si spostano tutte le caselle in una direzione e due caselle uguali che si toccano si fondono in quella
   del livello dopo, da Atomo fino a Medico (e oltre). Una risposta giusta a una domanda dei corsi vale un «annulla la mossa».
   Le caselle nuove escono da una fila di numeri a caso ripetibile: la partita del giorno e' la stessa per tutti. */
(function () {
  'use strict';
  const G = window.CortexGiochi; if (!G) return;
  const CHIAVE = 'cortex-mitosi-v1', LATO = 4, MEDICO = 11;
  const T = '#EEF3FF', tratto = d => `<path d="${d}" fill="none" stroke="${T}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`, punto = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${T}"/>`, anello = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${T}" stroke-width="2.3"/>`;
  const orbita = g => `<ellipse cx="20" cy="20" rx="15" ry="6" fill="none" stroke="${T}" stroke-width="2" transform="rotate(${g} 20 20)"/>`;
  const persona = `${anello(20, 9, 4.2)}${tratto('M10 34c0-9 4-13 10-13s10 4 10 13')}`;
  // i livelli: nome, colore della casella, disegno (40 x 40)
  const LIV = [null,
    { n: 'Atomo', c: '#22335C', d: punto(20, 20, 3.2) + orbita(0) + orbita(60) + orbita(120) },
    { n: 'Molecola', c: '#274A7D', d: tratto('M12 26L20 13L28 26') + punto(20, 12, 5.6) + punto(11, 27, 4.4) + punto(29, 27, 4.4) },
    { n: 'Proteina', c: '#256394', d: tratto('M6 27c3-12 7-12 9-2s6 10 9-2 6-12 10-4') + punto(6, 27, 2.6) + punto(34, 19, 2.6) },
    { n: 'Organello', c: '#1F7C9C', d: `<rect x="4.5" y="11.5" width="31" height="17" rx="8.5" fill="none" stroke="${T}" stroke-width="2.3"/>` + tratto('M10 20l3.5-4 4 8 4-8 4 8 3.5-4') },
    { n: 'Cellula', c: '#17958F', d: anello(20, 20, 14) + punto(22, 21, 5) + punto(13, 15, 1.6) + punto(14, 27, 1.4) + punto(28, 12, 1.4) },
    { n: 'Tessuto', c: '#1FA874', d: [[6, 6], [21, 6], [6, 21], [21, 21]].map(a => `<rect x="${a[0]}" y="${a[1]}" width="13" height="13" rx="4" fill="none" stroke="${T}" stroke-width="2.2"/>${punto(a[0] + 6.5, a[1] + 6.5, 2)}`).join('') },
    { n: 'Organo', c: '#6FA64A', d: `<path d="M20 34S7 26 7 16.5A7 7 0 0 1 20 12.6 7 7 0 0 1 33 16.5C33 26 20 34 20 34z" fill="${T}"/>` },
    { n: 'Apparato', c: '#BF9E36', d: tratto('M20 5v13M20 15c-2 0-4 1-4 3M20 15c2 0 4 1 4 3') + tratto('M16 18c-5 0-9 5-9 12 0 4 4 5 9 2z') + tratto('M24 18c5 0 9 5 9 12 0 4-4 5-9 2z') },
    { n: 'Organismo', c: '#DB873A', d: anello(20, 8.5, 4) + tratto('M20 13v12M10 17h20M20 25l-7 10M20 25l7 10') },
    { n: 'Matricola', c: '#DD614C', d: persona + `<path d="M11 28.5c3-2 6-2 9 0 3-2 6-2 9 0v7c-3-2-6-2-9 0-3-2-6-2-9 0z" fill="#DD614C" stroke="${T}" stroke-width="2" stroke-linejoin="round"/>` + tratto('M20 28.5v7') },
    { n: 'Medico', c: '#D94C8A', d: persona + tratto('M15 23c0 6 3 8 5 8s5-2 5-8') + punto(25, 31, 2.4) + tratto('M12.5 28h5M15 25.5v5') },
    { n: 'Primario', c: '#A65BE0', d: persona + tratto('M15 23c0 6 3 8 5 8s5-2 5-8') + `<path d="M31 2.5l1.6 3.4 3.7.4-2.8 2.5.8 3.6L31 10.5l-3.3 1.9.8-3.6-2.8-2.5 3.7-.4z" fill="${T}"/>` },
    { n: 'Nobel', c: '#FFD86B', scuro: true, d: `<path d="M13 3h14l-4 12h-6z" fill="none" stroke="#15182B" stroke-width="2.3" stroke-linejoin="round"/><circle cx="20" cy="25" r="10" fill="none" stroke="#15182B" stroke-width="2.3"/><path d="M20 19.5l1.7 3.5 3.8.4-2.9 2.5.9 3.7-3.5-2-3.5 2 .9-3.7-2.9-2.5 3.8-.4z" fill="#15182B"/>` }
  ];
  const svg = liv => `<svg viewBox="0 0 40 40" aria-hidden="true">${LIV[Math.min(liv, LIV.length - 1)].d}</svg>`;
  const nome = liv => LIV[Math.min(liv, LIV.length - 1)].n;
  const leggi = () => { const s = G.leggi(CHIAVE, {}); s.record = +s.record || 0; s.massimo = +s.massimo || 0; G.diOggi(s); return s; };

  function monta(el) {
    el.innerHTML = `<div class="mt">
      <div class="mt-alto">
        <div class="mt-conti"><span class="mt-conto"><small>Punti</small><b data-mt="punti">0</b></span><span class="mt-conto"><small>Record</small><b data-mt="record">0</b></span><span class="mt-conto mt-tipo" data-mt="tipo"></span></div>
        <div class="mt-azioni"><button type="button" class="gi-sec" data-mt="annulla" disabled>Annulla la mossa</button><button type="button" class="gi-sec" data-mt="nuova">Nuova partita</button><button type="button" class="gi-sec" data-mt="giorno">Partita del giorno</button></div>
      </div>
      <div class="mt-campo" tabindex="0" role="application" aria-label="Campo di gioco, quattro per quattro. Usa le frecce della tastiera oppure scorri con il dito.">
        <div class="mt-griglia" aria-hidden="true">${'<i></i>'.repeat(LATO * LATO)}</div>
        <div class="mt-caselle"></div>
        <div class="mt-velo" hidden></div>
      </div>
      <p class="mt-stato" aria-live="polite"></p>
      <ol class="mt-scala" aria-label="I livelli, dal primo all'ultimo"></ol>
    </div>`;
    const $ = q => el.querySelector(q), dato = n => el.querySelector('[data-mt="' + n + '"]');
    const campo = $('.mt-campo'), strato = $('.mt-caselle'), velo = $('.mt-velo');
    let g = [], punti = 0, mosse = 0, rnd = null, seme = 0, tipo = 'libera', prima = null, finita = false, vinta = false, prossimoId = 1, occupato = false, massimo = 0;
    const elementi = {};                          // le caselle disegnate, per numero

    /* ---------- disegno ---------- */
    function posto(nodo, pos) { nodo.style.setProperty('--r', Math.floor(pos / LATO)); nodo.style.setProperty('--c', pos % LATO); }
    function vesti(nodo, liv) {
      const L = LIV[Math.min(liv, LIV.length - 1)];
      nodo.style.setProperty('--tinta', L.c); nodo.classList.toggle('scura', !!L.scuro);
      nodo.querySelector('.mt-dentro').innerHTML = svg(liv) + '<span>' + L.n + '</span>';
      nodo.setAttribute('data-liv', liv);
    }
    function crea(t, pos, come) {
      const n = document.createElement('div'); n.className = 'mt-casella' + (come ? ' ' + come : ''); n.innerHTML = '<div class="mt-dentro"></div>';
      posto(n, pos); vesti(n, t.liv); strato.appendChild(n); elementi[t.id] = n; return n;
    }
    function ridisegna() { strato.innerHTML = ''; for (const k in elementi) delete elementi[k]; g.forEach((t, pos) => { if (t) crea(t, pos); }); }
    function conti() {
      const s = leggi();
      dato('punti').textContent = G.fmt(punti); dato('record').textContent = G.fmt(Math.max(s.record, punti));
      dato('tipo').textContent = tipo === 'giorno' ? 'Partita del giorno' : '';
      dato('annulla').disabled = !prima || occupato;
      dato('giorno').hidden = tipo === 'giorno';
      const vista = Math.max(s.massimo, massimo);
      $('.mt-scala').innerHTML = LIV.slice(1, MEDICO + 1).map((L, i) => `<li class="${i + 1 <= vista ? 'presa' : ''}${i + 1 === massimo ? ' ora' : ''}" style="--tinta:${L.c}"><span class="mt-mini">${svg(i + 1)}</span><span>${L.n}</span></li>`).join('');
    }
    const dico = t => { $('.mt-stato').textContent = t; };

    /* ---------- salvataggio ---------- */
    function salva() {
      const s = leggi(), di = G.diOggi(s);
      s.partita = { tipo, seme, a: rnd.stato(), g: g.map(t => (t ? t.liv : 0)), punti, mosse, massimo, finita, vinta, prima };
      if (punti > s.record) s.record = punti;
      if (massimo > s.massimo) s.massimo = massimo;
      if (massimo > (+di.livello || 0)) di.livello = massimo;
      if (punti > (+di.punti || 0)) di.punti = punti;
      if (tipo === 'giorno') { s.giorno = s.giorno && s.giorno.data === G.oggi() ? s.giorno : { data: G.oggi(), meglio: 0, liv: 0 }; if (punti > s.giorno.meglio) s.giorno.meglio = punti; if (massimo > s.giorno.liv) s.giorno.liv = massimo; }
      G.scrivi(CHIAVE, s);
    }

    /* ---------- partita ---------- */
    const vuote = () => g.map((t, i) => (t ? -1 : i)).filter(i => i >= 0);
    function nasce(come) {
      const v = vuote(); if (!v.length) return;
      const pos = v[Math.floor(rnd() * v.length)], t = { id: prossimoId++, liv: rnd() < .9 ? 1 : 2 };
      g[pos] = t; crea(t, pos, come === false ? '' : 'nuova');
    }
    // una partita nuova costa una vita; la prima partita del giorno di oggi e' gratis
    function nuova(che) {
      const gratis = che === 'giorno' && !leggi().di.gratisGiorno;
      if (!G.vita('mitosi', gratis)) { campo.classList.add('chiede'); velo.hidden = false; G.senzaVite(velo, () => { campo.classList.remove('chiede'); if (g.some(t => t)) { velo.hidden = true; if (finita) fine(); } else benvenuto(); }); return; }
      if (gratis) { const s = leggi(); G.diOggi(s).gratisGiorno = 1; G.scrivi(CHIAVE, s); }
      campo.classList.remove('chiede');
      tipo = che === 'giorno' ? 'giorno' : 'libera'; seme = tipo === 'giorno' ? G.semeDa('mitosi ' + G.oggi()) : G.semeNuovo();
      rnd = G.casuale(seme); g = new Array(LATO * LATO).fill(null); punti = 0; mosse = 0; prima = null; finita = false; vinta = false; massimo = 0; occupato = false;
      strato.innerHTML = ''; for (const k in elementi) delete elementi[k];
      velo.hidden = true; attesa(false); nasce(); nasce(); massimo = Math.max.apply(null, g.map(t => (t ? t.liv : 0)));
      const s = leggi(), di = G.diOggi(s); di.partite = (+di.partite || 0) + 1; G.scrivi(CHIAVE, s);
      salva(); conti(); dico(tipo === 'giorno' ? 'Partita del giorno: le caselle escono uguali per tutti.' : 'Partita nuova.');
    }
    function riprendi(p) {
      tipo = p.tipo === 'giorno' ? 'giorno' : 'libera'; seme = p.seme >>> 0; rnd = G.casuale(p.a >>> 0);
      g = p.g.map(l => (l > 0 ? { id: prossimoId++, liv: l } : null)); punti = +p.punti || 0; mosse = +p.mosse || 0; massimo = +p.massimo || 0; finita = !!p.finita; vinta = !!p.vinta; prima = p.prima || null; occupato = false;
      ridisegna(); velo.hidden = true; attesa(false); conti(); if (finita) fine();
    }
    const puoMuovere = () => { if (vuote().length) return true; for (let i = 0; i < LATO * LATO; i++) { const t = g[i]; if (i % LATO < LATO - 1 && g[i + 1].liv === t.liv) return true; if (i < LATO * (LATO - 1) && g[i + LATO].liv === t.liv) return true; } return false; };
    // direzione: 0 su, 1 destra, 2 giu', 3 sinistra
    function muovi(dir) {
      if (finita || occupato || !velo.hidden) return;
      const foto = { g: g.map(t => (t ? t.liv : 0)), punti, mosse, massimo, a: rnd.stato(), vinta };
      let mosso = false, guadagno = 0, nato = 0; const via = [], cresciute = [];
      for (let i = 0; i < LATO; i++) {
        const linea = []; for (let j = 0; j < LATO; j++) linea.push(dir === 0 ? j * LATO + i : dir === 2 ? (LATO - 1 - j) * LATO + i : dir === 3 ? i * LATO + j : i * LATO + (LATO - 1 - j));
        let k = 0;
        for (let j = 0; j < LATO; j++) {
          const t = g[linea[j]]; if (!t) continue;
          g[linea[j]] = null;
          const prec = k > 0 ? g[linea[k - 1]] : null;
          if (prec && prec.liv === t.liv && !prec.fusa) { prec.liv++; prec.fusa = true; guadagno += Math.pow(2, prec.liv); via.push([t, linea[k - 1]]); cresciute.push(prec); mosso = true; if (prec.liv > nato) nato = prec.liv; }
          else { g[linea[k]] = t; if (linea[k] !== linea[j]) mosso = true; k++; }
        }
      }
      g.forEach(t => { if (t) delete t.fusa; });
      if (!mosso) return;
      prima = foto; punti += guadagno; mosse++;
      g.forEach((t, pos) => { if (t && elementi[t.id]) posto(elementi[t.id], pos); });
      via.forEach(([t, pos]) => { const n = elementi[t.id]; if (!n) return; posto(n, pos); n.classList.add('va'); delete elementi[t.id]; setTimeout(() => n.remove(), 140); });
      setTimeout(() => { cresciute.forEach(t => { const n = elementi[t.id]; if (!n) return; vesti(n, t.liv); n.classList.remove('cresce'); void n.offsetWidth; n.classList.add('cresce'); }); }, 90);
      nasce();
      if (nato > massimo) { massimo = nato; dico('Nuovo livello: ' + nome(nato) + '.'); } else if (nato) dico('');
      salva(); conti();
      if ((massimo > 0 && nato === massimo) || Math.floor(punti / 200) > Math.floor((punti - guadagno) / 200)) G.alProfilo();      // per le missioni del giorno
      if (!vinta && nato >= MEDICO) { vinta = true; salva(); setTimeout(vittoria, 320); }
      else if (!puoMuovere()) { finita = true; salva(); setTimeout(() => { fine(); if (window.CortexVite) window.CortexVite.fineParita('mitosi'); }, 380); }      // niente piu' mosse: annuncio di fine partita
    }

    /* ---------- veli: inizio, fine, vittoria, domanda ---------- */
    // prima della prima mossa i pulsanti in alto ripeterebbero quelli del velo: restano nascosti finche' non si gioca
    function attesa(si) { el.firstElementChild.classList.toggle('mt-attesa', si); }
    function benvenuto() {
      g = new Array(LATO * LATO).fill(null); punti = 0; mosse = 0; prima = null; finita = false; vinta = false; massimo = 0; rnd = G.casuale(1);
      strato.innerHTML = ''; for (const k in elementi) delete elementi[k];
      const oggiGratis = !leggi().di.gratisGiorno;
      velo.hidden = false; attesa(true);
      velo.innerHTML = `<div class="mt-fine"><p class="mt-titolo">Mitosi</p><p>${matchMedia('(pointer: coarse)').matches ? 'Scorri con il dito sul campo' : 'Usa le frecce della tastiera'}: tutte le caselle scivolano da quella parte, e due uguali che si scontrano diventano una sola, del livello dopo.</p><p class="mt-costo">Ogni partita costa una vita${oggiGratis ? '; la partita del giorno, oggi, è gratis' : ''}.</p><div class="gi-azioni"><button type="button" class="btn-grad piccolo" data-fa="via">Comincia una partita</button><button type="button" class="gi-sec" data-fa="via-giorno">Partita del giorno</button></div></div>`;
      conti(); dico('');
    }
    function fine() {
      const s = leggi();
      velo.hidden = false;
      velo.innerHTML = `<div class="mt-fine"><p class="mt-titolo">Non ci sono più mosse</p><p>${G.fmt(punti)} punti, arrivando a <b>${nome(massimo)}</b>.${punti >= s.record && punti > 0 ? ' È il tuo record.' : ' Record: ' + G.fmt(s.record) + '.'}${tipo === 'giorno' ? ' Nella partita del giorno le caselle escono uguali per tutti.' : ''}</p>
        <div class="gi-azioni">${prima ? '<button type="button" class="btn-grad piccolo" data-fa="annulla">Annulla l\'ultima mossa</button>' : ''}<button type="button" class="${prima ? 'gi-sec' : 'btn-grad piccolo'}" data-fa="nuova">${tipo === 'giorno' ? 'Riprova la partita del giorno' : 'Nuova partita'}</button><button type="button" class="gi-sec" data-fa="dillo">Condividi</button></div></div>`;
      G.alProfilo();
    }
    function vittoria() {
      velo.hidden = false;
      velo.innerHTML = `<div class="mt-fine"><p class="mt-titolo">Hai formato un Medico</p><p>Da un atomo a un camice in ${G.fmt(mosse)} mosse. Puoi continuare: dopo il Medico c'è ancora qualcosa.</p><div class="gi-azioni"><button type="button" class="btn-grad piccolo" data-fa="continua">Continua</button><button type="button" class="gi-sec" data-fa="dillo">Condividi</button></div></div>`;
      G.alProfilo();
    }
    // annullare costa una risposta giusta: se e' sbagliata, per questa mossa non si annulla piu'
    function annulla() {
      if (!prima || occupato) return;
      occupato = true; conti();
      campo.classList.add('chiede'); velo.hidden = false; velo.innerHTML = '<div class="mt-domanda"><p class="mt-attesa">Cerco una domanda…</p></div>';
      const dove = velo.querySelector('.mt-domanda');
      G.unaDomanda().then(d => G.chiedi(dove, d, { sopra: 'Per annullare la mossa · ' + d.corso + (d.sbagliata ? ' · nel corso l\'avevi sbagliata' : ''), bene: 'Giusto: mossa annullata.', male: 'Sbagliato: questa mossa resta.', avanti: 'Torna al gioco' })).then(r => {
        occupato = false; velo.hidden = true; campo.classList.remove('chiede');
        if (r.giusta && prima) {
          const p = prima; g = p.g.map(l => (l > 0 ? { id: prossimoId++, liv: l } : null)); punti = p.punti; mosse = p.mosse; massimo = p.massimo; vinta = p.vinta; rnd = G.casuale(p.a >>> 0); finita = false; prima = null;
          ridisegna(); dico('Mossa annullata.');
        } else { prima = null; dico('Niente annullamento: la risposta era sbagliata.'); if (finita) { salva(); conti(); fine(); return; } }
        salva(); conti(); try { campo.focus({ preventScroll: true }); } catch (e) {}
      });
    }
    function dillo(b) {
      const u = new URL('mitosi.html', G.BASE).href;
      G.condividi((tipo === 'giorno' ? 'Mitosi del giorno su Cortex: ' : 'Mitosi su Cortex: ') + G.fmt(punti) + ' punti, fino a ' + nome(massimo) + '.', u, b);
    }

    /* ---------- comandi ---------- */
    velo.addEventListener('click', ev => {
      const b = ev.target.closest('[data-fa]'); if (!b) return; const che = b.getAttribute('data-fa');
      if (che === 'nuova') nuova(tipo); else if (che === 'via') nuova('libera'); else if (che === 'via-giorno') nuova('giorno'); else if (che === 'continua') { velo.hidden = true; try { campo.focus({ preventScroll: true }); } catch (e) {} } else if (che === 'annulla') annulla(); else if (che === 'dillo') dillo(b);
    });
    dato('annulla').addEventListener('click', annulla);
    dato('nuova').addEventListener('click', () => nuova('libera'));
    dato('giorno').addEventListener('click', () => nuova('giorno'));
    const FRECCE = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3, W: 0, D: 1, S: 2, A: 3 };
    document.addEventListener('keydown', ev => {
      if (!(ev.key in FRECCE) || ev.ctrlKey || ev.metaKey || ev.altKey || !velo.hidden) return;
      const t = ev.target, tag = t && t.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
      const r = campo.getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight - 60) return;       // il campo non e' in vista: le frecce scorrono la pagina
      ev.preventDefault(); muovi(FRECCE[ev.key]);
    });
    let tocco = null;
    campo.addEventListener('touchstart', ev => { if (ev.touches.length === 1) tocco = [ev.touches[0].clientX, ev.touches[0].clientY]; }, { passive: true });
    campo.addEventListener('touchmove', ev => { if (tocco && velo.hidden) ev.preventDefault(); }, { passive: false });
    campo.addEventListener('touchend', ev => {
      if (!tocco) return; const p = ev.changedTouches[0], dx = p.clientX - tocco[0], dy = p.clientY - tocco[1]; tocco = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      muovi(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
    });
    // con il mouse: trascinando sul campo
    let presa = null;
    campo.addEventListener('pointerdown', ev => { if (ev.pointerType === 'mouse' && velo.hidden) presa = [ev.clientX, ev.clientY]; });
    window.addEventListener('pointerup', ev => { if (!presa) return; const dx = ev.clientX - presa[0], dy = ev.clientY - presa[1]; presa = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return; muovi(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); });

    /* ---------- avvio ---------- */
    const s0 = leggi();
    if (s0.partita && Array.isArray(s0.partita.g) && s0.partita.g.length === LATO * LATO && !(s0.partita.tipo === 'giorno' && s0.partita.seme !== G.semeDa('mitosi ' + G.oggi()))) riprendi(s0.partita); else benvenuto();
    // per le prove
    el.__mitosi = { stato: () => ({ g: g.map(t => (t ? t.liv : 0)), punti, mosse, massimo, tipo, seme, finita, vinta, annullabile: !!prima, velo: !velo.hidden }), muovi, nuova, annulla,
      metti: (griglia, extra) => { g = griglia.map(l => (l > 0 ? { id: prossimoId++, liv: l } : null)); finita = false; prima = null; velo.hidden = true; attesa(false); massimo = Math.max.apply(null, griglia); Object.assign({}, extra); if (extra && 'punti' in extra) punti = extra.punti; ridisegna(); salva(); conti(); }, nomi: LIV.slice(1).map(L => L.n) };
  }
  const avvia = () => document.querySelectorAll('[data-mitosi]').forEach(el => { if (!el.__mitosi) monta(el); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia); else avvia();
})();
