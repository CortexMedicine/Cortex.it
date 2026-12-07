/* Cortex · ecg.js
   «ECG a raffica»: arriva un ECG dopo l'altro, generati al momento e mai uguali, e si sceglie fra tre risposte che cosa mostrano
   (una patologia, o «ECG normale»). Tre errori e la partita finisce; il tempo per ogni tracciato si accorcia salendo di livello.
   Gli ECG nascono da un modello: ogni battito e' fatto di onde (P, Q, R, S, T) con ampiezze diverse in ogni derivazione;
   le malattie cambiano il ritmo (quando arrivano P e QRS) o la forma (QRS larghi, ST sopraslivellato, T a tenda...).
   Carta a 25 mm/s e 10 mm/mV: le coordinate del disegno sono in millimetri. */
(function () {
  'use strict';
  const G = window.CortexGiochi; if (!G) return;
  const CHIAVE = 'cortex-ecg-v1', ERRORI = 3, DT = .004;
  const esc = G.esc;
  const ridotto = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const leggi = () => { const s = G.leggi(CHIAVE, {}); G.diOggi(s); s.record = +s.record || 0; return s; };
  const cambia = f => { const s = leggi(); f(s, G.diOggi(s)); G.scrivi(CHIAVE, s); };

  /* ---------- il modello: derivazioni, onde, battiti ---------- */
  // ampiezze (mV) di P, Q, R, S, T nell'ECG normale
  const BASE = { I: [.10, -.04, .65, -.10, .22], II: [.15, -.06, 1.05, -.20, .30], III: [.06, -.06, .45, -.25, .10], aVR: [-.12, 0, .12, -.80, -.25], aVL: [.04, -.05, .40, -.15, .10], aVF: [.10, -.06, .75, -.20, .20],
    V1: [.07, 0, .22, -1.0, -.06], V2: [.08, 0, .40, -1.3, .35], V3: [.08, -.02, .75, -.8, .45], V4: [.08, -.05, 1.2, -.45, .40], V5: [.08, -.06, 1.25, -.25, .32], V6: [.08, -.06, 1.0, -.12, .25] };
  const ANGOLO = { I: 0, II: 60, III: 120, aVR: -150, aVL: -30, aVF: 90 };
  // un'onda: una gaussiana che puo' salire e scendere con velocita' diverse
  const onda = (t, c, sl, sr, a) => { const x = (t - c) / (t < c ? sl : sr); return x > 5 || x < -5 ? 0 : a * Math.exp(-.5 * x * x); };
  const R = (rnd, a, b) => a + (b - a) * rnd();

  function onP(t, d, sp) {
    let v = d === 'V1' ? onda(t, .035, .016, .016, .06 * sp.pAmp) + onda(t, .078, .016, .016, -.05 * sp.pAmp) : onda(t, .05, .022, .022, BASE[d][0] * sp.pAmp * sp.k);
    const m = sp.mod[d]; if (m && m.pr) v += onda(t, sp.pr - .03, .03, .012, m.pr);         // il tratto PR sotto (o sopra) la linea: pericardite
    return v;
  }
  function onQRS(t, d, forma, sp) {
    const k = sp.k, B = BASE[d], m = sp.mod[d] || {};
    let v = 0;
    if (forma === 'v') {                                    // battito ventricolare: QRS largo e strano, T opposta
      const pol = sp.polV[d];
      return onda(t, .07, .03, .045, pol * 1.25 * k) + onda(t, .135, .03, .03, -pol * .25 * k) + onda(t, .36, .08, .06, -pol * .42 * k);
    }
    if (forma === 'bbsx') {
      const L = { I: 1, aVL: 1, V5: 1, V6: 1, II: .55, aVF: .25, III: -.25, aVR: -.75, V1: -1, V2: -1.05, V3: -.8, V4: .35 }[d];
      if (L > 0) return onda(t, .05, .022, .018, .78 * L * k) + onda(t, .108, .02, .026, .88 * L * k) + onda(t, .2, .05, .06, -.12 * L * k) + onda(t, .34, .07, .06, -.34 * L * k);
      return onda(t, .02, .008, .008, .08 * k) + onda(t, .08, .032, .036, 1.45 * L * k) + onda(t, .19, .05, .07, -.2 * L * k) + onda(t, .34, .07, .06, -.36 * L * k);
    }
    if (forma === 'bbdx') {
      if (d === 'V1' || d === 'V2') return onda(t, .024, .008, .008, .28 * k) + onda(t, .056, .011, .012, -.5 * k) + onda(t, .102, .016, .02, (d === 'V1' ? .75 : .6) * k) + onda(t, .33, .07, .06, -.25 * k);
      const largaS = { I: -.36, II: -.3, aVL: -.25, V4: -.4, V5: -.42, V6: -.38, aVF: -.2, III: -.15, V3: -.5 }[d];
      v = onda(t, .012, .006, .006, B[1] * k) + onda(t, .04, .01, .01, B[2] * k) + onda(t, .09, .022, .03, (largaS == null ? B[3] * .6 : largaS) * k);
      if (d === 'aVR') v += onda(t, .1, .02, .026, .38 * k);
      return v + onda(t, sp.qt - .085, .06, .042, B[4] * k);
    }
    const w = sp.qrsW;
    if (sp.delta) { v += onda(t, .035, .028, .01, Math.sign(B[2] + B[3] * .6) * .3 * k); t -= .035; }   // onda delta: la salita lenta all'inizio del QRS, che poi arriva in ritardo
    v += onda(t, .012 * w, .006 * w, .006 * w, B[1] * k * (m.q || 1));
    v += onda(t, .040 * w, .010 * w, .010 * w, B[2] * k * (m.r || 1));
    v += onda(t, .068 * w, .010 * w, .012 * w, B[3] * k * (m.s || 1));
    if (m.st) v += onda(t, .17, .055, .075, m.st);                                          // tratto ST sopra o sotto la linea
    if (m.coved) v += onda(t, .1, .012, .085, m.coved) + onda(t, .09, .006, .006, .15);     // Brugada: punto J alto e ST che scende «a tenda»
    if (sp.delta) t += .035;
    v += onda(t, sp.qt - .085, .06 * sp.tL, .042 * sp.tR, (B[4] * (m.t == null ? 1 : m.t) + (m.tp || 0)) * k * sp.tAmp);
    return v;
  }
  // il segnale di una derivazione, campionato ogni 4 ms da t0 per n campioni
  function segnale(sp, d, t0, n) {
    const out = new Float32Array(n), ev = sp.eventi;
    const fa = sp.fa ? { V1: 1.6, II: 1, III: 1, aVF: 1, aVR: .7 }[d] || .55 : 0;
    const fl = sp.flutter ? { II: 1, III: 1, aVF: 1, V1: -.55, aVR: -.6, I: .15, aVL: -.1 }[d] || -.25 : 0;
    const fz = sp.fase[d] || 0;
    for (let i = 0; i < n; i++) {
      const t = t0 + i * DT;
      let v = 0;
      for (let j = 0; j < ev.length; j++) { const e = ev[j], x = t - e.t; if (x < -.32 || x > .8) continue; v += e.k === 'P' ? onP(x, d, sp) : onQRS(x, d, e.m || sp.forma, sp); }
      if (fa) v += fa * sp.fa * (Math.sin(2 * Math.PI * 5.3 * t + fz) * .5 + Math.sin(2 * Math.PI * 6.9 * t + 2 * fz) * .35 + Math.sin(2 * Math.PI * 8.4 * t + 1.3) * .25);
      if (fl) { const x = ((t + sp.flutter.f) / .2) % 1; v += fl * sp.flutter.a * ((x < .6 ? .3 - x / .6 * .4 : x < .78 ? -.1 - (x - .6) / .18 * .6 : -.7 + (x - .78) / .22) + .056); }   // onde F: discesa lenta, poi una punta in basso
      if (sp.fv) { const a = .32 + .2 * Math.sin(2 * Math.PI * .35 * t + fz); v += sp.fv.k[d] * a * (Math.sin(2 * Math.PI * 4.6 * t + fz) + .6 * Math.sin(2 * Math.PI * 6.3 * t + 1.7 * fz) + .35 * Math.sin(2 * Math.PI * 3.1 * t)); }
      if (sp.tdp) { const a = 1.15 * Math.sin(2 * Math.PI * t / 2.3 + .4), x = 2 * Math.PI * 3.9 * t; v += sp.tdp.k[d] * a * (Math.sin(x) + .35 * Math.sin(2 * x + .6)); }
      v += sp.deriva * Math.sin(2 * Math.PI * .27 * t + fz) + sp.rumore * Math.sin(i * 12.9898 + fz * 7) * Math.sin(i * 4.1414);
      out[i] = v;
    }
    return out;
  }

  /* ---------- i ritmi e le malattie ---------- */
  function nuovo(rnd, x) {
    const sp = Object.assign({ vista: '12', eventi: [], forma: 'n', mod: {}, k: R(rnd, .85, 1.15), deriva: R(rnd, .015, .05), rumore: R(rnd, .004, .011), qrsW: 1, pAmp: 1, tAmp: 1, tL: 1, tR: 1, qtc: R(rnd, .38, .42), pr: .16, fase: {} }, x);
    Object.keys(BASE).forEach(d => { sp.fase[d] = rnd() * 6.28; });
    return sp;
  }
  const qtDi = (sp, hr) => { sp.qt = Math.max(.27, Math.min(.66, sp.qtc * Math.sqrt(60 / hr))); };
  // ritmo sinusale: P e QRS a intervalli quasi regolari
  function sinusale(sp, rnd, hr, pr) {
    const rr = 60 / hr; sp.hr = hr; sp.pr = pr; qtDi(sp, hr);
    for (let t = -R(rnd, .2, rr); t < 10.6; t += rr * (1 + (rnd() - .5) * .05)) sp.eventi.push({ k: 'P', t }, { k: 'Q', t: t + pr });
    return sp;
  }
  // la polarita' dei battiti ventricolari in ogni derivazione (asse e forma presi a caso)
  function polarita(rnd) {
    const asse = R(rnd, -100, 170), sx = rnd() < .5, p = {};
    Object.keys(ANGOLO).forEach(d => { p[d] = Math.cos((asse - ANGOLO[d]) * Math.PI / 180) || .2; });
    ['V1', 'V2', 'V3', 'V4', 'V5', 'V6'].forEach((d, i) => { p[d] = sx ? -1 + i * .4 : 1 - i * .4; if (Math.abs(p[d]) < .25) p[d] = .25 * Math.sign(p[d] || 1); });
    return p;
  }
  const CAP = { aritmie: 'ECG e meccanismi delle aritmie', sopra: 'Aritmie sopraventricolari e bradiaritmie', fa: 'Fibrillazione e flutter atriale', sca: 'Sindromi coronariche acute', brugada: 'Sindrome di Brugada', qt: 'Sindrome del QT lungo', peri: 'Pericardite, miocardite ed endocardite' };
  const D = (id, nome, livello, vista, crea, confonde, spiega, cap, corso) => ({ id, nome, livello, vista, crea, confonde, spiega, cap, corso: corso || 'cardiologia' });
  const DIAGNOSI = [
    D('normale', 'ECG normale', 1, '12', (sp, r) => sinusale(sp, r, R(r, 60, 92), R(r, .14, .19)), ['tachi', 'bradi', 'bav1', 'qtlungo', 'pericardite'],
      'Ritmo sinusale fra 60 e 100 battiti: ogni onda P è seguita da un QRS stretto, il PR è fra 120 e 200 ms, il tratto ST è sulla linea di base e le onde T hanno lo stesso verso dei QRS.', CAP.aritmie),
    D('tachi', 'Tachicardia sinusale', 1, 'striscia', (sp, r) => sinusale(sp, r, R(r, 112, 145), R(r, .12, .15)), ['tpsv', 'flutter', 'normale'],
      'Ritmo sinusale sopra i 100 battiti: le onde P ci sono, positive in II, e precedono ogni QRS stretto. Di solito è una risposta a febbre, dolore, anemia o ipovolemia.', CAP.aritmie),
    D('bradi', 'Bradicardia sinusale', 1, 'striscia', (sp, r) => sinusale(sp, r, R(r, 38, 52), R(r, .15, .19)), ['bav3', 'mobitz2', 'normale'],
      'Ritmo sinusale sotto i 60 battiti: ogni P è seguita da un QRS e il PR è normale, solo che i battiti sono più lontani (più di 5 quadrati grandi fra un QRS e l\'altro).', CAP.sopra),
    D('fa', 'Fibrillazione atriale', 1, 'striscia', (sp, r) => { sp.fa = R(r, .045, .075); sp.pAmp = 0; qtDi(sp, 95); for (let t = R(r, 0, .5); t < 10.6; t += R(r, .38, 1.12)) sp.eventi.push({ k: 'Q', t }); return sp; }, ['flutter', 'bev', 'tachi'],
      'Intervalli R-R irregolarmente irregolari e nessuna onda P: al loro posto un\'ondulazione fine e caotica della linea di base (onde f), più visibile in V1.', CAP.fa),
    D('fv', 'Fibrillazione ventricolare', 1, 'striscia', (sp, r) => { sp.fv = { k: {} }; Object.keys(BASE).forEach(d => { sp.fv.k[d] = R(r, .7, 1.25); }); return sp; }, ['tv', 'torsione', 'asistolia'],
      'Attività elettrica caotica, senza QRS riconoscibili: è un arresto cardiaco. Si chiama aiuto, si comincia la rianimazione e si defibrilla subito.', CAP.aritmie),
    D('tv', 'Tachicardia ventricolare', 1, 'striscia', (sp, r) => { const hr = R(r, 150, 200); sp.forma = 'v'; sp.polV = polarita(r); qtDi(sp, hr); for (let t = R(r, 0, .3); t < 10.6; t += 60 / hr) sp.eventi.push({ k: 'Q', t }); const ha = R(r, 65, 85); for (let t = R(r, 0, .8); t < 10.6; t += 60 / ha) sp.eventi.push({ k: 'P', t }); sp.pAmp = .8; return sp; }, ['tpsv', 'fv', 'torsione'],
      'Tachicardia regolare a QRS larghi (oltre 120 ms), tutti uguali, senza onde P collegate ai QRS (dissociazione atrioventricolare). Con polso ma instabile, o senza polso, si fa la cardioversione.', CAP.aritmie),
    D('stemi-inf', 'STEMI inferiore', 1, '12', (sp, r) => { sinusale(sp, r, R(r, 64, 98), R(r, .14, .18)); const e = R(r, .18, .3); sp.mod = { II: { st: e, t: 1.5 }, III: { st: e * 1.2, t: 1.6, q: 3 }, aVF: { st: e * 1.1, t: 1.5, q: 2 }, I: { st: -e * .45, t: .4 }, aVL: { st: -e * .6, t: -.4 } }; return sp; }, ['pericardite', 'stemi-ant', 'normale'],
      'Sopraslivellamento del tratto ST in II, III e aVF, con sottoslivellamento speculare in I e aVL: è l\'infarto della parete inferiore, di solito per l\'occlusione della coronaria destra.', CAP.sca),
    D('stemi-ant', 'STEMI anteriore', 1, '12', (sp, r) => { sinusale(sp, r, R(r, 70, 105), R(r, .14, .18)); const e = R(r, .22, .36); sp.mod = { V1: { st: e * .6 }, V2: { st: e, t: 1.4 }, V3: { st: e * 1.05, t: 1.4 }, V4: { st: e * .8, t: 1.3 }, I: { st: e * .2 }, aVL: { st: e * .3 }, II: { st: -e * .25 }, III: { st: -e * .4 }, aVF: { st: -e * .3 } }; return sp; }, ['pericardite', 'brugada', 'stemi-inf'],
      'Sopraslivellamento del tratto ST da V1 a V4, con sottoslivellamento speculare nelle derivazioni inferiori: è l\'infarto anteriore, da occlusione dell\'arteria discendente anteriore.', CAP.sca),
    D('asistolia', 'Asistolia', 1, 'striscia', sp => { sp.deriva = .02; return sp; }, ['fv', 'bradi', 'bav3'],
      'Linea piatta, senza alcuna attività ventricolare. Prima si controllano elettrodi e guadagno, poi si rianima: non è un ritmo da defibrillare.', CAP.aritmie),
    D('flutter', 'Flutter atriale', 2, 'striscia', (sp, r) => { const c = r() < .5 ? 2 : 4, f = r() * .2; sp.flutter = { a: R(r, .22, .32), f }; sp.pAmp = 0; qtDi(sp, 300 / c); for (let t = .2 - f + .12 + Math.floor(r() * c) * .2; t < 10.6; t += .2 * c) sp.eventi.push({ k: 'Q', t }); return sp; }, ['fa', 'tpsv', 'tachi'],
      'Onde F «a dente di sega», regolari, a circa 300 al minuto, ben visibili in II, III e aVF; i QRS sono stretti e regolari, spesso con conduzione 2:1 (150 al minuto) o 4:1 (75).', CAP.fa),
    D('bav3', 'BAV di III grado', 2, 'striscia', (sp, r) => { const ha = R(r, 72, 92), hv = R(r, 30, 42); sp.forma = r() < .5 ? 'v' : 'n'; sp.polV = polarita(r); if (sp.forma === 'n') sp.qrsW = 1.25; qtDi(sp, hv); for (let t = R(r, 0, .8); t < 10.6; t += 60 / ha) sp.eventi.push({ k: 'P', t }); for (let t = R(r, .2, 1.2); t < 10.6; t += 60 / hv) sp.eventi.push({ k: 'Q', t }); return sp; }, ['mobitz2', 'bradi', 'mobitz1'],
      'Onde P e QRS vanno ognuno per conto suo (dissociazione atrioventricolare): le P sono più frequenti e regolari, i QRS lenti e regolari, da un ritmo di scappamento. Serve un pacemaker.', CAP.sopra),
    D('tpsv', 'Tachicardia parossistica sopraventricolare', 2, 'striscia', (sp, r) => { const hr = R(r, 165, 215); sp.pAmp = 0; qtDi(sp, hr); for (let t = R(r, 0, .3); t < 10.6; t += 60 / hr) sp.eventi.push({ k: 'Q', t }); return sp; }, ['tachi', 'flutter', 'tv'],
      'Tachicardia regolarissima a QRS stretti, fra 150 e 250, senza onde P visibili prima dei QRS: un rientro nel nodo atrioventricolare o in una via accessoria. Si prova con le manovre vagali, poi adenosina.', CAP.sopra),
    D('bbsx', 'Blocco di branca sinistra', 2, '12', (sp, r) => { sinusale(sp, r, R(r, 62, 88), R(r, .15, .19)); sp.forma = 'bbsx'; return sp; }, ['bbdx', 'tv', 'ivs'],
      'QRS largo (120 ms o più) con onde R larghe e intaccate in I, aVL, V5 e V6, complessi QS profondi in V1-V3 e tratto ST-T opposto al QRS. Un blocco di branca sinistra nuovo, con dolore toracico, va trattato come un infarto.', CAP.aritmie),
    D('bbdx', 'Blocco di branca destra', 2, '12', (sp, r) => { sinusale(sp, r, R(r, 62, 88), R(r, .14, .18)); sp.forma = 'bbdx'; return sp; }, ['bbsx', 'brugada', 'wpw'],
      'QRS largo con complesso rSR\' «a M» in V1-V2 e onda S larga e impastata in I, V5 e V6; onde T negative in V1-V2.', CAP.aritmie),
    D('bev', 'Extrasistoli ventricolari', 2, 'striscia', (sp, r) => { const hr = R(r, 66, 84), rr = 60 / hr, ogni = r() < .5 ? 2 : 3; sp.hr = hr; sp.pr = R(r, .14, .18); qtDi(sp, hr); sp.polV = polarita(r); let n = 0; for (let t = -R(r, .2, rr); t < 10.6; t += rr, n++) { sp.eventi.push({ k: 'P', t }); if (n % ogni === ogni - 1 && n > 0) sp.eventi.push({ k: 'Q', t: t - rr + sp.pr + rr * .58, m: 'v' }); else sp.eventi.push({ k: 'Q', t: t + sp.pr }); } return sp; }, ['fa', 'bav3', 'normale'],
      'Battiti prematuri a QRS larghi e diversi dagli altri, non preceduti da un\'onda P, con la T opposta al QRS e una pausa compensatoria dopo. Se si alternano a un battito normale è bigeminismo.', CAP.aritmie),
    D('iperk', 'Iperkaliemia', 2, '12', (sp, r) => { sinusale(sp, r, R(r, 58, 84), R(r, .16, .2)); sp.tAmp = R(r, 2.3, 3); sp.tL = .55; sp.tR = .6; sp.pAmp = .45; sp.qrsW = 1.15; return sp; }, ['stemi-ant', 'pericardite', 'normale'],
      'Onde T alte, strette e appuntite «a tenda», soprattutto in V2-V4. Con il potassio più alto le P si appiattiscono e i QRS si allargano: è un\'urgenza.', 'Disturbi del potassio', 'nefrologia'),
    D('pericardite', 'Pericardite acuta', 2, '12', (sp, r) => { sinusale(sp, r, R(r, 88, 112), R(r, .14, .17)); const e = R(r, .12, .18), m = {}; ['I', 'II', 'aVF', 'aVL', 'V2', 'V3', 'V4', 'V5', 'V6'].forEach(d => { m[d] = { st: e * (d === 'aVL' ? .6 : 1), pr: -.06 }; }); m.III = { st: e * .4, pr: -.03 }; m.aVR = { st: -e * .8, pr: .07 }; sp.mod = m; return sp; }, ['stemi-inf', 'stemi-ant', 'normale'],
      'Sopraslivellamento del tratto ST diffuso e concavo, in quasi tutte le derivazioni e non in un solo territorio coronarico, con il tratto PR sotto la linea di base; in aVR il contrario.', CAP.peri),
    D('bav1', 'BAV di I grado', 3, 'striscia', (sp, r) => sinusale(sp, r, R(r, 58, 82), R(r, .27, .37)), ['normale', 'mobitz1', 'bradi'],
      'PR lungo, oltre 200 ms (più di un quadrato grande), sempre uguale; ogni onda P è seguita da un QRS. Di solito non dà disturbi.', CAP.sopra),
    D('mobitz1', 'BAV di II grado, Mobitz 1', 3, 'striscia', (sp, r) => { const ha = R(r, 72, 92), rr = 60 / ha, ciclo = r() < .5 ? 3 : 4, PR = [.17, .27, .33, .37]; qtDi(sp, ha); let n = 0; for (let t = -R(r, .1, rr); t < 10.6; t += rr, n++) { sp.eventi.push({ k: 'P', t }); const j = n % (ciclo + 1); if (j < ciclo) sp.eventi.push({ k: 'Q', t: t + PR[j] }); } return sp; }, ['mobitz2', 'bav1', 'bav3'],
      'Il PR si allunga di battito in battito finché un\'onda P non è seguita dal QRS; poi il ciclo ricomincia con un PR più corto (periodismo di Luciani-Wenckebach). Il blocco è nel nodo atrioventricolare.', CAP.sopra),
    D('mobitz2', 'BAV di II grado, Mobitz 2', 3, 'striscia', (sp, r) => { const ha = R(r, 72, 92), rr = 60 / ha, ogni = r() < .5 ? 3 : 4, pr = R(r, .16, .19); sp.pr = pr; sp.qrsW = 1.3; qtDi(sp, ha); let n = 0; for (let t = -R(r, .1, rr); t < 10.6; t += rr, n++) { sp.eventi.push({ k: 'P', t }); if (n % ogni !== ogni - 1) sp.eventi.push({ k: 'Q', t: t + pr }); } return sp; }, ['mobitz1', 'bav3', 'bav1'],
      'PR sempre uguale, poi all\'improvviso un\'onda P non condotta, senza allungamento progressivo. Il blocco è sotto il nodo: rischia di diventare completo, serve un pacemaker.', CAP.sopra),
    D('wpw', 'Preeccitazione (Wolff-Parkinson-White)', 3, '12', (sp, r) => { sinusale(sp, r, R(r, 64, 90), R(r, .09, .11)); sp.delta = true; sp.qrsW = 1.3; return sp; }, ['bbsx', 'bbdx', 'normale'],
      'PR corto (sotto 120 ms) e onda delta, una salita lenta all\'inizio del QRS, che è un po\' largo: una via accessoria eccita i ventricoli prima del nodo.', CAP.sopra),
    D('qtlungo', 'QT lungo', 3, '12', (sp, r) => { sp.qtc = R(r, .54, .6); sp.tL = 1.25; sp.tR = 1.2; return sinusale(sp, r, R(r, 54, 72), R(r, .14, .18)); }, ['normale', 'iperk', 'bradi'],
      'Intervallo QT lungo (QTc oltre 460-470 ms): le onde T finiscono tardi, oltre la metà dell\'intervallo fra due R. Si cercano farmaci, potassio e magnesio bassi, forme congenite: rischio di torsione di punta.', CAP.qt),
    D('brugada', 'Pattern di Brugada tipo 1', 3, '12', (sp, r) => { sinusale(sp, r, R(r, 60, 84), R(r, .15, .19)); const e = R(r, .28, .4); sp.mod = { V1: { coved: e, t: -1.6, s: .7 }, V2: { coved: e * .9, t: -.5, s: .8 } }; return sp; }, ['bbdx', 'stemi-ant', 'pericardite'],
      'In V1-V2 il punto J è sopra la linea di almeno 2 mm e il tratto ST scende «a tenda» in un\'onda T negativa (tipo 1, «coved»); il resto dell\'ECG è normale. Rischio di morte improvvisa.', CAP.brugada),
    D('ivs', 'Ipertrofia ventricolare sinistra', 3, '12', (sp, r) => { sinusale(sp, r, R(r, 60, 86), R(r, .15, .19)); sp.mod = { V5: { r: 2.0, st: -.08, t: -1.1 }, V6: { r: 2.1, st: -.08, t: -1.3 }, V1: { s: 1.8 }, V2: { s: 1.5 }, I: { r: 1.5, t: -.5 }, aVL: { r: 2.3, t: -.9 } }; return sp; }, ['bbsx', 'normale', 'stemi-ant'],
      'Voltaggi alti: la S in V1 più la R in V5 o V6 supera i 35 mm (indice di Sokolow-Lyon), spesso con ST sotto la linea e T negative in V5-V6 (sovraccarico). Si vede nell\'ipertensione e nella stenosi aortica.', CAP.aritmie),
    D('torsione', 'Torsione di punta', 3, 'striscia', (sp, r) => { sp.tdp = { k: {} }; Object.keys(BASE).forEach(d => { sp.tdp.k[d] = R(r, .75, 1.2) * (r() < .3 ? -1 : 1); }); return sp; }, ['fv', 'tv'],
      'Tachicardia ventricolare polimorfa: QRS larghi la cui ampiezza cresce e cala, come se ruotassero attorno alla linea di base. Nasce su un QT lungo; si cura con il magnesio per vena.', CAP.qt)
  ];
  const DIAG = {}; DIAGNOSI.forEach(x => { DIAG[x.id] = x; });

  /* ---------- il disegno: carta millimetrata, derivazioni, stampa ---------- */
  // toglie i punti che stanno quasi su una retta (Ramer-Douglas-Peucker), per avere tracciati leggeri
  function semplifica(px, py, tol) {
    const n = px.length, tieni = new Uint8Array(n); tieni[0] = tieni[n - 1] = 1;
    const pila = [[0, n - 1]];
    while (pila.length) {
      const [a, b] = pila.pop(); let max = 0, idx = -1;
      const dx = px[b] - px[a], dy = py[b] - py[a], l = Math.hypot(dx, dy) || 1;
      for (let i = a + 1; i < b; i++) { const dd = Math.abs(dy * px[i] - dx * py[i] + px[b] * py[a] - py[b] * px[a]) / l; if (dd > max) { max = dd; idx = i; } }
      if (max > tol && idx > 0) { tieni[idx] = 1; pila.push([a, idx], [idx, b]); }
    }
    let s = ''; for (let i = 0; i < n; i++) if (tieni[i]) s += (s ? 'L' : 'M') + px[i].toFixed(2) + ',' + py[i].toFixed(2);
    return s;
  }
  function traccia(sp, d, t0, durata, x0, y0) {
    const n = Math.round(durata / DT), v = segnale(sp, d, t0, n), px = new Float32Array(n), py = new Float32Array(n);
    for (let i = 0; i < n; i++) { px[i] = x0 + i * DT * 25; py[i] = y0 - v[i] * 10; }
    return semplifica(px, py, .05);
  }
  let nId = 0;
  // stretto: per i telefoni, le 12 derivazioni in 6 righe e 2 colonne, e la striscia di 10 s spezzata in due righe
  function disegna(sp, opz) {
    opz = opz || {};
    const id = 'ecg' + (++nId), dodici = sp.vista === '12', stretto = !!opz.stretto, fermo = !!opz.fermo || ridotto();
    const righe = [], etichette = [], calibra = [];
    let W = 262, H;
    const cal = y => `M1,${y} H2.5 V${y - 10} H7.5 V${y} H9`;
    const scrivi = (d, x, y) => etichette.push(`<text x="${x + 1.5}" y="${y}">${d}</text>`);
    if (dodici && stretto) {
      W = 137; H = 146;
      [['I', 'V1'], ['II', 'V2'], ['III', 'V3'], ['aVR', 'V4'], ['aVL', 'V5'], ['aVF', 'V6']].forEach((riga, r) => { const y = 15 + r * 19; calibra.push(cal(y)); riga.forEach((d, c) => { righe.push(traccia(sp, d, c * 2.5, 2.5, 10 + c * 62.5, y)); scrivi(d, 10 + c * 62.5, y - 8); if (c) righe.push(`M${72.5},${y - 3}V${y + 3}`); }); });
      calibra.push(cal(134)); righe.push(traccia(sp, 'II', 0, 5, 10, 134)); scrivi('II', 10, 125.5);
    } else if (dodici) {
      H = 112;
      [['I', 'aVR', 'V1', 'V4'], ['II', 'aVL', 'V2', 'V5'], ['III', 'aVF', 'V3', 'V6']].forEach((riga, r) => { const y = 18 + r * 25; calibra.push(cal(y)); riga.forEach((d, c) => { righe.push(traccia(sp, d, c * 2.5, 2.5, 10 + c * 62.5, y)); scrivi(d, 10 + c * 62.5, y - 8.5); if (c) righe.push(`M${10 + c * 62.5},${y - 3}V${y + 3}`); }); });
      calibra.push(cal(99)); righe.push(traccia(sp, 'II', 0, 10, 10, 99)); scrivi('II', 10, 90.5);
    } else if (stretto) {
      W = 137; H = 96;
      [['II', 0, 24], ['II', 5, 54], ['V1', 0, 84]].forEach(([d, t0, y]) => { calibra.push(cal(y)); righe.push(traccia(sp, d, t0, 5, 10, y)); scrivi(t0 ? 'II, segue' : d, 10, y - 12); });
    } else {
      H = 78;
      [['II', 26], ['V1', 60]].forEach(([d, y]) => { calibra.push(cal(y)); righe.push(traccia(sp, d, 0, 10, 10, y)); scrivi(d, 10, y - 13); });
    }
    const anima = fermo ? '' : `<animate attributeName="width" from="0" to="${W}" dur="1.3s" fill="freeze"/>`;
    return `<svg class="ec-svg ${dodici ? 'ec-12' : 'ec-striscia'}${stretto ? ' ec-stretto' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Elettrocardiogramma${dodici ? ' a 12 derivazioni' : ', striscia del ritmo in II e V1'}">
      <defs><pattern id="${id}-g" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M1,0V5M2,0V5M3,0V5M4,0V5M0,1H5M0,2H5M0,3H5M0,4H5" stroke="#F3C6C6" stroke-width=".09"/><path d="M0,0H5M0,0V5" stroke="#E39A9A" stroke-width=".24"/></pattern>
      <clipPath id="${id}-c"><rect x="0" y="0" width="${fermo ? W : 0}" height="${H}">${anima}</rect></clipPath></defs>
      <rect width="${W}" height="${H}" fill="#FFF5F3"/><rect width="${W}" height="${H}" fill="url(#${id}-g)"/>
      <g class="ec-etichette">${etichette.join('')}</g>
      <path d="${calibra.join('')}" class="ec-cal"/>
      <g clip-path="url(#${id}-c)"><path d="${righe.join('')}" class="ec-tratto"/></g>
      <text class="ec-scala" x="${W - 2}" y="${H - 2}" text-anchor="end">25 mm/s · 10 mm/mV</text>
    </svg>`;
  }

  /* ---------- il gioco ---------- */
  function monta(el) {
    el.innerHTML = '<div class="ec"></div>';
    const radice = el.firstChild, $ = q => radice.querySelector(q);
    let st = null, timer = 0, avanti = 0;
    const ferma = () => { cancelAnimationFrame(timer); clearTimeout(avanti); timer = 0; };
    const livello = () => (st.giuste < 6 ? 1 : st.giuste < 15 ? 2 : 3);
    const tempoMax = d => (livello() === 1 ? 20 : livello() === 2 ? 17 : 14) + (d.vista === '12' ? 4 : 0);

    function inizio() {
      ferma(); st = null;
      const s = leggi();
      radice.innerHTML = `<div class="ec-inizio gi-pannello">
        <div class="ec-inizio-testa"><div><h2>Leggi l'ECG, prima che arrivi il prossimo</h2>
          <p>Gli ECG arrivano uno dopo l'altro, generati al momento: non ne vedrai mai due uguali. Per ognuno scegli fra tre risposte; il tempo si accorcia salendo di livello. Al terzo errore la partita finisce.</p></div>
          <div class="ec-anteprima" aria-hidden="true">${disegna((() => { const r = G.casuale(11), sp = nuovo(r, { vista: 'striscia' }); return sinusale(sp, r, 74, .16); })(), { fermo: true })}</div></div>
        <div class="gi-azioni"><button type="button" class="btn-grad" data-fa="via">Comincia</button></div>
        <p class="ec-nota">${s.record ? `Il tuo record: ${s.record} punti, ${+s.migliore || 0} ECG giusti in una partita. ` : ''}Ogni partita costa una vita.</p>
      </div>`;
    }
    function via() {
      if (!G.vita('ecg')) { G.senzaVite(radice, inizio); return; }
      st = { punti: 0, giuste: 0, serie: 0, meglio: 0, errori: 0, visti: 0, sbagliati: [], ultimo: '', recordPrima: leggi().record };
      cambia((s, di) => { di.partite = (+di.partite || 0) + 1; });
      radice.innerHTML = `<div class="ec-gioco">
        <div class="ec-hud"><span class="ec-cifra"><small>Punti</small><b class="ec-punti">0</b></span><span class="ec-cifra"><small>Di fila</small><b class="ec-serie">0</b></span><span class="ec-cifra"><small>Livello</small><b class="ec-liv">1</b></span>
          <span class="ec-errori" role="img" aria-label="Errori: 0 su ${ERRORI}">${'<i></i>'.repeat(ERRORI)}</span></div>
        <div class="ec-tempo" aria-hidden="true"><i></i></div>
        <div class="ec-foglio"></div>
        <p class="ec-domanda">Che cosa mostra questo ECG?</p>
        <div class="ec-scelte"></div>
        <div class="ec-esito" aria-live="polite"></div>
      </div>`;
      prossimo();
    }
    // la prossima diagnosi: si sale di livello con le risposte giuste; ogni tanto un ECG normale
    function pesca() {
      const l = livello(), pool = DIAGNOSI.filter(d => d.livello <= l && d.id !== st.ultimo);
      if (Math.random() < .14 && st.ultimo !== 'normale') return DIAG.normale;
      const nuove = pool.filter(d => d.livello === l), lista = Math.random() < .6 && nuove.length ? nuove : pool;
      return lista[Math.floor(Math.random() * lista.length)];
    }
    function prossimo() {
      ferma();
      const d = pesca(); st.ultimo = d.id; st.visti++;
      const rnd = G.casuale(G.semeNuovo()), sp = d.crea(nuovo(rnd, { vista: d.vista }), rnd);
      const altre = G.mescola(d.confonde.filter(x => DIAG[x])).slice(0, 2), scelte = G.mescola([d.id].concat(altre));
      while (scelte.length < 3) { const x = DIAGNOSI[Math.floor(Math.random() * DIAGNOSI.length)].id; if (scelte.indexOf(x) < 0) scelte.push(x); }
      st.d = d; st.scelte = scelte; st.risposto = false;
      const foglio = $('.ec-foglio'), stretto = foglio.clientWidth < 600;
      foglio.innerHTML = disegna(sp, { stretto });
      foglio.classList.toggle('largo', d.vista === '12' && !stretto); foglio.classList.toggle('stretto', stretto);
      $('.ec-scelte').innerHTML = scelte.map((x, i) => `<button type="button" data-s="${x}"><span class="ec-n" aria-hidden="true">${i + 1}</span><span>${esc(DIAG[x].nome)}</span></button>`).join('');
      $('.ec-esito').innerHTML = '';
      $('.ec-liv').textContent = livello();
      // il tempo parte quando la stampa e' finita
      const max = tempoMax(d) + (stretto && d.vista === '12' ? 2 : 0), barra = $('.ec-tempo i'), parte = performance.now() + (ridotto() ? 0 : 1300);
      st.max = max; st.parte = parte;
      const giro = t => {
        if (!st || st.risposto) return;
        const resta = Math.max(0, max - Math.max(0, t - parte) / 1000);
        if (barra) { barra.style.transform = `scaleX(${(resta / max).toFixed(4)})`; barra.parentNode.classList.toggle('poco', resta < 5); }
        if (resta <= 0) return rispondi(null);
        timer = requestAnimationFrame(giro);
      };
      timer = requestAnimationFrame(giro);
      const b = $('.ec-scelte button'); if (b) { try { b.focus({ preventScroll: true }); } catch (e) {} }
    }
    function rispondi(id) {
      if (!st || st.risposto) return;
      st.risposto = true; ferma();
      const d = st.d, giusta = id === d.id, resta = Math.max(0, st.max - Math.max(0, performance.now() - st.parte) / 1000);
      radice.querySelectorAll('.ec-scelte button').forEach(b => { b.disabled = true; const x = b.getAttribute('data-s'); if (x === d.id) b.classList.add('giusta'); else if (x === id) b.classList.add('sbagliata'); });
      if (giusta) { st.giuste++; st.serie++; st.meglio = Math.max(st.meglio, st.serie); st.punti += 10 + Math.ceil(resta) + Math.min(10, st.serie - 1) * 2; }
      else { st.errori++; st.serie = 0; st.sbagliati.push(d.id); }
      $('.ec-punti').textContent = st.punti; $('.ec-serie').textContent = st.serie;
      const er = $('.ec-errori'); er.querySelectorAll('i').forEach((x, i) => x.classList.toggle('preso', i < st.errori)); er.setAttribute('aria-label', `Errori: ${st.errori} su ${ERRORI}`);
      cambia((s, di) => { s.letti = (+s.letti || 0) + 1; if (giusta) { s.giusti = (+s.giusti || 0) + 1; di.giusti = (+di.giusti || 0) + 1; di.serie = Math.max(+di.serie || 0, st.serie); } else { s.sbagli = s.sbagli && typeof s.sbagli === 'object' ? s.sbagli : {}; s.sbagli[d.id] = (+s.sbagli[d.id] || 0) + 1; } });
      if (giusta && st.serie % 5 === 0) G.alProfilo();
      const fine = st.errori >= ERRORI;
      $('.ec-esito').innerHTML = `<p class="ec-voto ${giusta ? 'ok' : 'ko'}">${giusta ? 'Giusto: ' + esc(d.nome) + '.' : id ? 'Era ' + esc(d.nome) + '.' : 'Tempo scaduto: era ' + esc(d.nome) + '.'}</p>
        <p class="ec-perche">${esc(d.spiega)}</p>
        <div class="ec-avanti"><button type="button" class="btn-grad piccolo" data-fa="${fine ? 'fine' : 'prossimo'}">${fine ? 'Vedi com\'è andata' : 'Prossimo ECG'}</button>${giusta && !fine ? '<small>arriva da solo fra poco</small>' : ''}</div>`;
      if (giusta && !fine) avanti = setTimeout(() => { if (st && st.risposto) prossimo(); }, 2600);
      const a = $('.ec-avanti button'); if (a) { try { a.focus({ preventScroll: true }); } catch (e) {} }
    }
    function fine() {
      ferma();
      const nuovoRecord = st.punti > st.recordPrima;
      cambia((s, di) => { if (st.punti > s.record) s.record = st.punti; s.migliore = Math.max(+s.migliore || 0, st.giuste); di.punti = Math.max(+di.punti || 0, st.punti); });
      G.alProfilo();
      const errori = st.sbagliati.filter((x, i, l) => l.indexOf(x) === i).map(x => DIAG[x]);
      radice.innerHTML = `<div class="ec-fine gi-pannello">
        <h2>${nuovoRecord ? 'Nuovo record!' : 'Partita finita'}</h2>
        <p class="ec-totale"><b>${st.punti}</b><span>punti · ${st.giuste} ${st.giuste === 1 ? 'ECG giusto' : 'ECG giusti'} su ${st.visti}, al massimo ${st.meglio} di fila</span></p>
        ${errori.length ? `<h3>Da ripassare</h3><ul class="ec-ripasso">${errori.map(d => `<li><b>${esc(d.nome)}</b><span>${esc(d.spiega)}</span><a href="${esc(new URL('corsi/' + d.corso + '/index.html', G.BASE).href)}">${esc(d.cap)}</a></li>`).join('')}</ul>` : ''}
        <div class="gi-azioni"><button type="button" class="btn-grad" data-fa="via">Un'altra partita</button><button type="button" class="gi-sec" data-fa="inizio">Indietro</button></div>
      </div>`;
      G.scorri(radice, 90);
      if (window.CortexVite) window.CortexVite.fineParita('ecg');
    }
    radice.addEventListener('click', ev => {
      const s = ev.target.closest('[data-s]'); if (s && !s.disabled) { rispondi(s.getAttribute('data-s')); return; }
      const f = ev.target.closest('[data-fa]'); if (!f) return;
      const che = f.getAttribute('data-fa');
      if (che === 'via') via(); else if (che === 'prossimo') prossimo(); else if (che === 'fine') fine(); else if (che === 'inizio') inizio();
    });
    document.addEventListener('keydown', ev => {
      if (!st || !radice.isConnected || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const n = '123'.indexOf(ev.key);
      if (n >= 0 && !st.risposto) { const b = radice.querySelectorAll('.ec-scelte button')[n]; if (b) { ev.preventDefault(); b.click(); } }
    });
    inizio();
    // per le prove automatiche
    el.__ecg = { stato: () => (st ? { punti: st.punti, giuste: st.giuste, errori: st.errori, serie: st.serie, d: st.d && st.d.id, scelte: st.scelte, risposto: st.risposto } : null), rispondi, prossimo, via,
      disegna: (id, seme, stretto) => { const r = G.casuale(seme || 1), x = DIAG[id]; return disegna(x.crea(nuovo(r, { vista: x.vista }), r), { stretto }); }, diagnosi: () => DIAGNOSI.map(x => x.id) };
  }
  document.querySelectorAll('[data-ecg]').forEach(monta);
})();
