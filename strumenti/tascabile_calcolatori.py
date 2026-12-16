"""Il tascabile di reparto: i calcolatori (campi, risultati, tabelle «Come si legge», testi e fonti).

Le pagine le scrive strumenti/tascabile.py; il calcolo sta in assets/tascabile.js, sotto lo stesso id
(i calcolatori a punti senza una formula loro usano la somma dei punti spuntati).
Ogni soglia e ogni formula qui va tenuta uguale a quella del motore e alla fonte citata.
"""


def N(nome, etichetta, u=None, unita=None, da=None, a=None, es=None, aiuto=None, facoltativo=False, frazione=False, valore=None, msg=None, largo=False):
    """Campo numerico. unita: [(testo, fattore)]: il fattore porta il valore nell'unita' in cui calcola il motore;
    da/a: limiti plausibili, in quell'unita'."""
    return dict(tipo='num', nome=nome, etichetta=etichetta, u=u, unita=unita, da=da, a=a, es=es, aiuto=aiuto,
                facoltativo=facoltativo, frazione=frazione, valore=valore, msg=msg, largo=largo)


def S(nome, etichetta, opzioni, righe=False, msg=None, sigla=None, aiuto=None):
    """Scelta obbligatoria. opzioni: [(valore, testo, punti o None, dettaglio o None)]; il dettaglio si vede solo nelle righe."""
    return dict(tipo='scelta', nome=nome, etichetta=etichetta, opzioni=opzioni, righe=righe, msg=msg, sigla=sigla, aiuto=aiuto)


def V(nome, testo, punti, dettaglio=None):
    return dict(tipo='voce', nome=nome, testo=testo, punti=punti, dettaglio=dettaglio)


def G(titolo, *voci):
    return dict(tipo='gruppo', titolo=titolo, voci=voci)


def R(chiave, nome, unita='', cifre=0, facoltativo=False, secondo=False):
    return dict(chiave=chiave, nome=nome, unita=unita, cifre=cifre, facoltativo=facoltativo, secondo=secondo)


def F(per, righe, titolo=None, colonna='Valore', nota=None, nota_esito=None):
    """Tabella «Come si legge». righe: (soglie, prima colonna, tono, giudizio breve, testo).
    soglie: da (>=), oltre (>), sotto (<), fino (<=), se ('campo:valore')."""
    return dict(per=per, righe=righe, titolo=titolo, colonna=colonna, nota=nota, nota_esito=nota_esito)


SESSO = S('sesso', 'Sesso', [('m', 'Maschile', None, None), ('f', 'Femminile', None, None)])
CREATININA = N('cr', 'Creatinina', unita=[('mg/dL', 1), ('µmol/L', 1 / 88.4)], da=0.1, a=30, es='es. 1,1')
ALBUMINA = lambda facoltativo=False: N('alb', 'Albumina', unita=[('g/dL', 1), ('g/L', 0.1)], da=0.5, a=7, es='es. 3,2', facoltativo=facoltativo)
PRESSIONE = [('mmHg', 1), ('kPa', 7.50062)]

AREE = [
    ('rene', 'Rene, liquidi ed elettroliti'),
    ('cuore', 'Cuore'),
    ('polmone', 'Polmone, emogas e trombosi'),
    ('infezioni', 'Infezioni e sepsi'),
    ('fegato', 'Fegato'),
    ('neuro', 'Neurologia'),
    ('corpo', 'Misure del corpo'),
    ('nascita', 'Nascita'),
]

CALCOLATORI = [

# ======================================================================= RENE
dict(
    id='clearance-creatinina', area='rene', nome='Clearance della creatinina',
    h1='Clearance della creatinina',
    titolo='Clearance della creatinina (Cockcroft-Gault): calcolatore online',
    descrizione='Calcola la clearance della creatinina con la formula di Cockcroft-Gault da età, peso, creatinina e sesso, anche con il peso ideale e corretto. Formula, limiti e fonti.',
    lead='Stima quanta creatinina il rene depura in un minuto, con la formula di Cockcroft-Gault. Molte schede tecniche la usano ancora per adattare le dosi dei farmaci.',
    scheda='Cockcroft-Gault, con peso ideale e corretto: per adattare le dosi dei farmaci',
    parole='cockcroft gault crcl clearance creatinina funzione renale dosi farmaci',
    campi=[N('eta', 'Età', u='anni', da=18, a=120, es='es. 72'), N('peso', 'Peso', u='kg', da=20, a=400, es='es. 70'),
           CREATININA, N('altezza', 'Altezza', u='cm', da=100, a=250, es='es. 170', facoltativo=True, aiuto='Serve per il peso ideale e corretto.'),
           SESSO],
    risultati=[R('cg', 'Clearance', 'mL/min'), R('ideale', 'Con il peso ideale', 'mL/min', facoltativo=True, secondo=True),
               R('corretto', 'Con il peso corretto', 'mL/min', facoltativo=True, secondo=True)],
    fasce=[F('cg', colonna='mL/min', righe=[
        (dict(da=90), '≥ 90', 'ok', 'Funzione renale normale', '<b>Normale.</b> Nell’adulto giovane è intorno a 100–120 mL/min.'),
        (dict(da=60, sotto=90), '60–89', 'ok', 'Lievemente ridotta', '<b>Lievemente ridotta.</b> Comune con l’età.'),
        (dict(da=30, sotto=60), '30–59', 'medio', 'Moderatamente ridotta', '<b>Moderatamente ridotta.</b> Molti farmaci vanno ridotti o evitati: controlla la scheda tecnica.'),
        (dict(da=15, sotto=30), '15–29', 'alto', 'Gravemente ridotta', '<b>Gravemente ridotta.</b>'),
        (dict(sotto=15), '< 15', 'alto', 'Molto ridotta (insufficienza renale)', '<b>Insufficienza renale.</b>'),
    ], nota='Sono le stesse fasce del filtrato glomerulare. Per la dose di un farmaco contano le soglie scritte nella sua scheda tecnica.')],
    sezioni=[
        ('Come si calcola', '''<p class="tb-formula">Clearance (mL/min) = (140 − età) × peso in kg / (72 × creatinina in mg/dL)<br>× 0,85 se il sesso è femminile</p>
<p>Con la creatinina in µmol/L la costante diventa 1,23: (140 − età) × peso × 1,23 / creatinina, sempre × 0,85 nelle femmine.</p>
<p>Il risultato è in mL/min e non è normalizzato per la superficie corporea, al contrario dell’<a href="egfr-ckd-epi.html">eGFR</a>, che è in mL/min/1,73 m².</p>
<p>Se inserisci l’altezza, la pagina calcola anche il peso ideale con la formula di Devine (50 kg nei maschi e 45,5 kg nelle femmine, più 2,3 kg per ogni pollice, cioè 2,54 cm, oltre i 152,4 cm) e il peso corretto:</p>
<p class="tb-formula">Peso corretto = peso ideale + 0,4 × (peso reale − peso ideale)</p>'''),
        ('Da sapere', '''<ul>
<li>La formula viene da uno studio del 1976 su 249 uomini: la correzione per le donne (× 0,85) fu stimata, non misurata.</li>
<li>Vale con la creatinina stabile: nel danno renale acuto, quando la creatinina sta salendo, sovrastima la funzione.</li>
<li>Con l’obesità il peso reale fa sovrastimare la clearance: molti usano il peso corretto. Se il peso reale è sotto l’ideale si usa il peso reale.</li>
<li>Poca massa muscolare (anziani fragili, amputazioni, malnutrizione) abbassa la creatinina e fa sembrare la clearance migliore di quella vera.</li>
<li>Per classificare la malattia renale cronica si usa l’<a href="egfr-ckd-epi.html">eGFR con la CKD-EPI</a>, non la Cockcroft-Gault.</li>
</ul>'''),
    ],
    fonti=['Cockcroft DW, Gault MH. Prediction of creatinine clearance from serum creatinine. Nephron. 1976;16(1):31–41.',
           'Devine BJ. Gentamicin therapy. Drug Intell Clin Pharm. 1974;8:650–5.',
           'KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease. Kidney Int. 2024;105(4S):S117–S314.'],
    vicini=['egfr-ckd-epi', 'superficie-corporea', 'bmi'], corsi=['nefrologia', 'farmacologia'], capitoli=['nefrologia/semeiotica-renale', 'nefrologia/ira'],
),

dict(
    id='egfr-ckd-epi', area='rene', nome='eGFR (CKD-EPI 2021)',
    h1='Filtrato glomerulare stimato (CKD-EPI 2021)',
    titolo='eGFR con CKD-EPI 2021: calcolatore del filtrato glomerulare e stadi KDIGO',
    descrizione='Calcola il filtrato glomerulare stimato (eGFR) con l’equazione CKD-EPI 2021, che non usa la razza, e trova lo stadio KDIGO della malattia renale cronica.',
    lead='Stima il filtrato glomerulare dalla creatinina, dall’età e dal sesso. È la formula che si usa per stadiare la malattia renale cronica.',
    scheda='Filtrato glomerulare stimato e stadio KDIGO della malattia renale cronica',
    parole='egfr gfr ckd epi filtrato glomerulare stadio kdigo malattia renale cronica mrc irc',
    campi=[N('eta', 'Età', u='anni', da=18, a=120, es='es. 64'), CREATININA, SESSO],
    risultati=[R('egfr', 'eGFR', 'mL/min/1,73 m²')],
    fasce=[F('egfr', colonna='Stadio · eGFR', righe=[
        (dict(da=90), 'G1 · ≥ 90', 'ok', 'G1: normale o alto', '<b>Normale o alto.</b>'),
        (dict(da=60, sotto=90), 'G2 · 60–89', 'ok', 'G2: lievemente ridotto', '<b>Lievemente ridotto.</b>'),
        (dict(da=45, sotto=60), 'G3a · 45–59', 'medio', 'G3a: da lievemente a moderatamente ridotto', '<b>Da lievemente a moderatamente ridotto.</b>'),
        (dict(da=30, sotto=45), 'G3b · 30–44', 'medio', 'G3b: da moderatamente a gravemente ridotto', '<b>Da moderatamente a gravemente ridotto.</b>'),
        (dict(da=15, sotto=30), 'G4 · 15–29', 'alto', 'G4: gravemente ridotto', '<b>Gravemente ridotto.</b>'),
        (dict(sotto=15), 'G5 · < 15', 'alto', 'G5: insufficienza renale', '<b>Insufficienza renale.</b>'),
    ], nota='G1 e G2 sono malattia renale cronica solo se ci sono segni di danno renale (per esempio albuminuria) da più di 3 mesi. Lo stadio completo aggiunge l’albuminuria: A1 sotto 30 mg/g, A2 30–300, A3 oltre 300.')],
    sezioni=[
        ('Come si calcola', '''<p class="tb-formula">eGFR = 142 × min(Scr/κ, 1)<sup>α</sup> × max(Scr/κ, 1)<sup>−1,200</sup> × 0,9938<sup>età</sup> × 1,012 [se femmina]</p>
<p>Scr è la creatinina in mg/dL; κ vale 0,7 nelle femmine e 0,9 nei maschi; α vale −0,241 nelle femmine e −0,302 nei maschi. Il risultato è in mL/min per 1,73 m² di superficie corporea.</p>
<p>La versione del 2021 non usa più la razza: negli Stati Uniti è quella raccomandata dalla task force di NKF e ASN. In Europa si usa anche l’equazione EKFC.</p>'''),
        ('Da sapere', '''<ul>
<li>Vale solo con la creatinina stabile: nel danno renale acuto non è affidabile.</li>
<li>Masse muscolari molto alte o molto basse, una dieta molto ricca o povera di carne e alcuni farmaci (per esempio trimetoprim e cimetidina, che bloccano la secrezione tubulare della creatinina) cambiano la creatinina senza cambiare il filtrato.</li>
<li>Quando serve più precisione si aggiunge la cistatina C (equazione CKD-EPI creatinina-cistatina).</li>
<li>Non è validata sotto i 18 anni né in gravidanza.</li>
<li>Per adattare le dosi dei farmaci molte schede tecniche usano ancora la <a href="clearance-creatinina.html">clearance di Cockcroft-Gault</a>.</li>
</ul>'''),
    ],
    fonti=['Inker LA, Eneanya ND, Coresh J, et al. New creatinine- and cystatin C–based equations to estimate GFR without race. N Engl J Med. 2021;385(19):1737–49.',
           'Delgado C, Baweja M, Crews DC, et al. A unifying approach for GFR estimation: recommendations of the NKF-ASN Task Force on reassessing the inclusion of race in diagnosing kidney disease. J Am Soc Nephrol. 2021;32(12):2994–3015.',
           'KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease. Kidney Int. 2024;105(4S):S117–S314.'],
    vicini=['clearance-creatinina', 'sodio-corretto', 'gap-anionico'], corsi=['nefrologia'], capitoli=['nefrologia/mrc', 'nefrologia/semeiotica-renale'],
),

dict(
    id='sodio-corretto', area='rene', nome='Sodio corretto per la glicemia',
    h1='Sodio corretto per la glicemia',
    titolo='Sodio corretto per la glicemia: calcolatore con i fattori di Katz e Hillier',
    descrizione='Calcola il sodio corretto quando la glicemia è alta, con il fattore di Katz (1,6) e quello di Hillier (2,4): formula, quando si usa e come si legge.',
    lead='Con la glicemia alta l’acqua esce dalle cellule e diluisce il sodio. Il sodio corretto dice quanto sarebbe se la glicemia tornasse normale.',
    scheda='Il sodio «vero» quando la glicemia è alta: chetoacidosi e stato iperosmolare',
    parole='sodio corretto natriemia iponatriemia iposodiemia glicemia iperglicemia katz hillier chetoacidosi iperosmolare',
    campi=[N('na', 'Sodio', u='mEq/L', da=90, a=200, es='es. 128'),
           N('glic', 'Glicemia', unita=[('mg/dL', 1), ('mmol/L', 18.016)], da=20, a=3000, es='es. 540')],
    risultati=[R('katz', 'Sodio corretto (Katz)', 'mEq/L'), R('hillier', 'Con il fattore 2,4 (Hillier)', 'mEq/L', secondo=True)],
    fasce=[F('katz', colonna='Na corretto', righe=[
        (dict(sotto=135), '< 135', 'medio', 'Iponatriemia anche dopo la correzione', '<b>Iponatriemia vera.</b> Il sodio resta basso anche togliendo l’effetto della glicemia.'),
        (dict(da=135, fino=145), '135–145', 'ok', 'Nella norma dopo la correzione', '<b>Nella norma.</b> Se il sodio misurato è basso, si spiega con l’iperglicemia (iponatriemia da traslocazione), non con un eccesso di acqua.'),
        (dict(oltre=145), '> 145', 'alto', 'Ipernatriemia mascherata dalla glicemia', '<b>Ipernatriemia.</b> Il sodio misurato la nasconde: c’è un deficit di acqua libera, frequente nello stato iperglicemico iperosmolare.'),
    ])],
    sezioni=[
        ('Come si calcola', '''<p class="tb-formula">Na corretto = Na misurato + 1,6 × (glicemia − 100) / 100</p>
<p>Con la glicemia in mg/dL: per ogni 100 mg/dL oltre 100 il sodio scende di circa 1,6 mEq/L (Katz, 1973). Hillier (1999) ha misurato un calo più grande, circa 2,4 mEq/L ogni 100 mg/dL, soprattutto sopra i 400 mg/dL: per questo la pagina mostra tutti e due i valori.</p>'''),
        ('Da sapere', '''<ul>
<li>Si usa nella chetoacidosi diabetica e nello stato iperglicemico iperosmolare, per scegliere i liquidi e seguire la terapia.</li>
<li>Con la glicemia fino a 100 mg/dL non c’è niente da correggere.</li>
<li>La pseudoiponatriemia è un’altra cosa: con trigliceridi o proteine molto alti alcuni metodi di laboratorio misurano un sodio falsamente basso, con l’osmolalità normale.</li>
</ul>'''),
    ],
    fonti=['Katz MA. Hyperglycemia-induced hyponatremia: calculation of expected serum sodium depression. N Engl J Med. 1973;289(16):843–4.',
           'Hillier TA, Abbott RD, Barrett EJ. Hyponatremia: evaluating the correction factor for hyperglycemia. Am J Med. 1999;106(4):399–403.'],
    vicini=['osmolarita', 'gap-anionico', 'emogas'], corsi=['nefrologia', 'endocrinologia'], capitoli=['nefrologia/sodio', 'patologia-generale/idrosalino'],
),

dict(
    id='calcio-corretto', area='rene', nome='Calcio corretto per l’albumina',
    h1='Calcio corretto per l’albumina',
    titolo='Calcio corretto per l’albumina: calcolatore con la formula di Payne',
    descrizione='Calcola il calcio corretto per l’albumina con la formula di Payne, in mg/dL e mmol/L: come si legge e quando è meglio misurare il calcio ionizzato.',
    lead='Quasi metà del calcio nel sangue è legata alle proteine, soprattutto all’albumina. Con l’albumina bassa il calcio totale scende anche se quello libero è normale.',
    scheda='Il calcio totale aggiustato per l’albumina bassa (formula di Payne)',
    parole='calcio corretto calcemia albumina ipocalcemia ipercalcemia payne ionizzato',
    campi=[N('ca', 'Calcio totale', unita=[('mg/dL', 1), ('mmol/L', 4.008)], da=3, a=20, es='es. 7,9', msg='calcio'), ALBUMINA()],
    risultati=[R('ca', 'Calcio corretto', 'mg/dL', 1), R('mmol', 'In mmol/L', 'mmol/L', 2, secondo=True)],
    fasce=[F('ca', colonna='mg/dL', righe=[
        (dict(sotto=8.5), '< 8,5', 'medio', 'Ipocalcemia', '<b>Ipocalcemia</b> anche dopo la correzione.'),
        (dict(da=8.5, fino=10.5), '8,5–10,5', 'ok', 'Nella norma dopo la correzione', '<b>Nella norma.</b> Il calcio basso misurato si spiega con l’albumina bassa.'),
        (dict(oltre=10.5), '> 10,5', 'alto', 'Ipercalcemia', '<b>Ipercalcemia.</b> Con l’albumina bassa il calcio totale la può nascondere.'),
    ], nota='I limiti esatti cambiano un po’ da un laboratorio all’altro.')],
    sezioni=[
        ('Come si calcola', '''<p class="tb-formula">Ca corretto (mg/dL) = Ca totale + 0,8 × (4 − albumina in g/dL)</p>
<p>Per ogni g/dL di albumina sotto 4 si aggiungono 0,8 mg/dL. In mmol/L la stessa formula è: Ca corretto = Ca totale + 0,02 × (40 − albumina in g/L).</p>'''),
        ('Da sapere', '''<ul>
<li>La correzione è approssimata: in terapia intensiva, nell’insufficienza renale e con i disturbi acido-base sbaglia spesso. Quando conta davvero si misura il calcio ionizzato (normale circa 1,1–1,3 mmol/L).</li>
<li>L’acidosi aumenta la quota libera del calcio, l’alcalosi la riduce: per questo l’iperventilazione può dare formicolii e tetania anche con il calcio totale normale.</li>
<li>Con l’albumina normale la correzione cambia pochissimo.</li>
</ul>'''),
    ],
    fonti=['Payne RB, Little AJ, Williams RB, Milner JR. Interpretation of serum calcium in patients with abnormal serum proteins. Br Med J. 1973;4(5893):643–6.'],
    vicini=['gap-anionico', 'osmolarita', 'sodio-corretto'], corsi=['nefrologia', 'endocrinologia'], capitoli=['nefrologia/calcio', 'endocrinologia/paratiroidi'],
),

dict(
    id='osmolarita', area='rene', nome='Osmolarità plasmatica',
    h1='Osmolarità plasmatica calcolata',
    titolo='Osmolarità plasmatica calcolata e gap osmolare: calcolatore',
    descrizione='Calcola l’osmolarità plasmatica da sodio, glicemia e urea (o BUN), la tonicità efficace e il gap osmolare se hai l’osmolalità misurata.',
    lead='Somma le particelle che contano di più nel plasma: il sodio con i suoi anioni, il glucosio e l’urea. Confrontata con quella misurata scopre le sostanze che gli esami di routine non vedono.',
    scheda='Osmolarità calcolata, tonicità e gap osmolare (alcoli tossici)',
    parole='osmolarita osmolalita plasmatica tonicita gap osmolare urea azotemia bun metanolo glicole etilenico',
    campi=[N('na', 'Sodio', u='mEq/L', da=90, a=200, es='es. 140'),
           N('glic', 'Glicemia', unita=[('mg/dL', 1 / 18.016), ('mmol/L', 1)], da=0.5, a=170, es='es. 95'),
           N('urea', 'Urea (azotemia)', unita=[('urea mg/dL', 1 / 6.006), ('BUN mg/dL', 1 / 2.8014), ('mmol/L', 1)], da=0.5, a=150, es='es. 35', msg='urea'),
           N('misurata', 'Osmolalità misurata', u='mOsm/kg', da=150, a=500, es='es. 290', facoltativo=True, aiuto='Serve per il gap osmolare.')],
    risultati=[R('osm', 'Osmolarità calcolata', 'mOsm/L'), R('ton', 'Tonicità efficace', 'mOsm/L', secondo=True),
               R('gap', 'Gap osmolare', 'mOsm', facoltativo=True, secondo=True)],
    fasce=[F('osm', colonna='mOsm/L', righe=[
        (dict(sotto=275), '< 275', 'medio', 'Bassa', '<b>Bassa.</b> Di solito per iponatriemia.'),
        (dict(da=275, fino=295), '275–295', 'ok', 'Nella norma', '<b>Nella norma.</b>'),
        (dict(oltre=295), '> 295', 'medio', 'Alta', '<b>Alta.</b> Per ipernatriemia, iperglicemia o urea alta.'),
    ]), F('gap', titolo='Il gap osmolare', colonna='Gap', nota_esito='Gap osmolare', righe=[
        (dict(fino=10), '≤ 10', 'ok', 'nella norma', '<b>Nella norma.</b>'),
        (dict(oltre=10), '> 10', 'alto', 'aumentato, pensa agli alcoli tossici', '<b>Aumentato.</b> Nel plasma c’è qualcosa che non si misura di routine: etanolo, metanolo, glicole etilenico, isopropanolo, mannitolo.'),
    ])],
    sezioni=[
        ('Come si calcola', '''<p class="tb-formula">Osmolarità = 2 × Na + glicemia / 18 + urea / 6</p>
<p>Con la glicemia e l’urea in mg/dL. Se il laboratorio dà l’azoto ureico (BUN), l’ultimo termine diventa BUN / 2,8; con tutti i valori in mmol/L la formula è 2 × Na + glucosio + urea.</p>
<p class="tb-formula">Tonicità efficace = 2 × Na + glicemia / 18</p>
<p>La tonicità non conta l’urea, che attraversa le membrane delle cellule e non sposta acqua.</p>
<p class="tb-formula">Gap osmolare = osmolalità misurata − osmolarità calcolata</p>'''),
        ('Da sapere', '''<ul>
<li>Nei referti italiani l’«azotemia» di solito è l’urea (normale circa 15–45 mg/dL); il BUN è poco meno della metà (circa 7–20 mg/dL). Scegli l’unità giusta prima di inserirla.</li>
<li>Gap osmolare alto con acidosi metabolica a gap anionico aumentato: pensa a metanolo o glicole etilenico, è un’urgenza.</li>
<li>Un gap osmolare normale non esclude un’intossicazione: quando l’alcol è già stato trasformato nei suoi acidi, il gap osmolare scende e sale il <a href="gap-anionico.html">gap anionico</a>.</li>
</ul>'''),
    ],
    fonti=['Kraut JA, Kurtz I. Toxic alcohol ingestions: clinical features, diagnosis, and management. Clin J Am Soc Nephrol. 2008;3(1):208–25.'],
    vicini=['sodio-corretto', 'gap-anionico', 'emogas'], corsi=['nefrologia'], capitoli=['nefrologia/vec-osmolarita', 'farmacologia/tossicologia-diagnosi'],
),

dict(
    id='gap-anionico', area='rene', nome='Gap anionico',
    h1='Gap anionico',
    titolo='Gap anionico (anion gap) corretto per l’albumina e delta ratio: calcolatore',
    descrizione='Calcola il gap anionico da sodio, cloro e bicarbonati, la correzione per l’albumina e il delta ratio: come si legge nelle acidosi metaboliche.',
    lead='Nel plasma le cariche positive e negative si pareggiano. Il gap anionico misura gli anioni che non si dosano di routine, e sale quando si accumulano acidi come lattato e chetoni.',
    scheda='Anion gap, correzione per l’albumina e delta ratio nelle acidosi metaboliche',
    parole='gap anionico anion gap delta ratio acidosi metabolica albumina cloro bicarbonati lattati chetoacidosi',
    campi=[N('na', 'Sodio', u='mEq/L', da=90, a=200, es='es. 138'), N('cl', 'Cloro', u='mEq/L', da=50, a=160, es='es. 100'),
           N('hco3', 'Bicarbonati (HCO₃⁻)', u='mEq/L', da=1, a=60, es='es. 14', msg='bicarbonati'), ALBUMINA(True)],
    risultati=[R('ag', 'Gap anionico', 'mEq/L', '0-1'), R('agc', 'Corretto per l’albumina', 'mEq/L', '0-1', facoltativo=True, secondo=True),
               R('delta', 'Delta ratio', '', 1, facoltativo=True, secondo=True)],
    fasce=[F('agc ag', colonna='mEq/L', righe=[
        (dict(sotto=3), '< 3', 'medio', 'Molto basso: ricontrolla i valori', '<b>Molto basso.</b> Pensa a ipoalbuminemia grave, paraproteine (mieloma a IgG), litio o bromuri, oppure a un errore di misura.'),
        (dict(da=3, fino=12), '3–12', 'ok', 'Nella norma', '<b>Nella norma.</b> Se c’è un’acidosi metabolica, è a gap normale (ipercloremica).'),
        (dict(oltre=12), '> 12', 'alto', 'Aumentato: acidosi metabolica a gap aumentato', '<b>Aumentato.</b> Si accumulano acidi non misurati: lattati, chetoni, acidi dell’insufficienza renale, tossici.'),
    ], nota='Il limite superiore dipende dall’analizzatore: con gli strumenti più recenti spesso è intorno a 10–11 mEq/L. Guarda l’intervallo del tuo laboratorio. Se inserisci l’albumina, la tabella usa il gap corretto.'),
        F('delta', titolo='Il delta ratio', colonna='Delta ratio', nota_esito='Delta ratio', righe=[
        (dict(sotto=0.4), '< 0,4', 'medio', 'prevale un’acidosi a gap normale', '<b>Prevale un’acidosi a gap normale</b> (ipercloremica).'),
        (dict(da=0.4, sotto=1), '0,4–0,9', 'medio', 'acidosi mista, a gap aumentato e a gap normale', '<b>Due acidosi metaboliche insieme</b>, a gap aumentato e a gap normale.'),
        (dict(da=1, fino=2), '1–2', 'ok', 'acidosi a gap aumentato senza altri disturbi metabolici', '<b>Acidosi a gap aumentato «pura».</b>'),
        (dict(oltre=2), '> 2', 'medio', 'c’è anche un’alcalosi metabolica', '<b>C’è anche un’alcalosi metabolica</b> (oppure un’acidosi respiratoria cronica compensata).'),
    ], nota='Si calcola quando il gap è aumentato e i bicarbonati sono sotto 24 mEq/L.')],
    sezioni=[
        ('Come si calcola', '''<p class="tb-formula">Gap anionico = Na − (Cl + HCO₃⁻)</p>
<p class="tb-formula">Gap corretto = gap + 2,5 × (4 − albumina in g/dL)</p>
<p class="tb-formula">Delta ratio = (gap − 12) / (24 − HCO₃⁻)</p>
<p>L’albumina è il principale anione non misurato: ogni g/dL in meno abbassa il gap di circa 2,5 mEq/L e può nascondere un’acidosi a gap aumentato. Il delta ratio confronta quanto è salito il gap con quanto sono scesi i bicarbonati, e scopre un secondo disturbo metabolico.</p>'''),
        ('Da sapere', '''<ul>
<li>Gap aumentato: per ricordare le cause c’è l’acronimo inglese GOLD MARK, cioè glicoli (glicole etilenico e propilenico), ossoprolina (da paracetamolo), L-lattato, D-lattato, metanolo, aspirina, insufficienza renale, chetoacidosi.</li>
<li>Gap normale (acidosi ipercloremica): diarrea e fistole intestinali, acidosi tubulari renali, molta soluzione fisiologica, inibitori dell’anidrasi carbonica.</li>
<li>Nella chetoacidosi diabetica il delta ratio è spesso vicino a 1, perché i chetoni si perdono con le urine; nell’acidosi lattica è più spesso intorno a 1,6.</li>
<li>Per leggere tutto l’emogas, passo per passo, c’è la <a href="emogas.html">lettura guidata dell’emogas</a>.</li>
</ul>'''),
    ],
    fonti=['Kraut JA, Madias NE. Serum anion gap: its uses and limitations in clinical medicine. Clin J Am Soc Nephrol. 2007;2(1):162–74.',
           'Figge J, Jabor A, Kazda A, Fencl V. Anion gap and hypoalbuminemia. Crit Care Med. 1998;26(11):1807–10.',
           'Rastegar A. Use of the ΔAG/ΔHCO3− ratio in the diagnosis of mixed acid-base disorders. J Am Soc Nephrol. 2007;18(9):2429–31.',
           'Mehta AN, Emmett JB, Emmett M. GOLD MARK: an anion gap mnemonic for the 21st century. Lancet. 2008;372(9642):892.'],
    vicini=['emogas', 'osmolarita', 'sodio-corretto'], corsi=['nefrologia'], capitoli=['nefrologia/acido-base', 'farmacologia/tossicologia-diagnosi'],
),

# ======================================================================= CUORE
dict(
    id='cha2ds2-vasc', area='cuore', nome='CHA₂DS₂-VASc',
    h1='CHA₂DS₂-VASc e CHA₂DS₂-VA',
    titolo='CHA2DS2-VASc e CHA2DS2-VA: calcolatore del rischio di ictus nella fibrillazione atriale',
    descrizione='Calcola il CHA2DS2-VASc e il CHA2DS2-VA delle linee guida ESC 2024 per il rischio di ictus nella fibrillazione atriale: punteggio, quando serve l’anticoagulante e fonti.',
    lead='Stima il rischio di ictus e di embolia nella fibrillazione atriale, per decidere se serve l’anticoagulante. Dal 2024 le linee guida europee usano il CHA₂DS₂-VA, che non conta il sesso.',
    scheda='Rischio di ictus nella fibrillazione atriale, con il CHA₂DS₂-VA del 2024',
    parole='cha2ds2vasc chads chadsvasc cha2ds2va fibrillazione atriale fa ictus anticoagulante tao nao doac',
    campi=[S('eta', 'Età', [('0', 'Meno di 65 anni', 0, None), ('1', '65–74 anni', 1, None), ('2', '75 anni o più', 2, None)], msg='età'),
           S('sesso', 'Sesso', [('m', 'Maschile', 0, None), ('f', 'Femminile', 1, None)], aiuto='Il punto per il sesso femminile conta solo nel CHA₂DS₂-VASc.'),
           G('Che cosa c’è',
             V('scompenso', 'Scompenso cardiaco', 1, 'sintomi e segni di scompenso, con qualsiasi frazione di eiezione, oppure FE ≤ 40 % anche senza sintomi'),
             V('ipertensione', 'Ipertensione arteriosa', 1, 'pressione oltre 140/90 mmHg in più misure, oppure in terapia'),
             V('diabete', 'Diabete mellito', 1, 'in terapia, oppure glicemia a digiuno ≥ 126 mg/dL'),
             V('ictus', 'Ictus, TIA o tromboembolia arteriosa pregressi', 2),
             V('vascolare', 'Malattia vascolare', 1, 'coronaropatia (infarto, angina, rivascolarizzazione), arteriopatia periferica o placca aortica complessa'))],
    risultati=[R('va', 'CHA₂DS₂-VA', 'punti'), R('vasc', 'CHA₂DS₂-VASc', 'punti', secondo=True)],
    fasce=[F('va', titolo='Come si legge il CHA₂DS₂-VA (ESC 2024)', colonna='Punti', righe=[
        (dict(fino=0), '0', 'ok', 'Rischio basso: l’anticoagulante di solito non serve', '<b>Rischio basso.</b> L’anticoagulante di solito non serve per prevenire l’ictus.'),
        (dict(da=1, fino=1), '1', 'medio', 'Rischio intermedio: l’anticoagulante va considerato', '<b>Rischio intermedio.</b> L’anticoagulante va considerato, pesando il rischio di sanguinamento e le preferenze della persona.'),
        (dict(da=2), '≥ 2', 'alto', 'Rischio alto: anticoagulante raccomandato', '<b>Rischio alto.</b> L’anticoagulante orale è raccomandato, di preferenza un anticoagulante diretto (DOAC) se non ci sono controindicazioni.'),
    ], nota='Le soglie del 2020 per il CHA₂DS₂-VASc (maschi 0, 1 e 2 o più; femmine 1, 2 e 3 o più) portano alle stesse decisioni: il sesso femminile da solo non aumenta il rischio, lo modifica.')],
    sezioni=[
        ('Come si calcola', '''<table class="tb-tab"><thead><tr><th scope="col">Lettera</th><th scope="col">Che cosa</th><th scope="col" class="num">Punti</th></tr></thead><tbody>
<tr><th scope="row">C</th><td>Scompenso cardiaco (<i>congestive heart failure</i>)</td><td class="num">1</td></tr>
<tr><th scope="row">H</th><td>Ipertensione (<i>hypertension</i>)</td><td class="num">1</td></tr>
<tr><th scope="row">A₂</th><td>Età ≥ 75 anni (<i>age</i>)</td><td class="num">2</td></tr>
<tr><th scope="row">D</th><td>Diabete mellito</td><td class="num">1</td></tr>
<tr><th scope="row">S₂</th><td>Ictus, TIA o tromboembolia pregressi (<i>stroke</i>)</td><td class="num">2</td></tr>
<tr><th scope="row">V</th><td>Malattia vascolare</td><td class="num">1</td></tr>
<tr><th scope="row">A</th><td>Età 65–74 anni</td><td class="num">1</td></tr>
<tr><th scope="row">Sc</th><td>Sesso femminile (<i>sex category</i>), solo nel CHA₂DS₂-VASc</td><td class="num">1</td></tr>
</tbody></table>
<p>Il CHA₂DS₂-VASc va da 0 a 9 punti, il CHA₂DS₂-VA da 0 a 8.</p>'''),
        ('Da sapere', '''<ul>
<li>Non vale con la stenosi mitralica moderata o grave né con le protesi valvolari meccaniche: in quei casi l’anticoagulante (warfarin) serve comunque.</li>
<li>Con la cardiomiopatia ipertrofica o l’amiloidosi cardiaca l’anticoagulante è raccomandato qualunque sia il punteggio.</li>
<li>Il punteggio si ricalcola nel tempo: con l’età e le nuove malattie il rischio cambia.</li>
<li>Il rischio di sanguinamento non decide da solo se anticoagulare: con l’<a href="has-bled.html">HAS-BLED</a> si cercano i fattori da correggere.</li>
</ul>'''),
    ],
    fonti=['Lip GYH, Nieuwlaat R, Pisters R, Lane DA, Crijns HJGM. Refining clinical risk stratification for predicting stroke and thromboembolism in atrial fibrillation using a novel risk factor-based approach: the Euro Heart Survey on atrial fibrillation. Chest. 2010;137(2):263–72.',
           'Van Gelder IC, Rienstra M, Bunting KV, et al. 2024 ESC Guidelines for the management of atrial fibrillation developed in collaboration with the European Association for Cardio-Thoracic Surgery (EACTS). Eur Heart J. 2024;45(36):3314–414.'],
    vicini=['has-bled', 'qtc', 'wells-embolia-polmonare'], corsi=['cardiologia', 'farmacologia'], capitoli=['cardiologia/fa-flutter', 'farmacologia/anticoagulanti'],
),

dict(
    id='has-bled', area='cuore', nome='HAS-BLED',
    h1='HAS-BLED',
    titolo='HAS-BLED: calcolatore del rischio di sanguinamento in terapia anticoagulante',
    descrizione='Calcola l’HAS-BLED, il punteggio del rischio di sanguinamento maggiore nelle persone con fibrillazione atriale in terapia anticoagulante: voci, significato e fonti.',
    lead='Stima il rischio di un sanguinamento maggiore entro un anno nelle persone con fibrillazione atriale che prendono l’anticoagulante. Serve soprattutto a trovare i fattori di rischio da correggere.',
    scheda='Rischio di sanguinamento in chi prende l’anticoagulante',
    parole='has bled hasbled sanguinamento emorragia anticoagulante fibrillazione atriale warfarin inr',
    campi=[G('Che cosa c’è',
             V('ipertensione', 'Ipertensione non controllata', 1, 'pressione sistolica oltre 160 mmHg'),
             V('rene', 'Funzione renale alterata', 1, 'dialisi, trapianto di rene o creatinina ≥ 2,26 mg/dL (200 µmol/L)'),
             V('fegato', 'Funzione epatica alterata', 1, 'cirrosi, oppure bilirubina oltre 2 volte il limite con AST, ALT o fosfatasi alcalina oltre 3 volte il limite'),
             V('ictus', 'Ictus pregresso', 1),
             V('sanguinamento', 'Sanguinamento', 1, 'sanguinamento maggiore pregresso o predisposizione, per esempio anemia o piastrine basse'),
             V('inr', 'INR labile', 1, 'con warfarin: INR instabile o spesso alto, tempo in range sotto il 60 %'),
             V('anziano', 'Età oltre 65 anni', 1),
             V('farmaci', 'Farmaci che favoriscono il sanguinamento', 1, 'antiaggreganti o FANS'),
             V('alcol', 'Alcol', 1, '8 o più unità alla settimana'))],
    risultati=[R('punti', 'HAS-BLED', 'punti')],
    fasce=[F('punti', colonna='Punti', righe=[
        (dict(fino=0), '0', 'ok', 'Rischio di sanguinamento basso', '<b>Rischio basso.</b>'),
        (dict(da=1, fino=2), '1–2', 'medio', 'Rischio di sanguinamento moderato', '<b>Rischio moderato.</b> Correggi i fattori modificabili.'),
        (dict(da=3), '≥ 3', 'alto', 'Rischio alto: controlli più stretti, non è un motivo per non anticoagulare', '<b>Rischio alto.</b> Non è un motivo per non anticoagulare: servono controlli più stretti e la correzione dei fattori modificabili.'),
    ])],
    sezioni=[
        ('Come si calcola', '''<p>Un punto per ogni lettera: <b>H</b> ipertensione, <b>A</b> funzione renale o epatica alterata (un punto ciascuna), <b>S</b> ictus, <b>B</b> sanguinamento (<i>bleeding</i>), <b>L</b> INR labile, <b>E</b> età oltre 65 anni (<i>elderly</i>), <b>D</b> farmaci e alcol (<i>drugs</i>, un punto ciascuno). Va da 0 a 9.</p>'''),
        ('Da sapere', '''<ul>
<li>È nato e validato nella fibrillazione atriale (Euro Heart Survey).</li>
<li>Le linee guida ESC 2024 sconsigliano di usare i punteggi di sanguinamento per decidere se iniziare o sospendere l’anticoagulante: servono a trovare e correggere i fattori modificabili.</li>
<li>Molte voci si correggono: pressione alta, antiaggreganti o FANS non necessari, alcol, INR instabile (per esempio passando a un anticoagulante diretto, quando si può).</li>
</ul>'''),
    ],
    fonti=['Pisters R, Lane DA, Nieuwlaat R, de Vos CB, Crijns HJGM, Lip GYH. A novel user-friendly score (HAS-BLED) to assess 1-year risk of major bleeding in patients with atrial fibrillation: the Euro Heart Survey. Chest. 2010;138(5):1093–100.',
           'Van Gelder IC, Rienstra M, Bunting KV, et al. 2024 ESC Guidelines for the management of atrial fibrillation. Eur Heart J. 2024;45(36):3314–414.'],
    vicini=['cha2ds2-vasc', 'child-pugh', 'clearance-creatinina'], corsi=['cardiologia', 'farmacologia'], capitoli=['cardiologia/fa-flutter', 'farmacologia/anticoagulanti'],
),

dict(
    id='qtc', area='cuore', nome='QT corretto (QTc)',
    h1='QT corretto (QTc)',
    titolo='QTc: calcolatore del QT corretto con Bazett, Fridericia, Framingham e Hodges',
    descrizione='Calcola il QT corretto per la frequenza cardiaca con le formule di Bazett, Fridericia, Framingham e Hodges: valori normali, QT lungo e QT corto.',
    lead='Il QT si accorcia quando il cuore accelera. Il QT corretto lo riporta a una frequenza di 60 battiti al minuto, così si confronta con i valori normali.',
    scheda='Bazett, Fridericia, Framingham e Hodges, con i limiti per sesso',
    parole='qtc qt corretto lungo corto bazett fridericia framingham hodges ecg torsione di punta farmaci',
    campi=[N('qt', 'QT misurato', u='ms', da=200, a=800, es='es. 420', msg='QT', aiuto='Dall’inizio del QRS alla fine dell’onda T.'),
           N('fc', 'Frequenza cardiaca', u='bpm', da=20, a=250, es='es. 75'), SESSO],
    risultati=[R('bazett', 'Bazett', 'ms', secondo=True), R('fridericia', 'Fridericia', 'ms', secondo=True),
               R('framingham', 'Framingham', 'ms', secondo=True), R('hodges', 'Hodges', 'ms', secondo=True)],
    fasce=[F('fascia', colonna='QTc', righe=[
        (dict(fino=390), '≤ 390', 'medio', 'QT corto', '<b>Corto.</b> Valori molto bassi fanno pensare alla sindrome del QT corto, rara.'),
        (dict(oltre=390, sotto=450, se='sesso:m'), '391–449 · maschi', 'ok', 'Nella norma', '<b>Nella norma.</b>'),
        (dict(oltre=390, sotto=460, se='sesso:f'), '391–459 · femmine', 'ok', 'Nella norma', '<b>Nella norma.</b>'),
        (dict(da=450, fino=500, se='sesso:m'), '450–500 · maschi', 'medio', 'QT lungo', '<b>Lungo.</b> Rivedi farmaci ed elettroliti.'),
        (dict(da=460, fino=500, se='sesso:f'), '460–500 · femmine', 'medio', 'QT lungo', '<b>Lungo.</b> Rivedi farmaci ed elettroliti.'),
        (dict(oltre=500), '> 500', 'alto', 'QT molto lungo: rischio di torsione di punta', '<b>Molto lungo.</b> Rischio di torsione di punta: sospendi i farmaci che allungano il QT e correggi potassio, magnesio e calcio.'),
    ], nota='Limiti delle raccomandazioni AHA/ACCF/HRS del 2009.')],
    sezioni=[
        ('Come si calcola', '''<p>RR è l’intervallo fra due battiti in secondi (60 / frequenza cardiaca).</p>
<p class="tb-formula">Bazett: QTc = QT / √RR<br>Fridericia: QTc = QT / ∛RR<br>Framingham: QTc = QT + 154 × (1 − RR)<br>Hodges: QTc = QT + 1,75 × (FC − 60)</p>'''),
        ('Da sapere', '''<ul>
<li>Bazett è la formula più usata, anche da molti elettrocardiografi, ma sopra i 90 battiti al minuto allunga troppo il QT e sotto i 60 lo accorcia. Per questo, fuori da 60–90 battiti, il giudizio qui usa Fridericia.</li>
<li>Il QT si misura di solito in DII o in V5, come media di più battiti; con la fibrillazione atriale si fa la media su molti battiti.</li>
<li>Con il QRS largo (per esempio un blocco di branca) il QT è più lungo per la depolarizzazione lenta e va interpretato con cautela.</li>
<li>Cause frequenti di QT lungo: farmaci (antiaritmici, macrolidi, fluorochinoloni, antipsicotici, alcuni antidepressivi, ondansetron, metadone), potassio, magnesio o calcio bassi, sindromi congenite.</li>
</ul>'''),
    ],
    fonti=['Bazett HC. An analysis of the time-relations of electrocardiograms. Heart. 1920;7:353–70.',
           'Fridericia LS. Die Systolendauer im Elektrokardiogramm bei normalen Menschen und bei Herzkranken. Acta Med Scand. 1920;53:469–86.',
           'Sagie A, Larson MG, Goldberg RJ, Bengtson JR, Levy D. An improved method for adjusting the QT interval for heart rate (the Framingham Heart Study). Am J Cardiol. 1992;70(7):797–801.',
           'Rautaharju PM, Surawicz B, Gettes LS. AHA/ACCF/HRS recommendations for the standardization and interpretation of the electrocardiogram. Part IV: the ST segment, T and U waves, and the QT interval. Circulation. 2009;119(10):e241–50.'],
    vicini=['cha2ds2-vasc', 'calcio-corretto', 'has-bled'], corsi=['cardiologia', 'farmacologia'], capitoli=['cardiologia/qt-lungo', 'cardiologia/ecg'],
),

# ======================================================================= POLMONE, EMOGAS E TROMBOSI
dict(
    id='emogas', area='polmone', nome='Lettura guidata dell’emogas',
    h1='Lettura guidata dell’emogas',
    titolo='Emogasanalisi: lettura guidata dei disturbi acido-base, passo per passo',
    descrizione='Inserisci pH, PaCO2 e bicarbonati (e se vuoi sodio, cloro e albumina): l’emogas si legge passo per passo, con compenso atteso, gap anionico e delta ratio.',
    lead='Inserisci i valori dell’emogas arterioso: la lettura segue i passi che si imparano in reparto, dal pH al compenso fino al gap anionico.',
    scheda='pH, compenso atteso, gap anionico e delta ratio, passo per passo',
    parole='emogas ega emogasanalisi acido base acidosi alcalosi metabolica respiratoria compenso winter gap anionico delta',
    istruzione='Emogas arterioso',
    campi=[N('ph', 'pH', da=6.5, a=8, es='es. 7,28', msg='pH'),
           N('paco2', 'PaCO₂', unita=PRESSIONE, da=5, a=200, es='es. 30', msg='PaCO₂'),
           N('hco3', 'Bicarbonati (HCO₃⁻)', u='mEq/L', da=1, a=60, es='es. 14', msg='bicarbonati'),
           N('na', 'Sodio', u='mEq/L', da=90, a=200, es='es. 138', facoltativo=True),
           N('cl', 'Cloro', u='mEq/L', da=50, a=160, es='es. 102', facoltativo=True), ALBUMINA(True)],
    risultati=[], passi=True,
    fasce=[],
    sezioni=[
        ('Come funziona', '''<ol>
<li><b>pH</b>: sotto 7,35 è acidemia, sopra 7,45 alcalemia.</li>
<li><b>Disturbo primario</b>: è quello che va nella stessa direzione del pH. PaCO₂ alta con pH basso è un’acidosi respiratoria; bicarbonati bassi con pH basso un’acidosi metabolica, e così via.</li>
<li><b>Compenso</b>: si confronta il valore misurato con quello atteso (tabella qui sotto). Se è fuori dall’intervallo, c’è un secondo disturbo.</li>
<li><b>Gap anionico</b>: con sodio e cloro si calcola il <a href="gap-anionico.html">gap anionico</a>; se è aumentato, il delta ratio dice se c’è un terzo disturbo nascosto.</li>
</ol>'''),
        ('Il compenso atteso', '''<table class="tb-tab"><thead><tr><th scope="col">Disturbo primario</th><th scope="col">Che cosa si aspetta</th></tr></thead><tbody>
<tr><th scope="row">Acidosi metabolica</th><td>PaCO₂ = 1,5 × HCO₃⁻ + 8 (± 2), formula di Winter</td></tr>
<tr><th scope="row">Alcalosi metabolica</th><td>PaCO₂ ≈ 40 + 0,7 × (HCO₃⁻ − 24); qui con ± 5, perché è il compenso meno prevedibile</td></tr>
<tr><th scope="row">Acidosi respiratoria acuta</th><td>HCO₃⁻ + 1 ogni 10 mmHg di PaCO₂ sopra 40</td></tr>
<tr><th scope="row">Acidosi respiratoria cronica</th><td>HCO₃⁻ + 3,5 ogni 10 mmHg di PaCO₂ sopra 40</td></tr>
<tr><th scope="row">Alcalosi respiratoria acuta</th><td>HCO₃⁻ − 2 ogni 10 mmHg di PaCO₂ sotto 40</td></tr>
<tr><th scope="row">Alcalosi respiratoria cronica</th><td>HCO₃⁻ − 4 ogni 10 mmHg di PaCO₂ sotto 40</td></tr>
</tbody></table>
<p>Per i disturbi respiratori la lettura accetta 2 mEq/L di differenza dal valore atteso.</p>'''),
        ('Da sapere', '''<ul>
<li>Le regole del compenso sono approssimate: testi diversi usano costanti un po’ diverse (per esempio 3,5 o 4 nell’acidosi respiratoria cronica, 4 o 5 nell’alcalosi respiratoria cronica).</li>
<li>Il compenso quasi mai riporta il pH del tutto nella norma: un pH normale con PaCO₂ e bicarbonati alterati di solito vuol dire due disturbi. L’eccezione è l’alcalosi respiratoria cronica.</li>
<li>La lettura è pensata per l’emogas arterioso: su sangue venoso il pH è un po’ più basso e la PCO₂ più alta.</li>
<li>Prima dei numeri viene la clinica: la storia della persona dice quali disturbi aspettarsi.</li>
</ul>'''),
    ],
    fonti=['Berend K, de Vries APJ, Gans ROB. Physiological approach to assessment of acid–base disturbances. N Engl J Med. 2014;371(15):1434–45.',
           'Adrogué HJ, Madias NE. Secondary responses to altered acid-base status: the rules of engagement. J Am Soc Nephrol. 2010;21(6):920–3.',
           'Albert MS, Dell RB, Winters RW. Quantitative displacement of acid-base equilibrium in metabolic acidosis. Ann Intern Med. 1967;66(2):312–22.',
           'Rastegar A. Use of the ΔAG/ΔHCO3− ratio in the diagnosis of mixed acid-base disorders. J Am Soc Nephrol. 2007;18(9):2429–31.'],
    vicini=['gap-anionico', 'rapporto-pf', 'gradiente-aa'], corsi=['nefrologia', 'pneumologia'], capitoli=['nefrologia/acido-base', 'pneumologia/insufficienza-respiratoria'],
),

dict(
    id='rapporto-pf', area='polmone', nome='Rapporto P/F',
    h1='Rapporto P/F (PaO₂/FiO₂)',
    titolo='Rapporto P/F (PaO2/FiO2): calcolatore e classi di gravità dell’ARDS',
    descrizione='Calcola il rapporto PaO2/FiO2 dall’emogas e dalla frazione di ossigeno inspirata, con le classi di gravità dell’ARDS secondo la definizione di Berlino.',
    lead='Dice quanto bene i polmoni ossigenano il sangue rispetto all’ossigeno che ricevono. Si usa per riconoscere l’insufficienza respiratoria e per classificare l’ARDS.',
    scheda='PaO₂/FiO₂ e classi dell’ARDS (Berlino)',
    parole='pf p/f pao2 fio2 rapporto ards insufficienza respiratoria ossigenazione berlino',
    campi=[N('pao2', 'PaO₂', unita=PRESSIONE, da=10, a=700, es='es. 70', msg='PaO₂'),
           N('fio2', 'FiO₂', u='%', da=21, a=100, es='es. 40', frazione=True, msg='FiO₂', aiuto='In aria ambiente 21 %. Puoi scrivere anche 0,4.')],
    risultati=[R('pf', 'P/F', 'mmHg')],
    fasce=[F('pf', colonna='P/F', righe=[
        (dict(oltre=300), '> 300', 'ok', 'Nella norma o quasi', '<b>Nella norma o quasi.</b> In una persona sana in aria ambiente è intorno a 400–500.'),
        (dict(oltre=200, fino=300), '201–300', 'medio', 'Ridotto: ARDS lieve, se ci sono gli altri criteri', '<b>ARDS lieve</b>, se ci sono gli altri criteri.'),
        (dict(oltre=100, fino=200), '101–200', 'alto', 'Molto ridotto: ARDS moderata, se ci sono gli altri criteri', '<b>ARDS moderata</b>, se ci sono gli altri criteri.'),
        (dict(fino=100), '≤ 100', 'alto', 'Gravemente ridotto: ARDS grave, se ci sono gli altri criteri', '<b>ARDS grave</b>, se ci sono gli altri criteri.'),
    ], nota='Le classi dell’ARDS valgono con una PEEP o CPAP di almeno 5 cmH₂O e con gli altri criteri di Berlino: esordio entro una settimana, opacità bilaterali, edema non spiegato del tutto da scompenso o liquidi. In reparto un P/F sotto 300 si usa spesso come segno di insufficienza respiratoria.')],
    sezioni=[
        ('Come si calcola', '''<p class="tb-formula">P/F = PaO₂ in mmHg / FiO₂ come frazione</p>
<p>Per esempio, PaO₂ 80 mmHg in aria ambiente: 80 / 0,21 = 381. Con la PaO₂ in kPa la pagina la converte in mmHg (1 kPa = 7,5 mmHg).</p>
<p>Con gli occhialini nasali la FiO₂ è solo stimata: circa 24 % a 1 L/min, poi circa 4 punti in più per ogni litro, fino a circa 40 % a 5 L/min. Con la maschera di Venturi è quella indicata sulla valvola.</p>'''),
        ('Da sapere', '''<ul>
<li>La definizione globale di ARDS del 2024 accetta anche SpO₂/FiO₂ ≤ 315 (con SpO₂ ≤ 97 %) e l’ossigeno ad alti flussi da almeno 30 L/min.</li>
<li>Lo stesso P/F con FiO₂ diverse non ha sempre lo stesso significato: il <a href="gradiente-aa.html">gradiente alveolo-arterioso</a> aiuta a capire il meccanismo dell’ipossiemia.</li>
</ul>'''),
    ],
    fonti=['ARDS Definition Task Force; Ranieri VM, Rubenfeld GD, Thompson BT, et al. Acute respiratory distress syndrome: the Berlin Definition. JAMA. 2012;307(23):2526–33.',
           'Matthay MA, Arabi Y, Arroliga AC, et al. A new global definition of acute respiratory distress syndrome. Am J Respir Crit Care Med. 2024;209(1):37–47.'],
    vicini=['gradiente-aa', 'emogas', 'curb-65'], corsi=['pneumologia'], capitoli=['pneumologia/insufficienza-respiratoria', 'pneumologia/edema-polmonare'],
),

dict(
    id='gradiente-aa', area='polmone', nome='Gradiente alveolo-arterioso',
    h1='Gradiente alveolo-arterioso (A-a)',
    titolo='Gradiente alveolo-arterioso di ossigeno (A-a): calcolatore',
    descrizione='Calcola il gradiente alveolo-arterioso di ossigeno con l’equazione dei gas alveolari e confrontalo con il valore atteso per l’età: ipoventilazione o problema del polmone?',
    lead='Confronta l’ossigeno negli alveoli con quello nel sangue arterioso. Se la differenza è normale, l’ipossiemia viene dall’ipoventilazione o da poco ossigeno nell’aria; se è alta, il problema è nel polmone.',
    scheda='Equazione dei gas alveolari: ipoventilazione o problema del polmone?',
    parole='gradiente alveolo arterioso aa a-a pao2 pao2 alveolare equazione gas alveolari ipossiemia shunt ipoventilazione',
    campi=[N('pao2', 'PaO₂', unita=PRESSIONE, da=10, a=700, es='es. 62', msg='PaO₂'),
           N('paco2', 'PaCO₂', unita=PRESSIONE, da=5, a=200, es='es. 34', msg='PaCO₂'),
           N('fio2', 'FiO₂', u='%', da=21, a=100, valore='21', frazione=True, msg='FiO₂', aiuto='21 % in aria ambiente.'),
           N('eta', 'Età', u='anni', da=1, a=120, es='es. 60')],
    risultati=[R('grad', 'Gradiente A-a', 'mmHg'), R('palv', 'PAO₂ alveolare', 'mmHg', secondo=True), R('atteso', 'Atteso per l’età', 'mmHg', secondo=True)],
    fasce=[],
    sezioni=[
        ('Come si legge', '''<table class="tb-tab"><thead><tr><th scope="col">Gradiente</th><th scope="col">PaCO₂</th><th scope="col">Che cosa pensare</th></tr></thead><tbody>
<tr><th scope="row">Normale</th><td>Alta</td><td>Ipoventilazione: farmaci sedativi, malattie neuromuscolari, obesità grave, alterazioni del respiro centrali.</td></tr>
<tr><th scope="row">Normale</th><td>Normale o bassa</td><td>Poco ossigeno nell’aria inspirata, per esempio in quota.</td></tr>
<tr><th scope="row">Aumentato</th><td>Qualsiasi</td><td>Alterato rapporto ventilazione/perfusione, shunt o difetto di diffusione. Se l’ossigeno non alza la PaO₂, pensa allo shunt.</td></tr>
</tbody></table>'''),
        ('Come si calcola', '''<p class="tb-formula">PAO₂ = FiO₂ × (Patm − PH₂O) − PaCO₂ / R</p>
<p>A livello del mare la pressione atmosferica è 760 mmHg, il vapore acqueo 47 mmHg e il quoziente respiratorio R circa 0,8:</p>
<p class="tb-formula">PAO₂ = FiO₂ × 713 − PaCO₂ / 0,8<br>Gradiente A-a = PAO₂ − PaO₂</p>
<p>In aria ambiente con PaCO₂ 40 mmHg: PAO₂ = 0,21 × 713 − 40 / 0,8 ≈ 100 mmHg. Il valore normale in aria ambiente cresce con l’età: una regola pratica è età / 4 + 4 mmHg.</p>'''),
        ('Da sapere', '''<ul>
<li>Il gradiente sale con l’età e con la FiO₂: con l’ossigeno i valori di riferimento non valgono più.</li>
<li>In quota la pressione atmosferica è più bassa: la formula a livello del mare sovrastima la PAO₂.</li>
</ul>'''),
    ],
    fonti=['West JB, Luks AM. West’s Respiratory Physiology: The Essentials. 11ª ed. Philadelphia: Wolters Kluwer; 2020.',
           'Mellemgaard K. The alveolar-arterial oxygen difference: its size and components in normal man. Acta Physiol Scand. 1966;67(1):10–20.'],
    vicini=['rapporto-pf', 'emogas', 'wells-embolia-polmonare'], corsi=['pneumologia'], capitoli=['pneumologia/insufficienza-respiratoria'],
),

dict(
    id='wells-embolia-polmonare', area='polmone', nome='Wells per l’embolia polmonare',
    h1='Wells per l’embolia polmonare',
    titolo='Score di Wells per l’embolia polmonare: calcolatore e interpretazione',
    descrizione='Calcola lo score di Wells per l’embolia polmonare a due e a tre livelli: probabilità clinica, quando chiedere il D-dimero e quando l’angio-TC.',
    lead='Stima la probabilità clinica di embolia polmonare prima degli esami. Insieme al D-dimero decide chi può evitare l’angio-TC.',
    scheda='Probabilità di embolia polmonare: D-dimero o angio-TC?',
    parole='wells embolia polmonare ep tep tromboembolia d-dimero angio tc probabilita clinica',
    campi=[G('Che cosa c’è',
             V('tvp', 'Segni clinici di trombosi venosa profonda', 3, 'gamba gonfia e dolore alla palpazione delle vene profonde'),
             V('alternativa', 'L’embolia è la diagnosi più probabile', 3, 'nessuna diagnosi alternativa è altrettanto o più probabile'),
             V('fc', 'Frequenza cardiaca oltre 100 al minuto', 1.5),
             V('immobile', 'Immobilizzazione o chirurgia recenti', 1.5, 'a letto per almeno 3 giorni, o intervento nelle ultime 4 settimane'),
             V('pregressa', 'TVP o embolia polmonare pregresse', 1.5),
             V('emottisi', 'Emottisi', 1),
             V('cancro', 'Tumore attivo', 1, 'in terapia, trattato negli ultimi 6 mesi o in cure palliative'))],
    risultati=[R('punti', 'Wells', 'punti', '0-1')],
    fasce=[F('punti', titolo='Come si legge (due livelli, il più usato)', colonna='Punti', righe=[
        (dict(fino=4), '≤ 4', 'ok', 'Embolia improbabile: si parte dal D-dimero', '<b>Embolia improbabile.</b> Si chiede il D-dimero: se è negativo l’embolia è esclusa, se è positivo si fa l’angio-TC.'),
        (dict(oltre=4), '> 4', 'alto', 'Embolia probabile: angio-TC polmonare', '<b>Embolia probabile.</b> Si fa direttamente l’angio-TC polmonare, senza D-dimero.'),
    ]), F('punti', titolo='La versione a tre livelli', colonna='Punti', nota_esito='Tre livelli', righe=[
        (dict(sotto=2), '< 2', 'ok', 'probabilità bassa', '<b>Probabilità bassa.</b>'),
        (dict(da=2, fino=6), '2–6', 'medio', 'probabilità intermedia', '<b>Probabilità intermedia.</b>'),
        (dict(oltre=6), '> 6', 'alto', 'probabilità alta', '<b>Probabilità alta.</b>'),
    ])],
    sezioni=[
        ('Da sapere', '''<ul>
<li>Dopo i 50 anni si può usare il D-dimero adattato all’età: età × 10 µg/L (unità FEU) invece di 500.</li>
<li>Se la probabilità clinica è bassa, sotto i 50 anni e senza nessuno degli otto criteri PERC, si può evitare anche il D-dimero.</li>
<li>La voce «l’embolia è la diagnosi più probabile» è soggettiva: è quella che pesa di più ed è quella su cui si sbaglia più spesso.</li>
<li>Un’alternativa è il punteggio di Ginevra rivisto, tutto su dati oggettivi. In gravidanza si usano percorsi dedicati.</li>
</ul>'''),
    ],
    fonti=['Wells PS, Anderson DR, Rodger M, et al. Derivation of a simple clinical model to categorize patients probability of pulmonary embolism: increasing the models utility with the SimpliRED D-dimer. Thromb Haemost. 2000;83(3):416–20.',
           'Konstantinides SV, Meyer G, Becattini C, et al. 2019 ESC Guidelines for the diagnosis and management of acute pulmonary embolism developed in collaboration with the European Respiratory Society (ERS). Eur Heart J. 2020;41(4):543–603.',
           'Righini M, Van Es J, Den Exter PL, et al. Age-adjusted D-dimer cutoff levels to rule out pulmonary embolism: the ADJUST-PE study. JAMA. 2014;311(11):1117–24.'],
    vicini=['wells-tvp', 'gradiente-aa', 'cha2ds2-vasc'], corsi=['pneumologia', 'cardiologia'], capitoli=['pneumologia/tep', 'cardiologia/tvp'],
),

dict(
    id='wells-tvp', area='polmone', nome='Wells per la trombosi venosa profonda',
    h1='Wells per la trombosi venosa profonda',
    titolo='Score di Wells per la trombosi venosa profonda (TVP): calcolatore',
    descrizione='Calcola lo score di Wells per la trombosi venosa profonda della gamba: probabilità clinica, quando basta il D-dimero e quando serve l’ecografia.',
    lead='Stima la probabilità di una trombosi venosa profonda della gamba prima degli esami, per scegliere fra D-dimero ed ecografia.',
    scheda='Probabilità di TVP della gamba: D-dimero o ecografia?',
    parole='wells tvp trombosi venosa profonda gamba d-dimero ecografia compressione',
    campi=[G('Che cosa c’è',
             V('cancro', 'Tumore attivo', 1, 'in terapia o trattato negli ultimi 6 mesi, o in cure palliative'),
             V('paralisi', 'Paralisi, paresi o gesso recente a una gamba', 1),
             V('allettato', 'Allettamento recente o chirurgia maggiore', 1, 'a letto per 3 giorni o più, o intervento in anestesia generale o regionale nelle ultime 12 settimane'),
             V('dolore', 'Dolore lungo il decorso delle vene profonde', 1),
             V('gamba', 'Tutta la gamba gonfia', 1),
             V('polpaccio', 'Polpaccio più grande di oltre 3 cm', 1, 'rispetto all’altro, misurato 10 cm sotto la tuberosità tibiale'),
             V('fovea', 'Edema con fovea solo nella gamba sintomatica', 1),
             V('collaterali', 'Vene superficiali collaterali, non varicose', 1),
             V('pregressa', 'TVP già documentata in passato', 1),
             V('alternativa', 'Una diagnosi alternativa è probabile almeno quanto la TVP', -2))],
    risultati=[R('punti', 'Wells', 'punti')],
    fasce=[F('punti', colonna='Punti', righe=[
        (dict(fino=1), '≤ 1', 'ok', 'TVP improbabile: si parte dal D-dimero', '<b>TVP improbabile.</b> Si chiede il D-dimero: se è negativo la TVP è esclusa, se è positivo serve l’ecografia.'),
        (dict(da=2), '≥ 2', 'alto', 'TVP probabile: ecografia con compressione', '<b>TVP probabile.</b> Si fa l’ecografia con compressione; se è negativa si chiede il D-dimero, e se è positivo si ripete l’ecografia dopo circa una settimana.'),
    ])],
    sezioni=[
        ('Da sapere', '''<ul>
<li>La versione originale del 1997 non contava la TVP pregressa e divideva in tre livelli: probabilità bassa (0 o meno), moderata (1–2) e alta (3 o più).</li>
<li>Vale per la gamba: per il braccio il punteggio non è validato.</li>
<li>Il D-dimero sale anche con l’età, la gravidanza, i tumori, le infezioni e dopo un intervento: negativo esclude, positivo non conferma.</li>
</ul>'''),
    ],
    fonti=['Wells PS, Anderson DR, Bormanis J, et al. Value of assessment of pretest probability of deep-vein thrombosis in clinical management. Lancet. 1997;350(9094):1795–8.',
           'Wells PS, Anderson DR, Rodger M, et al. Evaluation of D-dimer in the diagnosis of suspected deep-vein thrombosis. N Engl J Med. 2003;349(13):1227–35.'],
    vicini=['wells-embolia-polmonare', 'cha2ds2-vasc', 'has-bled'], corsi=['cardiologia', 'pneumologia'], capitoli=['cardiologia/tvp', 'patologia-generale/trombosi'],
),

dict(
    id='curb-65', area='polmone', nome='CURB-65',
    h1='CURB-65',
    titolo='CURB-65: calcolatore della gravità della polmonite acquisita in comunità',
    descrizione='Calcola il CURB-65 per la polmonite acquisita in comunità: confusione, urea, frequenza respiratoria, pressione ed età, con il rischio di mortalità e dove curarla.',
    lead='Stima la gravità di una polmonite acquisita in comunità e aiuta a decidere fra cura a casa, ricovero e terapia intensiva.',
    scheda='Gravità della polmonite: a casa, in reparto o in terapia intensiva?',
    parole='curb65 curb crb65 polmonite comunitaria cap gravita mortalita ricovero',
    campi=[G('Che cosa c’è',
             V('confusione', 'Confusione di nuova insorgenza', 1, 'disorientamento nel tempo, nello spazio o sulle persone'),
             V('urea', 'Urea oltre 42 mg/dL', 1, 'cioè oltre 7 mmol/L; come BUN, oltre 19 mg/dL'),
             V('fr', 'Frequenza respiratoria di 30 o più atti al minuto', 1),
             V('pa', 'Pressione bassa', 1, 'sistolica sotto 90 mmHg o diastolica di 60 mmHg o meno'),
             V('eta', 'Età di 65 anni o più', 1))],
    risultati=[R('punti', 'CURB-65', 'punti')],
    fasce=[F('punti', colonna='Punti', righe=[
        (dict(fino=1), '0–1', 'ok', 'Rischio basso: di solito si cura a casa', '<b>Rischio basso.</b> Mortalità a 30 giorni sotto il 3 %: di solito si cura a casa.'),
        (dict(da=2, fino=2), '2', 'medio', 'Rischio intermedio: valutare il ricovero', '<b>Rischio intermedio.</b> Mortalità intorno al 9 %: valutare il ricovero o una breve osservazione in ospedale.'),
        (dict(da=3), '3–5', 'alto', 'Rischio alto: ricovero, con 4–5 punti valutare la terapia intensiva', '<b>Rischio alto.</b> Mortalità circa 15 % con 3 punti, 40 % con 4 e oltre il 50 % con 5: ricovero; con 4–5 punti valutare la terapia intensiva.'),
    ], nota='Mortalità a 30 giorni nello studio originale (Lim, 2003).')],
    sezioni=[
        ('Da sapere', '''<ul>
<li>Fuori dall’ospedale, senza esami, si usa il CRB-65 (senza l’urea): 0 punti rischio basso, 1–2 valutare l’invio in ospedale, 3–4 ricovero urgente.</li>
<li>Non considera l’ossigenazione, le altre malattie né la situazione sociale: il giudizio clinico conta più del punteggio. Una saturazione bassa da sola può bastare per il ricovero.</li>
<li>Le linee guida americane (ATS/IDSA 2019) preferiscono il PSI (Pneumonia Severity Index) per decidere il ricovero.</li>
</ul>'''),
    ],
    fonti=['Lim WS, van der Eerden MM, Laing R, et al. Defining community acquired pneumonia severity on presentation to hospital: an international derivation and validation study. Thorax. 2003;58(5):377–82.',
           'Lim WS, Baudouin SV, George RC, et al. BTS guidelines for the management of community acquired pneumonia in adults: update 2009. Thorax. 2009;64 Suppl 3:iii1–55.',
           'Metlay JP, Waterer GW, Long AC, et al. Diagnosis and treatment of adults with community-acquired pneumonia: an official clinical practice guideline of the American Thoracic Society and Infectious Diseases Society of America. Am J Respir Crit Care Med. 2019;200(7):e45–e67.'],
    vicini=['qsofa', 'rapporto-pf', 'centor-mcisaac'], corsi=['pneumologia', 'malattie-infettive'], capitoli=['pneumologia/cap'],
),

# ======================================================================= INFEZIONI
dict(
    id='qsofa', area='infezioni', nome='qSOFA',
    h1='qSOFA',
    titolo='qSOFA: calcolatore per il sospetto di sepsi (Sepsis-3)',
    descrizione='Calcola il qSOFA (quick SOFA) da frequenza respiratoria, stato mentale e pressione sistolica: come si legge, a cosa serve e perché non basta per la diagnosi di sepsi.',
    lead='Tre segni da guardare al letto, senza esami: aiutano a riconoscere, fuori dalla terapia intensiva, chi ha un’infezione e rischia un esito sfavorevole.',
    scheda='Tre segni al letto per il sospetto di sepsi',
    parole='qsofa quick sofa sepsi sepsis-3 shock settico infezione',
    campi=[G('Che cosa c’è',
             V('fr', 'Frequenza respiratoria di 22 o più atti al minuto', 1),
             V('mente', 'Stato mentale alterato', 1, 'Glasgow sotto 15'),
             V('pas', 'Pressione sistolica di 100 mmHg o meno', 1))],
    risultati=[R('punti', 'qSOFA', 'punti')],
    fasce=[F('punti', colonna='Punti', righe=[
        (dict(fino=1), '0–1', 'ok', 'Non aumentato, ma non esclude la sepsi', '<b>Non aumentato.</b> Non esclude la sepsi: se il sospetto resta, rivaluta e cerca la disfunzione d’organo.'),
        (dict(da=2), '2–3', 'alto', 'Rischio alto: cerca la disfunzione d’organo', '<b>Rischio alto</b> di morte o di lunga degenza in terapia intensiva: cerca la disfunzione d’organo (SOFA), misura i lattati e inizia le cure.'),
    ])],
    sezioni=[
        ('Da sapere', '''<ul>
<li>È nato con la definizione Sepsis-3 del 2016. Non è un criterio diagnostico: la sepsi è una disfunzione d’organo dovuta all’infezione, cioè un aumento del punteggio SOFA di almeno 2 punti.</li>
<li>È specifico ma poco sensibile: le linee guida Surviving Sepsis Campaign del 2021 sconsigliano di usarlo da solo come screening, rispetto a SIRS, NEWS o MEWS.</li>
<li>I criteri di sepsi, shock settico e SIRS sono nella pagina dei <a href="criteri.html#sepsi">criteri diagnostici</a>.</li>
</ul>'''),
    ],
    fonti=['Singer M, Deutschman CS, Seymour CW, et al. The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3). JAMA. 2016;315(8):801–10.',
           'Seymour CW, Liu VX, Iwashyna TJ, et al. Assessment of clinical criteria for sepsis: for the Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3). JAMA. 2016;315(8):762–74.',
           'Evans L, Rhodes A, Alhazzani W, et al. Surviving Sepsis Campaign: international guidelines for management of sepsis and septic shock 2021. Intensive Care Med. 2021;47(11):1181–247.'],
    vicini=['curb-65', 'glasgow', 'emogas'], corsi=['malattie-infettive'], capitoli=['malattie-infettive/sepsi'],
),

dict(
    id='centor-mcisaac', area='infezioni', nome='Centor e McIsaac',
    h1='Centor e McIsaac',
    titolo='Score di Centor e McIsaac: calcolatore per la faringite streptococcica',
    descrizione='Calcola lo score di Centor modificato (McIsaac) per il mal di gola: probabilità di faringite da streptococco beta-emolitico di gruppo A e quando fare il test rapido.',
    lead='Stima quanto è probabile che un mal di gola sia dovuto allo streptococco beta-emolitico di gruppo A, per decidere se fare il tampone e se serve l’antibiotico.',
    scheda='Mal di gola da streptococco: tampone e antibiotico sì o no?',
    parole='centor mcisaac faringite tonsillite streptococco mal di gola tampone test rapido antibiotico',
    campi=[S('eta', 'Età', [('1', '3–14 anni', 1, None), ('0', '15–44 anni', 0, None), ('-1', '45 anni o più', -1, None)], msg='età'),
           G('Che cosa c’è',
             V('febbre', 'Febbre oltre 38 °C', 1),
             V('tosse', 'Assenza di tosse', 1),
             V('linfonodi', 'Linfonodi laterocervicali anteriori ingrossati o dolenti', 1),
             V('tonsille', 'Tonsille gonfie o con essudato', 1))],
    risultati=[R('punti', 'McIsaac', 'punti')],
    fasce=[F('punti', colonna='Punti', righe=[
        (dict(fino=1), '≤ 1', 'ok', 'Streptococco poco probabile', '<b>Poco probabile.</b> Di solito non servono né il test né l’antibiotico.'),
        (dict(da=2, fino=3), '2–3', 'medio', 'Probabilità intermedia: test rapido', '<b>Probabilità intermedia.</b> Si fa il test rapido (o la coltura) e si tratta solo se è positivo.'),
        (dict(da=4), '4–5', 'alto', 'Probabilità alta: test rapido', '<b>Probabilità alta.</b> Si fa il test rapido; alcune linee guida accettano l’antibiotico anche senza test.'),
    ])],
    sezioni=[
        ('Da sapere', '''<ul>
<li>Il punteggio di Centor (1981) aveva quattro criteri ed era pensato per gli adulti; McIsaac (1998) ha aggiunto l’età, così vale anche per i bambini dai 3 anni.</li>
<li>Sotto i 3 anni la faringite streptococcica è rara e il punteggio non si usa.</li>
<li>Nel Regno Unito si usa anche il FeverPAIN.</li>
</ul>'''),
    ],
    fonti=['Centor RM, Witherspoon JM, Dalton HP, Brody CE, Link K. The diagnosis of strep throat in adults in the emergency room. Med Decis Making. 1981;1(3):239–46.',
           'McIsaac WJ, White D, Tannenbaum D, Low DE. A clinical score to reduce unnecessary antibiotic use in patients with sore throat. CMAJ. 1998;158(1):75–83.',
           'Shulman ST, Bisno AL, Clegg HW, et al. Clinical practice guideline for the diagnosis and management of group A streptococcal pharyngitis: 2012 update by the Infectious Diseases Society of America. Clin Infect Dis. 2012;55(10):e86–102.'],
    vicini=['curb-65', 'qsofa', 'apgar'], corsi=['malattie-infettive', 'organi-di-senso', 'pediatria'], capitoli=['microbiologia/streptococchi', 'organi-di-senso/tonsille-adenoidi'],
),

# ======================================================================= FEGATO
dict(
    id='child-pugh', area='fegato', nome='Child-Pugh',
    h1='Child-Pugh',
    titolo='Punteggio di Child-Pugh: calcolatore della gravità della cirrosi',
    descrizione='Calcola il punteggio e la classe di Child-Pugh (A, B, C) da bilirubina, albumina, INR, ascite ed encefalopatia: come si legge e a che cosa serve.',
    lead='Classifica la gravità della cirrosi in tre classi, A, B e C, con tre esami del sangue e due segni clinici.',
    scheda='Classe A, B o C della cirrosi',
    parole='child pugh cirrosi classe epatopatia bilirubina albumina inr ascite encefalopatia',
    campi=[S('bil', 'Bilirubina totale', [('1', 'sotto 2 mg/dL', 1, None), ('2', '2–3 mg/dL', 2, None), ('3', 'oltre 3 mg/dL', 3, None)], msg='bilirubina'),
           S('alb', 'Albumina', [('1', 'oltre 3,5 g/dL', 1, None), ('2', '2,8–3,5 g/dL', 2, None), ('3', 'sotto 2,8 g/dL', 3, None)], msg='albumina'),
           S('inr', 'INR', [('1', 'sotto 1,7', 1, None), ('2', '1,7–2,3', 2, None), ('3', 'oltre 2,3', 3, None)], msg='INR'),
           S('ascite', 'Ascite', [('1', 'Assente', 1, None), ('2', 'Lieve o controllata dai diuretici', 2, None), ('3', 'Moderata o grave, o refrattaria', 3, None)], righe=True),
           S('enc', 'Encefalopatia epatica', [('1', 'Assente', 1, None), ('2', 'Grado I–II, o controllata dalla terapia', 2, None), ('3', 'Grado III–IV, o refrattaria', 3, None)], righe=True, msg='encefalopatia')],
    risultati=[R('punti', 'Child-Pugh', 'punti')],
    fasce=[F('punti', colonna='Punti', righe=[
        (dict(fino=6), '5–6 · A', 'ok', 'Classe A: cirrosi ben compensata', '<b>Classe A.</b> Cirrosi ben compensata.'),
        (dict(da=7, fino=9), '7–9 · B', 'medio', 'Classe B: compromissione significativa', '<b>Classe B.</b> Compromissione funzionale significativa.'),
        (dict(da=10), '10–15 · C', 'alto', 'Classe C: cirrosi scompensata', '<b>Classe C.</b> Cirrosi scompensata.'),
    ])],
    sezioni=[
        ('Come si calcola', '''<p>Ogni voce vale da 1 a 3 punti; il totale va da 5 a 15. Con la bilirubina in µmol/L le soglie sono 34 e 50.</p>
<p>Nella colangite biliare primitiva e nella colangite sclerosante primitiva le soglie della bilirubina sono più alte: sotto 4, 4–10 e oltre 10 mg/dL.</p>'''),
        ('Da sapere', '''<ul>
<li>Ascite ed encefalopatia sono valutazioni soggettive: due persone possono dare punteggi diversi.</li>
<li>Si usa per la prognosi, per decidere se un intervento chirurgico è possibile e per adattare le dosi dei farmaci nell’insufficienza epatica.</li>
<li>Con gli anticoagulanti l’INR non riflette la funzione del fegato.</li>
<li>Per la lista d’attesa del trapianto si usa il <a href="meld.html">MELD</a>, che è più oggettivo.</li>
</ul>'''),
    ],
    fonti=['Child CG, Turcotte JG. Surgery and portal hypertension. In: Child CG, ed. The Liver and Portal Hypertension. Philadelphia: Saunders; 1964:50–64.',
           'Pugh RNH, Murray-Lyon IM, Dawson JL, Pietroni MC, Williams R. Transection of the oesophagus for bleeding oesophageal varices. Br J Surg. 1973;60(8):646–9.'],
    vicini=['meld', 'has-bled', 'glasgow'], corsi=['gastroenterologia'], capitoli=['gastroenterologia/cirrosi'],
),

dict(
    id='meld', area='fegato', nome='MELD e MELD-Na',
    h1='MELD e MELD-Na',
    titolo='MELD e MELD-Na: calcolatore per la cirrosi e il trapianto di fegato',
    descrizione='Calcola il MELD e il MELD-Na da creatinina, bilirubina, INR e sodio, con gli arrotondamenti e i limiti usati per la lista d’attesa del trapianto di fegato.',
    lead='Stima la mortalità a tre mesi nella cirrosi avanzata con quattro esami del sangue. È nato per la TIPS ed è diventato il criterio della lista d’attesa per il trapianto di fegato.',
    scheda='Mortalità a tre mesi nella cirrosi e lista per il trapianto',
    parole='meld meldna meld-na cirrosi trapianto fegato mortalita bilirubina inr creatinina sodio',
    campi=[CREATININA,
           N('bil', 'Bilirubina totale', unita=[('mg/dL', 1), ('µmol/L', 1 / 17.1)], da=0.1, a=80, es='es. 3,2', msg='bilirubina'),
           N('inr', 'INR', da=0.5, a=20, es='es. 1,6', msg='INR'),
           N('na', 'Sodio', u='mEq/L', da=90, a=200, es='es. 132', facoltativo=True),
           G('Dialisi', V('dialisi', 'Dialisi almeno due volte nell’ultima settimana', None, 'oppure 24 ore di emofiltrazione continua: la creatinina conta come 4 mg/dL'))],
    risultati=[R('meldna', 'MELD-Na', 'punti', facoltativo=True), R('meld', 'MELD', 'punti', secondo=True)],
    fasce=[F('meldna meld', colonna='Punti', righe=[
        (dict(fino=9), '≤ 9', 'ok', 'Mortalità a 3 mesi circa 2 %', 'Mortalità a 3 mesi circa <b>2 %</b>.'),
        (dict(da=10, fino=19), '10–19', 'ok', 'Mortalità a 3 mesi circa 6 %', 'Circa <b>6 %</b>.'),
        (dict(da=20, fino=29), '20–29', 'medio', 'Mortalità a 3 mesi circa 20 %', 'Circa <b>20 %</b>.'),
        (dict(da=30, fino=39), '30–39', 'alto', 'Mortalità a 3 mesi circa 50 %', 'Circa <b>50 %</b>.'),
        (dict(da=40), '40', 'alto', 'Mortalità a 3 mesi circa 70 %', 'Circa <b>70 %</b>.'),
    ], nota='Percentuali dello studio sul MELD in lista d’attesa (Wiesner, 2003): servono a dare un’idea, con le cure di oggi possono essere diverse.')],
    sezioni=[
        ('Come si calcola', '''<p class="tb-formula">MELD = 9,57 × ln(creatinina) + 3,78 × ln(bilirubina) + 11,2 × ln(INR) + 6,43</p>
<p class="tb-formula">MELD-Na = MELD + 1,32 × (137 − Na) − 0,033 × MELD × (137 − Na)</p>
<p>Con le regole della lista d’attesa americana (UNOS): i valori sotto 1 contano come 1; la creatinina conta al massimo 4 mg/dL, e 4 con la dialisi; il sodio si tiene fra 125 e 137; la correzione per il sodio si applica solo se il MELD supera 11; il massimo è 40.</p>'''),
        ('Da sapere', '''<ul>
<li>Dal 2023 la lista d’attesa americana usa il MELD 3.0, che aggiunge il sesso femminile e l’albumina.</li>
<li>Il sodio basso pesa: l’iponatriemia peggiora la prognosi della cirrosi.</li>
<li>INR e creatinina possono cambiare per motivi che non dipendono dal fegato (anticoagulanti, disidratazione): il punteggio si legge con la clinica.</li>
</ul>'''),
    ],
    fonti=['Malinchoc M, Kamath PS, Gordon FD, et al. A model to predict poor survival in patients undergoing transjugular intrahepatic portosystemic shunts. Hepatology. 2000;31(4):864–71.',
           'Kamath PS, Wiesner RH, Malinchoc M, et al. A model to predict survival in patients with end-stage liver disease. Hepatology. 2001;33(2):464–70.',
           'Wiesner R, Edwards E, Freeman R, et al. Model for end-stage liver disease (MELD) and allocation of donor livers. Gastroenterology. 2003;124(1):91–6.',
           'Kim WR, Biggins SW, Kremers WK, et al. Hyponatremia and mortality among patients on the liver-transplant waiting list. N Engl J Med. 2008;359(10):1018–26.',
           'Kim WR, Mannalithara A, Heimbach JK, et al. MELD 3.0: the model for end-stage liver disease updated for the modern era. Gastroenterology. 2021;161(6):1887–95.'],
    vicini=['child-pugh', 'sodio-corretto', 'egfr-ckd-epi'], corsi=['gastroenterologia'], capitoli=['gastroenterologia/cirrosi'],
),

# ======================================================================= NEUROLOGIA
dict(
    id='glasgow', area='neuro', nome='Glasgow Coma Scale',
    h1='Glasgow Coma Scale (GCS)',
    titolo='Glasgow Coma Scale (GCS): calcolatore e interpretazione',
    descrizione='Calcola la Glasgow Coma Scale da apertura degli occhi, risposta verbale e risposta motoria: punteggio da 3 a 15, gravità e come si scrive in cartella.',
    lead='Misura lo stato di coscienza con tre risposte: apertura degli occhi, parola e movimento. Va da 3, nessuna risposta, a 15, pienamente sveglio.',
    scheda='Stato di coscienza da 3 a 15, con il modo giusto di scriverlo',
    parole='glasgow gcs coma coscienza trauma cranico apertura occhi risposta verbale motoria',
    campi=[S('occhi', 'Apertura degli occhi', [('4', 'Spontanea', 4, None), ('3', 'Alla voce', 3, None), ('2', 'Alla pressione', 2, 'stimolo doloroso, per esempio sul letto ungueale'), ('1', 'Nessuna', 1, None)], righe=True, msg='apertura degli occhi', sigla='E'),
           S('verbale', 'Risposta verbale', [('5', 'Orientata', 5, None), ('4', 'Confusa', 4, None), ('3', 'Parole inappropriate', 3, None), ('2', 'Suoni incomprensibili', 2, None), ('1', 'Nessuna', 1, None)], righe=True, msg='risposta verbale', sigla='V'),
           S('motoria', 'Risposta motoria', [('6', 'Esegue gli ordini', 6, None), ('5', 'Localizza lo stimolo', 5, None), ('4', 'Retrae l’arto', 4, 'flessione normale'), ('3', 'Flessione anomala', 3, 'decorticazione'), ('2', 'Estensione', 2, 'decerebrazione'), ('1', 'Nessuna', 1, None)], righe=True, msg='risposta motoria', sigla='M')],
    risultati=[R('punti', 'GCS', 'su 15')],
    fasce=[F('punti', colonna='Punti', righe=[
        (dict(da=13), '13–15', 'ok', 'Lieve', '<b>Lieve.</b> Nel trauma cranico: trauma lieve.'),
        (dict(da=9, fino=12), '9–12', 'medio', 'Moderato', '<b>Moderato.</b>'),
        (dict(fino=8), '3–8', 'alto', 'Grave: le vie aeree sono a rischio', '<b>Grave (coma).</b> Con 8 o meno le vie aeree sono a rischio e di solito si valuta l’intubazione.'),
    ])],
    sezioni=[
        ('Da sapere', '''<ul>
<li>Si scrive per esteso, per esempio GCS 10 (E3 V3 M4): due persone con lo stesso totale possono stare in modo molto diverso.</li>
<li>Si registra la risposta migliore; per la motoria conta il lato che risponde meglio.</li>
<li>Se una voce non si può valutare (occhi chiusi dal gonfiore, intubazione) si scrive NT, «non testabile», e non si somma un numero inventato.</li>
<li>La risposta motoria è la voce che predice meglio l’esito.</li>
<li>Nei bambini piccoli si usa la versione pediatrica, con risposte verbali adatte all’età.</li>
</ul>'''),
    ],
    fonti=['Teasdale G, Jennett B. Assessment of coma and impaired consciousness: a practical scale. Lancet. 1974;2(7872):81–4.',
           'Teasdale G, Maas A, Lecky F, Manley G, Stocchetti N, Murray G. The Glasgow Coma Scale at 40 years: standing the test of time. Lancet Neurol. 2014;13(8):844–54.'],
    vicini=['qsofa', 'apgar', 'child-pugh'], corsi=['neurologia-e-neurochirurgia'], capitoli=['neurologia-e-neurochirurgia/pic'],
),

# ======================================================================= MISURE DEL CORPO
dict(
    id='bmi', area='corpo', nome='BMI',
    h1='Indice di massa corporea (BMI)',
    titolo='BMI: calcolatore dell’indice di massa corporea con le classi dell’OMS',
    descrizione='Calcola il BMI (indice di massa corporea) da peso e altezza e trova la classe dell’OMS, dal sottopeso all’obesità di classe III: formula e limiti.',
    lead='Mette in rapporto il peso con l’altezza. È il modo più semplice per classificare sottopeso, sovrappeso e obesità nell’adulto.',
    scheda='Indice di massa corporea e classi dell’OMS',
    parole='bmi imc indice massa corporea obesita sovrappeso sottopeso peso altezza oms',
    campi=[N('peso', 'Peso', u='kg', da=20, a=400, es='es. 70'), N('altezza', 'Altezza', u='cm', da=100, a=250, es='es. 172')],
    risultati=[R('bmi', 'BMI', 'kg/m²', 1)],
    fasce=[F('bmi', colonna='kg/m²', righe=[
        (dict(sotto=18.5), '< 18,5', 'medio', 'Sottopeso', '<b>Sottopeso.</b>'),
        (dict(da=18.5, sotto=25), '18,5–24,9', 'ok', 'Normopeso', '<b>Normopeso.</b>'),
        (dict(da=25, sotto=30), '25–29,9', 'medio', 'Sovrappeso', '<b>Sovrappeso.</b>'),
        (dict(da=30, sotto=35), '30–34,9', 'alto', 'Obesità di classe I', '<b>Obesità di classe I.</b>'),
        (dict(da=35, sotto=40), '35–39,9', 'alto', 'Obesità di classe II', '<b>Obesità di classe II.</b>'),
        (dict(da=40), '≥ 40', 'alto', 'Obesità di classe III', '<b>Obesità di classe III.</b>'),
    ], nota='Classi dell’Organizzazione Mondiale della Sanità per gli adulti.')],
    sezioni=[
        ('Come si calcola', '''<p class="tb-formula">BMI = peso in kg / (altezza in m)²</p>
<p>Per esempio, 70 kg e 1,75 m: 70 / (1,75 × 1,75) = 22,9.</p>'''),
        ('Da sapere', '''<ul>
<li>Non distingue il muscolo dal grasso, né dice dove sta il grasso: la circonferenza della vita aggiunge informazioni sul rischio cardiovascolare e metabolico.</li>
<li>Il sottopeso si divide in lieve (17–18,4), moderato (16–16,9) e grave (sotto 16).</li>
<li>Nelle popolazioni asiatiche il rischio sale prima: l’OMS ha proposto soglie d’azione più basse, per esempio 23 e 27,5.</li>
<li>Nei bambini e negli adolescenti si usano i percentili per età e sesso.</li>
</ul>'''),
    ],
    fonti=['World Health Organization. Obesity: preventing and managing the global epidemic. Report of a WHO consultation. WHO Technical Report Series 894. Geneva: WHO; 2000.',
           'WHO Expert Consultation. Appropriate body-mass index for Asian populations and its implications for policy and intervention strategies. Lancet. 2004;363(9403):157–63.'],
    vicini=['superficie-corporea', 'clearance-creatinina', 'egfr-ckd-epi'], corsi=['endocrinologia', 'gastroenterologia'], capitoli=['endocrinologia/sindrome-metabolica-obesita'],
),

dict(
    id='superficie-corporea', area='corpo', nome='Superficie corporea',
    h1='Superficie corporea',
    titolo='Superficie corporea (BSA): calcolatore con le formule di Mosteller e Du Bois',
    descrizione='Calcola la superficie corporea (BSA) in metri quadrati con le formule di Mosteller e di Du Bois, da peso e altezza: a che cosa serve e come si usa per le dosi.',
    lead='Stima l’area della pelle in metri quadrati. Serve per dosare molti chemioterapici e per indicizzare misure come la portata cardiaca o il filtrato glomerulare.',
    scheda='Mosteller e Du Bois, per dosi e indici',
    parole='superficie corporea bsa mosteller du bois dubois m2 chemioterapia dosi',
    campi=[N('peso', 'Peso', u='kg', da=1, a=400, es='es. 70'), N('altezza', 'Altezza', u='cm', da=30, a=250, es='es. 172')],
    risultati=[R('mosteller', 'Mosteller', 'm²', 2), R('dubois', 'Du Bois', 'm²', 2, secondo=True)],
    fasce=[],
    sezioni=[
        ('Come si calcola', '''<p class="tb-formula">Mosteller: BSA = √(altezza in cm × peso in kg / 3600)</p>
<p class="tb-formula">Du Bois: BSA = 0,007184 × peso<sup>0,425</sup> × altezza<sup>0,725</sup></p>
<p>Le due formule danno risultati molto vicini nell’adulto; Mosteller è la più semplice e la più usata.</p>'''),
        ('Da sapere', '''<ul>
<li>1,73 m² è la superficie di riferimento con cui si normalizza il filtrato glomerulare (mL/min/1,73 m²).</li>
<li>Per i chemioterapici dosati in mg/m², nell’obesità le linee guida ASCO consigliano di usare il peso reale.</li>
</ul>'''),
    ],
    fonti=['Mosteller RD. Simplified calculation of body-surface area. N Engl J Med. 1987;317(17):1098.',
           'Du Bois D, Du Bois EF. A formula to estimate the approximate surface area if height and weight be known. Arch Intern Med. 1916;17(6):863–71.',
           'Griggs JJ, Bohlke K, Balaban EP, et al. Appropriate systemic therapy dosing for obese adult patients with cancer: ASCO guideline update. J Clin Oncol. 2021;39(18):2037–48.'],
    vicini=['bmi', 'clearance-creatinina', 'egfr-ckd-epi'], corsi=['farmacologia'], capitoli=[],
),

# ======================================================================= NASCITA
dict(
    id='apgar', area='nascita', nome='Indice di Apgar',
    h1='Indice di Apgar',
    titolo='Indice di Apgar: calcolatore per il neonato a 1 e a 5 minuti',
    descrizione='Calcola l’indice di Apgar del neonato da colorito, frequenza cardiaca, riflessi, tono e respiro: punteggio da 0 a 10 e come si legge a 1 e a 5 minuti.',
    lead='Riassume in un numero da 0 a 10 come sta il neonato subito dopo la nascita. Si valuta a 1 e a 5 minuti di vita.',
    scheda='Il neonato a 1 e a 5 minuti, da 0 a 10',
    parole='apgar neonato nascita punteggio colorito frequenza riflessi tono respiro',
    campi=[S('colore', 'Colorito', [('0', 'Cianotico o pallido in tutto il corpo', 0, None), ('1', 'Corpo roseo, mani e piedi cianotici', 1, 'acrocianosi'), ('2', 'Roseo in tutto il corpo', 2, None)], righe=True, msg='colorito'),
           S('fc', 'Frequenza cardiaca', [('0', 'Assente', 0, None), ('1', 'Meno di 100 al minuto', 1, None), ('2', 'Almeno 100 al minuto', 2, None)], righe=True, msg='frequenza cardiaca'),
           S('riflessi', 'Riflessi alla stimolazione', [('0', 'Nessuna risposta', 0, None), ('1', 'Smorfia', 1, None), ('2', 'Pianto vigoroso, tosse o starnuto', 2, None)], righe=True, msg='riflessi'),
           S('tono', 'Tono muscolare', [('0', 'Flaccido', 0, None), ('1', 'Qualche flessione degli arti', 1, None), ('2', 'Movimenti attivi', 2, None)], righe=True, msg='tono muscolare'),
           S('respiro', 'Respiro', [('0', 'Assente', 0, None), ('1', 'Lento o irregolare, pianto debole', 1, None), ('2', 'Regolare, pianto vigoroso', 2, None)], righe=True)],
    risultati=[R('punti', 'Apgar', 'su 10')],
    fasce=[F('punti', colonna='Punti', righe=[
        (dict(da=7), '7–10', 'ok', 'Rassicurante', '<b>Rassicurante.</b>'),
        (dict(da=4, fino=6), '4–6', 'medio', 'Moderatamente anormale', '<b>Moderatamente anormale.</b>'),
        (dict(fino=3), '0–3', 'alto', 'Basso', '<b>Basso.</b>'),
    ], nota='Fasce dell’American Academy of Pediatrics e dell’American College of Obstetricians and Gynecologists.')],
    sezioni=[
        ('Da sapere', '''<ul>
<li>L’acronimo inglese ricorda le cinque voci: <i>Appearance</i> (colorito), <i>Pulse</i> (frequenza), <i>Grimace</i> (riflessi), <i>Activity</i> (tono), <i>Respiration</i> (respiro).</li>
<li>Non serve a decidere se rianimare: la rianimazione, se serve, comincia prima del primo minuto.</li>
<li>Se a 5 minuti è sotto 7, si ripete ogni 5 minuti fino a 20 minuti.</li>
<li>Da solo non dimostra un’asfissia né predice gli esiti neurologici del singolo neonato.</li>
<li>Nel neonato pretermine il punteggio è più basso anche senza asfissia, perché tono, riflessi e colorito dipendono dall’età gestazionale.</li>
</ul>'''),
    ],
    fonti=['Apgar V. A proposal for a new method of evaluation of the newborn infant. Curr Res Anesth Analg. 1953;32(4):260–7.',
           'American Academy of Pediatrics Committee on Fetus and Newborn; American College of Obstetricians and Gynecologists Committee on Obstetric Practice. The Apgar score. Pediatrics. 2015;136(4):819–22.'],
    vicini=['glasgow', 'centor-mcisaac', 'superficie-corporea'], corsi=['pediatria', 'ginecologia-e-ostetricia'], capitoli=['pediatria/neonato-normale'],
),
]
