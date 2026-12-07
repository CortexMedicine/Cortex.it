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
      const tipi = st.n === domande.length - 1 && !extra ? [prof.raffiche[1], prof.raffiche[2]] : [prof.raffiche[(st.n + (extra ? 1 : 0)) % 3]];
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
