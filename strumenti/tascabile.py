"""Cortex: scrive le pagine del tascabile di reparto (tascabile/*.html) e il loro blocco in sitemap.xml.

    python -B strumenti/tascabile.py

I contenuti stanno in strumenti/tascabile_calcolatori.py (i calcolatori) e strumenti/tascabile_tabelle.py
(valori normali, sigle, criteri); il calcolo in assets/tascabile.js, lo stile in assets/tascabile.css.
Intestazione, piede e script si copiano da materie/cardiologia.html, cosi' restano uguali al resto del sito:
se cambiano li', rilancia questo script. Poi lancia strumenti/aggiorna.py, che tiene aggiornati i codici ?v=.
"""
import html
import json
import re
import sys
from pathlib import Path

QUI = Path(__file__).resolve().parent
sys.path.insert(0, str(QUI))
from aggiorna import RADICE, leggi, versione  # noqa: E402
from tascabile_calcolatori import AREE, CALCOLATORI  # noqa: E402
from tascabile_tabelle import BREVI, CRITERI, FONTI_SIGLE, FONTI_VALORI, PRESCRIZIONI, SIGLE, VALORI  # noqa: E402

SITO = 'https://www.cortexmed.it/'
CARTELLA = RADICE / 'tascabile'
PER_ID = {c['id']: c for c in CALCOLATORI}
scritti = []

AVVISO = 'Materiale di studio: aiuta a capire e a ripassare, non sostituisce il giudizio clinico, le linee guida aggiornate e i protocolli del reparto.'
ICONA_AVVISO = ('<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.8"/>'
                '<path d="M12 10.8v5.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="7.6" r="1.2" fill="currentColor"/></svg>')
ICONA_CERCA = ('<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/>'
               '<path d="M20 20l-3.6-3.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>')


# ---------- piccoli aiuti ----------

def ap(s):
    """Apostrofo dritto, come nel resto del sito (nei dati si scrive quello curvo per comodita')."""
    return str(s).replace('’', "'")


def tx(s):
    """Testo semplice dentro l'HTML."""
    return html.escape(ap(s), quote=False)


def at(s):
    """Valore di un attributo."""
    return html.escape(ap(s), quote=True)


def minuscola(s):
    return s[:1].lower() + s[1:]


def numero(x):
    """Un numero per gli attributi data-*: col punto e senza ',0' inutili."""
    if isinstance(x, float):
        return str(int(x)) if x.is_integer() else repr(x)
    return str(x)


def punti(p, segno):
    s = ('%g' % abs(p)).replace('.', ',')
    if p < 0:
        return '−' + s
    return '+' + s if segno and p > 0 else s


def scrivi(p, testo):
    """Scrive solo se cambia, con i fine riga LF."""
    if p.exists() and leggi(p) == testo:
        return
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_bytes(testo.encode('utf-8'))
    scritti.append(p.relative_to(RADICE).as_posix())


# ---------- il modello: intestazione, piede e script di una pagina di materie/ ----------

def sostituisci(t, schema, nuovo, dove):
    t, n = re.subn(schema, lambda _: nuovo, t, count=1, flags=re.S)
    if n != 1:
        raise SystemExit(f'{dove}: non trovo {schema}')
    return t


MODELLO = leggi(RADICE / 'materie' / 'cardiologia.html')
TESTA = sostituisci(MODELLO[:MODELLO.index('</head>')], r'<style>\.materia-cap.*?</style>\n', '', 'modello')
NAV = re.search(r'<header class="nav" id="nav">.*?</header>', MODELLO, re.S).group(0)
PIEDE = re.search(r'<footer class="piede">.*?</footer>', MODELLO, re.S).group(0)
CODA = MODELLO[MODELLO.index('</footer>') + len('</footer>'):MODELLO.index('</body>')].strip('\n')
if 'href="../tascabile/index.html"' not in PIEDE:
    raise SystemExit('modello: nel piede manca il link al tascabile')
V_CSS = versione(RADICE / 'assets' / 'tascabile.css')
V_JS = versione(RADICE / 'assets' / 'tascabile.js')
TESTA = re.sub(r'(<link rel="stylesheet" href="\.\./assets/stile\.css\?v=[0-9a-f]{8}">)',
               lambda m: m.group(1) + f'\n<link rel="stylesheet" href="../assets/tascabile.css?v={V_CSS}">', TESTA, count=1)
CODA = re.sub(r'(<script src="\.\./assets/pagina\.js\?v=[0-9a-f]{8}"></script>)',
              lambda m: m.group(1) + f'\n<script src="../assets/tascabile.js?v={V_JS}"></script>', CODA, count=1)
if 'tascabile.css' not in TESTA or 'tascabile.js' not in CODA:
    raise SystemExit('modello: non trovo dove mettere tascabile.css o tascabile.js')


def briciole_ld(voci):
    return json.dumps({'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': ap(n), 'item': u} for i, (n, u) in enumerate(voci)]}, ensure_ascii=False)


def pagina(percorso, titolo, descrizione, voci, main, salta='#contenuto', salta_testo='Vai al contenuto', corrente=False):
    """percorso: 'tascabile/qtc.html'; voci: le briciole per i dati strutturati, [(nome, indirizzo)]."""
    url = SITO + percorso
    t = TESTA
    for schema, nuovo in (
            (r'<title>.*?</title>', f'<title>{tx(titolo)}</title>'),
            (r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{at(descrizione)}">'),
            (r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{at(titolo)}">'),
            (r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{at(descrizione)}">'),
            (r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">'),
            (r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{url}">'),
            (r'<script type="application/ld\+json">.*?</script>', f'<script type="application/ld+json">{briciole_ld(voci)}</script>')):
        t = sostituisci(t, schema, nuovo, percorso)
    piede = PIEDE.replace('<a href="../tascabile/index.html">', '<a href="../tascabile/index.html" aria-current="page">') if corrente else PIEDE
    return (f'{t}</head>\n<body class="pagina-tascabile">\n<div class="scorrimento" aria-hidden="true"><i id="barra-scroll"></i></div>\n'
            f'<div class="luce" aria-hidden="true"></div>\n<a class="salta" href="{salta}">{salta_testo}</a>\n\n{NAV}\n\n<main>\n{main}\n</main>\n\n'
            f'{piede}\n\n{CODA}\n</body>\n</html>\n')


def testa(briciola, h1, lead, cerca=None):
    """La testata: briciole, titolo, sottotitolo e, nelle pagine da consultare, la ricerca."""
    bric = '<a href="../index.html">Cortex</a><span aria-hidden="true">›</span>'
    bric += (f'<a href="index.html">Tascabile di reparto</a><span aria-hidden="true">›</span><span aria-current="page">{tx(briciola)}</span>'
             if briciola else '<span aria-current="page">Tascabile di reparto</span>')
    r = (f'  <section class="guida-testa legale-testa tb-testa">\n    <div class="wrap guida-in">\n'
         f'      <nav class="briciole rivela" aria-label="Percorso">{bric}</nav>\n'
         f'      <h1 class="rivela" style="--r:1">{ap(h1)}</h1>\n'
         f'      <p class="lead rivela" style="--r:2">{ap(lead)}</p>\n')
    if cerca:
        zona, segnaposto, etichetta = cerca
        r += (f'      <form class="tb-cerca rivela" style="--r:3" role="search" action="#">{ICONA_CERCA}'
              f'<input type="search" data-filtra="{zona}" placeholder="{at(segnaposto)}" aria-label="{at(etichetta)}" autocomplete="off" spellcheck="false"></form>\n')
    return r + '    </div>\n  </section>\n'


def avviso(testo=AVVISO):
    return f'<p class="tb-avviso">{ICONA_AVVISO}<span>{ap(testo)}</span></p>'


def fonti(elenco, titolo='Fonti'):
    return f'<section class="tb-sez"><h2>{titolo}</h2><ol class="tb-fonti">' + ''.join(f'<li>{tx(f)}</li>' for f in elenco) + '</ol></section>'


def pillole(link):
    return '<div class="tb-vicini">' + ''.join(f'<a href="{h}">{tx(n)}</a>' for h, n in link) + '</div>'


# ---------- i titoli dei corsi e dei capitoli di Cortex, per i link «Per ripassare» ----------

def nome_corso(slug):
    p = RADICE / 'materie' / f'{slug}.html'
    m = re.search(r'<title>([^<:]+)', leggi(p)) if p.exists() else None
    if not m:
        raise SystemExit(f'non trovo il corso {slug}')
    return html.unescape(m.group(1)).strip()


def nome_capitolo(percorso):
    p = RADICE / 'argomenti' / f'{percorso}.html'
    m = re.search(r'<h1[^>]*>(.*?)</h1>', leggi(p), re.S) if p.exists() else None
    if not m:
        raise SystemExit(f'non trovo il capitolo {percorso}')
    return html.unescape(re.sub(r'<[^>]+>', '', m.group(1))).strip()


# ---------- i campi di un calcolatore ----------

def campo_numero(c):
    nome, msg = c['nome'], c['msg'] or minuscola(c['etichetta'])
    attr = [f'id="f-{nome}"', f'name="{nome}"', 'type="text"', 'inputmode="decimal"', 'autocomplete="off"', 'spellcheck="false"']
    if c['da'] is not None:
        attr.append(f'data-min="{numero(c["da"])}"')
    if c['a'] is not None:
        attr.append(f'data-max="{numero(c["a"])}"')
    if c['frazione']:
        attr.append('data-frazione')
    if c['es']:
        attr.append(f'placeholder="{at(c["es"])}"')
    if c['valore']:
        attr.append(f'value="{at(c["valore"])}"')
    if c['aiuto']:
        attr.append(f'aria-describedby="a-{nome}"')
    if c['unita']:
        unita = (f'<select name="{nome}-u" aria-label="{at("Unità di misura: " + msg)}">'
                 + ''.join(f'<option value="{numero(float(f))}">{tx(u)}</option>' for u, f in c['unita']) + '</select>')
    elif c['u']:
        unita = f'<span class="tb-u">{tx(c["u"])}</span>'
    else:
        unita = ''
    etichetta = tx(c['etichetta']) + (' <small>facoltativo</small>' if c['facoltativo'] else '')
    aiuto = f'<small id="a-{nome}">{tx(c["aiuto"])}</small>' if c['aiuto'] else ''
    largo = ' largo' if c['largo'] else ''
    return (f'<div class="tb-campo{largo}" data-nome="{at(msg)}"><label for="f-{nome}">{etichetta}</label>'
            f'<span class="tb-num"><input {" ".join(attr)}>{unita}</span>{aiuto}</div>')


def riga(tipo, nome, valore, testo, p, dettaglio, segno, tonda=False):
    dp = f' data-punti="{numero(p)}"' if p is not None else ''
    val = f' value="{at(valore)}"' if valore is not None else ''
    det = f'<small>{tx(dettaglio)}</small>' if dettaglio else ''
    pt = f'<span class="tb-punti">{punti(p, segno)}</span>' if p is not None else ''
    return (f'<label class="tb-riga{" tonda" if tonda else ""}"><input type="{tipo}" name="{nome}"{val}{dp}>'
            f'<span class="tb-casella" aria-hidden="true"></span><span class="tb-riga-testo"><b>{tx(testo)}</b>{det}</span>{pt}</label>')


def campo_scelta(c):
    nome, msg = c['nome'], c['msg'] or minuscola(c['etichetta'])
    segno = any(p is not None and p < 0 for _, _, p, _ in c['opzioni'])
    if c['righe']:
        opz = '<div class="tb-righe">' + ''.join(riga('radio', nome, v, t, p, d, segno, tonda=True) for v, t, p, d in c['opzioni']) + '</div>'
    else:
        opz = '<div class="tb-seg">' + ''.join(
            f'<label><input type="radio" name="{nome}" value="{at(v)}"' + (f' data-punti="{numero(p)}"' if p is not None else '') + '>'
            f'<span>{tx(t)}' + (f' <b>{punti(p, segno)}</b>' if p is not None else '') + '</span></label>'
            for v, t, p, _ in c['opzioni']) + '</div>'
    sigla = f' <small>{tx(c["sigla"])}</small>' if c['sigla'] else ''
    aiuto = f'<p class="tb-aiuto">{tx(c["aiuto"])}</p>' if c['aiuto'] else ''
    return f'<fieldset class="tb-gruppo tb-scelta" data-scelta data-nome="{at(msg)}"><legend>{tx(c["etichetta"])}{sigla}</legend>{opz}{aiuto}</fieldset>'


def campo_gruppo(g):
    return (f'<fieldset class="tb-gruppo"><legend>{tx(g["titolo"])}</legend><div class="tb-righe">'
            + ''.join(riga('checkbox', v['nome'], None, v['testo'], v['punti'], v['dettaglio'], True) for v in g['voci']) + '</div></fieldset>')


def campi(elenco):
    pezzi, numeri = [], []
    for c in elenco + [None]:
        if c is not None and c['tipo'] == 'num':
            numeri.append(campo_numero(c))
            continue
        if numeri:
            pezzi.append('<div class="tb-campi">' + ''.join(numeri) + '</div>')
            numeri = []
        if c is None:
            break
        pezzi.append(campo_scelta(c) if c['tipo'] == 'scelta' else campo_gruppo(c))
    return '\n        '.join(pezzi)


def esito(c):
    valori = ''
    if c['risultati']:
        valori = '<div class="tb-valori">' + ''.join(
            f'<p class="tb-v{" secondo" if r["secondo"] else ""}"' + (' data-facoltativo hidden' if r['facoltativo'] else '') + '>'
            f'<span class="tb-v-nome">{tx(r["nome"])}</span><span class="tb-v-num"><span data-r="{r["chiave"]}" data-cifre="{r["cifre"]}">–</span>'
            + (f'<span class="tb-v-u">{tx(r["unita"])}</span>' if r['unita'] else '') + '</span></p>'
            for r in c['risultati']) + '</div>'
    passi = '<ol class="tb-passi" data-passi hidden></ol>' if c.get('passi') else ''
    largo = ' largo' if c.get('passi') else ''
    return (f'<div class="tb-esito{largo}" data-stato="vuoto">{valori}<p class="tb-giudizio" data-giudizio aria-live="polite">Inserisci i valori</p>'
            f'<ul class="tb-note" data-note hidden></ul>{passi}</div>')


def fasce(c):
    if not c['fasce']:
        return ''
    r = '<section class="tb-sez" id="come-si-legge">'
    for i, f in enumerate(c['fasce']):
        titolo = ap(f['titolo'] or 'Come si legge')
        r += f'<h2>{titolo}</h2>' if i == 0 else f'<h3>{titolo}</h3>'
        nota = f' data-nota="{at(f["nota_esito"])}"' if f['nota_esito'] else ''
        r += (f'<table class="tb-fasce" data-per="{f["per"]}"{nota}><thead><tr><th scope="col">{tx(f["colonna"])}</th>'
              f'<th scope="col">Significato</th></tr></thead><tbody>')
        for soglie, prima, tono, giudizio, testo in f['righe']:
            d = ''.join(f' data-{k}="{numero(v) if k != "se" else at(v)}"' for k, v in soglie.items())
            r += f'<tr{d} data-tono="{tono}" data-esito="{at(giudizio)}"><td>{tx(prima)}</td><td>{ap(testo)}</td></tr>'
        r += '</tbody></table>'
        if f['nota']:
            r += f'<p class="tb-fasce-nota">{ap(f["nota"])}</p>'
    return r + '</section>'


def ripassare(c):
    r = '<section class="tb-sez"><h2>Per ripassare su Cortex</h2>'
    if c['capitoli']:
        r += '<p>I capitoli collegati, da leggere:</p>' + pillole([(f'../argomenti/{p}.html', nome_capitolo(p)) for p in c['capitoli']])
    r += '<p>I corsi, con quiz, flashcard e casi clinici:</p>' + pillole([(f'../materie/{s}.html', nome_corso(s)) for s in c['corsi']])
    return r + '</section>'


def calcolatore(c):
    for v in c['vicini']:
        if v not in PER_ID:
            raise SystemExit(f'{c["id"]}: il vicino {v} non esiste')
    sezioni = ''.join(f'<section class="tb-sez"><h2>{ap(t)}</h2>{ap(h)}</section>' for t, h in c['sezioni'])
    altri = pillole([(f'{v}.html', PER_ID[v]['nome']) for v in c['vicini']] + [('index.html', 'Tutto il tascabile')])
    main = (testa(c['nome'], c['h1'], c['lead'])
            + '\n  <section class="tb" id="calcolo">\n    <div class="wrap">\n'
            '      <noscript><p class="tb-noscript">Il calcolatore ha bisogno di JavaScript: qui sotto trovi comunque la formula e come si legge il risultato.</p></noscript>\n'
            f'      <form class="tb-calc" data-calc="{c["id"]}" autocomplete="off" novalidate aria-label="{at("Calcolatore: " + c["nome"])}">\n'
            f'        <div class="tb-calc-testa"><p class="tb-titoletto">{tx(c.get("istruzione") or "Calcolatore")}</p><button type="reset" class="tb-azzera">Azzera</button></div>\n'
            f'        {campi(c["campi"])}\n'
            f'        {esito(c)}\n'
            '      </form>\n'
            f'      {avviso()}\n'
            f'      <div class="tb-testo">{fasce(c)}{sezioni}{fonti(c["fonti"])}{ripassare(c)}'
            f'<section class="tb-sez"><h2>Altri calcolatori</h2>{altri}</section></div>\n'
            '    </div>\n  </section>')
    voci = [('Cortex', SITO), ('Tascabile di reparto', SITO + 'tascabile/'), (c['nome'], SITO + f'tascabile/{c["id"]}.html')]
    return pagina(f'tascabile/{c["id"]}.html', c['titolo'] + ' · Cortex', c['descrizione'], voci, main, '#calcolo', 'Vai al calcolatore')


# ---------- le pagine da consultare ----------

ALTRO = [('index.html', 'Tutto il tascabile'), ('valori-normali.html', 'Valori normali'), ('sigle.html', 'Sigle di reparto'), ('criteri.html', 'Criteri diagnostici')]


def altro(qui):
    return f'<section class="tb-sez"><h2>Altro nel tascabile</h2>{pillole([a for a in ALTRO if a[0] != qui])}</section>'


def tabella(righe, intestazione=None):
    testa_t = ('<thead><tr>' + ''.join(f'<th scope="col">{tx(h)}</th>' for h in intestazione) + '</tr></thead>') if intestazione else ''
    return f'<div class="tb-scorri"><table class="tb-tab">{testa_t}<tbody>{"".join(righe)}</tbody></table></div>'


def valori_normali():
    gruppi = ''
    for g in VALORI:
        righe = [f'<tr data-voce="{at(e["parole"])}"><th scope="row">{ap(e["esame"])}</th><td>{ap(e["valore"])}'
                 + (f'<small>{ap(e["nota"])}</small>' if e['nota'] else '') + '</td></tr>' for e in g['righe']]
        gruppi += (f'<section class="tb-gruppo-tab" id="{g["id"]}" data-gruppo><h2>{tx(g["titolo"])}</h2>'
                   f'{tabella(righe, ("Esame", "Valori di riferimento"))}</section>')
    indice = '<nav class="tb-indice" aria-label="Gruppi di esami">' + ''.join(f'<a href="#{g["id"]}">{tx(g["titolo"])}</a>' for g in VALORI) + '</nav>'
    main = (testa('Valori normali', 'Valori normali degli esami',
                  'Gli intervalli di riferimento più usati per l’adulto, da avere sottomano in reparto. Sono indicativi: fanno fede quelli scritti nel referto del tuo laboratorio.',
                  ('valori', 'Cerca un esame: potassio, INR, lattati…', 'Cerca un esame'))
            + '\n  <section class="tb" id="contenuto">\n    <div class="wrap">\n'
            f'      {indice}\n      <div id="valori">{gruppi}<p class="tb-vuoto" data-vuoto hidden>Nessun esame con questo nome. Prova con un’altra parola o con la sigla.</p></div>\n'
            f'      {avviso("Valori indicativi per l’adulto: cambiano con il metodo e lo strumento, e fanno fede quelli del referto. Materiale di studio: non sostituisce il giudizio clinico.")}\n'
            f'      <div class="tb-testo">{fonti(FONTI_VALORI)}{altro("valori-normali.html")}</div>\n'
            '    </div>\n  </section>')
    voci = [('Cortex', SITO), ('Tascabile di reparto', SITO + 'tascabile/'), ('Valori normali', SITO + 'tascabile/valori-normali.html')]
    return pagina('tascabile/valori-normali.html', 'Valori normali degli esami del sangue, delle urine e dell’emogas · Cortex',
                  'Gli intervalli di riferimento più usati per l’adulto: emocromo, coagulazione, elettroliti, rene, fegato, glicemia e lipidi, tiroide, emogas, urine, liquor e parametri vitali, con le fonti.',
                  voci, main)


def chiave_sigla(s):
    return re.sub(r'[^a-z0-9]', '', html.unescape(s).lower().replace('₂', '2'))


def sigle():
    per_lettera = {}
    for voce in sorted(SIGLE, key=lambda v: chiave_sigla(v[0])):
        per_lettera.setdefault(chiave_sigla(voce[0])[0].upper(), []).append(voce)
    gruppi, indice = '', []
    for lettera, voci_l in per_lettera.items():
        righe = []
        for v in voci_l:
            sigla, significato, doppio = v[0], v[1], (len(v) > 2 and v[2])
            tag = ' <span class="tb-doppio">più significati</span>' if doppio else ''
            righe.append(f'<tr data-voce=""><th scope="row" class="tb-sigla">{tx(sigla)}</th><td>{ap(significato)}{tag}</td></tr>')
        gruppi += f'<section class="tb-gruppo-tab" id="lettera-{lettera.lower()}" data-gruppo><h2>{lettera}</h2>{tabella(righe)}</section>'
        indice.append((f'#lettera-{lettera.lower()}', lettera))
    righe = [f'<tr data-voce="prescrizione terapia"><th scope="row" class="tb-sigla">{tx(s)}</th><td>{ap(t)}</td></tr>' for s, t in PRESCRIZIONI]
    gruppi += f'<section class="tb-gruppo-tab" id="prescrizioni" data-gruppo><h2>Nelle prescrizioni</h2>{tabella(righe)}</section>'
    indice.append(('#prescrizioni', 'Prescrizioni'))
    nav = '<nav class="tb-indice" aria-label="Lettere">' + ''.join(f'<a href="{h}">{n}</a>' for h, n in indice) + '</nav>'
    main = (testa('Sigle di reparto', 'Le sigle di reparto',
                  'Le abbreviazioni che si leggono in cartella, nelle lettere di dimissione e nelle consegne. Alcune hanno più di un significato: le trovi segnate, e quello giusto lo dice il contesto.',
                  ('sigle', 'Cerca una sigla o una parola: IRA, TVP, scompenso…', 'Cerca una sigla'))
            + '\n  <section class="tb" id="contenuto">\n    <div class="wrap">\n'
            f'      {nav}\n      <div id="sigle">{gruppi}<p class="tb-vuoto" data-vuoto hidden>Nessuna sigla trovata. Prova con un’altra parola.</p></div>\n'
            f'      {avviso("Nelle prescrizioni le sigle sono una causa nota di errori: il Ministero della Salute raccomanda di limitarle e di scrivere per esteso quelle che si possono confondere. Nel dubbio, si chiede.")}\n'
            f'      <div class="tb-testo">{fonti(FONTI_SIGLE, "Fonte")}{altro("sigle.html")}</div>\n'
            '    </div>\n  </section>')
    voci = [('Cortex', SITO), ('Tascabile di reparto', SITO + 'tascabile/'), ('Sigle di reparto', SITO + 'tascabile/sigle.html')]
    return pagina('tascabile/sigle.html', 'Sigle e abbreviazioni mediche di reparto: che cosa vogliono dire · Cortex',
                  f'Le {len(SIGLE)} sigle più usate in cartella clinica, nelle lettere di dimissione e nelle consegne, dalla A alla W, con quelle che hanno più di un significato e le abbreviazioni delle prescrizioni.',
                  voci, main)


def criteri():
    blocchi = ''
    for c in CRITERI:
        fonte = ('Fonte: ' if len(c['fonte']) == 1 else 'Fonti: ') + '<br>'.join(tx(f) for f in c['fonte'])
        blocchi += (f'<section class="tb-criterio tb-testo" id="{c["id"]}" data-voce="{at(c["parole"])}"><h2>{ap(c["titolo"])}</h2>'
                    f'<p class="tb-sotto">{ap(c["sotto"])}</p>{ap(c["corpo"])}<p class="tb-fonte">{fonte}</p></section>')
    nav = '<nav class="tb-indice" aria-label="Criteri">' + ''.join(f'<a href="#{c["id"]}">{tx(BREVI[c["id"]])}</a>' for c in CRITERI) + '</nav>'
    main = (testa('Criteri diagnostici', 'Criteri diagnostici',
                  'I criteri e le classificazioni che si usano di più in reparto, dalla sepsi al danno renale acuto, ognuno con la sua fonte.',
                  ('criteri', 'Cerca un criterio: sepsi, Light, ARDS…', 'Cerca un criterio'))
            + '\n  <section class="tb" id="contenuto">\n    <div class="wrap">\n'
            f'      {nav}\n      <div id="criteri">{blocchi}<p class="tb-vuoto" data-vuoto hidden>Nessun criterio trovato. Prova con un’altra parola.</p></div>\n'
            f'      {avviso()}\n'
            f'      <div class="tb-testo">{altro("criteri.html")}</div>\n'
            '    </div>\n  </section>')
    voci = [('Cortex', SITO), ('Tascabile di reparto', SITO + 'tascabile/'), ('Criteri diagnostici', SITO + 'tascabile/criteri.html')]
    return pagina('tascabile/criteri.html', 'Criteri diagnostici in medicina: sepsi, SOFA, AKI, ARDS, Light e altri · Cortex',
                  'I criteri diagnostici più usati in reparto: Sepsis-3 e SOFA, SIRS, danno renale acuto KDIGO, diabete, sindrome metabolica, ipertensione, ARDS, BPCO, pancreatite acuta, Light, Ranson, Roma IV e altri, con le fonti.',
                  voci, main)


def indice():
    consulta = [
        ('valori-normali.html', 'Valori normali', 'Emocromo, coagulazione, elettroliti, rene, fegato, emogas, urine, liquor e parametri vitali',
         ' '.join(e['esame'] + ' ' + e['parole'] for g in VALORI for e in g['righe'])),
        ('sigle.html', 'Sigle di reparto', 'Le abbreviazioni della cartella e delle consegne, con quelle che hanno più di un significato',
         'sigle abbreviazioni acronimi ' + ' '.join(re.sub(r'<[^>]+>', '', s[0] + ' ' + s[1]) for s in SIGLE)),
        ('criteri.html', 'Criteri diagnostici', 'Sepsi e SOFA, danno renale acuto, diabete, ARDS, pancreatite, Light e altri',
         'criteri classificazioni ' + ' '.join(c['titolo'] + ' ' + c['parole'] for c in CRITERI)),
    ]
    schede = ''.join(f'<a class="tb-scheda grande" href="{h}" data-voce="{at(p)}"><b>{tx(n)}</b><span>{tx(d)}</span></a>' for h, n, d, p in consulta)
    aree = ''
    for chiave, titolo in AREE:
        cs = [c for c in CALCOLATORI if c['area'] == chiave]
        aree += (f'<div class="tb-area" data-gruppo><h3>{tx(titolo)}</h3><div class="tb-schede">'
                 + ''.join(f'<a class="tb-scheda" href="{c["id"]}.html" data-voce="{at(c["parole"])}"><b>{tx(c["nome"])}</b><span>{tx(c["scheda"])}</span></a>' for c in cs)
                 + '</div></div>')
    main = (testa(None, 'Il tascabile <em>di reparto</em>',
                  'Calcolatori, valori normali, sigle e criteri diagnostici da avere in tasca in reparto e da ripassare per l’esame. Ogni calcolatore mostra la formula, come si legge il risultato e da dove viene.',
                  ('tascabile-voci', 'Cerca: potassio, Wells, TVP, emogas…', 'Cerca nel tascabile'))
            + '\n  <section class="tb" id="contenuto">\n    <div class="wrap" id="tascabile-voci">\n'
            f'      <div class="tb-blocco" data-gruppo><h2 class="tb-parte">Da consultare</h2><div class="tb-schede">{schede}</div></div>\n'
            f'      <div class="tb-blocco" data-gruppo><h2 class="tb-parte">Calcolatori</h2>{aree}</div>\n'
            '      <p class="tb-vuoto" data-vuoto hidden>Niente con questo nome. Prova con un’altra parola, o guarda le <a href="sigle.html">sigle</a>.</p>\n'
            f'      {avviso()}\n'
            '      <p class="tb-nota">Ogni pagina cita le sue fonti. Se trovi un errore, <a href="../contatti.html">scrivici</a>.</p>\n'
            '    </div>\n  </section>')
    voci = [('Cortex', SITO), ('Tascabile di reparto', SITO + 'tascabile/')]
    return pagina('tascabile/', 'Tascabile di reparto: calcolatori clinici, valori normali, sigle e criteri · Cortex',
                  'Calcolatori clinici spiegati (clearance, eGFR, CHA2DS2-VASc, Wells, Glasgow, emogas e altri), valori normali degli esami, sigle di reparto e criteri diagnostici, con formule e fonti. Gratis e senza registrazione.',
                  voci, main, corrente=True)


# ---------- la mappa del sito ----------

def sitemap():
    p = RADICE / 'sitemap.xml'
    t = leggi(p)
    indirizzi = ['tascabile/', 'tascabile/valori-normali.html', 'tascabile/sigle.html', 'tascabile/criteri.html'] + [f'tascabile/{c["id"]}.html' for c in CALCOLATORI]
    blocco = '  <!-- tascabile -->\n' + ''.join(f'  <url><loc>{SITO}{u}</loc></url>\n' for u in indirizzi) + '  <!-- /tascabile -->\n'
    if '<!-- tascabile -->' in t:
        t = re.sub(r'  <!-- tascabile -->\n.*?  <!-- /tascabile -->\n', lambda _: blocco, t, count=1, flags=re.S)
    elif '  <!-- argomenti -->\n' in t:
        t = t.replace('  <!-- argomenti -->\n', blocco + '  <!-- argomenti -->\n', 1)
    else:
        raise SystemExit('sitemap.xml: non trovo dove mettere il tascabile')
    scrivi(p, t)


if __name__ == '__main__':
    pagine = {'index.html': indice(), 'valori-normali.html': valori_normali(), 'sigle.html': sigle(), 'criteri.html': criteri()}
    pagine.update({f'{c["id"]}.html': calcolatore(c) for c in CALCOLATORI})
    for nome in sorted(p.name for p in CARTELLA.glob('*.html')) if CARTELLA.exists() else []:
        if nome not in pagine:
            print('  attenzione: tascabile/' + nome + ' non e\' piu\' generata (non la tolgo io)')
    for nome, testo in pagine.items():
        scrivi(CARTELLA / nome, testo)
    sitemap()
    print('Tascabile:', len(pagine), 'pagine;', 'scritti', len(scritti), 'file')
    for s in scritti[:8]:
        print('  ' + s)
    if len(scritti) > 8:
        print(f'  ... e altri {len(scritti) - 8}')
    print('Ora lancia: python -B strumenti/aggiorna.py')
