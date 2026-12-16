/* Cortex: profilo dello studente. Exp, livelli, serie di giorni, oggetti dell'avatar.
   Senza account: tutto resta nel browser (localStorage, chiave "cortex-profilo-v1").

   Come arriva l'exp. I corsi salvano i progressi nel browser a ogni risposta (chiavi "…-allenamento-v1").
   Questo file guarda quei salvataggi: confronta quello di prima con quello nuovo e da' exp per cio' che e'
   cambiato (una risposta, una flashcard, un caso, una simulazione). Non tocca il codice dei corsi.

   Le regole premiano il ripasso fatto bene, non i clic: una domanda nuova vale piu' di una gia' consolidata,
   correggere un errore vale quasi quanto una domanda nuova, le flashcard valgono quando sono in scadenza.

   Carica dopo avatar.js. Espone window.CortexProfilo. */
(function () {
  'use strict';
  if (window.CortexProfilo) return;
  const AV = window.CortexAvatar;
  if (!AV) return;

  const K = 'cortex-profilo-v1';
  const GIORNO = 86400000;
  const RE_CORSO = /-allenamento-v1$/;
  // la versione di Cortex: classica (solo studio) o nuova (avatar e giochi). Si decide all'avvio: vedi «le due versioni di Cortex»
  let NUOVO = false, SBLOCCATO = false;

  /* ================= regole ================= */
  const EXP = {
    quizNuovaGiusta: 10, quizNuovaSbagliata: 3, quizErroreCorretto: 8, quizConsolidata: 6,
    quizRipassoLungo: 4, quizRipassoBreve: 2, quizSbagliata: 1,
    flashSaputa: 6, flashIncerta: 4, flashNonSaputa: 2, flashFuoriScadenza: 1,
    apertaBase: 4, apertaPunti: 10, apertaRipetuta: 1,
    casoBase: 8, casoPunti: 12, casoRipetuto: 2,
    esamePerDomanda: 0.5, esameSuperato: 40, esame24: 20, esame27: 20, esameLode: 20,
    obiettivo: 100, bonusObiettivo: 20, bonusSerie: 5, serieMax: 10,
    piano: 30                           // il piano di oggi dell'Agenda, chiuso tutto
  };
  const SPILLA_ESERCIZI = 100;          // esercizi fatti in un corso per avere la sua spilla
  // exp totale che serve per arrivare a un livello: 150, 450, 900, 1.500, 2.250 ...
  const soglia = L => 75 * L * (L - 1);
  function livelloDa(exp) {
    let L = Math.floor((1 + Math.sqrt(1 + 4 * Math.max(0, exp) / 75)) / 2);
    while (soglia(L + 1) <= exp) L++;
    while (L > 1 && soglia(L) > exp) L--;
    return Math.max(1, L);
  }
  const TITOLI = [[1, 'Matricola'], [3, 'Camice bianco'], [6, 'Tirocinante'], [10, 'Tesista'], [15, 'Guardia medica'],
    [20, 'Medico di reparto'], [25, 'Specialista'], [30, 'Dirigente'], [40, 'Primario'], [50, 'Luminare']];
  function titoloDi(L) { let t = TITOLI[0][1]; TITOLI.forEach(([da, nome]) => { if (L >= da) t = nome; }); return t; }

  /* ================= oggetti dell'avatar ================= */
  // spille speciali (quelle dei corsi nascono dal catalogo: una per corso)
  const SPILLE_SPECIALI = [
    { id: 'spilla:esame', nome: 'Prima simulazione superata', come: 'Supera una simulazione da almeno 15 domande', s: '18', c: '#3DF5A6' },
    { id: 'spilla:lode', nome: '30 e lode', come: 'Prendi 30 e lode in una simulazione da almeno 30 domande', s: '30L', c: '#FFC65A' },
    { id: 'spilla:serie-7', nome: 'Una settimana di fila', come: "Raggiungi l'obiettivo del giorno per 7 giorni di fila", s: '7', c: '#FF8A5B' },
    { id: 'spilla:serie-30', nome: 'Un mese di fila', come: "Raggiungi l'obiettivo del giorno per 30 giorni di fila", s: '30', c: '#FF4D9D' },
    // quelle di «Corsa in corsia»: le assegna premiGioco(), leggendo il salvataggio del minigioco
    { id: 'spilla:corsa-boss', nome: 'Primo boss battuto', come: 'Batti un boss in Corsa in corsia', s: 'B', c: '#5B8CFF' },
    { id: 'spilla:corsa-5000', nome: 'Cinque chilometri', come: 'Corri 5000 metri in una sola corsa di Corsa in corsia', s: '5K', c: '#45E6FF' },
    { id: 'spilla:corsa-album', nome: 'Tutti e dieci i boss', come: 'Batti almeno una volta tutti e dieci i boss di Corsa in corsia', s: 'X', c: '#B06BFF' },
    { id: 'spilla:corsa-laurea', nome: 'Laurea in corsia', come: 'Batti la Commissione ai 10 000 metri di Corsa in corsia', s: 'Dr', c: '#FFC65A' }
  ];
  // prefisso: come chiamare l'oggetto negli avvisi quando il suo nome da solo non basta ("Occhi felini")
  const CATEGORIE = [
    { id: 'specie', nome: 'Creatura', lista: AV.SPECIE },
    { id: 'pelle', nome: 'Pelle', lista: AV.PELLE, campioni: true },
    { id: 'capelli', nome: 'Capelli', lista: AV.CAPELLI },
    { id: 'tinta', nome: 'Colore dei capelli', lista: AV.TINTE, campioni: true },
    { id: 'occhi', nome: 'Occhi', lista: AV.OCCHI, viso: true, prefisso: 'Occhi' },
    { id: 'luce', nome: 'Luce: il colore di occhi, tatuaggi e dettagli accesi', lista: AV.LUCI, campioni: true },
    { id: 'sopracciglia', nome: 'Sopracciglia', lista: AV.SOPRACCIGLIA, viso: true },
    { id: 'naso', nome: 'Naso', lista: AV.NASI, viso: true },
    { id: 'bocca', nome: 'Bocca', lista: AV.BOCCHE, viso: true },
    { id: 'barba', nome: 'Barba', lista: AV.BARBE, viso: true },
    { id: 'tatuaggio', nome: 'Tatuaggi luminosi', lista: AV.TATUAGGI, viso: true, prefisso: 'Tatuaggio' },
    { id: 'occhiali', nome: 'Occhiali e visori', lista: AV.OCCHIALI, viso: true },
    { id: 'viso', nome: 'Sul viso', lista: AV.VISO_ACC, viso: true },
    { id: 'vestito', nome: 'Vestiti', lista: AV.VESTITI },
    { id: 'colore', nome: 'Colore dei vestiti', lista: AV.COLORI, campioni: true },
    { id: 'collo', nome: 'Al collo', lista: AV.COLLO_ACC },
    { id: 'testa', nome: 'In testa', lista: AV.TESTA_ACC },
    { id: 'dietro', nome: 'Dietro le spalle', lista: AV.DIETRO },
    { id: 'sfondo', nome: 'Sfondo', lista: AV.SFONDI }
  ];


  /* ================= utilita' ================= */
  const adesso = () => Date.now();
  const due = n => String(n).padStart(2, '0');
  function chiaveGiorno(ts) { const d = new Date(ts); return d.getFullYear() + '-' + due(d.getMonth() + 1) + '-' + due(d.getDate()); }
  // numero del giorno locale, calcolato come fanno i corsi per le scadenze delle flashcard
  function numeroGiorno(ts) { const d = new Date(ts); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / GIORNO); }
  function oggetto(raw) { try { const o = JSON.parse(raw); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
  function leggiLS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function idCasuale() { return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4); }
  const somma = o => { let n = 0; if (o) for (const k in o) n += +o[k] || 0; return n; };
  const fmt = n => String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ================= i dati del tesserino ================= */
  // matricola, anno, universita', corso di laurea, specialita' dei sogni: li scrive lo studente sulla pagina Profilo.
  // Come il nome, restano nel profilo (quindi anche nel file di "Sposta i progressi") e servono solo al tesserino.
  const ANNI = [['filtro', 'Semestre filtro'], ['1', '1° anno'], ['2', '2° anno'], ['3', '3° anno'], ['4', '4° anno'], ['5', '5° anno'], ['6', '6° anno'], ['fc', 'Fuori corso'], ['laurea', 'Laureato/a']];
  const DATI = { matricola: 12, anno: 6, ateneo: 48, corso: 48, sogno: 32 };     // campo: lunghezza massima
  function pulisciDati(d) {
    const out = {};
    if (!d || typeof d !== 'object' || Array.isArray(d)) return out;
    Object.keys(DATI).forEach(k => {
      let v = typeof d[k] === 'string' ? d[k].replace(/\s+/g, ' ').trim() : '';
      if (k === 'matricola') v = v.toUpperCase().replace(/[^A-Z0-9/.-]/g, '');    // cifre, lettere e i separatori delle matricole (M41/123)
      if (k === 'anno' && !ANNI.some(a => a[0] === v)) v = '';
      v = v.slice(0, DATI[k]).trim();
      if (v) out[k] = v;
    });
    return out;
  }

  /* ================= profilo salvato ================= */
  function vuoto() {
    return { v: 1, dev: idCasuale(), creato: adesso(), nome: '', nomeT: 0, dati: {}, datiT: 0, avatar: null, retro: {}, exp: {}, malus: {}, giorni: {}, premiati: {}, sbloccati: {}, avvisi: {}, record: { serie: 0 } };
  }
  function sistema(p) {
    if (!p || typeof p !== 'object' || p.v !== 1) return null;
    ['retro', 'exp', 'malus', 'giorni', 'premiati', 'sbloccati', 'avvisi', 'record'].forEach(k => { if (!p[k] || typeof p[k] !== 'object' || Array.isArray(p[k])) p[k] = k === 'record' ? { serie: 0 } : {}; });
    if (typeof p.dev !== 'string' || !p.dev) p.dev = idCasuale();
    if (typeof p.nome !== 'string') p.nome = '';
    p.dati = pulisciDati(p.dati); p.datiT = +p.datiT || 0;
    if (p.avatar && typeof p.avatar !== 'object') p.avatar = null;
    return p;
  }
  function leggi() { return sistema(oggetto(leggiLS(K))); }
  function salva(p) { try { localStorage.setItem(K, JSON.stringify(p)); return true; } catch (e) { return false; } }
  // il profilo c'e' sempre: alla prima volta nasce qui, con l'exp dei progressi che ci sono gia'
  function carica() {
    let p = leggi();
    if (p) return p;
    p = vuoto();
    let c = 0;
    chiaviCorsi().forEach(k => { const x = retroCorso(oggetto(leggiLS(k))); if (x > 0) { p.retro[k] = x; c += x; } });
    p.avvisi.daProgressi = c > 0 ? c : 0;       // per il messaggio di benvenuto
    salva(p);
    return p;
  }
  function chiaviCorsi() {
    const out = [];
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && RE_CORSO.test(k)) out.push(k); } } catch (e) {}
    return out;
  }

  /* ================= conti ================= */
  // malus = l'exp persa quando muore l'avatar di «Accudisci» (una voce per ogni morte, cosi' spostando i progressi non si conta due volte)
  const totale = p => Math.max(0, somma(p.retro) + somma(p.exp) - somma(p.malus));
  function expDelGiorno(p, g) { let n = 0; for (const d in p.giorni) n += +(p.giorni[d] && p.giorni[d][g]) || 0; return n; }
  /* Chi ha un piano di ripasso nell'Agenda ha come obiettivo del giorno il piano, al posto dei 100 exp. Qui si legge soltanto quello che
     l'Agenda (agenda-motore.js) tiene in "cortex-agenda-v1": gli esami, i giorni liberi e il registro dei giorni
     ({n: previsti, f: fatti, c: piano chiuso} oppure {l: 1} se non c'era niente da fare). */
  const K_AGENDA = 'cortex-agenda-v1';
  let memoAgenda = { raw: null, s: null };
  function agenda() {
    const raw = leggiLS(K_AGENDA) || '';
    if (memoAgenda.raw !== raw) { const s = oggetto(raw); memoAgenda = { raw, s: s && Array.isArray(s.esami) ? s : null }; }
    return memoAgenda.s;
  }
  function pianoDel(g) { const s = agenda(), x = s && s.giorni && s.giorni[g]; return x && typeof x === 'object' ? x : null; }
  function haPiano() { const s = agenda(), g = chiaveGiorno(adesso()); return !!s && s.esami.some(e => e && e.piano && !e.chiuso && e.data >= g); }
  function pianoDiOggi() { const x = pianoDel(chiaveGiorno(adesso())); return x && x.n > 0 && haPiano() ? x : null; }
  // i giorni liberi scelti nell'Agenda e il giorno dell'esame non interrompono la serie, anche se quel giorno Cortex non e' stato aperto
  function giornoLibero(g) {
    const s = agenda(); if (!s) return false;
    const x = pianoDel(g); if (x) return !!x.l;
    if (s.esami.some(e => e && e.piano && e.data === g)) return true;
    if (!s.esami.some(e => e && e.piano && e.piano.da <= g && e.data > g)) return false;
    const scelto = s.speciali && s.speciali[g];
    return scelto === 0 || !(scelto > 0) && Array.isArray(s.riposo) && s.riposo.indexOf(new Date(g + 'T12:00').getDay()) >= 0;      // .5: giorno leggero, si studia
  }
  const giornoFatto = (p, g) => expDelGiorno(p, g) >= EXP.obiettivo || !!(pianoDel(g) || {}).c;
  // giorni di fila con l'obiettivo raggiunto; se oggi non e' ancora raggiunto, la serie di ieri resta "viva"
  function serie(p, ts) {
    const d = new Date(ts || adesso()); d.setHours(12, 0, 0, 0);
    let n = giornoFatto(p, chiaveGiorno(d.getTime())) ? 1 : 0;
    for (let i = 0; i < 4000; i++) {
      d.setDate(d.getDate() - 1);
      const g = chiaveGiorno(d.getTime());
      if (giornoFatto(p, g)) n++; else if (!giornoLibero(g)) break;
    }
    return n;
  }
  function giorniDiStudio(p) { const s = new Set(); for (const d in p.giorni) for (const g in p.giorni[d]) if (p.giorni[d][g] > 0) s.add(g); return s.size; }
  function riassunto(p) {
    p = p || carica();
    const tot = totale(p), lv = livelloDa(tot), base = soglia(lv), prox = soglia(lv + 1);
    const expOggi = expDelGiorno(p, chiaveGiorno(adesso())), s = serie(p), piano = pianoDiOggi();
    return {
      tot, livello: lv, titolo: titoloDi(lv), nelLivello: tot - base, perLivello: prox - base, frazione: Math.max(0, Math.min(1, (tot - base) / (prox - base))),
      mancano: prox - tot, expOggi, obiettivo: EXP.obiettivo, obiettivoFatto: piano ? !!piano.c : expOggi >= EXP.obiettivo, serie: s,
      piano: piano ? { n: piano.n, f: piano.f, chiuso: !!piano.c } : null, oggiConta: giornoFatto(p, chiaveGiorno(adesso())),
      record: Math.max(+p.record.serie || 0, s), giorni: giorniDiStudio(p), nome: p.nome || '', dati: Object.assign({}, p.dati), avatar: avatarDi(p), dev: p.dev
    };
  }

  /* ================= avatar ================= */
  // finche' non lo scegli tu, l'avatar e' uno tra tanti (sempre lo stesso su questo dispositivo)
  function avatarIniziale(seme) {
    let h = 2166136261; for (let i = 0; i < seme.length; i++) { h ^= seme.charCodeAt(i); h = Math.imul(h, 16777619); }
    const scegli = (lista, mod) => { h = Math.imul(h ^ (h >>> 13), 1274126177); const liberi = lista.filter(x => !x.lv && !x.sp && x.id); return liberi[(h >>> 0) % Math.min(liberi.length, mod || liberi.length)].id; };
    return Object.assign({}, AV.PREDEFINITO, {
      pelle: scegli(AV.PELLE, 6), capelli: scegli(AV.CAPELLI, 9), tinta: scegli(AV.TINTE, 9), luce: scegli(AV.LUCI), occhi: scegli(AV.OCCHI, 4),
      sopracciglia: scegli(AV.SOPRACCIGLIA, 4), naso: scegli(AV.NASI, 3), bocca: scegli(AV.BOCCHE, 2), colore: scegli(AV.COLORI, 8),
      specie: 's-umano', vestito: 'v-maglietta', sfondo: 'f-notte'
    });

  }
  function avatarDi(p) { return Object.assign({}, avatarIniziale(p.dev), p.avatar || {}); }
  function trovaOggetto(cat, id) { const c = CATEGORIE.find(x => x.id === cat); return c ? c.lista.find(x => x.id === (id || '')) : null; }
  // un oggetto e' disponibile se non ha un livello, o se il livello c'e'. Alcuni invece si sbloccano con una spilla (sp)
  let memoSpille = null;
  function spillePrese() { if (!memoSpille) { memoSpille = carica().sbloccati; setTimeout(() => { memoSpille = null; }, 0); } return memoSpille; }
  function disponibile(ogg, lv) { return !ogg || (ogg.sp ? !!spillePrese()[ogg.sp] : !ogg.lv || lv >= ogg.lv); }
  function impostaAvatar(cfg) {
    const p = carica(), lv = livelloDa(totale(p)), a = avatarDi(p);
    CATEGORIE.forEach(c => {
      if (!(c.id in cfg)) return;
      const o = trovaOggetto(c.id, cfg[c.id]);
      if (o && disponibile(o, lv)) a[c.id] = o.id;
    });
    const sp = AV.SPECIE.find(x => x.id === a.specie);
    if (sp && sp.senzaCapelli) a.capelli = 'c-calvo';            // gli alieni non hanno capelli
    if (Array.isArray(cfg.spille)) {
      a.spille = cfg.spille.filter(s => s && typeof s.id === 'string' && p.sbloccati[s.id]).slice(0, 3)
        .map(s => ({ id: s.id, s: String(s.s || '').slice(0, 3), c: /^#[0-9a-f]{6}$/i.test(s.c) ? s.c : '#5B8CFF' }));
    }
    a.t = adesso();
    p.avatar = a; salva(p); emetti('profilo', { p });
    return a;
  }
  function impostaNome(nome) {
    const p = carica();
    p.nome = String(nome || '').replace(/\s+/g, ' ').trim().slice(0, 24);
    p.nomeT = adesso(); salva(p); emetti('profilo', { p });
    return p.nome;
  }
  // cambia solo i campi passati; un campo vuoto si cancella
  function impostaDati(cfg) {
    const p = carica();
    p.dati = pulisciDati(Object.assign({}, p.dati, cfg && typeof cfg === 'object' ? cfg : {}));
    p.datiT = adesso(); salva(p); emetti('profilo', { p });
    return Object.assign({}, p.dati);
  }

  /* ================= eventi verso l'interfaccia ================= */
  const ascoltatori = {};
  function su(nome, fn) { (ascoltatori[nome] = ascoltatori[nome] || []).push(fn); }
  function emetti(nome, dati) { (ascoltatori[nome] || []).forEach(fn => { try { fn(dati); } catch (e) {} }); }

  /* ================= assegnare exp ================= */
  // voci = [{exp, motivo}], gia' filtrate. Aggiorna il profilo e avvisa l'interfaccia.
  function assegna(voci, opz) {
    opz = opz || {};
    const grezzo = voci.reduce((a, v) => a + (v.exp > 0 ? Math.round(v.exp) : 0), 0);
    const p = carica();
    // la media delle barre di «Accudisci» moltiplica l'exp (da x0,5 a x1,25). I decimali non si perdono: restano in p.frazione per la volta dopo
    const mc = grezzo > 0 ? moltiplicatoreCura(adesso(), p) : { molt: 1, media: null };
    let delta = grezzo;
    if (grezzo > 0 && mc.molt !== 1) { const x = grezzo * mc.molt + (+p.frazione || 0); delta = Math.floor(x + 1e-9); p.frazione = +(x - delta).toFixed(4); }
    const primaTot = totale(p), primaLv = livelloDa(primaTot);
    const ts = adesso(), g = chiaveGiorno(ts);
    const mio = p.giorni[p.dev] = p.giorni[p.dev] || {};
    const primaGiorno = expDelGiorno(p, g);
    let bonus = 0, serieOra = 0;
    if (delta > 0) {
      p.exp[p.dev] = (+p.exp[p.dev] || 0) + delta;
      mio[g] = (+mio[g] || 0) + delta;
      // obiettivo del giorno: una volta al giorno, con un extra che cresce con la serie. Con un piano dell'Agenda l'obiettivo e' chiudere il piano
      if (opz.piano || !pianoDiOggi() && primaGiorno < EXP.obiettivo && primaGiorno + delta >= EXP.obiettivo) {
        serieOra = serie(p, ts);
        if (!p.premiati[g]) {
          p.premiati[g] = 1;
          bonus = Math.max(1, Math.round((EXP.bonusObiettivo + EXP.bonusSerie * Math.min(serieOra, EXP.serieMax)) * mc.molt));
          p.exp[p.dev] += bonus; mio[g] += bonus;
        }
        if (serieOra > (+p.record.serie || 0)) p.record.serie = serieOra;
      }
      potaGiorni(mio);
    }
    // oggetti che si sbloccano per quello che hai fatto (spille)
    const nuovi = [];
    (opz.sblocchi || []).forEach(id => { if (!p.sbloccati[id]) { p.sbloccati[id] = ts; nuovi.push(id); } });
    if (serieOra >= 7 && !p.sbloccati['spilla:serie-7']) { p.sbloccati['spilla:serie-7'] = ts; nuovi.push('spilla:serie-7'); }
    if (serieOra >= 30 && !p.sbloccati['spilla:serie-30']) { p.sbloccati['spilla:serie-30'] = ts; nuovi.push('spilla:serie-30'); }
    if (!delta && !nuovi.length) return null;
    memoSpille = null; salva(p);
    const tot = totale(p), lv = livelloDa(tot);
    const esito = { delta, grezzo, molt: mc.molt, media: mc.media, bonus, voci, tot, livello: lv, primaLivello: primaLv, serie: serieOra, obiettivoRaggiunto: bonus > 0, nuoviOggetti: [], nuoveSpille: nuovi, missioni: opz.missioni || [], tutteLeMissioni: !!opz.tutte, piano: !!opz.piano, silenzio: !!opz.silenzio, p };
    if (lv > primaLv) esito.nuoviOggetti = oggettiDeiLivelli(primaLv + 1, lv);
    emetti('exp', esito);
    return esito;
  }
  // il piano di oggi e' chiuso: lo chiamano la pagina dell'Agenda e agenda-corso.js. Si premia una volta al giorno
  function premiaPiano() {
    const x = pianoDiOggi(), p = carica(), k = 'piano:' + chiaveGiorno(adesso());
    if (!x || !x.c || p.premiati[k]) return null;
    p.premiati[k] = 1; salva(p);
    return assegna([{ exp: EXP.piano, motivo: 'Piano di oggi' }], { piano: true });
  }
  function potaGiorni(mio) { const k = Object.keys(mio).sort(); while (k.length > 400) delete mio[k.shift()]; }
  function oggettiDeiLivelli(da, a) {
    const out = [];
    CATEGORIE.forEach(c => c.lista.forEach(o => { if (o.lv && o.lv >= da && o.lv <= a) out.push({ cat: c.id, catNome: c.nome, id: o.id, nome: o.lungo || (c.prefisso ? c.prefisso + ' ' + o.nome.charAt(0).toLowerCase() + o.nome.slice(1) : o.nome), lv: o.lv }); }));
    return out.sort((x, y) => x.lv - y.lv);
  }

  /* ================= dai salvataggi dei corsi all'exp ================= */
  // un elemento del salvataggio: quiz {r}, flashcard {b,d}, domanda aperta {s}, caso o confronto {best,n,last}
  function tipoDi(r) {
    if (!r || typeof r !== 'object') return '';
    if (typeof r.r === 'string') return 'quiz';
    if (typeof r.b === 'number') return 'flash';
    if (typeof r.best === 'number') return 'caso';
    if (typeof r.s === 'number') return 'aperta';
    return '';
  }
  // quanta exp vale il passaggio da "prima" a "dopo" per un elemento (prima puo' mancare)
  function valuta(prima, dopo, ts) {
    const tipo = tipoDi(dopo);
    const oggi = numeroGiorno(ts);
    const stessoGiorno = prima && prima.t && numeroGiorno(prima.t) === oggi;
    if (tipo === 'quiz') {
      const giusta = dopo.r.slice(-1) === '1';
      const pr = prima && typeof prima.r === 'string' ? prima.r : '';
      if (!pr) return giusta ? { exp: EXP.quizNuovaGiusta, motivo: 'Risposta giusta' } : { exp: EXP.quizNuovaSbagliata, motivo: 'Ci hai provato' };
      if (!giusta) return { exp: EXP.quizSbagliata, motivo: 'Da rivedere' };
      if (pr.slice(-1) === '0') return { exp: EXP.quizErroreCorretto, motivo: 'Errore corretto' };
      if (pr.slice(-2) !== '11') return { exp: EXP.quizConsolidata, motivo: 'Domanda consolidata' };
      const giorni = (ts - (+prima.t || 0)) / GIORNO;
      return { exp: giorni >= 3 ? EXP.quizRipassoLungo : giorni >= 1 ? EXP.quizRipassoBreve : 0, motivo: 'Ripasso' };
    }
    if (tipo === 'flash') {
      const ob = prima && +prima.b || 0, od = prima && typeof prima.d === 'number' ? prima.d : null;
      const inScadenza = !ob || od === null || od <= oggi;
      const voto = dopo.d === oggi ? 0 : (dopo.b > Math.max(1, ob) || (ob >= 5 && dopo.d > oggi + 1)) ? 2 : 1;
      if (voto === 2) return inScadenza ? { exp: EXP.flashSaputa + Math.max(0, dopo.b - 1), motivo: 'Flashcard saputa' } : { exp: EXP.flashFuoriScadenza, motivo: 'Flashcard' };
      if (voto === 1) return { exp: inScadenza ? EXP.flashIncerta : EXP.flashFuoriScadenza, motivo: 'Flashcard incerta' };
      return { exp: stessoGiorno ? 0 : EXP.flashNonSaputa, motivo: 'Flashcard da rivedere' };
    }
    if (tipo === 'aperta') {
      const os = prima && typeof prima.s === 'number' ? prima.s : null, s = Math.max(0, Math.min(1, dopo.s));
      if (os === null) return { exp: EXP.apertaBase + EXP.apertaPunti * s, motivo: 'Domanda aperta' };
      if (s > os) return { exp: 2 + EXP.apertaPunti * (s - os), motivo: 'Risposta migliorata' };
      return { exp: stessoGiorno ? 0 : EXP.apertaRipetuta, motivo: 'Domanda aperta' };
    }
    if (tipo === 'caso') {
      const n = Math.max(1, +dopo.n || 1), fatti = Math.max(0, Math.min(n, typeof dopo.last === 'number' ? dopo.last : dopo.best));
      if (!prima || typeof prima.best !== 'number') return { exp: EXP.casoBase + EXP.casoPunti * fatti / n, motivo: 'Esercizio completato' };
      if (dopo.best > prima.best) return { exp: 2 + EXP.casoPunti * (dopo.best - prima.best) / n, motivo: 'Record migliorato' };
      return { exp: stessoGiorno ? 0 : EXP.casoRipetuto, motivo: 'Esercizio ripetuto' };
    }
    return null;
  }
  function valutaEsame(e) {
    const n = Math.max(0, +e.n || 0), voto = +e.voto || 0, lode = n >= 10 && +e.ok === n;
    const f = n >= 10 ? Math.min(1, n / 30) : 0;
    let x = Math.min(n, 60) * EXP.esamePerDomanda;
    if (voto >= 18) x += EXP.esameSuperato * f;
    if (voto >= 24) x += EXP.esame24 * f;
    if (voto >= 27) x += EXP.esame27 * f;
    if (lode) x += EXP.esameLode * f;
    return { exp: x, motivo: lode ? 'Simulazione: 30 e lode' : voto >= 18 ? 'Simulazione superata con ' + voto : 'Simulazione consegnata', esame: { n, voto, lode } };
  }
  // exp che spetta a un salvataggio gia' esistente (per chi usava Cortex prima dell'exp, o porta i progressi da un file)
  function retroCorso(s) {
    if (!s || typeof s !== 'object') return 0;
    let x = 0;
    const prog = s.prog && typeof s.prog === 'object' ? s.prog : {};
    for (const id in prog) {
      const r = prog[id], t = tipoDi(r);
      if (t === 'quiz') x += r.r ? 6 + (r.r.slice(-2) === '11' ? 6 : 0) : 0;
      else if (t === 'flash') x += [0, 4, 7, 10, 13, 16][Math.max(0, Math.min(5, r.b | 0))];
      else if (t === 'aperta') x += EXP.apertaBase + EXP.apertaPunti * Math.max(0, Math.min(1, r.s));
      else if (t === 'caso') x += EXP.casoBase + EXP.casoPunti * Math.max(0, Math.min(1, r.best / Math.max(1, r.n || 1)));
    }
    const esami = s.meta && Array.isArray(s.meta.exams) ? s.meta.exams : [];
    esami.forEach(e => { if (e && e.id) x += valutaEsame(e).exp; });
    return Math.round(x);
  }
  function contaFatti(s) { let n = 0; const prog = s && s.prog && typeof s.prog === 'object' ? s.prog : {}; for (const id in prog) { const t = tipoDi(prog[id]); if (t === 'quiz' || t === 'flash' || t === 'aperta') n++; } return n; }
  function spilleEsami(esami) {
    const out = [];
    (esami || []).forEach(e => {
      if (!e) return;
      if (+e.voto >= 18 && +e.n >= 15) out.push('spilla:esame');
      if (+e.n >= 30 && +e.ok === +e.n) out.push('spilla:lode');
    });
    return out;
  }

  // freno ai clic a raffica: in media una risposta premiata ogni 1,2 secondi (le simulazioni consegnate non contano)
  const freno = { gettoni: 4, t: adesso() };
  function gettone() {
    const ora = adesso();
    freno.gettoni = Math.min(4, freno.gettoni + (ora - freno.t) / 1200); freno.t = ora;
    if (freno.gettoni < 1) return false;
    freno.gettoni -= 1; return true;
  }

  const memoria = {};      // ultimo salvataggio gia' letto, per non rileggerlo ogni volta
  function confronta(chiave, primaRaw, dopoRaw, slug) {
    const m = memoria[chiave];
    const prima = primaRaw == null ? null : (m && m.raw === primaRaw ? m.obj : oggetto(primaRaw));
    const dopo = oggetto(dopoRaw);
    memoria[chiave] = { raw: dopoRaw, obj: dopo };
    if (!dopo || !dopo.prog || typeof dopo.prog !== 'object') return null;
    const pp = prima && prima.prog && typeof prima.prog === 'object' ? prima.prog : {};
    const visti = new Set((prima && prima.meta && Array.isArray(prima.meta.exams) ? prima.meta.exams : []).map(e => e && e.id));
    const esami = (dopo.meta && Array.isArray(dopo.meta.exams) ? dopo.meta.exams : []).filter(e => e && e.id && !visti.has(e.id));
    const ts = adesso(), voci = [];
    let cambiati = 0;
    for (const id in dopo.prog) {
      const n = dopo.prog[id], o = pp[id];
      if (!n || typeof n !== 'object') continue;
      if (o && (+o.t || 0) >= (+n.t || 0)) continue;           // non e' cambiato
      if (tipoDi(n)) cambiati++;                                // una risposta data adesso, che valga exp oppure no
      const v = valuta(o, n, ts);
      if (!v || !(v.exp > 0)) continue;
      if (!esami.length && !gettone()) continue;                // troppo veloce: niente exp per questa
      v.t = tipoDi(n); if (v.t === 'quiz') v.ok = n.r.slice(-1) === '1';       // che cosa e' stato (serve alle missioni del giorno)
      voci.push(v);
    }
    esami.forEach(e => voci.push(valutaEsame(e)));
    if (cambiati && !esami.length) emetti('risposte', { n: cambiati });
    const sblocchi = spilleEsami(esami);
    if (slug && contaFatti(dopo) >= SPILLA_ESERCIZI) sblocchi.push('spilla:' + slug);
    if (!voci.length && !sblocchi.length) return null;
    const esito = assegna(voci, { sblocchi });
    // le missioni del giorno contano cio' che e' stato premiato
    const c = { quiz: 0, giuste: 0, flash: 0, aperte: 0, exp: 0 };
    voci.forEach(v => { if (v.t === 'quiz') { c.quiz++; if (v.ok) c.giuste++; } else if (v.t === 'flash') c.flash++; else if (v.t === 'aperta') c.aperte++; });
    c.exp = esito ? esito.delta : 0;                          // l'exp davvero data (con il moltiplicatore di «Accudisci»)
    if (slug) c.corso = slug;
    contaMissioni(c); verificaMissioni();
    return esito;
  }

  /* ================= missioni del giorno =================
     Tre al giorno, uguali per tutti: due si fanno studiando, una in uno dei giochi. Ognuna vale exp, e chiuderle tutte e tre ne vale altra.
     I conti dello studio nascono qui sopra, dalle risposte premiate; quelli dei giochi si leggono dal salvataggio di ciascun gioco. */
  // i giochi: dove salvano, come si chiamano, e da che cosa si riconosce la loro pagina
  const GIOCHI = {
    corsa: { chiave: 'cortex-corsa-v2', dove: 'In Corsa in corsia', nome: 'Corsa in corsia', pagina: 'corsa.html', segno: '[data-corsa]' },
    torre: { chiave: 'cortex-torre-v1', dove: 'Nella torre della sessione', nome: 'Torre della sessione', pagina: 'torre.html', segno: '[data-torre]' },
    mitosi: { chiave: 'cortex-mitosi-v1', dove: 'In Mitosi', nome: 'Mitosi', pagina: 'mitosi.html', segno: '[data-mitosi]' },
    storia: { chiave: 'cortex-primo-anno-v1', dove: 'In Sopravvivi alla laurea', nome: 'Sopravvivi alla laurea', pagina: 'primo-anno.html', segno: '[data-storia]' },
    ambulatorio: { chiave: 'cortex-ambulatorio-v1', dove: 'In Ambulatorio', nome: 'Ambulatorio', pagina: 'ambulatorio.html', segno: '[data-ambulatorio]' },
    ecg: { chiave: 'cortex-ecg-v1', dove: 'In ECG a raffica', nome: 'ECG a raffica', pagina: 'ecg.html', segno: '[data-ecg]' },
    orale: { chiave: 'cortex-orale-v1', dove: 'In Orale', nome: 'Orale', pagina: 'orale.html', segno: '[data-orale]' },
    viaggio: { chiave: 'cortex-viaggio-v1', dove: 'In Viaggio nel corpo', nome: 'Viaggio nel corpo', pagina: 'viaggio.html', segno: '[data-viaggio]' }
  };
  const MISS = { exp: 20, tutte: 30 };
  const MISSIONI_A = [          // quanto studi
    { id: 'quiz', n: 20, testo: 'Rispondi a 20 domande dei quiz' },
    { id: 'flash', n: 15, testo: 'Ripassa 15 flashcard' },
    { id: 'sessioni', n: 2, testo: 'Porta a termine 2 sessioni di allenamento' },
    { id: 'exp', n: 120, testo: 'Guadagna 120 exp studiando' }
  ];
  const MISSIONI_B = [          // come studi
    { id: 'giuste', n: 12, testo: 'Dai 12 risposte giuste nei quiz' },
    { id: 'corsi', n: 2, testo: 'Studia in 2 corsi diversi' },
    { id: 'aperte', n: 2, testo: 'Rispondi a 2 domande aperte' }
  ];
  const MISSIONI_GIOCO = [      // gioco: quale gioco · da: dove si legge il numero nei conti di oggi di quel gioco
    { id: 'g-metri', gioco: 'corsa', n: 1000, testo: 'Corri 1000 metri in una sola corsa', da: g => g.meglio },
    { id: 'g-boss', gioco: 'corsa', n: 1, testo: 'Batti un boss', da: g => g.boss },
    { id: 'g-strada', gioco: 'corsa', n: 2000, testo: 'Corri 2000 metri in tutto', da: g => g.metri },
    { id: 'g-bonus', gioco: 'corsa', n: 2, testo: 'Prendi 2 bonus', da: g => g.bonus },
    { id: 'g-salva', gioco: 'corsa', n: 1, testo: 'Rispondi giusto a una domanda salvavita', da: g => g.salvate },
    { id: 'g-giorno', gioco: 'corsa', n: 1, testo: 'Fai la corsa del giorno', da: g => g.giornaliera },
    { id: 't-piano', gioco: 'torre', n: 6, testo: 'Arriva al piano 6 della torre', da: g => g.piano },
    { id: 't-giuste', gioco: 'torre', n: 10, testo: 'Dai 10 risposte giuste nella torre', da: g => g.giuste },
    { id: 'm-tessuto', gioco: 'mitosi', n: 6, testo: 'Forma un Tessuto: sei livelli in una partita', da: g => g.livello },
    { id: 'm-punti', gioco: 'mitosi', n: 1000, testo: 'Fai 1000 punti in una partita', da: g => g.punti },
    { id: 's-esami', gioco: 'storia', n: 2, testo: 'Passa 2 esami', da: g => g.esami },
    { id: 's-fine', gioco: 'storia', n: 1, testo: 'Chiudi un anno o arriva a un finale', da: g => (+g.anni || 0) + (+g.finali || 0) },      // la storia dura sei anni: basta finirne uno
    { id: 'a-pazienti', gioco: 'ambulatorio', n: 3, testo: 'Visita 3 pazienti in ambulatorio', da: g => g.pazienti },
    { id: 'a-diagnosi', gioco: 'ambulatorio', n: 2, testo: 'Fai 2 diagnosi giuste in ambulatorio', da: g => g.giuste },
    { id: 'e-giusti', gioco: 'ecg', n: 10, testo: 'Riconosci 10 ECG', da: g => g.giusti },
    { id: 'e-serie', gioco: 'ecg', n: 5, testo: 'Riconosci 5 ECG di fila', da: g => g.serie },
    { id: 'o-esame', gioco: 'orale', n: 1, testo: 'Supera un esame in Orale', da: g => g.superati },
    { id: 'o-giuste', gioco: 'orale', n: 6, testo: 'Dai 6 risposte giuste in Orale', da: g => g.giuste },
    { id: 'v-piani', gioco: 'viaggio', n: 12, testo: 'Sali 12 piani in Viaggio nel corpo', da: g => g.piani },
    { id: 'v-livelli', gioco: 'viaggio', n: 2, testo: 'Supera 2 livelli in Viaggio nel corpo', da: g => g.livelli }
  ];
  // le tre di un giorno: dipendono solo dalla data, quindi sono le stesse per tutti
  function missioniDi(ts) {
    const n = numeroGiorno(ts || adesso());
    const h = k => { let x = Math.imul((n + k * 7919) ^ 0x9E3779B9, 2654435761); x ^= x >>> 15; x = Math.imul(x, 2246822519); x ^= x >>> 13; return x >>> 0; };
    return [MISSIONI_A[h(1) % MISSIONI_A.length], MISSIONI_B[h(2) % MISSIONI_B.length], MISSIONI_GIOCO[h(3) % MISSIONI_GIOCO.length]];
  }
  // i conti di oggi di un gioco: la corsa li tiene accanto al giorno, gli altri dentro «di» insieme alla data
  function giocoOggi(quale) {
    const g = GIOCHI[quale] || GIOCHI.corsa, s = oggetto(leggiLS(g.chiave)), oggi = chiaveGiorno(adesso());
    if (!s) return {};
    if (g === GIOCHI.corsa) return s.giorno === oggi ? Object.assign({ giornaliera: +s.giornaliera || 0 }, s.di && typeof s.di === 'object' ? s.di : {}) : {};
    return s.di && typeof s.di === 'object' && s.di.giorno === oggi ? s.di : {};
  }
  function contiDiOggi(p) {
    const g = chiaveGiorno(adesso());
    if (!p.missioni || typeof p.missioni !== 'object' || p.missioni.g !== g) p.missioni = { g, c: {}, fatte: {}, tutte: 0 };
    const m = p.missioni; if (!m.c || typeof m.c !== 'object') m.c = {}; if (!m.fatte || typeof m.fatte !== 'object') m.fatte = {};
    return m;
  }
  function contaMissioni(piu) {
    const p = carica(), m = contiDiOggi(p);
    ['quiz', 'giuste', 'flash', 'aperte', 'exp', 'sessioni'].forEach(k => { if (piu[k] > 0) m.c[k] = (+m.c[k] || 0) + piu[k]; });
    if (piu.corso) { m.c.corsi = m.c.corsi && typeof m.c.corsi === 'object' ? m.c.corsi : {}; m.c.corsi[piu.corso] = 1; }
    salva(p);
  }
  function statoMissioni(p) {
    p = p || carica();
    const m = contiDiOggi(p);
    return missioniDi().map((x, i) => {
      const fatto = Math.max(0, Math.floor(i < 2 ? (x.id === 'corsi' ? Object.keys(m.c.corsi || {}).length : +m.c[x.id] || 0) : +x.da(giocoOggi(x.gioco)) || 0));
      return { id: x.id, testo: x.testo, n: x.n, fatto: Math.min(fatto, x.n), pronta: fatto >= x.n, fatta: !!m.fatte[x.id], gioco: i === 2 ? (x.gioco || 'corsa') : '' };
    });
  }
  // premia, una volta sola, le missioni arrivate in fondo
  function verificaMissioni() {
    const p = carica(), m = contiDiOggi(p), stato = statoMissioni(p), nuove = stato.filter(x => x.pronta && !x.fatta);
    if (!nuove.length) return null;
    nuove.forEach(x => { m.fatte[x.id] = 1; });
    const tutte = !m.tutte && stato.every(x => m.fatte[x.id]);
    if (tutte) m.tutte = 1;
    salva(p);
    const voci = nuove.map(() => ({ exp: MISS.exp, motivo: 'Missione del giorno' }));
    if (tutte) voci.push({ exp: MISS.tutte, motivo: 'Tutte le missioni di oggi' });
    return assegna(voci, { missioni: nuove.map(x => x.testo), tutte });
  }
  // i giochi chiamano dalGioco() quando succede qualcosa che conta: spille di «Corsa in corsia» e missione del gioco
  function premiGioco() {
    const s = oggetto(leggiLS('cortex-corsa-v2')); if (!s) return null;
    const p = carica(), battuti = s.battuti && typeof s.battuti === 'object' ? Object.keys(s.battuti).filter(k => +s.battuti[k] > 0).length : 0, sblocchi = [];
    const se = (id, vero) => { if (vero && !p.sbloccati[id]) sblocchi.push(id); };
    se('spilla:corsa-boss', battuti >= 1); se('spilla:corsa-5000', +s.record >= 5000); se('spilla:corsa-album', battuti >= 10); se('spilla:corsa-laurea', !!s.laurea);
    return sblocchi.length ? assegna([], { sblocchi }) : null;
  }
  function dalGioco() { const a = premiGioco(), b = verificaMissioni(); emetti('missioni', {}); return a || b; }

  // nei corsi: ascolta i salvataggi dei progressi
  function ascoltaCorso() {
    const qui = (location.pathname.match(/\/corsi\/([^\/]+)\//) || [])[1] || '';
    const originale = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      let prima = null, mio = false;
      try { mio = this === window.localStorage && typeof k === 'string' && RE_CORSO.test(k); if (mio) prima = this.getItem(k); } catch (e) { mio = false; }
      const r = originale.apply(this, arguments);
      if (mio) { try { confronta(k, prima, String(v), qui); } catch (e) {} }
      return r;
    };
  }
  // fuori dai corsi: le spille che spettano per i progressi gia' salvati (serve il catalogo)
  function controllaSpille() {
    const corsi = ((window.CATALOGO || {}).corsi || []).filter(c => c.slug && c.progressi && c.progressi.chiave);
    if (!corsi.length) return;
    const p = carica(), sblocchi = [];
    corsi.forEach(c => {
      const s = oggetto(leggiLS(c.progressi.chiave)); if (!s) return;
      if (!p.sbloccati['spilla:' + c.slug] && contaFatti(s) >= SPILLA_ESERCIZI) sblocchi.push('spilla:' + c.slug);
      spilleEsami(s.meta && s.meta.exams).forEach(id => { if (!p.sbloccati[id] && sblocchi.indexOf(id) < 0) sblocchi.push(id); });
    });
    const sr = Math.max(serie(p), +p.record.serie || 0);
    if (sr >= 7 && !p.sbloccati['spilla:serie-7']) sblocchi.push('spilla:serie-7');
    if (sr >= 30 && !p.sbloccati['spilla:serie-30']) sblocchi.push('spilla:serie-30');
    // alla prima visita dopo l'arrivo dell'exp le spille gia' meritate arrivano senza un avviso ciascuna: le cita il benvenuto
    if (sblocchi.length) assegna([], { sblocchi, silenzio: !p.avvisi.benvenuto });
  }
  // elenco delle spille: una per corso pubblicato, piu' le speciali
  function spille() {
    const p = carica();
    const corsi = ((window.CATALOGO || {}).corsi || []).filter(c => c.slug && c.href && c.progressi && c.progressi.chiave);
    const out = corsi.map(c => {
      const fatti = contaFatti(oggetto(leggiLS(c.progressi.chiave)));
      return { id: 'spilla:' + c.slug, nome: c.titolo, s: c.sigla || '', c: c.colore || '#5B8CFF', href: c.href, corso: true, fatti: Math.min(fatti, SPILLA_ESERCIZI), servono: SPILLA_ESERCIZI, presa: !!p.sbloccati['spilla:' + c.slug] };
    });
    SPILLE_SPECIALI.forEach(s => out.push(Object.assign({ presa: !!p.sbloccati[s.id] }, s)));
    return out;
  }

  /* ================= da un dispositivo all'altro (progressi.html) ================= */
  function esporta() { const p = leggi(); if (!p) return null; const c = JSON.parse(JSON.stringify(p)); delete c.avvisi; return c; }
  // unisce un profilo arrivato da un altro dispositivo: niente si perde e niente conta due volte
  function unisci(altro) {
    altro = sistema(altro && typeof altro === 'object' ? JSON.parse(JSON.stringify(altro)) : null);
    if (!altro) return false;
    const p = carica();
    const massimo = (a, b) => { for (const k in b) { const n = +b[k] || 0; if (n > (+a[k] || 0)) a[k] = n; } };
    massimo(p.retro, altro.retro);
    massimo(p.exp, altro.exp);
    massimo(p.malus, altro.malus);
    for (const d in altro.giorni) { if (!altro.giorni[d] || typeof altro.giorni[d] !== 'object') continue; p.giorni[d] = p.giorni[d] || {}; massimo(p.giorni[d], altro.giorni[d]); }
    for (const g in altro.premiati) p.premiati[g] = 1;
    for (const id in altro.sbloccati) { const t = +altro.sbloccati[id] || adesso(); if (!p.sbloccati[id] || t < p.sbloccati[id]) p.sbloccati[id] = t; }
    p.record.serie = Math.max(+p.record.serie || 0, +altro.record.serie || 0, serie(p));
    if (altro.avatar && (!p.avatar || (+altro.avatar.t || 0) > (+p.avatar.t || 0))) p.avatar = altro.avatar;
    if (altro.nome && (+altro.nomeT || 0) > (+p.nomeT || 0)) { p.nome = String(altro.nome).slice(0, 24); p.nomeT = +altro.nomeT; }
    if (altro.datiT > p.datiT) { p.dati = pulisciDati(altro.dati); p.datiT = altro.datiT; }       // i dati del tesserino: vince la versione piu' recente
    // le missioni di oggi: quelle gia' chiuse sull'altro dispositivo restano chiuse anche qui (niente exp due volte)
    if (altro.missioni && typeof altro.missioni === 'object') {
      const m = contiDiOggi(p), am = altro.missioni, ac = am.c && typeof am.c === 'object' ? am.c : {};
      if (am.g === m.g) {
        for (const id in (am.fatte && typeof am.fatte === 'object' ? am.fatte : {})) m.fatte[id] = 1;
        if (am.tutte) m.tutte = 1;
        ['quiz', 'giuste', 'flash', 'aperte', 'exp', 'sessioni'].forEach(k => { if (+ac[k] > (+m.c[k] || 0)) m.c[k] = +ac[k]; });
        if (ac.corsi && typeof ac.corsi === 'object') { m.c.corsi = m.c.corsi && typeof m.c.corsi === 'object' ? m.c.corsi : {}; for (const k in ac.corsi) m.c.corsi[k] = 1; }
      }
    }
    salva(p); emetti('profilo', { p });
    return true;
  }
  // file dei progressi senza profilo (creato prima che esistesse l'exp): vale l'exp dei progressi che ha aggiunto
  function accreditaImport(chiave, primaStato, dopoStato) {
    const delta = retroCorso(dopoStato) - retroCorso(primaStato);
    if (!(delta > 0)) return 0;
    const p = carica(); p.retro[chiave] = (+p.retro[chiave] || 0) + delta; salva(p); emetti('profilo', { p });
    return delta;
  }
  function azzera() { try { localStorage.removeItem(K); } catch (e) {} emetti('profilo', { p: carica() }); }

  /* ================= «Accudisci il tuo avatar»: la morte per incuria =================
     L'avatar della pagina Profilo muore se tutte e cinque le barre restano a zero per 7 giorni di fila: il profilo perde 3 livelli.
     Ogni giorno in cui studi sul sito (exp guadagnata) il sapere risale e il conto riparte dalla fine di quel giorno.
     Lo stato delle cure lo scrive assets/cura.js in cortex-cura-v1: zeroDa = da quando le barre sono tutte a zero,
     previsto = quando lo saranno se nessuno se ne occupa, t = l'ultimo aggiornamento. Il conto si fa qui, su ogni pagina:
     cosi' la morte arriva anche a chi non apre il profilo, e una volta sola (malus ha una voce per ogni morte). */
  const CURA = 'cortex-cura-v1', SETTE_GIORNI = 7 * GIORNO, LIVELLI_PERSI = 3;          // (GIORNO e' gia' in cima: un giorno in millisecondi)
  function leggiCura() { const st = oggetto(leggiLS(CURA)); return st && st.v === 1 && st.p && typeof st.p === 'object' ? st : null; }
  // i ritmi di assets/cura.js (punti all'ora): da tenere uguali a MISURE e UMORE in cura-src/20-dati.js
  const CALO_CURA = { fame: 1.2, igiene: .8, riposo: 1, sapere: .4, umore: .8, umoreDorme: .4, umoreBasso: .24, sonno: 18 };
  // il tempo dell'avatar parte dalla prima cura (inizio). Gli stati salvati prima di questa regola contano come partiti
  // se l'avatar aveva gia' usato un oggetto, dormito o perso un avatar (come fa cura.js quando li rilegge)
  function curaPartita(st) {
    if (!st) return false;
    if (st.inizio != null) return +st.inizio > 0;
    return +st.usati > 0 || !!st.dorme || !!st.morto || +st.decessi > 0;
  }
  // la media delle cinque barre fa da moltiplicatore all'exp: fino al 25% x0,5, fino al 50% x0,75, fino al 75% x1, fino al 95% x1,15, oltre x1,25
  const FASCE_CURA = [[25, .5], [50, .75], [75, 1], [95, 1.15], [100, 1.25]];
  function moltiplicatoreDi(media) { const pc = Math.round(Math.max(0, Math.min(100, +media || 0))); for (const f of FASCE_CURA) if (pc <= f[0]) return f[1]; return 1.25; }
  // le barre di adesso, dallo stato salvato: a passi di dieci minuti con gli stessi ritmi di assets/cura.js
  function barreCura(st, ora) {
    const b = {}, C = CALO_CURA; ['fame', 'igiene', 'riposo', 'sapere', 'umore'].forEach(k => { b[k] = Math.max(0, Math.min(100, +st.p[k] || 0)); });
    if (!curaPartita(st) || +st.pausa > 0) return b;                  // prima della prima cura, e in pausa (Cortex classico), le barre restano ferme
    let t = +st.t || ora, dorme = !!st.dorme;
    const h = 1 / 6;
    if (ora - t > 30 * GIORNO) t = ora - 30 * GIORNO;
    for (let n = Math.floor((ora - t) / 6e5); n > 0; n--) {
      b.fame -= C.fame * h; b.igiene -= C.igiene * h; b.sapere -= C.sapere * h;
      if (dorme) { b.riposo += C.sonno * h; if (b.riposo >= 100) dorme = false; } else b.riposo -= C.riposo * h;
      const bassi = (b.fame < 25) + (b.igiene < 25) + (b.riposo < 25) + (b.sapere < 25);
      b.umore -= ((dorme ? C.umoreDorme : C.umore) + C.umoreBasso * bassi) * h;
      for (const k in b) b[k] = Math.max(0, Math.min(100, b[k]));
    }
    return b;
  }
  // il moltiplicatore di adesso. Vale x1 senza avatar da accudire: se non c'e', se non ha ancora ricevuto la prima cura
  // e dopo il decesso (la punizione sono gia' i tre livelli persi; con «Ricomincia da capo» si torna al bonus)
  function moltiplicatoreCura(ora, p) {
    ora = ora || adesso();
    if (!NUOVO) return { molt: 1, media: null, classico: true };        // nel Cortex classico «Accudisci» non c'e'
    const st = leggiCura();
    if (!st) return { molt: 1, media: null };
    if (st.morto) return { molt: 1, media: null, morto: true };
    if (!curaPartita(st)) return { molt: 1, media: null, attesa: true };
    const b = barreCura(st, ora);
    b.sapere = Math.min(100, b.sapere + Math.max(0, totale(p || carica()) - (+st.expVisto || 0)) / 4);     // l'exp che l'avatar non ha ancora visto
    const media = (b.fame + b.igiene + b.riposo + b.sapere + b.umore) / 5;
    return { molt: moltiplicatoreDi(media), media };
  }
  // tre livelli in meno, restando allo stesso punto dentro il livello (se ci sta). Restituisce da che livello a che livello
  function perdiLivelli(id, n) {
    const p = carica();
    if (p.malus[id] != null) return null;
    const tot = totale(p), lv = livelloDa(tot), a = Math.max(1, lv - n);
    const nuovo = soglia(a) + Math.min(tot - soglia(lv), soglia(a + 1) - soglia(a) - 1);
    p.malus[id] = Math.max(0, Math.round(tot - nuovo));
    salva(p); memoSpille = null;
    const dopo = livelloDa(totale(p));
    emetti('profilo', { p });
    return { da: lv, a: dopo, exp: p.malus[id] };
  }
  // il pericolo di adesso: da quando conta il conto, quando morirebbe e quanto manca (null se le barre non sono tutte a zero)
  function pericoloCura(ora) {
    ora = ora || adesso();
    const st = leggiCura();
    if (!NUOVO || !st || st.morto || !curaPartita(st) || +st.pausa > 0) return null;
    let da = +st.zeroDa || 0;
    if (!da && +st.previsto > 0 && +st.previsto <= ora) da = +st.previsto;
    if (!da) return null;
    // i giorni di studio dopo l'inizio del conto: il sapere risale (exp / 4, poi cala di CALO_CURA.sapere all'ora) e il conto riparte
    // (lo si conta dalla fine del giorno, cosi' non importa a che ora hai studiato)
    const p = carica(), perGiorno = {};
    for (const d in p.giorni) for (const g in p.giorni[d]) { const n = +p.giorni[d][g] || 0; if (n > 0) perGiorno[g] = (perGiorno[g] || 0) + n; }
    for (const g of Object.keys(perGiorno).sort()) {
      const x = g.split('-').map(Number), ini = new Date(x[0], x[1] - 1, x[2]).getTime(), fine = new Date(x[0], x[1] - 1, x[2] + 1).getTime() + perGiorno[g] / 4 / CALO_CURA.sapere * 36e5;
      if (fine <= da) continue;                       // studio di prima che le barre arrivassero a zero
      if (ini >= da + SETTE_GIORNI) break;            // quel giorno era gia' troppo tardi
      da = fine;
    }
    return { da, morte: da + SETTE_GIORNI, restano: da + SETTE_GIORNI - ora, critico: ora >= da };
  }
  // se e' l'ora, la morte: tre livelli in meno e lo stato delle cure che lo ricorda (una volta sola)
  function controllaCura(ora) {
    ora = ora || adesso();
    const r = pericoloCura(ora);
    if (!r || r.morte > ora) return r;
    const st = leggiCura(); if (!st || st.morto) return null;
    const quando = Math.round(r.morte), esito = perdiLivelli('cura-' + quando, LIVELLI_PERSI) || { da: 0, a: 0, exp: 0 };
    st.morto = { quando, da: esito.da, a: esito.a, exp: esito.exp };
    st.decessi = (+st.decessi || 0) + 1;
    try { localStorage.setItem(CURA, JSON.stringify(st)); } catch (e) {}
    emetti('cura', { morto: st.morto });
    return { morto: st.morto };
  }

  window.CortexProfilo = {
    EXP, TITOLI, CATEGORIE, SPILLE_SPECIALI, SPILLA_ESERCIZI, soglia, livelloDa, titoloDi,
    ANNI, carica, riassunto, avatarDi, impostaAvatar, impostaNome, impostaDati, disponibile, trovaOggetto, oggettiDeiLivelli, spille, controllaSpille,
    esporta, unisci, accreditaImport, azzera, su, fmt, esc, pericoloCura, controllaCura, LIVELLI_PERSI, moltiplicatoreCura, moltiplicatoreDi, FASCE_CURA,
    MISS, missioni: statoMissioni, missioniDi, dalGioco,
    premiaPiano, haPiano, caricaAgenda, giornoFatto: g => giornoFatto(carica(), g),
    // fino a che livello hai gia' visto gli oggetti nella pagina Profilo (per segnare quelli nuovi)
    livelloVisto(nuovo) {
      const p = carica();
      if (typeof nuovo === 'number') { if (p.avvisi.livelloVisto !== nuovo) { p.avvisi.livelloVisto = nuovo; salva(p); } return nuovo; }
      if (typeof p.avvisi.livelloVisto !== 'number') { p.avvisi.livelloVisto = livelloDa(totale(p)); salva(p); }
      return p.avvisi.livelloVisto;
    },
    _prova: { valuta, valutaEsame, retroCorso, contaFatti, confronta, serie, expDelGiorno, chiaveGiorno, numeroGiorno, assegna, leggi, salva, vuoto, freno, K, contaMissioni, verificaMissioni, premiGioco, MISSIONI_A, MISSIONI_B, MISSIONI_GIOCO }
  };

  /* ================= le due versioni di Cortex =================
     Cortex classico: solo lo studio. Il nuovo Cortex aggiunge avatar, exp e livelli, missioni, «Accudisci il tuo avatar» e la sala giochi.
     Il nuovo si apre dopo 10 esercizi completati: una serie di quiz o di flashcard, un'interrogazione, il ripasso di oggi, un caso clinico,
     un confronto o una simulazione d'esame, portati a termine (le singole risposte non contano; una serie interrotta con «Termina» nemmeno).
     allora si apre una volta la pagina tutorial, e da li' in poi si passa dall'uno all'altro con l'interruttore «Fun», sotto il logo (acceso, il nome diventa Cortex.fun).
     La scelta sta in "cortex-modo" ('nuovo' o 'classico'); lo sblocco in "cortex-sblocco-v1"
     ({ esercizi: quanti ne sono stati completati, quando: lo sblocco, avviso: quando lo si e' detto in un corso, guida: quando si e' aperta la pagina tutorial }).
     Nel classico l'exp si conta lo stesso, senza farla vedere e senza moltiplicatore; «Accudisci» resta in pausa (il tempo dell'avatar non scorre).
     Le pagine riconoscono la versione prima di disegnarsi: un pezzetto di codice nella <head> (lo mette collega.py) aggiunge a <html>
     le classi cx-nuovo e cx-sbloccato e, nel classico, porta dal profilo e dai giochi alla pagina tutorial.
     Nell'anteprima il nuovo Cortex e' sbloccato e acceso da subito, a meno di scegliere «come sul sito» nel guscio. */
  const K_MODO = 'cortex-modo', K_SBLOCCO = 'cortex-sblocco-v1', K_DA = 'cortex-da', ESERCIZI_SBLOCCO = 10;
  const PAGINE_NUOVE = ['profilo.html', 'giochi.html', 'corsa.html', 'torre.html', 'mitosi.html', 'primo-anno.html', 'ambulatorio.html', 'ecg.html', 'orale.html', 'viaggio.html'];
  const nellAnteprima = () => typeof window.__anteprimaVai === 'function';
  const provaAperta = () => { if (!nellAnteprima()) return false; try { return localStorage.getItem('anteprima-sblocco') !== 'sito'; } catch (e) { return true; } };
  function statoSblocco() { return oggetto(leggiLS(K_SBLOCCO)) || {}; }
  function scriviSblocco(s) { try { localStorage.setItem(K_SBLOCCO, JSON.stringify(s)); } catch (e) {} }
  // gli esercizi completati: li conta l'evento cortex:esercizio delle pagine dei corsi, a fine sessione. La prima volta si parte da quelli
  // che si riconoscono nei progressi gia' salvati: casi clinici e confronti finiti, simulazioni consegnate (delle serie di quiz o di flashcard non resta traccia)
  function eserciziSalvati() {
    let n = 0;
    chiaviCorsi().forEach(k => {
      const s = oggetto(leggiLS(k)); if (!s) return;
      const prog = s.prog && typeof s.prog === 'object' ? s.prog : {};
      for (const id in prog) if (tipoDi(prog[id]) === 'caso') n++;
      if (s.meta && Array.isArray(s.meta.exams)) n += s.meta.exams.filter(e => e && e.id).length;
    });
    return n;
  }
  function statoEsercizi() {
    const s = statoSblocco();
    if (!(typeof s.esercizi === 'number' && s.esercizi >= 0)) { s.esercizi = eserciziSalvati(); scriviSblocco(s); }
    s.esercizi = Math.floor(s.esercizi);
    return s;
  }
  const contaEsercizi = () => statoEsercizi().esercizi;
  // un esercizio finito in un corso: conta solo se completato fino in fondo
  function esercizioFinito(ev) {
    const d = (ev && ev.detail) || {}; if (!d.completo) return;
    const s = statoEsercizi(); s.esercizi++; scriviSblocco(s);
    if (!SBLOCCATO) setTimeout(controllaSblocco, 700);
  }
  // sbloccato una volta, sbloccato per sempre (in questo browser)
  function verificaSblocco() {
    if (provaAperta()) return true;
    const s = statoEsercizi(); if (s.quando) return true;
    if (s.esercizi < ESERCIZI_SBLOCCO) return false;
    s.quando = adesso(); scriviSblocco(s); return true;
  }
  const modoScelto = () => leggiLS(K_MODO);
  // dove si e', a partire dalla radice del sito (per esempio "corsi/fisica/index.html"); nell'anteprima conta l'indirizzo del sito, non quello della cornice
  function qui() {
    try { const u = new URL(document.baseURI); let p = u.pathname; const r = RADICE ? new URL(RADICE).pathname : '/'; if (p.indexOf(r) === 0) p = p.slice(r.length); return (p || 'index.html') + (location.hash || ''); }
    catch (e) { return 'index.html'; }
  }
  const nomePagina = () => qui().split('#')[0].split('/').pop() || 'index.html';
  const suTutorial = () => nomePagina() === 'tutorial.html';
  function vai(url) { if (nellAnteprima()) window.__anteprimaVai(url); else location.href = url; }
  // la pagina da cui si arriva alla guida (per tornarci dopo la scelta): solo indirizzi del sito, relativi alla radice
  function destinazione() {
    let d = ''; try { d = sessionStorage.getItem(K_DA) || ''; } catch (e) {}
    return /^[a-z0-9\-\/]+\.html(#[^<>"'\s]*)?$/i.test(d) && d.indexOf('..') < 0 && d.indexOf('//') < 0 ? d : '';
  }
  function apriTutorial() { try { sessionStorage.setItem(K_DA, qui()); } catch (e) {} vai(RADICE + 'tutorial.html'); }
  // la pausa di «Accudisci» nel classico: le barre restano dove sono e il conto verso la morte si ferma; al ritorno riparte
  function pausaCura() {
    const st = leggiCura(), ora = adesso();
    if (!st || st.morto || +st.pausa > 0 || !curaPartita(st)) return;
    st.p = barreCura(st, ora); st.t = ora;
    if (!+st.zeroDa && +st.previsto > 0 && +st.previsto <= ora) st.zeroDa = +st.previsto;
    st.pausa = ora;
    try { localStorage.setItem(CURA, JSON.stringify(st)); } catch (e) {}
  }
  function riprendiCura() {
    const st = leggiCura(), ora = adesso();
    if (!st || !(+st.pausa > 0)) return;
    const d = Math.max(0, ora - st.pausa);
    st.t = ora;
    if (+st.zeroDa) st.zeroDa += d;
    if (+st.previsto) st.previsto += d;
    delete st.pausa;
    try { localStorage.setItem(CURA, JSON.stringify(st)); } catch (e) {}
  }
  // cambia versione e ricarica (o va dove serve: dal profilo e dai giochi il classico riporta alla pagina iniziale)
  function cambiaModo(nuovo, dove) {
    if (nuovo && !SBLOCCATO) return;
    try { localStorage.setItem(K_MODO, nuovo ? 'nuovo' : 'classico'); sessionStorage.setItem('cortex-modo-avviso', nuovo ? 'nuovo' : 'classico'); } catch (e) {}
    if (nuovo) riprendiCura(); else pausaCura();
    if (!dove && !nuovo && (PAGINE_NUOVE.indexOf(nomePagina()) >= 0 || suTutorial())) dove = RADICE + 'index.html';
    if (dove) vai(dove);
    else if (nellAnteprima()) vai(RADICE + qui());
    else location.reload();
  }

  /* ================= i tutorial e le novita' =================
     Stanno in assets/guida.js, che si carica solo quando serve (non pesa sulle pagine): un tutorial e' un video breve con le didascalie,
     le novita' sono un messaggio con l'elenco delle cose nuove.
     - Un pulsante con data-cx-video="nome" apre quel tutorial; se ha anche data-cx-video-auto, il tutorial parte da solo la prima
       volta che si apre la pagina con il nuovo Cortex acceso (una volta per tutorial: giochi e profilo).
     - Le novita' compaiono una volta a chi ha il nuovo Cortex acceso, fuori dai corsi; alzando NOVITA_V ricompaiono a tutti
       (e' il messaggio per le prossime versioni: l'elenco e' in guida.js). Un elemento con data-cx-novita le riapre.
     In "cortex-guide-v1": { novita: versione vista, visti: { nome: quando }, muto: niente aperture automatiche (per le prove) }.
     GUIDA_V e' l'md5 di guida.js: lo scrive lavoro/guida/monta-guida.py, cosi' un guida.js nuovo arriva subito ai visitatori. */
  const K_GUIDE = 'cortex-guide-v1', GUIDA_V = '8813859d', NOVITA_V = 2;
  function statoGuide() { const g = oggetto(leggiLS(K_GUIDE)) || {}; if (!g.visti || typeof g.visti !== 'object') g.visti = {}; return g; }
  function scriviGuide(g) { try { localStorage.setItem(K_GUIDE, JSON.stringify(g)); } catch (e) {} }
  function guidaVista(nome) { const g = statoGuide(); if (!g.visti[nome]) { g.visti[nome] = adesso(); scriviGuide(g); } }
  function novitaViste() { const g = statoGuide(); if (g.novita !== NOVITA_V) { g.novita = NOVITA_V; scriviGuide(g); } }
  let guidaInArrivo = null;
  function caricaGuida() {
    if (window.CortexGuida) return Promise.resolve(window.CortexGuida);
    if (!guidaInArrivo) guidaInArrivo = new Promise((ok, no) => {
      const el = document.createElement('script'); el.src = RADICE + 'assets/guida.js?v=' + GUIDA_V; el.async = true;
      el.onload = () => { if (window.CortexGuida) ok(window.CortexGuida); else { guidaInArrivo = null; no(new Error('guida')); } };
      el.onerror = () => { guidaInArrivo = null; el.remove(); no(new Error('guida')); };
      document.head.appendChild(el);
    });
    return guidaInArrivo;
  }
  /* ---------- l'Agenda nelle altre pagine ----------
     Il motore (agenda-motore.js) si carica solo quando serve: nei corsi se c'e' un piano attivo, nella pagina principale e nel profilo se
     l'Agenda e' usata. I due codici li scrive strumenti/aggiorna.py. */
  const AGENDA_MOTORE_V = 'b992b426', AGENDA_CORSO_V = '0b827fd3';
  const inArrivo = {};
  function caricaFile(file, v) {
    if (!inArrivo[file]) inArrivo[file] = new Promise((ok, no) => {
      const el = document.createElement('script'); el.src = RADICE + 'assets/' + file + '?v=' + v; el.async = true;
      el.onload = ok; el.onerror = () => { delete inArrivo[file]; el.remove(); no(new Error(file)); };
      document.head.appendChild(el);
    });
    return inArrivo[file];
  }
  function caricaAgenda() { return (window.CortexAgenda ? Promise.resolve() : caricaFile('agenda-motore.js', AGENDA_MOTORE_V)).then(() => window.CortexAgenda); }
  // nei corsi: a fine sessione il riquadro «Piano di oggi», e il ritorno all'Agenda se la sessione e' partita da li'
  function agendaNelCorso() { if (window.__cortexAgenda || haPiano()) caricaAgenda().then(() => caricaFile('agenda-corso.js', AGENDA_CORSO_V)).catch(() => {}); }
  // la voce «Agenda» nei menu: le pagine degli argomenti sono piu' di mille e non ce l'hanno scritta
  function vociAgenda() {
    document.querySelectorAll('.nav-link, .menu-tel-voci').forEach(n => {
      if (n.querySelector('a[href*="agenda.html"]')) return;
      const a = document.createElement('a'); a.href = RADICE + 'agenda.html'; a.textContent = 'Agenda';
      n.insertBefore(a, n.children[1] || null);
    });
  }
  const apriVideo = (nome, opz) => caricaGuida().then(G => G.apri(nome, opz)).catch(() => false);
  const apriNovita = opz => caricaGuida().then(G => G.novita(opz)).catch(() => false);

  /* ================= interfaccia comune a tutte le pagine =================
     Avatar con il livello nella barra in alto, avvisi (nuovo livello, spille, obiettivo del giorno) e,
     nei corsi, l'exp che sale a ogni risposta e il riepilogo a fine sessione. */
  const QUI = document.currentScript && document.currentScript.src ? document.currentScript.src : '';
  let RADICE = '';
  try { RADICE = new URL('../', QUI).href; } catch (e) { RADICE = ''; }
  const PAGINA_PROFILO = RADICE + 'profilo.html';
  const FERMO = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const suProfilo = /\/profilo\.html$/.test(location.pathname);

  const STILE = `
.cxp-chip{position:relative;flex:none;display:inline-flex;flex-direction:column;align-items:center;gap:2px;width:64px;text-decoration:none;color:inherit;-webkit-tap-highlight-color:transparent}
.cxp-chip:focus-visible{outline:2px solid #3DF5A6;outline-offset:2px;border-radius:12px}
.cxp-tondo{position:relative;display:block;width:28px;height:28px;transition:transform .35s cubic-bezier(.34,1.56,.64,1)}
.cxp-chip:hover .cxp-tondo{transform:scale(1.1)}
.cxp-anello{display:block;width:100%;height:100%;border-radius:50%;padding:2px;background:conic-gradient(#3DF5A6 0turn,#5B8CFF calc(var(--p,0)*.55turn),#FF4D9D calc(var(--p,0)*1turn),rgba(125,137,163,.3) 0)}
.cxp-foto{display:block;width:100%;height:100%;border-radius:50%;overflow:hidden;background:#0B1020}
.cxa{display:block;width:100%;height:100%}
/* sotto l'avatar: l'exp di questo livello su quella che serve per il prossimo */
.cxp-xp{position:relative;display:block;width:100%;height:12px;border-radius:99px;background:#0B1020;box-shadow:inset 0 0 0 1px rgba(255,255,255,.16);overflow:hidden}
.cxp-xp i{position:absolute;left:0;top:0;bottom:0;width:calc(var(--p,0)*100%);min-width:3px;border-radius:99px;background:linear-gradient(90deg,#3DF5A6,#5B8CFF 55%,#FF4D9D);opacity:.9;transition:width .9s cubic-bezier(.22,1,.36,1)}
.cxp-xp b{position:relative;display:block;text-align:center;font:600 10px/12px var(--f-mono,"IBM Plex Mono",ui-monospace,monospace);letter-spacing:.01em;color:#fff;text-shadow:0 0 2px #04060C,0 0 2px #04060C,0 1px 1px #04060C;font-variant-numeric:tabular-nums;white-space:nowrap}
.cxp-chip.cxp-batte .cxp-anello{animation:cxp-batte .6s cubic-bezier(.34,1.56,.64,1)}
@keyframes cxp-batte{40%{transform:scale(1.16)}}
.rm-nav-in .cxp-chip{margin:-4px 0}
/* nella barra dei corsi l'avatar non deve mandare a capo le altre voci: se lo spazio manca si accorcia l'etichetta dell'anno */
.rm-nav-in .rm-back,.rm-nav-in .rm-prog{flex:none;white-space:nowrap}
.rm-nav-in .rm-dove{min-width:0;overflow:hidden;text-overflow:ellipsis}
@media (max-width:480px){.rm-nav .rm-nav-in{gap:2px;padding-left:14px;padding-right:12px}html body .rm-nav-in .rm-prog{padding:6px 8px}.rm-nav-in:has(.cxp-chip) .rm-dove{display:none}.rm-nav-in .rm-dove+.cxp-chip{margin-left:auto}}
@media (max-width:400px){.rm-nav .rm-dove{display:none}}
@media (max-width:349px){.rm-nav-in .rm-prog:not(.rm-agenda){display:none}}
@media (max-width:380px){.cxp-chip{width:54px}.cxp-xp b{font-size:9px}}
.cxp-piu{position:fixed;z-index:400;pointer-events:none;padding:3px 10px;border-radius:999px;background:linear-gradient(100deg,#3DF5A6,#5B8CFF 60%,#FF4D9D);color:#04060C;font:700 12.5px/1.5 var(--f-mono,"IBM Plex Mono",ui-monospace,monospace);white-space:nowrap;box-shadow:0 8px 24px -8px rgba(91,140,255,.9);animation:cxp-sale 1.5s cubic-bezier(.22,1,.36,1) forwards}
@keyframes cxp-sale{0%{opacity:0;transform:translate(-50%,-8px) scale(.8)}18%{opacity:1;transform:translate(-50%,6px) scale(1)}70%{opacity:1;transform:translate(-50%,10px)}100%{opacity:0;transform:translate(-50%,18px)}}
.cxp-avvisi{position:fixed;z-index:390;left:0;right:0;bottom:calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;gap:8px;padding:0 12px;pointer-events:none}
.cxp-avvisi.cxp-su{bottom:auto;top:calc(54px + env(safe-area-inset-top,0px));flex-direction:column-reverse}
.cxp-su .cxp-avviso{animation-name:cxp-scende}
@keyframes cxp-scende{from{opacity:0;transform:translateY(-14px) scale(.97)}}
.cxp-avviso{pointer-events:auto;position:relative;display:flex;align-items:center;gap:12px;width:min(440px,100%);padding:12px 40px 12px 12px;border-radius:20px;background:#0D1323;border:1px solid rgba(255,255,255,.16);color:#EEF3FF;font:500 14px/1.45 var(--f-testo,var(--f-body,"Plus Jakarta Sans",system-ui,sans-serif));box-shadow:0 24px 60px -18px rgba(0,0,0,.9),0 0 50px -24px rgba(91,140,255,.9);animation:cxp-entra .5s cubic-bezier(.22,1,.36,1)}
.cxp-avviso.cxp-via{opacity:0;transform:translateY(10px);transition:opacity .3s,transform .3s}
@keyframes cxp-entra{from{opacity:0;transform:translateY(16px) scale(.97)}}
.cxp-avviso::before{content:"";position:absolute;left:18px;right:18px;top:-1px;height:2px;border-radius:2px;background:linear-gradient(90deg,#3DF5A6,#5B8CFF 55%,#FF4D9D)}
.cxp-avviso-foto{flex:none;display:block;width:48px;height:48px;border-radius:50%;overflow:hidden;background:#0B1020;box-shadow:0 0 0 2px #5B8CFF}
a.cxp-avviso-foto:hover{box-shadow:0 0 0 2px #3DF5A6}
.cxp-avviso-t{min-width:0;flex:1}
.cxp-avviso-t b{display:block;font:700 15px/1.3 var(--f-display,"Syne",system-ui,sans-serif);letter-spacing:-.01em}
.cxp-avviso-t span{display:block;color:#B4BED3;font-size:13px}
.cxp-avviso-t a{display:inline-block;margin-top:3px;color:#3DF5A6;font-weight:600;font-size:13px;text-underline-offset:3px}
.cxp-chiudi{position:absolute;right:6px;top:6px;width:30px;height:30px;border:0;border-radius:50%;background:transparent;color:#7D89A3;cursor:pointer;display:grid;place-items:center}
.cxp-chiudi:hover{background:rgba(255,255,255,.08);color:#EEF3FF}
.cxp-chiudi svg{width:14px;height:14px}
.cxp-fine{display:flex;align-items:center;gap:14px;margin:4px 0 2px;padding:14px 16px;border-radius:18px;border:1px solid var(--bordo-2,rgba(255,255,255,.15));background:var(--vetro,rgba(255,255,255,.04));font-family:var(--f-body,var(--f-testo,system-ui,sans-serif))}
.cxp-fine .cxp-chip{width:auto;margin-right:6px}
.cxp-fine .cxp-tondo{width:58px;height:58px}
.cxp-fine .cxp-anello{padding:3px}
.cxp-fine-t{min-width:0;flex:1;display:grid;gap:5px}
.cxp-fine-n{margin:0;color:var(--ink,#EEF3FF);font-size:1rem}
.cxp-fine-n b{font:800 1.3rem/1 var(--f-display,"Syne",system-ui,sans-serif);letter-spacing:-.02em;background:linear-gradient(100deg,#3DF5A6,#5B8CFF 55%,#FF4D9D);-webkit-background-clip:text;background-clip:text;color:transparent;margin-right:4px}
html[data-theme="light"] .cxp-fine-n b{background:linear-gradient(100deg,#0E9F6E,#2F63E8 55%,#D6247A);-webkit-background-clip:text;background-clip:text}
.cxp-barra{height:7px;border-radius:99px;background:var(--vetro-2,rgba(255,255,255,.08));overflow:hidden}
.cxp-barra i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#3DF5A6,#5B8CFF 55%,#FF4D9D);transition:width .9s cubic-bezier(.22,1,.36,1)}
.cxp-fine-s{margin:0;color:var(--ink-2,#B4BED3);font-size:.86rem;line-height:1.45}
.cxp-fine-s b{color:var(--ink,#EEF3FF);font-weight:600}
.cxp-fine-s a{color:inherit;text-underline-offset:3px}
.cxp-fine-s .cxp-ok{color:var(--ok,#3DF5A6);font-weight:600}
@media (max-width:420px){.cxp-fine{gap:12px;padding:12px}.cxp-fine .cxp-tondo{width:50px;height:50px}}
@media (prefers-reduced-motion:reduce){.cxp-chip,.cxp-avviso,.cxp-barra i{transition:none;animation:none}.cxp-piu{animation:cxp-fermo 1.5s forwards}.cxp-chip.cxp-batte .cxp-anello{animation:none}}
@keyframes cxp-fermo{0%,80%{opacity:1;transform:translate(-50%,8px)}100%{opacity:0;transform:translate(-50%,8px)}}

.cxm{box-sizing:border-box;max-width:980px;margin:0 auto;padding:16px 18px 18px;border-radius:22px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);color:#EEF3FF;font-family:"Plus Jakarta Sans","Segoe UI",system-ui,sans-serif;text-align:left}
.cxm-fuori{padding-top:4px;padding-bottom:34px}
/* in home le missioni stanno in fondo, sopra l'onda del piede di pagina (alta 90px): lo spazio sotto la lascia libera */
.cxm-fuori.cxm-fondo{padding-top:8px;padding-bottom:104px}
.cxm-testa{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 14px;margin:0 0 12px}
.cxm-testa h2{margin:0;font-family:Syne,"Plus Jakarta Sans",system-ui,sans-serif;font-weight:700;font-size:1.15rem;letter-spacing:-.01em;line-height:1.2}
.cxm-testa p{margin:0;color:#B4BED3;font-size:.84rem;line-height:1.4}
.cxm ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.cxm li{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:7px 10px;min-width:0;padding:10px 13px 11px;border-radius:14px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.035)}
.cxm-t small{display:block;margin-top:2px;font-weight:500;font-size:.76rem;color:#7D89A3;text-decoration:none}
.cxm li.cxm-fatta{border-color:rgba(61,245,166,.5);background:rgba(61,245,166,.07)}
.cxm-dove{font-family:"IBM Plex Mono",ui-monospace,Consolas,monospace;font-size:.68rem;color:#7D89A3}
.cxm-t{font-weight:600;font-size:.92rem;line-height:1.3}
a.cxm-t{display:block;color:inherit;text-decoration:none}
/* tutta la riga porta dove si fa la missione: sul telefono e' un bersaglio comodo da toccare */
.cxm li{position:relative}
a.cxm-t::after{content:"";position:absolute;inset:0;border-radius:inherit}
.cxm li:has(a.cxm-t:hover){background:rgba(255,255,255,.06)}
a.cxm-t .cxm-tt{text-decoration:underline;text-decoration-color:rgba(255,255,255,.3);text-underline-offset:3px}
a.cxm-t:hover .cxm-tt{text-decoration-color:#3DF5A6}
a.cxm-t:focus-visible{outline:0}
a.cxm-t:focus-visible::after{outline:2px solid #3DF5A6;outline-offset:2px}
.cxm-b{grid-column:1/-1;display:block;height:5px;align-self:end;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden}
.cxm-b i{display:block;height:100%;border-radius:99px;background:linear-gradient(100deg,#3DF5A6,#5B8CFF 48%,#FF4D9D)}
.cxm-n{font-family:"IBM Plex Mono",ui-monospace,Consolas,monospace;font-size:.78rem;line-height:1.5;color:#B4BED3;white-space:nowrap}
.cxm-fatta .cxm-n{color:#3DF5A6}
@media (max-width:760px){.cxm{padding:14px 13px 15px;border-radius:18px}.cxm ul{grid-template-columns:minmax(0,1fr);gap:8px}}

/* l'interruttore «Fun», sotto il logo: spento, solo lo studio; acceso, avatar, livelli e giochi (e il nome diventa Cortex.fun).
   Una faccina rotola da una parte all'altra: dorme da spento, ride da acceso. La scritta sale di qualche pixel per fargli posto
   (lo fa gia' lo stile nella <head> di ogni pagina, con la classe cx-sbloccato: niente salti quando l'interruttore arriva) */
.cx-firma{position:relative;display:inline-flex;align-items:center;flex:none;margin-right:auto;--fx:50px;--fy:3px}
.cx-firma>.logo{margin-right:0}
.cx-firma>.cx-fun{position:absolute;left:var(--fx);top:50%;margin-top:var(--fy);animation:cx-fun-entra .3s ease-out both}
@keyframes cx-fun-entra{from{opacity:0}}
.cx-fun{--w:50px;--h:18px;--k:14px;position:relative;display:inline-block;flex:none;width:var(--w);height:var(--h);margin:0;padding:0;border:0;border-radius:999px;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18);color:var(--ink-2,#B4BED3);font:800 .64rem/1 var(--f-display,"Syne","Plus Jakarta Sans",system-ui,sans-serif);letter-spacing:.05em;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .35s,box-shadow .35s,color .35s}
.cx-fun::before{content:"";position:absolute;inset:-2px -9px -9px}
.cx-fun-t{position:absolute;top:0;bottom:0;left:calc(var(--k) + 2px);right:0;display:grid;place-items:center;padding-top:1px;transition:transform .5s var(--molla,cubic-bezier(.34,1.56,.64,1))}
.cx-fun-faccia{position:absolute;left:2px;top:calc((var(--h) - var(--k)) / 2);width:var(--k);height:var(--k);transition:transform .6s var(--molla,cubic-bezier(.34,1.56,.64,1)),scale .2s}
.cx-fun-faccia svg{display:block;width:100%;height:100%;overflow:visible}
.cx-fun .f-tondo{fill:#C3CCDE;transition:fill .3s}
.cx-fun .f-tratti{fill:none;stroke:#1B2238;stroke-width:1.8;stroke-linecap:round}
.cx-fun .f-gioia,.cx-fun .f-guance{opacity:0;transition:opacity .2s .1s}
.cx-fun .f-sonno{transition:opacity .2s .1s}
.cx-fun-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.cx-fun:is([aria-checked="true"],[data-acceso]){background:var(--fluo,linear-gradient(100deg,#3DF5A6,#5B8CFF 48%,#FF4D9D));box-shadow:0 0 16px -3px rgba(255,77,157,.6);color:#0B1020}
.cx-fun:is([aria-checked="true"],[data-acceso]) .cx-fun-faccia{transform:translateX(calc(var(--w) - var(--k) - 4px)) rotate(360deg)}
.cx-fun:is([aria-checked="true"],[data-acceso]) .cx-fun-t{transform:translateX(calc(-2px - var(--k)))}
.cx-fun:is([aria-checked="true"],[data-acceso]) .f-tondo{fill:#FFFFFF}
.cx-fun:is([aria-checked="true"],[data-acceso]) .f-sonno{opacity:0}
.cx-fun:is([aria-checked="true"],[data-acceso]) :is(.f-gioia,.f-guance){opacity:1}
@media (hover:hover){
.cx-fun:hover{box-shadow:inset 0 0 0 1px rgba(255,255,255,.34)}
.cx-fun:hover .cx-fun-faccia{transform:translateX(2px) rotate(-18deg)}
.cx-fun[aria-checked="true"]:hover{box-shadow:0 0 20px -2px rgba(255,77,157,.8)}
.cx-fun[aria-checked="true"]:hover .cx-fun-faccia{transform:translateX(calc(var(--w) - var(--k) - 6px)) rotate(378deg)}
}
.cx-fun:active .cx-fun-faccia{scale:.84}
.cx-fun:focus-visible{outline:2px solid #3DF5A6;outline-offset:3px}
@media (max-width:720px){.cx-firma{--fx:44px}.cx-fun{--w:48px;--h:17px;--k:13px;font-size:.6rem}}
@media (max-width:420px){.cx-firma{--fx:40px;--fy:2px}.cx-fun{--w:46px;--h:16px;--k:12px;font-size:.58rem}}
html.cx-fun-arriva .cx-fun-faccia{animation:cx-fun-salta .7s var(--molla,cubic-bezier(.34,1.56,.64,1)) .45s}
@keyframes cx-fun-salta{35%{scale:1.4}}
/* coriandoli quando si accende, tre «z» quando si spegne */
.cx-festa{position:fixed;z-index:2147480000;width:0;height:0;pointer-events:none}
.cx-festa i{position:absolute;left:-2.5px;top:-2.5px;width:5px;height:5px;border-radius:1px}
.cx-festa b{position:absolute;left:-3px;top:-10px;font:800 10px/1 var(--f-display,"Syne",system-ui,sans-serif);color:#C3CCDE}
@media (prefers-reduced-motion:reduce){.cx-fun,.cx-fun *,.cx-firma>.cx-fun{transition:none!important;animation:none!important}}
.cxp-avviso-foto.cxp-logo{display:grid;place-items:center;background:#0B1020}
.cxp-logo img{width:34px;height:34px}
`;
  function mettiStile() {
    if (document.getElementById('cxp-stile')) return;
    const st = document.createElement('style'); st.id = 'cxp-stile'; st.textContent = STILE;
    document.head.appendChild(st);
  }
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

  // l'avatar tondo con l'anello dell'exp (il livello sta nell'etichetta, non sopra la foto)
  // l'avatar tondo e' l'unica porta per il profilo; sotto, la barra con l'exp del livello: fatta / necessaria
  function chipHtml(r, opz) {
    opz = opz || {};
    const tag = opz.senzaLink ? 'span' : 'a';
    const x = Math.max(0, Math.min(r.perLivello - 1, Math.floor(r.nelLivello)));
    const eti = 'Il tuo profilo: livello ' + r.livello + ', ' + fmt(x) + ' exp su ' + fmt(r.perLivello) + ' per il livello ' + (r.livello + 1);
    const barra = opz.senzaBarra ? '' : `<span class="cxp-xp" style="--p:${r.frazione.toFixed(3)}"><i></i><b>${x}/${r.perLivello}</b></span>`;
    return `<${tag} class="cxp-chip"${opz.senzaLink ? '' : ` href="${esc(PAGINA_PROFILO)}" aria-label="${esc(eti)}" title="${esc(eti)}"`}${suProfilo && !opz.senzaLink ? ' aria-current="page"' : ''}>` +
      `<span class="cxp-tondo"><span class="cxp-anello" style="--p:${r.frazione.toFixed(3)}"><span class="cxp-foto">${AV.svg(r.avatar, { taglio: 'viso' })}</span></span></span>${barra}</${tag}>`;
  }
  let elChip = null;
  function disegnaChip() {
    if (!NUOVO) return;
    const r = riassunto();
    const ospite = document.querySelector('.rm-nav-in') || document.querySelector('.nav-in');
    if (!ospite) return;
    const t = document.createElement('template'); t.innerHTML = chipHtml(r);
    const nuovo = t.content.firstChild;
    if (elChip && elChip.parentNode) elChip.replaceWith(nuovo);
    else {
      const menu = ospite.querySelector('.menu-tel');
      if (menu) ospite.insertBefore(nuovo, menu); else ospite.appendChild(nuovo);
    }
    elChip = nuovo;
  }

  /* ---------- avvisi in basso ---------- */
  let elAvvisi = null;
  function avviso(titolo, righe, opz) {
    opz = opz || {};
    if (!elAvvisi) { elAvvisi = document.createElement('div'); elAvvisi.className = 'cxp-avvisi' + (inCorso ? ' cxp-su' : ''); elAvvisi.setAttribute('role', 'status'); elAvvisi.setAttribute('aria-live', 'polite'); document.body.appendChild(elAvvisi); }
    const el = document.createElement('div'); el.className = 'cxp-avviso';
    const foto = opz.logo ? '' : AV.svg(riassunto().avatar, { taglio: 'viso' });
    const testa = opz.logo ? `<span class="cxp-avviso-foto cxp-logo"><img src="${esc(RADICE + 'assets/cortex-simbolo.png')}" alt=""></span>`
      : suProfilo || !NUOVO ? `<span class="cxp-avviso-foto">${foto}</span>` : `<a class="cxp-avviso-foto" href="${esc(PAGINA_PROFILO)}" aria-label="Apri il tuo profilo">${foto}</a>`;
    const link = opz.link ? `<a href="${esc(opz.link.href)}"${opz.link.dati ? ' ' + opz.link.dati : ''}>${esc(opz.link.testo)}</a>` : '';
    el.innerHTML = testa + `<span class="cxp-avviso-t"><b>${esc(titolo)}</b>${(righe || []).map(x => `<span>${esc(x)}</span>`).join('')}${link}</span><button type="button" class="cxp-chiudi" aria-label="Chiudi">${X}</button>`;
    let timer = 0;
    const via = () => { clearTimeout(timer); el.classList.add('cxp-via'); setTimeout(() => el.remove(), 320); };
    const parti = () => { clearTimeout(timer); timer = setTimeout(via, opz.durata || 7000); };
    el.querySelector('.cxp-chiudi').addEventListener('click', via);
    el.addEventListener('pointerenter', () => clearTimeout(timer));
    el.addEventListener('pointerleave', parti);
    el.addEventListener('focusin', () => clearTimeout(timer));
    el.addEventListener('focusout', parti);
    while (elAvvisi.children.length >= 2) elAvvisi.firstChild.remove();
    elAvvisi.appendChild(el); parti();
    return el;
  }
  const elenco = a => a.length <= 4 ? a.join(', ') : a.slice(0, 3).join(', ') + ' e altri ' + (a.length - 3);
  function nomeSpilla(id) {
    const sp = SPILLE_SPECIALI.find(x => x.id === id); if (sp) return sp.nome;
    const slug = id.replace(/^spilla:/, '');
    const c = ((window.CATALOGO || {}).corsi || []).find(x => x.slug === slug);
    if (c) return c.titolo;
    if (inCorso && location.pathname.indexOf('/corsi/' + slug + '/') >= 0) return (document.title.split(' · ')[0] || 'questo corso').trim();
    return slug.replace(/-/g, ' ');
  }
  // un solo avviso per tutto cio' che e' successo con questa risposta: livello, spille, obiettivo del giorno
  function avvisaEsito(e) {
    const righe = []; let titolo = '';
    const nomi = e.nuoveSpille.map(nomeSpilla);
    if (e.livello > e.primaLivello) {
      titolo = 'Livello ' + e.livello + ' · ' + titoloDi(e.livello);
      if (e.nuoviOggetti.length) righe.push('Hai sbloccato: ' + elenco(e.nuoviOggetti.map(o => o.nome)));
    }
    if (nomi.length) {
      if (titolo) righe.push((nomi.length === 1 ? 'Nuova spilla: ' : 'Nuove spille: ') + elenco(nomi));
      else if (nomi.length === 1) { titolo = 'Nuova spilla: ' + nomi[0]; righe.push('Puoi appuntarla sui vestiti del tuo avatar'); }
      else { titolo = 'Nuove spille'; righe.push(elenco(nomi)); }
    }
    if (e.missioni && e.missioni.length) {
      const premio = '+' + e.delta + ' exp' + (e.molt && e.molt !== 1 ? ' (' + volte(e.molt) + ' con «Accudisci»)' : '') + (e.tutteLeMissioni ? ': le hai chiuse tutte e tre' : '');
      if (titolo) righe.push((e.missioni.length === 1 ? 'Missione compiuta: ' : 'Missioni compiute: ') + elenco(e.missioni) + ' (' + premio + ')');
      else { titolo = e.missioni.length === 1 ? 'Missione compiuta' : 'Missioni compiute'; e.missioni.forEach(t => righe.push(t)); righe.push(premio); }
    }
    if (e.piano) {
      const regalo = '+' + (e.delta + e.bonus) + ' exp' + (e.serie > 1 ? ' · ' + e.serie + ' giorni di fila' : '');
      if (titolo) righe.push('Piano di oggi chiuso: ' + regalo); else { titolo = 'Piano di oggi chiuso'; righe.push(regalo); }
    } else if (e.obiettivoRaggiunto) {
      const regalo = '+' + e.bonus + ' exp in regalo' + (e.serie > 1 ? ' · ' + e.serie + ' giorni di fila' : '');
      if (titolo) righe.push('Obiettivo di oggi raggiunto: ' + regalo);
      else { titolo = 'Obiettivo di oggi raggiunto'; righe.push(regalo); }
    }
    // con oggetti o spille nuove, un collegamento che apre l'editor del profilo (profilo.html#personalizza apre la finestra)
    const daProvare = (e.livello > e.primaLivello && e.nuoviOggetti.length) || nomi.length;
    if (titolo) avviso(titolo, righe, { durata: 8000, link: daProvare ? { href: PAGINA_PROFILO + '#personalizza', testo: 'Personalizza l\'avatar' } : null });
  }

  /* ---------- le missioni del giorno: compaiono dove la pagina ha un elemento con data-missioni ---------- */
  // dove si studia: l'ultimo corso aperto (nelle pagine dei giochi lo sa gia' vite.js), altrimenti l'elenco dei corsi
  function doveStudiare() {
    try { if (window.CortexVite && window.CortexVite.doveStudiare) return window.CortexVite.doveStudiare().href; } catch (e) {}
    let meglio = null, quando = 0;
    try {
      ((window.CATALOGO || {}).corsi || []).forEach(c => {
        const k = c && c.progressi && c.progressi.chiave; if (!k || !c.href) return;
        const s = JSON.parse(localStorage.getItem(k) || 'null'), pr = s && s.prog; if (!pr) return;
        for (const id in pr) if (pr[id] && +pr[id].t > quando) { quando = +pr[id].t; meglio = c; }
      });
    } catch (e) {}
    try { if (meglio) return new URL(meglio.href, RADICE).href; } catch (e) {}
    return RADICE + 'index.html#percorso';
  }
  // una riga per missione: che cosa fare (con il collegamento al posto dove si fa), a che punto sei e la barra
  function missioniHtml() {
    const lista = statoMissioni(), fatte = lista.filter(x => x.fatta).length;
    const sotto = fatte === lista.length ? 'Tutte completate: a domani per le prossime.' : fatte + ' su ' + lista.length + ' · +' + MISS.exp + ' exp l\'una, +' + MISS.tutte + ' se le completi tutte';
    const studio = inCorso ? '' : doveStudiare();
    return `<div class="cxm-testa"><h2>Missioni di oggi</h2><p>${esc(sotto)}</p></div><ul>` + lista.map(x => {
      const g = x.gioco ? GIOCHI[x.gioco] || GIOCHI.corsa : null;
      const qui = g ? !!document.querySelector(g.segno) : inCorso;
      const href = x.fatta || qui ? '' : g ? RADICE + g.pagina : studio;
      const dentro = `<span class="cxm-tt">${esc(x.testo)}</span>` + (g ? `<small>${esc(g.nome)}</small>` : '');
      return `<li class="${x.fatta ? 'cxm-fatta' : ''}">${href ? `<a class="cxm-t" href="${esc(href)}">${dentro}</a>` : `<span class="cxm-t">${dentro}</span>`}` +
        `<span class="cxm-n">${x.fatta ? 'Fatta · +' + MISS.exp + ' exp' : fmt(x.fatto) + '/' + fmt(x.n)}</span><span class="cxm-b" aria-hidden="true"><i style="width:${Math.round(100 * x.fatto / x.n)}%"></i></span></li>`;
    }).join('') + '</ul>';
  }
  function disegnaMissioni() {
    if (!NUOVO) return;
    const dove = document.querySelectorAll('[data-missioni]'); if (!dove.length) return;
    const html = missioniHtml();
    dove.forEach(el => { el.classList.add('cxm'); if (el.__html !== html) { el.innerHTML = html; el.__html = html; } if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', 'Missioni di oggi'); });
  }

  const volte = m => '×' + String(m).replace('.', ',');
  /* ---------- nei corsi: "+10 exp" vicino all'avatar e riepilogo a fine sessione ---------- */
  function piu(n, molt) {
    if (!elChip || !(n > 0)) return;
    const r = elChip.getBoundingClientRect();
    const inVista = r.bottom > 8 && r.top < window.innerHeight;       // scorrendo la pagina l'avatar esce dallo schermo
    const el = document.createElement('span'); el.className = 'cxp-piu'; el.textContent = '+' + n + ' exp' + (molt && molt !== 1 ? ' ' + volte(molt) : '');
    el.style.left = (inVista ? Math.max(48, Math.min(window.innerWidth - 48, r.left + r.width / 2)) : window.innerWidth - 56) + 'px';
    el.style.top = (inVista ? r.bottom + 2 : 12) + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1600);
    elChip.classList.remove('cxp-batte'); void elChip.offsetWidth; elChip.classList.add('cxp-batte');
  }
  const sessione = { exp: 0, finita: false, risposte: 0, molt: 1 };
  function fineHtml() {
    const r = riassunto();
    const zero = sessione.exp <= 0;
    const riga1 = zero
      ? '<b>+0 exp</b> questa volta'
      : `<b>+${fmt(sessione.exp)} exp</b> in questa sessione` + (sessione.molt !== 1 ? ` · ${volte(sessione.molt)} con «Accudisci»` : '');
    const prossimo = `Livello ${r.livello} · ${esc(r.titolo)} · mancano <b>${fmt(r.mancano)} exp</b> al livello ${r.livello + 1}`;
    const oggi = r.piano                                           // il conto del piano lo mostra gia' agenda-corso.js, subito sotto
      ? !r.serie ? 'Chiudi il piano di oggi: comincia la serie dei giorni di fila' : r.oggiConta ? `${r.serie} ${r.serie === 1 ? 'giorno' : 'giorni'} di fila` : `Serie di ${r.serie} ${r.serie === 1 ? 'giorno' : 'giorni'} da tenere viva`
      : r.obiettivoFatto
      ? `<span class="cxp-ok">Obiettivo di oggi raggiunto</span>` + (r.serie > 1 ? ` · ${r.serie} giorni di fila` : '')
      : `Obiettivo di oggi: ${fmt(r.expOggi)} di ${r.obiettivo} exp` + (r.serie > 0 ? ` · serie di ${r.serie} ${r.serie === 1 ? 'giorno' : 'giorni'} da tenere viva` : '');
    const nota = zero ? 'Le domande già consolidate oggi non danno exp: prova quelle nuove o gli errori da rivedere.' : oggi;
    const invito = carica().avatar ? '' : `<p class="cxp-fine-s"><a href="${esc(PAGINA_PROFILO + '#personalizza')}"><b>Personalizza il tuo avatar</b></a>: ogni livello sblocca pezzi nuovi.</p>`;
    // le missioni del giorno, in una riga: quante ne hai chiuse e a che punto e' la prossima che si fa studiando
    const mm = statoMissioni(), aperta = mm.find(x => !x.gioco && !x.fatta);
    const missioni = `<p class="cxp-fine-s">Missioni di oggi: ${mm.filter(x => x.fatta).length} su ${mm.length}` + (aperta ? ` · ${esc(aperta.testo)} (${fmt(aperta.fatto)} di ${fmt(aperta.n)})` : '') + '</p>';
    return `${chipHtml(r, { senzaBarra: true })}<div class="cxp-fine-t"><p class="cxp-fine-n">${riga1}</p><div class="cxp-barra" aria-hidden="true"><i style="width:${(r.frazione * 100).toFixed(1)}%"></i></div><p class="cxp-fine-s">${prossimo}</p><p class="cxp-fine-s">${nota}</p>${missioni}${invito}</div>`;
  }
  function mettiFine() {
    const scheda = document.querySelector('#sess .qcard'); if (!scheda) return;
    const testa = scheda.querySelector('.result-head'); if (!testa) return;
    let el = scheda.querySelector('.cxp-fine');
    if (!el) { el = document.createElement('aside'); el.className = 'cxp-fine'; el.setAttribute('aria-label', 'Exp di questa sessione'); testa.after(el); }
    el.innerHTML = fineHtml();
  }
  function seguiCorso() {
    const sess = document.getElementById('sess'), vista = document.getElementById('v-sessione');
    if (!sess || !vista || !('MutationObserver' in window)) return;
    let attesa = 0;
    new MutationObserver(() => {
      const risultati = !!sess.querySelector('.qcard .result-head');
      if (!risultati) { if (sessione.finita) { sessione.exp = 0; sessione.risposte = 0; sessione.finita = false; sessione.molt = 1; } return; }
      if (sess.querySelector('.cxp-fine')) return;
      // il riquadro entra subito (cosi' i pulsanti sotto non si spostano mentre li stai per toccare) e si aggiorna
      // da solo: i progressi dell'ultima risposta si salvano un attimo dopo
      mettiFine();
      if (sessione.finita) return;                               // la stessa schermata ridisegnata (per esempio i filtri della simulazione)
      sessione.finita = true;
      clearTimeout(attesa);
      // (l'ultima risposta si salva un attimo dopo: la sessione si conta allora. Vale per le missioni se ha almeno cinque risposte)
      attesa = setTimeout(() => { if (sessione.risposte >= 5) { sessione.risposte = 0; contaMissioni({ sessioni: 1 }); verificaMissioni(); } mettiFine(); }, 480);
    }).observe(sess, { childList: true });
    // una nuova sessione riparte da zero
    new MutationObserver(() => { if (!vista.hidden && !sess.querySelector('.result-head')) { sessione.exp = 0; sessione.risposte = 0; sessione.finita = false; sessione.molt = 1; } })
      .observe(vista, { attributes: true, attributeFilter: ['hidden'] });
  }

  su('exp', e => {
    if (!NUOVO) return;                                           // nel Cortex classico l'exp si conta senza farla vedere
    disegnaChip(); disegnaMissioni();
    if (inCorso) {
      sessione.exp += e.delta + e.bonus; if (e.molt) sessione.molt = e.molt;
      piu(e.delta + e.bonus, e.molt);
      if (document.querySelector('#sess .cxp-fine')) mettiFine();
    }
    // nei corsi l'avviso arriva quando il "+N exp" ha finito il suo giro: prima uno, poi l'altro, mai uno sopra l'altro
    if (!e.silenzio) { if (inCorso) setTimeout(() => avvisaEsito(e), 1400); else avvisaEsito(e); }
  });
  su('profilo', () => disegnaChip());
  su('missioni', () => disegnaMissioni());
  su('risposte', e => { if (inCorso) sessione.risposte += e.n; });      // quante risposte ha la sessione in corso (per la missione delle sessioni)
  window.addEventListener('storage', ev => {
    if (ev.key === K_MODO && (ev.newValue === 'nuovo') !== NUOVO) { location.reload(); return; }     // cambiato in un'altra scheda
    if (ev.key === K || ev.key === K_AGENDA) { disegnaChip(); disegnaMissioni(); if (document.querySelector('#sess .cxp-fine')) mettiFine(); } else if (Object.keys(GIOCHI).some(k => GIOCHI[k].chiave === ev.key)) disegnaMissioni();
  });
  // tornando indietro da un'altra pagina il browser puo' rimettere questa com'era: l'avatar va aggiornato
  window.addEventListener('pageshow', ev => { if (ev.persisted) { disegnaChip(); disegnaMissioni(); } });

  /* ---------- le due versioni: l'interruttore, lo sblocco, la pagina tutorial ---------- */
  // la faccina dell'interruttore «Fun»: da spento dorme (occhi chiusi), da acceso ride (occhi a mezzaluna, bocca aperta, guance rosa)
  const FACCIA = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle class="f-tondo" cx="10" cy="10" r="10"/>' +
    '<path class="f-tratti f-sonno" d="M5.3 8.3q1.6 1.7 3.2 0M11.5 8.3q1.6 1.7 3.2 0M8.4 13.5h3.2"/>' +
    '<g class="f-gioia"><path class="f-tratti" d="M5.3 9.3q1.6-2.3 3.2 0M11.5 9.3q1.6-2.3 3.2 0"/><path d="M5.9 11.5h8.2c0 2.5-1.8 4.3-4.1 4.3s-4.1-1.8-4.1-4.3z" fill="#1B2238"/></g>' +
    '<g class="f-guance" fill="#FF4D9D" fill-opacity=".55"><circle cx="4.2" cy="12.3" r="1.5"/><circle cx="15.8" cy="12.3" r="1.5"/></g></svg>';
  function funHtml() {
    const titolo = NUOVO ? 'Fun acceso: avatar, livelli e giochi. Tocca per tornare al solo studio' : 'Fun spento: solo lo studio. Tocca per accendere avatar, livelli e giochi';
    return `<button type="button" class="cx-fun" role="switch" aria-checked="${NUOVO}" data-cx-interruttore title="${esc(titolo)}">` +
      `<span class="cx-fun-faccia">${FACCIA}</span><span class="cx-fun-t">Fun<span class="cx-fun-sr">: avatar, livelli e giochi</span></span></button>`;
  }
  // l'interruttore c'e' solo per chi ha sbloccato il nuovo Cortex: sotto il logo, in tutte le pagine con la barra in alto.
  // Il logo e' un collegamento e l'interruttore non ci puo' stare dentro: tutti e due vanno in un contenitore, .cx-firma
  function disegnaModo() {
    if (!SBLOCCATO) return;
    const logo = document.querySelector('.nav-in > .logo'); if (!logo) return;
    const firma = document.createElement('div'); firma.className = 'cx-firma';
    logo.parentNode.insertBefore(firma, logo); firma.appendChild(logo);
    const t = document.createElement('template'); t.innerHTML = funHtml(); firma.appendChild(t.content.firstChild);
    if (NUOVO) logo.setAttribute('aria-label', 'Cortex.fun, pagina iniziale');
  }
  // coriandoli che escono dalla faccina quando si accende; tre «z» quando si spegne e la faccina si riaddormenta
  function festa(b, acceso) {
    const r = b.getBoundingClientRect(), k = r.height / 2;
    const box = document.createElement('span'); box.className = 'cx-festa'; box.setAttribute('aria-hidden', 'true');
    if (!box.animate) return;
    box.style.left = (acceso ? r.right - k : r.left + k) + 'px'; box.style.top = (r.top + k) + 'px';
    document.body.appendChild(box);
    if (acceso) {
      const colori = ['#3DF5A6', '#5B8CFF', '#FF4D9D', '#FFC94D', '#EEF3FF'], n = 18;
      for (let i = 0; i < n; i++) {
        const c = document.createElement('i'), a = (i / n) * Math.PI * 2 + Math.random() * .35, v = 24 + Math.random() * 30;
        c.style.background = colori[i % colori.length];
        if (i % 3 === 1) c.style.borderRadius = '50%'; else if (i % 3 === 2) { c.style.width = '3px'; c.style.height = '7px'; }
        box.appendChild(c);
        const dx = Math.cos(a) * v * 1.2, dy = Math.sin(a) * v * .75;
        c.animate([{ transform: 'translate(0,0) rotate(0deg) scale(.5)', opacity: 1 },
          { transform: `translate(${(dx * .7).toFixed(1)}px,${(dy * .7 - 8).toFixed(1)}px) rotate(${160 + i * 23}deg) scale(1)`, opacity: 1, offset: .4 },
          { transform: `translate(${dx.toFixed(1)}px,${(dy + 26).toFixed(1)}px) rotate(${340 + i * 41}deg) scale(.8)`, opacity: 0 }],
          { duration: 620 + Math.random() * 220, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const z = document.createElement('b'); z.textContent = 'z'; z.style.fontSize = (8 + i * 2.5) + 'px'; box.appendChild(z);
        z.animate([{ transform: 'translate(0,0)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: `translate(${6 + i * 6}px,${-10 - i * 7}px)`, opacity: 0 }],
          { duration: 640, delay: i * 110, easing: 'ease-out', fill: 'both' });
      }
    }
    setTimeout(() => box.remove(), 1300);
  }
  let cambiando = false;
  document.addEventListener('click', ev => {
    const b = ev.target && ev.target.closest ? ev.target.closest('[data-cx-interruttore]') : null; if (!b) return;
    ev.preventDefault();
    if (cambiando) return;
    cambiando = true;
    const acceso = !NUOVO;
    document.querySelectorAll('[data-cx-interruttore]').forEach(x => x.setAttribute('aria-checked', String(acceso)));
    if (!FERMO) festa(b, acceso);
    setTimeout(() => cambiaModo(acceso), FERMO ? 0 : 650);         // la faccina fa in tempo a rotolare dall'altra parte
  });
  // dopo il cambio (la pagina si e' ricaricata): due righe per dire che cosa e' cambiato. Accendendo, il «.fun» del nome
  // entra con un saltello: la classe cx-fun-arriva la mette gia' il codice nella <head>, qui la si toglie a saltello finito
  function avvisoModo() {
    let m = null; try { m = sessionStorage.getItem('cortex-modo-avviso'); sessionStorage.removeItem('cortex-modo-avviso'); } catch (e) {}
    // sul telefono il joystick della sala giochi non c'e': la sala giochi e' nel menu
    const tel = !!(window.matchMedia && matchMedia('(max-width:720px)').matches);
    if (m === 'nuovo' && NUOVO) avviso('Fun acceso', ['Questo è Cortex.fun: il tuo avatar in alto porta al profilo, ' + (tel ? 'e nel menu trovi la sala giochi.' : 'il joystick accanto alla sala giochi.'), 'Per tornare al solo studio spegni «Fun», sotto il logo.'], { durata: 9000 });
    else if (m === 'classico' && !NUOVO) avviso('Fun spento', ['Solo lo studio: niente avatar, livelli e giochi.', 'L\'exp intanto si conta lo stesso e «Accudisci» resta in pausa: riaccendi «Fun» quando vuoi.'], { durata: 9000, logo: true });
    setTimeout(() => document.documentElement.classList.remove('cx-fun-arriva'), 1800);
  }
  // il decimo esercizio completato: il nuovo Cortex si apre
  function controllaSblocco() {
    if (SBLOCCATO || !verificaSblocco()) return;
    SBLOCCATO = true; document.documentElement.classList.add('cx-sbloccato');
    disegnaModo(); avvisoSblocco();
  }
  // nei corsi lo si dice con un avviso (una volta sola); nelle altre pagine si apre direttamente la guida
  function avvisoSblocco() {
    const s = statoSblocco(); if (s.avviso || s.guida || provaAperta()) return;
    s.avviso = adesso(); scriviSblocco(s);
    avviso('Hai sbloccato il nuovo Cortex', ['Hai completato ' + ESERCIZI_SBLOCCO + ' esercizi: ora puoi provare la versione con avatar, livelli, missioni e giochi.'],
      { durata: 16000, logo: !NUOVO, link: { href: RADICE + 'tutorial.html', testo: 'Scopri le novità', dati: 'data-cx-guida' } });
  }
  document.addEventListener('click', ev => {
    const a = ev.target && ev.target.closest ? ev.target.closest('a[data-cx-guida]') : null; if (!a) return;
    ev.preventDefault(); apriTutorial();
  });
  // i pulsanti dei tutorial e delle novita', in qualunque pagina
  document.addEventListener('click', ev => {
    const t = ev.target && ev.target.closest ? ev.target : null; if (!t) return;
    const v = t.closest('[data-cx-video]'); if (v) { ev.preventDefault(); apriVideo(v.getAttribute('data-cx-video')); return; }
    if (t.closest('[data-cx-novita]')) { ev.preventDefault(); apriNovita(); }
  });
  // il tutorial di questa pagina (un gioco, il profilo), la prima volta
  function videoDellaPagina() {
    if (!NUOVO) return;
    const b = document.querySelector('[data-cx-video][data-cx-video-auto]'); if (!b) return;
    const nome = b.getAttribute('data-cx-video'); if (!nome || statoGuide().visti[nome]) return;
    apriVideo(nome);
  }
  // all'apertura di una pagina del nuovo Cortex (non nei corsi, non nella pagina tutorial, non con l'editor dell'avatar aperto):
  // prima le novita', se non si sono ancora viste; poi, o altrimenti, il tutorial della pagina
  function guideDaSole() {
    if (!NUOVO || inCorso || suTutorial()) return;
    const g = statoGuide(); if (g.muto) return;
    const ed = document.getElementById('ed-dialogo'); if (ed && ed.open) return;
    if (g.novita !== NOVITA_V) apriNovita({ poi: videoDellaPagina }); else videoDellaPagina();
  }
  // fuori dai corsi, la prima volta dopo lo sblocco, si apre la pagina tutorial (nei corsi si aspetta: non si interrompe lo studio)
  function apriGuida() {
    if (!SBLOCCATO || provaAperta() || inCorso || suTutorial() || statoSblocco().guida) return;
    apriTutorial();
    return true;
  }
  // la pagina tutorial: quanti esercizi mancano (se e' ancora chiuso) e i pulsanti per scegliere
  function tutorial() {
    const radice = document.querySelector('[data-cx-tutorial]'); if (!radice) return;
    const n = SBLOCCATO ? ESERCIZI_SBLOCCO : Math.min(ESERCIZI_SBLOCCO, contaEsercizi());
    radice.querySelectorAll('[data-cx-conto]').forEach(el => { el.textContent = n; });
    radice.querySelectorAll('[data-cx-mancano]').forEach(el => { const m = ESERCIZI_SBLOCCO - n; el.textContent = m === 1 ? 'Ne manca uno' : 'Ne mancano ' + m; });
    radice.querySelectorAll('[data-cx-barra]').forEach(el => { el.style.width = (100 * n / ESERCIZI_SBLOCCO) + '%'; });
    if (SBLOCCATO) {
      const s = statoSblocco(); if (!s.guida) { s.guida = adesso(); scriviSblocco(s); }
      const p = carica(); if (!p.avvisi.benvenuto) { p.avvisi.benvenuto = 1; salva(p); }     // la guida ha gia' presentato le novita'
    }
    const da = destinazione(), nomeDa = da.split('#')[0].split('/').pop();
    radice.addEventListener('click', ev => {
      const b = ev.target && ev.target.closest ? ev.target.closest('[data-cx-scegli]') : null; if (!b) return;
      ev.preventDefault();
      const nuovo = b.getAttribute('data-cx-scegli') === 'nuovo';
      // dopo la scelta: dove si voleva andare, se e' una pagina di quella versione; altrimenti il profilo (nuovo) o la pagina iniziale (classico)
      const verso = da && nomeDa !== 'tutorial.html' && (PAGINE_NUOVE.indexOf(nomeDa) >= 0) === nuovo ? da : nuovo ? 'profilo.html' : 'index.html';
      try { sessionStorage.removeItem(K_DA); } catch (e) {}
      if (nuovo === NUOVO) vai(RADICE + verso); else cambiaModo(nuovo, RADICE + verso);
    });
  }

  function benvenuto() {
    const p = carica();
    if (p.avvisi.benvenuto) return;
    p.avvisi.benvenuto = 1; salva(p);
    if (suProfilo || !(p.avvisi.daProgressi > 0)) return;
    const r = riassunto(p);
    const spilleGia = Object.keys(p.sbloccati).length;
    const righe = ['I tuoi progressi valgono già ' + fmt(r.tot) + ' exp: parti dal livello ' + r.livello + '.'];
    if (spilleGia) righe.push(spilleGia === 1 ? 'Hai già una spilla per il tuo avatar.' : 'Hai già ' + spilleGia + ' spille per il tuo avatar.');
    righe.push('Tocca il tuo avatar in alto per personalizzarlo.');
    avviso('Novità: exp e avatar', righe, { durata: 12000 });
  }

  /* ================= avvio ================= */
  const inCorso = !!(document.getElementById('sess') && document.getElementById('v-sessione'));
  // quale Cortex: sbloccato dopo 10 esercizi completati, poi quello scelto (nell'anteprima il nuovo, da subito)
  SBLOCCATO = verificaSblocco();
  { const m = modoScelto(); NUOVO = SBLOCCATO && (m === 'nuovo' || (m === null && provaAperta())); }
  if (NUOVO) riprendiCura(); else pausaCura();
  document.documentElement.classList.toggle('cx-nuovo', NUOVO);
  document.documentElement.classList.toggle('cx-sbloccato', SBLOCCATO);
  carica();
  if (inCorso) ascoltaCorso();
  window.addEventListener('cortex:esercizio', esercizioFinito);
  Object.assign(window.CortexProfilo, { inCorso, chipHtml, avviso, PAGINA_PROFILO, RADICE, tutorial: apriVideo, novita: apriNovita, guidaVista, novitaViste, guide: statoGuide,
    modo: { nuovo: () => NUOVO, sbloccato: () => SBLOCCATO, esercizi: contaEsercizi, soglia: ESERCIZI_SBLOCCO, cambia: cambiaModo } });
  /* Le onde in cima alla home e in fondo a ogni pagina sono SVG animati (SMIL): da sole il browser le ricalcola 60 volte al secondo,
     anche quando non si vedono, e su un telefono questo da solo tiene occupato il processore fino a due terzi del tempo.
     Qui si fermano e si fanno avanzare a mano 10 volte al secondo (sono lentissime: la differenza non si vede), solo mentre sono
     sullo schermo e la scheda e' in primo piano. Con «riduci animazioni» restano ferme. */
  function onde() {
    const svg = [...document.querySelectorAll('svg')].filter(x => typeof x.pauseAnimations === 'function' && x.querySelector('animate'));
    if (!svg.length) return;
    svg.forEach(x => { try { x.pauseAnimations(); } catch (e) {} });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const visti = new Set(), t0 = performance.now(); let timer = 0;
    const passo = () => { const t = (performance.now() - t0) / 1000; visti.forEach(x => { try { x.setCurrentTime(t); } catch (e) {} }); };
    const aggiorna = () => {
      const serve = visti.size > 0 && !document.hidden;
      if (serve && !timer) { passo(); timer = setInterval(passo, 100); } else if (!serve && timer) { clearInterval(timer); timer = 0; }
    };
    const io = new IntersectionObserver(v => { v.forEach(e => { if (e.isIntersecting) visti.add(e.target); else visti.delete(e.target); }); aggiorna(); });
    svg.forEach(x => io.observe(x));
    document.addEventListener('visibilitychange', aggiorna);
  }
  function avvia() {
    try { onde(); } catch (e) {}
    mettiStile(); disegnaModo();
    if (suTutorial()) tutorial();
    if (apriGuida()) return;
    // anche nel classico spille e missioni si aggiornano (in silenzio): l'exp e' gia' pronta quando si accende il nuovo Cortex
    if (inCorso) agendaNelCorso(); else vociAgenda();
    if (inCorso) { if (NUOVO) seguiCorso(); } else { controllaSpille(); premiGioco(); verificaMissioni(); }
    if (NUOVO) { disegnaChip(); disegnaMissioni(); }
    avvisoModo();
    if (inCorso && SBLOCCATO && !NUOVO) setTimeout(avvisoSblocco, 1200);       // chi aveva gia' gli esercizi che servono: nei corsi lo si dice con un avviso
    if (NUOVO) { setTimeout(benvenuto, 900); setTimeout(avvisoCura, 1600); setTimeout(guideDaSole, 1100); }
  }
  // l'avatar di «Accudisci»: se e' morto lo si dice una volta; se ha tutte le barre a zero, o se la media delle barre
  // fa valere l'exp meno di x1, lo si ricorda una volta al giorno (fuori dal profilo, dove lo si vede gia')
  function avvisoCura() {
    let r = null;
    try { r = controllaCura(); } catch (e) { return; }
    if (suProfilo) return;
    const st = leggiCura(); if (!st) return;
    if (!r) {
      let m = null; try { m = moltiplicatoreCura(adesso()); } catch (e) { return; }
      if (!m || !(m.molt < 1)) return;
      const oggi = chiaveGiorno(adesso());
      if (st.avvisoGiorno === oggi) return;
      st.avvisoGiorno = oggi; try { localStorage.setItem(CURA, JSON.stringify(st)); } catch (e) {}
      avviso('Il tuo avatar ha bisogno di cure', ['La media delle sue barre è al ' + Math.round(m.media) + '%: per adesso l\'exp che guadagni vale ' + volte(m.molt) + '.', 'Rimettilo in forma da «Accudisci il tuo avatar», nella pagina Profilo: sopra il 50% l\'exp torna ×1, sopra il 75% vale ×1,15.'], { durata: 12000 });
      return;
    }
    if (r.morto) {
      if (st.morto.avvisato) return;
      st.morto.avvisato = 1; try { localStorage.setItem(CURA, JSON.stringify(st)); } catch (e) {}
      avviso('Il tuo avatar non ce l\'ha fatta', ['Sette giorni con tutte le barre a zero: ' + (st.morto.da > st.morto.a ? 'sei sceso dal livello ' + st.morto.da + ' al ' + st.morto.a + '.' : 'il livello resta il ' + (st.morto.a || 1) + '.'), 'Dal profilo puoi ricominciare da capo.'], { durata: 14000 });
      return;
    }
    if (!r.critico) return;
    const oggi = chiaveGiorno(adesso());
    if (st.avvisoGiorno === oggi) return;
    st.avvisoGiorno = oggi; try { localStorage.setItem(CURA, JSON.stringify(st)); } catch (e) {}
    // «5 giorni» quando manca tanto (arrotondato al giorno), «2 giorni e 5 ore» o «5 ore» quando manca poco
    const H = Math.max(1, Math.round(r.restano / 36e5)), gg = Math.round(H / 24), g = Math.floor(H / 24), h = H % 24;
    const quando = H >= 72 ? gg + ' giorni' : g >= 1 ? g + (g === 1 ? ' giorno' : ' giorni') + (h ? ' e ' + h + (h === 1 ? ' ora' : ' ore') : '') : H + (H === 1 ? ' ora' : ' ore');
    avviso('Il tuo avatar sta molto male', ['Tutte le barre sono a zero: se resta così, tra ' + quando + ' muore e perdi ' + LIVELLI_PERSI + ' livelli.', 'Basta un po\' di cibo, un pisolino o un po\' di studio sul sito.'], { durata: 14000 });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia); else avvia();
})();
