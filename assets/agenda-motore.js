/* Cortex: Agenda, la parte che fa i conti (piano di ripasso, appelli, libretto). Qui non c'e' interfaccia: la pagina e' agenda.js.
   Questo file serve anche alla pagina principale (il riquadro «Oggi»), al profilo, a «Sposta i progressi» e ai corsi (agenda-corso.js).
   Senza account: tutto resta nel browser (localStorage, chiave "cortex-agenda-v1").

   Come nasce il piano. Di ogni corso si conosce l'indice (assets/agenda/<corso>.json: capitoli, paragrafi, id delle domande) e dai
   progressi salvati si sa com'e' andata ogni domanda. Ogni giorno, per ogni esame con un piano:
   - le domande mai viste si dividono nei giorni di studio che restano, tenendo da parte gli ultimi per il solo ripasso;
   - prima delle nuove tornano gli errori, le flashcard in scadenza e i paragrafi deboli (quelli dove sbagli di piu');
   - il tempo di ogni giorno e' sempre circa lo stesso: se il ripasso cresce, le domande nuove calano, ma mai sotto il passo che serve
     per finire in tempo.
   Il piano di oggi si decide alla prima apertura del giorno e poi resta fermo, cosi' si puo' finire. Il giorno dopo si rifa' da capo
   con quello che manca davvero: un giorno saltato si distribuisce da solo su quelli che restano.
   Una domanda del piano e' fatta quando ha una risposta data oggi, da qualunque pagina arrivi. */
(function () {
  'use strict';
  if (window.CortexAgenda) return;

  const K = 'cortex-agenda-v1', GIORNO = 86400000;
  // i corsi: versione dell'indice, chiave dei progressi, titolo, sigla, colore. Li scrive strumenti/aggiorna.py
  const CORSI = /*corsi*/{
    "anatomia": {"v": "7bf5a42c", "k": "anat-allenamento-v1", "t": "Anatomia umana", "s": "AU", "c": "#F87171"},
    "anatomia-patologica": {"v": "4857320e", "k": "anapat-allenamento-v1", "t": "Anatomia patologica", "s": "AP", "c": "#FB7185"},
    "biologia": {"v": "e7a470ea", "k": "biologia-allenamento-v1", "t": "Biologia", "s": "BI", "c": "#A3E635"},
    "cardiologia": {"v": "772ba183", "k": "cardio-allenamento-v1", "t": "Cardiologia e Chirurgia cardiovascolare", "s": "CV", "c": "#FF6B8A"},
    "chimica": {"v": "ef364e7c", "k": "chimica-allenamento-v1", "t": "Chimica", "s": "CH", "c": "#34D399"},
    "dermatologia": {"v": "a585ee84", "k": "derma-allenamento-v1", "t": "Dermatologia e Chirurgia plastica", "s": "DE", "c": "#FB923C"},
    "ematologia": {"v": "4f933d5d", "k": "ema-allenamento-v1", "t": "Malattie del sangue", "s": "EM", "c": "#EF4444"},
    "endocrinologia": {"v": "d993ffdd", "k": "endo-allenamento-v1", "t": "Endocrinologia e Metabolismo", "s": "EN", "c": "#FBBF24"},
    "farmacologia": {"v": "9b1450d6", "k": "farma-allenamento-v1", "t": "Farmacologia, Chemioterapia e Tossicologia", "s": "FA", "c": "#22D3EE"},
    "fisica": {"v": "e4efe011", "k": "fisica-allenamento-v1", "t": "Fisica", "s": "FI", "c": "#60A5FA"},
    "gastroenterologia": {"v": "b2bf73cc", "k": "gastro-allenamento-v1", "t": "Gastroenterologia e Nutrizione", "s": "GE", "c": "#8B7CFF"},
    "genetica": {"v": "1c13c212", "k": "gene-allenamento-v1", "t": "Genetica", "s": "GN", "c": "#818CF8"},
    "ginecologia-e-ostetricia": {"v": "c319fa4a", "k": "gineco-allenamento-v1", "t": "Ginecologia e Ostetricia", "s": "GO", "c": "#EC4899"},
    "immunologia": {"v": "ea6ebe4a", "k": "immuno-allenamento-v1", "t": "Immunologia", "s": "IM", "c": "#4ADE80"},
    "istologia": {"v": "3481e4cb", "k": "isto-allenamento-v1", "t": "Istologia", "s": "IS", "c": "#E879F9"},
    "malattie-infettive": {"v": "43c2d0e0", "k": "inf-allenamento-v1", "t": "Malattie infettive", "s": "MI", "c": "#3B82F6"},
    "medicina-pubblica": {"v": "bebceb62", "k": "pub-allenamento-v1", "t": "Medicina pubblica", "s": "MP", "c": "#6366F1"},
    "microbiologia": {"v": "536023e1", "k": "micro-allenamento-v1", "t": "Microbiologia", "s": "MB", "c": "#84CC16"},
    "nefrologia": {"v": "5d2224c9", "k": "nefro-allenamento-v1", "t": "Nefrologia e Urologia", "s": "NU", "c": "#38BDF8"},
    "neurologia-e-neurochirurgia": {"v": "e28e125c", "k": "neuro-allenamento-v1", "t": "Neurologia e Neurochirurgia", "s": "NC", "c": "#F97316"},
    "organi-di-senso": {"v": "af7e1001", "k": "sensi-allenamento-v1", "t": "Malattie degli organi di senso", "s": "OS", "c": "#2DD4BF"},
    "ortopedia": {"v": "0ef59004", "k": "orto-allenamento-v1", "t": "Ortopedia, Traumatologia e Riabilitazione", "s": "OR", "c": "#10B981"},
    "patologia-generale": {"v": "2bc78363", "k": "patgen-allenamento-v1", "t": "Patologia generale", "s": "PG", "c": "#F59E0B"},
    "pediatria": {"v": "fc7a1477", "k": "pedi-allenamento-v1", "t": "Pediatria", "s": "PE", "c": "#FACC15"},
    "pneumologia": {"v": "88c0f481", "k": "pneumo-allenamento-v1", "t": "Pneumologia e Chirurgia toracica", "s": "PN", "c": "#A78BFA"},
    "psichiatria": {"v": "ef1d6e02", "k": "psi-allenamento-v1", "t": "Psichiatria", "s": "PS", "c": "#C084FC"},
    "reumatologia": {"v": "c09ddcd9", "k": "reuma-allenamento-v1", "t": "Reumatologia e Immunologia clinica", "s": "RE", "c": "#F472B6"}
  }/*fine corsi*/;
  const QUI = document.currentScript && document.currentScript.src ? document.currentScript.src : '';
  const RADICE = QUI.indexOf('assets/agenda-motore.js') >= 0 ? QUI.slice(0, QUI.indexOf('assets/agenda-motore.js')) : '';

  /* ================= regole del piano ================= */
  const SEC = { m: 45, v: 25, f: 30, o: 150, g: 15 };      // secondi per esercizio: quiz, vero/falso, flashcard, domanda aperta, figura da riconoscere
  const SEC_SIMULAZIONE = 1800;                             // una simulazione da 30 domande
  const RIPASSO_ATTESO = .65;                               // ogni ora di domande nuove porta circa 40 minuti di ripasso nei giorni dopo (provato simulando 30 giorni di studio)
  // quanto chiedere: la stessa parte di ogni paragrafo, cosi' anche il piano breve passa da tutti gli argomenti.
  // Se il tempo e' poco, quello breve scende ancora, fino a stare in tre ore al giorno (vedi stima)
  const MISURE = [{ id: 'tutto', q: 1, nome: 'Completo' }, { id: 'medio', q: .6, nome: 'Medio' }, { id: 'breve', q: .35, nome: 'Essenziale' }];
  const QUOTE_BREVI = [.35, .28, .22, .16, .11, .07, .04], TANTO = 10800;
  const TIPI = { q: 'mv', f: 'f', o: 'o', g: 'g' };         // le scelte della pagina: quiz e vero/falso, flashcard, domande aperte, figure
  const BLOCCO = { mix: 20, g: 25, o: 3 };                  // quante domande per volta, in una sessione lanciata dall'Agenda
  // gli ultimi giorni, di solo ripasso, secondo quanti ce ne sono in tutto
  const finaleAuto = g => g <= 2 ? 0 : g <= 4 ? 1 : g <= 9 ? 2 : g <= 14 ? 3 : g <= 20 ? 4 : g <= 30 ? 5 : g <= 45 ? 7 : 10;

  /* ================= date: numeri di giorno, come nei corsi ================= */
  const due = n => String(n).padStart(2, '0');
  const adesso = () => Date.now();
  function numeroDi(ts) { const d = new Date(ts); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / GIORNO); }
  const oggi = () => numeroDi(adesso());
  function chiave(n) { const d = new Date(n * GIORNO); return d.getUTCFullYear() + '-' + due(d.getUTCMonth() + 1) + '-' + due(d.getUTCDate()); }
  function numero(t) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t || ''); return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / GIORNO) : NaN; }
  const settimana = n => ((n + 4) % 7 + 7) % 7;             // 0 = domenica
  function mezzanotte(n) { const d = new Date(n * GIORNO); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()).getTime(); }

  /* ================= il salvataggio ================= */
  const eOggetto = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const elenco = x => Array.isArray(x) ? x : [];
  const limita = (x, a, b) => Math.max(a, Math.min(b, x));
  const testo = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n);
  const dataBuona = x => isFinite(numero(x)) ? x : '';
  const idNuovo = () => Math.random().toString(36).slice(2, 8) + adesso().toString(36).slice(-5);
  function leggiLS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function oggetto(raw) { try { const o = JSON.parse(raw); return eOggetto(o) ? o : null; } catch (e) { return null; } }

  function sistemaPiano(p) {
    if (!eOggetto(p) || !dataBuona(p.da)) return null;
    const fuori = {}; if (eOggetto(p.fuori)) for (const s in p.fuori) if (CORSI[s] && elenco(p.fuori[s]).length) fuori[s] = elenco(p.fuori[s]).map(String);
    const tipi = {}; for (const t in TIPI) tipi[t] = !eOggetto(p.tipi) || p.tipi[t] !== 0 ? 1 : 0;
    const mis = MISURE.find(m => m.id === p.misura) || MISURE[0];
    const out = { da: p.da, misura: mis.id, q: +p.q > 0 && +p.q <= mis.q ? +p.q : mis.q, tipi, fuori };
    if (p.finale === 0 || +p.finale > 0) out.finale = limita(Math.round(+p.finale), 0, 30);
    if (+p.ritmo > 0) out.ritmo = Math.round(+p.ritmo);
    return out;
  }
  function sistemaEsame(e) {
    if (!eOggetto(e) || !e.id) return null;
    const out = { id: String(e.id), nome: testo(e.nome, 60) || 'Esame', corsi: elenco(e.corsi).filter((s, i, a) => CORSI[s] && a.indexOf(s) === i), data: dataBuona(e.data),
      altre: elenco(e.altre).filter(d => dataBuona(d) && d !== e.data).sort(), cfu: limita(+e.cfu || 0, 0, 60), nota: testo(e.nota, 60), iscr: dataBuona(e.iscr), iscritto: e.iscritto ? 1 : 0, t: +e.t || 0 };
    out.piano = out.corsi.length && out.data ? sistemaPiano(e.piano) : null;
    if (e.chiuso) out.chiuso = 1;
    return out.data ? out : null;
  }
  function sistemaVoto(v) {
    if (!eOggetto(v) || !v.id) return null;
    const n = Math.round(+v.voto) || 0;                      // 18-30; 31 = 30 e lode; 0 = idoneita', senza voto
    return { id: String(v.id), nome: testo(v.nome, 60) || 'Esame', cfu: limita(Math.round((+v.cfu || 0) * 2) / 2, 0, 60), voto: n >= 18 && n <= 31 ? n : 0, data: dataBuona(v.data), t: +v.t || 0 };
  }
  function sistemaLaurea(l) {
    l = eOggetto(l) ? l : {};
    const out = { cfu: limita(Math.round(+l.cfu) || 360, 30, 420), lode: limita(+l.lode || 30, 30, 33), bonus: elenco(l.bonus).filter(eOggetto).slice(0, 8).map(b => ({ n: testo(b.n, 40), p: limita(+b.p || 0, -5, 15) })), t: +l.t || 0 };
    if (!elenco(l.bonus).length && !out.t) out.bonus = [{ n: 'Tesi', p: 0 }, { n: 'Laurea in corso', p: 0 }, { n: 'Altri punti', p: 0 }];
    out.mira = eOggetto(l.mira) && +l.mira.v > 0 ? { k: l.mira.k === 'base' ? 'base' : 'media', v: +l.mira.v } : null;
    return out;
  }
  function sistema(s) {
    s = eOggetto(s) && s.v === 1 ? s : {};
    return {
      v: 1, esami: elenco(s.esami).map(sistemaEsame).filter(Boolean), libretto: elenco(s.libretto).map(sistemaVoto).filter(Boolean), laurea: sistemaLaurea(s.laurea),
      riposo: elenco(s.riposo).map(Number).filter((g, i, a) => g >= 0 && g <= 6 && a.indexOf(g) === i).slice(0, 6), riposoT: +s.riposoT || 0,
      speciali: eOggetto(s.speciali) ? s.speciali : {}, giorni: eOggetto(s.giorni) ? s.giorni : {}, via: eOggetto(s.via) ? s.via : {},
      oggi: eOggetto(s.oggi) && s.oggi.g > 0 && eOggetto(s.oggi.e) ? s.oggi : null
    };
  }
  const leggi = () => sistema(oggetto(leggiLS(K)));
  const ascoltatori = [];
  const su = fn => { ascoltatori.push(fn); };
  const avvisa = (s, ok) => ascoltatori.forEach(fn => { try { fn(s, ok); } catch (e) {} });
  function salva(s, zitto) {
    const gg = Object.keys(s.giorni).sort(); while (gg.length > 400) delete s.giorni[gg.shift()];
    const limite = chiave(oggi() - 60); for (const g in s.speciali) if (g < limite) delete s.speciali[g];
    let ok = true; try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) { ok = false; }
    if (!zitto) avvisa(s, ok);
    return ok;
  }
  // si legge, si cambia, si salva: cosi' due schede aperte non si cancellano le modifiche a vicenda
  function cambia(fn) { const s = leggi(); fn(s); s.esami = s.esami.map(sistemaEsame).filter(Boolean); salva(s); return s; }

  /* ================= giorni di studio e giorni liberi ================= */
  const studia = (s, n) => { const x = s.speciali[chiave(n)]; return x === 0 || x === 1 ? x === 1 : s.riposo.indexOf(settimana(n)) < 0; };
  function giorniDiStudio(s, da, a) { const out = []; for (let n = da; n <= a && out.length < 800; n++) if (studia(s, n)) out.push(n); return out; }
  const mancano = es => numero(es.data) - oggi();
  const perData = (a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : a.nome.localeCompare(b.nome, 'it');
  const inArrivo = s => s.esami.filter(e => !e.chiuso && mancano(e) >= 0).sort(perData);
  const daRegistrare = s => s.esami.filter(e => !e.chiuso && mancano(e) < 0).sort(perData);
  const conPiano = s => inArrivo(s).filter(e => e.piano);
  function finaleDi(s, es) { return es.piano.finale != null ? es.piano.finale : finaleAuto(giorniDiStudio(s, numero(es.piano.da), numero(es.data) - 1).length); }

  /* ================= i corsi: indice e progressi ================= */
  const indici = {};
  function corso(slug) {
    if (!CORSI[slug]) return Promise.reject(new Error('corso sconosciuto: ' + slug));
    if (!indici[slug]) {
      indici[slug] = fetch(RADICE + 'assets/agenda/' + slug + '.json?v=' + CORSI[slug].v).then(r => { if (!r.ok) throw new Error('indice ' + slug); return r.json(); }).then(j => componi(slug, j));
      indici[slug].catch(() => { delete indici[slug]; });
    }
    return indici[slug];
  }
  const ROMANI = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'];
  function componi(slug, j) {
    const capitoli = [], parti = []; let i = 0;
    j.p.forEach(([n, t, quanti]) => {
      const parte = { n, t, cod: ROMANI[n] || String(n), capitoli: [] }; parti.push(parte);
      for (let k = 1; k <= quanti; k++, i++) {
        const [id, titolo, par] = j.c[i], c = { slug, id, t: titolo, cod: parte.cod + '.' + k, paragrafi: [] };
        c.paragrafi = par.map(([tp, ids, figure]) => ({ c, t: tp, voci: (ids ? ids.split(' ') : []).map(x => ({ id: x, k: x.charAt(0), slug })).concat((figure ? figure.split(' ') : []).map(x => ({ id: x, k: 'g', slug }))) }));
        c.paragrafi.forEach(p => p.voci.forEach(v => { v.par = p; }));
        capitoli.push(c); parte.capitoli.push(c);
      }
    });
    const conta = k => capitoli.reduce((n, c) => n + c.paragrafi.reduce((m, p) => m + p.voci.filter(v => k.indexOf(v.k) >= 0).length, 0), 0);
    return { slug, parti, capitoli, quanti: { q: conta('mv'), f: conta('f'), o: conta('o'), g: conta('g') } };
  }
  const memoria = {};
  function progressi(slug) {
    const raw = leggiLS(CORSI[slug].k) || '', m = memoria[slug];
    if (m && m.raw === raw) return m;
    const o = oggetto(raw) || {};
    return memoria[slug] = { raw, prog: eOggetto(o.prog) ? o.prog : {}, esami: elenco(o.meta && o.meta.exams).filter(e => e && e.id) };
  }
  // com'e' andata una domanda: null se mai vista, altrimenti {sb: da rivedere, sicura, err: errori recenti, t: quando, d: scadenza delle flashcard}
  function esito(v) {
    const r = progressi(v.slug).prog[v.id]; if (!eOggetto(r)) return null;
    const t = +r.t || 0;
    if (v.k === 'f') return +r.b > 0 ? { sb: +r.b <= 1, sicura: +r.b >= 3, err: +r.b <= 1 ? .8 : 0, t, d: +r.d || 0 } : null;
    if (v.k === 'o') return r.s == null ? null : { sb: +r.s < .5, sicura: +r.s >= .75, err: +r.s < .5 ? 1 : 0, t };
    const s = String(r.r || ''); if (!s) return null;
    const zeri = s.split('0').length - 1, ultima = s.slice(-1) === '0';
    return { sb: ultima, sicura: s.slice(-2) === '11', err: ultima ? 1 + (zeri - 1) * .35 : zeri * .35, t };
  }
  const fatta = (v, da) => { const r = progressi(v.slug).prog[v.id]; return !!r && (+r.t || 0) >= da; };
  const peso = voci => voci.reduce((n, v) => n + SEC[v.k], 0);

  /* ================= che cosa c'e' da fare per un esame ================= */
  function materiale(es, dati) {
    const q = es.piano.q, tipi = Object.keys(TIPI).filter(t => es.piano.tipi[t]), adessoG = mezzanotte(oggi());
    const m = { capitoli: [], paragrafi: [], nuove: [], viste: [], n: 0, sicure: 0 }, somma = {};
    es.corsi.forEach(slug => {
      const fuori = es.piano.fuori[slug] || [];
      dati[slug].capitoli.forEach(c => {
        if (fuori.indexOf(c.id) >= 0) return;
        m.capitoli.push(c);
        c.paragrafi.forEach(p => {
          const x = { p, nuove: [], viste: [], err: 0, sb: 0 };
          tipi.forEach(t => {
            const voci = p.voci.filter(v => TIPI[t].indexOf(v.k) >= 0), nuove = [];
            voci.forEach(v => { const e = esito(v); if (!e) nuove.push(v); else { v.e = e; x.viste.push(v); x.err += e.err; if (e.sb) x.sb++; if (e.sicura) m.sicure++; } });
            // la parte che tocca a questo paragrafo, contando lungo tutto il programma (cosi' anche una quota piccola si distribuisce bene);
            // le domande gia' viste valgono, le altre si prendono a intervalli regolari
            const prima = Math.floor(q * (somma[t] || 0) + 1e-6); somma[t] = (somma[t] || 0) + voci.length;
            const servono = Math.max(0, Math.min(nuove.length, Math.floor(q * somma[t] + 1e-6) - prima - (voci.length - nuove.length)));
            for (let i = 0; i < servono; i++) x.nuove.push(nuove[Math.floor(i * nuove.length / servono)]);
            m.n += voci.length - nuove.length + servono;
          });
          x.nuove.sort((a, b) => p.voci.indexOf(a) - p.voci.indexOf(b));
          x.debole = x.sb >= 2 && x.err / x.viste.length >= .25 || x.sb >= 1 && x.err >= 3 && x.err / x.viste.length >= .3;
          x.forza = x.viste.length ? x.err / (x.viste.length + 2) : 0;
          m.paragrafi.push(x); m.nuove.push(...x.nuove); m.viste.push(...x.viste.map(v => { v.x = x; return v; }));
        });
      });
    });
    m.mezzanotte = adessoG;
    // un esame di piu' corsi (integrato, o i tre del Semestre Filtro): i capitoli si alternano, ognuno secondo quanta parte del suo corso viene prima,
    // cosi' le materie vanno avanti insieme invece di lasciarne una per ultima
    if (es.corsi.length > 1) {
      const lungo = c => c.lungo = c.lungo || Math.max(1, c.paragrafi.reduce((n, p) => n + peso(p.voci), 0)), tot = {}, prima = {}, dove = new Map();
      m.capitoli.forEach(c => { tot[c.slug] = (tot[c.slug] || 0) + lungo(c); });
      m.capitoli.forEach(c => { dove.set(c, (prima[c.slug] || 0) / tot[c.slug]); prima[c.slug] = (prima[c.slug] || 0) + lungo(c); });
      m.paragrafi.sort((a, b) => dove.get(a.p.c) - dove.get(b.p.c));        // a parita', e dentro un capitolo, l'ordine resta quello di partenza
      m.nuove = m.paragrafi.flatMap(x => x.nuove);
    }
    return m;
  }
  // quello che torna oggi, dal piu' urgente: errori, flashcard in scadenza, paragrafi deboli; negli ultimi giorni anche cio' che hai indovinato una volta sola
  function daRipassare(m, finale) {
    const g = oggi(), out = [];
    m.viste.forEach(v => {
      const e = v.e, giorni = Math.max(0, g - numeroDi(e.t)), deb = v.x.debole ? 40 * v.x.forza + 15 : 0;
      if (e.t >= m.mezzanotte) return;                                       // gia' risposta oggi
      let p = 0;
      if (v.k === 'f') { if (e.d <= g) p = 90 + Math.min(30, (g - e.d) * 3) + (e.sb ? 20 : 0); else if (finale && !e.sicura) p = 25; }
      else if (e.sb) p = v.k === 'o' ? (giorni >= 2 ? 60 : 0) : 100 + Math.min(20, giorni);
      else if (v.x.debole && !e.sicura && giorni >= 2) p = 50;
      else if (finale && !e.sicura) p = 20 + Math.min(20, giorni);
      if (p) out.push([p + deb, v]);
    });
    return out.sort((a, b) => b[0] - a[0] || a[1].e.t - b[1].e.t).map(x => x[1]);
  }
  function prendi(voci, secondi) { const out = []; let w = 0; for (const v of voci) { if (w >= secondi) break; out.push(v); w += SEC[v.k]; } return out; }
  // le domande nuove si prendono in ordine; un paragrafo quasi finito si chiude, invece di lasciarne due domande a domani
  function prendiNuove(m, secondi, tutte) {
    if (tutte) return m.nuove;
    const out = []; let w = 0;
    for (const x of m.paragrafi) {
      if (!x.nuove.length) continue;
      if (w >= secondi * .9 && out.length) break;
      const tutto = peso(x.nuove);
      if (w + tutto <= secondi + Math.max(240, tutto * .25)) { out.push(...x.nuove); w += tutto; }
      else { if (!out.length || secondi - w >= 240) out.push(...prendi(x.nuove, secondi - w)); break; }       // ma un capitolo non si comincia per due domande
    }
    return out;
  }
  // quiz e flashcard alternati, nell'ordine di urgenza
  function alterna(voci) {
    const f = voci.filter(v => v.k === 'f'), q = voci.filter(v => v.k !== 'f'), out = [], passo = f.length ? Math.max(1, Math.round(q.length / f.length)) : 0;
    while (q.length || f.length) { out.push(...q.splice(0, passo || q.length)); if (f.length) out.push(f.shift()); }
    return out;
  }

  /* ================= il piano di un giorno ================= */
  // compiti: r ripasso, n domande nuove (uno o piu' capitoli), g figure da riconoscere, o domande aperte, s simulazione, x portarsi avanti
  function compiti(nuove, ripasso, sim) {
    const out = [], uno = (k, v) => { let c = out.find(y => y.k === k && y.s === v.slug); if (!c) { c = { k, s: v.slug, ids: [] }; out.push(c); } c.ids.push(v.id); if (k === 'r' && v.k === 'g') (c.fig = c.fig || []).push(v.id); };
    if (sim) out.push({ k: 's', s: sim, ids: [] });
    alterna(ripasso.filter(v => v.k !== 'o')).forEach(v => uno('r', v));
    // le domande nuove vanno per capitolo; i capitoli piccoli si mettono insieme, cosi' la giornata resta di poche voci
    const nn = nuove.filter(v => v.k !== 'o' && v.k !== 'g'), tetto = Math.max(22, nn.length / 4), gruppi = [];
    nn.forEach(v => {
      const c = v.par.c; let u = gruppi.filter(x => x.s === v.slug).pop();
      if (!u || u.cap[u.cap.length - 1] !== c.id && u.ids.length + nn.filter(y => y.par.c === c).length > tetto) { u = { k: 'n', s: v.slug, ids: [], cap: [], cod: [], t: [] }; gruppi.push(u); }
      if (u.cap[u.cap.length - 1] !== c.id) { u.cap.push(c.id); u.cod.push(c.cod); u.t.push(c.t); }
      u.ids.push(v.id);
    });
    out.push(...gruppi);
    nuove.forEach(v => { if (v.k === 'g') uno('g', v); });
    ripasso.concat(nuove).forEach(v => { if (v.k === 'o') uno('o', v); });
    return out;
  }
  // in che ordine si fanno. Se l'esame ha piu' corsi si finisce un corso alla volta, cominciando ogni giorno da uno diverso (o da quello della simulazione)
  const ORDINE = { s: 0, r: 1, n: 2, g: 3, o: 4, x: 5 };
  function ordina(es, lista) {
    const n = es.corsi.length, sim = lista.find(c => c.k === 's'), primo = sim ? es.corsi.indexOf(sim.s) : oggi() % n, dove = c => (es.corsi.indexOf(c.s) - primo + n) % n;
    return lista.sort((a, b) => dove(a) - dove(b) || ORDINE[a.k] - ORDINE[b.k]);
  }
  // quanto tempo oggi, e come si divide. W: secondi di domande nuove che mancano · P: secondi di ripasso pronto · D: giorni per le nuove
  function riparti(W, P, D) {
    if (D <= 1) { const R = Math.min(P, Math.max(W * .5, 480)); return { T: W + R, R, N: W }; }        // ultimo giorno per le nuove: quello che resta, tutto
    const T = (W * (1 + RIPASSO_ATTESO) + P) / D, R = Math.min(P, Math.max(T * .5, 480));
    return { T, R, N: Math.min(W, Math.max(W / D, T - R)) };
  }
  // quanti degli ultimi giorni restano al solo ripasso. Chi e' rimasto indietro li accorcia (ma uno resta), invece di caricare troppo i giorni prima
  function finaleOra(s, es, G, W, P) {
    let F = Math.min(finaleDi(s, es), G - (W > 0 ? 1 : 0));
    if (W > 0 && es.piano.finale == null && es.piano.ritmo) while (F > 1 && riparti(W, P, G - F).T > es.piano.ritmo * 1.2) F--;
    return Math.max(0, F);
  }
  // la simulazione: un giorno si' e uno no negli ultimi di ripasso, mai la vigilia (a meno che il ripasso finale sia di un giorno solo)
  const conSimulazione = (s, es, G) => es.piano.tipi.q && (G > 1 ? G % 2 === 0 : finaleDi(s, es) === 1);
  function calcola(s, es, dati, vecchi) {
    const g = oggi(), da = numero(es.piano.da), fine = numero(es.data) - 1;
    const vuoto = { T: 0, c: vecchi || [] };
    if (g < da || g > fine || !studia(s, g)) return vuoto;
    const G = giorniDiStudio(s, g, fine).length, m = materiale(es, dati), finale = !m.nuove.length && G <= finaleDi(s, es), pronte = daRipassare(m, finale);
    // se il piano di oggi si rifa' a giornata iniziata (per esempio cambiando data), quello che hai gia' fatto conta
    const fatte = { n: 0, r: 0 };
    (vecchi || []).forEach(c => { const w = peso(c.ids.map(id => voceDi(id, c))); if (c.k === 'r') fatte.r += w; else if (c.k !== 's') fatte.n += w; });
    const W = peso(m.nuove) + fatte.n, P = peso(pronte) + fatte.r;
    const F = finaleOra(s, es, G, W, P), D = Math.max(1, G - F);
    let x, sim = '';
    if (W > 0) x = riparti(W, P, D);
    else {
      const ritmo = es.piano.ritmo || limita(P / G, 1200, 5400);
      x = { T: Math.min(P, G === 1 ? ritmo * .6 : ritmo), N: 0 }; x.R = x.T;
    }
    if (finale && conSimulazione(s, es, G) && !(vecchi || []).some(c => c.k === 's')) {
      sim = es.corsi[Math.floor(G / 2) % es.corsi.length]; x.R = Math.max(Math.min(x.R, 600), x.R - SEC_SIMULAZIONE); x.T = x.R + x.N + SEC_SIMULAZIONE;
    }
    const nuove = x.N > fatte.n ? prendiNuove(m, x.N - fatte.n, D === 1) : [], ripasso = x.R > fatte.r ? prendi(pronte, x.R - fatte.r) : [];
    const c = unisciCompiti(es, vecchi || [], compiti(nuove, ripasso, sim));
    return { T: Math.round(x.T), c, finale: finale ? 1 : 0, nuove: W > 0 ? 1 : 0 };
  }
  function unisciCompiti(es, a, b) {
    const out = a.map(c => Object.assign({}, c, { ids: c.ids.slice() }));
    const primo = c => (c.cap || [''])[0];
    b.forEach(c => { const u = out.find(y => y.k === c.k && y.s === c.s && primo(y) === primo(c)); if (u) { c.ids.forEach(i => { if (u.ids.indexOf(i) < 0) u.ids.push(i); }); if (c.fig) u.fig = (u.fig || []).concat(c.fig); } else out.push(c); });
    return ordina(es, out);
  }
  // le scelte che cambiano il piano: se cambiano a giornata iniziata, quello di oggi si rifa'
  function firma(s, es) {
    const p = es.piano, fine = numero(es.data), sp = Object.keys(s.speciali).filter(d => numero(d) >= oggi() && numero(d) < fine).sort().map(d => d + s.speciali[d]);
    return JSON.stringify([es.corsi, es.data, p.da, p.q, p.tipi, p.fuori, p.finale == null ? '' : p.finale, s.riposo, sp]);
  }

  /* ================= a che punto e' il piano di oggi ================= */
  const voceDi = (id, c) => ({ id, slug: c.s, k: c.k === 'g' || c.fig && c.fig.indexOf(id) >= 0 ? 'g' : id.charAt(0) });
  function contaCompito(c, g) {
    const da = mezzanotte(g);
    if (c.k === 's') { const f = progressi(c.s).esami.some(e => +e.id >= da && numeroDi(+e.id) === g) ? 1 : 0; return { n: 1, f, w: SEC_SIMULAZIONE, wf: f * SEC_SIMULAZIONE, restano: f ? [] : ['simulazione'] }; }
    const voci = c.ids.map(id => voceDi(id, c)), fatte = voci.filter(v => fatta(v, da));
    return { n: voci.length, f: fatte.length, w: peso(voci), wf: peso(fatte), restano: voci.filter(v => fatte.indexOf(v) < 0).map(v => v.id) };
  }
  // tutto quello che serve per mostrare «Oggi», senza scaricare gli indici dei corsi
  function situazione(s) {
    s = s || leggi();
    const g = oggi(), o = s.oggi && s.oggi.g === g ? s.oggi : null, out = { g, esami: [], n: 0, f: 0, w: 0, wf: 0, sim: 0, av: o && o.av || null, pronto: true };
    conPiano(s).forEach(es => {
      const x = o && o.e[es.id]; if (!x || x.firma !== firma(s, es)) { out.pronto = false; return; }
      const voci = x.c.map(c => Object.assign({ c, es }, contaCompito(c, g))).filter(v => v.n);
      const e = { es, T: x.T, finale: !!x.finale, compiti: voci, n: 0, f: 0, w: 0, wf: 0 };
      voci.forEach(v => { if (v.c.k === 'x') return; e.n += v.n; e.f += v.f; e.w += v.w; e.wf += v.wf; if (v.c.k === 's') out.sim++; });
      out.esami.push(e); ['n', 'f', 'w', 'wf'].forEach(k => { out[k] += e[k]; });
    });
    out.libero = !studia(s, g);
    out.chiuso = !out.libero && out.n > 0 && out.f >= out.n;
    out.prossimo = null;
    for (const e of out.esami) for (const v of e.compiti) if (!out.prossimo && v.restano.length) out.prossimo = v;
    return out;
  }
  // il registro dei giorni: n previsti, f fatti, c piano chiuso, l giorno libero o senza niente da fare. Lo legge anche profilo.js, per i giorni di fila
  function registra(s, sit) {
    const k = chiave(sit.g), prima = s.giorni[k] || {}; let nuovo = null;
    if (sit.n && !sit.libero) { nuovo = { n: sit.n, f: sit.f }; if (sit.chiuso || prima.c) nuovo.c = 1; }
    else if (!prima.c && sit.pronto && conPiano(s).some(e => numero(e.piano.da) <= sit.g)) nuovo = { l: 1 };
    if (!nuovo || JSON.stringify(nuovo) === JSON.stringify(prima)) return false;
    s.giorni[k] = nuovo; return true;
  }
  // i giorni passati dall'ultima apertura: com'e' finito quel giorno, e quelli saltati
  function chiudiGiorni(s) {
    const o = s.oggi, g = oggi(); if (!o || o.g >= g) return null;
    let n = 0, f = 0, T = 0;
    for (const id in o.e) { T += o.e[id].T || 0; o.e[id].c.forEach(c => { if (c.k === 'x' || !CORSI[c.s]) return; const x = contaCompito(c, o.g); n += x.n; f += x.f; }); }
    if (n) { const r = { n, f: Math.min(n, f) }; if (f >= n || (s.giorni[chiave(o.g)] || {}).c) r.c = 1; s.giorni[chiave(o.g)] = r; }
    let saltati = 0;
    const attivi = s.esami.filter(e => e.piano);
    for (let d = Math.max(o.g + 1, g - 60); d < g; d++) {
      const vivi = attivi.filter(e => numero(e.piano.da) <= d && numero(e.data) > d); if (!vivi.length) { if (attivi.some(e => numero(e.data) === d)) s.giorni[chiave(d)] = { l: 1 }; continue; }
      if (!studia(s, d)) { s.giorni[chiave(d)] = { l: 1 }; continue; }
      // un giorno senza aprire l'Agenda non e' per forza un giorno senza studio: si contano le risposte date nei corsi del piano
      const a = mezzanotte(d), b = mezzanotte(d + 1), corsi = new Set(vivi.flatMap(e => e.corsi)); let risposte = 0;
      corsi.forEach(c => { const p = progressi(c).prog; for (const id in p) { const t = +(p[id] && p[id].t) || 0; if (t >= a && t < b) risposte++; } });
      const previsti = Math.max(1, n || 20); s.giorni[chiave(d)] = { n: previsti, f: Math.min(previsti, risposte) };
      if (risposte < previsti * .3) saltati++;
    }
    return { resti: o.g === g - 1 ? Math.max(0, n - f) : 0, saltati, prima: T };
  }

  // prepara il piano di oggi (scaricando gli indici che servono) e dice a che punto e'
  let coda = Promise.resolve();
  function prepara() {
    const fai = async () => {
      let s = leggi();
      const slug = [...new Set(conPiano(s).flatMap(e => e.corsi))], dati = {};
      await Promise.all(slug.map(x => corso(x).then(c => { dati[x] = c; })));
      s = leggi();                                                                    // nel frattempo potrebbe essere cambiato
      const g = oggi(), ieri = chiudiGiorni(s); let nuovo = false;
      if (!s.oggi || s.oggi.g !== g) { s.oggi = { g, e: {} }; nuovo = true; }
      const vivi = {}; let T = 0;
      conPiano(s).forEach(es => {
        if (!es.corsi.every(x => dati[x])) return;
        const f = firma(s, es), x = s.oggi.e[es.id];
        if (x && x.firma === f) { vivi[es.id] = x; T += x.T || 0; return; }
        const da = mezzanotte(g), fatti = x ? x.c.map(c => Object.assign({}, c, { ids: c.ids.filter(id => fatta(voceDi(id, c), da)) })).filter(c => c.ids.length && es.corsi.indexOf(c.s) >= 0 || c.k === 's' && contaCompito(c, g).f) : [];
        const c = calcola(s, es, dati, fatti); c.firma = f; vivi[es.id] = c; T += c.T;
        if (c.T && c.nuove && !c.finale && !(x && es.piano.ritmo)) es.piano.ritmo = es.piano.ritmo ? Math.round(es.piano.ritmo * .85 + c.T * .15) : c.T;      // il tempo medio al giorno, aggiornato una volta al giorno e non a ogni ricalcolo: vale anche per il ripasso finale
      });
      s.oggi.e = vivi;
      if (nuovo && ieri && (ieri.resti || ieri.saltati) && Object.keys(vivi).length) s.oggi.av = Object.assign(ieri, { dopo: T });
      registra(s, situazione(s));
      salva(s, true);
      return { s, dati };
    };
    return coda = coda.then(fai, fai);                                                // una alla volta, ognuna con il salvataggio piu' recente
  }
  // dopo una risposta: aggiorna il registro di oggi; true se il piano si e' chiuso adesso
  function aggiorna() {
    const s = leggi(), sit = situazione(s), k = chiave(sit.g), gia = !!(s.giorni[k] || {}).c;
    if (sit.pronto && registra(s, sit)) salva(s, true);
    sit.appenaChiuso = sit.chiuso && !gia;
    return sit;
  }
  // a piano chiuso: un altro pezzo di programma, senza che la giornata torni da finire
  async function portaAvanti(idEsame, secondi) {
    const { s, dati } = await prepara(), es = s.esami.find(e => e.id === idEsame), x = s.oggi && s.oggi.e[idEsame]; if (!es || !x) return null;
    const gia = new Set(x.c.flatMap(c => c.ids)), m = materiale(es, dati);
    m.paragrafi.forEach(p => { p.nuove = p.nuove.filter(v => v.k !== 'o' && v.k !== 'g' && !gia.has(v.id)); });
    const voci = prendiNuove(m, secondi || 900); if (!voci.length) return null;
    const uno = voci.filter(v => v.slug === voci[0].slug), cc = [...new Set(uno.map(v => v.par.c))];
    const c = { k: 'x', s: uno[0].slug, cap: cc.map(y => y.id), cod: cc.map(y => y.cod), t: cc.map(y => y.t), ids: uno.map(v => v.id) };
    x.c = unisciCompiti(es, x.c, [c]); salva(s); return c;
  }
  // i paragrafi dove sbagli di piu'
  function deboli(es, dati, quanti) {
    const m = materiale(es, dati);
    return m.paragrafi.filter(x => x.debole).sort((a, b) => b.forza - a.forza || b.sb - a.sb).slice(0, quanti || 4)
      .map(x => ({ slug: x.p.c.slug, cap: x.p.c, t: x.p.t, sb: x.sb, viste: x.viste.length, voci: x.viste.filter(v => !v.e.sicura && v.k !== 'o').sort((a, b) => b.e.err - a.e.err || a.e.t - b.e.t) }));
  }
  function preparazione(es, dati) { const m = materiale(es, dati); return { n: m.n, viste: m.viste.length, sicure: m.sicure, nuove: m.nuove.length }; }
  // quanto chiederebbe al giorno, per far scegliere la misura prima di creare il piano
  function stima(s, es, dati) {
    const da = Math.max(oggi(), numero(es.piano.da)), G = giorniDiStudio(s, da, numero(es.data) - 1).length; if (!G) return null;
    const prova = q => {
      const m = materiale(Object.assign({}, es, { piano: Object.assign({}, es.piano, { q }) }), dati), W = peso(m.nuove), P = peso(daRipassare(m, false));
      const F = Math.max(0, Math.min(es.piano.finale != null ? es.piano.finale : finaleAuto(G), G - (W > 0 ? 1 : 0))), D = Math.max(1, G - F);
      return { q, G, F, D, n: m.n, nuove: m.nuove.length, viste: m.viste.length, capitoli: m.capitoli.length, sec: W ? riparti(W, P, D).T : Math.min(P, 5400), alGiorno: Math.ceil(m.nuove.length / D) };
    };
    const mis = MISURE.find(x => x.id === es.piano.misura);
    if (mis.id !== 'breve') return prova(mis.q);
    let x = null; for (const q of QUOTE_BREVI) { x = prova(q); if (x.sec <= TANTO) break; }
    return x;
  }

  /* ================= da oggi all'esame: la previsione giorno per giorno ================= */
  function previsione(s, es, dati) {
    const g = oggi(), da = numero(es.piano.da), esame = numero(es.data), m = materiale(es, dati), x = s.oggi && s.oggi.g === g ? s.oggi.e[es.id] : null;
    const prese = new Set(x ? x.c.flatMap(c => c.ids) : []), coda = m.nuove.filter(v => !prese.has(v.id)), rip = {}, out = [];
    const metti = (d, w) => { rip[d] = (rip[d] || 0) + w; };
    m.viste.forEach(v => { if (v.k === 'f' && v.e.d > g) metti(v.e.d, SEC.f); });
    daRipassare(m, false).forEach(v => { if (!prese.has(v.id)) metti(g + 1, SEC[v.k]); });
    // quanto ripasso nasce da una domanda nuova: le flashcard tornano alle loro scadenze, dei quiz tornano gli errori e le domande vicine a quelle sbagliate
    const semina = (d, voci) => voci.forEach(v => { if (v.k === 'f') [1, 4, 11, 27].forEach(n => metti(d + n, SEC.f)); else if (v.k !== 'o') [[1, .29], [4, .14], [9, .14], [15, .08]].forEach(([n, q]) => metti(d + n, SEC[v.k] * q)); });
    if (x) semina(g, x.c.flatMap(c => c.k === 'n' || c.k === 'x' ? c.ids.map(id => ({ id, k: id.charAt(0) })) : []));
    let W = peso(coda), i = 0, ritmo = es.piano.ritmo || 2700;
    const giorni = giorniDiStudio(s, Math.max(g, da), esame - 1), F = finaleOra(s, es, giorni.length, peso(m.nuove), peso(daRipassare(m, false)));
    for (let d = g; d < esame; d++) {
      const k = giorni.indexOf(d), G = giorni.length - k, voce = { g: d, sec: 0, nuove: 0, ripasso: 0, sim: 0, capitoli: [], libero: !studia(s, d), prima: d < da, finale: k >= 0 && G <= F && !(W > 0) };
      out.push(voce);
      if (d === g && x) {
        x.c.forEach(c => { const z = contaCompito(c, g); if (c.k === 's') voce.sim = 1; else if (c.k === 'r') voce.ripasso += z.w; else voce.nuove += z.w; voce.sec += z.w; if (c.cap) c.t.forEach(n => { if (voce.capitoli.indexOf(n) < 0) voce.capitoli.push(n); }); });
        continue;
      }
      if (k < 0) { if (rip[d]) { metti(d + 1, rip[d]); rip[d] = 0; } continue; }
      const P = rip[d] || 0; let y;
      if (W > 0) y = riparti(W, P, Math.max(1, G - F)); else { const r = G === 1 ? ritmo * .6 : ritmo; y = { N: 0, R: voce.finale ? r : Math.min(P, r) }; }
      if (voce.finale && conSimulazione(s, es, G)) { voce.sim = 1; y.R = Math.max(Math.min(y.R, 600), y.R - SEC_SIMULAZIONE); }
      const presi = []; let w = 0;
      while (i < coda.length && w < y.N) { const v = coda[i++]; presi.push(v); w += SEC[v.k]; if (voce.capitoli.indexOf(v.par.c.t) < 0) voce.capitoli.push(v.par.c.t); }
      W = Math.max(0, W - w); semina(d, presi); if (P > y.R) metti(d + 1, P - y.R);
      voce.nuove = w; voce.ripasso = y.R; voce.sec = w + y.R + voce.sim * SEC_SIMULAZIONE;
    }
    return out;
  }

  /* ================= far partire una sessione in un corso =================
     Ogni corso, quando si apre, guarda in sessionStorage "cortex-riparti" e fa partire la sessione scritta li'. Il campo g dice al corso
     che si arriva dall'Agenda: alla fine agenda-corso.js mostra a che punto e' il piano e riporta qui. */
  const pagina = slug => RADICE + 'corsi/' + slug + '/index.html';
  const NOMI = { r: 'Ripasso di oggi', o: 'Interrogazione', g: 'Figure da riconoscere', s: 'Simulazione d\'esame' };
  const codici = c => c.cod.length > 1 ? c.cod[0] + '–' + c.cod[c.cod.length - 1] : c.cod[0];
  const etichetta = c => NOMI[c.k] || codici(c) + ' · ' + (c.t.length > 1 ? c.t[0] + ' e ' + (c.t.length === 2 ? c.t[1] : 'altri ' + (c.t.length - 1)) : c.t[0]);
  // nella barra della sessione il nome e' corto: il capitolo e il paragrafo sono gia' scritti su ogni domanda
  const nomeSessione = c => NOMI[c.k] || (c.k === 'x' ? 'In più · ' : 'Piano di oggi · ') + codici(c);
  function sessione(slug, ids, nome, k) {
    const f = k === 'o' ? 'startOpen' : k === 'g' ? 'startQuiz' : 'startMix';
    try { sessionStorage.setItem('cortex-riparti', JSON.stringify({ f, a: [ids, nome], g: { da: 'agenda' } })); } catch (e) { return false; }
    return true;
  }
  function blocco(v) { const n = v.c.k === 'o' ? BLOCCO.o : v.c.k === 'g' ? BLOCCO.g : BLOCCO.mix, r = v.restano; return r.length <= n * 1.3 ? r : r.slice(0, n); }   // non si lasciano code di due o tre domande
  function avvia(v) {
    if (v.c.k === 's') { try { sessionStorage.setItem('cortex-riparti', JSON.stringify({ f: 'agenda', a: [], g: { da: 'agenda' } })); } catch (e) {} vai(pagina(v.c.s) + '#esame'); return; }
    if (sessione(v.c.s, blocco(v), nomeSessione(v.c), v.c.k)) vai(pagina(v.c.s));
  }
  function avviaVoci(slug, ids, nome) { if (ids.length && sessione(slug, ids.slice(0, BLOCCO.mix), nome, 'r')) vai(pagina(slug)); }
  function vai(url) {
    const u = new URL(url, document.baseURI);
    if (u.pathname === location.pathname) { try { sessionStorage.setItem('cortex-ricarica', '1'); history.replaceState(null, '', u.hash || u.pathname); } catch (e) {} location.reload(); }       // si e' gia' in quel corso
    else location.href = u.href;
  }

  /* ================= libretto ================= */
  const VOTI = [18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31];
  const nomeVoto = v => v > 30 ? '30 e lode' : v >= 18 ? String(v) : 'Idoneità';
  function carriera(s) {
    const L = s.laurea, vale = v => v > 30 ? L.lode : v, conVoto = s.libretto.filter(x => x.voto && x.cfu > 0);
    const cfuVoto = conVoto.reduce((n, x) => n + x.cfu, 0), somma = conVoto.reduce((n, x) => n + vale(x.voto) * x.cfu, 0), votati = s.libretto.filter(x => x.voto);
    const media = cfuVoto ? somma / cfuVoto : 0, bonus = L.bonus.reduce((n, b) => n + (+b.p || 0), 0);
    return {
      esami: s.libretto.length, votati: votati.length, cfu: s.libretto.reduce((n, x) => n + x.cfu, 0), cfuVoto, somma, media, bonus, lodi: votati.filter(x => x.voto > 30).length,
      aritmetica: votati.length ? votati.reduce((n, x) => n + vale(x.voto), 0) / votati.length : 0, base: base(media), finale: media ? base(media) + bonus : 0, cfuTot: L.cfu,
      senzaCfu: votati.filter(x => !(x.cfu > 0)).length, vale,
      con(voto, cfu) { return (somma + vale(voto) * cfu) / (cfuVoto + cfu); },                         // la media dopo un altro voto
      serve(mediaVoluta, cfu) { return (mediaVoluta * (cfuVoto + cfu) - somma) / cfu; }              // il voto che porta alla media voluta
    };
  }
  const base = media => Math.min(110, media * 110 / 30);
  const mediaDaBase = b => b * 30 / 110;

  /* ================= spostare l'Agenda su un altro dispositivo ================= */
  const pieno = s => !!(s.esami.length || s.libretto.length);
  function esporta() { const s = leggi(); return pieno(s) ? s : null; }
  // per ogni esame e ogni voto vince la modifica piu' recente; quello che e' stato tolto resta tolto
  function unisci(altro) {
    if (!eOggetto(altro) || altro.v !== 1) return false;
    const a = sistema(altro), s = leggi();
    for (const id in a.via) s.via[id] = Math.max(+s.via[id] || 0, +a.via[id] || 0);
    ['esami', 'libretto'].forEach(k => {
      const m = new Map(s[k].map(x => [x.id, x]));
      a[k].forEach(x => { const y = m.get(x.id); if (!y || x.t > y.t) m.set(x.id, x); });
      s[k] = [...m.values()].filter(x => !(+s.via[x.id] >= x.t));
    });
    // lo stesso esame, o lo stesso voto, scritto a mano su tutti e due i dispositivi: resta quello con il piano, o quello modificato per ultimo
    const uguale = { esami: x => x.data + '|' + (x.corsi.length ? x.corsi.slice().sort().join() : x.nome.toLowerCase()), libretto: x => x.nome.toLowerCase() + '|' + x.voto + '|' + x.cfu };
    for (const k in uguale) { const m = new Map(); s[k].forEach(x => { const c = uguale[k](x), y = m.get(c); if (!y || (!!x.piano === !!y.piano ? x.t > y.t : x.piano)) m.set(c, x); }); s[k] = s[k].filter(x => m.get(uguale[k](x)) === x); }
    if (a.laurea.t > s.laurea.t) s.laurea = a.laurea;
    if (a.riposoT > s.riposoT) { s.riposo = a.riposo; s.riposoT = a.riposoT; }
    s.speciali = Object.assign({}, a.speciali, s.speciali);
    for (const g in a.giorni) { const x = a.giorni[g], y = s.giorni[g]; if (eOggetto(x) && (!y || (x.c || 0) > (y.c || 0) || !y.c && (x.f || 0) > (y.f || 0))) s.giorni[g] = x; }
    if (a.oggi && (!s.oggi || a.oggi.g > s.oggi.g)) s.oggi = a.oggi;
    salva(s); return true;
  }

  /* ================= pezzi comuni alle pagine che mostrano il piano ================= */
  // secondi → «25 min», «1 h 20 min»: arrotondati, perche' sono una stima
  function tempo(sec) {
    let m = sec / 60; m = m < 1 ? 1 : m < 20 ? Math.round(m) : Math.round(m / 5) * 5;
    const h = Math.floor(m / 60), r = m % 60; return h ? h + ' h' + (r ? ' ' + r + ' min' : '') : m + ' min';
  }
  const aParole = sec => tempo(sec).replace(/^1 h/, '1 ora').replace(/ h/, ' ore').replace(/^1 min$/, '1 minuto').replace(/min$/, 'minuti').replace(/(ora|ore) (\d)/, '$1 e $2');
  const migliaia = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  // una membrana morbida: punti su un cerchio, raggi un po' diversi, curve continue
  function goccia(cx, cy, r, semi, fase) {
    const n = 8, p = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = r * (1 + semi[i % semi.length] * Math.sin(i * 2.399 + fase)); p.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]); }
    let d = 'M' + p[0].map(x => x.toFixed(1)).join(','); const q = i => p[(i + n) % n];
    for (let i = 0; i < n; i++) { const a = q(i - 1), b = q(i), c = q(i + 1), e = q(i + 2); d += ' C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(x => x.toFixed(1)).join(','); }
    return d + 'Z';
  }
  // la cellula piccola (pagina principale, profilo, fine sessione nei corsi): quanto e' pieno il piano di oggi. Ha gia' dentro colori e onda
  let quante = 0;
  function miniCellula(sit, testo) {                                          // testo: [in grande, in piccolo], al posto di «fatti, di quanti»
    const t = testo || [migliaia(sit.f), 'di ' + migliaia(sit.n)], lungo = String(t[0]).length, corpo = lungo > 4 ? 16 : lungo > 3 ? 19 : lungo > 2 ? 22 : 28;
    const i = 'agm' + ++quante, f = goccia(50, 50, 43, [.055, .075, .045, .08, .05], 2.1), p = sit.chiuso ? 1 : sit.w ? sit.wf / sit.w : 0, y = sit.chiuso ? -8 : 90 - p * 78;
    const fermo = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), onda = 'M0,4 q12.5,-4 25,0 t25,0 t25,0 t25,0 t25,0 t25,0 t25,0 t25,0 V110 H0 Z';
    const muovi = d => fermo ? '' : '<animateTransform attributeName="transform" type="translate" from="0 0" to="' + d + ' 0" dur="5s" repeatCount="indefinite"/>';
    return '<svg class="ag-mini" viewBox="0 0 100 100" role="img" aria-label="' + (testo ? testo.join(' ').trim() : 'Piano di oggi: ' + sit.f + ' di ' + sit.n + ' fatti') + '"><defs><linearGradient id="' + i + 'g" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#3DF5A6"/><stop offset=".5" stop-color="#5B8CFF"/><stop offset="1" stop-color="#FF4D9D"/></linearGradient><clipPath id="' + i + 'c"><path d="' + f + '"/></clipPath></defs>' +
      '<g clip-path="url(#' + i + 'c)"><rect width="100" height="100" fill="#0C1428"/><g transform="translate(0 ' + y.toFixed(1) + ')"><g opacity=".45" transform="translate(0 -3)"><path d="' + onda + '" fill="url(#' + i + 'g)">' + muovi(-50) + '</path></g><path d="' + onda + '" fill="url(#' + i + 'g)">' + muovi(-100) + '</path></g></g>' +
      '<path d="' + f + '" fill="none" stroke="url(#' + i + 'g)" stroke-width="3"/>' +
      (sit.chiuso ? '<path d="M33 51.5l12 12 23-25" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
        : '<g fill="#fff" text-anchor="middle" style="paint-order:stroke;stroke:rgba(5,9,20,.55);stroke-width:3px;font-family:var(--f-display,Syne,system-ui,sans-serif)"><text x="50" y="' + (t[1] ? 55 : 60) + '" style="font-size:' + corpo + 'px;font-weight:800">' + t[0] + '</text><text x="50" y="72" style="font:600 13px var(--f-testo,var(--f-body,system-ui,sans-serif))">' + t[1] + '</text></g>') + '</svg>';
  }

  window.CortexAgenda = {
    K, CORSI, MISURE, SEC, RADICE, VOTI, leggi, salva, cambia, su, idNuovo, esporta, unisci, pieno,
    oggi, chiave, numero, settimana, mezzanotte, studia, giorniDiStudio, mancano, inArrivo, daRegistrare, conPiano, finaleDi, finaleAuto,
    corso, prepara, situazione, aggiorna, portaAvanti, deboli, preparazione, stima, previsione, avvia, avviaVoci, etichetta, codici, blocco, pagina, TANTO,
    carriera, nomeVoto, base, mediaDaBase, tempo, aParole, goccia, miniCellula,
    _prova: { materiale, daRipassare, calcola, chiudiGiorni, firma, contaCompito, riparti, progressi, compiti }
  };
})();
