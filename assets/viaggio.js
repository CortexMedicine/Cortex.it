/* Cortex · viaggio.js
   «Viaggio nel corpo»: una piccola sonda risale il corpo un piano alla volta, come nei primi giochi a piattaforme verticali.
   Il viaggio ha dieci zone (intestino, stomaco, fegato, reni, polmoni, cuore, arterie, gola, midollo, cervello). Ogni zona ha cinque livelli
   e poi un sesto fatto solo del suo capo. Nei livelli: piani di cellule, scale di muco, molle, nastri, gocce, germi che abitano i piani,
   il capo che dalla cima lancia i suoi, e dal basso una marea che sale. In cima tre capsule lo mettono in fuga, e si esce dalla corda.
   La sonda corre con un po' d'inerzia, salta piu' o meno alto, ha un secondo salto in aria, uno scatto, e schiaccia i germi saltandoci sopra.
   Lungo la strada ci sono i bonus (scudo, calamita, turbo, antibiotico, gelo, stella, doppio) e, ogni tanto, un evento: febbre, singhiozzo...
   Finite le vite, una domanda presa dai corsi puo' salvare la partita, una volta per zona.
   Tutto e' disegnato in pixel art: in verticale su una tela di 130 x 282; a schermo intero su uno schermo largo la tela si allarga,
   i pixel diventano piu' grandi e ai lati ci sono i quadri (vite, punti, altimetro). Il file e' montato da piu' pezzi (viaggio-src/). */
(function () {
  'use strict';
  const G = window.CortexGiochi, P = window.CortexPixel; if (!G || !P) return;
  const CHIAVE = 'cortex-viaggio-v1', W = 130, H = 282, TOP = 13, PASSO = 40, SX = 8, DX = W - 9;      // W = quanto e' largo il campo (SX..DX = lo spazio fra le pareti); H e TOP valgono per la tela verticale
  const F57 = P.F57, F35 = P.F35, FT = P.FT, esc = G.esc;
  const NERO = '#070910', WH = '#F2F5FF', WL = '#C9D4F0', WS = '#8C9BC4', WK = '#2A3355', CY = '#5BE1FF', CY2 = '#2A9BC4', MUCO = '#4FA9BF', MUCO2 = '#9FE8F5', MUCO3 = '#DFFBFF';
  const ridotto = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const tocco = () => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } };
  const leggi = () => { const s = G.leggi(CHIAVE, {}); G.diOggi(s); s.record = +s.record || 0; s.zona = Math.max(0, Math.min(9, +s.zona || 0)); s.capi = +s.capi || 0; s.livelli = +s.livelli || 0; return s; };
  const cambia = f => { const s = leggi(); f(s, G.diOggi(s)); G.scrivi(CHIAVE, s); };
  const limita = (v, a, b) => Math.max(a, Math.min(b, v));
  const Suoni = P.suoni('cortex-viaggio-suono');
  const ret = (x, x0, y0, x1, y1, col) => { x.fillStyle = col; x.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1); };
  const pt = (x, i, j, col) => { x.fillStyle = col; x.fillRect(i, j, 1, 1); };
  const cornice = (x, x0, y0, x1, y1, col) => { x.fillStyle = col; x.fillRect(x0, y0, x1 - x0 + 1, 1); x.fillRect(x0, y1, x1 - x0 + 1, 1); x.fillRect(x0, y0, 1, y1 - y0 + 1); x.fillRect(x1, y0, 1, y1 - y0 + 1); };
  function linea(x, x0, y0, x1, y1, col) {
    x.fillStyle = col; x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (;;) { x.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  // un'ellisse piena a pixel (cx, cy = centro; a, b = semiassi): chiama fa(x, y, sulBordo)
  function ellisse(cx, cy, a, b, fa) {
    const mezza = j => Math.round(a * Math.sqrt(Math.max(0, 1 - Math.pow(j / (b + .5), 2))));
    for (let j = -b; j <= b; j++) { const m = mezza(j), fuori = Math.abs(j) === b ? -1 : mezza(Math.abs(j) + 1); for (let i = -m; i <= m; i++) fa(cx + i, cy + j, Math.abs(i) === m || Math.abs(i) > fuori); }
  }
  const mix = (a, b, t) => { const p = P.rgb(a), q = P.rgb(b); return '#' + [0, 1, 2].map(i => Math.round(p[i] + (q[i] - p[i]) * t).toString(16).padStart(2, '0')).join(''); };
  const alCentro = (x, x0, quanto, y, testo, col, f, k) => P.scrivi(x, x0 + Math.floor((quanto - P.largo(testo, f, k)) / 2), y, testo, col, f, k);
  /* ================= le zone =================
     Dieci zone, dal basso verso l'alto. Di ognuna: C = le otto tinte delle cellule (dal buio alla luce), N = i nuclei, M = la marea (dalla cresta
     al fondo), K = il capo e i suoi germi. lancia = che cosa tira il capo dalla cima ('rotola' lungo i piani, 'vola' ondeggiando), pelle = il suo disegno;
     residenti = i germi che abitano i piani; tratti = le sorprese della zona (quanto spesso, piano per piano):
       nastri (il piano trascina), liscio (si scivola), gocce (cadono dal piano di sopra), spine (cristalli da saltare), molle (lanciano al piano di sopra),
       elettrico (tratti che si accendono e si spengono), buchi (vuoti nei piani), ascensori (globuli che salgono e scendono), vento (il respiro spinge di lato).
     capo = il nome del capo: nei cinque livelli lancia dalla cima e poi scappa; nel sesto lo si affronta (32-capi.js). */
  const ZONE = [
    { id: 'intestino', nome: 'INTESTINO', capo: 'TENIA', grado: 'FACILE', marea: 'IL CHIMO', fondo: '#100A0A', motivo: 'pliche', lancia: 'rotola', pelle: 'batterio', residenti: ['ronda'], tratti: { nastri: .7, molle: .2 },
      C: ['#160B0A', '#26110F', '#401A16', '#662820', '#A8483A', '#F07A5A', '#FFAE8C', '#FFE0CC'], N: ['#1E1233', '#3A1E66', '#6A3CB8', '#A07AFF'],
      M: ['#F2E6A0', '#D8C060', '#B0943A', '#866C22', '#5E4A14', '#3E300C', '#261D07', '#140F03'], luceM: [190, 150, 50], K: ['#4A4420', '#A89A50', '#F0E6A0', '#FFFBE0'], luceK: [240, 230, 150],
      frase: 'L\'intestino tenue è lungo sei-sette metri: tra pliche, villi e microvilli la superficie che assorbe arriva a decine di metri quadrati.' },
    { id: 'stomaco', nome: 'STOMACO', capo: 'ELICO', grado: 'FACILE', marea: 'L\'ACIDO', fondo: '#0B0D14', motivo: 'pliche', lancia: 'rotola', pelle: 'batterio', residenti: ['ronda', 'pulce'], tratti: { gocce: .7, molle: .2 },
      C: ['#0C140B', '#132010', '#1C3312', '#2E4A14', '#4F7A1E', '#86C232', '#B8F24A', '#E6FF9A'], N: ['#131A33', '#1E2E66', '#3355B8', '#5B8CFF'],
      M: ['#E6FF9A', '#B8F24A', '#86C232', '#4F7A1E', '#2E4A14', '#1C3312', '#132010', '#0C140B'], luceM: [110, 190, 50], K: ['#5A1238', '#A8246A', '#FF4D9D', '#FF9CC8'], luceK: [255, 50, 140],
      frase: 'Nello stomaco il pH scende fino a 1-2: l\'acido cloridrico denatura le proteine e ferma molti germi.' },
    { id: 'fegato', nome: 'FEGATO', capo: 'AMEBA', grado: 'FACILE', marea: 'LA BILE', fondo: '#0E0C08', motivo: 'fibre', lancia: 'rotola', pelle: 'placca', residenti: ['pulce', 'ronda'], tratti: { liscio: .6, gocce: .3, molle: .2 },
      C: ['#141006', '#221A0A', '#3A2C0E', '#5E4614', '#96701C', '#D8A42A', '#FFD060', '#FFF0B0'], N: ['#2A0E0E', '#5A1A1A', '#B03A3A', '#FF7A6A'],
      M: ['#F6FF9A', '#D8F03A', '#A8C020', '#788A14', '#52600E', '#34400A', '#1E2606', '#101403'], luceM: [180, 200, 40], K: ['#0A2A4A', '#1464A8', '#40B0FF', '#C0E8FF'], luceK: [60, 160, 255],
      frase: 'Il fegato pesa circa un chilo e mezzo, produce ogni giorno più di mezzo litro di bile e sa rigenerarsi anche dopo aver perso gran parte del tessuto.' },
    { id: 'reni', nome: 'RENI', capo: 'CALCOLO', grado: 'FACILE', marea: 'L\'URINA', fondo: '#090A14', motivo: 'alveoli', lancia: 'rotola', pelle: 'sasso', residenti: ['ronda', 'sputa'], tratti: { spine: 1.1, molle: .3 },
      C: ['#080A18', '#0E1230', '#161E52', '#22307E', '#3450B8', '#5A80F0', '#96B4FF', '#D6E2FF'], N: ['#3A1408', '#6A2810', '#C85A20', '#FF9A50'],
      M: ['#FFFAC0', '#FFE860', '#E8C028', '#B08C10', '#785E08', '#4A3A06', '#2A2005', '#161104'], luceM: [230, 190, 50], K: ['#2E2A22', '#6E6654', '#B8AE94', '#F0EAD6'], luceK: [210, 200, 170],
      frase: 'I reni filtrano circa 180 litri di plasma al giorno, ma ne lasciano uscire come urina solo un litro e mezzo.' },
    { id: 'polmoni', nome: 'POLMONI', capo: 'POLVERONE', grado: 'MEDIO', marea: 'IL MUCO', fondo: '#090E14', motivo: 'alveoli', lancia: 'vola', pelle: 'polline', residenti: ['sputa', 'ronda'], tratti: { vento: 22, molle: .3 },
      C: ['#081417', '#0C2026', '#10333D', '#15505E', '#1F8296', '#32C2D8', '#7AEBF7', '#D2FBFF'], N: ['#3A1030', '#6A1A52', '#C83C8C', '#FF7AB8'],
      M: ['#F2FFFF', '#C4F2F7', '#8ED4DE', '#5BA4B4', '#3A7486', '#254E60', '#16303E', '#0C1C26'], luceM: [120, 190, 200], K: ['#4A2A08', '#A86A10', '#FFB547', '#FFE0A0'], luceK: [255, 170, 40],
      frase: 'I due polmoni hanno circa 500 milioni di alveoli: stesi, coprirebbero una settantina di metri quadrati.' },
    { id: 'cuore', nome: 'CUORE', capo: 'TROMBO', grado: 'MEDIO', marea: 'IL SANGUE', fondo: '#0E090E', motivo: 'fibre', lancia: 'rotola', pelle: 'placca', residenti: ['ronda', 'zecca'], tratti: { ascensori: .45, spine: .5 },
      C: ['#16080F', '#260C18', '#3F1226', '#641A3A', '#A8246A', '#F04090', '#FF8CC0', '#FFD2E6'], N: ['#131A33', '#1E2E66', '#3355B8', '#5B8CFF'],
      M: ['#FFB0B8', '#FF6B81', '#D83A56', '#A02040', '#701430', '#480C22', '#2A0816', '#16050C'], luceM: [220, 50, 70], K: ['#4A3A08', '#A8860F', '#F0CC50', '#FFF0B0'], luceK: [240, 200, 60],
      frase: 'Il cuore batte circa 100 000 volte al giorno e a riposo spinge 5 litri di sangue al minuto.' },
    { id: 'arterie', nome: 'ARTERIE', capo: 'PLASMODIO', grado: 'MEDIO', marea: 'IL PLASMA', fondo: '#100808', motivo: 'fibre', lancia: 'rotola', pelle: 'placca', residenti: ['pulce', 'virus'], tratti: { nastri: 1, ascensori: .3, molle: .2 },
      C: ['#160606', '#280A0A', '#441010', '#6E1818', '#B02828', '#F04A3A', '#FF8A70', '#FFD0C0'], N: ['#2A2408', '#5A4E10', '#B89A20', '#F0D860'],
      M: ['#FFFCE0', '#FFF0A0', '#E8D070', '#B09A48', '#786830', '#4A401E', '#2A2410', '#161208'], luceM: [230, 210, 120], K: ['#2A0A4A', '#6A1EA8', '#B050FF', '#E0B8FF'], luceK: [170, 80, 255],
      frase: 'Messi in fila, i vasi sanguigni di un adulto coprirebbero migliaia di chilometri: quasi tutti sono capillari.' },
    { id: 'gola', nome: 'GOLA', capo: 'VIRUS', grado: 'DIFFICILE', marea: 'IL CATARRO', fondo: '#0E0912', motivo: 'pliche', lancia: 'vola', pelle: 'polline', residenti: ['sputa', 'zecca', 'pulce'], tratti: { molle: .55, gocce: .6, vento: 16 },
      C: ['#120814', '#1E0E24', '#32163E', '#502064', '#82349E', '#B858D8', '#DC98F0', '#F6D8FF'], N: ['#0A2A1E', '#125236', '#22A068', '#60E8A8'],
      M: ['#F0FFD0', '#D0EE90', '#A0C060', '#789040', '#546828', '#384618', '#20280E', '#101406'], luceM: [170, 210, 100], K: ['#1A3A0A', '#3E8A14', '#86E03A', '#D8FFA0'], luceK: [130, 230, 60],
      frase: 'Uno starnuto può lanciare decine di migliaia di goccioline a parecchi metri di distanza: per questo ci si copre con il gomito.' },
    { id: 'midollo', nome: 'MIDOLLO', capo: 'SCARICA', grado: 'DIFFICILE', marea: 'IL LIQUOR', fondo: '#0A0C10', motivo: 'neuroni', lancia: 'rotola', pelle: 'scarica', residenti: ['ronda', 'pulce', 'sputa'], tratti: { buchi: 1, elettrico: .6 },
      C: ['#0C0E12', '#151A22', '#222A36', '#364252', '#566880', '#8AA0B8', '#C0D0E0', '#F0F6FF'], N: ['#3A2A08', '#6A4E10', '#D8A020', '#FFD860'],
      M: ['#F4FFFF', '#C8F4FF', '#8AD8F0', '#58A8C8', '#387896', '#245068', '#143040', '#0A1A24'], luceM: [120, 200, 230], K: ['#0A3A4A', '#1090B0', '#40E0FF', '#D0FAFF'], luceK: [60, 210, 255],
      frase: 'Il midollo spinale è lungo circa 45 centimetri e finisce all\'altezza delle prime vertebre lombari; le fibre più veloci conducono a oltre 100 metri al secondo.' },
    { id: 'cervello', nome: 'CERVELLO', capo: 'SUPERBATTERIO', grado: 'DIFFICILISSIMO', marea: 'IL LIQUOR', fondo: '#0A0914', motivo: 'neuroni', lancia: 'rotola', pelle: 'scarica', residenti: ['ronda', 'pulce', 'sputa', 'zecca', 'virus'], tratti: { buchi: 1, elettrico: .45, nastri: .3, gocce: .3, molle: .2 },
      C: ['#0E0A1A', '#18122E', '#261C4A', '#3A2A70', '#5E46B0', '#9A7CF0', '#C8B4FF', '#ECE4FF'], N: ['#3A2A08', '#6A4E10', '#D8A020', '#FFD860'],
      M: ['#FFF6D0', '#FFE38A', '#E8B840', '#B08418', '#785808', '#4A3606', '#2A1E05', '#161004'], luceM: [220, 170, 50], K: ['#4A1A04', '#B84A0A', '#FF8A1E', '#FFE08A'], luceK: [255, 140, 30],
      frase: 'Il cervello ha circa 86 miliardi di neuroni e a riposo consuma un quinto dell\'ossigeno di tutto il corpo.' }
  ];
  const LIVELLI_ZONA = 6;      // cinque livelli e il capo

  /* ---------- le sagome ---------- */
  const SONDA_R = ['......g.......', '......s.......', '....kkkkkk....', '...kwwwwwwk...', '..kwwwwwwwwk..', '.kwwwkkkkkwwk.', '.kwwkccccckwk.', '.kwlkccwwckwk.',
    '.kwlkcccwckwk.', 'skwlkcdddckwks', '.kwllkkkkklwk.', '..kllllllllk..', '..ksllllllsk..', '...kkssskkk...'];
  const PAL_SONDA = { g: '#B8F24A', s: WS, k: WK, w: WH, l: WL, c: CY, d: CY2, b: '#5B8CFF', C: '#FFFFFF' };
  const fiamme = [['...b.k..k.b...', '...c......c...'], ['...c.k..k.c...', '..............'], ['...b.k..k.b...', '...b......b...', '...c......c...']];
  const SONDA = fiamme.map(f => { const d = P.figura(SONDA_R.concat(f), PAL_SONDA); return { d, s: P.specchia(d) }; });      // fermo/passo A, passo B, salto: verso destra e verso sinistra
  const SONDA_OMBRA = P.tinta(SONDA[2].d, '#1E2E66'), SONDA_OMBRA_S = P.specchia(SONDA_OMBRA), SONDA_ORO = P.tinta(SONDA[0].d, '#FFE38A');
  const SCINTILLA = [P.figura(['..w..', '.wcw.', 'wcwcw', '.wcw.', '..w..'], { w: WH, c: CY }), P.figura(['.....', '..w..', '.wcw.', '..w..', '.....'], { w: WH, c: CY })];
  const CUORE = P.figura(['.##.##.', '#P#####', '#######', '.#####.', '..###..', '...#...'], { '#': '#FF4D9D', P: '#FF9CC8' }), CUORE_VUOTO = P.figura(['.##.##.', '#..#..#', '#.....#', '.#...#.', '..#.#..', '...#...'], { '#': '#3A2038' });
  const CAPSULA = P.figura(['.kkkkkkk.', 'kwwwkccck', 'kwWwkcCck', 'kwwwkccck', '.kkkkkkk.'], { k: WK, w: WL, W: '#FFFFFF', c: CY2, C: CY });
  const GLOBULO = P.figura(['..kkkkkkkkkkkkkkkk..', '.kRRRRRRRRRRRRRRRRk.', 'kRRrrrrrrrrrrrrrrRRk', 'kRRRrrrrrrrrrrrrRRRk', '.kRRRRRRRRRRRRRRRRk.', '..kkkkkkkkkkkkkkkk..'], { k: '#3A0A18', R: '#FF8A9A', r: '#C8405A' });
  const MOLLA = [['kkkkkkkkk', 'kWWWWWWWk', '.k.kkk.k.', '..kcckk..', '.kkcckkk.', 'kkkkkkkkk'], ['kkkkkkkkk', 'kWWWWWWWk', '.kkcckkk.', 'kkkkkkkkk']].map(r => P.figura(r, { k: WK, W: '#B8F24A', c: WL }));
  const SPINA = P.figura(['...w....', '..wcw.w.', '..wcwwcw', '.wccwwcw', '.wccwccw', 'wccccccw'], { w: '#F0F6FF', c: '#8AB8E8' });
  // i bonus: una bolla con dentro il segno. L'ordine e' quello di BONUS (30-gioco.js)
  const SEGNI_BONUS = {
    scudo: [['.#####.', '.#####.', '.#####.', '.#####.', '..###..', '...#...'], '#5BE1FF'], calamita: [['##...##', '##...##', '#o...o#', '#o...o#', '.#ooo#.', '..###..'], '#FF6B81'], turbo: [['...##..', '..##...', '.#####.', '...##..', '..##...', '.##....'], '#FFE38A'],
    bomba: [['.#####.', '#o#####', '#######', '###o###', '#######', '.#####.'], '#B8F24A'], gelo: [['#..#..#', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.'], '#C8F4FF'], cuore: [['.##.##.', '#o#####', '#######', '.#####.', '..###..', '...#...'], '#FF4D9D'],
    stella: [['...#...', '..###..', '#######', '.#####.', '.##.##.', '#.....#'], '#FFD23F'], doppio: [['#.#.##.', '.#....#', '#.#..#.', '....#..', '...####', '.......'], '#C8B4FF']
  };
  const BOLLE_BONUS = {}, ICONE_BONUS = {};
  Object.keys(SEGNI_BONUS).forEach(k => {
    const c = P.nuova(11, 11), x = c.getContext('2d'), col = SEGNI_BONUS[k][1];
    ellisse(5, 5, 5, 5, (i, j, bordo) => pt(x, i, j, bordo ? col : '#0B1020')); pt(x, 2, 2, WH);
    ICONE_BONUS[k] = P.figura(SEGNI_BONUS[k][0], { '#': col, o: WH }); x.drawImage(ICONE_BONUS[k], 2, 3); BOLLE_BONUS[k] = c;
  });
  // i germi di una zona, colorati con le tinte del suo capo: per ogni tipo due disegni (per farli muovere), verso sinistra (d) e specchiati (s)
  const SAGOME = {
    batterio: [['...kkkkkk....', '..kpPPpppk.f.', '.kpPppppppk.f', '.kpwkppwkpkf.', '.kpwkppwkpk.f', '.kppppppppkf.', '..kdppppdk.f.', '...kkkkkk....', '..k.k..k.k...'], ['...kkkkkk....', '..kpPPpppk..f', '.kpPppppppkf.', '.kpwkppwkpk.f', '.kpwkppwkpkf.', '.kppppppppk.f', '..kdppppdkf..', '...kkkkkk....', '...k.k..k.k..']],
    polline: [['....k....', '.k.kyk.k.', '..kyYyk..', '.kyYYYyk.', 'kyYkYkYyk', '.kyYYYyk.', '..kyYyk..', '.k.kyk.k.', '....k....'], ['.k..k..k.', '..kkykk..', '.kkyYykk.', '.kyYYYyk.', 'kyYkYkYyk', '.kyYYYyk.', '.kkyYykk.', '..kkykk..', '.k..k..k.']],
    placca: [['...kkkkk...', '.kkyyyyykk.', 'kyyYYyyYYyk', 'kyYwkyYwkyk', 'kyyyyyyyyyk', 'kyykkkkkyyk', '.kkyyyyykk.', '...kkkkk...'], ['...kkkkk...', '.kkyyyyykk.', 'kyYYyyYYyyk', 'kyYwkyYwkyk', 'kyyyyyyyyyk', 'kyyykkkyyyk', '.kkyyyyykk.', '...kkkkk...']],
    scarica: [['....P....', '...PyP...', 'P..PyP..P', '.PPyyyPP.', '..PywyP..', '.PPyyyPP.', 'P..PyP..P', '...PyP...', '....P....'], ['P...P...P', '.P.PyP.P.', '..PyyyP..', '.PyywyyP.', 'PPywwwyPP', '.PyywyyP.', '..PyyyP..', '.P.PyP.P.', 'P...P...P']],
    sasso: [['..w.....w..', '.wYk.k.kYw.', '.kyykykyyk.', 'kyYYyyyYYyk', 'kyYwkyYwkyk', 'kyyyyyyyyyk', '.kyykkkyyk.', 'w.kyyyyyk.w', '...kkkkk...'], ['.w...w...w.', '.kYk.k.kYk.', '.kyykykyyk.', 'kyYYyyyYYyk', 'kyYwkyYwkyk', 'kyyyyyyyyyk', 'wkyykkkyykw', '..kyyyyyk..', '...kkkkk...']],
    ronda: [['...kkkkk...', '..kpPPppk..', '.kpPpppppk.', '.kpwkpwkpk.', '.kpwkpwkpk.', '.kpppppppk.', '.kpdkkkdpk.', '..kkpppkk..', '..kk...kk..', '.kkk...kkk.'], ['...kkkkk...', '..kpPPppk..', '.kpPpppppk.', '.kpwkpwkpk.', '.kpwkpwkpk.', '.kpppppppk.', '.kpdkkkdpk.', '..kkpppkk..', '...kk.kk...', '...kk.kkk..']],
    pulce: [['.........', '..k...k..', '.kpk.kpk.', '.kpPkPpk.', 'kpwkpwkpk', 'kpppppppk', '.kpdddpk.', 'k.k.k.k.k'], ['..k...k..', '.kpk.kpk.', '.kpPkPpk.', 'kpwkpwkpk', 'kpppppppk', '.kpdddpk.', '.k.k.k.k.', '.k.k.k.k.']],
    sputa: [['...kkkkk...', '.kkpPPpkk..', 'kpPPppppkk.', 'kppppppppkk', 'kkkkkkkkkkk', '..kwkwkwk..', '..kwwwwwk..', '..kwkkkwk..', '..kwwwwwk..', '..kkkkkkk..'], ['...kkkkk...', '.kkpPPpkk..', 'kpPPppppkk.', 'kppppppppkk', 'kkkkkkkkkkk', '..kwkwkwk..', '..kwwwwwk..', 'kkkkkkkwk..', 'k...kwwwk..', 'kkkkkkkkk..']],
    zecca: [['.k.k.k.k.', '.kkkkkkk.', 'kpPPpppdk', 'kpwkpwkpk', 'kpppppppk', '.kdpppdk.', '..kkkkk..'], ['k..k.k..k', '.kkkkkkk.', 'kpPPpppdk', 'kpwkpwkpk', 'kpppppppk', '.kdpppdk.', '..kkkkk..']],
    spora: [['.kkk.', 'kyYyk', 'kYwYk', 'kyYyk', '.kkk.'], ['..k..', '.kYk.', 'kYwYk', '.kYk.', '..k..']]
  };
  function germi(z) {
    const K = z.K, pal = { k: K[0], d: K[1], p: K[2], P: K[3], w: WH, f: K[1], y: K[2], Y: K[3] }, out = {};
    const fai = nome => { const d = SAGOME[nome].map(r => P.figura(r, pal)); return { d, s: d.map(P.specchia) }; };
    out.rotola = fai(z.pelle === 'polline' ? 'batterio' : z.pelle); out.vola = fai('polline'); out.virus = out.vola;
    ['ronda', 'pulce', 'sputa', 'zecca', 'spora'].forEach(n => { out[n] = fai(n); });
    return out;
  }

  /* ---------- i dieci capi ---------- */
  // occhi, sopracciglia e bocca coi denti: bx = il centro, cy = l'altezza degli occhi, d = quanto sono larghi
  function facciaCapo(x, bx, cy, K, urla, d) {
    const SCURO = '#1A0612'; d = d || 7;
    [-d - 4, d - 3].forEach(ox => { ret(x, bx + ox, cy - 3, bx + ox + 6, cy + 2, WH); cornice(x, bx + ox, cy - 3, bx + ox + 6, cy + 2, K[0]); ret(x, bx + ox + (urla ? 3 : 1), cy, bx + ox + (urla ? 5 : 3), cy + 1, SCURO); });
    const su = urla ? 2 : 0;
    linea(x, bx - d - 6, cy - 6 - su, bx - d + 3, cy - 3 - su, SCURO); linea(x, bx - d - 6, cy - 5 - su, bx - d + 3, cy - 2 - su, SCURO); linea(x, bx + d + 4, cy - 6 - su, bx + d - 5, cy - 3 - su, SCURO); linea(x, bx + d + 4, cy - 5 - su, bx + d - 5, cy - 2 - su, SCURO);
    ret(x, bx - 7, cy + 6 - (urla ? 1 : 0), bx + 5, cy + 10 + (urla ? 2 : 0), SCURO);
    for (let i = bx - 6; i < bx + 5; i += 3) ret(x, i, cy + 6 - (urla ? 1 : 0), i + 1, cy + 6 - (urla ? 1 : 0), WH);
    for (let i = bx - 5; i < bx + 5; i += 3) pt(x, i, cy + 10 + (urla ? 2 : 0), WH);
  }
  const pasta = (x, cx, cy, a, b, K) => ellisse(cx, cy, a, b, (i, j, bordo) => { const v = (i - cx) * .45 + (j - cy); pt(x, i, j, bordo ? K[0] : v > b * .55 ? K[1] : v < -b * .7 ? K[3] : K[2]); });
  // il disegno di un capo (largo 41, alto 40; il Superbatterio 57 x 50): urla = la bocca spalancata mentre attacca
  function dipingiCapo(z, urla) {
    const K = z.K, grande = z.capo === 'SUPERBATTERIO', c = P.nuova(grande ? 57 : 41, grande ? 50 : 40), x = c.getContext('2d'), bx = grande ? 28 : 20, by = grande ? 48 : 38, cy = by - 13;
    switch (z.capo) {
      case 'TENIA': {
        [[7, 31, 33], [9, 34, 36], [11, 37, 39]].forEach(s => { ret(x, bx - s[0], s[1], bx + s[0], s[2], K[2]); cornice(x, bx - s[0], s[1], bx + s[0], s[2], K[0]); ret(x, bx - s[0] + 1, s[2] - 1, bx + s[0] - 1, s[2] - 1, K[1]); });
        for (let i = -9; i <= 9; i += 3) { linea(x, bx + i, 9, bx + i + (i < 0 ? -1 : i > 0 ? 1 : 0), 4, K[3]); pt(x, bx + i + (i < 0 ? -2 : i > 0 ? 2 : 0), 4, K[1]); }
        pasta(x, bx, 20, 16, 12, K);
        [[-13, 13], [13, 13]].forEach(p => { ellisse(bx + p[0], p[1], 2, 2, (i, j, bordo) => pt(x, i, j, bordo ? K[0] : K[1])); });
        facciaCapo(x, bx, 20, K, urla); break;
      }
      case 'ELICO': {
        for (let k = 0; k < 5; k++) { const y0 = 16 + k * 4; linea(x, 5, y0, 1, y0 - 5 - k, K[1]); linea(x, 1, y0 - 5 - k, 3, y0 - 9 - k, K[1]); pt(x, 3, y0 - 9 - k, K[3]); }
        pasta(x, bx + 12, 31, 6, 5, K); pasta(x, bx - 1, cy, 16, 12, K);
        for (let i = -10; i <= 8; i += 6) { pt(x, bx + i, cy - 9, K[3]); pt(x, bx + i + 1, cy - 8, K[3]); }
        facciaCapo(x, bx - 1, cy - 3, K, urla); break;
      }
      case 'AMEBA': {
        [[-13, 15, 5, 6], [12, 13, 6, 5], [-1, 12, 6, 5], [16, 30, 4, 5], [-15, 31, 4, 4]].forEach(p => pasta(x, bx + p[0], p[1], p[2], p[3], K));
        pasta(x, bx, 26, 17, 11, K);
        ellisse(bx + 11, 33, 2, 2, (i, j, bordo) => pt(x, i, j, bordo ? K[0] : K[1])); ellisse(bx - 12, 28, 1, 1, (i, j) => pt(x, i, j, K[3])); ellisse(bx + 14, 22, 1, 1, (i, j) => pt(x, i, j, K[3])); pt(x, bx - 6, 34, K[3]); pt(x, bx + 3, 35, K[3]);
        facciaCapo(x, bx, 22, K, urla); break;
      }
      case 'CALCOLO': {
        for (let a = 0; a < 12; a++) { const g = a * Math.PI / 6 + .2, x0 = bx + Math.cos(g) * 14, y0 = cy + Math.sin(g) * 10, x1 = bx + Math.cos(g) * 20, y1 = cy + Math.sin(g) * 14.5; linea(x, x0 - 1, y0, x1, y1, K[1]); linea(x, x0 + 1, y0, x1, y1, K[2]); linea(x, x0, y0, x1, y1, K[3]); }
        pasta(x, bx, cy, 16, 12, K);
        linea(x, bx - 12, cy + 4, bx - 8, cy + 7, K[0]); linea(x, bx - 8, cy + 7, bx - 9, cy + 10, K[0]); linea(x, bx + 10, cy - 9, bx + 13, cy - 5, K[0]); linea(x, bx + 2, cy - 11, bx + 4, cy - 8, K[0]);
        facciaCapo(x, bx, cy - 3, K, urla); break;
      }
      case 'POLVERONE': {
        [[-13, 21, 6, 6], [13, 21, 6, 6], [-9, 28, 9, 8], [9, 28, 9, 8], [0, 32, 12, 6], [0, 20, 11, 9]].forEach(p => pasta(x, bx + p[0], p[1], p[2], p[3], K));
        [[-18, -3], [-16, -9], [16, -9], [18, -3], [-17, 4], [17, 4], [-9, -13], [9, -13]].forEach(p => { pt(x, limita(bx + p[0], 0, 40), cy + p[1] - 1, K[0]); pt(x, limita(bx + p[0] + (p[0] < 0 ? -1 : 1), 0, 40), cy + p[1] - 1, K[2]); });
        facciaCapo(x, bx, cy - 3, K, urla); break;
      }
      case 'TROMBO': {
        pasta(x, bx, cy, 18, 13, K);
        [[-10, 9], [-2, 11], [7, 10]].forEach(p => { ret(x, bx + p[0], cy + p[1], bx + p[0] + 1, cy + p[1] + 3, K[1]); pt(x, bx + p[0], cy + p[1] + 4, K[2]); });
        linea(x, bx - 16, cy - 2, bx - 6, cy - 11, K[3]); linea(x, bx + 6, cy - 11, bx + 16, cy - 1, K[3]); linea(x, bx - 14, cy + 6, bx + 14, cy + 8, K[1]);
        [[-13, 4], [12, 3], [0, -10]].forEach(p => ellisse(bx + p[0], cy + p[1], 2, 1, (i, j) => pt(x, i, j, '#D83A56')));
        facciaCapo(x, bx, cy - 3, K, urla); break;
      }
      case 'PLASMODIO': {
        pasta(x, bx, cy, 19, 13, K);
        ellisse(bx, cy - 12, 13, 8, (i, j) => { x.clearRect(i, j, 1, 1); });      // la mezzaluna
        const im = x.getImageData(0, 0, 41, 40).data; for (let j = 1; j < 39; j++) for (let i = 0; i < 41; i++) if (im[(j * 41 + i) * 4 + 3] && !im[((j - 1) * 41 + i) * 4 + 3]) pt(x, i, j, K[0]);
        [[-14, 4], [-9, 9], [12, 6], [15, 1]].forEach(p => pt(x, bx + p[0], cy + p[1], K[0]));
        facciaCapo(x, bx, cy + 1, K, urla, 6); break;
      }
      case 'VIRUS': {
        for (let a = 0; a < 12; a++) { const g = a * Math.PI / 6, x1 = bx + Math.cos(g) * 18, y1 = cy + Math.sin(g) * 16; linea(x, bx + Math.cos(g) * 12, cy + Math.sin(g) * 11, x1, y1, K[1]); ret(x, Math.round(x1) - 1, Math.round(y1) - 1, Math.round(x1), Math.round(y1), K[3]); }
        pasta(x, bx, cy, 14, 12, K);
        facciaCapo(x, bx, cy - 3, K, urla, 6); break;
      }
      case 'SCARICA': {
        for (let a = 0; a < 8; a++) { const g = a * Math.PI / 4 + .2, q = g + .35, xm = bx + Math.cos(q) * 13, ym = cy + Math.sin(q) * 10, x1 = limita(bx + Math.cos(g) * 20, 0, 40), y1 = limita(cy + Math.sin(g) * 16, 0, 39); linea(x, bx, cy, xm, ym, K[2]); linea(x, xm, ym, x1, y1, K[3]); linea(x, xm + 1, ym, x1, y1, K[1]); }
        pasta(x, bx, cy, 13, 11, K);
        [[-19, -6, -22, -9], [19, -6, 22, -9], [-19, 3, -22, 5], [19, 3, 22, 5]].forEach(a => linea(x, limita(bx + a[0], 0, 40), cy + a[1], limita(bx + a[2], 0, 40), cy + a[3], K[3]));
        facciaCapo(x, bx, cy - 3, K, urla, 6); break;
      }
      default: {      // il Superbatterio: un bastoncello enorme, con la corona, le piastre della resistenza e i flagelli
        for (let k = 0; k < 4; k++) { linea(x, 6, 24 + k * 4, 1, 20 + k * 6, K[1]); linea(x, 50, 24 + k * 4, 55, 20 + k * 6, K[1]); pt(x, 1, 20 + k * 6, K[3]); pt(x, 55, 20 + k * 6, K[3]); }
        pasta(x, bx, 32, 23, 15, K);
        for (let i = -12; i <= 12; i += 6) { linea(x, bx + i - 3, 17, bx + i, 9, '#FFD23F'); linea(x, bx + i, 9, bx + i + 3, 17, '#FFD23F'); pt(x, bx + i, 8, WH); } ret(x, bx - 15, 16, bx + 15, 18, '#FFD23F'); ret(x, bx - 15, 18, bx + 15, 18, '#C99700');
        [[-17, 38], [-6, 42], [6, 42], [17, 38]].forEach(p => { ret(x, bx + p[0] - 3, p[1], bx + p[0] + 3, p[1] + 4, K[3]); cornice(x, bx + p[0] - 3, p[1], bx + p[0] + 3, p[1] + 4, K[0]); pt(x, bx + p[0], p[1] + 2, K[0]); });
        [bx - 16, bx - 6, bx + 6, bx + 16].forEach(i => { pt(x, i, by - 1, K[0]); pt(x, i, by, K[1]); });
        facciaCapo(x, bx, 28, K, urla, 9);
      }
    }
    return c;
  }
  /* ================= il livello =================
     Un livello e' alto piu' dello schermo: N piani a 40 pixel l'uno dall'altro, a turno staccati dalla parete di sinistra o di destra
     (da quel vuoto cadono i germi), uniti da scale di muco. In cima il capo, tre capsule e il varco nel soffitto.
     Sui piani, secondo la zona: molle, nastri, tratti lisci, cristalli, gocce, tratti elettrici, vuoti, ascensori; e poi i germi che ci abitano,
     le scintille e i bonus. Coordinate: y cresce verso il basso, 0 = il soffitto. piano.y = dove si appoggiano i piedi.
     liv = il posto del livello nella zona (da 0 a 4): piu' avanti, piu' piani e piu' abitanti. */
  const BONUS = ['scudo', 'calamita', 'turbo', 'bomba', 'gelo', 'cuore', 'stella', 'doppio'], PESI_BONUS = [5, 4, 4, 3, 3, 2, 2, 3];
  const bonusACaso = rnd => { let n = rnd() * PESI_BONUS.reduce((a, b) => a + b, 0); for (let i = 0; i < BONUS.length; i++) { n -= PESI_BONUS[i]; if (n <= 0) return BONUS[i]; } return BONUS[0]; };
  function generaLivello(z, liv, giro, rnd) {
    const T = z.tratti || {}, quanto = k => +T[k] || 0, zi = Math.max(0, ZONE.indexOf(z));
    const N = 5 + (liv >= 2 ? 1 : 0) + (liv >= 4 ? 1 : 0) + Math.min(2, giro), alto = 64 + PASSO * (N - 1) + 62;
    const piani = [], scale = [], scintille = [], piatte = [], molle = [], gocce = [], spine = [], lampi = [], residenti = [], premi = [];
    for (let i = 0; i < N; i++) { const vuotoSx = (N - 1 - i) % 2 === 0; piani.push({ i, y: alto - 62 - i * PASSO, x0: vuotoSx ? 34 : SX, x1: vuotoSx ? DX : DX - 26, vuotoSx, buchi: [], nastro: 0, liscio: false, occupato: [] }); }
    // ogni cosa posata su un piano si segna il suo posto, cosi' la successiva non le finisce addosso
    // (chi cammina o sta a mezz'aria puo' stare anche davanti a una scala: passaScale)
    const occupa = (p, x, r, scala) => p.occupato.push([x - r, x + r, scala ? 1 : 0]);
    const libero = (p, x, r, passaScale) => x - r > p.x0 + 3 && x + r < p.x1 - 3 && !p.occupato.some(o => !(passaScale && o[2]) && x + r > o[0] && x - r < o[1]) && !p.buchi.some(b => x + r > b[0] - 2 && x - r < b[1] + 2);
    const cerca = (p, r, prove, passaScale) => { for (let k = 0; k < (prove || 12); k++) { const x = Math.round(p.x0 + r + 4 + rnd() * Math.max(1, p.x1 - p.x0 - 2 * r - 8)); if (libero(p, x, r, passaScale)) return x; } return null; };
    const sottoIlPiano = (su, x, r) => x - r > su.x0 + 2 && x + r < su.x1 - 2 && !su.buchi.some(b => x + r > b[0] - 2 && x - r < b[1] + 2);
    // le scale: a turno da una parte e dall'altra, cosi' ogni piano va attraversato; ogni tanto una seconda scala in mezzo, o un globulo che fa da ascensore
    let lato = rnd() < .5;
    const scala = (i, x) => { scale.push({ x, y0: piani[i + 1].y, y1: piani[i].y, da: i }); occupa(piani[i], x, 7, true); occupa(piani[i + 1], x, 7, true); };
    for (let i = 0; i < N - 1; i++) {
      lato = !lato;
      const ascensore = i > 0 && i < N - 2 && rnd() < quanto('ascensori');
      if (ascensore) { const su = piani[i + 1], px = su.vuotoSx ? 21 : W - 22; piatte.push({ x: px, w: 18, y: piani[i].y - 6, ya: su.y, yb: piani[i].y - 6, v: 17 + rnd() * 5, verso: -1, ferma: 1.2, da: i }); occupa(piani[i], px, 12); lato = !su.vuotoSx; }      // (in basso il globulo e' appoggiato sul piano: ci si salta sopra)
      else scala(i, Math.round(lato ? 42 + rnd() * 10 : 78 + rnd() * 10));
      if (!ascensore && i > 0 && i < N - 2 && rnd() < .28) scala(i, Math.round(60 + rnd() * 10));
    }
    const primo = piani[0], cima = piani[N - 1], scala0 = scale.find(s => s.da === 0) || { x: 64 }, via = { x: scala0.x < 64 ? primo.x1 - 12 : primo.x0 + 12, y: primo.y };
    occupa(primo, via.x, 13);
    // i vuoti nei piani: si saltano, oppure ci si cade attraverso
    if (quanto('buchi')) for (let i = 1; i < N - 1; i++) {
      const p = piani[i], celle = Math.round((p.x1 - p.x0 + 1) / 8);
      for (let prove = 0; prove < 14; prove++) { const a = p.x0 + 8 * (2 + Math.floor(rnd() * (celle - 6))), b = a + 15; if (p.occupato.some(o => b + 3 > o[0] && a - 3 < o[1])) continue; p.buchi.push([a, b]); break; }
    }
    for (let i = 0; i < N - 1; i++) {
      const p = piani[i], su = piani[i + 1];
      if (i > 0 || N < 3) { if (rnd() < quanto('nastri')) p.nastro = (rnd() < .5 ? -1 : 1) * (14 + rnd() * 9) * (quanto('nastri') >= 1 ? 1.25 : 1); else if (rnd() < quanto('liscio')) p.liscio = true; }
      // la molla: lancia sul piano di sopra, quindi sta sotto un tratto pieno
      if (rnd() < quanto('molle')) for (let t = 0; t < 6; t++) { const x = cerca(p, 7); if (x != null && sottoIlPiano(su, x, 7) && libero(su, x, 6)) { molle.push({ x, y: p.y, da: i, t: 0 }); occupa(p, x, 8); occupa(su, x, 7); break; } }
      if (i > 0 && rnd() < quanto('elettrico')) { const c = cerca(p, 10); if (c != null) { const a = p.x0 + 8 * Math.round((c - 8 - p.x0) / 8); if (libero(p, a + 8, 9)) { lampi.push({ x0: a, x1: a + 15, y: p.y, T: 2.6 + rnd() * 1.2, t: rnd() * 2, piano: i }); occupa(p, a + 8, 10); } } }
      for (let k = quanto('spine'); k > 0; k--) if (i > 0 && rnd() < k) { const x = cerca(p, 6); if (x != null) { spine.push({ x, y: p.y, piano: i }); occupa(p, x, 7); } }
      if (rnd() < quanto('gocce')) for (let t = 0; t < 5; t++) { const x = cerca(p, 5); if (x != null && sottoIlPiano(su, x, 3)) { gocce.push({ x, y0: su.y + 11, y1: p.y, T: 2.3 + rnd() * 1.5, t: rnd() * 2.2, y: -1 }); occupa(p, x, 5); break; } }
    }
    // gli abitanti: non sul piano di partenza ne' in cima; piu' avanti nella zona, piu' ce ne sono
    const quanti = Math.min(N - 2, 1 + Math.floor(liv / 2) + Math.floor(zi / 3) + giro), liberi = []; for (let i = 1; i < N - 1; i++) liberi.push(i);
    for (let k = 0; k < quanti && liberi.length; k++) {
      const i = liberi.splice(Math.floor(rnd() * liberi.length), 1)[0], p = piani[i], tipo = z.residenti[Math.floor(rnd() * z.residenti.length)], x = cerca(p, tipo === 'zecca' ? 5 : 8, 16, tipo !== 'sputa');
      if (x == null || (tipo === 'zecca' && !sottoIlPiano(piani[i + 1], x, 5))) continue;
      residenti.push({ tipo, piano: i, x }); if (tipo === 'sputa') occupa(p, x, 9);
    }
    // le scintille: una fila per piano, e una sopra ogni vuoto
    for (let i = 0; i < N - 1; i++) {
      const p = piani[i], n = 3 + Math.floor(rnd() * 3), x0 = p.x0 + 12 + rnd() * Math.max(1, p.x1 - p.x0 - 24 - n * 9);
      for (let k = 0; k < n; k++) { const x = Math.round(x0 + k * 9); if (libero(p, x, 1)) scintille.push({ x, y: p.y - 9, presa: false }); }
      p.buchi.forEach(b => scintille.push({ x: (b[0] + b[1]) >> 1, y: p.y - 18, presa: false }));
    }
    // i bonus: uno o due per livello
    for (let k = 0, n = 1 + (rnd() < .5 ? 1 : 0); k < n && N > 3; k++) { const p = piani[1 + Math.floor(rnd() * (N - 2))], x = cerca(p, 6, 16, true); if (x != null) { premi.push({ x, y: p.y - 13, tipo: bonusACaso(rnd), presa: false }); occupa(p, x, 7); } }
    return { tipo: 'livello', alto, N, piani, scale, scintille, piatte, molle, gocce, spine, lampi, residenti, premi, cima,
      capsule: [50, 66, 82].map(x => ({ x, y: cima.y - 7, presa: false })), capo: { x: 104, y: cima.y }, corda: { x: 42, y0: 12, y1: cima.y, uscita: true, visibile: false }, varco: [34, 50], via };
  }
  /* l'arena di un capo: un solo schermo. Il suolo e tre o quattro mensole a 25 pixel l'una dall'altra: con un salto solo non ci si arriva, col secondo si'. */
  const ARENE = [[[14, 46, 143], [84, 116, 143], [45, 85, 118]], [[10, 42, 143], [88, 120, 143], [10, 34, 118], [96, 120, 118], [45, 85, 105]], [[45, 85, 143], [12, 44, 118], [86, 118, 118], [45, 85, 93]]];
  function generaArena(z, rnd) {
    const zi = Math.max(0, ZONE.indexOf(z)), suolo = 168, alto = suolo + 62, base = { buchi: [], nastro: 0, liscio: false, occupato: [], vuotoSx: false, i: 0 };
    const piani = [Object.assign({}, base, { y: suolo, x0: SX, x1: DX, suolo: true })];
    ARENE[zi % ARENE.length].forEach(f => piani.push(Object.assign({}, base, { y: f[2], x0: f[0], x1: f[1], mensola: true })));
    return { tipo: 'arena', alto, N: 1, piani, scale: [], scintille: [], piatte: [], molle: [], gocce: [], spine: [], lampi: [], residenti: [], premi: [], cima: piani[0], suolo,
      capsule: [], capo: { x: 64, y: 78 }, corda: { x: 64, y0: 12, y1: suolo, uscita: true, visibile: false }, varco: [56, 72], via: { x: 24, y: suolo } };
  }
  /* il disegno di un livello: { fondo, liv }. fondo = cio' che sta lontano (scorre piu' piano); liv = pareti, soffitto, piani e scale. */
  function dipingiLivello(L, m, seme) {      // m = la zona
    const rnd = G.casuale(seme), C = m.C, N = m.N, lontano = mix(m.fondo, C[1], .55), lontano2 = mix(m.fondo, C[2], .6);
    // ----- lo sfondo -----
    const af = Math.ceil(L.alto * .6) + 300, F = P.nuova(W, af), f = F.getContext('2d');
    ret(f, 0, 0, W - 1, af - 1, m.fondo);
    if (m.motivo === 'pliche' || m.motivo === 'fibre') {
      const passo = m.motivo === 'fibre' ? 17 : 30, spesso = m.motivo === 'fibre' ? 2 : 4;
      for (let k = 0; k * passo < af + 40; k++) for (let i = 0; i < W; i++) {
        const yc = 20 + k * passo + 6 * Math.sin(i / 17 + k * 1.3) + 2 * Math.sin(i / 7 + k);
        ret(f, i, Math.round(yc - spesso), i, Math.round(yc + spesso), lontano); pt(f, i, Math.round(yc - spesso - 1), lontano2);
        if (m.motivo === 'fibre' && (i + k * 5) % 13 === 0) pt(f, i, Math.round(yc), lontano2);
      }
    } else if (m.motivo === 'alveoli') {
      for (let k = 0; k < af / 9; k++) { const cx = 10 + rnd() * (W - 20), cy = rnd() * af, r = 7 + Math.floor(rnd() * 7); ellisse(Math.round(cx), Math.round(cy), r, r, (i, j, bordo) => { if (bordo) pt(f, i, j, lontano2); else if ((i + j) % 2 === 0 && rnd() < .5) pt(f, i, j, lontano); }); }
    } else {
      for (let k = 0; k < af / 26; k++) {
        const cx = Math.round(12 + rnd() * (W - 24)), cy = Math.round(rnd() * af);
        for (let r = 0; r < 5; r++) { const a = rnd() * Math.PI * 2, l = 9 + rnd() * 20; linea(f, cx, cy, cx + Math.cos(a) * l, cy + Math.sin(a) * l, lontano); pt(f, Math.round(cx + Math.cos(a) * l), Math.round(cy + Math.sin(a) * l), lontano2); }
        ellisse(cx, cy, 3, 3, (i, j, bordo) => pt(f, i, j, bordo ? lontano2 : lontano)); pt(f, cx, cy, mix(m.fondo, N[2], .6));
      }
    }
    for (let c = 0; c < af / 26; c++) {                              // cellule in lontananza, in fila
      const bx = 14 + Math.floor(rnd() * (W - 58)), by = Math.floor(rnd() * af), n = 3 + Math.floor(rnd() * 3);
      for (let j = 0; j < n; j++) { const cx = bx + j * 7, cy = by + Math.round(2.5 * Math.sin(j * 1.3 + c)); ellisse(cx, cy, 3, 4, (i, k, bordo) => { if (bordo) pt(f, i, k, (c + j) % 3 ? C[1] : C[2]); }); pt(f, cx, cy, N[1]); pt(f, cx, cy + 1, N[0]); }
    }
    for (let i = 0; i < af / 30; i++) { const x0 = 12 + Math.floor(rnd() * (W - 24)), y0 = Math.floor(rnd() * af), l = 8 + Math.floor(rnd() * 16); ret(f, x0, y0, x0, y0 + l, mix(m.fondo, MUCO, .18)); pt(f, x0, y0 + l + 1, mix(m.fondo, MUCO, .45)); }
    for (let i = 0; i < af / 3; i++) pt(f, 9 + Math.floor(rnd() * (W - 18)), Math.floor(rnd() * af), [C[2], C[2], N[1], N[1], C[3], N[0]][Math.floor(rnd() * 6)]);
    for (let i = 0; i < af / 40; i++) { const x0 = 12 + Math.floor(rnd() * (W - 24)), y0 = Math.floor(rnd() * af), col = rnd() < .5 ? C[4] : N[2], intorno = col === C[4] ? C[2] : N[0]; pt(f, x0, y0, col); pt(f, x0 - 1, y0, intorno); pt(f, x0 + 1, y0, intorno); pt(f, x0, y0 - 1, intorno); pt(f, x0, y0 + 1, intorno); }
    // ----- il livello -----
    const V = P.nuova(W, L.alto), v = V.getContext('2d');
    for (let y = 0; y < L.alto; y++) {                               // le pareti: colonne di cellule col nucleo
      const r = y % 10, bordo = r === 4 || r === 5 ? C[6] : C[4];
      ret(v, 0, y, 7, y, C[0]); ret(v, W - 8, y, W - 1, y, C[0]);
      if (r === 0) { ret(v, 0, y, 6, y, C[2]); ret(v, W - 7, y, W - 1, y, C[2]); }
      if (r >= 3 && r <= 6) { pt(v, 7, y, C[0]); pt(v, W - 8, y, C[0]); pt(v, 8, y, bordo); pt(v, W - 9, y, bordo); } else { pt(v, 7, y, bordo); pt(v, W - 8, y, bordo); }
      if (r === 4 || r === 5) { const n = r === 4 ? N[2] : N[1]; ret(v, 3, y, 4, y, n); ret(v, W - 5, y, W - 4, y, n); }
    }
    const SOFF = 18;                                                 // il soffitto, con il varco dell'uscita
    for (let y = 0; y <= SOFF; y++) for (let i = SX; i <= DX; i++) pt(v, i, y, (i - 8) % 8 === 0 || y === 9 ? C[2] : C[0]);
    for (let i = SX + 1; i < DX; i++) {
      if ((i - 8) % 8 >= 2 && (i - 8) % 8 <= 5) { pt(v, i, SOFF, C[0]); pt(v, i, SOFF + 1, C[5]); } else pt(v, i, SOFF, C[5]);
      if (i % 2 === 0) pt(v, i, SOFF + 2, C[3]);
      if ((i - 8) % 8 === 4) [4, 13].forEach(y => { ret(v, i - 1, y, i, y, N[2]); ret(v, i - 1, y + 1, i, y + 1, N[1]); });
    }
    ret(v, L.varco[0], 0, L.varco[1], SOFF + 2, NERO); ret(v, L.varco[0] - 1, 0, L.varco[0] - 1, SOFF + 2, C[5]); ret(v, L.varco[1] + 1, 0, L.varco[1] + 1, SOFF + 2, C[5]); pt(v, L.varco[0] - 1, SOFF + 2, C[7]); pt(v, L.varco[1] + 1, SOFF + 2, C[7]);
    L.scale.forEach(s => {                                           // le scale di muco
      for (let y = s.y0 - 3; y < s.y1; y++) { pt(v, s.x - 3, y, MUCO); pt(v, s.x + 3, y, MUCO); if ((y - s.y0) % 4 === 1) ret(v, s.x - 2, y, s.x + 2, y, MUCO2); }
      pt(v, s.x - 3, s.y0 + 6, MUCO3); pt(v, s.x + 3, s.y0 + 14, MUCO3); pt(v, s.x - 3, s.y1 - 9, MUCO3);
    });
    L.piani.forEach((p, n) => {                                      // i piani: file di cellule, con i microvilli in cima e le gocce sotto
      const top = p.y, pieno = i => !p.buchi.some(b => i >= b[0] && i <= b[1]);
      for (let cx = p.x0; cx < p.x1; cx += 8) {
        if (!pieno(cx + 3)) continue;
        for (let i = cx; i < cx + 8; i++) {
          if (i % 2 === 0) pt(v, i, top - 1, C[4]);
          pt(v, i, top, C[6]); pt(v, i, top + 1, C[4]); ret(v, i, top + 2, i, top + 7, C[1]);
          if (i === cx + 1 || i === cx + 7) pt(v, i, top + 8, C[3]); else if (i > cx + 1 && i < cx + 7) pt(v, i, top + 8, C[1]);
          if (i >= cx + 2 && i <= cx + 6) pt(v, i, top + 9, C[3]);
        }
        ret(v, cx, top + 1, cx, top + 7, C[3]); ret(v, cx + 1, top + 2, cx + 2, top + 2, C[2]);
        ret(v, cx + 3, top + 4, cx + 4, top + 4, N[3]); ret(v, cx + 3, top + 5, cx + 4, top + 5, N[2]); pt(v, cx + 2, top + 4, N[1]); pt(v, cx + 5, top + 4, N[1]);
        if (!pieno(cx - 3) || cx === p.x0) pt(v, cx, top, C[7]);
        if (!pieno(cx + 11) || cx + 8 >= p.x1) { ret(v, cx + 8, top + 1, cx + 8, top + 7, C[4]); pt(v, cx + 8, top, C[7]); }
      }
      for (let g = 0; g < 2; g++) { const gx = p.x0 + 12 + ((n * 37 + g * 29) % Math.max(8, p.x1 - p.x0 - 24)); if (pieno(gx)) { ret(v, gx, top + 10, gx, top + 11, C[4]); pt(v, gx, top + 12, C[6]); } }
    });
    // i piani speciali: il nastro ha le frecce, il tratto liscio luccica; sotto il suolo dell'arena c'e' solo tessuto
    L.piani.forEach(p => {
      if (p.nastro) for (let i = p.x0 + 3; i < p.x1 - 3; i += 8) { if (p.buchi.some(b => i >= b[0] - 2 && i <= b[1] + 2)) continue; const d = p.nastro > 0 ? 1 : -1; pt(v, i, p.y + 3, C[7]); pt(v, i + d, p.y + 4, C[7]); pt(v, i, p.y + 5, C[7]); pt(v, i - d, p.y + 3, C[5]); pt(v, i - d, p.y + 5, C[5]); }
      if (p.liscio) for (let i = p.x0; i <= p.x1; i++) { if (p.buchi.some(b => i >= b[0] && i <= b[1])) continue; pt(v, i, p.y, MUCO3); pt(v, i, p.y - 1, i % 3 ? MUCO2 : MUCO); if (i % 7 === 3) pt(v, i, p.y + 1, MUCO3); }
      if (p.suolo) for (let y = p.y + 10; y < L.alto; y++) for (let i = SX; i <= DX; i++) { const r = (y - p.y) % 10, c8 = (i - SX) % 8; pt(v, i, y, r === 0 || c8 === 0 ? C[2] : C[0]); if (r === 5 && (c8 === 3 || c8 === 4)) pt(v, i, y, N[1]); }
    });
    // il tessuto che sta ai lati del campo quando la tela e' larga: una piastrella da ripetere
    const Z = P.nuova(40, 40), q = Z.getContext('2d'); ret(q, 0, 0, 39, 39, mix(m.fondo, C[0], .5));
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const cx = i * 10 + (j % 2 ? 5 : 0), cy = j * 10 + 5; ellisse(cx % 40, cy, 4, 4, (a, b, bordo) => { if (bordo) pt(q, (a + 40) % 40, b, mix(m.fondo, C[2], .55)); }); pt(q, cx % 40, cy, mix(m.fondo, N[1], .6)); }
    return { fondo: F, liv: V, lato: Z };
  }
  /* ================= la partita =================
     La sonda: corre con un po' d'inerzia (ACC, FRENO), salta piu' alto se si tiene premuto, ha un secondo salto in aria e uno scatto
     che la rende intoccabile per un attimo; cadendo sui germi li schiaccia e rimbalza. Le scale si prendono anche al volo.
     In aria, premendo giu', si schianta a terra: l'onda d'urto travolge i germi vicini. Schiacciare piu' germi senza toccare terra e' un combo.
     La sensazione del comando: la sonda si allunga quando salta e si schiaccia quando atterra (una molla, io.sq), ogni colpo ferma il gioco
     per un attimo (st.fermo), la polvere segue i passi e le frenate, la telecamera scorre anche di frazioni di pixel e non insegue ogni saltello.
     Tutto quello che si muove si disegna fra un pixel e l'altro (vedi sopraTela) e ha una sua elasticita': la sonda si piega nella
     corsa, si gira come una carta, fa la capriola al secondo salto; i germi dondolano, si fermano a guardare prima di girarsi, rotolano;
     i globuli salgono e scendono rallentando agli estremi; la telecamera e' una molla. Il capo che lancia, toccato, non fa male.
     I livelli sono contati di fila: st.livello = zona * 6 + posto nella zona (il sesto, posto 5, e' il capo). */
  const CORSA = 62, ACC = 520, FRENO = 720, ARIA = 420, SALTO = -116, SALTO2 = -104, GRAV = 400, GRAV_GIU = 520, CADUTA = 260, SALI = 58, SCENDI = 100, SCATTO_V = 170, SCATTO_T = .15, SCATTO_PAUSA = .85, CUORI = 3, CUORI_MAX = 5, SCHIANTO = 340, SOSPESO = .1;
  // le animazioni della sonda (in secondi): la svolta «a carta», la capriola del secondo salto, il saltello in cima alla scala
  const FLIP = .11, SPIN = .36, HOP = .16;
  const SU_ = ['...#...', '..###..', '.#####.', '#######'];
  const NOMI_BONUS = { scudo: 'SCUDO', calamita: 'CALAMITA', turbo: 'TURBO', bomba: 'ANTIBIOTICO', gelo: 'GELO', cuore: '+1 VITA', stella: 'INVINCIBILE', doppio: 'PUNTI DOPPI' };
  const EVENTI = [['febbre', 3, 8, 'FEBBRE! TUTTO PIÙ VELOCE'], ['singhiozzo', 3, 4.2, 'SINGHIOZZO!'], ['pioggia', 3, 6, 'PIOGGIA DI SCINTILLE'], ['ondata', 2, 5, 'ONDATA IN ARRIVO'], ['buio', 2, 7, 'BUIO!'], ['alleati', 2, 6, 'ARRIVANO I GLOBULI BIANCHI']];
  const BIANCO = P.figura(['...wwwww...', '.wwWWWWWww.', '.wWWWWWWWw.', 'wWWnnWWWWWw', 'wWWnnnWWWWw', 'wWWWnnWWWWw', 'wWWWWWWWWWw', '.wWWWWWWWw.', '.wwWWWWWww.', '...wwwww...'], { w: '#8C9BC4', W: '#F2F5FF', n: '#9A7CF0' });
  // un vetro scuro con il bordo, per i comandi: lo si prepara una volta
  function vetro(w, h, bordo, angoli, tondo) {
    const c = P.nuova(w, h), x = c.getContext('2d');
    if (tondo) { const r = (w - 1) / 2; x.fillStyle = 'rgba(7,9,16,.6)'; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = Math.hypot(i - r, j - r); if (d <= r) x.fillRect(i, j, 1, 1); } for (let a = 0; a < 360; a += 3) pt(x, Math.round(r + r * Math.cos(a * Math.PI / 180)), Math.round(r + r * Math.sin(a * Math.PI / 180)), bordo); return c; }
    x.fillStyle = 'rgba(7,9,16,.74)'; x.fillRect(0, 0, w, h); cornice(x, 0, 0, w - 1, h - 1, bordo); [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]].forEach(p => pt(x, p[0], p[1], angoli)); return c;
  }
  const PENOMBRA = (() => { const c = P.nuova(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = Math.pow((i - W / 2) / (W / 2), 2) * .5 + Math.pow((j - H / 2) / (H / 2), 2) * .5, p = (j * W + i) * 4; d[p] = 4; d[p + 1] = 5; d[p + 2] = 10; d[p + 3] = v > .45 ? Math.round(255 * Math.min(.45, (v - .45) * .9)) : 0; } x.putImageData(im, 0, 0); return c; })();
  // domande che si riescono a scrivere nel riquadro (stesso metro di Orale)
  const buona = t => { const s = P.pulisci(t); return !!s && P.leggibile(s) && P.aCapo(s, 104, FT).length <= 3; };
  const adatta = d => { const q = P.pulisci(d.q); return P.leggibile(q) && P.aCapo(q, 110, FT).length <= 6 && buona(d.giusta) && d.altre.filter(buona).length >= 2; };
  function domandaSalvavita() {
    const prova = n => G.unaDomanda().then(d => (adatta(d) ? d : n > 0 ? prova(n - 1) : G.DI_RISERVA.filter(adatta)[0]));
    return prova(7).catch(() => G.DI_RISERVA.filter(adatta)[0]);
  }

  function Partita(nodo, opz, alla) {
    opz = opz || {};
    const opzTela = { largo: () => nodo.clientWidth, margine: 78, sotto: 48, massimo: 6 };
    const vista = P.tela(nodo.querySelector('.vi-tela'), W, H, opzTela);
    let x = vista.ctx;      // si disegna qui; mentre si disegna il campo, x e' la sua tela (vedi mondoDisegna)
    const tela = vista.canvas, sopra = nodo.querySelector('.vi-sopra'), voce = nodo.querySelector('.vi-voce');
    const rnd = opz.seme != null ? G.casuale(opz.seme) : Math.random;
    const st = { fase: '', livello: opz.livello != null ? opz.livello : (opz.zona || 0) * LIVELLI_ZONA, giro: 0, punti: 0, cuori: CUORI, scintille: 0, piani: 0, livelli: 0, capi: 0, salvata: false, t: 0, tFase: 0, cam: 0, marea: 0, tregua: 0,
      vento: 0, tVento: 0, scossa: 0, avvisi: [], bott: [], sel: 0, domanda: null, tattile: tocco(), finita: false, premio: null, daQuando: -9, guarda: 0, fermo: 0, lampo: 0, catena: 0, tCatena: -9, camFr: 0, tremaX: 0, tremaY: 0, evento: null, tEvento: 0, gelo: 0, turbo: 0, calamita: 0, stella: 0, doppio: 0, onda: 0, tiro: 0, zonaVinta: -1,
      sch: { w: W, h: H, ox: 0, top: TOP, vista: H - TOP, largo: false } };
    const tasti = { s: false, d: false, u: false, g: false, salto: false }, dita = new Map();
    let L = null, arte = null, z = null, zi = 0, nel = 0, arena = false, GERMI = null, CAPO = null, CAPO_BIANCO = null, AL = null, VETRI = null, zonaArte = -1;
    let io = null, nemici = [], colpi = [], pericoli = [], segni = [], cadenti = [], particelle = [], capo = null, boss = null, giro = 0, ultimo = 0;

    /* ---------- la tela: verticale, oppure larga a schermo intero ---------- */
    const cartaY = () => (st.sch.largo ? Math.round((st.sch.h - H) / 2) : 0);
    function disponi() {
      const s = st.sch, oy = cartaY();
      sopra.innerHTML = st.bott.map((b, i) => {
        const r = b.rett ? b.rett() : b.w == null ? [0, 0, s.w, s.h] : [s.ox + b.x, b.y + oy, b.w, b.h];
        return '<button type="button" data-i="' + i + '" aria-label="' + esc(b.nome) + '" style="left:' + (r[0] / s.w * 100).toFixed(3) + '%;top:' + (r[1] / s.h * 100).toFixed(3) + '%;width:' + (r[2] / s.w * 100).toFixed(3) + '%;height:' + (r[3] / s.h * 100).toFixed(3) + '%"></button>';
      }).join('');
    }
    function scegliSchermo() {
      const box = nodo.closest('.cx-pieno'), lw = nodo.clientWidth || W; let s = { w: W, h: H, ox: 0, top: TOP, vista: H - TOP, largo: false };
      if (box && lw >= 700 && !opz.stretto) {
        const r = nodo.querySelector('.vi-tela').getBoundingClientRect(), b = box.getBoundingClientRect(), disp = box.clientHeight - (r.top - b.top + box.scrollTop) - 8;
        if (lw > disp * 1.25 && disp >= 300) {
          const k = Math.max(2, Math.round(disp / 190)), h = limita(Math.floor(disp / k), 170, 250); let w = Math.min(Math.floor(lw / k), W + 220); w -= (w - W) % 2;
          if (w >= W + 110) s = { w, h, ox: (w - W) >> 1, top: 0, vista: h, largo: true };
        }
      }
      const diverso = s.w !== st.sch.w || s.h !== st.sch.h; st.sch = s;
      nodo.classList.toggle('vi-largo', s.largo); opzTela.sotto = s.largo ? 8 : 48; opzTela.massimo = s.largo ? 12 : 6;
      vista.taglia(s.w, s.h);
      if (diverso) { disponi(); if (L) { st.cam = camDi(); st.camV = 0; } }
    }

    // dove guarda la telecamera: la sonda sta un po' sotto il centro; se il livello e' piu' basso della vista (l'arena sulla tela verticale) non si muove.
    // In aria segue il piano da cui si e' saltati, finche' la sonda non sale parecchio (cosi' i saltelli non fanno ballare tutto); cadendo forte
    // guarda un po' piu' in basso, sulla scala guarda dove si va (st.guarda)
    const riferimento = () => (io.terra || io.scala || io.yBase == null || io.y > io.yBase ? io.y : Math.min(io.yBase, io.y + 24));
    const camDi = () => limita(riferimento() - Math.round(st.sch.vista * .56) + st.guarda, 0, Math.max(0, L.alto - st.sch.vista));

    /* ---------- pulsanti veri sopra la tela (carte, pausa, domanda) ---------- */
    function bottoni(lista) { st.bott = lista; st.sel = 0; st.daQuando = st.t; disponi(); }
    const premi = (i, subito) => { const b = st.bott[i]; if (!b || st.finita) return; if (!subito && !opz.veloce && st.t - st.daQuando < .35) return; Suoni.sveglia(); b.fa(); };
    sopra.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) premi(+b.getAttribute('data-i')); });
    const avviso = (testo, colore) => { st.avvisi.push({ testo, colore: colore || WH, t: 0 }); if (st.avvisi.length > 3) st.avvisi.shift(); voce.textContent = testo; };
    const punti = (n, px, py, colore) => { const v = n * (st.doppio > 0 ? 2 : 1); st.punti += v; if (px != null) particelle.push({ x: px, y: py, testo: '+' + v, t: 0, vita: .8, colore: colore || WH }); };

    /* ---------- un livello nuovo ---------- */
    function striscia() { const c = P.nuova(DX - SX + 1, 36), q = c.getContext('2d'), im = q.createImageData(c.width, 36), d = im.data; for (let j = 0; j < 36; j++) for (let i = 0; i < c.width; i++) { const v = Math.pow(Math.max(0, 1 - (35 - j) / 34), 2), k = Math.min(4, Math.floor(v * 4 + (P.BAYER[j & 3][i & 3] + .5) / 16)), a = .5 * k / 4, p = (j * c.width + i) * 4; d[p] = z.luceM[0] * a; d[p + 1] = z.luceM[1] * a; d[p + 2] = z.luceM[2] * a; d[p + 3] = k ? 255 : 0; } q.putImageData(im, 0, 0); return c; }
    function corpo() { const c = P.nuova(DX - SX + 1, 60), q = c.getContext('2d'), R = z.M.slice(2); for (let j = 0; j < 60; j++) for (let i = 0; i < c.width; i++) { const t = j / 50 * (R.length - 1), k = Math.floor(t), fr = t - k; pt(q, i, j, k >= R.length - 1 ? R[R.length - 1] : fr > (P.BAYER[j & 3][i & 3] + .5) / 16 ? R[k + 1] : R[k]); } return c; }
    function fascio() { const c = P.nuova(42, 62), q = c.getContext('2d'), im = q.createImageData(42, 62), d = im.data; for (let j = 0; j < 62; j++) for (let i = 0; i < 42; i++) { const w = 8 + j * .2, dx = Math.abs(i - 21), v = dx < w ? Math.max(0, 1 - j / 62) * Math.max(0, 1 - dx / w) : 0, k = Math.min(4, Math.floor(v * 4 + (P.BAYER[j & 3][i & 3] + .5) / 16)), a = .42 * k / 4, p = (j * 42 + i) * 4; d[p] = 170 * a; d[p + 1] = 255 * a; d[p + 2] = 200 * a; d[p + 3] = k ? 255 : 0; } q.putImageData(im, 0, 0); return c; }
    function buioTela() { const c = P.nuova(W, 100), q = c.getContext('2d'), im = q.createImageData(W, 100), d = im.data; for (let j = 0; j < 100; j++) for (let i = 0; i < W; i++) { const v = Math.hypot(i - W / 2, j - 50) / 36, k = v < 1 ? Math.min(4, Math.floor(v * v * 4 + (P.BAYER[j & 3][i & 3] + .5) / 16)) : 4, p = (j * W + i) * 4; d[p] = 3; d[p + 1] = 4; d[p + 2] = 9; d[p + 3] = Math.round(240 * k / 4); } q.putImageData(im, 0, 0); return c; }
    const nuovoNemico = (tipo, px, piano, altro) => {
      const p = L.piani[piano], e = { tipo, x: px, y: p.y, p: piano, dir: rnd() < .5 ? -1 : 1, eta: rnd() * 2, stompa: true, w: 10, h: 9, t: 0, vy: 0 };
      if (tipo === 'ronda') e.v = 15 + zi * .8;
      else if (tipo === 'pulce') { e.suolo = true; e.t = .6 + rnd(); e.h = 8; }
      else if (tipo === 'sputa') { e.t = 1.2 + rnd() * 2; e.bocca = 0; e.h = 10; }
      else if (tipo === 'zecca') { const su = L.piani[piano + 1] || p; e.y = su.y + 18; e.stato = 'appesa'; e.stompa = false; e.h = 7; e.v = 13; }
      else if (tipo === 'virus') { e.y = p.y - 22; e.v = 16 + zi; e.h = 9; }
      Object.assign(e, altro); nemici.push(e); return e;
    };
    function carica() {
      zi = Math.floor(st.livello / LIVELLI_ZONA) % ZONE.length; nel = st.livello % LIVELLI_ZONA; st.giro = Math.floor(st.livello / (LIVELLI_ZONA * ZONE.length)); z = ZONE[zi]; arena = nel === LIVELLI_ZONA - 1;
      L = arena ? generaArena(z, rnd) : generaLivello(z, nel, st.giro, rnd); arte = dipingiLivello(L, z, Math.floor(rnd() * 1e9));
      if (zonaArte !== zi) {
        zonaArte = zi; GERMI = germi(z); CAPO = [dipingiCapo(z, false), dipingiCapo(z, true)]; CAPO_BIANCO = P.tinta(CAPO[0], '#FFFFFF');
        AL = { io: P.alone(22, [70, 120, 255], .5, 1.4), oro: P.alone(22, [255, 210, 80], .55, 1.3), nemico: P.alone(10, z.luceK, .32), capo: P.alone(26, z.luceK, .34), scintilla: P.alone(6, [60, 200, 255], .5), capsula: P.alone(9, [200, 240, 255], .45), marea: striscia(), corpo: corpo(), varco: fascio(), buio: buioTela() };
        VETRI = { tasto: vetro(15, 15, z.C[5], z.C[3]), salta: vetro(28, 28, z.C[6], '', true), scatto: vetro(19, 19, z.C[5], '', true), riquadro: vetro(41, 28, z.C[4], z.C[2]) };
      }
      const scudo = io ? io.scudo : false;
      io = { x: L.via.x, y: L.via.y, vx: 0, vy: 0, terra: true, scala: null, dir: L.via.x < 64 ? 1 : -1, inv: 0, coyote: 0, buffer: 0, piatta: null, massimo: 0, passo: 0, scie: [], tScia: 0, spinta: 0, salti: 1, scatto: 0, ricarica: 0, scattoAria: false, scudo, taglio: false,
      sq: 0, sqv: 0, combo: 0, schianto: 0, sospeso: 0, giuPrima: false, tPolvere: 0, sbanda: false, picco: L.via.y, yBase: L.via.y, lean: 0, flip: 0, dirPrima: L.via.x < 64 ? 1 : -1, spin: 0, hop: 0 };
      nemici = []; colpi = []; pericoli = []; segni = []; cadenti = []; particelle = [];
      capo = arena ? null : { x: L.capo.x, y: L.capo.y, vita: 3, carica: .3, urla: 0, lampo: 0, scoppia: 0, vivo: true, fuga: 0 };
      boss = arena ? nuovoCapo(zi, st.giro) : null;
      L.residenti.forEach(r => nuovoNemico(r.tipo, r.x, r.piano));
      st.marea = L.alto - 6; st.tregua = 4; st.vento = 0; st.tVento = 0; st.evento = null; st.tEvento = 13 + rnd() * 8; st.gelo = st.turbo = st.calamita = st.stella = st.doppio = 0; st.onda = 0; st.tiro = 0; st.guarda = 0; st.fermo = 0; st.lampo = 0;
      st.cam = camDi(); st.camV = 0;
      st.fase = 'carta'; st.tFase = 0;
      voce.textContent = arena ? 'Il capo della zona: ' + z.capo + '. Difficoltà: ' + z.grado.toLowerCase() + '.' : z.nome + ', livello ' + (nel + 1) + ' di ' + (LIVELLI_ZONA - 1) + '. ' + (nel ? '' : z.frase);
      bottoni([{ nome: 'Comincia', fa: comincia }]);
    }
    function comincia() { if (st.fase !== 'carta') return; st.fase = 'gioco'; st.tFase = 0; bottoni([]); Suoni.nota(523, .08, 'square', .03); Suoni.nota(784, .12, 'square', .03, 0, .08); if (boss) avviso(z.capo + '!', z.K[3]); }

    /* ---------- dove si appoggiano i piedi ---------- */
    const nelBuco = (p, px) => p.buchi.some(b => px > b[0] + 1 && px < b[1] - 1);
    const sulPiano = (px, py, tol) => L.piani.find(p => Math.abs(p.y - py) <= (tol || .6) && px >= p.x0 - 3 && px <= p.x1 + 3 && !nelBuco(p, px));
    function appoggio(px, prima, dopo) {
      let meglio = null;
      L.piani.forEach(p => { if (p.y >= prima - .01 && p.y <= dopo && px >= p.x0 - 3 && px <= p.x1 + 3 && !nelBuco(p, px) && (!meglio || p.y < meglio.y)) meglio = { y: p.y }; });
      L.piatte.forEach(p => { if (p.y >= prima - 1.5 && p.y <= dopo + 1 && Math.abs(px - p.x) <= p.w / 2 + 2 && (!meglio || p.y < meglio.y)) meglio = { y: p.y, piatta: p }; });
      return meglio;
    }
    // la scala (o la corda) che si puo' prendere: da terra ai suoi estremi, al volo dovunque lungo la scala
    function scalaVicina(sy) {
      if (L.corda.visibile && sy < 0 && Math.abs(io.x - L.corda.x) <= 8 && io.y <= L.corda.y1 + 1 && io.y > L.corda.y0 + 6) return L.corda;
      return L.scale.find(s => Math.abs(s.x - io.x) <= 7 && (io.terra ? (sy < 0 ? Math.abs(io.y - s.y1) < 1.5 : Math.abs(io.y - s.y0) < 1.5) : io.y > s.y0 + 3 && io.y < s.y1 + 1));
    }
    // la polvere dei piedi: verso = da che parte va (0: da tutte e due)
    function polvere(px, py, quante, forza, verso) { for (let i = 0; i < quante; i++) { const d = verso || (i % 2 ? 1 : -1); particelle.push({ x: px + d * (1 + Math.random() * 3), y: py - 1 - Math.random(), vx: d * (forza || 26) * (.4 + Math.random() * .8), vy: -6 - Math.random() * 14, g: 30, t: 0, vita: .22 + Math.random() * .2, colore: Math.random() < .5 ? z.C[5] : z.C[6] }); } }
    function sfera(px, py, colore, quante, forza) { for (let i = 0; i < quante; i++) { const a = Math.random() * Math.PI * 2, v = (forza || 40) * (.4 + Math.random() * .8); particelle.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t: 0, vita: .35 + Math.random() * .4, colore }); } }

    /* ---------- la sonda ---------- */
    function salta() { io.buffer = .14; }
    function scatta() {
      if (st.fase !== 'gioco' || io.ricarica > 0 || io.scala || (!io.terra && io.scattoAria)) return;
      io.scatto = SCATTO_T; io.ricarica = SCATTO_PAUSA; if (!io.terra) io.scattoAria = true; io.vy = 0; io.schianto = 0; io.sospeso = 0; io.sq = .5; io.sqv = 0; if (io.terra) polvere(io.x - io.dir * 4, io.y, 3, 30, -io.dir);
      Suoni.fruscio(.12, .05, 1400); Suoni.nota(520, .08, 'square', .025, 900);
    }
    function muovi(dt) {
      const sx = (tasti.d ? 1 : 0) - (tasti.s ? 1 : 0), sy = (tasti.g ? 1 : 0) - (tasti.u ? 1 : 0), turbo = st.turbo > 0 ? 1 : 0;
      io.sqv += (-io.sq * 240 - io.sqv * 15) * dt; io.sq += io.sqv * dt;      // schiacciata o allungata: una molla che torna a zero, con un piccolo rimbalzo
      io.flip = Math.max(0, io.flip - dt); io.spin = Math.max(0, io.spin - dt); io.hop = Math.max(0, io.hop - dt);
      // quanto si piega: avanti nella corsa e nello scatto, indietro nella frenata, un poco in aria, a destra e a sinistra sulla scala
      const piega = io.scatto > 0 ? io.dir * .26 : io.scala ? Math.sin(io.passo * Math.PI) * .09 * Math.min(1, Math.abs(io.vs || 0) / 30) : io.terra ? (sx && io.vx * sx < -30 ? -Math.sign(io.vx) * .2 : io.vx / CORSA * .13) : io.vx / CORSA * .1;
      io.lean += (piega - io.lean) * Math.min(1, dt * 14);
      const giuNuovo = sy > 0 && !io.giuPrima; io.giuPrima = sy > 0;
      io.inv = Math.max(0, io.inv - dt); io.buffer = Math.max(0, io.buffer - dt); io.ricarica = Math.max(0, io.ricarica - dt); io.spinta *= Math.pow(.02, dt);
      if (io.scatto > 0) {      // lo scatto: dritta, senza peso, per un attimo
        io.scatto -= dt; io.x = limita(io.x + io.dir * SCATTO_V * dt, SX + 6, DX - 6); io.vy = 0; io.vx = io.dir * CORSA;
        io.tScia -= dt; if (io.tScia <= 0) { io.tScia = .03; io.scie.unshift({ x: io.x, y: io.y }); io.scie.length = Math.min(io.scie.length, 4); }
        if (io.terra && !io.piatta && !sulPiano(io.x, io.y)) { io.terra = false; io.coyote = .11; }
        return;
      }
      if (io.scala) {
        const s = io.scala, vs = sy * (sy < 0 ? SALI : SCENDI) * (1 + turbo * .2); io.x += (s.x - io.x) * Math.min(1, dt * 18); io.vs = (io.vs || 0) + (vs - (io.vs || 0)) * Math.min(1, dt * 20); io.y += io.vs * dt; io.passo += Math.abs(io.vs) / SALI * dt * 9; io.vx = 0; io.combo = 0; io.picco = io.yBase = io.y;
        if (io.y <= s.y0) { io.y = s.y0; if (s.uscita) return fuori(); io.scala = null; io.terra = true; io.hop = HOP; io.sq = -.25; io.sqv = 0; }
        else if (io.y >= s.y1) { io.y = s.y1; io.scala = null; io.terra = true; }
        else if (io.buffer > 0) { io.buffer = 0; io.scala = null; io.terra = false; io.vy = SALTO * .72; io.vx = sx * CORSA; io.salti = 1; io.taglio = false; io.sq = -.4; io.sqv = 0; Suoni.nota(330, .08, 'square', .03, 520); }
        return;
      }
      if (sy && io.vy >= -60) { const s = scalaVicina(sy); if (s) { io.scala = s; io.terra = false; io.piatta = null; io.vy = 0; io.vx = 0; io.vs = 0; io.scie.length = 0; io.schianto = 0; io.sospeso = 0; return; } }
      // lo schianto: in aria, giu' (premuto adesso, non tenuto da prima) e nessuna scala a portata: un attimo sospesa, poi giu' a piombo
      if (giuNuovo && !io.terra && !io.schianto) { io.schianto = 1; io.sospeso = SOSPESO; io.vy = 0; io.vx *= .3; io.taglio = true; io.sq = .45; io.sqv = 0; io.scie.length = 0; Suoni.nota(620, .06, 'square', .025, 1000); }
      if (sx && sx !== io.dir) { io.dirPrima = io.dir; io.dir = sx; io.flip = FLIP; }
      const p = io.terra && !io.piatta ? sulPiano(io.x, io.y) : null, acc = (io.terra ? (sx ? ACC : FRENO) : ARIA) * (p && p.liscio ? .2 : 1), meta = sx * CORSA * (1 + turbo * .3) * (io.schianto ? .2 : 1);
      io.vx += limita(meta - io.vx, -acc * dt, acc * dt);
      const esterno = st.vento * (io.terra ? .45 : .9) + io.spinta + (p ? p.nastro : 0) + st.tiro * (io.terra ? .6 : 1), nx = io.x + (io.vx + esterno) * dt;
      if (nx < SX + 6 || nx > DX - 6) io.vx = 0;
      if (io.terra && Math.abs(io.vx) > 4) io.passo += dt * Math.max(6, Math.abs(io.vx) / 6);      // i passi vanno con la velocita'
      io.coyote = io.terra ? .11 : Math.max(0, io.coyote - dt);
      if (io.terra) { io.salti = 1; io.scattoAria = false; }
      if (io.buffer > 0) {
        if (io.coyote > 0) { if (io.terra) polvere(io.x, io.y, 4, 22); io.sq = -.55; io.sqv = 0; io.vy = SALTO * (1 + turbo * .1); io.terra = false; io.coyote = 0; io.buffer = 0; io.piatta = null; io.taglio = false; Suoni.nota(300, .1, 'square', .03, 620); }
        else if (!io.terra && io.salti > 0) { io.salti--; io.vy = SALTO2 * (1 + turbo * .1); io.buffer = 0; io.taglio = false; io.schianto = 0; io.sospeso = 0; io.sq = -.5; io.sqv = 0; io.spin = SPIN; for (let k = 0; k < 5; k++) particelle.push({ x: io.x + (k - 2) * 2, y: io.y, vx: (k - 2) * 12, vy: 50 + Math.random() * 30, t: 0, vita: .3, colore: k % 2 ? CY : '#5B8CFF' }); Suoni.nota(420, .09, 'square', .028, 840); }
      }
      if (!io.terra && !tasti.salto && !io.taglio && io.vy < -60) { io.vy += (-60 - io.vy) * Math.min(1, dt * 24); if (io.vy > -62) io.taglio = true; }      // salto lasciato presto: sale meno (frenato in un attimo, non tagliato di netto)
      const prima = io.y; io.x = limita(nx, SX + 6, DX - 6);
      if (!io.terra) {
        if (io.schianto) { if (io.sospeso > 0) { io.sospeso -= dt; io.vy = 0; if (io.sospeso <= 0) io.vy = 260; } else io.vy = Math.min(SCHIANTO, io.vy + 1400 * dt); }
        else io.vy = Math.min(CADUTA, io.vy + (io.vy < 0 ? GRAV : GRAV_GIU) * (tasti.salto && Math.abs(io.vy) < 20 ? .6 : 1) * dt);      // in cima al salto, se lo si tiene, si resta su un attimo di piu'
        io.y += io.vy * dt;
        if (io.vy >= 0) { const a = appoggio(io.x, prima, io.y); if (a) { const urto = io.vy; io.y = a.y; io.vy = 0; io.terra = true; io.piatta = a.piatta || null; atterra(urto, a.y - io.picco); } }
        io.tScia -= dt; if (io.tScia <= 0) { io.tScia = .05; io.scie.unshift({ x: io.x, y: io.y }); io.scie.length = Math.min(io.scie.length, 2); }
      } else {
        io.scie.length = 0;
        if (io.piatta) { const q = io.piatta; if (Math.abs(io.x - q.x) > q.w / 2 + 3) { io.piatta = null; const sotto = sulPiano(io.x, io.y, 2.5); if (sotto) io.y = sotto.y; else { io.terra = false; io.vy = 0; } } else io.y = q.y; }
        else if (!sulPiano(io.x, io.y)) { io.terra = false; io.vy = 0; }
      }
      if (io.terra && !io.piatta && !arena) { const q = sulPiano(io.x, io.y); if (q && q.i > io.massimo) { st.piani += q.i - io.massimo; punti(50 * (q.i - io.massimo)); io.massimo = q.i; } }
      if (io.terra) {      // la polvere dei passi; e frenando di colpo (si tiene l'altra direzione) la sonda sbanda
        if (sx && io.vx * sx < -30) { if (!io.sbanda) { io.sbanda = true; Suoni.fruscio(.07, .02, 2200); } io.tPolvere -= dt; if (io.tPolvere <= 0) { io.tPolvere = .05; polvere(io.x + Math.sign(io.vx) * 3, io.y, 1, 20, Math.sign(io.vx)); } }
        else { io.sbanda = false; if (sx && Math.abs(io.vx) > 40) { io.tPolvere -= dt; if (io.tPolvere <= 0) { io.tPolvere = .15; polvere(io.x - io.dir * 4, io.y, 1, 10, -io.dir); } } }
        io.picco = io.yBase = io.y; io.combo = 0;
      } else io.picco = Math.min(io.picco, io.y);
    }
    // si tocca terra: quanto ci si schiaccia dipende da quanto forte si arriva; da in alto, la polvere e un colpo sordo
    function atterra(urto, alto) {
      io.combo = 0; io.sbanda = false; io.picco = io.y; if (io.piatta) { io.piatta.sq = Math.min(1, .3 + urto / 300); io.piatta.sqv = 0; }
      if (io.schianto) { io.schianto = 0; io.sospeso = 0; return ondaUrto(); }
      if (urto > 40) { io.sq = Math.min(.8, (urto - 40) / 300); io.sqv = 0; }
      if (alto > 6) polvere(io.x, io.y, alto > 44 ? 7 : 3, alto > 44 ? 34 : 20);
      if (alto > 44) { st.scossa = ridotto() ? 0 : Math.max(st.scossa, .07); Suoni.nota(95, .07, 'triangle', .04, 60); }
    }
    // lo schianto a terra: l'onda d'urto travolge i germi dello stesso piano li' vicino; quelli che non si possono schiacciare vengono spinti via
    function ondaUrto() {
      const px = io.x, py = io.y; io.sq = 1; io.sqv = 0; st.fermo = Math.max(st.fermo, .06); st.scossa = ridotto() ? 0 : Math.max(st.scossa, .2);
      polvere(px, py, 12, 70); particelle.push({ anello: true, x: px, y: py, t: 0, vita: .28 });
      Suoni.nota(120, .14, 'square', .05, 45); Suoni.fruscio(.14, .07, 380);
      for (let k = nemici.length - 1; k >= 0; k--) {
        const e = nemici[k]; if (e.tipo === 'vola' || e.tipo === 'virus' || Math.abs(e.y - py) > 8 || Math.abs(e.x - px) > 28) continue;
        if (e.stompa) uccidi(e, k, 'schianto'); else { e.dir = e.x < px ? -1 : 1; e.x = limita(e.x + e.dir * 8, SX + 5, DX - 5); }
      }
    }
    function colpo(da) {
      if (io.inv > 0 || io.scatto > 0 || st.stella > 0 || st.fase !== 'gioco') return false;
      io.schianto = 0; io.sospeso = 0; io.combo = 0; io.sq = .6; io.sqv = 0; io.lean = da * .3; io.spin = 0;
      if (io.scudo) { io.scudo = false; io.inv = 1.2; st.fermo = .05; avviso('LO SCUDO HA TENUTO', CY); sfera(io.x, io.y - 8, CY, 10); Suoni.nota(880, .09, 'triangle', .05); io.vy = -60; io.terra = false; io.scala = null; io.piatta = null; io.spinta = da * 50; return true; }
      st.cuori--; io.inv = 1.7; st.scossa = ridotto() ? 0 : .22; st.fermo = .09; st.lampo = ridotto() ? 0 : .16; sfera(io.x, io.y - 8, '#FFFFFF', 8); Suoni.fruscio(.16, .08, 500); Suoni.nota(160, .18, 'sawtooth', .045, 60);
      if (st.cuori <= 0) { morte(); return true; }
      io.scala = null; io.terra = false; io.piatta = null; io.vy = -70; io.spinta = da * 60; return true;
    }
    const mareaVera = () => st.marea - st.onda;
    function bagno() {
      const m = mareaVera(), asciutto = io.inv > 0 || st.stella > 0; sfera(io.x, m, z.M[1], 12, 55); Suoni.fruscio(.25, .08, 300);
      if (!asciutto) { if (io.scudo) io.scudo = false; else { st.cuori--; st.scossa = ridotto() ? 0 : .22; if (st.cuori <= 0) return morte(); } }
      const sopra_ = L.piani.filter(p => p.y < m - 22), p = sopra_.length ? sopra_[0] : L.cima;
      let px = limita(io.x, p.x0 + 8, p.x1 - 8); if (nelBuco(p, px)) px = p.buchi[0][0] - 6;
      io.x = px; io.y = p.y; io.vx = io.vy = 0; io.terra = true; io.scala = null; io.piatta = null; io.inv = 2.4; io.spinta = 0; io.scatto = 0; st.tregua = 2.8;
      avviso(z.marea + ' È SALITO FIN QUI', z.M[1]);
    }

    /* ---------- piattaforme, molle, gocce, cristalli, tratti elettrici ---------- */
    function piattaforme(dt) {
      // il globulo va da ya a yb e torna, rallentando agli estremi (un coseno), con una pausa in cima e in fondo; p.sq: il tonfo di chi ci atterra
      L.piatte.forEach(p => {
        p.sqv = (p.sqv || 0) + (-(p.sq || 0) * 200 - (p.sqv || 0) * 12) * dt; p.sq = (p.sq || 0) + p.sqv * dt;
        const corsa = Math.max(1, p.yb - p.ya);
        if (p.u == null) p.u = Math.acos(limita(1 - 2 * (p.y - p.ya) / corsa, -1, 1)) / Math.PI;
        if (p.ferma > 0) { p.ferma -= dt; return; }
        p.u += p.verso * p.v * dt / corsa;
        if (p.u <= 0) { p.u = 0; p.verso = 1; p.ferma = 1.1; } else if (p.u >= 1) { p.u = 1; p.verso = -1; p.ferma = .9; }
        p.y = p.ya + corsa * (1 - Math.cos(Math.PI * p.u)) / 2;
      });
    }
    function trappole(dt) {
      const lento = st.gelo > 0 ? .35 : 1;
      L.molle.forEach(m => { m.t = Math.max(0, m.t - dt); if (io.terra && !io.scala && Math.abs(io.y - m.y) < 1 && Math.abs(io.x - m.x) < 6) { m.t = .3; io.vy = -192; io.terra = false; io.piatta = null; io.salti = 1; io.taglio = true; io.coyote = 0; io.sq = -.8; io.sqv = 0; polvere(m.x, m.y, 4, 24); Suoni.nota(260, .14, 'square', .035, 900); } });
      L.gocce.forEach(g => {
        g.t += dt * lento;
        if (g.y < 0) { if (g.t >= g.T) g.y = g.y0; }
        else { g.y += 95 * dt * lento; if (g.y >= g.y1) { sfera(g.x, g.y1 - 1, z.M[1], 4, 24); g.y = -1; g.t = 0; } else if (Math.abs(io.x - g.x) < 4.5 && g.y > io.y - 14 && g.y < io.y + 1 && colpo(io.x < g.x ? -1 : 1)) { g.y = -1; g.t = 0; } }
      });
      L.spine.forEach(s => { if (!io.scala && Math.abs(io.x - s.x) < 5.5 && io.y > s.y - 5 && io.y <= s.y + 1) colpo(io.x < s.x ? -1 : 1); });
      L.lampi.forEach(l => { l.t += dt * lento; const f = l.t % l.T; l.acceso = f > l.T - 1; l.avvisa = !l.acceso && f > l.T - 1.6; if (l.acceso && io.terra && Math.abs(io.y - l.y) < 1 && io.x > l.x0 - 2 && io.x < l.x1 + 2) colpo(io.x < (l.x0 + l.x1) / 2 ? -1 : 1); });
    }

    /* ---------- i germi ---------- */
    function lancia() {
      if (nemici.filter(e => e.lanciato).length >= 9) return;
      const volante = z.lancia === 'vola' || ((zi === 6 || zi === 9) && rnd() < .3), febbre = st.evento && st.evento.tipo === 'febbre' ? 1.3 : 1;
      const v = ((z.pelle === 'scarica' ? 56 : z.pelle === 'sasso' ? 30 : z.pelle === 'placca' ? 34 : 37) + zi * 1.2 + st.giro * 6) * febbre;
      if (volante) nemici.push({ tipo: 'vola', lanciato: true, x: capo.x - 14, y: capo.y - 16, vx: -(12 + rnd() * 18), t: rnd() * 6, eta: 0, stompa: true, w: 9, h: 9 });
      else nemici.push({ tipo: 'rotola', lanciato: true, x: capo.x - 19, y: capo.y, dir: -1, v, vy: 0, stato: 'piano', p: L.N - 1, viste: {}, eta: 0, saltato: false, stompa: z.pelle !== 'sasso' && z.pelle !== 'scarica', w: 11, h: 9 });
      Suoni.nota(140, .12, 'square', .02, 90);
    }
    // un germe preso: resta un attimo la sua sagoma schiacciata; saltandoci sopra (o con lo schianto) parte il combo, che moltiplica i punti
    // finche' non si tocca terra, e la nota sale a ogni germe
    function uccidi(e, k, come) {
      nemici.splice(k, 1); sfera(e.x, e.y - 5, z.K[2], 8, 46); sfera(e.x, e.y - 5, z.K[3], 4, 30);
      const fig = GERMI[e.sfera ? 'rotola' : e.tipo] || GERMI.rotola, q = (e.dir > 0 ? fig.s : fig.d)[0];
      particelle.push({ schiaccia: q, x: e.x, y: e.tipo === 'vola' || e.tipo === 'virus' ? e.y + (q.height >> 1) : e.y, t: 0, vita: .32 });
      let v = come === 'salto' ? 100 : come === 'schianto' ? 120 : 60, f = come === 'scatto' ? 520 : 660;
      if (come !== 'scatto') {
        io.combo = (io.combo || 0) + 1; v *= Math.min(io.combo, 5); f *= Math.pow(2, Math.min(io.combo - 1, 10) / 6); st.fermo = Math.max(st.fermo, .05);
        if (io.combo > 1) particelle.push({ x: e.x, y: e.y - 26, testo: 'COMBO X' + io.combo, t: 0, vita: .9, colore: '#FFE38A' });
      }
      punti(v, e.x, e.y - 16, z.K[3]); Suoni.nota(f, .07, 'square', .035, f * 1.5);
      if (!arena && rnd() < .1) cadenti.push({ tipo: bonusACaso(rnd), x: e.x, y: e.y - 8, vy: -60, t: 9 });
    }
    // un germe che cambia verso si gira come una carta (e.giro: quanto manca alla fine della svolta)
    const gira = (e, d) => { if (d && d !== e.dir) { e.dir = d; e.giro = .14; } };
    function germiPasso(dt) {
      const lento = (st.gelo > 0 ? .35 : 1) * (st.evento && st.evento.tipo === 'febbre' ? 1.3 : 1), dn = dt * lento, scendi = z.pelle === 'scarica' ? .5 : .3, m = mareaVera();
      for (let k = nemici.length - 1; k >= 0; k--) {
        const e = nemici[k]; e.eta += dt; let via = false, volante = false; if (e.giro > 0) e.giro = Math.max(0, e.giro - dt); if (e.tonfo > 0) e.tonfo = Math.max(0, e.tonfo - dt);
        if (e.tipo === 'vola') {
          volante = true; e.t += dn; e.x += (e.vx + st.vento * .8) * dn; e.y += (15 + 11 * Math.sin(e.t * 2.6)) * dn;
          if (e.x < SX + 6 && e.vx < 0) e.vx = -e.vx; if (e.x > DX - 6 && e.vx > 0) e.vx = -e.vx;
          via = e.y > m + 2 || e.eta > 26;
        } else if (e.tipo === 'virus') {
          volante = true; const a = Math.atan2(io.y - 7 - e.y, io.x - e.x); e.x += Math.cos(a) * e.v * dn; e.y += (Math.sin(a) * e.v + Math.sin(e.eta * 3) * 7) * dn; gira(e, io.x < e.x - 2 ? -1 : io.x > e.x + 2 ? 1 : e.dir); via = e.eta > 30;
        } else if (e.tipo === 'ronda' || (e.tipo === 'zecca' && e.stato === 'terra')) {
          // sul bordo si ferma un attimo a guardare, poi si gira e riparte piano
          const p = L.piani[e.p];
          if (e.pausa > 0) { e.pausa -= dn; if (e.pausa <= 0) { gira(e, -e.dir); e.x += e.dir * 1.5; e.avvio = 0; } }
          else {
            e.avvio = Math.min(1, (e.avvio == null ? 1 : e.avvio) + dn * 4); e.x += (e.dir * e.v * (.35 + .65 * e.avvio) * (1 + .22 * Math.sin(e.eta * 18)) + p.nastro) * dn; const av = e.x + e.dir * 5;      // a passi: piu' veloce a meta' passo
            if (av < p.x0 + 2 || av > p.x1 - 2 || nelBuco(p, av) || L.spine.some(s => s.piano === e.p && Math.abs(s.x - av) < 5)) { e.x -= e.dir * .5; e.pausa = .24 + ((e.eta * 7.13) % 1) * .14; }
          }
        } else if (e.tipo === 'pulce') {
          const p = L.piani[e.p];
          if (e.suolo) { e.t -= dn; if (e.t <= 0) { e.suolo = false; e.vy = -95; if (Math.abs(io.y - e.y) < 30) gira(e, io.x < e.x ? -1 : 1); } }
          else { e.vy += 330 * dn; e.y += e.vy * dn; let nx = e.x + e.dir * 26 * dn; if (nx < p.x0 + 4 || nx > p.x1 - 4 || nelBuco(p, nx)) { gira(e, -e.dir); nx = e.x; } e.x = nx; if (e.y >= p.y) { e.y = p.y; e.suolo = true; e.t = .5 + rnd() * .7; e.tonfo = .14; } }
        } else if (e.tipo === 'sputa') {
          e.t -= dn; e.bocca = Math.max(0, e.bocca - dt); if (Math.abs(io.y - e.y) < 46) gira(e, io.x < e.x ? -1 : 1);
          if (e.t <= 0) { e.t = Math.max(1.5, 2.6 - zi * .06) + rnd() * 1.2; if (Math.abs(io.y - e.y) < 46 && Math.abs(io.x - e.x) < 110) { e.bocca = .3; colpi.push({ x: e.x + e.dir * 6, y: e.y - 5, vx: e.dir * (48 + zi * 2), vy: 0, r: 2.5, vita: 2.6, tipo: 'spora' }); Suoni.nota(240, .06, 'square', .02, 140); } }
        } else if (e.tipo === 'zecca') {
          if (e.stato === 'appesa') { if (Math.abs(io.x - e.x) < 9 && io.y > e.y && io.y < e.y + 36) { e.stato = 'trema'; e.t = .45; } }
          else if (e.stato === 'trema') { e.t -= dt; if (e.t <= 0) { e.stato = 'cade'; e.vy = 40; } }
          else { e.vy += 420 * dn; e.y += e.vy * dn; const p = L.piani[e.p]; if (e.y >= p.y) { e.y = p.y; e.stato = 'terra'; e.stompa = true; gira(e, io.x < e.x ? -1 : 1); e.tonfo = .14; } }
        } else if (e.stato === 'piano') {
          const p = L.piani[e.p], dx = (e.dir * e.v + p.nastro * .6) * dn; e.x += dx; e.rot = (e.rot || 0) + dx / 5.5;      // rotola davvero
          L.scale.forEach((s, n) => { if (s.da === e.p - 1 && !e.viste[n] && Math.abs(s.x - e.x) < 1.6) { e.viste[n] = 1; if (rnd() < scendi) { e.stato = 'scala'; e.s = s; e.x = s.x; } } });
          if (e.stato === 'piano' && (e.x < p.x0 - 2 || e.x > p.x1 + 2 || nelBuco(p, e.x))) { e.stato = 'cade'; e.vy = 0; }
          if (e.x < SX + 5) { e.x = SX + 5; gira(e, 1); } else if (e.x > DX - 5) { e.x = DX - 5; gira(e, -1); }
        } else if (e.stato === 'scala') {
          e.y += 30 * dn; e.rot = (e.rot || 0) + 30 * dn / 5.5; if (e.y >= e.s.y1) { e.y = e.s.y1; e.stato = 'piano'; e.p = e.s.da; e.viste = {}; gira(e, L.piani[e.p].vuotoSx ? -1 : 1); e.tonfo = .1; }
        } else {
          const prima = e.y; e.vy = Math.min(230, e.vy + GRAV * dn); e.y += e.vy * dn;
          const p = L.piani.find(q => (arena || q.i < e.p) && q.y >= prima && q.y <= e.y && e.x >= q.x0 - 2 && e.x <= q.x1 + 2 && !nelBuco(q, e.x));
          if (p) { e.y = p.y; e.stato = 'piano'; e.p = L.piani.indexOf(p); e.viste = {}; gira(e, arena ? (io.x < e.x ? -1 : 1) : p.vuotoSx ? -1 : 1); e.tonfo = .14; }
        }
        if (!volante) via = e.y > m + 3 || e.y > L.alto + 20;
        if (e.vita != null) { e.vita -= dt; if (e.vita <= 0) via = true; }
        if (via) { if (e.y <= m + 6) sfera(e.x, Math.min(e.y, m), z.M[1], 5, 30); nemici.splice(k, 1); continue; }
        // la sonda: cadergli sopra lo schiaccia, lo scatto lo travolge, toccarlo fa male; saltarlo vale punti
        const su = volante ? e.y - 4.5 : e.y - e.h, giu = volante ? e.y + 4.5 : e.y, dx = Math.abs(io.x - e.x);
        if (dx < e.w / 2 + 3.5 && io.y > su + 1 && io.y - 13 < giu) {
          if (st.stella > 0 || (io.scatto > 0 && e.stompa)) { uccidi(e, k, 'scatto'); continue; }
          // (cadendo forte, a pochi fotogrammi al secondo, i piedi possono passare oltre la testa del germe in un passo solo: conta da dove si veniva)
          if (e.stompa && !io.terra && !io.scala && io.vy > 25 && (io.y < su + 7 || io.y - io.vy * dt < su + 3)) { const forte = !!io.schianto; uccidi(e, k, forte ? 'schianto' : 'salto'); io.schianto = 0; io.sospeso = 0; io.vy = forte ? -150 : tasti.salto ? -122 : -88; io.salti = 1; io.taglio = true; io.scattoAria = false; io.sq = -.5; io.sqv = 0; continue; }
          colpo(io.x < e.x ? -1 : 1);
        } else if (e.tipo === 'rotola' && !e.saltato && !io.terra && !io.scala && dx < 4 && io.y < e.y - 6 && io.y > e.y - 30) { e.saltato = true; punti(50, e.x, e.y - 16, z.K[3]); Suoni.nota(880, .06, 'square', .025); }
      }
    }
    // i colpi (spore, schegge) e i pericoli a forma di riga, cerchio o rettangolo, che i capi annunciano prima
    function colpiPasso(dt) {
      const dn = dt * (st.gelo > 0 ? .35 : 1);
      for (let k = colpi.length - 1; k >= 0; k--) {
        const o = colpi[k]; if (o.ay) o.vy += o.ay * dn; o.x += o.vx * dn; o.y += o.vy * dn; o.vita -= dn;
        if (o.salti > 0 && o.vy > 0) { const p = appoggioDi(o.x, o.y - o.vy * dn, o.y); if (p != null) { o.y = p; o.vy = -o.vy * .62; o.salti--; } }
        if (o.vita <= 0 || o.x < SX + 1 || o.x > DX - 1 || o.y > L.alto || o.y < -20) { colpi.splice(k, 1); continue; }
        const cx = limita(o.x, io.x - 4, io.x + 4), cy = limita(o.y, io.y - 13, io.y);
        if (Math.hypot(o.x - cx, o.y - cy) < o.r && colpo(io.x < o.x ? -1 : 1)) colpi.splice(k, 1);
      }
      for (let k = pericoli.length - 1; k >= 0; k--) {
        const o = pericoli[k];
        if (o.attesa > 0) { o.attesa -= dt; continue; }
        if (o.fa) o.fa(o, dn); o.x += (o.vx || 0) * dn; o.y += (o.vy || 0) * dn; o.vita -= dn; if (o.vita <= 0) { pericoli.splice(k, 1); continue; }
        if (o.alleato) continue;
        let preso = false;
        if (o.forma === 'rett') preso = Math.abs(io.x - o.x) < o.w / 2 + 4 && io.y > o.y - o.h / 2 && io.y - 13 < o.y + o.h / 2;
        else if (o.forma === 'cerchio') { const cx = limita(o.x, io.x - 4, io.x + 4), cy = limita(o.y, io.y - 13, io.y); preso = Math.hypot(o.x - cx, o.y - cy) < o.r; }
        else { const dx = o.x2 - o.x1, dy = o.y2 - o.y1, l2 = dx * dx + dy * dy || 1, u = limita(((io.x - o.x1) * dx + (io.y - 7 - o.y1) * dy) / l2, 0, 1); preso = Math.hypot(io.x - o.x1 - u * dx, io.y - 7 - o.y1 - u * dy) < (o.sp || 2) + 5; }
        if (preso) colpo(io.x < (o.forma === 'linea' ? (o.x1 + o.x2) / 2 : o.x) ? -1 : 1);
      }
      for (let k = segni.length - 1; k >= 0; k--) { segni[k].t -= dt; if (segni[k].t <= 0) segni.splice(k, 1); }
    }
    const appoggioDi = (px, prima, dopo) => { let y = null; L.piani.forEach(p => { if (p.y >= prima && p.y <= dopo && px >= p.x0 - 2 && px <= p.x1 + 2 && !nelBuco(p, px) && (y == null || p.y < y)) y = p.y; }); return y; };

    /* ---------- il capo che lancia dalla cima (nei cinque livelli), le scintille, i bonus ---------- */
    function capoPasso(dt) {
      if (!capo) return;
      if (!capo.vivo) { capo.scoppia = Math.max(0, capo.scoppia - dt); capo.fuga += dt; return; }
      capo.urla = Math.max(0, capo.urla - dt); capo.lampo = Math.max(0, capo.lampo - dt);
      const ogni = Math.max(1.3, (4.3 - zi * .2 - nel * .12 - st.giro * .5) * (capo.vita < 3 ? .8 : 1)) / (st.evento && st.evento.tipo === 'febbre' ? 1.3 : 1);
      capo.carica += dt * (st.gelo > 0 ? .35 : 1) / ogni;
      if (capo.carica >= 1) { capo.carica = 0; capo.urla = .4; lancia(); }
      // toccarlo non fa male: traballa e basta
      capo.tocco = Math.max(0, (capo.tocco || 0) - dt);
      if (Math.abs(io.x - capo.x) < 17 && io.y > capo.y - 30 && io.y < capo.y + 6 && !capo.tocco) { capo.tocco = .45; Suoni.nota(300, .07, 'triangle', .025, 200); }
    }
    function prendiBonus(tipo, px, py) {
      sfera(px, py, SEGNI_BONUS[tipo][1], 10, 44); Suoni.nota(660, .08, 'square', .035); Suoni.nota(990, .12, 'square', .035, 0, .08); punti(50);
      if (tipo === 'scudo') io.scudo = true; else if (tipo === 'calamita') st.calamita = 10; else if (tipo === 'turbo') st.turbo = 8; else if (tipo === 'gelo') st.gelo = 6; else if (tipo === 'stella') st.stella = 6; else if (tipo === 'doppio') st.doppio = 12;
      else if (tipo === 'cuore') { if (st.cuori < CUORI_MAX) st.cuori++; else punti(200, px, py - 10, '#FF9CC8'); }
      else if (tipo === 'bomba') { nemici.forEach(e => { sfera(e.x, e.y - 4, z.K[2], 6, 40); punti(40); }); nemici = nemici.filter(e => e.tipo === 'zecca' && e.stato === 'appesa'); colpi = []; st.scossa = ridotto() ? 0 : .25; Suoni.fruscio(.3, .09, 240); }
      avviso(NOMI_BONUS[tipo], SEGNI_BONUS[tipo][1]);
    }
    function raccogli(dt) {
      const calamita = st.calamita > 0;
      L.scintille.forEach(s => {
        if (s.presa) return;
        if (calamita) { const d = Math.hypot(io.x - s.x, io.y - 8 - s.y); if (d < 46) { s.x += (io.x - s.x) / d * 110 * dt; s.y += (io.y - 8 - s.y) / d * 110 * dt; } }
        if (Math.abs(io.x - s.x) < 7 && Math.abs(io.y - 8 - s.y) < 9) scintilla(s);
      });
      for (let k = cadenti.length - 1; k >= 0; k--) {
        const c = cadenti[k]; c.t -= dt; c.vy = Math.min(120, c.vy + 300 * dt); const prima = c.y; c.y += c.vy * dt;
        const y = c.vy > 0 ? appoggioDi(c.x, prima + 5, c.y + 5) : null; if (y != null) { c.y = y - 5; c.vy = c.tipo === 'scintilla' ? -40 : 0; }
        if (c.t <= 0 || c.y > mareaVera()) { cadenti.splice(k, 1); continue; }
        if (Math.abs(io.x - c.x) < 8 && Math.abs(io.y - 8 - c.y) < 10) { cadenti.splice(k, 1); if (c.tipo === 'scintilla') scintilla(c); else prendiBonus(c.tipo, c.x, c.y); }
      }
      L.premi.forEach(b => { if (!b.presa && Math.abs(io.x - b.x) < 8 && Math.abs(io.y - 8 - b.y) < 11) { b.presa = true; prendiBonus(b.tipo, b.x, b.y); } });
      L.capsule.forEach(c => {
        if (c.presa || Math.abs(io.x - c.x) > 8 || Math.abs(io.y - 8 - c.y) > 10) return;
        c.presa = true; punti(100); sfera(c.x, c.y, '#FFFFFF', 8, 36); Suoni.nota(740, .08, 'square', .035); Suoni.nota(1100, .12, 'square', .035, 0, .08);
        if (boss) { particelle.push({ razzo: true, x: c.x, y: c.y, t: 0, vita: .35, x0: c.x, y0: c.y }); return; }
        if (!capo.vivo) return; capo.vita--; capo.lampo = .5;
        if (capo.vita <= 0) {
          capo.vivo = false; capo.scoppia = 1.1; capo.fuga = 0; punti(300); sfera(capo.x, capo.y - 14, z.K[2], 18, 70);
          nemici.forEach(e => sfera(e.x, e.y - 4, z.K[2], 5, 30)); nemici = []; colpi = []; L.corda.visibile = true; st.scossa = ridotto() ? 0 : .3;
          avviso(z.capo + ' SCAPPA! ESCI DALLA CORDA', z.C[6]); [392, 523, 659, 784].forEach((f, i) => Suoni.nota(f, .12, 'square', .035, 0, i * .09));
        } else avviso(z.capo + ': ANCORA ' + capo.vita, z.K[3]);
      });
      if (boss) L.capsule = L.capsule.filter(c => !c.presa && (c.t == null || (c.t -= dt) > 0));
    }
    function scintilla(s) {
      s.presa = true; st.scintille++; punti(10); sfera(s.x, s.y, CY, 4, 22);
      st.catena = st.t - st.tCatena < .8 ? Math.min(st.catena + 1, 12) : 0; st.tCatena = st.t; const fc = 1200 * Math.pow(2, st.catena / 12); Suoni.nota(fc, .05, 'triangle', .03, fc * 1.42);      // prese una dopo l'altra, la nota sale
      if (st.scintille % 25 === 0) { if (st.cuori < CUORI_MAX) { st.cuori++; avviso('+1 VITA', '#FF9CC8'); } else punti(200); Suoni.nota(660, .1, 'square', .03); Suoni.nota(990, .16, 'square', .03, 0, .1); }
    }
    function mareaPasso(dt) {
      if (arena && !(boss && boss.marea)) { st.marea = L.alto + 40; return; }
      st.tregua = Math.max(0, st.tregua - dt);
      const febbre = st.evento && st.evento.tipo === 'febbre' ? 1.6 : 1;
      if (arena) st.marea += limita(boss.marea - st.marea, -14 * dt, 14 * dt);
      else {
        if (st.tregua <= 0 && capo.vivo && st.gelo <= 0) st.marea -= (2.6 + zi * .22 + nel * .1 + st.giro * .5) * febbre * limita((st.marea - io.y) / 90, .6, 1.7) * dt;      // sale piu' in fretta quando la sonda e' lontana, rallenta quando le e' addosso
        st.marea = Math.max(st.marea, L.cima.y + 13);
      }
      const m = mareaVera(); if (io.y > m + 4 && !io.scala) bagno(); else if (io.y > m + 9) bagno();
    }

    /* ---------- gli eventi: ogni tanto succede qualcosa ---------- */
    function eventi(dt) {
      st.gelo = Math.max(0, st.gelo - dt); st.turbo = Math.max(0, st.turbo - dt); st.calamita = Math.max(0, st.calamita - dt); st.stella = Math.max(0, st.stella - dt); st.doppio = Math.max(0, st.doppio - dt);
      if (z.tratti.vento) { st.tVento += dt; const c = st.tVento % 7; st.vento = c > 4.2 ? (Math.floor(st.tVento / 7) % 2 ? -1 : 1) * z.tratti.vento * Math.min(1, (c - 4.2) * 3, (7 - c) * 3) : 0; }
      const ev = st.evento;
      if (!ev) {
        st.onda = Math.max(0, st.onda - 14 * dt);
        if (arena || opz.senzaEventi || st.livello < 1 || !capo || !capo.vivo) return;
        st.tEvento -= dt; if (st.tEvento > 0) return;
        let n = rnd() * EVENTI.reduce((a, e) => a + e[1], 0), scelto = EVENTI[0]; for (const e of EVENTI) { n -= e[1]; if (n <= 0) { scelto = e; break; } }
        return evento(scelto[0]);
      }
      ev.t -= dt; ev.eta += dt;
      if (ev.tipo === 'singhiozzo') { if (ev.eta > ev.prossimo) { ev.prossimo += 1.15; st.scossa = ridotto() ? 0 : .3; Suoni.nota(200, .12, 'square', .04, 420); if (io.terra && !io.scala) { io.vy = -78; io.terra = false; io.piatta = null; io.taglio = true; } nemici.forEach(e => { if (e.tipo === 'pulce' && e.suolo) { e.suolo = false; e.vy = -80; } }); } }
      else if (ev.tipo === 'pioggia') { if (ev.eta > ev.prossimo) { ev.prossimo += .22; cadenti.push({ tipo: 'scintilla', x: SX + 8 + rnd() * (DX - SX - 16), y: st.cam - 6, vy: 30, t: 7 }); } }
      else if (ev.tipo === 'ondata') { const u = ev.eta; st.onda = u < 1.5 ? 0 : u < 2.7 ? 30 * (u - 1.5) / 1.2 : Math.max(0, 30 - (u - 2.7) * 14); }
      else if (ev.tipo === 'alleati') { if (ev.eta > ev.prossimo && ev.prossimo < 4) { ev.prossimo += 1.6; const p = sulPiano(io.x, io.y, 30) || L.piani[Math.min(L.N - 1, io.massimo)], da = rnd() < .5 ? -1 : 1; pericoli.push({ alleato: true, forma: 'cerchio', x: da < 0 ? p.x0 + 2 : p.x1 - 2, y: p.y - 6, r: 6, vx: -da * 46, vita: 3.2, piano: p }); } }
      if (ev.t <= 0) { st.evento = null; st.tEvento = 17 + rnd() * 13; }
    }
    function evento(tipo) {
      const e = EVENTI.find(v => v[0] === tipo); if (!e) return;
      st.evento = { tipo, t: e[2], eta: 0, prossimo: tipo === 'singhiozzo' ? .5 : 0 }; avviso(e[3], tipo === 'pioggia' || tipo === 'alleati' ? CY : '#FF9CC8');
      Suoni.nota(tipo === 'pioggia' || tipo === 'alleati' ? 784 : 196, .2, 'square', .035, tipo === 'pioggia' || tipo === 'alleati' ? 1175 : 147);
    }
    // i globuli bianchi alleati rotolano lungo un piano e si mangiano i germi
    function alleati() {
      pericoli.forEach(o => { if (!o.alleato) return; for (let k = nemici.length - 1; k >= 0; k--) { const e = nemici[k]; if (Math.abs(e.x - o.x) < 9 && Math.abs(e.y - 5 - o.y) < 12) { nemici.splice(k, 1); sfera(e.x, e.y - 4, z.K[2], 6, 36); punti(30, e.x, e.y - 14, CY); } } });
    }

    /* ---------- fine del livello, fine della partita ---------- */
    function fuori() {
      const vinto = arena, premio = { cuori: st.cuori * (vinto ? 100 : 40), livello: vinto ? 1000 + zi * 300 : 150 + nel * 30 + zi * 20 + st.giro * 200, capo: vinto };
      st.punti += premio.cuori + premio.livello; st.livelli++; st.premio = premio;
      if (vinto) { st.capi++; st.zonaVinta = zi; st.salvata = false; cambia(s => { s.zona = Math.max(s.zona, Math.min(ZONE.length - 1, zi + 1)); s.capi = Math.max(s.capi, zi + 1); }); }
      st.fase = 'fuori'; st.tFase = 0; io.scala = null; [523, 659, 784, 1047, 1319].forEach((f, i) => Suoni.nota(f, .14, 'square', .035, 0, i * .1));
      voce.textContent = (vinto ? z.capo + ' è sconfitto: zona superata. ' : 'Livello superato. ') + 'Punti: ' + st.punti;
      bottoni([{ nome: 'Avanti', fa: avanti }]);
    }
    function avanti() { if (st.fase !== 'fuori') return; st.livello++; carica(); }
    function morte() {
      Suoni.nota(196, .5, 'sawtooth', .04, 70); st.cuori = 0;
      if (st.salvata || opz.senzaDomanda) return fine();
      st.fase = 'attesa'; bottoni([]);
      domandaSalvavita().then(d => {
        if (st.finita) return; if (!d) return fine();
        const altre = G.mescola(d.altre.filter(buona)).slice(0, 2);
        st.domanda = { d, righe: P.aCapo(P.pulisci(d.q), 110, FT), opz: G.mescola([{ t: d.giusta, ok: true }].concat(altre.map(t => ({ t, ok: false })))).map(o => Object.assign(o, { righe: P.aCapo(P.pulisci(o.t), 104, FT) })), scelta: -1 };
        st.fase = 'domanda'; st.tFase = 0; st.salvata = true; voce.textContent = 'Domanda salvavita: ' + d.q;
        bottoni(st.domanda.opz.map((o, i) => ({ rett: () => postoRisposta(i), nome: 'Risposta ' + (i + 1) + ': ' + o.t, fa: () => rispondi(i) })));
      });
    }
    // dove stanno le tre risposte: in colonna sulla tela verticale, a destra della domanda su quella larga
    const postoRisposta = i => (st.sch.largo ? [(st.sch.w >> 1) + 3, Math.round(st.sch.h / 2) - 64 + i * 43, 118, 40] : [6, 152 + i * 42, 118, 40]);
    function rispondi(i) {
      const q = st.domanda; if (!q || q.scelta >= 0) return; q.scelta = i; const giusta = q.opz[i].ok;
      if (giusta) { Suoni.nota(660, .09, 'square', .035); Suoni.nota(880, .15, 'square', .035, 0, .09); } else Suoni.nota(220, .22, 'sawtooth', .04, 110);
      voce.textContent = giusta ? 'Giusto: si riparte con due vite.' : 'Sbagliato. La risposta era: ' + q.d.giusta;
      bottoni([{ nome: giusta ? 'Riparti' : 'Fine della partita', fa: () => {
        if (!giusta) return fine();
        st.cuori = 2; st.domanda = null; colpi = []; if (!arena) { nemici = nemici.filter(e => !e.lanciato); st.marea = Math.min(L.alto - 6, st.marea + 46); } st.tregua = 3.5; io.inv = 2.6;
        if (io.y > mareaVera() - 20) { const p = L.piani.filter(k => k.y < mareaVera() - 22)[0] || L.cima; io.x = limita(io.x, p.x0 + 8, p.x1 - 8); io.y = p.y; io.terra = true; io.scala = null; io.vy = 0; }
        st.fase = 'gioco'; bottoni([]);
      } }]);
    }
    function fine() {
      if (st.finita) return; st.finita = true; bottoni([]);
      alla({ punti: st.punti, piani: st.piani, livelli: st.livelli, capi: st.capi, zona: z.nome, livello: st.livello, nel, giro: st.giro, scintille: st.scintille, sbagliata: st.domanda && st.domanda.scelta >= 0 && !st.domanda.opz[st.domanda.scelta].ok ? { q: st.domanda.d.q, giusta: st.domanda.d.giusta, cap: st.domanda.d.cap || '', slug: st.domanda.d.slug || '' } : null });
    }
    function pausa(si) {
      if (si && st.fase === 'gioco') { st.fase = 'pausa'; voce.textContent = 'Pausa.'; bottoni([{ x: 25, y: 120, w: 80, h: 21, nome: 'Riprendi', fa: () => pausa(false) }, { x: 25, y: 146, w: 80, h: 21, nome: 'Abbandona la partita', fa: fine }]); }
      else if (!si && st.fase === 'pausa') { st.fase = 'gioco'; bottoni([]); }
    }

    function aggiorna(dt) {
      st.t += dt; st.tFase += dt; st.scossa = Math.max(0, st.scossa - dt); st.lampo = Math.max(0, st.lampo - dt);
      if (st.fermo > 0) { st.fermo = Math.max(0, st.fermo - dt); if (st.fase === 'gioco') return; }      // il colpo ferma tutto per un attimo
      for (let i = st.avvisi.length - 1; i >= 0; i--) { st.avvisi[i].t += dt; if (st.avvisi[i].t > 2.6) st.avvisi.splice(i, 1); }
      for (let i = particelle.length - 1; i >= 0; i--) {
        const p = particelle[i]; p.t += dt;
        if (p.razzo) { const u = Math.min(1, p.t / p.vita), bx = boss ? boss.x : p.x0, by = boss ? boss.y - 14 : p.y0; p.x = p.x0 + (bx - p.x0) * u; p.y = p.y0 + (by - p.y0) * u - Math.sin(u * Math.PI) * 14; if (u >= 1) { particelle.splice(i, 1); if (boss && boss.vivo) ferisci(boss, 1); } continue; }
        if (p.t > p.vita) { particelle.splice(i, 1); continue; }
        if (p.schiaccia || p.anello) continue;
        if (!p.testo) { p.vy += (p.g != null ? p.g : 160) * dt; p.x += p.vx * dt; p.y += p.vy * dt; } else p.y -= 14 * dt;
      }
      if (st.fase === 'fuori' && st.tFase > 5 && !opz.fermo) avanti();
      if (st.fase !== 'gioco') return;
      eventi(dt); piattaforme(dt); muovi(dt); if (st.fase !== 'gioco') return;
      trappole(dt); if (st.fase !== 'gioco') return;
      germiPasso(dt); if (st.fase !== 'gioco') return;
      colpiPasso(dt); alleati(); if (st.fase !== 'gioco') return;
      capoPasso(dt); if (boss) capoGrande(dt); if (st.fase !== 'gioco') return;
      raccogli(dt); mareaPasso(dt);
      const guarda = io.scala ? (tasti.u ? -12 : tasti.g ? 14 : 0) : !io.terra && io.vy > 150 ? 22 : 0;
      st.guarda += (guarda - st.guarda) * Math.min(1, dt * 2.5);
      const w = 8, a = -w * w * (st.cam - camDi()) - 2 * w * (st.camV || 0); st.camV = (st.camV || 0) + a * dt; st.cam += st.camV * dt;      // la telecamera: una molla che parte piano e arriva senza rimbalzi
      const V = st.sch.vista, basso = io.y - V + 16, alto = io.y - 34;      // ma la sonda resta sempre ben dentro la vista
      if (st.cam < basso) { st.cam = basso; st.camV = Math.max(st.camV, 0); } else if (st.cam > alto) { st.cam = alto; st.camV = Math.min(st.camV, 0); }
      st.cam = limita(st.cam, 0, Math.max(0, L.alto - V));
    }

    /* ================= i dieci capi (siamo ancora dentro la partita) =================
       Il sesto livello di ogni zona e' un'arena con il capo e basta. Quasi tutti si feriscono con le capsule: compaiono dopo ogni suo attacco,
       e chi ne prende una la vede partire contro di lui. Alcuni, dopo un tuffo o un salto, restano storditi: allora basta cadergli sopra.
       Ogni attacco e' annunciato (segni rossi tratteggiati). Un capo: x, y (i piedi), vita, stato, t (il tempo nello stato), mem (i suoi appunti).
       Quattro facili (Tenia, Elico, Ameba, Calcolo), tre medi (Polverone, Trombo, Plasmodio), due difficili (Virus, Scarica), uno difficilissimo. */
    const VITE_CAPI = [4, 5, 5, 5, 6, 7, 7, 8, 9, 12];
    function nuovoCapo(i, quale) {
      const vita = VITE_CAPI[i] + quale * 2;
      return { i, nome: ZONE[i].capo, x: 64, y: 20, vita, vitaMax: vita, vivo: true, stato: 'entra', t: 0, n: 0, inv: 0, lampo: 0, urla: 0, debole: false, tocca: true, nascosto: false, scoppia: 0, marea: 0, corazza: 0, grande: i === 9, basso: i === 2 ? 10 : 0, code: [], senza: 0, mem: {} };
    }
    const va = (B, stato) => { B.stato = stato; B.t = 0; };
    const ferito = B => B.vita <= B.vitaMax / 2;
    const dopo = (B, sec, fa) => B.code.push({ t: sec, fa });
    const verso = (B, tx, ty, v, d) => { const dx = tx - B.x, dy = ty - B.y, l = Math.hypot(dx, dy); if (l <= v * d) { B.x = tx; B.y = ty; return true; } B.x += dx / l * v * d; B.y += dy / l * v * d; return false; };
    const sparaB = (px, py, vx, vy, altro) => colpi.push(Object.assign({ x: px, y: py, vx, vy, r: 2.6, vita: 5, tipo: 'spora' }, altro));
    const anelloB = (px, py, n, v, base, salta) => { for (let i = 0; i < n; i++) { if (salta && salta(i)) continue; const a = base + i * Math.PI * 2 / n; sparaB(px, py, Math.cos(a) * v, Math.sin(a) * v); } };
    const pericolo = o => { const p = Object.assign({ vita: 1, attesa: 0, x: 0, y: 0 }, o); pericoli.push(p); return p; };
    const capsula = (px, py, dura, vx) => { if (L.capsule.length < 2) { L.capsule.push({ x: px, y: py, presa: false, t: dura || 7, vx: vx || 0 }); if (boss) boss.senza = 0; } };
    // un posto per la capsula: sopra una mensola (o anche al suolo), lontano dal capo
    function postoCapsula(B, soloMensole) {
      const m = L.piani.filter(p => (soloMensole ? p.mensola : true) && Math.abs((p.x0 + p.x1) / 2 - B.x) > 14), p = m.length ? m[Math.floor(rnd() * m.length)] : L.piani[1] || L.piani[0];
      return [limita(p.x0 + 8 + rnd() * (p.x1 - p.x0 - 16), 14, 116), p.y - 7];
    }
    const livelliArena = () => L.piani.map(p => p.y).filter((y, i, a) => a.indexOf(y) === i);
    function ferisci(B, n) {
      if (!B.vivo) return;
      if (B.corazza > 0) { avviso(B.nome + ' RESISTE!', z.K[3]); Suoni.nota(140, .12, 'square', .04); return; }
      B.vita -= n; B.lampo = .5; B.inv = .8; st.scossa = ridotto() ? 0 : .2; sfera(B.x, B.y - 14, '#FFFFFF', 12, 60); Suoni.nota(180, .16, 'sawtooth', .05, 90); punti(200, B.x, B.y - 44, z.K[3]);
      if (B.vita > 0) return avviso(B.nome + ': ANCORA ' + B.vita, z.K[3]);
      B.vivo = false; B.scoppia = 1.4; B.marea = 0; B.nascosto = false; st.tiro = 0; punti(500, B.x, B.y - 34, z.K[3]); sfera(B.x, B.y - 14, z.K[2], 34, 90); sfera(B.x, B.y - 14, z.K[3], 18, 60);
      nemici.forEach(e => sfera(e.x, e.y - 4, z.K[2], 5, 30)); nemici = []; colpi = []; pericoli = []; segni = []; L.capsule = []; L.corda.visibile = true; st.scossa = ridotto() ? 0 : .5;
      if (st.cuori < CUORI_MAX) st.cuori++;
      avviso(B.nome + ' È SCONFITTO! ESCI DALLA CORDA', z.C[6]); [392, 523, 659, 784, 1047].forEach((f, i) => Suoni.nota(f, .14, 'square', .04, 0, i * .09));
    }
    // il salto con lo schianto (Calcolo e Superbatterio): al tocco partono due onde lungo il suolo, da saltare
    function schianto(B, d, alto, poi) {
      const m = B.mem, u = Math.min(1, B.t / .85); B.x = m.x0 + (m.tx - m.x0) * u; B.y = L.suolo - Math.sin(u * Math.PI) * alto;
      if (u < 1) return;
      B.y = L.suolo; st.scossa = ridotto() ? 0 : .3; Suoni.fruscio(.25, .1, 180); sfera(B.x, L.suolo - 2, z.C[6], 10, 60);
      [-1, 1].forEach(dir => pericolo({ forma: 'rett', onda: true, x: B.x + dir * 18, y: L.suolo - 3, w: 8, h: 7, vx: dir * 95, vita: 1.3 }));
      poi();
    }
    const PASSI = [
      /* ---- TENIA: attraversa l'arena lungo una corsia; ferita, sbuca anche dal pavimento ---- */
      function tenia(B, d) {
        const m = B.mem;
        if (B.stato === 'entra' || B.stato === 'riappare') { B.nascosto = false; if (verso(B, 64, 64, 60, d)) va(B, 'attesa'); }
        else if (B.stato === 'attesa') {
          if (B.t < (ferito(B) ? .8 : 1.2)) return;
          const liv = livelliArena(); m.y = rnd() < .65 ? liv.reduce((a, y) => (Math.abs(y - io.y) < Math.abs(a - io.y) ? y : a), liv[0]) : liv[Math.floor(rnd() * liv.length)]; m.dir = rnd() < .5 ? 1 : -1;
          segni.push({ forma: 'rett', x: 64, y: m.y - 8, w: 114, h: 16, t: .9, freccia: m.dir }); B.urla = .9; va(B, 'avviso');
        } else if (B.stato === 'avviso') {
          verso(B, 64, 10, 90, d); if (B.t < .9) return;
          const v = ferito(B) ? 108 : 82; B.nascosto = true; m.o = pericolo({ forma: 'rett', verme: true, dir: m.dir, x: m.dir > 0 ? -44 : W + 44, y: m.y - 8, w: 78, h: 16, vx: m.dir * v, vita: (W + 170) / v }); va(B, 'passata');
        } else if (B.stato === 'passata') {
          if (m.o.vita > 0) return;
          B.n++; const c = postoCapsula(B, false); capsula(c[0], c[1], 7);
          if (ferito(B) && B.n % 2 === 0) { m.tx = limita(io.x, 16, 114); segni.push({ forma: 'cerchio', x: m.tx, y: L.suolo - 3, r: 9, t: .8 }); va(B, 'tuffo'); } else { B.x = 64; B.y = 6; va(B, 'riappare'); }
        } else if (B.stato === 'tuffo') {
          if (B.t > .8 && !m.su) { m.su = 1; pericolo({ forma: 'rett', colonna: true, x: m.tx, y: L.suolo - 31, w: 12, h: 62, vita: .65 }); st.scossa = ridotto() ? 0 : .2; }
          if (B.t > 1.6) { m.su = 0; B.x = 64; B.y = 6; va(B, 'riappare'); }
        }
      },
      /* ---- ELICO: gocce d'acido dall'alto, poi il tuffo; a terra resta stordito e gli si salta sopra ---- */
      function elico(B, d) {
        const m = B.mem, f = ferito(B);
        if (B.stato === 'entra' || B.stato === 'risale' || B.stato === 'ripresa') { B.debole = false; if (verso(B, 64, 66, 70, d)) { m.k = 0; va(B, 'vola'); } }
        else if (B.stato === 'vola') { B.x = 64 + Math.sin(B.t * 1.4) * 34; if (B.t > 1.7) { m.k = 0; m.tg = 0; va(B, 'gocce'); } }
        else if (B.stato === 'gocce') {
          B.x += limita(io.x - B.x, -34 * d, 34 * d); m.tg -= d;
          if (m.tg <= 0) { m.tg = f ? .26 : .36; m.k++; B.urla = .15; sparaB(B.x + (rnd() - .5) * 10, B.y - 6, limita((io.x - B.x) * .5, -34, 34), 30, { ay: 160, vita: 3, tipo: 'goccia' }); }
          if (m.k >= (f ? 8 : 5)) { m.tx = limita(io.x, 22, 108); segni.push({ forma: 'linea', x1: B.x, y1: B.y - 14, x2: m.tx, y2: L.suolo - 4, t: .8 }); B.urla = .8; va(B, 'mira'); }
        }
        else if (B.stato === 'mira') { if (B.t > .8) va(B, 'tuffo'); }
        else if (B.stato === 'tuffo') { if (verso(B, m.tx, L.suolo, f ? 270 : 230, d)) { st.scossa = ridotto() ? 0 : .25; Suoni.fruscio(.2, .09, 200); B.debole = true; capsula(m.tx < 64 ? 102 : 26, L.suolo - 7, 3.2); va(B, 'stordito'); } }
        else if (B.stato === 'stordito') { if (B.t > (f ? 1.7 : 2.3)) va(B, 'risale'); }
      },
      /* ---- AMEBA: striscia sul fondo, allunga pseudopodi dal pavimento, spruzza piccole amebe che saltano ---- */
      function ameba(B, d) {
        const m = B.mem, f = ferito(B);
        if (B.stato === 'entra') { B.x = 100; B.y = L.suolo; m.k = 0; va(B, 'striscia'); }
        else if (B.stato === 'striscia') {
          B.x = limita(B.x + limita(io.x - B.x, -1, 1) * (f ? 30 : 20) * d, 26, 104);
          if (B.t > 2.2) { if (m.k++ % 2 === 0) { m.xs = [limita(io.x, 14, 116)].concat(f ? [limita(io.x + (rnd() < .5 ? -30 : 30), 14, 116)] : []); m.xs.forEach(px => segni.push({ forma: 'rett', x: px, y: L.suolo - 34, w: 10, h: 68, t: .8 })); B.urla = .8; va(B, 'pseudo'); } else va(B, 'spruzza'); }
        }
        else if (B.stato === 'pseudo') {
          if (B.t > .8 && !m.su) { m.su = 1; m.xs.forEach(px => pericolo({ forma: 'rett', colonna: true, x: px, y: L.suolo - 34, w: 10, h: 68, vita: .7 })); }
          if (B.t > 1.7) { m.su = 0; const c = postoCapsula(B, true); capsula(c[0], c[1], 6); va(B, 'striscia'); }
        }
        else if (B.stato === 'spruzza') { B.urla = .5; for (let k = 0; k < (f ? 3 : 2); k++) nuovoNemico('pulce', limita(B.x + (k - 1) * 12, 14, 116), 0, { suolo: false, vy: -110 - k * 12, dir: k % 2 ? 1 : -1, vita: 9 }); va(B, 'striscia'); }
      },
      /* ---- CALCOLO: salta addosso e, dove cade, partono due onde lungo il suolo; ogni tre salti resta incastrato ---- */
      function calcolo(B, d) {
        const m = B.mem, f = ferito(B);
        if (B.stato === 'entra') { B.x = 100; B.y = L.suolo; va(B, 'fermo'); }
        else if (B.stato === 'fermo' || B.stato === 'ripresa') { B.debole = false; if (B.t > (f ? .6 : .95)) { m.x0 = B.x; m.tx = limita(io.x, 26, 104); segni.push({ forma: 'cerchio', x: m.tx, y: L.suolo - 3, r: 13, t: .7 }); B.urla = .7; va(B, 'carica'); } }
        else if (B.stato === 'carica') { if (B.t > .7) va(B, 'salto'); }
        else if (B.stato === 'salto') schianto(B, d, 72, () => {
          if (f) for (let k = 0; k < 4; k++) { const px = 16 + rnd() * 98; segni.push({ forma: 'linea', x1: px, y1: 20, x2: px, y2: 34, t: .6 }); dopo(B, .6 + k * .1, () => sparaB(px, 22, 0, 60, { ay: 220, vita: 3, tipo: 'scheggia' })); }
          if (++B.n % 3 === 0) { B.debole = true; const c = postoCapsula(B, true); capsula(c[0], c[1], 5); va(B, 'incastrato'); } else va(B, 'fermo');
        });
        else if (B.stato === 'incastrato') { if (B.t > 2.4) va(B, 'fermo'); }
      },
      /* ---- POLVERONE: inspira (e tira a se'), espira ventagli di polline, manda in giro i mulinelli; la capsula passa in volo ---- */
      function polverone(B, d) {
        const m = B.mem, f = ferito(B);
        if (B.stato === 'entra') { if (verso(B, 64, 84, 60, d)) va(B, 'inspira'); }
        else if (B.stato === 'inspira') {
          verso(B, 64, 122, 16, d); st.tiro = (io.x < B.x ? 1 : -1) * 46; B.urla = .1;
          if (rnd() < .5) particelle.push({ x: B.x + (rnd() < .5 ? -1 : 1) * (30 + rnd() * 30), y: B.y - 40 + rnd() * 60, vx: 0, vy: 0, t: 0, vita: .3, colore: z.K[3], verso: B });
          if (B.t > (f ? 1.9 : 2.4)) { m.k = 0; va(B, 'espira'); }
        }
        else if (B.stato === 'espira') {
          verso(B, 64, 84, 40, d); st.tiro = (io.x < B.x ? -1 : 1) * 28;
          if (B.t > .2 + m.k * .65 && m.k < (f ? 4 : 3)) { m.k++; B.urla = .3; const a0 = Math.atan2(io.y - 10 - (B.y - 16), io.x - B.x); for (let k = -3; k <= 3; k++) sparaB(B.x, B.y - 16, Math.cos(a0 + k * .22) * 62, Math.sin(a0 + k * .22) * 62, { tipo: 'polline' }); }
          if (B.t > (f ? 3 : 2.4)) va(B, 'mulinelli');
        }
        else if (B.stato === 'mulinelli') {
          if (B.t > .3 && !m.su) { m.su = 1; [-1, 1].forEach(dir => pericolo({ forma: 'cerchio', mulinello: true, x: dir < 0 ? 12 : 118, y: L.suolo - 8, r: 7, vx: -dir * 42, vita: 2.7 })); if (f) { const p = L.piani[1 + Math.floor(rnd() * (L.piani.length - 1))]; pericolo({ forma: 'cerchio', mulinello: true, x: p.x0 + 2, y: p.y - 8, r: 7, vx: 20, vita: 1.6 }); } }
          if (B.t > 1.6) { m.su = 0; const da = rnd() < .5; capsula(da ? 16 : 114, 124, 6, da ? 24 : -24); va(B, 'inspira'); }
        }
      },
      /* ---- TROMBO: batte come un cuore (anelli di piastrine con un varco), tende fili di fibrina, lancia emboli che rimbalzano ---- */
      function trombo(B, d) {
        const m = B.mem, f = ferito(B);
        if (B.stato === 'entra') { if (verso(B, 64, 100, 60, d)) { m.a = 0; m.k = 0; va(B, 'battiti'); } }
        else if (B.stato === 'battiti') {
          if (B.t > .5 + m.k * (f ? .85 : 1.05)) { m.k++; m.a += .8; B.urla = .2; anelloB(B.x, B.y - 16, 12, 52, m.a, i => i < 3); Suoni.nota(110, .1, 'sine', .06); }
          if (m.k >= 4) { m.k = 0; m.raggi = [Math.atan2(io.y - 7 - (B.y - 16), io.x - B.x)]; for (let k = 0; k < (f ? 2 : 1); k++) m.raggi.push(rnd() * Math.PI * 2); m.raggi.forEach(a => segni.push({ forma: 'linea', x1: B.x, y1: B.y - 16, x2: B.x + Math.cos(a) * 150, y2: B.y - 16 + Math.sin(a) * 150, t: .8 })); B.urla = .8; va(B, 'fibrina'); }
        }
        else if (B.stato === 'fibrina') {
          if (B.t > .8 && !m.su) { m.su = 1; m.raggi.forEach(a => pericolo({ forma: 'linea', x1: B.x, y1: B.y - 16, x2: B.x + Math.cos(a) * 150, y2: B.y - 16 + Math.sin(a) * 150, sp: 2, vita: 1 })); }
          if (B.t > 2) { m.su = 0; const c = postoCapsula(B, true); capsula(c[0], c[1], 6); va(B, 'emboli'); }
        }
        else if (B.stato === 'emboli') {
          if (B.t > .5 && !m.su) { m.su = 1; B.urla = .4; for (let k = -1; k <= 1; k++) sparaB(B.x, B.y - 22, k * 38 + (rnd() - .5) * 14, -80, { ay: 260, salti: 2, r: 3.4, vita: 5, tipo: 'embolo' }); }
          if (B.t > 1.7) { m.su = 0; va(B, 'battiti'); }
        }
      },
      /* ---- PLASMODIO: si nasconde in un globulo rosso, i globuli si scambiano di posto; bisogna saltare su quello giusto ---- */
      function plasmodio(B, d) {
        const m = B.mem, f = ferito(B);
        if (!m.celle) { const mens = L.piani.filter(p => p.mensola).slice(0, 3); m.posti = mens.map(p => [(p.x0 + p.x1) / 2, p.y]).concat([[26, L.suolo], [102, L.suolo]]).slice(0, 5); m.celle = [0, 1, 2, 3].map(k => ({ x: m.posti[k][0], y: m.posti[k][1], posto: k, vuota: 0 })); m.tz = 3; }
        m.tz -= d; if (m.tz <= 0 && B.stato !== 'entra') { m.tz = f ? 2.6 : 3.6; const da = rnd() < .5 ? 10 : 120, a = Math.atan2(io.y - 7 - 24, io.x - da); segni.push({ forma: 'linea', x1: da, y1: 24, x2: da + Math.cos(a) * 170, y2: 24 + Math.sin(a) * 170, t: .7 }); dopo(B, .7, () => pericolo({ forma: 'cerchio', zanzara: true, x: da, y: 24, r: 4.5, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, vita: 1.3 })); }
        m.celle.forEach(c => { c.vuota = Math.max(0, c.vuota - d); if (c.u != null) { c.u += d / (f ? .4 : .55); const u = Math.min(1, c.u); c.x = c.da[0] + (c.a[0] - c.da[0]) * u; c.y = c.da[1] + (c.a[1] - c.da[1]) * u - Math.sin(u * Math.PI) * 14; if (u >= 1) c.u = null; } });
        if (B.stato === 'entra') { B.nascosto = false; B.tocca = false; if (verso(B, 64, 72, 60, d) && B.t > 1) { m.dove = Math.floor(rnd() * 4); va(B, 'nasconde'); } }
        else if (B.stato === 'fuori') { B.tocca = false; if (B.t > 1.3) { m.dove = Math.floor(rnd() * 4); va(B, 'nasconde'); } }
        else if (B.stato === 'nasconde') { const c = m.celle[m.dove]; if (verso(B, c.x, c.y, 150, d)) { B.nascosto = true; m.k = 0; m.ts = .3; va(B, 'mescola'); } }
        else if (B.stato === 'mescola') {
          if (m.celle.some(c => c.u != null)) return; m.ts -= d; if (m.ts > 0) return;
          if (m.k++ >= (f ? 5 : 3)) return va(B, 'scegli');
          const i = Math.floor(rnd() * 4), libero = [0, 1, 2, 3, 4].filter(k => !m.celle.some(c => c.posto === k)), j = rnd() < .35 && libero.length ? -1 : (i + 1 + Math.floor(rnd() * 3)) % 4, a = m.celle[i];
          if (j < 0) { a.da = [a.x, a.y]; a.posto = libero[0]; a.a = m.posti[a.posto]; a.u = 0; }
          else { const b = m.celle[j], pa = a.posto; a.da = [a.x, a.y]; b.da = [b.x, b.y]; a.posto = b.posto; b.posto = pa; a.a = m.posti[a.posto]; b.a = m.posti[b.posto]; a.u = 0; b.u = 0; }
          m.ts = .12; Suoni.nota(500, .05, 'triangle', .03, 700);
        }
        else if (B.stato === 'scegli') {
          const k = m.celle.findIndex(c => !c.vuota && Math.abs(io.x - c.x) < 8 && !io.terra && io.vy > 25 && io.y > c.y - 13 && io.y < c.y - 2), scade = B.t > (f ? 4 : 5);
          if (k < 0 && !scade) return;
          const c = m.celle[scade ? m.dove : k]; io.vy = k >= 0 ? -112 : io.vy; if (k >= 0) { io.salti = 1; io.taglio = true; }
          if (k === m.dove) { B.nascosto = false; B.x = c.x; B.y = c.y; ferisci(B, 1); if (B.vivo) va(B, 'fuori'); }
          else if (scade) { B.nascosto = false; B.x = c.x; B.y = c.y; B.urla = 1; anelloB(c.x, c.y - 6, 8, 56, rnd() * 6.28); for (let q = 0; q < 2; q++) nuovoNemico('virus', c.x + (q ? 12 : -12), 0, { y: c.y - 14, vita: 10 }); avviso('TROPPO TARDI!', '#FF9CC8'); va(B, 'fuori'); }
          else { c.vuota = 2.5; anelloB(c.x, c.y - 6, 6, 52, rnd() * 6.28); sfera(c.x, c.y - 6, '#FF6B81', 10, 50); avviso('ERA VUOTO!', '#FF9CC8'); Suoni.nota(220, .14, 'sawtooth', .04, 110); }
        }
      },
      /* ---- VIRUS: rimbalza per l'arena, si ferma e spara le punte tutt'intorno, si moltiplica, starnutisce ---- */
      function virus(B, d) {
        const m = B.mem, v = B.vita <= 2 ? 80 : B.vita <= 5 ? 66 : 52;
        if (B.stato === 'entra') { if (verso(B, 64, 90, 60, d)) { const a = .6 + rnd() * .5; m.vx = Math.cos(a) * (rnd() < .5 ? -1 : 1); m.vy = Math.sin(a); m.ts = 2.2; m.tr = 6; m.tv = 5; m.tc = 4; m.vento = 0; va(B, 'rimbalza'); } return; }
        m.tr -= d; m.tv -= d; m.tc -= d;
        if (m.tr <= 0) { m.tr = 9; B.urla = .4; for (let q = 0; q < 2; q++) nuovoNemico('virus', B.x + (q ? 14 : -14), 0, { y: B.y - 16, vita: 12 }); }
        if (m.tv <= 0) { m.tv = 7; m.vento = 1.5; m.vdir = rnd() < .5 ? -1 : 1; avviso('STARNUTO!', z.K[3]); }
        if (m.vento > 0) { m.vento -= d; st.tiro = m.vdir * 44; }
        if (m.tc <= 0) { m.tc = 6; const c = postoCapsula(B, false); capsula(c[0], c[1], 7); }
        if (B.stato === 'rimbalza') {
          B.x += m.vx * v * d; B.y += m.vy * v * d;
          if (B.x < 26) { B.x = 26; m.vx = Math.abs(m.vx); } else if (B.x > 104) { B.x = 104; m.vx = -Math.abs(m.vx); }
          if (B.y < 56) { B.y = 56; m.vy = Math.abs(m.vy); } else if (B.y > 150) { B.y = 150; m.vy = -Math.abs(m.vy); }
          m.ts -= d; if (m.ts <= 0) { B.urla = .5; va(B, 'punta'); }
        } else if (B.stato === 'punta') { if (B.t > .5) { anelloB(B.x, B.y - 16, B.vita <= 2 ? 12 : 8, 80, rnd() * 6.28); Suoni.nota(700, .08, 'square', .03, 300); m.ts = B.vita <= 5 ? 1.9 : 2.4; va(B, 'rimbalza'); } }
      },
      /* ---- SCARICA: salta da un nodo all'altro; fulmini lungo un livello, fulmini a colonna, sfere che rotolano ---- */
      function scarica(B, d) {
        const m = B.mem, f = ferito(B), NODI = [[24, 70], [104, 70], [64, 58], [24, 110], [104, 110]];
        if (B.stato === 'entra') { if (verso(B, 64, 58, 70, d)) { m.k = 0; m.nodo = 2; va(B, 'nodo'); } }
        else if (B.stato === 'nodo') {
          if (B.t < (f ? .7 : 1)) return; const che = m.k++ % 3; B.urla = .8;
          if (che === 0) { const liv = livelliArena(), mio = liv.reduce((a, y) => (Math.abs(y - io.y) < Math.abs(a - io.y) ? y : a), liv[0]); m.ys = [mio]; if (f && liv.length > 2) { const altri = liv.filter(y => y !== mio); m.ys.push(altri[Math.floor(rnd() * altri.length)]); } m.ys.forEach(y => segni.push({ forma: 'rett', x: 64, y: y - 6, w: 114, h: 5, t: .7 })); va(B, 'oriz'); }
          else if (che === 1) { m.xs = [limita(io.x, 12, 118), 14 + rnd() * 102].concat(f ? [14 + rnd() * 102] : []); m.xs.forEach(px => segni.push({ forma: 'linea', x1: px, y1: 20, x2: px, y2: L.suolo, t: .7 })); va(B, 'vert'); }
          else { const mens = L.piani.findIndex((p, i) => i > 0 && rnd() < .5); [[14, 0, 1], [114, mens > 0 ? mens : 1, -1]].forEach(q => { const p = L.piani[q[1]]; nuovoNemico('ronda', limita(q[0], p.x0 + 6, p.x1 - 6), q[1], { v: 44, dir: q[2], stompa: false, sfera: true, vita: 6 }); }); va(B, 'attacca'); }
        }
        else if (B.stato === 'oriz') { if (B.t > .7 && !m.su) { m.su = 1; m.ys.forEach(y => pericolo({ forma: 'linea', fulmine: true, x1: 8, y1: y - 6, x2: 122, y2: y - 6, sp: 2, vita: .6 })); Suoni.fruscio(.3, .09, 1800); } if (B.t > 1.5) { m.su = 0; va(B, 'attacca'); } }
        else if (B.stato === 'vert') { if (B.t > .7 && !m.su) { m.su = 1; m.xs.forEach(px => pericolo({ forma: 'linea', fulmine: true, x1: px, y1: 20, x2: px, y2: L.suolo, sp: 2, vita: .5 })); Suoni.fruscio(.3, .09, 1800); } if (B.t > 1.4) { m.su = 0; va(B, 'attacca'); } }
        else if (B.stato === 'attacca') {
          if (B.t < .5) return; if (m.k % 2 === 0) { const c = postoCapsula(B, false); capsula(c[0], c[1], 6); }
          let n = m.nodo; while (n === m.nodo) n = Math.floor(rnd() * NODI.length); m.nodo = n; sfera(B.x, B.y - 16, z.K[3], 10, 60); B.x = NODI[n][0]; B.y = NODI[n][1]; B.lampo = .2; sfera(B.x, B.y - 16, z.K[3], 10, 60); Suoni.nota(900, .06, 'square', .03, 300); va(B, 'nodo');
        }
      },
      /* ---- SUPERBATTERIO: tre fasi. Cammina e si schianta; poi vola, spara anelli e si tuffa; alla fine il liquor sale e lui salta tra i nodi ---- */
      function superbatterio(B, d) {
        const m = B.mem, fase = B.vita > B.vitaMax * 2 / 3 ? 1 : B.vita > B.vitaMax / 3 ? 2 : 3, NODI = [[30, 74], [98, 74], [64, 62], [64, 100]];
        if (m.fase !== fase) { m.fase = fase; m.k = 0; m.su = 0; B.debole = false; if (fase > 1) { B.corazza = 2.5; avviso(fase === 2 ? 'FASE 2: PRENDE IL VOLO' : 'FASE 3: IL LIQUOR SALE', '#FF9CC8'); st.scossa = ridotto() ? 0 : .4; } if (fase === 3) B.marea = L.suolo - 15; va(B, fase === 1 ? 'entra' : 'cambio'); }
        if (B.stato === 'ripresa') va(B, fase === 2 ? 'risale' : 'cammina');
        if (fase === 1) {
          if (B.stato === 'entra') { B.x = 100; B.y = L.suolo; va(B, 'cammina'); }
          else if (B.stato === 'cammina') { B.x = limita(B.x + limita(io.x - B.x, -1, 1) * 24 * d, 30, 100); if (B.t > 2) { if (m.k++ % 2 === 0) { B.urla = .5; for (let q = 0; q < 3; q++) dopo(B, q * .35, () => nemici.push({ tipo: 'rotola', lanciato: true, x: B.x + (io.x < B.x ? -24 : 24), y: L.suolo, dir: io.x < B.x ? -1 : 1, v: 52, vy: 0, stato: 'piano', p: 0, viste: {}, eta: 0, saltato: false, stompa: true, w: 11, h: 9, vita: 6 })); va(B, 'pausa'); } else { m.x0 = B.x; m.tx = limita(io.x, 30, 100); segni.push({ forma: 'cerchio', x: m.tx, y: L.suolo - 3, r: 18, t: .8 }); B.urla = .8; va(B, 'carica'); } } }
          else if (B.stato === 'pausa') { if (B.t > 1.6) va(B, 'cammina'); }
          else if (B.stato === 'carica') { if (B.t > .8) va(B, 'salto'); }
          else if (B.stato === 'salto') schianto(B, d, 84, () => { const c = postoCapsula(B, true); capsula(c[0], c[1], 6); va(B, 'cammina'); });
        } else if (fase === 2) {
          if (B.stato === 'cambio' || B.stato === 'risale') { B.debole = false; if (verso(B, 64, 74, 70, d)) { m.k = 0; va(B, 'anelli'); } }
          else if (B.stato === 'anelli') { B.x = 64 + Math.sin(B.t * 1.2) * 26; if (B.t > .4 + m.k * .9 && m.k < 3) { m.k++; B.urla = .3; anelloB(B.x, B.y - 22, 14, 56, m.k * .9 + rnd(), i => i < 3); } if (B.t > 3.4) { m.tx = limita(io.x, 30, 100); segni.push({ forma: 'linea', x1: B.x, y1: B.y - 20, x2: m.tx, y2: L.suolo - 4, t: .8 }); B.urla = .8; va(B, 'mira'); } }
          else if (B.stato === 'mira') { if (B.t > .8) va(B, 'tuffo'); }
          else if (B.stato === 'tuffo') { if (verso(B, m.tx, L.suolo, 260, d)) { st.scossa = ridotto() ? 0 : .3; B.debole = true; [-1, 1].forEach(dir => pericolo({ forma: 'rett', onda: true, x: B.x + dir * 22, y: L.suolo - 3, w: 8, h: 7, vx: dir * 95, vita: 1.2 })); const c = postoCapsula(B, true); capsula(c[0], c[1], 5); va(B, 'stordito'); } }
          else if (B.stato === 'stordito') { if (B.t > 1.5) { for (let q = 0; q < 2; q++) nuovoNemico('virus', q ? 20 : 108, 0, { y: 40, vita: 12 }); va(B, 'risale'); } }
        } else {
          if (B.stato === 'cambio') { if (verso(B, 64, 62, 80, d) && B.t > 1.5) { m.nodo = 2; m.k = 0; va(B, 'nodo'); } }
          else if (B.stato === 'nodo') {
            if (B.t < .8) return; B.urla = .7; const liv = livelliArena().filter(y => y < L.suolo);
            if (m.k++ % 2 === 0) { m.ys = [liv.reduce((a, y) => (Math.abs(y - io.y) < Math.abs(a - io.y) ? y : a), liv[0])]; m.ys.forEach(y => segni.push({ forma: 'rett', x: 64, y: y - 6, w: 114, h: 5, t: .75 })); va(B, 'oriz'); }
            else { const a0 = Math.atan2(io.y - 7 - (B.y - 22), io.x - B.x); for (let q = 0; q < 3; q++) dopo(B, .3 + q * .22, () => { for (let k = -1; k <= 1; k++) sparaB(B.x, B.y - 22, Math.cos(a0 + k * .25) * 70, Math.sin(a0 + k * .25) * 70); }); va(B, 'attacca'); }
          }
          else if (B.stato === 'oriz') { if (B.t > .75 && !m.su) { m.su = 1; m.ys.forEach(y => pericolo({ forma: 'linea', fulmine: true, x1: 8, y1: y - 6, x2: 122, y2: y - 6, sp: 2, vita: .6 })); } if (B.t > 1.5) { m.su = 0; va(B, 'attacca'); } }
          else if (B.stato === 'attacca') {
            if (B.t < 1) return; if (m.k % 2 === 0) { const c = postoCapsula(B, true); capsula(c[0], c[1], 6); }
            let n = m.nodo; while (n === m.nodo) n = Math.floor(rnd() * NODI.length); m.nodo = n; sfera(B.x, B.y - 20, z.K[3], 12, 60); B.x = NODI[n][0]; B.y = NODI[n][1]; B.lampo = .2; va(B, 'nodo');
          }
        }
      }
    ];
    function capoGrande(dt) {
      const B = boss; if (!B.vivo) { B.scoppia = Math.max(0, B.scoppia - dt); return; }
      const d = dt * (st.gelo > 0 ? .5 : 1) * (1 + st.giro * .12);
      B.t += d; B.inv = Math.max(0, B.inv - dt); B.lampo = Math.max(0, B.lampo - dt); B.urla = Math.max(0, B.urla - dt); B.corazza = Math.max(0, B.corazza - dt); st.tiro = 0;
      for (let k = B.code.length - 1; k >= 0; k--) { B.code[k].t -= d; if (B.code[k].t <= 0) { const c = B.code.splice(k, 1)[0]; c.fa(); if (!B.vivo) return; } }
      PASSI[B.i](B, d); if (!B.vivo) return;
      // se da un pezzo non c'e' modo di ferirlo, una capsula arriva comunque (il Plasmodio no: lui si ferisce scegliendo il globulo giusto)
      B.senza += d; if (B.i !== 6 && B.senza > 11 && !L.capsule.length && B.corazza <= 0) { const c = postoCapsula(B, false); capsula(c[0], c[1], 8); }
      L.capsule.forEach(c => { if (c.vx) { c.x += c.vx * dt; if (c.x < 14 || c.x > 116) c.vx = -c.vx; } });
      // toccarlo fa male; quando e' stordito, cadergli sopra lo ferisce
      const w2 = B.grande ? 22 : 16, su = B.y - (B.grande ? 44 : 34) + B.basso;
      if (B.nascosto || Math.abs(io.x - B.x) >= w2 + 3 || io.y <= su + 2 || io.y - 13 >= B.y) return;
      if (B.debole && B.inv <= 0 && !io.terra && io.vy > 25 && io.y < su + 14) { ferisci(B, 1); io.vy = -125; io.salti = 1; io.taglio = true; io.schianto = 0; io.sospeso = 0; io.sq = -.5; io.sqv = 0; st.fermo = Math.max(st.fermo, .08); B.debole = false; if (B.vivo) va(B, 'ripresa'); }
      else if (B.tocca && !B.debole && B.inv <= 0) colpo(io.x < B.x ? -1 : 1);
    }

    /* ---------- il disegno ----------
       Il campo e' sempre largo 130. Sulla tela verticale occupa tutta la tela, sotto una striscia con vite e punti; sulla tela larga
       sta al centro (da sch.ox) e ai lati ci sono due quadri: a sinistra zona, livello, vite, punti e bonus; a destra altimetro, capo e tasti. */
    const CONSIGLI = ['DOPO OGNI PASSAGGIO COMPARE UNA CAPSULA: PRENDILA', 'DOPO IL TUFFO RESTA STORDITO: SALTAGLI SOPRA', 'STAI SULLE MENSOLE: LE CAPSULE COMPAIONO LI', 'SALTA LE ONDE. OGNI TRE SALTI RESTA INCASTRATO', 'QUANDO INSPIRA TI TIRA VERSO DI LUI. LA CAPSULA PASSA IN VOLO',
      'PASSA DAL VARCO DEGLI ANELLI, E OCCHIO AI FILI', 'SEGUI IL GLOBULO IN CUI SI NASCONDE E SALTACI SOPRA', 'RIMBALZA DAPPERTUTTO: LE CAPSULE COMPAIONO OGNI TANTO', 'I FULMINI AVVISANO: CAMBIA LIVELLO, O COLONNA', 'TRE FASI. QUANDO RESISTE, LE CAPSULE NON SERVONO'];
    const ROSSO_A = '#8A2F45', ROSSO_V = '#FF4D6D';
    const tratteggio = (x0, y0, x1, y1, col, passo) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1; for (let d = 0; d < l; d += passo || 3) pt(x, Math.round(x0 + (x1 - x0) * d / l), Math.round(y0 + (y1 - y0) * d / l), col); };
    const saetta = (x0, y0, x1, y1, a, b, seme) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, n = Math.max(2, Math.ceil(l / 8)), nx = -(y1 - y0) / l, ny = (x1 - x0) / l; let px = x0, py = y0; for (let k = 1; k <= n; k++) { const u = k / n, sc = k < n ? (((seme + k * 7 + Math.floor(st.t * 14) * 3) % 7) - 3) * .9 : 0, qx = x0 + (x1 - x0) * u + nx * sc, qy = y0 + (y1 - y0) * u + ny * sc; linea(x, px + nx, py + ny, qx + nx, qy + ny, b); linea(x, px, py, qx, qy, a); px = qx; py = qy; } };
    /* Il campo non si disegna sulla tela piccola ma su una sua tela (MT), alta un pixel piu' della vista, con la telecamera arrotondata in giu';
       poi sopraTela() la posa sulla tela grande spostata della parte decimale della telecamera: cosi' lo scorrimento e' liscio anche quando la
       telecamera si muove di meno di un pixel per volta. Sulla tela piccola, la' dove sta il campo, resta il trasparente (per i comandi sopra). */
    let MT = null, MX = null;
    function mondoDisegna() {
      const s = st.sch, V = s.vista;
      if (s.largo) { const dy = -(Math.round(st.cam * .35) % 40); for (let j = dy; j < s.h; j += 40) { for (let i = s.ox - 40; i > -40; i -= 40) x.drawImage(arte.lato, i, j); for (let i = s.ox + W; i < s.w; i += 40) x.drawImage(arte.lato, i, j); } }
      if (!MT || MT.height !== V + 1) { MT = P.nuova(W, V + 1); MX = MT.getContext('2d'); }
      const xp = x; x = MX; x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = false; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      try { campo(V); } finally { x = xp; }
      x.clearRect(s.ox, s.top, W, V);
    }
    function campo(V) {
      const cam = Math.floor(st.cam), trema = st.scossa > 0, M = z.M, C = z.C, K = z.K, ox = 0, top = 0, lampo = Math.floor(st.t * 12) % 2 === 0;
      st.camFr = st.cam - cam;
      ret(x, 0, 0, W - 1, V, z.fondo);
      x.save(); x.beginPath(); x.rect(0, 0, W, V + 1); x.clip();
      x.drawImage(arte.fondo, 0, Math.round(st.camFr - st.cam * .6));
      st.tremaX = trema ? Math.round((Math.random() - .5) * 3) : 0; st.tremaY = trema ? Math.round((Math.random() - .5) * 3) : 0;
      x.translate(st.tremaX, -cam + st.tremaY);
      const y0 = cam - 34, y1 = cam + V + 34, visto = y => y > y0 && y < y1, luce = () => { x.globalCompositeOperation = 'lighter'; }, pieno = () => { x.globalCompositeOperation = 'source-over'; };
      x.drawImage(arte.liv, 0, 0);
      if (L.alto < cam + V + 4) { ret(x, 0, L.alto, W - 1, cam + V + 4, C[0]); ret(x, SX, L.alto, DX, L.alto, C[2]); }
      if (L.corda.visibile) {                                        // la corda e la luce del varco
        luce(); x.drawImage(AL.varco, L.corda.x - 21, 18); pieno();
        for (let y = L.corda.y0; y < L.corda.y1; y++) { pt(x, L.corda.x, y, y % 3 ? MUCO2 : MUCO3); if ((y - L.corda.y0) % 9 === 8) { pt(x, L.corda.x - 1, y, MUCO); pt(x, L.corda.x + 1, y, MUCO); } }
        if (Math.floor(st.t * 3) % 2 === 0) { const ax = L.corda.x + 9; SU_.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') pt(x, ax + i, 25 + j, WH); }); ret(x, ax + 3, 29, ax + 3, 33, WH); }
      }
      // i nastri scorrono, le molle, i cristalli, i tratti elettrici, le gocce
      L.piani.forEach(p => { if (!p.nastro || !visto(p.y)) return; const f = ((st.t * p.nastro) % 8 + 8) % 8; for (let i = p.x0 + f; i < p.x1 - 1; i += 8) if (!nelBuco(p, i)) { pt(x, Math.round(i), p.y + 1, C[7]); pt(x, Math.round(i) + 1, p.y + 1, C[6]); } });
      // (i globuli che salgono e scendono, le scintille, i bonus, le capsule, i germi, i capi e la sonda li posa sopraTela(), fra un pixel e l'altro)
      L.molle.forEach(m => { if (!visto(m.y)) return; const f = MOLLA[m.t > .18 ? 1 : 0]; x.drawImage(f, m.x - 4, m.y - f.height - (m.t > 0 && m.t <= .18 ? 2 : 0)); });
      L.spine.forEach(q => { if (visto(q.y)) x.drawImage(SPINA, q.x - 4, q.y - 6); });
      L.lampi.forEach(l => {
        if (!visto(l.y)) return; ret(x, l.x0, l.y - 2, l.x0 + 1, l.y - 1, z.N[3]); ret(x, l.x1 - 1, l.y - 2, l.x1, l.y - 1, z.N[3]);
        if (l.acceso) { saetta(l.x0 + 1, l.y - 3, l.x1 - 1, l.y - 3, '#FFFFFF', '#FFE38A', l.x0); saetta(l.x0 + 1, l.y - 6, l.x1 - 1, l.y - 5, '#FFE38A', '#E8B840', l.x0 + 3); }
        else if (l.avvisa && lampo) tratteggio(l.x0 + 2, l.y - 3, l.x1 - 2, l.y - 3, ROSSO_V, 3);
      });
      L.gocce.forEach(g => {
        if (g.y < 0) { const u = g.t - (g.T - .7); if (u > 0 && visto(g.y0)) { ret(x, g.x - 1, g.y0, g.x + (u > .35 ? 1 : 0), g.y0 + (u > .35 ? 2 : 1), M[1]); pt(x, g.x, g.y0, M[0]); } }
        else if (visto(g.y)) { ret(x, g.x - 1, Math.round(g.y) - 3, g.x + 1, Math.round(g.y), M[1]); pt(x, g.x, Math.round(g.y) - 5, M[1]); pt(x, g.x, Math.round(g.y) - 4, M[1]); pt(x, g.x - 1, Math.round(g.y) - 2, M[0]); }
      });
      luce();
      L.scintille.forEach(q => { if (!q.presa && visto(q.y)) x.drawImage(AL.scintilla, Math.round(q.x) - 6, Math.round(q.y) - 6); });
      L.capsule.forEach(c => { if (!c.presa && visto(c.y)) x.drawImage(AL.capsula, Math.round(c.x) - 9, c.y - 9); });
      L.premi.forEach(b => { if (!b.presa && visto(b.y)) x.drawImage(AL.capsula, b.x - 9, b.y - 9); });
      nemici.forEach(e => { if (visto(e.y)) x.drawImage(AL.nemico, Math.round(e.x) - 10, Math.round(e.tipo === 'vola' || e.tipo === 'virus' ? e.y : e.y - 4) - 10); });
      if (capo && capo.vivo && visto(capo.y)) x.drawImage(AL.capo, capo.x - 26, capo.y - 39);
      if (boss && boss.vivo && !boss.nascosto) x.drawImage(AL.capo, Math.round(boss.x) - 26, Math.round(boss.y) - 39);
      if (visto(io.y)) x.drawImage(st.stella > 0 ? AL.oro : AL.io, Math.round(io.x) - 22, Math.round(io.y) - 30);
      pieno();
      // il globulo-nascondiglio del Plasmodio
      if (boss && boss.mem.celle) boss.mem.celle.forEach((c, n) => { const cx = Math.round(c.x), cy = Math.round(c.y), dentro = boss.stato === 'nasconde' && n === boss.mem.dove; ellisse(cx, cy - 6, 7, 5, (i, j, bordo) => pt(x, i, j, c.vuota ? (bordo ? '#3A3040' : '#5A4A60') : bordo ? '#3A0A18' : (i - cx) + (j - cy + 6) > 3 ? '#C8405A' : '#FF8A9A')); ret(x, cx - 2, cy - 7, cx + 2, cy - 5, c.vuota ? '#3A3040' : dentro && lampo ? K[2] : '#C8405A'); });
      // (i colpi, i pericoli e le barre del capo che lancia li disegna strato(), sulla tela grande)
      segni.forEach(g => {      // gli avvisi dei capi
        const col = lampo ? ROSSO_V : ROSSO_A;
        if (g.forma === 'linea') tratteggio(g.x1, g.y1, g.x2, g.y2, col, 3);
        else if (g.forma === 'cerchio') { for (let a = 0; a < 6.28; a += .35) pt(x, Math.round(g.x + Math.cos(a) * g.r), Math.round(g.y + Math.sin(a) * g.r * .5), col); pt(x, Math.round(g.x), Math.round(g.y), ROSSO_V); }
        else { const x0 = Math.round(g.x - g.w / 2), ya = Math.round(g.y - g.h / 2), x1 = Math.round(g.x + g.w / 2), yb = Math.round(g.y + g.h / 2); tratteggio(x0, ya, x1, ya, col, 3); tratteggio(x0, yb, x1, yb, col, 3); tratteggio(x0, ya, x0, yb, col, 3); tratteggio(x1, ya, x1, yb, col, 3);
          if (g.freccia) for (let k = 0; k < 3; k++) { const ax = Math.round(g.x + g.freccia * (k * 14 - 14 + (st.t * 30) % 14)); SU_.forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] === '#') pt(x, ax + (g.freccia > 0 ? 3 - j : j), Math.round(g.y) - 3 + i, ROSSO_V); }); } }
      });
      if (boss) {      // il capo nell'arena
        const B = boss, bx = Math.round(B.x), by = Math.round(B.y);
        if (B.vivo && !B.nascosto) {
          const q = CAPO[B.urla > 0 ? 1 : 0];
          if (B.debole) for (let k = 0; k < 3; k++) { const a = st.t * 5 + k * 2.1; x.drawImage(SCINTILLA[k % 2], bx + Math.round(Math.cos(a) * 14) - 2, by - q.height - 3 + Math.round(Math.sin(a) * 3) + B.basso); }
          if (B.corazza > 0) for (let a = 0; a < 6.28; a += .22) pt(x, Math.round(bx + Math.cos(a + st.t * 2) * (B.grande ? 31 : 23)), Math.round(by - (B.grande ? 22 : 17) + Math.sin(a + st.t * 2) * (B.grande ? 27 : 21)), lampo ? '#FFD23F' : WH);
        } else if (!B.vivo && B.scoppia > 0 && lampo) ellisse(bx, by - 16, Math.round(26 * (1.4 - B.scoppia)), Math.round(22 * (1.4 - B.scoppia)), (i, j, bordo) => { if (bordo) pt(x, i, j, K[3]); });
      }
      if (visto(io.y) && st.fase !== 'attesa' && st.fase !== 'domanda') {      // la scia del salto e dello scatto, le righe dello schianto e lo scudo; la sonda la posa sopraTela()
        io.scie.forEach((q, i) => { x.globalAlpha = i ? .28 : .47; x.drawImage(io.dir > 0 ? SONDA_OMBRA : SONDA_OMBRA_S, Math.round(q.x) - 7, Math.round(q.y) - 17); }); x.globalAlpha = 1;
        const px = Math.round(io.x), py = Math.round(io.y);
        if (io.schianto && io.sospeso <= 0) for (let k = 0; k < 3; k++) ret(x, px - 4 + k * 4, py - 30 - (k % 2) * 4, px - 4 + k * 4, py - 22, k === 1 ? WH : WS);
        if (io.scudo) for (let a = 0; a < 6.28; a += .4) pt(x, Math.round(px + Math.cos(a + st.t * 3) * 10), Math.round(py - 8 + Math.sin(a + st.t * 3) * 11), lampo ? CY : WH);
      }
      particelle.forEach(p => {
        if (p.schiaccia) { const u = p.t / p.vita, q = p.schiaccia, w = Math.round(q.width * (1.25 + u * .35)), h = Math.max(1, Math.round(q.height * (.4 - u * .25))); if (u < .6 || Math.floor(st.t * 24) % 2) x.drawImage(q, Math.round(p.x - w / 2), Math.round(p.y) - h, w, h); return; }
        if (p.anello) { const u = p.t / p.vita, rx = 5 + u * 30, ry = 2 + u * 3; for (let a = 0; a < 6.283; a += .16) pt(x, Math.round(p.x + Math.cos(a) * rx), Math.round(p.y - 1 - Math.abs(Math.sin(a)) * ry), u < .5 ? WH : z.C[7]); return; }
        if (p.razzo) { x.drawImage(CAPSULA, Math.round(p.x) - 4, Math.round(p.y) - 2); return; } if (p.testo) { P.scrivi(x, Math.round(p.x - P.largo(p.testo, F35) / 2), Math.round(p.y), p.testo, p.colore, F35); return; } const l = p.t < p.vita * .5 ? 2 : 1; x.fillStyle = p.colore; x.fillRect(Math.round(p.x), Math.round(p.y), l, l); });
      const mv = mareaVera(), ym = Math.round(mv);                 // la marea: il chiarore sopra, la cresta che ondeggia, il fondo che si fa buio
      if (ym < y1 + 12) {
        luce(); x.drawImage(AL.marea, SX, ym - 36); pieno();
        for (let i = SX; i <= DX; i++) { const q = Math.round(mv + 1.2 * Math.sin(i / 6 + st.t * 1.7) + .8 * Math.sin(i / 2.3 + 1 - st.t * 2.6)); pt(x, i, q, M[0]); pt(x, i, q + 1, M[1]); x.drawImage(AL.corpo, i - SX, 0, 1, 60, i, q + 2, 1, 60); }
        ret(x, SX, ym + 60, DX, y1 + 60, M[7]);
        for (let k = 0; k < 7; k++) { const bx = SX + 4 + ((k * 37 + Math.floor(st.t * 5 + k * 3) * 2) % (DX - SX - 12)), by = ym + 5 + (k * 5) % 13; ret(x, bx, by, bx + 2 + (k % 3), by, k % 3 ? M[1] : M[0]); }
        for (let k = 0; k < 10; k++) pt(x, SX + 2 + (k * 29 + Math.floor(st.t * 2.5 + k) * 11) % (DX - SX - 4), ym - 3 - ((k * 7 + Math.floor(st.t * 6)) % 20), k % 3 ? C[3] : C[4]);
      }
      x.restore();
      const spinta = st.vento + st.tiro; if (spinta) { const v = spinta > 0 ? 1 : -1; for (let k = 0; k < 9; k++) { const yy = top + 14 + k * 29; if (yy > top + V - 4) break; const xx = (((st.t * 90 * v + k * 53) % (W + 20)) + W + 20) % (W + 20) - 10; x.globalAlpha = .5; ret(x, ox + Math.max(0, Math.round(xx)), yy, ox + Math.min(W - 1, Math.round(xx) + 7), yy, MUCO3); x.globalAlpha = 1; } }
    }
    /* Sulla tela grande (volte = quanti pixel veri per pixel del gioco): il campo, spostato della parte decimale della telecamera; poi,
       fra un pixel e l'altro e senza scalini, tutto quello che si muove: i globuli, le scintille e i bonus che galleggiano, i capi, i germi
       e la sonda, ognuno con la sua molla (si allunga, si schiaccia, si piega, si gira), tagliati sopra la marea; infine il buio, le tinte e
       la penombra, che stanno sopra a tutto. posa() mette una figura con il piede (o il perno) nel punto dato, in pixel del gioco. */
    function posa(cx, volte, img, gx, gy, o) {
      const kx = (o && o.kx) || 1, ky = (o && o.ky) || 1, perno = (o && o.perno) || 0, w = img.width, h = img.height;
      cx.save(); cx.translate(Math.round(gx * volte), Math.round((gy - h * ky * perno) * volte));
      if (o && o.rot) cx.rotate(o.rot);
      if (o && o.alfa != null && o.alfa < 1) cx.globalAlpha = Math.max(0, o.alfa);
      cx.scale(kx * volte, ky * volte); cx.drawImage(img, -w / 2, -h * (1 - perno)); cx.restore();
    }
    const quadratino = (cx, volte, gx, gy, col) => { cx.fillStyle = col; cx.fillRect(Math.round(gx * volte), Math.round(gy * volte), volte, volte); };
    // la svolta: una figura che cambia verso si gira come una carta, la larghezza passa per zero (t = quanto manca, T = quanto dura)
    const carta = (t, T) => (t > 0 ? Math.max(.3, Math.abs(1 - 2 * (1 - t / T))) : 1);
    /* I colpi, i pericoli dei capi e le barre del capo che lancia: sulla tela grande (x e' la tela grande, gia' ingrandita e spostata come il
       campo), ognuno spostato della sua frazione di pixel, cosi' anche quello che vola veloce scorre liscio invece di andare a scatti. */
    function strato(volte) {
      const K = z.K, C = z.C, lampo = Math.floor(st.t * 12) % 2 === 0, V = st.sch.vista, visto = y => y > st.cam - 40 && y < st.cam + V + 40;
      const fr = v => (Number.isFinite(v) ? Math.round((v - Math.round(v)) * volte) / volte : 0);
      const sub = (o, fa) => { x.save(); x.translate(fr(o.x), fr(o.y)); try { fa(); } finally { x.restore(); } };
      colpi.forEach(o => sub(o, () => {
        const cx = Math.round(o.x), cy = Math.round(o.y);
        if (o.tipo === 'goccia') { ret(x, cx - 1, cy - 2, cx + 1, cy + 1, K[2]); pt(x, cx, cy - 3, K[3]); }
        else if (o.tipo === 'scheggia') { ret(x, cx - 1, cy - 3, cx, cy + 2, '#F0F6FF'); pt(x, cx + 1, cy - 1, '#8AB8E8'); }
        else if (o.tipo === 'embolo') ellisse(cx, cy, 3, 3, (i, j, bordo) => pt(x, i, j, bordo ? '#480C22' : '#FF6B81'));
        else { const q = GERMI.spora.d[Math.floor(st.t * 8) % 2]; x.drawImage(q, cx - 2, cy - 2); }
      }));
      pericoli.forEach(o => { if (o.attesa > 0) return; sub(o, () => {
        const cx = Math.round(o.x), cy = Math.round(o.y);
        if (o.alleato) { x.drawImage(BIANCO, cx - 5, cy - 5); return; }
        if (o.verme) { for (let k = 5; k >= 1; k--) { const sx = cx - o.dir * (k * 12 - 4), sy = cy + (Math.sin(st.t * 10 + k) > 0 ? 1 : 0); ellisse(sx, sy, 6, 6, (i, j, bordo) => pt(x, i, j, bordo ? K[0] : j > sy + 2 ? K[1] : K[2])); pt(x, sx - 2, sy - 3, K[3]); pt(x, sx - 1, sy - 3, K[3]); } x.drawImage(CAPO[1], cx + o.dir * 28 - 11, cy - 11, 21, 20); return; }
        if (o.colonna) { const x0 = cx - (o.w >> 1), ya = Math.round(o.y - o.h / 2), yb = Math.round(o.y + o.h / 2); ret(x, x0, ya, x0 + o.w - 1, yb, K[2]); ret(x, x0, ya, x0, yb, K[0]); ret(x, x0 + o.w - 1, ya, x0 + o.w - 1, yb, K[0]); ret(x, x0 + 1, ya, x0 + o.w - 2, ya + 1, K[3]); for (let j = ya + 6; j < yb; j += 9) ret(x, x0 + 1, j, x0 + o.w - 2, j, K[1]); return; }
        if (o.onda) { const d = o.vx > 0 ? 1 : -1; for (let k = 0; k < 4; k++) ret(x, cx - d * k * 2, cy + 3 - (3 - k) * 2, cx - d * k * 2 + 1, cy + 3, k ? C[6] : WH); return; }
        if (o.mulinello) { for (let k = 0; k < 6; k++) { const a = st.t * 9 + k * 1.05, r = 2 + k; pt(x, Math.round(cx + Math.cos(a) * r), Math.round(cy + 6 - k * 2.2), k % 2 ? K[3] : K[2]); pt(x, Math.round(cx - Math.cos(a) * r), Math.round(cy + 6 - k * 2.2), K[1]); } return; }
        if (o.zanzara) { ret(x, cx - 2, cy - 1, cx + 2, cy, WH); pt(x, cx + (o.vx > 0 ? 3 : -3), cy, ROSSO_V); if (lampo) { pt(x, cx - 1, cy - 3, WL); pt(x, cx + 1, cy - 3, WL); } return; }
        if (o.forma === 'linea') { if (o.fulmine) saetta(o.x1, o.y1, o.x2, o.y2, '#FFFFFF', '#FFE38A', 5); else { saetta(o.x1, o.y1, o.x2, o.y2, K[3], K[1], 2); } return; }
        if (o.forma === 'cerchio') { ellisse(cx, cy, Math.round(o.r), Math.round(o.r), (i, j, bordo) => pt(x, i, j, bordo ? K[0] : K[2])); return; }
        ret(x, cx - (o.w >> 1), cy - (o.h >> 1), cx + (o.w >> 1), cy + (o.h >> 1), K[2]);
      }); });
      if (capo && capo.vivo && visto(capo.y)) {      // il capo che lancia: la carica e le tre vite
        if (capo.vivo) {
          ret(x, capo.x - 17, capo.y - 49, capo.x + 17, capo.y - 46, NERO); cornice(x, capo.x - 17, capo.y - 49, capo.x + 17, capo.y - 46, WK);
          const w = Math.round(33 * limita(capo.carica, 0, 1)); if (w > 0) { ret(x, capo.x - 16, capo.y - 48, capo.x - 17 + w, capo.y - 48, K[3]); ret(x, capo.x - 16, capo.y - 47, capo.x - 17 + w, capo.y - 47, K[2]); }
          for (let i = 0; i < 3; i++) { ret(x, capo.x - 8 + i * 6, capo.y - 54, capo.x - 5 + i * 6, capo.y - 52, i < capo.vita ? K[2] : NERO); if (i < capo.vita) ret(x, capo.x - 8 + i * 6, capo.y - 54, capo.x - 5 + i * 6, capo.y - 54, K[3]); else cornice(x, capo.x - 8 + i * 6, capo.y - 54, capo.x - 5 + i * 6, capo.y - 52, WK); }
        }
      }
    }
    function sopraTela(cx, volte) {
      const s = st.sch, V = s.vista; if (!L || !io || !MT || MT.height !== V + 1) return;
      cx.save(); cx.beginPath(); cx.rect(s.ox * volte, s.top * volte, W * volte, V * volte); cx.clip(); cx.imageSmoothingEnabled = false;
      cx.drawImage(MT, 0, 0, W, V + 1, s.ox * volte, Math.round((s.top - st.camFr) * volte), W * volte, (V + 1) * volte);
      const tx = s.ox + st.tremaX, ty = s.top - st.cam + st.tremaY, X = v => tx + v, Y = v => ty + v, lampeggia = Math.floor(st.t * 12) % 2 === 0;
      const visto = y => y > st.cam - 60 && y < st.cam + V + 60;
      // sotto la marea non si vede niente: si taglia alla sua cresta
      const cresta = Math.min(V, Math.max(0, Math.round(Y(mareaVera()) - s.top + 1)));
      cx.save(); cx.beginPath(); cx.rect(s.ox * volte, s.top * volte, W * volte, cresta * volte); cx.clip();
      // i globuli che salgono e scendono (con il tonfo quando ci si atterra sopra)
      L.piatte.forEach(p => { if (visto(p.y)) { const k = p.sq || 0, h = GLOBULO.height; posa(cx, volte, GLOBULO, X(p.x), Y(p.y + h + k * .6), { kx: 1 + .08 * k, ky: (h - .9 * k) / h }); } });
      // le scintille, i bonus e le capsule galleggiano piano; le scintille ogni tanto brillano
      L.scintille.forEach((q, n) => { if (q.presa || !visto(q.y)) return; const b = Math.sin(st.t * 3 + n) * .8, k = 1 + .1 * Math.sin(st.t * 5 + n * 1.7); posa(cx, volte, SCINTILLA[Math.floor(st.t * 4 + n * .7) % 4 === 0 ? 1 : 0], X(q.x), Y(q.y + 2.5 + b), { kx: k, ky: k, perno: .5 }); });
      L.premi.forEach((b, n) => { if (!b.presa && visto(b.y)) posa(cx, volte, BOLLE_BONUS[b.tipo], X(b.x), Y(b.y + 5 + Math.sin(st.t * 3 + n * 2) * .9), { rot: Math.sin(st.t * 2 + n) * .1, perno: .5 }); });
      cadenti.forEach(c => { if (!visto(c.y)) return; if (c.tipo === 'scintilla') posa(cx, volte, SCINTILLA[0], X(c.x), Y(c.y + 2.5), { perno: .5, rot: st.t * 6 }); else if (c.t > 2 || lampeggia) posa(cx, volte, BOLLE_BONUS[c.tipo], X(c.x), Y(c.y + 5), { perno: .5 }); });
      L.capsule.forEach((c, n) => { if (!c.presa && visto(c.y) && (c.t == null || c.t > 1.5 || lampeggia)) posa(cx, volte, CAPSULA, X(c.x), Y(c.y + 3 + Math.sin(st.t * 4 + n * 2) * .9), { rot: Math.sin(st.t * 2.5 + n) * .12, perno: .5 }); });
      // il capo che lancia: respira, si carica all'indietro, butta in avanti; toccato, traballa (ma non fa male)
      if (capo && visto(capo.y)) {
        if (capo.vivo) {
          const q = capo.lampo > 0 && Math.floor(st.t * 16) % 2 ? CAPO_BIANCO : CAPO[capo.urla > 0 ? 1 : 0], r = Math.sin(st.t * 2.6), car = limita((capo.carica - .7) / .3, 0, 1), via = capo.urla > 0 ? capo.urla / .4 : 0, toc = capo.tocco > 0 ? capo.tocco / .45 : 0;
          posa(cx, volte, q, X(capo.x), Y(capo.y + 1 + r * .6), { kx: 1 - .02 * r + .05 * car - .05 * via + .06 * toc * Math.sin(capo.tocco * 30), ky: 1 + .03 * r - .07 * car + .09 * via, rot: .09 * car - .13 * via + .07 * toc * Math.sin(capo.tocco * 24) });
        } else if (capo.fuga < .8) { const u = capo.fuga / .8; posa(cx, volte, CAPO[1], X(capo.x), Y(capo.y - u * u * 90), { alfa: 1 - u, kx: 1 - .2 * u, ky: 1 + .3 * u }); }
      }
      // il capo dell'arena
      if (boss && boss.vivo && !boss.nascosto) {
        const B = boss, q = (B.lampo > 0 || B.inv > 0) && Math.floor(st.t * 16) % 2 ? CAPO_BIANCO : CAPO[B.urla > 0 ? 1 : 0], r = B.debole ? 0 : Math.sin(st.t * 2.6);
        posa(cx, volte, q, X(B.x), Y(B.y + 1 + B.basso + r * .7), { kx: B.debole ? 1.06 : 1 - .02 * r, ky: B.debole ? .9 : 1 + .03 * r + (B.urla > 0 ? .05 : 0) });
      }
      // i germi: camminano dondolando, si fermano a guardare prima di girarsi, rotolano, volano ondeggiando, si caricano prima del salto
      nemici.forEach(e => {
        if (!visto(e.y)) return;
        const fig = GERMI[e.sfera ? 'rotola' : e.tipo] || GERMI.rotola, volante = e.tipo === 'vola' || e.tipo === 'virus', T = .14;
        const f = e.tipo === 'sputa' ? (e.bocca > 0 ? 1 : 0) : e.tipo === 'pulce' ? (e.suolo ? 0 : 1) : e.tipo === 'zecca' && e.stato === 'appesa' ? 0 : Math.floor(e.eta * (e.tipo === 'zecca' && e.stato === 'trema' ? 16 : 6)) % 2;
        const verso = e.giro > T / 2 ? -e.dir : e.dir, q = (verso > 0 ? fig.s : fig.d)[f], appesa = e.tipo === 'zecca' && (e.stato === 'appesa' || e.stato === 'trema');
        let kx = carta(e.giro, T), ky = 1, rot = 0, perno = 0, gy = Y(e.y);
        if (volante) { perno = .5; gy = Y(e.y + q.height / 2); const b = Math.sin(e.eta * 6); ky *= 1 + b * .06; kx *= 1 - b * .04; rot = (e.tipo === 'vola' ? limita((e.vx || 0) / 110, -.22, .22) : e.dir * .1) + Math.sin(e.eta * 3) * .08; }
        else if (appesa) { perno = 1; rot = Math.sin(e.eta * 2.2) * .14 + (e.stato === 'trema' ? Math.sin(e.eta * 55) * .14 : 0); }      // appesa al filo, dondola dall'alto
        else if (e.stato === 'cade' || (e.tipo === 'zecca' && e.stato !== 'terra')) { const v = Math.min(.22, Math.max(0, e.vy || 0) / 800); ky *= 1 + v; kx *= 1 - v * .6; if (e.tipo === 'rotola') { perno = .5; rot = e.rot || 0; } }
        else if (e.tipo === 'rotola') { perno = .5; rot = e.rot || 0; }      // rotola davvero
        else if (e.tipo === 'pulce') { if (e.suolo) { const a = e.t < .2 ? (.2 - e.t) / .2 : 0; ky *= 1 - .3 * a; kx *= 1 + .24 * a; } else { const v = Math.min(.25, Math.abs(e.vy) / 380); ky *= 1 + v; kx *= 1 - v * .6; } }      // si carica, poi si allunga
        else if (e.tipo === 'sputa') { const r = Math.sin(e.eta * 3); ky *= 1 + .04 * r; kx *= 1 - .03 * r; if (e.bocca > 0) { const b = e.bocca / .3; kx *= 1 + .16 * b; ky *= 1 - .14 * b; } }      // respira; sputando rincula
        else if (e.pausa > 0) { ky *= 1 + Math.sin(e.eta * 7) * .05; rot = Math.sin(e.eta * 4) * .05; }      // fermo sul bordo, si guarda intorno
        else { const ph = e.eta * 9; ky *= 1 + Math.sin(ph * 2) * .07; kx *= 1 - Math.sin(ph * 2) * .05; rot = Math.sin(ph) * .08; }      // cammina dondolando
        if (e.tonfo > 0) { const t = e.tonfo / .14; ky *= 1 - .28 * t; kx *= 1 + .22 * t; }      // atterrando si schiaccia
        posa(cx, volte, q, X(e.x), gy, { kx, ky, rot, perno });
        if (!e.stompa && e.tipo === 'rotola' && Math.floor(e.eta * 8) % 2) { quadratino(cx, volte, X(e.x - 6), Y(e.y - 10), WH); quadratino(cx, volte, X(e.x + 6), Y(e.y - 3), WH); }
      });
      // i colpi e i pericoli (e le barre del capo): sulla tela grande, ognuno con la sua frazione di pixel
      { const xp = x; x = cx; cx.save(); cx.setTransform(volte, 0, 0, volte, (s.ox + st.tremaX) * volte, Math.round((s.top - st.camFr) * volte) + (st.tremaY - Math.floor(st.cam)) * volte);
        try { strato(volte); } finally { cx.restore(); x = xp; } }
      // la sonda: si piega nella corsa, galleggia da ferma, si gira come una carta, fa la capriola al secondo salto, saltella in cima alla scala
      if (st.fase !== 'attesa' && st.fase !== 'domanda' && !(io.inv > 0 && Math.floor(st.t * 14) % 2)) {
        const muove = Math.abs(io.vx) > 4, f = !io.terra && !io.scala ? 2 : (io.scala || muove ? Math.floor(io.passo) % 2 : (Math.floor(st.t * 9 + Math.sin(st.t * 23) * 1.5) % 2 + 2) % 2);
        const verso = io.flip > FLIP / 2 ? io.dirPrima : io.dir, q = st.stella > 0 && Math.floor(st.t * 10) % 2 ? SONDA_ORO : SONDA[f][verso > 0 ? 'd' : 's'];
        const k = limita(io.sq, -1, 1); let kx = (1 + .24 * k) * carta(io.flip, FLIP), ky = 1 - .22 * k;
        if (!io.terra && !io.scala) { const v = Math.min(.12, Math.abs(io.vy) / 1600); ky *= 1 + v; kx *= 1 - v * .6; }
        const galleggia = io.terra && !io.scala ? (muove ? -Math.abs(Math.sin(io.passo * Math.PI)) * .8 : Math.sin(st.t * 2.4) * .5 - .4) : 0, salto = io.hop > 0 ? -Math.sin(Math.PI * (1 - io.hop / HOP)) * 3 : 0;
        const giro = io.spin > 0 ? (1 - Math.pow(io.spin / SPIN, 2)) * Math.PI * 2 * io.dir : 0;
        const tonfo = io.terra && io.piatta ? (io.piatta.sq || 0) * 1.5 : 0;
        posa(cx, volte, q, X(io.x), Y(io.y + galleggia + salto + tonfo), { kx, ky, rot: io.lean + giro, perno: giro ? .5 : 0 });
      }
      cx.restore();
      // sopra a tutto: il buio dell'evento, la febbre, il gelo, il lampo del colpo preso, la penombra ai bordi
      const rett = (col, a) => { cx.fillStyle = col; cx.globalAlpha = a == null ? 1 : a; cx.fillRect(s.ox * volte, s.top * volte, W * volte, V * volte); cx.globalAlpha = 1; };
      if (st.evento && st.evento.tipo === 'buio') {
        const by = Y(io.y - 58); cx.drawImage(AL.buio, 0, 0, W, 100, s.ox * volte, Math.round(by * volte), W * volte, 100 * volte);
        cx.fillStyle = 'rgba(3,4,9,.94)'; cx.fillRect(s.ox * volte, s.top * volte, W * volte, Math.max(0, Math.round((by - s.top) * volte))); cx.fillRect(s.ox * volte, Math.round((by + 100) * volte), W * volte, Math.max(0, Math.round((s.top + V - by - 100) * volte)));
      }
      if (st.evento && st.evento.tipo === 'febbre') rett('rgb(255,60,60)', .07 + .04 * Math.sin(st.t * 6));
      if (st.gelo > 0) rett('rgb(120,200,255)', .1);
      if (st.lampo > 0) rett('rgb(255,70,96)', st.lampo / .16 * .3);
      cx.drawImage(PENOMBRA, 0, 0, W, H, s.ox * volte, s.top * volte, W * volte, V * volte);
      cx.restore();
    }
    // i bonus accesi: [segno, quanto resta da 0 a 1]
    const accesi = () => [['scudo', io.scudo ? 1 : 0], ['stella', st.stella / 6], ['turbo', st.turbo / 8], ['gelo', st.gelo / 6], ['calamita', st.calamita / 10], ['doppio', st.doppio / 12]].filter(b => b[1] > 0);
    const altimetro = (ax, ya, yb) => {
      const base = L.piani[0].y, cima = arena ? 20 : L.cima.y, alt = y => Math.round(yb - limita((base - y) / Math.max(1, base - cima), -.06, 1.04) * (yb - ya));
      ret(x, ax, ya - 4, ax, yb + 4, z.C[2]); if (!arena) L.piani.forEach(p => ret(x, ax - 1, alt(p.y), ax + 1, alt(p.y), z.C[5]));
      if (mareaVera() < L.alto + 10) ret(x, ax - 1, alt(mareaVera()), ax + 1, alt(mareaVera()) + 1, z.M[1]);
      if (capo && capo.vivo) ret(x, ax - 1, alt(L.cima.y) - 1, ax + 1, alt(L.cima.y) + 1, z.K[2]); if (boss && boss.vivo && !boss.nascosto) ret(x, ax - 1, alt(boss.y - 16) - 1, ax + 1, alt(boss.y - 16) + 1, z.K[2]);
      ret(x, ax - 1, alt(io.y) - 1, ax + 1, alt(io.y) + 1, WH); pt(x, ax - 2, alt(io.y), WH);
    };
    const croce = (cx, cy) => {      // i quattro tasti delle dita
      [['u', 0, -16], ['s', -16, 0], ['d', 16, 0], ['g', 0, 16]].forEach(b => {
        const bx = cx + b[1] - 7, by = cy + b[2] - 7; x.drawImage(VETRI.tasto, bx, by); if (tasti[b[0]]) { x.globalAlpha = .35; ret(x, bx + 1, by + 1, bx + 13, by + 13, z.C[5]); x.globalAlpha = 1; }
        for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) if (SU_[j][i] === '#') { const q = b[0] === 'u' ? [i, j + 1] : b[0] === 'g' ? [i, 5 - j] : b[0] === 's' ? [j + 1, i] : [5 - j, i]; pt(x, bx + 4 + q[0], by + 4 + q[1], z.C[7]); }
      });
    };
    const tondi = (sx, sy, cx, cy) => {      // «salta» (centro sx, sy) e «scatto» (centro cx, cy)
      x.drawImage(VETRI.salta, sx - 14, sy - 14); SU_.forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] === '#') pt(x, sx - 3 + i, sy - 9 + j, z.C[7]); }); ret(x, sx - 1, sy - 5, sx + 1, sy - 3, z.C[7]); P.scrivi(x, sx - 9, sy + 2, 'SALTA', z.C[7], F35);
      x.globalAlpha = io.ricarica > 0 ? .45 : 1; x.drawImage(VETRI.scatto, cx - 9, cy - 9); for (let k = 0; k < 2; k++) for (let j = 0; j < 4; j++) { pt(x, cx - 4 + k * 4 + j, cy - 3 + j, z.C[7]); pt(x, cx - 4 + k * 4 + j, cy + 3 - j, z.C[7]); } x.globalAlpha = 1;
    };
    function barraCapo(x0, y) {
      const B = boss; if (!B) return; ret(x, x0, y, x0 + W - 1, y + 9, 'rgba(7,9,16,.82)'); P.scrivi(x, x0 + 4, y + 2, B.nome, z.K[3], F35);
      const n = B.vitaMax, w = Math.min(5, Math.floor(70 / n)); for (let i = 0; i < n; i++) { const bx = x0 + W - 5 - (n - i) * (w + 1); ret(x, bx, y + 3, bx + w - 1, y + 6, i < B.vita ? z.K[2] : '#1A1420'); if (i < B.vita) ret(x, bx, y + 3, bx + w - 1, y + 3, z.K[3]); }
    }
    function comandi() {
      const s = st.sch, C = z.C, liv = (zi + 1) + '-' + (arena ? 'C' : nel + 1), piano = Math.min(L.N, io.massimo + 1);
      if (!s.largo) {
        ret(x, 0, 0, W - 1, TOP - 1, NERO); ret(x, 0, TOP - 1, W - 1, TOP - 1, C[2]);
        for (let i = 0; i < Math.max(CUORI, st.cuori); i++) x.drawImage(i < st.cuori ? CUORE : CUORE_VUOTO, 3 + i * 8, 3);
        x.drawImage(SCINTILLA[0], 45, 4); P.scrivi(x, 52, 3, String(st.scintille), WH, F57);
        P.scrivi(x, 113 - P.largo(z.nome, F35), 4, z.nome, C[6], F35);
        ret(x, 118, 3, 119, 9, WL); ret(x, 122, 3, 123, 9, WL);
        altimetro(W - 4, 48, 208); if (boss) barraCapo(0, TOP);
        accesi().forEach((b, i) => { const by = TOP + (boss ? 13 : 3) + i * 9; x.drawImage(ICONE_BONUS[b[0]], 3, by); ret(x, 12, by + 2, 12 + Math.round(14 * limita(b[1], 0, 1)), by + 3, SEGNI_BONUS[b[0]][1]); });
        const px = st.tattile ? 51 : 3, py = st.tattile ? 231 : 251;
        x.drawImage(VETRI.riquadro, 0, 0, 41, st.tattile ? 20 : 28, px, py, 41, st.tattile ? 20 : 28);
        if (st.tattile) { P.scrivi(x, px + 3, py + 3, liv + (arena ? '' : ' P' + piano + '/' + L.N), WH, F35); P.scrivi(x, px + 3, py + 11, String(st.punti), C[6], F35); croce(26, 256); tondi(106, 256, 71, 267); }
        else { P.scrivi(x, px + 3, py + 3, 'LIV. ' + liv, WH, F35); P.scrivi(x, px + 3, py + 11, arena ? 'IL CAPO' : 'PIANO ' + piano + '/' + L.N, WL, F35); P.scrivi(x, px + 3, py + 19, 'PUNTI ' + st.punti, C[6], F35); }
      } else {
        const dx = s.ox + W, lw = s.ox;      // il quadro di sinistra
        x.fillStyle = 'rgba(7,9,16,.6)'; x.fillRect(0, 0, lw, s.h); x.fillRect(dx, 0, s.w - dx, s.h); ret(x, lw - 1, 0, lw - 1, s.h - 1, C[2]); ret(x, dx, 0, dx, s.h - 1, C[2]);
        P.scrivi(x, 6, 6, 'ZONA ' + (zi + 1) + ' DI ' + ZONE.length + (st.giro ? ' - GIRO ' + (st.giro + 1) : ''), WS, F35);
        const k = P.largo(z.nome, F57, 2) <= lw - 12 ? 2 : 1; P.scrivi(x, 6, 15, z.nome, C[6], F57, k);
        let y = 15 + 9 * k + 5; P.scrivi(x, 6, y, arena ? 'IL CAPO: ' + z.capo : 'LIVELLO ' + (nel + 1) + ' DI ' + (LIVELLI_ZONA - 1), WH, F35); y += 9;
        if (!arena) { P.scrivi(x, 6, y, 'PIANO ' + piano + ' DI ' + L.N, WL, F35); y += 9; } y += 3;
        for (let i = 0; i < Math.max(CUORI, st.cuori); i++) x.drawImage(i < st.cuori ? CUORE : CUORE_VUOTO, 6 + i * 9, y); y += 11;
        x.drawImage(SCINTILLA[0], 6, y + 1); P.scrivi(x, 14, y, String(st.scintille), WH, F57); y += 13;
        P.scrivi(x, 6, y, 'PUNTI', WS, F35); P.scrivi(x, 6, y + 8, String(st.punti), C[7], F57); y += 22;
        accesi().forEach(b => { x.drawImage(ICONE_BONUS[b[0]], 6, y); P.scrivi(x, 16, y, NOMI_BONUS[b[0]], WL, F35); ret(x, 16, y + 7, 16 + Math.round(Math.min(lw - 24, 60) * limita(b[1], 0, 1)), y + 7, SEGNI_BONUS[b[0]][1]); y += 12; });
        if (st.tattile) croce(lw >> 1, s.h - 30);
        else if (s.h - y > 96) { const my = s.h - 90; P.scrivi(x, 6, my - 10, 'IL VIAGGIO', WS, F35); ZONE.forEach((q, i) => { const fatta = i < zi || st.giro > 0 || i <= st.zonaVinta, qui = i === zi, yy = my + (ZONE.length - 1 - i) * 8; ret(x, 6, yy + 1, 8, yy + 3, fatta ? q.C[5] : qui ? WH : WK); P.scrivi(x, 12, yy, q.nome, qui ? q.C[6] : fatta ? WS : WK, F35); if (qui && Math.floor(st.t * 2) % 2) pt(x, 10, yy + 2, WH); }); }
        // il quadro di destra
        altimetro(dx + 9, 16, s.h - (st.tattile ? 78 : 70)); P.scrivi(x, dx + 15, 6, 'ALTEZZA', WS, F35);
        ret(x, s.w - 9, 4, s.w - 8, 10, WL); ret(x, s.w - 5, 4, s.w - 4, 10, WL);
        if (boss && boss.vivo) { P.scrivi(x, dx + 18, 20, z.capo, z.K[3], F35); for (let i = 0; i < boss.vitaMax; i++) { const bx = dx + 18 + (i % 8) * 6, by = 29 + Math.floor(i / 8) * 6; ret(x, bx, by, bx + 4, by + 3, i < boss.vita ? z.K[2] : '#1A1420'); } P.scrivi(x, dx + 18, 44, z.grado, WS, F35); }
        else if (st.evento) { if (Math.floor(st.t * 3) % 2 === 0) P.aCapo(EVENTI.find(e => e[0] === st.evento.tipo)[3], s.w - dx - 22, F35).forEach((r, i) => P.scrivi(x, dx + 18, 20 + i * 8, r, '#FF9CC8', F35)); }
        if (st.tattile) tondi(dx + ((s.w - dx) >> 1) + 12, s.h - 26, dx + ((s.w - dx) >> 1) - 18, s.h - 44);
        else ['FRECCE: MUOVI, SCALE', 'SPAZIO: SALTA', '  E ANCORA IN ARIA', 'X: SCATTO', 'GIÙ IN ARIA: SCHIANTO', 'P: PAUSA  M: SUONI'].forEach((r, i) => P.scrivi(x, dx + 6, s.h - 57 + i * 9, r, i === 2 ? WK : WS, F35));
      }
      st.avvisi.forEach((a, i) => { if (a.t > 2.2 && Math.floor(a.t * 12) % 2) return; const w = P.largo(a.testo, F35), x0 = s.ox + Math.max(2, Math.floor((W - w) / 2)), y = s.top + (boss ? 15 : 5) + i * 10; ret(x, x0 - 3, y, x0 + w + 2, y + 8, 'rgba(7,9,16,.82)'); P.scrivi(x, x0, y + 2, a.testo, a.colore, F35); });
    }
    function riquadro(x0, y0, x1, y1, bordo) { x.fillStyle = 'rgba(7,9,16,.9)'; x.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1); cornice(x, x0, y0, x1, y1, bordo); [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(p => pt(x, p[0], p[1], z.C[2])); }
    const tocca = () => (st.tattile ? 'TOCCA PER ' : 'SPAZIO PER ');
    function carte() {
      const s = st.sch, C = z.C;
      if (st.fase === 'domanda' && st.domanda) {      // la domanda salvavita: in colonna, o affiancata sulla tela larga
        const q = st.domanda, xq = s.largo ? (s.w >> 1) - 121 : 6, yq = s.largo ? Math.round(s.h / 2) - 64 : 42, cx = s.largo ? 0 : 0, lw = s.largo ? s.w : W;
        x.fillStyle = 'rgba(7,9,16,.88)'; x.fillRect(0, s.top, s.w, s.h - s.top);
        alCentro(x, cx, lw, yq - 22, 'DOMANDA SALVAVITA', '#FF9CC8', F57); alCentro(x, cx, lw, yq - 10, q.scelta < 0 ? 'GIUSTA? RIPARTI CON DUE VITE' : q.opz[q.scelta].ok ? 'GIUSTO! SI RIPARTE' : 'SBAGLIATO', q.scelta >= 0 && !q.opz[q.scelta].ok ? '#FF9CC8' : WS, F35);
        riquadro(xq, yq, xq + 117, yq + 104, CY2); const y0 = yq + 7 + Math.max(0, 6 - q.righe.length) * 5; q.righe.forEach((r, i) => P.scrivi(x, xq + 4, y0 + i * 10, r, WH, FT));
        q.opz.forEach((o, i) => {
          const r = postoRisposta(i), xx = r[0], yy = r[1], detto = q.scelta >= 0, giusta = detto && o.ok, errata = detto && q.scelta === i && !o.ok, bordo = giusta ? '#B8F24A' : errata ? '#FF4D9D' : detto ? WK : CY;
          x.fillStyle = giusta ? 'rgba(46,74,20,.95)' : errata ? 'rgba(90,18,56,.95)' : 'rgba(19,26,51,.95)'; x.fillRect(xx, yy, 118, 40); cornice(x, xx, yy, xx + 117, yy + 39, bordo);
          ret(x, xx + 3, yy + 14, xx + 11, yy + 24, bordo); P.scrivi(x, xx + 5, yy + 16, String(i + 1), NERO, F57);
          const ty = yy + 5 + (3 - o.righe.length) * 5; o.righe.forEach((t, j) => P.scrivi(x, xx + 14, ty + j * 10, t, detto && !giusta && !errata ? WS : WH, FT));
        });
        return;
      }
      x.save(); x.translate(s.ox, cartaY());
      if (st.fase === 'carta' && arena) {
        riquadro(8, 48, 121, 218, z.K[2]);
        alCentro(x, 8, 114, 56, 'ZONA ' + (zi + 1) + ': ' + z.nome, WS, F35); alCentro(x, 8, 114, 66, 'IL CAPO', WH, F57);
        const k = P.largo(z.capo, F57, 2) <= 108 ? 2 : 1; alCentro(x, 8, 114, 80, z.capo, z.K[3], F57, k);
        const q = CAPO[Math.floor(st.t * 2) % 4 === 3 ? 1 : 0]; x.drawImage(q, 65 - (q.width >> 1), 104 + (q.height > 40 ? -6 : 0));
        alCentro(x, 8, 114, 152, 'DIFFICOLTÀ: ' + z.grado, z.grado.length > 9 ? '#FF4D9D' : z.grado === 'DIFFICILE' ? '#FF9CC8' : z.grado === 'MEDIO' ? '#FFE38A' : '#B8F24A', F35);
        P.aCapo(CONSIGLI[zi], 104, F35).slice(0, 3).forEach((r, i) => alCentro(x, 8, 114, 166 + i * 8, r, WL, F35));
        if (Math.floor(st.t * 2) % 2 === 0) alCentro(x, 8, 114, 207, tocca() + 'COMINCIARE', C[7], F35);
      } else if (st.fase === 'carta' && nel === 0) {
        riquadro(8, 48, 121, 218, C[5]);
        alCentro(x, 8, 114, 55, 'ZONA ' + (zi + 1) + ' DI ' + ZONE.length + (st.giro ? ' - GIRO ' + (st.giro + 1) : ''), WS, F35);
        alCentro(x, 8, 114, 65, z.nome, C[6], F57, P.largo(z.nome, F57, 2) <= 108 ? 2 : 1);
        const q = CAPO[Math.floor(st.t * 2) % 4 === 3 ? 1 : 0]; x.drawImage(q, 65 - (q.width >> 1), 82 + (q.height > 40 ? -8 : 0));
        alCentro(x, 8, 114, 126, 'IL CAPO: ' + z.capo, z.K[3], F35); alCentro(x, 8, 114, 134, 'DAL BASSO: ' + z.marea, z.M[1], F35);
        P.aCapo(z.frase, 104, FT).slice(0, 5).forEach((r, i) => P.scrivi(x, 13, 145 + i * 10, r, WL, FT));
        if (!st.tattile) alCentro(x, 8, 114, 199, 'SPAZIO: SALTA  X: SCATTO', WS, F35);
        if (Math.floor(st.t * 2) % 2 === 0) alCentro(x, 8, 114, 209, tocca() + 'COMINCIARE', C[7], F35);
      } else if (st.fase === 'carta') {
        riquadro(18, 104, 111, 158, C[5]);
        alCentro(x, 18, 94, 111, z.nome, WS, F35); alCentro(x, 18, 94, 121, 'LIVELLO ' + (nel + 1) + ' DI ' + (LIVELLI_ZONA - 1), C[7], F57);
        alCentro(x, 18, 94, 135, nel === LIVELLI_ZONA - 2 ? 'POI TOCCA A ' + z.capo : L.N + ' PIANI', nel === LIVELLI_ZONA - 2 ? z.K[3] : WL, F35);
        if (Math.floor(st.t * 2) % 2 === 0) alCentro(x, 18, 94, 147, tocca() + 'COMINCIARE', C[6], F35);
      } else if (st.fase === 'fuori') {
        const r = st.premio || { cuori: 0, livello: 0 }, vinto = r.capo, prossima = ZONE[(zi + 1) % ZONE.length];
        riquadro(12, 78, 117, vinto ? 196 : 176, vinto ? z.K[3] : C[6]);
        alCentro(x, 12, 106, 86, vinto ? z.capo + ' È SCONFITTO' : z.nome + ' - LIVELLO ' + (nel + 1), WS, F35); alCentro(x, 12, 106, 96, vinto ? 'ZONA SUPERATA!' : 'SUPERATO!', C[7], F57, vinto ? 1 : 2);
        P.scrivi(x, 20, 120, 'VITE RIMASTE', WL, F35); P.scrivi(x, 109 - P.largo('+' + r.cuori, F35), 120, '+' + r.cuori, '#FF9CC8', F35);
        P.scrivi(x, 20, 129, vinto ? 'CAPO' : 'LIVELLO', WL, F35); P.scrivi(x, 109 - P.largo('+' + r.livello, F35), 129, '+' + r.livello, C[6], F35);
        ret(x, 20, 137, 108, 137, WK); P.scrivi(x, 20, 142, 'PUNTI', WH, F57); P.scrivi(x, 109 - P.largo(String(st.punti), F57), 142, String(st.punti), WH, F57);
        if (vinto) { alCentro(x, 12, 106, 158, zi === ZONE.length - 1 ? 'IL VIAGGIO È COMPIUTO!' : 'PROSSIMA ZONA: ' + prossima.nome, zi === ZONE.length - 1 ? '#FFD23F' : prossima.C[6], F35); alCentro(x, 12, 106, 168, zi === ZONE.length - 1 ? 'SI RICOMINCIA, PIÙ DIFFICILE' : 'LA DOMANDA SALVAVITA È DI NUOVO PRONTA', WL, F35); }
        if (Math.floor(st.t * 2) % 2 === 0) alCentro(x, 12, 106, vinto ? 184 : 164, tocca() + 'CONTINUARE', C[7], F35);
      } else if (st.fase === 'pausa') {
        riquadro(18, 96, 111, 174, C[5]); alCentro(x, 18, 94, 103, 'PAUSA', WH, F57);
        [['RIPRENDI', 120], ['ABBANDONA', 146]].forEach((b, i) => { ret(x, 25, b[1], 104, b[1] + 20, i ? '#131A33' : C[3]); cornice(x, 25, b[1], 104, b[1] + 20, i ? WK : C[6]); alCentro(x, 25, 80, b[1] + 7, b[0], i ? WL : C[7], F57); });
      } else if (st.fase === 'attesa') {
        riquadro(14, 120, 115, 150, '#FF4D9D'); alCentro(x, 14, 102, 127, 'VITE FINITE', '#FF9CC8', F57); alCentro(x, 14, 102, 139, 'UNA DOMANDA PUÒ SALVARTI...', WL, F35);
      }
      x.restore();
    }
    function disegna() {
      x.setTransform(1, 0, 0, 1, 0, 0); if (st.sch.largo) ret(x, 0, 0, st.sch.w - 1, st.sch.h - 1, NERO);
      mondoDisegna(); comandi(); carte();
      vista.mostra();
    }
    function passo(ts) {
      giro = requestAnimationFrame(passo);
      const dt = Math.min(1 / 30, Math.max(0, (ts - (ultimo || ts)) / 1000)); ultimo = ts;
      if (!st.finita) { aggiorna(dt); if (st.fase === 'carta' && nel > 0 && !arena && st.tFase > 1.6) comincia(); }
      if (L) disegna();
    }

    /* ---------- tastiera e dita ---------- */
    const TAST = { ArrowLeft: 's', ArrowRight: 'd', ArrowUp: 'u', ArrowDown: 'g', a: 's', d: 'd', w: 'u', s: 'g', A: 's', D: 'd', W: 'u', S: 'g' }, kb = {};
    const SALTO_T = { ' ': 1, z: 1, Z: 1, k: 1, K: 1 }, SCATTO_T_ = { x: 1, X: 1, Shift: 1, c: 1, C: 1, j: 1, J: 1 };
    function unisci() { ['s', 'd', 'u', 'g', 'salto'].forEach(k => { tasti[k] = !!kb[k]; }); dita.forEach(v => { if (v.dir) tasti[v.dir] = true; if (v.salto) tasti.salto = true; }); }
    function suoni() { const muto = Suoni.cambia(), b = nodo.querySelector('[data-fa="suono"]'); if (b) { b.textContent = 'Suoni: ' + (muto ? 'no' : 'sì'); b.setAttribute('aria-pressed', muto ? 'false' : 'true'); } avviso(muto ? 'SUONI SPENTI' : 'SUONI ACCESI', WL); }
    function tastoGiu(ev) {
      if (st.finita || !nodo.isConnected || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const dir = TAST[ev.key], sulBottone = !!(ev.target && ev.target.closest && ev.target.closest('.vi-sopra'));
      if (st.fase === 'gioco') {
        if (dir) { kb[dir] = true; unisci(); ev.preventDefault(); }
        else if (SALTO_T[ev.key]) { if (!ev.repeat) { kb.salto = true; unisci(); salta(); } ev.preventDefault(); }
        else if (SCATTO_T_[ev.key]) { if (!ev.repeat) scatta(); ev.preventDefault(); }
        else if (ev.key === 'p' || ev.key === 'P' || ev.key === 'Escape') { pausa(true); ev.preventDefault(); }
        else if (ev.key === 'm' || ev.key === 'M') suoni();
        return;
      }
      if (st.fase === 'pausa' && (ev.key === 'p' || ev.key === 'P' || ev.key === 'Escape')) { ev.preventDefault(); pausa(false); return; }
      if ((ev.key === 'Enter' || ev.key === ' ') && !sulBottone) { ev.preventDefault(); if (st.fase !== 'domanda' || st.bott.length === 1) premi(0); return; }
      const n = '123'.indexOf(ev.key); if (st.fase === 'domanda' && n >= 0 && st.bott.length === 3) { ev.preventDefault(); premi(n); }
    }
    function tastoSu(ev) { const dir = TAST[ev.key]; if (dir) { kb[dir] = false; unisci(); } else if (SALTO_T[ev.key]) { kb.salto = false; unisci(); } }
    const croceDi = (p, cx, cy) => { const dx = p.x - cx, dy = p.y - cy; return Math.hypot(dx, dy) < 4 ? {} : { dir: Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 's' : 'd') : (dy < 0 ? 'u' : 'g') }; };
    function zona(p) {
      const s = st.sch;
      if (s.largo) {
        if (p.y < 14 && p.x > s.w - 14) return { pausa: true };
        if (p.x < s.ox) return p.y > s.h - 70 ? croceDi(p, s.ox >> 1, s.h - 30) : {};
        if (p.x >= s.ox + W) { const m = s.ox + W + ((s.w - s.ox - W) >> 1); return p.y < s.h - 64 ? {} : p.x < m - 4 && p.y < s.h - 26 ? { scatto: true } : { salto: true }; }
        return {};
      }
      if (p.y < TOP + 6 && p.x > 106) return { pausa: true };
      if (p.y > 214) { if (p.x < 56) return croceDi(p, 26, 256); if (Math.hypot(p.x - 71, p.y - 267) < 13) return { scatto: true }; if (p.x > 84) return { salto: true }; }
      return {};
    }
    function ditoGiu(ev) {
      if (st.fase !== 'gioco') return; ev.preventDefault(); Suoni.sveglia();
      if (ev.pointerType !== 'mouse') st.tattile = true;
      const q = zona(vista.punto(ev)); if (q.pausa) return pausa(true); if (q.scatto) scatta();
      dita.set(ev.pointerId, q); try { tela.setPointerCapture(ev.pointerId); } catch (e) {} unisci(); if (q.salto) salta();
    }
    function ditoVa(ev) { const prima = dita.get(ev.pointerId); if (!prima || prima.salto || prima.scatto) return; const q = zona(vista.punto(ev)); dita.set(ev.pointerId, { dir: q.dir }); unisci(); }
    function ditoSu(ev) { if (dita.delete(ev.pointerId)) unisci(); }
    const rimisura = () => scegliSchermo(), fuoriFuoco = () => { Object.keys(kb).forEach(k => { kb[k] = false; }); dita.clear(); unisci(); pausa(true); };
    document.addEventListener('keydown', tastoGiu); document.addEventListener('keyup', tastoSu);
    tela.addEventListener('pointerdown', ditoGiu); tela.addEventListener('pointermove', ditoVa); tela.addEventListener('pointerup', ditoSu); tela.addEventListener('pointercancel', ditoSu);
    window.addEventListener('resize', rimisura); document.addEventListener('cortex:schermo', rimisura); window.addEventListener('blur', fuoriFuoco);
    function via() {
      cancelAnimationFrame(giro); st.finita = true; nodo.classList.remove('vi-largo');
      document.removeEventListener('keydown', tastoGiu); document.removeEventListener('keyup', tastoSu); window.removeEventListener('resize', rimisura); document.removeEventListener('cortex:schermo', rimisura); window.removeEventListener('blur', fuoriFuoco);
    }
    opzTela.prima = sopraTela;
    carica(); scegliSchermo(); if (!opz.fermo) giro = requestAnimationFrame(passo); setTimeout(rimisura, 60); setTimeout(rimisura, 400);
    return { via, st, premi, aggiorna, disegna, salta, scatta, colpo, pausa, fine, tasti, kb, unisci, io: () => io, livello: () => L, nemici: () => nemici, colpi: () => colpi, pericoli: () => pericoli, capo: () => capo, boss: () => boss, zona: () => z, misura: rimisura, evento, bonus: t => prendiBonus(t, io.x, io.y - 8),
      // per le prove: saltare a un livello, ferire il capo, portare la sonda su un piano
      vaiA(n) { st.livello = n; carica(); }, ferisci: n => { if (boss) ferisci(boss, n || 1); }, comincia,
      porta(i, px) { const p = L.piani[i]; io.x = px == null ? (p.x0 + p.x1) / 2 : px; io.y = p.y; io.vx = io.vy = 0; io.terra = true; io.scala = null; io.piatta = null; io.scatto = 0; st.cam = camDi(); st.camV = 0; } };
  }

  /* ================= la pagina: l'inizio, la partita, la fine ================= */
  function monta(el) {
    el.innerHTML = '<div class="vi"></div>';
    const radice = el.firstChild;
    let partita = null, partenza = 0;
    const smonta = () => { if (partita) { partita.via(); partita = null; } };
    const nomeZona = z => z.nome.charAt(0) + z.nome.slice(1).toLowerCase();
    // una cartolina dello stomaco, per la schermata d'inizio
    function cartolina(tela) {
      const z = ZONE[1], rnd = G.casuale(21), L = generaLivello(z, 2, 0, rnd), arte = dipingiLivello(L, z, 21), x = tela.getContext('2d'), su = L.alto - 190, G_ = germi(z);
      x.imageSmoothingEnabled = false; x.fillStyle = z.fondo; x.fillRect(0, 0, 130, 150); x.drawImage(arte.fondo, 0, -60); x.drawImage(arte.liv, 0, -su);
      const p1 = L.piani[1], p2 = L.piani[2];
      x.globalCompositeOperation = 'lighter'; x.drawImage(P.alone(22, [70, 120, 255], .5, 1.4), 40, p1.y - su - 30); x.drawImage(P.alone(10, z.luceK, .32), 84, p1.y - su - 14); x.globalCompositeOperation = 'source-over';
      x.drawImage(SONDA[2].d, 55, p1.y - su - 24); x.drawImage(G_.rotola.d[0], 88, p1.y - su - 9); x.drawImage(G_.ronda.d[1], 60, p2.y - su - 10); x.drawImage(BOLLE_BONUS.stella, 30, p1.y - su - 18); x.drawImage(MOLLA[0], 100, p2.y - su - 6);
      L.scintille.filter(s => s.y > su && s.y < su + 150).forEach(s => x.drawImage(SCINTILLA[0], s.x - 2, s.y - su - 2));
      x.drawImage(PENOMBRA, 0, 0, 130, 282, 0, 0, 130, 150);
    }
    function inizio() {
      smonta();
      const s = leggi(); partenza = Math.min(partenza, s.zona);
      const zone = s.zona > 0 ? '<div class="vi-zone" role="group" aria-label="Da quale zona partire"><span>Parti da</span>' + ZONE.slice(0, s.zona + 1).map((z, i) => '<button type="button" data-zona="' + i + '" aria-pressed="' + (i === partenza ? 'true' : 'false') + '">' + (i + 1) + ' · ' + esc(nomeZona(z)) + '</button>').join('') + '</div>' : '';
      radice.innerHTML = '<div class="vi-inizio gi-pannello"><div class="vi-inizio-testa"><div><h2>Risali il corpo, una zona alla volta</h2>' +
        '<p>Una piccola sonda parte dall\'intestino e sale fino al cervello: dieci zone, ognuna con cinque livelli e poi il suo capo. Sui piani rotolano i germi, dal basso la marea non smette di salire; lungo la strada ci sono molle, nastri, bonus e qualche imprevisto.</p>' +
        '<ul class="vi-tasti"><li><b>Tastiera</b> frecce per muoversi e per le scale, spazio per saltare (una seconda volta anche in aria), X per lo scatto, P per la pausa</li><li><b>Telefono</b> la croce a sinistra, «Salta» e lo scatto a destra: meglio a schermo intero</li><li><b>I germi</b> si saltano, oppure ci si cade sopra per schiacciarli; quelli con le punte no</li></ul></div>' +
        '<canvas class="vi-cartolina" width="130" height="150" aria-hidden="true"></canvas></div>' + zone +
        '<div class="gi-azioni"><button type="button" class="btn-grad" data-fa="via">Comincia</button></div>' +
        '<p class="vi-nota">' + (s.record ? 'Il tuo record: ' + G.fmt(s.record) + ' punti' + (s.capi > 0 ? ', ' + s.capi + (s.capi === 1 ? ' capo battuto' : ' capi battuti') + ' su ' + ZONE.length : '') + '. ' : '') + 'Ogni partita costa una vita. Battuto un capo, si può ripartire dalla zona dopo.</p></div>';
      try { cartolina(radice.querySelector('.vi-cartolina')); } catch (e) {}
    }
    function via(prova) {
      if (!prova && !G.vita('viaggio')) { G.senzaVite(radice, inizio); return null; }
      smonta(); Suoni.sveglia();
      radice.innerHTML = '<div class="vi-partita"><div class="vi-tela"><div class="vi-sopra"></div></div><p class="vi-voce" aria-live="polite"></p>' +
        '<div class="vi-sotto"><button type="button" class="gi-sec" data-fa="suono" aria-pressed="' + (Suoni.muto() ? 'false' : 'true') + '">Suoni: ' + (Suoni.muto() ? 'no' : 'sì') + '</button><button type="button" class="gi-sec" data-fa="pausa">Pausa</button></div></div>';
      cambia((s, di) => { di.partite = (+di.partite || 0) + 1; });
      partita = Partita(radice.firstChild, Object.assign({ zona: partenza }, prova), fine);
      if (!prova) G.scorri(radice, 70);
      return partita;
    }
    function fine(r) {
      const prima = leggi().record, nuovo = r.punti > prima;
      cambia((s, di) => { if (r.punti > s.record) s.record = r.punti; s.piani = Math.max(+s.piani || 0, r.piani); s.livelli = (+s.livelli || 0) + r.livelli; di.piani = (+di.piani || 0) + r.piani; di.livelli = (+di.livelli || 0) + r.livelli; di.capi = (+di.capi || 0) + r.capi; di.punti = Math.max(+di.punti || 0, r.punti); });
      G.alProfilo(); if (window.CortexVite) window.CortexVite.fineParita('viaggio');
      smonta();
      const d = r.sbagliata, dove = esc(r.zona.charAt(0) + r.zona.slice(1).toLowerCase()) + (r.nel === LIVELLI_ZONA - 1 ? ', davanti al capo' : ', livello ' + (r.nel + 1)) + (r.giro ? ' (giro ' + (r.giro + 1) + ')' : '');
      radice.innerHTML = '<div class="vi-fine gi-pannello"><h2>' + (nuovo && r.punti > 0 ? 'Nuovo record!' : 'Partita finita') + '</h2>' +
        '<p class="vi-totale"><b>' + G.fmt(r.punti) + '</b><span>punti · ' + r.piani + (r.piani === 1 ? ' piano salito' : ' piani saliti') + ' · ' + r.livelli + (r.livelli === 1 ? ' livello superato' : ' livelli superati') + (r.capi ? ' · ' + r.capi + (r.capi === 1 ? ' capo battuto' : ' capi battuti') : '') + ' · fin dentro: ' + dove + '</span></p>' +
        (d ? '<h3>Da ripassare</h3><ul class="vi-ripasso"><li><b>' + esc(d.q) + '</b><span>' + esc(d.giusta) + '</span>' + (d.cap && d.slug ? '<a href="' + esc(new URL('corsi/' + d.slug + '/index.html', G.BASE).href) + '">' + esc(d.cap) + '</a>' : '') + '</li></ul>' : '') +
        '<div class="gi-azioni"><button type="button" class="btn-grad" data-fa="via">Un\'altra partita</button><button type="button" class="gi-sec" data-fa="inizio">Indietro</button></div></div>';
      G.scorri(radice, 90);
      const b = radice.querySelector('.btn-grad'); if (b) { try { b.focus({ preventScroll: true }); } catch (e) {} }
    }
    radice.addEventListener('click', ev => {
      const zo = ev.target.closest('[data-zona]'); if (zo) { partenza = +zo.getAttribute('data-zona'); radice.querySelectorAll('[data-zona]').forEach(b => b.setAttribute('aria-pressed', b === zo ? 'true' : 'false')); return; }
      const f = ev.target.closest('[data-fa]'); if (!f) return;
      const che = f.getAttribute('data-fa');
      if (che === 'via') via(); else if (che === 'inizio') inizio();
      else if (che === 'suono') { const muto = Suoni.cambia(); f.textContent = 'Suoni: ' + (muto ? 'no' : 'sì'); f.setAttribute('aria-pressed', muto ? 'false' : 'true'); }
      else if (che === 'pausa' && partita) partita.pausa(true);
    });
    inizio();
    // per le prove automatiche
    el.__viaggio = { via, inizio, partita: () => partita, stato: () => (partita ? partita.st : null), zone: () => ZONE, generaLivello, generaArena, dipingiLivello, dipingiCapo, leggi };
  }
  document.querySelectorAll('[data-viaggio]').forEach(monta);
})();
