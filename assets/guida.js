/* Cortex · guida.js — i tutorial e il messaggio delle novita'.
   Un tutorial e' un video breve girato sul sito vero (assets/guide/<nome>.mp4, muto) con le didascalie scritte qui sotto: il testo
   non e' dentro il video, cosi' resta nitido, lo leggono i lettori di schermo e, se il video non parte, c'e' comunque l'elenco dei passi.
   Questo file non sta nelle pagine: lo carica profilo.js la prima volta che serve (CortexProfilo.tutorial e CortexProfilo.novita).
   - CortexGuida.apri(nome, opz): apre il tutorial. Parte da solo la prima volta che si apre un gioco o il profilo (lo decide profilo.js,
     dai pulsanti con data-cx-video e data-cx-video-auto) e si rivede dallo stesso pulsante.
   - CortexGuida.novita(opz): il messaggio con l'elenco delle cose nuove, una volta per ogni versione dell'elenco (NOVITA_V, in profilo.js).
   Con «riduci movimento» il video non parte da solo: si vedono i passi scritti e si puo' farlo partire a mano.
   I codici in VERSIONI li scrive monta-guida.sh (sono l'md5 dei video: se un video cambia, il browser lo riscarica). */
(function () {
  'use strict';
  if (window.CortexGuida) return;
  const P = window.CortexProfilo || {}, RADICE = P.RADICE || '';
  const FERMO = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const VERSIONI = {"corsa":"139881e4","torre":"acb62ef2","mitosi":"18563cd4","storia":"a50f4c7e","ambulatorio":"6ee527fb","ecg":"36fe22d2","orale":"5f70216f","viaggio":"c8e6c622","avatar":"56da3ed2","cambio":"14e76566"};

  /* ---------- i tutorial: nome, misure del video, durata in secondi, didascalie [da che secondo, testo] ---------- */
  const TUTORIAL = {"corsa":{"nome":"Corsa in corsia","w":640,"h":544,"sec":15.0,"passi":[[0,"La prima corsa è guidata: ti mostra i comandi uno alla volta"],[2.3,"Tocca il campo per saltare libri e carrelli"],[5.9,"Tieni premuto «Abbassati» per passare sotto virus e notifiche"],[9.8,"Tieni il dito più a lungo per saltare più in alto"],[13.4,"Ogni 1000 metri ti aspetta un boss: sono dieci"]]},"torre":{"nome":"La torre della sessione","w":432,"h":936,"sec":11.3,"passi":[[0,"Scegli da uno a tre esami: le porte della torre sono i loro capitoli"],[1.4,"A ogni piano apri una delle tre porte"],[2.8,"Dietro c'è una domanda. Il bigino toglie due risposte sbagliate"],[5.2,"Con la risposta giusta sali di un piano"],[8.0,"Hai tre appelli: ogni errore ne costa uno"]]},"mitosi":{"nome":"Mitosi","w":432,"h":936,"sec":11.2,"passi":[[0,"Scorri con il dito: tutte le caselle scivolano da quella parte"],[2.2,"Due caselle uguali che si scontrano diventano una, del livello dopo"],[6.6,"Annullare una mossa costa una domanda dei tuoi corsi"]]},"storia":{"nome":"Sopravvivi alla laurea","w":432,"h":936,"sec":13.4,"passi":[[0,"Sei anni di Medicina in una storia a bivi"],[1.2,"A ogni scena scegli: ogni scelta sposta energia, preparazione e umore"],[5.8,"Agli esami rispondi a domande vere dei corsi"],[10.8,"Si arriva fino alla tesi e alla proclamazione: i finali sono trentuno"]]},"ambulatorio":{"nome":"Ambulatorio","w":432,"h":936,"sec":14.1,"passi":[[0,"Tre pazienti per turno, con le malattie dei corsi clinici"],[1.2,"Ascolta il racconto e fai le domande dell'anamnesi"],[4.3,"Sul lettino: prima l'esame generale, poi le manovre, regione per regione"],[9.4,"Scrivi la ricetta: diagnosi, esami e terapia"],[11.8,"Il voto è in trentesimi: tutto giusto vale la lode"]]},"ecg":{"nome":"ECG a raffica","w":432,"h":936,"sec":11.1,"passi":[[0,"Un ECG dopo l'altro, generato al momento"],[1.0,"Hai tre risposte: scegli prima che finisca il tempo"],[3.8,"Dopo ogni risposta trovi i criteri per riconoscerlo"],[6.2,"Salendo di livello i tracciati si fanno più difficili"],[8.7,"Al terzo errore la partita finisce"]]},"orale":{"nome":"Orale","w":432,"h":936,"sec":13.7,"passi":[[0,"Scegli un esame dal libretto: ogni corso ha il suo professore"],[2.5,"Il professore fa la domanda…"],[4.6,"…e parte la raffica: trascina il dito e schiva tutto"],[9.0,"Poi tocca a te: scegli la mossa e rispondi"],[11.1,"Ogni risposta giusta alza la convinzione, che è il tuo voto"]]},"viaggio":{"nome":"Viaggio nel corpo","w":432,"h":936,"sec":14.7,"passi":[[0,"Una sonda risale il corpo: dieci zone, dall'intestino al cervello"],[1.7,"Con la croce ti muovi e prendi le scale"],[4.4,"Con «Salta» cadi sui germi e li schiacci"],[6.6,"In cima prendi le tre capsule: il capo scappa"],[11.3,"Esci dalla corda prima che salga la marea"]]},"avatar":{"nome":"Avatar, exp e «Accudisci»","w":432,"h":936,"sec":38.3,"passi":[[0,"Questo è il tuo profilo: avatar, livello ed exp"],[2.3,"L'avatar lo personalizzi tu: capelli, occhiali, vestiti, sfondi"],[8.0,"I pezzi con il lucchetto si sbloccano salendo di livello"],[13.3,"L'exp arriva studiando: ogni risposta nei corsi ne vale un po'"],[19.2,"Sali di livello, e arrivano pezzi nuovi per l'avatar"],[22.9,"Ogni giorno ci sono tre missioni: valgono exp in più"],[26.2,"Poi c'è «Accudisci»: al tuo avatar serve mangiare…"],[30.8,"…lavarsi…"],[34.5,"…e dormire. Se sta bene, l'exp vale di più: fino a ×1,25"]],"sopra":"Il tuo profilo"},"cambio":{"nome":"Come si cambia versione","w":432,"h":936,"sec":9.9,"passi":[[0,"L'interruttore «Fun» è in alto a sinistra, sotto il logo"],[2.3,"Spento, Cortex torna com'era: solo lo studio"],[6.3,"Acceso, è Cortex.fun: avatar, livelli e giochi"]],"sopra":"Cortex e Cortex.fun"}};

  /* ---------- le novita': cambiando l'elenco si alza NOVITA_V in profilo.js, e il messaggio ricompare una volta a chi ha Cortex.fun ---------- */
  const GIOCHI = [
    ['corsa', 'corsa.html', 'Corsa in corsia', 'Corri con la barella lungo i sei anni, fra ostacoli, bonus e dieci boss.'],
    ['ambulatorio', 'ambulatorio.html', 'Ambulatorio', 'Fai il medico di base: anamnesi, visita sul lettino e ricetta.'],
    ['orale', 'orale.html', 'Orale', 'Schivi le raffiche del professore, poi rispondi. Ventisette esami.'],
    ['storia', 'primo-anno.html', 'Sopravvivi alla laurea', 'Una storia a bivi lunga sei anni, con esami veri e trentuno finali.'],
    ['torre', 'torre.html', 'La torre della sessione', 'Un piano per ogni risposta giusta: tre porte, tre appelli.'],
    ['mitosi', 'mitosi.html', 'Mitosi', 'Unisci le caselle uguali, da un atomo fino a un medico.'],
    ['ecg', 'ecg.html', 'ECG a raffica', 'Un ECG dopo l\'altro: riconoscilo prima che scada il tempo.'],
    ['viaggio', 'viaggio.html', 'Viaggio nel corpo', 'Una sonda risale il corpo: dieci zone, dieci capi da battere.']
  ];
  const NOVITA = {
    titolo: 'Le novità di Cortex.fun',
    carte: [
      { c: '#3DF5A6', g: 'rgba(61,245,166,.34)', t: 'Il tuo avatar', x: 'Ogni risposta nei corsi vale exp: sali di livello, sblocchi pezzi nuovi e lo tieni in forma.' },
      { c: '#FFB547', g: 'rgba(255,120,110,.34)', t: 'Otto giochi', x: 'Per ripassare con le domande dei tuoi corsi. Le vite per giocare arrivano studiando.' },
      { c: '#5B8CFF', g: 'rgba(91,140,255,.38)', t: 'Fun, quando vuoi', x: 'Vuoi solo studiare? Spegni «Fun» sotto il logo: exp e progressi restano.', video: 'cambio', invito: 'Guarda come si fa', quanto: '10 s' }
    ]
  };

  /* ---------- lo stile ---------- */
  const STILE = `
html.cxg-aperto,html.cxg-aperto body{overflow:hidden!important}
.cxg{position:fixed;inset:0;z-index:2147482500;display:grid;place-items:center;padding:max(12px,env(safe-area-inset-top,0px)) 12px max(12px,env(safe-area-inset-bottom,0px));background:rgba(3,5,10,.78);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);animation:cxg-entra .22s ease both}
.cxg-scheda{position:relative;display:flex;flex-direction:column;align-items:stretch;box-sizing:border-box;margin:0;padding:0;width:min(420px,100%);outline:0;max-height:100%;border-radius:26px;background:#0D1323;border:1px solid rgba(255,255,255,.16);color:#EEF3FF;font:500 15px/1.5 var(--f-testo,"Plus Jakarta Sans",system-ui,sans-serif);box-shadow:0 30px 80px rgba(0,0,0,.6);overflow:hidden;animation:cxg-sale .34s cubic-bezier(.22,1,.36,1) both}
.cxg-scheda::before{content:"";position:absolute;left:26px;right:26px;top:0;height:2px;border-radius:2px;background:linear-gradient(90deg,#3DF5A6,#5B8CFF 55%,#FF4D9D)}
.cxg-testa,.cxg-azioni,.cxg-nv-testa,.cxg-nv-piede{margin:0}
.cxg-testa{flex:none;display:flex;align-items:flex-start;gap:12px;padding:18px 16px 12px 20px}
.cxg-testa>div{min-width:0;flex:1}
.cxg-sopra{margin:0 0 2px;color:#8FA0C4;font:500 12px/1.4 var(--f-mono,"IBM Plex Mono",ui-monospace,monospace);letter-spacing:.02em}
.cxg-testa h2{margin:0;font:800 1.32rem/1.15 var(--f-display,"Syne",system-ui,sans-serif);letter-spacing:-.02em;color:#fff}
.cxg-chiudi{flex:none;display:grid;place-items:center;width:38px;height:38px;margin:-4px 0 0;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#EEF3FF;cursor:pointer}
.cxg-chiudi svg{width:16px;height:16px}
.cxg-chiudi:hover{background:rgba(255,255,255,.14)}
.cxg-corpo{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 20px 4px}
.cxg-schermo{position:relative;margin:0 auto;border-radius:18px;overflow:hidden;background:#05070D;box-shadow:0 0 0 1px rgba(255,255,255,.14);max-width:100%}
.cxg-schermo.alto{height:min(52vh,500px);height:min(52dvh,500px);width:auto}
.cxg-schermo video,.cxg-schermo img{display:block;width:100%;height:100%;object-fit:cover;background:#05070D}
.cxg-schermo>button.cxg-tocco{position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;background:transparent;cursor:pointer;-webkit-tap-highlight-color:transparent}
.cxg-play{position:absolute;left:50%;top:50%;display:grid;place-items:center;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:rgba(5,7,13,.72);box-shadow:0 0 0 2px rgba(255,255,255,.8);color:#fff;pointer-events:none;opacity:0;transform:scale(.8);transition:opacity .2s,transform .2s}
.cxg-play svg{width:24px;height:24px;margin-left:3px}
.cxg-play .g{display:none;margin-left:0}
.cxg-schermo.finito .cxg-play{opacity:1;transform:none}
.cxg-schermo.finito .cxg-play .p{display:none}
.cxg-schermo.finito .cxg-play .g{display:block}
.cxg-b:disabled{opacity:.38;cursor:default}
.cxg-b:disabled:hover{background:rgba(255,255,255,.06)}
.cxg-b svg.dx{order:2}
.cxg-b.primo.pronto{animation:cxg-pronto 1.5s ease-in-out infinite}
@keyframes cxg-pronto{0%,100%{box-shadow:0 0 0 0 rgba(61,245,166,0)}50%{box-shadow:0 0 0 6px rgba(61,245,166,.3)}}
.cxg-nav-film{display:none}
.cxg-film.pieno .cxg-nav-film{flex:none;display:flex;justify-content:center;gap:10px;width:min(560px,100%);margin:0 auto}
.cxg-film.pieno .cxg-nav-film .cxg-b{flex:1 1 0}
.cxg-schermo.fermo .cxg-play{opacity:1;transform:none}
.cxg-barre{display:flex;gap:4px;margin:12px 0 0}
.cxg-barre button{flex:1 1 0;height:16px;margin:0;padding:6px 0;border:0;background:transparent;cursor:pointer}
.cxg-barre button i{display:block;height:4px;border-radius:4px;background:rgba(255,255,255,.18);overflow:hidden}
.cxg-barre button b{display:block;width:0;height:100%;border-radius:4px;background:linear-gradient(90deg,#3DF5A6,#5B8CFF)}
.cxg-barre button:focus-visible i{outline:2px solid #3DF5A6;outline-offset:2px}
.cxg-dida{display:flex;align-items:flex-start;gap:10px;min-height:4.5em;margin:6px 0 0;font-size:1.02rem;line-height:1.42;font-weight:600;color:#fff}
.cxg-dida b{flex:none;display:grid;place-items:center;width:1.7em;height:1.7em;margin-top:-.1em;border-radius:50%;background:rgba(61,245,166,.14);color:#3DF5A6;font:600 .8em/1 var(--f-mono,"IBM Plex Mono",ui-monospace,monospace)}
.cxg-passi{margin:10px 0 6px;padding:0;list-style:none;counter-reset:cxg}
.cxg-passi li{position:relative;margin:0 0 8px;padding-left:2.2em;color:#DCE4F7;font-size:.96rem;line-height:1.45;counter-increment:cxg}
.cxg-passi li::before{content:counter(cxg);position:absolute;left:0;top:.05em;display:grid;place-items:center;width:1.6em;height:1.6em;border-radius:50%;background:rgba(61,245,166,.14);color:#3DF5A6;font:600 .8em/1 var(--f-mono,"IBM Plex Mono",ui-monospace,monospace)}
.cxg-azioni{flex:none;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px;padding:12px 20px 18px}
.cxg-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 20px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#EEF3FF;font:700 .95rem/1.2 var(--f-testo,"Plus Jakarta Sans",system-ui,sans-serif);cursor:pointer;text-decoration:none}
.cxg-b:hover{background:rgba(255,255,255,.13)}
.cxg-b.primo{border:0;background:linear-gradient(100deg,#3DF5A6,#5B8CFF);color:#04060C}
.cxg-b.primo:hover{filter:brightness(1.08)}
.cxg-b svg{width:14px;height:14px;flex:none}
.cxg-b small{font:500 .8em/1 var(--f-mono,"IBM Plex Mono",ui-monospace,monospace);opacity:.8}
.cxg button:focus-visible,.cxg a:focus-visible{outline:2px solid #3DF5A6;outline-offset:2px}
.cxg-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.cxg-film{position:relative}
.cxg-pieno{position:absolute;right:10px;bottom:10px;z-index:2;display:grid;place-items:center;width:40px;height:40px;margin:0;padding:0;border:0;border-radius:12px;background:rgba(5,7,13,.62);box-shadow:inset 0 0 0 1px rgba(255,255,255,.22);color:#fff;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.cxg-pieno:hover{background:rgba(5,7,13,.85)}
.cxg-pieno svg{width:18px;height:18px}
.cxg-pieno .esci,.cxg-film.pieno .cxg-pieno .entra{display:none}
.cxg-film.pieno .cxg-pieno .esci{display:block}
.cxg-film.pieno{display:flex;flex-direction:column;gap:10px;box-sizing:border-box;width:100%;height:100%;padding:max(12px,env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) max(14px,env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));background:#000}
.cxg-film.pieno.finto{position:fixed;inset:0;z-index:5}
.cxg-finto .cxg-scheda{animation:none;transform:none}
.cxg-film.pieno .cxg-schermo{flex:1 1 auto;min-height:0;width:100%;height:auto!important;aspect-ratio:auto!important;border-radius:14px;box-shadow:none;background:#000}
.cxg-film.pieno .cxg-schermo video{object-fit:contain;background:#000}
.cxg-film.pieno .cxg-barre{order:-1;flex:none;width:min(560px,100%);margin:0 auto}
.cxg-film.pieno .cxg-dida{flex:none;justify-content:center;width:min(640px,100%);min-height:3em;margin:0 auto;font-size:clamp(1.02rem,2.4vw,1.3rem)}
.cxg-film.pieno .cxg-pieno{right:12px;bottom:12px;width:46px;height:46px}
.cxg-scheda.cxg-novita{width:min(410px,100%)}
.cxg-nv-testa{flex:none;display:flex;align-items:center;gap:10px;padding:16px 14px 10px 20px}
.cxg-nv-marchio{margin:0;font:800 1.08rem/1 var(--f-display,"Syne",system-ui,sans-serif);letter-spacing:-.02em}
.cxg-nv-marchio b,.cxg-nv-parola b{background:linear-gradient(95deg,#3DF5A6,#5B8CFF 60%,#B58CFF);-webkit-background-clip:text;background-clip:text;color:transparent}
.cxg-nv-marchio i,.cxg-nv-parola i{font-style:normal;background:linear-gradient(95deg,#FF4D9D,#FFB547);-webkit-background-clip:text;background-clip:text;color:transparent}
.cxg-nv-punti{display:flex;margin-left:auto}
.cxg-nv-punti button{display:grid;place-items:center;width:26px;height:34px;margin:0;padding:0;border:0;background:transparent;cursor:pointer}
.cxg-nv-punti i{display:block;width:8px;height:8px;border-radius:99px;background:rgba(255,255,255,.24);transition:width .35s cubic-bezier(.34,1.56,.64,1),background .3s}
.cxg-nv-punti [aria-current] i{width:22px;background:var(--c)}
.cxg-nv-binario{flex:1 1 auto;min-height:0;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.cxg-nv-binario::-webkit-scrollbar{display:none}
.cxg-nv-carta{flex:0 0 100%;box-sizing:border-box;display:flex;flex-direction:column;padding:2px 20px 4px;scroll-snap-align:start;scroll-snap-stop:always;overflow-y:auto}
.cxg-nv-vista{position:relative;flex:none;height:clamp(178px,31vh,232px);margin:0 0 18px;border-radius:22px;overflow:hidden;background:radial-gradient(60% 75% at 50% 58%,var(--g),transparent 72%),radial-gradient(120% 90% at 50% 120%,rgba(255,255,255,.06),transparent 60%),#090E1B;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.cxg-nv-carta h3{margin:0 0 6px;font:800 1.55rem/1.08 var(--f-display,"Syne",system-ui,sans-serif);letter-spacing:-.025em;color:#fff}
.cxg-nv-carta p{margin:0;max-width:34ch;color:#C5CEE2;font-size:1.02rem;line-height:1.5}
.cxg-nv-link{align-self:flex-start;display:inline-flex;align-items:center;gap:7px;margin:12px 0 0;padding:7px 13px 7px 11px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#EEF3FF;font:700 .88rem/1.2 var(--f-testo,"Plus Jakarta Sans",system-ui,sans-serif);cursor:pointer}
.cxg-nv-link svg{width:11px;height:11px;color:var(--c)}
.cxg-nv-link small{font:500 .82em/1 var(--f-mono,"IBM Plex Mono",ui-monospace,monospace);opacity:.75}
.cxg-nv-link:hover{background:rgba(255,255,255,.08)}
.cxg-nv-piede{flex:none;display:flex;gap:10px;padding:14px 20px 18px}
.cxg-nv-piede .cxg-b{flex:1 1 0;white-space:nowrap}
.cxg-nv-piede .cxg-b.primo{background:var(--c,#3DF5A6);transition:background .35s}
.cxg-nv-av{position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:12px}
.cxg-nv-foto{display:block;width:118px;height:118px;border-radius:50%;overflow:hidden;background:#0D1323;box-shadow:0 0 0 3px var(--c),0 0 0 9px rgba(61,245,166,.14),0 18px 40px rgba(0,0,0,.5)}
.cxg-nv-foto svg,.cxg-nv-foto img,.cxg-nv-foto canvas{display:block;width:100%;height:100%}
.cxg-nv-liv{display:grid;gap:6px;justify-items:center;color:#B4BED3;font:500 .8rem/1 var(--f-mono,"IBM Plex Mono",ui-monospace,monospace)}
.cxg-nv-liv b{color:#fff;font:800 .95rem/1 var(--f-display,"Syne",system-ui,sans-serif);letter-spacing:-.01em}
.cxg-nv-liv i{display:block;width:132px;height:6px;border-radius:6px;background:rgba(255,255,255,.14);overflow:hidden}
.cxg-nv-liv u{display:block;width:calc(var(--f) * 100%);height:100%;border-radius:6px;background:linear-gradient(90deg,#3DF5A6,#5B8CFF)}
.viva .cxg-nv-foto{animation:cxg-nv-su .7s cubic-bezier(.34,1.56,.64,1) both}
.viva .cxg-nv-liv u{animation:cxg-nv-riempi 1.1s .35s cubic-bezier(.22,1,.36,1) both}
.cxg-nv-ventaglio{position:absolute;inset:0}
.cxg-nv-ventaglio img{position:absolute;left:50%;bottom:16%;width:60px;height:130px;margin-left:-30px;object-fit:cover;object-position:50% 38%;border-radius:10px;background:#0D1323;box-shadow:0 12px 26px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.2);transform-origin:50% 145%;transform:translateY(14px) scale(.92);opacity:.0;transition:transform .75s cubic-bezier(.34,1.45,.64,1) calc(var(--k) * 45ms),opacity .3s calc(var(--k) * 45ms)}
.viva .cxg-nv-ventaglio img{opacity:1;transform:translateX(calc(var(--i) * 18px)) rotate(calc(var(--i) * 5deg))}
.cxg-nv-fun{position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:20px}
.cxg-nv-parola{margin:0;font:800 2.1rem/1 var(--f-display,"Syne",system-ui,sans-serif);letter-spacing:-.035em;white-space:nowrap}
.cxg-nv-parola i{display:inline-block;max-width:3.2em;vertical-align:bottom;overflow:hidden;transition:max-width .5s cubic-bezier(.22,1,.36,1),opacity .35s}
.cxg-nv-fun.spento .cxg-nv-parola i{max-width:0;opacity:0}
.cxg-nv-fun .cx-fun{--w:118px;--h:42px;--k:34px;font-size:1.15rem;pointer-events:none}
@keyframes cxg-nv-su{from{opacity:0;transform:translateY(16px) scale(.82)}}
@keyframes cxg-nv-riempi{from{width:0}}
.cxg.cxg-via{opacity:0;transition:opacity .18s}
@keyframes cxg-entra{from{opacity:0}}
@keyframes cxg-sale{from{opacity:0;transform:translateY(18px) scale(.97)}}
@media (max-width:420px){.cxg-testa{padding:16px 12px 10px 16px}.cxg-corpo{padding:0 16px 4px}.cxg-azioni{padding:10px 16px 16px}.cxg-b{flex:1 1 auto}.cxg-nv-testa{padding:14px 10px 8px 16px}.cxg-nv-carta{padding:2px 16px 4px}.cxg-nv-piede{padding:12px 16px 16px}}
@media (max-height:640px){.cxg-schermo.alto{height:44vh;height:44dvh}.cxg-dida{min-height:3.2em;font-size:.96rem}}
@media (prefers-reduced-motion:reduce){.cxg,.cxg-scheda,.cxg-b.primo.pronto{animation:none}.cxg-play{transition:none}.cxg-nv-punti i,.cxg-nv-parola i,.cxg-nv-piede .cxg-b.primo{transition:none}.viva .cxg-nv-foto,.viva .cxg-nv-liv u{animation:none}.cxg-nv-ventaglio img,.viva .cxg-nv-ventaglio img{transition:none;opacity:1;transform:translateX(calc(var(--i) * 18px)) rotate(calc(var(--i) * 5deg))}}`;
  function stile() { if (document.getElementById('cxg-stile')) return; const s = document.createElement('style'); s.id = 'cxg-stile'; s.textContent = STILE; document.head.appendChild(s); }
  const ICO = {
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" fill="currentColor"/></svg>',
    gira: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pieno: '<svg class="entra" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<svg class="esci" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  ICO.avanti = '<svg class="dx" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  ICO.indietro = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // la faccina dell'interruttore «Fun» (la stessa di profilo.js), per la carta che lo mostra
  const FACCIA = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle class="f-tondo" cx="10" cy="10" r="10"/>' +
    '<path class="f-tratti f-sonno" d="M5.3 8.3q1.6 1.7 3.2 0M11.5 8.3q1.6 1.7 3.2 0M8.4 13.5h3.2"/>' +
    '<g class="f-gioia"><path class="f-tratti" d="M5.3 9.3q1.6-2.3 3.2 0M11.5 9.3q1.6-2.3 3.2 0"/><path d="M5.9 11.5h8.2c0 2.5-1.8 4.3-4.1 4.3s-4.1-1.8-4.1-4.3z" fill="#1B2238"/></g>' +
    '<g class="f-guance" fill="#FF4D9D" fill-opacity=".55"><circle cx="4.2" cy="12.3" r="1.5"/><circle cx="15.8" cy="12.3" r="1.5"/></g></svg>';
  const indirizzo = (nome, est) => RADICE + 'assets/guide/' + nome + '.' + est + (VERSIONI[nome] ? '?v=' + VERSIONI[nome] : '');
  const durata = sec => (sec >= 20 ? Math.round(sec / 5) * 5 : sec >= 12 ? 15 : 10) + ' secondi';

  /* ---------- il riquadro: uno alla volta, con il fuoco chiuso dentro; Esc e il fondo scuro chiudono ---------- */
  let aperto = null;
  function riquadro(etichetta, html, opz) {
    chiudi(true); stile();
    const prima = document.activeElement, el = document.createElement('div');
    el.className = 'cxg'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'cxg-t');
    el.innerHTML = '<div class="cxg-scheda' + (opz && opz.classe ? ' ' + opz.classe : '') + '" tabindex="-1">' + html + '</div>';
    document.body.appendChild(el); document.documentElement.classList.add('cxg-aperto');
    const fuochi = () => [...el.querySelectorAll('button:not([disabled]):not([hidden]),a[href]')].filter(x => (x.offsetParent !== null || x === document.activeElement) && !x.closest('[inert]'));
    const tasti = ev => {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); if (opz && opz.esc && opz.esc()) return; chiudi(); return; }
      if (ev.key !== 'Tab') { if (opz && opz.tasti) opz.tasti(ev); return; }
      const l = fuochi(); if (!l.length) return; const i = l.indexOf(document.activeElement);
      if (ev.shiftKey && i <= 0) { ev.preventDefault(); l[l.length - 1].focus(); } else if (i < 0) { ev.preventDefault(); l[0].focus(); } else if (!ev.shiftKey && i === l.length - 1) { ev.preventDefault(); l[0].focus(); }
    };
    document.addEventListener('keydown', tasti, true);
    el.addEventListener('click', ev => { if (ev.target === el) chiudi(); });
    aperto = { el, prima, tasti, poi: opz && opz.poi, via: opz && opz.via };
    try { el.firstChild.focus({ preventScroll: true }); } catch (e) {}
    return el;
  }
  function chiudi(subito) {
    const a = aperto; if (!a) return; aperto = null;
    document.removeEventListener('keydown', a.tasti, true);
    if (a.via) try { a.via(); } catch (e) {}
    document.documentElement.classList.remove('cxg-aperto');
    if (subito || FERMO) a.el.remove(); else { a.el.classList.add('cxg-via'); setTimeout(() => a.el.remove(), 200); }
    try { if (a.prima && a.prima.focus && document.contains(a.prima)) a.prima.focus({ preventScroll: true }); } catch (e) {}
    if (!subito && a.poi) setTimeout(a.poi, 220);
  }

  /* ---------- un tutorial, a passi: ogni passo mostra il suo pezzo di video con la sua didascalia e poi si ferma.
     Si va avanti e indietro con i pulsanti (anche a schermo intero), con le barre in alto o con le frecce della tastiera;
     un tocco sul video lo ferma, e a passo finito lo fa rivedere. ---------- */
  function apri(nome, opz) {
    opz = opz || {};
    const T = TUTORIAL[nome]; if (!T) return false;
    const alto = T.h > T.w, passi = T.passi, n = passi.length;
    // le didascalie anche come sottotitoli del video: servono quando su iPhone il video va a schermo intero da solo
    const ora = x => { const m = Math.floor(x / 60), r = x - m * 60; return '00:' + String(m).padStart(2, '0') + ':' + (r < 10 ? '0' : '') + r.toFixed(3); };
    const vtt = 'WEBVTT\n\n' + passi.map((p, i) => ora(p[0]) + ' --> ' + ora(i + 1 < n ? passi[i + 1][0] : T.sec) + '\n' + p[1]).join('\n\n') + '\n';
    const navi = '<button type="button" class="cxg-b" data-cxg="indietro">' + ICO.indietro + 'Indietro</button><button type="button" class="cxg-b primo" data-cxg="avanti">Avanti' + ICO.avanti + '</button>';
    const el = riquadro(T.nome,
      '<header class="cxg-testa"><div><p class="cxg-sopra">' + esc(T.sopra || 'Come si gioca') + ' · ' + n + ' passi</p><h2 id="cxg-t">' + esc(T.nome) + '</h2></div><button type="button" class="cxg-chiudi" data-cxg="chiudi" aria-label="Chiudi il tutorial">' + ICO.x + '</button></header>' +
      '<div class="cxg-corpo"><div class="cxg-film"><div class="cxg-schermo' + (alto ? ' alto' : '') + '" style="aspect-ratio:' + T.w + '/' + T.h + '">' +
      '<video playsinline webkit-playsinline muted preload="auto" width="' + T.w + '" height="' + T.h + '" poster="' + esc(indirizzo(nome, 'jpg')) + '" aria-label="Video del tutorial, senza audio: le didascalie sono qui sotto"><source src="' + esc(indirizzo(nome, 'mp4')) + '" type="video/mp4">' +
      '<track kind="captions" srclang="it" label="Didascalie" src="' + esc('data:text/vtt;charset=utf-8,' + encodeURIComponent(vtt)) + '"></video>' +
      '<span class="cxg-play" aria-hidden="true">' + ICO.play.replace('<svg ', '<svg class="p" ') + ICO.gira.replace('<svg ', '<svg class="g" ') + '</span><button type="button" class="cxg-tocco" data-cxg="pausa" aria-label="Ferma, fai ripartire o rivedi il passo"></button>' +
      '<button type="button" class="cxg-pieno" data-cxg="pieno" aria-pressed="false" aria-label="Schermo intero" title="Schermo intero (F)">' + ICO.pieno + '</button></div>' +
      '<div class="cxg-barre" role="group" aria-label="Passi del tutorial">' + passi.map((p, i) => '<button type="button" data-cxg-passo="' + i + '" aria-label="Vai al passo ' + (i + 1) + ' di ' + n + '"><i><b></b></i></button>').join('') + '</div>' +
      '<p class="cxg-dida" aria-live="polite"><b aria-hidden="true">1</b><span></span></p>' +
      '<div class="cxg-nav-film">' + navi + '</div></div>' +
      '<ol class="cxg-passi" hidden>' + passi.map(p => '<li>' + esc(p[1]) + '</li>').join('') + '</ol></div>' +
      '<footer class="cxg-azioni">' + navi + '</footer>',
      { poi: opz.poi, via: () => { vivo = false; try { video.pause(); } catch (e) {} cancelAnimationFrame(giro); document.removeEventListener('visibilitychange', nascosta); esciPieno(); ['fullscreenchange', 'webkitfullscreenchange'].forEach(e => document.removeEventListener(e, segnaPieno)); if (copia) setTimeout(() => { try { URL.revokeObjectURL(copia); } catch (e) {} }, 400); },
        esc: () => { if (!film.classList.contains('finto')) return false; esciPieno(); return true; },
        tasti: ev => {
          const suBottone = ev.target && ev.target.closest && ev.target.closest('button,a');
          if (ev.key === ' ' && !suBottone) { ev.preventDefault(); tocco(); }
          else if (ev.key === 'ArrowRight') { ev.preventDefault(); if (passo < n - 1) vaiPasso(passo + 1); }
          else if (ev.key === 'ArrowLeft') { ev.preventDefault(); if (passo > 0) vaiPasso(passo - 1); }
          else if ((ev.key === 'f' || ev.key === 'F') && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { ev.preventDefault(); pieno(); }
        } });
    const video = el.querySelector('video'), film = el.querySelector('.cxg-film'), bPieno = el.querySelector('[data-cxg="pieno"]'), schermo = el.querySelector('.cxg-schermo'), dida = el.querySelector('.cxg-dida span'), numero = el.querySelector('.cxg-dida b'), barre = [...el.querySelectorAll('.cxg-barre b')], elenco = el.querySelector('.cxg-passi');
    let vivo = true, giro = 0, passo = 0, finito = false, rotto = false, intero = null, copia = '';
    const inizio = i => passi[i][0];
    const fine = i => (i + 1 < n ? passi[i + 1][0] : (isFinite(video.duration) && video.duration > 0 ? video.duration : T.sec));
    // le barre: i passi fatti pieni, quello di adesso si riempie con il suo pezzo di video, gli altri vuoti
    function barreOra() {
      const t = video.currentTime || 0, a = inizio(passo), z = fine(passo);
      barre.forEach((b, k) => { b.style.width = (k < passo ? 100 : k > passo ? 0 : finito ? 100 : Math.max(0, Math.min(100, (t - a) / Math.max(.01, z - a) * 100))) + '%'; });
    }
    // didascalia, numero e pulsanti del passo; all'ultimo «Avanti» diventa «Ho capito»
    function testo() {
      dida.textContent = passi[passo][1]; numero.textContent = passo + 1;
      const ultimo = passo === n - 1;
      el.querySelectorAll('[data-cxg="indietro"]').forEach(b => { b.disabled = passo === 0; });
      el.querySelectorAll('[data-cxg="avanti"],[data-cxg="fatto"]').forEach(b => { b.setAttribute('data-cxg', ultimo ? 'fatto' : 'avanti'); b.innerHTML = ultimo ? esc(opz.fatto || 'Ho capito') : 'Avanti' + ICO.avanti; });
    }
    const pronto = on => el.querySelectorAll('.cxg-b.primo').forEach(b => b.classList.toggle('pronto', on));
    // il passo e' finito: il video si ferma sull'ultimo fotogramma del suo pezzo
    function fermaQui() {
      if (finito) return; finito = true; video.pause();          // si ferma dov'e', un attimo prima del passo dopo: niente salti indietro
      schermo.classList.add('finito'); schermo.classList.remove('fermo'); pronto(true); barreOra();
    }
    const gira = () => {
      if (!vivo) return;
      if (!finito && passo < n - 1 && (video.currentTime || 0) >= fine(passo) - .06) { fermaQui(); return; }
      barreOra(); if (!video.paused && !video.ended) giro = requestAnimationFrame(gira);
    };
    const parti = () => { const p = video.play(); if (p && p.catch) p.catch(() => schermo.classList.add('fermo')); };
    const nascosta = () => { if (document.hidden) video.pause(); };
    // saltare a un punto del video: di solito basta dirlo; dove il server non manda i file «a pezzi» il browser non sa saltare dentro
    // un video che sta ancora arrivando, e allora lo si scarica tutto (sono poche centinaia di KB) e si salta nella copia
    function vaiA(t, suona) {
      const sipuo = () => { try { const z = video.seekable; for (let i = 0; i < z.length; i++) if (t >= z.start(i) - .05 && t <= z.end(i) + .05) return true; } catch (e) {} return false; };
      const salta = () => { try { video.currentTime = t; } catch (e) {} barreOra(); if (suona) parti(); };
      if (Math.abs((video.currentTime || 0) - t) < .05) { barreOra(); if (suona) parti(); return; }
      if (copia || sipuo()) return salta();
      barreOra();
      if (!intero) intero = fetch(indirizzo(nome, 'mp4')).then(r => { if (!r.ok) throw new Error('video'); return r.blob(); }).then(b => new Promise(fatto => {
        if (!vivo) return; copia = URL.createObjectURL(b); video.addEventListener('loadedmetadata', fatto, { once: true }); video.src = copia; video.load(); }));
      intero.then(() => { if (vivo) salta(); }).catch(() => { intero = null; });
    }
    function vaiPasso(i, suona) {
      if (rotto) return; i = Math.max(0, Math.min(n - 1, i));
      passo = i; finito = false; schermo.classList.remove('finito'); pronto(false); testo();
      vaiA(inizio(i) + (i ? .02 : 0), suona !== false && !FERMO);
    }
    // un tocco sul video: ferma, fa ripartire, o a passo finito lo fa rivedere
    function tocco() {
      if (rotto) return;
      if (finito || video.ended) { vaiPasso(passo); return; }
      if (video.paused) parti(); else video.pause();
    }
    /* lo schermo intero: il film intero (video, barre, didascalia, pulsanti) dove il browser lo permette; su iPhone il video da solo,
       con le didascalie come sottotitoli; dove non si puo' (per esempio dentro una cornice) il riquadro copre tutto lo schermo */
    const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
    const traccia = () => (video.textTracks && video.textTracks[0]) || null;
    function segnaPieno() {
      const vero = fsEl() === film, on = vero || film.classList.contains('finto');
      film.classList.toggle('pieno', on); el.classList.toggle('cxg-finto', film.classList.contains('finto'));
      bPieno.setAttribute('aria-pressed', String(on)); bPieno.setAttribute('aria-label', on ? 'Esci dallo schermo intero' : 'Schermo intero');
      bPieno.title = on ? 'Esci dallo schermo intero (F)' : 'Schermo intero (F)';
    }
    function finto(on) { film.classList.toggle('finto', on); segnaPieno(); }
    function esciPieno() {
      if (fsEl() === film) { try { const u = document.exitFullscreen || document.webkitExitFullscreen; const r = u && u.call(document); if (r && r.catch) r.catch(() => {}); } catch (e) {} }
      if (film.classList.contains('finto')) finto(false);
    }
    function pieno() {
      if (fsEl() === film || film.classList.contains('finto')) { esciPieno(); return; }
      const chiedi = film.requestFullscreen || film.webkitRequestFullscreen;
      if (chiedi && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
        let r = null; try { r = chiedi.call(film); } catch (e) { finto(true); return; }
        if (r && r.catch) r.catch(() => finto(true)); else setTimeout(() => { if (vivo && fsEl() !== film) finto(true); }, 450);
        return;
      }
      if (!chiedi && video.webkitEnterFullscreen && video.webkitSupportsFullscreen !== false) { try { video.webkitEnterFullscreen(); return; } catch (e) {} }
      finto(true);
    }
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(e => document.addEventListener(e, segnaPieno));
    video.addEventListener('webkitbeginfullscreen', () => { const t = traccia(); if (t) t.mode = 'showing'; });
    video.addEventListener('webkitendfullscreen', () => { const t = traccia(); if (t) t.mode = 'hidden'; });
    { const t = traccia(); if (t) t.mode = 'hidden'; }
    // senza video (file che non arriva, formato non letto): restano i passi scritti e un solo pulsante
    function senzaVideo() {
      if (rotto) return; rotto = true; esciPieno(); schermo.hidden = true; el.querySelector('.cxg-barre').hidden = true; el.querySelector('.cxg-dida').hidden = true; elenco.hidden = false;
      el.querySelector('.cxg-azioni').innerHTML = '<button type="button" class="cxg-b primo" data-cxg="chiudi">' + esc(opz.fatto || 'Ho capito') + '</button>';
    }
    video.muted = true; video.defaultMuted = true;
    video.addEventListener('play', () => { schermo.classList.remove('fermo', 'finito'); finito = false; pronto(false); cancelAnimationFrame(giro); giro = requestAnimationFrame(gira); });
    video.addEventListener('pause', () => { if (!finito) schermo.classList.add('fermo'); barreOra(); });
    video.addEventListener('ended', () => { finito = true; schermo.classList.add('finito'); schermo.classList.remove('fermo'); pronto(true); barreOra(); });
    video.addEventListener('timeupdate', () => { if (!finito && !video.paused && passo < n - 1 && video.currentTime >= fine(passo) - .06) fermaQui(); });
    video.addEventListener('error', senzaVideo); const fonte = video.querySelector('source'); if (fonte) fonte.addEventListener('error', senzaVideo);
    document.addEventListener('visibilitychange', nascosta);
    el.addEventListener('click', ev => {
      const b = ev.target.closest('[data-cxg],[data-cxg-passo]'); if (!b) return;
      if (b.hasAttribute('data-cxg-passo')) { vaiPasso(+b.getAttribute('data-cxg-passo')); return; }
      const che = b.getAttribute('data-cxg');
      if (che === 'chiudi' || che === 'fatto') chiudi(); else if (che === 'pausa') tocco(); else if (che === 'pieno') pieno();
      else if (che === 'avanti') vaiPasso(passo + 1); else if (che === 'indietro') vaiPasso(passo - 1);
    });
    testo(); barreOra();
    // con «riduci movimento» il video aspetta un tocco; i passi si leggono e si sfogliano lo stesso
    if (FERMO) schermo.classList.add('fermo'); else parti();
    if (P.guidaVista) P.guidaVista(nome);
    return true;
  }

  /* ---------- le novita': tre carte da scorrere, ciascuna con un'immagine grande e una frase ----------
     1. il tuo avatar, con il livello e l'exp di adesso; 2. gli otto giochi, a ventaglio; 3. l'interruttore «Fun» che si accende e si spegne.
     Si passa da una all'altra con «Avanti», scorrendo col dito, con i pallini o con le frecce della tastiera. */
  function vistaAvatar() {
    let r = null, svg = '';
    try { r = P.riassunto ? P.riassunto() : null; } catch (e) {}
    try { if (r && window.CortexAvatar) svg = window.CortexAvatar.svg(r.avatar, { taglio: 'busto' }); } catch (e) {}
    return '<div class="cxg-nv-av">' + (svg ? '<span class="cxg-nv-foto">' + svg + '</span>' : '') +
      (r ? '<span class="cxg-nv-liv"><b>Livello ' + r.livello + '</b>' + esc(r.titolo || '') + '<i><u style="--f:' + (+r.frazione || 0).toFixed(3) + '"></u></i></span>' : '') + '</div>';
  }
  function vistaGiochi() {
    const m = (GIOCHI.length - 1) / 2;
    return '<div class="cxg-nv-ventaglio">' + GIOCHI.map((g, k) => '<img src="' + esc(indirizzo(g[0], 'jpg')) + '" alt="" decoding="async" style="--i:' + (k - m) + ';--k:' + k + '">').join('') + '</div>';
  }
  function vistaFun() {
    return '<div class="cxg-nv-fun"><p class="cxg-nv-parola"><b>Cortex</b><i>.fun</i></p>' +
      '<span class="cx-fun" data-acceso><span class="cx-fun-faccia">' + FACCIA + '</span><span class="cx-fun-t">Fun</span></span></div>';
  }
  function novita(opz) {
    opz = opz || {};
    const haVideo = nome => !!TUTORIAL[nome], C = NOVITA.carte, viste = [vistaAvatar, vistaGiochi, vistaFun];
    const carte = C.map((c, i) => '<section class="cxg-nv-carta" style="--c:' + c.c + ';--g:' + c.g + '" aria-label="' + (i + 1) + ' di ' + C.length + ': ' + esc(c.t) + '"' + (i ? ' inert' : '') + '>' +
      '<div class="cxg-nv-vista" aria-hidden="true">' + viste[i]() + '</div><h3>' + esc(c.t) + '</h3><p>' + esc(c.x) + '</p>' +
      (c.video && haVideo(c.video) ? '<button type="button" class="cxg-nv-link" data-cxg-video="' + esc(c.video) + '">' + ICO.play + esc(c.invito) + ' <small>' + esc(c.quanto) + '</small></button>' : '') + '</section>').join('');
    const punti = C.map((c, i) => '<button type="button" data-cxg-carta="' + i + '" style="--c:' + c.c + '" aria-label="Vai alla carta ' + (i + 1) + ': ' + esc(c.t) + '"><i></i></button>').join('');
    let dopo = opz.poi || null, qui = -1, giro = 0, attesa = 0;
    const el = riquadro(NOVITA.titolo,
      '<header class="cxg-nv-testa"><h2 id="cxg-t" class="cxg-nv-marchio"><span class="cxg-sr">Le novità di </span><b>Cortex</b><i>.fun</i></h2>' +
      '<div class="cxg-nv-punti" role="group" aria-label="Le carte">' + punti + '</div>' +
      '<button type="button" class="cxg-chiudi" data-cxg="chiudi" aria-label="Chiudi">' + ICO.x + '</button></header>' +
      '<div class="cxg-nv-binario">' + carte + '</div>' +
      '<footer class="cxg-nv-piede">' + (haVideo('avatar') ? '<button type="button" class="cxg-b" data-cxg-video="avatar" hidden>' + ICO.play + 'Tutorial <small>40 s</small></button>' : '') +
      '<button type="button" class="cxg-b primo" data-cxg="avanti">Avanti</button></footer>',
      { classe: 'cxg-novita', poi: () => { if (dopo) dopo(); }, via: () => { clearInterval(giro); clearTimeout(attesa); },
        tasti: ev => { if (ev.key === 'ArrowRight') { ev.preventDefault(); vai(qui + 1); } else if (ev.key === 'ArrowLeft') { ev.preventDefault(); vai(qui - 1); } } });
    const scheda = el.querySelector('.cxg-scheda'), bin = el.querySelector('.cxg-nv-binario'), sezioni = [...el.querySelectorAll('.cxg-nv-carta')];
    const bottoni = [...el.querySelectorAll('[data-cxg-carta]')], avanti = el.querySelector('[data-cxg="avanti"],[data-cxg="inizia"]'), tutorial = el.querySelector('.cxg-nv-piede [data-cxg-video]');
    function attiva(i) {
      if (i === qui || i < 0 || i >= sezioni.length) return; qui = i;
      sezioni.forEach((c, k) => { const on = k === i; c.classList.toggle('viva', on); if (on) c.removeAttribute('inert'); else c.setAttribute('inert', ''); });
      bottoni.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      const ultima = i === sezioni.length - 1;
      avanti.textContent = ultima ? 'Inizia' : 'Avanti'; avanti.setAttribute('data-cxg', ultima ? 'inizia' : 'avanti');
      if (tutorial) tutorial.hidden = !ultima;
      scheda.style.setProperty('--c', C[i].c);
      clearInterval(giro);
      const fun = sezioni[i].querySelector('.cxg-nv-fun');
      if (fun && !FERMO) giro = setInterval(() => { const sp = fun.classList.toggle('spento'), t = fun.querySelector('.cx-fun'); if (sp) t.removeAttribute('data-acceso'); else t.setAttribute('data-acceso', ''); }, 1600);
    }
    function vai(i) {
      i = Math.max(0, Math.min(sezioni.length - 1, i)); if (i === qui) return;
      attiva(i);
      try { bin.scrollTo({ left: i * bin.clientWidth, behavior: FERMO ? 'auto' : 'smooth' }); } catch (e) { bin.scrollLeft = i * bin.clientWidth; }
    }
    // la carta di adesso la decide lo scorrimento quando si ferma (cosi' a meta' strada i pallini non saltano avanti e indietro)
    const ferma = () => attiva(Math.round(bin.scrollLeft / Math.max(1, bin.clientWidth)));
    if ('onscrollend' in window) bin.addEventListener('scrollend', ferma);
    else bin.addEventListener('scroll', () => { clearTimeout(attesa); attesa = setTimeout(ferma, 160); }, { passive: true });
    window.addEventListener('resize', () => { if (qui >= 0 && document.contains(bin)) bin.scrollLeft = qui * bin.clientWidth; });
    el.addEventListener('click', ev => {
      const v = ev.target.closest('[data-cxg-video]'); if (v) { dopo = null; const nome = v.getAttribute('data-cxg-video'); chiudi(true); apri(nome, { fatto: 'Fatto' }); return; }
      const p = ev.target.closest('[data-cxg-carta]'); if (p) { vai(+p.getAttribute('data-cxg-carta')); return; }
      const b = ev.target.closest('[data-cxg]'); if (!b) return;
      const che = b.getAttribute('data-cxg');
      if (che === 'avanti') vai(qui + 1); else if (che === 'inizia' || che === 'chiudi') chiudi();
    });
    attiva(0);
    if (P.novitaViste) P.novitaViste();
    return true;
  }

  window.CortexGuida = { apri, novita, chiudi, TUTORIAL, NOVITA, GIOCHI, aperto: () => !!aperto };
})();
