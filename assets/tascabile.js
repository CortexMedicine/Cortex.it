/* Il tascabile di reparto (tascabile/*.html): il calcolo dei calcolatori e la ricerca nelle pagine.
   Le pagine le scrive strumenti/tascabile.py: campi, risultati e tabelle «Come si legge» stanno nell'HTML.
   Ogni riga di una tabella .tb-fasce porta le sue soglie (data-da: >=, data-oltre: >, data-sotto: <, data-fino: <=),
   un eventuale data-se="campo:valore" e il giudizio breve (data-esito, data-tono): il giudizio viene da li'. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- ricerca: una voce resta se ogni parola cercata e' l'inizio di una sua parola ---------- */
  const parole = s => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  $$('[data-filtra]').forEach(campo => {
    const zona = document.getElementById(campo.dataset.filtra); if (!zona) return;
    const voci = $$('[data-voce]', zona), gruppi = $$('[data-gruppo]', zona), vuoto = $('[data-vuoto]', zona);
    const testi = voci.map(v => parole(v.textContent + ' ' + v.dataset.voce));
    const filtra = () => {
      const cerca = parole(campo.value); let visti = 0;
      voci.forEach((v, i) => { const si = cerca.every(p => testi[i].some(w => w.startsWith(p))); v.hidden = !si; if (si) visti++; });
      gruppi.forEach(g => { g.hidden = !$$('[data-voce]', g).some(v => !v.hidden); });
      if (vuoto) vuoto.hidden = visti > 0;
    };
    campo.addEventListener('input', filtra);
    campo.closest('form')?.addEventListener('submit', e => { e.preventDefault(); campo.blur(); });
    filtra();
  });

  /* ---------- i calcolatori ---------- */
  const form = $('form.tb-calc'); if (!form) return;

  const arrot = (x, k) => Math.round(x * 10 ** k) / 10 ** k;
  const cifreDi = c => { const [a, b] = String(c || 0).split('-').map(Number); return [a, b ?? a]; };
  const scrivi = (x, c) => { const [a, k] = cifreDi(c); return (arrot(x, k) || 0).toLocaleString('it-IT', { minimumFractionDigits: a, maximumFractionDigits: k, useGrouping: false }).replace('-', '−'); };
  const elenco = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (/^[eè]/i.test(a[a.length - 1]) ? ' ed ' : ' e ') + a[a.length - 1];
  const maiuscola = s => s.charAt(0).toUpperCase() + s.slice(1);

  // legge i campi: i mancanti e gli sbagliati finiscono in elenco, e il risultato non si mostra
  function lettore() {
    const manca = [], errori = [], sbagliati = new Set();
    const nomeDi = el => { const box = el.closest('[data-nome]'); return box ? box.dataset.nome : el.name; };
    const n = (nome, facoltativo = false) => {
      const el = form.elements[nome]; if (!el) return facoltativo ? null : NaN;
      const t = el.value.replace(/\s+/g, '').replace(',', '.');
      if (t === '') { if (!facoltativo) manca.push(nomeDi(el)); return facoltativo ? null : NaN; }
      let x = /^[-+]?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN;
      if (Number.isNaN(x)) { errori.push('«' + el.value.trim() + '» non è un numero'); sbagliati.add(el); return NaN; }
      if ('frazione' in el.dataset && x > 0 && x <= 1) x *= 100;                    // FiO2 scritta come 0,4
      const u = form.elements[nome + '-u']; if (u) x *= Number(u.value);
      const min = el.dataset.min, max = el.dataset.max;
      if ((min !== undefined && x < +min) || (max !== undefined && x > +max)) { errori.push('controlla ' + nomeDi(el) + ': il valore sembra fuori scala'); sbagliati.add(el); return NaN; }
      return x;
    };
    const s = nome => {
      const el = form.elements[nome], x = el ? el.value : '';
      if (!x) { const primo = el && (el instanceof RadioNodeList ? el[0] : el); manca.push(primo ? nomeDi(primo) : nome); }
      return x;
    };
    const c = nome => !!(form.elements[nome] && form.elements[nome].checked);
    const somma = () => {
      $$('fieldset[data-scelta]', form).forEach(fs => { if (!$('input:checked', fs)) manca.push(fs.dataset.nome); });
      return $$('input:checked[data-punti]', form).reduce((t, i) => t + Number(i.dataset.punti), 0);
    };
    return { n, s, c, somma, manca, errori, sbagliati };
  }

  const dentro = (tr, x) => {
    const d = tr.dataset;
    return !(d.da !== undefined && x < +d.da) && !(d.oltre !== undefined && x <= +d.oltre) && !(d.sotto !== undefined && x >= +d.sotto) && !(d.fino !== undefined && x > +d.fino);
  };
  const vale = tr => { const se = tr.dataset.se; if (!se) return true; const [nome, val] = se.split(':'); const el = form.elements[nome]; return !el || !el.value || el.value === val; };

  /* ---------- le formule ---------- */
  const CALCOLI = {
    punti: v => ({ punti: v.somma() }),

    'clearance-creatinina': v => {
      const eta = v.n('eta'), peso = v.n('peso'), cr = v.n('cr'), sesso = v.s('sesso'), alt = v.n('altezza', true);
      const cg = p => (140 - eta) * p / (72 * cr) * (sesso === 'f' ? 0.85 : 1), r = { cg: cg(peso), note: [] };
      if (alt !== null && alt >= 152) {
        const ideale = (sesso === 'f' ? 45.5 : 50) + 2.3 * (alt - 152.4) / 2.54;                 // Devine: 2,3 kg per pollice oltre i 5 piedi
        if (peso > ideale) {
          const corretto = ideale + 0.4 * (peso - ideale); r.ideale = cg(ideale); r.corretto = cg(corretto);
          r.note.push('Peso ideale ' + scrivi(ideale, 0) + ' kg, peso corretto ' + scrivi(corretto, 0) + ' kg.');
          if (peso > 1.2 * ideale) r.note.push('Il peso reale supera di oltre il 20 % quello ideale: con l\'obesità molti usano la clearance con il peso corretto.');
        } else r.note.push('Il peso reale non supera quello ideale (' + scrivi(ideale, 0) + ' kg): si usa il peso reale.');
      } else if (alt !== null) r.note.push('Il peso ideale di Devine vale da 152 cm in su.');
      return r;
    },

    'egfr-ckd-epi': v => {
      const eta = v.n('eta'), cr = v.n('cr'), f = v.s('sesso') === 'f';
      const k = f ? 0.7 : 0.9, a = f ? -0.241 : -0.302, x = cr / k;
      return { egfr: 142 * Math.min(x, 1) ** a * Math.max(x, 1) ** -1.2 * 0.9938 ** eta * (f ? 1.012 : 1) };
    },

    'sodio-corretto': v => {
      const na = v.n('na'), g = v.n('glic'), d = Math.max(0, g - 100) / 100;
      const note = g <= 100 ? ['Con la glicemia fino a 100 mg/dL non c\'è niente da correggere.'] : g > 400 ? ['Sopra i 400 mg/dL il sodio scende più in fretta: il valore con il fattore 2,4 è più vicino al vero.'] : [];
      return { katz: na + 1.6 * d, hillier: na + 2.4 * d, note };
    },

    'calcio-corretto': v => { const ca = v.n('ca'), alb = v.n('alb'), x = ca + 0.8 * (4 - alb); return { ca: x, mmol: x / 4.008 }; },

    osmolarita: v => {
      const na = v.n('na'), g = v.n('glic'), u = v.n('urea'), mis = v.n('misurata', true);
      const r = { osm: 2 * na + g + u, ton: 2 * na + g };
      if (mis !== null) r.gap = mis - r.osm;
      return r;
    },

    'gap-anionico': v => {
      const na = v.n('na'), cl = v.n('cl'), hco3 = v.n('hco3'), alb = v.n('alb', true);
      const ag = na - cl - hco3, r = { ag, note: [] };
      if (alb !== null) r.agc = ag + 2.5 * (4 - alb);
      const x = r.agc ?? ag;
      if (x > 12 && hco3 < 24) r.delta = (x - 12) / (24 - hco3);
      else if (x > 12) r.note.push('Gap aumentato con i bicarbonati non bassi: un\'acidosi a gap aumentato può essere nascosta da un\'alcalosi metabolica.');
      if (alb === null) r.note.push('Senza l\'albumina il gap non è corretto: con l\'albumina bassa può nascondere un\'acidosi a gap aumentato.');
      return r;
    },

    'cha2ds2-vasc': v => { const t = v.somma(); return { vasc: t, va: t - (v.s('sesso') === 'f' ? 1 : 0) }; },

    qtc: v => {
      const qt = v.n('qt'), fc = v.n('fc'); v.s('sesso');
      const rr = 60 / fc, r = { bazett: qt / Math.sqrt(rr), fridericia: qt / Math.cbrt(rr), framingham: qt + 154 * (1 - rr), hodges: qt + 1.75 * (fc - 60) };
      const fuori = fc > 90 || fc < 60;
      r.usata = fuori ? 'fridericia' : 'bazett'; r.fascia = r[r.usata];
      r.note = [fuori ? 'Con ' + scrivi(fc, 0) + ' battiti al minuto Bazett è poco affidabile: il giudizio usa Fridericia.' : 'Il giudizio usa Bazett, la formula più diffusa: fra 60 e 90 battiti al minuto è affidabile.'];
      return r;
    },

    'rapporto-pf': v => { const pao2 = v.n('pao2'), fio2 = v.n('fio2'); return { pf: pao2 / (fio2 / 100) }; },

    'gradiente-aa': v => {
      const pao2 = v.n('pao2'), paco2 = v.n('paco2'), fio2 = v.n('fio2'), eta = v.n('eta');
      const palv = fio2 / 100 * 713 - paco2 / 0.8, grad = palv - pao2, atteso = eta / 4 + 4, r = { grad, palv, atteso, note: [] };
      if (fio2 >= 21.5) { r.giudizio = 'Con l\'ossigeno il gradiente normale sale: il confronto con l\'età vale in aria ambiente'; r.tono = ''; }
      else if (arrot(grad, 0) <= arrot(atteso, 0)) {
        r.giudizio = 'Nella norma per l\'età'; r.tono = 'ok';
        if (pao2 < 80) r.note.push(paco2 > 45 ? 'PaO₂ bassa con gradiente normale e PaCO₂ alta: l\'ipossiemia si spiega con l\'ipoventilazione.' : 'PaO₂ bassa con gradiente normale: pensa a poco ossigeno nell\'aria inspirata (per esempio in quota).');
      } else { r.giudizio = 'Aumentato: il problema è nello scambio dei gas (V/Q, shunt o diffusione)'; r.tono = 'alto'; }
      if (grad < -5) r.note.push('La PaO₂ supera quella alveolare calcolata: controlla la FiO₂ e i valori (un prelievo con bolle d\'aria alza la PaO₂).');
      return r;
    },

    meld: v => {
      let cr = v.n('cr'), bil = v.n('bil'), inr = v.n('inr'); const na = v.n('na', true);
      if (v.c('dialisi') || cr > 4) cr = 4;
      cr = Math.max(cr, 1); bil = Math.max(bil, 1); inr = Math.max(inr, 1);
      const mi = Math.round((0.957 * Math.log(cr) + 0.378 * Math.log(bil) + 1.12 * Math.log(inr) + 0.643) * 10);   // arrotondato al decimo e moltiplicato per 10
      const r = { meld: Math.min(mi, 40) };
      if (na !== null) { const s = Math.min(137, Math.max(125, na)); r.meldna = Math.min(40, mi > 11 ? Math.round(mi + 1.32 * (137 - s) - 0.033 * mi * (137 - s)) : mi); }
      else r.note = ['Aggiungi il sodio per il MELD-Na.'];
      return r;
    },

    glasgow: v => { const t = v.somma(), e = v.s('occhi'), vv = v.s('verbale'), m = v.s('motoria'); return { punti: t, note: ['Si scrive: GCS ' + t + ' (E' + e + ' V' + vv + ' M' + m + ').'] }; },

    bmi: v => { const p = v.n('peso'), h = v.n('altezza') / 100; return { bmi: p / (h * h) }; },

    'superficie-corporea': v => {
      const p = v.n('peso'), h = v.n('altezza');
      return { mosteller: Math.sqrt(h * p / 3600), dubois: 0.007184 * p ** 0.425 * h ** 0.725, giudizio: 'La superficie di riferimento dell\'adulto è 1,73 m²', tono: '' };
    },

    emogas: v => {
      const ph = v.n('ph'), pco2 = v.n('paco2'), hco3 = v.n('hco3'), na = v.n('na', true), cl = v.n('cl', true), alb = v.n('alb', true);
      if ([ph, pco2, hco3].some(Number.isNaN)) return null;
      const P = [], f = (x, k) => scrivi(x, k), mm = x => f(x, 0) + ' mmHg', meq = x => f(x, '0-1') + ' mEq/L';
      const passo = (titolo, testo, tono = '') => P.push({ titolo, testo, tono });
      const hh = 6.1 + Math.log10(hco3 / (0.03 * pco2));
      if (Math.abs(hh - ph) > 0.05) passo('Controllo', 'I tre valori non tornano fra loro: con questa PaCO₂ e questi bicarbonati il pH sarebbe circa ' + f(hh, 2) + '. Ricontrolla di averli copiati bene.', 'medio');
      const acid = ph < 7.35, alc = ph > 7.45, rAc = pco2 > 45, rAl = pco2 < 35, mAc = hco3 < 22, mAl = hco3 > 26;
      let prim = '', nome = '', tono = 'alto';
      const altro = [];
      if (acid || alc) {
        passo('pH', f(ph, 2) + ': ' + (acid ? 'acidemia (sotto 7,35).' : 'alcalemia (sopra 7,45).'), 'alto');
        const [r, m, rn, mn] = acid ? [rAc, mAc, 'acidosi respiratoria', 'acidosi metabolica'] : [rAl, mAl, 'alcalosi respiratoria', 'alcalosi metabolica'];
        if (r && m) { prim = 'misto'; nome = maiuscola(acid ? 'acidosi mista, respiratoria e metabolica' : 'alcalosi mista, respiratoria e metabolica'); passo('Disturbo primario', (acid ? 'PaCO₂ alta e bicarbonati bassi' : 'PaCO₂ bassa e bicarbonati alti') + ': due disturbi insieme, ' + rn + ' e ' + mn + ', che spingono il pH nella stessa direzione. Non c\'è un compenso da cercare.', 'alto'); }
        else if (r) { prim = acid ? 'rAc' : 'rAl'; nome = maiuscola(rn); passo('Disturbo primario', 'La PaCO₂ (' + mm(pco2) + ') va nella stessa direzione del pH: ' + rn + '.'); }
        else if (m) { prim = acid ? 'mAc' : 'mAl'; nome = maiuscola(mn); passo('Disturbo primario', 'I bicarbonati (' + meq(hco3) + ') vanno nella stessa direzione del pH: ' + mn + '.'); }
        else { nome = 'Valori che non tornano'; tono = 'medio'; passo('Disturbo primario', 'pH ' + (acid ? 'basso' : 'alto') + ' con PaCO₂ e bicarbonati nei limiti: ricontrolla i valori.', 'medio'); }
      } else {
        passo('pH', f(ph, 2) + ': nei limiti (7,35–7,45).', 'ok');
        if (rAc && mAl) { prim = 'misto'; nome = 'Acidosi respiratoria e alcalosi metabolica insieme'; passo('Disturbo primario', 'PaCO₂ e bicarbonati alti con il pH normale: un\'acidosi respiratoria e un\'alcalosi metabolica si bilanciano. Il compenso da solo quasi mai riporta il pH nella norma.', 'alto'); }
        else if (rAl && mAc) { prim = 'misto'; nome = 'Alcalosi respiratoria e acidosi metabolica insieme'; passo('Disturbo primario', 'PaCO₂ e bicarbonati bassi con il pH normale: alcalosi respiratoria e acidosi metabolica insieme, oppure un\'alcalosi respiratoria cronica ben compensata (l\'unico disturbo che può riportare il pH nella norma).', 'alto'); }
        else if (!rAc && !rAl && !mAc && !mAl) { nome = 'Nessun disturbo evidente su pH, PaCO₂ e bicarbonati'; tono = 'ok'; passo('Disturbo primario', 'PaCO₂ e bicarbonati nei limiti: nessun disturbo evidente.', 'ok'); }
        else { nome = 'Valori al limite'; tono = 'medio'; passo('Disturbo primario', 'Un solo valore fuori dai limiti con il pH normale: un disturbo lieve o compensato. Guarda la clinica.', 'medio'); }
      }

      // il compenso atteso
      if (prim === 'mAc') {
        const att = 1.5 * hco3 + 8, t = 'PaCO₂ attesa (formula di Winter): 1,5 × ' + f(hco3, '0-1') + ' + 8 = ' + f(att, 0) + ' ± 2 mmHg; misurata ' + mm(pco2) + '.';
        if (pco2 > att + 2) { altro.push('con acidosi respiratoria associata'); passo('Compenso', t + ' È più alta: c\'è anche un\'acidosi respiratoria, il compenso non basta.', 'alto'); }
        else if (pco2 < att - 2) { altro.push('con alcalosi respiratoria associata'); passo('Compenso', t + ' È più bassa: c\'è anche un\'alcalosi respiratoria.', 'medio'); }
        else { altro.push('con compenso respiratorio adeguato'); passo('Compenso', t + ' Il compenso respiratorio è adeguato.', 'ok'); }
      } else if (prim === 'mAl') {
        const att = 40 + 0.7 * (hco3 - 24), t = 'PaCO₂ attesa: 40 + 0,7 × (' + f(hco3, '0-1') + ' − 24) = ' + f(att, 0) + ' ± 5 mmHg; misurata ' + mm(pco2) + '.';
        if (pco2 > att + 5) { altro.push('con acidosi respiratoria associata'); passo('Compenso', t + ' È più alta: c\'è anche un\'acidosi respiratoria.', 'alto'); }
        else if (pco2 < att - 5) { altro.push('con alcalosi respiratoria associata'); passo('Compenso', t + ' È più bassa: c\'è anche un\'alcalosi respiratoria.', 'medio'); }
        else { altro.push('con compenso respiratorio adeguato'); passo('Compenso', t + ' Il compenso respiratorio è adeguato (di rado la PaCO₂ sale oltre 55 mmHg).', 'ok'); }
      } else if (prim === 'rAc' || prim === 'rAl') {
        const ac = prim === 'rAc', d = Math.abs(pco2 - 40) / 10;
        const acuta = 24 + (ac ? 1 : -2) * d, cronica = 24 + (ac ? 3.5 : -4) * d;
        const t = 'Bicarbonati attesi: circa ' + f(acuta, 0) + ' mEq/L se è acuta, ' + f(cronica, 0) + ' se è cronica; misurati ' + meq(hco3) + '.';
        const [lo, hi] = ac ? [hco3 < acuta - 2, hco3 > cronica + 2] : [hco3 < cronica - 2, hco3 > acuta + 2];
        const dA = Math.abs(hco3 - acuta), dC = Math.abs(hco3 - cronica);
        if (lo) { altro.push('con acidosi metabolica associata'); passo('Compenso', t + ' Sono più bassi del previsto: c\'è anche un\'acidosi metabolica.', 'alto'); }
        else if (hi) { altro.push('con alcalosi metabolica associata'); passo('Compenso', t + ' Sono più alti del previsto: c\'è anche un\'alcalosi metabolica.', 'alto'); }
        else if (dA <= 2 && dA <= dC) { nome += ' acuta'; passo('Compenso', t + ' Compatibile con una forma acuta.', 'ok'); }
        else if (dC <= 2) { nome += ' cronica'; passo('Compenso', t + ' Compatibile con una forma cronica, compensata dal rene.', 'ok'); }
        else { nome += ' acuta su cronica, o in via di compenso'; passo('Compenso', t + ' Sono a metà strada: forma acuta su una cronica, o compenso renale ancora in corso.', 'medio'); }
      }

      // il gap anionico
      if (na !== null && cl !== null) {
        const ag = na - cl - hco3, agc = alb !== null ? ag + 2.5 * (4 - alb) : ag;
        const quale = f(agc, '0-1') + ' mEq/L' + (alb !== null ? ' corretto per l\'albumina (' + f(ag, '0-1') + ' senza correzione)' : '');
        if (agc > 12) {
          let t = quale + ', aumentato: c\'è un\'acidosi metabolica a gap aumentato (lattati, chetoni, insufficienza renale, tossici).';
          if (prim === 'mAc') nome = 'Acidosi metabolica a gap aumentato'; else altro.push(prim === 'misto' && mAc ? 'componente metabolica a gap aumentato' : 'con acidosi metabolica a gap aumentato');
          if (hco3 < 24) {
            const dr = (agc - 12) / (24 - hco3);
            t += ' Delta ratio ' + f(dr, 1) + ': ' + (dr < 0.4 ? 'prevale un\'acidosi a gap normale.' : dr < 1 ? 'c\'è anche un\'acidosi a gap normale.' : dr <= 2 ? 'nessun altro disturbo metabolico.' : 'c\'è anche un\'alcalosi metabolica (o un\'acidosi respiratoria cronica compensata).');
            if (dr < 1) altro.push('e acidosi a gap normale'); else if (dr > 2) altro.push('e alcalosi metabolica');
          } else t += ' I bicarbonati non sono bassi: l\'acidosi è probabilmente controbilanciata da un\'alcalosi metabolica.';
          passo('Gap anionico', t, 'alto');
        } else if (prim === 'mAc' || prim === 'misto' && mAc) {
          if (prim === 'mAc') nome = 'Acidosi metabolica a gap normale';
          passo('Gap anionico', quale + ', nei limiti: acidosi metabolica a gap normale, ipercloremica (diarrea, acidosi tubulari renali, molta soluzione fisiologica).', 'medio');
        } else passo('Gap anionico', quale + ', nei limiti.', 'ok');
        if (alb === null && agc <= 12) passo('Albumina', 'Senza l\'albumina il gap non è corretto: se l\'albumina è bassa può nascondere un\'acidosi a gap aumentato.', '');
      } else if (mAc) passo('Gap anionico', 'Aggiungi sodio e cloro per calcolare il gap anionico e capire che tipo di acidosi metabolica è.', '');

      return { passi: P, giudizio: nome + (altro.length ? ', ' + altro.join(', ') : ''), tono: altro.some(a => !a.includes('adeguato')) ? 'alto' : tono };
    }
  };

  /* ---------- il disegno del risultato ---------- */
  const id = form.dataset.calc, esito = $('.tb-esito', form);
  const giudizio = $('[data-giudizio]', esito), note = $('[data-note]', esito), passi = $('[data-passi]', esito);
  const tabelle = $$('.tb-fasce[data-per]');

  function aggiorna() {
    const L = lettore();
    let r = null;
    try { r = (CALCOLI[id] || CALCOLI.punti)(L); } catch (e) { console.error(e); }
    const manca = [...new Set(L.manca)], pieno = !!r && !manca.length && !L.errori.length;
    $$('.tb-campo', form).forEach(box => box.classList.toggle('errore', $$('input', box).some(i => L.sbagliati.has(i))));

    $$('[data-r]', esito).forEach(o => {
      const k = o.dataset.r, x = pieno ? r[k] : undefined, ok = typeof x === 'number' && Number.isFinite(x);
      o.textContent = ok ? scrivi(x, o.dataset.cifre) : '–';
      const box = o.closest('.tb-v');
      if (box) { if (box.hasAttribute('data-facoltativo')) box.hidden = !ok; box.classList.toggle('usata', pieno && r.usata === k); }
    });

    let primo = null; const altre = [];
    tabelle.forEach((t, i) => {
      const k = pieno ? t.dataset.per.split(' ').find(k => typeof r[k] === 'number' && Number.isFinite(r[k])) : undefined;
      const o = k && $('[data-r="' + k + '"]', esito);
      const x = k ? arrot(r[k], cifreDi(o ? o.dataset.cifre : 0)[1]) : null;
      let trovata = null;
      $$('tbody tr', t).forEach(tr => {
        const si = vale(tr), qui = x !== null && si && !trovata && dentro(tr, x);
        tr.classList.toggle('attiva', qui); tr.classList.toggle('altra', !si);
        if (qui) trovata = tr;
      });
      if (i === 0) primo = trovata; else if (trovata && t.dataset.nota) altre.push(t.dataset.nota + ': ' + trovata.dataset.esito + '.');
    });

    esito.dataset.stato = pieno ? 'pieno' : 'vuoto';
    if (!pieno) {
      giudizio.textContent = L.errori.length ? maiuscola(L.errori[0]) : manca.length ? 'Da completare: ' + elenco(manca) : 'Inserisci i valori';
      esito.dataset.tono = '';
    } else {
      giudizio.textContent = r.giudizio ?? (primo ? primo.dataset.esito : '');
      esito.dataset.tono = r.tono ?? (primo ? primo.dataset.tono || '' : '');
    }
    const righe = pieno ? [...(r.note || []), ...altre] : [];
    note.hidden = !righe.length;
    note.replaceChildren(...righe.map(t => Object.assign(document.createElement('li'), { textContent: t })));
    if (passi) {
      const lista = pieno && r.passi || [];
      passi.hidden = !lista.length;
      passi.replaceChildren(...lista.map(p => {
        const li = document.createElement('li'), b = document.createElement('b');
        if (p.tono) li.dataset.tono = p.tono;
        b.textContent = p.titolo; li.append(b, ' ', p.testo); return li;
      }));
    }
  }

  form.addEventListener('input', aggiorna);
  form.addEventListener('change', aggiorna);
  form.addEventListener('reset', () => setTimeout(aggiorna));
  form.addEventListener('submit', e => { e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
  aggiorna();
})();
