/* Cortex · pixel.js
   Cio' che i giochi in pixel art hanno in comune (Orale, Viaggio nel corpo): i caratteri disegnati a mano, le sagome scritte come
   mappe di caratteri, luci e ombre a retino, la tela che si ingrandisce senza sfumare, i suoni sintetizzati.
   Tre caratteri: F57 (maiuscole 5x7, per titoli e tasti), F35 (maiuscole 3x5, per le etichette) e FT (il testo: minuscole alte 5,
   maiuscole e cifre alte 7, accenti una riga sopra, lettere greche, apici e pedici), che e' a larghezza variabile. */
(function () {
  'use strict';
  if (window.CortexPixel) return;

  /* ---------- i caratteri: ogni segno e' una fila di righe separate da spazi, # = pixel acceso ---------- */
  const MAIUSCOLE = {
    A: '.###. #...# #...# ##### #...# #...# #...#', B: '####. #...# #...# ####. #...# #...# ####.', C: '.###. #...# #.... #.... #.... #...# .###.',
    D: '####. #...# #...# #...# #...# #...# ####.', E: '##### #.... #.... ####. #.... #.... #####', F: '##### #.... #.... ####. #.... #.... #....',
    G: '.###. #...# #.... #.### #...# #...# .###.', H: '#...# #...# #...# ##### #...# #...# #...#', I: '### .#. .#. .#. .#. .#. ###',
    J: '..### ...#. ...#. ...#. ...#. #..#. .##..', K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#', L: '#.... #.... #.... #.... #.... #.... #####',
    M: '#...# ##.## #.#.# #.#.# #...# #...# #...#', N: '#...# ##..# #.#.# #.#.# #..## #...# #...#', O: '.###. #...# #...# #...# #...# #...# .###.',
    P: '####. #...# #...# ####. #.... #.... #....', Q: '.###. #...# #...# #...# #.#.# #..#. .##.#', R: '####. #...# #...# ####. #.#.. #..#. #...#',
    S: '.#### #.... #.... .###. ....# ....# ####.', T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..', U: '#...# #...# #...# #...# #...# #...# .###.',
    V: '#...# #...# #...# .#.#. .#.#. ..#.. ..#..', W: '#...# #...# #...# #.#.# #.#.# ##.## #...#', X: '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
    Y: '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..', Z: '##### ....# ...#. ..#.. .#... #.... #####'
  };
  const CIFRE5 = {
    0: '.###. #...# #..## #.#.# ##..# #...# .###.', 1: '..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.', 2: '.###. #...# ....# ...#. ..#.. .#... #####',
    3: '.###. #...# ....# ..##. ....# #...# .###.', 4: '...#. ..##. .#.#. #..#. ##### ...#. ...#.', 5: '##### #.... ####. ....# ....# #...# .###.',
    6: '.###. #.... #.... ####. #...# #...# .###.', 7: '##### ....# ...#. ..#.. ..#.. ..#.. ..#..', 8: '.###. #...# #...# .###. #...# #...# .###.',
    9: '.###. #...# #...# .#### ....# ....# .###.'
  };
  const SEGNI5 = {
    '.': '. . . . . . #', ',': '.. .. .. .. .. .# #.', ':': '. . # . . # .', '!': '# # # # # . #', '?': '.###. #...# ....# ...#. ..#.. ..... ..#..',
    "'": '# #', '-': '... ... ... ### ... ... ...', '+': '... ... .#. ### .#. ... ...', '/': '..# ..# .#. .#. .#. #.. #..', '%': '##..# ##.#. ...#. ..#.. .#... .#.## #..##',
    '(': '.# #. #. #. #. #. .#', ')': '#. .# .# .# .# .# #.', '=': '... ... ### ... ### ... ...', '«': '..... ..... .#.#. #.#.. .#.#. ..... .....', '»': '..... ..... .#.#. ..#.# .#.#. ..... .....'
  };
  // le maiuscole accentate: la lettera resta intera e l'accento sale due righe sopra (9 righe invece di 7)
  const ACCENTATE5 = {};
  [['À', 'A', 0], ['È', 'E', 0], ['É', 'E', 1], ['Ì', 'I', 0], ['Ò', 'O', 0], ['Ù', 'U', 0]].forEach(([c, b, acuto]) => {
    const r = MAIUSCOLE[b].split(' '), w = r[0].length;
    const segno = w === 3 ? (acuto ? ['..#', '.#.'] : ['#..', '.#.']) : (acuto ? ['...#.', '..#..'] : ['.#...', '..#..']);
    ACCENTATE5[c] = segno.concat(r).join(' ');
  });
  const F35D = {
    A: '.#. #.# ### #.# #.#', B: '##. #.# ##. #.# ##.', C: '.## #.. #.. #.. .##', D: '##. #.# #.# #.# ##.', E: '### #.. ##. #.. ###', F: '### #.. ##. #.. #..',
    G: '.## #.. #.# #.# .##', H: '#.# #.# ### #.# #.#', I: '### .#. .#. .#. ###', J: '..# ..# ..# #.# .#.', K: '#.# #.# ##. #.# #.#', L: '#.. #.. #.. #.. ###',
    M: '#.# ### ### #.# #.#', N: '##. #.# #.# #.# #.#', O: '.#. #.# #.# #.# .#.', P: '##. #.# ##. #.. #..', Q: '.#. #.# #.# ### .##', R: '##. #.# ##. #.# #.#',
    S: '.## #.. .#. ..# ##.', T: '### .#. .#. .#. .#.', U: '#.# #.# #.# #.# ###', V: '#.# #.# #.# .#. .#.', W: '#.# #.# ### ### #.#', X: '#.# #.# .#. #.# #.#',
    Y: '#.# #.# .#. .#. .#.', Z: '### ..# .#. #.. ###',
    0: '### #.# #.# #.# ###', 1: '.#. ##. .#. .#. ###', 2: '##. ..# .#. #.. ###', 3: '##. ..# .#. ..# ##.', 4: '#.# #.# ### ..# ..#', 5: '### #.. ##. ..# ##.',
    6: '.## #.. ### #.# ###', 7: '### ..# .#. .#. .#.', 8: '### #.# ### #.# ###', 9: '### #.# ### ..# ##.',
    '/': '..# ..# .#. #.. #..', '.': '. . . . #', ',': '. . . # #', '!': '# # # . #', '?': '##. ..# .#. ... .#.', ':': '. # . # .', '-': '... ... ### ... ...', '+': '... .#. ### .#. ...',
    "'": '# # . . .', '%': '#.# ..# .#. #.. #.#', '×': '... #.# .#. #.# ...', 'À': '.#. ### #.# ### #.#', 'È': '### #.. ### #.. ###', 'É': '### #.. ### #.. ###', 'Ì': '### .#. .#. .#. ###',
    'Ò': '### #.# #.# #.# ###', 'Ù': '#.# #.# #.# #.# ###'
  };
  const MINUSCOLE = {
    a: '.... .... .##. ...# .### #..# .###', b: '#... #... ###. #..# #..# #..# ###.', c: '.... .... .### #... #... #... .###',
    d: '...# ...# .### #..# #..# #..# .###', e: '.... .... .##. #..# #### #... .###', f: '.## #.. ### #.. #.. #.. #..',
    g: '.... .... .### #..# #..# #..# .### ...# .##.', h: '#... #... ###. #..# #..# #..# #..#', i: '# . # # # # #',
    j: '.# .. .# .# .# .# .# .# #.', k: '#... #... #..# #.#. ##.. #.#. #..#', l: '# # # # # # #',
    m: '..... ..... ##.#. #.#.# #.#.# #.#.# #.#.#', n: '.... .... ###. #..# #..# #..# #..#', o: '.... .... .##. #..# #..# #..# .##.',
    p: '.... .... ###. #..# #..# #..# ###. #... #...', q: '.... .... .### #..# #..# #..# .### ...# ...#', r: '... ... #.# ##. #.. #.. #..',
    s: '.... .... .### #... .##. ...# ###.', t: '... .#. ### .#. .#. .#. ..#', u: '.... .... #..# #..# #..# #..# .###',
    v: '..... ..... #...# #...# .#.#. .#.#. ..#..', w: '..... ..... #...# #...# #.#.# #.#.# .#.#.', x: '..... ..... #...# .#.#. ..#.. .#.#. #...#',
    y: '.... .... #..# #..# #..# #..# .### ...# .##.', z: '.... .... #### ...# .##. #... ####'
  };
  const CIFRE4 = {
    0: '.##. #..# #..# #..# #..# #..# .##.', 1: '.#. ##. .#. .#. .#. .#. ###', 2: '.##. #..# ...# ..#. .#.. #... ####', 3: '###. ...# ...# .##. ...# ...# ###.',
    4: '..#. .##. #.#. #.#. #### ..#. ..#.', 5: '#### #... ###. ...# ...# #..# .##.', 6: '.##. #... #... ###. #..# #..# .##.', 7: '#### ...# ..#. ..#. .#.. .#.. .#..',
    8: '.##. #..# #..# .##. #..# #..# .##.', 9: '.##. #..# #..# .### ...# ...# .##.'
  };
  const SEGNI = {
    '.': '. . . . . . #', ',': '.. .. .. .. .. .. .# #.', ';': '.. .. .. .# .. .. .# #.', ':': '. . . # . . #', '!': '# # # # # . #', '?': '.##. #..# ...# ..#. .#.. .... .#..',
    "'": '# #', '"': '#.# #.#', '-': '... ... ... ... ### ... ...', '–': '.... .... .... .... #### .... ....', '—': '..... ..... ..... ..... ##### ..... .....',
    '−': '... ... ... ... ### ... ...', '+': '... ... ... .#. ### .#. ...', '=': '... ... ... ### ... ### ...', '/': '..# ..# .#. .#. .#. #.. #..',
    '(': '.# #. #. #. #. #. #. .#', ')': '#. .# .# .# .# .# .# #.', '[': '## #. #. #. #. #. #. ##', ']': '## .# .# .# .# .# .# ##',
    '«': '.... .... .... .#.# #.#. .#.# ....', '»': '.... .... .... #.#. .#.# #.#. ....', '%': '##..# ##.#. ...#. ..#.. .#... .#.## #..##',
    '<': '... ... ..# .#. #.. .#. ..#', '>': '... ... #.. .#. ..# .#. #..', '≥': '..... #.... .##.. ...## .##.. #.... #####', '≤': '..... ....# ..##. ##... ..##. ....# #####',
    '≈': '..... ..... .#..# #.##. ..... .#..# #.##.', '~': '..... ..... ..... .#..# #.##. ..... .....', '*': '... #.# .#. #.# ... ... ...', '×': '... ... ... #.# .#. #.# ...',
    '·': '. . . . # . .', '•': '.. .. .. ## ## .. ..', '°': '.#. #.# .#.', '^': '.#. #.#', '_': '.... .... .... .... .... .... .... ####', '|': '# # # # # # # #',
    '→': '..... ..... ..#.. ...#. ##### ...#. ..#..', '←': '..... ..... ..#.. .#... ##### .#... ..#..', '↑': '... ... .#. ### .#. .#. .#.', '↓': '... ... .#. .#. .#. ### .#.',
    '⇌': '..... ..... ...#. ##### ..... ##### .#...', '±': '... ... .#. ### .#. ... ###', '√': '..### ..#.. ..#.. ..#.. #.#.. .##.. ..#..', 'ª': '.## #.# .## ... ###', 'º': '.#. #.# .#. ... ###',
    'α': '..... ..... .##.# #..#. #..#. #..#. .##.#', 'β': '.##. #..# #..# ###. #..# #..# ###. #... #...', 'γ': '..... ..... #...# .#.#. .#.#. ..#.. ..#.. ..#.. ..#..',
    'δ': '.### #... .##. #..# #..# #..# .##.', 'Δ': '..#.. ..#.. .#.#. .#.#. #...# #...# #####', 'ε': '... ... .## #.. .#. #.. .##', 'η': '.... .... ###. #..# #..# #..# #..# ...# ...#',
    'θ': '.##. #..# #..# #### #..# #..# .##.', 'κ': '.... .... #..# #.#. ##.. #.#. #..#', 'λ': '##... ..#.. ..#.. .#.#. .#.#. #...# #...#', 'μ': '.... .... #..# #..# #..# #..# #### #... #...',
    'ν': '.... .... #..# #..# #.#. ##.. #...', 'π': '..... ..... ##### .#.#. .#.#. .#.#. .#.#.', 'ρ': '.... .... .##. #..# #..# #..# ###. #... #...', 'σ': '..... ..... .#### #..#. #..#. #..#. .##..',
    'τ': '.... .... #### .#.. .#.. .#.. ..##', 'φ': '..#.. ..#.. .###. #.#.# #.#.# .###. ..#.. ..#..', 'Φ': '..#.. .###. #.#.# #.#.# #.#.# .###. ..#..', 'ω': '..... ..... .#.#. #...# #.#.# #.#.# .#.#.',
    'Ω': '.###. #...# #...# #...# .#.#. .#.#. ##.##', 'Σ': '##### #.... .#... ..#.. .#... #.... #####', 'ç': '.... .... .### #... #... #... .### ..#. .#..'
  };
  const r2 = s => s.split(' ');
  function fonte(tabelle, opz) {
    const f = { alto: opz.alto, spazio: opz.spazio, sopra: opz.sopra || 0, g: {} };
    tabelle.forEach(t => Object.keys(t).forEach(ch => { f.g[ch] = glifo(r2(t[ch]), 0); }));
    return f;
  }
  // un segno pronto da disegnare: larghezza e tratti orizzontali [x, y, lunghezza]
  function glifo(righe, dy) {
    const w = righe.reduce((m, r) => Math.max(m, r.length), 0), t = [];
    righe.forEach((r, j) => { let i = 0; while (i < r.length) { if (r[i] !== '#') { i++; continue; } let k = i; while (k < r.length && r[k] === '#') k++; t.push([i, j + dy, k - i]); i = k; } });
    return { w, t };
  }
  const F57 = fonte([MAIUSCOLE, CIFRE5, SEGNI5], { alto: 7, spazio: 3 });
  Object.keys(ACCENTATE5).forEach(ch => { F57.g[ch] = glifo(r2(ACCENTATE5[ch]), -2); });
  const F35 = fonte([F35D], { alto: 5, spazio: 3 });
  [['À', 'A', 0], ['È', 'E', 0], ['É', 'E', 1], ['Ì', 'I', 0], ['Ò', 'O', 0], ['Ù', 'U', 0]].forEach(([c, b, acuto]) => { F35.g[c] = glifo((acuto ? ['..#', '.#.'] : ['#..', '.#.']).concat(r2(F35D[b])), -2); });
  const FT = fonte([MINUSCOLE, MAIUSCOLE, CIFRE4, SEGNI], { alto: 9, spazio: 2 });
  // le accentate del testo: il segno sta una riga sopra la lettera, staccato di una riga
  const sopra = (segno, base) => glifo(segno.concat(['.'.repeat(segno[0].length)]).concat(r2(MINUSCOLE[base]).slice(2)), -1);
  const GRAVE = ['.#..', '..#.'], ACUTO = ['..#.', '.#..'], DIERESI = ['....', '#..#'], TETTO = ['.##.', '#..#'];
  [['à', 'a', GRAVE], ['è', 'e', GRAVE], ['é', 'e', ACUTO], ['ò', 'o', GRAVE], ['ù', 'u', GRAVE], ['á', 'a', ACUTO], ['ó', 'o', ACUTO], ['ú', 'u', ACUTO],
   ['ä', 'a', DIERESI], ['ö', 'o', DIERESI], ['ü', 'u', DIERESI], ['â', 'a', TETTO], ['ê', 'e', TETTO], ['ô', 'o', TETTO]].forEach(([c, b, s]) => { FT.g[c] = sopra(s, b); });
  FT.g['ì'] = glifo(['#.', '.#', '..', '.#', '.#', '.#', '.#', '.#'], -1); FT.g['í'] = glifo(['.#', '#.', '..', '#.', '#.', '#.', '#.', '#.'], -1);
  Object.keys(ACCENTATE5).forEach(ch => { FT.g[ch] = glifo(r2(ACCENTATE5[ch]), -2); });
  FT.g['µ'] = FT.g['μ']; FT.g['′'] = FT.g["'"]; FT.g['″'] = FT.g['"']; FT.g['’'] = FT.g["'"]; FT.g['‘'] = FT.g["'"]; FT.g['“'] = FT.g['"']; FT.g['”'] = FT.g['"'];
  // apici e pedici: le cifre piccole, in alto o in basso
  const APICI = '⁰¹²³⁴⁵⁶⁷⁸⁹', PEDICI = '₀₁₂₃₄₅₆₇₈₉';
  for (let i = 0; i < 10; i++) { FT.g[APICI[i]] = glifo(r2(F35D[i]), -1); FT.g[PEDICI[i]] = glifo(r2(F35D[i]), 4); }
  FT.g['⁺'] = glifo(['.#.', '###', '.#.'], 0); FT.g['⁻'] = glifo(['###'], 1); FT.g['₊'] = glifo(['.#.', '###', '.#.'], 5); FT.g['₋'] = glifo(['###'], 6);
  const SCAMBI = { ' ': ' ', '\n': ' ', '\t': ' ', '‐': '-', '½': '1/2', '¼': '1/4', '¾': '3/4', '…': '...', 'ℓ': 'l', '‑': '-' };
  // il testo come lo sa scrivere FT (cambia i pochi segni che hanno un gemello) e se lo sa scrivere tutto
  const pulisci = s => String(s == null ? '' : s).replace(/[ \n\t‐‑½¼¾…ℓ]/g, c => SCAMBI[c]).replace(/ {2,}/g, ' ').trim();
  function leggibile(s, f) { f = f || FT; for (const ch of s) if (ch !== ' ' && !f.g[ch]) return false; return true; }

  /* ---------- scrivere ---------- */
  function largo(testo, f, k) {
    k = k || 1; let w = 0, n = 0;
    for (const ch of testo) { if (ch === ' ') { w += f.spazio * k; n = 0; continue; } const g = f.g[ch] || f.g['?']; w += (g.w + 1) * k; n = 1; }
    return Math.max(0, w - (n ? k : 0));
  }
  // scrive a partire da (x, y) = l'angolo in alto a sinistra della riga; quanti = solo i primi segni (per il testo che compare un po' alla volta). Rende la x dopo l'ultimo segno
  function scrivi(ctx, x, y, testo, colore, f, k, quanti) {
    k = k || 1; ctx.fillStyle = colore; let n = 0;
    for (const ch of testo) {
      if (quanti != null && n >= quanti) break; n++;
      if (ch === ' ') { x += f.spazio * k; continue; }
      const g = f.g[ch] || f.g['?'];
      for (let i = 0; i < g.t.length; i++) { const t = g.t[i]; ctx.fillRect(x + t[0] * k, y + t[1] * k, t[2] * k, k); }
      x += (g.w + 1) * k;
    }
    return x;
  }
  // va a capo fra le parole: una lista di righe larghe al massimo `quanto` pixel (una parola troppo lunga viene spezzata)
  function aCapo(testo, quanto, f) {
    f = f || FT; const righe = []; let riga = '';
    const metti = parola => {
      const prova = riga ? riga + ' ' + parola : parola;
      if (largo(prova, f) <= quanto) { riga = prova; return; }
      if (riga) { righe.push(riga); riga = ''; }
      if (largo(parola, f) <= quanto) { riga = parola; return; }
      let pezzo = '';
      for (const ch of parola) { if (largo(pezzo + ch, f) > quanto) { righe.push(pezzo); pezzo = ''; } pezzo += ch; }
      riga = pezzo;
    };
    String(testo).split(' ').filter(Boolean).forEach(metti);
    if (riga) righe.push(riga);
    return righe;
  }

  /* ---------- sagome e colori ---------- */
  const rgb = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  function nuova(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return c; }
  // una sagoma da una mappa di caratteri: pal dice il colore di ogni lettera, il resto e' trasparente
  function figura(righe, pal) {
    const w = righe.reduce((m, r) => Math.max(m, r.length), 0), c = nuova(w, righe.length), x = c.getContext('2d');
    righe.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const col = pal[r[i]]; if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); } } });
    return c;
  }
  // un pixel di contorno intorno alla sagoma (la tela cresce di uno per lato)
  function contorna(s, colore) {
    const w = s.width, h = s.height, c = nuova(w + 2, h + 2), x = c.getContext('2d');
    const m = nuova(w, h), y = m.getContext('2d'); y.drawImage(s, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = colore; y.fillRect(0, 0, w, h);
    x.drawImage(m, 0, 1); x.drawImage(m, 2, 1); x.drawImage(m, 1, 0); x.drawImage(m, 1, 2); x.drawImage(s, 1, 1);
    return c;
  }
  function specchia(s) { const c = nuova(s.width, s.height), x = c.getContext('2d'); x.translate(s.width, 0); x.scale(-1, 1); x.drawImage(s, 0, 0); return c; }
  // la stessa sagoma tinta di un colore solo (per ombre e lampi)
  function tinta(s, colore) { const c = nuova(s.width, s.height), x = c.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = colore; x.fillRect(0, 0, s.width, s.height); return c; }
  // una scritta gia' pronta su una tela sua (con l'ombra, se serve)
  function scritta(testo, colore, f, k, ombra) {
    k = k || 1; const su = (f === FT ? 1 : 2) * k, c = nuova(largo(testo, f, k) + (ombra ? k : 0) + 1, f.alto * k + su + (ombra ? k : 0)), x = c.getContext('2d');
    if (ombra) scrivi(x, k, su + k, testo, ombra, f, k);
    scrivi(x, 0, su, testo, colore, f, k);
    c.su = su; return c;
  }

  /* ---------- luci e ombre a retino (su una tela: si leggono i pixel, si cambiano, si rimettono) ---------- */
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const gradino = (v, x, y, livelli) => Math.min(livelli, Math.floor(v * livelli + (BAYER[y & 3][x & 3] + .5) / 16));
  function ritocca(ctx, box, fa) {
    const x0 = Math.max(0, box[0]), y0 = Math.max(0, box[1]), x1 = Math.min(ctx.canvas.width - 1, box[2]), y1 = Math.min(ctx.canvas.height - 1, box[3]);
    if (x1 < x0 || y1 < y0) return;
    const im = ctx.getImageData(x0, y0, x1 - x0 + 1, y1 - y0 + 1), d = im.data, w = im.width;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = ((y - y0) * w + (x - x0)) * 4; if (d[i + 3]) fa(d, i, x, y); }
    ctx.putImageData(im, x0, y0);
  }
  // luce che si somma: f(x, y) da 0 a 1, col = [r, g, b]
  function luce(ctx, f, col, forza, box, livelli) {
    livelli = livelli || 4;
    ritocca(ctx, box, (d, i, x, y) => { const v = f(x, y); if (v <= 0) return; const q = gradino(v, x, y, livelli); if (!q) return; const a = forza * q / livelli; d[i] = Math.min(255, d[i] + col[0] * a); d[i + 1] = Math.min(255, d[i + 1] + col[1] * a); d[i + 2] = Math.min(255, d[i + 2] + col[2] * a); });
  }
  // ombra che scurisce
  function buio(ctx, f, forza, box, livelli) {
    livelli = livelli || 3;
    ritocca(ctx, box, (d, i, x, y) => { const v = f(x, y); if (v <= 0) return; const q = gradino(v, x, y, livelli); if (!q) return; const k = 1 - forza * q / livelli; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; });
  }
  // un alone gia' pronto, da disegnare con globalCompositeOperation = 'lighter'
  function alone(raggio, col, forza, esponente, livelli) {
    livelli = livelli || 4; const n = raggio * 2 + 1, c = nuova(n, n), x = c.getContext('2d'), im = x.createImageData(n, n), d = im.data;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const v = Math.pow(Math.max(0, 1 - Math.hypot(i - raggio, j - raggio) / raggio), esponente || 1), q = gradino(v, i, j, livelli), a = forza * q / livelli, p = (j * n + i) * 4;
      d[p] = col[0] * a; d[p + 1] = col[1] * a; d[p + 2] = col[2] * a; d[p + 3] = q ? 255 : 0;
    }
    x.putImageData(im, 0, 0); return c;
  }

  /* ---------- la tela del gioco: pixel veri, ingranditi quanto sta nello spazio che c'e' ----------
     Si disegna su una tela piccola (w x h); mostra() la copia, ingrandita di un numero intero di volte e senza sfumare, sulla tela che si vede.
     Se lo spazio non e' un multiplo esatto, la tela che si vede viene rimpicciolita un poco dal browser: i pixel restano tutti uguali. */
  function tela(dove, w, h, opz) {
    opz = opz || {};
    const c = document.createElement('canvas'), piccola = nuova(w, h), ctx = piccola.getContext('2d');
    c.className = 'px-tela'; c.width = w; c.height = h;
    c.style.cssText = 'display:block;margin:0 auto;touch-action:none;user-select:none;-webkit-user-select:none';
    dove.appendChild(c);
    let scala = 1, volte = 1;
    function misura() {
      const box = dove.closest('.cx-pieno'), dpr = window.devicePixelRatio || 1;
      const lw = Math.max(60, (opz.largo ? opz.largo() : dove.clientWidth) || w);
      let lh;
      if (box) { const b = box.getBoundingClientRect(), r = dove.getBoundingClientRect(); lh = Math.max(200, box.clientHeight - (r.top - b.top + box.scrollTop) - (opz.sotto == null ? 10 : opz.sotto)); }
      else lh = Math.max(260, window.innerHeight - (opz.margine == null ? 20 : opz.margine));
      let s = Math.max(1, Math.min(lw / w, lh / h, opz.massimo || 6)), v = s * dpr;
      if (v >= 1 && (v - Math.floor(v)) / v < .06) { v = Math.floor(v); s = v / dpr; }          // quasi un numero intero: si arrotonda, e i pixel restano netti
      volte = Math.max(1, Math.min(opz.volte || 8, Math.ceil(v - .001))); scala = s;
      if (c.width !== w * volte) { c.width = w * volte; c.height = h * volte; }
      c.style.width = Math.round(w * s * 100) / 100 + 'px'; c.style.height = Math.round(h * s * 100) / 100 + 'px';
      c.style.imageRendering = Math.abs(volte - s * dpr) < .02 ? 'pixelated' : 'auto';
      mostra();
      return s;
    }
    // opz.prima, se c'e', disegna direttamente sulla tela grande, prima della piccola (che le va sopra): chi la usa lascia trasparente,
    // sulla piccola, la parte che disegna li'. Serve per far scorrere un campo di frazioni di pixel e posare una figura fra un pixel e l'altro
    function mostra() { const x = c.getContext('2d'); x.imageSmoothingEnabled = false; if (opz.prima) opz.prima(x, volte); x.drawImage(piccola, 0, 0, w * volte, h * volte); }
    // dove cade un tocco, in pixel del gioco
    const punto = ev => { const r = c.getBoundingClientRect(); return { x: (ev.clientX - r.left) * w / (r.width || 1), y: (ev.clientY - r.top) * h / (r.height || 1) }; };
    // cambia la misura della tela piccola (per i giochi che a schermo intero si allargano): il contesto resta quello
    function taglia(w2, h2) { if (w2 === w && h2 === h) return misura(); w = w2; h = h2; piccola.width = w; piccola.height = h; ctx.imageSmoothingEnabled = false; c.width = w * volte; c.height = h * volte; return misura(); }
    misura();
    return { canvas: c, piccola, ctx, misura, mostra, punto, taglia, scala: () => scala, largo: () => w, alto: () => h };
  }

  /* ---------- i suoni: tutto sintetizzato, niente file; si possono spegnere (la scelta resta nel browser) ---------- */
  function suoni(chiave) {
    let ctx = null, muto = false;
    try { muto = localStorage.getItem(chiave) === 'no'; } catch (e) {}
    function ac() {
      if (muto) return null;
      if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ctx = new C(); } catch (e) { return null; } }
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      return ctx;
    }
    // una nota: da f a f2 (se c'e') in dur secondi; tipo 'square', 'triangle', 'sawtooth', 'sine'; dopo = fra quanti secondi
    function nota(f, dur, tipo, vol, f2, dopo) {
      const a = ac(); if (!a) return;
      try {
        const t = a.currentTime + (dopo || 0), o = a.createOscillator(), g = a.createGain();
        o.type = tipo || 'square'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
        o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .03);
      } catch (e) {}
    }
    let bianco = null;
    function fruscio(dur, vol, freq, dopo) {
      const a = ac(); if (!a) return;
      try {
        if (!bianco) { bianco = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = bianco.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
        const t = a.currentTime + (dopo || 0), s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain();
        s.buffer = bianco; b.type = 'bandpass'; b.frequency.value = freq || 900; b.Q.value = .8;
        g.gain.setValueAtTime(vol || .06, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
        s.connect(b); b.connect(g); g.connect(a.destination); s.start(t); s.stop(t + dur + .03);
      } catch (e) {}
    }
    return { nota, fruscio, muto: () => muto, cambia() { muto = !muto; try { localStorage.setItem(chiave, muto ? 'no' : 'si'); } catch (e) {} if (muto && ctx) { try { ctx.suspend(); } catch (e) {} } return muto; }, sveglia: ac };
  }

  window.CortexPixel = { F57, F35, FT, largo, scrivi, aCapo, pulisci, leggibile, rgb, nuova, figura, contorna, specchia, tinta, scritta, luce, buio, alone, BAYER, tela, suoni };
})();
