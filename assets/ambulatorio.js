/* Cortex · ambulatorio.js
   «Ambulatorio»: un turno da medico di base. Entrano tre pazienti, uno alla volta: raccontano che cosa hanno, rispondono alle domande
   dell'anamnesi, poi si sdraiano sul lettino. Si fa l'esame obiettivo in prima persona: prima quello generale (parametri vitali),
   poi le manovre regione per regione, con un tempo limitato. Alla fine si scrive la ricetta: diagnosi, esami, terapia; il voto e' in trentesimi.
   I pazienti: l'elenco leggero e' in ambulatorio-indice.js, quelli interi in assets/pazienti/<corso>.js (si scaricano quando servono);
   ognuno appartiene a un corso e a un capitolo dei corsi di Cortex.
   Si gioca con i pazienti di tutti i corsi, di un anno o dei corsi scelti. Ogni turno nuovo costa una vita; riprendere un turno e' gratis. */
(function () {
  'use strict';
  const G = window.CortexGiochi, P = window.CortexPixel; if (!G || !P) return;
  const CHIAVE = 'cortex-ambulatorio-v1', TURNO = 3, MINUTI = 15, GENERALE = 2;
  const PUNTI = { eo: 6, dx: 12, es: 7, tx: 5 };
  const ROMANI = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  const nomeAnno = a => (a === 0 ? 'Semestre Filtro' : (ROMANI[a - 1] || a) + ' anno');
  const esc = G.esc;
  const ridotto = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const leggi = () => { const s = G.leggi(CHIAVE, {}); G.diOggi(s); if (!s.voti || typeof s.voti !== 'object') s.voti = {}; return s; };
  const cambia = f => { const s = leggi(); f(s, G.diOggi(s)); G.scrivi(CHIAVE, s); };
  // un testo con il segno davanti: * reperto chiave, + reperto alterato ma non chiave, nessun segno: nella norma
  const segno = t => { const c = String(t || '').charAt(0); return c === '*' ? 'chiave' : c === '+' ? 'alterato' : 'norma'; };
  const pulito = t => String(t || '').replace(/^[*+~0]+/, '');
  // fra le opzioni degli esami le parentesi non si mostrano: spesso anticipano il risultato (il testo intero torna nella correzione)
  const senzaParentesi = t => String(t || '').replace(/\s*\([^)]*\)/g, '').replace(/\s+([;,.:])/g, '$1').trim() || String(t || '');

  /* ---------- le regioni e le manovre dell'esame obiettivo ----------
     Ogni manovra: regione, strumento (per il disegno in prima persona), minuti, nome, reperto normale, punto del corpo dove si fa.
     Il corpo sul lettino e' disegnato di traverso, testa a sinistra: il lato destro del paziente e' in basso, dove sta il medico. */
  const REGIONI = [
    ['testa', 'Testa e viso'], ['collo', 'Collo'], ['torace', 'Torace'], ['addome', 'Addome'], ['schiena', 'Schiena'],
    ['braccia', 'Arti superiori'], ['gambe', 'Arti inferiori'], ['cute', 'Cute'], ['pelvi', 'Pelvi e genitali']
  ];
  const NOME_REGIONE = {}; REGIONI.forEach(r => { NOME_REGIONE[r[0]] = r[1]; });
  const STRUMENTI = { occhio: 'Ispezione', mano: 'Palpazione', dito: 'Percussione', fonendo: 'Auscultazione', luce: 'Luce', martello: 'Martelletto', diapason: 'Diapason', neuro: 'Neurologico', parola: 'Colloquio' };
  const M = (id, r, s, m, t, n, x, y, solo) => ({ id, r, s, m, t, n, x, y, solo: solo || '' });
  const MANOVRE = [
    M('viso', 'testa', 'occhio', 1, 'Ispezione del viso', 'Facies composta, mimica simmetrica, nessuna lesione del volto.', 90, 160),
    M('occhi', 'testa', 'occhio', 1, 'Sclere e congiuntive', 'Sclere bianche, congiuntive rosee e ben irrorate.', 86, 149),
    M('pupille', 'testa', 'luce', 1, 'Pupille e riflesso alla luce', 'Pupille isocoriche, rotonde, normoreagenti alla luce e all\'accomodazione.', 86, 171),
    M('motilita', 'testa', 'neuro', 1, 'Motilità oculare', 'Motilità oculare estrinseca conservata in tutte le direzioni dello sguardo, nessun nistagmo.', 86, 149),
    M('visus', 'testa', 'occhio', 1, 'Acuità visiva e campo visivo', 'Visus conservato in entrambi gli occhi; campo visivo normale all\'esame per confronto.', 86, 160),
    M('fondo', 'testa', 'luce', 2, 'Fondo dell\'occhio', 'Papille a margini netti, rapporto artero-venoso conservato, nessuna emorragia né essudato.', 86, 171),
    M('bulbi', 'testa', 'mano', 1, 'Palpazione dei bulbi oculari', 'Bulbi oculari di consistenza normale, non dolenti alla palpazione.', 86, 149),
    M('otoscopia', 'testa', 'luce', 1, 'Otoscopia', 'Condotti uditivi liberi; membrane timpaniche integre, traslucide, con il triangolo luminoso.', 82, 192),
    M('diapason', 'testa', 'diapason', 1, 'Prove di Weber e Rinne', 'Weber indifferente (centrale), Rinne positivo bilateralmente: udito nella norma alle prove con il diapason.', 66, 160),
    M('faringe', 'testa', 'luce', 1, 'Cavo orale e faringe', 'Mucose rosee e umide, lingua normale, tonsille non ingrandite, nessun essudato.', 107, 160),
    M('facciale', 'testa', 'neuro', 1, 'Nervi cranici e mimica', 'Nervi cranici indenni: mimica simmetrica, chiude bene gli occhi, sensibilità del volto conservata, lingua in asse.', 96, 176),
    M('mentale', 'testa', 'parola', 1, 'Stato mentale', 'Vigile e collaborante, orientamento nel tempo e nello spazio conservato; umore, pensiero e percezione nella norma.', 84, 160),
    M('linguaggio', 'testa', 'parola', 1, 'Linguaggio', 'Eloquio fluente e articolato; comprensione, denominazione e ripetizione conservate.', 108, 160),
    M('tiroide', 'collo', 'mano', 1, 'Palpazione della tiroide', 'Tiroide non ingrandita, di consistenza normale, mobile con la deglutizione, senza noduli.', 127, 160),
    M('linfo-collo', 'collo', 'mano', 1, 'Linfonodi del collo', 'Nessuna linfoadenomegalia laterocervicale, sottomandibolare o sovraclaveare.', 124, 176),
    M('giugulari', 'collo', 'occhio', 1, 'Turgore giugulare', 'Giugulari non turgide con il paziente a 45°; reflusso epato-giugulare negativo.', 124, 174),
    M('carotidi', 'collo', 'fonendo', 1, 'Auscultazione delle carotidi', 'Nessun soffio carotideo.', 126, 174),
    M('meningei', 'collo', 'neuro', 1, 'Rigidità nucale e segni meningei', 'Collo libero, nessuna rigidità nucale; segni di Kernig e Brudzinski negativi.', 112, 160),
    M('torace-isp', 'torace', 'occhio', 1, 'Ispezione del torace', 'Torace normoconformato, espansione simmetrica, respiro regolare senza uso dei muscoli accessori.', 192, 160),
    M('fvt', 'torace', 'mano', 1, 'Fremito vocale tattile', 'Fremito vocale tattile normotrasmesso e simmetrico.', 214, 186),
    M('torace-perc', 'torace', 'dito', 1, 'Percussione del torace', 'Suono chiaro polmonare su tutto l\'ambito, basi mobili con il respiro.', 232, 184),
    M('polmoni', 'torace', 'fonendo', 1, 'Auscultazione dei polmoni', 'Murmure vescicolare normotrasmesso su tutto l\'ambito polmonare, nessun rumore aggiunto.', 236, 188),
    M('itto', 'torace', 'mano', 1, 'Itto della punta', 'Itto della punta nel V spazio intercostale sulla linea emiclaveare, di sede ed estensione normali.', 226, 140),
    M('cuore', 'torace', 'fonendo', 1, 'Auscultazione del cuore', 'Toni cardiaci validi e ritmici, pause libere, nessun soffio.', 210, 146),
    M('mammelle', 'torace', 'mano', 1, 'Palpazione delle mammelle', 'Mammelle simmetriche, nessun nodulo palpabile, nessuna secrezione dal capezzolo.', 196, 138, 'f'),
    M('ascelle', 'torace', 'mano', 1, 'Linfonodi ascellari', 'Nessuna linfoadenomegalia ascellare.', 166, 210),
    M('addome-isp', 'addome', 'occhio', 1, 'Ispezione dell\'addome', 'Addome piano e simmetrico, ombelico normale, nessun circolo collaterale né cicatrice.', 292, 160),
    M('peristalsi', 'addome', 'fonendo', 1, 'Auscultazione dell\'addome', 'Peristalsi presente e normale.', 290, 164),
    M('addome-perc', 'addome', 'dito', 1, 'Percussione dell\'addome', 'Timpanismo diffuso, nessuna area di ottusità anomala; aia epatica nei limiti.', 300, 150),
    M('addome-palp', 'addome', 'mano', 1, 'Palpazione dell\'addome', 'Addome trattabile, non dolente né dolorabile alla palpazione superficiale e profonda; nessuna massa.', 296, 166),
    M('fegato', 'addome', 'mano', 1, 'Palpazione del fegato', 'Fegato non palpabile sotto l\'arcata costale.', 262, 192),
    M('milza', 'addome', 'mano', 1, 'Palpazione della milza', 'Milza non palpabile.', 262, 128),
    M('murphy', 'addome', 'mano', 1, 'Segno di Murphy', 'Segno di Murphy negativo.', 258, 186),
    M('mcburney', 'addome', 'mano', 1, 'McBurney, Blumberg e psoas', 'Punto di McBurney non dolente; Blumberg, Rovsing e segno dello psoas negativi.', 318, 188),
    M('ascite', 'addome', 'dito', 1, 'Ottusità mobile (ascite)', 'Ottusità mobile negativa: nessun segno di versamento ascitico.', 302, 202),
    M('ernie', 'addome', 'mano', 1, 'Orifizi erniari', 'Orifizi erniari inguinali e ombelicale liberi.', 338, 180),
    M('rettale', 'addome', 'mano', 2, 'Esplorazione rettale', { m: 'Sfintere normotonico, ampolla rettale vuota, nessuna massa; prostata di volume normale, a superficie liscia, con il solco mediano conservato.', f: 'Sfintere normotonico, ampolla rettale vuota, nessuna massa palpabile; guanto pulito, senza tracce di sangue.' }, 352, 168, 'adulti'),
    M('vescica', 'addome', 'mano', 1, 'Palpazione sovrapubica', 'Nessun globo vescicale, regione sovrapubica non dolente.', 326, 160),
    M('rachide-isp', 'schiena', 'occhio', 1, 'Ispezione del rachide', 'Rachide in asse, curve fisiologiche conservate, nessun gibbo.', 236, 160),
    M('rachide-palp', 'schiena', 'mano', 1, 'Palpazione e percussione del rachide', 'Apofisi spinose non dolenti alla palpazione e alla percussione; muscolatura paravertebrale non contratta.', 304, 160),
    M('giordano', 'schiena', 'dito', 1, 'Manovra di Giordano', 'Manovra di Giordano negativa bilateralmente.', 300, 210),
    M('mani-isp', 'braccia', 'occhio', 1, 'Ispezione di mani e unghie', 'Mani senza deformità, unghie normali, nessun ippocratismo digitale.', 348, 230),
    M('mani-palp', 'braccia', 'mano', 1, 'Articolazioni di mani e polsi', 'Nessuna tumefazione né dolore alla palpazione delle articolazioni di mani e polsi; squeeze test negativo.', 346, 230),
    M('polso', 'braccia', 'mano', 1, 'Polso radiale', 'Polso radiale ritmico, valido e simmetrico.', 330, 228),
    M('forza-sup', 'braccia', 'neuro', 1, 'Forza e tono degli arti superiori', 'Forza 5/5 e tono normale ai due arti superiori; prova di Mingazzini negativa.', 252, 228),
    M('rot-sup', 'braccia', 'martello', 1, 'Riflessi degli arti superiori', 'Riflessi bicipitale, tricipitale e stiloradiale normoevocabili e simmetrici.', 248, 228),
    M('sens-sup', 'braccia', 'neuro', 1, 'Sensibilità degli arti superiori', 'Sensibilità tattile e dolorifica conservata agli arti superiori.', 296, 230),
    M('tremore', 'braccia', 'occhio', 1, 'Tremore e asterixis', 'Nessun tremore a riposo né posturale; asterixis assente.', 350, 230),
    M('coordinazione', 'braccia', 'neuro', 1, 'Prova indice-naso', 'Prova indice-naso precisa, movimenti alternati rapidi regolari.', 350, 228),
    M('phalen', 'braccia', 'mano', 1, 'Test di Phalen e Tinel', 'Test di Phalen e di Tinel negativi bilateralmente.', 336, 230),
    M('gambe-isp', 'gambe', 'occhio', 1, 'Ispezione degli arti inferiori', 'Arti inferiori simmetrici, cute integra e di colorito normale, nessuna varice.', 482, 170),
    M('edemi', 'gambe', 'mano', 1, 'Ricerca degli edemi', 'Nessun edema declive: segno della fossetta negativo.', 566, 182),
    M('polsi-inf', 'gambe', 'mano', 1, 'Polsi degli arti inferiori', 'Polsi femorali, poplitei, tibiali posteriori e pedidi presenti e simmetrici.', 592, 182),
    M('polpacci', 'gambe', 'mano', 1, 'Palpazione dei polpacci', 'Polpacci morbidi e non dolenti; segno di Homans negativo.', 524, 182),
    M('ginocchio', 'gambe', 'mano', 1, 'Esame del ginocchio', 'Ginocchia senza versamento (ballottamento rotuleo negativo); test meniscali e legamentosi negativi.', 480, 182),
    M('anca', 'gambe', 'mano', 1, 'Mobilità delle anche', 'Anche libere e non dolenti ai movimenti passivi; arti di uguale lunghezza.', 400, 182),
    M('lasegue', 'gambe', 'neuro', 1, 'Manovra di Lasègue', 'Manovra di Lasègue negativa bilateralmente.', 520, 182),
    M('rot-inf', 'gambe', 'martello', 1, 'Riflessi rotuleo e achilleo', 'Riflessi rotulei e achillei normoevocabili e simmetrici.', 480, 182),
    M('babinski', 'gambe', 'neuro', 1, 'Riflesso cutaneo plantare', 'Riflesso cutaneo plantare in flessione bilateralmente.', 604, 182),
    M('forza-inf', 'gambe', 'neuro', 1, 'Forza degli arti inferiori', 'Forza 5/5 agli arti inferiori, Mingazzini negativo; cammina sulle punte e sui talloni.', 450, 182),
    M('sens-inf', 'gambe', 'diapason', 1, 'Sensibilità dei piedi', 'Sensibilità tattile (monofilamento), dolorifica e vibratoria (diapason) conservata ai piedi.', 596, 182),
    M('piedi', 'gambe', 'occhio', 1, 'Ispezione dei piedi', 'Piedi senza deformità né lesioni, cute integra, unghie normali.', 594, 162),
    M('andatura', 'gambe', 'occhio', 1, 'Andatura e Romberg', 'Andatura normale; prova di Romberg negativa.', 482, 160),
    M('cute-isp', 'cute', 'occhio', 1, 'Ispezione della cute', 'Cute normoelastica e normoidratata, colorito normale, nessuna lesione né eruzione.', 240, 160),
    M('dermatoscopia', 'cute', 'luce', 2, 'Dermatoscopia', 'I nevi presenti hanno al dermatoscopio un reticolo regolare e simmetrico: nessun segno sospetto.', 200, 134),
    M('genitali', 'pelvi', 'mano', 1, 'Genitali esterni', { m: 'Genitali esterni nella norma; testicoli in sede, di volume e consistenza normali, non dolenti.', f: 'Genitali esterni nella norma, nessuna lesione né secrezione.' }, 372, 160),
    M('ginecologica', 'pelvi', 'mano', 2, 'Visita ginecologica', 'Utero di volume normale, mobile, non dolente; annessi non palpabili e non dolenti; nessun dolore alla mobilizzazione del collo dell\'utero.', 360, 160, 'f'),
    M('linfo-inguinali', 'pelvi', 'mano', 1, 'Linfonodi inguinali', 'Nessuna linfoadenomegalia inguinale.', 372, 196)
  ];
  const MANOVRA = {}; MANOVRE.forEach(m => { MANOVRA[m.id] = m; });
  // le manovre che si possono fare a questo paziente (alcune solo agli adulti o solo a un sesso)
  const fattibile = (m, p) => !m.solo || (m.solo === 'adulti' ? p.eta >= 16 : m.solo === p.s && (m.solo !== 'f' || m.id !== 'ginecologica' || p.eta >= 14));
  const normale = (m, p) => (typeof m.n === 'string' ? m.n : m.n[p.s] || m.n.m);

  // le domande dell'anamnesi scritte una volta sola: nei pazienti basta la lettera
  const DOMANDE = {
    P: 'Mi racconti meglio: quando è cominciato e come è cambiato?',
    R: 'Ha avuto malattie, ricoveri o interventi in passato?',
    F: 'In famiglia ci sono malattie importanti?',
    S: 'Mi parli delle sue abitudini: lavoro, fumo, alcol, attività fisica.',
    D: 'Prende dei farmaci? Ha allergie?',
    G: 'Com\'è il ciclo mestruale? Ha avuto gravidanze?',
    V: 'Ha fatto viaggi di recente o è stat@ a contatto con persone malate?',
    L: 'Che lavoro fa, o ha fatto?'
  };
  const ETICHETTA = { P: 'Il disturbo', R: 'Malattie passate', F: 'Familiari', S: 'Abitudini', D: 'Farmaci e allergie', G: 'Ciclo e gravidanze', V: 'Viaggi e contatti', L: 'Lavoro' };

  /* ---------- il disegno del paziente: il busto alla scrivania, il corpo sul lettino, le mani di chi visita ----------
     Le figure sono disegnate a tratti su una scena di 640x360 unita'; il palco (23-palco.js) le porta in pixel. Il paziente nasce dai suoi
     dati: sesso, eta', e un aspetto scelto a caso ma sempre uguale per lo stesso paziente (seme dal nome del caso); i segni (ittero, edemi,
     gozzo...) si vedono davvero. */
  const W = 640, H = 360, DY = 20;
  // il palco in pixel: 192x108, cioe' 10/3 di unita' di disegno per ogni pixel
  const PW = 192, PH = 108, UP = W / PW;
  const PELLI = ['#F4D3BC', '#E7B892', '#C78F66', '#9A6545', '#6A412B'];
  const CAPELLI = ['#1E1916', '#3A2A20', '#5E4330', '#A8804F', '#8A3F22'];
  const IRIDI = ['#5B3A26', '#3E2A1E', '#6B7F3A', '#4A6E8F'];
  const VESTITI = ['#3B6EA5', '#7A4E9C', '#2F7D6D', '#B5523B', '#C99A2E', '#4A5468', '#8C3B5A', '#2E5E8C', '#5D7A3A'];
  const hex = c => { c = String(c); if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) || 0); };
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const ha = (p, k) => (p.segni || []).indexOf(k) >= 0;
  const r1 = n => Math.round(n * 10) / 10;

  // l'aspetto: quello che il caso dice, il resto a caso ma ripetibile
  function aspetto(p) {
    const rnd = G.casuale(G.semeDa('paziente ' + p.id)), sc = l => l[Math.floor(rnd() * l.length)], L = p.look || {};
    const bimbo = p.eta < 13, vecchio = p.eta >= 66, maturo = p.eta >= 52;
    const pelle = L.pelle != null ? L.pelle : sc([0, 0, 1, 1, 1, 2, 2, 3, 4]);
    let stile = L.capelli || (p.s === 'm' ? sc(bimbo ? ['corti', 'ricci', 'corti'] : maturo ? ['corti', 'calvo', 'corti', 'rasati'] : ['corti', 'ricci', 'rasati', 'corti'])
      : sc(bimbo ? ['codini', 'lunghi', 'caschetto'] : vecchio ? ['corti', 'raccolti', 'caschetto'] : ['lunghi', 'raccolti', 'caschetto', 'ricci', 'lunghi']));
    let colore = L.colore || (vecchio ? sc(['#C9CDD2', '#A9AEB4', '#DADCDF']) : maturo ? sc(['#6E6A66', '#8D8A86', CAPELLI[1]]) : CAPELLI[pelle >= 3 ? sc([0, 0, 1]) : sc([0, 1, 1, 2, 2, 3, 4])]);
    const barba = L.barba != null ? L.barba : (p.s === 'm' && p.eta >= 18 ? sc(['', '', '', 'barba', 'baffi', 'corta']) : '');
    const occhiali = L.occhiali != null ? L.occhiali : (vecchio ? rnd() < .6 : p.eta > 12 && rnd() < .2);
    return { pelle: PELLI[pelle] || PELLI[1], scura: pelle >= 3, stile, colore, barba, occhiali, iride: L.iride || IRIDI[pelle >= 2 ? sc([0, 1, 1]) : sc([0, 1, 2, 3])],
      vestito: L.vestito || sc(VESTITI), intimo: L.intimo || sc(['#2E3A55', '#3D2E4F', '#1F4A4A', '#4A2B2B']), bimbo, vecchio };
  }
  // la pelle con i segni: ittero, pallore, cianosi
  function tinte(p, a) {
    let pelle = a.pelle;
    if (ha(p, 'ittero')) pelle = mix(pelle, '#E2C33A', a.scura ? .22 : .38);
    if (ha(p, 'pallore')) pelle = mix(pelle, a.scura ? '#A99C93' : '#F3EEE8', a.scura ? .28 : .5);
    if (ha(p, 'rossore') || ha(p, 'esantema')) pelle = mix(pelle, '#E36A5C', .12);
    const ombra = mix(pelle, '#2A1408', .22), luce = mix(pelle, '#FFFFFF', .18), linea = mix(pelle, '#2A1408', .45);
    const labbra = ha(p, 'cianosi') ? '#6F78B0' : mix(pelle, '#A8434C', a.scura ? .35 : .5);
    const sclera = ha(p, 'ittero') ? '#EFD772' : ha(p, 'pallore') ? '#F4F4F1' : '#F6F3EE';
    return { pelle, ombra, luce, linea, labbra, sclera };
  }

  /* ---------- il paziente seduto: busto di fronte ---------- */
  function busto(p, a, espr, atto) {
    atto = atto || {};
    const t = tinte(p, a), cx = 320, bimbo = a.bimbo, f = p.s === 'f';
    const cy = bimbo ? 172 : 150, rx = bimbo ? 41 : ha(p, 'magro') ? 41 : ha(p, 'obeso') ? 51 : 46, ry = bimbo ? 47 : 55;
    const ey = cy + (bimbo ? 6 : 1), ex = bimbo ? 16 : 18, my = cy + (bimbo ? 27 : 31);
    const paresi = ha(p, 'paresi'), centrale = ha(p, 'paresi-c'), out = [];
    // spalle e vestito
    const sp = bimbo ? 'M252,304 C256,274 274,258 300,254 L340,254 C366,258 384,274 388,304Z' : f ? 'M232,304 C236,268 260,248 296,242 L344,242 C380,248 404,268 408,304Z' : 'M222,304 C226,266 252,246 292,240 L348,240 C388,246 414,266 418,304Z';
    const collo0 = cy + ry - 16, collo1 = bimbo ? 258 : 242;
    // capelli dietro (lunghi, caschetto, codini)
    if (a.stile === 'lunghi') out.push(`<path d="M${cx - rx - 9},${cy - 6} C${cx - rx - 14},${cy + 40} ${cx - rx - 10},${cy + ry + 46} ${cx - rx + 2},${cy + ry + 58} L${cx + rx - 2},${cy + ry + 58} C${cx + rx + 10},${cy + ry + 46} ${cx + rx + 14},${cy + 40} ${cx + rx + 9},${cy - 6} Z" fill="${mix(a.colore, '#000', .12)}"/>`);
    if (a.stile === 'caschetto') out.push(`<path d="M${cx - rx - 8},${cy - 8} C${cx - rx - 12},${cy + 20} ${cx - rx - 8},${cy + ry * .62} ${cx - rx + 4},${cy + ry * .7} L${cx + rx - 4},${cy + ry * .7} C${cx + rx + 8},${cy + ry * .62} ${cx + rx + 12},${cy + 20} ${cx + rx + 8},${cy - 8} Z" fill="${mix(a.colore, '#000', .12)}"/>`);
    if (a.stile === 'codini') out.push(`<ellipse cx="${cx - rx - 12}" cy="${cy + 6}" rx="11" ry="20" fill="${a.colore}"/><ellipse cx="${cx + rx + 12}" cy="${cy + 6}" rx="11" ry="20" fill="${a.colore}"/>`);
    // collo e spalle
    out.push(`<path d="M${cx - 15},${collo0} C${cx - 15},${collo0 + 18} ${cx - 17},${collo1 - 4} ${cx - 21},${collo1 + 8} L${cx + 21},${collo1 + 8} C${cx + 17},${collo1 - 4} ${cx + 15},${collo0 + 18} ${cx + 15},${collo0}Z" fill="${t.pelle}"/><ellipse cx="${cx}" cy="${collo0 + 6}" rx="16" ry="9" fill="${t.ombra}" opacity=".75"/>`);
    if (ha(p, 'gozzo')) out.push(`<ellipse cx="${cx}" cy="${collo0 + 30}" rx="25" ry="13" fill="${t.pelle}"/><path d="M${cx - 20},${collo0 + 36} Q${cx},${collo0 + 46} ${cx + 20},${collo0 + 36}" fill="none" stroke="${t.ombra}" stroke-width="2"/>`);
    if (ha(p, 'linfonodo')) out.push(`<ellipse cx="${cx - 21}" cy="${collo0 + 30}" rx="9" ry="11" fill="${t.pelle}" stroke="${t.ombra}" stroke-width="1.5"/><path d="M${cx - 26},${collo0 + 26} q3,-4 8,-3" stroke="${t.luce}" stroke-width="2" fill="none" stroke-linecap="round"/>`);
    out.push(`<path d="${sp}" fill="${a.vestito}"/>`);
    out.push(bimbo ? `<path d="M${cx - 20},${collo1 - 2} Q${cx},${collo1 + 12} ${cx + 20},${collo1 - 2}" fill="none" stroke="${mix(a.vestito, '#000', .3)}" stroke-width="5" stroke-linecap="round"/>`
      : f ? `<path d="M${cx - 22},${collo1 - 6} Q${cx},${collo1 + 20} ${cx + 22},${collo1 - 6}" fill="${t.pelle}" stroke="${mix(a.vestito, '#000', .25)}" stroke-width="3"/>`
        : `<path d="M${cx - 24},${collo1 - 8} L${cx},${collo1 + 18} L${cx + 24},${collo1 - 8}" fill="${t.ombra}" stroke="${mix(a.vestito, '#FFF', .45)}" stroke-width="4" stroke-linejoin="round"/>`);
    // orecchie e testa
    [-1, 1].forEach(s => out.push(`<ellipse cx="${cx + s * (rx + 1)}" cy="${cy + 5}" rx="7.5" ry="12" fill="${t.ombra}"/><path d="M${cx + s * (rx + 2)},${cy - 1} q${s * 3},5 0,11" fill="none" stroke="${t.linea}" stroke-width="1.4" opacity=".5"/>`));
    const T = `M${cx - rx},${cy - 6} C${cx - rx},${cy - ry * .95} ${cx - rx * .55},${cy - ry} ${cx},${cy - ry} C${cx + rx * .55},${cy - ry} ${cx + rx},${cy - ry * .95} ${cx + rx},${cy - 6} C${cx + rx},${cy + ry * .52} ${cx + rx * .52},${cy + ry} ${cx},${cy + ry} C${cx - rx * .52},${cy + ry} ${cx - rx},${cy + ry * .52} ${cx - rx},${cy - 6}Z`;
    out.push(`<path d="${T}" fill="${t.pelle}"/>`);
    out.push(`<path d="M${cx - rx + 6},${cy + 14} C${cx - rx + 10},${cy + ry * .6} ${cx - 20},${cy + ry - 4} ${cx},${cy + ry - 2}" fill="none" stroke="${t.ombra}" stroke-width="7" opacity=".28" stroke-linecap="round"/>`);
    if (ha(p, 'obeso')) out.push(`<path d="M${cx - 22},${cy + ry - 6} Q${cx},${cy + ry + 8} ${cx + 22},${cy + ry - 6}" fill="none" stroke="${t.ombra}" stroke-width="2" opacity=".6"/>`);
    if (ha(p, 'magro')) [-1, 1].forEach(s => out.push(`<path d="M${cx + s * 30},${cy + 8} q${s * 4},14 ${-s * 2},26" fill="none" stroke="${t.ombra}" stroke-width="5" opacity=".35" stroke-linecap="round"/>`));
    // guance
    if (ha(p, 'eritema-malare')) out.push(`<path d="M${cx - 34},${ey + 12} C${cx - 28},${ey + 4} ${cx - 12},${ey + 6} ${cx},${ey + 12} C${cx + 12},${ey + 6} ${cx + 28},${ey + 4} ${cx + 34},${ey + 12} C${cx + 30},${ey + 26} ${cx + 12},${ey + 24} ${cx},${ey + 18} C${cx - 12},${ey + 24} ${cx - 30},${ey + 26} ${cx - 34},${ey + 12}Z" fill="#D9475A" opacity=".42"/>`);
    else if (ha(p, 'rossore') || ha(p, 'esantema') || bimbo) out.push(`<ellipse cx="${cx - 27}" cy="${ey + 17}" rx="10" ry="6.5" fill="#E2565E" opacity="${bimbo && !ha(p, 'rossore') && !ha(p, 'esantema') ? .16 : .38}"/><ellipse cx="${cx + 27}" cy="${ey + 17}" rx="10" ry="6.5" fill="#E2565E" opacity="${bimbo && !ha(p, 'rossore') && !ha(p, 'esantema') ? .16 : .38}"/>`);
    if (ha(p, 'esantema')) out.push(`<path d="M${cx - 9},${my - 4} Q${cx},${my + 12} ${cx + 9},${my - 4}" fill="none" stroke="${mix(t.pelle, '#FFF', .45)}" stroke-width="9" opacity=".7" stroke-linecap="round"/>`);
    // rughe
    if (a.vecchio) out.push(`<g fill="none" stroke="${t.linea}" stroke-width="1.3" opacity=".38" stroke-linecap="round"><path d="M${cx - 22},${cy - ry * .55} q22,-5 44,0"/><path d="M${cx - 18},${cy - ry * .44} q18,-4 36,0"/><path d="M${cx - 12},${ey + 22} q-6,10 -4,18"/><path d="M${cx + 12},${ey + 22} q6,10 4,18"/><path d="M${cx - ex - 13},${ey - 1} l-5,-3 M${cx - ex - 13},${ey + 3} l-5,2 M${cx + ex + 13},${ey - 1} l5,-3 M${cx + ex + 13},${ey + 3} l5,2"/></g>`);
    // occhi
    [-1, 1].forEach(s => {
      const x = cx + s * ex, sx = s < 0 ? 'd' : 's';            // d: occhio destro del paziente (a sinistra per chi guarda)
      const eso = ha(p, 'esoftalmo'), aperto = paresi && s > 0, rosso = ha(p, 'occhio-rosso') && s < 0, ptosi = ha(p, 'ptosi') && s > 0;
      const rxo = bimbo ? 8.5 : 8, ryo = (eso ? 7.2 : bimbo ? 6.2 : 5.4) + (aperto ? 1.2 : 0);
      const sclera = rosso ? '#F1B1AA' : t.sclera;
      if (atto.chiusi && !aperto) {
        out.push(`<ellipse cx="${x}" cy="${ey}" rx="${rxo}" ry="${ryo}" fill="${t.pelle}"/><path d="M${x - rxo - 1},${ey} Q${x},${ey + ryo * .8} ${x + rxo + 1},${ey}" fill="none" stroke="${t.linea}" stroke-width="${f ? 2.2 : 1.8}" stroke-linecap="round"/>`);
        const by0 = ey - 13 + 1.5;
        out.push(`<path d="M${x - s * 10},${by0 + 1} Q${x},${by0 - 3} ${x + s * 11},${by0 + 1}" fill="none" stroke="${mix(a.colore === '#DADCDF' ? '#A9AEB4' : a.colore, '#000', .15)}" stroke-width="${p.s === 'm' && !bimbo ? 3.4 : 2.5}" stroke-linecap="round"/>`);
        return;
      }
      out.push(`<ellipse cx="${x}" cy="${ey}" rx="${rxo}" ry="${ryo}" fill="${sclera}"/>`);
      if (rosso) out.push(`<path d="M${x - 7},${ey - 1} l3,1 M${x + 7},${ey + 1} l-3,0 M${x - 6},${ey + 3} l3,-1" stroke="#C8434A" stroke-width=".9"/>`);
      out.push(`<circle cx="${x}" cy="${ey + (eso ? .6 : 0)}" r="${bimbo ? 4.8 : 4.3}" fill="${a.iride}"/><circle cx="${x}" cy="${ey + (eso ? .6 : 0)}" r="${rosso ? 3 : 1.9}" fill="#101012"/><circle cx="${x + 1.4}" cy="${ey - 1.3}" r="1.1" fill="#fff" opacity=".9"/>`);
      if (rosso) out.push(`<circle cx="${x}" cy="${ey}" r="4.6" fill="#DCE6EA" opacity=".38"/>`);
      if (ptosi) out.push(`<path d="M${x - rxo - 1},${ey - 1} Q${x},${ey - ryo - 3} ${x + rxo + 1},${ey - 1} Q${x},${ey + 1.5} ${x - rxo - 1},${ey - 1}Z" fill="${t.pelle}"/>`);
      out.push(`<path d="M${x - rxo - 1},${ey + (ptosi ? -1 : 0)} Q${x},${ey - ryo - (ptosi ? 0 : 2.6)} ${x + rxo + 1},${ey + (ptosi ? -1 : 0)}" fill="none" stroke="${t.linea}" stroke-width="${f ? 2.2 : 1.8}" stroke-linecap="round"/>`);
      if (f) out.push(`<path d="M${x + s * rxo},${ey - 1} l${s * 3},-2.4" stroke="${t.linea}" stroke-width="1.6" stroke-linecap="round"/>`);
      if (ha(p, 'edema-palpebre')) out.push(`<path d="M${x - rxo},${ey + ryo} Q${x},${ey + ryo + 8} ${x + rxo},${ey + ryo}" fill="${t.luce}" stroke="${t.ombra}" stroke-width="1.2"/>`);
      else if (a.vecchio || ha(p, 'magro')) out.push(`<path d="M${x - rxo + 1},${ey + ryo + 2} Q${x},${ey + ryo + 5} ${x + rxo - 1},${ey + ryo + 2}" fill="none" stroke="${t.linea}" stroke-width="1" opacity=".4"/>`);
      // sopracciglia
      const by = ey - (bimbo ? 13 : 13) + (paresi && s > 0 ? 2.5 : 0), dentro = espr === 'dolore' || espr === 'ansia' || espr === 'triste' ? -4 : 0, fuori = espr === 'sorriso' ? -1 : 0;
      out.push(`<path d="M${x - s * 10},${by + 1 + dentro} Q${x},${by - 3 + dentro * .4} ${x + s * 11},${by + 1 + fuori}" fill="none" stroke="${mix(a.colore === '#DADCDF' ? '#A9AEB4' : a.colore, '#000', .15)}" stroke-width="${p.s === 'm' && !bimbo ? 3.4 : 2.5}" stroke-linecap="round"/>`);
      void sx;
    });
    if (espr === 'dolore') out.push(`<path d="M${cx - 3},${ey - 18} l1,6 M${cx + 3},${ey - 18} l-1,6" stroke="${t.linea}" stroke-width="1.2" opacity=".55"/>`);
    // naso
    out.push(`<path d="M${cx - 1},${ey + 5} Q${cx - 4},${ey + 18} ${cx - 8},${ey + 22} Q${cx},${ey + 27} ${cx + 8},${ey + 22}" fill="none" stroke="${t.linea}" stroke-width="1.9" stroke-linecap="round" opacity=".75"/>`);
    // pieghe naso-labiali (la paresi spiana quella del lato colpito)
    if (!bimbo) [-1, 1].forEach(s => { if (!(paresi && s > 0) && !(centrale && s < 0)) out.push(`<path d="M${cx + s * 12},${ey + 21} q${s * 6},8 ${s * 5},16" fill="none" stroke="${t.linea}" stroke-width="1.2" opacity="${a.vecchio ? .45 : .22}" stroke-linecap="round"/>`); });
    // barba e baffi
    const cb = a.colore === '#DADCDF' ? '#B9BDC2' : a.colore;
    if (a.barba === 'barba') out.push(`<path d="M${cx - rx + 2},${cy + 2} C${cx - rx + 3},${cy + ry + 14} ${cx + rx - 3},${cy + ry + 14} ${cx + rx - 2},${cy + 2} L${cx + rx - 9},${cy + 10} C${cx + 22},${my - 8} ${cx + 18},${my + 12} ${cx},${my + 12} C${cx - 18},${my + 12} ${cx - 22},${my - 8} ${cx - rx + 9},${cy + 10}Z" fill="${cb}"/>`);
    if (a.barba === 'corta') out.push(`<path d="M${cx - rx + 4},${cy + 8} C${cx - rx + 6},${cy + ry + 6} ${cx + rx - 6},${cy + ry + 6} ${cx + rx - 4},${cy + 8} C${cx + 22},${my + 2} ${cx - 22},${my + 2} ${cx - rx + 4},${cy + 8}Z" fill="${cb}" opacity=".45"/>`);
    if (a.barba === 'barba' || a.barba === 'baffi') out.push(`<path d="M${cx - 15},${my - 3} C${cx - 10},${my - 11} ${cx - 3},${my - 9} ${cx},${my - 7} C${cx + 3},${my - 9} ${cx + 10},${my - 11} ${cx + 15},${my - 3} C${cx + 8},${my - 5} ${cx},${my - 4} ${cx - 15},${my - 3}Z" fill="${cb}"/>`);
    // bocca
    const dx = paresi ? 6 : 0, sx = centrale ? 6 : 0, L = t.labbra;
    if (atto.parla) out.push(`<ellipse cx="${cx + (paresi ? -2 : centrale ? 2 : 0)}" cy="${my + 2}" rx="7.5" ry="5" fill="#5A1F28" stroke="${L}" stroke-width="2.2"/>`);
    else if (espr === 'sorriso') out.push(`<path d="M${cx - 14},${my - 2 + sx} Q${cx},${my + 12} ${cx + 14},${my - 2 + dx} Q${cx},${my + 3} ${cx - 14},${my - 2 + sx}Z" fill="#7A2E36"/><path d="M${cx - 14},${my - 2 + sx} Q${cx},${my + 3} ${cx + 14},${my - 2 + dx}" fill="none" stroke="${L}" stroke-width="2.2" stroke-linecap="round"/>`);
    else if (espr === 'dolore') out.push(`<path d="M${cx - 13},${my + 2 + sx} Q${cx - 6},${my - 3} ${cx},${my} Q${cx + 6},${my - 3} ${cx + 13},${my + 2 + dx}" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`);
    else if (espr === 'triste') out.push(`<path d="M${cx - 12},${my + 3 + sx} Q${cx},${my - 4} ${cx + 12},${my + 3 + dx}" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`);
    else if (espr === 'ansia') out.push(`<path d="M${cx - 10},${my + 1 + sx} Q${cx - 5},${my - 2} ${cx},${my + 1} Q${cx + 5},${my + 3} ${cx + 10},${my + dx}" fill="none" stroke="${L}" stroke-width="2.8" stroke-linecap="round"/>`);
    else out.push(`<path d="M${cx - 12},${my + sx} Q${cx},${my + 3} ${cx + 12},${my + dx}" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`);
    // capelli davanti
    out.push(capelli(a, cx, cy, rx, ry));
    if (a.occhiali) out.push(`<g fill="rgba(220,235,255,.12)" stroke="#2A2F3A" stroke-width="2.4"><rect x="${cx - ex - 12}" y="${ey - 9}" width="24" height="17" rx="6"/><rect x="${cx + ex - 12}" y="${ey - 9}" width="24" height="17" rx="6"/></g><path d="M${cx - ex + 12},${ey - 2} Q${cx},${ey - 6} ${cx + ex - 12},${ey - 2} M${cx - ex - 12},${ey - 3} L${cx - rx + 1},${ey - 5} M${cx + ex + 12},${ey - 3} L${cx + rx - 1},${ey - 5}" fill="none" stroke="#2A2F3A" stroke-width="2.2"/>`);
    if (ha(p, 'sudore')) out.push(`<g fill="#BFE3F7" opacity=".9">${[[-26, -ry * .5], [14, -ry * .62], [32, -ry * .3]].map(([x, y]) => `<path d="M${cx + x},${cy + y} q3,6 0,8 q-3,-2 0,-8Z"/>`).join('')}</g>`);
    return out.join('');
  }
  // i capelli davanti: l'arco esterno e' un'ellisse un po' piu' grande della testa, cosi' copre sempre la sommita' del cranio
  function capelli(a, cx, cy, rx, ry) {
    const c = a.colore, sc = mix(c, '#000', .16);
    const attaccatura = `L${cx + rx - 5},${cy - 16} C${cx + rx - 12},${cy - ry * .62} ${cx + 12},${cy - ry * .74} ${cx - 6},${cy - ry * .66} C${cx - 20},${cy - ry * .62} ${cx - rx + 8},${cy - ry * .5} ${cx - rx + 5},${cy - 14}Z`;
    const calotta = (dx, y0, sopra) => `M${cx - rx - dx},${y0} A${rx + dx},${y0 - cy + ry + sopra} 0 0 1 ${cx + rx + dx},${y0}`;
    switch (a.stile) {
      case 'calvo': return `<path d="M${cx - rx - 1},${cy + 2} C${cx - rx - 2},${cy - 18} ${cx - rx + 4},${cy - 26} ${cx - rx + 10},${cy - 30} L${cx - rx + 8},${cy - 6}Z M${cx + rx + 1},${cy + 2} C${cx + rx + 2},${cy - 18} ${cx + rx - 4},${cy - 26} ${cx + rx - 10},${cy - 30} L${cx + rx - 8},${cy - 6}Z" fill="${c}"/>`;
      case 'rasati': return `<path d="${calotta(1, cy - 2, 2)} L${cx + rx - 5},${cy - 14} C${cx + rx - 10},${cy - ry * .66} ${cx - rx + 10},${cy - ry * .66} ${cx - rx + 5},${cy - 14}Z" fill="${c}" opacity=".78"/>`;
      case 'ricci': {
        let s = `<path d="${calotta(4, cy, 6)} L${cx + rx - 4},${cy - 12} C${cx + rx - 12},${cy - ry * .58} ${cx - rx + 12},${cy - ry * .58} ${cx - rx + 4},${cy - 12}Z" fill="${c}"/>`;
        for (let i = 0; i <= 10; i++) { const ang = Math.PI * (1 + i / 10), x = cx + Math.cos(ang) * (rx + 3), y = cy - 8 + Math.sin(ang) * (ry + 4); s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${i % 2 ? 9 : 10.5}" fill="${i % 2 ? c : sc}"/>`; }
        return s;
      }
      case 'raccolti': return `<circle cx="${cx}" cy="${cy - ry - 8}" r="15" fill="${sc}"/><path d="${calotta(2, cy - 2, 3)} ${attaccatura}" fill="${c}"/>`;
      case 'lunghi': return `<path d="${calotta(6, cy + 30, 5)} L${cx + rx - 2},${cy + 10} C${cx + rx - 4},${cy - ry * .4} ${cx + 16},${cy - ry * .78} ${cx - 8},${cy - ry * .7} C${cx - 20},${cy - ry * .5} ${cx - rx + 6},${cy - ry * .2} ${cx - rx + 2},${cy + 10}Z" fill="${c}"/>`;
      case 'caschetto': return `<path d="${calotta(5, cy + 14, 5)} L${cx + rx - 2},${cy + 6} L${cx + rx - 4},${cy - ry * .42} L${cx - rx + 4},${cy - ry * .42} L${cx - rx + 2},${cy + 6}Z" fill="${c}"/>`;
      case 'codini': return `<path d="${calotta(2, cy - 2, 3)} L${cx + rx - 5},${cy - 14} C${cx + rx - 10},${cy - ry * .66} ${cx + 4},${cy - ry * .7} ${cx},${cy - ry * .62} C${cx - 4},${cy - ry * .7} ${cx - rx + 10},${cy - ry * .66} ${cx - rx + 5},${cy - 14}Z" fill="${c}"/>`;
      default: return `<path d="${calotta(2, cy - 2, 4)} ${attaccatura}" fill="${c}"/>`;
    }
  }

  /* ---------- il lettino, visto dall'alto: il paziente e' sdraiato con la testa a sinistra ----------
     Coordinate del corpo: asse del corpo a y=160, il lato destro del paziente in basso. I bambini sono lo stesso disegno, rimpicciolito. */
  function misure(p) {
    const k = p.eta < 6 ? .58 : p.eta < 13 ? .68 : p.eta < 16 ? .9 : 1;
    return { k, tx: k === 1 ? 0 : r1(52 - 26 * k), ty: r1(160 * (1 - k)) };
  }
  // dal corpo alla scena: per le mani e per le etichette sopra il disegno
  function punto(p, x, y) { const m = misure(p); return [r1(m.tx + x * m.k), r1(m.ty + y * m.k + DY)]; }
  function corpo(p, a) {
    const t = tinte(p, a), f = p.s === 'f', out = [];
    const g = ha(p, 'magro') ? .86 : ha(p, 'obeso') ? 1.17 : 1;
    const S = (f ? 51 : 56) * g, C = (f ? 49 : 54) * g, Wt = (f ? 33 : 38) * g * (ha(p, 'obeso') ? 1.1 : 1), Hp = (f ? 48 : 44) * g;
    const yb = 160 - S - 9, yd = 160 + S + 9;                     // asse del braccio sinistro (in alto) e destro (in basso)
    const lungo = a.stile === 'lunghi' || a.stile === 'caschetto' || a.stile === 'codini';
    const bordo = mix(t.pelle, '#1A0C04', .34);
    // capelli sparsi sul cuscino
    if (lungo) out.push(`<path d="M86,${160 - 33} C52,${160 - 52} 24,${160 - 36} 24,160 C24,${160 + 36} 52,${160 + 52} 86,${160 + 33}Z" fill="${mix(a.colore, '#000', .12)}"/>`);
    if (a.stile === 'raccolti') out.push(`<circle cx="50" cy="160" r="13" fill="${mix(a.colore, '#000', .16)}"/>`);
    // braccia (dietro al tronco), con la mano a palmo in giu'
    const braccio = (y, dx) => {
      const tr = ha(p, 'tremore') && dx > 0 ? ' class="am-trema"' : '';
      return `<g><path d="M166,${y} L252,${y + dx * -1} L330,${y}" fill="none" stroke="${bordo}" stroke-width="${21 * g + 2.4}" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M166,${y} L252,${y + dx * -1} L330,${y}" fill="none" stroke="${t.pelle}" stroke-width="${21 * g}" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M206,${y} L252,${y + dx * -1}" stroke="${t.luce}" stroke-width="${6 * g}" stroke-linecap="round" opacity=".45"/>
        <g${tr}><ellipse cx="345" cy="${y}" rx="15.5" ry="11.5" fill="${bordo}"/><ellipse cx="345" cy="${y}" rx="14.2" ry="10.3" fill="${t.pelle}"/>
        <ellipse cx="336" cy="${y + dx * 9}" rx="7.5" ry="4.2" fill="${t.pelle}" stroke="${bordo}" stroke-width="1.2" transform="rotate(${dx * 24} 336 ${y + dx * 9})"/>
        <path d="M352,${y - 7} L358,${y - 7} M353,${y - 2.4} L360,${y - 2.4} M353,${y + 2.4} L360,${y + 2.4} M352,${y + 7} L358,${y + 7}" stroke="${bordo}" stroke-width="1.1" opacity=".55"/>
        ${ha(p, 'cianosi') ? `<path d="M356,${y - 8} L361,${y - 8} L361,${y + 8} L356,${y + 8}Z" fill="#6F78B0" opacity=".55"/>` : ''}</g></g>`;
    };
    out.push(braccio(yb, -1), braccio(yd, 1));
    // gambe
    const gamba = (y, lato) => {
      const gonfia = (ha(p, 'gamba-gonfia') && lato < 0), edema = ha(p, 'edemi') || gonfia, ruotata = ha(p, 'gamba-ruotata') && lato > 0;
      const coscia = 36 * g, stinco = (edema ? 31 : 25) * (gonfia ? 1.12 : 1) * (g > 1 ? 1.08 : g < 1 ? .92 : 1), fine = ruotata ? 564 : 578, yk = y + lato * 1, yf = y + (ruotata ? lato * 5 : 0);
      const pelle = gonfia ? mix(t.pelle, '#D9655B', .2) : t.pelle;
      let s = `<path d="M398,${y} L482,${yk}" stroke="${bordo}" stroke-width="${coscia + 2.4}" stroke-linecap="round"/><path d="M482,${yk} L${fine},${yf}" stroke="${bordo}" stroke-width="${stinco + 2.4}" stroke-linecap="round"/>
        <path d="M398,${y} L482,${yk}" stroke="${t.pelle}" stroke-width="${coscia}" stroke-linecap="round"/><path d="M482,${yk} L${fine},${yf}" stroke="${pelle}" stroke-width="${stinco}" stroke-linecap="round"/>
        <ellipse cx="484" cy="${yk}" rx="10" ry="${9 * g}" fill="${t.luce}" opacity=".5"/><path d="M420,${y - lato * 6} L470,${yk - lato * 6}" stroke="${t.luce}" stroke-width="7" stroke-linecap="round" opacity=".35"/>`;
      if (ruotata) s += `<g transform="rotate(${lato * 62} ${fine + 6} ${yf})"><ellipse cx="${fine + 14}" cy="${yf}" rx="16" ry="11.5" fill="${bordo}"/><ellipse cx="${fine + 14}" cy="${yf}" rx="14.8" ry="10.4" fill="${t.pelle}"/>${[-7, -3, 1, 4.5, 7.5].map((d, i) => `<circle cx="${fine + 28 - i * .8}" cy="${yf + d}" r="${i ? 2.3 : 3.2}" fill="${t.pelle}" stroke="${bordo}" stroke-width="1"/>`).join('')}</g>`;
      else s += `<ellipse cx="591" cy="${y}" rx="16" ry="12" fill="${bordo}"/><ellipse cx="591" cy="${y}" rx="14.8" ry="10.8" fill="${t.pelle}"/>${[-7.5, -3.6, 0, 3.4, 6.8].map((d, i) => { const yy = y - lato * d; return `<circle cx="${604 - Math.abs(i - 0) * .4}" cy="${r1(yy)}" r="${i === 0 ? 3.4 : 2.4}" fill="${t.pelle}" stroke="${bordo}" stroke-width="1"/>`; }).join('')}`;
      return s;
    };
    out.push(gamba(139, -1), gamba(181, 1));
    // tronco
    const tr = `M134,${160 - 13} C136,${160 - S + 10} 146,${160 - S + 2} 166,${160 - S} L248,${160 - C} C270,${160 - C + 2} 290,${160 - Wt - 2} 302,${160 - Wt} C316,${160 - Wt - 2} 330,${160 - Hp} 346,${160 - Hp} L346,${160 + Hp} C330,${160 + Hp} 316,${160 + Wt + 2} 302,${160 + Wt} C290,${160 + Wt + 2} 270,${160 + C - 2} 248,${160 + C} L166,${160 + S} C146,${160 + S - 2} 136,${160 + S - 10} 134,${160 + 13}Z`;
    out.push(`<path d="${tr}" fill="${t.pelle}" stroke="${bordo}" stroke-width="2.4" stroke-linejoin="round"/>`);
    out.push(`<path d="M160,${160 - S + 10} C200,${160 - C + 14} 236,${160 - C + 14} 262,${160 - Wt - 4}" fill="none" stroke="${t.luce}" stroke-width="9" opacity=".3" stroke-linecap="round"/>`);
    if (!f) out.push(`<g fill="none" stroke="${bordo}" stroke-width="1.5" opacity=".35" stroke-linecap="round"><path d="M140,${160 - 10} Q150,${160 - S + 18} 168,${160 - S + 12}"/><path d="M140,${160 + 10} Q150,${160 + S - 18} 168,${160 + S - 12}"/><path d="M216,${160 - C + 12} Q232,${160 - 22} 222,${160 - 4}"/><path d="M216,${160 + C - 12} Q232,${160 + 22} 222,${160 + 4}"/></g>`);
    if (ha(p, 'magro')) out.push(`<g fill="none" stroke="${bordo}" stroke-width="1.4" opacity=".45">${[232, 242, 252].map(x => `<path d="M${x},${160 - C + 8} q6,${C - 20} 0,${C - 12}"/><path d="M${x},${160 + C - 8} q6,${-(C - 20)} 0,${-(C - 12)}"/>`).join('')}</g>`);
    // la pancia: gravidanza, ascite
    if (ha(p, 'gravidanza')) out.push(`<ellipse cx="300" cy="160" rx="50" ry="${Wt + 14}" fill="${t.pelle}" stroke="${bordo}" stroke-width="2.2"/><ellipse cx="292" cy="${160 - 14}" rx="26" ry="16" fill="${t.luce}" opacity=".45"/><path d="M262,160 L344,160" stroke="${bordo}" stroke-width="1.6" opacity=".35"/>`);
    if (ha(p, 'ascite')) out.push(`<ellipse cx="298" cy="160" rx="48" ry="${Wt + 13}" fill="${t.pelle}" stroke="${bordo}" stroke-width="2.2"/><ellipse cx="290" cy="${160 - 16}" rx="24" ry="13" fill="${t.luce}" opacity=".5"/><path d="M268,${160 - Wt + 2} q14,-4 28,0 M272,${160 + Wt - 2} q14,4 28,0" stroke="#7E92C2" stroke-width="1.6" fill="none" opacity=".55"/>`);
    out.push(`<ellipse cx="306" cy="160" rx="${ha(p, 'ascite') || ha(p, 'gravidanza') ? 3.6 : 3}" ry="${ha(p, 'ascite') ? 3.6 : 2.2}" fill="${ha(p, 'ascite') ? t.luce : bordo}" stroke="${bordo}" stroke-width="${ha(p, 'ascite') ? 1.2 : 0}" opacity=".8"/>`);
    // biancheria
    out.push(`<path d="M332,${160 - Hp - 3} L392,${160 - Hp + 2} Q404,${160 - Hp + 2} 404,${160 - Hp + 14} L404,${160 + Hp - 14} Q404,${160 + Hp - 2} 392,${160 + Hp - 2} L332,${160 + Hp + 3}Z" fill="${a.intimo}"/><path d="M338,${160 - Hp - 2} L338,${160 + Hp + 2}" stroke="${mix(a.intimo, '#FFF', .25)}" stroke-width="3"/>`);
    if (f && p.eta >= 11) out.push(`<path d="M178,${160 - C + 3} L232,${160 - C + 5} L232,${160 + C - 5} L178,${160 + C - 3}Z" fill="${a.intimo}"/><path d="M178,${160 - C + 10} L152,${160 - S + 12} M178,${160 + C - 10} L152,${160 + S - 12}" stroke="${a.intimo}" stroke-width="6" stroke-linecap="round"/><path d="M232,${160 - C + 6} L232,${160 + C - 6}" stroke="${mix(a.intimo, '#FFF', .25)}" stroke-width="3"/>`);
    // collo e testa
    out.push(`<rect x="112" y="${160 - 13}" width="26" height="26" fill="${t.ombra}"/>`);
    if (ha(p, 'gozzo')) out.push(`<ellipse cx="128" cy="160" rx="9" ry="15" fill="${t.pelle}" stroke="${bordo}" stroke-width="1.6"/>`);
    if (ha(p, 'linfonodo')) out.push(`<ellipse cx="124" cy="176" rx="7" ry="6" fill="${t.pelle}" stroke="${bordo}" stroke-width="1.6"/>`);
    [-1, 1].forEach(s => out.push(`<ellipse cx="90" cy="${160 + s * 31}" rx="6.5" ry="5" fill="${t.ombra}" stroke="${bordo}" stroke-width="1.2"/>`));
    out.push(`<ellipse cx="86" cy="160" rx="35" ry="29.5" fill="${t.pelle}" stroke="${bordo}" stroke-width="2.2"/>`);
    out.push(`<path d="M108,${160 - 20} Q122,160 108,${160 + 20}" fill="none" stroke="${t.ombra}" stroke-width="6" opacity=".35" stroke-linecap="round"/>`);
    // capelli sopra la fronte
    const cc = a.colore;
    if (a.stile === 'calvo') out.push(`<path d="M82,${160 - 29} C70,${160 - 30} 62,${160 - 26} 58,${160 - 20} L70,${160 - 18}Z M82,${160 + 29} C70,${160 + 30} 62,${160 + 26} 58,${160 + 20} L70,${160 + 18}Z" fill="${cc}"/>`);
    else if (a.stile === 'ricci') out.push(`<path d="M84,${160 - 31} C60,${160 - 33} 48,${160 - 20} 48,160 C48,${160 + 20} 60,${160 + 33} 84,${160 + 31} C70,${160 + 20} 66,${160 + 10} 66,160 C66,${160 - 10} 70,${160 - 20} 84,${160 - 31}Z" fill="${cc}"/>` + [-24, -14, -4, 6, 16, 26].map(d => `<circle cx="${54 + Math.abs(d) * .35}" cy="${160 + d}" r="7" fill="${mix(cc, '#000', .14)}"/>`).join(''));
    else out.push(`<path d="M84,${160 - 31} C60,${160 - 33} 48,${160 - 20} 48,160 C48,${160 + 20} 60,${160 + 33} 84,${160 + 31} C${a.stile === 'caschetto' ? 74 : 72},${160 + 20} ${a.stile === 'rasati' ? 64 : 67},${160 + 10} ${a.stile === 'rasati' ? 64 : 67},160 C${a.stile === 'rasati' ? 64 : 67},${160 - 10} 72,${160 - 20} 84,${160 - 31}Z" fill="${cc}" opacity="${a.stile === 'rasati' ? .78 : 1}"/>`);
    // viso: occhi aperti verso il soffitto
    [-1, 1].forEach(s => {
      const y = 160 + s * 12;
      out.push(`<ellipse cx="91" cy="${y}" rx="3.4" ry="5.6" fill="${ha(p, 'occhio-rosso') && s > 0 ? '#F1B1AA' : t.sclera}"/><circle cx="91.6" cy="${y}" r="2.7" fill="${a.iride}"/><circle cx="91.6" cy="${y}" r="1.2" fill="#111"/>`);
      out.push(`<path d="M82,${y - 6} Q79,${y} 82,${y + 6}" fill="none" stroke="${mix(cc === '#DADCDF' ? '#A9AEB4' : cc, '#000', .15)}" stroke-width="2.2" stroke-linecap="round"/>`);
    });
    out.push(`<ellipse cx="100" cy="160" rx="5.5" ry="4.2" fill="${t.ombra}" opacity=".55"/><circle cx="103" cy="158" r=".9" fill="${bordo}"/><circle cx="103" cy="162" r=".9" fill="${bordo}"/>`);
    if (a.barba === 'barba') out.push(`<path d="M102,${160 - 25} C118,${160 - 22} 122,${160 - 9} 122,160 C122,${160 + 9} 118,${160 + 22} 102,${160 + 25} C110,${160 + 10} 113,${160 + 5} 113,160 C113,${160 - 5} 110,${160 - 10} 102,${160 - 25}Z" fill="${cc === '#DADCDF' ? '#B9BDC2' : cc}"/>`);
    if (a.barba === 'barba' || a.barba === 'baffi') out.push(`<path d="M106,${160 - 9} Q104,160 106,${160 + 9}" stroke="${cc === '#DADCDF' ? '#B9BDC2' : cc}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`);
    out.push(`<path d="M111,${160 - 7} Q113.5,160 111,${160 + 7}" fill="none" stroke="${t.labbra}" stroke-width="2.6" stroke-linecap="round"/>`);
    out.push(segniCorpo(p, t, { S, C, Wt, Hp, yb, yd }));
    return out.join('');
  }
  // i segni sulla pelle, dove si vedrebbero
  function segniCorpo(p, t, m) {
    const out = [], rnd = G.casuale(G.semeDa('segni ' + p.id));
    if (ha(p, 'spider')) [[190, 160 - 30], [206, 160 + 26], [176, 160 - 12], [222, 160 - 8], [182, 160 + 36]].forEach(([x, y]) => out.push(`<g stroke="#C7354A" stroke-width="1" opacity=".9"><circle cx="${x}" cy="${y}" r="1.7" fill="#C7354A"/>${[0, 60, 120, 180, 240, 300].map(d => { const r = d * Math.PI / 180; return `<path d="M${x},${y} l${r1(Math.cos(r) * 4.5)},${r1(Math.sin(r) * 4.5)}"/>`; }).join('')}</g>`));
    if (ha(p, 'strie')) out.push(`<g fill="none" stroke="#9B4F8C" stroke-width="2.4" opacity=".6" stroke-linecap="round">${[0, 1, 2].map(i => `<path d="M${268 + i * 12},${160 - m.Wt + 4} q6,6 12,4"/><path d="M${268 + i * 12},${160 + m.Wt - 4} q6,-6 12,-4"/>`).join('')}</g>`);
    const placca = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .8}" fill="#E07A74" opacity=".9"/><ellipse cx="${x}" cy="${y}" rx="${r * .7}" ry="${r * .5}" fill="#F1E7E3" opacity=".75"/>`;
    if (ha(p, 'placche')) out.push(placca(252, m.yb, 9) + placca(252, m.yd, 9) + placca(484, 139, 11) + placca(484, 181, 11) + placca(62, 160 - 18, 6));
    if (ha(p, 'eritema-migrante')) out.push(`<circle cx="436" cy="184" r="15" fill="none" stroke="#D9485F" stroke-width="4.5" opacity=".75"/><circle cx="436" cy="184" r="6.5" fill="#E77A86" opacity=".55"/><circle cx="436" cy="184" r="1.6" fill="#5A1A20"/>`);
    if (ha(p, 'zoster')) { let s = ''; for (let i = 0; i < 16; i++) { const y = 160 - m.C + 6 + i * ((m.C - 10) / 15), x = 204 + Math.sin(i * 1.3) * 5 + rnd() * 6; s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(1.6 + rnd())}" fill="#F6E9DA" stroke="#D2505E" stroke-width="1.3"/>`; } out.push(`<path d="M206,${160 - m.C + 4} L214,${160 - 8}" stroke="#E7848C" stroke-width="13" opacity=".35" stroke-linecap="round"/>` + s); }
    if (ha(p, 'nevo')) out.push(`<path d="M193,${160 - 34} C198,${160 - 39} 205,${160 - 36} 204,${160 - 30} C209,${160 - 27} 203,${160 - 21} 197,${160 - 23} C191,${160 - 20} 187,${160 - 26} 190,${160 - 30}Z" fill="#3A2218"/><circle cx="199" cy="${160 - 30}" r="2.6" fill="#141016"/><circle cx="194" cy="${160 - 26}" r="2" fill="#4F5E86" opacity=".8"/><circle cx="201" cy="${160 - 34}" r="1.6" fill="#7A4A30"/>`);
    if (ha(p, 'mani')) [m.yb, m.yd].forEach(y => [-6, -2, 2, 6].forEach(d => out.push(`<circle cx="352" cy="${y + d}" r="2.8" fill="#D96A62" opacity=".7"/>`)));
    if (ha(p, 'alluce')) out.push(`<circle cx="603" cy="${181 - 7.5}" r="6" fill="#D9564E" opacity=".85"/><circle cx="603" cy="${181 - 7.5}" r="9" fill="#E77A6E" opacity=".3"/>`);
    if (ha(p, 'ginocchio')) out.push(`<ellipse cx="482" cy="182" rx="21" ry="22" fill="${mix(t.pelle, '#D9655B', .15)}" stroke="${mix(t.pelle, '#1A0C04', .34)}" stroke-width="2"/><ellipse cx="478" cy="176" rx="9" ry="7" fill="${t.luce}" opacity=".5"/>`);
    if (ha(p, 'petecchie')) { let s = ''; for (let i = 0; i < 60; i++) { const lato = i % 2 ? 139 : 181, x = 470 + rnd() * 105, y = lato + (rnd() - .5) * 18; s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(.7 + rnd() * .7)}" fill="#B3263A"/>`; } out.push(`<g opacity=".85">${s}</g>`); }
    if (ha(p, 'ematomi')) out.push(`<ellipse cx="292" cy="${m.yd}" rx="13" ry="8" fill="#6B3F7A" opacity=".55"/><ellipse cx="296" cy="${m.yd + 1}" rx="7" ry="4" fill="#8E7A3A" opacity=".4"/><ellipse cx="440" cy="136" rx="15" ry="10" fill="#5D3A72" opacity=".5"/><ellipse cx="226" cy="${m.yb}" rx="9" ry="6" fill="#6B3F7A" opacity=".45"/>`);
    if (ha(p, 'esantema')) { let s = ''; for (let i = 0; i < 140; i++) { const x = 150 + rnd() * 190, y = 160 + (rnd() - .5) * 2 * (m.C - 6); s += `<circle cx="${r1(x)}" cy="${r1(y)}" r=".9" fill="#C8323F"/>`; } out.push(`<g opacity=".7">${s}</g>`); }
    if (ha(p, 'sudore')) out.push(`<g fill="#BFE3F7" opacity=".85">${[[66, 146], [70, 172], [190, 150], [214, 176], [240, 140]].map(([x, y]) => `<path d="M${x},${y} q4,2 6,0 q-2,-3 -6,0Z"/>`).join('')}</g>`);
    return out.join('');
  }
  /* ---------- la camera: quante volte ingrandire ogni regione (numeri interi, cosi' i pixel restano pixel) ---------- */
  const CAMERA = { testa: [100, 160, 3], collo: [126, 160, 3], torace: [200, 160, 2], addome: [296, 160, 2], pelvi: [368, 160, 2],
    braccia: [262, 182, 2], gambe: [500, 160, 2], schiena: [236, 160, 1], cute: [320, 160, 1] };
  // { z: ingrandimento, x, y: l'angolo in alto a sinistra di cio' che si vede, in unita' della scena }
  function inquadra(p, r) {
    const c = CAMERA[r], m = misure(p);
    if (!c || c[2] <= 1) return { z: 1, x: 0, y: 0 };
    const z = Math.min(4, c[2] + (m.k < .75 ? 1 : 0)), [px, py] = punto(p, c[0], c[1]), vw = W / z, vh = H / z, passo = UP / z;
    const fermo = (v, max) => Math.round(Math.min(max, Math.max(0, v)) / passo) * passo;
    return { z, x: fermo(px - vw / 2, W - vw), y: fermo(py - vh / 2, H - vh) };
  }
  // le zone che si toccano per scegliere la regione (coordinate del corpo): ['e', cx, cy, rx, ry] oppure ['r', x, y, w, h, raggio]
  const ZONE = [
    ['testa', [['e', 84, 160, 42, 38]]], ['collo', [['r', 112, 140, 28, 40, 8]]], ['torace', [['r', 140, 102, 112, 116, 28]]], ['addome', [['r', 252, 112, 80, 96, 24]]],
    ['pelvi', [['r', 332, 112, 70, 96, 18]]], ['braccia', [['r', 160, 78, 206, 28, 14], ['r', 160, 214, 206, 28, 14]]], ['gambe', [['r', 404, 114, 210, 92, 24]]]
  ];
  const nellaForma = (f, x, y) => (f[0] === 'e' ? Math.pow((x - f[1]) / f[3], 2) + Math.pow((y - f[2]) / f[4], 2) <= 1 : x >= f[1] && x <= f[1] + f[3] && y >= f[2] && y <= f[2] + f[4]);
  // quale zona c'e' in un punto del corpo (le ultime stanno sopra)
  function zonaIn(x, y) { for (let i = ZONE.length - 1; i >= 0; i--) if (ZONE[i][1].some(f => nellaForma(f, x, y))) return ZONE[i][0]; return ''; }
  // bracciale della pressione e saturimetro, dopo l'esame generale
  function strumentiFissi(p) {
    const y = 160 + (p.s === 'f' ? 51 : 56) * (ha(p, 'magro') ? .86 : ha(p, 'obeso') ? 1.17 : 1) + 9;
    return `<rect x="198" y="${y - 14}" width="30" height="28" rx="6" fill="#39424F" stroke="#222831" stroke-width="1.5"/><path d="M204,${y - 14} L204,${y + 14} M222,${y - 14} L222,${y + 14}" stroke="#5B6575" stroke-width="2"/>
      <path d="M213,${y + 14} C214,${y + 40} 236,${y + 52} 262,${y + 60}" fill="none" stroke="#222831" stroke-width="3"/>
      <rect x="350" y="${y - 7}" width="16" height="14" rx="4" fill="#2B3140"/>`;
  }
  // dove sta la lucina del saturimetro (coordinate del corpo)
  const ledDi = p => [358, 160 + (p.s === 'f' ? 51 : 56) * (ha(p, 'magro') ? .86 : ha(p, 'obeso') ? 1.17 : 1) + 9];

  /* ---------- le mani di chi visita: entrano dal basso, dove sta il medico ----------
     Ogni strumento e' fatto di pezzi disegnati con il punto di contatto in (0,0); il braccio scende fuori dalla scena.
     Ogni pezzo ha un nome che dice come si muove: '' fermo, 'premi', 'batti', 'colpo', 'vibra', 'lente'. */
  const GUANTO = '#79B4E6', GUANTO2 = '#5E97CB', MANICA = '#EEF2F7', MANICA2 = '#C9D2DD';
  const manica = (x, y, w) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="300" rx="9" fill="${MANICA}"/><rect x="${x - w / 2}" y="${y}" width="${w}" height="7" rx="3" fill="${MANICA2}"/>`;
  // pezzi di guanto: un dito (capsula da un punto a un altro), il dorso o il pugno, il polsino, le dita piegate del pugno
  const dito = (x1, y1, x2, y2, w) => { const L = Math.hypot(x2 - x1, y2 - y1), g = Math.atan2(x1 - x2, y2 - y1) * 180 / Math.PI;
    return `<rect x="${-w / 2}" y="${-w / 2}" width="${w}" height="${(L + w).toFixed(1)}" rx="${w / 2}" fill="${GUANTO}" stroke="${GUANTO2}" stroke-width="1" transform="translate(${x1} ${y1}) rotate(${g.toFixed(1)})"/>`; };
  const dorso = (x, y, w, h, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${GUANTO}" stroke="${GUANTO2}" stroke-width="1"/>`;
  const polsino = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="8" rx="3" fill="${GUANTO2}"/>`;
  const piegate = (x, y, w, n) => `<path d="${Array.from({ length: n }, (_, i) => `M${x},${y + i * 7} h${w}`).join(' ')}" fill="none" stroke="${GUANTO2}" stroke-width="1"/>`;
  // la mano che indica: il polpastrello dell'indice in (tx, ty); il dito sta sul lato del pugno (mai al centro), il pollice fuori a sinistra
  const indica = (tx, ty) => `${dorso(tx - 7, ty + 18, 27, 27, 9)}${dito(tx, ty + 26, tx, ty + 4, 8)}${dito(tx - 5, ty + 41, tx - 9, ty + 26, 7)}${piegate(tx + 7, ty + 25, 10, 3)}${polsino(tx - 6, ty + 42, 25)}`;
  // il pugno che stringe un manico (centro in cx, cy, ruotato di g gradi): dita piegate, pollice lungo il manico, polsino
  const stringe = (cx, cy, g) => `<g transform="rotate(${g} ${cx} ${cy})">${dorso(cx - 13, cy - 12, 26, 26, 9)}${piegate(cx - 3, cy - 6, 13, 3)}${dito(cx - 9, cy + 6, cx - 8, cy - 14, 7)}${polsino(cx - 12, cy + 11, 24)}</g>`;
  const ARNESI = {
    // palpazione: la mano aperta vista dal dorso, le dita in su, il pollice attaccato al palmo
    mano: [['', manica(0, 46, 34)], ['premi', `${dito(-14, 34, -26, 15, 9)}${dito(-12, 22, -12.5, 2, 8)}${dito(-4, 22, -4, -3, 8)}${dito(4, 22, 4.5, -1, 8)}${dito(12, 22, 13, 5, 7)}${dorso(-17, 12, 34, 33, 10)}${polsino(-16, 41, 32)}`]],
    // percussione: la sinistra appoggiata con il medio steso sotto il punto, la destra che batte con il medio
    dito: [['', `${manica(-41, 19, 24)}${dito(-28, -14, -14, -19, 6)}${dito(-28, -7, -6, -10, 7)}${dito(-28, 8, -6, 12, 7)}${dito(-30, 0, 14, 0, 8)}${dito(-28, 14, -17, 24, 7)}${dorso(-50, -15, 26, 31, 9)}${polsino(-52, 13, 22)}`],
      ['batti', `${manica(8, 52, 28)}${indica(1, 4)}`]],
    // auscultazione: indice e medio sopra la membrana, il pollice di lato
    fonendo: [['', `<path d="M10,12 C40,40 4,90 30,320" fill="none" stroke="#232733" stroke-width="4.5"/><circle r="11" fill="#C7D0DA" stroke="#7D8896" stroke-width="2.4"/><circle r="6.5" fill="#E5EAF0"/><rect x="5" y="5" width="9" height="9" rx="2" fill="#9AA6B4" transform="rotate(45 9 9)"/>
      ${manica(24, 47, 28)}${dito(9, 36, -1, 22, 7)}${dorso(9, 17, 27, 29, 9)}${dito(13, 22, 3, 5, 7)}${dito(21, 20, 11, 2, 7)}${piegate(22, 30, 10, 2)}${polsino(11, 42, 26)}`]],
    // la pila stretta nel pugno, la luce davanti
    luce: [['', `<rect x="8" y="20" width="9" height="48" rx="4" fill="#D7DDE5" stroke="#8C98A6" stroke-width="1.2" transform="rotate(-24 12 22)"/>${manica(32, 70, 28)}${stringe(28, 56, -24)}`]],
    martello: [['colpo', `<path d="M6,10 L34,128" stroke="#B8C1CC" stroke-width="5" stroke-linecap="round"/><path d="M-9,2 L14,-6 L12,16Z" fill="#E2574C" stroke="#A63A31" stroke-width="1.2" stroke-linejoin="round"/>${manica(38, 140, 28)}${stringe(34, 126, -14)}`]],
    diapason: [['', `${manica(2, 84, 28)}`], ['vibra', `<path d="M-5,-2 L-5,26 Q-5,34 0,34 Q5,34 5,26 L5,-2" fill="none" stroke="#C9D2DC" stroke-width="3.4"/><path d="M0,34 L0,62" stroke="#C9D2DC" stroke-width="4"/>`], ['', stringe(1, 70, 0)]],
    // esame neurologico: l'indice teso, le altre dita piegate nel pugno
    neuro: [['', manica(6, 46, 28)], ['premi', indica(0, -2)]],
    occhio: [['lente', `<circle r="22" fill="rgba(220,240,255,.16)" stroke="#DDE3EA" stroke-width="4"/><path d="M-10,-12 a16,16 0 0 1 14,-4" stroke="#FFFFFF" stroke-width="2.4" fill="none" opacity=".7"/><path d="M16,16 L40,58" stroke="#2B3346" stroke-width="7" stroke-linecap="round"/>`]],
    parola: []
  };

  /* ---------- i suoni dei minigiochi: percussione, cuore, respiro, intestino ----------
     Tutto sintetizzato con Web Audio, niente file. Il contesto audio nasce al primo tocco di un minigioco (i browser lo vogliono).
     Ogni «ascolta» restituisce una funzione che lo spegne. Si possono spegnere tutti (preferenza salvata nel browser). */
  const Suoni = (function () {
    const K = 'cortex-ambulatorio-suono';
    let ctx = null, bianco = null, muto = false;
    try { muto = localStorage.getItem(K) === 'no'; } catch (e) {}
    function ac() {
      if (muto) return null;
      if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ctx = new C(); } catch (e) { return null; } }
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      return ctx;
    }
    function rumore(a) {
      if (!bianco) { bianco = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = bianco.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const s = a.createBufferSource(); s.buffer = bianco; s.loop = true; return s;
    }
    function uscita(a, vol) { const g = a.createGain(); g.gain.value = vol; g.connect(a.destination); return g; }
    // un colpo sordo: un'onda che scende di tono e si spegne
    function tonfo(a, out, t, f, dur, vol) {
      const o = a.createOscillator(), g = a.createGain();
      o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + dur * .5);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05);
    }
    // un soffio di rumore filtrato (respiro, soffi, crepitii)
    function fruscio(a, out, t, dur, f, q, vol, forma) {
      const s = rumore(a), b = a.createBiquadFilter(), g = a.createGain();
      b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
      g.gain.setValueAtTime(.0001, t);
      if (forma === 'secco') { g.gain.exponentialRampToValueAtTime(vol, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + dur); }
      else if (forma === 'rombo') { g.gain.linearRampToValueAtTime(vol, t + dur * .45); g.gain.linearRampToValueAtTime(.0001, t + dur); }
      else { g.gain.linearRampToValueAtTime(vol, t + .04); g.gain.setValueAtTime(vol, t + Math.max(.05, dur - .05)); g.gain.linearRampToValueAtTime(.0001, t + dur); }
      s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + dur + .05);
    }
    function nota(a, out, t, dur, f, tipo, vol, f2) {
      const o = a.createOscillator(), g = a.createGain();
      o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * .2); g.gain.linearRampToValueAtTime(vol * .8, t + dur * .7); g.gain.linearRampToValueAtTime(.0001, t + dur);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05);
    }
    // la percussione: il dito che batte e la risonanza sotto (chiaro, iperfonetico, ottuso, timpanico)
    function percussione(tipo) {
      const a = ac(); if (!a) return;
      const out = uscita(a, .9), t = a.currentTime + .01;
      const P = { chiaro: [150, 3, .2, .55], iper: [100, 7, .42, .75], ottuso: [420, 1.1, .05, .38], timpanico: [190, 8, .32, .6] }[tipo] || [150, 3, .2, .55];
      fruscio(a, out, t, .015, 2400, 1, .35, 'secco');
      fruscio(a, out, t, P[2], P[0], P[1], P[3], 'secco');
      tonfo(a, out, t, P[0] * .8, P[2] * 1.2, P[3] * .5);
      setTimeout(() => { try { out.disconnect(); } catch (e) {} }, 1200);
    }
    // il cuore: S1 e S2, eventuale terzo tono, soffio, click di protesi; ritmo regolare o no
    function cuore(o, durata) {
      const a = ac(); if (!a) return () => {};
      const out = uscita(a, .95), fine = a.currentTime + durata;
      let t = a.currentTime + .08;
      while (t < fine) {
        const per = 60 / (o.fc || 72) * (o.irr ? .55 + Math.random() * .9 : 1), s2 = t + Math.min(.33, per * .4), deb = o.deboli ? .45 : 1;
        tonfo(a, out, t, 48, .12, .8 * deb); if (o.click) fruscio(a, out, t, .02, 3200, 3, .35, 'secco');
        tonfo(a, out, s2, 68, .09, .62 * deb);
        if (o.s3) tonfo(a, out, s2 + .15, 34, .1, .45);
        if (o.soffio) fruscio(a, out, t + .06, Math.max(.08, s2 - t - .09), 300, 1.2, .14, o.soffio === 'eiezione' ? 'rombo' : 'piatto');
        t += per;
      }
      return () => spegni(a, out);
    }
    // il respiro: inspirazione ed espirazione, crepitii a fine inspirazione, sibili e ronchi in espirazione
    function respiro(o, durata) {
      const a = ac(); if (!a) return () => {};
      const out = uscita(a, .9), fine = a.currentTime + durata, vol = o.vol == null ? 1 : o.vol;
      let t = a.currentTime + .05;
      while (t < fine) {
        fruscio(a, out, t, 1.5, o.bronchiale ? 900 : 480, .7, .16 * vol, 'rombo');
        fruscio(a, out, t + 1.6, o.bronchiale ? 1.3 : .7, o.bronchiale ? 850 : 420, .6, (o.bronchiale ? .15 : .07) * vol, 'rombo');
        if (o.crepitii) for (let i = 0; i < 12; i++) fruscio(a, out, t + .65 + Math.random() * .85, .006, 1800 + Math.random() * 1600, 1, .22, 'secco');
        if (o.sibili) { nota(a, out, t + 1.7, 1.1, 520, 'triangle', .05, 610); nota(a, out, t + 1.75, .9, 700, 'sine', .03, 760); }
        if (o.ronchi) nota(a, out, t + 1.65, 1, 135, 'sawtooth', .03, 120);
        t += 3.4;
      }
      return () => spegni(a, out);
    }
    // l'intestino: gorgoglii piu' o meno frequenti
    function intestino(o, durata) {
      const a = ac(); if (!a) return () => {};
      const out = uscita(a, .8), fine = a.currentTime + durata, ogni = o.ritmo || 1.1;
      let t = a.currentTime + .2 + Math.random() * .3;
      if (ogni > 0) while (t < fine) { const f = 160 + Math.random() * 120; nota(a, out, t, .12 + Math.random() * .2, f, 'sine', .09, f * (1.8 + Math.random())); t += ogni * (.5 + Math.random()); }
      fruscio(a, out, a.currentTime + .05, durata, 200, .5, .015, 'piatto');
      return () => spegni(a, out);
    }
    // la carotide: il polso, e un soffio a ogni sistole se c'e'
    function carotide(o, durata) {
      const a = ac(); if (!a) return () => {};
      const out = uscita(a, .9), fine = a.currentTime + durata;
      let t = a.currentTime + .08;
      while (t < fine) { const per = 60 / (o.fc || 72) * (o.irr ? .55 + Math.random() * .9 : 1); tonfo(a, out, t, 44, .1, .35); if (o.soffio) fruscio(a, out, t + .04, o.continuo ? per * .9 : .26, 420, 1, .12, 'rombo'); t += per; }
      return () => spegni(a, out);
    }
    function spegni(a, out) { try { out.gain.setTargetAtTime(0, a.currentTime, .04); setTimeout(() => { try { out.disconnect(); } catch (e) {} }, 400); } catch (e) {} }
    return {
      percussione, cuore, respiro, intestino, carotide,
      muto: () => muto,
      imposta: no => { muto = !!no; try { localStorage.setItem(K, muto ? 'no' : 'si'); } catch (e) {} if (muto && ctx) { try { ctx.suspend(); } catch (e) {} } }
    };
  })();

  /* ---------- il palco in pixel ----------
     La scena si dipinge su una tela piccola (192x108) che CortexPixel ingrandisce senza sfumare. Le stanze (lo studio, la sala visite) sono
     dipinte dal codice, pixel per pixel; il paziente e gli strumenti nascono dai disegni a tratti qui sopra, portati in pixel a bordi netti
     con un filo scuro intorno (come gli avatar del sito). Sul lettino la camera ingrandisce di un numero intero di volte: i pixel restano pixel. */
  const INK = '#0B0820';
  const ret = (x, x0, y0, x1, y1, col) => { x.fillStyle = col; x.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1); };
  const pt = (x, i, j, col) => { x.fillStyle = col; x.fillRect(i, j, 1, 1); };
  // una riga a scalini da un punto all'altro, spessa s pixel
  function tratto(x, x0, y0, x1, y1, col, s) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); s = s || 1;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, m = Math.floor((s - 1) / 2);
    let e = dx + dy; x.fillStyle = col;
    for (;;) { x.fillRect(x0 - m, y0 - m, s, s); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  function disco(x, cx, cy, r, col) { x.fillStyle = col; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j) + .4); x.fillRect(cx - w, cy + j, w * 2 + 1, 1); } }
  function ovale(x, cx, cy, rx, ry, col) { x.fillStyle = col; for (let j = -ry; j <= ry; j++) { const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - j * j / (ry * ry + .01))) + .4); x.fillRect(cx - w, cy + j, w * 2 + 1, 1); } }
  // i pixel del bordo di un ovale e di un rettangolo dagli angoli tondi, in ordine (per i tratteggi)
  function giroOvale(cx, cy, rx, ry) {
    const pts = [], n = Math.max(12, Math.ceil(Math.max(rx, ry) * 7));
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, px = Math.round(cx + Math.cos(a) * rx), py = Math.round(cy + Math.sin(a) * ry), u = pts[pts.length - 1]; if (!u || u[0] !== px || u[1] !== py) pts.push([px, py]); }
    return pts;
  }
  function giroTondo(x0, y0, x1, y1, r) {
    r = Math.max(0, Math.min(r, Math.floor((x1 - x0) / 2), Math.floor((y1 - y0) / 2)));
    const pts = [], metti = (px, py) => { px = Math.round(px); py = Math.round(py); const u = pts[pts.length - 1]; if (!u || u[0] !== px || u[1] !== py) pts.push([px, py]); };
    const arco = (cx, cy, a0) => { const n = Math.max(2, Math.ceil(r * 1.8)); for (let i = 0; i <= n; i++) { const a = (a0 + i / n * 90) * Math.PI / 180; metti(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } };
    for (let i = x0 + r; i <= x1 - r; i++) metti(i, y0);
    arco(x1 - r, y0 + r, -90);
    for (let j = y0 + r; j <= y1 - r; j++) metti(x1, j);
    arco(x1 - r, y1 - r, 0);
    for (let i = x1 - r; i >= x0 + r; i--) metti(i, y1);
    arco(x0 + r, y1 - r, 90);
    for (let j = y1 - r; j >= y0 + r; j--) metti(x0, j);
    arco(x0 + r, y0 + r, 180);
    return pts;
  }
  const tratteggia = (x, pts, col, su, giu, fase) => { x.fillStyle = col; const n = su + giu; pts.forEach((q, i) => { if ((((i + (fase || 0)) % n) + n) % n < su) x.fillRect(q[0], q[1], 1, 1); }); };
  // un rettangolo pieno con gli angoli tondi
  function tondo(x, x0, y0, x1, y1, r, col) {
    r = Math.max(0, Math.min(r, Math.floor((x1 - x0 + 1) / 2), Math.floor((y1 - y0 + 1) / 2))); x.fillStyle = col;
    for (let j = y0; j <= y1; j++) {
      const d = j < y0 + r ? y0 + r - j : j > y1 - r ? j - (y1 - r) : 0, via = d ? r - Math.floor(Math.sqrt(r * r - (d - .5) * (d - .5)) + .5) : 0;
      x.fillRect(x0 + via, j, x1 - x0 + 1 - via * 2, 1);
    }
  }
  // una sfumatura a retino dall'alto in basso fra due colori, e un colore steso a retino (q da 0 a 1: quanti pixel)
  function sfuma(x, x0, y0, x1, y1, a, b) {
    ret(x, x0, y0, x1, y1, a); x.fillStyle = b; const h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) { const t = (j - y0) / h; for (let i = x0; i <= x1; i++) if (t > (P.BAYER[j & 3][i & 3] + .5) / 16) x.fillRect(i, j, 1, 1); }
  }
  function retino(x, x0, y0, x1, y1, col, q) { x.fillStyle = col; for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if ((P.BAYER[j & 3][i & 3] + .5) / 16 < q) x.fillRect(i, j, 1, 1); }

  /* ---------- dai disegni a tratti alle sagome in pixel ---------- */
  const immagine = src => new Promise((si, no) => { const im = new Image(); im.onload = () => si(im); im.onerror = () => no(new Error('disegno')); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src); });
  // i tratti piu' sottili di un pixel sparirebbero: li porto almeno a un pixel (up = unita' di disegno per pixel)
  const spesso = (svg, up) => svg.replace(/stroke-width="([\d.]+)"/g, (m, n) => 'stroke-width="' + Math.max(+n, up * 1.05).toFixed(2) + '"');
  // bordi netti, un filo scuro intorno, un filo di luce in alto a sinistra e d'ombra in basso a destra
  function inPixel(im, w, h) {
    const s = P.nuova(w, h), y = s.getContext('2d'); y.drawImage(im, 0, 0, w, h);
    const d = y.getImageData(0, 0, w, h), a = d.data, pieno = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) pieno[i] = a[i * 4 + 3] > 127 ? 1 : 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i; if (!pieno[k]) continue;
      const giu = i < w - 1 && j < h - 1 ? pieno[k + w + 1] : 0, su = i > 0 && j > 0 ? pieno[k - w - 1] : 0, q = k * 4;
      if (!giu) { a[q] *= .78; a[q + 1] *= .76; a[q + 2] *= .8; }
      else if (!su) { a[q] = Math.min(255, a[q] * 1.07 + 9); a[q + 1] = Math.min(255, a[q + 1] * 1.07 + 9); a[q + 2] = Math.min(255, a[q + 2] * 1.07 + 7); }
    }
    y.putImageData(d, 0, 0);
    const c = P.nuova(w, h), x = c.getContext('2d'), m = P.tinta(s, INK);
    x.drawImage(m, 1, 0); x.drawImage(m, -1, 0); x.drawImage(m, 0, 1); x.drawImage(m, 0, -1); x.drawImage(s, 0, 0);
    return c;
  }
  // l'ombra di una sagoma (sul lettino, sotto il corpo): un colore solo, senza mezze trasparenze ai bordi
  function ombraDi(c) {
    const o = P.tinta(c, '#0A1630'), y = o.getContext('2d'), d = y.getImageData(0, 0, o.width, o.height), a = d.data;
    for (let i = 3; i < a.length; i += 4) a[i] = a[i] > 127 ? 255 : 0;
    y.putImageData(d, 0, 0); return o;
  }
  // chiave -> promessa della sagoma; quando e' pronta sta anche in `pronte`, da dove la prende chi disegna
  const tele = new Map(), pronte = new Map();
  function vett(chiave, fa, vb, w, h, up) {
    let pr = tele.get(chiave);
    if (!pr) {
      pr = immagine(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${w}" height="${h}" shape-rendering="crispEdges">${spesso(fa(), up)}</svg>`).then(im => { const c = inPixel(im, w, h); pronte.set(chiave, c); return c; });
      tele.set(chiave, pr); pr.catch(() => tele.delete(chiave));
      if (tele.size > 70) { const k = tele.keys().next().value; tele.delete(k); pronte.delete(k); }
    }
    return pr;
  }

  /* ---------- lo studio, visto dalla scrivania: due tele, dietro e davanti al paziente ---------- */
  const LAMPADA = P.figura(['...ggggggggggg...', '..gGGhhhGGGGGGg..', '.gGGhGGGGGGGGGGg.', '.gGGGGGGGGGGGGGg.', '..yyyyyyyyyyyyy..', '........bB.......', '........bB.......', '........bB.......',
    '........bB.......', '........bB.......', '......bBBBBb.....', '.....bBBBBBBb....'], { g: '#17503C', G: '#2F9A72', h: '#9AE8C4', y: '#FFF6C8', b: '#8A6A1F', B: '#E8C050' });
  const PIANTA = P.figura(['...v..V....', '..vV.vV.v..', '.vVVvVVvV..', '..vVVVVVv.v', '.v.vVVVvVv.', '...vVVv.v..', '....vV.....', '..ttttttt..', '..tTTTTTt..', '...tTTTt...', '...ttttt...'], { v: '#1F6E52', V: '#3DBE8A', t: '#8A4A32', T: '#C2714F' });
  let STUDIO = null;
  function stanzaStudio() {
    if (STUDIO) return STUDIO;
    const A = P.nuova(PW, PH), x = A.getContext('2d');
    // il muro, con una carta da parati a puntini, e la boiserie
    sfuma(x, 0, 0, PW - 1, 62, '#27365D', '#1A2643');
    for (let j = 3; j < 62; j += 8) for (let i = ((j >> 3) & 1) ? 6 : 2; i < PW; i += 8) pt(x, i, j, '#30426C');
    ret(x, 0, 64, PW - 1, 91, '#151E38'); ret(x, 0, 63, PW - 1, 63, '#3D5180'); ret(x, 0, 64, PW - 1, 64, '#0C1326');
    for (let i = 9; i < PW; i += 26) { ret(x, i, 68, i, 91, '#0D1428'); ret(x, i + 1, 68, i + 1, 91, '#1E2A4A'); }
    retino(x, 0, 84, PW - 1, 91, '#0D1428', .45);
    // la finestra: il cielo al tramonto, i palazzi, qualche finestra accesa
    const fx = 146, fy = 6, fw = 40, fh = 50, gx0 = fx + 3, gy0 = fy + 3, gx1 = fx + fw - 4, gy1 = fy + fh - 4;
    ret(x, fx - 1, fy - 1, fx + fw, fy + fh, INK); ret(x, fx, fy, fx + fw - 1, fy + fh - 1, '#4C618F'); ret(x, fx, fy, fx + fw - 1, fy, '#7189BC'); ret(x, fx, fy + fh - 1, fx + fw - 1, fy + fh - 1, '#34456C');
    ret(x, gx0 - 1, gy0 - 1, gx1 + 1, gy1 + 1, '#0C1326');
    sfuma(x, gx0, gy0, gx1, gy0 + 13, '#1A2A58', '#3C4086'); sfuma(x, gx0, gy0 + 14, gx1, gy0 + 27, '#3C4086', '#A05E86'); sfuma(x, gx0, gy0 + 28, gx1, gy1, '#A05E86', '#F2A565');
    [[151, 12], [158, 17], [176, 11], [166, 14], [180, 19], [154, 22]].forEach(q => pt(x, q[0], q[1], '#DCE6FF'));
    disco(x, 174, 41, 4, '#FFDFA8'); disco(x, 174, 41, 2, '#FFF4DC');
    const cielo = [7, 7, 11, 11, 11, 5, 5, 14, 14, 14, 8, 8, 8, 12, 12, 6, 6, 6, 10, 10, 10, 10, 4, 4, 8, 8, 13, 13, 13, 7, 7, 7, 9, 9];
    cielo.forEach((h, i) => { ret(x, gx0 + i, gy1 - h + 1, gx0 + i, gy1, '#131A33'); if ((i * 7) % 5 === 0 && h > 5) pt(x, gx0 + i, gy1 - 2 - (i * 3) % (h - 3), '#FFD97A'); if ((i * 5) % 9 === 2 && h > 7) pt(x, gx0 + i, gy1 - 1 - (i * 2) % (h - 4), '#FFB25E'); });
    ret(x, fx + 19, fy + 1, fx + 20, fy + fh - 2, '#4C618F'); ret(x, fx + 19, fy + 1, fx + 19, fy + fh - 2, '#7189BC'); ret(x, fx + 1, fy + 24, fx + fw - 2, fy + 25, '#4C618F'); ret(x, fx + 1, fy + 24, fx + fw - 2, fy + 24, '#7189BC');
    ret(x, fx - 3, fy + fh + 1, fx + fw + 2, fy + fh + 2, '#5C73A6'); ret(x, fx - 3, fy + fh + 1, fx + fw + 2, fy + fh + 1, '#8198CB'); ret(x, fx - 3, fy + fh + 3, fx + fw + 2, fy + fh + 3, INK);
    x.drawImage(P.contorna(PIANTA, INK), fx + 1, fy + fh - 11);
    // l'ottotipo
    ret(x, 6, 7, 30, 53, INK); ret(x, 7, 8, 29, 52, '#E8EDF3'); ret(x, 7, 51, 29, 52, '#BAC5D3'); ret(x, 7, 8, 29, 8, '#FFFFFF');
    P.scrivi(x, 16, 11, 'E', '#1D2433', P.F57); P.scrivi(x, 13, 21, 'F P', '#1D2433', P.F35); P.scrivi(x, 10, 29, 'T O Z', '#1D2433', P.F35);
    for (let i = 10; i <= 26; i += 3) ret(x, i, 37, i + 1, 39, '#1D2433');
    ret(x, 9, 42, 27, 42, '#3DAE7C'); for (let i = 10; i <= 26; i += 2) ret(x, i, 44, i, 45, '#2A3346');
    ret(x, 9, 47, 27, 47, '#D9475A'); for (let i = 10; i <= 27; i += 2) pt(x, i, 49, '#5B6577');
    // la laurea in cornice
    ret(x, 38, 13, 66, 34, INK); ret(x, 39, 14, 65, 33, '#6B4F33'); ret(x, 39, 14, 65, 14, '#93714B'); ret(x, 39, 33, 65, 33, '#4A3522'); ret(x, 41, 16, 63, 31, '#EFE8D6');
    ret(x, 46, 18, 58, 18, '#7C705C'); ret(x, 44, 21, 60, 21, '#B9AD95'); ret(x, 44, 23, 60, 23, '#B9AD95'); ret(x, 44, 25, 54, 25, '#B9AD95');
    disco(x, 58, 27, 2, '#C2433F'); pt(x, 57, 30, '#C2433F'); pt(x, 59, 30, '#C2433F'); pt(x, 58, 27, '#E8736D');
    // l'orologio (le lancette le mette chi compone la scena)
    disco(x, 134, 17, 8, INK); disco(x, 134, 17, 7, '#33425F'); disco(x, 134, 17, 6, '#E9EEF3');
    [[134, 12], [134, 22], [129, 17], [139, 17]].forEach(q => pt(x, q[0], q[1], '#7B8698'));
    // la sedia del paziente
    tondo(x, 59, 35, 133, 96, 9, INK); tondo(x, 60, 36, 132, 96, 8, '#2B3859'); tondo(x, 64, 40, 128, 96, 6, '#222D4A');
    ret(x, 61, 44, 61, 90, '#3A4A72'); retino(x, 64, 40, 128, 60, '#2B3859', .3);
    // davanti: la scrivania con le sue cose
    const B = P.nuova(PW, PH), y = B.getContext('2d');
    ret(y, 0, 90, PW - 1, 90, INK); ret(y, 0, 91, PW - 1, 91, '#B8916E'); ret(y, 0, 92, PW - 1, 93, '#8A6550'); ret(y, 0, 94, PW - 1, 103, '#6B4A38'); ret(y, 0, 104, PW - 1, PH - 1, '#4A3328');
    retino(y, 0, 102, PW - 1, 104, '#4A3328', .5);
    for (let k = 0; k < 46; k++) { const gx = (k * 37 + 11) % PW, gy = 94 + (k * 11) % 12, gl = 4 + (k * 7) % 10; ret(y, gx, gy, Math.min(PW - 1, gx + gl), gy, k % 3 ? '#5C3F30' : '#7A5644'); }
    // la lampada
    y.drawImage(P.contorna(LAMPADA, INK), 3, 79);
    // il fonendoscopio
    [[38, 98, 42, 95], [42, 95, 52, 94], [52, 94, 60, 96], [60, 96, 63, 99], [63, 99, 62, 102], [62, 102, 58, 104]].forEach(q => tratto(y, q[0], q[1], q[2], q[3], '#161B2C', 2));
    tratto(y, 38, 98, 35, 95, '#161B2C', 1); tratto(y, 39, 97, 39, 93, '#161B2C', 1); pt(y, 35, 94, '#C9D2DC'); pt(y, 39, 92, '#C9D2DC');
    disco(y, 56, 104, 3, INK); disco(y, 56, 104, 2, '#C9D2DC'); pt(y, 55, 103, '#FFFFFF');
    // il ricettario e la penna
    ret(y, 137, 95, 167, 106, '#2E1F18'); ret(y, 136, 94, 166, 105, '#F6E6E8'); ret(y, 138, 95, 164, 97, '#D96B7B'); P.scrivi(y, 139, 95, 'R', '#FFF', P.F35);
    ret(y, 138, 99, 158, 99, '#CFA2AA'); ret(y, 138, 101, 152, 101, '#CFA2AA'); ret(y, 138, 103, 160, 103, '#CFA2AA');
    tratto(y, 170, 104, 177, 97, '#1B2540', 2); pt(y, 169, 105, '#C9D2DC'); pt(y, 178, 96, '#5B8CFF');
    // la tazza
    ret(y, 180, 93, 187, 101, INK); ret(y, 181, 94, 186, 100, '#E9EEF3'); ret(y, 181, 96, 186, 97, '#5B8CFF'); ret(y, 181, 94, 186, 94, '#3A2A20'); ret(y, 188, 95, 189, 99, INK); pt(y, 188, 96, '#E9EEF3'); pt(y, 188, 98, '#E9EEF3'); pt(y, 181, 99, '#BAC5D3');
    STUDIO = { dietro: A, davanti: B };
    return STUDIO;
  }
  // le luci dello studio: la lampada, la finestra, gli angoli in penombra
  function luciStudio(x) {
    P.luce(x, (i, j) => Math.max(0, 1 - Math.hypot((i - 12) / 62, (j - 88) / 40)), [84, 58, 22], .8, [0, 36, 96, PH - 1]);
    P.luce(x, (i, j) => Math.max(0, 1 - Math.hypot((i - 166) / 40, (j - 34) / 40)) * .8, [34, 22, 46], .8, [118, 0, PW - 1, 80]);
    P.buio(x, (i, j) => Math.max(0, Math.pow((i - 96) / 106, 2) + Math.pow((j - 52) / 64, 2) - .8) * 1.5, .5, [0, 0, PW - 1, PH - 1]);
  }

  /* ---------- la sala visite dall'alto: una tela per ogni ingrandimento ---------- */
  const SALE = new Map();
  function stanzaSala(z) {
    let c = SALE.get(z); if (c) return c;
    const w = PW * z, h = PH * z, f = z / UP, U = v => Math.round(v * f);
    c = P.nuova(w, h); const x = c.getContext('2d');
    const T = (x0, y0, x1, y1, r, col) => tondo(x, U(x0), U(y0), U(x1) - 1, U(y1) - 1, Math.max(1, U(r)), col);
    // il pavimento a piastrelle
    ret(x, 0, 0, w - 1, h - 1, '#0E1629');
    for (let ty = 0; ty < 6; ty++) for (let tx = 0; tx < 10; tx++) {
      const x0 = U(tx * 64), y0 = U(ty * 64), x1 = U(tx * 64 + 64) - 1, y1 = U(ty * 64 + 64) - 1;
      if ((tx + ty) & 1) ret(x, x0, y0, x1, y1, '#111B32');
      ret(x, x0, y0, x1, y0, '#1A2644'); ret(x, x0, y0, x0, y1, '#1A2644'); pt(x, x0, y0, '#25345C');
      if ((tx * 5 + ty * 3) % 7 === 0) pt(x, x0 + U(22), y0 + U(40), '#1A2644');
    }
    P.luce(x, (i, j) => Math.max(0, 1 - Math.hypot((i - w / 2) / (w * .6), (j - h * .5) / (h * .74))), [16, 26, 46], 1, [0, 0, w - 1, h - 1]);
    // la parete in fondo, con l'armadietto dei farmaci, il lavandino e un quadro
    { const y1 = U(40);
      sfuma(x, 0, 0, w - 1, y1, '#2A3A63', '#1C2947'); ret(x, 0, y1 + 1, w - 1, y1 + Math.max(1, U(5)), '#0C1326'); retino(x, 0, y1 + Math.max(1, U(5)) + 1, w - 1, y1 + Math.max(1, U(5)) + Math.max(2, U(8)), '#070B16', .5);
      for (let i = U(12); i < w; i += Math.max(4, U(26))) pt(x, i, U(14), '#34477A');
      T(424, 6, 486, 37, 3, INK); T(427, 9, 483, 34, 2, '#E3EAF1'); ret(x, U(455), U(9), U(455), U(34) - 1, '#AEBBCB'); ret(x, U(438), U(17), U(444) - 1, U(27) - 1, '#E2574C'); ret(x, U(435), U(20), U(447) - 1, U(24) - 1, '#E2574C'); pt(x, U(458), U(22), '#7B8698');
      T(506, 14, 566, 40, 4, INK); T(509, 17, 563, 40, 3, '#C9D2DC'); T(516, 23, 556, 38, 3, '#8FA0B5'); ret(x, U(534), U(8), U(538) - 1, U(22), '#B8C1CC'); ret(x, U(528), U(8), U(544), U(8), '#DDE3EA'); pt(x, U(536), U(30), '#5B8CFF');
      T(584, 5, 626, 36, 2, INK); T(587, 8, 623, 33, 1, '#EFE8D6'); disco(x, U(605), U(18), Math.max(1, U(6)), '#E2574C'); ret(x, U(595), U(27), U(615), U(27), '#9C8F78'); }
    // lo sgabello di chi visita e il carrello degli strumenti
    disco(x, U(74), U(334), U(25), '#070B16'); disco(x, U(70), U(328), U(25), INK); disco(x, U(70), U(328), U(25) - 1, '#3A2A55'); disco(x, U(70), U(328), Math.max(1, U(19)), '#5A3F7E'); disco(x, U(68), U(326), Math.max(1, U(11)), '#6B4C93'); pt(x, U(62), U(319), '#9A7CC4');
    T(544, 316, 636, 356, 9, INK); T(547, 319, 633, 353, 8, '#27334F'); T(553, 324, 627, 348, 5, '#34446A');
    for (let a = 0; a <= 10; a++) { const an = Math.PI * (1 + a / 10), an2 = Math.PI * (1 + (a + 1) / 10); if (a < 10) tratto(x, U(574 + 13 * Math.cos(an)), U(341 + 11 * Math.sin(an)), U(574 + 13 * Math.cos(an2)), U(341 + 11 * Math.sin(an2)), '#12172A', z > 1 ? 2 : 1); }
    disco(x, U(588), U(342), Math.max(1, U(5.5)), '#C9D2DC'); ret(x, U(606), U(327), Math.max(U(606), U(611) - 1), U(346) - 1, '#E2574C'); ret(x, U(614), U(331), Math.max(U(614), U(617) - 1), U(346) - 1, '#B8C1CC');
    // il lettino: l'ombra a terra, il telaio, l'imbottitura, la carta, il cuscino
    retino(x, U(22), U(276), U(632), U(292), '#04060E', .5);
    T(13, 77, 627, 283, 24, INK); T(16, 80, 624, 280, 22, '#17414E'); T(20, 84, 620, 276, 20, '#22596A');
    ret(x, U(44), U(84), U(596), U(84), '#33788A'); ret(x, U(44), U(276) - 1, U(596), U(276) - 1, '#143944');
    T(33, 99, 609, 261, 9, '#0F2A33'); T(34, 100, 608, 260, 8, '#E3EAF1');
    retino(x, U(36), U(250), U(606) - 1, U(260) - 2, '#C4D0DC', .5); ret(x, U(40), U(100), U(602), U(100), '#F6F9FC');
    [176, 318, 460].forEach(px => { for (let j = U(103); j < U(258); j++) if ((j % 3) !== 2) pt(x, U(px), j, '#BECBD8'); });
    T(27, 121, 123, 239, 26, INK); T(30, 124, 120, 236, 24, '#C5D0DC'); T(37, 131, 113, 229, 20, '#DAE3EC'); ret(x, U(52), U(133), U(98), U(133), '#F0F4F8');
    retino(x, U(40), U(214), U(110), U(228), '#C5D0DC', .4);
    P.buio(x, (i, j) => Math.max(0, Math.pow((i - w / 2) / (w * .58), 2) + Math.pow((j - h / 2) / (h * .62), 2) - .72) * 1.4, .5, [0, 0, w - 1, h - 1]);
    SALE.set(z, c);
    return c;
  }
  /* ---------- la sala d'attesa: una striscia bassa, per la pagina da cui si apre il turno ---------- */
  const AH = 64;
  let ATTESA = null;
  function stanzaAttesa() {
    if (ATTESA) return ATTESA;
    const A = P.nuova(PW, AH), x = A.getContext('2d');
    sfuma(x, 0, 0, PW - 1, 40, '#27365D', '#1A2643');
    for (let j = 3; j < 40; j += 8) for (let i = ((j >> 3) & 1) ? 6 : 2; i < PW; i += 8) pt(x, i, j, '#30426C');
    ret(x, 0, 42, PW - 1, 55, '#151E38'); ret(x, 0, 41, PW - 1, 41, '#3D5180'); ret(x, 0, 42, PW - 1, 42, '#0C1326');
    for (let i = 9; i < PW; i += 26) { ret(x, i, 45, i, 55, '#0D1428'); ret(x, i + 1, 45, i + 1, 55, '#1E2A4A'); }
    // il pavimento
    ret(x, 0, 56, PW - 1, AH - 1, '#0E1629'); ret(x, 0, 56, PW - 1, 56, '#25345C'); for (let i = 0; i < PW; i += 16) { ret(x, i, 57, i + 7, 59, '#111B32'); ret(x, i + 8, 60, i + 15, AH - 1, '#111B32'); }
    // la porta dello studio, con la targa
    ret(x, 9, 17, 35, 56, INK); ret(x, 10, 18, 34, 56, '#4C618F'); ret(x, 10, 18, 34, 18, '#7189BC'); ret(x, 12, 20, 32, 56, '#17414E'); ret(x, 13, 21, 31, 55, '#22596A'); ret(x, 13, 21, 31, 21, '#33788A');
    ret(x, 16, 24, 28, 35, '#0F2A33'); sfuma(x, 17, 25, 27, 34, '#FFE6B0', '#F2B25E'); ret(x, 22, 25, 22, 34, '#0F2A33');
    disco(x, 29, 42, 1, '#E8C050'); pt(x, 29, 41, '#FFF3B0');
    ret(x, 2, 4, 50, 14, INK); ret(x, 3, 5, 49, 13, '#E8C050'); ret(x, 3, 5, 49, 5, '#FFF3B0'); ret(x, 3, 13, 49, 13, '#A8791E'); P.scrivi(x, 5, 7, 'AMBULATORIO', '#3A2A10', P.F35);
    // il numero che chiama, la pianta, le riviste
    ret(x, 151, 6, 187, 21, INK); ret(x, 152, 7, 186, 20, '#12060A'); ret(x, 152, 7, 186, 7, '#3A1420');
    x.drawImage(P.contorna(PIANTA, INK), 174, 44);
    P.luce(x, (i, j) => Math.max(0, 1 - Math.hypot((i - 22) / 34, (j - 34) / 30)), [70, 50, 20], .8, [0, 0, 70, AH - 1]);
    // le sedie
    const sedie = [52, 87, 122];
    sedie.forEach(sx => { tondo(x, sx - 1, 25, sx + 31, 52, 5, INK); tondo(x, sx, 26, sx + 30, 52, 4, '#3A2A55'); tondo(x, sx + 3, 29, sx + 27, 52, 3, '#4A3670'); ret(x, sx + 1, 30, sx + 1, 48, '#6B4C93'); });
    const B = P.nuova(PW, AH), y = B.getContext('2d');
    sedie.forEach(sx => { ret(y, sx - 2, 51, sx + 32, 51, INK); ret(y, sx - 1, 52, sx + 31, 55, '#5A3F7E'); ret(y, sx - 1, 52, sx + 31, 52, '#7E5BAE'); ret(y, sx - 2, 56, sx + 32, 56, INK); ret(y, sx + 1, 57, sx + 2, 61, '#1B2540'); ret(y, sx + 28, 57, sx + 29, 61, '#1B2540'); });
    ATTESA = { dietro: A, davanti: B, sedie };
    return ATTESA;
  }
  const ALONI = new Map();
  const aloneLuce = r => { let a = ALONI.get(r); if (!a) { a = P.alone(r, [255, 226, 150], .62, 1.3); ALONI.set(r, a); } return a; };
  const CUORE5 = P.figura(['.#.#.', '#####', '#####', '.###.', '..#..'], { '#': '#FF4D6A' });

  function Palco() {
    const dove = document.createElement('div'); dove.className = 'am-tela';
    const T = P.tela(dove, PW, PH, { massimo: 8 }), x = T.ctx;
    T.canvas.setAttribute('role', 'img');
    const st = { modo: '', p: null, a: null, m: null, espr: 'neutro', gen: false, cam: { z: 1, x: 0, y: 0 }, da: null, t0: -9, regione: '', sopra: '', segnali: [], arnesi: [], punti: [],
      scritte: [], fumetti: [], fosse: [], hud: null, parla: false, batte: 2, tempo: null, monitor: null, gioco: false, suZona: null };
    let raf = 0, sporco = true, ultimo = -1;
    const ora = () => performance.now() / 1000, DURATA = .4;
    const rifai = () => { sporco = true; };

    /* --- lo studio --- */
    const chiaveBusto = (chiusi, parla) => ['busto', st.p.id, (st.p.segni || []).join(','), st.espr, chiusi ? 1 : 0, parla ? 1 : 0].join('|');
    function bustoA(chiusi, parla) {
      const k = chiaveBusto(chiusi, parla), c = pronte.get(k);
      if (!c && !tele.has(k)) { const p = st.p, a = st.a, e = st.espr; vett(k, () => busto(p, a, e, { chiusi, parla }), [200, 78, 240, 208], 120, 104, 2).then(rifai).catch(() => {}); }
      return c || null;
    }
    // la scena dello studio gia' composta e illuminata, una per ogni faccia del paziente: le luci si calcolano una volta sola
    const illuminati = new Map();
    function studio(t) {
      const S = stanzaStudio(), fermo = ridotto();
      let chiusi = false, parla = false;
      if (st.p) {
        if (!fermo && t > st.batte + .14) st.batte = t + 2 + Math.random() * 3.5;
        chiusi = !fermo && t >= st.batte && t <= st.batte + .14; parla = !fermo && st.parla && (Math.floor(t * 7) & 1) === 1;
      }
      let k = st.p ? chiaveBusto(chiusi, parla) : 'vuoto', sp = st.p ? bustoA(chiusi, parla) : null;
      if (st.p && !sp) { k = chiaveBusto(false, false); sp = bustoA(false, false); }      // la faccia chiesta non e' ancora pronta: quella di base
      let fatta = sp || !st.p ? illuminati.get(k) : null;
      if (!fatta) {
        fatta = P.nuova(PW, PH); const y = fatta.getContext('2d');
        y.drawImage(S.dietro, 0, 0); if (sp) y.drawImage(sp, 36, 0); y.drawImage(S.davanti, 0, 0); luciStudio(y);
        if (sp || !st.p) { if (illuminati.size > 14) illuminati.clear(); illuminati.set(k, fatta); }
      }
      x.drawImage(fatta, 0, 0);
      // le lancette dell'orologio (l'ora vera) e il fumo della tazza
      const d = new Date(), am = (d.getMinutes() + d.getSeconds() / 60) / 60 * Math.PI * 2, ah = ((d.getHours() % 12) + d.getMinutes() / 60) / 12 * Math.PI * 2;
      tratto(x, 134, 17, 134 + Math.sin(ah) * 3, 17 - Math.cos(ah) * 3, '#1D2433', 1); tratto(x, 134, 17, 134 + Math.sin(am) * 5, 17 - Math.cos(am) * 5, '#1D2433', 1); pt(x, 134, 17, '#C2433F');
      if (!fermo) { const q = Math.floor(t * 2.5) % 4; [[183, 90], [185, 88], [183, 86], [184, 84]].forEach((v, i) => { if ((i + q) % 4 < 2) pt(x, v[0] + ((i + q) & 1), v[1] - (q & 1), '#9FB0CF'); }); }
    }

    /* --- la sala visite --- */
    function camOra(t) {
      const a = st.da, b = st.cam; if (!a) return { z: b.z, x: b.x, y: b.y, fermo: true };
      let q = (t - st.t0) / DURATA; if (q >= 1) { st.da = null; return { z: b.z, x: b.x, y: b.y, fermo: true }; }
      q = q * q * (3 - 2 * q);
      const w0 = W / a.z, w1 = W / b.z, w = w0 + (w1 - w0) * q;
      return { z: W / w, x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q, fermo: false };
    }
    const chiaveCorpo = (z, gen) => 'corpo|' + st.p.id + '|' + z + '|' + (gen ? 1 : 0);
    function corpoA(z) {
      const k = chiaveCorpo(z, st.gen), c = pronte.get(k);
      if (!c && !tele.has(k)) { const p = st.p, a = st.a, m = st.m, gen = st.gen; vett(k, () => `<g transform="translate(0 ${DY})"><g transform="translate(${m.tx} ${m.ty}) scale(${m.k})">${corpo(p, a)}${gen ? strumentiFissi(p) : ''}</g></g>`, [0, 0, W, H], PW * z, PH * z, UP / z / m.k).then(c2 => { c2.ombra = ombraDi(c2); rifai(); }).catch(() => {}); }
      return c || null;
    }
    // i pezzi di uno strumento a questo ingrandimento (null finche' non sono tutti pronti)
    function pezziDi(tipo, z) {
      const pezzi = ARNESI[tipo] || ARNESI.mano, out = []; let manca = false;
      pezzi.forEach((pz, i) => { const k = 'arnese|' + tipo + '|' + i + '|' + z, c = pronte.get(k); if (c) out.push([pz[0], c]); else { manca = true; if (!tele.has(k)) vett(k, () => pz[1], [-80, -70, 170, 410], 51 * z, 123 * z, UP / z).then(rifai).catch(() => {}); } });
      return manca ? null : out;
    }
    function sala(t) {
      const p = st.p, m = st.m, c = camOra(t), fermo = ridotto();
      let zL = st.cam.z, sp = corpoA(zL);
      if (!sp) for (const z of [zL, 1, 2, 3, 4]) { const c2 = pronte.get(chiaveCorpo(z, st.gen)) || pronte.get(chiaveCorpo(z, !st.gen)); if (c2) { sp = c2; zL = z; break; } }
      const bg = stanzaSala(zL), k = zL / c.z, R = v => (c.fermo ? Math.round(v) : v), sx = R(c.x * zL / UP), sy = R(c.y * zL / UP), sw = R(PW * k), sh = R(PH * k);
      x.drawImage(bg, sx, sy, sw, sh, 0, 0, PW, PH);
      if (sp) { if (sp.ombra) { x.globalAlpha = .3; x.drawImage(sp.ombra, sx - zL, sy - 2 * zL, sw, sh, 0, 0, PW, PH); x.globalAlpha = 1; } x.drawImage(sp, sx, sy, sw, sh, 0, 0, PW, PH); }
      const F = c.z / UP, S = (wx, wy) => [Math.round((wx - c.x) * F), Math.round((wy - c.y) * F)], B = (bx, by) => S(...punto(p, bx, by));
      // la zona scelta (il tratteggio cammina) e quella sotto il puntatore
      const zona = (r, col, fase) => { const zz = ZONE.find(q => q[0] === r); if (!zz) return; zz[1].forEach(fo => {
        let pts;
        if (fo[0] === 'e') { const [cx, cy] = B(fo[1], fo[2]); pts = giroOvale(cx, cy, Math.round(fo[3] * m.k * F), Math.round(fo[4] * m.k * F)); }
        else { const [x0, y0] = B(fo[1], fo[2]), [x1, y1] = B(fo[1] + fo[3], fo[2] + fo[4]); pts = giroTondo(x0, y0, x1 - 1, y1 - 1, Math.round(fo[5] * m.k * F)); }
        tratteggia(x, pts, col, 3, 2, fase);
      }); };
      if (st.sopra && st.sopra !== st.regione && !st.gioco) zona(st.sopra, '#B8FBE0', 0);
      if (st.regione && !st.gioco) zona(st.regione, '#3DF5A6', fermo ? 0 : -Math.floor(t * 5));
      // la lucina del saturimetro
      if (st.gen) { const [lx, ly] = B(...ledDi(p)), s = c.z >= 2 ? 1 : 0; ret(x, lx, ly, lx + s, ly + s, fermo || (Math.floor(t * 2) & 1) ? '#FF4D6A' : '#6A2030'); }
      // le fossette rimaste, i reperti positivi
      st.fosse = st.fosse.filter(fo => t - fo.nato < 4);
      st.fosse.forEach(fo => { const [fx, fy] = B(fo.x, fo.y), rx = Math.max(1, Math.round(6 * m.k * F)), ry = Math.max(1, Math.round(4.5 * m.k * F)); ovale(x, fx, fy, rx, ry, '#5A3324'); if (rx > 1) ovale(x, fx, fy, rx - 1, Math.max(0, ry - 1), '#3F2218'); });
      st.segnali.forEach((q, i) => { const [qx, qy] = B(q[0], q[1]), r = fermo ? 4 : 3 + ((Math.floor(t * 4) + i) % 3); tratteggia(x, giroOvale(qx, qy, r + 1, r + 1), INK, 1, 0, 0); tratteggia(x, giroOvale(qx, qy, r, r), '#FF4D9D', 1, 0, 0); ret(x, qx - 1, qy - 1, qx + 1, qy + 1, '#FF4D9D'); pt(x, qx, qy, '#FFFFFF'); });
      // i punti dove appoggiare il fonendoscopio
      st.punti.forEach(q => {
        const [qx, qy] = B(q.x, q.y), r = Math.max(3, Math.round(9 * m.k * F));
        if (q.stato === 'fatto') { tratteggia(x, giroOvale(qx, qy, r, r), '#2A9E73', 2, 2, 0); tratto(x, qx - 2, qy, qx - 1, qy + 1, '#3DF5A6', 1); tratto(x, qx - 1, qy + 1, qx + 2, qy - 2, '#3DF5A6', 1); return; }
        if (q.stato === 'su') retinoOvale(qx, qy, r - 1, '#3DF5A6', .5);
        const rr = r + (q.stato === 'su' || fermo ? 0 : (Math.floor(t * 3) & 1));
        tratteggia(x, giroOvale(qx, qy, rr + 1, rr + 1), INK, 1, 0, 0); tratteggia(x, giroOvale(qx, qy, rr, rr), '#3DF5A6', 1, 0, 0);
      });
      // le mani e gli strumenti
      st.arnesi = st.arnesi.filter(a => !a.auto || t - a.nato < 1.25);
      st.arnesi.forEach(a => arnese(a, t, B, fermo));
      // le scritte che salgono e i fumetti del paziente
      st.scritte = st.scritte.filter(e => t - e.nato < 2.6);
      st.scritte.forEach(e => {
        const eta = t - e.nato; if (!fermo && eta > 2.2 && (Math.floor(t * 12) & 1)) return;
        const [px, py] = B(e.x, e.y), w = P.largo(e.testo, P.F35) + 8, sale = fermo ? 6 : Math.round(Math.min(1, eta / .25) * 5 + eta * 2);
        const x0 = Math.round(Math.max(2, Math.min(PW - w - 2, px - w / 2))), y0 = Math.max(18, Math.min(PH - 12, py - 13 - sale));
        tondo(x, x0 - 1, y0 - 1, x0 + w, y0 + 9, 4, INK); tondo(x, x0, y0, x0 + w - 1, y0 + 8, 3, e.col); P.scrivi(x, x0 + 4, y0 + 2, e.testo, e.ink, P.F35);
      });
      st.fumetti = st.fumetti.filter(e => t - e.nato < 2.4);
      st.fumetti.forEach(e => {
        const righe = P.aCapo(e.testo, 78, P.FT), w = righe.reduce((mx, r) => Math.max(mx, P.largo(r, P.FT)), 0) + 9, h = righe.length * 10 + 5, [hx, hy] = B(84, 132);
        const x0 = Math.round(Math.max(3, Math.min(PW - w - 3, hx - 4))), y0 = Math.round(Math.max(18, Math.min(PH - h - 22, hy - h - 5)));
        tondo(x, x0 - 1, y0 - 1, x0 + w, y0 + h, 5, INK); tondo(x, x0, y0, x0 + w - 1, y0 + h - 1, 4, '#FFFFFF');
        const px = Math.max(x0 + 5, Math.min(x0 + w - 8, hx)); for (let i = 0; i < 4; i++) { ret(x, px + i - 1, y0 + h + i, px + 5 - i, y0 + h + i, INK); if (i < 3) ret(x, px + i, y0 + h - 1 + i, px + 4 - i, y0 + h - 1 + i, '#FFFFFF'); }
        righe.forEach((r, i) => P.scrivi(x, x0 + 5, y0 + 3 + i * 10, r, '#B3243B', P.FT));
      });
      hud(t, fermo);
    }
    function retinoOvale(cx, cy, r, col, q) { x.fillStyle = col; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j) + .4); for (let i = -w; i <= w; i++) if ((P.BAYER[(cy + j) & 3][(cx + i) & 3] + .5) / 16 < q) x.fillRect(cx + i, cy + j, 1, 1); } }
    // uno strumento: i suoi pezzi, ognuno con il suo movimento, e gli effetti (onde, luce, fumetto)
    function arnese(a, t, B, fermo) {
      const z = st.cam.z, f1 = z / UP, pezzi = pezziDi(a.tipo, z), eta = t - a.nato, [px, py] = B(a.x, a.y), ox = 24 * z, oy = 21 * z;
      let giu = 0;
      if (a.auto && !fermo) { if (eta < .33) { const e = 1 - eta / .33; giu = Math.round(e * e * 96); } else if (eta > .9) { const e = (eta - .9) / .35; giu = Math.round(e * e * 120); } }
      const attivo = a.auto ? eta > .34 && eta < .95 : !!a.onde;
      if (a.tipo === 'luce' && attivo) { const r = Math.max(5, Math.round(15 * f1)); x.globalCompositeOperation = 'lighter'; x.drawImage(aloneLuce(r), px - r, py - r + giu); x.globalCompositeOperation = 'source-over'; }
      if (pezzi) pezzi.forEach(([nome, tela]) => {
        let dx = Math.round((a.posa.dx || 0) * f1), dy = Math.round((a.posa.dy || 0) * f1) + giu, gira = a.posa.rot || 0, pvx = 0, pvy = 0;
        if (a.auto && !fermo) {
          if (nome === 'premi') { const n = (eta - .36) / .32; if (n >= 0 && n < 2) dy += Math.round(Math.abs(Math.sin(n * Math.PI)) * Math.max(1, 4 * f1)); }
          if (nome === 'batti') { const n = (eta - .38) / .16; if (n >= 0 && n < 3) dy += Math.round(Math.abs(Math.sin(n * Math.PI)) * 9 * f1); }
          if (nome === 'colpo') { const n = (eta - .38) / .2; if (n >= 0 && n < 2) { gira -= 16 * Math.abs(Math.sin(n * Math.PI)); pvx = Math.round(34 * f1); pvy = Math.round(128 * f1); } }
          if (nome === 'vibra' && eta > .36 && eta < .84) dx += (Math.floor(eta * 33) & 1) ? 1 : -1;
          if (nome === 'lente') { const n = (eta - .32) / .7; if (n >= 0 && n < 1) { const q = n < .25 ? [n / .25 * -10, n / .25 * -6] : n < .6 ? [-10 + (n - .25) / .35 * 20, -6 + (n - .25) / .35 * 10] : [10 * (1 - (n - .6) / .4), 4 * (1 - (n - .6) / .4)]; dx += Math.round(q[0] * f1); dy += Math.round(q[1] * f1); } }
        } else if (nome === 'vibra' && a.onde && !fermo) dx += (Math.floor(t * 33) & 1) ? 1 : -1;
        if (gira) { x.save(); x.translate(px + dx + pvx, py + dy + pvy); x.rotate(gira * Math.PI / 180); x.drawImage(tela, -ox - pvx, -oy - pvy); x.restore(); }
        else x.drawImage(tela, px + dx - ox, py + dy - oy);
      });
      if (a.tipo === 'fonendo' && attivo && !fermo) [16, 24, 32].forEach((r, i) => {
        const fase = a.auto ? (eta - .35 - i * .13) / .6 : ((t * 1.3 - i * .22) % 1 + 1) % 1;
        if (fase >= 0 && fase < (a.auto ? 1 : .55) && (fase < .5 || (Math.floor(t * 20) & 1))) { const rr = Math.max(3, Math.round(r * f1)); tratteggia(x, giroOvale(px, py + giu, rr, rr), '#3DF5A6', 1, 0, 0); }
      });
      if (a.tipo === 'diapason' && attivo) { const o = Math.round(12 * f1), l = Math.max(2, Math.round(9 * f1)), s = fermo ? 0 : (Math.floor(t * 12) & 1); [-1, 1].forEach(sg => ret(x, px + sg * (o + s), py + giu + 1, px + sg * (o + s), py + giu + l, '#3DF5A6')); }
      if (a.tipo === 'parola') {
        const bx = Math.max(3, Math.min(PW - 26, px - 11)), by = Math.max(18, py - 24);
        if (fermo || eta > .08) { tondo(x, bx - 1, by - 1, bx + 22, by + 12, 5, INK); tondo(x, bx, by, bx + 21, by + 11, 4, '#EEF3FF'); for (let i = 0; i < 3; i++) { ret(x, bx + 8 + i, by + 12 + i, bx + 13 - i, by + 12 + i, INK); if (i < 2) ret(x, bx + 9 + i, by + 11 + i, bx + 12 - i, by + 11 + i, '#EEF3FF'); }
          [0, 1, 2].forEach(i => { if (fermo || eta > .2 + i * .16) ret(x, bx + 5 + i * 5, by + 5, bx + 6 + i * 5, by + 6, '#1D2433'); }); }
      }
    }
    const riquadro = (x0, y0, w, h) => { tondo(x, x0 - 1, y0 - 1, x0 + w, y0 + h, 4, INK); tondo(x, x0, y0, x0 + w - 1, y0 + h - 1, 3, '#07100E'); ret(x, x0 + 3, y0, x0 + w - 4, y0, '#1C4A3A'); };
    // sopra la scena: il tempo che resta, il monitor del polso, lo strumento del minigioco
    function hud(t, fermo) {
      const q = st.tempo;
      if (q) {
        const poco = q.restano <= 3, col = poco ? '#FFB547' : '#3DF5A6', n = String(Math.max(0, q.restano)), wn = P.largo(n, P.F57), w = 14 + wn + 2 + P.largo('MIN', P.F35) + 4;
        riquadro(3, 3, w, 13);
        tratteggia(x, giroOvale(9, 9, 3, 3), col, 1, 0, 0); pt(x, 9, 9, col); pt(x, 9, 8, col); pt(x, 10, 9, col); ret(x, 8, 4, 10, 4, col);
        P.scrivi(x, 15, 5, n, poco && !fermo && (Math.floor(t * 3) & 1) ? '#FFE3B0' : col, P.F57); P.scrivi(x, 15 + wn + 2, 7, 'MIN', col, P.F35);
        const L = w - 6, pieno = Math.round(L * Math.max(0, q.restano) / q.totale); ret(x, 6, 14, 5 + L, 14, '#12332A'); if (pieno > 0) ret(x, 6, 14, 5 + pieno, 14, col);
      }
      const mo = st.monitor;
      if (mo && !st.hud) {
        const x0 = 70, y0 = 3, w = 52, h = 13, per = 60 / Math.max(30, mo.fc), col = mo.fuori ? '#FFB547' : '#3DF5A6';
        riquadro(x0, y0, w, h);
        const fase = tt => { const u = mo.irr ? tt + .22 * per * Math.sin(tt * 2.1) + .17 * per * Math.sin(tt * 3.7) : tt; return ((u % per) + per) % per / per; };
        const onda = ph => (ph < .1 ? 0 : ph < .18 ? -1 : ph < .28 ? 0 : ph < .31 ? 1 : ph < .36 ? -5 : ph < .4 ? 2 : ph < .56 ? 0 : ph < .7 ? -2 : 0);
        let prima = null;
        for (let i = 0; i < 27; i++) { const yy = y0 + 8 + (fermo ? onda(i / 27) : onda(fase(t - (26 - i) * .034))); if (prima != null && Math.abs(yy - prima) > 1) ret(x, x0 + 3 + i, Math.min(yy, prima), x0 + 3 + i, Math.max(yy, prima), col); else pt(x, x0 + 3 + i, yy, col); prima = yy; }
        if (fermo || fase(t) < .3) x.drawImage(CUORE5, x0 + 32, y0 + 2);
        P.scrivi(x, x0 + 39, y0 + 2, String(mo.fc), col, P.F35); P.scrivi(x, x0 + 33, y0 + 8, 'BPM', '#2A9E73', P.F35);
      }
      const h = st.hud; if (!h) return;
      const pelle = h.pelle || '#C78F66';
      if (h.tipo === 'barra' || h.tipo === 'ritmo') {
        const x0 = 3, y0 = PH - 22, w = 100, bx = x0 + 5, by = y0 + 13, bw = w - 10;
        riquadro(x0, y0, w, 19); P.scrivi(x, x0 + 5, y0 + 2, h.nome || '', '#9CC9B5', P.FT);
        if (h.conta) P.scrivi(x, x0 + w - 5 - P.largo(h.conta, P.F35), y0 + 4, h.conta, '#EEF3FF', P.F35);
        ret(x, bx - 1, by - 1, bx + bw, by + 3, INK); ret(x, bx, by, bx + bw - 1, by + 2, '#16233A');
        const o0 = bx + Math.round(h.ok[0] * bw), o1 = bx + Math.round(h.ok[1] * bw) - 1; ret(x, o0, by, o1, by + 2, '#1E7C58'); ret(x, o0, by - 1, o0, by + 3, '#3DF5A6'); ret(x, o1, by - 1, o1, by + 3, '#3DF5A6');
        if (h.tipo === 'barra') { const l = Math.round(Math.max(0, Math.min(1, h.liv)) * bw), dentro = h.liv >= h.ok[0] && h.liv <= h.ok[1]; if (l > 0) { ret(x, bx, by, bx + l - 1, by + 2, dentro ? '#3DF5A6' : '#FF7AB8'); ret(x, bx, by, bx + l - 1, by, dentro ? '#B8FBE0' : '#FFC2DE'); } }
        else { const mx = bx + Math.round(Math.max(0, Math.min(1, h.pos)) * (bw - 1)); ret(x, mx - 1, by - 3, mx + 1, by + 5, INK); ret(x, mx, by - 2, mx, by + 4, h.preso && t - h.preso < .25 ? '#3DF5A6' : '#FFFFFF'); }
      }
      if (h.tipo === 'gamba') {
        const x0 = 3, y0 = PH - 50, hx = x0 + 22, hy = y0 + 36, r = h.theta * Math.PI / 180, L = 40;
        riquadro(x0, y0, 80, 47);
        ret(x, x0 + 4, y0 + 40, x0 + 75, y0 + 41, '#22596A'); ret(x, x0 + 4, y0 + 42, x0 + 75, y0 + 42, '#17414E');
        disco(x, x0 + 8, hy - 1, 3, pelle); tratto(x, x0 + 11, hy, hx, hy, pelle, 5); tratto(x, hx, hy + 1, hx + L, hy + 1, P_SCURA(pelle), 3);
        const ex = hx + L * Math.cos(r), ey = hy - L * Math.sin(r); tratto(x, hx, hy, ex, ey, pelle, 4); tratto(x, ex, ey, ex - 5 * Math.sin(r), ey - 5 * Math.cos(r), pelle, 3);
        if (h.theta > 2) { const n = Math.ceil(h.theta / 6); for (let i = 0; i <= n; i++) { const an = r * i / n; pt(x, Math.round(hx + 15 * Math.cos(an)), Math.round(hy - 15 * Math.sin(an)), '#3DF5A6'); } }
        { const col = h.dolore ? '#FF7AB8' : '#EEF3FF', gx = P.scrivi(x, x0 + 5, y0 + 4, String(Math.round(h.theta)), col, P.F57); ret(x, gx, y0 + 4, gx + 2, y0 + 6, col); pt(x, gx + 1, y0 + 5, '#07100E'); }
      }
      if (h.tipo === 'martello') {
        const x0 = 3, y0 = PH - 50, kx = x0 + 40, ky = y0 + 13, c = h.calcio * Math.PI / 180, an = h.ang * Math.PI / 180, px0 = x0 + 64, py0 = y0 + 3, vx = -18, vy = 16;
        riquadro(x0, y0, 80, 47);
        ret(x, x0 + 4, ky + 4, kx - 6, ky + 6, '#22596A'); ret(x, x0 + 4, ky + 7, kx - 6, ky + 7, '#17414E');
        tratto(x, x0 + 8, ky, kx, ky, pelle, 6); const sx2 = kx + 21 * Math.sin(c), sy2 = ky + 21 * Math.cos(c); tratto(x, kx, ky + 1, sx2, sy2, pelle, 5); disco(x, kx, ky, 3, pelle);
        tratto(x, sx2, sy2, sx2 + 5 * Math.cos(c), sy2 - 5 * Math.sin(c), pelle, 4); pt(x, kx - 1, ky - 1, P_SCURA(pelle));
        ret(x, kx + 3, ky + 5, kx + 4, ky + 6, '#3DF5A6');
        const hx2 = px0 + vx * Math.cos(an) - vy * Math.sin(an), hy2 = py0 + vx * Math.sin(an) + vy * Math.cos(an);
        tratto(x, px0, py0, hx2, hy2, '#B8C1CC', 1); disco(x, Math.round(hx2), Math.round(hy2), 3, INK); disco(x, Math.round(hx2), Math.round(hy2), 2, '#E2574C'); pt(x, Math.round(hx2) - 1, Math.round(hy2) - 1, '#FF9A90');
        P.scrivi(x, x0 + 5, y0 + 34, h.lato || '', '#EEF3FF', P.FT);
      }
      if (h.tipo === 'onda') {
        const x0 = 3, y0 = PH - 26, w = 100;
        riquadro(x0, y0, w, 23); P.scrivi(x, x0 + 5, y0 + 3, (h.nome || 'Tocca un punto').toUpperCase(), '#9CC9B5', P.F35);
        if (h.conta) P.scrivi(x, x0 + w - 5 - P.largo(h.conta, P.F35), y0 + 3, h.conta, '#EEF3FF', P.F35);
        ret(x, x0 + 4, y0 + 15, x0 + w - 5, y0 + 15, '#12332A');
        if (h.onda) for (let i = 0; i < w - 8; i++) { const v = fermo ? 0 : h.onda(t - (w - 9 - i) * .02), yy = Math.round(Math.max(-6, Math.min(6, v * 6))); if (yy) ret(x, x0 + 4 + i, y0 + 15 - Math.max(0, yy), x0 + 4 + i, y0 + 15 - Math.min(0, yy), h.zitto ? '#2A9E73' : '#3DF5A6'); else pt(x, x0 + 4 + i, y0 + 15, '#3DF5A6'); }
      }
    }
    const P_SCURA = c => mix(c, '#2A1408', .3);

    // la sala d'attesa: tre pazienti seduti, il numero che chiama (la scena si compone solo quando cambia chi aspetta)
    let attesaK = null, attesaTela = null;
    function attesa(t) {
      const S = stanzaAttesa(), fermo = ridotto(), coda = (st.coda || []).slice(0, 3);
      const sag = coda.map(q => { const k = ['attesa', q.p.id, q.p.espr || ''].join('|'), c = pronte.get(k); if (!c && !tele.has(k)) vett(k, () => busto(q.p, q.a, q.p.espr || 'neutro'), [200, 78, 240, 208], 60, 52, 4).then(rifai).catch(() => {}); return c || null; });
      const k = coda.map((q, i) => q.p.id + '.' + (q.p.espr || '') + '.' + (sag[i] ? 1 : 0)).join('|');
      if (attesaK !== k || !attesaTela) {
        attesaTela = P.nuova(PW, AH); const y = attesaTela.getContext('2d'); attesaK = k;
        y.drawImage(S.dietro, 0, 0); sag.forEach((c, i) => { if (c) y.drawImage(c, S.sedie[i] - 15, 5); }); y.drawImage(S.davanti, 0, 0);
        P.buio(y, (i, j) => Math.max(0, Math.pow((i - 96) / 104, 2) + Math.pow((j - 30) / 40, 2) - .8) * 1.5, .5, [0, 0, PW - 1, AH - 1]);
      }
      x.drawImage(attesaTela, 0, 0);
      const n = String(st.numero == null ? '' : st.numero).padStart(2, '0'), acceso = fermo || (Math.floor(t * 1.2) % 5) !== 4;
      P.scrivi(x, 155, 10, 'N', '#7A1F33', P.F35); if (acceso) P.scrivi(x, 186 - P.largo(n, P.F57) - 3, 10, n, '#FF4D6A', P.F57);
    }
    function disegna(t) {
      if (st.modo === 'studio') studio(t); else if (st.modo === 'sala' && st.p) sala(t); else if (st.modo === 'attesa') attesa(t); else ret(x, 0, 0, T.largo() - 1, T.alto() - 1, '#0D1424');
      T.mostra();
    }
    function giro(tms) {
      raf = 0; if (!dove.isConnected) return;
      const t = tms / 1000, svelto = st.da || st.arnesi.length || st.hud || st.scritte.length || st.fumetti.length || st.parla, tic = Math.floor(t * (svelto ? 60 : 10));
      if (sporco || tic !== ultimo) { ultimo = tic; sporco = false; disegna(t); }
      raf = requestAnimationFrame(giro);
    }
    const parti = () => { if (!raf && dove.isConnected) raf = requestAnimationFrame(giro); };
    const misura = () => { if (dove.isConnected) { T.misura(); rifai(); } };
    window.addEventListener('resize', misura);
    document.addEventListener('cortex:schermo', () => setTimeout(misura, 80));
    // dal tocco al corpo del paziente
    function corpoIn(ev) { const q = T.punto(ev), c = camOra(ora()), wx = c.x + q.x * UP / c.z, wy = c.y + q.y * UP / c.z; return [(wx - st.m.tx) / st.m.k, (wy - DY - st.m.ty) / st.m.k]; }
    dove.addEventListener('pointermove', ev => { if (st.modo !== 'sala' || st.gioco || ev.pointerType === 'touch') return; const z = zonaIn(...corpoIn(ev)); if (z !== st.sopra) { st.sopra = z; T.canvas.style.cursor = z ? 'pointer' : ''; rifai(); } });
    dove.addEventListener('pointerleave', () => { if (st.sopra) { st.sopra = ''; T.canvas.style.cursor = ''; rifai(); } });
    dove.addEventListener('click', ev => { if (st.modo !== 'sala' || st.gioco) return; const z = zonaIn(...corpoIn(ev)); if (z && st.suZona) st.suZona(z); });

    return {
      nodo: dove, tela: T, st,
      metti(nodo, nome) { if (dove.parentNode !== nodo) nodo.insertBefore(dove, nodo.firstChild); if (nome) T.canvas.setAttribute('aria-label', nome); T.misura(); rifai(); parti(); },
      // la striscia della sala d'attesa: coda = [{ p, a }], numero = la cifra sul tabellone
      attesa(coda, numero) { Object.assign(st, { modo: 'attesa', coda: coda || [], numero, p: null, hud: null, tempo: null, monitor: null, arnesi: [], da: null }); T.taglia(PW, AH); T.canvas.style.cursor = ''; rifai(); parti(); },
      studio(p, a, espr) { T.taglia(PW, PH); Object.assign(st, { modo: 'studio', p, a, espr: espr || 'neutro', m: null, arnesi: [], punti: [], scritte: [], fumetti: [], fosse: [], segnali: [], hud: null, tempo: null, monitor: null, gioco: false, sopra: '', da: null }); T.canvas.style.cursor = ''; bustoA(false, false); bustoA(true, false); rifai(); parti(); },
      sala(p, a, opz) {
        T.taglia(PW, PH);
        const stessa = st.modo === 'sala' && st.p === p;
        Object.assign(st, { modo: 'sala', p, a, m: misure(p), gen: !!(opz && opz.gen), arnesi: [], punti: [], scritte: [], fumetti: [], hud: null, gioco: false, sopra: '', parla: false });
        if (!stessa) Object.assign(st, { cam: { z: 1, x: 0, y: 0 }, da: null, fosse: [], segnali: [], regione: '', monitor: null });
        corpoA(1); rifai(); parti();
      },
      camera(r, subito) {
        if (st.modo !== 'sala') return;
        const nuova = r ? inquadra(st.p, r) : { z: 1, x: 0, y: 0 }, t = ora(), adesso = camOra(t);
        if (nuova.z === st.cam.z && nuova.x === st.cam.x && nuova.y === st.cam.y) { if (subito) st.da = null; return; }
        st.da = subito || ridotto() ? null : { z: adesso.z, x: adesso.x, y: adesso.y }; st.t0 = t; st.cam = nuova; corpoA(nuova.z); rifai();
      },
      vicina: () => st.cam.z > 1,
      regione(r) { st.regione = r || ''; rifai(); },
      segnali(l) { st.segnali = l || []; rifai(); },
      fissi(si) { st.gen = !!si; if (st.modo === 'sala') { corpoA(st.cam.z); corpoA(1); } rifai(); },
      tempo(restano, totale) { st.tempo = restano == null ? null : { restano, totale }; rifai(); },
      monitor(mo) { st.monitor = mo || null; rifai(); },
      parla(si) { st.parla = !!si; rifai(); },
      espressione(e) { if (st.modo === 'studio' && st.espr !== e) { st.espr = e; bustoA(false, false); rifai(); } },
      // la mano entra, fa la manovra ed esce; la promessa si chiude quando il reperto e' pronto
      manovra(mv) { if (st.modo !== 'sala' || ridotto()) return Promise.resolve(); st.arnesi.push({ tipo: ARNESI[mv.s] ? mv.s : 'mano', x: mv.x, y: mv.y, nato: ora(), auto: true, posa: {} }); pezziDi(ARNESI[mv.s] ? mv.s : 'mano', st.cam.z); rifai(); return new Promise(fatto => setTimeout(fatto, 900)); },
      scritta(bx, by, testo, positivo) { st.scritte.push({ x: bx, y: by, testo, nato: ora(), col: positivo ? '#FF4D9D' : '#EEF3FF', ink: positivo ? '#FFFFFF' : '#16203A' }); rifai(); },
      fumetto(testo) { st.fumetti = [{ testo, nato: ora() }]; rifai(); },
      fossa(bx, by) { st.fosse.push({ x: bx, y: by, nato: ora() }); rifai(); },
      // per i minigiochi: uno strumento che resta sulla scena finche' serve
      strumento(tipo, bx, by) {
        const a = { tipo: ARNESI[tipo] ? tipo : 'mano', x: bx, y: by, nato: ora(), auto: false, posa: {}, onde: false }; st.arnesi.push(a); pezziDi(a.tipo, st.cam.z); rifai();
        return { sposta(x2, y2) { a.x = x2; a.y = y2; rifai(); }, posa(dx, dy, rot) { a.posa = { dx: dx || 0, dy: dy || 0, rot: rot || 0 }; rifai(); }, onde(si) { a.onde = !!si; rifai(); }, via() { const i = st.arnesi.indexOf(a); if (i >= 0) st.arnesi.splice(i, 1); rifai(); } };
      },
      punti(l) { st.punti = (l || []).map(q => ({ x: q[0], y: q[1], stato: '' })); rifai(); return st.punti; },
      // il punto d'ascolto sotto il tocco (-1 se non ce n'e')
      puntoIn(ev) { if (!st.punti.length) return -1; const [bx, by] = corpoIn(ev); let meglio = -1, d0 = 22 / Math.sqrt(st.m.k); st.punti.forEach((q, i) => { const d = Math.hypot(q.x - bx, q.y - by); if (d < d0) { d0 = d; meglio = i; } }); return meglio; },
      gioco(si) { st.gioco = !!si; st.sopra = ''; T.canvas.style.cursor = ''; if (!si) { st.hud = null; st.punti = []; } rifai(); },
      hud(h) { st.hud = h || null; rifai(); },
      suZona(fa) { st.suZona = fa; },
      ferma() { st.modo = ''; st.p = null; if (dove.parentNode) dove.parentNode.removeChild(dove); },
      // per le prove: la scena cosi' com'e', e una promessa che si chiude quando le sagome chieste sono pronte
      pronto: () => Promise.all([...tele.values()].map(pr => pr.catch(() => null))).then(() => { disegna(ora()); return true; }),
      foto: () => { disegna(ora()); return T.piccola.toDataURL(); }
    };
  }

  /* ---------- i minigiochi delle manovre ----------
     Alcune manovre si fanno con le mani: si tiene premuto e si lascia (Blumberg, fossetta, Murphy, Lasègue), si batte a tempo
     (percussione, Giordano), si colpisce il tendine al momento giusto (riflessi), si appoggia il fonendoscopio sui punti e si ascolta.
     Si gioca con la barra spaziatrice, con il mouse o con il dito (sul pulsante grande o sulla scena). Ogni minigioco si puo' fare
     in automatico o annullare. L'esito del minigioco non cambia il reperto: cambia come lo si scopre, e quanto tempo costa. Una manovra
     riuscita al primo colpo, senza errori, non costa minuti (esito 'pulita'). Lo strumento con cui si gioca (la barra, il ritmo, l'angolo
     della gamba, il martelletto, la traccia del suono) e' disegnato sul palco, in basso a sinistra. */
  const MINI = { mcburney: 'premi', edemi: 'fossetta', murphy: 'respiro', lasegue: 'gamba', 'torace-perc': 'batti', 'addome-perc': 'batti', ascite: 'batti', giordano: 'colpo',
    'rot-sup': 'martello', 'rot-inf': 'martello', polso: 'polso', polmoni: 'ascolta', cuore: 'ascolta', carotidi: 'ascolta', peristalsi: 'ascolta' };
  // il testo dice davvero una cosa? (scarta «nessun soffio», «senza crepitii», «non rinforzato»)
  function dice(testo, re) {
    const t = String(testo).toLowerCase(), g = new RegExp(re.source, 'g'); let m;
    while ((m = g.exec(t))) { const prima = t.slice(Math.max(0, m.index - 30), m.index); if (!/(nessun|senza|non |niente|né )[^.;,]*$/.test(prima)) return true; }
    return false;
  }
  // il suono di una manovra, dal testo del reperto e dai parametri vitali
  function suonoDi(id, testo, p) {
    const pv = p.pv || {};
    if (id === 'cuore') return { fc: pv.fc || 75, irr: !!pv.irr || dice(testo, /aritmic|irregolar/), s3: dice(testo, /terzo tono|galoppo/), soffio: dice(testo, /soffio/) ? (dice(testo, /olosistolic|continuo/) ? 'olo' : 'eiezione') : '', click: dice(testo, /click/), deboli: dice(testo, /parafonic|ovattat/) };
    if (id === 'polmoni') return { vol: dice(testo, /assente|abolit/) ? .1 : dice(testo, /ridott/) ? .4 : 1, bronchiale: dice(testo, /bronchiale/), crepitii: dice(testo, /rantoli|crepit/), sibili: dice(testo, /sibil/), ronchi: dice(testo, /\bronc(hi|o)\b/) };
    if (id === 'peristalsi') return { ritmo: dice(testo, /assente/) ? 0 : dice(testo, /ridott/) ? 3.5 : dice(testo, /vivac|aumentat/) ? .45 : 1.1 };
    return { fc: pv.fc || 75, irr: !!pv.irr, soffio: dice(testo, /soffio/), continuo: dice(testo, /continuo/) };
  }
  // che cosa si sente, scritto (sottotitoli dei suoni, e per chi ascolta senza audio)
  function sentito(id, s) {
    if (id === 'cuore') return [s.irr ? 'ritmo irregolare' : 'ritmo regolare', s.deboli ? 'toni deboli' : 'S1 e S2', s.s3 ? 'terzo tono' : '', s.soffio ? 'soffio sistolico' : '', s.click ? 'click metallico' : ''].filter(Boolean).join(', ');
    if (id === 'polmoni') return [s.vol < .2 ? 'quasi niente' : s.vol < 1 ? 'murmure ridotto' : s.bronchiale ? 'soffio bronchiale' : 'murmure vescicolare', s.crepitii ? 'crepitii' : '', s.sibili ? 'sibili' : '', s.ronchi ? 'ronchi' : ''].filter(Boolean).join(', ');
    if (id === 'peristalsi') return s.ritmo === 0 ? 'silenzio' : s.ritmo > 2 ? 'gorgoglii rari' : s.ritmo < .6 ? 'gorgoglii frequenti' : 'gorgoglii normali';
    return s.soffio ? 'polso e un soffio' : 'solo il polso';
  }
  // i punti dove appoggiare il fonendoscopio (coordinate del corpo; il lato destro del paziente e' in basso)
  const ASCOLTO = {
    polmoni: [['Apice destro', 160, 192, 'd', 'apice'], ['Base destra', 238, 194, 'd', 'base'], ['Apice sinistro', 160, 128, 's', 'apice'], ['Base sinistra', 238, 126, 's', 'base']],
    cuore: [['Focolaio aortico', 172, 172], ['Focolaio polmonare', 172, 148], ['Focolaio tricuspidale', 214, 156], ['Focolaio mitralico', 226, 140]],
    carotidi: [['Carotide destra', 126, 176], ['Carotide sinistra', 126, 144]],
    peristalsi: [['Quadrante destro', 294, 180], ['Quadrante sinistro', 300, 140]]
  };
  // per i polmoni: in quali punti il reperto e' alterato (lato e zona dette nel testo)
  function puntoAlterato(testo, q) {
    const t = String(testo).toLowerCase();
    if (!q[3]) return true;
    let d = /destr/.test(t), s = /sinistr/.test(t);
    if (/normale a sinistra|a sinistra (è )?normale/.test(t)) s = false;
    if (/normale a destra|a destra (è )?normale/.test(t)) d = false;
    if (/entramb|bilateral|diffus|tutto l/.test(t) || (!d && !s)) d = s = true;
    let b = /\bbas[ei]\b|alla base|alle basi/.test(t), a = /apic|apice/.test(t);
    if (!a && !b) a = b = true;
    return (q[3] === 'd' ? d : s) && (q[4] === 'base' ? b : a);
  }
  const ISTRUZIONI = {
    premi: ['Premi piano e in profondità, poi lascia di colpo.', 'Tieni premuto'],
    fossetta: ['Premi con il pollice sulla caviglia per tre secondi, poi lascia.', 'Tieni premuto'],
    respiro: ['Premi sotto l\'arcata costale destra e tieni premuto mentre il paziente fa un respiro profondo.', 'Tieni premuto'],
    gamba: ['Solleva la gamba tesa tenendo premuto. Lascia appena il paziente sente dolore.', 'Tieni premuto'],
    batti: ['Batti con il dito quando il segno bianco passa nella zona verde: tre colpi.', 'Batti'],
    colpo: ['Un colpo deciso sul fianco: premi quando il segno bianco è nella zona verde.', 'Colpisci'],
    polso: ['Appoggia tre dita sul polso e tieni premuto per otto battiti: guarda se arrivano regolari.', 'Tieni premuto'],
    martello: ['Il martelletto oscilla: premi quando è sopra il tendine. Prima a destra, poi a sinistra.', 'Colpisci'],
    ascolta: ['Appoggia il fonendoscopio sui punti e ascolta. Tocca un punto, o premi il pulsante per passare al prossimo.', 'Prossimo punto']
  };
  const TIENI = { premi: 1, fossetta: 1, respiro: 1, gamba: 1, polso: 1 };
  const tocco = () => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } };
  const ALTOPARLANTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path class="am-onde-audio" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="am-muto" d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  // la traccia di cio' che si sente, per il riquadro sul palco: una funzione del tempo che vale da -1 a 1
  function tracciaDi(id, s) {
    const rumore = t => Math.sin(t * 913.7) * Math.sin(t * 357.1 + 1.3);
    if (id === 'cuore' || id === 'carotidi') {
      const per = 60 / Math.max(30, s.fc || 75), k = s.deboli ? .45 : 1;
      return t => {
        const u = s.irr ? t + .2 * per * Math.sin(t * 2.3) + .15 * per * Math.sin(t * 3.9) : t, ph = ((u % per) + per) % per / per;
        if (id === 'carotidi') return ph < .08 ? rumore(t) * .9 : s.soffio && ph < (s.continuo ? 1 : .34) ? rumore(t) * .4 : 0;
        if (ph < .07) return rumore(t) * k;
        if (s.click && ph > .09 && ph < .11) return .9;
        if (ph < .32) return s.soffio ? rumore(t) * (s.soffio === 'olo' ? .42 : .5 * Math.sin((ph - .07) / .25 * Math.PI)) : 0;
        if (ph < .38) return rumore(t) * .8 * k;
        if (s.s3 && ph > .5 && ph < .55) return rumore(t) * .45;
        return s.soffio === 'olo' && s.continuo ? rumore(t) * .2 : 0;
      };
    }
    if (id === 'polmoni') return t => {
      const ph = ((t % 3.4) + 3.4) % 3.4 / 3.4, insp = ph < .42, v = insp ? Math.sin(ph / .42 * Math.PI) : ph < .9 ? Math.sin((ph - .42) / .48 * Math.PI) * .6 : 0;
      let y = rumore(t) * v * (s.bronchiale ? .8 : .5) * s.vol;
      if (s.crepitii && insp && ph > .22 && Math.sin(t * 61) > .72) y += Math.sign(rumore(t)) * .8;
      if (s.sibili && !insp && ph < .9) y += Math.sin(t * 46) * .55 * v;
      if (s.ronchi && v > .2) y += (Math.sin(t * 15) > 0 ? .45 : -.45) * v;
      return y;
    };
    return t => { if (!s.ritmo) return 0; const per = Math.max(.4, s.ritmo * 1.6), ph = ((t % per) + per) % per; return ph < .34 ? rumore(t * .6) * Math.sin(ph / .34 * Math.PI) * .9 : 0; };
  }

  // gioca il minigioco di una manovra; env: { scena, barra, palco, p, pelle, testo }
  function minigioco(m, env) {
    const tipo = MINI[m.id], p = env.p, testo = env.testo, pos = segno(testo) !== 'norma', palco = env.palco;
    const [istr, tasto] = ISTRUZIONI[tipo], barra = env.barra;
    const widget = tipo === 'ascolta' ? `<div class="am-g-punti">${ASCOLTO[m.id].map((q, i) => `<button type="button" class="am-g-punto" data-pi="${i}">${q[0]}</button>`).join('')}</div><p class="am-g-sente" aria-live="polite"></p>` : '';
    const box = document.createElement('div'); box.className = 'am-mini-in';
    box.innerHTML = `<div class="am-mini-testa"><b>${esc(m.t)}</b><button type="button" class="am-mini-audio" aria-pressed="${!Suoni.muto()}" aria-label="Suono" title="Suono">${ALTOPARLANTE}</button></div>
      <p class="am-mini-come">${istr}</p>${widget ? `<div class="am-mini-gioco">${widget}</div>` : ''}
      <div class="am-mini-azioni"><button type="button" class="am-mini-tasto">${tasto}</button><span><button type="button" class="am-mini-auto">Fai in automatico</button><button type="button" class="am-mini-annulla">Annulla</button></span></div>
      <p class="am-mini-stato" aria-live="polite">${tocco() ? (TIENI[tipo] ? 'Puoi anche tenere il dito sulla scena.' : 'Puoi anche toccare la scena.') : (TIENI[tipo] ? 'Anche con la barra spaziatrice, tenendola premuta.' : 'Anche con la barra spaziatrice.')} Senza errori non costa tempo.</p>`;
    barra.innerHTML = ''; barra.appendChild(box); barra.hidden = false;
    const $b = q => box.querySelector(q), stato = t => { const s = $b('.am-mini-stato'); if (s) s.textContent = t; };
    // la mano (o lo strumento) sulla scena, al punto della manovra, e lo strumento del gioco in basso a sinistra
    palco.gioco(true);
    const strum = palco.strumento(tipo === 'ascolta' ? 'fonendo' : tipo === 'batti' || tipo === 'colpo' ? 'dito' : tipo === 'martello' ? 'martello' : 'mano', m.x, m.y);
    const hud = tipo === 'premi' ? { tipo: 'barra', nome: 'Profondità', ok: [.62, .9], liv: 0 } : tipo === 'fossetta' ? { tipo: 'barra', nome: 'Tempo', ok: [.95, 1], liv: 0 } : tipo === 'respiro' ? { tipo: 'barra', nome: 'Inspirazione', ok: [.95, 1], liv: 0 }
      : tipo === 'gamba' ? { tipo: 'gamba', theta: 0, dolore: false, pelle: env.pelle } : tipo === 'batti' || tipo === 'colpo' ? { tipo: 'ritmo', nome: tipo === 'colpo' ? 'Colpo' : 'Percussione', ok: [.4, .6], pos: .5, conta: '0/' + (tipo === 'colpo' ? 1 : 3), preso: 0 }
      : tipo === 'martello' ? { tipo: 'martello', ang: 0, calcio: 0, lato: 'destra', pelle: env.pelle } : tipo === 'polso' ? { tipo: 'onda', nome: 'Polso radiale', onda: null, zitto: true, conta: '0/8' } : { tipo: 'onda', nome: '', onda: null, zitto: true };
    palco.hud(hud);
    const reazione = t => palco.fumetto(t);
    return new Promise(risolvi => {
      let giu = false, finito = false, raf = 0, prima = performance.now(), ora = 0, ferma = null, errori = 0;
      const st = { d: 0, c: 0, h: 0, theta: 0, dolore: false, colpi: 0, lato: 0, punto: -1, sentiti: {}, blocco: false };
      const angDolore = pos ? (+(/(\d{2})\s*°/.exec(testo) || [])[1] || 40) : 0;
      const punti = tipo === 'ascolta' ? palco.punti(ASCOLTO[m.id].map(q => [q[1], q[2]])) : [];
      const sbaglio = t => { errori++; stato(t); };
      const fcPolso = Math.max(35, (p.pv || {}).fc || 75), irrPolso = !!(p.pv || {}).irr, perPolso = 60 / fcPolso;
      const fasePolso = tt => { const u = irrPolso ? tt + .24 * perPolso * Math.sin(tt * 2.3) + .18 * perPolso * Math.sin(tt * 3.9) : tt; return ((u % perPolso) + perPolso) % perPolso / perPolso; };
      let fasePrima = 0;
      // la traccia sul palco scorre con l'orologio del palco (secondi dall'apertura della pagina): i battiti si contano sullo stesso orologio
      if (tipo === 'polso') hud.onda = tt => { if (!giu) return 0; const ph = fasePolso(tt); return ph < .14 ? Math.sin(ph / .14 * Math.PI / 2) : ph < .5 ? Math.max(0, 1 - (ph - .14) / .36) * (ph > .28 && ph < .36 ? .7 : 1) : 0; };
      function fine(esito) {
        if (finito) return; finito = true;
        cancelAnimationFrame(raf); if (ferma) ferma();
        document.removeEventListener('keydown', tastiera, true); document.removeEventListener('keyup', tastiera, true);
        env.scena.removeEventListener('pointerdown', suScena); window.removeEventListener('pointerup', su); window.removeEventListener('pointercancel', su);
        env.scena.classList.remove('am-in-gioco');
        const chiudi = () => { if (box.parentNode === barra) { barra.hidden = true; barra.innerHTML = ''; } strum.via(); palco.gioco(false); risolvi(esito); };
        if (esito === 'fatto' || esito === 'pulita') setTimeout(chiudi, 900); else chiudi();
      }
      const vinto = t => { if (t) stato(t + (errori ? '' : ' Manovra pulita: non costa tempo.')); else if (!errori) stato('Manovra pulita: non costa tempo.'); box.classList.add('vinto'); strum.posa(0, 0, 0); fine(errori ? 'fatto' : 'pulita'); };
      // premere e lasciare: tastiera, pulsante, scena
      function giuOra() {
        if (finito || giu) return; giu = true; box.classList.add('giu');
        if (tipo === 'batti' || tipo === 'colpo') batti();
        else if (tipo === 'martello') colpisci();
        else if (tipo === 'ascolta') ascolta(st.punto + 1 < ASCOLTO[m.id].length ? st.punto + 1 : ASCOLTO[m.id].findIndex((q, i) => !st.sentiti[i]));
      }
      function su() {
        if (!giu) return; giu = false; box.classList.remove('giu');
        if (finito) return;
        if (tipo === 'premi') { if (st.blocco) { st.blocco = false; st.d = 0; return; } if (st.d >= .62 && st.d <= .9) { if (pos) reazione('Ahi!'); vinto(pos ? 'Dolore quando lasci: il segno è positivo.' : 'Nessun dolore quando lasci.'); } else if (st.d > 0) { sbaglio('Troppo poco in profondità: arriva nella zona verde e poi lascia.'); st.d = 0; } }
        if (tipo === 'fossetta') { if (st.c >= 1) { if (pos) palco.fossa(m.x, m.y); vinto(pos ? 'Resta la fossetta: c\'è edema.' : 'La pelle torna subito liscia: niente edema.'); } else if (st.c > 0) { sbaglio('Troppo presto: tieni premuto per tre secondi.'); st.c = 0; } }
        if (tipo === 'respiro') { if (!finito && st.h > 0) { sbaglio('Hai lasciato troppo presto: tieni premuto per tutto il respiro.'); st.h = 0; } }
        if (tipo === 'gamba') { if (st.dolore) vinto(`Dolore a ${angDolore}°: Lasègue positivo.`); else if (st.theta > 0) { sbaglio('Il paziente non sente dolore: continua a sollevare.'); } }
        if (tipo === 'polso' && st.colpi > 0 && st.colpi < 8) { sbaglio('Hai tolto le dita troppo presto: tieni premuto per otto battiti.'); st.colpi = 0; hud.conta = '0/8'; }
      }
      function tastiera(ev) {
        if (finito) return;
        if (ev.key === 'Escape' && ev.type === 'keydown') { ev.preventDefault(); fine('annulla'); return; }
        if (ev.code !== 'Space' && ev.key !== ' ') return;
        const dove = ev.target; if (dove && dove.closest && dove.closest('.am-mini-in') && dove.closest('button') && !dove.classList.contains('am-mini-tasto')) return;
        ev.preventDefault(); ev.stopPropagation();
        if (ev.type === 'keydown') { if (!ev.repeat) giuOra(); } else su();
      }
      function suScena(ev) {
        if (ev.target.closest && ev.target.closest('.am-sopra')) return;
        ev.preventDefault();
        if (tipo === 'ascolta') { const i = palco.puntoIn(ev); if (i >= 0) { ascolta(i); return; } }
        giuOra();
      }
      document.addEventListener('keydown', tastiera, true); document.addEventListener('keyup', tastiera, true);
      env.scena.classList.add('am-in-gioco'); env.scena.addEventListener('pointerdown', suScena); window.addEventListener('pointerup', su); window.addEventListener('pointercancel', su);
      box.addEventListener('pointerdown', ev => { const b = ev.target.closest('.am-mini-tasto'); if (b) { ev.preventDefault(); try { b.setPointerCapture(ev.pointerId); } catch (e) {} giuOra(); } });
      box.addEventListener('click', ev => {
        const t = ev.target;
        if (t.closest('.am-mini-tasto')) { if (ev.detail === 0) { giuOra(); su(); } return; }      // con la tastiera (Invio) il pulsante «clicca» senza pointerdown
        if (t.closest('.am-mini-auto')) return fine('auto');
        if (t.closest('.am-mini-annulla')) return fine('annulla');
        const a = t.closest('.am-mini-audio'); if (a) { Suoni.imposta(!Suoni.muto()); a.setAttribute('aria-pressed', String(!Suoni.muto())); if (Suoni.muto() && ferma) { ferma(); ferma = null; } return; }
        const pu = t.closest('.am-g-punto'); if (pu) ascolta(+pu.dataset.pi);
      });
      // battere a tempo
      const tipoPerc = n => m.id === 'torace-perc' ? (dice(testo, /iperfon|timpanis/) ? 'iper' : dice(testo, /ottus|ipofon/) ? 'ottuso' : 'chiaro')
        : m.id === 'addome-perc' ? (dice(testo, /ottus/) ? 'ottuso' : 'timpanico') : m.id === 'ascite' ? (pos && n > 0 ? 'ottuso' : 'timpanico') : 'ottuso';
      const NOMI_SUONO = { chiaro: 'suono chiaro', iper: 'suono iperfonetico, vuoto', ottuso: 'suono ottuso, sordo', timpanico: 'suono timpanico' };
      function batti() {
        const x = .5 + .46 * Math.sin(ora * 2.7), dentro = Math.abs(x - .5) < .1, serve = tipo === 'colpo' ? 1 : 3;
        strum.posa(0, 7, 0); setTimeout(() => { if (!finito) strum.posa(0, 0, 0); }, 110);
        if (!dentro) { sbaglio('Fuori tempo: aspetta che il segno sia nella zona verde.'); return; }
        const s = tipoPerc(st.colpi); Suoni.percussione(s); st.colpi++;
        hud.conta = st.colpi + '/' + serve; hud.preso = performance.now() / 1000;
        if (tipo === 'colpo') { if (pos) reazione('Ahi!'); return vinto(pos ? 'Dolore al colpo: la manovra è positiva.' : 'Nessun dolore al colpo.'); }
        stato(NOMI_SUONO[s] + (st.colpi < serve ? '. Ancora ' + (serve - st.colpi) + '.' : '.'));
        if (st.colpi >= serve) vinto(NOMI_SUONO[s].charAt(0).toUpperCase() + NOMI_SUONO[s].slice(1) + '.');
      }
      // i riflessi: ampiezza della risposta per lato, dal testo
      function ampiezza(lato) {
        const t = String(testo).toLowerCase(), qui = lato === 'd' ? /destr/ : /sinistr/, li = lato === 'd' ? /sinistr/ : /destr/;
        const vale = !(li.test(t) && !qui.test(t)) || /bilateral|entramb/.test(t);
        if (!vale || segno(testo) === 'norma') return 1;
        return dice(t, /assent|abolit/) ? 0 : dice(t, /ridott|ipoevocab|debol/) ? .35 : dice(t, /vivac|clono|iperevocab/) ? 1.6 : 1;
      }
      function colpisci() {
        const phi = Math.sin(ora * 2.4) * 40;
        if (Math.abs(phi) > 8) { sbaglio('Hai colpito fuori dal tendine: aspetta che il martelletto sia giù.'); return; }
        const lato = st.lato === 0 ? 'd' : 's', a = ampiezza(lato);
        strum.posa(0, 0, -14); setTimeout(() => { if (!finito) strum.posa(0, 0, 0); }, 160);
        hud.calcio = a * 30; setTimeout(() => { hud.calcio = 0; }, 380);
        const descr = a === 0 ? 'nessuna risposta' : a < .6 ? 'risposta debole' : a > 1.2 ? 'risposta vivace' : 'risposta normale';
        st.lato++;
        hud.lato = st.lato < 2 ? 'sinistra' : 'fatto';
        if (st.lato >= 2) return vinto(`A sinistra: ${descr}.`);
        stato(`A destra: ${descr}. Ora a sinistra.`);
      }
      // ascoltare: lo strumento va sul punto e si sente il suono (con i sottotitoli e la traccia)
      function ascolta(i) {
        const q = ASCOLTO[m.id][i]; if (!q || finito) return;
        if (ferma) { ferma(); ferma = null; }
        st.punto = i;
        strum.sposta(q[1], q[2]); strum.onde(true);
        box.querySelectorAll('.am-g-punto').forEach((b, k) => b.classList.toggle('su', k === i));
        punti.forEach((c, k) => { if (c.stato !== 'fatto') c.stato = k === i ? 'su' : ''; });
        const alterato = segno(testo) !== 'norma' && puntoAlterato(testo, q), s = alterato ? suonoDi(m.id, testo, p) : suonoDi(m.id, normale(m, p), p);
        const durata = m.id === 'polmoni' ? 3.4 : 2.6;
        ferma = m.id === 'cuore' ? Suoni.cuore(s, durata) : m.id === 'polmoni' ? Suoni.respiro(s, durata) : m.id === 'peristalsi' ? Suoni.intestino(s, durata) : Suoni.carotide(s, durata);
        const sente = $b('.am-g-sente'); if (sente) sente.textContent = q[0] + ': ' + sentito(m.id, s) + '.';
        hud.nome = q[0]; hud.onda = tracciaDi(m.id, s); hud.zitto = false;
        box.classList.add('ascolta');
        const io = i;
        setTimeout(() => {
          if (finito || st.punto !== io) return;
          st.sentiti[io] = true; box.classList.remove('ascolta'); strum.onde(false); hud.zitto = true;
          const b = box.querySelectorAll('.am-g-punto')[io]; if (b) b.classList.add('fatto');
          if (punti[io]) punti[io].stato = 'fatto';
          if (ASCOLTO[m.id].every((x, k) => st.sentiti[k])) vinto('Hai ascoltato tutti i punti.');
        }, Suoni.muto() ? 1100 : durata * 1000);
      }
      if (tipo === 'ascolta') strum.sposta(ASCOLTO[m.id][0][1], ASCOLTO[m.id][0][2]);
      // il tempo che scorre
      function giro(t) {
        if (finito) return;
        const dt = Math.min(.05, (t - prima) / 1000); prima = t; ora += dt;
        if (tipo === 'premi') {
          if (giu && !st.blocco) { st.d += dt * .42; if (st.d > 1) { st.blocco = true; st.d = 0; sbaglio('Troppo forte: il paziente si irrigidisce. Lascia e riprova più piano.'); } }
          hud.liv = st.d; strum.posa(0, st.d * 8, 0);
        } else if (tipo === 'fossetta') {
          if (giu) { st.c = Math.min(1, st.c + dt / 3); if (st.c >= 1) stato('Ora lascia.'); }
          hud.liv = st.c; strum.posa(0, giu ? 4 + st.c * 3 : 0, 0);
        } else if (tipo === 'respiro') {
          if (giu) {
            st.h += dt; const insp = Math.max(0, (st.h - .5) / 2); hud.liv = insp;
            if (st.h > .5 && st.h - dt <= .5) stato('Respiri profondamente…');
            if (pos && insp >= .45) { reazione('Ahi!'); return vinto('Blocca il respiro per il dolore: Murphy positivo.'); }
            if (!pos && insp >= 1) return vinto('Inspira fino in fondo, senza dolore.');
          } else hud.liv = 0;
          strum.posa(0, giu ? 5 : 0, 0);
        } else if (tipo === 'gamba') {
          if (giu) {
            st.theta = Math.min(85, st.theta + dt * 24);
            if (pos && !st.dolore && st.theta >= angDolore) { st.dolore = true; reazione('Ahi! Mi scende giù per la gamba!'); stato('Dolore! Lascia subito.'); }
            if (st.dolore && st.theta >= angDolore + 14) { st.dolore = false; st.theta = 0; sbaglio('Troppo in alto: fermati al primo dolore. Riprova.'); }
            if (!pos && st.theta >= 80) return vinto('Arrivi a 80° senza dolore: Lasègue negativo.');
          }
          hud.theta = st.theta; hud.dolore = st.dolore; strum.posa(0, giu ? -4 : 0, 0);
        } else if (tipo === 'polso') {
          const ph = fasePolso(t / 1000);
          if (giu && ph < fasePrima) { st.colpi++; hud.conta = st.colpi + '/8'; if (st.colpi >= 8) return vinto(irrPolso ? `Polso aritmico: i battiti arrivano a intervalli diversi, circa ${fcPolso} al minuto.` : `Polso ritmico, circa ${fcPolso} al minuto.`); }
          fasePrima = ph; hud.zitto = !giu; strum.posa(0, giu ? 3 : 0, 0);
        } else if (tipo === 'batti' || tipo === 'colpo') hud.pos = .5 + .46 * Math.sin(ora * 2.7);
        else if (tipo === 'martello') hud.ang = Math.sin(ora * 2.4) * 40;
        raf = requestAnimationFrame(giro);
      }
      raf = requestAnimationFrame(giro);
      const t0 = $b('.am-mini-tasto'); if (t0) { try { t0.focus({ preventScroll: true }); } catch (e) {} }
    });
  }

  /* ---------- piccole icone degli strumenti, per gli elenchi ---------- */
  const ICONE = {
    occhio: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
    mano: '<path d="M7 12V6.5a1.5 1.5 0 0 1 3 0V11m0-5.5V4.5a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0v5.5m0-3a1.5 1.5 0 0 1 3 0V14c0 4-2.7 7-6.5 7S7 18.5 5.5 16L3.6 12.8a1.5 1.5 0 0 1 2.5-1.6L7 12.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    dito: '<path d="M4 14h16M12 4v6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M8 18l4-4 4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    fonendo: '<path d="M6 3v6a5 5 0 0 0 10 0V3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M11 14v2a4 4 0 0 0 8 0v-2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="19" cy="11.5" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/>',
    luce: '<path d="M14 4l6 6-8 8-6-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M6 12l-3 3M9 15l-3 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    martello: '<path d="M14 3l7 7-3 3-7-7z" fill="currentColor"/><path d="M12 9L3 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    diapason: '<path d="M9 3v8a3 3 0 0 0 6 0V3M12 14v7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    neuro: '<path d="M12 3v9m0 0l-4 4m4-4l4 4M7 21h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    parola: '<path d="M4 5h16v10H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 10h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  };
  const icona = s => `<svg class="am-ico" viewBox="0 0 24 24" aria-hidden="true">${ICONE[s] || ICONE.occhio}</svg>`;
  const genere = (t, p) => String(t).replace(/@/g, p.s === 'f' ? 'a' : 'o');
  const valido = p => p && p.id && p.c && p.nome && (p.s === 'm' || p.s === 'f') && +p.eta > 0 && typeof p.motivo === 'string' && Array.isArray(p.dx) && p.dx.length >= 3 && Array.isArray(p.es) && p.es.some(x => /^\+/.test(x)) && Array.isArray(p.tx) && p.tx.length >= 2 && p.eo && typeof p.eo === 'object';
  // le voci dell'indice hanno solo quello che serve prima della visita
  const daIndice = p => p && p.id && p.c && p.nome && (p.s === 'm' || p.s === 'f') && +p.eta > 0;
  const vitali = (p, eta) => {
    const v = p.pv || {}, [sis, dia] = String(v.pa || '120/80').split('/').map(Number), bimbo = eta < 13;
    const fcMax = eta < 2 ? 160 : eta < 6 ? 130 : eta < 13 ? 115 : 100, fcMin = eta < 13 ? 70 : 50, frMax = eta < 2 ? 40 : eta < 6 ? 30 : eta < 13 ? 25 : 20;
    const bmi = v.kg && v.cm && !bimbo ? Math.round(v.kg / Math.pow(v.cm / 100, 2) * 10) / 10 : null;
    return [
      { k: 'PA', u: 'mmHg', t: (sis || 120) + '/' + (dia || 80), alto: sis >= (bimbo ? 125 : 140) || dia >= (bimbo ? 82 : 90), basso: sis < (bimbo ? 80 : 95) },
      { k: 'FC', u: v.irr ? 'bpm, aritmica' : 'bpm', t: v.fc || 75, alto: (v.fc || 75) > fcMax, basso: (v.fc || 75) < fcMin, irr: !!v.irr },
      { k: 'FR', u: 'atti/min', t: v.fr || 14, alto: (v.fr || 14) > frMax, basso: false },
      { k: 'SpO₂', u: '%', t: v.sat || 98, alto: false, basso: (v.sat || 98) < 95 },
      { k: 'T', u: '°C', t: String(v.t || 36.6).replace('.', ','), alto: (v.t || 36.6) >= 37.5, basso: (v.t || 36.6) < 35.5 },
      bmi ? { k: 'BMI', u: 'kg/m²', t: String(bmi).replace('.', ','), alto: bmi >= 30, basso: bmi < 18.5 } : { k: 'Peso', u: 'kg', t: v.kg || '—', alto: false, basso: false }
    ];
  };

  function monta(el) {
    el.innerHTML = '<div class="am"><p class="am-attesa">Apro l\'ambulatorio…</p></div>';
    const radice = el.firstChild, $ = q => radice.querySelector(q), $$ = q => [...radice.querySelectorAll(q)];
    // l'indice (ambulatorio-indice.js) ha tutti i pazienti, ma solo nome, eta', aspetto e diagnosi in breve: basta per la sala d'attesa,
    // la scelta dei corsi e lo schedario. I pazienti interi stanno in un file per corso (assets/pazienti/<corso>.js) e si scaricano
    // solo quando un paziente di quel corso entra in visita o torna al controllo.
    const IND = window.CortexIndicePazienti || {}, PAZ = (Array.isArray(IND.p) ? IND.p : []).filter(daIndice), DI = {}, PIENI = {}, presi = {};
    PAZ.forEach(p => { DI[p.id] = p; });
    window.CortexPazienti = window.CortexPazienti || [];
    const CONTROLLI = window.CortexControlli = window.CortexControlli || {};
    let corsi = [], fonte = { modo: 'tutti', anno: null, corsi: [] }, tur = null, v = null, timer = null, scrive = null, occupato = false, ctl = null, attende = 0;
    const corsoDi = slug => corsi.find(c => c.slug === slug) || { slug, titolo: slug, anno: 0, colore: '#5B8CFF' };
    const conPazienti = () => corsi.filter(c => PAZ.some(p => p.c === c.slug));
    const pool = () => PAZ.filter(p => fonte.modo === 'tutti' || (fonte.modo === 'anno' ? corsoDi(p.c).anno === fonte.anno : fonte.corsi.indexOf(p.c) >= 0));
    const ferma = () => { clearTimeout(timer); timer = null; if (scrive) { scrive(true); scrive = null; } };
    const palco = Palco();
    // l'ambulatorio cresce con i pazienti curati (almeno 18 nella visita): quanti ne servono per ogni gradino
    const GRADINI = [[0, 'Ambulatorio di periferia'], [8, 'Studio medico'], [20, 'Studio associato'], [40, 'Poliambulatorio'], [65, 'Casa della salute'], [90, 'Policlinico']];
    function carriera(s) {
      const curati = PAZ.filter(p => +s.voti[p.id] >= 18).length, soglia = k => Math.min(GRADINI[k][0], PAZ.length);
      let i = 0; GRADINI.forEach((g, k) => { if (curati >= soglia(k)) i = k; });
      return { curati, i, nome: GRADINI[i][1], da: soglia(i), poi: i + 1 < GRADINI.length ? { quanti: soglia(i + 1), nome: GRADINI[i + 1][1] } : null };
    }
    // chi aspetta in sala d'attesa: i pazienti del turno lasciato a meta', oppure tre di oggi
    function inAttesa(sospeso) {
      let l = sospeso ? sospeso.ids.slice(+sospeso.i || 0).map(id => DI[id]).filter(Boolean) : [];
      if (l.length < 3) { const rnd = G.casuale(G.semeDa('attesa ' + G.oggi())), tutti = pool().length ? pool() : PAZ; l = l.concat(G.mescola(tutti.slice(), rnd).filter(p => l.indexOf(p) < 0)); }
      return l.slice(0, 3).map(p => ({ p, a: aspetto(p) }));
    }
    // un tocco sul corpo sceglie la regione
    palco.suZona(r => {
      if (!v || v.fase !== 'esame' || occupato) return;
      if (!v.gen) { const b = $('[data-fa="generale"]'); if (b) { b.classList.add('scuoti'); setTimeout(() => b.classList.remove('scuoti'), 500); } return; }
      scegliRegione(r); const box = $('.am-regioni'); if (box && innerWidth <= 820) G.scorri(box, 110);
    });

    /* ---------- la scelta: da quali corsi vengono i pazienti ---------- */
    function scelta(errore) {
      ferma(); v = null; tur = null; palco.ferma(); attende++;
      const s = leggi(), cc = conPazienti(), anni = [];
      cc.forEach(c => { if (anni.indexOf(c.anno) < 0) anni.push(c.anno); }); anni.sort((a, b) => a - b);
      if (s.fonte && typeof s.fonte === 'object') { fonte.modo = ['tutti', 'anno', 'corsi'].indexOf(s.fonte.modo) >= 0 ? s.fonte.modo : 'tutti'; fonte.anno = anni.indexOf(+s.fonte.anno) >= 0 ? +s.fonte.anno : null; fonte.corsi = (Array.isArray(s.fonte.corsi) ? s.fonte.corsi : []).filter(x => cc.some(c => c.slug === x)); }
      if (fonte.anno == null) fonte.anno = anni.length ? anni[0] : null;
      const sospeso = s.turno && Array.isArray(s.turno.ids) && s.turno.ids.length && +s.turno.i < s.turno.ids.length && s.turno.ids.every(id => DI[id]) ? s.turno : null;
      const visti = Object.keys(s.voti).filter(id => DI[id]).length;
      const daControllare = s.controlli && Array.isArray(s.controlli.ids) && s.controlli.ids.length && s.controlli.ids.every(id => DI[id] && DI[id].k) ? s.controlli.ids : null;
      const car = carriera(s);
      radice.innerHTML = `<div class="am-scelta gi-pannello">
        <div class="am-attesa-scena"></div>
        <div class="am-scelta-testa"><div><h2>Il tuo turno in ambulatorio</h2>
          <p>Tre pazienti, uno alla volta: ascolti il loro racconto, raccogli l'anamnesi, li visiti sul lettino e scrivi la ricetta. Il voto è in trentesimi.</p></div></div>
        <div class="am-carriera"><p class="am-carriera-nome"><small>Il tuo ambulatorio</small><b>${esc(car.nome)}</b></p>
          <div class="am-carriera-barra" role="img" aria-label="${car.curati} pazienti curati su ${PAZ.length}"><i style="width:${(car.poi ? Math.max(4, (car.curati - car.da) / Math.max(1, car.poi.quanti - car.da) * 100) : 100).toFixed(1)}%"></i></div>
          <p class="am-carriera-nota">${car.curati} ${car.curati === 1 ? 'paziente curato' : 'pazienti curati'} su ${PAZ.length}${car.poi ? ` · a ${car.poi.quanti} diventa «${esc(car.poi.nome)}»` : ' · hai curato tutti'}${+s.serie >= 2 ? ` · ${s.serie} diagnosi giuste di fila` : ''}</p></div>
        ${errore ? `<p class="am-errore" role="alert">${esc(errore)}</p>` : ''}
        ${sospeso ? `<p class="am-sospeso">Hai un turno lasciato a metà: paziente ${+sospeso.i + 1} di ${sospeso.ids.length}. <button type="button" class="gi-sec" data-fa="riprendi">Riprendilo</button></p>` : ''}
        ${daControllare ? `<p class="am-sospeso am-sospeso-bonus">Livello bonus: ${daControllare.length} pazienti tornano per la visita di controllo, con i referti degli esami. <button type="button" class="gi-sec" data-fa="controlli">Fai le visite</button></p>` : ''}
        <p class="am-domanda-fonte" id="am-fonte-t">Da quali corsi arrivano i pazienti?</p>
        <div class="am-modi" role="radiogroup" aria-labelledby="am-fonte-t">
          ${[['tutti', 'Tutti i corsi'], ['anno', 'Un anno'], ['corsi', 'Scegli i corsi']].map(([k, t]) => `<button type="button" role="radio" data-modo="${k}" aria-checked="${fonte.modo === k}">${t}</button>`).join('')}
        </div>
        <div class="am-fonte">
          ${fonte.modo === 'anno' ? `<div class="am-anni" role="radiogroup" aria-label="Anno">${anni.map(a => `<button type="button" role="radio" data-anno="${a}" aria-checked="${fonte.anno === a}"><b>${nomeAnno(a)}</b><span>${PAZ.filter(p => corsoDi(p.c).anno === a).length} pazienti</span></button>`).join('')}</div>
            <p class="am-nota-anni">I pazienti hanno le malattie dei corsi clinici, dal III anno in poi.</p>` : ''}
          ${fonte.modo === 'corsi' ? anni.map(a => `<div class="am-anno"><h3>${nomeAnno(a)}</h3><div class="am-corsi">${cc.filter(c => c.anno === a).map(c => `<button type="button" class="am-corso" data-slug="${esc(c.slug)}" aria-pressed="${fonte.corsi.indexOf(c.slug) >= 0}" style="--tinta:${esc(c.colore || '#5B8CFF')}"><i aria-hidden="true">${esc(c.sigla || '')}</i><span>${esc(c.titolo)}</span></button>`).join('')}</div></div>`).join('') : ''}
        </div>
        <p class="am-quanti" aria-live="polite"></p>
        <div class="gi-azioni am-via"><button type="button" class="btn-grad" data-fa="apri">Apri l'ambulatorio</button></div>
        <p class="am-nota">Ogni turno nuovo costa una vita; riprendere un turno lasciato a metà è gratis.${visti ? ` Finora hai visitato ${visti} ${visti === 1 ? 'paziente' : 'pazienti'} su ${PAZ.length}${+s.lodi > 0 ? ', con ' + s.lodi + (+s.lodi === 1 ? ' lode' : ' lodi') : ''}.` : ''}</p>
        ${schedario(s, cc, anni)}
      </div>`;
      attesaDi = inAttesa(sospeso);
      palco.metti($('.am-attesa-scena'), 'La sala d\'attesa dell\'ambulatorio');
      contaFonte();
    }
    // lo schedario: tutti i pazienti, corso per corso; quelli gia' visitati hanno il voto migliore e la diagnosi
    function schedario(s, cc, anni) {
      const visti = PAZ.filter(p => s.voti[p.id] != null).length, lodi = s.lodiDi && typeof s.lodiDi === 'object' ? s.lodiDi : {};
      return `<details class="am-schedario"><summary>Lo schedario <small>${visti} su ${PAZ.length}</small></summary>
        ${anni.map(a => cc.filter(c => c.anno === a).map(c => `<div class="am-schedario-corso" style="--tinta:${esc(c.colore || '#5B8CFF')}"><h3>${esc(c.titolo)}</h3><ul>${PAZ.filter(p => p.c === c.slug).map(p => {
          const voto = s.voti[p.id];
          if (voto == null) return '<li class="am-scheda"><b>?</b><span>Mai in visita</span></li>';
          return `<li class="am-scheda vista${lodi[p.id] ? ' lode' : +voto < 18 ? ' no' : ''}"><b>${esc(p.nome)}</b><span>${esc(p.b || '')}</span><em>${lodi[p.id] ? '30 e lode' : +voto < 18 ? 'da rifare' : voto + '/30'}</em></li>`;
        }).join('')}</ul></div>`).join('')).join('')}
      </details>`;
    }
    let attesaDi = [];
    function contaFonte() {
      const n = pool().length, q = $('.am-quanti'), b = $('[data-fa="apri"]'), s = leggi();
      if ($('.am-attesa-scena')) palco.attesa(attesaDi, n);
      const nuovi = pool().filter(p => s.voti[p.id] == null).length;
      if (q) q.textContent = n ? `${n} ${n === 1 ? 'paziente' : 'pazienti'} in sala d'attesa${nuovi < n ? `, ${nuovi} mai ${nuovi === 1 ? 'visitato' : 'visitati'}` : ''}.` : (fonte.modo === 'corsi' ? 'Scegli almeno un corso.' : 'Nessun paziente per questa scelta.');
      if (b) b.disabled = !n;
    }
    function salvaFonte() { cambia(s => { s.fonte = { modo: fonte.modo, anno: fonte.anno, corsi: fonte.corsi.slice() }; }); }

    /* ---------- il turno ---------- */
    function pesca(n) {
      const s = leggi(), lista = G.mescola(pool()), presi = [], usati = {};
      const peso = p => (s.voti[p.id] == null ? 0 : 1 + (+s.voti[p.id] || 0) / 31);
      lista.sort((a, b) => peso(a) - peso(b));
      // prima pazienti mai visti e di corsi diversi, poi gli altri
      lista.forEach(p => { if (presi.length < n && !usati[p.c]) { presi.push(p); usati[p.c] = 1; } });
      lista.forEach(p => { if (presi.length < n && presi.indexOf(p) < 0) presi.push(p); });
      return G.mescola(presi).map(p => p.id);
    }
    // il turno si salva subito: se i file dei pazienti non arrivano, resta da riprendere (gratis)
    function apri(bottone) {
      const ids = pesca(TURNO); if (!ids.length) return;
      if (!G.vita('ambulatorio')) { G.senzaVite(radice, () => scelta()); return; }
      salvaFonte();
      tur = { ids, i: 0, esiti: [] };
      cambia((s, di) => { s.turno = { ids, i: 0, esiti: [] }; di.turni = (+di.turni || 0) + 1; });
      prepara(ids, visita, bottone);
    }
    function riprendi(bottone) {
      const t = leggi().turno; if (!t) return scelta();
      tur = { ids: t.ids.slice(), i: +t.i || 0, esiti: Array.isArray(t.esiti) ? t.esiti.slice() : [] };
      prepara(tur.ids, visita, bottone);
    }

    /* ---------- i pazienti interi: un file per corso, scaricato quando serve ---------- */
    const paziente = id => PIENI[id];
    // prende i pazienti arrivati con i file dei corsi (window.CortexPazienti)
    const accogli = () => window.CortexPazienti.forEach(p => { if (p && DI[p.id] && !PIENI[p.id] && valido(p)) PIENI[p.id] = p; });
    function scarica(slug) {
      if (!presi[slug]) presi[slug] = new Promise((ok, ko) => {
        if ((window.CortexCorsiCaricati || {})[slug]) return ok();
        const el = document.createElement('script'), ver = (IND.v || {})[slug];
        el.src = new URL('assets/pazienti/' + slug + '.js' + (ver ? '?v=' + ver : ''), G.BASE).href;
        el.onload = () => ((window.CortexCorsiCaricati || {})[slug] ? ok() : ko(new Error(slug)));
        el.onerror = () => { el.remove(); ko(new Error(slug)); };
        document.head.appendChild(el);
      }).then(accogli, e => { delete presi[slug]; throw e; });
      return presi[slug];
    }
    // i corsi ancora da scaricare per questi pazienti
    const mancano = ids => { const l = []; ids.forEach(id => { const q = DI[id]; if (q && !PIENI[id] && l.indexOf(q.c) < 0) l.push(q.c); }); return l; };
    const carica = ids => Promise.all(mancano(ids).map(scarica));
    // se i pazienti sono gia' qui si va avanti subito; se no il bottone premuto aspetta i file
    function prepara(ids, poi, bottone) {
      if (!mancano(ids).length) return poi();
      const giro = ++attende;
      $$('button').forEach(b => { b.disabled = true; });
      if (bottone) { bottone.setAttribute('aria-busy', 'true'); bottone.textContent = 'Arrivano i pazienti…'; }
      carica(ids).then(() => { if (giro === attende) poi(); }, () => { if (giro === attende) scelta('Non riesco a scaricare le cartelle dei pazienti: controlla la connessione e riprova.'); });
    }
    // per le prove: subito se i pazienti sono gia' qui, se no dopo averli scaricati
    const quando = (ids, f) => (mancano(ids).length ? carica(ids).then(f) : (f(), Promise.resolve()));

    /* ---------- la visita ---------- */
    function visita() {
      ferma(); occupato = false;
      const p = paziente(tur.ids[tur.i]); if (!p) return scelta();
      const rnd = G.casuale(G.semeNuovo()), ordina = l => G.mescola(l.map((t, i) => ({ t, i })), rnd);
      v = { p, a: aspetto(p), fase: 'colloquio', chiesti: {}, ultima: -1, gen: false, zoom: false, cam: null, aiuti: 0, passi: {}, esclusi: { dx: {}, es: {}, tx: {} }, giro: 0, fatte: {}, pulite: {}, ordine: [], minuti: 0, regione: 'testa',
        dx: ordina(p.dx), es: ordina(p.es), tx: ordina(p.tx), scelte: { dx: null, es: {}, tx: null }, esito: null };
      disegna();
      // il paziente nuovo si vede subito, anche se la pagina era scesa sotto il gioco
      const g = $('.am-gioco'); if (g && g.getBoundingClientRect().top < 60) G.scorri(g, 90);
    }
    const parla = () => v.p.parla || v.p.nome;
    const fatti = () => MANOVRE.filter(m => v.fatte[m.id]);
    const repertoDi = m => (v.p.eo[m.id] != null ? v.p.eo[m.id] : normale(m, v.p));
    const restano = () => MINUTI - v.minuti;

    // il tempo si vede sul palco; qui resta scritto per chi usa un lettore di schermo
    function orologio() {
      return `<span class="am-tempo am-per-lettori${restano() <= 3 ? ' poco' : ''}" role="img" aria-label="Minuti rimasti: ${restano()} su ${MINUTI}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 9v4l3 2M9 2h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><b>${restano()}</b><small>min</small><i style="--q:${(restano() / MINUTI).toFixed(3)}"></i></span>`;
    }
    function disegna() {
      ferma();
      const p = v.p, fase = v.fase;
      radice.innerHTML = `<div class="am-gioco am-fase-${fase}">
        <div class="am-hud">
          <span class="am-biglietto" role="img" aria-label="Paziente ${tur.i + 1} di ${tur.ids.length}"><small>N.</small>${tur.i + 1}<small>/${tur.ids.length}</small></span>
          <span class="am-chi"><b>${esc(p.nome)}</b><span>${p.eta} ${p.eta === 1 ? 'anno' : 'anni'}${fase === 'esito' ? ' · ' + esc(corsoDi(p.c).titolo) : ''}</span></span>
          <button type="button" class="gi-sec am-apri-cartella" data-fa="cartella"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v17H7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 3h6v3H9zM10 11h4M10 15h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Cartella</button>
        </div>
        <div class="am-tavolo">
          <div class="am-lato">
            <div class="am-palco"><div class="am-scena">
              <div class="am-sopra">${fase === 'esame' ? orologio() + '<button type="button" class="am-vista" data-fa="vista" hidden>Corpo intero</button>' : ''}</div></div>
              <div class="am-mini" hidden></div></div>
            <div class="am-appunti">${appunti()}</div>
          </div>
          <div class="am-pannello">${pannello()}</div>
        </div>
        ${fase !== 'esito' ? `<button type="button" class="am-aiuto-fab" data-fa="aiuto"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg><span>Suggerimento</span>${v.aiuti ? `<small>${v.aiuti}</small>` : ''}</button>` : ''}
      </div>`;
      guardaFab();
      palco.metti($('.am-scena'), fase === 'esame' ? p.nome + ' sul lettino, visto dall\'alto' : p.nome + ' alla scrivania, davanti a te');
      if (fase === 'esame') { palco.sala(p, v.a, { gen: v.gen }); palco.tempo(restano(), MINUTI); if (v.gen) palco.monitor(polsoDi(p)); segnali(); segnaRegione(); camera(true); }
      else palco.studio(p, v.a, espressione());
      if (fase === 'colloquio') { const n = $('.am-nuvola-testo'); if (n) battitura(n, v.ultima < 0 ? genere(p.motivo, p) : genere(p.anam[v.ultima][1], p)); }
      if (window.__mostra) mostraGiuste();
    }
    // gli appunti accanto alla scena (sul computer): il quadro che si costruisce
    function appunti() {
      const p = v.p, note = p.anam.filter((d, i) => v.chiesti[i]).map(d => d[2]).filter(Boolean), pos = fatti().filter(m => segno(repertoDi(m)) !== 'norma');
      return `<p class="am-appunti-t">Appunti della visita</p>
        <p><b>Motivo.</b> ${esc(p.sint || '')}</p>
        ${note.length ? `<ul>${note.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p class="am-piccolo">Le risposte dell\'anamnesi finiscono qui.</p>'}
        ${v.gen ? `<p class="am-appunti-cv">${vitali(p, p.eta).map(x => `<span class="am-cv${x.alto || x.basso ? ' fuori' : ''}">${x.k} ${esc(String(x.t))}</span>`).join('')}</p>` : ''}
        ${pos.length ? `<ul class="am-appunti-pos">${pos.map(m => `<li><b>${esc(m.t)}.</b> ${esc(pulito(repertoDi(m)))}</li>`).join('')}</ul>` : ''}`;
    }
    function aggiornaAppunti() { const a = $('.am-appunti'); if (a) { a.innerHTML = appunti(); a.scrollTop = a.scrollHeight; } }
    // la camera sul lettino: con una regione scelta si avvicina, «Corpo intero» torna indietro
    function camera(subito) {
      if (!v) return;
      palco.camera(v.zoom ? v.regione : null, subito);
      const b = $('.am-vista'); if (b) b.hidden = !palco.vicina();
    }
    // per il monitor sul palco: la frequenza del polso, se e' regolare e se e' fuori norma
    const polsoDi = p => { const x = vitali(p, p.eta)[1]; return { fc: +x.t || 75, irr: !!x.irr, fuori: !!(x.alto || x.basso) }; };
    function espressione() {
      if (v.fase === 'esito' && v.esito) return v.esito.voto >= 27 ? 'sorriso' : v.esito.voto >= 18 ? 'neutro' : 'ansia';
      return v.p.espr || 'neutro';
    }
    function pannello() {
      const p = v.p;
      if (v.fase === 'colloquio') {
        const ultima = v.ultima >= 0 ? p.anam[v.ultima] : null, dom = ultima ? genere(DOMANDE[ultima[0]] || ultima[0], p) : '';
        return `<div class="am-dialogo"><p class="am-parla">${esc(parla())}</p>
          ${dom ? `<p class="am-tua">${esc(dom)}</p>` : ''}
          <blockquote class="am-nuvola" tabindex="0"><p class="am-nuvola-testo"></p></blockquote></div>
          <p class="am-titoletto">Anamnesi <small>${Object.keys(v.chiesti).length}/${p.anam.length} domande</small></p>
          <div class="am-domande">${p.anam.map((d, i) => `<button type="button" class="am-domanda${v.chiesti[i] ? ' fatta' : ''}" data-d="${i}" aria-pressed="${v.ultima === i}"><b>${esc(ETICHETTA[d[0]] || d[3] || 'Domanda')}</b><span>${esc(genere(DOMANDE[d[0]] || d[0], p))}</span></button>`).join('')}</div>
          <div class="am-azioni"><button type="button" class="btn-grad" data-fa="lettino">Visita sul lettino</button>${Object.keys(v.chiesti).length < p.anam.length ? '<small>Puoi farlo anche senza tutte le domande.</small>' : ''}</div>`;
      }
      if (v.fase === 'esame') return pannelloEsame();
      if (v.fase === 'ricetta') return ricetta();
      return esito();
    }

    // la macchina da scrivere del fumetto: un tocco la finisce
    function battitura(el, testo) {
      if (scrive) scrive(true);
      if (ridotto() || !testo) { el.textContent = testo; return; }
      let i = 0, fine = false;
      palco.parla(true);
      const passo = () => { if (fine) return; i = Math.min(testo.length, i + 2); el.textContent = testo.slice(0, i); if (i < testo.length) timer = setTimeout(passo, 18); else { fine = true; scrive = null; palco.parla(false); } };
      scrive = subito => { fine = true; clearTimeout(timer); palco.parla(false); if (subito) el.textContent = testo; };
      passo();
    }

    /* ---------- l'esame obiettivo ---------- */
    function pannelloEsame() {
      const p = v.p, finito = restano() < 1;
      const gen = !v.gen ? `<div class="am-generale"><p>Prima un colpo d'occhio: parametri vitali e condizioni generali.</p><button type="button" class="btn-grad" data-fa="generale">Esame obiettivo generale<small>${GENERALE} min</small></button></div>`
        : `<div class="am-monitor" aria-label="Parametri vitali">${vitali(p, p.eta).map(x => `<div class="${x.alto || x.basso ? 'fuori' : ''}"><small>${x.k}</small><b>${esc(String(x.t))}${x.alto ? '<i aria-label="alto">↑</i>' : x.basso ? '<i aria-label="basso">↓</i>' : ''}</b><span>${x.u}</span></div>`).join('')}</div>
          <p class="am-gen ${segno(p.gen) !== 'norma' ? 'pos' : ''}">${esc(pulito(p.gen || 'Vigile, collaborante, in buone condizioni generali.'))}</p>`;
      const regioni = REGIONI.map(([r, t]) => { const n = MANOVRE.filter(m => m.r === r && fattibile(m, p)).length, f = MANOVRE.filter(m => m.r === r && v.fatte[m.id]).length, pos = MANOVRE.some(m => m.r === r && v.fatte[m.id] && segno(repertoDi(m)) !== 'norma');
        return `<button type="button" role="tab" data-r="${r}" aria-selected="${v.regione === r}" ${v.gen ? '' : 'disabled'} class="${pos ? 'pos' : ''}">${t}${f ? `<small>${f}/${n}</small>` : ''}</button>`; }).join('');
      return `${gen}
        <p class="am-titoletto">Manovre <label class="am-interruttore"><input type="checkbox" data-mini ${leggi().mini !== false ? 'checked' : ''}><span>Minigiochi</span></label></p>
        <div class="am-regioni" role="tablist" aria-label="Regioni del corpo">${regioni}</div>
        <div class="am-manovre" role="tabpanel">${v.gen ? elencoManovre() : ''}</div>
        ${finito ? '<p class="am-finito" role="status">Il tempo della visita è finito: fuori aspettano altri pazienti.</p>' : ''}
        <div class="am-azioni"><button type="button" class="btn-grad" data-fa="concludi" ${v.gen ? '' : 'disabled'}>Concludi la visita</button><small>${fatti().length} ${fatti().length === 1 ? 'manovra fatta' : 'manovre fatte'}</small></div>`;
    }
    function elencoManovre() {
      const p = v.p;
      return MANOVRE.filter(m => m.r === v.regione && fattibile(m, p)).map(m => {
        const fatta = v.fatte[m.id], r = fatta ? repertoDi(m) : '', sg = segno(r), costa = m.m > restano();
        return `<div class="am-manovra${fatta ? ' fatta' : ''}${fatta && sg !== 'norma' ? ' pos' : ''}" data-mid="${m.id}">
          <button type="button" data-m="${m.id}" ${fatta || costa ? 'disabled' : ''} aria-describedby="am-r-${m.id}">${icona(m.s)}<span>${esc(m.t)}</span><small>${fatta ? (v.pulite[m.id] ? 'fatto · 0 min' : 'fatto') : m.m + ' min'}</small></button>
          ${fatta ? `<p class="am-reperto" id="am-r-${m.id}">${sg !== 'norma' ? '<b>Reperto positivo</b>' : ''}${esc(pulito(r))}</p>` : ''}
        </div>`;
      }).join('');
    }
    function segnaRegione() { palco.regione(v.regione); }
    function segnali() { palco.segnali(fatti().filter(m => segno(repertoDi(m)) !== 'norma').map(m => [m.x, m.y])); }
    function scegliRegione(r) {
      if (!v.gen) return;
      v.regione = r; v.zoom = true; camera();
      $$('.am-regioni [role="tab"]').forEach(b => b.setAttribute('aria-selected', b.getAttribute('data-r') === r ? 'true' : 'false'));
      const box = $('.am-manovre'); if (box) box.innerHTML = elencoManovre();
      segnaRegione();
      if (window.__mostra) mostraGiuste();
    }
    function generale() {
      if (v.gen || occupato) return;
      occupato = true; v.minuti += GENERALE;
      palco.fissi(true); palco.tempo(restano(), MINUTI);
      setTimeout(() => { occupato = false; if (!v) return; v.gen = true; palco.monitor(polsoDi(v.p)); aggiornaEsame(); }, ridotto() ? 0 : 650);
    }
    function aggiornaEsame() {
      const pan = $('.am-pannello'), sc = pan ? pan.scrollTop : 0;
      if (pan) pan.innerHTML = pannelloEsame();
      if (pan) pan.scrollTop = sc;
      const t = $('.am-tempo'); if (t) t.setAttribute('aria-label', 'Minuti rimasti: ' + restano() + ' su ' + MINUTI);
      palco.tempo(restano(), MINUTI);
      segnali(); segnaRegione(); aggiornaAppunti();
      if (window.__mostra) mostraGiuste();
    }
    function manovra(id) {
      const m = MANOVRA[id]; if (!m || !v.gen || v.fatte[id] || occupato || m.m > restano() || !fattibile(m, v.p)) return;
      occupato = true;
      const r = repertoDi(m), sg = segno(r), pan = $('.am-pannello');
      if (pan) pan.classList.add('am-occupato');
      if (MINI[id] && !v.zoom) { v.zoom = true; v.regione = m.r; camera(); }
      const gioco = MINI[id] && leggi().mini !== false ? minigioco(m, ambiente(r)).then(e => (e === 'auto' ? mani(m).then(() => 'auto') : e)) : mani(m).then(() => 'auto');
      gioco.then(esito => {
        occupato = false; if (pan) pan.classList.remove('am-occupato');
        if (!v || v.fase !== 'esame') return;
        if (esito === 'annulla') return;
        // riuscita al primo colpo, senza errori: non costa minuti
        const pulita = esito === 'pulita';
        v.minuti += pulita ? 0 : m.m; v.fatte[id] = true; v.ordine.push(id); if (pulita) v.pulite[id] = true;
        etichetta(m, sg);
        aggiornaEsame();
        const riga = $(`.am-manovra[data-mid="${id}"]`); if (riga) { riga.classList.add('nuovo'); G.scorri(riga, margineScena()); }
      });
    }
    // per i minigiochi: dove sono scena, barra, strato delle mani, e come si passa dal corpo alla scena
    function ambiente(testo) { return { p: v.p, testo, scena: $('.am-scena'), barra: $('.am-mini'), palco, pelle: tinte(v.p, v.a).pelle }; }
    // quanto spazio lascia in alto la scena che resta ferma (sul telefono) quando si porta un elemento sotto gli occhi
    function margineScena() { const pal = $('.am-palco'); return innerWidth <= 820 && pal ? Math.round(pal.getBoundingClientRect().height + 92) : 120; }
    // la mano entra, fa la manovra ed esce; la promessa si chiude quando il reperto e' pronto
    const mani = m => palco.manovra(m);
    const etichetta = (m, sg) => palco.scritta(m.x, m.y, sg === 'norma' ? 'NELLA NORMA' : 'POSITIVO', sg !== 'norma');

    /* ---------- la ricetta: diagnosi, esami, terapia ---------- */
    function riepilogo() {
      const p = v.p, pos = fatti().filter(m => segno(repertoDi(m)) !== 'norma');
      const vv = v.gen ? vitali(p, p.eta).filter(x => x.alto || x.basso).map(x => `${x.k} ${x.t}${x.u === '%' ? '%' : x.u === '°C' ? ' °C' : ''}`) : [];
      return `<details class="am-riepilogo" open><summary>Quello che hai raccolto</summary>
        <p><b>Motivo:</b> ${esc(p.sint || '')}</p>
        ${vv.length ? `<p><b>Parametri alterati:</b> ${esc(vv.join(', '))}</p>` : ''}
        ${pos.length ? `<ul>${pos.map(m => `<li><b>${esc(m.t)}:</b> ${esc(pulito(repertoDi(m)))}</li>`).join('')}</ul>` : `<p>${v.gen ? 'Nessun reperto positivo nelle manovre che hai fatto.' : 'Non hai fatto l\'esame obiettivo.'}</p>`}
        <p class="am-piccolo">Tutto il resto è nella cartella.</p></details>`;
    }
    function ricetta() {
      const s = v.scelte, opz = (tipo, l, multi) => l.map((o, k) => {
        const testo = multi ? senzaParentesi(pulito(o.t)) : (o.i === 0 && v.p.breve && v.p.breve[tipo]) || pulito(o.t), su = multi ? !!s.es[o.i] : s[tipo] === o.i, via = !!v.esclusi[tipo][o.i];
        return `<label class="am-opz${su ? ' su' : ''}${via ? ' escluso' : ''}"><input type="${multi ? 'checkbox' : 'radio'}" name="am-${tipo}" value="${o.i}" ${su ? 'checked' : ''} ${via ? 'disabled' : ''}><span>${esc(testo)}</span>${via ? '<em>escluso dal suggerimento</em>' : ''}</label>`;
      }).join('');
      const pronta = s.dx != null && s.tx != null && Object.keys(s.es).some(k => s.es[k]);
      return `${riepilogo()}
        <form class="am-ricetta" onsubmit="return false">
          <div class="am-ricetta-testa"><span>Ambulatorio di medicina generale</span><b>Ricetta</b></div>
          <p class="am-ricetta-per">Per: ${esc(v.p.nome)}, ${v.p.eta} ${v.p.eta === 1 ? 'anno' : 'anni'}</p>
          <fieldset data-tipo="dx"><legend>Diagnosi</legend><p>Qual è la diagnosi più probabile?</p>${opz('dx', v.dx)}</fieldset>
          <fieldset data-tipo="es"><legend>Esami</legend><p>Quali esami prescrivi? Scegli quelli indicati, non tutti quelli possibili.</p>${opz('es', v.es, true)}</fieldset>
          <fieldset data-tipo="tx"><legend>Terapia</legend><p>Che cosa fai?</p>${opz('tx', v.tx)}</fieldset>
          <div class="am-azioni"><button type="button" class="btn-grad" data-fa="firma" ${pronta ? '' : 'disabled'}>Firma la ricetta</button><small class="am-manca">${pronta ? '' : 'Scegli diagnosi, almeno un esame e la terapia.'}</small></div>
        </form>`;
    }
    function cambiaRicetta(inp) {
      const tipo = inp.name.slice(3), i = +inp.value, s = v.scelte;
      if (tipo === 'es') {
        const nessuno = /^\+?0/.test(v.p.es[i]);
        s.es[i] = inp.checked;
        // «nessun esame» esclude gli altri, e viceversa
        if (inp.checked) v.p.es.forEach((t, k) => { if (k !== i && (nessuno || /^\+?0/.test(t))) s.es[k] = false; });
        $$('input[name="am-es"]').forEach(x => { x.checked = !!s.es[+x.value]; x.parentNode.classList.toggle('su', x.checked); });
      } else { s[tipo] = i; $$(`input[name="am-${tipo}"]`).forEach(x => x.parentNode.classList.toggle('su', x.checked)); }
      const pronta = s.dx != null && s.tx != null && Object.keys(s.es).some(k => s.es[k]), b = $('[data-fa="firma"]'), m = $('.am-manca');
      if (b) b.disabled = !pronta; if (m) m.textContent = pronta ? '' : 'Scegli diagnosi, almeno un esame e la terapia.';
    }

    /* ---------- il voto ---------- */
    function valuta() {
      const p = v.p, s = v.scelte;
      const chiavi = Object.keys(p.eo).filter(k => segno(p.eo[k]) === 'chiave' && MANOVRA[k] && fattibile(MANOVRA[k], p)), trovate = chiavi.filter(k => v.fatte[k]);
      const eo = chiavi.length ? PUNTI.eo * trovate.length / chiavi.length : PUNTI.eo;
      const dxT = p.dx[s.dx] || '', dx = s.dx === 0 ? PUNTI.dx : /^~/.test(dxT) ? PUNTI.dx / 2 : 0;
      const ind = p.es.map((t, i) => (/^\+/.test(t) ? i : -1)).filter(i => i >= 0), sc = Object.keys(s.es).filter(k => s.es[k]).map(Number);
      const giusti = sc.filter(i => ind.indexOf(i) >= 0), sbagliati = sc.filter(i => ind.indexOf(i) < 0);
      const es = Math.max(0, PUNTI.es * giusti.length / ind.length - 2 * sbagliati.length);
      const txT = p.tx[s.tx] || '', tx = s.tx === 0 ? PUNTI.tx : /^~/.test(txT) ? 2 : 0;
      const tot = eo + dx + es + tx, pieno = trovate.length === chiavi.length && s.dx === 0 && giusti.length === ind.length && !sbagliati.length && s.tx === 0, lode = pieno && !v.aiuti;
      return { eo, dx, es, tx, voto: pieno ? 30 : Math.min(29, Math.round(tot)), lode, pieno, aiuti: v.aiuti, chiavi, trovate, ind, giusti, sbagliati, pulite: Object.keys(v.pulite).length };
    }
    function firma() {
      const s = v.scelte; if (s.dx == null || s.tx == null) return;
      const e = v.esito = valuta(), p = v.p, prima = carriera(leggi());
      tur.esiti.push({ id: p.id, voto: e.voto, lode: e.lode ? 1 : 0, dx: s.dx === 0 ? 1 : 0 });
      cambia((sv, di) => {
        sv.serie = s.dx === 0 ? (+sv.serie || 0) + 1 : 0; sv.serieMax = Math.max(+sv.serieMax || 0, sv.serie);
        if (sv.voti[p.id] == null || e.voto > +sv.voti[p.id] || (e.lode && !(sv.lodiDi || {})[p.id])) sv.voti[p.id] = Math.max(e.voto, +sv.voti[p.id] || 0);
        if (e.lode) { sv.lodiDi = sv.lodiDi && typeof sv.lodiDi === 'object' ? sv.lodiDi : {}; sv.lodiDi[p.id] = 1; sv.lodi = (+sv.lodi || 0) + 1; di.lodi = (+di.lodi || 0) + 1; }
        sv.pazienti = (+sv.pazienti || 0) + 1; sv.giuste = (+sv.giuste || 0) + (s.dx === 0 ? 1 : 0); sv.somma = (+sv.somma || 0) + e.voto;
        di.pazienti = (+di.pazienti || 0) + 1; di.giuste = (+di.giuste || 0) + (s.dx === 0 ? 1 : 0); if (e.voto >= 27) di.alti = (+di.alti || 0) + 1;
        sv.turno = tur.i + 1 < tur.ids.length ? { ids: tur.ids, i: tur.i + 1, esiti: tur.esiti } : null;
      });
      G.alProfilo();
      const dopo = carriera(leggi()); v.promosso = dopo.i > prima.i ? dopo.nome : ''; v.serie = +leggi().serie || 0;
      v.fase = 'esito'; disegna();
      const pan = $('.am-pannello'); if (pan) pan.scrollTop = 0;
      G.scorri($('.am-gioco'), 90);
    }
    function esito() {
      const p = v.p, e = v.esito, s = v.scelte, corso = corsoDi(p.c);
      const n = x => String(Math.round(x * 10) / 10).replace('.', ',');
      const sfuggiti = e.chiavi.filter(k => !v.fatte[k]);
      const dxScelta = pulito(p.dx[s.dx]), dxGiusta = pulito(p.dx[0]);
      const frase = e.voto >= 27 ? 'Grazie davvero: mi sento in buone mani.' : e.voto >= 18 ? 'Va bene, allora faccio come mi dice.' : 'Mah… speriamo bene.';
      const esami = p.es.map((t, i) => ({ t: pulito(t), ind: /^\+/.test(t), su: !!s.es[i] })).filter(x => x.ind || x.su);
      return `<div class="am-esito">
        <div class="am-timbro${e.lode ? ' lode' : e.voto < 18 ? ' no' : ''}" role="img" aria-label="${e.voto < 18 ? 'Non superato: ' + e.voto + ' su 30' : e.lode ? 'Trenta e lode' : e.voto + ' su 30'}"><b>${e.voto}</b><small>${e.lode ? 'e lode' : '/30'}</small>${e.voto < 18 ? '<span>da rifare</span>' : ''}</div>
        <p class="am-frase">«${esc(frase)}»</p>
        ${v.promosso ? `<p class="am-promosso" role="status">Il tuo ambulatorio cresce: da oggi è «${esc(v.promosso)}».</p>` : ''}
        ${v.serie >= 2 ? `<p class="am-serie">${v.serie} diagnosi giuste di fila</p>` : ''}
        ${e.aiuti ? `<p class="am-piccolo am-aiuti-usati">Suggerimenti usati: ${e.aiuti}.${e.pieno ? ' Tutto giusto: la lode arriva quando ce la fai senza suggerimenti.' : ''}</p>` : ''}
        <ul class="am-voci">
          <li class="${e.eo >= PUNTI.eo ? 'ok' : ''}"><span>Esame obiettivo</span><b>${n(e.eo)}/${PUNTI.eo}</b><small>${e.chiavi.length ? `${e.trovate.length} ${e.trovate.length === 1 ? 'reperto chiave' : 'reperti chiave'} su ${e.chiavi.length}` : 'nessun reperto chiave'}${e.pulite ? ` · ${e.pulite} ${e.pulite === 1 ? 'manovra pulita' : 'manovre pulite'}` : ''}</small></li>
          <li class="${e.dx >= PUNTI.dx ? 'ok' : ''}"><span>Diagnosi</span><b>${n(e.dx)}/${PUNTI.dx}</b><small>${s.dx === 0 ? 'giusta' : e.dx ? 'vicina, ma non è quella' : 'sbagliata'}</small></li>
          <li class="${e.es >= PUNTI.es ? 'ok' : ''}"><span>Esami</span><b>${n(e.es)}/${PUNTI.es}</b><small>${e.giusti.length} su ${e.ind.length} indicati${e.sbagliati.length ? `, ${e.sbagliati.length} ${e.sbagliati.length === 1 ? 'inutile' : 'inutili'}` : ''}</small></li>
          <li class="${e.tx >= PUNTI.tx ? 'ok' : ''}"><span>Terapia</span><b>${n(e.tx)}/${PUNTI.tx}</b><small>${s.tx === 0 ? 'giusta' : e.tx ? 'non la migliore' : 'sbagliata'}</small></li>
        </ul>
        <div class="am-correzione">
          <h3>La diagnosi</h3><p class="${s.dx === 0 ? 'ok' : 'ko'}">${esc(dxGiusta)}</p>${s.dx !== 0 ? `<p class="am-piccolo">Avevi scritto: ${esc(dxScelta)}.</p>` : ''}
          <h3>Gli esami</h3><ul class="am-esami">${esami.map(x => `<li class="${x.ind ? (x.su ? 'ok' : 'manca') : 'ko'}">${esc(x.t)}<small>${x.ind ? (x.su ? 'indicato' : 'indicato, non l\'hai chiesto') : 'non indicato'}</small></li>`).join('')}</ul>
          <h3>La terapia</h3><p class="${s.tx === 0 ? 'ok' : 'ko'}">${esc(pulito(p.tx[0]))}</p>
          ${sfuggiti.length ? `<h3>Ti è sfuggito</h3><ul class="am-sfuggiti">${sfuggiti.map(k => `<li><b>${esc(MANOVRA[k].t)}</b>${esc(pulito(p.eo[k]))}</li>`).join('')}</ul>` : ''}
          <h3>Il ragionamento</h3><p>${esc(p.why || '')}</p>
          <p class="am-ripassa">Da ripassare: <a href="${esc(new URL('corsi/' + p.c + '/index.html', G.BASE).href)}">${esc(corso.titolo)}</a>${p.cap ? ' · ' + esc(p.cap) : ''}</p>
        </div>
        <div class="am-azioni"><button type="button" class="btn-grad" data-fa="prossimo">${tur.i + 1 < tur.ids.length ? 'Fai entrare il prossimo paziente' : 'Chiudi il turno'}</button></div>
      </div>`;
    }
    function prossimo() {
      tur.i++;
      if (tur.i < tur.ids.length) return visita();
      fineTurno();
    }
    function fineTurno() {
      ferma(); v = null;
      cambia(s => { s.turno = null; });
      const tre = tur.esiti.length >= TURNO, bonus = tre && tur.esiti.every(x => x.voto >= 21 && CONTROLLI[x.id] && paziente(x.id));
      if (bonus) cambia(s => { s.controlli = { ids: tur.esiti.map(x => x.id) }; });
      const s = leggi(), media = tur.esiti.length ? Math.round(tur.esiti.reduce((a, x) => a + x.voto, 0) / tur.esiti.length * 10) / 10 : 0;
      const car = carriera(s);
      radice.innerHTML = `<div class="am-fine gi-pannello">
        <div class="am-attesa-scena"></div>
        <h2>Turno finito</h2>
        <p class="am-media"><b>${String(media).replace('.', ',')}</b><span>media del turno, in trentesimi</span></p>
        <ol class="am-elenco">${tur.esiti.map(x => { const p = paziente(x.id) || { nome: '', eta: 0, dx: [''] }; return `<li><span><b>${esc(p.nome)}</b>${esc(pulito(p.dx[0]))}</span><em class="${x.voto < 18 ? 'no' : ''}">${x.lode ? '30 e lode' : x.voto < 18 ? 'da rifare' : x.voto + '/30'}</em></li>`; }).join('')}</ol>
        ${bonus ? `<div class="am-bonus"><p class="am-bonus-t">Livello bonus sbloccato</p><p>Hai preso almeno 21 con tutti e tre i pazienti: tornano per la visita di controllo con i referti degli esami. Leggi i risultati e decidi come proseguire.</p><button type="button" class="btn-grad" data-fa="controlli">Fai le visite di controllo</button></div>`
          : `<p class="am-bonus-chiuso">${tre ? 'Con almeno 21 in tutti e tre i pazienti si sblocca il livello bonus: le visite di controllo, con i referti degli esami.' : 'Il livello bonus, le visite di controllo, si sblocca nei turni di tre pazienti, con almeno 21 in tutti.'}</p>`}
        <p class="am-nota">In tutto hai visitato ${+s.pazienti || 0} ${+s.pazienti === 1 ? 'paziente' : 'pazienti'}, con ${+s.giuste || 0} ${+s.giuste === 1 ? 'diagnosi giusta' : 'diagnosi giuste'}${+s.lodi ? ' e ' + s.lodi + (+s.lodi === 1 ? ' lode' : ' lodi') : ''}. Il tuo ambulatorio: «${esc(car.nome)}», ${car.curati} ${car.curati === 1 ? 'paziente curato' : 'pazienti curati'} su ${PAZ.length}${car.poi ? ` (a ${car.poi.quanti} diventa «${esc(car.poi.nome)}»)` : ''}.${+s.serieMax >= 3 ? ` La tua serie più lunga: ${s.serieMax} diagnosi giuste di fila.` : ''}</p>
        <div class="gi-azioni"><button type="button" class="${bonus ? 'gi-sec' : 'btn-grad'}" data-fa="ancora">Un altro turno</button><button type="button" class="gi-sec" data-fa="cambia">Cambia corsi</button></div>
      </div>`;
      // in sala d'attesa restano i tre appena visitati, con la faccia che dice com'e' andata
      palco.metti($('.am-attesa-scena'), 'I pazienti del turno');
      palco.attesa(tur.esiti.slice(0, 3).map(x => { const p = paziente(x.id); return p ? { p: Object.assign({}, p, { espr: x.voto >= 27 ? 'sorriso' : x.voto >= 18 ? 'neutro' : 'ansia' }), a: aspetto(p) } : null; }).filter(Boolean), tur.esiti.length);
      G.scorri(radice, 90);
      if (window.CortexVite) window.CortexVite.fineParita('ambulatorio');
    }

    /* ---------- il livello bonus: le visite di controllo ----------
       Si sblocca con almeno 21 in tutti e tre i pazienti di un turno: tornano uno alla volta con i referti degli esami (controlli.js).
       Per ognuno due domande, che cosa mostrano i referti e come proseguire: un punto per risposta giusta. Non costa vite. */
    function controlli(ids) {
      ferma(); v = null;
      ids = (Array.isArray(ids) ? ids : []).filter(id => CONTROLLI[id] && paziente(id));
      if (!ids.length) return scelta();
      ctl = { ids, i: 0, punti: 0, esiti: [] };
      controllo();
    }
    function controllo() {
      const id = ctl.ids[ctl.i], p = paziente(id), c = CONTROLLI[id];
      // torna guarito o quasi: restano solo i segni che non passano in poche settimane
      const pp = Object.assign({}, p, { segni: (p.segni || []).filter(x => ['obeso', 'magro', 'gozzo', 'esoftalmo'].indexOf(x) >= 0) });
      const ordina = q => G.mescola(c[q].map((t, i) => ({ t, i })));
      ctl.ord = { q1: ordina('q1'), q2: ordina('q2') }; ctl.r = {};
      radice.innerHTML = `<div class="am-ctl gi-pannello">
        <div class="am-ctl-testa">
          <div class="am-ctl-scena"></div>
          <div class="am-ctl-chi">
            <p class="am-ctl-n">Visita di controllo ${ctl.i + 1} di ${ctl.ids.length}</p>
            <h2>${esc(p.nome)}, ${p.eta} anni</h2>
            <p class="am-ctl-quando">Torna dopo ${esc(c.dopo)}. Diagnosi della prima visita: ${esc(pulito(p.dx[0]))}.</p>
            <blockquote class="am-ctl-dice"><b>${esc(p.parla || p.nome)}</b>«${esc(c.dice)}»</blockquote>
          </div>
        </div>
        <table class="am-referti"><caption>I referti</caption>
          <thead><tr><th scope="col">Esame</th><th scope="col">Risultato</th><th scope="col">Riferimento</th></tr></thead>
          <tbody>${c.referti.map(r => `<tr${r[3] === '+' ? ' class="fuori"' : ''}><th scope="row">${esc(r[0])}</th><td>${r[3] === '+' ? '<span class="am-fuori-segno" role="img" aria-label="fuori norma">!</span>' : ''}${esc(r[1])}</td><td>${esc(r[2] || '')}</td></tr>`).join('')}</tbody>
        </table>
        ${[['q1', 'Che cosa mostrano i referti?'], ['q2', 'Come prosegui?']].map(([q, t]) => `<div class="am-ctl-q"><h3>${t}</h3><div class="am-ctl-op">${ctl.ord[q].map((o, k) => `<button type="button" data-ctl="${q}" data-k="${k}">${esc((o.i === 0 && c.breve && c.breve[q]) || o.t)}</button>`).join('')}</div></div>`).join('')}
        <div class="am-ctl-esito" aria-live="polite"></div>
      </div>`;
      palco.metti($('.am-ctl-scena'), p.nome + ', alla visita di controllo'); palco.studio(pp, aspetto(pp), c.espr || 'sorriso');
      G.scorri(radice, 90);
    }
    function rispondiCtl(b) {
      const q = b.getAttribute('data-ctl'), k = +b.getAttribute('data-k');
      if (!ctl || !ctl.ord[q] || ctl.r[q] != null) return;
      const giusta = ctl.ord[q][k].i === 0;
      ctl.r[q] = giusta ? 1 : 0; if (giusta) ctl.punti++;
      $$(`[data-ctl="${q}"]`).forEach((x, j) => { x.disabled = true; if (ctl.ord[q][j].i === 0) x.classList.add('giusta'); else if (j === k) x.classList.add('sbagliata'); });
      if (ctl.r.q1 == null || ctl.r.q2 == null) return;
      const id = ctl.ids[ctl.i], n = ctl.r.q1 + ctl.r.q2, ultimo = ctl.i + 1 >= ctl.ids.length;
      ctl.esiti.push({ id, n });
      $('.am-ctl-esito').innerHTML = `<p class="am-ctl-voto ${n === 2 ? 'ok' : n ? '' : 'ko'}">${n === 2 ? 'Due risposte giuste su due.' : n ? 'Una risposta giusta su due.' : 'Nessuna risposta giusta.'}</p>
        <dl class="am-ctl-pieno"><dt>I referti</dt><dd>${esc(CONTROLLI[id].q1[0])}</dd><dt>Come proseguire</dt><dd>${esc(CONTROLLI[id].q2[0])}</dd></dl>
        <p class="am-ctl-why">${esc(CONTROLLI[id].why)}</p>
        <div class="am-azioni"><button type="button" class="btn-grad" data-fa="${ultimo ? 'ctl-fine' : 'ctl-avanti'}">${ultimo ? 'Chiudi le visite di controllo' : 'Fai entrare il prossimo paziente'}</button></div>`;
      const a = $('.am-ctl-esito button'); if (a) { try { a.focus({ preventScroll: true }); } catch (e) {} }
    }
    function fineControlli() {
      const tot = ctl.ids.length * 2, punti = ctl.punti, esiti = ctl.esiti;
      let prima = 0, meglio = 0;
      cambia((s, di) => { const b = s.bonus && typeof s.bonus === 'object' ? s.bonus : {}; prima = +b.migliore || 0; b.volte = (+b.volte || 0) + 1; b.migliore = meglio = Math.max(prima, punti); b.giuste = (+b.giuste || 0) + punti; s.bonus = b; s.controlli = null; di.controlli = (+di.controlli || 0) + 1; });
      ctl = null; palco.ferma();
      G.alProfilo();
      radice.innerHTML = `<div class="am-fine gi-pannello">
        <h2>Visite di controllo finite</h2>
        <p class="am-media"><b>${punti} su ${tot}</b><span>risposte giuste</span></p>
        <ol class="am-elenco">${esiti.map(x => { const p = paziente(x.id); return `<li><span><b>${esc(p.nome)}</b>${esc(pulito(p.dx[0]))}</span><em class="${x.n ? '' : 'no'}">${x.n} su 2</em></li>`; }).join('')}</ol>
        <p class="am-nota">${punti === tot ? 'Tutte giuste: complimenti!' : prima && punti > prima ? 'È il tuo miglior risultato nelle visite di controllo.' : 'Il tuo miglior risultato nelle visite di controllo: ' + meglio + ' su ' + tot + '.'}</p>
        <div class="gi-azioni"><button type="button" class="btn-grad" data-fa="ancora">Un altro turno</button><button type="button" class="gi-sec" data-fa="cambia">Cambia corsi</button></div>
      </div>`;
      G.scorri(radice, 90);
    }

    /* ---------- i suggerimenti: quanti se ne vogliono ----------
       Nel racconto indicano le domande da fare e dove guardare; sul lettino la prossima manovra con un reperto chiave;
       nella ricetta escludono, uno alla volta, una risposta sbagliata (diagnosi, esami, terapia, a turno). Il voto non cambia, ma la lode si
       prende solo senza suggerimenti. */
    function suggerisci() {
      if (!v || v.fase === 'esito') return;
      const p = v.p, passo = v.passi[v.fase] = (v.passi[v.fase] || 0) + 1;
      const chiavi = Object.keys(p.eo).filter(k => segno(p.eo[k]) === 'chiave' && MANOVRA[k] && fattibile(MANOVRA[k], p));
      let testo = '', mira = '';
      if (occupato) { mostraAiuto('Segui le istruzioni qui sotto la scena, oppure premi «Fai in automatico».', '.am-mini-tasto'); return; }
      v.aiuti++;
      if (v.fase === 'colloquio') {
        const manca = p.anam.findIndex((d, i) => !v.chiesti[i]);
        const regioni = chiavi.map(k => NOME_REGIONE[MANOVRA[k].r]).filter((r, i, l) => l.indexOf(r) === i);
        if (manca >= 0 && passo === 1) { testo = 'Le domande dell\'anamnesi non costano tempo: falle tutte. Comincia da «' + (ETICHETTA[p.anam[manca][0]] || genere(p.anam[manca][0], p)) + '».'; mira = `[data-d="${manca}"]`; }
        else if (manca >= 0 && passo === 2) { testo = 'Prova con «' + (ETICHETTA[p.anam[manca][0]] || genere(p.anam[manca][0], p)) + '»: ogni risposta finisce negli appunti.'; mira = `[data-d="${manca}"]`; }
        else {
          const giri = ['Sul lettino guarda soprattutto: ' + regioni.join(', ') + '.', 'È un paziente del corso di ' + corsoDi(p.c).titolo + '.', 'Quando hai finito le domande, fai accomodare il paziente sul lettino.'];
          testo = giri[(passo - 1) % giri.length]; if (testo === giri[2]) mira = '[data-fa="lettino"]';
          if (manca >= 0 && passo % 4 === 0) { testo = 'Manca ancora una domanda: «' + (ETICHETTA[p.anam[manca][0]] || genere(p.anam[manca][0], p)) + '».'; mira = `[data-d="${manca}"]`; }
        }
      } else if (v.fase === 'esame') {
        const k = chiavi.find(x => !v.fatte[x]);
        if (!v.gen) { testo = 'Comincia dall\'esame obiettivo generale: parametri vitali e condizioni generali.'; mira = '[data-fa="generale"]'; }
        else if (!k) { testo = 'Hai trovato tutti i reperti chiave: puoi concludere la visita.'; mira = '[data-fa="concludi"]'; }
        else if (MANOVRA[k].m > restano()) { testo = 'Il tempo non basta più per le manovre che servono: concludi la visita.'; mira = '[data-fa="concludi"]'; }
        else { const m = MANOVRA[k]; scegliRegione(m.r); testo = NOME_REGIONE[m.r] + ': prova «' + m.t + '».'; mira = `.am-manovra[data-mid="${k}"] button`; }
      } else if (v.fase === 'ricetta') {
        const cand = t => p[t].map((x, i) => i).filter(i => !v.esclusi[t][i] && (t === 'es' ? !/^\+/.test(p.es[i]) : i !== 0)).sort((a, b) => (/^~/.test(p[t][a]) ? 1 : 0) - (/^~/.test(p[t][b]) ? 1 : 0));
        let tipo = '';
        for (let k = 0; k < 3; k++) { const t = ['dx', 'es', 'tx'][(v.giro + k) % 3]; if (cand(t).length) { tipo = t; v.giro = (v.giro + k + 1) % 3; break; } }
        if (!tipo) { testo = 'Restano solo le risposte giuste: sceglile e firma la ricetta.'; mira = '[data-fa="firma"]'; }
        else {
          const i = cand(tipo)[0], nome = pulito(p[tipo][i]);
          v.esclusi[tipo][i] = true;
          if (tipo === 'es') v.scelte.es[i] = false; else if (v.scelte[tipo] === i) v.scelte[tipo] = null;
          testo = tipo === 'dx' ? 'Non è «' + nome + '».' : tipo === 'es' ? '«' + nome + '» non serve.' : 'Come terapia, «' + nome + '» non va bene.';
          const pan = $('.am-pannello'), y = scrollY; if (pan) pan.innerHTML = ricetta(); window.scrollTo(0, y);
          if (window.__mostra) mostraGiuste();
          mira = `input[name="am-${tipo}"][value="${i}"]`;
        }
      }
      const f = $('.am-aiuto-fab'); if (f) { let n = f.querySelector('small'); if (!n) { n = document.createElement('small'); f.appendChild(n); } n.textContent = v.aiuti; }
      mostraAiuto(testo, mira);
    }
    function mostraAiuto(testo, mira) {
      let t = radice.querySelector('.am-toast');
      if (!t) { t = document.createElement('div'); t.className = 'am-toast'; t.setAttribute('role', 'status'); radice.appendChild(t); t.addEventListener('click', () => { t.hidden = true; }); }
      t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg><p>' + esc(testo) + '</p>';
      t.hidden = false; t.classList.remove('entra'); void t.offsetWidth; t.classList.add('entra');
      clearTimeout(t.__via); t.__via = setTimeout(() => { t.hidden = true; }, 9000);
      const el = mira ? $(mira) : null, box = el ? el.closest('.am-opz, .am-manovra, .am-domanda, .am-generale, .am-azioni, .am-mini-azioni') || el : null;
      if (box) { $$('.am-indicato').forEach(x => x.classList.remove('am-indicato')); box.classList.add('am-indicato'); setTimeout(() => box.classList.remove('am-indicato'), 4500); G.scorri(box, margineScena()); }
    }
    // il pulsante dei suggerimenti galleggia in basso, ma solo mentre il gioco si vede
    let osserva = null;
    function guardaFab() {
      if (osserva) { osserva.disconnect(); osserva = null; }
      const g = $('.am-gioco'), f = $('.am-aiuto-fab'); if (!g || !f || !('IntersectionObserver' in window)) return;
      osserva = new IntersectionObserver(l => { f.classList.toggle('fuori', !l[0].isIntersecting); }, { rootMargin: '-80px 0px -120px 0px' });
      osserva.observe(g);
    }

    /* ---------- la cartella clinica ---------- */
    function cartella() {
      if (!v) return;
      const p = v.p, note = p.anam.filter((d, i) => v.chiesti[i]).map(d => d[2]).filter(Boolean);
      const fatte = v.ordine.map(id => MANOVRA[id]), pos = fatte.filter(m => segno(repertoDi(m)) !== 'norma'), neg = fatte.filter(m => segno(repertoDi(m)) === 'norma');
      const box = document.createElement('div'); box.className = 'am-cartella-velo';
      box.innerHTML = `<div class="am-cartella" role="dialog" aria-modal="true" aria-labelledby="am-cartella-t">
        <div class="am-cartella-testa"><h3 id="am-cartella-t">Cartella clinica</h3><button type="button" class="gi-sec" data-fa="chiudi">Chiudi</button></div>
        <dl>
          <dt>Paziente</dt><dd>${esc(p.nome)}, ${p.eta} ${p.eta === 1 ? 'anno' : 'anni'}</dd>
          <dt>Motivo della visita</dt><dd>${esc(p.sint || '')}</dd>
          <dt>Anamnesi</dt><dd>${note.length ? `<ul>${note.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : 'Nessuna domanda ancora.'}</dd>
          <dt>Esame obiettivo generale</dt><dd>${v.gen ? `${vitali(p, p.eta).map(x => `<span class="am-cv${x.alto || x.basso ? ' fuori' : ''}">${x.k} ${esc(String(x.t))} ${x.u}</span>`).join(' ')}<p>${esc(pulito(p.gen || ''))}</p>` : 'Non ancora fatto.'}</dd>
          <dt>Reperti positivi</dt><dd>${pos.length ? `<ul>${pos.map(m => `<li class="pos"><b>${esc(m.t)}:</b> ${esc(pulito(repertoDi(m)))}</li>`).join('')}</ul>` : 'Nessuno.'}</dd>
          <dt>Reperti nella norma</dt><dd>${neg.length ? `<ul>${neg.map(m => `<li><b>${esc(m.t)}:</b> ${esc(pulito(repertoDi(m)))}</li>`).join('')}</ul>` : 'Nessuno.'}</dd>
        </dl></div>`;
      radice.appendChild(box);
      const chiudi = () => { box.remove(); document.removeEventListener('keydown', esci); const b = $('[data-fa="cartella"]'); if (b) b.focus(); };
      const esci = ev => { if (ev.key === 'Escape') chiudi(); };
      box.addEventListener('click', ev => { if (ev.target === box || ev.target.closest('[data-fa="chiudi"]')) chiudi(); });
      document.addEventListener('keydown', esci);
      const c = box.querySelector('[data-fa="chiudi"]'); if (c) c.focus();
    }

    // nell'anteprima, con «mostra la giusta»: si vedono le risposte giuste e le manovre con un reperto chiave
    function mostraGiuste() {
      if (!v) return;
      $$('.am-opz input').forEach(x => { const tipo = x.name.slice(3), t = v.p[tipo][+x.value]; if ((tipo === 'es' ? /^\+/.test(t) : +x.value === 0)) x.parentNode.classList.add('anteprima-giusta'); });
      $$('.am-manovra').forEach(r => { const id = r.getAttribute('data-mid'); if (segno(v.p.eo[id]) === 'chiave') r.classList.add('anteprima-giusta'); });
    }

    /* ---------- tocchi e tasti ---------- */
    radice.addEventListener('click', ev => {
      const t = ev.target;
      const modo = t.closest('[data-modo]'); if (modo) { fonte.modo = modo.getAttribute('data-modo'); salvaFonte(); scelta(); const b = $(`[data-modo="${fonte.modo}"]`); if (b) b.focus(); return; }
      const an = t.closest('[data-anno]'); if (an) { fonte.anno = +an.getAttribute('data-anno'); salvaFonte(); $$('[data-anno]').forEach(b => b.setAttribute('aria-checked', b === an ? 'true' : 'false')); contaFonte(); return; }
      const co = t.closest('.am-corso'); if (co) { const sl = co.getAttribute('data-slug'), i = fonte.corsi.indexOf(sl); if (i >= 0) fonte.corsi.splice(i, 1); else fonte.corsi.push(sl); co.setAttribute('aria-pressed', i < 0 ? 'true' : 'false'); salvaFonte(); contaFonte(); return; }
      const nu = t.closest('.am-nuvola'); if (nu && scrive) { scrive(true); scrive = null; return; }
      const d = t.closest('[data-d]'); if (d && v) { const i = +d.getAttribute('data-d'); v.chiesti[i] = true; v.ultima = i; const pan = $('.am-pannello'); pan.innerHTML = pannello(); const n = $('.am-nuvola-testo'); if (n) battitura(n, genere(v.p.anam[i][1], v.p)); const b = $(`[data-d="${i}"]`); if (b) b.focus({ preventScroll: true }); aggiornaAppunti(); return; }
      const r = t.closest('[data-r]'); if (r && !r.disabled) { if (!occupato) scegliRegione(r.getAttribute('data-r')); return; }
      const m = t.closest('[data-m]'); if (m && !m.disabled) { manovra(m.getAttribute('data-m')); return; }
      const cb = t.closest('[data-ctl]'); if (cb && !cb.disabled) { rispondiCtl(cb); return; }
      const fa = t.closest('[data-fa]'); if (!fa || fa.disabled) return;
      const che = fa.getAttribute('data-fa');
      if (che === 'apri') apri(fa);
      else if (che === 'riprendi') riprendi(fa);
      else if (che === 'lettino') { v.fase = 'esame'; disegna(); G.scorri($('.am-gioco'), 90); }
      else if (che === 'generale') generale();
      else if (che === 'concludi') { if (occupato) return; v.fase = 'ricetta'; disegna(); G.scorri($('.am-gioco'), 90); }
      else if (che === 'firma') firma();
      else if (che === 'prossimo') prossimo();
      else if (che === 'cartella') cartella();
      else if (che === 'vista') { if (!occupato) { v.zoom = false; camera(); } }
      else if (che === 'aiuto') suggerisci();
      else if (che === 'ancora') { if (!pool().length) return scelta(); apri(fa); }
      else if (che === 'cambia') scelta();
      else if (che === 'controlli') { const s = leggi(), ids = s.controlli && Array.isArray(s.controlli.ids) ? s.controlli.ids : []; prepara(ids, () => controlli(ids), fa); }
      else if (che === 'ctl-avanti') { if (ctl) { ctl.i++; controllo(); } }
      else if (che === 'ctl-fine') { if (ctl) fineControlli(); }
    });
    radice.addEventListener('change', ev => { const x = ev.target; if (x.matches && x.matches('.am-opz input')) cambiaRicetta(x); if (x.matches && x.matches('[data-mini]')) cambia(s => { s.mini = x.checked; }); });

    G.conCatalogo().then(() => {
      corsi = ((window.CATALOGO || {}).corsi || []).filter(c => c && c.slug && c.titolo).map(c => ({ slug: c.slug, titolo: c.titolo, anno: +c.anno || 0, colore: c.colore, sigla: c.sigla }));
      if (!PAZ.length) { radice.innerHTML = '<p class="am-attesa">Non trovo i pazienti: ricarica la pagina.</p>'; return; }
      accogli(); scelta();
    });
    // per le prove automatiche
    el.__ambulatorio = {
      stato: () => (v ? { fase: v.fase, paziente: v.p.id, minuti: v.minuti, gen: v.gen, regione: v.regione, fatte: Object.keys(v.fatte), pulite: Object.keys(v.pulite), esito: v.esito, turno: tur ? { i: tur.i, n: tur.ids.length, ids: tur.ids.slice() } : null } : { fase: radice.querySelector('.am-fine') ? 'fine' : 'scelta', fonte: JSON.parse(JSON.stringify(fonte)), pool: pool().length }),
      pazienti: () => PAZ.map(p => p.id), entra: id => quando([id], () => { tur = { ids: [id], i: 0, esiti: [] }; visita(); }), manovra, generale, scegliRegione,
      // il livello bonus: finisce un turno con questi esiti ([{id, voto}]), poi le visite di controllo
      finisci: esiti => quando(esiti.map(x => x.id), () => { tur = { ids: esiti.map(x => x.id), i: esiti.length - 1, esiti: esiti.map(x => Object.assign({ lode: 0, dx: 1 }, x)) }; v = null; fineTurno(); }),
      controllo: () => (ctl ? { i: ctl.i, n: ctl.ids.length, id: ctl.ids[ctl.i], punti: ctl.punti, r: Object.assign({}, ctl.r), giuste: { q1: ctl.ord.q1.findIndex(o => o.i === 0), q2: ctl.ord.q2.findIndex(o => o.i === 0) } } : null),
      controlli: () => PAZ.filter(p => p.k).map(p => p.id),
      // scarica i file di tutti i corsi, uno dopo l'altro (le prove che leggono window.CortexPazienti)
      tutti: () => { const cc = []; PAZ.forEach(p => { if (cc.indexOf(p.c) < 0) cc.push(p.c); }); return cc.reduce((pr, c) => pr.then(() => scarica(c)), Promise.resolve()).then(() => Object.keys(PIENI).length); },
      corsiScaricati: () => Object.keys(presi),
      palco, disegni: { busto, corpo, aspetto, misure, tinte, inquadra, punto },
      valuta: () => (v ? valuta() : null), minigiochi: si => cambia(s => { s.mini = !!si; }), scegli: (tipo, i, su) => { if (!v) return; if (tipo === 'es') v.scelte.es[i] = su !== false; else v.scelte[tipo] = i; }, firma, fase: f => { v.fase = f; disegna(); }
    };
  }

  document.querySelectorAll('[data-ambulatorio]').forEach(monta);
})();
