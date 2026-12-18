"""Cortex: da lanciare dopo aver cambiato un corso o un file di assets/.

    python strumenti/aggiorna.py            aggiorna tutto
    python strumenti/aggiorna.py --controlla   dice solo che cosa cambierebbe, senza scrivere

Fa tre cose:

1) Gli indici dell'Agenda (assets/agenda/<corso>.json). L'Agenda deve sapere quali domande ci sono in ogni paragrafo senza
   scaricare le pagine dei corsi, che pesano fino a 2 MB. Qui si leggono le chiamate P(...), C(...), S(...), M(...) di
   corsi/<corso>/index.html e si calcolano gli stessi id che il corso usa per salvare i progressi (tipo + hash di capitolo e domanda).
   Se a un corso si aggiungono domande e non si rilancia questo script, l'Agenda non le mette nel piano.

2) I codici ?v= nelle pagine. Sono i primi 8 caratteri dell'md5 del file: quando un file cambia, il browser lo riscarica.
   Le pagine di argomenti/ restano come sono: sono piu' di mille e i loro file li riscaricano comunque entro pochi minuti.

3) Nella home, l'elenco dei corsi per anno con i link alle pagine materie/, rifatto dal catalogo (catalogo.js).
   Chi ha JavaScript non lo vede, perche' al suo posto c'e' il percorso con gli anni; serve a chi non ha JavaScript
   e ai motori di ricerca, che dalla home cosi' trovano tutte le pagine dei corsi.
"""
import hashlib
import html
import json
import re
import sys
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent
CONTROLLA = '--controlla' in sys.argv
cambiati = []
in_prova = {}      # con --controlla: che cosa si scriverebbe, cosi' i codici ?v= che dipendono da quei file tornano giusti


def leggi(p):
    """Il testo con i fine riga LF: su Windows git puo' aver messo CRLF nella cartella, ma in rete vanno gli LF."""
    if p.resolve() in in_prova:                        # con --controlla: quello che si sarebbe gia' scritto
        return in_prova[p.resolve()].decode('utf-8')
    return p.read_bytes().replace(b'\r\n', b'\n').decode('utf-8')


def scrivi(p, testo):
    """Scrive solo se il contenuto e' diverso, sempre con i fine riga LF."""
    nuovo = testo.encode('utf-8')
    if p.exists() and leggi(p) == testo:
        return
    if p.relative_to(RADICE).as_posix() not in cambiati:
        cambiati.append(p.relative_to(RADICE).as_posix())
    if CONTROLLA:
        in_prova[p.resolve()] = nuovo
    else:
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(nuovo)


def versione(p):
    return hashlib.md5(in_prova.get(p.resolve()) or p.read_bytes().replace(b'\r\n', b'\n')).hexdigest()[:8]


# ---------- 1) gli indici dei corsi ----------

class Lettore:
    """Legge i dati di un corso: una fila di chiamate con testi, numeri, elenchi e oggetti scritti in JavaScript."""

    FUGHE = {'n': '\n', 't': '\t', 'r': '\r', 'b': '\b', 'f': '\f', 'v': '\v', '0': '\0'}
    PAROLE = {'true': True, 'false': False, 'null': None, 'undefined': None}

    def __init__(self, testo, nome):
        self.t, self.i, self.nome = testo, 0, nome

    def errore(self, che):
        riga = self.t.count('\n', 0, self.i) + 1
        raise SystemExit(f'{self.nome}: {che} (riga {riga} dei dati): {self.t[self.i:self.i + 60]!r}')

    def salta(self):
        t, n = self.t, len(self.t)
        while self.i < n:
            c = t[self.i]
            if c in ' \t\r\n;﻿':
                self.i += 1
            elif t.startswith('//', self.i):
                f = t.find('\n', self.i)
                self.i = n if f < 0 else f
            elif t.startswith('/*', self.i):
                f = t.find('*/', self.i)
                self.i = n if f < 0 else f + 2
            else:
                return

    def segno(self, c):
        self.salta()
        if self.t.startswith(c, self.i):
            self.i += len(c)
            return True
        return False

    def testo_js(self):
        t, v, out = self.t, self.t[self.i], []
        self.i += 1
        while True:
            c = t[self.i]
            if c == v:
                self.i += 1
                return ''.join(out)
            if v == '`' and t.startswith('${', self.i):
                self.errore('testo con ${...}: non si puo\' leggere da qui')
            if c != '\\':
                out.append(c)
                self.i += 1
                continue
            e = t[self.i + 1]
            self.i += 2
            if e == 'u' and t[self.i] == '{':
                f = t.index('}', self.i)
                out.append(chr(int(t[self.i + 1:f], 16)))
                self.i = f + 1
            elif e in 'ux':
                q = 4 if e == 'u' else 2
                out.append(chr(int(t[self.i:self.i + q], 16)))
                self.i += q
            elif e != '\n':
                out.append(self.FUGHE.get(e, e))

    def valore(self):
        self.salta()
        c = self.t[self.i]
        if c in '"\'`':
            v = self.testo_js()
            while self.segno('+'):
                v += str(self.valore())
            return v
        if c == '[':
            self.i += 1
            out = []
            while not self.segno(']'):
                out.append(self.valore())
                if not self.segno(',') and not self.t.startswith(']', self.i):
                    self.errore('elenco non chiuso')
            return out
        if c == '{':
            self.i += 1
            out = {}
            while not self.segno('}'):
                self.salta()
                if self.t[self.i] in '"\'`':
                    k = self.testo_js()
                else:
                    m = re.compile(r'[\w$]+').match(self.t, self.i) or self.errore('nome di campo atteso')
                    k = m.group()
                    self.i = m.end()
                if not self.segno(':'):
                    self.errore('attesi i due punti')
                out[k] = self.valore()
                if not self.segno(',') and not self.t.startswith('}', self.i):
                    self.errore('oggetto non chiuso')
            return out
        m = re.compile(r'-?\d*\.?\d+(?:e[+-]?\d+)?', re.I).match(self.t, self.i)
        if m:
            self.i = m.end()
            n = float(m.group())
            return int(n) if n == int(n) else n
        if c == '!':
            self.i += 1
            return not self.valore()
        m = re.compile(r'[A-Za-z]+').match(self.t, self.i)
        if m and m.group() in self.PAROLE:
            self.i = m.end()
            return self.PAROLE[m.group()]
        self.errore('valore che non so leggere')

    def chiamate(self):
        while True:
            self.salta()
            if self.i >= len(self.t):
                return
            m = re.compile(r'([A-Z]+)\(').match(self.t, self.i)
            if not m:
                self.errore('attesa una chiamata come M(...)')
            self.i = m.end()
            argomenti = []
            while not self.segno(')'):
                argomenti.append(self.valore())
                if not self.segno(',') and not self.t.startswith(')', self.i):
                    self.errore('chiamata non chiusa')
            yield m.group(1), argomenti


def hash_js(s):
    """La funzione hash() delle pagine dei corsi (djb2 a 32 bit, in base 36)."""
    x = 5381
    u = s.encode('utf-16-le', 'surrogatepass')
    for i in range(0, len(u), 2):
        x = (x * 33 + (u[i] | u[i + 1] << 8)) & 0xFFFFFFFF
    if not x:
        return '0'
    out = ''
    while x:
        x, r = divmod(x, 36)
        out = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + out
    return out


def domande(nome, a):
    """Le domande che nascono da una chiamata: (tipo, testo). Come le funzioni in testa ai dati di ogni corso."""
    if nome == 'M':
        return [('m', a[0])]
    if nome == 'V':
        return [('v', a[0])]
    if nome == 'F':
        return [('f', a[0])]
    if nome == 'O':
        return [('o', a[0])]
    if nome in ('MI', 'VI', 'FI'):
        return [(nome[0].lower(), a[1])]
    if nome == 'L':                                     # figura con la legenda: una domanda per ogni numero
        o = a[0]
        numeri = [x[0] for x in o['legend']] if o.get('legend') else range(1, len(o['names']) + 1)
        return [('m', f'Figura «{o["t"]}»: quale struttura è indicata dal numero {n}?') for n in numeri]
    if nome == 'G':                                     # figura con le sue domande
        return [('m', q[0]) for q in a[0].get('q') or []]
    return None


def indice(pagina):
    """Da una pagina di corso a {"p": [[numero, titolo, quanti capitoli]], "c": [[id, titolo, paragrafi]], "k": [[id, titolo, "capitoli", passaggi]]},
    dove ogni paragrafo e' [titolo, "id id id", "id delle domande sulle figure"] e "k" sono i casi clinici. Gli id sono quelli con cui il corso salva i progressi."""
    nome = pagina.parent.name
    blocchi = [b for b in re.findall(r'<script>(.*?)</script>', leggi(pagina), re.S) if re.search(r'(?m)^\s*P\(\d', b)]
    if len(blocchi) != 1:
        raise SystemExit(f'{nome}: trovati {len(blocchi)} blocchi di dati, me ne aspettavo uno')
    parti, capitoli, casi, visti, quante = [], [], [], set(), 0
    for f, a in Lettore(blocchi[0], nome).chiamate():
        if f == 'P':
            parti.append([a[0], a[1], 0])
        elif f == 'C':
            capitoli.append([a[0], a[1], []])
            parti[-1][2] += 1
        elif f == 'S':
            capitoli[-1][2].append([a[0], [], []])
        elif f == 'CASE':
            o = a[0]
            casi.append([o['id'], o['t'], ' '.join(o.get('ch') or []), len(o.get('steps') or [])])
        elif f != 'X':
            nuove = domande(f, a)
            if nuove is None:
                raise SystemExit(f'{nome}: chiamata {f}(...) che non conosco')
            for k, q in nuove:
                i = k + '-' + hash_js(capitoli[-1][0] + '|' + q)
                while i in visti:
                    i += 'z'
                visti.add(i)
                capitoli[-1][2][-1][2 if f in 'LG' else 1].append(i)
                quante += f not in 'LG'
    for c in capitoli:                                  # i paragrafi senza domande qui non servono
        c[2] = [[t, ' '.join(ids)] + ([' '.join(figure)] if figure else []) for t, ids, figure in c[2] if ids or figure]
    # come il corso chiama i suoi casi: «Casi clinici», o «Problemi guidati» nelle materie di base
    m = re.search(r'data-view="casi"[^>]*>([^<]+)<', leggi(pagina))
    nomi = {'Casi clinici': ['Caso clinico', 'Casi clinici'], 'Problemi guidati': ['Problema guidato', 'Problemi guidati']}
    if m and m.group(1).strip() not in nomi:
        raise SystemExit(f'{nome}: la scheda dei casi si chiama «{m.group(1).strip()}», nome che non conosco')
    return {'p': parti, 'c': capitoli, 'k': casi, 'kn': nomi[m.group(1).strip()] if m else nomi['Casi clinici']}, quante


def indici():
    corsi, catalogo = {}, leggi(RADICE / 'catalogo.js')
    catalogo = {c['slug']: c for c in json.loads(catalogo[catalogo.index('{'):catalogo.rindex('}') + 1])['corsi'] if c.get('href')}
    for pagina in sorted((RADICE / 'corsi').glob('*/index.html')):
        slug = pagina.parent.name
        dati, quante = indice(pagina)
        scheda = catalogo.get(slug)
        if not scheda:
            print(f'  attenzione: {slug} non e\' in catalogo.js, l\'Agenda non lo propone')
            continue
        if scheda['numeri']['esercizi'] != quante:
            print(f'  attenzione: {slug} ha {quante} esercizi, catalogo.js ne dichiara {scheda["numeri"]["esercizi"]}')
        testo = json.dumps(dati, ensure_ascii=False, separators=(',', ':'))
        scrivi(RADICE / 'assets' / 'agenda' / f'{slug}.json', testo)
        corsi[slug] = {'v': hashlib.md5(testo.encode('utf-8')).hexdigest()[:8], 'k': scheda['progressi']['chiave'], 't': scheda['titolo'], 's': scheda['sigla'], 'c': scheda['colore']}
    # l'elenco dei corsi dentro il motore dell'Agenda: cosi' le pagine dei corsi non devono caricare catalogo.js
    motore = RADICE / 'assets' / 'agenda-motore.js'
    elenco = '{\n' + ',\n'.join(f'    {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in corsi.items()) + '\n  }'
    t, n = re.subn(r'/\*corsi\*/.*?/\*fine corsi\*/', lambda _: '/*corsi*/' + elenco + '/*fine corsi*/', leggi(motore), flags=re.S)
    if n != 1:
        raise SystemExit('agenda-motore.js: non trovo il punto /*corsi*/ ... /*fine corsi*/')
    scrivi(motore, t)


# ---------- 2) i codici ?v= ----------

def codici():
    # i file che profilo.js carica da solo: il loro codice sta scritto li' dentro
    profilo = RADICE / 'assets' / 'profilo.js'
    t = leggi(profilo)
    for costante, file in (('GUIDA_V', 'guida.js'), ('AGENDA_CORSO_V', 'agenda-corso.js'), ('AGENDA_MOTORE_V', 'agenda-motore.js')):
        p = RADICE / 'assets' / file
        if p.exists():
            t = re.sub(costante + r" = '[0-9a-f]{8}'", f"{costante} = '{versione(p)}'", t)
    scrivi(profilo, t)
    pagine = (list(RADICE.glob('*.html')) + list((RADICE / 'materie').glob('*.html')) + list((RADICE / 'corsi').glob('*/index.html'))
              + list((RADICE / 'tascabile').glob('*.html')))
    memoria = {}

    def nuovo(m, pagina):
        base = RADICE if m.group(1).startswith('/') else pagina.parent                       # la pagina 404 usa indirizzi dalla radice
        p = (base / m.group(1).lstrip('/')).resolve()
        if p not in memoria:
            memoria[p] = versione(p) if p.is_file() else None
        return m.group(0) if memoria[p] is None else f'{m.group(1)}?v={memoria[p]}'

    for pagina in pagine:
        scrivi(pagina, re.sub(r'(?<=["\'])((?:/|(?:\.\./)*)(?:assets/)?[\w\-]+\.(?:js|css))\?v=[0-9a-f]{8}', lambda m: nuovo(m, pagina), leggi(pagina)))


# ---------- 3) l'elenco dei corsi nella home ----------

ANNI = ['Semestre Filtro'] + [r + ' anno' for r in ('I', 'II', 'III', 'IV', 'V', 'VI')]


def corsi_home():
    """Riscrive nella home quello che sta fra <!-- corsi --> e <!-- /corsi -->. Lo nasconde stile.css (.js .corsi-elenco)."""
    home = RADICE / 'index.html'
    t = leggi(home)
    if t.count('<!-- corsi -->') != 1 or t.count('<!-- /corsi -->') != 1:
        print('Attenzione: nella home non ci sono i segni <!-- corsi --> e <!-- /corsi -->: elenco dei corsi non aggiornato')
        return
    c = leggi(RADICE / 'catalogo.js')
    corsi = json.loads(c[c.index('{'):c.rindex('}') + 1])['corsi']
    anni = {}
    for k in sorted(corsi, key=lambda k: (k['anno'], k['semestre'], k['titolo'].lower())):
        pagina = f"materie/{k['slug']}.html"
        href = pagina if (RADICE / pagina).exists() else k['href']
        anni.setdefault(k['anno'], []).append(f'<li><a href="{html.escape(href)}">{html.escape(k["titolo"], quote=False)}</a></li>')
    gruppi = ''.join(f'\n        <div><h3>{ANNI[a]}</h3><ul>{"".join(v)}</ul></div>' for a, v in sorted(anni.items()))
    elenco = f'<!-- corsi -->\n      <nav class="corsi-elenco" aria-label="Tutti i corsi">{gruppi}\n      </nav>\n      <!-- /corsi -->'
    scrivi(home, re.sub(r'<!-- corsi -->.*?<!-- /corsi -->', lambda m: elenco, t, count=1, flags=re.S))


if __name__ == '__main__':
    indici()
    corsi_home()
    codici()
    print(('Cambierebbero' if CONTROLLA else 'Aggiornati'), len(cambiati), 'file')
    for c in cambiati[:12]:
        print('  ' + c)
    if len(cambiati) > 12:
        print(f'  ... e altri {len(cambiati) - 12}')
