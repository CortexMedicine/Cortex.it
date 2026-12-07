/* Cortex: avatar a strati in pixel art.
   Ogni parte (testa, capelli, occhi, vestiti, accessori...) e' una funzione che riceve il contesto c (colori e attrezzi)
   e restituisce un pezzo di SVG su una tela di 200x200 unita'. La figura viene poi disegnata a bordi netti su una
   griglia di pochi pixel e ingrandita senza sfumare (vedi in fondo al file): colori pieni, ombre nette, contorno scuro.
   Le parti "accese" (occhi, tatuaggi, visori, punte dei capelli) usano il colore della Luce scelta. */
(function (radice) {
  'use strict';

  /* ---------- colori ---------- */
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function hex(r, g, b) { return '#' + [r, g, b].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join(''); }
  function mescola(a, b, k) { const x = rgb(a), y = rgb(b); return hex(x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k); }
  const scuro = (c, k) => mescola(c, '#05060F', k);
  const chiaro = (c, k) => mescola(c, '#FFFFFF', k);
  const lum = c => { const x = rgb(c); return (0.299 * x[0] + 0.587 * x[1] + 0.114 * x[2]) / 255; };
  const INK = '#0A0D1E';
  const ACCIAIO = [[0, '#F4F7FF'], [.28, '#9BA6BF'], [.5, '#5B6580'], [.72, '#C4CCDF'], [1, '#6F7993']];
  const ORO = [[0, '#FFF3B0'], [.3, '#F2B93B'], [.55, '#A8691A'], [.78, '#FFD86B'], [1, '#B97A1E']];
  const OLO = [[0, '#7CFFCB'], [.3, '#6CB8FF'], [.6, '#C59BFF'], [.82, '#FF8CC8'], [1, '#FFE08A']];

  /* ---------- tavolozze ---------- */
  // c = colore di base; g = sfumatura (se c'e'); lv = livello che lo sblocca
  const PELLE = [
    { id: 'p1', nome: 'Porcellana', c: '#FFDFC8' },
    { id: 'p2', nome: 'Chiara', c: '#F3C6A0' },
    { id: 'p3', nome: 'Dorata', c: '#DFA473' },
    { id: 'p4', nome: 'Ambrata', c: '#C28250' },
    { id: 'p5', nome: 'Bruna', c: '#9C5F3A' },
    { id: 'p6', nome: 'Ebano', c: '#6F422B' },
    { id: 'p7', nome: 'Rosata', c: '#F6CCB5' },
    { id: 'p8', nome: 'Olivastra', c: '#C4A078' },
    { id: 'p9', nome: 'Mogano', c: '#84502F' },
    { id: 'p10', nome: 'Cacao', c: '#55311F' },
    { id: 'p-menta', nome: 'Verde alieno', c: '#63E6A4' },
    { id: 'p-cielo', nome: 'Blu', c: '#63B3FF' },
    { id: 'p-lilla', nome: 'Lilla', c: '#B497FF' },
    { id: 'p-rosa', nome: 'Rosa shocking', lungo: 'Pelle rosa shocking', c: '#FF74B4', lv: 2 },
    { id: 'p-rosso', nome: 'Rosso demone', lungo: 'Pelle rosso demone', c: '#E2464C', lv: 4 },
    { id: 'p-pietra', nome: 'Pietra', lungo: 'Pelle di pietra', c: '#8F99AD', fredda: true, lv: 7 },
    { id: 'p-ossidiana', nome: 'Ossidiana', lungo: 'Pelle di ossidiana', c: '#2C3150', fredda: true, lv: 10 },
    { id: 'p-cromo', nome: 'Cromo', lungo: 'Pelle cromata', c: '#AAB4CC', g: ACCIAIO, fredda: true, lv: 14 },
    { id: 'p-oro', nome: 'Oro', lungo: 'Pelle d\'oro', c: '#E0A93A', g: ORO, fredda: true, lv: 21 },
    { id: 'p-olo', nome: 'Olografica', lungo: 'Pelle olografica', c: '#9FB6FF', g: OLO, fredda: true, lv: 27 },
    { id: 'p-galassia', nome: 'Galassia', lungo: 'Pelle galassia', c: '#3B2A7A', g: [[0, '#0D1B4D'], [.4, '#4B2A8F'], [.7, '#B13C9A'], [1, '#1A2C6E']], stelle: true, fredda: true, lv: 34 }
  ];
  const TINTE = [
    { id: 't-nero', nome: 'Nero', c: '#1E1C2E' },
    { id: 't-moro', nome: 'Castano scuro', c: '#402B1F' },
    { id: 't-castano', nome: 'Castano', c: '#76492C' },
    { id: 't-miele', nome: 'Biondo scuro', c: '#AC7D40' },
    { id: 't-biondo', nome: 'Biondo', c: '#E5BC66' },
    { id: 't-rosso', nome: 'Rosso', c: '#BA472B' },
    { id: 't-grigio', nome: 'Grigio', c: '#9FA7B9' },
    { id: 't-rosa', nome: 'Rosa neon', c: '#FF4D9D' },
    { id: 't-ciano', nome: 'Ciano', c: '#35DDF2' },
    { id: 't-platino', nome: 'Platino', lungo: 'Capelli platino', c: '#EEF1F8', lv: 2 },
    { id: 't-fitc', nome: 'Verde FITC', lungo: 'Capelli verde FITC', c: '#3DF5A6', lv: 3 },
    { id: 't-viola', nome: 'Viola', lungo: 'Capelli viola', c: '#A46BFF', lv: 5 },
    { id: 't-dapi', nome: 'Blu DAPI', lungo: 'Capelli blu DAPI', c: '#5B8CFF', lv: 7 },
    { id: 't-arancio', nome: 'Arancio', lungo: 'Capelli arancio', c: '#FF8A3D', lv: 9 },
    { id: 't-oceano', nome: 'Oceano', lungo: 'Capelli color oceano', c: '#4FC0E8', g: [[0, '#3DF5A6'], [1, '#5B6CFF']], lv: 11 },
    { id: 't-tramonto', nome: 'Tramonto', lungo: 'Capelli color tramonto', c: '#FF7A7A', g: [[0, '#FFC24D'], [.55, '#FF4D9D'], [1, '#8A3DFF']], lv: 15 },
    { id: 't-ghiaccio', nome: 'Ghiaccio', lungo: 'Capelli di ghiaccio', c: '#BFE9FF', g: [[0, '#F2FDFF'], [1, '#5FA8FF']], lv: 19 },
    { id: 't-fuoco', nome: 'Fuoco', lungo: 'Capelli di fuoco', c: '#FF7A2E', g: [[0, '#FFE96B'], [.45, '#FF6A2B'], [1, '#B5179E']], lv: 23 },
    { id: 't-fluo', nome: 'Fluorescenza', lungo: 'Capelli fluorescenti', c: '#5B8CFF', g: [[0, '#3DF5A6'], [.5, '#5B8CFF'], [1, '#FF4D9D']], lv: 29 },
    { id: 't-arcobaleno', nome: 'Arcobaleno', lungo: 'Capelli arcobaleno', c: '#7CE08A', g: [[0, '#FF5B6E'], [.25, '#FFC24D'], [.5, '#4DF0A0'], [.75, '#4DA6FF'], [1, '#B56BFF']], lv: 36 }
  ];
  // la Luce: il colore di cio' che e' "acceso" (occhi, tatuaggi, visori, dettagli dei vestiti)
  const LUCI = [
    { id: 'l-ciano', nome: 'Ciano', c: '#45E6FF' },
    { id: 'l-verde', nome: 'Verde FITC', c: '#3DF5A6' },
    { id: 'l-rosa', nome: 'Rosa TRITC', c: '#FF4D9D' },
    { id: 'l-oro', nome: 'Oro', c: '#FFC94D' },
    { id: 'l-viola', nome: 'Viola', lungo: 'Luce viola', c: '#B06BFF', lv: 3 },
    { id: 'l-rosso', nome: 'Rosso', lungo: 'Luce rossa', c: '#FF4545', lv: 6 },
    { id: 'l-bianco', nome: 'Bianco', lungo: 'Luce bianca', c: '#F2F7FF', lv: 9 },
    { id: 'l-arancio', nome: 'Arancio', lungo: 'Luce arancio', c: '#FF8A2E', lv: 13 }
  ];
  const COLORI = [
    { id: 'k-blu', nome: 'Blu', c: '#4F7DF5' },
    { id: 'k-menta', nome: 'Menta', c: '#27C99A' },
    { id: 'k-rosa', nome: 'Rosa', c: '#F5538F' },
    { id: 'k-giallo', nome: 'Giallo', c: '#F4BC3E' },
    { id: 'k-rosso', nome: 'Rosso', c: '#E2424F' },
    { id: 'k-viola', nome: 'Viola', c: '#8E61F2' },
    { id: 'k-grigio', nome: 'Grigio', c: '#8590A8' },
    { id: 'k-notte', nome: 'Blu notte', c: '#2A3157' },
    { id: 'k-bianco', nome: 'Bianco', c: '#E9EEF8' },
    { id: 'k-nero', nome: 'Nero', c: '#171A2E' },
    { id: 'k-cromo', nome: 'Cromo', lungo: 'Vestiti cromati', c: '#AAB4CC', g: ACCIAIO, lv: 8 },
    { id: 'k-lava', nome: 'Lava', lungo: 'Vestiti color lava', c: '#F0562E', g: [[0, '#FFD45E'], [.5, '#F0462E'], [1, '#6E1238']], lv: 12 },
    { id: 'k-oro', nome: 'Oro', lungo: 'Vestiti d\'oro', c: '#E0A93A', g: ORO, lv: 17 },
    { id: 'k-olo', nome: 'Olografico', lungo: 'Vestiti olografici', c: '#9FB6FF', g: OLO, lv: 25 }
  ];

  /* ---------- attrezzi ---------- */
  const per = (lista, id) => lista.find(x => x.id === id) || lista[0];
  // riflette a destra cio' che e' disegnato a sinistra (per i dettagli senza bordo di luce)
  const specchio = s => s + `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;
  const linea = (d, col, w, extra) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra || ''}/>`;
  // riflette un percorso (solo comandi M L C Q Z con coordinate assolute) rispetto all'asse della figura
  const rifletti = d => { let i = 0; return d.replace(/-?\d+(?:\.\d+)?/g, n => (i++ % 2 === 0) ? String(Math.round((200 - n) * 10) / 10) : n); };
  const doppio = d => d + rifletti(d);

  /* ---------- testa, collo e creature ----------
     Ogni creatura accetta tutti i pezzi. Alcune hanno occhi, sopracciglia, naso o bocca "suoi" (occhi, sopra, naso, bocca):
     si vedono quando di quel pezzo e' scelto il primo dell'elenco, che vuol dire "della creatura"; ogni altra scelta li sostituisce.
     fissi = i connotati che la creatura non lascia cambiare, perche' con quelli scelti si scontrerebbe (restano i suoi, o niente; vedi «convivenze» in 90-svg.js)
     sotto = cio' che resta sempre sotto gli occhi · extra = cio' che resta sempre sopra · nasoFisso = il naso non si cambia (con anello:
     dove appendere l'anello) · boccaY = di quanto scende la bocca scelta · calvo = nasce senza capelli · senzaCapelli = non ne puo' avere · centro = un occhio solo · led = viso di luce. */
  const TESTA = 'M100 40C124 40 139 57 139 85C139 106 129 122 114 133C109 137 104.5 139 100 139C95.5 139 91 137 86 133C71 122 61 106 61 85C61 57 76 40 100 40Z';
  const ORECCHIE = 'M62 85C56 81 52.5 87 54.5 96C56 102.5 60 105 63 102ZM138 85C144 81 147.5 87 145.5 96C144 102.5 140 105 137 102Z';
  const ORECCHIE_ELFO = 'M63 89C56 85 47 70 41 58C43 78 49 96 56 102C59 104.5 62 104 63.5 102ZM137 89C144 85 153 70 159 58C157 78 151 96 144 102C141 104.5 138 104 136.5 102Z';
  const COLLO = 'M86 118L86 148Q100 158 114 148L114 118Z';
  const NERO = '#05060F';
  // il collo: pieno, in ombra appena sotto il mento (l'ombra che la testa proietta) e con il contorno solo ai lati. Non usa l'ombra delle altre forme
  // (la stessa forma spostata, che lascia scura una falce in basso a destra): sul collo quella falce cadeva sopra il colletto e lasciava chiara
  // la striscia sotto il mento, col risultato di un collo a strisce che sembrava staccato dalla testa; e l'ombra del mento finiva tutta dietro la testa.
  // Sotto niente contorno: la fine del collo la disegnano i vestiti (con lo scollo a V la pelle continua sul petto, senza una riga di traverso).
  function collo(c) {
    return `<path d="${COLLO}" fill="${c.p}"/><path d="M86 124L114 124L114 140Q100 155 86 140Z" fill="${OMBRA}" opacity=".38"/>` + c.bordo('M86 118L86 149M114 149L114 118');
  }
  // le guance: due ovali appena rosati (non sulle pelli di pietra, metallo o galassia)
  const guance = c => c.guance ? `<g fill="${c.guance}" opacity=".3"><ellipse cx="75.5" cy="107" rx="6.6" ry="3.6"/><ellipse cx="124.5" cy="107" rx="6.6" ry="3.6"/></g>` : '';
  function testaUmana(c, orecchie) {
    const conca = orecchie ? '' : specchio(linea('M60.6 88.4Q56.4 91.6 57.6 97.2Q58.4 100.6 61 101.2', c.ps, 1.5, ' opacity=".6"') + linea('M58.2 92.6Q59.6 94 59.2 96.2', c.pl, 1.1, ' opacity=".55"'));
    return c.f(orecchie || ORECCHIE, c.p) + conca + c.f(TESTA, c.p) + guance(c) + (c.stelle ? c.stelle(TESTA) : '');
  }
  const cerchio = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

  const SPECIE = [
    { id: 's-umano', nome: 'Umano', testa: c => testaUmana(c) },
    // c.nascondi (vedi «convivenze» in 90-svg.js): sotto velo, cuffie e casco spaziale le orecchie lunghe dell'elfo diventano quelle di sempre
    { id: 's-elfo', nome: 'Elfo', testa: c => c.nascondi.lati ? testaUmana(c) : testaUmana(c, ORECCHIE_ELFO) +
        specchio(linea('M60.4 97.5Q51.5 87 45.8 66.5', c.ps, 1.5, ' opacity=".55"') + linea('M57.6 93Q52 85 48.6 74', c.pl, 1.1, ' opacity=".5"')) },
    { id: 's-androide', nome: 'Androide', lv: 3,
      testa: c => c.f('M53 80H63V107H53Q48.5 93.5 53 80ZM147 80H137V107H147Q151.5 93.5 147 80Z', '#2B3358') +
        specchio(linea('M54.6 84V103', '#6573A6', 1.2) + `<circle cx="57.6" cy="93.5" r="3" fill="${c.es}"/><circle cx="57.6" cy="93.5" r="2.1" fill="${c.e}"/><circle cx="57.1" cy="93" r=".8" fill="#fff"/>`) +
        c.f(TESTA, c.p) + guance(c) +
        linea('M100 40V46M100 55V63M73 61Q100 70 127 61M65.5 101Q70 119 87 132.5M134.5 101Q130 119 113 132.5M92 137.5L96 130H104L108 137.5', c.ps, 1.2, ' opacity=".6"') +
        linea('M73.6 62.6Q100 71.4 126.4 62.6', c.pl, 1, ' opacity=".45"') + specchio(`<circle cx="68.4" cy="114" r="1.1" fill="${c.ps}" opacity=".7"/><circle cx="72.6" cy="121" r="1.1" fill="${c.ps}" opacity=".7"/>`) +
        `<path d="M96.2 50.5L100 46.4L103.8 50.5L100 54.6Z" fill="${c.e}"/><path d="M98.4 50.2L100 48.4L101.6 50.2Z" fill="#fff" opacity=".8"/>` },
    // la barba finirebbe sotto il muso e i baffi
    { id: 's-felino', nome: 'Felino', lv: 6, fissi: ['barba'],
      // le orecchie a punta restano sotto i cappelli che coprono la testa (e sotto le orecchie da gatto, che prendono il loro posto)
      testa: c => (c.nascondi.orecchie ? '' : c.f('M67 62L56 19Q58 17 61 19L92 43ZM133 62L144 19Q142 17 139 19L108 43Z', c.p) +
        specchio(`<path d="M69 52.5L62.6 29.5L83 43.6Z" fill="${c.guance || c.pl}" opacity=".75"/>` + linea('M67.6 49L64.4 40.6M71.4 48.6L69.6 41.4', '#fff', 1.1, ' opacity=".6"'))) +
        testaUmana(c, 'M0 0') + specchio(linea('M62.4 95.4L70.6 96.6M62.6 101.4L70 101.6', c.ps, 1.9, ' opacity=".5"') + linea('M100 41V49M93 42.6L94.6 50', c.ps, 1.9, ' opacity=".4"')),
      sotto: c => `<g fill="${c.pl}" opacity=".7"><ellipse cx="93.4" cy="112.6" rx="7.4" ry="5.4"/><ellipse cx="106.6" cy="112.6" rx="7.4" ry="5.4"/></g>`,
      naso: c => `<path d="M95.4 103.2H104.6Q105 104.2 100 109.2Q95 104.2 95.4 103.2Z" fill="#F08AA8" stroke="${c.tratto}" stroke-width="1.1" stroke-linejoin="round"/><path d="M97.6 104.4H100.6" stroke="#fff" stroke-width="1" opacity=".7"/>` + linea('M100 109.2V112.4', c.tratto, 1.7),
      bocca: c => linea('M100 112.4Q95 118 90 113.6M100 112.4Q105 118 110 113.6', c.tratto, 1.9),
      extra: c => specchio(`<g fill="${c.tratto}" opacity=".55"><circle cx="89.6" cy="110.6" r=".85"/><circle cx="87" cy="113.4" r=".85"/><circle cx="90.6" cy="114.6" r=".85"/></g>` +
        linea('M85 109.5L63 104.6M85 113L62 114.5M86 116.5L65.5 123.4', '#fff', 1, ' opacity=".7"')) },
    { id: 's-ciclope', nome: 'Ciclope', lv: 9, centro: true,
      testa: c => testaUmana(c),
      occhi: c => {
        const id = 'ci' + c.id(), b = 'M82.5 90.5Q100 70.5 117.5 90.5Q100 108.5 82.5 90.5Z';
        return `<clipPath id="${id}"><path d="${b}"/></clipPath>` +
          `<g clip-path="url(#${id})"><path d="${b}" fill="#EEF3FF"/><circle cx="100" cy="90" r="9" fill="url(#ir${c.u})"/><circle cx="100" cy="90" r="8.5" fill="none" stroke="${c.es}" stroke-width="1.2" opacity=".75"/><circle cx="100" cy="90" r="3.7" fill="${NERO}"/><circle cx="96.8" cy="86.6" r="2.3" fill="#fff"/><circle cx="103.6" cy="93" r="1.1" fill="#fff" opacity=".8"/><path d="M78 70H122V84Q100 76 78 86Z" fill="#232B55" opacity=".36"/></g>` +
          linea('M81.5 91Q100 69 118.5 91', INK, 2.7) + linea('M84.6 80.6Q100 64.6 115.4 80.6', c.ps, 1.4, ' opacity=".55"') + linea('M87 99.6Q100 106.6 113 99.6', c.ps, 1.4, ' opacity=".45"');
      },
      sopra: c => linea('M79 75.6Q100 65 121 75.6', c.sop, 4.2) + linea('M84 71.6Q100 65.4 116 71.6', c.hl || c.sop, 1, ' opacity=".35"') },
    // testaGrande: i copricapi fatti per una testa umana, sull'alieno si ingrandiscono (quelli con «ovunque» vanno bene cosi')
    { id: 's-alieno', nome: 'Alieno', lv: 8, calvo: true, senzaCapelli: true, testaGrande: 'translate(100 88) scale(1.25) translate(-100 -88)',
      testa: c => c.f('M100 28C134 28 152 54 150 84C148 106 131 126 113 136C107 139.5 103 141 100 141C97 141 93 139.5 87 136C69 126 52 106 50 84C48 54 66 28 100 28Z', c.p) +
        specchio(linea('M57.6 99Q66 114 81 124', c.ps, 1.5, ' opacity=".45"') + linea('M72 41Q84 34.6 96 34.4', c.pl, 1.4, ' opacity=".5"') + linea('M81 54Q86 49 92 50', c.ps, 1.2, ' opacity=".35"')) + (c.stelle ? c.stelle('M100 28C134 28 152 54 150 84C148 106 131 126 113 136L87 136C69 126 52 106 50 84C48 54 66 28 100 28Z') : ''),
      occhi: c => specchio(`<path d="M63 86Q72 76 90 87Q94 94 91 99Q76 104 65 95Q61 90 63 86Z" fill="${NERO}"/><path d="M66.5 86.5Q73 80.5 84 85.5" fill="none" stroke="${c.el}" stroke-width="1.6" stroke-linecap="round" opacity=".9"/><ellipse cx="72" cy="88.5" rx="3.4" ry="1.9" fill="#fff" opacity=".85" transform="rotate(-18 72 88.5)"/><circle cx="85.4" cy="95" r="1.3" fill="#fff" opacity=".6"/>` +
        linea('M64.6 97.6Q77 104.6 90.4 100', c.ps, 1.2, ' opacity=".45"')),
      sopra: () => '',
      naso: c => linea('M97.6 108.5L98.6 111.5M102.4 108.5L101.4 111.5', c.tratto, 1.6, ' opacity=".7"') },
    // bocca, occhi e sopracciglia scelti si sommavano ai denti e alle orbite del teschio; la barba finiva sotto i denti
    { id: 's-teschio', nome: 'Teschio', lv: 12, nasoFisso: true, anello: [0, 3], fissi: ['occhi', 'sopracciglia', 'bocca', 'barba'],
      testa: c => {
        const osso = /^url/.test(c.p) ? c.p : mescola(c.pb, '#F3EFE4', .62);
        const ombra = /^url/.test(osso) ? c.ps : scuro(osso, .38);
        return c.f('M100 38C126 38 142 56 142 82C142 96 136.5 106 128.5 112L126.5 126C120.5 134.5 112 140 100 140C88 140 79.5 134.5 73.5 126L71.5 112C63.5 106 58 96 58 82C58 56 74 38 100 38Z', osso) +
          specchio(`<path d="M60.6 72Q64 84 63 96Q59.4 88 60.6 72Z" fill="${ombra}" opacity=".55"/>` + linea('M70.6 107.6Q79 112.4 89 109.6', ombra, 1.6, ' opacity=".7"') + linea('M73 126Q76 116.6 80.4 113', ombra, 1.3, ' opacity=".5"')) +
          linea('M112 46L116.6 54L112.4 59.6L114.6 64', NERO, 1.3, ' opacity=".55"') + linea('M116.6 54L120.6 55.4', NERO, 1, ' opacity=".45"') + linea('M80 46Q100 40 120 46', '#fff', 1.2, ' opacity=".3"');
      },
      // le orbite restano sempre: dentro ci stanno i lumini del teschio oppure gli occhi scelti
      sotto: c => specchio(`<path d="M67.5 90C67.5 80 76 76 84.5 78.5C91.5 80.5 93.5 89 91 96.5C89 102.5 79.5 104.5 73.5 100.5C69.5 98 67.5 94 67.5 90Z" fill="${NERO}"/>`),
      occhi: c => `<circle cx="80.5" cy="90.5" r="3.4" fill="${c.e}"/><circle cx="119.5" cy="90.5" r="3.4" fill="${c.e}"/>`,
      sopra: () => '',
      naso: c => `<path d="M100 100L94.2 110.6Q97.2 113 100 110.4Q102.8 113 105.8 110.6Z" fill="${NERO}"/>`,
      bocca: c => {
        const osso = /^url/.test(c.p) ? c.p : mescola(c.pb, '#F3EFE4', .62);
        const denti = [84.5, 90, 95.5, 101, 106.5].map((x, i) => `<rect x="${x}" y="${i === 0 || i === 4 ? 121.4 : 120.6}" width="4.6" height="${i === 0 || i === 4 ? 6.6 : 8}" rx="1.2" fill="${osso}"/>`).join('');
        return `<path d="M82.6 119.6H117.4V126.6Q100 136.6 82.6 126.6Z" fill="${NERO}" opacity=".85"/>` + denti +
          [87.2, 92.7, 98.2, 103.7, 109.2].map(x => `<rect x="${x}" y="128.6" width="4.2" height="3.6" rx="1" fill="${osso}" opacity=".9"/>`).join('') + linea('M82.6 119.4H117.4', NERO, 1.2, ' opacity=".6"');
      } },
    // le sopracciglia si sommavano all'arcata, le bocche umane non stanno sul muso, le maschere coprivano il muso a meta'; senza capelli ne' peli la tinta non serve
    { id: 's-drago', nome: 'Drago', lungo: 'Testa di drago', lv: 5, calvo: true, senzaCapelli: true, senzaBarba: true, nasoFisso: true, anello: [0, 25], boccaY: 21,
      fissi: ['sopracciglia', 'bocca', 'barba', 'tinta', 'viso'],
      collo: c => c.f('M82 122L79 151Q100 163 121 151L118 122Z', c.p, { rim: 5, top: 0 }) +
        linea('M88 134Q100 139 112 134M86 142Q100 148 114 142M85 150Q100 157 115 150', c.ps, 1.3, ' opacity=".6"') + `<path d="M82 124Q100 143 118 124L118 132Q100 150 82 132Z" fill="${NERO}" opacity=".3"/>`,
      // corna e pinne restano sotto i cappelli che le coprirebbero (e sotto le corna finte, che prendono il loro posto)
      testa: c => (c.nascondi.corna ? '' : c.f('M70 54C57 43 45 28 43 5C53 18 66 27 83 39ZM130 54C143 43 155 28 157 5C147 18 134 27 117 39Z', '#E9E1CE', { rim: 5 })) +
        (c.nascondi.lati ? '' : c.f('M63 72L33 60L44 84L35 99L61 101ZM137 72L167 60L156 84L165 99L139 101Z', c.p, { rim: 5 }) +
        linea('M60 78L42 70M59 88L43 90M139 78L158 70M141 88L157 90', c.ps, 1.2, ' opacity=".7"')) +
        `<path d="M88 44L92.5 27L98 42ZM102 42L107.5 27L112 44ZM95 40L100 16L105 40Z" fill="${c.ps}"/>` +
        c.f('M100 34L124 44L140 62L144 86L134 104L124 118L118 140Q110 152 100 153Q90 152 82 140L76 118L66 104L56 86L60 62L76 44Z', c.p, { luc: .6 }) +
        `<path d="M88.5 104H111.5L116 136Q108 147 100 147.5Q92 147 84 136Z" fill="${c.pl}" opacity=".5"/>` +
        linea('M94 61L100 55L106 61M95 70.5L100 65.5L105 70.5M96 80L100 76L104 80', c.ps, 1.8, ' opacity=".65"') +
        linea('M66 110Q70 114 75 113M125 113Q130 114 134 110M70 62Q76 58 82 60M118 60Q124 58 130 62', c.ps, 1.3, ' opacity=".5"') +
        specchio(linea('M68.6 98.6q3 -3 6 0M74.6 104.6q3 -3 6 0M68.6 108.6q3 -3 6 0M80.6 96.6q3 -3 6 0', c.ps, 1.2, ' opacity=".55"') +
          (c.nascondi.corna ? '' : linea('M49.4 21.4L55.6 17.6M52.6 29L59.8 24.8M57.4 36.4L65 31.6', '#B6AA8E', 1.5))),
      // l'arcata sopra gli occhi resta sempre; occhi a fessura, narici e zanne sono i suoi
      sotto: c => specchio(`<path d="M61 80.5L84 73L97 87L84 84.5L66 89.5Z" fill="${c.ps}"/>`),
      occhi: c => specchio(`<path d="M68 91L88 86.5L92.5 92.5L76 97Z" fill="${c.el}"/><path d="M80.4 87.6L82.2 95.6" stroke="${NERO}" stroke-width="2" stroke-linecap="round"/>`),
      sopra: () => '',
      naso: c => specchio(`<ellipse cx="93.6" cy="132" rx="2" ry="3.2" fill="${NERO}" opacity=".75" transform="rotate(22 93.6 132)"/>`),
      bocca: c => specchio(`<path d="M84.6 137.5L87.2 148.5L90.4 139.5Z" fill="#F4F7FF"/>`) + linea('M82 137Q91 141.5 100 139.5Q109 141.5 118 137', NERO, 1.6, ' opacity=".7"') },
    // senzaCapelli/senzaBarba: sulla testa a scatola capelli e barba non stanno (vedi «convivenze» in 90-svg.js)
    // sullo schermo occhiali, maschere e tatuaggi si sovrapponevano al viso di luce; niente naso, niente peli (e la tinta non serve)
    { id: 's-robot', nome: 'Robot', lv: 15, calvo: true, senzaCapelli: true, senzaBarba: true, led: true, nasoFisso: true, boccaY: -13,
      fissi: ['naso', 'barba', 'tinta', 'tatuaggio', 'occhiali', 'viso'],
      collo: c => c.f('M90 128H110V152H90Z', '#2A3152', { rim: 3, top: 0 }) + linea('M90 136H110M90 142H110M90 148H110', NERO, 1.4, ' opacity=".6"'),
      testa: c => {
        const metallo = /^url/.test(c.p) ? c.p : mescola(c.pb, '#7C88A8', .45);
        return (c.nascondi.antenna ? '' : linea('M100 46V26', '#7C88A8', 2.4) + `<rect x="95.6" y="41.6" width="8.8" height="4.8" rx="1.4" fill="#5B6582"/>` + `<circle cx="100" cy="23" r="4.2" fill="${c.e}"/><circle cx="98.6" cy="21.6" r="1.3" fill="#fff" opacity=".8"/>`) +
          (c.nascondi.lati ? '' : c.f('M46 78H56V104H46Q42 91 46 78ZM154 78H144V104H154Q158 91 154 78Z', '#2A3152', { rim: 4 })) +
          c.f('M67 46H133Q147 46 147 60V118Q147 133 132 133H68Q53 133 53 118V60Q53 46 67 46Z', metallo, { luc: .7, rim: 7 }) +
          `<path d="M68 64H132Q139 64 139 71V108Q139 116 131 116H69Q61 116 61 108V71Q61 64 68 64Z" fill="#050716"/>` +
          `<g fill="#7C88A8"><circle cx="60" cy="53.5" r="1.6"/><circle cx="140" cy="53.5" r="1.6"/><circle cx="60" cy="125.5" r="1.6"/><circle cx="140" cy="125.5" r="1.6"/></g>` +
          `<g stroke="#fff" stroke-width=".7" opacity=".07"><path d="M62 72H138M62 78H138M62 84H138M62 90H138M62 96H138M62 102H138M62 108H138"/></g>` +
          `<path d="M66.6 67.6H86L68.6 96Q65 91 65 84V71Q65 68 66.6 67.6Z" fill="#fff" opacity=".07"/>` +
          `<path d="M68 64H132Q139 64 139 71V108Q139 116 131 116H69Q61 116 61 108V71Q61 64 68 64Z" fill="none" stroke="${c.e}" stroke-width="1" opacity=".28"/>` +
          linea('M60 57.6H140', NERO, 1, ' opacity=".22"') + linea('M66 49.6H134', '#fff', 1.1, ' opacity=".3"') +
          (c.nascondi.lati ? '' : specchio(linea('M47.4 84H53.6M46.6 89H54.4M46.6 94H54.4M47.4 99H53.6', NERO, 1, ' opacity=".5"')));
      },
      // il viso e' uno schermo: i suoi occhi e la sua bocca sono di luce, e di luce diventano anche i tratti dei pezzi scelti
      occhi: c => `<rect x="76" y="78" width="10.5" height="15" rx="5.2" fill="${c.e}"/><rect x="113.5" y="78" width="10.5" height="15" rx="5.2" fill="${c.e}"/>`,
      sopra: () => '',
      naso: () => '',
      bocca: c => `<path d="M88 102.5Q100 109.5 112 102.5" fill="none" stroke="${c.e}" stroke-width="2.6" stroke-linecap="round"/>` }
  ];

  /* ---------- capelli ----------
     dietro: sotto la testa · davanti: sopra la fronte · spalle: ciocche davanti ai vestiti */
  const ciocche = (c, d, w) => linea(d, c.hl, w || 1.3, ' opacity=".4"');
  // il riflesso lucido sulla chioma (una striscia chiara curva) e le divisioni tra le ciocche (righe d'ombra)
  const lucida = (c, d, w) => linea(d, c.hl, w || 2.3, ' opacity=".6"');
  const fili = (c, d, w) => linea(d, c.hs, w || 1.4, ' opacity=".6"');
  const CALOTTA = 'M60 88C56 58 74 36 100 36C126 36 144 58 140 88C136 72 124 58 100 57C76 58 64 72 60 88Z';
  // una ciocca spessa (dread, cavi): corpo, segni trasversali, filo di luce sul lato esterno e punta accesa
  function ciocca(c, x, y, x2, y2, k, o) {
    o = o || {};
    const mx = (x + x2) / 2 + k, my = (y + y2) / 2, d = `M${x} ${y}Q${mx} ${my} ${x2} ${y2}`, sx = x2 < 100;
    return linea(d, o.col || c.hb, o.w || 10) + linea(d, c.hs, o.w || 10, ' stroke-dasharray="1.3 8.5" opacity=".85"') +
      linea(d, c.hl, 1.6, ` opacity=".35" transform="translate(${sx ? -2.6 : 2.6} 0)"`) +
      (o.perla === false ? '' : `<rect x="${mx - k / 2 - 5.6}" y="${my - 2.4}" width="11.2" height="5" rx="2.2" fill="${c.e}" transform="rotate(${k * 1.6} ${mx - k / 2} ${my})"/>`) +
      (o.punta === false ? '' : c.acceso(`<circle cx="${x2}" cy="${y2}" r="3.4" fill="${c.el}"/>`, .9));
  }
  const RICCI_C = [[72, 52, 13], [88, 42, 14], [106, 40, 14], [124, 48, 13], [136, 63, 11], [63, 66, 11], [98, 53, 12], [116, 58, 10], [80, 62, 10], [60, 82, 8.5], [140, 80, 8.5]];
  const AFRO_C = [[100, 62, 44]].concat(Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1.02 + i * 1.96 / 12); return [100 + Math.cos(a) * 43, 64 + Math.sin(a) * 41, 13.5]; }));
  const cerchi = (l, meno) => l.map(a => cerchio(a[0], a[1], a[2] - (meno || 0))).join('');
  const RICCI = cerchi(RICCI_C), AFRO = cerchi(AFRO_C);
  // una massa di riccioli: la forma con il suo contorno, poi di nuovo il colore poco piu' dentro (copre i contorni dove i riccioli si toccano)
  // e su ogni ricciolo un filo di luce in alto a sinistra e uno d'ombra in basso a destra
  const riccioli = (c, l, o) => c.f(cerchi(l), c.h, o) + `<path d="${cerchi(l, 1.8)}" fill="${c.h}"/>` +
    l.filter(a => a[2] < 20).map(([x, y, r]) => linea(`M${(x - r * .62).toFixed(1)} ${(y - r * .05).toFixed(1)}Q${(x - r * .5).toFixed(1)} ${(y - r * .58).toFixed(1)} ${x.toFixed(1)} ${(y - r * .64).toFixed(1)}`, c.hl, 1.3, ' opacity=".5"') +
      linea(`M${(x + r * .6).toFixed(1)} ${(y + r * .1).toFixed(1)}Q${(x + r * .48).toFixed(1)} ${(y + r * .6).toFixed(1)} ${x.toFixed(1)} ${(y + r * .66).toFixed(1)}`, c.hs, 1.3, ' opacity=".6"')).join('');
  const CAPELLI = [
    { id: 'c-corto', nome: 'Corti',
      davanti: c => c.f('M60 90C56 56 76 33 102 33C128 33 144 54 140 90C138 78 134 70 128 63.5L123.5 69L117.6 60.4L110 66.4L102.6 59.4L93.6 65.4L86.6 58.4L77.6 64.6L71.6 59.4C65.6 67 62 77 60 90Z', c.h) +
        fili(c, 'M80 61Q86 50 97 44.6M101.6 58Q107 49 117 45.6M118.6 59Q124 52.6 131 52M66.6 72Q70 62 78 56') +
        lucida(c, 'M69.6 52.6Q83 40.4 101.6 38.6') + lucida(c, 'M108 38.6Q117 39 123.6 43.4', 1.6) },
    { id: 'c-ciuffo', nome: 'Ciuffo',
      davanti: c => c.f('M60 90C55 60 70 36 96 32C104 22 126 20 136 30C130 30 126 33 124 36C138 44 144 64 140 90C138 78 134 68 127 61C112 70 88 70 70 60C65 68 61 78 60 90Z', c.h) +
        fili(c, 'M80 58Q96 46 120 44M92 63Q108 54 128 55M72 64Q74 56 82 50') + lucida(c, 'M98.6 31Q112 24 128.6 27.6') + lucida(c, 'M72 52Q80 42 92 38', 1.8) },
    { id: 'c-rasato', nome: 'Rasati',
      davanti: c => `<g opacity=".92">${c.f('M60.5 84C58 56 76 38 100 38C124 38 142 56 139.5 84C136 68 126 57 100 57C74 57 64 68 60.5 84Z', c.h, { rim: 4 })}</g>` +
        linea('M64.5 71L75 62.5M66 78L78.5 68.5', c.pb, 1.4, ' opacity=".85"') + lucida(c, 'M76 47Q90 40.6 106 41', 1.7) +
        `<g fill="${c.hs}" opacity=".55">${[[84, 48], [96, 45], [108, 46], [120, 50], [90, 52], [102, 51], [114, 54], [78, 55], [128, 57]].map(p => `<rect x="${p[0]}" y="${p[1]}" width="1.6" height="1.6"/>`).join('')}</g>` },
    { id: 'c-calvo', nome: 'Senza capelli',
      davanti: () => '<ellipse cx="85" cy="54" rx="13" ry="5.5" fill="#fff" opacity=".2" transform="rotate(-24 85 54)"/><ellipse cx="80.6" cy="51.6" rx="4.6" ry="2.2" fill="#fff" opacity=".3" transform="rotate(-24 80.6 51.6)"/>' },
    { id: 'c-ricci', nome: 'Ricci',
      davanti: c => riccioli(c, RICCI_C, { rim: 5 }) },
    { id: 'c-caschetto', nome: 'Caschetto',
      dietro: c => c.f('M54 86C50 52 72 30 100 30C128 30 150 52 146 86L148.6 124Q149 131 142 131.6Q134 132.6 127 128L127 100L73 100L73 128Q66 132.6 58 131.6Q51 131 51.4 124Z', c.h) +
        fili(c, 'M141 96L143 126M133 104L134.6 127M59 96L57 126M67 104L65.4 127'),
      davanti: c => c.f('M59.5 94C55 60 74 34 100 34C126 34 145 60 140.5 94L136 94L134.5 72L126.6 70.4L118.6 72.6L110.6 70.4L100 72.8L89.4 70.4L81.4 72.6L73.4 70.4L65.5 72L64 94Z', c.h) +
        fili(c, 'M80 46L78 70M93 40L92 70M107 40L108 70M120 46L122 70') + lucida(c, 'M68.6 52.6Q100 32 131.4 52.6') },
    { id: 'c-lungo', nome: 'Lunghi',
      dietro: c => c.f('M56 84C52 50 74 30 100 30C126 30 148 50 144 84C146 116 152 150 158 178L150 176L146 186L138 180L134 186L126 181L118 187L110 182L100 188L90 182L82 187L74 181L66 186L62 180L54 186L50 176L42 178C48 150 54 116 56 84Z', c.h) +
        fili(c, 'M59 112Q56 146 50 172M66 124Q63 154 60 178M141 112Q144 146 150 172M134 124Q137 154 140 178M77 122Q76 150 75 178M123 122Q124 150 125 178'),
      davanti: c => c.f('M59 96C53 62 72 34 100 34C128 34 147 62 141 96C139 80 132 66 120 58C112 64 100 67 100 67C100 67 88 64 80 58C68 66 61 80 59 96Z', c.h) +
        fili(c, 'M100 36L100 66M84 44Q76 54 68 70M116 44Q124 54 132 70') + lucida(c, 'M70 56Q84 40 98 37.6') + lucida(c, 'M102 37.6Q116 40 128 52', 1.8) },
    { id: 'c-mossi', nome: 'Mossi',
      dietro: c => c.f('M56 84C52 50 74 30 100 30C126 30 148 50 144 84C150 100 142 112 150 128C156 142 148 152 156 168L132 182Q124 188 116 182Q108 188 100 182Q92 188 84 182Q76 188 68 182L44 168C52 152 44 142 50 128C58 112 50 100 56 84Z', c.h) +
        fili(c, 'M58 100Q52 114 58 126Q64 140 56 156M142 100Q148 114 142 126Q136 140 144 156M64 136Q70 150 62 166M136 136Q130 150 138 166M79 130Q85 144 79 158Q74 168 79 178M121 130Q115 144 121 158Q126 168 121 178'),
      davanti: c => c.f('M59 94C54 62 72 34 100 34C128 34 146 62 141 94C140 80 134 68 124 60C108 64 90 62 78 54C68 64 61 78 59 94Z', c.h) +
        fili(c, 'M80 52Q96 44 118 46M70 66Q74 58 80 54M126 62Q134 70 138 84') + lucida(c, 'M72 54Q86 40 104 38') + lucida(c, 'M110 38.6Q120 40 128 48', 1.7) },
    { id: 'c-coda', nome: 'Coda',
      dietro: c => c.f('M110 36C128 12 158 20 160 50C162 80 152 106 148 132C141 110 143 86 139 68C135 54 124 46 110 36Z', c.h) +
        fili(c, 'M128 26Q150 30 154 58Q156 84 150 112M140 40Q148 60 147 90') + lucida(c, 'M134 22.6Q150 24 156 38', 1.8),
      davanti: c => c.f(CALOTTA, c.h) + fili(c, 'M76 50Q88 40 100 39M100 39Q112 40 124 50') + lucida(c, 'M70 62Q78 46 94 40.6', 1.9) +
        `<path d="M118 37.5Q124.5 40.5 128.5 46.5" fill="none" stroke="${c.es}" stroke-width="4.6" stroke-linecap="round"/><path d="M118 37.5Q124.5 40.5 128.5 46.5" fill="none" stroke="${c.e}" stroke-width="2.6" stroke-linecap="round"/>` },
    { id: 'c-chignon', nome: 'Chignon', lv: 2,
      davanti: c => linea('M111 19L124 10', c.es, 3.4) + linea('M111 19L124 10', c.e, 1.6) + c.f(cerchio(100, 27, 14) + CALOTTA, c.h) +
        fili(c, 'M87.6 27Q100 35 112.4 27M89 20Q100 27.6 111 20M76 50Q88 42 100 41M100 41Q112 42 124 50') + lucida(c, 'M91 19Q96 14.6 103 15', 1.8) + lucida(c, 'M70 62Q78 48 92 43', 1.8) },
    { id: 'c-odango', nome: 'Codini a sfera', lv: 3,
      davanti: c => c.f(cerchio(69, 37, 13.5) + cerchio(131, 37, 13.5) + CALOTTA, c.h) +
        fili(c, 'M58 36Q69 44 80 36M60.6 29Q69 35 78 29M142 36Q131 44 120 36M139.4 29Q131 35 122 29') + lucida(c, 'M61.6 31Q65 26 71 25', 1.7) + lucida(c, 'M123.6 31Q127 26 133 25', 1.7) +
        linea('M61 47Q70 53 80 46.5M139 47Q130 53 120 46.5', c.es, 4.4) + linea('M61 47Q70 53 80 46.5M139 47Q130 53 120 46.5', c.e, 2.4) },
    { id: 'c-dread', nome: 'Dread', lv: 2,
      dietro: c => ciocca(c, 60, 74, 38, 172, -6, { col: c.hs, perla: false, punta: false }) + ciocca(c, 140, 74, 162, 172, 6, { col: c.hs, perla: false, punta: false }) +
        ciocca(c, 64, 66, 48, 186, -4, { col: c.hs, perla: false, punta: false }) + ciocca(c, 136, 66, 152, 186, 4, { col: c.hs, perla: false, punta: false }),
      davanti: c => c.f('M59 88C56 56 74 34 100 33C126 34 144 56 141 88C137 71 128 60 116 56L100 61L84 56C72 60 63 71 59 88Z', c.h) +
        linea('M83 41L79.5 58M93 36.5L91.5 59M107 36.5L108.5 59M117 41L120.5 58M71 52L66 68M129 52L134 68', c.hs, 1.7, ' opacity=".75"') +
        linea('M86 40.6L84 50M100 37V48M114 40.6L116 50', c.hl, 1.4, ' opacity=".45"'),
      spalle: c => ciocca(c, 62, 68, 50, 150, -6, { w: 11 }) + ciocca(c, 69, 56, 62, 172, -3, { perla: false, w: 11 }) + ciocca(c, 131, 56, 138, 172, 3, { perla: false, w: 11 }) + ciocca(c, 138, 68, 150, 150, 6, { w: 11 }) },
    { id: 'c-treccia', nome: 'Treccia', lv: 4,
      davanti: c => c.f(CALOTTA, c.h) + ciocche(c, 'M76 50Q88 40 100 39M100 39Q112 40 124 50'),
      spalle: c => {
        const d = 'M138 92C146 116 132 150 134 182';
        let spire = '';
        for (let i = 0; i < 8; i++) { const y = 100 + i * 10.5, x = 141.5 - Math.sin(i / 7 * 3.1) * 5.5 - i * .5; spire += `M${x - 6.5} ${y - 3.5}L${x} ${y + 3}L${x + 6.5} ${y - 3.5}`; }
        let luci = '';
        for (let i = 0; i < 8; i++) { const y = 100 + i * 10.5, x = 141.5 - Math.sin(i / 7 * 3.1) * 5.5 - i * .5; luci += `M${x - 5} ${y - 4.6}Q${x - 2.4} ${y - 1.4} ${x - .6} ${y + .6}`; }
        return linea(d, FILO, 16.4) + linea(d, c.hb, 14) + linea(spire, c.hs, 2, ' opacity=".85"') + linea(luci, c.hl, 1.5, ' opacity=".6"') +
          `<path d="M127.6 186.4L134 199.6L140.4 186.4Z" fill="${c.hb}" stroke="${FILO}" stroke-width="1.4" stroke-linejoin="round"/>` +
          `<rect x="126.5" y="180.6" width="15" height="6" rx="3" fill="${c.es}"/><rect x="127.6" y="181.6" width="12.8" height="3.4" rx="1.7" fill="${c.e}"/>`;
      } },
    { id: 'c-afro', nome: 'Afro', lv: 5,
      dietro: c => riccioli(c, AFRO_C, { rim: 7 }),
      davanti: c => c.f('M61 90C56 60 72 37 100 37C128 37 144 60 139 90C133 76 121 69 100 69C79 69 67 76 61 90Z', c.h, { rim: 0, vol: 0 }) +
        `<g fill="${c.hl}" opacity=".28"><circle cx="72" cy="36" r="2.2"/><circle cx="96" cy="22" r="2.2"/><circle cx="124" cy="30" r="2.2"/><circle cx="140" cy="54" r="2.2"/><circle cx="60" cy="58" r="2.2"/><circle cx="86" cy="46" r="2.2"/><circle cx="112" cy="46" r="2.2"/><circle cx="100" cy="60" r="2.2"/></g>` },
    { id: 'c-punte', nome: 'A punte', lungo: 'Capelli a punte', lv: 6,
      davanti: c => c.f('M58 92L51 66L62 72L59 43L74 56L78 27L92 46L104 20L112 46L129 29L128 56L145 45L140 72L151 68L142 92C138 76 130 66 120 60L104 66L86 60C72 66 62 78 58 92Z', c.h) +
        fili(c, 'M90 48L95 61M114 48L110 61M70 60L76 66M131 60L125 66') + lucida(c, 'M78 33L83.6 52M104 25L102.4 50', 1.9) + lucida(c, 'M128 34L121.6 50', 1.5) },
    { id: 'c-cresta', nome: 'Cresta', lv: 8,
      davanti: c => `<path d="M62 80C63 62 72 50 87 44L89 62C78 64 68 71 62 80ZM138 80C137 62 128 50 113 44L111 62C122 64 132 71 138 80Z" fill="${c.hb}" opacity=".45"/>` +
        c.f('M88 63L85 33L93 46L95 12L100 37L105 8L107 46L115 29L112 63C106 55.5 94 55.5 88 63Z', c.h, { rim: 5 }) +
        fili(c, 'M93 46L95 60M107 46L105 60') + lucida(c, 'M95.6 16L97.6 50', 1.6) + lucida(c, 'M104.6 12L103.6 34', 1.3) },
    { id: 'c-fiamme', nome: 'Fiamme', lungo: 'Capelli di fiamma', lv: 16,
      davanti: c => c.f('M60 90C52 70 60 56 56 40C66 46 68 54 72 48C70 34 78 24 76 10C88 18 92 30 96 24C98 14 104 8 106 0C114 12 118 24 116 34C122 30 126 24 126 16C136 26 138 40 134 50C140 48 144 42 146 36C150 52 146 72 140 90C136 74 128 64 118 60L100 64L82 60C70 66 62 76 60 90Z', c.h, { rim: 6 }) +
        linea('M78 52C76 44 80 38 82 32M96 46C96 38 100 30 104 22M118 46C120 40 124 34 126 28', c.hl, 1.6, ' opacity=".45"') },
    { id: 'c-tentacoli', nome: 'Tentacoli', lungo: 'Capelli a tentacolo', lv: 26,
      dietro: c => {
        const t = (d, sx) => linea(d, FILO, 13.4) + linea(d, c.hb, 11) + linea(d, c.hs, 11, ' stroke-dasharray="1.4 9" opacity=".7"') + linea(d, c.hl, 1.6, ` opacity=".45" transform="translate(${sx ? -3 : 3} -1)"`) +
          linea(d, c.guance || c.hl, 3.2, ` stroke-dasharray="0 7.4" opacity=".8" transform="translate(${sx ? 2.6 : -2.6} 1.6)"`);
        return t('M64 66C40 70 22 92 20 122C19 140 30 150 40 142C46 137 42 128 36 131', true) + t('M136 66C160 70 178 92 180 122C181 140 170 150 160 142C154 137 158 128 164 131', false) +
          t('M70 50C50 44 32 30 28 14C26 2 38 -2 44 8C47 14 42 20 37 17', true) + t('M130 50C150 44 168 30 172 14C174 2 162 -2 156 8C153 14 158 20 163 17', false);
      },
      davanti: c => c.f(CALOTTA, c.h) + linea('M80 42L76 58M92 37L90.5 58M108 37L109.5 58M120 42L124 58', c.hs, 1.6, ' opacity=".7"') +
        c.acceso(`<circle cx="36" cy="131" r="3.6" fill="${c.el}"/><circle cx="164" cy="131" r="3.6" fill="${c.el}"/><circle cx="37" cy="17" r="3.2" fill="${c.el}"/><circle cx="163" cy="17" r="3.2" fill="${c.el}"/>`, .9),
      spalle: c => ciocca(c, 64, 70, 48, 166, -16, { perla: false, w: 11 }) + ciocca(c, 136, 70, 152, 166, 16, { perla: false, w: 11 }) }
  ];

  /* ---------- occhi ----------
     Disegno l'occhio sinistro (di chi guarda), centro circa (80.6, 91.5): il destro e' il suo riflesso.
     L'iride e' accesa del colore della Luce. */
  function occhio(c, o) {
    o = o || {};
    const bianco = o.bianco || 'M69 93.4Q76.5 82.8 91 91.2Q82.5 100.6 69 93.4Z';
    const id = 'oc' + c.id();
    const r = o.r || 6, cx = o.cx || 80.6, cy = o.cy || 91.6;
    const iride = o.iride ? o.iride(cx, cy, r) :
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#ir${c.u})"/><circle cx="${cx}" cy="${cy}" r="${r - .5}" fill="none" stroke="${c.es}" stroke-width="1" opacity=".75"/>` +
      (o.pupilla ? o.pupilla(cx, cy) : `<circle cx="${cx}" cy="${cy}" r="2.5" fill="${NERO}"/>`) +
      `<circle cx="${cx - 2}" cy="${cy - 2.3}" r="1.6" fill="#fff"/><circle cx="${cx + 2.3}" cy="${cy + 1.9}" r=".8" fill="#fff" opacity=".8"/>`;
    const palpebra = o.palpebra || 'M68.4 93.9Q76.2 81.8 91.5 90.7';
    // l'alone di luce dietro l'occhio solo per gli occhi «accesi» (cyber, ipnotici, neri): sugli altri, senza sfocatura, sembrava un anello di trucco
    const uno = (o.alone ? `<circle cx="${cx}" cy="${cy}" r="${r + 2.2}" fill="${c.e}" opacity="${(o.alone * .42).toFixed(2)}"/>` : '') +
      `<g clip-path="url(#${id})"><path d="${bianco}" fill="${o.sclera || '#EEF3FF'}"/>${iride}${o.sclera ? '' : `<path d="M64 80H96V${cy - 3}Q80 ${cy - 7} 64 ${cy - 1.4}Z" fill="#232B55" opacity=".36"/>`}${o.sopra || ''}</g>` +
      linea(palpebra, INK, 2.3) + (o.extra || '') + linea('M72.6 97.4Q81 100.8 89.4 93.6', c.tratto, 1, ' opacity=".28"');
    return `<clipPath id="${id}"><path d="${bianco}"/></clipPath>` + specchio(uno);
  }
  const chiusi = (c, d) => specchio(linea(d, INK, 2.8));
  const stella = (x, y, r) => `M${x} ${y - r}L${x + r * .28} ${y - r * .28}L${x + r} ${y}L${x + r * .28} ${y + r * .28}L${x} ${y + r}L${x - r * .28} ${y + r * .28}L${x - r} ${y}L${x - r * .28} ${y - r * .28}Z`;
  const OCCHI = [
    { id: 'o-mandorla', nome: 'A mandorla', d: c => occhio(c) },
    { id: 'o-tondi', nome: 'Tondi', d: c => occhio(c, { bianco: 'M69.6 92.4Q80.6 79.6 91.6 92.4Q80.6 103.4 69.6 92.4Z', palpebra: 'M69 92.8Q80.6 78.4 92.2 92.6', r: 6.8, cy: 92 }) },
    { id: 'o-sorridenti', nome: 'Sorridenti', d: c => chiusi(c, 'M71 94.5Q80.6 84 90.2 94.5') },
    { id: 'o-ciglia', nome: 'Con ciglia', d: c => occhio(c, { extra: linea('M68.4 93.9L64.8 91M70.4 90L67.2 86.4M73.6 86.8L71.6 82.8', INK, 1.7) }) },
    { id: 'o-assonnati', nome: 'Assonnati', d: c => occhio(c, { palpebra: 'M68.8 93.4Q80 87 91.2 91.2', sopra: `<path d="M64 80H96V90.6Q80 86.6 64 92.6Z" fill="${c.pb}"/><path d="M64 88.6Q80 84.6 96 88.6V91Q80 87 64 93Z" fill="${NERO}" opacity=".3"/>` }) },
    { id: 'o-decisi', nome: 'Decisi', lv: 2, d: c => occhio(c, { bianco: 'M69 89.8L91.4 93.4Q83 100.8 71.4 95.6Z', palpebra: 'M68 89L92.4 93.2', cy: 93 }) },
    { id: 'o-felini', nome: 'Felini', lv: 4, d: c => occhio(c, { bianco: 'M67.6 90.8Q77.6 83.4 91.4 92.8Q81 100.4 67.6 90.8Z', palpebra: 'M65.2 88.4L67.4 90.4Q77.4 82.4 92 92.4', r: 6.3, pupilla: (x, y) => `<ellipse cx="${x}" cy="${y}" rx="1.3" ry="5.4" fill="${NERO}"/>` }) },
    { id: 'o-cyber', nome: 'Cyber', lv: 7, d: c => occhio(c, { sclera: '#050716', alone: .8, iride: (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r - .8}" fill="none" stroke="${c.e}" stroke-width="1.9"/><circle cx="${x}" cy="${y}" r="1.9" fill="${c.el}"/><path d="M${x - r - 2} ${y}H${x - r + 1.6}M${x + r - 1.6} ${y}H${x + r + 2}M${x} ${y - r - 2}V${y - r + 1.6}M${x} ${y + r - 1.6}V${y + r + 2}" stroke="${c.el}" stroke-width="1.1"/>` }) },
    { id: 'o-stelle', nome: 'A stella', lv: 10, d: c => occhio(c, { iride: (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#ir${c.u})"/><path d="${stella(x, y, r - .6)}" fill="#fff"/>` }) },
    { id: 'o-vuoti', nome: 'Neri', lv: 13, d: c => occhio(c, { sclera: NERO, alone: .7, iride: (x, y) => `<ellipse cx="${x - 3}" cy="${y - 2.6}" rx="3.4" ry="1.9" fill="#fff" opacity=".85" transform="rotate(-22 ${x - 3} ${y - 2.6})"/><path d="M71.5 96.5Q81 99.5 89 93.5" fill="none" stroke="${c.e}" stroke-width="1.2" opacity=".9"/>` }) },
    { id: 'o-spirale', nome: 'Ipnotici', lv: 18, d: c => occhio(c, { bianco: 'M69.6 92.4Q80.6 79.6 91.6 92.4Q80.6 103.4 69.6 92.4Z', palpebra: 'M69 92.8Q80.6 78.4 92.2 92.6', cy: 92, sclera: '#0B0F2A', alone: .8,
      iride: (x, y) => `<path d="M${x} ${y}a1.3 1.3 0 0 1 2.6 0a2.6 2.6 0 0 1 -5.2 0a3.9 3.9 0 0 1 7.8 0a5.2 5.2 0 0 1 -10.4 0a6.5 6.5 0 0 1 13 0" fill="none" stroke="${c.el}" stroke-width="1.25" stroke-linecap="round"/>` }) },
    { id: 'o-x', nome: 'A croce', lv: 22, d: c => specchio(linea('M74 86L87.2 98M87.2 86L74 98', c.e, 4.6) + linea('M74 86L87.2 98M87.2 86L74 98', INK, 2.4)) }
  ];
  // le sopracciglia a pennello: piu' spesse dalla parte del naso, sottili verso la tempia (prima erano un tratto uguale da un capo all'altro).
  // d e' un percorso semplice (M..Q.. o M..L..): la meta' verso il naso si ridisegna piu' spessa sopra quella intera.
  function pennello(d, col, w) {
    const n = (d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    if (n.length !== 4 && n.length !== 6) return linea(d, col, w);
    const p0 = [n[0], n[1]], p1 = n.length === 6 ? [n[2], n[3]] : [(n[0] + n[2]) / 2, (n[1] + n[3]) / 2], p2 = n.length === 6 ? [n[4], n[5]] : [n[2], n[3]];
    const naso = Math.abs(p2[0] - 100) < Math.abs(p0[0] - 100);                        // quale capo sta verso il naso
    const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const t = .45, a = lerp(p0, p1, t), b = lerp(p1, p2, t), m = lerp(a, b, t);      // de Casteljau: il punto a meta' e le due meta'
    const f = v => v.map(x => x.toFixed(1)).join(' ');
    const verso = naso ? `M${f(m)}Q${f(b)} ${f(p2)}` : `M${f(p0)}Q${f(a)} ${f(m)}`;
    return linea(d, col, w * .72) + linea(verso, col, w * 1.08);
  }
  const sopr = (c, d, w) => specchio(pennello(d, c.sop, w || 3.4));
  const SOPRACCIGLIA = [
    { id: 's-dritte', nome: 'Dritte', d: c => sopr(c, 'M69.5 80.5Q80 76 91 79.5') },
    { id: 's-arcuate', nome: 'Arcuate', d: c => sopr(c, 'M69 82Q79 72.5 91.5 79') },
    { id: 's-decise', nome: 'Decise', d: c => sopr(c, 'M68.5 76.5L91.5 82', 3.8) },
    { id: 's-sottili', nome: 'Sottili', d: c => sopr(c, 'M70 80.5Q80 76.5 90.5 79.5', 2) },
    { id: 's-folte', nome: 'Folte', d: c => sopr(c, 'M69 80.5Q80 75 91.5 79.5', 5.2) },
    { id: 's-tagliata', nome: 'Con il taglio', lungo: 'Sopracciglia con il taglio', lv: 3, d: c => pennello('M69.5 80.5Q80 76 91 79.5', c.sop, 3.6) + linea('M109 79.5Q112.5 77.6 116 77.2', c.sop, 3.6) + linea('M120.5 77.4Q126 78.2 130.5 80.5', c.sop, 2.7) },
    { id: 's-alzato', nome: 'Uno alzato', lungo: 'Sopracciglio alzato', lv: 6, d: c => pennello('M69.5 81Q80 76.5 91 80', c.sop, 3.6) + pennello('M109 78Q120 69 131 76', c.sop, 3.6) }
  ];
  // il naso di sempre: l'ombra corta di un lato, la punta e le narici appena accennate, una luce sul dorso
  const NASO = c => linea('M102.2 97Q103.6 102.6 101.6 106.6', c.tratto, 1.5, ' opacity=".42"') + linea('M96.6 108Q100 111 103.6 108.2', c.tratto, 1.8, ' opacity=".68"') +
    `<circle cx="97.8" cy="108.2" r=".9" fill="${c.tratto}" opacity=".45"/><circle cx="102.4" cy="108.4" r=".9" fill="${c.tratto}" opacity=".45"/>` + linea('M99.4 97.5V104', '#fff', 1.1, ' opacity=".16"');
  const NASI = [
    { id: 'n-linea', nome: 'Sottile', d: c => NASO(c) },
    { id: 'n-curvo', nome: 'Curvo', d: c => linea('M101.6 96.5Q97 102 98.6 107.6', c.tratto, 1.6, ' opacity=".5"') + linea('M96.4 108.4Q100 111.4 104 108.6', c.tratto, 1.8, ' opacity=".7"') },
    { id: 'n-largo', nome: 'Largo', d: c => linea('M93.6 107Q95 111.4 100 111.6Q105 111.4 106.4 107', c.tratto, 1.9, ' opacity=".7"') + `<circle cx="96.6" cy="108.6" r="1" fill="${c.tratto}" opacity=".6"/><circle cx="103.4" cy="108.6" r="1" fill="${c.tratto}" opacity=".6"/>` },
    { id: 'n-punto', nome: 'Appena accennato', d: c => `<circle cx="97.6" cy="108.4" r="1.15" fill="${c.tratto}" opacity=".7"/><circle cx="102.4" cy="108.4" r="1.15" fill="${c.tratto}" opacity=".7"/>` },
    { id: 'n-anello', nome: 'Con l\'anello', lungo: 'Anello al naso', lv: 5, d: c => NASO(c) + linea('M97.6 110.4a3.3 3.3 0 0 0 6 .4', '#FFD86B', 1.9) }
  ];
  const DENTI = '<path d="M90 118.6Q100 121.2 110 118.6L108.9 122Q100 124 91.1 122Z" fill="#F6F8FF"/>';
  // la bocca aperta: dentro scuro, il contorno tutto intorno e il labbro di sotto appena rosato
  const boccaAperta = (c, dentro) => `<path d="M87.5 117.5Q100 121 112.5 117.5Q109 130.5 100 130.5Q91 130.5 87.5 117.5Z" fill="#1B0B1E"/>${dentro}` +
    `<path d="M87.5 117.5Q100 121 112.5 117.5Q109 130.5 100 130.5Q91 130.5 87.5 117.5Z" fill="none" stroke="${c.tratto}" stroke-width="1.6" stroke-linejoin="round"/>` +
    (c.led ? '' : linea('M93.6 133Q100 135 106.4 133', c.guance || c.pl, 1.8, ' opacity=".5"')) + linea('M86.4 116.4L88.4 118.6M113.6 116.4L111.6 118.6', c.tratto, 1.3, ' opacity=".7"');
  // il labbro di sotto: un filo rosato (sulle pelli fredde, un filo di luce)
  const labbro = (c, d) => c.led ? '' : linea(d, c.guance || c.pl, 1.8, ` opacity="${c.guance ? .55 : .45}"`);
  const BOCCHE = [
    { id: 'b-sorriso', nome: 'Sorriso', d: c => linea('M88.5 118.5Q100 127.5 111.5 118.5', c.tratto, 2.6) + linea('M86.6 117Q87.6 118.2 87.8 119.8M113.4 117Q112.4 118.2 112.2 119.8', c.tratto, 1.3, ' opacity=".6"') + labbro(c, 'M94.6 127.4Q100 129.2 105.4 127.4') },
    { id: 'b-aperto', nome: 'Sorriso aperto', d: c => boccaAperta(c, DENTI + '<path d="M94.5 128.6Q100 125.6 105.5 128.6Q103 130.5 100 130.5Q97 130.5 94.5 128.6Z" fill="#FF6B8F"/>') },
    { id: 'b-neutra', nome: 'Seria', d: c => linea('M90.6 121Q100 120 109.4 121', c.tratto, 2.6) + labbro(c, 'M95 125.4H105') },
    { id: 'b-piccola', nome: 'Piccola', d: c => linea('M94.5 120Q100 124 105.5 120', c.tratto, 2.6) + labbro(c, 'M97 126.4Q100 127.4 103 126.4') },
    { id: 'b-ghigno', nome: 'Ghigno', lv: 2, d: c => linea('M90 121Q101 125 112 116.5', c.tratto, 2.6) + linea('M111 113.6L113.4 118', c.tratto, 1.6) + labbro(c, 'M96 126.6Q101 127.6 106 125.4') },
    { id: 'b-lingua', nome: 'Linguaccia', lv: 3, d: c => linea('M88.5 118.5Q100 126.5 111.5 118.5', c.tratto, 2.6) +
      `<path d="M95.6 122.6Q96 134.4 100.6 134.4Q105.6 134.4 105.8 122.4Z" fill="#FF6B8F" stroke="${c.tratto}" stroke-width="1.2" stroke-linejoin="round"/><path d="M100.6 124.6V130" stroke="#C93A66" stroke-width="1.1" stroke-linecap="round"/><path d="M97.6 125V128" stroke="#FFB3C6" stroke-width="1" stroke-linecap="round"/>` + linea('M88.5 118.5Q100 126.5 111.5 118.5', c.tratto, 2.6) },
    { id: 'b-zanne', nome: 'Zanne', lv: 6, d: c => linea('M88.5 119Q100 124.5 111.5 119', c.tratto, 2.6) +
      `<path d="M91.8 120.6L94.2 129.4L96.8 121.8ZM103.2 121.8L105.8 129.4L108.2 120.6Z" fill="#F6F8FF" stroke="${c.tratto}" stroke-width="1" stroke-linejoin="round"/>` + labbro(c, 'M97.6 127.6H102.4') },
    { id: 'b-oro', nome: 'Denti d\'oro', lv: 11, d: c => boccaAperta(c, '<path d="M90 118.6Q100 121.2 110 118.6L108.9 122.6Q100 124.6 91.1 122.6Z" fill="#FFD25E"/><path d="M94 119.8V123.4M97 120.2V123.8M100 120.4V124M103 120.2V123.8M106 119.8V123.4" stroke="#A8691A" stroke-width=".8"/><circle cx="96" cy="120.6" r=".7" fill="#fff"/>') },
    { id: 'b-o', nome: 'Stupita', lungo: 'Bocca stupita', lv: 14, d: c => `<ellipse cx="100" cy="122" rx="5.2" ry="6.4" fill="#1B0B1E" stroke="${c.tratto}" stroke-width="1.8"/><path d="M96.6 126.6Q100 124.6 103.4 126.6Q102 128 100 128Q98 128 96.6 126.6Z" fill="#E85A80"/>` + labbro(c, 'M97 131.6Q100 132.6 103 131.6') }
  ];
  const peli = c => /^url/.test(c.h) ? c.h : scuro(c.hb, .12);
  const BARBE = [
    { id: '', nome: 'Nessuna', d: () => '' },
    // corta: un velo di colore e sopra una trama di puntini, solo dentro la forma della barba
    { id: 'ba-corta', nome: 'Corta', d: c => {
      const d = 'M62.5 98C65 121 77 137 100 139C123 137 135 121 137.5 98C131 110 122 114 112 113Q100 109.5 88 113C78 114 69 110 62.5 98Z', id = 'bc' + c.id();
      let punti = '';
      for (let y = 100; y < 140; y += 3.4) for (let x = 62 + ((y / 3.4) % 2) * 1.7; x < 138; x += 3.4) punti += `M${x.toFixed(1)} ${y.toFixed(1)}h1.5v1.5h-1.5Z`;
      return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${peli(c)}" opacity=".26"/><path d="${punti}" fill="${peli(c)}" opacity=".6" clip-path="url(#${id})"/>`;
    } },
    { id: 'ba-baffi', nome: 'Baffi', d: c => c.f('M85.6 115.4Q90 108.4 100 112.2Q110 108.4 114.4 115.4Q115.6 118.6 113.4 120Q107 117.6 100 116.4Q93 117.6 86.6 120Q84.4 118.6 85.6 115.4Z', peli(c), { luce: .18 }) +
      linea('M90 112.6L88.6 116.6M94.6 111.4L93.6 115.6M105.4 111.4L106.4 115.6M110 112.6L111.4 116.6', c.hs, 1.1, ' opacity=".7"') },
    { id: 'ba-pizzetto', nome: 'Pizzetto', lv: 2, d: c => c.f('M90 115.6Q100 111.4 110 115.6Q111.6 127 107 136Q100 141 93 136Q88.4 127 90 115.6ZM92.6 118.4Q100 126.6 107.4 118.4Q100 115.4 92.6 118.4Z', peli(c), { eo: true, luce: .18 }) +
      linea('M96 128.6L97 136M100 129.6V138.6M104 128.6L103 136', c.hs, 1.1, ' opacity=".7"') },
    { id: 'ba-piena', nome: 'Piena', lungo: 'Barba piena', lv: 5, d: c => c.f('M62 96C63 124 76 146 100 149C124 146 137 124 138 96C132 108 122 113 112 112.6Q100 108.6 88 112.6C78 113 68 108 62 96Z', peli(c)) +
      linea('M70 116Q74 128 82 136M78 120Q82 132 90 140M130 116Q126 128 118 136M122 120Q118 132 110 140M100 132V146', c.hs, 1.3, ' opacity=".7"') +
      linea('M66 108Q70 120 76 128M134 108Q130 120 124 128M94 134L95 144', c.hl, 1.2, ' opacity=".4"') },
    { id: 'ba-lunga', nome: 'Da mago', lungo: 'Barba da mago', lv: 12, d: c => c.f('M62 96C62 122 70 142 82 158C90 170 96 180 100 192C104 180 110 170 118 158C130 142 138 122 138 96C132 108 122 113 112 112.6Q100 108.6 88 112.6C78 113 68 108 62 96Z', peli(c)) +
      linea('M90 140Q94 160 100 178M110 140Q106 160 100 178M76 130Q82 146 90 156M124 130Q118 146 110 156', c.hs, 1.3, ' opacity=".7"') +
      linea('M70 116Q74 132 82 144M84 136Q90 152 96 166', c.hl, 1.2, ' opacity=".4"') +
      `<rect x="95.6" y="176" width="8.8" height="5.6" rx="2.2" fill="${c.es}"/><rect x="96.6" y="176.8" width="6.8" height="3" rx="1.4" fill="${c.e}"/>` }
  ];
  // tatuaggi luminosi: brillano del colore della Luce, con sotto un filo piu' scuro dello stesso colore che li fa leggere anche sulla pelle chiara
  const inchiostro = (c, d, w) => linea(d, c.es, w + 1.6, ' opacity=".7"') + linea(d, c.e, w);
  const TATUAGGI = [
    { id: '', nome: 'Nessuno', d: () => '' },
    { id: 'x-ecg', nome: 'Tracciato', d: c => inchiostro(c, 'M63.5 104.5H72.6L76.2 97.4L80.6 111.6L84.2 104.5H89M111 104.5H115.6L119.2 97.4L123.6 111.6L127.2 104.5H136.5', 1.7) +
      `<circle cx="89" cy="104.5" r="1.6" fill="${c.el}"/><circle cx="111" cy="104.5" r="1.6" fill="${c.el}"/>` },
    { id: 'x-stelle', nome: 'Stelle', d: c => `<path d="${stella(126, 104, 5.4)}${stella(135, 96.4, 3.2)}${stella(118.6, 111.6, 2.8)}${stella(131.6, 111, 1.9)}" fill="${c.e}" stroke="${c.es}" stroke-width=".9" stroke-linejoin="round"/>` +
      `<circle cx="126" cy="104" r="1.1" fill="#fff" opacity=".8"/>` },
    { id: 'x-circuiti', nome: 'Circuiti', lv: 2, d: c => inchiostro(c, 'M63 100H70L74 104V114L78 118M66 108H70M134 66L127 59H118L114 55M131 72L126 67M136.4 96H131.6L128 99.6V106', 1.5) +
      `<g fill="${c.el}" stroke="${c.es}" stroke-width=".8"><circle cx="78" cy="118" r="1.9"/><circle cx="66" cy="108" r="1.7"/><circle cx="114" cy="55" r="1.9"/><circle cx="131" cy="72" r="1.7"/><circle cx="128" cy="106" r="1.7"/></g>` },
    { id: 'x-fulmine', nome: 'Fulmine', lv: 4, d: c => `<path d="M125 59L112.6 84L120.6 85L110 113L131 81.4L121.6 80.6L131 61.4Z" fill="${c.e}" stroke="${c.es}" stroke-width="1.1" stroke-linejoin="round"/>` +
      linea('M124 63L116.4 79.6', '#fff', 1.1, ' opacity=".55"') },
    // tribale: tre lame curve attorno all'occhio sinistro
    { id: 'x-tribale', nome: 'Tribale', lv: 7, d: c => `<path d="M61.6 74.6Q70 62.6 88 66.6Q76 68.6 70.6 79.6Q67 72.6 61.6 74.6ZM61 84Q69 90.6 70 106.6Q66.4 98.6 61.6 96ZM65.6 110Q76 112 86 120.6Q74.4 121 65.6 114Z" fill="${c.e}" stroke="${c.es}" stroke-width="1" stroke-linejoin="round"/>` +
      linea('M66 72.6Q72 67.6 80 67.6', '#fff', 1, ' opacity=".5"') },
    { id: 'x-codice', nome: 'Codice a barre', lv: 9, d: c => `<rect x="113.6" y="103.6" width="20.8" height="13.4" rx="1.4" fill="${c.es}" opacity=".35"/>` +
      `<path d="M115.6 105.4V115.2M118 105.4V115.2M121.6 105.4V115.2M124 105.4V115.2M127.6 105.4V115.2M130.4 105.4V115.2M132.4 105.4V115.2" stroke="${c.e}" stroke-width="1.3"/><path d="M119.6 105.4V113M126 105.4V113" stroke="${c.e}" stroke-width=".7"/>` },
    // il terzo occhio: piu' in basso, tra le sopracciglia e l'attaccatura (sotto la frangia si vede comunque in parte)
    { id: 'x-occhio', nome: 'Terzo occhio', lv: 16, d: c => `<path d="M91 68.6Q100 60 109 68.6Q100 77.2 91 68.6Z" fill="${NERO}" stroke="${c.e}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="100" cy="68.6" r="3.6" fill="${c.e}"/><circle cx="100" cy="68.6" r="1.6" fill="${NERO}"/><circle cx="98.8" cy="67.4" r=".8" fill="#fff"/>` +
      linea('M100 58.6V55M93 61L90.6 58.6M107 61L109.4 58.6', c.e, 1.4) },
    { id: 'x-rune', nome: 'Rune', lv: 20, d: c => inchiostro(c, 'M64.6 95.6V103.6M64.6 95.6L68.6 99.6L64.6 101.6M64.6 107V115M64.6 111L68.6 107M64.6 111L68.6 115M135.4 95.6L131.4 103.6M131.4 95.6L135.4 103.6M135.4 107V115L131.4 111L135.4 107', 1.5) }
  ];

  /* ---------- occhiali e visori ---------- */
  const VETRO = '#0A0C1E', FERRO = '#1B2140', ARGENTO = '#D5DCEC', OTTONE = '#E0A93A';
  const OCCHIALI = [
    { id: '', nome: 'Nessuno', d: () => '' },
    { id: 'g-tondi', nome: 'Tondi', d: c => specchio(`<circle cx="80.6" cy="92" r="11.4" fill="#9FD0FF" opacity=".16"/>` + linea('M69.4 90L61 87', INK, 3.4) + `<circle cx="80.6" cy="92" r="11.4" fill="none" stroke="${INK}" stroke-width="3.6"/><circle cx="80.6" cy="92" r="11.4" fill="none" stroke="${ARGENTO}" stroke-width="1.8"/>` +
      linea('M69.4 90L61 87', ARGENTO, 1.6) + linea('M73 86.5Q76 83.5 80 83', '#fff', 1.3, ' opacity=".75"') + linea('M86.6 97.4L88.6 95', '#fff', 1, ' opacity=".5"') + `<circle cx="93.4" cy="96" r="1.3" fill="${ARGENTO}" stroke="${INK}" stroke-width=".7"/>`) +
      linea('M91.9 91Q100 87 108.1 91', INK, 3.4) + linea('M91.9 91Q100 87 108.1 91', ARGENTO, 1.6) },
    { id: 'g-squadrati', nome: 'Squadrati', d: c => specchio(`<rect x="68.4" y="82.6" width="24.6" height="18" rx="4.5" fill="#9FD0FF" opacity=".16"/><rect x="68.4" y="82.6" width="24.6" height="18" rx="4.5" fill="none" stroke="${INK}" stroke-width="3"/><path d="M68.4 88L61 86" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` +
      linea('M71.6 82.8H89.6', '#4D5A8C', 1, ' opacity=".9"') + `<path d="M73 98.6L84.6 85.6H88.6L77 98.6Z" fill="#fff" opacity=".14"/>`) + linea('M93 89Q100 86.5 107 89', INK, 2.6) },
    { id: 'g-sole', nome: 'Da sole', lungo: 'Occhiali da sole', lv: 2, d: c => `<path d="M67 84.5H94Q95 100 81 102.5Q67.5 101 67 84.5ZM106 84.5H133Q132.5 101 119 102.5Q105 100 106 84.5Z" fill="${VETRO}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M68 85.6H93.2Q93.6 89 93 91.6H68.4Q68 88.6 68 85.6ZM107 85.6H132Q132 88.6 131.6 91.6H107Q106.4 89 107 85.6Z" fill="#2A3157" opacity=".8"/><path d="M70 87H82L76 99Q71 96 70 87Z" fill="${c.L}" opacity=".55"/><path d="M121 87H130Q129.5 95 125 99Z" fill="${c.R}" opacity=".55"/>` +
      linea('M66.6 84.4H133.4M61 86L67 85M133 85L139 86', INK, 3.2) + linea('M67 84.5H133M61 86L67 85M133 85L139 86', ARGENTO, 1.6) },
    { id: 'g-benda', nome: 'Benda', lv: 4, d: c => linea('M61 72L97 87M139 68L96 86', INK, 2.4) + linea('M106 82.6L138.6 68.6', '#3A4366', 1, ' opacity=".8"') + c.f('M66 84Q80.6 78 95 86Q94 100.5 80.6 104Q67.5 100 66 84Z', '#1B1F38') +
      linea('M69.4 86Q80.6 81.4 92 88Q91.2 98.4 80.6 101Q70.6 98 69.4 86Z', '#59628C', 1, ' stroke-dasharray="1.6 1.6" opacity=".85"') },
    { id: 'g-visore', nome: 'Visore', lv: 5, d: c => c.f('M53 86H60V98H53Q51 92 53 86ZM147 86H140V98H147Q149 92 147 86Z', '#3A4366') + c.f('M57 84Q100 75 143 84L142.5 99Q100 105 57.5 99Z', VETRO) +
      linea('M62 91.5Q100 85 138 91.5', c.es, 5) + linea('M62 91.5Q100 85 138 91.5', c.e, 2.6) + linea('M64 88Q100 81.5 136 88', '#fff', 1, ' opacity=".4"') + linea('M70 96.6Q100 92.6 130 96.6', c.e, 1, ' opacity=".35"') },
    { id: 'g-monocolo', nome: 'Monocolo', lv: 8, d: c => `<circle cx="119.4" cy="92" r="11.6" fill="#9FD0FF" opacity=".18"/><circle cx="119.4" cy="92" r="11.6" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="119.4" cy="92" r="11.6" fill="none" stroke="${OTTONE}" stroke-width="2.2"/>` +
      linea('M110.4 88.6Q112.6 82.6 119 81.6', '#FFF3B0', 1, ' opacity=".9"') + linea('M113.4 86.6Q116 84 119 83.6', '#fff', 1.3, ' opacity=".75"') + linea('M130.6 95Q142 122 126 152', '#8A5A12', 2.2, ' stroke-dasharray="2.4 1.6"') + linea('M130.6 95Q142 122 126 152', OTTONE, 1.2, ' stroke-dasharray="2.4 1.6"') +
      `<circle cx="131" cy="95.6" r="1.6" fill="${OTTONE}" stroke="${INK}" stroke-width=".7"/>` },
    { id: 'g-vr', nome: 'Visore VR', lv: 11, d: c => linea('M54 88L60 90M146 88L140 90', FERRO, 5) + c.f('M62 77H138Q146 77 146 85V101Q146 108 138 108H113L100 101L87 108H62Q54 108 54 101V85Q54 77 62 77Z', FERRO, { rim: 6, luc: .5 }) +
        c.acceso(`<path d="M64 84H78" stroke="${c.e}" stroke-width="2.2" stroke-linecap="round"/><circle cx="131" cy="84.5" r="1.6" fill="${c.e}"/><circle cx="136" cy="84.5" r="1.6" fill="${c.e}"/>`, .9) + linea('M62 99H86M114 99H138', '#fff', 1, ' opacity=".18"') +
        linea('M100 78.6V99.6', NERO, 1.2, ' opacity=".5"') + linea('M58 88V98M142 88V98', '#5B6699', 1.2, ' opacity=".7"') + linea('M62 79.6H96M104 79.6H136', '#5B6699', 1, ' opacity=".6"') },
    { id: 'g-saldatore', nome: 'Occhialoni', lv: 15, d: c => linea('M56 91H70M130 91H144', INK, 6.6) + linea('M56 91H70M130 91H144', '#5A4030', 4.6) + linea('M58 91H68M132 91H142', '#8A6A50', 1, ' stroke-dasharray="1.4 1.6"') +
      specchio(`<circle cx="80.6" cy="92" r="13" fill="${OTTONE}" stroke="${INK}" stroke-width="1.4"/><circle cx="80.6" cy="92" r="13" fill="url(#vo${c.u})"/><circle cx="80.6" cy="92" r="9" fill="${VETRO}"/><circle cx="80.6" cy="92" r="9" fill="${c.e}" opacity=".35"/><path d="M74.5 88Q77 85 80.5 84.5" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>` +
        `<g fill="#FFE7A0">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4 + .4; return `<circle cx="${(80.6 + Math.cos(a) * 11.1).toFixed(1)}" cy="${(92 + Math.sin(a) * 11.1).toFixed(1)}" r=".9"/>`; }).join('')}</g>`) + linea('M93.6 92H106.4', INK, 5) + linea('M93.6 92H106.4', OTTONE, 3) },
  ];

  /* ---------- sul viso ---------- */
  const VISO_ACC = [
    { id: '', nome: 'Niente', d: () => '' },
    { id: 'm-mascherina', nome: 'Mascherina', d: c => linea('M67 106Q58 104.5 58.5 96M133 106Q142 104.5 141.5 96', '#DDF3F8', 1.5) + c.f('M66 104Q100 95 134 104L131 126Q100 143 69 126Z', '#BDE7F1') +
      linea('M70 111Q100 103 130 111M70 118Q100 111 130 118M72 124.6Q100 120 128 124.6', '#7FB6C4', 1.2, ' opacity=".75"') + linea('M88 101.6Q100 99 112 101.6', '#8FA8B8', 1.8) + linea('M70 108Q100 100.4 130 108', '#fff', 1, ' opacity=".5"') },
    { id: 'm-ninja', nome: 'Da ninja', lungo: 'Maschera da ninja', lv: 4, d: c => c.f('M61.5 99Q100 92 138.5 99C137.5 122 125 135 114 139.5Q100 146 86 139.5C75 135 62.5 122 61.5 99Z', c.ks) +
      linea('M70 108Q100 102 130 108M76 122Q100 128 124 122M88 132Q100 136 112 132', NERO, 1.2, ' opacity=".4"') + linea('M100 98V116', c.kb, 1.6, ' opacity=".55"') + linea('M68 102Q100 95.6 132 102', c.kb, 1.2, ' opacity=".5"') },
    { id: 'm-respiratore', nome: 'Respiratore', lv: 10, d: c => linea('M72 112L60 100M128 112L140 100', FERRO, 3.5) + c.f('M73 105Q100 98 127 105L125 128Q100 141 75 128Z', FERRO, { rim: 5, luc: .5 }) +
        c.f(cerchio(71, 123, 9) + cerchio(129, 123, 9), '#2A3152', { rim: 4 }) + c.acceso(`<circle cx="71" cy="123" r="4.6" fill="none" stroke="${c.e}" stroke-width="1.8"/><circle cx="129" cy="123" r="4.6" fill="none" stroke="${c.e}" stroke-width="1.8"/>`, .9) +
        linea('M92 113H108M92 118H108M92 123H108', NERO, 1.6, ' opacity=".7"') + linea('M66 123H76M71 118V128M124 123H134M129 118V128', NERO, 1, ' opacity=".55"') + linea('M76 108Q100 101.6 124 108', '#5B6699', 1, ' opacity=".7"') },
    { id: 'm-peste', nome: 'Medico della peste', lungo: 'Maschera del medico della peste', lv: 19, d: c => c.f('M61 79Q100 69 139 79L135 108L113 118L100 168L87 118L65 108Z', '#2B2233', { rim: 6, luc: .5 }) + linea('M100 96V160', NERO, 1.4, ' opacity=".5"') + linea('M92 122L95 150M108 122L105 150', '#6B5A4A', 1, ' stroke-dasharray="2 2.4" opacity=".8"') +
        specchio(`<circle cx="80.6" cy="91.5" r="10.4" fill="${OTTONE}" stroke="${INK}" stroke-width="1.2"/><circle cx="80.6" cy="91.5" r="7.4" fill="${VETRO}"/>` + `<g fill="#8A5A12"><circle cx="72.6" cy="86" r=".9"/><circle cx="71" cy="94" r=".9"/><circle cx="76" cy="100.4" r=".9"/></g>`) +
        c.acceso(`<circle cx="80.6" cy="91.5" r="5" fill="${c.e}" opacity=".85"/><circle cx="119.4" cy="91.5" r="5" fill="${c.e}" opacity=".85"/>`, .9) + specchio(`<circle cx="78.6" cy="89.4" r="1.4" fill="#fff" opacity=".8"/>`) +
        linea('M66 80Q100 72 134 80', '#4A3A55', 1.2, ' opacity=".8"') + linea('M96 112L97.6 120M104 112L102.4 120', '#6B5A4A', 1, ' stroke-dasharray="1.6 1.8" opacity=".8"') },
  ];

  /* ---------- in testa ----------
     copre: nasconde i capelli sulla fronte · senzaCapelli: li nasconde tutti · tutto: nasconde anche testa e viso
     ovunque: va bene anche sulle creature con la testa grande (gli altri sull'alieno si ingrandiscono)
     linea: i capelli si vedono solo sotto questa altezza (il cappello sta sopra la testa: niente ciuffi, punte o chignon che lo bucano)
     bolla: [x, y, r] i capelli restano dentro il casco · sopra: nasconde corna e orecchie a punta delle creature · lati: nasconde le orecchie lunghe e le pinne */
  const foglie = () => { let s = ''; [[61, 77, 78], [59.5, 64, 96], [63, 51, 118], [71, 40, 138], [82, 33, 160]].forEach(a => { s += `<ellipse cx="${a[0]}" cy="${a[1]}" rx="7.4" ry="3.2" transform="rotate(${a[2]} ${a[0]} ${a[1]})"/>`; }); return s; };
  const TESTA_ACC = [
    { id: '', nome: 'Niente', d: () => '' },
    { id: 'h-aureola', nome: 'Aureola', ovunque: true, d: c => '<ellipse cx="100" cy="20" rx="31" ry="7.5" fill="none" stroke="#B97A1E" stroke-width="5.4"/><ellipse cx="100" cy="20" rx="31" ry="7.5" fill="none" stroke="#FFE08A" stroke-width="3"/>' +
      linea('M74 16.6Q84 12.6 98 12.4', '#fff', 1.3, ' opacity=".85"') + `<path d="${stella(129, 14.6, 3.4)}" fill="#fff"/>` },
    { id: 'h-cuffia', nome: 'Cuffia da sala', copre: true, linea: 70, sopra: true, d: c => c.f('M58 80C52 50 72 28.5 100 28.5C128 28.5 148 50 142 80C128 67 72 67 58 80Z', '#2FB7A7') +
        `<g stroke="#D9FFF6" stroke-width="1.3" stroke-linecap="round" opacity=".5"><path d="M78 44H84M81 41V47M104 36H110M107 33V39M124 50H130M127 47V53M92 56H98M95 53V59M68 58H74M71 55V61M114 62H120M117 59V65"/></g>` +
        linea('M60 77.6C76 66.6 124 66.6 140 77.6', '#1E8C80', 2.2) + linea('M70 40Q84 31 100 30.6', '#E6FFFA', 1.6, ' opacity=".55"') },
    { id: 'h-velo', nome: 'Velo', senzaCapelli: true, sopra: true, lati: true,
      d: c => c.f('M52 96C46 54 70 28 100 28C130 28 154 54 148 96C150 122 140 150 124 163H76C60 150 50 122 52 96ZM100 55C122 55 136.5 71 136.5 92C136.5 114 122 135.5 100 138.5C78 135.5 63.5 114 63.5 92C63.5 71 78 55 100 55Z', mescola(c.kb, '#FFFFFF', .14), { rim: 7, eo: true }) +
        linea('M64 108Q62 134 78 158M136 108Q138 134 122 158M57 104Q56 132 66 152M143 104Q144 132 134 152', c.ks, 1.3, ' opacity=".45"') +
        linea('M63.6 90C63 70 79 56 100 55.6C121 56 137 70 136.4 90', c.ks, 2.4, ' opacity=".6"') + linea('M64 58Q78 34 100 32.6', '#fff', 1.6, ' opacity=".35"') },
    { id: 'h-corna', nome: 'Corna', lv: 2, ovunque: true, d: c => c.f(doppio('M74 53C62 47 52 32 55 9C62 24 72 32 87 38Z'), '#33263F') + linea(doppio('M57.4 22.6L61.6 20.4M59.4 31L65.6 27.6M63.6 39.4L70.6 35.6M69.6 46.4L77.4 42.4'), '#1A1222', 1.3, ' opacity=".8"') +
      linea('M62 30Q66 36 72 39M138 30Q134 36 128 39M57.6 14Q58 20 61 25M142.4 14Q142 20 139 25', '#fff', 1.1, ' opacity=".3"') },
    { id: 'h-antenne', nome: 'Antenne', lv: 3, ovunque: true, d: c => linea('M88 44Q84 26 74 13M112 44Q116 26 126 13', INK, 4) + linea('M88 44Q84 26 74 13M112 44Q116 26 126 13', ARGENTO, 2.2) + linea('M85.6 33.6L89.6 32.4M114.4 33.6L110.4 32.4', '#7C88A8', 1.6) +
      `<circle cx="73" cy="11" r="5" fill="${c.es}"/><circle cx="127" cy="11" r="5" fill="${c.es}"/><circle cx="73" cy="11" r="3.8" fill="${c.e}"/><circle cx="127" cy="11" r="3.8" fill="${c.e}"/><circle cx="71.6" cy="9.4" r="1.4" fill="#fff"/><circle cx="125.6" cy="9.4" r="1.4" fill="#fff"/>` },
    { id: 'h-elmo', nome: 'Elmo da cavaliere', lv: 4, tutto: true,
      d: c => c.f('M100 31C95 14 106 1 125 3.5C142 6 152 21 147 38C143 27 133 21 122 23C112 25 106 31 100 31Z', c.k) + linea('M104 24Q112 10 128 7.6M110 26Q120 16 136 14M118 24Q128 20 142 24', c.kl, 1.3, ' opacity=".55"') +
        c.f('M100 30C128 30 145 50 145 82L145 114C145 134 124 150 100 152C76 150 55 134 55 114L55 82C55 50 72 30 100 30Z', `url(#me${c.u})`, { rim: 8, luc: .8 }) +
        `<path d="M60.5 84L97 88.5V98L60.5 93.5ZM139.5 84L103 88.5V98L139.5 93.5Z" fill="${NERO}"/>` + c.acceso(`<ellipse cx="80" cy="91" rx="5" ry="2.4" fill="${c.e}"/><ellipse cx="120" cy="91" rx="5" ry="2.4" fill="${c.e}"/>`, 1) +
        `<path d="M96.5 76H103.5V121L100 126L96.5 121Z" fill="#4A5470" opacity=".75"/>` + linea('M100 31V76', '#fff', 1.6, ' opacity=".45"') + linea('M57 104Q100 116 143 104M62 132Q100 152 138 132', '#3A4360', 1.6, ' opacity=".7"') +
        `<g fill="${NERO}" opacity=".75"><circle cx="112" cy="110" r="1.5"/><circle cx="119" cy="109" r="1.5"/><circle cx="126" cy="108" r="1.5"/><circle cx="112" cy="117" r="1.5"/><circle cx="119" cy="116" r="1.5"/><circle cx="126" cy="115" r="1.5"/><circle cx="112" cy="124" r="1.5"/><circle cx="119" cy="123" r="1.5"/></g>` +
        `<g fill="#EEF2FF" opacity=".7"><circle cx="62" cy="76" r="1.5"/><circle cx="76" cy="72" r="1.5"/><circle cx="90" cy="70.5" r="1.5"/><circle cx="110" cy="70.5" r="1.5"/><circle cx="124" cy="72" r="1.5"/><circle cx="138" cy="76" r="1.5"/></g>` },
    { id: 'h-gatto', nome: 'Orecchie da gatto', lv: 5, d: c => linea('M61 78C58 52 76 34 100 34C124 34 142 52 139 78', INK, 6.4) + linea('M61 78C58 52 76 34 100 34C124 34 142 52 139 78', FERRO, 4.5) + linea('M66 56C70 44 82 37 100 36.4', '#4D5A8C', 1.2) +
      c.f(doppio('M64 56L58 20L90 40Z'), FERRO) + `<path d="${doppio('M67.5 49L64 29L81 40.5Z')}" fill="${c.e}" opacity=".9"/>` + linea(doppio('M67 46L65.6 38M71 45.6L70 39'), '#fff', 1, ' opacity=".7"') },
    { id: 'h-fascia', nome: 'Fascia ninja', lv: 6, d: c => c.f('M139 73L160 84L153 90L138 82ZM139 79L161 98L152 101L137 86Z', c.kb, { rim: 3 }) + c.f('M60.5 72.5Q100 60 139.5 72.5L139 83Q100 70.5 61 83Z', c.kb, { rim: 4 }) +
        linea('M62 76.6Q100 64.6 138 76.6', c.kl, 1, ' opacity=".55"') +
        `<rect x="89" y="63.6" width="22" height="12.6" rx="2.2" fill="${ARGENTO}" stroke="${INK}" stroke-width="1.2"/><circle cx="91.6" cy="66" r=".8" fill="#4A5470"/><circle cx="108.4" cy="66" r=".8" fill="#4A5470"/><circle cx="91.6" cy="73.8" r=".8" fill="#4A5470"/><circle cx="108.4" cy="73.8" r=".8" fill="#4A5470"/>` + linea('M95 70a3.2 3.2 0 1 1 5 2.6M103 67.5L106.5 72.5', '#4A5470', 1.3) + linea('M90.6 64.8H100', '#fff', 1, ' opacity=".8"') },
    { id: 'h-specchio', nome: 'Specchio frontale', lv: 7, d: c => c.f('M61 70Q100 58 139 70L139 78Q100 66 61 78Z', FERRO, { rim: 3 }) + c.f(cerchio(100, 58, 12.5), `url(#me${c.u})`, { rim: 4, luc: .9 }) + `<circle cx="100" cy="58" r="2.6" fill="${NERO}"/>` + linea('M92 52Q96 48.5 101 48', '#fff', 1.6, ' opacity=".8"') },
    { id: 'h-cuffie', nome: 'Cuffie', lv: 9, lati: true, d: c => linea('M56 90C50 50 76 27 100 27C124 27 150 50 144 90', INK, 8.4) + linea('M56 90C50 50 76 27 100 27C124 27 150 50 144 90', FERRO, 6.5) + linea('M84 29.6Q100 26 116 29.6', '#3A4366', 4.2) + linea('M62 62C68 44 82 33 100 33', '#fff', 1.3, ' opacity=".3"') +
        c.f('M61 82H66V106H61ZM139 82H134V106H139Z', '#3A4366') + c.f('M48 79H61V109H48Q43 94 48 79ZM152 79H139V109H152Q157 94 152 79Z', FERRO) +
        `<circle cx="53" cy="94" r="5" fill="${c.es}"/><circle cx="147" cy="94" r="5" fill="${c.es}"/><circle cx="53" cy="94" r="4" fill="none" stroke="${c.e}" stroke-width="1.8"/><circle cx="147" cy="94" r="4" fill="none" stroke="${c.e}" stroke-width="1.8"/>` + linea('M49 82.6V90M151 82.6V90', '#4D5A8C', 1.2) },
    { id: 'h-vichingo', nome: 'Elmo vichingo', lv: 10, copre: true, linea: 80, sopra: true, d: c => c.f(doppio('M62 62C46 60 32 48 30 26C38 40 50 46 66 46Z'), '#EDE6D4') + linea(doppio('M35.4 40.6L40.6 36.6M41.6 48.4L47.4 44.6M49.6 54.4L55 51.6'), '#B0A688', 1.4) +
        c.f('M57 86C54 52 73 31 100 31C127 31 146 52 143 86L104 86L104 104L100 108L96 104L96 86Z', `url(#me${c.u})`, { rim: 7, luc: .8 }) + linea('M57.5 79Q100 70 142.5 79M100 31V86', '#3A4360', 1.6, ' opacity=".7"') +
        `<g fill="#EEF2FF" opacity=".75"><circle cx="66" cy="81.5" r="1.6"/><circle cx="82" cy="79" r="1.6"/><circle cx="118" cy="79" r="1.6"/><circle cx="134" cy="81.5" r="1.6"/></g>` + linea('M97.6 88V103', '#fff', 1.2, ' opacity=".55"') + linea('M68 54Q80 38 98 34', '#fff', 1.6, ' opacity=".45"') },
    { id: 'h-corona', nome: 'Corona', lv: 12, d: c => c.f('M69 54L64 25L82 41L100 19L118 41L136 25L131 54Q100 45 69 54Z', `url(#or${c.u})`) + linea('M70 50Q100 41 130 50', '#8A5A12', 1.3, ' opacity=".7"') +
      `<g fill="#FFF3B0"><circle cx="64" cy="25" r="2.2"/><circle cx="100" cy="19" r="2.4"/><circle cx="136" cy="25" r="2.2"/></g>` +
      `<g stroke="${INK}" stroke-width="1"><path d="M100 35.4L104 40L100 44.6L96 40Z" fill="${c.e}"/><path d="M79 43.4L81.6 46L79 48.6L76.4 46Z" fill="${c.e}"/><path d="M121 43.4L123.6 46L121 48.6L118.4 46Z" fill="${c.e}"/></g>` +
      `<g fill="#fff" opacity=".85"><circle cx="98.8" cy="38.6" r=".9"/><circle cx="78.4" cy="45.2" r=".6"/><circle cx="120.4" cy="45.2" r=".6"/></g>` },
    { id: 'h-cilindro', nome: 'Cilindro', lv: 13, copre: true, linea: 56, sopra: true, d: c => c.f('M70 51L72.5 8Q100 1 127.5 8L130 51Q100 57 70 51Z', '#1B1F38') + linea('M78 12L76.6 40', '#4D5A8C', 1.6, ' opacity=".8"') + linea('M74 8.6Q100 2.6 126 8.6', '#4D5A8C', 1.2) +
      `<path d="M70.4 43Q100 49 129.6 43L130 51Q100 57 70 51Z" fill="${c.e}"/>` + linea('M71 46Q100 52 129 46', c.es, 1, ' opacity=".7"') + c.f('M46 50Q100 68 154 50Q152 59 100 63Q48 59 46 50Z', '#1B1F38') + linea('M54 54Q100 66 146 54', '#4D5A8C', 1, ' opacity=".7"') },
    // si sblocca con la spilla della laurea in «Corsa in corsia»
    { id: 'h-tocco', nome: 'Tocco di laurea', sp: 'spilla:corsa-laurea', copre: true, linea: 55, sopra: true, d: c => c.f('M66 57Q100 47 134 57L132 37Q100 29 68 37Z', '#14172A', { rim: 5, luc: .4 }) + c.f('M100 11L164 32L100 53L36 32Z', '#1B2040', { rim: 5, luc: .6 }) +
        linea('M44 32L100 13.6L156 32', '#4D5A8C', 1.2, ' opacity=".8"') + linea('M100 32L149 35.5V61', OTTONE, 1.8) + `<circle cx="100" cy="32" r="3.6" fill="${OTTONE}" stroke="${INK}" stroke-width="1"/>` +
        `<path d="M146 59H152L153.5 74H144.5Z" fill="${c.e}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>` + linea('M146.6 63V72M149 63V72.6M151.4 63V72', c.es, .9, ' opacity=".8"') },
    { id: 'h-alloro', nome: 'Alloro', lv: 14, d: c => specchio(linea('M60 84Q57 58 86 33', '#8A5A12', 1.6, ' opacity=".9"')) + `<g fill="url(#or${c.u})" stroke="#6E4410" stroke-width="1">${specchio(foglie())}</g>` +
      `<g stroke="#FFF3B0" stroke-width=".8" opacity=".7">${specchio([[61, 77, 78], [59.5, 64, 96], [63, 51, 118], [71, 40, 138], [82, 33, 160]].map(a => `<path d="M${a[0] - 5} ${a[1]}H${a[0] + 4}" transform="rotate(${a[2]} ${a[0]} ${a[1]})"/>`).join(''))}</g>` },
    { id: 'h-mago', nome: 'Cappello da mago', lv: 17, copre: true, linea: 58, sopra: true, d: c => c.f('M62 54C74 38 84 18 97 -4C104 6 118 8 123 2C124 22 131 40 138 54Q100 60 62 54Z', c.k) + linea('M92 8Q100 20 98 36M116 12Q118 28 124 44', c.ks, 1.4, ' opacity=".6"') + linea('M76 44Q86 26 95 6', c.kl, 1.4, ' opacity=".5"') +
        `<path d="${stella(98, 26, 6)}${stella(114, 40, 3.4)}${stella(84, 44, 2.8)}" fill="${c.el}" stroke="${c.es}" stroke-width=".8" stroke-linejoin="round"/>` + c.f('M40 54Q100 74 160 54Q158 64 100 68Q42 64 40 54Z', c.k) + linea('M48 57Q100 72 152 57', c.kl, 1, ' opacity=".5"') +
        linea('M63 50Q100 57 137 50', c.es, 4) + linea('M63 50Q100 57 137 50', c.e, 2.2) },
    { id: 'h-astronauta', nome: 'Casco spaziale', lv: 21, ovunque: true, bolla: [100, 86, 61], sopra: true, lati: true,
      dietro: c => `<circle cx="100" cy="86" r="63" fill="#0B1030" opacity=".55"/>`,
      d: c => `<circle cx="100" cy="86" r="63" fill="#9FD0FF" opacity=".1"/><circle cx="100" cy="86" r="63" fill="none" stroke="#EAF2FF" stroke-width="2.6" opacity=".7"/>` + linea('M48 58A58 58 0 0 1 82 30', '#fff', 5, ' opacity=".5"') + linea('M146 118A58 58 0 0 1 132 134', '#fff', 3, ' opacity=".3"') +
        c.f('M58 136Q100 162 142 136L146 150Q100 176 54 150Z', '#DDE4F2', { rim: 5, luc: .6 }) + c.acceso(`<circle cx="70" cy="154.5" r="2" fill="${c.e}"/><circle cx="130" cy="154.5" r="2" fill="${c.e}"/>`, .9) }
  ];

  /* ---------- al collo ---------- */
  const COLLO_ACC = [
    { id: '', nome: 'Niente', d: () => '' },
    { id: 'a-fonendo', nome: 'Fonendoscopio', d: c => linea('M83 149C79 172 89 185 100 185C111 185 121 172 117 149M100 185V190', INK, 6) + linea('M83 149C79 172 89 185 100 185C111 185 121 172 117 149', FERRO, 4.2) + linea('M81.6 156C80.6 170 88 181 96 183.6', '#4D5A8C', 1.2) + linea('M100 185V190', FERRO, 4.2) +
        `<circle cx="100" cy="194.5" r="7.6" fill="${INK}"/><circle cx="100" cy="194.5" r="6.6" fill="url(#me${c.u})"/><circle cx="100" cy="194.5" r="3.6" fill="none" stroke="${c.e}" stroke-width="1.5"/><circle cx="97.6" cy="192" r="1.2" fill="#fff"/>` +
        `<circle cx="83" cy="149" r="2.8" fill="${ARGENTO}" stroke="${INK}" stroke-width="1"/><circle cx="117" cy="149" r="2.8" fill="${ARGENTO}" stroke="${INK}" stroke-width="1"/>` },
    { id: 'a-cartellino', nome: 'Cartellino', d: c => linea('M86 151L96 177M114 151L104 177', c.es, 3) + linea('M86 151L96 177M114 151L104 177', c.e, 1.8) + `<rect x="96.6" y="174" width="6.8" height="5" rx="1.2" fill="${ARGENTO}" stroke="${INK}" stroke-width=".9"/>` +
      `<rect x="87" y="177" width="26" height="18" rx="3.4" fill="#F4F7FF" stroke="${INK}" stroke-width="1.2"/><rect x="87.6" y="177.6" width="24.8" height="4.4" rx="2" fill="${c.e}"/><rect x="90" y="184" width="7.4" height="8" rx="1.6" fill="#9AA6C4"/><circle cx="93.7" cy="186.8" r="1.8" fill="#5B6580"/><path d="M90.6 192Q93.7 188.6 96.8 192Z" fill="#5B6580"/><path d="M100 185.6H110M100 189H108M100 192H105" stroke="#5B6580" stroke-width="1.3" stroke-linecap="round"/>` },
    { id: 'a-catena', nome: 'Catena d\'oro', lv: 3, d: c => linea('M84.5 151Q100 178 115.5 151', '#6E4410', 4.4, ' stroke-dasharray="3.4 1.8"') + linea('M84.5 151Q100 178 115.5 151', OTTONE, 2.8, ' stroke-dasharray="3.4 1.8"') + linea('M84.5 151Q100 178 115.5 151', '#FFF3B0', 1, ' stroke-dasharray="1.2 4" opacity=".9"') +
      `<path d="M100 163L106.6 171L100 181L93.4 171Z" fill="url(#or${c.u})" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M100 164L103 171L100 180" fill="#fff" opacity=".35"/><path d="M100 167.6L102.4 171L100 174.6L97.6 171Z" fill="${c.e}"/>` },
    { id: 'a-papillon', nome: 'Papillon', lv: 6, d: c => c.f('M100 152L85 144Q82.6 153 85 162ZM100 152L115 144Q117.4 153 115 162Z', '#1B1F38') + linea('M88 147.6L94 151M88 156.4L94 153M112 147.6L106 151M112 156.4L106 153', '#4D5A8C', 1.1) +
      `<rect x="96" y="148" width="8" height="8.4" rx="2.2" fill="${c.es}" stroke="${INK}" stroke-width="1"/><rect x="97.4" y="149.4" width="5.2" height="3" rx="1.2" fill="${c.e}"/>` },
    { id: 'a-sciarpa', nome: 'Sciarpa', lv: 9, d: c => c.f('M104 160L119 163L116 194L102 192Z', scuro(c.e, .38)) + c.f('M79 138Q100 151 121 138L126 155Q100 171 74 155Z', scuro(c.e, .3)) +
      linea('M77.4 144Q100 158 123.4 144', c.el, 2.2, ' opacity=".65"') + linea('M105 170L118 172.4M104 178L117.4 180.4', c.el, 2.2, ' opacity=".65"') + linea('M103.6 193V198M107 193.4V198.4M110.4 193.8V198.8M113.8 194.2V199.2', scuro(c.e, .38), 1.6) +
      linea('M88 150Q92 156 98 157.6M110 151Q112 156 116 156', scuro(c.e, .6), 1.2, ' opacity=".6"') },
    { id: 'a-collare', nome: 'Collare borchiato', lv: 12, d: c => c.f('M85 137Q100 145 115 137L115 146.5Q100 154.5 85 146.5Z', '#1B1F38') + linea('M86 139.6Q100 147.4 114 139.6', '#4D5A8C', 1) +
      `<path d="M88.5 141.5L91 135.5L93.5 142.5ZM97.5 144L100 138L102.5 144ZM106.5 142.5L109 135.5L111.5 141.5Z" fill="${ARGENTO}" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>` +
      `<circle cx="100" cy="154" r="4.2" fill="none" stroke="${INK}" stroke-width="3"/><circle cx="100" cy="154" r="4.2" fill="none" stroke="${ARGENTO}" stroke-width="1.6"/>` },
    { id: 'a-medaglia', nome: 'Medaglia', lv: 18, d: c => `<path d="M86 151L98 178H102L114 151L108 150L100 168L92 150Z" fill="${c.e}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>` + linea('M89.6 151.6L99 172.6M110.4 151.6L101 172.6', '#fff', 1.4, ' opacity=".55"') +
      `<circle cx="100" cy="184" r="9.4" fill="${INK}"/><circle cx="100" cy="184" r="8.4" fill="url(#or${c.u})"/><circle cx="100" cy="184" r="6.4" fill="none" stroke="#8A5A12" stroke-width=".9"/><path d="${stella(100, 184, 4.8)}" fill="#FFF6C9"/><circle cx="96.6" cy="180.6" r="1.2" fill="#fff" opacity=".9"/>` },
  ];

  /* ---------- dietro le spalle ---------- */
  const ALA = 'M72 150C50 140 26 118 14 84C10 70 11 56 15 42C21 60 29 72 39 80C35 68 35 56 39 44C45 62 53 74 63 82C61 72 63 62 67 54C71 76 78 100 84 128Z';
  const MEMBRANA = 'M76 148L47 101L15 28C24 50 22 70 11 93C24 86 32 91 36 105C44 98 52 103 54 117C62 112 69 119 71 133Z';
  const DIETRO = [
    { id: '', nome: 'Niente', d: () => '' },
    { id: 'd-aura', nome: 'Aura', lv: 3, d: c => `<path d="M30 200C10 160 24 130 16 100C30 110 34 96 30 76C44 86 50 70 48 46C62 56 72 40 74 18C86 30 96 22 100 4C104 22 114 30 126 18C128 40 138 56 152 46C150 70 156 86 170 76C166 96 170 110 184 100C176 130 190 160 170 200Z" fill="${c.e}" opacity=".5" filter="url(#gl${c.u})"/><path d="M44 200C30 166 40 140 34 116C46 122 50 108 48 92C60 98 64 82 64 62C76 70 84 54 86 38C94 46 98 40 100 28C102 40 106 46 114 38C116 54 124 70 136 62C136 82 140 98 152 92C150 108 154 122 166 116C160 140 170 166 156 200Z" fill="${c.el}" opacity=".3"/>` +
      `<g transform="translate(100 200) scale(.74 .78) translate(-100 -200)"><path fill="${c.el}" opacity=".35" d="M44 200C30 166 40 140 34 116C46 122 50 108 48 92C60 98 64 82 64 62C76 70 84 54 86 38C94 46 98 40 100 28C102 40 106 46 114 38C116 54 124 70 136 62C136 82 140 98 152 92C150 108 154 122 166 116C160 140 170 166 156 200Z"/></g>` +
      `<g fill="#fff" opacity=".85"><path d="${stella(30, 64, 3)}${stella(168, 50, 3.4)}${stella(20, 136, 2.4)}${stella(180, 122, 2.4)}${stella(52, 30, 2)}"/></g>` },
    { id: 'd-ali', nome: 'Ali d\'angelo', lv: 7, d: c => c.f(doppio(ALA), '#F1F5FF') + linea(doppio('M24 70Q40 104 70 132M44 76Q54 104 76 126M62 80Q68 100 80 120'), '#9AA6C4', 1.2, ' opacity=".7"') +
      linea(doppio('M20 92Q30 98 36 96M26 108Q36 112 44 110M36 122Q46 126 54 124M48 134Q56 138 64 136'), '#B9C3DC', 1.2, ' opacity=".8"') + linea(doppio('M17 48Q20 66 32 80'), '#fff', 1.6, ' opacity=".9"') },
    { id: 'd-ali-drago', nome: 'Ali di drago', lv: 11, d: c => c.f(doppio(MEMBRANA), scuro(c.e, .62)) + linea(doppio('M47 101L15 28M47 101L11 93M50 104L36 105M54 110L54 117M60 120L71 133'), scuro(c.e, .85), 3.2) + linea(doppio('M47 101L15 28M47 101L11 93M50 104L36 105M54 110L54 117M60 120L71 133'), c.e, 1.5) +
      `<path d="${doppio('M15 28L11 18L19 26Z')}" fill="#E9E1CE" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>` },
    { id: 'd-spade', nome: 'Spade', lv: 14, d: c => { const s = `<path d="M62 168L30 66" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M62 168L30 66" stroke="url(#me${c.u})" stroke-width="6" stroke-linecap="round"/><path d="M59.4 166L33.6 80" stroke="#fff" stroke-width="1.1" opacity=".75"/><path d="M61 160L37 82" stroke="#5B6580" stroke-width="1" opacity=".6"/>` +
      `<path d="M21 80L45 71" stroke="${INK}" stroke-width="6.6" stroke-linecap="round"/><path d="M21 80L45 71" stroke="${OTTONE}" stroke-width="4.6" stroke-linecap="round"/><path d="M31 68L26 51" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M31 68L26 51" stroke="#5A4030" stroke-width="5" stroke-linecap="round"/><path d="M27.6 66L26.4 62M29.4 61L28 57" stroke="#8A6A50" stroke-width="1.2"/><circle cx="25" cy="48" r="5" fill="${INK}"/><circle cx="25" cy="48" r="4" fill="${OTTONE}"/>`;
      return specchio(s) + `<circle cx="25" cy="48" r="1.8" fill="${c.e}"/><circle cx="175" cy="48" r="1.8" fill="${c.e}"/>`; } },
    { id: 'd-ali-mecha', nome: 'Ali meccaniche', lv: 20, d: c => c.f(doppio('M76 150L20 34L12 50L62 154ZM72 152L8 78L6 96L60 160ZM70 156L10 124L12 140L62 166Z'), `url(#me${c.u})`) + `<path d="${doppio('M70 146L24 50M66 152L14 92M64 158L18 132')}" fill="none" stroke="${c.e}" stroke-width="1.5" stroke-linecap="round"/>` +
      `<g fill="#3A4366">${specchio('<circle cx="22" cy="44" r="1.2"/><circle cx="12" cy="86" r="1.2"/><circle cx="14" cy="128" r="1.2"/><circle cx="40" cy="96" r="1.2"/><circle cx="34" cy="124" r="1.2"/><circle cx="44" cy="70" r="1.2"/>')}</g>` +
      c.f(cerchio(70, 152, 7) + cerchio(130, 152, 7), FERRO) + `<circle cx="70" cy="152" r="2.6" fill="${c.e}"/><circle cx="130" cy="152" r="2.6" fill="${c.e}"/>` },
    { id: 'd-bracci', nome: 'Bracci meccanici', lv: 24, d: c => { const b = linea('M70 158C46 150 30 126 34 98C36 80 46 66 44 46', INK, 9) + linea('M70 158C46 150 30 126 34 98C36 80 46 66 44 46', FERRO, 7) + linea('M70 158C46 150 30 126 34 98C36 80 46 66 44 46', ARGENTO, 7, ' stroke-dasharray="1.6 9" opacity=".5"') +
      linea('M66 154C46 146 32 124 36 98', '#4D5A8C', 1.2) + `<circle cx="34" cy="98" r="5.4" fill="${INK}"/><circle cx="34" cy="98" r="4.4" fill="#3A4366"/>` + `<path d="M44 46L34 28L42 34L46 22L50 34L58 28L50 46Z" fill="${ARGENTO}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
      return specchio(b) + `<circle cx="45.5" cy="45" r="3.4" fill="${c.e}"/><circle cx="154.5" cy="45" r="3.4" fill="${c.e}"/><circle cx="34" cy="98" r="2.6" fill="${c.e}"/><circle cx="166" cy="98" r="2.6" fill="${c.e}"/>`; } }
  ];

  /* ---------- vestiti ---------- */
  const BUSTO = 'M32 200C32 174 49 160 74 154L88 147C92 155 108 155 112 147L126 154C151 160 168 174 168 200Z';
  const giro = c => `<path d="M85 148.5C90 161 110 161 115 148.5L120.5 151.5C114 169 86 169 79.5 151.5Z" fill="${c.ks}"/>`;
  // la pelle nello scollo: lo stesso colore del collo (con le pelli sfumate, la stessa sfumatura), un po' in ombra
  const scollo = c => `<path d="M88 147C92 155 108 155 112 147L119 151L100 178L81 151Z" fill="${c.p}"/><path d="M88 147C92 155 108 155 112 147L119 151L100 178L81 151Z" fill="${NERO}" opacity=".22"/>`;
  const BIANCO = '#EEF2FA';
  const VESTITI = [
    { id: 'v-maglietta', nome: 'Maglietta',
      d: c => c.f(BUSTO, c.k) + giro(c) + linea('M82.5 152.5C88.5 165.5 111.5 165.5 117.5 152.5', c.e, 1.1, ' opacity=".85"') + linea('M56 166L49 200M144 166L151 200', c.ks, 1.6, ' opacity=".7"') +
        linea('M64 178Q70 186 68 196M136 178Q130 186 132 196M88 186Q94 190 92 198', c.ks, 1.2, ' opacity=".45"') + linea('M58 164Q66 159 76 157.6', c.kl, 1.3, ' opacity=".5"') },
    { id: 'v-felpa', nome: 'Felpa',
      d: c => c.f(BUSTO, c.k) + `<path d="M84 149C90 162 110 162 116 149L125 153C116 174 84 174 75 153Z" fill="${c.ks}"/>` + linea('M80 156Q100 172 120 156', c.k, 1, ' stroke-dasharray="1.4 2" opacity=".7"') +
        `<path d="M76 200V192Q76 186 82 186H118Q124 186 124 192V200Z" fill="${c.ks}" opacity=".55"/>` + linea('M80 190Q100 188 120 190', c.kl, 1, ' opacity=".5"') +
        linea('M93 166V184M107 166V184', c.kl, 1.8) + `<rect x="91" y="183.6" width="4" height="5" rx="1.4" fill="${c.e}" stroke="${c.es}" stroke-width=".8"/><rect x="105" y="183.6" width="4" height="5" rx="1.4" fill="${c.e}" stroke="${c.es}" stroke-width=".8"/>` +
        linea('M58 164Q66 159 76 157.6', c.kl, 1.3, ' opacity=".5"') },
    { id: 'v-divisa', nome: 'Divisa da reparto',
      d: c => c.f(BUSTO, c.k) + scollo(c) + linea('M81 151L100 178L119 151', c.ks, 3) + linea('M83.6 152.6L100 175.4L116.4 152.6', c.kl, 1, ' opacity=".5"') +
        `<rect x="122" y="176" width="20" height="16" rx="2.6" fill="${c.ks}" opacity=".35"/><rect x="122" y="176" width="20" height="16" rx="2.6" fill="none" stroke="${c.ks}" stroke-width="1.6"/>` + linea('M124 179.6H140', c.kl, 1, ' stroke-dasharray="1.4 1.4" opacity=".6"') +
        `<path d="M127 176V169.4" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M127 176V169.4" stroke="${c.e}" stroke-width="2" stroke-linecap="round"/><path d="M132.6 176V171" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M132.6 176V171" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>` +
        `<path d="M64 170H70M67 167V173" stroke="${c.kl}" stroke-width="2" stroke-linecap="round"/>` },
    { id: 'v-camicia', nome: 'Camicia', lv: 2,
      d: c => c.f(BUSTO, c.k) + `<path d="M87 147.5L100 164L113 147.5L123 152.5L108 172L100 164L92 172L77 152.5Z" fill="${c.kl}" stroke="${c.ks}" stroke-width="1.1" stroke-linejoin="round"/>` + linea('M100 164V200', c.ks, 1.6) + linea('M102.4 166V200', c.kl, 1, ' opacity=".45"') +
        `<g fill="${c.kl}" stroke="${c.ks}" stroke-width=".8"><circle cx="100" cy="174" r="1.7"/><circle cx="100" cy="184" r="1.7"/><circle cx="100" cy="194" r="1.7"/></g>` +
        `<path d="M118 176H134V188Q126 191 118 188Z" fill="none" stroke="${c.ks}" stroke-width="1.3" stroke-linejoin="round"/>` + linea('M118 179.4H134', c.ks, 1, ' opacity=".7"') + linea('M58 164Q66 159 76 157.6', c.kl, 1.3, ' opacity=".5"') },
    { id: 'v-camice', nome: 'Camice', lv: 3,
      d: c => c.f(BUSTO, BIANCO) + `<path d="M84 149L100 186L116 149L112 147C108 155 92 155 88 147Z" fill="${c.kb}"/>` + linea('M84 149L100 186L116 149', c.ks, 1.4, ' opacity=".6"') +
        `<path d="M80 150L100 190L96 200H66L72 158ZM120 150L100 190L104 200H134L128 158Z" fill="#DCE3F0" stroke="#AEB8CE" stroke-width="1.2" stroke-linejoin="round"/>` + linea('M80 150L100 190L120 150', '#AEB8CE', 1.4) + linea('M76 160L72 196', '#fff', 1.2, ' opacity=".7"') +
        `<g fill="#AEB8CE"><circle cx="90" cy="196" r="1.5"/></g>` +
        `<rect x="118" y="178" width="19" height="15" rx="2.4" fill="#E4EAF6" stroke="#AEB8CE" stroke-width="1.5"/>` + `<path d="M123 178V171M128 178V172.5" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M123 178V171M128 178V172.5" stroke="${c.e}" stroke-width="2" stroke-linecap="round"/>` },
    { id: 'v-tuta', nome: 'Tuta', lv: 3,
      d: c => c.f(BUSTO, c.k) + `<path d="M82 150L100 172L118 150L126 154L100 186L74 154Z" fill="${c.ks}"/>` + linea('M100 172L100 200', c.ks, 3) + linea('M100 174V200', c.kl, 1, ' stroke-dasharray="1 1.6" opacity=".7"') +
        `<rect x="97.4" y="171" width="5.2" height="7.4" rx="1.4" fill="${ARGENTO}" stroke="${INK}" stroke-width=".9"/>` +
        linea('M50 168L42 200M150 168L158 200', '#fff', 2.2, ' opacity=".85"') + linea('M55 166L47.6 200M145 166L152.4 200', '#fff', 2.2, ' opacity=".85"') +
        `<circle cx="64" cy="176" r="2.4" fill="${c.e}"/>` + linea('M48 172Q60 162 76 158M152 172Q140 162 124 158', c.kl, 1.4, ' opacity=".45"') },
    { id: 'v-dolcevita', nome: 'Dolcevita', lv: 4,
      d: c => c.f(BUSTO, c.k) + c.f('M84.5 131Q100 138 115.5 131L117 153Q100 162 83 153Z', c.k) + linea('M88 136V154M94 138V157M100 138.5V158M106 138V157M112 136V154', c.ks, 1.2, ' opacity=".6"') +
        linea('M91 137V155M97 138.4V157.4M103 138.4V157.4M109 137V155', c.kl, 1, ' opacity=".4"') + linea('M60 190Q100 196 140 190M58 194Q100 200 142 194', c.ks, 1.2, ' opacity=".5"') + linea('M58 164Q66 159 76 157.6', c.kl, 1.3, ' opacity=".5"') },
    { id: 'v-giacca', nome: 'Giacca al neon', lv: 5,
      d: c => c.f(BUSTO, c.k) + `<path d="M88 147C92 155 108 155 112 147L116 150L100 176L84 150Z" fill="${FERRO}"/>` + c.f('M80 152L70 124L94 149L100 176ZM120 152L130 124L106 149L100 176Z', c.ks) +
        linea('M72 127L93 150M128 127L107 150M100 176V200M52 170L44 200M148 170L156 200', c.es, 3.2) + linea('M72 127L93 150M128 127L107 150M100 176V200M52 170L44 200M148 170L156 200', c.e, 1.6) +
        linea('M101.6 180V200', c.ks, 1, ' stroke-dasharray="1 1.4"') + `<rect x="96.6" y="182" width="3.6" height="6.4" rx="1" fill="${ARGENTO}" stroke="${INK}" stroke-width=".8"/>` + linea('M58 164Q66 159 76 157.6', c.kl, 1.3, ' opacity=".5"') },
    { id: 'v-armatura', nome: 'Armatura', lv: 6,
      d: c => c.f(BUSTO, `url(#me${c.u})`, { rim: 8, luc: .6 }) + c.f('M82 146Q100 158 118 146L122 158Q100 172 78 158Z', '#5B6580', { rim: 4 }) +
        c.f('M28 200C28 174 40 158 62 154C76 152 82 160 80 172C66 172 52 182 46 200ZM172 200C172 174 160 158 138 154C124 152 118 160 120 172C134 172 148 182 154 200Z', `url(#me${c.u})`, { rim: 6, luc: .8 }) +
        `<path d="M100 170L112 176V187Q112 195 100 199Q88 195 88 187V176Z" fill="${c.kb}"/><path d="${stella(100, 184.5, 6)}" fill="${c.el}"/>` + linea('M46 196Q52 180 66 174M154 196Q148 180 134 174', '#3A4360', 1.4, ' opacity=".7"') +
        `<g fill="#EEF2FF" opacity=".75"><circle cx="54" cy="166" r="1.6"/><circle cx="146" cy="166" r="1.6"/><circle cx="84" cy="160" r="1.4"/><circle cx="116" cy="160" r="1.4"/></g>` +
        `<path d="M100 170L112 176V187Q112 195 100 199Q88 195 88 187V176Z" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>` + linea('M90 177.6L100 172.6', '#fff', 1.1, ' opacity=".6"') + linea('M40 180Q48 166 62 160M160 180Q152 166 138 160', '#fff', 1.2, ' opacity=".55"') },
    { id: 'v-kimono', nome: 'Kimono', lv: 8,
      d: c => c.f(BUSTO, c.k, { rim: 8 }) + `<path d="M88 147C92 155 108 155 112 147L118 150L100 174L82 150Z" fill="${c.p}"/><path d="M88 147C92 155 108 155 112 147L118 150L100 174L82 150Z" fill="${NERO}" opacity=".22"/>` +
        `<path d="M80 149L112 200H96L74 153ZM120 149L98 180L106 190L126 153Z" fill="${c.kl}" stroke="${c.ks}" stroke-width="1" stroke-linejoin="round"/>` + `<rect x="46" y="188" width="108" height="12" fill="${c.ks}"/>` + linea('M46 188H154', c.e, 1.4) + linea('M46 196.6H154', c.e, 1, ' opacity=".5"') +
        `<path d="M104 188L112 186L114 196L106 198Z" fill="${c.e}" stroke="${c.es}" stroke-width=".9" stroke-linejoin="round"/>` + linea('M54 170Q60 176 58 186M146 170Q140 176 142 186', c.ks, 1.2, ' opacity=".5"') + linea('M58 164Q66 159 76 157.6', c.kl, 1.3, ' opacity=".5"') },
    { id: 'v-mantello', nome: 'Mantello', lv: 10,
      dietro: c => c.f('M66 152C58 124 76 112 100 112C124 112 142 124 134 152Z', c.ks) + linea('M72 140Q72 124 86 118M128 140Q128 124 114 118', c.k, 1.2, ' opacity=".6"'),
      d: c => c.f(BUSTO, c.ks) + c.f('M32 200C32 174 49 160 74 154L88 147L96 162L78 200ZM168 200C168 174 151 160 126 154L112 147L104 162L122 200Z', c.k) + linea('M44 176Q60 164 74 160M84 170L76 196M116 170L124 196', c.kl, 1.2, ' opacity=".45"') +
        `<path d="M90 158H110" stroke="${INK}" stroke-width="4.2"/><path d="M91 158H109" stroke="${OTTONE}" stroke-width="2.4"/>` + `<path d="M100 150.6L106.6 158L100 166.4L93.4 158Z" fill="${c.e}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M100 153.6L102.6 158L100 158Z" fill="#fff" opacity=".7"/>` +
        c.acceso(`<path d="${stella(54, 182, 3)}${stella(146, 176, 2.4)}${stella(138, 192, 2)}${stella(66, 194, 1.8)}" fill="${c.el}"/>`, .6) },
    { id: 'v-spaziale', nome: 'Tuta spaziale', lv: 13,
      d: c => c.f(BUSTO, BIANCO) + c.f('M80 146Q100 160 120 146L125 157Q100 174 75 157Z', '#AEB8CE') + linea('M80 151Q100 164 120 151', '#fff', 1.2, ' opacity=".7"') + `<rect x="84" y="174" width="32" height="20" rx="4" fill="${FERRO}" stroke="${INK}" stroke-width="1.2"/>` +
        `<circle cx="61" cy="190" r="5.6" fill="${c.kb}" stroke="${INK}" stroke-width="1"/><path d="${stella(61, 190, 3)}" fill="#fff"/>` + `<g fill="#8A94AE"><circle cx="76" cy="166" r="1.3"/><circle cx="124" cy="166" r="1.3"/></g>` +
        c.acceso(`<circle cx="91" cy="181" r="2.2" fill="${c.e}"/><circle cx="98" cy="181" r="2.2" fill="#FF5B6E"/><circle cx="105" cy="181" r="2.2" fill="#FFC94D"/><path d="M89 188H111" stroke="${c.e}" stroke-width="1.6" stroke-linecap="round"/>`, .8) +
        `<path d="M44 176L60 168L64 180L48 190Z" fill="${c.kb}"/><path d="M156 176L140 168L136 180L152 190Z" fill="${c.kb}"/>` + linea('M66 160L58 200M134 160L142 200', '#AEB8CE', 1.6) },
    { id: 'v-smoking', nome: 'Smoking', lv: 15,
      d: c => c.f(BUSTO, '#1B1F38') + `<path d="M86 148L100 190L114 148L112 147C108 155 92 155 88 147Z" fill="${BIANCO}"/>` + linea('M94 160L100 178M106 160L100 178', '#C9D2E6', 1, ' opacity=".9"') +
        `<path d="M80 150L100 190L92 200H70L74 156ZM120 150L100 190L108 200H130L126 156Z" fill="#2B3156"/>` + linea('M80 150L100 190L120 150', '#4D5A8C', 1.4) + linea('M77 156L73 194M123 156L127 194', '#5D6A9C', 1, ' opacity=".7"') +
        `<path d="M118 178L130 176L131 180L119 182Z" fill="${c.e}" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/>` +
        c.f('M100 153L88 147V161ZM100 153L112 147V161Z', c.kb) + `<rect x="97" y="150" width="6" height="6.4" rx="1.6" fill="${c.ks}"/>` + `<g fill="#C9D2E6"><circle cx="100" cy="170" r="1.4"/><circle cx="100" cy="179" r="1.4"/></g>` },
    { id: 'v-primario', nome: 'Camice e cravatta', lv: 16,
      d: c => c.f(BUSTO, BIANCO) + `<path d="M84 149L100 190L116 149L112 147C108 155 92 155 88 147Z" fill="#C9D6F2"/>` + `<path d="M88 147L96 156L92 160L84.6 150ZM112 147L104 156L108 160L115.4 150Z" fill="#E6EDFB" stroke="#9AA9C9" stroke-width=".9" stroke-linejoin="round"/>` +
        `<path d="M96 156H104L106 180L100 190L94 180Z" fill="${c.kb}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/><path d="M96 156H104L102.5 162H97.5Z" fill="${c.ks}"/>` + linea('M95.6 168L104.6 164M95.2 175L105.4 170.6M96 182L105 178', c.kl, 1.3, ' opacity=".7"') +
        `<path d="M80 150L100 190L96 200H66L72 158ZM120 150L100 190L104 200H134L128 158Z" fill="#DCE3F0" stroke="#AEB8CE" stroke-width="1.2" stroke-linejoin="round"/>` + linea('M80 150L100 190L120 150', '#AEB8CE', 1.4) + linea('M76 160L72 196', '#fff', 1.2, ' opacity=".7"') +
        `<rect x="118" y="178" width="19" height="15" rx="2.4" fill="#E4EAF6" stroke="#AEB8CE" stroke-width="1.5"/>` + `<path d="M123 178V171M128 178V172.5" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M123 178V171M128 178V172.5" stroke="${c.e}" stroke-width="2" stroke-linecap="round"/>` }
  ];

  /* ---------- sfondi ----------
     Pixel art: ogni sfondo e' una piccola funzione (px) che colora la tela un pixel alla volta. Riceve q:
     q.n larghezza e q.h altezza in pixel · q.metti(x, y, colore) · q.tutti((x, y, fx, fy) => colore o null) · q.righe(fy => colore) · q.disco(fx, fy, raggio, colore)
     q.tratto(fx0, fy0, fx1, fy1, colore) · q.stelle(quante) · q.scintilla(fx, fy, colore) · q.caso() numero casuale ripetibile.
     Le misure con la f davanti vanno da 0 a 1 (frazioni del lato); i colori sono terne [r, g, b].
     luci = i due colori che lo sfondo presta ad alcuni accessori. */
  const tre = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const fra = (a, b, k) => [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)];
  const BUIO = [11, 15, 43];
  // le sfumature a bande hanno il retino (dithering ordinato) solo dove una banda passa nell'altra, come nella pixel art disegnata a mano
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const banda = (C, t, x, y, z) => {
    const n = C.length, v = Math.max(0, Math.min(n - 1e-6, t * n)), i = Math.floor(v), f = v - i, w = z || .35;
    const k = f < 1 - w ? 0 : (f - (1 - w)) / w;
    return (i < n - 1 && k > (BAYER[y & 3][x & 3] + .5) / 16) ? C[i + 1] : C[i];
  };
  // cielo a bande: scuro in alto, poi quattro fasce sempre piu' accese verso il basso
  const cielo = (q, col, forza) => { const c = tre(col), f = forza || 1, C = [.2, .2, .2, .2, .34, .49, .64, .79].map(k => fra(BUIO, c, k * f)); q.tutti((x, y, fx, fy) => banda(C, fy, x, y)); };
  // colline lontane, piu' scure del cielo, ai lati della figura
  const colline = (q, col, alto) => q.tutti((x, y, fx, fy) => fy > (alto || .8) + .05 * Math.sin(fx * 7.3 + 1) + .03 * Math.sin(fx * 17) ? col : null);
  // fluorescenza: qualche cellula accesa che galleggia, col nucleo piu' chiaro
  const cellule = (q, L) => { for (let i = 0; i < 7; i++) { const x = q.caso(), y = q.caso() * .9, r = .014 + q.caso() * .016; q.disco(x, y, r * 2.1, fra(BUIO, L, .3)); q.disco(x, y, r * 1.3, fra(BUIO, L, .6)); q.disco(x, y, r * .6, fra(L, [255, 255, 255], .45)); } };
  const tinta = (id, nome, L, R, lv) => ({ id, nome, lungo: 'Sfondo ' + nome, luci: [L, R], lv, px: q => { cielo(q, L); q.stelle(6); cellule(q, tre(L)); } });
  const SFONDI = [
    { id: 'f-notte', nome: 'Notte', luci: ['#3DF5A6', '#FF4D9D'],
      px: q => {
        cielo(q, '#5B8CFF', .85); q.stelle(16); q.disco(.83, .15, .068, [246, 240, 200]); q.disco(.862, .132, .058, fra(BUIO, [91, 140, 255], .17));
        q.disco(.8, .17, .011, [214, 206, 168]); q.disco(.79, .125, .008, [214, 206, 168]);
        q.scintilla(.13, .2, [205, 220, 255]); q.scintilla(.36, .07, [205, 220, 255]); colline(q, [17, 24, 62], .82);
      } },
    // la lavagna d'ardesia: qualche segno di gesso, la polvere, il bordo con il gessetto
    { id: 'f-ardesia', nome: 'Ardesia', luci: ['#8FB4FF', '#C9D2E8'], px: q => {
      q.righe(y => y < .6 ? [27, 33, 54] : y < .625 ? [66, 78, 112] : [36, 44, 72]);
      for (let i = 0; i < q.n * q.h / 40; i++) q.metti(q.caso() * q.n, q.caso() * q.h * .6, [36, 43, 68]);
      const g = [92, 104, 138];
      [[.05, .1, .2, .1], [.05, .16, .14, .16], [.16, .16, .19, .13], [.76, .08, .93, .08], [.78, .14, .9, .14], [.8, .2, .86, .2], [.06, .27, .12, .33], [.12, .27, .06, .33]].forEach(t => q.tratto(t[0], t[1], t[2], t[3], g));
      q.tratto(.1, .6, .17, .6, [222, 228, 242]);
    } },
    // la griglia degli anni Ottanta: un cielo che si accende verso l'orizzonte e un pavimento a quadri che fugge lontano
    { id: 'f-griglia', nome: 'Griglia', luci: ['#45E6FF', '#B06BFF'],
      px: q => {
        const o = .58, pav = [16, 6, 40], riga = fra(pav, [176, 107, 255], .8), C = [[8, 8, 30], [16, 10, 46], [32, 14, 68], [62, 18, 98]];
        q.tutti((x, y, fx, fy) => fy < o ? banda(C, fy / o, x, y, .45) : pav);
        q.stelle(10);
        const ho = Math.round(o * q.h);
        let prima = null;
        for (let y = ho + 1; y < q.h; y++) {
          const d = (y - ho) / (q.h - ho), w = Math.floor(1.3 / (d + .06));
          if (prima !== null && w !== prima) for (let x = 0; x < q.n; x++) q.metti(x, y, riga);
          prima = w;
          for (let k = -9; k <= 9; k++) q.metti(Math.round(q.n * (.5 + k * .2 * (d + .06))), y, riga);
        }
        for (let x = 0; x < q.n; x++) q.metti(x, ho, [69, 230, 255]);
      } },
    tinta('f-fitc', 'FITC', '#3DF5A6', '#B6FF6B', 2),
    tinta('f-dapi', 'DAPI', '#5B8CFF', '#45E6FF', 4),
    tinta('f-tritc', 'TRITC', '#FF4D9D', '#FFB547', 6),
    // si sblocca con la spilla del primo boss battuto in «Corsa in corsia»: il muro di un reparto, con la croce verde e una porta
    { id: 'f-corsia', nome: 'Corsia', lungo: 'Sfondo Corsia', sp: 'spilla:corsa-boss', luci: ['#45E6FF', '#3DF5A6'],
      px: q => {
        q.righe(y => y < .6 ? [20, 46, 64] : y < .64 ? [34, 112, 132] : y < .68 ? [14, 30, 44] : [28, 52, 72]);
        q.tutti((x, y, fx, fy) => (fy >= .68 && Math.floor(fx * 6 + .5) % 2 === Math.floor((fy - .68) * 12) % 2) ? [36, 64, 86] : null);                                   // le piastrelle
        q.tutti((x, y, fx, fy) => (fx > .07 && fx < .3 && fy > .16 && fy < .6) ? (fx > .1 && fx < .27 && fy > .2 && fy < .42 ? [70, 150, 190] : [44, 84, 110]) : null);      // la porta con il vetro
        q.tutti((x, y, fx, fy) => { const dx = Math.abs(fx - .8), dy = Math.abs(fy - .24); return (dx < .028 && dy < .09) || (dx < .09 && dy < .028) ? [61, 245, 166] : null; });      // la croce
        q.tutti((x, y, fx, fy) => (fy < .035 && ((fx > .36 && fx < .62) || fx > .88)) ? [190, 236, 250] : (fy >= .035 && fy < .05) ? [14, 34, 50] : null);                            // le luci al soffitto
        q.tutti((x, y, fx, fy) => (fy > .5 && fy < .52 && (fx < .07 || fx > .3)) ? [70, 140, 168] : null);                                                                          // il corrimano
        q.tutti((x, y, fx, fy) => (fx > .245 && fx < .265 && fy > .38 && fy < .42) ? [200, 220, 230] : null);                                                                      // la maniglia
      } },
    { id: 'f-tramonto', nome: 'Tramonto', lungo: 'Sfondo Tramonto', lv: 8, luci: ['#FFB547', '#FF4D9D'],
      px: q => {
        const C = ['#1B0B3A', '#3A1150', '#5E1A66', '#8F2470', '#C9386F', '#FF5B6E', '#FF8A55', '#FFB547'].map(tre);
        q.tutti((x, y, fx, fy) => banda(C, fy, x, y, .4));
        // il sole, a strisce nella meta' di sotto
        q.tutti((x, y, fx, fy) => { const dx = fx - .5, dy = fy - .46; if (dx * dx + dy * dy > .1) return null; return (fy > .5 && Math.floor((fy - .5) * 24) % 2 === 1) ? null : fy < .3 ? [255, 236, 150] : [255, 214, 102]; });
        // le montagne, viola scuro con un filo di luce sulla cresta
        const m = fx => .7 - .15 * Math.max(0, 1 - Math.abs(fx - .14) / .2) - .1 * Math.max(0, 1 - Math.abs(fx - .88) / .17) - .05 * Math.max(0, 1 - Math.abs(fx - .64) / .14);
        q.tutti((x, y, fx, fy) => fy > m(fx) + 1.6 / q.h ? [42, 12, 62] : fy > m(fx) ? [140, 50, 120] : null);
      } },
    { id: 'f-fluo', nome: 'Fluorescenza', lungo: 'Sfondo Fluorescenza', lv: 10, luci: ['#3DF5A6', '#FF4D9D'],
      px: q => {
        const C = ['#3DF5A6', '#5B8CFF', '#FF4D9D'].map(h => fra(BUIO, tre(h), .62));
        q.tutti((x, y, fx, fy) => { const v = (fx + fy) * 4.5, i = Math.floor(v), f = v - i; return C[(i + (f > .8 && (f - .8) / .2 > (BAYER[y & 3][x & 3] + .5) / 16 ? 1 : 0)) % 3]; });
        q.stelle(8); q.scintilla(.15, .18, [255, 255, 255]); q.scintilla(.86, .3, [255, 255, 255]);
      } },
    { id: 'f-esagoni', nome: 'Alveare', lungo: 'Sfondo Alveare', lv: 12, luci: ['#FFC94D', '#FF8A2E'],
      // esagoni veri: per ogni pixel l'esagono piu' vicino (coordinate cubiche), il bordo dove si e' vicini al lato; alcune celle piene di miele
      px: q => {
        const s = Math.max(3.2, q.n / 11), bg = [44, 28, 8], riga = [168, 116, 30], miele = [120, 78, 16], luce = [214, 156, 50];
        q.tutti((x, y) => {
          const px = x + .5, py = y + .5, qa = (Math.sqrt(3) / 3 * px - py / 3) / s, ra = (2 / 3 * py) / s;
          let cx = qa, cz = ra, cy = -qa - ra, rx = Math.round(cx), rz = Math.round(cz), ry = Math.round(cy);
          const dx = Math.abs(rx - cx), dy = Math.abs(ry - cy), dz = Math.abs(rz - cz);
          if (dx > dy && dx > dz) rx = -ry - rz; else if (dy > dz) ry = -rx - rz; else rz = -rx - ry;
          const ox = px - s * Math.sqrt(3) * (rx + rz / 2), oy = py - s * 1.5 * rz, m = Math.max(Math.abs(ox) * 2 / Math.sqrt(3), Math.abs(ox) / Math.sqrt(3) + Math.abs(oy));
          if (m > s * .8) return riga;
          const piena = ((rx * 7 + rz * 13) % 5 + 5) % 5 === 0;
          return piena ? (oy < -s * .3 && ox < 0 ? luce : miele) : bg;
        });
      } },
    { id: 'f-vetrino', nome: 'Vetrino', lungo: 'Sfondo Vetrino', lv: 14, luci: ['#FF8FC2', '#B79CFF'],
      px: q => {
        q.tutti(() => [40, 22, 66]);
        // cellule: citoplasma rosa e nucleo viola, come in un'ematossilina-eosina
        for (let i = 0; i < 12; i++) { const x = q.caso(), y = q.caso(), r = .05 + q.caso() * .05; q.disco(x, y, r, [168, 74, 132]); q.disco(x, y, r * .86, [214, 110, 166]); q.disco(x - r * .1, y - r * .1, r * .66, [246, 160, 204]); q.disco(x + r * .2, y + r * .1, r * .36, [86, 58, 186]); q.disco(x + r * .12, y + r * .02, r * .16, [150, 120, 240]); }
        // qualche globulo rosso, piu' piccolo e chiaro al centro
        for (let i = 0; i < 6; i++) { const x = q.caso(), y = q.caso(), r = .022 + q.caso() * .012; q.disco(x, y, r, [200, 52, 76]); q.disco(x, y, r * .45, [238, 110, 128]); }
      } },
    { id: 'f-matrice', nome: 'Codice', lungo: 'Sfondo Codice', lv: 16, luci: ['#3DF5A6', '#B6FF6B'],
      px: q => {
        const bg = [2, 14, 10], p = Math.max(3, Math.round(q.n / 16));
        q.tutti(() => bg);
        for (let x = p >> 1; x < q.n; x += p) {
          const y = Math.floor(q.caso() * q.h), lung = Math.floor(q.h * (.2 + q.caso() * .5));
          for (let i = 0; i < lung; i += 2) q.metti(x, (y - i + q.h * 2) % q.h, i === 0 ? [214, 255, 232] : fra(bg, [61, 245, 166], .25 + (1 - i / lung) * .6));
        }
      } },
    { id: 'f-ecg', nome: 'Tracciato', lungo: 'Sfondo Tracciato', lv: 18, luci: ['#3DF5A6', '#45E6FF'],
      px: q => {
        const bg = [4, 20, 16], g = Math.max(4, Math.round(q.n / 8)), riga = [10, 46, 37];
        q.tutti((x, y) => (x % g === 0 || y % g === 0) ? riga : bg);
        const T = [[0, .46], [.1, .46], [.14, .46], [.165, .35], [.195, .58], [.22, .46], [.3, .46], [.33, .42], [.36, .46], [.64, .46], [.67, .42], [.7, .46], [.78, .46], [.805, .35], [.835, .58], [.86, .46], [1, .46]];
        for (let i = 1; i < T.length; i++) q.tratto(T[i - 1][0], T[i - 1][1] + 1.5 / q.h, T[i][0], T[i][1] + 1.5 / q.h, [16, 92, 66]);
        for (let i = 1; i < T.length; i++) q.tratto(T[i - 1][0], T[i - 1][1], T[i][0], T[i][1], [61, 245, 166]);
        // il cuoricino del monitor, in alto a destra
        q.tutti((x, y, fx, fy) => { const a = (fx - .86) / .045, b = (fy - .13) / .045; return (a * a + b * b - 1) ** 3 - a * a * b * b * b < 0 && Math.abs(a) < 1.3 ? [255, 77, 109] : null; });
      } },
    { id: 'f-portale', nome: 'Portale', lungo: 'Sfondo Portale', lv: 22, luci: ['#45E6FF', '#B06BFF'],
      px: q => {
        q.tutti((x, y, fx, fy) => {
          const dx = fx - .5, dy = fy - .45, d = Math.sqrt(dx * dx + dy * dy);
          if (d > .47) return [6, 6, 28];
          if (d > .43) return [96, 52, 180];
          if (d > .4) return [69, 230, 255];
          if (d > .37) return [176, 107, 255];
          // dentro, un vortice: bracci a spirale di due viola
          const s = ((Math.atan2(dy, dx) / (2 * Math.PI) + d * 3.2) % 1 + 1) % 1;
          return d > .27 ? (s < .5 ? [44, 22, 96] : [60, 30, 124]) : (s < .5 ? [20, 12, 60] : [34, 18, 86]);
        });
        q.stelle(8); q.scintilla(.17, .14, [200, 240, 255]); q.scintilla(.84, .8, [220, 200, 255]);
      } },
    { id: 'f-aurora', nome: 'Aurora', lungo: 'Sfondo Aurora', lv: 26, luci: ['#3DF5A6', '#B06BFF'],
      px: q => {
        const bg = [5, 11, 30];
        q.tutti((x, y, fx, fy) => {
          const a = fy - (.2 + .07 * Math.sin(fx * 9.4) + .03 * Math.sin(fx * 23)), b = fy - (.42 + .08 * Math.sin(fx * 7 + 2));
          return (a > 0 && a < .15) ? banda([fra(bg, [61, 245, 166], .75), fra(bg, [61, 245, 166], .5), fra(bg, [61, 245, 166], .28), bg], a / .2, x, y, .4) :
            (b > 0 && b < .17) ? banda([fra(bg, [176, 107, 255], .7), fra(bg, [176, 107, 255], .46), fra(bg, [176, 107, 255], .25), bg], b / .22, x, y, .4) : bg;
        });
        q.stelle(12); colline(q, [8, 16, 34], .8);
      } },
    { id: 'f-oro', nome: 'Oro', lungo: 'Sfondo Oro', lv: 32, luci: ['#FFE08A', '#FF8A2E'],
      px: q => {
        const C = ['#5A3A0C', '#7A5212', '#9C6C18', '#C08A22', '#DDA834', '#F2C44E'].map(tre);
        q.tutti((x, y, fx, fy) => banda(C, (fx * .6 + fy) / 1.6, x, y, .4));
        for (let i = 0; i < 7; i++) q.scintilla(q.caso(), q.caso() * .55, [255, 246, 201]);
      } }
  ];

  /* ---------- figura intera: il corpo, e la vista di lato ----------
     Il corpo e' piccolo rispetto alla testa (due teste in tutto): cosi' il viso resta leggibile anche dentro un gioco.
     Tela della figura intera: x da 20 a 180, y da 0 a 240. Di fronte la testa e' quella del busto, e sul tronco
     si vede il centro del vestito del busto. Di lato (la figura guarda a destra) la testa e' un profilo e sopra ci va
     "mezza faccia": la meta' sinistra dei pezzi disegnati di fronte, stretta verso il bordo del viso. */
  const JEANS = '#2F3A6B', SUOLE = '#E9EEF8', CUOIO = '#4A3323', PECE = '#14172A';
  // per ogni vestito: colori di tronco, braccia, gambe, scarpe e mani ('k' = colore scelto, 'ks' = piu' scuro, 'me' = acciaio);
  // corta = maniche corte, larghe = maniche a campana, falde = camice lungo, gonna e cintura = kimono, mantello
  const CORPI = {
    'v-maglietta': { corta: 1 },
    'v-felpa': {},
    'v-divisa': { corta: 1, gambe: 'k' },
    'v-camicia': { gambe: PECE, scarpe: CUOIO },
    'v-camice': { tronco: BIANCO, braccia: BIANCO, falde: BIANCO, gambe: 'ks' },
    'v-tuta': { gambe: 'k' },
    'v-dolcevita': { gambe: PECE, scarpe: PECE },
    'v-giacca': { gambe: PECE },
    'v-armatura': { tronco: 'me', braccia: 'me', gambe: 'me', scarpe: '#5B6580', mani: '#5B6580' },
    'v-kimono': { gonna: 'k', cintura: 'ks', scarpe: PECE, larghe: 1 },
    'v-mantello': { tronco: 'ks', braccia: 'ks', gambe: PECE, scarpe: CUOIO, mantello: 'k' },
    'v-spaziale': { tronco: BIANCO, braccia: BIANCO, gambe: BIANCO, scarpe: '#AEB8CE', mani: '#AEB8CE' },
    'v-smoking': { tronco: PECE, braccia: PECE, gambe: PECE, scarpe: '#05060F' },
    'v-primario': { tronco: BIANCO, braccia: BIANCO, falde: BIANCO, gambe: JEANS, scarpe: CUOIO }
  };
  const tinge = (c, v, pred) => { const x = v || pred; return x === 'k' ? c.k : x === 'ks' ? c.ks : x === 'me' ? `url(#me${c.u})` : x; };
  const osso = c => /^url/.test(c.p) ? c.p : mescola(c.pb, '#F3EFE4', .62);
  const TERRA = '<ellipse cx="100" cy="236" rx="34" ry="3.8" fill="#05060F" opacity=".32"/>';
  // le mani: metallo per il robot, osso per il teschio, guanti per armatura e tuta spaziale, altrimenti la pelle
  const coloreMani = (c, specie, vestito) => (CORPI[vestito.id] || {}).mani || (specie.id === 's-robot' ? '#7C88A8' : specie.id === 's-teschio' ? osso(c) : c.p);

  /* --- di fronte --- */
  const TRONCO = 'M73 153Q73 146 80 146L120 146Q127 146 127 153L125 194Q100 199 75 194Z';
  const BRACCIO = 'M77 150C70 147 63 151 62 160L59.5 184C59 190.5 71.5 191.5 72 185L76 162Z';      // il sinistro: il destro e' lo specchio
  const BRACCIO_LARGO = 'M77 150C68 147 60 152 58 162L53 186L74 190L77 164Z';
  const MANICA_CORTA = 'M77 150C70 147 63 151 62 160L61 171L75 172.5L76 162Z';
  const GAMBA = 'M76.5 190L99.5 190L98.5 225L79 225Z';
  const SCARPA = 'M77 221L99 221Q101 221 101 225L101 232Q101 235 98 235L75 235Q71 235 71 231Q71 224 77 221Z';
  function corpoDavanti(c, vestito, specie) {
    const r = CORPI[vestito.id] || {}, br = tinge(c, r.braccia, 'k'), mani = coloreMani(c, specie, vestito);
    let sotto = '', sopra = '';
    if (r.mantello) sotto += c.f('M72 150C58 168 50 200 48 229L152 229C150 200 142 168 128 150Z', tinge(c, r.mantello));
    if (specie.id === 's-drago') sotto += c.f('M118 198C138 198 152 210 150 226C149 234 139 236 137 229C135 220 128 212 116 210Z', c.p) + `<path d="M149 224L159 231L147 236Z" fill="${c.ps}"/>`;
    if (specie.id === 's-felino') sotto += c.f('M120 196C136 198 146 188 145 172C145 165 153 165 153 172C154 194 138 208 120 206Z', c.p);
    if (!r.gonna) sotto += c.f(doppio(GAMBA), tinge(c, r.gambe, JEANS));
    sotto += c.f(doppio(SCARPA), tinge(c, r.scarpe, SUOLE));
    if (r.gonna) sotto += c.f('M75 188L69 223L131 223L125 188Z', tinge(c, r.gonna));
    sotto += c.f(doppio(r.larghe ? BRACCIO_LARGO : BRACCIO), r.corta ? c.p : br) + (r.corta ? c.f(doppio(MANICA_CORTA), br) : '') +
      c.f(cerchio(65.5, 190.5, 6.3) + cerchio(134.5, 190.5, 6.3), mani);
    if (r.falde) sopra += c.f('M75 190L71 217L96 217L98.5 192ZM125 190L129 217L104 217L101.5 192Z', tinge(c, r.falde));
    if (r.cintura) sopra += c.f('M74.5 184L125.5 184L125 193L75 193Z', tinge(c, r.cintura));
    return { sotto, sopra, tronco: tinge(c, r.tronco, 'k') };
  }

  /* --- di lato --- */
  const TRONCO_L = 'M84 152Q84 146 90 146L112 146Q119 146 119 153L118 192Q100 198 83 193Z';
  const BRACCIO_L = 'M94 151C101 148 108.5 152 108.5 160L107.5 186C107.5 192.5 95 192.5 95 186L94 162Z';
  const BRACCIO_LARGO_L = 'M94 151C102 148 110 152 110 162L112 189L92 189L93 164Z';
  const MANICA_L = 'M94 151C101 148 108.5 152 108.5 160L108 172L94 172L94 162Z';
  const GAMBA_L1 = 'M96 190L114.5 190L113.5 225L97 225Z', GAMBA_L2 = 'M86 190L105 190L104 225L87 225Z';
  const SCARPA_L1 = 'M96 221L114 221Q123 222 123 230L123 235L96 235Z', SCARPA_L2 = 'M86 221L104 221Q113 222 113 230L113 235L86 235Z';
  function corpoLato(c, vestito, specie) {
    const r = CORPI[vestito.id] || {}, br = tinge(c, r.braccia, 'k'), ga = tinge(c, r.gambe, JEANS), sc = tinge(c, r.scarpe, SUOLE), mani = coloreMani(c, specie, vestito);
    let dietro = '';
    if (r.mantello) dietro += c.f('M88 148C74 162 66 198 64 229L86 229C87 200 89 172 93 150Z', tinge(c, r.mantello));
    if (specie.id === 's-drago') dietro += c.f('M86 190C64 192 48 204 40 224C54 216 66 212 86 206Z', c.p) + `<path d="M40 224L30 220L36 232Z" fill="${c.ps}"/>`;
    if (specie.id === 's-felino') dietro += c.f('M85 192C68 194 58 184 58 168C58 161 50 161 50 169C50 190 64 204 85 202Z', c.p);
    // gambe e braccio sono pezzi separati, cosi' nelle pose della corsa possono ruotare; la gamba piu' lontana e' un po' in ombra
    const gambaL = (r.gonna ? '' : c.f(GAMBA_L1, ga) + c.buio(GAMBA_L1, .24)) + c.f(SCARPA_L1, sc) + c.buio(SCARPA_L1, .24);
    const gambaV = (r.gonna ? '' : c.f(GAMBA_L2, ga)) + c.f(SCARPA_L2, sc);
    const gonna = r.gonna ? c.f('M83 188L79 223L119 223L118 188Z', tinge(c, r.gonna)) : '';
    const falde = (r.falde ? c.f('M83 189L81 217L115 217L118 190Z', tinge(c, r.falde)) : '') + (r.cintura ? c.f('M83 184L119 184L118.5 193L83 193Z', tinge(c, r.cintura)) : '');
    const braccio = c.f(r.larghe ? BRACCIO_LARGO_L : BRACCIO_L, r.corta ? c.p : br) + (r.corta ? c.f(MANICA_L, br) : '') + c.f(cerchio(101.3, 190.5, 6.3), mani);
    return { dietro, gambaL, gambaV, gonna, falde, braccio, tronco: tinge(c, r.tronco, 'k') };
  }
  // le pose di profilo per i giochi: quattro passi di corsa, il salto e l'abbassata.
  // gv e gl = gamba vicina e lontana, br = braccio, su = busto e testa, tutto = l'intera figura
  const POSE = {
    c1: { gv: 'rotate(-32 100 190)', gl: 'rotate(30 104 190)', br: 'rotate(28 101 153)' },
    c2: { gl: 'translate(4 -9) rotate(-14 104 190)', su: 'translate(0 -3)' },
    c3: { gv: 'rotate(30 100 190)', gl: 'rotate(-32 104 190)', br: 'rotate(-28 101 153)' },
    c4: { gv: 'translate(2 -9) rotate(-14 100 190)', su: 'translate(0 -3)' },
    salto: { gv: 'rotate(-46 100 190)', gl: 'rotate(24 104 190)', br: 'rotate(-150 101 153)' },
    giu: { tutto: 'translate(100 236) scale(1.14 .6) translate(-100 -236)', br: 'rotate(-60 101 153)' }
  };

  /* --- teste di profilo --- */
  const TESTA_L = 'M98 40C121 40 138 57 138.5 80L140 92L146.5 102.5L140.5 106.5L141 112L138.5 116.5L140 121.5C139 132 131 139 119 139C108 139 100 135 96 128L88 123C70 122 60 104 60 82C60 57 76 40 98 40Z';
  const COLLO_L = 'M90 116L110 122L110 150L90 150Z';
  // le sagome di profilo delle creature che non hanno la testa umana
  const TESTE_L = {
    's-alieno': c => c.f('M96 28C127 28 147 50 147 82C147 96 143 106 138 115C132 129 122 141 109 141C101 141 97 136 95 130L86 126C64 124 48 104 48 80C48 50 68 28 96 28Z', c.p),
    's-teschio': c => c.f(TESTA_L, osso(c)),
    // come di fronte (c.nascondi, vedi «convivenze» in 90-svg.js): orecchie, corna e pinne restano sotto i cappelli che le coprono
    's-felino': c => (c.nascondi.orecchie ? '' : c.f('M100 48L90 14L122 42Z', c.p) + `<path d="M102 42L96 24L114 39Z" fill="${c.e}" opacity=".5"/>`) + c.f(TESTA_L, c.p),
    's-drago': c => (c.nascondi.corna ? '' : c.f('M84 46C70 32 56 18 40 4C50 24 58 38 70 54Z', '#E9E1CE')) + (c.nascondi.lati ? '' : c.f('M72 58L62 44L80 50ZM66 78L52 70L66 64Z', c.ps)) +
      c.f('M70 60L86 40L108 36L124 46L134 64L156 86L168 100L168 112L160 122L132 128L120 140L100 146L86 138L76 120L66 100L62 80Z', c.p) +
      (c.nascondi.lati ? '' : c.f('M86 70L62 62L70 80L62 92L86 94Z', c.p)) + linea('M98 52L104 46L110 52M96 62L102 56L108 62', c.ps, 1.8, ' opacity=".65"'),
    's-robot': c => {
      const metallo = /^url/.test(c.p) ? c.p : mescola(c.pb, '#7C88A8', .45);
      return (c.nascondi.antenna ? '' : linea('M96 46L96 26', '#7C88A8', 2.4) + `<circle cx="96" cy="23" r="4.2" fill="${c.e}"/>`) +
        c.f('M64 46L128 46Q142 46 142 60L142 118Q142 133 127 133L64 133Q50 133 50 118L50 60Q50 46 64 46Z', metallo) +
        `<path d="M112 64L134 64Q140 64 140 71L140 108Q140 116 132 116L112 116Z" fill="#050716"/>` +
        c.f(cerchio(82, 91, 10), '#2A3152') + `<circle cx="82" cy="91" r="3.4" fill="${c.e}"/><g fill="#7C88A8"><circle cx="58" cy="53.5" r="1.6"/><circle cx="58" cy="125.5" r="1.6"/><circle cx="134" cy="53.5" r="1.6"/><circle cx="134" cy="125.5" r="1.6"/></g>`;
    }
  };
  // drago e robot di profilo hanno occhi, naso e bocca disegnati apposta; i pezzi scelti si portano sul loro muso con occhiM e muso
  const VISI_L = {
    's-drago': {
      sotto: c => `<path d="M106 69L132 77L135 84L110 80Z" fill="${c.ps}"/>`,
      occhi: c => `<path d="M112 78L132 82L129 90L113 87Z" fill="${c.el}"/><path d="M123 80L124 89" stroke="${NERO}" stroke-width="2" stroke-linecap="round"/>`,
      naso: () => `<ellipse cx="160" cy="100" rx="2.2" ry="3" fill="${NERO}" opacity=".75"/>`,
      bocca: () => `<path d="M138 124L141 133L145 123ZM150 121L153 130L157 120Z" fill="#F4F7FF"/>` + linea('M118 124L162 116', NERO, 1.6, ' opacity=".7"'),
      occhiM: 'matrix(.82 0 0 1 54.5 -7)', muso: 'matrix(.82 0 0 1 78 -3)'
    },
    's-robot': {
      occhi: c => `<rect x="123" y="78" width="9.5" height="15" rx="4.7" fill="${c.e}"/>`,
      naso: () => '',
      bocca: c => `<path d="M124 103Q131 107 138 103" fill="none" stroke="${c.e}" stroke-width="2.6" stroke-linecap="round"/>`
    }
  };
  const orecchioLato = (c, specie) => specie.id === 's-elfo' && !c.nascondi.lati ? c.f('M95 100C90 93 84 80 70 64C80 67 97 76 103 87C105 93 101 100 95 100Z', c.p)
    : specie.id === 's-androide' ? c.f(cerchio(98, 93, 8.5), '#232A4A') + `<circle cx="98" cy="93" r="2.6" fill="${c.e}"/>`
    : (specie.id === 's-umano' || specie.id === 's-ciclope' || specie.id === 's-elfo') ? c.f('M97 82C103 82 104.5 88 103.5 95C102.5 101 98 104 95 101.5C91.5 98.5 91 84 97 82Z', c.p) + linea('M98 87Q100.5 92 98 97', c.ps, 1.3, ' opacity=".6"') : '';
  // la meta' sinistra di cio' che e' disegnato di fronte, portata sul profilo (x 100 -> il bordo del viso)
  const mezza = (c, s, m) => { if (!s) return ''; const id = 'mz' + c.id(); return `<clipPath id="${id}"><path d="M-80 -80L100.2 -80L100.2 330L-80 330Z"/></clipPath><g transform="${m || 'matrix(.82 0 0 1 54.5 0)'}"><g clip-path="url(#${id})">${s}</g></g>`; };

  /* --- capelli di profilo: la calotta che copre nuca e sommita', piu' cio' che distingue ogni taglio --- */
  const CALOTTA_L = 'M131 60C124 44 108 35 92 36C70 37 55 56 56 84C56 100 61 114 70 122L89 122L91 106C100 104 105 97 106 88L108 71C117 70 126 66 131 60Z';
  const CADUTA_L = 'M57 96C52 128 55 158 60 185L87 185C88 160 89 138 92 118Z';
  function capelliLato(c, id) {
    const o = { dietro: '', sopra: '', orecchio: true }, cal = () => c.f(CALOTTA_L, c.h);
    switch (id) {
      case 'c-calvo': break;
      case 'c-rasato': o.sopra = `<g opacity=".6">${cal()}</g>`; break;
      case 'c-ricci': o.sopra = riccioli(c, [[60, 66, 10], [57, 88, 10], [64, 108, 10], [76, 44, 10], [97, 36, 10], [117, 44, 10]]) + cal(); o.orecchio = false; break;
      case 'c-caschetto': o.sopra = c.f('M131 60C124 44 108 35 92 36C68 37 53 56 54 86C54 108 58 126 64 139L97 139L98 110C103 106 106 97 106 88L108 71C117 70 126 66 131 60Z', c.h); o.orecchio = false; break;
      case 'c-lungo': case 'c-mossi': o.dietro = c.f(CADUTA_L, c.h); o.sopra = cal(); o.orecchio = false; break;
      case 'c-coda': o.sopra = cal() + c.f('M66 66C50 70 43 90 45 112C46 128 51 142 58 151C60 136 60 120 64 108C68 98 71 84 70 72Z', c.h); break;
      case 'c-chignon': o.sopra = c.f(cerchio(60, 56, 13), c.h) + cal(); break;
      case 'c-odango': o.sopra = c.f(cerchio(88, 30, 12.5), c.h) + cal(); break;
      case 'c-dread': o.dietro = c.f('M54 98L62 98L63 180Q58 186 54 180ZM64 100L72 100L73 186Q68 192 64 186ZM74 104L82 104L83 178Q78 184 74 178ZM84 108L91 108L91 168Q87 173 84 168Z', c.h); o.sopra = cal(); o.orecchio = false; break;
      case 'c-treccia': o.sopra = cal() + c.f('M60 100C52 104 52 116 60 118C54 122 54 134 61 136C56 140 56 152 62 154C58 158 59 168 64 170C70 166 70 156 66 154C72 150 72 140 66 136C72 132 72 122 66 118C72 112 70 102 60 100Z', c.h); break;
      case 'c-afro': o.dietro = c.f(cerchio(88, 70, 47), c.h); o.sopra = cal(); o.orecchio = false; break;
      case 'c-punte': o.sopra = c.f('M112 40L120 16L98 36ZM94 37L88 12L76 42ZM72 46L56 26L62 58ZM58 64L38 58L56 82ZM56 88L38 98L60 106Z', c.h) + cal(); break;
      case 'c-cresta': o.sopra = c.f('M130 58C128 30 114 12 96 12C76 12 60 28 56 54C68 42 84 37 98 38C111 39 122 46 130 58Z', c.h); break;
      case 'c-fiamme': o.sopra = c.f('M122 46C124 26 112 14 104 4C106 20 96 26 92 37ZM94 37C92 18 78 10 68 2C74 20 60 30 62 48ZM60 54C54 38 40 36 30 28C40 44 34 60 44 74L56 82Z', c.h) + cal(); break;
      case 'c-tentacoli': o.dietro = c.f('M60 96C46 108 44 130 52 146C56 156 50 166 42 172C56 174 66 162 64 148C60 130 66 116 74 108ZM74 104C66 120 68 140 76 152C80 160 78 170 72 178C84 176 90 164 88 152C84 136 84 122 88 112Z', c.h); o.sopra = cal(); o.orecchio = false; break;
      default: o.sopra = cal();
    }
    return o;
  }
  // l'elmo chiuso, di profilo
  function elmoLato(c) {
    return c.f('M96 31C88 14 97 2 116 3C102 8 100 20 105 31Z', c.k) +
      c.f('M96 30C124 30 144 50 144 82L146 112C146 136 126 151 100 152C76 151 55 136 55 112L55 82C55 50 72 30 96 30Z', `url(#me${c.u})`) +
      `<path d="M102 84.5L146 88.5L146 98L102 94Z" fill="${NERO}"/><ellipse cx="128" cy="91.4" rx="5" ry="2.4" fill="${c.e}"/>` +
      linea('M58 104Q100 118 146 106M62 132Q100 152 140 132', '#3A4360', 1.6, ' opacity=".7"') +
      `<g fill="${NERO}" opacity=".75"><circle cx="124" cy="110" r="1.5"/><circle cx="131" cy="109.5" r="1.5"/><circle cx="138" cy="109" r="1.5"/><circle cx="124" cy="117" r="1.5"/><circle cx="131" cy="116.5" r="1.5"/><circle cx="138" cy="116" r="1.5"/><circle cx="124" cy="124" r="1.5"/><circle cx="131" cy="123.5" r="1.5"/></g>` +
      `<g fill="#EEF2FF" opacity=".7"><circle cx="64" cy="76" r="1.5"/><circle cx="80" cy="72" r="1.5"/><circle cx="96" cy="70.5" r="1.5"/><circle cx="112" cy="71" r="1.5"/><circle cx="128" cy="74" r="1.5"/></g>`;
  }
  // i copricapi che di profilo non possono essere quelli visti di fronte: cuffie (una sola, sull'orecchio), fascia (i lembi vanno dietro),
  // specchio frontale (sta davanti, sulla fronte) e velo (copre la nuca, non il viso)
  const CAPPELLI_L = {
    'h-cuffie': c => linea('M98 80C89 62 88 47 97 36', '#232A4A', 4.5) + c.f('M88 80Q98 74 108 80L108 105Q98 111 88 105Z', '#232A4A') + `<circle cx="98" cy="92.5" r="3.4" fill="${c.e}"/>`,
    'h-fascia': (c, o) => `<g transform="matrix(-1 0 0 1 200 0)">${o.d(c)}</g>`,
    'h-specchio': (c, o) => mezza(c, o.d(c)),
    'h-velo': (c, o) => { const id = 'vl' + c.id(); return `<clipPath id="${id}"><path d="M-80 -80L100.2 -80L100.2 330L-80 330Z"/></clipPath><g transform="matrix(1.3 0 0 1 -9 0)"><g clip-path="url(#${id})">${o.d(c)}</g></g>`; }
  };
  // cio' che si porta sulla schiena, visto di lato
  function dietroLato(c, id) {
    switch (id) {
      case 'd-aura': return `<g transform="matrix(.8 0 0 1.2 20 0)">${per(DIETRO, id).d(c)}</g>`;
      case 'd-ali': return c.f('M88 152C68 134 50 104 42 62C32 98 36 134 52 158C62 172 80 172 88 166Z', '#F1F5FF') + linea('M50 96Q58 128 80 152M44 122Q54 146 74 160', '#9AA6C4', 1.2, ' opacity=".6"');
      case 'd-ali-drago': return c.f('M88 150L42 68L48 110L28 118L52 138L38 158L64 160L88 166Z', scuro(c.e, .62)) + linea('M88 152L42 68M88 154L28 118M88 158L38 158', c.e, 1.5);
      case 'd-spade': return `<path d="M112 188L62 78" stroke="url(#me${c.u})" stroke-width="6" stroke-linecap="round"/><path d="M52 92L76 80" stroke="${OTTONE}" stroke-width="4.6" stroke-linecap="round"/><path d="M62 78L55 62" stroke="#3A2A1E" stroke-width="5" stroke-linecap="round"/><circle cx="54" cy="59" r="4" fill="${OTTONE}"/>`;
      case 'd-ali-mecha': return c.f('M88 150L50 98L62 96L38 64L58 68L50 42L86 98L92 142Z', `url(#me${c.u})`) + linea('M86 144L52 98M84 132L42 68M82 118L54 48', c.e, 1.5);
      case 'd-bracci': return linea('M88 154C62 146 50 108 66 80', '#7C88A8', 5) + linea('M66 80L78 70M66 80L58 66', c.e, 2.2) + linea('M86 168C60 172 46 196 52 214', '#7C88A8', 5) + linea('M52 214L44 224M52 214L62 222', c.e, 2.2);
      default: return '';
    }
  }

  /* ---------- comporre l'avatar ----------
     vettore(cfg, opz) disegna la figura in SVG a bordi netti, grande n pixel di lato: colori pieni, un'ombra netta in basso a destra
     e un contorno scuro largo un pixel. dipingi(tela) la passa su un <canvas>, ci mette dietro lo sfondo e intorno il contorno
     esterno, poi la ingrandisce senza sfumare: e' cosi' che diventa pixel art.
     svg(cfg, opz) restituisce il <canvas> da mettere nella pagina: si colora da solo appena entra nel documento.
     Quattro viste (opz.taglio): 'busto' e 'viso' sono quadrate; 'intero' (di fronte) e 'lato' (di profilo, guarda a destra) sono alte una volta e mezza. */
  const PREDEFINITO = {
    specie: 's-umano', pelle: 'p2', capelli: 'c-corto', tinta: 't-moro', luce: 'l-ciano', occhi: 'o-mandorla', sopracciglia: 's-dritte',
    naso: 'n-linea', bocca: 'b-sorriso', barba: '', tatuaggio: '', occhiali: '', vestito: 'v-maglietta', colore: 'k-blu',
    collo: '', viso: '', testa: '', dietro: '', sfondo: 'f-notte', spille: []
  };
  const GRIGLIA = 128;                         // pixel per lato dell'avatar grande: e' l'unico numero da cambiare per averlo piu' o meno fitto
  const VISTE = ['busto', 'viso', 'intero', 'lato'];
  const FILO = '#0B0820', OMBRA = '#160B3C', LUCE = '#FFF3DA';
  const eAlta = v => v === 'intero' || v === 'lato';
  let conta = 0;

  /* ---------- convivenze ----------
     Alcuni pezzi insieme si scontrano. conflitti(cfg) dice quali spariscono, con il perche' (l'editor lo scrive sotto la categoria):
     gli occhiali sotto la maschera del medico della peste (ha le sue lenti), papillon e collare con i colli chiusi, il papillon con la cravatta.
     Poi le barbe di drago e robot, il velo sul robot, orecchie da gatto e corna sopra i codini a sfera.
     Altri si adattano, dentro vettore: i capelli non bucano i cappelli (si vedono solo sotto la tesa, o dentro il casco spaziale),
     corna, orecchie a punta e pinne delle creature restano sotto i cappelli che le coprono, e sull'alieno i cappelli si ingrandiscono. */
  const COLLI_CHIUSI = { 'v-dolcevita': 'la dolcevita', 'v-armatura': 'l\'armatura', 'v-spaziale': 'la tuta spaziale' };
  // i connotati che una creatura non lascia cambiare (specie.fissi): restano i suoi, o niente. fissi(cfg) dice quali, con il perche';
  // l'editor per quelle categorie mostra solo la nota, senza niente da scegliere
  const FISSI = {
    occhi: n => 'La creatura «' + n + '» ha i suoi occhi: qui non si cambiano.',
    sopracciglia: n => 'La creatura «' + n + '» non ha sopracciglia da scegliere.',
    naso: n => 'La creatura «' + n + '» non ha naso.',
    bocca: n => 'La creatura «' + n + '» ha la sua bocca: qui non si cambia.',
    barba: n => 'La creatura «' + n + '» non ha la barba.',
    tinta: n => 'La creatura «' + n + '» non ha capelli né peli: qui non c\'è niente da colorare.',
    tatuaggio: n => 'Sulla creatura «' + n + '» i tatuaggi non stanno.',
    occhiali: n => 'Gli occhiali non si adattano alla creatura «' + n + '».',
    viso: n => 'Le maschere non si adattano alla creatura «' + n + '».'
  };
  function fissi(cfg) {
    const sp = per(SPECIE, (cfg || {}).specie), via = {};
    (sp.fissi || []).forEach(k => { if (FISSI[k]) via[k] = FISSI[k](sp.nome); });
    return via;
  }
  function conflitti(cfg) {
    cfg = Object.assign({}, PREDEFINITO, cfg || {});
    // prima i connotati della creatura: tolti quelli, i conflitti si cercano fra cio' che resta
    const via = fissi(cfg);
    for (const k in via) cfg[k] = '';
    if (cfg.viso === 'm-peste' && cfg.occhiali) via.occhiali = 'La maschera del medico della peste ha già le sue lenti: con lei gli occhiali non si vedono.';
    if (cfg.collo === 'a-papillon' || cfg.collo === 'a-collare') {
      const nome = cfg.collo === 'a-papillon' ? 'il papillon' : 'il collare';
      if (COLLI_CHIUSI[cfg.vestito]) via.collo = 'Con ' + COLLI_CHIUSI[cfg.vestito] + ' il collo è chiuso: ' + nome + ' non si vede.';
      else if (cfg.collo === 'a-papillon' && cfg.vestito === 'v-primario') via.collo = 'Con camice e cravatta il papillon non si vede: la cravatta c\'è già.';
    }
    const sp = per(SPECIE, cfg.specie);
    if (sp.senzaBarba && cfg.barba && !via.barba) via.barba = 'La creatura «' + sp.nome + '» non ha la barba: qui non si vede.';
    if (sp.id === 's-robot' && cfg.testa === 'h-velo') via.testa = 'Il velo non si adatta alla testa a scatola del robot: qui non si vede.';
    if (cfg.capelli === 'c-odango' && !sp.senzaCapelli && (cfg.testa === 'h-gatto' || cfg.testa === 'h-corna'))
      via.testa = (cfg.testa === 'h-gatto' ? 'Le orecchie da gatto' : 'Le corna') + ' starebbero proprio sopra i codini a sfera: con questa acconciatura non si vedono.';
    return via;
  }

  function vettore(cfg, opz) {
    cfg = Object.assign({}, PREDEFINITO, cfg || {});
    { const via = conflitti(cfg); for (const k in via) cfg[k] = ''; }
    opz = opz || {};
    const vista = VISTE.indexOf(opz.taglio) >= 0 ? opz.taglio : 'busto', alta = eAlta(vista);
    const n = opz.n || GRIGLIA, up = (vista === 'viso' ? 128 : alta ? 160 : 184) / n;   // up = unita' di disegno per ogni pixel
    const interi = v => Math.max(1, Math.round(v / up)) * up;                            // una misura portata a un numero intero di pixel
    const u = 'x' + (++conta).toString(36) + '_';
    const sfondo = per(SFONDI, cfg.sfondo);
    const L = sfondo.luci[0], R = sfondo.luci[1];
    const pelle = per(PELLE, cfg.pelle), tinta = per(TINTE, cfg.tinta), col = per(COLORI, cfg.colore), luce = per(LUCI, cfg.luce);
    const defs = [];
    let k = 0;
    // le sfumature diventano bande di colore pieno
    const tappe = g => {
      const nb = g.length <= 2 ? 5 : 9, t = [];
      const a = q => { let i = 0; while (i < g.length - 2 && q > g[i + 1][0]) i++; return mescola(g[i][1], g[i + 1][1], Math.max(0, Math.min(1, (q - g[i][0]) / ((g[i + 1][0] - g[i][0]) || 1)))); };
      for (let i = 0; i < nb; i++) { const x = a((i + .5) / nb); t.push([i / nb, x], [(i + 1) / nb, x]); }
      return t.map(x => `<stop offset="${x[0]}" stop-color="${x[1]}"/>`).join('');
    };
    const sfum = (nome, o, x1, y1, x2, y2) => {
      if (!o.g) return o.c;
      defs.push(`<linearGradient id="${nome}${u}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${tappe(o.g)}</linearGradient>`);
      return `url(#${nome}${u})`;
    };
    const c = { u, L, R };
    // ombre che virano verso il viola e luci che virano verso il caldo: i colori restano vivi invece di diventare grigi
    const om = (x, k) => mescola(x, '#22113C', k), lu = (x, k) => mescola(x, '#FFF6DE', k);
    c.p = sfum('pe', pelle, 64, 44, 138, 168); c.pb = pelle.c; c.guance = pelle.fredda ? '' : mescola(pelle.c, '#FF4F70', lum(pelle.c) < .4 ? .42 : .5); c.ps = om(pelle.c, .36); c.pl = lu(pelle.c, .34);
    c.tratto = lum(pelle.c) < .32 ? chiaro(pelle.c, .55) : scuro(pelle.c, .74);
    c.h = sfum('ca', tinta, 78, 24, 122, 190); c.hb = tinta.c; c.hs = om(tinta.c, .46); c.hl = lu(tinta.c, .45);
    c.sop = lum(tinta.c) > .75 ? scuro(tinta.c, .35) : scuro(mescola(tinta.c, INK, .3), .1);
    c.k = sfum('ve', col, 44, 150, 156, 204); c.kb = col.c; c.ks = om(col.c, .42); c.kl = lu(col.c, .4);
    c.e = luce.c; c.el = chiaro(luce.c, .6); c.es = scuro(luce.c, .5);
    c.id = () => u + (k++).toString(36);
    // una forma piena: colore, ombra netta (la stessa forma spostata lascia scoperta una falce in basso a destra) e contorno di un pixel
    const spo = alta ? [3, 3.6] : [4.6, 5.4];
    const sposta = `translate(${(-interi(spo[0])).toFixed(3)} ${(-interi(spo[1])).toFixed(3)})`, filo = up.toFixed(3);
    // e una luce netta in alto a sinistra: la stessa forma spostata in basso a destra lascia scoperta una striscia di un pixel.
    // Il contorno interno prende il colore della forma, scurito: e' il contorno esterno della figura a restare quasi nero.
    const lux = interi(alta ? 1.7 : 2), luceT = `translate(${lux.toFixed(3)} ${lux.toFixed(3)})`;
    const tinto = r => /^#[0-9a-f]{6}$/i.test(r) ? mescola(r, FILO, .72) : FILO;
    c.f = (d, riempi, o) => {
      o = o || {};
      const id = 'a' + c.id(), U = `<use href="#${id}"`;
      const luce = o.luce === 0 ? '' : `<mask id="m${id}" maskUnits="userSpaceOnUse" x="-120" y="-120" width="440" height="520">${U} fill="#fff"/>${U} fill="#000" transform="${luceT}"/></mask>` +
        `${U} fill="${LUCE}" opacity="${o.luce || .24}" mask="url(#m${id})"/>`;
      return `<defs><path id="${id}" d="${d}"${o.eo ? ' fill-rule="evenodd" clip-rule="evenodd"' : ''}/></defs><clipPath id="k${id}">${U}/></clipPath>${U} fill="${riempi}"/>` +
        `<g clip-path="url(#k${id})">${U} fill="${OMBRA}" opacity=".38"/>${U} fill="${riempi}" transform="${sposta}"/></g>${luce}${U} fill="none" stroke="${o.filo || tinto(riempi)}" stroke-width="${filo}" stroke-linejoin="round"/>`;
    };
    c.bordo = d => `<path d="${d}" fill="none" stroke="${FILO}" stroke-width="${filo}" stroke-linejoin="round"/>`;
    c.buio = (d, q) => `<path d="${d}" fill="${NERO}" opacity="${q}"/>`;
    c.acceso = s => s;                          // niente aloni sfocati: cio' che e' acceso e' semplicemente del colore della Luce
    if (pelle.stelle) c.stelle = d => { const id = 'st' + c.id(); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})" fill="#fff"><circle cx="74" cy="62" r="1"/><circle cx="118" cy="54" r=".8"/><circle cx="128" cy="100" r="1.1"/><circle cx="70" cy="110" r=".7"/><circle cx="96" cy="70" r=".6"/><circle cx="108" cy="126" r=".8"/><circle cx="84" cy="128" r=".6"/><circle cx="132" cy="74" r=".6"/></g>`; };

    const specie = per(SPECIE, cfg.specie), capelli = per(CAPELLI, cfg.capelli), vestito = per(VESTITI, cfg.vestito);
    c.led = !!specie.led;                                              // sul viso di luce del robot niente labbra rosate
    const inTesta = per(TESTA_ACC, cfg.testa || '');
    // corna e orecchie a punta delle creature sotto i cappelli che coprono la testa (e sotto corna e orecchie finte, che prendono il loro posto)
    c.nascondi = { corna: !!inTesta.sopra || inTesta.id === 'h-corna', orecchie: !!inTesta.sopra || inTesta.id === 'h-gatto', antenna: !!inTesta.sopra || inTesta.id === 'h-antenne', lati: !!inTesta.lati };
    // i capelli si vedono solo sotto la tesa del cappello, o dentro il casco spaziale
    const sottoCappello = s => {
      const b = inTesta.bolla, l = inTesta.linea;
      if (!s || (!b && !l)) return s;
      const id = 'cc' + c.id();
      return `<clipPath id="${id}">${b ? `<circle cx="${b[0]}" cy="${b[1]}" r="${b[2]}"/>` : `<path d="M-120 ${l}H320V420H-120Z"/>`}</clipPath><g clip-path="url(#${id})">${s}</g>`;
    };
    // sulla testa grande dell'alieno i copricapi fatti per una testa umana si ingrandiscono
    const misuraTesta = s => s && specie.testaGrande && !inTesta.ovunque ? `<g transform="${specie.testaGrande}">${s}</g>` : s;
    const coperta = !!inTesta.tutto;                                   // elmi e caschi chiusi: sotto non si vede niente
    const conCapelli = !coperta && !inTesta.senzaCapelli && !specie.senzaCapelli;        // l'alieno non ha capelli, qualunque acconciatura sia rimasta nel profilo
    const parte = (lista, id) => per(lista, id || '').d(c);
    const accDietro = per(DIETRO, cfg.dietro || '');
    const colloS = () => specie.collo ? specie.collo(c) : collo(c);
    // I pezzi del viso. Per occhi, sopracciglia, naso e bocca il primo dell'elenco vuol dire "della creatura": se la creatura ne ha di suoi
    // (gli occhi a fessura del drago, i denti del teschio...) si vedono quelli; ogni altra scelta li sostituisce.
    const suoi = (nome, lista, id) => typeof specie[nome] === 'function' && (!id || id === lista[0].id || !lista.some(x => x.id === id));
    // il ciclope: l'occhio sinistro portato al centro e ingrandito. Simmetrico: la sua meta' esterna e il riflesso di quella
    // (ciglia, code degli occhi felini, visori e bende non restano storti da una parte); il monocolo, che sta a destra, prima si specchia
    const alCentro = (s, tutto) => {
      const id = 'uc' + c.id(), meta = `<g clip-path="url(#${id})">${s}</g>`;
      return `<clipPath id="${id}"><path d="M-80 -80L${tutto ? 99.6 : 80.6} -80L${tutto ? 99.6 : 80.6} 330L-80 330Z"/></clipPath><g transform="translate(100 90) scale(1.5) translate(-80.6 -91.6)">${meta}${tutto ? '' : `<g transform="matrix(-1 0 0 1 161.2 0)">${meta}</g>`}</g>`;
    };
    const pezzi = () => {
      const o = { tatu: '', barba: '', sotto: '', occhi: '', sopra: '', naso: '', bocca: '', boccaNuda: '', extra: '', acc: '', occhiali: '', occhiSuoi: false, sopraSue: false, boccaSua: false };
      if (coperta) return o;
      const prima = [c.tratto, c.sop];
      if (specie.led) { c.tratto = c.e; c.sop = c.el; }                // sullo schermo del robot i tratti sono di luce
      const unico = x => specie.centro && x ? alCentro(x) : x;         // il ciclope ha un occhio solo, in mezzo: ci va la meta' sinistra, ingrandita
      o.tatu = parte(TATUAGGI, cfg.tatuaggio); o.barba = parte(BARBE, cfg.barba); o.sotto = specie.sotto ? specie.sotto(c) : '';
      o.occhiSuoi = suoi('occhi', OCCHI, cfg.occhi); o.occhi = o.occhiSuoi ? specie.occhi(c) : unico(per(OCCHI, cfg.occhi).d(c));
      o.sopraSue = suoi('sopra', SOPRACCIGLIA, cfg.sopracciglia); o.sopra = o.sopraSue ? specie.sopra(c) : unico(per(SOPRACCIGLIA, cfg.sopracciglia).d(c));
      o.naso = specie.nasoFisso ? specie.naso(c) + (cfg.naso === 'n-anello' && specie.anello ? `<g transform="translate(${specie.anello[0]} ${specie.anello[1]})">${linea('M97.6 110.4a3.3 3.3 0 0 0 6 .4', '#FFD86B', 1.9)}</g>` : '')
        : suoi('naso', NASI, cfg.naso) ? specie.naso(c) : per(NASI, cfg.naso).d(c);
      o.boccaSua = suoi('bocca', BOCCHE, cfg.bocca);
      o.boccaNuda = o.boccaSua ? '' : per(BOCCHE, cfg.bocca).d(c);
      o.bocca = o.boccaSua ? specie.bocca(c) : specie.boccaY ? `<g transform="translate(0 ${specie.boccaY})">${o.boccaNuda}</g>` : o.boccaNuda;
      o.extra = specie.extra ? specie.extra(c) : ''; o.acc = parte(VISO_ACC, cfg.viso);
      // gli occhiali: sul ciclope uno solo al centro (il monocolo specchiato da destra); sull'alieno, con gli occhi grandi, piu' grandi
      const occ = parte(OCCHIALI, cfg.occhiali);
      o.occhiali = specie.centro && cfg.occhiali === 'g-monocolo' ? alCentro(`<g transform="matrix(-1 0 0 1 200 0)">${occ}</g>`, true) : unico(occ);
      if (o.occhiali && specie.testaGrande) o.occhiali = `<g transform="${specie.testaGrande}">${o.occhiali}</g>`;
      c.tratto = prima[0]; c.sop = prima[1];
      return o;
    };
    const faccia = () => { const o = pezzi(); return o.tatu + o.barba + o.sotto + o.occhi + o.sopra + o.naso + o.bocca + o.extra + o.acc + o.occhiali; };
    const chioma = () => conCapelli && !inTesta.copre ? sottoCappello(capelli.davanti(c)) : '';
    const ritaglio = (d, s) => { const id = 'rg' + c.id(); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };

    // cio' che un vestito ha dietro (il colletto del mantello) va disegnato prima del collo: dopo lo coprirebbe
    let figura;
    if (vista === 'intero') {
      // di fronte: la testa del busto su un corpo piccolo; sul tronco si vede il centro del vestito
      const b = corpoDavanti(c, vestito, specie);
      figura = (opz.terra === false ? '' : TERRA) + `<g transform="${accDietro.id === 'd-aura' ? 'matrix(.85 0 0 1.2 15 0)' : 'matrix(.85 0 0 .85 15 21)'}">${accDietro.d(c)}</g>` +
        (conCapelli && capelli.dietro ? sottoCappello(capelli.dietro(c)) : '') + (inTesta.dietro ? misuraTesta(inTesta.dietro(c)) : '') + b.sotto + (vestito.dietro ? vestito.dietro(c) : '') + colloS() +
        c.f(TRONCO, b.tronco) + ritaglio(TRONCO, vestito.d(c)) + c.bordo(TRONCO) + b.sopra + ritaglio('M66 128L134 128L134 200L66 200Z', parte(COLLO_ACC, cfg.collo)) +
        (conCapelli && capelli.spalle ? sottoCappello(capelli.spalle(c)) : '') + (coperta ? '' : specie.testa(c)) + faccia() + chioma() + misuraTesta(inTesta.d(c));
    } else if (vista === 'lato') {
      // di profilo: testa e capelli hanno forme proprie, il viso e la frangia sono la "mezza faccia" di cio' che e' disegnato di fronte
      const b = corpoLato(c, vestito, specie), h = conCapelli ? capelliLato(c, capelli.id) : { dietro: '', sopra: '', orecchio: true };
      const V = VISI_L[specie.id];
      const testaS = coperta ? '' : TESTE_L[specie.id] ? TESTE_L[specie.id](c) : c.f(TESTA_L, c.p);
      const stanghetta = cfg.occhiali && !coperta ? linea('M113 89.5L101 91', INK, 1.6) : '';
      let visoS = '';
      if (!coperta) {
        const o = pezzi();
        visoS = !V ? mezza(c, o.tatu + o.barba + o.sotto + o.occhi + o.sopra + o.naso + o.bocca + o.extra + o.acc + o.occhiali) + stanghetta
          : mezza(c, o.tatu + o.barba) + (V.sotto ? V.sotto(c) : '') + (o.occhiSuoi ? V.occhi(c) : mezza(c, o.occhi, V.occhiM)) + (o.sopraSue ? '' : mezza(c, o.sopra, V.occhiM)) +
            V.naso(c) + (o.boccaSua ? V.bocca(c) : mezza(c, V.muso ? o.boccaNuda : o.bocca, V.muso)) + mezza(c, o.acc, V.muso) + mezza(c, o.occhiali, V.occhiM) + stanghetta;
      }
      const frangia = !coperta && conCapelli && !inTesta.copre ? mezza(c, capelli.davanti(c)) : '';
      const orecchio = coperta ? '' : orecchioLato(c, specie);
      // i pezzi che nelle pose si muovono da soli: gambe, braccio, tutto cio' che sta dal busto in su
      const P = POSE[opz.posa] || {}, g = (x, t) => t && x ? `<g transform="${t}">${x}</g>` : x;
      const dietroS = dietroLato(c, accDietro.id) + b.dietro + sottoCappello(h.dietro);
      const suS = (specie.collo ? specie.collo(c) : c.f(COLLO_L, c.p)) + c.f(TRONCO_L, b.tronco) +
        ritaglio(TRONCO_L, `<g transform="matrix(.5 0 0 1 69 0)">${ritaglio('M-80 100L100.2 100L100.2 260L-80 260Z', vestito.d(c))}</g>`) + c.bordo(TRONCO_L) + b.falde + g(b.braccio, P.br) +
        testaS + (h.orecchio ? '' : orecchio) + visoS + sottoCappello(h.sopra) + sottoCappello(frangia) + (h.orecchio ? orecchio : '') + misuraTesta(coperta ? elmoLato(c) : CAPPELLI_L[inTesta.id] ? CAPPELLI_L[inTesta.id](c, inTesta) : inTesta.d(c));
      figura = (opz.terra === false ? '' : TERRA) + g(g(dietroS, P.su) + g(b.gambaL, P.gl) + g(b.gambaV, P.gv) + b.gonna + g(suS, P.su), P.tutto);
    } else {
      const dietro = accDietro.d(c) + (conCapelli && capelli.dietro ? sottoCappello(capelli.dietro(c)) : '') + (inTesta.dietro ? misuraTesta(inTesta.dietro(c)) : '');
      const corpo = (vestito.dietro ? vestito.dietro(c) : '') + colloS() + vestito.d(c) + parte(COLLO_ACC, cfg.collo) + spille(cfg.spille) +
        (conCapelli && capelli.spalle ? sottoCappello(capelli.spalle(c)) : '');
      figura = dietro + corpo + (coperta ? '' : specie.testa(c)) + faccia() + chioma() + misuraTesta(inTesta.d(c));
    }
    // niente sfocature, e ogni tratto largo un numero intero di pixel
    figura = figura.replace(/ filter="url\(#[^"]*"/g, '').replace(/stroke-width="([\d.]+)"/g, (m, w) => `stroke-width="${interi(+w).toFixed(3)}"`);

    const comuni =
      `<linearGradient id="rl${u}" x1="0" y1="0" x2="1" y2="0"><stop offset=".15" stop-color="${L}"/><stop offset=".15" stop-color="${L}" stop-opacity="0"/></linearGradient>` +
      `<linearGradient id="rr${u}" x1="0" y1="0" x2="1" y2="0"><stop offset=".85" stop-color="${R}" stop-opacity="0"/><stop offset=".85" stop-color="${R}"/></linearGradient>` +
      `<linearGradient id="rt${u}" x1="0" y1="0" x2="0" y2="1"><stop offset=".12" stop-color="#fff" stop-opacity=".4"/><stop offset=".12" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
      `<radialGradient id="vo${u}" cx=".5" cy=".36" r=".78"><stop offset=".72" stop-color="#03040C" stop-opacity="0"/><stop offset=".72" stop-color="#03040C" stop-opacity=".3"/><stop offset=".9" stop-color="#03040C" stop-opacity=".3"/><stop offset=".9" stop-color="#03040C" stop-opacity=".55"/></radialGradient>` +
      `<radialGradient id="lu${u}" cx=".36" cy=".24" r=".46"><stop offset=".55" stop-color="#fff" stop-opacity=".35"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="ir${u}" cx=".5" cy=".42" r=".6"><stop offset=".4" stop-color="${c.el}"/><stop offset=".4" stop-color="${c.e}"/><stop offset=".8" stop-color="${c.e}"/><stop offset=".8" stop-color="${c.es}"/></radialGradient>` +
      `<linearGradient id="vu${u}" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="#080A20" stop-opacity="0"/><stop offset=".25" stop-color="#080A20"/><stop offset=".75" stop-color="#080A20"/><stop offset=".75" stop-color="#080A20" stop-opacity="0"/></linearGradient>` +
      `<linearGradient id="me${u}" gradientUnits="userSpaceOnUse" x1="56" y1="20" x2="150" y2="170">${tappe(ACCIAIO)}</linearGradient>` +
      `<linearGradient id="or${u}" gradientUnits="userSpaceOnUse" x1="60" y1="10" x2="140" y2="200">${tappe(ORO)}</linearGradient>`;
    const vb = vista === 'viso' ? '36 22 128 128' : alta ? '20 0 160 240' : '8 8 184 184';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${n}" height="${alta ? Math.round(n * 1.5) : n}" shape-rendering="crispEdges"><defs>${comuni}${defs.join('')}</defs>${figura}</svg>`;
  }
  // le spille sul petto: un bottone del colore della materia
  function spille(lista) {
    if (!Array.isArray(lista) || !lista.length) return '';
    const posti = [[136, 172], [149.5, 178], [139, 185.5]];
    return lista.slice(0, 3).map((s, i) => {
      const x = posti[i][0], y = posti[i][1], col = /^#[0-9a-f]{6}$/i.test((s && s.c) || '') ? s.c : '#5B8CFF';
      return `<circle cx="${x}" cy="${y}" r="7.4" fill="${FILO}"/><circle cx="${x}" cy="${y}" r="5.8" fill="${col}"/><circle cx="${x - 2}" cy="${y - 2.2}" r="1.7" fill="#fff" opacity=".85"/>`;
    }).join('');
  }

  /* ---------- dalla figura ai pixel ---------- */
  function sfondoPx(o, w, h, sf) {
    const D = o.data;
    let a = 7; for (let i = 0; i < sf.id.length; i++) a = (Math.imul(a, 31) + sf.id.charCodeAt(i)) | 0;
    const q = {
      n: w, h,
      metti(x, y, col) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4; D[i] = col[0]; D[i + 1] = col[1]; D[i + 2] = col[2]; D[i + 3] = 255; },
      caso() { a = (Math.imul(a, 1103515245) + 12345) & 0x7fffffff; return a / 0x7fffffff; },
      tutti(f) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const col = f(x, y, (x + .5) / w, (y + .5) / h); if (col) q.metti(x, y, col); } },
      righe(f) { for (let y = 0; y < h; y++) { const col = f((y + .5) / h); for (let x = 0; x < w; x++) q.metti(x, y, col); } },
      disco(fx, fy, fr, col) { const cx = fx * w, cy = fy * h, r = Math.max(1, fr * w); for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x + .5 - cx) * (x + .5 - cx) + (y + .5 - cy) * (y + .5 - cy) < r * r) q.metti(x, y, col); },
      tratto(x0, y0, x1, y1, col) {
        let ax = Math.round(x0 * (w - 1)), ay = Math.round(y0 * (h - 1));
        const bx = Math.round(x1 * (w - 1)), by = Math.round(y1 * (h - 1)), dx = Math.abs(bx - ax), dy = -Math.abs(by - ay), sx = ax < bx ? 1 : -1, sy = ay < by ? 1 : -1;
        let e = dx + dy;
        for (;;) { q.metti(ax, ay, col); if (w >= 80) q.metti(ax, ay + 1, col); if (ax === bx && ay === by) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; ax += sx; } if (e2 <= dx) { e += dx; ay += sy; } }
      },
      stelle(quante) { for (let i = 0; i < quante; i++) q.metti(q.caso() * w, q.caso() * h * .42, [235, 240, 255]); },
      scintilla(fx, fy, col) { const x = Math.round(fx * w), y = Math.round(fy * h), l = w >= 96 ? 2 : 1; for (let i = -l; i <= l; i++) { q.metti(x + i, y, col); q.metti(x, y + i, col); } }
    };
    sf.px(q);
  }
  const immagine = sorgente => new Promise((si, no) => { const im = new Image(); im.onload = () => si(im); im.onerror = () => no(new Error('avatar')); im.src = sorgente; });
  const tele = new Map();                      // chiave -> promessa della tela gia' pronta (cosi' lo stesso avatar si disegna una volta sola)
  // Dove la figura e lo sfondo sono tutti e due scuri e simili (un vestito blu notte sull'ardesia, capelli neri sull'aurora,
  // la pelle d'ossidiana) il contorno scuro non basta a staccarli: li', e solo li', appena fuori dal contorno c'e' una riga di pixel
  // nel colore di luce dello sfondo, come un riflesso. Dove si staccano gia' da soli non cambia niente.
  function alone(x, im, w, h, sf) {
    const f = document.createElement('canvas'); f.width = w; f.height = h;
    const g = f.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0, w, h);
    const fig = g.getImageData(0, 0, w, h).data, fondo = x.getImageData(0, 0, w, h), b = fondo.data;
    const dentro = new Uint8Array(w * h), giro = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) dentro[i] = fig[i * 4 + 3] > 40 ? 1 : 0;
    const vicini = (i, fa) => { const px = i % w; if (px > 0) fa(i - 1); if (px < w - 1) fa(i + 1); if (i >= w) fa(i - w); if (i < w * (h - 1)) fa(i + w); };
    for (let i = 0; i < w * h; i++) if (!dentro[i]) vicini(i, j => { if (dentro[j]) giro[i] = 1; });
    const L = (d, i) => (.299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]) / 255;
    const luce = rgb(sf.luci[0]);
    let cambiati = 0;
    for (let i = 0; i < w * h; i++) {
      if (dentro[i] || giro[i]) continue;
      let m = -1;
      vicini(i, j => { if (m < 0 && giro[j]) vicini(j, k => { if (m < 0 && dentro[k]) m = k; }); });
      if (m < 0) continue;
      const lf = L(fig, m), lb = L(b, i);
      if (lf < .34 && lb < .34 && Math.abs(lf - lb) < .14) { for (let q = 0; q < 3; q++) b[i * 4 + q] = Math.round(b[i * 4 + q] * .58 + luce[q] * .42); cambiati++; }
    }
    if (cambiati) x.putImageData(fondo, 0, 0);
  }
  function tela(cfg, taglio, n, conSfondo, extra) {
    const chiave = n + taglio + (conSfondo ? 1 : 0) + (extra ? JSON.stringify(extra) : '') + JSON.stringify(cfg);
    let p = tele.get(chiave);
    if (!p) {
      const w = n, h = eAlta(taglio) ? Math.round(n * 1.5) : n;
      p = immagine('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(vettore(cfg, Object.assign({ taglio, n }, extra || {})))).then(im => {
        const t = document.createElement('canvas'); t.width = w; t.height = h;
        const x = t.getContext('2d'); x.imageSmoothingEnabled = false;
        if (conSfondo) { const o = x.createImageData(w, h); sfondoPx(o, w, h, per(SFONDI, cfg.sfondo)); x.putImageData(o, 0, 0); }
        // il contorno esterno: la sagoma tinta di scuro, spostata di un pixel nelle quattro direzioni, e sopra la figura
        const s = document.createElement('canvas'); s.width = w; s.height = h;
        const y = s.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(im, 0, 0, w, h); y.globalCompositeOperation = 'source-in'; y.fillStyle = FILO; y.fillRect(0, 0, w, h);
        if (conSfondo) alone(x, im, w, h, per(SFONDI, cfg.sfondo));
        x.drawImage(s, 1, 0); x.drawImage(s, -1, 0); x.drawImage(s, 0, 1); x.drawImage(s, 0, -1);
        x.drawImage(im, 0, 0, w, h);
        return t;
      });
      tele.set(chiave, p);
      if (tele.size > 400) tele.delete(tele.keys().next().value);
      p.catch(() => tele.delete(chiave));
    }
    return p;
  }
  // solo le voci che contano, sempre nello stesso ordine: cosi' due avatar uguali hanno la stessa chiave
  function pulito(cfg) {
    const c = {};
    Object.keys(PREDEFINITO).forEach(k => { c[k] = cfg && cfg[k] != null ? cfg[k] : PREDEFINITO[k]; });
    c.spille = (Array.isArray(c.spille) ? c.spille : []).slice(0, 3).map(s => ({ c: String((s && s.c) || '') }));
    return c;
  }
  // un avatar nascosto non ha misure: lo ridipingo quando compare
  const osserva = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(voci => voci.forEach(v => { if (v.target.clientWidth) { osserva.unobserve(v.target); dipingi(v.target); } })) : null;
  function dipingi(cv) {
    let d;
    try { d = JSON.parse(cv.getAttribute('data-cxa')); } catch (e) { return; }
    if (!d || !d.c) return;
    const lato = cv.clientWidth || 0, vista = VISTE.indexOf(d.t) >= 0 ? d.t : 'busto';
    if (!lato && osserva) osserva.observe(cv);
    // piccolo: un pixel dell'avatar per ogni pixel della pagina; grande: la griglia piena. Poi si ingrandisce di un numero intero di volte.
    const n = Math.min(GRIGLIA, Math.max(24, Math.round(lato || 96)));
    const volte = Math.max(1, Math.min(8, Math.ceil((lato || n) * (radice.devicePixelRatio || 1) / n)));
    const segno = n + 'x' + volte + cv.getAttribute('data-cxa');
    if (cv.__cxa === segno) return;
    cv.__cxa = segno;
    tela(d.c, vista, n, d.s !== 0).then(t => {
      if (cv.__cxa !== segno) return;
      cv.width = t.width * volte; cv.height = t.height * volte;
      const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, cv.width, cv.height); x.drawImage(t, 0, 0, cv.width, cv.height);
      cv.setAttribute('data-cxa-ok', n);
    }).catch(() => { cv.__cxa = ''; });
  }
  // opz: taglio 'busto' (predefinito), 'viso', 'intero' o 'lato' · sfondo:false per lasciarlo trasparente · titolo per chi usa uno screen reader · dim in pixel
  function svg(cfg, opz) {
    opz = opz || {};
    const t = VISTE.indexOf(opz.taglio) >= 0 ? opz.taglio : 'busto', alta = eAlta(t);
    const dati = JSON.stringify({ c: pulito(cfg), t, s: opz.sfondo === false ? 0 : 1 }).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const eti = opz.titolo ? ` role="img" aria-label="${String(opz.titolo).replace(/[&<>"]/g, '')}"` : ' aria-hidden="true"';
    return `<canvas class="cxa${alta ? ' cxa-alta' : ''}" width="${GRIGLIA}" height="${alta ? GRIGLIA * 1.5 : GRIGLIA}" data-cxa="${dati}"${opz.dim ? ` style="width:${+opz.dim}px;height:${alta ? +opz.dim * 1.5 : +opz.dim}px"` : ''}${eti}></canvas>`;
  }
  // per i giochi: la figura gia' in pixel su una tela trasparente (una promessa). vista: 'intero', 'lato', 'busto' o 'viso'; n = pixel di larghezza;
  // opz.posa (solo di lato): 'c1'...'c4' i passi della corsa, 'salto', 'giu' · opz.terra:false toglie l'ombra a terra
  const sprite = (cfg, vista, n, opz) => tela(pulito(cfg), VISTE.indexOf(vista) >= 0 ? vista : 'intero', n || GRIGLIA, false, opz ? { posa: opz.posa || '', terra: opz.terra !== false } : null);
  if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') {
    const cerca = nodo => { if (nodo.nodeType !== 1) return; if (nodo.matches('canvas[data-cxa]')) dipingi(nodo); else nodo.querySelectorAll('canvas[data-cxa]').forEach(dipingi); };
    new MutationObserver(lista => lista.forEach(m => { if (m.type === 'attributes') dipingi(m.target); else m.addedNodes.forEach(cerca); }))
      .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-cxa'] });
    cerca(document.documentElement);
  }

  const API = { conflitti, fissi, svg, vettore, dipingi, figura: sprite, GRIGLIA, PREDEFINITO, PELLE, TINTE, LUCI, COLORI, SPECIE, CAPELLI, OCCHI, SOPRACCIGLIA, NASI, BOCCHE, BARBE, TATUAGGI, OCCHIALI, VESTITI, COLLO_ACC, VISO_ACC, TESTA_ACC, DIETRO, SFONDI };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  radice.CortexAvatar = API;
})(typeof window !== 'undefined' ? window : globalThis);
