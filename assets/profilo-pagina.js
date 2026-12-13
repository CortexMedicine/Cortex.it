/* Cortex: pagina Profilo. Tesserino (avatar, nome, livello, exp) ed editor dell'avatar, che si apre in una finestra
   da «Personalizza l'avatar», che apre una pagina nuova: profilo.html?personalizza (anche profilo.html#personalizza). La logica di exp, livelli e oggetti sta in profilo.js;
   i disegni in avatar.js; «Accudisci il tuo avatar» in cura.js. */
(function () {
  'use strict';
  function avvia() {
    const P = window.CortexProfilo, AV = window.CortexAvatar;
    if (!P || !AV) return;
    const $ = s => document.querySelector(s);
    const esc = P.esc, fmt = P.fmt;
    const LUCCHETTO = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5" fill="currentColor"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

    // le schede dell'editor: ognuna raccoglie una o piu' parti dell'avatar
    const SCHEDE = [
      { id: 'creatura', nome: 'Creatura', gruppi: ['specie'] },
      { id: 'pelle', nome: 'Pelle', gruppi: ['pelle'] },
      { id: 'viso', nome: 'Occhi', gruppi: ['occhi', 'luce', 'sopracciglia'] },
      { id: 'capelli', nome: 'Capelli', gruppi: ['capelli', 'tinta'] },
      { id: 'bocca', nome: 'Naso e bocca', gruppi: ['naso', 'bocca', 'barba'] },
      { id: 'segni', nome: 'Tatuaggi e visori', gruppi: ['tatuaggio', 'occhiali', 'viso'] },
      { id: 'vestiti', nome: 'Vestiti', gruppi: ['vestito', 'colore', 'collo'] },
      { id: 'testa', nome: 'Elmi e ali', gruppi: ['testa', 'dietro'] },
      { id: 'spille', nome: 'Spille', spille: true },
      { id: 'sfondo', nome: 'Sfondo', gruppi: ['sfondo'] }
    ];
    const cat = id => P.CATEGORIE.find(c => c.id === id);
    let scheda = 'creatura';
    let prova = null;          // oggetto bloccato che stai provando: {cat, id} (non viene salvato)
    const vistoLv = P.livelloVisto();   // gli oggetti di livello piu' alto di questo sono nuovi per te
    const eNuovo = (o, lv) => !!(o.lv && o.lv > vistoLv && o.lv <= lv);

    const stato = () => P.riassunto();
    const conProva = a => !prova ? a : Object.assign({}, a, prova.cat === 'specie' ? cambioCreatura(a, prova.id) : { [prova.cat]: prova.id });

    /* ---------- creature ---------- */
    // Ogni creatura porta tutti i pezzi. Di occhi, sopracciglia, naso e bocca il primo dell'elenco vuol dire "della creatura":
    // gli occhi a fessura del drago, i denti del teschio, il viso di luce del robot. Ogni altra scelta li sostituisce.
    const PROPRI = { occhi: 'occhi', sopracciglia: 'sopra', naso: 'naso', bocca: 'bocca' };
    const specieDi = a => AV.SPECIE.find(x => x.id === a.specie) || AV.SPECIE[0];
    const haSuo = (sp, k) => typeof sp[PROPRI[k]] === 'function';
    const K_RICORDO = 'cortex-avatar-ricordo-v1';
    let ricordo = {};
    try { ricordo = JSON.parse(localStorage.getItem(K_RICORDO) || '{}') || {}; } catch (e) { ricordo = {}; }
    // Cambiando creatura si parte dal suo aspetto: i pezzi che ha di suoi tornano "della creatura", e chi nasce senza capelli resta senza.
    // Quello che avevi lo ricordo: torna quando scegli di nuovo una creatura che non ne ha di suoi. Poi ogni pezzo si cambia come sempre.
    function cambioCreatura(a, idNuova, segna) {
      const nuova = AV.SPECIE.find(x => x.id === idNuova) || AV.SPECIE[0], vecchia = specieDi(a), cfg = { specie: nuova.id }, mem = Object.assign({}, ricordo);
      Object.keys(PROPRI).forEach(k => {
        const primo = cat(k).lista[0].id;
        if (haSuo(nuova, k) && !haSuo(vecchia, k)) { if (a[k] !== primo) mem[k] = a[k]; cfg[k] = primo; }
        else if (!haSuo(nuova, k) && haSuo(vecchia, k) && a[k] === primo && mem[k]) cfg[k] = mem[k];
      });
      if (nuova.calvo && !vecchia.calvo) { if (a.capelli !== 'c-calvo') mem.capelli = a.capelli; cfg.capelli = 'c-calvo'; }
      else if (!nuova.calvo && vecchia.calvo && a.capelli === 'c-calvo' && mem.capelli) cfg.capelli = mem.capelli;
      if (segna) { ricordo = mem; try { localStorage.setItem(K_RICORDO, JSON.stringify(mem)); } catch (e) {} }
      return cfg;
    }

    /* ---------- tesserino ---------- */
    function disegnaTessera() {
      const r = stato(), a = conProva(r.avatar);
      $('#t-foto').innerHTML = AV.svg(a, { titolo: 'Il tuo avatar' });          // sul tesserino l'avatar si vede a mezzo busto
      const grande = $('#ed-anteprima'); if (grande) grande.innerHTML = AV.svg(a, { titolo: 'Come sarà il tuo avatar' });     // e cosi' nella finestra dell'editor
      $('#t-liv').textContent = 'Livello ' + r.livello;
      $('#t-titolo').textContent = r.titolo;
      $('#t-barra').style.width = (r.frazione * 100).toFixed(1) + '%';
      $('#t-exp').innerHTML = `Mancano <b>${fmt(r.mancano)} exp</b> al livello ${r.livello + 1}`;
      const oggi = $('#t-oggi');
      // con un piano nell'Agenda l'obiettivo di oggi e' il piano: si vede a che punto sei e il riquadro porta li'
      oggi.innerHTML = r.piano ? `<a href="agenda.html">${r.piano.chiuso ? 'Fatto' : `${fmt(r.piano.f)}<small> / ${fmt(r.piano.n)}</small>`}</a>` : r.obiettivoFatto ? 'Fatto' : `${fmt(r.expOggi)}<small> / ${r.obiettivo}</small>`;
      oggi.previousElementSibling.textContent = r.piano ? 'Piano di oggi' : 'Obiettivo di oggi';
      oggi.classList.toggle('fatto', r.obiettivoFatto);
      $('#t-serie').textContent = r.serie;
      $('#t-tot').textContent = fmt(r.tot);
      const nome = $('#t-nome');
      if (document.activeElement !== nome) nome.value = r.nome;
      disegnaDati(r);
      // matricola e "codice a barre": quella che hai scritto tu; se non l'hai scritta, un numero inventato
      // che nasce dal codice casuale di questo dispositivo, solo per bellezza (e i lettori di schermo lo saltano)
      const d = r.dati || {}, hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
      const h = hash(d.matricola || r.dev), matr = $('#t-matricola');
      if (d.matricola) { matr.innerHTML = `<span class="solo-lettori">Matricola </span><span aria-hidden="true">MATR. </span>${esc(d.matricola)}`; matr.removeAttribute('aria-hidden'); }
      else { matr.textContent = 'MATR. ' + String(100000 + (h % 900000)); matr.setAttribute('aria-hidden', 'true'); }
      let barre = ''; for (let i = 0; i < 26; i++) { const v = (h >>> (i % 16)) & 3; barre += `<i style="width:${v === 3 ? 4 : v === 0 ? 1 : 2}px;opacity:${i % 5 === 4 ? .35 : 1}"></i>`; }
      $('#t-barre').innerHTML = barre;
      disegnaMini(r);
      // la nota compare due volte: sotto la foto del tesserino e nell'intestazione dell'editor (lo stile ne mostra una)
      [$('#t-prova'), $('#ed-prova')].forEach(nota => {
        if (!nota) return;
        if (prova) {
          const o = P.trovaOggetto(prova.cat, prova.id), manca = o.sp ? 0 : P.soglia(o.lv) - r.tot, sp = o.sp ? P.SPILLE_SPECIALI.find(x => x.id === o.sp) : null;
          nota.innerHTML = `Stai provando <b>${esc(o.nome)}</b>: si sblocca ${o.sp ? 'con la spilla «' + esc(sp ? sp.nome : '') + '»' + (sp ? ' (' + esc(sp.come.charAt(0).toLowerCase() + sp.come.slice(1)) + ')' : '') : 'al livello ' + o.lv + (manca > 0 ? ' (ancora ' + fmt(manca) + ' exp)' : '')}. <button type="button" data-prova-via>Togli</button>`;
          nota.hidden = false;
          nota.querySelector('[data-prova-via]').addEventListener('click', () => { prova = null; disegnaTutto(); });
        } else { nota.hidden = true; nota.innerHTML = ''; }
      });
    }

    /* ---------- editor ---------- */
    function disegnaSchede() {
      const lv = stato().livello;
      $('#ed-schede').innerHTML = SCHEDE.map(s => {
        const nuovi = !s.spille && s.gruppi.some(g => cat(g).lista.some(o => eNuovo(o, lv)));
        return `<button type="button" class="ed-scheda${nuovi ? ' ha-nuovo' : ''}" role="tab" id="scheda-${s.id}" data-scheda="${s.id}" aria-selected="${s.id === scheda}" aria-controls="ed-corpo" tabindex="${s.id === scheda ? 0 : -1}">${esc(s.nome)}${nuovi ? '<span class="solo-lettori"> (oggetti nuovi)</span>' : ''}</button>`;
      }).join('');
      $('#ed-corpo').setAttribute('aria-labelledby', 'scheda-' + scheda);
    }
    // quando una scelta non si vede, lo dico: sotto un elmo chiuso, o per il naso delle creature che tengono il loro
    function nascosta(idCat, a) {
      const sp = specieDi(a), el = AV.TESTA_ACC.find(x => x.id === (a.testa || '')) || {};
      const sotto = ['specie', 'pelle', 'capelli', 'tinta', 'occhi', 'sopracciglia', 'naso', 'bocca', 'barba', 'tatuaggio', 'occhiali', 'viso'];
      if (el.tutto && sotto.indexOf(idCat) >= 0) return 'Con «' + el.nome + '» in testa questa parte resta nascosta.';
      // i pezzi che con altri si scontrano e non si vedono (vedi «convivenze» in avatar.js)
      const via = AV.conflitti ? AV.conflitti(a) : {};
      if (via[idCat]) return via[idCat];
      if (idCat === 'naso' && sp.nasoFisso) return sp.anello ? 'La creatura «' + sp.nome + '» tiene il suo naso: puoi solo aggiungere l\'anello.' : 'La creatura «' + sp.nome + '» non ha naso.';
      return '';
    }
    function gruppoHtml(idCat, r) {
      const c = cat(idCat), a = r.avatar;
      const scelto = a[idCat] || '';
      const perche = nascosta(idCat, a);
      const pelato = !!specieDi(a).senzaCapelli;                    // l'alieno: i capelli non si scelgono
      if (pelato && idCat === 'capelli') return `<div class="ed-gruppo"><h3>${esc(c.nome)}</h3><p class="ed-nota">La creatura «${esc(specieDi(a).nome)}» non ha capelli: qui non c'è niente da scegliere.</p></div>`;
      // i connotati che la creatura non lascia cambiare (con quelli scelti si scontrerebbe): solo la nota, niente da scegliere
      const fisso = AV.fissi ? AV.fissi(a)[idCat] : '';
      if (fisso) return `<div class="ed-gruppo"><h3>${esc(c.nome)}</h3><p class="ed-nota">${esc(fisso)}</p></div>`;
      const titolo = `<h3>${esc(pelato && idCat === 'tinta' ? (specieDi(a).senzaBarba ? 'Colore delle sopracciglia' : 'Colore di sopracciglia e barba') : c.nome)}</h3>` + (perche ? `<p class="ed-nota">${esc(perche)}</p>` : '');
      // la pelle: i colori con il loro nome, prima quelli naturali (dal piu' chiaro al piu' scuro), poi quelli di fantasia
      if (idCat === 'pelle') {
        const chiarezza = x => { const h = String(x.c || '').replace('#', ''), n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16) || 0; return .299 * (n >> 16 & 255) + .587 * (n >> 8 & 255) + .114 * (n & 255); };
        const voce = o => {
          const ok = P.disponibile(o, r.livello), fondo = o.g ? 'linear-gradient(135deg,' + o.g.map(x => x[1] + ' ' + Math.round(x[0] * 100) + '%').join(',') + ')' : o.c;
          return `<button type="button" class="pelle-voce${ok ? '' : ' bloccato'}${eNuovo(o, r.livello) ? ' nuovo' : ''}" data-cat="pelle" data-id="${esc(o.id)}" aria-pressed="${scelto === o.id}"${ok ? '' : ` aria-label="${esc(o.nome)}, si sblocca al livello ${o.lv}"`}>` +
            `<span class="campione" style="--c:${fondo}" aria-hidden="true">${ok ? '' : `<span class="cam-liv">${o.lv}</span>`}</span><span class="pelle-nome">${esc(o.nome)}</span></button>`;
        };
        const naturali = c.lista.filter(o => /^p\d+$/.test(o.id)).sort((x, y) => chiarezza(y) - chiarezza(x)), fantasia = c.lista.filter(o => !/^p\d+$/.test(o.id));
        return `<div class="ed-gruppo">${titolo}<p class="ed-nota">Vale per ogni creatura: il drago, il teschio e il robot la mescolano con squame, osso e metallo.</p>` +
          `<h4 class="pelle-titolo">Naturali</h4><div class="pelle-griglia">${naturali.map(voce).join('')}</div>` +
          `<h4 class="pelle-titolo">Di fantasia</h4><div class="pelle-griglia">${fantasia.map(voce).join('')}</div></div>`;
      }
      if (c.campioni) {
        return `<div class="ed-gruppo">${titolo}<div class="campioni">` + c.lista.map(o => {
          const ok = P.disponibile(o, r.livello);
          const fondo = o.g ? 'linear-gradient(135deg,' + o.g.map(x => x[1] + ' ' + Math.round(x[0] * 100) + '%').join(',') + ')' : o.c;
          return `<button type="button" class="campione${ok ? '' : ' bloccato'}${eNuovo(o, r.livello) ? ' nuovo' : ''}" style="--c:${fondo}" data-cat="${idCat}" data-id="${esc(o.id)}" aria-pressed="${scelto === o.id}" aria-label="${esc(o.nome)}${ok ? '' : ', si sblocca al livello ' + o.lv}" title="${esc(o.nome)}${ok ? '' : ' · livello ' + o.lv}">${ok ? '' : `<span class="cam-liv">${o.lv}</span>`}</button>`;
        }).join('') + '</div></div>';
      }
      // il naso del teschio e del drago resta il loro: si sceglie solo se aggiungere l'anello
      const sp = specieDi(a), lista = idCat === 'naso' && sp.nasoFisso && sp.anello ? c.lista.filter((o, i) => i === 0 || o.id === 'n-anello') : c.lista;
      const premuto = lista.some(o => o.id === scelto) ? scelto : lista[0].id;
      return `<div class="ed-gruppo">${titolo}<div class="ed-griglia">` + lista.map(o => {
        const ok = P.disponibile(o, r.livello);
        const inProva = prova && prova.cat === idCat && prova.id === o.id;
        const foto = AV.svg(Object.assign({}, a, idCat === 'specie' ? cambioCreatura(a, o.id) : { [idCat]: o.id }), { taglio: c.viso ? 'viso' : 'busto' });
        // il primo di occhi, sopracciglia, naso e bocca e' quello della creatura, quando ne ha uno suo
        const nome = PROPRI[idCat] && o === c.lista[0] && haSuo(specieDi(a), idCat) ? 'Da ' + specieDi(a).nome.toLowerCase() : o.nome;
        return `<button type="button" class="ogg${ok ? '' : ' bloccato'}${inProva ? ' in-prova' : ''}" data-cat="${idCat}" data-id="${esc(o.id)}" aria-pressed="${ok && premuto === o.id}"${ok ? '' : ` aria-label="${esc(o.nome)}, si sblocca ${o.sp ? 'con una spilla del minigioco' : 'al livello ' + o.lv}: toccalo per provarlo"`}>` +
          `<span class="ogg-foto">${foto}</span><span class="ogg-nome">${esc(nome)}</span>${ok ? (eNuovo(o, r.livello) ? '<span class="ogg-nuovo">Nuovo</span>' : '') : `<span class="ogg-liv">${LUCCHETTO}${o.sp ? 'Spilla' : 'Liv. ' + o.lv}</span>`}</button>`;
      }).join('') + '</div></div>';
    }
    function spilleHtml(r) {
      const tutte = P.spille(), prese = tutte.filter(s => s.presa);
      const indosso = (r.avatar.spille || []).map(s => s.id);
      if (!prese.length) {
        return `<div class="ed-vuoto">Non hai ancora spille. La prima arriva dopo ${P.SPILLA_ESERCIZI} esercizi in un corso: più sotto vedi a che punto sei in ognuno.</div>`;
      }
      return `<div class="ed-gruppo"><h3>Le tue spille · ne puoi appuntare fino a tre</h3><div class="ed-spille">` + prese.map(s =>
        `<button type="button" class="spilla-scelta" data-spilla="${esc(s.id)}" aria-pressed="${indosso.indexOf(s.id) >= 0}"><span class="orbo" style="--c:${esc(s.c)}">${esc(s.s)}</span><span>${esc(s.nome)}</span></button>`).join('') + '</div></div>';
    }
    // l'avatar in piccolo accanto alle schede (sul telefono resta in vista mentre scegli): il viso da vicino,
    // oppure tutto il busto quando stai scegliendo qualcosa che sta piu' in basso
    function disegnaMini(r) {
      const mini = $('#ed-mini'); if (!mini) return;
      const busto = scheda === 'vestiti' || scheda === 'testa' || scheda === 'spille' || scheda === 'creatura' || scheda === 'sfondo';
      mini.innerHTML = AV.svg(conProva((r || stato()).avatar), { taglio: busto ? 'busto' : 'viso' });
    }
    function disegnaCorpo() {
      const r = stato(), s = SCHEDE.find(x => x.id === scheda);
      $('#ed-corpo').innerHTML = s.spille ? spilleHtml(r) : s.gruppi.map(g => gruppoHtml(g, r)).join('');
    }
    function scegliScheda(id, fuoco) {
      if (!SCHEDE.some(s => s.id === id)) return;
      scheda = id; disegnaSchede(); disegnaCorpo(); disegnaMini();
      const b = $('#scheda-' + id);
      // cambiando scheda l'elenco riparte dall'inizio: la finestra scorre fin sotto la sua testata (sul telefono, sotto le schede che restano in alto)
      const cima = $('#ed-cima'), corpo = $('#ed-corpo'), fin = document.getElementById('ed-dialogo');
      if (cima && corpo && fin && fin.open) {
        const sopra = getComputedStyle(cima).position === 'sticky' ? cima : fin.querySelector('.ed-testa');
        const sotto = sopra.getBoundingClientRect().bottom, inizio = corpo.getBoundingClientRect().top;
        if (inizio < sotto) fin.scrollBy({ top: inizio - sotto - 8, behavior: 'instant' });
      }
      if (b) { if (fuoco) b.focus({ preventScroll: true }); centra(b); }
    }
    // porta la scheda scelta al centro della striscia, senza muovere la pagina
    function centra(b) {
      const striscia = $('#ed-schede');
      if (striscia.scrollWidth <= striscia.clientWidth + 1) return;
      const a = striscia.getBoundingClientRect(), r = b.getBoundingClientRect();
      const meta = r.left - a.left + striscia.scrollLeft + r.width / 2 - striscia.clientWidth / 2;
      const liscio = !(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
      striscia.scrollTo({ left: Math.max(0, meta), behavior: liscio ? 'smooth' : 'instant' });
    }
    $('#ed-schede').addEventListener('click', e => { const b = e.target.closest('[data-scheda]'); if (b) scegliScheda(b.dataset.scheda); });
    $('#ed-schede').addEventListener('keydown', e => {
      const i = SCHEDE.findIndex(s => s.id === scheda); let n = -1;
      if (e.key === 'ArrowRight') n = (i + 1) % SCHEDE.length; else if (e.key === 'ArrowLeft') n = (i - 1 + SCHEDE.length) % SCHEDE.length;
      else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = SCHEDE.length - 1;
      if (n >= 0) { e.preventDefault(); scegliScheda(SCHEDE[n].id, true); }
    });
    $('#ed-corpo').addEventListener('click', e => {
      const sp = e.target.closest('[data-spilla]');
      if (sp) {
        const r = stato(), id = sp.dataset.spilla;
        let lista = (r.avatar.spille || []).slice();
        if (lista.some(x => x.id === id)) lista = lista.filter(x => x.id !== id);
        else { const s = P.spille().find(x => x.id === id); if (s) lista.push({ id: s.id, s: s.s, c: s.c }); if (lista.length > 3) lista.shift(); }
        P.impostaAvatar({ spille: lista }); disegnaTutto(sp.dataset.spilla, 'spilla');
        return;
      }
      const b = e.target.closest('[data-cat]'); if (!b) return;
      const idCat = b.dataset.cat, id = b.dataset.id, o = P.trovaOggetto(idCat, id), r = stato();
      if (!o) return;
      if (P.disponibile(o, r.livello)) { if (prova && prova.cat === idCat) prova = null; P.impostaAvatar(idCat === 'specie' ? cambioCreatura(r.avatar, id, true) : { [idCat]: id }); }
      else prova = (prova && prova.cat === idCat && prova.id === id) ? null : { cat: idCat, id };
      disegnaTutto(id, idCat);
    });
    $('#ed-casuale').addEventListener('click', () => {
      const r = stato(), cfg = {};
      P.CATEGORIE.forEach(c => {
        const liberi = c.lista.filter(o => P.disponibile(o, r.livello));
        // barba, occhiali e accessori: piu' spesso niente che qualcosa
        const pochi = ['barba', 'occhiali', 'collo', 'viso', 'testa', 'tatuaggio', 'dietro'].indexOf(c.id) >= 0;
        cfg[c.id] = pochi && Math.random() < .6 ? '' : liberi[Math.floor(Math.random() * liberi.length)].id;
      });
      // vestito e sfondo dello stesso colore si confondono: in quel caso cambio il colore del vestito
      const uguali = { 'f-fitc': 'k-menta', 'f-dapi': 'k-blu', 'f-tritc': 'k-rosa' };
      if (uguali[cfg.sfondo] === cfg.colore) cfg.colore = 'k-nero';
      prova = null; P.impostaAvatar(cfg); disegnaTutto();
    });

    /* ---------- nome ---------- */
    let attesaNome = 0;
    $('#t-nome').addEventListener('input', e => { clearTimeout(attesaNome); const v = e.target.value; attesaNome = setTimeout(() => P.impostaNome(v), 300); });
    $('#t-nome').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
    $('#t-nome').addEventListener('blur', e => { clearTimeout(attesaNome); e.target.value = P.impostaNome(e.target.value); });

    /* ---------- i dati del tesserino: matricola, anno, universita', corso, sogno ---------- */
    // si scrivono in un modulo che si apre dentro il tesserino: la tessera cambia mentre scrivi
    const modulo = $('#t-form'), apriModulo = $('#t-modifica'), CAMPI = ['matricola', 'anno', 'ateneo', 'corso', 'sogno'];
    const MATITA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M13.5 6.5l4 4" stroke="currentColor" stroke-width="2"/></svg>';
    const PIU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
    modulo.elements.anno.innerHTML = '<option value="">Non indicato</option>' + P.ANNI.map(([id, n]) => `<option value="${esc(id)}">${esc(n)}</option>`).join('');
    function disegnaDati(r) {
      const d = r.dati || {}, anno = (P.ANNI.find(a => a[0] === d.anno) || [])[1] || '', righe = [];
      const studio = [anno, d.corso].filter(Boolean).join(' · ');
      if (studio) righe.push(`<p class="ti-studio">${esc(studio)}</p>`);
      if (d.ateneo) righe.push(`<p class="ti-ateneo">${esc(d.ateneo)}</p>`);
      if (d.sogno) righe.push(`<p class="ti-sogno"><span>Sogno:</span> ${esc(d.sogno)}</p>`);
      const info = $('#t-info'); info.innerHTML = righe.join(''); info.hidden = !righe.length;
      const pieno = !!(righe.length || d.matricola);
      apriModulo.innerHTML = pieno ? MATITA + 'Modifica i dati' : PIU + 'Aggiungi matricola, anno e università';
      apriModulo.classList.toggle('pieno', pieno);
      // i campi seguono il profilo (un'altra scheda, un azzeramento), tranne quello in cui stai scrivendo
      CAMPI.forEach(k => { const el = modulo.elements[k]; if (document.activeElement !== el) el.value = d[k] || ''; });
    }
    let attesaDati = 0;
    function salvaDati() {
      clearTimeout(attesaDati);
      const cfg = {}; CAMPI.forEach(k => { cfg[k] = modulo.elements[k].value; });
      P.impostaDati(cfg); disegnaTessera();
    }
    function moduloAperto(si) {
      modulo.hidden = !si; apriModulo.hidden = si; apriModulo.setAttribute('aria-expanded', String(si));
      // aperto, il tesserino e' piu' alto dello schermo: sul computer smette di restare fermo mentre scorri
      $('.pf-col-tessera').classList.toggle('modifica', si);
      if (si) modulo.elements.matricola.focus(); else apriModulo.focus();
    }
    apriModulo.addEventListener('click', () => moduloAperto(true));
    modulo.addEventListener('input', e => { if (!e.target.name) return; clearTimeout(attesaDati); attesaDati = setTimeout(salvaDati, e.target.tagName === 'SELECT' ? 0 : 250); });
    modulo.addEventListener('focusout', e => { if (e.target.name) salvaDati(); });          // uscendo da un campo, il testo si sistema (spazi, maiuscole)
    modulo.addEventListener('submit', e => { e.preventDefault(); salvaDati(); moduloAperto(false); });
    modulo.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); salvaDati(); moduloAperto(false); } });

    /* ---------- sotto: prossimi oggetti, spille, regole ---------- */
    function disegnaProssimi() {
      const r = stato();
      const tutti = P.oggettiDeiLivelli(r.livello + 1, 999);
      const livelli = []; tutti.forEach(o => { let g = livelli.find(x => x.lv === o.lv); if (!g) livelli.push(g = { lv: o.lv, ogg: [] }); g.ogg.push(o); });
      const el = $('#pf-prossimi');
      const t = $('#pf-prossimi-t');
      if (t) t.textContent = livelli.length ? `Livello ${livelli[0].lv} tra ${fmt(P.soglia(livelli[0].lv) - r.tot)} exp: ${livelli[0].ogg.length === 1 ? 'un pezzo nuovo per l\'avatar' : livelli[0].ogg.length + ' pezzi nuovi per l\'avatar'}` : 'Hai sbloccato tutto';
      if (!livelli.length) { el.innerHTML = '<li><p>Hai sbloccato tutto quello che c\'è: complimenti. Altri oggetti arriveranno.</p></li>'; return; }
      el.innerHTML = livelli.slice(0, 4).map((g, i) => {
        const manca = P.soglia(g.lv) - r.tot;
        // un'acconciatura in arrivo si mostra su una testa che puo' portarla: se il tuo avatar e' un alieno, su un umano con i tuoi colori
        const base = o => o.cat === 'capelli' && specieDi(r.avatar).senzaCapelli ? Object.assign({}, r.avatar, cambioCreatura(r.avatar, 's-umano')) : r.avatar;
        const foto = g.ogg.slice(0, 3).map(o => { const c = cat(o.cat); return `<span title="${esc(o.nome)}">${AV.svg(Object.assign({}, base(o), o.cat === 'specie' ? cambioCreatura(r.avatar, o.id) : { [o.cat]: o.id }), { taglio: c.viso || c.campioni ? 'viso' : 'busto' })}</span>`; }).join('');
        return `<li class="${i === 0 ? 'vicino' : ''}"><div class="pf-pr-testa"><b>Livello ${g.lv}</b><span>tra ${fmt(manca)} exp</span></div><div class="pf-pr-foto">${foto}</div><p>${g.ogg.map(o => esc(o.nome)).join(', ')}</p></li>`;
      }).join('');
    }
    let spilleAperte = false;
    function disegnaSpille() {
      $('#pf-soglia').textContent = P.SPILLA_ESERCIZI;
      // prima quelle ottenute, poi quelle a cui manca meno; le altre si aprono con un pulsante
      const tutte = P.spille().slice().sort((a, b) => (b.presa - a.presa) || ((b.fatti || 0) - (a.fatti || 0)));
      const avviate = tutte.filter(s => s.presa || s.fatti > 0).length, prese = tutte.filter(s => s.presa).length;
      const t = $('#pf-spille-t'); if (t) t.textContent = prese ? `${prese} su ${tutte.length}: una per ogni corso, più quelle speciali` : `0 su ${tutte.length}: una per ogni corso, più quelle speciali`;
      const quante = spilleAperte ? tutte.length : Math.max(6, Math.min(avviate, 12));
      $('#pf-spille').innerHTML = tutte.slice(0, quante).map(s => {
        const orbo = `<span class="orbo${s.presa ? '' : ' spento'}" style="--c:${esc(s.c)}">${esc(s.s)}</span>`;
        let sotto;
        if (s.presa) sotto = '<small>Spilla ottenuta</small>';
        else if (s.corso) sotto = `<small>${s.fatti} di ${s.servono} esercizi</small><div class="pf-barra" aria-hidden="true"><i style="width:${Math.round(100 * s.fatti / s.servono)}%"></i></div>`;
        else sotto = `<small>${esc(s.come)}</small>`;
        const dentro = `${orbo}<span class="pf-spilla-t"><b>${esc(s.nome)}</b>${sotto}</span>`;
        return `<li>${s.href ? `<a class="pf-spilla${s.presa ? ' presa' : ''}" href="${esc(s.href)}">${dentro}</a>` : `<div class="pf-spilla${s.presa ? ' presa' : ''}">${dentro}</div>`}</li>`;
      }).join('');
      let b = $('#pf-spille-tutte');
      if (quante >= tutte.length && !spilleAperte) { if (b) b.remove(); return; }
      if (!b) {
        b = document.createElement('button'); b.type = 'button'; b.id = 'pf-spille-tutte'; b.className = 'btn-vetro piccolo pf-spille-tutte';
        b.addEventListener('click', () => { spilleAperte = !spilleAperte; disegnaSpille(); });
        $('#pf-spille').after(b);
      }
      b.textContent = spilleAperte ? 'Mostra meno' : 'Mostra tutte le ' + tutte.length + ' spille';
      b.setAttribute('aria-expanded', String(spilleAperte));
    }
    function disegnaRegole() {
      const E = P.EXP;
      const righe = [
        ['Domanda nuova, risposta giusta', E.quizNuovaGiusta],
        ['Errore corretto: sbagliata prima, giusta adesso', E.quizErroreCorretto],
        ['Domanda consolidata: due risposte giuste di fila', E.quizConsolidata],
        ['Domanda nuova, risposta sbagliata', E.quizNuovaSbagliata],
        ['Flashcard in scadenza che sapevi', 'da ' + (E.flashSaputa + 1) + ' a ' + (E.flashSaputa + 4)],
        ['Domanda aperta, secondo i punti chiave coperti', 'fino a ' + (E.apertaBase + E.apertaPunti)],
        ['Caso clinico o confronto completato', 'fino a ' + (E.casoBase + E.casoPunti)],
        ['Simulazione da 30 domande superata', 'da ' + (15 + E.esameSuperato) + ' a ' + (15 + E.esameSuperato + E.esame24 + E.esame27 + E.esameLode)],
        ['Obiettivo del giorno: ' + E.obiettivo + ' exp', 'da ' + (E.bonusObiettivo + E.bonusSerie) + ' a ' + (E.bonusObiettivo + E.bonusSerie * E.serieMax)],
        ['Piano di oggi chiuso nell\'Agenda: vale anche come obiettivo del giorno', E.piano],
        ['Missione del giorno (sono tre: due di studio, una in Corsa in corsia)', P.MISS.exp],
        ['Tutte e tre le missioni di oggi', P.MISS.tutte],
        ['Moltiplicatore di «Accudisci il tuo avatar»: dalla prima cura, la media delle cinque barre moltiplica tutta l\'exp', 'da ×0,5 a ×1,25']
      ];
      $('#pf-regole').innerHTML = righe.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${typeof b === 'number' ? '+' + b : esc(b)}</td></tr>`).join('');
    }
    function azzera() {
      const box = $('#pf-azzera');
      box.innerHTML = '<p>Vuoi cancellare avatar, nome, dati del tesserino, exp, spille e scorte di «Accudisci»? I progressi nei corsi restano. L\'operazione non si può annullare.</p><button type="button" class="btn-vetro piccolo pericolo" id="pf-azzera-si">Sì, azzera il profilo</button><button type="button" class="btn-vetro piccolo" id="pf-azzera-no">Annulla</button>';
      const ripristina = () => { box.innerHTML = '<button type="button" class="btn-vetro piccolo" id="pf-azzera-chiedi">Azzera il profilo</button>'; $('#pf-azzera-chiedi').addEventListener('click', azzera); };
      $('#pf-azzera-no').addEventListener('click', ripristina);
      $('#pf-azzera-si').addEventListener('click', () => { P.azzera(); try { if (window.CortexCura) window.CortexCura.azzera(); } catch (e) {} prova = null; ripristina(); disegnaTutto(); });
      $('#pf-azzera-si').focus();
    }
    $('#pf-azzera-chiedi').addEventListener('click', azzera);

    /* ---------- la finestra dell'editor ---------- */
    const dialogo = $('#ed-dialogo'), apriEd = $('#t-personalizza');
    // l'altezza vera della testata della finestra: sotto ci si attaccano le schede (sul telefono) e l'anteprima (sul computer)
    const testata = () => { if (dialogo && dialogo.open) dialogo.style.setProperty('--ed-testa', dialogo.querySelector('.ed-testa').offsetHeight + 'px'); };
    if (dialogo && window.ResizeObserver) new ResizeObserver(testata).observe(dialogo.querySelector('.ed-testa')); else window.addEventListener('resize', testata);
    function apriEditor() {
      if (!dialogo || dialogo.open) return;
      if (typeof dialogo.showModal === 'function') dialogo.showModal(); else dialogo.setAttribute('open', '');
      document.documentElement.classList.add('ed-aperto'); testata();
      disegnaSchede(); disegnaTutto(); dialogo.scrollTop = 0;
      const b = $('#scheda-' + scheda); if (b) { b.focus({ preventScroll: true }); centra(b); }
    }
    function chiudiEditor() {
      if (!dialogo || !dialogo.open) return;
      if (typeof dialogo.close === 'function') dialogo.close(); else { dialogo.removeAttribute('open'); chiuso(); }
    }
    function chiuso() {
      document.documentElement.classList.remove('ed-aperto');
      if (prova) { prova = null; disegnaTutto(); }
      // l'indirizzo torna quello del profilo (ricaricando, la finestra non si riapre) e la pagina torna dove stava prima di entrare
      if (location.hash === '#personalizza' || conEditor()) try { history.replaceState(null, '', location.pathname + senzaEditor()); } catch (e) {}
      let y = null; try { y = sessionStorage.getItem(DA_DOVE); sessionStorage.removeItem(DA_DOVE); } catch (e) {}
      if (y != null && isFinite(+y)) { const h = document.documentElement, b = h.style.scrollBehavior; h.style.scrollBehavior = 'auto'; window.scrollTo(0, +y); h.style.scrollBehavior = b; }
      if (apriEd) apriEd.focus({ preventScroll: true });
    }
    /* «Personalizza l'avatar» apre una pagina nuova (conta come una visita): profilo.html?personalizza, che apre subito la finestra.
       Nell'anteprima l'indirizzo perde la parte dopo il «?»: per questo c'e' anche #personalizza, che apre la finestra come prima. */
    const DA_DOVE = 'cortex-editor-da';
    function conEditor() { try { return new URLSearchParams(location.search).has('personalizza'); } catch (e) { return false; } }
    function senzaEditor() { try { const q = new URLSearchParams(location.search); q.delete('personalizza'); const t = q.toString(); return t ? '?' + t : ''; } catch (e) { return ''; } }
    function vaiEditor(sostituisci) {
      try { sessionStorage.setItem(DA_DOVE, String(Math.round(window.scrollY))); } catch (e) {}
      const u = new URL('profilo.html?personalizza#personalizza', document.baseURI).href;
      if (window.__anteprimaVai) window.__anteprimaVai(u); else if (sostituisci) location.replace(u); else location.href = u;
    }
    if (dialogo) {
      apriEd.addEventListener('click', () => vaiEditor(false));
      $('#ed-fatto').addEventListener('click', chiudiEditor);
      dialogo.addEventListener('close', chiuso);
      // un clic sullo sfondo scuro (fuori dalla finestra) chiude
      dialogo.addEventListener('click', e => { if (e.target === dialogo) chiudiEditor(); });
      // un collegamento a #personalizza dentro questa stessa pagina: anche cosi' si passa da una pagina nuova
      window.addEventListener('hashchange', () => { if (location.hash === '#personalizza' && !dialogo.open) vaiEditor(true); });
    }

    // dopo una scelta ridisegno tutto e rimetto il fuoco sul pulsante appena usato
    function disegnaTutto(id, idCat) {
      disegnaTessera(); disegnaCorpo(); disegnaProssimi(); disegnaSpille();
      if (id) {
        const sel = idCat === 'spilla' ? `[data-spilla="${CSS.escape(id)}"]` : `[data-cat="${idCat}"][data-id="${CSS.escape(id)}"]`;
        const b = $('#ed-corpo').querySelector(sel); if (b) b.focus({ preventScroll: true });
      }
    }

    // la fascia olografica del tesserino segue il puntatore
    const tessera = $('#tessera');
    if (window.matchMedia && matchMedia('(pointer:fine)').matches) {
      tessera.addEventListener('pointermove', e => { const r = tessera.getBoundingClientRect(); tessera.style.setProperty('--mx', ((e.clientX - r.left) / r.width).toFixed(3)); });
      tessera.addEventListener('pointerleave', () => tessera.style.removeProperty('--mx'));
    }
    // se l'exp cambia in un'altra scheda (per esempio stai studiando), il profilo si aggiorna
    window.addEventListener('storage', e => { if (!e.key || e.key === 'cortex-profilo-v1') { disegnaSchede(); disegnaTutto(); } });
    P.su('exp', () => { disegnaSchede(); disegnaTutto(); });
    window.addEventListener('pageshow', e => { if (e.persisted) { disegnaSchede(); disegnaTutto(); } });
    // quando lasci la pagina, gli oggetti visti non sono piu' "nuovi"
    window.addEventListener('pagehide', () => P.livelloVisto(stato().livello));

    P.controllaSpille();
    disegnaSchede(); disegnaRegole(); disegnaTutto();
    if (location.hash === '#personalizza' || conEditor()) apriEditor();
  }
  // questo file puo' essere caricato prima di profilo.js: parte quando la pagina ha finito di caricare gli script
  if (window.CortexProfilo || document.readyState === 'complete') avvia(); else document.addEventListener('DOMContentLoaded', avvia);
})();
