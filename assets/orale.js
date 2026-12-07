/* Cortex · orale.js
   «Orale»: gli esami orali come duelli. Il professore fa una domanda presa dal corso; mentre ci si pensa parte la sua raffica (ogni professore
   ha le sue, con le cose della sua materia), che attraversa un riquadro e va schivata muovendo il proprio viso; poi si sceglie la mossa: Rispondi, Prendi tempo, Fai ripetere, Zaino.
   Ogni risposta giusta alza la convinzione del professore, che e' anche il voto in trentesimi; ogni colpo preso toglie lucidita'.
   Tutto il duello e' disegnato in pixel art su una tela di 130 x 282 pixel, ingrandita senza sfumare (i caratteri e gli attrezzi sono in pixel.js).
   Questo file e' montato da piu' pezzi (orale-src/): attrezzi, disegni, professori, raffiche (il motore), nemici (le raffiche di ognuno), duello, pagina. */
(function () {
  'use strict';
  const G = window.CortexGiochi, P = window.CortexPixel; if (!G || !P) return;
  const CHIAVE = 'cortex-orale-v1', W = 130, H = 282, QUANTE = 5, LUC = 20;
  // dopo un colpo, per INV secondi non se ne prendono altri (era 1,15)
  const INV = 1.35;
  const F57 = P.F57, F35 = P.F35, FT = P.FT, esc = G.esc;
  const C = { NERO: '#1B0F07', INK: '#2B1B10', LEGNO_S: '#3A2418', LEGNO: '#5A3A28', LEGNO_C: '#8A5A34', LEGNO_L: '#C99A5B', PIANO_C: '#D9A05B', PIANO_L: '#F0C080',
    CREMA: '#FFF3D6', CREMA_O: '#E3D3AE', BIANCO: '#FFFFFF', MUTO: '#C9B48A', GIALLO: '#FFD23F', GIALLO_O: '#C99700', ROSSO: '#FF6B6B', AZZURRO: '#5FE3FF', VERDE: '#5FD068', BLU: '#4FA8FF',
    LAV: '#1F4238', LAV2: '#27503F', LAV3: '#183429', GESSO: '#DDEBDD', GESSO2: '#9DB7A6', MURO: '#4A3024', MURO2: '#513628', CAMPO: '#17111D', CAMPO2: '#0D0911', CAMPO3: '#241B2E',
    OSSO: '#E8DCC0', OSSO_O: '#B8A888', VINO: '#A8323A', VIOLA: '#6A5878' };
  const ridotto = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const leggi = () => { const s = G.leggi(CHIAVE, {}); G.diOggi(s); if (!s.esami || typeof s.esami !== 'object') s.esami = {}; if (!s.visto || typeof s.visto !== 'object') s.visto = {}; return s; };
  const cambia = f => { const s = leggi(); f(s, G.diOggi(s)); G.scrivi(CHIAVE, s); };
  const limita = (v, a, b) => Math.max(a, Math.min(b, v));
  const Suoni = P.suoni('cortex-orale-suono');

  /* ---------- disegnare a pixel: rettangoli pieni, cornici, linee a scalini ---------- */
  const ret = (x, x0, y0, x1, y1, col) => { x.fillStyle = col; x.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1); };
  const pt = (x, i, j, col) => { x.fillStyle = col; x.fillRect(i, j, 1, 1); };
  const cornice = (x, x0, y0, x1, y1, col) => { x.fillStyle = col; x.fillRect(x0, y0, x1 - x0 + 1, 1); x.fillRect(x0, y1, x1 - x0 + 1, 1); x.fillRect(x0, y0, 1, y1 - y0 + 1); x.fillRect(x1, y0, 1, y1 - y0 + 1); };
  function linea(x, x0, y0, x1, y1, col) {
    x.fillStyle = col; x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (;;) { x.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  // scrive al centro di un tratto largo `quanto` che comincia in x0
  const alCentro = (x, x0, quanto, y, testo, col, f, k) => P.scrivi(x, x0 + Math.floor((quanto - P.largo(testo, f, k)) / 2), y, testo, col, f, k);

  /* ================= i disegni fissi =================
     Le sagome sono mappe di caratteri (P.figura); l'aula si compone una volta per professore su due tele, dietro e davanti al professore. */
  const SCHELETRO = P.figura(['....#####....', '...#######...', '..#########..', '..#kk###kk#..', '..#kk###kk#..', '..####k####..', '...#######...', '...#k#k#k#...', '....#####....',
    '......o......', '..####o####..', '.#.#######.#.', '.#....o....#.', '.#.#######.#.', '.#....o....#.', '.o.#######.o.', '.#....o....#.', '.#..#####..#.',
    '.#....o....#.', '.#.###o###.#.', '.o.#.###.#.o.', '.#..#...#..#.', '....#...#....', '....#...#....', '....#...#....', '....#...#....', '....o...o....',
    '....#...#....', '....#...#....', '....#...#....', '....#...#....', '....#...#....', '....#...#....', '....#...#....', '....#...#....', '....#...#....'], { '#': C.OSSO, o: C.OSSO_O, k: C.INK });
  const LAMPADA = P.figura(['...ggggggggggg...', '..gGGhhhGGGGGGg..', '.gGGhGGGGGGGGGGg.', '.gGGGGGGGGGGGGGg.', '..yyyyyyyyyyyyy..', '........bB.......', '........bB.......', '........bB.......',
    '........bB.......', '........bB.......', '........bB.......', '......bBBBBb.....', '.....bBBBBBBb....'], { g: '#17503C', G: '#2F9A72', h: '#9AE8C4', y: '#FFF6C8', b: '#8A6A1F', B: '#E8C050' });
  const OROLOGIO = P.figura(['....#####....', '..##ccccc##..', '.#ccccccccc#.', '.#ccccccccc#.', '#ccccccccccc#', '#ccccccccccc#', '#ccccccccccc#', '#ccccccccccc#', '#ccccccccccc#', '.#ccccccccc#.', '.#ccccccccc#.', '..##ccccc##..', '....#####....'], { '#': C.INK, c: C.CREMA });
  const ALONE_IO = P.alone(18, [140, 165, 255], .5, 1.4), ALONE_SCUDO = P.alone(15, [255, 210, 63], .55, 1.2);
  // una sagoma girata di tanti gradi, sempre a bordi netti
  function ruota(s, gradi) {
    const n = Math.ceil(Math.hypot(s.width, s.height)) + 2, c = P.nuova(n, n), x = c.getContext('2d');
    x.translate(n / 2, n / 2); x.rotate(gradi * Math.PI / 180); x.drawImage(s, -s.width / 2, -s.height / 2); return c;
  }
  const AVVISO = P.figura(['.....#.....', '....#R#....', '....#R#....', '...#RcR#...', '...#RcR#...', '..#RRcRR#..', '..#RRRRR#..', '.#RRRcRRR#.', '.#RRRRRRR#.', '###########'], { '#': '#7A1F33', R: '#FF4D6D', c: C.CREMA });

  // il fumetto del professore (con la punta) e il riquadro delle note (senza): tele grandi quanto il gioco, da stendere sopra
  function fumetto(punta) {
    const c = P.nuova(W, H), x = c.getContext('2d');
    ret(x, 3, 112, 128, 147, C.NERO); ret(x, 2, 111, 127, 146, punta ? C.CREMA : '#F1E6C8'); cornice(x, 2, 111, 127, 146, C.INK);
    ret(x, 3, 112, 126, 112, C.BIANCO); ret(x, 3, 112, 3, 145, C.BIANCO); ret(x, 4, 145, 126, 145, C.CREMA_O); ret(x, 126, 113, 126, 145, C.CREMA_O);
    x.clearRect(2, 111, 1, 1); x.clearRect(127, 111, 1, 1); pt(x, 2, 146, C.NERO); pt(x, 127, 146, C.NERO);
    [[3, 112], [126, 112], [3, 145], [126, 145]].forEach(p => pt(x, p[0], p[1], C.INK));
    if (punta) { for (let i = 0; i < 7; i++) { const y = 105 + i; if (i) ret(x, 92 - i + 1, y, 92 + i - 1, y, C.CREMA); pt(x, 92 - i, y, C.INK); pt(x, 92 + i, y, C.INK); } pt(x, 92, 105, C.INK); ret(x, 87, 112, 97, 112, C.CREMA); }
    return c;
  }
  const FUMETTO = { prof: fumetto(true), nota: fumetto(false) };

  // il fondo del riquadro delle domande: 120 x 62, puntini, una luce al centro, gli angoli in penombra
  const AW = 120, AH = 62, AX = 5, AY = 152;
  const CAMPO = (() => {
    const c = P.nuova(AW, AH), x = c.getContext('2d'); ret(x, 0, 0, AW - 1, AH - 1, C.CAMPO);
    for (let j = 1; j < AH; j += 6) for (let i = 2; i < AW; i += 6) pt(x, i, j, C.CAMPO3);
    P.luce(x, (i, j) => Math.max(0, 1 - Math.hypot((i - 60) / 66, (j - 31) / 40)), [22, 15, 32], 1, [0, 0, AW - 1, AH - 1]);
    P.buio(x, (i, j) => Math.max(0, Math.pow((i - 60) / 62, 2) + Math.pow((j - 31) / 33, 2) - .8) * 1.6, .5, [0, 0, AW - 1, AH - 1]);
    return c;
  })();

  // una mappa di caratteri ingrandita tre volte smussando le scalette (Scale3x): cosi' il simbolo sulla lavagna sembra disegnato, non gonfiato
  function triplo(righe) {
    const h = righe.length, w = righe[0].length, at = (i, j) => (j < 0 || j >= h || i < 0 || i >= w ? '.' : righe[j][i]), out = [];
    for (let j = 0; j < h; j++) {
      const r = ['', '', ''];
      for (let i = 0; i < w; i++) {
        const A = at(i - 1, j - 1), B = at(i, j - 1), Cc = at(i + 1, j - 1), D = at(i - 1, j), E = at(i, j), F = at(i + 1, j), Gg = at(i - 1, j + 1), Hh = at(i, j + 1), I = at(i + 1, j + 1);
        let e = [E, E, E, E, E, E, E, E, E];
        if (B !== Hh && D !== F) e = [D === B ? D : E, (D === B && E !== Cc) || (B === F && E !== A) ? B : E, B === F ? F : E, (D === B && E !== Gg) || (D === Hh && E !== A) ? D : E, E, (B === F && E !== I) || (Hh === F && E !== Cc) ? F : E, D === Hh ? D : E, (D === Hh && E !== I) || (Hh === F && E !== Gg) ? Hh : E, Hh === F ? F : E];
        r[0] += e[0] + e[1] + e[2]; r[1] += e[3] + e[4] + e[5]; r[2] += e[6] + e[7] + e[8];
      }
      out.push(r[0], r[1], r[2]);
    }
    return out;
  }
  // il plesso brachiale a gessi colorati (la lavagna di Anatomia)
  function plesso(b) {
    const GL = '#F2DC7A', GP = '#F2A6B6', GM = '#A6D8F2';
    [['C5', 30], ['C6', 37], ['C7', 44], ['C8', 51], ['T1', 58]].forEach(e => { P.scrivi(b, 10, e[1], e[0], C.GESSO, F35); ret(b, 18, e[1] + 2, 23, e[1] + 2, C.GESSO); });
    [[23, 32, 26, 35, C.GESSO], [23, 39, 27, 35, C.GESSO], [26, 35, 31, 35, C.GESSO], [23, 46, 31, 46, C.GESSO], [23, 53, 27, 57, C.GESSO], [23, 60, 26, 57, C.GESSO], [26, 57, 31, 57, C.GESSO],
     [31, 35, 37, 46, C.GESSO2], [31, 57, 37, 46, C.GESSO2], [31, 46, 37, 36, C.GESSO2], [31, 35, 37, 36, C.GESSO], [31, 46, 37, 46, C.GESSO], [31, 57, 37, 56, C.GESSO],
     [37, 36, 43, 36, GL], [43, 36, 46, 33, GL], [43, 36, 46, 39, GL], [37, 46, 47, 46, GP], [37, 56, 43, 56, GM], [43, 56, 46, 53, GM], [43, 56, 46, 59, GM]].forEach(l => linea(b, l[0], l[1], l[2], l[3], l[4]));
  }
  /* l'aula di un professore: { dietro, davanti }. sagoma = la figura del professore (per l'ombra sul muro).
     dietro: muro, lavagna con il simbolo della materia, orologio (senza lancette: quelle segnano l'ora vera), scheletro, cattedra;
     davanti: solo la cattedra e cio' che ci sta sopra, da ridisegnare sopra il professore. */
  function aula(prof, sagoma) {
    const rnd = G.casuale(G.semeDa('aula-' + prof.slug));
    const B = P.nuova(W, H), b = B.getContext('2d');
    ret(b, 0, 20, W - 1, 93, C.MURO);
    for (let i = 0; i < W; i++) if ((i >> 2) & 1) ret(b, i, 23, i, 77, C.MURO2);
    ret(b, 0, 20, W - 1, 21, C.LEGNO_S); ret(b, 0, 22, W - 1, 22, C.LEGNO);
    ret(b, 0, 78, W - 1, 93, C.LEGNO_S); ret(b, 0, 78, W - 1, 78, C.LEGNO_C); ret(b, 0, 79, W - 1, 79, C.LEGNO);
    for (let i = 6; i < W; i += 10) { ret(b, i, 80, i, 93, C.INK); ret(b, i + 1, 81, i + 1, 93, '#4A3020'); }
    // la lavagna
    ret(b, 7, 71, 89, 71, '#33201A'); ret(b, 89, 28, 89, 71, '#33201A');
    ret(b, 6, 26, 88, 70, C.LEGNO_L); ret(b, 6, 26, 88, 26, C.PIANO_L); ret(b, 6, 70, 88, 70, C.LEGNO_C); ret(b, 88, 27, 88, 70, C.LEGNO_C);
    ret(b, 8, 28, 86, 66, C.LAV); ret(b, 8, 28, 86, 28, C.LAV3); ret(b, 8, 28, 8, 66, C.LAV3);
    for (let i = 0; i < 330; i++) pt(b, 9 + Math.floor(rnd() * 78), 29 + Math.floor(rnd() * 38), rnd() < .65 ? C.LAV2 : C.LAV3);
    for (let i = 0; i < 33; i++) pt(b, 11 + Math.floor(rnd() * 22), 63 + Math.floor(rnd() * 3), C.LAV2);
    ret(b, 7, 67, 87, 69, C.LEGNO_L); ret(b, 7, 67, 87, 67, C.PIANO_L);
    ret(b, 40, 66, 43, 66, C.BIANCO); ret(b, 46, 66, 47, 66, '#F2DC7A'); ret(b, 50, 66, 52, 66, '#F2A6B6'); ret(b, 12, 65, 19, 65, C.LEGNO_S); ret(b, 12, 66, 19, 66, C.CREMA_O);
    if (prof.slug === 'anatomia') plesso(b);
    else {
      triplo(prof.icona).forEach((r, j) => { for (let i = 0; i < r.length; i++) { const col = r[i] === '#' ? C.GESSO : r[i] === 'o' ? '#F2DC7A' : ''; if (col) pt(b, 13 + i, 33 + j, rnd() < .1 ? C.LAV2 : rnd() < .25 ? (r[i] === '#' ? C.GESSO2 : '#C9B45A') : col); } });
      [48, 53, 58].forEach(y => { let i = 44; while (i < 64) { const l = 2 + Math.floor(rnd() * 5); ret(b, i, y, Math.min(65, i + l), y, C.GESSO2); i += l + 2 + Math.floor(rnd() * 2); } });
    }
    prof.lavagna.forEach((r, i) => P.scrivi(b, 50, 30 + i * 7, r, C.GESSO, F35));
    for (let i = 50; i < 85; i += 2) pt(b, i, 30 + prof.lavagna.length * 7, C.GESSO2);
    // l'orologio e lo scheletro sul suo sostegno, con le loro ombre
    b.drawImage(P.tinta(OROLOGIO, '#33201A'), 112, 28); b.drawImage(OROLOGIO, 111, 27);
    [[117, 29], [117, 37], [113, 33], [121, 33]].forEach(p => pt(b, p[0], p[1], C.LEGNO_C));
    ret(b, 119, 60, 119, 93, C.INK);
    b.save(); b.beginPath(); b.rect(0, 23, W, 71); b.clip();
    b.globalAlpha = .26; b.drawImage(P.tinta(SCHELETRO, '#000000'), 115, 59);
    if (sagoma) { b.globalAlpha = .3; b.drawImage(P.tinta(sagoma, '#000000'), 48, 39); }
    b.restore(); b.globalAlpha = 1;
    b.drawImage(SCHELETRO, 113, 58);
    // la cattedra e cio' che ci sta sopra, su una tela a parte (serve anche da sagoma di cio' che sta davanti al professore)
    const M = P.nuova(W, H), m = M.getContext('2d');
    ret(m, 0, 94, W - 1, 97, C.PIANO_C); ret(m, 0, 94, W - 1, 94, C.PIANO_L); ret(m, 0, 97, W - 1, 97, C.LEGNO_C);
    [[30, 36, 96], [48, 57, 95], [82, 88, 96], [112, 120, 95], [4, 9, 96]].forEach(v => ret(m, v[0], v[2], v[1], v[2], '#C48C4C'));
    ret(m, 0, 98, W - 1, 108, C.LEGNO_C); ret(m, 0, 98, W - 1, 98, C.LEGNO); ret(m, 0, 108, W - 1, 108, C.INK);
    const lt = P.largo(prof.targa, F35), tw = lt + 9, tx = limita(54 - (tw >> 1), 4, 84 - tw);
    const cassetto = (x0, x1) => { cornice(m, x0, 100, x1, 106, C.LEGNO); ret(m, x0 + 1, 101, x1 - 1, 101, '#A06A3C'); ret(m, x0 + 1, 101, x0 + 1, 105, '#A06A3C'); const c = (x0 + x1) >> 1; ret(m, c - 1, 103, c + 1, 103, C.PIANO_L); ret(m, c - 1, 104, c + 1, 104, C.INK); };
    if (tx >= 29) cassetto(3, 26); cassetto(102, 126);
    ret(m, tx, 99, tx + tw - 1, 107, C.GIALLO_O); cornice(m, tx, 99, tx + tw - 1, 107, C.INK); ret(m, tx + 1, 100, tx + tw - 2, 100, C.GIALLO); ret(m, tx + 1, 106, tx + tw - 2, 106, '#8A6A00');
    pt(m, tx + 2, 103, C.INK); pt(m, tx + tw - 3, 103, C.INK); P.scrivi(m, tx + 5, 101, prof.targa, C.INK, F35);
    [[23, 38, 91, '#B5383C', '#D9585C'], [24, 36, 88, '#3A6EA5', '#5F92C9'], [26, 35, 85, '#3F8F5A', '#63B37E']].forEach(v => { ret(m, v[0], v[2], v[1], v[2] + 2, v[3]); ret(m, v[0], v[2], v[1] - 2, v[2], v[4]); ret(m, v[1], v[2], v[1], v[2] + 2, C.CREMA); pt(m, v[0] + 3, v[2] + 1, C.GIALLO); });
    ret(m, 42, 88, 46, 93, C.CREMA); cornice(m, 42, 88, 46, 93, C.INK); pt(m, 44, 91, C.CREMA_O); ret(m, 43, 84, 43, 87, C.GIALLO); pt(m, 43, 83, C.INK); ret(m, 45, 85, 45, 87, C.ROSSO); pt(m, 45, 84, C.BIANCO);
    ret(m, 64, 91, 76, 93, '#2F5FA8'); ret(m, 64, 91, 76, 91, '#5F8FD8'); pt(m, 70, 92, C.GIALLO); pt(m, 71, 92, C.GIALLO); linea(m, 79, 93, 84, 91, C.NERO); pt(m, 85, 91, C.GIALLO);
    ret(m, 101, 93, 109, 93, C.CREMA_O); ret(m, 103, 89, 107, 92, C.BIANCO); ret(m, 103, 89, 107, 89, C.LEGNO); pt(m, 108, 90, C.BIANCO); pt(m, 108, 91, C.BIANCO);
    [[25, 40], [43, 48], [66, 78], [102, 111]].forEach(v => ret(m, v[0], 94, v[1], 94, '#B8823F'));
    // tutto insieme: penombra agli angoli, luce della lampada, poi la lampada
    const T = P.nuova(W, H), t = T.getContext('2d'); t.drawImage(B, 0, 0); t.drawImage(M, 0, 0);
    P.buio(t, (i, j) => Math.max(0, Math.pow((i - 70) / 78, 2) + Math.pow((j - 62) / 56, 2) - .62) * 1.5, .42, [0, 20, W - 1, 108]);
    P.luce(t, (i, j) => { if (j < 86) return 0; const hw = 9 + (j - 86) * 1.9, dx = Math.abs(i - 11.5); return dx < hw ? Math.pow(1 - (j - 86) / 14, .8) * (1 - Math.pow(dx / hw, 2)) : 0; }, [150, 108, 38], .8, [0, 86, 46, 99], 3);
    P.luce(t, (i, j) => Math.max(0, 1 - Math.hypot(i - 11.5, (j - 84) * 1.2) / 12), [110, 90, 40], .3, [0, 70, 26, 85], 2);
    [t, m].forEach(x => { ret(x, 3, 94, 24, 94, '#FFE2A8'); x.drawImage(LAMPADA, 3, 81); [[6, 88], [17, 90], [20, 87], [9, 91]].forEach(p => pt(x, p[0], p[1], '#FFE9B0')); });
    const D = P.nuova(W, H), d = D.getContext('2d'); d.drawImage(T, 0, 0); d.globalCompositeOperation = 'destination-in'; d.drawImage(M, 0, 0);
    return { dietro: T, davanti: D };
  }

  // un tasto con il suo rilievo. stato: 'primo' (giallo), '' (crema), 'spento'; scelto = col bordo acceso; righe = una o due scritte (F57), sotto = riga piccola (F35)
  function tasto(x, x0, y0, w, h, righe, opz) {
    opz = opz || {};
    const x1 = x0 + w - 1, y1 = y0 + h - 1, primo = opz.stato === 'primo', spento = opz.stato === 'spento';
    const fondo = spento ? '#6E5D4A' : primo ? C.GIALLO : C.CREMA, chiaro = spento ? '#8A7860' : primo ? '#FFF0A8' : C.BIANCO, scuro = spento ? '#544636' : primo ? C.GIALLO_O : C.CREMA_O, inch = spento ? '#3A2E22' : C.INK;
    ret(x, x0 + 1, y0 + 1, x1 + 1, y1 + 1, C.NERO); ret(x, x0, y0, x1, y1, fondo); cornice(x, x0, y0, x1, y1, C.INK);
    ret(x, x0 + 1, y0 + 1, x1 - 1, y0 + 1, chiaro); ret(x, x0 + 1, y0 + 1, x0 + 1, y1 - 1, chiaro); ret(x, x0 + 1, y1 - 2, x1 - 1, y1 - 1, scuro); ret(x, x1 - 1, y0 + 2, x1 - 1, y1 - 1, scuro);
    [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(p => pt(x, p[0], p[1], C.INK));
    const alto = righe.length * 8 - 1 + (opz.sotto ? 7 : 0); let y = y0 + Math.floor((h - 1 - alto) / 2);
    righe.forEach(r => { if (opz.sinistra) P.scrivi(x, x0 + 5, y, r, inch, F57); else alCentro(x, x0, w, y, r, inch, F57); y += 8; });
    if (opz.sotto) { if (opz.sinistra) P.scrivi(x, x0 + 5, y + 1, opz.sotto, spento ? '#3A2E22' : '#7A5A2A', F35); else alCentro(x, x0, w, y + 1, opz.sotto, spento ? '#3A2E22' : '#7A5A2A', F35); }
    if (opz.angolo) { const lw = P.largo(opz.angolo, F35); ret(x, x1 - lw - 4, y0 + 2, x1 - 2, y0 + 8, inch); P.scrivi(x, x1 - lw - 2, y0 + 3, opz.angolo, spento ? '#8A7860' : C.GIALLO, F35); }
    if (opz.scelto) { cornice(x, x0 - 1, y0 - 1, x1 + 1, y1 + 1, C.GIALLO); cornice(x, x0, y0, x1, y1, C.INK); }
  }

  /* ================= i professori =================
     Uno per corso. cfg = la figura (motore degli avatar); icona = il simbolo della materia, 9 x 9: va col gesso sulla lavagna e vola nel riquadro;
     car = il carattere (da li' vengono le battute); le sue tre raffiche e i suoi «nemici» stanno in 32-36-nemici.js. Le battute danno del Lei e non dicono mai
     se chi gioca e' uomo o donna. */
  const U = (pelle, capelli, tinta, altro) => Object.assign({ specie: 's-umano', pelle, capelli, tinta, occhi: 'o-mandorla', sopracciglia: 's-dritte', naso: 'n-linea', bocca: 'b-neutra', vestito: 'v-camice', colore: 'k-bianco' }, altro || {});
  const PROFESSORI = [
    { slug: 'fisica', anno: 0, titolo: 'Fisica', breve: 'FISICA', nome: 'Prof. Vettori', car: 'distratto', colore: '#7FD4FF', lavagna: ['FISICA'],
      intro: 'Buongiorno. Lei è qui per... l\'esame, giusto. Fisica. Cominciamo, prima che me ne dimentichi.',
      cfg: U('p3', 'c-ricci', 't-grigio', { barba: 'ba-baffi', sopracciglia: 's-folte', vestito: 'v-giacca', colore: 'k-grigio' }),
      icona: ['.oo...oo.', '.oo...oo.', '.##...##.', '.##...##.', '.##...##.', '.##...##.', '.###.###.', '..#####..', '...###...'] },
    { slug: 'chimica', anno: 0, titolo: 'Chimica', breve: 'CHIMICA', nome: 'Prof.ssa Mole', car: 'severo', colore: '#8CE99A', lavagna: ['CHIMICA'],
      intro: 'Libretto sul banco. Qui le reazioni devono bilanciare: anche le sue risposte.',
      cfg: U('p2', 'c-caschetto', 't-nero', { occhiali: 'g-squadrati', sopracciglia: 's-decise', collo: 'a-cartellino' }),
      icona: ['...###...', '...#.#...', '...#.#...', '..#...#..', '..#...#..', '.#ooooo#.', '.#ooooo#.', '#ooooooo#', '#########'] },
    { slug: 'biologia', anno: 0, titolo: 'Biologia', breve: 'BIOLOGIA', nome: 'Prof. Nucleo', car: 'gentile', colore: '#B6F06A', lavagna: ['BIOLOGIA'],
      intro: 'Prego, si accomodi. Parliamo di cellule: con calma, una alla volta.',
      cfg: U('p5', 'c-corto', 't-castano', { barba: 'ba-corta', vestito: 'v-dolcevita', colore: 'k-menta' }),
      icona: ['..#####..', '.#.....#.', '#..oo...#', '#.oooo..#', '#.oooo..#', '#..oo...#', '#.......#', '.#.....#.', '..#####..'] },
    { slug: 'istologia', anno: 1, titolo: 'Istologia', breve: 'ISTOLOGIA', nome: 'Prof.ssa Vetrini', car: 'teatrale', colore: '#F2A6D0', lavagna: ['ISTOLOGIA'],
      intro: 'Ah, l\'istologia! Un mondo intero su un vetrino. Mi mostri che cosa ha visto!',
      cfg: U('p1', 'c-chignon', 't-rosso', { occhiali: 'g-tondi', sopracciglia: 's-arcuate', vestito: 'v-giacca', colore: 'k-viola', collo: 'a-catena' }),
      icona: ['.........', '#########', '#.......#', '#..ooo..#', '#.ooooo.#', '#..ooo..#', '#.......#', '#########', '.........'] },
    { slug: 'anatomia', anno: 1, titolo: 'Anatomia umana', breve: 'ANATOMIA', nome: 'Prof. Tibia', car: 'severo', colore: '#F0E2C0', lavagna: ['PLESSO', 'BRACHIALE'],
      intro: 'Si sieda. Anatomia: ogni cosa ha un nome, e io li voglio tutti.',
      cfg: U('p2', 'c-rasato', 't-grigio', { barba: 'ba-piena', occhiali: 'g-tondi', sopracciglia: 's-folte', occhi: 'o-decisi', vestito: 'v-camicia', colore: 'k-rosso', collo: 'a-papillon' }),
      icona: ['.........', '.##...##.', '####.####', '.#######.', '.#######.', '####.####', '.##...##.', '.........', '.........'] },
    { slug: 'genetica', anno: 2, titolo: 'Genetica', breve: 'GENETICA', nome: 'Prof.ssa Elica', car: 'ironico', colore: '#C4A0FF', lavagna: ['GENETICA'],
      intro: 'Vediamo che cosa ha ereditato dalle mie lezioni. Lo scopriremo presto.',
      cfg: U('p7', 'c-afro', 't-nero', { sopracciglia: 's-alzato', vestito: 'v-camicia', colore: 'k-giallo', collo: 'a-catena' }),
      icona: ['##.....##', '.##ooo##.', '..##.##..', '...###...', '..##.##..', '.##ooo##.', '##.....##', '.##ooo##.', '..##.##..'] },
    { slug: 'immunologia', anno: 2, titolo: 'Immunologia', breve: 'IMMUNOLOGIA', nome: 'Prof.ssa Timo', car: 'gentile', colore: '#FFD27F', lavagna: ['IMMUNO-', 'LOGIA'],
      intro: 'Buongiorno! Non si difenda troppo: qui gli anticorpi li interrogo io.',
      cfg: U('p4', 'c-lungo', 't-castano', { occhi: 'o-sorridenti', collo: 'a-fonendo' }),
      icona: ['#o.....o#', '.#o...o#.', '..#o.o#..', '...#o#...', '....#....', '....#o...', '....#o...', '....#o...', '....#o...'] },
    { slug: 'patologia-generale', anno: 3, titolo: 'Patologia generale', breve: 'PATOLOGIA', nome: 'Prof. Necrosi', car: 'teatrale', colore: '#FF9F6B', lavagna: ['PATOLOGIA', 'GENERALE'],
      intro: 'Benvenuti alla fine di ogni cellula! Mi racconti come si muore, e come ci si salva.',
      cfg: U('p1', 'c-calvo', 't-nero', { barba: 'ba-pizzetto', occhiali: 'g-monocolo', sopracciglia: 's-arcuate', vestito: 'v-smoking', colore: 'k-nero', collo: 'a-papillon' }),
      icona: ['....#....', '....##...', '...###...', '..####.#.', '..#######', '.###o####', '.##ooo###', '.##ooo##.', '..#####..'] },
    { slug: 'farmacologia', anno: 3, titolo: 'Farmacologia', breve: 'FARMACOLOGIA', nome: 'Prof. Placebo', car: 'ironico', colore: '#7FE3D4', lavagna: ['FARMACO-', 'LOGIA'],
      intro: 'Si accomodi. Questo esame fa effetto anche se non ci crede.',
      cfg: U('p6', 'c-ciuffo', 't-moro', { barba: 'ba-baffi', sopracciglia: 's-alzato', vestito: 'v-giacca', colore: 'k-blu' }),
      icona: ['.........', '.........', '.#######.', '#...#ooo#', '#...#ooo#', '#...#ooo#', '.#######.', '.........', '.........'] },
    { slug: 'ematologia', anno: 3, titolo: 'Malattie del sangue', breve: 'EMATOLOGIA', nome: 'Prof.ssa Piastrina', car: 'distratto', colore: '#FF7A8A', lavagna: ['EMATO-', 'LOGIA'],
      intro: 'Dunque, dunque... il sangue. Sì. Dove ho messo le domande? Ah, eccole.',
      cfg: U('p2', 'c-mossi', 't-biondo', { occhiali: 'g-tondi', occhi: 'o-assonnati', collo: 'a-cartellino' }),
      icona: ['....#....', '....#....', '...###...', '...###...', '..#####..', '.#######.', '.##o####.', '.#o#####.', '..#####..'] },
    { slug: 'endocrinologia', anno: 3, titolo: 'Endocrinologia', breve: 'ENDOCRINOL.', nome: 'Prof. Ipofisi', car: 'gentile', colore: '#FFC46B', lavagna: ['ENDOCRI-', 'NOLOGIA'],
      intro: 'Benvenuti. Qui comandano gli ormoni: vediamo insieme chi comanda chi.',
      cfg: U('p8', 'c-rasato', 't-nero', { barba: 'ba-piena', occhi: 'o-sorridenti', vestito: 'v-camicia', colore: 'k-menta', collo: 'a-fonendo' }),
      icona: ['.........', '##.....##', '###...###', '###...###', '####o####', '####o####', '.###.###.', '..#...#..', '.........'] },
    { slug: 'microbiologia', anno: 3, titolo: 'Microbiologia', breve: 'MICROBIOL.', nome: 'Prof. Bacilli', car: 'distratto', colore: '#A8E06A', lavagna: ['MICRO-', 'BIOLOGIA'],
      intro: 'Non tocchi niente, è tutto in coltura. Compreso il mio pranzo. Cominciamo?',
      cfg: U('p3', 'c-punte', 't-grigio', { occhiali: 'g-squadrati', occhi: 'o-tondi' }),
      icona: ['#.......#', '.#.....#.', '..#####..', '.#o.o.o#.', '.#.o.o.#.', '.#o.o.o#.', '..#####..', '.#.....#.', '#.......#'] },
    { slug: 'cardiologia', anno: 4, titolo: 'Cardiologia', breve: 'CARDIOLOGIA', nome: 'Prof.ssa Sistole', car: 'severo', colore: '#FF6B7F', lavagna: ['CARDIO-', 'LOGIA'],
      intro: 'Sessanta battiti al minuto: mantenga questo ritmo anche nelle risposte.',
      cfg: U('p5', 'c-coda', 't-moro', { sopracciglia: 's-decise', occhi: 'o-decisi', vestito: 'v-primario', colore: 'k-rosso', collo: 'a-fonendo' }),
      icona: ['.##...##.', '####.####', '#########', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'] },
    { slug: 'nefrologia', anno: 4, titolo: 'Nefrologia e Urologia', breve: 'NEFROLOGIA', nome: 'Prof. Nefrone', car: 'ironico', colore: '#E8A06A', lavagna: ['NEFRO-', 'LOGIA'],
      intro: 'Si accomodi. Filtro tutto quello che dice: vediamo che cosa resta.',
      cfg: U('p2', 'c-corto', 't-biondo', { occhiali: 'g-tondi', sopracciglia: 's-alzato', collo: 'a-fonendo' }),
      icona: ['..####...', '.######..', '#######..', '######...', '#####oo..', '######...', '#######..', '.######..', '..####...'] },
    { slug: 'ortopedia', anno: 4, titolo: 'Ortopedia', breve: 'ORTOPEDIA', nome: 'Prof. Gesso', car: 'teatrale', colore: '#E8E8F0', lavagna: ['ORTOPEDIA'],
      intro: 'Ossa, leve e viti! In piedi... anzi no, resti pure lì. Si comincia!',
      cfg: U('p4', 'c-rasato', 't-castano', { barba: 'ba-corta', sopracciglia: 's-folte', vestito: 'v-divisa', colore: 'k-blu' }),
      icona: ['..####...', '..#oo#...', '..####...', '..#oo#...', '..####...', '..#####..', '..#######', '..#######', '.........'] },
    { slug: 'pneumologia', anno: 4, titolo: 'Pneumologia', breve: 'PNEUMOLOGIA', nome: 'Prof.ssa Alveoli', car: 'gentile', colore: '#9AD8FF', lavagna: ['PNEUMO-', 'LOGIA'],
      intro: 'Un bel respiro, e cominciamo. Vedrà che l\'aria non manca.',
      cfg: U('p9', 'c-treccia', 't-nero', { occhi: 'o-ciglia', collo: 'a-fonendo' }),
      icona: ['....#....', '....#....', '.##.#.##.', '###.#.###', '###.#.###', '####.####', '####.####', '###...###', '.#.....#.'] },
    { slug: 'gastroenterologia', anno: 4, titolo: 'Gastroenterologia', breve: 'GASTROENT.', nome: 'Prof. Piloro', car: 'ironico', colore: '#FFB08A', lavagna: ['GASTRO-', 'ENTEROL.'],
      intro: 'Speriamo che abbia digerito il programma. Io l\'ho scritto, e pesa.',
      cfg: U('p3', 'c-calvo', 't-castano', { barba: 'ba-lunga', vestito: 'v-giacca', colore: 'k-notte', collo: 'a-papillon' }),
      icona: ['.##......', '..#......', '..####...', '.######..', '.#######.', '.#######.', '..######.', '...####.#', '......###'] },
    { slug: 'dermatologia', anno: 4, titolo: 'Dermatologia', breve: 'DERMATOLOGIA', nome: 'Prof.ssa Melanina', car: 'teatrale', colore: '#FFD86B', lavagna: ['DERMATO-', 'LOGIA'],
      intro: 'La pelle è il vestito più grande che abbiamo! Mi dica come si legge.',
      cfg: U('p10', 'c-ricci', 't-nero', { occhi: 'o-ciglia', sopracciglia: 's-arcuate', vestito: 'v-dolcevita', colore: 'k-rosa', collo: 'a-catena' }),
      icona: ['....#....', '.#..#..#.', '..#####..', '..#ooo#..', '###ooo###', '..#ooo#..', '..#####..', '.#..#..#.', '....#....'] },
    { slug: 'reumatologia', anno: 4, titolo: 'Reumatologia', breve: 'REUMATOLOGIA', nome: 'Prof. Sinovia', car: 'severo', colore: '#D0B0FF', lavagna: ['REUMATO-', 'LOGIA'],
      intro: 'Qui le cose si infiammano in fretta. Risponda con precisione.',
      cfg: U('p1', 'c-corto', 't-grigio', { barba: 'ba-pizzetto', occhiali: 'g-squadrati', sopracciglia: 's-decise', vestito: 'v-giacca', colore: 'k-grigio' }),
      icona: ['..#.#.#..', '..#.#.#.#', '.o#o#o#.#', '..#.#.#o#', '#.#####.#', '#########', '.#######.', '..#####..', '..#####..'] },
    { slug: 'organi-di-senso', anno: 5, titolo: 'Organi di senso', breve: 'ORG. DI SENSO', nome: 'Prof.ssa Retina', car: 'ironico', colore: '#8AE0E0', lavagna: ['ORGANI', 'DI SENSO'],
      intro: 'La vedo, La sento, e sento pure odore di ripasso dell\'ultima notte. Cominciamo.',
      cfg: U('p2', 'c-caschetto', 't-platino', { occhiali: 'g-tondi', sopracciglia: 's-sottili' }),
      icona: ['.........', '...###...', '.##...##.', '#..ooo..#', '#..o#o..#', '#..ooo..#', '.##...##.', '...###...', '.........'] },
    { slug: 'psichiatria', anno: 5, titolo: 'Psichiatria', breve: 'PSICHIATRIA', nome: 'Prof. Lapsus', car: 'distratto', colore: '#B8A0E8', lavagna: ['PSICHIA-', 'TRIA'],
      intro: 'Mi parli di... come dice? Ah, l\'esame è il suo. Allora chiedo io.',
      cfg: U('p4', 'c-mossi', 't-grigio', { barba: 'ba-piena', occhiali: 'g-tondi', occhi: 'o-assonnati', vestito: 'v-dolcevita', colore: 'k-notte' }),
      icona: ['.#######.', '#.......#', '#.#####.#', '#.#...#.#', '#.#.#.#.#', '#.#.###.#', '#.#.....#', '#.#######', '#........'] },
    { slug: 'neurologia-e-neurochirurgia', anno: 5, titolo: 'Neurologia', breve: 'NEUROLOGIA', nome: 'Prof.ssa Sinapsi', car: 'severo', colore: '#FFA0C8', lavagna: ['NEURO-', 'LOGIA'],
      intro: 'Riflessi pronti. Qui un secondo di ritardo è già un segno clinico.',
      cfg: U('p6', 'c-chignon', 't-nero', { occhiali: 'g-squadrati', sopracciglia: 's-decise', occhi: 'o-decisi', vestito: 'v-giacca', colore: 'k-viola' }),
      icona: ['..##.##..', '.###.###.', '####.####', '#o##.##o#', '####.####', '#o##.#o##', '.###.###.', '..##.##..', '....#....'] },
    { slug: 'malattie-infettive', anno: 5, titolo: 'Malattie infettive', breve: 'INFETTIVE', nome: 'Prof. Contagio', car: 'teatrale', colore: '#9AE86A', lavagna: ['MALATTIE', 'INFETTIVE'],
      intro: 'Resti a un metro! Scherzo. Forse. Mi parli dei miei nemici preferiti!',
      cfg: U('p7', 'c-dread', 't-nero', { barba: 'ba-corta', sopracciglia: 's-folte', viso: 'm-mascherina' }),
      icona: ['#...#...#', '.#..#..#.', '..#####..', '..#o#o#..', '###.#.###', '..#o#o#..', '..#####..', '.#..#..#.', '#...#...#'] },
    { slug: 'pediatria', anno: 5, titolo: 'Pediatria', breve: 'PEDIATRIA', nome: 'Prof.ssa Culla', car: 'gentile', colore: '#FFB8D8', lavagna: ['PEDIATRIA'],
      intro: 'Piano piano, che qui i pazienti sono piccoli. Cominciamo dalle cose semplici.',
      cfg: U('p3', 'c-odango', 't-miele', { occhi: 'o-sorridenti', colore: 'k-rosa', collo: 'a-fonendo' }),
      icona: ['...###...', '...#o#...', '..#####..', '..#...#..', '..#ooo#..', '..#ooo#..', '..#ooo#..', '..#ooo#..', '..#####..'] },
    { slug: 'anatomia-patologica', anno: 5, titolo: 'Anatomia patologica', breve: 'ANAT. PATOL.', nome: 'Prof.ssa Biopsia', car: 'ironico', colore: '#E0A0E8', lavagna: ['ANATOMIA', 'PATOLOG.'],
      intro: 'Io guardo le cose molto da vicino. Anche le sue risposte.',
      cfg: U('p1', 'c-lungo', 't-grigio', { occhiali: 'g-monocolo', sopracciglia: 's-alzato' }),
      icona: ['.....##..', '....##...', '...###...', '...##.#..', '..##..#..', '..#...#..', '.######..', '....#....', '.#######.'] },
    { slug: 'ginecologia-e-ostetricia', anno: 6, titolo: 'Ginecologia e Ostetricia', breve: 'GINECOLOGIA', nome: 'Prof.ssa Placenta', car: 'distratto', colore: '#FF9AC0', lavagna: ['GINECO-', 'LOGIA'],
      intro: 'Scusi il ritardo, c\'era un parto. O due. Dove eravamo? Ah, l\'esame.',
      cfg: U('p5', 'c-mossi', 't-rosso', { occhi: 'o-assonnati', vestito: 'v-divisa', colore: 'k-menta', collo: 'a-fonendo' }),
      icona: ['..#####..', '.#.....#.', '.#.....#.', '.#.....#.', '..#####..', '....#....', '..#####..', '....#....', '....#....'] },
    { slug: 'medicina-pubblica', anno: 6, titolo: 'Medicina pubblica', breve: 'MED. PUBBLICA', nome: 'Prof. Protocollo', car: 'severo', colore: '#A0C0FF', lavagna: ['MEDICINA', 'PUBBLICA'],
      intro: 'Modulo compilato? Bene. Procediamo secondo protocollo: domanda, risposta, verbale.',
      cfg: U('p2', 'c-ciuffo', 't-grigio', { barba: 'ba-baffi', occhiali: 'g-squadrati', sopracciglia: 's-decise', vestito: 'v-giacca', colore: 'k-nero', collo: 'a-cartellino' }),
      icona: ['#########', '#...o...#', '#...o...#', '#.ooooo.#', '#...o...#', '.#..o..#.', '.#.....#.', '..#...#..', '...###...'] }
  ];
  PROFESSORI.forEach(p => { p.targa = p.nome.toUpperCase(); });
  const ANNI = ['Semestre filtro', 'Primo anno', 'Secondo anno', 'Terzo anno', 'Quarto anno', 'Quinto anno', 'Sesto anno'];
  const CARATTERI = {
    severo: {
      giusto: ['Corretto. Andiamo avanti.', 'Sì. Vedo che ha aperto il libro.', 'Esatto. Non si monti la testa.', 'Giusto. Prossima domanda.', 'Bene. Era ora.'],
      sbagliato: ['No. Assolutamente no.', 'Sbagliato. E mi dispiace per Lei.', 'Questa è da primo giorno di lezione.', 'No. Mi aspettavo di più.', 'Errore grave. Proseguiamo.'],
      tempo: ['Prenda pure tempo. Io intanto La osservo.', 'Il tempo passa per tutti. Anche per me.', 'Ci pensi. Ma in fretta.'], ripeti: ['Ripeto. Una volta sola.', 'Non era chiaro? Lo ridico più piano.'],
      basta: 'Basta tempo. Risponda.', gia: 'Ho già ripetuto. Risponda.', lode: 'Non lo dico spesso.', alto: 'Un esame solido. Può andare.', medio: 'Sufficiente, e qualcosa in più. Può andare.', basso: 'È un voto. Lo accetti e studi.',
      no: 'Non ci siamo. Torni al prossimo appello.', ko: 'Scena muta. Ci rivediamo al prossimo appello.' },
    ironico: {
      giusto: ['Ma guarda: una risposta giusta.', 'Esatto. Chi l\'avrebbe detto.', 'Giusto. Segno la data sul calendario.', 'Bene. Allora qualcuno studia.', 'Corretto. Mi viene quasi da piangere.'],
      sbagliato: ['Interessante. Sbagliato, ma interessante.', 'No. Però l\'ha detto con grande sicurezza.', 'Questa la racconto in dipartimento.', 'No. Riprovi in un\'altra vita.', 'Sbagliato. Ma apprezzo il coraggio.'],
      tempo: ['Faccia con calma. Lo stipendio arriva lo stesso.', 'Prenda tempo. Io intanto conto le crepe sul muro.', 'Ci pensi pure. Ho tutta la mattina.'], ripeti: ['La ripeto, più lentamente.', 'Certo. Stavolta la scandisco.'],
      basta: 'Il tempo è finito. Anche la mia pazienza.', gia: 'Già ripetuta. Non è una canzone.', lode: 'E non c\'è niente da ridere.', alto: 'Devo ammetterlo: un bell\'esame.', medio: 'Non male. Non bene, ma non male.', basso: 'Lo prenda e scappi.',
      no: 'Ci vediamo al prossimo appello. Porti il libro, stavolta.', ko: 'Si è spenta la luce? Torni quando si riaccende.' },
    gentile: {
      giusto: ['Benissimo, proprio così.', 'Esatto. Si vede che ha studiato.', 'Giusto! Continui così.', 'Molto bene.', 'Perfetto, andiamo avanti.'],
      sbagliato: ['Non proprio. Capita.', 'No, ma non si agiti.', 'Peccato. Ci era quasi.', 'Non è così. Respiri.', 'No. Andiamo avanti con calma.'],
      tempo: ['Prenda il tempo che serve.', 'Con calma. Un bel respiro.', 'Ci pensi pure, non c\'è fretta.'], ripeti: ['Volentieri, la ripeto.', 'Certo: la dico in un altro modo.'],
      basta: 'Adesso però mi serve una risposta.', gia: 'L\'ho già ripetuta: provi a rispondere.', lode: 'È stato un piacere.', alto: 'Un esame davvero bello. Complimenti.', medio: 'Un buon esame. Può andare.', basso: 'La prossima volta andrà meglio.',
      no: 'Oggi non basta. Torni presto: so che ce la fa.', ko: 'Si fermi un momento. Riproviamo al prossimo appello.' },
    distratto: {
      giusto: ['Sì... sì, mi pare giusto.', 'Esatto. Dove eravamo?', 'Giusto. Credo. Sì, giusto.', 'Bene, bene. Avanti.', 'Ah, sì. Proprio così.'],
      sbagliato: ['Mh? No, no. Non è così.', 'No... aspetti. No, confermo: no.', 'Non mi torna. Anzi: è sbagliato.', 'Eh no. Peccato.', 'No. Ma che domanda Le avevo fatto?'],
      tempo: ['Prenda tempo. Io cerco gli occhiali.', 'Sì, sì. Intanto guardo fuori.', 'Faccia pure. Che ore sono?'], ripeti: ['La domanda? Ah, sì. La ripeto.', 'Certo. Se me la ricordo.'],
      basta: 'Abbiamo aspettato abbastanza. Credo.', gia: 'Non l\'avevo già ripetuta? Sì. Risponda.', lode: 'Me lo segno, altrimenti lo dimentico.', alto: 'Un ottimo esame. Dove ho messo il libretto?', medio: 'Bene. Può andare. Credo.', basso: 'O era diciannove? No, no.',
      no: 'Oggi no. Torni... quando c\'è l\'appello.', ko: 'Ha perso il filo? Capita anche a me. Al prossimo appello.' },
    teatrale: {
      giusto: ['Magnifico! Esatto!', 'Sì! Questa è scienza!', 'Giusto! Che soddisfazione.', 'Splendido! Avanti!', 'Esatto! Musica per le mie orecchie.'],
      sbagliato: ['No! Che dolore.', 'Orrore! Non è così.', 'No, no, no! Mi si spezza il cuore.', 'Sbagliato! Il libro piange.', 'Ahimè, no.'],
      tempo: ['Prenda tempo! L\'attesa fa parte dello spettacolo.', 'Rifletta! Io attendo, immobile.', 'Silenzio in aula: qui si pensa.'], ripeti: ['La ripeto! Con più sentimento.', 'Ancora una volta, dall\'inizio!'],
      basta: 'Basta attese! In scena!', gia: 'Il bis l\'ho già concesso. Risponda!', lode: 'Applausi!', alto: 'Un trionfo! Può andare a testa alta.', medio: 'Un esame onesto. Sipario.', basso: 'Il pubblico tace, ma Lei passa.',
      no: 'Tragedia! Ci rivediamo al prossimo appello.', ko: 'Sipario! Riprenderemo al prossimo appello.' }
  };
  const NUMERI = { 18: 'Diciotto', 19: 'Diciannove', 20: 'Venti', 21: 'Ventuno', 22: 'Ventidue', 23: 'Ventitré', 24: 'Ventiquattro', 25: 'Venticinque', 26: 'Ventisei', 27: 'Ventisette', 28: 'Ventotto', 29: 'Ventinove', 30: 'Trenta' };

  /* ================= le raffiche: il motore =================
     Mentre chi gioca pensa alla risposta, i dubbi del professore attraversano il riquadro (120 x 62). Ogni professore ha tre raffiche
     solo sue, con i suoi «nemici» (32-nemici.js); qui c'e' quello che hanno in comune: come si muove un colpo, quando fa centro, come si disegna.

     Una raffica e' una funzione chiamata a ogni passo con S (lo stato), il tempo passato e una memoria tutta sua. Di S usa:
       S.f (durezza, da 0 a 1) · S.px, S.py (dov'e' il viso) · S.rnd() · S.doppia (ce n'e' un'altra insieme)
       S.spara(colpo) · S.linea(...) · S.zona(...) · S.rett(...) · S.avvisa(lato, y, quanto, poi) · S.dopo(secondi, poi)
       S.spinta.x / .y = una forza sul viso (pixel al secondo) e S.vento (per il disegno): da ridare a ogni passo.
     Un colpo: forma ('tondo' se manca; poi 'rett', 'linea', 'zona', 'muro', 'lama', 'livello', 'manubrio', 'margine', 'barre', 'alveolo',
         'freccia', 'ago', 'sperma'; 'ansa' e' solo un disegno)
       x, y, vx, vy, ax, ay · r (raggio) oppure w, h · s (il nome della figura) · q (quale fotogramma) · giro (fotogrammi al secondo) · dir (figura girata secondo la rotta)
       attesa (secondi in cui si vede ma non fa male ne' si muove; con `sempre` il suo fa() gira lo stesso) · vita (secondi, poi sparisce)
       fa(o, dt, S) (un passo tutto suo; true = toglilo) · via(o, S) (finita l'attesa) · fine(o, S) (finita la vita)
       innocuo (non colpisce) · finta (solo disegno d'avviso, o colpo falso) · duro (resta dopo aver colpito) · resta (non esce dai bordi: dura fino in fondo)
       rimb (rimbalzi sulle pareti; con caos cambia rotta) · salti (rimbalzi sul fondo) · danno (2 se manca).
     Le zone, i rettangoli e le linee fatti con S.zona, S.rett, S.linea senza `vita` spariscono appena finita l'attesa (sono avvisi); per farli restare: vita 99. */
  // RAGGIO: il viso si prende i colpi in un cerchio un po' piu' piccolo della sua figura (prima 4,5)
  const RAGGIO = 4.2, TAU = Math.PI * 2;
  // DUREZZA: quanto in fretta scorre il tempo delle raffiche (colpi piu' veloci e piu' fitti); la durata vera resta quella.
  // Era 1,1 (il 10% piu' difficile); il 5 dicembre, con RAGGIO 4,2 e INV 1,35, Orale e' tornato un po' piu' facile
  const DUREZZA = 1;
  // dalla convinzione (0-100) al voto: sotto 54 non si passa; tre risposte giuste (54) valgono 18, cento vale 30
  const votoDi = c => (c < 54 ? Math.floor(c / 3 + 1e-6) : Math.min(30, 18 + Math.round((c - 54) * 12 / 46)));
  // un orologio dentro la memoria della raffica: vero ogni `passo` secondi, la prima volta dopo `primo`
  const ogni = (m, dt, k, primo, passo) => { if (m[k] == null) m[k] = primo; m[k] -= dt; if (m[k] > 0) return false; m[k] += Math.max(.05, passo); return true; };
  const versoDi = (x0, y0, x1, y1, v) => { const a = Math.atan2(y1 - y0, x1 - x0); return { vx: Math.cos(a) * v, vy: Math.sin(a) * v, a }; };
  const distSeg = (px, py, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1, u = limita(((px - x1) * dx + (py - y1) * dy) / L, 0, 1); return Math.hypot(px - x1 - u * dx, py - y1 - u * dy); };
  const CAMPANA = [.14, .41, .8, 1, .8, .41, .14];
  // quanto manca perche' il colpo tocchi il viso (sotto zero = preso)
  function distanza(o, px, py) {
    switch (o.forma) {
      case 'rett': return Math.max(Math.abs(px - o.x) - o.w / 2, Math.abs(py - o.y) - o.h / 2) - RAGGIO + 1.2;
      case 'linea': return distSeg(px, py, o.x1, o.y1, o.x2, o.y2) - o.sp - RAGGIO + 1;
      case 'zona': case 'alveolo': return Math.hypot(px - o.x, py - o.y) - o.r - RAGGIO + 1.5;
      case 'muro': { let d = Math.abs(py - o.y) - o.h / 2 - RAGGIO + 1.2; o.buchi.forEach(b => { d = Math.max(d, b[1] / 2 - RAGGIO + 1.5 - Math.abs(px - b[0])); }); return d; }
      case 'lama': { let d = Math.abs(px - o.x) - o.w / 2 - RAGGIO + 1.2; o.buchi.forEach(b => { d = Math.max(d, b[1] / 2 - RAGGIO + 1.5 - Math.abs(py - b[0])); }); return d; }
      case 'livello': return (AH - o.h - 1) - py;
      case 'manubrio': { const c = Math.cos(o.a) * o.L, s = Math.sin(o.a) * o.L; return distSeg(px, py, o.x - c, o.y - s, o.x + c, o.y + s) - 2.4 - RAGGIO + 1; }
      case 'margine': return Math.min(o.w / 2 - 1 - Math.abs(px - o.x), o.h / 2 - 1 - Math.abs(py - o.y));
      case 'barre': { let d = 99; for (let k = 0; k < 7; k++) { const h = o.H * CAMPANA[k]; d = Math.min(d, Math.max(Math.abs(px - (o.x + (k - 3) * 8)) - 3.5, o.su ? py - h : (AH - h) - py) - RAGGIO + 1.5); } return d; }
      default: return Math.hypot(px - o.x, py - o.y) - o.r - RAGGIO;
    }
  }
  function nuovaRaffica(prof, tipi, f, dur, rnd) {
    const S = { t: 0, dur: dur * DUREZZA, f: limita(f, 0, 1), rnd, colpi: [], avvisi: [], poi: [], px: AW / 2, py: AH / 2 + 6, tipi, mem: tipi.map(() => ({})), spinta: { x: 0, y: 0 }, vento: 0,
      prof, N: NEMICI[prof.slug], doppia: tipi.length > 1, presi: 0, fx: [] };
    // le scintille: solo disegno (rimbalzi, scoppi, colpi a segno, colpi che compaiono). Usano Math.random, non il caso della raffica,
    // cosi' le raffiche restano quelle che erano
    S.sprizza = (x, y, n, col, v, anello) => {
      if (anello) { if (x > -2 && x < AW + 2 && y > -2 && y < AH + 2) S.fx.push({ anello, x, y, t: 0, vita: .18, col }); return; }
      for (let k = 0; k < n && S.fx.length < 90; k++) { const a = Math.random() * TAU, w = (v || 40) * (.4 + Math.random() * .7); S.fx.push({ x, y, vx: Math.cos(a) * w, vy: Math.sin(a) * w, t: 0, vita: .2 + Math.random() * .2, col }); }
    };
    S.spara = o => { if (!o.forma) o.forma = 'tondo'; if (o.r == null) o.r = 3; if (o.danno == null) o.danno = 2; o.eta = 0; o.viva = 0; o.vx = o.vx || 0; o.vy = o.vy || 0; if (o.x == null) o.x = 0; if (o.y == null) o.y = 0; S.colpi.push(o); return o; };
    const fisso = (o, attesa, vita, opz) => { o.attesa = attesa || 0; if (vita) o.vita = vita; else o.avv = 1; o.duro = 1; o.resta = 1; return S.spara(Object.assign(o, opz)); };
    S.linea = (x1, y1, x2, y2, attesa, vita, opz) => fisso({ forma: 'linea', x1, y1, x2, y2, sp: 1.2 }, attesa, vita, opz);
    S.zona = (x, y, r, attesa, vita, opz) => fisso({ forma: 'zona', x, y, r, R: r }, attesa, vita, opz);
    S.rett = (x, y, w, h, attesa, vita, opz) => fisso({ forma: 'rett', x, y, w, h }, attesa, vita, opz);
    S.avvisa = (lato, pos, quanto, poi) => S.avvisi.push({ lato, pos, t: 0, quanto, poi });
    S.dopo = (quanto, poi) => S.poi.push({ t: quanto, poi });
    return S;
  }
  function fuori(o) {
    if (o.forma === 'muro') return (o.y > AH + 8 && o.vy >= 0) || (o.y < -8 && o.vy <= 0);
    if (o.forma === 'lama') return (o.x > AW + 8 && o.vx >= 0) || (o.x < -8 && o.vx <= 0);
    const mx = (o.forma === 'rett' ? o.w / 2 : 0) + 14, my = (o.forma === 'rett' ? o.h / 2 : 0) + 14;
    return o.x < -mx || o.x > AW + mx || o.y > AH + my || (o.y < -my - 2 && o.vy <= 0);
  }
  // un passo della raffica; colpito(colpo) dice se il colpo ha fatto centro. Rende true quando e' finita
  function passoRaffica(S, dt, colpito) {
    dt *= DUREZZA; S.t += dt;
    const viva = S.t < S.dur; S.spinta.x = 0; S.spinta.y = 0; S.vento = 0;
    if (viva) S.tipi.forEach((tipo, i) => S.N.raffiche[tipo](S, dt * (S.doppia ? .62 : 1), S.mem[i]));
    for (let i = S.poi.length - 1; i >= 0; i--) { const p = S.poi[i]; p.t -= dt; if (p.t <= 0) { S.poi.splice(i, 1); if (S.t < S.dur + .5) p.poi(); } }
    for (let i = S.avvisi.length - 1; i >= 0; i--) { const a = S.avvisi[i]; a.t += dt; if (a.t >= a.quanto) { S.avvisi.splice(i, 1); if (S.t < S.dur + .4) a.poi(); } }
    for (let i = S.colpi.length - 1; i >= 0; i--) {
      const o = S.colpi[i]; o.eta += dt;
      if (o.attesa > 0) {
        o.attesa -= dt; if (o.sempre && o.fa) o.fa(o, dt, S);
        if (o.attesa <= 0) { if (o.via) o.via(o, S); if (o.avv || (o.finta && !(o.vita > 0))) S.colpi.splice(i, 1); else if (!o.innocuo && !o.finta && o.forma === 'tondo') S.sprizza(o.x, o.y, 0, null, 0, Math.max(3, o.r + 1.5)); }
        else if (!viva && S.t > S.dur + .3) S.colpi.splice(i, 1);
        continue;
      }
      if (o.fa && o.fa(o, dt, S) === true) { S.colpi.splice(i, 1); continue; }
      if (o.ax) o.vx += o.ax * dt; if (o.ay) o.vy += o.ay * dt;
      o.x += o.vx * dt; o.y += o.vy * dt; o.viva += dt;
      if (o.forma === 'zona' && o.cresce) o.r = o.R * Math.min(1, .25 + .75 * o.viva / o.cresce);
      if (o.rimb > 0 && viva) {
        let b = false;
        if (o.x < o.r + 1 && o.vx < 0) { o.vx = -o.vx; b = true; } else if (o.x > AW - o.r - 1 && o.vx > 0) { o.vx = -o.vx; b = true; }
        if (o.y > AH - o.r - 1 && o.vy > 0) { o.vy = -o.vy; b = true; } else if (o.y < o.r + 1 && o.vy < 0 && o.eta > .5) { o.vy = -o.vy; b = true; }
        if (b) { o.rimb--; S.sprizza(o.x, o.y, 2, null, 30); if (o.caos) { const v = Math.hypot(o.vx, o.vy), a = Math.atan2(o.vy, o.vx) + (S.rnd() - .5) * 1.1; o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v; } }
      }
      if (o.salti > 0 && o.y > AH - o.r - 1 && o.vy > 0) { o.vy = -o.vy * (o.elast || .55); o.salti--; S.sprizza(o.x, AH - 2, 3, null, 26); }
      // a raffica finita quel che resta si spegne in fretta
      if (!viva) { if (o.resta) { if (!(o.vita > 0 && o.vita <= .45)) o.vita = .45; } else if (o.vita > 1) o.vita = 1; }
      if (o.vita > 0) { o.vita -= dt; if (o.vita <= 0) { if (o.fine && viva) { o.fine(o, S); S.sprizza(o.x, o.y, 4, null, 46); } S.colpi.splice(i, 1); continue; } }
      if (!o.resta && fuori(o)) { S.colpi.splice(i, 1); continue; }
      if (!o.innocuo && !o.finta && !o.spento && distanza(o, S.px, S.py) < 0 && colpito(o) && !o.duro) S.colpi.splice(i, 1);
    }
    for (let i = S.fx.length - 1; i >= 0; i--) { const p = S.fx[i]; p.t += dt; if (p.t > p.vita) { S.fx.splice(i, 1); continue; } if (!p.anello) { const k = Math.pow(.06, dt); p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= k; p.vy *= k; } }
    if (S.t > S.dur + 2.4 * DUREZZA) { S.colpi.length = 0; S.avvisi.length = 0; S.poi.length = 0; S.fx.length = 0; }
    return !viva && !S.colpi.length && !S.avvisi.length && !S.poi.length;
  }

  /* ---------- il disegno dei colpi ---------- */
  // due colori per ogni materiale, chiaro e scuro (se manca, quelli del professore)
  const MATERIA = { acido: ['#C8F04A', '#6E8A1E'], urina: ['#FFE066', '#A8860F'], ema: ['#9A6ADF', '#4A2A7A'], eos: ['#FF8AB8', '#A83A6A'], necro: ['#8A6A56', '#3A2A20'], coagulo: ['#D0484A', '#6A1F24'],
    ecg: ['#7CFF8A', '#1F7A3A'], uv: ['#C8A0FF', '#6A3AB8'], gesso: ['#E8E8F0', '#8A8A9A'], crepa: ['#FFF3D6', '#9A8A6A'], cristallo: ['#C8F6FF', '#3A8AA8'], laser: ['#FF5D6C', '#8A1F2F'],
    pomfo: ['#FF8A9A', '#A83A4A'], nervo: ['#FFE066', '#A8860F'], lama: ['#E6EEF6', '#7A8A9A'], timbro: ['#6EA8FF', '#2A4A9A'], muscolo: ['#FF9A8A', '#A8483A'], membrana: ['#B6F06A', '#4E7A1E'],
    dato: ['#A0C0FF', '#3A5AA8'], alveolo: ['#FFB0C8', '#B05A7A'], nastro: ['#FF5D6C', '#8A1F2F'], eco: ['#BFE8FF', '#3A7AA8'] };
  const ROSSO_AVV = '#8A2F45', ROSSO_VIVO = '#FF4D6D';
  // un disco gia' pronto (le zone e gli alveoli cambiano raggio di continuo: se ne tiene uno per misura)
  function discoDi(ris, r, c, tipo) {
    const R = Math.max(1, Math.round(r * 2) / 2), k = tipo + R + c[0]; if (ris.dischi[k]) return ris.dischi[k];
    const m = Math.ceil(R), t = P.nuova(m * 2 + 1, m * 2 + 1), y = t.getContext('2d');
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) {
      const d = Math.hypot(i, j); if (d > R) continue;
      if (tipo === 'a') { if (d > R - 1.6) pt(y, m + i, m + j, c[0]); else if (((i + j) & 3) === 0) pt(y, m + i, m + j, c[1]); }
      else pt(y, m + i, m + j, d > R - 1.2 ? c[0] : ((i + j) & 1 ? c[1] : c[0]));
    }
    if (tipo === 'a' && R > 3) pt(y, m - Math.round(R * .4), m - Math.round(R * .4), '#FFFFFF');
    return (ris.dischi[k] = t);
  }
  function retinoRosso() { const t = P.nuova(AW, AH), y = t.getContext('2d'); for (let j = 0; j < AH; j++) for (let i = 0; i < AW; i++) if ((i + j) & 1) pt(y, i, j, (i * 3 + j) % 5 ? '#B03A4A' : '#FF8A9A'); return t; }
  function disegnaRaffica(x, S, tempo, ris) {
    // gli avvisi lampeggiano; con «meno movimento» restano accesi fissi
    const lampo = ridotto() || Math.floor(tempo * 12) % 2 === 0, colP = [ris.col, ris.scuro];
    const mat = o => MATERIA[o.col] || colP;
    const trattini = (x0, y0, x1, y1, col, passo) => { const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L; for (let d = 0; d < L; d += passo || 3) pt(x, Math.round(x0 + ux * d), Math.round(y0 + uy * d), col); };
    const cerchio = (cx, cy, r, col, passo) => { const n = Math.max(8, Math.round(r * 4.2)); for (let i = 0; i < n; i += passo || 1) pt(x, Math.round(cx + Math.cos(i * TAU / n) * r), Math.round(cy + Math.sin(i * TAU / n) * r), col); };
    const figura = o => { let s = ris.FIG[o.s]; if (!s) return null; if (s.length) s = o.q != null ? s[limita(o.q, 0, s.length - 1)] : o.dir ? s[((Math.round(Math.atan2(o.vy, o.vx) / (TAU / s.length)) % s.length) + s.length) % s.length] : s[Math.floor(o.eta * (o.giro || 6)) % s.length]; return s; };
    // sotto: zone, muri, linee
    S.colpi.forEach(o => {
      const att = o.attesa > 0, c = mat(o), ox = Math.round(o.x), oy = Math.round(o.y);
      switch (o.forma) {
        case 'zona': {
          if (o.finta) { if (lampo) cerchio(ox, oy, o.r, ROSSO_VIVO, 2); cerchio(ox, oy, o.r * .5, ROSSO_AVV, 2); break; }
          if (att) { cerchio(ox, oy, o.R, lampo ? ROSSO_VIVO : ROSSO_AVV, 2); pt(x, ox, oy, ROSSO_VIVO); if (o.col === 'timbro' && ris.FIG.timbro) { const s = ris.FIG.timbro; x.drawImage(s, ox - (s.width >> 1), oy - s.height - Math.round(o.attesa * 24)); } break; }
          if (o.vita > 0 && o.vita < .25 && !lampo) break;
          const d = discoDi(ris, o.r, c, 'p'); x.drawImage(d, ox - (d.width >> 1), oy - (d.height >> 1));
          break;
        }
        case 'rett': {
          if (o.s) break;
          const x0 = Math.round(o.x - o.w / 2), y0 = Math.round(o.y - o.h / 2), x1 = Math.round(o.x + o.w / 2) - 1, y1 = Math.round(o.y + o.h / 2) - 1;
          if (x1 < x0 || y1 < y0) break;
          if (att) { cornice(x, x0, y0, x1, y1, lampo ? ROSSO_VIVO : ROSSO_AVV); for (let j = y0 + 2; j < y1; j += 4) trattini(x0 + 1, j, x1, j, ROSSO_AVV, 4); break; }
          if (o.stile === 'qrs') {
            const v = o.vx > 0 ? 1 : -1;
            [[c[1], 1], [c[0], 0]].forEach(k => { linea(x, ox - v * 5, oy + k[1], ox - v * 3, oy + 3 + k[1], k[0]); linea(x, ox - v * 3, oy + 3 + k[1], ox - v, y0 + k[1], k[0]); linea(x, ox - v, y0 + k[1], ox + v * 2, y1 + k[1], k[0]); linea(x, ox + v * 2, y1 + k[1], ox + v * 4, oy + k[1], k[0]); });
            pt(x, ox - v, y0, '#FFFFFF'); break;
          }
          if (o.stile === 'fiamma') {
            for (let i = x0; i <= x1; i++) { const alto = Math.round((y1 - y0) * (.8 + .2 * Math.sin(i * 1.7 + tempo * 16))), su = y1 - alto; ret(x, i, su, i, y1, (i + Math.floor(tempo * 10)) % 3 ? '#FF8A3A' : '#FFD23F'); pt(x, i, su, '#FFF3D6'); if (!(i & 1)) ret(x, i, y1 - (alto >> 1), i, y1, '#E0452A'); }
            break;
          }
          ret(x, x0, y0, x1, y1, c[0]); cornice(x, x0, y0, x1, y1, c[1]); if (x1 - x0 > 3 && y1 - y0 > 3) ret(x, x0 + 1, y0 + 1, x1 - 1, y0 + 1, '#FFFFFF');
          break;
        }
        case 'linea': {
          if (o.tenue) { trattini(o.x1, o.y1, o.x2, o.y2, '#4A3D5C', 2); break; }
          if (o.spento && !o.avviso) break;
          if (att || o.finta || o.avviso) { trattini(o.x1, o.y1, o.x2, o.y2, lampo ? ROSSO_VIVO : ROSSO_AVV, 3); break; }
          const L = Math.hypot(o.x2 - o.x1, o.y2 - o.y1) || 1, nx = -(o.y2 - o.y1) / L, ny = (o.x2 - o.x1) / L;
          if (o.zig) {
            let ax = o.x1, ay = o.y1; const n = Math.ceil(L / 9);
            for (let k = 1; k <= n; k++) { const u = k / n, sc = k < n ? (((o.zig * (k + 3) * 7919) % 7) - 3) * .9 : 0, qx = o.x1 + (o.x2 - o.x1) * u + nx * sc, qy = o.y1 + (o.y2 - o.y1) * u + ny * sc; linea(x, ax + nx, ay + ny, qx + nx, qy + ny, c[1]); linea(x, ax, ay, qx, qy, lampo ? '#FFFFFF' : c[0]); ax = qx; ay = qy; }
            break;
          }
          linea(x, o.x1 + nx, o.y1 + ny, o.x2 + nx, o.y2 + ny, c[1]); linea(x, o.x1 - nx, o.y1 - ny, o.x2 - nx, o.y2 - ny, c[1]);
          linea(x, o.x1, o.y1, o.x2, o.y2, lampo && !o.calmo ? '#FFFFFF' : c[0]);
          break;
        }
        case 'muro': {
          const y0 = oy - 2;
          for (let i = 0; i < AW; i += 4) { if (o.buchi.some(b => Math.abs(i + 1.5 - b[0]) < b[1] / 2)) continue; ret(x, i, y0, i + 2, y0 + 1, c[0]); pt(x, i + 1, y0 + 2, c[1]); pt(x, i + 1, y0 + 3, c[1]); ret(x, i, y0 + 4, i + 2, y0 + 5, c[0]); }
          o.buchi.forEach(b => { ret(x, Math.round(b[0] - b[1] / 2) - 1, y0, Math.round(b[0] - b[1] / 2), y0 + 5, '#FFFFFF'); ret(x, Math.round(b[0] + b[1] / 2), y0, Math.round(b[0] + b[1] / 2) + 1, y0 + 5, '#FFFFFF'); });
          break;
        }
        case 'lama': {
          const x0 = ox - (o.w >> 1);
          for (let j = 0; j < AH; j++) { if (o.buchi.some(b => Math.abs(j - b[0]) < b[1] / 2)) continue; ret(x, x0, j, x0 + o.w - 1, j, (j >> 1) & 1 ? c[0] : c[1]); pt(x, o.vx > 0 ? x0 + o.w - 1 : x0, j, '#FFFFFF'); }
          break;
        }
        case 'livello': {
          const y0 = Math.round(AH - o.h);
          if (o.h < 1) { if (lampo) trattini(0, AH - 1, AW, AH - 1, c[0], 3); break; }
          ret(x, 0, y0, AW - 1, AH - 1, c[1]); ret(x, 0, y0, AW - 1, y0, '#FFFFFF'); if (o.h > 2) ret(x, 0, y0 + 1, AW - 1, y0 + 1, c[0]);
          for (let k = 0; k < 16; k++) { const by = y0 + 3 + ((k * 23) % Math.max(1, AH - y0 - 3)); if (by < AH) pt(x, (k * 37 + Math.floor(tempo * 9) * 3) % AW, by, c[0]); }
          for (let i = 0; i < AW; i += 4) if (((i >> 2) + Math.floor(tempo * 5)) % 3 === 0) ret(x, i, y0 - 1, i + 1, y0 - 1, c[0]);
          break;
        }
        case 'margine': {
          const x0 = Math.round(o.x - o.w / 2), y0 = Math.round(o.y - o.h / 2), x1 = Math.round(o.x + o.w / 2), y1 = Math.round(o.y + o.h / 2);
          if (att) {
            cornice(x, x0, y0, x1, y1, lampo ? '#7CFF8A' : '#2F8A4A'); [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(p => ret(x, p[0] - 1, p[1] - 1, p[0] + 1, p[1] + 1, '#FFFFFF'));
            if (lampo) { trattini(0, y0 - 3, AW, y0 - 3, ROSSO_AVV, 5); trattini(0, y1 + 3, AW, y1 + 3, ROSSO_AVV, 5); trattini(x0 - 3, 0, x0 - 3, AH, ROSSO_AVV, 5); trattini(x1 + 3, 0, x1 + 3, AH, ROSSO_AVV, 5); }
          } else {
            const t = ris.retino || (ris.retino = retinoRosso()), pezzo = (a, b, w, h) => { if (w > 0 && h > 0) x.drawImage(t, a, b, w, h, a, b, w, h); };
            pezzo(0, 0, AW, Math.max(0, y0)); pezzo(0, y1 + 1, AW, AH - y1 - 1); pezzo(0, y0, x0, y1 - y0 + 1); pezzo(x1 + 1, y0, AW - x1 - 1, y1 - y0 + 1); cornice(x, x0, y0, x1, y1, '#FFFFFF');
          }
          break;
        }
        case 'barre': {
          for (let k = 0; k < 7; k++) {
            const h = Math.round((att ? o.Hmax : o.H) * CAMPANA[k]), bx = Math.round(o.x + (k - 3) * 8) - 3, ya = o.su ? 0 : AH - h, yb = o.su ? h : AH - 1;
            if (h < 1) continue;
            if (att) { cornice(x, bx, ya, bx + 6, yb, lampo ? ROSSO_VIVO : ROSSO_AVV); continue; }
            ret(x, bx, ya, bx + 6, yb, c[0]); ret(x, bx + 6, ya, bx + 6, yb, c[1]); ret(x, bx, o.su ? yb : ya, bx + 6, o.su ? yb : ya, '#FFFFFF');
          }
          break;
        }
        case 'alveolo': {
          if (att) { if (lampo) cerchio(ox, oy, 3, ROSSO_VIVO, 2); cerchio(ox, oy, o.R || 12, ROSSO_AVV, 3); break; }
          const d = discoDi(ris, o.r, c, 'a'); x.drawImage(d, ox - (d.width >> 1), oy - (d.height >> 1));
          break;
        }
        case 'ansa': { const xr = o.x + 2 * o.R; trattini(o.x, 0, o.x, o.yB, c[1], 3); trattini(xr, 0, xr, o.yB, c[1], 3); for (let a = 0; a < Math.PI; a += .22) pt(x, Math.round(o.x + o.R - Math.cos(a) * o.R), Math.round(o.yB + Math.sin(a) * o.R), c[1]); break; }
      }
    });
    S.avvisi.forEach(a => {
      for (let i = 2; i < AW - 2; i++) if ((i >> 1) & 1) pt(x, i, Math.round(a.pos), ROSSO_AVV);
      if (Math.floor(a.t * 12) % 2 === 0 || ridotto()) x.drawImage(ris.AVVISO, a.lato === 'sx' ? 1 : AW - 12, Math.round(a.pos) - 5);
    });
    // il vento: trattini che corrono
    if (S.vento) for (let k = 0; k < 7; k++) { const yy = 5 + ((k * 37 + 11) % (AH - 10)), giro = AW + 30, xx = (((tempo * 90 * Math.sign(S.vento) + k * 53) % giro) + giro) % giro - 15; ret(x, Math.round(xx), yy, Math.round(xx) + Math.round(3 + 7 * Math.abs(S.vento)), yy, '#3F3350'); }
    // gli aloni dei colpi che volano
    x.globalCompositeOperation = 'lighter';
    S.colpi.forEach(o => { if (o.attesa > 0 || o.nascosto || o.innocuo || o.finta) return; if (o.forma === 'rett' ? !o.s : o.forma !== 'tondo' && o.forma !== 'freccia' && o.forma !== 'ago' && o.forma !== 'sperma') return; if (o.r < 2.7) x.drawImage(ris.ALONE2, Math.round(o.x) - 6, Math.round(o.y) - 6); else x.drawImage(ris.ALONE, Math.round(o.x) - 10, Math.round(o.y) - 10); });
    x.globalCompositeOperation = 'source-over';
    // sopra: le figure
    S.colpi.forEach(o => {
      if (o.nascosto) return;
      const att = o.attesa > 0, cx = Math.round(o.x), cy = Math.round(o.y), c = mat(o);
      if (o.segna && lampo) { const sx = Math.round(o.segna[0]), sy = Math.round(o.segna[1]); ret(x, sx - 1, sy, sx + 1, sy, ROSSO_VIVO); ret(x, sx, sy - 1, sx, sy + 1, ROSSO_VIVO); }
      if (o.forma === 'freccia' || o.forma === 'ago') {
        const v = Math.hypot(o.vx, o.vy) || 1, ux = o.vx / v, uy = o.vy / v, L = o.forma === 'ago' ? 9 : 7;
        if (o.forma === 'ago') { linea(x, cx - ux * L, cy - uy * L, cx + ux * 3, cy + uy * 3, c[0]); linea(x, cx + ux * 3, cy + uy * 3, cx + ux * 7, cy + uy * 7, '#FFFFFF'); linea(x, cx - ux * L - uy * 2, cy - uy * L + ux * 2, cx - ux * L + uy * 2, cy - uy * L - ux * 2, c[1]); }
        else { linea(x, cx - ux * L, cy - uy * L, cx + ux * 3, cy + uy * 3, ris.col); linea(x, cx + ux * 4, cy + uy * 4, cx + ux - uy * 3, cy + uy + ux * 3, '#FFFFFF'); linea(x, cx + ux * 4, cy + uy * 4, cx + ux + uy * 3, cy + uy - ux * 3, '#FFFFFF'); }
        return;
      }
      if (o.forma === 'sperma') { const v = Math.sign(o.vx || 1); for (let k = 1; k <= 6; k++) pt(x, cx - v * (k + 1), Math.round(cy + Math.sin(o.eta * 16 - k * .9) * (k * .45)), k < 4 ? ris.col : ris.scuro); ret(x, cx - 1, cy - 1, cx + 1, cy + 1, '#FFFFFF'); pt(x, cx + v * 2, cy, '#FFFFFF'); return; }
      if (o.forma === 'manubrio') {
        const dx = Math.cos(o.a) * o.L, dy = Math.sin(o.a) * o.L;
        if (att && !lampo) { trattini(o.x - dx, o.y - dy, o.x + dx, o.y + dy, ROSSO_AVV, 3); return; }
        if (o.vetro) { const nx = -Math.sin(o.a), ny = Math.cos(o.a); linea(x, o.x - dx + nx, o.y - dy + ny, o.x + dx + nx, o.y + dy + ny, c[1]); linea(x, o.x - dx - nx, o.y - dy - ny, o.x + dx - nx, o.y + dy - ny, c[1]); linea(x, o.x - dx, o.y - dy, o.x + dx, o.y + dy, c[0]); ret(x, cx - 1, cy - 1, cx + 1, cy + 1, o.macchia || '#C4A0FF'); pt(x, Math.round(o.x - dx * .6), Math.round(o.y - dy * .6), '#FFFFFF'); return; }
        const s = ris.FIG.capo; linea(x, o.x - dx, o.y - dy + 1, o.x + dx, o.y + dy + 1, c[1]); linea(x, o.x - dx, o.y - dy - 1, o.x + dx, o.y + dy - 1, c[1]); linea(x, o.x - dx, o.y - dy, o.x + dx, o.y + dy, o.fermo > 0 && lampo ? ROSSO_VIVO : '#FFFFFF');
        if (s) { x.drawImage(s, Math.round(o.x - dx) - (s.width >> 1), Math.round(o.y - dy) - (s.height >> 1)); x.drawImage(s, Math.round(o.x + dx) - (s.width >> 1), Math.round(o.y + dy) - (s.height >> 1)); }
        return;
      }
      if (o.forma !== 'tondo' && !(o.forma === 'rett' && o.s)) return;
      if (o.dis === 'filo') linea(x, o.perno, 0, cx, cy, C.VIOLA);
      const s = figura(o); if (!s) return;
      if (att && !lampo) { cerchio(cx, cy, Math.max(3, o.r + 1), ROSSO_AVV, 2); return; }
      const fig = o.lamp && lampo ? (s._b || (s._b = P.tinta(s, '#FFFFFF'))) : s;
      if (o.forma === 'tondo' && !o.innocuo && !o.resta && !o.finta && Math.hypot(o.vx, o.vy) > 58) { const v = Math.hypot(o.vx, o.vy), ux = o.vx / v, uy = o.vy / v; ret(x, Math.round(cx - ux * 7) - 1, Math.round(cy - uy * 7) - 1, Math.round(cx - ux * 7), Math.round(cy - uy * 7), ris.col); pt(x, Math.round(cx - ux * 11), Math.round(cy - uy * 11), ris.scuro); }
      if (o.alfa != null && o.alfa < 1) { x.globalAlpha = Math.max(.12, o.alfa); x.drawImage(fig, cx - (fig.width >> 1), cy - (fig.height >> 1)); x.globalAlpha = 1; }
      else x.drawImage(fig, cx - (fig.width >> 1), cy - (fig.height >> 1));
    });
    // le scintille: i primi istanti bianche, poi del colore del professore; l'anello di chi compare si allarga e si spegne
    S.fx.forEach(p => {
      const u = p.t / p.vita, c = p.col || ris.col;
      if (p.anello) { cerchio(Math.round(p.x), Math.round(p.y), p.anello + u * 3, u < .45 ? '#FFFFFF' : c, u < .45 ? 1 : 2); return; }
      if (u > .6 && !ridotto() && Math.floor(p.t * 30) % 2) return;
      pt(x, Math.round(p.x), Math.round(p.y), u < .3 ? '#FFFFFF' : c);
    });
  }

  /* ================= i nemici: ogni professore ha i suoi =================
     NEMICI[slug] = { fig: le figure (mappe di caratteri: # = il colore del professore, s = lo stesso piu' scuro, le altre lettere in PAL),
                      raffiche: { nome: funzione(S, dt, memoria) } }.
     Una figura puo' essere: una mappa · { f: [mappe] } (fotogrammi) · { gira: mappa, n } (la stessa girata n volte: punta a destra) · una funzione che la costruisce.
     Le tre raffiche, nell'ordine: la prima apre l'esame (e torna alla quarta domanda); la seconda e la terza si alternano e,
     all'ultima domanda, arrivano insieme. Il nome della raffica si legge nel riquadro (i trattini bassi diventano spazi).
     Questo file: gli attrezzi e i professori con anno da 0 a 3; gli altri in 34 e 36. */
  const PAL = { o: '#FFFFFF', k: '#1B0F07', r: '#FF6B6B', R: '#B03A3A', g: '#FFD23F', G: '#C99700', c: '#5FE3FF', C: '#2A8FA8', v: '#7CE38A', V: '#2F8A4A', p: '#FF9AC8', P: '#B8508A',
    m: '#C4A0FF', M: '#6A4AB8', w: '#FFF3D6', W: '#C9B48A', a: '#FFB08A', A: '#B8623A', b: '#6EA8FF', B: '#2A5A9A', e: '#C8D2DC', E: '#6A7888', t: '#B07A4A', T: '#6A4428', y: '#C8F04A', Y: '#6E8A1E' };
  const NEMICI = {};
  const caso = (S, a, b) => a + S.rnd() * (b - a);
  const tra = (S, facile, duro) => facile + (duro - facile) * S.f;
  const segno = S => (S.rnd() < .5 ? -1 : 1);
  const mira = (S, x, y, v) => versoDi(x, y, S.px, S.py, v);
  // gira la rotta verso il viso, di al piu' `giro` radianti al secondo, senza cambiare velocita'
  const insegue = (o, dt, S, giro) => { const a = Math.atan2(o.vy, o.vx), v = Math.hypot(o.vx, o.vy); let d = Math.atan2(S.py - o.y, S.px - o.x) - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; const n = a + limita(d, -giro * dt, giro * dt); o.vx = Math.cos(n) * v; o.vy = Math.sin(n) * v; };
  // n colpi tutt'intorno a un punto (salta(i) = vero per lasciare un varco)
  const anello = (S, x, y, n, v, base, opz, salta) => { for (let i = 0; i < n; i++) { if (salta && salta(i)) continue; const a = base + i * TAU / n; S.spara(Object.assign({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v }, opz)); } };
  // il punto appena fuori dal riquadro da cui si arriva in (x, y) andando nella direzione a
  const daFuori = (x, y, a) => { let k = 0; while (x > -5 && x < AW + 5 && y > -5 && y < AH + 5 && k++ < 60) { x -= Math.cos(a) * 4; y -= Math.sin(a) * 4; } return { x, y }; };
  const GOCCIA = ['..#..', '..#..', '.###.', '.#o#.', '#o###', '#####', '.###.'];
  const tinge = (righe, da, a) => righe.map(r => r.split(da).join(a));
  // il nome di una raffica com'e' scritto nel libretto, e in maiuscole nel riquadro
  const NOMI_RAFFICHE = { ecg: 'ECG', raggi_uv: 'Raggi UV', yoyo: 'Yo-yo', lub_dub: 'Lub-dub', crossing_over: 'Crossing-over' };
  const nomeRaffica = k => NOMI_RAFFICHE[k] || k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, ' ');
  const titoloRaffica = k => nomeRaffica(k).toUpperCase();

  /* ---------- anno 0 ---------- */
  NEMICI.fisica = {
    fig: {
      peso: ['..#####..', '.#oo####.', '#oo######', '#o#######', '#########', '########s', '#######ss', '.#####ss.', '..sssss..'],
      mela: ['...T...', '..Tv...', '.rr.rr.', 'rorrrrr', 'rorrrrr', 'rrrrrrR', '.rrrrR.', '..R.R..'],
      palla: ['..###..', '.#o###.', '#o#####', '######s', '#####ss', '.###ss.', '..sss..']
    },
    raffiche: {
      pendolo(S, dt, m) {
        // uno o due pendoli appesi in alto: il filo si allunga e si accorcia, cosi' ogni passata e' a un'altezza diversa; e ogni tanto cade una mela
        if (!m.su) {
          m.su = 1; const n = S.f > .55 ? 2 : 1;
          for (let i = 0; i < n; i++) {
            const perno = n === 1 ? AW / 2 : 34 + i * 52, fase = S.px > perno ? -Math.PI / 2 : Math.PI / 2, f2 = S.rnd() * TAU, lungo = t => 37 + 15 * Math.sin(f2 + t * .9), a0 = Math.sin(fase) * 1.1;
            S.spara({ s: 'peso', dis: 'filo', perno, fase, x: perno + Math.sin(a0) * lungo(0), y: Math.cos(a0) * lungo(0), r: 4.5, resta: 1, duro: 1, attesa: .7 + i * .5, danno: 3,
              fa(o, dt, S) { o.fase += dt * tra(S, 1.45, 1.95); const a = Math.sin(o.fase) * 1.1, L = lungo(o.viva); o.x = o.perno + Math.sin(a) * L; o.y = Math.cos(a) * L; } });
          }
        }
        if (ogni(m, dt, 'mela', 1.0, tra(S, 1.2, .65))) S.spara({ s: 'mela', x: S.rnd() < .5 ? limita(S.px + caso(S, -6, 6), 6, AW - 6) : caso(S, 6, AW - 6), y: -6, vy: 14, ay: tra(S, 80, 120), r: 3 });
      },
      componenti(S, dt, m) {
        // i vettori si scompongono: una freccia orizzontale alla quota del viso, una verticale sulla sua colonna; poi la risultante, in diagonale
        if (!ogni(m, dt, 't', .5, tra(S, 1.75, 1.1))) return;
        const px = S.px, py = S.py, v = tra(S, 100, 140), att = tra(S, .72, .5), sx = segno(S), sy = segno(S);
        const freccia = (x0, y0, x1, y1, rit) => { const d = versoDi(x0, y0, x1, y1, v); S.linea(x0, y0, x1, y1, att + rit, 0, { finta: 1 }); S.spara({ forma: 'freccia', x: x0, y: y0, vx: d.vx, vy: d.vy, r: 2.8, attesa: att + rit }); };
        freccia(sx < 0 ? -6 : AW + 6, py, sx < 0 ? AW + 6 : -6, py, 0);
        freccia(px, sy < 0 ? -6 : AH + 6, px, sy < 0 ? AH + 6 : -6, .14);
        if (S.f > .3) { const a = Math.atan2(-sy, -sx * 1.6), p0 = daFuori(px, py, a), p1 = daFuori(px, py, a + Math.PI); freccia(p0.x, p0.y, p1.x, p1.y, .5); }
      },
      parabole(S, dt, m) {
        // tiri dal basso, a parabola: ricadono dove mirano e fanno un rimbalzo
        if (!ogni(m, dt, 't', .4, tra(S, .95, .52))) return;
        const da = segno(S), x0 = da < 0 ? -4 : AW + 4, tx = S.rnd() < .6 ? limita(S.px + caso(S, -8, 8), 6, AW - 6) : caso(S, 10, AW - 10), T = tra(S, 1.5, 1.15), g = 150;
        S.spara({ s: 'palla', x: x0, y: AH - 5, vx: (tx - x0) / T, vy: -g * T / 2, ay: g, r: 3.2, salti: 1, elast: .5 });
      }
    }
  };
  NEMICI.chimica = {
    fig: {
      molecola: { gira: ['.cc...cc.', '.cc...cc.', '...s.s...', '..#####..', '.##o####.', '.#######.', '.#######.', '..#####..'], n: 4 },
      atomo: ['.###.', '#o###', '#####', '####s', '.sss.'],
      goccia: GOCCIA, schizzo: ['.#.', '###', '.#.'],
      bolla: { f: [['.###.', '#o..#', '#...#', '#...#', '.###.'], ['..###..', '.#o..#.', '#o....#', '#.....#', '#.....#', '.#...#.', '..###..'], ['..#####..', '.#oo...#.', '#oo.....#', '#o......#', '#.......#', '#.......#', '#.......#', '.#.....#.', '..#####..']] },
      buretta: ['e.....e', 'e#####e', 'e#####e', 'e#####e', '.e###e.', '..e#e..', '...e...', '...e...']
    },
    raffiche: {
      reazione(S, dt, m) {
        // le molecole scendono piano; poi la reazione parte e gli atomi schizzano in ogni direzione, rimbalzando una volta sulle pareti;
        // piu' avanti nell'esame, dietro al primo parte un secondo anello piu' lento, sfalsato
        if (!ogni(m, dt, 't', .4, tra(S, 1.2, .7))) return;
        const n = S.f > .5 ? 5 : 4;
        S.spara({ s: 'molecola', giro: 5, x: S.rnd() < .45 ? limita(S.px + caso(S, -10, 10), 12, AW - 12) : caso(S, 12, AW - 12), y: -7, vx: caso(S, -8, 8), vy: tra(S, 24, 34), r: 4.2, vita: caso(S, .8, 1.5),
          fa(o) { o.lamp = o.vita < .3; },
          fine(o, S) {
            const b = S.rnd() * TAU, v = tra(S, 42, 58);
            for (let i = 0; i < n; i++) S.spara({ s: 'atomo', x: o.x, y: o.y, vx: Math.cos(b + i * TAU / n) * v, vy: Math.sin(b + i * TAU / n) * v, r: 2.4, rimb: 1 });
            if (S.f > .45) for (let i = 0; i < n; i++) S.spara({ s: 'atomo', x: o.x, y: o.y, vx: Math.cos(b + (i + .5) * TAU / n) * v * .6, vy: Math.sin(b + (i + .5) * TAU / n) * v * .6, r: 2.4 });
          } });
      },
      titolazione(S, dt, m) {
        // la buretta segue il viso lungo il bordo alto: goccia dopo goccia, e a terra ogni goccia schizza
        if (m.x == null) { m.x = AW / 2; S.spara({ s: 'buretta', innocuo: 1, resta: 1, y: 4, fa(o) { o.x = m.x; } }); }
        const passo = tra(S, 30, 48) * dt; m.x += limita(S.px - m.x, -passo, passo);
        if (ogni(m, dt, 't', .5, tra(S, .5, .3))) S.spara({ s: 'goccia', x: m.x + caso(S, -3, 3), y: 7, vy: 26, ay: 95, r: 2.5,
          fa(o, dt, S) { if (o.y < AH - 4) return false; for (const d of [-1, 1]) S.spara({ s: 'schizzo', x: o.x, y: AH - 5, vx: d * caso(S, 16, 34), vy: -caso(S, 50, 78), ay: 190, r: 1.8 }); return true; } });
      },
      effervescenza(S, dt, m) {
        // bolle che salgono dal fondo ondeggiando e crescendo; parecchie, prima di uscire, scoppiano: e uno degli schizzi va verso il viso
        if (!ogni(m, dt, 't', .3, tra(S, .4, .22))) return;
        const x0 = S.rnd() < .35 ? limita(S.px + caso(S, -12, 12), 6, AW - 6) : caso(S, 6, AW - 6), amp = caso(S, 4, 10), w = caso(S, 2.5, 4.5), f0 = S.rnd() * TAU, scoppia = S.rnd() < .25 + S.f * .35 ? caso(S, 10, 30) : -99;
        S.spara({ s: 'bolla', q: 0, x: x0, y: AH + 5, vy: -tra(S, 20, 31) * caso(S, .8, 1.2), r: 2,
          fa(o, dt, S) {
            o.r = Math.min(4.4, 2 + o.viva * 1.1); o.q = o.r < 2.9 ? 0 : o.r < 3.8 ? 1 : 2; o.x = x0 + Math.sin(f0 + o.viva * w) * amp; o.lamp = o.y < scoppia + 8;
            if (o.y >= scoppia) return false; anello(S, o.x, o.y, 4, 40, S.rnd() * TAU, { s: 'schizzo', r: 1.8 }); const d = mira(S, o.x, o.y, tra(S, 44, 56)); S.spara({ s: 'schizzo', x: o.x, y: o.y, vx: d.vx, vy: d.vy, r: 1.8 }); return true;
          } });
      }
    }
  };
  const cellula = (S, gen, x, y, vx, vy) => S.spara({ s: 'cellula', q: gen, x, y, vx, vy, r: [5.2, 3.6, 2.5][gen], rimb: 9, vita: gen < 2 ? tra(S, 1.7, 1.2) : undefined,
    fa(o) { o.lamp = o.vita > 0 && o.vita < .35; },
    fine(o, S) { const a = S.rnd() * TAU, v = Math.hypot(o.vx, o.vy) * 1.35 + 9; for (const d of [0, Math.PI]) cellula(S, gen + 1, o.x + Math.cos(a + d) * 3, o.y + Math.sin(a + d) * 3, Math.cos(a + d) * v, Math.sin(a + d) * v); } });
  NEMICI.biologia = {
    fig: { trna: ['o#o#o', '.###.', '..#..', '..#..', '.sss.'],
      cellula: { f: [['...#####...', '.##vvvvv##.', '.#vvvvvvv#.', '#vvvMMvvvv#', '#vvMMMMvvv#', '#vvMMMMvvv#', '#vvvMMvvvv#', '#vvvvvvvov#', '.#vvvvvvv#.', '.##vvvvv##.', '...#####...'],
        ['..###..', '.#vvv#.', '#vMMvv#', '#vMMvv#', '#vvvvv#', '.#vvv#.', '..###..'], ['.###.', '#vMv#', '#MMv#', '#vvv#', '.###.']] },
      ribosoma: ['..####...', '.######..', '########.', '.aaaaaaa.', 'aaaaaaaaa', '.aaaaaaa.'],
      amino: { f: ['r', 'g', 'c', 'm'].map(l => tinge(['.##.', '####', '####', '.##.'], '#', l)) }
    },
    raffiche: {
      mitosi(S, dt, m) {
        // una cellula entra piano; poi si divide in due, e quelle in altre due, sempre piu' piccole e svelte
        if (ogni(m, dt, 't', .3, tra(S, 1.8, 1.1))) cellula(S, 0, S.rnd() < .5 ? limita(S.px + caso(S, -10, 10), 20, AW - 20) : caso(S, 20, AW - 20), -8, caso(S, -14, 14), tra(S, 20, 28));
      },
      membrana(S, dt, m) {
        // il doppio strato scende: si passa solo dal canale, che ogni volta e' altrove
        if (!ogni(m, dt, 't', .3, tra(S, 2.2, 1.4))) return;
        const larg = tra(S, 30, 21); m.g = m.g == null ? caso(S, 20, AW - 20) : limita(m.g + segno(S) * caso(S, 22, 46), larg / 2 + 3, AW - larg / 2 - 3);
        S.spara({ forma: 'muro', col: 'membrana', x: AW / 2, y: -4, vy: tra(S, 21, 31), h: 6, buchi: [[m.g, larg]], duro: 1 });
      },
      traduzione(S, dt, m) {
        // il ribosoma corre lungo il bordo alto e lascia cadere la catena degli amminoacidi: quattro, poi tre posti vuoti (due, se l'esame e' avanti)
        // da cui passare; e dal fondo salgono i tRNA verso il ribosoma, sulla colonna del viso, dopo un segno
        if (m.x == null) { m.x = -8; m.v = 1; m.k = 0; S.spara({ s: 'ribosoma', innocuo: 1, resta: 1, y: 4, fa(o) { o.x = m.x; } }); }
        m.x += m.v * tra(S, 40, 56) * dt; if (m.x > AW + 8) m.v = -1; else if (m.x < -8) m.v = 1;
        if (ogni(m, dt, 'trna', .9, tra(S, 1.6, 1.0))) { const x1 = limita(S.px + caso(S, -4, 4), 5, AW - 5), att = tra(S, .62, .45); S.linea(x1, AH, x1, 0, att, 0, { finta: 1 }); S.spara({ s: 'trna', x: x1, y: AH + 5, vy: -tra(S, 64, 84), r: 2.4, attesa: att }); }
        if (!ogni(m, dt, 't', .4, tra(S, .3, .17)) || m.x < 3 || m.x > AW - 3) return;
        if (m.k++ % (S.f > .55 ? 6 : 7) > 3) return;
        const x0 = m.x; S.spara({ s: 'amino', q: m.k % 4, x: x0, y: 8, vy: tra(S, 24, 36), r: 2.3, fa(o) { o.x = x0 + Math.sin(o.y * .13) * 8; } });
      }
    }
  };

  /* ---------- anno 1 ---------- */
  NEMICI.istologia = {
    fig: { scheggia: ['.o.', 'oc.', '.cC'], colore: { f: [tinge(tinge(GOCCIA, '#', 'm'), 'o', 'w'), tinge(tinge(GOCCIA, '#', 'p'), 'o', 'w')] } },
    raffiche: {
      microtomo(S, dt, m) {
        // la lama del microtomo passa da un lato all'altro: si passa solo dal varco
        if (!ogni(m, dt, 't', .4, tra(S, 2.0, 1.25))) return;
        const da = (m.k = (m.k || 0) + 1) % 2 ? 1 : -1, alto = tra(S, 26, 19), gy = caso(S, alto / 2 + 3, AH - alto / 2 - 3);
        S.spara({ forma: 'lama', col: 'lama', x: da < 0 ? -4 : AW + 4, y: AH / 2, vx: -da * tra(S, 44, 64), w: 4, buchi: [[gy, alto]], danno: 3, duro: 1 });
      },
      vetrini(S, dt, m) {
        // vetrini che scendono girando su se stessi; toccato il fondo si rompono, e le schegge saltano in su
        if (!ogni(m, dt, 't', .3, tra(S, 1.0, .58))) return;
        S.spara({ forma: 'manubrio', vetro: 1, col: 'cristallo', macchia: S.rnd() < .5 ? '#9A6ADF' : '#FF8AB8', x: S.rnd() < .4 ? limita(S.px + caso(S, -6, 6), 10, AW - 10) : caso(S, 10, AW - 10), y: -11, vx: caso(S, -6, 6), vy: tra(S, 22, 33), a: S.rnd() * Math.PI, L: 10, gira: segno(S) * tra(S, 1.6, 2.6),
          fa(o, dt, S) {
            o.a += o.gira * dt; if (o.y < AH - 3) return false;
            for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (k - 1.5) * tra(S, .5, .62) + caso(S, -.12, .12), v = tra(S, 50, 64); S.spara({ s: 'scheggia', x: o.x, y: AH - 3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ay: 95, r: 1.6 }); }
            return true;
          } });
      },
      colorazione(S, dt, m) {
        // ematossilina ed eosina: la goccia cade dove dice il cerchio, e li' la macchia si allarga e schizza tre gocce tutt'intorno
        if (!ogni(m, dt, 't', .3, tra(S, .95, .55))) return;
        const q = (m.k = (m.k || 0) + 1) % 2, x = S.rnd() < .55 ? limita(S.px + caso(S, -10, 10), 8, AW - 8) : caso(S, 8, AW - 8), y1 = S.rnd() < .45 ? limita(S.py, 10, AH - 8) : caso(S, 10, AH - 8), R = tra(S, 8, 11.5);
        S.zona(x, y1, R, (y1 + 5) / 60, 0, { finta: 1 });
        S.spara({ s: 'colore', q, x, y: -5, vy: 60, r: 2.2,
          fa(o, dt, S) { if (o.y < y1) return false; S.zona(x, y1, R, 0, tra(S, 1.5, 2.1), { col: q ? 'eos' : 'ema', cresce: .45 }); if (S.f > .3) anello(S, x, y1, 3, tra(S, 30, 40), S.rnd() * TAU, { s: 'colore', q, r: 1.8 }); return true; } });
      }
    }
  };
  NEMICI.anatomia = {
    fig: { disco: ['.www.', 'wWWWw', '.www.'],
      osso: { gira: ['ww.......ww', 'wwwwwwwwwww', '.wwwwwwwww.', 'wwwwwwwwwww', 'ww.......ww'], n: 8 },
      vertebra: ['..www..', 'wwwwwww', '.wWWWw.', 'wwWkWww', '.wWWWw.', 'wwwwwww', '..www..'],
      teschio: ['..wwwww..', '.wwwwwww.', 'wwwwwwwww', 'wkkwwwkkw', 'wkkwwwkkw', 'wwwwkwwww', '.wwwwwww.', '.wkwkwkw.', '..wwwww..']
    },
    raffiche: {
      ossa(S, dt, m) {
        // ossa lanciate dagli angoli: volano girando, cadono e rimbalzano una volta
        if (!ogni(m, dt, 't', .4, tra(S, .9, .52))) return;
        const da = segno(S); S.spara({ s: 'osso', giro: 9, x: da < 0 ? -6 : AW + 6, y: caso(S, 4, 22), vx: -da * caso(S, 30, 62), vy: -caso(S, 10, 45), ay: 120, r: 4, salti: 1, elast: .6, danno: 3 });
      },
      colonna(S, dt, m) {
        // una colonna vertebrale attraversa il riquadro ondeggiando, teschio in testa; passando sulla colonna del viso, qualche vertebra perde il disco
        if (!ogni(m, dt, 't', .3, tra(S, 2.4, 1.55))) return;
        const da = (m.k = (m.k || 0) + 1) % 2 ? 1 : -1, y0 = limita(S.py + caso(S, -8, 8), 16, AH - 16), v = tra(S, 40, 58), amp = tra(S, 10, 15), f0 = S.rnd() * TAU, ernia = tra(S, .3, .5);
        S.avvisa(da < 0 ? 'sx' : 'dx', y0, tra(S, .8, .55), () => {
          for (let i = 0; i < 9; i++) S.spara({ s: i ? 'vertebra' : 'teschio', x: da < 0 ? -6 : AW + 6, y: y0, vx: -da * v, r: i ? 2.8 : 4, attesa: i * 7 / v + .001, danno: i ? 2 : 3, ernia: i && S.rnd() < ernia ? 0 : 1,
            fa(o, dt, S) { o.y = y0 + Math.sin(f0 + o.x * .085) * amp; if (!o.ernia && Math.abs(o.x - S.px) < 3) { o.ernia = 1; const g = Math.sign(S.py - o.y) || 1; S.spara({ s: 'disco', x: o.x, y: o.y + g * 3, vy: g * 12, ay: g * tra(S, 150, 190), r: 2 }); } } });
        });
      },
      gabbia(S, dt, m) {
        // le coste si chiudono a pettine: due o tre fasce per volta, e una e' sempre quella dove sta il viso
        if (!ogni(m, dt, 't', .4, tra(S, 1.65, 1.0))) return;
        const quante = S.f > .5 ? 3 : 2, scelte = [limita(Math.floor(S.py / (AH / 5)), 0, 4)], att = tra(S, .8, .55);
        while (scelte.length < quante) { const b = Math.floor(S.rnd() * 5); if (scelte.indexOf(b) < 0) scelte.push(b); }
        scelte.forEach(b => { const y = (b + .5) * AH / 5; S.linea(0, y, AW, y, att, .4, { sp: 3.1, col: 'gesso' }); });
      }
    }
  };

  /* ---------- anno 2 ---------- */
  NEMICI.genetica = {
    fig: {
      nucleotide: { f: [['.##.', '####', '####', '.##.'], ['.cc.', 'cccc', 'cccc', '.cc.']] },
      base: (pal, una) => ['A', 'T', 'C', 'G'].map((l, i) => { const s = una(tinge(['..###..', '.#####.', '#######', '#######', '#######', '.#####.', '..###..'], '#', 'rcgv'[i])); P.scrivi(s.getContext('2d'), 3, 2, l, C.NERO, F35); return s; }),
      cromosoma: ['##...##', '##...##', '.##.##.', '..###..', '..#o#..', '..###..', '.##.##.', '##...##', '##...##']
    },
    raffiche: {
      doppia_elica(S, dt, m) {
        // la doppia elica scende e si sposta piano: si attraversa dalle anse aperte; ogni tanto una base scappa di lato
        if (m.c == null) { m.c = caso(S, 44, AW - 44); m.v = segno(S) * 7; m.f = 0; }
        const A = tra(S, 15, 19); m.c += m.v * dt; if (m.c < A + 22) m.v = Math.abs(m.v); else if (m.c > AW - A - 22) m.v = -Math.abs(m.v); m.f += dt * tra(S, 2.2, 3.0);
        if (ogni(m, dt, 't', .1, tra(S, .14, .105))) for (const d of [0, Math.PI]) { const sn = Math.sin(m.f + d); if (Math.abs(sn) < .84) S.spara({ s: 'nucleotide', q: d ? 1 : 0, x: m.c + sn * A, y: -3, vy: tra(S, 30, 42), r: 2 }); }
        if (ogni(m, dt, 'base', 1.0, tra(S, 1.15, .62))) { const lato = S.px > m.c ? 1 : -1; S.spara({ s: 'base', q: Math.floor(S.rnd() * 4), x: m.c + lato * A, y: limita(S.py + caso(S, -10, 10), 6, AH - 6), vx: lato * tra(S, 36, 50), r: 3, attesa: .45 }); }
      },
      mutazioni(S, dt, m) {
        // le basi scendono dritte; qualcuna «muta»: si ferma, lampeggia e riparte verso il viso
        if (!ogni(m, dt, 't', .3, tra(S, .48, .28))) return;
        const muta = S.rnd() < tra(S, .3, .5), quando = caso(S, .4, 1.0);
        S.spara({ s: 'base', q: Math.floor(S.rnd() * 4), x: caso(S, 6, AW - 6), y: -5, vy: tra(S, 26, 36), r: 3, passo: 0,
          fa(o, dt, S) {
            if (!muta || o.passo === 2) return;
            if (!o.passo && o.viva > quando) { o.passo = 1; o.vy = 0; o.t1 = .4; o.lamp = 1; }
            else if (o.passo === 1 && (o.t1 -= dt) <= 0) { const d = mira(S, o.x, o.y, tra(S, 58, 82)); o.vx = d.vx; o.vy = d.vy; o.passo = 2; o.lamp = 0; }
          } });
      },
      crossing_over(S, dt, m) {
        // due cromosomi entrano dai lati alla stessa quota e, a meta' strada, si scambiano: finiscono tutti e due all'altra
        if (!ogni(m, dt, 't', .4, tra(S, 1.25, .72))) return;
        const ya = caso(S, 8, AH - 8), yb = limita(S.rnd() < .5 ? S.py : caso(S, 8, AH - 8), 8, AH - 8), v = tra(S, 42, 60);
        for (const da of [-1, 1]) S.spara({ s: 'cromosoma', x: da < 0 ? -6 : AW + 6, y: ya, vx: -da * v, r: 3.6,
          fa(o) { const u = limita((o.x - AW * .3) / (AW * .4), 0, 1), k = u * u * (3 - 2 * u); o.y = o.vx > 0 ? ya + (yb - ya) * k : yb + (ya - yb) * k; } });
      }
    }
  };
  NEMICI.immunologia = {
    fig: {
      anticorpo: { gira: ['.....##..', '....###..', '...###...', '######...', '######...', '...###...', '....###..', '.....##..'], n: 8 },
      macrofago: { f: [['....#####....', '..#########..', '.###########.', '.####MM#####.', '#####MMM#####', '######MM#####', '#############', '#####o#######', '.###########.', '.##########..', '..########...', '...######....', '.....##......'],
        ['.....####....', '...########..', '..##########.', '.####MM#####.', '.####MMM#####', '######MM#####', '#############', '#####o######.', '############.', '.###########.', '..#########..', '...#####.....', '....###......']] },
      citochina: ['.g.', 'ggg', '.g.'],
      c1: { f: [['...#...', '..###..', '.##o##.', '#######', '.#####.', '..###..', '...#...'], ['..#..', '.#o#.', '#####', '.###.', '..#..'], ['.#.', '###', '.#.']] }
    },
    raffiche: {
      anticorpi(S, dt, m) {
        // gli anticorpi cercano il bersaglio: curvano verso il viso per un po', poi tirano dritto
        if (!ogni(m, dt, 't', .4, tra(S, 1.1, .64))) return;
        const da = Math.floor(S.rnd() * 3), x = da === 0 ? -6 : da === 1 ? AW + 6 : caso(S, 10, AW - 10), y = da === 2 ? -6 : caso(S, 4, AH * .6), d = mira(S, x, y, tra(S, 40, 54));
        S.spara({ s: 'anticorpo', dir: 1, x, y, vx: d.vx, vy: d.vy, r: 3, fa(o, dt, S) { if (o.viva < tra(S, 1.6, 2.1)) insegue(o, dt, S, tra(S, 1.5, 1.85)); } });
      },
      macrofago(S, dt, m) {
        // un macrofago insegue piano, senza fermarsi mai, e ogni tanto libera citochine tutt'intorno
        if (m.su) return; m.su = 1;
        S.spara({ s: 'macrofago', giro: 3, x: S.px > AW / 2 ? 14 : AW - 14, y: 12, r: 6.5, resta: 1, duro: 1, attesa: .8, danno: 3, t1: 1.2,
          fa(o, dt, S) {
            const d = mira(S, o.x, o.y, tra(S, 17, 27)); o.vx = d.vx; o.vy = d.vy;
            if ((o.t1 -= dt) <= 0) { o.t1 = tra(S, 1.9, 1.15); anello(S, o.x, o.y, S.f > .5 ? 8 : 6, tra(S, 36, 50), S.rnd() * TAU, { s: 'citochina', r: 1.8 }); }
          } });
      },
      complemento(S, dt, m) {
        // la cascata del complemento: ogni frammento, scendendo, si divide in due; l'ultimo apre il poro del complesso d'attacco
        // e scoppia in quattro schegge tutt'intorno
        const ramo = (gen, x, y, vx, vy) => S.spara({ s: 'c1', q: gen, x, y, vx, vy, r: [3.4, 2.7, 2.1][gen], vita: gen < 2 ? .62 : tra(S, .8, .62),
          fine(o, S) {
            if (gen < 2) { for (const d of [-1, 1]) ramo(gen + 1, o.x, o.y, o.vx + d * tra(S, 17, 24) * (gen ? .5 : 1), o.vy * 1.05); return; }
            if (o.y > 2 && o.y < AH - 2) anello(S, o.x, o.y, S.f > .5 ? 5 : 4, tra(S, 32, 42), S.rnd() * TAU, { s: 'c1', q: 2, r: 1.5 });
          } });
        if (ogni(m, dt, 't', .4, tra(S, 1.05, .6))) ramo(0, S.rnd() < .65 ? limita(S.px + caso(S, -14, 14), 8, AW - 8) : caso(S, 10, AW - 10), -5, 0, tra(S, 38, 50));
      }
    }
  };

  /* ---------- anno 3 ---------- */
  NEMICI['patologia-generale'] = {
    fig: { gas: ['.##.', '#o##', '####', '.##.'], embolo: { f: [['..RR...', '.RrrRR.', 'RrorrrR', 'RrrrrrR', 'RRrrrR.', '.RRRR..'], ['...RR..', '.RRrrR.', 'RrrorrR', 'RrrrrrR', '.RrrrRR', '..RRRR.']] } },
    raffiche: {
      infiammazione(S, dt, m) {
        // calor e rubor: un'ondata di fiamme corre lungo il pavimento; si salva solo la colonna senza avviso
        if (!ogni(m, dt, 't', .4, tra(S, 2.4, 1.6))) return;
        const n = 10, w = AW / n, da = (m.k = (m.k || 0) + 1) % 2, mia = limita(Math.floor(S.px / w), 0, n - 1), att = tra(S, .95, .7), passo = tra(S, .11, .075);
        let salva = mia + segno(S) * (1 + Math.floor(S.rnd() * 3)); if (salva < 0 || salva > n - 1) salva = mia + (mia - salva); salva = limita(salva, 0, n - 1);
        const altra = S.f < .55 ? (salva + 4 + Math.floor(S.rnd() * 3)) % n : -1;
        for (let i = 0; i < n; i++) if (i !== salva && i !== altra) S.rett((i + .5) * w, AH / 2, w - 1, AH, att + (da ? n - 1 - i : i) * passo, .34, { stile: 'fiamma' });
      },
      gangrena(S, dt, m) {
        // la necrosi avanza dai bordi, a chiazze che si allargano; e una ogni tre (ogni due, piu' avanti) spunta proprio sotto il viso.
        // Gangrena gassosa: dalle chiazze dei bordi escono bolle verso il viso
        if (!ogni(m, dt, 't', .3, tra(S, 1.15, .7))) return;
        if ((m.k = (m.k || 0) + 1) % (S.f > .6 ? 2 : 3) === 0) { S.zona(S.px, S.py, tra(S, 9, 12), tra(S, 1.0, .75), 1.3, { col: 'necro', cresce: .5 }); return; }
        const lato4 = Math.floor(S.rnd() * 4), vicino = S.rnd() < .5; let x, y;
        if (lato4 < 2) { x = vicino ? limita(S.px + caso(S, -12, 12), 0, AW) : caso(S, 0, AW); y = lato4 ? AH + 2 : -2; } else { x = lato4 === 2 ? -2 : AW + 2; y = vicino ? S.py : caso(S, 0, AH); }
        const att = tra(S, .9, .65);
        S.zona(x, y, tra(S, 15, 21), att, tra(S, 2.2, 2.8), { col: 'necro', cresce: 1.1 });
        S.dopo(att + .35, () => { const bx = limita(x, 3, AW - 3), by = limita(y, 3, AH - 3); for (let k = 0; k < (S.f > .6 ? 3 : 2); k++) { const d = versoDi(bx, by, S.px + caso(S, -8, 8), S.py + caso(S, -6, 6), tra(S, 34, 46)); S.spara({ s: 'gas', x: bx, y: by, vx: d.vx, vy: d.vy, r: 2.2 }); } });
      },
      emboli(S, dt, m) {
        // gli emboli corrono da parete a parete e, a ogni rimbalzo, scendono di una corsia
        if (!ogni(m, dt, 't', .3, tra(S, 1.7, 1.05))) return;
        const da = segno(S), scende = tra(S, 13, 11);
        S.spara({ s: 'embolo', giro: 4, x: da < 0 ? -5 : AW + 5, y: caso(S, 5, 14), vx: -da * tra(S, 55, 78), r: 3.2, volte: 0,
          fa(o) { if ((o.x > AW - 5 && o.vx > 0) || (o.x < 5 && o.vx < 0)) { if (++o.volte > 3) return false; o.vx = -o.vx; o.y += scende; } return false; } });
      }
    }
  };
  NEMICI.farmacologia = {
    fig: {
      capsula: { gira: ['.rrrwwww.', 'rorrwwwww', 'rrrrwwwww', 'rrrrwwwwW', '.rrrwwwW.'], n: 8 },
      granulo: ['.#.', '#o#', '.#.'],
      compressa: ['..www..', '.wowww.', 'wowwwww', 'WWWWWWW', 'wwwwwww', '.wwwwW.', '..wWW..']
    },
    raffiche: {
      placebo(S, dt, m) {
        // una fila di compresse: quelle vere fanno male, i placebo (trasparenti) non fanno niente; si passa da li'
        if (!ogni(m, dt, 't', .3, tra(S, 1.2, .78))) return;
        const n = 7, larg = AW / n, vere = []; for (let i = 0; i < n; i++) vere.push(S.rnd() < tra(S, .5, .68)); vere[Math.floor(S.rnd() * n)] = false;
        for (let i = 0; i < n; i++) S.spara({ s: 'compressa', x: (i + .5) * larg, y: -5, vy: tra(S, 28, 40), r: 3.6, finta: !vere[i], alfa: vere[i] ? 1 : .3 });
      },
      rilascio(S, dt, m) {
        // capsule a rilascio prolungato: rimbalzano, poi si aprono e liberano i granuli; i granuli si fermano, lampeggiano e partono verso il viso
        if (!ogni(m, dt, 't', .4, tra(S, 1.2, .72))) return;
        const granulo = (o, dt, S) => { if (o.mira) return; if (o.viva > .3) { const k = Math.pow(.015, dt); o.vx *= k; o.vy *= k; o.lamp = o.viva > .55; } if (o.viva > .78) { o.mira = 1; o.lamp = false; const d = mira(S, o.x, o.y, tra(S, 40, 52)); o.vx = d.vx; o.vy = d.vy; } };
        const a = caso(S, .5, 2.6), v = tra(S, 44, 60);
        S.spara({ s: 'capsula', giro: 7, x: caso(S, 10, AW - 10), y: -5, vx: Math.cos(a) * v, vy: Math.abs(Math.sin(a)) * v, r: 3.6, rimb: 4, vita: caso(S, 1.6, 2.4),
          fa(o) { o.lamp = o.vita < .35; },
          fine(o, S) { anello(S, o.x, o.y, S.f > .5 ? 6 : 5, tra(S, 38, 52), S.rnd() * TAU, { s: 'granulo', r: 1.7, fa: granulo }); } });
      },
      siringhe(S, dt, m) {
        // tre siringhe di fila, ognuna mirata: prima la linea tratteggiata, poi l'ago
        if (!ogni(m, dt, 't', .4, tra(S, 2.0, 1.3))) return;
        for (let i = 0; i < 3; i++) S.dopo(i * tra(S, .34, .24), () => {
          const a = caso(S, 0, TAU), p0 = daFuori(S.px, S.py, a), p1 = daFuori(S.px, S.py, a + Math.PI), att = tra(S, .62, .45), v = tra(S, 120, 165);
          S.linea(p0.x, p0.y, p1.x, p1.y, att, 0, { finta: 1 });
          S.spara({ forma: 'ago', col: 'lama', x: p0.x, y: p0.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2.6, attesa: att });
        });
      }
    }
  };
  NEMICI.ematologia = {
    fig: {
      globulo: { f: [['..rrr..', '.rrrrr.', 'rrRRRrr', 'rrRRRrr', 'rrRRRrr', '.rrrrr.', '..rrr..'], ['.rrrrr.', 'rrRRRrr', 'rRRRRRr', 'rrRRRrr', '.rrrrr.']] },
      piastrina: ['.gg.', 'gggg', '.gG.'],
      falce: { gira: ['rr.......', '.rrr.....', '..rrrrrr.', '...rrrrrr', '..rrrrrr.', '.rrr.....', 'rr.......'], n: 8 }
    },
    raffiche: {
      flusso(S, dt, m) {
        // il sangue scorre: i globuli passano in corsie, piu' svelti al centro, e la corrente trascina il viso
        const verso = m.v || (m.v = segno(S)); S.spinta.x += verso * tra(S, 16, 26); S.vento = verso * .6;
        if (!ogni(m, dt, 't', .2, tra(S, .36, .2))) return;
        const y = caso(S, 5, AH - 5), u = (y - AH / 2) / (AH / 2);
        S.spara({ s: 'globulo', giro: 3, x: verso > 0 ? -5 : AW + 5, y, vx: verso * tra(S, 46, 66) * (1.25 - .7 * u * u), r: 3 });
      },
      coagulo(S, dt, m) {
        // le piastrine accorrono da ogni parte verso un punto, e li' si forma il coagulo
        if (!ogni(m, dt, 't', .4, tra(S, 1.4, .88))) return;
        const x = S.rnd() < .6 ? limita(S.px + caso(S, -8, 8), 10, AW - 10) : caso(S, 12, AW - 12), y = S.rnd() < .6 ? limita(S.py + caso(S, -6, 6), 8, AH - 8) : caso(S, 8, AH - 8), T = tra(S, 1.0, .75), n = S.f > .5 ? 7 : 5, b = S.rnd() * TAU;
        S.zona(x, y, tra(S, 8.5, 11), T, tra(S, 1.3, 1.8), { col: 'coagulo', cresce: .3 });
        for (let i = 0; i < n; i++) { const p = daFuori(x, y, b + i * TAU / n); S.spara({ s: 'piastrina', x: p.x, y: p.y, vx: (x - p.x) / T, vy: (y - p.y) / T, r: 2, vita: T }); }
      },
      falciformi(S, dt, m) {
        // i globuli a falce non vanno dritti: tagliano il riquadro in curva; e ogni terzo arrivo e' una crisi: tre falci in fila, verso il viso
        if (!ogni(m, dt, 't', .3, tra(S, .6, .34))) return;
        const crisi = S.f > .35 && (m.k = (m.k || 0) + 1) % 3 === 0;
        const da = segno(S), v = tra(S, 58, 76), x = da < 0 ? -5 : AW + 5, y = caso(S, 6, AH - 6), a0 = (crisi || S.rnd() < .8 ? Math.atan2(S.py - y, S.px - x) : da < 0 ? 0 : Math.PI) + (crisi ? caso(S, -.15, .15) : caso(S, -.4, .4)), curva = segno(S) * caso(S, .5, 1.3) * (crisi ? .5 : 1);
        for (let i = 0; i < (crisi ? 3 : 1); i++) S.spara({ s: 'falce', giro: 8, x, y: limita(y + (crisi ? (i - 1) * 5 : 0), 4, AH - 4), attesa: i * .14, vx: Math.cos(a0) * v, vy: Math.sin(a0) * v, r: 3.3, vita: 4.5,
          fa(o, dt) { const a = Math.atan2(o.vy, o.vx) + curva * dt; o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v; } });
      }
    }
  };
  NEMICI.endocrinologia = {
    fig: {
      ormone: { f: [['..#..', '.###.', '##o##', '.###.', '..#..'], ['..r..', '.rrr.', 'rrorr', '.rrr.', '..r..']] },
      tiroide: ['.##.....##.', '####...####', '####.#.####', '###########', '.#########.', '.###.#.###.', '..#.....#..']
    },
    raffiche: {
      feedback(S, dt, m) {
        // feedback negativo: l'ormone parte deciso, rallenta, si ferma e torna indietro
        if (!ogni(m, dt, 't', .3, tra(S, .82, .48))) return;
        const da = segno(S), v = tra(S, 80, 105), arriva = caso(S, .45, .95) * AW;
        S.spara({ s: 'ormone', q: 0, x: da < 0 ? -4 : AW + 4, y: S.rnd() < .4 ? S.py : caso(S, 5, AH - 5), vx: -da * v, ax: da * v * v / (2 * arriva), vy: caso(S, -5, 5), r: 2.8 });
      },
      bersaglio(S, dt, m) {
        // gli ormoni vagano piano; ma se passano vicino al loro bersaglio (il viso) si agganciano, diventano rossi e scattano
        if (!ogni(m, dt, 't', .3, tra(S, .8, .5))) return;
        const lato4 = Math.floor(S.rnd() * 4), x = lato4 === 0 ? -4 : lato4 === 1 ? AW + 4 : caso(S, 0, AW), y = lato4 === 2 ? -4 : lato4 === 3 ? AH + 4 : caso(S, 0, AH), d = versoDi(x, y, caso(S, 20, AW - 20), caso(S, 12, AH - 12), tra(S, 15, 22));
        S.spara({ s: 'ormone', q: 0, x, y, vx: d.vx, vy: d.vy, r: 2.6, preso: 0,
          fa(o, dt, S) {
            if (!o.preso && Math.hypot(S.px - o.x, S.py - o.y) < tra(S, 18, 23)) { o.preso = 1; o.q = 1; o.t1 = .36; o.lamp = 1; o.vx = o.vy = 0; }
            else if (o.preso === 1 && (o.t1 -= dt) <= 0) { const k = mira(S, o.x, o.y, tra(S, 70, 92)); o.vx = k.vx; o.vy = k.vy; o.preso = 2; o.lamp = 0; }
          } });
      },
      tempesta(S, dt, m) {
        // tempesta tiroidea: la tiroide corre lungo il bordo alto e spara a girandola (tre bracci, piu' avanti); e ogni tanto la crisi:
        // la tiroide si accende e poi spara un ventaglio verso il viso
        if (m.x == null) { m.x = AW / 2; m.v = segno(S); m.a = 0; m.lampo = 0; S.spara({ s: 'tiroide', innocuo: 1, resta: 1, y: 5, fa(o) { o.x = m.x; o.lamp = m.lampo > 0; } }); }
        if (ogni(m, dt, 'crisi', 1.6, tra(S, 2.6, 1.8))) m.lampo = .38;
        if (m.lampo > 0 && (m.lampo -= dt) <= 0) { const n = 4, a0 = Math.atan2(S.py - 6, S.px - m.x), v = tra(S, 40, 50); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .28; S.spara({ s: 'ormone', q: 0, x: m.x, y: 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2.2 }); } }
        m.x += m.v * tra(S, 22, 34) * dt; if (m.x < 14) m.v = 1; else if (m.x > AW - 14) m.v = -1; m.a += dt * tra(S, 1.5, 2.1);
        if (!ogni(m, dt, 't', .5, tra(S, .22, .15))) return;
        const bracci = S.f > .5 ? 3 : 2, v = tra(S, 38, 50);
        for (let i = 0; i < bracci; i++) { const a = m.a + i * TAU / bracci; if (Math.sin(a) > -.2) S.spara({ s: 'ormone', q: 1, x: m.x, y: 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2.2 }); }
      }
    }
  };
  NEMICI.microbiologia = {
    fig: {
      cocco: ['.vvv.', 'vovvv', 'vvvvv', 'vvvvV', '.vVV.'],
      spora: { f: [['.www.', 'wWWWw', 'wWvWw', 'wWWWw', '.www.'], ['.w.w.', 'wWvWw', '.vvv.', 'wWvWw', '.w.w.']] },
      flagellato: { gira: ['....vvvvvv.', 'V..vvovvvvv', '.VVvvvvvvvv', 'V..vvvvvvvv', '....vvvvvv.'], n: 8 }
    },
    raffiche: {
      colonia(S, dt, m) {
        // una colonia cresce sul terreno: ogni batterio ne fa nascere un altro accanto, e la macchia si allarga; e ogni colonia,
        // di tanto in tanto, lancia un batterio verso il viso
        if (!m.c) m.c = [];
        const nasce = (col, x, y, att) => col.celle.push(S.spara({ s: 'cocco', x, y, r: 2.6, attesa: att, resta: 1, duro: 1, vita: tra(S, 3.2, 4.2) }));
        if (ogni(m, dt, 'seme', .3, tra(S, 2.5, 1.6))) { const col = { celle: [], t: .4 }; m.c.push(col); nasce(col, limita(S.px + caso(S, -22, 22), 8, AW - 8), limita(S.py + caso(S, -16, 16), 8, AH - 8), .75); }
        m.c.forEach(col => {
          col.sparo = (col.sparo == null ? tra(S, 1.2, .8) : col.sparo) - dt;
          if (col.sparo <= 0) { col.sparo = tra(S, 1.4, .9); const vive = col.celle.filter(c => !(c.attesa > 0) && S.colpi.indexOf(c) >= 0); if (vive.length > 1) { const c = vive[Math.floor(S.rnd() * vive.length)], d = mira(S, c.x, c.y, tra(S, 34, 46)); S.spara({ s: 'cocco', x: c.x, y: c.y, vx: d.vx, vy: d.vy, r: 1.9 }); } }
          if ((col.t -= dt) > 0 || col.celle.length >= tra(S, 11, 17)) return; col.t = tra(S, .33, .2);
          const da = col.celle[Math.floor(S.rnd() * col.celle.length)], a = Math.floor(S.rnd() * 6) * TAU / 6, x = da.x + Math.cos(a) * 6.5, y = da.y + Math.sin(a) * 6.5;
          if (x > 3 && x < AW - 3 && y > 3 && y < AH - 3 && !col.celle.some(c => Math.hypot(c.x - x, c.y - y) < 5.5)) nasce(col, x, y, .3);
        });
      },
      flagelli(S, dt, m) {
        // batteri col flagello: corrono dritti, poi fanno una capriola e cambiano rotta (spesso verso il viso)
        if (!ogni(m, dt, 't', .3, tra(S, .68, .39))) return;
        const da = segno(S), v = tra(S, 46, 62);
        S.spara({ s: 'flagellato', dir: 1, x: da < 0 ? -5 : AW + 5, y: caso(S, 5, AH - 5), vx: -da * v, vy: caso(S, -12, 12), r: 2.8, t1: caso(S, .5, .9), vita: 5,
          fa(o, dt, S) { if ((o.t1 -= dt) > 0) return; o.t1 = caso(S, .45, .85); const a = S.rnd() < .5 ? Math.atan2(S.py - o.y, S.px - o.x) + caso(S, -.5, .5) : Math.atan2(o.vy, o.vx) + caso(S, -1.3, 1.3); o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v; } });
      },
      spore(S, dt, m) {
        // spore ferme, come mine: dopo un po' si spaccano e schizzano tutt'intorno; piu' avanti, un attimo dopo, parte un secondo anello sfalsato
        if (!ogni(m, dt, 't', .3, tra(S, .95, .58))) return;
        const vicino = S.rnd() < .5, x = vicino ? limita(S.px + caso(S, -20, 20), 8, AW - 8) : caso(S, 8, AW - 8), y = vicino ? limita(S.py + caso(S, -14, 14), 8, AH - 8) : caso(S, 8, AH - 8);
        S.spara({ s: 'spora', q: 0, x, y, r: 2.6, attesa: .5, resta: 1, vita: tra(S, 1.5, 1.1),
          fa(o) { o.lamp = o.vita < .4; o.q = o.vita < .4 ? 1 : 0; },
          fine(o, S) { const n = S.f > .55 ? 8 : 6, b = S.rnd() * TAU, v = tra(S, 40, 54), x = o.x, y = o.y; anello(S, x, y, n, v, b, { s: 'cocco', r: 1.9 }); if (S.f > .4) S.dopo(.22, () => anello(S, x, y, n, v * .75, b + Math.PI / n, { s: 'cocco', r: 1.9 })); } });
      }
    }
  };

  /* ================= i nemici: anno 4 (cuore, reni, ossa, polmoni, pancia, pelle, articolazioni) ================= */
  NEMICI.cardiologia = {
    fig: {
      cuore: { f: [['.rr...rr.', 'rrrr.rrrr', 'rorrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'], ['.........', '..rr.rr..', '.rorrrrr.', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....']] },
      battito: ['.rrr.', 'rorrr', 'rrrrr', 'rrrrR', '.rRR.'],
      scarica: ['...g.', '..gg.', '.ggg.', '.gg..', '.g...'],
      ondaP: ['..v..', '.vvv.', 'vv.vv'], ondaT: ['..vvv..', '.vvvvv.', 'vv...vv']
    },
    raffiche: {
      ecg(S, dt, m) {
        // il tracciato: lungo la linea di base corre il complesso QRS, alto; l'onda P lo annuncia, la T lo chiude
        if (!ogni(m, dt, 't', .3, tra(S, 1.5, .95))) return;
        const y = S.rnd() < .55 ? limita(S.py + caso(S, -8, 8), 14, AH - 14) : caso(S, 14, AH - 14), da = segno(S), v = tra(S, 88, 120), x0 = da < 0 ? -6 : AW + 6, att = tra(S, .6, .42);
        const alto = tra(S, 22, 28);
        S.linea(0, y, AW, y, att + 1.7, 0, { tenue: 1, innocuo: 1 }); S.rett(da < 0 ? 15 : AW - 15, y, 4, alto, att, 0, { finta: 1 });
        S.avvisa(da < 0 ? 'sx' : 'dx', y, att, () => {
          S.spara({ s: 'ondaP', x: x0, y: y - 2, vx: -da * v, r: 2.2 });
          S.spara({ forma: 'rett', stile: 'qrs', col: 'ecg', x: x0, y, w: 5, h: alto, vx: -da * v, attesa: 16 / v });
          S.spara({ s: 'ondaT', x: x0, y: y - 3, vx: -da * v, r: 2.8, attesa: 34 / v });
        });
      },
      lub_dub(S, dt, m) {
        // il cuore batte due volte, lub e dub: due anelli che si allargano, ognuno con un varco da cui passare
        if (m.x == null) { m.x = AW / 2; m.v = segno(S) * 9; m.batte = 0; S.spara({ s: 'cuore', innocuo: 1, resta: 1, y: 15, fa(o) { o.x = m.x; o.q = m.batte > 0 ? 1 : 0; } }); }
        m.x += m.v * dt; if (m.x < 26) m.v = Math.abs(m.v); else if (m.x > AW - 26) m.v = -Math.abs(m.v); m.batte -= dt;
        if (!ogni(m, dt, 't', .6, tra(S, 1.65, 1.05))) return;
        const n = S.f > .5 ? 16 : 13, passo = TAU / n, v = tra(S, 40, 54), varco = Math.atan2(S.py - 15, S.px - m.x) + caso(S, -1.1, 1.1);
        const batti = (rit, gira) => S.dopo(rit, () => { m.batte = .15; anello(S, m.x, 15, n, v, varco + gira - passo, { s: 'battito', r: 2.2 }, i => i < 3); });
        batti(0, 0); batti(.28, segno(S) * caso(S, .5, .9));
      },
      fibrillazione(S, dt, m) {
        // fibrillazione: scariche disordinate, che scendono a scatti cambiando rotta di continuo
        if (!ogni(m, dt, 't', .2, tra(S, .3, .17))) return;
        const v = tra(S, 44, 60);
        S.spara({ s: 'scarica', x: caso(S, 4, AW - 4), y: -4, vy: v, r: 2.2, t1: caso(S, .15, .3),
          fa(o, dt, S) { if ((o.t1 -= dt) > 0) return; o.t1 = caso(S, .16, .3); const a = Math.PI / 2 + caso(S, -1.15, 1.15); o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v; } });
      }
    }
  };
  NEMICI.nefrologia = {
    fig: { sale: ['.w.', 'wow', '.w.'],
      calcolo: { gira: ['w..w..w', '.wWWWw.', '.WWwWW.', 'wWwwWWw', '.WWWWW.', '.wWWWw.', 'w..w..w'], n: 4 },
      goccia: tinge(tinge(GOCCIA, '#', 'g'), 'o', 'w')
    },
    raffiche: {
      calcoli(S, dt, m) {
        // calcoli: cadono pesanti, rimbalzano due volte e rotolano via
        if (!ogni(m, dt, 't', .3, tra(S, .78, .45))) return;
        S.spara({ s: 'calcolo', giro: 6, x: S.rnd() < .35 ? limita(S.px + caso(S, -12, 12), 6, AW - 6) : caso(S, 6, AW - 6), y: -6, vx: caso(S, -26, 26), vy: caso(S, 0, 20), ay: tra(S, 120, 160), r: 3.4, salti: 2, elast: .62, danno: 3 });
      },
      ansa(S, dt, m) {
        // l'ansa di Henle: le gocce scendono da un braccio, girano in fondo e risalgono dall'altro; e il braccio che risale
        // pompa fuori i sali: escono di lato, verso il viso
        if (!ogni(m, dt, 't', .2, tra(S, 2.8, 2.0))) return;
        const Rr = 9, x0 = limita(S.px - Rr + caso(S, -14, 14), 8, AW - 2 * Rr - 8), yB = AH - Rr - 5, n = Math.round(tra(S, 7, 10)), v = tra(S, 52, 70), att = tra(S, .85, .6), giro = Math.PI * Rr;
        S.spara({ forma: 'ansa', col: 'urina', x: x0, y: 0, R: Rr, yB, innocuo: 1, resta: 1, vita: att + (n * 9 + 2 * yB + giro) / v + .3 });
        for (let i = 0; i < n; i++) S.spara({ s: 'goccia', x: x0, y: -4, r: 2.4, attesa: att + i * 9 / v, d: -4, resta: 1, esce: S.rnd() < tra(S, .45, .7) ? caso(S, 8, yB - 6) : -99,
          fa(o, dt, S) {
            o.d += v * dt; const d = o.d;
            if (d < yB) { o.x = x0; o.y = d; } else if (d < yB + giro) { const a = (d - yB) / Rr; o.x = x0 + Rr - Math.cos(a) * Rr; o.y = yB + Math.sin(a) * Rr; } else { o.x = x0 + 2 * Rr; o.y = yB - (d - yB - giro); }
            if (o.esce > 0 && d > yB + giro && o.y < o.esce) { const s = Math.sign(S.px - o.x) || 1; o.esce = -99; S.spara({ s: 'sale', x: o.x + s * 3, y: o.y, vx: s * tra(S, 40, 54), r: 1.9 }); }
            return o.y < -5 && d > yB;
          } });
      },
      gradiente(S, dt, m) {
        // il gradiente della midollare tira verso il fondo, e li' le gocce sono piu' fitte
        S.spinta.y += tra(S, 18, 24);
        if (!ogni(m, dt, 't', .3, tra(S, .4, .26))) return;
        const da = segno(S); S.spara({ s: 'goccia', x: da < 0 ? -4 : AW + 4, y: 6 + Math.sqrt(S.rnd()) * (AH - 12), vx: -da * tra(S, 40, 58), r: 2.3 });
      }
    }
  };
  NEMICI.ortopedia = {
    fig: { scheggia: ['.w', 'wW'], vite: { gira: ['ee.......', 'eeEeEeEe.', 'eeeeeeeee', 'eeEeEeEe.', 'ee.......'], n: 8 } },
    raffiche: {
      fratture(S, dt, m) {
        // fratture: prima il segno della crepa, poi lo schiocco, che lancia due schegge di traverso dal punto della crepa piu' vicino al viso;
        // e piu' avanti, ogni terza crepa sopra il viso, se ne apre un'altra a croce
        if (!ogni(m, dt, 't', .3, tra(S, 1.1, .65))) return;
        const a = caso(S, 0, Math.PI), vicino = S.rnd() < .6, cx = vicino ? S.px : caso(S, 10, AW - 10), cy = vicino ? S.py : caso(S, 8, AH - 8), p0 = daFuori(cx, cy, a), p1 = daFuori(cx, cy, a + Math.PI);
        const att = tra(S, .8, .56);
        S.linea(p0.x, p0.y, p1.x, p1.y, att, .38, { col: 'crepa', zig: 1 + Math.floor(S.rnd() * 90), sp: 1.6 });
        S.dopo(att, () => { const ux = Math.cos(a), uy = Math.sin(a), t = (S.px - cx) * ux + (S.py - cy) * uy, qx = limita(cx + ux * t, 4, AW - 4), qy = limita(cy + uy * t, 4, AH - 4), v = tra(S, 32, 42); for (const s of [-1, 1]) S.spara({ s: 'scheggia', x: qx, y: qy, vx: -uy * s * v, vy: ux * s * v, r: 1.8 }); });
        if (S.f > .55 && vicino && (m.x2 = (m.x2 || 0) + 1) % 3 === 0) { const b = a + Math.PI / 2, q0 = daFuori(cx, cy, b), q1 = daFuori(cx, cy, b + Math.PI); S.linea(q0.x, q0.y, q1.x, q1.y, att + .14, .38, { col: 'crepa', zig: 7 + Math.floor(S.rnd() * 90), sp: 1.6 }); }
      },
      viti(S, dt, m) {
        // le viti si avvitano: un giro di viti attorno al viso che si stringe a spirale; si esce passando tra l'una e l'altra
        if (!ogni(m, dt, 't', .4, tra(S, 2.6, 1.8))) return;
        const cx = S.px, cy = S.py, n = S.f > .5 ? 6 : 5, b = S.rnd() * TAU, w = segno(S) * tra(S, 1.1, 1.6), vr = tra(S, 20, 27);
        for (let i = 0; i < n; i++) {
          const a0 = b + i * TAU / n;
          S.spara({ s: 'vite', dir: 1, x: cx + Math.cos(a0) * 48, y: cy + Math.sin(a0) * 48, r: 2.6, R: 48, a: a0, resta: 1, attesa: .35,
            fa(o, dt) { o.R -= vr * dt; o.a += w * dt; const x = cx + Math.cos(o.a) * o.R, y = cy + Math.sin(o.a) * o.R; o.vx = (x - o.x) * .01; o.vy = (y - o.y) * .01; o.x = x; o.y = y; o.alfa = o.R < 0 ? Math.max(.15, 1 + o.R / 14) : 1; return o.R < -14; } });
        }
      },
      gesso(S, dt, m) {
        // blocchi di gesso: cadono dove dice l'avviso e restano li', uno sull'altro, a ingombrare
        if (!m.alti) m.alti = [0, 0, 0, 0, 0, 0, 0, 0];
        if (!ogni(m, dt, 't', .3, tra(S, .95, .58))) return;
        const n = 8, w = AW / n; let i = S.rnd() < .5 ? limita(Math.floor(S.px / w), 0, n - 1) : Math.floor(S.rnd() * n);
        if (m.alti[i] >= 3) i = m.alti.indexOf(Math.min.apply(null, m.alti));
        if (m.alti[i] >= 3) return;
        const h = 9, fondo = AH - m.alti[i] * h - h / 2, att = tra(S, .6, .42); m.alti[i]++;
        S.rett((i + .5) * w, 3, w - 2, 5, att, 0, { finta: 1 });
        S.rett((i + .5) * w, -6, w - 1, h, att, 99, { col: 'gesso', vy: tra(S, 80, 110), danno: 3, fa(o) { if (o.y >= fondo) { o.y = fondo; o.vy = 0; o.danno = 2; } } });
      }
    }
  };
  NEMICI.pneumologia = {
    fig: { gas: ['.##.', '#o##', '####', '.##.'], polvere: { f: [['.e.', 'eee', '.e.'], ['ee', 'ee']] } },
    raffiche: {
      alveoli(S, dt, m) {
        // gli alveoli si gonfiano e si sgonfiano, una fila e poi l'altra: si passa quando sono piccoli; e quando sono pieni soffiano una bolla d'aria verso il viso
        if (m.su) return; m.su = 1;
        [[20, 15, 0], [60, 13, 0], [100, 15, 0], [40, 47, Math.PI], [80, 47, Math.PI]].concat(S.f > .5 ? [[4, 47, Math.PI], [116, 47, Math.PI]] : []).forEach(p =>
          S.spara({ forma: 'alveolo', col: 'alveolo', x: p[0], y: p[1], r: 2.5, R: 12, attesa: .7, resta: 1, duro: 1, fase: p[2], x0: p[0],
            fa(o, dt, S) {
              const prima = Math.cos(o.fase); o.fase += dt * TAU / tra(S, 3.0, 2.2);
              if (prima < .98 && Math.cos(o.fase) >= .98) o.x = limita(o.x0 + caso(S, -12, 12), 4, AW - 4);
              o.r = 2.5 + (tra(S, 14, 17) - 2.5) * (.5 - .5 * Math.cos(o.fase)) * Math.min(1, o.viva / 1.2);
              if (prima > -.97 && Math.cos(o.fase) <= -.97 && o.viva > 1 && S.rnd() < tra(S, .25, .4)) { const n = 1, a0 = Math.atan2(S.py - o.y, S.px - o.x), v = tra(S, 24, 31); for (let k = 0; k < n; k++) { const a = a0 + (k - (n - 1) / 2) * .38; S.spara({ s: 'gas', x: o.x + Math.cos(a) * o.r, y: o.y + Math.sin(a) * o.r, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2 }); } }
            } }));
      },
      respiro(S, dt, m) {
        // inspira, espira: l'aria trascina il viso da una parte e poi dall'altra, e porta con se' il pulviscolo
        m.f = (m.f || 0) + dt * tra(S, 1.5, 2.0); const forza = Math.sin(m.f), verso = forza > 0 ? 1 : -1; S.spinta.x += forza * tra(S, 30, 44); S.vento = forza;
        if (!ogni(m, dt, 't', .2, tra(S, .3, .17))) return;
        S.spara({ s: 'polvere', q: Math.floor(S.rnd() * 2), x: verso > 0 ? -4 : AW + 4, y: caso(S, 4, AH - 4), vx: verso * tra(S, 40, 56), vy: caso(S, -8, 8), r: 2, vita: 6, fa(o, dt) { o.vx += Math.sin(m.f) * 60 * dt; } });
      },
      mantice(S, dt, m) {
        // il torace si svuota: le pareti si stringono, poi si riallargano; strette del tutto, sputano la polvere verso il centro.
        // E intanto cade il pulviscolo, spesso proprio sopra il viso
        if (!m.su) { m.su = 1; for (const da of [-1, 1]) S.rett(da < 0 ? 1 : AW - 1, AH / 2, 2, AH, .6, 99, { col: 'muscolo',
          fa(o, dt, S) {
            const fase = o.viva * TAU / tra(S, 3.6, 2.7), prima = o.fase0 == null ? fase : o.fase0, larg = 2 + tra(S, 30, 38) * (.5 - .5 * Math.cos(fase)); o.fase0 = fase; o.w = larg; o.x = da < 0 ? larg / 2 : AW - larg / 2;
            if (Math.floor((prima - Math.PI) / TAU) < Math.floor((fase - Math.PI) / TAU)) for (let k = 0; k < 2; k++) S.spara({ s: 'polvere', q: 1, x: da < 0 ? larg + 2 : AW - larg - 2, y: caso(S, 6, AH - 6), vx: -da * tra(S, 34, 46), r: 2 });
          } }); }
        if (ogni(m, dt, 't', .4, tra(S, .5, .3))) S.spara({ s: 'polvere', q: Math.floor(S.rnd() * 2), x: S.rnd() < .45 ? limita(S.px + caso(S, -6, 6), 34, AW - 34) : caso(S, 34, AW - 34), y: -4, vy: tra(S, 28, 40), vx: caso(S, -8, 8), r: 2 });
      }
    }
  };
  NEMICI.gastroenterologia = {
    fig: {
      bolla: ['.yyy.', 'yoyyy', 'yyyyy', 'yyyyY', '.yYY.'],
      enzima: ['.###.', '##o..', '###..', '#####', '.###.'],
      goccia: tinge(tinge(GOCCIA, '#', 'y'), 'o', 'w')
    },
    raffiche: {
      peristalsi(S, dt, m) {
        // le pareti si stringono a onda: bisogna stare dove il lume e' largo, e seguirlo mentre si sposta
        if (!m.su) {
          m.su = 1; m.t = 0; const n = 12, w = AW / n;
          for (let i = 0; i < n; i++) for (const su of [1, 0]) S.rett((i + .5) * w, su ? 1 : AH - 1, w, 2, .8, 99, { col: 'muscolo', sempre: 1,
            fa(o) { const xc = AW / 2 + (AW / 2 - 20) * Math.sin(m.t * TAU / m.T), d = (o.x - xc) / 27, alto = Math.max(2, AH / 2 - 3 - 20 * Math.exp(-d * d)); o.h = alto; o.y = su ? alto / 2 : AH - alto / 2; } });
        }
        m.T = tra(S, 4.8, 3.6); m.t += dt;
        if (ogni(m, dt, 't', 1.2, tra(S, 1.5, .85))) { const da = segno(S); S.spara({ s: 'enzima', x: da < 0 ? -4 : AW + 4, y: AH / 2 + caso(S, -13, 13), vx: -da * tra(S, 40, 56), r: 2.3 }); }
      },
      reflusso(S, dt, m) {
        // il reflusso: l'acido risale dal fondo, ribolle, e poi riscende
        if (!m.liv) m.liv = S.spara({ forma: 'livello', col: 'acido', h: 0, x: AW / 2, y: AH / 2, resta: 1, duro: 1,
          fa(o, dt, S) { const T = tra(S, 4.6, 3.6); o.h = tra(S, 24, 31) * Math.max(0, Math.sin((o.viva % T) / T * TAU - .8)); } });
        if (ogni(m, dt, 't', .5, tra(S, .6, .35)) && m.liv.h > 2) S.spara({ s: 'bolla', x: caso(S, 5, AW - 5), y: AH - m.liv.h, vx: caso(S, -14, 14), vy: -caso(S, 55, 85), ay: 150, r: 2.2 });
      },
      bile(S, dt, m) {
        // gocce di bile lanciate a parabola: il cerchio dice dove cadranno, e li' resta una pozza
        if (!ogni(m, dt, 't', .4, tra(S, .78, .45))) return;
        const da = segno(S), x0 = da < 0 ? 4 : AW - 4, vicino = S.rnd() < .65, tx = vicino ? limita(S.px + caso(S, -8, 8), 6, AW - 6) : caso(S, 6, AW - 6), ty = vicino ? limita(S.py + caso(S, -6, 6), 8, AH - 6) : caso(S, 14, AH - 6), T = tra(S, 1.25, .95), g = 160;
        S.zona(tx, ty, 5, T, 0, { finta: 1 });
        S.spara({ s: 'goccia', x: x0, y: -4, vx: (tx - x0) / T, vy: (ty + 4) / T - g * T / 2, ay: g, r: 2.6, resta: 1, vita: T, fine(o, S) { S.zona(tx, ty, tra(S, 6, 8), 0, .5, { col: 'acido' }); } });
      }
    }
  };
  NEMICI.dermatologia = {
    fig: { fotone: ['.g.', 'gog', '.g.'],
      sole: { f: [['.....g.....', '.g...g...g.', '..g.....g..', '....ggg....', '...ggggg...', 'gg.ggogg.gg', '...ggggg...', '....ggg....', '..g.....g..', '.g...g...g.', '.....g.....'],
        ['...g...g...', '...........', '.g..ggg..g.', '...ggggg...', '...ggogg...', '...ggggg...', '.g..ggg..g.', '...........', '...g...g...']] },
      neo: { f: [['.ttt.', 'tTTtt', 'tTTTt', 'ttTt.', '.tt..'], ['..ttt..', '.tTTTt.', 'tTTTTtt', 'tTTTTTt', 'ttTTTt.', '.tTTt..', '..tt...'],
        ['..tttt...', '.tTTTTt..', 'tTTTTTTt.', 'tTTTTTTTt', 'tTTTTTTTt', 'ttTTTTTTt', '.tTTTTTt.', '..tTTTt..', '...ttt...'],
        ['...ttttt...', '.ttTTTTTt..', '.tTTTTTTTt.', 'tTTTTTTTTTt', 'tTTTTTTTTTt', 'tTTTTTTTTTt', 'ttTTTTTTTTt', '.tTTTTTTTt.', '.ttTTTTTtt.', '..ttTTTt...', '....ttt....']] }
    },
    raffiche: {
      raggi_uv(S, dt, m) {
        // il sole in un angolo: i raggi partono a ventaglio verso il viso, prima tratteggiati, poi veri. Piu' avanti i soli sono due,
        // uno per angolo, e si danno il turno; e intanto dai soli piovono piano i fotoni
        if (m.sx == null) { m.sx = segno(S) < 0 ? 6 : AW - 6; m.soli = S.f > .5 ? [m.sx, AW - m.sx] : [m.sx]; m.k = 0; m.soli.forEach(x => S.spara({ s: 'sole', giro: 3, innocuo: 1, resta: 1, x, y: 6 })); }
        if (ogni(m, dt, 'fot', .3, tra(S, .42, .26))) { const sx = m.soli[Math.floor(S.rnd() * m.soli.length)], a = Math.atan2(AH - 6, AW / 2 - sx) + caso(S, -.7, .7), v = tra(S, 30, 40); S.spara({ s: 'fotone', x: sx, y: 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.6 }); }
        if (!ogni(m, dt, 't', .4, tra(S, 1.2, .75))) return;
        const sx = m.soli[m.k++ % m.soli.length], n = S.f > .5 ? 4 : 3, apre = tra(S, .34, .27), verso = Math.atan2(S.py - 6, S.px - sx) + caso(S, -.5, .5) * apre, att = tra(S, .72, .5);
        for (let i = 0; i < n; i++) { const a = verso + (i - (n - 1) / 2) * apre; S.linea(sx, 6, sx + Math.cos(a) * 150, 6 + Math.sin(a) * 150, att, .34, { col: 'uv', sp: 1.4 }); }
      },
      orticaria(S, dt, m) {
        // orticaria: i pomfi spuntano a grappoli, in fretta, e in fretta spariscono
        if (!ogni(m, dt, 't', .3, tra(S, .92, .58))) return;
        const vicino = S.rnd() < .6, cx = vicino ? S.px : caso(S, 10, AW - 10), cy = vicino ? S.py : caso(S, 8, AH - 8), n = S.f > .5 ? 4 : 3;
        for (let i = 0; i < n; i++) { const a = S.rnd() * TAU, d = i ? caso(S, 9, 20) : 0; S.zona(limita(cx + Math.cos(a) * d, 4, AW - 4), limita(cy + Math.sin(a) * d, 4, AH - 4), caso(S, 5, 8), tra(S, .62, .46) + i * .09, tra(S, .5, .7), { col: 'pomfo', cresce: .15 }); }
      },
      nei(S, dt, m) {
        // l'evoluzione: nei che rimbalzano e, a ogni rimbalzo, crescono; cresciuti del tutto, al rimbalzo dopo si dividono in due
        if (!ogni(m, dt, 't', .3, tra(S, 1.3, .8)) || (m.n = (m.n || 0) + 1) > (S.f > .5 ? 10 : 8)) return;
        const a = caso(S, .6, 2.5), v = tra(S, 46, 62);
        S.spara({ s: 'neo', q: 0, x: caso(S, 10, AW - 10), y: -5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2.4, rimb: 7, caos: 1,
          fa(o, dt, S) {
            const g = Math.min(3, 7 - o.rimb); o.q = g; o.r = [2.4, 3.4, 4.5, 5.6][g];
            if (S.f < .35 || o.diviso || 7 - o.rimb < 4) return;
            o.diviso = 1; const v2 = Math.hypot(o.vx, o.vy), a0 = Math.atan2(o.vy, o.vx);
            for (const s of [-1, 1]) S.spara({ s: 'neo', q: 0, x: o.x, y: o.y, vx: Math.cos(a0 + s * .55) * v2, vy: Math.sin(a0 + s * .55) * v2, r: 2.4, rimb: 4, caos: 1, fa(p) { const h = Math.min(2, 4 - p.rimb); p.q = h; p.r = [2.4, 3.4, 4.5][h]; } });
            return true;
          } });
      }
    }
  };
  NEMICI.reumatologia = {
    fig: { capo: ['..www..', '.wwwww.', 'wwowwww', 'wwwwwww', 'wwwwwwW', '.wwwWW.', '..WWW..'] },
    raffiche: {
      articolazione(S, dt, m) {
        // un'articolazione rigida gira al centro: ogni tanto si blocca (lampeggia) e riparte al contrario; intanto, qualche cristallo
        if (!m.su) {
          m.su = 1;
          S.spara({ forma: 'manubrio', col: 'gesso', x: AW / 2, y: AH / 2, a: Math.atan2(S.py - AH / 2, S.px - AW / 2) + Math.PI / 2, L: 58, resta: 1, duro: 1, attesa: .9, verso: segno(S), t1: 2.4, fermo: 0,
            fa(o, dt, S) {
              if (o.fermo > 0) { o.fermo -= dt; return; }
              if ((o.t1 -= dt) <= 0) { o.t1 = caso(S, 1.6, 2.7); o.verso = -o.verso; o.fermo = .45; return; }
              o.a += o.verso * tra(S, .8, 1.15) * dt;
            } });
        }
        if (ogni(m, dt, 't', 1.2, tra(S, 1.4, .85))) { const p = daFuori(S.px, S.py, caso(S, 0, TAU)), d = mira(S, p.x, p.y, tra(S, 34, 46)); S.spara({ forma: 'ago', col: 'cristallo', x: p.x, y: p.y, vx: d.vx, vy: d.vy, r: 2.2 }); }
      },
      cristalli(S, dt, m) {
        // cristalli di urato: aghi che piovono tutti con la stessa pendenza; a ogni ondata la pendenza cambia
        if (ogni(m, dt, 'onda', .2, tra(S, 1.9, 1.3))) { m.a = Math.PI / 2 + segno(S) * caso(S, .25, .75); m.q = 0; }
        if (m.a == null || !ogni(m, dt, 't', .25, tra(S, .17, .1)) || m.q++ >= 9) return;
        const v = tra(S, 60, 82), cx = Math.cos(m.a), sy = Math.sin(m.a); let x = S.rnd() < .4 ? S.px + caso(S, -8, 8) - (S.py + 5) * cx / sy : caso(S, -45, AW + 45), y = -5;
        if (x < -5) { if (cx <= 0) return; y += (-5 - x) * sy / cx; x = -5; } else if (x > AW + 5) { if (cx >= 0) return; y += (AW + 5 - x) * sy / cx; x = AW + 5; }
        if (y < AH - 8) S.spara({ forma: 'ago', col: 'cristallo', x, y, vx: cx * v, vy: sy * v, r: 2.2 });
      },
      riacutizzazione(S, dt, m) {
        // la riacutizzazione prende mezzo riquadro per volta, e sempre la meta' dove sta il viso: prima avvisa, poi brucia
        if (!ogni(m, dt, 't', .4, tra(S, 1.75, 1.1))) return;
        const att = tra(S, 1.0, .74);
        if (S.rnd() < .45) S.rett(S.px < AW / 2 ? AW / 4 : AW * 3 / 4, AH / 2, AW / 2, AH, att, .4, { col: 'pomfo' });
        else S.rett(AW / 2, S.py < AH / 2 ? AH / 4 : AH * 3 / 4, AW, AH / 2, att, .4, { col: 'pomfo' });
      }
    }
  };

  /* ================= i nemici: anni 5 e 6; poi le figure pronte per il disegno ================= */
  const lettere = k => pal => ['E', 'F', 'P', 'T', 'O', 'Z', 'L', 'D'].map(l => { const t = P.nuova(5 * k, 7 * k); P.scrivi(t.getContext('2d'), 0, 0, l, pal['#'], F57, k); return P.contorna(t, C.NERO); });
  NEMICI['organi-di-senso'] = {
    fig: {
      occhio: ['...wwwww...', '.wwwwwwwww.', 'wwwwcCcwwww', 'wwwcCkCcwww', 'wwwwcCcwwww', '.wwwwwwwww.', '...wwwww...'],
      lettere3: lettere(3), lettere2: lettere(2), lettere1: lettere(1),
      nota: ['..#..', '..##.', '..#.#', '..#..', '###..', '###..', '.#...']
    },
    raffiche: {
      ottotipo(S, dt, m) {
        // la tavola dell'oculista: prima due lettere enormi, poi quattro medie, poi sei piccole e svelte; e da capo
        if (!ogni(m, dt, 't', .3, tra(S, 1.3, .8))) return;
        m.k = m.k || 0; const riga = m.k++ % 3, n = [2, 4, 6][riga], k = 3 - riga, passo = AW / n, sposta = caso(S, -passo * .3, passo * .3), vuoto = riga ? Math.floor(S.rnd() * n) : -1;
        for (let i = 0; i < n; i++) if (i !== vuoto) S.spara({ forma: 'rett', s: 'lettere' + k, q: Math.floor(S.rnd() * 8), x: (i + .5) * passo + sposta, y: -7 * k / 2 - 2, w: 5 * k + 1, h: 7 * k + 1, vy: tra(S, 26, 36) * (1 + riga * .22) });
      },
      onde_sonore(S, dt, m) {
        // onde sonore: archi di note che si allargano da un lato, ognuno con un varco; piu' avanti il varco si stringe, e ogni arco ha la sua eco,
        // un secondo arco poco dopo con il varco spostato di una nota
        if (!ogni(m, dt, 't', .4, tra(S, 1.15, .7))) return;
        const da = (m.k = (m.k || 0) + 1) % 2 ? -1 : 1, x0 = da < 0 ? -8 : AW + 8, y0 = caso(S, AH * .25, AH * .75), n = 11, v = tra(S, 44, 60), salta = 1 + Math.floor(S.rnd() * (n - 4));
        const varco = S.f > .5 ? 2 : 3, arco = (sl, ritardo) => { for (let i = 0; i < n; i++) { if (i >= sl && i < sl + varco) continue; const a = (da < 0 ? 0 : Math.PI) + (i / (n - 1) - .5) * 2.5; S.spara({ s: 'nota', x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2.3, attesa: ritardo }); } };
        arco(salta, 0); if (S.f > .45) arco(salta + (S.rnd() < .5 ? -1 : 1), .3);
      },
      sguardo(S, dt, m) {
        // l'occhio fissa il viso: il raggio parte dove stava guardando; e spesso ce n'e' un secondo, accanto
        if (!m.occhi) { m.k = 0; m.occhi = (S.f > .6 ? [28, 92] : [60]).map(xo => S.spara({ s: 'occhio', innocuo: 1, resta: 1, x: xo, y: 5 })); }
        if (!ogni(m, dt, 't', .5, tra(S, 1.0, .6))) return;
        const o = m.occhi[m.k++ % m.occhi.length], a = Math.atan2(S.py - o.y, S.px - o.x), att = tra(S, .6, .42);
        const raggio = b => S.linea(o.x, o.y + 2, o.x + Math.cos(b) * 140, o.y + 2 + Math.sin(b) * 140, att, .3, { col: 'laser', sp: 1.5 });
        raggio(a); if (S.f > .25 && S.rnd() < .7) raggio(a + segno(S) * caso(S, .3, .45));
      }
    }
  };
  NEMICI.psichiatria = {
    fig: {
      pensiero: { f: [['..mm.mm..', '.mmmmmmm.', 'mmmommmmm', 'mmmmmmmmm', '.mmmmmmm.', '..m......', '.m.......'], ['..mm.mm..', '.mmmmmmm.', 'mmmmmommm', 'mmmmmmmmm', '.mmmmmmm.', '......m..', '.......m.']] },
      macchia: ['m.......m', 'mm..m..mm', '.mmmmmmm.', '..mmMmm..', '.mmm.mmm.', 'mmmm.mmmm', '.mm...mm.', '..m...m..']
    },
    raffiche: {
      ossessione(S, dt, m) {
        // pensieri fissi: girano in cerchio attorno al viso, si stringono e si riallargano; chi scappa se li porta dietro
        if (!m.su) {
          m.su = 1; m.cx = S.px; m.cy = S.py; m.t = 0; m.u = 0;
          for (let i = 0; i < 5; i++) S.spara({ s: 'pensiero', giro: 2, r: 3, resta: 1, duro: 1, attesa: .7, sempre: 1, x: m.cx, y: m.cy,
            fa(o) { const R = 12 + 20 * (.5 + .5 * Math.cos(m.u * TAU)), a = m.t * m.w + i * TAU / 5; o.x = m.cx + Math.cos(a) * R; o.y = m.cy + Math.sin(a) * R; } });
        }
        const prima = m.u, k = Math.min(1, dt * tra(S, 1.3, 1.9)); m.w = tra(S, 1.5, 2.1); m.t += dt; m.u = (m.t / tra(S, 3.4, 2.6)) % 1;
        m.cx += (S.px - m.cx) * k; m.cy += (S.py - m.cy) * k;
        // quando il cerchio si riallarga, qualcosa attraversa: per non lasciar stare fermi
        const passa = u => prima < u && m.u >= u;
        if (passa(.62) || (S.f > .5 && passa(.85))) { const da = segno(S); S.spara({ s: 'macchia', x: da < 0 ? -5 : AW + 5, y: limita(S.py + caso(S, -4, 4), 5, AH - 5), vx: -da * tra(S, 44, 60), r: 2.6 }); }
      },
      allucinazioni(S, dt, m) {
        // pensieri che vanno e vengono: quelli veri restano sempre un poco visibili, hanno l'alone e ti seguono; gli altri sono solo illusioni
        if (!ogni(m, dt, 't', .3, tra(S, .5, .29))) return;
        const falso = S.rnd() < .4, da = Math.floor(S.rnd() * 3), x = da === 0 ? -5 : da === 1 ? AW + 5 : caso(S, 6, AW - 6), y = da === 2 ? -5 : caso(S, 5, AH - 5), f0 = S.rnd() * TAU;
        const d = versoDi(x, y, caso(S, 15, AW - 15), da === 2 ? AH + 10 : caso(S, 5, AH - 5), tra(S, 30, 44));
        S.spara({ s: 'pensiero', giro: 2, x, y, vx: d.vx, vy: d.vy, r: 3.2, finta: falso,
          fa(o, dt, S) {
            const k = .5 + .5 * Math.sin(f0 + o.eta * 3.2); o.alfa = falso ? .15 + .5 * k : .34 + .66 * k;
            if (falso) return;
            // i pensieri veri ti seguono un poco; e piu' avanti, a meta' strada, si sdoppiano
            if (o.viva < 1.6) insegue(o, dt, S, tra(S, .45, .8));
            if (S.f > .5 && !o.doppio && o.viva > .3 && Math.abs(o.x - AW / 2) < 1.5) { o.doppio = 1; const v = Math.hypot(o.vx, o.vy), a = Math.atan2(o.vy, o.vx) + .45; S.spara({ s: 'pensiero', giro: 2, x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 3.2, doppio: 1, fa: o.fa }); }
          } });
      },
      simmetria(S, dt, m) {
        // macchie di Rorschach: tutto arriva doppio e speculare, da sinistra e da destra insieme; dove le due macchie si incontrano,
        // a meta', resta per un attimo la macchia dell'inchiostro. Piu' avanti la coppia arriva anche dall'alto e dal basso
        if (!ogni(m, dt, 't', .3, tra(S, .6, .35))) return;
        const inchiostro = (x, y) => S.zona(x, y, tra(S, 5, 7), 0, tra(S, .55, .8), { cresce: .2 });
        if (S.f > .5 && S.rnd() < .3) { const x = caso(S, 8, AW - 8), v = tra(S, 34, 44); for (const da of [-1, 1]) S.spara({ s: 'macchia', x, y: da < 0 ? -5 : AH + 5, vy: -da * v, r: 2.8, fa(o) { if (da < 0 && !o.fatto && o.y >= AH / 2) { o.fatto = 1; inchiostro(o.x, AH / 2); } } }); return; }
        const y = caso(S, 4, AH - 4), v = tra(S, 38, 52), sale = caso(S, -16, 16), amp = caso(S, 0, 9), w = caso(S, 2, 4);
        for (const da of [-1, 1]) S.spara({ s: 'macchia', x: da < 0 ? -5 : AW + 5, y, vx: -da * v, r: 2.8, y0: y, fa(o, dt) { o.y0 += sale * dt; o.y = o.y0 + Math.sin(o.viva * w) * amp; if (da < 0 && !o.fatto && o.x >= AW / 2) { o.fatto = 1; inchiostro(AW / 2, o.y); } } });
      }
    }
  };
  NEMICI['neurologia-e-neurochirurgia'] = {
    fig: {
      nodo: ['#..#..#', '.#.#.#.', '..###..', '###o###', '..###..', '.#.#.#.', '#..#..#'],
      impulso: { f: [['..g..', '.ggg.', 'ggogg', '.ggg.', '..g..'], ['g...g', '.g.g.', '..o..', '.g.g.', 'g...g']] },
      scintilla: { f: [['..#..', '.#o#.', '#ooo#', '.#o#.', '..#..'], ['g.g.g', '.ggg.', 'ggogg', '.ggg.', 'g.g.g']] }
    },
    raffiche: {
      rete(S, dt, m) {
        // una rete di neuroni: l'impulso sceglie due nodi, avvisa con una linea e scatta dall'uno all'altro
        if (!m.nodi) { m.nodi = [[14, 12], [60, 9], [106, 12], [14, 50], [60, 53], [106, 50], [37, 31], [83, 31]].map(p => [p[0] + caso(S, -5, 5), p[1] + caso(S, -3, 3)]); m.nodi.forEach(p => S.spara({ s: 'nodo', innocuo: 1, resta: 1, x: p[0], y: p[1] })); }
        if (!ogni(m, dt, 't', .4, tra(S, .9, .52))) return;
        let scelti = null, dmin = 1e9; const prove = S.rnd() < .6 ? 6 : 1;
        for (let k = 0; k < prove || !scelti; k++) { const a = m.nodi[Math.floor(S.rnd() * 8)], b = m.nodi[Math.floor(S.rnd() * 8)]; if (a === b) continue; const d = distSeg(S.px, S.py, a[0], a[1], b[0], b[1]); if (d < dmin) { dmin = d; scelti = [a, b]; } }
        const a = scelti[0], b = scelti[1], att = tra(S, .55, .4), v = tra(S, 120, 165), d = versoDi(a[0], a[1], b[0], b[1], v);
        S.linea(a[0], a[1], b[0], b[1], att, 0, { finta: 1 });
        S.spara({ s: 'impulso', giro: 10, x: a[0], y: a[1], vx: d.vx, vy: d.vy, r: 2.6, attesa: att, resta: 1, vita: Math.hypot(b[0] - a[0], b[1] - a[1]) / v });
      },
      scarica(S, dt, m) {
        // la scarica: fulmini dall'alto, e uno e' sempre sopra il viso; poi, da quello, parte un ramo di lato. Dove tocca terra corrono
        // due scintille sul fondo; e poco dopo arriva la seconda scarica, dove sei andato
        if (!ogni(m, dt, 't', .4, tra(S, 1.25, .78))) return;
        const n = S.f > .5 ? 3 : 2, att = tra(S, .68, .48); let terra = AW / 2;
        for (let i = 0; i < n; i++) {
          const x = i ? caso(S, 6, AW - 6) : limita(S.px + caso(S, -3, 3), 4, AW - 4), x2 = x + caso(S, -14, 14), zig = 1 + Math.floor(S.rnd() * 90);
          S.linea(x, 0, x2, AH, att + i * .1, .32, { col: 'nervo', zig, sp: 1.5 });
          if (!i) terra = x2;
          if (S.f > .3 && !i) { const y = caso(S, 12, AH - 12); S.linea((x + x2) / 2, y, (x + x2) / 2 + segno(S) * caso(S, 26, 44), y + caso(S, -8, 8), att + .16, .3, { col: 'nervo', zig: zig + 3, sp: 1.3 }); }
        }
        const xt = limita(terra, 3, AW - 3);
        S.dopo(att, () => { for (const s of [-1, 1]) S.spara({ s: 'scintilla', x: xt, y: AH - 3, vx: s * tra(S, 52, 68), r: 1.8 }); });
        if (S.f > .3) S.dopo(att + .2, () => { const x = limita(S.px + caso(S, -2, 2), 4, AW - 4); S.linea(x, 0, x + caso(S, -8, 8), AH, tra(S, .5, .38), .3, { col: 'nervo', zig: 1 + Math.floor(S.rnd() * 90), sp: 1.5 }); });
      },
      saltatoria(S, dt, m) {
        // conduzione saltatoria: i segnali stanno fermi, poi saltano di colpo dove lampeggia la crocetta
        if (!ogni(m, dt, 't', .3, tra(S, .5, .29))) return;
        const da = Math.floor(S.rnd() * 3), x = da === 0 ? 3 : da === 1 ? AW - 3 : caso(S, 6, AW - 6), y = da === 2 ? 3 : caso(S, 5, AH - 5), a = da === 0 ? caso(S, -.4, .4) : da === 1 ? Math.PI + caso(S, -.4, .4) : Math.PI / 2 + caso(S, -.5, .5), passo = tra(S, 15, 20);
        S.spara({ s: 'scintilla', q: 0, x, y, r: 2.6, attesa: .3, t1: tra(S, .42, .3),
          fa(o, dt, S) { o.t1 -= dt; o.q = o.t1 < .12 ? 1 : 0; o.segna = [o.x + Math.cos(a) * passo, o.y + Math.sin(a) * passo]; if (o.t1 <= 0) { o.t1 = tra(S, .42, .3); o.x = o.segna[0]; o.y = o.segna[1]; } } });
      }
    }
  };
  NEMICI['malattie-infettive'] = {
    fig: {
      virus: { f: [['v..v..v', '.vvvvv.', '.vVvVv.', 'vvvvvvv', '.vVvVv.', '.vvvvv.', 'v..v..v'], ['.v.v.v.', 'vvvvvvv', '.vVvVv.', 'vvvvvvv', '.vVvVv.', 'vvvvvvv', '.v.v.v.']] },
      virusino: ['v.v.v', '.vvv.', 'vvVvv', '.vvv.', 'v.v.v'],
      zanzara: { f: [['..o...o..', '..oo.oo..', '.eeeeee..', 'eeeeeeeeE', '.e.e.e...', '.e.e.e...'], ['.........', '.eeeeee..', 'eeeeeeeeE', '.ooooo...', '.e.e.e...', '.e.e.e...']] },
      gocciolina: ['cc', 'cc']
    },
    raffiche: {
      contagio(S, dt, m) {
        // il contagio: il virus rimbalza e, a ogni parete che tocca, ne nasce un altro piu' piccolo, che parte verso il viso
        if (!m.n) m.n = 0;
        const nuovo = (x, y, a, piccolo) => {
          m.n++; const v = tra(S, 40, 54) * (piccolo ? 1 : 1.1);
          S.spara({ s: piccolo ? 'virusino' : 'virus', giro: 4, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: piccolo ? 2.3 : 3.2, rimb: piccolo ? 2 : 5, prima: 5,
            fa(o, dt, S) { if (piccolo || o.rimb >= o.prima) return; o.prima = o.rimb; if (m.n < tra(S, 11, 17)) nuovo(limita(o.x, 4, AW - 4), limita(o.y, 4, AH - 4), Math.atan2(S.py - o.y, S.px - o.x) + caso(S, -.6, .6), true); } });
        };
        if (ogni(m, dt, 't', .3, tra(S, 2.0, 1.3))) nuovo(caso(S, 10, AW - 10), -5, caso(S, .7, 2.4), false);
      },
      zanzare(S, dt, m) {
        // le zanzare ronzano sul posto, lampeggiano e poi scattano dritte dove stava il viso
        if (!ogni(m, dt, 't', .3, tra(S, 1.6, 1.05)) || (m.n = (m.n || 0) + 1) > 5) return;
        const da = segno(S);
        S.spara({ s: 'zanzara', giro: 12, x: da < 0 ? 6 : AW - 6, y: caso(S, 6, AH - 6), r: 2.8, resta: 1, attesa: .4, passo: 0, t1: caso(S, .5, .9), vita: tra(S, 4.5, 5.5),
          fa(o, dt, S) {
            o.t1 -= dt;
            if (!o.passo) {
              const punta = tra(S, .44, .34);
              if (!o.dove) { o.x = limita(o.x + (S.rnd() - .5) * 60 * dt, 4, AW - 4); o.y = limita(o.y + (S.rnd() - .5) * 60 * dt, 4, AH - 4); }
              if (!o.dove && o.t1 < punta) { const a = Math.atan2(S.py - o.y, S.px - o.x), L = Math.hypot(S.px - o.x, S.py - o.y) + 30; o.dove = [o.x + Math.cos(a) * L, o.y + Math.sin(a) * L]; o.lamp = 1; S.linea(o.x, o.y, o.dove[0], o.dove[1], Math.max(.05, o.t1), 0, { finta: 1 }); }
              if (o.t1 <= 0 && o.dove) { const v = tra(S, 105, 135), d = versoDi(o.x, o.y, o.dove[0], o.dove[1], v); o.vx = d.vx; o.vy = d.vy; o.passo = 1; o.lamp = 0; o.t1 = Math.min(.8, Math.hypot(o.dove[0] - o.x, o.dove[1] - o.y) / v); o.dove = null; }
            } else if (o.t1 <= 0 || o.x < 4 || o.x > AW - 4 || o.y < 4 || o.y > AH - 4) { o.vx = o.vy = 0; o.x = limita(o.x, 4, AW - 4); o.y = limita(o.y, 4, AH - 4); o.passo = 0; o.t1 = caso(S, .55, .95); }
          } });
      },
      aerosol(S, dt, m) {
        // lo starnuto: una nuvola di goccioline parte veloce dentro il cono segnato, rallenta e resta sospesa
        if (!ogni(m, dt, 't', .4, tra(S, 1.65, 1.05))) return;
        const da = segno(S), x0 = da < 0 ? -3 : AW + 3, y0 = caso(S, 10, AH - 10), verso = Math.atan2(S.py - y0, S.px - x0), n = Math.round(tra(S, 8, 12)), att = tra(S, .7, .5);
        for (const d of [-.36, .36]) S.linea(x0, y0, x0 + Math.cos(verso + d) * 75, y0 + Math.sin(verso + d) * 75, att, 0, { finta: 1 });
        S.dopo(att, () => {
          for (let i = 0; i < n; i++) {
            const a = verso + caso(S, -.34, .34), v = caso(S, 80, 170), freno = caso(S, 1.6, 2.4);
            S.spara({ s: 'gocciolina', x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.9, resta: 1, vita: caso(S, 2.0, 2.9), fa(o, dt) { const k = Math.exp(-freno * dt); o.vx *= k; o.vy = o.vy * k + 5 * dt; o.alfa = Math.min(1, o.vita * 2); } });
          }
        });
      }
    }
  };
  const LOCO = ['..........EE.', '....EEEE..EE.', '....EccE.rrrr', 'rrrrrrrrrrrrr', 'rrrrrrrrrrrrr', 'rrrrrrrrrrrrg', 'RRRRRRRRRRRRR', '.EE..EE..EE..', '.EE..EE..EE..'];
  NEMICI.pediatria = {
    fig: {
      palla: { gira: ['..rrrrr..', '.rorrrrr.', 'rorrrrrrr', 'ggggggggg', 'ggggggggg', 'ccccccccc', 'ccccccccC', '.cccccCC.', '..cCCCC..'], n: 4 },
      pallina: ['.ppp.', 'poppp', 'ppppp', 'ppppP', '.pPP.'],
      yoyo: ['..rrr..', '.rrrrr.', 'rrwwwrr', 'rrwRwrr', 'rrwwwrr', '.rrrrr.', '..rrr..'],
      loco: LOCO, locoS: (pal, una) => P.specchia(una(LOCO)),
      vagone: ['bbbbbbbbbbb', 'bwwbwwbwwbb', 'bwwbwwbwwbb', 'bbbbbbbbbbb', 'BBBBBBBBBBB', '.EE.....EE.', '.EE.....EE.'],
      fumo: { f: [['.eee.', 'eeeee', 'eeoee', 'eeeee', '.eee.'], ['..e..', '.eee.', 'eeeee', '.eee.', '..e..']] }
    },
    raffiche: {
      yoyo(S, dt, m) {
        // yo-yo appesi in alto: seguono il viso, tremano un istante e poi giu' di colpo; risalgono piano
        if (m.su) return; m.su = 1; m.giu = 0; const n = S.f > .75 ? 3 : 2;
        for (let i = 0; i < n; i++) S.spara({ s: 'yoyo', dis: 'filo', perno: 0, x: (i + 1) * AW / (n + 1), y: 5, r: 3.6, resta: 1, duro: 1, attesa: .5, passo: 0, t1: .8 + i * .7,
          fa(o, dt, S) {
            o.perno = Math.round(o.x);
            if (o.passo === 0) { const dove = limita(S.px + [0, 28, -28][i], 6, AW - 6), v = tra(S, 26, 38) * dt; o.x += limita(dove - o.x, -v, v); if ((o.t1 -= dt) <= 0 && !m.giu) { m.giu = 1; o.passo = 1; o.t1 = tra(S, .5, .36); S.linea(o.x, 9, o.x, AH, o.t1, 0, { finta: 1 }); } }
            else if (o.passo === 1) { o.lamp = 1; if ((o.t1 -= dt) <= 0) { o.passo = 2; o.lamp = 0; o.vy = tra(S, 150, 200); } }
            else if (o.passo === 2) { if (o.y >= AH - 5) { o.y = AH - 5; o.vy = -tra(S, 40, 56); o.passo = 3; m.giu = 0; } }
            else if (o.y <= 5) { o.y = 5; o.vy = 0; o.passo = 0; o.t1 = caso(S, .5, 1.1); }
          } });
      },
      palline(S, dt, m) {
        // palle e palline che attraversano il riquadro rimbalzando alte
        if (!ogni(m, dt, 't', .3, tra(S, .95, .55))) return;
        const da = segno(S), grande = S.rnd() < .4;
        S.spara({ s: grande ? 'palla' : 'pallina', giro: 6, x: da < 0 ? -6 : AW + 6, y: caso(S, 6, AH * .5), vx: -da * caso(S, 26, 46) * (1 + S.f * .3), vy: caso(S, -10, 30), ay: 170, r: grande ? 4.4 : 2.6, salti: 9, elast: grande ? .82 : .9, danno: grande ? 3 : 2 });
      },
      trenino(S, dt, m) {
        // il trenino passa a una certa altezza, e la locomotiva sbuffa
        if (!ogni(m, dt, 't', .3, tra(S, 2.4, 1.6))) return;
        const da = (m.k = (m.k || 0) + 1) % 2 ? -1 : 1, y = limita(S.rnd() < .5 ? S.py + caso(S, -6, 6) : caso(S, 10, AH - 8), 12, AH - 7), v = tra(S, 46, 64), n = S.f > .5 ? 4 : 3;
        S.avvisa(da < 0 ? 'sx' : 'dx', y, tra(S, .75, .52), () => {
          for (let i = 0; i < n; i++) S.spara({ forma: 'rett', s: i ? 'vagone' : da < 0 ? 'loco' : 'locoS', x: da < 0 ? -8 : AW + 8, y, w: 12, h: 8, vx: -da * v, attesa: i * 13.5 / v + .001, danno: 3, t1: .2,
            fa(o, dt, S) { if (i || (o.t1 -= dt) > 0 || o.x < 6 || o.x > AW - 6) return; o.t1 = tra(S, .5, .32); S.spara({ s: 'fumo', giro: 3, x: o.x, y: o.y - 6, vx: da * 8, vy: -tra(S, 24, 34), r: 2.4 }); } });
        });
      }
    }
  };
  NEMICI['anatomia-patologica'] = {
    fig: {
      bisturi: { gira: ['.......eee.', 'TTTTTTeeeeo', 'TTTTTTeeee.'], n: 8 },
      fetta: ['pppp', 'pMpp', 'pppp', 'ppMp', 'pppp', 'pMpp', 'pppp', 'ppMp', 'pppp', 'pMpp', 'pppp', 'ppMp', 'pppp']
    },
    raffiche: {
      bisturi(S, dt, m) {
        // il taglio: una linea attraverso il viso, poi la lama la percorre; e il taglio resta aperto un momento
        if (!ogni(m, dt, 't', .4, tra(S, 1.15, .7))) return;
        const a = caso(S, -.6, .6) + (S.rnd() < .5 ? 0 : Math.PI), cx = S.px + caso(S, -5, 5), cy = S.py + caso(S, -5, 5), p0 = daFuori(cx, cy, a), p1 = daFuori(cx, cy, a + Math.PI), att = tra(S, .7, .52), v = tra(S, 170, 220), L = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        S.linea(p0.x, p0.y, p1.x, p1.y, att, 0, { finta: 1 });
        S.spara({ s: 'bisturi', dir: 1, x: p0.x, y: p0.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 3, attesa: att, via(o, S) { S.linea(p0.x, p0.y, p1.x, p1.y, L / v * .6, .32, { col: 'laser', sp: .9 }); } });
      },
      margini(S, dt, m) {
        // i margini di resezione: quando il riquadro verde smette di lampeggiare, tutto quel che sta fuori viene tagliato
        if (!ogni(m, dt, 't', .4, tra(S, 2.5, 1.8))) return;
        const w = tra(S, 46, 34), h = tra(S, 30, 24), x = limita(S.px + segno(S) * caso(S, 18, 40), w / 2 + 2, AW - w / 2 - 2), y = limita(S.py + segno(S) * caso(S, 6, 18), h / 2 + 2, AH - h / 2 - 2), scivola = segno(S) * tra(S, 0, 16);
        S.spara({ forma: 'margine', x, y, w, h, attesa: tra(S, 1.15, .85), vita: tra(S, .7, .9), resta: 1, duro: 1, fa(o, dt) { o.x = limita(o.x + scivola * dt, w / 2 + 1, AW - w / 2 - 1); } });
      },
      sezioni(S, dt, m) {
        // sezioni seriali: tre corsie di fettine, ognuna nel suo verso; si passa tra una fetta e l'altra
        if (!m.cors) { const gira = segno(S); m.cors = [0, 1, 2].map(i => ({ y: 11 + i * 20, verso: (i % 2 ? -1 : 1) * gira, t: i * .35, v: i === 1 ? 1.25 : 1 })); }
        m.cors.forEach(c => {
          if ((c.t -= dt) > 0) return; const v = tra(S, 28, 40) * c.v; c.t = tra(S, 36, 29) / v * (S.rnd() < .25 ? 1.6 : 1);
          S.spara({ forma: 'rett', s: 'fetta', x: c.verso > 0 ? -4 : AW + 4, y: c.y, w: 4, h: 13, vx: c.verso * v });
        });
      }
    }
  };

  /* ---------- anno 6 ---------- */
  const CICOGNA = [['...kww.........', '...wwww....ww..', '....wwww..wwkw.', '.....wwwwwwwwaa', '......wwwwww...', '.......wwww....', '........a.a....'], ['...............', '...........ww..', '..........wwkw.', '.....wwwwwwwwaa', '...wwwwwwwww...', '..kwww.wwww....', '........a.a....']];
  NEMICI['ginecologia-e-ostetricia'] = {
    fig: {
      sonda: ['.eeeee.', 'eeeeeee', '.eEEEe.', '..ccc..'], eco: ['.c.', 'coc', '.c.'],
      cicogna: { f: CICOGNA }, cicognaS: (pal, una) => CICOGNA.map(f => P.specchia(una(f))),
      fagotto: { f: ['p', 'b'].map(l => tinge(['...w...', '..w.w..', '.w...w.', '.#####.', '#######', '##o####', '#######', '.#####.', '..###..'], '#', l)) }
    },
    raffiche: {
      la_corsa(S, dt, m) {
        // la corsa: nuotano tutti da un lato all'altro e, finche' ce l'hanno davanti, deviano un poco verso il viso
        if (!m.v) m.v = segno(S);
        if (!ogni(m, dt, 't', .3, tra(S, .45, .25))) return;
        const f0 = S.rnd() * TAU;
        S.spara({ forma: 'sperma', x: m.v > 0 ? -5 : AW + 5, y: caso(S, 4, AH - 4), vx: m.v * tra(S, 44, 62) * caso(S, .85, 1.15), r: 2.3,
          fa(o, dt, S) { if ((S.px - o.x) * m.v > 6) o.vy += limita(S.py - o.y, -1, 1) * tra(S, 30, 50) * dt; o.vy *= 1 - 1.2 * dt; o.y += Math.sin(f0 + o.viva * 7) * 10 * dt; } });
      },
      ecografia(S, dt, m) {
        // la sonda dall'alto: il fascio spazza a ventaglio, avanti e indietro; fa male solo quando e' acceso (prima lampeggia)
        if (!m.o) { const dx = S.px > AW / 2; m.a = Math.PI / 2 + (dx ? 1.2 : -1.2); m.v = dx ? -1 : 1; m.t = 0; m.o = S.linea(AW / 2, -3, AW / 2, AH, 0, 99, { col: 'eco', sp: 1.4, spento: 1, tenue: 1 }); S.spara({ s: 'sonda', innocuo: 1, resta: 1, x: AW / 2, y: 2 }); }
        const spento = tra(S, .62, .42), avviso = .3, acceso = tra(S, .34, .46), o = m.o; m.t = (m.t + dt) % (spento + avviso + acceso);
        m.a += m.v * tra(S, .7, 1.0) * dt; if (m.a > Math.PI / 2 + 1.35) m.v = -1; else if (m.a < Math.PI / 2 - 1.35) m.v = 1;
        o.x2 = AW / 2 + Math.cos(m.a) * 130; o.y2 = -3 + Math.sin(m.a) * 130; o.tenue = m.t < spento; o.avviso = !o.tenue && m.t < spento + avviso; o.spento = m.t < spento + avviso;
        // e gli echi: archi di puntini che partono dalla sonda
        if (ogni(m, dt, 'eco', 1.0, tra(S, 1.6, 1.0))) { const verso = Math.atan2(S.py + 3, S.px - AW / 2) + caso(S, -.5, .5), ve = tra(S, 36, 48); for (let i = -2; i <= 2; i++) S.spara({ s: 'eco', x: AW / 2, y: 0, vx: Math.cos(verso + i * .2) * ve, vy: Math.sin(verso + i * .2) * ve, r: 1.9 }); }
      },
      la_cicogna(S, dt, m) {
        // la cicogna passa in alto, avanti e indietro, e lascia cadere i fagotti: scendono piano, dondolando;
        // e ogni tanto un'altra cicogna scende in picchiata: entra da un lato, passa dove sei adesso e risale dall'altro
        if (m.x == null) { m.x = -12; m.v = 1; S.spara({ s: 'cicogna', giro: 5, innocuo: 1, resta: 1, y: 6, fa(o) { o.x = m.x; o.s = m.v > 0 ? 'cicogna' : 'cicognaS'; } }); }
        m.x += m.v * tra(S, 40, 56) * dt; if (m.x > AW + 12) m.v = -1; else if (m.x < -12) m.v = 1;
        if (ogni(m, dt, 'giu', 2.2, tra(S, 3.6, 2.4))) {
          const da = segno(S), x0 = da < 0 ? -12 : AW + 12, x2 = AW - x0, tx = S.px, ty = S.py, cx = 2 * tx - (x0 + x2) / 2, cy = 2 * ty - 6, T = tra(S, 1.6, 1.2);
          S.avvisa(da < 0 ? 'sx' : 'dx', ty, tra(S, .75, .55), () => S.spara({ s: da < 0 ? 'cicogna' : 'cicognaS', giro: 5, x: x0, y: 6, r: 3.6, resta: 1, u: 0,
            fa(o, dt) { o.u += dt / T; const u = Math.min(1, o.u), a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; o.x = a * x0 + b * cx + c * x2; o.y = a * 6 + b * cy + c * 6; return o.u >= 1; } }));
        }
        if (!ogni(m, dt, 't', .5, tra(S, .52, .3)) || m.x < 6 || m.x > AW - 6) return;
        const x0 = m.x, amp = caso(S, 9, 17), w = caso(S, 2.2, 3.2), f0 = S.rnd() * TAU;
        S.spara({ s: 'fagotto', q: Math.floor(S.rnd() * 2), x: x0, y: 11, vy: tra(S, 19, 28), r: 3, fa(o) { o.x = x0 + (Math.sin(f0 + o.viva * w) - Math.sin(f0)) * amp; } });
      }
    }
  };
  NEMICI['medicina-pubblica'] = {
    fig: {
      timbro: ['...ttt...', '...ttt...', '...ttt...', '..ttttt..', '.TTTTTTT.', '.TTTTTTT.', 'bbbbbbbbb', 'bbbbbbbbb'],
      sigillo: ['.rrr.', 'rRrRr', 'rrRrr', 'rRrRr', '.rrr.']
    },
    raffiche: {
      timbri(S, dt, m) {
        // timbri: l'ombra dice dove, poi il colpo; e il ritmo accelera
        m.n = m.n || 0; if (!ogni(m, dt, 't', .4, Math.max(tra(S, .5, .32), tra(S, 1.0, .7) - m.n * .06))) return;
        m.n++; S.zona(limita(S.px + caso(S, -7, 7), 8, AW - 8), limita(S.py + caso(S, -5, 5), 8, AH - 8), tra(S, 9, 11.5), tra(S, .62, .45), .42, { col: 'timbro' });
      },
      la_gaussiana(S, dt, m) {
        // la curva a campana: sale dal pavimento (o scende dal soffitto) attorno al viso; ci si salva nelle code
        if (!ogni(m, dt, 't', .4, tra(S, 1.85, 1.2))) return;
        S.spara({ forma: 'barre', col: 'dato', x: limita(S.px + caso(S, -10, 10), 26, AW - 26), y: AH / 2, H: 0, Hmax: tra(S, 46, 54), su: (m.k = (m.k || 0) + 1) % 2 === 0, attesa: tra(S, .85, .6), vita: 1.0, resta: 1, duro: 1,
          fa(o) { o.H = o.Hmax * Math.min(1, o.viva / .22, (1 - o.viva) / .22); } });
      },
      il_protocollo(S, dt, m) {
        // il nastro rosso della burocrazia: avanza, svolta ad angolo retto (spesso verso il viso) e si lascia dietro il nastro
        if (!m.teste) m.teste = [];
        const durata = tra(S, 2.3, 3.1), v = tra(S, 34, 48), tratto = h => S.linea(h.x, h.y, h.x, h.y, 0, 99, { col: 'nastro', sp: 1.1, calmo: 1 });
        if (ogni(m, dt, 'nuova', .3, tra(S, 3.0, 2.0)) && m.teste.filter(h => !h.morta).length < (S.f > .5 ? 3 : 2)) {
          const da = segno(S), h = S.rnd() < .6 ? { x: da < 0 ? 5 : AW - 5, y: caso(S, 8, AH - 8), dx: -da, dy: 0 } : { x: caso(S, 10, AW - 10), y: da < 0 ? 5 : AH - 5, dx: 0, dy: -da };
          h.t = caso(S, .5, 1.0); h.vita = tra(S, 4.5, 6); h.aspetta = .5; h.capo = S.spara({ s: 'sigillo', x: h.x, y: h.y, r: 2.4, resta: 1, duro: 1, attesa: .5 }); h.tratto = tratto(h); m.teste.push(h);
        }
        m.teste.forEach(h => {
          if (h.morta) return; if (h.aspetta > 0) { h.aspetta -= dt; return; }
          h.t -= dt; h.vita -= dt; let nx = h.x + h.dx * v * dt, ny = h.y + h.dy * v * dt;
          if (h.t <= 0 || nx < 4 || nx > AW - 4 || ny < 4 || ny > AH - 4) {
            h.tratto.vita = durata;
            const scelte = h.dx ? [[0, 1], [0, -1]] : [[1, 0], [-1, 0]]; let sc = S.rnd() < .65 ? ((h.dx ? S.py > h.y : S.px > h.x) ? scelte[0] : scelte[1]) : scelte[S.rnd() < .5 ? 0 : 1];
            const ax = h.x + sc[0] * 10, ay = h.y + sc[1] * 10; if (ax < 4 || ax > AW - 4 || ay < 4 || ay > AH - 4) sc = [-sc[0], -sc[1]];
            h.dx = sc[0]; h.dy = sc[1]; h.t = caso(S, .4, .95); h.tratto = tratto(h); nx = h.x; ny = h.y;
          }
          h.x = nx; h.y = ny; h.tratto.x2 = nx; h.tratto.y2 = ny; h.capo.x = nx; h.capo.y = ny;
          if (h.vita <= 0) { h.morta = 1; h.tratto.vita = durata; h.capo.vita = .05; }
        });
      }
    }
  };

  /* ---------- le figure di un professore, pronte per il disegno (si fanno una volta sola) ---------- */
  const RISORSE = {};
  function risorse(prof) {
    if (RISORSE[prof.slug]) return RISORSE[prof.slug];
    const col = prof.colore, rgb = P.rgb(col), scuro = '#' + rgb.map(v => ('0' + Math.round(v * .42).toString(16)).slice(-2)).join(''), pal = Object.assign({ '#': col, s: scuro }, PAL), FIG = {};
    const una = righe => P.contorna(P.figura(righe, pal), C.NERO), N = NEMICI[prof.slug];
    Object.keys(N.fig).forEach(k => {
      const d = N.fig[k];
      FIG[k] = typeof d === 'function' ? d(pal, una) : Array.isArray(d) ? una(d) : d.gira ? Array.from({ length: d.n || 8 }, (_, i) => ruota(una(d.gira), i * 360 / (d.n || 8))) : d.f.map(una);
    });
    return (RISORSE[prof.slug] = { col, scuro, FIG, AVVISO, ALONE: P.alone(10, rgb, .3), ALONE2: P.alone(6, rgb, .24), dischi: {} });
  }
  // le tre raffiche di ognuno, nell'ordine in cui sono scritte
  PROFESSORI.forEach(p => { p.raffiche = Object.keys(NEMICI[p.slug].raffiche); });

  /* ================= altre tre raffiche per ogni professore (7 dicembre) =================
     Adesso ogni professore ne ha sei. All'esame: la prima apre, la quarta, la quinta e la sesta vengono alla seconda, terza e quarta domanda,
     la seconda e la terza arrivano insieme all'ultima (raffica() in 40-gioco.js); «prendi tempo» porta la seconda o la terza da sola.
     Ognuna mette in scena una cosa precisa della materia, con i suoi nemici. Qui (37a-37d) le nuove e le loro figure; sotto, gli attrezzi in comune. */
  const nuove = (slug, fig, raffiche) => { Object.assign(NEMICI[slug].fig, fig); Object.assign(NEMICI[slug].raffiche, raffiche); };
  Object.assign(NOMI_RAFFICHE, {
    difetto_di_schottky: 'Difetto di Schottky', pompa_sodio_potassio: 'Pompa sodio-potassio', ciclo_di_krebs: 'Ciclo di Krebs', circolo_di_willis: 'Circolo di Willis',
    quadrato_di_punnett: 'Quadrato di Punnett', pcr: 'PCR', starling: 'Forze di Starling', fascio_di_his: 'Fascio di His', renina_angiotensina: 'Renina-angiotensina',
    laplace: 'Legge di Laplace', pneumotorace: 'Pneumotorace iperteso', helicobacter: 'Helicobacter pylori', koebner: 'Fenomeno di Koebner', raynaud: 'Fenomeno di Raynaud',
    riflesso_di_moro: 'Riflesso di Moro', barrett: 'Esofago di Barrett', piramide_dell_eta: "Piramide dell'età", immunita_di_gregge: 'Immunità di gregge'
  });
  // un punto a caso ad almeno d pixel dal viso (mx, my: quanto stare lontani dai bordi)
  const lontano = (S, d, mx, my) => {
    mx = mx || 10; my = my || 8;
    for (let k = 0; k < 14; k++) { const x = caso(S, mx, AW - mx), y = caso(S, my, AH - my); if (Math.hypot(x - S.px, y - S.py) > d) return [x, y]; }
    return [S.px < AW / 2 ? AW - mx - 4 : mx + 4, S.py < AH / 2 ? AH - my - 2 : my + 2];
  };
  // una strada a spezzata: il colpo la percorre a velocita' v; finita la strada chiama arriva(), poi sparisce (ferma) o tira dritto
  function percorre(S, pts, v, opz) {
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const tot = L[L.length - 1], punto = s => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const u = limita((s - L[i - 1]) / ((L[i] - L[i - 1]) || 1), 0, 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u, Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])]; };
    return S.spara(Object.assign({ x: pts[0][0], y: pts[0][1], strada: 0,
      fa(o, dt, S) {
        o.strada += v * dt;
        if (o.strada >= tot) { const p = punto(tot); o.x = p[0]; o.y = p[1]; if (o.arriva) o.arriva(o, S); if (o.ferma) return true; o.vx = Math.cos(p[2]) * v; o.vy = Math.sin(p[2]) * v; o.fa = null; return; }
        const p = punto(o.strada); o.x = p[0]; o.y = p[1]; o.vx = 0; o.vy = 0;
      } }, opz));
  }
  const vivo = (S, o) => S.colpi.indexOf(o) >= 0;
  // porta il colpo in (x, y) in questo passo dandogli la velocita' giusta, cosi' la sua rotta si vede (e si prevede); in attesa, o per un salto lungo, lo sposta e basta
  const porta = (o, x, y, dt) => { if (o.attesa > 0 || !(dt > 0) || Math.abs(x - o.x) > 30 || Math.abs(y - o.y) > 30) { o.x = x; o.y = y; o.vx = 0; o.vy = 0; } else { o.vx = (x - o.x) / dt; o.vy = (y - o.y) / dt; } };

  /* ---------- Fisica ---------- */
  nuove('fisica', {
    cassa: ['ttttttt', 'tWtttWt', 'ttWtWtT', 'tttWttT', 'ttWtWtT', 'TTTTTTT'],
    sughero: ['.www.', 'wwWww', 'wWwWw', '.WWW.'],
    ferro: ['.eee.', 'eoeeE', 'eeeeE', 'eeeEE', '.EEE.'],
    pesce: ['..bb...', '.bbbb.b', 'bobbbbb', '.bbbb.b', '..bb...']
  }, {
    piano_inclinato(S, dt, m) {
      // il piano inclinato passa dal viso: le casse partono dall'alto, scivolano sempre piu' svelte (a = g sen θ) e in fondo volano via a parabola
      if (!ogni(m, dt, 'p', .2, tra(S, 2.8, 2.2))) return;
      const due = S.f > .45, d0 = segno(S);
      for (let pi = 0; pi < (due ? 2 : 1); pi++) {
      const d = pi ? -d0 : d0, th = caso(S, .38, .6), ux = Math.cos(th) * d, uy = Math.sin(th), cx = limita(S.px + caso(S, -8, 8), 20, AW - 20), cy = S.py;
      const capo = k => { let x = cx, y = cy; for (let i = 0; i < 90; i++) { const nx = x + ux * 2 * k, ny = y + uy * 2 * k; if (nx < 2 || nx > AW - 2 || ny < 3 || ny > AH - 3) break; x = nx; y = ny; } return [x, y]; };
      const a = capo(-1), b = capo(1), L = Math.hypot(b[0] - a[0], b[1] - a[1]), att = tra(S, .75, .55), vive = tra(S, 2.3, 2.0);
      S.linea(a[0], a[1], b[0], b[1], att, 0, {});
      S.linea(a[0], a[1], b[0], b[1], att, vive, { tenue: 1, innocuo: 1 });
      const n = S.f > .5 ? 5 : 4, passo = tra(S, .45, .34), g = tra(S, 165, 200) * Math.sin(th), nx = d > 0 ? uy : -uy, ny = d > 0 ? -ux : ux;
      for (let i = 0; i < n; i++) S.spara({ s: 'cassa', x: a[0] + nx * 3.5, y: a[1] + ny * 3.5, r: 3.2, attesa: att + i * passo, corsa: 0, v0: 8,
        fa(o, dt) {
          if (o.libera) return;
          o.v0 += g * dt; o.corsa += o.v0 * dt;
          if (o.corsa >= L) { o.libera = 1; o.vx = ux * o.v0; o.vy = uy * o.v0; o.ay = 120; return; }
          o.x = a[0] + ux * o.corsa + nx * 3.5; o.y = a[1] + uy * o.corsa + ny * 3.5; o.vx = 0; o.vy = 0;
        } });
      }
    },
    archimede(S, dt, m) {
      // il principio di Archimede: sotto la linea c'e' l'acqua. Il sughero torna a galla e ci dondola, il ferro va a fondo,
      // il pesce (che pesa quanto l'acqua che sposta) si ferma alla sua quota e nuota di lato verso il viso
      const pelo = m.pelo || (m.pelo = Math.round(AH * .42));
      if (!m.su) { m.su = 1; S.linea(0, pelo, AW, pelo, 0, 99, { tenue: 1, innocuo: 1 }); }
      if (!ogni(m, dt, 't', .3, tra(S, .6, .4))) return;
      const k = S.rnd(), x = S.rnd() < .5 ? limita(S.px + caso(S, -10, 10), 6, AW - 6) : caso(S, 6, AW - 6);
      if (k < .36) S.spara({ s: 'sughero', x, y: -5, vy: 30, r: 3,
        fa(o, dt) { const sotto = o.y > pelo; o.vy += (60 - (sotto ? 60 + (o.y - pelo) * 45 + o.vy * 3 : 0)) * dt; if (sotto && !o.galla) { o.galla = 1; o.vx = caso(S, -14, 14); o.vita = caso(S, 1.6, 2.3); } } });
      else if (k < .7) S.spara({ s: 'ferro', x, y: -5, vy: 34, r: 3.2, danno: 3,
        fa(o, dt) { o.vy += (o.y > pelo ? 34 - o.vy * 1.1 : 70) * dt; if (o.y > AH - 4) { o.y = AH - 4; o.vy = 0; if (!o.vita) o.vita = .5; } } });
      else S.spara({ s: 'pesce', x, y: -5, vy: 36, r: 2.8, quota: caso(S, pelo + 8, AH - 8),
        fa(o, dt) { if (o.nuota) return; if (o.y > pelo) { o.vy -= o.vy * 3.2 * dt; if (o.y > o.quota || o.vy < 7) { o.nuota = 1; o.vy = 0; o.vx = (S.px > o.x ? 1 : -1) * tra(S, 28, 38); } } else o.vy += 60 * dt; } });
    },
    rifrazione(S, dt, m) {
      // la legge di Snell: sotto la linea c'e' il vetro (n = 1,5). I raggi ci entrano piegando verso la normale e rallentano;
      // quelli che risalgono troppo inclinati non escono: riflessione totale (oltre i 42 gradi). La crocetta dice dove piegano
      const yi = m.yi || (m.yi = Math.round(AH / 2 + caso(S, -5, 5)));
      if (!m.su) { m.su = 1; S.linea(0, yi, AW, yi, 0, 99, { tenue: 1, innocuo: 1 }); }
      if (!ogni(m, dt, 't', .35, tra(S, .62, .4))) return;
      const n2 = 1.5, v1 = tra(S, 70, 92), att = tra(S, .55, .42);
      const raggio = (x0, y0, vx, vy, xc) => {
        S.linea(x0, y0, xc, yi, att, 0, {});
        S.spara({ forma: 'freccia', x: x0, y: y0, vx, vy, r: 2.4, attesa: att, dentro: y0 > yi, segna: [xc, yi],
          fa(o) {
            const d = o.y > yi; if (d === o.dentro) return; o.segna = null;
            const v = Math.hypot(o.vx, o.vy), s = o.vx / v, na = o.dentro ? n2 : 1, nb = d ? n2 : 1, sb = s * na / nb;
            if (Math.abs(sb) > 1) { o.vy = -o.vy; o.y = yi + (o.dentro ? 1 : -1); S.sprizza(o.x, yi, 3, null, 30); return; }
            const vb = v * na / nb; o.vx = sb * vb; o.vy = Math.sign(o.vy) * Math.sqrt(1 - sb * sb) * vb; o.dentro = d;
          } });
      };
      if (S.f > .4 && S.rnd() < .35) {
        // dal fondo, dentro il vetro: meta' passano, meta' tornano indietro (riflessione totale)
        const tot = S.rnd() < .5, th = (tot ? caso(S, .88, 1.08) : caso(S, .15, .5)) * segno(S), v = v1 / n2, xc = limita(S.px + caso(S, -6, 6), 8, AW - 8), x0 = xc - (AH + 4 - yi) * Math.tan(th);
        if (x0 > -10 && x0 < AW + 10) { raggio(x0, AH + 4, Math.sin(th) * v, -Math.cos(th) * v, xc); return; }
      }
      for (let k = 0; k < 6; k++) {
        const th1 = caso(S, -.85, .85);
        let xc;
        if (S.py > yi) { const th2 = Math.asin(Math.sin(th1) / n2); xc = S.px - (S.py - yi) * Math.tan(th2); } else xc = S.px + (yi - S.py) * Math.tan(th1);
        const x0 = xc - (yi + 4) * Math.tan(th1);
        if (x0 > -10 && x0 < AW + 10 && xc > 0 && xc < AW) { raggio(x0, -4, Math.sin(th1) * v1, Math.cos(th1) * v1, xc); return; }
      }
    }
  });

  /* ---------- Chimica ---------- */
  nuove('chimica', {
    nucleo: ['.rbr.', 'brrbr', 'rbbrb', '.brb.'],
    elettrone: ['.c.', 'coc', '.c.'],
    fotone: ['..g..', '.ggg.', 'ggogg', '.ggg.', '..g..'],
    na: ['.mm.', 'momm', 'mmmM', '.MM.'],
    cl: ['.vvv.', 'vovvv', 'vvvvV', 'vvvVV', '.VVV.'],
    macchiaA: { f: [['.p.', 'ppp', '.P.'], ['.ppp.', 'popPp', 'pPpPp', 'ppPPp', '.PPP.']] },
    macchiaB: { f: [['.v.', 'vvv', '.V.'], ['.vvv.', 'vovVv', 'vVvVv', 'vvVVv', '.VVV.']] },
    macchiaC: { f: [['.a.', 'aaa', '.A.'], ['.aaa.', 'aoaAa', 'aAaAa', 'aaAAa', '.AAA.']] },
    stilla: ['.c.', 'ccc', '.C.']
  }, {
    orbitali(S, dt, m) {
      // l'atomo: gli elettroni corrono sugli orbitali — 1s, un cerchio stretto attorno al nucleo; 2p, due «otto», lungo x e lungo y.
      // Ogni tanto uno salta giu' di livello: lampeggia e il salto libera un fotone verso il viso
      if (!m.su) {
        m.su = 1; const cx = AW / 2, cy = AH / 2;
        S.spara({ s: 'nucleo', x: cx, y: cy, r: 3.2, resta: 1, attesa: .7 });
        const el = (tipo, fase, v) => S.spara({ s: 'elettrone', r: 2.1, resta: 1, attesa: .7, sempre: 1, tipo, fase, v, x: cx, y: cy,
          fa(o, dt) {
            o.fase += o.v * dt; const t = o.fase, k = 1 / (1 + Math.sin(t) * Math.sin(t));
            if (o.tipo === 's') porta(o, cx + Math.cos(t) * 9, cy + Math.sin(t) * 9, dt);
            else if (o.tipo === 'px') porta(o, cx + 46 * Math.cos(t) * k, cy + 46 * Math.sin(t) * Math.cos(t) * k, dt);
            else porta(o, cx + 30 * Math.sin(t) * Math.cos(t) * k, cy + 27 * Math.cos(t) * k, dt);
          } });
        const w = tra(S, 1.45, 2.05);
        el('s', 0, 3.2); el('s', Math.PI, 3.2);
        m.el = [el('px', 0, w), el('px', Math.PI, w), el('py', Math.PI / 2, w * .9)];
        if (S.f > .45) m.el.push(el('py', Math.PI * 1.5, w * .9));
      }
      if (!ogni(m, dt, 'f', 1.0, tra(S, 1.2, .78))) return;
      const e = m.el[Math.floor(S.rnd() * m.el.length)]; if (!e || !vivo(S, e)) return;
      e.lamp = 1;
      S.dopo(.35, () => { e.lamp = 0; const d = mira(S, e.x, e.y, tra(S, 62, 80)); S.sprizza(e.x, e.y, 5, '#FFD23F', 40); S.spara({ s: 'fotone', x: e.x, y: e.y, vx: d.vx, vy: d.vy, r: 2 }); });
    },
    difetto_di_schottky(S, dt, m) {
      // il reticolo del cloruro di sodio arriva di lato, fila dopo fila, Na+ e Cl- alternati; in ogni fila manca una coppia di ioni
      // (il difetto di Schottky): si passa solo da li', e da una fila all'altra la lacuna scivola di un posto
      if (m.da == null) { m.da = segno(S); m.buco = limita(Math.round((S.py - 8) / 8), 0, 6); m.file = 0; }
      const v = tra(S, 26, 33), passo = tra(S, 17, 15);
      if (!ogni(m, dt, 't', .4, passo / v)) return;
      if (m.file >= 8) { m.file = -2; m.da = -m.da; }
      if (m.file++ < 0) return;
      if (m.file > 1) m.buco = limita(m.buco + (S.rnd() < .3 ? 0 : segno(S)), 0, 6);
      for (let k = 0; k < 8; k++) {
        if (k === m.buco || k === m.buco + 1) continue;
        const na = (k + m.file) % 2 === 0;
        S.spara({ s: na ? 'na' : 'cl', x: m.da < 0 ? -5 : AW + 5, y: 4 + k * 8, vx: -m.da * v, r: na ? 2.1 : 2.6, attesa: m.file === 1 ? .5 : 0 });
      }
    },
    cromatografia(S, dt, m) {
      // cromatografia su strato sottile: dalla linea di semina (in basso) le macchie salgono col solvente, ognuna fino al suo Rf,
      // allargandosi; arrivato il fronte in cima si rivela la lastra e le macchie scoppiano. La lastra dopo ha le corsie sfalsate
      if (!ogni(m, dt, 't', .1, tra(S, 3.3, 2.8))) return;
      const T = tra(S, 2.6, 2.2), base = AH - 5, cima = 4, sfasa = (m.n = (m.n || 0) + 1) % 2 ? 0 : 11, COL = ['macchiaA', 'macchiaB', 'macchiaC'];
      const fronte = S.linea(0, base, AW, base, 0, T, { tenue: 1, innocuo: 1 }); fronte.fa = o => { o.y1 = o.y2 = base - (base - cima) * Math.min(1, o.viva / T); };
      for (let x = 12 + sfasa; x < AW - 4; x += 22) {
        const r1 = caso(S, .22, .5), r2 = Math.min(.95, r1 + caso(S, .25, .42));
        [r1, r2].forEach(rf => S.spara({ s: COL[Math.floor(S.rnd() * 3)], q: 0, x, y: base, r: 2, attesa: .45, resta: 1, vita: T + .1,
          fa(o) { const u = Math.min(1, o.viva / T); o.y = base - (base - cima) * rf * u; o.r = 2 + 1.4 * u; o.q = u > .5 ? 1 : 0; o.vx = 0; o.vy = 0; },
          fine(o, S) { anello(S, o.x, o.y, 4, tra(S, 30, 40), S.rnd() * TAU, { s: 'stilla', r: 1.8 }); } }));
      }
    }
  });

  /* ---------- Biologia ---------- */
  nuove('biologia', {
    pompa: ['.#####.', '##ooo##', '#o###o#', '##ooo##', '.#####.'],
    sodio: ['.gg.', 'gogg', 'gggG', '.GG.'],
    potassio: ['.mm.', 'momm', 'mmmM', '.MM.'],
    fosfolipide: ['.p.', 'ppp', '.P.'],
    intermedio: ['.aaa.', 'aoaaa', 'aaaaA', '.AAA.'],
    intermedio2: ['.yyy.', 'yoyyy', 'yyyyY', '.YYY.'],
    co2: ['.eee.', 'eoeee', 'eeeeE', 'eeeEE', '.EEE.'],
    nadh: ['.cc.', 'cocc', 'cccC', '.CC.'],
    fadh: ['.gg.', 'gogg', 'gggG', '.GG.'],
    gtp: ['.p.', 'pop', '.p.']
  }, {
    pompa_sodio_potassio(S, dt, m) {
      // la pompa sodio-potassio sulla membrana: a ogni ATP butta fuori tre Na+ (verso l'alto) e porta dentro due K+ (verso il basso);
      // scorre lungo la membrana dietro al viso. Piu' avanti le pompe sono due
      const ym = Math.round(AH / 2) - 2;
      if (!m.su) {
        m.su = 1; S.linea(0, ym - 2, AW, ym - 2, 0, 99, { tenue: 1, innocuo: 1 }); S.linea(0, ym + 2, AW, ym + 2, 0, 99, { tenue: 1, innocuo: 1 });
        m.pompe = (S.f > .65 ? [AW * .25, AW * .75] : [S.px < AW / 2 ? AW * .8 : AW * .2]).map(x => S.spara({ s: 'pompa', x, y: ym, r: 3, resta: 1, attesa: .6, innocuo: 1 }));
      }
      m.pompe.forEach(p => { p.x += limita(S.px - p.x, -1, 1) * tra(S, 7, 10) * dt; });
      if (!ogni(m, dt, 't', .7, tra(S, 1.35, 1.0))) return;
      const v = tra(S, 40, 52);
      m.pompe.forEach((p, j) => S.dopo(j * .3, () => {
        S.sprizza(p.x, p.y, 5, '#FFD23F', 30);
        [-.42, 0, .42].forEach(a => S.spara({ s: 'sodio', x: p.x, y: p.y - 3, vx: Math.sin(a) * v, vy: -Math.cos(a) * v, r: 2.2 }));
        S.dopo(.28, () => [-.22, .22].forEach(a => S.spara({ s: 'potassio', x: p.x, y: p.y + 3, vx: Math.sin(a) * v, vy: Math.cos(a) * v, r: 2.4 })));
      }));
    },
    endocitosi(S, dt, m) {
      // endocitosi: la membrana si ripiega attorno al viso e chiude la vescicola dal collo, dai bordi verso il centro;
      // si scappa dal collo finche' e' aperto. Poi la vescicola si stacca e scivola verso il centro della cellula
      if (!ogni(m, dt, 't', .3, tra(S, 3.0, 2.5))) return;
      const R = 15, n = 24, cx = limita(S.px, R + 3, AW - R - 3), cy = limita(S.py, R + 2, AH - R - 2), collo = S.rnd() * TAU, largo = tra(S, 1.5, 1.2), chiude = tra(S, 1.7, 1.3), att = .55;
      const vx = AW / 2 - cx, vy = AH / 2 - cy, L = Math.hypot(vx, vy), dir = L > 8 ? [vx / L, vy / L] : [-Math.cos(collo), -Math.sin(collo)];
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n; let d = Math.abs(((a - collo) % TAU + TAU) % TAU); d = Math.min(d, TAU - d);
        const quando = d < largo / 2 ? att + chiude * (1 - d / (largo / 2)) : att;
        S.spara({ s: 'fosfolipide', x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, r: 1.8, attesa: quando, resta: 1, duro: 1, vita: att + chiude + 1.5 - quando, a,
          fa(o, dt) { const mv = Math.max(0, o.eta - att - chiude), rr = R * (1 - .3 * Math.min(1, mv / 1.5)); porta(o, cx + dir[0] * mv * 22 + Math.cos(o.a) * rr, cy + dir[1] * mv * 22 + Math.sin(o.a) * rr, dt); } });
      }
    },
    ciclo_di_krebs(S, dt, m) {
      // il ciclo di Krebs: otto intermedi girano in tondo; a ogni ottavo di giro c'e' un passo, e dal lato del viso escono i prodotti:
      // due CO2 (le decarbossilazioni: grosse e lente), tre NADH, un FADH2 e un GTP (piccolo e svelto)
      if (!m.su) {
        m.su = 1; m.a = 0; m.passo = 0; m.giro = 0; m.cx = AW / 2; m.cy = AH / 2; m.t = 0;
        for (let k = 0; k < 8; k++) S.spara({ s: k % 2 ? 'intermedio' : 'intermedio2', r: 2.4, resta: 1, attesa: .7, sempre: 1, k, x: m.cx, y: m.cy,
          fa(o, dt) { const a = m.a + o.k * TAU / 8; porta(o, m.cx + Math.cos(a) * 15, m.cy + Math.sin(a) * 13, dt); } });
      }
      m.t += dt; m.cx = AW / 2 + Math.sin(m.t * .55) * 30;
      const w = tra(S, 1.15, 1.55); m.a += w * dt; m.giro += w * dt;
      if (m.giro < TAU / 8) return; m.giro -= TAU / 8;
      const usc = [null, null, ['co2', 'nadh'], ['co2', 'nadh'], ['gtp'], ['fadh'], null, ['nadh']][m.passo++ % 8]; if (!usc || m.t < .8) return;
      const a = Math.atan2(S.py - m.cy, S.px - m.cx), x = m.cx + Math.cos(a) * 15, y = m.cy + Math.sin(a) * 13;
      usc.forEach((p, i) => { const V = { co2: tra(S, 24, 32), nadh: tra(S, 46, 58), fadh: tra(S, 44, 54), gtp: tra(S, 62, 74) }[p], b = a + (i ? caso(S, .25, .45) * segno(S) : caso(S, -.12, .12));
        S.spara({ s: p, x, y, vx: Math.cos(b) * V, vy: Math.sin(b) * V, r: p === 'co2' ? 3 : p === 'gtp' ? 1.8 : 2.1 }); });
    }
  });

  /* ---------- Istologia ---------- */
  nuove('istologia', {
    ciglio: { f: [['#', '#', '#', '#', '#'], ['..#', '.#.', '.#.', '#..', '#..'], ['#..', '.#.', '.#.', '..#', '..#']] },
    muco: ['.yy.', 'yoyy', 'yyyY', '.YY.'],
    miosina: ['.m.', 'mmm', 'mM.'],
    lamella: ['ww', 'wW'],
    canale: ['.c.', 'c.c', '.c.']
  }, {
    ciglia(S, dt, m) {
      // epitelio ciliato: lungo il fondo le ciglia battono in onda metacronale; dove passa la cresta il muco schizza in su a parabola,
      // e la corrente (la clearance mucociliare) porta il viso verso la faringe
      if (m.d == null) {
        m.d = segno(S); m.cresta = m.d > 0 ? -10 : AW + 10;
        for (let x = 3; x < AW; x += 5) S.spara({ s: 'ciglio', q: 0, x, y: AH - 3, r: 1, innocuo: 1, resta: 1, fa(o) { const k = (o.x - m.cresta) * m.d; o.q = k > -4 && k < 4 ? 1 : k <= -4 && k > -14 ? 2 : 0; } });
      }
      m.cresta += m.d * tra(S, 44, 56) * dt;
      if (m.d > 0 && m.cresta > AW + 12) m.cresta = -12; else if (m.d < 0 && m.cresta < -12) m.cresta = AW + 12;
      if (S.py > AH * .45) { S.spinta.x += m.d * tra(S, 12, 18); S.vento = m.d * .4; }
      if (m.cresta > 2 && m.cresta < AW - 2 && ogni(m, dt, 't', .2, tra(S, .19, .13)))
        S.spara({ s: 'muco', x: m.cresta, y: AH - 6, vx: m.d * caso(S, 10, 32), vy: -caso(S, tra(S, 58, 68), tra(S, 76, 92)), ay: 95, r: 2.3 });
    },
    sarcomero(S, dt, m) {
      // il sarcomero si contrae: le due linee Z (ai lati) si avvicinano, i filamenti sottili scivolano verso il centro e la zona H sparisce;
      // la banda A (i filamenti spessi, in mezzo) resta lunga uguale. Le teste di miosina, remando, lanciano i ponti di lato
      if (!m.su) {
        m.su = 1; m.t = 0; m.T = tra(S, 2.5, 2.0); const cx = AW / 2;
        m.mezzo = () => 54 - 26 * (1 - Math.cos(m.t * TAU / m.T)) / 2;
        [-1, 1].forEach(l => {
          S.spara({ forma: 'lama', col: 'muscolo', x: cx + l * 54, y: AH / 2, w: 4, buchi: [], resta: 1, duro: 1, attesa: .7, sempre: 1, fa(o) { o.x = cx + l * m.mezzo(); o.vx = 0; } });
          const f = S.linea(cx + l * 54, 31, cx + l * 24, 31, .7, 99, { col: 'muscolo' }); f.sempre = 1; f.fa = o => { const z = cx + l * m.mezzo(); o.x1 = z; o.x2 = z - l * 30; };
        });
        [20, 42].forEach(y => S.linea(cx - 22, y, cx + 22, y, .7, 99, { col: 'muscolo' }));
      }
      m.t += dt;
      if (!ogni(m, dt, 'p', .9, tra(S, .24, .16))) return;
      const y = S.rnd() < .5 ? 20 : 42, x = AW / 2 + caso(S, -20, 20), l = x < AW / 2 ? -1 : 1, v = tra(S, 42, 54), su = S.rnd() < .5 ? -1 : 1;
      S.spara({ s: 'miosina', x, y, vx: l * Math.cos(.6) * v, vy: su * Math.sin(.6) * v, r: 2, vita: 1.2 });
    },
    osteone(S, dt, m) {
      // l'osteone: tre lamelle concentriche attorno al canale di Havers, e le fibre di ogni lamella girano al contrario di quelle accanto;
      // nelle lamelle ci sono i canalicoli (i varchi): per uscire bisogna aspettare che si allineino
      if (!ogni(m, dt, 't', .3, tra(S, 3.3, 2.85))) return;
      const cx = limita(S.px + caso(S, -4, 4), 28, AW - 28), cy = AH / 2, w = tra(S, .8, 1.05), vive = tra(S, 2.9, 2.5), att = .7;
      [[9, 2, 2], [17, 3, 3], [25, 3, 3]].forEach(([R, varchi, salta], j) => {
        const n = Math.round(TAU * R / 5.2), per = Math.floor(n / varchi), base = S.rnd() * TAU, verso = j % 2 ? -1 : 1;
        for (let i = 0; i < n; i++) {
          if (i % per < salta && i < per * varchi) continue;
          const a = base + i * TAU / n;
          S.spara({ s: 'lamella', r: 1.7, x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, attesa: att, sempre: 1, vita: vive, a, R,
            fa(o, dt) { o.a += verso * w * dt; porta(o, cx + Math.cos(o.a) * o.R, cy + Math.sin(o.a) * o.R, dt); } });
        }
      });
      S.spara({ s: 'canale', x: cx, y: cy, r: 1, innocuo: 1, attesa: att, vita: vive });
    }
  });

  /* ---------- Anatomia ---------- */
  nuove('anatomia', {
    globulo_w: ['.rr.', 'rorr', 'rrrR', '.RR.'],
    bolo: ['.www.', 'wowww', 'wwwwW', 'wwwWW', '.WWW.']
  }, {
    plesso_brachiale(S, dt, m) {
      // il plesso brachiale, da sinistra a destra: 5 radici (C5-T1), 3 tronchi, 6 divisioni, 3 corde, 5 rami terminali
      // (muscolocutaneo, ascellare, radiale, mediano, ulnare). Ogni volta l'impulso sceglie una strada vera e la accende tratto per tratto
      if (!m.N) {
        const sp = S.rnd() < .5, X = x => (sp ? AW - x : x);
        const N = m.N = {
          C5: [X(5), 8], C6: [X(5), 19], C7: [X(5), 31], C8: [X(5), 43], T1: [X(5), 54],
          sup: [X(30), 14], med: [X(30), 31], inf: [X(30), 48],
          supA: [X(50), 9], supP: [X(50), 19], medA: [X(50), 27], medP: [X(50), 35], infA: [X(50), 43], infP: [X(50), 53],
          lat: [X(72), 14], post: [X(72), 31], medi: [X(72), 48],
          muscolocutaneo: [X(115), 6], ascellare: [X(115), 18], radiale: [X(115), 31], mediano: [X(115), 44], ulnare: [X(115), 56]
        };
        m.G = { C5: ['sup'], C6: ['sup'], C7: ['med'], C8: ['inf'], T1: ['inf'], sup: ['supA', 'supP'], med: ['medA', 'medP'], inf: ['infA', 'infP'],
          supA: ['lat'], medA: ['lat'], supP: ['post'], medP: ['post'], infP: ['post'], infA: ['medi'],
          lat: ['muscolocutaneo', 'mediano'], post: ['ascellare', 'radiale'], medi: ['mediano', 'ulnare'] };
        Object.keys(m.G).forEach(a => m.G[a].forEach(b => S.linea(N[a][0], N[a][1], N[b][0], N[b][1], 0, 99, { tenue: 1, innocuo: 1 })));
      }
      if (!ogni(m, dt, 't', .3, tra(S, 1.05, .75))) return;
      const strade = S.f > .5 ? 3 : 2, att = tra(S, .55, .45), passo = tra(S, .17, .13);
      const strada = () => { let nodo = ['C5', 'C6', 'C7', 'C8', 'T1'][Math.floor(S.rnd() * 5)]; const pz = []; while (m.G[nodo]) { const dopo = m.G[nodo][Math.floor(S.rnd() * m.G[nodo].length)]; pz.push([m.N[nodo], m.N[dopo]]); nodo = dopo; } return pz; };
      const vicina = pz => Math.min(...pz.map(p => distSeg(S.px, S.py, p[0][0], p[0][1], p[1][0], p[1][1])));
      for (let s = 0; s < strade; s++) {
        let pz = strada(); if (s === 0 && S.rnd() < .65) for (let k = 0; k < 6; k++) { const q = strada(); if (vicina(q) < vicina(pz)) pz = q; }
        pz.forEach((p, k) => S.linea(p[0][0], p[0][1], p[1][0], p[1][1], att + s * .3 + k * passo, .45, { col: 'nervo' }));
      }
    },
    circolo_di_willis(S, dt, m) {
      // il circolo di Willis, visto da sotto: un anello di arterie; il sangue entra dalle carotidi interne e dalla basilare (in basso),
      // gira attorno all'anello ed esce dalle cerebrali anteriori (in alto), medie (ai lati) e posteriori (indietro)
      if (!m.V) {
        const cx = AW / 2, cy = 29, V = m.V = [];
        for (let k = 0; k < 8; k++) { const a = -Math.PI / 2 + k * TAU / 8; V.push([cx + Math.cos(a) * 17, cy + Math.sin(a) * 11]); }
        // 0 alto, 1 alto-dx, 2 dx, 3 basso-dx, 4 basso, 5 basso-sx, 6 sx, 7 alto-sx
        m.entrate = [[[cx - 26, AH + 4], 6], [[cx + 26, AH + 4], 2], [[cx, AH + 4], 4]];
        m.uscite = [[7, [cx - 8, -5]], [1, [cx + 8, -5]], [6, [-5, cy - 6]], [2, [AW + 5, cy - 6]], [5, [-5, AH - 10]], [3, [AW + 5, AH - 10]]];
        for (let k = 0; k < 8; k++) S.linea(V[k][0], V[k][1], V[(k + 1) % 8][0], V[(k + 1) % 8][1], 0, 99, { tenue: 1, innocuo: 1 });
        m.entrate.forEach(e => S.linea(e[0][0], e[0][1], V[e[1]][0], V[e[1]][1], 0, 99, { tenue: 1, innocuo: 1 }));
        m.uscite.forEach(u => S.linea(V[u[0]][0], V[u[0]][1], u[1][0], u[1][1], 0, 99, { tenue: 1, innocuo: 1 }));
      }
      if (!ogni(m, dt, 't', .35, tra(S, .42, .27))) return;
      const e = m.entrate[Math.floor(S.rnd() * 3)]; let u; do { u = m.uscite[Math.floor(S.rnd() * m.uscite.length)]; } while (u[0] === e[1]);
      const pts = [e[0], m.V[e[1]]], verso = S.rnd() < .5 ? 1 : -1;
      for (let k = e[1]; k !== u[0];) { k = (k + verso + 8) % 8; pts.push(m.V[k]); }
      pts.push(u[1]);
      percorre(S, pts, tra(S, 46, 58), { s: 'globulo_w', r: 2.3, attesa: .2 });
    },
    diaframma(S, dt, m) {
      // il diaframma scende e sale col respiro (la cupola destra piu' alta); ha tre iati: cavale (la vena cava sale), aortico (l'aorta scende)
      // ed esofageo (scende il bolo). Si passa di sotto o di sopra solo da li', e attenzione a chi li sta usando
      const IATI = [[36, 'cava'], [60, 'aorta'], [81, 'esofago']];
      if (!m.su) {
        m.su = 1; m.t = 0;
        for (let x = 2; x < AW; x += 4) {
          if (IATI.some(i => Math.abs(x - i[0]) < 7)) continue;
          S.spara({ s: 'globulo_w', x, y: 40, r: 1.9, resta: 1, duro: 1, attesa: .7, sempre: 1, x0: x,
            fa(o, dt) { const insp = (1 - Math.cos(m.t * TAU / m.T)) / 2, base = AH * .62 + insp * 12, k = 1 - .35 * insp;
              porta(o, o.x0, base - k * (14 * Math.exp(-Math.pow((o.x0 - 34) / 22, 2)) + 10 * Math.exp(-Math.pow((o.x0 - 84) / 22, 2))), dt); } });
        }
      }
      m.T = tra(S, 2.6, 2.1); m.t += dt;
      if (!ogni(m, dt, 'p', .7, tra(S, .5, .34))) return;
      const i = IATI[Math.floor(S.rnd() * 3)], v = tra(S, 44, 56);
      if (i[1] === 'cava') S.spara({ s: 'globulo_w', x: i[0] + caso(S, -2, 2), y: AH + 4, vy: -v, r: 2.2 });
      else if (i[1] === 'aorta') S.spara({ s: 'globulo_w', x: i[0] + caso(S, -2, 2), y: -4, vy: v, r: 2.2 });
      else S.spara({ s: 'bolo', x: i[0], y: -5, vy: v * .65, r: 3, danno: 3 });
    }
  });

  /* ---------- Genetica ---------- */
  nuove('genetica', {
    aa: ['.oo..oo.', '...o...o', '.ooo.ooo', 'o..oo..o', '.ooo.ooo']
  }, {
    non_disgiunzione(S, dt, m) {
      // la meiosi: le coppie di omologhi sono allineate sulla piastra; poi ognuna si separa verso i due poli — ma in una coppia la separazione
      // non riesce e tutti e due finiscono dalla stessa parte (cosi' nasce una trisomia). Dall'altra parte, su quella riga, non arriva niente
      if (!ogni(m, dt, 't', .3, tra(S, 2.0, 1.6))) return;
      const xp = limita(S.px + caso(S, -16, 16), 28, AW - 28), file = S.f > .55 ? 4 : 3, passo = (AH - 10) / file, att = tra(S, .75, .6), v = tra(S, 42, 54), sbaglia = Math.floor(S.rnd() * file), dove = segno(S);
      S.linea(xp, 0, xp, AH, 0, att, { tenue: 1, innocuo: 1 });
      for (let i = 0; i < file; i++) {
        const y = 5 + passo * (i + .5), r = file > 3 ? 1.9 : 2.2;
        [-1, 1].forEach(l => {
          const va = i === sbaglia ? dove : l;
          S.spara({ s: 'cromosoma', x: xp + l * 3, y, r, attesa: att, lamp: i === sbaglia ? 1 : 0, via(o) { o.vx = va * v * (i === sbaglia ? caso(S, .9, 1.05) : 1); o.lamp = 0; } });
        });
      }
    },
    quadrato_di_punnett(S, dt, m) {
      // il quadrato di Punnett, Aa x Aa: le quattro caselle sono AA, Aa, aA e aa; le tre col carattere dominante si accendono,
      // resta libera solo aa, un quarto. Piu' avanti a volte e' un diibrido AaBb x AaBb: libera solo aabb, una casella su sedici
      if (!ogni(m, dt, 't', .3, tra(S, 1.9, 1.5))) return;
      const di = S.f > .5 && (m.k = (m.k || 0) + 1) % 3 === 0, n = di ? 4 : 2, w = AW / n, h = AH / n, att = di ? tra(S, 1.2, 1.0) : tra(S, .85, .65), vive = .7;
      let li = [0, 0];
      for (let k = 0; k < 6; k++) { li = [Math.floor(S.rnd() * n), Math.floor(S.rnd() * n)]; if (di || Math.floor(S.px / w) !== li[0] || Math.floor(S.py / h) !== li[1] || S.rnd() < .3) break; }
      for (let i = 1; i < n; i++) { S.linea(i * w, 0, i * w, AH, 0, att + vive, { tenue: 1, innocuo: 1 }); S.linea(0, i * h, AW, i * h, 0, att + vive, { tenue: 1, innocuo: 1 }); }
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== li[0] || j !== li[1]) S.rett((i + .5) * w, (j + .5) * h, w, h, att, vive, { col: 'dato' });
      S.spara({ s: 'aa', x: (li[0] + .5) * w, y: (li[1] + .5) * h, r: 1, innocuo: 1, vita: att + vive });
    },
    pcr(S, dt, m) {
      // la PCR: a ogni ciclo ogni doppia elica si separa (a 95 gradi) e si ricopia: 1, 2, 4, 8 filamenti che corrono avanti e indietro;
      // dopo l'ottavo la corsa finisce e si ricomincia da uno
      if (!m.fili) m.fili = [];
      if (!ogni(m, dt, 't', .2, tra(S, 1.15, .9))) return;
      m.fili = m.fili.filter(o => vivo(S, o));
      const filo = (x, y, vx, att) => S.spara({ forma: 'rett', col: 'dato', x, y, w: 18, h: 3, r: 9, vx, rimb: 99, resta: 1, attesa: att || 0 });
      if (!m.fili.length || m.fili.length >= 8) {
        m.fili.forEach(o => { o.vita = .3; o.lamp = 1; });
        const d = segno(S); m.fili = [filo(d < 0 ? 14 : AW - 14, limita(S.py + caso(S, -6, 6), 8, AH - 8), -d * tra(S, 38, 50), .5)];
        return;
      }
      m.fili.slice().forEach(o => {
        const su = o.y > AH / 2 ? -1 : 1, c = filo(o.x, o.y, -o.vx * caso(S, .8, 1.1));
        S.sprizza(o.x, o.y, 3, '#A0C0FF', 30);
        o.vy = -su * 22; c.vy = su * 22; S.dopo(.35, () => { o.vy = 0; c.vy = 0; });
        m.fili.push(c);
      });
    }
  });

  /* ---------- Immunologia ---------- */
  nuove('immunologia', {
    linfocita: ['.bbb.', 'bBBBb', 'bBoBb', 'bBBBb', '.bbb.'],
    plasmacellula: ['.mmmm.', 'mmMMmm', 'mMoMmm', 'mmMMmm', '.mmmm.'],
    linfoT: ['.vvvvv.', 'vvVVVvv', 'vVVoVVv', 'vvVVVvv', '.vvvvv.'],
    granzima: ['.r.', 'rRr', '.r.'],
    leucocita: { f: [['.ooo.', 'oPoPo', 'oopoo', 'oPoPo', '.ooo.'], ['.ooo.', 'ooPoo', 'oPpPo', 'ooPoo', '.ooo.']] }
  }, {
    selezione_clonale(S, dt, m) {
      // la selezione clonale: tanti linfociti (pallidi) passano senza fare niente; quello col recettore giusto riconosce l'antigene (il viso):
      // si accende e si divide (uno, due, quattro), e i cloni diventano plasmacellule che sparano anticorpi
      if (ogni(m, dt, 'l', .1, tra(S, .5, .38))) { const da = segno(S); S.spara({ s: 'linfocita', x: da < 0 ? -5 : AW + 5, y: caso(S, 6, AH - 6), vx: -da * caso(S, 16, 26), vy: caso(S, -5, 5), r: 2.6, innocuo: 1, alfa: .4 }); }
      if (!ogni(m, dt, 't', .8, tra(S, 2.5, 2.0))) return;
      let best = null, bd = 1e9;
      S.colpi.forEach(o => { if (o.s === 'linfocita' && o.innocuo && !o.scelto && o.x > 8 && o.x < AW - 8) { const d = Math.hypot(o.x - S.px, o.y - S.py); if (d > 18 && d < bd) { bd = d; best = o; } } });
      if (!best) { const p = lontano(S, 30); best = S.spara({ s: 'linfocita', x: p[0], y: p[1], r: 2.6, innocuo: 1 }); }
      best.scelto = 1; best.vx = 0; best.vy = 0; best.lamp = 1; best.alfa = 1;
      const frena = (q, dt) => { const f = Math.exp(-3.2 * dt); q.vx *= f; q.vy *= f; };
      const fase = (o, k) => S.dopo(.45, () => {
        if (!vivo(S, o)) return;
        o.lamp = 0; o.innocuo = false; o.alfa = 1; o.scelto = 1;
        if (k < 2) {
          const a = S.rnd() * TAU, v = 30, c = S.spara({ s: 'linfocita', x: o.x, y: o.y, r: 2.6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, fa: frena, scelto: 1 });
          o.vx = -Math.cos(a) * v; o.vy = -Math.sin(a) * v; o.fa = frena; fase(o, k + 1); fase(c, k + 1);
        } else {
          o.s = 'plasmacellula'; o.vx = 0; o.vy = 0; o.fa = null; o.vita = 1;
          [0, .32].forEach(t => S.dopo(t, () => { if (!vivo(S, o)) return; const d = mira(S, o.x, o.y, tra(S, 46, 60)); S.spara({ s: 'anticorpo', x: o.x, y: o.y, vx: d.vx, vy: d.vy, r: 2.1 }); }));
        }
      });
      fase(best, 0);
    },
    perforina(S, dt, m) {
      // il linfocita T citotossico insegue il viso, gli si ferma accanto e apre tutt'intorno i pori di perforina; dai pori entrano i granzimi,
      // verso dove stava il viso. Poi si stacca e ricomincia: uccide in serie
      const pori = () => {
        const n = S.f > .6 ? 6 : 5, R = 12, b = S.rnd() * TAU, px = S.px, py = S.py, att = tra(S, .6, .5);
        for (let i = 0; i < n; i++) {
          const a = b + i * TAU / n, x = px + Math.cos(a) * R, y = py + Math.sin(a) * R;
          S.zona(x, y, 3, att, .7, { col: 'membrana' });
          S.dopo(att + .05, () => { const d = versoDi(x, y, px, py, 42); S.spara({ s: 'granzima', x, y, vx: d.vx, vy: d.vy, r: 1.9, vita: R / 42 + .12 }); });
        }
      };
      if (!m.t) m.t = S.spara({ s: 'linfoT', x: S.px < AW / 2 ? AW + 6 : -6, y: caso(S, 10, AH - 10), r: 3.4, resta: 1, stato: 0, attesa: .4,
        fa(o, dt) {
          if (o.stato === 0) { const d = Math.hypot(S.px - o.x, S.py - o.y) || 1, v = tra(S, 32, 40); o.vx = (S.px - o.x) / d * v; o.vy = (S.py - o.y) / d * v; if (d < 18) { o.stato = 1; o.t1 = .25; o.lamp = 1; } }
          else if (o.stato === 1) { o.vx = 0; o.vy = 0; if ((o.t1 -= dt) <= 0) { o.stato = 2; o.lamp = 0; o.t1 = tra(S, 1.5, 1.2); pori(); } }
          else { o.vx = 0; o.vy = 0; if ((o.t1 -= dt) <= 0) o.stato = 0; }
        } });
    },
    diapedesi(S, dt, m) {
      // la diapedesi: i leucociti rotolano lungo l'endotelio (il fondo) e rallentano (le selectine), si fermano (le integrine),
      // attraversano la parete e poi la chemiotassi li porta dritti verso il viso
      if (!ogni(m, dt, 't', .3, tra(S, .8, .52))) return;
      const da = segno(S), ferma = limita(S.px + caso(S, -26, 26), 10, AW - 10), v0 = tra(S, 60, 72);
      S.spara({ s: 'leucocita', x: da < 0 ? -5 : AW + 5, y: AH - 4, vx: -da * v0, r: 3, stato: 0, giro: 9,
        fa(o, dt) {
          if (o.stato === 0) { const d = ferma - o.x; o.vx = Math.sign(d) * Math.min(v0, Math.max(5, Math.abs(d) * 1.6)); o.vy = 0; o.y = AH - 4; if (Math.abs(d) < 1.2) { o.stato = 1; o.t1 = .35; o.vx = 0; o.lamp = 1; o.q = 0; } }
          else if (o.stato === 1) { o.vx = 0; if ((o.t1 -= dt) <= 0) { o.stato = 2; o.lamp = 0; o.vy = -14; o.t1 = .4; } }
          else if (o.stato === 2) { if ((o.t1 -= dt) <= 0) { o.stato = 3; o.t1 = 1.6; const d = mira(S, o.x, o.y, tra(S, 34, 44)); o.vx = d.vx; o.vy = d.vy; } }
          else if (o.t1 > 0) { o.t1 -= dt; insegue(o, dt, S, 2.4); }
        } });
    }
  });

  /* ---------- Patologia generale ---------- */
  nuove('patologia-generale', {
    cellula_p: { f: [['.pp.', 'pPPp', 'pPPp', '.pp.'], ['.ppp.', 'ppPpp', 'pPPPp', 'ppPpp', '.ppp.'], ['..ppp..', '.ppppp.', 'ppPPPpp', 'ppPPPpp', 'ppPPPpp', '.ppppp.', '..ppp..']] },
    corpo_apoptotico: ['.p.', 'pPp', '.p.'],
    frammento: ['r.', 'rR'],
    cellula_tumorale: ['.MM.', 'MmmM', 'MmoM', '.MM.'],
    gocciola: ['.c.', 'ccc', '.C.'],
    globulo_s: ['.rr.', 'rorr', '.RR.']
  }, {
    apoptosi(S, dt, m) {
      // morte cellulare: la cellula che si raggrinzisce va in apoptosi (pochi corpi apoptotici, in ordine e lenti, che poi si fermano);
      // quella che si gonfia va in necrosi (scoppia in tanti frammenti veloci e lascia l'infiammazione)
      if (!ogni(m, dt, 't', .3, tra(S, .8, .5))) return;
      const p = lontano(S, 15), apo = S.rnd() < .5;
      S.spara({ s: 'cellula_p', q: 1, x: p[0], y: p[1], r: 3, innocuo: 1, vita: .75, t1: 0,
        fa(o, dt) { o.t1 += dt; o.q = o.t1 < .25 ? 1 : apo ? 0 : 2; o.lamp = o.t1 > .5; },
        fine(o, S) {
          if (apo) { const b = S.rnd() * TAU, v = tra(S, 30, 40); for (let i = 0; i < 6; i++) { const a = b + i * TAU / 6; S.spara({ s: 'corpo_apoptotico', x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2.2, vita: 1.5, fa(q, dt) { const f = Math.exp(-1.6 * dt); q.vx *= f; q.vy *= f; } }); } }
          else { const v = tra(S, 50, 64); for (let i = 0; i < 12; i++) { const a = S.rnd() * TAU, w = v * caso(S, .7, 1.2); S.spara({ s: 'frammento', x: o.x, y: o.y, vx: Math.cos(a) * w, vy: Math.sin(a) * w, r: 1.8 }); } S.zona(o.x, o.y, 6, 0, .9, { col: 'pomfo' }); }
        } });
    },
    starling(S, dt, m) {
      // le forze di Starling: dal capo arterioso del capillare il liquido esce (vince la pressione idrostatica), verso il capo venoso
      // rientra (vince la pressione oncotica); dentro scorrono i globuli. Il capillare cambia quota a ogni giro
      if (ogni(m, dt, 'c', .1, tra(S, 2.6, 2.2))) {
        m.yc = limita(S.py + caso(S, -10, 10), 16, AH - 16); m.d = segno(S); const vive = tra(S, 2.6, 2.2);
        S.linea(0, m.yc - 3, AW, m.yc - 3, 0, vive, { tenue: 1, innocuo: 1 }); S.linea(0, m.yc + 3, AW, m.yc + 3, 0, vive, { tenue: 1, innocuo: 1 });
        m.pronto = .45;
      }
      if (m.yc == null || (m.pronto -= dt) > 0) return;
      const art = x => (m.d > 0 ? x < AW * .42 : x > AW * .58), ven = x => (m.d > 0 ? x > AW * .58 : x < AW * .42);
      if (ogni(m, dt, 'g', 0, tra(S, .42, .3))) S.spara({ s: 'globulo_s', x: m.d > 0 ? -4 : AW + 4, y: m.yc + caso(S, -1, 1), vx: m.d * tra(S, 44, 54), r: 1.9 });
      if (!ogni(m, dt, 'f', 0, tra(S, .17, .11))) return;
      const su = segno(S);
      if (S.rnd() < .55) {
        let x; do { x = caso(S, 4, AW - 4); } while (!art(x));
        S.spara({ s: 'gocciola', x, y: m.yc + su * 3, vx: m.d * 10, vy: su * tra(S, 30, 38), r: 2, vita: 1.6, fa(o, dt) { o.vy *= Math.exp(-1.3 * dt); } });
      } else {
        let x; do { x = caso(S, 4, AW - 4); } while (!ven(x));
        S.spara({ s: 'gocciola', x, y: m.yc + su * caso(S, 18, 26), vx: m.d * 8, vy: -su * tra(S, 24, 32), r: 2, attesa: .3, fa(o) { if (Math.abs(o.y - m.yc) < 3) return true; } });
      }
    },
    metastasi(S, dt, m) {
      // la cascata metastatica: il tumore cresce sulla membrana basale (in basso) e la rompe; le cellule entrano nel vaso, ci corrono dentro
      // e si fermano lontano, escono, e li' nasce un focolaio nuovo
      const yv = m.yv || (m.yv = Math.round(limita(S.py, 14, AH - 22)));
      if (!m.su) { m.su = 1; S.linea(0, AH - 6, AW, AH - 6, 0, 99, { tenue: 1, innocuo: 1 }); S.linea(0, yv - 3, AW, yv - 3, 0, 99, { tenue: 1, innocuo: 1 }); S.linea(0, yv + 3, AW, yv + 3, 0, 99, { tenue: 1, innocuo: 1 }); }
      if (!ogni(m, dt, 't', .2, tra(S, 1.7, 1.25))) return;
      const x0 = limita(S.px + caso(S, -30, 30), 12, AW - 12), cresce = tra(S, 1.1, .85);
      S.zona(x0, AH - 6, 8, .5, cresce + .3, { col: 'necro', cresce });
      S.dopo(.5 + cresce, () => {
        S.sprizza(x0, AH - 6, 6, null, 40);
        const n = S.f > .55 ? 3 : 2;
        for (let i = 0; i < n; i++) {
          let xe = x0; for (let k = 0; k < 10 && Math.abs(xe - x0) < 30; k++) xe = caso(S, 8, AW - 8);
          const yf = limita(yv + segno(S) * caso(S, 12, 20), 8, AH - 14);
          S.dopo(i * .18, () => percorre(S, [[x0, AH - 9], [x0, yv], [xe, yv], [xe, yf]], tra(S, 54, 66), { s: 'cellula_tumorale', r: 2.3, ferma: 1,
            arriva(o, S) { S.zona(o.x, o.y, 6.5, .45, .9, { col: 'necro', cresce: .5 }); } }));
        }
      });
    }
  });

  /* ---------- Farmacologia ---------- */
  nuove('farmacologia', {
    molecola: ['..#..', '.#o#.', '#####', '.#s#.', '..#..'],
    recettore: { f: [['#...#', '#...#', '##.##', '.###.'], ['#bbb#', '#bbb#', '##b##', '.###.']] },
    agonista: ['.rr.', 'rorr', 'rrrR', '.RR.'],
    antagonista: ['.bb.', 'b..b', 'b..b', '.bb.']
  }, {
    emivita(S, dt, m) {
      // l'emivita: a ogni dose entrano molecole nuove; a ogni emivita meta' di quelle in circolo lampeggia ed e' eliminata.
      // Con una dose per emivita il numero sale e si ferma al doppio della dose: lo stato stazionario, dopo 4-5 emivite
      if (!ogni(m, dt, 't', .3, tra(S, 1.1, .9))) return;
      const vive = S.colpi.filter(o => o.s === 'molecola' && !o.esce), k = Math.floor(vive.length / 2);
      vive.map(o => [S.rnd(), o]).sort((a, b) => a[0] - b[0]).slice(0, k).forEach(([, o]) => { o.esce = 1; o.lamp = 1; o.vita = .4; });
      const dose = Math.round(tra(S, 6, 7.6)), da = (m.d = -(m.d || 1)), v = tra(S, 40, 52);
      for (let i = 0; i < dose; i++) { const a = (da < 0 ? 0 : Math.PI) + caso(S, -.7, .7); S.spara({ s: 'molecola', x: da < 0 ? 4 : AW - 4, y: caso(S, 8, AH - 8), vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2.3, rimb: 99, resta: 1, attesa: .35 + i * .08 }); }
    },
    agonisti(S, dt, m) {
      // agonisti e antagonisti: sul fondo sette recettori; i farmaci cadono e si legano. L'agonista accende il recettore, che spara
      // il segnale dritto in su; l'antagonista (cavo) lo occupa e lo tiene spento per un po', e chi ci arriva sopra rimbalza via
      if (!m.r) { m.r = []; for (let k = 0; k < 7; k++) m.r.push(S.spara({ s: 'recettore', q: 0, x: 9 + k * 17, y: AH - 3, r: 2, innocuo: 1, resta: 1, blocco: 0, fa(o, dt) { o.blocco -= dt; o.q = o.blocco > 0 ? 1 : 0; } })); }
      if (!ogni(m, dt, 't', .3, tra(S, .5, .32))) return;
      const vicino = m.r.reduce((b, o) => (Math.abs(o.x - S.px) < Math.abs(b.x - S.px) ? o : b), m.r[0]), r = S.rnd() < .45 ? vicino : m.r[Math.floor(S.rnd() * 7)], ago = S.rnd() < .64;
      S.spara({ s: ago ? 'agonista' : 'antagonista', x: r.x + caso(S, -1, 1), y: -4, vy: tra(S, 42, 54), r: 2.3,
        fa(o) {
          if (o.y < AH - 7) return;
          if (r.blocco > 0) { o.vy = -30; o.vx = segno(S) * 40; o.fa = null; return; }
          if (ago) { S.linea(r.x, AH - 6, r.x, -2, tra(S, .38, .3), .4, { col: 'laser', sp: 2 }); S.sprizza(r.x, AH - 5, 4, '#FF5D6C', 30); }
          else r.blocco = tra(S, 2.6, 2.0);
          return true;
        } });
    },
    finestra_terapeutica(S, dt, m) {
      // la finestra terapeutica: a ogni dose la concentrazione (il livello, dal fondo) sale di colpo e poi cala piano (l'eliminazione);
      // in alto, oltre la soglia tossica, brucia. Bisogna stare tra il livello e la soglia; e le dosi, ravvicinate, si sommano
      if (!m.liv) {
        m.c = 0;
        m.liv = S.spara({ forma: 'livello', col: 'dato', h: 0, x: AW / 2, y: AH / 2, resta: 1, duro: 1, sale: 0,
          fa(o, dt) { if (o.sale > 0) { const k = Math.min(o.sale, 60 * dt); o.sale -= k; m.c += k; } m.c *= Math.exp(-Math.LN2 / tra(S, 1.22, 1.38) * dt); o.h = m.c; } });
        S.rett(AW / 2, 3.5, AW, 7, .6, 99, { col: 'laser' });
        S.linea(0, AH - 12, AW, AH - 12, 0, 99, { tenue: 1, innocuo: 1 });
      }
      if (!ogni(m, dt, 'd', .5, tra(S, 1.6, 1.3))) return;
      const D = tra(S, 16, 18), y = AH - m.c - D - 1;
      S.linea(0, y, AW, y, .35, 0, {});
      S.dopo(.35, () => { m.liv.sale += D; });
    }
  });

  /* ---------- Malattie del sangue ---------- */
  nuove('ematologia', {
    staminale: ['..mmm..', '.mmMmm.', 'mmMoMmm', 'mMMMMMm', 'mmMMMmm', '.mmMmm.', '..mmm..'],
    mieloide: ['.aaa.', 'aAoAa', 'aAAAa', '.aaa.'],
    linfoide: ['.bbb.', 'bBoBb', 'bBBBb', '.bbb.'],
    linfocita_e: ['.bb.', 'bBBb', 'bBBb', '.bb.'],
    eritrocita: ['.rrr.', 'rrrrr', 'rrRrr', 'rrrrr', '.rrr.'],
    granulocita: ['.www.', 'wPwPw', 'wwPww', 'wPwPw', '.www.'],
    moneta: ['rrr', 'rRr', 'rrr'],
    sferocita: ['.RR.', 'RRRR', 'RRRR', '.RR.'],
    emoglobina: ['R.', 'RR']
  }, {
    emopoiesi(S, dt, m) {
      // l'emopoiesi: la staminale al centro si divide in due progenitori, mieloide e linfoide; poi ognuno matura a modo suo:
      // eritrociti (larghi e lenti), il megacariocita che si sbriciola in piastrine (uno sciame veloce), un granulocita che insegue; i linfociti tirano dritti
      if (!m.st) m.st = S.spara({ s: 'staminale', x: AW / 2, y: AH / 2, r: 3.4, resta: 1, attesa: .5 });
      if (!ogni(m, dt, 't', .6, tra(S, 1.5, 1.05))) return;
      const a = S.rnd() * Math.PI, v = 24, st = m.st;
      [0, 1].forEach(k => {
        const b = a + k * Math.PI;
        S.spara({ s: k ? 'linfoide' : 'mieloide', x: st.x, y: st.y, vx: Math.cos(b) * v, vy: Math.sin(b) * v, r: 2.6, vita: .55,
          fine(o, S) {
            if (k) { [-.3, .3].forEach(e => { const d = mira(S, o.x, o.y, tra(S, 38, 48)), c = Math.cos(e), s = Math.sin(e); S.spara({ s: 'linfocita_e', x: o.x, y: o.y, vx: d.vx * c - d.vy * s, vy: d.vx * s + d.vy * c, r: 2.2 }); }); return; }
            const tipo = S.rnd();
            if (tipo < .38) [-.45, 0, .45].forEach(e => S.spara({ s: 'eritrocita', x: o.x, y: o.y, vx: Math.cos(b + e) * 22, vy: Math.sin(b + e) * 22, r: 3 }));
            else if (tipo < .72) { const d = mira(S, o.x, o.y, 1), ad = Math.atan2(d.vy, d.vx); for (let i = 0; i < 6; i++) { const e = ad + caso(S, -.5, .5), w = tra(S, 46, 58) * caso(S, .8, 1.15); S.spara({ s: 'piastrina', x: o.x, y: o.y, vx: Math.cos(e) * w, vy: Math.sin(e) * w, r: 1.6 }); } }
            else S.spara({ s: 'granulocita', x: o.x, y: o.y, vx: Math.cos(b) * 30, vy: Math.sin(b) * 30, r: 2.6, t1: 1.3, fa(q, dt, S) { if ((q.t1 -= dt) > 0) insegue(q, dt, S, 2.2); } });
          } });
      });
    },
    rouleaux(S, dt, m) {
      // i rouleaux: con troppo fibrinogeno i globuli rossi si impilano come monete. Arrivano sciolti da ogni parte, si attaccano in fila
      // e la pila, tutta insieme, rotola verso il viso girando su se stessa
      m.pile = (m.pile || []).filter(q => q.t < 4);
      m.pile.forEach(q => { q.t += dt; if (q.mossa) { q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.gira * dt; } });
      if (!ogni(m, dt, 't', .3, tra(S, 2.3, 1.8))) return;
      const p = lontano(S, 30, 16, 12), n = S.f > .5 ? 6 : 5, arrivo = .9, pila = { x: p[0], y: p[1], a: S.rnd() * Math.PI, vx: 0, vy: 0, t: 0, gira: segno(S) * tra(S, 1.6, 2.2) };
      m.pile.push(pila);
      for (let i = 0; i < n; i++) {
        const off = (i - (n - 1) / 2) * 4.6, da = daFuori(p[0], p[1], S.rnd() * TAU);
        S.spara({ s: 'moneta', x: da.x, y: da.y, r: 2.4, attesa: .3, off, t1: 0, x0: da.x, y0: da.y,
          fa(o, dt) { o.t1 += dt; const u = Math.min(1, o.t1 / arrivo), tx = pila.x + Math.cos(pila.a) * o.off, ty = pila.y + Math.sin(pila.a) * o.off;
            porta(o, o.x0 + (tx - o.x0) * u, o.y0 + (ty - o.y0) * u, dt); if (o.t1 > 3.4) return true; } });
      }
      S.dopo(.3 + arrivo + .15, () => { const d = mira(S, pila.x, pila.y, tra(S, 28, 36)); pila.vx = d.vx; pila.vy = d.vy; pila.mossa = 1; });
    },
    milza(S, dt, m) {
      // la milza: il sangue passa dai cordoni ai seni attraverso fessure strettissime; la parete con le fessure attraversa il riquadro.
      // I globuli normali si piegano e passano; gli sferociti, rigidi, restano incastrati nella parete e scoppiano (emolisi)
      if (!m.parete || !vivo(S, m.parete)) {
        const da = (m.da = -(m.da || segno(S))), fess = [], n = S.f > .5 ? 3 : 4;
        for (let i = 0; i < n; i++) fess.push([(i + .5) * AH / n + caso(S, -3, 3), tra(S, 12.5, 11.8)]);
        m.parete = S.spara({ forma: 'lama', col: 'coagulo', x: da < 0 ? -3 : AW + 3, y: AH / 2, vx: -da * tra(S, 22, 28), w: 4, buchi: fess, duro: 1, attesa: .5 });
        m.fess = fess; m.dir = -da;
      }
      if (!ogni(m, dt, 't', .4, tra(S, .3, .2))) return;
      const P = m.parete, dir = m.dir, sfero = S.rnd() < tra(S, .4, .55), f = m.fess[Math.floor(S.rnd() * m.fess.length)];
      S.spara({ s: sfero ? 'sferocita' : 'globulo', x: dir > 0 ? AW + 5 : -5, y: sfero ? caso(S, 5, AH - 5) : f[0], vx: -dir * tra(S, 34, 44), r: sfero ? 2.6 : 2.2,
        fa(o, dt) {
          if (o.preso) { o.x = P.x + dir * 3; o.vx = 0; if ((o.t1 -= dt) <= 0) { anello(S, o.x, o.y, 5, tra(S, 36, 46), S.rnd() * TAU, { s: 'emoglobina', r: 1.8 }); S.sprizza(o.x, o.y, 6, '#D0484A', 40); return true; } return; }
          if (Math.abs(o.x - P.x) < 4 && vivo(S, P) && !o.passa) { const inFess = m.fess.some(b => Math.abs(o.y - b[0]) < b[1] / 2 - 1); if (sfero || !inFess) { o.preso = 1; o.t1 = .5; o.lamp = 1; } else o.passa = 1; }
        } });
    }
  });

  /* ---------- Endocrinologia ---------- */
  nuove('endocrinologia', {
    sole: ['..g.g..', '.ggggg.', 'gggoggg', '.ggggg.', '..g.g..'],
    luna: ['.www.', 'ww...', 'ww...', 'ww...', '.www.'],
    cortisolo: ['.aa.', 'aoaa', 'aaaA', '.AA.'],
    melatonina: ['.m.', 'mom', '.m.'],
    iodio: ['.m.', 'mmm', '.M.'],
    peptide: ['.v.v.', 'vvvvv', '.v.v.'],
    steroide: ['.yyy.', 'yy.yy', 'y.y.y', 'yy.yy', '.yyy.'],
    trascritto: ['c.c', '.c.']
  }, {
    ritmo_circadiano(S, dt, m) {
      // il ritmo circadiano: il sole attraversa il cielo (il bordo alto); all'alba il picco di cortisolo (colpi fitti), poi sempre meno
      // fino a sera; di notte la luna e la melatonina, che scende piano a fiocchi
      if (!m.su) { m.su = 1; m.t0 = 0; m.sole = S.spara({ s: 'sole', x: -6, y: 8, r: 3, innocuo: 1, resta: 1 }); }
      const giorno = tra(S, 3.4, 3.0), notte = 1.6, T = giorno + notte; m.t0 += dt; const t = m.t0 % T, u = t / giorno;
      if (t < giorno) { m.sole.s = 'sole'; m.sole.x = -6 + (AW + 12) * u; m.sole.y = 8 - Math.sin(u * Math.PI) * 4; }
      else { m.sole.s = 'luna'; m.sole.x = AW + 6 - (AW + 12) * (t - giorno) / notte; m.sole.y = 6; }
      if (t < giorno) {
        const forza = Math.max(.15, 1 - u * 1.1);
        if (ogni(m, dt, 'c', .2, tra(S, .2, .14) / forza)) { const d = mira(S, m.sole.x, m.sole.y, tra(S, 46, 58)), e = caso(S, -.25, .25); S.spara({ s: 'cortisolo', x: m.sole.x, y: m.sole.y + 2, vx: d.vx * Math.cos(e) - d.vy * Math.sin(e), vy: d.vx * Math.sin(e) + d.vy * Math.cos(e), r: 2.2 }); }
      } else if (ogni(m, dt, 'n', 0, tra(S, .26, .18))) S.spara({ s: 'melatonina', x: caso(S, 4, AW - 4), y: -4, vy: tra(S, 16, 22), r: 1.9, f0: S.rnd() * TAU, fa(o) { o.vx = Math.sin(o.eta * 3 + o.f0) * 12; } });
    },
    deiodinasi(S, dt, m) {
      // la tiroide (in alto) libera la T4: quattro iodi in gruppo. In volo la deiodinasi ne stacca uno, che parte verso il viso,
      // e la T3 che resta (tre iodi, l'ormone attivo) accelera
      if (!m.tir) m.tir = S.spara({ s: 'tiroide', x: AW / 2, y: 5, r: 3, innocuo: 1, resta: 1, fa(o, dt) { o.x += limita(S.px - o.x, -1, 1) * 16 * dt; } });
      m.g = (m.g || []).filter(g => g.y < AH + 12);
      m.g.forEach(g => {
        g.t -= dt; g.x += g.vx * dt; g.y += g.vy * dt;
        if (g.t <= 0 && !g.fatto) { g.fatto = 1; g.vx *= 1.5; g.vy *= 1.5; const o = g.m[g.via]; if (o && vivo(S, o)) { o.libero = 1; const d = mira(S, o.x, o.y, tra(S, 56, 70)); o.vx = d.vx; o.vy = d.vy; o.lamp = 1; S.sprizza(o.x, o.y, 4, '#C4A0FF', 30); } }
      });
      if (!ogni(m, dt, 't', .4, tra(S, .9, .62))) return;
      const g = { x: m.tir.x, y: 9, vx: caso(S, -12, 12), vy: tra(S, 24, 30), t: caso(S, .55, .9), via: Math.floor(S.rnd() * 4), m: [] };
      [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]].forEach(p => g.m.push(S.spara({ s: 'iodio', x: g.x + p[0], y: g.y + p[1], r: 1.9,
        fa(o, dt) { if (o.libero) return; porta(o, g.x + p[0], g.y + p[1], dt); } })));
      m.g.push(g);
    },
    steroidi(S, dt, m) {
      // ormoni steroidei e peptidici: a meta' c'e' la membrana. I peptidi (idrofili) ci rimbalzano sopra; gli steroidi (lipofili)
      // la attraversano, arrivano al nucleo in fondo e li' si legano al DNA: due trascritti corrono lungo il fondo
      const ym = m.ym || (m.ym = Math.round(AH * .44));
      if (!m.su) { m.su = 1; S.linea(0, ym - 1, AW, ym - 1, 0, 99, { tenue: 1, innocuo: 1 }); S.linea(0, ym + 2, AW, ym + 2, 0, 99, { tenue: 1, innocuo: 1 }); }
      if (!ogni(m, dt, 't', .3, tra(S, .42, .28))) return;
      const ster = S.rnd() < .5, x = S.rnd() < .7 ? limita(S.px + caso(S, -14, 14), 6, AW - 6) : caso(S, 6, AW - 6);
      S.spara({ s: ster ? 'steroide' : 'peptide', x, y: -4, vx: caso(S, -10, 10), vy: tra(S, 36, 48), r: 2.4,
        fa(o) {
          if (!ster && !o.rimbalzato && o.y > ym - 4) { o.rimbalzato = 1; o.vy = -Math.abs(o.vy) * .9; o.vx += caso(S, -14, 14); S.sprizza(o.x, ym - 2, 3, null, 24); }
          if (ster && o.y > AH - 6) { [-1, 1].forEach(l => { const v = tra(S, 40, 52); S.spara({ s: 'trascritto', x: o.x, y: AH - 5, vx: l * v * .6, vy: -v * .8, r: 1.8 }); }); S.sprizza(o.x, AH - 5, 5, null, 30); return true; }
        } });
    }
  });

  /* ---------- Microbiologia ---------- */
  nuove('microbiologia', {
    batterio: { f: [['.vvvv.', 'vvvvvv', 'vVvvVv', '.vvvv.'], ['.rrrr.', 'rrrrrr', 'rRorRr', '.rrrr.']] },
    plasmide: ['.g.', 'g.g', '.g.'],
    bacillo: ['.###.', '#####', '.###.'],
    batterio_l: { f: [['..vvv..', '.vvvvv.', 'vvVvVvv', '.vvvvv.', '..vvv..'], ['..ppp..', '.ppppp.', 'ppPpPpp', 'ppppppp', 'ppPpPpp', '.ppppp.', '..ppp..']] },
    fago: ['.eee.', 'eoeee', '.eee.', '..e..', '..e..', '.e.e.']
  }, {
    coniugazione(S, dt, m) {
      // la coniugazione: un batterio F+ allunga il pilo verso il F- piu' vicino e gli passa il plasmide (e con lui la resistenza);
      // poi il pilo si ritira e tira i due vicini. Ogni F+ fa lo stesso: uno, due, quattro... e la resistenza si sparge
      if (!m.b || !m.b.some(o => o.f === 0 && vivo(S, o))) {
        (m.b || []).forEach(o => { o.vita = .4; });
        m.b = []; const n = S.f > .5 ? 12 : 10;
        for (let i = 0; i < n; i++) { const p = lontano(S, 18, 10, 8), a = S.rnd() * TAU, v = tra(S, 11, 16); m.b.push(S.spara({ s: 'batterio', q: 0, x: p[0], y: p[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, rimb: 99, r: 2.8, resta: 1, attesa: .5, f: 0 })); }
        m.b[0].f = 1; m.b[0].q = 1; m.t = .9; return;
      }
      if (!ogni(m, dt, 't', .9, tra(S, 1.05, .78))) return;
      m.b.filter(o => o.f === 1 && vivo(S, o)).forEach(d => {
        const vicino = S.rnd() < .6; let best = null, bd = 1e9;
        m.b.forEach(o => { if (o.f === 0 && !o.preso && vivo(S, o)) { const q = vicino ? distSeg(S.px, S.py, d.x, d.y, o.x, o.y) * 3 + Math.hypot(o.x - d.x, o.y - d.y) * .3 : Math.hypot(o.x - d.x, o.y - d.y); if (q < bd) { bd = q; best = o; } } });
        if (!best) return; best.preso = 1;
        const att = tra(S, .5, .4), x1 = d.x, y1 = d.y, x2 = best.x, y2 = best.y;
        S.linea(x1, y1, x2, y2, att, 0, {});
        const pilo = S.linea(x1, y1, x2, y2, att, .9, { col: 'membrana' }); pilo.fa = o => { o.x1 = d.x; o.y1 = d.y; o.x2 = best.x; o.y2 = best.y; };
        S.dopo(att, () => percorre(S, [[x1, y1], [x2, y2]], 70, { s: 'plasmide', r: 1.6, ferma: 1, innocuo: 1 }));
        S.dopo(att + .3, () => {
          if (!vivo(S, best)) return; best.f = 1; best.q = 1; S.sprizza(best.x, best.y, 5, null, 30);
          const dx = d.x - best.x, dy = d.y - best.y, L = Math.hypot(dx, dy) || 1, k = Math.max(0, Math.min(L - 8, 14)), vx0 = best.vx, vy0 = best.vy; best.vx = dx / L * k / .35; best.vy = dy / L * k / .35;
          S.dopo(.35, () => { best.vx = vx0; best.vy = vy0; });
        });
      });
    },
    curva_di_crescita(S, dt, m) {
      // la curva di crescita: fase di latenza (pochi batteri, fermi), fase esponenziale (ognuno si divide a ogni generazione: 2, 4, 8, 16),
      // fase stazionaria (non crescono piu'), fase di morte (spariscono un po' alla volta). Poi da capo
      if (m.fase == null) { m.fase = 0; m.t = 0; m.b = []; for (let i = 0; i < 2; i++) { const p = lontano(S, 24, 12, 10), a = S.rnd() * TAU, v = tra(S, 13, 19); m.b.push(S.spara({ s: 'bacillo', x: p[0], y: p[1], r: 2.4, resta: 1, attesa: .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rimb: 99 })); } }
      m.t += dt; m.b = m.b.filter(o => vivo(S, o));
      const gen = tra(S, .6, .48), cap = Math.round(tra(S, 18, 22));
      if (m.fase === 0 && m.t > 1.0) { m.fase = 1; m.t = gen; }
      if (m.fase === 1 && m.t >= gen) {
        m.t = 0;
        m.b.slice().forEach(o => { if (m.b.length >= cap) return; const a = S.rnd() * TAU, v = tra(S, 30, 38);
          m.b.push(S.spara({ s: 'bacillo', x: o.x, y: o.y, r: 2.4, resta: 1, rimb: 99, vx: Math.cos(a) * v, vy: Math.sin(a) * v, fa(q, dt) { if (Math.hypot(q.vx, q.vy) > 14) { const f = Math.exp(-1.4 * dt); q.vx *= f; q.vy *= f; } } })); });
        if (m.b.length >= cap) { m.fase = 2; m.t = 0; }
      }
      if (m.fase === 2 && m.t > 1.1) { m.fase = 3; m.t = 0; }
      if (m.fase === 3 && m.t > .35) { m.t = 0; m.b.forEach(o => { if (!o.muore && S.rnd() < .35) { o.muore = 1; o.lamp = 1; o.vita = .35; const a = S.rnd() * TAU; for (let i = 0; i < 3; i++) S.spara({ s: 'bacillo', x: o.x, y: o.y, vx: Math.cos(a + i * TAU / 3) * 40, vy: Math.sin(a + i * TAU / 3) * 40, r: 1.6, vita: .9 }); } }); if (!m.b.some(o => !o.muore)) m.fase = null; }
    },
    ciclo_litico(S, dt, m) {
      // il ciclo litico: il fago si posa sul batterio e ci inietta il DNA; il batterio si gonfia di fagi nuovi e scoppia (la lisi),
      // e i fagi liberati vanno a cercare il viso
      m.b = (m.b || []).filter(o => vivo(S, o));
      while (m.b.length < (S.f > .55 ? 3 : 2)) { const p = lontano(S, 26, 14, 10); m.b.push(S.spara({ s: 'batterio_l', q: 0, x: p[0], y: p[1], r: 3.2, resta: 1, attesa: .5, preso: 0 })); }
      if (!ogni(m, dt, 't', .3, tra(S, 1.2, .9))) return;
      const liberi = m.b.filter(o => !o.preso); if (!liberi.length) return;
      const b = liberi[Math.floor(S.rnd() * liberi.length)], da = daFuori(b.x, b.y, S.rnd() * TAU), v = tra(S, 40, 50); b.preso = 1;
      const scoppia = () => {
        b.lamp = 1; b.q = 1;
        S.dopo(tra(S, .9, .7), () => {
          if (!vivo(S, b)) return;
          const n = Math.round(tra(S, 5, 7)), base = S.rnd() * TAU;
          for (let i = 0; i < n; i++) { const a = base + i * TAU / n; S.spara({ s: 'fago', x: b.x, y: b.y, vx: Math.cos(a) * 34, vy: Math.sin(a) * 34, r: 2, t1: .45, fa(o, dt, S) { o.t1 -= dt; if (o.t1 < 0 && o.t1 > -1.4) insegue(o, dt, S, 1.8); } }); }
          S.sprizza(b.x, b.y, 8, null, 50); b.vita = .01;
        });
      };
      S.spara({ s: 'fago', x: da.x, y: da.y, r: 2.2, fa(o) { const dx = b.x - o.x, dy = b.y - o.y, L = Math.hypot(dx, dy); if (L < 5 || !vivo(S, b)) { if (vivo(S, b)) { S.sprizza(o.x, o.y, 3, null, 20); scoppia(); } return true; } o.vx = dx / L * v; o.vy = dy / L * v; } });
    }
  });

  /* ---------- Cardiologia ---------- */
  nuove('cardiologia', {
    goccia_c: ['..r..', '.rrr.', 'rorrr', 'rrrrR', '.RRR.']
  }, {
    fascio_di_his(S, dt, m) {
      // la conduzione: dal nodo del seno l'impulso va al nodo atrioventricolare e li' si ferma un attimo (il ritardo AV); poi scende
      // nel fascio di His, si divide nelle due branche e si apre a ventaglio nelle fibre del Purkinje. Ogni tratto, quando ci passa l'impulso, scotta
      if (!ogni(m, dt, 't', .3, tra(S, 1.75, 1.35))) return;
      const hx = limita(S.px + caso(S, -10, 10), 36, AW - 36), sa = [hx - 30, 6], av = [hx, 20], hb = [hx, 33], sx = [hx - 26, 50], dx = [hx + 26, 50];
      const v = tra(S, 120, 150), ritardo = tra(S, .32, .26), att = .45, L = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) / v;
      const tratto = (a, b, t) => S.linea(a[0], a[1], b[0], b[1], att + t, L(a, b) + .22, { col: 'ecg' });
      let t = 0;
      tratto(sa, av, t); t += L(sa, av);
      S.dopo(att + t, () => { S.sprizza(av[0], av[1], 5, '#7CFF8A', 30); });
      t += ritardo; tratto(av, hb, t); t += L(av, hb);
      tratto(hb, sx, t); tratto(hb, dx, t); t += L(hb, sx);
      [[sx, -1], [dx, 1]].forEach(([p, l]) => [[p[0] + l * 24, 34], [p[0] + l * 22, AH + 2], [p[0] - l * 8, AH + 2]].forEach(q => tratto(p, [limita(q[0], -2, AW + 2), q[1]], t)));
    },
    torsione_di_punta(S, dt, m) {
      // torsione di punta: il tracciato corre di lato avvolgendosi attorno alla linea di base, con punte che crescono e calano a fuso.
      // Quando il fuso e' largo si sta in alto o in basso; dove si stringe si passa dall'altra parte
      if (m.da == null) { m.da = segno(S); m.y0 = AH / 2; m.t = -tra(S, .6, .45); m.prec = null; S.linea(0, m.y0, AW, m.y0, -m.t, 0, {}); }
      m.t += dt; if (m.t < 0) return;
      if (!ogni(m, dt, 's', 0, .04)) return;
      const v = tra(S, 46, 56), A = tra(S, 12, 15.5) * Math.abs(Math.sin(m.t * Math.PI / tra(S, 1.5, 1.3))), y = m.y0 + A * Math.sin(m.t * TAU / tra(S, .42, .34)), x = m.da < 0 ? -2 : AW + 2;
      const p = m.prec;
      const nuovo = S.spara({ forma: 'linea', col: 'ecg', x1: x, y1: y, x2: p && vivo(S, p) ? p.x1 : x, y2: p && vivo(S, p) ? p.y1 : y, sp: 1.2, resta: 1, duro: 1, calmo: 1, vita: (AW + 10) / v,
        fa(o, dt) { const k = -m.da * v * dt; o.x1 += k; o.x2 += k; } });
      m.prec = nuovo;
    },
    insufficienza_mitralica(S, dt, m) {
      // la valvola mitrale: in diastole i lembi si aprono e il sangue scende nel ventricolo; in sistole si chiudono, ma la valvola insufficiente
      // perde: un getto di rigurgito risale nell'atrio. Accanto la tricuspide, sana, si apre e si chiude con lei
      const yv = m.yv || (m.yv = Math.round(limita(S.py, 20, AH - 20)));
      if (!m.muro) {
        m.xm = AW * .62 + caso(S, -6, 6); m.xt = AW * .3 + caso(S, -6, 6); m.fase = 0; m.t = 0;
        m.muro = S.spara({ forma: 'muro', col: 'muscolo', x: AW / 2, y: yv, vy: 0, h: 5, buchi: [[m.xm, 0], [m.xt, 0]], resta: 1, duro: 1, attesa: .6 });
      }
      const dia = tra(S, .85, .7), sis = tra(S, .6, .5); m.t += dt;
      const L = m.fase === 0 ? Math.min(1, m.t / .15) : Math.max(0, 1 - m.t / .1);
      m.muro.buchi[0][1] = 17 * L; m.muro.buchi[1][1] = 15 * L; m.muro.y = yv + (m.fase === 1 ? 4 * Math.sin(Math.min(1, m.t / sis) * Math.PI) : 0);
      if (m.fase === 0) {
        if (ogni(m, dt, 'g', .1, tra(S, .15, .1))) { const b = S.rnd() < .6 ? m.xm : m.xt; S.spara({ s: 'goccia_c', x: b + caso(S, -3, 3), y: -4, vy: tra(S, 52, 64), r: 2.1, fa(o) { if (Math.abs(o.y - m.muro.y) < 3 && m.fase === 1) return true; if (o.y > m.muro.y + 3 && !o.dentro) { o.dentro = 1; o.vx = caso(S, -34, 34); } } }); }
        if (m.t > dia) { m.fase = 1; m.t = 0; }
      } else {
        if (m.t < .05 && !m.spruzzo) { m.spruzzo = 1; const b = S.rnd() * Math.PI; for (let i = 0; i < 5; i++) { const a = b + i * Math.PI / 4, w = tra(S, 40, 50); S.spara({ s: 'goccia_c', x: (m.xm + m.xt) / 2, y: m.muro.y + 12, vx: Math.cos(a) * w, vy: Math.abs(Math.sin(a)) * w * .7 + 6, r: 2.1 }); } }
        if (m.t > .3) m.spruzzo = 0;
        if (m.t < .3 && ogni(m, dt, 'j', 0, .07)) { const a = -Math.PI / 2 + caso(S, -.5, .5) + (S.px < m.xm ? -.25 : .25), w = tra(S, 56, 70); S.spara({ s: 'goccia_c', x: m.xm, y: yv - 3, vx: Math.cos(a) * w, vy: Math.sin(a) * w, r: 2.1 }); }
        if (m.t > sis) { m.fase = 0; m.t = 0; }
      }
    }
  });

  /* ---------- Nefrologia ---------- */
  nuove('nefrologia', {
    albumina: ['.ggg.', 'ggogg', 'ggggG', '.GGG.'],
    globulo_r: ['.rrr.', 'rrorr', 'rrrrR', '.RRR.'],
    urea: ['w.w', '.w.'],
    glucosio: ['.c.', 'ccc', '.c.'],
    rene: ['.###.', '####.', '###..', '####.', '.###.'],
    angiotensinogeno: ['.aaaa.', 'aaoaaa', 'aaaaaa', 'aaaaaA', '.AAAA.'],
    renina: ['.m.', 'mom', '.m.'],
    angiotensina1: ['.aa.', 'aoaa', '.aa.'],
    angiotensina2: ['.r.', 'ror', '.r.'],
    sglt: { f: [['b.b', 'b.b', 'bbb'], ['bcb', 'bcb', 'bbb']] },
    glucosio_t: ['.cc.', 'cocc', 'cccC', '.CC.']
  }, {
    glomerulo(S, dt, m) {
      // il glomerulo filtra: dal gomitolo di capillari escono in ogni direzione acqua, glucosio e urea (piccoli); albumina e globuli rossi
      // (grossi) restano dentro la capsula di Bowman e ci rimbalzano. Piu' avanti la barriera cede e qualche albumina scappa (proteinuria)
      if (!m.c) {
        m.c = { x: S.px < AW / 2 ? AW * .72 : AW * .28, y: AH / 2, vx: (S.px < AW / 2 ? -1 : 1) * tra(S, 6, 9) };
        for (let k = 0; k < 18; k++) S.spara({ forma: 'linea', tenue: 1, innocuo: 1, resta: 1, x1: 0, y1: 0, x2: 0, y2: 0, sp: 1, k,
          fa(o) { const a1 = o.k * TAU / 18, a2 = a1 + TAU / 18 * .7; o.x1 = m.c.x + Math.cos(a1) * 17; o.y1 = m.c.y + Math.sin(a1) * 17; o.x2 = m.c.x + Math.cos(a2) * 17; o.y2 = m.c.y + Math.sin(a2) * 17; } });
        for (let k = 0; k < 4; k++) { const a = S.rnd() * TAU, v = tra(S, 22, 30);
          S.spara({ s: k % 2 ? 'albumina' : 'globulo_r', x: m.c.x, y: m.c.y, r: 2.8, resta: 1, attesa: .5, rx: 0, ry: 0, wx: Math.cos(a) * v, wy: Math.sin(a) * v,
            fa(o, dt) { if (o.fuga) return; o.rx += o.wx * dt; o.ry += o.wy * dt; const L = Math.hypot(o.rx, o.ry); if (L > 13.5) { const nx = o.rx / L, ny = o.ry / L, p = o.wx * nx + o.wy * ny; if (p > 0) { o.wx -= 2 * p * nx; o.wy -= 2 * p * ny; } } o.x = m.c.x + o.rx; o.y = m.c.y + o.ry; o.vx = 0; o.vy = 0; } }); }
      }
      m.c.x += m.c.vx * dt; if (m.c.x < 24 && m.c.vx < 0 || m.c.x > AW - 24 && m.c.vx > 0) m.c.vx = -m.c.vx;
      if (S.f > .5 && ogni(m, dt, 'p', 1.6, 2.0)) { const al = S.colpi.find(o => o.s === 'albumina' && !o.fuga); if (al) { al.fuga = 1; al.resta = 0; al.lamp = 1; const d = mira(S, al.x, al.y, 36); al.vx = d.vx; al.vy = d.vy; } }
      if (!ogni(m, dt, 't', .4, tra(S, .48, .34))) return;
      const b = S.rnd() * TAU, v = tra(S, 36, 46);
      for (let i = 0; i < 5; i++) { const a = b + i * TAU / 5 + caso(S, -.2, .2); S.spara({ s: i % 2 ? 'urea' : 'glucosio', x: m.c.x + Math.cos(a) * 4, y: m.c.y + Math.sin(a) * 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.8 }); }
    },
    renina_angiotensina(S, dt, m) {
      // il sistema renina-angiotensina: l'angiotensinogeno (grosso, lento) arriva dal fegato, da sinistra; la renina, sparata dal rene (in basso),
      // lo taglia in angiotensina I, che sale ai polmoni; li' l'ACE ne fa angiotensina II, che stringe i vasi: le pareti in alto e in basso si chiudono
      if (!m.su) {
        m.su = 1; m.stretta = 0;
        [-1, 1].forEach(l => S.spara({ forma: 'rett', col: 'muscolo', x: AW / 2, y: l < 0 ? 0 : AH, w: AW, h: .1, resta: 1, duro: 1, fa(o) { o.h = Math.max(.1, m.stretta * tra(S, 20, 24) * 2); } }));
        m.rene = S.spara({ s: 'rene', x: AW / 2, y: AH - 4, r: 3, innocuo: 1, resta: 1 });
      }
      if (m.tst != null) { m.tst += dt; const t = m.tst; m.stretta = t < .25 ? t / .25 : t < 1.15 ? 1 : t < 1.55 ? 1 - (t - 1.15) / .4 : 0; if (t > 1.6) m.tst = null; }
      m.rene.x += limita(S.px - m.rene.x, -1, 1) * 14 * dt;
      if (ogni(m, dt, 'a', .2, tra(S, 1.0, .75))) S.spara({ s: 'angiotensinogeno', x: -6, y: caso(S, 16, AH - 20), vx: tra(S, 16, 22), r: 3.4, ag: 1 });
      if (!ogni(m, dt, 'r', .6, tra(S, .65, .48))) return;
      let best = null, bd = 1e9; S.colpi.forEach(o => { if (o.ag === 1 && o.x > 4) { const d = Math.hypot(o.x - m.rene.x, o.y - m.rene.y); if (d < bd) { bd = d; best = o; } } });
      const d = versoDi(m.rene.x, m.rene.y - 3, best ? best.x + best.vx * .4 : S.px, best ? best.y : S.py, tra(S, 56, 70));
      S.spara({ s: 'renina', x: m.rene.x, y: m.rene.y - 3, vx: d.vx, vy: d.vy, r: 1.9,
        fa(o) {
          for (const q of S.colpi) if (q.ag === 1 && Math.hypot(q.x - o.x, q.y - o.y) < 5) {
            q.ag = 2; q.s = 'angiotensina1'; q.r = 2.4; q.vx = caso(S, -6, 6); q.vy = -tra(S, 30, 38); S.sprizza(q.x, q.y, 4, null, 30);
            q.fa = q2 => { if (q2.y > 9) return; q2.s = 'angiotensina2'; S.sprizza(q2.x, q2.y, 6, '#FF6B6B', 40); [-.8, -.4, 0, .4, .8].forEach(e => S.spara({ s: 'angiotensina2', x: q2.x, y: q2.y, vx: Math.sin(e) * 55, vy: Math.cos(e) * 55, r: 1.9 })); if (m.tst == null) m.tst = 0; return true; };
            return true;
          }
        } });
    },
    soglia_renale(S, dt, m) {
      // la soglia renale del glucosio: il filtrato scorre nel tubulo e i trasportatori (SGLT2) sulle pareti riassorbono il glucosio,
      // ma ognuno al massimo uno ogni tanto (il trasporto massimo); la glicemia sale, e quello che avanza tira dritto: glicosuria
      if (!m.tr) { m.tr = []; m.d = segno(S); m.t0 = 0; for (let k = 0; k < 6; k++) [5, AH - 5].forEach(y => m.tr.push(S.spara({ s: 'sglt', q: 0, x: 10 + k * 20, y, r: 2, innocuo: 1, resta: 1, pronto: 0 }))); }
      m.t0 += dt; m.tr.forEach(o => { o.pronto -= dt; o.q = o.pronto > 0 ? 1 : 0; });
      const carico = Math.min(1, .35 + m.t0 / 6);
      if (!ogni(m, dt, 't', .2, tra(S, .3, .22) / (.5 + carico))) return;
      S.spara({ s: 'glucosio_t', x: m.d > 0 ? -5 : AW + 5, y: caso(S, 12, AH - 12), vx: m.d * tra(S, 34, 42), r: 2.2,
        fa(o) {
          if (o.preso) return;
          let t = null; m.tr.forEach(q => { if (q.pronto <= 0 && Math.abs(q.x - o.x) < 4 && (!t || Math.abs(q.y - o.y) < Math.abs(t.y - o.y))) t = q; });
          if (t) { t.pronto = tra(S, 1.6, 2.0); o.preso = 1; o.vx = 0; o.vy = (t.y < AH / 2 ? -1 : 1) * tra(S, 46, 56); o.lamp = 1; }
        } });
    }
  });

  /* ---------- Ortopedia ---------- */
  nuove('ortopedia', {
    menisco: ['.www.', 'ww.ww'],
    topo: ['.ww.', 'wowW', '.WW.']
  }, {
    cassetto_anteriore(S, dt, m) {
      // il cassetto anteriore: il femore in alto, la tibia in basso; col crociato rotto la tibia scivola avanti e indietro sotto il femore,
      // e quando si carica il peso lo spazio articolare si stringe. Nello spazio rimbalza un frammento di menisco
      if (!m.su) {
        m.su = 1; m.t = 0; m.carico = 0; m.T = tra(S, 1.7, 1.35); m.A = tra(S, 24, 30);
        S.spara({ forma: 'rett', col: 'gesso', x: AW / 2, y: 9, w: 66, h: 18, resta: 1, duro: 1, attesa: .7, sempre: 1, fa(o) { const h = 18 + m.carico * 7; o.h = h; o.y = h / 2; } });
        S.spara({ forma: 'rett', col: 'gesso', x: AW / 2, y: AH - 9, w: 66, h: 18, resta: 1, duro: 1, attesa: .7, sempre: 1, fa(o) { o.x = AW / 2 + Math.sin(m.t * TAU / m.T) * m.A; } });
        S.spara({ s: 'menisco', x: AW / 2, y: AH / 2, vx: segno(S) * tra(S, 40, 52), vy: caso(S, -12, 12), r: 2.2, resta: 1, attesa: .7,
          fa(o) { const alto = 18 + m.carico * 7 + 4, basso = AH - 22; if (o.y < alto && o.vy < 0) o.vy = -o.vy; if (o.y > basso && o.vy > 0) o.vy = -o.vy; if ((o.x < 4 && o.vx < 0) || (o.x > AW - 4 && o.vx > 0)) o.vx = -o.vx; } });
      }
      m.t += dt;
      if (m.tc != null) { m.tc += dt; m.carico = m.tc < .2 ? m.tc / .2 : m.tc < .75 ? 1 : Math.max(0, 1 - (m.tc - .75) / .3); if (m.tc > 1.1) m.tc = null; }
      if (ogni(m, dt, 'c', 1.2, tra(S, 1.9, 1.4))) { S.linea(AW / 2 - 33, 26, AW / 2 + 33, 26, .45, 0, {}); S.dopo(.45, () => { m.tc = 0; }); }
    },
    artrosi(S, dt, m) {
      // l'artrosi: lo spazio articolare si stringe dove si carica di piu' (al centro); dai margini spuntano gli osteofiti, a becco,
      // e qualche frammento di cartilagine (il «topo articolare») si stacca e rimbalza nello spazio
      if (!m.su) {
        m.su = 1; m.t = 0;
        for (let k = 0; k < 15; k++) [-1, 1].forEach(l => {
          const x = 4 + k * 8, centro = Math.exp(-Math.pow((x - AW / 2) / 26, 2));
          S.spara({ forma: 'rett', col: 'gesso', x, y: l < 0 ? 0 : AH, w: 8, h: 10, resta: 1, duro: 1, attesa: .6, sempre: 1, fa(o) { o.h = (5 + centro * Math.min(1, m.t / 3.5) * tra(S, 15, 19)) * 2; } });
        });
      }
      m.t += dt;
      if (ogni(m, dt, 'o', .7, tra(S, .8, .58))) {
        const su = S.rnd() < .5, lato = segno(S), y = su ? caso(S, 9, 18) : caso(S, AH - 18, AH - 9), x0 = lato < 0 ? 0 : AW, L = tra(S, 34, 46);
        S.linea(x0, y, x0 - lato * L, y + (su ? 4 : -4), .45, 1.6, { col: 'gesso', sp: 1.6 });
      }
      if (ogni(m, dt, 'f', 1.0, tra(S, 1.2, .85))) S.spara({ s: 'topo', x: AW / 2 + caso(S, -20, 20), y: AH / 2, vx: segno(S) * tra(S, 42, 54), vy: segno(S) * tra(S, 22, 32), r: 2.2, rimb: 6, attesa: .4 });
    },
    fissatore_esterno(S, dt, m) {
      // il fissatore esterno: le fiches entrano a coppie, due per frammento d'osso, avvitandosi da un bordo all'altro;
      // poi la barra esterna le collega. Si resta nelle corsie tra un chiodo e l'altro finche' non le tolgono
      if (!ogni(m, dt, 't', .2, tra(S, 2.5, 2.05))) return;
      const su = S.rnd() < .5, vive = tra(S, 1.6, 1.9), v = tra(S, 100, 125), att = tra(S, .5, .4), passo = tra(S, 19, 17);
      const x1 = limita(S.px + caso(S, -5, 5), 10, AW - 10 - passo);
      let x2 = limita(x1 + passo * caso(S, 2.4, 3) * (x1 > AW / 2 ? -1 : 1), 8, AW - 8 - passo);
      if (Math.abs(x2 - x1) < passo * 1.6) x2 = x1 > AW / 2 ? 8 : AW - 8 - passo;
      const y0 = su ? -2 : AH + 2, y1 = su ? AH + 2 : -2; let k = 0;
      [x1, x1 + passo, x2, x2 + passo].forEach(x => {
        const rit = att + (k++) * .16;
        S.linea(x, y0, x, y1, rit, 0, {});
        const f = S.linea(x, y0, x, y0, rit, vive + AH / v, { col: 'lama', sp: 1.3 });
        f.fa = (o, dt) => { const y = o.y2 + (su ? 1 : -1) * v * dt; o.y2 = su ? Math.min(y, y1) : Math.max(y, y1); };
      });
      const yb = su ? 3 : AH - 3; S.linea(Math.min(x1, x2) - 2, yb, Math.max(x1, x2) + passo + 2, yb, att + .7, vive, { col: 'lama', sp: 1.6 });
    }
  });

  /* ---------- Pneumologia ---------- */
  nuove('pneumologia', {
    bollicina: ['.c.', 'c.c', '.c.'],
    gocciolina_p: ['.c.', 'ccc', '.C.']
  }, {
    laplace(S, dt, m) {
      // la legge di Laplace (P = 2T/r): senza surfattante l'alveolo piccolo si svuota in quello grande. Il piccolo collassa,
      // l'aria passa a bolle lungo il bronchiolo, il grande si gonfia troppo e scoppia
      if (!ogni(m, dt, 't', .3, tra(S, 2.6, 2.15))) return;
      const coppie = 2;
      for (let c = 0; c < coppie; c++) {
        const a = lontano(S, 22, 12, 10), b = lontano(S, 14, 14, 12);
        if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 26) continue;
        S.linea(a[0], a[1], b[0], b[1], 0, 2.4, { tenue: 1, innocuo: 1 });
        S.spara({ forma: 'alveolo', col: 'alveolo', x: a[0], y: a[1], r: 4.5, R: 6, attesa: .6, resta: 1, duro: 1, vita: 2.2, fa(o, dt) { if (o.viva > .4) o.r = Math.max(.6, o.r - 3.2 * dt); } });
        S.spara({ forma: 'alveolo', col: 'alveolo', x: b[0], y: b[1], r: 8, R: 9, attesa: .6, resta: 1, duro: 1, vita: 1.75, fa(o, dt) { if (o.viva > .4) o.r = Math.min(13, o.r + 3.2 * dt); },
          fine(o, S) { anello(S, o.x, o.y, 12, tra(S, 40, 50), S.rnd() * TAU, { s: 'bollicina', r: 2 }); } });
        for (let i = 0; i < 4; i++) S.dopo(.95 + i * .22, () => percorre(S, [[a[0], a[1]], [b[0], b[1]]], tra(S, 50, 62), { s: 'bollicina', r: 1.9, ferma: 1 }));
      }
    },
    pneumotorace(S, dt, m) {
      // il pneumotorace iperteso: a ogni inspirazione l'aria entra nella pleura da una valvola a senso unico e non esce piu';
      // la bolla cresce a scatti e spinge il mediastino dall'altra parte. Poi l'ago la decomprime, e si ricomincia dall'altro lato
      if (!m.su) {
        m.su = 1; m.l = segno(S); m.r = 0; m.n = 0; m.t = 0;
        S.spara({ forma: 'zona', col: 'eco', x: -6, y: AH / 2, r: .1, R: 1, resta: 1, duro: 1, fa(o) { o.x = m.l < 0 ? -6 : AW + 6; o.r = Math.max(.1, m.r); } });
        S.spara({ forma: 'lama', col: 'muscolo', x: AW / 2, y: AH / 2, w: 4, buchi: [[AH / 2, 16]], resta: 1, duro: 1, attesa: .6, sempre: 1,
          fa(o) { o.x = AW / 2 - m.l * Math.min(24, m.r * .55); o.vx = 0; o.buchi[0][0] = AH / 2 + Math.sin(m.t * 1.3) * 16; } });
      }
      m.t += dt;
      if (m.dec) { m.r = Math.max(0, m.r - 60 * dt); S.vento = -m.l * .8; if (m.r <= 0) { m.dec = 0; m.l = -m.l; m.n = 0; } return; }
      if (m.ago || !ogni(m, dt, 'i', .5, tra(S, .72, .58))) return;
      if (m.n < 5) {
        m.n++; const rr = m.r + tra(S, 8, 9.5), x = m.l < 0 ? -6 : AW + 6;
        S.spara({ forma: 'zona', finta: 1, x, y: AH / 2, r: rr, R: rr, attesa: .35, avv: 1 });
        S.dopo(.35, () => { m.r = rr; S.sprizza(m.l < 0 ? 2 : AW - 2, AH / 2, 5, null, 40); });
      } else {
        // l'ago nel secondo spazio intercostale, sulla linea emiclaveare
        m.ago = 1; S.spara({ forma: 'ago', col: 'lama', x: m.l < 0 ? -6 : AW + 6, y: 10, vx: -m.l * 70, vy: 10, r: 2.2 });
        S.dopo(.5, () => { m.dec = 1; m.ago = 0; });
      }
    },
    versamento_pleurico(S, dt, m) {
      // il versamento pleurico: il liquido si raccoglie in basso e sale, piu' alto ai lati che al centro (il menisco, la linea di Damoiseau);
      // ogni tanto la toracentesi: l'ago entra di lato e il livello scende di colpo, poi risale
      if (!m.su) {
        m.su = 1; m.h = 4; m.t = 0;
        for (let k = 0; k < 15; k++) { const x = 4 + k * 8, men = Math.pow((x - AW / 2) / (AW / 2), 2);
          S.spara({ forma: 'rett', col: 'eco', x, y: AH, w: 8, h: 2, resta: 1, duro: 1, fa(o) { o.h = Math.max(1, m.h + men * tra(S, 14, 17) + Math.sin(m.t * 3 + x * .12) * 1.2) * 2; } }); }
      }
      m.t += dt; m.h = Math.min(tra(S, 24, 28), m.h + tra(S, 5.5, 7) * dt);
      if (ogni(m, dt, 'a', 1.6, tra(S, 2.0, 1.6))) {
        const l = segno(S), y = limita(S.py, 8, AH - m.h - 6); S.linea(l < 0 ? 0 : AW, y, l < 0 ? AW : 0, y, .45, 0, {}); S.spara({ forma: 'ago', col: 'lama', x: l < 0 ? -6 : AW + 6, y, vx: -l * tra(S, 80, 96), r: 2.2, attesa: .45 });
        S.dopo(.9, () => { m.h = Math.max(3, m.h - 11); S.sprizza(AW / 2, AH - 4, 6, null, 30); });
      }
      if (ogni(m, dt, 'g', .4, tra(S, .36, .25))) S.spara({ s: 'gocciolina_p', x: S.rnd() < .5 ? limita(S.px + caso(S, -10, 10), 6, AW - 6) : caso(S, 6, AW - 6), y: -4, vy: tra(S, 36, 46), r: 2, fa(o) { if (o.y > AH - m.h - 2) return true; } });
    }
  });

  /* ---------- Gastroenterologia ---------- */
  nuove('gastroenterologia', {
    nutriente: ['.y.', 'yoy', '.y.'],
    helico: { f: [['##..##', '..##..'], ['..##..', '##..##']] },
    acido_g: ['.y.', 'yYy', '.y.'],
    tripsinogeno: ['.eee.', 'eeeee', 'eeEee', '.eee.'],
    tripsina: ['.rrr.', 'rrorr', 'rrRrr', '.rrr.']
  }, {
    villi(S, dt, m) {
      // i villi intestinali: dita che spuntano dal fondo (e, piu' avanti, dalla volta), ondeggiano e si contraggono a ritmo;
      // i nutrienti del lume vengono tirati verso le loro punte, sempre piu' svelti
      if (!m.su) {
        m.su = 1; m.t = 0;
        const fila = (l, x0) => { for (let x = x0; x < AW; x += 15) S.spara({ forma: 'rett', col: 'muscolo', x, y: 0, w: 5, h: 1, resta: 1, duro: 1, attesa: .6, sempre: 1, x0: x, l,
          fa(o) { const L = tra(S, 18, 22) + 3 * Math.sin(m.t * 1.4 + o.x0 * .05); o.h = L; o.y = o.l < 0 ? L / 2 : AH - L / 2; o.x = o.x0 + 3 * Math.sin(m.t * 2.2 + o.x0 * .09); o.punta = o.l < 0 ? L : AH - L; } }); };
        fila(1, 7); if (S.f > .35) fila(-1, 14.5);
      }
      m.t += dt;
      if (!ogni(m, dt, 'n', .4, tra(S, .24, .16))) return;
      const villi = S.colpi.filter(o => o.punta != null); if (!villi.length) return;
      const p = S.rnd() < .5 ? [limita(S.px + caso(S, -12, 12), 6, AW - 6), limita(S.py + caso(S, -8, 8), 16, AH - 16)] : [caso(S, 6, AW - 6), caso(S, 20, AH - 20)];
      let best = villi[0], bd = 1e9; villi.forEach(o => { const d = Math.hypot(o.x - p[0], o.punta - p[1]); if (d < bd) { bd = d; best = o; } });
      S.spara({ s: 'nutriente', x: p[0], y: p[1], r: 1.9, attesa: .35, w: 6,
        fa(o, dt) { o.w += 95 * dt; const dx = best.x - o.x, dy = best.punta - o.y, L = Math.hypot(dx, dy); if (L < 3) return true; o.vx = dx / L * o.w; o.vy = dy / L * o.w; } });
    },
    helicobacter(S, dt, m) {
      // Helicobacter pylori nuota a cavatappi nel muco verso il viso e con l'ureasi si fa attorno una nuvola d'ammoniaca che lo protegge
      // dall'acido; l'acido gastrico piove dall'alto e nella nuvola si spegne
      m.h = (m.h || []).filter(o => vivo(S, o));
      if (m.h.length < (S.f > .55 ? 3 : 2) && ogni(m, dt, 'n', .2, .9)) {
        const da = daFuori(S.px, S.py, S.rnd() * TAU);
        m.h.push(S.spara({ s: 'helico', x: da.x, y: da.y, r: 2.4, resta: 1, f: S.rnd() * TAU, bx: da.x, by: da.y, v: tra(S, 20, 26), giro: 8,
          fa(o, dt) {
            const dx = S.px - o.bx, dy = S.py - o.by, L = Math.hypot(dx, dy) || 1; o.bx += dx / L * o.v * dt; o.by += dy / L * o.v * dt; o.f += dt * 11;
            const w = Math.sin(o.f) * 5; porta(o, o.bx - dy / L * w, o.by + dx / L * w, dt);
            if (!o.t1 || (o.t1 -= dt) <= 0) { o.t1 = tra(S, 1.5, 1.15); S.spara({ forma: 'zona', col: 'acido', x: o.x, y: o.y, r: 2, R: 8, cresce: .5, attesa: .3, vita: 1.0, resta: 1, duro: 1 }); }
          } }));
      }
      if (ogni(m, dt, 'a', .5, tra(S, .3, .22))) S.spara({ s: 'acido_g', x: caso(S, 4, AW - 4), y: -4, vy: tra(S, 40, 50), r: 1.8,
        fa(o) { for (const q of S.colpi) if (q.forma === 'zona' && q.col === 'acido' && !(q.attesa > 0) && Math.hypot(q.x - o.x, q.y - o.y) < q.r) { S.sprizza(o.x, o.y, 3, null, 20); return true; } } });
    },
    tripsina(S, dt, m) {
      // l'attivazione degli enzimi pancreatici: i tripsinogeni (grigi) galleggiano innocui; l'enterochinasi, sull'orletto in basso, ne attiva uno,
      // e la tripsina attiva gli altri a catena: ognuno si accende, scatta verso il prossimo e, finita la catena, punta al viso
      const inattivi = () => S.colpi.filter(o => o.zim && !o.att);
      if (inattivi().length < 9 && ogni(m, dt, 'z', .05, .2)) { const p = lontano(S, 16, 6, 6); S.spara({ s: 'tripsinogeno', x: p[0], y: p[1], r: 2.4, innocuo: 1, alfa: .5, zim: 1, resta: 1, vx: caso(S, -6, 6), vy: caso(S, -6, 6), rimb: 99 }); }
      if (!ogni(m, dt, 't', .9, tra(S, 1.6, 1.25))) return;
      const lista = inattivi(); if (!lista.length) return;
      const attiva = (o, k) => {
        o.att = 1; o.innocuo = false; o.alfa = 1; o.s = 'tripsina'; o.lamp = 1; o.rimb = 0; o.resta = 0; o.vx = 0; o.vy = 0; o.vita = 3;
        S.dopo(.25, () => {
          if (!vivo(S, o)) return; o.lamp = 0;
          let t = null, bd = 1e9; inattivi().forEach(q => { const d = Math.hypot(q.x - o.x, q.y - o.y); if (d < bd) { bd = d; t = q; } });
          const v = tra(S, 52, 64);
          if (t && k < (S.f > .55 ? 5 : 4)) { t.att = .5; o.fa = (o, dt) => { const dx = t.x - o.x, dy = t.y - o.y, L = Math.hypot(dx, dy); if (L < 5 || !vivo(S, t)) { o.fa = null; const d = mira(S, o.x, o.y, v * .8); o.vx = d.vx; o.vy = d.vy; if (vivo(S, t)) attiva(t, k + 1); return; } o.vx = dx / L * v; o.vy = dy / L * v; }; }
          else { const d = mira(S, o.x, o.y, v); o.vx = d.vx; o.vy = d.vy; }
        });
      };
      const primo = lista.reduce((b, o) => (o.y > b.y ? o : b), lista[0]);
      S.sprizza(primo.x, AH - 2, 6, '#7CE38A', 40);
      attiva(primo, 0);
    }
  });

  /* ---------- Dermatologia ---------- */
  nuove('dermatologia', {
    cheratinocita: ['.www.', 'wwWww', '.www.'],
    squama: ['wwwww', 'WWWWW'],
    vescicola: ['.c.', 'coc', '.c.']
  }, {
    psoriasi(S, dt, m) {
      // la psoriasi: i cheratinociti salgono dallo strato basale (in fondo) alla superficie in pochi giorni invece che in un mese, svelti,
      // a colonne; in alto si ammucchiano in placche, e la placca piena si stacca a squame che ricadono ondeggiando (sotto, il puntino di sangue)
      if (!m.pl) m.pl = {};
      if (!ogni(m, dt, 't', .2, tra(S, .24, .16))) return;
      const col = limita(Math.round((S.rnd() < .5 ? S.px + caso(S, -16, 16) : caso(S, 6, AW - 6)) / 12) * 12, 12, AW - 12);
      S.spara({ s: 'cheratinocita', x: col, y: AH + 4, vy: -tra(S, 46, 58), r: 2.2,
        fa(o) {
          const n = m.pl[col] || 0, cima = 5 + n * 4.5; if (o.y > cima) return;
          m.pl[col] = n + 1; o.vy = 0; o.y = cima; o.fa = null; o.resta = 1; o.duro = 1; o.placca = col; o.s = 'squama';
          if (m.pl[col] >= 4) {
            m.pl[col] = 0;
            S.colpi.forEach(q => { if (q.placca === col && !q.cade) { q.cade = 1; q.resta = 0; q.duro = 0; q.vy = tra(S, 20, 28); q.f0 = S.rnd() * TAU; q.fa = q2 => { q2.vx = Math.sin(q2.eta * 5 + q2.f0) * 16; }; } });
            S.zona(col, 6, 2, 0, .5, { col: 'coagulo' });
          }
        } });
    },
    herpes_zoster(S, dt, m) {
      // l'herpes zoster segue un dermatomo: una fascia obliqua da un lato solo, che parte dalla linea mediana e non la passa mai;
      // prima il dolore (la fascia tratteggiata), poi le vescicole spuntano lungo il nervo, dal centro verso il fianco, e scoppiano
      if (!ogni(m, dt, 't', .3, tra(S, 1.9, 1.45))) return;
      const lato = S.rnd() < .7 ? (S.px < AW / 2 ? -1 : 1) : segno(S), att = tra(S, .75, .6), cala = tra(S, 10, 14), x0 = AW / 2, x1 = lato < 0 ? 2 : AW - 2;
      const fascia = y0 => {
        S.linea(x0, y0 - 4.5, x1, y0 + cala - 4.5, att, 0, {}); S.linea(x0, y0 + 4.5, x1, y0 + cala + 4.5, att, 0, {});
        for (let i = 0; i < 9; i++) { const u = (i + .5) / 9; S.zona(x0 + (x1 - x0) * u, y0 + cala * u + caso(S, -2, 2), 3.6, att + u * .5, .75, { col: 'pomfo' }); }
        S.dopo(att + .9, () => { for (let i = 0; i < 4; i++) { const u = S.rnd(), x = x0 + (x1 - x0) * u, y = y0 + cala * u, d = mira(S, x, y, tra(S, 34, 44)); S.spara({ s: 'vescicola', x, y, vx: d.vx, vy: d.vy, r: 1.8 }); } });
      };
      const y0 = limita(S.py + caso(S, -10, 10) - cala / 2, 8, AH - cala - 8);
      S.linea(x0, 0, x0, AH, 0, att + 1.3, { tenue: 1, innocuo: 1 });
      fascia(y0);
      if (S.f > .6 && S.rnd() < .5) fascia(y0 + (y0 < AH / 2 ? 17 : -17));
    },
    koebner(S, dt, m) {
      // il fenomeno di Koebner: dove la pelle e' stata graffiata spuntano nuove lesioni. Qui il graffio e' la strada fatta dal viso:
      // un attimo dopo ci spuntano le placche (e chi sta fermo se le ritrova sotto). Ogni tanto un graffio vero attraversa il riquadro
      if (!m.ult) m.ult = [S.px, S.py];
      if (Math.hypot(S.px - m.ult[0], S.py - m.ult[1]) > 6.5 || ogni(m, dt, 'fermo', .6, .6)) { m.ult = [S.px, S.py]; S.zona(S.px, S.py, 2.6, tra(S, 1.0, .8), tra(S, 1.0, 1.3), { col: 'pomfo' }); }
      if (ogni(m, dt, 'g', 1.2, tra(S, 1.5, 1.1))) {
        const a = S.rnd() * Math.PI, p0 = daFuori(S.px, S.py, a), p1 = daFuori(S.px, S.py, a + Math.PI), att = tra(S, .6, .45);
        S.linea(p0.x, p0.y, p1.x, p1.y, att, 0, {});
        const n = Math.floor(Math.hypot(p1.x - p0.x, p1.y - p0.y) / 7);
        for (let i = 1; i < n; i++) { const u = i / n; S.zona(p0.x + (p1.x - p0.x) * u, p0.y + (p1.y - p0.y) * u, 2.6, att + .25 + u * .3, .9, { col: 'pomfo' }); }
      }
    }
  });

  /* ---------- Reumatologia ---------- */
  nuove('reumatologia', {
    occhio: ['.wwwww.', 'wwbbbww', 'wbbkbbw', 'wwbbbww', '.wwwww.'],
    lacrima: ['.c.', 'ccc', 'cCc', '.c.'],
    getto: ['.g.', 'ggg', '.G.']
  }, {
    eritema_a_farfalla(S, dt, m) {
      // l'eritema a farfalla del lupus: due ali simmetriche sulle guance, che risparmiano il naso e i solchi naso-labiali;
      // la farfalla compare, poi batte le ali (si allarga e si richiude) e se ne va
      if (!ogni(m, dt, 't', .3, tra(S, 1.8, 1.45))) return;
      const cx = limita(S.px - segno(S) * caso(S, 14, 22), 40, AW - 40), cy = limita(S.py + caso(S, -4, 4), 20, AH - 22), att = tra(S, .8, .65), vive = tra(S, 1.2, 1.4);
      const LOBI = [[12, -7, 4.6], [21, -10, 5.5], [30, -5, 5], [19, 1, 5], [26, 7, 4], [13, 5, 3.4]];
      [-1, 1].forEach(l => LOBI.forEach(p => S.zona(cx + l * p[0], cy + p[1], p[2], att, vive, { col: 'pomfo',
        fa(o, dt) { const b = Math.max(0, o.viva - .3), k = 1 + .45 * Math.sin(Math.min(1, b / .7) * Math.PI); porta(o, cx + l * p[0] * k, cy + p[1] * (2 - k), dt); } })));
    },
    raynaud(S, dt, m) {
      // il fenomeno di Raynaud: cinque dita dall'alto; il colore cambia in tre tempi — bianco (ischemia), blu (cianosi), rosso (riperfusione) —
      // e solo il rosso brucia: sotto un dito bianco o blu ci si puo' stare. L'onda passa da un dito all'altro, e ogni tanto la mano si sposta
      if (!m.dita) {
        m.t = 0; m.sx = 0;
        m.dita = [40, 48, 52, 48, 38].map((h, i) => S.spara({ forma: 'rett', col: 'gesso', x: 16 + i * 22, y: h / 2, w: 10, h, resta: 1, duro: 1, innocuo: 1, attesa: .5, sempre: 1, i, fase: 0,
          fa(o) {
            const T = m.T, u = ((m.t - o.i * m.passo) % T + T) % T / T, f = u < .34 ? 0 : u < .6 ? 1 : 2; o.x = 16 + o.i * 22 + m.sx;
            if (f !== o.fase) { o.fase = f; o.col = ['gesso', 'eco', 'coagulo'][f]; o.innocuo = f < 2; if (f === 2) S.sprizza(o.x, o.h, 4, '#D0484A', 30); }
          } }));
      }
      m.T = tra(S, 2.1, 1.7); m.passo = tra(S, .32, .26); m.t += dt;
      if (ogni(m, dt, 's', 2.0, 2.4)) m.sx = caso(S, -8, 8);
    },
    artrite_reattiva(S, dt, m) {
      // l'artrite reattiva e la sua triade: «non ci vedo» (congiuntivite: l'occhio in alto piange), «non riesco a urinare» (uretrite:
      // un getto che brucia, dal basso, a fontana), «non salgo le scale» (le ginocchia, ai lati, si gonfiano). Una per volta, poi insieme
      if (!m.su) {
        m.su = 1; m.t = 0; m.occhio = S.spara({ s: 'occhio', x: AW / 2, y: 5, r: 3, innocuo: 1, resta: 1 });
        m.gin = [-1, 1].map(l => S.spara({ forma: 'zona', col: 'pomfo', x: l < 0 ? -2 : AW + 2, y: AH / 2, r: 6, R: 6, resta: 1, duro: 1 }));
      }
      m.t += dt; const T = tra(S, 1.3, 1.1), giro = Math.floor(m.t / T), fase = giro % 3, insieme = S.f > .6;
      const on = k => fase === k || (insieme && (fase + 1) % 3 === k);
      m.occhio.x += limita(S.px - m.occhio.x, -1, 1) * 20 * dt;
      if (on(0) && ogni(m, dt, 'l', 0, tra(S, .24, .17))) S.spara({ s: 'lacrima', x: m.occhio.x + caso(S, -3, 3), y: 8, vx: caso(S, -8, 8), vy: 10, ay: 70, r: 2 });
      if (on(1)) {
        if (m.ug !== giro) { m.ug = giro; m.ux = limita(S.px + caso(S, -12, 12), 10, AW - 10); }
        if (ogni(m, dt, 'u', 0, .09)) S.spara({ s: 'getto', x: m.ux, y: AH + 3, vx: caso(S, -14, 14), vy: -tra(S, 72, 84), ay: 90, r: 1.9 });
      }
      m.gin.forEach(o => { const vuole = on(2) ? tra(S, 22, 28) : 8; o.r += (vuole - o.r) * Math.min(1, 3.5 * dt); });
    }
  });

  /* ---------- Organi di senso ---------- */
  nuove('organi-di-senso', {
    fosfene: ['..o..', '.oco.', 'occco', '.oco.', '..o..'],
    puntino: ['.#.', '#o#', '.#.'],
    onda: ['.c.', 'coc', '.c.']
  }, {
    macchia_cieca(S, dt, m) {
      // la macchia cieca: dove il nervo ottico lascia l'occhio non ci sono fotorecettori. Il cerchio e' segnato: i colpi che ci passano
      // sopra spariscono alla vista, ma ci sono ancora. Ogni tanto si guarda con l'altro occhio e la macchia passa dall'altra parte
      if (!m.c || ogni(m, dt, 'c', 2.4, tra(S, 2.4, 2.0))) {
        const l = m.c ? -m.l : segno(S), vive = tra(S, 2.4, 2.0); m.l = l;
        m.c = { x: AW / 2 + l * 26, y: AH / 2 - 2, r: 12 };
        S.zona(m.c.x, m.c.y, m.c.r, 0, vive, { finta: 1, innocuo: 1 });
      }
      if (!ogni(m, dt, 't', .2, tra(S, .36, .24))) return;
      const via = S.rnd() < .6, tx = via ? m.c.x : S.px, ty = via ? m.c.y : S.py, p = daFuori(tx, ty, S.rnd() * TAU), d = versoDi(p.x, p.y, S.rnd() < .5 ? S.px : tx, S.rnd() < .5 ? S.py : ty, tra(S, 40, 52)), c = m.c;
      S.spara({ s: 'fosfene', x: p.x, y: p.y, vx: d.vx, vy: d.vy, r: 2.2, fa(o) { o.nascosto = Math.hypot(o.x - c.x, o.y - c.y) < c.r; } });
    },
    nistagmo(S, dt, m) {
      // il nistagmo: tutto il campo scivola piano da una parte (la fase lenta) e poi scatta indietro di colpo (la fase rapida);
      // la direzione del nistagmo e' quella dello scatto, e ogni tanto cambia
      if (!m.su) {
        m.su = 1; m.d = segno(S); m.t = 0; m.off = 0;
        for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) S.spara({ s: 'puntino', x: i * 26.4 + (j % 2) * 13.2 - 6, y: 12 + j * 19, r: 3, resta: 1, duro: 1, attesa: .6, sempre: 1, bx: i * 26.4 + (j % 2) * 13.2, by: 12 + j * 19,
          fa(o, dt) { let x = (o.bx + m.off) % 132; if (x < 0) x += 132; porta(o, x - 6, o.by, dt); } });
      }
      m.t += dt; const lenta = tra(S, .95, .8), rapida = .08, salto = 9, u = m.t % (lenta + rapida);
      m.off += (u < lenta ? -m.d * salto / lenta : m.d * salto / rapida) * dt;
      const lampo = u > lenta - .18 && u < lenta; if (lampo !== m.lampo) { m.lampo = lampo; S.colpi.forEach(o => { if (o.s === 'puntino') o.lamp = lampo ? 1 : 0; }); }
      if (ogni(m, dt, 'cambia', 2.2, 2.2) && S.rnd() < .6) m.d = -m.d;
    },
    tonotopia(S, dt, m) {
      // la coclea srotolata: la base (a sinistra) sente gli acuti, l'apice (a destra) i gravi. Ogni suono e' un'onda che corre lungo
      // la membrana basilare, cresce e muore di colpo nel suo punto: li', per un attimo, la membrana scatta tutta
      const yb = m.yb || (m.yb = Math.round(AH / 2 + 4));
      if (!m.su) { m.su = 1; S.linea(0, yb, AW, yb, 0, 99, { tenue: 1, innocuo: 1 }); }
      if (!ogni(m, dt, 't', .3, tra(S, .9, .62))) return;
      const xc = limita(S.rnd() < .6 ? S.px + caso(S, -10, 10) : caso(S, 14, AW - 10), 14, AW - 8), v = tra(S, 52, 66), Amax = tra(S, 20, 24), att = .35;
      S.linea(xc, yb - Amax, xc, yb + Amax, att + (xc + 3) / v, 0, {});
      [1, -1].forEach(l => S.spara({ s: 'onda', x: -3, y: yb, vx: v, r: 2.2, attesa: att, f0: 0,
        fa(o, dt) {
          const u = Math.max(0, Math.min(1, o.x / xc)), A = Amax * Math.pow(u, 2.2); o.f0 += dt * 16; o.y = yb + l * A * Math.abs(Math.sin(o.f0));
          if (o.x >= xc) { if (l > 0) S.linea(xc, yb - Amax, xc, yb + Amax, 0, .28, { col: 'nervo', sp: 1.6 }); return true; }
        } }));
    }
  });

  /* ---------- Psichiatria ---------- */
  nuove('psichiatria', {
    pensierino: ['.m.', 'mom', '.m.'],
    macigno: ['..EEE..', '.EeeeE.', 'EeeeeeE', 'EeeoeeE', 'EeeeeeE', '.EeeeE.', '..EEE..'],
    battito_p: ['r.r', 'rrr', '.r.'],
    scena: ['.aa.', 'aoaa', 'aaaA', '.AA.'],
    ricordo: ['.WW.', 'WwWW', 'WWWT', '.TT.']
  }, {
    mania_e_depressione(S, dt, m) {
      // il disturbo bipolare: la fase maniacale (tanti pensieri piccoli e velocissimi, in ogni direzione) si alterna con quella depressiva
      // (pochi pensieri grossi e lenti che cadono pesanti sul viso); piu' avanti, tra l'una e l'altra, un episodio misto
      m.t = (m.t || 0) + dt; const T = tra(S, 1.7, 1.45), k = Math.floor(m.t / T) % 2, misto = S.f > .6 && (m.t % T) > T * .8;
      if ((k === 0 || misto) && ogni(m, dt, 'm', .2, tra(S, .1, .07))) { const a = S.rnd() * TAU, p = daFuori(AW / 2, AH / 2, a), b = a + caso(S, -.6, .6), v = tra(S, 66, 80); S.spara({ s: 'pensierino', x: p.x, y: p.y, vx: Math.cos(b) * v, vy: Math.sin(b) * v, r: 1.7 }); }
      if ((k === 1 || misto) && ogni(m, dt, 'd', .1, tra(S, .5, .38))) S.spara({ s: 'macigno', x: limita(S.px + caso(S, -14, 14), 6, AW - 6), y: -6, vy: tra(S, 14, 18), ay: tra(S, 16, 22), r: 4.4, attesa: .3, danno: 3 });
    },
    attacco_di_panico(S, dt, m) {
      // l'attacco di panico: in pochi secondi sale al picco — il cuore accelera (battiti sempre piu' ravvicinati), il respiro si fa corto
      // (il viso e' sballottato), la vista si stringe a tunnel (le pareti scure si chiudono); poi passa
      if (!m.su) {
        m.su = 1; m.t = 0; m.chiude = 0; m.cx = limita(S.px, 34, AW - 34); m.cy = limita(S.py, 20, AH - 20);
        [0, 1, 2, 3].forEach(k => S.spara({ forma: 'rett', col: 'necro', x: 0, y: 0, w: .1, h: .1, resta: 1, duro: 1, k,
          fa(o) {
            const c = m.chiude, a = Math.max(.1, c * (m.cx - 25)), b = Math.max(.1, c * (AW - m.cx - 25)), e = Math.max(.1, c * (m.cy - 15)), f = Math.max(.1, c * (AH - m.cy - 15));
            if (o.k === 0) { o.x = a / 2; o.y = AH / 2; o.w = a; o.h = AH; } else if (o.k === 1) { o.x = AW - b / 2; o.y = AH / 2; o.w = b; o.h = AH; }
            else if (o.k === 2) { o.x = AW / 2; o.y = e / 2; o.w = AW; o.h = e; } else { o.x = AW / 2; o.y = AH - f / 2; o.w = AW; o.h = f; }
          } }));
      }
      m.t += dt; const P = tra(S, 3.6, 3.0), u = (m.t % (P + 1.2)) / P;
      m.chiude = u < 1 ? Math.pow(Math.sin(u * Math.PI), 1.3) : 0;
      if (u >= 1) { if (!m.nuovo) { m.nuovo = 1; m.cx = limita(S.px, 34, AW - 34); m.cy = limita(S.py, 20, AH - 20); } } else m.nuovo = 0;
      S.spinta.x += Math.sin(m.t * 13) * 14 * m.chiude; S.spinta.y += Math.cos(m.t * 11) * 9 * m.chiude;
      if (u < 1 && ogni(m, dt, 'b', .4, .75 - .5 * m.chiude)) [-1, 1].forEach(l => { const p = daFuori(S.px, S.py, (l < 0 ? 0 : Math.PI) + caso(S, -.5, .5)), d = mira(S, p.x, p.y, tra(S, 38, 48)); S.spara({ s: 'battito_p', x: p.x, y: p.y, vx: d.vx, vy: d.vy, r: 2.2 }); });
    },
    flashback(S, dt, m) {
      // il flashback: una scena torna identica, come allora. Prima passa una sequenza di colpi; poi, dopo un attimo di silenzio,
      // la stessa sequenza si ripete uguale — e piu' avanti a volte capovolta, da destra a sinistra
      if (!m.fase) { m.fase = 1; m.t = 0; m.reg = []; }
      m.t += dt;
      if (m.fase === 1) {
        if (m.t > tra(S, 1.6, 1.4)) { m.fase = 2; m.t = 0; return; }
        if (!ogni(m, dt, 'c', .15, tra(S, .26, .18))) return;
        const p = daFuori(S.px, S.py, S.rnd() * TAU), d = mira(S, p.x, p.y, tra(S, 46, 58)), c = { t: m.t, x: p.x, y: p.y, vx: d.vx, vy: d.vy };
        m.reg.push(c); S.spara({ s: 'scena', x: c.x, y: c.y, vx: c.vx, vy: c.vy, r: 2.3, attesa: .3 });
      } else if (m.fase === 2) {
        if (m.t > .55) { m.fase = 3; m.t = 0; m.giu = S.f > .5 && S.rnd() < .5; m.i = 0; }
      } else {
        while (m.i < m.reg.length && m.reg[m.i].t <= m.t) { const c = m.reg[m.i++]; S.spara({ s: 'ricordo', x: m.giu ? AW - c.x : c.x, y: c.y, vx: m.giu ? -c.vx : c.vx, vy: c.vy, r: 2.3, attesa: .3 }); }
        if (m.i >= m.reg.length && m.t > 2) m.fase = 0;
      }
    }
  });

  /* ---------- Neurologia ---------- */
  nuove('neurologia-e-neurochirurgia', {
    martello: ['eeeee', 'eeeee', '..t..', '..t..', '..t..'],
    blob_p: ['.#.', '#o#', '.#.'],
    blob_m: ['.##.', '#o##', '###s', '.ss.'],
    blob_g: ['..###..', '.#o###.', '#o#####', '#######', '######s', '.####s.', '..sss..'],
    impatto: ['g.g', '.g.', 'g.g']
  }, {
    riflesso_rotuleo(S, dt, m) {
      // il riflesso rotuleo: il martelletto colpisce il tendine, l'impulso sale per la via afferente fino al midollo (in alto), una sola sinapsi,
      // scende per l'efferente al quadricipite e la gamba scatta: un calcio che spazza il fondo
      if (!ogni(m, dt, 't', .2, tra(S, 2.2, 1.8))) return;
      const l = segno(S), gx = l < 0 ? 22 : AW - 22, gy = AH - 24, mid = [l < 0 ? AW - 14 : 14, 6], att = .4, v = tra(S, 150, 180), t0 = .32;
      const x0 = l < 0 ? -6 : AW + 6, aff = Math.hypot(mid[0] - gx, mid[1] - gy) / v, sinapsi = .12;
      S.spara({ s: 'martello', x: x0, y: gy + 3, vx: (gx - x0) / t0, r: 2.6, vita: t0 });
      S.linea(gx, gy, mid[0], mid[1], t0 + att, aff + .2, { col: 'nervo' });
      S.dopo(t0 + att + aff, () => S.sprizza(mid[0], mid[1], 6, '#FFE066', 40));
      S.linea(mid[0] + 4 * l, mid[1] + 3, gx - 4 * l, gy - 6, t0 + att + aff + sinapsi, aff + .2, { col: 'nervo' });
      const calcio = t0 + att + 2 * aff + sinapsi + .05, giu = Math.PI / 2, avanti = l < 0 ? 0 : Math.PI, L = 19;
      S.linea(gx, gy, gx + Math.cos(avanti) * 2 * L, gy + Math.sin(avanti) * 2 * L, calcio - .35, 0, {});
      S.spara({ forma: 'manubrio', col: 'muscolo', x: gx, y: gy + L, a: giu, L, resta: 1, duro: 1, attesa: calcio, vita: 1.0,
        fa(o) { const t = o.viva, u = t < .22 ? t / .22 : t < .4 ? 1 : Math.max(0, 1 - (t - .4) / .45), a = giu + (avanti - giu) * u; o.a = a; o.x = gx + Math.cos(a) * L; o.y = gy + Math.sin(a) * L; o.vx = 0; o.vy = 0; } });
    },
    homunculus(S, dt, m) {
      // l'homunculus motorio: lungo la corteccia (il bordo alto) le parti del corpo in fila, dal piede alla lingua, grandi quanto il loro territorio:
      // mano e bocca sparano colpi enormi, il tronco quasi niente. La scarica corre lungo la fila, avanti e indietro: la marcia jacksoniana
      const PARTI = [[9, 2], [21, 2.4], [33, 1.6], [45, 2.4], [59, 4.4], [76, 4], [92, 3.6], [106, 3]];
      const fig = r => (r > 3.5 ? 'blob_g' : r > 2.2 ? 'blob_m' : 'blob_p');
      if (!m.su) { m.su = 1; m.i = 0; m.d = 1; PARTI.forEach(p => S.spara({ s: fig(p[1]), x: p[0], y: 5, r: 1, innocuo: 1, resta: 1, alfa: .6 })); }
      if (!ogni(m, dt, 't', .5, tra(S, .24, .17))) return;
      const p = PARTI[m.i]; m.i += m.d; if (m.i >= PARTI.length || m.i < 0) { m.d = -m.d; m.i += 2 * m.d; }
      const d = mira(S, p[0], 9, tra(S, 40, 52) * (p[1] > 3.5 ? .8 : 1.1));
      S.spara({ s: fig(p[1]), x: p[0], y: 9, vx: d.vx, vy: d.vy, r: p[1], danno: p[1] > 3.5 ? 3 : 2 });
      S.sprizza(p[0], 6, 3, null, 20);
    },
    ematoma_epidurale(S, dt, m) {
      // l'ematoma epidurale: dopo il colpo una lente di sangue si gonfia sotto la teca, ferma tra due suture; poi cala un poco
      // (l'intervallo lucido: sembra passata) e infine si allarga di colpo
      if (!ogni(m, dt, 't', .2, tra(S, 2.7, 2.3))) return;
      const lato = Math.floor(S.rnd() * 4), largo = lato >= 2, R2 = largo ? tra(S, 46, 52) : tra(S, 33, 37), R1 = R2 * .62;
      const c = lato === 0 ? [limita(S.px, 20, AW - 20), -10] : lato === 1 ? [limita(S.px, 20, AW - 20), AH + 10] : lato === 2 ? [-10, limita(S.py, 14, AH - 14)] : [AW + 10, limita(S.py, 14, AH - 14)];
      S.spara({ s: 'impatto', x: limita(c[0], 3, AW - 3), y: limita(c[1], 3, AH - 3), r: 1, innocuo: 1, vita: .5, lamp: 1 });
      const r = t => (t < .7 ? R1 * t / .7 : t < 1.3 ? R1 - (t - .7) / .6 * R1 * .3 : t < 1.65 ? R1 * .7 + (R2 - R1 * .7) * (t - 1.3) / .35 : R2);
      S.spara({ forma: 'zona', col: 'coagulo', x: c[0], y: c[1], r: 1, R: R2 + 10, attesa: .35, vita: 2.25, resta: 1, duro: 1, fa(o) { o.r = r(o.viva) + 10; } });
    }
  });

  /* ---------- Malattie infettive ---------- */
  nuove('malattie-infettive', {
    eritro: { f: [['.rrr.', 'rrrrr', 'rrRrr', 'rrrrr', '.rrr.'], ['.rrr.', 'rrrrr', 'rrmmr', 'rrmrr', '.rrr.']] },
    merozoita: ['.m.', 'mMm', '.m.'],
    dischetto: ['.ww.', 'wwww', 'wwww', '.ww.'],
    prato: ['yv', 'vy'],
    maiale: ['..pp.pp', '.ppppPp', 'pppppop', 'pppppPp', '.p.p.p.'],
    virus_u: ['.b.b.', 'bbbbb', '.bob.', 'bbbbb', '.b.b.'],
    virus_a: ['.g.g.', 'ggggg', '.gog.', 'ggggg', '.g.g.'],
    virus_n: ['.b.g.', 'bbbgg', '.bog.', 'bbggg', '.b.g.']
  }, {
    febbre_terzana(S, dt, m) {
      // la malaria terzana: i globuli rossi infettati maturano tutti insieme e, a ogni accesso febbrile, scoppiano nello stesso istante
      // liberando i merozoiti; e qualche globulo sano s'infetta, pronto a scoppiare la volta dopo
      if (!m.g) m.g = [];
      m.g = m.g.filter(o => vivo(S, o));
      while (m.g.length < 8) { const p = lontano(S, 16, 8, 8), inf = !m.su && m.g.length < 3; m.g.push(S.spara({ s: 'eritro', q: inf ? 1 : 0, inf, x: p[0], y: p[1], r: 2.8, resta: 1, attesa: .5, vx: caso(S, -7, 7), vy: caso(S, -5, 5), rimb: 99 })); }
      m.su = 1;
      if (!ogni(m, dt, 't', 1.4, tra(S, 1.6, 1.3))) return;
      const inf = m.g.filter(o => o.inf); if (!inf.length) { m.g[0].inf = 1; m.g[0].q = 1; return; }
      inf.forEach(o => { o.lamp = 1; });
      S.dopo(.4, () => {
        inf.forEach(o => {
          if (!vivo(S, o)) return;
          const n = Math.round(tra(S, 5, 6)), b = S.rnd() * TAU, v = tra(S, 38, 48);
          for (let i = 0; i < n; i++) { const a = b + i * TAU / n; S.spara({ s: 'merozoita', x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.8 }); }
          o.vita = .01; S.sprizza(o.x, o.y, 6, '#D0484A', 40);
        });
        m.g.filter(o => !o.inf && vivo(S, o)).slice(0, 3).forEach(o => { o.inf = 1; o.q = 1; });
      });
    },
    antibiogramma(S, dt, m) {
      // l'antibiogramma: sulla piastra il prato di batteri cresce dappertutto, ma attorno a ogni dischetto di antibiotico resta un alone
      // libero (piu' largo, piu' il batterio e' sensibile); e dentro un alone, a volte, cresce una colonia resistente
      if (!ogni(m, dt, 't', .1, tra(S, 3.1, 2.7))) return;
      const av = S.rnd() * TAU, dischi = [[limita(S.px + Math.cos(av) * 22, 16, AW - 16), limita(S.py + Math.sin(av) * 13, 14, AH - 14), caso(S, 13, 15)]];
      for (let k = 0; k < 40 && dischi.length < 5; k++) { const x = caso(S, 14, AW - 14), y = caso(S, 12, AH - 12), R = caso(S, 10, 15); if (dischi.every(d => Math.hypot(d[0] - x, d[1] - y) > d[2] + R + 6)) dischi.push([x, y, R]); }
      const att = tra(S, 1.0, .85), vive = tra(S, 1.25, 1.4);
      dischi.forEach(d => { S.spara({ s: 'dischetto', x: d[0], y: d[1], r: 1, innocuo: 1, vita: att + vive }); S.zona(d[0], d[1], d[2], 0, att + vive, { finta: 1, innocuo: 1 }); });
      for (let x = 4; x < AW; x += 8) for (let y = 4; y < AH; y += 8) {
        if (dischi.some(d => Math.hypot(d[0] - x, d[1] - y) < d[2])) continue;
        S.spara({ s: 'prato', x: x + caso(S, -1, 1), y: y + caso(S, -1, 1), r: 1.6, attesa: att + caso(S, 0, .25), vita: vive, duro: 1, resta: 1 });
      }
      if (S.f > .3) { const d = S.rnd() < .6 ? dischi[0] : dischi[Math.floor(S.rnd() * dischi.length)], a = S.rnd() * TAU; S.zona(d[0] + Math.cos(a) * (d[2] - 4), d[1] + Math.sin(a) * (d[2] - 4), 4.5, att + .4, vive - .4, { col: 'necro', cresce: .6 }); }
    },
    salto_antigenico(S, dt, m) {
      // il salto antigenico: un virus umano (da sinistra) e uno aviario (da destra) vanno verso il maiale, il vaso di rimescolamento;
      // dentro si scambiano i segmenti e ne esce un ceppo nuovo, coi pezzi di tutti e due, che si sparge in ogni direzione
      if (!m.p) m.p = S.spara({ s: 'maiale', x: AW / 2, y: AH - 10, r: 3.6, resta: 1, attesa: .5, dentro: 0 });
      const P = m.p;
      if (ogni(m, dt, 'v', .3, tra(S, .42, .3))) {
        const l = S.rnd() < .5 ? -1 : 1, v = tra(S, 32, 40), f0 = S.rnd() * TAU;
        S.spara({ s: l < 0 ? 'virus_u' : 'virus_a', x: l < 0 ? -5 : AW + 5, y: caso(S, 6, AH - 14), r: 2.2,
          fa(o) { const dx = P.x - o.x, dy = P.y - o.y, L = Math.hypot(dx, dy) || 1; if (L < 5) { P.dentro++; S.sprizza(P.x, P.y, 3, null, 20); return true; }
            const w = Math.sin(o.eta * 6 + f0) * .5; o.vx = (dx * Math.cos(w) - dy * Math.sin(w)) / L * v; o.vy = (dx * Math.sin(w) + dy * Math.cos(w)) / L * v; } });
      }
      if (P.dentro < 4) return;
      P.dentro = 0; P.lamp = 1;
      S.dopo(.35, () => {
        P.lamp = 0; const n = 12, b = S.rnd() * TAU, v = tra(S, 40, 50), varco = Math.floor(S.rnd() * n);
        for (let i = 0; i < n; i++) { if (i === varco || i === (varco + 1) % n) continue; const a = b + i * TAU / n; S.spara({ s: 'virus_n', x: P.x, y: P.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2.2 }); }
        const d = mira(S, P.x, P.y, v * 1.1); S.spara({ s: 'virus_n', x: P.x, y: P.y, vx: d.vx, vy: d.vy, r: 2.2 });
        const nx = caso(S, 20, AW - 20), ny = caso(S, 14, AH - 10); P.vx = (nx - P.x) / .8; P.vy = (ny - P.y) / .8; S.dopo(.8, () => { P.vx = 0; P.vy = 0; });
      });
    }
  });

  /* ---------- Pediatria ---------- */
  nuove('pediatria', {
    bimbo: { f: [['.ww.', 'wwww', 'wwww', '.ww.'], ['..ww...', '.wwwwww', 'w.w..w.'], ['.w.', 'www', '.w.', 'w.w'], ['.w..', 'www.', '.ww.', 'w..w']] },
    neonato: ['.www.', 'wkwkw', 'wwpww', '.www.'],
    braccio: ['.w.', 'www', '.w.']
  }, {
    tappe_dello_sviluppo(S, dt, m) {
      // le tappe dello sviluppo motorio: il bambino prima rotola (4-6 mesi), poi gattona (8-10), poi cammina (verso l'anno) e infine corre:
      // a ogni tappa si muove in un modo nuovo, e sempre piu' svelto, verso il viso
      if (!m.b) { m.t = 0; m.b = []; for (let i = 0; i < (S.f > .45 ? 2 : 1); i++) { const p = lontano(S, 40, 10, 10); m.b.push(S.spara({ s: 'bimbo', q: 0, x: p[0], y: AH - 8, r: 3.2, resta: 1, attesa: .6, t1: 0 })); } }
      m.t += dt; const tappa = Math.min(3, Math.floor(m.t / tra(S, 1.5, 1.3)));
      m.b.forEach(o => {
        if (o.attesa > 0) return;
        o.q = tappa; o.t1 -= dt;
        const dx = S.px - o.x, dy = S.py - o.y, L = Math.hypot(dx, dy) || 1;
        if (tappa === 0) { o.vy = (AH - 8 - o.y) * 4; o.vx = Math.sign(dx) * tra(S, 22, 28) * (.6 + .4 * Math.abs(Math.sin(o.eta * 6))); }
        else if (tappa === 1) { if (o.t1 <= 0) { o.t1 = .6; o.va = !o.va; } const v = o.va ? tra(S, 32, 38) : 0; o.vx = dx / L * v; o.vy = dy / L * v * .6; }
        else if (tappa === 2) { const v = tra(S, 34, 40), s = Math.sin(o.eta * 8) * 14; o.vx = dx / L * v - dy / L * s; o.vy = dy / L * v + dx / L * s; }
        else if (o.t1 <= 0) { o.t1 = .55; const d = mira(S, o.x, o.y, tra(S, 54, 62)); o.vx = d.vx; o.vy = d.vy; }
        if ((o.x < 4 && o.vx < 0) || (o.x > AW - 4 && o.vx > 0)) o.vx = 0; if ((o.y < 4 && o.vy < 0) || (o.y > AH - 4 && o.vy > 0)) o.vy = 0;
      });
    },
    dentizione(S, dt, m) {
      // la dentizione: i denti da latte spuntano dalle gengive (in alto e in basso) in un ordine preciso — incisivi centrali in basso, poi in alto,
      // laterali in alto, poi in basso, primi molari, canini, secondi molari; poi un morso, i denti cadono e si ricomincia
      const ORDINE = [[[52, 1], [68, 1]], [[52, -1], [68, -1]], [[40, -1], [80, -1]], [[40, 1], [80, 1]], [[22, -1], [98, -1], [22, 1], [98, 1]], [[31, -1], [89, -1], [31, 1], [89, 1]], [[10, -1], [110, -1], [10, 1], [110, 1]]];
      if (m.k == null) { m.k = 0; m.t = .3; m.denti = []; m.morso = 0; S.spara({ s: 'braccio', x: AW / 2, y: AH / 2, vx: segno(S) * tra(S, 34, 42), vy: segno(S) * tra(S, 22, 28), r: 2.8, rimb: 99, resta: 1, attesa: .6 }); }
      if (m.tm != null) { m.tm += dt; m.morso = m.tm < 0 ? 0 : Math.sin(Math.min(1, m.tm / .7) * Math.PI) * tra(S, 10, 12); if (m.tm >= .7) { m.tm = null; m.morso = 0; m.denti.forEach(o => { o.vita = .3; o.lamp = 1; }); m.denti = []; m.k = 0; m.t = .6; } return; }
      m.t -= dt; if (m.t > 0) return;
      if (m.k >= ORDINE.length) { S.linea(0, AH / 2, AW, AH / 2, .3, 0, { tenue: 1, innocuo: 1 }); m.tm = -.3; return; }
      const att = .4;
      ORDINE[m.k++].forEach(([x, l]) => {
        const molare = x < 26 || x > 94, H = molare ? tra(S, 16, 19) : tra(S, 12, 14), w = molare ? 9 : x < 46 || x > 74 ? 7 : 8;
        S.rett(x, l > 0 ? AH - H / 2 : H / 2, w, H, att, 0, {});
        m.denti.push(S.spara({ forma: 'rett', col: 'gesso', x, y: l > 0 ? AH : 0, w, h: .1, resta: 1, duro: 1, attesa: att, vita: 99, H, l,
          fa(o) { const h = Math.min(o.H, o.viva * o.H / .3); o.h = Math.max(.1, h); o.y = o.l > 0 ? AH - h / 2 - m.morso : h / 2 + m.morso; } }));
      });
      m.t = tra(S, .48, .36);
    },
    riflesso_di_moro(S, dt, m) {
      // il riflesso di Moro: a un rumore improvviso il neonato spalanca le braccia (tutto schizza verso l'esterno, a destra e a sinistra)
      // e poi le richiude come in un abbraccio (tutto torna al centro); sopra la testa e sotto i piedi resta libero
      if (!ogni(m, dt, 't', .3, tra(S, 2.0, 1.8))) return;
      const cx = limita(S.px + segno(S) * caso(S, 6, 12), 26, AW - 26), cy = limita(S.py + segno(S) * caso(S, 4, 7), 16, AH - 16), att = tra(S, .65, .55), R = tra(S, 26, 30), n = 3;
      S.spara({ s: 'neonato', x: cx, y: cy, r: 1, innocuo: 1, vita: att + 1.4, lamp: 1 });
      S.sprizza(cx, cy, 0, null, 0, 6);
      [-1, 1].forEach(l => { for (let i = 0; i < n; i++) {
        const a = (l < 0 ? Math.PI : 0) + (i - (n - 1) / 2) * .32;
        S.linea(cx, cy, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 0, att + .3, { finta: 1 });
        S.spara({ s: 'braccio', x: cx, y: cy, r: 2.2, attesa: att, vita: 1.1, a,
          fa(o, dt) { const t = o.viva, rr = t < .45 ? R * Math.sin(t / .45 * Math.PI / 2) : t < .6 ? R : R * Math.max(0, 1 - (t - .6) / .5); porta(o, cx + Math.cos(o.a) * rr, cy + Math.sin(o.a) * rr, dt); } });
      } });
    }
  });

  /* ---------- Anatomia patologica ---------- */
  nuove('anatomia-patologica', {
    cellula_fna: ['.p.', 'pMp', '.p.'],
    nucleo_g: ['.M.', 'MmM', '.M.'],
    squamosa: ['.ppppp.', 'ppPPPpp', '.ppppp.'],
    colonnare: ['.p.', 'ppp', 'pPp', 'pPp', 'ppp', '.p.']
  }, {
    agoaspirato(S, dt, m) {
      // l'agoaspirato: l'ago entra nel nodulo e lo percorre a ventaglio, avanti e indietro, cambiando angolo a ogni passata
      // per pescare cellule da tutto il nodulo; tornando indietro si porta dietro le cellule
      if (!ogni(m, dt, 't', .2, tra(S, 2.5, 2.1))) return;
      const nod = [limita(S.px + caso(S, -4, 4), 30, AW - 30), limita(S.py + caso(S, -3, 3), 14, AH - 14)], l = nod[0] < AW / 2 ? 1 : -1, ent = [l > 0 ? AW + 2 : -2, limita(nod[1] + caso(S, -10, 10), 8, AH - 8)];
      const base = Math.atan2(nod[1] - ent[1], nod[0] - ent[0]), L = Math.hypot(nod[0] - ent[0], nod[1] - ent[1]) + 10, passate = S.f > .5 ? 5 : 3, durata = tra(S, .46, .38);
      S.zona(nod[0], nod[1], 9, 0, .45 + passate * (durata + .12), { finta: 1, innocuo: 1 });
      for (let k = 0; k < passate; k++) {
        const a = base + (k - (passate - 1) / 2) * .24, t0 = .45 + k * (durata + .1);
        S.linea(ent[0], ent[1], ent[0] + Math.cos(a) * L, ent[1] + Math.sin(a) * L, t0, 0, {});
        const ago = S.linea(ent[0], ent[1], ent[0], ent[1], t0, durata, { col: 'lama', sp: 1.1 });
        ago.fa = o => { const u = Math.sin(Math.min(1, o.viva / durata) * Math.PI); o.x2 = ent[0] + Math.cos(a) * L * u; o.y2 = ent[1] + Math.sin(a) * L * u; };
        S.dopo(t0 + durata * .6, () => { for (let i = 0; i < 2; i++) S.spara({ s: 'cellula_fna', x: ent[0] + Math.cos(a) * L * .7, y: ent[1] + Math.sin(a) * L * .7, vx: -Math.cos(a) * 60 + caso(S, -10, 10), vy: -Math.sin(a) * 60 + caso(S, -10, 10), r: 1.7 }); });
      }
    },
    gleason(S, dt, m) {
      // il punteggio di Gleason: le ghiandole scorrono di lato; prima ben formate (anelli piccoli e distinti, col loro lume: pattern 3),
      // poi fuse e cribriformi (anelli grandi con piu' lumi: pattern 4), infine a lamina, senza lume (pattern 5): i varchi si chiudono
      if (m.d == null) { m.d = segno(S); m.t = 0; }
      m.t += dt; const pat = m.t < 2.1 ? 3 : m.t < 4.2 ? 4 : 5, v = tra(S, 24, 30), x0 = m.d > 0 ? -12 : AW + 12;
      if (!ogni(m, dt, 'c', .2, (pat === 3 ? 26 : pat === 4 ? 30 : 22) / v)) return;
      const opz = { vx: m.d * v, r: 1.6 }, ghiandola = (x, y, R, n) => { for (let i = 0; i < n; i++) { const a = i * TAU / n; S.spara(Object.assign({ s: 'nucleo_g', x: x + Math.cos(a) * R, y: y + Math.sin(a) * R }, opz)); } };
      if (pat === 3) { const n = 2 + (S.rnd() < .5 ? 1 : 0); for (let i = 0; i < n; i++) ghiandola(x0, 10 + (i + S.rnd() * .6) * (AH - 20) / n, 6, 9); }
      else if (pat === 4) { const y = caso(S, 18, AH - 18); ghiandola(x0, y, 11, 16); [[-4, -3], [4, -2], [0, 4]].forEach(p => S.spara(Object.assign({ s: 'nucleo_g', x: x0 + p[0], y: y + p[1] }, opz))); }
      else { const buco = caso(S, 10, AH - 10); for (let y = 3; y < AH; y += 5) { if (Math.abs(y - buco) < 9) continue; S.spara(Object.assign({ s: 'nucleo_g', x: x0 + caso(S, -1.5, 1.5), y }, opz)); } }
    },
    barrett(S, dt, m) {
      // l'esofago di Barrett: la linea Z (il confine tra l'epitelio squamoso, sopra, e quello colonnare, sotto) risale piano.
      // Sopra, le cellule squamose scivolano di lato, piatte; sotto, le colonnari salgono dritte; le squamose raggiunte dalla linea cambiano tipo
      if (m.z == null) { m.z = AH - 12; m.linea = S.linea(0, m.z, AW, m.z, 0, 99, { tenue: 1, innocuo: 1 }); }
      m.z = Math.max(AH * .32, m.z - tra(S, 4.5, 6) * dt); m.linea.y1 = m.linea.y2 = m.z;
      if (ogni(m, dt, 's', .2, tra(S, .32, .22))) { const l = segno(S); S.spara({ s: 'squamosa', x: l < 0 ? -6 : AW + 6, y: caso(S, 6, Math.max(8, m.z - 6)), vx: -l * tra(S, 40, 52), r: 2.4,
        fa(o) { if (o.y > m.z - 1 && !o.meta) { o.meta = 1; o.s = 'colonnare'; o.vx *= .2; o.vy = tra(S, 30, 40); S.sprizza(o.x, o.y, 3, null, 20); } } }); }
      if (ogni(m, dt, 'c', .4, tra(S, .36, .26))) S.spara({ s: 'colonnare', x: limita(S.rnd() < .5 ? S.px + caso(S, -10, 10) : caso(S, 6, AW - 6), 6, AW - 6), y: AH + 5, vy: -tra(S, 34, 42), r: 2.4, fa(o) { if (o.y < m.z) return true; } });
    }
  });

  /* ---------- Ginecologia e Ostetricia ---------- */
  nuove('ginecologia-e-ostetricia', {
    granulosa: ['.g.', 'gog', '.g.'],
    ovocita: ['..ppp..', '.ppppp.', 'pppPppp', 'ppPoPpp', 'pppPppp', '.ppppp.', '..ppp..'],
    liquido: ['.c.', 'ccc', '.c.'],
    testa_f: ['.w.', 'www', '.w.']
  }, {
    ciclo_ovarico(S, dt, m) {
      // il ciclo ovarico: con l'FSH crescono piu' follicoli; uno diventa dominante e gli altri regrediscono (atresia); il picco di LH
      // lo fa scoppiare (l'ovulazione): parte l'ovocita verso il viso, e dove c'era il follicolo resta il corpo luteo
      if (!ogni(m, dt, 't', .2, tra(S, 3.0, 2.5))) return;
      const n = S.f > .7 ? 5 : 4, fol = [];
      for (let i = 0; i < n; i++) { const p = lontano(S, 20, 14, 12);
        fol.push(S.spara({ forma: 'alveolo', col: 'alveolo', x: p[0], y: p[1], r: 2, R: 12, attesa: .5, resta: 1, duro: 1, vita: 2.4, dom: i === 0,
          fa(o, dt) { const t = o.viva; if (t < .9) o.r = 2 + 4 * t / .9; else if (o.dom) o.r = Math.min(12, o.r + 7 * dt); else { o.r -= 6 * dt; if (o.r < .8) return true; } } })); }
      const d = fol[0];
      S.dopo(.5 + 1.75, () => {
        if (!vivo(S, d)) return;
        S.sprizza(d.x, d.y, 10, '#FFD23F', 50);
        anello(S, d.x, d.y, 10, tra(S, 40, 50), S.rnd() * TAU, { s: 'granulosa', r: 1.8 });
        const v = mira(S, d.x, d.y, tra(S, 20, 26)); S.spara({ s: 'ovocita', x: d.x, y: d.y, vx: v.vx, vy: v.vy, r: 3.4 });
        d.vita = .01;
        S.zona(d.x, d.y, 7, 0, 1.3, { col: 'urina' });
      });
    },
    contrazioni(S, dt, m) {
      // il travaglio: le contrazioni arrivano sempre piu' ravvicinate e piu' forti; durante ognuna le pareti dell'utero stringono il riquadro
      // e spingono il viso verso il basso, dove il collo dell'utero si dilata un po' di piu' a ogni contrazione
      if (!m.su) {
        m.su = 1; m.t = 0; m.c = 0; m.k = 0; m.dil = 6; m.amp = 14;
        [-1, 1].forEach(l => S.spara({ forma: 'rett', col: 'muscolo', x: l < 0 ? 0 : AW, y: AH / 2, w: .1, h: AH, resta: 1, duro: 1, fa(o) { o.w = Math.max(.1, m.c * m.amp * 2); } }));
        m.collo = S.spara({ forma: 'muro', col: 'muscolo', x: AW / 2, y: AH - 9, vy: 0, h: 4, buchi: [[AW / 2, 6]], resta: 1, duro: 1, attesa: .6 });
      }
      m.t += dt; m.amp = Math.min(30, tra(S, 14, 18) + m.k * 3);
      if (m.tc == null && ogni(m, dt, 'c', .6, Math.max(1.0, tra(S, 2.1, 1.8) - m.k * .2))) { m.tc = 0; m.k++; }
      if (m.tc != null) { m.tc += dt; m.c = Math.sin(Math.min(1, m.tc / .9) * Math.PI); S.spinta.y += m.c * tra(S, 26, 34); if (m.tc >= .9) { m.tc = null; m.c = 0; m.dil = Math.min(34, m.dil + 4); } }
      m.collo.buchi[0][1] = m.dil;
      if (m.c > .5 && ogni(m, dt, 'g', 0, .2)) S.spara({ s: 'liquido', x: caso(S, 8, AW - 8), y: -4, vy: tra(S, 40, 50), r: 1.9 });
    },
    meccanismo_del_parto(S, dt, m) {
      // il meccanismo del parto: la testa (un ovale) scende nel canale, si flette (si fa piu' piccola), ruota di novanta gradi
      // (la rotazione interna), si estende per uscire e poi ruota di nuovo da sola (la restituzione)
      if (!ogni(m, dt, 't', .2, tra(S, 2.2, 1.8))) return;
      const g = { x: limita(S.px + caso(S, -10, 10), 22, AW - 22) }, n = 18, T = tra(S, 2.6, 2.3);
      const stato = t => {
        const u = t / T, y = -14 + (AH + 28) * u, cl = (a, b) => Math.min(1, Math.max(0, (u - a) / b));
        const fless = cl(.12, .15), rot = cl(.3, .2), est = cl(.6, .15), rest = cl(.78, .12);
        return { y, rx: 18 - 4 * fless + 3 * est, ry: 12 - 2 * fless, a: rot * Math.PI / 2 - rest * Math.PI / 4 };
      };
      for (let i = 0; i < n; i++) S.spara({ s: 'testa_f', r: 1.8, x: g.x, y: -20, attesa: .35, sempre: 1, vita: T, i,
        fa(o, dt) { if (o.i === 0) g.x += limita(S.px - g.x, -1, 1) * 9 * dt; const s = stato(o.eta), b = o.i * TAU / n, ex = Math.cos(b) * s.rx, ey = Math.sin(b) * s.ry; porta(o, g.x + ex * Math.cos(s.a) - ey * Math.sin(s.a), s.y + ex * Math.sin(s.a) + ey * Math.cos(s.a), dt); } });
    }
  });

  /* ---------- Medicina pubblica ---------- */
  nuove('medicina-pubblica', {
    caso: ['.r.', 'rrr', 'rRr', '.r.'],
    guarito: ['.v.', 'vvv', '.v.'],
    suscettibile: ['.e.', 'eee', '.e.', 'e.e'],
    vaccinato: ['.b.', 'bbb', '.b.', 'b.b'],
    malato: ['.r.', 'rrr', '.r.', 'r.r'],
    guarito_g: ['.v.', 'vvv', '.v.', 'v.v'],
    goccia_t: ['.r.', 'rRr', '.r.']
  }, {
    piramide_dell_eta(S, dt, m) {
      // la piramide dell'eta': una fascia per ogni eta' (in basso i giovani, in alto gli anziani), larga quanto la popolazione;
      // con la transizione demografica la piramide diventa una botte e poi si rovescia, e il baby boom sale di fascia in fascia.
      // Ci si salva negli angoli che restano liberi
      if (!m.f) {
        m.t = 0; m.u = 0; m.boom = 0; m.f = 1;
        for (let k = 0; k < 8; k++) S.spara({ forma: 'rett', col: 'dato', x: AW / 2, y: AH - 4 - k * 7.6, w: 10, h: 5.6, resta: 1, duro: 1, attesa: .7, sempre: 1, k,
          fa(o) { const k = o.k, P = 96 - 9.5 * k, B = 58 + 30 * Math.sin(Math.PI * k / 7), R = 30 + 9.4 * k, i = Math.floor(m.u) % 4, f = m.u % 1, s = f * f * (3 - 2 * f);
            const forme = [P, B, R, B], a = forme[i], b = forme[(i + 1) % 4]; o.w = Math.min(96, a + (b - a) * s + (k === m.boom ? 12 : 0)); } });
      }
      m.t += dt; m.u = m.t / tra(S, 1.7, 1.3);
      if (ogni(m, dt, 'b', .6, tra(S, .6, .45))) m.boom = (m.boom + 1) % 8;
    },
    incidenza_e_prevalenza(S, dt, m) {
      // incidenza e prevalenza, la vasca: i casi nuovi (l'incidenza) cadono dal rubinetto e alzano il livello (la prevalenza);
      // dallo scarico escono guariti e morti, tanto piu' quanto e' piena. Durante l'epidemia l'incidenza sale e la vasca si riempie
      if (!m.su) { m.su = 1; m.h = 2; m.t = 0; m.rx = AW / 2; S.spara({ forma: 'livello', col: 'eco', h: 2, x: AW / 2, y: AH / 2, resta: 1, duro: 1, fa(o) { o.h = m.h; } }); }
      m.t += dt; m.h = Math.max(2, m.h - m.h * tra(S, .13, .1) * dt); m.rx += limita(S.px - m.rx, -1, 1) * 22 * dt;
      const inc = Math.min(1, .3 + m.t / 5);
      if (ogni(m, dt, 'g', .2, tra(S, .22, .15) / inc)) S.spara({ s: 'caso', x: limita(m.rx + caso(S, -10, 10), 4, AW - 4), y: -4, vy: tra(S, 34, 44), ay: 40, r: 2.2,
        fa(o) { if (o.y > AH - m.h - 1) { m.h += tra(S, .85, 1.0); S.sprizza(o.x, AH - m.h, 2, null, 20); return true; } } });
      if (m.h > 6 && ogni(m, dt, 's', 1.0, tra(S, 1.1, .8))) { const l = segno(S); S.spara({ s: 'guarito', x: AW / 2, y: AH - m.h - 3, vx: l * tra(S, 46, 56), r: 2, fa(o) { o.y = AH - m.h - 3; } }); }
    },
    immunita_di_gregge(S, dt, m) {
      // l'immunita' di gregge: la popolazione in griglia; il contagio passa da un vicino all'altro, ma i vaccinati (blu) non si ammalano
      // e fanno da argine. Chi e' malato tossisce verso il viso, poi guarisce. Piu' avanti i vaccinati sono di meno
      if (!m.g) {
        m.g = []; const cop = tra(S, .45, .32);
        for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { const vacc = S.rnd() < cop; m.g.push(S.spara({ s: vacc ? 'vaccinato' : 'suscettibile', x: 9 + i * 14.5, y: 9 + j * 14.5, r: 3, resta: 1, innocuo: 1, attesa: .5, i, j, stato: vacc ? 'v' : 's' })); }
        m.t = .6;
      }
      const ammala = o => { o.stato = 'i'; o.s = 'malato'; o.innocuo = false; o.lamp = 1; o.t1 = .4; o.guarisce = tra(S, 1.5, 1.8); };
      m.t -= dt;
      if (m.t <= 0) {
        m.t = tra(S, 2.6, 2.2);
        const s = m.g.filter(o => o.stato === 's' && Math.hypot(o.x - S.px, o.y - S.py) > 12);
        if (s.length) ammala(s.reduce((b, o) => (Math.hypot(o.x - S.px, o.y - S.py) < Math.hypot(b.x - S.px, b.y - S.py) ? o : b), s[0]));
        else if (!m.g.some(o => o.stato === 'i' || o.stato === 'x')) { m.g.forEach(o => { o.vita = .3; }); m.g = null; return; }
      }
      m.g.forEach(o => {
        if (o.stato !== 'i') return;
        o.guarisce -= dt;
        if (o.lamp && (o.t1 -= dt) <= 0) { o.lamp = 0; m.g.forEach(q => { if (q.stato === 's' && Math.abs(q.i - o.i) + Math.abs(q.j - o.j) === 1 && S.rnd() < tra(S, .7, .85)) { q.stato = 'x'; S.dopo(.35, () => ammala(q)); } }); }
        if (ogni(o, dt, 'tosse', caso(S, .3, .8), tra(S, 1.0, .75))) { const d = mira(S, o.x, o.y, tra(S, 34, 42)); S.spara({ s: 'goccia_t', x: o.x, y: o.y, vx: d.vx, vy: d.vy, r: 1.8 }); }
        if (o.guarisce <= 0) { o.stato = 'r'; o.s = 'guarito_g'; o.innocuo = true; }
      });
    }
  });

  // le sei raffiche di ognuno, nell'ordine in cui sono scritte (le tre di prima, poi le tre nuove)
  PROFESSORI.forEach(p => { p.raffiche = Object.keys(NEMICI[p.slug].raffiche); });

  /* ================= il duello =================
     Esame(nodo, prof, domande, figure, alla, opz): disegna e fa giocare un esame dentro `nodo` (che ha gia' .or-tela, .or-sopra, .or-voce).
     figure = { neutro, contento, seccato, io }; alla(esito) viene chiamata alla fine. Sopra la tela ci sono pulsanti veri ma trasparenti
     (.or-sopra): cosi' mosse e risposte si scelgono anche con il Tab e con uno screen reader. */
  function Esame(nodo, prof, domande, figure, alla, opz) {
    opz = opz || {};
    const car = CARATTERI[prof.car], arte = aula(prof, figure.neutro);
    const vista = P.tela(nodo.querySelector('.or-tela'), W, H, { largo: () => nodo.clientWidth, margine: 78, sotto: 48 });
    const x = vista.ctx, tela = vista.canvas, sopra = nodo.querySelector('.or-sopra'), voce = nodo.querySelector('.or-voce');
    const rnd = opz.seme != null ? G.casuale(opz.seme) : Math.random;
    const scegliUna = l => l[Math.floor(rnd() * l.length)];
    const ris = risorse(prof);
    const tono = 150 + (G.semeDa(prof.slug) % 9) * 22;
    const st = { fase: '', n: -1, conv: 0, convM: 0, luc: LUC, lucM: LUC, giuste: 0, pulite: 0, pulita: true, sbagliate: [], aiuti: 0, oggetti: { caffe: 1, acqua: 1, amuleto: 1 }, scudo: false, lento: false, arrabbiato: 0,
      inv: 0, scossa: 0, t: 0, espr: 'neutro', dial: null, domanda: null, S: null, sel: 0, evid: false, sotto: 'campo', opzioni: [], scelta: -1, volanti: [], px: AW / 2, py: AH / 2 + 6, tasti: {}, trascina: null,
      finito: false, usati: { tempo: 0, ripeti: 0 }, bott: [], q: null, esclama: 0, daQuando: -9 };
    let giro = 0, ultimo = 0;

    /* ---------- i pulsanti sopra la tela ---------- */
    function bottoni(lista) {
      st.bott = lista;
      sopra.innerHTML = lista.map((b, i) => '<button type="button" data-i="' + i + '" aria-label="' + esc(b.nome) + '"' + (b.spento ? ' aria-disabled="true"' : '') + ' style="left:' + (b.x / W * 100).toFixed(3) + '%;top:' + (b.y / H * 100).toFixed(3) + '%;width:' + (b.w / W * 100).toFixed(3) + '%;height:' + (b.h / H * 100).toFixed(3) + '%"></button>').join('');
      const primo = lista.findIndex(b => !b.spento && !b.fuori); st.sel = Math.max(0, primo); st.daQuando = st.t;
    }
    // (appena compaiono, mosse e risposte aspettano un attimo: un tocco dato un istante prima non deve scegliere per sbaglio)
    const premi = (i, subito) => { const b = st.bott[i]; if (!b || b.spento || st.finito) return; if (!subito && !opz.veloce && st.fase !== 'parla' && st.t - st.daQuando < .3) return; Suoni.sveglia(); if (st.fase !== 'parla') Suoni.nota(520, .05, 'square', .025); b.fa(); };
    sopra.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) premi(+b.getAttribute('data-i')); });
    sopra.addEventListener('pointerover', ev => { const b = ev.target.closest('button'); if (b && ev.pointerType === 'mouse') { const i = +b.getAttribute('data-i'); if (!st.bott[i].fuori && !st.bott[i].spento) { st.sel = i; st.evid = true; } } });
    sopra.addEventListener('focusin', ev => { const b = ev.target.closest('button'); if (b) { const i = +b.getAttribute('data-i'); if (st.bott[i] && !st.bott[i].fuori) st.sel = i; } });

    /* ---------- chi parla ---------- */
    const dellaPagina = d => d.righe.slice(d.pag * 3, d.pag * 3 + 3);
    const quantiSegni = d => dellaPagina(d).reduce((n, r) => n + r.length, 0);
    function parla(testo, poi, chi) {
      const righe = P.aCapo(P.pulisci(testo), 114, FT);
      st.dial = { righe, pag: 0, car: opz.veloce ? 1e6 : 0, chi: chi || 'prof', poi, pagine: Math.max(1, Math.ceil(righe.length / 3)) };
      st.fase = 'parla'; voce.textContent = (st.dial.chi === 'prof' ? prof.nome + ': ' : '') + testo;
      bottoni([{ x: 0, y: 20, w: W, h: H - 20, nome: 'Continua', fa: avanti }]);
    }
    const nota = (testo, poi) => parla(testo, poi, 'nota');
    function avanti() {
      const d = st.dial; if (!d || st.fase !== 'parla') return;
      const tot = quantiSegni(d);
      if (d.car < tot) { d.car = tot; return; }
      if (d.pag < d.pagine - 1) { d.pag++; d.car = opz.veloce ? 1e6 : 0; return; }
      if (d.poi) d.poi();
    }
    // le spiegazioni che compaiono una volta sola (restano segnate nel salvataggio)
    function primaVolta(chiave, testo, poi) { if (opz.veloce || leggi().visto[chiave]) return poi(); cambia(s => { s.visto[chiave] = 1; }); nota(testo, poi); }
    function vola(testo, colore, px, py) { st.volanti.push({ testo, colore, x: px == null ? AX + st.px : px, y: py == null ? AY + st.py - 13 : py, t: 0 }); }
    function guarisci(n) { const prima = st.luc; st.luc = Math.min(LUC, st.luc + n); if (st.luc > prima) vola('+' + (st.luc - prima), C.VERDE, 66, 222); }

    /* ---------- le fasi ---------- */
    function domanda(n) {
      const q = domande[n]; st.n = n; st.q = q; st.usati = { tempo: 0, ripeti: 0 }; st.pulita = true; st.espr = 'neutro'; st.scelta = -1; st.sotto = 'campo';
      const altre = G.mescola(q.altre.filter(buona), rnd).slice(0, 2);
      st.opzioni = G.mescola([{ t: q.giusta, ok: true }].concat(altre.map(t => ({ t, ok: false }))), rnd).map(o => Object.assign(o, { righe: P.aCapo(P.pulisci(o.t), 106, FT) }));
      st.domanda = { righe: P.aCapo(P.pulisci(q.q), 114, FT), pag: 0 };
      parla(q.q, () => primaVolta('raffica', 'Arriva la raffica: trascina il viso nel riquadro, o usa le frecce, e schiva tutto finché non finisce. I tratteggi rossi avvisano di dove arriverà il colpo.', () => raffica(false)));
    }
    function raffica(extra) {
      const f = .08 + prof.anno * .1 + st.n * .05 + st.arrabbiato * .12 + (extra ? .05 : 0);
      // sei raffiche per professore: la prima apre l'esame; la quarta, la quinta e la sesta vengono alla seconda, terza e quarta domanda;
      // la seconda e la terza arrivano insieme all'ultima; «prendi tempo» porta la seconda o la terza da sola
      const R = prof.raffiche, ORDINE = [0, 3, 4, 5], tipi = extra ? [R[st.n % 2 ? 2 : 1]] : st.n === domande.length - 1 ? [R[1], R[2]] : [R[ORDINE[Math.min(st.n, 3)]] || R[0]];
      st.S = nuovaRaffica(prof, tipi, f, opz.veloce ? .2 : extra ? 4.2 : 6.2 + prof.anno * .3, rnd); st.S.px = st.px; st.S.py = st.py; st.S.lento = st.lento; st.lento = false;
      st.fase = 'raffica'; st.sotto = 'campo'; st.domanda.pag = 0; st.esclama = .7; bottoni([]); voce.textContent = 'Raffica: ' + tipi.map(nomeRaffica).join(' e ') + '. Schiva tutto.';
      Suoni.nota(392, .07, 'square', .03); Suoni.nota(523, .09, 'square', .03, 0, .08);
    }
    function mosse() {
      st.fase = 'mossa'; st.sotto = 'campo'; st.S = null; st.scelta = -1;
      voce.textContent = 'Scegli la mossa. Domanda: ' + st.q.q;
      bottoni([
        { x: 2, y: 237, w: 62, h: 21, nome: 'Rispondi', fa: risposte },
        { x: 66, y: 237, w: 62, h: 21, nome: 'Prendi tempo: lucidità più 4, ma arriva un\'altra raffica', fa: tempo },
        { x: 2, y: 260, w: 62, h: 21, nome: 'Fai ripetere: toglie una risposta sbagliata, la convinzione scende di 4', fa: ripeti },
        { x: 66, y: 260, w: 62, h: 21, nome: 'Zaino', fa: zaino },
        { x: 2, y: 111, w: 126, h: 36, nome: 'Rileggi la domanda', fa: sfoglia, fuori: true }
      ]);
    }
    function sfoglia() { const q = st.domanda, pagine = Math.ceil(q.righe.length / 3); if (pagine > 1) q.pag = (q.pag + 1) % pagine; }
    function risposte() {
      st.fase = 'rispondi'; st.sotto = 'risposte'; st.scelta = -1;
      const lista = st.opzioni.map((o, i) => ({ x: 2, y: 162 + i * 40, w: 126, h: 38, nome: 'Risposta ' + (i + 1) + ': ' + o.t, fa: () => scegli(i), spento: !!o.tolta }));
      lista.push({ x: 2, y: 149, w: 126, h: 11, nome: 'Torna alle mosse', fa: mosse, fuori: true }, { x: 2, y: 111, w: 126, h: 36, nome: 'Rileggi la domanda', fa: sfoglia, fuori: true });
      bottoni(lista); voce.textContent = st.q.q + ' ' + st.opzioni.filter(o => !o.tolta).map((o, i) => (i + 1) + ': ' + o.t).join('. ');
    }
    // di una spiegazione, le prime frasi che stanno in poche righe
    function inBreve(testo, righeMax) {
      const frasi = P.pulisci(testo).match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || []; let out = '';
      for (const f of frasi) { const prova = (out + f).trim(); if (!P.leggibile(prova) || P.aCapo(prova, 114, FT).length > righeMax) break; out = prova + ' '; }
      return out.trim();
    }
    function scegli(i) {
      const o = st.opzioni[i], q = st.q; if (!o || o.tolta || st.fase !== 'rispondi') return;
      st.scelta = i;
      if (o.ok) {
        st.conv = Math.min(100, st.conv + 18 + (st.pulita ? 2 : 0)); st.giuste++; if (st.pulita) st.pulite++; st.arrabbiato = 0; st.espr = 'contento'; guarisci(2);
        cambia((s, di) => { di.giuste = (+di.giuste || 0) + 1; });
        Suoni.nota(660, .09, 'square', .035); Suoni.nota(880, .15, 'square', .035, 0, .09);
        if (st.pulita) vola('+2 SENZA COLPI', C.AZZURRO, 52, 22);
        parla(scegliUna(car.giusto), prossima);
      } else {
        st.luc = Math.max(1, st.luc - 3); st.arrabbiato = 1; st.espr = 'seccato'; st.scossa = ridotto() ? 0 : .18;
        st.sbagliate.push({ q: q.q, giusta: q.giusta, cap: q.cap || '', slug: q.slug || '' });
        Suoni.nota(220, .22, 'sawtooth', .04, 110);
        const giusta = P.pulisci(q.giusta), perche = q.e ? inBreve(q.e, 6) : '';
        parla(scegliUna(car.sbagliato) + ' La risposta era: ' + giusta + (/[.!?]$/.test(giusta) ? '' : '.') + (perche ? ' ' + perche : ''), prossima);
      }
    }
    function prossima() { if (st.n + 1 < domande.length) domanda(st.n + 1); else verdetto(); }
    function tempo() {
      if (st.usati.tempo >= 2) return parla(car.basta, mosse);
      st.usati.tempo++; st.aiuti++; guarisci(4); parla(scegliUna(car.tempo), () => raffica(true));
    }
    function ripeti() {
      const sb = st.opzioni.filter(o => !o.ok && !o.tolta);
      if (st.usati.ripeti >= 1 || sb.length < 2) return parla(car.gia, mosse);
      st.usati.ripeti++; st.aiuti++; st.conv = Math.max(0, st.conv - 4); sb[Math.floor(rnd() * sb.length)].tolta = true;
      parla(scegliUna(car.ripeti) + ' ' + st.q.q, () => nota('Una risposta sbagliata è sparita. Convinzione -4.', mosse));
    }
    function zaino() {
      st.fase = 'zaino'; const O = st.oggetti;
      bottoni([
        { x: 2, y: 237, w: 62, h: 21, nome: 'Caffè: lucidità più 8. Ne resta ' + O.caffe, fa: () => usa('caffe'), spento: !O.caffe },
        { x: 66, y: 237, w: 62, h: 21, nome: 'Acqua: la prossima raffica va al rallentatore. Ne resta ' + O.acqua, fa: () => usa('acqua'), spento: !O.acqua },
        { x: 2, y: 260, w: 62, h: 21, nome: 'Amuleto: para il prossimo colpo. Ne resta ' + O.amuleto, fa: () => usa('amuleto'), spento: !O.amuleto },
        { x: 66, y: 260, w: 62, h: 21, nome: 'Indietro', fa: mosse }
      ]);
      voce.textContent = 'Zaino: caffè ' + O.caffe + ', acqua ' + O.acqua + ', amuleto ' + O.amuleto + '.';
    }
    function usa(che) {
      if (!st.oggetti[che]) return; st.oggetti[che]--; st.aiuti++;
      Suoni.nota(700, .06, 'triangle', .04); Suoni.nota(1050, .1, 'triangle', .04, 0, .06);
      if (che === 'caffe') { guarisci(8); nota('Un caffè. Lucidità +8.', mosse); }
      else if (che === 'acqua') { st.lento = true; nota('Un sorso d\'acqua. La prossima raffica andrà al rallentatore.', mosse); }
      else { st.scudo = true; nota('Stringi l\'amuleto. Il prossimo colpo non conterà.', mosse); }
    }
    function verdetto() {
      const voto = votoDi(st.conv), superato = voto >= 18, lode = st.conv >= 100 && !st.aiuti;
      st.espr = superato ? 'contento' : 'seccato'; st.sotto = 'campo'; st.domanda = null; st.n = domande.length;
      if (superato) { [523, 659, 784, 1047].forEach((f, i) => Suoni.nota(f, .14, 'square', .035, 0, i * .11)); } else Suoni.nota(196, .5, 'sawtooth', .04, 82);
      const frase = !superato ? car.no : lode ? 'Trenta e lode. ' + car.lode : NUMERI[voto] + '. ' + (voto >= 27 ? car.alto : voto >= 22 ? car.medio : car.basso);
      parla(frase, () => chiudi({ voto, superato, lode }));
    }
    function ko() {
      st.S = null; st.espr = 'seccato'; st.domanda = null; Suoni.nota(196, .5, 'sawtooth', .04, 70);
      parla(car.ko, () => chiudi({ voto: 0, superato: false, lode: false, ko: true }));
    }
    function chiudi(r) {
      if (st.finito) return; st.finito = true; bottoni([]);
      alla(Object.assign(r, { giuste: st.giuste, pulite: st.pulite, luc: st.luc, conv: st.conv, sbagliate: st.sbagliate, quante: domande.length }));
    }
    function colpito(o) {
      if (st.inv > 0 || st.fase !== 'raffica') return false;
      if (st.scudo) { st.scudo = false; st.inv = .9; if (st.S && st.S.sprizza) { st.S.sprizza(st.px, st.py, 0, C.GIALLO, 0, 7); st.S.sprizza(st.px, st.py, 6, C.GIALLO, 50); } vola('PARATO', C.GIALLO); Suoni.nota(880, .09, 'triangle', .05); return true; }
      st.luc = Math.max(0, st.luc - o.danno); st.pulita = false; st.inv = INV; if (st.S && st.S.sprizza) st.S.sprizza(st.px, st.py, 9, '#FF8A7A', 58); st.scossa = ridotto() ? 0 : .22; vola('-' + o.danno, '#FF8A7A');
      Suoni.fruscio(.16, .08, 520); Suoni.nota(150, .16, 'sawtooth', .045, 60);
      if (st.luc <= 0) ko();
      return true;
    }

    /* ---------- il tempo che passa ---------- */
    function aggiorna(dt) {
      st.t += dt;
      const d = st.dial;
      if (st.fase === 'parla' && d) { const tot = quantiSegni(d); if (d.car < tot) { const prima = Math.floor(d.car / 3); d.car = Math.min(tot, d.car + dt * 46); if (d.chi === 'prof' && Math.floor(d.car / 3) > prima) Suoni.nota(tono + (Math.floor(d.car) % 4) * 14, .028, 'square', .012); } }
      st.convM += limita(st.conv - st.convM, -dt * 40, dt * 40); st.lucM += limita(st.luc - st.lucM, -dt * 16, dt * 16);
      st.inv = Math.max(0, st.inv - dt); st.scossa = Math.max(0, st.scossa - dt); st.esclama = Math.max(0, st.esclama - dt);
      for (let i = st.volanti.length - 1; i >= 0; i--) { st.volanti[i].t += dt; if (st.volanti[i].t > 1) st.volanti.splice(i, 1); }
      if (st.fase === 'raffica' && st.S) {
        const S = st.S, kx = (st.tasti.d ? 1 : 0) - (st.tasti.s ? 1 : 0), ky = (st.tasti.g ? 1 : 0) - (st.tasti.u ? 1 : 0);
        if (kx || ky) { const n = Math.hypot(kx, ky); st.px += kx / n * 80 * dt; st.py += ky / n * 80 * dt; }
        // certe raffiche spingono il viso (la corrente, il respiro, il gradiente)
        const lenta = S.lento ? .55 : 1; st.px += S.spinta.x * dt * lenta; st.py += S.spinta.y * dt * lenta;
        st.px = limita(st.px, 8, AW - 8); st.py = limita(st.py, 8, AH - 8); S.px = st.px; S.py = st.py;
        if (passoRaffica(S, dt * lenta, colpito) && st.fase === 'raffica') { st.tasti = {}; st.trascina = null; primaVolta('mossa', 'Ora tocca a te. «Rispondi» apre le tre risposte; le altre mosse aiutano, ma hanno un prezzo.', mosse); }
      }
    }

    /* ---------- il disegno ---------- */
    function fascia() {
      ret(x, 0, 0, W - 1, 18, C.NERO); ret(x, 0, 19, W - 1, 19, C.LEGNO_C);
      P.scrivi(x, 4, 2, prof.breve, C.CREMA, F57);
      const t = st.n < 0 ? 'ESAME' : st.n >= domande.length ? 'VERBALE' : 'DOMANDA ' + (st.n + 1) + '/' + domande.length; P.scrivi(x, W - 4 - P.largo(t, F35), 3, t, C.MUTO, F35);
      P.scrivi(x, 4, 12, 'CONVINZIONE', C.MUTO, F35);
      ret(x, 50, 11, 125, 16, C.INK); cornice(x, 50, 11, 125, 16, C.CREMA_O); [[50, 11], [125, 11], [50, 16], [125, 16]].forEach(p => pt(x, p[0], p[1], C.NERO));
      [69, 88, 106].forEach(i => ret(x, i, 12, i, 15, C.LEGNO));
      const w = Math.round(74 * limita(st.convM, 0, 100) / 100);
      if (w > 0) { ret(x, 51, 12, 50 + w, 15, C.BLU); ret(x, 51, 12, 50 + w, 12, '#BFE0FF'); ret(x, 51, 15, 50 + w, 15, '#2F6FB8'); [69, 88, 106].forEach(i => { if (i <= 50 + w) ret(x, i, 13, i, 15, '#2F6FB8'); }); if (w < 74) ret(x, 51 + w, 12, 51 + w, 15, C.BIANCO); }
      pt(x, 91, 10, C.GIALLO); pt(x, 91, 17, C.GIALLO);                 // la tacca del diciotto (54 di convinzione)
    }
    function scena() {
      x.drawImage(arte.dietro, 0, 0);
      const ora = new Date(), am = (ora.getMinutes() + ora.getSeconds() / 60) / 60 * Math.PI * 2, ah = ((ora.getHours() % 12) + ora.getMinutes() / 60) / 12 * Math.PI * 2;      // le lancette segnano l'ora vera
      linea(x, 117, 33, 117 + Math.sin(am) * 4, 33 - Math.cos(am) * 4, C.INK); linea(x, 117, 33, 117 + Math.sin(ah) * 2.4, 33 - Math.cos(ah) * 2.4, C.INK); pt(x, 117, 33, C.VINO);
      const d = st.dial, dice = st.fase === 'parla' && d && d.chi === 'prof' && d.car < quantiSegni(d);
      const giu = ridotto() ? 0 : dice ? Math.floor(st.t * 9) % 2 : (Math.sin(st.t * 1.6) > .6 ? 1 : 0);
      x.drawImage(figure[st.espr] || figure.neutro, 52, 37 + giu);
      x.drawImage(arte.davanti, 0, 0);
      if (st.esclama > 0 && (ridotto() || Math.floor(st.esclama * 10) % 2 === 0)) { ret(x, 105, 40, 111, 52, C.NERO); ret(x, 106, 41, 110, 51, C.GIALLO); ret(x, 107, 42, 109, 47, C.NERO); ret(x, 107, 49, 109, 50, C.NERO); }
    }
    function fumettoE() {
      const d = st.fase === 'parla' ? st.dial : null;
      if (d) {
        const prof_ = d.chi === 'prof', righe = dellaPagina(d), y0 = 115 + (3 - righe.length) * 5; let resto = Math.floor(d.car);
        x.drawImage(prof_ ? FUMETTO.prof : FUMETTO.nota, 0, 0);
        righe.forEach((r, i) => { if (resto > 0) P.scrivi(x, 8, y0 + i * 10, r, prof_ ? C.INK : C.VINO, FT, 1, resto); resto -= r.length; });
        if (d.car >= quantiSegni(d) && Math.floor(st.t * 2.4) % 2 === 0) [5, 3, 1].forEach((w, i) => ret(x, 120 - (w >> 1), 139 + i, 120 + (w >> 1), 139 + i, C.VINO));
      } else if (st.domanda) {
        const q = st.domanda, righe = q.righe.slice(q.pag * 3, q.pag * 3 + 3), y0 = 115 + (3 - righe.length) * 5, pagine = Math.ceil(q.righe.length / 3);
        x.drawImage(FUMETTO.prof, 0, 0);
        righe.forEach((r, i) => P.scrivi(x, 8, y0 + i * 10, r, C.INK, FT));
        if (pagine > 1) { const t = (q.pag + 1) + '/' + pagine; ret(x, 113, 138, 125, 144, C.INK); P.scrivi(x, 115, 139, t, C.GIALLO, F35); }
      }
    }
    function campo() {
      ret(x, 3, 150, 126, 215, C.CAMPO2); cornice(x, 3, 150, 126, 215, C.CREMA);
      [[3, 150], [126, 150], [3, 215], [126, 215]].forEach(p => pt(x, p[0], p[1], C.INK)); [[4, 151], [125, 151], [4, 214], [125, 214]].forEach(p => pt(x, p[0], p[1], C.CREMA));
      x.drawImage(CAMPO, AX, AY);
      x.save(); x.beginPath(); x.rect(AX, AY, AW, AH); x.clip(); x.translate(AX, AY);
      const S = st.S;
      if (S) disegnaRaffica(x, S, st.t, ris);
      const tx = Math.round(st.px), ty = Math.round(st.py);
      x.globalCompositeOperation = 'lighter'; if (st.scudo) x.drawImage(ALONE_SCUDO, tx - 15, ty - 15); else x.drawImage(ALONE_IO, tx - 18, ty - 18); x.globalCompositeOperation = 'source-over';
      if (!(st.inv > 0 && Math.floor(st.t * 14) % 2)) x.drawImage(figure.io, tx - 10, ty - 10);
      x.restore();
      if (S && st.fase === 'raffica') {
        P.scrivi(x, AX + 3, AY + 3, S.tipi.map(titoloRaffica).join(' + ') + (S.lento ? ' (LENTO)' : ''), C.VIOLA, F35);
        const resta = Math.round(AW * limita(1 - S.t / S.dur, 0, 1)); if (resta > 0) ret(x, AX, AY + AH - 1, AX + resta - 1, AY + AH - 1, '#8A76A0');
      }
    }
    function hud() {
      const lv = Math.round(st.lucM), poca = lv <= 6;
      P.scrivi(x, 4, 220, 'LUCIDITÀ', C.CREMA, F57); P.scrivi(x, 50, 222, lv + '/' + LUC, poca ? '#FF9A7A' : C.MUTO, F35);
      const pieno = poca ? '#FF7A6B' : C.VERDE, chiaro = poca ? '#FFC0B0' : '#B4F0B8', scuro = poca ? '#B03A3A' : '#2F8F3F';
      for (let i = 0; i < 10; i++) {
        const x0 = 4 + i * 6, quanto = lv >= i * 2 + 2 ? 5 : lv === i * 2 + 1 ? 2 : 0;
        ret(x, x0, 229, x0 + 4, 233, C.NERO); cornice(x, x0, 229, x0 + 4, 233, C.LEGNO);
        if (quanto) { ret(x, x0, 229, x0 + quanto - 1, 233, pieno); ret(x, x0, 229, x0 + quanto - 1, 229, chiaro); ret(x, x0, 233, x0 + quanto - 1, 233, scuro); }
      }
      const voto = votoDi(st.convM), tv = String(voto), xv = 126 - P.largo(tv, F57, 2);
      P.scrivi(x, 77, 227, 'VOTO', C.MUTO, F57); P.scrivi(x, xv + 1, 221, tv, C.NERO, F57, 2); P.scrivi(x, xv, 220, tv, voto >= 18 ? C.GIALLO : '#FF9A7A', F57, 2);
    }
    function tasti() {
      const attiva = st.fase === 'mossa', zaino = st.fase === 'zaino', O = st.oggetti, cosi = attiva ? '' : 'spento';
      const voci = zaino ? [[['CAFFÈ'], { sinistra: true, sotto: '+8 LUCIDITÀ', angolo: '×' + O.caffe, stato: O.caffe ? '' : 'spento' }], [['ACQUA'], { sinistra: true, sotto: 'RAFFICA LENTA', angolo: '×' + O.acqua, stato: O.acqua ? '' : 'spento' }],
        [['AMULETO'], { sinistra: true, sotto: 'PARA UN COLPO', angolo: '×' + O.amuleto, stato: O.amuleto ? '' : 'spento' }], [['INDIETRO'], { stato: '' }]]
        : [[['RISPONDI'], { stato: attiva ? 'primo' : 'spento' }], [['PRENDI', 'TEMPO'], { stato: cosi }], [['FAI', 'RIPETERE'], { stato: cosi }], [['ZAINO'], { stato: cosi }]];
      voci.forEach((v, i) => tasto(x, i % 2 ? 66 : 2, i < 2 ? 237 : 260, 62, 21, v[0], Object.assign(v[1], { scelto: (attiva || zaino) && st.evid && st.sel === i })));
    }
    function pannello() {
      ret(x, 0, 148, W - 1, H - 1, C.INK);
      const libero = st.fase === 'rispondi';
      ret(x, 2, 149, 127, 159, libero ? C.LEGNO : C.LEGNO_S); cornice(x, 2, 149, 127, 159, C.NERO);
      [0, 1, 2].forEach(i => ret(x, 5 + i, 154 - i, 5 + i, 154 + i, libero ? C.CREMA : C.LEGNO_C)); P.scrivi(x, 12, 152, 'TORNA ALLE MOSSE', libero ? C.CREMA : C.LEGNO_C, F35);
      st.opzioni.forEach((o, i) => {
        const y0 = 162 + i * 40, y1 = y0 + 37, detto = st.scelta >= 0, giusta = detto && o.ok, errata = detto && st.scelta === i && !o.ok, spenta = o.tolta || (detto && !giusta && !errata);
        const fondo = giusta ? '#C9F2CC' : errata ? '#F7C7C0' : spenta ? '#6E5D4A' : C.CREMA, chiaro = giusta ? '#EAFFEC' : errata ? '#FFE4DE' : spenta ? '#8A7860' : C.BIANCO, scuro = giusta ? '#7FC98A' : errata ? '#D98A80' : spenta ? '#544636' : C.CREMA_O;
        ret(x, 3, y0 + 1, 128, y1 + 1, C.NERO); ret(x, 2, y0, 127, y1, fondo); cornice(x, 2, y0, 127, y1, C.INK);
        ret(x, 3, y0 + 1, 126, y0 + 1, chiaro); ret(x, 3, y0 + 1, 3, y1 - 1, chiaro); ret(x, 3, y1 - 2, 126, y1 - 1, scuro); ret(x, 126, y0 + 2, 126, y1 - 1, scuro);
        [[2, y0], [127, y0], [2, y1], [127, y1]].forEach(p => pt(x, p[0], p[1], C.INK));
        ret(x, 6, y0 + 13, 14, y0 + 23, spenta ? '#3A2E22' : C.INK); P.scrivi(x, 8, y0 + 15, String(i + 1), giusta ? C.VERDE : errata ? C.ROSSO : spenta ? '#8A7860' : C.GIALLO, F57);
        const ty = y0 + 4 + (3 - o.righe.length) * 5; o.righe.forEach((r, j) => P.scrivi(x, 18, ty + j * 10, r, spenta ? '#3A2E22' : C.INK, FT));
        if (libero && st.evid && st.sel === i && !o.tolta) { cornice(x, 1, y0 - 1, 128, y1 + 1, C.GIALLO); }
      });
    }
    function disegna() {
      x.setTransform(1, 0, 0, 1, 0, 0); ret(x, 0, 0, W - 1, H - 1, C.INK);
      if (st.scossa > 0) x.setTransform(1, 0, 0, 1, Math.round((Math.random() - .5) * 3), Math.round((Math.random() - .5) * 3));
      fascia(); scena(); fumettoE();
      if (st.sotto === 'risposte') pannello(); else { campo(); hud(); tasti(); }
      st.volanti.forEach(v => { const y = Math.round(v.y - v.t * 12), w = P.largo(v.testo, F57), x0 = Math.round(limita(v.x - w / 2, 2, W - w - 3)); if (v.t > .75 && Math.floor(v.t * 20) % 2) return; P.scrivi(x, x0 + 1, y + 1, v.testo, C.NERO, F57); P.scrivi(x, x0, y, v.testo, v.colore, F57); });
      x.setTransform(1, 0, 0, 1, 0, 0); vista.mostra();
    }
    function passo(ts) {
      giro = requestAnimationFrame(passo);
      const dt = Math.min(.05, Math.max(0, (ts - (ultimo || ts)) / 1000)); ultimo = ts;
      if (!st.finito) aggiorna(dt);
      disegna();
    }

    /* ---------- tastiera, dito, mouse ---------- */
    const FRECCE = { ArrowLeft: 's', ArrowRight: 'd', ArrowUp: 'u', ArrowDown: 'g', a: 's', d: 'd', w: 'u', s: 'g', A: 's', D: 'd', W: 'u', S: 'g' };
    function tastoGiu(ev) {
      if (st.finito || !nodo.isConnected || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const dir = FRECCE[ev.key], sulBottone = !!(ev.target && ev.target.closest && ev.target.closest('.or-sopra'));
      if (st.fase === 'raffica') { if (dir) { st.tasti[dir] = true; ev.preventDefault(); } else if (ev.key === ' ') ev.preventDefault(); return; }
      if (st.fase === 'parla') { if (((ev.key === 'Enter' || ev.key === ' ') && !sulBottone) || ev.key === 'ArrowRight') { ev.preventDefault(); Suoni.sveglia(); avanti(); } return; }
      const vive = st.bott.map((b, i) => (b.fuori ? -1 : i)).filter(i => i >= 0);
      if (dir && vive.length) {
        ev.preventDefault(); st.evid = true; let i = st.sel;
        if (st.fase === 'rispondi') { const passo_ = dir === 'u' || dir === 's' ? -1 : 1; for (let k = 0; k < vive.length; k++) { i = (i + passo_ + vive.length) % vive.length; if (!st.bott[i].spento) break; } }
        else i = dir === 's' || dir === 'd' ? i ^ 1 : i ^ 2;
        if (st.bott[i] && !st.bott[i].fuori) st.sel = i;
        return;
      }
      if ((ev.key === 'Enter' || ev.key === ' ') && !sulBottone) { ev.preventDefault(); premi(st.sel); return; }
      if (ev.key === 'Escape' || ev.key === 'Backspace') { if (st.fase === 'zaino' || st.fase === 'rispondi') { ev.preventDefault(); mosse(); } return; }
      const n = '1234'.indexOf(ev.key); if (n >= 0 && vive.indexOf(n) >= 0) { ev.preventDefault(); premi(n); }
    }
    function tastoSu(ev) { const dir = FRECCE[ev.key]; if (dir) st.tasti[dir] = false; }
    function ditoGiu(ev) { if (st.fase !== 'raffica') return; Suoni.sveglia(); st.trascina = { id: ev.pointerId, p: vista.punto(ev) }; try { tela.setPointerCapture(ev.pointerId); } catch (e) {} ev.preventDefault(); }
    function ditoVa(ev) { const t = st.trascina; if (!t || t.id !== ev.pointerId || st.fase !== 'raffica') return; const p = vista.punto(ev); st.px = limita(st.px + (p.x - t.p.x) * 1.15, 8, AW - 8); st.py = limita(st.py + (p.y - t.p.y) * 1.15, 8, AH - 8); t.p = p; ev.preventDefault(); }
    function ditoSu(ev) { if (st.trascina && st.trascina.id === ev.pointerId) st.trascina = null; }
    const rimisura = () => vista.misura();
    document.addEventListener('keydown', tastoGiu); document.addEventListener('keyup', tastoSu);
    tela.addEventListener('pointerdown', ditoGiu); tela.addEventListener('pointermove', ditoVa); tela.addEventListener('pointerup', ditoSu); tela.addEventListener('pointercancel', ditoSu);
    const fuoriFuoco = () => { st.tasti = {}; st.trascina = null; };
    window.addEventListener('resize', rimisura); document.addEventListener('cortex:schermo', rimisura); window.addEventListener('blur', fuoriFuoco);
    function via() {
      cancelAnimationFrame(giro); st.finito = true;
      document.removeEventListener('keydown', tastoGiu); document.removeEventListener('keyup', tastoSu); window.removeEventListener('resize', rimisura); document.removeEventListener('cortex:schermo', rimisura); window.removeEventListener('blur', fuoriFuoco);
    }

    parla(prof.intro, () => domanda(0));
    giro = requestAnimationFrame(passo); setTimeout(rimisura, 60);
    return { via, st, avanti, premi, misura: rimisura, mosse, scegli, colpito, disegna, aggiorna,
      // per le prove: una raffica a scelta (tipi, durezza), e saltare quella in corso
      prova(tipi, f, dur) { st.S = nuovaRaffica(prof, tipi, f, dur || 6, rnd); st.S.px = st.px; st.S.py = st.py; st.fase = 'raffica'; st.sotto = 'campo'; bottoni([]); },
      salta() { if (st.fase === 'raffica' && st.S) { st.S.t = st.S.dur + 9; st.S.colpi.length = 0; st.S.avvisi.length = 0; } } };
  }

  /* ================= la pagina: il libretto, l'esame, il verbale ================= */
  // una risposta sta nel suo riquadro se si scrive in tre righe; una domanda va bene se sta in due pagine del fumetto e ha almeno due risposte sbagliate che ci stanno
  const buona = t => { const s = P.pulisci(t); return !!s && P.leggibile(s) && P.aCapo(s, 106, FT).length <= 3; };
  const adatta = d => { const q = P.pulisci(d.q); return P.leggibile(q) && P.aCapo(q, 114, FT).length <= 6 && buona(d.giusta) && d.altre.filter(buona).length >= 2; };
  // le domande di un esame: dal corso del professore (due fra quelle sbagliate studiando, se ce ne sono); se il corso non si riesce a leggere, quelle di riserva
  function domandeDi(prof) {
    return G.conCatalogo().then(() => { const tutti = G.corsi(), c = tutti.find(k => k.slug === prof.slug) || (G.anteprima() ? tutti[0] : null); if (!c) throw new Error('corso'); return G.leggiCorso(c); })
      .then(d => {
        const adatte = d.quiz.filter(adatta); if (adatte.length < QUANTE) throw new Error('poche');
        const sb = G.progressiDi(d.chiave).sbagliate, mie = G.mescola(adatte.filter(k => sb[k.id])).slice(0, 2), altre = G.mescola(adatte.filter(k => mie.indexOf(k) < 0));
        return G.mescola(mie.concat(altre.slice(0, QUANTE - mie.length)));
      }).catch(() => G.mescola(G.DI_RISERVA.filter(adatta)).slice(0, QUANTE));
  }
  // figure di ripiego, se il motore degli avatar non c'e': un busto e un viso fatti di rettangoli
  function finta(busto, colore) {
    const n = busto ? 64 : 20, c = P.nuova(n, n), x = c.getContext('2d'), k = n / 20;
    const r = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(Math.round(a * k), Math.round(b * k), Math.round(w * k), Math.round(h * k)); };
    if (busto) { r(3, 14, 14, 6, C.NERO); r(4, 15, 12, 5, colore); }
    r(5, busto ? 3 : 2, 10, 12, C.NERO); r(6, busto ? 4 : 3, 8, 10, '#E8B48C'); r(6, busto ? 4 : 3, 8, 3, '#5A4030'); r(7, busto ? 9 : 8, 2, 1, C.NERO); r(11, busto ? 9 : 8, 2, 1, C.NERO); r(8, busto ? 12 : 11, 4, 1, '#8A4A3A');
    return c;
  }
  function figureDi(prof) {
    const A = window.CortexAvatar; let mio = null;
    try { mio = window.CortexProfilo.riassunto().avatar; } catch (e) {}
    const ripiego = () => ({ neutro: finta(true, prof.colore), contento: finta(true, prof.colore), seccato: finta(true, prof.colore), io: finta(false) });
    if (!A || !A.figura) return Promise.resolve(ripiego());
    const con = piu => Object.assign({}, prof.cfg, piu);
    return Promise.all([A.figura(prof.cfg, 'busto', 64), A.figura(con({ bocca: 'b-sorriso', occhi: 'o-sorridenti' }), 'busto', 64), A.figura(con({ bocca: 'b-piccola', occhi: 'o-decisi', sopracciglia: 's-decise' }), 'busto', 64), A.figura(mio || A.PREDEFINITO, 'viso', 20)])
      .then(t => ({ neutro: t[0], contento: t[1], seccato: t[2], io: t[3] })).catch(ripiego);
  }
  const votoIn = e => (e && +e.voto >= 18 ? (e.lode ? '30L' : String(e.voto)) : '');
  const virgola = n => String(Math.round(n * 10) / 10).replace('.', ',');

  function monta(el) {
    el.innerHTML = '<div class="or"></div>';
    const radice = el.firstChild;
    let esame = null, ritiro = 0;
    const smonta = () => { if (esame) { esame.via(); esame = null; } };

    function libretto() {
      smonta();
      const s = leggi(), A = window.CortexAvatar, fatti = PROFESSORI.filter(p => votoIn(s.esami[p.slug]));
      const media = fatti.length ? fatti.reduce((n, p) => n + +s.esami[p.slug].voto, 0) / fatti.length : 0;
      const riga = p => {
        const e = s.esami[p.slug], v = votoIn(e);
        return '<li><button type="button" class="or-esame-b" data-esame="' + p.slug + '" style="--tinta:' + p.colore + '"><span class="or-faccia" aria-hidden="true">' + (A ? A.svg(p.cfg, { taglio: 'viso', sfondo: false, dim: 44 }) : '') + '</span>' +
          '<span class="or-chi"><b>' + esc(p.titolo) + '</b><span>' + esc(p.nome) + '</span><small>' + esc(p.raffiche.map(nomeRaffica).join(' · ')) + '</small></span><span class="or-voto' + (v ? ' fatto' : '') + '">' + (v || (e && e.volte ? '<small>da ridare</small>' : '<small>da dare</small>')) + '</span></button></li>';
      };
      radice.innerHTML = '<div class="or-libretto gi-pannello"><div class="or-capo"><div><h2>Il libretto</h2>' +
        '<p>Ventisette orali, uno per corso. Il professore fa cinque domande prese dal corso: mentre ci pensi parte la sua raffica, che è solo sua e va schivata, poi scegli la mossa. Ogni risposta giusta alza la sua convinzione, che è anche il voto.</p></div>' +
        '<p class="or-conti"><span><b>' + fatti.length + '</b> su ' + PROFESSORI.length + ' esami superati</span>' + (fatti.length ? '<span><b>' + virgola(media) + '</b> di media</span>' : '') + '</p></div>' +
        ANNI.map((nome, a) => '<section class="or-anno"><h3>' + nome + '</h3><ul>' + PROFESSORI.filter(p => p.anno === a).map(riga).join('') + '</ul></section>').join('') +
        '<p class="or-nota">Ogni esame costa una vita. Voti e libretto restano in questo browser.' + (G.anteprima() ? ' In questa anteprima c\'è un corso solo: tutti i professori fanno domande di Fisica.' : '') + '</p></div>';
    }
    function entra(slug, prova) {
      const prof = PROFESSORI.find(p => p.slug === slug); if (!prof) return Promise.resolve(null);
      if (!prova && !G.vita('orale')) { G.senzaVite(radice, libretto); return Promise.resolve(null); }
      smonta(); Suoni.sveglia();
      radice.innerHTML = '<div class="or-attesa gi-pannello"><p>' + esc(prof.nome) + ' sta arrivando in aula…</p></div>';
      return Promise.all([prova && prova.domande ? Promise.resolve(prova.domande) : domandeDi(prof), figureDi(prof)]).then(t => {
        radice.innerHTML = '<div class="or-esame"><div class="or-tela"><div class="or-sopra"></div></div><p class="or-voce" aria-live="polite"></p>' +
          '<div class="or-sotto"><button type="button" class="gi-sec" data-fa="suono" aria-pressed="' + (Suoni.muto() ? 'false' : 'true') + '">Suoni: ' + (Suoni.muto() ? 'no' : 'sì') + '</button><button type="button" class="gi-sec" data-fa="ritirati">Ritirati</button></div></div>';
        cambia((s, di) => { di.esami = (+di.esami || 0) + 1; });
        esame = Esame(radice.firstChild, prof, t[0], t[1], r => verbale(prof, r), prova);
        if (!prova) G.scorri(radice, 70);
        return esame;
      });
    }
    function verbale(prof, r) {
      let primato = false;
      cambia((s, di) => {
        const e = s.esami[prof.slug] || (s.esami[prof.slug] = {}); e.volte = (+e.volte || 0) + 1;
        if (r.superato) { di.superati = (+di.superati || 0) + 1; if (!(+e.voto >= r.voto)) { e.voto = r.voto; primato = true; } if (r.lode && !e.lode) { e.lode = 1; primato = true; } }
        const fatti = Object.keys(s.esami).filter(k => +s.esami[k].voto >= 18);
        s.superati = fatti.length; s.somma = fatti.reduce((n, k) => n + +s.esami[k].voto, 0); s.lodi = fatti.filter(k => s.esami[k].lode).length;
      });
      G.alProfilo(); if (window.CortexVite) window.CortexVite.fineParita('orale');
      smonta();
      const titolo = r.lode ? 'Trenta e lode!' : r.superato ? 'Esame superato: ' + r.voto : r.ko ? 'Scena muta' : 'Esame non superato';
      const conto = r.giuste + (r.giuste === 1 ? ' risposta giusta' : ' risposte giuste') + ' su ' + r.quante + ' · ' + r.pulite + (r.pulite === 1 ? ' raffica' : ' raffiche') + ' senza colpi · lucidità ' + r.luc + '/' + LUC;
      radice.innerHTML = '<div class="or-fine gi-pannello"><p class="or-fine-chi">' + esc(prof.titolo) + ' · ' + esc(prof.nome) + '</p><h2>' + titolo + '</h2>' +
        '<p class="or-totale"><b>' + (r.superato ? (r.lode ? '30L' : r.voto) : '—') + '</b><span>' + conto + (primato ? ' · è il tuo voto migliore in questo esame' : '') + '</span></p>' +
        (r.superato ? '' : '<p class="or-fine-nota">' + (r.ko ? 'La lucidità è finita: per reggere fino in fondo schiva di più, oppure prendi tempo e bevi il caffè che hai nello zaino.' : 'Per il diciotto servono almeno tre risposte giuste.') + '</p>') +
        (r.sbagliate.length ? '<h3>Da ripassare</h3><ul class="or-ripasso">' + r.sbagliate.map(d => '<li><b>' + esc(d.q) + '</b><span>' + esc(d.giusta) + '</span>' + (d.cap && d.slug ? '<a href="' + esc(new URL('corsi/' + d.slug + '/index.html', G.BASE).href) + '">' + esc(d.cap) + '</a>' : '') + '</li>').join('') + '</ul>' : '') +
        '<div class="gi-azioni"><button type="button" class="btn-grad" data-esame="' + prof.slug + '">' + (r.superato ? 'Ridai l\'esame' : 'Riprova') + '</button><button type="button" class="gi-sec" data-fa="libretto">Torna al libretto</button></div></div>';
      G.scorri(radice, 90);
      const b = radice.querySelector('.btn-grad'); if (b) { try { b.focus({ preventScroll: true }); } catch (e) {} }
    }
    radice.addEventListener('click', ev => {
      const e = ev.target.closest('[data-esame]'); if (e) { entra(e.getAttribute('data-esame')); return; }
      const f = ev.target.closest('[data-fa]'); if (!f) return;
      const che = f.getAttribute('data-fa');
      if (che === 'libretto') libretto();
      else if (che === 'suono') { const muto = Suoni.cambia(); f.textContent = 'Suoni: ' + (muto ? 'no' : 'sì'); f.setAttribute('aria-pressed', muto ? 'false' : 'true'); }
      else if (che === 'ritirati') { if (Date.now() - ritiro < 3500) { ritiro = 0; if (window.CortexVite) window.CortexVite.fineParita('orale'); libretto(); } else { ritiro = Date.now(); f.textContent = 'Tocca ancora per ritirarti'; setTimeout(() => { if (f.isConnected) f.textContent = 'Ritirati'; }, 3500); } }
    });
    libretto();
    // il motore degli avatar arriva dopo questo file: appena c'e', il libretto si ridisegna con le facce dei professori
    if (!window.CortexAvatar) { const poi = () => { if (window.CortexAvatar && radice.querySelector('.or-libretto') && !radice.querySelector('.or-faccia canvas')) libretto(); }; document.addEventListener('DOMContentLoaded', poi, { once: true }); window.addEventListener('load', poi, { once: true }); }
    // per le prove automatiche
    el.__orale = { regole: { INV, LUC, DUREZZA, RAGGIO }, entra, libretto, esame: () => esame, stato: () => (esame ? esame.st : null), professori: () => PROFESSORI, raffiche: slug => Object.keys(NEMICI[slug].raffiche), nuovaRaffica, passoRaffica, distanza, risorse, disegnaRaffica, titoloRaffica, nomeRaffica, adatta, aula, leggi, votoDi };
  }
  document.querySelectorAll('[data-orale]').forEach(monta);
})();
