/* Cortex · vite.js
   Le vite dei giochi, in comune fra tutti i giochi della sala.
   Sono una scorta: ogni giorno ne arrivano 5, e ogni 50 exp guadagnati studiando ne aggiungono una; quelle non usate restano,
   ma la scorta non supera 10 (quello che arriverebbe oltre si perde). Cosi' si puo' studiare prima e giocare dopo.
   Ogni partita nuova ne costa una; riprendere una partita lasciata a meta' e' gratis.
   Quando le vite sono finite si puo' anche guardare un video pubblicitario: guardato fino in fondo, vale 3 vite.
   In questo file ci sono anche gli annunci a tutto schermo di fine partita: dopo ogni partita persa nella torre, in Mitosi e in
   Sopravvivi alla laurea (anche alla fine di ogni anno), e ogni due corse finite in Corsa in corsia (fineParita). Quanti mostrarne davvero lo decide Google.

   GLI ANNUNCI SONO SPENTI SUL SITO finche' GOOGLE.attivo resta false. Usano il programma «H5 Games Ads» di AdSense, formati «Rewarded»
   (il video con premio) e «Interstitial» (l'annuncio di fine partita). Prima di accenderlo servono:
     1) l'approvazione di Google al programma H5 Games Ads (si chiede con il modulo nella guida di AdSense);
     2) il messaggio di consenso ai cookie per i visitatori europei (AdSense > Privacy e messaggi);
     3) l'informativa privacy aggiornata, come promette la pagina privacy.html.
   Per provarlo prima di aprirlo a tutti: GOOGLE.prova = true mostra gli annunci di prova di Google (da rimettere a false dopo).
   GOOGLE.frequenza e' il tempo minimo, in media, fra due annunci di fine partita: Google accetta da "30s" (il minimo) in su, e senza
   indicazioni usa "120s". La pagina «non trovata» (404.html) non mostra annunci: lo dice il suo <meta name="cortex-annunci" content="no">.
   Il video con premio serve anche ad altro: guardaVideo(premio) da' quello che dice il premio invece delle vite (per esempio le
   scorte di «Accudisci», nel profilo, quando una categoria e' finita). Le pagine senza riquadro delle vite chiedono un video con
   preparaVideo() e sanno quando c'e' ascoltando l'evento «cortex:video».
   Nell'anteprima video e annunci sono simulati. */
(function () {
  'use strict';
  const GOOGLE = { attivo: false, prova: false, cliente: 'ca-pub-4799258583643482', frequenza: '30s' };
  // base: quante ne arrivano ogni giorno · perExp: gli exp di studio per una vita · max: il tetto della scorta · video: quante ne da' un video
  const REGOLE = { base: 5, perExp: 50, max: 10, video: 3 };
  const CHIAVE = 'cortex-vite-v1';
  const SCRIPT = document.currentScript;
  const RADICE = SCRIPT && SCRIPT.src ? new URL('..', SCRIPT.src).href : new URL('.', document.baseURI).href;
  const anteprima = () => typeof window.__anteprimaVai === 'function';
  const infinite = () => { if (!anteprima()) return false; try { return localStorage.getItem('anteprima-vite') === 'infinite'; } catch (e) { return false; } };
  const due = n => String(n).padStart(2, '0');
  const oggi = () => { const d = new Date(); return d.getFullYear() + '-' + due(d.getMonth() + 1) + '-' + due(d.getDate()); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- la scorta ----------
     Salvato: giorno, scorta (le vite che hai), dati (le vite di studio gia' date oggi), usate e video (di oggi), per (partite di oggi per gioco).
     Ogni lettura mette in conto quello che e' arrivato nel frattempo: i giorni passati (base al giorno) e gli exp di studio di oggi. */
  const giorniFra = (a, b) => { const t = g => { const p = String(g).split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }; const d = Math.round((t(b) - t(a)) / 864e5); return isFinite(d) ? d : 1; };
  const expDiOggi = () => { try { return Math.max(0, Math.floor(window.CortexProfilo.riassunto().expOggi || 0)); } catch (e) { return 0; } };
  const tetto = n => Math.max(0, Math.min(REGOLE.max, Math.floor(n)));
  function leggi() {
    let s = null; try { s = JSON.parse(localStorage.getItem(CHIAVE) || 'null'); } catch (e) {}
    const g = oggi(); let cambiato = false;
    if (!s || typeof s !== 'object') {
      s = { giorno: g, usate: 0, video: 0, per: {}, scorta: REGOLE.base, dati: 0 }; cambiato = true;
      // le corse fatte oggi prima che le vite fossero in comune contano gia'
      try { const c = JSON.parse(localStorage.getItem('cortex-corsa-v2') || 'null'); if (c && c.giorno === g && +c.usate > 0) { s.usate = Math.floor(+c.usate); s.scorta = tetto(REGOLE.base - s.usate); } } catch (e) {}
    }
    s.usate = Math.max(0, Math.floor(+s.usate || 0)); s.video = Math.max(0, Math.floor(+s.video || 0));
    if (!s.per || typeof s.per !== 'object') s.per = {};
    if (typeof s.scorta !== 'number' || !isFinite(s.scorta)) {
      // il conto di prima (vite di un giorno solo, che a mezzanotte si perdevano): se e' di oggi resta quello che restava, con le regole
      // nuove; se e' di un altro giorno non restava niente, e arrivano le vite dei giorni passati da allora (qui sotto)
      s.scorta = s.giorno === g ? tetto(REGOLE.base + s.video * REGOLE.video - s.usate) : 0; s.dati = 0; cambiato = true;
    }
    if (s.giorno !== g) {
      // i giorni passati portano base vite ciascuno, fino al tetto (con l'orologio tornato indietro non arriva niente)
      s.scorta = tetto(s.scorta + REGOLE.base * Math.max(0, giorniFra(s.giorno, g)));
      s.giorno = g; s.usate = 0; s.video = 0; s.per = {}; s.dati = 0; cambiato = true;
    }
    // lo studio di oggi: una vita ogni perExp exp, data una volta sola; con la scorta piena si perde
    const daExp = Math.floor(expDiOggi() / REGOLE.perExp), dati = Math.max(0, Math.floor(+s.dati || 0));
    if (daExp > dati) { s.scorta = tetto(s.scorta + daExp - dati); s.dati = daExp; cambiato = true; } else s.dati = dati;
    s.scorta = tetto(s.scorta);
    if (cambiato) scrivi(s);
    return s;
  }
  const scrivi = s => { try { localStorage.setItem(CHIAVE, JSON.stringify(s)); } catch (e) {} };
  function stato() {
    const s = leggi(), exp = expDiOggi(), daExp = Math.floor(exp / REGOLE.perExp), alMassimo = s.scorta >= REGOLE.max;
    return { tot: REGOLE.max, usate: s.usate, restano: s.scorta, exp, daExp, studio: daExp, video: s.video, alMassimo,
      mancano: REGOLE.perExp - (exp % REGOLE.perExp), infinite: infinite(), videoPronto: puoVideo() };
  }
  const puoGiocare = () => infinite() || stato().restano > 0;
  // una partita nuova: toglie una vita (nell'anteprima, con «vite infinite», non toglie niente). Restituisce false se non ce ne sono
  function usa(gioco) {
    if (infinite()) { notifica(); return true; }
    const s = leggi();
    if (s.scorta <= 0) { notifica(); return false; }
    s.scorta--; s.usate++; s.per[gioco || 'altro'] = (s.per[gioco || 'altro'] || 0) + 1; scrivi(s); notifica();
    return true;
  }
  function premia() {
    const s = leggi(); s.video++; s.scorta = tetto(s.scorta + REGOLE.video); scrivi(s); notifica();
    try { window.CortexProfilo.avviso('Tre vite in più', ['Grazie per aver guardato il video: ora hai ' + s.scorta + ' vite.'], { durata: 6000 }); } catch (e) {}
  }

  /* ---------- il video ---------- */
  let offerta = null, chiesta = false, riprovaDopo = 0, finisce = null, premioOra = null;
  const avvisaVideo = () => { try { document.dispatchEvent(new CustomEvent('cortex:video', { detail: { pronto: puoVideo() } })); } catch (e) {} };
  const senzaAnnunci = () => !!document.querySelector('meta[name="cortex-annunci"][content="no"]');
  const google = () => GOOGLE.attivo && !anteprima() && !senzaAnnunci();
  function puoVideo() { return senzaAnnunci() ? false : anteprima() ? true : google() && typeof offerta === 'function'; }
  const segnala = stato => { try { document.dispatchEvent(new CustomEvent('cortex:pubblicita', { detail: { stato } })); } catch (e) {} };
  function preparaGoogle() {
    if (typeof window.adBreak !== 'function') {
      const sc = document.createElement('script');
      sc.async = true; sc.crossOrigin = 'anonymous';
      sc.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + GOOGLE.cliente;
      if (GOOGLE.frequenza) sc.setAttribute('data-ad-frequency-hint', GOOGLE.frequenza);
      if (GOOGLE.prova) sc.setAttribute('data-adbreak-test', 'on');
      document.head.appendChild(sc);
      window.adsbygoogle = window.adsbygoogle || [];
      window.adBreak = window.adConfig = function (o) { window.adsbygoogle.push(o); };
    }
    if (!preparaGoogle.fatto) { preparaGoogle.fatto = true; try { window.adConfig({ preloadAdBreaks: 'on', sound: 'on' }); } catch (e) {} }
  }
  // chiede a Google un video con premio: se ce n'e' uno, Google chiama beforeReward e il pulsante compare
  function chiediOfferta() {
    if (!google() || chiesta || offerta || Date.now() < riprovaDopo) return;
    preparaGoogle(); chiesta = true;
    let visto = false;
    try {
      window.adBreak({
        type: 'reward', name: 'vite',
        beforeReward: mostra => { offerta = mostra; disegna(); avvisaVideo(); },
        beforeAd: () => segnala('via'),
        afterAd: () => segnala('fine'),
        adViewed: () => { visto = true; const p = premioOra; premioOra = null; (p ? p.fai : premia)(); },
        adDismissed: () => { visto = false; },
        adBreakDone: () => {
          const f = finisce; finisce = null; offerta = null; chiesta = false; premioOra = null;
          if (!f) riprovaDopo = Date.now() + 30000;        // niente video adesso: si richiede fra un po'
          if (f) f(visto); disegna(); avvisaVideo();
        }
      });
    } catch (e) { chiesta = false; riprovaDopo = Date.now() + 30000; }
  }
  // fa partire il video; promette true se e' stato guardato fino in fondo (il premio e' gia' stato dato).
  // Senza premio valgono 3 vite; premio = { fai, arriva: 'I 3 oggetti arrivano', fatto: 'Video finito: 3 oggetti in più.' } da' altro
  function guardaVideo(premio) {
    if (anteprima()) return simula(premio);
    if (typeof offerta !== 'function') return Promise.resolve(false);
    premioOra = premio && typeof premio.fai === 'function' ? premio : null;
    return new Promise(fatto => { finisce = fatto; const f = offerta; offerta = null; try { f(); } catch (e) { finisce = null; chiesta = false; premioOra = null; fatto(false); } });
  }
  // nell'anteprima: un finto video di dodici secondi, chiudibile prima (e allora niente premio, come con quelli veri)
  function simula(premio) {
    const p = premio && typeof premio.fai === 'function' ? premio : { fai: premia, arriva: 'Le 3 vite arrivano', fatto: 'Video finito: 3 vite in più.' };
    return new Promise(fatto => {
      const SECONDI = 12;
      const v = document.createElement('div'); v.className = 'cv-film'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Video pubblicitario di prova');
      v.innerHTML = `<div class="cv-film-in"><p class="cv-film-eti">Pubblicità · simulazione dell'anteprima</p><div class="cv-film-schermo"><p>Qui, sul sito, Google mostrerà un video pubblicitario.</p><i class="cv-film-barra"><u></u></i></div><p class="cv-film-conto" aria-live="polite"></p><div class="cv-film-azioni"><button type="button" class="cv-film-chiudi">Chiudi senza vite</button></div></div>`;
      document.body.appendChild(v);
      const conto = v.querySelector('.cv-film-conto'), barra = v.querySelector('.cv-film-barra u'), chiudi = v.querySelector('.cv-film-chiudi');
      const t0 = Date.now();
      let finito = false;
      const passo = () => {
        const s = Math.max(0, SECONDI - (Date.now() - t0) / 1000);
        barra.style.width = ((1 - s / SECONDI) * 100).toFixed(1) + '%';
        if (s > 0) { conto.innerHTML = esc(p.arriva || 'Il premio arriva') + ' tra <b>' + Math.ceil(s) + '</b> secondi.'; return; }
        clearInterval(t); finito = true; p.fai();
        conto.innerHTML = '<b>' + esc(p.fatto || 'Video finito.') + '</b>'; chiudi.textContent = premio ? 'Chiudi' : 'Torna al gioco'; chiudi.classList.add('pieno');
      };
      const t = setInterval(passo, 200); passo();
      chiudi.addEventListener('click', () => { clearInterval(t); v.remove(); fatto(finito); });
      try { chiudi.focus({ preventScroll: true }); } catch (e) {}
    });
  }

  /* ---------- gli annunci a tutto schermo di fine partita ----------
     fineParita(gioco): la chiamano i giochi quando una partita finisce male (la corsa: quando una corsa finisce).
     Conta le partite finite di ogni gioco (in questo browser, cosi' ricaricare la pagina non salta il turno) e, quando tocca,
     chiede a Google un annuncio a tutto schermo; promette true se un annuncio e' stato mostrato. */
  const OGNI = { corsa: 2 };                 // la corsa: un annuncio ogni due corse; gli altri giochi: dopo ogni partita persa
  const CHIAVE_ANNUNCI = 'cortex-annunci-v1';
  let annuncioAperto = false;
  function fineParita(gioco) {
    if (senzaAnnunci() || annuncioAperto) return Promise.resolve(false);
    let c = {}; try { c = JSON.parse(localStorage.getItem(CHIAVE_ANNUNCI) || '{}') || {}; } catch (e) {}
    c[gioco] = (Math.floor(+c[gioco]) || 0) + 1; try { localStorage.setItem(CHIAVE_ANNUNCI, JSON.stringify(c)); } catch (e) {}
    if (c[gioco] % (OGNI[gioco] || 1) !== 0) return Promise.resolve(false);
    if (anteprima()) { let no = false; try { no = localStorage.getItem('anteprima-annunci') === 'no'; } catch (e) {} return no ? Promise.resolve(false) : simulaAnnuncio(); }
    if (!google()) return Promise.resolve(false);
    preparaGoogle();
    return new Promise(fatto => {
      let visto = false;
      try { window.adBreak({ type: 'next', name: 'fine-' + gioco, beforeAd: () => { visto = true; segnala('via'); }, afterAd: () => segnala('fine'), adBreakDone: () => fatto(visto) }); }
      catch (e) { fatto(false); }
    });
  }
  // nell'anteprima: un finto annuncio a tutto schermo, che si chiude dopo cinque secondi
  function simulaAnnuncio() {
    annuncioAperto = true; segnala('via');
    return new Promise(fatto => {
      const SECONDI = 5, prima = document.activeElement;
      const v = document.createElement('div'); v.className = 'cv-film cv-annuncio'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Annuncio pubblicitario di prova');
      v.innerHTML = `<div class="cv-film-in"><p class="cv-film-eti">Pubblicità · simulazione dell'anteprima</p><div class="cv-film-schermo"><p>Qui, sul sito, Google può mostrare un annuncio a tutto schermo. Lo decide Google: non è detto che ne arrivi uno ogni volta.</p><i class="cv-film-barra"><u></u></i></div><p class="cv-film-conto" aria-live="polite"></p><div class="cv-film-azioni"><button type="button" class="cv-film-chiudi" disabled>Chiudi</button></div></div>`;
      document.body.appendChild(v);
      const conto = v.querySelector('.cv-film-conto'), barra = v.querySelector('.cv-film-barra u'), chiudi = v.querySelector('.cv-film-chiudi'), t0 = Date.now();
      const passo = () => {
        const r = Math.max(0, SECONDI - (Date.now() - t0) / 1000);
        barra.style.width = ((1 - r / SECONDI) * 100).toFixed(1) + '%';
        if (r > 0) { conto.innerHTML = 'Puoi chiudere tra <b>' + Math.ceil(r) + '</b> secondi.'; return; }
        clearInterval(t); conto.textContent = 'Fine dell\'annuncio.'; chiudi.disabled = false; chiudi.classList.add('pieno'); try { chiudi.focus({ preventScroll: true }); } catch (e) {}
      };
      const t = setInterval(passo, 200); passo();
      chiudi.addEventListener('click', () => { v.remove(); annuncioAperto = false; segnala('fine'); try { if (prima && prima.focus) prima.focus({ preventScroll: true }); } catch (e) {} fatto(true); });
    });
  }

  /* ---------- il riquadro delle vite: compare dove la pagina ha data-vite (data-vite="piccolo" per la riga corta) ---------- */
  const CUORE = (pieno) => `<svg viewBox="0 0 24 22" class="${pieno ? 'pieno' : ''}"><path d="M12 21s-8.5-5.4-10.5-10.6C.2 6.9 2.4 2.5 6.6 2.1c2.4-.2 4.3 1.1 5.4 2.9 1.1-1.8 3-3.1 5.4-2.9 4.2.4 6.4 4.8 5.1 8.3C20.5 15.6 12 21 12 21z"/></svg>`;
  function cuori(st) { const n = Math.min(st.tot, REGOLE.max); let h = ''; for (let i = 0; i < n; i++) h += CUORE(i < st.restano); return `<span class="cv-cuori" aria-hidden="true">${h}${st.tot > n ? '<em>+' + (st.tot - n) + '</em>' : ''}</span>`; }
  // dove si studia: il corso in cui ti sei allenato per ultimo, altrimenti la pagina iniziale
  function doveStudiare() {
    let meglio = null, quando = 0;
    try {
      ((window.CATALOGO || {}).corsi || []).forEach(c => {
        const k = c && c.progressi && c.progressi.chiave; if (!k || !c.href) return;
        const s = JSON.parse(localStorage.getItem(k) || 'null'), p = s && s.prog; if (!p) return;
        for (const id in p) if (p[id] && +p[id].t > quando) { quando = +p[id].t; meglio = c; }
      });
    } catch (e) {}
    return meglio ? { href: new URL(meglio.href, RADICE).href, titolo: meglio.titolo } : { href: new URL('index.html', RADICE).href, titolo: '' };
  }
  // le regole in breve: ogni giorno ne arrivano base, studiando se ne guadagnano altre, la scorta arriva fino a max
  const regola = st => st.alMassimo ? 'Ora ne hai ' + REGOLE.max + ', il massimo: quelle nuove arrivano quando ne avrai usata qualcuna.' : 'Studiando ne guadagni una ogni ' + REGOLE.perExp + ' exp: ti mancano ' + st.mancano + ' exp.';
  const regolaBreve = st => st.alMassimo ? 'Sei al massimo: ' + REGOLE.max + ' vite.' : '+' + REGOLE.base + ' al giorno, +1 ogni ' + REGOLE.perExp + ' exp di studio: ti mancano ' + st.mancano + ' exp.';
  function html(piccolo) {
    const st = stato();
    if (st.infinite) return `<div class="cv-riga"><b>Vite infinite</b><span>Solo nell'anteprima: sul sito ne arrivano ${REGOLE.base} al giorno, più una ogni ${REGOLE.perExp} exp di studio, fino a ${REGOLE.max}.</span></div>`;
    if (piccolo) return `<div class="cv-riga${st.restano ? '' : ' finite'}"><b>${st.restano ? 'Le tue vite' : 'Vite finite'}</b>${cuori(st)}<span class="cv-conto">${st.restano} su ${st.tot}</span><span class="cv-regola">${regolaBreve(st)}</span></div>`;
    const studia = doveStudiare();
    if (st.restano > 0) return `<div class="cv-testa"><h2>Le tue vite</h2>${cuori(st)}<span class="cv-conto"><b>${st.restano}</b> su ${st.tot}</span></div>
      <p class="cv-nota">Valgono per tutti i giochi: una partita nuova ne costa una, riprenderne una lasciata a metà è gratis. Ogni giorno ne arrivano ${REGOLE.base}, e quelle che non usi restano, fino a ${REGOLE.max}. ${regola(st)}</p>`;
    return `<div class="cv-testa"><h2>Vite finite</h2>${cuori(st)}<span class="cv-conto"><b>0</b> su ${st.tot}</span></div>
      <p class="cv-nota">Per giocare ancora studia: ogni ${REGOLE.perExp} exp vale una vita, e te ne mancano ${st.mancano}.${st.videoPronto ? ' Oppure guarda un video pubblicitario fino in fondo: vale ' + REGOLE.video + ' vite.' : ''} Domani ne arrivano altre ${REGOLE.base}.</p>
      <div class="cv-azioni"><a class="btn-grad piccolo" href="${esc(studia.href)}">${esc(studia.titolo ? 'Studia ' + studia.titolo : 'Vai a studiare')}</a>${st.videoPronto ? `<button type="button" class="cv-sec" data-cv-video>Guarda un video: +${REGOLE.video} vite</button>` : ''}</div>
      ${st.videoPronto ? '<p class="cv-piccolo">Se chiudi il video prima della fine, le vite non arrivano.</p>' : ''}`;
  }
  function disegna() {
    const st = stato();
    if (!st.infinite && st.restano <= 0) chiediOfferta();
    document.querySelectorAll('[data-vite]').forEach(el => {
      const h = html(el.getAttribute('data-vite') === 'piccolo');
      el.classList.add('cv'); el.classList.toggle('cv-zero', !st.infinite && st.restano <= 0);
      if (el.__html !== h) { el.innerHTML = h; el.__html = h; }
    });
  }
  function notifica() { disegna(); try { window.dispatchEvent(new CustomEvent('cortex:vite', { detail: stato() })); } catch (e) {} }

  document.addEventListener('click', ev => {
    const b = ev.target && ev.target.closest ? ev.target.closest('[data-cv-video]') : null; if (!b || b.disabled) return;
    b.disabled = true; guardaVideo().then(() => { b.disabled = false; disegna(); });
  });
  window.addEventListener('storage', ev => { if (ev.key === CHIAVE || ev.key === 'cortex-profilo-v1' || ev.key === 'anteprima-vite') notifica(); });
  // si parte quando c'e' anche il profilo (profilo.js arriva dopo questo file): prima del DOMContentLoaded non e' detto che ci sia
  let ascolto = false;
  const allAvvio = () => { if (!ascolto && window.CortexProfilo && window.CortexProfilo.su) { ascolto = true; window.CortexProfilo.su('profilo', notifica); } notifica(); };
  if (document.readyState === 'complete') setTimeout(allAvvio, 0);
  else { document.addEventListener('DOMContentLoaded', allAvvio); window.addEventListener('load', allAvvio); }
  // passata la mezzanotte arrivano le vite del giorno nuovo: un controllo ogni minuto basta
  let giorno = oggi(); setInterval(() => { if (oggi() !== giorno) { giorno = oggi(); notifica(); } }, 60000);

  const stile = document.createElement('style');
  stile.textContent = `
.cv{border-radius:20px;border:1px solid var(--bordo,rgba(255,255,255,.08));background:rgba(255,255,255,.035);padding:16px 18px;color:var(--ink,#EEF3FF)}
.cv:empty{display:none}
.cv-testa{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px}
.cv-testa h2{margin:0;font-family:var(--f-display,inherit);font-weight:800;font-size:1.15rem;letter-spacing:-.02em}
.cv-cuori{display:inline-flex;flex-wrap:wrap;align-items:center;gap:3px}
.cv-cuori svg{width:17px;height:16px;display:block;fill:none;stroke:rgba(255,255,255,.3);stroke-width:2}
.cv-cuori svg.pieno{fill:#FF4D9D;stroke:#FF4D9D;filter:drop-shadow(0 0 5px rgba(255,77,157,.45))}
.cv-cuori em{font-style:normal;margin-left:4px;font-size:.8rem;color:var(--ink-2,#B4BED3)}
.cv-conto{font-family:var(--f-mono,monospace);font-size:.86rem;color:var(--ink-2,#B4BED3)}
.cv-conto b{color:var(--ink,#EEF3FF);font-size:1rem}
.cv-nota{margin:10px 0 0;color:var(--ink-2,#B4BED3);font-size:.92rem;line-height:1.5;max-width:72ch}
.cv-azioni{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}
.cv-azioni .btn-grad{width:auto}
.cv-sec{padding:9px 16px;border-radius:999px;border:1px solid var(--bordo-2,rgba(255,255,255,.15));background:rgba(255,255,255,.06);color:var(--ink,#EEF3FF);font:inherit;font-weight:600;font-size:.88rem;cursor:pointer}
.cv-sec:hover{background:rgba(255,255,255,.13)}
.cv-sec[disabled],.cv .btn-grad[disabled]{opacity:.5;cursor:default}
.cv-piccolo{margin:10px 0 0;color:var(--muted,#7D89A3);font-size:.82rem;line-height:1.45}
.cv-zero{border-color:rgba(255,77,157,.4);background:rgba(255,77,157,.06)}
.cv-riga{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;font-size:.9rem;color:var(--ink-2,#B4BED3)}
.cv-riga b{color:var(--ink,#EEF3FF);font-weight:700}
.cv-regola{color:var(--muted,#7D89A3);font-size:.86rem}
.cv[data-vite="piccolo"]{padding:10px 16px;border-radius:16px}
.cv-film{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:20px;background:rgba(0,0,0,.92);font-family:var(--f-testo,system-ui,sans-serif);color:#EEF3FF}
.cv-film-in{width:min(560px,100%);text-align:center}
.cv-film-eti{margin:0 0 10px;font-size:.8rem;color:#B4BED3}
.cv-film-schermo{position:relative;aspect-ratio:16/9;border-radius:14px;background:linear-gradient(135deg,#16203A,#2A1530);display:grid;place-items:center;padding:20px;overflow:hidden}
.cv-film-schermo p{margin:0;max-width:30ch;font-weight:600;line-height:1.4}
.cv-film-barra{position:absolute;left:0;right:0;bottom:0;height:5px;background:rgba(255,255,255,.15)}
.cv-film-barra u{display:block;height:100%;width:0;background:#FFB547;text-decoration:none}
.cv-film-conto{margin:14px 0 12px;color:#B4BED3}
.cv-film-conto b{color:#EEF3FF}
.cv-film-chiudi{padding:9px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:transparent;color:#EEF3FF;font:inherit;font-weight:600;cursor:pointer}
.cv-film-chiudi.pieno{background:#EEF3FF;color:#05070D;border-color:#EEF3FF}
.cv-film-chiudi[disabled]{opacity:.45;cursor:default}
.cv-sec:focus-visible,.cv-film-chiudi:focus-visible{outline:2px solid #3DF5A6;outline-offset:2px}`;
  document.head.appendChild(stile);

  window.CortexVite = { REGOLE, GOOGLE, stato, usa, puoGiocare, puoVideo, guardaVideo, preparaVideo: () => { chiediOfferta(); avvisaVideo(); }, doveStudiare, fineParita, disegna, html };
})();
