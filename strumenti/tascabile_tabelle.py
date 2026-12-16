"""Il tascabile di reparto: le pagine da consultare (valori normali, sigle, criteri diagnostici).

Le pagine le scrive strumenti/tascabile.py. I testi possono contenere HTML (link alle altre pagine del tascabile,
pedici, tabelle). Ogni valore e ogni criterio va tenuto allineato alla fonte citata.
"""


def E(esame, valore, nota=None, parole=''):
    """Una riga dei valori normali: nome dell'esame, intervallo, nota facoltativa, parole in piu' per la ricerca."""
    return dict(esame=esame, valore=valore, nota=nota, parole=parole)


# ============================================================ VALORI NORMALI
VALORI = [
dict(id='emocromo', titolo='Emocromo', righe=[
    E('Emoglobina (Hb)', 'M 13–17 g/dL · F 12–16 g/dL', 'Anemia per l’OMS: sotto 13 g/dL nei maschi e sotto 12 nelle femmine; in gravidanza sotto 11 (sotto 10,5 nel secondo trimestre).', 'hb anemia'),
    E('Ematocrito (Hct)', 'M 40–50 % · F 36–46 %', None, 'ht hct'),
    E('Globuli rossi', 'M 4,5–5,9 · F 4,0–5,2 milioni/µL', None, 'eritrociti gr rbc emazie'),
    E('MCV (volume corpuscolare medio)', '80–100 fL', 'Sotto 80 l’anemia è microcitica, sopra 100 macrocitica.', 'mcv vcm microcitica macrocitica'),
    E('MCH (emoglobina corpuscolare media)', '27–33 pg', None, 'mch'),
    E('MCHC (concentrazione emoglobinica corpuscolare media)', '32–36 g/dL', None, 'mchc'),
    E('RDW (ampiezza di distribuzione dei globuli rossi)', '11,5–14,5 %', 'Sale quando i globuli rossi hanno dimensioni molto diverse fra loro (anisocitosi), per esempio nella carenza di ferro.', 'rdw anisocitosi'),
    E('Reticolociti', '0,5–2,5 %', 'Bassi quando il midollo produce poco; alti dopo un sanguinamento o un’emolisi.', 'reticolociti'),
    E('Globuli bianchi', '4.000–10.000/µL', None, 'leucociti gb wbc leucocitosi leucopenia'),
    E('Neutrofili', '1.500–7.500/µL', 'Neutropenia sotto 1.500/µL, grave sotto 500.', 'neutrofili neutropenia granulociti'),
    E('Linfociti', '1.000–4.000/µL', None, 'linfociti linfopenia linfocitosi'),
    E('Monociti', '200–1.000/µL', None, 'monociti monocitosi'),
    E('Eosinofili', 'fino a 500/µL', 'Oltre 500/µL si parla di eosinofilia.', 'eosinofili eosinofilia'),
    E('Basofili', 'fino a 200/µL', None, 'basofili'),
    E('Piastrine (PLT)', '150.000–400.000/µL', 'Piastrinopenia sotto 150.000/µL.', 'plt piastrinopenia trombocitopenia trombocitosi'),
]),
dict(id='coagulazione', titolo='Coagulazione', righe=[
    E('PT (tempo di protrombina)', 'circa 11–13,5 s · attività 70–120 %', 'Dipende dal reagente: per confrontare i risultati si usa l’INR.', 'pt protrombina quick'),
    E('INR', '0,8–1,2', 'In terapia con warfarin l’obiettivo di solito è 2–3 (2,5–3,5 con alcune protesi valvolari meccaniche).', 'inr warfarin tao'),
    E('aPTT', 'circa 25–35 s · ratio 0,8–1,2', 'Dipende dal reagente.', 'aptt ptt tromboplastina eparina'),
    E('Fibrinogeno', '200–400 mg/dL', None, 'fibrinogeno'),
    E('D-dimero', 'sotto 500 ng/mL FEU (0,5 mg/L)', 'Dopo i 50 anni, per l’embolia polmonare, la soglia si può adattare all’età: età × 10 ng/mL. Vedi <a href="wells-embolia-polmonare.html">Wells per l’embolia polmonare</a>.', 'd-dimero ddimero dimero embolia tvp'),
]),
dict(id='elettroliti', titolo='Elettroliti e minerali', righe=[
    E('Sodio (Na)', '135–145 mEq/L', 'Con la glicemia alta va corretto: <a href="sodio-corretto.html">sodio corretto</a>.', 'sodio natriemia sodiemia iponatriemia ipernatriemia na'),
    E('Potassio (K)', '3,5–5,0 mEq/L', 'Un prelievo emolizzato lo fa sembrare più alto.', 'potassio kaliemia potassiemia ipokaliemia iperkaliemia k'),
    E('Cloro (Cl)', '98–106 mEq/L', None, 'cloro cloremia cl'),
    E('Bicarbonati (HCO₃⁻)', '22–26 mEq/L', None, 'bicarbonati hco3 bicarbonato'),
    E('Calcio totale', '8,5–10,5 mg/dL (2,1–2,6 mmol/L)', 'Con l’albumina bassa va corretto: <a href="calcio-corretto.html">calcio corretto</a>.', 'calcio calcemia ipocalcemia ipercalcemia ca'),
    E('Calcio ionizzato', '1,1–1,3 mmol/L', None, 'calcio ionizzato'),
    E('Fosforo (fosfato)', '2,5–4,5 mg/dL (0,8–1,45 mmol/L)', None, 'fosforo fosfati fosfatemia'),
    E('Magnesio (Mg)', '1,7–2,3 mg/dL (0,7–0,95 mmol/L)', None, 'magnesio magnesiemia mg'),
]),
dict(id='rene', titolo='Rene', righe=[
    E('Creatinina', 'M 0,7–1,3 mg/dL · F 0,6–1,1 mg/dL', 'In µmol/L: maschi 62–115, femmine 53–97. Dipende anche dalla massa muscolare.', 'creatinina creatininemia'),
    E('Urea (azotemia)', '15–45 mg/dL (2,5–7,5 mmol/L)', None, 'urea azotemia'),
    E('BUN (azoto ureico)', '7–20 mg/dL', 'BUN = urea / 2,14.', 'bun azoto ureico'),
    E('Acido urico', 'M 3,5–7 mg/dL · F 2,5–6 mg/dL', 'Sopra circa 6,8 mg/dL l’urato può precipitare in cristalli.', 'acido urico uricemia gotta'),
    E('eGFR', 'da 90 mL/min/1,73 m² in su', 'Scende con l’età. Si stima con la <a href="egfr-ckd-epi.html">CKD-EPI</a>.', 'egfr gfr filtrato glomerulare'),
    E('Albuminuria (rapporto albumina/creatinina)', 'sotto 30 mg/g (3 mg/mmol)', 'Fra 30 e 300 mg/g è moderatamente aumentata (A2), oltre 300 gravemente aumentata (A3).', 'albuminuria microalbuminuria acr rapporto albumina creatinina'),
    E('Proteinuria delle 24 ore', 'sotto 150 mg/24 h', 'Oltre 3,5 g/24 h nell’adulto è nel range nefrosico.', 'proteinuria'),
]),
dict(id='fegato', titolo='Fegato e pancreas', righe=[
    E('AST (GOT)', 'fino a circa 40 U/L', None, 'ast got transaminasi'),
    E('ALT (GPT)', 'fino a circa 40 U/L', 'Molti laboratori usano limiti più bassi, diversi per sesso.', 'alt gpt transaminasi'),
    E('Gamma-GT', 'M fino a circa 60 U/L · F fino a circa 40 U/L', None, 'ggt gammagt gamma gt'),
    E('Fosfatasi alcalina', 'circa 40–130 U/L', 'Più alta nell’età della crescita e in gravidanza.', 'fosfatasi alcalina alp fa'),
    E('Bilirubina totale', '0,3–1,2 mg/dL (5–21 µmol/L)', 'L’ittero si vede di solito oltre 2,5–3 mg/dL.', 'bilirubina bilirubinemia ittero'),
    E('Bilirubina diretta (coniugata)', 'fino a 0,3 mg/dL', None, 'bilirubina diretta coniugata'),
    E('Albumina', '3,5–5 g/dL (35–50 g/L)', None, 'albumina albuminemia'),
    E('Proteine totali', '6–8 g/dL', None, 'proteine totali protidemia'),
    E('LDH', 'circa 125–220 U/L', 'Dipende molto dal metodo; sale con l’emolisi e con il danno dei tessuti.', 'ldh lattato deidrogenasi'),
    E('Lipasi', 'fino a circa 60 U/L', 'Dipende dal metodo. Nella pancreatite acuta supera di oltre 3 volte il limite superiore.', 'lipasi pancreatite'),
    E('Amilasi', 'circa 30–110 U/L', None, 'amilasi amilasemia'),
]),
dict(id='metabolismo', titolo='Glicemia e lipidi', righe=[
    E('Glicemia a digiuno', '70–99 mg/dL (3,9–5,5 mmol/L)', '100–125 mg/dL è un’alterata glicemia a digiuno; da 126 in su, confermata, è diabete. Vedi i <a href="criteri.html#diabete">criteri del diabete</a>.', 'glicemia glucosio digiuno diabete'),
    E('Emoglobina glicata (HbA1c)', 'sotto 5,7 % (39 mmol/mol)', '5,7–6,4 % prediabete; da 6,5 % (48 mmol/mol) in su diabete.', 'hba1c glicata emoglobina glicosilata'),
    E('Colesterolo totale', 'desiderabile sotto 200 mg/dL', None, 'colesterolo colesterolemia'),
    E('Colesterolo LDL', 'l’obiettivo dipende dal rischio cardiovascolare', 'ESC/EAS 2019: sotto 116 mg/dL con rischio basso, sotto 100 moderato, sotto 70 alto, sotto 55 molto alto.', 'ldl colesterolo'),
    E('Colesterolo HDL', 'M oltre 40 mg/dL · F oltre 50 mg/dL', None, 'hdl colesterolo'),
    E('Trigliceridi', 'sotto 150 mg/dL (a digiuno)', None, 'trigliceridi trigliceridemia'),
]),
dict(id='tiroide', titolo='Tiroide', righe=[
    E('TSH', 'circa 0,4–4 mU/L', None, 'tsh tireotropina'),
    E('FT4 (tiroxina libera)', 'circa 0,9–1,7 ng/dL (12–22 pmol/L)', None, 'ft4 tiroxina'),
    E('FT3 (triiodotironina libera)', 'circa 2,3–4,2 pg/mL (3,5–6,5 pmol/L)', None, 'ft3 triiodotironina'),
]),
dict(id='ferro', titolo='Ferro e vitamine', righe=[
    E('Sideremia', 'circa 60–170 µg/dL', 'Varia molto nella giornata: da sola dice poco.', 'ferro sideremia'),
    E('Transferrina', '200–360 mg/dL', None, 'transferrina'),
    E('Saturazione della transferrina', '20–45 %', 'Sotto il 20 % nella carenza di ferro; oltre il 45 % fa pensare a un sovraccarico (emocromatosi).', 'saturazione transferrina tsat'),
    E('Ferritina', 'M circa 30–300 ng/mL · F circa 15–200 ng/mL', 'Sotto 30 ng/mL fa pensare alla carenza di ferro; sale con l’infiammazione, che può nasconderla.', 'ferritina ferritinemia'),
    E('Vitamina B12', 'circa 200–900 pg/mL', 'Sotto 200 pg/mL la carenza è probabile, fra 200 e 300 è dubbia.', 'b12 cobalamina vitamina'),
    E('Folati', 'oltre 4 ng/mL', 'Sotto 4 ng/mL indicano carenza (OMS).', 'folati acido folico folato'),
]),
dict(id='infiammazione', titolo='Infiammazione', righe=[
    E('PCR (proteina C reattiva)', 'sotto 0,5 mg/dL (5 mg/L)', 'Controlla l’unità del referto: fra mg/dL e mg/L c’è un fattore 10.', 'pcr proteina c reattiva crp'),
    E('VES', 'M fino a età/2 mm/h · F fino a (età + 10)/2 mm/h', 'Formula di Miller: il limite sale con l’età.', 'ves velocita eritrosedimentazione'),
    E('Procalcitonina', 'sotto 0,1 ng/mL', 'Oltre 0,5 ng/mL un’infezione batterica è probabile.', 'procalcitonina pct'),
]),
dict(id='cuore', titolo='Cuore', righe=[
    E('Troponina ad alta sensibilità', 'sotto il 99° percentile del kit', 'Il limite cambia con il metodo e spesso con il sesso; conta anche come cambia fra due prelievi.', 'troponina hs tnt tni infarto'),
    E('BNP', 'sotto 35 pg/mL fuori dalla fase acuta', 'Con sintomi acuti, sotto 100 pg/mL lo scompenso è improbabile.', 'bnp peptide natriuretico scompenso'),
    E('NT-proBNP', 'sotto 125 pg/mL fuori dalla fase acuta', 'Con sintomi acuti, sotto 300 pg/mL lo scompenso è improbabile.', 'ntprobnp nt-probnp peptide natriuretico scompenso'),
    E('CK (creatinchinasi)', 'fino a circa 170–200 U/L', 'Più alta nei maschi, nelle persone muscolose e dopo uno sforzo.', 'ck cpk creatinchinasi'),
]),
dict(id='emogas', titolo='Emogasanalisi arteriosa', righe=[
    E('pH', '7,35–7,45', 'Per leggerla passo per passo c’è la <a href="emogas.html">lettura guidata dell’emogas</a>.', 'ph emogas ega'),
    E('PaCO₂', '35–45 mmHg (4,7–6 kPa)', None, 'paco2 anidride carbonica'),
    E('PaO₂', '80–100 mmHg (10,7–13,3 kPa) in aria ambiente', 'Scende con l’età.', 'pao2 ossigeno'),
    E('Bicarbonati (HCO₃⁻)', '22–26 mEq/L', None, 'hco3 bicarbonati'),
    E('Eccesso di basi (BE)', 'da −2 a +2 mEq/L', None, 'be eccesso di basi base excess'),
    E('SaO₂', '95–100 %', None, 'sao2 saturazione'),
    E('Lattati', 'sotto 2 mmol/L (18 mg/dL)', 'Oltre 2 mmol/L sono uno dei criteri dello shock settico (Sepsis-3).', 'lattati lattato acido lattico'),
    E('Gap anionico', 'circa 3–12 mEq/L', 'Dipende dall’analizzatore. Si calcola con il <a href="gap-anionico.html">calcolatore del gap anionico</a>.', 'gap anionico anion gap'),
]),
dict(id='urine', titolo='Urine', righe=[
    E('Peso specifico', '1.005–1.030', None, 'peso specifico urine'),
    E('pH urinario', '4,5–8 (di solito intorno a 6)', None, 'ph urine'),
    E('Glucosio, chetoni, nitriti e sangue (stick)', 'assenti', 'Il glucosio compare nelle urine quando la glicemia supera circa 180 mg/dL (soglia renale).', 'stick glicosuria chetonuria nitriti esame urine'),
    E('Proteine (stick)', 'assenti o tracce', None, 'proteinuria stick'),
    E('Emazie nel sedimento', 'fino a 2 per campo', 'Da 3 per campo (a forte ingrandimento) si parla di microematuria.', 'emazie ematuria microematuria sedimento'),
    E('Leucociti nel sedimento', 'fino a 5 per campo', None, 'leucociti leucocituria piuria sedimento'),
    E('Osmolalità urinaria', '50–1.200 mOsm/kg', 'Dipende da quanta acqua si beve.', 'osmolalita urinaria'),
    E('Frazione di escrezione del sodio (FENa)', 'dipende dalla dieta e dai liquidi', 'Nel danno renale acuto con oliguria: sotto l’1 % fa pensare a una causa prerenale, oltre il 2 % a una necrosi tubulare.', 'fena frazione escrezione sodio prerenale'),
    E('Diuresi', 'circa 800–2.000 mL/die', 'Oliguria sotto 400 mL/die (o sotto 0,5 mL/kg/h), anuria sotto 100 mL/die.', 'diuresi oliguria anuria poliuria'),
]),
dict(id='liquor', titolo='Liquor', righe=[
    E('Aspetto', 'limpido e incolore', None, 'liquor aspetto'),
    E('Pressione di apertura', 'circa 10–20 cmH₂O', 'Fino a 25 in alcuni adulti; si misura in decubito laterale.', 'pressione apertura rachicentesi puntura lombare'),
    E('Cellule', 'fino a 5/µL, mononucleate', None, 'cellule liquor pleiocitosi'),
    E('Proteine', '15–45 mg/dL', None, 'proteine liquor proteinorrachia'),
    E('Glucosio', 'circa 2/3 della glicemia (rapporto liquor/sangue ≥ 0,6)', 'Un rapporto sotto 0,4 fa pensare a una meningite batterica.', 'glucosio liquor glicorrachia meningite'),
]),
dict(id='vitali', titolo='Parametri vitali dell’adulto', righe=[
    E('Pressione arteriosa', 'sotto 140/90 mmHg', 'Ipertensione da 140/90 in su, misurata in ambulatorio. Le classi sono nei <a href="criteri.html#ipertensione">criteri diagnostici</a>.', 'pressione arteriosa ipertensione pa'),
    E('Frequenza cardiaca', '60–100 al minuto', None, 'frequenza cardiaca fc polso tachicardia bradicardia'),
    E('Frequenza respiratoria', '12–20 al minuto', None, 'frequenza respiratoria fr tachipnea'),
    E('Temperatura', 'circa 36–37 °C (ascellare)', 'Di solito si parla di febbre da 38 °C in su.', 'temperatura febbre'),
    E('SpO₂', '95–100 % in aria ambiente', 'Con l’ossigeno l’obiettivo di solito è 94–98 %, oppure 88–92 % se c’è rischio di ipercapnia (BTS 2017).', 'spo2 saturazione pulsossimetro'),
]),
]

FONTI_VALORI = [
    'Harrison’s Principles of Internal Medicine, appendice «Laboratory values of clinical importance». 21ª ed. New York: McGraw Hill; 2022.',
    'World Health Organization. Guideline on haemoglobin cutoffs to define anaemia in individuals and populations. Geneva: WHO; 2024.',
    'KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease. Kidney Int. 2024;105(4S):S117–S314.',
    'American Diabetes Association Professional Practice Committee. 2. Diagnosis and classification of diabetes: Standards of Care in Diabetes—2025. Diabetes Care. 2025;48(Suppl 1):S27–S49.',
    'Mach F, Baigent C, Catapano AL, et al. 2019 ESC/EAS Guidelines for the management of dyslipidaemias: lipid modification to reduce cardiovascular risk. Eur Heart J. 2020;41(1):111–88.',
    'McDonagh TA, Metra M, Adamo M, et al. 2021 ESC Guidelines for the diagnosis and treatment of acute and chronic heart failure. Eur Heart J. 2021;42(36):3599–726.',
    'Singer M, Deutschman CS, Seymour CW, et al. The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3). JAMA. 2016;315(8):801–10.',
    'O’Driscoll BR, Howard LS, Earis J, Mak V. BTS guideline for oxygen use in adults in healthcare and emergency settings. Thorax. 2017;72(Suppl 1):ii1–ii90.',
]


# ============================================================ SIGLE
# (sigla, significato, doppio senso?)
SIGLE = [
    ('AAA', 'Aneurisma dell’aorta addominale'),
    ('AAII / AASS', 'Arti inferiori / arti superiori'),
    ('ACC', 'Arresto cardiocircolatorio'),
    ('ACE-i', 'ACE-inibitori: inibitori dell’enzima di conversione dell’angiotensina'),
    ('ADI', 'Assistenza domiciliare integrata'),
    ('AIT', 'Attacco ischemico transitorio (in inglese TIA)'),
    ('ALS', 'Supporto vitale avanzato (<i>advanced life support</i>)'),
    ('AP', 'Anamnesi patologica · angina pectoris · anatomia patologica', True),
    ('APP / APR', 'Anamnesi patologica prossima / remota'),
    ('ARDS', 'Sindrome da distress respiratorio acuto: <a href="criteri.html#ards">i criteri</a>'),
    ('ASL', 'Azienda sanitaria locale'),
    ('AV', 'Atrioventricolare (nodo, blocco)'),
    ('BAV', 'Blocco atrioventricolare'),
    ('BBD / BBS', 'Blocco di branca destra / sinistra'),
    ('BE', 'Eccesso di basi (<i>base excess</i>), nell’emogas'),
    ('BEV / BESV', 'Battiti ectopici ventricolari / sopraventricolari (extrasistoli)'),
    ('BLS-D', 'Supporto vitale di base con defibrillazione'),
    ('BMI', 'Indice di massa corporea: <a href="bmi.html">il calcolatore</a>'),
    ('BPCO', 'Broncopneumopatia cronica ostruttiva: <a href="criteri.html#bpco">spirometria e classi</a>'),
    ('BUN', 'Azoto ureico nel sangue (<i>blood urea nitrogen</i>)'),
    ('Ca', 'Calcio · carcinoma', True),
    ('CAM', 'Confusion Assessment Method, per il delirium: <a href="criteri.html#cam">i criteri</a>'),
    ('CAP', 'Polmonite acquisita in comunità: <a href="curb-65.html">il CURB-65</a>'),
    ('CID', 'Coagulazione intravascolare disseminata'),
    ('CK / CPK', 'Creatinchinasi'),
    ('CMV', 'Citomegalovirus'),
    ('CPAP', 'Pressione positiva continua nelle vie aeree'),
    ('CRT', 'Terapia di resincronizzazione cardiaca · tempo di riempimento capillare', True),
    ('CV', 'Cardiovascolare · cardioversione · catetere vescicale · capacità vitale', True),
    ('CVC', 'Catetere venoso centrale'),
    ('DAE', 'Defibrillatore automatico esterno'),
    ('DD', 'Diagnosi differenziale'),
    ('DEA', 'Dipartimento di emergenza e accettazione'),
    ('DM', 'Diabete mellito (DM1, DM2: tipo 1, tipo 2)'),
    ('DNR', 'Non rianimare (<i>do not resuscitate</i>)'),
    ('DOAC / NAO', 'Anticoagulanti orali diretti (prima chiamati «nuovi anticoagulanti orali»)'),
    ('DPI', 'Dispositivi di protezione individuale'),
    ('DRG', 'Raggruppamenti omogenei di diagnosi, per il rimborso dei ricoveri'),
    ('EBPM', 'Eparina a basso peso molecolare'),
    ('ECG', 'Elettrocardiogramma'),
    ('EEG', 'Elettroencefalogramma'),
    ('EGA', 'Emogasanalisi: <a href="emogas.html">la lettura guidata</a>'),
    ('EGDS', 'Esofagogastroduodenoscopia'),
    ('EMG', 'Elettromiografia'),
    ('EO', 'Esame obiettivo'),
    ('EP', 'Embolia polmonare · edema polmonare', True),
    ('EPA', 'Edema polmonare acuto'),
    ('ERCP', 'Colangiopancreatografia retrograda endoscopica'),
    ('ETE / ETT', 'Ecocardiogramma transesofageo / transtoracico'),
    ('ev', 'Endovena'),
    ('FA', 'Fibrillazione atriale · fosfatasi alcalina', True),
    ('FANS', 'Farmaci antinfiammatori non steroidei'),
    ('FC', 'Frequenza cardiaca'),
    ('FE', 'Frazione di eiezione (del ventricolo sinistro: FEVS)'),
    ('FiO₂', 'Frazione inspirata di ossigeno'),
    ('FR', 'Frequenza respiratoria · fattore di rischio', True),
    ('FV', 'Fibrillazione ventricolare'),
    ('GB / GR', 'Globuli bianchi / globuli rossi'),
    ('GCS', 'Glasgow Coma Scale: <a href="glasgow.html">il calcolatore</a>'),
    ('GFR / eGFR', 'Filtrato glomerulare (stimato): <a href="egfr-ckd-epi.html">il calcolatore</a>'),
    ('GGT', 'Gamma-glutamiltransferasi'),
    ('GOT / GPT', 'Transaminasi: AST / ALT'),
    ('Hb / Hct', 'Emoglobina / ematocrito'),
    ('HbA1c', 'Emoglobina glicata'),
    ('HBV / HCV / HIV', 'Virus dell’epatite B / dell’epatite C / dell’immunodeficienza umana'),
    ('IA', 'Insufficienza aortica · ipertensione arteriosa', True),
    ('IC', 'Insufficienza cardiaca · intervallo di confidenza', True),
    ('ICD', 'Defibrillatore impiantabile · Classificazione internazionale delle malattie', True),
    ('IM', 'Infarto miocardico · insufficienza mitralica · intramuscolo', True),
    ('IMA', 'Infarto miocardico acuto'),
    ('INR', 'Rapporto internazionale normalizzato del tempo di protrombina'),
    ('IOT', 'Intubazione orotracheale'),
    ('IPP', 'Inibitori della pompa protonica'),
    ('IRA', 'Insufficienza renale acuta · insufficienza respiratoria acuta', True),
    ('IRC', 'Insufficienza renale cronica · insufficienza respiratoria cronica', True),
    ('IVU', 'Infezione delle vie urinarie'),
    ('LAM / LLA', 'Leucemia mieloide acuta / linfoblastica acuta'),
    ('LDH', 'Lattato deidrogenasi'),
    ('LES', 'Lupus eritematoso sistemico'),
    ('LLC / LMC', 'Leucemia linfatica cronica / mieloide cronica'),
    ('MAP / PAM', 'Pressione arteriosa media'),
    ('MEWS / NEWS', 'Punteggi di allerta precoce per il peggioramento clinico'),
    ('MICI', 'Malattie infiammatorie croniche intestinali'),
    ('MMG', 'Medico di medicina generale'),
    ('MMSE', 'Mini-Mental State Examination'),
    ('MRC', 'Malattia renale cronica: <a href="criteri.html#mrc">i criteri</a>'),
    ('MV', 'Murmure vescicolare · ventilazione meccanica', True),
    ('NIV / VMNI', 'Ventilazione non invasiva'),
    ('NPT', 'Nutrizione parenterale totale'),
    ('NRS', 'Scala numerica del dolore, da 0 a 10'),
    ('NSTEMI', 'Infarto senza sopraslivellamento del tratto ST'),
    ('NYHA', 'Classi dello scompenso della New York Heart Association: <a href="criteri.html#nyha">le classi</a>'),
    ('OBI', 'Osservazione breve intensiva, in pronto soccorso'),
    ('OSAS', 'Sindrome delle apnee ostruttive nel sonno'),
    ('PA', 'Pressione arteriosa · proiezione postero-anteriore della radiografia', True),
    ('PAS / PAD', 'Pressione arteriosa sistolica / diastolica'),
    ('PaO₂ / PaCO₂', 'Pressione parziale arteriosa di ossigeno / di anidride carbonica'),
    ('PCR', 'Proteina C reattiva · reazione a catena della polimerasi · arresto cardiorespiratorio', True),
    ('PDTA', 'Percorso diagnostico terapeutico assistenziale'),
    ('PEEP', 'Pressione positiva di fine espirazione'),
    ('PEG', 'Gastrostomia endoscopica percutanea'),
    ('PICC', 'Catetere centrale a inserimento periferico'),
    ('PLT', 'Piastrine'),
    ('PS', 'Pronto soccorso'),
    ('PSA', 'Antigene prostatico specifico'),
    ('PT / aPTT', 'Tempo di protrombina / tempo di tromboplastina parziale attivata'),
    ('PTCA / PCI', 'Angioplastica coronarica percutanea'),
    ('PVC', 'Pressione venosa centrale · in inglese, battiti ventricolari prematuri', True),
    ('RCP', 'Rianimazione cardiopolmonare'),
    ('RM', 'Risonanza magnetica'),
    ('ROSC', 'Ritorno della circolazione spontanea'),
    ('RX', 'Radiografia'),
    ('SaO₂ / SpO₂', 'Saturazione dell’emoglobina: misurata sul sangue arterioso / con il pulsossimetro'),
    ('SC', 'Scompenso cardiaco · sottocute', True),
    ('SCA', 'Sindrome coronarica acuta'),
    ('SDO', 'Scheda di dimissione ospedaliera'),
    ('SIADH', 'Sindrome da inappropriata secrezione di ormone antidiuretico'),
    ('SIRS', 'Sindrome da risposta infiammatoria sistemica: <a href="criteri.html#sirs">i criteri</a>'),
    ('SM', 'Sclerosi multipla'),
    ('SNC / SNP', 'Sistema nervoso centrale / periferico'),
    ('SNG', 'Sondino nasogastrico'),
    ('SSN', 'Servizio sanitario nazionale'),
    ('STEMI', 'Infarto con sopraslivellamento del tratto ST'),
    ('TAO', 'Terapia anticoagulante orale'),
    ('TAVI', 'Impianto transcatetere di valvola aortica'),
    ('TC', 'Tomografia computerizzata · trauma cranico · temperatura corporea', True),
    ('TEP', 'Tromboembolia polmonare: <a href="wells-embolia-polmonare.html">il Wells</a>'),
    ('TIA', 'Attacco ischemico transitorio'),
    ('TIPS', 'Shunt portosistemico intraepatico transgiugulare'),
    ('TSO', 'Trattamento sanitario obbligatorio'),
    ('TSV', 'Tachicardia sopraventricolare'),
    ('TV', 'Tachicardia ventricolare'),
    ('TVP', 'Trombosi venosa profonda: <a href="wells-tvp.html">il Wells</a>'),
    ('UTI', 'Unità di terapia intensiva · in inglese, infezione delle vie urinarie', True),
    ('UTIC', 'Unità di terapia intensiva coronarica'),
    ('VAS', 'Scala visiva analogica del dolore'),
    ('VES', 'Velocità di eritrosedimentazione'),
    ('WPW', 'Sindrome di Wolff-Parkinson-White'),
]

# le sigle delle prescrizioni: una tabella a parte
PRESCRIZIONI = [
    ('cp / cps', 'Compressa / capsula'),
    ('fl', 'Fiala'),
    ('gtt', 'Gocce'),
    ('bust', 'Bustina'),
    ('die', 'Al giorno: «1 cp × 2/die» è una compressa due volte al giorno'),
    ('os / po', 'Per bocca'),
    ('ev / im / sc', 'Endovena / intramuscolo / sottocute'),
    ('al bisogno', 'Solo se serve, con la dose massima nelle 24 ore'),
]

FONTI_SIGLE = [
    'Ministero della Salute. Raccomandazione n. 18 per la prevenzione degli errori in terapia conseguenti all’uso di abbreviazioni, acronimi, sigle e simboli. Roma; 2018.',
]


# ============================================================ CRITERI
CRITERI = [
dict(id='sepsi', titolo='Sepsi e shock settico (Sepsis-3)', sotto='La definizione del 2016, con la tabella del SOFA',
     parole='sepsi shock settico sofa sepsis-3 disfunzione organo lattati vasopressori',
     corpo='''<ul>
<li><b>Sepsi</b>: disfunzione d’organo, potenzialmente mortale, causata da una risposta sregolata dell’organismo a un’infezione. In pratica: un aumento acuto del punteggio SOFA di almeno 2 punti (si parte da 0 se non si conoscono disfunzioni precedenti).</li>
<li><b>Shock settico</b>: sepsi con ipotensione che richiede i vasopressori per tenere la pressione arteriosa media ad almeno 65 mmHg, e lattati oltre 2 mmol/L nonostante un’adeguata infusione di liquidi.</li>
</ul>
<p>Fuori dalla terapia intensiva, tre segni al letto aiutano a riconoscere chi rischia di più: il <a href="qsofa.html">qSOFA</a>.</p>
<h3>Il punteggio SOFA</h3>
<div class="tb-scorri"><table class="tb-tab tb-largo"><thead><tr><th scope="col">Organo</th><th scope="col">1 punto</th><th scope="col">2 punti</th><th scope="col">3 punti</th><th scope="col">4 punti</th></tr></thead><tbody>
<tr><th scope="row">Respiro<small>PaO₂/FiO₂, mmHg</small></th><td>&lt; 400</td><td>&lt; 300</td><td>&lt; 200 con supporto respiratorio</td><td>&lt; 100 con supporto respiratorio</td></tr>
<tr><th scope="row">Coagulazione<small>piastrine, × 1000/µL</small></th><td>&lt; 150</td><td>&lt; 100</td><td>&lt; 50</td><td>&lt; 20</td></tr>
<tr><th scope="row">Fegato<small>bilirubina, mg/dL</small></th><td>1,2–1,9</td><td>2,0–5,9</td><td>6,0–11,9</td><td>≥ 12</td></tr>
<tr><th scope="row">Circolo<small>amine in µg/kg/min, per almeno un’ora</small></th><td>PAM &lt; 70 mmHg</td><td>dopamina &lt; 5 o dobutamina a qualsiasi dose</td><td>dopamina 5,1–15, oppure adrenalina o noradrenalina ≤ 0,1</td><td>dopamina &gt; 15, oppure adrenalina o noradrenalina &gt; 0,1</td></tr>
<tr><th scope="row">Sistema nervoso<small>Glasgow Coma Scale</small></th><td>13–14</td><td>10–12</td><td>6–9</td><td>&lt; 6</td></tr>
<tr><th scope="row">Rene<small>creatinina in mg/dL, o diuresi</small></th><td>1,2–1,9</td><td>2,0–3,4</td><td>3,5–4,9 o diuresi &lt; 500 mL/die</td><td>≥ 5 o diuresi &lt; 200 mL/die</td></tr>
</tbody></table></div>
<p>Si danno 0 punti con i valori normali: P/F di almeno 400, piastrine da 150.000/µL in su, bilirubina sotto 1,2 mg/dL, PAM di almeno 70 mmHg, Glasgow 15, creatinina sotto 1,2 mg/dL.</p>''',
     fonte=['Singer M, Deutschman CS, Seymour CW, et al. The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3). JAMA. 2016;315(8):801–10.',
            'Vincent JL, Moreno R, Takala J, et al. The SOFA (Sepsis-related Organ Failure Assessment) score to describe organ dysfunction/failure. Intensive Care Med. 1996;22(7):707–10.']),

dict(id='sirs', titolo='SIRS', sotto='Sindrome da risposta infiammatoria sistemica',
     parole='sirs risposta infiammatoria sistemica febbre tachicardia leucocitosi',
     corpo='''<p>Almeno 2 di questi 4:</p>
<ul>
<li>Temperatura oltre 38 °C o sotto 36 °C</li>
<li>Frequenza cardiaca oltre 90 al minuto</li>
<li>Frequenza respiratoria oltre 20 al minuto, oppure PaCO₂ sotto 32 mmHg</li>
<li>Globuli bianchi oltre 12.000/µL o sotto 4.000/µL, oppure più del 10 % di forme immature</li>
</ul>
<p>Dal 2016 la SIRS non serve più a definire la sepsi: è poco specifica, perché la danno anche traumi, ustioni e pancreatiti.</p>''',
     fonte=['Bone RC, Balk RA, Cerra FB, et al. Definitions for sepsis and organ failure and guidelines for the use of innovative therapies in sepsis. The ACCP/SCCM Consensus Conference Committee. Chest. 1992;101(6):1644–55.']),

dict(id='aki', titolo='Danno renale acuto (KDIGO)', sotto='Definizione e stadi dell’insufficienza renale acuta',
     parole='aki danno renale acuto insufficienza renale acuta ira kdigo creatinina diuresi oliguria stadi',
     corpo='''<p>C’è danno renale acuto se è presente almeno uno di questi:</p>
<ul>
<li>creatinina aumentata di almeno 0,3 mg/dL in 48 ore;</li>
<li>creatinina aumentata di almeno 1,5 volte rispetto al valore di base, noto o presunto, negli ultimi 7 giorni;</li>
<li>diuresi sotto 0,5 mL/kg/h per 6 ore.</li>
</ul>
<div class="tb-scorri"><table class="tb-tab"><thead><tr><th scope="col">Stadio</th><th scope="col">Creatinina</th><th scope="col">Diuresi</th></tr></thead><tbody>
<tr><th scope="row">1</th><td>1,5–1,9 volte il valore di base, o aumento di almeno 0,3 mg/dL</td><td>&lt; 0,5 mL/kg/h per 6–12 ore</td></tr>
<tr><th scope="row">2</th><td>2,0–2,9 volte il valore di base</td><td>&lt; 0,5 mL/kg/h per 12 ore o più</td></tr>
<tr><th scope="row">3</th><td>3 volte il valore di base, oppure creatinina di almeno 4 mg/dL, oppure inizio della dialisi (sotto i 18 anni anche eGFR &lt; 35 mL/min/1,73 m²)</td><td>&lt; 0,3 mL/kg/h per 24 ore o più, oppure anuria per 12 ore o più</td></tr>
</tbody></table></div>
<p>Lo stadio è il più grave fra quello della creatinina e quello della diuresi.</p>''',
     fonte=['Kidney Disease: Improving Global Outcomes (KDIGO) Acute Kidney Injury Work Group. KDIGO Clinical Practice Guideline for Acute Kidney Injury. Kidney Int Suppl. 2012;2(1):1–138.']),

dict(id='mrc', titolo='Malattia renale cronica (KDIGO)', sotto='Quando un danno renale è cronico, e come si stadia',
     parole='mrc irc malattia renale cronica insufficienza renale cronica kdigo egfr albuminuria stadi',
     corpo='''<p>Anomalie della struttura o della funzione del rene presenti da <b>più di 3 mesi</b>, con conseguenze per la salute. Basta uno di questi:</p>
<ul>
<li>eGFR sotto 60 mL/min/1,73 m²;</li>
<li>albuminuria di almeno 30 mg/24 h, o rapporto albumina/creatinina urinario di almeno 30 mg/g (3 mg/mmol);</li>
<li>alterazioni del sedimento urinario, disturbi elettrolitici o altre alterazioni da danno dei tubuli;</li>
<li>alterazioni alla biopsia o all’imaging;</li>
<li>trapianto di rene.</li>
</ul>
<p>Lo stadio unisce la categoria del filtrato (G1–G5, vedi l’<a href="egfr-ckd-epi.html">eGFR con la CKD-EPI</a>) a quella dell’albuminuria: A1 sotto 30 mg/g, A2 30–300, A3 oltre 300. Per esempio: G3a A2.</p>''',
     fonte=['KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease. Kidney Int. 2024;105(4S):S117–S314.']),

dict(id='nefrosica', titolo='Sindrome nefrosica', sotto='E come si distingue dalla sindrome nefritica',
     parole='sindrome nefrosica nefritica proteinuria ipoalbuminemia edemi',
     corpo='''<ul>
<li>Proteinuria oltre 3,5 g/24 h nell’adulto</li>
<li>Albumina sotto 3 g/dL</li>
<li>Edemi</li>
<li>Spesso anche ipercolesterolemia e lipiduria</li>
</ul>
<p>La <b>sindrome nefritica</b> invece è fatta di ematuria (con globuli rossi dismorfici e cilindri eritrocitari), ipertensione, riduzione del filtrato e spesso oliguria, con una proteinuria di solito sotto 3,5 g/24 h.</p>''',
     fonte=['Kidney Disease: Improving Global Outcomes (KDIGO) Glomerular Diseases Work Group. KDIGO 2021 Clinical Practice Guideline for the Management of Glomerular Diseases. Kidney Int. 2021;100(4S):S1–S276.']),

dict(id='diabete', titolo='Diabete mellito (ADA)', sotto='Diagnosi di diabete e di prediabete',
     parole='diabete mellito glicemia hba1c ogtt prediabete ifg igt ada',
     corpo='''<p>Basta uno di questi:</p>
<ul>
<li>glicemia a digiuno (da almeno 8 ore) di 126 mg/dL o più (7,0 mmol/L);</li>
<li>glicemia di 200 mg/dL o più (11,1 mmol/L) 2 ore dopo un carico orale di 75 g di glucosio;</li>
<li>HbA1c del 6,5 % o più (48 mmol/mol), con un metodo certificato;</li>
<li>glicemia di 200 mg/dL o più in qualsiasi momento, con i sintomi tipici dell’iperglicemia o una crisi iperglicemica.</li>
</ul>
<p>Senza un’iperglicemia evidente servono due risultati alterati, sullo stesso campione o in due prelievi diversi.</p>
<p><b>Prediabete</b>: glicemia a digiuno 100–125 mg/dL, oppure glicemia 140–199 mg/dL 2 ore dopo il carico, oppure HbA1c 5,7–6,4 %.</p>''',
     fonte=['American Diabetes Association Professional Practice Committee. 2. Diagnosis and classification of diabetes: Standards of Care in Diabetes—2025. Diabetes Care. 2025;48(Suppl 1):S27–S49.']),

dict(id='sindrome-metabolica', titolo='Sindrome metabolica', sotto='I criteri armonizzati del 2009',
     parole='sindrome metabolica circonferenza vita trigliceridi hdl pressione glicemia obesita',
     corpo='''<p>Almeno 3 di questi 5:</p>
<ul>
<li>circonferenza della vita aumentata, con soglie che cambiano con la popolazione (in Europa almeno 94 cm nei maschi e 80 cm nelle femmine per l’IDF; 102 e 88 cm per AHA e NHLBI);</li>
<li>trigliceridi di 150 mg/dL o più, o terapia per abbassarli;</li>
<li>colesterolo HDL sotto 40 mg/dL nei maschi e sotto 50 nelle femmine, o terapia;</li>
<li>pressione di 130/85 mmHg o più (basta la sistolica o la diastolica), o terapia antipertensiva;</li>
<li>glicemia a digiuno di 100 mg/dL o più, o terapia.</li>
</ul>''',
     fonte=['Alberti KGMM, Eckel RH, Grundy SM, et al. Harmonizing the metabolic syndrome: a joint interim statement of the IDF Task Force on Epidemiology and Prevention; NHLBI; AHA; World Heart Federation; International Atherosclerosis Society; and International Association for the Study of Obesity. Circulation. 2009;120(16):1640–5.']),

dict(id='ipertensione', titolo='Ipertensione arteriosa', sotto='Le classi della pressione misurata in ambulatorio (ESH 2023) e le soglie fuori dall’ambulatorio',
     parole='ipertensione pressione arteriosa esh esc classi grado holter domicilio',
     corpo='''<div class="tb-scorri"><table class="tb-tab"><thead><tr><th scope="col">Classe (ESH 2023)</th><th scope="col">Sistolica</th><th scope="col"></th><th scope="col">Diastolica</th></tr></thead><tbody>
<tr><th scope="row">Ottimale</th><td>&lt; 120</td><td>e</td><td>&lt; 80</td></tr>
<tr><th scope="row">Normale</th><td>120–129</td><td>e/o</td><td>80–84</td></tr>
<tr><th scope="row">Normale-alta</th><td>130–139</td><td>e/o</td><td>85–89</td></tr>
<tr><th scope="row">Ipertensione di grado 1</th><td>140–159</td><td>e/o</td><td>90–99</td></tr>
<tr><th scope="row">Ipertensione di grado 2</th><td>160–179</td><td>e/o</td><td>100–109</td></tr>
<tr><th scope="row">Ipertensione di grado 3</th><td>≥ 180</td><td>e/o</td><td>≥ 110</td></tr>
<tr><th scope="row">Ipertensione sistolica isolata</th><td>≥ 140</td><td>e</td><td>&lt; 90</td></tr>
</tbody></table></div>
<p>Valori in mmHg. Le linee guida ESC 2024 usano tre categorie: pressione non elevata sotto 120/70, elevata 120–139/70–89, ipertensione da 140/90 in su.</p>
<p>Fuori dall’ambulatorio le soglie sono più basse: a domicilio 135/85; con il monitoraggio delle 24 ore 130/80 sulla media delle 24 ore, 135/85 di giorno e 120/70 di notte.</p>''',
     fonte=['Mancia G, Kreutz R, Brunström M, et al. 2023 ESH Guidelines for the management of arterial hypertension. J Hypertens. 2023;41(12):1874–2071.',
            'McEvoy JW, McCarthy CP, Bruno RM, et al. 2024 ESC Guidelines for the management of elevated blood pressure and hypertension. Eur Heart J. 2024;45(38):3912–4018.']),

dict(id='ortostatica', titolo='Ipotensione ortostatica', sotto='Quando il calo della pressione in piedi è patologico',
     parole='ipotensione ortostatica pressione in piedi sincope tilt',
     corpo='''<p>Calo della pressione <b>sistolica di almeno 20 mmHg</b> o della <b>diastolica di almeno 10 mmHg</b> entro 3 minuti dal passaggio in piedi (o sul lettino inclinato di almeno 60°).</p>
<p>Con l’ipertensione in posizione supina si considera un calo della sistolica di almeno 30 mmHg. La pressione si misura dopo qualche minuto sdraiati, poi in piedi a 1 e 3 minuti.</p>''',
     fonte=['Freeman R, Wieling W, Axelrod FB, et al. Consensus statement on the definition of orthostatic hypotension, neurally mediated syncope and the postural tachycardia syndrome. Clin Auton Res. 2011;21(2):69–72.']),

dict(id='nyha', titolo='Classi NYHA', sotto='Quanto lo scompenso limita la vita di tutti i giorni',
     parole='nyha scompenso cardiaco classi funzionali dispnea',
     corpo='''<div class="tb-scorri"><table class="tb-tab"><thead><tr><th scope="col">Classe</th><th scope="col">Che cosa vuol dire</th></tr></thead><tbody>
<tr><th scope="row">I</th><td>Nessuna limitazione: l’attività fisica abituale non causa affanno, stanchezza o palpitazioni.</td></tr>
<tr><th scope="row">II</th><td>Lieve limitazione: a riposo sta bene, l’attività abituale causa sintomi.</td></tr>
<tr><th scope="row">III</th><td>Limitazione marcata: a riposo sta bene, un’attività più leggera di quella abituale causa sintomi.</td></tr>
<tr><th scope="row">IV</th><td>Sintomi anche a riposo, che peggiorano con qualsiasi attività.</td></tr>
</tbody></table></div>''',
     fonte=['The Criteria Committee of the New York Heart Association. Nomenclature and Criteria for Diagnosis of Diseases of the Heart and Great Vessels. 9ª ed. Boston: Little, Brown & Co; 1994.']),

dict(id='framingham', titolo='Scompenso cardiaco: criteri di Framingham', sotto='La diagnosi clinica classica di scompenso',
     parole='framingham scompenso cardiaco insufficienza cardiaca criteri maggiori minori',
     corpo='''<p>Scompenso se ci sono <b>2 criteri maggiori</b>, oppure <b>1 maggiore e 2 minori</b>. I minori contano solo se non si spiegano con un’altra malattia.</p>
<h3>Maggiori</h3>
<ul>
<li>Dispnea parossistica notturna o ortopnea</li>
<li>Turgore delle giugulari</li>
<li>Rantoli</li>
<li>Cardiomegalia alla radiografia</li>
<li>Edema polmonare acuto</li>
<li>Terzo tono (galoppo)</li>
<li>Pressione venosa oltre 16 cmH₂O</li>
<li>Tempo di circolo di 25 secondi o più</li>
<li>Reflusso epatogiugulare</li>
<li>Calo di peso di almeno 4,5 kg in 5 giorni con la terapia dello scompenso (vale come maggiore o come minore)</li>
</ul>
<h3>Minori</h3>
<ul>
<li>Edema bilaterale delle caviglie</li>
<li>Tosse notturna</li>
<li>Dispnea per sforzi abituali</li>
<li>Epatomegalia</li>
<li>Versamento pleurico</li>
<li>Capacità vitale ridotta di un terzo rispetto al massimo</li>
<li>Frequenza cardiaca di 120 al minuto o più</li>
</ul>
<p>Oggi le linee guida ESC fanno la diagnosi con sintomi e segni, peptidi natriuretici ed ecocardiogramma; i criteri di Framingham restano utili al letto.</p>''',
     fonte=['McKee PA, Castelli WP, McNamara PM, Kannel WB. The natural history of congestive heart failure: the Framingham study. N Engl J Med. 1971;285(26):1441–6.']),

dict(id='light', titolo='Criteri di Light', sotto='Versamento pleurico: essudato o trasudato?',
     parole='light versamento pleurico essudato trasudato toracentesi ldh proteine',
     corpo='''<p>Il versamento è un <b>essudato</b> se c’è almeno uno di questi:</p>
<ul>
<li>proteine del liquido pleurico / proteine del siero oltre 0,5;</li>
<li>LDH del liquido pleurico / LDH del siero oltre 0,6;</li>
<li>LDH del liquido pleurico oltre i 2/3 del limite superiore normale dell’LDH nel siero.</li>
</ul>
<p>Se non ce n’è nessuno, è un <b>trasudato</b> (scompenso, cirrosi, sindrome nefrosica). Con i diuretici i criteri possono far sembrare essudato un trasudato: in quel caso aiuta la differenza fra albumina del siero e del liquido, che nei trasudati supera 1,2 g/dL.</p>''',
     fonte=['Light RW, Macgregor MI, Luchsinger PC, Ball WC Jr. Pleural effusions: the diagnostic separation of transudates and exudates. Ann Intern Med. 1972;77(4):507–13.']),

dict(id='ards', titolo='ARDS (definizione di Berlino)', sotto='Sindrome da distress respiratorio acuto',
     parole='ards distress respiratorio berlino pf peep edema polmonare',
     corpo='''<ul>
<li><b>Tempi</b>: entro una settimana da un danno noto, o da sintomi respiratori nuovi o che peggiorano.</li>
<li><b>Imaging del torace</b>: opacità bilaterali, non spiegate del tutto da versamenti, atelettasie o noduli.</li>
<li><b>Origine dell’edema</b>: insufficienza respiratoria non spiegata del tutto da scompenso cardiaco o da troppi liquidi. Se non c’è un fattore di rischio evidente serve una valutazione oggettiva, per esempio l’ecocardiogramma.</li>
<li><b>Ossigenazione</b>, con una PEEP o CPAP di almeno 5 cmH₂O: lieve con <a href="rapporto-pf.html">P/F</a> 201–300 mmHg, moderata 101–200, grave 100 o meno.</li>
</ul>
<p>La definizione globale del 2024 la estende ai pazienti con ossigeno ad alti flussi e accetta il rapporto SpO₂/FiO₂.</p>''',
     fonte=['ARDS Definition Task Force; Ranieri VM, Rubenfeld GD, Thompson BT, et al. Acute respiratory distress syndrome: the Berlin Definition. JAMA. 2012;307(23):2526–33.',
            'Matthay MA, Arabi Y, Arroliga AC, et al. A new global definition of acute respiratory distress syndrome. Am J Respir Crit Care Med. 2024;209(1):37–47.']),

dict(id='bpco', titolo='BPCO: spirometria e classi GOLD', sotto='La diagnosi spirometrica e la gravità dell’ostruzione',
     parole='bpco gold spirometria fev1 vems cvf fvc tiffeneau ostruzione',
     corpo='''<p>La diagnosi richiede la spirometria: rapporto <b>FEV₁/FVC sotto 0,70 dopo il broncodilatatore</b>, in una persona con sintomi o esposizione ai fattori di rischio (fumo prima di tutto).</p>
<div class="tb-scorri"><table class="tb-tab"><thead><tr><th scope="col">Classe</th><th scope="col">Ostruzione</th><th scope="col">FEV₁ (% del teorico)</th></tr></thead><tbody>
<tr><th scope="row">GOLD 1</th><td>Lieve</td><td>≥ 80 %</td></tr>
<tr><th scope="row">GOLD 2</th><td>Moderata</td><td>50–79 %</td></tr>
<tr><th scope="row">GOLD 3</th><td>Grave</td><td>30–49 %</td></tr>
<tr><th scope="row">GOLD 4</th><td>Molto grave</td><td>&lt; 30 %</td></tr>
</tbody></table></div>
<p>Per la terapia si usano i gruppi A, B ed E: E con almeno 2 riacutizzazioni moderate, o almeno una con ricovero, nell’ultimo anno; altrimenti A con pochi sintomi (mMRC 0–1 e CAT sotto 10) e B con più sintomi (mMRC 2 o più, o CAT 10 o più).</p>''',
     fonte=['Global Initiative for Chronic Obstructive Lung Disease (GOLD). Global Strategy for the Prevention, Diagnosis and Management of COPD. Rapporto aggiornato ogni anno; gruppi A, B ed E dal 2023.']),

dict(id='pancreatite', titolo='Pancreatite acuta (Atlanta 2012)', sotto='Diagnosi e gravità',
     parole='pancreatite acuta atlanta lipasi amilasi gravita insufficienza organo',
     corpo='''<p>Diagnosi con almeno <b>2 di questi 3</b>:</p>
<ul>
<li>dolore addominale tipico: epigastrico, a esordio acuto, persistente e forte, spesso irradiato al dorso;</li>
<li>lipasi (o amilasi) oltre 3 volte il limite superiore;</li>
<li>quadro tipico alla TC con contrasto, alla risonanza o all’ecografia.</li>
</ul>
<h3>Gravità</h3>
<ul>
<li><b>Lieve</b>: nessuna insufficienza d’organo e nessuna complicanza locale o sistemica.</li>
<li><b>Moderatamente grave</b>: insufficienza d’organo che si risolve entro 48 ore, e/o complicanze locali o sistemiche senza insufficienza d’organo persistente.</li>
<li><b>Grave</b>: insufficienza d’organo che dura più di 48 ore, di uno o più organi.</li>
</ul>
<p>L’insufficienza d’organo (respiro, rene, circolo) si misura con il punteggio di Marshall modificato: 2 punti o più in un organo.</p>''',
     fonte=['Banks PA, Bollen TL, Dervenis C, et al. Classification of acute pancreatitis—2012: revision of the Atlanta classification and definitions by international consensus. Gut. 2013;62(1):102–11.']),

dict(id='ranson', titolo='Criteri di Ranson', sotto='Prognosi della pancreatite acuta non biliare',
     parole='ranson pancreatite acuta prognosi gravita',
     corpo='''<div class="tb-doppia">
<div><h3>All’ingresso</h3>
<ul>
<li>Età oltre 55 anni</li>
<li>Globuli bianchi oltre 16.000/µL</li>
<li>Glicemia oltre 200 mg/dL</li>
<li>LDH oltre 350 U/L</li>
<li>AST oltre 250 U/L</li>
</ul></div>
<div><h3>Nelle prime 48 ore</h3>
<ul>
<li>Calo dell’ematocrito di oltre 10 punti</li>
<li>Aumento del BUN di oltre 5 mg/dL</li>
<li>Calcio sotto 8 mg/dL</li>
<li>PaO₂ sotto 60 mmHg</li>
<li>Deficit di basi oltre 4 mEq/L</li>
<li>Sequestro di liquidi oltre 6 litri</li>
</ul></div>
</div>
<p>Con <b>3 criteri o più</b> la pancreatite è grave, e la mortalità sale con il numero dei criteri. Per la pancreatite biliare le soglie sono un po’ diverse (Ranson, 1982). Il punteggio si completa solo dopo 48 ore: oggi per la gravità si usa soprattutto la classificazione di Atlanta.</p>''',
     fonte=['Ranson JH, Rifkind KM, Roses DF, Fink SD, Eng K, Spencer FC. Prognostic signs and the role of operative management in acute pancreatitis. Surg Gynecol Obstet. 1974;139(1):69–81.']),

dict(id='roma-iv', titolo='Intestino irritabile (Roma IV)', sotto='Sindrome dell’intestino irritabile',
     parole='intestino irritabile ibs colon irritabile roma iv dolore addominale bristol',
     corpo='''<p>Dolore addominale ricorrente, in media <b>almeno un giorno alla settimana negli ultimi 3 mesi</b>, con almeno 2 di queste caratteristiche:</p>
<ul>
<li>è legato all’evacuazione;</li>
<li>si accompagna a un cambiamento della frequenza delle evacuazioni;</li>
<li>si accompagna a un cambiamento della forma delle feci.</li>
</ul>
<p>I criteri devono esserci negli ultimi 3 mesi, con sintomi iniziati almeno 6 mesi prima della diagnosi. In base alle feci (scala di Bristol) si distingue la forma con stipsi, con diarrea, mista o non classificabile. Prima vanno esclusi i segni d’allarme: sangue nelle feci, calo di peso, anemia, esordio dopo i 50 anni, familiarità per tumore del colon.</p>''',
     fonte=['Lacy BE, Mearin F, Chang L, et al. Bowel disorders. Gastroenterology. 2016;150(6):1393–407.']),

dict(id='cam', titolo='Delirium: Confusion Assessment Method (CAM)', sotto='Riconoscere il delirium al letto',
     parole='delirium cam confusione stato confusionale acuto attenzione',
     corpo='''<p>Delirium se ci sono <b>1 e 2</b>, più <b>3 oppure 4</b>:</p>
<ol>
<li>esordio acuto e andamento fluttuante;</li>
<li>disattenzione: fa fatica a seguire il discorso, si distrae facilmente;</li>
<li>pensiero disorganizzato: discorso incoerente, idee che saltano;</li>
<li>livello di coscienza alterato: iperallerta, sonnolenza, stupore o coma.</li>
</ol>
<p>In Italia si usa spesso anche il 4AT, più rapido e senza addestramento.</p>''',
     fonte=['Inouye SK, van Dyck CH, Alessi CA, Balkin S, Siegal AP, Horwitz RI. Clarifying confusion: the confusion assessment method. A new method for detection of delirium. Ann Intern Med. 1990;113(12):941–8.']),

dict(id='anemia', titolo='Anemia (OMS)', sotto='Le soglie dell’emoglobina negli adulti',
     parole='anemia emoglobina hb oms microcitica macrocitica mcv',
     corpo='''<div class="tb-scorri"><table class="tb-tab"><thead><tr><th scope="col">Chi</th><th scope="col">Anemia se Hb sotto</th></tr></thead><tbody>
<tr><th scope="row">Maschi, dai 15 anni</th><td>13 g/dL</td></tr>
<tr><th scope="row">Femmine non in gravidanza, dai 15 anni</th><td>12 g/dL</td></tr>
<tr><th scope="row">Gravidanza</th><td>11 g/dL nel primo e nel terzo trimestre, 10,5 nel secondo</td></tr>
</tbody></table></div>
<p>Nei bambini le soglie cambiano con l’età. Con il volume dei globuli rossi l’anemia si divide in microcitica (MCV sotto 80 fL), normocitica (80–100) e macrocitica (oltre 100).</p>''',
     fonte=['World Health Organization. Guideline on haemoglobin cutoffs to define anaemia in individuals and populations. Geneva: WHO; 2024.']),
]

# i nomi brevi, per l'indice in cima alla pagina dei criteri
BREVI = {
    'sepsi': 'Sepsi e SOFA', 'sirs': 'SIRS', 'aki': 'Danno renale acuto', 'mrc': 'Malattia renale cronica',
    'nefrosica': 'Sindrome nefrosica', 'diabete': 'Diabete', 'sindrome-metabolica': 'Sindrome metabolica',
    'ipertensione': 'Ipertensione', 'ortostatica': 'Ipotensione ortostatica', 'nyha': 'Classi NYHA',
    'framingham': 'Framingham', 'light': 'Light', 'ards': 'ARDS', 'bpco': 'BPCO', 'pancreatite': 'Pancreatite acuta',
    'ranson': 'Ranson', 'roma-iv': 'Roma IV', 'cam': 'Delirium (CAM)', 'anemia': 'Anemia',
}
