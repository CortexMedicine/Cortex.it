/* Cortex · primo-anno.js (montato da storia-src/: non modificarlo qui, modifica i pezzi e rimonta con monta.sh)
   «Sopravvivi alla laurea»: una storia a bivi lunga sei anni, dal binario del primo settembre alla proclamazione. Ogni scelta sposta
   tre misure (energia, preparazione, umore). Il primo anno e' quello di sempre (gli esami del semestre filtro a dicembre, la graduatoria
   a gennaio, Istologia e Anatomia a giugno); poi un anno dopo l'altro, con due esami l'anno (a gennaio e a giugno, ciascuno con il suo
   secondo appello), gli esami arretrati da recuperare a settembre, la tesi e, in fondo, uno dei finali (vedi 20-laurea.js).

   ============================== I TESTI DELLA STORIA: IL PRIMO ANNO ==============================
   Tutto quello che si legge nel gioco sta in 00-anno1.js e 20-laurea.js, prima del motore: si puo' ritoccare liberamente.
   Una scena e': t (titolo), x (testo), s (le scelte). Titolo, testo, etichetta e seguito di una scelta possono essere una stringa,
   una funzione che riceve lo stato e restituisce la stringa, oppure un ELENCO di versioni alternative [ 'prima', 'seconda', ... ]:
   a ogni partita ne esce una, sempre la stessa per tutta la partita. Cosi' due partite non si raccontano mai con le stesse parole.
   Nei testi {amica}, {amico}, {coinquilino}, {band}, {pianta}, {citta}, {paese} e {primario} diventano i nomi scelti per quella partita (vedi NOMI).
   Una scelta e': [ etichetta, che cosa succede, effetti ]. Negli effetti: energia, studio (la preparazione), umore sono numeri da
   sommare; caffe conta i caffe' (a quattro arriva la notte in bianco); aiuto conta le volte che si aiuta qualcuno; ripasso regala
   un ripasso in piu' al prossimo esame; casa e flag ricordano una scelta (i flag aprono imprevisti a catena e finali speciali);
   tesi aggiunge un punto (o lo toglie) alla tesi; tesiTipo sceglie la tesi (sperimentale, clinica, compilativa).
   Il testo dice sempre «tu» al presente e non da' mai un genere a chi gioca (niente «sei stanco», «sei pronta»): vale per chiunque. */
(function () {
  'use strict';
  const G = window.CortexGiochi; if (!G) return;
  const CHIAVE = 'cortex-primo-anno-v1', DOMANDE = 4, VERSIONE = 3;
  const MESI = ['Set', 'Ott', 'Nov', 'Dic', 'Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago'];
  const MESE = { Set: 'Settembre', Ott: 'Ottobre', Nov: 'Novembre', Dic: 'Dicembre', Gen: 'Gennaio', Feb: 'Febbraio', Mar: 'Marzo', Apr: 'Aprile', Mag: 'Maggio', Giu: 'Giugno', Lug: 'Luglio', Ago: 'Agosto' };
  const METRI = { energia: 'Energia', studio: 'Preparazione', umore: 'Umore' };
  const ESAMI = { chimica: { n: 'Chimica', slug: 'chimica' }, fisica: { n: 'Fisica', slug: 'fisica' }, biologia: { n: 'Biologia', slug: 'biologia' }, istologia: { n: 'Istologia', slug: 'istologia' }, anatomia: { n: 'Anatomia', slug: 'anatomia' } };
  const FILTRO = ['chimica', 'fisica', 'biologia'], PRIMO = ['chimica', 'fisica', 'biologia', 'istologia', 'anatomia'];
  // gli esami degli anni dopo: due l'anno, «a2i» = secondo anno, inverno (gennaio), «a2e» = secondo anno, estate (giugno) (vedi ANNI in 20-laurea.js)
  const POSTI = { 1: PRIMO, 2: ['a2i', 'a2e'], 3: ['a3i', 'a3e'], 4: ['a4i', 'a4e'], 5: ['a5i', 'a5e'], 6: ['a6i', 'a6e'] };
  const TUTTI = [1, 2, 3, 4, 5, 6].reduce((l, n) => l.concat(POSTI[n]), []);
  /* Gli esami sono quindici «posti»: i cinque del primo anno (i tre di dicembre e i due di giugno) e i due di ogni anno dopo.
     Di solito prendono il nome e le domande delle materie di quell'anno (dopo il primo, a ogni partita una delle materie del semestre).
     Chi gioca puo' scegliere invece da uno a cinque dei corsi che sta preparando: allora ogni posto prende il nome e le domande
     di uno di quei corsi, a giro; un corso che torna piu' volte diventa I, II, III..., come nei corsi divisi in parti. */
  const MAX_CORSI = 5, ROMANI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
  const breve = t => String(t || '').split(/,| e /)[0].trim();          // «Farmacologia, Chemioterapia e Tossicologia» -> «Farmacologia»
  function pianoDi(scelti) {
    if (!scelti || !scelti.length) return null;
    const quante = {}, giro = {}, out = {};
    TUTTI.forEach((k, i) => { const c = scelti[i % scelti.length]; quante[c.slug] = (quante[c.slug] || 0) + 1; });
    TUTTI.forEach((k, i) => { const c = scelti[i % scelti.length]; giro[c.slug] = (giro[c.slug] || 0) + 1; out[k] = { n: breve(c.titolo) + (quante[c.slug] > 1 ? ' ' + ROMANI[giro[c.slug] - 1] : ''), slug: c.slug }; });
    return out;
  }
  const esameDi = (st, k) => (st && st.piano && st.piano[k]) || ESAMI[k] || corsoDi(st, k);
  const elenco = (st, chiavi) => { const n = chiavi.map(k => esameDi(st, k).n); return n.length > 1 ? n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1] : n[0]; };
  // gli appelli: dic e giu hanno un secondo appello (gen, lug); inv (gennaio degli anni dopo) ha febbraio; set (gli arretrati, a settembre)
  // e str (la sessione straordinaria di aprile del sesto anno) sono appelli unici
  const APPELLO = { dic: 'appello di dicembre', gen: 'appello di gennaio', inv: 'appello di gennaio', feb: 'appello di febbraio', giu: 'appello di giugno', lug: 'appello di luglio', set: 'appello di settembre', str: 'sessione straordinaria' };
  const SI_RIDA = { dic: 'gen', giu: 'lug', inv: 'feb' }, QUANDO = { gen: 'a gennaio', feb: 'a febbraio', lug: 'a luglio' };
  const quantiDaRidare = st => st.ridare.gen.length === 1 ? 'un esame' : st.ridare.gen.length + ' esami';

  /* ---------- le persone: a ogni partita nomi diversi (l'amica e' sempre una lei, l'amico e il coinquilino sempre lui) ---------- */
  const NOMI = {
    amica: ['Giulia', 'Marta', 'Chiara', 'Sara', 'Irene', 'Elena', 'Beatrice', 'Alice', 'Caterina', 'Ludovica', 'Matilde', 'Anna'],
    amico: ['Luca', 'Marco', 'Giacomo', 'Simone', 'Francesco', 'Leonardo', 'Alessandro', 'Michele', 'Stefano', 'Emanuele'],
    coinquilino: ['Pietro', 'Lorenzo', 'Tommaso', 'Matteo', 'Davide', 'Filippo', 'Riccardo', 'Edoardo', 'Gabriele', 'Nicolò'],
    band: ['Effetto Placebo', 'Doppio Cieco', 'Ritmo Sinusale', 'Sinapsi Ribelli', 'Falso Positivo', 'Codice Giallo'],
    pianta: ['Mendel', 'Golgi', 'Ippocrate', 'Clorofilla', 'Darwin', 'Ficus Primo'],
    citta: ['Lisbona', 'Valencia', 'Lione', 'Cracovia', 'Uppsala', 'Porto', 'Granada', 'Lovanio'],
    paese: ['Roccaverde', 'San Vito al Monte', 'Pietrabianca', 'Valdorca', 'Castelfreddo', 'Borgo Ardesia'],
    primario: ['il professor Rinaldi', 'la professoressa Galli', 'il professor Ferraris', 'la professoressa Bassi', 'il professor Conti', 'la professoressa Moretti']
  };

  /* ---------- le scene dell'anno: alcune sono sempre quelle, altre si alternano (vedi PERCORSO) ---------- */
  const SCENE = {
    arrivo: { t: 'Si comincia',
      x: [`Scendi dal treno con due valigie e una pianta che a casa hanno insistito per darti. La città è piccola, piena di biciclette e di portici, e da qualche parte c'è un fiume. Il semestre filtro comincia lunedì: tre materie, tre esami a dicembre, una graduatoria. Prima, però, c'è da decidere dove vivere.`,
        `Il regionale entra in stazione con dieci minuti di ritardo, e tu scendi con uno zaino, una valigia e una pianta in un vaso di plastica: a casa hanno insistito, «un po' di verde ti farà compagnia». Fuori ci sono biciclette ovunque, portici, campanili e, da qualche parte, un fiume. Il semestre filtro comincia lunedì: tre esami a dicembre, poi una graduatoria. Prima, però, serve un tetto.`,
        `Ultima settimana di settembre. In tasca hai la conferma dell'iscrizione al semestre filtro, il numero di una cugina che «conosce la città» e, sotto il braccio, una pianta che a casa hanno insistito per darti. Lunedì si comincia: Chimica, Fisica, Biologia, e a dicembre tre esami che decidono l'anno. Intanto c'è da scegliere dove dormire.`],
      s: [
        [`Una stanza in collegio`, [`Camera singola, bagno in fondo al corridoio e quaranta persone che dopo un'ora sanno già come ti chiami. In sala comune c'è sempre qualcuno, a qualunque ora: è il bello e il guaio.`,
          `Il collegio ha corridoi lunghi come navate, una sala comune con un pianoforte scordato e una tradizione per ogni cosa, compreso il modo di accogliere le matricole. Dopo una sera sai già chi russa, chi cucina e chi ha sempre un caricabatterie in più.`], { umore: 10, energia: -4, casa: 'collegio' }],
        [`Un appartamento con due coinquilini`, [`Terzo piano senza ascensore, una cucina in tre e un calendario dei turni di pulizia appeso al frigo con molta fiducia. La tua stanza dà su un cortile: di notte è silenzio vero.`,
          `Un trilocale in centro, un divano che ha visto generazioni di studenti e un frigorifero diviso in tre ripiani con lo scotch colorato. Il primo giorno stabilite le regole della casa; il secondo, la prima eccezione. Uno dei coinquilini si chiama {coinquilino} e cucina molto meglio di te.`], { umore: 5, energia: 3, casa: 'appartamento' }],
        [`Resti a casa e fai avanti e indietro in treno`, [`Sveglia alle 5:50, regionale delle 6:42. In compenso il letto è il tuo, la cena è pronta e sul treno, cuffie nelle orecchie, si ripassa meglio di quanto pensassi.`,
          `La sveglia suona alle 5:50, il regionale parte alle 6:42 e il bar della stazione apre alle 6:30: hai dodici minuti per un caffè. In cambio la stanza resta la tua e la cena è pronta. E un'ora di treno, si scopre presto, è un'aula studio con il paesaggio.`], { energia: -10, studio: 6, casa: 'treno' }]
      ] },
    primalezione: { t: 'Aula magna, posti in piedi',
      x: [`Prima lezione di Chimica. Siete il triplo dei posti: c'è gente sui gradini, sui davanzali, qualcuno direttamente per terra con il portatile sulle ginocchia. Dal fondo il professore è un puntino che parla di orbitali. Domani si replica, e dopodomani anche.`,
        `Prima lezione di Chimica, aula magna. Arrivi alle 8:25 e i posti sono finiti da un pezzo: gente sui gradini, sui termosifoni, appoggiata al muro in fondo. Il microfono gracchia, il professore saluta e attacca subito con gli orbitali. Si capisce una parola su tre. Domani, stessa ora, stessa scena.`],
      s: [
        [`Domani arrivi un'ora prima e ti prendi la seconda fila`, [`Alle 7:30 sei davanti alla porta, caffè in mano, con altri dodici che hanno avuto la stessa idea. Dalla seconda fila si vede la lavagna, si sentono le domande, e il professore a forza di incrociare il tuo sguardo impara la tua faccia.`,
          `Il giorno dopo, alle 7:30, la porta è ancora chiusa e davanti ci sono altre dodici persone con la stessa idea e lo stesso caffè. Dalla seconda fila la lavagna si legge, le formule hanno un senso, e il professore comincia a riconoscere la tua faccia.`], { energia: -8, studio: 9, caffe: 1 }],
        [`Resti in fondo con il gruppetto conosciuto sui gradini`, [`Della lezione afferri metà, ma all'intervallo avete già un gruppo, un nome per il gruppo e un piano per dividervi gli appunti. Qualcuno ha portato i biscotti.`,
          `Della lezione ti resta metà, ma all'intervallo esiste già un gruppo, con un nome scemo e una chat. Vi dividete gli appunti, i biscotti e le prime paure. I biscotti migliori li porta {amica}.`], { umore: 9, studio: 3 }],
        [`Segui dall'aula collegata in video, quella mezza vuota`, [`Sedia comoda, presa della corrente, audio perfetto. Manca solo la sensazione di essere a lezione: a metà ti accorgi che stai guardando il telefono da dieci minuti.`,
          `L'aula collegata è mezza vuota, fresca, con una presa a ogni banco. Il video va benissimo, l'audio pure. Dopo venti minuti però ti accorgi che stai rispondendo a un messaggio: a distanza, una lezione si lascia andare facilmente.`], { energia: 4, studio: 4, umore: -3 }]
      ] },
    testingresso: { t: 'Test a sorpresa',
      x: [`Prima lezione di Fisica. Il professore entra, saluta e distribuisce un foglio: «Dieci domande, quindici minuti, non conta niente. Voglio solo sapere da dove partiamo». In aula cala un silenzio da sala d'attesa. Le prime tre domande sono sui vettori.`,
        `Il primo giorno di Fisica comincia con un foglio a testa: «Un test d'ingresso, anonimo, serve solo a me». Dieci domande, quindici minuti. Intorno qualcuno scrive spedito, qualcuno guarda il soffitto, qualcuno ha già consegnato. La prima domanda chiede la velocità di un sasso che cade.`],
      s: [
        [`Rispondi con calma a tutto quello che sai`, `Sette su dieci, scopri la settimana dopo. Il professore commenta i risultati alla lavagna senza fare nomi, ma tu sai quali sono i tuoi tre errori, e non li rifarai.`, { studio: 8, energia: -4 }],
        [`Ti consulti a bassa voce con chi ti siede accanto`, `Lui sa i vettori, tu le unità di misura: insieme fate un discreto otto. Il professore vi vede, sorride e fa finta di niente. Adesso hai un compagno di studio e un nemico in comune: la Fisica.`, { umore: 8, studio: 4 }],
        [`Consegni in bianco: «tanto non conta»`, `Non conta, è vero. Ma quando il professore mostra il grafico dei risultati, la colonna degli zeri è la più alta di tutte, e un pezzetto è tuo.`, { energia: 3, umore: -2, studio: 1 }]
      ] },
    metodo: { t: 'Come si studia, qui?',
      x: [`Dopo tre settimane una cosa l'hai capita: come studiavi al liceo non basta. Le pagine sono troppe, i giorni sono pochi e ognuno giura di avere il metodo giusto. C'è chi sottolinea in quattro colori, chi riscrive tutto, chi non apre libro finché non ha le sbobine.`,
        `Ottobre. In biblioteca si capisce chi ha già un metodo e chi ne cerca uno: c'è chi riscrive il libro a mano, chi registra la propria voce, chi colora tutto e chi niente. Il metodo del liceo, dopo tre settimane, scricchiola come una sedia vecchia.`],
      s: [
        [`Entri nel gruppo delle sbobine: una lezione a testa, appunti per tutti`, [`Nel giro di una sera sei dentro una chat da centododici persone, con un foglio dei turni e regole più severe di quelle di un condominio. Gli appunti arrivano puntuali, e sono pure fatti bene.`,
          `Il gruppo delle sbobine è una piccola repubblica: centododici iscritti, un foglio condiviso, turni assegnati con precisione svizzera. Ti tocca una lezione ogni tre settimane, e in cambio ricevi tutte le altre, ordinate e impaginate.`], { studio: 8, umore: 5, energia: -4, flag: 'gruppo' }],
        [`Libro, evidenziatore e porta chiusa`, [`Tre capitoli al giorno, a tu per tu con il manuale. Le cose le capisci davvero, fino in fondo. La sera però ti accorgi che non parli con nessuno dalle nove del mattino.`,
          `Manuale, matita, porta chiusa. Le cose le capisci a fondo, una per una, con una soddisfazione quasi fisica. Ti accorgi però che, a forza di porte chiuse, le giornate si somigliano tutte.`], { studio: 12, umore: -6, energia: -4 }],
        [`Poco ma tutti i giorni: venti quiz la sera, dopo cena`, [`Venti domande dopo cena, tutte le sere, anche quando non ne hai voglia. Sbagli, leggi la spiegazione, vai avanti. Dopo due settimane le domande cominciano a sembrarti vecchie conoscenze.`,
          `Venti quiz ogni sera, come lavarsi i denti. Le prime volte ne sbagli dodici, poi otto, poi cinque. Un giorno ti accorgi di rispondere prima ancora di aver finito di leggere la domanda.`], { studio: 10, energia: -2, umore: 2 }]
      ] },
    nebbia: { t: 'Nebbia',
      x: [`Sono le 7:40 e fuori dalla finestra non c'è niente: né la strada, né il palazzo di fronte, né un motivo valido per alzarsi. Fa freddo, è buio, e la lezione di Fisica è alle 8:30 dall'altra parte della città. Novembre qui è così: ti avevano avvisato.`,
        `Novembre ha portato la nebbia, quella vera, quella da cartolina della pianura. Alle 7:40 dalla finestra non si vede nemmeno il lampione davanti a casa. La lezione di Fisica è alle 8:30 dall'altra parte della città, e il letto non è mai stato così convincente.`],
      s: [
        [`Ti alzi e affronti la nebbia`, [`Arrivi con le mani gelate e la sciarpa bagnata, ma arrivi. La lezione è sui fluidi e stavolta, chissà perché, fila tutto. All'uscita la nebbia è ancora lì, uguale a prima.`,
          `Pedali nel bianco, con i fari delle auto che spuntano all'ultimo momento e la sciarpa umida. Le mani sono di ghiaccio, ma oggi il professore spiega Bernoulli, e per una volta tutto torna.`], { studio: 7, energia: -8, umore: -2 }],
        [`Ti giri dall'altra parte: la recuperi dagli appunti`, [`Altre due ore di sonno, le più belle del mese. Gli appunti arrivano nel pomeriggio: sono chiari, ma in un punto c'è scritto «qui il prof ha spiegato benissimo» e nient'altro.`,
          `Due ore di sonno in più, le più dolci del mese. Gli appunti arrivano nel pomeriggio, precisi, tranne una riga misteriosa: «qui ha fatto un esempio bellissimo». Quale, nessuno lo sa.`], { energia: 12, studio: -3, umore: 2 }],
        [`Scrivi a {amica}: colazione al bar, e poi si vede`, [`Cappuccino, brioche e mezz'ora a dirvi che sì, è dura per tutti, non solo per voi. Entrate a lezione in ritardo, ma con un'altra faccia.`,
          `Al bar {amica} ha già ordinato due cappuccini. Mezz'ora di chiacchiere sul fatto che sì, è dura per tutti, e poi a lezione insieme, in ritardo ma con un'altra faccia.`], { umore: 10, energia: 3, studio: 2, caffe: 1 }]
      ] },
    pioggia: { t: 'Sei giorni di pioggia',
      x: [`Piove da sei giorni. Le scarpe non si asciugano più, l'ombrello si è rovesciato due volte sul ponte e in aula c'è odore di cappotti bagnati. Oggi pomeriggio c'è la lezione di recupero di Chimica, quella che il professore ha definito «fondamentale».`,
        `Il cielo è dello stesso grigio da una settimana e la pioggia ha smesso di essere un evento: è un clima. In bici si arriva fradici, a piedi si arriva tardi. Alle 15 c'è il recupero di Chimica, che il professore ha annunciato con la parola «imperdibile».`],
      s: [
        [`Stivali, mantella, e vai`, `I jeans sono fradici fino al ginocchio, ma la lezione è davvero fondamentale: il professore elenca gli argomenti che considera irrinunciabili. Li segni con tre asterischi, e ti ringrazierai a dicembre.`, { studio: 8, energia: -7, umore: -2 }],
        [`Lezione registrata, coperta e tè bollente`, `La registrazione salta a metà, proprio sulla parte fondamentale. Il resto lo segui dal divano, con i piedi caldi e un vago senso di colpa.`, { energia: 10, studio: 2 }],
        [`Organizzi un gruppo di studio a casa tua`, `Arrivano in quattro, gocciolanti, con i biscotti e la moka. Uno dei quattro alla lezione c'era, e la rispiega a modo suo per tutti. Il pomeriggio diventa sera senza che nessuno se ne accorga.`, { umore: 9, studio: 5, energia: -2 }]
      ] },
    vigilia: { t: 'Sette giorni agli esami',
      x: [st => `Manca una settimana. In biblioteca i posti finiscono alle 8:05, nei corridoi si sussurrano formule, e in chat qualcuno ha scritto «ma la pressione osmotica c'è?» all'una di notte. Tre esami in pochi giorni: ${elenco(st, FILTRO)}. Come te la giochi?`,
        st => `Una settimana agli esami. La biblioteca si riempie alle otto e cinque, la chat del corso non dorme più e qualcuno ha appeso in bacheca un foglio con scritto «coraggio» in dodici lingue. Tre esami in pochi giorni: ${elenco(st, FILTRO)}. Come te la giochi?`],
      s: [
        [`Biblioteca dall'apertura alla chiusura, tutti i giorni`, [`Sette giorni uguali: posto vicino al termosifone, panino sui gradini, caffè della macchinetta, ripasso finché non spengono le luci. Il programma lo chiudi. Lo specchio, intanto, ti restituisce due occhiaie mai viste.`,
          `Sette giorni identici: stesso posto, stesso panino, stesso caffè della macchinetta, ripasso fino a quando spengono le luci. Il programma lo chiudi tutto. Le occhiaie, in compenso, ormai hanno un nome.`], { studio: 16, energia: -16, umore: -5, caffe: 1 }],
        [`Ripasso ragionato, e a mezzanotte luci spente`, [`Fai un piano, lo rispetti quasi sempre e alle undici e mezza chiudi tutto. Non ripassi ogni riga, ma quello che sai lo sai a mente lucida.`,
          `Un piano a matita sul calendario, rispettato quasi sempre. A mezzanotte luci spente, anche quando la tentazione di «un ultimo capitolo» è fortissima. Non sai tutto, ma quello che sai lo sai a mente fresca.`], { studio: 9, energia: 8 }],
        [`Studi di giorno, ma il sabato sera esci`, [`Una pizza, due risate, nessuno che nomina la parola «mole» per tre ore intere. Torni tardi, con la testa leggera. Domenica mattina il libro ti aspetta dove l'avevi lasciato.`,
          `Sabato sera pizza con il gruppo, e una regola d'oro: chi nomina un esame paga il dolce. Nessuno paga il dolce. Torni con la testa leggera, e domenica il libro è ancora lì, paziente.`], { studio: 5, umore: 12, energia: -4 }]
      ] },
    natale: { t: 'A casa per le feste',
      x: [st => `Torni a casa con la valigia piena di panni da lavare e ${st.ridare.gen.length ? quantiDaRidare(st) + ' da ridare a gennaio' : 'tre esami in tasca'}. La zia chiede quanto manca alla laurea. La nonna chiede se mangi. ${st.ridare.gen.length ? 'Il libro, dal fondo dello zaino, non chiede niente: aspetta.' : 'Per la prima volta da settembre non hai niente da ripassare.'}`,
        st => `Le feste in famiglia, con ${st.ridare.gen.length ? quantiDaRidare(st) + ' da ridare a gennaio' : 'tre esami già in tasca'}. Lo zio vuole sapere se hai già visto un morto, la cugina piccola vuole giocare al dottore. ${st.ridare.gen.length ? 'Sulla scrivania di quando andavi al liceo, il libro aspetta.' : 'Per la prima volta da settembre, la sera, non hai niente da ripassare.'}`],
      s: [
        [`Dormi, mangi, dormi`, [`Dieci ore a notte, tre pasti veri al giorno e il divano di casa. Al terzo giorno ti ricordi com'è avere energie.`,
          `Dormi come un sasso, mangi come un reggimento, ti svegli quando ti pare. Al terzo giorno lo specchio restituisce una faccia che non vedevi da ottobre.`], { energia: 22, umore: 8, studio: -3 }],
        [`Due ore di ripasso ogni mattina, poi festa`, [`Sveglia alle nove, due ore al tavolo della cucina mentre in casa si impasta. Poi chiudi tutto e fino a sera sei dei loro.`,
          `Due ore ogni mattina al tavolo della cucina, tra l'odore del ragù e le domande sottovoce della nonna. Poi chiudi tutto, e fino a sera c'è solo la festa.`], { studio: 10, energia: 10, umore: 4 }],
        [`Ti chiudi in camera a studiare, tombolata compresa`, [`Dalla cucina arrivano risate e numeri della tombola. Tu sei al capitolo dodici. Il programma avanza; il panettone te lo portano in camera, con una faccia che dice tutto.`,
          `Dalla cucina arrivano risate, il rumore delle cartelle e qualcuno che grida «terno!». Tu sei al capitolo dodici. Il programma avanza; il pandoro arriva in camera su un piattino, con uno sguardo che vale più di un commento.`], { studio: 16, energia: -4, umore: -8 }]
      ] },
    libero_gen: { t: 'Un gennaio senza esami',
      x: [`Mentre mezza aula ripassa per il secondo appello, tu hai finito. Passi davanti alla biblioteca, vedi le teste chine dietro i vetri e tiri dritto. Non capita spesso: goditela.`,
        `Gennaio, e non hai esami da ridare. Mentre gli altri ripassano per il secondo appello, tu dormi fino alle nove e vai a vedere una mostra. Per una volta il calendario lavora per te.`],
      solo: ['Avanti', { energia: 10, umore: 6 }] },
    anatomia: { t: 'Duecentosei ossa',
      x: [st => `Secondo semestre, materie nuove: Anatomia e Istologia${st.piano ? ', anche se i tuoi esami di giugno saranno ' + elenco(st, ['istologia', 'anatomia']) : ''}. Quello che sapevi di chimica qui non ti serve: da oggi contano le ossa, e sono duecentosei, ognuna con i suoi buchi, e ogni buco con un nome. L'atlante pesa quanto un cocomero.`,
        st => `Febbraio, secondo semestre. Materie nuove: Anatomia e Istologia${st.piano ? ', anche se i tuoi esami di giugno saranno ' + elenco(st, ['istologia', 'anatomia']) : ''}. Il primo giorno la professoressa appoggia sulla cattedra un femore vero e dice: «Da oggi, questo è il vostro migliore amico». Lo dice sul serio.`],
      s: [
        [`Atlante aperto e ossa vere: ogni pomeriggio in aula di anatomia`, [`Giri una scapola tra le mani finché non ha più segreti. Con le ossa davanti i nomi restano addosso: toccare, a quanto pare, è il modo migliore di ricordare.`,
          `Ogni pomeriggio in aula di anatomia, con le ossa vere sul tavolo e l'atlante aperto accanto. Ruoti una vertebra fra le dita finché non ha più segreti. Le cose toccate, a quanto pare, si ricordano il doppio.`], { studio: 11, energia: -6 }],
        [`Flashcard dappertutto: in coda, in autobus, in bagno`, [`Dieci carte mentre aspetti la pasta, venti in fila alla mensa. Un po' alla volta lo scafoide smette di essere uno sconosciuto.`,
          `Flashcard in tasca, nello zaino, sul comodino. Ripassi lo sfenoide in coda alla posta e il carpo sull'autobus. Un po' alla volta, i nomi smettono di sembrare incantesimi.`], { studio: 8, umore: 2, energia: -2 }],
        [`L'esame è a giugno: per ora ti godi febbraio`, [`Dopo un semestre così, un mese con il fiato lungo te lo concedi. L'atlante resta sulla mensola, ancora nel cellophane, e ogni tanto ti guarda.`,
          `Febbraio è lungo e ti serve fiato. L'atlante resta sulla mensola, ancora incellofanato, e ogni volta che passi ti fissa con duecentosei ossa di rimprovero.`], { umore: 9, energia: 8, studio: -2 }]
      ] },
    microscopio: { t: 'Rosa e viola',
      x: [`Laboratorio di Istologia. Appoggi l'occhio all'oculare e vedi un tramonto: macchie rosa, puntini viola, qualche bolla d'aria. Il tutor dice che è un epitelio pavimentoso pluristratificato. Tu vedi soprattutto le tue ciglia.`,
        `Laboratorio di Istologia, prima esercitazione. Giri la vite micrometrica, il vetrino entra a fuoco e compare qualcosa di rosa, di viola e di vagamente minaccioso. Il tutor dice: «Epitelio pavimentoso pluristratificato». Tu ci vedi un tramonto, o forse una pizza.`],
      s: [
        [`Ti fermi dopo l'orario a riguardare i vetrini con il tutor`, [`Al decimo vetrino qualcosa scatta: i puntini diventano nuclei, le macchie diventano strati, e il tramonto ha finalmente un sopra e un sotto.`,
          `Resti dopo l'orario con il tutor e altre due persone ostinate. Al decimo vetrino qualcosa scatta: i puntini diventano nuclei, le macchie strati, e il tramonto si trasforma in un tessuto con un sopra e un sotto.`], { studio: 11, energia: -6 }],
        [`Ti scambi i disegni con chi ti sta accanto al bancone`, [`I tuoi disegni sembrano mappe del tesoro, i suoi sono da manuale. In compenso tu sai spiegare e lei no: l'accordo funziona.`,
          `Chi ti sta accanto disegna come un miniaturista; tu sai spiegare quello che disegna. Vi scambiate i quaderni, e alla fine avete entrambi le due metà che vi mancavano.`], { studio: 5, umore: 7, aiuto: 1 }],
        [`Salti il laboratorio: c'è il primo sole sul fiume`, [`Gradini caldi, piedi a penzoloni, un bicchiere in mano e la città che si specchia nell'acqua. Dell'epitelio pavimentoso, oggi, non sentirai la mancanza. A giugno forse sì.`,
          `Il primo sole di marzo scalda i gradini del fiume, e tu ci passi il pomeriggio con un gelato in mano e la giacca sulle spalle. Il laboratorio lo recupererai. Forse.`], { umore: 11, energia: 3, studio: -5 }]
      ] },
    superficie: { t: 'Anatomia di superficie',
      x: [`Esercitazione di anatomia di superficie: a coppie, con un pennarello dermografico, si cercano sul compagno i punti di repere. La persona in coppia con te alza le mani: «Comincia tu, io soffro il solletico». Il tutor passa tra i banchi come un arbitro.`,
        `Oggi niente atlante: l'anatomia si studia addosso. A coppie, con un pennarello blu, si disegnano sulla pelle del compagno ossa, muscoli e arterie. In aula c'è un'atmosfera a metà fra una lezione e una festa di compleanno.`],
      s: [
        [`Prendi la cosa sul serio: righello e manuale`, `Spina iliaca anteriore superiore, processo xifoideo, punto di McBurney: segni tutto con precisione chirurgica. Alla fine l'altra persona sembra una mappa del tesoro, e tu i punti di repere li sai per sempre.`, { studio: 10, energia: -4 }],
        [`Ridete per un'ora, ma qualcosa resta`, `Il solletico vince sei volte su dieci. Però adesso il punto di McBurney lo trovi a occhi chiusi, e non dimenticherai mai dove passa l'arteria radiale.`, { umore: 9, studio: 4 }],
        [`Ti offri come tela e ripassi mentre ti disegnano addosso`, `Esci con l'addome pieno di frecce blu e un'idea molto chiara di dove sia ogni cosa. La sera, sotto la doccia, ripassi l'anatomia allo specchio prima che l'inchiostro se ne vada.`, { studio: 6, umore: 4 }]
      ] },
    primavera: { t: 'Aprile, dolce studiare',
      x: [`Di colpo la città cambia faccia: tavolini fuori, tigli in fiore, gente sdraiata sull'erba lungo il fiume. Si organizza la festa di primavera, e servono volontari. Sul calendario, intanto, giugno si avvicina.`,
        `Aprile arriva tutto in una volta: i tigli fioriti, i tavolini fuori, la gente sdraiata sull'erba lungo il fiume con gli atlanti usati come cuscini. In bacheca cercano volontari per la festa di primavera della facoltà. Giugno, sul calendario, si avvicina comunque.`],
      s: [
        [`Ti butti nell'organizzazione della festa`, [`Due settimane di riunioni, casse d'acqua, luci da appendere. La sera della festa conosci mezza università e balli fino a perdere la voce. I libri, in quelle due settimane, hanno preso polvere.`,
          `Riunioni, casse d'acqua, luci da appendere, un dj da convincere. La sera della festa conosci mezza università e balli fino a perdere la voce. I libri, per due settimane, raccolgono polvere.`], { umore: 16, energia: -10, studio: -4 }],
        [`Studi all'aperto: plaid sull'erba e atlante sulle ginocchia`, [`Il plesso brachiale, ripassato al sole, fa meno paura. Ogni tanto passa qualcuno che conosci, si siede, ripete con te, riparte.`,
          `Plaid sull'erba, atlante sulle ginocchia, sole sulla nuca. Ogni tanto passa qualcuno del corso, si siede, ripete con te un pezzo di plesso brachiale e riparte.`], { studio: 7, umore: 7, energia: -2 }],
        [`Biblioteca a oltranza: fuori è primavera, dentro è già giugno`, [`Dalla finestra vedi gli altri sull'erba. Tu, un caffè dopo l'altro, chiudi il sistema nervoso periferico in dieci giorni, e la sera cammini verso casa con la testa che ronza.`,
          `Dalla finestra della biblioteca vedi gli altri sull'erba. Tu, a forza di caffè, chiudi il sistema nervoso periferico in dieci giorni. La sera, tornando a casa, i tigli profumano per qualcun altro.`], { studio: 15, energia: -12, umore: -7, caffe: 1 }]
      ] },
    calcetto: { t: 'Il torneo dei corsi',
      x: [`Ad aprile c'è il torneo di calcetto fra i corsi di laurea: Medicina contro Ingegneria, Giurisprudenza contro Economia, e così via. La squadra del primo anno ha due giocatori e mezzo. Il capitano ti guarda con una speranza commovente.`,
        `In bacheca è comparso il tabellone del torneo di calcetto fra i corsi di laurea. La squadra del primo anno di Medicina è iscritta, ha già una maglia, e le mancano soltanto i giocatori. Il capitano ti ferma in corridoio.`],
      s: [
        [`Ti metti in porta`, `Prendi nove gol alla prima partita e ne pari uno, di faccia. Il corso ti adotta come mascotte. Alla terza partita, contro ogni pronostico, battete Ingegneria due a uno.`, { umore: 14, energia: -8, studio: -3 }],
        [`Fai il tifo dagli spalti, con lo striscione`, `Lo striscione dice «IL CICLO DI KREBS VI DISTRUGGERÀ». Ingegneria non capisce, e forse è per questo che perde. Torni a casa senza voce.`, { umore: 10, energia: -3 }],
        [`Approfitti della biblioteca vuota`, `Mentre mezza facoltà è al torneo, la biblioteca è tutta tua: il posto migliore, vicino alla finestra, e un silenzio da monastero. Due giorni di studio perfetti.`, { studio: 10, umore: -3 }]
      ] },
    pasquetta: { t: 'Pasquetta',
      x: [`Lunedì di Pasquetta. In chat è un tripudio di proposte: grigliata in campagna, gita al lago, maratona di film. Sul tuo calendario c'è scritto, in rosso: «sistema nervoso centrale, capitoli 1-4».`,
        `È Pasquetta, e mezza città parte per la campagna con le borse frigo. In chat c'è un posto libero in macchina per il lago, «partenza alle dieci, si torna al tramonto». Sulla scrivania il midollo spinale ti aspetta, sezione per sezione.`],
      s: [
        [`Grigliata in campagna, con l'atlante in macchina`, `L'atlante resta in macchina, ovviamente. Torni la sera con l'odore di brace nei capelli, una scottatura sul collo e otto numeri nuovi in rubrica.`, { umore: 13, energia: -4, studio: -3 }],
        [`Mezza giornata di studio, poi raggiungi gli altri`, `La mattina la passi con il midollo spinale, il pomeriggio arrivi al lago in tempo per la torta. Hai perso la grigliata, ma non il tramonto.`, { studio: 6, umore: 6 }],
        [`Pasquetta in biblioteca: aperta, deserta, tutta tua`, `Il custode, vedendoti entrare, scuote la testa con tenerezza. Studi quattro capitoli in un silenzio perfetto. Il sistema nervoso centrale ringrazia; il tuo, un po' meno.`, { studio: 12, umore: -6, energia: -3 }]
      ] },
    vigilia2: { t: 'Trentaquattro gradi',
      x: [st => `Giugno. In camera ci sono trentaquattro gradi, il ventilatore sposta aria calda e l'atlante si appiccica alle braccia. ${esameDi(st, 'istologia').n} tra dieci giorni, ${esameDi(st, 'anatomia').n} subito dopo. In chat girano elenchi di «domande che chiede sempre».`,
        st => `Giugno, e il caldo è arrivato tutto insieme. ${esameDi(st, 'istologia').n} tra dieci giorni, ${esameDi(st, 'anatomia').n} subito dopo. In aula studio i ventilatori girano a vuoto e in chat circola un file chiamato «domande_che_chiede_SEMPRE_definitivo_v3.pdf».`],
      s: [
        [`Studi di notte, al fresco, a forza di caffè`, [`Dalle dieci di sera alle quattro si lavora benissimo: silenzio, fresco, moka sul fuoco. Il problema sono le ore dopo, quando il sole entra dalle tapparelle e non hai ancora chiuso occhio.`,
          `Di notte si sta bene: finestra aperta, moka sul fuoco, silenzio. Dalle dieci alle quattro il programma vola. È il giorno il problema: dormire con il sole che entra dalle tapparelle è un'arte che non hai ancora imparato.`], { studio: 15, energia: -16, caffe: 2 }],
        [`Tabella di marcia con le pause, e il pomeriggio in aula studio climatizzata`, [`Cinquanta minuti di studio, dieci di pausa, e l'aria condizionata dell'aula studio come unico lusso. Arrivi in fondo al programma senza eroismi.`,
          `Cinquanta minuti e dieci di pausa, come un metronomo. Il pomeriggio lo passi nell'unica aula studio con l'aria condizionata, e il programma finisce senza drammi né eroismi.`], { studio: 10, energia: 4 }],
        [`Una giornata al lago per staccare`, [`Acqua fredda, asciugamano, panino. Per sei ore nessun nervo cranico. Torni con il naso scottato e la sensazione, del tutto nuova, di avere ancora un corpo.`,
          `Acqua gelida, asciugamano, panino, e per otto ore nessun nervo cranico. Torni con il naso rosso e la testa sgombra, come dopo un temporale.`], { umore: 13, energia: 8, studio: -3 }]
      ] },
    libero_lug: { t: 'Luglio, e basta',
      x: [`L'ultimo esame è alle spalle. Riporti in biblioteca un libro in ritardo di due mesi, saluti il custode, e fuori c'è un'estate intera che non ti chiede niente.`,
        `Luglio. Riconsegni in biblioteca un libro in ritardo, saluti il custode, butti un pacco di appunti che non servono più. Fuori ti aspetta un'estate intera che non ti chiede niente.`],
      solo: ['Avanti', { energia: 10, umore: 8 }] }
  };

  /* ---------- gli imprevisti: a ogni partita ne escono otto, quattro per semestre ----------
     atto: 1 o 2 (0 = tutti e due) · se: quando puo' uscire · peso: quanto e' probabile (di solito 1) · da: non prima di questo posto
     (0, 1, 2, 3) nel semestre · raro: un evento che esce di rado (e si colleziona) · i flag delle scelte aprono gli imprevisti a catena */
  const EVENTI = [
    { id: 'caffe', atto: 0, t: 'Il terzo caffè',
      x: [`Sono le quattro del pomeriggio e la pagina che hai davanti è la stessa da venti minuti. La macchinetta in fondo al corridoio fa un caffè che sa di plastica calda e costa sessanta centesimi. Sarebbe il terzo di oggi.`,
        `In aula studio è pomeriggio inoltrato e le righe del libro hanno cominciato a ballare. Dalla macchinetta in corridoio arriva un odore di caffè bruciato che oggi, inspiegabilmente, sembra delizioso. Sarebbe il terzo.`],
      s: [
        [`Caffè, subito`, [`Dieci minuti dopo la pagina ha ripreso senso e tu hai ripreso colore. Le mani tremano appena: effetto collaterale accettabile.`,
          `Sessanta centesimi ben spesi: la pagina torna a fuoco e il pomeriggio riparte. Il cuore, per un'ora, batte a tempo di samba.`], { energia: 10, studio: 3, caffe: 1 }],
        [`Niente caffè: giro dell'isolato e acqua fresca`, `Dieci minuti d'aria, due piani di scale, un bicchiere d'acqua. Non è la scossa del caffè, ma al ritorno riesci a leggere di nuovo.`, { energia: 5, umore: 3 }],
        [`Caffè doppio, e ne porti uno a chi studia con te`, `Arrivi con due bicchierini fumanti e per cinque minuti nessuno al tavolo ti vuole più bene di così. Stasera, però, il sonno farà fatica a trovarti.`, { energia: 8, umore: 6, caffe: 2 }]
      ] },
    { id: 'sbobina', atto: 1, se: st => !!st.flag.gruppo, peso: 2, t: 'Tocca a te',
      x: [`Nel foglio dei turni, accanto alla lezione di oggi, c'è il tuo nome. Due ore di registrazione da trasformare in appunti per centododici persone, entro domani a mezzogiorno. Il professore, oggi, parlava anche più veloce del solito.`,
        `Il foglio dei turni non perdona: oggi la sbobina tocca a te. Due ore di lezione registrata, un professore che parla a raffica e centododici persone che aspettano gli appunti entro mezzogiorno di domani.`],
      s: [
        [`La fai bene: schemi, immagini, perfino l'indice`, `Finisci alle due di notte. Al mattino la chat è piena di «grazie», e qualcuno scrive «la migliore del semestre». Quella lezione, ormai, la sai a memoria.`, { studio: 7, umore: 6, energia: -12, aiuto: 1 }],
        [`La fai e basta: testo nudo, zero fronzoli`, `Un'ora e mezza, ascolto a velocità doppia. Non è un capolavoro, ma c'è tutto. Nessuno ringrazia, nessuno protesta.`, { studio: 3, energia: -4 }],
        [`Chiedi il cambio turno: stasera proprio no`, `{amica}, quella dei biscotti, prende il tuo turno senza fare domande. «Me ne devi una», scrive, con una faccina. Non te lo dimenticherai.`, { energia: 3, umore: -3 }]
      ] },
    { id: 'festa', atto: 0, se: st => st.casa !== 'treno', t: 'Martedì sera',
      x: [st => `«Stasera festa, non puoi mancare». È martedì. Domani hai lezione alle 8:30 e un capitolo da finire. ${st.casa === 'collegio' ? 'Dal piano di sotto arriva già la musica, e qualcuno sta provando un microfono.' : 'In chat arrivano già le foto dei preparativi, e l\'indirizzo è a due strade da casa tua.'}`,
        st => `È martedì, e qualcuno ha deciso che è il giorno perfetto per una festa. ${st.casa === 'collegio' ? 'In sala comune stanno già spostando i divani contro il muro.' : 'L\'indirizzo è a due strade da casa tua, e in chat girano le foto delle pizze già ordinate.'} Domani, alle 8:30, hai lezione.`],
      s: [
        [`Vai, e resti fino alla fine`, [`Balli, canti una canzone di cui non sai le parole, conosci gente di tre anni diversi. Rientri alle quattro. La lezione delle 8:30 la vivi come un documentario visto di sfuggita.`,
          `Ballate sul tavolo della sala comune, qualcuno improvvisa un karaoke e tu duetti con uno del sesto anno. Rientri alle quattro. Della lezione del mattino ricorderai soltanto il colore delle slide.`], { umore: 15, energia: -15, studio: -2 }],
        [`Un'ora, un bicchiere, e poi a letto`, `Fai il giro, saluti tutti, ridi a due battute e a mezzanotte sei sotto le coperte. L'equilibrio, a quanto pare, esiste.`, { umore: 8, energia: -4 }],
        [`Tappi nelle orecchie e capitolo da finire`, `Il capitolo lo finisci. Il giorno dopo tutti parlano di una cosa successa alla festa, e tu annuisci senza sapere quale.`, { studio: 8, umore: -7 }]
      ] },
    { id: 'coinquilino', atto: 0, se: st => st.casa === 'appartamento', peso: 2, t: 'Il lavandino',
      x: [`Nel lavandino c'è la stessa pentola da quattro giorni. Sul calendario dei turni tocca a {coinquilino}, che in compenso alle due di notte suona la chitarra. Tu domattina hai lezione presto.`,
        `La stessa pentola è nel lavandino da quattro giorni, ormai con una sua vita interiore. Il turno dei piatti era di {coinquilino}, che in compenso, alle due di notte, si esercita alla chitarra con grande sentimento.`],
      s: [
        [`Gliene parli, con calma, davanti a un tè`, `{coinquilino} arrossisce, lava la pentola e propone le cuffie per la chitarra dopo le undici. Scopri pure che fa un risotto notevole: giovedì cucina lui.`, { umore: 8, energia: 4 }],
        [`Biglietto sul frigo, con tre punti esclamativi`, `Il biglietto resta lì due giorni. Poi ne compare un altro sotto, con quattro punti esclamativi. La pentola, intanto, non si è mossa.`, { umore: -6, energia: -3 }],
        [`Lavi tu la pentola e vai a studiare in biblioteca`, `Problema risolto per oggi, rimandato per sempre. In biblioteca, almeno, nessuno suona.`, { studio: 6, energia: -5, umore: -2 }]
      ] },
    { id: 'treno', atto: 0, se: st => st.casa === 'treno', peso: 2, t: 'Regionale soppresso',
      x: [`Il tabellone cambia sotto i tuoi occhi: «SOPPRESSO». Il prossimo treno è fra un'ora e dieci, la lezione comincia fra cinquanta minuti. Sul binario fa freddo e la sala d'attesa profuma di panini di ieri.`,
        `Binario 3, ore 7:02: sul tabellone, accanto al tuo regionale, compare la parola che nessuno vuole leggere. «SOPPRESSO». Il prossimo passa fra un'ora e dieci. La lezione comincia fra cinquanta minuti.`],
      s: [
        [`Ripassi in piedi sul binario, con gli appunti in mano`, `Un'ora di ripasso a memoria fra un annuncio e l'altro. Arrivi a lezione finita, ma con un capitolo in più e le dita blu.`, { studio: 6, energia: -7 }],
        [`Torni a casa e segui la registrazione dal letto`, `Coperta, tè, lezione a velocità normale. Per una volta sono gli altri a correre.`, { energia: 7, studio: 2 }],
        [`Caffè al bar della stazione con gli altri pendolari`, `Siete in quattro, sempre gli stessi, e ormai vi conoscete per nome. Tra un caffè e una risata l'ora passa: il treno, quando arriva, è quasi una seccatura.`, { umore: 8, energia: 2, caffe: 1, flag: 'pendolari' }]
      ] },
    { id: 'bici', atto: 0, t: 'Dov\'era la bici',
      x: [`Esci dalla biblioteca e al palo c'è soltanto la catena, tagliata di netto. È la tassa che questa città chiede a chiunque, prima o poi. Ti restano il lucchetto, intatto, e tre chilometri fino a casa.`,
        `Esci dall'aula studio e la bici non c'è più. C'è il palo, c'è la catena tagliata di netto, c'è perfino il lucchetto, intatto e inutile. In questa città prima o poi succede a tutti: oggi tocca a te.`],
      s: [
        [`Per un mese vai a piedi`, `Venti minuti in più a ogni tragitto. Però scopri un cortile con un glicine, una panetteria che sforna alle sette, una scorciatoia sotto i portici. La città, a piedi, è un'altra.`, { energia: -6, umore: 4 }],
        [`Ne prendi una usata da un annuncio in bacheca`, `Venticinque euro, un freno solo, un cigolio che ti annuncia a cento metri di distanza. È brutta abbastanza da non interessare a nessuno: perfetta.`, { umore: 5, energia: 2 }],
        [`Te ne fai prestare una`, `È troppo alta, ha il cestino e un campanello che non suona. Per due settimane giri la città su una bici non tua, e al momento di restituirla ti dispiace.`, { umore: 6 }]
      ] },
    { id: 'influenza', atto: 0, t: 'Trentotto e mezzo',
      x: [`Ti svegli con la gola in fiamme e le ossa rotte. Il termometro dice 38,5. Oggi c'è un'esercitazione con le firme, di quelle che «poi si recuperano», ma nessuno ha mai capito come.`,
        `La gola brucia, le ossa fanno male e il termometro, dopo lunga riflessione, dice 38,5. Oggi c'è l'esercitazione con le firme, quella che «si recupera, tranquilli». Nessuno sa dire quando.`],
      s: [
        [`Resti a letto: brodo, paracetamolo e serie tv`, `Due giorni in orizzontale. Il mondo va avanti benissimo senza di te, scoperta che un po' offende e un po' consola. Al terzo giorno ti rimetti in piedi.`, { energia: 14, studio: -5 }],
        [`Vai lo stesso, con il paracetamolo in tasca`, `Firmi, ti siedi, e dell'esercitazione ricordi soltanto il ronzio delle luci. La febbre, per ringraziarti, dura quattro giorni in più.`, { energia: -16, studio: 2, umore: -4 }],
        [`Resti a casa e scrivi al tutor per il recupero`, `Il tutor risponde dopo un'ora: recupero giovedì prossimo, «e riguardati». Non era poi così difficile.`, { energia: 10, umore: 3, studio: -1 }]
      ] },
    { id: 'genitori', atto: 0, t: 'Chiamata da casa',
      x: [`Domenica sera, il telefono vibra: casa. «Mangi? Dormi? Studi?», tutto in una frase sola. Sullo sfondo senti la televisione, e qualcuno che chiede se hai abbastanza coperte.`,
        `Domenica sera, telefono: casa. «Come stai? Mangi? Ti copri?». Sullo sfondo il televisore, il cane che abbaia e qualcuno che vuole sapere se è arrivato il pacco con i biscotti.`],
      s: [
        [`Dici la verità: è dura, ma ci sei`, `Dall'altra parte c'è un silenzio, poi: «Guarda che per noi va già bene così». Riattacchi con gli occhi lucidi, e dormi meglio del solito.`, { umore: 10, energia: 3 }],
        [`«Tutto benissimo», e cambi discorso`, `Parlate del tempo, del cane, della vicina. Riattacchi dopo quattro minuti. Era tutto benissimo, in effetti: allora perché ti resta quel peso?`, { umore: -4 }],
        [`Chiedi asilo per il fine settimana`, `Sabato e domenica a casa: lasagne, lavatrice, letto con le lenzuola stirate. I libri te li porti, e restano nello zaino. Riparti con tre contenitori di sugo.`, { energia: 14, umore: 6, studio: -4 }]
      ] },
    { id: 'compagno', atto: 0, peso: 2, t: 'Non mi entra',
      x: [`In aula studio {amica} fissa lo stesso foglio da mezz'ora. «Questo capitolo non mi entra», dice. A te è entrato la settimana scorsa, dopo molta fatica. Hai il tuo programma da finire entro sera.`,
        `In aula studio {amica} tiene la testa fra le mani davanti allo stesso paragrafo da mezz'ora. «Non mi entra», sussurra. A te è entrato la settimana scorsa, dopo una lotta lunga. Sul tuo quaderno, però, c'è ancora mezzo programma da finire.`],
      s: [
        [`Lasci il tuo programma e glielo spieghi dall'inizio`, `Due ore alla lavagna dell'aula studio. A forza di spiegare ti accorgi di un punto che credevi di sapere e non sapevi. Alla fine lo sapete in due.`, { umore: 8, studio: 5, energia: -6, aiuto: 1 }],
        [`«Oggi non riesco, scusa»`, `Finisci il tuo programma, in orario. {amica} chiude il quaderno poco dopo e se ne va. Hai fatto quello che dovevi; eppure qualcosa non torna.`, { studio: 5, umore: -5 }],
        [`Le mandi i tuoi schemi e vi date appuntamento domani`, `Gli schemi le bastano per sbloccarsi. Il giorno dopo ripetete insieme a voce alta, un argomento a testa, e in un'ora fate il lavoro di tre.`, { umore: 5, studio: 4, aiuto: 1 }]
      ] },
    { id: 'sport', atto: 0, t: 'Il volantino in bacheca',
      x: [`In bacheca, fra un annuncio di ripetizioni e una stanza in affitto, c'è un volantino: canottaggio sul fiume, corsi per chi comincia, due allenamenti a settimana all'alba. Non fai sport da quando è cominciato l'anno.`,
        `Un volantino giallo, appeso storto in bacheca: «Canottaggio universitario. Principianti benvenuti. Allenamenti all'alba, colazione offerta». Il tuo ultimo allenamento risale all'estate scorsa, e lo sanno bene le scale di casa.`],
      s: [
        [`Ti iscrivi: remi alle 6:30 del mattino`, `La prima volta torni con le mani piene di vesciche. La quarta, scivolando sull'acqua ferma mentre la città dorme, capisci perché la gente lo fa. A lezione arrivi con la testa pulita.`, { energia: 8, umore: 9, studio: -3, flag: 'remo' }],
        [`Niente corsi: una corsa lungo il fiume quando capita`, `Capita una volta a settimana, se va bene. Ma quella mezz'ora sull'argine, con le cuffie e il fiatone, rimette in ordine parecchie cose.`, { energia: 4, umore: 5 }],
        [`Non è il momento: il tempo che hai è per lo studio`, `Stacchi gli occhi dal volantino e torni al tavolo. Le ore di studio aumentano; la schiena, a fine giornata, protesta.`, { studio: 5, energia: -4 }]
      ] },
    { id: 'simulazione', atto: 1, da: 2, peso: 2, t: 'La simulazione',
      x: [`Simulazione d'esame in aula: trentuno domande, quarantacinque minuti. Consegni con la sensazione di aver tirato a caso metà delle risposte. Il risultato arriva la sera: quattordici su trentuno.`,
        `Il dipartimento organizza una simulazione d'esame, «per capire a che punto siete». Trentuno domande, tre quarti d'ora, l'aula in silenzio. La sera arriva il risultato, con una mail senza nemmeno un saluto: quattordici su trentuno.`],
      s: [
        [`Riguardi ogni errore, uno per uno`, `Diciassette errori: sei per distrazione, cinque per fretta, sei perché quella parte non l'avevi proprio studiata. Adesso almeno sai dove mettere le mani.`, { studio: 11, umore: -3, energia: -4 }],
        [`Era solo una simulazione: chiudi il computer`, `Vero. Chiudi tutto e vai a prenderti un gelato, a novembre. Il quattordici, però, ogni tanto torna a bussare.`, { umore: 3 }],
        [`Panico: notte in bianco sul libro di chimica`, `Alle cinque del mattino hai riletto tre capitoli e non ne ricordi nessuno. La paura è una pessima insegnante, e non ti lascia nemmeno dormire.`, { studio: 5, energia: -14, umore: -6 }]
      ] },
    { id: 'mensa', atto: 0, t: 'Pasta al pomodoro',
      x: [`Coda della mensa, ore 13:10. Oggi c'è pasta al pomodoro, come ieri e come domani. Hai quaranta minuti prima della prossima lezione e la fila non si muove.`,
        `Mensa, ore 13:10, coda fino alle scale. Il menu del giorno dice «pasta al pomodoro», come ieri, come l'altro ieri. Mancano quaranta minuti alla prossima lezione e la fila avanza di un vassoio al minuto.`],
      s: [
        [`Stasera cena vera: cucini tu, e inviti tre persone`, `Spesa, soffritto, una teglia di pasta al forno e quattro persone attorno a un tavolo da due. Si parla di tutto tranne che di esami. La cucina, dopo, sembra un campo di battaglia.`, { umore: 9, energia: 4, studio: -3 }],
        [`Mangi in dieci minuti e torni sui libri`, `Efficienza pura: vassoio, forchetta, via. Guadagni mezz'ora di studio, e la pasta al pomodoro la senti lì, ferma, fino alle quattro.`, { studio: 4, energia: 2, umore: -3 }],
        [`Salti il pranzo: un pacchetto di cracker e si continua`, `Alle tre ti gira la testa, alle quattro rileggi la stessa riga per la quinta volta. Il cervello va a zuccheri, e te lo sta dicendo come può.`, { studio: 3, energia: -10 }]
      ] },
    { id: 'settoria', atto: 2, peso: 2, t: 'Sala settoria',
      x: [`Camice, guanti, un corridoio che odora di formalina. Oltre la porta ci sono i tavoli d'acciaio. È la prima volta per tutti: si capisce da come nessuno parla. Il professore dice soltanto: «Rispetto, prima di tutto».`,
        `Corridoio piastrellato, odore di formalina, camici abbottonati fino al collo. La prima volta in sala settoria si riconosce dal silenzio: nessuno fa battute. Il professore aspetta che entrino tutti e dice soltanto: «Rispetto, prima di tutto».`],
      s: [
        [`Ti metti al tavolo, in prima fila`, `I primi minuti guardi senza vedere. Poi il professore solleva un tendine, mostra dove si inserisce, e l'atlante diventa di colpo a tre dimensioni. Esci in silenzio, con qualcosa in più.`, { studio: 12, umore: 2, energia: -5 }],
        [`Esci un attimo a prendere aria, poi rientri`, `Due respiri profondi alla finestra del corridoio, insieme ad altri tre con la tua stessa faccia. Rientrate insieme. Nessuno commenta, e va bene così.`, { studio: 6, energia: -2 }],
        [`Resti in fondo e guardi da lontano`, `Da lì si vede poco. Ti dici che andrà meglio la prossima volta; intanto la lezione più importante del mese è passata a cinque metri da te.`, { studio: 2, umore: -3 }]
      ] },
    { id: 'spritz', atto: 2, peso: 2, t: 'Terzo banco',
      x: [`Da settimane, in aula studio, c'è qualcuno al terzo banco che alza gli occhi quando entri. Oggi ti ferma all'uscita: «Stasera andiamo in un po' a bere qualcosa sul fiume. Vieni?». Tu avevi in programma il rachide cervicale.`,
        `Da qualche settimana qualcuno, al terzo banco dell'aula studio, ti sorride quando entri. Oggi ti aspetta all'uscita: «Stasera si va sul fiume a bere qualcosa. Vieni?». Sul tuo programma c'era il rachide cervicale.`],
      s: [
        [`Vai: il rachide può aspettare un giorno`, `Tramonto dal ponte coperto, bicchieri sul muretto, e una conversazione che dura finché non chiudono i locali. Il rachide cervicale, domani, lo studierai con il sorriso.`, { umore: 15, energia: -5, studio: -3, flag: 'banco' }],
        [`«Dopo gli esami, promesso»`, `Annuisce, sorride: «Ci conto». Torni al tavolo e studi bene. Ogni tanto, però, alzi gli occhi verso il terzo banco.`, { studio: 5, umore: -3, flag: 'promessa' }],
        [`«Prima ripassiamo insieme un'ora, poi usciamo»`, `Un'ora di vertebre a due voci, e poi il fiume. Scopri che ripete benissimo, e che ride alle tue battute di anatomia: una rarità.`, { umore: 10, studio: 4, energia: -4, flag: 'banco' }]
      ] },
    { id: 'orientamento', atto: 2, peso: 2, t: 'Duecento liceali',
      x: [`La segreteria cerca matricole per la giornata di orientamento: venti minuti sul palco dell'aula magna per raccontare a duecento liceali com'è davvero il primo anno. {amica} ha già detto di sì e ha fatto anche il tuo nome.`,
        `Giornata di orientamento: duecento liceali in aula magna e venti minuti per raccontare il primo anno com'è davvero. {amica} ha già detto di sì, e ha fatto il tuo nome «perché tanto lo sapevo che avresti accettato».`],
      s: [
        [`Sali sul palco e racconti com'è andata, nebbia compresa`, `Parli a braccio: le aule piene, la simulazione andata male, il giorno della graduatoria. Alla fine una ragazza in terza fila ti chiede: «Ma ne vale la pena?». Ti senti rispondere di sì prima ancora di averci pensato.`, { umore: 9, energia: -5, aiuto: 1 }],
        [`Prepari per loro una pagina di consigli pratici`, `Dieci punti, niente retorica: come si prendono appunti, quando si dorme, a chi chiedere aiuto. La segreteria la stampa in duecento copie. Scriverla ti ha chiarito un paio di cose anche su di te.`, { umore: 5, studio: 2, energia: -3, aiuto: 1 }],
        [`Ringrazi, ma quel pomeriggio studi`, `{amica} sale sul palco senza di te e se la cava benissimo. Tu chiudi un capitolo in più. Dal corridoio, a un certo punto, senti un applauso.`, { studio: 6, umore: -2 }]
      ] },
    { id: 'zanzare', atto: 2, da: 2, peso: 2, t: 'Zanzare',
      x: [`Con il primo caldo, in pianura, arrivano loro. Alle due di notte ne senti una vicino all'orecchio: accendi la luce, la cerchi per dieci minuti, spegni. Ricomincia. Sul muro ci sono già le prove di tre vittorie e di molte sconfitte.`,
        `Il caldo è arrivato, e con il caldo le zanzare della pianura: grandi, silenziose fino all'ultimo, instancabili. Alle due di notte ne senti una vicino all'orecchio. Accendi la luce: sparita. Spegni: eccola.`],
      s: [
        [`Zanzariera, ventilatore e piastrina: guerra organizzata`, `Venti euro al supermercato e un'ora con il nastro adesivo. Quella notte dormi sette ore di fila, per la prima volta da quando è cominciato il caldo.`, { energia: 9, umore: 3 }],
        [`Le sere le passi in aula studio climatizzata, fino a chiusura`, `Fresco, silenzio e nessun ronzio. Rientri a mezzanotte e crolli sul letto: le zanzare, a quel punto, facciano pure.`, { studio: 8, energia: -4 }],
        [`Ti arrendi: tanto vale uscire`, `In piazza c'è mezza città, in fuga come te. Si chiacchiera fino a tardi con una bibita in mano. Le zanzare ci sono anche lì, ma in compagnia pesano meno.`, { umore: 7, energia: -6 }]
      ] },

    /* ----- imprevisti di tutto l'anno ----- */
    { id: 'ricevimento', atto: 0, peso: 1.5, t: 'Ricevimento, martedì 11-12',
      x: [`C'è un passaggio del capitolo che non torna, e né il libro né le sbobine lo spiegano. Sul sito del dipartimento c'è scritto: ricevimento il martedì dalle 11 alle 12, «previa mail». La mail non l'hai mandata, e sono le 10:40.`,
        `Da tre giorni giri intorno allo stesso dubbio come intorno a una rotonda. Il professore riceve il martedì, studio 214, dalle 11 a mezzogiorno. Davanti alla porta, di solito, c'è una coda di sei persone con la tua stessa faccia.`],
      s: [
        [`Ti presenti con tre domande scritte bene`, `Il professore legge il foglio, alza un sopracciglio, poi prende un pennarello e ti fa una lezione privata di venti minuti. Il dubbio si scioglie, e hai la sensazione che all'esame la tua faccia se la ricorderà.`, { studio: 7, energia: -4, ripasso: 1 }],
        [`Scrivi una mail e aspetti la risposta`, `La risposta arriva dopo quattro giorni: due righe gentili che rimandano al capitolo che non capivi. Rileggendolo per la quinta volta, a sorpresa, ci arrivi.`, { studio: 4, umore: -1 }],
        [`Lo chiedi a uno del secondo anno, in mensa`, `Tra un piatto di pasta e un budino te lo spiega con il tovagliolo e una penna: tre frecce e un cerchio. Il tovagliolo lo conservi, piegato dentro il libro.`, { studio: 5, umore: 4 }]
      ] },
    { id: 'compleanno', atto: 0, t: 'Il tuo compleanno',
      x: [`Oggi compi gli anni, e il calendario non ne ha tenuto conto: lezione alle 8:30, esercitazione alle 14, capitolo da chiudere entro sera. Alle 7:12 arriva il primo messaggio da casa, con tre torte disegnate male.`,
        `Ti ricordi che è il tuo compleanno solo quando il telefono comincia a vibrare. Fuori piove, il frigo contiene mezzo limone e un vasetto di senape, e il programma di oggi prevede due lezioni e un capitolo di Biologia.`],
      s: [
        [`Festa? La organizzi tu`, `Messaggio in chat alle nove: «stasera pizza, offro io la prima birra». Vengono in dodici, uno con una candela infilata in un tiramisù. Ti cantano tanti auguri sbagliando il tuo nome, e ridi per dieci minuti.`, { umore: 14, energia: -6, studio: -2 }],
        [`Una torta in quattro, e a letto presto`, `Una torta comprata, quattro forchette, niente piatti. Alle undici sei sotto le coperte, con la pancia piena e il telefono pieno di messaggi a cui rispondere domani.`, { umore: 8, energia: 2 }],
        [`Lo festeggerai dopo gli esami`, `Spegni il telefono, apri il libro, e il compleanno passa come un giorno qualunque. La sera trovi sulla scrivania un biglietto: «Auguri, genio. Riposati». Non sai chi l'ha lasciato.`, { studio: 6, umore: -3 }]
      ] },
    { id: 'buio', atto: 0, t: 'Buio',
      x: [`Alle nove di sera salta la corrente in tutto il quartiere. Il computer ha il 12% di batteria, il telefono il 30, e domani c'è la consegna dell'esercitazione. Dalla finestra si vedono soltanto le luci delle bici che passano.`,
        `Un lampo, un tuono, e poi niente: il quartiere è al buio. Il computer si spegne con un sospiro, il telefono segna il 30% e domani mattina scade la consegna dell'esercitazione. Nel palazzo qualcuno ride, qualcuno impreca.`],
      s: [
        [`Candele, libro di carta e matita`, `Due candele dell'ultimo compleanno e la torcia del telefono appoggiata a un bicchiere. Studiare a lume di candela ha un fascino ottocentesco per circa quaranta minuti, poi bruciano gli occhi. Ma il capitolo è finito.`, { studio: 6, energia: -5 }],
        [`Ti trasferisci nella lavanderia a gettoni aperta tutta la notte`, `Luce al neon, prese elettriche, il ronzio delle asciugatrici e un signore che legge il giornale aspettando le sue lenzuola. È il posto più tranquillo in cui tu abbia mai studiato. Il caffè del distributore è imbevibile, ma ne prendi due. Te lo segni fra i posti segreti.`, { studio: 8, energia: -6, umore: 3, caffe: 1 }],
        [`È un segno: a letto alle nove e mezza`, `Dormi dieci ore filate, come non succedeva dalle elementari. L'esercitazione la consegni con un giorno di ritardo e una mail di scuse; la faccia, però, è quella di una persona nuova.`, { energia: 14, studio: -3 }]
      ] },
    { id: 'telefono', atto: 0, t: 'Schermo in frantumi',
      x: [`Il telefono ti scivola dalla tasca mentre sali in bici e atterra a faccia in giù sul porfido. Lo giri: lo schermo è una ragnatela. Funziona ancora, più o meno, se non tocchi l'angolo in alto a destra. Il negozio dice: una settimana per ripararlo.`,
        `Un rumore secco, sul pavimento dell'aula studio: il telefono, caduto di piatto. Lo schermo adesso sembra una cartina stradale. Si accende, ma metà dei tasti risponde quando vuole. Per la riparazione serve una settimana.`],
      s: [
        [`Una settimana offline: chi ti cerca ti trova in biblioteca`, `I primi due giorni cerchi il telefono in tasca ogni sette minuti. Al terzo smetti. Alla fine della settimana hai studiato come mai prima, e il mondo, senza notifiche, è andato avanti lo stesso.`, { studio: 10, umore: -2 }],
        [`Ti fai prestare un vecchio telefono di casa`, `Arriva per posta: tasti veri, suoneria polifonica, il gioco del serpente. Lo usi con un orgoglio vintage che diverte tutti. Per una settimana i messaggi li scrivi brevi, e scopri che bastano.`, { umore: 5, studio: 3 }],
        [`Lo fai riparare in giornata, a qualunque prezzo`, `Un tecnico al terzo piano di un palazzo senza insegne lo aggiusta in due ore, per una cifra che fa male solo a ripeterla. Il resto del mese, pasta in bianco.`, { umore: -3, energia: -2 }]
      ] },
    { id: 'visita', atto: 0, se: st => st.casa !== 'treno', t: 'Visita a sorpresa',
      x: [st => `Sabato mattina suona il citofono. «Siamo noi!». I tuoi sono in città «di passaggio», con una borsa frigo, due vasetti di sugo, un plaid nuovo e l'aria di chi vuole vedere ${st.casa === 'collegio' ? 'la tua camera e il famoso bagno in fondo al corridoio' : 'la casa, la cucina e soprattutto il lavandino'}.`,
        st => `«Indovina dove siamo?». La foto che arriva alle nove di sabato mostra la stazione della tua città. I tuoi hanno deciso di farti una sorpresa: tra venti minuti sono ${st.casa === 'collegio' ? 'davanti al collegio' : 'sotto casa'}, con il pranzo per un reggimento.`],
      s: [
        [`Fai da guida: portici, fiume, il ponte coperto`, `Giri la città come se fosse tua, e un po' lo è diventata. Pranzo in trattoria, foto davanti al ponte, il racconto degli esami fatto con le parole giuste. Ripartono alle sei, e la stanza sembra più grande.`, { umore: 12, energia: -3, studio: -3 }],
        [`Pranzo insieme, poi «scusate, devo studiare»`, `Capiscono, o fingono benissimo. Ti lasciano il sugo, il plaid e una banconota piegata dentro il libro di Fisica, che trovi solo la sera.`, { umore: 6, studio: 3 }],
        [`Ti fai rifare la spesa per un mese`, `Due ore di supermercato con il carrello pieno di cose che non compreresti mai: legumi secchi, detersivo concentrato, frutta di stagione. Il frigo non è mai stato così pieno, né così sano.`, { energia: 8, umore: 4 }]
      ] },
    { id: 'band', atto: 0, t: 'Cercasi tastiera',
      x: [`Sul gruppo del corso compare un messaggio: «Band di studenti di Medicina cerca tastiera, basso o chiunque sappia tenere il tempo. Nome provvisorio: {band}». Al liceo suonavi qualcosa, e la tastiera è ancora a casa, sotto il letto.`,
        `In bacheca, scritto a pennarello: «{band} cerca rinforzi. Prove il giovedì sera nel seminterrato del collegio. Requisiti: entusiasmo, orecchio, nessun esame il venerdì». Sotto, qualcuno ha aggiunto: «portate le cuffie per i vicini».`],
      s: [
        [`Ti presenti alle prove`, `Una batteria con un piatto crepato, un amplificatore che fischia, un chitarrista del quarto anno che fa l'assolo anche quando non serve. Il risultato è terribile, l'allegria altissima. Prove il giovedì sera, da oggi.`, { umore: 12, energia: -6, studio: -3, flag: 'band' }],
        [`Vai al loro primo concerto, in prima fila`, `Suonano in un pub sotto i portici, davanti a trenta persone e al barista. Fanno una cover dei Queen con il testo riscritto sul ciclo di Krebs. Il ritornello lo canti più forte di tutti.`, { umore: 8, energia: -3 }],
        [`Rispondi «magari al secondo anno»`, `Il messaggio scivola su nella chat, sommerso dalle domande sulle date d'esame. La tastiera resta sotto il letto, come un esame rimandato.`, { studio: 3, umore: -1 }]
      ] },
    { id: 'domanda', atto: 0, se: st => st.studio >= 50, peso: 1.5, t: 'Una domanda dalla cattedra',
      x: [`A lezione il professore si ferma, si toglie gli occhiali e chiede all'aula: «Qualcuno sa dirmi perché?». Silenzio di tomba. Tu lo sai: l'hai studiato ieri sera, per caso, con una cura quasi eccessiva.`,
        `«Domanda per voi», dice la professoressa, e l'aula si irrigidisce come un unico organismo. Duecento sguardi cercano un punto fisso sul banco. Tu la risposta la conosci: era nel capitolo di ieri sera.`],
      s: [
        [`Alzi la mano e rispondi`, `Rispondi, la voce un po' alta. Arriva un cenno d'approvazione, un dettaglio in più, e la tua risposta finisce scritta alla lavagna. All'uscita tre persone ti chiedono gli appunti.`, { umore: 9, studio: 3, ripasso: 1 }],
        [`Lo sussurri a {amica}, che alza la mano`, `{amica} risponde senza esitare e si prende i complimenti. Poi si gira e ti fa l'occhiolino: «Te ne devo una». Il favore, qui, è una moneta che vale più dei soldi.`, { umore: 6, aiuto: 1 }],
        [`Te lo tieni per te`, `Dopo un minuto di silenzio la risposta arriva dalla cattedra, con un filo di delusione per l'aula. Tu annuisci fra te e te: almeno sai di saperla.`, { studio: 4 }]
      ] },
    { id: 'cena', atto: 0, se: st => st.casa === 'collegio', peso: 2, t: 'Cena di gala',
      x: [`In collegio c'è la cena di inizio anno: tovaglie bianche, camicie stirate e un ex alunno illustre come ospite d'onore, un chirurgo che ha studiato in queste stanze quarant'anni fa. Le matricole, per tradizione, servono il primo piatto.`,
        `Il collegio festeggia il suo anniversario con una cena formale: candelabri, discorsi, il coro che canta l'inno in latino. A capotavola c'è un vecchio chirurgo, ex alunno, con gli occhi più curiosi della sala. Alle matricole tocca servire il risotto.`],
      s: [
        [`Ti siedi accanto al chirurgo e lo tempesti di domande`, `Racconta di notti di guardia senza cellulari, di un professore che interrogava in latino, di un errore che non ha mai dimenticato. Alla fine ti lascia il suo biglietto: «Quando arrivi al quarto anno, chiamami».`, { umore: 10, studio: 2, energia: -3 }],
        [`Servi il risotto con stile da ristorante stellato`, `Vassoio in equilibrio sul palmo, tovagliolo sul braccio, annuncio solenne: «Risotto alla milanese, annata corrente». La sala ride, il rettore applaude. Da oggi, in collegio, sanno tutti chi sei.`, { umore: 12, energia: -4 }],
        [`Mangi in fretta e sali a studiare`, `Il risotto è ottimo, il dolce lo lasci. Dalla tua camera senti i brindisi e le canzoni del collegio fino a mezzanotte. Il capitolo, almeno, è finito.`, { studio: 6, umore: -4 }]
      ] },
    { id: 'signora', atto: 0, se: st => st.casa === 'treno', peso: 2, t: 'La signora del 6:42',
      x: [`Sul regionale delle 6:42 siede sempre la stessa signora: terzo vagone, posto al finestrino, ferri da maglia in mano. Oggi guarda il tuo libro di Chimica e dice: «Ho fatto l'infermiera per quarant'anni. Vuole che la interroghi?».`,
        `Da settimane, sul regionale del mattino, una signora con i capelli bianchi e una sciarpa a metà ti osserva studiare. Oggi si sporge: «Scusi, è Medicina? Io sono stata caposala in pediatria. Se vuole, la sento io».`],
      s: [
        [`Le passi gli appunti: interrogazione fino al capolinea`, `È spietata e gentile insieme: domanda secca, silenzio, e un colpetto di ferro da maglia sul libro quando sbagli. Da quel giorno ogni mattina è un'interrogazione, e la sciarpa che sta facendo, a dicembre, è per te.`, { studio: 8, umore: 6, flag: 'signora' }],
        [`Le racconti com'è Medicina oggi`, `Ascolta, ride, ti racconta di reparti senza computer e di primari che entravano in corsia come re. Il viaggio vola. A Natale, sul tuo sedile, trovi un barattolo di marmellata con un biglietto: «Per la matricola».`, { umore: 9, flag: 'signora' }],
        [`Sorridi, ringrazi e ti rimetti le cuffie`, `Lei annuisce e torna ai suoi ferri. Ripassi in silenzio fino alla stazione. Ogni tanto, con la coda dell'occhio, la vedi muovere le labbra: sta ripassando anche lei, chissà cosa.`, { studio: 5 }]
      ] },
    { id: 'gatto', atto: 0, raro: true, se: st => st.casa !== 'treno', t: 'Un ospite',
      x: [st => `Da qualche giorno un gatto rosso ${st.casa === 'collegio' ? 'si presenta alla finestra della sala comune' : 'si presenta sulla scala del cortile'} verso le sette di sera, si siede e ti guarda come un professore all'orale. Ha un orecchio piegato, nessun collare e un'opinione chiarissima sulla tua cena.`,
        st => `Un gatto rosso con un orecchio piegato ha deciso che ${st.casa === 'collegio' ? 'il davanzale della tua camera' : 'lo zerbino di casa tua'} è suo. Arriva ogni sera alle sette, puntuale come nessun treno, e aspetta. Non chiede niente. Ottiene tutto.`],
      s: [
        [`Gli dai un nome e una ciotola`, `Lo chiami Ipotalamo, perché da quel giorno regola tutto: quando si mangia, quando si dorme, quando si chiude il libro per fargli le coccole. Lui accetta il nome con l'aria di chi ne ha avuti altri.`, { umore: 12, energia: -2, studio: -2, flag: 'gatto' }],
        [`Ciotola sul pianerottolo, ma niente nomi`, `Ogni sera mangia, ti fissa, se ne va. Una relazione chiara, senza promesse. Si studia meglio, sapendo che alle sette qualcuno passerà a controllare.`, { umore: 6 }],
        [`Controlli se ha una famiglia che lo cerca`, `Dal veterinario scoprite che ha il microchip: si chiama Ercole, abita due strade più in là e ha una famiglia in pensiero. Lo riporti a casa e ricevi in cambio una torta di mele e un invito permanente per il caffè.`, { umore: 9, aiuto: 1 }]
      ] },
    { id: 'chiusura', atto: 0, raro: true, se: st => st.energia < 40, t: 'Chiusura',
      x: [`Chiudi gli occhi un secondo sul libro, in fondo alla sala lettura. Quando li riapri è buio, le luci sono spente e il portone principale è chiuso a chiave. Sono le 21:20. Il telefono ha il 9% di batteria.`,
        `Ti risvegli con la guancia sull'atlante e un silenzio assoluto intorno. La biblioteca è buia, le sedie sono già capovolte sui tavoli e dalla porta a vetri si vede il cortile illuminato dai lampioni. Hanno chiuso. Con te dentro.`],
      s: [
        [`Chiami il numero di emergenza appeso vicino all'ascensore`, `Risponde il custode, che arriva in venti minuti in tuta e ciabatte. Ti apre, ti guarda e scuote la testa. Poi, sulla soglia: «Capita a uno all'anno. Quest'anno a te». E ti offre una caramella alla menta.`, { energia: 4, umore: 3 }],
        [`Già che ci sei, studi: la luce d'emergenza basta`, `Due ore di studio surreale, sotto la luce verde dell'uscita di sicurezza, nel silenzio più completo della tua vita. Poi arriva il custode del turno di notte, incredulo. Il capitolo, intanto, l'hai chiuso.`, { studio: 9, energia: -8 }],
        [`Foto in chat, e aspetti i soccorsi`, `In dieci minuti la foto ha fatto il giro del corso. Arrivano in quattro con un thermos e un pacco di biscotti, parlano con il custode attraverso il vetro, ridete fino alle undici. È nata una leggenda.`, { umore: 12, energia: -3 }]
      ] },
    { id: 'virale', atto: 0, raro: true, se: st => st.studio >= 35, t: 'Diecimila condivisioni',
      x: [`Hai fatto uno schema del ciclo di Krebs su un foglio A3: frecce colorate, enzimi disegnati come personaggi, l'ATP che festeggia in fondo. Lo hai mandato nella chat del corso. Il giorno dopo te lo rimandano da un'altra città, poi da un'altra ancora.`,
        `Una sera, per gioco, trasformi la mitosi in un fumetto di sei vignette: i cromosomi che si mettono in fila, il fuso che tira, la citodieresi come un divorzio consensuale. Lo posti nel gruppo del corso. Al mattino ha diecimila condivisioni.`],
      s: [
        [`Apri un profilo e pubblichi uno schema a settimana`, `In un mese il profilo ha più follower dell'università. Ti scrivono da tutta Italia per chiedere la glicolisi. Ogni schema costa una sera e una moka, ma intanto quegli argomenti li sai meglio di chiunque.`, { umore: 10, studio: 5, energia: -7, caffe: 1, flag: 'virale' }],
        [`Resti nell'anonimato, con un nome in codice`, `Il nome in codice è «Il Ribosoma Mascherato». Nessuno sa chi sia, tutti ne parlano. Il segreto lo conoscete in tre, e in tre ridete a ogni nuova teoria.`, { umore: 8, studio: 3 }],
        [`Ti godi i dieci minuti di fama e torni a studiare`, `La fama dura fino al pomeriggio, quando gira il video di un gatto che suona il pianoforte. Va benissimo così: lo schema è servito, e a te per primo.`, { studio: 4, umore: 3 }]
      ] },
    { id: 'nobel', atto: 0, raro: true, t: 'Lezione magistrale',
      x: [`Manifesto in bacheca: domani in aula magna lezione aperta di una premio Nobel per la Medicina, di passaggio in città per un convegno. Ingresso libero fino a esaurimento posti. Domani alle 17 avevi in programma il ripasso di Biologia.`,
        `La notizia gira in chat in un'ora: una premio Nobel per la Medicina terrà una lezione aperta in aula magna, domani alle 17. «Fino a esaurimento posti». Alle 17, sul tuo calendario, c'è scritto «Biologia, capitoli 7-9».`],
      s: [
        [`Ci vai, e ti siedi in prima fila`, `Parla per un'ora di come una scoperta nasca quasi sempre da un errore fatto con attenzione. Alla fine fai una domanda, con la voce che trema, e lei risponde guardandoti negli occhi. Torni a casa con la testa che frulla.`, { umore: 12, studio: 3, energia: -4 }],
        [`Ci vai, e prendi appunti come a un esame`, `Riempi undici pagine. Metà sono incomprensibili, l'altra metà è la cosa più interessante che tu abbia letto da settembre. Una frase la ricopi in grande sulla prima pagina del quaderno.`, { studio: 6, umore: 6, energia: -4 }],
        [`Resti sul ripasso: le lezioni magistrali non fanno media`, `Vero. Il ripasso di Biologia va benissimo. La sera, in chat, tutti postano la foto della Nobel con il pubblico, e in un angolo si vede una sedia vuota.`, { studio: 6, umore: -4 }]
      ] },

    /* ----- imprevisti del primo semestre ----- */
    { id: 'pianta', atto: 1, peso: 1.5, t: 'Una pianta da salvare',
      x: [`La pianta che a casa hanno insistito per darti, a settembre, sta perdendo le foglie una dopo l'altra. Una è gialla, due sono per terra, la quarta ci sta pensando. Sul vaso c'è ancora l'etichetta del vivaio: «Facile, perdona tutto». Finora, in effetti, ha perdonato parecchio.`,
        `Ti accorgi della pianta soltanto quando una foglia ti cade sugli appunti. È quella di settembre, quella che a casa hanno insistito per darti: è piegata verso la finestra come se volesse andarsene, e il terriccio è secco come una lezione di Fisica alle otto e mezza.`],
      s: [
        [`Le trovi un posto alla luce e le dai un nome`, `Davanzale, sottovaso, un bicchiere d'acqua ogni tre giorni segnato sul calendario accanto agli esami. Le dai anche un nome: {pianta}. Parlarle mentre ripeti non è strano, è metodo.`, { umore: 6, energia: -1, flag: 'pianta' }],
        [`Un bicchiere d'acqua ogni tanto, quando te ne ricordi`, `Te ne ricordi il martedì, poi il martedì dopo, poi a un certo punto smetti di contare i martedì. La pianta resiste per orgoglio.`, { umore: 1 }],
        [`La regali alla signora del bar sotto casa`, `La signora la mette accanto alla cassa, fra le caramelle e il registratore. Da quel giorno il cappuccino costa uguale, ma arriva con un biscotto in più e un aggiornamento sulla salute delle foglie.`, { umore: 5, energia: 2 }]
      ] },
    { id: 'libro', atto: 1, t: 'Il libro usato',
      x: [`Il manuale di Chimica nuovo costa ottantanove euro. In bacheca c'è un annuncio: «Vendo stesso libro, edizione vecchia ma uguale, 25 euro, sottolineato». Il venditore ti dà appuntamento davanti alla biblioteca. Ha l'aria di chi è sopravvissuto.`,
        `Il libro di Biologia consigliato pesa due chili e costa quanto una settimana di spesa. Su un gruppo di compravendita qualcuno del secondo anno lo vende a metà prezzo, «con qualche nota a margine». Ti dà appuntamento sotto i portici.`],
      s: [
        [`Compri quello usato, sottolineature comprese`, `Ai margini c'è un'altra persona che ha studiato prima di te: frecce, punti esclamativi, un «NO!!» accanto a una formula e, a pagina 212, «coraggio, da qui in poi è in discesa». Aveva ragione.`, { studio: 5, umore: 5 }],
        [`Lo compri nuovo, profumo di carta compreso`, `Pagine bianche, nessuna traccia di nessuno. Lo apri con rispetto. Ti costa una settimana di cene al risparmio, ma il primo segno di evidenziatore su quelle pagine ha qualcosa di solenne.`, { studio: 4, energia: -3 }],
        [`Usi la copia della biblioteca, a turni`, `Prestito di quindici giorni, rinnovabile, conteso da altre tre persone. Impari a studiare un capitolo in un pomeriggio, per necessità. Il portafoglio ringrazia.`, { studio: 3, energia: -2, umore: 2 }]
      ] },
    { id: 'soccorritori', atto: 1, t: 'Corso per soccorritori',
      x: [`In aula passa un ragazzo con la divisa arancione della pubblica assistenza: cercano volontari, corso per soccorritori il martedì sera e poi turni in ambulanza nel fine settimana. «Per chi fa Medicina è una palestra», dice. «E serve gente».`,
        `Davanti alla mensa c'è un banchetto della pubblica assistenza, con un manichino per il massaggio cardiaco e una ragazza in divisa arancione che invita a provare. «Il corso per soccorritori comincia martedì», dice. «Poi, se vuoi, turni in ambulanza».`],
      s: [
        [`Ti iscrivi al corso del martedì`, `Massaggio cardiaco su un manichino di nome Anna, posizione laterale di sicurezza provata sui compagni di corso, la differenza fra un'ambulanza e un taxi spiegata con pazienza infinita. Il martedì sera, d'ora in poi, è preso.`, { energia: -6, umore: 6, studio: 2, flag: 'soccorso', aiuto: 1 }],
        [`Fai solo il corso di primo soccorso, senza turni`, `Una giornata intera, un attestato e la certezza che, se in mensa qualcuno si strozza con un pomodorino, sai cosa fare. Non è poco.`, { umore: 4, studio: 2 }],
        [`Ci penserai al secondo anno`, `Prendi il volantino e lo appendi sopra la scrivania. Resta lì, accanto al calendario degli esami, come una promessa con la data da destinarsi.`, { studio: 3 }]
      ] },
    { id: 'bolletta', atto: 1, se: st => st.casa === 'appartamento', peso: 2, t: 'La bolletta',
      x: [`Nella cassetta della posta c'è la bolletta del gas. {coinquilino} la apre, la legge, la rilegge e la appoggia sul tavolo senza dire niente. Il riscaldamento autonomo, a quanto pare, è stato acceso molto autonomamente.`,
        `La bolletta del gas arriva un lunedì, insieme alla prima nebbia. {coinquilino} la attacca al frigo con una calamita a forma di pizza e ci scrive sopra, a pennarello: «RIUNIONE». Il totale è sottolineato tre volte.`],
      s: [
        [`Riunione di casa: termostato a 18, maglioni per tutti`, `Si vota all'unanimità, con un emendamento sulle coperte. Per un mese studiate con il cappello e i guanti senza dita, come in un romanzo russo. La bolletta successiva è dimezzata, l'orgoglio raddoppiato.`, { umore: 3, energia: -4 }],
        [`Proponi di studiare tutti in biblioteca, che è riscaldata`, `Al mattino uscite insieme, alle sette di sera rientrate insieme: la casa diventa un posto dove si dorme e si cena. La bolletta cala, il programma avanza, e {coinquilino} scopre di saper studiare.`, { studio: 7, energia: -3, aiuto: 1 }],
        [`Chiami casa per un aiuto con le spese`, `Dall'altra parte, un sospiro lungo e poi un bonifico breve, accompagnato da un messaggio: «Il prossimo inverno, maglione». La promessa la fai. Mantenerla, si vedrà.`, { umore: -2, energia: 3 }]
      ] },
    { id: 'nodo', atto: 1, da: 2, se: st => st.umore < 45, peso: 2, t: 'Il nodo',
      x: [`Da qualche giorno c'è un nodo allo stomaco che non se ne va: al mattino, in aula, perfino davanti alla pizza. Pensi agli esami di dicembre e il respiro si accorcia. In bacheca c'è il numero dello sportello di ascolto per gli studenti.`,
        `Ti svegli alle cinque con il cuore che corre, senza un motivo preciso. Succede da una settimana. Gli esami sono vicini e la testa li ingrandisce ogni notte un po' di più. Sul sito dell'università c'è una pagina: «Servizio di ascolto psicologico, gratuito».`],
      s: [
        [`Prendi appuntamento allo sportello`, `Una stanza piccola, due sedie, una psicologa che ascolta senza fretta. Non ci sono soluzioni magiche, ma impari a respirare in quattro tempi e a dividere la montagna in sassi. Il nodo, piano piano, si allenta.`, { umore: 14, energia: 2, studio: -1 }],
        [`Ne parli con {amica}, davanti a un tè`, `Ti ascolta, poi confessa che anche lei ha lo stesso nodo, da ottobre. Detto ad alta voce, e in due, fa meno paura. Fate un patto: una passeggiata al giorno, insieme, qualunque cosa succeda.`, { umore: 10, energia: 2, aiuto: 1 }],
        [`Stringi i denti: passerà dopo gli esami`, `Passi le serate a studiare con il nodo che ti fa compagnia e la moka sempre sul fuoco. Il programma avanza, il sonno no. Forse passerà dopo gli esami. Forse.`, { studio: 6, umore: -6, energia: -4, caffe: 1 }]
      ] },
    { id: 'neve', atto: 1, da: 2, raro: true, t: 'Nevica',
      x: [`Ti svegli in un silenzio strano. Fuori, sui tetti, sulle biciclette e sui portici, c'è mezzo palmo di neve: in questa pianura non succede quasi mai, e mai a novembre. In chat qualcuno ha già scritto «battaglia di palle di neve nel cortile centrale, ore 10».`,
        `Nevica a novembre, cosa che in pianura, dicono i vecchi del bar, non succedeva dal secolo scorso. La città è bianca e muta, le biciclette sono gobbe di neve, e l'università manda una mail: «Le lezioni si svolgeranno regolarmente». Nessuno ci crede.`],
      s: [
        [`Battaglia nel cortile, guanti di lana e niente lezione`, `Duecento studenti di Medicina che si tirano palle di neve sotto le statue di gente illustre. Ti colpiscono in pieno da almeno quattro direzioni. Rientri con le mani viola e il cuore leggero.`, { umore: 16, energia: -5, studio: -3 }],
        [`Una foto dalla finestra, e poi a lezione`, `In aula siete in sei. Il professore si toglie la sciarpa e dice: «Allora facciamola come piace a me». Fa la lezione migliore del semestre, solo per voi sei.`, { studio: 8, umore: 5 }],
        [`Una passeggiata sul fiume mentre nevica ancora`, `Il ponte coperto imbiancato, il fiume grigio, i passi che non fanno rumore. Non incontri quasi nessuno. È una di quelle mattine che non si raccontano: si ricordano.`, { umore: 10, energia: 3 }]
      ] },
    { id: 'bassotto', atto: 1, raro: true, t: 'Un uditore inatteso',
      x: [`A metà della lezione di Biologia la porta dell'aula si apre piano ed entra un cane: un bassotto, serissimo, che percorre il corridoio centrale fino alla cattedra. Il professore si interrompe. Duecento persone trattengono il fiato. Il bassotto si siede e ti guarda.`,
        `Lezione di Biologia, ore 11. Dalla porta socchiusa entra un bassotto con un fazzoletto rosso al collo, attraversa l'aula con passo da ispettore e si ferma proprio sotto il tuo banco. Il professore, al microfono: «Ah. Vedo che ci conosciamo».`],
      s: [
        [`Scendi a prenderlo e lo riporti in portineria`, `Il bassotto si chiama Mitocondrio, c'è scritto sulla medaglietta, ed è del professore, che l'aveva lasciato in ufficio. Ti ringrazia davanti a tutti. All'esame, quando entri, sorride subito: «Mitocondrio la saluta».`, { umore: 8, ripasso: 1 }],
        [`Gli lanci un biscotto, e l'aula esplode a ridere`, `Il bassotto prende il biscotto al volo, l'aula applaude, il professore alza le mani e concede cinque minuti di pausa. È l'unica lezione di cui tutti, a giugno, ricorderanno ancora la data.`, { umore: 10, studio: -1 }],
        [`Approfitti della confusione per finire di copiare la slide`, `Mentre tutti guardano il cane, tu guardi la lavagna e copi lo schema che stavi perdendo. Il bassotto, uscendo, ti lancia un'occhiata di disapprovazione.`, { studio: 5 }]
      ] },

    /* ----- imprevisti del secondo semestre (molti arrivano solo se nel primo e' successo qualcosa) ----- */
    { id: 'fiorisce', atto: 2, se: st => !!st.flag.pianta, peso: 3, t: '{pianta} fiorisce',
      x: [`Una mattina, sul davanzale, c'è un bocciolo. Poi un altro. {pianta}, che a novembre sembrava spacciata, ha deciso di vivere, e di farlo vistosamente: fiori bianchi, profumo di primavera e un'aria vagamente offesa per tutti i martedì dimenticati.`,
        `{pianta} ha messo tre foglie nuove, verdissime, e in cima un bocciolo che si apre un po' ogni giorno, come un'Istologia che finalmente va a fuoco. La signora del piano di sotto, passando, chiede che concime usi. Nessuno: solo costanza.`],
      s: [
        [`Mandi una foto a casa`, `La risposta arriva in nove secondi: «Visto? Te l'avevamo detto». Poi un vocale di due minuti con le istruzioni per il rinvaso. Lo ascolti tutto, con un sorriso che non riesci a togliere.`, { umore: 9, flag: 'fiorita' }],
        [`La porti in aula studio come portafortuna`, `Il vaso finisce al centro del tavolo, fra gli atlanti. Nel giro di una settimana {pianta} ha più amici di te, e qualcuno giura che chi le passa accanto prima di un'interrogazione prende almeno ventisei.`, { umore: 7, studio: 2, flag: 'fiorita' }],
        [`Rinvaso, concime e un tutore per il fusto`, `Un sabato mattina con la terra sotto le unghie e il manuale di botanica di un amico di Biologia. Non è Anatomia, ma è stranamente rilassante: per un'ora le cose crescono senza che tu debba ricordarne il nome.`, { umore: 6, energia: 3, studio: -2, flag: 'fiorita' }]
      ] },
    { id: 'ambulanza', atto: 2, se: st => !!st.flag.soccorso, peso: 3, t: 'Primo turno',
      x: [`Sabato notte, primo turno vero in ambulanza. Alle 23:40 la radio gracchia: una signora caduta in casa, codice giallo. In ambulanza nessuno parla, e tu ripassi mentalmente tutto quello che hai imparato il martedì. Le mani, almeno quelle, sono ferme.`,
        `Il cercapersone suona alle 2:10 di una domenica. Un ragazzo caduto in bici sotto i portici, cosciente, molto spaventato. Sali in ambulanza con la divisa arancione ancora rigida di novità. La sirena, da dentro, si sente meno di quanto pensassi.`],
      s: [
        [`Fai quello che hai imparato, una cosa alla volta`, `Collare, barella, parole calme. Per tutto il tragitto ti stringe la mano, e al pronto soccorso ti chiede come ti chiami, «così lo racconto a casa». Rientri alle quattro, con il cuore che non ne vuole sapere di rallentare.`, { umore: 10, energia: -10, studio: 3, flag: 'soccorso2' }],
        [`Ti occupi dei documenti e della borsa, e osservi`, `Stavolta osservi: come si parla a chi ha paura, come si solleva senza far male, come si scherza in ambulanza per tenere su il morale. Impari più in una notte che in un mese di lezioni.`, { studio: 5, umore: 6, energia: -8, flag: 'soccorso2' }],
        [`Turno troppo lungo: chiedi di fermarti a mezzanotte`, `Il capoequipaggio annuisce: «La prima volta si fa così, a piccole dosi». Rientri a mezzanotte e mezza, con la divisa ancora addosso e la voglia di tornarci.`, { energia: -3, umore: 4 }]
      ] },
    { id: 'concerto', atto: 2, da: 1, se: st => !!st.flag.band, peso: 3, t: 'Sul palco',
      x: [`{band} ha una data vera: festa di primavera della facoltà, palco in cortile, impianto a noleggio. Si suona alle 22, dopo il dj e prima della lotteria. Durante le prove scopri di avere un assolo di otto battute.`,
        `Il locale sotto i portici ha chiamato: venerdì sera il palco è vostro, «se ve la sentite». Ve la sentite. Alle prove il chitarrista annuncia che nel terzo pezzo c'è un assolo nuovo, e che è tuo.`],
      s: [
        [`Suoni l'assolo, e lo allunghi`, `Otto battute diventano sedici, il cortile applaude, qualcuno filma. Il giorno dopo il video gira in tutte le chat del corso, e in biblioteca ti indicano. Per una settimana vivi di quella gloria.`, { umore: 16, energia: -8, studio: -3, flag: 'band2' }],
        [`Lo suoni come alle prove, preciso`, `Nessuna sbavatura, applausi calorosi, e il chitarrista che ti guarda come per dire «noi due ci capiamo». Dopo il concerto, panino in piedi e chiacchiere fino all'una.`, { umore: 11, energia: -5, flag: 'band2' }],
        [`Lasci l'assolo al chitarrista e suoni il minimo`, `Ti godi il palco dal fondo, dove nessuno guarda e tutto si sente benissimo. Il chitarrista, ovviamente, prende l'assolo e lo allunga di dieci minuti.`, { umore: 6, energia: -3 }]
      ] },
    { id: 'regata', atto: 2, da: 1, se: st => !!st.flag.remo, peso: 3, t: 'La regata',
      x: [`È il giorno della regata sul fiume: le barche dei collegi e delle squadre universitarie, la gente sui ponti, un commentatore con il megafono. L'allenatore ti ha messo in barca: quarto posto da prua, a poche settimane dagli esami.`,
        `Sul fiume, sotto il ponte coperto, si prepara la regata dell'anno. Bandiere, striscioni, un'ambulanza di servizio e mezza città sugli argini. L'allenatore legge la formazione dell'otto: il tuo nome è il quinto.`],
      s: [
        [`Remi come se ne andasse della media`, `Partenza disastrosa, rimonta furiosa, l'ultimo tratto con il cuore in gola e le braccia che non sono più tue. Arrivate secondi per un metro. Dal ponte la gente urla il nome della barca, e anche un po' il tuo.`, { umore: 14, energia: -10, flag: 'regata' }],
        [`Remi con la testa, senza strafare`, `Ritmo regolare, respiro regolare, nessun eroismo. Arrivate quarti, ma insieme, e la sera mangiate in dodici a una tavola per otto. Il giorno dopo, in biblioteca, la schiena ringrazia.`, { umore: 9, energia: -4, flag: 'regata' }],
        [`Chiedi di restare in panchina: ci sono gli esami`, `L'allenatore annuisce senza commentare. La regata la guardi dal ponte, con l'atlante sotto il braccio: la barca arriva terza, e urli come se ci fossi anche tu.`, { studio: 5, umore: 3 }]
      ] },
    { id: 'ponte', atto: 2, da: 1, se: st => !!(st.flag.banco || st.flag.promessa), peso: 3, t: 'Il ponte coperto',
      x: [st => st.flag.promessa ? `Gli esami di giugno sono ancora lontani, ma la persona del terzo banco non ha dimenticato la promessa. Oggi ti aspetta all'uscita con due gelati: «Lo so che avevi detto dopo gli esami. Considera questo un anticipo».` : `Da quella sera sul fiume, con la persona del terzo banco vi vedete spesso: un caffè, un ripasso, una passeggiata. Stasera propone di attraversare il ponte coperto al tramonto, «solo per vedere i colori».`,
        st => st.flag.promessa ? `Sul banco trovi un post-it giallo: «La promessa vale ancora? Stasera, ponte coperto, ore 20. Porto io le ciliegie». La calligrafia è quella del terzo banco.` : `«Domani c'è un tramonto da manuale», ti scrive la persona del terzo banco, con una foto delle previsioni. «Ponte coperto, alle otto?». Sul tuo programma c'è il plesso brachiale, capitolo intero.`],
      s: [
        [`Ci vai, e il ripasso aspetta`, `Il fiume diventa arancione, poi viola. Parlate di tutto tranne che di esami, e a metà ponte ti accorgi di non pensare al plesso brachiale da un'ora intera. Dicono che sia un buon segno.`, { umore: 15, energia: -3, studio: -3, flag: 'cuore' }],
        [`Proponi di ripassare insieme, poi il ponte`, `Un'ora di anatomia a due voci, con le mani che ogni tanto si sfiorano sopra l'atlante. Poi il ponte, il tramonto, i gelati. Il plesso brachiale non l'hai mai saputo così bene.`, { umore: 11, studio: 4, energia: -3, flag: 'cuore' }],
        [`Rimandi: adesso c'è spazio solo per i libri`, `Un sorriso un po' deluso, un «capisco». Torni a studiare, ma la pagina, stasera, è più bianca del solito.`, { studio: 5, umore: -5 }]
      ] },
    { id: 'sedia', atto: 2, peso: 1.5, t: 'La sedia vuota',
      x: [`{amico}, che a ottobre sedeva sempre accanto a te, non si vede da due settimane. Poi arriva un messaggio: «Ho deciso di lasciare. Non era la mia strada». Nient'altro. In aula, accanto a te, c'è una sedia vuota che nessuno occupa.`,
        `Il posto di {amico}, in seconda fila, è vuoto da un pezzo. Lo incontri per caso in stazione con una valigia: «Torno a casa. Mi iscrivo a Ingegneria, l'ho sempre voluta fare». Ti abbraccia come si abbraccia qualcuno che si lascia in un posto che si è amato.`],
      s: [
        [`Lo chiami e vi vedete per una birra`, `Parla per due ore: del semestre filtro, di quanto si sentiva fuori posto, dei progetti per l'anno prossimo. Non sembra triste: sembra sollevato. Vi promettete di restare amici, e stavolta ci credi.`, { umore: 6, energia: -3, aiuto: 1 }],
        [`Gli scrivi un messaggio lungo, sincero`, `Risponde la sera, con un vocale: ti ringrazia, dice che hai scritto la cosa giusta. La sedia accanto a te resta vuota, ma pesa un po' meno.`, { umore: 3 }],
        [`Ti chiedi, per un attimo, se sia la tua strada`, `Una sera intera a pensarci, guardando il soffitto. Poi la mattina dopo, davanti a un vetrino o a un atlante, ti accorgi che sì, questa è la tua strada. Ma chiederselo, una volta, fa bene.`, { umore: -4, studio: 4 }]
      ] },
    { id: 'elezioni', atto: 2, peso: 1.5, t: 'Elezioni studentesche',
      x: [`Si vota per i rappresentanti degli studenti in consiglio di corso. La lista ha un buco: manca qualcuno del primo anno. {amica} ti guarda con un'insistenza che non lascia molti dubbi.`,
        `In bacheca compaiono i manifesti delle elezioni studentesche: facce sorridenti, slogan sul diritto allo studio, promesse di microonde in mensa. Una delle liste cerca ancora un nome del primo anno, e qualcuno, in chat, ha già fatto il tuo.`],
      s: [
        [`Ti candidi`, `Una settimana di volantini, giri nelle aule e promesse ragionevoli: più posti in aula studio, appelli distribuiti meglio, un microonde in mensa. Lo spoglio dura fino a sera: centoquarantadue voti. Al consiglio di corso, da oggi, c'è una sedia con il tuo nome.`, { umore: 10, energia: -8, studio: -3, flag: 'rappresentante' }],
        [`Aiuti la campagna di {amica}`, `Disegni i volantini, li appendi alle sei del mattino, convinci mezzo corso a votare. {amica} passa con un plebiscito e ti nomina, ufficiosamente, capo della comunicazione.`, { umore: 8, energia: -4, aiuto: 1 }],
        [`Voti, ma senza impegnarti`, `Metti la croce, firmi il registro, torni a studiare. La democrazia, oggi, ti ha chiesto cinque minuti, e glieli hai dati volentieri.`, { studio: 3, umore: 1 }]
      ] },
    { id: 'corsia', atto: 2, peso: 1.5, t: 'Un giorno in corsia',
      x: [`Per il corso di introduzione alla professione ti tocca una mattina di osservazione in reparto: Medicina interna, terzo piano. Camice nuovo, cartellino con il nome scritto a penna, e un'infermiera che ti affida a un medico con le occhiaie.`,
        `Sette e mezza, ospedale, terzo piano. Il camice ti sta largo sulle spalle e il cartellino si gira sempre dalla parte sbagliata. Oggi si osserva e basta, ti hanno detto. Il medico di turno, appena ti vede, ti allunga un fonendoscopio: «Intanto tieni questo».`],
      s: [
        [`Segui il giro visite e ascolti tutto`, `Venticinque letti, venticinque storie. Il medico parla con ogni paziente come se fosse l'unico. A mezzogiorno le gambe fanno male, e hai una certezza nuova: è questo che vuoi fare.`, { umore: 11, studio: 3, energia: -5 }],
        [`Ti siedi accanto a un paziente che non riceve visite`, `Il signor Bruno ha ottantasei anni, una bronchite e una memoria prodigiosa per il calcio degli anni Sessanta. Gli tieni compagnia un'ora. Quando te ne vai, ti stringe la mano: «Torna, eh». Glielo prometti.`, { umore: 9, aiuto: 1 }],
        [`Ti metti in un angolo per non disturbare`, `Osservi tutto da una certa distanza: il ritmo, i rumori, i carrelli. Non disturbi nessuno, e nessuno ti nota. A casa, però, ti accorgi di aver visto più cose di quanto pensassi.`, { studio: 4, umore: 2 }]
      ] },
    { id: 'museo', atto: 2, t: 'Il museo',
      x: [`C'è un museo, nell'università, che quasi nessuno visita: microscopi d'ottone, cere anatomiche, un cervello in un barattolo con un'etichetta scritta a mano. Oggi l'ingresso è gratis per gli studenti, e la guida è un professore in pensione con la passione per gli aneddoti.`,
        `Dietro una porta che hai sempre creduto uno sgabuzzino c'è il museo di storia della medicina: vetrine polverose, strumenti che sembrano di tortura, ritratti di professori con le basette. Il custode ti fa entrare con l'aria di chi accoglie un raro visitatore.`],
      s: [
        [`Fai tutto il giro con la guida`, `Due ore di storie: il professore che scoprì una reazione nera per caso, la cattedra contesa da due rivali, la cera di un cuore caduta di mano a uno studente nel 1880. Dopo, il manuale di Istologia sembra un romanzo di famiglia.`, { studio: 5, umore: 8, energia: -3 }],
        [`Ti perdi tra le vetrine, senza guida`, `Un microscopio di duecento anni, un atlante con le tavole colorate a mano, una lettera ingiallita che chiede un aumento di stipendio. Esci con la sensazione di far parte di una storia molto più lunga di te.`, { umore: 7, studio: 2 }],
        [`Ci torni dopo gli esami`, `Il museo è lì da centocinquant'anni: aspetterà ancora un po'. Tu torni ai vetrini veri, quelli dell'esame.`, { studio: 4 }]
      ] },
    { id: 'laboratorio', atto: 2, raro: true, se: st => st.studio >= 45, t: 'Il quarto piano',
      x: [`Una professoressa di Fisiologia, alla fine della lezione, lascia cadere una frase: nel suo laboratorio, al quarto piano, cercano qualcuno del primo anno con voglia di imparare, due pomeriggi a settimana. «Si lavano provette, si impara tutto». Nessuno alza la mano.`,
        `Sulla porta del laboratorio di Biochimica, al quarto piano, c'è un foglio: «Cerchiamo una matricola curiosa. Orari flessibili, caffè gratis, gloria nessuna». Sotto, un indirizzo email. Il foglio è lì da una settimana e nessuno ha staccato un tagliando.`],
      s: [
        [`Ti fai avanti: tu e nessun altro`, `Il quarto piano odora di alcol e di caffè. Lavi provette, prepari soluzioni, guardi una dottoranda fare un western blot con la concentrazione di un artificiere. Il terzo giovedì ti affidano la prima pipetta tutta tua.`, { studio: 6, umore: 8, energia: -8, caffe: 1, flag: 'ricerca' }],
        [`Ci vai a parlare dopo, con calma`, `Ti raccontano di cosa si occupano: cellule, segnali, mesi di esperimenti per un grafico. Ti lasciano un indirizzo: «Quando hai finito gli esami, scrivici». Lo salvi fra i preferiti.`, { studio: 3, umore: 5 }],
        [`Per quest'anno, gli esami bastano e avanzano`, `Ha ragione la parte di te che conta le ore. Un'altra parte, però, ogni tanto guarda verso il quarto piano.`, { studio: 4 }]
      ] }
  ];

  /* ---------- le scene che arrivano da sole, quando una misura tocca il fondo (o i caffe' sono troppi) ---------- */
  const FORZATE = {
    notte: { mese: '', t: 'Tre e quaranta',
      x: [`Le tre e quaranta. Il soffitto ormai lo conosci a memoria: quella crepa sembra il nervo sciatico. Il cuore va veloce, i pensieri di più. I caffè di questi giorni, a quanto pare, hanno presentato il conto tutti insieme.`,
        `Sono le tre e quaranta e il soffitto non ha più segreti. Il cuore batte come dopo una corsa, i pensieri corrono ancora di più. Tutti i caffè di questi giorni, a quanto pare, si sono dati appuntamento stanotte.`],
      s: [
        [`Tanto vale: ti alzi e studi`, `Due ore di studio lucidissimo, poi alle sei il crollo. La giornata dopo è un lungo corridoio in salita, e la sera non ricordi una parola.`, { studio: 5, energia: -16 }],
        [`Telefono lontano, luce spenta, respiri lenti`, `Conti i respiri, uno alla volta. Non è immediato, ma verso le cinque il sonno arriva. Da domani, decidi, l'ultimo caffè entro le tre del pomeriggio.`, { energia: -6, umore: 2 }],
        [`Scorri il telefono finché non fa giorno`, `Video di gatti, ricette, un tutorial sui nodi. Alle sei e mezza hai imparato molto, niente di utile, e hai gli occhi che bruciano.`, { energia: -14, umore: -5 }]
      ] },
    crollo: { mese: '', t: 'Il conto',
      x: [`Succede in aula, a metà mattina: la lavagna si sdoppia, le orecchie fischiano, e ti ritrovi su una sedia in corridoio con qualcuno che ti porge acqua e zucchero. Il medico è chiaro: una settimana di riposo vero, senza libri.`,
        `Succede in fila alla mensa: il vassoio diventa pesantissimo, le voci si allontanano, e un attimo dopo c'è una sedia sotto di te, un bicchiere d'acqua e zucchero in mano e qualcuno che chiede come ti chiami. Il medico non ha dubbi: una settimana di riposo vero, senza libri.`],
      s: [
        [`Una settimana a letto`, `Il primo giorno dormi quattordici ore. Al settimo ti senti di nuovo una persona. Il messaggio è arrivato: senza benzina non si va da nessuna parte. La prossima volta non ci sarà una settimana che basti.`, { studio: -12, umore: -6 }, { metti: { energia: 40 } }]
      ] },
    valigia: { mese: '', t: 'La valigia sul letto',
      x: `È sera, e la valigia è aperta sul letto. Non ricordi di aver deciso di tirarla fuori. Da settimane ti alzi senza voglia, studi senza capire perché, e l'idea di un altro giorno così ti toglie il respiro. Forse è solo stanchezza. Forse no.`,
      s: [
        [`Chiami qualcuno e dici come stai davvero`, `Parlate fino all'una. Non risolve tutto, ma la valigia torna sotto il letto. Domani c'è lo sportello d'ascolto dell'università: prendi appuntamento, e già questo cambia l'aria.`, { energia: 5 }, { metti: { umore: 32 } }],
        [`Chiudi la valigia e prendi il primo treno`, '', {}, { fine: 'mollo' }]
      ] }
  };

  /* ---------- i bilanci del primo anno: a luglio del primo anno, al posto del finale di una volta, uno di questi ventuno racconta
     com'e' andato l'anno (i primi dicono degli esami e della media, gli altri arrivano da strade particolari). Poi si va avanti. ---------- */
  const TAPPE = {
    caffe: { t: 'Sangue e caffeina', x: `Hai chiuso l'anno. Come, lo sa soltanto il barista, che ormai ti prepara il solito appena metti piede dentro. Le mani tremano un po' e non dormi otto ore di fila da marzo. Per il secondo anno, un proposito solo: scoprire com'è il mondo, dopo le quattro del pomeriggio, senza caffeina.` },
    tutor: { t: 'Dall\'altra parte della cattedra', x: `A luglio ti arriva una mail dalla segreteria didattica: cercano tutor per le matricole dell'anno prossimo, e qualcuno ha fatto il tuo nome. Più di qualcuno, a quanto pare. Hai passato l'anno a spiegare cose agli altri, e spiegandole le hai imparate meglio di tutti. A ottobre, in aula, starai dalla parte della lavagna.` },
    lode: { t: 'Libretto da incorniciare', x: `Cinque esami, una media che non osi dire ad alta voce, e la faccia di chi ha anche dormito. Non è stata fortuna: hai studiato quando c'era da studiare e chiuso i libri quando c'era da vivere. A casa stampano il libretto e lo attaccano al frigorifero. Tu fai finta che ti dia fastidio.` },
    macchina: { t: 'La macchina da esami', x: `Il libretto è perfetto. Tu un po' meno: hai ancora addosso le occhiaie di novembre e non ricordi l'ultima volta che hai riso davvero. Gli esami si possono ridare; un anno di vita, no. Ne mancano cinque, e a questo ritmo non ci si arriva: il secondo, promettilo, lo fai con il freno a mano un po' tirato.` },
    equilibrio: { t: 'In equilibrio', x: `Tutti gli esami dati, una media di cui andare a testa alta, e in più: amici, sonno, qualche tramonto sul fiume. Non hai il libretto più brillante del corso e non ti importa. Hai trovato il passo giusto, quello che si tiene per sei anni. È la cosa più difficile da imparare, e non la chiedono a nessun esame.` },
    fiatone: { t: 'Al traguardo con il fiatone', x: `Ce l'hai fatta: tutti gli esami, voti dignitosi. Ma arrivi a luglio in riserva, con la sensazione di aver corso un anno intero in salita. Il traguardo conta; conta anche come ci si arriva. Quest'estate niente libri: sdraio, acqua, sonno. A settembre se ne riparla.` },
    diciotto: { t: 'Diciotto e via', x: `Hai accettato tutto quello che passava, e ha funzionato: cinque esami su cinque. La media non farà girare la testa a nessuno, ma il primo anno è alle spalle e nessuno potrà dire che non l'hai superato. Per alzare i voti c'è tempo. Per oggi: sei dentro, è estate, e tanto basta.` },
    settembre: { t: 'Settembre è il nuovo luglio', x: `L'anno finisce, ma non del tutto: ti resta qualcosa da dare. Mentre gli altri partono, tu prenoti un posto in aula studio per agosto. Non è una tragedia, succede a mezza facoltà. Il segreto è non farlo diventare un'abitudine: a settembre si chiude il conto, e si riparte in pari.` },
    anima: { t: 'L\'anima della festa', x: `Il libretto ha qualche buco, ma chiedi in giro: ti conoscono tutti. Hai organizzato feste, consolato matricole, tenuto insieme un gruppo quando stava per sfasciarsi. Sono cose che non fanno media, e che un giorno, in corsia, conteranno più di quanto pensi. Gli esami, però, vanno dati: a settembre, meno brindisi e più atlante.` },
    perfetto: { t: 'Trenta su tutta la linea', x: `Cinque esami, cinque trenta. In segreteria, quando registrano l'ultimo, l'impiegata alza gli occhi dallo schermo e ti guarda come si guarda una cometa. Non è solo talento: è un anno di sere giuste, di domande sapute e di errori corretti in tempo. Goditela, e poi dimenticala: il secondo anno non sa chi sei, ed è giusto così.` },
    rimonta: { t: 'La rimonta', x: `A dicembre il libretto sembrava un colabrodo e a Natale qualcuno ti guardava con compassione. Poi gennaio, i libri riaperti, la testa bassa. Adesso, a luglio, ci sono tutti e cinque, con una media che a dicembre non avresti osato sognare. Le rimonte non si improvvisano: si costruiscono un giorno alla volta, ed è la cosa che ricorderai di più di quest'anno.` },
    pendolare: { t: 'Quattrocento ore di regionale', x: `Hai fatto il conto: circa quattrocento ore di treno, quest'anno. Ci hai ripassato cinque esami, hai imparato a dormire in piedi e conosci per nome capotreni, pendolari e mezzo terzo vagone. Il regionale delle 6:42 non è mai stato puntuale; tu sì. A settembre si riparte dallo stesso binario, con un anno in più in tasca e una sciarpa fatta a mano.` },
    pianta: { t: 'Pollice verde', x: `Cinque esami superati e una pianta viva: a settembre nessuno avrebbe scommesso su nessuna delle due cose. {pianta} ha superato l'inverno, la nebbia e i martedì dimenticati, e adesso occupa mezzo davanzale. Hai imparato che le cose crescono se le guardi ogni giorno, anche solo un po'. Vale per le piante, e vale per l'Anatomia.` },
    gatto: { t: 'Il gatto ti ha scelto', x: `Ipotalamo dorme sui tuoi appunti di Anatomia da metà inverno, e a luglio non accenna a spostarsi. Gli esami sono tutti dati, il libretto è in ordine e la casa ha un nuovo inquilino che non paga l'affitto ma regola i ritmi di tutti. Hai capito una cosa che nessun libro spiega: a fine giornata, qualcuno che ti aspetta cambia tutto.` },
    cuore: { t: 'Il terzo banco', x: `Gli esami sono finiti, tutti e cinque. La sera dell'ultimo, sul ponte coperto, la persona del terzo banco ti aspetta con due biglietti del treno per il mare. A settembre, in aula, il terzo banco sarà vuoto: vi siederete insieme, in seconda fila. Il primo anno ti ha dato un libretto, un metodo e, a quanto pare, anche questo.` },
    band: { t: 'La band della facoltà', x: `{band} chiude l'anno con un concerto vero, in un locale vero, davanti a centocinquanta persone che conoscono i testi. Tutti gli esami sono dati, anche se qualche voto ha il ritmo un po' sincopato. Hai scoperto che la musica e la medicina si somigliano: si studiano per anni e si suonano insieme. Il secondo anno avrà una colonna sonora.` },
    ricerca: { t: 'Il camice al quarto piano', x: `A luglio, al quarto piano, c'è un camice con il tuo nome scritto a pennarello sul taschino. Ti hanno chiesto di restare anche d'estate, «se ti va». Ti va. Hai un libretto da far invidia e un quaderno di laboratorio pieno di prove fallite, che lì è normale. Forse un giorno scoprirai qualcosa. Intanto hai scoperto dove ti piace stare.` },
    rappresentante: { t: 'Rappresentante degli studenti', x: `Primo anno chiuso, esami dati, e un posto in consiglio di corso conquistato a colpi di volantini. Hai ottenuto il microonde in mensa e un appello in più a settembre, e hai imparato che le riunioni durano sempre il doppio del previsto. Le matricole dell'anno prossimo non lo sapranno, ma un pezzo del loro primo anno l'hai sistemato tu.` },
    regata: { t: 'Controcorrente', x: `Mani piene di calli, spalle nuove e cinque esami sul libretto: quest'anno hai imparato a remare nella stessa direzione degli altri, in barca e in aula. La foto della regata è appesa sopra la scrivania, accanto all'orario delle lezioni. A settembre l'allenatore ti vuole in barca per tutta la stagione, e hai già detto di sì.` },
    virale: { t: 'Appunti virali', x: `Il profilo dei tuoi schemi ha più follower di molti professori, e a luglio ti scrivono da tre università per chiedere un ciclo dell'urea disegnato come un fumetto. Gli esami li hai dati tutti: spiegare agli altri, si sa, è il modo migliore per imparare. L'anno prossimo, promettilo, si pubblica anche Fisiologia.` },
    soccorso: { t: 'Divisa arancione', x: `Tutti gli esami dati e un tesserino da soccorritore nel portafoglio. Il sabato notte in ambulanza ti ha insegnato quello che in aula non si vede: le scale strette, le mani che tremano, la gente che aspetta. Il primo anno di Medicina è fatto di libri; il tuo, anche di sirene. Quest'estate fai i turni del mattino, e ti sembra un regalo.` }
  };
  const GRADUATORIA = { t: 'La graduatoria',
    x: [st => `Esce un giovedì alle 15:00, e alle 14:58 il sito è già bloccato. Ricarichi la pagina undici volte. Poi compare l'elenco, e scorri fino a trovare il tuo numero. ${mediaDi(st, FILTRO) >= 27 ? 'Sei molto in alto, più in alto di quanto osassi sperare. Resti a fissare lo schermo finché non si spegne.' : mediaDi(st, FILTRO) >= 23 ? 'Ci sei, con un buon margine. Mandi la schermata a casa: la risposta è una fila di punti esclamativi.' : 'Ci sei: non di molto, ma ci sei. Dentro è dentro, e a nessuno verrà mai in mente di chiederti di quanto.'}`,
      st => `Il giorno della graduatoria mezza facoltà è in aula studio a fingere di studiare, con il telefono in mano. Alle 15:03 qualcuno grida «è uscita!». Scorri l'elenco con le dita che tremano. ${mediaDi(st, FILTRO) >= 27 ? 'Il tuo numero è lassù, fra i primi. Lo rileggi tre volte, per sicurezza, e poi ancora una.' : mediaDi(st, FILTRO) >= 23 ? 'Eccolo, con un margine tranquillo. Il respiro torna normale dopo due minuti buoni.' : 'Eccolo, negli ultimi posti utili. Ma c\'è, e da oggi nessuno potrà toglierlo.'}`],
    solo: ['Comincia il secondo semestre', { umore: 5 }],
    nota: st => `Comincia un semestre nuovo, con ${elenco(st, ['istologia', 'anatomia'])}: ti resta la metà della preparazione di dicembre.` };
  // le spiegazioni che compaiono sotto gli effetti di una scelta quando entra in gioco una regola dell'equilibrio (vedi EQUILIBRIO)
  // (assuefatto: l'umore sale comunque un poco; lassu: era cosi' in alto che scende lo stesso, anche con una scelta che fa bene)
  const SPIEGA = { stanco: 'Con così poca energia, lo studio rende la metà.', assuefatto: 'L\'umore era già alle stelle: da lì sale a fatica.', lassu: 'L\'umore era alle stelle: neanche questo basta a tenerlo lassù.' };

  /* ============================== I TESTI DELLA STORIA: DAL SECONDO ANNO ALLA LAUREA ==============================
     Dopo il primo anno: due esami l'anno (uno a gennaio, con il secondo appello a febbraio; uno a giugno, con il secondo appello
     a luglio). Un esame che resta da dare dopo il secondo appello diventa arretrato e si recupera all'appello di settembre (al sesto
     anno anche alla sessione straordinaria di aprile). In ogni anno: la scena d'inizio, una scena d'autunno e una di primavera,
     sei imprevisti (tre per semestre), il secondo semestre a febbraio e, ad agosto, l'estate. Al quinto anno si sceglie la tesi,
     al sesto la si discute: tre domande, i punti della tesi, il voto di laurea. Con gli arretrati non ci si laurea in tempo. */
  // le materie fra cui ogni partita sceglie i due esami di ogni anno (inv: primo semestre, esame a gennaio; est: secondo, a giugno)
  const ANNI = {
    2: { inv: ['genetica'], est: ['immunologia'] },
    3: { inv: ['patologia-generale', 'farmacologia', 'ematologia'], est: ['microbiologia', 'endocrinologia'] },
    4: { inv: ['cardiologia', 'pneumologia', 'nefrologia', 'ortopedia'], est: ['gastroenterologia', 'dermatologia', 'reumatologia'] },
    5: { inv: ['neurologia-e-neurochirurgia', 'psichiatria', 'malattie-infettive', 'organi-di-senso'], est: ['pediatria', 'anatomia-patologica'] },
    6: { inv: ['ginecologia-e-ostetricia'], est: ['medicina-pubblica'] }
  };
  const NOMI_CORSI = { genetica: 'Genetica', immunologia: 'Immunologia', 'patologia-generale': 'Patologia generale', farmacologia: 'Farmacologia', ematologia: 'Malattie del sangue',
    microbiologia: 'Microbiologia', endocrinologia: 'Endocrinologia', cardiologia: 'Cardiologia', pneumologia: 'Pneumologia', nefrologia: 'Nefrologia', ortopedia: 'Ortopedia',
    gastroenterologia: 'Gastroenterologia', dermatologia: 'Dermatologia', reumatologia: 'Reumatologia', 'neurologia-e-neurochirurgia': 'Neurologia', psichiatria: 'Psichiatria',
    'malattie-infettive': 'Malattie infettive', 'organi-di-senso': 'Organi di senso', pediatria: 'Pediatria', 'anatomia-patologica': 'Anatomia patologica',
    'ginecologia-e-ostetricia': 'Ginecologia', 'medicina-pubblica': 'Medicina pubblica' };
  const ORDINALE = ['', 'primo', 'secondo', 'terzo', 'quarto', 'quinto', 'sesto'], ANNO_ROMANO = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  // il corso di un posto degli anni dopo il primo: una delle materie del semestre, sempre la stessa per tutta la partita
  function corsoDi(st, k) {
    const m = /^a([1-6])([ie])$/.exec(k); if (!m) return null;
    if (m[1] === '1') return ESAMI[m[2] === 'i' ? 'chimica' : 'anatomia'];      // (solo per i testi provati fuori dal loro anno)
    const lista = ANNI[+m[1]][m[2] === 'i' ? 'inv' : 'est'], slug = lista[impronta(st && st.seme != null ? st.seme : 0, 'corso:' + k) % lista.length];
    return { n: NOMI_CORSI[slug], slug };
  }
  function nomeEsame(st, k) { return esameDi(st, k).n; }
  const elencoE = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0] || '');
  // com'e' andato un anno, in una riga (per le scene dell'estate)
  function riassuntoAnno(st, n) {
    const fatti = POSTI[n].filter(k => st.libretto[k]), mancano = POSTI[n].filter(k => !st.libretto[k]), nome = 'Il ' + ORDINALE[n] + ' anno';
    const arr = st.arretrati.length >= 2 ? ` Gli esami arretrati, in tutto, sono ${st.arretrati.length}: a settembre saranno lì ad aspettarti.` : st.arretrati.length === 1 && !mancano.length ? ` Resta un esame arretrato dagli anni prima: ${nomeEsame(st, st.arretrati[0])}.` : '';
    if (n === 1) return (mancano.length ? `${nome} è in archivio, con ${mancano.length === 1 ? 'un esame' : mancano.length + ' esami'} ancora da dare.` : `${nome} è in archivio, con tutti gli esami sul libretto.`) + arr;
    const voti = fatti.map(k => nomeEsame(st, k) + ' ' + st.libretto[k].v + (st.libretto[k].lode ? ' e lode' : ''));
    return `${nome} si chiude${voti.length ? ': ' + elencoE(voti) : ''}${mancano.length ? (voti.length ? '; ' : ' con ') + elencoE(mancano.map(k => nomeEsame(st, k))) + ' ancora da dare' : ''}.` + arr;
  }

  /* ---------- le scene degli anni dopo il primo ---------- */
  Object.assign(SCENE, {
    // il secondo semestre di ogni anno (febbraio): materie nuove, meta' della preparazione
    semestre: { t: 'Secondo semestre',
      x: [st => `Febbraio se ne va con la sua nebbia, e un lunedì mattina in aula ci sono un professore nuovo, un programma nuovo e un libro che pesa come un mattone: si passa a ${nomeEsame(st, 'a' + st.anno + 'e')}. La preparazione dell'inverno non sparisce, ma serviva per un'altra materia.`,
        st => `Le lezioni di ${nomeEsame(st, 'a' + st.anno + 'e')} cominciano in un'aula con i termosifoni rotti e un proiettore che ronza come un alveare. Si riparte quasi da capo, con un quaderno nuovo e la testa ancora piena di gennaio.`],
      solo: ['Comincia il secondo semestre', { umore: 3, energia: 6 }],
      nota: st => `Materia nuova, ${nomeEsame(st, 'a' + st.anno + 'e')}: della preparazione dell'inverno ti resta la metà. La settimana fra un semestre e l'altro, intanto, ti ha ridato un po' di fiato.` },

    /* ----- secondo anno ----- */
    anno2: { t: 'Non più matricola',
      x: [st => `Il primo giorno del secondo anno, davanti all'aula magna, c'è una folla di facce nuove con lo zaino troppo pieno e lo sguardo di chi ha appena passato il semestre filtro. Una ragazza ti chiede dov'è l'aula B, e tu lo sai senza pensarci. Fa uno strano effetto. Quest'anno ci sono Fisiologia, Biochimica, ${nomeEsame(st, 'a2i')} e ${nomeEsame(st, 'a2e')}: niente graduatoria, solo libri più spessi.`,
        st => `Settembre, secondo anno. ${st.casa === 'collegio' ? 'In collegio le matricole nuove si presentano a cena con i tuoi stessi occhi di un anno fa.' : st.casa === 'treno' ? 'Sul regionale delle 6:42 compaiono facce nuove, con il libro di Chimica sulle ginocchia.' : 'Nel palazzo di fronte si è trasferito un gruppo di matricole: si riconoscono dal libro di Chimica sotto il braccio.'} Tu, intanto, hai davanti Fisiologia, Biochimica, ${nomeEsame(st, 'a2i')} e ${nomeEsame(st, 'a2e')}. Il primo anno era una corsa a ostacoli; il secondo, dicono, è una maratona.`],
      s: [
        [`Ti offri come tutor per le matricole`, `Ogni martedì, un'ora con sei matricole che guardano la tavola periodica come un nemico personale. Spiegando, ti accorgi di quanto hai imparato in un anno.`, { aiuto: 1, umore: 6, energia: -3, studio: 2 }],
        [`Cominci subito: Fisiologia dal primo capitolo`, `Il primo capitolo parla di omeostasi: l'arte di restare in equilibrio mentre tutto intorno cambia. Lo prendi come un consiglio personale.`, { studio: 8, energia: -4, umore: -2 }],
        [`Ti godi l'ultima settimana di settembre`, `Gelato sul fiume, una mostra, una sera in pizzeria con chi è sopravvissuto al primo anno insieme a te. I libri possono aspettare sette giorni.`, { energia: 8, umore: 7, studio: -2 }]
      ] },
    guyton: { t: 'Milleduecento pagine',
      x: [`Il libro di Fisiologia arriva in libreria in due volumi, e insieme pesano quanto un gatto adulto. Il commesso li appoggia sul banco con rispetto: costano quanto un mese di spesa. Sullo scaffale dell'usato, lì accanto, c'è una copia di tre edizioni fa, sottolineata in quattro colori.`,
        `Il trattato di Fisiologia è un mattone in due tomi, con una copertina rossa che si vede dall'altra parte della libreria. Il prezzo fa venire le palpitazioni, che almeno sono in tema. Sullo scaffale dell'usato ce n'è una copia vecchia, piena di sottolineature colorate.`],
      s: [
        [`Li compri nuovi: è un investimento`, `Carta che profuma, figure nitide, nessuna sottolineatura altrui a distrarti. Il portafoglio piange, ma studiare su un libro tutto tuo ha un sapore diverso.`, { studio: 6, umore: 3, energia: -2 }],
        [`Prendi l'usato in quattro colori`, `Chi l'ha studiato prima di te sottolineava in verde le cose da sapere e in rosso quelle che «chiede sempre». Ha ragione quasi sempre. A margine, ogni tanto, c'è un disegnino: una piccola compagnia.`, { studio: 5, umore: 4 }],
        [`Ti affidi alle sbobine del gruppo`, `Le sbobine sono comode, leggere e piene di buchi. I buchi li noti soltanto quando ci cadi dentro, a gennaio.`, { studio: 2, energia: 4, umore: 2 }]
      ] },
    krebs: { t: 'Il ciclo di Krebs',
      x: `A Biochimica il professore proietta il ciclo di Krebs e dice, con una calma inquietante: «Questo, all'esame, va scritto a memoria. Tutto. Con gli enzimi». In aula cala un silenzio da sala settoria. {amica} ti passa un biglietto: «Canzoncina?».`,
      s: [
        [`Inventate una canzoncina sul ciclo`, `Sulla musica di una vecchia pubblicità, citrato e isocitrato diventano un ritornello che non ti esce più dalla testa. Neanche sotto la doccia. Neanche nei sogni.`, { studio: 6, umore: 6, energia: -2 }],
        [`Lo riscrivi cento volte, finché la mano va in automatico`, `Alla trentesima volta la mano va in automatico; alla centesima il ciclo ti sembra perfino bello. Hai un callo nuovo sul dito medio, e il ciclo di Krebs per sempre.`, { studio: 9, energia: -4, umore: -2 }],
        [`Speri che all'esame non lo chieda`, `La speranza: un sentimento nobile e una pessima strategia di studio. Per ora, però, la sera è libera.`, { energia: 5, umore: 3, studio: -2 }]
      ] },
    letti: { t: 'Tirocinio infermieristico',
      x: `Due settimane in reparto con gli infermieri, prima ancora di sapere che cosa sia una malattia. La caposala ti guarda da capo a piedi e ti mette in mano un lenzuolo: «Si comincia dai letti. Chi non sa rifare un letto non sa com'è passare una notte in ospedale».`,
      s: [
        [`Impari tutto: letti, parametri, il carrello dei farmaci`, `Alla fine della seconda settimana misuri una pressione meglio di parecchi del sesto anno, e la caposala ti saluta per nome. Detto da lei, vale una lode.`, { studio: 5, umore: 6, energia: -4, aiuto: 1 }],
        [`Fai il minimo e osservi da un angolo`, `Il minimo, in reparto, è comunque tantissimo. Torni a casa con i piedi in fiamme e qualche idea in più su come si lavora davvero.`, { studio: 2, energia: -2 }],
        [`Passi le pause a chiacchierare con i pazienti`, `Il signor Aldo, letto quattro, ti racconta di quando correva in bicicletta. La signora Pina ti detta una ricetta di famiglia. Non è sul programma, ma ti resta addosso più di tante lezioni.`, { umore: 9, energia: -1, studio: 1 }]
      ] },
    monitor: { t: 'Il tuo cuore sul monitor',
      x: `Esercitazione di Fisiologia: a turno ci si attaccano gli elettrodi e si guarda il proprio cuore su un monitor. Quando tocca a te, l'esercitatore chiede chi vuole fare anche la prova da sforzo sulla cyclette. Ventidue facce si girano a guardarti.`,
      s: [
        [`Sali sulla cyclette: per la scienza`, `Pedali mentre l'aula conta le onde del tuo tracciato. A centosessanta battiti al minuto smetti di sentirti un esperimento e cominci a sentirti un mito. La tachicardia sinusale, ormai, la conosci di persona.`, { studio: 6, energia: -4, umore: 5 }],
        [`Fai solo il tracciato a riposo e prendi appunti per tutti`, `Il tuo cuore, a riposo, è di una regolarità commovente. Gli appunti girano in chat entro sera, grafici compresi.`, { studio: 5, aiuto: 1 }],
        [`Lasci il posto a chi è curioso e guardi da dietro`, `Da dietro si vede bene lo stesso, e si chiacchiera meglio. Il tracciato di un compagno ha un'extrasistole: la cosa più emozionante del mese.`, { umore: 4, energia: 2, studio: 2 }]
      ] },

    /* ----- terzo anno ----- */
    anno3: { t: 'Il primo fonendoscopio',
      x: [st => `Terzo anno. Nella lista del materiale, per la prima volta, c'è un fonendoscopio. In negozio ce ne sono di tutti i colori, dal modello base a quello che costa come un motorino. Quest'anno arrivano anche ${nomeEsame(st, 'a3i')} e ${nomeEsame(st, 'a3e')}: dalla cellula sana si passa a quella che si ammala.`,
        st => `Il terzo anno comincia con un oggetto: il fonendoscopio. Te lo rigiri fra le mani in negozio come se fosse un diploma. Poi c'è il programma: ${nomeEsame(st, 'a3i')} a gennaio, ${nomeEsame(st, 'a3e')} a giugno, e in mezzo la semeiotica, cioè l'arte di capire un corpo guardandolo, toccandolo, ascoltandolo.`],
      s: [
        [`Il modello buono, con il tuo nome inciso`, `Lo appoggi sul petto di un amico, in cucina, e senti un cuore battere come un tamburo lontano. Valeva ogni centesimo. Il nome inciso, poi, ha il suo perché.`, { umore: 8, studio: 3, energia: -1 }],
        [`Quello di base: per sentire, basta`, `Funziona, ed è leggero. Il resto, ti dici, lo fanno le orecchie e la pazienza.`, { studio: 4, umore: 2 }],
        [`Quello vecchio di uno del sesto anno, regalato`, `Ha il tubo un po' crepato e una storia: «Con questo ho sentito il mio primo soffio», ti dice consegnandotelo. Ti sembra di ricevere un testimone in una staffetta.`, { umore: 6, studio: 3 }]
      ] },
    semeiotica: { t: 'Ascoltare un cuore',
      x: `Esercitazione di semeiotica: ci si divide in coppie e si ascolta il cuore del compagno. Tum-ta, tum-ta. Il tutor gira fra i lettini: «Primo tono, secondo tono. E nel silenzio fra i due, se c'è qualcosa, quello è un soffio». Il tuo compagno, sul lettino, sorride nervoso.`,
      s: [
        [`Ascolti in silenzio finché lo distingui davvero`, `Venti minuti a occhi chiusi. A un certo punto il silenzio fra i due toni diventa uno spazio con una forma. Lì dentro non c'è niente: il cuore del tuo compagno è perfetto, e tu adesso sai perché.`, { studio: 7, umore: 4, energia: -2 }],
        [`Fai finta di sentire e annuisci`, `Annuisci come tutti. Il tutor, che di cenni del capo se ne intende, ti rimette il fonendo nelle orecchie: «Sistole o diastole?». Si ricomincia da capo, in silenzio.`, { studio: 3, umore: -3 }],
        [`Proponi di provare tutti con tutti`, `Dodici cuori in un'ora: uno lento da maratoneta, uno veloce da caffè, uno con un piccolo sdoppiamento che fa arrivare il tutor di corsa. Lezione indimenticabile.`, { studio: 6, umore: 6, energia: -2 }]
      ] },
    giovedi: { t: 'Il gruppo del giovedì',
      x: st => `Da ottobre vi trovate il giovedì sera in biblioteca, in cinque, per ${nomeEsame(st, 'a3i')}: uno spiega, gli altri fanno domande, qualcuno porta i biscotti. Stasera, però, metà del gruppo vuole restare a ripetere fino a chiusura, e l'altra metà vuole andare a vedere la partita al bar.`,
      s: [
        [`Resti: fino a chiusura, capitolo per capitolo`, `Alle ventitré il custode spegne le luci a settori, per farvi capire. Avete finito il capitolo, e anche i biscotti.`, { studio: 8, energia: -4 }],
        [`Partita al bar, con il libro sotto il braccio`, `Il libro resta chiuso accanto alle patatine, ma fra un tempo e l'altro qualcuno ti interroga. Gol all'ultimo minuto: lo festeggi come un trenta.`, { umore: 9, energia: -2, studio: 2 }],
        [`Proponi domande a vicenda durante la partita`, `Ogni fallo una domanda, ogni gol un capitolo. Il barista pensa che siate pazzi; verso il secondo tempo, però, anche gli altri tifosi cominciano a rispondere.`, { studio: 5, umore: 6, energia: -2 }]
      ] },
    bando: { t: 'Il bando Erasmus',
      x: [`In bacheca è comparso il bando Erasmus: un semestre del quarto anno in un ospedale all'estero, con gli esami riconosciuti e una borsa che basta, più o meno, per l'affitto. Fra le destinazioni c'è {citta}, e il solo nome ti fa venire voglia di partire. La scadenza è venerdì.`,
        `«Hai visto il bando?». {amica} ti mostra il telefono: sei mesi del quarto anno all'estero, in un ospedale universitario, con gli esami riconosciuti. Fra le città c'è {citta}. «Io la domanda la faccio. Tu?». La scadenza è venerdì a mezzogiorno.`],
      s: [
        [`Fai domanda per {citta}`, `Venerdì alle 11:58 premi «invia», con il cuore in gola. A maggio arriva la mail: il posto a {citta} è tuo. Il quarto anno, a quanto pare, lo passerai con la valigia.`, { umore: 10, studio: -2, energia: -2, flag: 'erasmus' }],
        [`Resti: il quarto anno lo vuoi fare qui`, `Qui hai i tuoi reparti, le tue persone, il tuo bar. Partire non è l'unico modo di crescere, e tu lo sai.`, { studio: 4, umore: 2 }],
        [`Chiedi invece un mese di tirocinio estivo all'estero`, `Un mese d'estate in un reparto straniero: il giusto per assaggiare senza stravolgere tutto. La risposta, dicono, arriva entro luglio.`, { umore: 5, studio: 2, flag: 'estateEstero' }]
      ] },

    /* ----- quarto anno ----- */
    anno4: { t: 'Il primo giorno di reparto',
      x: [st => `Quarto anno: si va in corsia. Alle otto meno un quarto sei davanti alla porta del reparto, con il camice stirato e il fonendo intorno al collo come una medaglia. Ti accoglie una specializzanda con le occhiaie e un caffè in mano: «Il giro comincia alle otto e un quarto. Tu stai con me». Sul calendario: ${nomeEsame(st, 'a4i')} e ${nomeEsame(st, 'a4e')}.`,
        st => `Il quarto anno ti consegna un cartellino con la foto e la scritta STUDENTE, e una porta a vetri con sopra MEDICINA INTERNA. Dentro c'è odore di disinfettante e di caffè, un carrello che cigola, un campanello che suona da qualche parte. Quest'anno ${nomeEsame(st, 'a4i')} e ${nomeEsame(st, 'a4e')} si studiano anche così: in piedi, fra un letto e l'altro.`],
      s: [
        [`Segui la specializzanda come un'ombra`, `Prendi nota di tutto: farmaci, valori, il modo in cui parla ai pazienti. A mezzogiorno ti fa scrivere il tuo primo diario clinico, lo rilegge, corregge due parole e firma. Sembra niente; è tantissimo.`, { studio: 8, energia: -4, umore: 4 }],
        [`Ti offri per qualunque cosa: provette, cartelle, telefonate`, `Corri da un capo all'altro del reparto, porti provette, cerchi cartelle, rispondi al telefono. A fine giornata non ti siedi da sei ore, ma tutti sanno come ti chiami.`, { studio: 5, energia: -5, umore: 6, aiuto: 1 }],
        [`Ti metti in un angolo e osservi`, `Da un angolo si vede molto: chi comanda davvero, chi sorride ai pazienti, chi no. A fine mattina hai capito come funziona il reparto, anche se nessuno ci ha fatto caso.`, { studio: 4, energia: -1, umore: -1 }]
      ] },
    anno4estero: { t: 'Settembre a {citta}',
      x: `Il primo giorno nell'ospedale di {citta} sbagli tre volte ingresso, saluti nella lingua sbagliata e ti perdi nel seminterrato fra la lavanderia e la cucina. Poi un medico con i capelli grigi ti stringe la mano e ti dice, lentamente, che qui si lavora tanto e si cena tardi. Gli esami di quest'anno li darai lo stesso, con le domande di sempre.`,
      s: [
        [`Ti butti: lingua nuova, reparto nuovo, tutto subito`, `In un mese capisci le battute del bar, in due quelle del reparto. Ti fanno visitare, scrivere, presentare i casi a voce alta con il tuo accento buffo. Nessuno ride: ti aspettano.`, { studio: 6, umore: 8, energia: -5, flag: 'erasmus2' }],
        [`Cerchi subito gli altri studenti italiani`, `Una cena di pasta in otto in una cucina minuscola, e la sensazione di casa anche lontano da casa. Il reparto, intanto, lo guardi un po' da fuori.`, { umore: 7, energia: -2, studio: 2 }],
        [`Ti iscrivi a un corso serale di lingua`, `Tre sere a settimana, con un'insegnante che corregge i tuoi verbi con gli occhi al cielo. A dicembre, in corsia, parli come un libro un po' antico.`, { studio: 4, energia: -4, umore: 4, flag: 'erasmus2' }]
      ] },
    giro: { t: 'Il giro visite',
      x: `Giro visite con {primario}: dieci persone in camice dietro a un carrello, e i pazienti che vi guardano entrare come una processione. Al letto sette ti fermano due occhi da dietro gli occhiali. «Lei. Mi dica che cosa vede». Anche il signore del letto sette ti guarda, curioso di saperlo.`,
      s: [
        [`Guardi il paziente, non il primario, e descrivi con calma`, `Colorito, respiro, le caviglie gonfie, la flebo che gocciola. Parli piano e in ordine. Un cenno del capo, uno solo, e si passa al letto otto. La specializzanda, dietro, ti fa l'occhiolino.`, { studio: 7, umore: 7, energia: -2 }],
        [`Tiri fuori la prima diagnosi che ti viene in mente`, `«Scompenso!». Silenzio. «Può darsi. Ma io le avevo chiesto che cosa vede, non che cosa pensa». Lezione ricevuta, davanti a dieci persone.`, { studio: 4, umore: -5 }],
        [`Chiedi al paziente il permesso di visitarlo, prima di rispondere`, `Il signore sorride: «Finalmente qualcuno che chiede». Per un attimo, dietro gli occhiali, passa qualcosa che somiglia a un sorriso. Poi ti fanno visitare il paziente davanti a tutti.`, { studio: 6, umore: 8, energia: -3 }]
      ] },
    prelievo: { t: 'Il primo prelievo',
      x: `Ore sette, giro dei prelievi. L'infermiera ti porge laccio, ago e provette: «Oggi lo fai tu». La signora del letto tre allunga il braccio con l'aria di chi ne ha viste tante: «Coraggio, che ho vene da maratoneta».`,
      s: [
        [`Respiri, palpi la vena, entri con calma`, `La provetta si riempie al primo colpo. Tu trattieni il fiato fino alla fine, la signora ti fa i complimenti e l'infermiera alza un sopracciglio, che detto da lei vale un applauso.`, { studio: 5, umore: 9, energia: -2 }],
        [`Chiedi all'infermiera di fartelo vedere ancora una volta`, `Te lo mostra due volte, spiegando ogni gesto. Al letto quattro tocca a te, e va liscio. Chiedere non è mai una sconfitta.`, { studio: 6, umore: 4 }],
        [`Fai in fretta, per non far aspettare`, `Al primo tentativo la vena scappa, al secondo pure. Al terzo ce la fai, mentre la signora ti incoraggia come una tifosa. Uscendo ti tremano le mani.`, { studio: 3, umore: -3, energia: -2 }]
      ] },
    sala: { t: 'La sala operatoria',
      x: `Oggi entri in sala operatoria per la prima volta. Ti insegnano a lavarti le mani per cinque minuti esatti, a infilare il camice sterile senza toccare niente, a tenere le mani in alto come chi si arrende. Poi la luce della lampada, il bip dei monitor, e il chirurgo che dice: «Chi vuole, si avvicini».`,
      s: [
        [`Ti avvicini e tieni il divaricatore per due ore`, `Due ore immobile, con le braccia di legno e gli occhi dentro il campo operatorio. All'ultimo punto il chirurgo dice: «Mani ferme. Torni quando vuole». Uscendo ti accorgi di non aver pensato ad altro per due ore.`, { studio: 5, umore: 9, energia: -5, flag: 'sala' }],
        [`Guardi dal monitor, a distanza di sicurezza`, `Dal monitor si vede tutto, perfino meglio. A metà intervento il caldo e l'odore ti fanno girare la testa: esci un attimo, un bicchiere d'acqua, e rientri per la fine.`, { studio: 4, energia: -2 }],
        [`Fai domande all'anestesista per tutto il tempo`, `Saturazione, curaro, pressione: l'anestesista ti spiega ogni numero dei monitor con la pazienza di un nonno. Dell'intervento hai visto poco, ma adesso sai tenere in vita qualcuno, almeno sulla carta.`, { studio: 7, umore: 5, energia: -2 }]
      ] },

    /* ----- quinto anno ----- */
    anno5: { t: 'Le facce della medicina',
      x: [st => `Quinto anno: ${nomeEsame(st, 'a5i')} in autunno, ${nomeEsame(st, 'a5e')} in primavera, e in mezzo reparti che non somigliano a nessun altro. Ti accorgi che ormai, quando qualcuno tossisce in treno, fai un'anamnesi mentale. E che fra un anno, più o meno, dovrai scegliere che cosa fare da grande.`,
        st => `Al quinto anno il camice ha le tasche deformate dal peso: fonendo, martelletto, una torcia, un prontuario, tre penne di cui una funziona. In programma ci sono ${nomeEsame(st, 'a5i')} e ${nomeEsame(st, 'a5e')}, e una domanda che comincia a girarti in testa la sera: che cosa vuoi fare, da grande?`],
      s: [
        [`Cominci a pensare alla tesi già da adesso`, `Una lista di argomenti, due professori da contattare, un quaderno nuovo con scritto TESI in stampatello. In primavera ti ringrazierai.`, { studio: 4, energia: -2, tesi: 1 }],
        [`Ti iscrivi a un corso di ecografia per studenti`, `Il sabato mattina, con una sonda in mano e un gel freddissimo, impari a riconoscere un rene in mezzo alle ombre. È come imparare a leggere una lingua nuova.`, { studio: 7, energia: -4, umore: 4 }],
        [`Ti prendi un fine settimana fuori: lago, tenda, niente rete`, `Due notti in tenda, senza campo, con chi conosci dal primo anno. Al ritorno ti sembra di avere più spazio in testa.`, { energia: 9, umore: 8, studio: -3 }]
      ] },
    porta: { t: 'La porta chiusa',
      x: `Il reparto di psichiatria ha una porta che si apre solo da dentro, e dietro la porta un corridoio con le finestre sul cortile. Un ragazzo poco più grande di te ti chiede se hai un minuto. Ha gli occhi stanchi e una gran voglia di parlare. Il tutor, da lontano, ti fa un cenno: puoi.`,
      s: [
        [`Ti siedi e ascolti, senza fretta`, `Parla per mezz'ora: di sua madre, del lavoro perso, delle notti senza sonno. Tu fai poche domande e nessuna battuta. Alla fine ti stringe la mano: «Grazie. Era tanto che nessuno stava zitto con me». Non è sul libro, ma è la lezione dell'anno.`, { umore: 6, studio: 5, energia: -3, aiuto: 1 }],
        [`Ascolti, ma con la scheda di valutazione in mano`, `Segui la scaletta: umore, sonno, pensieri. Ne esce una valutazione ordinata che il tutor approva. Il ragazzo, però, a un certo punto smette di guardarti.`, { studio: 7, energia: -2 }],
        [`Gli dici che non è il momento e chiami il tutor`, `Il tutor arriva subito e prende il tuo posto. Va bene così, ti dice dopo: riconoscere un limite è già medicina. Ma per tutto il pomeriggio ti resta un piccolo peso.`, { studio: 3, umore: -3, energia: 2 }]
      ] },
    martelletto: { t: 'Il martelletto',
      x: `Ambulatorio di neurologia. La neurologa ti mette in mano un martelletto: «Riflessi. Rotuleo, achilleo, bicipitale. Prima ti eserciti, poi tocca al signor Franco». Il signor Franco, settantotto anni, accavalla le gambe con l'aria di chi ha fatto questo esame trecento volte e si diverte un mondo.`,
      s: [
        [`Ti eserciti a lungo sulle tue ginocchia`, `Dopo venti colpi la gamba scatta che è una meraviglia. Sul signor Franco trovi un riflesso un po' vivace a sinistra, e la neurologa annuisce: «Bene. Lo scriva». Il signor Franco ti fa i complimenti come si fa con i nipoti.`, { studio: 6, umore: 5, energia: -2 }],
        [`Chiedi al signor Franco di insegnartelo lui`, `«Deciso, ma con il polso morbido», ti spiega, che di mestiere faceva il falegname. In dieci minuti il tuo martelletto ha un ritmo. La neurologa ride: «Quasi quasi lo assumo».`, { studio: 5, umore: 8, energia: -1 }],
        [`Picchi forte, per sicurezza`, `Il signor Franco fa un salto sulla sedia e ti lancia un'occhiata offesa. Il riflesso c'era; adesso c'è anche un piccolo livido. Ti scusi per cinque minuti.`, { studio: 3, umore: -4 }]
      ] },
    relatore: { t: 'Caccia al relatore',
      x: st => `Marzo del quinto anno: è il momento di scegliere la tesi. Bussi a tre porte. La prima dà su un laboratorio, con un professore che parla di dati e di esperimenti; la seconda su un reparto, con un primario che parla di pazienti; la terza su uno studio pieno di libri, dove una professoressa gentile propone «una bella revisione della letteratura, senza stress».${st.flag.ricerca ? ' Al laboratorio, fra l\'altro, si ricordano ancora di te.' : ''}`,
      s: [
        [`Tesi sperimentale, in laboratorio`, `Un anno di esperimenti, pipette, dati che non tornano e poi, forse, tornano. Il professore ti consegna una chiave e un quaderno: «Qui si scrive tutto, anche gli errori».`, { studio: 4, energia: -4, umore: 3, tesiTipo: 'sperimentale' }],
        [`Tesi clinica, in reparto`, `Raccoglierai i dati dei pazienti, li seguirai, imparerai il reparto dall'interno. Il primario ti stringe la mano: «Da lunedì, alle otto».`, { studio: 5, energia: -2, umore: 4, tesiTipo: 'clinica' }],
        [`Tesi compilativa, senza stress`, `Leggerai, riassumerai, metterai in ordine cose che altri hanno scoperto. Non cambierà la storia della medicina, ma lascerà tempo al resto.`, { energia: 3, umore: 3, tesiTipo: 'compilativa' }]
      ] },

    /* ----- sesto anno ----- */
    anno6: { t: 'L\'ultimo primo giorno',
      x: [st => `Sesto anno. Il primo giorno di settembre non ti fa più paura: ti fa tenerezza. Davanti hai il tirocinio che vale l'abilitazione, ${nomeEsame(st, 'a6i')}, ${nomeEsame(st, 'a6e')}, la tesi da scrivere e, sullo sfondo, il concorso per la specializzazione. In aula studio qualcuno ha già appeso un conto alla rovescia.`,
        st => `L'ultimo anno comincia come il primo: con una sveglia che suona troppo presto. Solo che adesso sai dove sono le aule, chi fa il caffè migliore e quale ascensore non funziona mai. In programma: ${nomeEsame(st, 'a6i')}, ${nomeEsame(st, 'a6e')}, il tirocinio, la tesi. E poi, a luglio, la corona d'alloro.`],
      s: [
        [`Entri nel gruppo di studio per il concorso`, `Quiz ogni sera, una classifica settimanale, una chat che non dorme mai. Il concorso è lontano, ma il ritmo si prende adesso.`, { studio: 8, energia: -4, umore: -1 }],
        [`Metti la tesi al primo posto`, `Un piano di lavoro mese per mese, appeso sopra la scrivania. Il relatore, quando lo vede, alza le sopracciglia: buon segno.`, { studio: 4, energia: -2, tesi: 1 }],
        [`Ti prometti di goderti l'ultimo anno da studente`, `Cene lunghe, cinema il martedì, una gita al mare a ottobre. Tra un anno, ti dici, nessuno ti regalerà più un settembre così.`, { umore: 9, energia: 5, studio: -2 }]
      ] },
    medicobase: { t: 'Il medico del paese',
      x: `Un mese di tirocinio da un medico di famiglia, a {paese}: quattro strade, una farmacia, un bar con le sedie di plastica. Il dottor Ferri ha settant'anni, conosce tutti per nome e fa ancora le visite a domicilio con una Panda verde. Il primo giorno ti dice: «Qui la medicina si fa con le orecchie. Gli esami vengono dopo».`,
      s: [
        [`Lo segui anche nelle visite a domicilio`, `Cucine con il camino, nonne che offrono caffè, un signore che vuole essere visitato in giardino fra i pomodori. In un mese impari su come vive la gente più che in cinque anni. Il paese, alla fine, ti saluta come se fossi di casa.`, { studio: 5, umore: 9, energia: -4, flag: 'paese' }],
        [`Stai in ambulatorio e studi i casi`, `Pressioni, ricette, certificati, una febbre dietro l'altra. È la medicina di tutti i giorni, e ti accorgi che è molto più difficile di come sembrava dall'aula.`, { studio: 7, energia: -2, umore: 2 }],
        [`Fai il tirocinio, ma la sera torni in città`, `Un'ora di corriera all'andata e una al ritorno. Il tirocinio fila liscio; il paese resta un posto di passaggio, bello da vedere dal finestrino.`, { studio: 4, energia: -3, umore: 1 }]
      ] },
    interna: { t: 'Il tirocinio che vale',
      x: st => `Tre mesi di tirocinio in medicina interna, quello che vale l'abilitazione: un libretto da far firmare, un tutor che ti valuta, pazienti tutti tuoi da seguire dall'ingresso alla dimissione. Il primo giorno {primario} ti affida il letto nove: una signora con tre malattie, dodici farmaci e una figlia che chiama ogni ora.`,
      s: [
        [`La segui come se fosse l'unica paziente del reparto`, `Ogni mattina la visiti per prima, rivedi i farmaci, chiami la figlia prima che chiami lei. Alla dimissione la signora ha tre farmaci in meno e una lettera che hai scritto tu, firmata dal tutor senza correzioni.`, { studio: 8, energia: -4, umore: 6 }],
        [`Studi il caso a fondo, la sera, su ogni malattia`, `Tre malattie, tre capitoli, ogni sera. Al giro visite rispondi a tutto, anche alle domande che il tutor fa per mettere in difficoltà. Il libretto del tirocinio si riempie di firme e di un giudizio: ottimo.`, { studio: 9, energia: -4, umore: 1 }],
        [`Fai il necessario, e il resto lo lasci al reparto`, `Il tirocinio fila, le firme arrivano. La signora del letto nove viene dimessa un martedì, e non fai in tempo a salutarla.`, { studio: 4, energia: -2, umore: -2 }]
      ] },
    capitolo: { t: 'Capitolo tre',
      x: st => st.tesi === 'sperimentale' ? `I dati dell'ultimo esperimento sono arrivati alle due di notte, e non dicono quello che speravi. Dicono un'altra cosa, forse perfino più interessante. Il capitolo tre, intanto, è una pagina bianca con il titolo in grassetto.`
        : st.tesi === 'clinica' ? `Hai raccolto i dati di centoventi pazienti in un foglio di calcolo che ormai sogni di notte. Adesso bisogna capire che cosa dicono, e scriverlo. Il capitolo tre è una pagina bianca con il titolo in grassetto.`
        : `Hai letto ottantadue articoli, e ottantadue articoli dicono cose leggermente diverse. Il capitolo tre dovrebbe metterli d'accordo. Per ora è una pagina bianca con il titolo in grassetto.`,
      s: [
        [`Scrivi ogni mattina, due ore, senza eccezioni`, `Due ore al giorno, anche la domenica, anche con il raffreddore. A fine mese il capitolo c'è, e torna indietro con poche correzioni in rosso.`, { studio: 4, energia: -4, tesi: 1 }],
        [`Aspetti l'ispirazione, che prima o poi arriva`, `L'ispirazione arriva un giovedì alle tre di notte, insieme a una certa ansia. Scrivi venti pagine di fila: alcune bellissime, altre, a rileggerle, meno.`, { energia: -5, umore: -2, caffe: 1 }],
        [`Chiedi a {amica} di leggerlo e criticarlo senza pietà`, `{amica} legge tutto con la penna rossa e un'onestà brutale. Fa male, ma alla fine è il capitolo migliore della tesi.`, { studio: 3, umore: 3, energia: -2, tesi: 1 }]
      ] },

    /* ----- le estati: com'e' andato l'anno, e che cosa fare di agosto ----- */
    estate1: { t: 'La prima estate',
      x: st => `${riassuntoAnno(st, 1)} Poi la città si svuota, le aule chiudono e davanti c'è agosto intero. ${st.arretrati.length ? 'Gli esami arretrati, a settembre, ti aspettano al varco.' : 'Per la prima volta da un anno, nessun libro ti aspetta.'}`,
      s: [
        [`Lavori in un bar sul mare`, `Turni lunghi, mance piccole, tramonti enormi. A fine agosto hai la pelle cotta, qualche soldo da parte e la certezza di saper fare il caffè meglio di chiunque in facoltà.`, { umore: 8, energia: -2 }],
        [`Torni a casa e ti fai coccolare`, `La tua stanza di sempre, la cucina di casa, gli amici del liceo. Dormi tanto, mangi meglio, e a settembre riparti con le batterie cariche.`, { energia: 12, umore: 5, studio: -2 }],
        [st => st.arretrati.length ? 'Studi per gli esami arretrati' : 'Porti avanti il programma dell\'anno prossimo', st => st.arretrati.length ? 'Mattine in una biblioteca semivuota, con il ventilatore che gira e il custode che ti saluta per nome. A settembre arriverai con il programma in testa.' : 'Due ore al giorno sotto l\'ombrellone, con il libro di Fisiologia che si riempie di sabbia. A settembre partirai in vantaggio.', { studio: 10, energia: -1, umore: -3, ripasso: 1 }]
      ] },
    estate2: { t: 'Un\'estate a metà strada',
      x: st => `${riassuntoAnno(st, 2)} Sei a un terzo del viaggio, più o meno. {amico} propone un mese di volontariato in un campo estivo per bambini con il diabete: servono persone che sappiano contare i carboidrati e misurare una glicemia.`,
      s: [
        [`Parti per il campo estivo`, `Tre settimane di giochi, glicemie, merende calcolate al grammo e canzoni intorno al fuoco. Torni con il cuore pieno e una conoscenza del diabete che nessun libro ti avrebbe dato.`, { umore: 8, aiuto: 1, studio: 3, energia: -2 }],
        [`Interrail con gli amici: sei città in venti giorni`, `Treni notturni, ostelli, vesciche ai piedi e tramonti in sei lingue. Torni senza un euro e con un mucchio di storie.`, { umore: 12, energia: -2, studio: -2 }],
        [`Resti in città a studiare con calma`, `La città d'agosto è tutta tua: biblioteca fresca, strade vuote, gelaterie aperte. Studi senza ansia, per una volta.`, { studio: 9, umore: 1, ripasso: 1 }]
      ] },
    estate3: { t: 'L\'estate prima della corsia',
      x: st => `${riassuntoAnno(st, 3)} ${st.flag.erasmus ? 'A settembre si parte per {citta}: la valigia è già mezza pronta sul pavimento.' : 'A settembre comincia la corsia, quella vera.'} ${st.flag.estateEstero ? 'Intanto, dall\'estero, è arrivata la risposta: un mese di tirocinio estivo, se lo vuoi.' : 'Intanto, agosto.'}`,
      s: [
        [st => st.flag.estateEstero ? 'Parti per il tirocinio estivo all\'estero' : 'Fai un internato estivo in reparto', st => st.flag.estateEstero ? 'Un mese in un reparto straniero, con una lingua da imparare al volo e colleghi che ti trattano come una persona del gruppo. Torni con un accento nuovo e molte idee.' : 'Un mese in corsia d\'estate, quando i reparti sono pieni e i medici pochi. Ti fanno fare più di quanto ti aspettassi.', { studio: 8, umore: 4, energia: -4 }],
        [`Ti prendi la prima vera vacanza da anni`, `Un'isola, un romanzo che non parla di medicina, il mare ogni giorno. Il corpo ringrazia, e anche la testa.`, { energia: 12, umore: 8, studio: -3 }],
        [`Fai animazione in un villaggio turistico`, `Balli di gruppo alle dieci del mattino, tornei di bocce, una recita in cui fai il pirata. Guadagni qualcosa e impari a parlare davanti a cento persone.`, { umore: 6, energia: -4, studio: -1 }]
      ] },
    estate4: { t: st => st.flag.erasmus ? 'Ritorno da {citta}' : 'L\'estate del quarto anno',
      x: st => `${riassuntoAnno(st, 4)} ${st.flag.erasmus ? 'L\'aereo per casa parte alle sei del mattino, e a {citta} lasci un pezzo di te e una pianta sul davanzale.' : 'Il quarto anno ti ha insegnato la corsia; l\'estate, adesso, ti chiede che cosa vuoi farne.'}`,
      s: [
        [`Segui un medico nell'ambulatorio estivo di una località di mare`, `Punture di medusa, insolazioni, un bambino con una conchiglia nel naso. La medicina d'estate ha un suo fascino un po' comico.`, { studio: 5, umore: 6, energia: -2 }],
        [`Riposi davvero: niente libri fino a settembre`, `Sveglia senza sveglia, bicicletta, cene all'aperto. A settembre ti accorgi di avere voglia di ricominciare, che è la cosa migliore che possa succedere.`, { energia: 13, umore: 6, studio: -3 }],
        [`Cominci a studiare per il concorso di specializzazione`, `È presto, dicono tutti. Ma un'ora al giorno, sotto il ventilatore, diventa un'abitudine.`, { studio: 9, umore: -2, ripasso: 1 }]
      ] },
    estate5: { t: 'L\'ultima estate da studente',
      x: st => `${riassuntoAnno(st, 5)} ${st.flag.africa ? 'Il volo per l\'ospedale della missione parte il primo agosto: in valigia hai guanti, un fonendo e un dizionario.' : 'Manca un anno. Uno solo.'}`,
      s: [
        [st => st.flag.africa ? 'Parti per l\'ospedale della missione' : 'Fai volontariato in un ambulatorio per chi non ha documenti', st => st.flag.africa ? 'Un mese in un ospedale con un generatore che si spegne alle dieci, una pediatria piena di sorrisi e una sola macchina per le lastre. Torni con la pelle bruciata e le idee chiarissime.' : 'Il sabato mattina, in un ambulatorio gestito da volontari, visiti persone che in un ospedale non entrerebbero mai. Capisci quanto conta una medicina che apre la porta a tutti.', { umore: 9, studio: 4, energia: -3, aiuto: 1, flag: 'volontario' }],
        [`Studi per il concorso, tutti i giorni`, `Tremila quiz in un mese. Ogni sera la percentuale sale di un punto. Agosto se ne va così, ma con la sensazione di costruire qualcosa.`, { studio: 10, energia: -2, umore: -3, ripasso: 1 }],
        [`Un viaggio lungo, il più lontano possibile`, `Due settimane dall'altra parte del mondo, con uno zaino e nessun piano. Il prossimo agosto, probabilmente, lavorerai: questo te lo prendi tutto.`, { umore: 12, energia: 4, studio: -3 }]
      ] }
  });
  // le scene di ogni anno: [inizio (o una funzione che la sceglie), autunno, primavera]; un elenco = cambia da una partita all'altra
  const SCENE_ANNO = {
    2: [() => 'anno2', ['guyton', 'krebs'], ['letti', 'monitor']],
    3: [() => 'anno3', ['semeiotica', 'giovedi'], 'bando'],
    4: [st => (st.flag.erasmus ? 'anno4estero' : 'anno4'), ['giro', 'prelievo'], 'sala'],
    5: [() => 'anno5', ['porta', 'martelletto'], 'relatore'],
    6: [() => 'anno6', ['medicobase', 'interna'], 'capitolo']
  };

  /* ---------- i finali: tre possono arrivare in qualunque anno, uno quando gli arretrati sono troppi; gli altri sono la laurea ----------
     (i bilanci del primo anno, che una volta erano i finali, sono le TAPPE di 00-anno1.js) */
  const FINALI = {
    fuori: { t: 'Fuori dalla graduatoria', x: `La graduatoria esce, e il tuo numero non c'è: senza tutti e tre gli esami non si entra. Fa male, ed è giusto che faccia male per un po'. Poi c'è da scegliere: un corso affine, e l'anno prossimo si riprova con un semestre di vantaggio. Parecchi dei medici che un giorno incontrerai sono passati da qui.` },
    crollo: { t: 'Fermo biologico', x: st => `Il secondo crollo dello stesso anno è quello che ti ferma davvero. Il medico firma, la segreteria prende nota: per ${st.anno > 1 ? 'il ' + ORDINALE[st.anno] + ' anno' : 'questo semestre'} basta così. Torni a casa a rimetterti in piedi. Gli esami saranno ancora lì; tu, intanto, hai imparato sulla tua pelle la prima regola della fisiologia: nessun organismo lavora senza recupero.` },
    mollo: { t: 'Un\'altra strada', x: st => st.anno <= 1 ? `Il treno parte alle 7:12. Guardi la città allontanarsi e, invece del magone che ti aspettavi, senti le spalle che scendono. Medicina non era la tua strada, o non lo era adesso. Capirlo al primo anno, invece che al sesto, è una forma di coraggio che in pochi ti riconosceranno. Tu sì.`
      : st.anno < 6 ? `Il treno parte alle 7:12, e sul sedile accanto c'è uno zaino con dentro ${dati(st)} esami e una specie di sollievo. Al ${ORDINALE[st.anno]} anno Medicina ha smesso di essere la tua strada, o almeno quella di adesso. Quello che hai imparato non va da nessuna parte: viene con te, in qualunque cosa farai.`
      : `A un passo dal traguardo ti fermi. Nessuno lo capisce, e non c'è niente da spiegare: certe stanchezze non si misurano in esami. Il libretto resta in un cassetto, quasi pieno. Forse un giorno lo riaprirai, forse no. In ogni caso, hai messo la tua vita prima del titolo.` },
    palude: { t: 'Il libretto fermo', x: st => `Gli esami arretrati sono diventati ${st.arretrati.length}, poi una montagna, poi una parete. A settembre non ti presenti all'appello, a ottobre neanche in aula. Non è una sconfitta per sempre: tanti si sono fermati qui e sono ripartiti, un esame alla volta, con un piano e qualcuno accanto. Il primo passo, ti dice lo sportello di orientamento, è smettere di contarli tutti insieme.` },
    fuoricorso: { t: 'La laurea di dicembre', x: st => `Luglio arriva, e il libretto non è ancora pieno: ${st.arretrati.length === 1 ? 'manca un esame' : 'mancano ' + st.arretrati.length + ' esami'}. Gli altri si laureano, tu fai le foto. Poi, a ottobre, l'ultimo voto; a dicembre la discussione, con la corona d'alloro e la neve fuori dalla finestra. Sei mesi dopo gli altri, ma con la stessa firma in fondo alla pergamena. Nessun paziente ti chiederà mai in che sessione hai discusso la tesi.` },
    anima: { t: 'La laurea più affollata', x: `Il libretto ha qualche buco, e a luglio non ci si laurea. Però chiedi in giro: ti conoscono tutti. In sei anni hai organizzato feste, consolato matricole, portato la torta a ogni proclamazione. A dicembre, quando finalmente tocca a te, l'aula magna è piena come per un concerto: sono venuti tutti, compresi i professori.` },
    perfetto: { t: 'Centodieci, lode e menzione', x: `Quindici esami, quindici trenta. Quando la commissione rientra in aula, il presidente fa una pausa più lunga del solito prima di leggere: centodieci su centodieci, lode, e una menzione che in facoltà non si sentiva da anni. In ultima fila tua nonna applaude prima di tutti. Tu pensi al binario due, sei anni fa, e alla pianta sotto il braccio.` },
    caffe: { t: 'Il primo caffè da collega', x: `Ti laurei. Come, lo sa soltanto il barista della facoltà, che alla proclamazione si presenta con un caffè su un vassoio d'argento e un biglietto: «Il primo da collega». In sei anni ne hai bevuti abbastanza da far girare una centrale. Per la specializzazione, un proposito solo: scoprire com'è il mondo, dopo le quattro del pomeriggio, senza caffeina.` },
    tutor: { t: 'Dalla parte della lavagna', x: `Il giorno della laurea, in aula magna, le prime file sono piene di persone che non ti aspettavi: matricole a cui hai spiegato la chimica, compagni che hai aiutato a passare Anatomia, una specializzanda conosciuta in corsia. Hai passato sei anni a spiegare, e spiegando hai imparato meglio di tutti. A ottobre il dipartimento ti offre un posto da tutor: dall'altra parte della lavagna, stavolta per davvero.` },
    cuore: { t: 'Una scatolina sui gradini', x: `Alla proclamazione, in seconda fila, c'è la persona del terzo banco, con un mazzo di fiori di campo e gli occhi lucidi. Sei anni fa avete attraversato il ponte coperto al tramonto; da allora avete diviso esami, case, distanze, notti di studio e un numero imprecisato di caffè. Quando esci dall'aula con la corona d'alloro, ti aspetta sui gradini con una scatolina in mano. Il resto, come si dice, è storia.` },
    ricerca: { t: 'Il primo articolo', x: `La tua tesi diventa un articolo, e l'articolo arriva su una rivista che in laboratorio nominano a bassa voce. Il giorno della laurea il tuo relatore ti porge una busta: una borsa di dottorato, tre anni, con il tuo nome sopra. Al quarto piano c'è ancora il camice di quando avevi diciannove anni, con il nome scritto a pennarello sul taschino. Lo rimetti, e ricominci.` },
    estero: { t: 'Biglietto di sola andata', x: `Il giorno dopo la laurea parte una mail per {citta}: «Vengo». Il reparto che ti aveva accolto al quarto anno ti aspetta per la specializzazione, con una scrivania vicino alla finestra e un collega che ti ha già trovato casa. Parti con due valigie e una pianta, come sei anni fa. Stavolta, però, la lingua la sai.` },
    chirurgo: { t: 'Mani ferme', x: `Alla tua laurea il chirurgo che ti ha visto tenere il divaricatore al quarto anno siede in ultima fila, in camice, scappato da un intervento per dieci minuti. Ti stringe la mano e dice soltanto: «Ci vediamo in sala». A novembre il concorso ti assegna Chirurgia generale. Le mani, quelle, sono ferme da sempre.` },
    pediatra: { t: 'Il reparto dei disegni', x: `Il giorno della laurea, insieme ai fiori, ti arriva una busta piena di disegni: un medico con un fonendo enorme, un sole, una scritta storta che dice GRAZIE. Sono i bambini della pediatria, quelli delle notti al quinto e al sesto anno. Il concorso ti porta proprio lì. Appendi il primo disegno sopra la scrivania: ci resterà per anni.` },
    cooperazione: { t: 'Dall\'altra parte del mondo', x: `Il giorno dopo la proclamazione ti scrive la direttrice dell'ospedale della missione: «C'è un posto, se lo vuoi». Hai in mente quel generatore che si spegneva alle dieci, la pediatria piena di sorrisi, i chilometri a piedi per una visita. Prima la specializzazione, decidi, poi si parte. Ma il biglietto, nella tua testa, è già fatto.` },
    band: { t: 'L\'ultimo concerto', x: `{band} suona alla tua festa di laurea, in un cortile pieno di gente, e per l'occasione riprende la prima canzone mai provata, quella del primo anno. Sei anni di prove in cantina, un festival, un disco autoprodotto e nessun esame saltato. Prima del bis il cantante ti chiama sul palco con la corona d'alloro in testa. Nessuno ha mai suonato le tastiere così.` },
    regata: { t: 'Un remo con tutte le firme', x: `Sei anni di sveglie all'alba sul fiume, due campionati universitari e una laurea in tempo. Alla proclamazione il tuo equipaggio si presenta con le maglie della squadra e un remo con tutte le firme. Ti hanno insegnato a remare nella stessa direzione degli altri, anche quando il fiume va contro. In corsia, scoprirai, serve esattamente questo.` },
    soccorso: { t: 'Sirene spente', x: `Ti laurei con un tesserino da soccorritore nel portafoglio e centinaia di sabati notte sull'ambulanza alle spalle. Alla festa l'equipaggio del 118 passa a sirene spente per un brindisi veloce. Al concorso scegli Medicina d'urgenza senza esitare: quella notte di pioggia al quarto anno aveva già deciso per te.` },
    pianta: { t: 'Un albero in giardino', x: `{pianta} è arrivata con te sei anni fa, in un vaso di plastica, sotto il braccio. Oggi è un piccolo albero nel giardino della facoltà, con una targhetta che porta il suo nome. Il giorno della laurea fai la foto con la corona d'alloro proprio lì sotto. Ci vuole pazienza per far crescere le cose: l'hai imparato da lei, una foglia alla volta.` },
    rappresentante: { t: 'Senato accademico', x: `Sei anni di consigli di corso, assemblee, mail alle due di notte e una battaglia vinta per le aule studio aperte fino a mezzanotte. Ti laurei con un posto in Senato accademico appena lasciato a chi viene dopo e una lettera del rettore che ti ringrazia per nome. Qualcuno, in facoltà, già scommette su dove arriverai.` },
    virale: { t: 'Appunti in libreria', x: `I tuoi schemi del primo anno sono diventati un libro, il libro una seconda edizione, e la seconda edizione è nella borsa di metà delle matricole del paese. Alla laurea ti chiedono un autografo sull'indice. Hai spiegato la medicina a centomila sconosciuti; da domani proverai a farla.` },
    scrittore: { t: 'Il romanzo nel cassetto', x: `Il diario cominciato al secondo anno è diventato un romanzo, e il romanzo esce a ottobre per un editore vero: la storia di sei anni di Medicina, raccontata dall'interno, con i nomi cambiati e le notti vere. Alla presentazione, in prima fila, ci sono i tuoi compagni di corso: ridono nei punti giusti, e in uno, alla fine, si commuovono.` },
    gatto: { t: 'Un pezzetto di alloro', x: `Ipotalamo dorme sulla tua tesi rilegata come dormiva sugli appunti di Anatomia, sei anni fa: con la stessa serietà. Ha superato una malattia, due traslochi e un numero imprecisato di sessioni. Il giorno della laurea gli metti in testa un pezzetto di alloro, e lui lo sopporta con dignità per quasi tre secondi.` },
    condotta: { t: 'Una Panda verde', x: `Il dottor Ferri va in pensione a dicembre, e a {paese} hanno un'idea precisa su chi dovrebbe prendere il suo posto: te. Alla tua laurea arriva una corriera intera, con la farmacista, il barista, due nonne con le torte e il signore dei pomodori. Prima la formazione in medicina generale, poi la Panda verde. Le orecchie, quelle, le hai già allenate.` },
    rimonta: { t: 'La rimonta completa', x: `Il tuo libretto è una mappa di secondi appelli, settembri sudati e recuperi all'ultimo minuto. Eppure eccoti qui, in tempo, con la corona d'alloro. Ogni esame rimontato ti ha insegnato qualcosa che chi passava al primo colpo non ha mai dovuto imparare: rialzarsi. In corsia, ti accorgerai, è la competenza più richiesta.` },
    pendolare: { t: 'Duemila ore di regionale', x: `Hai fatto il conto: più o meno duemila ore di treno in sei anni. Ci hai ripassato quindici esami e scritto mezza tesi. Il giorno della laurea, sul regionale delle 6:42, il capotreno annuncia dagli altoparlanti un «auguri» con il tuo nome, e la carrozza intera applaude. Qualcuno, sul sedile accanto, ha un libro di Chimica sulle ginocchia.` },
    lode: { t: 'Centodieci e lode', x: `La commissione rientra, il presidente legge la formula, e alla fine arrivano le parole che hai immaginato per sei anni: centodieci su centodieci e lode. Applausi, corona d'alloro, foto sulle scale. E la cosa più rara di tutte: ci arrivi con la faccia di chi ha anche dormito, riso, viaggiato. Si può fare, a quanto pare.` },
    macchina: { t: 'La macchina da lode', x: `Centodieci e lode. In aula applaudono tutti, e tu sorridi con il sorriso di chi non dorme otto ore di fila da anni. Il libretto è perfetto, il fisico meno: alla festa ti addormenti sul divano, con la corona d'alloro di traverso. Prima della specializzazione, un mese senza sveglia. Prescrizione medica, la prima che fai a te.` },
    equilibrio: { t: 'Una laurea in equilibrio', x: st => `La commissione rientra e legge il voto: ${votoTesto(st)}. A te sembra perfetto così. In sei anni hai dato tutti gli esami, scritto una tesi che ti somiglia, e in mezzo ci sono stati amici, sonno, viaggi, qualche tramonto sul fiume. Arrivi al traguardo con il fiato giusto per festeggiare e con la voglia, a settembre, di ricominciare in corsia, dall'altra parte.` },
    fiatone: { t: 'Laurea in riserva', x: st => `Ce l'hai fatta: ${votoTesto(st)}, tutti gli esami, la tesi discussa. Ma arrivi a luglio in riserva, con la sensazione di aver corso sei anni con la sveglia sempre puntata. Alla festa ridi, abbracci tutti, e alle dieci crolli sul divano. Prima del concorso servirà un'estate vera: te la sei guadagnata.` },
    traguardo: { t: 'Laurea è laurea', x: st => `${votoTesto(st).charAt(0).toUpperCase() + votoTesto(st).slice(1)}. Non farà girare la testa a nessuna commissione, ma la pergamena ha la stessa firma di quella di chi ha preso la lode, e il camice lo stesso numero di tasche. Hai accettato quello che passava, hai stretto i denti quando serviva, e sei anni dopo il binario due sei qui, con la corona d'alloro in testa. I pazienti, giurano gli specializzandi, il voto di laurea non lo chiedono mai.` }
  };

  /* ---------- gli imprevisti degli anni dopo il primo ----------
     anni: in quali anni puo' uscire (senza anni: solo al primo) · atto: il semestre (1 autunno, 2 primavera, 0 tutti e due).
     Le catene: un flag preso in un anno apre l'imprevisto che lo porta avanti in un anno dopo (peso alto: quasi sempre esce),
     e l'ultimo flag della catena apre un finale speciale (vedi SPECIALI nel motore). */
  // gli imprevisti del primo anno che possono tornare anche negli anni dopo (gli altri restano al primo)
  const GENERICI = ['caffe', 'festa', 'coinquilino', 'treno', 'bici', 'influenza', 'genitori', 'compagno', 'mensa', 'ricevimento', 'buio', 'telefono', 'domanda', 'chiusura'];
  const DOPO = [2, 3, 4, 5, 6], PRECLINICI = [2, 3], CLINICI = [4, 5, 6];
  EVENTI.push(
    /* ----- di tutti gli anni dopo il primo ----- */
    { id: 'nonna', anni: [3, 4, 5, 6], atto: 0, t: 'Tu che studi medicina',
      x: [`Pranzo della domenica a casa. Fra il secondo e il dolce la zia tira fuori dalla borsa le analisi della nonna e te le mette davanti: «Tu che studi medicina, cosa vuol dire questo asterisco?». Tutta la tavola smette di masticare e ti guarda.`,
        `Squilla il telefono: è tua madre, e c'è la nonna in vivavoce. «Ha un dolore al fianco da due giorni. Tu che studi medicina, che dici, è grave?». Dal tono, è chiaro che la tua risposta varrà più di quella di tre medici.`],
      s: [
        [`Spieghi quello che sai e insisti per il medico di famiglia`, `Spieghi con calma che cosa significano i valori, cosa non puoi sapere da lì e perché serve chi la visita davvero. La nonna, il giorno dopo, va dal medico. Ti chiama per dirti che avevi ragione a mandarcela.`, { aiuto: 1, umore: 4, energia: -2, studio: 2 }],
        [`Dai una risposta sicura, per tranquillizzare tutti`, `«Niente di grave», dici, con un'autorità che non hai. Tutti si rilassano. Tu, la notte, ci ripensi due volte, e il giorno dopo chiami per sapere come sta.`, { umore: -3, energia: -1 }],
        [`Rispondi che non puoi saperlo e cambi argomento`, `«Non lo so, davvero: chiedetelo al medico». È la risposta giusta, anche se la zia ti guarda come se avessi sprecato anni di tasse universitarie.`, { umore: -1, energia: 2 }]
      ] },
    { id: 'matrimonio', anni: DOPO, atto: 2, t: 'Il matrimonio della cugina',
      x: st => `Arriva una partecipazione color crema con i confetti già dentro: tua cugina si sposa, a duecento chilometri da qui, il sabato prima dell'esame di ${nomeEsame(st, 'a' + st.anno + 'e')}. In famiglia l'assenza non è prevista. Il menù, ti assicurano, è di quattordici portate.`,
      s: [
        [`Vai, e balli fino all'alba`, `Quattordici portate, un discorso commosso dello zio, la torta alta come un campanile. Balli con tutti, anche con la prozia. La domenica, sul treno del ritorno, dormi con la cravatta o la collana ancora addosso.`, { umore: 12, energia: -6, studio: -3 }],
        [`Vai alla cerimonia e torni la sera stessa`, `Una lacrima in chiesa, gli auguri agli sposi, una fetta di torta incartata nel tovagliolo per il viaggio. Alle undici sei di nuovo alla scrivania.`, { umore: 6, energia: -3, studio: 1 }],
        [`Mandi un regalo e un videomessaggio`, `Il videomessaggio viene proiettato durante il pranzo e fa ridere tutti. Tu studi, ma ogni tanto guardi il telefono per vedere le foto.`, { studio: 5, umore: -4 }]
      ] },
    { id: 'proclamazione', anni: [2, 3, 4, 5], atto: 0, t: 'La laurea di chi ti ha preceduto',
      x: `Il ragazzo del sesto anno che al tuo primo anno ti aveva prestato gli appunti di Chimica si laurea oggi. In aula magna, dopo la discussione, la commissione si ritira, poi rientra; il presidente legge un voto, e la sala esplode. Fuori ci sono la corona d'alloro, i coriandoli, una nonna che piange.`,
      s: [
        [`Resti alla festa fino a sera`, `Brindisi, cori, un papiro goliardico lungo tre metri letto a voce alta sulle scale. Torni a casa tardi, con i coriandoli nelle tasche e un pensiero nuovo: tra qualche anno, tocca a te.`, { umore: 10, energia: -4, studio: -2 }],
        [`Ti fermi solo per la proclamazione`, `Lo abbracci, gli auguri buona fortuna e ti fai raccontare in trenta secondi come ha scelto la specializzazione. Poi di corsa in biblioteca, con il sorriso.`, { umore: 6, studio: 2, energia: -1 }],
        [`Gli scrivi un messaggio e resti sui libri`, `«Auguri, collega!» gli scrivi. Ti risponde con una foto: la corona d'alloro storta e la faccia di chi non ci crede ancora. La appoggi sullo schermo, come promemoria.`, { studio: 5, umore: -1 }]
      ] },
    { id: 'mollare', anni: [2, 3, 4, 5], atto: 0, t: 'Il messaggio delle due di notte',
      x: `Alle due di notte ti scrive {amico}: «Sono qui sotto. Ho deciso, mollo medicina». Dalla finestra lo vedi seduto sul gradino del portone, con il cappuccio tirato su e il telefono in mano.`,
      s: [
        [`Scendi e parlate fino all'alba`, `Parlate di tutto: della paura, dei genitori, dell'esame andato male, di quello che vorrebbe davvero. All'alba non ha deciso niente, ma ha fame, e questo è già un buon segno. Fate colazione al bar della stazione.`, { aiuto: 1, energia: -6, umore: 4 }],
        [`Lo convinci a parlarne con lo sportello di ascolto`, `Lo accompagni tu, il giorno dopo, fino alla porta. Dentro non entri. Quando esce ha gli occhi rossi e una faccia più leggera: «Torno giovedì», dice.`, { aiuto: 1, energia: -2, umore: 2 }],
        [`Gli dici che, qualunque cosa decida, va bene`, `Lui ti guarda, sorpreso. «Nessuno me l'aveva ancora detto», risponde. Qualche settimana dopo cambia davvero strada, e ti manda una foto del suo primo giorno al conservatorio.`, { umore: 3, energia: -2 }]
      ] },
    { id: 'ripetizioni', anni: [2, 3, 4, 5], atto: 0, t: 'Ripetizioni di chimica',
      x: `Una signora ti ferma in libreria: suo figlio, quarta liceo, vuole fare Medicina e in chimica ha quattro. Paga bene, due pomeriggi a settimana. «Lei di sicuro se la ricorda, la chimica», dice speranzosa. Tu ti ricordi più che altro il terrore.`,
      s: [
        [`Accetti: due pomeriggi a settimana`, `Il ragazzo è sveglio e svogliato in parti uguali. A marzo prende sette; a maggio ti porta un disegno della tavola periodica fatto apposta per te. Hai un po' di soldi da parte, e la chimica, ripassata, sembra quasi simpatica.`, { umore: 6, energia: -4, studio: 2 }],
        [`Accetti, ma solo un pomeriggio`, `Un'ora alla settimana basta per qualche soldo e non toglie troppo allo studio. Il ragazzo passa da quattro a sei, e la signora ti porta una crostata.`, { umore: 3, energia: -2 }],
        [`Rifiuti: il tempo ti serve tutto`, `Le dai il numero di un compagno di corso che cercava proprio un lavoretto. Ti ringrazia lui con un messaggio, e tu ti tieni i pomeriggi.`, { studio: 3, energia: 1 }]
      ] },
    { id: 'trasloco', anni: [2, 3, 4], atto: 1, se: st => st.casa !== 'treno', t: 'Lo scatolone',
      x: st => `${st.casa === 'collegio' ? 'Il collegio rinnova i piani e per un anno ti tocca un appartamento in affitto.' : 'Il padrone di casa vende l\'appartamento, e hai trenta giorni per trovarne un altro.'} Ne vedi undici: uno con la muffa, uno senza finestre, uno in cui il proprietario vive nella stanza accanto. Il dodicesimo ha un balcone, un affitto quasi umano e una cucina grande come uno sgabuzzino.`,
      s: [
        [`Prendi il dodicesimo e trasloco con gli amici`, `Una domenica intera, tre auto, dodici scatoloni e una pizza seduti per terra in mezzo al caos. La prima notte dormi su un materasso nel salotto vuoto, felice come in vacanza.`, { umore: 7, energia: -5, studio: -2 }],
        [`Paghi una ditta e studi mentre traslocano`, `La ditta è veloce e costosa. Tu ripeti per tre ore su uno scatolone, con il libro sulle ginocchia.`, { studio: 3, energia: -1, umore: -2 }],
        [`Aspetti un'occasione migliore, ospite da un amico`, `Due settimane sul divano di un amico, che diventano cinque. Alla fine trovi un posto bellissimo, ma per un mese hai studiato con una televisione sempre accesa.`, { energia: -3, umore: 2, studio: -3 }]
      ] },
    { id: 'volo', anni: DOPO, atto: 0, t: 'Volo a diciannove euro',
      x: `In chat compare un link: volo andata e ritorno per una capitale europea a diciannove euro, venerdì sera, rientro domenica. «Chi c'è?». Sei persone rispondono in trenta secondi. Tu hai un capitolo da finire e un conto in banca che sconsiglia l'entusiasmo.`,
      s: [
        [`Prenoti: si vive una volta sola`, `Due giorni a camminare, musei gratuiti la domenica, una cena in un posto minuscolo dove nessuno parla la vostra lingua. Torni con i piedi a pezzi e un'aria da cartolina.`, { umore: 12, energia: -5, studio: -3 }],
        [`Prenoti, ma ti porti il libro`, `Il libro fa il viaggio d'andata e quello di ritorno, aperto sempre alla stessa pagina. In compenso hai ripassato tre capitoli in aeroporto, durante il ritardo.`, { umore: 8, energia: -4, studio: 1 }],
        [`Resti a casa e ti fai mandare le foto`, `Le foto arrivano a decine: piazze, musei, un gatto su una finestra. Il capitolo, intanto, è finito, e il conto in banca ti ringrazia.`, { studio: 6, umore: -4 }]
      ] },
    { id: 'mezza', anni: DOPO, atto: 2, t: 'La mezza maratona',
      x: `Il gruppo di corsa della facoltà si iscrive alla mezza maratona di primavera: ventun chilometri, partenza alle nove di domenica. Mancano due mesi. {amica} ti mostra una tabella di allenamento scritta a mano e ti guarda con aria di sfida.`,
      s: [
        [`Ti alleni seriamente e la corri tutta`, `Due mesi di corse all'alba lungo il fiume. Al chilometro diciotto vuoi morire, al diciannove vuoi vivere per sempre. All'arrivo c'è una medaglia, una banana e la sensazione di poter fare qualunque cosa.`, { umore: 12, energia: -3, studio: -2 }],
        [`Fai la non competitiva da cinque chilometri`, `Cinque chilometri con il pettorale, una maglietta gratuita e una colazione all'arrivo. Il fiato, scopri, era migliore del previsto.`, { umore: 7, energia: 3 }],
        [`Fai il tifo con i cartelli, all'arrivo`, `Il tuo cartello dice «Corri come se ci fosse un appello alle dieci». Fa ridere mezzo percorso, e ti ritrovi in una foto del giornale locale.`, { umore: 5, studio: 2 }]
      ] },
    { id: 'occupazione', anni: [2, 3, 4, 5], atto: 1, t: 'L\'aula occupata',
      x: `Gli studenti occupano l'aula magna per protestare contro il caro affitti e le borse di studio che non bastano. Ci sono sacchi a pelo, uno striscione enorme, un'assemblea ogni sera. Le lezioni sono sospese per tre giorni, e qualcuno ti chiede se ci sei.`,
      s: [
        [`Ci sei: assemblee, turni, notti in sacco a pelo`, `Tre giorni di discussioni, panini, chitarre e un documento finale che la sera del terzo giorno il rettore accetta di ricevere. Torni a casa con la voce roca e la sensazione di aver fatto qualcosa.`, { umore: 8, energia: -5, studio: -3, aiuto: 1 }],
        [`Passi solo all'assemblea della sera`, `Ascolti, voti, dai una mano a scrivere un volantino. Il resto del tempo lo usi per studiare, nelle aule rimaste aperte.`, { umore: 4, studio: 3, energia: -2 }],
        [`Approfitti dei tre giorni senza lezione per studiare`, `Tre giorni di studio pieno, mentre fuori si discute di diritti. Il capitolo va avanti; dentro, però, ti resta un piccolo dubbio.`, { studio: 7, umore: -2 }]
      ] },
    { id: 'anticipato', anni: DOPO, atto: 0, da: 1, t: 'L\'esame anticipato',
      x: st => `Arriva una mail dalla segreteria: per un impegno del professore, l'esame di ${prossimoEsame(st)} è anticipato di una settimana. Sette giorni in meno. In chat del corso parte il panico in tempo reale, con duecento messaggi in dieci minuti.`,
      s: [
        [`Riorganizzi tutto: tabella nuova, ritmo doppio`, `Una tabella appesa al frigo, i capitoli divisi per giorno, le sere rubate al sonno. Ce la fai, più o meno. La faccia, però, ne porta i segni.`, { studio: 8, energia: -6, caffe: 2 }],
        [`Chiedi al professore se si può spostare il tuo turno`, `Il professore risponde con una mail di due righe, gentilissima: no. Però aggiunge un consiglio su cosa ripassare, e quel consiglio vale oro.`, { studio: 4, ripasso: 1, energia: -1 }],
        [`Esci dalla chat e respiri`, `Duecento messaggi di panico non aggiungono una pagina di studio. Spegni le notifiche, fai una passeggiata e riparti con calma. Il panico, gli altri, lo vivono anche per te.`, { umore: 4, energia: 3, studio: 2 }]
      ] },
    { id: 'bocciatore', anni: DOPO, atto: 0, t: 'Il professore che boccia',
      x: `In facoltà gira una leggenda: il professore del corso di quest'anno, all'orale, boccia uno su due. Dicono che chieda sempre l'ultima pagina del libro, che odi le risposte a memoria, che una volta abbia bocciato chi aveva risposto bene, «per eccesso di sicurezza». Nessuno sa quanto ci sia di vero.`,
      s: [
        [`Vai ad ascoltare un appello, per capire`, `Due ore in fondo all'aula. Il professore è severo ma giusto: chiede ragionamenti, non elenchi. Esci con un'idea molto più chiara di come prepararti.`, { studio: 6, energia: -2, ripasso: 1 }],
        [`Studi anche l'ultima pagina, per sicurezza`, `L'ultima pagina parla di una malattia rarissima, con un nome impronunciabile. La sai a memoria. Non te la chiederà mai nessuno, ma ormai fa parte di te.`, { studio: 5, energia: -3 }],
        [`Smetti di ascoltare le leggende`, `Le leggende, decidi, sono come le sbobine degli altri: comode, rumorose, e piene di buchi. Studi come hai sempre fatto, e dormi meglio.`, { umore: 5, energia: 2, studio: 2 }]
      ] },
    { id: 'quiz', anni: DOPO, atto: 0, t: 'Medicina contro Ingegneria',
      x: `Al pub vicino alla facoltà c'è la serata quiz: sei squadre, premi in birra, e un'antica rivalità fra la squadra di Medicina e quella di Ingegneria. Alla vostra manca una persona. «Servi tu per le domande di scienze», ti scrivono. «E per la musica anni Ottanta, se la sai».`,
      s: [
        [`Ci vai e giochi per vincere`, `Rispondi sui mitocondri, sul nome di un fiume siberiano e, misteriosamente, su un cantante degli anni Ottanta. Vincete per un punto. Ingegneria chiede la rivincita fra un mese.`, { umore: 11, energia: -4, studio: 1 }],
        [`Ci vai, ma solo per un'oretta`, `Un'ora, due giri di domande, una birra. Vi lasciano al terzo posto, ma la tua risposta sui gruppi sanguigni ha fatto scena.`, { umore: 6, energia: -2 }],
        [`Declini: stasera tocca ai libri`, `Alle undici ti arriva una foto: la squadra di Medicina, ultima in classifica, con un cartello «CI MANCAVI». Sorridi e chiudi il libro.`, { studio: 5, umore: -2 }]
      ] },
    { id: 'zia', anni: DOPO, atto: 0, t: 'La foto in camice',
      x: `Qualcuno ti scatta una foto in camice, fuori dal reparto o in laboratorio, e la manda in famiglia. In un'ora la foto fa il giro di tre gruppi di parenti, due paesi e la parrocchia. La zia la stampa e la mette in cornice in salotto, accanto a quella del matrimonio.`,
      s: [
        [`Ti godi il momento`, `Ricevi trentasette messaggi con cuori, camici stilizzati e un «chi l'avrebbe detto» dal cugino. Ti fa ridere, e un po' commuovere.`, { umore: 8 }],
        [`Chiedi di non mandarla più in giro`, `La zia promette. La foto, intanto, è già finita anche sulla bacheca del bar del paese.`, { umore: -1, energia: 1 }],
        [`Rispondi con una foto delle tue occhiaie`, `«Questa è la versione vera». Tutti ridono, la nonna si preoccupa, e il giorno dopo ti arriva un pacco con biscotti e vitamine.`, { umore: 6, energia: 4 }]
      ] },
    { id: 'biblioteca', anni: DOPO, atto: 0, t: 'La guerra dei posti',
      x: `Nella stagione degli esami la biblioteca apre alle otto e alle otto e cinque è piena. Si va in fila sotto la pioggia dalle sette e mezza, e chi arriva tardi trova solo il tavolo vicino ai bagni. {amica} propone un patto: a turno, uno arriva presto e tiene il posto per tutti.`,
      s: [
        [`Accetti il patto, e il primo turno lo fai tu`, `Alle sette e venti sei in fila con un termos di caffè e tre zaini da appoggiare sulle sedie. Il patto funziona per tutta la sessione, e il gruppo non si è mai voluto così bene.`, { studio: 6, energia: -3, umore: 4, aiuto: 1, caffe: 1 }],
        [`Studi a casa, in pigiama, senza fila`, `Niente fila, niente pioggia, niente compagnia. Il pigiama è comodo, ma il letto lì accanto è un nemico subdolo.`, { studio: 3, energia: 3, umore: -2 }],
        [`Scopri un'aula studio segreta all'ultimo piano`, `Un'aula di dipartimento, silenziosa, con le finestre sui tetti. La tieni per te, o quasi: lo dici solo a due persone. Studiare lì è un'altra cosa.`, { studio: 7, umore: 3, energia: -1 }]
      ] },
    { id: 'sonno', anni: [3, 4, 5, 6], atto: 0, t: 'Quattordici ore',
      x: `Domenica ti svegli alle due del pomeriggio, dopo quattordici ore di sonno filato, con un corpo che sembra passato sotto un camion e insieme nuovo di zecca. Fuori c'è il sole. Sul tavolo, il programma della settimana ti guarda con disapprovazione.`,
      s: [
        [`Fai colazione alle tre e poi studi fino a sera`, `Il primo caffè della giornata alle tre del pomeriggio ha un sapore strano. Poi la testa, finalmente riposata, va veloce come non succedeva da settimane.`, { studio: 6, energia: 4 }],
        [`Esci al sole e lasci perdere tutto fino a domani`, `Un giro in bicicletta, un gelato, una telefonata lunga a casa. Il programma aspetta, e tu ti senti un essere umano.`, { umore: 8, energia: 6, studio: -2 }],
        [`Ti senti in colpa e torni a letto`, `Il senso di colpa è un pessimo cuscino. Ti rigiri fino a sera senza studiare né riposare. Lunedì arriva comunque.`, { umore: -5, energia: 2 }]
      ] },
    { id: 'borsa', anni: [2, 3, 4, 5], atto: 2, se: st => mediaDi(st) >= 26, t: 'La borsa di studio',
      x: `Una mail con l'oggetto in maiuscolo: hai vinto la borsa di studio per merito. Non è una fortuna, ma è più di quanto tu abbia mai avuto in banca tutto insieme. In chat la notizia gira in fretta, e qualcuno propone di festeggiare a spese tue.`,
      s: [
        [`Offri una cena a chi ti ha aiutato in questi anni`, `Una tavolata lunga in trattoria, con i compagni di sbobine, la persona dei biscotti, il custode della biblioteca. Spendi un decimo della borsa e guadagni una serata indimenticabile.`, { umore: 10, energia: -2 }],
        [`La metti da parte, per il futuro`, `Un conto di risparmio, un piccolo margine per la specializzazione. Ti dà una sicurezza nuova, silenziosa, che si sente nello stomaco.`, { umore: 5, energia: 2 }],
        [`Compri un computer nuovo e un libro serio`, `Il vecchio computer impiegava tre minuti per aprire un PDF. Il nuovo è velocissimo, e il libro è quello che volevi da un anno.`, { studio: 5, umore: 4 }]
      ] },
    { id: 'congresso', anni: [3, 4, 5, 6], atto: 2, t: 'Il poster',
      x: `Un congresso di studenti di medicina cerca lavori da presentare: si manda un riassunto, e i migliori diventano un poster appeso in un corridoio, con dieci minuti di domande. {amica} ha un'idea e ti propone di farlo insieme. Mancano dieci giorni alla scadenza.`,
      s: [
        [`Ci state, e lo presentate`, `Dieci giorni di bibliografia, grafici rifatti tre volte e un poster stampato all'ultimo minuto. Al congresso un professore di un'altra università vi fa due domande difficili e poi vi chiede il contatto. Il vostro lavoro vince una menzione.`, { studio: 7, umore: 8, energia: -5, caffe: 1 }],
        [`Le dai una mano, ma senza firmarlo`, `Le correggi i grafici e l'inglese una sera. Il poster lo presenta lei, e alla fine nei ringraziamenti c'è il tuo nome.`, { studio: 3, aiuto: 1, energia: -2 }],
        [`Non è il momento: rimandate`, `Rimandare un'idea è il modo più comune per perderla. Questa, almeno, resta su un foglio nel cassetto.`, { energia: 2, umore: -2 }]
      ] },

    /* ----- negli anni di corsia ----- */
    { id: 'specializzando', anni: CLINICI, atto: 0, t: 'Le tre di notte',
      x: `Prima notte di guardia come studente, insieme a uno specializzando con la barba di tre giorni e un panino in tasca. Alle tre la corsia è silenziosa, ci sono solo i monitor e una macchinetta che fa caffè imbevibile. Lui si siede accanto a te e chiede: «Sai leggere un elettrocardiogramma? Davvero, intendo».`,
      s: [
        [`Ti fai insegnare tutto, tracciato per tracciato`, `Fino alle cinque ti fa leggere ritmi, assi, onde, tutti i tracciati della notte. A un certo punto vedi una fibrillazione atriale prima di lui, e lui ride: «Allora non ho perso tempo».`, { studio: 9, energia: -5, umore: 5, caffe: 1 }],
        [`Gli chiedi com'è, la vita da specializzando`, `Ti racconta di turni infiniti, di un paziente che non dimenticherà mai, di quanto ama il suo lavoro nonostante tutto. Alle sei, tornando a casa, hai le idee un po' più chiare sul futuro.`, { umore: 6, energia: -4, studio: 2 }],
        [`Ti addormenti sulla sedia della guardiola`, `Ti sveglia lui alle sei, con un caffè: «Capita a tutti, la prima notte». Un po' di imbarazzo, in compenso qualche ora di sonno rubata alla guardia.`, { energia: 2, umore: -3, studio: 1 }]
      ] },
    { id: 'letto12', anni: CLINICI, atto: 0, t: 'Il signore del letto dodici',
      x: `Il signor Enrico, letto dodici, ottantanove anni, ha fatto il ferroviere, ha visto la guerra da bambino e ha un'opinione su tutto, compresi i tuoi esami. Ogni mattina, quando passi, ti chiama: «Vieni qua, che ti racconto una cosa». Il reparto è pieno, e la specializzanda ti aspetta.`,
      s: [
        [`Ti fermi cinque minuti ogni mattina`, `Treni a vapore, una fidanzata a Trieste, un capostazione terribile. Cinque minuti al giorno per due settimane. Il giorno delle dimissioni ti regala il suo fischietto da ferroviere: «Per quando dovrai farti sentire».`, { umore: 9, studio: 1, energia: -1 }],
        [`Gli prometti che ti fermi a fine giro, e lo fai`, `A fine giro ti siedi accanto al letto mezz'ora. Ti racconta tutto, e tu ti accorgi che la sua anamnesi, così, la sai meglio di chiunque altro.`, { umore: 7, studio: 3, energia: -2 }],
        [`Sorridi e tiri dritto: c'è da lavorare`, `Lui ti saluta con la mano, ogni mattina, anche se non ti fermi. Il giorno delle dimissioni non ci sei, e ti dispiace più di quanto pensassi.`, { studio: 4, umore: -3 }]
      ] },
    { id: 'addio', anni: CLINICI, atto: 0, peso: .8, t: 'Il letto vuoto',
      x: `La signora del letto quattro, quella che ti chiamava per nome e ti chiedeva sempre se avevi mangiato, è morta stanotte. Stamattina il letto è rifatto, il comodino vuoto. La specializzanda te lo dice in corridoio, piano, con una mano sulla spalla. È la prima volta che succede a qualcuno che conoscevi.`,
      s: [
        [`Ne parli con il tutor, a fine turno`, `Il tutor si siede con te in una stanza vuota e ti racconta della prima volta che è successo a lui. Non ti dice che passa: ti dice che si impara a portarselo dietro. Quando esci, il peso è un po' più leggero.`, { umore: 2, energia: -2, studio: 3 }],
        [`Esci a camminare lungo il fiume, senza compagnia`, `Cammini due ore senza meta, con le cuffie spente. Ti viene in mente la sua voce, il modo in cui diceva il tuo nome. Torni a casa con le gambe stanche, ma con un po' di pace.`, { umore: -2, energia: -3 }],
        [`Scrivi una lettera alla famiglia e la lasci in reparto`, `Poche righe: che era una persona gentile, che ti chiedeva sempre se avevi mangiato. Una settimana dopo la figlia passa in reparto a ringraziare, e ti abbraccia senza dire niente.`, { umore: 4, energia: -1, aiuto: 1 }]
      ] },
    { id: 'parenti', anni: CLINICI, atto: 0, t: 'Il corridoio',
      x: `In corridoio un uomo alza la voce: vuole sapere cos'ha suo padre, subito, e tu sei l'unico camice nei paraggi. Gli altri sono tutti in una stanza per un'urgenza. «Lei lavora qui, no? E allora mi spieghi!». Due infermieri si girano a guardare.`,
      s: [
        [`Lo fai sedere, ascolti e vai a chiamare chi può rispondere`, `Lo fai sedere, gli porti un bicchiere d'acqua, ascolti la sua paura. Poi chiami il medico di guardia. Più tardi l'uomo ti cerca per scusarsi: «Mi ha fatto bene che qualcuno mi stesse a sentire».`, { umore: 6, energia: -2, aiuto: 1, studio: 2 }],
        [`Spieghi che stai ancora studiando e non puoi dire niente`, `È la verità, ma detta così lo fa arrabbiare ancora di più. Arriva un'infermiera e risolve tutto con due frasi. Tu prendi nota: il come conta quanto il cosa.`, { studio: 3, umore: -3 }],
        [`Provi a spiegare quello che hai sentito al giro visite`, `Gli dici le due cose che sai, e gliele dici male. Il medico, arrivando, deve correggerti davanti a lui. Lezione imparata: certe parole, per ora, non sono tue.`, { umore: -5, studio: 4, energia: -1 }]
      ] },
    { id: 'codicerosso', anni: CLINICI, atto: 0, t: 'Codice rosso',
      x: `Pronto soccorso, sabato sera. Alle undici arriva un codice rosso: incidente in moto, ragazzo di vent'anni. La sala d'emergenza si riempie in un attimo di gente, voci, numeri. Qualcuno ti mette in mano una sacca di fisiologica: «Tienila alta. E non svenire».`,
      s: [
        [`Tieni la sacca e guardi tutto, senza perdere un gesto`, `Venti minuti che sembrano due. Vedi lavorare una squadra come un'orchestra: nessuno urla, tutti sanno cosa fare. Il ragazzo si stabilizza. Tu, dopo, hai le mani che tremano e una voglia enorme di imparare a far parte di quell'orchestra.`, { studio: 7, umore: 6, energia: -5 }],
        [`Chiedi di aiutare con il massaggio cardiaco, se serve`, `Serve. Per due minuti, a turno, conti ad alta voce e spingi. Poi il cuore riparte. Non saprai mai quanto c'entravi tu, e non importa.`, { studio: 6, umore: 9, energia: -6 }],
        [`Esci un attimo: è troppo`, `Esci, respiri, bevi un sorso d'acqua sul gradino del pronto soccorso. Un'infermiera esce a vedere come stai: «Capita a tutti, la prima volta». Rientri dopo dieci minuti.`, { energia: -2, umore: -3, studio: 2 }]
      ] },
    { id: 'anamnesi', anni: [5, 6], atto: 0, t: 'Lei faccia l\'anamnesi',
      x: `Ambulatorio del giovedì. Il tutor entra, guarda l'orologio e ti indica la sedia dietro la scrivania: «Oggi la prima visita la fai tu. Io sto qui dietro e non parlo». Entra una signora con una cartellina piena di esami e un'aria preoccupata.`,
      s: [
        [`Parti dal perché è venuta, e la lasci parlare`, `Lasci che racconti, fai domande aperte, poi stringi. Venti minuti dopo hai un'ipotesi sensata e una paziente più tranquilla. Il tutor, alla fine, dice solo: «La prossima la fa ancora lei».`, { studio: 7, umore: 8, energia: -3 }],
        [`Segui la scaletta dell'anamnesi, punto per punto`, `Familiare, fisiologica, patologica remota e prossima: non dimentichi niente. È un'anamnesi da manuale, un po' rigida, ma completa. Il tutor annuisce e ti suggerisce di guardare di più la paziente e meno il foglio.`, { studio: 6, energia: -2 }],
        [`Ti blocchi e chiedi al tutor di cominciare lui`, `Il tutor comincia e poi, a metà, ti passa la palla con un'occhiata. Finisci tu, con la voce un po' incerta. La prossima volta, decidi, si parte da subito.`, { studio: 4, umore: -3 }]
      ] },
    { id: 'osce', anni: CLINICI, atto: 2, t: 'L\'attore',
      x: `Simulazione d'esame pratico: dieci stanze, dieci casi, sette minuti ciascuno. Nella stanza sei ti aspetta un attore che interpreta un paziente con dolore al petto, e lo interpreta benissimo: suda, si tiene il braccio, ti guarda spaventato. Un esaminatore, in un angolo, prende appunti senza alzare gli occhi.`,
      s: [
        [`Fai tutto come se fosse vero`, `Ti presenti, chiedi, visiti, spieghi. Per sette minuti dimentichi che è un attore. Quando suona il campanello, lui ti stringe la mano e torna se stesso: «Brava persona, si vede». L'esaminatore sorride.`, { studio: 7, umore: 7, energia: -3 }],
        [`Corri sulla lista delle cose da fare, per non dimenticarne nessuna`, `Le fai tutte, in sei minuti e mezzo. Peccato che a metà il paziente ti abbia chiesto se stava morendo, e la tua risposta sia stata la domanda successiva della lista.`, { studio: 5, umore: -2, energia: -2 }],
        [`Ridi per il nervoso e ricominci da capo`, `Una risata nervosa, un «scusi», un respiro. Al secondo tentativo va bene. L'attore, gentile, finge di non aver notato niente.`, { studio: 4, umore: 2, energia: -1 }]
      ] },
    { id: 'piazza', anni: [5, 6], atto: 2, t: 'In piazza',
      x: `Sabato c'è una manifestazione per la sanità pubblica: ospedali che chiudono reparti, pronto soccorso senza medici, liste d'attesa infinite. Medici, infermieri e studenti in camice sfileranno insieme dalla stazione alla piazza. Qualcuno ti chiede di reggere lo striscione degli studenti.`,
      s: [
        [`Reggi lo striscione in prima fila`, `Tre ore di corteo, un discorso di un'infermiera che fa piangere mezza piazza, una foto in prima pagina sul giornale locale con te in mezzo, in camice. Torni a casa con la sensazione di far parte di qualcosa di più grande.`, { umore: 9, energia: -4, aiuto: 1 }],
        [`Partecipi, in mezzo alla folla`, `Cammini con i tuoi compagni, ascolti i discorsi, applaudi. Non è molto, ti dici, ma esserci conta.`, { umore: 5, energia: -2 }],
        [`Resti a studiare, ma segui la diretta`, `La diretta va a scatti, ma vedi la piazza piena. Ti prometti di esserci, la prossima volta. E intanto studi, per indossare quel camice anche tu.`, { studio: 5, umore: -1 }]
      ] },
    { id: 'ssm', anni: [6], atto: 0, t: 'Diecimila quiz',
      x: `Il concorso per la specializzazione si avvicina, e l'app dei quiz ti informa che ne hai fatti 4.312 su 10.000, con il 64% di risposte giuste. Nella classifica del gruppo sei a metà. {amico} ha fatto 9.800 quiz e ha l'aria di chi non dorme da agosto.`,
      s: [
        [`Cento quiz al giorno, senza saltarne uno`, `Cento quiz ogni sera, prima di dormire. La percentuale sale di un punto alla settimana. A febbraio sogni le risposte, e qualche volta sono perfino giuste.`, { studio: 9, energia: -5, umore: -2, caffe: 1 }],
        [`Studi gli argomenti, non i quiz`, `Rileggi capitoli interi invece di inseguire le domande. La percentuale sale più piano, ma le cose, adesso, le capisci davvero.`, { studio: 7, energia: -2 }],
        [`Disinstalli l'app per una settimana`, `Una settimana senza classifica. Ti accorgi che la classifica ti stava mangiando il sonno. Quando la reinstalli, la guardi con altri occhi.`, { umore: 7, energia: 5, studio: -2 }]
      ] },
    /* ----- negli anni del laboratorio e delle prime corsie (secondo e terzo) ----- */
    { id: 'blsd', anni: PRECLINICI, atto: 0, t: 'Il manichino',
      x: `Corso di rianimazione cardiopolmonare: un'aula con dieci manichini sdraiati per terra, un istruttore del 118 con la voce da sergente e un defibrillatore finto che parla con una voce da navigatore satellitare. «Trenta compressioni e due insufflazioni. Forte e veloce. Chi comincia?».`,
      s: [
        [`Cominci tu, e dai tutto`, `Cinque centimetri di profondità, cento compressioni al minuto, il ritmo di una canzone dei Bee Gees in testa. Dopo due minuti hai le braccia di gelatina e il certificato in mano. Un giorno, forse, servirà davvero.`, { studio: 5, umore: 6, energia: -4 }],
        [`Guardi gli altri e poi provi`, `Guardando gli errori degli altri, al tuo turno vai liscio. L'istruttore ti usa come esempio, e tu fingi di non arrossire.`, { studio: 6, energia: -2, umore: 3 }],
        [`Fai il minimo per il certificato`, `Il certificato arriva lo stesso, per posta. Ogni tanto, però, ti chiedi se sapresti davvero cosa fare, in mezzo alla strada.`, { energia: 1, studio: 1, umore: -1 }]
      ] },
    { id: 'piastre', anni: [3], atto: 2, t: 'Le piastre',
      x: `Esercitazione di microbiologia: ognuno appoggia un dito su una piastra di coltura e la lascia in incubatrice. Una settimana dopo, sulla tua, è cresciuta una piccola città di colonie colorate. Sulla piastra di {amico}, invece, una sola colonia enorme, di un giallo che non promette niente di buono.`,
      s: [
        [`Le classificate insieme, colonia per colonia`, `Colorazione, microscopio, catalasi: in un pomeriggio riconoscete quattro batteri diversi. Quello giallo è innocuo, ma {amico} si lava le mani per tre giorni di fila.`, { studio: 7, umore: 5, energia: -2 }],
        [`Fotografi tutto e fai lo schema per il gruppo`, `Lo schema, con le foto delle piastre e le caratteristiche di ogni colonia, gira in tutta l'aula. A giugno sarà lo schema più scaricato dell'anno.`, { studio: 5, aiuto: 1, energia: -2 }],
        [`Prendi in giro {amico} per tutta la settimana`, `«Batterio giallo» diventa il suo soprannome per un mese. Lui si vendica disegnando un microbo con la tua faccia sulla lavagna. Pari.`, { umore: 7, studio: 1 }]
      ] },
    { id: 'cucina', anni: PRECLINICI, atto: 0, se: st => st.casa !== 'treno', t: 'Pasta, tonno e basta',
      x: `Ti accorgi che da tre settimane mangi solo pasta al tonno, crackers e qualcosa di surgelato che si chiama «misto». Il fisiologo, a lezione, ha appena spiegato cosa succede a un organismo senza vitamine. La lezione sembra scritta per te.`,
      s: [
        [`Impari a cucinare tre piatti veri`, `Una minestra, un pollo al forno, una torta salata. Il primo tentativo è un disastro, il terzo è commestibile, il decimo è buono. La domenica cucini per tutti.`, { energia: 6, umore: 6, studio: -2 }],
        [`Ti organizzi con un gruppo di spesa e cucina condivisa`, `In quattro, a turno, si cucina per tutti la sera. Si mangia meglio, si spende meno, e la cena diventa il momento più bello della giornata.`, { energia: 5, umore: 7, aiuto: 1, studio: -1 }],
        [`Integratori e tanta buona volontà`, `Un barattolo di vitamine in bella vista. La pasta al tonno resta, ma adesso almeno ha un alibi.`, { energia: 2, studio: 2 }]
      ] },

    /* ----- le catene: dal primo anno in poi ----- */
    { id: 'anniversario', anni: [2], atto: 0, se: st => !!st.flag.cuore, peso: 4, t: 'Un anno dal ponte',
      x: `È passato un anno dalla sera sul ponte coperto. La persona del terzo banco ti scrive alle sette del mattino: «Stasera ho prenotato. Non chiedere dove». Tu hai un appello fra cinque giorni e il programma ancora a metà.`,
      s: [
        [`Ci vai, e per una sera esistete solo voi`, `Una trattoria in collina, una candela storta, un biglietto scritto a mano. Parlate del futuro come se fosse una cosa da costruire insieme. Il programma, domani, va avanti con un altro passo.`, { umore: 13, energia: -2, studio: -2, flag: 'cuore2' }],
        [`Proponi di festeggiare dopo l'appello`, `«Dopo l'appello, giuro». Un sorriso un po' deluso, poi un abbraccio: «Allora la cena la paghi tu». Dopo l'appello festeggiate davvero, doppio.`, { umore: 6, studio: 3, flag: 'cuore2' }],
        [`Ti dimentichi, e te ne accorgi a mezzanotte`, `Il messaggio delle sette era rimasto lì, non letto. Il giorno dopo ti scusi con un mazzo di fiori e una spiegazione che non spiega niente. Qualcosa, però, si incrina.`, { umore: -8, studio: 2 }]
      ] },
    { id: 'lontani', anni: [4], atto: 0, se: st => !!st.flag.cuore2, peso: 4, t: st => st.flag.erasmus ? 'Due fusi orari' : 'Sei mesi lontano',
      x: st => st.flag.erasmus ? `Tu a {citta}, la persona del terzo banco a casa, con un'ora di fuso e due vite che corrono a velocità diverse. Le videochiamate si accorciano, i messaggi arrivano di notte. Stasera, al telefono, c'è un silenzio un po' troppo lungo.` : `La persona del terzo banco parte per sei mesi di tirocinio in un'altra città. Alla stazione vi salutate come in un film, poi cominciano le videochiamate, i fusi diversi degli orari di reparto, i messaggi che arrivano di notte. Stasera, al telefono, c'è un silenzio un po' troppo lungo.`,
      s: [
        [`Prendi un treno il venerdì e fai una sorpresa`, `Sei ore di viaggio, una rosa comprata in stazione, un campanello suonato alle undici di sera. La faccia che ti apre la porta vale ogni chilometro. Il silenzio, da quella sera, sparisce.`, { umore: 12, energia: -6, studio: -3, flag: 'cuore3' }],
        [`Vi date un appuntamento fisso, ogni sera alle dieci`, `Dieci minuti ogni sera, anche dopo il turno più lungo, anche solo per dirsi buonanotte. Diventano il momento più importante della giornata.`, { umore: 8, energia: -2, flag: 'cuore3' }],
        [`Proponi di prendervi una pausa`, `Una pausa, dite, solo per respirare. A volte le pause funzionano, a volte diventano un punto. Lo saprete con il tempo.`, { umore: -9, studio: 3 }]
      ] },
    { id: 'festival', anni: [3], atto: 0, se: st => !!st.flag.band2, peso: 4, t: '{band} al festival',
      x: `Arriva una mail che nessuno di voi si aspettava: {band} è stata scelta per suonare a un festival estivo, sul palco piccolo, alle sei del pomeriggio, fra un gruppo punk e un cantautore. Per prepararsi servono prove tutte le sere per un mese, proprio nel mese degli esami.`,
      s: [
        [`Accettate: prove tutte le sere`, `Un mese di cantina, birre calde e scalette riscritte dieci volte. Al festival, alle sei, davanti a quattrocento persone, il pezzo nuovo viene giù come una frana. Qualcuno, sotto il palco, conosce già le parole.`, { umore: 14, energia: -6, studio: -4, flag: 'band3' }],
        [`Accettate, ma prove solo nel fine settimana`, `Meno prove, più nervi. Al festival un paio di attacchi sbagliati, ma il pubblico non se ne accorge e balla lo stesso. Esperienza fatta, esami salvi.`, { umore: 9, energia: -3, studio: -1, flag: 'band3' }],
        [`Lasci il posto alle tastiere a un sostituto`, `Il sostituto è bravo. Tu guardi il concerto dal pubblico, con un nodo in gola e un esame in meno da temere.`, { studio: 4, umore: -6 }]
      ] },
    { id: 'campionato', anni: [3], atto: 2, se: st => !!st.flag.regata, peso: 4, t: 'Il campionato universitario',
      x: `Il vostro equipaggio si è qualificato per il campionato nazionale universitario di canottaggio, su un lago del nord, a fine maggio. L'allenatore vuole allenamenti all'alba tutti i giorni, e la gara cade una settimana prima dell'appello di giugno.`,
      s: [
        [`Ci vai: sveglia alle cinque per due mesi`, `Due mesi di alba sul fiume, mani spaccate e una disciplina che non sapevi di avere. Al campionato arrivate terzi, per un soffio. Sul podio, fra spruzzi di lago e di champagne finto, siete la squadra più felice d'Italia.`, { umore: 13, energia: -6, studio: -3, flag: 'regata2' }],
        [`Ci vai, ma studi in pullman e in albergo`, `Studi in pullman, in albergo, perfino sul pontile prima della partenza. In gara arrivate quinti; agli esami, invece, ti presenti con il programma fatto.`, { umore: 8, energia: -4, studio: 2, flag: 'regata2' }],
        [`Rinunci e lasci il posto a una riserva`, `L'equipaggio parte senza di te e arriva quarto. Ti mandano una foto: un remo con scritto il tuo nome a pennarello. «Eri con noi lo stesso».`, { studio: 5, umore: -5 }]
      ] },
    { id: 'notte118', anni: [4], atto: 0, se: st => !!st.flag.soccorso2, peso: 4, t: 'Una notte di pioggia',
      x: `Sabato notte, turno in ambulanza con l'equipaggio dei volontari. Piove a dirotto. Alle due arriva una chiamata: un uomo a terra in una casa di campagna, a venti minuti di strada. Quando arrivate, la moglie vi apre la porta con le mani che tremano. In equipaggio, stavolta, sei la persona che ne sa di più di medicina.`,
      s: [
        [`Prendi in mano la situazione, con calma`, `Valuti, chiedi, misuri, comunichi con la centrale: tutto in ordine, come ti hanno insegnato. In ospedale scoprono un infarto, preso in tempo. Il medico del pronto soccorso, uscendo, chiede chi ha fatto la prima valutazione.`, { studio: 6, umore: 11, energia: -6, flag: 'soccorso3' }],
        [`Lavori in squadra e lasci guidare il capo equipaggio`, `Il capo equipaggio guida, tu fai la tua parte senza sbagliare un gesto. In ambulanza, tornando, ti dice: «Con te in squadra si lavora bene».`, { studio: 4, umore: 8, energia: -5, flag: 'soccorso3' }],
        [`Il turno lo salti: ci sono gli esami`, `Il turno lo copre qualcun altro. La domenica leggi sul giornale di un salvataggio fatto nella notte dal tuo equipaggio, e senti una specie di nostalgia.`, { studio: 5, umore: -4 }]
      ] },
    { id: 'vaso', anni: [2], atto: 0, se: st => !!st.flag.fiorita, peso: 4, t: 'Un vaso più grande',
      x: `{pianta} è cresciuta così tanto che il vaso di plastica si è crepato, e le radici escono dal fondo come dita curiose. In vivaio ti dicono che, se continua così, fra qualche anno avrà bisogno di terra vera, non di un davanzale.`,
      s: [
        [`Compri un vaso di terracotta enorme e la rinvasi`, `Un pomeriggio intero con le mani nella terra, sul balcone, con un tutorial e molta pazienza. {pianta}, nel vaso nuovo, sembra respirare meglio. Anche tu.`, { umore: 8, energia: -2, flag: 'pianta2' }],
        [`Chiedi al giardiniere della facoltà un consiglio`, `Il giardiniere, un signore taciturno, ti dà un sacco di terriccio buono e un'idea: «Quando sarà grande, portala da me». Ve lo segnate entrambi.`, { umore: 6, flag: 'pianta2' }],
        [`La poti per tenerla piccola`, `Più piccola, più ordinata, più facile da gestire. Qualcosa, però, nel modo in cui cresce, ti sembra meno allegro.`, { energia: 2, umore: -2 }]
      ] },
    { id: 'albero', anni: [6], atto: 0, se: st => !!st.flag.pianta2, peso: 5, t: 'Terra vera',
      x: `{pianta} non sta più in nessun vaso. È alta quasi quanto te, ha un tronco vero e foglie che cambiano colore con le stagioni. Il giardiniere della facoltà la guarda con rispetto: «Nel giardino, vicino alla fontana, c'è un posto. Se vuole».`,
      s: [
        [`La piantate insieme, nel giardino della facoltà`, `Una mattina di primavera, con una vanga prestata e mezza aula a guardare. Il giardiniere mette una targhetta di legno con il suo nome. Adesso, ogni volta che passi di lì, c'è qualcuno che ti saluta.`, { umore: 12, energia: -2, flag: 'albero' }],
        [`La regali al dottor Ferri, per il giardino del paese`, `La porti in Panda fino al paese, legata con le cinghie. Al dottore brillano gli occhi. Adesso cresce davanti all'ambulatorio, al sole, fra due panchine.`, { umore: 9, energia: -2, aiuto: 1 }],
        [`La tieni con te, nel vaso più grande che trovi`, `Un vaso enorme, sul balcone, che pesa come un pianoforte. Il prossimo trasloco sarà un'impresa, ma non te la senti di separarti da lei.`, { umore: 5 }]
      ] },
    { id: 'senato', anni: [4], atto: 0, se: st => !!st.flag.rappresentante, peso: 4, t: 'Le elezioni del Senato',
      x: `Dopo tre anni in consiglio di corso ti chiedono di candidarti al Senato accademico, dove si decide di tutta l'università: aule, tasse, servizi. Servono firme, assemblee in ogni facoltà e una campagna di un mese, in pieno semestre.`,
      s: [
        [`Ti candidi e fai una campagna seria`, `Un mese di assemblee, volantini, caffè con chiunque. Il giorno dello spoglio vinci per quarantatré voti. Alla prima seduta, davanti al rettore, ti tremano le gambe; alla terza fai approvare l'apertura serale delle aule studio.`, { umore: 11, energia: -6, studio: -3, aiuto: 1, flag: 'senato' }],
        [`Ti candidi, ma senza trascurare lo studio`, `Una campagna fatta di poche assemblee e molti messaggi. Vinci per sette voti, al riconteggio. Ti basta.`, { umore: 7, energia: -4, flag: 'senato' }],
        [`Passi la mano a chi viene dopo`, `Aiuti una matricola sveglia a fare la sua campagna. Vince lei, e alla prima seduta ti manda un messaggio: «Grazie, senza di te non ci sarei».`, { umore: 4, aiuto: 1, studio: 2 }]
      ] },
    { id: 'editore', anni: [3], atto: 0, se: st => !!st.flag.virale, peso: 4, t: 'La mail della casa editrice',
      x: `Ti scrive una casa editrice di manuali universitari: hanno visto i tuoi schemi del primo anno, condivisi da migliaia di persone, e vorrebbero farne un libro. Contratto, editor, una scadenza a giugno. Il lavoro è tanto, e cade proprio in mezzo all'anno più denso.`,
      s: [
        [`Firmi e ti metti al lavoro`, `Sei mesi di schemi ridisegnati, revisioni, mail con l'editor alle undici di sera. A giugno il libro esiste, con il tuo nome in copertina. Lo tieni in mano in libreria come un neonato.`, { umore: 12, energia: -5, studio: 2, flag: 'libro' }],
        [`Firmi, ma con una scadenza più lunga`, `Ottieni un anno invece di sei mesi. Il libro uscirà più tardi, ma uscirà, e intanto gli esami vanno avanti.`, { umore: 7, energia: -2, flag: 'libro' }],
        [`Rifiuti: gli schemi restano gratis per tutti`, `Rispondi con gentilezza che gli schemi restano liberi. In rete, quando lo racconti, ti arrivano diecimila cuori e due proposte di matrimonio.`, { umore: 6, aiuto: 1 }]
      ] },
    { id: 'veterinario', anni: [4], atto: 0, se: st => !!st.flag.gatto, peso: 4, t: 'Ipotalamo non mangia',
      x: `Da due giorni Ipotalamo non mangia, dorme in un angolo e non ti salta più sul libro. Hai studiato abbastanza per riconoscere che qualcosa non va, e abbastanza poco veterinaria per non sapere cosa. La clinica veterinaria è aperta anche la domenica, e costa.`,
      s: [
        [`Lo porti subito dalla veterinaria`, `Un'infezione, presa in tempo. Una settimana di antibiotico nascosto nel prosciutto, e Ipotalamo torna a dormire sui tuoi appunti con la solita arroganza. La veterinaria ti dice che hai fatto la diagnosi giusta: «Ha occhio, lei».`, { umore: 10, energia: -2, flag: 'gatto2' }],
        [`Aspetti un giorno, osservandolo`, `Il giorno dopo peggiora, e corri in clinica. Va tutto bene lo stesso, ma la notte prima non hai chiuso occhio.`, { umore: 3, energia: -5, flag: 'gatto2' }],
        [`Chiedi consiglio alla chat del corso`, `Trentadue diagnosi diverse, di cui tre molto creative. Alla fine porti il gatto dalla veterinaria comunque, con un giorno di ritardo. Ipotalamo ti guarda con disprezzo per una settimana.`, { umore: -2, energia: -2 }]
      ] },
    { id: 'ultimotreno', anni: [3], atto: 0, se: st => !!(st.flag.pendolari && st.flag.signora), peso: 4, t: 'L\'ultimo viaggio della signora',
      x: `La signora del 6:42, quella che dal primo anno ti interroga in treno e ti porta i biscotti, va in pensione. Venerdì è il suo ultimo viaggio. Gli altri pendolari stanno organizzando qualcosa, e qualcuno ti chiede di fare un discorso nella carrozza tre.`,
      s: [
        [`Fai il discorso, con i biscotti`, `Un discorso di due minuti, fra Bologna e la galleria, con la voce che si incrina alla fine. La signora piange, il capotreno applaude, e la carrozza intera canta. Prima di scendere ti lascia il suo posto: «Ora tocca a te, interrogare le matricole».`, { umore: 12, energia: -1, flag: 'pendolare2' }],
        [`Organizzi un regalo di tutti i pendolari`, `Un album con le foto e i messaggi di tutta la linea: studenti, operai, un pensionato che prende il treno solo per chiacchierare. Lei lo sfoglia piano, fino all'ultima pagina.`, { umore: 9, aiuto: 1, flag: 'pendolare2' }],
        [`Le dai un abbraccio veloce e torni ai libri`, `Un abbraccio, un «grazie di tutto». Lei capisce, e ti fa l'ultimo regalo: un pacco di biscotti per la sessione.`, { umore: 3, studio: 2 }]
      ] },
    { id: 'proposta', anni: [4], atto: 2, se: st => !!st.flag.erasmus2, peso: 5, t: 'Il direttore del reparto',
      x: `Alla fine del semestre a {citta}, il direttore del reparto ti chiama nel suo studio. Fuori piove, sulla scrivania ci sono due tazze di caffè. «Lei ha lavorato bene. Dopo la laurea, se vuole, qui c'è posto per la specializzazione. Ci pensi». Ti porge un biglietto da visita.`,
      s: [
        [`Gli dici che ci penserai seriamente`, `Esci con il biglietto da visita in tasca e il cuore che batte forte. Quella sera chiami casa, e per la prima volta dici ad alta voce che potresti non tornare.`, { umore: 10, energia: -1, flag: 'erasmus3' }],
        [`Ringrazi, ma il tuo posto è a casa`, `Lo ringrazi davvero, e lui capisce. Prima di salutarti ti scrive una lettera di referenze che, ti dicono, apre molte porte.`, { umore: 5, studio: 3 }],
        [`Chiedi tempo fino alla laurea`, `«Il tempo che vuole», sorride. Il biglietto finisce nel portafoglio, dietro la tessera della biblioteca. Ogni tanto lo tiri fuori e lo guardi.`, { umore: 6, flag: 'erasmus3' }]
      ] },
    { id: 'sutura', anni: [6], atto: 0, se: st => !!st.flag.sala, peso: 4, t: 'Il primo punto',
      x: `Internato in chirurgia, sesto anno. Il chirurgo che ti aveva visto tenere il divaricatore al quarto anno si ricorda di te. A fine intervento ti passa il porta-aghi: «La cute la chiude lei. Punti staccati. Con calma».`,
      s: [
        [`Chiudi, punto dopo punto, senza fretta`, `Dodici punti. Il primo è storto, il sesto è decente, il dodicesimo è bello. Il chirurgo li guarda uno a uno, poi dice: «Domani c'è un'altra colecisti. Venga alle sette». Esci dalla sala camminando a un palmo da terra.`, { studio: 6, umore: 12, energia: -4, flag: 'chirurgia' }],
        [`Chiedi di vedere prima come si fa, ancora una volta`, `Ti mostra tre punti, lentamente, spiegando ogni gesto. Poi tocca a te, e i tuoi assomigliano ai suoi. Quasi.`, { studio: 7, umore: 7, energia: -3, flag: 'chirurgia' }],
        [`Ringrazi, ma lasci fare allo specializzando`, `Lo specializzando chiude in cinque minuti. Tu guardi e prendi appunti. Il chirurgo, uscendo, non dice niente, ma il suo sguardo dice: peccato.`, { studio: 4, umore: -3 }]
      ] },
    { id: 'disegni', anni: [5], atto: 2, peso: 1.5, t: 'Il reparto dei disegni',
      x: `La pediatria ha le pareti coperte di disegni: soli giganti, medici con il fonendo più grande della testa, un ospedale a forma di castello. Una bambina di sei anni, letto due, ti chiede di disegnare con lei mentre aspetta gli esami. Ha paura degli aghi e una scatola di pennarelli nuova.`,
      s: [
        [`Ti siedi per terra e disegnate un castello insieme`, `Un castello con le torri e un drago gentile. Durante il prelievo lei guarda il drago e non piange. Quando la dimettono, il disegno è attaccato al tuo armadietto, con il suo nome e il tuo.`, { umore: 11, studio: 2, energia: -2, flag: 'pediatria' }],
        [`Le racconti una storia mentre l'infermiera prepara`, `Una storia inventata su un globulo bianco coraggioso. Il prelievo passa in un attimo. Lei vuole sapere come va a finire, e domani tocca a te raccontarlo.`, { umore: 9, studio: 3, flag: 'pediatria' }],
        [`Le sorridi, ma hai il giro da finire`, `Le lasci un adesivo a forma di stella e corri via. Lo attacca sul pigiama, e ti saluta ogni volta che passi.`, { studio: 4, umore: 2 }]
      ] },
    { id: 'neonati', anni: [6], atto: 0, se: st => !!st.flag.pediatria, peso: 4, t: 'La terapia intensiva neonatale',
      x: `Una notte di internato in terapia intensiva neonatale: incubatrici, luci basse, monitor che segnano battiti velocissimi. Un bambino nato a ventotto settimane pesa quanto un pacco di zucchero. La neonatologa ti chiede di aiutarla con la prima poppata di latte al sondino.`,
      s: [
        [`Lo fai, con mani leggerissime`, `Pochi millilitri, una siringa, il respiro trattenuto. Il piccolo stringe un dito della neonatologa con tutta la sua forza. All'alba esci con la certezza assoluta di cosa vuoi fare nella vita.`, { umore: 12, studio: 4, energia: -5, flag: 'pediatria2' }],
        [`Stai accanto ai genitori, nella stanza di attesa`, `Una madre e un padre stanchissimi, una tazza di tè, poche parole. Alla fine della notte la madre ti dice: «Grazie per la compagnia». Torni a casa con il cuore pesante e pieno.`, { umore: 8, aiuto: 1, energia: -4, flag: 'pediatria2' }],
        [`Osservi da lontano e prendi appunti`, `Prendi appunti su tutto: valori, farmaci, tempi. Impari tanto, ma ti sembra di aver guardato una cosa enorme attraverso un vetro.`, { studio: 6, energia: -2 }]
      ] },
    { id: 'elective', anni: [5], atto: 1, peso: 1.5, t: 'Un mese dall\'altra parte del mondo',
      x: `Un'associazione di volontariato cerca studenti del quinto anno per un mese in un ospedale di missione, in un paese dove un medico ogni ventimila persone è un lusso. Si parte ad agosto. Serve una lettera di motivazione, tre vaccini e una buona dose di coraggio.`,
      s: [
        [`Mandi la domanda e ti prepari`, `Scrivi la lettera di getto, alle due di notte, e la rileggi la mattina senza cambiare una virgola. A dicembre arriva la risposta: si parte ad agosto. Prenoti i vaccini il giorno stesso.`, { umore: 9, energia: -2, flag: 'africa' }],
        [`Prima ti informi bene, parlando con chi c'è stato`, `Un caffè con una specializzanda che ci è stata due anni fa. Ti racconta tutto, il bello e il difficile. La domanda la mandi dopo, con le idee chiare. Ti prendono.`, { umore: 6, studio: 2, flag: 'africa' }],
        [`Non è il momento: forse dopo la laurea`, `Lo segni sull'agenda, alla pagina dell'anno dopo. Le cose segnate sull'agenda dell'anno dopo, si sa, hanno un loro destino.`, { studio: 3, energia: 1 }]
      ] },
    { id: 'diario', anni: [2], atto: 0, peso: 1.2, t: 'Il quaderno nero',
      x: `Una sera, dopo una giornata storta, apri un quaderno nero comprato due anni fa e mai usato, e cominci a scrivere: di una lezione, di un paziente del tirocinio, di una frase sentita in mensa. Scrivi tre pagine senza fermarti. Il giorno dopo, rileggendole, ti sorprendi.`,
      s: [
        [`Decidi di scrivere un po' ogni sera`, `Dieci minuti ogni sera, prima di dormire. Il quaderno si riempie di facce, voci, piccole storie. Scrivere ti aiuta a lasciare la giornata dove deve stare: sulla carta.`, { umore: 8, energia: -1, flag: 'diario' }],
        [`Apri un blog anonimo con quelle pagine`, `Pochi lettori, poi qualcuno di più. Una studentessa di un'altra città ti scrive che i tuoi racconti la fanno sentire meno sola. Continui.`, { umore: 7, energia: -2, flag: 'diario' }],
        [`Lo richiudi: non hai tempo per queste cose`, `Il quaderno torna nel cassetto, con tre pagine scritte e duecento bianche. Ogni tanto lo vedi, quando cerchi una penna.`, { studio: 3 }]
      ] },
    { id: 'premio', anni: [5], atto: 0, se: st => !!st.flag.diario, peso: 4, t: 'Il concorso di racconti',
      x: `{amica} ha mandato di nascosto uno dei tuoi racconti a un concorso letterario nazionale. Oggi ti chiamano: sei fra i tre finalisti, la premiazione è a Roma fra due settimane, e una casa editrice vorrebbe leggere «tutto quello che hai scritto».`,
      s: [
        [`Vai alla premiazione e mandi tutto all'editore`, `Arrivi al secondo posto, con un applauso che non dimenticherai. L'editore legge tutto in una settimana e ti chiama: «Questo è un romanzo. Ne parliamo?».`, { umore: 13, energia: -4, studio: -2, flag: 'scrittore' }],
        [`Vai alla premiazione, ma l'editore può aspettare la laurea`, `La premiazione è una festa. All'editore rispondi che ci sarà un romanzo, dopo la laurea, e lui risponde che aspetterà.`, { umore: 9, energia: -2, flag: 'scrittore' }],
        [`Ti arrabbi con {amica} e ritiri il racconto`, `Lo ritiri. {amica} si scusa, tu pure, dopo una settimana. Il quaderno nero, da allora, lo tieni in un cassetto chiuso a chiave.`, { umore: -6, studio: 2 }]
      ] },
    { id: 'pubblicazione', anni: [6], atto: 0, se: st => !!st.flag.ricerca && st.tesi === 'sperimentale', peso: 5, t: 'I dati tornano',
      x: `Dopo mesi di esperimenti che non tornavano, una notte i dati tornano. Tutti. Il relatore li guarda la mattina dopo in silenzio, poi chiude la porta dello studio: «Questo non è solo una tesi. Questo è un articolo. Ma va scritto in un mese, in inglese».`,
      s: [
        [`Lo scrivete, notte dopo notte`, `Un mese di bozze, grafici, revisioni alle due di notte. L'articolo parte per una rivista importante con il tuo nome come primo autore. Non sai ancora se lo accetteranno; sai però di aver scoperto una cosa che prima non sapeva nessuno.`, { studio: 6, umore: 12, energia: -7, flag: 'ricerca2', tesi: 2 }],
        [`Lo scrivete, ma con calma, dopo la tesi`, `Prima la tesi, poi l'articolo. Il relatore è d'accordo: «Le cose buone non scadono». La tesi, intanto, ha già un capitolo d'oro.`, { studio: 4, umore: 7, energia: -2, flag: 'ricerca2', tesi: 1 }],
        [`Lasci l'articolo al dottorando del laboratorio`, `Il dottorando ti ringrazia e ti mette come secondo nome. Va bene così: tu hai una laurea da finire.`, { umore: 3, tesi: 1 }]
      ] },
    { id: 'laboratorio2', anni: [3], atto: 0, se: st => !st.flag.ricerca && st.studio >= 40, peso: .8, t: 'Una porta socchiusa',
      x: `Al terzo piano del dipartimento c'è una porta sempre socchiusa, con dentro un laboratorio pieno di macchinari che ronzano. Ogni volta che passi c'è qualcuno che lavora, anche alle dieci di sera. Oggi la ricercatrice ti vede curiosare e ti chiede: «Ti interessa? Ci serve una mano il venerdì».`,
      s: [
        [`Accetti: il venerdì pomeriggio è suo`, `Pipette, piastre, un quaderno di laboratorio con la copertina macchiata. All'inizio lavi provette; a maggio ti fanno fare il tuo primo esperimento. Non funziona, ma lo rifai, e la seconda volta sì.`, { studio: 5, umore: 7, energia: -4, flag: 'ricerca' }],
        [`Chiedi di venire solo a guardare, per ora`, `Due pomeriggi a guardare e a fare domande. La ricercatrice ti presta un articolo da leggere: «Quando l'hai capito, torna». Lo capisci in tre giorni, e torni.`, { studio: 5, umore: 4, energia: -2, flag: 'ricerca' }],
        [`Ringrazi, ma il venerdì è sacro`, `Il venerdì resta tuo. La porta socchiusa, però, ogni tanto ti incuriosisce ancora, quando passi.`, { energia: 2, umore: 1 }]
      ] },
    { id: 'relatoresparito', anni: [6], atto: 0, se: st => !!st.tesi, t: 'Il relatore non risponde',
      x: `Da tre settimane il relatore non risponde alle mail. In dipartimento dicono che è a un congresso, o in ferie, o forse in un'altra dimensione. Il capitolo due, intanto, aspetta le correzioni, e la scadenza per consegnare la tesi si avvicina.`,
      s: [
        [`Ti presenti al ricevimento con il capitolo stampato`, `Lo trovi alla macchinetta del caffè, il martedì alle undici. Si scusa, legge il capitolo in piedi, ti fa tre correzioni a matita. In dieci minuti hai fatto più che in tre settimane di mail.`, { studio: 3, energia: -2, tesi: 1 }],
        [`Chiedi aiuto alla correlatrice`, `La correlatrice risponde in mezz'ora, con correzioni precise e un consiglio: «Con lui funziona il telefono, non le mail». Segnato.`, { studio: 4, umore: 2, tesi: 1 }],
        [`Aspetti, e intanto vai avanti per conto tuo`, `Vai avanti senza correzioni. Quando finalmente il relatore risponde, metà del lavoro è da rifare. Due settimane di fuoco, e una tesi che arriva in fondo con il fiatone.`, { energia: -5, umore: -4, tesi: -1 }]
      ] },
    { id: 'datipersi', anni: [6], atto: 2, se: st => !!st.tesi, t: 'Lo schermo blu',
      x: `Martedì sera il computer fa un rumore strano, mostra uno schermo blu e si spegne. Dentro c'è la tesi: cento pagine, tabelle, bibliografia. L'ultimo salvataggio su una chiavetta risale a... non te lo ricordi.`,
      s: [
        [`Corri dal tecnico all'alba, con il computer in braccio`, `Il tecnico, un ragazzo con gli occhiali tondi, recupera tutto in due ore. Gli porti una torta il giorno dopo. Da quel momento salvi la tesi in quattro posti diversi, compreso un vecchio indirizzo email.`, { energia: -3, umore: 4 }],
        [`Ritrovi una versione di due settimane fa e riscrivi il resto`, `Due settimane di lavoro da rifare in quattro giorni. La seconda volta, però, viene meglio: certe frasi ormai le sai a memoria.`, { energia: -6, studio: 3, tesi: 1, caffe: 1 }],
        [`Ti disperi, poi scopri che il salvataggio automatico c'era`, `Tre ore di panico, una telefonata a casa in lacrime. Poi {amico} ti mostra la cartella del salvataggio automatico. Era lì da sempre. Ridete fino alle due.`, { umore: 3, energia: -4 }]
      ] },
    { id: 'copisteria', anni: [6], atto: 2, da: 2, t: 'La copisteria',
      x: `La settimana prima della consegna, la copisteria davanti alla facoltà ha una fila che arriva fino all'angolo: laureandi con le chiavette in mano e gli occhi di chi non dorme. Il titolare stampa, rilega e consola, in quest'ordine. Il tuo turno arriva dopo un'ora e mezza.`,
      s: [
        [`Scegli la copertina rigida con le lettere dorate`, `La tesi, rilegata in blu con le lettere dorate, sembra un libro vero. La porti a casa in braccio, piano, come se potesse rompersi.`, { umore: 9, energia: -2 }],
        [`Scopri un refuso nel titolo all'ultimo secondo`, `«Fermi tutti!». Il titolare sospira, corregge, ristampa la copertina. Nel titolo c'era scritto «ipertesione». Te ne ricorderai per sempre, e lui anche.`, { umore: 4, energia: -3, tesi: 1 }],
        [`Porti un caffè a tutta la fila`, `Dodici caffè, dodici laureandi che ti benedicono. In fila nascono tre amicizie e un gruppo di studio per il concorso.`, { umore: 8, energia: -2, aiuto: 1 }]
      ] },
    { id: 'cerimonia', anni: [2, 3], atto: 1, se: st => st.casa === 'collegio', t: 'Le matricole del collegio',
      x: `In collegio arriva il turno del tuo anno di organizzare l'accoglienza delle matricole: una cena, una caccia al tesoro notturna, una tradizione antica che nessuno sa più spiegare. Le matricole sono trentadue, terrorizzate e affamate.`,
      s: [
        [`Organizzi la caccia al tesoro più bella degli ultimi anni`, `Indizi in latino, una mappa disegnata a mano, l'ultima tappa sul tetto con vista sulla città. Le matricole ne parleranno per anni. Tu, per una settimana, non studi niente.`, { umore: 12, energia: -5, studio: -4, aiuto: 1 }],
        [`Cucini per tutti la cena di accoglienza`, `Una pasta al forno per trentasei persone, in tre teglie enormi. È buonissima. Le matricole ti chiamano «chef» per tutto l'anno.`, { umore: 8, energia: -3, aiuto: 1 }],
        [`Ti occupi solo della parte burocratica`, `Liste, stanze, regolamento. Qualcuno deve pur farlo. La festa la vedi da lontano, e va benissimo lo stesso.`, { studio: 3, energia: -1 }]
      ] },
    { id: 'binario', anni: [2, 3, 4], atto: 0, se: st => st.casa === 'treno', t: 'Un\'altra ora di treno',
      x: `Il regionale delle 6:42 è soppresso per la terza volta in una settimana. Sul binario, alle sette meno dieci, fa freddo e ti fanno male le spalle. Un compagno di corso ti dice che nel suo appartamento si libera una stanza a febbraio, a cinque minuti dalla facoltà.`,
      s: [
        [`Prendi la stanza: basta treni`, `Cinque minuti a piedi invece di un'ora e mezza. Le mattine diventano lunghissime, e la prima settimana dormi come un sasso. Del treno, ti manca solo la signora dei biscotti.`, { energia: 10, umore: 3, studio: 2, casa: 'appartamento' }],
        [`Resti pendolare: casa è casa`, `Resti. Il treno è lento, ma è anche il tuo posto per pensare, ripassare, guardare i campi che cambiano colore. Compri un cuscino da viaggio migliore.`, { umore: 4, energia: -2, studio: 1, flag: 'pendolari' }],
        [`Due giorni in città e tre a casa`, `Un materasso da un amico il martedì e il mercoledì, il treno il resto della settimana. Un equilibrio un po' acrobatico, che però funziona.`, { energia: 4, umore: 2, flag: 'pendolari' }]
      ] },
    { id: 'coinquilinonuovo', anni: [2, 3, 4], atto: 0, se: st => st.casa === 'appartamento', t: 'Il coinquilino nuovo',
      x: `{coinquilino} si laurea in Ingegneria e se ne va, e al suo posto arriva un ragazzo di Economia che si sveglia alle cinque per correre, mangia solo uova sode e lascia post-it motivazionali sul frigo: «Ogni giorno è un'opportunità». Il primo giorno ha già riorganizzato la dispensa per colori.`,
      s: [
        [`Ti adegui: sveglia alle cinque anche tu`, `La prima settimana è un incubo, la seconda un po' meno, alla terza corri con lui lungo il fiume all'alba. Studi meglio, dormi presto, e le uova sode ormai le odi con affetto.`, { energia: 5, studio: 4, umore: -2 }],
        [`Stabilite delle regole chiare, scritte sul frigo`, `Un foglio sul frigo, firmato da entrambi: silenzio dopo le undici, dispensa a metà, niente post-it dopo le otto di sera. Funziona. Diventate quasi amici.`, { umore: 5, energia: 2 }],
        [`Rispondi ai post-it con altri post-it`, `«Ogni giorno è un'opportunità», scrive lui. «Anche per dormire», rispondi tu. Dopo un mese il frigo è un dialogo filosofico. Ridete entrambi, alla fine.`, { umore: 7, energia: -1 }]
      ] },

    /* ----- gli eventi rari degli anni dopo il primo ----- */
    { id: 'cantante', anni: CLINICI, atto: 0, raro: true, t: 'Il letto tre',
      x: `Nel letto tre, ricoverato sotto falso nome per un'appendicite, c'è un cantante famosissimo, uno di quelli delle canzoni che sai a memoria dal liceo. Lo riconosci al giro visite, e lui capisce che l'hai riconosciuto. Ti fa segno di non dire niente.`,
      s: [
        [`Lo tratti come tutti gli altri pazienti`, `Nessun autografo, nessuna foto, solo le domande del giro visite. Il giorno delle dimissioni ti lascia un biglietto: «Grazie per avermi fatto sentire normale». Due mesi dopo esce una canzone con un verso su un letto tre. Forse è un caso.`, { umore: 12, studio: 2 }],
        [`Gli confessi a bassa voce che sei un fan`, `Lui sorride, stanco: «Lo so. Grazie di non averlo detto a nessuno». Ti canticchia a mezza voce il ritornello che preferisci. Non lo racconterai mai, e sarà il tuo segreto più bello.`, { umore: 10 }],
        [`Lo dici solo a {amica}, che giura di tacere`, `{amica} tace, davvero. Ma per tutta la settimana ti guarda con gli occhi spalancati ogni volta che passate davanti al reparto.`, { umore: 7, energia: -1 }]
      ] },
    { id: 'ascensore', anni: [5, 6], atto: 0, raro: true, t: 'Fra il terzo e il quarto piano',
      x: `L'ascensore dell'ospedale si blocca fra il terzo e il quarto piano. Dentro ci sei tu, un infermiere in pausa e una donna al nono mese che, con perfetto tempismo, comincia ad avere le contrazioni. I tecnici, al citofono, dicono venti minuti. La donna dice che venti minuti non ci sono.`,
      s: [
        [`Fai quello che hai visto a Ginecologia, con l'infermiere`, `Venti minuti che non dimenticherai mai. Quando le porte si aprono, la squadra di ostetricia trova una madre, un neonato che urla e due persone in camice in ginocchio, commosse. La bambina, decide la madre, si chiamerà Aurora.`, { umore: 15, studio: 4, energia: -5 }],
        [`Tieni la mano della donna e la fai respirare`, `Contate insieme, respirate insieme. L'infermiere fa il resto. Quando le porte si aprono, la donna non ti lascia la mano fino in sala parto.`, { umore: 12, energia: -4, aiuto: 1 }],
        [`Chiami l'ostetrica al telefono e segui le istruzioni`, `L'ostetrica, al telefono, ti guida passo per passo con una calma da fiaba. Il bambino nasce un minuto prima che le porte si aprano. Lei, arrivando, ti dice: «Niente male, per chi la laurea non ce l'ha ancora».`, { umore: 11, studio: 5, energia: -4 }]
      ] },
    { id: 'maestra', anni: CLINICI, atto: 0, raro: true, t: 'La maestra',
      x: `In ambulatorio entra una signora anziana, con un cappello a tesa larga. La riconosci prima di leggere il nome sulla cartella: è la tua maestra delle elementari, quella che ti aveva regalato il primo libro di scienze. Lei ti guarda, socchiude gli occhi, e dice il tuo nome.`,
      s: [
        [`La visiti con tutta la cura del mondo`, `La visiti come se fosse l'esame più importante della tua vita. Alla fine ti stringe le mani: «Lo sapevo, che la scienza sarebbe stata la tua strada». Vai a casa e cerchi quel libro di scienze in cantina.`, { umore: 13, studio: 3 }],
        [`Le racconti di tutti questi anni`, `Dieci minuti di racconti, finché il tutor tossisce dalla porta. Lei ride: «Avevi sempre tanto da dire anche allora».`, { umore: 11, energia: -1 }],
        [`Le dici solo grazie, alla fine della visita`, `Un grazie semplice, a fine visita. Lei capisce benissimo per cosa.`, { umore: 9 }]
      ] }
  );
  // gli imprevisti del primo anno che possono uscire anche dopo; gli altri, senza anni, restano al primo
  EVENTI.forEach(e => { if (!e.anni) e.anni = GENERICI.indexOf(e.id) >= 0 ? [1, 2, 3, 4, 5, 6] : [1]; });
  // ============================== FINE DEI TESTI: DA QUI IN GIU' IL MOTORE ==============================
  /* ---------- il percorso: [mese, che cosa, ...]. Una scena scritta come [elenco] cambia da una partita all'altra.
     Ogni passo sa a che anno appartiene (p.anno). Il primo anno e' quello di sempre; alla fine, al posto del finale, il bilancio
     del primo anno (tappa) e l'estate. Gli anni dopo: settembre con gli arretrati, la scena d'inizio, tre imprevisti, l'esame di
     gennaio e il suo secondo appello, il secondo semestre, la scena di primavera, tre imprevisti, l'esame di giugno e quello di luglio,
     l'estate. Al sesto anno, al posto dell'estate, la tesi e il finale. ---------- */
  const PERCORSO = [];
  const metti = (anno, p) => { p.anno = anno; PERCORSO.push(p); };
  [
    ['Set', 'scena', 'arrivo'], ['Set', 'scena', ['primalezione', 'testingresso']], ['Ott', 'evento', 1, 0], ['Ott', 'scena', 'metodo'], ['Ott', 'evento', 1, 1],
    ['Nov', 'scena', ['nebbia', 'pioggia']], ['Nov', 'evento', 1, 2], ['Nov', 'evento', 1, 3], ['Dic', 'scena', 'vigilia'],
    ['Dic', 'esame', 'chimica', 'dic'], ['Dic', 'esame', 'fisica', 'dic'], ['Dic', 'esame', 'biologia', 'dic'], ['Dic', 'scena', 'natale'], ['Gen', 'ridai', 'gen'], ['Gen', 'graduatoria'],
    ['Feb', 'scena', 'anatomia'], ['Feb', 'evento', 2, 0], ['Mar', 'scena', ['microscopio', 'superficie']], ['Mar', 'evento', 2, 1], ['Apr', 'evento', 2, 2], ['Apr', 'scena', ['primavera', 'calcetto', 'pasquetta']], ['Mag', 'evento', 2, 3],
    ['Giu', 'scena', 'vigilia2'], ['Giu', 'esame', 'istologia', 'giu'], ['Giu', 'esame', 'anatomia', 'giu'], ['Lug', 'ridai', 'lug'], ['Lug', 'tappa'], ['Ago', 'estate', 1]
  ].forEach(p => metti(1, p));
  for (let n = 2; n <= 6; n++) {
    const S = SCENE_ANNO[n];
    [['Set', 'ridai', 'set'], ['Set', 'anno', n], ['Ott', 'evento', 1, 0], ['Nov', 'scena', S[1]], ['Nov', 'evento', 1, 1], ['Dic', 'evento', 1, 2],
      ['Gen', 'esame', 'a' + n + 'i', 'inv'], ['Feb', 'ridai', 'feb'], ['Feb', 'semestre'], ['Mar', 'scena', S[2]], ['Mar', 'evento', 2, 0], ['Apr', 'evento', 2, 1]]
      .concat(n === 6 ? [['Apr', 'ridai', 'str']] : [])
      .concat([['Mag', 'evento', 2, 2], ['Giu', 'esame', 'a' + n + 'e', 'giu'], ['Lug', 'ridai', 'lug']])
      .concat(n < 6 ? [['Ago', 'estate', n]] : [['Lug', 'tesi'], ['Lug', 'finale']])
      .forEach(p => metti(n, p));
  }
  const GRAD = PERCORSO.findIndex(p => p[1] === 'graduatoria');
  // una partita salvata con la prima versione del gioco (venticinque passi, sei imprevisti): dove riprende nel percorso di adesso
  // (dalla seconda alla terza i passi del primo anno sono rimasti gli stessi: al posto del finale c'e' il bilancio del primo anno)
  const DA_VERSIONE_1 = [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 26];

  /* ---------- le versioni dei testi e i nomi della partita ---------- */
  // un numero fisso per ogni partita e ogni chiave: la stessa partita sceglie sempre le stesse versioni, partite diverse no
  function impronta(seme, chiave) {
    let h = (2166136261 ^ (seme >>> 0)) >>> 0; const s = String(chiave);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return h >>> 0;
  }
  const nomiDi = st => { const n = {}; for (const k in NOMI) n[k] = NOMI[k][impronta(st.seme, 'nome:' + k) % NOMI[k].length]; return n; };
  const riempi = (st, s) => { const n = nomiDi(st); return String(s == null ? '' : s).replace(/\{(\w+)\}/g, (x, k) => n[k] || x); };
  // un testo della storia: una delle versioni (se ce n'e' piu' d'una), poi i nomi della partita al posto delle {graffe}
  function testo(st, v, chiave) {
    if (Array.isArray(v)) v = v[impronta(st.seme, chiave) % v.length];
    if (typeof v === 'function') v = v(st);
    return riempi(st, v);
  }
  // la scena di un passo del percorso: se il passo ne ha piu' d'una, la sceglie la partita (sempre la stessa, anche ricaricando)
  const scenaDi = (st, p) => Array.isArray(p[2]) ? p[2][impronta(st.seme, 'passo:' + st.passo) % p[2].length] : p[2];
  // ogni scena conosce il proprio nome: serve a scegliere le sue versioni
  Object.keys(SCENE).forEach(k => { SCENE[k].id = k; }); Object.keys(FORZATE).forEach(k => { FORZATE[k].id = k; }); GRADUATORIA.id = 'graduatoria';

  /* ---------- le regole (senza disegno: servono anche alle prove) ---------- */
  const stretto = v => Math.max(0, Math.min(100, Math.round(v)));
  /* L'EQUILIBRIO DELLE TRE MISURE, tutto qui (le prove lo leggono da `dati.EQUILIBRIO`). Valgono per le scene con le scelte, non per
     quelle che arrivano da sole:
     - logorio: quanto consuma ogni scena, qualunque cosa si scelga. L'energia non cala da sola: a stancare sono studio, feste ed esami;
     - assuefazione: sopra il livello `normale` ogni scena riporta giu' una parte (`ritorno`) di quello che c'e' in piu': il riposo
       in eccesso si consuma, l'euforia passa. Sotto il normale invece non si risale da soli: servono le scelte;
     - tetto: sopra il tetto ogni punto d'umore in piu' costa di piu' (cosi' l'umore non resta inchiodato a cento per mesi);
     - stanco: con l'energia sotto questa soglia lo studio rende la meta';
     - esame: quanta energia costa e quanto sposta l'umore (voto alto da 27, medio da 23 a 26, basso da 18 a 22; rifiutato; bocciato);
     - semestre: quando si cambia materia (alla graduatoria, a febbraio, a settembre) della preparazione resta questa parte;
     - anno: a settembre di ogni anno dopo il primo, l'estate restituisce un po' di energia (almeno fino a `minimo`) e di umore.
     Con questi numeri chi gioca con giudizio passa gli anni con energia e umore fra 50 e 75 e la preparazione che sale verso gli esami;
     chi pensa solo allo studio crolla, chi pensa solo a divertirsi o a riposare arriva agli esami con poca preparazione. */
  const EQUILIBRIO = {
    logorio: { energia: 0, umore: -2 }, normale: { energia: 60, umore: 55 }, ritorno: .1, tetto: { umore: 75 }, stanco: 25,
    esame: { energia: -4, alto: 5, medio: 3, basso: 2, rifiutato: -4, bocciato: -12 }, semestre: .5, anno: { energia: 8, umore: 4, minimo: 55 }
  };
  // gli effetti di una scelta con il tempo che passa. Segna anche `stanco` e `assuefatto`, che la scena spiega sotto gli effetti
  function conLogorio(e, st) {
    const o = Object.assign({}, e), Q = EQUILIBRIO;
    for (const k in Q.logorio) {
      let v = o[k] || 0;
      const tetto = Q.tetto[k];
      if (st && tetto != null && v > 0 && st[k] + v > tetto) {
        let c = st[k]; for (let i = 0; i < v; i++) c += c < tetto ? 1 : Math.max(.2, (100 - c) / (100 - tetto));
        const pieno = v; v = Math.round(c - st[k]); if (pieno - v >= 3) o.assuefatto = k;
      }
      o[k] = v + Q.logorio[k] - (st && st[k] > Q.normale[k] ? Math.round((st[k] - Q.normale[k]) * Q.ritorno) : 0);
    }
    if (st && o.studio > 0 && st.energia < Q.stanco) { o.studio = Math.round(o.studio / 2); o.stanco = 1; }
    return o;
  }
  function nuovoStato(seme, piano) {
    return { v: VERSIONE, seme, piano: piano || null, rnd: G.casuale(seme), passo: 0, anno: 1, energia: 70, studio: 15, umore: 65, caffe: 0, caffeTot: 0, aiuto: 0, bonus: 0, rimonta: 0, casa: '', flag: {},
      libretto: {}, ridare: { gen: [], feb: [], lug: [], set: [], str: [] }, ridati: {}, caduti: {}, arretrati: [], arretratiMai: false, tesi: '', tesiBonus: 0, laurea: null, inizio: 1,
      crolli: 0, valigie: 0, usati: [], coda: [], evento: null };
  }
  // applica gli effetti di una scelta e dice di quanto sono cambiate davvero le tre misure
  function applica(st, e, extra) {
    const prima = { energia: st.energia, studio: st.studio, umore: st.umore };
    for (const k in METRI) if (e && typeof e[k] === 'number') st[k] = stretto(st[k] + e[k]);
    if (extra && extra.metti) for (const k in extra.metti) st[k] = stretto(extra.metti[k]);
    if (e && e.caffe) { st.caffe += e.caffe; st.caffeTot += e.caffe; }
    if (e && e.aiuto) st.aiuto += e.aiuto;
    if (e && e.ripasso) st.bonus = Math.min(2, (st.bonus || 0) + e.ripasso);     // un ripasso in piu' al prossimo esame
    if (e && e.casa) st.casa = e.casa;
    if (e && e.flag) st.flag[e.flag] = 1;
    if (e && e.tesi) st.tesiBonus = Math.max(-2, Math.min(3, (st.tesiBonus || 0) + e.tesi));
    if (e && e.tesiTipo) st.tesi = e.tesiTipo;
    const d = {}; for (const k in METRI) if (st[k] !== prima[k]) d[k] = st[k] - prima[k];
    return d;
  }
  // dopo ogni cambiamento: energia o umore a zero, o troppi caffe', mettono in coda la scena che ne segue
  // (i crolli e le valigie si contano dentro l'anno: a settembre si riparte da zero)
  function controlla(st) {
    if (st.energia <= 0 && st.coda.indexOf('crollo') < 0 && st.coda.indexOf('fine:crollo') < 0) { st.crolli++; st.coda.push(st.crolli >= 2 ? 'fine:crollo' : 'crollo'); }
    if (st.umore <= 0 && st.coda.indexOf('valigia') < 0 && st.coda.indexOf('fine:mollo') < 0) { st.valigie++; st.coda.push(st.valigie >= 2 ? 'fine:mollo' : 'valigia'); }
    if (st.caffe >= 4) { st.caffe = 0; st.coda.push('notte'); }
  }
  // l'imprevisto di questo posto: scelto una volta sola (resta lo stesso ricaricando la pagina), mai due volte nella stessa partita.
  // Vale per l'anno in corso (e.anni) e per il semestre (atto); quelli del semestre giusto pesano una volta e mezza; i rari, se non dicono altro, pesano 0,4
  const pesoDi = (e, atto) => (e.peso || (e.raro ? .4 : 1)) * (e.atto === atto ? 1.5 : 1);
  function pesca(st, atto, posto) {
    if (st.evento && st.evento.passo === st.passo) return EVENTI.find(e => e.id === st.evento.id) || null;
    const adatti = EVENTI.filter(e => (e.atto === 0 || e.atto === atto) && (e.anni || [1]).indexOf(st.anno || 1) >= 0 && st.usati.indexOf(e.id) < 0 && (!e.se || e.se(st)) && (e.da || 0) <= posto);
    if (!adatti.length) return null;
    let tot = 0; adatti.forEach(e => { tot += pesoDi(e, atto); });
    let k = st.rnd() * tot, scelto = adatti[adatti.length - 1];
    for (const e of adatti) { k -= pesoDi(e, atto); if (k <= 0) { scelto = e; break; } }
    st.usati.push(scelto.id); st.evento = { passo: st.passo, id: scelto.id };
    return scelto;
  }
  // con quali condizioni si entra all'esame: quanti ripassi (quelli della preparazione piu' quelli guadagnati durante l'anno), quante domande
  function condizioni(st) {
    let ripassi = st.studio >= 80 ? 3 : st.studio >= 55 ? 2 : st.studio >= 30 ? 1 : 0;
    const regalo = Math.min(2, st.bonus || 0), ansia = st.umore < 20, sfinimento = st.energia < 20;
    ripassi += regalo;
    if (ansia && ripassi) ripassi--;
    return { ripassi, regalo, ansia, sfinimento, domande: sfinimento ? DOMANDE - 1 : DOMANDE };
  }
  /* il voto: la parte di risposte giuste, contata sulle domande fatte davvero (per passare ne serve almeno meta'), da' la fascia;
     la preparazione sceglie il voto dentro la fascia (fino a cinque punti, tutti da 60 in su). Tutte giuste: da 25 a 30, e lode
     con preparazione da 65; tre su quattro: da 22 a 27; due su tre (con poca energia le domande sono tre): da 20 a 25; due su
     quattro: da 18 a 23. Cosi' chi risponde bene a tutto non prende mai meno di 25, e chi ha studiato prende di piu'. */
  function votoDi(giuste, studio, quante) {
    const n = Math.max(1, quante || DOMANDE), f = Math.min(1, (giuste || 0) / n);
    if (!giuste || f < .5) return { v: 0, lode: false };
    const v = Math.min(30, Math.round(18 + (f - .5) * 14 + 5 * Math.max(0, Math.min(1, (studio || 0) / 60))));
    return { v, lode: f === 1 && v === 30 && studio >= 65 };
  }
  // chiude un esame: accettato va sul libretto; rifiutato o non superato si rida' all'appello dopo, se c'e'; se non c'e', diventa arretrato
  function registra(st, id, appello, voto, accetta) {
    const dopo = SI_RIDA[appello], Q = EQUILIBRIO.esame, e = { energia: Q.energia };
    st.bonus = 0;                                   // i ripassi guadagnati valgono per un esame solo
    if (voto.v && accetta) {
      st.libretto[id] = { v: voto.v, lode: voto.lode }; e.umore = voto.v >= 27 ? Q.alto : voto.v >= 23 ? Q.medio : Q.basso;
      if (st.caduti && st.caduti[id]) { st.rimonta = (st.rimonta || 0) + 1; delete st.caduti[id]; }      // la rimonta: un esame passato dopo essere andato male
      const a = st.arretrati.indexOf(id); if (a >= 0) st.arretrati.splice(a, 1);
    } else {
      delete st.libretto[id];
      if (dopo) { if (st.ridare[dopo].indexOf(id) < 0) st.ridare[dopo].push(id); }
      else if (st.arretrati.indexOf(id) < 0 && !(st.anno === 1 && FILTRO.indexOf(id) >= 0)) { st.arretrati.push(id); st.arretratiMai = true; }
      e.umore = voto.v ? Q.rifiutato : Q.bocciato;
      if (!voto.v) { st.caduti = st.caduti || {}; st.caduti[id] = 1; }
    }
    if (!dopo) { const l = st.ridare[appello] || [], i = l.indexOf(id); if (i >= 0) l.splice(i, 1); st.ridati[appello] = 1; }
    const d = applica(st, e); controlla(st); return d;
  }
  // la graduatoria: la notizia (GRADUATORIA.solo) e il secondo semestre, con materie nuove e solo una parte della preparazione
  function semestre(st) { return applica(st, Object.assign({}, GRADUATORIA.solo[1], { studio: Math.round(st.studio * EQUILIBRIO.semestre) - st.studio })); }
  GRADUATORIA.fa = semestre;
  // il secondo semestre degli anni dopo il primo: lo stesso, a febbraio
  function secondoSemestre(st) { return applica(st, Object.assign({}, SCENE.semestre.solo[1], { studio: Math.round(st.studio * EQUILIBRIO.semestre) - st.studio })); }
  SCENE.semestre.fa = secondoSemestre;
  // si entra in un anno nuovo (al primo passo dell'anno): appelli, crolli e valigie ripartono da zero; gli arretrati vanno all'appello di settembre
  function entraAnno(st, n) {
    if (!n || (st.anno || 1) >= n) return false;
    st.anno = n; st.ridare = { gen: [], feb: [], lug: [], set: st.arretrati.slice(), str: [] }; st.ridati = {}; st.crolli = 0; st.valigie = 0; st.caffe = 0;
    return true;
  }
  // le lezioni di un anno nuovo cominciano: materie nuove (resta meta' della preparazione), e l'estate ha ridato un po' di forze
  // (l'energia torna almeno a EQUILIBRIO.anno.minimo: un'estate basta a rimettersi in piedi)
  function nuovoAnno(st) { const Q = EQUILIBRIO.anno; st.inizio = st.anno; return applica(st, { umore: Q.umore, energia: Math.max(Q.energia, Q.minimo - st.energia), studio: Math.round(st.studio * EQUILIBRIO.semestre) - st.studio }); }
  function mediaDi(st, quali) { const v = (quali || TUTTI).filter(k => st.libretto[k]).map(k => st.libretto[k].v); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; }
  const dati = st => TUTTI.filter(k => st.libretto[k]).length;
  const laureabile = st => dati(st) === TUTTI.length;
  // l'esame che viene (per i testi): quello di gennaio fino a febbraio compreso il secondo appello, poi quello di giugno
  function prossimoEsame(st) {
    const p = PERCORSO[Math.min(st.passo, PERCORSO.length - 1)] || ['Set'], est = ['Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug'].indexOf(p[0]) >= 0 && !(p[1] === 'ridai' && p[2] === 'feb');
    return (st.anno || 1) > 1 ? nomeEsame(st, 'a' + st.anno + (est ? 'e' : 'i')) : nomeEsame(st, est ? 'anatomia' : 'chimica');
  }
  // un piano «I corsi che stai preparando» salvato quando i posti erano cinque: lo stesso giro di corsi, su tutti e quindici
  function estendiPiano(piano) {
    if (!piano || piano.a2i) return piano;
    const corsi = []; PRIMO.forEach(k => { const c = piano[k]; if (c && c.slug && !corsi.some(x => x.slug === c.slug)) corsi.push({ slug: c.slug, titolo: String(c.n || c.slug).replace(/ [IVX]+$/, '') }); });
    return pianoDi(corsi) || piano;
  }

  /* ---------- il bilancio del primo anno: come una volta il finale, ma adesso si va avanti ---------- */
  const SPECIALI_UNO = [
    ['cuore', st => st.flag.cuore], ['ricerca', (st, m) => st.flag.ricerca && m >= 26], ['band', st => st.flag.band2], ['regata', st => st.flag.regata],
    ['soccorso', st => st.flag.soccorso2], ['pianta', st => st.flag.fiorita], ['rappresentante', st => st.flag.rappresentante], ['virale', st => st.flag.virale],
    ['gatto', st => st.flag.gatto], ['rimonta', (st, m) => st.rimonta >= 2 && m >= 24], ['pendolare', (st, m) => st.flag.pendolari && st.flag.signora && st.umore >= 40 && m < 28]
  ];
  function bilancioUno(st) {
    const tutti = PRIMO.every(k => st.libretto[k]), m = mediaDi(st, PRIMO);
    if (tutti && PRIMO.every(k => st.libretto[k].v === 30)) return 'perfetto';
    if (st.caffeTot >= 5) return 'caffe';
    if (!tutti) return st.umore >= 80 ? 'anima' : 'settembre';
    for (const [id, se] of SPECIALI_UNO) if (se(st, m)) return id;
    if (st.aiuto >= 3) return 'tutor';
    if (m >= 28) return st.energia >= 40 && st.umore >= 40 ? 'lode' : 'macchina';
    if (m >= 24) return st.energia >= 45 && st.umore >= 45 ? 'equilibrio' : 'fiatone';
    return 'diciotto';
  }

  /* ---------- la tesi e il voto di laurea ----------
     Punti della tesi: fino a 6 (sperimentale), 5 (clinica), 3 (compilativa), per la parte delle tre domande della commissione
     a cui si risponde bene (nessuna: un quarto; una: meta'; due: quattro quinti; tre: tutti), piu' o meno quello che la tesi ha
     guadagnato durante l'anno (tesiBonus va da -2 a +3, ma ne contano al massimo due, in piu' o in meno). Voto: media x 110/30,
     piu' la tesi, due punti per la laurea in corso (a luglio del sesto anno: sempre, per chi ci arriva), mezzo punto per lode
     (fino a 2), un punto a chi non ha mai avuto esami arretrati, uno per l'Erasmus: al massimo quattordici punti sopra la media,
     come nelle lauree vere. Oltre 110 non si sale; da 113 in su: centodieci e lode. */
  const TESI = { sperimentale: 6, clinica: 5, compilativa: 3 }, IN_CORSO = 2, LODE_DA = 113;
  const bonusTesi = st => Math.max(-2, Math.min(2, st.tesiBonus || 0));
  function votoLaurea(st, giuste) {
    const m = mediaDi(st), base = m * 11 / 3, max = TESI[st.tesi] || TESI.compilativa;
    const punti = Math.max(0, Math.round(max * [.25, .5, .8, 1][Math.max(0, Math.min(3, giuste))] + bonusTesi(st)));
    const lodi = Math.min(2, TUTTI.filter(k => st.libretto[k] && st.libretto[k].lode).length * .5), pulito = st.arretratiMai ? 0 : 1, estero = st.flag.erasmus2 ? 1 : 0;
    const tot = base + punti + IN_CORSO + lodi + pulito + estero;
    return { voto: Math.min(110, Math.round(tot)), lode: tot >= LODE_DA, punti, base: Math.round(base * 10) / 10, lodi, pulito, estero, giuste, tot: Math.round(tot * 10) / 10 };
  }
  function votoTesto(st) { const l = st.laurea; return !l ? 'il voto' : l.voto === 110 ? 'centodieci su centodieci' + (l.lode ? ' e lode' : '') : l.voto + ' su centodieci'; }
  const votoBreve = l => (l ? l.voto + (l.lode ? ' e lode' : '') : '');
  // l'argomento della discussione: la materia con il voto piu' alto fra quelle vicine alla tesi (sperimentale: secondo e terzo anno; le altre: gli anni di corsia)
  function argomentoTesi(st) {
    const tra = st.tesi === 'sperimentale' ? ['a2i', 'a2e', 'a3i', 'a3e'] : ['a4i', 'a4e', 'a5i', 'a5e', 'a6i', 'a6e'];
    return tra.filter(k => st.libretto[k]).sort((a, b) => st.libretto[b].v - st.libretto[a].v || tra.indexOf(b) - tra.indexOf(a))[0] || 'a6e';
  }
  // i finali delle strade particolari: valgono soltanto con la laurea in tempo, e vince il primo dell'elenco
  // (le soglie di voto valgono con i voti di adesso, in cui chi risponde bene a tutto prende almeno 25: tre punti piu' su di prima)
  const SPECIALI = [
    ['cuore', st => st.flag.cuore3], ['ricerca', (st, v) => st.flag.ricerca2 && v >= 103], ['estero', (st, v) => st.flag.erasmus3 && st.umore >= 45 && v >= 101],
    ['chirurgo', (st, v) => st.flag.chirurgia && st.tesi === 'clinica' && v >= 98], ['pediatra', (st, v) => st.flag.pediatria2 && st.tesi === 'clinica' && v >= 98], ['cooperazione', st => st.flag.africa && st.flag.volontario && st.aiuto >= 4],
    ['band', st => st.flag.band3], ['regata', st => st.flag.regata2], ['soccorso', st => st.flag.soccorso3], ['pianta', st => st.flag.albero], ['rappresentante', st => st.flag.senato],
    ['virale', st => st.flag.libro], ['scrittore', st => st.flag.scrittore && st.umore >= 45], ['gatto', st => st.flag.gatto2], ['condotta', st => st.flag.paese && st.umore >= 50 && st.aiuto >= 4],
    ['rimonta', (st, v) => st.rimonta >= 4 && v >= 98], ['pendolare', st => st.flag.pendolare2 && st.umore >= 40]
  ];
  function sceglieFinale(st) {
    if (!laureabile(st)) return st.umore >= 80 ? 'anima' : 'fuoricorso';
    const v = st.laurea ? st.laurea.voto : Math.round(mediaDi(st) * 11 / 3), lode = !!(st.laurea && st.laurea.lode);
    if (TUTTI.every(k => st.libretto[k].v === 30)) return 'perfetto';
    if (st.caffeTot >= 10) return 'caffe';
    for (const [id, se] of SPECIALI) if (se(st, v)) return id;
    if (st.aiuto >= 9) return 'tutor';
    if (lode) return st.energia >= 35 && st.umore >= 40 ? 'lode' : 'macchina';
    if (v >= 103) return st.energia >= 35 && st.umore >= 40 ? 'equilibrio' : 'fiatone';
    return 'traguardo';
  }
  const meseDi = st => (PERCORSO[Math.min(st.passo, PERCORSO.length - 1)] || ['Lug'])[0];
  const annoDi = st => (PERCORSO[Math.min(st.passo, PERCORSO.length - 1)] || { anno: 6 }).anno;
  const virgola = n => n.toFixed(1).replace('.', ',');
  /* una partita intera senza schermo, per provare l'equilibrio del gioco: `scelta(st, scena)` dice quale risposta dare,
     `bravura` e' la probabilita' di sapere una domanda d'esame, `accetta(voto)` decide se tenere un voto */
  function simula(seme, scelta, bravura, accetta) {
    const st = nuovoStato(seme), rnd = G.casuale(seme ^ 0x5bd1e995);
    const scegli = (sc, logora) => { const visibili = sc.s || []; const i = Math.max(0, Math.min(visibili.length - 1, scelta(st, sc))); const c = visibili[i]; if (c[3] && c[3].fine) return c[3].fine; applica(st, logora ? conLogorio(c[2], st) : c[2], c[3]); controlla(st); return ''; };
    // chi la sa risponde giusto; chi non la sa usa un ripasso finche' ne ha (una su due), poi tira a caso (una su quattro)
    const risponde = quante => { const c = condizioni(st); let giuste = 0, rip = c.ripassi; for (let i = 0; i < quante; i++) { if (rnd() < bravura) { giuste++; continue; } if (rip > 0) { rip--; if (rnd() < .5) giuste++; } else if (rnd() < .25) giuste++; } return giuste; };
    const esame = (id, appello) => {
      const quante = condizioni(st).domande, giuste = risponde(quante), voto = votoDi(giuste, st.studio, quante), tiene = !!voto.v && (!SI_RIDA[appello] || voto.v === 30 || (accetta ? accetta(voto.v, st) : true));
      registra(st, id, appello, voto, tiene);
    };
    for (let guardia = 0; guardia < 800; guardia++) {
      if (st.coda.length) { const k = st.coda.shift(); if (k.indexOf('fine:') === 0) return { st, fine: k.slice(5) }; const f = scegli(FORZATE[k]); if (f) return { st, fine: f }; continue; }
      const p = PERCORSO[st.passo]; if (!p) break;
      entraAnno(st, p.anno);
      if (p[1] === 'scena') { const sc = SCENE[scenaDi(st, p)]; st.passo++; if (sc.solo) { (sc.fa || (s => applica(s, sc.solo[1])))(st); controlla(st); } else scegli(sc, true); }
      else if (p[1] === 'evento') { const ev = pesca(st, p[2], p[3]); st.passo++; if (ev) scegli(ev, true); }
      else if (p[1] === 'esame') { esame(p[2], p[3]); st.passo++; }
      else if (p[1] === 'ridai') {
        const k = p[2]; if (k === 'str' && !st.ridati.strPronto) { st.ridare.str = st.arretrati.slice(); st.ridati.strPronto = 1; }
        const l = (st.ridare[k] || []).slice();
        if (!l.length) { if (st.anno === 1 && SCENE['libero_' + k] && !st.ridati[k]) { applica(st, SCENE['libero_' + k].solo[1]); controlla(st); } } else l.forEach(id => esame(id, k));
        st.passo++;
      }
      else if (p[1] === 'graduatoria') { if (!FILTRO.every(k => st.libretto[k])) return { st, fine: 'fuori' }; semestre(st); controlla(st); st.passo++; }
      else if (p[1] === 'tappa') { st.tappa = bilancioUno(st); st.passo++; }
      else if (p[1] === 'estate') { if (st.arretrati.length >= 4) return { st, fine: 'palude' }; st.passo++; scegli(SCENE['estate' + p[2]], false); }
      else if (p[1] === 'anno') { if (st.inizio !== p[2]) nuovoAnno(st); const sc = SCENE[SCENE_ANNO[p[2]][0](st)]; st.passo++; scegli(sc, true); }
      else if (p[1] === 'semestre') { secondoSemestre(st); controlla(st); st.passo++; }
      else if (p[1] === 'tesi') { if (!laureabile(st)) return { st, fine: st.umore >= 80 ? 'anima' : 'fuoricorso' }; st.laurea = votoLaurea(st, risponde(3)); st.passo++; }
      else if (p[1] === 'finale') return { st, fine: sceglieFinale(st) };
    }
    return { st, fine: sceglieFinale(st) };
  }

  /* ---------- il gioco sullo schermo ---------- */
  function monta(el) {
    el.innerHTML = '<div class="pa"></div>';
    const radice = el.firstChild; let st = null, tasti = null;
    const $ = q => radice.querySelector(q);
    // i finali trovati, e i bilanci del primo anno (una volta erano i finali: chi li aveva trovati li ritrova fra i bilanci)
    const salvato = () => {
      const s = G.leggi(CHIAVE, {}); s.finali = s.finali && typeof s.finali === 'object' ? s.finali : {}; s.tappe = s.tappe && typeof s.tappe === 'object' ? s.tappe : {};
      if (!s.laurea) { for (const k in s.finali) if (TAPPE[k]) { if (!s.tappe[k]) s.tappe[k] = s.finali[k]; delete s.finali[k]; } s.laurea = 1; }
      G.diOggi(s); return s;
    };
    const cambia = f => { const s = salvato(); f(s, s.di); s.quanti = Object.keys(FINALI).length; G.scrivi(CHIAVE, s); };
    const ricorda = () => cambia(s => { s.partita = st && !st.finito ? Object.assign({}, st, { rnd: undefined, a: st.rnd.stato() }) : null; });
    const ascolta = f => { if (tasti) document.removeEventListener('keydown', tasti); tasti = f; if (f) document.addEventListener('keydown', f); };

    /* ----- la prima schermata ----- */
    // la partita in sospeso; se e' stata salvata con una versione vecchia del gioco, la porta al percorso di adesso
    function partitaSalvata(s) {
      const p = s.partita && typeof s.partita === 'object' ? s.partita : null; if (!p) return null;
      if (p.v === 1 || p.v == null) { p.passo = DA_VERSIONE_1[p.passo]; p.evento = null; p.v = 2; }
      if (p.v === 2) { p.v = VERSIONE; p.anno = 1; }
      return typeof p.passo === 'number' && PERCORSO[p.passo] ? p : null;
    }
    function inizio() {
      st = null; ascolta(null);
      const s = salvato(), p = partitaSalvata(s), chiavi = Object.keys(FINALI), trovati = chiavi.filter(k => s.finali[k]).length;
      const rari = EVENTI.filter(e => e.raro), visti = rari.filter(e => s.rari && s.rari[e.id]).length, tappe = Object.keys(TAPPE), bilanci = tappe.filter(k => s.tappe[k]).length;
      radice.innerHTML = `<div class="pa-inizio gi-pannello">
        <h2>Settembre, binario due</h2>
        <p class="pa-testo">Sei anni di Medicina, dal binario del primo giorno alla corona d'alloro: lezioni, corsie, notti di guardia, esami con domande vere e una tesi da discutere. Ogni scelta sposta energia, preparazione e umore. La partita si salva da sola: puoi riprenderla quando vuoi, dal mese in cui eri.</p>
        <div class="pa-domande"><h3>Le domande degli esami</h3>
          <div class="pa-modi" role="radiogroup" aria-label="Da dove vengono le domande degli esami">
            <button type="button" class="pa-modo" role="radio" data-modo="primo"><b>Le materie di ogni anno</b><span>Chimica, Fisica e Biologia a dicembre del primo anno, Istologia e Anatomia a giugno; poi due materie l'anno, fino al sesto.</span></button>
            <button type="button" class="pa-modo" role="radio" data-modo="miei"><b>I corsi che stai preparando</b><span>Da uno a cinque: gli esami di tutti e sei gli anni prendono, a giro, il loro nome e le loro domande.</span></button>
          </div>
          <div class="pa-scegli" hidden></div>
          <p class="pa-quanti" aria-live="polite"></p>
          ${p ? '<p class="pa-nota">La scelta vale per la partita che cominci adesso: quella in sospeso tiene i suoi esami.</p>' : ''}
        </div>
        <div class="gi-azioni">${p ? `<button type="button" class="btn-grad" data-fa="riprendi">Riprendi dal ${ORDINALE[p.anno || annoDi(p)]} anno, ${MESE[meseDi(p)].toLowerCase()}</button><button type="button" class="gi-sec" data-fa="nuovo">Ricomincia dal primo giorno</button>` : '<button type="button" class="btn-grad" data-fa="nuovo">Comincia il viaggio</button>'}</div>
        <div class="pa-finali"><h3>Finali trovati: ${trovati} su ${chiavi.length}</h3>${trovati ? `<ul>${chiavi.filter(k => s.finali[k]).map(k => `<li class="si">${G.esc(FINALI[k].t)}</li>`).join('')}</ul>` : ''}<p class="pa-finali-nota">${trovati >= chiavi.length ? 'Li hai trovati tutti.' : (trovati ? 'Ne restano ' + (chiavi.length - trovati) + ' da scoprire. ' : '') + 'Ogni partita è diversa: cambiano imprevisti, persone, materie e perfino le parole, e certe scelte aprono strade che attraversano gli anni e portano a finali speciali.'}</p><p class="pa-rari">Bilanci del primo anno trovati: ${bilanci} su ${tappe.length} · eventi rari incontrati: ${visti} su ${rari.length}</p></div>
      </div>`;
      // la scelta dell'ultima volta; la prima volta, con «I miei corsi», sono gia' scelti quelli studiati di recente
      const d = s.domande && typeof s.domande === 'object' ? s.domande : {};
      scelta = { modo: d.modo === 'miei' ? 'miei' : 'primo', corsi: Array.isArray(d.corsi) ? d.corsi.slice(0, MAX_CORSI) : null };
      G.conCatalogo().then(() => {
        if (st || !$('.pa-domande')) return;
        corsi = G.corsi().slice().sort((a, b) => a.anno - b.anno || String(a.titolo).localeCompare(String(b.titolo), 'it'));
        scelta.corsi = (scelta.corsi || G.studiati().slice(0, MAX_CORSI).map(c => c.slug)).filter(k => corsi.some(c => c.slug === k));
        const anni = []; corsi.forEach(c => { if (anni.indexOf(c.anno) < 0) anni.push(c.anno); }); anni.sort((a, b) => a - b);
        $('.pa-scegli').innerHTML = anni.map(a => `<div class="tr-anno"><h3>${a === 0 ? 'Semestre Filtro' : ['I', 'II', 'III', 'IV', 'V', 'VI'][a - 1] + ' anno'}</h3><div class="tr-corsi">${corsi.filter(c => c.anno === a).map(c => `<button type="button" class="tr-corso" data-slug="${G.esc(c.slug)}" aria-pressed="false" style="--tinta:${G.esc(c.colore || '#5B8CFF')}"><i aria-hidden="true">${G.esc(c.sigla || '')}</i><span>${G.esc(c.titolo)}</span></button>`).join('')}</div></div>`).join('');
        segnaScelta();
      });
      segnaScelta();
    }
    // da dove vengono le domande: le materie di ogni anno, oppure da uno a cinque corsi scelti
    let scelta = { modo: 'primo', corsi: null }, corsi = [];
    function segnaScelta() {
      if (!$('.pa-domande')) return;
      radice.querySelectorAll('.pa-modo').forEach(b => b.setAttribute('aria-checked', b.getAttribute('data-modo') === scelta.modo ? 'true' : 'false'));
      const miei = scelta.modo === 'miei', n = (scelta.corsi || []).length;
      $('.pa-scegli').hidden = !miei;
      radice.querySelectorAll('.pa-scegli .tr-corso').forEach(b => { const su = (scelta.corsi || []).indexOf(b.getAttribute('data-slug')) >= 0; b.setAttribute('aria-pressed', su ? 'true' : 'false'); b.disabled = !su && n >= MAX_CORSI; });
      const piano = miei ? pianoDi((scelta.corsi || []).map(k => corsi.find(c => c.slug === k)).filter(Boolean)) : null;
      $('.pa-quanti').textContent = !miei ? '' : !n ? 'Scegli almeno un corso.' : 'Esami di dicembre: ' + elenco({ piano }, FILTRO) + '. Esami di giugno: ' + elenco({ piano }, ['istologia', 'anatomia']) + '. Negli anni dopo, gli stessi corsi a giro.' + (n >= MAX_CORSI ? ' Cinque corsi: è il massimo.' : '');
      radice.querySelectorAll('[data-fa="nuovo"]').forEach(b => { b.disabled = miei && (!n || !corsi.length); });
    }
    function salvaScelta() { cambia(s => { s.domande = { modo: scelta.modo, corsi: (scelta.corsi || []).slice(0, MAX_CORSI) }; }); }
    // una partita nuova costa una vita; riprendere quella lasciata a meta' e' gratis
    function nuovo() {
      // con «I corsi che stai preparando» serve almeno un corso (e l'elenco dei corsi gia' letto): prima di usare la vita
      const piano = scelta.modo === 'miei' ? pianoDi((scelta.corsi || []).map(k => corsi.find(c => c.slug === k)).filter(Boolean)) : null;
      if (scelta.modo === 'miei' && !piano) return;
      if (!G.vita('storia')) { st = null; G.senzaVite(radice, inizio); return; }
      st = nuovoStato(G.semeNuovo(), piano); cambia(s => { s.partite = (+s.partite || 0) + 1; }); ricorda(); cornice(); vai();
    }
    function riprendi() {
      const p = partitaSalvata(salvato()); if (!p) return inizio();
      st = Object.assign(nuovoStato(p.seme >>> 0), p); st.rnd = G.casuale(p.a >>> 0); delete st.a;
      st.flag = st.flag || {}; st.libretto = st.libretto || {}; st.ridati = st.ridati || {}; st.usati = st.usati || []; st.coda = st.coda || []; st.arretrati = st.arretrati || [];
      st.ridare = Object.assign({ gen: [], feb: [], lug: [], set: [], str: [] }, st.ridare || {}); st.caduti = st.caduti || {}; st.anno = st.anno || annoDi(st); st.piano = estendiPiano(st.piano);
      if (st.inizio == null) st.inizio = st.anno;
      cornice(); vai();
    }

    /* ----- la cornice: anni, mesi, misure, libretto ----- */
    function cornice() {
      radice.innerHTML = `<div class="pa-alto"><ol class="pa-anni" aria-label="Gli anni"></ol><ol class="pa-mesi" aria-label="I mesi dell'anno"></ol><div class="pa-metri"></div><p class="pa-libretto"></p></div><div class="pa-scena gi-pannello" aria-live="polite"></div>`;
    }
    function alto(mese) {
      const ora = MESI.indexOf(mese || meseDi(st)), anno = st.anno || 1;
      $('.pa-anni').innerHTML = [1, 2, 3, 4, 5, 6].map(n => `<li class="${n < anno ? 'fatto' : n === anno ? 'ora' : ''}" aria-label="${ANNO_ROMANO[n]} anno"${n === anno ? ' aria-current="step"' : ''}>${ANNO_ROMANO[n]}</li>`).join('');
      $('.pa-mesi').innerHTML = MESI.map((m, i) => `<li class="${i < ora ? 'fatto' : i === ora ? 'ora' : ''}"${i === ora ? ' aria-current="step"' : ''}><span>${m}</span></li>`).join('');
      $('.pa-metri').innerHTML = Object.keys(METRI).map(k => `<div class="pa-metro ${k}${k !== 'studio' && st[k] < 20 ? ' basso' : ''}"><span>${METRI[k]}</span><b>${st[k]}</b><i role="img" aria-label="${METRI[k]}: ${st[k]} su 100"><u style="width:${st[k]}%"></u></i></div>`).join('');
      const quali = anno > 1 ? POSTI[anno] : st.passo > GRAD || st.libretto.istologia || st.libretto.anatomia ? PRIMO : FILTRO, m = mediaDi(st);
      $('.pa-libretto').innerHTML = `<b>${G.esc(G.nomeGiocatore() ? 'Libretto di ' + G.nomeGiocatore() : 'Il tuo libretto')}</b>` + quali.map(k => `<span class="${st.libretto[k] ? 'dato' : ''}">${G.esc(esameDi(st, k).n)} <i>${st.libretto[k] ? st.libretto[k].v + (st.libretto[k].lode ? 'L' : '') : '–'}</i></span>`).join('')
        + (anno > 1 ? `<span class="pa-tot">esami <i>${dati(st)} su ${TUTTI.length}</i></span>` : '') + (st.arretrati.length ? `<span class="pa-arretrati">arretrati <i>${st.arretrati.length}</i></span>` : '') + (m ? `<span class="pa-media">media <i>${virgola(m)}</i></span>` : '');
    }
    const scena0 = html => { const z = $('.pa-scena'); if (z.__domanda && typeof z.__domanda.__via === 'function') z.__domanda.__via(); z.__domanda = null; z.innerHTML = html;
      const r = radice.getBoundingClientRect(); if (r.top < 40 || r.top > innerHeight - 200) G.scorri(radice, 100);
      const h = z.querySelector('h2'); if (h) { try { h.focus({ preventScroll: true }); } catch (e) {} } return z; };
    const effetti = (d, e) => {
      const k = Object.keys(d), regalo = e && e.ripasso ? '<span class="su">Un ripasso in più al prossimo esame</span>' : '', tesi = e && e.tesi ? `<span class="${e.tesi > 0 ? 'su' : 'giu'}">Tesi ${e.tesi > 0 ? '+' : '−'}${Math.abs(e.tesi)}</span>` : '';
      const perche = [e && e.stanco && d.studio ? SPIEGA.stanco : '', e && e.assuefatto === 'umore' ? (d.umore < 0 ? SPIEGA.lassu : SPIEGA.assuefatto) : ''].filter(Boolean);
      return (k.length || regalo || tesi ? `<p class="pa-effetti">${k.map(x => `<span class="${d[x] > 0 ? 'su' : 'giu'}">${METRI[x]} ${d[x] > 0 ? '+' : '−'}${Math.abs(d[x])}</span>`).join('')}${regalo}${tesi}</p>` : '')
        + (perche.length ? `<p class="pa-nota pa-perche">${G.esc(perche.join(' '))}</p>` : '');
    };

    /* ----- avanti di un passo ----- */
    function vai() {
      ascolta(null);
      if (st.coda.length) {
        const k = st.coda[0];
        if (k.indexOf('fine:') === 0) return chiudi(k.slice(5));
        return scena(FORZATE[k], meseDi(st), () => { st.coda.shift(); }, false);
      }
      const p = PERCORSO[st.passo]; if (!p) return chiudi(sceglieFinale(st));
      if (entraAnno(st, p.anno)) ricorda();
      if (p[1] === 'scena') return scena(SCENE[scenaDi(st, p)], p[0], () => { st.passo++; }, true);
      if (p[1] === 'evento') {
        const ev = pesca(st, p[2], p[3]); if (!ev) { st.passo++; return vai(); }
        if (ev.raro) cambia(s => { s.rari = s.rari && typeof s.rari === 'object' ? s.rari : {}; if (!s.rari[ev.id]) s.rari[ev.id] = Date.now(); });
        ricorda(); return scena(ev, p[0], () => { st.passo++; }, true);
      }
      if (p[1] === 'esame') return esame(p[2], p[3], () => { st.passo++; });
      if (p[1] === 'ridai') {
        const k = p[2];
        if (k === 'str' && !st.ridati.strPronto) { st.ridare.str = st.arretrati.slice(); st.ridati.strPronto = 1; ricorda(); }
        const lista = st.ridare[k] || [];
        if (lista.length) return esame(lista[0], k, () => {});
        if (st.ridati[k] || st.anno > 1 || !SCENE['libero_' + k]) { st.passo++; return vai(); }
        return scena(SCENE['libero_' + k], p[0], () => { st.passo++; }, false);
      }
      if (p[1] === 'graduatoria') {
        if (!FILTRO.every(k => st.libretto[k])) return chiudi('fuori');
        return scena(GRADUATORIA, p[0], () => { st.passo++; }, false);
      }
      if (p[1] === 'tappa') return tappa(p[0]);
      if (p[1] === 'estate') {
        if (st.arretrati.length >= 4) return chiudi('palude');
        // fra un anno e l'altro, come una volta alla fine dell'anno: l'annuncio di fine partita (una volta per anno)
        // (e un anno chiuso conta per la missione del giorno «Chiudi un anno o arriva a un finale»)
        if (st.annuncio !== p[2]) { st.annuncio = p[2]; cambia((s, di) => { di.anni = (+di.anni || 0) + 1; }); ricorda(); G.alProfilo(); if (window.CortexVite) window.CortexVite.fineParita('storia'); }
        return scena(SCENE['estate' + p[2]], p[0], () => { st.passo++; }, false);
      }
      if (p[1] === 'anno') {
        const d = st.inizio !== p[2] ? nuovoAnno(st) : null; if (d) ricorda();
        const avvio = d ? `<p class="pa-nota">Comincia il ${ORDINALE[p[2]]} anno: materie nuove, e della preparazione resta la metà; l'estate, intanto, ti ha rimesso un po' in forze.</p>${effetti(d)}` : '';
        return scena(SCENE[SCENE_ANNO[p[2]][0](st)], p[0], () => { st.passo++; }, true, avvio);
      }
      if (p[1] === 'semestre') return scena(SCENE.semestre, p[0], () => { st.passo++; }, false);
      if (p[1] === 'tesi') {
        if (!laureabile(st)) return chiudi(st.umore >= 80 ? 'anima' : 'fuoricorso');
        return tesi(() => { st.passo++; });
      }
      return chiudi(sceglieFinale(st));
    }
    // una scena con le sue scelte; `fatto` sposta il segnalibro appena si sceglie, cosi' ricaricando non si rivive la stessa scena
    function scena(sc, mese, fatto, logora, prima) {
      alto(mese);
      const T = (v, k) => testo(st, v, sc.id + ':' + k), titolo = T(sc.t, 't');
      const capo = `<p class="pa-mese">${MESE[mese] || ''}${sc.raro ? ' · <span class="pa-raro">evento raro</span>' : ''}</p><h2 tabindex="-1">${G.esc(titolo)}</h2>${prima || ''}<p class="pa-testo">${G.esc(T(sc.x, 'x'))}</p>`;
      if (sc.solo) {
        // niente da scegliere: di quanto cambiano le misure si vede subito (provandolo su una copia dello stato), e vale al clic
        const fa = sc.fa || (s => applica(s, sc.solo[1])), copia = JSON.parse(JSON.stringify(Object.assign({}, st, { rnd: undefined })));
        const nota = sc.nota ? `<p class="pa-nota">${G.esc(T(sc.nota, 'nota'))}</p>` : '';
        scena0(capo + effetti(fa(copia)) + nota + `<div class="gi-azioni"><button type="button" class="btn-grad piccolo" data-solo>${G.esc(sc.solo[0])}</button></div>`);
        $('[data-solo]').addEventListener('click', () => { fa(st); fatto(); controlla(st); ricorda(); vai(); });
        return;
      }
      const z = scena0(capo + `<div class="pa-scelte">${sc.s.map((c, i) => `<button type="button" class="pa-scelta" data-i="${i}"><span class="gq-n" aria-hidden="true">${i + 1}</span><span>${G.esc(T(c[0], i + 'e'))}</span></button>`).join('')}</div>`);
      const scegli = i => {
        const c = sc.s[i]; if (!c) return; ascolta(null);
        if (c[3] && c[3].fine) { fatto(); return chiudi(c[3].fine); }
        const e = logora ? conLogorio(c[2], st) : c[2], d = applica(st, e, c[3]); fatto(); controlla(st); ricorda(); alto(mese);
        scena0(`<p class="pa-mese">${MESE[mese] || ''}</p><h2 tabindex="-1">${G.esc(titolo)}</h2><p class="pa-scelta-fatta">${G.esc(T(c[0], i + 'e'))}</p><p class="pa-testo">${G.esc(T(c[1], i + 'r'))}</p>${effetti(d, e)}<div class="gi-azioni"><button type="button" class="btn-grad piccolo" data-avanti>Avanti</button></div>`);
        const b = $('[data-avanti]'); b.addEventListener('click', vai); try { b.focus({ preventScroll: true }); } catch (e) {}
      };
      z.querySelectorAll('.pa-scelta').forEach(b => b.addEventListener('click', () => scegli(+b.getAttribute('data-i'))));
      ascolta(ev => { if (ev.ctrlKey || ev.metaKey || ev.altKey) return; const n = '123'.indexOf(ev.key); if (n >= 0 && sc.s[n]) { ev.preventDefault(); scegli(n); } });
    }
    // il bilancio del primo anno: uno dei ventuno, che resta nella collezione
    function tappa(mese) {
      const id = st.tappa && TAPPE[st.tappa] ? st.tappa : bilancioUno(st), T = TAPPE[id], prima = salvato(), nuova = !prima.tappe[id];
      st.tappa = id;
      cambia(s => { if (!s.tappe[id]) s.tappe[id] = Date.now(); }); ricorda();
      scena({ id: 'tappa:' + id, t: 'Il primo anno: ' + T.t, x: T.x, solo: ['Avanti', {}], nota: nuova ? 'Un bilancio del primo anno che non avevi ancora trovato. E adesso, il secondo anno.' : 'E adesso, il secondo anno.' }, mese, () => { st.passo++; }, false);
    }

    /* ----- un esame: quattro domande vere ----- */
    // che cosa succede a un esame non superato all'ultimo appello che ha
    function dopoBocciatura(id, appello, E) {
      if (SI_RIDA[appello]) return 'Si riprova ' + QUANDO[SI_RIDA[appello]] + '.';
      if (st.anno === 1 && FILTRO.indexOf(id) >= 0) return 'Per quest\'anno, con ' + E.n + ', è andata così.';
      if (st.anno === 6 && (appello === 'lug' || appello === 'str')) return 'Resta da dare: senza, a luglio non ci si laurea.';
      if (st.anno === 6) return (appello === 'set' ? 'Resta fra gli arretrati' : 'Diventa un esame arretrato') + ': c\'è ancora la sessione straordinaria di aprile.';
      return appello === 'set' ? 'Resta fra gli arretrati: si riprova il prossimo settembre.' : 'Diventa un esame arretrato: si riprova a settembre.';
    }
    function esame(id, appello, fatto) {
      const E = esameDi(st, id), c = condizioni(st), ultimo = !SI_RIDA[appello], mese = meseDi(st), arretrato = appello === 'set' || appello === 'str';
      alto(mese);
      scena0(`<p class="pa-mese">${MESE[mese]} · ${APPELLO[appello]}</p><h2 tabindex="-1">Esame di ${E.n}</h2>
        <p class="pa-testo">${arretrato ? 'È un esame arretrato. ' : ''}${c.domande === 1 ? 'Una domanda' : c.domande + ' domande'}: per passare ne servono due giuste, e il voto dipende anche dalla tua preparazione.${ultimo ? ' È l\'ultimo appello: il voto, se arriva, si tiene.' : ''}</p>
        <ul class="pa-condizioni">
          <li>${c.ripassi ? `Preparazione ${st.studio}${c.regalo ? (c.regalo === 1 ? ', più un ripasso guadagnato' : ', più due ripassi guadagnati') + ' durante l\'anno' : ''}: hai ${c.ripassi === 1 ? 'un ripasso' : c.ripassi + ' ripassi'}. Ognuno toglie due risposte sbagliate da una domanda.` : `Preparazione ${st.studio}: troppo poca per avere ripassi.`}</li>
          ${c.ansia ? `<li class="male">Umore ${st.umore}: con il morale a terra, un ripasso in meno.</li>` : ''}
          ${c.sfinimento ? `<li class="male">Energia ${st.energia}: all'ultima domanda non ci arrivi, te ne restano ${c.domande}.</li>` : ''}
          <li>${(() => { const vt = n => { const x = votoDi(n, st.studio, c.domande); return x.v + (x.lode ? ' e lode' : ''); }; return `Il voto, con questa preparazione: ${vt(c.domande)} con tutte giuste, ${c.domande > 3 ? vt(3) + ' con tre, ' : ''}${vt(2)} con due.`; })()}</li>
        </ul>
        <div class="gi-azioni"><button type="button" class="btn-grad piccolo" data-entra>Entra in aula</button></div>`);
      $('[data-entra]').addEventListener('click', () => {
        scena0('<p class="pa-attesa">Il professore distribuisce i fogli…</p>');
        G.domande(E.slug, c.domande).then(lista => {
          let i = 0, giuste = 0, ripassi = c.ripassi;
          const passo = () => {
            if (i >= lista.length) return risultato(giuste, lista.length);
            const z = scena0(`<div class="pa-esame-alto"><span>Esame di ${E.n} · domanda ${i + 1} di ${lista.length}</span><button type="button" class="gi-sec" data-ripasso ${ripassi ? '' : 'disabled'}>Ripasso <b>${ripassi}</b></button></div><div class="pa-domanda"></div>`), dove = z.lastChild; z.__domanda = dove;
            const br = $('[data-ripasso]'); br.addEventListener('click', () => { if (ripassi > 0 && dove.__dimezza && dove.__dimezza()) { ripassi--; br.disabled = true; br.querySelector('b').textContent = ripassi; } });
            G.chiedi(dove, lista[i], { dopo: ok => { if (ok) giuste++; br.disabled = true; return { avanti: i === lista.length - 1 ? 'Consegna' : 'Avanti' }; } }).then(() => { i++; passo(); });
          };
          passo();
        });
      });
      function risultato(giuste, quante) {
        const voto = votoDi(giuste, st.studio, quante), testoVoto = voto.v + (voto.lode ? ' e lode' : '');
        const riga = `${giuste === 1 ? 'Una risposta giusta' : giuste === 0 ? 'Nessuna risposta giusta' : giuste + ' risposte giuste'} su ${quante}`;
        const chiudiEsame = accetta => {
          const d = registra(st, id, appello, voto, accetta); fatto(); ricorda(); alto(mese);
          if (voto.v && accetta) cambia((s, di) => { di.esami = (+di.esami || 0) + 1; });
          G.alProfilo();
          return d;
        };
        if (!voto.v) {
          const d = chiudiEsame(false);
          scena0(`<p class="pa-mese">Esame di ${E.n}</p><h2 tabindex="-1">Non superato</h2><p class="pa-testo">${riga}: non basta. ${G.esc(dopoBocciatura(id, appello, E))}</p>${effetti(d)}<div class="gi-azioni"><button type="button" class="btn-grad piccolo" data-avanti>Avanti</button></div>`);
          $('[data-avanti]').addEventListener('click', vai); return;
        }
        if (ultimo || (voto.v === 30)) {
          const d = chiudiEsame(true);
          scena0(`<p class="pa-mese">Esame di ${E.n}</p><h2 tabindex="-1">${testoVoto.charAt(0).toUpperCase() + testoVoto.slice(1)}</h2><p class="pa-testo">${riga}. ${voto.lode ? 'Il professore alza gli occhi dal foglio, ti guarda e scrive una L accanto al trenta.' : voto.v >= 27 ? 'Firma sul libretto, e un cenno del capo che vale più del voto.' : 'Il voto va sul libretto.'}${arretrato ? ' Un arretrato in meno.' : ''}</p>${effetti(d)}<div class="gi-azioni"><button type="button" class="btn-grad piccolo" data-avanti>Avanti</button></div>`);
          $('[data-avanti]').addEventListener('click', vai); return;
        }
        scena0(`<p class="pa-mese">Esame di ${E.n}</p><h2 tabindex="-1">${voto.v}</h2><p class="pa-testo">${riga}. Il professore ti guarda da sopra gli occhiali: «Accetta?». Se rifiuti si riprova ${QUANDO[SI_RIDA[appello]]}, e varrà il voto di quel giorno, qualunque sia.</p>
          <div class="pa-scelte"><button type="button" class="pa-scelta" data-voto="si"><span class="gq-n" aria-hidden="true">1</span><span>Accetti il ${voto.v}</span></button><button type="button" class="pa-scelta" data-voto="no"><span class="gq-n" aria-hidden="true">2</span><span>Rifiuti e riprovi ${QUANDO[SI_RIDA[appello]]}</span></button></div>`);
        const decidi = accetta => {
          ascolta(null); const d = chiudiEsame(accetta);
          scena0(`<p class="pa-mese">Esame di ${E.n}</p><h2 tabindex="-1">${accetta ? voto.v + ', accettato' : 'Voto rifiutato'}</h2><p class="pa-testo">${accetta ? 'Firma sul libretto. Un esame in meno.' : 'Il professore fa una riga sul foglio. Uscendo dall\'aula ti chiedi se hai fatto bene: lo saprai ' + QUANDO[SI_RIDA[appello]] + '.'}</p>${effetti(d)}<div class="gi-azioni"><button type="button" class="btn-grad piccolo" data-avanti>Avanti</button></div>`);
          const b = $('[data-avanti]'); b.addEventListener('click', vai); try { b.focus({ preventScroll: true }); } catch (e) {}
        };
        $('[data-voto="si"]').addEventListener('click', () => decidi(true)); $('[data-voto="no"]').addEventListener('click', () => decidi(false));
        ascolta(ev => { if (ev.ctrlKey || ev.metaKey || ev.altKey) return; if (ev.key === '1') { ev.preventDefault(); decidi(true); } else if (ev.key === '2') { ev.preventDefault(); decidi(false); } });
      }
    }

    /* ----- la tesi: tre domande della commissione, poi la proclamazione ----- */
    function tesi(fatto) {
      const k = argomentoTesi(st), E = esameDi(st, k), c = condizioni(st), mese = meseDi(st), tipo = TESI[st.tesi] ? st.tesi : 'compilativa', b = bonusTesi(st);
      alto(mese);
      const quale = tipo === 'sperimentale' ? 'sperimentale, con i grafici a colori' : tipo === 'clinica' ? 'clinica, con i dati dei tuoi pazienti' : 'compilativa, ordinata come un manuale';
      scena0(`<p class="pa-mese">${MESE[mese]} · la discussione</p><h2 tabindex="-1">La tesi</h2>
        <p class="pa-testo">${G.esc(riempi(st, `Aula magna, un caldo da serra. Sul tavolo della commissione c'è la tua tesi ${quale}, aperta alla pagina dei ringraziamenti. In fondo all'aula ci sono la tua famiglia, {amica}, {amico} e un bel pezzo della tua storia. Dieci minuti di presentazione, poi le domande: tre, su ${E.n}.`))}</p>
        <ul class="pa-condizioni">
          <li>Ogni risposta giusta vale punti per il voto di laurea. ${c.ripassi ? `Hai ${c.ripassi === 1 ? 'un ripasso' : c.ripassi + ' ripassi'}, come agli esami.` : 'Con questa preparazione, niente ripassi.'}</li>
          <li>Tesi ${tipo}: fino a ${TESI[tipo]} punti${b ? (b > 0 ? ', più ' : ', meno ') + (Math.abs(b) === 1 ? 'uno' : Math.abs(b)) + ' per come l\'hai scritta' : ''}.</li>
        </ul>
        <div class="gi-azioni"><button type="button" class="btn-grad piccolo" data-entra>Comincia la discussione</button></div>`);
      $('[data-entra]').addEventListener('click', () => {
        scena0('<p class="pa-attesa">Il presidente della commissione sfoglia la tua tesi…</p>');
        G.domande(E.slug, 3).then(lista => {
          let i = 0, giuste = 0, ripassi = c.ripassi;
          const passo = () => {
            if (i >= lista.length) return proclama(giuste, lista.length);
            const z = scena0(`<div class="pa-esame-alto"><span>La discussione · domanda ${i + 1} di ${lista.length}</span><button type="button" class="gi-sec" data-ripasso ${ripassi ? '' : 'disabled'}>Ripasso <b>${ripassi}</b></button></div><div class="pa-domanda"></div>`), dove = z.lastChild; z.__domanda = dove;
            const br = $('[data-ripasso]'); br.addEventListener('click', () => { if (ripassi > 0 && dove.__dimezza && dove.__dimezza()) { ripassi--; br.disabled = true; br.querySelector('b').textContent = ripassi; } });
            G.chiedi(dove, lista[i], { dopo: ok => { if (ok) giuste++; br.disabled = true; return { avanti: i === lista.length - 1 ? 'Fine della discussione' : 'Avanti' }; } }).then(() => { i++; passo(); });
          };
          passo();
        });
      });
      function proclama(giuste, quante) {
        const l = st.laurea = votoLaurea(st, Math.round(giuste * 3 / Math.max(1, quante))); fatto(); ricorda(); alto(mese); G.alProfilo();
        const m = mediaDi(st), titolo = l.voto === 110 ? 'Centodieci' + (l.lode ? ' e lode' : '') : l.voto + ' su 110';
        scena0(`<p class="pa-mese">${MESE[mese]} · la proclamazione</p><h2 tabindex="-1">${titolo}</h2>
          <p class="pa-testo">${giuste === 1 ? 'Una risposta giusta' : giuste === 0 ? 'Nessuna risposta giusta' : giuste + ' risposte giuste'} su ${quante}. La commissione si ritira per dieci minuti che durano un'ora. Poi rientra, tutti in piedi, e il presidente legge la formula della proclamazione: in fondo, il numero.${l.lode ? ' E dopo il numero, la parola che speravi.' : ''} Fuori ti aspettano la corona d'alloro, i coriandoli e le persone di questi sei anni.</p>
          <ul class="pa-voto"><li>Dalla media (${virgola(m)}): <b>${virgola(l.base)}</b></li><li>Tesi: <b>+${l.punti}</b></li><li>Laurea in corso: <b>+${IN_CORSO}</b></li>${l.lodi ? `<li>Lodi: <b>+${virgola(l.lodi)}</b></li>` : ''}${l.pulito ? '<li>Nessun esame arretrato: <b>+1</b></li>' : ''}${l.estero ? '<li>Erasmus: <b>+1</b></li>' : ''}<li class="pa-voto-tot">Totale: <b>${virgola(l.tot)}</b>${l.tot > 110 ? (l.lode ? ' (da 113 in su, la lode)' : ' (oltre 110 non si sale; la lode arriva da 113)') : ''}</li></ul>
          <div class="gi-azioni"><button type="button" class="btn-grad piccolo" data-avanti>Avanti</button></div>`);
        const b = $('[data-avanti]'); b.addEventListener('click', vai); try { b.focus({ preventScroll: true }); } catch (e) {}
      }
    }

    /* ----- il finale ----- */
    function chiudi(id) {
      ascolta(null);
      const F = FINALI[id] || FINALI.fuoricorso, prima = salvato(), nuovoFinale = !prima.finali[id];
      st.finito = true; st.fine = id;
      cambia((s, di) => { if (!s.finali[id]) s.finali[id] = Date.now(); di.finali = (+di.finali || 0) + 1; s.partita = null; });
      const s = salvato(), chiavi = Object.keys(FINALI), trovati = chiavi.filter(k => s.finali[k]).length, m = mediaDi(st), mese = meseDi(st), fino = Math.max(1, st.anno || 1);
      alto(mese);
      const anni = [1, 2, 3, 4, 5, 6].filter(n => n <= fino).map(n => `<tbody><tr class="pa-pagella-anno"><th scope="rowgroup" colspan="2">${ANNO_ROMANO[n]} anno</th></tr>${POSTI[n].map(k => `<tr><th scope="row"><a href="${G.esc(new URL('corsi/' + esameDi(st, k).slug + '/index.html', G.BASE).href)}">${G.esc(esameDi(st, k).n)}</a></th><td>${st.libretto[k] ? st.libretto[k].v + (st.libretto[k].lode ? ' e lode' : '') : 'da dare'}</td></tr>`).join('')}</tbody>`).join('');
      scena0(`<div class="pa-fine"><p class="pa-mese">${MESE[mese]} · ${ORDINALE[fino]} anno · finale${nuovoFinale ? ' nuovo' : ''}</p><h2 tabindex="-1">${G.esc(testo(st, F.t, 'finale-t:' + id))}</h2><p class="pa-testo">${G.esc(testo(st, F.x, 'finale:' + id))}</p>
        <table class="pa-pagella"><caption>${G.esc(G.nomeGiocatore() ? 'Il libretto di ' + G.nomeGiocatore() : 'Il tuo libretto')}</caption>${anni}<tfoot>${m ? `<tr><th scope="row">Media</th><td>${virgola(m)}</td></tr>` : ''}${st.laurea ? `<tr><th scope="row">Voto di laurea</th><td>${votoBreve(st.laurea)}</td></tr>` : ''}</tfoot></table>
        <p class="pa-nota">Finali trovati: ${trovati} su ${chiavi.length}. Le domande degli esami vengono dai corsi qui sopra: lì ci si allena davvero.</p>
        <div class="gi-azioni"><button type="button" class="btn-grad piccolo" data-fa="nuovo">Ricomincia dal primo giorno</button><button type="button" class="gi-sec" data-fa="finali">I finali trovati</button><button type="button" class="gi-sec" data-fa="dillo">Condividi</button></div></div>`);
      G.alProfilo();
      if (window.CortexVite) window.CortexVite.fineParita('storia');      // la partita e' finita: annuncio di fine partita
    }

    radice.addEventListener('click', ev => {
      const m = ev.target.closest('.pa-modo');
      if (m) { scelta.modo = m.getAttribute('data-modo') === 'miei' ? 'miei' : 'primo'; salvaScelta(); segnaScelta(); return; }
      const c = ev.target.closest('.pa-scegli .tr-corso');
      if (c) { const k = c.getAttribute('data-slug'), l = scelta.corsi = scelta.corsi || [], i = l.indexOf(k); if (i >= 0) l.splice(i, 1); else if (l.length < MAX_CORSI) l.push(k); salvaScelta(); segnaScelta(); return; }
      const b = ev.target.closest('[data-fa]'); if (!b || b.disabled) return; const che = b.getAttribute('data-fa');
      if (che === 'nuovo') nuovo(); else if (che === 'riprendi') riprendi(); else if (che === 'finali') inizio();
      else if (che === 'dillo' && st) G.condividi('Sopravvivi alla laurea su Cortex: il mio finale è «' + testo(st, (FINALI[st.fine] || {}).t || '', 'finale-t:' + st.fine) + '»' + (st.laurea ? ', laurea con ' + votoBreve(st.laurea) : mediaDi(st) ? ', media ' + virgola(mediaDi(st)) : '') + '.', new URL('primo-anno.html', G.BASE).href, b);
    });
    inizio();
    // per le prove
    el.__storia = { scelta: () => JSON.parse(JSON.stringify(scelta)), pianoDi, estendiPiano, stato: () => (st ? JSON.parse(JSON.stringify(Object.assign({}, st, { rnd: undefined, mese: meseDi(st), media: mediaDi(st) }))) : null), metti: o => { Object.assign(st, o); alto(); }, vai: () => vai(), simula, votoDi, condizioni, sceglieFinale, bilancioUno, votoLaurea, nuovoStato, entraAnno,
      scenaDi: (seme, passo) => scenaDi({ seme, passo }, PERCORSO[passo]), nomi: seme => nomiDi({ seme }), testo: (seme, v, k) => testo(Object.assign(nuovoStato(seme), { seme }), v, k), impronta, esameDi: (seme, k) => esameDi({ seme }, k),
      dati: { SCENE, EVENTI, FORZATE, FINALI, TAPPE, PERCORSO, GRADUATORIA, NOMI, ANNI, POSTI, TUTTI, SCENE_ANNO, SPECIALI: SPECIALI.map(x => x[0]), SPECIALI_UNO: SPECIALI_UNO.map(x => x[0]), FONTI_SPECIALI: SPECIALI.concat(SPECIALI_UNO).map(x => String(x[1])).join(' '), DA_VERSIONE_1, EQUILIBRIO, SPIEGA, TESI }, conLogorio };
  }
  const avvia = () => document.querySelectorAll('[data-storia]').forEach(el => { if (!el.__storia) monta(el); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia); else avvia();
})();
