/* Cortex: «Accudisci il tuo avatar», nella pagina Profilo. Un piccolo Pou di corsia, fatto per capirsi al primo sguardo.
   Cinque bisogni (sazietà, igiene, riposo, umore, sapere) calano con il tempo; ognuno ha la sua stanza e il suo bottone.
   Sazietà, igiene e umore risalgono con gli oggetti, che arrivano con l'exp guadagnata sul sito (uno ogni 12) oppure, solo quando
   una categoria è finita del tutto, guardando un video con premio (assets/vite.js). Il riposo risale dormendo (gratis, si spegne
   la luce in guardia); il sapere risale da solo con l'exp. Ogni oggetto fa salire una cosa sola.
   Tutto resta su questo dispositivo, nella chiave cortex-cura-v1: niente server e niente account.
   Il tempo che passa si conta a passi di dieci minuti quando la pagina è aperta o la riapri (fino a trenta giorni indietro).
   Se tutte e cinque le barre restano a zero per sette giorni di fila l'avatar muore e il profilo perde tre livelli: il conto
   e la penalita' stanno in assets/profilo.js (cosi' valgono su ogni pagina); qui si tiene aggiornato zeroDa (da quando sono
   tutte a zero) e previsto (quando lo saranno se nessuno se ne occupa), e si mostrano l'allarme e il certificato di decesso. */
(function () {
  'use strict';
  /* ---------- i disegni degli oggetti: 12 x 12 pixel, una lettera per colore (vedi TAVOLOZZA), il punto e' trasparente.
     Il contorno scuro lo aggiunge icona(), come sull'avatar. ---------- */
  const TAVOLOZZA = {
    w: '#F2F5FF', e: '#AEB8D6', l: '#C6CFE6', L: '#8A95B4', d: '#4B5474', k: '#151A2C',
    r: '#EE4B57', R: '#A32634', o: '#FF8A3D', O: '#C25A1C', y: '#FFD45A', Y: '#D29E22',
    t: '#E7B27C', T: '#B07A45', b: '#B9773F', B: '#76482A', s: '#F6D2B8',
    g: '#5ED36E', G: '#2D8A45', m: '#3DF5A6', c: '#5FE0F2', C: '#2A99BD',
    u: '#5B8CFF', U: '#3150B5', p: '#FF6FAF', P: '#A86BFF', v: '#7A4FD6'
  };
  const PIXEL = {
    mela: ['......B.....', '.....B..gg..', '...rrBrrgg..', '..rrrrrrrr..', '.rwwrrrrrrr.', '.rwrrrrrrrr.', '.rrrrrrrrrR.', '.rrrrrrrrrR.', '..rrrrrrrRR.', '..rrrrrrRR..', '....rRRRR...', '............'],
    panino: ['............', '....tttt....', '..ttsstttt..', '.tttttttttt.', '.TTTTTTTTTT.', 'gggggggggggg', '.pppppppppp.', '.yyyyyyyyyy.', '.tttttttttt.', '..TTTTTTTT..', '............', '............'],
    pasta: ['............', '....yyyy....', '..yyrryyyy..', '.yyrrrrryyy.', '.yyrrgrryyy.', 'wyyyrrryyyyw', 'wwyyyyyyyyww', 'lwwwwwwwwwwl', '.llwwwwwwll.', '...llllll...', '............', '............'],
    brodo: ['..e...e.....', '...e...e....', '..e...e.....', '............', '.yyoyyyyoyy.', 'uyyyyyoyyyyu', 'uuyyyyyyyyuu', '.uuuuuuuuuu.', '..uuuuuuuu..', '...UUUUUU...', '....UUUU....', '............'],
    banana: ['..........B.', '.........yB.', '........yy..', '.......yyY..', '......yyyY..', '.....yyyyY..', '...yyyyyY...', '.yyyyyyYY...', 'yyyyyyYY....', 'BYYYYY......', '............', '............'],
    pizza: ['............', '.TTTTTTTTTT.', '.tttttttttt.', '.yyRyyyyyRy.', '..yyyyRyyy..', '..yRyyyyyy..', '...yyyRyy...', '...yyyyyy...', '....yRyy....', '....yyyy....', '.....yy.....', '............'],
    gel: ['....LLLL....', '.....LL.LL..', '....LLLL....', '....llll....', '...cccccc...', '..cccccccc..', '..cwcccccc..', '..cwmmmmcc..', '..ccmmmmcc..', '..ccccccCc..', '..CCCCCCCC..', '............'],
    sapone: ['.........e..', '...e....e.e.', '..e.e....e..', '...e........', '............', '.pppppppppp.', 'pwwppppppppP', 'pwppppppppPP', 'ppppppppppPP', '.PPPPPPPPPP.', '............', '............'],
    spazzolino: ['..........uU', '.........uU.', '........uU..', '.......uU...', '......uU....', '.....uU.....', '....uU......', '..wwuU......', '.mwwu.......', 'mmww........', '.mm.........', '............'],
    deodorante: ['.....dd.....', '....dddd....', '....LLLL....', '....uuuu....', '...uuuuuu...', '...uwuuuu...', '...uwuuuu...', '...uuuuuu...', '...ucccuu...', '...uuuuuu...', '...UUUUUU...', '............'],
    doccia: ['..LLLL......', '..L.........', '..L..LLLLL..', '..L.LllllLL.', '..L.LLLLLLL.', '.....c.c.c..', '....c.c.c...', '.....c.c.c..', '....c.c.c...', '.....c.c.c..', '............', '............'],
    atlante: ['............', '..GGGGGGGG..', '.GggggggggGw', '.GgggwwgggGw', '.GggwggwggGw', '.GgggwwgggGw', '.GggggwgggGw', '.GgggwgwggGw', '.GggggggggGw', '.GGGGGGGGGGw', '..wwwwwwwwww', '............'],
    pallina: ['............', '....pppp....', '..pppppppp..', '.pppppppppp.', '.ppkpppkppp.', '.pppppppppP.', '.pkpppppkpP.', '.ppkkkkkppP.', '..ppppppPP..', '....PPPP....', '............', '............'],
    cuffie: ['............', '....dddd....', '..dd....dd..', '.d........d.', '.d........d.', 'd..........d', 'PPP......PPP', 'PvP......PvP', 'PPP......PPP', '.P........P.', '............', '............'],
    fumetto: ['..rrrrrrrr..', '..ryyyyyyr..', '..ryuuuuyr..', '..ryuwwuyr..', '..ryuuuuyr..', '..ryyyyyyr..', '..rwwwwwwr..', '..rwLLLLwr..', '..rwwwwwwr..', '..rwLLLwwr..', '..rrrrrrrr..', '............'],
    tisana: ['..e..e......', '...e..e.....', '............', '.wwwwwww....', '.wyyyyywww..', '.wyyyyyw..w.', '.wyyyyyw..w.', '.wyyyyywww..', '.wwwwwww....', '..wwwww.....', '............', '............'],
    videochiamata: ['..ddddddddd.', '..dUUUUUUUd.', '..dUppUppUd.', '..dpppppppd.', '..dpppppppd.', '..dUpppppUd.', '..dUUpppUUd.', '..dUUUpUUUd.', '..dUUUUUUUd.', '..ddddddddd.', '..dddwwwddd.', '..ddddddddd.'],
    cuore: ['............', '..rr...rr...', '.rwrr.rrrr..', '.rwrrrrrrr..', '.rrrrrrrrR..', '..rrrrrrR...', '...rrrrR....', '....rrR.....', '.....R......', '............', '............', '............'],
    lapide: ['...dddddd...', '..dLLLLLLd..', '.dLLLddLLLd.', '.dLLLddLLLd.', '.dLddddddLd.', '.dLLLddLLLd.', '.dLLLddLLLd.', '.dLLLLLLLLd.', '.dLLLLLLLLd.', 'GGddddddddGG', 'gGgGgGgGgGgG', '............'],
    pacco: ['............', '...bbbbbb...', '..bbbBBbbb..', '.bbbbBBbbbb.', '.BBBBBBBBBB.', '.bbbbBBbbbb.', '.bbbbBBbbbb.', '.bbbbBBbbbb.', '.bbbbBBbbbb.', '.bbbbBBbbbb.', '.BBBBBBBBBB.', '............'],
    luna: ['............', '....yyyy.w..', '...yyyy.....', '..yyyy......', '..yyy.......', '..yyy....w..', '..yyyy......', '...yyyy.....', '....yyyy....', '............', '............', '............'],
  };
  const CONTORNO = '#0D1120';
  const memoIcone = {};
  // un disegno in SVG: pixel netti, una riga di rettangoli per ogni tratto dello stesso colore, e il contorno tutto intorno
  function icona(id, grigio) {
    const chiave = id + (grigio ? '-g' : '');
    if (memoIcone[chiave]) return memoIcone[chiave];
    const g = PIXEL[id] || PIXEL.pacco, N = 12, pieno = (x, y) => y >= 0 && y < N && x >= 0 && x < N && g[y][x] !== '.' && g[y][x] !== 'e';
    let r = '';
    for (let y = -1; y <= N; y++) for (let x = -1; x <= N; x++) {
      if (pieno(x, y) || (y >= 0 && y < N && x >= 0 && x < N && g[y][x] === 'e')) continue;
      if (pieno(x - 1, y) || pieno(x + 1, y) || pieno(x, y - 1) || pieno(x, y + 1)) r += `<rect x="${x + 1}" y="${y + 1}" width="1" height="1" fill="${CONTORNO}"/>`;
    }
    for (let y = 0; y < N; y++) {
      let x = 0;
      while (x < N) {
        const c = g[y][x]; if (c === '.') { x++; continue; }
        let l = 1; while (x + l < N && g[y][x + l] === c) l++;
        let col = TAVOLOZZA[c] || '#fff';
        if (grigio) { const n = parseInt(col.slice(1), 16), v = Math.round(.3 * (n >> 16) + .59 * (n >> 8 & 255) + .11 * (n & 255)) * .55 + 30 | 0; col = 'rgb(' + v + ',' + v + ',' + (v + 12) + ')'; }
        r += `<rect x="${x + 1}" y="${y + 1}" width="${l}" height="1" fill="${col}"/>`;
        x += l;
      }
    }
    return (memoIcone[chiave] = `<svg viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${r}</svg>`);
  }

  /* ---------- le stanze, in pixel art ----------
     Ogni stanza si disegna qui, pixel per pixel, su una tela grande quanto la scena: alta circa 96 pixel, larga quanto serve.
     Cosi' i pixel restano tutti uguali e interi a ogni larghezza, sul telefono come sul computer (vedi disegnaFondo in 40-vista.js).
     Il pavimento occupa gli ultimi 22 pixel. Al centro c'e' l'avatar: i mobili principali stanno ancorati ai due lati, quelli dietro
     di lui spuntano ai suoi fianchi, e i dettagli in piu' compaiono solo dove la scena e' abbastanza larga (lato = pixel liberi per parte).
     Lo stile e' quello dell'avatar: contorno scuro del colore del mobile, luce in alto a sinistra, ombre che virano al viola, retino
     (dithering) dove un colore passa nell'altro. Le finestre mostrano il cielo dell'ora vera e l'orologio della mensa segna l'ora giusta. */
  const STANZE_PX = (() => {
    const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const mix = (a, b, k) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * k));
    const VIOLA = rgb('#22113C'), CALDO = rgb('#FFF6DE'), NERO = rgb('#0A0D1E'), BIANCO = rgb('#FFFFFF');
    const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
    const soglia = (x, y) => (BAYER[y & 3][x & 3] + .5) / 16;
    // un materiale: base, luce, luce forte, ombra, ombra fonda, contorno
    const mat = h => { const b = typeof h === 'string' ? rgb(h) : h; return { b, l: mix(b, CALDO, .26), ll: mix(b, CALDO, .52), s: mix(b, VIOLA, .3), ss: mix(b, VIOLA, .56), o: mix(b, NERO, .7) }; };
    // un caso ripetibile: la stessa stanza esce sempre uguale
    const seme = n => { let a = n | 0; return () => { a = (Math.imul(a, 1103515245) + 12345) & 0x7fffffff; return a / 0x7fffffff; }; };
    // caratteri di 3 x 5 pixel (lavagna, armadietti, cartelli)
    const F = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111',
      7: '111001001010010', 8: '111101111101111', 9: '111101111001111', A: '010101111101101', C: '011100100100011', E: '111100110100111', I: '111010010010111',
      L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', S: '011100010001110', U: '101101101101111', Z: '111001010100111', ' ': '000000000000000' };

    function tela(W, H) {
      const d = new Uint8ClampedArray(W * H * 4);
      let x0 = 0, y0 = 0, x1 = W, y1 = H;                     // il ritaglio: fuori non si disegna
      const p = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < x0 || y < y0 || x >= x1 || y >= y1) return; const i = (y * W + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; };
      const leggi = (x, y) => { const i = (y * W + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
      const ogni = (x, y, w, h, f) => { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); for (let j = Math.max(y0, y); j < Math.min(y1, y + h); j++) for (let i = Math.max(x0, x); i < Math.min(x1, x + w); i++) f(i, j); };
      const t = {
        W, H, d, p,
        ritaglia(x, y, w, h) { x0 = Math.max(0, x); y0 = Math.max(0, y); x1 = Math.min(W, x + w); y1 = Math.min(H, y + h); },
        libera() { x0 = 0; y0 = 0; x1 = W; y1 = H; },
        r(x, y, w, h, c) { ogni(x, y, w, h, (i, j) => p(i, j, c)); },
        o(x, y, w, h, c) { t.r(x, y, w, 1, c); t.r(x, y + h - 1, w, 1, c); t.r(x, y, 1, h, c); t.r(x + w - 1, y, 1, h, c); },
        // mescola il colore che c'e' gia' (vetri, luci, ombre portate)
        vela(x, y, w, h, c, k) { ogni(x, y, w, h, (i, j) => p(i, j, mix(leggi(i, j), c, k))); },
        // a retino: il colore c su una parte k dei pixel
        retino(x, y, w, h, c, k) { ogni(x, y, w, h, (i, j) => { if (soglia(i, j) < k) p(i, j, c); }); },
        // dall'alto in basso, una banda per colore, col retino dove una passa nell'altra
        bande(x, y, w, h, C, z) {
          const n = C.length, zz = z || .4;
          ogni(x, y, w, h, (i, j) => { const v = Math.min(n - 1e-6, (j - y + .5) / h * n), q = Math.floor(v), f = v - q, k = f < 1 - zz ? 0 : (f - 1 + zz) / zz; p(i, j, q < n - 1 && k > soglia(i, j) ? C[q + 1] : C[q]); });
        },
        linea(ax, ay, bx, by, c, k) {
          ax = Math.round(ax); ay = Math.round(ay); bx = Math.round(bx); by = Math.round(by);
          const dx = Math.abs(bx - ax), dy = -Math.abs(by - ay), sx = ax < bx ? 1 : -1, sy = ay < by ? 1 : -1; let e = dx + dy;
          for (;;) {
            if (k) t.vela(ax, ay, 1, 1, c, k); else p(ax, ay, c);
            if (ax === bx && ay === by) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; ax += sx; } if (e2 <= dx) { e += dx; ay += sy; }
          }
        },
        disco(cx, cy, r, c) { ogni(cx - r - 1, cy - r - 1, 2 * r + 3, 2 * r + 3, (i, j) => { if ((i + .5 - cx) ** 2 + (j + .5 - cy) ** 2 <= r * r) p(i, j, c); }); },
        ovale(cx, cy, rx, ry, c) { ogni(cx - rx - 1, cy - ry - 1, 2 * rx + 3, 2 * ry + 3, (i, j) => { if (((i + .5 - cx) / rx) ** 2 + ((j + .5 - cy) / ry) ** 2 <= 1) p(i, j, c); }); },
        // un alone di luce a tre anelli (niente sfumature continue: e' pixel art)
        alone(cx, cy, r, c, k) { ogni(cx - r, cy - r, 2 * r + 1, 2 * r + 1, (i, j) => { const q = Math.hypot(i + .5 - cx, j + .5 - cy) / r; if (q < 1) p(i, j, mix(leggi(i, j), c, k * (q < .4 ? 1 : q < .7 ? .6 : .3))); }); },
        // un mobile: contorno, luce in alto e a sinistra, ombra in basso e a destra
        blocco(x, y, w, h, m) { t.r(x, y, w, h, m.b); t.r(x + 1, y + 1, w - 2, 1, m.l); t.r(x + 1, y + 1, 1, h - 2, m.l); t.r(x + 1, y + h - 2, w - 2, 1, m.s); t.r(x + w - 2, y + 2, 1, h - 3, m.s); t.o(x, y, w, h, m.o); },
        scritta(x, y, s, c) { for (const ch of String(s).toUpperCase()) { const g = F[ch] || F[' ']; for (let k = 0; k < 15; k++) if (g[k] === '1') p(x + k % 3, y + Math.floor(k / 3), c); x += 4; } },
        // l'ombra a terra sotto un mobile
        ombra(x, y, w) { t.vela(x, y, w, 1, VIOLA, .45); t.vela(x + 1, y + 1, w - 2, 1, VIOLA, .25); }
      };
      return t;
    }

    /* ---------- pezzi che tornano in piu' stanze ---------- */
    // il cielo di una finestra, secondo l'ora: notte, alba, giorno, tramonto, sera (citta' = i palazzi sul fondo)
    function cielo(t, x, y, w, h, o, rnd, citta) {
      const ora = o.ora, f = ora < 5 || ora >= 22 ? 0 : ora < 7 ? 1 : ora < 17 ? 2 : ora < 20 ? 3 : 4, buio = f === 0 || f === 4;
      const C = [['#070B24', '#0E1640', '#1A2458'], ['#2E2A66', '#B4587E', '#FFB27A'], ['#3F8FDA', '#6FB2EC', '#A9D6F6'], ['#2E2464', '#B8466C', '#FF9A4D'], ['#0C1036', '#262058', '#55387A']][f].map(rgb);
      t.ritaglia(x, y, w, h);
      t.bande(x, y, w, h, C, .5);
      if (buio) {
        for (let i = 0; i < Math.max(3, w * h / 28); i++) t.p(x + Math.floor(rnd() * w), y + Math.floor(rnd() * h * .62), rgb(rnd() < .3 ? '#FFF3C4' : '#DDE6FF'));
        const r = Math.max(2, Math.round(Math.min(w, h) * .17)), mx = x + Math.round(w * .68), my = y + Math.round(h * .3);
        t.disco(mx, my, r, rgb('#F4F0D6')); t.disco(mx + Math.max(1, Math.round(r * .55)), my - Math.max(1, Math.round(r * .45)), r, C[0]);
      } else if (f === 2) {
        const nuvola = (cx, cy, s) => { t.ovale(cx, cy + s * .4, 3.4 * s, 1.3 * s, rgb('#DCE8F6')); t.ovale(cx - s, cy, 2 * s, 1.4 * s, rgb('#F6FAFF')); t.ovale(cx + 1.2 * s, cy - .4 * s, 1.8 * s, 1.5 * s, rgb('#F6FAFF')); };
        nuvola(x + w * .3, y + h * .28, Math.max(1.2, w / 13)); nuvola(x + w * .78, y + h * .56, Math.max(1, w / 18));
      } else t.disco(x + Math.round(w * .3), y + Math.round(h * .92), Math.max(2, Math.round(w * .2)), rgb(f === 1 ? '#FFD9A0' : '#FFC46B'));
      if (citta) {
        let xx = x;
        while (xx < x + w) {
          const bw = 3 + Math.floor(rnd() * 5), bh = Math.round(h * (.2 + rnd() * .3)), c = rgb(buio ? '#10142E' : f === 2 ? '#7385AA' : '#3A2E5E');
          t.r(xx, y + h - bh, bw, bh, c);
          if (buio || f === 3) for (let j = y + h - bh + 2; j < y + h - 1; j += 2) for (let i = xx + 1; i < xx + bw - 1; i += 2) if (rnd() < .45) t.p(i, j, rgb('#FFD45A'));
          xx += bw + (rnd() < .3 ? 1 : 0);
        }
      }
      // il riflesso sul vetro
      t.linea(x + 1, y + Math.round(h * .55), x + Math.round(w * .3), y + 1, BIANCO, .22);
      t.linea(x + 3, y + Math.round(h * .62), x + Math.round(w * .36), y + 2, BIANCO, .12);
      t.libera();
    }
    function finestra(t, x, y, w, h, o, rnd, m, citta) {
      t.blocco(x - 2, y - 2, w + 4, h + 4, m);
      cielo(t, x, y, w, h, o, rnd, citta);
      t.r(x + Math.floor(w / 2) - 1, y, 2, h, m.b); t.r(x + Math.floor(w / 2) - 1, y, 1, h, m.l);
      t.r(x, y + Math.floor(h / 2), w, 1, m.b);
      t.blocco(x - 4, y + h + 1, w + 8, 3, m);                          // il davanzale
    }
    // un vaso di terracotta: cx = centro, yb = base
    function vaso(t, cx, yb, w, h) {
      const m = mat('#B5653A');
      for (let j = 0; j < h; j++) { const hw = Math.round(w / 2 - j * .25); t.r(cx - hw, yb - h + j, 2 * hw, 1, m.b); t.p(cx - hw, yb - h + j, m.o); t.p(cx + hw - 1, yb - h + j, m.o); t.p(cx + hw - 2, yb - h + j, m.s); }
      t.r(cx - Math.round(w / 2) - 1, yb - h, w + 2, 2, m.l); t.o(cx - Math.round(w / 2) - 1, yb - h, w + 2, 2, m.o); t.r(cx - Math.round(w / 2) + 1, yb - 1, w - 2, 1, m.o);
    }
    // una pianta a cespuglio: foglie a ovali, prima tutte scure (il contorno) e poi tutte piene, con un filo di luce
    function pianta(t, cx, yb, s, rnd) {
      const f = mat('#3E9A52'), n = 6 + Math.round(s * 2), fo = [];
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * (1.9 / n) * 1.5, l = (5 + rnd() * 3) * s; fo.push([cx + Math.cos(a) * l * .8, yb - 5 * s - 2 + Math.sin(a) * l, 2.3 * s, 1.3 * s + .5, a]); }
      fo.forEach(([x, y, rx, ry]) => t.ovale(x, y, rx + 1, ry + 1, f.o));
      fo.forEach(([x, y, rx, ry], i) => { t.ovale(x, y, rx, ry, i % 2 ? f.b : mix(f.b, rgb('#5ED36E'), .4)); t.p(x - rx * .4, y - ry * .4, f.ll); });
      vaso(t, cx, yb, Math.round(6 * s), Math.round(5 * s));
    }
    // un orologio da muro con l'ora vera
    function orologio(t, cx, cy, r, o) {
      t.disco(cx, cy, r + 1, rgb('#2A1A12')); t.disco(cx, cy, r, rgb('#EFE6D2')); t.disco(cx - .5, cy - .5, r - 1.5, rgb('#FBF6EA'));
      [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([a, b]) => t.p(cx + a * (r - 1), cy + b * (r - 1), rgb('#8A7A66')));
      const mi = (o.min || 0) / 60 * 2 * Math.PI, or = ((o.ora % 12) + (o.min || 0) / 60) / 12 * 2 * Math.PI, c = rgb('#2A1A12');
      t.linea(cx, cy, cx + Math.sin(mi) * (r - 1.6), cy - Math.cos(mi) * (r - 1.6), c);
      t.linea(cx, cy, cx + Math.sin(or) * (r - 3.2), cy - Math.cos(or) * (r - 3.2), c);
      t.p(cx, cy, rgb('#E2424F'));
    }
    // il parquet: assi di lunghezza diversa, sfalsate
    function assi(t, y, H, W, C, rnd) {
      for (let yy = y, r = 0; yy < H; yy += 4, r++) {
        let x = -((r * 11) % 23);
        while (x < W) { const l = 16 + Math.floor(rnd() * 14), c = C[Math.floor(rnd() * C.length)]; t.r(x, yy, l, 4, c); t.r(x, yy, l, 1, mix(c, CALDO, .1)); t.r(x + l - 1, yy, 1, 4, mix(c, VIOLA, .4)); x += l; }
      }
    }
    // un camice bianco appeso (cx = centro, y = la spalla)
    function camice(t, cx, y, h) {
      const m = mat('#E8EEF6');
      for (let j = 0; j < h; j++) { const hw = Math.min(5, 2 + Math.floor(j / 2)); t.r(cx - hw, y + j, hw * 2 + 1, 1, m.b); t.p(cx - hw, y + j, m.o); t.p(cx + hw, y + j, m.o); t.p(cx + hw - 1, y + j, m.s); }
      t.r(cx - 2, y, 5, 1, m.o); t.r(cx, y + 2, 1, h - 2, m.s);
      t.linea(cx - 1, y + 1, cx - 3, y + 7, m.s); t.linea(cx + 1, y + 1, cx + 3, y + 7, m.s);       // i revers
      t.r(cx + 2, y + 10, 3, 3, m.s);                                                               // il taschino
      t.linea(cx - 3, y + 2, cx - 2, y + 9, rgb('#1B2140')); t.linea(cx + 3, y + 2, cx + 2, y + 9, rgb('#1B2140')); t.p(cx, y + 10, rgb('#AEB8D6'));  // il fonendo
    }

    /* ---------- le cinque stanze ---------- */
    const STANZE = {
      // la mensa: piastrelle color terracotta, la lavagna del menu, il distributore d'acqua, il bancone con i vassoi sotto le lampade
      mensa(t, W, H, P, lato, o, rnd) {
        t.bande(0, 0, W, P, ['#2B1E17', '#33251D', '#3B2B21'].map(rgb), .5);
        const z = P - 28, pia = mat('#6A4532'), legno = mat('#8A5A34');
        t.r(0, z, W, P - z, rgb('#3E2A1F'));
        for (let r = 0, y = z + 3; y < P - 3; r++, y += 5) for (let x = r % 2 ? -3 : 0; x < W; x += 6) { t.r(x, y, 5, 4, pia.b); t.r(x, y, 5, 1, pia.l); t.r(x + 4, y + 1, 1, 3, pia.s); }
        t.r(0, z, W, 3, legno.b); t.r(0, z, W, 1, legno.l); t.r(0, z + 2, W, 1, legno.s);
        t.r(0, P - 3, W, 3, rgb('#24170F'));
        const a = rgb('#6E4C31'), b = rgb('#5A3B25');
        for (let y = P; y < H; y++) for (let x = 0; x < W; x++) t.p(x, y, (Math.floor(x / 8) + Math.floor((y - P) / 5)) % 2 ? a : b);
        t.vela(0, P, W, 2, VIOLA, .4); t.vela(0, P + 2, W, 2, VIOLA, .18);
        // la lavagna del menu, con il bordino per i gessetti
        const lw = Math.min(30, lato - 4), ly = 6, lh = 22, gesso = rgb('#DCE8E0'), lav = rgb('#22433A');
        t.blocco(3, ly, lw, lh, legno);
        t.r(5, ly + 2, lw - 4, lh - 4, lav); t.retino(5, ly + 2, lw - 4, lh - 4, rgb('#2A5046'), .22);
        t.scritta(3 + Math.floor((lw - 15) / 2), ly + 4, 'MENU', gesso);
        [['#EE4B57', 11], ['#FFD45A', 14], ['#5ED36E', 17]].forEach(([c, dy]) => { t.r(7, ly + dy, 2, 2, rgb(c)); t.r(11, ly + dy, Math.max(3, lw - 19), 1, mix(gesso, lav, .35)); t.r(lw - 3, ly + dy, 3, 1, gesso); });
        t.blocco(4, ly + lh - 1, lw - 2, 3, legno); t.r(8, ly + lh - 1, 3, 1, gesso);
        // il distributore d'acqua
        const dx = 6, bia = mat('#D9DFEA'), acq = mat('#4FA9E8');
        t.blocco(dx + 2, P - 34, 8, 10, acq); t.r(dx + 4, P - 32, 1, 6, acq.ll); t.r(dx + 3, P - 30, 6, 1, acq.s);
        t.blocco(dx + 4, P - 25, 4, 3, bia);
        t.blocco(dx, P - 23, 12, 23, bia);
        t.r(dx + 2, P - 18, 2, 3, rgb('#3D7BEA')); t.r(dx + 8, P - 18, 2, 3, rgb('#EE4B57'));
        t.r(dx + 2, P - 13, 8, 2, bia.ss); t.r(dx + 2, P - 7, 8, 1, bia.s);
        t.ombra(dx, P, 12);
        // in piu', sui display larghi: l'orologio e il distributore di merendine
        if (lato >= 56) {
          orologio(t, lw + 16, 14, 6, o);
          const vx = lato - 22, vm = mat('#B8343C');
          t.blocco(vx, P - 37, 19, 37, vm);
          t.r(vx + 2, P - 34, 11, 25, rgb('#141A28'));
          for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) t.r(vx + 3 + c * 3, P - 32 + r * 6, 2, 3, rgb(['#FFD45A', '#5ED36E', '#FF6FAF', '#5FE0F2', '#FF8A3D'][(r * 3 + c) % 5]));
          t.vela(vx + 2, P - 34, 11, 25, rgb('#BFE6FF'), .1); t.linea(vx + 3, P - 12, vx + 9, P - 33, BIANCO, .18);
          t.r(vx + 14, P - 31, 3, 7, rgb('#2A1A22')); t.r(vx + 14, P - 22, 3, 2, rgb('#FFD45A'));
          t.r(vx + 2, P - 7, 11, 4, rgb('#0E1220'));
          t.ombra(vx, P, 19);
        }
        // il bancone del self-service: il fronte d'acciaio, il piano, i vassoi sotto il vetro parafiato
        const bx = W - Math.min(46, lato + 14), acc = mat('#7E889E'), top = mat('#B9C3D6');
        t.blocco(bx, P - 18, W - bx + 1, 18, acc);
        for (let x = bx + 9; x < W - 2; x += 10) { t.r(x, P - 16, 1, 12, acc.s); t.r(x + 1, P - 16, 1, 12, acc.l); }
        t.r(bx + 1, P - 4, W - bx, 3, acc.ss);
        const v = P - 34;
        t.r(bx + 2, v, 1, 13, acc.ll); t.r(W - 3, v, 1, 13, acc.ll); t.r(bx + 2, v, W - bx - 4, 1, acc.ll);
        [['#F2C14E', '#D94A3A'], ['#5ED36E', '#EE4B57'], ['#FF8A3D', '#FFD45A']].forEach(([c1, c2], i) => {
          const x = W - 13 - i * 11; if (x < bx + 3) return;
          t.r(x, P - 24, 10, 3, top.ss); t.r(x + 1, P - 24, 8, 2, rgb(c1)); t.r(x + 2, P - 24, 1, 1, rgb(c2)); t.r(x + 5, P - 23, 1, 1, rgb(c2)); t.r(x + 7, P - 24, 1, 1, mix(rgb(c1), CALDO, .5));
        });
        t.vela(bx + 3, v + 1, W - bx - 6, 11, rgb('#BFE6FF'), .1); t.linea(bx + 5, v + 9, bx + 10, v + 2, BIANCO, .25);
        t.blocco(bx - 2, P - 21, W - bx + 3, 4, top);
        // le lampade a sospensione, con il loro cono di luce
        [W - 16, W - 38].forEach((x, i) => {
          if (i && lato < 46) return;
          t.r(x, 0, 1, 6, rgb('#1A120C'));
          const m = mat('#E2A33A');
          for (let j = 0; j < 4; j++) t.r(x - 1 - j, 6 + j, 3 + 2 * j, 1, j === 0 ? m.l : j === 3 ? m.s : m.b);
          t.p(x - 4, 9, m.o); t.p(x + 4, 9, m.o); t.r(x - 1, 10, 3, 1, rgb('#FFF3B0'));
          for (let j = 11; j < P - 21; j++) { const hw = 2 + (j - 11) * .4; t.vela(x - hw, j, 2 * hw + 1, 1, rgb('#FFE2A0'), .07); }
        });
      },

      // lo spogliatoio: piastrelle color acqua, gli armadietti (uno aperto, col camice), la panca, lo specchio e il lavandino
      spogliatoio(t, W, H, P, lato, o, rnd) {
        const pia = mat('#2F6672');
        t.r(0, 0, W, P, rgb('#22505B'));
        for (let y = 1; y < P; y += 6) for (let x = 1; x < W; x += 6) { t.r(x, y, 5, 5, pia.b); t.p(x, y, pia.ll); t.r(x + 1, y, 3, 1, pia.l); t.r(x + 4, y + 1, 1, 4, pia.s); }
        t.vela(0, 0, W, 3, VIOLA, .35); t.vela(0, 3, W, 3, VIOLA, .15);
        t.r(0, P - 3, W, 3, rgb('#173C45'));
        const pa = rgb('#3B4C59'), pb = rgb('#34444F');
        for (let y = P; y < H; y++) for (let x = 0; x < W; x++) t.p(x, y, (Math.floor(x / 9) + Math.floor((y - P) / 4)) % 2 ? pa : pb);
        t.vela(0, P, W, 2, VIOLA, .4);
        for (let i = 0; i < 7; i++) { const x = Math.floor(rnd() * W), y = P + 4 + Math.floor(rnd() * (H - P - 6)); t.r(x, y, 3 + Math.floor(rnd() * 5), 1, rgb('#7FA7BC')); }   // il bagnato
        // i neon
        [Math.round(W * .1), W - Math.round(W * .1) - 18].forEach(x => { t.r(x - 1, 0, 20, 4, rgb('#1E3A44')); t.r(x, 1, 18, 2, rgb('#E6FFFA')); t.vela(x - 6, 4, 30, 3, rgb('#E6FFFA'), .08); });
        // la panca, dietro l'avatar
        const panca = mat('#8A5A34'), bx0 = Math.round(W / 2 - Math.min(54, W * .32)), bx1 = W - bx0;
        t.r(bx0 + 3, P - 10, 2, 10, panca.ss); t.r(bx1 - 5, P - 10, 2, 10, panca.ss);
        t.blocco(bx0, P - 14, bx1 - bx0, 5, panca); t.ombra(bx0, P, bx1 - bx0);
        // gli armadietti: due (o quattro, se c'e' spazio); il secondo e' aperto, con il camice appeso
        const arm = mat('#4E7FA6'), n = lato >= 60 ? 4 : 2, aw = 13;
        for (let i = 0; i < n; i++) {
          const x = 2 + i * aw;
          t.blocco(x, 13, aw, P - 13, arm);
          if (i === 1) {
            t.r(x + 1, 14, aw - 2, P - 15, rgb('#14202C')); t.vela(x + 1, 14, aw - 2, 3, NERO, .4);
            t.r(x + 2, 18, aw - 4, 1, rgb('#8A94AE'));
            camice(t, x + 6, 19, 26);
            t.r(x + 2, P - 9, aw - 4, 2, rgb('#2A3A4E')); t.r(x + 3, P - 11, 4, 2, rgb('#E2424F'));      // le scarpe
            continue;
          }
          for (let j = 0; j < 3; j++) t.r(x + 3, 17 + j * 2, aw - 6, 1, arm.ss);
          t.r(x + 4, 24, 5, 7, rgb('#E8EEF6')); t.scritta(x + 5, 25, String(i + 1), rgb('#2A3550'));
          t.r(x + aw - 4, 36, 2, 7, rgb('#C9D2DE')); t.p(x + aw - 4, 36, BIANCO);
          for (let j = 0; j < 3; j++) t.r(x + 3, P - 10 + j * 2, aw - 6, 1, arm.ss);
        }
        // l'anta aperta, verso di noi
        t.blocco(2 + 2 * aw - 1, 11, 4, P - 9, arm); t.r(2 + 2 * aw, 20, 2, 1, arm.ss); t.r(2 + 2 * aw, 22, 2, 1, arm.ss);
        t.ombra(2, P, n * aw + 3);
        // in piu': il gancio con la divisa verde
        if (lato >= 60) {
          const hx = 2 + n * aw + 10, sc = mat('#3DBA8E');
          t.r(hx - 1, 17, 3, 3, rgb('#9AA6C4'));
          t.blocco(hx - 7, 20, 15, 6, sc); t.blocco(hx - 5, 22, 11, 14, sc); t.r(hx - 4, 25, 9, 1, sc.b);
          t.r(hx - 2, 20, 5, 2, sc.ss); t.r(hx - 1, 22, 3, 1, sc.ss); t.p(hx, 23, sc.ss);
          t.r(hx + 2, 28, 3, 3, sc.s); t.r(hx - 4, 34, 9, 1, sc.s);
        }
        // lo specchio, il lavandino con il sapone, il sifone
        const sw = Math.min(24, lato - 6), sx = W - sw - 4, cor = mat('#C8D2DE'), por = mat('#E6ECF6');
        t.blocco(sx + 2, 9, sw - 4, 23, cor);
        t.bande(sx + 4, 11, sw - 8, 19, ['#9FD0E0', '#7DB4C8', '#6A9EB4'].map(rgb), .5);
        t.linea(sx + 5, 26, sx + 12, 13, rgb('#DDF4FA')); t.linea(sx + 7, 28, sx + 15, 14, rgb('#C4E6F0'));
        const mc = sx + Math.floor(sw / 2);
        t.r(mc - 1, P - 35, 2, 5, rgb('#AEB8D6')); t.r(mc - 3, P - 35, 5, 1, rgb('#AEB8D6')); t.p(mc - 3, P - 34, rgb('#AEB8D6'));
        t.blocco(sx, P - 30, sw, 6, por); t.r(sx + 2, P - 29, sw - 4, 2, por.s);
        t.blocco(sx + sw - 6, P - 36, 4, 6, mat('#FF8FB8')); t.r(sx + sw - 5, P - 38, 2, 2, rgb('#F2F5FF'));
        t.r(mc - 1, P - 24, 3, 24, rgb('#7C879C')); t.r(mc - 1, P - 24, 1, 24, rgb('#A8B2C6'));
        // in piu': il cartello giallo del pavimento bagnato
        if (lato >= 60) { const gx = sx - 16, gi = mat('#FFC93D'); for (let j = 0; j < 15; j++) { const hw = 1 + Math.floor(j / 2.6); t.r(gx + 6 - hw, P - 15 + j, hw * 2 + 1, 1, gi.b); t.p(gx + 6 - hw, P - 15 + j, gi.o); t.p(gx + 6 + hw, P - 15 + j, gi.o); t.p(gx + 5 + hw, P - 15 + j, gi.s); } t.r(gx + 5, P - 8, 3, 1, NERO); t.r(gx + 6, P - 10, 1, 2, NERO); t.ombra(gx, P, 13); }
      },

      // la guardia: carta da parati a righe, il letto, la bacheca dei turni, la finestra sulla citta' con le tende, il comodino con la lampada
      guardia(t, W, H, P, lato, o, rnd) {
        const m1 = rgb('#2A2448'), m2 = rgb('#2F2952');
        for (let y = 0; y < P; y++) for (let x = 0; x < W; x++) t.p(x, y, x % 8 < 4 ? m1 : m2);
        t.vela(0, 0, W, 4, VIOLA, .35);
        t.r(0, P - 3, W, 3, rgb('#1A1530'));
        assi(t, P, H, W, ['#3A2E46', '#34293F', '#3F3250'].map(rgb), rnd);
        t.vela(0, P, W, 2, VIOLA, .4);
        // il letto: testiera, materasso, coperta con le pieghe, cuscino
        const bx1 = Math.round(W / 2 + 8), le = mat('#6A4A6E'), cop = mat('#4B5AA8'), len = mat('#DCE0F2'), cus = mat('#EEF0FA');
        t.r(8, P - 6, 2, 6, le.ss); t.r(bx1 - 5, P - 6, 2, 6, le.ss);
        t.blocco(3, P - 11, bx1 - 3, 5, le);
        t.blocco(4, P - 21, bx1 - 5, 11, len);
        t.blocco(16, P - 25, bx1 - 18, 17, cop); t.r(17, P - 20, bx1 - 20, 1, cop.s);
        for (let x = 28; x < bx1 - 8; x += 10) { t.linea(x, P - 19, x + 2, P - 10, cop.s); t.linea(x + 1, P - 19, x + 3, P - 10, cop.l); }
        t.blocco(16, P - 25, 6, 14, len);
        t.blocco(6, P - 29, 12, 9, cus); t.r(9, P - 25, 6, 1, cus.s); t.r(8, P - 27, 3, 1, cus.ll);
        t.blocco(0, P - 40, 7, 40, le); t.r(1, P - 39, 5, 1, le.ll); t.r(2, P - 36, 3, 8, le.s);
        t.ombra(3, P, bx1 - 3);
        // la bacheca dei turni, con tre foglietti
        const bw = Math.min(26, lato - 6), bk = 8, sughero = rgb('#B98A56');
        t.blocco(bk, 9, bw, 17, mat('#7A5236'));
        t.r(bk + 2, 11, bw - 4, 13, sughero); t.retino(bk + 2, 11, bw - 4, 13, rgb('#A47646'), .3);
        t.ritaglia(bk + 2, 11, bw - 4, 13);
        [['#F2F5FF', 2, 1, 6, 7], ['#FFE07A', 9, 3, 6, 6], ['#FF9EC4', 16, 1, 5, 8]].forEach(([c, dx, dy, w2, h2]) => {
          const m = mat(c); t.r(bk + dx, 11 + dy, w2, h2, m.b); t.r(bk + dx + w2 - 1, 11 + dy + 1, 1, h2 - 1, m.s);
          for (let j = 2; j < h2 - 1; j += 2) t.r(bk + dx + 1, 11 + dy + j, w2 - 2, 1, m.ss);
          t.p(bk + dx + Math.floor(w2 / 2), 11 + dy, rgb('#E2424F'));
        });
        t.libera();
        // la finestra sulla citta', con il bastone e le tende
        const fw = Math.min(22, lato - 10), fx = W - fw - 7, fy = 9, fh = 24, tel = mat('#5A4A7E'), ten = mat('#7A3E6A');
        t.r(fx - 8, fy - 5, fw + 16, 2, rgb('#C8A060')); t.r(fx - 8, fy - 5, fw + 16, 1, rgb('#E8C888'));
        finestra(t, fx, fy, fw, fh, o, rnd, tel, true);
        [fx - 7, fx + fw + 2].forEach(x => { t.blocco(x, fy - 4, 6, fh + 14, ten); t.r(x + 2, fy - 2, 1, fh + 10, ten.s); t.r(x + 4, fy - 2, 1, fh + 10, ten.l); });
        // il comodino con la lampada accesa, la sveglia, il cercapersone
        const cx = W - Math.min(26, lato - 2), cm = mat('#6A4A6E');
        t.blocco(cx, P - 15, 19, 15, cm); t.r(cx + 2, P - 9, 15, 1, cm.s); t.r(cx + 8, P - 12, 3, 1, cm.ll);
        t.ombra(cx, P, 19);
        t.alone(cx + 5, P - 24, 11, rgb('#FFD98A'), .16);
        t.r(cx + 4, P - 20, 2, 5, rgb('#C8A060')); t.r(cx + 2, P - 16, 6, 1, rgb('#8A6A40'));
        const pa = mat('#F0C070'); for (let j = 0; j < 5; j++) t.r(cx + 3 - Math.floor(j / 2), P - 26 + j, 4 + 2 * Math.floor(j / 2), 1, j === 4 ? pa.s : pa.b);
        t.r(cx + 3, P - 26, 4, 1, pa.ll); t.p(cx + 1, P - 22, pa.o); t.p(cx + 8, P - 22, pa.o);
        t.blocco(cx + 11, P - 20, 7, 5, mat('#2A2A3A')); t.r(cx + 12, P - 18, 5, 1, rgb('#FF4545'));
        // in piu': l'attaccapanni con il camice
        if (lato >= 60) { const ax = fx - 22; t.r(ax, 12, 1, P - 13, rgb('#8A6A40')); t.r(ax - 4, P - 2, 9, 2, rgb('#6A4A30')); t.r(ax - 3, 12, 7, 1, rgb('#8A6A40')); camice(t, ax, 13, 28); }
      },

      // la sala relax: muro color prugna a pallini, le lucine, la finestra, il divano col tappeto, l'angolo del caffe' e il poster delle vacanze
      relax(t, W, H, P, lato, o, rnd) {
        t.r(0, 0, W, P, rgb('#3A2440'));
        for (let y = 3, r = 0; y < P - 22; y += 6, r++) for (let x = r % 2 ? 3 : 0; x < W; x += 6) t.p(x, y, rgb('#46294E'));
        const boi = mat('#5A3A3A'), z = P - 22;
        t.r(0, z, W, 22, boi.b); for (let x = 0; x < W; x += 10) { t.r(x, z + 3, 1, 19, boi.s); t.r(x + 1, z + 3, 1, 19, boi.l); }
        const cor = mat('#7A5050'); t.r(0, z, W, 3, cor.b); t.r(0, z, W, 1, cor.l); t.r(0, z + 2, W, 1, cor.s);
        t.r(0, P - 3, W, 3, rgb('#24141F'));
        assi(t, P, H, W, ['#4A3030', '#42292A', '#503539'].map(rgb), rnd);
        t.vela(0, P, W, 2, VIOLA, .4);
        t.ovale(W / 2, P + 12, W * .36, 6.5, rgb('#4A2242')); t.ovale(W / 2, P + 12, W * .36 - 2, 5, rgb('#7A3A6E')); t.ovale(W / 2, P + 12, W * .36 - 6, 3, rgb('#5C2A52')); t.ovale(W / 2, P + 12, W * .36 - 9, 1.6, rgb('#9A4A84'));
        // la finestra con la piantina grassa sul davanzale
        const fw = Math.min(26, lato - 9);
        finestra(t, 6, 9, fw, 21, o, rnd, mat('#6A4A5A'), false);
        const ca = mat('#4FAE5E'); t.blocco(10, 20, 4, 8, ca); t.blocco(8, 23, 3, 3, ca); t.p(11, 22, ca.ll); t.p(12, 19, rgb('#FF6FAF'));
        vaso(t, 12, 31, 6, 4);
        // il divano, dietro l'avatar, con due cuscini
        const s0 = Math.round(W / 2 - Math.min(58, W * .36)), s1 = W - s0, div = mat('#8A3A6E'), cu = mat('#A04A82');
        t.r(s0 + 2, P - 4, 2, 4, rgb('#2A1420')); t.r(s1 - 4, P - 4, 2, 4, rgb('#2A1420'));
        t.blocco(s0 + 4, P - 31, s1 - s0 - 8, 17, div);
        const terzo = Math.floor((s1 - s0 - 8) / 3); for (let k = 1; k < 3; k++) t.r(s0 + 4 + k * terzo, P - 29, 1, 14, div.s);
        t.blocco(s0 + 4, P - 16, s1 - s0 - 8, 10, cu); for (let k = 1; k < 3; k++) t.r(s0 + 4 + k * terzo, P - 15, 1, 8, cu.s);
        t.blocco(s0, P - 25, 9, 21, div); t.blocco(s1 - 9, P - 25, 9, 21, div);
        t.blocco(s0 + 9, P - 26, 9, 8, mat('#FFC93D')); t.blocco(s1 - 18, P - 26, 9, 8, mat('#3FC6D9'));
        t.ombra(s0, P, s1 - s0);
        // le lucine appese
        for (let x = 0; x < W; x++) {
          const y = 3 + Math.round(4 * Math.sin(x / W * Math.PI * 3) ** 2);
          t.p(x, y, rgb('#140A12'));
          if (x % 9 === 4) { const c = rgb(['#FFD45A', '#FF6FAF', '#5FE0F2', '#5ED36E'][Math.floor(x / 9) % 4]); t.alone(x, y + 2, 4, c, .22); t.r(x - 1, y + 1, 3, 3, c); t.p(x - 1, y + 1, mix(c, CALDO, .6)); }
        }
        // l'angolo del caffe': il mobiletto, la macchina, le tazze col vapore
        const cx = W - Math.min(28, lato - 2), mo = mat('#6A4A3A');
        t.blocco(cx, P - 20, W - cx - 2, 20, mo); t.r(cx + Math.floor((W - cx - 2) / 2), P - 18, 1, 16, mo.s);
        t.r(cx + Math.floor((W - cx - 2) / 2) - 3, P - 12, 2, 1, mo.ll); t.r(cx + Math.floor((W - cx - 2) / 2) + 2, P - 12, 2, 1, mo.ll);
        t.ombra(cx, P, W - cx - 2);
        t.blocco(cx - 2, P - 22, W - cx + 2, 3, mat('#8A6A5A'));
        const km = mat('#C8CED8');
        t.blocco(cx + 2, P - 38, 13, 16, km); t.r(cx + 4, P - 35, 9, 5, rgb('#1A1A24')); t.p(cx + 11, P - 34, rgb('#FF4545')); t.p(cx + 9, P - 34, rgb('#3DF5A6')); t.r(cx + 5, P - 33, 3, 1, rgb('#5FE0F2'));
        t.r(cx + 7, P - 29, 3, 3, km.ss); t.blocco(cx + 6, P - 26, 5, 4, mat('#F2F5FF'));
        if (W - cx > 24) { t.blocco(cx + 17, P - 26, 5, 4, mat('#FF6FAF')); [[19, 29], [18, 31], [19, 33]].forEach(([dx, dy]) => t.vela(cx + dx, P - dy, 1, 1, BIANCO, .55)); }
        // il poster delle vacanze: tramonto, mare, palma
        const pw = Math.min(20, lato - 8), px = W - pw - 6;
        t.blocco(px, 8, pw, 24, mat('#F2EAD8'));
        t.ritaglia(px + 2, 10, pw - 4, 20);
        t.bande(px + 2, 10, pw - 4, 14, ['#FF6FAF', '#FF8A55', '#FFC46B'].map(rgb), .5);
        t.disco(px + pw / 2 + 2, 23, 4, rgb('#FFF0A0'));
        t.r(px + 2, 24, pw - 4, 6, rgb('#3F6FD0')); t.r(px + 4, 26, 5, 1, rgb('#8FB8F0')); t.r(px + 9, 28, 4, 1, rgb('#8FB8F0'));
        t.linea(px + 5, 30, px + 7, 15, rgb('#3A2418')); [[-4, 2], [4, 1], [-3, -2], [3, -3]].forEach(([dx, dy]) => t.linea(px + 7, 15, px + 7 + dx, 15 + dy + 2, rgb('#1E5A32')));
        t.libera();
        // in piu': la pianta grande e la lampada da terra
        if (lato >= 58) { pianta(t, s0 - 11, P - 1, 1.5, rnd); const lx = s1 + 7; t.r(lx, 22, 1, P - 23, rgb('#C8A060')); t.r(lx - 3, P - 2, 7, 2, rgb('#8A6A40')); const ls = mat('#F0C070'); for (let j = 0; j < 6; j++) t.r(lx - 3 - Math.floor(j / 2), 16 + j, 7 + 2 * Math.floor(j / 2), 1, j === 5 ? ls.s : ls.b); t.alone(lx, 24, 9, rgb('#FFD98A'), .14); }
      },

      // la biblioteca: muro verde scuro, boiserie, due librerie piene, la scala, la passatoia rossa
      biblioteca(t, W, H, P, lato, o, rnd) {
        t.bande(0, 0, W, P, ['#15232C', '#1A2A36', '#1D2F3C'].map(rgb), .5);
        for (let y = 5, r = 0; y < P - 18; y += 8, r++) for (let x = r % 2 ? 4 : 0; x < W; x += 8) { const c = rgb('#223848'); t.p(x, y, c); t.p(x - 1, y + 1, c); t.p(x + 1, y + 1, c); t.p(x, y + 2, c); }
        const boi = mat('#3E2A1E'), cor = mat('#5A3A24');
        t.r(0, P - 16, W, 16, boi.b); for (let x = 1; x < W; x += 14) { t.o(x + 2, P - 13, 10, 9, boi.s); t.r(x + 3, P - 12, 8, 1, boi.l); }
        t.r(0, P - 16, W, 2, cor.b); t.r(0, P - 16, W, 1, cor.l);
        t.r(0, P - 2, W, 2, rgb('#1A120C'));
        assi(t, P, H, W, ['#4A3222', '#402A1C', '#52382A'].map(rgb), rnd);
        t.vela(0, P, W, 2, VIOLA, .4);
        const r0 = Math.round(W / 2 - W * .23), r1 = W - r0;
        t.r(r0, P + 2, r1 - r0, H - P - 2, rgb('#7A2A34')); t.r(r0 + 2, P + 4, r1 - r0 - 4, 1, rgb('#C8A040')); t.r(r0 + 2, P + 4, 1, H - P, rgb('#C8A040')); t.r(r1 - 3, P + 4, 1, H - P, rgb('#C8A040'));
        t.retino(r0 + 4, P + 6, r1 - r0 - 8, H - P - 6, rgb('#8E3440'), .25);
        // le due librerie
        const sw = Math.min(32, lato);
        const scaffale = (x, w) => {
          const le = mat('#5A3A24'), COL = ['#8E2F3A', '#2F4A8E', '#2F7A4E', '#B88A2E', '#6A3A8E', '#2F7A7A', '#C8B89A', '#A8502E', '#3A3A5A'].map(mat);
          t.blocco(x, 6, w, P - 6, le);
          t.r(x + 2, 9, w - 4, P - 11, rgb('#1A120E'));
          t.blocco(x - 1, 3, w + 2, 4, le);
          const piani = 5, ph = Math.floor((P - 11) / piani);
          for (let k = 0; k < piani; k++) {
            const base = 9 + (k + 1) * ph - 2;
            let bx = x + 2;
            while (bx < x + w - 3) {
              if (rnd() < .07) { bx += 3; continue; }
              const bw = 2 + Math.floor(rnd() * 3), bh = Math.min(ph - 3, 7 + Math.floor(rnd() * 4)), c = COL[Math.floor(rnd() * COL.length)];
              if (bx + bw > x + w - 2) break;
              t.r(bx, base - bh, bw, bh, c.b); t.r(bx, base - bh, 1, bh, c.l); if (bw > 2) t.r(bx + bw - 1, base - bh, 1, bh, c.s);
              if (rnd() < .6) t.r(bx, base - bh + 2, bw, 1, rgb('#E8D49A'));
              bx += bw;
            }
            t.r(x + 1, base, w - 2, 2, le.b); t.r(x + 1, base, w - 2, 1, le.l);
          }
        };
        scaffale(0, sw); scaffale(W - sw, sw);
        // la scala appoggiata alla libreria di sinistra
        const sl = mat('#9A6A3A'), lx = sw - 9, ya = P - 1, yb = 8, xa = y => lx + (ya - y) * 8 / (ya - yb);
        for (let y = ya - 5; y > yb + 2; y -= 7) t.r(Math.round(xa(y)) + 1, y, 6, 1, sl.s);
        t.linea(lx, ya, lx + 8, yb, sl.b); t.linea(lx + 6, ya, lx + 14, yb, sl.b); t.linea(lx + 1, ya, lx + 9, yb, sl.l);
        // in piu': il cartello del silenzio, il tavolo con la lampada verde, lo scheletro da studio
        if (lato >= 60) {
          const cx = sw + 6, cw = Math.min(lato - sw - 10, 34);
          if (cw >= 33) { t.blocco(cx, 24, cw, 9, mat('#3A2A1E')); t.scritta(cx + 2, 26, 'SILENZIO', rgb('#E8C860')); t.r(cx + 6, 20, 1, 4, rgb('#8A6A40')); t.r(cx + cw - 7, 20, 1, 4, rgb('#8A6A40')); }
          const dx = sw + 8, de = mat('#6A4428');
          t.blocco(dx, P - 18, 24, 3, de); t.r(dx + 2, P - 15, 2, 15, de.ss); t.r(dx + 20, P - 15, 2, 15, de.ss); t.ombra(dx, P, 24);
          t.alone(dx + 7, P - 20, 9, rgb('#FFE9A0'), .16);
          t.r(dx + 6, P - 24, 1, 6, rgb('#C8A040')); t.r(dx + 4, P - 19, 5, 1, rgb('#C8A040'));
          t.blocco(dx + 2, P - 28, 10, 4, mat('#2D8A45'));
          t.r(dx + 13, P - 20, 9, 2, rgb('#F2EAD8')); t.r(dx + 17, P - 20, 1, 2, rgb('#B8AE96')); t.r(dx + 14, P - 20, 2, 1, rgb('#8A8270'));
          const sx = W - sw - 14, os = rgb('#ECE6D2'), om = rgb('#B8B09A');
          t.r(sx - 5, P - 2, 11, 2, rgb('#4A4A5A')); t.r(sx, P - 44, 1, 42, rgb('#6A6A7A'));
          t.disco(sx + .5, P - 45, 3.6, os); t.p(sx - 1, P - 45, NERO); t.p(sx + 1, P - 45, NERO); t.r(sx - 1, P - 42, 3, 1, om);
          t.r(sx, P - 41, 1, 18, os);
          for (let j = 0; j < 4; j++) t.r(sx - 4 + Math.floor(j / 3), P - 38 + j * 2, 9 - 2 * Math.floor(j / 3), 1, os);
          t.r(sx - 3, P - 24, 7, 2, os);
          t.linea(sx - 4, P - 39, sx - 6, P - 27, os); t.linea(sx + 4, P - 39, sx + 6, P - 27, os);
          t.linea(sx - 2, P - 22, sx - 3, P - 5, os); t.linea(sx + 2, P - 22, sx + 3, P - 5, os);
          t.r(sx - 5, P - 5, 3, 1, om); t.r(sx + 3, P - 5, 3, 1, om);
        }
      }
    };

    return {
      // id della stanza; W x H pixel; o = { av: larghezza dell'avatar in pixel della tela, ora, min }
      disegna(id, W, H, o) {
        o = o || {};
        const t = tela(W, H), P = H - 22, lato = Math.max(18, Math.floor((W - (o.av || W * .58)) / 2));
        (STANZE[id] || STANZE.mensa)(t, W, H, P, lato, o, seme(7 + String(id).length * 131));
        return t.d;
      }
    };
  })();

  /* ---------- i cinque bisogni: ognuno ha la sua barra e la sua stanza ----------
     cala: punti persi ogni ora (da sveglio). Con questi ritmi una visita al giorno tiene la media sopra il 75% (exp ×1,15).
     Gli stessi numeri sono in profilo.js (CALO_CURA). Il sapere non si compra: sale da solo con l'exp guadagnata studiando sul sito. */
  const MISURE = [
    { id: 'fame', nome: 'Sazietà', colore: '#FFB547', cala: 1.2 },
    { id: 'igiene', nome: 'Igiene', colore: '#45E6FF', cala: .8 },
    { id: 'riposo', nome: 'Riposo', colore: '#B06BFF', cala: 1 },
    { id: 'umore', nome: 'Umore', colore: '#FF4D9D', cala: .8 },
    { id: 'sapere', nome: 'Sapere', colore: '#5B8CFF', cala: .4 }
  ];
  const MISURA = {}; MISURE.forEach(m => { MISURA[m.id] = m; });
  // l'umore: mentre dorme cala di meno; cala di piu' per ogni altra misura sotto il 25
  const UMORE = { dorme: .4, basso: .24 };
  // le scorte: tre categorie di oggetti, una per stanza
  const CATEGORIE = [
    { id: 'cibo', nome: 'Cibo', misura: 'fame', tre: 'tre cose da mangiare', finiti: 'Il cibo è finito' },
    { id: 'igiene', nome: 'Igiene', misura: 'igiene', tre: "tre prodotti per l'igiene", finiti: "I prodotti per l'igiene sono finiti" },
    { id: 'svago', nome: 'Svago', misura: 'umore', tre: 'tre cose per staccare', finiti: 'Le cose per staccare sono finite' }
  ];
  const CAT = {}; CATEGORIE.forEach(c => { CAT[c.id] = c; });
  // le stanze, nell'ordine dei bottoni: in ognuna si cura un bisogno. In guardia si dorme spegnendo la luce; in biblioteca il sapere sale studiando sul sito
  const STANZE = [
    { id: 'mensa', nome: 'Mensa', misura: 'fame', cat: 'cibo', icona: 'panino', ciao: ['Cosa c\'è oggi in mensa?', 'Vassoio in mano, fila corta.'] },
    { id: 'spogliatoio', nome: 'Spogliatoio', misura: 'igiene', cat: 'igiene', icona: 'sapone', ciao: ['Camice, zoccoli, armadietto.', 'Prima di entrare in reparto: mani pulite.'] },
    { id: 'guardia', nome: 'Guardia', misura: 'riposo', cat: null, icona: 'luna', ciao: ['Il letto della guardia: duro, ma è un letto.', 'Quando serve un pisolino, spegni la luce.'] },
    { id: 'relax', nome: 'Sala relax', misura: 'umore', cat: 'svago', icona: 'cuffie', ciao: ['Cinque minuti di pausa.', 'Divano libero, finalmente.'] },
    { id: 'biblioteca', nome: 'Biblioteca', misura: 'sapere', cat: null, icona: 'atlante', ciao: ['Silenzio, si studia.', 'Quello che studi tu, lo imparo anch\'io.'] }
  ];
  const STANZA = {}; STANZE.forEach(st => { STANZA[st.id] = st; });
  const STANZA_DI = {}; STANZE.forEach(st => { STANZA_DI[st.misura] = st; });

  /* ---------- gli oggetti: ognuno fa salire una cosa sola, quella della sua stanza ----------
     fa: di quanto. frasi: quello che dice l'avatar subito dopo (prima persona, mai un genere). */
  const OGGETTI = [
    { id: 'mela', cat: 'cibo', nome: 'Mela', fa: { fame: 15 }, momento: 'mangia', frasi: ['Una mela al giorno… e il medico lo divento io.', 'Croccante, e senza fila alla cassa.'] },
    { id: 'banana', cat: 'cibo', nome: 'Banana', fa: { fame: 18 }, momento: 'mangia', frasi: ['Potassio per il giro visita.', 'Spuntino al volo prima della lezione.'] },
    { id: 'brodo', cat: 'cibo', nome: 'Brodo caldo', fa: { fame: 22 }, momento: 'mangia', frasi: ['Caldo e leggero: una coccola.', 'Il brodo della mensa non delude mai.'] },
    { id: 'panino', cat: 'cibo', nome: 'Panino', fa: { fame: 28 }, momento: 'mangia', frasi: ['Panino del bar dell\'ospedale: un classico.', 'Pranzo in piedi tra un reparto e l\'altro.'] },
    { id: 'pizza', cat: 'cibo', nome: 'Pizza', fa: { fame: 36 }, momento: 'mangia', frasi: ['Pizza dopo l\'esame: è terapia.', 'Margherita, la cura di ogni sessione.'] },
    { id: 'pasta', cat: 'cibo', nome: 'Pasta al pomodoro', fa: { fame: 42 }, momento: 'mangia', frasi: ['Carboidrati: si ricarica tutto.', 'Piatto pieno, sorriso pieno.'] },

    { id: 'gel', cat: 'igiene', nome: 'Gel per le mani', fa: { igiene: 12 }, momento: 'lava', frasi: ['Frizione con il gel: 20-30 secondi, su tutta la mano.', 'Mani pulite prima e dopo il paziente.'] },
    { id: 'spazzolino', cat: 'igiene', nome: 'Spazzolino', fa: { igiene: 15 }, momento: 'lava', frasi: ['Due minuti, due volte al giorno.', 'Alito fresco per il giro visita.'] },
    { id: 'deodorante', cat: 'igiene', nome: 'Deodorante', fa: { igiene: 18 }, momento: 'lava', frasi: ['Il camice ringrazia.', 'Un altro turno si può affrontare.'] },
    { id: 'sapone', cat: 'igiene', nome: 'Acqua e sapone', fa: { igiene: 24 }, momento: 'lava', frasi: ['Lavaggio delle mani: 40-60 secondi, come chiede l\'OMS.', 'Acqua, sapone e i cinque momenti in testa.'] },
    { id: 'doccia', cat: 'igiene', nome: 'Doccia', fa: { igiene: 50 }, momento: 'lava', frasi: ['Doccia dopo la guardia: si rinasce.', 'Via il sudore del tirocinio.'] },

    { id: 'tisana', cat: 'svago', nome: 'Camomilla', fa: { umore: 12 }, momento: 'svago', frasi: ['Camomilla e luci basse.', 'Calda, e i pensieri rallentano.'] },
    { id: 'pallina', cat: 'svago', nome: 'Pallina antistress', fa: { umore: 14 }, momento: 'svago', frasi: ['Strizza, respira, strizza.', 'Ansia da esame in discesa.'] },
    { id: 'cuffie', cat: 'svago', nome: 'Cuffie', fa: { umore: 18 }, momento: 'svago', frasi: ['La playlist della biblioteca.', 'Cinque minuti di musica e si riparte.'] },
    { id: 'fumetto', cat: 'svago', nome: 'Fumetto', fa: { umore: 20 }, momento: 'svago', frasi: ['Pausa meritata.', 'Un capitolo e poi torno sui libri.'] },
    { id: 'videochiamata', cat: 'svago', nome: 'Videochiamata a casa', fa: { umore: 28 }, momento: 'svago', frasi: ['Sì, mangio. Sì, dormo. Più o meno.', 'Una voce di casa fa miracoli.'] }
  ];
  const OGG = {}; OGGETTI.forEach(o => { OGG[o.id] = o; });

  /* ---------- quello che dice (e la faccia che fa) quando una misura è bassa ---------- */
  const BASSO = {
    fame: { frasi: ['Ho fame. Tanta fame.', 'Lo stomaco brontola più del prof.'], occhi: 'o-tondi', bocca: 'b-lingua' },
    igiene: { frasi: ['Mi serve una doccia. Subito.', 'Il camice ha visto giorni migliori.'], occhi: 'o-decisi', bocca: 'b-neutra' },
    riposo: { frasi: ['Le palpebre pesano una tonnellata.', 'Mi addormento sul libro.'], occhi: 'o-assonnati', bocca: 'b-neutra' },
    umore: { frasi: ['Mi serve una pausa.', 'Giornata storta.'], occhi: 'o-tondi', bocca: 'b-piccola' },
    sapere: { frasi: ['Il ciclo di Krebs… come cominciava?', 'Vuoto totale: studiamo qualcosa?'], occhi: 'o-spirale', bocca: 'b-piccola' }
  };
  // le fasce della media: fino a che percentuale, il moltiplicatore dell'exp e il suo colore (le decide profilo.js, che lo applica su tutto il sito)
  const FASCE = [
    { fino: 25, molt: .5, testo: '×0,5', colore: '#FF6B81' },
    { fino: 50, molt: .75, testo: '×0,75', colore: '#FFB547' },
    { fino: 75, molt: 1, testo: '×1', colore: '#5B8CFF' },
    { fino: 95, molt: 1.15, testo: '×1,15', colore: '#3DF5A6' },
    { fino: 100, molt: 1.25, testo: '×1,25', colore: '#FFD45A' }
  ];
  const IN_FORMA = { frasi: ['Tutto sotto controllo.', 'Oggi si va forte.', 'Sto benissimo: si studia.'] };

  // le facce del momento (durano un paio di secondi dopo un gesto)
  const MOMENTI = {
    mangia: { occhi: 'o-sorridenti', bocca: 'b-aperto' },
    lava: { occhi: 'o-sorridenti', bocca: 'b-sorriso' },
    svago: { occhi: 'o-sorridenti', bocca: 'b-aperto' },
    studia: { occhi: 'o-stelle', bocca: 'b-sorriso' },
    ride: { occhi: 'o-sorridenti', bocca: 'b-aperto' },
    no: { occhi: 'o-decisi', bocca: 'b-neutra' },
    sveglia: { occhi: 'o-tondi', bocca: 'b-o' }
  };
  const COCCOLE = ['Ah ah, il solletico no!', 'Ehi, così mi distrai!', 'Ih ih… basta, devo studiare!', 'Ok, ok, sorrido.'];
  /* ---------- lo stato: si salva, si fa avanzare nel tempo, si cambia con gli oggetti (niente pagina qui) ---------- */
  const CHIAVE = 'cortex-cura-v1', ORA = 3600000, PASSO = ORA / 6, ASSENZA_MAX = 30 * 24 * ORA, GIORNO = 24 * ORA;
  const OGNI_EXP = 12, TETTO = 25, PER_VIDEO = 3, MAX_PACCO = 40, COCCOLE_ORA = 5, KIT = 3;
  let caso = Math.random;                 // le prove li sostituiscono per avere risultati prevedibili
  let orologio = () => Date.now();
  const limita = v => Math.max(0, Math.min(100, +v || 0));
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const scegli = lista => lista[Math.min(lista.length - 1, Math.floor(caso() * lista.length))];
  const P = () => window.CortexProfilo || null;
  const riassunto = () => { try { return P() ? P().riassunto() : null; } catch (e) { return null; } };
  const espTot = () => { const r = riassunto(); return r ? Math.max(0, +r.tot || 0) : 0; };
  const quanti = (st, cat) => OGGETTI.reduce((a, o) => a + (o.cat === cat ? st.scorte[o.id] || 0 : 0), 0);
  const capital = t => t.charAt(0).toUpperCase() + t.slice(1);

  function nuovo() {
    const adesso = orologio(), r = riassunto(), lv = r ? +r.livello || 1 : 1;
    const st = {
      v: 1, t: adesso, nato: adesso, p: { fame: 72, igiene: 82, riposo: 76, sapere: Math.min(80, 30 + lv * 3), umore: 74 },
      dorme: false, scorte: {}, expVisto: espTot(), resto: 0, coccole: { ora: 0, n: 0 }, usati: 0, pacchi: 0, nuovi: null, stanza: 'mensa',
      zeroDa: 0, previsto: 0, morto: null, decessi: 0, inizio: 0
    };
    // il kit di benvenuto: tre oggetti diversi per ogni categoria
    const kit = [];
    CATEGORIE.forEach(c => {
      let lista = OGGETTI.filter(o => o.cat === c.id).map(o => o.id);
      for (let i = 0; i < KIT && lista.length; i++) { const a = scegli(lista); kit.push(a); lista = lista.filter(x => x !== a); }
    });
    kit.forEach(id => { st.scorte[id] = (st.scorte[id] || 0) + 1; });
    st.nuovi = { perche: 'benvenuto', ids: kit };
    return st;
  }
  // quello che arriva da localStorage viene ricontrollato pezzo per pezzo (gli oggetti che non esistono piu', come farmaci e libri, spariscono)
  function pulisci(x) {
    if (!x || typeof x !== 'object' || x.v !== 1 || !x.p || typeof x.p !== 'object') return null;
    const adesso = orologio(), c = x.coccole || {};
    const st = {
      v: 1, t: Math.min(num(x.t, adesso), adesso), nato: num(x.nato, adesso), p: {}, dorme: !!x.dorme, scorte: {},
      expVisto: typeof x.expVisto === 'number' && isFinite(x.expVisto) ? Math.max(0, x.expVisto) : espTot(), resto: Math.max(0, Math.min(OGNI_EXP - 1, num(x.resto, 0))), coccole: { ora: num(c.ora, 0), n: num(c.n, 0) },
      usati: num(x.usati, 0), pacchi: num(x.pacchi, 0), nuovi: null, stanza: STANZA[x.stanza] ? x.stanza : 'mensa',
      zeroDa: Math.max(0, num(x.zeroDa, 0)), previsto: Math.max(0, num(x.previsto, 0)), morto: null, decessi: Math.max(0, num(x.decessi, 0)), inizio: Math.max(0, num(x.inizio, 0))
    };
    // in pausa (Cortex classico, solo studio): il tempo dell'avatar non scorre finche' non si riaccendono avatar e giochi (lo fa profilo.js)
    if (num(x.pausa, 0) > 0) st.pausa = num(x.pausa, 0);
    // gli stati salvati prima che il tempo partisse dalla prima cura: chi aveva gia' usato un oggetto, dormito o perso un avatar e' gia' partito;
    // per gli altri l'avatar riparte dalle misure iniziali, fermo finche' non arriva la prima cura
    const vecchio = x.inizio == null, partito = num(x.usati, 0) > 0 || !!x.dorme || !!x.morto || num(x.decessi, 0) > 0;
    if (vecchio && partito) st.inizio = Math.min(num(x.nato, adesso), adesso) || adesso;
    if (typeof x.avvisoGiorno === 'string') st.avvisoGiorno = x.avvisoGiorno.slice(0, 10);
    if (x.morto && typeof x.morto === 'object' && num(x.morto.quando, 0) > 0) st.morto = { quando: num(x.morto.quando, 0), da: num(x.morto.da, 0), a: num(x.morto.a, 0), exp: num(x.morto.exp, 0), avvisato: x.morto.avvisato ? 1 : 0, visto: x.morto.visto ? 1 : 0 };
    MISURE.forEach(m => { st.p[m.id] = limita(num(x.p[m.id], 50)); });
    if (vecchio && !partito) { const n = nuovo(); Object.assign(st.p, n.p, { sapere: Math.max(n.p.sapere, st.p.sapere) }); st.zeroDa = 0; st.previsto = 0; st.dorme = false; }
    if (x.scorte && typeof x.scorte === 'object') for (const id in x.scorte) if (OGG[id]) { const n = Math.floor(num(x.scorte[id], 0)); if (n > 0) st.scorte[id] = Math.min(TETTO, n); }
    if (x.nuovi && Array.isArray(x.nuovi.ids)) {
      const ids = x.nuovi.ids.filter(id => OGG[id] && st.scorte[id] > 0).slice(-80);
      if (ids.length) st.nuovi = { perche: ['benvenuto', 'exp', 'video'].indexOf(x.nuovi.perche) >= 0 ? x.nuovi.perche : 'exp', exp: num(x.nuovi.exp, 0), cat: CAT[x.nuovi.cat] ? x.nuovi.cat : null, ids };
    }
    return st;
  }
  function leggi() { let x = null; try { x = JSON.parse(localStorage.getItem(CHIAVE) || 'null'); } catch (e) {} return pulisci(x); }
  function scrivi(st) { aggiornaZero(st); st.previsto = prevedi(st); try { localStorage.setItem(CHIAVE, JSON.stringify(st)); } catch (e) {} }

  // un pezzo di tempo lungo h ore: le misure calano (il riposo sale, se dorme). stima: solo un conto per la pagina (niente sveglia, niente conto alla rovescia)
  const tutteZero = p => MISURE.every(m => p[m.id] <= 0);
  // dopo un gesto: se qualcosa non e' piu' a zero, il conto verso la morte si ferma
  function aggiornaZero(st) { if (!st.morto && !tutteZero(st.p)) st.zeroDa = 0; }
  function passo(st, h, fatti, stima) {
    const p = st.p;
    p.fame -= MISURA.fame.cala * h; p.igiene -= MISURA.igiene.cala * h; p.sapere -= MISURA.sapere.cala * h;
    if (st.dorme) { p.riposo += 18 * h; if (p.riposo >= 100 && fatti) { st.dorme = false; fatti.push('sveglia'); } }
    else p.riposo -= MISURA.riposo.cala * h;
    const bassi = ['fame', 'igiene', 'riposo', 'sapere'].filter(k => p[k] < 25).length;
    p.umore -= ((st.dorme ? UMORE.dorme : MISURA.umore.cala) + UMORE.basso * bassi) * h;
    MISURE.forEach(m => { p[m.id] = limita(p[m.id]); });
    if (stima) return;
    if (tutteZero(p)) { if (!st.zeroDa) st.zeroDa = st.t; } else st.zeroDa = 0;
  }
  // fa passare il tempo dall'ultimo conto fino ad adesso, a passi interi di dieci minuti (il resto aspetta il prossimo conto)
  function avanza(st, adesso) {
    if (st.morto || !st.inizio || st.pausa) { st.t = adesso; return []; }     // da morto il tempo non conta piu'; prima della prima cura e in pausa non conta
    if (adesso - st.t > ASSENZA_MAX) st.t = adesso - ASSENZA_MAX;
    const fatti = [];
    let n = Math.floor((adesso - st.t) / PASSO);
    while (n-- > 0) { st.t += PASSO; passo(st, PASSO / ORA, fatti); }
    return fatti;
  }
  // le misure come sono in questo istante (per la pagina): i minuti dopo l'ultimo passo, senza sorprese
  function stima(st, adesso) {
    const c = { p: Object.assign({}, st.p), dorme: st.dorme };
    const h = Math.max(0, Math.min(PASSO, adesso - st.t)) / ORA;
    if (h > 0 && !st.morto && st.inizio && !st.pausa) passo(c, h, null, true);
    return c.p;
  }
  // quando saranno tutte a zero se nessuno se ne occupa (0 = non entro trenta giorni, o gia' morto)
  function prevedi(st) {
    if (st.morto || !st.inizio || st.pausa) return 0;
    if (st.zeroDa) return st.zeroDa;
    const c = { p: Object.assign({}, st.p), dorme: st.dorme, t: st.t };
    for (let i = 0; i < 30 * 144; i++) { c.t += PASSO; passo(c, PASSO / ORA, [], true); if (tutteZero(c.p)) return c.t; }
    return 0;
  }

  // sceglie un oggetto in arrivo: di solito dalla categoria che serve di più (o da quella chiesta)
  function pesca(st, cat) {
    const liberi = c => OGGETTI.filter(o => o.cat === c && (st.scorte[o.id] || 0) < TETTO);
    if (!cat) {
      const pesi = CATEGORIE.map(k => {
        if (!liberi(k.id).length) return 0;
        let w = 1 + (100 - st.p[k.misura]) / 25;
        if (!quanti(st, k.id)) w += 1.5;
        return w;
      });
      const tot = pesi.reduce((a, b) => a + b, 0);
      if (!tot) return null;
      let r = caso() * tot;
      for (let i = 0; i < pesi.length; i++) { if (pesi[i] > 0) cat = CATEGORIE[i].id; if (r < pesi[i]) break; r -= pesi[i]; }
    }
    const lista = liberi(cat);
    return lista.length ? scegli(lista) : null;
  }
  function metti(st, presi, o) { st.scorte[o.id] = (st.scorte[o.id] || 0) + 1; presi.push(o.id); }
  // gli oggetti appena arrivati restano «nuovi» finche' non si apre la loro stanza
  function segnaNuovi(st, perche, presi, extra) {
    const prima = st.nuovi ? st.nuovi.ids : [];
    st.nuovi = Object.assign({ perche, ids: prima.concat(presi).slice(-80) }, extra || {});
  }
  function visti(st, cat) {
    if (!st.nuovi) return false;
    const ids = st.nuovi.ids.filter(id => !OGG[id] || OGG[id].cat !== cat);
    if (ids.length === st.nuovi.ids.length) return false;
    st.nuovi = ids.length ? Object.assign({}, st.nuovi, { ids }) : null;
    return true;
  }
  // l'exp guadagnata sul sito dall'ultima volta: alza il sapere e diventa oggetti, uno ogni OGNI_EXP
  function incassa(st) {
    if (st.morto) return 0;
    const tot = espTot();
    if (tot < st.expVisto) { st.expVisto = tot; return 0; }        // profilo azzerato: si riparte da qui
    const d = tot - st.expVisto;
    if (d <= 0) return 0;
    st.expVisto = tot;
    st.p.sapere = limita(st.p.sapere + d / 4);
    st.resto += d;
    let n = Math.floor(st.resto / OGNI_EXP);
    st.resto -= n * OGNI_EXP; n = Math.min(n, MAX_PACCO);
    const presi = [];
    for (let i = 0; i < n; i++) { const o = pesca(st); if (!o) break; metti(st, presi, o); }
    if (presi.length) { st.pacchi++; segnaNuovi(st, 'exp', presi, { exp: (st.nuovi && st.nuovi.perche === 'exp' ? st.nuovi.exp || 0 : 0) + d }); }
    return presi.length;
  }
  // il premio del video: tre oggetti della categoria finita
  function premioVideo(st, cat) {
    const presi = [];
    for (let i = 0; i < PER_VIDEO; i++) { const o = pesca(st, cat); if (!o) break; metti(st, presi, o); }
    if (presi.length) segnaNuovi(st, 'video', presi, { cat });
    return presi;
  }

  function aggiungi(st, fa, delta) {
    for (const k in fa) { const prima = st.p[k]; st.p[k] = limita(prima + fa[k]); const d = Math.round(st.p[k] - prima); if (d) delta[k] = (delta[k] || 0) + d; }
  }
  // usa un oggetto: la sua misura sale, l'avatar dice qualcosa. Restituisce l'esito da mostrare
  function usa(st, id, adesso) {
    const o = OGG[id];
    if (st.morto || !o || !(st.scorte[id] > 0)) return null;
    const es = { id, frase: scegli(o.frasi), momento: o.momento || null, delta: {}, sveglia: false };
    if (st.dorme) { st.dorme = false; es.sveglia = true; }
    aggiungi(st, o.fa, es.delta);
    st.scorte[id]--; if (st.scorte[id] <= 0) delete st.scorte[id];
    st.usati++;
    return parti(st, adesso, es);
  }
  function luce(st) {
    if (st.morto) return { frase: '' };
    if (st.dorme) { st.dorme = false; return { frase: 'Luce accesa: buongiorno!', momento: 'sveglia' }; }
    if (st.p.riposo >= 96) return { frase: 'Niente sonno: il riposo è già al massimo.', momento: 'no' };
    st.dorme = true;
    return parti(st, orologio(), { frase: 'Buonanotte. Zzz…' });
  }
  // la prima cura fa partire il tempo: da qui le misure calano e la media moltiplica l'exp (prima vale x1)
  function parti(st, adesso, es) {
    if (!st.inizio) { st.inizio = adesso; st.t = adesso; es.primo = true; }
    return es;
  }
  function coccola(st, adesso) {
    if (st.morto) return { frase: '' };
    if (st.dorme) return { frase: 'Zzz…' };
    const ora = Math.floor(adesso / ORA);
    if (st.coccole.ora !== ora) st.coccole = { ora, n: 0 };
    if (st.coccole.n >= COCCOLE_ORA) return { frase: 'Basta solletico per adesso: si torna sui libri.', momento: 'no' };
    st.coccole.n++;
    const delta = {}; aggiungi(st, { umore: 2 }, delta);
    return { frase: COCCOLE[(st.coccole.n - 1) % COCCOLE.length], momento: 'ride', delta, cuori: true };
  }

  // come sta adesso: la frase e la faccia che ne vengono (tipo: morto, critico, dorme, basso, forma, norma)
  function quadro(st, adesso) {
    const ogni = Math.floor((adesso || 0) / ORA);
    if (st.morto) return { tipo: 'morto', frase: null, occhi: 'o-x', bocca: 'b-neutra' };
    if (tutteZero(stima(st, adesso || st.t)) && !st.dorme) return { tipo: 'critico', frase: 'Non… ce la faccio… più…', occhi: 'o-spirale', bocca: 'b-o' };
    if (st.dorme) return { tipo: 'dorme', frase: 'Zzz…', occhi: 'o-sorridenti', bocca: 'b-piccola' };
    const p = stima(st, adesso || st.t), peggio = MISURE.map(m => m.id).sort((a, b) => p[a] - p[b])[0];
    if (p[peggio] < 30) { const b = BASSO[peggio]; return { tipo: 'basso', misura: peggio, frase: b.frasi[ogni % b.frasi.length], occhi: b.occhi, bocca: b.bocca }; }
    if (MISURE.every(m => p[m.id] >= 70)) return { tipo: 'forma', frase: IN_FORMA.frasi[ogni % IN_FORMA.frasi.length], occhi: 'o-sorridenti', bocca: 'b-sorriso' };
    return { tipo: 'norma', misura: peggio, frase: null, occhi: null, bocca: null };
  }
  /* ---------- la sezione nella pagina ----------
     In alto il titolo e il bonus (quanto vale l'exp adesso). Poi la scena con l'avatar, cinque bottoni (i bisogni, che sono anche
     le stanze: ognuno mostra la sua barra) e sotto quello che si puo' fare nella stanza scelta. Le regole stanno in «Come funziona». */
  let radice = null, s = null, stanza = 'mensa', momento = null, timerMomento = 0, ultimoTrascina = 0;
  let videoPronto = null, prossimaRichiesta = 0;
  const $ = q => radice.querySelector(q);
  const AV = () => window.CortexAvatar || null;
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ridotto = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const segno = n => (n > 0 ? '+' : '−') + Math.abs(n);
  const SOGLIA_SERVE = 30;          // sotto questa soglia il bisogno «serve adesso»
  // dove compaiono le macchie di sporco, in percentuale del riquadro dell'avatar: [sinistra, alto, lato in px]
  const SPORCO = [[41, 40, 9], [58, 52, 7], [33, 78, 11], [64, 84, 9], [47, 64, 6], [72, 70, 8]];
  const dove = () => { const V = window.CortexVite; return V && V.doveStudiare ? V.doveStudiare() : { href: 'index.html', titolo: '' }; };
  const fasciaDi = molt => FASCE.find(x => Math.abs(x.molt - molt) < .001) || FASCE[2];

  function scheletro() {
    radice.innerHTML = `<div class="cu">
  <div class="cu-testa">
    <div class="cu-titolo">
      <h2 id="cura-h">Accudisci il tuo avatar</h2>
      <p>Più sta bene, più exp guadagni studiando.</p>
    </div>
    <div class="cu-bonus" id="cu-bonus"><b class="cu-bonus-x" id="cu-bonus-x">Exp ×1</b><span class="cu-bonus-barra" aria-hidden="true"><i id="cu-bonus-riemp"></i></span><span class="cu-bonus-t"><span id="cu-bonus-t1"></span><span id="cu-bonus-t2"></span></span></div>
  </div>
  <div class="cu-scena" id="cu-scena">
    <canvas class="cu-fondo" aria-hidden="true"></canvas>
    <button type="button" class="cu-paziente" id="cu-paziente" aria-label="Fai il solletico all'avatar"><span class="cu-figura" id="cu-figura"></span></button>
    <div class="cu-buio" aria-hidden="true"></div>
    <div class="cu-segni" id="cu-segni" aria-hidden="true"></div>
    <div class="cu-anim" id="cu-anim" aria-hidden="true"></div>
    <p class="cu-fumetto" id="cu-fumetto" hidden></p>
    <div class="cu-volo" id="cu-volo" aria-hidden="true"></div>
  </div>
  <div class="cu-stato" id="cu-stato" hidden></div>
  <nav class="cu-bisogni" aria-label="Le stanze: di che cosa ha bisogno">${STANZE.map(st => { const m = MISURA[st.misura]; return `<a class="cu-tab" id="cu-tab-${st.id}" data-stanza="${st.id}" href="${indirizzoStanza(st.id)}" style="--c:${m.colore}"><span class="cu-tab-ico">${icona(st.icona)}</span><span class="cu-tab-t">${m.nome}</span><span class="cu-tab-barra" aria-hidden="true"><i></i></span></a>`; }).join('')}</nav>
  <div class="cu-pannello" id="cu-pannello" role="region" tabindex="-1"></div>
  <div class="cu-piede">
    <div class="cu-prossimo" id="cu-prossimo"></div>
    <details class="cu-come" id="cu-come"><summary>Come funziona</summary><ul>
      <li>Le barre calano con il tempo. Tocca un bisogno: si apre la sua stanza (una pagina nuova), con quello che serve per curarlo.</li>
      <li>Cibo, igiene e svago si curano con gli oggetti, che arrivano studiando sul sito: uno ogni ${OGNI_EXP} exp. Quando una scorta finisce del tutto, se c'è un video disponibile puoi guardarlo per averne tre.</li>
      <li>Per il riposo basta spegnere la luce. Il sapere sale quando studi.</li>
      <li>Più le barre sono piene, più vale l'exp che guadagni studiando: da ${FASCE[0].testo} se sono quasi vuote a ${FASCE[FASCE.length - 1].testo} se sono quasi piene. Il riquadro in alto dice quanto vale adesso.</li>
      <li>Il conto parte dalla prima cura. Se tutte le barre restano a zero per sette giorni di fila, l'avatar muore e il profilo perde tre livelli.</li>
    </ul></details>
  </div>
  <p class="cu-sr" id="cu-sr" aria-live="polite"></p>
</div>`;
  }

  /* ---------- la faccia: quella scelta nel profilo, cambiata solo dove serve ---------- */
  // occhi e bocca propri della creatura (drago, robot, alieno...) non si toccano
  function suoi(a, pezzo) {
    const A = AV(); if (!A || !A.SPECIE) return false;
    const sp = A.SPECIE.find(x => x.id === a.specie);
    if (!sp || typeof sp[pezzo] !== 'function') return false;
    const lista = pezzo === 'occhi' ? A.OCCHI : A.BOCCHE, id = a[pezzo];
    return !id || !lista || !lista.length || id === lista[0].id || !lista.some(x => x.id === id);
  }
  function faccia() {
    const r = riassunto(), a = Object.assign({}, r ? r.avatar : {});
    // durante l'animazione di un oggetto comanda la sua posa (45-animazioni.js), poi la faccia del momento, poi quella dello stato
    const q = quadro(s, orologio()), m = posa || (momento ? MOMENTI[momento] : null);
    const o = m ? m.occhi : q.occhi, b = m ? m.bocca : q.bocca;
    if (o && !suoi(a, 'occhi')) a.occhi = o;
    if (b && !suoi(a, 'bocca')) a.bocca = b;
    if (posa && posa.testa) a.testa = posa.testa;
    return a;
  }
  function dipingi() {
    const A = AV(); if (!A) return;
    const box = $('#cu-figura'), tmp = document.createElement('div');
    tmp.innerHTML = A.svg(faccia(), { taglio: 'busto', sfondo: false, titolo: 'Il tuo avatar' });
    const nuova = tmp.firstElementChild, vecchia = box.firstElementChild;
    if (vecchia && nuova && vecchia.tagName === nuova.tagName && vecchia.hasAttribute('data-cxa') && nuova.hasAttribute('data-cxa')) {
      if (vecchia.getAttribute('data-cxa') !== nuova.getAttribute('data-cxa')) vecchia.setAttribute('data-cxa', nuova.getAttribute('data-cxa'));
    } else box.innerHTML = tmp.innerHTML;
  }
  function conMomento(m, ms) {
    clearTimeout(timerMomento); momento = m || null; dipingi();
    if (m) timerMomento = setTimeout(() => { momento = null; dipingi(); }, ms || 1900);
  }

  /* ---------- le parti che cambiano ---------- */
  function dici(t) {
    const f = $('#cu-fumetto');
    if (!t) { f.hidden = true; return; }
    f.hidden = false; f.textContent = t;
    f.classList.remove('nuovo'); void f.offsetWidth; f.classList.add('nuovo');
    $('#cu-sr').textContent = t;
  }
  function fraseStanza() {
    const q = quadro(s, orologio()), st = STANZA[stanza];
    if (s.dorme) return stanza === 'guardia' ? 'Zzz…' : 'Zzz… (un oggetto mi sveglia)';
    if (q.tipo === 'basso' || q.tipo === 'critico') return q.frase;
    return st.ciao[Math.floor(caso() * st.ciao.length) % st.ciao.length];
  }
  function disegnaProssimo() {
    const manca = OGNI_EXP - s.resto;
    $('#cu-prossimo').innerHTML = s.morto ? '' : `<span>Prossimo oggetto tra <b>${manca}</b> exp di studio</span><span class="cu-prossimo-barra" aria-hidden="true"><i style="width:${Math.round(s.resto / OGNI_EXP * 100)}%"></i></span>`;
  }
  const nuoviIn = cat => !!(cat && s.nuovi && s.nuovi.ids.some(id => OGG[id] && OGG[id].cat === cat));
  // i cinque bottoni: barra del bisogno, pallino se serve adesso, puntino se ci sono oggetti nuovi
  function disegnaStanze() {
    const p = stima(s, orologio());
    STANZE.forEach(st => {
      const b = $('#cu-tab-' + st.id), on = st.id === stanza, v = Math.round(p[st.misura]), m = MISURA[st.misura];
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
      const serve = !s.morto && (st.misura === 'riposo' ? !s.dorme && v < SOGLIA_SERVE : v < SOGLIA_SERVE), nuovi = nuoviIn(st.cat);
      b.classList.toggle('serve', serve); b.classList.toggle('ha-nuovi', nuovi);
      b.querySelector('.cu-tab-barra i').style.width = Math.max(v, 2) + '%';
      const n = st.cat ? quanti(s, st.cat) : null;
      b.setAttribute('aria-label', `${m.nome}: ${v} su 100${serve ? ', serve adesso' : ''}. ${st.nome}${n == null ? '' : ', ' + (n === 1 ? 'un oggetto' : n + ' oggetti')}${nuovi ? ', con oggetti nuovi' : ''}`);
      // con l'avatar morto le stanze non si aprono: i collegamenti si spengono
      if (s.morto) { b.setAttribute('aria-disabled', 'true'); b.removeAttribute('href'); } else { b.removeAttribute('aria-disabled'); b.setAttribute('href', indirizzoStanza(st.id)); }
    });
    const pan = $('#cu-pannello');
    pan.style.setProperty('--i', STANZE.findIndex(x => x.id === stanza));
    pan.style.setProperty('--c', MISURA[STANZA[stanza].misura].colore);
    const sc = $('#cu-scena');
    sc.setAttribute('data-stanza', stanza);
    disegnaFondo();
    sc.classList.toggle('buio', s.dorme && stanza === 'guardia' && !s.morto);
    sc.classList.toggle('dorme', s.dorme && !s.morto);
    sc.classList.toggle('morto', !!s.morto);
    $('#cu-pannello').setAttribute('aria-labelledby', 'cu-tab-' + stanza);
  }
  // il bonus: quanto vale l'exp adesso (le fasce le decide profilo.js, che lo applica su tutto il sito).
  // Prima della prima cura e dopo il decesso non c'e' niente da moltiplicare: l'exp vale x1
  // la stanza dietro l'avatar, in pixel art (15-stanze.js): una tela a misura della scena, con pixel tutti uguali e interi sullo schermo
  // (k pixel del dispositivo per ogni pixel del disegno, circa 96 pixel di altezza). Si ridisegna solo quando cambia qualcosa che si vede:
  // la stanza, le misure, l'ora (le finestre e l'orologio della mensa seguono l'ora vera, a passi di dieci minuti).
  let fondoFatto = '';
  function disegnaFondo() {
    const sc = $('#cu-scena'), cv = sc && sc.querySelector('.cu-fondo');
    if (!cv || typeof STANZE_PX === 'undefined') return;
    const w = sc.clientWidth, h = sc.clientHeight;
    if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1, k = Math.max(2, Math.round(h * dpr / 96)), W = Math.ceil(w * dpr / k), H = Math.ceil(h * dpr / k);
    const fig = $('#cu-paziente'), av = (fig && fig.clientWidth ? fig.clientWidth : Math.min(214, w * .58)) * dpr / k;
    const d = new Date(orologio()), ora = d.getHours(), min = Math.floor(d.getMinutes() / 10) * 10;
    const segno = [stanza, W, H, k, Math.round(av), ora, stanza === 'mensa' ? min : 0].join();
    if (segno === fondoFatto) return;
    fondoFatto = segno;
    try {
      const px = STANZE_PX.disegna(stanza, W, H, { av, ora, min });
      const piccola = document.createElement('canvas'); piccola.width = W; piccola.height = H;
      piccola.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0);
      cv.width = W * k; cv.height = H * k;
      const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(piccola, 0, 0, W * k, H * k);
      cv.style.width = (W * k / dpr) + 'px'; cv.style.height = (H * k / dpr) + 'px';
      sc.classList.add('con-fondo');
    } catch (e) { fondoFatto = ''; }
  }
  function disegnaBonus() {
    const p = stima(s, orologio()), attivo = !s.morto && !!s.inizio;
    const media = s.morto ? 0 : MISURE.reduce((a, m) => a + p[m.id], 0) / MISURE.length, pc = Math.round(media);
    let molt = 1; if (attivo) try { molt = P() && P().moltiplicatoreDi ? P().moltiplicatoreDi(media) : 1; } catch (e) {}
    const f = fasciaDi(molt), i = FASCE.indexOf(f), dopo = FASCE[i + 1];
    // due righe brevi: come sta, e che cosa succede dopo
    const [t1, t2] = s.morto ? ['Senza avatar', 'da accudire']
      : !attivo ? ['Non ancora attivo', 'Parte alla prima cura']
      : dopo ? [`In forma al ${pc}%`, `Al ${f.fino + 1}% sale a ${dopo.testo}`] : [`In forma al ${pc}%`, 'Il massimo del bonus'], t = t1 + ', ' + t2.charAt(0).toLowerCase() + t2.slice(1);
    const box = $('#cu-bonus'), x = $('#cu-bonus-x');
    x.textContent = 'Exp ' + f.testo;
    box.style.setProperty('--c', attivo ? f.colore : 'rgba(238,243,255,.6)');
    $('#cu-bonus-riemp').style.width = (attivo ? Math.max(pc, 2) : 0) + '%';
    $('#cu-bonus-t1').textContent = t1; $('#cu-bonus-t2').textContent = t2;
    box.classList.toggle('attesa', !attivo);
    box.setAttribute('aria-label', `Bonus exp: ${f.testo.replace('×', 'per ')}. ${t}.`);
    if (box.__molt != null && (box.__molt !== molt || box.__attivo !== attivo)) { box.classList.remove('lampo'); void box.offsetWidth; box.classList.add('lampo'); $('#cu-sr').textContent = 'Bonus exp: ' + f.testo; }
    box.__molt = molt; box.__attivo = attivo;
  }
  function disegnaSegni() {
    const p = stima(s, orologio());
    let h = '';
    if (s.morto) { const b = $('#cu-segni'), a = '<span class="cu-aureola"></span>'; if (b.__h !== a) { b.innerHTML = a; b.__h = a; } return; }
    if (p.igiene < 40) SPORCO.slice(0, p.igiene < 20 ? 6 : 3).forEach(([x, y, d]) => { h += `<i class="cu-sporco" style="left:${x}%;top:${y}%;width:${d}px;height:${d}px"></i>`; });
    if (p.igiene < 20) h += '<span class="cu-puzza"><i></i><i></i><i></i></span>';
    if (s.dorme) h += '<span class="cu-zzz"><i>Z</i><i>z</i><i>z</i></span>';
    const b = $('#cu-segni');
    if (b.__h !== h) { b.innerHTML = h; b.__h = h; }
  }
  function carta(o) {
    const n = s.scorte[o.id] || 0, nuovo = !!(s.nuovi && s.nuovi.ids.indexOf(o.id) >= 0);
    return `<li><button type="button" class="cu-ogg${nuovo ? ' nuovo' : ''}" data-ogg="${o.id}" aria-label="${esc(o.nome)}, ${n} in magazzino${nuovo ? ', nuovo' : ''}"><span class="cu-ogg-ico">${icona(o.id)}</span><span class="cu-ogg-t">${esc(o.nome)}</span><span class="cu-ogg-n">×${n}</span>${nuovo ? '<span class="cu-ogg-nuovo" aria-hidden="true">Nuovo</span>' : ''}</button></li>`;
  }
  function studia(testo) {
    const d = dove();
    return `<a class="btn-grad piccolo" href="${esc(d.href)}">${esc(testo || 'Studia adesso')}</a>`;
  }
  function vuoto(c) {
    const V = window.CortexVite, pronto = !!(V && V.puoVideo && V.puoVideo());
    videoPronto = pronto;
    return `<div class="cu-vuoto"><p><b>${esc(c.finiti)}.</b> Il prossimo oggetto arriva tra ${OGNI_EXP - s.resto} exp di studio.</p><div class="cu-azioni">${studia()}${pronto ? `<button type="button" class="btn-vetro piccolo" data-cu-video="${c.id}">Guarda un video: ${esc(c.tre)}</button>` : ''}</div></div>`;
  }
  function guardia() {
    return `<div class="cu-guardia"><button type="button" class="cu-luce${s.dorme ? ' spenta' : ''}" data-cu-luce aria-pressed="${s.dorme ? 'true' : 'false'}"><span class="cu-interruttore" aria-hidden="true"><i></i></span><span>${s.dorme ? 'Accendi la luce' : 'Spegni la luce'}</span></button><p>${s.dorme ? 'Si dorme: il riposo risale e a 100 suona la sveglia. Usare un oggetto interrompe il sonno.' : 'Spegni la luce e si dorme: il riposo risale fino a 100.'}</p></div>`;
  }
  function biblioteca() {
    let oggi = 0; try { const r = riassunto(); oggi = r ? Math.max(0, +r.expOggi || 0) : 0; } catch (e) {}
    return `<div class="cu-studio"><p>Il sapere sale quando studi su Cortex: ogni risposta conta.${oggi ? ` Oggi hai già fatto <b>${oggi}</b> exp.` : ''}</p><div class="cu-azioni">${studia()}</div></div>`;
  }
  function disegnaPannello() {
    const box = $('#cu-pannello'), st = STANZA[stanza], att = document.activeElement;
    const tenere = att && box.contains(att) ? (att.getAttribute('data-ogg') ? '[data-ogg="' + att.getAttribute('data-ogg') + '"]' : att.hasAttribute('data-cu-luce') ? '[data-cu-luce]' : null) : null;
    box.classList.toggle('cu-pan-morto', !!s.morto);
    if (s.morto) { box.innerHTML = certificato(); return; }
    const n = st.cat ? quanti(s, st.cat) : 0;
    const dentro = st.id === 'guardia' ? (s.dorme ? 'Si dorme' : 'Qui si riposa') : st.id === 'biblioteca' ? 'Qui si studia' : n ? (n === 1 ? '1 oggetto' : n + ' oggetti') : 'Scorte finite';
    let h = `<div class="cu-pan-testa"><span class="cu-pan-ico" aria-hidden="true">${icona(st.icona)}</span><b>${esc(st.nome)}</b><span class="cu-pan-quanti">${dentro}</span></div>`, vuota = false;
    if (st.id === 'guardia') h += guardia();
    else if (st.id === 'biblioteca') h += biblioteca();
    else {
      const c = CAT[st.cat], miei = OGGETTI.filter(o => o.cat === c.id && s.scorte[o.id] > 0);
      vuota = !miei.length;
      h += vuota ? vuoto(c) : `<ul class="cu-oggetti">${miei.map(carta).join('')}</ul>${s.usati ? '' : '<p class="cu-aiuto">Tocca un oggetto per darlo al tuo avatar.</p>'}`;
    }
    box.innerHTML = h;
    if (tenere) { const e = box.querySelector(tenere); if (e) e.focus({ preventScroll: true }); }
    // senza oggetti in questa categoria: se il video non è ancora pronto, lo si chiede (al massimo ogni 30 secondi)
    const V = window.CortexVite;
    if (vuota && !videoPronto && V && V.preparaVideo && Date.now() > prossimaRichiesta) { prossimaRichiesta = Date.now() + 30000; try { V.preparaVideo(); } catch (e) {} }
  }
  // da quanto: «6 giorni e 23 ore», «5 ore», «meno di un'ora»
  function durata(ms) {
    const g = Math.floor(ms / GIORNO), h = Math.floor((ms % GIORNO) / ORA);
    if (g >= 1) return g + (g === 1 ? ' giorno' : ' giorni') + (h ? ' e ' + h + (h === 1 ? ' ora' : ' ore') : '');
    return h >= 1 ? h + (h === 1 ? ' ora' : ' ore') : 'meno di un\'ora';
  }
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  function certificato() {
    const m = s.morto, d = new Date(m.quando), z = n => (n < 10 ? '0' : '') + n;
    const persi = m.da > m.a ? `Dal livello ${m.da} al ${m.a}: ${m.da - m.a === 1 ? 'un livello perso' : (m.da - m.a) + ' livelli persi'}.` : 'Il livello resta il ' + (m.a || 1) + ': sotto non si scende.';
    return `<div class="cu-morto"><span class="cu-morto-ico" aria-hidden="true">${icona('lapide')}</span><div class="cu-morto-t"><h3>Certificato di decesso</h3><dl>
<div><dt>Ora del decesso</dt><dd>${d.getDate()} ${MESI[d.getMonth()]} alle ${z(d.getHours())}:${z(d.getMinutes())}</dd></div>
<div><dt>Causa</dt><dd>Sette giorni di fila con tutte le barre a zero</dd></div>
<div><dt>Conseguenze</dt><dd>${persi}</dd></div></dl>
<p class="cu-piccolo">Gli oggetti che l'avatar indossa restano; quelli dei livelli persi tornano da sbloccare con l'exp.</p>
<button type="button" class="btn-grad piccolo" data-cu-rinasci>Ricomincia da capo</button></div></div>`;
  }
  // l'allarme sotto la scena: barre tutte a zero (con il conto alla rovescia) o quasi
  function disegnaStato() {
    const box = $('#cu-stato'), adesso = orologio();
    let h = '';
    if (!s.morto) {
      let r = null; try { r = P() && P().pericoloCura ? P().pericoloCura(Date.now()) : null; } catch (e) {}
      if (r && r.critico) h = `<p class="cu-allarme"><b>Sta molto male.</b> Tutte le barre sono a zero: se restano così, tra <b>${durata(Math.max(0, r.restano))}</b> l'avatar muore e il profilo perde tre livelli. Basta una cura qualsiasi, un pisolino o un po' di studio.</p>`;
      else if (s.previsto && s.previsto - adesso < GIORNO && s.previsto > adesso) h = `<p class="cu-avvertenza">Tra ${durata(s.previsto - adesso)} tutte le barre saranno a zero: meglio intervenire prima.</p>`;
    }
    if (box.__h !== h) { box.innerHTML = h; box.__h = h; box.hidden = !h; }
  }
  function tutto() { disegnaProssimo(); disegnaStanze(); disegnaBonus(); disegnaSegni(); disegnaStato(); disegnaPannello(); dipingi(); }

  /* ---------- le animazioni ---------- */
  function vola(da, poi) {
    const ico = da && da.querySelector('.cu-ogg-ico'), fig = $('#cu-figura');
    if (!ico || ridotto() || !fig.getBoundingClientRect().width) { poi(); return; }
    const a = ico.getBoundingClientRect(), f = fig.getBoundingClientRect();
    const v = document.createElement('span');
    v.className = 'cu-volante'; v.innerHTML = ico.innerHTML;
    Object.assign(v.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.appendChild(v);
    const dx = f.left + f.width * .5 - (a.left + a.width / 2), dy = f.top + f.height * .58 - (a.top + a.height / 2);
    let finito = false;
    const fine = () => { if (finito) return; finito = true; v.remove(); poi(); };
    try {
      const an = v.animate([
        { transform: 'translate(0,0) scale(1)' },
        { transform: `translate(${dx * .55}px,${dy * .55 - 70}px) scale(1.2)`, offset: .55 },
        { transform: `translate(${dx}px,${dy}px) scale(.35)`, opacity: .3 }
      ], { duration: 560, easing: 'cubic-bezier(.3,.7,.4,1)' });
      an.onfinish = fine;
    } catch (e) { fine(); }
    setTimeout(fine, 900);
  }
  function numeri(delta) {
    const box = $('#cu-volo');
    let i = 0;
    Object.keys(delta || {}).forEach(k => {
      const d = delta[k]; if (!d) return;
      const e = document.createElement('span');
      e.className = 'cu-piu'; e.style.setProperty('--c', MISURA[k].colore); e.style.setProperty('--i', i++);
      e.textContent = segno(d) + ' ' + MISURA[k].nome.toLowerCase();
      box.appendChild(e); setTimeout(() => e.remove(), 1700);
      const b = $('#cu-tab-' + STANZA_DI[k].id);
      b.classList.remove('lampo'); void b.offsetWidth; b.classList.add('lampo');
    });
  }
  function cuori() {
    if (ridotto()) return;
    const box = $('#cu-volo');
    for (let i = 0; i < 3; i++) { const e = document.createElement('span'); e.className = 'cu-cuore'; e.style.setProperty('--i', i); e.innerHTML = icona('cuore'); box.appendChild(e); setTimeout(() => e.remove(), 1500); }
  }
  // quando arrivano oggetti nuovi l'avatar lo dice (studiando, con un video, o con il kit di benvenuto)
  function annunciaArrivo(n) {
    if (!n) return;
    dici(`Grazie allo studio ${n === 1 ? 'è arrivato un oggetto nuovo' : 'sono arrivati ' + n + ' oggetti nuovi'}!`);
    conMomento('ride', 1500);
  }

  /* ---------- i gesti ---------- */
  // il tempo passa (a passi di dieci minuti); poi, prima di incassare l'exp nuova, profilo.js decide se e' arrivata la morte
  // (lo studio arrivato da lontano conta nei giorni in cui e' stato fatto, non adesso)
  function conta() {
    const fatti = avanza(s, orologio());
    scrivi(s);
    if (!s.morto) {
      let esito = null;
      try { esito = P() && P().controllaCura ? P().controllaCura() : null; } catch (e) {}
      if (esito && esito.morto) { const r = leggi(); if (r) s = r; return { fatti, n: 0, morto: true }; }
    }
    const prima = s.expVisto, n = incassa(s);
    if (n || s.expVisto !== prima) scrivi(s);
    return { fatti, n };
  }
  // ogni tanto, e quando arriva exp: il tempo passa, gli oggetti arrivano, la faccia segue
  function giro() {
    const r = conta();
    if (r.morto) { momento = null; dici(null); tutto(); return; }
    if (r.fatti.indexOf('sveglia') >= 0) { dici('Riposo al massimo: buongiorno!'); conMomento('sveglia'); }
    if (r.n) annunciaArrivo(r.n);
    disegnaProssimo(); disegnaStanze(); disegnaBonus(); disegnaSegni(); disegnaStato(); dipingi();
    if (r.n || r.fatti.length) disegnaPannello();
  }
  /* ---------- le stanze si cambiano sul posto, senza ricaricare la pagina ----------
     I bottoni restano collegamenti a profilo.html?stanza=... (si aprono anche in un'altra scheda); al clic la stanza cambia qui
     e l'indirizzo la segue senza aggiungere passi alla cronologia: ricaricando la pagina si ritrova la stessa stanza. */
  function indirizzoStanza(id) { return 'profilo.html?stanza=' + encodeURIComponent(id); }
  function vaiStanza(id, ev) {
    if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey || ev.button > 0) return;   // in un'altra scheda: ci pensa l'indirizzo
    ev.preventDefault();
    if (s.morto || !STANZA[id] || id === stanza) return;
    cambia(id);
    try { const q = new URLSearchParams(location.search); q.set('stanza', id); history.replaceState(history.state, '', location.pathname + '?' + q.toString() + location.hash); } catch (e) {}
  }
  function cambia(id) {
    if (s.morto || !STANZA[id] || id === stanza) return;
    // gli oggetti nuovi della stanza che lasci sono stati visti
    const prima = STANZA[stanza].cat;
    if (prima) visti(s, prima);
    stanza = id; s.stanza = id; scrivi(s);
    disegnaStanze(); disegnaSegni(); disegnaPannello(); dici(fraseStanza());
    // una dissolvenza breve: si vede che cambia la stanza, non la pagina
    const sc = $('#cu-scena'), pan = $('#cu-pannello'), piano = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!piano) [sc, pan].forEach(e => { try { e && e.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' }); } catch (x) {} });
    const b = $('#cu-tab-' + id); try { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
  }
  function usaOggetto(id, da) {
    const o = OGG[id]; if (!o || s.morto) return;
    if (conta().morto) { dici(null); tutto(); return; }
    if (!(s.scorte[id] > 0)) { dici(o.nome + ': finito. Gli oggetti arrivano studiando, uno ogni ' + OGNI_EXP + ' exp.'); return; }
    if (s.nuovi && s.nuovi.ids.indexOf(id) >= 0) { s.nuovi.ids = s.nuovi.ids.filter(x => x !== id); if (!s.nuovi.ids.length) s.nuovi = null; }
    const es = usa(s, id, orologio());
    scrivi(s);
    disegnaStanze(); disegnaStato(); disegnaPannello();
    const mostra = () => {
      dici((es.sveglia ? 'Buongiorno… ' : '') + es.frase + (es.primo ? ' Da adesso il bonus è attivo.' : ''));
      numeri(es.delta);
      disegnaStanze(); disegnaBonus(); disegnaSegni();
      // l'animazione dell'oggetto; dopo, per un attimo, la faccia del momento (o subito, se l'animazione non parte)
      if (!anima(o, () => conMomento(es.momento, 1400))) conMomento(es.momento);
    };
    vola(da, mostra);
  }
  // dopo la morte: un avatar nuovo da accudire, con il kit di benvenuto (i livelli persi restano persi)
  function rinasci() {
    const d = s.decessi || 0;
    fermaAnim();
    s = nuovo(); s.decessi = d; stanza = 'mensa'; scrivi(s);
    momento = null; tutto(); dici('Si ricomincia da capo: ecco qualche oggetto per cominciare.');
    try { $('#cu-tab-mensa').focus({ preventScroll: true }); } catch (e) {}
  }
  function video(cat, bottone) {
    const V = window.CortexVite, c = CAT[cat];
    if (!c || !V || !V.guardaVideo || quanti(s, cat) > 0) return;
    if (bottone) bottone.disabled = true;
    V.guardaVideo({
      arriva: 'Gli oggetti arrivano',
      fatto: 'Video finito: ' + c.tre + ' in più.',
      fai: () => { const r = leggi(); if (r) s = r; avanza(s, orologio()); premioVideo(s, cat); scrivi(s); }
    }).then(ok => {
      videoPronto = null; tutto();
      if (ok) dici('Grazie! ' + capital(c.tre) + ' in magazzino.');
    }, () => { videoPronto = null; tutto(); });
  }
  function collega() {
    radice.addEventListener('click', ev => {
      const t = ev.target;
      const tab = t.closest('.cu-tab'); if (tab) { vaiStanza(tab.getAttribute('data-stanza'), ev); return; }
      const ogg = t.closest('[data-ogg]'); if (ogg) { if (Date.now() - ultimoTrascina < 400) return; usaOggetto(ogg.getAttribute('data-ogg'), ogg); return; }
      if (t.closest('[data-cu-rinasci]')) { rinasci(); return; }
      if (s.morto) return;
      const vb = t.closest('[data-cu-video]'); if (vb) { video(vb.getAttribute('data-cu-video'), vb); return; }
      if (t.closest('[data-cu-luce]')) {
        if (conta().morto) { dici(null); tutto(); return; }
        const es = luce(s); scrivi(s);
        dici(es.frase + (es.primo ? ' Da adesso il bonus è attivo.' : '')); conMomento(es.momento, 1500); disegnaStanze(); disegnaSegni(); disegnaBonus(); disegnaStato(); disegnaPannello();
        return;
      }
      if (t.closest('#cu-paziente')) {
        if (Date.now() - ultimoTrascina < 400) return;
        if (conta().morto) { dici(null); tutto(); return; }
        const es = coccola(s, orologio()); scrivi(s);
        dici(es.frase); if (es.momento) conMomento(es.momento, 1500);
        if (es.delta) numeri(es.delta);
        if (es.cuori) cuori();
        disegnaStanze(); disegnaBonus(); disegnaStato();
      }
    });
    // con il mouse gli oggetti si possono anche trascinare sull'avatar
    radice.addEventListener('pointerdown', ev => {
      const b = ev.target.closest('[data-ogg]');
      if (!b || ev.pointerType !== 'mouse' || ev.button !== 0) return;
      const id = b.getAttribute('data-ogg'); if (!(s.scorte[id] > 0)) return;
      const x0 = ev.clientX, y0 = ev.clientY, scena = $('#cu-scena');
      let fantasma = null;
      const sopra = e => { const r = scena.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
      const muovi = e => {
        if (!fantasma) {
          if (Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) < 8) return;
          fantasma = document.createElement('span'); fantasma.className = 'cu-volante cu-trascina';
          fantasma.innerHTML = b.querySelector('.cu-ogg-ico').innerHTML; document.body.appendChild(fantasma);
          scena.classList.add('bersaglio');
        }
        fantasma.style.left = (e.clientX - 26) + 'px'; fantasma.style.top = (e.clientY - 26) + 'px';
        scena.classList.toggle('sopra', sopra(e));
      };
      const lascia = e => {
        window.removeEventListener('pointermove', muovi); window.removeEventListener('pointerup', lascia); window.removeEventListener('pointercancel', lascia);
        if (!fantasma) return;
        ultimoTrascina = Date.now(); fantasma.remove(); scena.classList.remove('bersaglio', 'sopra');
        if (e.type === 'pointerup' && sopra(e)) usaOggetto(id, null);
      };
      window.addEventListener('pointermove', muovi); window.addEventListener('pointerup', lascia); window.addEventListener('pointercancel', lascia);
    });
    // il video pronto (o non più) cambia il pannello solo se cambia davvero
    document.addEventListener('cortex:video', ev => {
      const pronto = !!(ev.detail && ev.detail.pronto);
      if (videoPronto !== null && pronto !== videoPronto && STANZA[stanza].cat && !quanti(s, STANZA[stanza].cat)) disegnaPannello();
    });
    const Pr = P();
    if (Pr && Pr.su) { Pr.su('exp', giro); Pr.su('profilo', giro); Pr.su('cura', () => { const r = leggi(); if (r) { s = r; momento = null; if (s.morto) dici(null); tutto(); } }); }
    window.addEventListener('storage', ev => { if (ev.key === CHIAVE) { const r = leggi(); if (r) { s = r; tutto(); } } });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) giro(); });
    setInterval(giro, 15000);
    // la scena cambia larghezza con la finestra (e sul telefono girandolo): la stanza si ridisegna a misura
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => disegnaFondo()).observe($('#cu-scena'));
    else window.addEventListener('resize', disegnaFondo);
  }

  /* ---------- le animazioni degli oggetti ----------
     Ogni oggetto, quando lo dai all'avatar, si vede in scena per due o tre secondi. Il cibo ha un'animazione sola: arriva alla bocca,
     tre morsi (il disegno perde un pezzo a ogni morso), le briciole cadono, la bocca mastica. Gli altri ne hanno una ciascuno:
     il gel si pompa e si strofina, lo spazzolino va avanti e indietro con la schiuma, il deodorante spruzza, il sapone fa le bolle,
     la doccia piove (e l'avatar canta), la camomilla si sorseggia col vapore, la pallina si strizza e la nuvola dello stress se ne va,
     con le cuffie in testa ascolta musica e dondola, il fumetto si sfoglia e fa ridere, la videochiamata manda cuori.
     I pezzi sono pixel art (i disegni delle carte e qualche effetto qui sotto) in un livello sopra l'avatar (#cu-anim), mossi con la
     Web Animations API; intanto la faccia cambia a tempo (posa: occhi, bocca e, per le cuffie, il copricapo). Con «riduci movimento»
     non parte niente: resta la faccia del momento, come prima. */
  let posa = null, timerAnim = [], figAnim = null, U = 2;
  // gli effetti: righe di caratteri, un colore per lettera; il punto e' trasparente. 'a' si puo' ricolorare (note, briciole)
  const EFFETTI = {
    bolla: [['..aaa..', '.affwa.', 'afffwfa', 'afffffa', 'afffffa', '.afffa.', '..aaa..'], { a: '#BFEFFF', f: 'rgba(191,239,255,.2)', w: '#FFFFFF' }],
    schiuma: [['.oooo.', 'oaaaao', 'oaawao', 'oaaaao', 'oaaaao', '.oooo.'], { o: '#B8C6DC', a: '#F4F8FF', w: '#FFFFFF' }],
    goccia: [['..a..', '.aaa.', 'aaaaa', 'aawaa', '.aaa.'], { a: '#3DF5A6', w: '#E6FFF4' }],
    pioggia: [['a', 'a', 'b', 'b'], { a: '#E6F8FF', b: '#8FD0F4' }],
    nota: [['..aa.', '..a.a', '..a.a', '..a..', 'aaa..', 'aaa..'], { a: '#FFD45A' }],
    nota2: [['.aaaaa', '.a...a', '.a...a', 'aa..aa', 'aa..aa'], { a: '#FF6FAF' }],
    scintilla: [['..a..', '..b..', 'abbba', '..b..', '..a..'], { a: '#FFF3B0', b: '#FFFFFF' }],
    briciola: [['aa', 'ab'], { a: '#E7B27C', b: '#8A5A30' }],
    spruzzo: [['aa', 'aa'], { a: '#D6EEFF' }],
    nube: [['...aaa....', '..aaaaa.a.', '.aaaaaaaaa', 'aaaaaaaaaa', '.bbbbbbbb.', '....c.....', '...cc.....', '....c.....'], { a: '#9AA3B8', b: '#6A7390', c: '#FFD45A' }],
    nuvola: [['.aa..', 'aaaa.', 'aaaaa', '.aaa.'], { a: '#F2F5FF' }],
    filo: [['.a.', 'a..', 'a..', '.a.', '..a', '..a', '.a.'], { a: '#F2F5FF' }],
    tratto: [['aaa'], { a: '#FFFFFF' }],
    ha: [['a.a.aaa', 'a.a.a.a', 'aaa.aaa', 'a.a.a.a', 'a.a.a.a'], { a: '#FFFFFF' }],
    onda: [['a..', '.a.', '.a.', '.a.', 'a..'], { a: '#5FE0F2' }],
    // il soffione: il tubo che scende dal soffitto, il gomito, la testa cromata con i fori
    soffione: [['......ab........', '......ab........', '......ab........', '......ab........', '......ab........', '......ab........', '......ab........', '......ab........',
      '......aab.......', '.......abb......', '...oooooooooo...', '..oLLLLLLLLLLo..', '..oMMMMMMMMMMo..', '...oSSSSSSSSo...', '....h.h.h.h.....'],
      { a: '#C9D2E6', b: '#8A94AE', o: '#2A3046', L: '#E6ECF8', M: '#AEB8D2', S: '#7C86A2', h: '#9FE0FF' }],
    stilla: [['.a.', 'aaa', 'aba', '.a.'], { a: '#8FD8FF', b: '#E6F8FF' }],
    nebbia: [['....a.a.....', '..a.aaaa.a..', '.aaaaaaaaaa.', 'aaaaaaaaaaaa', '.a.aaaaaa.a.', '....a..a....'], { a: '#EEF3FF' }]
  };
  const memoEff = {};
  function effetto(nome, colore) {
    const k = nome + (colore || '');
    if (memoEff[k]) return memoEff[k];
    const [righe, col] = EFFETTI[nome], w = righe[0].length, h = righe.length;
    let r = '';
    righe.forEach((riga, y) => { let x = 0; while (x < w) { const ch = riga[x]; if (ch === '.') { x++; continue; } let l = 1; while (x + l < w && riga[x + l] === ch) l++; r += `<rect x="${x}" y="${y}" width="${l}" height="1" fill="${ch === 'a' && colore ? colore : col[ch]}"/>`; x += l; } });
    return (memoEff[k] = { svg: `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${r}</svg>`, w, h });
  }
  // il cibo morsicato: lo stesso disegno con uno o due morsi tondi in alto (il contorno scuro icona() lo rifa' da sola)
  function morso(id, n) {
    const k = id + '~' + n;
    if (!PIXEL[k]) {
      const morsi = [[11.6, 1.2, 3.6], [.2, 2.2, 3.3]].slice(0, n);
      PIXEL[k] = PIXEL[id].map((riga, y) => riga.split('').map((ch, x) => morsi.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 < r * r) ? '.' : ch).join(''));
    }
    return k;
  }
  const BRICIOLE = { mela: '#EE4B57', banana: '#FFD45A', brodo: '#FFD45A', panino: '#E7B27C', pizza: '#FF8A3D', pasta: '#FFD45A' };
  const NOTE = ['#FFD45A', '#FF6FAF', '#5FE0F2', '#3DF5A6'];

  /* ---------- gli attrezzi ---------- */
  const dopo = (ms, f) => { timerAnim.push(setTimeout(f, ms)); };
  function mettiPosa(p) { posa = p; dipingi(); }
  function mov(e, k, ms, o) { try { return e.animate(k, Object.assign({ duration: ms, easing: 'ease-out', fill: 'forwards' }, o || {})); } catch (err) { return null; } }
  // un pezzo nel livello sopra l'avatar: x, y = il centro, w, h = le misure, tutto in % del riquadro dell'avatar
  function pezzo(svg, x, y, w, h) {
    const e = document.createElement('span');
    e.className = 'cu-pezzo'; e.innerHTML = svg;
    Object.assign(e.style, { left: (x - w / 2) + '%', top: (y - h / 2) + '%', width: w + '%', height: h + '%' });
    $('#cu-anim').appendChild(e);
    return e;
  }
  // un effetto: ogni suo pixel misura 1.3% del riquadro (per scala 1)
  const eff = (nome, x, y, scala, colore) => { const f = effetto(nome, colore), s = 1.3 * (scala || 1); return pezzo(f.svg, x, y, f.w * s, f.h * s); };
  const ogg = (id, x, y, w) => pezzo(icona(id), x, y, w, w);
  const entra = (e, da) => mov(e, [{ transform: (da || 'scale(0)'), opacity: 0 }, { transform: 'none', opacity: 1 }], 300, { easing: 'cubic-bezier(.3,1.35,.5,1)' });
  const esci = e => mov(e, [{ opacity: 1 }, { opacity: 0 }], 260, { easing: 'ease-in', composite: 'replace' });
  const aCaso = (a, b) => a + Math.random() * (b - a);
  function scintille(n, xs, ys, entro) {
    for (let i = 0; i < n; i++) dopo(i * (entro / n), () => { const e = eff('scintilla', aCaso(xs[0], xs[1]), aCaso(ys[0], ys[1]), aCaso(.9, 1.5)); mov(e, [{ transform: 'scale(0) rotate(0)', opacity: 1 }, { transform: 'scale(1.2) rotate(45deg)', opacity: 1, offset: .45 }, { transform: 'scale(0) rotate(90deg)', opacity: 0 }], 520); });
  }
  function bolla(x, y, s) {
    const b = eff('bolla', x, y, s), su = aCaso(45, 80) * U, dx = aCaso(-6, 6) * U;
    mov(b, [{ transform: 'translate(0,0) scale(.3)', opacity: 0 }, { transform: `translate(${dx * .3}px,${-su * .18}px) scale(1)`, opacity: 1, offset: .15 },
      { transform: `translate(${-dx * .5}px,${-su * .6}px) scale(1)`, opacity: 1, offset: .6 }, { transform: `translate(${dx}px,${-su}px) scale(1.5)`, opacity: 0 }], aCaso(1100, 1800), { easing: 'linear' });
  }
  function nota(x, y, i) {
    const n = eff(i % 2 ? 'nota2' : 'nota', x, y, 1.15, NOTE[i % NOTE.length]), dx = (x < 50 ? -1 : 1) * aCaso(6, 16) * U, su = aCaso(20, 34) * U;
    mov(n, [{ transform: 'translate(0,0) scale(.5)', opacity: 0 }, { transform: `translate(${dx * .4}px,${-su * .35}px) scale(1) rotate(-8deg)`, opacity: 1, offset: .3 },
      { transform: `translate(${dx}px,${-su}px) scale(1) rotate(8deg)`, opacity: 0 }], 1300);
  }
  function filo(x, y) {
    const f = eff('filo', x, y, 1), su = aCaso(14, 20) * U;
    mov(f, [{ transform: 'translate(0,0) scaleY(.6)', opacity: 0 }, { transform: `translate(${aCaso(-2, 2) * U}px,${-su * .4}px)`, opacity: .85, offset: .35 }, { transform: `translate(${aCaso(-3, 3) * U}px,${-su}px) scaleY(1.2)`, opacity: 0 }], 1200, { easing: 'linear' });
  }
  function ride() { const f = $('#cu-figura'); figAnim = mov(f, [{ transform: 'translateY(0)' }, { transform: 'translateY(-2%)' }, { transform: 'translateY(0)' }], 150, { iterations: 3, fill: 'none' }); }

  /* ---------- le animazioni: ciascuna restituisce quanto dura ---------- */
  const ANIM = {
    // il cibo, uno per tutti: arriva alla bocca e se ne va in tre morsi, con le briciole e la bocca che mastica
    mangia(o) {
      const cibo = ogg(o.id, 50, 71, 25);
      entra(cibo, 'scale(0) rotate(-25deg)');
      mettiPosa({ occhi: 'o-tondi', bocca: 'b-o' });
      [560, 1120, 1680].forEach((t, i) => {
        dopo(t - 150, () => mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-aperto' }));
        dopo(t, () => {
          if (i < 2) { cibo.innerHTML = icona(morso(o.id, i + 1)); mov(cibo, [{ transform: 'translateY(-5%) scale(1.06)' }, { transform: 'none' }], 200); }
          else mov(cibo, [{ transform: 'none', opacity: 1 }, { transform: 'scale(0)', opacity: 0 }], 220, { easing: 'ease-in' });
          for (let k = 0; k < (i === 2 ? 7 : 3); k++) {
            const b = eff('briciola', aCaso(44, 56), 64, aCaso(1, 1.4), BRICIOLE[o.id]), dx = aCaso(-14, 14) * U, giu = aCaso(16, 30) * U;
            mov(b, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${dx * .5}px,${-5 * U}px)`, opacity: 1, offset: .25 }, { transform: `translate(${dx}px,${giu}px)`, opacity: 0 }], aCaso(650, 950), { easing: 'cubic-bezier(.3,0,.8,.6)' });
          }
          mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-piccola' });
        });
        dopo(t + 170, () => mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-sorriso' }));
        dopo(t + 320, () => mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-piccola' }));
      });
      dopo(1980, () => { mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-sorriso' }); cuori(); });
      return 2450;
    },
    // il gel: due pompate, le gocce scendono sulle mani (sotto), poi si strofina e brilla
    gel() {
      const b = ogg('gel', 82, 70, 20);
      entra(b, 'translateX(60%)');
      mettiPosa({ occhi: 'o-tondi', bocca: 'b-sorriso' });
      [380, 820].forEach(t => dopo(t, () => {
        mov(b, [{ transform: 'none' }, { transform: 'scaleY(.82) translateY(6%)', offset: .45 }, { transform: 'none' }], 280);
        const g = eff('goccia', 78, 62, 1.1);
        mov(g, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${-10 * U}px,${-5 * U}px)`, opacity: 1, offset: .3 }, { transform: `translate(${-26 * U}px,${34 * U}px)`, opacity: .2 }], 560, { easing: 'cubic-bezier(.4,0,.9,.6)' });
      }));
      dopo(1200, () => { mettiPosa({ occhi: 'o-decisi', bocca: 'b-sorriso' }); scintille(7, [28, 72], [64, 96], 900); for (let i = 0; i < 4; i++) dopo(i * 160, () => bolla(aCaso(34, 66), 96, aCaso(.5, .8))); });
      dopo(2050, () => { mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-sorriso' }); esci(b); });
      return 2500;
    },
    // lo spazzolino: avanti e indietro davanti alla bocca, con la schiuma; alla fine un dente che brilla
    spazzolino() {
      mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-aperto' });
      const sp = ogg('spazzolino', 61, 63, 23);
      mov(sp, [{ transform: 'translateX(70%) rotate(45deg)', opacity: 0 }, { transform: 'translateX(0) rotate(45deg)', opacity: 1 }], 260);
      dopo(260, () => mov(sp, [{ transform: 'translateX(0) rotate(45deg)' }, { transform: 'translateX(-20%) rotate(41deg)' }, { transform: 'translateX(9%) rotate(49deg)' }, { transform: 'translateX(0) rotate(45deg)' }], 330, { iterations: 5, easing: 'linear' }));
      for (let i = 0; i < 10; i++) dopo(300 + i * 170, () => {
        const f = eff('schiuma', aCaso(40, 58), aCaso(59, 67), aCaso(.7, 1.1));
        mov(f, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .3 }, { transform: `translate(${aCaso(-6, 6) * U}px,${-7 * U}px) scale(1.15)`, opacity: 0 }], 820);
      });
      dopo(2000, () => { mov(sp, [{ transform: 'translateX(0) rotate(45deg)', opacity: 1 }, { transform: 'translateX(70%) rotate(45deg)', opacity: 0 }], 260, { easing: 'ease-in' }); mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-aperto' }); scintille(2, [53, 57], [58, 62], 200); });
      dopo(2300, () => mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-sorriso' }));
      return 2650;
    },
    // il deodorante: arriva di lato, inclinato, e fa tre spruzzi verso il collo
    deodorante() {
      const d = ogg('deodorante', 17, 72, 20);
      mov(d, [{ transform: 'translateX(-70%) rotate(0deg)', opacity: 0 }, { transform: 'translateX(0) rotate(28deg)', opacity: 1 }], 320, { easing: 'cubic-bezier(.3,1.3,.5,1)' });
      mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-sorriso' });
      [480, 920, 1360].forEach(t => dopo(t, () => {
        mov(d, [{ transform: 'rotate(28deg)' }, { transform: 'rotate(21deg) translateY(4%)', offset: .4 }, { transform: 'rotate(28deg)' }], 240);
        const nu = eff('nuvola', 27, 63, 1.5);
        mov(nu, [{ transform: 'translate(0,0) scale(.3)', opacity: 0 }, { transform: `translate(${7 * U}px,0) scale(1)`, opacity: .75, offset: .35 }, { transform: `translate(${16 * U}px,${-3 * U}px) scale(1.5)`, opacity: 0 }], 760);
        for (let i = 0; i < 11; i++) {
          const p = eff('spruzzo', 22, 63, aCaso(1, 1.7)), a = aCaso(-38, 20) * Math.PI / 180, r = aCaso(14, 30) * U;
          mov(p, [{ transform: 'translate(0,0) scale(.5)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r * .6}px,${Math.sin(a) * r * .6}px) scale(1.2)`, opacity: .9, offset: .5 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(1.5)`, opacity: 0 }], aCaso(620, 900));
        }
      }));
      dopo(1500, () => mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-aperto' }));
      dopo(1800, () => { scintille(4, [32, 66], [68, 92], 450); esci(d); });
      dopo(2050, () => mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-sorriso' }));
      return 2450;
    },
    // acqua e sapone: la saponetta si strofina in basso e le bolle salgono tutto intorno
    sapone() {
      mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-aperto' });
      const sa = ogg('sapone', 50, 90, 22);
      entra(sa, 'translateY(50%)');
      dopo(300, () => mov(sa, [{ transform: 'none' }, { transform: 'translateX(-15%) rotate(-8deg)' }, { transform: 'translateX(15%) rotate(8deg)' }, { transform: 'none' }], 420, { iterations: 4 }));
      for (let i = 0; i < 18; i++) dopo(220 + i * 105, () => bolla(aCaso(16, 84), aCaso(86, 98), aCaso(.55, 1.15)));
      dopo(2050, () => { esci(sa); mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-sorriso' }); });
      return 2900;
    },
    // la doccia: il soffione scende dal soffitto e apre l'acqua: getti continui a ventaglio, schizzi che rimbalzano sulla testa e sulle
    // spalle, gocce che colano sul viso, il vapore che sale. L'avatar resta sorpreso un attimo, poi chiude gli occhi e canta.
    // Chiusa l'acqua, si scrolla come un cane (le gocce volano via tutto intorno) e brilla, pulito.
    doccia() {
      const lay = $('#cu-anim'), so = eff('soffione', 53, .5, 1.3), getti = [];
      mov(so, [{ transform: 'translateY(-70%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, { easing: 'cubic-bezier(.3,1.25,.5,1)' });
      mettiPosa({ occhi: 'o-tondi', bocca: 'b-sorriso' });
      // l'acqua: sette colonne tratteggiate che scorrono, aperte a ventaglio dai fori del soffione
      dopo(420, () => {
        mettiPosa({ occhi: 'o-tondi', bocca: 'b-o' });
        [16, 10, 5, 0, -5, -10, -16].forEach((a, k) => {
          const g = document.createElement('span');
          g.className = 'cu-getto'; g.dataset.a = a;
          Object.assign(g.style, { left: (46.6 + k * 1.75) + '%', top: '13%', width: Math.max(2, Math.round(U * 1.4)) + 'px', height: (62 + (k % 3) * 7) + '%', transform: `rotate(${a}deg) scaleY(0)` });
          lay.appendChild(g); getti.push(g);
          mov(g, [{ transform: `rotate(${a}deg) scaleY(0)` }, { transform: `rotate(${a}deg) scaleY(1)` }], 240 + k * 18, { easing: 'ease-in' });
          try { g.animate([{ backgroundPosition: '0 0' }, { backgroundPosition: '0 24px' }], { duration: 210 + k * 9, iterations: Infinity, easing: 'linear' }); } catch (e) {}
        });
      });
      // gli schizzi: rimbalzano dove l'acqua batte, sulla testa e sulle spalle
      const schizzo = (x, y) => {
        const v = Math.random() < .5 ? -1 : 1, d = eff('stilla', x, y, aCaso(.7, 1.05)), dx = v * aCaso(5, 13) * U, su = aCaso(3, 8) * U, giu = aCaso(6, 15) * U;
        mov(d, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${dx * .5}px,${-su}px)`, opacity: 1, offset: .35 }, { transform: `translate(${dx}px,${giu}px)`, opacity: 0 }], aCaso(380, 540));
      };
      for (let k = 0; k < 22; k++) dopo(560 + k * 80, () => { schizzo(aCaso(39, 61), aCaso(17, 22)); if (k % 2) schizzo(Math.random() < .5 ? aCaso(24, 34) : aCaso(66, 76), aCaso(80, 87)); });
      // le gocce che colano sul viso
      [[42, 44, 760], [59, 42, 1180], [46, 52, 1620], [55, 38, 1960]].forEach(([x, y, t]) => dopo(t, () => {
        const d = eff('stilla', x, y, .8);
        mov(d, [{ transform: 'translateY(0)', opacity: 0 }, { transform: `translateY(${3 * U}px)`, opacity: .95, offset: .2 }, { transform: `translateY(${24 * U}px)`, opacity: 0 }], 1100, { easing: 'ease-in' });
      }));
      // il vapore che sale da sotto e si allarga
      for (let k = 0; k < 13; k++) dopo(820 + k * 160, () => {
        const v = eff('nebbia', aCaso(6, 94), aCaso(84, 99), aCaso(1, 1.7));
        mov(v, [{ transform: 'translate(0,0) scale(.7)', opacity: 0 }, { transform: `translate(${aCaso(-3, 3) * U}px,${-12 * U}px) scale(1.1)`, opacity: .55, offset: .4 },
          { transform: `translate(${aCaso(-6, 6) * U}px,${-36 * U}px) scale(1.7)`, opacity: 0 }], aCaso(1800, 2400), { easing: 'linear' });
      });
      // canta sotto la doccia
      dopo(760, () => mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-o' }));
      [950, 1400, 1850].forEach((t, k) => dopo(t, () => { nota(k % 2 ? 66 : 34, 58, k); mettiPosa({ occhi: 'o-sorridenti', bocca: k % 2 ? 'b-o' : 'b-aperto' }); }));
      // si chiude l'acqua: i getti si staccano e cadono, il soffione risale
      dopo(2380, () => {
        getti.forEach(g => { const a = g.dataset.a; mov(g, [{ transform: `rotate(${a}deg) scaleY(1)`, opacity: .8 }, { transform: `rotate(${a}deg) scaleY(1) translateY(28%)`, opacity: 0 }], 300, { easing: 'ease-in' }); });
        mov(so, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-70%)', opacity: 0 }], 380, { easing: 'ease-in' });
        mettiPosa({ occhi: 'o-decisi', bocca: 'b-sorriso' });
      });
      // si scrolla come un cane: la figura trema e le gocce volano via tutto intorno
      dopo(2620, () => {
        figAnim = mov($('#cu-figura'), [{ transform: 'none' }, { transform: 'translateX(-3%) rotate(-3deg)' }, { transform: 'translateX(3%) rotate(3deg)' }, { transform: 'translateX(-2%) rotate(-2deg)' }, { transform: 'translateX(2%) rotate(2deg)' }, { transform: 'none' }], 520, { fill: 'none', easing: 'linear' });
        for (let k = 0; k < 18; k++) {
          const a = k / 18 * Math.PI * 2, d = eff('stilla', 50 + Math.cos(a) * 15, 40 + Math.sin(a) * 20, aCaso(.75, 1.15)), r = aCaso(16, 30) * U;
          mov(d, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 7 * U}px)`, opacity: 0 }], aCaso(420, 640));
        }
      });
      dopo(3180, () => { mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-sorriso' }); scintille(6, [24, 76], [14, 70], 500); });
      return 3750;
    },
    // la camomilla: la tazza fuma, si sorseggia due volte e gli occhi si fanno pesanti
    tisana() {
      const t0 = ogg('tisana', 50, 85, 22);
      entra(t0, 'translateY(40%) scale(.6)');
      mettiPosa({ occhi: 'o-assonnati', bocca: 'b-sorriso' });
      for (let i = 0; i < 8; i++) dopo(120 + i * 300, () => filo(44 + (i % 3) * 4, 74));
      [720, 1520].forEach(t => {
        dopo(t, () => { mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-piccola' }); mov(t0, [{ transform: 'none' }, { transform: `translateY(${-12 * U}px) rotate(-20deg)`, offset: .35 }, { transform: `translateY(${-12 * U}px) rotate(-20deg)`, offset: .7 }, { transform: 'none' }], 640); });
        dopo(t + 660, () => mettiPosa({ occhi: 'o-assonnati', bocca: 'b-sorriso' }));
      });
      dopo(2350, () => { esci(t0); scintille(3, [30, 70], [26, 46], 400); });
      return 2850;
    },
    // la pallina antistress: sopra la testa la nuvola nera; a ogni strizzata la faccia si distende, e alla terza la nuvola vola via
    pallina() {
      const nube = eff('nube', 50, 9, 1.4);
      entra(nube, 'scale(.4)');
      mettiPosa({ occhi: 'o-decisi', bocca: 'b-neutra' });
      const p = ogg('pallina', 69, 86, 20);
      entra(p, 'translateY(50%)');
      [380, 830, 1280, 1730].forEach((t, i) => dopo(t, () => {
        mov(p, [{ transform: 'none' }, { transform: 'scale(1.3,.66) translateY(14%)', offset: .4 }, { transform: 'scale(.92,1.08)', offset: .75 }, { transform: 'none' }], 380);
        [[-1, 0], [1, 0], [0, -1]].forEach(([sx, sy]) => { const l = eff('tratto', 69 + sx * 13, 86 + sy * 12, 1); if (!sx) l.style.transform = 'rotate(90deg)'; mov(l, [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 0, transform: `translate(${sx * 4 * U}px,${sy * 4 * U}px)${sx ? '' : ' rotate(90deg)'}` }], 360); });
        if (i === 2) { mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-sorriso' }); mov(nube, [{ transform: 'none', opacity: 1 }, { transform: `translateY(${-22 * U}px) scale(.4)`, opacity: 0 }], 650, { easing: 'ease-in' }); }
      }));
      dopo(2200, () => { esci(p); scintille(4, [30, 70], [6, 30], 400); });
      return 2650;
    },
    // le cuffie: in testa per qualche secondo, le note escono dai padiglioni e l'avatar dondola a tempo e canticchia
    cuffie() {
      mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-sorriso', testa: 'h-cuffie' });
      figAnim = mov($('#cu-figura'), [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-3deg) translateY(1.5%)' }, { transform: 'rotate(0deg)' }, { transform: 'rotate(3deg) translateY(1.5%)' }, { transform: 'rotate(0deg)' }], 900, { iterations: 4, fill: 'none', easing: 'ease-in-out' });
      for (let i = 0; i < 10; i++) dopo(150 + i * 330, () => nota(i % 2 ? 80 : 20, 48, i));
      for (let i = 0; i < 7; i++) dopo(450 + i * 450, () => mettiPosa({ occhi: 'o-sorridenti', bocca: i % 2 ? 'b-sorriso' : 'b-aperto', testa: 'h-cuffie' }));
      return 3700;
    },
    // il fumetto: si apre davanti, si legge concentrati, si gira pagina e si ride (due volte)
    fumetto() {
      mettiPosa({ occhi: 'o-decisi', bocca: 'b-piccola' });
      const f = ogg('fumetto', 50, 85, 26);
      mov(f, [{ transform: 'translateY(30%) scaleX(.2)', opacity: 0 }, { transform: 'none', opacity: 1 }], 320);
      [820, 1560].forEach(t => dopo(t, () => mov(f, [{ transform: 'none' }, { transform: 'scaleX(.08)', offset: .5 }, { transform: 'none' }], 300)));
      const risata = (x, y, rot) => { const h = eff('ha', x, y, 1.2); mov(h, [{ transform: `scale(0) rotate(${rot}deg)`, opacity: 0 }, { transform: `scale(1.1) rotate(${rot}deg)`, opacity: 1, offset: .3 }, { transform: `translateY(${-8 * U}px) rotate(${rot}deg)`, opacity: 0 }], 800); };
      dopo(1150, () => { mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-aperto' }); ride(); risata(22, 32, -12); });
      dopo(1520, () => mettiPosa({ occhi: 'o-decisi', bocca: 'b-piccola' }));
      dopo(1900, () => { mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-aperto' }); ride(); risata(78, 28, 12); });
      dopo(2450, () => { esci(f); mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-sorriso' }); });
      return 2900;
    },
    // la videochiamata a casa: il telefono accanto, le onde della voce, si parla e arrivano i cuori
    videochiamata() {
      const t = ogg('videochiamata', 75, 74, 22);
      mov(t, [{ transform: 'translateY(50%) rotate(0)', opacity: 0 }, { transform: 'rotate(-10deg)', opacity: 1 }], 320, { easing: 'cubic-bezier(.3,1.3,.5,1)' });
      for (let i = 0; i < 4; i++) dopo(380 + i * 430, () => { const o = eff('onda', 88, 64, 1.2); mov(o, [{ transform: 'translateX(0) scale(.6)', opacity: 0 }, { transform: `translateX(${3 * U}px) scale(1)`, opacity: 1, offset: .3 }, { transform: `translateX(${9 * U}px) scale(1.3)`, opacity: 0 }], 700); });
      for (let i = 0; i < 12; i++) dopo(350 + i * 175, () => mettiPosa({ occhi: 'o-sorridenti', bocca: i % 2 ? 'b-sorriso' : 'b-aperto' }));
      [1000, 1500, 2000].forEach((tt, i) => dopo(tt, () => { const c = ogg('cuore', 72 - i * 6, 60, 11); mov(c, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .25 }, { transform: `translate(${-8 * U}px,${-26 * U}px) scale(1.1)`, opacity: 0 }], 1100); }));
      dopo(2550, () => { esci(t); mettiPosa({ occhi: 'o-sorridenti', bocca: 'b-sorriso' }); });
      return 3000;
    }
  };
  // ferma tutto (un oggetto nuovo interrompe quello prima)
  function fermaAnim() {
    timerAnim.forEach(clearTimeout); timerAnim = [];
    if (figAnim) { try { figAnim.cancel(); } catch (e) {} figAnim = null; }
    const l = $('#cu-anim'); if (l) l.innerHTML = '';
    if (posa) { posa = null; dipingi(); }
  }
  // fa partire l'animazione dell'oggetto; poi chiama fine. Restituisce false se non parte (riduci movimento, niente livello)
  function anima(o, fine) {
    fermaAnim();
    const l = $('#cu-anim'), f = ANIM[o.cat === 'cibo' ? 'mangia' : o.id];
    if (!l || !f || ridotto() || typeof l.animate !== 'function') return false;
    U = (l.clientWidth || 200) / 100;
    const dura = f(o);
    dopo(dura, () => { fermaAnim(); if (fine) fine(); });
    return true;
  }

  /* ---------- si parte quando ci sono anche avatar e profilo (arrivano dopo questo file) ---------- */
  function avvia() {
    radice = document.getElementById('cura');
    if (!radice || radice.__cura || !P() || !AV()) return;
    radice.__cura = true;
    s = leggi();
    const primo = !s;
    if (!s) s = nuovo();
    // la stanza dell'indirizzo (profilo.html?stanza=...), se c'e': vale anche tornando indietro con il browser
    let qui = null; try { qui = new URLSearchParams(location.search).get('stanza'); } catch (e) {}
    if (qui && STANZA[qui] && qui !== s.stanza && !s.morto) { const prima = STANZA[s.stanza] && STANZA[s.stanza].cat; if (prima) visti(s, prima); s.stanza = qui; if (!primo) scrivi(s); }
    stanza = s.stanza;
    conta();
    scheletro(); collega(); tutto();
    dici(s.morto ? null : primo ? 'Ciao! Ho un po\' di fame: mi dai qualcosa da mangiare?' : fraseStanza());
    // per le prove automatiche
    radice.__prova = {
      stato: () => s, scrivi: () => scrivi(s), giro, tutto, usa: id => usaOggetto(id, null), cambia,
      // la prima cura senza gesti (per le prove che misurano solo il tempo)
      parti: () => { if (!s.inizio) { s.inizio = orologio(); s.t = s.inizio; scrivi(s); tutto(); } },
      caso: f => { caso = f; }, orologio: f => { orologio = f; },
      // fa passare ms di tempo senza cure: si spostano indietro tutti gli orari salvati (anche quelli che legge profilo.js)
      avanti: ms => { s.t -= ms; if (s.zeroDa) s.zeroDa -= ms; s.coccole.ora = 0; giro(); },
      dati: { OGGETTI, STANZE, CATEGORIE, MISURE, UMORE, PIXEL, OGNI_EXP, TETTO, KIT, FASCE }
    };
  }
  // dal profilo: «Azzera il profilo» cancella anche questo
  window.CortexCura = {
    azzera() {
      try { localStorage.removeItem(CHIAVE); } catch (e) {}
      if (!radice || !radice.__cura) return;
      fermaAnim();
      s = nuovo(); stanza = 'mensa'; scrivi(s); tutto(); dici('Si ricomincia da capo: ecco qualche oggetto per cominciare.');
    }
  };
  // tornando a questa pagina con le frecce del browser, puo' riapparire com'era (senza ricaricarla): si rilegge tutto da capo,
  // con la stanza dell'indirizzo, perche' intanto in un'altra pagina le cose possono essere cambiate
  window.addEventListener('pageshow', ev => {
    if (!ev.persisted || !radice || !radice.__cura) return;
    const r = leggi(); if (!r) return;
    s = r; fermaAnim();
    let qui = null; try { qui = new URLSearchParams(location.search).get('stanza'); } catch (e) {}
    if (qui && STANZA[qui] && qui !== s.stanza && !s.morto) { s.stanza = qui; scrivi(s); }
    stanza = s.stanza; conta(); tutto(); dici(s.morto ? null : fraseStanza());
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia);
  else avvia();
  window.addEventListener('load', avvia);
})();
