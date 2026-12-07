/* Cortex · ambulatorio-pazienti.js — i pazienti dell'Ambulatorio (li legge ambulatorio.js). Ognuno ha le malattie di un corso di Cortex. */
window.CortexPazienti = [
{
  id: 'sideropenica', c: 'ematologia', cap: 'Metabolismo del ferro e anemia sideropenica',
  nome: 'Valentina Greco', s: 'f', eta: 38, segni: ['pallore'], espr: 'neutro',
  motivo: 'Sono sempre stanca, ma stanca davvero: arrivo a sera senza forze e salendo le scale mi manca il fiato. All\'inizio davo la colpa al lavoro, ma va avanti così da mesi.',
  sint: 'Astenia e dispnea da sforzo da alcuni mesi',
  anam: [
    ['P', 'Da qualche mese mi viene una voglia strana di masticare il ghiaccio, lo so che è assurdo. I capelli cadono più del solito e ogni tanto ho un po\' di batticuore.', 'Pica (pagofagia); caduta dei capelli; cardiopalmo occasionale'],
    ['G', 'Il ciclo è regolare ma da un anno è molto abbondante: dura sette giorni, uso gli assorbenti notturni anche di giorno e a volte ci sono dei coaguli. Ho due figli.', 'Menometrorragie da circa un anno (7 giorni, coaguli); 2 gravidanze'],
    ['R', 'Niente di particolare. Un\'ecografia di due anni fa diceva che ho un piccolo fibroma all\'utero.', 'Fibroma uterino noto (ecografia di 2 anni fa)'],
    ['F', 'Mia madre ha avuto un tumore al seno a sessant\'anni, ora sta bene.', 'Madre con carcinoma mammario a 60 anni'],
    ['S', 'Faccio l\'insegnante. Non fumo, non bevo. Da tre anni sono vegetariana.', 'Insegnante; non fuma né beve; dieta vegetariana da 3 anni'],
    ['D', 'Solo un antinfiammatorio quando ho i dolori del ciclo. Allergie nessuna.', 'FANS al bisogno per dismenorrea; nessuna allergia']
  ],
  pv: { pa: '108/68', fc: 98, fr: 16, sat: 99, t: 36.4, kg: 58, cm: 166 },
  gen: '+Pallida, un po\' affaticata; vigile e orientata.',
  eo: {
    occhi: '*Congiuntive pallide; sclere bianche, nessun ittero.',
    'mani-isp': '*Unghie fragili e appiattite, alcune incurvate a cucchiaio (coilonichia).',
    faringe: '+Ragadi agli angoli della bocca (cheilite angolare) e lingua un po\' liscia.',
    cuore: '*Toni validi, frequenti; soffio sistolico dolce 1/6 su tutto il precordio, che non si irradia.',
    milza: 'Milza non palpabile.',
    'linfo-collo': 'Nessuna linfoadenomegalia.',
    ginecologica: '+Utero un po\' aumentato di volume, a superficie irregolare, mobile e non dolente; annessi liberi.'
  },
  dx: ['Anemia sideropenica da perdite mestruali abbondanti', '~Anemia da carenza di vitamina B12', 'Ipotiroidismo', 'Talassemia minor', 'Sindrome da stanchezza cronica'],
  es: ['+Emocromo con indici eritrocitari (MCV, RDW) e reticolociti', '+Ferritina, sideremia e transferrina', '+Ecografia pelvica transvaginale', 'Biopsia osteomidollare', 'Elettroforesi dell\'emoglobina', 'TC total body', 'Test di Coombs diretto'],
  tx: ['Ferro per bocca (per esempio solfato ferroso a giorni alterni) per alcuni mesi, fino a ricostituire le scorte; visita ginecologica per curare le perdite', 'Trasfusione di globuli rossi', 'Vitamina B12 intramuscolo', 'Ferro per bocca per due settimane e poi basta'],
  why: 'Stanchezza, fiato corto da sforzo, cardiopalmo e un soffio sistolico «funzionale» sono i segni dell\'anemia; pica, unghie a cucchiaio, cheilite angolare e capelli che cadono indicano la carenza di ferro. La causa più probabile in una donna in età fertile sono le mestruazioni abbondanti, qui da un fibroma; la dieta vegetariana fa la sua parte. L\'emocromo mostrerà un\'anemia microcitica, la ferritina bassa conferma la sideropenia; l\'ecografia pelvica studia il fibroma. Il ferro per bocca va preso per mesi, non per settimane: l\'emoglobina risale presto, le scorte molto più lentamente.'
},
{
  id: 'hodgkin', c: 'ematologia', cap: 'Linfoma di Hodgkin: clinica e terapia',
  nome: 'Matteo Russo', s: 'm', eta: 24, segni: ['linfonodo'], espr: 'ansia',
  motivo: 'Mi è venuto un bozzo sul collo, qui a destra. Non fa male, ma non va via: c\'è da almeno un mese e mi sembra che stia crescendo.',
  sint: 'Tumefazione laterocervicale destra non dolente da oltre un mese',
  anam: [
    ['P', 'Di notte sudo tantissimo, devo cambiare la maglietta. Ogni tanto la sera ho la febbre, 38 o poco più. Ho perso cinque chili senza dieta. E mi prude tutto il corpo.', 'Sudorazioni notturne, febbricola serale, calo di 5 kg in 2 mesi (sintomi B); prurito diffuso'],
    ['V', 'Viaggi no, e nessuno attorno a me è malato. Ho fatto un controllo dal dentista ed era tutto a posto.', 'Nessun viaggio né contatto con malati; nessun focolaio dentario'],
    ['R', 'Mai avuto niente. La mononucleosi da ragazzo, a sedici anni.', 'Mononucleosi a 16 anni'],
    ['F', 'Nessuno ha avuto tumori, per quanto ne so.', 'Familiarità negativa per neoplasie'],
    ['S', 'Studio ingegneria e lavoro in un pub il fine settimana. Non fumo. Una cosa strana: se bevo una birra mi fa male il collo, proprio dove c\'è il bozzo.', 'Studente; non fuma; dolore ai linfonodi dopo l\'alcol'],
    ['D', 'Nessun farmaco. Allergie nessuna.', 'Nessuna terapia; nessuna allergia']
  ],
  pv: { pa: '118/72', fc: 88, fr: 14, sat: 99, t: 37.6, kg: 68, cm: 180 },
  gen: '+Vigile e orientato, un po\' magro; cute con lesioni da grattamento sugli avambracci.',
  eo: {
    'linfo-collo': '*Linfonodi laterocervicali destri e sovraclaveari aumentati, il più grande di 3 cm: duri-elastici («gommosi»), non dolenti, poco mobili, riuniti in un pacchetto.',
    ascelle: '+Un linfonodo ascellare destro di 1,5 cm, elastico e non dolente.',
    milza: 'Milza non palpabile.',
    fegato: 'Fegato non palpabile.',
    faringe: 'Faringe e tonsille nella norma: nessuna infezione che spieghi i linfonodi.',
    'cute-isp': '+Escoriazioni da grattamento sugli avambracci e sulle gambe, senza altre lesioni.',
    polmoni: 'Murmure vescicolare normale.'
  },
  dx: ['Linfoma di Hodgkin', 'Linfoadenite reattiva a un\'infezione delle vie aeree', '~Linfoma non Hodgkin', 'Tubercolosi linfonodale', 'Cisti branchiale'],
  es: ['+Biopsia escissionale del linfonodo con esame istologico', '+Emocromo con formula, VES, LDH, funzione epatica e renale', '+TC del collo, del torace e dell\'addome (poi PET-TC per la stadiazione)', 'Agoaspirato del linfonodo come unico esame', 'Tampone faringeo', 'Ripetere l\'ecografia fra sei mesi', 'Marcatori tumorali CEA e CA 19-9'],
  tx: ['Invio urgente in ematologia: dopo la diagnosi istologica e la stadiazione, chemioterapia (schema ABVD) con eventuale radioterapia', 'Antibiotico per dieci giorni e poi rivalutare il linfonodo', 'Cortisone per bocca per ridurre il linfonodo', 'Asportazione chirurgica del linfonodo e nessun\'altra terapia'],
  why: 'Un linfonodo che non regredisce dopo quattro settimane, duro-elastico, non dolente e in sede sovraclaveare, in un giovane con febbre, sudorazioni notturne e calo di peso (i sintomi B) va considerato un linfoma fino a prova contraria. Prurito e dolore ai linfonodi dopo l\'alcol sono classici del linfoma di Hodgkin, che ha un picco proprio fra i 20 e i 30 anni. La diagnosi è istologica, sul linfonodo intero (le cellule di Reed-Sternberg vanno viste nella loro architettura: l\'agoaspirato non basta). Seguono la stadiazione con TC e PET e la chemioterapia ABVD, spesso con radioterapia: è uno dei tumori più curabili.'
},
{
  id: 'basedow', c: 'endocrinologia', cap: 'Tireotossicosi, ipertiroidismo e morbo di Basedow',
  nome: 'Sara Colombo', s: 'f', eta: 31, segni: ['esoftalmo', 'gozzo', 'tremore'], espr: 'ansia',
  motivo: 'Non mi riconosco più: ho sempre il cuore a mille, sono agitata e dormo male. Mangio più di prima e ho perso sei chili. E mi dicono che ho lo sguardo strano, come spaventato.',
  sint: 'Cardiopalmo, irrequietezza, insonnia e calo di 6 kg con appetito aumentato',
  anam: [
    ['P', 'È cominciato tre mesi fa. Sento sempre caldo, anche quando gli altri hanno freddo, e sudo tanto. Vado in bagno più spesso, le feci sono molli. Mi tremano le mani: non riesco più a mettere il rossetto.', 'Esordio 3 mesi fa; intolleranza al caldo, sudorazione, alvo frequente, tremore delle mani'],
    ['R', 'Niente, sono sempre stata bene.', 'Anamnesi patologica remota negativa'],
    ['F', 'Mia zia ha l\'ipotiroidismo e prende una pastiglia per la tiroide. Mia sorella ha la vitiligine.', 'Zia con ipotiroidismo; sorella con vitiligine (autoimmunità in famiglia)'],
    ['S', 'Faccio la grafica. Fumo un pacchetto al giorno, lo so che devo smettere. Bevo caffè, forse troppo.', 'Grafica; fumatrice (20 sigarette al giorno); molto caffè'],
    ['G', 'Il ciclo è diventato scarso, a volte salta un mese. Non sono incinta, ho fatto il test.', 'Oligomenorrea recente; test di gravidanza negativo'],
    ['D', 'Nessun farmaco, a parte la pillola. Allergie nessuna.', 'Estroprogestinico; nessuna allergia']
  ],
  pv: { pa: '142/62', fc: 118, fr: 18, sat: 99, t: 37.4, kg: 54, cm: 167 },
  gen: '+Irrequieta, parla velocemente; cute calda, umida e vellutata.',
  eo: {
    viso: '*Sguardo fisso e «spaventato», con esoftalmo bilaterale; la palpebra superiore resta indietro quando guarda in basso (segno di von Graefe).',
    tiroide: '*Tiroide aumentata di volume in modo diffuso e simmetrico (gozzo), morbida, non dolente, senza noduli; si sente un fremito.',
    carotidi: '+Soffio continuo sulla tiroide, non sulle carotidi: la ghiandola è molto vascolarizzata.',
    tremore: '*Tremore fine e rapido delle mani tese.',
    cuore: '*Tachicardia ritmica a 118 battiti, toni vivaci; soffio sistolico 1/6 da ipercinesi.',
    'rot-inf': '+Riflessi rotulei e achillei vivaci, con rilasciamento rapido.',
    motilita: 'Motilità oculare conservata, nessuna diplopia.',
    'gambe-isp': 'Nessun mixedema pretibiale.'
  },
  dx: ['Morbo di Basedow-Graves', 'Disturbo d\'ansia generalizzato', '~Tiroidite subacuta di De Quervain', 'Gozzo multinodulare tossico', 'Feocromocitoma'],
  es: ['+TSH, FT4 e FT3', '+Anticorpi anti-recettore del TSH (TRAb)', '+Ecografia tiroidea con color-Doppler', 'Agoaspirato della tiroide', 'Catecolamine nelle urine', 'TC del collo con mezzo di contrasto iodato', 'Cortisolo libero urinario'],
  tx: ['Metimazolo (tionamide) e un beta-bloccante (propranololo) per i sintomi; smettere di fumare, che peggiora l\'oftalmopatia', 'Levotiroxina', 'Benzodiazepine e psicoterapia', 'Cortisone ad alte dosi per bocca'],
  why: 'Tachicardia, calo di peso con appetito aumentato, intolleranza al caldo, tremore fine e iperreflessia raccontano una tireotossicosi. Gozzo diffuso con soffio (ghiandola iperfunzionante e molto vascolarizzata) ed esoftalmo indicano il morbo di Basedow, una malattia autoimmune: gli anticorpi stimolano il recettore del TSH. Gli esami attesi: TSH soppresso con FT4 e FT3 alti, TRAb positivi, ecografia con tiroide iperecogena e vascolarizzata. Si cura con il metimazolo e un beta-bloccante per i sintomi; il fumo peggiora l\'oftalmopatia e va tolto.'
},
{
  id: 'diabete', c: 'endocrinologia', cap: 'Diabete di tipo 2',
  nome: 'Franco De Luca', s: 'm', eta: 56, segni: ['obeso'], espr: 'neutro',
  motivo: 'Mia moglie mi ha mandato qui perché ho sempre sete: bevo tre litri d\'acqua al giorno e mi alzo due o tre volte a notte per fare pipì. E da un po\' vedo sfocato quando guardo la televisione.',
  sint: 'Polidipsia, poliuria con nicturia e visione offuscata',
  anam: [
    ['P', 'Va avanti da qualche mese. Mi sento stanco, e ho perso un paio di chili senza volerlo. Di sera, a letto, sento formicolare la pianta dei piedi, come se camminassi sulla sabbia.', 'Da alcuni mesi astenia, lieve calo ponderale; parestesie plantari notturne'],
    ['R', 'Ho la pressione un po\' alta, ma le pastiglie non le prendo. Il medico di prima mi aveva detto che avevo la glicemia «al limite».', 'Ipertensione non trattata; pregressa alterata glicemia a digiuno'],
    ['F', 'Mio padre aveva il diabete e ha avuto un infarto a sessantadue anni. Anche mia sorella ha il diabete.', 'Padre diabetico, IMA a 62 anni; sorella diabetica'],
    ['S', 'Lavoro in banca, sto seduto tutto il giorno. Movimento zero. Mangio fuori, molta pasta e dolci. Fumo mezzo pacchetto. Un paio di birre la sera.', 'Impiegato sedentario; dieta ricca di carboidrati; fumatore (10 sigarette al giorno); alcol moderato'],
    ['D', 'Nessun farmaco. Allergie no. Ah, ultimamente ho avuto due volte un\'infezione da funghi, là sotto.', 'Nessuna terapia; recenti balanopostiti micotiche ricorrenti']
  ],
  pv: { pa: '148/92', fc: 82, fr: 14, sat: 98, t: 36.6, kg: 102, cm: 176 },
  gen: '+Obesità addominale (circonferenza vita 112 cm); vigile e orientato, in buone condizioni.',
  eo: {
    'cute-isp': '*Acanthosis nigricans: cute ispessita, vellutata e scura sulla nuca e nelle ascelle.',
    'sens-inf': '*Sensibilità vibratoria ridotta alle dita dei piedi; il monofilamento non viene sentito in tre punti su dieci per piede.',
    'rot-inf': '*Riflessi achillei assenti bilateralmente, rotulei presenti.',
    piedi: '+Cute dei piedi secca, con un\'ipercheratosi sotto il primo metatarso destro; nessuna ulcera.',
    'polsi-inf': 'Polsi pedidi e tibiali posteriori presenti.',
    fondo: '+Qualche microaneurisma e piccole emorragie puntiformi in entrambi gli occhi: retinopatia iniziale.',
    'addome-isp': '+Addome globoso per adiposità, nessuna stria rubra.'
  },
  dx: ['Diabete mellito di tipo 2 con neuropatia periferica', 'Diabete mellito di tipo 1', 'Diabete insipido', '~Sindrome metabolica senza diabete', 'Sindrome di Cushing'],
  es: ['+Glicemia a digiuno e emoglobina glicata (HbA1c)', '+Profilo lipidico, creatinina con filtrato glomerulare e albuminuria', '+Visita oculistica con fondo dell\'occhio', '+ECG', 'Curva da carico orale di glucosio', 'Peptide C e anticorpi anti-GAD', 'Cortisolo libero urinario'],
  tx: ['Dieta, attività fisica e calo di peso; metformina, con un farmaco che protegge cuore e reni (gliflozina o agonista del GLP-1); trattare pressione e colesterolo; smettere di fumare; cura dei piedi', 'Insulina basale da subito per tutta la vita', 'Solo dieta, e ricontrollo della glicemia fra un anno', 'Sulfanilurea ad alte dosi come unico farmaco'],
  why: 'Poliuria, polidipsia, calo di peso e infezioni micotiche ricorrenti in un uomo obeso e sedentario, con familiarità e ipertensione, sono il ritratto del diabete di tipo 2; l\'acanthosis nigricans rivela l\'insulino-resistenza. Formicolii ai piedi, sensibilità vibratoria ridotta e achillei assenti mostrano che la neuropatia è già presente, come spesso accade alla diagnosi: il diabete di tipo 2 lavora in silenzio per anni. Con i sintomi, una glicemia ≥ 200 mg/dl o una HbA1c ≥ 6,5% confermano la diagnosi, senza bisogno della curva da carico; fondo dell\'occhio, albuminuria, lipidi ed ECG cercano le complicanze. La terapia: stile di vita, metformina e un farmaco con benefici su cuore e reni.'
},
{
  id: 'monossido', c: 'farmacologia', cap: 'Intossicazione da monossido di carbonio',
  nome: 'Paolo Marchetti', s: 'm', eta: 48, look: { barba: 'corta' }, espr: 'dolore',
  motivo: 'Ho un mal di testa che non mi passa da tre giorni, con nausea e un senso di sbandamento. La cosa strana è che ce l\'hanno anche mia moglie e mia figlia, e quando siamo fuori casa va meglio.',
  sint: 'Cefalea, nausea e vertigini da 3 giorni, presenti anche nei familiari conviventi',
  anam: [
    ['P', 'Il mal di testa è sordo, a casco, peggio la mattina appena svegli. Ieri sera mi sono sentito confuso, non trovavo le parole. Il gatto dorme tutto il giorno, sembra stordito anche lui.', 'Cefalea gravativa a casco, peggiore al risveglio; episodio di confusione; anche l\'animale domestico letargico'],
    ['V', 'Siamo in casa da quando ha cominciato a fare freddo. Da una settimana abbiamo riacceso la vecchia stufa a gas in cucina, e abbiamo sigillato le finestre per il freddo.', 'Stufa a gas riaccesa da una settimana in ambiente poco ventilato; sintomi in tutta la famiglia'],
    ['R', 'Sono sempre stato bene. Ho un po\' di pressione alta.', 'Ipertensione arteriosa'],
    ['S', 'Faccio il falegname. Non fumo, bevo un bicchiere di vino a cena.', 'Falegname; non fuma; alcol moderato'],
    ['D', 'Prendo l\'amlodipina per la pressione. Per il mal di testa ho preso il paracetamolo, ma niente. Allergie nessuna.', 'Amlodipina; paracetamolo inefficace; nessuna allergia']
  ],
  pv: { pa: '136/84', fc: 104, fr: 20, sat: 98, t: 36.7, kg: 80, cm: 178 },
  gen: '+Vigile ma un po\' rallentato nelle risposte; colorito roseo; il saturimetro segna 98%.',
  eo: {
    mentale: '*Lievemente confuso: sbaglia la data, ripete le domande, fatica a ricordare tre parole dopo cinque minuti.',
    coordinazione: '*Prova indice-naso un po\' incerta.',
    andatura: '*Andatura insicura, a base allargata; Romberg incerto.',
    cuore: '+Tachicardia ritmica, nessun soffio.',
    fondo: 'Papille a margini netti, nessun edema.',
    meningei: 'Nessuna rigidità nucale.',
    pupille: 'Pupille isocoriche e normoreagenti.'
  },
  dx: ['Intossicazione da monossido di carbonio', 'Cefalea tensiva', 'Gastroenterite virale familiare', 'Emorragia subaracnoidea', '~Intossicazione alimentare'],
  es: ['+Emogasanalisi con co-ossimetria: carbossiemoglobina (COHb)', '+ECG ed enzimi cardiaci (troponina)', 'Saturimetria da sola, già normale', 'TC dell\'encefalo per tutti e tre', 'Rachicentesi', 'Coprocoltura', 'Elettroencefalogramma'],
  tx: ['Ossigeno al 100% con maschera reservoir subito e invio in pronto soccorso con la famiglia; valutare l\'ossigenoterapia iperbarica per lui (confusione); arieggiare casa e far controllare la stufa', 'Paracetamolo e riposo a casa', 'Antiemetico e idratazione per bocca', 'Triptano per la cefalea'],
  why: 'Cefalea, nausea e vertigini in più persone che vivono insieme, che migliorano fuori casa e cominciano con la stufa riaccesa in un ambiente chiuso: è il quadro tipico dell\'intossicazione da monossido di carbonio, che si lega all\'emoglobina 200-250 volte più dell\'ossigeno. Il saturimetro inganna, perché non distingue la carbossiemoglobina dall\'ossiemoglobina: segna valori normali. Serve la co-ossimetria su un prelievo, e ECG e troponina per il danno al cuore. Si dà subito ossigeno al 100%; confusione e segni neurologici fanno considerare la camera iperbarica. La casa va arieggiata e la stufa controllata prima di rientrare.'
},
{
  id: 'warfarin', c: 'farmacologia', cap: 'Anticoagulanti: eparine, antagonisti della vitamina K e anticoagulanti diretti',
  nome: 'Rosa Fontana', s: 'f', eta: 79, segni: ['ematomi'], espr: 'ansia',
  motivo: 'Guardi qui: mi sono venuti dei lividi dappertutto, e non ho sbattuto da nessuna parte. Stamattina mi sanguinavano le gengive quando mi sono lavata i denti, e la pipì era un po\' rosata.',
  sint: 'Ecchimosi spontanee, gengivorragia ed ematuria da un giorno',
  anam: [
    ['P', 'I lividi sono comparsi negli ultimi tre giorni. Niente sangue nelle feci, che io sappia, e non ho mal di testa.', 'Ecchimosi da 3 giorni; nega melena e cefalea'],
    ['R', 'Ho la fibrillazione atriale da cinque anni e una valvola cardiaca meccanica: per quello prendo il Coumadin. Ho anche l\'artrosi.', 'Fibrillazione atriale; protesi valvolare mitralica meccanica; artrosi'],
    ['D', 'Il Coumadin, un quarto e mezzo a giorni alterni come dice il centro della coagulazione, la digossina e il pantoprazolo. La settimana scorsa avevo la cistite e mi hanno dato un antibiotico, il ciprofloxacina, per sette giorni. E per il ginocchio prendo l\'ibuprofene quasi tutti i giorni.', 'Warfarin (ultimo INR 2,8 tre settimane fa), digossina, pantoprazolo; ciprofloxacina per 7 giorni la scorsa settimana; ibuprofene quasi quotidiano'],
    ['S', 'Vivo da sola, cucino io. Ultimamente mangio poco, verdure quasi niente, non ho appetito.', 'Vive sola; ridotto introito alimentare e di verdure'],
    ['F', 'Niente di particolare.', 'Familiarità non rilevante']
  ],
  pv: { pa: '132/78', fc: 84, irr: 1, fr: 16, sat: 96, t: 36.4, kg: 61, cm: 158 },
  gen: 'Vigile e orientata, collaborante; nessun segno di shock.',
  eo: {
    'cute-isp': '*Ecchimosi di varie dimensioni sugli avambracci, sulle cosce e sul fianco destro, senza traumi; nessuna petecchia.',
    faringe: '*Gengive che sanguinano al minimo contatto; nessun sanguinamento in atto nel cavo orale.',
    cuore: '+Toni aritmici; click metallico di chiusura della protesi ben udibile.',
    polso: '+Polso aritmico, valido.',
    'addome-palp': 'Addome trattabile, non dolente; nessuna massa.',
    rettale: '+Ampolla con feci normocolorate, nessuna traccia di sangue: niente melena.',
    mentale: 'Vigile, orientata, nessun deficit: nessun segno di emorragia cerebrale.'
  },
  dx: ['Sovradosaggio da warfarin per interazione farmacologica (ciprofloxacina, FANS, poca vitamina K)', 'Porpora trombocitopenica immune', '~Leucemia acuta', 'Coagulazione intravascolare disseminata', 'Scorbuto'],
  es: ['+INR (tempo di protrombina)', '+Emocromo con piastrine', '+Esame delle urine', '+Funzione renale ed epatica', 'Biopsia osteomidollare', 'Dosaggio dei fattori della coagulazione uno per uno', 'TC dell\'encefalo senza sintomi neurologici'],
  tx: ['Sospendere per qualche giorno warfarin e ibuprofene, vitamina K per bocca a basse dosi, ricontrollare l\'INR fra 24-48 ore e riprendere a dose aggiustata; con un sanguinamento grave, invece, ricovero e complesso protrombinico', 'Raddoppiare la dose di warfarin', 'Sospendere il warfarin per sempre', 'Trasfusione di piastrine'],
  why: 'Ecchimosi spontanee, gengivorragia ed ematuria in una paziente in terapia con warfarin fanno pensare subito a un INR troppo alto. La causa sono le interazioni: la ciprofloxacina inibisce il metabolismo del warfarin e altera la flora intestinale che produce vitamina K; l\'ibuprofene riduce la funzione delle piastrine e danneggia la mucosa; e mangiando poca verdura arriva meno vitamina K. Il sanguinamento qui non è maggiore (niente melena, emodinamica stabile, nessun segno neurologico): si sospende il warfarin, si dà vitamina K per bocca e si ricontrolla l\'INR. Il warfarin non si può togliere per sempre: con una valvola meccanica gli anticoagulanti diretti sono controindicati.'
},
{
  id: 'tbc', c: 'microbiologia', cap: 'Tubercolosi: trasmissione, immunità, diagnosi e terapia',
  nome: 'Elena Moretti', s: 'f', eta: 33, segni: ['magro'], espr: 'neutro',
  motivo: 'Ho una tosse che non passa da un mese e mezzo: prima secca, ora con del catarro. Due giorni fa nel fazzoletto c\'erano delle striature di sangue e mi sono spaventata.',
  sint: 'Tosse da 6 settimane, ora produttiva, con escreato striato di sangue',
  anam: [
    ['P', 'La sera ho sempre qualche linea di febbre e di notte sudo tanto. Ho perso quattro chili in due mesi. Mi sento stanca, sempre.', 'Febbricola serale, sudorazioni notturne, calo di 4 kg, astenia'],
    ['V', 'Lavoro come infermiera in un dormitorio per persone senza casa. A settembre un ospite è stato ricoverato per tubercolosi, ma il controllo che ci avevano proposto non l\'ho fatto: ero in ferie.', 'Infermiera in un dormitorio; contatto con un caso di TBC a settembre; screening dei contatti non eseguito'],
    ['R', 'Niente di importante. Il vaccino BCG non l\'ho mai fatto.', 'Anamnesi negativa; mai vaccinata con BCG'],
    ['S', 'Non fumo, non bevo. Vivo con il mio compagno e un bambino di tre anni.', 'Non fuma né beve; convive con il compagno e un figlio di 3 anni'],
    ['D', 'Ho preso un antibiotico per una settimana, l\'amoxicillina, ma la tosse è rimasta uguale. Allergie nessuna.', 'Amoxicillina per 7 giorni senza beneficio; nessuna allergia']
  ],
  pv: { pa: '112/70', fc: 92, fr: 18, sat: 96, t: 37.8, kg: 52, cm: 170 },
  gen: '+Magra, un po\' pallida e affaticata; vigile e orientata.',
  eo: {
    polmoni: '*Rantoli crepitanti all\'apice destro, che non si modificano con la tosse; il resto è nella norma.',
    'torace-perc': '+Lieve ipofonesi all\'apice destro.',
    fvt: '+Fremito vocale tattile un po\' aumentato all\'apice destro.',
    'linfo-collo': '+Un piccolo linfonodo sovraclaveare destro di 1 cm, mobile e non dolente.',
    'torace-isp': 'Torace simmetrico, respiro regolare.',
    cuore: 'Toni validi e ritmici, nessun soffio.'
  },
  dx: ['Tubercolosi polmonare attiva', 'Polmonite batterica che non risponde all\'antibiotico', '~Tumore del polmone', 'Sarcoidosi', 'Bronchite cronica'],
  es: ['+Radiografia del torace (poi TC se serve)', '+Tre campioni di escreato: microscopia per bacilli alcol-acido resistenti, coltura e test molecolare con le resistenze alla rifampicina', '+Test HIV', 'IGRA (Quantiferon) come unico esame per dire se la malattia è attiva', 'Broncoscopia come primo esame', 'Spirometria', 'Marcatori tumorali'],
  tx: ['Isolamento respiratorio e notifica; terapia con quattro farmaci (isoniazide, rifampicina, pirazinamide, etambutolo) per 2 mesi, poi isoniazide e rifampicina per altri 4; screening dei conviventi, soprattutto del bambino', 'Un altro antibiotico per 10 giorni, la levofloxacina', 'Isoniazide da sola per 9 mesi', 'Cortisone inalatorio e sciroppo per la tosse'],
  why: 'Tosse da più di tre settimane, emottisi, febbricola serale, sudorazioni notturne e calo di peso, dopo un contatto con un caso di tubercolosi: la tubercolosi polmonare attiva va cercata subito. I rantoli all\'apice sono tipici: il bacillo predilige gli apici, ricchi di ossigeno. La diagnosi si fa sull\'escreato (microscopia, coltura e test molecolare, che dice anche se c\'è resistenza alla rifampicina) e con la radiografia, che spesso mostra infiltrati o caverne apicali. IGRA e Mantoux dicono solo che c\'è stato un contatto con il bacillo: non distinguono l\'infezione latente dalla malattia. Il test HIV va proposto a ogni paziente con tubercolosi. La terapia dura sei mesi con quattro farmaci all\'inizio; i contatti, il bambino per primo, vanno controllati.'
},
{
  id: 'legionella', c: 'microbiologia', cap: 'Acinetobacter e Legionella',
  nome: 'Bruno Ricci', s: 'm', eta: 63, look: { capelli: 'corti' }, espr: 'dolore',
  motivo: 'Sono tornato da una crociera quattro giorni fa e sto malissimo: febbre a 40, brividi, tosse secca, e una diarrea che non si ferma. Mia moglie dice che sono strano, un po\' confuso.',
  sint: 'Febbre alta, tosse secca e diarrea da 3 giorni, dopo una crociera; lieve confusione',
  anam: [
    ['P', 'È cominciato con dolori dappertutto e mal di testa, poi è salita la febbre. Adesso ho anche il fiato corto e un dolore al fianco destro quando respiro forte.', 'Esordio con mialgie e cefalea, poi febbre alta; dispnea e dolore pleurico destro'],
    ['V', 'Una crociera di dieci giorni nel Mediterraneo. Stavamo in una cabina con l\'aria condizionata e facevamo spesso l\'idromassaggio. Mi hanno detto che anche un altro passeggero è stato male.', 'Crociera di 10 giorni: aria condizionata, vasca idromassaggio; un altro passeggero malato'],
    ['R', 'Ho la BPCO, sono un ex fumatore. E il diabete, con le pastiglie.', 'BPCO; diabete tipo 2'],
    ['S', 'Sono in pensione. Ho fumato quarant\'anni, smesso da due. Bevo qualche bicchiere.', 'Ex fumatore (40 pacchetti-anno); alcol moderato'],
    ['D', 'Metformina e l\'inalatore per i bronchi. Il medico della nave mi ha dato l\'amoxicillina due giorni fa, ma la febbre non è scesa. Allergie nessuna.', 'Metformina, LAMA inalatorio; amoxicillina da 2 giorni senza risposta; nessuna allergia']
  ],
  pv: { pa: '118/70', fc: 92, fr: 26, sat: 92, t: 39.8, kg: 84, cm: 175 },
  gen: '+Sofferente, sudato, febbrile; un po\' confuso sul giorno della settimana.',
  eo: {
    polmoni: '*Rantoli crepitanti e soffio bronchiale alla base destra.',
    'torace-perc': '*Ottusità alla base destra.',
    fvt: '*Fremito vocale tattile aumentato alla base destra.',
    polso: '*Polso a 92 battiti con 39,8 di febbre: più lento di quanto la febbre farebbe aspettare (dissociazione polso-temperatura).',
    mentale: '+Disorientato nel tempo, risponde con lentezza.',
    'addome-palp': '+Addome trattabile, un po\' dolente in modo diffuso; peristalsi vivace.',
    meningei: 'Nessuna rigidità nucale.'
  },
  dx: ['Polmonite da Legionella (malattia dei legionari)', '~Polmonite pneumococcica', 'Gastroenterite da norovirus', 'Influenza', 'Riacutizzazione di BPCO'],
  es: ['+Antigene urinario per Legionella', '+Radiografia del torace', '+Sodiemia, funzione renale ed epatica, emocromo, PCR', '+Emocolture ed escreato (anche per Legionella)', 'Coprocoltura come unico esame', 'Spirometria', 'Test cutaneo alla tubercolina'],
  tx: ['Ricovero (polmonite grave in un paziente fragile) e antibiotico attivo sui germi intracellulari: levofloxacina o azitromicina; segnalare il caso, che fa parte di un focolaio', 'Continuare l\'amoxicillina a dose più alta', 'Cefalosporina di terza generazione da sola', 'Antivirale per l\'influenza e riposo'],
  why: 'Febbre alta, tosse secca, diarrea, confusione e un polso relativamente lento in un uomo anziano, ex fumatore e diabetico, di ritorno da una crociera con impianti idrici e aria condizionata: è la malattia dei legionari. La Legionella vive negli impianti d\'acqua calda e si respira con l\'aerosol; non passa da persona a persona. All\'esame c\'è un addensamento alla base destra. L\'antigene urinario è rapido e molto specifico per il sierogruppo 1; tipiche l\'iponatriemia e l\'aumento delle transaminasi. Le betalattamine non funzionano, perché il germe vive dentro le cellule: servono un fluorochinolone o un macrolide. Il caso va notificato.'
},
{
  id: "b12", c: "ematologia", cap: "Anemie megaloblastiche",
  nome: "Teresa Guidi", s: "f", eta: 68, segni: ["pallore"], espr: "neutro",
  motivo: "Sono sempre stanca, da qualche mese. Faccio fatica a fare le scale e mi viene il batticuore. Poi ho un formicolio ai piedi, come se camminassi sulla gommapiuma, e al buio perdo l'equilibrio.",
  sint: "Astenia e cardiopalmo da mesi; parestesie ai piedi e instabilità al buio",
  anam: [
    ["P", "La lingua mi brucia, soprattutto con i cibi acidi, e ho meno appetito: ho perso tre chili. Mio marito dice che sono diventata gialla come un limone. Ogni tanto dimentico le cose.", "Glossodinia, calo dell'appetito e di 3 kg; colorito giallo-pallido; lievi disturbi di memoria"],
    ["R", "Ho la tiroidite di Hashimoto da vent'anni e una vitiligine sulle mani. Mai operata allo stomaco.", "Tiroidite di Hashimoto, vitiligine; nessun intervento gastrico"],
    ["S", "Mangio di tutto, anche carne e pesce. Non bevo alcolici e non fumo.", "Dieta varia, non vegana; niente alcol né fumo"],
    ["D", "Prendo la levotiroxina. Niente pastiglie per lo stomaco e nemmeno la metformina. Allergie nessuna.", "Levotiroxina; nessun inibitore di pompa né metformina; nessuna allergia"],
    ["F", "Mia sorella ha il diabete da quando era bambina.", "Sorella con diabete di tipo 1"]
  ],
  pv: { pa: "118/70", fc: 96, fr: 16, sat: 98, t: 36.5, kg: 58, cm: 160 },
  gen: "+Pallida, con una sfumatura giallina della pelle; vigile e orientata.",
  eo: {
    faringe: "*Lingua liscia, lucida e arrossata, senza papille (glossite di Hunter); mucose pallide.",
    "sens-inf": "*Sensibilità vibratoria (diapason) quasi persa ai malleoli e alle dita dei piedi, da entrambi i lati; senso di posizione dell'alluce incerto.",
    andatura: "*Cammina a base allargata; Romberg positivo: a occhi chiusi oscilla e rischia di cadere.",
    occhi: "+Congiuntive pallide e sclere appena giallastre (subittero).",
    babinski: "+Riflesso cutaneo plantare in estensione a destra.",
    "rot-inf": "+Riflessi rotulei vivaci, achillei deboli.",
    milza: "Milza non palpabile.",
    tiroide: "Tiroide piccola e dura, senza noduli."
  },
  dx: ["Anemia megaloblastica da carenza di vitamina B12 (anemia perniciosa)", "~Anemia da carenza di folati", "Anemia sideropenica", "Ipotiroidismo non compensato", "Sindrome mielodisplastica"],
  es: ["+Emocromo con MCV, reticolociti e striscio di sangue periferico", "+Vitamina B12 e folati", "+Anticorpi anti-fattore intrinseco e anti-cellule parietali gastriche", "+LDH e bilirubina indiretta", "Ferritina come unico esame", "Biopsia osteomidollare come primo esame", "Elettroforesi dell'emoglobina", "TC dell'encefalo"],
  tx: ["Vitamina B12 per iniezione intramuscolare: ravvicinata all'inizio, poi una volta al mese (o ogni 2-3 mesi) per tutta la vita; gastroscopia per la gastrite atrofica", "Acido folico da solo", "Ferro per bocca per tre mesi", "~Vitamina B12 per bocca a basse dosi per un mese, poi basta"],
  why: "Un'anemia con stanchezza, lingua liscia e dolente, subittero e perdita della sensibilità profonda (vibrazione e posizione, Romberg positivo) in una donna con altre malattie autoimmuni fa pensare alla carenza di vitamina B12 da anemia perniciosa: gli autoanticorpi distruggono le cellule parietali dello stomaco e manca il fattore intrinseco che serve ad assorbirla. L'emocromo mostra globuli rossi grandi (MCV alto) e neutrofili ipersegmentati; LDH e bilirubina indiretta salgono perché molti globuli rossi muoiono già nel midollo. La B12 va data per iniezione e per sempre. L'acido folico da solo corregge l'anemia ma lascia peggiorare il danno al midollo spinale: non va mai dato senza B12 se la carenza non è esclusa.",
  ctrl: {
    dopo: "dieci giorni",
    dice: "Ho fatto le prime iniezioni e mi sento già meno stanca. Il formicolio però c'è ancora.",
    referti: [["Emoglobina", "8,6 g/dl", "12-16", "+"], ["MCV (volume dei globuli rossi)", "124 fl", "80-100", "+"], ["Striscio di sangue", "Macro-ovalociti e neutrofili ipersegmentati", "", "+"], ["Vitamina B12", "82 pg/ml", "200-900", "+"], ["Folati", "9 ng/ml", "3-17"], ["Anticorpi anti-fattore intrinseco", "Positivi", "negativi", "+"], ["Reticolociti dopo una settimana di terapia", "6,8%", "0,5-2,5", "+"]],
    q1: ["Anemia macrocitica da carenza di B12 con anticorpi anti-fattore intrinseco: anemia perniciosa; i reticolociti alti dicono che la cura funziona", "Anemia emolitica autoimmune, vista la salita dei reticolociti", "Carenza di folati con la B12 nella norma"],
    q2: ["Continuare la B12 per iniezione a vita, controllare potassio ed emocromo e programmare la gastroscopia", "Sospendere la B12 appena l'emoglobina è normale", "Passare all'acido folico, che costa meno"],
    why: "Gli anticorpi anti-fattore intrinseco sono molto specifici per l'anemia perniciosa. La salita dei reticolociti dopo 5-7 giorni è il primo segno di risposta; quando il midollo riparte consuma potassio, che può scendere. L'emoglobina torna normale in 6-8 settimane, i disturbi neurologici migliorano in mesi e non sempre del tutto. La gastrite atrofica autoimmune aumenta il rischio di tumori dello stomaco: per questo si fa la gastroscopia."
  }
},
{
  id: "pti", c: "ematologia", cap: "Piastrinopenie e trombocitopenia immune",
  nome: "Irene Bianco", s: "f", eta: 28, segni: ["petecchie", "ematomi"], espr: "ansia",
  motivo: "Da tre giorni ho le gambe piene di puntini rossi che non vanno via, e mi vengono dei lividi senza aver preso colpi. Stamattina, lavandomi i denti, mi sanguinavano le gengive.",
  sint: "Petecchie alle gambe ed ecchimosi spontanee da 3 giorni; gengivorragia",
  anam: [
    ["P", "A parte questo sto bene: niente febbre, non ho perso peso. Ieri mi è uscito sangue dal naso per dieci minuti. Il ciclo, la settimana scorsa, è stato molto più abbondante del solito.", "Nessun sintomo sistemico; epistassi; ultima mestruazione abbondante"],
    ["R", "Tre settimane fa ho avuto un'influenza con la febbre, passata da sola. Per il resto sono sempre stata bene.", "Sindrome influenzale 3 settimane fa; anamnesi negativa"],
    ["D", "Nessun farmaco, nemmeno antinfiammatori o aspirina. Allergie nessuna.", "Nessun farmaco (niente FANS, eparina o chinino); nessuna allergia"],
    ["F", "Nessuno in famiglia ha malattie del sangue o sanguina facilmente.", "Familiarità negativa per malattie emorragiche"],
    ["G", "Ciclo regolare; non sono incinta, ho fatto il test ieri per sicurezza.", "Cicli regolari; test di gravidanza negativo"]
  ],
  pv: { pa: "116/72", fc: 78, fr: 14, sat: 99, t: 36.6, kg: 59, cm: 167 },
  gen: "In buone condizioni generali, vigile e orientata; preoccupata.",
  eo: {
    "gambe-isp": "*Petecchie fitte, puntiformi, rosso scuro, su gambe e caviglie: non scompaiono alla pressione e non si sentono al tatto (porpora non palpabile).",
    "cute-isp": "*Ecchimosi di varia grandezza su braccia, fianchi e cosce, in punti dove non ricorda traumi.",
    faringe: "*Due bolle piene di sangue sulla mucosa delle guance e piccole petecchie sul palato; le gengive sanguinano appena le tocchi.",
    milza: "Milza non palpabile.",
    "linfo-collo": "Nessuna linfoadenomegalia.",
    fegato: "Fegato non palpabile sotto l'arcata.",
    occhi: "Congiuntive rosee, sclere bianche."
  },
  dx: ["Trombocitopenia immune primitiva (porpora trombocitopenica idiopatica)", "Leucemia acuta", "~Porpora trombotica trombocitopenica", "Vasculite da IgA (porpora di Schönlein-Henoch)", "Malattia di von Willebrand"],
  es: ["+Emocromo con striscio di sangue periferico (ripetuto in provetta con citrato se serve)", "+PT, aPTT e fibrinogeno", "+Test per HIV e HCV e ricerca di Helicobacter pylori", "Biopsia osteomidollare come primo esame", "Anticorpi anti-piastrine per confermare la diagnosi", "Ecografia delle gambe", "Tempo di emorragia"],
  tx: ["Invio in giornata in ematologia o in pronto soccorso: con piastrine molto basse e sanguinamento delle mucose, cortisone (prednisone o desametasone), più immunoglobuline per vena se il sanguinamento è importante; niente aspirina, FANS né iniezioni intramuscolo", "Trasfusione di piastrine come prima cura", "Vitamina K e controllo fra un mese", "~Solo osservazione, con un emocromo al mese"],
  why: "Petecchie, ecchimosi e sanguinamento delle mucose comparsi all'improvviso in una giovane donna che sta bene, senza febbre, senza milza né linfonodi ingrossati, poche settimane dopo un'infezione virale: è il quadro della trombocitopenia immune, in cui autoanticorpi fanno distruggere le piastrine. È una diagnosi di esclusione: lo striscio deve mostrare solo poche piastrine, senza blasti né globuli rossi frammentati, e la coagulazione deve essere normale; si cercano HIV, HCV ed Helicobacter. Sopra 30.000 piastrine senza sanguinamenti si osserva; qui il sanguinamento delle mucose chiede di trattare subito con il cortisone. Le piastrine trasfuse verrebbero distrutte in fretta: servono solo nelle emorragie gravi.",
  ctrl: {
    dopo: "una settimana",
    dice: "Prendo il cortisone da sei giorni. I puntini stanno sbiadendo e le gengive non sanguinano più.",
    referti: [["Piastrine alla prima visita", "6.000/µl", "150.000-400.000", "+"], ["Emoglobina e globuli bianchi", "13,1 g/dl; 6.800/µl", "nella norma"], ["Striscio di sangue", "Poche piastrine, alcune grandi; nessun blasto, nessun globulo rosso frammentato", "", "+"], ["PT e aPTT", "Nella norma", ""], ["HIV, HCV ed Helicobacter pylori", "Negativi", "negativi"], ["Piastrine dopo 6 giorni di cortisone", "58.000/µl", "150.000-400.000", "+"]],
    q1: ["Piastrinopenia isolata, con il resto dell'emocromo e la coagulazione normali: trombocitopenia immune che risponde al cortisone", "Leucemia acuta: la piastrinopenia è il primo segno", "Coagulazione intravascolare disseminata"],
    q2: ["Proseguire il cortisone e scalarlo in poche settimane, con emocromi di controllo; se ricade, agonisti del recettore della trombopoietina o rituximab", "Cortisone a dose piena per un anno", "Togliere subito la milza"],
    why: "Una piastrinopenia isolata con striscio e coagulazione normali, senza cause secondarie, è una trombocitopenia immune. La risposta al cortisone arriva in pochi giorni: l'obiettivo non è avere piastrine normali, ma tenerle sopra 30.000 senza sanguinamenti. Il cortisone va scalato presto per i suoi effetti collaterali; nelle forme che ricadono si usano gli agonisti del recettore della trombopoietina o il rituximab, e la splenectomia si rimanda almeno di un anno."
  }
},
{
  id: "mieloma", c: "ematologia", cap: "Mieloma multiplo: biologia e clinica",
  nome: "Vittorio Sala", s: "m", eta: 67, look: { occhiali: true }, segni: ["pallore"], espr: "dolore",
  motivo: "Ho un mal di schiena che non mi lascia da tre mesi, anche di notte. Pensavo fosse l'età, ma gli antidolorifici non fanno più niente. E sono stanco come non sono mai stato.",
  sint: "Dolore dorso-lombare persistente da 3 mesi, anche notturno; astenia",
  anam: [
    ["P", "Il dolore aumenta quando mi muovo o tossisco. Ultimamente ho sempre sete, urino tanto e sono stitico. Le gambe le muovo bene e la pipì la tengo.", "Dolore al movimento e notturno; sete, poliuria, stipsi; nessun deficit agli arti, sfinteri a posto"],
    ["R", "Quest'inverno ho avuto due polmoniti, io che non mi ammalavo mai. Ho la pressione un po' alta.", "Due polmoniti in pochi mesi; ipertensione arteriosa"],
    ["Ha notato qualcosa di diverso nelle urine?", "Fanno tanta schiuma, da qualche settimana.", "Urine schiumose"],
    ["D", "Prendo l'amlodipina. Per la schiena ho preso l'ibuprofene quasi tutti i giorni per due mesi. Allergie nessuna.", "Amlodipina; ibuprofene quotidiano da 2 mesi; nessuna allergia"],
    ["S", "Ero falegname, sono in pensione. Non fumo.", "Ex falegname; non fumatore"]
  ],
  pv: { pa: "138/84", fc: 88, fr: 16, sat: 97, t: 36.7, kg: 72, cm: 174 },
  gen: "+Pallido, si muove con cautela per il dolore; vigile e orientato.",
  eo: {
    "rachide-palp": "*Dolore vivo alla pressione e alla percussione delle apofisi spinose da D10 a L2; muscoli paravertebrali contratti.",
    occhi: "+Congiuntive pallide.",
    "rachide-isp": "+Cifosi dorsale accentuata; racconta di essere calato di tre centimetri in un anno.",
    "forza-inf": "Forza 5/5 ai due arti inferiori.",
    "rot-inf": "Riflessi rotulei e achillei normali e simmetrici.",
    lasegue: "Manovra di Lasègue negativa da entrambi i lati.",
    "linfo-collo": "Nessuna linfoadenomegalia.",
    milza: "Milza non palpabile."
  },
  dx: ["Mieloma multiplo", "~Metastasi ossee di un tumore solido", "Osteoporosi con crolli vertebrali", "Ernia del disco lombare", "Spondilodiscite"],
  es: ["+Emocromo, creatinina, calcemia e VES", "+Elettroforesi delle proteine del siero con immunofissazione e catene leggere libere", "+Proteinuria delle 24 ore con ricerca della proteina di Bence Jones", "+Risonanza magnetica o TC a basse dosi dello scheletro", "Scintigrafia ossea come unico esame di immagine", "PSA come unico esame", "Densitometria ossea", "Elettromiografia"],
  tx: ["Sospendere l'ibuprofene e inviarlo subito in ematologia per la biopsia del midollo; intanto bere molto e analgesici che non danneggiano il rene, poi bifosfonato e terapia del mieloma", "Busto ortopedico, calcio e vitamina D", "Un antinfiammatorio più forte e fisioterapia", "Infiltrazioni di cortisone nella colonna"],
  why: "Un dolore osseo che non passa con il riposo, in un uomo di 67 anni pallido, con infezioni ripetute, sete, poliuria e stipsi (i sintomi del calcio alto) e urine schiumose (proteine), deve far pensare al mieloma multiplo: plasmacellule clonali nel midollo che producono una immunoglobulina monoclonale. Si cercano i danni d'organo riassunti dalla sigla CRAB: calcio alto, insufficienza renale, anemia, lesioni delle ossa. L'elettroforesi mostra il picco monoclonale; le catene leggere passano nelle urine (proteina di Bence Jones) e danneggiano il rene. Le lesioni sono litiche e la scintigrafia spesso non le vede: servono risonanza o TC. I FANS vanno tolti subito perché peggiorano il danno renale; calcio e vitamina D, con la calcemia alta, sarebbero un errore.",
  ctrl: {
    dopo: "tre settimane", espr: "neutro",
    dice: "In ematologia mi hanno fatto la biopsia del midollo e mi hanno spiegato la cura. Mi aiuta a capire che cosa c'è scritto su questi fogli?",
    referti: [["Emoglobina", "9,2 g/dl", "13-17", "+"], ["Creatinina", "1,9 mg/dl", "0,7-1,2", "+"], ["Calcemia", "11,8 mg/dl", "8,5-10,2", "+"], ["Elettroforesi e immunofissazione", "Componente monoclonale IgG kappa di 4,1 g/dl", "assente", "+"], ["Proteinuria di Bence Jones", "Presente (catene leggere kappa)", "assente", "+"], ["TC dello scheletro a basse dosi", "Lesioni litiche a D11, L1 e bacino; crollo di D12", "", "+"], ["Biopsia osteomidollare", "Plasmacellule clonali al 45%", "sotto il 5%", "+"]],
    q1: ["Mieloma multiplo da curare: plasmacellule clonali oltre il 10% con tutti e quattro i danni della sigla CRAB", "Gammopatia monoclonale di significato incerto (MGUS), da controllare ogni anno", "Metastasi ossee: il picco monoclonale è un reperto casuale"],
    q2: ["Terapia in ematologia con più farmaci (anticorpo anti-CD38, inibitore del proteasoma, immunomodulante e desametasone), bifosfonato dopo la visita dal dentista, vaccini; niente FANS", "Solo radioterapia sulla colonna", "Aspettare che l'emoglobina scenda sotto 8 prima di curare"],
    why: "Plasmacellule clonali nel midollo oltre il 10% più un danno d'organo (qui calcio alto, rene, anemia e ossa) fanno la diagnosi di mieloma da trattare; nella MGUS il picco è piccolo e non c'è danno. La terapia a più farmaci, seguita dal trapianto autologo in chi può farlo, ha allungato molto la sopravvivenza. I bifosfonati proteggono l'osso ma chiedono prima una visita dal dentista, per il rischio di osteonecrosi della mandibola; il rene va protetto da FANS e mezzi di contrasto."
  }
},
{
  id: "cushing", c: "endocrinologia", cap: "Sindrome di Cushing",
  nome: "Monica Deiana", s: "f", eta: 42, segni: ["obeso", "strie", "ematomi", "rossore"], espr: "triste",
  motivo: "In un anno sono ingrassata dodici chili, tutti sulla pancia e sul viso, anche se mangio come prima. Mi sono venute delle smagliature viola e mi riempio di lividi per niente. Non mi riconosco più allo specchio.",
  sint: "Aumento di peso di 12 kg in un anno, soprattutto a tronco e viso; strie violacee, ecchimosi facili",
  anam: [
    ["P", "Faccio fatica ad alzarmi dalla sedia e a salire le scale: le gambe sono diventate deboli e sottili. Mi sono cresciuti dei peli sul mento. Sono giù di morale e dormo male.", "Debolezza dei muscoli delle cosce; irsutismo; umore depresso e insonnia"],
    ["G", "Il ciclo è saltato da cinque mesi. Ho due figli; non sono incinta.", "Amenorrea da 5 mesi; due gravidanze; non gravida"],
    ["R", "Da sei mesi ho la pressione alta e mi hanno trovato la glicemia a 118. L'anno scorso mi sono rotta una costola tossendo.", "Ipertensione e glicemia alterata recenti; frattura costale da trauma minimo"],
    ["D", "Prendo solo il ramipril. Cortisone no: né pastiglie, né creme, né spray, né infiltrazioni. Allergie nessuna.", "Ramipril; nessun cortisonico per nessuna via; nessuna allergia"],
    ["S", "Faccio la maestra. Bevo un bicchiere di vino solo la domenica.", "Insegnante; alcol occasionale"]
  ],
  pv: { pa: "156/98", fc: 84, fr: 14, sat: 98, t: 36.6, kg: 84, cm: 162 },
  gen: "+Viso tondo e arrossato, tronco grosso con braccia e gambe sottili; vigile e orientata.",
  eo: {
    "addome-isp": "*Addome globoso con strie larghe più di un centimetro, rosso-violacee, sui fianchi e sotto l'ombelico.",
    viso: "*Viso «a luna piena», arrossato; peluria scura su mento e labbro superiore; un po' di acne.",
    "forza-inf": "*Non riesce ad alzarsi dalla sedia senza aiutarsi con le braccia: i muscoli delle cosce sono deboli e sottili.",
    "rachide-isp": "+Cuscinetto di grasso alla base del collo (gibbo) e sopra le clavicole; cifosi dorsale.",
    "cute-isp": "+Cute sottile e fragile, con ecchimosi su braccia e gambe.",
    edemi: "+Lieve edema con la fossetta alle caviglie.",
    tiroide: "Tiroide nella norma."
  },
  dx: ["Sindrome di Cushing (eccesso di cortisolo prodotto dall'organismo)", "~Sindrome metabolica con obesità", "Sindrome dell'ovaio policistico", "Ipotiroidismo", "Depressione maggiore"],
  es: ["+Cortisolo libero nelle urine delle 24 ore", "+Test di soppressione con 1 mg di desametasone alle 23 e cortisolo alle 8", "+Cortisolo salivare a tarda sera", "+Glicemia, emoglobina glicata e potassio", "Risonanza magnetica dell'ipofisi come primo esame", "TC dei surreni come primo esame", "Cortisolo del mattino da solo", "Ecografia pelvica"],
  tx: ["Prima confermare l'eccesso di cortisolo con due test, poi dosare l'ACTH per trovare la sede e inviarla in endocrinologia: nell'adenoma dell'ipofisi la cura è l'intervento per via transsfenoidale; intanto curare pressione, glicemia e ossa", "Dieta ipocalorica e palestra, controllo fra un anno", "Metformina e un antidepressivo", "~Un farmaco che blocca la sintesi del cortisolo, senza cercare la causa"],
  why: "L'aumento di peso da solo dice poco. Sono i segni del consumo dei tessuti a distinguere l'eccesso di cortisolo dalla semplice obesità: strie larghe e violacee, cute sottile con ecchimosi, muscoli delle cosce deboli, fratture da fragilità, insieme a viso a luna piena, gibbo, ipertensione, glicemia alta e amenorrea. Prima di tutto si esclude il cortisone preso dall'esterno. Poi si dimostra l'eccesso con due test di primo livello (cortisolo urinario, soppressione con 1 mg di desametasone, cortisolo salivare notturno): il cortisolo del mattino da solo non serve. Solo dopo si dosa l'ACTH e si cerca la sede: fare prima la risonanza porta fuori strada, perché piccoli noduli dell'ipofisi e del surrene si trovano spesso anche in chi è sano.",
  ctrl: {
    dopo: "tre settimane", espr: "neutro",
    dice: "Ho fatto la raccolta delle urine, la pastiglia alle undici di sera e tutti gli altri prelievi. Che cosa è venuto fuori?",
    referti: [["Cortisolo libero urinario", "412 µg/24 h", "sotto 120", "+"], ["Cortisolo dopo 1 mg di desametasone", "14,6 µg/dl", "sotto 1,8", "+"], ["Cortisolo salivare alle 23", "Tre volte il limite superiore", "", "+"], ["ACTH del mattino", "68 pg/ml", "10-50", "+"], ["Potassio", "3,3 mEq/l", "3,5-5", "+"], ["Risonanza dell'ipofisi", "Microadenoma di 6 mm nella metà destra della ghiandola", "", "+"]],
    q1: ["Eccesso di cortisolo confermato, con ACTH non soppresso e un microadenoma dell'ipofisi: malattia di Cushing", "Adenoma del surrene che produce cortisolo", "Esami normali per una persona obesa"],
    q2: ["Invio al neurochirurgo per togliere l'adenoma per via transsfenoidale; dopo l'intervento servirà cortisone sostitutivo per qualche mese", "Togliere tutti e due i surreni come prima scelta", "Ripetere tutti gli esami fra un anno"],
    why: "Due test alterati confermano l'eccesso di cortisolo. Un ACTH alto o normale dice che la spinta viene dall'ACTH e, con un adenoma visibile, la causa è nell'ipofisi (malattia di Cushing, la forma più frequente); con un adenoma del surrene l'ACTH sarebbe soppresso. La cura è togliere l'adenoma. Dopo l'intervento le cellule normali che producono ACTH sono ancora addormentate: un cortisolo basso è segno di guarigione e chiede una terapia sostitutiva finché l'asse non riparte."
  }
},
{
  id: "addison", c: "endocrinologia", cap: "Iposurrenalismo e malattia di Addison",
  nome: "Andrea Piras", s: "m", eta: 35, segni: ["magro"], espr: "neutro",
  motivo: "Da qualche mese non ho più forze: arrivo a sera distrutto. Ho perso sei chili senza volerlo e ho spesso la nausea. Quando mi alzo in fretta mi gira la testa e vedo nero.",
  sint: "Astenia ingravescente da mesi, calo di 6 kg, nausea, capogiri in ortostatismo",
  anam: [
    ["P", "Ho sempre voglia di cose salate: mangio le olive dal barattolo. E tutti mi dicono che sono abbronzato, ma al mare non vado da un anno.", "Fame di sale; colorito scuro senza esposizione al sole"],
    ["R", "Ho la tiroidite di Hashimoto. La settimana scorsa ho avuto un virus intestinale e sono stato malissimo: quasi svenivo.", "Tiroidite autoimmune; recente gastroenterite con marcata prostrazione"],
    ["F", "Mia madre ha la vitiligine e mio fratello è celiaco.", "Familiarità per malattie autoimmuni"],
    ["D", "Prendo la levotiroxina: me l'hanno aumentata un mese fa, e da allora sto peggio. Cortisone mai preso. Allergie nessuna.", "Levotiroxina, aumentata di recente con peggioramento; mai cortisonici; nessuna allergia"],
    ["S", "Faccio il programmatore. Non fumo, non bevo.", "Lavoro sedentario; niente fumo né alcol"]
  ],
  pv: { pa: "92/58", fc: 98, fr: 16, sat: 98, t: 36.4, kg: 61, cm: 178 },
  gen: "+Magro, con la pelle scura; in piedi la pressione scende a 76/50 e gli gira la testa. Vigile e orientato.",
  eo: {
    "mani-isp": "*Pieghe del palmo e nocche molto più scure del resto della pelle; anche una cicatrice recente sul polso è diventata bruna.",
    faringe: "*Macchie bruno-bluastre sulle gengive e all'interno delle guance.",
    "cute-isp": "*Colorito bronzino diffuso, più intenso a gomiti, ginocchia, areole e linea della cintura; pochi peli alle ascelle.",
    polso: "+Polso piccolo e frequente.",
    "addome-palp": "+Lieve dolorabilità diffusa, senza difesa.",
    tiroide: "Tiroide piccola e dura, senza noduli.",
    "linfo-collo": "Nessuna linfoadenomegalia."
  },
  dx: ["Insufficienza surrenalica primitiva (malattia di Addison)", "Depressione", "~Ipotiroidismo non compensato", "Emocromatosi", "Tumore dello stomaco"],
  es: ["+Sodio, potassio, glicemia e creatinina", "+Cortisolo e ACTH alle 8 del mattino", "+Test di stimolo con ACTH sintetico", "+Anticorpi anti-21-idrossilasi", "Gastroscopia come primo esame", "TC dell'encefalo", "Ferritina e saturazione della transferrina come unici esami", "Cortisolo libero urinario"],
  tx: ["Idrocortisone in due o tre dosi al giorno più fludrocortisone; insegnargli a raddoppiare o triplicare la dose con febbre o stress, dargli il tesserino e l'idrocortisone iniettabile per le emergenze", "Integratori di sale e vitamine", "Aumentare ancora la levotiroxina", "~Idrocortisone senza fludrocortisone e senza istruzioni per i giorni di malattia"],
  why: "Stanchezza, calo di peso, nausea, pressione bassa che crolla in piedi e fame di sale, con una pelle che si scurisce nelle pieghe, sulle cicatrici e sulle mucose: è l'insufficienza del surrene. Quando il danno è nella ghiandola (quasi sempre autoimmune, come suggeriscono la tiroidite e la familiarità) l'ipofisi produce molto ACTH, e la molecola da cui l'ACTH nasce stimola anche i melanociti: da qui la pigmentazione. Mancano cortisolo e aldosterone: sodio basso, potassio alto. La diagnosi si fa con cortisolo basso e ACTH alto, e con il test di stimolo. La tiroxina accelera lo smaltimento del cortisolo e può precipitare una crisi: prima si dà il cortisone, poi si aggiusta la tiroide. Senza le istruzioni per i giorni di malattia il rischio è la crisi surrenalica.",
  ctrl: {
    dopo: "due settimane",
    dice: "Prendo le pastiglie da dieci giorni e mi sembra di essere rinato: mangio, lavoro, non mi gira più la testa.",
    referti: [["Sodio", "128 mEq/l", "135-145", "+"], ["Potassio", "5,7 mEq/l", "3,5-5", "+"], ["Cortisolo alle 8", "2,1 µg/dl", "6-20", "+"], ["ACTH", "840 pg/ml", "10-50", "+"], ["Cortisolo dopo ACTH sintetico", "3,0 µg/dl", "oltre 18", "+"], ["Anticorpi anti-21-idrossilasi", "Positivi", "negativi", "+"], ["Pressione di oggi", "118/74 da seduto, 112/72 in piedi", ""]],
    q1: ["Insufficienza surrenalica primitiva autoimmune: cortisolo basso che non risponde allo stimolo, ACTH altissimo, sodio basso e potassio alto", "Insufficienza surrenalica secondaria, da malattia dell'ipofisi", "Esami alterati solo per la gastroenterite"],
    q2: ["Terapia sostitutiva a vita con controlli di pressione ed elettroliti, regole per i giorni di malattia e ricerca delle altre malattie autoimmuni", "Sospendere il cortisone appena gli elettroliti sono normali", "Raddoppiare l'idrocortisone tutti i giorni, per sicurezza"],
    why: "Un ACTH altissimo con cortisolo basso localizza il danno nel surrene; gli anticorpi anti-21-idrossilasi ne dimostrano l'origine autoimmune. Nella forma secondaria l'ACTH è basso, la pelle è chiara e il potassio è normale, perché l'aldosterone si salva. La terapia non si sospende mai: si aumenta nei giorni di febbre, vomito o interventi. Una dose troppo alta tutti i giorni, però, dà nel tempo i danni dell'eccesso di cortisone."
  }
},
{
  id: "ipotiroidismo", c: "endocrinologia", cap: "Ipotiroidismo e tiroiditi",
  nome: "Lucia Ferrante", s: "f", eta: 52, segni: ["edema-palpebre", "pallore"], espr: "neutro",
  motivo: "Sono sempre stanca e ho sempre freddo, anche con il riscaldamento acceso. In un anno ho preso sei chili e la mattina ho la faccia gonfia. Mi dimentico le cose e mi sento rallentata.",
  sint: "Astenia, intolleranza al freddo, aumento di peso, volto gonfio e rallentamento da circa un anno",
  anam: [
    ["P", "Sono diventata stitica. La pelle è secca, mi cadono i capelli e la voce è più roca. La notte mi si addormentano le mani.", "Stipsi, cute secca, caduta dei capelli, voce roca, parestesie notturne alle mani"],
    ["G", "Il ciclo c'è ancora, ma è diventato molto abbondante.", "Cicli conservati, con flussi abbondanti"],
    ["R", "Niente di importante. Mai operata al collo, mai fatto terapie con lo iodio.", "Anamnesi negativa; nessuna chirurgia del collo né radioiodio"],
    ["F", "Mia madre e mia sorella prendono la pastiglia per la tiroide.", "Madre e sorella con ipotiroidismo"],
    ["D", "Nessun farmaco: né litio né amiodarone. Allergie nessuna.", "Nessun farmaco (né litio né amiodarone); nessuna allergia"]
  ],
  pv: { pa: "138/92", fc: 54, fr: 12, sat: 98, t: 36.0, kg: 76, cm: 163 },
  gen: "+Movimenti e parola lenti, voce roca; volto gonfio e pallido. Vigile e orientata.",
  eo: {
    tiroide: "*Tiroide un po' ingrandita, dura ed elastica, a superficie bozzuta, non dolente.",
    viso: "*Volto gonfio, con palpebre edematose e sopracciglia rade nel terzo esterno; lingua grossa.",
    "rot-inf": "*Riflesso achilleo che si rilascia molto lentamente, da entrambi i lati.",
    "cute-isp": "+Cute secca, fredda e ruvida, giallastra sui palmi; capelli radi e fragili.",
    polso: "+Polso lento, 54 al minuto, ritmico.",
    edemi: "+Gonfiore duro delle gambe, che non lascia la fossetta.",
    phalen: "+Test di Phalen positivo da entrambi i lati.",
    cuore: "Toni lenti e ritmici, nessun soffio."
  },
  dx: ["Ipotiroidismo primitivo da tiroidite cronica autoimmune (di Hashimoto)", "Depressione", "~Sindrome nefrosica", "Anemia sideropenica da flussi abbondanti", "Menopausa"],
  es: ["+TSH e FT4", "+Anticorpi anti-tireoperossidasi (anti-TPO)", "+Emocromo e profilo lipidico", "Scintigrafia tiroidea", "Agoaspirato della tiroide", "Tireoglobulina", "TC del collo con mezzo di contrasto"],
  tx: ["Levotiroxina ogni mattina a digiuno, mezz'ora prima di colazione e lontano da ferro, calcio e antiacidi; TSH dopo 6-8 settimane per aggiustare la dose", "Integratori di iodio", "Metimazolo", "~Levotiroxina presa a colazione insieme al ferro, senza più controlli del TSH"],
  why: "Stanchezza, freddo, aumento di peso, stipsi, pelle secca, voce roca, polso lento e un volto gonfio descrivono il rallentamento di tutto l'organismo quando mancano gli ormoni della tiroide. Il gonfiore (mixedema) non lascia la fossetta, perché nei tessuti si accumulano sostanze che trattengono acqua; il riflesso achilleo si rilascia lentamente; il tunnel carpale e i cicli abbondanti fanno parte del quadro. Una tiroide dura e bozzuta, con familiarità, indica la tiroidite di Hashimoto, la causa più frequente dove lo iodio non manca. Bastano il TSH (alto) e l'FT4 (basso); gli anti-TPO confermano la causa. Scintigrafia e agoaspirato non servono. La levotiroxina si prende a digiuno perché cibo, ferro e calcio ne riducono l'assorbimento; il TSH si ricontrolla dopo 6-8 settimane, il tempo che gli serve per stabilizzarsi.",
  ctrl: {
    dopo: "sei settimane",
    dice: "Prendo la pastiglia tutte le mattine da un mese e mezzo. Ho più energia e ho già perso due chili.",
    referti: [["TSH alla prima visita", "48 mUI/l", "0,4-4", "+"], ["FT4", "0,4 ng/dl", "0,8-1,8", "+"], ["Anticorpi anti-TPO", "860 UI/ml", "sotto 35", "+"], ["Colesterolo LDL", "192 mg/dl", "sotto 116", "+"], ["Emoglobina", "11,2 g/dl", "12-16", "+"], ["TSH di oggi, dopo 6 settimane di levotiroxina", "9,5 mUI/l", "0,4-4", "+"]],
    q1: ["Ipotiroidismo primitivo autoimmune in miglioramento, ma con il TSH ancora sopra la norma", "Ipotiroidismo centrale, da malattia dell'ipofisi", "Ipertiroidismo provocato dalla terapia"],
    q2: ["Aumentare un po' la levotiroxina e ricontrollare il TSH fra 6-8 settimane; il colesterolo si rivaluta quando la tiroide è compensata", "Sospendere la levotiroxina: il TSH sta già scendendo", "Raddoppiare la dose e aggiungere subito una statina"],
    why: "TSH alto con FT4 basso indica un danno della tiroide; nell'ipotiroidismo centrale il TSH sarebbe basso o normale. Gli anti-TPO confermano la tiroidite di Hashimoto. La dose si aggiusta a piccoli passi finché il TSH rientra nella norma, aspettando ogni volta 6-8 settimane. Colesterolo alto e lieve anemia spesso si correggono da soli con la terapia: conviene rivalutarli dopo."
  }
},
{
  id: "fans", c: "farmacologia", cap: "FANS e paracetamolo",
  nome: "Aldo Bruni", s: "m", eta: 70, look: { capelli: "corti", occhiali: true }, segni: ["pallore"], espr: "neutro",
  motivo: "Da due giorni faccio le feci nere come il catrame, con un odore tremendo. Oggi mi gira la testa quando mi alzo e mi sento debole. Ho anche un bruciore qui, alla bocca dello stomaco.",
  sint: "Feci nere e maleodoranti da 2 giorni, capogiri in ortostatismo, bruciore epigastrico",
  anam: [
    ["P", "Il bruciore c'è da un paio di settimane e migliora un po' se mangio. Sangue rosso non ne ho visto e non ho vomitato. Non ho mangiato liquirizia e non prendo ferro.", "Dolore epigastrico da 2 settimane; nessun vomito di sangue né sangue rosso dal retto; nessun alimento o farmaco che colori le feci"],
    ["D", "Per l'artrosi del ginocchio prendo il ketoprofene da un mese, anche due bustine al giorno. Poi la cardioaspirina, dopo l'infarto. Niente protettore per lo stomaco. Allergie nessuna.", "Ketoprofene quotidiano da un mese insieme ad aspirina a basse dosi, senza gastroprotezione; nessuna allergia"],
    ["R", "Un infarto otto anni fa, con uno stent. Dieci anni fa un'ulcera, curata.", "Infarto con stent 8 anni fa; ulcera peptica pregressa"],
    ["S", "Fumo dieci sigarette. Due bicchieri di vino al giorno.", "Fumatore (10 sigarette al giorno); 2 bicchieri di vino al giorno"],
    ["F", "Niente di particolare.", "Familiarità negativa"]
  ],
  pv: { pa: "102/64", fc: 108, fr: 18, sat: 97, t: 36.5, kg: 78, cm: 172 },
  gen: "+Pallido, un po' sudato; in piedi la pressione scende a 88/56. Vigile e orientato.",
  eo: {
    rettale: "*Sul guanto feci nere, lucide e appiccicose, dall'odore pungente: è melena. Nessuna massa; prostata regolare.",
    "addome-palp": "*Dolore alla pressione profonda in epigastrio; addome trattabile, senza difesa.",
    occhi: "+Congiuntive molto pallide.",
    polso: "+Polso frequente e piccolo.",
    peristalsi: "+Peristalsi vivace.",
    fegato: "Fegato non palpabile; nessun segno di malattia cronica del fegato.",
    mcburney: "Blumberg negativo: nessun segno di perforazione.",
    cuore: "Toni frequenti e ritmici, nessun soffio."
  },
  dx: ["Emorragia digestiva alta da ulcera peptica da FANS e aspirina", "~Sanguinamento da varici esofagee", "Tumore del colon destro", "Emorroidi sanguinanti", "Gastroenterite"],
  es: ["+Emocromo, gruppo sanguigno e prove crociate", "+Creatinina e azotemia, PT e aPTT", "+Gastroscopia entro 24 ore", "+ECG", "Colonscopia come primo esame", "Ricerca del sangue occulto nelle feci", "Radiografia del tubo digerente con bario", "Sierologia per Helicobacter pylori come unico esame"],
  tx: ["Invio subito in pronto soccorso: sospendere il ketoprofene, due accessi venosi e liquidi, inibitore di pompa protonica per vena e gastroscopia entro 24 ore; poi ricerca dell'Helicobacter e, per il dolore, paracetamolo; l'aspirina si riprende presto, con il gastroprotettore", "Un antiacido e controllo fra una settimana", "Cambiare antinfiammatorio e aggiungere il ferro", "~Inibitore di pompa per bocca a casa, sospendendo il ketoprofene, senza gastroscopia"],
  why: "Le feci nere e maleodoranti sono sangue digerito: un sanguinamento della parte alta del tubo digerente. Polso frequente, pressione che cala in piedi e pallore dicono che la perdita è importante. La causa più probabile è un'ulcera da FANS: bloccando la COX-1 tolgono alla mucosa le prostaglandine che la proteggono (muco, bicarbonato, flusso di sangue), e l'aspirina aggiunge il suo effetto sulle piastrine. Qui i fattori di rischio ci sono tutti: più di 65 anni, un'ulcera pregressa, FANS più aspirina, nessun gastroprotettore. L'azotemia sale perché il sangue viene digerito e assorbito. La gastroscopia entro 24 ore fa la diagnosi e ferma il sanguinamento. Il paracetamolo non danneggia lo stomaco; l'aspirina, dopo uno stent, va ripresa in pochi giorni sotto inibitore di pompa.",
  ctrl: {
    dopo: "dieci giorni",
    dice: "Mi hanno tenuto quattro giorni in ospedale e mi hanno dato due sacche di sangue. Adesso le feci sono tornate normali. Ma per il ginocchio che cosa prendo?",
    referti: [["Emoglobina all'arrivo in pronto soccorso", "7,4 g/dl", "13-17", "+"], ["Azotemia", "98 mg/dl", "15-50", "+"], ["Creatinina", "1,0 mg/dl", "0,7-1,2"], ["Gastroscopia", "Ulcera di 12 mm dell'antro dello stomaco con un vaso visibile, trattata con clip e adrenalina", "", "+"], ["Test rapido per Helicobacter pylori sulla biopsia", "Positivo", "negativo", "+"], ["Emoglobina di oggi", "10,1 g/dl", "13-17", "+"]],
    q1: ["Ulcera dello stomaco che ha sanguinato, con due cause insieme: i FANS e l'Helicobacter pylori", "Tumore dello stomaco già certo", "Sanguinamento da varici dell'esofago"],
    q2: ["Inibitore di pompa, terapia per eliminare l'Helicobacter, niente più FANS (paracetamolo e fisioterapia), aspirina con gastroprotezione e gastroscopia di controllo con biopsie", "Riprendere il ketoprofene con un antiacido al bisogno", "Sospendere per sempre l'aspirina"],
    why: "L'azotemia alta con creatinina normale è tipica del sanguinamento alto. Un'ulcera con un vaso visibile si tratta in endoscopia e poi con l'inibitore di pompa. FANS ed Helicobacter sommano i loro danni: il batterio va eliminato, e l'eliminazione controllata. L'ulcera dello stomaco, a differenza di quella del duodeno, va ricontrollata con biopsie per escludere un tumore. L'aspirina dopo un infarto protegge da un altro infarto: si continua, con il gastroprotettore."
  }
},
{
  id: "oppioidi", c: "farmacologia", cap: "Analgesici oppioidi, adiuvanti e nuovi analgesici",
  nome: "Ines Cattaneo", s: "f", eta: 81, look: { capelli: "raccolti" }, segni: ["cianosi"], espr: "neutro", parla: "La figlia di Ines",
  motivo: "La mamma da stamattina dorme sempre: la chiamo, apre gli occhi, dice due parole e si riaddormenta. Respira piano piano. Ieri sera aveva tanto dolore alla schiena e le ho messo la borsa dell'acqua calda.",
  sint: "Sonnolenza marcata da stamattina e respiro lento in una donna di 81 anni in cura con un oppioide",
  anam: [
    ["D", "Ha il cerotto di fentanil per i crolli delle vertebre, da cambiare ogni tre giorni. Ieri gliel'ha cambiato la badante… ora che ci penso, non so se ha tolto quello vecchio. La sera prende anche le gocce per dormire.", "Fentanil in cerotto; possibile doppio cerotto; benzodiazepina serale"],
    ["P", "Ieri sera era lucida. La borsa dell'acqua calda l'ha tenuta sulla schiena tutta la notte, proprio sopra il cerotto. Non è caduta, non ha battuto la testa, non ha la febbre.", "Calore applicato sopra il cerotto per tutta la notte; nessun trauma cranico né febbre"],
    ["R", "Osteoporosi con le vertebre rotte, pressione alta, e i reni che funzionano poco.", "Osteoporosi con fratture vertebrali; ipertensione; insufficienza renale cronica"],
    ["Ha il diabete? Ieri ha mangiato e bevuto?", "Non è diabetica. Ieri ha mangiato come sempre.", "Non diabetica; alimentazione regolare fino a ieri"],
    ["È allergica a qualche farmaco?", "No, a niente.", "Nessuna allergia"]
  ],
  pv: { pa: "104/60", fc: 56, fr: 8, sat: 88, t: 36.2, kg: 52, cm: 155 },
  gen: "+Soporosa: apre gli occhi se la chiami forte, risponde con poche parole e si riaddormenta. Respiro lento e superficiale, 8 atti al minuto.",
  eo: {
    pupille: "*Pupille a punta di spillo da entrambi i lati, che quasi non reagiscono alla luce.",
    mentale: "*Soporosa, risvegliabile con la voce; nei pochi secondi in cui resta sveglia è orientata, poi si riaddormenta.",
    "torace-isp": "*Atti respiratori rari e superficiali, 8 al minuto, con pause; labbra bluastre.",
    "cute-isp": "*Due cerotti di fentanil sulla schiena: uno nuovo e uno vecchio non tolto; la pelle sotto è calda e arrossata.",
    peristalsi: "+Peristalsi ridotta.",
    vescica: "+Globo vescicale palpabile sopra il pube.",
    polmoni: "+Murmure vescicolare ridotto su tutto l'ambito, perché ventila poco; nessun rumore aggiunto.",
    babinski: "Riflesso cutaneo plantare in flessione da entrambi i lati; nessun deficit di un lato."
  },
  dx: ["Intossicazione da oppioidi (fentanil in cerotto) con depressione del respiro", "~Intossicazione da benzodiazepine", "Ictus", "Ipoglicemia", "Sepsi"],
  es: ["+Glicemia capillare subito", "+Emogasanalisi arteriosa", "+ECG, creatinina ed elettroliti", "TC dell'encefalo prima di ogni cura", "Esame tossicologico delle urine prima di dare l'antidoto", "Elettroencefalogramma", "Radiografia della colonna"],
  tx: ["Togliere tutti e due i cerotti, dare ossigeno e aiutare il respiro, naloxone a piccole dosi ripetute fino a un respiro valido; chiamare il 112: va osservata a lungo, perché il fentanil del cerotto dura più del naloxone", "Flumazenil", "Caffè forte, farla camminare e rivederla domani", "~Una fiala intera di naloxone in una volta e, appena si sveglia, a casa"],
  why: "Sopore, respiro lento e pupille a punta di spillo sono la triade dell'intossicazione da oppioidi. Qui le cause sono due: un cerotto in più e il calore, che dilata i vasi della pelle e fa assorbire molto più fentanil; l'età, il rene che funziona poco e la benzodiazepina aumentano il rischio. Prima viene il respiro: ossigeno e ventilazione. Il naloxone, che occupa i recettori mu al posto dell'oppioide, si dà a piccole dosi ripetute, guardando il respiro e non il risveglio completo: una dose piena, in chi prende oppioidi da tempo, scatena dolore e astinenza. Dura 30-90 minuti, mentre il deposito di fentanil sotto la pelle continua a rilasciare farmaco per molte ore dopo aver tolto il cerotto: per questo serve l'osservazione in ospedale. La glicemia va sempre misurata in chi è soporoso.",
  ctrl: {
    dopo: "cinque giorni",
    dice: "La mamma è tornata a casa ieri, è sveglia e lucida. Però ha di nuovo male alla schiena, e io ho paura a rimetterle il cerotto.",
    referti: [["Glicemia capillare", "104 mg/dl", "70-140"], ["Emogasanalisi all'arrivo", "pH 7,24; pCO₂ 68 mmHg; pO₂ 54 mmHg", "pH 7,35-7,45; pCO₂ 35-45", "+"], ["Risposta al naloxone", "Respiro da 8 a 16 atti al minuto in pochi minuti; poi infusione continua per 14 ore", "", "+"], ["Creatinina", "1,6 mg/dl (filtrato 28 ml/min)", "0,5-1,1", "+"], ["TC dell'encefalo", "Nessuna lesione acuta", ""]],
    q1: ["Acidosi respiratoria perché respirava troppo poco, corretta dal naloxone: conferma dell'intossicazione da oppioidi, favorita dal rene che funziona poco", "Acidosi metabolica da sepsi", "Ictus del tronco encefalico"],
    q2: ["Riprendere un oppioide a dose più bassa con regole scritte (un solo cerotto, la data sul cerotto, niente fonti di calore), sospendere le gocce per dormire e aggiungere un lassativo", "Mai più oppioidi: solo FANS a dose piena", "Rimettere lo stesso cerotto e la borsa dell'acqua calda"],
    why: "pH basso con pCO₂ alta è un'acidosi respiratoria: la paziente respirava troppo poco. La risposta rapida al naloxone conferma la causa. Il dolore va comunque curato: si riparte con una dose più bassa e con regole semplici per chi la assiste. I FANS, con un filtrato di 28 ml/min, sono controindicati. Benzodiazepine e oppioidi insieme sommano l'effetto sul respiro; la stipsi da oppioidi non passa con il tempo e va prevenuta."
  }
},
{
  id: "serotonina", c: "farmacologia", cap: "Antidepressivi",
  nome: "Marco Vitale", s: "m", eta: 46, segni: ["sudore", "tremore"], espr: "ansia",
  motivo: "Da ieri sera non sto fermo: tremo, sudo, ho il cuore a mille e ogni tanto le gambe fanno degli scatti da sole. Ho anche la diarrea. Non capisco che cosa mi sta succedendo.",
  sint: "Agitazione, tremore, sudorazione, scatti muscolari e diarrea da ieri sera",
  anam: [
    ["D", "Prendo la paroxetina da due anni per la depressione. Tre giorni fa al pronto soccorso, per il mal di schiena, mi hanno dato il tramadolo in gocce: ieri ne ho prese di più, perché il dolore non passava. Per la tosse prendo uno sciroppo con il destrometorfano. Allergie nessuna.", "Paroxetina da 2 anni; tramadolo da 3 giorni con dose aumentata ieri; destrometorfano; nessuna allergia"],
    ["P", "È cominciato ieri sera, poche ore dopo le gocce. Non ho mal di testa e non ho il collo rigido. Stanotte non ho chiuso occhio.", "Esordio poche ore dopo l'aumento del tramadolo; nessuna cefalea né rigidità nucale; insonnia"],
    ["R", "La depressione, che con la cura va bene. Niente altro.", "Depressione in buon compenso"],
    ["S", "Non bevo e non uso droghe. Tre caffè al giorno.", "Niente alcol né sostanze"],
    ["Ha cominciato da poco farmaci per la nausea o tranquillanti forti?", "No, nessun farmaco di quel tipo.", "Nessun antipsicotico né antiemetico che blocca la dopamina"]
  ],
  pv: { pa: "158/96", fc: 118, fr: 20, sat: 98, t: 38.3, kg: 80, cm: 178 },
  gen: "+Agitato, non riesce a stare seduto; sudato, con la pelle calda. Vigile e orientato.",
  eo: {
    "rot-inf": "*Riflessi rotulei e achillei molto vivaci da entrambi i lati; alla caviglia si provoca un clono che non si esaurisce.",
    tremore: "*Tremore fine delle mani e scosse muscolari improvvise (mioclonie), più evidenti alle gambe.",
    pupille: "*Pupille dilatate da entrambi i lati, che reagiscono alla luce.",
    motilita: "+Qualche scossa ritmica degli occhi nello sguardo di lato (clono oculare).",
    peristalsi: "+Peristalsi molto vivace.",
    "cute-isp": "+Cute calda e molto sudata.",
    meningei: "Collo mobile, nessuna rigidità nucale.",
    "forza-inf": "Forza conservata; il tono è un po' più alto alle gambe, senza rigidità «a tubo di piombo»."
  },
  dx: ["Sindrome serotoninergica da paroxetina, tramadolo e destrometorfano", "Sindrome maligna da neurolettici", "~Sintomi da sospensione dell'antidepressivo", "Attacco di panico", "Meningite"],
  es: ["+CPK, creatinina ed elettroliti", "+ECG", "Dosaggio della serotonina nel sangue", "TC dell'encefalo", "Rachicentesi", "Elettroencefalogramma", "Ormoni tiroidei come unico esame"],
  tx: ["Sospendere subito tramadolo, destrometorfano e paroxetina e inviarlo in pronto soccorso: benzodiazepine per agitazione e scosse, liquidi, raffreddamento; nelle forme che non migliorano, ciproeptadina", "Aumentare la paroxetina: è l'ansia che torna", "Paracetamolo per la febbre e riposo a casa", "~Sospendere solo il tramadolo e rivederlo fra una settimana"],
  why: "Poche ore dopo aver sommato più farmaci che aumentano la serotonina (un SSRI, il tramadolo e il destrometorfano) compaiono i tre gruppi di segni: mente alterata (agitazione), sistema autonomo iperattivo (febbre, sudore, polso e pressione alti, diarrea, pupille dilatate) e muscoli ipereccitabili (tremore, mioclonie, riflessi vivaci e soprattutto clono). Il clono, più evidente alle gambe, è il segno che più aiuta. La diagnosi è clinica: la serotonina nel sangue non serve. La sindrome maligna da neurolettici, con cui si confonde, nasce in giorni dopo un farmaco che blocca la dopamina e dà rigidità a tubo di piombo con riflessi deboli. La febbre viene dai muscoli: gli antipiretici non funzionano, servono benzodiazepine e raffreddamento. La paroxetina, inoltre, blocca l'enzima CYP2D6 che attiva il tramadolo: lo rende meno efficace sul dolore e spinge ad aumentarne la dose.",
  ctrl: {
    dopo: "una settimana",
    dice: "In ospedale mi hanno tenuto una notte: il giorno dopo non tremavo più. Adesso ho paura a riprendere l'antidepressivo, ma senza sto male.",
    referti: [["CPK", "1.240 U/l", "sotto 190", "+"], ["Creatinina", "0,9 mg/dl", "0,7-1,2"], ["Sodio e potassio", "Nella norma", ""], ["ECG", "Tachicardia sinusale a 116 al minuto; QT nella norma", "", "+"], ["Temperatura dopo 12 ore", "36,8 °C", ""], ["Visita di oggi", "Nessun tremore, riflessi normali, nessun clono", ""]],
    q1: ["Lieve danno dei muscoli (CPK alto) senza danno del rene, e quadro risolto in 24 ore dalla sospensione: conferma della sindrome serotoninergica", "Infarto del miocardio", "Rabdomiolisi con insufficienza renale acuta"],
    q2: ["Riprendere l'antidepressivo da solo, d'accordo con lo psichiatra; per il dolore paracetamolo o un FANS e niente tramadolo; dargli l'elenco dei farmaci e dei prodotti da non associare", "Mai più antidepressivi", "Riprendere paroxetina e tramadolo a metà dose"],
    why: "Le forme lievi e moderate si risolvono in 24-72 ore dopo aver tolto i farmaci responsabili: è un altro elemento a favore della diagnosi. Il CPK alto viene dall'iperattività dei muscoli e va controllato per il rischio di danno al rene. L'antidepressivo da solo era ben tollerato da due anni: il problema è stata l'associazione. Tramadolo, destrometorfano, triptani, linezolid e iperico sono le associazioni da evitare o da sorvegliare."
  }
},
{
  id: "pneumococco", c: "microbiologia", cap: "Streptococcus pneumoniae",
  nome: "Enrico Palumbo", s: "m", eta: 58, look: { barba: "corta" }, segni: ["sudore"], espr: "dolore",
  motivo: "Ieri pomeriggio mi è venuto un brivido fortissimo, battevo i denti, e poi la febbre a 39 e mezzo. Ho una fitta al fianco destro quando respiro a fondo o tossisco, e sputo un catarro color ruggine.",
  sint: "Brivido scuotente, febbre a 39,5 °C, dolore al torace destro con il respiro e tosse con catarro rugginoso da ieri",
  anam: [
    ["P", "Un solo brivido, lungo, e poi la febbre. La settimana scorsa avevo il raffreddore. Mi manca un po' il fiato quando faccio le scale.", "Esordio brusco con un brivido unico dopo un raffreddore; lieve affanno da sforzo"],
    ["R", "Ho il diabete, con la metformina. Mai avuto polmoniti. La milza ce l'ho.", "Diabete di tipo 2; nessuna splenectomia"],
    ["S", "Fumo un pacchetto al giorno da trent'anni. Un paio di birre la sera.", "Fumatore (30 pacchetti-anno); alcol moderato"],
    ["V", "Nessun viaggio, niente alberghi o terme. In casa stanno tutti bene. Uccelli non ne tengo.", "Nessun viaggio né soggiorno in strutture; nessun contatto con malati o con volatili"],
    ["D", "Metformina. Il vaccino per l'influenza l'ho fatto, quello per la polmonite no. Allergie nessuna: la penicillina l'ho già presa.", "Metformina; vaccinato per l'influenza, non per lo pneumococco; nessuna allergia alle penicilline"]
  ],
  pv: { pa: "124/76", fc: 108, fr: 24, sat: 94, t: 39.3, kg: 82, cm: 175 },
  gen: "+Febbrile e sudato, respira un po' in fretta e si tiene il fianco destro; vigile e orientato.",
  eo: {
    polmoni: "*Alla base destra soffio bronchiale e rantoli crepitanti a fine inspirazione; a sinistra è normale.",
    fvt: "*Fremito vocale tattile aumentato alla base destra.",
    "torace-perc": "*Suono ottuso alla base destra; altrove è chiaro.",
    "torace-isp": "+L'emitorace destro si espande meno del sinistro; respiro frequente e superficiale.",
    viso: "+Vescicole di herpes sul labbro superiore; guance arrossate.",
    cuore: "Toni frequenti e ritmici, nessun soffio.",
    mentale: "Vigile, orientato nel tempo e nello spazio.",
    meningei: "Nessuna rigidità nucale."
  },
  dx: ["Polmonite lobare da Streptococcus pneumoniae", "~Polmonite da Legionella o da germi atipici", "Embolia polmonare", "Bronchite acuta", "Tubercolosi polmonare"],
  es: ["+Radiografia del torace", "+Emocromo, PCR, azotemia, creatinina e glicemia", "+Antigene urinario dello pneumococco (e della Legionella)", "TC del torace come primo esame", "Broncoscopia", "Spirometria", "D-dimero"],
  tx: ["Amoxicillina ad alte dosi per bocca (1 g tre volte al giorno) per 5-7 giorni, liquidi e paracetamolo; rivederlo entro 48-72 ore; a guarigione, vaccino contro lo pneumococco e smettere di fumare", "~Azitromicina da sola", "Ciprofloxacina", "Cortisone e sciroppo per la tosse"],
  why: "Brivido unico e scuotente, febbre alta, dolore con il respiro, catarro rugginoso e un lobo pieno invece che aerato (soffio bronchiale, crepitii, fremito aumentato, suono ottuso) sono la polmonite da pneumococco: un diplococco Gram-positivo a forma di lancia, alfa-emolitico, sensibile all'optochina e solubile nella bile, con una capsula di polisaccaridi che lo protegge dalla fagocitosi ed è il bersaglio dei vaccini. La radiografia conferma; l'antigene urinario dà la causa in pochi minuti. Non è confuso, respira meno di 30 volte al minuto, ha una buona pressione e meno di 65 anni: si cura a casa, ma diabete e saturazione al 94% chiedono di rivederlo presto. L'amoxicillina ad alte dosi supera la ridotta sensibilità alla penicillina; in Italia circa un ceppo su quattro resiste ai macrolidi, e la ciprofloxacina agisce poco sullo pneumococco.",
  ctrl: {
    dopo: "tre giorni", espr: "neutro",
    dice: "La febbre è scesa ieri e il fianco fa meno male. Ho ancora la tosse. Devo rifare la lastra?",
    referti: [["Radiografia del torace", "Addensamento omogeneo del lobo inferiore destro con broncogramma aereo; nessun versamento", "", "+"], ["Globuli bianchi", "17.600/µl, neutrofili 88%", "4.000-10.000", "+"], ["PCR", "21 mg/dl", "sotto 0,5", "+"], ["Azotemia", "38 mg/dl", "15-50"], ["Antigene urinario dello pneumococco", "Positivo", "negativo", "+"], ["Antigene urinario della Legionella", "Negativo", "negativo"], ["Visita di oggi", "Temperatura 37,1 °C; respiro 18 al minuto; saturazione 97%", ""]],
    q1: ["Polmonite lobare da pneumococco, che sta rispondendo all'amoxicillina", "Polmonite da Legionella: bisogna cambiare antibiotico", "Polmonite complicata da pus nella pleura"],
    q2: ["Finire i 5-7 giorni di amoxicillina; radiografia di controllo dopo 6-8 settimane, perché ha più di 50 anni e fuma; poi il vaccino contro lo pneumococco", "Proseguire l'antibiotico per un mese", "Radiografia tutti i giorni finché non è pulita"],
    why: "La risposta alla cura si vede in 48-72 ore: la febbre scende, respiro e saturazione migliorano. La radiografia invece si pulisce in settimane e non va ripetuta subito; nei fumatori sopra i 50 anni un controllo a 6-8 settimane serve a escludere un tumore nascosto dietro la polmonite. Bastano 5-7 giorni di antibiotico se la febbre manca da almeno 48 ore. Il vaccino coniugato protegge dalle forme invasive."
  }
},
{
  id: "zoster", c: "microbiologia", cap: "Il virus della varicella e dello zoster",
  nome: "Carla Donati", s: "f", eta: 72, segni: ["zoster"], espr: "dolore",
  motivo: "Da quattro giorni ho un bruciore fortissimo qui, sotto il seno sinistro, che gira verso la schiena: sembra una cintura di fuoco. Ieri, nello stesso punto, sono spuntate delle bollicine.",
  sint: "Dolore urente a fascia all'emitorace sinistro da 4 giorni; da ieri vescicole nella stessa sede",
  anam: [
    ["P", "Non sopporto nemmeno la maglia sulla pelle. Le bollicine sono solo da una parte, non passano la metà. Ho qualche linea di febbre. All'inizio pensavo al cuore.", "Dolore anche allo sfioramento; eruzione da un solo lato, che non supera la linea mediana; febbricola"],
    ["R", "La varicella l'ho avuta da bambina. Ho il diabete, e sei mesi fa ho perso mio marito: è un periodo pesante.", "Varicella nell'infanzia; diabete di tipo 2; lutto recente"],
    ["D", "La metformina e una pastiglia per la pressione. Niente cortisone né farmaci che abbassano le difese. Allergie nessuna.", "Metformina, antipertensivo; nessun immunosoppressore; nessuna allergia"],
    ["In casa ci sono bambini piccoli o donne in gravidanza?", "Mia nipote è al settimo mese e viene a trovarmi spesso. Mi ha detto che la varicella non l'ha mai avuta.", "Contatto abituale con una donna in gravidanza non immune alla varicella"],
    ["Ha fatto il vaccino contro il fuoco di Sant'Antonio?", "No, non sapevo nemmeno che esistesse.", "Non vaccinata per lo zoster"]
  ],
  pv: { pa: "142/84", fc: 84, fr: 16, sat: 98, t: 37.4, kg: 68, cm: 160 },
  gen: "Sofferente, tiene la maglia sollevata dalla pelle; vigile e orientata.",
  eo: {
    "cute-isp": "*Sull'emitorace sinistro, lungo una fascia che va dalla schiena allo sterno, gruppi di vescicole a contenuto limpido su chiazze rosse; l'eruzione si ferma alla linea mediana. Nessuna lesione altrove.",
    ascelle: "+Un linfonodo ascellare sinistro ingrandito e dolente.",
    "torace-isp": "+Anche lo sfioramento della pelle, nella fascia colpita, provoca un dolore vivo.",
    polmoni: "Murmure vescicolare normale, nessun rumore aggiunto.",
    cuore: "Toni validi e ritmici, nessun soffio.",
    occhi: "Occhi indenni; nessuna vescicola sulla fronte né sulla punta del naso.",
    facciale: "Nervi cranici indenni; nessuna vescicola nel padiglione dell'orecchio."
  },
  dx: ["Herpes zoster toracico (fuoco di Sant'Antonio)", "Infarto del miocardio", "~Herpes simplex", "Dermatite da contatto", "Impetigine"],
  es: ["+0Nessun esame: con un'eruzione tipica la diagnosi è clinica", "PCR per il virus sul liquido delle vescicole", "Sierologia per il virus varicella-zoster", "ECG ed enzimi cardiaci", "Radiografia del torace", "Biopsia della cute"],
  tx: ["Antivirale per bocca per 7 giorni (valaciclovir o famciclovir), da cominciare entro 72 ore dalle vescicole; cura del dolore a gradini, anche con gabapentin; lesioni coperte e niente contatti con la nipote finché non sono tutte croste", "Aciclovir in crema", "Cortisone in crema e antistaminico", "~Antivirale per bocca, senza cura del dolore né indicazioni sul contagio"],
  why: "Il virus della varicella resta per tutta la vita nei gangli dei nervi sensitivi; quando l'immunità cellulare cala (età, diabete, stress) si riattiva e scende lungo un nervo fino alla pelle: per questo il dolore precede di giorni le vescicole e l'eruzione segue il territorio di un nervo, da un solo lato, senza superare la linea mediana. La diagnosi è clinica. L'antivirale per bocca, iniziato entro 72 ore dall'eruzione, accorcia la malattia e riduce il dolore; la crema non serve. Sopra i 50 anni il rischio maggiore è la nevralgia che resta dopo la guarigione: il dolore va curato subito e bene. Le vescicole contengono virus: chi non ha avuto la varicella può prenderla (non lo zoster), e in gravidanza è pericolosa. Il vaccino ricombinante, offerto dai 65 anni e a chi ha il diabete, previene zoster e nevralgia.",
  ctrl: {
    dopo: "un mese", espr: "dolore",
    dice: "Le bolle sono sparite, sono rimaste solo delle macchie. Ma il bruciore c'è ancora: di notte mi sveglia, e basta il lenzuolo a farmi male.",
    referti: [["Visita di oggi", "Macchie rosate e piccole cicatrici nella fascia colpita; nessuna vescicola", "", "+"], ["Sensibilità", "Lo sfioramento con un batuffolo di cotone provoca dolore (allodinia)", "", "+"], ["Dolore, da 0 a 10", "7", "", "+"], ["Emoglobina glicata", "7,4%", "sotto 7", "+"], ["Filtrato renale", "72 ml/min", "oltre 60"]],
    q1: ["Lo zoster è guarito, ma il dolore dura da più di un mese: è avviata verso la nevralgia posterpetica", "Lo zoster è tornato", "Infezione batterica della pelle"],
    q2: ["Gabapentin o pregabalin a dose crescente, oppure amitriptilina a basse dosi; cerotto di lidocaina sulla zona; vaccino ricombinante quando sta meglio", "Un altro ciclo di antivirale", "Antinfiammatori a dose piena per sei mesi"],
    why: "La nevralgia posterpetica è il dolore che persiste dopo la guarigione della pelle (per definizione oltre tre mesi), tanto più probabile quanto più si è anziani. È un dolore da danno del nervo: risponde a gabapentin e pregabalin, agli antidepressivi triciclici a basse dosi e alla lidocaina sulla pelle, non agli antinfiammatori né agli antivirali. La dose di gabapentin e pregabalin dipende dal filtrato renale. Aver avuto lo zoster non protegge dalle recidive: il vaccino si fa lo stesso, a episodio risolto."
  }
},
{
  id: "sifilide", c: "microbiologia", cap: "La sifilide",
  nome: "Nicola Amato", s: "m", eta: 31, segni: ["esantema"], espr: "ansia",
  motivo: "Da una settimana ho delle macchie rosate su tutto il corpo, che non prudono. Le ho anche sui palmi delle mani e sotto i piedi. Mi sento un po' influenzato e ho i linfonodi ingrossati.",
  sint: "Eruzione diffusa non pruriginosa da una settimana, estesa a palmi e piante; malessere e linfonodi ingrossati",
  anam: [
    ["P", "Ho qualche linea di febbre e mal di gola. A ripensarci, due mesi fa avevo avuto una piccola ferita sul pene: non faceva male ed è andata via da sola in tre settimane, così non ci ho più pensato.", "Febbricola e mal di gola; due mesi fa ulcera genitale indolore, guarita da sola in 3 settimane"],
    ["Ha avuto rapporti senza preservativo negli ultimi mesi?", "Sì, negli ultimi sei mesi con tre persone diverse; con una anche sesso orale senza protezione. Da un mese ho una relazione stabile.", "Tre partner negli ultimi 6 mesi, rapporti non protetti anche orali; partner stabile da un mese"],
    ["R", "Mai avuto malattie importanti. L'ultimo test dell'HIV è di due anni fa, negativo.", "Anamnesi negativa; ultimo test HIV negativo 2 anni fa"],
    ["D", "Nessun farmaco nuovo nelle ultime settimane. Allergie nessuna: la penicillina l'ho presa da ragazzo senza problemi.", "Nessun farmaco recente; nessuna allergia alla penicillina"],
    ["S", "Lavoro in banca. Non fumo, non uso droghe.", "Impiegato; niente fumo né sostanze"]
  ],
  pv: { pa: "122/76", fc: 82, fr: 14, sat: 99, t: 37.5, kg: 74, cm: 180 },
  gen: "In buone condizioni generali; preoccupato. Vigile e orientato.",
  eo: {
    "cute-isp": "*Macchie e piccole papule rosa-ramate, che non prudono, simmetriche, su tronco e arti.",
    "mani-isp": "*Sui palmi (e sulle piante dei piedi) papule rosso-brune con un orletto di desquamazione.",
    "linfo-collo": "*Linfonodi piccoli, duri, mobili e non dolenti ai lati del collo e dietro la nuca.",
    "linfo-inguinali": "*Linfonodi inguinali ingranditi da entrambi i lati, duri e non dolenti.",
    faringe: "+Chiazze grigiastre, lisce, sulla mucosa delle guance e sulle tonsille (placche mucose).",
    genitali: "+Piccola cicatrice chiara sul solco del glande; attorno all'ano due rilievi piatti, umidi, grigiastri (condilomi piani).",
    milza: "Milza non palpabile."
  },
  dx: ["Sifilide secondaria", "Pitiriasi rosea di Gibert", "~Infezione acuta da HIV", "Reazione cutanea da farmaci", "Psoriasi guttata"],
  es: ["+Test treponemico (TPHA o immunoenzimatico) e non treponemico (RPR o VDRL) con il titolo", "+Test per HIV e per le altre infezioni a trasmissione sessuale (gonorrea, clamidia, epatiti)", "Biopsia della cute come primo esame", "Emocoltura", "Tampone faringeo per lo streptococco", "Prove allergologiche", "Rachicentesi in tutti i casi"],
  tx: ["Benzilpenicillina benzatinica 2,4 milioni di unità intramuscolo in dose unica; avvisarlo della reazione febbrile delle prime 24 ore; rintracciare e curare i partner; niente rapporti fino a guarigione; RPR di controllo a 3, 6 e 12 mesi", "Cortisone in crema e antistaminico", "Amoxicillina per bocca per sei giorni", "~Doxiciclina per 14 giorni, anche se non è allergico alla penicillina"],
  why: "Un'eruzione che non prude e che prende anche palmi e piante, con linfonodi duri e indolenti dappertutto, placche sulle mucose e condilomi piani, due mesi dopo un'ulcera genitale indolore guarita da sola: è la sifilide secondaria, la fase in cui il Treponema pallidum si è diffuso con il sangue. Le lesioni umide sono molto contagiose. Il treponema non si coltiva: la diagnosi è sierologica, con un test treponemico (che resta positivo a vita) e uno non treponemico, il cui titolo segue l'attività della malattia e deve scendere di almeno quattro volte dopo la cura. Chi ha un'infezione a trasmissione sessuale va controllato per le altre, HIV per primo. La cura è una sola iniezione di penicillina benzatinica; la reazione di Jarisch-Herxheimer (febbre e brividi nelle prime ore) non è un'allergia. La doxiciclina è l'alternativa per chi è allergico.",
  ctrl: {
    dopo: "tre mesi",
    dice: "Ho fatto la puntura e la sera ho avuto la febbre, proprio come mi aveva avvisato. Le macchie sono sparite in due settimane. Ho portato gli esami di controllo.",
    referti: [["Test treponemico (TPHA) alla diagnosi", "Positivo", "negativo", "+"], ["RPR alla diagnosi", "1:64", "negativo", "+"], ["Test per HIV (antigene e anticorpi)", "Negativo", "negativo"], ["Gonorrea e clamidia (test molecolari)", "Negativi", "negativi"], ["RPR dopo 3 mesi", "1:8", "", "+"], ["TPHA dopo 3 mesi", "Positivo", "", "+"]],
    q1: ["Risposta adeguata alla cura: l'RPR è sceso di otto volte; il TPHA resta positivo per tutta la vita", "Cura fallita: il TPHA è ancora positivo", "Nuova infezione: l'RPR non è diventato negativo"],
    q2: ["Controllare l'RPR a 6 e 12 mesi, ripetere il test HIV, verificare che i partner siano stati curati e parlare di preservativo e di profilassi pre-esposizione", "Ripetere subito tre iniezioni di penicillina", "Nessun altro controllo"],
    why: "La cura si giudica dal test non treponemico: un calo del titolo di almeno quattro volte (due diluizioni) in 6-12 mesi vuol dire successo; da 1:64 a 1:8 il calo è di otto volte. Il test treponemico resta positivo per sempre e non serve a seguire la malattia. Un titolo che risale di quattro volte indica una nuova infezione o un fallimento. La sifilide facilita la trasmissione dell'HIV: il test va ripetuto dopo il periodo finestra."
  }
},
{
  id: 'scompenso', c: 'cardiologia', cap: 'Scompenso cardiaco',
  nome: 'Giorgio Ferri', s: 'm', eta: 76, look: { capelli: 'calvo', occhiali: true }, segni: ['edemi'], espr: 'ansia',
  motivo: 'Buongiorno. Da un paio di settimane mi manca il fiato: prima solo in salita, adesso anche per fare le scale di casa. Di notte devo dormire con tre cuscini, se no mi sento soffocare. E la sera ho le caviglie gonfie come palloni.',
  sint: 'Dispnea da sforzo ingravescente da 2 settimane, ortopnea, edemi alle caviglie',
  anam: [
    ['P', 'Una notte mi sono svegliato di colpo senza fiato e mi sono dovuto sedere sul bordo del letto con la finestra aperta. Ho preso tre chili in dieci giorni, anche se mangio poco. Dolore al petto no.', 'Dispnea parossistica notturna; +3 kg in 10 giorni; nega dolore toracico'],
    ['R', 'Sei anni fa ho avuto un infarto e mi hanno messo due stent. Ho la pressione alta da vent\'anni e il diabete, che tengo a bada con le pastiglie.', 'IMA 6 anni fa trattato con 2 stent; ipertensione arteriosa; diabete tipo 2 in terapia orale'],
    ['F', 'Mio padre è morto di cuore a settant\'anni. Mia madre aveva il diabete.', 'Padre morto per cardiopatia a 70 anni; madre diabetica'],
    ['S', 'Sono in pensione, facevo il camionista. Ho fumato fino all\'infarto, poi basta. Un bicchiere di vino a pranzo. E con le feste, lo ammetto, ho esagerato con salumi e formaggi.', 'Ex fumatore (40 pacchetti-anno, smesso 6 anni fa); vino ai pasti; recente eccesso di sale'],
    ['D', 'Prendo la cardioaspirina, la statina, la metformina e il ramipril per la pressione. Il bisoprololo l\'ho lasciato da solo un mese fa: mi sentivo stanco. Allergie nessuna.', 'ASA, atorvastatina, metformina, ramipril; ha sospeso da sé il bisoprololo un mese fa; nessuna allergia']
  ],
  pv: { pa: '152/94', fc: 108, fr: 24, sat: 91, t: 36.5, kg: 86, cm: 172 },
  gen: '+Ortopnoico: sta meglio con il busto sollevato e parla a frasi brevi. Vigile e orientato, colorito un po\' pallido.',
  eo: {
    giugulari: '*Giugulari turgide anche con il busto a 45°; reflusso epato-giugulare positivo.',
    polmoni: '*Rantoli crepitanti fini, a fine inspirazione, alle basi di entrambi i polmoni, fino a metà dei campi.',
    'torace-perc': '+Lieve ottusità alla base destra, che si muove poco con il respiro: piccolo versamento.',
    cuore: '*Toni frequenti; terzo tono alla punta (galoppo protodiastolico); soffio olosistolico 2/6 alla punta.',
    itto: '+Itto spostato in basso e all\'esterno, nel VI spazio intercostale sulla linea ascellare anteriore.',
    edemi: '*Edemi declivi con la fossetta fino a metà gamba, bilaterali e simmetrici.',
    fegato: '+Fegato palpabile 3 cm sotto l\'arcata, a margine smusso, un po\' dolente.',
    polpacci: 'Polpacci morbidi, simmetrici e non dolenti; Homans negativo.'
  },
  dx: ['Scompenso cardiaco congestizio riacutizzato', '~Polmonite bilaterale', 'Riacutizzazione di BPCO', 'Embolia polmonare', 'Sindrome nefrosica'],
  es: ['+NT-proBNP', '+ECG a 12 derivazioni', '+Ecocardiogramma', '+Radiografia del torace', '+Creatinina, elettroliti ed emocromo', 'Coronarografia urgente', 'Spirometria con test di broncodilatazione', 'D-dimero'],
  tx: ['Diuretico dell\'ansa (furosemide); poi riprendere il beta-bloccante e completare la terapia dello scompenso (sacubitril/valsartan, antialdosteronico, gliflozina); poco sale e peso ogni mattina', 'Antibiotico (amoxicillina-clavulanato) e controllo fra una settimana', 'Broncodilatatore inalatorio e cortisone per bocca', 'Eparina a basso peso molecolare e richiesta di angio-TC'],
  why: 'Dispnea da sforzo, ortopnea e dispnea parossistica notturna in chi ha già avuto un infarto raccontano una congestione di origine cardiaca. L\'esame lo conferma: giugulari turgide e reflusso epato-giugulare (congestione sistemica), rantoli crepitanti alle basi (congestione polmonare), terzo tono (riempimento rapido di un ventricolo dilatato) ed edemi declivi. A far precipitare le cose sono il beta-bloccante sospeso e il sale delle feste. L\'NT-proBNP alto sostiene la diagnosi, l\'ecocardiogramma misura la frazione di eiezione, ECG e radiografia cercano la causa e i segni di congestione; creatinina ed elettroliti servono prima di dare il diuretico.'
},
{
  id: 'tvp', c: 'cardiologia', cap: 'Trombosi venosa profonda ed embolia polmonare',
  nome: 'Chiara Lombardi', s: 'f', eta: 34, segni: ['gamba-gonfia'], espr: 'dolore',
  motivo: 'Da tre giorni ho il polpaccio sinistro gonfio e mi fa male, soprattutto quando cammino. Pensavo a uno stiramento, ma non passa: stamattina la gamba era ancora più gonfia di ieri.',
  sint: 'Dolore e gonfiore del polpaccio sinistro da 3 giorni, in peggioramento',
  anam: [
    ['P', 'Sono tornata la settimana scorsa da New York: dodici ore di volo, quasi sempre seduta. Il dolore è cominciato due giorni dopo. Fiato corto o dolore al petto no, per fortuna.', 'Volo intercontinentale di 12 ore una settimana fa; esordio 2 giorni dopo; nega dispnea e dolore toracico'],
    ['R', 'Niente di importante: l\'appendicite da ragazzina. Trombosi mai.', 'Appendicectomia in età giovanile; nessun episodio tromboembolico'],
    ['F', 'Mia madre ha avuto una trombosi alla gamba dopo aver partorito mio fratello.', 'Madre con TVP nel post-partum'],
    ['S', 'Faccio l\'avvocata, sto molto seduta. Fumo una decina di sigarette al giorno. Alcol poco.', 'Lavoro sedentario; fumatrice (10 sigarette al giorno)'],
    ['D', 'Prendo la pillola anticoncezionale da cinque anni. Allergie nessuna.', 'Estroprogestinico orale da 5 anni; nessuna allergia'],
    ['G', 'Il ciclo è regolare, l\'ultimo due settimane fa. Gravidanze nessuna.', 'Cicli regolari, ultima mestruazione 2 settimane fa; nessuna gravidanza']
  ],
  pv: { pa: '124/78', fc: 92, fr: 16, sat: 98, t: 37.3, kg: 63, cm: 168 },
  gen: 'Vigile e orientata, in buone condizioni generali; respira senza fatica.',
  eo: {
    'gambe-isp': '*Gamba sinistra più grossa della destra, con cute tesa, lucida e un po\' arrossata; vene superficiali più evidenti.',
    polpacci: '*Polpaccio sinistro teso e dolente alla palpazione profonda, 3,5 cm più grosso del destro; Homans positivo a sinistra.',
    edemi: '*Edema con la fossetta alla caviglia e alla gamba sinistra; a destra niente.',
    'polsi-inf': 'Polsi pedidi e tibiali posteriori presenti e simmetrici.',
    polmoni: 'Murmure vescicolare normale, nessun rumore aggiunto.',
    cuore: 'Toni validi e ritmici, un po\' frequenti; nessun soffio, secondo tono non rinforzato.'
  },
  dx: ['Trombosi venosa profonda della gamba sinistra', 'Stiramento del gastrocnemio', 'Rottura di una cisti di Baker', '~Tromboflebite superficiale', 'Erisipela della gamba'],
  es: ['+Ecocolordoppler venoso della gamba (ecografia con compressione)', '+Emocromo con piastrine, creatinina, PT e aPTT', 'D-dimero', 'Angio-TC del torace', 'Test per la trombofilia', 'Radiografia della gamba', 'Risonanza magnetica del polpaccio'],
  tx: ['Anticoagulante orale diretto (rivaroxaban o apixaban) per almeno 3 mesi; sospendere la pillola e scegliere una contraccezione senza estrogeni', 'Riposo a letto per una settimana e un antinfiammatorio', 'Aspirina 100 mg al giorno e calza elastica', '~Eparina a basso peso molecolare per 10 giorni, poi basta'],
  why: 'Gonfiore e dolore di un solo polpaccio, con edema e vene superficiali più evidenti, dopo un lungo volo e in una donna che fuma e prende la pillola: la probabilità clinica di trombosi venosa profonda è alta (Wells ≥ 2). Con una probabilità alta si va diretti all\'ecografia con compressione: il D-dimero serve a escludere la trombosi quando la probabilità è bassa, qui non aggiungerebbe niente. Gli esami del sangue servono prima di cominciare l\'anticoagulante, da proseguire per almeno tre mesi perché la trombosi ha una causa scatenante; gli estrogeni vanno tolti. Nessun segno di embolia polmonare, ma va spiegato quando correre in pronto soccorso: fiato corto, dolore al petto, svenimento.'
},
{
  id: "pielonefrite", c: "nefrologia", cap: "Infezioni delle vie urinarie e pielonefrite",
  nome: "Giulia Martini", s: "f", eta: 26, segni: ["rossore"], espr: "dolore",
  motivo: "Da tre giorni brucio quando faccio la pipì e ci vado di continuo. Pensavo fosse la solita cistite, ma da ieri ho la febbre alta con i brividi e un dolore forte qui dietro, sul fianco destro.",
  sint: "Disuria e pollachiuria da 3 giorni; da ieri febbre con brividi e dolore al fianco destro",
  anam: [
    ["P", "La febbre è arrivata a 39,5. Stamattina ho vomitato una volta, ma i liquidi riesco a tenerli. Le urine sono torbide e hanno un odore forte.", "Febbre fino a 39,5 °C con brividi; un episodio di vomito, tollera i liquidi; urine torbide e maleodoranti"],
    ["R", "Ho avuto due cistiti l'anno scorso, passate con una bustina di antibiotico. Niente calcoli, niente malformazioni che io sappia.", "Due cistiti l'anno scorso; nessuna uropatia nota"],
    ["G", "Il ciclo è regolare, l'ultimo è finito dieci giorni fa. Ho un ragazzo; usiamo il preservativo. Gravidanze nessuna.", "Cicli regolari, ultima mestruazione 2 settimane fa; nessuna gravidanza"],
    ["S", "Lavoro in un negozio, a volte resto ore senza poter andare in bagno. Bevo poca acqua. Non fumo.", "Commessa; scarsa idratazione, minzioni trattenute; non fuma"],
    ["D", "Ho preso del paracetamolo per la febbre. Sono allergica alla penicillina: da bambina mi ha fatto venire l'orticaria.", "Paracetamolo; allergia alla penicillina (orticaria)"]
  ],
  pv: { pa: "112/70", fc: 108, fr: 18, sat: 98, t: 39.2, kg: 59, cm: 165 },
  gen: "+Sofferente e febbrile, con brividi; mucose un po' asciutte. Vigile e orientata.",
  eo: {
    giordano: "*Manovra di Giordano fortemente positiva a destra, negativa a sinistra.",
    "addome-palp": "*Dolorabilità al fianco destro e un po' in sede sovrapubica, senza difesa; Blumberg negativo.",
    vescica: "+Regione sovrapubica un po' dolente; nessun globo vescicale.",
    mcburney: "Punto di McBurney non dolente; Blumberg, Rovsing e segno dello psoas negativi.",
    ginecologica: "Utero e annessi non dolenti; nessun dolore alla mobilizzazione del collo dell'utero; nessuna secrezione.",
    murphy: "Segno di Murphy negativo."
  },
  dx: ["Pielonefrite acuta destra", "~Cistite acuta semplice", "Appendicite acuta", "Malattia infiammatoria pelvica", "Colica renale non complicata"],
  es: ["+Esame delle urine con stick e sedimento", "+Urinocoltura con antibiogramma, prima dell'antibiotico", "+Emocromo, PCR e creatinina", "+Test di gravidanza", "+Ecografia renale e delle vie urinarie", "Cistoscopia", "TC dell'addome come primo esame", "Scintigrafia renale"],
  tx: ["Antibiotico per bocca che raggiunga il rene, scelto senza penicilline (per esempio ciprofloxacina per 7 giorni, se le resistenze locali sono basse), poi adattato all'urinocoltura; bere molto, paracetamolo; ricovero se vomita o non migliora in 48-72 ore", "Fosfomicina in dose unica, come per la cistite", "Nitrofurantoina per 5 giorni", "Amoxicillina-clavulanato per 7 giorni"],
  why: "Sintomi di cistite seguiti da febbre alta con brividi e dolore al fianco, con la manovra di Giordano positiva da un solo lato: l'infezione è risalita al rene. La causa è quasi sempre l'Escherichia coli. Urine e urinocoltura (raccolta prima di dare l'antibiotico) confermano la diagnosi e guidano la terapia; gli esami del sangue misurano l'infiammazione e la funzione renale; il test di gravidanza va fatto in ogni donna in età fertile prima di farmaci e immagini; l'ecografia esclude un'ostruzione. Fosfomicina e nitrofurantoina vanno bene per la cistite, ma non raggiungono il rene; l'allergia alla penicillina esclude l'amoxicillina."
},
{
  id: "ipb", c: "nefrologia", cap: "Ipertrofia prostatica benigna",
  nome: "Antonio Gallo", s: "m", eta: 71, look: { occhiali: true }, espr: "neutro",
  motivo: "Il problema è la pipì: di notte mi alzo quattro volte, e quando vado devo aspettare che parta. Il getto è debole, a volte si interrompe, e alla fine ho sempre la sensazione di non aver svuotato tutto.",
  sint: "Nicturia, esitazione, getto debole e intermittente, senso di svuotamento incompleto",
  anam: [
    ["P", "Va avanti da un paio d'anni, ma negli ultimi mesi è peggiorato. Bruciore no, sangue nelle urine no, febbre no. Mai rimasto bloccato del tutto.", "Sintomi ostruttivi e irritativi in peggioramento da 2 anni; nega disuria, ematuria, febbre, ritenzione acuta"],
    ["R", "Ho la pressione alta e il colesterolo. Un’ernia inguinale operata dieci anni fa.", "Ipertensione arteriosa; dislipidemia; ernioplastica inguinale"],
    ["F", "Mio fratello ha avuto un tumore alla prostata a settantacinque anni.", "Fratello con carcinoma prostatico a 75 anni"],
    ["S", "Sono in pensione, facevo l'elettricista. La sera guardo la televisione con una tisana o due. Non fumo; un bicchiere di vino a cena.", "Pensionato; abbondanti liquidi serali; non fuma; vino ai pasti"],
    ["D", "Prendo il ramipril e la statina. Per il raffreddore, la settimana scorsa, ho preso un decongestionante e quei giorni è andata peggio. Allergie nessuna.", "Ramipril, statina; recente peggioramento con un decongestionante nasale (simpaticomimetico); nessuna allergia"]
  ],
  pv: { pa: "138/84", fc: 72, fr: 14, sat: 97, t: 36.5, kg: 78, cm: 172 },
  gen: "Vigile, orientato, in buone condizioni generali.",
  eo: {
    rettale: "*Prostata aumentata di volume (circa il doppio), di consistenza parenchimatosa ed elastica, a superficie liscia, non dolente; solco mediano appianato; nessun nodulo duro.",
    vescica: "*Dopo aver urinato, la vescica si palpa ancora due dita sopra la sinfisi pubica: c'è un residuo.",
    giordano: "Manovra di Giordano negativa.",
    genitali: "Genitali esterni nella norma, meato uretrale normale.",
    ernie: "Orifizi erniari liberi; cicatrice di ernioplastica a destra.",
    "addome-palp": "Addome trattabile, non dolente."
  },
  dx: ["Ipertrofia prostatica benigna", "~Carcinoma della prostata", "Prostatite acuta", "Stenosi dell'uretra", "Vescica neurologica"],
  es: ["+PSA, dopo averne spiegato vantaggi e limiti", "+Esame delle urine e creatinina", "+Ecografia vescico-prostatica con misura del residuo post-minzionale", "+Diario minzionale e questionario dei sintomi (IPSS)", "Biopsia prostatica subito", "Scintigrafia ossea", "TC dell'addome con mezzo di contrasto"],
  tx: ["Alfa-litico (tamsulosina); con una prostata grande aggiungere un inibitore della 5-alfa-reduttasi (finasteride); meno liquidi la sera ed evitare i decongestionanti", "Antibiotico per quattro settimane", "Prostatectomia radicale", "Catetere vescicale a permanenza"],
  why: "Nicturia, esitazione, getto debole e svuotamento incompleto in un uomo di 71 anni sono i sintomi del basso tratto urinario dell'ipertrofia prostatica benigna. All'esplorazione rettale la prostata è grande ma liscia, elastica e senza noduli duri; il residuo post-minzionale è palpabile. Il decongestionante (simpaticomimetico) contrae il collo vescicale e peggiora i sintomi: un indizio utile. PSA, urine e creatinina, l'ecografia con il residuo e il diario minzionale completano l'inquadramento. Si comincia con un alfa-litico, che rilassa la muscolatura liscia di prostata e collo vescicale, e si aggiunge la finasteride se la ghiandola è voluminosa."
},
{
  id: "ernia-discale", c: "ortopedia", cap: "Patologie del rachide cervicale e lombare",
  nome: "Davide Conti", s: "m", eta: 44, espr: "dolore",
  motivo: "Lunedì al lavoro ho sollevato una cassa pesante e ho sentito una fitta nella schiena. Da allora il dolore scende lungo la gamba sinistra, dietro la coscia e il polpaccio, fino alla pianta del piede.",
  sint: "Lombalgia con dolore irradiato all'arto inferiore sinistro, posteriormente fino alla pianta, da 4 giorni dopo uno sforzo",
  anam: [
    ["P", "Il dolore alla gamba è peggio della schiena. Peggiora se tossisco o starnutisco. Il bordo esterno del piede sinistro è come addormentato. La pipì e le feci sono normali, e non ho perso sensibilità in mezzo alle gambe.", "Dolore radicolare peggiorato da tosse e starnuto; parestesie al bordo laterale del piede sinistro; nega disturbi sfinterici e anestesia a sella"],
    ["R", "Ogni tanto ho avuto un po' di mal di schiena, mai così. Nessun tumore, nessuna malattia importante.", "Lombalgie occasionali; nessuna neoplasia"],
    ["S", "Faccio il magazziniere, sollevo pesi tutto il giorno. Fumo dieci sigarette. Calcetto il giovedì.", "Magazziniere; fumatore (10 sigarette al giorno); calcetto settimanale"],
    ["D", "Ho preso l'ibuprofene, un po' aiuta. Allergie nessuna.", "Ibuprofene con beneficio parziale; nessuna allergia"],
    ["F", "Niente di particolare.", "Familiarità non rilevante"]
  ],
  pv: { pa: "132/82", fc: 80, fr: 14, sat: 99, t: 36.6, kg: 84, cm: 180 },
  gen: "+Si muove con cautela, cammina leggermente piegato in avanti e di lato. Vigile e orientato.",
  eo: {
    lasegue: "*Lasègue positivo a sinistra a 35°: il dolore scende lungo la gamba fino al piede. Sollevando la gamba destra torna il dolore a sinistra (Lasègue crociato positivo).",
    "rot-inf": "*Riflesso achilleo sinistro ridotto; rotulei e achilleo destro normali.",
    "sens-inf": "*Ipoestesia al bordo laterale del piede e al quinto dito a sinistra (territorio di S1); il resto è normale.",
    "forza-inf": "+Fatica a camminare sulle punte del piede sinistro (flessione plantare 4/5); sui talloni cammina bene.",
    "rachide-isp": "+Lieve scoliosi antalgica, con la lordosi lombare appiattita.",
    "rachide-palp": "+Contrattura dei muscoli paravertebrali lombari a sinistra; dolore alla pressione fra L5 e S1.",
    rettale: "Tono dello sfintere anale normale, sensibilità perianale conservata.",
    "polsi-inf": "Polsi pedidi e tibiali posteriori presenti e simmetrici."
  },
  dx: ["Ernia del disco L5-S1 con radicolopatia S1 a sinistra", "~Lombalgia meccanica senza interessamento radicolare", "Sindrome della cauda equina", "Frattura vertebrale", "Spondilodiscite"],
  es: ["+0Per ora nessun esame: senza segni di allarme, risonanza solo se non migliora in 6 settimane o se il deficit peggiora", "Risonanza magnetica lombare urgente", "Radiografia del rachide lombare", "TC del rachide lombare", "Elettromiografia subito", "Scintigrafia ossea"],
  tx: ["Antinfiammatorio o paracetamolo per breve tempo, restare attivi evitando il riposo a letto, poi fisioterapia; spiegare i segni di allarme (disturbi di urine o feci, anestesia a sella, debolezza che peggiora), che richiedono la risonanza urgente", "Riposo assoluto a letto per due settimane", "Intervento chirurgico subito", "Oppioide forte per un mese"],
  why: "Dolore che scende sotto il ginocchio fino alla pianta, peggiora con la tosse e si accompagna a Lasègue positivo (anche crociato, molto specifico per l'ernia), achilleo ridotto e ipoestesia del bordo laterale del piede: è una radicolopatia S1, da ernia del disco L5-S1. Senza segni di allarme (deficit gravi o che peggiorano, disturbi sfinterici, anestesia a sella, febbre, storia di tumore) le immagini non servono subito: nella maggior parte dei casi l'ernia migliora da sola in poche settimane. Si cura il dolore e si resta attivi; la risonanza diventa urgente se compaiono i segni di allarme, quella programmata se non migliora."
},
{
  id: "femore", c: "ortopedia", cap: "Fratture del femore",
  nome: "Maria Esposito", s: "f", eta: 84, look: { occhiali: true }, segni: ["gamba-ruotata"], espr: "dolore", parla: "Maria Esposito (con la figlia)",
  motivo: "Ieri notte sono caduta in casa, andando in bagno. Da allora ho un male tremendo all'anca destra e non riesco a stare in piedi: mia figlia mi ha portato qui in carrozzina.",
  sint: "Caduta in casa ieri notte; dolore all'anca destra e impossibilità a stare in piedi",
  anam: [
    ["P", "Mi sono alzata al buio, ho inciampato nel tappeto e sono caduta sul fianco destro. Non ho battuto la testa e non sono svenuta: me lo ricordo bene. Non ho avuto vertigini prima.", "Caduta accidentale (inciampo) sul fianco destro; nessun trauma cranico né perdita di coscienza; nessun prodromo"],
    ["R", "Ho l'osteoporosi, me l'hanno detto anni fa, ma le medicine le ho smesse perché mi davano bruciore di stomaco. Ho la pressione alta e la cataratta.", "Osteoporosi nota, terapia sospesa; ipertensione; cataratta"],
    ["D", "Prendo l'amlodipina, un diuretico e il lorazepam la sera per dormire. Allergie no.", "Amlodipina, idroclorotiazide, lorazepam serale; nessuna allergia"],
    ["S", "Vivo da sola, ma mia figlia passa tutti i giorni. Esco poco. Non fumo e non bevo.", "Vive sola, figlia presente; sedentaria"],
    ["F", "Anche mia madre si era rotta il femore, a ottant'anni.", "Madre con frattura di femore"]
  ],
  pv: { pa: "146/84", fc: 96, fr: 18, sat: 96, t: 36.3, kg: 52, cm: 155 },
  gen: "+Sofferente, impallidisce quando si muove la gamba; vigile e orientata.",
  eo: {
    "gambe-isp": "*Arto inferiore destro accorciato e ruotato all'esterno; ecchimosi sul fianco destro.",
    anca: "*Dolore vivissimo alla mobilizzazione passiva dell'anca destra, soprattutto alla rotazione; non riesce a sollevare la gamba tesa dal lettino.",
    "polsi-inf": "Polsi pedidi e tibiali posteriori presenti e simmetrici.",
    "sens-inf": "Sensibilità conservata ai piedi; muove le dita.",
    mentale: "Vigile e orientata, ricorda bene la caduta.",
    andatura: "Non riesce a stare in piedi per il dolore: la prova non si può fare."
  },
  dx: ["Frattura del collo del femore destro", "Contusione dell'anca", "~Frattura del bacino", "Lussazione dell'anca", "Ernia del disco lombare"],
  es: ["+Radiografia del bacino e dell'anca destra in due proiezioni", "+Emocromo, creatinina, elettroliti e coagulazione", "+ECG", "Densitometria ossea prima dell'intervento", "Scintigrafia ossea", "Risonanza magnetica del ginocchio", "Ecografia dell'anca"],
  tx: ["Invio in pronto soccorso per l'intervento entro 48 ore (endoprotesi o osteosintesi), con analgesia e profilassi antitrombotica; poi riabilitazione precoce, terapia per l'osteoporosi e prevenzione delle cadute (togliere tappeti e rivedere il lorazepam)", "Riposo a letto a casa per un mese e antidolorifici", "Tutore dell'anca e controllo fra due settimane", "Fisioterapia da subito, senza esami"],
  why: "Un'anziana con osteoporosi che cade sul fianco e poi non riesce a caricare, con l'arto accorciato e ruotato all'esterno: è il quadro della frattura del collo del femore. Basta la radiografia per confermarla. Va operata entro 48 ore: con l'intervento precoce si riducono mortalità, piaghe, trombosi e delirium, e si rimette in piedi la paziente il prima possibile. Poi c'è la prevenzione: curare l'osteoporosi e togliere le cause delle cadute, fra cui il lorazepam serale e i tappeti."
},
{
  id: "pneumotorace", c: "pneumologia", cap: "Introduzione alla chirurgia toracica e pneumotorace",
  nome: "Tommaso Ferraro", s: "m", eta: 22, segni: ["magro"], espr: "dolore",
  motivo: "Stamattina, mentre ero seduto alla scrivania, ho sentito una fitta improvvisa al petto, a destra. Adesso respiro male, mi manca un po' il fiato e il dolore aumenta quando faccio un respiro profondo.",
  sint: "Dolore toracico destro improvviso a riposo e dispnea, da stamattina",
  anam: [
    ["P", "È cominciato di colpo, tre ore fa, senza nessuno sforzo. Non ho avuto febbre né tosse. Non ho sbattuto da nessuna parte.", "Esordio improvviso a riposo 3 ore fa; nega febbre, tosse e traumi"],
    ["R", "Sono sempre stato bene. Sono alto e magro da sempre.", "Anamnesi negativa"],
    ["S", "Studio economia. Fumo un pacchetto al giorno e il fine settimana anche qualche canna.", "Studente; fumatore (20 sigarette al giorno) e cannabis"],
    ["F", "Niente di particolare.", "Familiarità non rilevante"],
    ["D", "Nessun farmaco. Allergie nessuna.", "Nessuna terapia; nessuna allergia"]
  ],
  pv: { pa: "124/76", fc: 104, fr: 22, sat: 95, t: 36.6, kg: 64, cm: 188 },
  gen: "+Alto e longilineo; respira in modo superficiale per il dolore. Vigile e orientato.",
  eo: {
    "torace-isp": "*L'emitorace destro si espande meno del sinistro con il respiro.",
    fvt: "*Fremito vocale tattile abolito a destra, normale a sinistra.",
    "torace-perc": "*Iperfonesi, quasi timpanismo, su tutto l'emitorace destro.",
    polmoni: "*Murmure vescicolare molto ridotto, quasi assente, a destra; normale a sinistra.",
    giugulari: "Giugulari non turgide; trachea in asse.",
    cuore: "Toni validi e ritmici, un po' frequenti; nessun soffio."
  },
  dx: ["Pneumotorace spontaneo primario destro", "Embolia polmonare", "Pericardite acuta", "~Versamento pleurico destro", "Dolore muscolo-scheletrico"],
  es: ["+Radiografia del torace", "+Ecografia del torace (manca lo scivolamento della pleura)", "D-dimero", "Spirometria", "Broncoscopia", "Angio-TC del torace"],
  tx: ["Invio in pronto soccorso: se il pneumotorace è piccolo e il paziente sta bene si osserva o si aspira l'aria con un ago, se è ampio si posiziona un drenaggio toracico; smettere di fumare, perché le recidive sono frequenti", "Antibiotico e sciroppo per la tosse", "Anticoagulante per un'embolia polmonare", "Antidolorifico e riposo a casa"],
  why: "Dolore toracico improvviso a riposo e dispnea in un ragazzo alto, magro e fumatore: è il ritratto del pneumotorace spontaneo primario, dovuto alla rottura di piccole bolle sotto la pleura degli apici. L'esame lo dice chiaramente: un emitorace che si espande meno, con fremito abolito, iperfonesi e murmure quasi assente; l'aria nella pleura blocca la trasmissione delle vibrazioni e dei suoni. Trachea in asse e giugulari non turgide escludono la forma ipertesa. La radiografia conferma e misura il pneumotorace; l'ecografia mostra l'assenza dello scivolamento pleurico. Il fumo, anche di cannabis, aumenta molto il rischio di recidiva."
},
{
  id: "bpco", c: "pneumologia", cap: "Broncopneumopatia cronica ostruttiva",
  nome: "Luigi Barbieri", s: "m", eta: 68, look: { barba: "baffi" }, espr: "ansia",
  motivo: "Il fiato corto ce l'ho da anni, ma da cinque giorni è molto peggio: faccio fatica anche a vestirmi. Tossisco di più e il catarro è diventato giallo-verde.",
  sint: "Peggioramento della dispnea da 5 giorni, aumento della tosse e dell'escreato, diventato purulento",
  anam: [
    ["P", "È cominciato con un raffreddore. Di notte sento fischiare il petto. La febbre arriva a 37,5, non di più. Dolore al petto no, gonfiore alle gambe no.", "Esordio dopo un'infezione delle alte vie; respiro sibilante notturno; febbricola; nega dolore toracico ed edemi"],
    ["R", "Ho la bronchite cronica, la BPCO, da dieci anni. L'anno scorso sono stato ricoverato una volta per lo stesso motivo.", "BPCO nota da 10 anni; una riacutizzazione con ricovero l'anno scorso"],
    ["S", "Ho fatto il muratore. Fumo da quando avevo quindici anni, adesso un pacchetto al giorno. Lo so, lo so.", "Ex muratore; fumatore attivo (circa 50 pacchetti-anno)"],
    ["D", "Ho un inalatore da prendere tutti i giorni, ma lo uso quando mi ricordo. Quello al bisogno lo sto usando dieci volte al giorno. Il vaccino antinfluenzale quest'anno non l'ho fatto. Allergie nessuna.", "LAMA/LABA in uso irregolare; salbutamolo al bisogno, 10 volte al giorno; non vaccinato per l'influenza; nessuna allergia"],
    ["F", "Mio padre è morto di enfisema.", "Padre morto per enfisema"]
  ],
  pv: { pa: "142/86", fc: 102, fr: 26, sat: 91, t: 37.6, kg: 70, cm: 170 },
  gen: "+Dispnoico, parla a frasi spezzate; seduto in avanti, con le mani sulle ginocchia. Vigile e orientato, nessuna confusione.",
  eo: {
    "torace-isp": "*Torace a botte; respira a labbra socchiuse, usando i muscoli accessori del collo; espirazione allungata.",
    polmoni: "*Murmure vescicolare ridotto in modo diffuso; sibili e ronchi espiratori su tutto l'ambito, con espirazione prolungata.",
    "torace-perc": "+Iperfonesi diffusa, basi abbassate e poco mobili.",
    cuore: "+Toni parafonici, ritmici, un po' frequenti; nessun soffio.",
    giugulari: "Giugulari non turgide con il paziente seduto.",
    edemi: "Nessun edema declive.",
    "mani-isp": "+Dita della mano destra ingiallite dal fumo; nessun ippocratismo digitale."
  },
  dx: ["Riacutizzazione di BPCO di origine infettiva", "~Polmonite acquisita in comunità", "Scompenso cardiaco", "Asma bronchiale", "Pneumotorace"],
  es: ["+Radiografia del torace, per escludere polmonite e pneumotorace", "+Emocromo e PCR", "+Emogasanalisi arteriosa (la saturazione è 91%)", "+Spirometria più avanti, quando sarà stabile", "Spirometria oggi, durante la riacutizzazione", "D-dimero", "TC del torace con mezzo di contrasto"],
  tx: ["Broncodilatatore a breve durata d'azione più spesso, cortisone per bocca per 5 giorni e antibiotico perché l'escreato è purulento; poi terapia inalatoria di fondo usata ogni giorno, vaccini e smettere di fumare; ricovero se peggiora", "Solo antibiotico per tre settimane", "Ossigeno ad alto flusso a casa senza controlli", "Beta-bloccante non selettivo"],
  why: "In un fumatore con BPCO nota, il peggioramento della dispnea con più tosse e un escreato diventato purulento è una riacutizzazione, quasi sempre scatenata da un'infezione. L'esame mostra l'iperinflazione (torace a botte, iperfonesi, basi poco mobili), l'ostruzione (sibili, espirazione prolungata, labbra socchiuse) e la fatica respiratoria. La radiografia esclude polmonite e pneumotorace; con una saturazione al 91% l'emogasanalisi cerca l'ipercapnia. La spirometria serve, ma lontano dalla riacutizzazione. Broncodilatatori, cortisone per bocca e antibiotico (per l'escreato purulento) sono la terapia; poi aderenza alla terapia di fondo, vaccini e stop al fumo."
},
{
  id: "melanoma", c: "dermatologia", cap: "Melanoma",
  nome: "Stefano Mancini", s: "m", eta: 52, segni: ["nevo"], espr: "neutro",
  motivo: "Mia moglie insiste che le faccia vedere questo neo sul petto, sotto la clavicola. Dice che è cambiato: è più grande e più scuro di prima. A me non fa male né prude.",
  sint: "Neo sotto la clavicola sinistra cresciuto e scurito negli ultimi mesi",
  anam: [
    ["P", "Ce l'ho da sempre, ma da qualche mese è cambiato: è diventato più largo e con un pezzo più nero. Una volta ha sanguinato un poco, quando mi sono asciugato con l'asciugamano.", "Lesione pigmentata preesistente, cresciuta e scurita da alcuni mesi; un episodio di sanguinamento"],
    ["R", "Da ragazzo mi sono scottato tante volte al mare, anche con le bolle. Per il resto sto bene.", "Ustioni solari ripetute in giovane età"],
    ["F", "Mia madre ha avuto un melanoma alla gamba, operato.", "Madre con melanoma"],
    ["S", "Faccio il geometra, lavoro molto all'aperto nei cantieri. Non fumo. Al mare la crema non la metto quasi mai.", "Geometra, esposizione solare professionale; non usa la protezione solare"],
    ["D", "Nessun farmaco. Allergie nessuna.", "Nessuna terapia; nessuna allergia"]
  ],
  pv: { pa: "128/80", fc: 70, fr: 14, sat: 99, t: 36.5, kg: 82, cm: 179 },
  gen: "Fototipo II, cute chiara con molte efelidi sulle spalle; in buone condizioni generali.",
  eo: {
    "cute-isp": "*Sotto la clavicola sinistra una lesione pigmentata di 9 mm: asimmetrica, a bordi irregolari e frastagliati, con tre colori (marrone, nero e grigio-blu). Gli altri nevi sono piccoli e regolari: questo è il «brutto anatroccolo».",
    dermatoscopia: "*Al dermatoscopio: reticolo pigmentato atipico, strie irregolari alla periferia e un'area di velo blu-biancastro.",
    ascelle: "Nessuna linfoadenomegalia ascellare.",
    "linfo-collo": "Nessuna linfoadenomegalia laterocervicale né sovraclaveare.",
    fegato: "Fegato non palpabile."
  },
  dx: ["Melanoma cutaneo", "Nevo displastico benigno", "~Cheratosi seborroica pigmentata", "Carcinoma basocellulare pigmentato", "Emangioma trombizzato"],
  es: ["+Asportazione completa della lesione (biopsia escissionale, con 1-2 mm di margine) ed esame istologico", "+Visita dermatologica con controllo di tutta la cute", "Rimozione con il laser", "PET-TC subito, prima dell'istologia", "Marcatori tumorali nel sangue", "Ecografia dell'addome"],
  tx: ["Exeresi chirurgica con esame istologico; in base allo spessore di Breslow, allargamento dei margini ed eventuale biopsia del linfonodo sentinella; protezione solare e controlli dermatologici regolari", "Rimozione con il laser, senza esame istologico", "Crema cortisonica e controllo fra sei mesi", "Crioterapia con azoto liquido"],
  why: "La lesione ha tutti i criteri dell'ABCDE: asimmetria, bordi irregolari, più colori, diametro sopra i 6 mm ed evoluzione nel tempo; in più è diversa da tutti gli altri nevi (il «brutto anatroccolo») e ha sanguinato. Al dermatoscopio reticolo atipico, strie irregolari e velo blu-biancastro sono segni di melanoma. Fototipo chiaro, scottature da giovane, esposizione al sole per lavoro e un genitore con melanoma completano il quadro. Si asporta tutta la lesione per l'istologia: lo spessore di Breslow decide i margini, il linfonodo sentinella e la prognosi. Laser e crioterapia distruggono il tessuto e la diagnosi."
},
{
  id: "psoriasi", c: "dermatologia", cap: "Psoriasi",
  nome: "Alice Caruso", s: "f", eta: 29, segni: ["placche"], espr: "triste",
  motivo: "Ho delle chiazze rosse con delle squame bianche sui gomiti e sulle ginocchia, e anche fra i capelli. Prudono un po', ma soprattutto mi vergogno: d'estate non metto più le gonne.",
  sint: "Chiazze eritemato-squamose a gomiti, ginocchia e cuoio capelluto",
  anam: [
    ["P", "Le prime sono comparse due anni fa, dopo un periodo di stress per la tesi. Peggiorano d'inverno e migliorano al mare. Se mi graffio, nei graffi ne compaiono di nuove.", "Esordio 2 anni fa in un periodo di stress; peggiora d'inverno, migliora con il sole; fenomeno di Koebner"],
    ["F", "Anche mio padre ha queste chiazze, sui gomiti.", "Padre con psoriasi"],
    ["R", "Niente di particolare. Le articolazioni non mi fanno male.", "Anamnesi negativa; nega artralgie"],
    ["S", "Lavoro in un'agenzia di viaggi. Fumo qualche sigaretta e bevo poco. Ultimamente mangio male e ho preso qualche chilo.", "Impiegata; fumatrice occasionale; recente aumento di peso"],
    ["D", "Ho messo una crema al cortisone che avevo in casa: le chiazze migliorano, ma appena smetto tornano. Allergie nessuna.", "Corticosteroide topico al bisogno, con recidive alla sospensione; nessuna allergia"]
  ],
  pv: { pa: "126/80", fc: 74, fr: 14, sat: 99, t: 36.5, kg: 72, cm: 164 },
  gen: "In buone condizioni generali; vigile e orientata.",
  eo: {
    "cute-isp": "*Placche rosse, nettamente delimitate, coperte di squame bianco-argentee, ai gomiti, alle ginocchia e al bordo del cuoio capelluto; grattando la squama compaiono puntini di sangue (segno di Auspitz).",
    "mani-isp": "*Piccole depressioni puntiformi sulle unghie (pitting) e una macchia giallastra sotto un'unghia («a goccia d'olio»).",
    "mani-palp": "Nessuna tumefazione articolare; interfalangee distali non dolenti.",
    piedi: "Piedi senza lesioni, unghie dei piedi normali.",
    "rachide-palp": "Rachide non dolente; nessun dolore sacroiliaco."
  },
  dx: ["Psoriasi a placche", "Dermatite atopica", "~Dermatite seborroica", "Tinea corporis", "Lupus cutaneo"],
  es: ["+Pressione, glicemia e profilo lipidico (la psoriasi si associa alla sindrome metabolica)", "Biopsia cutanea di routine", "Fattore reumatoide e anticorpi anti-nucleo", "Esame micologico delle squame", "Tampone faringeo", "Radiografia delle mani"],
  tx: ["Terapia topica: corticosteroide associato al calcipotriolo sulle placche, emollienti; se non basta o la malattia si estende, fototerapia o farmaci sistemici dal dermatologo; chiedere sempre dei dolori articolari", "Cortisone per bocca ad alte dosi", "Antibiotico per bocca", "Antimicotico in crema"],
  why: "Placche rosse, nette, con squame argentee sulle superfici estensorie e sul cuoio capelluto, segno di Auspitz, fenomeno di Koebner, pitting ungueale e un padre con la stessa malattia: è una psoriasi a placche, e la diagnosi è clinica. Le unghie vanno guardate perché il loro interessamento aumenta il rischio di artrite psoriasica, che oggi manca. La psoriasi è una malattia infiammatoria sistemica, associata a sindrome metabolica e rischio cardiovascolare: pressione, glicemia e lipidi vanno controllati. Il cortisone per bocca va evitato: alla sospensione può scatenare forme gravi, anche pustolose."
},
{
  id: "colecistite", c: "gastroenterologia", cap: "Colecisti e vie biliari",
  nome: "Patrizia Rinaldi", s: "f", eta: 47, segni: ["obeso"], espr: "dolore",
  motivo: "Ieri sera, dopo una cena con la frittura, mi è venuto un dolore fortissimo qui, sotto le costole a destra, che arriva fino alla scapola. Non è passato: stanotte ho vomitato e adesso ho la febbre.",
  sint: "Dolore all'ipocondrio destro irradiato alla scapola da 16 ore, dopo un pasto grasso; vomito e febbre",
  anam: [
    ["P", "Il dolore è continuo, non va e viene. Mi era già successo altre volte dopo i pasti pesanti, ma passava in un paio d'ore. Le urine e le feci hanno il colore di sempre.", "Dolore continuo da oltre 6 ore; precedenti episodi di colica biliare autolimitati; urine e feci normocolorate"],
    ["R", "Un'ecografia di qualche anno fa diceva che avevo dei calcoli alla colecisti. Ho avuto tre figli.", "Colelitiasi nota da ecografia; 3 gravidanze"],
    ["S", "Faccio la segretaria. Sono in sovrappeso da sempre; l'anno scorso ho perso molto peso con una dieta, poi l'ho ripreso. Non fumo, non bevo.", "Sovrappeso con recente rapido calo e ripresa del peso; non fuma né beve"],
    ["D", "Prendo la pillola. Ho preso un antispastico ieri sera, ma niente. Allergie nessuna.", "Estroprogestinico; antispastico inefficace; nessuna allergia"],
    ["F", "Anche mia madre è stata operata di calcoli alla colecisti.", "Madre colecistectomizzata"]
  ],
  pv: { pa: "128/80", fc: 104, fr: 18, sat: 98, t: 38.4, kg: 88, cm: 162 },
  gen: "+Sofferente, sta immobile sul lettino; febbrile. Vigile e orientata.",
  eo: {
    murphy: "*Segno di Murphy positivo: mentre premi sotto l'arcata costale destra, la paziente blocca di colpo l'inspirazione per il dolore.",
    "addome-palp": "*Dolorabilità e lieve difesa all'ipocondrio destro; il resto dell'addome è trattabile.",
    occhi: "Sclere bianche: nessun ittero.",
    peristalsi: "+Peristalsi un po' ridotta.",
    mcburney: "Punto di McBurney non dolente; Blumberg e Rovsing negativi.",
    giordano: "Manovra di Giordano negativa bilateralmente.",
    fegato: "Fegato non palpabile; il polo inferiore della colecisti non si apprezza per la difesa."
  },
  dx: ["Colecistite acuta litiasica", "~Colica biliare semplice", "Pancreatite acuta", "Pielonefrite destra", "Ulcera peptica perforata"],
  es: ["+Ecografia dell'addome superiore", "+Emocromo, PCR, bilirubina, transaminasi, fosfatasi alcalina e GGT", "+Lipasi (o amilasi)", "Colangio-RM come primo esame", "Gastroscopia", "Colonscopia", "TC dell'addome come primo esame"],
  tx: ["Invio in ospedale: digiuno, liquidi per vena, antidolorifico e antibiotico; colecistectomia laparoscopica precoce, nei primi giorni", "Antiacido e dieta in bianco a casa", "Acido ursodesossicolico per sciogliere i calcoli", "Antispastico e controllo fra un mese"],
  why: "Una colica biliare dura poche ore; un dolore all'ipocondrio destro che persiste oltre sei ore, con febbre e segno di Murphy positivo, indica che la colecisti si è infiammata: è una colecistite acuta, quasi sempre da un calcolo incuneato nel dotto cistico. Il profilo è quello classico: donna, sovrappeso, più gravidanze, estrogeni, perdita di peso rapida, familiarità. L'ecografia è il primo esame (parete ispessita, calcoli, Murphy ecografico); bilirubina e indici di colestasi cercano un calcolo nel coledoco, la lipasi una pancreatite. Si cura in ospedale, con antibiotico e colecistectomia laparoscopica precoce."
},
{
  id: "cirrosi", c: "gastroenterologia", cap: "Cirrosi epatica",
  nome: "Massimo Serra", s: "m", eta: 61, segni: ["ittero", "ascite", "spider"], espr: "neutro",
  motivo: "Mi si è gonfiata la pancia: i pantaloni non si chiudono più, eppure mangio pochissimo. Mia moglie dice che ho gli occhi gialli. E sono sempre stanco, dormo di giorno e la notte sono sveglio.",
  sint: "Aumento di volume dell'addome, ittero, astenia e inversione del ritmo sonno-veglia",
  anam: [
    ["P", "La pancia è cresciuta nell'ultimo mese, e le caviglie la sera sono gonfie. Mi vengono facilmente i lividi. Le feci sono normali, nere no, e non ho mai vomitato sangue.", "Distensione addominale da 1 mese, edemi serali; facilità alle ecchimosi; nega melena ed ematemesi"],
    ["S", "Ho fatto il cuoco per trent'anni. Bevo… diciamo un litro di vino al giorno, qualche volta di più, e la grappa dopo cena. Fumo poco.", "Ex cuoco; consumo di alcol elevato (circa 100 g al giorno da decenni); fumatore lieve"],
    ["R", "Mi avevano detto anni fa che avevo il fegato grasso e che dovevo smettere di bere. Una trasfusione dopo un incidente stradale nel 1985.", "Steatosi epatica nota; trasfusione nel 1985"],
    ["D", "Niente di regolare. Per il mal di schiena ogni tanto prendo l'ibuprofene. Allergie nessuna.", "Nessuna terapia regolare; FANS saltuari; nessuna allergia"],
    ["F", "Mio padre beveva anche lui ed è morto di fegato.", "Padre morto per epatopatia alcolica"]
  ],
  pv: { pa: "104/64", fc: 92, fr: 16, sat: 97, t: 36.8, kg: 74, cm: 174 },
  gen: "+Itterico; masse muscolari ridotte alle braccia e alle spalle, con l'addome grosso. Vigile, un po' rallentato.",
  eo: {
    occhi: "*Sclere itteriche.",
    "addome-isp": "*Addome globoso con fianchi espansi, ombelico estroflesso e vene dilatate attorno all'ombelico (circolo collaterale).",
    ascite: "*Ottusità mobile positiva: l'ottusità dei fianchi si sposta quando il paziente si gira sul lato. C'è ascite.",
    "cute-isp": "*Spider naevi sul torace e sulle spalle; eritema palmare; qualche ecchimosi agli avambracci.",
    milza: "*Milza palpabile 3 cm sotto l'arcata costale sinistra.",
    fegato: "+Fegato appena palpabile, di consistenza dura e margine irregolare.",
    tremore: "+Lieve flapping tremor (asterixis) a mani tese.",
    "torace-isp": "+Ginecomastia bilaterale.",
    edemi: "+Edemi declivi alle caviglie."
  },
  dx: ["Cirrosi epatica alcolica scompensata, con ascite", "Scompenso cardiaco destro", "~Epatite alcolica acuta", "Carcinosi peritoneale", "Sindrome nefrosica"],
  es: ["+Ecografia dell'addome con Doppler del circolo portale", "+Emocromo (piastrine), INR, albumina, bilirubina, transaminasi, creatinina ed elettroliti", "+Marcatori dei virus epatici (HBsAg, anti-HCV)", "+Paracentesi diagnostica: conta dei neutrofili e albumina del liquido", "+Gastroscopia per cercare le varici esofagee", "Biopsia epatica come primo esame", "Colonscopia", "TC dell'encefalo"],
  tx: ["Astensione completa dall'alcol, dieta povera di sale, spironolattone (eventualmente con furosemide), tiamina; niente FANS; prevenzione dell'emorragia da varici e sorveglianza dell'epatocarcinoma", "Paracentesi evacuativa ogni settimana come unica terapia", "Furosemide ad alte dosi da sola e dieta libera", "Trapianto di fegato subito, anche continuando a bere"],
  why: "Decenni di alcol, una steatosi nota, poi ittero, ascite, spider naevi, eritema palmare, ginecomastia, splenomegalia e circolo collaterale: sono i segni dell'insufficienza epatica e dell'ipertensione portale di una cirrosi scompensata. L'asterixis e il sonno invertito suggeriscono un'encefalopatia iniziale. L'ecografia con Doppler studia fegato, milza e flusso portale; gli esami misurano la funzione (albumina, INR, bilirubina: entrano nei punteggi di Child-Pugh e MELD); i marcatori virali cercano altre cause, anche per la trasfusione del 1985. La paracentesi diagnostica esclude una peritonite batterica spontanea; la gastroscopia cerca le varici. Si toglie l'alcol e si cura l'ascite con sale ridotto e antialdosteronico."
},
{
  id: "artrite-reumatoide", c: "reumatologia", cap: "Artrite reumatoide: diagnosi e terapia",
  nome: "Francesca Villa", s: "f", eta: 48, segni: ["mani"], espr: "triste",
  motivo: "Da due mesi mi fanno male le mani, tutte e due, soprattutto le nocche. La mattina sono rigide: mi serve più di un'ora per riuscire ad aprire un barattolo o abbottonare la camicetta.",
  sint: "Dolore e tumefazione delle piccole articolazioni di entrambe le mani da 2 mesi, rigidità mattutina oltre un'ora",
  anam: [
    ["P", "Anche i polsi e le dita dei piedi fanno male, quando cammino mi sembra di avere dei sassolini nelle scarpe. Mi sento stanca e ogni tanto ho qualche linea di febbre. Nessuna chiazza sulla pelle.", "Coinvolgimento dei polsi e delle metatarsofalangee; astenia e febbricola; nega lesioni cutanee"],
    ["R", "Niente di importante. Nessuna infezione di recente.", "Anamnesi negativa; nessuna infezione recente"],
    ["F", "Mia nonna aveva le mani deformate dall'artrite, credo fosse reumatoide.", "Nonna con probabile artrite reumatoide"],
    ["S", "Lavoro in banca. Fumo quindici sigarette al giorno da vent'anni.", "Impiegata; fumatrice (15 sigarette al giorno)"],
    ["D", "Prendo l'ibuprofene, che aiuta un po'. Allergie nessuna.", "FANS con beneficio parziale; nessuna allergia"]
  ],
  pv: { pa: "124/78", fc: 82, fr: 14, sat: 98, t: 37.2, kg: 60, cm: 165 },
  gen: "Vigile e orientata; un po' affaticata.",
  eo: {
    "mani-palp": "*Tumefazione molle e calda, dolente alla pressione, delle metacarpofalangee e delle interfalangee prossimali di entrambe le mani e dei polsi; squeeze test positivo da tutti e due i lati.",
    "mani-isp": "*Interfalangee prossimali gonfie a fuso, con le distali risparmiate; nessuna deformità; nessuna lesione delle unghie.",
    piedi: "+Dolore alla compressione laterale delle metatarsofalangee di entrambi i piedi.",
    "cute-isp": "Nessuna lesione cutanea: niente psoriasi né noduli sottocutanei.",
    ginocchio: "Ginocchia senza versamento.",
    polmoni: "Murmure vescicolare normale, nessun rumore aggiunto."
  },
  dx: ["Artrite reumatoide all'esordio", "Artrosi delle mani", "~Artrite psoriasica", "Artrite virale", "Gotta poliarticolare"],
  es: ["+VES e PCR", "+Fattore reumatoide e anticorpi anti-CCP", "+Radiografia di mani e piedi", "+Emocromo, funzione renale ed epatica, epatiti virali (prima della terapia)", "HLA-B27", "Uricemia come esame decisivo", "Scintigrafia ossea total body"],
  tx: ["Invio rapido al reumatologo: metotrexato con acido folico entro i primi mesi, cortisone a basse dosi per un breve periodo, e smettere di fumare", "Solo antinfiammatori, a vita", "Colchicina", "Allopurinolo"],
  why: "Una poliartrite simmetrica delle piccole articolazioni di mani e piedi (metacarpofalangee, interfalangee prossimali, polsi, metatarsofalangee), con rigidità mattutina oltre un'ora, da più di sei settimane, in una donna fumatrice: è un'artrite reumatoide all'esordio. Le interfalangee distali risparmiate e la pelle pulita allontanano artrosi e artrite psoriasica. Fattore reumatoide e anti-CCP (molto specifici, e legati al fumo), VES e PCR e le radiografie (erosioni, osteoporosi iuxta-articolare) completano la diagnosi. Esiste una «finestra di opportunità»: con il metotrexato nei primi mesi si evita il danno articolare."
},
{
  id: "gotta", c: "reumatologia", cap: "Gotta: diagnosi e terapia",
  nome: "Roberto Marini", s: "m", eta: 57, segni: ["alluce"], espr: "dolore",
  motivo: "Stanotte mi sono svegliato con un dolore atroce all'alluce destro. È rosso, gonfio e caldo: non sopporto nemmeno il peso del lenzuolo. Sono venuto in ciabatta.",
  sint: "Dolore acutissimo, tumefazione e arrossamento dell'alluce destro da stanotte",
  anam: [
    ["P", "Ieri sera ero a una cena di pesce, con frutti di mare e parecchio vino bianco. Il dolore è arrivato verso le tre di notte, al massimo in poche ore. Non ho preso colpi. Qualche linea di febbre.", "Esordio notturno dopo pasto ricco di purine e alcol; nessun trauma; febbricola"],
    ["R", "Un paio d'anni fa mi era successo al piede sinistro, ma era passato da solo in una settimana. Ho la pressione alta, il colesterolo e un po' di glicemia alta.", "Episodio analogo autolimitato 2 anni fa; ipertensione, dislipidemia, alterata glicemia"],
    ["D", "Prendo un diuretico per la pressione, l'idroclorotiazide, e la cardioaspirina. Allergie nessuna.", "Idroclorotiazide, ASA a basse dosi; nessuna allergia"],
    ["S", "Ho un ristorante. Mangio bene e bevo, soprattutto birra. Sport niente.", "Ristoratore; alimentazione ricca, birra; sedentario"],
    ["F", "Anche mio padre aveva la gotta.", "Padre con gotta"]
  ],
  pv: { pa: "146/90", fc: 86, fr: 14, sat: 98, t: 37.6, kg: 95, cm: 175 },
  gen: "+Sovrappeso, sofferente quando si tocca il piede. Vigile e orientato.",
  eo: {
    piedi: "*Prima metatarsofalangea destra tumefatta, rosso-violacea, calda e dolentissima al minimo contatto; la cute sopra è tesa e lucida.",
    viso: "*Piccoli noduli biancastri e duri sull'elica dell'orecchio destro: sono tofi.",
    ginocchio: "Ginocchia senza versamento, non dolenti.",
    "mani-palp": "Articolazioni delle mani non dolenti; nessun tofo alle dita.",
    "linfo-inguinali": "Nessuna linfoadenomegalia inguinale.",
    "gambe-isp": "Nessuna striscia rossa che sale dal piede, nessuna ferita: niente che faccia pensare a una cellulite."
  },
  dx: ["Attacco acuto di gotta (podagra)", "~Artrite settica", "Cellulite del piede", "Pseudogotta da pirofosfato", "Alluce valgo infiammato"],
  es: ["+Artrocentesi con ricerca dei cristalli al microscopio a luce polarizzata", "+Uricemia, da ripetere a distanza dall'attacco", "+Creatinina, glicemia e profilo lipidico", "Fattore reumatoide", "Risonanza magnetica del piede", "Scintigrafia ossea", "HLA-B27"],
  tx: ["Colchicina a basse dosi (o un antinfiammatorio, o cortisone) subito, ghiaccio e riposo; poi meno alcol e cibi ricchi di purine, rivedere il diuretico tiazidico e, con attacchi ripetuti o tofi, terapia ipouricemizzante (allopurinolo) con un obiettivo di uricemia sotto 6", "Allopurinolo ad alte dosi subito, durante l'attacco, come unica terapia", "Antibiotico per bocca per una cellulite", "Aspirina ad alte dosi"],
  why: "Un'artrite acutissima della prima metatarsofalangea, comparsa di notte dopo una cena con frutti di mare e alcol, in un uomo sovrappeso che prende un tiazidico e ha già avuto un episodio simile: è la podagra, l'attacco tipico di gotta. I tofi sull'orecchio dicono che l'acido urico si deposita da anni. La diagnosi certa si fa con l'artrocentesi, che mostra cristalli aghiformi di urato a birifrangenza negativa e serve anche a escludere un'artrite settica; l'uricemia durante l'attacco può essere normale. Si spegne l'infiammazione con colchicina, FANS o cortisone; l'allopurinolo non si comincia durante l'attacco, ma dopo, se gli attacchi si ripetono o ci sono tofi."
},
{
  id: "fa", c: "cardiologia", cap: "Fibrillazione e flutter atriale",
  nome: "Adriana Costa", s: "f", eta: 71, look: { occhiali: true }, espr: "ansia",
  motivo: "Da una settimana sento il cuore che batte in modo strano: va veloce, salta, fa le capriole. Mi stanco subito e ho il fiato corto quando faccio le scale.",
  sint: "Cardiopalmo irregolare da una settimana, con facile affaticamento e affanno da sforzo",
  anam: [
    ["P", "È cominciato lunedì scorso e da allora non ha più smesso. Dolore al petto no, svenimenti no. Di notte dormo con un cuscino solo, come sempre.", "Palpitazioni continue da 7 giorni; nessun dolore toracico né sincope; nessuna ortopnea"],
    ["R", "Ho la pressione alta da quindici anni e il diabete da dieci. Mai avuto ictus né infarti.", "Ipertensione arteriosa, diabete di tipo 2; nessun ictus né infarto"],
    ["D", "Ramipril e metformina. Allergie nessuna.", "Ramipril, metformina; nessuna allergia"],
    ["S", "Non fumo. Bevo un caffè al giorno e niente alcolici. Non ho perso peso e non soffro il caldo.", "Non fumatrice; niente alcol; nessun sintomo di ipertiroidismo"],
    ["F", "Mia madre ha avuto un ictus a ottant'anni: dicevano che aveva il cuore che fibrillava.", "Madre con ictus e fibrillazione atriale"]
  ],
  pv: { pa: "146/88", fc: 124, irr: true, fr: 18, sat: 97, t: 36.5, kg: 70, cm: 160 },
  gen: "Un po' in ansia, respira senza fatica a riposo; vigile e orientata.",
  eo: {
    polso: "*Polso del tutto irregolare, per ritmo e per ampiezza; al polso si contano meno battiti che sul cuore (124 contro 138).",
    cuore: "*Toni aritmici, con il primo tono di intensità sempre diversa; frequenza 138 al minuto; nessun soffio.",
    giugulari: "Giugulari non turgide.",
    polmoni: "Murmure vescicolare normale, nessun rumore aggiunto.",
    edemi: "Nessun edema declive.",
    tiroide: "Tiroide non ingrandita, senza noduli.",
    tremore: "Nessun tremore delle mani.",
    carotidi: "Nessun soffio carotideo."
  },
  dx: ["Fibrillazione atriale di nuovo riscontro", "~Flutter atriale", "Extrasistoli sopraventricolari", "Tachicardia sinusale da ansia", "Tachicardia parossistica sopraventricolare"],
  es: ["+ECG a 12 derivazioni", "+TSH, elettroliti, creatinina ed emocromo", "+Ecocardiogramma", "Coronarografia", "D-dimero", "Test da sforzo", "Holter delle 24 ore prima di fare l'ECG"],
  tx: ["Anticoagulante orale diretto (il punteggio CHA₂DS₂-VASc è 4) e beta-bloccante per rallentare la frequenza; dura da più di 48 ore, quindi nessuna cardioversione senza almeno 3 settimane di anticoagulante o un ecocardiogramma transesofageo; visita cardiologica", "Aspirina a basse dosi", "~Solo il beta-bloccante, senza anticoagulante", "Cardioversione elettrica oggi stesso, senza anticoagulante"],
  why: "Un polso del tutto irregolare, con battiti che non arrivano al polso e un primo tono sempre diverso, è una fibrillazione atriale finché l'ECG non dice altro: mancano le onde P e gli intervalli fra i battiti sono tutti diversi. Le decisioni sono tre. La prima è proteggere dall'ictus: l'atrio che non si contrae forma trombi, soprattutto nell'auricola sinistra. Il punteggio CHA₂DS₂-VASc qui è 4 (età fra 65 e 74 anni, donna, ipertensione, diabete): l'anticoagulante è indicato, e i diretti sono preferiti al warfarin; l'aspirina non protegge. La seconda è rallentare la frequenza, con un beta-bloccante. La terza è decidere se riportare il ritmo normale: dopo 48 ore si può fare solo dopo tre settimane di anticoagulante, o dopo aver escluso trombi con l'ecocardiogramma transesofageo. TSH ed elettroliti cercano una causa che si può correggere.",
  ctrl: {
    dopo: "un mese", espr: "neutro",
    dice: "Prendo le pastiglie tutti i giorni. Il cuore lo sento meno, ma è ancora irregolare. Il cardiologo parla di una scossa elettrica: mi fa paura.",
    referti: [["ECG", "Fibrillazione atriale con frequenza media di 132 al minuto; nessuna onda P", "", "+"], ["TSH", "1,8 mUI/l", "0,4-4"], ["Potassio", "4,3 mEq/l", "3,5-5"], ["Filtrato renale", "68 ml/min", "oltre 60"], ["Ecocardiogramma", "Atrio sinistro un po' dilatato, frazione di eiezione 55%, nessuna valvulopatia importante", "", "+"], ["Frequenza di oggi a riposo", "84 al minuto, aritmica", "", "+"]],
    q1: ["Fibrillazione atriale non legata a una valvulopatia, con un cuore che pompa bene e la frequenza ora sotto controllo", "Fibrillazione da ipertiroidismo", "Scompenso cardiaco con frazione di eiezione ridotta"],
    q2: ["Continuare l'anticoagulante senza interruzioni: dopo 3 settimane si può fare la cardioversione, e l'anticoagulante prosegue per almeno 4 settimane dopo; poi a lungo termine, per il suo punteggio di rischio", "Sospendere l'anticoagulante il giorno della cardioversione e non riprenderlo", "Sostituire l'anticoagulante con l'aspirina se il ritmo torna normale"],
    why: "Con il TSH normale e senza valvulopatie, la causa più probabile è la pressione alta, che dilata l'atrio. La cardioversione dopo tre settimane di anticoagulante ben preso è sicura; nelle settimane successive l'atrio è ancora «stordito» e può formare trombi, quindi l'anticoagulante non si interrompe. E poiché la fibrillazione può tornare senza farsi sentire, la scelta di continuarlo a lungo dipende dal punteggio di rischio, non dal ritmo del momento."
  }
},
{
  id: "stenosi-aortica", c: "cardiologia", cap: "Valvulopatie",
  nome: "Pietro Negri", s: "m", eta: 78, look: { capelli: "calvo" }, espr: "neutro",
  motivo: "Negli ultimi mesi mi manca il fiato quando salgo le scale, e ogni tanto sento una stretta al petto che passa se mi fermo. La settimana scorsa, portando su la spesa, mi si è annebbiata la vista e sono finito per terra.",
  sint: "Affanno da sforzo, dolore al petto da sforzo e uno svenimento sotto sforzo",
  anam: [
    ["P", "Sono svenuto per qualche secondo: mi sono ripreso subito e non mi sono morso la lingua. La stretta al petto viene solo se faccio fatica. A riposo sto bene.", "Sincope da sforzo di pochi secondi, con ripresa pronta; angina da sforzo; nessun sintomo a riposo"],
    ["R", "Pressione alta e colesterolo. Anni fa un medico mi aveva sentito un soffio, ma non ho mai fatto controlli.", "Ipertensione, colesterolo alto; soffio noto da anni, mai indagato"],
    ["D", "Amlodipina e simvastatina. Allergie nessuna.", "Amlodipina, simvastatina; nessuna allergia"],
    ["S", "Ho smesso di fumare a sessant'anni. Faccio l'orto.", "Ex fumatore; vita attiva"],
    ["F", "Niente di particolare.", "Familiarità negativa"]
  ],
  pv: { pa: "128/84", fc: 72, fr: 16, sat: 97, t: 36.4, kg: 76, cm: 170 },
  gen: "In buone condizioni a riposo; vigile e orientato.",
  eo: {
    cuore: "*Soffio sistolico rude, 3/6, che cresce e poi cala, più forte al focolaio aortico e irradiato al collo; secondo tono debole.",
    carotidi: "*Il soffio del cuore si sente trasmesso su tutte e due le carotidi.",
    polso: "*Polso piccolo, che sale lentamente.",
    itto: "+Itto in sede, ma sostenuto e prolungato.",
    polmoni: "Murmure vescicolare normale, nessun rumore aggiunto.",
    edemi: "Nessun edema declive.",
    giugulari: "Giugulari non turgide."
  },
  dx: ["Stenosi aortica severa con sintomi", "Angina da malattia delle coronarie", "~Cardiomiopatia ipertrofica ostruttiva", "Insufficienza mitralica", "Sincope vasovagale"],
  es: ["+Ecocardiogramma", "+ECG", "+Emocromo, creatinina e NT-proBNP", "Test da sforzo", "Holter delle 24 ore come primo esame", "TC dell'encefalo", "Spirometria"],
  tx: ["Invio rapido al cardiologo: una stenosi severa che dà sintomi va operata (valvola nuova, per via percutanea o chirurgica, decisa insieme da cardiologi e cardiochirurghi); intanto niente sforzi intensi e cautela con i farmaci che abbassano la pressione", "Nitroglicerina sotto la lingua al bisogno e controllo fra un anno", "Diuretico ad alte dosi", "~Solo controlli con l'ecocardiogramma ogni sei mesi"],
  why: "Affanno, angina e svenimento da sforzo sono i tre sintomi della stenosi aortica: la valvola calcifica e ristretta non lascia aumentare la portata quando serve. L'esame lo conferma: soffio sistolico rude che cresce e cala, al focolaio aortico, trasmesso alle carotidi; secondo tono debole, perché le cuspidi rigide si muovono poco; polso piccolo e lento a salire. L'ecocardiogramma misura la gravità (area sotto 1 cm², gradiente medio oltre 40 mmHg). Finché non dà sintomi la stenosi si controlla; quando compaiono, senza intervento la sopravvivenza media è di pochi anni: la valvola va sostituita. Il test da sforzo è controindicato in chi ha sintomi; nitrati e diuretici ad alte dosi possono far crollare la pressione, perché il cuore dipende dal riempimento.",
  ctrl: {
    dopo: "tre settimane", espr: "neutro",
    dice: "Ho fatto l'ecografia del cuore e la coronarografia. Mi hanno proposto la valvola nuova passando dall'inguine. Alla mia età conviene?",
    referti: [["Ecocardiogramma", "Valvola aortica calcifica; area 0,7 cm², gradiente medio 52 mmHg; frazione di eiezione 58%", "area oltre 2 cm²", "+"], ["ECG", "Ritmo sinusale; segni di ipertrofia del ventricolo sinistro", "", "+"], ["NT-proBNP", "980 pg/ml", "sotto 450", "+"], ["Coronarografia", "Coronarie senza restringimenti importanti", ""], ["Creatinina", "1,1 mg/dl", "0,7-1,2"]],
    q1: ["Stenosi aortica severa (area sotto 1 cm², gradiente oltre 40 mmHg) con coronarie libere: i sintomi vengono dalla valvola", "Stenosi lieve: i sintomi hanno un'altra causa", "Malattia delle coronarie da trattare con uno stent"],
    q2: ["Sostituzione della valvola per via percutanea (TAVI), preferita dopo i 75 anni: senza intervento la prognosi è molto peggiore del rischio dell'operazione", "Aspettare che la frazione di eiezione scenda prima di operare", "Solo farmaci: a 78 anni è troppo tardi"],
    why: "Area sotto 1 cm² e gradiente medio oltre 40 mmHg definiscono la stenosi severa. Con i sintomi l'indicazione all'intervento è netta a qualunque età, se le condizioni generali lo permettono: nessun farmaco allarga la valvola. La via percutanea è la scelta abituale negli anziani; nei più giovani si preferisce la chirurgia. La coronarografia prima dell'intervento serve a trattare, se c'è, anche la malattia delle coronarie."
  }
},
{
  id: "claudicatio", c: "cardiologia", cap: "Arteriopatia periferica e ischemia critica",
  nome: "Salvatore Messina", s: "m", eta: 66, look: { barba: "baffi" }, espr: "neutro",
  motivo: "Quando cammino, dopo un centinaio di metri mi viene un crampo al polpaccio destro e mi devo fermare. Aspetto un paio di minuti, passa, e riparto. Una volta arrivavo fino al bar senza problemi.",
  sint: "Dolore crampiforme al polpaccio destro dopo circa 100 metri di cammino, che passa con il riposo",
  anam: [
    ["P", "Va peggio in salita e se cammino in fretta. A riposo e di notte non ho dolore. Ferite sui piedi non ne ho.", "Peggiora in salita; nessun dolore a riposo né di notte; nessuna lesione ai piedi"],
    ["R", "Ho il diabete da dodici anni e la pressione alta. Il colesterolo è sempre stato alto, ma non l'ho mai curato.", "Diabete di tipo 2, ipertensione, colesterolo alto non trattato"],
    ["S", "Fumo un pacchetto al giorno da quando avevo diciotto anni. Faccio il tassista.", "Fumatore (circa 48 pacchetti-anno); lavoro sedentario"],
    ["D", "Metformina e un diuretico per la pressione. Allergie nessuna.", "Metformina, diuretico tiazidico; nessuna allergia"],
    ["F", "Mio padre è morto d'infarto a sessant'anni.", "Padre morto per infarto a 60 anni"]
  ],
  pv: { pa: "152/88", fc: 78, fr: 14, sat: 97, t: 36.5, kg: 84, cm: 172 },
  gen: "In buone condizioni generali; vigile e orientato.",
  eo: {
    "polsi-inf": "*A destra il polso femorale c'è, ma popliteo, tibiale posteriore e pedidio non si sentono; a sinistra ci sono ma sono deboli.",
    piedi: "*Piede destro più freddo e più pallido del sinistro, senza peli sul dorso, con unghie spesse; premendo sul polpastrello il colore torna dopo 5 secondi. Nessuna ulcera.",
    "gambe-isp": "*Sollevando le gambe il piede destro sbianca; rimettendole giù diventa rosso scuro. Cute della gamba sottile e lucida.",
    carotidi: "+Soffio sulla carotide destra.",
    "sens-inf": "Sensibilità al monofilamento e al diapason conservata ai piedi.",
    edemi: "Nessun edema.",
    polpacci: "Polpacci morbidi, non dolenti alla palpazione; Homans negativo.",
    lasegue: "Manovra di Lasègue negativa."
  },
  dx: ["Arteriopatia obliterante degli arti inferiori con claudicatio (stadio II di Fontaine)", "~Stenosi del canale lombare (claudicatio neurogena)", "Trombosi venosa profonda", "Polineuropatia diabetica", "Artrosi dell'anca"],
  es: ["+Indice caviglia-braccio (ABI)", "+Ecocolordoppler arterioso degli arti inferiori", "+Profilo lipidico, emoglobina glicata e creatinina", "+ECG", "Ecocolordoppler venoso", "Risonanza magnetica lombare", "Elettromiografia", "Arteriografia come primo esame"],
  tx: ["Smettere di fumare, cammino allenante tutti i giorni fino alla comparsa del dolore, antiaggregante e statina ad alta intensità, controllo di pressione e glicemia, cura dei piedi; rivascolarizzazione se resta invalidante o compare dolore a riposo", "Calze elastiche e gambe sollevate", "Eparina a basso peso molecolare", "~Solo un farmaco vasodilatatore, continuando a fumare"],
  why: "Un dolore al polpaccio che compare sempre dopo la stessa distanza e passa in pochi minuti stando fermi è la claudicatio: l'arteria ristretta dall'aterosclerosi non porta abbastanza sangue al muscolo che lavora. Polsi assenti sotto il femorale, piede freddo e pallido senza peli, pallore sollevando la gamba e rossore abbassandola localizzano l'ostruzione nell'arteria femorale o poplitea. Un indice caviglia-braccio sotto 0,9 conferma la diagnosi. Fumo e diabete sono le cause principali. Chi ha un'arteriopatia delle gambe ha quasi sempre la stessa malattia nelle coronarie e nelle carotidi: il pericolo maggiore è l'infarto o l'ictus, non l'amputazione. Per questo la cura è soprattutto quella dei fattori di rischio; il cammino allenante sviluppa i circoli collaterali. Le calze elastiche possono ridurre ancora il flusso: con un'arteria così ristretta sono da evitare.",
  ctrl: {
    dopo: "sei settimane",
    dice: "Ho smesso di fumare da un mese: è dura, ma tengo. Cammino tutti i giorni e arrivo già a duecento metri.",
    referti: [["Indice caviglia-braccio a destra", "0,58", "0,9-1,3", "+"], ["Indice caviglia-braccio a sinistra", "0,82", "0,9-1,3", "+"], ["Ecocolordoppler arterioso", "Restringimento serrato dell'arteria femorale superficiale destra; placche diffuse a sinistra", "", "+"], ["Colesterolo LDL", "164 mg/dl", "sotto 55 per il suo rischio", "+"], ["Emoglobina glicata", "7,9%", "sotto 7", "+"], ["ECG", "Ritmo sinusale, nessun segno di ischemia", ""]],
    q1: ["Arteriopatia delle gambe confermata (indice sotto 0,9), più grave a destra, in una persona a rischio cardiovascolare molto alto", "Arterie normali: il dolore viene dalla schiena", "Ischemia critica, con rischio immediato di amputazione"],
    q2: ["Continuare cammino, antiaggregante e statina fino a un LDL sotto 55; migliorare il diabete; angioplastica solo se, dopo qualche mese, la distanza resta troppo breve per la sua vita", "Angioplastica urgente entro la settimana", "Sospendere la statina: il problema è nelle gambe, non nel cuore"],
    why: "Un indice caviglia-braccio sotto 0,9 conferma l'arteriopatia; sotto 0,4, o con dolore a riposo e ulcere, si parla di ischemia critica, che è un'urgenza. Qui siamo alla claudicatio: smettere di fumare e camminare con metodo raddoppiano spesso la distanza in pochi mesi. L'arteriopatia periferica mette il paziente nella fascia di rischio più alta: il bersaglio dell'LDL è sotto 55 mg/dl. La rivascolarizzazione migliora i sintomi, ma non sostituisce la cura dei fattori di rischio."
  }
},
{
  id: "nefrosica", c: "nefrologia", cap: "Proteinuria e sindrome nefrosica",
  nome: "Claudio Ruggiero", s: "m", eta: 52, segni: ["edemi", "edema-palpebre"], espr: "neutro",
  motivo: "Da tre settimane mi si gonfiano le gambe: la sera le scarpe non mi entrano più. La mattina ho le palpebre gonfie. E quando urino si forma una schiuma che non va via.",
  sint: "Edemi alle gambe e alle palpebre da 3 settimane; urine schiumose",
  anam: [
    ["P", "Ho preso sette chili in un mese. Il fiato va bene, anche da sdraiato. Le urine sono chiare, non rosse, e ne faccio come sempre.", "Aumento di 7 kg in un mese; nessun affanno né ortopnea; nessun sangue visibile nelle urine; diuresi conservata"],
    ["R", "Sono sempre stato bene. Niente diabete: la glicemia l'ho fatta l'anno scorso. Il cuore non mi ha mai dato problemi.", "Anamnesi negativa; non diabetico; nessuna cardiopatia"],
    ["D", "Nessun farmaco fisso. Antinfiammatori ne prendo di rado. Allergie nessuna.", "Nessuna terapia; FANS occasionali; nessuna allergia"],
    ["S", "Faccio il geometra. Non fumo, bevo poco.", "Non fumatore; alcol modesto"],
    ["F", "Nessuna malattia dei reni in famiglia.", "Familiarità negativa per malattie renali"]
  ],
  pv: { pa: "138/86", fc: 76, fr: 14, sat: 98, t: 36.5, kg: 88, cm: 176 },
  gen: "+Volto gonfio, soprattutto attorno agli occhi; respira bene anche da sdraiato. Vigile e orientato.",
  eo: {
    edemi: "*Edemi molli, con una fossetta profonda, dalle caviglie fin sopra le ginocchia, uguali dai due lati.",
    viso: "*Palpebre gonfie, più al mattino.",
    ascite: "+Ottusità che si sposta nei fianchi: un po' di liquido in addome.",
    "torace-perc": "+Suono ottuso alla base destra: piccolo versamento.",
    giugulari: "Giugulari non turgide a 45°; reflusso epato-giugulare negativo.",
    cuore: "Toni validi e ritmici, nessun soffio.",
    fegato: "Fegato non palpabile; nessun segno di malattia cronica del fegato.",
    polmoni: "Murmure vescicolare normale; nessun rantolo."
  },
  dx: ["Sindrome nefrosica", "Scompenso cardiaco", "Cirrosi epatica", "~Sindrome nefritica", "Insufficienza venosa cronica"],
  es: ["+Esame delle urine con sedimento", "+Proteinuria delle 24 ore (o rapporto proteine/creatinina)", "+Albumina, colesterolo e creatinina", "+Glicemia, sierologie per epatite B, C e HIV, anticorpi anti-PLA2R e ANA, per cercare la causa", "NT-proBNP ed ecocardiogramma come primi esami", "Cistoscopia", "Urografia", "Ecocolordoppler venoso delle gambe"],
  tx: ["Invio al nefrologo per la biopsia renale; intanto poco sale, diuretico dell'ansa, ACE-inibitore o sartano per ridurre la proteinuria e statina; attenzione al rischio di trombosi", "Albumina per vena ogni settimana", "~Cortisone subito, senza biopsia", "Solo calze elastiche e gambe sollevate"],
  why: "Edemi molli che prendono anche le palpebre, con urine schiumose e un rapido aumento di peso, in chi ha giugulari piane e cuore normale: il liquido non viene dal cuore, ma dalla perdita di proteine con le urine. La sindrome nefrosica è definita da proteinuria oltre 3,5 grammi al giorno, albumina bassa, edemi e grassi alti nel sangue: il filtro del glomerulo lascia passare le proteine. Nell'adulto senza diabete la causa più frequente è la glomerulonefrite membranosa (spesso con anticorpi anti-PLA2R), e la biopsia renale guida la cura; nel bambino si dà subito il cortisone, perché la causa è quasi sempre la malattia a lesioni minime. Con le urine si perde anche l'antitrombina: il rischio di trombosi, soprattutto della vena renale, è alto. L'albumina data per vena viene persa in poche ore.",
  ctrl: {
    dopo: "un mese",
    dice: "Ho fatto la biopsia al rene, tutto bene. Con il diuretico ho perso cinque chili. Il nefrologo dice di aspettare prima di dare farmaci più forti: perché?",
    referti: [["Proteinuria", "8,4 g/24 h", "sotto 0,15", "+"], ["Albumina", "2,1 g/dl", "3,5-5", "+"], ["Colesterolo totale", "342 mg/dl", "sotto 200", "+"], ["Creatinina", "0,9 mg/dl", "0,7-1,2"], ["Sedimento urinario", "Cilindri grassi; nessun globulo rosso", "", "+"], ["Anticorpi anti-PLA2R", "Positivi ad alto titolo", "negativi", "+"], ["Biopsia renale", "Glomerulonefrite membranosa: depositi lungo la membrana basale, dal lato dell'epitelio", "", "+"]],
    q1: ["Sindrome nefrosica da glomerulonefrite membranosa primitiva, con il filtrato renale ancora normale", "Nefropatia diabetica", "Sindrome nefritica da glomerulonefrite dopo un'infezione"],
    q2: ["Terapia di supporto (ACE-inibitore, diuretico, statina) e controlli per alcuni mesi, perché una parte guarisce da sola; rituximab se la proteinuria resta alta o il rene peggiora; anticoagulante se l'albumina scende ancora", "Dialisi", "Cortisone ad alte dosi per un anno, da solo"],
    why: "Proteinuria oltre 3,5 grammi, albumina bassa e colesterolo alto confermano la sindrome nefrosica; gli anti-PLA2R e la biopsia dicono che è una membranosa primitiva. Circa un terzo dei pazienti va in remissione da solo: per questo, se il rene funziona bene, si aspetta qualche mese con la terapia di supporto, seguendo proteinuria e anticorpi. Il cortisone da solo non funziona nella membranosa. Sotto 2-2,5 g/dl di albumina il rischio di trombosi è tale da far considerare l'anticoagulante."
  }
},
{
  id: "colica-renale", c: "nefrologia", cap: "Urgenze urologiche",
  nome: "Daniele Orlando", s: "m", eta: 38, segni: ["sudore"], espr: "dolore",
  motivo: "Un'ora fa mi è partito un dolore tremendo al fianco sinistro, che scende verso l'inguine e il testicolo. Viene a ondate, non trovo una posizione in cui stare. Ho anche vomitato.",
  sint: "Dolore violento al fianco sinistro irradiato all'inguine e al testicolo, a ondate, da un'ora; vomito",
  anam: [
    ["P", "Non riesco a stare fermo: cammino avanti e indietro. Ho urinato poco fa: era rossastra e bruciava un po'. Febbre non ne ho.", "Irrequietezza; urine rossastre con lieve bruciore; nessuna febbre"],
    ["R", "Tre anni fa ho espulso un calcoletto, dall'altra parte. Ho tutti e due i reni, che io sappia.", "Calcolo renale destro 3 anni fa; due reni"],
    ["S", "Faccio il cuoco: sto ore al caldo e bevo poco. Mangio molta carne e cibi salati.", "Lavoro in ambiente caldo, beve poco; dieta ricca di proteine animali e di sale"],
    ["D", "Nessun farmaco. Allergie nessuna: gli antinfiammatori li ho sempre tollerati. Non ho ulcere né problemi ai reni.", "Nessuna terapia; nessuna allergia né controindicazione ai FANS"],
    ["F", "Anche mio padre soffre di calcoli.", "Padre con calcoli renali"]
  ],
  pv: { pa: "148/92", fc: 104, fr: 20, sat: 99, t: 36.8, kg: 80, cm: 178 },
  gen: "+Molto sofferente, sudato: non sta fermo sul lettino e cambia posizione di continuo.",
  eo: {
    giordano: "*Manovra di Giordano fortemente positiva a sinistra; negativa a destra.",
    "addome-palp": "+Dolore alla pressione profonda nel fianco sinistro, lungo il decorso dell'uretere; addome trattabile, senza difesa.",
    peristalsi: "+Peristalsi ridotta.",
    mcburney: "Blumberg negativo; punto di McBurney non dolente.",
    genitali: "Testicoli in sede, di volume normale, non dolenti alla palpazione: il dolore al testicolo è riferito.",
    vescica: "Nessun globo vescicale.",
    "polsi-inf": "Polsi femorali presenti e simmetrici.",
    ernie: "Orifizi erniari liberi."
  },
  dx: ["Colica renale sinistra da calcolo dell'uretere", "~Pielonefrite acuta", "Torsione del testicolo", "Diverticolite", "Lombosciatalgia"],
  es: ["+Esame delle urine", "+Ecografia dei reni e delle vie urinarie", "+Creatinina", "Urografia endovenosa", "Radiografia della colonna lombare", "Colonscopia", "PSA"],
  tx: ["Un FANS per iniezione (diclofenac o ketorolac) subito; poi, per un calcolo piccolo nell'ultimo tratto dell'uretere, un alfa-bloccante (tamsulosina) per aiutare l'espulsione; urinare in un filtro per recuperare il calcolo e tornare subito con febbre, dolore che non passa o se smette di urinare", "Antispastico e bere quattro litri d'acqua adesso", "Antibiotico e riposo a letto", "~Morfina come primo farmaco"],
  why: "Dolore al fianco a ondate, violentissimo, che scende verso inguine e testicolo, in una persona che non riesce a stare ferma (chi ha una peritonite sta immobile), con urine rossastre: è la colica renale, il dolore della via urinaria che si distende a monte di un calcolo. Il Giordano positivo indica il lato; i testicoli normali escludono la torsione. L'ecografia è il primo esame: mostra il calcolo o la dilatazione a monte; la TC senza contrasto serve nei casi dubbi. Il dolore si cura con i FANS, che riducono anche la pressione nella via urinaria; gli antispastici non si usano, perché la contrazione dell'uretere aiuta il calcolo a scendere, e bere a forza durante la colica aumenta la distensione. Febbre con un'ostruzione, rene unico o blocco delle urine sono urgenze: la via urinaria va drenata.",
  ctrl: {
    dopo: "dieci giorni",
    dice: "Ieri, urinando nel filtro, è uscito questo sassolino: l'ho portato. Da allora non ho più dolore. Come faccio a non farne altri?",
    referti: [["Esame delle urine", "Molti globuli rossi; nitriti negativi, nessun batterio", "", "+"], ["Ecografia", "Rene sinistro con lieve dilatazione delle vie urinarie; calcolo di 5 mm allo sbocco dell'uretere in vescica", "", "+"], ["Creatinina", "0,9 mg/dl", "0,7-1,2"], ["Analisi del calcolo", "Ossalato di calcio", "", "+"], ["Ecografia di controllo", "Nessuna dilatazione, nessun calcolo rimasto", ""]],
    q1: ["Calcolo di ossalato di calcio di 5 mm, espulso da solo, con il rene tornato normale e nessuna infezione", "Calcolo ancora presente, con il rene in sofferenza", "Infezione complicata delle vie urinarie"],
    q2: ["Bere tanto da urinare almeno due litri al giorno, meno sale e meno proteine animali, calcio normale nella dieta; studio delle urine delle 24 ore, visto che è il secondo episodio", "Eliminare latte e formaggi", "Antibiotico per sei mesi"],
    why: "I calcoli fino a 5 mm passano da soli nella maggior parte dei casi. Senza prevenzione, metà dei pazienti ne fa un altro entro pochi anni. La misura più efficace è diluire le urine. Il calcio della dieta non va tolto: nell'intestino lega l'ossalato, e una dieta povera di calcio fa assorbire più ossalato e aumenta i calcoli. Sale e proteine animali aumentano il calcio nelle urine. Al secondo episodio si cercano le cause con le urine delle 24 ore."
  }
},
{
  id: "irc", c: "nefrologia", cap: "Malattia renale cronica: diagnosi e complicanze",
  nome: "Giuseppina Farina", s: "f", eta: 64, segni: ["pallore", "edemi"], espr: "neutro",
  motivo: "Sono stanca, non ho appetito e ho un prurito su tutto il corpo che di notte non mi fa dormire. La sera ho le caviglie gonfie, e mi alzo tre volte per notte a fare pipì.",
  sint: "Astenia, inappetenza, prurito diffuso, edemi serali alle caviglie e minzioni notturne da alcuni mesi",
  anam: [
    ["P", "È peggiorato piano piano, in sei mesi. La mattina ho un po' di nausea e sento un sapore di metallo in bocca. Le urine sono chiare.", "Peggioramento in 6 mesi; nausea al mattino, sapore metallico; urine chiare"],
    ["R", "Ho il diabete da vent'anni e la pressione alta da quindici. L'oculista mi ha fatto il laser agli occhi. Gli esami del sangue non li faccio da tre anni.", "Diabete di tipo 2 da 20 anni con retinopatia trattata con il laser; ipertensione da 15 anni; nessun controllo da 3 anni"],
    ["D", "Metformina, una pastiglia per la pressione e, per il mal di schiena, l'ibuprofene quasi tutti i giorni. Allergie nessuna.", "Metformina, amlodipina; ibuprofene quasi quotidiano; nessuna allergia"],
    ["F", "Mia madre era diabetica ed è finita in dialisi.", "Madre diabetica, in dialisi"],
    ["S", "Sono casalinga. Non fumo.", "Non fumatrice"]
  ],
  pv: { pa: "168/96", fc: 80, fr: 16, sat: 97, t: 36.4, kg: 74, cm: 158 },
  gen: "+Pallida, con un colorito giallo-grigiastro; vigile e orientata.",
  eo: {
    "cute-isp": "*Cute secca, di colore giallo-terreo, con molti segni di grattamento su braccia, schiena e gambe.",
    edemi: "*Edemi con la fossetta fino a metà gamba, uguali dai due lati.",
    fondo: "*Microaneurismi, piccole emorragie, essudati duri e cicatrici del laser: retinopatia diabetica; arteriole ristrette.",
    occhi: "+Congiuntive pallide.",
    "sens-inf": "+Sensibilità al diapason e al monofilamento ridotta ai due piedi.",
    cuore: "+Toni ritmici, con un soffio sistolico dolce, 2/6, alla base.",
    polmoni: "Murmure vescicolare normale, nessun rumore aggiunto.",
    vescica: "Nessun globo vescicale."
  },
  dx: ["Malattia renale cronica da nefropatia diabetica e ipertensiva", "~Insufficienza renale acuta da FANS", "Scompenso cardiaco", "Ipotiroidismo", "Anemia sideropenica"],
  es: ["+Creatinina con stima del filtrato, azotemia, sodio e potassio", "+Esame delle urine e rapporto albumina/creatinina", "+Emocromo, calcio, fosforo, paratormone e bicarbonati", "+Ecografia dei reni", "Urografia con mezzo di contrasto", "Biopsia renale come primo esame", "Cistoscopia", "TC dell'addome con mezzo di contrasto"],
  tx: ["Sospendere l'ibuprofene; ACE-inibitore o sartano e una gliflozina, con la pressione sotto 130/80; rivedere la metformina in base al filtrato; poco sale, statina, correzione di anemia, fosforo e acidosi; invio al nefrologo", "Più proteine nella dieta e un antistaminico per il prurito", "Dialisi subito", "~Solo un diuretico per le caviglie"],
  why: "Vent'anni di diabete con una retinopatia già trattata e la pressione mal controllata: il rene è quasi certamente colpito come la retina. Stanchezza, inappetenza, nausea, sapore metallico e prurito sono i sintomi dell'accumulo delle scorie; il pallore viene dall'anemia (il rene malato produce poca eritropoietina), gli edemi dal sale trattenuto. La malattia renale cronica si definisce con un filtrato sotto 60 ml/min, o con un danno (albumina nelle urine), che dura da più di tre mesi; si classifica con il filtrato e l'albuminuria. Reni piccoli all'ecografia indicano una malattia di vecchia data. I FANS riducono il flusso di sangue nel rene e vanno tolti. ACE-inibitori o sartani e gliflozine rallentano il peggioramento; il mezzo di contrasto può aggravare il danno.",
  ctrl: {
    dopo: "un mese", espr: "neutro",
    dice: "Ho tolto l'antinfiammatorio e prendo le pastiglie nuove. Il prurito è un po' meglio. Dovrò fare la dialisi come mia madre?",
    referti: [["Creatinina", "2,2 mg/dl", "0,5-1,1", "+"], ["Filtrato stimato", "24 ml/min", "oltre 60", "+"], ["Potassio", "5,4 mEq/l", "3,5-5", "+"], ["Emoglobina", "9,4 g/dl", "12-16", "+"], ["Fosforo e paratormone", "Fosforo 5,6 mg/dl; PTH 310 pg/ml", "2,5-4,5; 15-65", "+"], ["Bicarbonati", "17 mEq/l", "22-28", "+"], ["Albumina/creatinina nelle urine", "1.250 mg/g", "sotto 30", "+"], ["Ecografia", "Reni piccoli (8,5 cm), con la corticale sottile; nessuna ostruzione", "10-12 cm", "+"]],
    q1: ["Malattia renale cronica in stadio 4 (filtrato fra 15 e 29) con albuminuria grave e tutte le complicanze: anemia, potassio alto, acidosi, paratiroidi che lavorano troppo", "Insufficienza renale acuta del tutto reversibile", "Stadio 2: funzione renale appena ridotta"],
    q2: ["Seguirla con il nefrologo: sospendere la metformina (filtrato sotto 30), correggere anemia, acidosi, fosforo e potassio, e prepararla per tempo alla scelta fra dialisi e trapianto", "Dialisi d'urgenza questa settimana", "Nessun controllo per un anno"],
    why: "Reni piccoli con la corticale sottile dicono che il danno è cronico. Con un filtrato di 24 ml/min siamo allo stadio 4: compaiono tutte le complicanze, che vanno corrette una per una, e la metformina va sospesa sotto 30 per il rischio di acidosi lattica. La dialisi non si comincia a un valore fisso, ma quando compaiono sintomi o alterazioni non più controllabili; lo stadio 4 è il momento per informare e preparare: fistola, dialisi peritoneale o lista per il trapianto."
  }
},
{
  id: "tunnel-carpale", c: "ortopedia", cap: "Tunnel carpale, dito a scatto, Dupuytren, De Quervain",
  nome: "Simona Bellini", s: "f", eta: 49, espr: "neutro",
  motivo: "Da qualche mese la notte mi sveglio con la mano destra addormentata e piena di formicolii: devo scuoterla per farla passare. Adesso succede anche di giorno, quando guido o tengo il telefono.",
  sint: "Formicolii notturni alla mano destra da mesi, che passano scuotendola; ora anche di giorno",
  anam: [
    ["P", "Il formicolio è a pollice, indice e medio; il mignolo no. Ultimamente mi cadono gli oggetti di mano e fatico ad abbottonarmi. Il collo non mi fa male.", "Formicolii alle prime tre dita, mignolo risparmiato; oggetti che cadono, impaccio nei movimenti fini; nessun dolore al collo"],
    ["L", "Faccio la parrucchiera da trent'anni: forbici e phon tutto il giorno, con i polsi piegati.", "Parrucchiera da 30 anni: movimenti ripetitivi con i polsi flessi"],
    ["R", "Ho la tiroide che funziona poco e prendo la pastiglia. Niente diabete. Il polso non l'ho mai rotto.", "Ipotiroidismo in terapia; non diabetica; nessuna frattura del polso"],
    ["D", "Levotiroxina. Allergie nessuna.", "Levotiroxina; nessuna allergia"],
    ["G", "Sono in menopausa da un anno.", "Menopausa da un anno"]
  ],
  pv: { pa: "126/80", fc: 72, fr: 14, sat: 99, t: 36.5, kg: 68, cm: 164 },
  gen: "In buone condizioni generali; vigile e orientata.",
  eo: {
    phalen: "*Tenendo i polsi piegati, dopo 30 secondi compare il formicolio alle prime tre dita della mano destra (Phalen positivo); la percussione sul polso dà una scossa verso le dita (Tinel positivo). A sinistra negativi.",
    "sens-sup": "*A destra il tatto è meno fine sui polpastrelli di pollice, indice, medio e metà dell'anulare; il mignolo e il palmo vicino al pollice sentono bene.",
    "forza-sup": "+A destra solleva il pollice dal palmo con un po' di fatica; il resto della forza è normale.",
    "mani-isp": "Nessuna atrofia dei muscoli alla base del pollice; nessuna tumefazione del polso.",
    "rot-sup": "Riflessi bicipitale, tricipitale e stiloradiale normali e simmetrici.",
    polso: "Polso radiale valido.",
    "rachide-palp": "Collo libero nei movimenti; la pressione sulla testa non provoca dolore al braccio."
  },
  dx: ["Sindrome del tunnel carpale destro", "~Radicolopatia cervicale C6-C7", "Compressione del nervo ulnare al gomito", "Polineuropatia", "Artrosi della base del pollice"],
  es: ["+Elettroneurografia: studio della conduzione del nervo mediano al polso", "Risonanza magnetica cervicale", "Radiografia del polso", "TC del polso", "Fattore reumatoide", "Risonanza magnetica dell'encefalo"],
  tx: ["Tutore notturno che tiene il polso dritto, pause e correzione dei gesti al lavoro; se non basta, infiltrazione di cortisone; intervento di apertura del legamento del carpo se i sintomi durano o l'esame mostra una sofferenza importante del nervo", "Collare cervicale", "Antinfiammatori per tre mesi", "~Intervento chirurgico subito, senza altri tentativi"],
  why: "Formicolii notturni alle prime tre dita, che passano scuotendo la mano, sono il racconto classico della compressione del nervo mediano nel tunnel carpale. Il mediano dà la sensibilità a pollice, indice, medio e metà dell'anulare: il mignolo (nervo ulnare) è risparmiato, e lo è anche il palmo vicino al pollice, perché il ramo che lo innerva passa sopra il tunnel. Phalen e Tinel riproducono i sintomi. Movimenti ripetitivi a polso flesso, ipotiroidismo e menopausa sono fattori di rischio. L'elettroneurografia conferma la diagnosi e ne misura la gravità. Nelle forme lievi e moderate si comincia con il tutore notturno e l'infiltrazione; la chirurgia è indicata quando c'è perdita di forza o atrofia dei muscoli del pollice, o se le altre cure falliscono. Se il lavoro è la causa, va segnalata la malattia professionale.",
  ctrl: {
    dopo: "sei settimane", espr: "neutro",
    dice: "Con il tutore dormo meglio, ma di giorno il formicolio c'è ancora e la forbice ogni tanto mi scappa. Ho fatto l'esame con le scossette.",
    referti: [["Elettroneurografia del mediano destro", "Conduzione sensitiva molto rallentata al polso; latenza motoria distale 5,8 ms", "sotto 4,2 ms", "+"], ["Elettroneurografia del mediano sinistro", "Lieve rallentamento sensitivo", "", "+"], ["Nervo ulnare", "Nella norma", ""], ["Elettromiografia dei muscoli del pollice", "Primi segni di sofferenza delle fibre motorie", "", "+"], ["TSH", "2,1 mUI/l", "0,4-4"]],
    q1: ["Tunnel carpale destro di grado moderato-grave, con le fibre motorie che cominciano a soffrire; forma iniziale anche a sinistra", "Esame normale: è un problema del collo", "Neuropatia diffusa di tutti i nervi"],
    q2: ["Proporre l'intervento a destra, prima che il danno motorio diventi stabile; tutore a sinistra; primo certificato di malattia professionale", "Continuare solo con il tutore per un altro anno", "Cortisone per bocca a lungo"],
    why: "Quando l'esame mostra un interessamento delle fibre motorie, o quando i sintomi non passano con il tutore e l'infiltrazione, la decompressione chirurgica evita un danno permanente: è un intervento breve, in anestesia locale. La forma è spesso bilaterale. Il nervo ulnare normale e il TSH in ordine escludono una neuropatia diffusa. Nei lavori con movimenti ripetitivi del polso il tunnel carpale è una malattia professionale riconosciuta."
  }
},
{
  id: "menisco", c: "ortopedia", cap: "Menischi e lesioni meniscali",
  nome: "Alessio Riva", s: "m", eta: 27, segni: ["ginocchio"], espr: "dolore",
  motivo: "Dieci giorni fa, giocando a calcetto, ho girato il busto con il piede piantato per terra e ho sentito una fitta dentro al ginocchio destro. Il giorno dopo era gonfio. Adesso ogni tanto si blocca e non riesco a stenderlo del tutto.",
  sint: "Distorsione del ginocchio destro 10 giorni fa, gonfiore il giorno dopo, dolore e blocchi dell'articolazione",
  anam: [
    ["P", "Il dolore è sulla parte interna. Fa male quando mi accovaccio o scendo le scale, e ogni tanto sento uno scatto. Non mi ha mai ceduto del tutto.", "Dolore interno, peggiore accovacciandosi e in discesa; scatti; nessun vero cedimento"],
    ["Ha sentito uno schiocco al momento del trauma? Si è gonfiato subito?", "Nessuno schiocco forte. Si è gonfiato piano, durante la notte.", "Nessuno schiocco; versamento comparso in ore, non subito"],
    ["R", "Mai avuto problemi alle ginocchia. Nessun intervento.", "Anamnesi negativa"],
    ["S", "Faccio l'elettricista e sto spesso in ginocchio. Calcetto due volte a settimana.", "Lavoro spesso in ginocchio; sport con cambi di direzione"],
    ["D", "Ho preso l'ibuprofene, aiuta un po'. Allergie nessuna.", "Ibuprofene al bisogno; nessuna allergia"]
  ],
  pv: { pa: "122/76", fc: 68, fr: 14, sat: 99, t: 36.5, kg: 76, cm: 180 },
  gen: "In buone condizioni generali; cammina zoppicando. Vigile e orientato.",
  eo: {
    ginocchio: "*Ginocchio destro con un po' di versamento (ballottamento della rotula positivo); dolore preciso premendo sulla rima articolare interna; McMurray positivo, con uno scatto doloroso in rotazione esterna. Cassetto anteriore e Lachman negativi; collaterali stabili.",
    andatura: "+Zoppia a destra; non riesce ad accovacciarsi del tutto, né a stendere completamente il ginocchio: mancano gli ultimi gradi.",
    "gambe-isp": "+Ginocchio destro più gonfio del sinistro, senza arrossamento; quadricipite destro un po' più sottile.",
    anca: "Anche libere e non dolenti.",
    "polsi-inf": "Polsi presenti e simmetrici.",
    polpacci: "Polpacci morbidi, non dolenti."
  },
  dx: ["Lesione del menisco mediale del ginocchio destro", "~Rottura del legamento crociato anteriore", "Distorsione del legamento collaterale mediale", "Sindrome femoro-rotulea", "Artrite settica"],
  es: ["+Risonanza magnetica del ginocchio", "Radiografia del ginocchio senza sospetto di frattura", "TC del ginocchio", "Artrocentesi", "Ecografia del ginocchio per vedere il menisco", "Scintigrafia ossea"],
  tx: ["Riposo dagli sport, ghiaccio, antinfiammatorio per pochi giorni ed esercizi per il quadricipite; risonanza e visita ortopedica: con blocchi e una lesione instabile, artroscopia, cercando di suturare il menisco invece di toglierlo", "Gesso per sei settimane", "Infiltrazione di cortisone e ripresa del calcetto in settimana", "~Togliere tutto il menisco in artroscopia"],
  why: "Una torsione del ginocchio sotto carico con il piede fermo, gonfiore comparso in ore, dolore sulla rima articolare interna, scatti e blocchi: è la lesione del menisco mediale, il più colpito perché è più fisso. Un versamento immediato, con uno schiocco e cedimenti, farebbe pensare invece al crociato anteriore, qui escluso da Lachman e cassetto negativi. Il blocco in estensione suggerisce un frammento che si incastra (lesione «a manico di secchio»). La risonanza conferma e mostra dove passa la lesione; la radiografia serve solo se si sospetta una frattura. Il menisco distribuisce i carichi: toglierlo tutto porta all'artrosi, quindi nei giovani si sutura quando la lesione è nella zona periferica, dove arriva il sangue, e altrimenti si toglie solo la parte rotta.",
  ctrl: {
    dopo: "tre settimane", espr: "neutro",
    dice: "Ho fatto la risonanza. L'ortopedico vuole operarmi e dice che proverà a cucire il menisco. Ma così non ci metto di più a tornare in campo?",
    referti: [["Risonanza del ginocchio destro", "Lesione verticale del corno posteriore del menisco mediale, nella zona periferica, con un lembo spostato", "", "+"], ["Legamenti crociati e collaterali", "Integri", ""], ["Cartilagine", "Integra", ""], ["Visita di oggi", "Mancano ancora 10 gradi di estensione; versamento lieve", "", "+"]],
    q1: ["Lesione instabile del menisco mediale nella zona dove arriva il sangue, con il crociato integro: è una lesione che si può suturare", "Rottura del crociato anteriore", "Menisco normale: il dolore viene dalla rotula"],
    q2: ["Artroscopia con sutura del menisco: il recupero è più lungo (stampelle e 4-6 mesi senza sport di contatto), ma conserva il menisco e protegge dall'artrosi", "Togliere tutto il menisco, per tornare a giocare in un mese", "Nessun intervento: ghiaccio e ripresa dello sport"],
    why: "Una lesione verticale in zona periferica, in un ginocchio stabile di un giovane, è la candidata ideale alla sutura. Un blocco meccanico che non si risolve è un'indicazione all'intervento in tempi brevi. La sutura chiede più pazienza, perché il menisco deve cicatrizzare, ma togliere il menisco aumenta di molto il carico sulla cartilagine e il rischio di artrosi precoce."
  }
},
{
  id: "scoliosi", c: "ortopedia", cap: "Scoliosi",
  nome: "Emma Guerra", s: "f", eta: 13, look: { capelli: "lunghi" }, espr: "neutro", parla: "La mamma di Emma",
  motivo: "L'altro giorno in spiaggia ho notato che Emma ha una spalla più alta dell'altra e che la schiena, quando si piega, fa una gobbetta a destra. Lei dice che non le fa male niente.",
  sint: "Spalle asimmetriche e gibbo dorsale destro notati dai genitori; nessun dolore",
  anam: [
    ["P", "Non ha dolore, né di giorno né di notte. Corre, fa pallavolo, non si stanca più delle altre. Nell'ultimo anno è cresciuta tantissimo: quasi dieci centimetri.", "Nessun dolore; attività normale; circa 10 cm di crescita in un anno"],
    ["Le è già venuto il ciclo?", "No, non ancora. Il seno ha cominciato a svilupparsi l'anno scorso.", "Prima mestruazione non ancora comparsa; sviluppo puberale iniziato da un anno"],
    ["F", "Io da ragazza ho portato il busto per la scoliosi.", "Madre con scoliosi trattata con il corsetto"],
    ["R", "È sempre stata bene. Nata a termine, nessuna malattia.", "Anamnesi negativa"],
    ["Ha mai avuto debolezza alle gambe, formicolii o difficoltà a trattenere la pipì?", "No, mai niente del genere.", "Nessun sintomo neurologico"]
  ],
  pv: { pa: "104/64", fc: 78, fr: 16, sat: 99, t: 36.5, kg: 44, cm: 156 },
  gen: "In buone condizioni generali, alta e sottile; vigile e collaborante.",
  eo: {
    "rachide-isp": "*In piedi: spalla destra più alta, scapola destra più sporgente, spazio fra braccio e fianco più ampio a sinistra. Piegandosi in avanti a braccia tese compare a destra un gibbo delle coste di circa un centimetro e mezzo (test di Adams positivo), che resta anche da sdraiata.",
    "rachide-palp": "Apofisi spinose non dolenti; la loro linea disegna una curva dorsale con la convessità a destra.",
    anca: "Bacino in asse; arti inferiori di uguale lunghezza.",
    "rot-inf": "Riflessi rotulei e achillei normali e simmetrici.",
    babinski: "Riflesso cutaneo plantare in flessione da entrambi i lati.",
    "cute-isp": "Nessuna macchia color caffellatte; nessun ciuffo di peli né fossetta sulla linea mediana della schiena.",
    piedi: "Piedi normali, non cavi."
  },
  dx: ["Scoliosi idiopatica dell'adolescente", "~Atteggiamento scoliotico da postura", "Differenza di lunghezza delle gambe", "Malattia di Scheuermann", "Scoliosi da neurofibromatosi"],
  es: ["+Radiografia di tutta la colonna in piedi, in due proiezioni, con misura dell'angolo di Cobb e della maturità ossea (Risser)", "Risonanza magnetica della colonna in tutti i casi", "TC della colonna", "Densitometria ossea", "Elettromiografia", "Esami del sangue per l'infiammazione"],
  tx: ["Invio all'ortopedico con la radiografia: sotto i 20-25 gradi controlli ogni 4-6 mesi finché cresce; fra 25 e 40 gradi, con la crescita ancora in corso, corsetto; oltre 45-50 gradi si valuta l'intervento; lo sport va continuato", "Sospendere la pallavolo e fare solo nuoto", "Nessun controllo: passerà con la crescita", "~Solo ginnastica posturale, senza radiografia né controlli"],
  why: "Una spalla più alta, una scapola che sporge e soprattutto un gibbo che compare piegandosi in avanti indicano una scoliosi vera: la colonna non è solo curva di lato, è anche ruotata, e la rotazione porta indietro le coste. Nell'atteggiamento scoliotico il gibbo non c'è e la curva scompare da sdraiati. La forma più frequente è l'idiopatica dell'adolescente, più comune nelle ragazze e spesso familiare; non dà dolore. Dolore, segni neurologici, macchie caffellatte o una curva verso sinistra chiedono di cercare una causa. La radiografia in piedi misura l'angolo di Cobb (è scoliosi oltre i 10 gradi) e la maturità ossea: il rischio che peggiori è massimo durante lo scatto di crescita, prima della prima mestruazione. Il corsetto serve a fermare la curva mentre si cresce; lo sport non peggiora la scoliosi.",
  ctrl: {
    dopo: "un mese", espr: "triste",
    dice: "Abbiamo fatto la lastra e la visita dall'ortopedico: ha parlato di un busto. Emma non ne vuole sapere. È proprio necessario?",
    referti: [["Radiografia della colonna in piedi", "Curva dorsale convessa a destra con angolo di Cobb di 32 gradi; vertebre ruotate", "sotto 10 gradi", "+"], ["Maturità ossea (Risser)", "Grado 1 su 5: molta crescita ancora davanti", "", "+"], ["Esame neurologico", "Nella norma", ""], ["Prima mestruazione", "Non ancora comparsa", "", "+"]],
    q1: ["Scoliosi idiopatica di 32 gradi in una ragazza che deve ancora crescere molto: rischio alto di peggioramento", "Scoliosi lieve, che non richiede niente", "Scoliosi già da operare"],
    q2: ["Corsetto da portare molte ore al giorno fino a fine crescita, con radiografie di controllo; sport libero, e sostegno a Emma perché lo accetti: contano le ore in cui lo porta", "Aspettare un anno e rifare la lastra", "Intervento chirurgico subito"],
    why: "Fra 25 e 40 gradi, con un Risser basso e prima della prima mestruazione, la probabilità che la curva peggiori è molto alta: il corsetto, se portato per molte ore al giorno, riduce in modo dimostrato il numero di ragazzi che arrivano alla chirurgia. Il suo effetto dipende dalle ore: per questo conta che venga accettato. Oltre i 45-50 gradi la curva tende a peggiorare anche da adulti, e si valuta l'intervento."
  }
},
{
  id: "asma", c: "pneumologia", cap: "Asma bronchiale: definizione, fisiopatologia e diagnosi",
  nome: "Fatima Benali", s: "f", eta: 24, look: { pelle: 2, capelli: "lunghi" }, espr: "neutro",
  motivo: "Da un paio di mesi, di notte, mi sveglio con la tosse e un fischio nel petto. Quando corro mi manca il fiato e sento il torace stretto. In questi giorni, con i pollini, va peggio.",
  sint: "Tosse e sibili notturni da 2 mesi, senso di costrizione al petto e affanno da sforzo, peggiori in primavera",
  anam: [
    ["P", "Capita due o tre notti a settimana. Sto peggio anche quando vado dalla mia amica che ha il gatto. Fra una crisi e l'altra respiro benissimo.", "Sintomi 2-3 notti a settimana; scatenati da pollini, pelo di gatto e sforzo; benessere fra le crisi"],
    ["R", "Da piccola avevo la dermatite nelle pieghe dei gomiti. In primavera ho sempre il raffreddore da fieno.", "Dermatite atopica nell'infanzia; rinite allergica stagionale"],
    ["F", "Mio padre ha l'asma.", "Padre asmatico"],
    ["D", "Ogni tanto uso lo spray blu di mio padre, il salbutamolo: aiuta, ma dopo qualche ora torna tutto. Non prendo aspirina né altri farmaci. Allergie a farmaci nessuna.", "Salbutamolo al bisogno con beneficio temporaneo; nessun FANS né beta-bloccante; nessuna allergia a farmaci"],
    ["S", "Studio architettura. Non fumo, e in casa non fuma nessuno.", "Non fumatrice; nessun fumo passivo"]
  ],
  pv: { pa: "114/70", fc: 88, fr: 18, sat: 96, t: 36.5, kg: 58, cm: 165 },
  gen: "In buone condizioni generali, parla a frasi complete; vigile e orientata.",
  eo: {
    polmoni: "*Sibili espiratori diffusi su entrambi i polmoni, con l'espirazione più lunga del normale.",
    "torace-isp": "+Torace simmetrico; l'espirazione è prolungata, senza uso dei muscoli accessori.",
    faringe: "+Mucosa del naso pallida e gonfia, con secrezione acquosa; gola nella norma.",
    "cute-isp": "+Chiazze secche e ispessite nelle pieghe dei gomiti.",
    "torace-perc": "Suono chiaro polmonare su tutto l'ambito.",
    cuore: "Toni validi e ritmici, nessun soffio.",
    "mani-isp": "Nessun ippocratismo digitale."
  },
  dx: ["Asma bronchiale allergico", "Broncopneumopatia cronica ostruttiva", "~Tosse da reflusso gastroesofageo", "Disturbo d'ansia con iperventilazione", "Scompenso cardiaco"],
  es: ["+Spirometria con test di broncodilatazione", "+Prove allergologiche cutanee (prick test) o IgE specifiche", "TC del torace", "Broncoscopia", "D-dimero", "Ecocardiogramma", "Radiografia dei seni paranasali"],
  tx: ["Cortisone inalatorio insieme a formoterolo nello stesso inalatore, al bisogno e se serve anche ogni giorno; insegnare la tecnica di inalazione, dare un piano scritto per le crisi e ridurre il contatto con gli allergeni", "~Solo salbutamolo al bisogno", "Antibiotico e mucolitico", "Cortisone per bocca tutti i giorni"],
  why: "Tosse, sibili e senso di costrizione che vanno e vengono, peggiori di notte e con gli allergeni o lo sforzo, in una giovane con dermatite atopica, rinite e un padre asmatico: è l'asma, un'infiammazione cronica dei bronchi con un'ostruzione variabile e reversibile. I sibili espiratori lo confermano, ma fra le crisi l'esame può essere normale. La diagnosi si documenta con la spirometria: un'ostruzione che migliora dopo il broncodilatatore (FEV1 in aumento di almeno il 12% e 200 ml). Il salbutamolo da solo toglie il sintomo ma non cura l'infiammazione, e chi lo usa come unica terapia rischia crisi gravi: per questo oggi, anche nelle forme lievi, si dà il cortisone inalatorio con il formoterolo, che agisce in fretta. La tecnica di inalazione va insegnata e ricontrollata a ogni visita.",
  ctrl: {
    dopo: "un mese",
    dice: "Uso l'inalatore nuovo: di notte non mi sveglio quasi più. Ho fatto la prova del respiro e le punture sul braccio.",
    referti: [["FEV1 prima del broncodilatatore", "72% del valore atteso", "oltre 80%", "+"], ["Rapporto FEV1/FVC", "0,66", "oltre 0,70", "+"], ["FEV1 dopo salbutamolo", "+16% e +410 ml", "meno di 12% e 200 ml", "+"], ["Prick test", "Positivo per graminacee, betulla ed epitelio di gatto", "negativo", "+"], ["Eosinofili nel sangue", "520/µl", "sotto 400", "+"]],
    q1: ["Ostruzione dei bronchi reversibile dopo il broncodilatatore, con allergia a pollini e gatto: asma allergico confermato", "Ostruzione fissa, tipica della BPCO", "Spirometria normale: non è asma"],
    q2: ["Continuare con cortisone inalatorio e formoterolo, controllando la tecnica; rivalutare fra 3 mesi e scendere alla dose minima che tiene i sintomi sotto controllo; curare anche la rinite", "Sospendere tutto: i sintomi sono passati", "Passare al cortisone per bocca, per sicurezza"],
    why: "Un FEV1 che migliora di oltre il 12% e 200 ml dopo il broncodilatatore dimostra che l'ostruzione è reversibile: è il segno dell'asma; nella BPCO l'ostruzione resta. L'obiettivo è il controllo: nessun risveglio notturno, nessun limite alle attività, poco bisogno del farmaco al bisogno. Se il controllo dura almeno tre mesi si scende di un gradino; sospendere del tutto il cortisone inalatorio fa tornare l'infiammazione. Curare la rinite migliora anche l'asma."
  }
},
{
  id: "osas", c: "pneumologia", cap: "Russamento e apnee ostruttive del sonno",
  nome: "Maurizio Pagano", s: "m", eta: 51, look: { barba: "corta" }, segni: ["obeso"], espr: "neutro",
  motivo: "Mia moglie mi ha mandato qui: dice che russo come un trattore e che di notte smetto di respirare, poi riparto con uno sbuffo. Io di giorno ho sempre sonno: mi addormento davanti alla televisione, e l'altro giorno quasi anche in autostrada.",
  sint: "Russamento intenso con pause del respiro riferite dalla moglie; sonnolenza di giorno, con un colpo di sonno alla guida",
  anam: [
    ["P", "Mi sveglio stanco e con il mal di testa, e mi alzo due o tre volte a fare pipì. Faccio fatica a concentrarmi e sono diventato irritabile.", "Sonno che non riposa, mal di testa al risveglio, minzioni notturne, calo di concentrazione, irritabilità"],
    ["Quanto è facile che si addormenti durante il giorno?", "Leggendo, guardando la televisione, in riunione, da passeggero in auto: quasi sempre. Alla guida mi è capitato una volta, fermo in coda.", "Scala di Epworth 17 su 24"],
    ["R", "Ho la pressione alta, che non scende nemmeno con due farmaci. In cinque anni ho preso quindici chili.", "Ipertensione che resiste a due farmaci; aumento di 15 kg in 5 anni"],
    ["S", "Faccio il rappresentante: tanti chilometri in macchina. La sera due bicchieri di vino. Non fumo.", "Guida per lavoro; alcol serale; non fumatore"],
    ["D", "Ramipril e amlodipina. Nessun sonnifero. Allergie nessuna.", "Ramipril, amlodipina; nessun sedativo; nessuna allergia"]
  ],
  pv: { pa: "152/96", fc: 82, fr: 16, sat: 95, t: 36.5, kg: 108, cm: 176 },
  gen: "+Obeso, con il collo corto e largo (circonferenza 45 cm); un po' assonnato, ma vigile e orientato.",
  eo: {
    faringe: "*Gola stretta: a bocca aperta e lingua fuori si vede solo il palato duro; ugola lunga e grossa, palato molle basso, tonsille ingrossate.",
    viso: "+Mento piccolo e arretrato.",
    "addome-isp": "+Obesità addominale: circonferenza della vita 118 cm.",
    cuore: "Toni validi e ritmici, nessun soffio.",
    polmoni: "Murmure vescicolare normale, nessun rumore aggiunto.",
    edemi: "Nessun edema declive.",
    tiroide: "Tiroide non ingrandita."
  },
  dx: ["Sindrome delle apnee ostruttive del sonno", "Insonnia cronica", "~Narcolessia", "Depressione", "Ipotiroidismo"],
  es: ["+Monitoraggio cardio-respiratorio notturno a domicilio (o polisonnografia)", "+Glicemia, profilo lipidico e TSH", "TC dell'encefalo", "Elettroencefalogramma", "Spirometria come unico esame", "Dosaggio della melatonina"],
  tx: ["Ventilazione notturna a pressione positiva continua (CPAP) se l'esame conferma; calo di peso, niente alcol né sedativi la sera, dormire sul fianco; non guidare con la sonnolenza e informarlo delle regole per la patente", "Un sonnifero per dormire più profondamente", "Caffè e sonnellini durante il giorno", "~Solo la dieta, con un controllo fra un anno"],
  why: "Russamento forte, pause del respiro viste da chi dorme accanto e sonnolenza di giorno, in un uomo obeso con il collo largo e la gola stretta: durante il sonno i muscoli della faringe si rilasciano, la via aerea si chiude, l'ossigeno scende e un microrisveglio riapre il passaggio, decine di volte ogni ora. Il sonno a pezzi spiega la sonnolenza; le scariche di adrenalina e i cali di ossigeno spiegano la pressione che non si controlla, il mal di testa al risveglio e l'aumento del rischio di infarto, ictus e aritmie. La diagnosi si fa registrando il sonno: conta il numero di apnee e ipopnee per ora (forma grave oltre 30). La CPAP tiene aperta la via aerea con un flusso d'aria. Sonniferi e alcol rilasciano ancora di più i muscoli e peggiorano le apnee. La sonnolenza alla guida è un pericolo per sé e per gli altri: l'idoneità alla patente dipende da quanto si segue la cura.",
  ctrl: {
    dopo: "sei settimane",
    dice: "Uso la macchinetta da un mese. Le prime notti la maschera mi dava fastidio; adesso dormo sette ore filate e di giorno sono un'altra persona.",
    referti: [["Apnee e ipopnee", "46 per ora", "sotto 5", "+"], ["Saturazione minima nel sonno", "74%", "oltre 90%", "+"], ["Scala di Epworth prima della cura", "17 su 24", "sotto 11", "+"], ["Dati della CPAP dopo un mese", "Uso medio 6,4 ore per notte; 3 eventi per ora", ""], ["Scala di Epworth oggi", "6 su 24", "sotto 11"], ["Pressione di oggi", "136/84 mmHg", ""]],
    q1: ["Apnee ostruttive gravi (oltre 30 eventi per ora), ben corrette dalla CPAP usata più di 4 ore per notte", "Apnee lievi, che non richiedevano cure", "CPAP inefficace: restano troppi eventi"],
    q2: ["Continuare la CPAP tutte le notti, lavorare sul peso, ricontrollare la pressione; con l'uso documentato e la sonnolenza risolta può avere la certificazione per la patente", "Sospendere la CPAP: ormai è guarito", "Aggiungere un sonnifero per sopportare meglio la maschera"],
    why: "Più di 30 eventi per ora definiscono una forma grave. La CPAP non guarisce le apnee: le corregge finché si usa, e funziona se portata almeno 4 ore per notte; i dati registrati dall'apparecchio permettono di verificarlo. Con la cura migliorano sonnolenza, pressione e rischio di incidenti. Il calo di peso può ridurre molto le apnee, ma è lento e raramente basta da solo nelle forme gravi."
  }
},
{
  id: "tumore-polmone", c: "pneumologia", cap: "Tumore del polmone: clinica, diagnosi e stadiazione",
  nome: "Renato Grasso", s: "m", eta: 66, segni: ["magro", "linfonodo"], espr: "ansia",
  motivo: "La tosse ce l'ho da sempre, da fumatore. Ma da due mesi è cambiata: è più secca, insistente, e la settimana scorsa nel catarro c'erano delle striature di sangue. Ho anche perso sei chili.",
  sint: "Tosse cambiata da 2 mesi, con striature di sangue nel catarro; calo di 6 kg",
  anam: [
    ["P", "Non ho febbre. Mi stanco più di prima e ho un dolore sordo alla spalla destra. La voce è diventata un po' roca.", "Nessuna febbre; stanchezza; dolore alla spalla destra; voce roca"],
    ["S", "Fumo un pacchetto e mezzo al giorno da quando avevo sedici anni. Ho fatto il carrozziere per quarant'anni.", "Fumatore (circa 75 pacchetti-anno); ex carrozziere"],
    ["R", "Mi hanno detto che ho la bronchite cronica. A gennaio ho avuto una polmonite a destra, curata con l'antibiotico.", "Bronchite cronica; polmonite destra 4 mesi fa"],
    ["D", "Uno spray per i bronchi. Niente anticoagulanti. Allergie nessuna.", "Broncodilatatore inalatorio; nessun anticoagulante; nessuna allergia"],
    ["F", "Mio fratello è morto di tumore al polmone a settant'anni.", "Fratello morto per tumore del polmone"]
  ],
  pv: { pa: "132/80", fc: 86, fr: 18, sat: 94, t: 36.8, kg: 62, cm: 174 },
  gen: "+Dimagrito, con i vestiti larghi; voce roca. Vigile e orientato.",
  eo: {
    "linfo-collo": "*Sopra la clavicola destra un linfonodo di 2 cm, duro come pietra, fisso, non dolente.",
    "mani-isp": "*Dita «a bacchetta di tamburo», con le unghie curve come un vetrino d'orologio.",
    polmoni: "*All'apice destro murmure ridotto, con un sibilo fisso che non cambia con la tosse; altrove qualche ronco.",
    "torace-perc": "+Suono meno chiaro (ipofonesi) all'apice destro.",
    viso: "Pupille uguali e palpebre alla stessa altezza; nessun gonfiore del volto.",
    fegato: "Fegato non palpabile.",
    ascelle: "Nessuna linfoadenomegalia ascellare."
  },
  dx: ["Tumore del polmone", "Tubercolosi polmonare", "~Riacutizzazione di bronchite cronica", "Bronchiectasie", "Embolia polmonare"],
  es: ["+Radiografia del torace e, subito dopo, TC del torace e dell'addome superiore con mezzo di contrasto", "+Emocromo, calcemia, sodio, creatinina e funzione epatica", "Marcatori tumorali per fare la diagnosi", "Spirometria come unico esame", "Esame colturale dell'escreato per germi comuni", "D-dimero"],
  tx: ["Percorso rapido in pneumologia: TC entro pochi giorni, poi prelievo di tessuto (broncoscopia o agobiopsia del linfonodo sopra la clavicola), PET e studio molecolare del tumore; aiuto concreto per smettere di fumare", "Antibiotico e radiografia fra due mesi", "Sciroppo per la tosse e un controllo se peggiora", "~Antibiotico per dieci giorni e, se la tosse non passa, la radiografia"],
  why: "In un forte fumatore una tosse che cambia carattere, sangue nel catarro e un calo di peso sono un tumore del polmone fino a prova contraria; anche una polmonite che torna nella stessa sede può nascondere un bronco chiuso da una massa. L'esame aggiunge segni pesanti: dita a bacchetta di tamburo, un linfonodo duro e fisso sopra la clavicola (malattia già estesa ai linfonodi), un sibilo fisso da bronco ristretto, la voce roca da interessamento del nervo ricorrente. La TC con contrasto definisce la massa e la sua estensione; la diagnosi però è istologica, e conviene prelevare dalla sede più facile, che dà anche lo stadio: qui il linfonodo. Stadio e caratteristiche molecolari (EGFR, ALK, PD-L1) decidono la cura. I marcatori nel sangue non servono per la diagnosi. Perdere due mesi con antibiotici e attese cambia la prognosi.",
  ctrl: {
    dopo: "tre settimane", espr: "ansia",
    dice: "Ho fatto tutto di corsa: la TAC, l'ago nel linfonodo, la PET. Lunedì ho la visita con l'oncologo. Mi può spiegare che cosa hanno trovato?",
    referti: [["TC del torace", "Massa di 4,5 cm del lobo superiore destro, che restringe il bronco; linfonodi ingranditi all'ilo, nel mediastino e sopra la clavicola a destra", "", "+"], ["Agobiopsia del linfonodo", "Adenocarcinoma di origine polmonare", "", "+"], ["PET", "Captano la massa e i linfonodi; nessuna sede a distanza", "", "+"], ["Risonanza dell'encefalo", "Nessuna metastasi", ""], ["Studio molecolare", "Nessuna mutazione di EGFR né di ALK; PD-L1 al 60%", "", "+"], ["Calcemia e sodio", "Nella norma", ""]],
    q1: ["Adenocarcinoma del polmone esteso ai linfonodi del mediastino e sopra la clavicola (stadio III), senza metastasi a distanza: non è operabile subito", "Tumore piccolo e localizzato, da operare e basta", "Tubercolosi dei linfonodi"],
    q2: ["Decisione nel gruppo multidisciplinare: chemioterapia e radioterapia insieme, seguite dall'immunoterapia; smettere di fumare migliora anche la risposta alle cure", "Solo cure palliative: non c'è più niente da fare", "Intervento chirurgico la settimana prossima, senza altre terapie"],
    why: "I linfonodi sopra la clavicola portano il tumore in uno stadio III non operabile, anche se non ci sono metastasi a distanza: qui l'obiettivo resta la guarigione, con chemioterapia e radioterapia insieme, seguite dall'immunoterapia, che ha migliorato molto la sopravvivenza. Lo studio molecolare serve a scegliere i farmaci: senza mutazioni bersaglio e con PD-L1 alto, l'immunoterapia ha più probabilità di funzionare."
  }
},
{
  id: "scabbia", c: "dermatologia", cap: "Scabbia",
  nome: "Lorenzo Fabbri", s: "m", eta: 22, espr: "neutro",
  motivo: "Da tre settimane ho un prurito che mi fa impazzire, soprattutto di notte, a letto. Ho dei puntini rossi fra le dita, sui polsi e sulla pancia. Anche il mio coinquilino ha cominciato a grattarsi.",
  sint: "Prurito intenso soprattutto notturno da 3 settimane, con lesioni a mani, polsi e addome; un convivente con gli stessi sintomi",
  anam: [
    ["P", "Di giorno si sopporta, la notte no. Il viso e la testa sono a posto. Ho provato una crema al cortisone: il prurito è calato due giorni e poi è tornato peggio.", "Prurito peggiore di notte; viso e cuoio capelluto risparmiati; cortisone in crema senza beneficio duraturo"],
    ["V", "Vivo in un appartamento con altri tre studenti. Un mese e mezzo fa ho dormito una settimana in un ostello, in viaggio. La mia ragazza ha il prurito da qualche giorno.", "Convivenza con 3 persone; soggiorno in ostello 6 settimane fa; partner con prurito"],
    ["R", "Mai avuto malattie della pelle né allergie.", "Anamnesi negativa"],
    ["D", "Nessun farmaco. Allergie nessuna.", "Nessuna terapia; nessuna allergia"],
    ["S", "Studio ingegneria. Non ho animali.", "Studente; nessun animale in casa"]
  ],
  pv: { pa: "118/72", fc: 68, fr: 14, sat: 99, t: 36.4, kg: 72, cm: 181 },
  gen: "In buone condizioni generali; si gratta durante la visita. Vigile e orientato.",
  eo: {
    "mani-isp": "*Negli spazi fra le dita e sulla faccia interna dei polsi, sottili linee grigiastre in rilievo, lunghe qualche millimetro, un po' tortuose, con un puntino a un'estremità: sono i cunicoli.",
    "cute-isp": "*Piccole papule rosse con segni di grattamento attorno all'ombelico, alle ascelle, alla cintura e sui glutei; viso, collo e schiena sono indenni.",
    genitali: "*Alcuni noduli rosso-bruni, molto pruriginosi, sullo scroto e sull'asta del pene.",
    dermatoscopia: "*Alla fine di un cunicolo si vede un piccolo triangolo scuro (la testa dell'acaro) seguito da una scia chiara: il segno del deltaplano.",
    "linfo-inguinali": "Nessuna linfoadenomegalia inguinale.",
    faringe: "Mucose indenni."
  },
  dx: ["Scabbia", "Dermatite atopica", "~Orticaria", "Dermatite da contatto", "Pediculosi del corpo"],
  es: ["+0Nessun esame: i cunicoli e il dermatoscopio bastano per la diagnosi", "Biopsia della cute", "Prove allergologiche (patch test)", "IgE totali", "Emocromo con eosinofili", "Esame delle feci per parassiti"],
  tx: ["Permetrina al 5% in crema su tutto il corpo dal collo in giù, lasciata 8-12 ore, da ripetere dopo 7-14 giorni; curare nello stesso momento conviventi e partner, anche senza sintomi; lavare a 60 gradi lenzuola, asciugamani e vestiti", "Cortisone in crema per un mese", "Antistaminico da solo", "~Permetrina solo a lui, una volta sola"],
  why: "Un prurito feroce che peggiora di notte, con lesioni fra le dita, ai polsi, all'ombelico e ai genitali, e più persone che si grattano nella stessa casa: è la scabbia. La femmina dell'acaro Sarcoptes scabiei scava un cunicolo nello strato più superficiale della pelle e vi depone le uova; il prurito nasce dalla reazione allergica all'acaro e compare 3-6 settimane dopo il primo contagio: l'ostello di sei settimane fa torna con i tempi. Si trasmette con il contatto prolungato pelle a pelle. Nell'adulto il viso è risparmiato. Il cunicolo e il segno del deltaplano al dermatoscopio fanno la diagnosi. La cura fallisce quasi sempre per due errori: non trattare insieme tutti i contatti stretti e non ripetere l'applicazione, che serve a uccidere gli acari nati dalle uova. Il prurito può durare 2-4 settimane anche dopo una cura riuscita.",
  ctrl: {
    dopo: "quattro settimane",
    dice: "Abbiamo fatto la crema tutti e cinque, due volte, e lavato tutto. Il prurito è calato molto, ma qualche sera c'è ancora. Vuol dire che non ha funzionato?",
    referti: [["Visita di oggi", "Nessun cunicolo nuovo; restano due noduli sullo scroto e qualche segno di grattamento", "", "+"], ["Dermatoscopia", "Nessun acaro visibile", ""], ["Conviventi e partner", "Tutti trattati negli stessi giorni, due applicazioni", ""], ["Biancheria", "Lavata a 60 gradi; il resto chiuso in sacchi per 4 giorni", ""]],
    q1: ["Scabbia guarita: nessuna lesione nuova; il prurito e i noduli che restano sono la coda della reazione allergica", "Cura fallita: bisogna ricominciare da capo", "Era una dermatite atopica"],
    q2: ["Rassicurarlo: creme idratanti e, per poco, un cortisone in crema sui noduli; tornare solo se compaiono lesioni nuove o cunicoli", "Altre quattro applicazioni di permetrina", "Ivermectina per bocca a tutti per un mese"],
    why: "Dopo una cura ben fatta il prurito può durare fino a quattro settimane e i noduli anche mesi: sono reazioni allergiche ai resti dell'acaro, non il segno che è ancora vivo. Si parla di fallimento solo se compaiono cunicoli o lesioni nuove; ripetere la permetrina senza motivo irrita la pelle e aumenta il prurito. Se la cura fallisce davvero si controlla che tutti i contatti l'abbiano fatta, e si può passare all'ivermectina per bocca."
  }
},
{
  id: "basalioma", c: "dermatologia", cap: "Cheratosi attinica e tumori epiteliali",
  nome: "Ettore Monti", s: "m", eta: 74, look: { capelli: "calvo", pelle: 0 }, espr: "neutro",
  motivo: "Ho questa crosticina sul naso da più di un anno. Ogni tanto sanguina, fa la crosta, sembra guarire e poi ricomincia. Non mi fa male, ma mia figlia insiste che la faccia vedere.",
  sint: "Lesione del naso da oltre un anno, che sanguina, fa la crosta e non guarisce; nessun dolore",
  anam: [
    ["P", "È cresciuta piano piano: all'inizio era un puntino lucido. Non prude e non fa male.", "Crescita lenta in più di un anno; non fa male e non prude"],
    ["L", "Ho fatto il contadino tutta la vita, sempre all'aperto, e la crema solare non l'ho mai messa.", "Agricoltore: decenni di sole senza protezione"],
    ["R", "Da giovane mi scottavo sempre. Cinque anni fa mi hanno bruciato con l'azoto delle macchie ruvide sulla testa.", "Pelle chiara che si scotta; cheratosi attiniche trattate con l'azoto liquido 5 anni fa"],
    ["D", "Una pastiglia per la pressione e la cardioaspirina. Allergie nessuna.", "Antipertensivo, aspirina a basse dosi; nessuna allergia"],
    ["F", "Niente tumori della pelle in famiglia, che io sappia.", "Familiarità negativa"]
  ],
  pv: { pa: "140/82", fc: 70, fr: 14, sat: 98, t: 36.4, kg: 78, cm: 170 },
  gen: "In buone condizioni generali; pelle chiara, segnata dal sole. Vigile e orientato.",
  eo: {
    viso: "*Sull'ala destra del naso un nodulo di 8 mm, liscio, color perla, traslucido, con piccoli vasi visibili in superficie e, al centro, una piccola ulcera coperta da una crosta.",
    dermatoscopia: "*Vasi sottili che si ramificano come un albero su un fondo rosato, aree lucide bianco-rosate e una piccola ulcerazione; nessun reticolo di pigmento.",
    "cute-isp": "+Cute del viso e del dorso delle mani sottile, con macchie brune e rughe profonde; sul cuoio capelluto alcune chiazze ruvide al tatto, come carta vetrata (cheratosi attiniche).",
    "linfo-collo": "Nessuna linfoadenomegalia.",
    "mani-isp": "Nessuna lesione sospetta sul dorso delle mani.",
    faringe: "Labbro inferiore e mucose indenni."
  },
  dx: ["Carcinoma basocellulare (basalioma) nodulare", "~Carcinoma squamocellulare", "Cheratosi attinica", "Melanoma senza pigmento", "Cheratosi seborroica"],
  es: ["+Biopsia o asportazione con esame istologico", "TC di tutto il corpo", "PET", "Marcatori tumorali", "Ecografia dei linfonodi del collo come primo esame", "Esame micologico"],
  tx: ["Asportazione chirurgica con controllo dei margini (sul naso, meglio con la tecnica di Mohs); protezione dal sole, cura delle cheratosi attiniche e controllo di tutta la pelle una volta l'anno", "Cortisone in crema", "Aspettare e rivederlo fra un anno", "~Crioterapia con azoto liquido, senza esame istologico"],
  why: "Una lesione che sanguina, fa la crosta e non guarisce mai, su una zona esposta al sole di una persona anziana con la pelle chiara: è un tumore della pelle finché l'istologia non dice altro. Il nodulo color perla, traslucido, con i piccoli vasi in superficie e l'ulcera al centro è l'aspetto tipico del carcinoma basocellulare, il tumore maligno più frequente in assoluto; al dermatoscopio i vasi ramificati ad albero lo confermano. Cresce lentamente e non dà quasi mai metastasi, per cui TC e PET non servono; ma distrugge i tessuti vicini, e sul naso può arrivare alla cartilagine. La cura è toglierlo tutto, verificando i margini: sul viso la chirurgia di Mohs risparmia tessuto sano. La crioterapia non dà un esame istologico e non va bene per le forme nodulari in sedi a rischio. Chi ha avuto un basalioma ne avrà spesso altri.",
  ctrl: {
    dopo: "un mese",
    dice: "Mi hanno tolto la crosticina in anestesia locale e messo quattro punti. Ecco il foglio dell'esame. È finita qui?",
    referti: [["Esame istologico", "Carcinoma basocellulare nodulare, spessore 2 mm", "", "+"], ["Margini di asportazione", "Liberi, ai lati e in profondità", ""], ["Invasione dei nervi", "Assente", ""], ["Visita della cicatrice", "Guarita, senza segni di recidiva", ""], ["Controllo di tutta la pelle", "Sei cheratosi attiniche sul cuoio capelluto", "", "+"]],
    q1: ["Basalioma nodulare tolto del tutto, con i margini liberi: guarito; restano le cheratosi attiniche, lesioni precancerose", "Tumore tolto in modo incompleto: serve la radioterapia", "Tumore con metastasi probabili"],
    q2: ["Curare le cheratosi attiniche (crema o terapia fotodinamica), protezione dal sole tutti i giorni e visita di tutta la pelle una o due volte l'anno", "TC di controllo ogni sei mesi", "Nessun controllo: il basalioma non torna"],
    why: "Con i margini liberi il basalioma è guarito e non servono esami di immagine. Però la pelle danneggiata dal sole resta a rischio: circa quattro persone su dieci sviluppano un altro tumore della pelle entro cinque anni. Le cheratosi attiniche possono trasformarsi in carcinoma squamocellulare, che a differenza del basalioma può dare metastasi: quando sono molte si cura tutta la zona, non la singola lesione."
  }
},
{
  id: "pemfigoide", c: "dermatologia", cap: "Malattie bollose autoimmuni",
  nome: "Ada Silvestri", s: "f", eta: 81, look: { capelli: "corti", occhiali: true }, espr: "ansia",
  motivo: "Da un mese ho un prurito terribile, giorno e notte. Prima mi sono venute delle chiazze rosse, come un'orticaria; da una settimana delle bolle grosse, piene d'acqua, sulle cosce e sulle braccia.",
  sint: "Prurito intenso da un mese; da una settimana grosse bolle a cosce e braccia",
  anam: [
    ["P", "Le bolle sono dure, non si rompono subito; quando si rompono resta una piaga che poi fa la crosta. In bocca non ho niente e mangio bene. Febbre no.", "Bolle tese che lasciano erosioni e croste; bocca indenne; nessuna febbre"],
    ["D", "Due mesi fa il diabetologo mi ha aggiunto una pastiglia nuova, il linagliptin. Poi prendo metformina, un diuretico e la pastiglia per la pressione. Allergie nessuna.", "Linagliptin iniziato 2 mesi fa; metformina, furosemide, antipertensivo; nessuna allergia"],
    ["R", "Diabete, pressione alta e un piccolo ictus tre anni fa, da cui mi sono ripresa bene.", "Diabete di tipo 2, ipertensione, pregresso ictus minore"],
    ["Ha cambiato saponi, creme o detersivi? Ha avuto punture di insetti?", "No, niente di nuovo.", "Nessun nuovo contatto; nessuna puntura"],
    ["S", "Vivo con mia figlia. Non fumo.", "Vive con la figlia; non fumatrice"]
  ],
  pv: { pa: "136/78", fc: 76, fr: 14, sat: 97, t: 36.6, kg: 64, cm: 156 },
  gen: "Sofferente per il prurito, si gratta di continuo; vigile e orientata.",
  eo: {
    "cute-isp": "*Bolle tese, grandi da uno a quattro centimetri, a contenuto limpido o un po' rosato, su chiazze rosse e rilevate, sull'addome e nella piega degli avambracci; erosioni e croste dove si sono rotte. Strofinando la pelle sana vicino a una bolla, lo strato superficiale non si stacca (segno di Nikolsky negativo).",
    "gambe-isp": "*Sulla faccia interna delle cosce bolle e placche rosse, simmetriche; alcune erosioni pulite, senza pus.",
    faringe: "Mucosa della bocca indenne: nessuna erosione né bolla.",
    occhi: "Congiuntive indenni.",
    "linfo-inguinali": "Nessuna linfoadenomegalia.",
    "mani-isp": "Nessun cunicolo fra le dita."
  },
  dx: ["Pemfigoide bolloso", "~Pemfigo volgare", "Impetigine bollosa", "Herpes zoster", "Scabbia"],
  es: ["+Biopsia di una bolla per l'esame istologico", "+Immunofluorescenza diretta sulla cute vicino alla bolla", "+Anticorpi anti-BP180 e anti-BP230 nel sangue", "+Emocromo e glicemia", "Tampone delle bolle per batteri come unico esame", "Prove allergologiche (patch test)", "Anticorpi antinucleo", "Sierologia per l'herpes"],
  tx: ["Cortisone molto potente in crema (clobetasolo) su tutto il corpo come prima cura; chiedere al diabetologo di sostituire il linagliptin; medicare le erosioni e controllare la glicemia", "Antibiotico per bocca", "Antivirale (aciclovir)", "~Cortisone per bocca ad alte dosi per mesi"],
  why: "In una persona di più di settant'anni un prurito ostinato, seguito da chiazze simili all'orticaria e poi da bolle grandi e tese sulle superfici flessorie, con la bocca indenne, è il pemfigoide bolloso: autoanticorpi contro le proteine BP180 e BP230, che ancorano l'epidermide al derma, la staccano tutta intera. Il tetto della bolla è spesso e resiste: per questo è tesa e il segno di Nikolsky è negativo. Nel pemfigo, invece, il distacco è dentro l'epidermide: bolle flaccide che si rompono subito, erosioni dolorose in bocca, Nikolsky positivo. La diagnosi si conferma con l'istologia (bolla sotto l'epidermide, ricca di eosinofili) e con l'immunofluorescenza diretta (IgG e C3 in linea lungo la membrana basale). Le gliptine sono fra i farmaci che possono scatenarlo. Nell'anziano il cortisone potente sulla pelle funziona quanto quello per bocca, con meno effetti gravi.",
  ctrl: {
    dopo: "tre settimane",
    dice: "Mia figlia mi mette la crema tutti i giorni: non mi sono più venute bolle nuove e il prurito è quasi passato. La pastiglia del diabete me l'hanno cambiata.",
    referti: [["Esame istologico", "Bolla sotto l'epidermide, con molti eosinofili", "", "+"], ["Immunofluorescenza diretta", "Depositi in linea di IgG e C3 lungo la membrana basale", "negativa", "+"], ["Anticorpi anti-BP180", "118 U/ml", "sotto 20", "+"], ["Eosinofili nel sangue", "1.300/µl", "sotto 500", "+"], ["Glicemia a digiuno durante la cura", "142 mg/dl", "70-99", "+"], ["Visita di oggi", "Nessuna bolla nuova da 10 giorni; erosioni in via di guarigione", ""]],
    q1: ["Pemfigoide bolloso confermato da istologia e immunofluorescenza, sotto controllo con la cura", "Pemfigo volgare: il distacco è dentro l'epidermide", "Reazione allergica a un detersivo"],
    q2: ["Ridurre il cortisone in crema poco alla volta, in alcuni mesi, tenendo d'occhio glicemia e pelle; mai più gliptine; se torna, valutare doxiciclina o altri farmaci con il dermatologo", "Sospendere subito la crema: è guarita", "Passare al cortisone per bocca ad alte dosi"],
    why: "La bolla sotto l'epidermide con eosinofili e i depositi in linea di IgG e C3 lungo la membrana basale sono la firma del pemfigoide. La malattia è cronica e torna se la cura si sospende di colpo: il cortisone si scala in mesi. Anche quello in crema, usato su tutto il corpo, viene assorbito: glicemia e pressione vanno controllate. Tolto il farmaco che l'ha scatenata, la forma legata alle gliptine spesso si spegne."
  }
},
{
  id: "celiachia", c: "gastroenterologia", cap: "Malattia celiaca",
  nome: "Elena Popescu", s: "f", eta: 26, segni: ["magro", "pallore"], espr: "neutro",
  motivo: "Da un anno ho sempre la pancia gonfia e vado in bagno tre o quattro volte al giorno, con feci molli. Sono stanca, e l'emoglobina è bassa anche se prendo il ferro da mesi.",
  sint: "Gonfiore addominale e diarrea da un anno; stanchezza e anemia che non risponde al ferro per bocca",
  anam: [
    ["P", "Le feci sono chiare, abbondanti, galleggiano. Ho perso quattro chili. Mi vengono spesso le afte in bocca. Sangue nelle feci mai.", "Feci chiare, abbondanti e untuose; calo di 4 kg; afte ricorrenti; nessun sangue"],
    ["R", "Ho la tiroidite di Hashimoto. Da un po' ho anche delle bollicine che prudono tantissimo sui gomiti e sulle ginocchia.", "Tiroidite autoimmune; eruzione molto pruriginosa a gomiti e ginocchia"],
    ["F", "Mia sorella ha il diabete da quando aveva dieci anni.", "Sorella con diabete di tipo 1"],
    ["Sta seguendo qualche dieta? Ha tolto il pane o la pasta?", "No, mangio di tutto: pane e pasta tutti i giorni.", "Dieta libera, con glutine"],
    ["D", "Ferro in compresse e levotiroxina. Allergie nessuna.", "Ferro per bocca, levotiroxina; nessuna allergia"],
    ["G", "Il ciclo è regolare e non abbondante.", "Cicli regolari, non abbondanti"]
  ],
  pv: { pa: "108/66", fc: 84, fr: 14, sat: 99, t: 36.5, kg: 50, cm: 166 },
  gen: "+Magra e pallida; vigile e orientata.",
  eo: {
    "cute-isp": "*Sui gomiti, sulle ginocchia e sui glutei, da entrambi i lati, gruppi di piccole vescicole e croste da grattamento su pelle arrossata: dermatite erpetiforme.",
    "addome-isp": "*Addome disteso, gonfio d'aria.",
    "addome-perc": "+Timpanismo molto accentuato su tutto l'addome.",
    faringe: "+Due afte sulla mucosa delle guance; lingua liscia e arrossata.",
    occhi: "+Congiuntive pallide.",
    "mani-isp": "+Unghie fragili e un po' concave.",
    "addome-palp": "Addome trattabile, non dolente; nessuna massa.",
    edemi: "Nessun edema."
  },
  dx: ["Malattia celiaca", "Sindrome dell'intestino irritabile", "~Malattia di Crohn", "Intolleranza al lattosio", "Giardiasi"],
  es: ["+Anticorpi anti-transglutaminasi IgA con dosaggio delle IgA totali, a dieta libera", "+Gastroscopia con biopsie del duodeno", "+Emocromo, ferritina, folati, vitamina B12 e vitamina D", "Tipizzazione HLA DQ2/DQ8 per confermare la diagnosi", "Anticorpi anti-gliadina di vecchio tipo", "Colonscopia come primo esame", "Breath test al lattosio come unico esame"],
  tx: ["Completare gli esami continuando a mangiare glutine; poi dieta senza glutine rigorosa e per tutta la vita, con l'aiuto di un dietista; correggere ferro e vitamine, densitometria ossea, controllo dei familiari di primo grado", "~Togliere il glutine da subito, prima degli esami", "Fermenti lattici e dieta senza lattosio", "Cortisone per bocca"],
  why: "Diarrea cronica con feci grasse, gonfiore, calo di peso e un'anemia da carenza di ferro che non risponde al ferro per bocca (il ferro si assorbe nel duodeno, la sede più colpita) indicano un malassorbimento. Altre malattie autoimmuni in lei e in famiglia e la dermatite erpetiforme, che è la celiachia della pelle, portano alla diagnosi: nelle persone con HLA DQ2 o DQ8 il glutine scatena una risposta immunitaria che appiattisce i villi dell'intestino. Il primo esame sono gli anticorpi anti-transglutaminasi IgA, con le IgA totali, perché chi ha un deficit di IgA risulta falsamente negativo; nell'adulto la conferma è la biopsia del duodeno. L'errore classico è togliere il glutine prima degli esami: anticorpi e biopsia tornano normali e la diagnosi non si può più fare. L'HLA serve solo a escludere la malattia, quando è negativo.",
  ctrl: {
    dopo: "tre mesi",
    dice: "Sono a dieta senza glutine da due mesi e mezzo. La pancia non è più gonfia e ho ripreso due chili. Però è difficile: a mensa e al ristorante non so mai che cosa posso mangiare.",
    referti: [["Anti-transglutaminasi IgA alla diagnosi", "186 U/ml", "sotto 10", "+"], ["IgA totali", "Nella norma", ""], ["Biopsie del duodeno", "Villi appiattiti, cripte allungate, molti linfociti nell'epitelio (Marsh 3b)", "", "+"], ["Ferritina alla diagnosi", "4 ng/ml", "15-150", "+"], ["Vitamina D", "14 ng/ml", "oltre 30", "+"], ["Anti-transglutaminasi dopo la dieta", "48 U/ml", "sotto 10", "+"]],
    q1: ["Celiachia confermata da anticorpi e biopsia; gli anticorpi stanno scendendo, come ci si aspetta con una dieta ben fatta", "Dieta inefficace: gli anticorpi sono ancora positivi", "Diagnosi sbagliata: è un intestino irritabile"],
    q2: ["Continuare la dieta con il dietista (attenzione alle contaminazioni e al glutine nascosto), ferro e vitamina D, anticorpi di controllo fra 6-12 mesi, esenzione e controllo dei familiari", "Reintrodurre il glutine ogni tanto, per non perdere la tolleranza", "Ripetere la gastroscopia ogni tre mesi"],
    why: "Gli anticorpi scendono in modo graduale e possono impiegare 12-24 mesi a diventare negativi: dopo pochi mesi un calo netto è la risposta attesa. La dieta deve essere rigorosa e per sempre: anche piccole quantità di glutine riaccendono il danno, senza dare per forza sintomi. I familiari di primo grado hanno un rischio di circa il 10% e vanno controllati. Ferro, vitamina D e osso vanno seguiti finché l'intestino non ha ripreso ad assorbire."
  }
},
{
  id: "pancreatite", c: "gastroenterologia", cap: "Pancreatite acuta",
  nome: "Fabio D'Angelo", s: "m", eta: 49, segni: ["sudore"], espr: "dolore",
  motivo: "Ieri sera dopo cena mi è venuto un dolore fortissimo qui, alla bocca dello stomaco, che passa dietro, nella schiena, come una sbarra. Ho vomitato quattro volte e non mi dà tregua. Sto un po' meglio solo seduto, piegato in avanti.",
  sint: "Dolore epigastrico violento irradiato a sbarra alla schiena da ieri sera, con vomito ripetuto",
  anam: [
    ["P", "È cominciato un'ora dopo una cena abbondante, con parecchio vino e qualche amaro. Vomitare non mi dà sollievo. Non ho la diarrea.", "Esordio dopo un pasto abbondante con alcol; vomito che non dà sollievo; intestino fermo da ieri"],
    ["S", "Bevo mezzo litro di vino al giorno, di più nel fine settimana. Fumo un pacchetto.", "Circa 4 bicchieri di vino al giorno, di più nel fine settimana; fumatore"],
    ["R", "Mi hanno detto che ho i trigliceridi alti. Calcoli alla colecisti non me ne hanno mai trovati, ma l'ecografia non l'ho mai fatta.", "Trigliceridi alti; colecisti mai studiata"],
    ["D", "Nessun farmaco. Allergie nessuna.", "Nessuna terapia; nessuna allergia"],
    ["F", "Niente di particolare.", "Familiarità negativa"]
  ],
  pv: { pa: "104/66", fc: 114, fr: 22, sat: 95, t: 37.9, kg: 88, cm: 176 },
  gen: "+Sofferente, sudato, seduto piegato in avanti con le braccia strette sulla pancia.",
  eo: {
    "addome-palp": "*Dolore intenso alla pressione in epigastrio e nella parte alta dell'addome, con una lieve difesa; il resto è trattabile.",
    peristalsi: "*Peristalsi quasi assente.",
    "addome-isp": "+Addome disteso nella metà superiore; nessuna macchia bluastra attorno all'ombelico né sui fianchi.",
    polmoni: "+Murmure ridotto alla base sinistra.",
    murphy: "Segno di Murphy negativo.",
    occhi: "Sclere bianche, nessun ittero.",
    mcburney: "Blumberg negativo nei quadranti inferiori.",
    cuore: "Toni frequenti e ritmici, nessun soffio."
  },
  dx: ["Pancreatite acuta", "Ulcera peptica perforata", "~Colica biliare", "Infarto del miocardio inferiore", "Occlusione intestinale"],
  es: ["+Lipasi nel sangue", "+Emocromo, PCR, creatinina e azotemia, calcio, trigliceridi, glicemia, transaminasi e bilirubina", "+Ecografia dell'addome", "+ECG", "TC dell'addome subito, in tutti", "Gastroscopia", "CA 19-9", "Colonscopia"],
  tx: ["Invio in pronto soccorso per il ricovero: liquidi per vena dosati sulla risposta (Ringer lattato), antidolorifici efficaci, anche oppioidi, e ripresa dell'alimentazione per bocca appena la tollera; nessun antibiotico di prevenzione; cercare e togliere la causa", "Antispastico e dieta leggera a casa", "Antibiotico a largo spettro per prevenire le infezioni", "~Digiuno assoluto per una settimana, con il sondino nello stomaco"],
  why: "Un dolore epigastrico violento che attraversa l'addome fino alla schiena, con vomito che non dà sollievo, migliorato dal piegarsi in avanti, dopo un pasto abbondante con alcol: è la pancreatite acuta, in cui gli enzimi del pancreas si attivano dentro la ghiandola e la digeriscono. Per la diagnosi bastano due criteri su tre: il dolore tipico, la lipasi oltre tre volte la norma, le immagini. La TC nelle prime ore non serve se la diagnosi è chiara: si fa dopo 72 ore, o prima se c'è un dubbio. L'ecografia cerca i calcoli, che con l'alcol sono la causa più frequente; i trigliceridi molto alti sono la terza. Polso frequente, pressione bassa e respiro veloce dicono che molto liquido è uscito dai vasi: la cura che conta nelle prime ore sono i liquidi per vena, ben dosati. Gli antibiotici si danno solo se la necrosi si infetta; nutrirsi presto per bocca protegge l'intestino.",
  ctrl: {
    dopo: "tre settimane", espr: "neutro",
    dice: "Sono stato ricoverato otto giorni. Adesso mangio e non ho più dolore. Mi hanno detto che è stato l'alcol, insieme ai trigliceridi. Un bicchiere ogni tanto lo posso bere?",
    referti: [["Lipasi all'arrivo", "2.840 U/l", "sotto 60", "+"], ["Trigliceridi", "1.180 mg/dl", "sotto 150", "+"], ["Ecografia dell'addome", "Colecisti senza calcoli; vie biliari non dilatate; fegato grasso", "", "+"], ["TC dell'addome al quarto giorno", "Pancreas gonfio, con liquido attorno; nessuna necrosi", "", "+"], ["PCR a 48 ore", "9 mg/dl", "sotto 0,5", "+"], ["Calcio", "8,9 mg/dl", "8,5-10,2"]],
    q1: ["Pancreatite acuta edematosa, senza necrosi, da alcol e trigliceridi molto alti; i calcoli sono esclusi", "Pancreatite da calcoli: va tolta la colecisti", "Tumore del pancreas"],
    q2: ["Niente alcol, per sempre; smettere di fumare; dieta e un fibrato per i trigliceridi; controllo della glicemia e invio al servizio per l'alcol", "Un bicchiere di vino ai pasti si può", "Enzimi pancreatici a vita e nient'altro"],
    why: "Senza calcoli e con trigliceridi sopra 1.000 mg/dl, in un forte bevitore, le cause sono due e si sommano: l'alcol alza anche i trigliceridi. Chi continua a bere va incontro a nuovi episodi e alla pancreatite cronica, con dolore, diabete e malassorbimento; anche il fumo accelera il danno. I trigliceridi vanno tenuti ben sotto 500. Dopo una pancreatite la glicemia va controllata nel tempo."
  }
},
{
  id: "diverticolite", c: "gastroenterologia", cap: "Diverticolite",
  nome: "Loredana Mele", s: "f", eta: 63, espr: "dolore",
  motivo: "Da tre giorni ho un dolore fisso in basso a sinistra nella pancia, che peggiora quando mi muovo. Ho la febbre a 38 e sono più stitica del solito.",
  sint: "Dolore continuo in fossa iliaca sinistra da 3 giorni, febbre a 38 °C, stipsi",
  anam: [
    ["P", "Il dolore è aumentato piano piano. Ho un po' di nausea, ma non ho vomitato. Sangue nelle feci no. Quando urino brucia un pochino.", "Dolore in aumento graduale; nausea senza vomito; nessun sangue nelle feci; lieve bruciore urinario"],
    ["R", "Cinque anni fa, nella colonscopia di screening, mi avevano trovato dei diverticoli. Ho il colesterolo alto. Sono in menopausa da dieci anni.", "Diverticoli del sigma noti da 5 anni; colonscopia per il resto normale; menopausa"],
    ["S", "Mangio poca frutta e verdura. Sono sovrappeso e cammino poco. Non fumo.", "Dieta povera di fibre, sovrappeso, vita sedentaria; non fumatrice"],
    ["D", "Una statina. Per il dolore ho preso l'ibuprofene ieri e oggi. Allergie nessuna.", "Statina; ibuprofene da 2 giorni; nessuna allergia"],
    ["F", "Mio padre ha avuto un tumore all'intestino a settantacinque anni.", "Padre con tumore del colon a 75 anni"]
  ],
  pv: { pa: "132/80", fc: 96, fr: 16, sat: 98, t: 38.2, kg: 76, cm: 160 },
  gen: "+Sofferente, cammina piano tenendosi il fianco sinistro; vigile e orientata.",
  eo: {
    "addome-palp": "*Dolore vivo e difesa localizzata in fossa iliaca sinistra, dove si sente una massa allungata e dolente; il dolore aumenta lasciando di colpo la pressione in quel punto. Il resto dell'addome è trattabile.",
    peristalsi: "+Peristalsi ridotta.",
    mcburney: "Punto di McBurney non dolente; Rovsing e psoas negativi.",
    giordano: "Manovra di Giordano negativa da entrambi i lati.",
    rettale: "Ampolla con feci normali, senza sangue; nessuna massa.",
    ginecologica: "Utero piccolo, mobile e non dolente; annessi non palpabili; nessuna perdita.",
    vescica: "Regione sopra il pube non dolente."
  },
  dx: ["Diverticolite acuta del sigma", "Tumore del colon sinistro", "~Colite ischemica", "Infezione delle vie urinarie", "Malattia infiammatoria pelvica"],
  es: ["+Emocromo, PCR e creatinina", "+TC dell'addome con mezzo di contrasto", "+Esame delle urine", "Colonscopia nei giorni della fase acuta", "Clisma con bario", "Radiografia dell'addome come unico esame"],
  tx: ["Dopo la TC, se non è complicata: cura a casa con dieta leggera, liquidi, paracetamolo al posto dell'ibuprofene e, visti la febbre e gli indici alti, amoxicillina-clavulanato; rivederla entro 48-72 ore; colonscopia dopo 6-8 settimane", "Colonscopia urgente oggi", "Lassativi e un clistere", "~Antinfiammatori e riposo, senza esami"],
  why: "Dolore fisso in fossa iliaca sinistra con febbre e una massa dolente, in una donna con diverticoli noti: è la diverticolite, l'infiammazione di un diverticolo del sigma che si è chiuso e ha ceduto in un punto; la chiamano «appendicite di sinistra». Il bruciore urinario viene dalla vicinanza della vescica. La TC con contrasto è l'esame di riferimento: conferma la diagnosi e distingue la forma non complicata da quella con ascesso o perforazione (classificazione di Hinchey), che cambia la cura. La colonscopia in fase acuta è controindicata, perché l'aria insufflata può perforare; si fa dopo 6-8 settimane per escludere un tumore, tanto più con un padre malato. Nelle forme non complicate di chi sta bene l'antibiotico non è sempre necessario; qui febbre e infiammazione lo giustificano. I FANS aumentano il rischio di perforazione: meglio il paracetamolo.",
  ctrl: {
    dopo: "sei settimane",
    dice: "Con l'antibiotico in tre giorni la febbre è passata. Adesso sto bene. La colonscopia la devo proprio fare? Ho paura che mi torni il dolore.",
    referti: [["Globuli bianchi alla prima visita", "14.200/µl", "4.000-10.000", "+"], ["PCR", "11 mg/dl", "sotto 0,5", "+"], ["TC dell'addome", "Parete del sigma ispessita, con il grasso attorno infiammato e molti diverticoli; nessun ascesso, nessuna aria libera", "", "+"], ["Esame delle urine", "Nella norma", ""], ["PCR dopo 10 giorni", "0,4 mg/dl", "sotto 0,5"]],
    q1: ["Diverticolite acuta non complicata (senza ascesso né perforazione), guarita con la cura a casa", "Diverticolite con perforazione libera", "Tumore del colon certo"],
    q2: ["Colonscopia adesso, a 6-8 settimane, perché la TC non distingue sempre un tumore; poi più fibre, movimento, calo di peso e niente FANS; nessun antibiotico di prevenzione", "Nessuna colonscopia: la TC basta", "Intervento per togliere il sigma dopo il primo episodio"],
    why: "Senza ascesso né aria libera la diverticolite è non complicata e guarisce quasi sempre senza chirurgia. Dopo il primo episodio la colonscopia serve a escludere un tumore, che alla TC può somigliare alla diverticolite; si aspetta che l'infiammazione sia spenta. Le recidive si riducono con fibre, attività fisica e calo di peso; gli antibiotici a cicli non le prevengono. La chirurgia si riserva alle forme complicate o alle recidive che pesano sulla vita."
  }
},
{
  id: "les", c: "reumatologia", cap: "Lupus eritematoso sistemico: clinica",
  nome: "Noemi Rizzo", s: "f", eta: 27, segni: ["eritema-malare", "mani"], espr: "neutro",
  motivo: "Da due mesi sono stanchissima e mi fanno male le dita delle mani, soprattutto al mattino. Dopo una giornata al mare mi è venuto un rossore sulle guance e sul naso che non va più via. E ogni tanto ho qualche linea di febbre.",
  sint: "Stanchezza, dolori alle mani con rigidità al mattino, rossore del volto dopo il sole e febbricola da 2 mesi",
  anam: [
    ["P", "Le mani sono rigide per un'ora, la mattina. Perdo molti capelli. Ho delle piaghette in bocca che non fanno male. Quando respiro a fondo sento una fitta al fianco sinistro.", "Rigidità al mattino di un'ora; caduta dei capelli; ulcere in bocca indolori; dolore al torace con il respiro"],
    ["Ha notato le urine più scure o schiumose, o le caviglie gonfie?", "Le urine fanno un po' di schiuma, da qualche settimana. La sera ho le caviglie un po' gonfie.", "Urine schiumose e lievi edemi serali"],
    ["G", "Il ciclo è regolare. Un anno fa ho avuto un aborto spontaneo al terzo mese.", "Cicli regolari; un aborto spontaneo a 12 settimane"],
    ["F", "Mia zia ha il lupus.", "Zia con lupus"],
    ["D", "Prendo la pillola anticoncezionale. Nessun altro farmaco. Allergie nessuna.", "Pillola con estrogeni; nessuna allergia"]
  ],
  pv: { pa: "142/90", fc: 88, fr: 16, sat: 98, t: 37.6, kg: 56, cm: 165 },
  gen: "+Stanca, con un rossore sulle guance; vigile e orientata.",
  eo: {
    viso: "*Rossore un po' rilevato sulle guance e sul dorso del naso, a forma di farfalla, che risparmia le pieghe fra naso e labbra.",
    faringe: "*Due ulcere poco profonde sul palato duro, che non fanno male.",
    "mani-palp": "*Articolazioni alla base e a metà delle dita gonfie e dolenti alla pressione, da entrambi i lati; nessuna deformità.",
    edemi: "+Lieve edema con la fossetta alle caviglie.",
    "cute-isp": "+Capelli radi e fragili sulla fronte; chiazze rosse sulla scollatura, nelle zone esposte al sole.",
    polmoni: "+Alla base sinistra un rumore di sfregamento che segue il respiro; murmure conservato.",
    "linfo-collo": "+Piccoli linfonodi mobili ai lati del collo.",
    cuore: "Toni validi e ritmici, nessun soffio."
  },
  dx: ["Lupus eritematoso sistemico", "Artrite reumatoide", "~Rosacea con dolori articolari", "Dermatomiosite", "Infezione da parvovirus B19"],
  es: ["+Anticorpi antinucleo (ANA), poi anti-DNA a doppia elica e anti-ENA", "+Emocromo, VES, PCR, C3 e C4", "+Esame delle urine con sedimento, proteinuria e creatinina", "+Anticorpi antifosfolipidi", "Fattore reumatoide e anti-CCP come unici esami", "Uricemia", "HLA-B27", "Radiografia delle mani come unico esame"],
  tx: ["Invio rapido al reumatologo: idrossiclorochina per tutti, protezione dal sole, cortisone a basse dosi per poco; con i segni di interessamento del rene servirà la biopsia renale; rivedere la pillola con estrogeni", "Cortisone in crema sul viso e basta", "Antinfiammatori a lungo e crema solare", "~Cortisone ad alte dosi per bocca per mesi, senza altri farmaci"],
  why: "In una giovane donna stanchezza, febbricola, dolori e gonfiore delle piccole articolazioni senza deformità, un rossore a farfalla comparso dopo il sole che risparmia le pieghe fra naso e labbra, ulcere indolori in bocca, caduta dei capelli e un dolore pleurico compongono il quadro del lupus: una malattia autoimmune che colpisce più organi con autoanticorpi e immunocomplessi. Pressione alta, urine schiumose ed edemi fanno temere la nefrite, la complicanza che più pesa sulla prognosi: per questo le urine vanno sempre guardate. Gli ANA sono il test d'ingresso (se sono negativi il lupus è molto improbabile); anti-DNA e anti-Sm sono specifici; il complemento basso indica una malattia attiva. L'aborto fa cercare gli anticorpi antifosfolipidi, che aumentano il rischio di trombosi e sconsigliano gli estrogeni. L'idrossiclorochina riduce le riacutizzazioni e va data a tutti.",
  ctrl: {
    dopo: "tre settimane", espr: "neutro",
    dice: "Prendo l'idrossiclorochina e un po' di cortisone: le mani vanno meglio. Il reumatologo però mi vuole far fare una biopsia al rene. È davvero necessaria?",
    referti: [["ANA", "Positivi 1:640, aspetto omogeneo", "negativi", "+"], ["Anti-DNA a doppia elica", "Positivi ad alto titolo", "negativi", "+"], ["C3 e C4", "Bassi", "", "+"], ["Emocromo", "Globuli bianchi 3.100/µl, linfociti 700/µl; piastrine 128.000/µl", "", "+"], ["Proteinuria", "1,8 g/24 h", "sotto 0,15", "+"], ["Sedimento urinario", "Globuli rossi deformati e cilindri di globuli rossi", "", "+"], ["Creatinina", "0,9 mg/dl", "0,5-1,1"], ["Anticorpi antifosfolipidi", "Lupus anticoagulante positivo", "negativo", "+"]],
    q1: ["Lupus attivo (anti-DNA alti, complemento basso, globuli bianchi e piastrine bassi) con segni di nefrite e anticorpi antifosfolipidi", "Artrite reumatoide, con gli esami del rene normali", "Infezione delle vie urinarie"],
    q2: ["Sì: la biopsia dice di che tipo è la nefrite e guida la cura con immunosoppressori; intanto idrossiclorochina, controllo della pressione, contraccezione senza estrogeni e antifosfolipidi da ripetere dopo 12 settimane", "No: basta aumentare il cortisone e vedere come va", "No: si aspetta che la creatinina salga"],
    why: "Proteinuria oltre mezzo grammo con globuli rossi deformati e cilindri è una glomerulonefrite, anche se la creatinina è ancora normale: aspettare vuol dire perdere nefroni. La biopsia distingue le forme che chiedono immunosoppressori (micofenolato o ciclofosfamide, con cortisone) da quelle più lievi. Gli antifosfolipidi vanno confermati a 12 settimane; nel frattempo gli estrogeni, che aumentano il rischio di trombosi, vanno evitati."
  }
},
{
  id: "arterite", c: "reumatologia", cap: "Vasculiti: classificazione, grandi e medi vasi",
  nome: "Bianca Parisi", s: "f", eta: 74, look: { capelli: "raccolti", occhiali: true }, espr: "dolore",
  motivo: "Da tre settimane ho un mal di testa nuovo, qui sulla tempia destra, che non avevo mai avuto. Mi fa male anche pettinarmi. E quando mastico la carne, dopo un po' mi si stanca la mandibola e devo fermarmi.",
  sint: "Mal di testa nuovo alla tempia destra da 3 settimane, dolore al cuoio capelluto, mandibola che si stanca masticando",
  anam: [
    ["P", "Da un mese ho anche le spalle e le anche rigide e doloranti, la mattina: non riesco ad alzare le braccia per vestirmi. Ho qualche linea di febbre e ho perso tre chili.", "Dolore e rigidità al mattino di spalle e anche da un mese; febbricola; calo di 3 kg"],
    ["Ha avuto disturbi della vista?", "Ieri sera, per qualche minuto, ho visto come una tenda scura scendere sull'occhio destro. Poi è passato.", "Un episodio di perdita transitoria della vista all'occhio destro"],
    ["R", "Pressione alta e osteoporosi. Mai sofferto di mal di testa.", "Ipertensione, osteoporosi; nessuna cefalea in passato"],
    ["D", "Una pastiglia per la pressione, calcio e vitamina D. Allergie nessuna.", "Antipertensivo, calcio e vitamina D; nessuna allergia"],
    ["S", "Vivo sola e faccio tutto da me. Non fumo.", "Autonoma; non fumatrice"]
  ],
  pv: { pa: "138/80", fc: 84, fr: 14, sat: 98, t: 37.6, kg: 60, cm: 158 },
  gen: "+Sofferente e stanca; si muove con rigidità. Vigile e orientata.",
  eo: {
    viso: "*Sulla tempia destra l'arteria temporale è sporgente e tortuosa; al tatto è dura, nodulare e dolente, e pulsa molto meno della sinistra. Il cuoio capelluto fa male allo sfioramento.",
    "forza-sup": "*Non riesce ad alzare le braccia sopra le spalle per il dolore e la rigidità; se la aiuti, la forza contro resistenza è conservata.",
    anca: "+Movimenti delle anche limitati dal dolore, da entrambi i lati.",
    visus: "Acuità visiva e campo visivo normali, in questo momento.",
    fondo: "Papille a margini netti, di colore normale.",
    polso: "Polsi radiali presenti e simmetrici.",
    carotidi: "Nessun soffio carotideo.",
    "mani-palp": "Nessuna tumefazione delle articolazioni delle mani."
  },
  dx: ["Arterite a cellule giganti (di Horton) con polimialgia reumatica", "~Polimialgia reumatica isolata", "Emicrania", "Nevralgia del trigemino", "Artrite reumatoide a esordio tardivo"],
  es: ["+VES e PCR, oggi stesso", "+Emocromo", "+Ecocolordoppler delle arterie temporali o biopsia dell'arteria temporale", "TC dell'encefalo", "Elettromiografia", "Radiografia delle spalle", "CPK come unico esame"],
  tx: ["Cortisone ad alte dosi subito, oggi stesso (prednisone 40-60 mg), senza aspettare la biopsia; invio urgente al reumatologo e all'oculista; protezione dell'osso; tocilizumab per usare meno cortisone", "Antinfiammatori e fisioterapia", "Aspettare l'esito della biopsia prima di dare il cortisone", "~Cortisone a basse dosi (15 mg), come per la sola polimialgia"],
  why: "Dopo i 50 anni un mal di testa nuovo, con dolore del cuoio capelluto e una mandibola che si stanca masticando, è un'arterite a cellule giganti fino a prova contraria: un'infiammazione delle arterie grandi e medie, soprattutto dei rami della carotide esterna. L'arteria temporale dura, nodulare e poco pulsante la rende quasi certa; nella metà dei casi si accompagna alla polimialgia reumatica (spalle e anche rigide al mattino, con la forza conservata). Il pericolo è la cecità improvvisa e definitiva, per la chiusura delle arterie che nutrono il nervo ottico: la perdita transitoria della vista è l'ultimo avviso. VES e PCR sono quasi sempre molto alte. Il cortisone ad alte dosi va cominciato subito: la biopsia resta leggibile per una o due settimane, la vista persa non torna. Le basse dosi bastano per la polimialgia, non per l'arterite.",
  ctrl: {
    dopo: "dieci giorni",
    dice: "Dopo due giorni di cortisone il mal di testa era sparito e le spalle si muovevano. La vista è a posto. Ma per quanto dovrò prenderlo? Ho già l'osteoporosi.",
    referti: [["VES", "96 mm/h", "sotto 30", "+"], ["PCR", "8,4 mg/dl", "sotto 0,5", "+"], ["Emoglobina e piastrine", "11,0 g/dl; 498.000/µl", "12-16; 150.000-400.000", "+"], ["Ecocolordoppler delle arterie temporali", "Parete ispessita, con un alone scuro attorno all'arteria destra, che non si schiaccia", "", "+"], ["Biopsia dell'arteria temporale", "Linfociti e macrofagi in tutta la parete, con cellule giganti", "", "+"], ["Visita oculistica", "Nervo ottico e retina normali", ""], ["PCR dopo 10 giorni di cortisone", "0,4 mg/dl", "sotto 0,5"]],
    q1: ["Arterite a cellule giganti confermata da ecografia e biopsia, con una risposta pronta al cortisone", "Polimialgia reumatica senza arterite", "Tumore con metastasi alle ossa del cranio"],
    q2: ["Cortisone a dose piena per 2-4 settimane, poi riduzione lenta in 12-18 mesi seguendo sintomi, VES e PCR; tocilizumab per scendere prima; bifosfonato, calcio e vitamina D; tornare subito per qualsiasi disturbo della vista", "Sospendere il cortisone: gli esami sono normali", "Dimezzare la dose ogni settimana, fino a zero"],
    why: "L'alone attorno all'arteria all'ecografia e le cellule giganti alla biopsia confermano la diagnosi; la risposta in 48 ore è tipica. La malattia torna spesso se il cortisone si riduce in fretta: la discesa è lenta, e il tocilizumab, che blocca il recettore dell'interleuchina 6, permette di usarne meno. Chi prende cortisone per mesi, tanto più con un'osteoporosi, deve proteggere l'osso fin dal primo giorno."
  }
},
{
  id: "spondiloartrite", c: "reumatologia", cap: "Spondiloartrite assiale",
  nome: "Mattia Longo", s: "m", eta: 28, espr: "neutro",
  motivo: "Ho mal di schiena da otto mesi, in basso. La cosa strana è che sto peggio a riposo: mi sveglio alle quattro per il dolore, la mattina sono un pezzo di legno per più di un'ora, e poi muovendomi passa.",
  sint: "Mal di schiena lombare da 8 mesi, peggiore a riposo e di notte, con rigidità al mattino di oltre un'ora, migliorato dal movimento",
  anam: [
    ["P", "Il dolore va anche nelle natiche, una volta a destra e una a sinistra. Con l'ibuprofene sto molto meglio. Non scende lungo la gamba e non ho formicolii.", "Dolore ai glutei, alternato fra i due lati; ottima risposta ai FANS; non scende sotto il ginocchio"],
    ["R", "L'anno scorso ho avuto un occhio rosso e dolente, con fastidio alla luce: l'oculista ha parlato di uveite e mi ha dato dei colliri. Ho spesso male al tallone.", "Uveite anteriore un anno fa; dolore ricorrente al tallone"],
    ["F", "Mio padre ha la schiena tutta rigida, piegata in avanti, da quando è giovane. Mio zio ha la psoriasi.", "Padre con probabile spondilite anchilosante; zio con psoriasi"],
    ["Ha diarrea frequente, sangue nelle feci o macchie sulla pelle?", "No, niente di tutto questo.", "Nessun sintomo intestinale né psoriasi"],
    ["S", "Faccio il grafico, sto seduto tutto il giorno. Fumo dieci sigarette.", "Lavoro sedentario; fumatore (10 sigarette al giorno)"]
  ],
  pv: { pa: "122/76", fc: 70, fr: 14, sat: 99, t: 36.5, kg: 72, cm: 178 },
  gen: "In buone condizioni generali; si alza dalla sedia con un po' di rigidità. Vigile e orientato.",
  eo: {
    "rachide-isp": "*Curva lombare appiattita. Piegandosi in avanti la colonna lombare si allunga poco: test di Schober 2,5 cm (normale almeno 5).",
    "rachide-palp": "*Dolore vivo alla pressione sulle articolazioni sacro-iliache, da entrambi i lati; le manovre che le mettono in tensione riproducono il dolore ai glutei.",
    "torace-isp": "+Il torace si espande poco: 3 cm fra inspirazione ed espirazione.",
    piedi: "+Dolore alla pressione dove il tendine d'Achille destro si attacca al calcagno.",
    lasegue: "Manovra di Lasègue negativa da entrambi i lati.",
    "rot-inf": "Riflessi rotulei e achillei normali e simmetrici.",
    anca: "Anche libere e non dolenti.",
    occhi: "Occhi bianchi, non dolenti."
  },
  dx: ["Spondiloartrite assiale (spondilite anchilosante)", "Lombalgia meccanica aspecifica", "~Ernia del disco lombare", "Fibromialgia", "Artrite reumatoide"],
  es: ["+Radiografia del bacino per le sacro-iliache e, se è negativa, risonanza magnetica", "+HLA-B27", "+VES e PCR", "Fattore reumatoide e anti-CCP", "Uricemia", "Elettromiografia", "TC lombare come primo esame"],
  tx: ["Antinfiammatorio a dose piena tutti i giorni ed esercizio fisico quotidiano, con fisioterapia; smettere di fumare; se dopo due FANS diversi la malattia resta attiva, farmaco biologico (anti-TNF o anti-IL-17) dal reumatologo", "Riposo a letto e busto", "Cortisone per bocca a lungo", "~Metotrexato"],
  why: "Un mal di schiena che comincia prima dei 45 anni, dura da più di tre mesi, peggiora con il riposo e nella seconda metà della notte, dà rigidità al mattino e migliora con il movimento e con i FANS è una lombalgia infiammatoria, l'opposto di quella meccanica. Con il dolore alternato ai glutei (sacro-iliache), l'uveite, il dolore al tallone (infiammazione del punto in cui il tendine si attacca all'osso) e un padre con la schiena rigida, la diagnosi è spondiloartrite assiale. Schober ridotto e torace che si espande poco ne misurano gli effetti. La radiografia mostra il danno delle sacro-iliache solo dopo anni: la risonanza vede l'infiammazione dell'osso molto prima. L'HLA-B27 sostiene la diagnosi, ma da solo non la fa. FANS ed esercizio sono la prima cura; nella forma assiale metotrexato e cortisone per bocca non funzionano, e il passo successivo sono i biologici. Il fumo accelera il danno.",
  ctrl: {
    dopo: "sei settimane", espr: "neutro",
    dice: "Con l'antinfiammatorio tutti i giorni e la ginnastica sto meglio, ma la notte mi sveglio ancora. Ho fatto la risonanza e il prelievo.",
    referti: [["Radiografia del bacino", "Sacro-iliache con i margini un po' sfumati: quadro dubbio", "", "+"], ["Risonanza delle sacro-iliache", "Edema dell'osso da entrambi i lati: infiammazione attiva", "", "+"], ["HLA-B27", "Positivo", "negativo", "+"], ["PCR", "2,1 mg/dl", "sotto 0,5", "+"], ["Indice di attività della malattia (BASDAI) dopo 6 settimane di FANS", "5,2 su 10", "sotto 4", "+"]],
    q1: ["Spondiloartrite assiale confermata dalla risonanza, ancora attiva nonostante il FANS a dose piena", "Lombalgia meccanica: la risonanza è normale", "Infezione delle sacro-iliache"],
    q2: ["Provare un secondo FANS per altre 2-4 settimane e, se resta attiva, cominciare un biologico dopo aver escluso tubercolosi ed epatiti; continuare l'esercizio e smettere di fumare", "Metotrexato e cortisone per bocca", "Sospendere i farmaci e riposare a letto"],
    why: "L'edema dell'osso alle sacro-iliache in risonanza, con il quadro clinico e l'HLA-B27, conferma la diagnosi prima che la radiografia diventi evidente. Un indice di attività sopra 4 dopo due FANS a dose piena è il criterio per passare a un biologico, anti-TNF o anti-IL-17, che cambia la storia della malattia. Prima si escludono la tubercolosi latente e le epatiti. L'esercizio resta la base per conservare la mobilità."
  }
},
{
  id: "ipoacusia-improvvisa", c: "organi-di-senso", cap: "Ipoacusia improvvisa",
  nome: "Paola Giuliani", s: "f", eta: 48, espr: "ansia",
  motivo: "Ieri mattina mi sono svegliata e dall'orecchio sinistro non sentivo più niente: come se me l'avessero tappato. Ho un fischio continuo, e stamattina mi gira anche un po' la testa.",
  sint: "Perdita improvvisa dell'udito all'orecchio sinistro da ieri mattina, con fischio e lieve instabilità",
  anam: [
    ["P", "È successo di colpo, da un giorno all'altro. Dolore non ne ho, e dall'orecchio non esce niente. Se metto il telefono a sinistra non capisco le parole.", "Esordio in poche ore; nessun dolore né secrezione; a sinistra non capisce le parole al telefono"],
    ["R", "La settimana scorsa ho avuto il raffreddore. Mai avuto problemi alle orecchie, mai botte in testa, nessun rumore forte di recente.", "Raffreddore recente; nessun trauma cranico né acustico"],
    ["D", "Nessun farmaco, nemmeno aspirina o antibiotici. Allergie nessuna. Non ho il diabete.", "Nessun farmaco dannoso per l'orecchio; nessuna allergia; non diabetica"],
    ["Ha usato cotton fioc, fatto immersioni o preso l'aereo in questi giorni?", "No. Le orecchie le pulisco solo con l'acqua.", "Nessun trauma del condotto né sbalzo di pressione"],
    ["S", "Insegno musica. Non fumo.", "Insegnante di musica: l'udito le serve per lavorare"]
  ],
  pv: { pa: "124/78", fc: 76, fr: 14, sat: 99, t: 36.5, kg: 62, cm: 166 },
  gen: "Preoccupata; gira la testa per ascoltare con l'orecchio destro. Vigile e orientata.",
  eo: {
    diapason: "*Weber lateralizzato a destra, cioè verso l'orecchio sano. Rinne positivo da entrambi i lati, ma a sinistra il diapason si sente appena: sordità di tipo neurosensoriale a sinistra.",
    otoscopia: "*Condotti liberi, senza cerume; membrane timpaniche integre, lucide, con il triangolo luminoso, uguali dai due lati: orecchio esterno e medio sono normali.",
    motilita: "+Qualche scossa di nistagmo orizzontale che batte verso destra, guardando a destra.",
    andatura: "+Un po' incerta nel camminare su una linea; nella prova di Romberg oscilla appena.",
    facciale: "Nervi cranici indenni: mimica simmetrica, sensibilità del volto normale.",
    coordinazione: "Prova indice-naso precisa.",
    "linfo-collo": "Nessuna linfoadenomegalia."
  },
  dx: ["Ipoacusia improvvisa neurosensoriale sinistra", "Tappo di cerume", "~Otite media con versamento", "Malattia di Ménière", "Neurinoma dell'acustico"],
  es: ["+Audiometria tonale e vocale urgente, entro 24-48 ore", "+Risonanza magnetica dell'encefalo e dell'angolo ponto-cerebellare con mezzo di contrasto, nelle settimane successive", "Lavaggio dell'orecchio e controllo fra un mese", "TC dell'encefalo senza contrasto come unico esame", "Tampone dell'orecchio", "Radiografia del cranio"],
  tx: ["Cortisone per bocca subito (prednisone 1 mg/kg al giorno, fino a 60 mg, per 10-14 giorni) e invio urgente dall'otorino; se non recupera, cortisone iniettato attraverso il timpano", "Gocce per sciogliere il cerume e spray decongestionante", "Antibiotico per bocca", "~Aspettare due settimane: spesso torna da solo"],
  why: "Un calo dell'udito da un solo orecchio, comparso in poche ore, con il timpano normale all'otoscopio: il diapason dice che il danno non è nella trasmissione del suono, ma nella coclea o nel nervo. Nella sordità neurosensoriale il Weber va verso l'orecchio sano e il Rinne resta positivo; in una sordità da tappo o da otite il Weber andrebbe verso l'orecchio malato e il Rinne sarebbe negativo. L'ipoacusia improvvisa (almeno 30 decibel su tre frequenze in meno di 72 ore) è un'urgenza: quasi sempre resta senza una causa, ma le probabilità di recupero calano con ogni giorno di ritardo. La cura di riferimento è il cortisone per bocca, da iniziare subito; antivirali, vasodilatatori e anticoagulanti non sono raccomandati. Scambiarla per un tappo di cerume è l'errore da evitare. La risonanza serve a escludere un neurinoma del nervo acustico.",
  ctrl: {
    dopo: "due settimane",
    dice: "Ho finito il cortisone ieri. Sento di nuovo le voci, anche se un po' ovattate, e il fischio è più basso. Tornerà tutto come prima?",
    referti: [["Audiometria alla diagnosi", "A sinistra perdita neurosensoriale di 65 decibel su tutte le frequenze; a destra udito normale", "sotto 20 decibel", "+"], ["Impedenzometria", "Timpanogramma normale da entrambi i lati", ""], ["Audiometria dopo 14 giorni di cortisone", "A sinistra perdita di 30 decibel, peggiore sui suoni acuti", "sotto 20 decibel", "+"], ["Risonanza con contrasto", "Nessun neurinoma né altre lesioni", ""], ["Glicemia durante il cortisone", "Nella norma", ""]],
    q1: ["Sordità neurosensoriale improvvisa senza una causa riconoscibile, con un buon recupero parziale dopo il cortisone", "Sordità da malattia dell'orecchio medio", "Neurinoma dell'acustico"],
    q2: ["Audiometria di controllo dall'otorino: se il recupero si ferma, cortisone attraverso il timpano come terapia di salvataggio; proteggere l'udito dai rumori forti; per il fischio rassicurazione e, se serve, un apparecchio", "Un altro mese di cortisone per bocca a dose piena", "Nessun controllo: quello che è tornato è tornato"],
    why: "Il timpanogramma normale conferma che l'orecchio medio è sano; la risonanza negativa esclude il neurinoma, che in una piccola parte dei casi esordisce proprio così. Il recupero avviene soprattutto nelle prime due settimane: un'età sotto i 60 anni e una cura precoce sono fattori favorevoli. Se il recupero è incompleto, il cortisone iniettato attraverso il timpano è la terapia di salvataggio; prolungare quello per bocca aggiunge solo effetti collaterali."
  }
},
{
  id: "cataratta", c: "organi-di-senso", cap: "Cristallino e cataratta",
  nome: "Umberto Sartori", s: "m", eta: 73, look: { occhiali: true, capelli: "corti" }, espr: "neutro",
  motivo: "Da un anno vedo sempre più annebbiato, come attraverso un vetro sporco. Di sera i fari delle macchine mi abbagliano e ho smesso di guidare. La cosa curiosa è che il giornale adesso lo leggo senza occhiali.",
  sint: "Calo lento della vista da un anno, abbagliamento di sera, colori spenti; legge da vicino senza occhiali",
  anam: [
    ["P", "È peggiorato piano piano, in tutti e due gli occhi, di più nel destro. Non ho dolore e l'occhio non è rosso. I colori mi sembrano sbiaditi, giallastri. Ho cambiato occhiali due volte in un anno.", "Peggioramento lento dei due occhi, maggiore a destra; nessun dolore né rossore; colori spenti; lenti cambiate due volte"],
    ["R", "Ho il diabete da dieci anni, ben controllato: l'anno scorso il fondo dell'occhio era a posto. Per la bronchite ho usato per anni gli spray al cortisone.", "Diabete di tipo 2 senza retinopatia nota; cortisone inalatorio per anni"],
    ["D", "Metformina e uno spray per i bronchi. Per la prostata prendo la tamsulosina. Allergie nessuna.", "Metformina, broncodilatatore, tamsulosina; nessuna allergia"],
    ["S", "Ho fatto il muratore, sempre al sole. Ho fumato fino a sessant'anni.", "Lavoro all'aperto per decenni; ex fumatore"],
    ["Ha visto lampi di luce, mosche volanti o una tenda scura?", "No, niente del genere. Solo la nebbia.", "Nessun lampo, corpo mobile o difetto del campo visivo"]
  ],
  pv: { pa: "138/82", fc: 72, fr: 14, sat: 97, t: 36.4, kg: 80, cm: 172 },
  gen: "In buone condizioni generali; strizza gli occhi per mettere a fuoco. Vigile e orientato.",
  eo: {
    visus: "*Con i suoi occhiali legge 3/10 con l'occhio destro e 5/10 con il sinistro; guardando attraverso un forellino non migliora. Campo visivo normale al confronto.",
    fondo: "*Il riflesso rosso del fondo è debole e interrotto da ombre scure al centro della pupilla, più a destra; la retina si vede come attraverso un velo.",
    pupille: "+Pupille uguali, che reagiscono bene alla luce, anche passando la luce da un occhio all'altro; illuminato di lato, il cristallino appare grigio-giallastro.",
    occhi: "Occhi bianchi, non arrossati.",
    bulbi: "Bulbi di consistenza normale, non dolenti.",
    motilita: "Movimenti degli occhi normali; nessuna visione doppia."
  },
  dx: ["Cataratta senile bilaterale", "Glaucoma cronico ad angolo aperto", "~Degenerazione maculare legata all'età", "Retinopatia diabetica", "Difetto di vista da correggere con gli occhiali"],
  es: ["+Visita oculistica con lampada a fessura a pupilla dilatata e misure dell'occhio per calcolare la lente", "TC dell'encefalo", "Ecocolordoppler delle carotidi", "Fluorangiografia della retina come primo esame", "Potenziali evocati visivi", "Risonanza magnetica delle orbite"],
  tx: ["Intervento di facoemulsificazione con impianto di una lente artificiale, un occhio alla volta, in giornata e con anestesia in gocce: si fa quando il calo della vista limita la vita di ogni giorno; avvisare l'oculista della tamsulosina", "Colliri per sciogliere la cataratta", "~Solo occhiali nuovi: si opera quando la cataratta è matura", "Laser sulla capsula posteriore"],
  why: "Un calo della vista lento, senza dolore e senza occhio rosso, con abbagliamento dai fari, colori spenti e un riflesso rosso opaco, in un uomo di 73 anni: è la cataratta, l'opacità del cristallino. Età, sole, fumo, diabete e cortisone sono i fattori di rischio. Tornare a leggere senza occhiali è tipico della forma del nucleo: il nucleo diventa più denso e rende l'occhio più miope. Le pupille reagiscono normalmente: se una reagisse meno dell'altra, il problema sarebbe nella retina o nel nervo ottico. Nessun collirio scioglie la cataratta: la cura è l'intervento, che non si rimanda più alla cataratta matura, ma si fa quando la vista limita attività come guidare o leggere. La tamsulosina rende l'iride flaccida durante l'intervento: il chirurgo deve saperlo. Il laser sulla capsula serve mesi o anni dopo, se la capsula dietro la lente si opacizza.",
  ctrl: {
    dopo: "sei settimane",
    dice: "Mi hanno operato l'occhio destro un mese fa: il giorno dopo vedevo i colori come da ragazzo! Fra due settimane faccio il sinistro. Devo stare attento a qualcosa?",
    referti: [["Visita oculistica prima dell'intervento", "Cataratta del nucleo e della parte posteriore del cristallino, più densa a destra", "", "+"], ["Pressione dell'occhio", "15 mmHg da entrambi i lati", "10-21"], ["Fondo dell'occhio a pupilla dilatata", "Retina e macula normali; nessuna retinopatia diabetica", ""], ["Vista dell'occhio destro un mese dopo l'intervento", "10/10 con una lente leggera", ""], ["Vista dell'occhio sinistro", "5/10", "", "+"]],
    q1: ["Cataratta come unica causa del calo della vista: retina e pressione sono normali, e il recupero dopo l'intervento è completo", "Il calo era dovuto al glaucoma", "Retinopatia diabetica avanzata"],
    q2: ["Operare anche il sinistro; tornare subito dall'oculista per dolore, occhio rosso o calo della vista nei giorni dopo l'intervento, oppure per lampi e una tenda scura; se fra mesi la vista si riannebbia, basta un laser sulla capsula", "Non operare il secondo occhio: uno basta", "Colliri antibiotici per sei mesi"],
    why: "Con retina e nervo ottico sani il recupero dopo l'intervento è pieno. Le complicanze sono rare, ma vanno riconosciute: dolore, rossore e calo della vista nei primi giorni fanno temere un'infezione dentro l'occhio, che è un'emergenza; lampi e una tenda scura un distacco di retina. Mesi o anni dopo, la capsula che sostiene la lente può opacizzarsi: si risolve in pochi minuti con un laser, senza un nuovo intervento."
  }
},
{
  id: "ascesso-tonsilla", c: "organi-di-senso", cap: "Tonsille e adenoidi",
  nome: "Gabriele Coppola", s: "m", eta: 24, segni: ["sudore"], espr: "dolore",
  motivo: "Ho mal di gola da cinque giorni. All'inizio era da tutte e due le parti; da ieri è solo a sinistra, fortissimo, e mi arriva fino all'orecchio. Non riesco quasi ad aprire la bocca né a mandare giù la saliva.",
  sint: "Mal di gola da 5 giorni, diventato intenso solo a sinistra, con dolore all'orecchio; fatica ad aprire la bocca e a deglutire",
  anam: [
    ["P", "Ho la febbre a 39. Non riesco a mangiare, bevo a piccoli sorsi. Mia madre dice che parlo come se avessi una patata bollente in bocca. Respirare, respiro bene.", "Febbre a 39 °C; deglutisce solo liquidi a piccoli sorsi; voce «a patata bollente»; nessuna difficoltà a respirare"],
    ["R", "Ho avuto la tonsillite tre o quattro volte negli ultimi due anni.", "Tonsilliti ricorrenti"],
    ["D", "Tre giorni fa ho cominciato un antibiotico che avevo in casa, ma ne ho prese solo due compresse, perché non riuscivo a deglutire. Allergie nessuna.", "Antibiotico iniziato e subito interrotto; nessuna allergia"],
    ["S", "Fumo dieci sigarette al giorno.", "Fumatore (10 sigarette al giorno)"],
    ["Riesce a piegare il collo? Le fa male il petto?", "Il collo lo muovo: mi fa male solo sotto la mandibola, a sinistra. Al petto niente.", "Collo mobile; nessun dolore al torace"]
  ],
  pv: { pa: "126/78", fc: 108, fr: 18, sat: 98, t: 38.9, kg: 74, cm: 179 },
  gen: "+Sofferente, febbrile; tiene la testa un po' piegata a sinistra, parla con voce impastata e sputa la saliva in un fazzoletto.",
  eo: {
    faringe: "*Apre la bocca solo due centimetri. A sinistra il palato molle e il pilastro davanti alla tonsilla sono gonfi, rossi e sporgenti; la tonsilla è spinta verso il centro e l'ugola è deviata a destra. Alito cattivo.",
    "linfo-collo": "*Sotto l'angolo della mandibola, a sinistra, linfonodi ingrossati e molto dolenti.",
    viso: "+Fatica ad aprire la bocca (trisma); nessun gonfiore esterno del collo.",
    otoscopia: "Membrana timpanica sinistra normale: il dolore all'orecchio è riferito.",
    meningei: "Collo mobile, nessuna rigidità.",
    polmoni: "Murmure vescicolare normale; nessun rumore inspiratorio.",
    milza: "Milza non palpabile."
  },
  dx: ["Ascesso peritonsillare sinistro", "~Tonsillite batterica acuta", "Mononucleosi infettiva", "Epiglottite", "Ascesso di un dente"],
  es: ["+Emocromo e PCR", "+Agoaspirazione della raccolta, che conferma la diagnosi e comincia a curarla", "TC del collo in tutti i casi", "Test rapido per lo streptococco come unico esame", "Radiografia del torace", "Laringoscopia come primo esame"],
  tx: ["Invio urgente dall'otorino: drenaggio dell'ascesso (agoaspirazione o incisione), antibiotico attivo anche sugli anaerobi (amoxicillina-clavulanato per vena), liquidi e antidolorifici; con episodi che si ripetono, tonsillectomia a distanza", "~Solo antibiotico per bocca a casa", "Cortisone e collutorio", "Antinfiammatorio e controllo fra tre giorni"],
  why: "Una tonsillite che dopo qualche giorno peggiora da un lato solo, con febbre alta, bocca che non si apre, voce impastata e saliva che non scende: l'infezione ha superato la capsula della tonsilla e si è raccolta nello spazio attorno. All'ispezione il palato molle sporge, la tonsilla è spinta verso il centro e l'ugola devia verso il lato sano: nella semplice tonsillite le tonsille sono gonfie ma simmetriche e l'ugola resta al centro. Il trisma viene dall'irritazione dei muscoli della masticazione. È una raccolta di pus: l'antibiotico da solo non basta, va drenata. I germi sono misti, streptococchi e anaerobi. Se non si cura può estendersi agli spazi profondi del collo e al mediastino, o chiudere le vie aeree. La TC serve solo se si sospetta questa estensione, o se la bocca non si apre abbastanza per vedere.",
  ctrl: {
    dopo: "dieci giorni",
    dice: "Appena mi hanno bucato l'ascesso ho ripreso a deglutire. Ho finito l'antibiotico e sto bene. L'otorino dice di pensare a togliere le tonsille: lei che cosa ne pensa?",
    referti: [["Globuli bianchi alla diagnosi", "18.900/µl, neutrofili 86%", "4.000-10.000", "+"], ["PCR", "16 mg/dl", "sotto 0,5", "+"], ["Agoaspirazione", "8 ml di pus", "", "+"], ["Coltura del pus", "Streptococcus pyogenes e anaerobi misti", "", "+"], ["Test per la mononucleosi", "Negativo", "negativo"], ["Visita di oggi", "Gola simmetrica, ugola al centro, apre bene la bocca", ""]],
    q1: ["Ascesso peritonsillare da germi misti, drenato e guarito", "Mononucleosi infettiva", "Tumore della tonsilla"],
    q2: ["La tonsillectomia è ragionevole: ha avuto tonsilliti ripetute e ora un ascesso, e il rischio che si ripeta è alto; si fa a distanza di qualche settimana; smettere di fumare", "Antibiotico tutti i giorni per sei mesi", "Nessuna indicazione: un ascesso non torna mai"],
    why: "Il pus all'agoaspirazione conferma la diagnosi; i germi misti spiegano perché serve un antibiotico attivo anche sugli anaerobi. Dopo un ascesso il rischio di un secondo episodio è del 10-15%, più alto in chi ha tonsilliti ricorrenti: in questi casi la tonsillectomia è indicata, di solito a infezione spenta."
  }
},
{
  id: "bell", c: "organi-di-senso", cap: "Nervo facciale e paralisi",
  nome: "Laura Bernardi", s: "f", eta: 41, segni: ["paresi"], espr: "ansia",
  motivo: "Stamattina mi sono guardata allo specchio e avevo la faccia storta: la parte sinistra non si muove. Non riesco a chiudere l'occhio sinistro e quando bevo l'acqua mi esce dalla bocca. Ho paura che sia un ictus.",
  sint: "Paralisi dell'emivolto sinistro comparsa al risveglio",
  anam: [
    ["P", "Ieri avevo un dolore dietro l'orecchio sinistro. Oggi il cibo ha un sapore strano e i rumori a sinistra mi sembrano fortissimi, mi danno fastidio. Il braccio e la gamba funzionano benissimo, e parlo bene.", "Dolore retroauricolare il giorno prima; disgeusia e iperacusia a sinistra; nessun deficit agli arti né del linguaggio"],
    ["R", "Una settimana fa ho avuto il raffreddore. Per il resto sto bene: niente diabete, niente pressione alta.", "Recente infezione delle alte vie; nessun diabete né ipertensione"],
    ["V", "Nessun viaggio, nessuna puntura di zecca che io sappia. Non ho avuto vescicole sull'orecchio.", "Nessuna puntura di zecca né vescicole auricolari"],
    ["G", "Il ciclo è regolare, non sono incinta.", "Non in gravidanza"],
    ["D", "Nessun farmaco. Allergie nessuna.", "Nessuna terapia; nessuna allergia"]
  ],
  pv: { pa: "126/78", fc: 84, fr: 14, sat: 99, t: 36.6, kg: 62, cm: 168 },
  gen: "Vigile, orientata, preoccupata; parla in modo chiaro.",
  eo: {
    facciale: "*Paralisi di tutta l'emifaccia sinistra: non corruga la fronte, non chiude l'occhio (il bulbo ruota in alto: segno di Bell), non riesce a gonfiare la guancia né a mostrare i denti a sinistra.",
    viso: "*Volto asimmetrico: a sinistra la fronte è liscia, la rima palpebrale più aperta, il solco naso-labiale spianato e l'angolo della bocca abbassato.",
    otoscopia: "Condotto e membrana timpanica sinistri normali, nessuna vescicola: niente che faccia pensare a un herpes zoster.",
    linguaggio: "Eloquio fluente, solo un po' impacciato per la bocca; nessuna afasia.",
    "forza-sup": "Forza 5/5 ai quattro arti; Mingazzini negativo.",
    babinski: "Riflesso cutaneo plantare in flessione bilateralmente.",
    "linfo-collo": "Nessuna tumefazione della parotide né linfonodi."
  },
  dx: ["Paralisi periferica del nervo facciale (paralisi di Bell)", "Ictus ischemico", "~Sindrome di Ramsay Hunt", "Tumore della parotide", "Neuroborreliosi di Lyme"],
  es: ["+0Nessun esame: con un quadro tipico la diagnosi è clinica; risonanza solo se non migliora in 3-4 mesi o compaiono altri segni", "TC dell'encefalo urgente", "Risonanza magnetica dell'encefalo subito", "Elettromiografia del facciale subito", "Esame del liquor", "Sierologia per Borrelia"],
  tx: ["Prednisone per bocca per 10 giorni, cominciato entro 72 ore; proteggere l'occhio con lacrime artificiali di giorno, pomata e bendaggio la notte", "Aciclovir da solo, senza cortisone", "Invio in pronto soccorso per la trombolisi", "Nessuna terapia: guarisce da sola"],
  why: "In un ictus la paralisi del volto è «centrale»: colpisce la metà inferiore e risparmia la fronte, che ha un'innervazione corticale bilaterale. Qui invece è colpita tutta l'emifaccia, fronte compresa: il danno è sul nervo facciale, dopo il nucleo. Dolore retroauricolare, alterazione del gusto (corda del timpano) e iperacusia (nervo stapedio) lo confermano, e mancano deficit agli arti o del linguaggio. Senza vescicole (Ramsay Hunt), traumi, otiti o masse parotidee è una paralisi di Bell, una diagnosi clinica che non chiede esami. Il cortisone entro 72 ore migliora il recupero; l'occhio va protetto perché non si chiude."
},
{
  id: "glaucoma", c: "organi-di-senso", cap: "Glaucoma",
  nome: "Anna Ferri", s: "f", eta: 67, look: { occhiali: false }, segni: ["occhio-rosso"], espr: "dolore",
  motivo: "Ieri sera al cinema mi è venuto un dolore fortissimo all'occhio destro, con un mal di testa da impazzire. Vedo appannato e intorno alle luci ci sono degli aloni colorati, come un arcobaleno. Stanotte ho vomitato due volte.",
  sint: "Dolore oculare destro violento, cefalea, visione offuscata con aloni colorati e vomito, da ieri sera",
  anam: [
    ["P", "È cominciato al buio, nella sala. L'occhio è diventato rosso. Il sinistro va bene. Non ho preso colpi.", "Esordio in ambiente buio; occhio destro rosso; occhio sinistro indenne; nessun trauma"],
    ["R", "Sono ipermetrope da sempre, porto gli occhiali con le lenti spesse da lontano. Ho la vescica iperattiva.", "Ipermetropia elevata; vescica iperattiva"],
    ["D", "Da una settimana il medico mi ha dato l'ossibutinina per la vescica. Prendo anche un antistaminico per l'allergia. Allergie a farmaci nessuna.", "Ossibutinina da una settimana (anticolinergico); antistaminico; nessuna allergia a farmaci"],
    ["F", "Mia sorella ha il glaucoma, mette le gocce.", "Sorella con glaucoma"],
    ["S", "Sono in pensione, facevo la sarta. Non fumo.", "Pensionata, ex sarta; non fuma"]
  ],
  pv: { pa: "158/92", fc: 92, fr: 16, sat: 98, t: 36.5, kg: 64, cm: 160 },
  gen: "+Sofferente, nauseata, si tiene la mano sull'occhio destro. Vigile e orientata.",
  eo: {
    occhi: "*Occhio destro rosso, con l'arrossamento concentrato attorno alla cornea (iniezione ciliare); cornea opaca, a vetro smerigliato. Il sinistro è normale.",
    pupille: "*Pupilla destra in media midriasi, ovale, che non reagisce alla luce; la sinistra è normale.",
    bulbi: "*Il bulbo destro, palpato attraverso la palpebra, è duro come una biglia; il sinistro è normale.",
    visus: "*Visus molto ridotto a destra: conta le dita a un metro.",
    fondo: "+Il fondo dell'occhio destro non si vede per l'edema della cornea; a sinistra è normale.",
    meningei: "Nessuna rigidità nucale.",
    motilita: "Motilità oculare conservata, nessuna diplopia."
  },
  dx: ["Glaucoma acuto ad angolo chiuso", "Emicrania con aura", "~Uveite anteriore acuta", "Congiuntivite batterica", "Emorragia subaracnoidea"],
  es: ["+Tonometria: misura della pressione intraoculare", "+Visita oculistica urgente con lampada a fessura e gonioscopia", "TC dell'encefalo", "Rachicentesi", "Esame colturale delle secrezioni", "Gastroscopia per il vomito"],
  tx: ["Invio immediato in oculistica: farmaci che abbassano la pressione dell'occhio (acetazolamide, colliri beta-bloccanti e alfa-agonisti, pilocarpina; mannitolo se serve), poi iridotomia laser in entrambi gli occhi; sospendere l'ossibutinina", "Collirio antibiotico e controllo fra una settimana", "Collirio che dilata la pupilla (atropina) per il dolore", "Antidolorifico e antiemetico: è un'emicrania"],
  why: "Occhio rosso e doloroso, cornea opaca, aloni colorati, pupilla media e fissa, bulbo duro come una biglia, nausea e vomito: è un attacco di glaucoma acuto ad angolo chiuso. Succede in occhi piccoli, ipermetropi, con la camera anteriore bassa: al buio la pupilla si dilata, l'iride ispessita chiude l'angolo e l'umor acqueo non defluisce più. Gli anticolinergici, come l'ossibutinina e alcuni antistaminici, dilatano la pupilla e possono scatenare l'attacco. La pressione oculare supera spesso i 50 mmHg e il nervo ottico si danneggia in poche ore: è un'urgenza. I midriatici sono vietati; dopo l'attacco si fa l'iridotomia laser, anche nell'altro occhio."
},
{
  id: "mononucleosi", c: "malattie-infettive", cap: "Mononucleosi infettiva da EBV",
  nome: "Giorgia Leone", s: "f", eta: 19, segni: ["linfonodo", "rossore"], espr: "dolore",
  motivo: "Da una settimana ho un mal di gola fortissimo, la febbre e sono distrutta: dormo tutto il giorno. Un'amica mi ha dato l'amoxicillina che le era avanzata e dopo due giorni mi sono riempita di macchie rosse.",
  sint: "Faringodinia, febbre e astenia marcata da una settimana; esantema dopo amoxicillina",
  anam: [
    ["P", "La febbre arriva a 38,5. Faccio fatica a deglutire. Ho delle palline sul collo. Le macchie sono sul petto e sulla pancia, prudono un poco.", "Febbre fino a 38,5 °C, odinofagia, tumefazioni al collo; esantema pruriginoso al tronco"],
    ["V", "Nessun viaggio. Il mio ragazzo un mese fa aveva avuto la febbre e il mal di gola per qualche settimana.", "Partner con un quadro simile un mese fa"],
    ["R", "Sono sempre stata bene. Ho fatto tutti i vaccini.", "Anamnesi negativa; vaccinazioni complete"],
    ["S", "Faccio il primo anno di università e gioco a pallavolo in una squadra.", "Studentessa; pallavolo agonistica"],
    ["D", "L'amoxicillina per tre giorni, poi l'ho smessa per le macchie, e il paracetamolo. Allergie che io sappia no.", "Amoxicillina per 3 giorni (sospesa), paracetamolo; nessuna allergia nota"]
  ],
  pv: { pa: "112/70", fc: 96, fr: 16, sat: 99, t: 38.3, kg: 58, cm: 170 },
  gen: "+Febbrile e molto affaticata; vigile e orientata.",
  eo: {
    faringe: "*Tonsille molto ingrandite, coperte da un essudato biancastro; piccole petecchie sul palato molle.",
    "linfo-collo": "*Linfonodi laterocervicali ingranditi da entrambi i lati, soprattutto i posteriori: mobili, elastici, un po' dolenti.",
    milza: "*Polo inferiore della milza palpabile sotto l'arcata costale sinistra, morbido.",
    fegato: "+Fegato che deborda di 1-2 cm, un po' dolente.",
    "cute-isp": "+Eruzione maculo-papulare rosa sul tronco, comparsa con l'amoxicillina.",
    viso: "+Palpebre superiori un po' gonfie.",
    otoscopia: "Membrane timpaniche normali."
  },
  dx: ["Mononucleosi infettiva da virus di Epstein-Barr", "~Faringotonsillite da streptococco con allergia all'amoxicillina", "Infezione acuta da HIV", "Leucemia acuta", "Rosolia"],
  es: ["+Emocromo con formula: linfocitosi con linfociti atipici", "+Test per gli anticorpi eterofili o sierologia per EBV (anti-VCA IgM)", "+Transaminasi", "Biopsia di un linfonodo", "TC del collo", "Emocolture"],
  tx: ["Terapia dei sintomi (paracetamolo, liquidi, riposo); niente amoxicillina; niente sport e sforzi per almeno 3-4 settimane, per il rischio di rottura della milza", "Amoxicillina per altri 10 giorni", "Aciclovir per bocca", "Cortisone per bocca a tutti"],
  why: "Faringotonsillite essudativa, febbre, stanchezza marcata, linfonodi cervicali posteriori, splenomegalia ed epatomegalia lieve in una ragazza di 19 anni: è la mononucleosi infettiva, da virus di Epstein-Barr, che si trasmette con la saliva (il fidanzato aveva avuto lo stesso quadro). L'eruzione dopo l'amoxicillina è tipica e non indica un'allergia vera. L'emocromo mostra linfocitosi con linfociti atipici, il test degli anticorpi eterofili o la sierologia per EBV confermano; le transaminasi sono spesso alte. La terapia è dei sintomi; antibiotici e antivirali non servono. Per la milza ingrossata, niente sport di contatto per almeno tre o quattro settimane."
},
{
  id: "meningite", c: "malattie-infettive", cap: "Meningiti batteriche: patogenesi, clinica e diagnosi",
  nome: "Simone Testa", s: "m", eta: 19, segni: ["petecchie", "rossore"], espr: "dolore", parla: "Simone Testa (con il coinquilino)",
  motivo: "Ho un mal di testa terribile, il peggiore della mia vita, e la febbre altissima. Ho vomitato tre volte. La luce mi dà fastidio e non riesco a piegare il collo.",
  sint: "Cefalea intensa, febbre alta, vomito, fotofobia e rigidità del collo da poche ore",
  anam: [
    ["P", "Ieri sera stavo bene, sono uscito con gli amici. Stanotte sono cominciati i brividi e la febbre, stamattina il mal di testa. Il mio coinquilino dice che rispondo strano. Mi sono venute delle macchioline sulle gambe.", "Esordio brusco nella notte, decorso di poche ore; lieve confusione; comparsa di macchie alle gambe"],
    ["V", "Vivo in uno studentato. Sabato sono stato a una festa affollata.", "Studentato universitario; recente festa affollata"],
    ["R", "Sono sempre stato bene. I vaccini li ho fatti da piccolo, ma quello del meningococco da adolescente non me lo ricordo.", "Anamnesi negativa; vaccinazione antimeningococcica dell'adolescenza incerta"],
    ["D", "Ho preso il paracetamolo, ma la febbre non scende. Allergie nessuna.", "Paracetamolo inefficace; nessuna allergia"],
    ["S", "Studio medicina, primo anno. Fumo ogni tanto, bevo il fine settimana.", "Studente; fumo occasionale, alcol nel fine settimana"]
  ],
  pv: { pa: "98/58", fc: 122, fr: 22, sat: 97, t: 39.6, kg: 72, cm: 182 },
  gen: "+Molto sofferente, sonnolento ma risvegliabile; tiene gli occhi chiusi per la luce; mani e piedi freddi.",
  eo: {
    meningei: "*Rigidità nucale marcata: non riesce ad avvicinare il mento al petto. Segni di Kernig e Brudzinski positivi.",
    "cute-isp": "*Petecchie e piccole porpore sulle gambe e sul tronco, che non scompaiono quando ci premi sopra un bicchiere di vetro.",
    mentale: "+Sonnolento, un po' confuso: sbaglia il giorno della settimana.",
    pupille: "Pupille isocoriche, normoreagenti.",
    fondo: "Papille a margini netti, nessun edema.",
    "forza-sup": "Forza conservata ai quattro arti, nessun deficit focale."
  },
  dx: ["Meningite batterica, probabilmente meningococcica, con sepsi", "~Meningite virale", "Emorragia subaracnoidea", "Influenza con cefalea", "Emicrania"],
  es: ["+Emocolture subito, senza ritardare l'antibiotico", "+Rachicentesi con esame chimico-fisico, colturale e PCR del liquor", "+Emocromo, PCR, procalcitonina, lattato e coagulazione", "Risonanza dell'encefalo prima di qualunque terapia", "Elettroencefalogramma", "Tampone faringeo per lo streptococco"],
  tx: ["Antibiotico subito, già in ambulatorio (benzilpenicillina o ceftriaxone), chiamare il 118 per il ricovero urgente; in ospedale ceftriaxone e desametasone; profilassi antibiotica dei contatti stretti e notifica", "Paracetamolo e controllo domani", "Aspettare il risultato della rachicentesi prima di dare l'antibiotico", "Aciclovir e basta"],
  why: "Febbre, cefalea violenta, vomito, fotofobia e rigidità nucale con Kernig e Brudzinski positivi: è una meningite. Le petecchie che non scompaiono alla pressione, la pressione bassa, la tachicardia e le estremità fredde indicano una sepsi meningococcica, che può uccidere in poche ore: ogni ora di ritardo nell'antibiotico peggiora la prognosi. Per questo l'antibiotico si dà subito, anche prima della rachicentesi, che poi conferma la diagnosi (liquor torbido, molti neutrofili, glucosio basso, proteine alte) insieme alle emocolture. I contatti stretti ricevono la profilassi antibiotica e il caso va notificato."
},
{
  id: "ictus", c: "neurologia-e-neurochirurgia", cap: "Malattie cerebrovascolari",
  nome: "Giovanni Pellegrini", s: "m", eta: 73, segni: ["paresi-c"], espr: "neutro", parla: "La moglie di Giovanni",
  motivo: "Mio marito stava facendo colazione e all'improvviso gli è caduta la tazza dalla mano destra. Parla strano, non trova le parole, e ha la bocca storta. È successo un'ora fa: l'ho portato subito qui, abitiamo dietro l'angolo.",
  sint: "Deficit di forza della mano destra, disturbo del linguaggio e asimmetria del volto comparsi improvvisamente un'ora fa",
  anam: [
    ["P", "Erano le otto e dieci, l'ho guardato perché la radio dava l'ora. Prima stava benissimo. Non ha battuto la testa e non ha avuto convulsioni. Non si è lamentato di mal di testa.", "Esordio improvviso alle 8:10 (orario certo, circa un'ora fa); nessun trauma, crisi o cefalea"],
    ["R", "Ha la pressione alta e la fibrillazione atriale. Il cardiologo gli aveva dato un anticoagulante, ma lui l'ha smesso due mesi fa perché diceva che gli faceva venire i lividi.", "Ipertensione; fibrillazione atriale; anticoagulante orale sospeso di sua iniziativa 2 mesi fa"],
    ["D", "Prende solo la pastiglia per la pressione, il valsartan. Allergie no.", "Valsartan; nessuna allergia"],
    ["S", "È in pensione, faceva il ferroviere. Ha fumato fino a sessant'anni.", "Pensionato; ex fumatore"],
    ["F", "Sua madre è morta di ictus.", "Madre morta per ictus"]
  ],
  pv: { pa: "178/96", fc: 98, irr: 1, fr: 16, sat: 96, t: 36.6, kg: 81, cm: 174 },
  gen: "+Vigile, guarda chi parla, ma risponde con fatica e parole sbagliate.",
  eo: {
    linguaggio: "*Afasia: capisce gli ordini semplici, ma parla a fatica, con parole storpiate e frasi spezzate; non riesce a dire il nome della penna.",
    facciale: "*Bocca che pende a destra e solco naso-labiale destro spianato; la fronte si corruga bene da entrambi i lati.",
    "forza-sup": "*Braccio destro: forza 2/5, cade subito nella prova di Mingazzini.",
    "forza-inf": "+Gamba destra: forza 4/5, cade lentamente.",
    babinski: "*Babinski positivo a destra; normale a sinistra.",
    polso: "*Polso irregolarmente irregolare.",
    "sens-sup": "+Sente meno il tocco sul braccio destro.",
    carotidi: "Nessun soffio carotideo.",
    meningei: "Nessuna rigidità nucale."
  },
  dx: ["Ictus ischemico nel territorio dell'arteria cerebrale media sinistra, cardioembolico", "Emorragia cerebrale", "~Attacco ischemico transitorio", "Paralisi di Bell", "Crisi epilettica con paralisi post-critica"],
  es: ["+TC dell'encefalo senza mezzo di contrasto subito, con angio-TC", "+Glicemia capillare subito", "+ECG", "+Emocromo, coagulazione (INR) e creatinina", "Rachicentesi", "Elettroencefalogramma", "Ecocardiogramma prima della TC"],
  tx: ["Chiamare subito il 118 per la stroke unit: se la TC esclude un'emorragia, trombolisi entro 4,5 ore dall'esordio e trombectomia se c'è l'occlusione di una grande arteria; non abbassare la pressione in ambulatorio; più avanti anticoagulante per la fibrillazione atriale", "Aspirina 300 mg in ambulatorio e controllo domani", "Antipertensivo sotto la lingua subito per portare la pressione a 120", "Cortisone ad alte dosi"],
  why: "Deficit improvviso di linguaggio, forza della mano destra e metà inferiore del volto a destra, con Babinski positivo: è un ictus dell'emisfero sinistro, quello del linguaggio. La fronte risparmiata dice che la paralisi del volto è centrale. Il polso irregolare e l'anticoagulante sospeso indicano la causa: un embolo partito dal cuore in fibrillazione atriale. Il tempo è tutto: con un orario d'esordio certo, entro 4,5 ore si può fare la trombolisi e, se un'arteria grande è chiusa, la trombectomia. Prima serve la TC per escludere un'emorragia; la glicemia capillare esclude l'ipoglicemia, che può simulare un ictus. In ambulatorio niente aspirina e niente pressione abbassata di colpo."
},
{
  id: "parkinson", c: "neurologia-e-neurochirurgia", cap: "Malattia di Parkinson e parkinsonismi",
  nome: "Carlo Fumagalli", s: "m", eta: 69, look: { capelli: "corti" }, segni: ["tremore"], espr: "neutro",
  motivo: "Da un anno mi trema la mano destra quando è ferma: se la uso, il tremore quasi sparisce. Mi sento più lento in tutto, e mia moglie dice che la mia firma è diventata piccolissima.",
  sint: "Tremore a riposo della mano destra da un anno, rallentamento, micrografia",
  anam: [
    ["P", "Mi abbottono la camicia con fatica e mi giro nel letto a fatica. Non sono mai caduto. Mia moglie dice che da qualche anno di notte parlo e mi agito come se vivessi i sogni, e che parlo più piano.", "Lentezza nei movimenti fini; nessuna caduta; disturbo comportamentale del sonno REM da anni; ipofonia"],
    ["R", "Da anni ho la stitichezza, e non sento più bene gli odori: il caffè non lo sento quasi.", "Stipsi cronica e iposmia da anni"],
    ["D", "Prendo l'amlodipina per la pressione. Niente farmaci per lo stomaco, la nausea o per i nervi. Allergie nessuna.", "Amlodipina; nessun neurolettico né metoclopramide; nessuna allergia"],
    ["S", "Ho insegnato matematica. Coltivo l'orto, anche con i pesticidi, da quarant'anni. Non fumo.", "Insegnante in pensione; uso di pesticidi nell'orto; non fuma"],
    ["F", "Mio zio aveva il tremore, ma non so che malattia fosse.", "Zio con tremore di natura non nota"]
  ],
  pv: { pa: "136/84", fc: 70, fr: 14, sat: 97, t: 36.4, kg: 74, cm: 172 },
  gen: "Vigile e orientato; voce bassa e monotona; sbatte poco le palpebre.",
  eo: {
    tremore: "*Tremore a riposo della mano destra, lento (4-6 al secondo), come se contasse delle monete; si riduce quando muove la mano e aumenta quando fa un calcolo a mente.",
    coordinazione: "*Movimenti ripetuti rapidi (battere pollice e indice) lenti e sempre più piccoli a destra: bradicinesia.",
    "forza-sup": "*Forza normale; muovendo il polso destro si sente una resistenza a scatti, «a ruota dentata».",
    andatura: "*Cammina curvo, a piccoli passi, con il braccio destro che non oscilla; per girarsi fa molti passi.",
    viso: "*Viso poco espressivo (ipomimia), ammicca raramente.",
    "rot-sup": "Riflessi normoevocabili e simmetrici.",
    babinski: "Riflesso cutaneo plantare in flessione bilateralmente.",
    motilita: "Motilità oculare conservata, anche verso il basso."
  },
  dx: ["Malattia di Parkinson", "Tremore essenziale", "~Parkinsonismo da farmaci", "Paralisi sopranucleare progressiva", "Ipertiroidismo"],
  es: ["+Risonanza magnetica dell'encefalo, per escludere altre cause", "+Visita neurologica", "DaTscan anche quando il quadro è tipico", "Elettroencefalogramma", "Rachicentesi", "Dosaggio della dopamina nel sangue"],
  tx: ["Levodopa con carbidopa (o un dopaminoagonista), a dose bassa da aumentare piano; attività fisica e fisioterapia; seguito dal neurologo", "Aloperidolo", "Propranololo per il tremore", "Nessuna terapia finché non comincia a cadere"],
  why: "Tremore a riposo che si riduce nel movimento, bradicinesia con il decremento dei movimenti ripetuti e rigidità a ruota dentata, tutto più marcato da un lato: è il quadro della malattia di Parkinson. Iposmia, stipsi e disturbo del sonno REM spesso la precedono di anni. Nessun farmaco che blocca la dopamina (neurolettici, metoclopramide) e nessuna caduta precoce o paralisi dello sguardo verso il basso: questo allontana il parkinsonismo da farmaci e i parkinsonismi atipici. La diagnosi è clinica; la risonanza serve a escludere altre cause. La levodopa è il farmaco più efficace; l'aloperidolo peggiorerebbe tutto."
},
{
  id: "depressione", c: "psichiatria", cap: "Disturbi depressivi",
  nome: "Cristina Marchi", s: "f", eta: 45, espr: "triste",
  motivo: "Non so nemmeno perché sono qui… Mi sento vuota, da due mesi. Non ho voglia di niente, anche le cose che mi piacevano non mi dicono più niente. Mi sveglio alle quattro e non riesco più a dormire.",
  sint: "Umore depresso, perdita di interesse e insonnia con risveglio precoce da 2 mesi",
  anam: [
    ["P", "Mangio poco, ho perso quattro chili. Al lavoro non riesco a concentrarmi, sbaglio cose che facevo a occhi chiusi. Mi sento in colpa per tutto, anche con i miei figli. Ogni tanto penso che sarebbe meglio addormentarsi e non svegliarsi; un piano no, non ci ho mai pensato, e non lo farei per i ragazzi.", "Calo dell'appetito e di 4 kg, difficoltà di concentrazione, sentimenti di colpa; pensieri di morte passivi, senza piano né intenzione; fattore protettivo: i figli"],
    ["R", "Dopo la nascita del secondo figlio ero stata giù per qualche mese, poi era passato da solo. Niente altro.", "Possibile episodio depressivo post-partum, non trattato"],
    ["S", "Mi sono separata sei mesi fa. Lavoro in un'agenzia assicurativa. Non fumo. La sera bevo un paio di bicchieri di vino, per dormire.", "Separazione recente; impiegata; alcol serale per indursi il sonno"],
    ["F", "Mia madre ha sofferto di depressione per anni.", "Madre con depressione"],
    ["D", "Niente farmaci. Allergie nessuna.", "Nessuna terapia; nessuna allergia"]
  ],
  pv: { pa: "118/74", fc: 72, fr: 14, sat: 99, t: 36.4, kg: 57, cm: 166 },
  gen: "Curata nell'aspetto ma stanca; vigile e orientata.",
  eo: {
    mentale: "*Umore depresso, mimica povera, voce bassa; risponde con lentezza e con poche parole. Anedonia e sentimenti di colpa; pensieri di morte passivi, senza un piano. Nessuna allucinazione né delirio.",
    viso: "+Mimica povera, sguardo spesso basso, occhi lucidi.",
    tiroide: "Tiroide non ingrandita, senza noduli.",
    "cute-isp": "Cute normale; nessun segno di autolesionismo.",
    "rot-inf": "Riflessi normali, con rilasciamento normale."
  },
  dx: ["Episodio depressivo maggiore", "~Disturbo dell'adattamento", "Ipotiroidismo", "Disturbo bipolare in fase depressiva", "Disturbo d'ansia generalizzato"],
  es: ["+TSH, emocromo, glicemia, funzione epatica e renale, per escludere cause organiche", "+Questionario PHQ-9 e valutazione strutturata del rischio di suicidio", "TC dell'encefalo", "Elettroencefalogramma", "Dosaggio della serotonina nel sangue", "Polisonnografia"],
  tx: ["Antidepressivo SSRI (per esempio sertralina) a dose bassa da aumentare, con psicoterapia; ridurre l'alcol; controlli ravvicinati nelle prime settimane e un piano chiaro su chi chiamare se i pensieri di morte peggiorano", "Benzodiazepina per dormire come unica terapia", "Antipsicotico", "Consigliare una vacanza e rivedersi fra sei mesi"],
  why: "Umore depresso e anedonia da più di due settimane, con insonnia da risveglio precoce, calo dell'appetito e del peso, difficoltà di concentrazione, sentimenti di colpa e pensieri di morte: sono i criteri di un episodio depressivo maggiore. Ci sono fattori di rischio (separazione, familiarità, un probabile episodio dopo il parto) e l'alcol serale, che peggiora sonno e umore. Prima di tutto vanno escluse le cause organiche, la tiroide per prima. Il rischio di suicidio va chiesto in modo diretto: chiederlo non lo aumenta. La terapia unisce un SSRI e la psicoterapia; nelle prime settimane servono controlli frequenti."
},
{
  id: "panico", c: "psichiatria", cap: "Disturbi d'ansia",
  nome: "Federico Galli", s: "m", eta: 29, segni: ["sudore"], espr: "ansia",
  motivo: "Mi succedono degli attacchi terribili: all'improvviso il cuore impazzisce, mi stringe il petto, non respiro, mi formicolano le mani e sono sicuro di morire. Sono andato tre volte in pronto soccorso, ma mi dicono sempre che è tutto a posto.",
  sint: "Episodi ricorrenti e improvvisi di cardiopalmo, oppressione toracica, dispnea, parestesie e paura di morire; accessi in pronto soccorso con esami normali",
  anam: [
    ["P", "Arrivano dal nulla, anche sul divano, salgono in pochi minuti e in mezz'ora passano. Il primo è stato sul treno, tre mesi fa. Adesso non prendo più il treno e al supermercato ci va la mia ragazza: ho paura che mi succeda lì, lontano da tutto.", "Attacchi improvvisi, picco in pochi minuti, durata inferiore a 30 minuti; esordio 3 mesi fa; ansia anticipatoria ed evitamento di treni e luoghi affollati"],
    ["R", "Sono sempre stato bene. In pronto soccorso mi hanno fatto ECG ed esami del sangue tre volte: tutto normale.", "Anamnesi negativa; ECG e troponina normali in tre accessi in pronto soccorso"],
    ["S", "Lavoro in una start-up, ritmi pazzeschi. Bevo cinque o sei caffè al giorno e qualche energy drink. Non fumo, niente droghe.", "Lavoro stressante; abuso di caffeina; nega sostanze"],
    ["F", "Mia madre prende delle gocce per l'ansia da anni.", "Madre con disturbo d'ansia in terapia"],
    ["D", "Nessun farmaco. Allergie nessuna.", "Nessuna terapia; nessuna allergia"]
  ],
  pv: { pa: "128/78", fc: 92, fr: 16, sat: 99, t: 36.6, kg: 74, cm: 181 },
  gen: "+Un po' teso, mani sudate; vigile e orientato.",
  eo: {
    mentale: "*Ansia anticipatoria: ha paura di avere un altro attacco e ha cominciato a evitare treni e supermercati. Umore nel complesso conservato, nessun sintomo psicotico, nessun pensiero di morte.",
    cuore: "Toni validi e ritmici, nessun soffio, nessun click.",
    tiroide: "Tiroide nella norma.",
    polmoni: "Murmure vescicolare normale.",
    tremore: "Nessun tremore."
  },
  dx: ["Disturbo di panico con agorafobia", "Sindrome coronarica acuta", "~Ipertiroidismo", "Feocromocitoma", "Tachicardia parossistica sopraventricolare"],
  es: ["+ECG", "+TSH, emocromo e glicemia", "Coronarografia", "Ecocardiogramma da stress", "Catecolamine urinarie", "TC del torace"],
  tx: ["Spiegare che cosa sono gli attacchi di panico; psicoterapia cognitivo-comportamentale e, se serve, un SSRI; meno caffeina; benzodiazepine solo per brevi periodi", "Benzodiazepina tutti i giorni a lungo termine", "Beta-bloccante e visita cardiologica urgente", "Antipsicotico"],
  why: "Attacchi improvvisi di paura intensa con molti sintomi fisici (cardiopalmo, oppressione al petto, dispnea, parestesie, paura di morire), che raggiungono il picco in pochi minuti e si ripetono, seguiti da preoccupazione per nuovi attacchi ed evitamento dei luoghi da cui sarebbe difficile scappare: è il disturbo di panico con agorafobia. È una diagnosi che si fa dopo aver escluso le cause fisiche: un ECG, la tiroide e la glicemia bastano, visto che gli esami del pronto soccorso erano già normali. La caffeina peggiora gli attacchi. La psicoterapia cognitivo-comportamentale è la cura più efficace, con un SSRI se serve; le benzodiazepine a lungo creano dipendenza."
},
{
  id: "appendicite", c: "pediatria", cap: "Addome acuto nel bambino",
  nome: "Luca Romano", s: "m", eta: 11, espr: "dolore", parla: "La mamma di Luca",
  motivo: "Luca da ieri sera ha mal di pancia. Prima diceva che gli faceva male attorno all'ombelico, adesso indica qui in basso, a destra. Non ha voluto la colazione, e stamattina ha vomitato.",
  sint: "Dolore addominale da ieri sera, prima periombelicale poi in fossa iliaca destra; anoressia e vomito",
  anam: [
    ["P", "Il dolore è sempre lì, peggiora quando cammina o quando la macchina prende una buca. Ha qualche linea di febbre, 37,8. Non ha la diarrea; l'ultima volta che è andato in bagno era ieri mattina, normale.", "Dolore continuo, peggiorato dal movimento; febbricola; alvo normale fino a ieri"],
    ["Ha mangiato qualcosa di strano? In casa qualcuno sta male?", "No, abbiamo mangiato tutti le stesse cose e stiamo tutti bene.", "Nessuna intossicazione alimentare sospetta; nessun familiare malato"],
    ["R", "Le solite malattie dei bambini; mai operato, mai ricoverato. Fa pipì normalmente, senza bruciore.", "Anamnesi negativa; nessun disturbo urinario"],
    ["Ha preso qualcosa per il dolore?", "Un po' di paracetamolo stanotte, ma il dolore non è passato.", "Paracetamolo senza beneficio"],
    ["D", "Non prende farmaci. Allergie nessuna. I vaccini li ha fatti tutti.", "Nessuna terapia; nessuna allergia; vaccinazioni complete"]
  ],
  pv: { pa: "108/66", fc: 112, fr: 20, sat: 99, t: 37.9, kg: 38, cm: 146 },
  gen: "+Pallido e sofferente; sta fermo sul lettino con le gambe un po' piegate.",
  eo: {
    mcburney: "*Punto di McBurney molto dolente; Blumberg positivo (il dolore aumenta quando lasci di colpo la pressione); Rovsing positivo; segno dello psoas positivo.",
    "addome-palp": "*Difesa muscolare in fossa iliaca destra; il resto dell'addome è trattabile.",
    peristalsi: "+Peristalsi ridotta.",
    andatura: "+Cammina piegato in avanti, tenendosi il fianco destro; non riesce a saltellare sul piede destro.",
    genitali: "Testicoli in sede, non dolenti: niente torsione.",
    giordano: "Manovra di Giordano negativa.",
    faringe: "Faringe nella norma.",
    polmoni: "Murmure vescicolare normale, anche alle basi."
  },
  dx: ["Appendicite acuta", "Gastroenterite virale", "~Linfoadenite mesenterica", "Torsione del testicolo", "Infezione delle vie urinarie"],
  es: ["+Emocromo con formula e PCR", "+Ecografia dell'addome", "+Esame delle urine", "TC dell'addome come primo esame nel bambino", "Radiografia diretta dell'addome", "Colonscopia"],
  tx: ["Invio in pronto soccorso chirurgico: digiuno, liquidi per vena, antidolorifico e antibiotico; appendicectomia, spesso in laparoscopia", "Lassativo e controllo domani", "Antispastico e borsa calda sulla pancia", "Antibiotico per bocca a casa e basta"],
  why: "Un dolore che comincia attorno all'ombelico e poi si sposta in fossa iliaca destra, con inappetenza, vomito e febbricola, è il racconto classico dell'appendicite: all'inizio il dolore è viscerale, poi l'infiammazione raggiunge il peritoneo parietale e il dolore si localizza. Il punto di McBurney dolente, Blumberg, Rovsing e lo psoas positivi e la difesa indicano la peritonite localizzata. Nei bambini il primo esame di immagine è l'ecografia, per evitare le radiazioni della TC; emocromo e PCR mostrano l'infiammazione, l'esame delle urine esclude un'infezione urinaria. Nei maschi vanno sempre guardati i testicoli. La terapia è chirurgica."
},
{
  id: "scarlattina", c: "pediatria", cap: "Malattia reumatica e complicanze dello streptococco",
  nome: "Sofia Benedetti", s: "f", eta: 6, segni: ["esantema", "rossore"], espr: "triste", parla: "Il papà di Sofia",
  motivo: "Sofia ha la febbre a 39 da ieri e dice che le fa male la gola quando mangia. Stamattina le sono venuti dei puntini rossi sul collo e sul petto, e adesso li ha un po' dappertutto.",
  sint: "Febbre a 39 °C e mal di gola da ieri; da stamattina esantema puntiforme dal collo al tronco",
  anam: [
    ["P", "Ieri ha vomitato una volta e aveva mal di pancia. I puntini sono cominciati dal collo. La pelle è ruvida, come carta vetrata. Tossisce poco, il naso non le cola.", "Vomito e dolore addominale all'esordio; esantema a partenza dal collo, cute ruvida; poca tosse, niente rinite"],
    ["In classe o in famiglia qualcuno sta male?", "All'asilo la maestra ci ha detto che ci sono stati due casi di scarlattina la settimana scorsa.", "Due casi di scarlattina nella scuola dell'infanzia"],
    ["R", "Le solite influenze. Ha fatto tutti i vaccini, anche quello del morbillo.", "Anamnesi negativa; vaccinazioni complete, compresa MPR"],
    ["D", "Le ho dato il paracetamolo in sciroppo. Allergie nessuna, l'amoxicillina l'ha già presa e non ha avuto problemi.", "Paracetamolo; nessuna allergia, amoxicillina già tollerata"],
    ["Come mangia e beve? Fa pipì?", "Beve, ma mangia poco perché la gola le fa male. La pipì la fa normalmente.", "Alimentazione ridotta per la faringodinia, idratazione conservata"]
  ],
  pv: { pa: "96/58", fc: 128, fr: 22, sat: 99, t: 39.1, kg: 21, cm: 116 },
  gen: "+Febbrile, guance rosse; un po' abbattuta ma reattiva e ben idratata.",
  eo: {
    faringe: "*Tonsille rosse e gonfie con un po' di essudato; lingua «a fragola», rossa con le papille in rilievo; piccole petecchie sul palato.",
    "cute-isp": "*Eruzione rossa a puntini fittissimi, ruvida come carta vetrata, più intensa nelle pieghe dei gomiti e dell'inguine (linee di Pastia); viso rosso con un alone pallido attorno alla bocca.",
    "linfo-collo": "*Linfonodi sotto la mandibola ingranditi e dolenti.",
    viso: "+Guance arrossate, pallore attorno alla bocca (triangolo di Filatov).",
    otoscopia: "Membrane timpaniche normali.",
    milza: "Milza non palpabile.",
    polmoni: "Murmure vescicolare normale."
  },
  dx: ["Scarlattina (faringotonsillite da streptococco beta-emolitico di gruppo A)", "Morbillo", "~Mononucleosi infettiva", "Malattia di Kawasaki", "Allergia alimentare"],
  es: ["+Test rapido per lo streptococco su tampone faringeo (con coltura se il test è negativo)", "Titolo anti-streptolisinico (TAS) per la diagnosi", "Emocoltura", "Sierologia per il morbillo", "Radiografia del torace", "Ecocardiogramma"],
  tx: ["Amoxicillina per bocca per 10 giorni; paracetamolo per febbre e dolore; a scuola dopo almeno 24 ore di antibiotico", "Nessun antibiotico: è un virus", "Cortisone per bocca", "Antistaminico per l'eruzione"],
  why: "Febbre alta, faringotonsillite, lingua a fragola, esantema fine e ruvido che parte dal collo e si accentua nelle pieghe, viso rosso con il pallore attorno alla bocca, in una bambina di sei anni con casi a scuola: è la scarlattina, una faringite da streptococco di gruppo A che produce tossine eritrogeniche. Poca tosse e niente rinite la distinguono dalle faringiti virali. Il test rapido sul tampone conferma la diagnosi; il TAS sale solo dopo settimane e serve per le complicanze, non per la diagnosi. L'antibiotico (amoxicillina per 10 giorni) accorcia la malattia, riduce il contagio e previene la malattia reumatica."
},
{
  id: "malaria", c: "malattie-infettive", cap: "Malaria",
  nome: "Kwame Mensah", s: "m", eta: 34, look: { pelle: 4, capelli: "rasati" }, segni: ["ittero", "sudore"], espr: "dolore",
  motivo: "Da tre giorni ho la febbre alta, con brividi fortissimi e poi sudate che bagnano il letto. Ho mal di testa, male dappertutto, e ho vomitato due volte. Pensavo a un'influenza, ma non passa.",
  sint: "Febbre alta con brividi e sudorazioni profuse da 3 giorni; mal di testa, dolori muscolari, vomito",
  anam: [
    ["V", "Sono tornato dieci giorni fa dal Ghana: sono stato un mese dai miei genitori, vicino a Kumasi. Le pastiglie contro la malaria non le ho prese: sono nato lì, pensavo di non averne bisogno. Le zanzare mi hanno punto tante volte.", "Rientro 10 giorni fa da un mese in Ghana, in visita ai familiari; nessuna profilassi; molte punture di zanzara"],
    ["P", "La febbre arriva a 40, va e viene senza un orario. Le urine sono scure. Non ho tosse, non ho diarrea, non ho macchie sulla pelle.", "Febbre fino a 40 °C, senza un ritmo regolare; urine scure; nessun sintomo respiratorio o intestinale né eruzioni"],
    ["R", "Vivo in Italia da dodici anni. Sono sempre stato bene. La malaria l'ho avuta da bambino, più volte.", "In Italia da 12 anni; malaria nell'infanzia; nessuna malattia cronica"],
    ["D", "Ho preso il paracetamolo. Allergie nessuna.", "Paracetamolo; nessuna allergia"],
    ["S", "Faccio il magazziniere. Non bevo e non fumo.", "Niente alcol né fumo"]
  ],
  pv: { pa: "104/64", fc: 116, fr: 22, sat: 97, t: 39.6, kg: 78, cm: 182 },
  gen: "+Febbrile, sudato, prostrato; vigile e orientato, risponde a tono.",
  eo: {
    milza: "*Milza palpabile 2 cm sotto l'arcata costale, molle e un po' dolente.",
    occhi: "*Sclere giallastre (subittero) e congiuntive pallide.",
    fegato: "+Fegato palpabile 2 cm sotto l'arcata, un po' dolente.",
    mentale: "Vigile, orientato, risponde a tono: nessun segno di interessamento del cervello.",
    meningei: "Nessuna rigidità nucale.",
    "cute-isp": "Nessuna eruzione, nessuna petecchia, nessuna crosta nera da puntura.",
    polmoni: "Murmure vescicolare normale, nessun rumore aggiunto.",
    "linfo-collo": "Nessuna linfoadenomegalia."
  },
  dx: ["Malaria (probabile Plasmodium falciparum)", "Influenza", "~Febbre tifoide", "Dengue", "Epatite virale acuta"],
  es: ["+Striscio sottile e goccia spessa del sangue, subito (con il test rapido per l'antigene), da ripetere se sono negativi", "+Emocromo, creatinina, bilirubina, glicemia e lattati", "+Emocolture", "Sierologia per la malaria", "Aspettare il prossimo picco di febbre per fare il prelievo", "Tampone faringeo", "Ecografia dell'addome come primo esame"],
  tx: ["Invio immediato in pronto soccorso o in malattie infettive: la malaria da falciparum si cura in ospedale, con una terapia combinata a base di artemisinina per bocca se non è complicata, con artesunato per vena se è grave", "Paracetamolo e controllo fra tre giorni", "Antibiotico per bocca", "~Clorochina a casa"],
  why: "Ogni febbre in chi è tornato da una zona tropicale negli ultimi mesi è malaria fino a prova contraria, ed è un'urgenza: la forma da Plasmodium falciparum, la più frequente in Africa occidentale, può uccidere in 24-48 ore. Brividi, febbre alta, sudorazioni, mal di testa, milza ingrossata e subittero (i globuli rossi parassitati si rompono) sono tipici, ma la febbre «a giorni alterni» dei libri spesso manca. Chi è cresciuto in una zona dove la malaria è di casa e vive altrove da anni ha perso la protezione parziale che aveva: chi torna a trovare i parenti senza profilassi è il viaggiatore che più spesso si ammala. La diagnosi si fa al microscopio, subito e non al picco della febbre: la goccia spessa trova il parassita, lo striscio sottile dice la specie e quanti globuli rossi sono parassitati. La sierologia non serve. In Africa il falciparum resiste alla clorochina: si usano i derivati dell'artemisinina.",
  ctrl: {
    dopo: "due settimane",
    dice: "Mi hanno ricoverato cinque giorni. Dopo due giorni di pastiglie la febbre era sparita. Adesso sto bene. Ma può tornare? E se riparto per il Ghana?",
    referti: [["Goccia spessa e striscio sottile", "Plasmodium falciparum, forme ad anello; globuli rossi parassitati 1,8%", "negativo", "+"], ["Piastrine", "62.000/µl", "150.000-400.000", "+"], ["Emoglobina", "11,4 g/dl", "13-17", "+"], ["Bilirubina totale", "2,9 mg/dl", "sotto 1,2", "+"], ["Creatinina, glicemia e lattati", "Nella norma", ""], ["Emocolture", "Negative", "negative"], ["Striscio al terzo e al settimo giorno", "Negativo", "negativo"]],
    q1: ["Malaria da Plasmodium falciparum non complicata (meno del 2% di globuli rossi parassitati, nessun danno d'organo), guarita con la terapia", "Malaria grave, con interessamento del cervello", "Malaria da Plasmodium vivax, che può tornare dal fegato"],
    q2: ["È guarito: il falciparum non lascia forme dormienti nel fegato; emocromo di controllo; per i prossimi viaggi profilassi con i farmaci, repellenti e zanzariera, anche se è nato lì; qualsiasi febbre nei mesi dopo il rientro va controllata subito", "Primachina per eliminare le forme dormienti del fegato", "Nessuna profilassi in futuro: ormai è immune"],
    why: "Piastrine basse e bilirubina alta sono reperti abituali della malaria. Pochi globuli rossi parassitati, coscienza integra, rene e glicemia normali definiscono la forma non complicata. Il falciparum non lascia forme dormienti nel fegato: curato bene, non torna (a differenza di vivax e ovale, che chiedono la primachina). Un episodio non dà un'immunità duratura: la profilassi serve a ogni viaggio, e chi torna a trovare la famiglia è proprio chi la fa di meno."
  }
},
{
  id: "lyme", c: "malattie-infettive", cap: "Malattia di Lyme",
  nome: "Silvia Zanon", s: "f", eta: 44, segni: ["eritema-migrante"], espr: "neutro",
  motivo: "Ho una macchia rossa sulla coscia destra che da una settimana continua ad allargarsi: adesso è grande come un piatto, con il centro più chiaro. Non fa male e prude appena. Mi sento un po' stanca, come all'inizio di un'influenza.",
  sint: "Chiazza rossa ad anello sulla coscia destra, che si allarga da una settimana; lieve malessere",
  anam: [
    ["V", "Tre settimane fa ho fatto un'escursione nei boschi del Carso, in pantaloncini. La sera mi sono trovata una zecca attaccata proprio lì, sulla coscia: l'ho tolta con le pinzette il giorno dopo.", "Escursione nei boschi 3 settimane fa; morso di zecca nella stessa sede, tolta dopo circa 24 ore"],
    ["P", "La macchia è comparsa dieci giorni dopo il morso, piccola, e si allarga ogni giorno. Ho un po' di mal di testa e dolori ai muscoli; niente febbre.", "Comparsa 10 giorni dopo il morso, con crescita continua; lieve mal di testa e dolori muscolari; nessuna febbre"],
    ["Ha avuto palpitazioni, svenimenti, la bocca storta o dolori alle articolazioni?", "No, niente di tutto questo.", "Nessun sintomo del cuore, dei nervi o delle articolazioni"],
    ["R", "Sono sempre stata bene.", "Anamnesi negativa"],
    ["D", "Nessun farmaco. Allergie nessuna. Non sono incinta e non allatto.", "Nessuna terapia; nessuna allergia; non in gravidanza"]
  ],
  pv: { pa: "118/74", fc: 68, fr: 14, sat: 99, t: 36.9, kg: 61, cm: 167 },
  gen: "In buone condizioni generali; vigile e orientata.",
  eo: {
    "gambe-isp": "*Sulla coscia destra una chiazza ovale di 12 centimetri: il bordo è rosso e netto, il centro più chiaro, e in mezzo c'è il puntino scuro del morso. È calda, piana, non dolente.",
    "linfo-inguinali": "+Un linfonodo inguinale destro piccolo e un po' dolente.",
    facciale: "Mimica simmetrica: chiude bene gli occhi, gonfia le guance, mostra i denti.",
    cuore: "Toni validi e ritmici, 68 al minuto, nessun soffio.",
    meningei: "Nessuna rigidità nucale.",
    ginocchio: "Ginocchia asciutte e non dolenti.",
    "cute-isp": "Nessun'altra chiazza sul resto del corpo."
  },
  dx: ["Malattia di Lyme in fase precoce localizzata (eritema migrante)", "Micosi della pelle (tinea corporis)", "~Erisipela", "Reazione locale al morso di zecca", "Eritema fisso da farmaci"],
  es: ["+0Nessun esame: un eritema migrante tipico dopo un morso di zecca si cura subito, senza sierologia", "Sierologia per Borrelia prima di decidere la cura", "PCR per Borrelia nel sangue", "Biopsia della cute", "Esame micologico", "ECG, senza sintomi del cuore"],
  tx: ["Doxiciclina 100 mg due volte al giorno per 10-14 giorni, senza esporsi al sole; spiegarle i segni che devono farla tornare (palpitazioni o svenimenti, bocca storta, mal di testa forte, articolazioni gonfie) e come proteggersi dalle zecche", "Antimicotico in crema", "Cortisone in crema", "~Una sola compressa di doxiciclina"],
  why: "Una chiazza rossa che compare da 3 a 30 giorni dopo un morso di zecca nella stessa sede, si allarga ogni giorno fino a superare i 5 centimetri e schiarisce al centro è l'eritema migrante: il segno della fase precoce della malattia di Lyme, causata dalla spirocheta Borrelia burgdorferi, trasmessa dalla zecca Ixodes; in Italia soprattutto nel Nord-Est. In questa fase la diagnosi è clinica: gli anticorpi compaiono dopo settimane e una sierologia negativa non esclude niente, quindi aspettarla fa solo perdere tempo. Curata subito, la malattia si ferma; non curata, la Borrelia può diffondersi al cuore (blocco atrioventricolare), al sistema nervoso (paralisi del facciale, meningite) e alle articolazioni. La dose singola di doxiciclina è una profilassi dopo il morso, non una cura. La stessa zecca trasmette anche l'encefalite da zecche, per cui esiste il vaccino.",
  ctrl: {
    dopo: "tre settimane",
    dice: "Ho preso l'antibiotico per due settimane e la macchia è sparita. Poi, per scrupolo, ho fatto le analisi in un laboratorio privato: c'è scritto che gli anticorpi sono positivi. Devo rifare la cura?",
    referti: [["Visita di oggi", "Cute della coscia normale; nessuna chiazza nuova", ""], ["Sierologia per Borrelia: IgM", "Positive", "negative", "+"], ["Sierologia per Borrelia: IgG", "Debolmente positive", "negative", "+"], ["ECG", "Ritmo sinusale; conduzione fra atri e ventricoli normale", ""], ["Esame neurologico e delle articolazioni", "Nella norma", ""]],
    q1: ["Malattia di Lyme precoce guarita: gli anticorpi positivi sono la traccia dell'infezione e possono restare per anni", "Infezione ancora attiva, da curare di nuovo", "Malattia di Lyme cronica"],
    q2: ["Nessun'altra cura né altri prelievi: si guarda la persona, non gli anticorpi; tornare solo se compaiono sintomi; protezione dalle zecche, perché ci si può infettare di nuovo", "Un altro mese di antibiotico", "Ripetere la sierologia ogni mese finché diventa negativa"],
    why: "Dopo la cura gli anticorpi contro la Borrelia possono restare positivi per mesi o anni: non misurano l'attività dell'infezione e non vanno usati per controllare la guarigione, che si giudica dai sintomi. Ripetere gli antibiotici per una sierologia positiva in una persona che sta bene non ha basi. Gli anticorpi non proteggono da una nuova infezione: vestiti lunghi, repellenti e controllo della pelle dopo le escursioni restano necessari."
  }
},
{
  id: "endocardite", c: "malattie-infettive", cap: "Endocardite infettiva",
  nome: "Riccardo Basile", s: "m", eta: 41, segni: ["pallore", "sudore"], espr: "neutro",
  motivo: "Da un mese ho la febbre quasi tutte le sere, 37 e mezzo, 38, con sudate di notte. Sono stanco morto, ho perso quattro chili e non ho più appetito. Ho fatto due cicli di antibiotico: passa qualche giorno e poi torna.",
  sint: "Febbre serale da un mese con sudorazioni notturne, stanchezza e calo di 4 kg; due cicli di antibiotico senza guarigione",
  anam: [
    ["P", "Mi fanno male le articolazioni e la schiena. Sulle dita mi sono venuti dei noduli rossi che fanno male e durano qualche giorno. Il fiato è un po' più corto di prima.", "Dolori alle articolazioni e alla schiena; noduli dolenti e passeggeri ai polpastrelli; lieve affanno"],
    ["R", "Da ragazzo mi avevano detto che ho una valvola del cuore con due lembi invece di tre, ma non ho mai avuto problemi. Sei settimane fa mi hanno tolto un dente del giudizio che aveva un ascesso.", "Valvola aortica bicuspide nota; estrazione di un dente con ascesso 6 settimane fa"],
    ["D", "Ho preso l'amoxicillina per sei giorni, due volte: l'ultima una settimana fa. Allergie nessuna.", "Due cicli brevi di amoxicillina, l'ultimo finito una settimana fa; nessuna allergia"],
    ["S", "Faccio l'impiegato. Non uso droghe, e non le ho mai usate. Nessun tatuaggio recente.", "Nessun uso di droghe per vena"],
    ["V", "Nessun viaggio. In casa stanno tutti bene. Non bevo latte crudo.", "Nessun viaggio né contatto a rischio"]
  ],
  pv: { pa: "128/56", fc: 96, fr: 18, sat: 97, t: 37.9, kg: 70, cm: 176 },
  gen: "+Pallido, sudato, dall'aria stanca; vigile e orientato.",
  eo: {
    cuore: "*Soffio olosistolico 3/6 alla punta, irradiato verso l'ascella, che lui non sapeva di avere; toni frequenti.",
    "mani-isp": "*Sotto le unghie sottili strisce rosso-brune, come schegge; sui polpastrelli di due dita noduli rossi grandi come una lenticchia, dolenti; sul palmo qualche macchiolina rossa che non fa male.",
    occhi: "*Piccole petecchie sulle congiuntive, che sono pallide.",
    milza: "+Polo della milza palpabile sotto l'arcata, un po' dolente.",
    fondo: "+Una emorragia della retina con il centro chiaro.",
    faringe: "+Denti in cattive condizioni, con le gengive arrossate.",
    polmoni: "Murmure vescicolare normale; nessun rantolo.",
    edemi: "Nessun edema."
  },
  dx: ["Endocardite infettiva subacuta", "~Febbre reumatica", "Linfoma", "Tubercolosi", "Lupus eritematoso sistemico"],
  es: ["+Tre emocolture da prelievi diversi, prima di qualsiasi altro antibiotico", "+Ecocardiogramma, prima attraverso il torace e poi transesofageo", "+Emocromo, VES, PCR, creatinina ed esame delle urine", "+ECG", "Tampone faringeo e titolo anti-streptolisinico", "Un terzo ciclo di antibiotico per bocca, per vedere se passa", "TC dell'encefalo come primo esame"],
  tx: ["Ricovero: dopo le emocolture, antibiotici per vena ad alte dosi per 4-6 settimane, scelti sul germe; valutazione del cardiochirurgo se la valvola cede, se compare un ascesso o se le vegetazioni sono grandi; cura dei denti", "Amoxicillina per bocca per altri dieci giorni", "Cortisone per la febbre e i dolori", "~Antibiotico per vena per una settimana, poi a casa senza controlli"],
  why: "Una febbre che dura da settimane e torna appena si sospende l'antibiotico, in una persona con una valvola anomala e un'infezione dei denti recente, con un soffio nuovo: è un'endocardite fino a prova contraria. I batteri della bocca (streptococchi viridanti), entrati nel sangue, si sono fermati su una valvola e vi hanno formato vegetazioni che la danneggiano e mandano in giro emboli e immunocomplessi: da qui le emorragie a scheggia sotto le unghie, i noduli dolenti dei polpastrelli (di Osler), le macchie indolori dei palmi (di Janeway), le petecchie, le emorragie della retina e la milza ingrossata. La pressione con la minima bassa fa temere che anche la valvola aortica perda. La diagnosi poggia su due pilastri: emocolture ripetute prima dell'antibiotico (i cicli brevi dati alla cieca le rendono negative e ritardano tutto) ed ecocardiogramma. La cura è lunga, per vena, con antibiotici che uccidono i batteri.",
  ctrl: {
    dopo: "sei settimane",
    dice: "Ho fatto quattro settimane di flebo in ospedale e sono a casa da dieci giorni. Non ho più la febbre e ho ripreso due chili. Che cosa devo fare, adesso, per non ricascarci?",
    referti: [["Emocolture", "Tre su tre positive per Streptococcus sanguinis, sensibile alla penicillina", "negative", "+"], ["Ecocardiogramma transesofageo", "Vegetazione di 9 mm sulla valvola mitrale con insufficienza moderata; valvola aortica bicuspide con lieve insufficienza; nessun ascesso", "", "+"], ["PCR alla diagnosi", "9,8 mg/dl", "sotto 0,5", "+"], ["Esame delle urine", "Globuli rossi e proteine in tracce", "", "+"], ["Emocolture dopo 72 ore di terapia", "Negative", "negative"], ["Ecocardiogramma a fine cura", "Vegetazione ridotta a 4 mm; insufficienza mitralica invariata", "", "+"]],
    q1: ["Endocardite da streptococco della bocca sulla valvola mitrale, guarita con 4 settimane di antibiotico; resta un danno moderato della valvola", "Endocardite da stafilococco con ascesso", "Emocolture contaminate: non era un'endocardite"],
    q2: ["Controlli con il cardiologo ed ecocardiogrammi periodici, igiene della bocca e visite regolari dal dentista, profilassi antibiotica prima delle cure dentarie a rischio; tornare subito per qualsiasi febbre senza causa", "Antibiotico tutti i giorni per un anno", "Nessuna precauzione: non può tornare"],
    why: "Lo stesso germe in tutte le emocolture e una vegetazione all'ecocardiogramma sono i due criteri maggiori per la diagnosi. Gli streptococchi della bocca sensibili alla penicillina rispondono bene: emocolture negative in pochi giorni e quattro settimane di cura. Chi ha avuto un'endocardite è fra le persone a rischio più alto di riaverla: sono loro a dover fare la profilassi antibiotica prima delle procedure dentarie che fanno sanguinare, e una buona igiene della bocca conta ancora di più. Il danno della valvola va seguito nel tempo."
  }
},
{
  id: "sm", c: "neurologia-e-neurochirurgia", cap: "Sclerosi multipla e malattie della sostanza bianca",
  nome: "Beatrice Fiore", s: "f", eta: 29, espr: "ansia",
  motivo: "Da cinque giorni ho le gambe addormentate, dalla vita in giù: sento meno, come se avessi dei calzettoni. Mi sento anche le gambe pesanti, e devo correre in bagno, altrimenti non la tengo.",
  sint: "Sensibilità ridotta dalla vita in giù da 5 giorni, pesantezza alle gambe e urgenza di urinare",
  anam: [
    ["P", "È cominciato dai piedi ed è salito in due giorni fino all'ombelico. Quando piego il collo in avanti sento una scossa elettrica che scende lungo la schiena. Con il caldo, dopo la doccia, peggiora tutto.", "Salita dai piedi all'ombelico in 2 giorni; scossa lungo la schiena flettendo il collo (segno di Lhermitte); peggioramento con il caldo"],
    ["R", "Un anno e mezzo fa ho avuto un calo della vista all'occhio sinistro, con dolore quando muovevo l'occhio: è passato da solo in un mese, e non ho fatto altri esami.", "Episodio compatibile con una neurite ottica sinistra 18 mesi fa, passato da solo"],
    ["F", "Mia madre ha la tiroidite. Nessuna malattia neurologica in famiglia.", "Madre con tiroidite autoimmune"],
    ["D", "Prendo la pillola. Allergie nessuna.", "Pillola anticoncezionale; nessuna allergia"],
    ["S", "Faccio l'architetta. Fumo qualche sigaretta.", "Fumatrice occasionale"]
  ],
  pv: { pa: "116/72", fc: 74, fr: 14, sat: 99, t: 36.5, kg: 58, cm: 168 },
  gen: "In buone condizioni generali; cammina con le gambe un po' rigide. Vigile e orientata.",
  eo: {
    "sens-inf": "*Tatto e sensibilità alla puntura attenuati dai piedi fino all'ombelico, da entrambi i lati, con un confine netto; la vibrazione del diapason ai malleoli quasi non la sente.",
    "rot-inf": "*Riflessi rotulei e achillei molto vivaci da entrambi i lati, con qualche scossa di clono alla caviglia.",
    babinski: "*Riflesso cutaneo plantare in estensione da entrambi i lati.",
    pupille: "*Illuminando l'occhio sinistro subito dopo il destro, le pupille invece di restringersi si allargano: il nervo ottico sinistro conduce meno.",
    "forza-inf": "+Forza un po' scarsa nel flettere le anche (4 su 5), da entrambi i lati.",
    fondo: "+Papilla dell'occhio sinistro più pallida nella metà verso la tempia.",
    andatura: "+Cammina a piccoli passi, con le gambe rigide; Romberg positivo.",
    "forza-sup": "Forza e tono normali alle braccia."
  },
  dx: ["Sclerosi multipla (ricaduta con infiammazione del midollo)", "Compressione del midollo da ernia del disco", "~Sindrome di Guillain-Barré", "Carenza di vitamina B12", "Disturbo d'ansia"],
  es: ["+Risonanza magnetica dell'encefalo e del midollo con mezzo di contrasto, urgente", "+Rachicentesi con ricerca delle bande oligoclonali", "+Potenziali evocati visivi", "+Vitamina B12, ANA e anticorpi anti-acquaporina 4 e anti-MOG, per escludere altre cause", "TC dell'encefalo come unico esame", "Elettromiografia", "Elettroencefalogramma", "Radiografia della colonna"],
  tx: ["Invio urgente dal neurologo: per la ricaduta, metilprednisolone per vena ad alte dosi per 3-5 giorni; poi, confermata la diagnosi, una terapia che modifica il decorso, iniziata presto; vitamina D e smettere di fumare", "Antinfiammatori e fisioterapia per la schiena", "Cortisone a basse dosi per bocca per tutta la vita", "~Solo il cortisone per questa ricaduta, senza altre terapie dopo"],
  why: "Una giovane donna con un disturbo della sensibilità che sale fino a un livello netto sul tronco, riflessi vivaci, Babinski e urgenza di urinare ha una lesione del midollo spinale. Un anno e mezzo fa ha avuto una neurite ottica, di cui restano i segni (la pupilla che risponde meno, la papilla pallida). Due episodi in sedi diverse del sistema nervoso centrale, in tempi diversi: è la definizione della sclerosi multipla, malattia infiammatoria che distrugge la mielina. La scossa lungo la schiena flettendo il collo e il peggioramento con il caldo sono tipici. La risonanza cerca lesioni sparse nello spazio e nel tempo; le bande oligoclonali nel liquor sostengono la diagnosi. Il cortisone ad alte dosi accorcia la ricaduta, ma non cambia il futuro: quello lo cambiano le terapie che modificano il decorso, tanto più efficaci quanto prima si comincia.",
  ctrl: {
    dopo: "un mese", espr: "neutro",
    dice: "Dopo le flebo di cortisone le gambe sono tornate quasi normali. La neurologa mi ha detto la diagnosi e vuole cominciare subito una cura. Io sto bene: non posso aspettare?",
    referti: [["Risonanza dell'encefalo", "Nove lesioni della sostanza bianca attorno ai ventricoli, sotto la corteccia e nel cervelletto; due prendono il contrasto", "", "+"], ["Risonanza del midollo", "Lesione fra D8 e D9 che prende il contrasto; una seconda lesione cervicale, vecchia", "", "+"], ["Liquor", "Bande oligoclonali presenti solo nel liquor; 8 cellule/µl", "assenti", "+"], ["Potenziali evocati visivi", "Risposta in ritardo a sinistra", "", "+"], ["Anti-acquaporina 4 e anti-MOG", "Negativi", "negativi"], ["Vitamina B12", "Nella norma", ""]],
    q1: ["Sclerosi multipla a ricadute e remissioni: lesioni in più sedi, alcune recenti e altre vecchie, con bande oligoclonali", "Neuromielite ottica", "Risonanza normale per l'età"],
    q2: ["Cominciare presto la terapia che modifica il decorso, scelta con la neurologa, parlando anche di gravidanza e contraccezione: stare bene adesso non vuol dire che la malattia sia ferma", "Aspettare la prossima ricaduta", "Cortisone per bocca tutti i mesi"],
    why: "Lesioni in sedi tipiche, alcune che prendono il contrasto (recenti) e altre no (vecchie), dimostrano che la malattia è sparsa nello spazio e nel tempo; le bande oligoclonali indicano che gli anticorpi sono prodotti dentro il sistema nervoso. La malattia lavora anche quando non dà sintomi: ogni nuova lesione toglie riserva. Per questo la terapia si comincia subito, e sempre più spesso con i farmaci più efficaci. Molte terapie vanno scelte tenendo conto di una futura gravidanza."
  }
},
{
  id: "miastenia", c: "neurologia-e-neurochirurgia", cap: "Disturbi della trasmissione neuromuscolare",
  nome: "Angela Morelli", s: "f", eta: 36, segni: ["ptosi"], espr: "neutro",
  motivo: "Da due mesi, la sera, mi si chiude la palpebra destra e vedo doppio, soprattutto quando guido o guardo la televisione. La mattina sto bene. Negli ultimi giorni faccio fatica anche a finire di masticare la bistecca.",
  sint: "Palpebra destra che cade e visione doppia, la sera, da 2 mesi; fatica a masticare",
  anam: [
    ["P", "Peggiora con il passare della giornata, e se mi riposo migliora. A volte la voce diventa nasale se parlo a lungo. Mi stanco a tenere le braccia alzate per asciugarmi i capelli. Il respiro va bene e il cibo non mi va di traverso.", "Sintomi che cambiano: peggiori la sera e con l'uso, migliorati dal riposo; voce nasale; braccia che si stancano; nessun disturbo del respiro né della deglutizione"],
    ["R", "Ho la tiroidite di Hashimoto.", "Tiroidite autoimmune"],
    ["D", "Levotiroxina. La settimana scorsa ho preso un antibiotico per la cistite, la ciprofloxacina, e in quei giorni stavo peggio. Allergie nessuna.", "Levotiroxina; peggioramento durante un ciclo di ciprofloxacina; nessuna allergia"],
    ["F", "Niente di particolare.", "Familiarità negativa"],
    ["G", "Ciclo regolare. Vorrei un figlio, l'anno prossimo.", "Cicli regolari; desiderio di gravidanza"]
  ],
  pv: { pa: "118/74", fc: 72, fr: 14, sat: 99, t: 36.5, kg: 60, cm: 165 },
  gen: "In buone condizioni generali; la palpebra destra è più bassa della sinistra. Vigile e orientata.",
  eo: {
    viso: "*La palpebra destra copre metà della pupilla; se guarda verso l'alto per un minuto scende ancora, e comincia a cadere anche la sinistra. Dopo due minuti a occhi chiusi con del ghiaccio sopra, la palpebra risale.",
    motilita: "*Dopo qualche secondo di sguardo verso sinistra compare la visione doppia; i movimenti degli occhi si esauriscono, senza seguire il territorio di un solo nervo.",
    "forza-sup": "*Forza normale al primo tentativo; dopo venti sollevamenti delle braccia la forza delle spalle cala nettamente, e torna dopo due minuti di riposo.",
    facciale: "+Chiude gli occhi con poca forza; sorride con le labbra tese in orizzontale.",
    linguaggio: "+Dopo aver contato fino a cinquanta la voce diventa nasale.",
    pupille: "Pupille uguali, che reagiscono bene alla luce.",
    "rot-sup": "Riflessi normali e simmetrici.",
    "sens-sup": "Sensibilità normale."
  },
  dx: ["Miastenia gravis", "Paralisi del terzo nervo cranico", "~Sindrome di Lambert-Eaton", "Sclerosi multipla", "Stanchezza da ipotiroidismo"],
  es: ["+Anticorpi anti-recettore dell'acetilcolina (e anti-MuSK se sono negativi)", "+Elettromiografia con stimolazione ripetitiva o di singola fibra", "+TC del torace per cercare un timoma", "+TSH", "Risonanza magnetica dell'encefalo come unico esame", "Rachicentesi", "CPK come unico esame", "Elettroencefalogramma"],
  tx: ["Invio rapido dal neurologo: piridostigmina per i sintomi, cortisone e immunosoppressori se non basta, valutazione per togliere il timo; darle l'elenco dei farmaci da evitare e spiegarle quando correre in pronto soccorso (fatica a respirare o a deglutire)", "Vitamine e riposo", "Aumentare la levotiroxina", "~Solo piridostigmina al bisogno, senza altri accertamenti"],
  why: "Una debolezza che cambia nel corso della giornata, peggiora usando i muscoli e migliora con il riposo, e che comincia dagli occhi (palpebra che cade, visione doppia) per poi prendere masticazione, voce e spalle, con pupille, riflessi e sensibilità normali: è la miastenia gravis. Autoanticorpi contro il recettore dell'acetilcolina riducono la trasmissione fra nervo e muscolo. I segni si cercano stancando i muscoli: lo sguardo in alto, i sollevamenti ripetuti, il contare a voce alta; il freddo migliora la trasmissione, e per questo il ghiaccio fa risalire la palpebra. Il timo è coinvolto: c'è un timoma in un caso su dieci, per cui la TC del torace si fa sempre. Molti farmaci peggiorano la malattia: fluorochinoloni, aminoglicosidi, macrolidi, magnesio, beta-bloccanti. Il pericolo è la crisi miastenica, con debolezza dei muscoli del respiro e della deglutizione.",
  ctrl: {
    dopo: "un mese",
    dice: "Con la piridostigmina la palpebra sta su quasi tutto il giorno e mastico senza problemi. Mi hanno parlato di un intervento al torace: ma se nel timo non c'è un tumore, perché toglierlo?",
    referti: [["Anticorpi anti-recettore dell'acetilcolina", "12,4 nmol/l", "sotto 0,5", "+"], ["Stimolazione ripetitiva a 3 Hz", "La risposta del muscolo cala del 22%", "meno del 10%", "+"], ["TC del torace", "Timo ingrandito, senza masse: iperplasia; nessun timoma", "", "+"], ["TSH", "2,4 mUI/l", "0,4-4"], ["Prove di funzionalità respiratoria", "Capacità vitale normale", ""]],
    q1: ["Miastenia gravis generalizzata con anticorpi anti-recettore dell'acetilcolina e timo ingrandito, senza timoma", "Sindrome di Lambert-Eaton legata a un tumore", "Esami normali: è stanchezza"],
    q2: ["Togliere il timo è consigliato anche senza timoma (nelle persone giovani con questi anticorpi migliora il decorso negli anni); piridostigmina e, se serve, cortisone; programmare la gravidanza a malattia stabile", "Nessun intervento: il timo si toglie solo se c'è un tumore", "Sospendere la piridostigmina: ormai sta bene"],
    why: "Anticorpi positivi e una risposta che cala alla stimolazione ripetitiva confermano la diagnosi. Nelle forme generalizzate con anticorpi anti-recettore dell'acetilcolina, togliere il timo migliora i sintomi e riduce il bisogno di cortisone negli anni successivi, anche senza timoma. La piridostigmina cura i sintomi, non la malattia. La gravidanza è possibile, meglio se programmata quando la malattia è stabile; il neonato può avere una debolezza passeggera per gli anticorpi della madre."
  }
},
{
  id: "guillain-barre", c: "neurologia-e-neurochirurgia", cap: "Neuropatie periferiche ed elettroneurografia",
  nome: "Filippo Carbone", s: "m", eta: 47, espr: "ansia",
  motivo: "Quattro giorni fa ho cominciato a sentire formicolii ai piedi. Poi le gambe sono diventate deboli: ieri facevo fatica a fare le scale, stamattina per alzarmi dalla sedia ho dovuto farmi aiutare. Adesso formicolano anche le mani.",
  sint: "Formicolii ai piedi seguiti da debolezza delle gambe in rapida salita da 4 giorni; ora formicolii anche alle mani",
  anam: [
    ["P", "Sale di giorno in giorno. Ho un dolore sordo alla schiena e alle cosce. La pipì la faccio normalmente. Da stamattina, quando bevo, mi sembra di fare un po' di fatica.", "Peggioramento che sale in 4 giorni; dolore alla schiena e alle cosce; urina normalmente; iniziale fatica a deglutire"],
    ["R", "Due settimane fa ho avuto tre giorni di diarrea con la febbre, dopo una grigliata con del pollo poco cotto. Per il resto sto bene.", "Gastroenterite con febbre 2 settimane fa, dopo pollo poco cotto"],
    ["D", "Nessun farmaco. Nessun vaccino di recente. Allergie nessuna.", "Nessuna terapia né vaccinazione recente; nessuna allergia"],
    ["S", "Faccio l'idraulico. Non bevo, non fumo.", "Niente alcol né fumo"],
    ["V", "Nessun viaggio. Nessun morso di zecca. Non ho mangiato conserve fatte in casa.", "Nessun viaggio, morso di zecca né conserve casalinghe"]
  ],
  pv: { pa: "148/92", fc: 108, fr: 20, sat: 97, t: 36.6, kg: 82, cm: 177 },
  gen: "+Entra sostenuto dalla moglie, con le gambe che cedono; è spaventato. Vigile e orientato.",
  eo: {
    "rot-inf": "*Riflessi rotulei e achillei assenti da entrambi i lati.",
    "forza-inf": "*Gambe molto deboli, allo stesso modo dai due lati: non solleva i talloni dal lettino contro una lieve resistenza (3 su 5 alle cosce, 2 su 5 ai piedi); non si alza dalla sedia da solo.",
    "rot-sup": "*Riflessi bicipitale e tricipitale assenti da entrambi i lati.",
    "forza-sup": "+Stretta delle mani debole (4 su 5), da entrambi i lati.",
    "sens-inf": "+Vibrazione del diapason sentita meno alle dita dei piedi; il tatto è quasi normale, e non c'è un livello sul tronco.",
    facciale: "+Chiude gli occhi con poca forza, da entrambi i lati; sorriso debole.",
    "torace-isp": "+Respiro un po' frequente e superficiale; con un solo respiro conta fino a 18.",
    babinski: "Riflesso cutaneo plantare in flessione da entrambi i lati.",
    vescica: "Nessun globo vescicale."
  },
  dx: ["Sindrome di Guillain-Barré", "Compressione acuta del midollo spinale", "~Miastenia gravis", "Botulismo", "Ictus del tronco encefalico"],
  es: ["+Misura della capacità vitale al letto, ripetuta", "+Rachicentesi: liquor con molte proteine e poche cellule", "+Elettroneurografia", "+ECG e monitoraggio di polso e pressione", "TC dell'encefalo come unico esame", "Elettroencefalogramma", "CPK come unico esame", "Radiografia della colonna lombare"],
  tx: ["Chiamare il 112: ricovero urgente dove ci sia una terapia intensiva, con controllo del respiro, del cuore e della pressione; immunoglobuline per vena per 5 giorni, oppure plasmaferesi; prevenzione della trombosi", "Cortisone ad alte dosi", "Vitamine del gruppo B e fisioterapia a casa", "~Rimandarlo a casa e rivederlo fra due giorni"],
  why: "Una debolezza uguale dai due lati che sale dalle gambe in pochi giorni, con riflessi aboliti, formicolii e poca perdita di sensibilità, due settimane dopo una gastroenterite: è la sindrome di Guillain-Barré, una polineuropatia acuta in cui il sistema immunitario, attivato dall'infezione (spesso da Campylobacter jejuni, tipico del pollo poco cotto), aggredisce la mielina o gli assoni dei nervi periferici. Mancano il livello sensitivo e il Babinski, che indicherebbero il midollo. Il pericolo è doppio: la paralisi dei muscoli del respiro, che può arrivare in poche ore (fatica a deglutire, debolezza del volto e conta breve sono segnali d'allarme), e l'instabilità del sistema autonomo, con aritmie e sbalzi di pressione. Per questo va ricoverato subito, anche se cammina ancora. Nel liquor le proteine sono alte con poche cellule, ma nella prima settimana può essere normale. Immunoglobuline e plasmaferesi si equivalgono; il cortisone non serve.",
  ctrl: {
    dopo: "sei settimane",
    dice: "Sono stato dodici giorni in ospedale, tre in terapia intensiva ma senza il tubo. Adesso cammino con il deambulatore e faccio fisioterapia tutti i giorni. Tornerò come prima?",
    referti: [["Capacità vitale all'arrivo", "62% del valore atteso, scesa al 48% il giorno dopo", "oltre 80%", "+"], ["Liquor", "Proteine 142 mg/dl; 2 cellule/µl", "15-45; meno di 5", "+"], ["Elettroneurografia", "Conduzione rallentata con blocchi e onde F assenti: neuropatia che colpisce la mielina", "", "+"], ["Coprocoltura", "Campylobacter jejuni", "negativa", "+"], ["Visita di oggi", "Forza 4 su 5 alle gambe; riflessi ancora assenti; respiro normale", "", "+"]],
    q1: ["Guillain-Barré nella forma che colpisce la mielina, dopo un'infezione da Campylobacter, con interessamento del respiro, ora in recupero", "Poliomielite", "Compressione del midollo spinale"],
    q2: ["Proseguire la riabilitazione: il recupero continua per mesi e la maggior parte delle persone torna a camminare da sola; curare il dolore e l'umore; nessuna terapia di mantenimento", "Immunoglobuline ogni mese per tutta la vita", "Riposo assoluto finché tornano i riflessi"],
    why: "Proteine alte con poche cellule nel liquor (dissociazione albumino-citologica) e una conduzione rallentata con blocchi confermano la forma che colpisce la mielina. La malattia ha un solo episodio: tocca il punto più basso entro quattro settimane, poi si recupera in mesi, e circa otto persone su dieci tornano a camminare senza aiuto entro sei mesi. I riflessi sono gli ultimi a tornare. Se la debolezza ricominciasse a peggiorare dopo due mesi, si penserebbe a una forma cronica."
  }
},
{
  id: "anoressia", c: "psichiatria", cap: "Anoressia nervosa",
  nome: "Giada Santoro", s: "f", eta: 19, look: { capelli: "lunghi" }, segni: ["magro", "pallore"], espr: "neutro",
  motivo: "Io sto bene. È mia madre che mi ha obbligata a venire, perché dice che sono troppo magra. L'unica cosa è che ho sempre freddo e non mi viene più il ciclo.",
  sint: "Calo di peso importante, negato dalla paziente; intolleranza al freddo e ciclo assente",
  anam: [
    ["P", "In un anno ho perso quindici chili, ma ne dovrei perdere ancora un paio: ho le cosce grosse. Mangio sano: verdure, yogurt magro, niente pasta né dolci. Conto le calorie con un'applicazione. Corro un'ora tutti i giorni, anche se piove.", "Calo di 15 kg in un anno, vissuto come insufficiente; dieta molto ristretta con conta delle calorie; esercizio fisico quotidiano e rigido"],
    ["Le capita di abbuffarsi, di vomitare o di usare lassativi?", "No, mai. Non perdo mai il controllo.", "Nega abbuffate, vomito e lassativi: forma restrittiva"],
    ["G", "Il ciclo non mi viene da otto mesi. Non prendo la pillola.", "Ciclo assente da 8 mesi"],
    ["Come va l'umore? Ha mai pensato di farsi del male?", "Sono nervosa e penso sempre al cibo. Mi sento in colpa se mangio una cosa in più. Farmi del male no, mai.", "Pensiero occupato dal cibo, senso di colpa dopo i pasti; nessuna idea di suicidio"],
    ["S", "Studio giurisprudenza, primo anno, con tutti trenta. Vivo con i miei.", "Studentessa con risultati molto alti; vive in famiglia"],
    ["D", "Nessun farmaco. Allergie nessuna.", "Nessuna terapia; nessuna allergia"]
  ],
  pv: { pa: "86/54", fc: 46, fr: 12, sat: 99, t: 35.8, kg: 43, cm: 167 },
  gen: "+Molto magra, vestita a strati nonostante il caldo; pallida, con le mani fredde. Vigile e orientata, risponde a monosillabi.",
  eo: {
    mentale: "*Dice di essere grassa pur essendo molto sottopeso, ha una paura intensa di ingrassare e non riconosce di essere malata. Pensiero rigido, tutto sul cibo e sul peso; nessun delirio di altro tipo, nessuna allucinazione, nessuna idea di suicidio.",
    "cute-isp": "*Cute secca e fredda, giallastra sui palmi; peluria sottile e fitta sulla schiena e sugli avambracci (lanugo); mani e piedi bluastri.",
    polso: "*Polso lento, 46 al minuto, ritmico.",
    "addome-isp": "+Addome incavato, con coste e ossa del bacino sporgenti.",
    edemi: "+Lieve edema alle caviglie.",
    faringe: "Denti con lo smalto integro; ghiandole parotidi non ingrossate.",
    "mani-isp": "Nessun callo sulle nocche.",
    tiroide: "Tiroide nella norma."
  },
  dx: ["Anoressia nervosa di tipo restrittivo", "Ipertiroidismo", "~Bulimia nervosa", "Malattia celiaca", "Depressione maggiore"],
  es: ["+Sodio, potassio, fosforo, magnesio, glicemia, creatinina, emocromo e transaminasi", "+ECG", "+TSH", "TC dell'encefalo", "Gastroscopia", "Dosaggio della leptina", "Risonanza dell'ipofisi come primo esame"],
  tx: ["Con la pressione sotto 90/60 e un indice di massa corporea vicino a 15 serve una valutazione urgente per il ricovero in un centro per i disturbi dell'alimentazione: rialimentazione graduale con controllo di fosforo e potassio, psicoterapia che coinvolge la famiglia; costruire un'alleanza, senza scontri sul peso", "Un antidepressivo come unica cura", "Integratori e una dieta da 3.000 calorie da domani", "~Dirle che deve mangiare di più e rivederla fra tre mesi"],
  why: "Una ragazza che ha perso quindici chili, restringe l'alimentazione, fa esercizio in modo rigido, ha una paura intensa di ingrassare e si vede grassa pur essendo molto sottopeso: sono i tre criteri dell'anoressia nervosa (restrizione con peso basso, paura di ingrassare, immagine del corpo alterata). La scomparsa del ciclo non è più richiesta per la diagnosi, ma è frequente. Il corpo risparmia: polso lento, pressione e temperatura basse, lanugo, estremità bluastre. Non vomita: smalto dei denti, parotidi e nocche sono normali. Non riconoscersi malata fa parte del disturbo. È la malattia psichiatrica con la mortalità più alta, per le complicanze del cuore e per il suicidio: elettroliti ed ECG servono a misurare il rischio. Qui la pressione sotto 90/60 è già un criterio di ricovero. Rialimentare in fretta è pericoloso: fosforo e potassio crollano (sindrome da rialimentazione). I farmaci da soli non curano.",
  ctrl: {
    dopo: "tre settimane", espr: "neutro",
    dice: "Sono stata ricoverata due settimane. Non volevo, ma lì almeno nessuno mi urlava addosso. Ho preso un chilo e mezzo e mi fa paura. Però ho capito che il cuore stava rischiando.",
    referti: [["Potassio", "3,1 mEq/l", "3,5-5", "+"], ["Fosforo", "2,6 mg/dl", "2,5-4,5"], ["Glicemia", "62 mg/dl", "70-99", "+"], ["Globuli bianchi", "2.900/µl", "4.000-10.000", "+"], ["ECG", "Ritmo sinusale lento, 44 al minuto; QT corretto 468 ms", "sotto 460 ms", "+"], ["TSH e FT3", "TSH normale, FT3 bassa", "", "+"], ["Fosforo al terzo giorno di rialimentazione", "1,9 mg/dl, corretto con un supplemento", "2,5-4,5", "+"]],
    q1: ["Effetti della denutrizione: potassio e glicemia bassi, pochi globuli bianchi, polso lento con QT lungo, FT3 bassa per adattamento; il fosforo è sceso quando ha ripreso a mangiare", "Ipotiroidismo da curare con la levotiroxina", "Esami normali"],
    q2: ["Continuare il percorso nel centro specializzato, con pasti assistiti, psicoterapia e controlli di peso, elettroliti ed ECG; riconoscere la sua fatica e il passo che ha fatto", "Chiudere il percorso: ha già ripreso peso", "Levotiroxina per alzare la FT3 e accelerare il metabolismo"],
    why: "Le alterazioni degli esami sono conseguenze della denutrizione e rientrano con la ripresa del peso. La FT3 bassa con il TSH normale è un adattamento per risparmiare energia: dare ormone tiroideo sarebbe dannoso. Il QT lungo con il potassio basso espone ad aritmie. Il calo del fosforo nei primi giorni di rialimentazione è il centro della sindrome da rialimentazione: per questo si riparte piano, con controlli quotidiani. La guarigione chiede mesi o anni: l'alleanza con la paziente conta quanto il peso."
  }
},
{
  id: "bipolare", c: "psichiatria", cap: "Disturbo bipolare",
  nome: "Michele Ferrero", s: "m", eta: 34, espr: "sorriso",
  motivo: "Io sto benissimo, anzi: non sono mai stato così bene! È mia moglie che è preoccupata, ma è lei che non capisce. Dormo due ore per notte e sono pieno di energia: sto per aprire tre ristoranti, ho già versato le caparre.",
  sint: "Accompagnato dalla moglie: da 10 giorni dorme 2 ore per notte, è euforico, parla senza sosta e fa spese e progetti grandiosi",
  anam: [
    ["Signora, che cosa ha notato in questi giorni?", "(Risponde la moglie.) Da dieci giorni non dorme, parla senza fermarsi e salta da un discorso all'altro. Ha speso ventimila euro in una settimana, lui che è sempre stato prudente. Si arrabbia se lo contraddico. Ieri guidava a centosessanta all'ora.", "Dalla moglie: da 10 giorni insonnia senza stanchezza, parola inarrestabile, spese per 20.000 euro, irritabilità, guida pericolosa"],
    ["R", "Due anni fa ho avuto un periodo nero: tre mesi a letto. Un mese fa mi sentivo di nuovo giù e mi hanno dato un antidepressivo, la venlafaxina: funziona alla grande!", "Episodio depressivo 2 anni fa; venlafaxina iniziata un mese fa per un nuovo episodio depressivo"],
    ["F", "Mio zio era uno che faceva follie e poi spariva per mesi: lo hanno ricoverato più volte.", "Zio con probabile disturbo bipolare"],
    ["S", "Sono geometra. In questi giorni bevo di più, per festeggiare. Droghe no.", "Aumento dell'alcol; nega l'uso di sostanze"],
    ["D", "Solo la venlafaxina. Allergie nessuna.", "Venlafaxina; nessuna allergia"]
  ],
  pv: { pa: "138/86", fc: 96, fr: 16, sat: 99, t: 36.6, kg: 76, cm: 179 },
  gen: "+Entra a passo svelto, vestito in modo vistoso; non sta seduto, gesticola e parla a voce alta. Vigile e orientato.",
  eo: {
    mentale: "*Umore euforico, che diventa irritabile se lo si contraddice. Idee di grandezza sui suoi affari, attenzione che salta da una cosa all'altra, nessuna coscienza di malattia. Nessuna allucinazione; nessuna idea di suicidio.",
    linguaggio: "*Parla in fretta e senza pause, ed è difficile interromperlo; passa da un argomento all'altro seguendo le assonanze delle parole (fuga delle idee).",
    polso: "+Polso un po' frequente, ritmico.",
    pupille: "Pupille uguali, di diametro normale, che reagiscono alla luce.",
    tiroide: "Tiroide non ingrandita.",
    tremore: "Nessun tremore.",
    "rot-inf": "Riflessi normali e simmetrici."
  },
  dx: ["Episodio maniacale (disturbo bipolare di tipo I), favorito dall'antidepressivo", "Intossicazione da cocaina o anfetamine", "~Episodio ipomaniacale", "Ipertiroidismo", "Disturbo di personalità"],
  es: ["+Esame tossicologico delle urine", "+TSH, emocromo, elettroliti, creatinina e calcemia", "+ECG", "TC dell'encefalo in tutti i casi", "Elettroencefalogramma", "Dosaggio della dopamina", "Test psicologici proiettivi come primo passo"],
  tx: ["Sospendere l'antidepressivo e inviarlo oggi stesso allo psichiatra: stabilizzatore dell'umore (litio o valproato) e un antipsicotico; proteggerlo da spese e guida con l'aiuto della famiglia; se rifiuta le cure e ci sono le condizioni, ricovero anche obbligatorio", "Aumentare l'antidepressivo", "~Una benzodiazepina per dormire, e basta", "Nessuna cura: è un periodo di entusiasmo"],
  why: "Umore euforico o irritabile per almeno una settimana, con poco bisogno di sonno senza stanchezza, parola accelerata, fuga delle idee, grandiosità, distraibilità e comportamenti a rischio (spese, guida), tali da compromettere la vita o da chiedere un ricovero: è un episodio maniacale, che basta per la diagnosi di disturbo bipolare di tipo I. Nell'ipomania i sintomi sono gli stessi, ma più lievi e senza un danno grave. Qui la storia è tipica: un episodio depressivo, un familiare malato e un antidepressivo dato senza stabilizzatore, che può far virare l'umore verso la mania. Prima si escludono sostanze e tiroide. Il litio resta il farmaco di riferimento, anche perché riduce il rischio di suicidio; gli esami servono anche prima di iniziarlo. Non riconoscersi malati è la regola: la famiglia va coinvolta.",
  ctrl: {
    dopo: "un mese", espr: "triste",
    dice: "Sono stato ricoverato due settimane. Adesso dormo e ragiono. Mi vergogno di quello che ho combinato: i soldi, le cose dette a mia moglie… Il litio lo devo prendere per sempre?",
    referti: [["Esame tossicologico delle urine", "Negativo", "negativo"], ["TSH", "1,9 mUI/l", "0,4-4"], ["Creatinina e calcio prima del litio", "Nella norma", ""], ["ECG", "Nella norma", ""], ["Litio nel sangue dopo 2 settimane", "0,7 mEq/l", "0,6-1,0 in fase acuta"], ["Scala per la mania (YMRS)", "Da 34 a 8 punti", "sotto 12"]],
    q1: ["Mania non dovuta a sostanze né alla tiroide, rientrata con il litio a una concentrazione efficace", "Litio a livelli tossici", "Psicosi da cocaina"],
    q2: ["Continuare il litio a lungo, con litio nel sangue, creatinina, TSH e calcio ogni 6 mesi; attenzione a disidratazione, FANS e diuretici; insegnare a lui e alla moglie i primi segni di ricaduta; sorvegliare l'umore, perché dopo la mania il rischio di depressione è alto", "Sospendere il litio appena sta bene", "Riprendere l'antidepressivo da solo, per la vergogna"],
    why: "Con sostanze e tiroide escluse, la diagnosi è confermata. Il litio ha una finestra stretta: sotto 0,6 non protegge, sopra 1,2 compaiono i primi effetti tossici; rene, tiroide e paratiroidi vanno controllati nel tempo. Disidratazione, FANS, ACE-inibitori e diuretici ne alzano i livelli. Il disturbo bipolare ricade spesso: la terapia è di lunga durata e riduce anche il rischio di suicidio. La fase che segue la mania, con la vergogna e le conseguenze da affrontare, è quella in cui il rischio di depressione è più alto."
  }
},
{
  id: "astinenza", c: "psichiatria", cap: "Delirium e delirium tremens",
  nome: "Ivano Pace", s: "m", eta: 52, look: { barba: "corta" }, segni: ["tremore", "sudore", "spider"], espr: "ansia",
  motivo: "Da ieri tremo tutto, sudo e ho il cuore in gola. Stanotte non ho chiuso occhio, e a un certo punto mi è sembrato di vedere degli insetti che camminavano sul muro. Ho paura di impazzire.",
  sint: "Tremori, sudorazione, cardiopalmo e insonnia da ieri; un episodio di allucinazioni visive stanotte",
  anam: [
    ["S", "Bevo da vent'anni: un litro e mezzo di vino al giorno, più qualche grappa. Tre giorni fa ho deciso di smettere di colpo, per mia figlia. Da allora nemmeno un goccio.", "Circa 15 unità alcoliche al giorno da 20 anni; sospensione brusca 3 giorni fa"],
    ["P", "Ieri mattina tremavano solo le mani. Oggi tremo tutto, ho la nausea e mi dà fastidio la luce. Gli insetti lo so che non c'erano, però li vedevo.", "Tremore in peggioramento, nausea, fastidio per la luce; allucinazioni visive riconosciute come non reali"],
    ["R", "Due anni fa, un'altra volta che avevo smesso, ho avuto una crisi con le convulsioni. Mi hanno detto che ho il fegato ingrossato.", "Una crisi convulsiva da astinenza 2 anni fa; malattia del fegato da alcol"],
    ["Mangia regolarmente? Ha battuto la testa di recente?", "Mangio poco e male, da mesi. La testa non l'ho battuta.", "Alimentazione scarsa da mesi; nessun trauma cranico"],
    ["D", "Nessun farmaco. Allergie nessuna.", "Nessuna terapia; nessuna allergia"]
  ],
  pv: { pa: "168/102", fc: 124, fr: 22, sat: 97, t: 37.8, kg: 70, cm: 175 },
  gen: "+Agitato, sudato, trema e si guarda attorno spaventato; vigile, sa che giorno è e dove si trova.",
  eo: {
    tremore: "*Tremore grossolano delle mani tese, che prende anche la lingua e le palpebre.",
    mentale: "*Ansioso e in allarme, sobbalza ai rumori; orientato nel tempo e nello spazio; racconta allucinazioni visive notturne che riconosce come non reali; l'attenzione regge.",
    "cute-isp": "+Cute calda e molto sudata; piccoli angiomi a forma di ragno sul torace; palmi arrossati.",
    pupille: "+Pupille dilatate, che reagiscono alla luce.",
    fegato: "+Fegato palpabile 3 cm sotto l'arcata, duro, a margine smusso.",
    "rot-inf": "+Riflessi vivaci da entrambi i lati.",
    motilita: "Movimenti degli occhi completi; nessun nistagmo.",
    andatura: "Cammina senza sbandare."
  },
  dx: ["Sindrome da astinenza alcolica grave, con rischio di delirium tremens", "Attacco di panico", "~Delirium tremens già conclamato", "Ipertiroidismo", "Encefalopatia di Wernicke"],
  es: ["+Glicemia, sodio, potassio, magnesio e fosforo", "+Emocromo, transaminasi, gamma-GT, INR e creatinina", "+ECG", "+Punteggio della scala CIWA-Ar, ripetuto", "TC dell'encefalo in tutti i casi", "Elettroencefalogramma", "Alcolemia come condizione per curarlo"],
  tx: ["Invio in pronto soccorso: benzodiazepine (diazepam o lorazepam) a dosi guidate dai sintomi, tiamina per vena prima di qualsiasi soluzione con zucchero, liquidi, magnesio e potassio; poi presa in carico dal servizio per le dipendenze", "Un bicchiere di vino per calmare i sintomi", "Soluzione glucosata e a casa", "~Un antipsicotico (aloperidolo) da solo"],
  why: "Chi beve molto da anni ha il cervello adattato all'alcol: il GABA, che frena, lavora meno, e il glutammato, che accelera, di più. Togliendo l'alcol di colpo resta un sistema nervoso senza freni: tremore dopo 6-36 ore, poi sudore, polso e pressione alti, insonnia, allucinazioni (di cui all'inizio il paziente riconosce l'irrealtà) e convulsioni. Dopo 2-5 giorni può comparire il delirium tremens, con confusione, disorientamento, allucinazioni vissute come vere e febbre: non curato, uccide circa una persona su cinque. Qui siamo al terzo giorno, con una crisi convulsiva in passato: il rischio è alto. Le benzodiazepine sostituiscono l'effetto dell'alcol sul GABA e sono il farmaco di prima scelta, a differenza del delirium da altre cause. L'aloperidolo da solo facilita le convulsioni. La tiamina va data prima del glucosio: in chi è denutrito lo zucchero consuma l'ultima tiamina e può scatenare l'encefalopatia di Wernicke.",
  ctrl: {
    dopo: "tre settimane",
    dice: "Mi hanno tenuto in ospedale una settimana. Non bevo da ventiquattro giorni. Vado al servizio per le dipendenze due volte a settimana. La notte, però, dormo ancora male.",
    referti: [["Magnesio", "1,2 mg/dl", "1,7-2,4", "+"], ["Potassio", "3,2 mEq/l", "3,5-5", "+"], ["Gamma-GT", "412 U/l", "sotto 55", "+"], ["AST e ALT", "148 e 62 U/l", "sotto 40", "+"], ["MCV (volume dei globuli rossi)", "104 fl", "80-100", "+"], ["Piastrine", "118.000/µl", "150.000-400.000", "+"], ["Punteggio CIWA-Ar", "Da 22 all'arrivo a 4 al quinto giorno", "sotto 8"]],
    q1: ["Segni del danno da alcol: magnesio e potassio bassi, AST doppia della ALT, gamma-GT alta, globuli rossi grandi e piastrine basse; astinenza superata", "Epatite virale acuta", "Esami normali"],
    q2: ["Sostenere l'astensione con il servizio per le dipendenze (colloqui, gruppi, farmaci come acamprosato o naltrexone), tiamina e folati, ecografia del fegato; niente benzodiazepine a lungo per l'insonnia", "Benzodiazepine tutte le sere per sei mesi", "Può riprendere a bere poco: l'importante è non smettere di colpo"],
    why: "AST più alta della ALT, di solito il doppio, gamma-GT elevata e globuli rossi grandi sono l'impronta dell'alcol; magnesio e potassio bassi favoriscono aritmie e convulsioni e vanno corretti. Superata l'astinenza comincia la parte più lunga: mantenere l'astensione, con un sostegno psicologico e farmaci che riducono il desiderio. Le benzodiazepine servono solo nei giorni dell'astinenza: a lungo danno a loro volta dipendenza. L'insonnia migliora in settimane."
  }
},
{
  id: "chetoacidosi", c: "pediatria", cap: "Diabete di tipo 1",
  nome: "Leonardo Bianchi", s: "m", eta: 8, segni: ["magro"], espr: "dolore", parla: "La mamma di Leonardo",
  motivo: "Leonardo da ieri ha mal di pancia e ha vomitato quattro volte. Oggi è strano: è fiacco, respira in modo affannato e vuole solo dormire. Pensavo a un virus intestinale, ma non ha la diarrea.",
  sint: "Dolore addominale e vomito da ieri; oggi sonnolenza e respiro affannoso",
  anam: [
    ["P", "Nelle ultime tre settimane beveva tantissimo, anche di notte, e faceva pipì di continuo: ha ricominciato a bagnare il letto, lui che non lo faceva più da anni. Mangiava tanto, ma è dimagrito: gli cadono i pantaloni.", "Da 3 settimane sete intensa, tanta pipì con il letto di nuovo bagnato, fame aumentata e dimagrimento"],
    ["Ha avuto febbre, tosse o diarrea?", "Febbre no. Dieci giorni fa un raffreddore. Diarrea niente.", "Nessuna febbre né diarrea; raffreddore 10 giorni fa"],
    ["F", "Mia sorella è celiaca. Mio marito ha la tiroidite.", "Familiarità per malattie autoimmuni"],
    ["R", "È sempre stato bene. I vaccini li ha fatti tutti.", "Anamnesi negativa; vaccinazioni complete"],
    ["D", "Stamattina gli ho dato un succo di frutta per tirarlo su. Nessun farmaco. Allergie nessuna.", "Nessun farmaco; nessuna allergia"]
  ],
  pv: { pa: "92/56", fc: 132, fr: 34, sat: 99, t: 36.8, kg: 23, cm: 128 },
  gen: "+Abbattuto e assonnato, risponde se lo chiami; occhi infossati, respiro profondo e veloce.",
  eo: {
    "torace-isp": "*Respiro profondo, ampio e frequente, 34 atti al minuto, senza rientramenti e senza rumori: è il respiro di Kussmaul.",
    faringe: "*Lingua e labbra asciutte; l'alito ha un odore dolciastro, di frutta matura.",
    "cute-isp": "*Cute asciutta; sollevata in una piega, torna giù lentamente; premendo sull'unghia il colore torna dopo 4 secondi.",
    "addome-palp": "+Addome dolente in modo diffuso alla palpazione, ma trattabile, senza difesa.",
    mentale: "+Assonnato; si sveglia alla voce e risponde a tono, poi richiude gli occhi.",
    polmoni: "Murmure vescicolare normale, nessun rumore aggiunto.",
    mcburney: "Punto di McBurney non dolente; Blumberg negativo.",
    meningei: "Nessuna rigidità nucale."
  },
  dx: ["Chetoacidosi diabetica all'esordio di un diabete di tipo 1", "Gastroenterite con disidratazione", "~Appendicite acuta", "Polmonite", "Infezione delle vie urinarie"],
  es: ["+Glicemia capillare, subito", "+Chetoni nel sangue, o stick delle urine per glucosio e chetoni", "+Emogasanalisi venosa, sodio, potassio e creatinina", "Radiografia dell'addome", "Ecografia dell'addome come primo esame", "Urinocoltura come unico esame", "Curva da carico di glucosio"],
  tx: ["Chiamare il 112 per il pronto soccorso pediatrico: liquidi per vena con prudenza (soluzione fisiologica), poi insulina in infusione continua a basse dosi dopo la prima ora, potassio e controlli molto frequenti; mai insulina in bolo, niente bicarbonato", "Un farmaco contro il vomito e soluzione reidratante per bocca a casa", "Insulina rapida sottocute e rivederlo domani", "~Liquidi per vena a grandi boli rapidi"],
  why: "Tre settimane di sete, tanta pipì (fino a bagnare di nuovo il letto) e dimagrimento nonostante la fame, e ora vomito, dolore addominale, respiro profondo e sonnolenza: è il diabete di tipo 1 che esordisce con la chetoacidosi. Senza insulina il glucosio non entra nelle cellule: l'organismo brucia i grassi e produce chetoni, che acidificano il sangue. Il respiro di Kussmaul serve a eliminare anidride carbonica per compensare; l'alito sa di frutta per l'acetone; lo zucchero perso con le urine trascina acqua e disidrata. Il mal di pancia inganna: fa pensare a una gastroenterite o a un'appendicite. Una goccia di sangue dal dito fa la diagnosi in dieci secondi: va fatta a ogni bambino che vomita senza diarrea, che respira male con i polmoni puliti o che beve e urina troppo. La cura è lenta e sorvegliata: correggere troppo in fretta può provocare l'edema del cervello, la complicanza più temuta.",
  ctrl: {
    dopo: "tre settimane",
    dice: "Leonardo è stato due giorni in terapia intensiva e dieci in reparto. Adesso sta bene, si misura la glicemia da solo e ha il sensore sul braccio. Io però ho paura di sbagliare con l'insulina.",
    referti: [["Glicemia all'arrivo", "512 mg/dl", "70-140", "+"], ["Chetoni nel sangue", "6,2 mmol/l", "sotto 0,6", "+"], ["Emogasanalisi venosa", "pH 7,08; bicarbonati 6 mEq/l", "pH 7,32-7,42; 22-26", "+"], ["Emoglobina glicata", "12,1%", "sotto 6", "+"], ["Anticorpi anti-GAD e anti-IA2", "Positivi", "negativi", "+"], ["Anti-transglutaminasi e TSH", "Nella norma", ""], ["Glicemia media dell'ultima settimana (sensore)", "162 mg/dl; 64% del tempo fra 70 e 180", ""]],
    q1: ["Chetoacidosi grave (pH sotto 7,1) all'esordio di un diabete di tipo 1 autoimmune; ora il controllo è buono, per essere all'inizio", "Diabete di tipo 2 da curare con la metformina", "Glicemia alta passeggera, da stress"],
    q2: ["Insulina con più iniezioni al giorno (o microinfusore) e conta dei carboidrati, con il centro di diabetologia pediatrica; insegnare a riconoscere e curare l'ipoglicemia e che cosa fare nei giorni di malattia; piano per la scuola", "Sospendere l'insulina se le glicemie sono normali", "Dieta senza zuccheri al posto dell'insulina"],
    why: "Glicemia sopra 200, chetoni alti e pH sotto 7,3 definiscono la chetoacidosi; sotto 7,1 è grave. Gli autoanticorpi contro le cellule beta confermano il tipo 1: l'insulina è necessaria per tutta la vita e non si sospende mai, nemmeno quando, nelle prime settimane, il fabbisogno cala per un po' (la «luna di miele»). Nei giorni di malattia l'insulina non va tolta, anche se il bambino mangia poco: si controllano glicemia e chetoni più spesso. Celiachia e tiroidite si cercano perché si associano."
  }
},
{
  id: "kawasaki", c: "pediatria", cap: "Lupus, vasculiti e malattia reumatica",
  nome: "Aurora De Santis", s: "f", eta: 3, segni: ["esantema", "linfonodo"], espr: "triste", parla: "Il papà di Aurora",
  motivo: "Aurora ha la febbre alta da sei giorni, 39 e mezzo, e non scende nemmeno con l'antibiotico che ci ha dato la guardia medica. Ha gli occhi rossi, le labbra tutte spaccate, ed è irritabile come non l'ho mai vista.",
  sint: "Febbre a 39,5 °C da 6 giorni, che non risponde all'antibiotico; occhi rossi, labbra spaccate, irritabilità",
  anam: [
    ["P", "Al terzo giorno le sono venute delle macchie rosse sul pancino e sulla schiena. Ieri mani e piedi erano gonfi e rossi: non vuole camminare. Gli occhi sono rossi, ma senza pus.", "Eruzione sul tronco dal terzo giorno; mani e piedi gonfi e arrossati; congiuntivite senza secrezione"],
    ["D", "Prende l'amoxicillina da quattro giorni, senza nessun effetto. Paracetamolo ogni sei ore. Allergie nessuna.", "Amoxicillina da 4 giorni senza risposta; paracetamolo; nessuna allergia"],
    ["All'asilo ci sono bambini malati? Ha fatto i vaccini?", "Nessuna malattia particolare all'asilo. Ha fatto tutti i vaccini, anche morbillo e varicella.", "Nessun contatto con malattie esantematiche; vaccinazioni complete"],
    ["Beve? Fa pipì?", "Beve poco, perché le fa male la bocca. La pipì la fa, un po' meno del solito.", "Beve poco; urina meno del solito"],
    ["R", "È sempre stata bene.", "Anamnesi negativa"]
  ],
  pv: { pa: "92/56", fc: 148, fr: 30, sat: 98, t: 39.4, kg: 14, cm: 96 },
  gen: "+Febbrile, molto irritabile, piange se la tocchi; si calma solo in braccio.",
  eo: {
    occhi: "*Congiuntive arrossate da entrambi i lati, senza secrezione né pus, con un anello chiaro attorno all'iride.",
    faringe: "*Labbra rosse, secche e spaccate, che sanguinano; lingua «a fragola», rossa con le papille in rilievo; gola arrossata, senza placche.",
    "mani-isp": "*Palmi e piante dei piedi rossi; dorso delle mani e dei piedi gonfio e teso.",
    "linfo-collo": "*A destra un linfonodo del collo di più di un centimetro e mezzo, duro, un po' dolente.",
    "cute-isp": "*Eruzione a macchie rosse irregolari sul tronco e all'inguine, senza vescicole né croste.",
    cuore: "+Toni frequenti, 148 al minuto, ritmici; nessun soffio.",
    meningei: "Nessuna rigidità nucale.",
    otoscopia: "Membrane timpaniche normali."
  },
  dx: ["Malattia di Kawasaki", "Scarlattina", "~Morbillo", "Infezione da adenovirus", "Reazione all'antibiotico"],
  es: ["+Emocromo, VES, PCR, transaminasi, albumina ed esame delle urine", "+Ecocardiogramma per le coronarie", "+ECG", "Titolo anti-streptolisinico", "Rachicentesi", "Radiografia del torace come unico esame", "Prove allergologiche"],
  tx: ["Ricovero oggi: immunoglobuline per vena (2 g/kg in un'unica infusione) entro il decimo giorno di febbre, con aspirina; ecocardiogramma subito, e poi a 2 e a 6 settimane", "Cambiare antibiotico e aspettare", "Antistaminico e cortisone in crema per l'eruzione", "~Solo aspirina, senza immunoglobuline"],
  why: "Febbre da almeno cinque giorni che non risponde agli antibiotici, in una bambina piccola, con almeno quattro di questi cinque segni: congiuntivite dei due occhi senza secrezione, labbra spaccate e lingua a fragola, eruzione, mani e piedi rossi e gonfi, un linfonodo del collo oltre un centimetro e mezzo. È la malattia di Kawasaki, una vasculite delle arterie di medio calibro che colpisce quasi solo sotto i cinque anni; l'irritabilità estrema è tipica. Non esiste un esame che la confermi: la diagnosi è clinica, e gli esami mostrano solo una forte infiammazione (le piastrine salgono nella seconda settimana). Il pericolo sono gli aneurismi delle coronarie, che senza cura colpiscono un bambino su quattro: le immunoglobuline date entro il decimo giorno riducono il rischio a pochi casi su cento. Per questo non si aspetta. È una delle rare situazioni in cui l'aspirina si dà ai bambini.",
  ctrl: {
    dopo: "due settimane",
    dice: "Dopo la flebo, in un giorno, la febbre è sparita ed è tornata la nostra Aurora. Adesso le si sta spellando la pelle delle dita: è normale? E l'aspirina, per quanto gliela devo dare?",
    referti: [["PCR", "14 mg/dl", "sotto 0,5", "+"], ["Globuli bianchi", "19.400/µl", "5.000-15.000", "+"], ["Piastrine alla diagnosi", "410.000/µl", "150.000-450.000"], ["Piastrine dopo due settimane", "780.000/µl", "150.000-450.000", "+"], ["Albumina", "2,9 g/dl", "3,5-5", "+"], ["Ecocardiogramma alla diagnosi", "Coronarie di calibro normale", ""], ["Ecocardiogramma a 2 settimane", "Coronarie normali; nessun aneurisma", ""]],
    q1: ["Malattia di Kawasaki che ha risposto alle immunoglobuline, senza danni alle coronarie; la pelle delle dita che si stacca e le piastrine alte sono tipiche della seconda settimana", "Scarlattina: bisogna riprendere l'antibiotico", "Aneurismi delle coronarie"],
    q2: ["Aspirina a basse dosi fino all'ecocardiogramma delle 6-8 settimane, poi si sospende se è normale; rimandare di 11 mesi i vaccini vivi (morbillo e varicella); tornare subito se torna la febbre", "Aspirina per tutta la vita", "Nessun altro controllo del cuore"],
    why: "La caduta rapida della febbre dopo le immunoglobuline conferma la risposta; se la febbre tornasse entro 36 ore servirebbe una seconda dose. La pelle che si stacca dalla punta delle dita e le piastrine molto alte compaiono nella seconda e terza settimana. L'aspirina a basse dosi protegge dalle trombosi finché le piastrine sono alte, e si sospende se le coronarie sono normali a 6-8 settimane. Le immunoglobuline contengono anticorpi che neutralizzano i vaccini vivi: per questo vanno rimandati di 11 mesi."
  }
},
{
  id: "convulsione", c: "pediatria", cap: "Crisi epilettiche e convulsioni febbrili",
  nome: "Diego Marino", s: "m", eta: 2, segni: ["rossore"], espr: "neutro", parla: "La mamma di Diego",
  motivo: "Un'ora fa Diego ha avuto una crisi: è diventato rigido, ha girato gli occhi all'indietro e poi tremava tutto, braccia e gambe. È durata due minuti, che mi sono sembrati un'eternità. Aveva la febbre a 39 e mezzo. Adesso è sveglio, ma io sono terrorizzata.",
  sint: "Convulsione generalizzata di circa 2 minuti un'ora fa, con febbre a 39,5 °C; ora il bambino è sveglio",
  anam: [
    ["P", "Tremavano tutte e due le braccia e tutte e due le gambe, allo stesso modo. È diventato un po' blu attorno alla bocca. Dopo ha dormito dieci minuti, poi si è svegliato e mi ha riconosciuta. Non è più successo.", "Crisi generalizzata e simmetrica di circa 2 minuti, unica; breve sonno dopo la crisi, poi ripresa completa"],
    ["Quando è cominciata la febbre? Ha altri disturbi?", "La febbre è salita di colpo stamattina. Ha il naso che cola da due giorni e si tocca l'orecchio destro. Vomito no, macchie sulla pelle no.", "Febbre da poche ore; raffreddore da 2 giorni; si tocca l'orecchio destro; nessun vomito né eruzione"],
    ["F", "Suo padre, da piccolo, ha avuto le convulsioni con la febbre, due volte, e poi basta.", "Padre con convulsioni febbrili nell'infanzia"],
    ["R", "È nato a termine, è sempre stato bene, cammina e dice le sue paroline. Ha fatto tutti i vaccini.", "Nato a termine, sviluppo normale; vaccinazioni complete"],
    ["D", "Gli ho dato il paracetamolo subito dopo la crisi. Nessun altro farmaco. Allergie nessuna.", "Paracetamolo; nessuna allergia"]
  ],
  pv: { pa: "94/58", fc: 138, fr: 30, sat: 99, t: 38.9, kg: 13, cm: 88 },
  gen: "+Febbrile, con le guance rosse; sveglio, guarda la mamma, piange quando lo visiti e si consola in braccio; gioca con il fonendoscopio.",
  eo: {
    otoscopia: "*Membrana timpanica destra rossa, opaca e sporgente verso l'esterno; la sinistra è normale.",
    meningei: "*Collo morbido, che si piega senza resistenza; segni di Kernig e Brudzinski negativi: nessun segno di meningite.",
    mentale: "*Sveglio e attento, riconosce la mamma, segue gli oggetti con lo sguardo e li afferra: stato di coscienza normale.",
    faringe: "+Gola arrossata, senza placche; naso che cola.",
    "forza-sup": "Muove i quattro arti allo stesso modo e con forza normale; nessuna debolezza di un lato.",
    "cute-isp": "Nessuna petecchia né altra eruzione; la pelle è ben irrorata.",
    polmoni: "Murmure vescicolare normale, nessun rumore aggiunto.",
    babinski: "Nessuna asimmetria dei riflessi."
  },
  dx: ["Convulsione febbrile semplice in corso di otite media acuta", "Meningite batterica", "~Convulsione febbrile complessa", "Epilessia", "Spasmo affettivo"],
  es: ["+0Nessun esame: a quest'età, con una crisi semplice, una causa evidente della febbre e un bambino che si è ripreso del tutto, basta l'osservazione", "Elettroencefalogramma urgente", "TC dell'encefalo", "Rachicentesi", "Glicemia, elettroliti ed emocromo a tutti", "Risonanza magnetica dell'encefalo"],
  tx: ["Rassicurare e spiegare; osservazione per qualche ora, poi a casa con la cura dell'otite e il paracetamolo per il benessere del bambino; insegnare che cosa fare se si ripete (metterlo sul fianco, niente in bocca, guardare l'orologio) e dare il diazepam rettale o il midazolam in bocca per le crisi oltre i 5 minuti", "Ricovero di una settimana con elettroencefalogramma in febbre", "~Antipiretici a orari fissi a ogni febbre, per prevenire le crisi", "Antiepilettico tutti i giorni per due anni"],
  why: "Una crisi generalizzata, più breve di 15 minuti, unica nelle 24 ore, in un bambino fra 6 mesi e 5 anni con la febbre e senza infezione del sistema nervoso: è una convulsione febbrile semplice. Capita a 2-4 bambini su cento, spesso con un genitore che l'ha avuta, di solito mentre la febbre sale. L'esame deve rispondere a due domande: il bambino è tornato normale? C'è una meningite? Qui è sveglio e attento, il collo è libero, non ci sono petecchie, e l'otite spiega la febbre. Oltre i 18 mesi, con una crisi semplice e un bambino che si è ripreso, non servono esami del sangue, elettroencefalogramma, TC né rachicentesi. Gli antipiretici danno sollievo, ma non prevengono le crisi; gli antiepilettici continui hanno più rischi che benefici. Una crisi può ripetersi in un bambino su tre; il rischio di epilessia è appena sopra quello di tutti.",
  ctrl: {
    dopo: "dieci giorni",
    dice: "Diego sta benissimo, l'orecchio è guarito. Io però non dormo più: ogni volta che ha due linee di febbre ho paura che succeda di nuovo. Non dovremmo fargli un elettroencefalogramma, per sicurezza?",
    referti: [["Osservazione in pronto soccorso", "4 ore: nessuna nuova crisi, bambino vivace, esame neurologico normale", ""], ["Otoscopia di oggi", "Membrana timpanica destra tornata normale", ""], ["Sviluppo", "Cammina, corre, dice una ventina di parole: adeguato all'età", ""], ["Caratteri della crisi", "Generalizzata, 2 minuti, unica in 24 ore: semplice", ""]],
    q1: ["Convulsione febbrile semplice, senza conseguenze: tutti gli elementi sono rassicuranti", "Esordio di un'epilessia", "Esito di una meningite"],
    q2: ["Nessun elettroencefalogramma: non prevede né le ricadute né l'epilessia; ripassare con i genitori che cosa fare durante una crisi e quando chiamare il 112 (oltre 5 minuti, crisi ripetute, bambino che non si riprende)", "Elettroencefalogramma e risonanza, per stare tranquilli", "Antiepilettico preventivo a ogni febbre"],
    why: "Dopo una convulsione febbrile semplice l'elettroencefalogramma non serve: non distingue chi avrà altre crisi né chi diventerà epilettico, e un'anomalia trovata per caso crea solo ansia. Lo sviluppo e l'intelligenza non ne risentono. Quello che aiuta davvero i genitori è sapere che cosa fare: posizione sul fianco, niente in bocca, guardare l'orologio, farmaco di emergenza oltre i 5 minuti."
  }
},
{
  id: "ectopica", c: "ginecologia-e-ostetricia", cap: "Gravidanza ectopica",
  nome: "Martina Rossetti", s: "f", eta: 27, segni: ["pallore"], espr: "dolore",
  motivo: "Ho un dolore alla pancia, in basso a sinistra, da due giorni, e da ieri perdo un po' di sangue scuro. Il ciclo non mi viene da sette settimane: ho fatto il test a casa ed era positivo.",
  sint: "Amenorrea di 7 settimane con test di gravidanza positivo; dolore in fossa iliaca sinistra e perdite ematiche scure",
  anam: [
    ["P", "Il dolore è aumentato stamattina, adesso arriva fino alla spalla sinistra. Mi gira un po' la testa quando mi alzo. Le perdite sono poche, scure.", "Dolore in aumento con irradiazione alla spalla; vertigini in ortostatismo; perdite scarse e scure"],
    ["G", "Il ciclo era regolare. Due anni fa ho avuto un'infezione da clamidia, curata con un antibiotico. Gravidanze nessuna prima di questa.", "Cicli regolari; pregressa infezione da Chlamydia; prima gravidanza"],
    ["R", "Niente di importante.", "Anamnesi negativa"],
    ["S", "Lavoro in una palestra. Fumo una decina di sigarette.", "Istruttrice in palestra; fumatrice (10 sigarette al giorno)"],
    ["D", "Nessun farmaco. Allergie nessuna. Il mio gruppo sanguigno non lo so.", "Nessuna terapia; nessuna allergia; gruppo sanguigno non noto"]
  ],
  pv: { pa: "104/66", fc: 106, fr: 18, sat: 99, t: 36.8, kg: 60, cm: 168 },
  gen: "+Pallida, un po' sudata, sofferente; vigile e orientata.",
  eo: {
    ginecologica: "*Dolore vivo alla mobilizzazione del collo dell'utero; annesso sinistro dolente e un po' ingrandito; utero appena aumentato di volume; perdita di sangue scuro dal collo, che è chiuso.",
    "addome-palp": "*Dolorabilità in fossa iliaca sinistra con lieve difesa; dolore anche in sede sovrapubica.",
    occhi: "+Congiuntive pallide.",
    mcburney: "Punto di McBurney non dolente; Rovsing negativo.",
    giordano: "Manovra di Giordano negativa.",
    peristalsi: "Peristalsi presente."
  },
  dx: ["Gravidanza ectopica tubarica sinistra", "~Aborto spontaneo in corso", "Cisti ovarica emorragica", "Malattia infiammatoria pelvica", "Appendicite"],
  es: ["+Beta-hCG quantitativa nel sangue", "+Ecografia transvaginale", "+Emocromo, gruppo sanguigno e fattore Rh", "TC dell'addome", "Pap test", "Urinocoltura", "Colonscopia"],
  tx: ["Invio urgente in pronto soccorso ginecologico: se è stabile e i criteri lo permettono, metotrexato; se no, o se c'è sangue in addome, laparoscopia; immunoprofilassi anti-D se è Rh negativa", "Progesterone per sostenere la gravidanza", "Antibiotico per una malattia infiammatoria pelvica", "Riposo e ripetere il test fra una settimana"],
  why: "Ogni donna in età fertile con dolore pelvico e perdite di sangue ha una gravidanza ectopica finché non si dimostra il contrario. Qui c'è tutto: amenorrea con test positivo, dolore da un lato, perdite scure, dolore alla mobilizzazione della cervice e annesso dolente; la pregressa clamidia ha danneggiato le tube. Il dolore alla spalla (sangue che irrita il diaframma), la tachicardia, la pressione bassa e le vertigini fanno temere una rottura con emoperitoneo. Beta-hCG ed ecografia transvaginale decidono (beta-hCG alta e utero vuoto), l'emocromo misura la perdita di sangue, il gruppo serve per trasfusione e profilassi anti-D. È un'urgenza."
},
{
  id: "preeclampsia", c: "ginecologia-e-ostetricia", cap: "Disturbi ipertensivi, preeclampsia e sindrome HELLP",
  nome: "Ilaria Sanna", s: "f", eta: 33, segni: ["gravidanza", "edemi", "edema-palpebre"], espr: "ansia",
  motivo: "Sono alla trentaquattresima settimana. Da ieri ho un mal di testa che non passa con il paracetamolo e vedo delle lucine che lampeggiano. Mi sono gonfiate le mani e il viso: la fede non esce più.",
  sint: "Gravidanza di 34 settimane: cefalea persistente, fotopsie, edemi di mani e volto",
  anam: [
    ["P", "Da stamattina ho anche un dolore qui, sotto lo sterno, che va verso destra, e un po' di nausea. Il bambino si muove come sempre.", "Dolore epigastrico e all'ipocondrio destro, nausea; movimenti fetali presenti"],
    ["G", "È la mia prima gravidanza. Le visite erano sempre andate bene. All'ultima, tre settimane fa, la pressione era 135/85.", "Primigravida; gravidanza regolare finora; PA 135/85 tre settimane fa"],
    ["R", "Prima della gravidanza la pressione era normale. Niente diabete, niente malattie dei reni.", "Normotesa prima della gravidanza; nessuna nefropatia né diabete"],
    ["F", "Mia madre ha avuto la gestosi quando aspettava me.", "Madre con preeclampsia"],
    ["D", "Prendo l'acido folico e il ferro. Allergie nessuna.", "Acido folico, ferro; nessuna allergia"]
  ],
  pv: { pa: "164/110", fc: 94, fr: 18, sat: 98, t: 36.7, kg: 78, cm: 165 },
  gen: "+Volto gonfio; preoccupata, vigile e orientata.",
  eo: {
    edemi: "*Edemi con la fossetta alle gambe, e anche alle mani e al volto.",
    "rot-inf": "*Riflessi rotulei molto vivaci, con alcune scosse di clono alla caviglia.",
    "addome-palp": "*Dolorabilità in epigastrio e all'ipocondrio destro; utero di consistenza normale, non dolente, con il fondo adeguato a 34 settimane.",
    fondo: "+Arteriole retiniche ristrette; nessun edema della papilla.",
    ginecologica: "Collo dell'utero lungo e chiuso; nessuna perdita di sangue né di liquido.",
    mentale: "Vigile e orientata, nessun deficit."
  },
  dx: ["Preeclampsia grave", "Ipertensione gestazionale senza preeclampsia", "~Sindrome HELLP", "Emicrania con aura", "Colica biliare"],
  es: ["+Proteinuria: stick delle urine e rapporto proteine/creatinina", "+Emocromo con piastrine, transaminasi, LDH, creatinina e acido urico", "+Cardiotocografia ed ecografia per il benessere del feto", "TC dell'encefalo con mezzo di contrasto", "Curva da carico di glucosio", "Rachicentesi"],
  tx: ["Invio urgente in ospedale: antipertensivo (labetalolo o nifedipina), solfato di magnesio per prevenire l'eclampsia, cortisone per la maturazione dei polmoni del feto e parto programmato", "Diuretico e riposo a casa", "Aspirina a basse dosi da adesso", "ACE-inibitore per bocca"],
  why: "Una pressione di 164/110 dopo la ventesima settimana, in una donna prima normotesa, con cefalea, disturbi visivi, dolore epigastrico e iperreflessia: è una preeclampsia con segni di gravità. Il dolore all'ipocondrio destro fa temere l'evoluzione verso la sindrome HELLP (emolisi, enzimi epatici alti, piastrine basse); i riflessi vivaci con clono annunciano il rischio di convulsioni (eclampsia). Gli esami cercano proteinuria, danno epatico e renale e piastrine basse; il feto va controllato. Si cura in ospedale: antipertensivo, solfato di magnesio, cortisone per i polmoni del feto e parto, che è l'unica terapia risolutiva. Gli ACE-inibitori in gravidanza sono vietati; l'aspirina serve a prevenire, non a curare."
},
{
  id: "asbestosi", c: "medicina-pubblica", cap: "Pneumopatie da inalazione di polveri e asma professionale",
  nome: "Sergio Zanetti", s: "m", eta: 72, look: { capelli: "calvo" }, espr: "neutro",
  motivo: "Da un paio d'anni mi manca il fiato sempre di più: adesso anche per fare un piano di scale mi devo fermare. Ho una tosse secca che non se ne va.",
  sint: "Dispnea da sforzo progressiva da 2 anni e tosse secca persistente",
  anam: [
    ["L", "Per trent'anni ho lavorato al cantiere navale di Monfalcone, come coibentatore: rivestivamo i tubi delle navi. C'era una polvere bianca dappertutto, e le maschere non le usava nessuno. Ho smesso nel 1992.", "Coibentatore in un cantiere navale per 30 anni, esposizione ad amianto senza protezioni, fino al 1992"],
    ["P", "Peggioro piano piano. Non ho febbre. Ho perso un paio di chili. Dolori al petto no.", "Peggioramento lento; nessuna febbre; lieve calo ponderale; nessun dolore toracico"],
    ["R", "Niente di importante. Due colleghi sono morti di un tumore della pleura.", "Anamnesi negativa; colleghi deceduti per mesotelioma"],
    ["S", "Ho fumato per quarant'anni, smesso cinque anni fa. Vino a pranzo.", "Ex fumatore (40 pacchetti-anno, smesso 5 anni fa)"],
    ["D", "Prendo la cardioaspirina. Allergie nessuna.", "Acido acetilsalicilico; nessuna allergia"]
  ],
  pv: { pa: "134/82", fc: 88, fr: 20, sat: 93, t: 36.5, kg: 70, cm: 171 },
  gen: "+Dispnoico se parla a lungo; vigile e orientato.",
  eo: {
    polmoni: "*Crepitii fini, secchi, «a velcro», a fine inspirazione alle basi di entrambi i polmoni.",
    "mani-isp": "*Ippocratismo digitale: dita a bacchetta di tamburo, con unghie a vetrino d'orologio.",
    "torace-isp": "+Espansione ridotta alle basi.",
    cuore: "+Secondo tono un po' rinforzato al focolaio polmonare.",
    "torace-perc": "Suono chiaro polmonare, nessuna ottusità: niente versamento.",
    edemi: "Nessun edema declive.",
    giugulari: "Giugulari non turgide."
  },
  dx: ["Asbestosi (pneumoconiosi da amianto)", "Broncopneumopatia cronica ostruttiva", "~Fibrosi polmonare idiopatica", "Scompenso cardiaco", "Mesotelioma pleurico"],
  es: ["+TC del torace ad alta risoluzione (con la radiografia)", "+Spirometria completa con diffusione alveolo-capillare (DLCO)", "+Saturimetria e test del cammino di 6 minuti", "Broncoscopia con biopsia come primo esame", "Test di broncodilatazione come unico esame", "Prove allergologiche cutanee"],
  tx: ["Primo certificato di malattia professionale all'INAIL e denuncia; vaccini e riabilitazione respiratoria, ossigeno se serve; sorveglianza per mesotelioma e tumore del polmone; seguito dallo pneumologo", "Cortisone ad alte dosi per mesi", "Antibiotico per un mese", "Nessuna pratica: dopo tanti anni non spetta più niente"],
  why: "Trent'anni da coibentatore in un cantiere navale vogliono dire amianto: le fibre inalate si fermano nelle basse vie respiratorie e provocano, decenni dopo, una fibrosi del polmone. Dispnea progressiva, tosse secca, crepitii «a velcro» alle basi e dita a bacchetta di tamburo sono il quadro dell'asbestosi; la TC ad alta risoluzione mostra la fibrosi basale e spesso le placche pleuriche, la spirometria un difetto restrittivo con DLCO ridotta. L'esposizione e il fumo aumentano molto il rischio di tumore del polmone; l'amianto da solo causa il mesotelioma. Chi fa la diagnosi di una malattia professionale deve fare il primo certificato per l'INAIL e la denuncia: il riconoscimento spetta anche molti anni dopo l'esposizione."
},
{
  id: "ipoacusia-rumore", c: "medicina-pubblica", cap: "Rumore, ipoacusia professionale e ultrasuoni",
  nome: "Walter Bassi", s: "m", eta: 56, look: { barba: "baffi" }, espr: "neutro",
  motivo: "Mia moglie dice che alzo troppo la televisione e che non la sento quando mi parla da un'altra stanza. Al ristorante, con il rumore, non capisco quasi niente. E ho un fischio nelle orecchie, tutte e due.",
  sint: "Calo dell'udito bilaterale progressivo, peggiore nel rumore, con acufeni",
  anam: [
    ["L", "Da trent'anni lavoro alle presse in una fabbrica di componenti per auto. Il rumore è fortissimo. Le cuffie ce le danno, ma le metto solo ogni tanto perché fanno caldo.", "Addetto alle presse da 30 anni; uso discontinuo dei dispositivi di protezione"],
    ["P", "È peggiorato piano piano, negli anni. Mai dolore alle orecchie, mai otorrea. Le vertigini no. Il fischio è più forte la sera, dopo il turno.", "Peggioramento lento e simmetrico; nessuna otalgia, otorrea o vertigine; acufeni peggiori a fine turno"],
    ["R", "Niente di particolare. Mai otiti importanti, mai operato alle orecchie.", "Nessuna otopatia pregressa"],
    ["D", "Nessun farmaco che danneggi l'udito, che io sappia. Allergie no.", "Nessun farmaco ototossico; nessuna allergia"],
    ["F", "Mio padre era sordo da vecchio, ma aveva più di ottant'anni.", "Padre con presbiacusia in età avanzata"]
  ],
  pv: { pa: "136/84", fc: 74, fr: 14, sat: 98, t: 36.6, kg: 84, cm: 176 },
  gen: "Vigile e orientato; parla a voce alta.",
  eo: {
    diapason: "*Weber al centro, Rinne positivo da entrambi i lati, ma il diapason si sente per poco tempo: ipoacusia neurosensoriale bilaterale e simmetrica.",
    otoscopia: "Condotti uditivi liberi, membrane timpaniche integre e normali: niente tappi né otiti.",
    linguaggio: "+Chiede spesso di ripetere, soprattutto quando parli girato o a bassa voce.",
    facciale: "Nervi cranici indenni, mimica simmetrica.",
    andatura: "Andatura normale, Romberg negativo: nessun disturbo dell'equilibrio.",
    motilita: "Nessun nistagmo."
  },
  dx: ["Ipoacusia neurosensoriale da rumore, di origine professionale", "Tappo di cerume bilaterale", "~Presbiacusia", "Otosclerosi", "Neurinoma dell'acustico"],
  es: ["+Audiometria tonale liminare (calo intorno ai 4000 Hz)", "+Impedenzometria", "Risonanza magnetica dell'encefalo con un quadro simmetrico", "TC delle rocche petrose", "Potenziali evocati uditivi", "Esame del liquor"],
  tx: ["Primo certificato di malattia professionale all'INAIL e denuncia; protezione dell'udito al lavoro, verificata con il medico competente; protesi acustiche", "Cortisone ad alte dosi", "Intervento chirurgico all'orecchio", "Gocce auricolari antibiotiche"],
  why: "Un calo dell'udito bilaterale e simmetrico, lento, con acufeni e fatica a capire nel rumore, in un uomo esposto per decenni al rumore delle presse: è un'ipoacusia da rumore. Weber centrale e Rinne positivo con una conduzione ossea breve indicano un danno neurosensoriale (delle cellule ciliate della coclea), non trasmissivo. L'audiometria mostra il calo tipico, intorno ai 4000 Hz; l'impedenzometria conferma che l'orecchio medio è sano. Un quadro simmetrico non chiede la risonanza, che serve se un orecchio è molto peggio dell'altro. Il danno non si recupera: va fermata l'esposizione, protetto l'udito e fatta la pratica per la malattia professionale."
},
{
  id: "endometriosi", c: "ginecologia-e-ostetricia", cap: "Endometriosi e adenomiosi",
  nome: "Veronica Cocco", s: "f", eta: 31, espr: "dolore",
  motivo: "Ho sempre avuto mestruazioni dolorose, ma negli ultimi due anni sono diventate insopportabili: sto a letto due giorni al mese e gli antidolorifici non bastano più. Ho male anche durante i rapporti, in profondità.",
  sint: "Mestruazioni sempre più dolorose da 2 anni, non controllate dagli antidolorifici; dolore profondo nei rapporti",
  anam: [
    ["P", "Il dolore comincia due giorni prima del ciclo. Nei giorni del ciclo ho male anche quando vado di corpo. Fra un ciclo e l'altro ho un dolore sordo in basso, quasi sempre.", "Dolore che precede il flusso; dolore alla defecazione durante le mestruazioni; dolore pelvico cronico"],
    ["G", "Ciclo ogni 26 giorni, abbondante, di sette giorni. Nessuna gravidanza. Per ora non cerco un figlio, ma fra qualche anno sì.", "Cicli di 26 giorni, abbondanti; nessuna gravidanza; desiderio di gravidanza in futuro"],
    ["F", "Mia madre è stata operata per l'endometriosi a trentacinque anni.", "Madre operata per endometriosi"],
    ["R", "Sono stata tre volte in pronto soccorso per il dolore: mi hanno sempre detto che era il ciclo. Dai primi dolori forti sono passati sette anni.", "Tre accessi in pronto soccorso senza diagnosi; 7 anni di sintomi"],
    ["D", "Ibuprofene, tanto, nei giorni del ciclo. Non prendo la pillola. Allergie nessuna. Non fumo e non soffro di emicrania.", "Ibuprofene al bisogno; nessuna terapia ormonale; nessuna controindicazione alla pillola"]
  ],
  pv: { pa: "114/70", fc: 76, fr: 14, sat: 99, t: 36.6, kg: 57, cm: 164 },
  gen: "Sofferente ma in buone condizioni generali: è al secondo giorno di ciclo. Vigile e orientata.",
  eo: {
    ginecologica: "*Utero piegato all'indietro e poco mobile; dietro il collo dell'utero, sui legamenti utero-sacrali, piccoli noduli duri e molto dolenti; a sinistra, accanto all'utero, una massa di circa 5 cm, tesa e dolente.",
    "addome-palp": "+Dolore alla palpazione profonda sopra il pube e in fossa iliaca sinistra, senza difesa.",
    rettale: "+Nodulo duro e dolente sulla parete anteriore del retto; nessun sangue.",
    mcburney: "Punto di McBurney non dolente; Blumberg negativo.",
    giordano: "Manovra di Giordano negativa.",
    "linfo-inguinali": "Nessuna linfoadenomegalia."
  },
  dx: ["Endometriosi pelvica, con una cisti dell'ovaio sinistro e noduli profondi", "Dismenorrea primaria", "~Malattia infiammatoria pelvica", "Sindrome dell'intestino irritabile", "Cisti ovarica funzionale"],
  es: ["+Ecografia transvaginale, fatta da chi ha esperienza di endometriosi", "+Risonanza magnetica della pelvi, se si sospettano noduli profondi", "CA-125 per fare la diagnosi", "Laparoscopia diagnostica come primo passo", "TC dell'addome", "Colonscopia come primo esame", "Tampone vaginale come unico esame"],
  tx: ["Terapia ormonale continua (un progestinico come il dienogest, o la pillola senza pause) con antinfiammatori al bisogno; invio a un centro per l'endometriosi; chirurgia in laparoscopia se il dolore resiste, se la cisti è grande o se cercherà una gravidanza senza riuscirci", "Antibiotici per due settimane", "Togliere utero e ovaie", "~Solo antinfiammatori nei giorni del ciclo"],
  why: "Mestruazioni sempre più dolorose che non rispondono più agli antidolorifici, dolore profondo nei rapporti, dolore alla defecazione nei giorni del ciclo e dolore pelvico cronico: è il quadro dell'endometriosi, tessuto simile all'endometrio che cresce fuori dall'utero e sanguina a ogni ciclo, creando infiammazione e aderenze. La visita trova l'utero fisso, i noduli dolenti sui legamenti utero-sacrali e una cisti dell'ovaio (endometrioma). In media passano sette anni dai primi sintomi alla diagnosi, perché il dolore mestruale viene considerato normale. L'ecografia transvaginale fatta da mani esperte vede endometriomi e noduli profondi; oggi la diagnosi non richiede più la laparoscopia, e il CA-125 non serve. La terapia ormonale continua ferma il ciclo e riduce il dolore, ma non guarisce: la malattia è cronica, e la cura va adattata anche al desiderio di una gravidanza.",
  ctrl: {
    dopo: "tre mesi",
    dice: "Prendo il dienogest da tre mesi: il ciclo non mi viene più e il dolore è calato tantissimo, da otto a tre. Ma la cisti c'è ancora. Mi devo operare?",
    referti: [["Ecografia transvaginale", "Cisti dell'ovaio sinistro di 48 mm, con il contenuto «a vetro smerigliato» (endometrioma); nodulo di 15 mm del legamento utero-sacrale sinistro; utero fisso all'indietro", "", "+"], ["Risonanza della pelvi", "Conferma dei noduli profondi; uretere e intestino liberi", "", "+"], ["Ormone antimulleriano (riserva di ovociti)", "1,9 ng/ml", "1-4"], ["Ecografia dopo 3 mesi di terapia", "Cisti di 42 mm", "", "+"], ["Dolore, da 0 a 10", "Da 8 a 3", ""]],
    q1: ["Endometriosi con endometrioma e noduli profondi, senza organi a rischio, con una buona risposta alla terapia ormonale e la riserva di ovociti conservata", "Tumore maligno dell'ovaio", "Cisti funzionale, che sparirà da sola"],
    q2: ["Continuare la terapia ormonale e controllare la cisti con l'ecografia: operare un endometrioma riduce la riserva di ovociti, quindi si interviene solo se cresce, se dà un dolore che non risponde o per aiutare una gravidanza", "Togliere subito la cisti e l'ovaio", "Sospendere la terapia: il dolore è passato"],
    why: "L'aspetto a vetro smerigliato è tipico dell'endometrioma. Se la terapia controlla il dolore e la cisti è stabile, non c'è fretta di operare: togliere la cisti porta via anche tessuto sano dell'ovaio e riduce la riserva di ovociti, cosa che pesa in una donna che vorrà un figlio. Sospendendo la terapia i sintomi tornano: si continua finché non si cerca una gravidanza."
  }
},
{
  id: "pcos", c: "ginecologia-e-ostetricia", cap: "Ciclo mestruale, amenorree e PCOS",
  nome: "Marta Lai", s: "f", eta: 23, segni: ["obeso"], espr: "neutro",
  motivo: "Il ciclo mi viene ogni due o tre mesi, da sempre. Negli ultimi anni mi sono cresciuti dei peli sul mento e sulla pancia, ho l'acne e ho preso dieci chili. Vorrei capire che cos'ho.",
  sint: "Cicli ogni 60-90 giorni fin dalla prima mestruazione; peli in eccesso, acne e aumento di peso",
  anam: [
    ["G", "La prima mestruazione a tredici anni, e da allora mai regolare: quattro o cinque cicli all'anno. L'ultimo dieci settimane fa. Ho un compagno, usiamo il preservativo. Gravidanze nessuna; per ora non ne cerco.", "Prima mestruazione a 13 anni; 4-5 cicli all'anno; ultima mestruazione 10 settimane fa; nessuna gravidanza, né la cerca adesso"],
    ["P", "I peli sono aumentati piano piano, in anni: faccio la ceretta al mento ogni settimana. La voce non è cambiata. Non perdo latte dal seno e non ho mal di testa.", "Peli in aumento lento; nessun segno di virilizzazione; nessuna perdita di latte né mal di testa"],
    ["F", "Mia madre ha il diabete, e aveva anche lei il ciclo irregolare.", "Madre con diabete di tipo 2 e cicli irregolari"],
    ["S", "Lavoro in un call center, sto seduta otto ore. Mangio in modo disordinato.", "Vita sedentaria; alimentazione disordinata"],
    ["D", "Nessun farmaco: né pillola né cortisone. Allergie nessuna.", "Nessun farmaco; nessuna allergia"]
  ],
  pv: { pa: "132/84", fc: 78, fr: 14, sat: 99, t: 36.5, kg: 84, cm: 164 },
  gen: "+Obesa, con il grasso soprattutto sull'addome; vigile e orientata.",
  eo: {
    viso: "*Peli scuri e spessi su mento, labbro superiore e basette; acne sulle guance e sul mento.",
    "cute-isp": "*Peli scuri sulla linea fra ombelico e pube, attorno alle areole e sulla faccia interna delle cosce; sulla nuca e alle ascelle la pelle è scura, spessa e vellutata.",
    "addome-isp": "+Obesità addominale: circonferenza della vita 98 cm; nessuna stria violacea.",
    tiroide: "Tiroide nella norma.",
    mammelle: "Nessuna secrezione dal capezzolo alla spremitura.",
    genitali: "Genitali esterni normali; clitoride di dimensioni normali.",
    ginecologica: "Utero di volume normale; annessi non dolenti."
  },
  dx: ["Sindrome dell'ovaio policistico", "Sindrome di Cushing", "~Iperplasia surrenalica congenita a esordio tardivo", "Eccesso di prolattina", "Tumore che produce androgeni"],
  es: ["+Test di gravidanza, prolattina, TSH e 17-idrossiprogesterone, per escludere le altre cause", "+Testosterone totale e SHBG", "+Ecografia pelvica transvaginale", "+Curva da carico di glucosio e profilo lipidico", "Risonanza magnetica dell'ipofisi come primo esame", "Cariotipo", "CA-125", "Laparoscopia"],
  tx: ["Cambiare stile di vita (perdere il 5-10% del peso spesso fa tornare l'ovulazione); pillola per regolare il ciclo, proteggere l'endometrio e ridurre peli e acne; metformina se la glicemia è alterata; quando cercherà una gravidanza, letrozolo per indurre l'ovulazione", "Aspettare: con l'età passa", "Stimolare subito l'ovulazione, anche se non cerca una gravidanza", "~Solo la ceretta e una crema per l'acne"],
  why: "Cicli rari fin dalla prima mestruazione, peli e acne che aumentano lentamente e sovrappeso con i segni della resistenza all'insulina (la pelle scura e vellutata della nuca, detta acanthosis nigricans): è la sindrome dell'ovaio policistico, il disturbo ormonale più frequente nelle donne giovani. Per la diagnosi servono due criteri su tre (di Rotterdam): ovulazioni rare o assenti, eccesso di androgeni (visibile o nel sangue), ovaie di aspetto policistico all'ecografia; ma solo dopo aver escluso le altre cause: gravidanza, prolattina alta, tiroide, iperplasia surrenalica tardiva (17-idrossiprogesterone), Cushing, tumori (che danno una virilizzazione rapida). Le conseguenze vanno oltre il ciclo: rischio di diabete e, per l'endometrio che non si sfalda mai, di iperplasia. La pillola protegge l'endometrio e riduce gli androgeni; il peso è la leva più efficace.",
  ctrl: {
    dopo: "sei settimane",
    dice: "Ho fatto tutti gli esami. Ho cominciato a camminare un'ora al giorno e ho perso tre chili. La ginecologa dice che ho le ovaie policistiche: vuol dire che non potrò avere figli?",
    referti: [["Test di gravidanza", "Negativo", "negativo"], ["Prolattina e TSH", "Nella norma", ""], ["17-idrossiprogesterone", "1,1 ng/ml", "sotto 2"], ["Testosterone totale", "0,9 ng/ml", "0,1-0,6", "+"], ["Ecografia transvaginale", "Ovaie ingrandite, con più di 20 piccoli follicoli ciascuna; endometrio di 11 mm", "", "+"], ["Glicemia a 2 ore dal carico", "162 mg/dl", "sotto 140", "+"], ["Colesterolo HDL e trigliceridi", "38 e 196 mg/dl", "oltre 50; sotto 150", "+"]],
    q1: ["Sindrome dell'ovaio policistico (tutti e tre i criteri, con le altre cause escluse) con ridotta tolleranza al glucosio", "Iperplasia surrenalica congenita tardiva", "Diabete di tipo 1"],
    q2: ["Rassicurarla: la maggior parte delle donne con questa sindrome ha figli, a volte con un aiuto per ovulare; continuare con peso e movimento, pillola per ciclo ed endometrio, metformina per la glicemia e controlli annuali di glicemia e pressione", "Togliere una parte delle ovaie", "Nessuna cura finché non cerca una gravidanza"],
    why: "Con le altre cause escluse e i tre criteri presenti la diagnosi è certa. La glicemia a due ore fra 140 e 199 indica una ridotta tolleranza al glucosio: lo stile di vita e la metformina riducono il rischio di diabete. L'infertilità, quando c'è, dipende dalle ovulazioni rare ed è quasi sempre curabile: perdere peso e, se serve, il letrozolo fanno tornare l'ovulazione. Senza cicli e senza pillola l'endometrio va protetto, facendolo sfaldare almeno ogni tre mesi."
  }
},
{
  id: "endometrio", c: "ginecologia-e-ostetricia", cap: "Iperplasia e carcinoma dell'endometrio",
  nome: "Rita Pellegrino", s: "f", eta: 64, look: { capelli: "corti" }, segni: ["obeso"], espr: "ansia",
  motivo: "Sono in menopausa da dodici anni. La settimana scorsa ho trovato del sangue sulle mutandine, per tre giorni, come un ciclo leggero. Non ho dolore. Sarà una sciocchezza, ma mi sono spaventata.",
  sint: "Perdite di sangue dalla vagina per 3 giorni, 12 anni dopo la menopausa; nessun dolore",
  anam: [
    ["P", "È la prima volta. Il sangue era rosso, poco. Non ho bruciore a urinare e non ho visto sangue nelle feci né nelle urine.", "Primo episodio; sangue rosso, scarso; nessun disturbo urinario o intestinale"],
    ["G", "Menopausa a cinquantadue anni. Non ho avuto figli. Da giovane il ciclo era molto irregolare. Non ho mai preso ormoni per la menopausa.", "Menopausa a 52 anni; nessuna gravidanza; cicli irregolari in età fertile; nessuna terapia ormonale"],
    ["R", "Ho il diabete e la pressione alta. Sono sempre stata robusta. Dieci anni fa un tumore al seno, operato: ho preso il tamoxifene per cinque anni.", "Diabete di tipo 2, ipertensione, obesità; tumore della mammella curato con tamoxifene per 5 anni"],
    ["F", "Mia sorella ha avuto un tumore all'utero a sessant'anni, e mio fratello uno all'intestino a cinquanta.", "Sorella con tumore dell'endometrio; fratello con tumore del colon a 50 anni"],
    ["D", "Metformina e una pastiglia per la pressione; niente anticoagulanti. L'ultimo Pap test è di quattro anni fa, normale. Allergie nessuna.", "Metformina, antipertensivo; nessun anticoagulante; Pap test normale 4 anni fa; nessuna allergia"]
  ],
  pv: { pa: "148/90", fc: 78, fr: 14, sat: 98, t: 36.5, kg: 92, cm: 160 },
  gen: "+Obesa; preoccupata. Vigile e orientata.",
  eo: {
    ginecologica: "*Con lo speculum: un filo di sangue scuro esce dall'orifizio del collo dell'utero, che ha un aspetto normale; mucosa della vagina sottile ma integra. Alla visita l'utero è un po' più grande di quanto ci si aspetta a questa età, mobile; annessi non palpabili.",
    genitali: "Vulva senza lesioni; nessun sanguinamento dall'uretra.",
    "addome-palp": "Addome trattabile, non dolente; nessuna massa.",
    rettale: "Ampolla libera, nessuna massa, nessun sangue sul guanto.",
    "linfo-inguinali": "Nessuna linfoadenomegalia inguinale.",
    mammelle: "Cicatrice dell'intervento alla mammella sinistra; nessun nodulo.",
    ascite: "Nessun versamento in addome."
  },
  dx: ["Sospetto carcinoma dell'endometrio", "~Atrofia della mucosa della vagina e dell'endometrio", "Polipo dell'endometrio", "Carcinoma del collo dell'utero", "Sanguinamento dalle vie urinarie"],
  es: ["+Ecografia transvaginale con misura dello spessore dell'endometrio", "+Isteroscopia con biopsia dell'endometrio", "Solo il Pap test", "Dosaggi ormonali (FSH ed estradiolo)", "CA-125 come unico esame", "TC dell'addome come primo esame", "Urinocoltura"],
  tx: ["Percorso rapido dal ginecologo: ecografia transvaginale e biopsia dell'endometrio in isteroscopia entro due settimane; se è un carcinoma, intervento con asportazione di utero, tube e ovaie e studio dei linfonodi; segnalare la storia familiare per la consulenza genetica", "Estrogeni in crema per l'atrofia e controllo fra sei mesi", "Un progestinico per fermare il sanguinamento", "~Pap test e, se è normale, nessun altro esame"],
  why: "Ogni sanguinamento dopo la menopausa è un carcinoma dell'endometrio finché non si dimostra il contrario: è il sintomo d'esordio in nove casi su dieci, e compare presto, quando il tumore è ancora curabile. La causa più frequente resta l'atrofia, ma è una diagnosi che si fa solo dopo aver escluso il tumore. Qui i fattori di rischio si sommano, e sono tutti legati a un eccesso di estrogeni non bilanciato dal progesterone: obesità (il grasso trasforma gli androgeni in estrogeni), diabete, nessuna gravidanza, cicli irregolari, tamoxifene. Una sorella con lo stesso tumore e un fratello con un tumore del colon a 50 anni fanno pensare alla sindrome di Lynch. L'ecografia misura lo spessore dell'endometrio (sospetto oltre 4 mm); la diagnosi è istologica, con la biopsia in isteroscopia. Il Pap test studia il collo dell'utero, non l'endometrio.",
  ctrl: {
    dopo: "un mese", espr: "ansia",
    dice: "Ho fatto l'ecografia e poi l'isteroscopia con la biopsia. Mi hanno già dato la data dell'intervento. Mi dica la verità: è grave?",
    referti: [["Ecografia transvaginale", "Endometrio spesso 14 mm, disomogeneo", "sotto 4 mm", "+"], ["Isteroscopia", "Formazione irregolare, con vasi anomali, sulla parete posteriore", "", "+"], ["Biopsia dell'endometrio", "Adenocarcinoma endometrioide, ben differenziato (grado 1)", "", "+"], ["Risonanza della pelvi", "Il tumore invade meno della metà dello spessore del muscolo; collo dell'utero libero; nessun linfonodo ingrandito", "", "+"], ["Proteine di riparazione del DNA sul tumore", "Mancano MLH1 e PMS2", "presenti", "+"]],
    q1: ["Adenocarcinoma dell'endometrio in stadio iniziale, limitato all'utero; il difetto delle proteine di riparazione fa sospettare la sindrome di Lynch", "Iperplasia semplice, senza cellule atipiche", "Tumore già diffuso a tutto l'addome"],
    q2: ["Intervento (utero, tube, ovaie e linfonodo sentinella): in stadio iniziale guariscono più di nove donne su dieci; consulenza genetica per lei e per i familiari, con colonscopie di sorveglianza", "Solo terapia con progestinici", "Chemioterapia al posto dell'intervento"],
    why: "Un adenocarcinoma endometrioide ben differenziato che invade meno di metà del muscolo è un tumore in stadio iniziale: l'intervento è la cura, e spesso basta da solo. Lo studio delle proteine di riparazione si fa su tutti i tumori dell'endometrio: quando mancano, si cerca con la consulenza genetica la sindrome di Lynch, che aumenta molto anche il rischio di tumore del colon. Riconoscerla protegge la paziente e i suoi familiari."
  }
},
{
  id: "vibrazioni", c: "medicina-pubblica", cap: "Vibrazioni meccaniche",
  nome: "Ivo Tonelli", s: "m", eta: 47, look: { barba: "barba" }, espr: "neutro",
  motivo: "Da un paio d'inverni, quando fa freddo, mi diventano bianche le dita delle mani, come quelle di un morto: prima perdono la sensibilità, poi formicolano e fanno male quando si scaldano. E ho sempre le mani addormentate.",
  sint: "Dita delle mani che diventano bianche al freddo da 2 inverni, con formicolii persistenti",
  anam: [
    ["L", "Faccio il boscaiolo da venticinque anni: motosega sei ore al giorno. D'inverno lavoro fuori, anche sotto zero. I guanti antivibrazione ce li hanno dati l'anno scorso.", "Operatore forestale da 25 anni: motosega 6 ore al giorno, al freddo; guanti antivibrazione solo dall'ultimo anno"],
    ["P", "Diventano bianche le ultime falangi di indice, medio e anulare, più a destra, che è la mano con cui tengo la motosega; il pollice no. Dura venti minuti. Fatico ad avvitare le viti piccole e mi cadono le cose.", "Pallore netto delle ultime falangi di indice, medio e anulare, soprattutto a destra, per 20 minuti; pollici risparmiati; mani meno abili"],
    ["R", "Sono sempre stato bene. Nessuna malattia reumatica. Alle dita non ho mai avuto piaghe.", "Anamnesi negativa; nessuna ulcera alle dita"],
    ["S", "Fumo quindici sigarette al giorno.", "Fumatore (15 sigarette al giorno)"],
    ["D", "Nessun farmaco. Allergie nessuna.", "Nessuna terapia; nessuna allergia"]
  ],
  pv: { pa: "132/82", fc: 72, fr: 14, sat: 98, t: 36.5, kg: 82, cm: 176 },
  gen: "In buone condizioni generali; mani grosse e callose. Vigile e orientato.",
  eo: {
    "mani-isp": "*Dopo due minuti con le mani sotto l'acqua fredda, le ultime due falangi di indice, medio e anulare della mano destra diventano bianche, con un confine netto; poi passano al viola e al rosso. Nessuna ulcera, cute elastica, unghie normali.",
    "sens-sup": "*Sui polpastrelli di tutte le dita il tatto fine e la vibrazione del diapason sono attenuati, da entrambi i lati; non distingue due punte vicine.",
    "forza-sup": "+Stretta della mano meno forte del previsto, soprattutto a destra.",
    phalen: "+Test di Phalen positivo a destra dopo 40 secondi.",
    polso: "Polsi radiali e ulnari presenti e simmetrici; comprimendoli a turno, la mano riprende colore in fretta.",
    viso: "Cute del volto elastica; apre bene la bocca; nessuna macchiolina vascolare.",
    "mani-palp": "Nessuna tumefazione delle articolazioni di mani e polsi."
  },
  dx: ["Sindrome da vibrazioni mano-braccio (fenomeno di Raynaud professionale con danno dei nervi)", "Fenomeno di Raynaud primitivo", "~Sclerosi sistemica", "Sindrome del tunnel carpale isolata", "Arteriopatia da fumo (malattia di Buerger)"],
  es: ["+Prova del freddo con misura della circolazione delle dita", "+Capillaroscopia e anticorpi antinucleo, per escludere una malattia del connettivo", "+Elettroneurografia degli arti superiori", "Ecocolordoppler venoso delle braccia", "Risonanza magnetica cervicale come primo esame", "Radiografia del torace", "Dosaggio delle crioglobuline come unico esame"],
  tx: ["Primo certificato di malattia professionale all'INAIL e denuncia; con il medico competente ridurre l'esposizione (attrezzi a basse vibrazioni, guanti, pause, turni) fino a cambiare mansione, se serve; proteggere le mani dal freddo, smettere di fumare, un calcio-antagonista nei mesi freddi", "Solo guanti più pesanti, senza nessuna segnalazione", "Cortisone per bocca", "~Un vasodilatatore, continuando a lavorare come prima"],
  why: "Dita che diventano bianche al freddo con un confine netto, poi blu e rosse, sono il fenomeno di Raynaud. Qui ha una causa precisa: venticinque anni di motosega. Le vibrazioni trasmesse al sistema mano-braccio danneggiano i piccoli vasi e i nervi delle dita, soprattutto della mano che regge l'attrezzo, e a lungo andare anche ossa e articolazioni: «dito bianco» più formicolii, meno sensibilità e mani meno abili. Freddo e fumo peggiorano tutto. Capillaroscopia e autoanticorpi servono a escludere una sclerosi sistemica, in cui il Raynaud si accompagna a ulcere e pelle indurita. È una malattia professionale prevista dalle tabelle: chi la diagnostica ha l'obbligo del primo certificato e della denuncia. La cura vera è ridurre l'esposizione: se si interviene presto il disturbo dei vasi può regredire, quello dei nervi molto meno.",
  ctrl: {
    dopo: "sei settimane",
    dice: "Ho fatto gli esami e parlato con il medico dell'azienda: mi hanno messo alla guida dei mezzi, e la motosega la uso un'ora al giorno. Ho smesso di fumare. Le dita guariranno?",
    referti: [["Prova del freddo", "Dopo il raffreddamento la pressione nelle dita 2, 3 e 4 della mano destra crolla, e il recupero è lento", "", "+"], ["Capillaroscopia", "Capillari di forma e numero normali: nessun quadro da sclerodermia", ""], ["Anticorpi antinucleo", "Negativi", "negativi"], ["Elettroneurografia", "Conduzione sensitiva rallentata nelle dita; nervo mediano destro rallentato al polso", "", "+"], ["Vibrazioni misurate sul lavoro, prima del cambio", "5,8 m/s² su 8 ore", "valore limite 5; valore d'azione 2,5", "+"]],
    q1: ["Raynaud dovuto alle vibrazioni, con danno dei nervi delle dita e tunnel carpale; nessuna malattia del connettivo; esposizione sopra il limite di legge", "Sclerosi sistemica in fase iniziale", "Raynaud primitivo, senza rapporto con il lavoro"],
    q2: ["Seguire il riconoscimento della malattia professionale, verificare che la nuova esposizione stia sotto il valore d'azione, sorveglianza sanitaria periodica; mani al caldo e niente fumo: i disturbi dei vasi possono migliorare in anni", "Tornare alla motosega a tempo pieno appena finisce l'inverno", "Intervento chirurgico sui nervi delle dita"],
    why: "Capillaroscopia e autoanticorpi normali escludono la sclerodermia; la prova del freddo documenta il disturbo dei vasi e l'elettroneurografia quello dei nervi. Per le vibrazioni mano-braccio la legge fissa un valore d'azione di 2,5 m/s² e un valore limite di 5 m/s² sulle otto ore: sopra il primo servono misure di prevenzione e sorveglianza sanitaria, il secondo non va mai superato. Ridotta l'esposizione, gli attacchi di dito bianco possono diradarsi in alcuni anni, soprattutto se si smette di fumare."
  }
},
{
  id: "calore", c: "medicina-pubblica", cap: "Microclima, stress termico e cambiamento climatico",
  nome: "Rocco Santini", s: "m", eta: 39, segni: ["rossore", "sudore"], espr: "neutro", parla: "Un collega di Rocco",
  motivo: "Stavamo rifacendo un tetto qui di fronte, sotto il sole dalle sette. Verso l'una Rocco ha cominciato a dire cose senza senso, barcollava, e poi si è accasciato. Scotta come una stufa. L'ho portato dentro di peso.",
  sint: "Muratore di 39 anni: confusione, barcollamento e collasso dopo 6 ore di lavoro al sole su un tetto; cute molto calda",
  anam: [
    ["L", "Facciamo i tetti. Oggi ci sono 37 gradi e un'afa che non si respira; sul tetto, con la guaina nera, molti di più. Lui ha cominciato lunedì: prima era in ufficio. Pause all'ombra ne abbiamo fatte poche, c'era da finire.", "Lavoro pesante su un tetto con 37 °C e umidità alta; in cantiere da pochi giorni, non ancora abituato al caldo; poche pause"],
    ["P", "Verso mezzogiorno diceva che aveva mal di testa, nausea e crampi alle gambe. Sudava, era fradicio. Poi ha cominciato a straparlare.", "Mal di testa, nausea e crampi un'ora prima; sudorazione ancora presente; poi confusione"],
    ["Quanto ha bevuto stamattina? Ha mangiato?", "Una bottiglietta d'acqua in tutta la mattina. Per colazione un caffè.", "Circa mezzo litro d'acqua in 6 ore; a digiuno"],
    ["R", "Che io sappia è sano e non prende medicine. La testa non l'ha battuta: l'ho preso al volo.", "Nessuna malattia nota né terapia; nessun trauma cranico"],
    ["Ha bevuto alcolici o preso sostanze?", "No, niente: stamattina era lucidissimo.", "Nessun alcol né sostanze"]
  ],
  pv: { pa: "96/58", fc: 138, fr: 28, sat: 96, t: 40.6, kg: 84, cm: 180 },
  gen: "+Confuso, risponde con parole sconnesse e non sa dove si trova; pelle rossa, bollente e bagnata di sudore; respiro veloce.",
  eo: {
    mentale: "*Confuso e disorientato nel tempo e nello spazio; apre gli occhi alla voce, esegue solo ordini semplici, a tratti è agitato.",
    "cute-isp": "*Cute molto calda e arrossata su tutto il corpo, bagnata di sudore; nessuna petecchia.",
    polso: "+Polso molto frequente e debole.",
    coordinazione: "+Prova indice-naso imprecisa; in piedi non sta senza sostegno.",
    pupille: "Pupille uguali, che reagiscono alla luce.",
    meningei: "Collo mobile, nessuna rigidità nucale.",
    "forza-sup": "Muove i quattro arti allo stesso modo; nessun deficit di un lato.",
    polmoni: "Murmure vescicolare normale, nessun rumore aggiunto."
  },
  dx: ["Colpo di calore da sforzo", "~Esaurimento da calore", "Meningite", "Ictus", "Ipoglicemia"],
  es: ["+Glicemia capillare, subito", "+In pronto soccorso: sodio, potassio, creatinina, CPK, transaminasi, coagulazione ed emogasanalisi", "+ECG", "TC dell'encefalo prima di raffreddarlo", "Rachicentesi come primo passo", "Emocolture come unico esame", "Esame tossicologico prima di ogni cura"],
  tx: ["Chiamare il 112 e raffreddarlo subito, senza aspettare: toglierlo dal caldo, spogliarlo, bagnarlo con acqua fredda e fargli aria, ghiaccio su collo, ascelle e inguine, fino a scendere sotto i 39 gradi; liquidi per vena; è un infortunio sul lavoro, da certificare", "Paracetamolo e riposo all'ombra", "Una bevanda zuccherata e, appena sta meglio, di nuovo al lavoro", "~Liquidi per vena, senza raffreddarlo"],
  why: "Temperatura sopra i 40 gradi con un cervello che non funziona più (confusione, disorientamento, movimenti imprecisi) dopo uno sforzo al caldo: è il colpo di calore, un'emergenza in cui ogni minuto a temperatura alta aumenta il danno a cervello, fegato, reni, muscoli e coagulazione. Lo distingue dall'esaurimento da calore proprio lo stato mentale: lì il paziente è spossato ma lucido, e la temperatura resta sotto i 40. Nella forma da sforzo il sudore spesso c'è ancora: la pelle asciutta non è necessaria per la diagnosi. I fattori di rischio qui sono da manuale: lavoro pesante, afa, una superficie nera che irradia calore, poca acqua, poche pause e soprattutto nessun adattamento al caldo, che richiede una o due settimane. L'unica cura che cambia la prognosi è raffreddare subito, prima di ogni esame; il paracetamolo non serve, perché non è una febbre. La prevenzione spetta al datore di lavoro.",
  ctrl: {
    dopo: "tre settimane", espr: "neutro",
    dice: "Rocco è stato in ospedale sei giorni, due in rianimazione. Adesso è a casa in infortunio. Il capo vuole che lunedì torni sul tetto: ci ha chiesto un foglio che dica che può.",
    referti: [["Temperatura all'arrivo in pronto soccorso, dopo il raffreddamento sul posto", "38,7 °C", ""], ["CPK", "18.400 U/l", "sotto 190", "+"], ["Creatinina", "2,1 mg/dl, tornata a 1,0 in cinque giorni", "0,7-1,2", "+"], ["AST e ALT", "640 e 580 U/l, in discesa", "sotto 40", "+"], ["Piastrine e INR", "96.000/µl; INR 1,5", "150.000-400.000; sotto 1,2", "+"], ["Sodio", "131 mEq/l", "135-145", "+"], ["Esami di oggi", "Creatinina e transaminasi normali; CPK 310 U/l", ""]],
    q1: ["Colpo di calore con danno di muscoli, rene, fegato e coagulazione, in via di guarigione grazie al raffreddamento precoce", "Infarto del miocardio", "Epatite virale acuta"],
    q2: ["Nessun rientro immediato al caldo: ripresa graduale dopo la visita del medico competente, con una o due settimane per abituarsi, e solo con le misure organizzative in cantiere (acqua, pause all'ombra, orari, stop ai lavori nelle ore peggiori)", "Può tornare lunedì: gli esami sono quasi normali", "Non potrà mai più lavorare all'aperto"],
    why: "Il colpo di calore danneggia più organi: muscoli (CPK), rene, fegato, coagulazione; averlo raffreddato sul posto ha limitato i danni. Chi ne ha avuto uno resta per settimane meno resistente al caldo: il rientro è graduale e lo decide il medico competente, non un foglio chiesto dal datore di lavoro. La prevenzione è organizzativa: valutazione del rischio da calore, tempo per abituarsi ai nuovi arrivati, acqua a disposizione, pause, orari spostati; nei giorni di allerta le ordinanze fermano i lavori all'aperto nelle ore centrali."
  }
},
{
  id: "puntura", c: "medicina-pubblica", cap: "Rischio biologico e nefropatie professionali",
  nome: "Denise Colonna", s: "f", eta: 29, espr: "ansia",
  motivo: "Sono infermiera nella casa di riposo qui accanto. Mezz'ora fa, dopo un prelievo, mi sono punta il dito con l'ago, attraverso il guanto: è uscito sangue. Il paziente è arrivato ieri e di lui non sappiamo quasi niente. Ho una paura tremenda.",
  sint: "Infermiera: puntura accidentale del dito con un ago cavo usato per un prelievo, 30 minuti fa; paziente fonte poco conosciuto",
  anam: [
    ["P", "Era un ago da prelievo, pieno di sangue. Mi sono punta in profondità al polpastrello dell'indice sinistro. Ho tolto il guanto, ho fatto uscire un po' di sangue e ho messo la mano sotto l'acqua.", "Ago cavo con sangue visibile, puntura profonda attraverso il guanto; ferita lavata subito"],
    ["Che cosa sa del paziente su cui è stato usato l'ago?", "Ha sessant'anni e viene da un altro istituto. In cartella c'è scritto «ex tossicodipendente, malattia del fegato». Esami per HIV ed epatiti non ne ho trovati. È lucido: gli si può chiedere il consenso.", "Paziente fonte con fattori di rischio per HIV, epatite B ed epatite C, mai controllato; in grado di dare il consenso ai test"],
    ["R", "Sono sana. Il vaccino per l'epatite B l'ho fatto da bambina, ma gli anticorpi non li ho mai controllati.", "Vaccinata per l'epatite B nell'infanzia; anticorpi mai misurati"],
    ["G", "L'ultimo ciclo due settimane fa. Prendo la pillola. Non sono incinta e non allatto.", "Non in gravidanza; pillola anticoncezionale"],
    ["D", "Solo la pillola. Allergie nessuna.", "Pillola; nessuna allergia"]
  ],
  pv: { pa: "128/80", fc: 96, fr: 16, sat: 99, t: 36.6, kg: 60, cm: 168 },
  gen: "Molto in ansia, in buone condizioni generali; vigile e orientata.",
  eo: {
    "mani-isp": "*Sul polpastrello dell'indice sinistro una ferita da punta di un millimetro, che non sanguina più; nessun corpo estraneo; il resto della pelle delle mani è integro.",
    "cute-isp": "Nessun'altra ferita né abrasione.",
    occhi: "Congiuntive indenni: nessuno schizzo negli occhi.",
    "linfo-collo": "Nessuna linfoadenomegalia.",
    fegato: "Fegato non palpabile."
  },
  dx: ["Infortunio con esposizione a sangue ad alto rischio (puntura con ago cavo, fonte non nota)", "Ferita banale, senza rischio di infezione", "~Esposizione a basso rischio, che non richiede profilassi", "Infezione da HIV già avvenuta", "Epatite B acuta"],
  es: ["+Subito sul paziente fonte, con il suo consenso: test per HIV, HBsAg e anti-HCV", "+Subito sull'infermiera, come punto di partenza: test HIV, anti-HBs con il titolo, HBsAg, anti-HCV e transaminasi", "+Test di gravidanza, emocromo e creatinina prima dei farmaci", "Solo un test HIV fra sei mesi", "Coltura della ferita", "Radiografia del dito", "Ricerca del virus HIV nel sangue dell'infermiera oggi stesso, per sapere se si è infettata"],
  tx: ["Lavare ancora con acqua e sapone e disinfettare, senza spremere né strofinare; invio immediato in pronto soccorso o in malattie infettive per cominciare entro poche ore la profilassi contro l'HIV (tre farmaci per 28 giorni), in attesa dei test della fonte; per l'epatite B decidere su vaccino e immunoglobuline in base agli anticorpi; denuncia di infortunio sul lavoro e controlli nei mesi successivi", "Rassicurarla: è vaccinata, non serve altro", "Antibiotico per bocca e antitetanica", "~Aspettare l'esito dei test del paziente fonte, e cominciare la profilassi solo se sono positivi"],
  why: "Una puntura profonda con un ago cavo pieno di sangue è l'esposizione professionale più a rischio. Dopo una puntura da una fonte infetta il rischio arriva al 30% per l'epatite B in chi non è protetto, è dell'1-2% per l'epatite C e dello 0,3% per l'HIV. Tre cose vanno fatte subito. La ferita si lava, senza spremere. Si fa il punto di partenza: test alla fonte (con il consenso) e all'operatrice. E si decide la profilassi: quella contro l'HIV funziona se inizia entro poche ore, al massimo 72, e dura 28 giorni; nel dubbio si comincia, e si sospende se la fonte risulta negativa. Per l'epatite B conta il titolo degli anticorpi: sopra 10 mUI/ml è protetta, altrimenti vaccino e immunoglobuline. Per l'epatite C non c'è profilassi: si sorveglia e, se serve, si cura. È un infortunio sul lavoro: va denunciato, e deve far rivedere le procedure.",
  ctrl: {
    dopo: "sei settimane",
    dice: "Le pastiglie le ho prese solo tre giorni: poi è arrivato l'esame del paziente, negativo per l'HIV, e me le hanno fatte sospendere. Ho qui tutti gli altri esami, i miei e i suoi. Posso stare tranquilla?",
    referti: [["Paziente fonte: test HIV", "Negativo", "negativo"], ["Paziente fonte: anti-HCV e HCV-RNA", "Positivi; carica virale alta", "negativi", "+"], ["Paziente fonte: HBsAg", "Negativo", "negativo"], ["Infermiera, giorno zero: HIV, HBsAg, anti-HCV", "Negativi", "negativi"], ["Infermiera, giorno zero: anti-HBs", "184 mUI/ml", "oltre 10: protetta"], ["Infermiera, 6 settimane: HCV-RNA", "Non rilevabile", "non rilevabile"], ["Infermiera, 6 settimane: transaminasi", "Nella norma", ""]],
    q1: ["La fonte ha un'epatite C attiva ed è negativa per HIV ed epatite B; l'infermiera è protetta dall'epatite B e, a sei settimane, non ha segni di infezione da virus C", "L'infermiera ha preso l'epatite C", "La fonte era negativa per tutto: non servono altri controlli"],
    q2: ["Proseguire la sorveglianza per l'epatite C (anti-HCV e transaminasi a 3 e 6 mesi): se si infettasse, le cure di oggi guariscono quasi tutti; nessuna limitazione al lavoro; rivedere con la struttura le procedure e l'uso degli aghi di sicurezza", "Chiudere il caso oggi", "Allontanarla dal lavoro per sei mesi"],
    why: "Con la fonte negativa per l'HIV la profilassi si sospende: averla iniziata subito, nel dubbio, era la scelta giusta. Un titolo di anti-HBs sopra 10 mUI/ml protegge dall'epatite B. Resta il rischio dell'epatite C, per cui non esiste profilassi: l'HCV-RNA negativo a sei settimane è rassicurante, ma la sorveglianza si chiude a sei mesi. Se l'infezione avvenisse, gli antivirali ad azione diretta la guariscono in più di 95 casi su cento. Ogni infortunio va analizzato: gli aghi con il dispositivo di sicurezza e l'abitudine a non rimettere il cappuccio prevengono la maggior parte delle punture."
  }
},
];
/* Cortex · le visite di controllo dell'Ambulatorio (livello bonus): ogni paziente torna con i referti degli esami.
   referti: [esame, valore, intervallo di riferimento, "+" se il valore è fuori norma]
   q1: «Che cosa mostrano i referti?», q2: «Come prosegui?»: la prima risposta è quella giusta (il gioco le mescola).
   espr: l'espressione del paziente quando torna (se manca, sorride). */
window.CortexControlli = {
  sideropenica: {
    dopo: "dieci giorni", espr: "neutro",
    dice: "Ecco gli esami. Ho letto «ferritina bassa» e mi sono un po' spaventata: è grave?",
    referti: [["Emoglobina", "9,4 g/dl", "12-16", "+"], ["MCV (volume dei globuli rossi)", "70 fl", "80-100", "+"], ["RDW", "18%", "11-15", "+"], ["Reticolociti", "0,9%", "0,5-2,5"], ["Ferritina", "5 ng/ml", "15-150", "+"], ["Saturazione della transferrina", "6%", "20-45", "+"], ["Ecografia transvaginale", "Fibroma intramurale di 4 cm che deforma la cavità dell'utero", "", "+"]],
    q1: ["Anemia microcitica con le scorte di ferro esaurite; il fibroma spiega le perdite abbondanti", "Anemia macrocitica da carenza di vitamina B12", "Talassemia minor, con il ferro nella norma"],
    q2: ["Ferro per bocca a giorni alterni per alcuni mesi, emocromo fra 4 settimane e visita ginecologica per il fibroma", "Trasfusione di globuli rossi in giornata", "Ferro per due settimane, poi basta se si sente meglio"],
    why: "Con la ferritina così bassa la carenza di ferro è certa; microcitosi e RDW alto la confermano. Il ferro a giorni alterni si assorbe meglio: dopo 4 settimane l'emoglobina dovrebbe essere salita di circa 2 g/dl, poi si continua per mesi per riempire le scorte. Se non si cura la causa, qui il fibroma, l'anemia ritorna."
  },
  hodgkin: {
    dopo: "un mese", espr: "neutro",
    dice: "Ho fatto la biopsia e la PET in ematologia: comincio la chemioterapia fra dieci giorni. Volevo capire bene che cosa c'è scritto.",
    referti: [["Esame istologico del linfonodo", "Linfoma di Hodgkin classico, sclerosi nodulare: cellule di Reed-Sternberg CD15+ e CD30+", "", "+"], ["PET-TC", "Linfonodi captanti nel collo a destra e nel mediastino; nulla sotto il diaframma", "", "+"], ["VES", "52 mm/h", "sotto 20", "+"], ["Emocromo", "Hb 12,9 g/dl; globuli bianchi e piastrine normali", ""], ["Funzione epatica e renale", "Nella norma", ""]],
    q1: ["Linfoma di Hodgkin classico in stadio II con sintomi B: collo e mediastino, sopra il diaframma", "Linfoma diffuso a grandi cellule B in stadio IV", "Linfoadenite reattiva dopo un'infezione virale"],
    q2: ["Proporre la conservazione del seme prima della chemioterapia, e seguirlo insieme all'ematologo", "Aspettare tre mesi e ripetere la PET prima di curarlo", "Asportare chirurgicamente tutti i linfonodi malati"],
    why: "Le cellule di Reed-Sternberg (CD15 e CD30) definiscono il linfoma di Hodgkin classico. Due sedi dalla stessa parte del diaframma fanno uno stadio II; febbre, sudorazioni notturne e calo di peso aggiungono la lettera B. È un tumore molto curabile, ma la chemioterapia può ridurre la fertilità: la crioconservazione del seme va proposta prima di cominciare."
  },
  basedow: {
    dopo: "una settimana", espr: "neutro",
    dice: "Ho portato tutto. Il cuore batte ancora forte e ho perso altri due chili.",
    referti: [["TSH", "meno di 0,01 mUI/l", "0,4-4", "+"], ["FT4", "3,4 ng/dl", "0,8-1,8", "+"], ["FT3", "9,6 pg/ml", "2,3-4,2", "+"], ["Anticorpi anti-recettore del TSH (TRAb)", "9,8 UI/l", "sotto 1,8", "+"], ["Ecografia tiroidea con color-Doppler", "Tiroide ingrandita e ipoecogena, con vascolarizzazione molto aumentata", "", "+"]],
    q1: ["Ipertiroidismo da morbo di Basedow: TSH soppresso, ormoni alti e anticorpi contro il recettore del TSH", "Tiroidite subacuta, con la tiroide poco vascolarizzata", "Ipotiroidismo da tiroidite di Hashimoto"],
    q2: ["Metimazolo e propranololo, FT4 di controllo dopo 4-6 settimane, emocromo subito se compaiono febbre o mal di gola; smettere di fumare", "Levotiroxina per riportare il TSH nella norma", "Tiroidectomia d'urgenza, senza terapia medica"],
    why: "TSH soppresso con FT4 e FT3 alti è un ipertiroidismo; TRAb positivi e ghiandola molto vascolarizzata dicono Basedow. Il metimazolo si regola sull'FT4, perché il TSH resta basso per mesi. L'effetto avverso più temuto è l'agranulocitosi: con febbre o mal di gola si fa subito un emocromo. Il fumo peggiora l'oftalmopatia."
  },
  diabete: {
    dopo: "dieci giorni",
    dice: "Ho fatto tutti gli esami. Ho già tolto le bibite zuccherate, ma la notte i piedi continuano a formicolare.",
    referti: [["Glicemia a digiuno", "168 mg/dl", "70-99", "+"], ["Emoglobina glicata (HbA1c)", "8,1% (65 mmol/mol)", "sotto 5,7%", "+"], ["Colesterolo LDL", "148 mg/dl", "obiettivo legato al rischio", "+"], ["Filtrato glomerulare", "92 ml/min", "sopra 90"], ["Albuminuria (albumina/creatinina)", "85 mg/g", "sotto 30", "+"], ["Fondo dell'occhio", "Qualche microaneurisma: retinopatia diabetica non proliferante lieve", "", "+"], ["ECG", "Ritmo sinusale, nessuna alterazione", ""]],
    q1: ["Diabete di tipo 2 non controllato, già con danni ai piccoli vasi: albuminuria e retinopatia lieve", "Diabete ben compensato, senza danni d'organo", "Diabete di tipo 1 che richiede subito insulina"],
    q2: ["Metformina e una gliflozina, una statina, obiettivo di HbA1c intorno al 7%; ricontrollo fra 3 mesi e piedi da controllare a ogni visita", "Solo dieta, e nuovi esami fra un anno", "Insulina rapida ai pasti e nient'altro"],
    why: "Una HbA1c dell'8,1% conferma il diabete e un cattivo controllo. Albuminuria e microaneurismi sono danni microvascolari, come la neuropatia: oltre alla metformina conviene un farmaco che protegga reni e cuore (una gliflozina), e serve una statina perché il rischio cardiovascolare è alto. L'HbA1c si ricontrolla dopo 3 mesi."
  },
  monossido: {
    dopo: "dieci giorni", espr: "neutro",
    dice: "Siamo tutti a casa, per fortuna, e la stufa l'abbiamo buttata. Però da qualche giorno mi dimentico le cose, perdo il filo dei discorsi e mi gira la testa.",
    referti: [["Carbossiemoglobina all'arrivo in pronto soccorso", "24%", "sotto 3% (sotto 10% nei fumatori)", "+"], ["Troponina", "Nella norma", ""], ["ECG", "Tachicardia sinusale, nessun segno di ischemia", ""], ["Lettera di dimissione", "Ossigeno al 100% e una seduta di ossigeno iperbarico; tutta la famiglia trattata", ""], ["Sopralluogo dei vigili del fuoco", "Stufa a gas con combustione difettosa, in una stanza senza aerazione", "", "+"]],
    q1: ["Intossicazione importante da monossido (24%), causata dalla stufa difettosa, senza danni al cuore", "Intossicazione lieve, con valori normali per un fumatore", "Infarto miocardico dovuto all'ipossia"],
    q2: ["Pensare alla sindrome neurologica tardiva: visita neurologica e test della memoria; un rilevatore di monossido in casa", "Rassicurarlo: è solo l'ansia dopo lo spavento", "Ripetere la carbossiemoglobina per spiegare i sintomi"],
    why: "Una carbossiemoglobina del 24% indica un'intossicazione seria. Da pochi giorni a qualche settimana dopo, anche dopo una buona terapia, può comparire la sindrome neurologica tardiva: memoria, attenzione, umore e movimenti. Va riconosciuta e seguita dal neurologo; la carbossiemoglobina ormai è normale e non serve ripeterla. Un rilevatore di monossido protegge tutta la famiglia."
  },
  warfarin: {
    dopo: "tre giorni",
    dice: "I lividi stanno passando e le gengive non sanguinano più. Posso ricominciare il warfarin come prima?",
    referti: [["INR il primo giorno", "6,8", "obiettivo 2,5-3,5 (valvola mitralica meccanica)", "+"], ["INR di controllo, dopo 48 ore", "3,1", "obiettivo 2,5-3,5"], ["Emoglobina", "11,6 g/dl", "12-16", "+"], ["Piastrine", "214.000/µl", "150.000-400.000"], ["Esame delle urine", "Emazie 5-10 per campo", "0-2", "+"], ["Funzione renale ed epatica", "Nella norma per l'età", ""]],
    q1: ["INR rientrato nell'intervallo giusto dopo lo stop e la vitamina K; lieve anemia e ancora un po' di sangue nelle urine", "INR ancora pericolosamente alto", "Anemia grave da emorragia interna"],
    q2: ["Riprendere il warfarin a dose aggiustata, INR ogni settimana finché è stabile, niente FANS (paracetamolo per l'artrosi); ripetere l'esame delle urine", "Passare a un anticoagulante diretto, che non richiede controlli", "Riprendere la dose di prima e ricontrollare l'INR fra tre mesi"],
    why: "Tolti i farmaci che interferivano e data poca vitamina K, l'INR è tornato nell'intervallo giusto. Con una valvola meccanica il warfarin è indispensabile e gli anticoagulanti diretti sono controindicati: si riprende con controlli ravvicinati. Per il dolore dell'artrosi meglio il paracetamolo; se il sangue nelle urine non sparisce con l'INR giusto, va studiato."
  },
  tbc: {
    dopo: "due settimane",
    dice: "Prendo le quattro medicine tutti i giorni e la tosse è già meno forte. Ho visto che l'urina è diventata arancione: è normale? E il mio bambino?",
    referti: [["Radiografia del torace", "Infiltrato con una piccola caverna all'apice destro", "", "+"], ["Escreato, esame microscopico", "Bacilli alcol-acido resistenti presenti", "", "+"], ["Test molecolare sull'escreato", "Mycobacterium tuberculosis, senza resistenza alla rifampicina", "", "+"], ["Test HIV", "Negativo", ""], ["Transaminasi dopo 2 settimane di terapia", "ALT 34 U/l", "sotto 40"]],
    q1: ["Tubercolosi polmonare cavitaria e contagiosa, sensibile alla rifampicina; HIV negativo", "Tubercolosi latente, non contagiosa", "Polmonite batterica comune con un ascesso"],
    q2: ["L'urina arancione è la rifampicina: continuare la terapia; il bambino, sotto i 5 anni, va visitato, testato e messo in terapia preventiva", "Sospendere la rifampicina, che colora le urine", "Il bambino non ha sintomi: nessun controllo"],
    why: "Bacilli nell'escreato e una caverna dicono malattia attiva e contagiosa; il test molecolare esclude la resistenza alla rifampicina, quindi lo schema standard funziona. La rifampicina colora di arancione urina, lacrime e sudore: è innocuo. I bambini piccoli che vivono con un malato rischiano forme gravi: dopo aver escluso la malattia si trattano in via preventiva."
  },
  legionella: {
    dopo: "tre settimane",
    dice: "Mi hanno dimesso dopo sei giorni. Ho ancora un po' di tosse e mi stanco presto, ma la febbre è sparita. Mia moglie può prenderla da me?",
    referti: [["Antigene urinario per Legionella", "Positivo (sierogruppo 1)", "", "+"], ["Radiografia del torace al ricovero", "Addensamento del lobo inferiore destro", "", "+"], ["Sodio al ricovero", "128 mmol/l", "135-145", "+"], ["Sodio alla dimissione", "137 mmol/l", "135-145"], ["Lettera di dimissione", "Levofloxacina per 10 giorni in tutto; caso notificato all'ASL", ""]],
    q1: ["Polmonite da Legionella del lobo inferiore destro, con un'iponatriemia ora risolta", "Polmonite da pneumococco resistente agli antibiotici", "Tubercolosi polmonare"],
    q2: ["No, non passa da persona a persona; completare l'antibiotico e fare una radiografia di controllo fra 6-8 settimane", "Isolare in casa lui e la moglie per due settimane", "Ripetere l'antigene urinario finché diventa negativo"],
    why: "La Legionella si prende respirando goccioline d'acqua contaminata (impianti, docce, vasche idromassaggio), non da un'altra persona: la notifica serve a trovare la fonte, qui probabilmente la nave. L'antigene urinario può restare positivo per settimane e non va ripetuto. In un ex fumatore sopra i 50 anni la radiografia di controllo esclude un tumore nascosto dall'addensamento."
  },
  scompenso: {
    dopo: "due settimane",
    dice: "Con la pastiglia per urinare ho perso tre chili e la notte respiro meglio. Le caviglie sono quasi sgonfie.",
    referti: [["NT-proBNP", "4.800 pg/ml", "sotto 125", "+"], ["Ecocardiogramma", "Ventricolo sinistro dilatato, parete anteriore che non si muove, frazione d'eiezione 30%", "sopra 50%", "+"], ["ECG", "Tachicardia sinusale; onde Q nelle derivazioni anteriori (vecchio infarto)", "", "+"], ["Radiografia del torace", "Cuore ingrandito, congestione polmonare e piccolo versamento a destra", "", "+"], ["Creatinina", "1,3 mg/dl", "0,7-1,2", "+"], ["Potassio", "4,1 mmol/l", "3,5-5"]],
    q1: ["Scompenso cardiaco a frazione d'eiezione ridotta (30%), da un vecchio infarto anteriore", "Scompenso a frazione d'eiezione conservata, da ipertensione", "Insufficienza respiratoria da BPCO, con il cuore normale"],
    q2: ["Diuretico alla dose più bassa che basta; riprendere il beta-bloccante e aggiungere sacubitril/valsartan, spironolattone e una gliflozina, con creatinina e potassio dopo 1-2 settimane", "Continuare solo il diuretico ad alte dosi", "Bere molto per proteggere i reni"],
    why: "Con una frazione d'eiezione sotto il 40% quattro classi di farmaci (beta-bloccante, sacubitril/valsartan al posto del ramipril, antialdosteronico, gliflozina) allungano la vita e riducono i ricoveri; il diuretico toglie i sintomi ma non cambia la prognosi. Si introducono a dosi basse, controllando pressione, creatinina e potassio; il peso ogni mattina segnala presto un nuovo accumulo di liquidi."
  },
  tvp: {
    dopo: "dieci giorni",
    dice: "Prendo l'anticoagulante e la gamba è molto meno gonfia. Mia madre ha avuto una trombosi dopo il parto: devo fare gli esami per la trombofilia?",
    referti: [["Ecocolordoppler venoso", "Trombosi delle vene femorale comune e poplitea a sinistra: vene non comprimibili", "", "+"], ["Emocromo e piastrine", "Nella norma", ""], ["Creatinina", "0,7 mg/dl", "0,6-1,1"], ["PT e aPTT, prima della terapia", "Nella norma", ""]],
    q1: ["Trombosi venosa profonda prossimale della gamba sinistra, con esami del sangue normali", "Trombosi venosa superficiale, che non richiede anticoagulanti", "Esame negativo: la trombosi è esclusa"],
    q2: ["Anticoagulante per almeno 3 mesi; niente più estrogeni (meglio un progestinico o la spirale al rame); smettere di fumare; la trombofilia non ora, perché non cambierebbe la terapia", "Sospendere l'anticoagulante ora che la gamba si è sgonfiata", "Riprendere la pillola, tanto ora prende l'anticoagulante"],
    why: "La trombosi è prossimale (femorale e poplitea), la più a rischio di embolia polmonare. È provocata da fattori che si possono togliere, la pillola con estrogeni e il volo lungo: di solito bastano 3 mesi di anticoagulante, ma gli estrogeni non vanno più presi. Gli esami per la trombofilia durante la fase acuta o con l'anticoagulante sono poco affidabili, e qui non cambierebbero la cura."
  },
  pielonefrite: {
    dopo: "cinque giorni",
    dice: "La febbre è passata il terzo giorno di antibiotico e il fianco non fa quasi più male. Alla fine devo rifare la coltura?",
    referti: [["Esame delle urine", "Leucociti molto numerosi, nitriti positivi, batteri", "", "+"], ["Urinocoltura", "Escherichia coli oltre 100.000 UFC/ml: sensibile a ciprofloxacina, resistente ad ampicillina", "", "+"], ["PCR", "9,6 mg/dl", "sotto 0,5", "+"], ["Globuli bianchi", "15.400/µl", "4.000-10.000", "+"], ["Creatinina", "0,8 mg/dl", "0,6-1,1"], ["Test di gravidanza", "Negativo", ""], ["Ecografia renale", "Reni normali: nessuna dilatazione, nessun calcolo", ""]],
    q1: ["Pielonefrite da E. coli sensibile alla ciprofloxacina, senza ostruzioni né calcoli", "Infezione da un germe resistente all'antibiotico scelto", "Contaminazione del campione: l'infezione non c'è"],
    q2: ["Completare i 7 giorni di ciprofloxacina; nessuna coltura di controllo se sta bene; tornare se i sintomi riprendono", "Urinocoltura ogni mese per sei mesi", "Aggiungere un secondo antibiotico per sicurezza"],
    why: "Il germe è sensibile all'antibiotico scelto, la febbre è scesa entro 72 ore e l'ecografia esclude ostruzioni: basta completare la terapia. In una donna non incinta che sta bene la coltura di controllo non serve; si ripete solo se i sintomi persistono o ritornano. Se la febbre non fosse scesa in 72 ore, si sarebbero cercati un ascesso o un'ostruzione."
  },
  ipb: {
    dopo: "un mese",
    dice: "Con la tamsulosina mi alzo due volte per notte invece di quattro. Però la mattina, quando mi alzo in piedi, mi gira un po' la testa.",
    referti: [["PSA", "3,2 ng/ml", "sotto 6,5 a 70-79 anni"], ["Esame delle urine e creatinina", "Nella norma", ""], ["Ecografia vescico-prostatica", "Prostata di 55 ml; residuo dopo la minzione 120 ml", "residuo sotto 50 ml", "+"], ["Punteggio dei sintomi (IPSS)", "21: sintomi gravi", "0-7 lievi", "+"]],
    q1: ["Ipertrofia prostatica benigna voluminosa, con residuo urinario e sintomi gravi; PSA compatibile con l'età e il volume", "Tumore della prostata: il PSA è troppo alto", "Vescica neurologica da diabete"],
    q2: ["Aggiungere la finasteride; tamsulosina la sera e alzarsi lentamente; ricordare che dopo 6 mesi la finasteride dimezza il PSA", "Sospendere tutto e programmare una prostatectomia radicale", "Catetere vescicale a permanenza"],
    why: "Con una prostata grande, oltre 30-40 ml, un inibitore della 5-alfa-reduttasi riduce il volume e il rischio di ritenzione e di intervento. La finasteride dimezza il PSA dopo circa 6 mesi: nei controlli il valore va raddoppiato. Il capogiro alzandosi è l'ipotensione ortostatica degli alfa-litici."
  },
  "ernia-discale": {
    dopo: "sei settimane",
    dice: "Il dolore alla gamba è sceso da 8 a 3. Mio cognato mi ha convinto a fare una risonanza privatamente e c'è scritto «ernia»: devo operarmi?",
    referti: [["Risonanza della colonna lombare", "Ernia del disco L5-S1 posterolaterale sinistra, che tocca la radice S1", "", "+"], ["Altri livelli", "Protrusioni discali L3-L4 e L4-L5, senza compressioni", ""], ["Visita di oggi", "Lasègue negativo; forza normale; riflesso achilleo sinistro ancora ridotto", ""]],
    q1: ["Ernia L5-S1 che spiega i sintomi; le protrusioni sono comuni e senza importanza; la radicolopatia sta migliorando", "Le protrusioni a più livelli indicano una malattia grave della colonna", "L'ernia è un reperto casuale, che non c'entra con il dolore"],
    q2: ["Continuare con il movimento e la fisioterapia: migliora, non ha deficit di forza né segni di allarme, quindi non serve operare", "Intervento chirurgico, perché la risonanza mostra un'ernia", "Riposo assoluto a letto per un mese"],
    why: "Gran parte delle ernie con sciatica migliora in 6-12 settimane, e molte si riassorbono. L'intervento si considera se il dolore non passa, se la forza peggiora o se compare una sindrome della cauda equina. Le protrusioni si trovano anche in tante persone senza dolore: si cura il paziente, non la risonanza."
  },
  femore: {
    dopo: "tre settimane",
    dice: "Sono a casa da una settimana e cammino con il deambulatore. Mia figlia vuole sapere come evitare un'altra caduta.",
    referti: [["Lettera di dimissione", "Endoprotesi dell'anca destra il giorno dopo l'arrivo; carico concesso dal secondo giorno", ""], ["Emoglobina alla dimissione", "10,4 g/dl", "12-16", "+"], ["Vitamina D (25-OH)", "9 ng/ml", "sopra 30", "+"], ["Calcio", "9,1 mg/dl", "8,5-10,5"], ["Filtrato glomerulare", "52 ml/min", "sopra 60", "+"]],
    q1: ["Frattura operata con successo; lieve anemia dopo l'intervento e una grave carenza di vitamina D", "Infezione della protesi", "Insufficienza renale acuta: sospendere tutti i farmaci"],
    q2: ["Vitamina D e calcio, poi riprendere un farmaco per l'osteoporosi anche senza densitometria; fisioterapia, sospendere piano il lorazepam serale e mettere in sicurezza la casa", "Riposo a letto per due mesi, per non rischiare", "Nessuna terapia per le ossa: alla sua età non serve più"],
    why: "Una frattura del femore cadendo da in piedi è una frattura da fragilità: vuol dire osteoporosi e un rischio alto di altre fratture, soprattutto nel primo anno. La terapia (un bisfosfonato o il denosumab) si comincia senza aspettare la densitometria, dopo aver corretto la vitamina D. Muoversi presto riduce le complicanze; prevenire le cadute, anche togliendo i sedativi, è l'altra metà della cura."
  },
  pneumotorace: {
    dopo: "dieci giorni",
    dice: "Respiro di nuovo bene. Fra un mese ho un volo per le vacanze e vorrei ricominciare con le immersioni. E fumo ancora, lo so.",
    referti: [["Radiografia al pronto soccorso", "Pneumotorace destro ampio, oltre 2 cm all'ilo", "", "+"], ["Lettera di dimissione", "Drenaggio toracico per 3 giorni; polmone riespanso", ""], ["TC del torace", "Piccole bolle sotto la pleura all'apice destro", "", "+"], ["Radiografia di controllo", "Polmone completamente riespanso", ""]],
    q1: ["Pneumotorace spontaneo primario ampio, risolto con il drenaggio; le bolle apicali spiegano il rischio di recidiva", "Il polmone è ancora collassato", "Enfisema polmonare diffuso da BPCO"],
    q2: ["Smettere di fumare, tabacco e cannabis; volare si può con il polmone riespanso da almeno una settimana; immersioni vietate, se non dopo un intervento che prevenga le recidive", "Nessuna limitazione: può fare tutto da subito", "Intervento chirurgico d'urgenza adesso, anche se sta bene"],
    why: "Dopo un primo pneumotorace il rischio di recidiva è circa del 30%, e il fumo lo aumenta molto. In volo l'aria rimasta nel torace si espande: si aspetta almeno una settimana dalla guarigione confermata dalla radiografia. Sott'acqua una recidiva può essere mortale: le immersioni sono vietate per sempre, a meno di una pleurectomia."
  },
  bpco: {
    dopo: "sei settimane",
    dice: "Il catarro è tornato bianco e il fiato è come prima. Sono sceso a dieci sigarette al giorno.",
    referti: [["Radiografia del torace, all'inizio", "Polmoni iperespansi, nessun addensamento né pneumotorace", ""], ["Emogasanalisi, all'inizio", "pH 7,38; pCO2 48 mmHg; pO2 62 mmHg", "pCO2 35-45; pO2 80-100", "+"], ["Spirometria dopo broncodilatatore", "FEV1/FVC 0,58; FEV1 52% del teorico", "FEV1/FVC sopra 0,70", "+"], ["Saturazione a riposo, oggi", "95%", ""]],
    q1: ["Ostruzione bronchiale che non si risolve con il broncodilatatore: BPCO moderata (FEV1 52%)", "Spirometria normale: è asma", "Deficit restrittivo da fibrosi polmonare"],
    q2: ["Smettere del tutto di fumare, con un aiuto; terapia di fondo con due broncodilatatori a lunga durata (LAMA e LABA); vaccini e riabilitazione respiratoria", "Ossigeno a lungo termine a casa", "Cortisone per bocca tutti i giorni"],
    why: "Un rapporto FEV1/FVC sotto 0,70 dopo il broncodilatatore conferma un'ostruzione persistente, cioè la BPCO; con il FEV1 al 52% è di grado moderato (GOLD 2). Dopo una riacutizzazione conviene una terapia di fondo con LAMA e LABA. Smettere di fumare è l'unica cosa che rallenta la perdita di funzione; l'ossigeno a lungo termine serve solo con una pO2 a riposo molto bassa (sotto 55 mmHg)."
  },
  melanoma: {
    dopo: "due settimane", espr: "neutro",
    dice: "Il chirurgo mi ha detto che il neo era un melanoma. Ho portato il referto: e adesso?",
    referti: [["Esame istologico", "Melanoma a diffusione superficiale", "", "+"], ["Spessore di Breslow", "1,4 mm", "", "+"], ["Ulcerazione", "Assente", ""], ["Margini", "Liberi, a 2 mm", ""]],
    q1: ["Melanoma di 1,4 mm di spessore, senza ulcerazione, asportato completamente (pT2a)", "Nevo displastico benigno: nessun'altra cura", "Melanoma in situ, che non richiede altro"],
    q2: ["Allargamento dei margini di 1-2 cm e biopsia del linfonodo sentinella; poi controlli della pelle regolari e protezione dal sole, anche al lavoro", "Radioterapia sulla cicatrice e nient'altro", "Chemioterapia subito"],
    why: "Lo spessore di Breslow guida tutto. Fra 1 e 2 mm si allarga la cicatrice di 1-2 cm e si fa la biopsia del linfonodo sentinella (indicata sopra 0,8 mm), che dice se il tumore ha raggiunto i linfonodi. Chi ha avuto un melanoma rischia di averne altri: servono controlli della pelle per anni."
  },
  psoriasi: {
    dopo: "un mese",
    dice: "Con la crema le placche vanno meglio. Però da tre settimane ho un dito del piede gonfio come una salsiccia e la mattina le mani sono rigide.",
    referti: [["Pressione", "128/82 mmHg", "sotto 140/90"], ["Glicemia a digiuno", "106 mg/dl", "70-99", "+"], ["Colesterolo LDL", "142 mg/dl", "sotto 115", "+"], ["Trigliceridi", "210 mg/dl", "sotto 150", "+"], ["Visita di oggi", "Placche ridotte; secondo dito del piede destro gonfio e dolente per tutta la lunghezza (dattilite)", "", "+"]],
    q1: ["Alterata glicemia a digiuno e dislipidemia; il dito «a salsicciotto» è una dattilite, segno di artrite psoriasica", "Gotta del dito del piede", "Esami normali e una contusione del dito"],
    q2: ["Invio al reumatologo per l'artrite psoriasica, che spesso richiede un farmaco sistemico (metotrexato o un biologico); dieta e movimento per il metabolismo", "Aumentare il cortisone in crema", "Antibiotico per un'infezione del dito"],
    why: "Fino a una persona con psoriasi su tre sviluppa un'artrite psoriasica: la dattilite e la rigidità al mattino sono segnali da riconoscere presto, prima che le articolazioni si danneggino. La psoriasi si associa anche alla sindrome metabolica e a un rischio cardiovascolare più alto: per questo si controllano glicemia e lipidi."
  },
  colecistite: {
    dopo: "due settimane",
    dice: "Mi hanno operata il secondo giorno e sto bene, le ferite sono guarite. Ma adesso che non ho più la cistifellea, cosa posso mangiare?",
    referti: [["Lettera di dimissione", "Colecistectomia laparoscopica precoce; decorso regolare", ""], ["Esame istologico della colecisti", "Colecistite acuta con calcoli; nessuna lesione maligna", "", "+"], ["Bilirubina alla dimissione", "0,8 mg/dl", "sotto 1,2"], ["Lipasi", "Nella norma", ""]],
    q1: ["Colecistite acuta da calcoli, curata asportando la colecisti; nessun tumore e nessun ostacolo alla bile", "Un calcolo rimasto nella via biliare principale", "Tumore della colecisti"],
    q2: ["Dieta libera, senza restrizioni; tornare subito se compaiono ittero, febbre o il dolore di prima", "Dieta senza grassi per tutta la vita", "Ecografia dell'addome ogni sei mesi"],
    why: "Dopo la colecistectomia la bile scende di continuo nell'intestino: non serve nessuna dieta particolare, al massimo per qualche settimana i pasti molto grassi danno un po' di diarrea. Febbre, ittero o il dolore di prima fanno pensare a un calcolo rimasto nel coledoco, da cercare con gli esami del sangue e l'ecografia."
  },
  cirrosi: {
    dopo: "un mese", espr: "neutro",
    dice: "Non bevo più da quattro settimane, glielo giuro. Con le pastiglie la pancia è calata un po'.",
    referti: [["Ecografia con Doppler", "Fegato piccolo e irregolare, milza di 15 cm, ascite moderata, vena porta dilatata", "", "+"], ["Piastrine", "82.000/µl", "150.000-400.000", "+"], ["INR", "1,6", "0,8-1,2", "+"], ["Albumina", "2,8 g/dl", "3,5-5", "+"], ["Bilirubina", "2,4 mg/dl", "sotto 1,2", "+"], ["HBsAg e anti-HCV", "Negativi", ""], ["Liquido ascitico", "Neutrofili 90/mm³; gradiente di albumina siero-ascite 1,7 g/dl", "neutrofili sotto 250"], ["Gastroscopia", "Varici esofagee grandi, con segni rossi", "", "+"]],
    q1: ["Cirrosi scompensata con ipertensione portale e varici grandi a rischio di sanguinare; nessuna peritonite batterica", "Peritonite batterica spontanea", "Epatite C cronica"],
    q2: ["Prevenire il sanguinamento delle varici (carvedilolo o legatura); niente alcol, diuretici e poco sale; ecografia ogni 6 mesi per il tumore del fegato", "Paracentesi evacuativa ogni settimana come unica cura", "Antibiotico a lungo termine per la peritonite"],
    why: "Con meno di 250 neutrofili nel liquido non c'è peritonite batterica spontanea; il gradiente sopra 1,1 dice che l'ascite viene dall'ipertensione portale. Le varici grandi con segni rossi rischiano di sanguinare: si previene con un beta-bloccante non selettivo (carvedilolo o propranololo) o con la legatura. Ogni cirrotico fa un'ecografia ogni 6 mesi per l'epatocarcinoma; smettere di bere è ciò che migliora di più la prognosi."
  },
  "artrite-reumatoide": {
    dopo: "tre mesi",
    dice: "Il reumatologo mi ha dato il metotrexato. Le mani vanno molto meglio e la mattina la rigidità dura pochi minuti. Ho portato gli esami di controllo.",
    referti: [["Anti-CCP, prima della terapia", "210 U/ml", "sotto 17", "+"], ["Fattore reumatoide, prima della terapia", "86 UI/ml", "sotto 14", "+"], ["Radiografia di mani e piedi, prima della terapia", "Osteoporosi vicino alle articolazioni, nessuna erosione", ""], ["PCR oggi", "0,6 mg/dl", "sotto 0,5", "+"], ["Transaminasi oggi (ALT)", "31 U/l", "sotto 40"], ["Emocromo oggi", "Nella norma", ""]],
    q1: ["Artrite reumatoide con anti-CCP alti, ancora senza erosioni, che risponde alla terapia; esami di sicurezza normali", "Il metotrexato ha danneggiato il fegato", "Artrosi delle mani"],
    q2: ["Continuare il metotrexato una volta alla settimana con l'acido folico; emocromo e transaminasi ogni 2-3 mesi; poco alcol, vaccini e smettere di fumare", "Prenderlo tutti i giorni, così funziona meglio", "Sospenderlo ora che sta bene"],
    why: "Gli anti-CCP sono molto specifici e annunciano una malattia più aggressiva: si cura presto, prima che compaiano le erosioni. Il metotrexato si prende una sola volta alla settimana (prenderlo ogni giorno per errore può essere mortale), con l'acido folico, e richiede controlli del sangue e del fegato. Qui funziona: la PCR è quasi normale."
  },
  gotta: {
    dopo: "sei settimane",
    dice: "L'attacco è passato in pochi giorni con la colchicina. Però è il secondo in due anni: c'è qualcosa per non averne altri?",
    referti: [["Liquido dell'articolazione", "Cristalli aghiformi con birifrangenza negativa; 25.000 globuli bianchi/µl; coltura negativa", "", "+"], ["Uricemia durante l'attacco", "6,4 mg/dl", "sotto 7"], ["Uricemia oggi", "9,2 mg/dl", "sotto 7", "+"], ["Creatinina", "1,0 mg/dl", "0,7-1,2"], ["Glicemia a digiuno", "112 mg/dl", "70-99", "+"], ["Trigliceridi", "260 mg/dl", "sotto 150", "+"]],
    q1: ["Gotta confermata dai cristalli di urato: l'uricemia era normale durante l'attacco ma è alta a distanza", "Artrite settica dell'alluce", "Pseudogotta da cristalli di pirofosfato di calcio"],
    q2: ["Allopurinolo a dose bassa da aumentare fino a un'uricemia sotto 6, con la colchicina nei primi mesi; un antipertensivo al posto del tiazidico; meno alcol, birra e bibite zuccherate", "Nessuna terapia: durante l'attacco l'uricemia era normale", "Allopurinolo solo durante gli attacchi"],
    why: "I cristalli aghiformi a birifrangenza negativa sono di urato (quelli di pirofosfato sono romboidali e positivi). Durante l'attacco l'uricemia può essere normale: va misurata dopo. Con attacchi ripetuti, uricemia sopra 8 e ipertensione si comincia una terapia per abbassare l'acido urico, con un obiettivo preciso (sotto 6 mg/dl); all'inizio può scatenare attacchi, che la colchicina previene. L'idroclorotiazide alza l'uricemia: meglio un altro antipertensivo, come il losartan."
  },
  bell: {
    dopo: "tre settimane",
    dice: "Ho finito il cortisone. Il viso si muove un po' di più ogni giorno, ma la notte tengo ancora l'occhio coperto.",
    referti: [["Visita oculistica", "Cornea sinistra integra, nessuna lesione da esposizione", ""], ["Glicemia, prima del cortisone", "88 mg/dl", "70-99"], ["Visita di oggi", "A sinistra chiude quasi del tutto l'occhio e alza un po' il sopracciglio; il sorriso è ancora asimmetrico", "", "+"]],
    q1: ["Paralisi del facciale in miglioramento, con la cornea protetta; nessun segno di un'altra causa", "Peggioramento: è un ictus", "Grave lesione della cornea da esposizione"],
    q2: ["Continuare a proteggere l'occhio finché non si chiude bene e rivederla fra qualche settimana; risonanza solo se a 3-4 mesi non c'è ripresa o compaiono altri segni", "Risonanza magnetica urgente", "Un secondo ciclo di cortisone ad alte dosi"],
    why: "Con il cortisone più di otto persone su dieci guariscono del tutto dalla paralisi di Bell, quasi sempre entro tre mesi; i primi movimenti nelle prime settimane sono un buon segno. Finché la palpebra non si chiude bene la cornea va protetta. Se non c'è ripresa in 3-4 mesi, o compaiono altri disturbi, si cerca un'altra causa con la risonanza."
  },
  glaucoma: {
    dopo: "una settimana",
    dice: "Ci vedo di nuovo bene dall'occhio destro. Ho un raffreddore: posso prendere le gocce per il naso? E la pastiglia per la vescica la riprendo?",
    referti: [["Lettera dell'oculista", "Glaucoma acuto ad angolo chiuso dell'occhio destro, pressione 58 mmHg all'arrivo; iridotomia laser a destra", "", "+"], ["Pressione oculare oggi", "16 mmHg a destra, 17 a sinistra", "10-21"], ["Gonioscopia dell'occhio sinistro", "Angolo stretto, a rischio di chiusura", "", "+"]],
    q1: ["Attacco di glaucoma acuto risolto con l'iridotomia; anche l'occhio sinistro ha l'angolo stretto ed è a rischio", "Glaucoma cronico ad angolo aperto in entrambi gli occhi", "Pressione dell'occhio ancora troppo alta"],
    q2: ["Iridotomia preventiva anche a sinistra; niente decongestionanti, antistaminici sedativi né ossibutinina: per la vescica un farmaco non anticolinergico (mirabegron)", "Nessun altro trattamento: l'attacco è passato", "Collirio di atropina per far riposare l'occhio"],
    why: "Chi ha avuto un attacco in un occhio ha un rischio alto di averlo anche nell'altro, se l'angolo è stretto: l'iridotomia preventiva lo protegge. Molti farmaci comuni dilatano la pupilla e possono chiudere l'angolo: decongestionanti, antistaminici sedativi, anticolinergici come l'ossibutinina, che qui ha scatenato l'attacco."
  },
  mononucleosi: {
    dopo: "dieci giorni", espr: "neutro",
    dice: "Il mal di gola è passato, ma sono ancora stanchissima. Sabato c'è una partita di pallavolo importante: posso giocare?",
    referti: [["Emocromo", "Globuli bianchi 13.200/µl: linfociti 62%, di cui 18% atipici", "linfociti 20-40%", "+"], ["Anticorpi eterofili (monotest)", "Positivo", "", "+"], ["Anti-VCA IgM per EBV", "Positivi", "", "+"], ["ALT", "112 U/l", "sotto 40", "+"]],
    q1: ["Mononucleosi da virus di Epstein-Barr, con linfociti atipici e una lieve epatite", "Leucemia acuta", "Epatite virale B"],
    q2: ["Niente pallavolo né sforzi per almeno 3-4 settimane dall'inizio della malattia, perché la milza ingrandita può rompersi; transaminasi da ricontrollare", "Può giocare, ora che la gola sta bene", "Cortisone per far passare la stanchezza"],
    why: "Linfocitosi con linfociti atipici, monotest positivo e IgM contro il capside virale confermano l'infezione acuta da EBV; le transaminasi salgono spesso e tornano normali da sole. La milza è ingrandita anche quando non si sente: nelle prime 3-4 settimane un colpo o uno sforzo possono romperla. La stanchezza può durare settimane; il cortisone si usa solo per le complicanze, come tonsille che ostruiscono il respiro."
  },
  meningite: {
    dopo: "un mese",
    dice: "Sono stato dieci giorni in ospedale. Ora sto bene, ma da un orecchio sento meno, come se fosse tappato.",
    referti: [["Liquor", "Torbido; 3.200 globuli bianchi/µl, quasi tutti neutrofili; glucosio 18 mg/dl; proteine 260 mg/dl", "glucosio sopra 45; proteine sotto 45", "+"], ["PCR sul liquor", "Neisseria meningitidis, gruppo B", "", "+"], ["Emocolture", "Neisseria meningitidis", "", "+"], ["Lettera di dimissione", "Ceftriaxone per 7 giorni; profilassi dei contatti stretti fatta dall'ASL", ""]],
    q1: ["Meningite batterica da meningococco B con sepsi, curata; i contatti stretti hanno avuto la profilassi", "Meningite virale, senza conseguenze", "Encefalite da herpes"],
    q2: ["Audiometria e visita otorinolaringoiatrica subito: la sordità è la complicanza più frequente e, se grave, va trattata presto", "Nessun controllo: l'udito torna sempre da solo", "Ripetere la rachicentesi per controllare la guarigione"],
    why: "Liquor torbido con neutrofili, glucosio basso e proteine alte indica una meningite batterica; PCR ed emocolture identificano il meningococco. La perdita dell'udito è la complicanza più comune: si controlla in tutti entro 4 settimane, perché una sordità grave va valutata in fretta per l'impianto cocleare (dopo una meningite la coclea può ossificarsi)."
  },
  ictus: {
    dopo: "tre settimane",
    dice: "Parlo quasi bene, ogni tanto cerco le parole. In ospedale mi hanno dato tante pastiglie nuove: devo prenderle tutte?",
    referti: [["TC all'arrivo", "Nessuna emorragia; all'angio-TC occlusione dell'arteria cerebrale media sinistra", "", "+"], ["Lettera di dimissione", "Trombolisi e trombectomia: arteria riaperta", ""], ["Risonanza di controllo", "Piccola area di infarto fronto-insulare sinistra", "", "+"], ["ECG", "Fibrillazione atriale, frequenza 78", "", "+"], ["Ecocardiogramma", "Atrio sinistro dilatato; frazione d'eiezione 55%", ""]],
    q1: ["Ictus ischemico cardioembolico da fibrillazione atriale senza anticoagulante, con un piccolo infarto residuo", "Emorragia cerebrale", "Attacco ischemico transitorio senza lesioni"],
    q2: ["Anticoagulante orale tutti i giorni, senza più sospenderlo da solo (meglio un anticoagulante diretto); logopedia; pressione e colesterolo sotto controllo", "Aspirina, che basta per la fibrillazione atriale", "Nessuna terapia per il sangue, per non rischiare emorragie"],
    why: "Con la fibrillazione atriale il trombo si forma nell'atrio: l'ictus è arrivato dopo che l'anticoagulante era stato sospeso. Per prevenirne un altro serve l'anticoagulante (meglio uno diretto), non l'aspirina, e va spiegato bene perché non si sospende mai da soli. La logopedia aiuta a recuperare il linguaggio."
  },
  parkinson: {
    dopo: "tre mesi",
    dice: "Con la levodopa il tremore della mano destra è molto migliorato e cammino meglio. Mia moglie dice che di notte continuo a urlare e a tirare calci nel sonno.",
    referti: [["Risonanza magnetica dell'encefalo", "Lieve atrofia adeguata all'età; nessuna lesione vascolare né idrocefalo", ""], ["SPECT con ioflupano (DaTscan)", "Captazione ridotta nello striato, più a sinistra", "", "+"], ["Visita neurologica", "Parkinsonismo prevalente a destra, con buona risposta alla levodopa", "", "+"]],
    q1: ["Malattia di Parkinson: niente cause secondarie alla risonanza, deficit di dopamina nello striato e buona risposta alla levodopa", "Parkinsonismo vascolare da piccoli infarti", "Idrocefalo normoteso"],
    q2: ["Continuare la levodopa alla dose più bassa che funziona e muoversi ogni giorno; il disturbo del sonno REM fa parte della malattia: letto sicuro e, se serve, melatonina", "Sospendere la levodopa: è lei a causare gli incubi", "Aloperidolo la sera per calmare il sonno"],
    why: "La risonanza normale esclude le cause secondarie, lo SPECT mostra il deficit di dopamina (dal lato opposto ai sintomi) e la buona risposta alla levodopa sostiene la malattia di Parkinson. Il disturbo comportamentale del sonno REM spesso precede la malattia di anni: si protegge chi dorme accanto e si può usare la melatonina. I neurolettici come l'aloperidolo peggiorano il parkinsonismo."
  },
  depressione: {
    dopo: "quattro settimane", espr: "triste",
    dice: "Dormo un po' meglio, ma l'umore è ancora giù. Le pastiglie i primi giorni mi davano nausea. Non funzionano, vero?",
    referti: [["TSH", "2,1 mUI/l", "0,4-4"], ["Emocromo e glicemia", "Nella norma", ""], ["GGT", "78 U/l", "sotto 38", "+"], ["Questionario PHQ-9, prima visita", "19: depressione moderatamente grave", "0-4", "+"], ["Rischio di suicidio, prima visita", "Pensieri di morte passivi, senza piano né intenzione; i figli come fattore protettivo", "", "+"]],
    q1: ["Depressione moderatamente grave senza cause organiche; GGT alta per l'alcol; nessun piano suicidario", "Ipotiroidismo, che spiega i sintomi", "Esami normali: non è depressione"],
    q2: ["Continuare la sertralina (l'effetto pieno arriva in 4-8 settimane, la dose si può aumentare) con la psicoterapia; ridurre l'alcol e rivalutare il rischio di suicidio a ogni visita", "Sospenderla e provare un farmaco diverso ogni settimana", "Aggiungere una benzodiazepina tutte le sere per mesi"],
    why: "Gli antidepressivi migliorano prima sonno ed energia, poi l'umore: l'efficacia si giudica dopo 4-8 settimane a una dose adeguata. Nelle prime settimane il rischio di suicidio va rivalutato a ogni controllo. La GGT alta fa pensare che l'alcol serale sia più di quanto detto: peggiora la depressione e il sonno."
  },
  panico: {
    dopo: "dieci giorni", espr: "ansia",
    dice: "Gli esami sono normali, ma gli attacchi continuano: ieri sono dovuto scendere dalla metro. Sono sicuro che c'è qualcosa al cuore.",
    referti: [["ECG", "Ritmo sinusale; PR, QRS e QT normali; nessuna preeccitazione", ""], ["TSH", "1,8 mUI/l", "0,4-4"], ["Emocromo e glicemia", "Nella norma", ""]],
    q1: ["Esami normali: nessuna causa cardiaca, tiroidea o metabolica degli attacchi", "ECG con una sindrome di Wolff-Parkinson-White", "Ipertiroidismo"],
    q2: ["Spiegare che gli esami escludono le cause organiche, senza ripeterli; psicoterapia cognitivo-comportamentale con esposizione graduale, eventualmente un SSRI; meno caffeina", "Altri esami: Holter, ecocardiogramma e prova da sforzo", "Una benzodiazepina tutti i giorni per un anno"],
    why: "Ripetere esami normali rinforza la paura di una malattia nascosta: aiuta di più spiegare il circolo vizioso del panico (sintomi del corpo, paura, altri sintomi). La terapia cognitivo-comportamentale con l'esposizione graduale alle situazioni evitate, come la metro, è la più efficace, da sola o con un SSRI; le benzodiazepine solo per brevi periodi, per il rischio di dipendenza."
  },
  appendicite: {
    dopo: "dieci giorni",
    dice: "Sta benissimo, corre già per casa. Quando può tornare a scuola e a fare sport?",
    referti: [["Emocromo", "Globuli bianchi 16.800/µl, neutrofili 84%", "4.500-13.500", "+"], ["PCR", "6,2 mg/dl", "sotto 0,5", "+"], ["Ecografia dell'addome", "Appendice di 9 mm, non comprimibile, con un po' di liquido intorno", "sotto 6 mm", "+"], ["Esame delle urine", "Nella norma", ""], ["Esame istologico", "Appendicite acuta flemmonosa, non perforata", "", "+"]],
    q1: ["Appendicite acuta non perforata, operata in laparoscopia senza complicanze", "Appendicite perforata con ascesso", "Linfadenite mesenterica: l'appendice era sana"],
    q2: ["A scuola appena se la sente, sport dopo 2-3 settimane; tornare subito con febbre, dolore o vomito", "Antibiotico per un mese", "Riposo a letto per un mese"],
    why: "Globuli bianchi e PCR alti, con un'appendice ingrossata e non comprimibile all'ecografia, sono il quadro tipico; l'istologia conferma un'appendicite non perforata. Dopo la laparoscopia il recupero è rapido: niente antibiotici lunghi e niente riposo prolungato. Febbre, dolore che torna o vomito nei giorni seguenti fanno pensare a un ascesso."
  },
  scarlattina: {
    dopo: "dieci giorni",
    dice: "La febbre è passata in un giorno con l'antibiotico. Adesso però le si spella la pelle delle dita: è normale?",
    referti: [["Test rapido per lo streptococco", "Positivo", "", "+"], ["Visita di oggi", "Gola normale; la pelle si squama sulla punta delle dita; cuore normale", ""]],
    q1: ["Scarlattina guarita: la pelle che si squama è la convalescenza tipica", "Malattia di Kawasaki", "Allergia all'amoxicillina"],
    q2: ["Finire i 10 giorni di amoxicillina; nessun esame; tornare se nelle prossime settimane compaiono urine scure, gonfiore o dolori alle articolazioni", "Tampone di controllo a tutta la classe", "Ricovero per sospetta malattia di Kawasaki"],
    why: "Nella scarlattina la pelle si squama, soprattutto su mani e piedi, una o due settimane dopo: è normale. I 10 giorni di antibiotico prevengono la febbre reumatica. Le complicanze tardive arrivano dopo settimane: urine scure e gonfiore (glomerulonefrite) o dolori alle articolazioni e febbre (febbre reumatica). Per la malattia di Kawasaki servono almeno cinque giorni di febbre."
  },
  ectopica: {
    dopo: "una settimana", espr: "neutro",
    dice: "Mi hanno fatto il metotrexato con una puntura e dicono che le beta stanno scendendo. Quando potrò riprovare ad avere un figlio?",
    referti: [["Beta-hCG il primo giorno", "1.850 mUI/ml", "", "+"], ["Ecografia transvaginale", "Utero vuoto; massa di 2,5 cm accanto all'ovaio sinistro, senza battito; poco liquido nel Douglas", "", "+"], ["Gruppo sanguigno", "A Rh positivo", ""], ["Beta-hCG al giorno 4 dopo il metotrexato", "1.960 mUI/ml", "", "+"], ["Beta-hCG al giorno 7", "1.420 mUI/ml", "", "+"]],
    q1: ["Gravidanza ectopica tubarica sinistra; il metotrexato funziona: le beta-hCG calano di più del 15% fra il giorno 4 e il giorno 7", "Il metotrexato non ha funzionato: serve l'intervento", "Aborto spontaneo di una gravidanza nell'utero"],
    q2: ["Beta-hCG ogni settimana fino a negativizzarsi; tornare subito con dolore forte o capogiri; aspettare almeno 3 mesi prima di una nuova gravidanza", "Nessun controllo: le beta scenderanno da sole", "Riprovare subito a concepire"],
    why: "Dopo il metotrexato le beta-hCG possono salire fino al quarto giorno; se fra il quarto e il settimo calano di almeno il 15%, la terapia funziona. Si controllano ogni settimana fino allo zero, perché finché ci sono la tuba può rompersi. Il metotrexato blocca i folati: per una nuova gravidanza si aspettano almeno 3 mesi, con l'acido folico."
  },
  preeclampsia: {
    dopo: "un mese",
    dice: "Il bambino è nato a 34 settimane e ora sta bene, è a casa con noi. Prendo ancora la pastiglia per la pressione: posso smettere? Allatto.",
    referti: [["Proteine/creatinina nelle urine, al ricovero", "0,9 mg/mg", "sotto 0,3", "+"], ["Piastrine, al ricovero", "118.000/µl", "150.000-400.000", "+"], ["Transaminasi e creatinina, al ricovero", "Nella norma", ""], ["Lettera di dimissione", "Taglio cesareo a 34 settimane per preeclampsia grave; solfato di magnesio; nifedipina", ""], ["Pressione oggi", "146/94 mmHg", "sotto 140/90", "+"]],
    q1: ["Preeclampsia grave con proteinuria e piastrine basse; la pressione è ancora alta dopo il parto", "Pressione normalizzata: si può sospendere tutto", "Insufficienza renale cronica"],
    q2: ["Continuare l'antipertensivo, compatibile con l'allattamento, scalandolo con misure frequenti; se a 3 mesi la pressione è ancora alta cercare un'ipertensione cronica; nella prossima gravidanza aspirina a basse dosi", "Sospendere l'antipertensivo per poter allattare", "Nessun controllo: la preeclampsia finisce con il parto"],
    why: "Dopo il parto la pressione può restare alta per settimane: si scala la terapia controllandola, e nifedipina, labetalolo ed enalapril sono compatibili con l'allattamento. Chi ha avuto una preeclampsia ha un rischio più alto di ipertensione e malattie cardiovascolari per tutta la vita, e di averla di nuovo: nella prossima gravidanza l'aspirina a basse dosi dalla 12ª settimana la riduce."
  },
  asbestosi: {
    dopo: "un mese", espr: "neutro",
    dice: "Ho fatto tutti gli esami e il certificato per l'INAIL è partito. Mio fratello lavorava con me al cantiere: deve fare qualcosa anche lui?",
    referti: [["TC del torace ad alta risoluzione", "Fibrosi interstiziale alle basi; placche pleuriche calcifiche da entrambi i lati", "", "+"], ["Spirometria", "Deficit restrittivo: capacità vitale forzata 68% del teorico", "sopra 80%", "+"], ["Diffusione alveolo-capillare (DLCO)", "52% del teorico", "sopra 80%", "+"], ["Test del cammino di 6 minuti", "380 metri; saturazione da 95% a 88%", "", "+"]],
    q1: ["Asbestosi: fibrosi alle basi con placche pleuriche, deficit restrittivo e diffusione ridotta, con desaturazione sotto sforzo", "BPCO con ostruzione bronchiale", "Mesotelioma pleurico"],
    q2: ["Seguire spirometria e DLCO nel tempo; vaccini, riabilitazione e ossigeno sotto sforzo; invitare il fratello alla sorveglianza sanitaria degli ex esposti all'amianto", "Cortisone ad alte dosi per far regredire la fibrosi", "Il fratello sta bene: nessun controllo"],
    why: "Placche pleuriche e fibrosi delle basi in chi ha respirato amianto indicano l'asbestosi; la spirometria è restrittiva e la diffusione è ridotta. La fibrosi non regredisce: si sorveglia la funzione e si cura l'insufficienza respiratoria. Chi è stato esposto, come il fratello, ha diritto a controlli regolari; amianto e fumo insieme moltiplicano il rischio di tumore del polmone."
  },
  "ipoacusia-rumore": {
    dopo: "tre settimane", espr: "neutro",
    dice: "Il medico competente dell'azienda dice che devo portare sempre le cuffie. Ma l'udito tornerà come prima?",
    referti: [["Audiometria tonale", "Calo neurosensoriale bilaterale e simmetrico, massimo a 4000 Hz (45 dB), con recupero a 8000 Hz", "sotto 25 dB", "+"], ["Impedenzometria", "Timpani e orecchio medio normali; riflessi stapediali presenti", ""]],
    q1: ["Ipoacusia neurosensoriale da rumore, con la tipica «tacca» a 4000 Hz; orecchio medio normale", "Ipoacusia trasmissiva da otite cronica", "Presbiacusia, che cala in modo uniforme verso le frequenze acute"],
    q2: ["Il danno non torna indietro ma si può fermare: protezioni sempre al lavoro e audiometria periodica; apparecchi acustici se il calo disturba la comunicazione", "Cortisone ad alte dosi per far tornare l'udito", "Inutile proteggersi ormai: il danno è fatto"],
    why: "Il rumore distrugge le cellule ciliate in modo permanente, soprattutto attorno ai 4000 Hz; il recupero a 8000 Hz la distingue dalla presbiacusia. Il calo si ferma se si smette di esporsi: per questo le protezioni sono essenziali e il medico competente controlla l'udito periodicamente. Gli apparecchi acustici aiutano quando la comunicazione diventa difficile."
  }
};
// le visite di controllo scritte dentro il paziente (campo ctrl) vanno nello stesso elenco
window.CortexPazienti.forEach(function (p) { if (p.ctrl) { window.CortexControlli[p.id] = p.ctrl; delete p.ctrl; } });
// le risposte giuste in forma breve, da mostrare fra le opzioni (il testo intero resta nella correzione)
window.CortexBrevi = {"sideropenica":{"dx":"Anemia sideropenica","tx":"Ferro per bocca per alcuni mesi","q1":"Anemia microcitica con le scorte di ferro esaurite","q2":"Ferro per bocca a giorni alterni per alcuni mesi"},"hodgkin":{"tx":"Ematologia subito: istologia, stadiazione, chemioterapia","q1":"Linfoma di Hodgkin in stadio II con sintomi B","q2":"Proporre la conservazione del seme prima della chemioterapia"},"basedow":{"tx":"Metimazolo e un beta-bloccante","q1":"Ipertiroidismo da morbo di Basedow","q2":"Metimazolo e propranololo, FT4 fra 4-6 settimane"},"diabete":{"dx":"Diabete mellito di tipo 2","tx":"Stile di vita, metformina e una gliflozina o un GLP-1","q1":"Diabete scompensato con danno dei piccoli vasi","q2":"Metformina, gliflozina e statina"},"monossido":{"dx":"Intossicazione da monossido","tx":"Ossigeno al 100% e pronto soccorso","q1":"Intossicazione importante da monossido","q2":"Pensare alla sindrome neurologica tardiva"},"warfarin":{"dx":"Sovradosaggio","tx":"Stop a warfarin e FANS, vitamina K","q1":"INR rientrato nell'intervallo giusto","q2":"Riprendere il warfarin a dose aggiustata"},"tbc":{"tx":"Isolamento, notifica e quattro farmaci per 2 mesi, poi due","q1":"Tubercolosi polmonare cavitaria e contagiosa","q2":"È la rifampicina: continuare; visitare il bambino"},"legionella":{"dx":"Polmonite da Legionella","tx":"Ricovero e levofloxacina o azitromicina","q1":"Polmonite da Legionella del lobo inferiore destro","q2":"No, non passa da persona a persona; finire l'antibiotico"},"b12":{"dx":"Anemia da carenza di vitamina B12","tx":"Vitamina B12 per iniezione intramuscolare, per tutta la vita","q1":"Anemia perniciosa: carenza di B12 con anticorpi specifici","q2":"Continuare la B12 per iniezione a vita"},"pti":{"dx":"Trombocitopenia immune primitiva","tx":"Subito in ematologia o in pronto soccorso","q1":"Trombocitopenia immune che risponde al cortisone","q2":"Scalare il cortisone in poche settimane"},"mieloma":{"tx":"Stop all'ibuprofene e subito in ematologia","q1":"Mieloma multiplo da curare","q2":"Terapia in ematologia con più farmaci, bifosfonato, niente FANS"},"cushing":{"dx":"Sindrome di Cushing","tx":"Confermare l'eccesso di cortisolo, poi dosare l'ACTH","q1":"Malattia di Cushing (adenoma ipofisario)","q2":"Neurochirurgo: togliere l'adenoma per via transsfenoidale"},"addison":{"dx":"Insufficienza surrenalica primitiva","tx":"Idrocortisone in due o tre dosi al giorno più fludrocortisone","q1":"Insufficienza surrenalica primitiva autoimmune","q2":"Terapia sostitutiva a vita e regole per i giorni di malattia"},"ipotiroidismo":{"dx":"Ipotiroidismo primitivo","tx":"Levotiroxina ogni mattina a digiuno; TSH fra 6-8 settimane","q1":"Ipotiroidismo primitivo autoimmune in miglioramento","q2":"Aumentare un po' la levotiroxina e ricontrollare il TSH"},"fans":{"dx":"Emorragia da ulcera peptica","tx":"Pronto soccorso subito: liquidi, inibitore di pompa, gastroscopia","q1":"Ulcera gastrica da FANS ed Helicobacter","q2":"Inibitore di pompa, cura dell'Helicobacter e niente più FANS"},"oppioidi":{"dx":"Intossicazione da oppioidi","tx":"Togliere i cerotti, ossigeno, naloxone a piccole dosi e 112","q1":"Acidosi da respiro scarso","q2":"Riprendere un oppioide a dose più bassa con regole scritte"},"serotonina":{"dx":"Sindrome serotoninergica","tx":"Sospendere i tre farmaci e inviarlo in pronto soccorso","q1":"Lieve danno dei muscoli senza danno del rene","q2":"Riprendere l'antidepressivo da solo"},"pneumococco":{"dx":"Polmonite da pneumococco","tx":"Amoxicillina ad alte dosi per bocca","q1":"Polmonite da pneumococco che risponde alla cura","q2":"Finire l'amoxicillina e radiografia di controllo"},"zoster":{"dx":"Herpes zoster toracico","tx":"Antivirale per bocca per 7 giorni e cura del dolore","q1":"Nevralgia posterpetica in arrivo","q2":"Gabapentin o pregabalin a dose crescente"},"sifilide":{"tx":"Penicillina benzatinica intramuscolo in dose unica","q1":"Risposta adeguata alla cura: RPR sceso di otto volte","q2":"Controllare l'RPR a 6 e 12 mesi e ripetere il test HIV"},"scompenso":{"dx":"Scompenso cardiaco","tx":"Furosemide, poi completare la terapia dello scompenso","q1":"Scompenso cardiaco a frazione d'eiezione ridotta","q2":"Diuretico al minimo e terapia completa"},"tvp":{"dx":"Trombosi venosa profonda","tx":"Anticoagulante orale diretto per almeno 3 mesi","q1":"Trombosi venosa profonda prossimale della gamba sinistra","q2":"Anticoagulante per almeno 3 mesi e niente più estrogeni"},"pielonefrite":{"tx":"Antibiotico per bocca che arrivi al rene","q1":"Pielonefrite da E. coli sensibile alla ciprofloxacina","q2":"Completare i 7 giorni di ciprofloxacina"},"ipb":{"tx":"Tamsulosina, con o senza finasteride","q1":"Ipertrofia prostatica benigna voluminosa","q2":"Aggiungere la finasteride alla tamsulosina"},"ernia-discale":{"tx":"Antidolorifico, restare attivi, fisioterapia","q1":"Ernia L5-S1 che spiega i sintomi","q2":"Continuare con il movimento e la fisioterapia"},"femore":{"dx":"Frattura del collo del femore","tx":"Invio in pronto soccorso per l'intervento entro 48 ore","q1":"Frattura operata bene; grave carenza di vitamina D","q2":"Vitamina D, calcio e un farmaco per l'osteoporosi"},"pneumotorace":{"dx":"Pneumotorace spontaneo","tx":"Pronto soccorso: aspirazione o drenaggio","q1":"Pneumotorace risolto con il drenaggio","q2":"Smettere di fumare e niente immersioni subacquee"},"bpco":{"dx":"Riacutizzazione di BPCO","tx":"Broncodilatatore, cortisone e antibiotico","q1":"Ostruzione non reversibile: BPCO moderata","q2":"Stop al fumo e due broncodilatatori"},"melanoma":{"tx":"Exeresi chirurgica con esame istologico","q1":"Melanoma di 1,4 mm, asportato del tutto","q2":"Allargare i margini e biopsia del linfonodo sentinella"},"psoriasi":{"tx":"Cortisonico e calcipotriolo","q1":"Metabolismo alterato e una dattilite","q2":"Invio al reumatologo per l'artrite psoriasica"},"colecistite":{"tx":"Ospedale: antibiotico e colecistectomia precoce","q1":"Colecistite da calcoli, curata con l'intervento","q2":"Dieta libera, senza restrizioni"},"cirrosi":{"dx":"Cirrosi epatica alcolica scompensata","tx":"Niente alcol, poco sale e spironolattone","q1":"Ipertensione portale e varici","q2":"Prevenire il sanguinamento delle varici (carvedilolo o legatura)"},"artrite-reumatoide":{"dx":"Artrite reumatoide","tx":"Reumatologo presto: metotrexato","q1":"Artrite reumatoide che risponde alla cura","q2":"Continuare metotrexato e acido folico"},"gotta":{"dx":"Attacco acuto di gotta","tx":"Colchicina a basse dosi subito, ghiaccio e riposo","q1":"Gotta confermata dai cristalli di urato","q2":"Allopurinolo a dose crescente, fino a un'uricemia sotto 6"},"fa":{"tx":"Anticoagulante orale e beta-bloccante per la frequenza","q1":"Fibrillazione atriale non legata a una valvulopatia","q2":"Continuare l'anticoagulante senza interruzioni"},"stenosi-aortica":{"tx":"Cardiologo presto: la valvola va sostituita","q1":"Stenosi aortica severa con coronarie libere","q2":"Sostituzione della valvola per via percutanea (TAVI)"},"claudicatio":{"dx":"Arteriopatia obliterante degli arti inferiori","tx":"Stop al fumo, cammino allenante, antiaggregante e statina","q1":"Arteriopatia delle gambe confermata, più grave a destra","q2":"Continuare cammino, antiaggregante e statina"},"nefrosica":{"tx":"Invio al nefrologo per la biopsia renale","q1":"Sindrome nefrosica da glomerulonefrite membranosa primitiva","q2":"Terapia di supporto e controlli per alcuni mesi"},"colica-renale":{"dx":"Colica renale sinistra","tx":"FANS per iniezione subito, poi tamsulosina","q1":"Calcolo di ossalato di calcio di 5 mm, espulso da solo","q2":"Bere molto e meno sale"},"irc":{"dx":"Malattia renale cronica","tx":"Stop all'ibuprofene; ACE-inibitore o sartano e gliflozina","q1":"Malattia renale cronica in stadio 4, complicata","q2":"Nefrologo; stop alla metformina"},"tunnel-carpale":{"tx":"Tutore notturno che tiene il polso dritto","q1":"Tunnel carpale destro moderato-grave","q2":"Proporre l'intervento a destra; tutore a sinistra"},"menisco":{"tx":"Riposo, ghiaccio, poi risonanza e visita ortopedica","q1":"Lesione instabile del menisco, suturabile","q2":"Artroscopia con sutura del menisco"},"scoliosi":{"tx":"Invio all'ortopedico con la radiografia","q1":"Scoliosi di 32° con molta crescita davanti","q2":"Corsetto fino a fine crescita"},"asma":{"tx":"Cortisone inalatorio con formoterolo","q1":"Ostruzione dei bronchi reversibile","q2":"Continuare con cortisone inalatorio e formoterolo"},"osas":{"dx":"Apnee ostruttive del sonno","tx":"CPAP di notte se l'esame conferma; calo di peso","q1":"Apnee gravi, ben corrette dalla CPAP","q2":"Continuare la CPAP tutte le notti"},"tumore-polmone":{"tx":"Percorso rapido in pneumologia: TC e biopsia","q1":"Adenocarcinoma del polmone in stadio III","q2":"Decisione nel gruppo multidisciplinare"},"scabbia":{"tx":"Permetrina al 5% su tutto il corpo","q1":"Scabbia guarita, con prurito residuo","q2":"Rassicurarlo: idratanti e poco cortisone sui noduli"},"basalioma":{"dx":"Carcinoma basocellulare nodulare","tx":"Asportazione chirurgica con controllo dei margini","q1":"Basalioma nodulare tolto del tutto, con i margini liberi","q2":"Curare le cheratosi attiniche e proteggersi dal sole"},"pemfigoide":{"tx":"Cortisone molto potente in crema","q1":"Pemfigoide bolloso confermato dalla biopsia","q2":"Ridurre il cortisone in crema poco alla volta"},"celiachia":{"tx":"Completare gli esami continuando a mangiare glutine","q1":"Celiachia confermata da anticorpi e biopsia","q2":"Continuare la dieta con il dietista"},"pancreatite":{"tx":"Invio in pronto soccorso per il ricovero","q1":"Pancreatite edematosa da alcol e trigliceridi","q2":"Niente alcol, per sempre; un fibrato"},"diverticolite":{"tx":"Cura a casa, se la TC non è complicata","q1":"Diverticolite non complicata, guarita","q2":"Colonscopia adesso, a 6-8 settimane dall'attacco"},"les":{"tx":"Reumatologo presto: idrossiclorochina e protezione dal sole","q1":"Lupus attivo con nefrite e antifosfolipidi","q2":"Sì: la biopsia dice il tipo di nefrite e guida la cura"},"arterite":{"dx":"Arterite a cellule giganti","tx":"Cortisone ad alte dosi oggi stesso, senza aspettare la biopsia","q1":"Arterite a cellule giganti confermata","q2":"Cortisone a dose piena per 2-4 settimane"},"spondiloartrite":{"dx":"Spondiloartrite assiale","tx":"FANS a dose piena ed esercizio","q1":"Spondiloartrite confermata dalla risonanza","q2":"Un secondo FANS, poi un biologico"},"ipoacusia-improvvisa":{"dx":"Ipoacusia improvvisa","tx":"Cortisone per bocca subito e invio urgente dall'otorino","q1":"Sordità improvvisa senza causa nota","q2":"Audiometria di controllo dall'otorino"},"cataratta":{"tx":"Facoemulsificazione con impianto di una lente artificiale","q1":"Cataratta, senza altre cause","q2":"Operare anche il sinistro; tornare subito se fa male"},"ascesso-tonsilla":{"dx":"Ascesso peritonsillare","tx":"Otorino subito: drenaggio e antibiotico","q1":"Ascesso drenato e guarito","q2":"La tonsillectomia è ragionevole, fra qualche settimana"},"bell":{"dx":"Paralisi di Bell","tx":"Prednisone per 10 giorni, entro 72 ore","q1":"Paralisi in miglioramento, cornea protetta","q2":"Proteggere ancora l'occhio e rivederla"},"glaucoma":{"dx":"Glaucoma acuto","tx":"Oculistica subito: abbassare la pressione, poi laser","q1":"Attacco di glaucoma acuto risolto con l'iridotomia","q2":"Iridotomia preventiva anche a sinistra"},"mononucleosi":{"tx":"Sintomatici e niente sport","q1":"Mononucleosi (EBV)","q2":"Niente sport per almeno 3-4 settimane"},"meningite":{"dx":"Meningite batterica","tx":"Antibiotico subito in ambulatorio e 118","q1":"Meningite da meningococco B, curata","q2":"Audiometria e visita otorinolaringoiatrica subito"},"ictus":{"dx":"Ictus ischemico della cerebrale media sinistra","tx":"Chiamare subito il 118 per la stroke unit","q1":"Ictus cardioembolico da fibrillazione atriale","q2":"Anticoagulante orale tutti i giorni, senza più sospenderlo"},"parkinson":{"tx":"Levodopa con carbidopa, a dose crescente","q1":"Parkinson, che risponde alla levodopa","q2":"Levodopa alla dose minima efficace e movimento ogni giorno"},"depressione":{"tx":"SSRI a dose crescente e psicoterapia","q1":"Depressione, senza cause organiche","q2":"Continuare la sertralina con la psicoterapia"},"panico":{"tx":"Spiegare che cosa sono gli attacchi di panico","q1":"Esami normali: nessuna causa organica","q2":"Spiegare gli esami senza ripeterli; psicoterapia"},"appendicite":{"tx":"Invio in pronto soccorso chirurgico","q1":"Appendicite acuta non perforata","q2":"Sport dopo 2-3 settimane"},"scarlattina":{"dx":"Scarlattina","tx":"Amoxicillina per 10 giorni","q1":"Scarlattina guarita","q2":"Finire i 10 giorni di amoxicillina"},"malaria":{"dx":"Malaria","tx":"Subito in pronto soccorso o infettivologia","q1":"Malaria da falciparum non complicata, guarita","q2":"È guarito; profilassi e repellenti per i prossimi viaggi"},"lyme":{"dx":"Malattia di Lyme in fase precoce","tx":"Doxiciclina per 10-14 giorni","q1":"Malattia di Lyme precoce guarita","q2":"Nessun'altra cura né altri prelievi"},"endocardite":{"tx":"Ricovero: emocolture, poi antibiotici per vena per settimane","q1":"Endocardite da streptococco sulla mitrale","q2":"Controlli cardiologici periodici"},"sm":{"dx":"Sclerosi multipla","tx":"Invio urgente dal neurologo: cortisone per vena ad alte dosi","q1":"Sclerosi multipla a ricadute","q2":"Terapia che modifica il decorso"},"miastenia":{"tx":"Invio rapido dal neurologo: piridostigmina per i sintomi","q1":"Miastenia generalizzata, timo ingrandito","q2":"Togliere il timo è consigliato anche senza timoma"},"guillain-barre":{"tx":"112: ricovero vicino a una terapia intensiva","q1":"Guillain-Barré demielinizzante","q2":"Proseguire la riabilitazione per mesi"},"anoressia":{"tx":"Valutazione urgente per il ricovero in un centro","q1":"Effetti della denutrizione","q2":"Continuare il percorso nel centro specializzato"},"bipolare":{"dx":"Episodio maniacale","tx":"Via l'antidepressivo e psichiatra oggi","q1":"Mania, non da sostanze","q2":"Continuare il litio a lungo, con esami ogni 6 mesi"},"astinenza":{"dx":"Astinenza alcolica grave","tx":"Pronto soccorso: benzodiazepine e tiamina","q1":"Segni del danno da alcol","q2":"Sostenere l'astensione con il servizio per le dipendenze"},"chetoacidosi":{"dx":"Chetoacidosi diabetica","tx":"Chiamare il 112 per il pronto soccorso pediatrico","q1":"Chetoacidosi grave all'esordio del diabete","q2":"Insulina con più iniezioni al giorno e conta dei carboidrati"},"kawasaki":{"tx":"Ricovero oggi: immunoglobuline per vena e aspirina","q1":"Kawasaki che ha risposto alle immunoglobuline","q2":"Aspirina a basse dosi, per ora"},"convulsione":{"dx":"Convulsione febbrile semplice","tx":"Rassicurare, osservarlo qualche ora, poi a casa","q1":"Crisi febbrile semplice","q2":"Nessun elettroencefalogramma: non prevede le ricadute"},"ectopica":{"tx":"Invio urgente in pronto soccorso ginecologico","q1":"Gravidanza ectopica tubarica sinistra","q2":"Beta-hCG ogni settimana fino a negativizzarsi"},"preeclampsia":{"tx":"Invio urgente in ospedale","q1":"Preeclampsia grave con proteinuria e piastrine basse","q2":"Continuare l'antipertensivo, scalandolo con misure frequenti"},"asbestosi":{"dx":"Asbestosi","tx":"Certificato di malattia professionale","q1":"Asbestosi con placche pleuriche","q2":"Seguire spirometria e DLCO nel tempo"},"ipoacusia-rumore":{"dx":"Ipoacusia da rumore","tx":"Certificato di malattia professionale","q1":"Ipoacusia da rumore, con la tipica «tacca» a 4000 Hz","q2":"Il danno non torna indietro ma si può fermare"},"endometriosi":{"dx":"Endometriosi pelvica","tx":"Terapia ormonale continua e antinfiammatori","q1":"Endometriosi con endometrioma","q2":"Terapia ormonale e controlli ecografici"},"pcos":{"tx":"Calo di peso e pillola per regolare il ciclo","q1":"Ovaio policistico e glicemia alterata","q2":"Rassicurarla: la maggior parte ha figli"},"endometrio":{"tx":"Percorso rapido dal ginecologo: ecografia e biopsia","q1":"Carcinoma dell'endometrio iniziale","q2":"Intervento e consulenza genetica"},"vibrazioni":{"dx":"Sindrome da vibrazioni mano-braccio","tx":"Certificato di malattia professionale","q1":"Raynaud dovuto alle vibrazioni, con danno dei nervi","q2":"Seguire il riconoscimento della malattia professionale"},"calore":{"dx":"Colpo di calore","tx":"Chiamare il 112 e raffreddarlo subito, senza aspettare","q1":"Danni da colpo di calore","q2":"Nessun rientro immediato al caldo"},"puntura":{"dx":"Infortunio con esposizione a sangue ad alto rischio","tx":"Lavare ancora con acqua e sapone e disinfettare","q1":"La fonte ha un'epatite C attiva; HIV ed epatite B negativi","q2":"Proseguire la sorveglianza per l'epatite C"}};
window.CortexPazienti.forEach(function (p) { var b = window.CortexBrevi[p.id]; if (b) { p.breve = b; var c = window.CortexControlli[p.id]; if (c) c.breve = b; } });
