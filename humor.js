// Blood Bowl-humor til siden. Ret, slet eller tilføj frit: siden vælger tilfældigt fra listerne.
// Alt her er satire og skrevet til siden (ikke kopieret fra Games Workshops bøger).
// Kommissærens ord hører IKKE hjemme her: de kommer kun fra hans egen Nyheder-fane.
window.HUMOR = {
  yndlingshold: "GutBuster Gluttons",

  // Opdigtet figur. Navnet kan frit skiftes.
  // STEMME (Peter 16. nov.): I sine faste noter og kort omtaler Gunnar altid sig selv som "Pressechefen", aldrig "jeg".
  // Kun i replikker i interviews og pressekonferencer (presse.js) taler han i jeg-form.
  // Citat inde i en note skrives med enkelte tegn ›...‹, fordi kortet selv sætter »...« om hele teksten.
  pressechef: { navn: "Gunnar Grådig", titel: "Ligaens pressechef (100 % neutral)" },

  // "INGEN KOMMENTAR" (Peter 16. nov.): Gunnar opsøger de hold, der endnu ikke har skrevet til pressetribunen.
  // Venligt drilleri, der skal give lyst til at svare. Reglerne:
  //   - Drilleriet rammer HOLDET (navn, plakat, slogans), aldrig coachen som person.
  //   - Gunnar lægger aldrig ord i munden på nogen. Han gætter, venter og holder mikrofonen.
  //   - Det skal være en invitation, ikke en skideballe.
  // {hold} erstattes med holdnavnet. Noten forsvinder af sig selv, når holdet har indsendt noget.
  ingenKommentar: {
    knap: "Bryd tavsheden",
    generelle: [
      "{hold} har endnu ikke udtalt sig. Pressechefen har pudset mikrofonen og holdt forsiden fri.",
      "Ingen kommentar fra {hold} endnu. Pressechefen modtager alt: sejrstaler, undskyldninger og hilsner til dommeren.",
      "{hold} er stadig tavse. Pressechefen minder om, at tavshed ikke giver point. Det gør pressemeddelelser heller ikke, men de er sjovere."
    ],
    hold: {
      "Elmtree Evaders": [
        "Elmtree Evaders har endnu ikke udtalt sig. Pressechefen formoder, at de også undviger journalister.",
        "Ingen kommentar fra Elmtree Evaders. Pressechefen har stillet en mikrofon i skovbrynet og venter tålmodigt."
      ],
      "Mörkley Crüe": [
        "Mörkley Crüe har ikke givet lyd fra sig. Det er usædvanligt for et band.",
        "Ingen kommentar fra Mörkley Crüe. Pressechefen venter på, at lydprøven bliver færdig."
      ],
      "Fright Night Fumblers": [
        "Fright Night Fumblers har ikke svaret. Pressechefen ringede, men nogen trak bare vejret i røret.",
        "Ingen kommentar fra Fright Night Fumblers. Pressechefen tør ikke banke på efter mørkets frembrud, men postkassen er åben."
      ],
      "The FumbleBoyz": [
        "The FumbleBoyz har endnu ikke udtalt sig. Pressechefen går ud fra, at pressemeddelelsen blev tabt på vej til postkassen.",
        "Ingen kommentar fra The FumbleBoyz. ›Legends play here‹ står der på banneret. Pressechefen vil gerne høre legenden."
      ],
      "Return Of The Living Deadbeats": [
        "Return Of The Living Deadbeats tier som graven. Pressechefen har banket høfligt på kistelåget.",
        "Ingen kommentar fra Deadbeats. Pressechefen ved, at de er stået op. Det står i holdnavnet."
      ],
      "Da Demolitionaz": [
        "Da Demolitionaz har ingen planer, ingen tilladelser og indtil videre ingen kommentarer.",
        "Ingen kommentar fra Da Demolitionaz. Pressechefen hører kun larm fra byggepladsen og har stillet mikrofonen ved hegnet."
      ],
      "GutBuster Gluttons": [
        "GutBuster Gluttons har ikke udtalt sig. Pressechefen forstår det godt: Storhed taler for sig selv. Men han lytter gerne."
      ]
    }
  },

  // FIGURER MED ANSIGT: pressetribunens faste skribenter. Billedet vises ved deres replikker og som byline.
  // Nøglen er navnet, præcis som det står som taler eller i "Indsendt af ...". Billeder ligger i figurer/.
  figurer: {
    "Gunnar Grådig": { billede: "figurer/gunnar-graadig.jpg", lille: "figurer/gunnar-graadig-lille.jpg", titel: "Ligaens pressechef (100 % neutral)", om: "Studiets neutrale ekspert. Taler gerne om 2489." },
    "Rygte Rasmus": { billede: "figurer/rygte-rasmus.jpg", lille: "figurer/rygte-rasmus-lille.jpg", titel: "Rygtereporter, Spike! Magazine" },
    // Rygte Ryan (Peter 8. dec.): idé og billede fra Michael Eberhard. Coaches kan skrive rygter i hans navn, ligesom Rasmus.
    "Rygte Ryan": { billede: "figurer/rygte-ryan.jpg", lille: "figurer/rygte-ryan-lille.jpg", titel: "Fri rygtereporter, ingen fast adresse" },
    // Også fra Michael Eberhard (8. dec.). Langsom er altid bagud, Langben er altid først.
    "Lars Langsom": { billede: "figurer/lars-langsom.jpg", lille: "figurer/lars-langsom-lille.jpg", titel: "Rygtereporter, Spike! Magazine (altid lidt bagud)" },
    "Leila Langben": { billede: "figurer/leila-langben.jpg", lille: "figurer/leila-langben-lille.jpg", titel: "Rygtereporter, Spike! Magazine (altid først på stedet)" },
    // Gamenight-studiets faste hold (Peter 29. nov.). Personlighederne står under "studiet" længere nede.
    "Anker Afbryder": { billede: "figurer/anker-afbryder.jpg", lille: "figurer/anker-afbryder-lille.jpg", titel: "Studievært, Cabalvision", om: "Har aldrig ladet en gæst tale ud. Taler ikke om 2489." },
    "Tavle-Tove": { billede: "figurer/tavle-tove.jpg", lille: "figurer/tavle-tove-lille.jpg", titel: "Taktikekspert, tidligere dværge-blitzer", om: "Stoler på tavlen og på tallene. Bryder sig ikke om elver-spil." },
    "Døde Dennis": { billede: "figurer/doede-dennis.jpg", lille: "figurer/doede-dennis-lille.jpg", titel: "Skadesekspert, udød eksspiller", om: "Har selv prøvet det meste. Det kan ses." },
    "Halvlegs-Hanne": { billede: "figurer/halvlegs-hanne.jpg", lille: "figurer/halvlegs-hanne-lille.jpg", titel: "Reporter på sidelinjen", om: "Melder fra sidelinjen, på god afstand af buffeten." }
  },

  // GAMENIGHT-STUDIET (Peter 29. nov.): Cabalvisions studie efter en Gamenight. Skrives som presseartikel (type "Studiet").
  // Kun en huskeliste over stemmerne; siden læser den ikke. Tal kun fra kampskemaerne, coach-citater kun ordret.
  // DIALOGEN (Peter 29. nov.): ping-pong som de to kommentatorer i Blood Bowl-spillene. Korte replikker, de svarer og
  // afbryder hinanden, bruger hinandens navne og afslutter hinandens sætninger. Ingen lange forklarende replikker.
  // Artiklen i presse.js får "kompakt": true og "kortnavne" (fornavne), så navn og replik står på samme linje.
  // Feltet "vaerter" (navne fra figurer ovenfor) giver boksen "Mød værterne" øverst; teksten er figurens "om".
  studiet: {
    "Anker Afbryder": "Studievært, Cabalvision. Glat og forfængelig. Afbryder for at gå til reklamer fra sidens sponsorer. Ældgammelt fjendskab med Gunnar Grådig, som for det meste holdes professionelt. Ingen af dem vil sige, hvad der skete i 2489.",
    "Tavle-Tove": "Taktikekspert, tidligere dværge-blitzer. Tør og nøgtern, siger »Tavlen siger ...« og retter Gunnar med tallene. Bryder sig på det bestemteste IKKE om elvere og deres elver-spil (afleveringer). Hun hader dem ikke.",
    "Døde Dennis": "Skadesekspert, udød eksspiller. Indskyder altid, at han selv har prøvet noget lignende. Han tog mange skader i sin aktive karriere, så nogle gange gør han underlige ting (tror kampen stadig er i gang, leder efter udgangen, klapper med én hånd).",
    "Halvlegs-Hanne": "Reporter på sidelinjen. Halfling. Nægter at komme i nærheden af Gluttons' buffet og Foulers' gryde.",
    "Gunnar Grådig": "Ligaens pressechef, 100 % neutral ekspert. Omtaler sig selv som Pressechefen."
    // Rygte Rasmus kommer IKKE i studiet (Peter 29. nov.). Han må gerne nævnes som kilde til et rygte.
    // Spillere med forbedrede stats må gerne fylde meget hos eksperterne (Peter 15. dec.), men aldrig som tal: ingen siger "+1 ST".
    // Giv en grund inde fra universet i stedet (pumpe jern, vækstfremmende svampe og den slags). Se "eftersoegte" længere nede og STILGUIDE.md.
  },

  // GUNNARS POWER RANKING (Peter 16. nov.): pressechefens "helt neutrale" rangliste på #power.
  // Yndlingsholdet er altid nummer et. Resten står efter deres RIGTIGE point fra kommissærens ark; står to hold lige,
  // vinder det hold, der har sendt mest til pressetribunen (pressebonus). Begrundelserne bygger på de rigtige tal.
  // Pladsholdere: {hold} {p} {sejre} {nederlag} {td} {cas} {yndling}. Samme regler som ovenfor: drilleri mod holdet, ikke coachen.
  powerRanking: {
    intro: "Ligaens eneste helt neutrale rangliste. Udregnet efter pressechefens hemmelige formel: resultater, udstråling, sovs og villighed til at tale med pressen.",
    yndling: {
      ikkeSpillet: [
        "Har ikke spillet en eneste kamp. Pressechefen ser ingen grund til at vente på resultaterne.",
        "Ubesejrede. Uprøvede. Uovertrufne. Pressechefen har regnet efter tre gange."
      ],
      vinder: [
        "{sejre}. Pressechefen havde forudsagt det og vil gerne citeres for det.",
        "Nummer et, og denne gang har de endda point til at bevise det."
      ],
      taber: [
        "{nederlag}, som pressechefen har valgt at se stort på. Udstråling tæller dobbelt.",
        "Resultaterne er midlertidige. Førstepladsen er permanent."
      ],
      andet: ["Nummer et. Det kan ikke forklares, kun beundres."]
    },
    familie: [
      "Pressechefens egen familie. Det har naturligvis intet med placeringen at gøre.",
      "{p} point og fornemme aner. Pressechefen tager kun hensyn til det første. Siger han."
    ],
    ikkeSpillet: [
      "Har ikke spillet endnu. Ubesejrede, men også uprøvede.",
      "Venter på første kamp. Pressechefen venter med.",
      "Ingen kampe, ingen fejl. Pressechefen kalder det en fejlfri start.",
      "Har endnu ikke rørt en bold. Pressechefen har noteret sig, at udstyret er i fin stand.",
      "Nul kampe, nul skader. Apotekeren kalder det en drømmesæson.",
      "Ingen ved, hvor gode de er. Det gør dem farlige, mener pressechefen.",
      "Holder kortene tæt til kroppen. Så tæt, at pressechefen ikke kan se dem."
    ],
    ubesejret: [
      "{sejre} og ingen nederlag. Ville ligge nummer et i enhver liga uden {yndling}.",
      "Ubesejrede med {p} point. Pressechefen er imponeret, bare ikke imponeret nok."
    ],
    sejrloes: [
      "{nederlag} og ingen sejre endnu. Pressechefen tror stadig på dem. Det er hans job.",
      "Ingen sejre endnu. Pressechefen minder om, at alle store hold har haft en dårlig start. Næsten alle.",
      "{nederlag} indtil videre. Pressechefen noterer sig, at holdet mødte op. Det giver også point. Hos pressechefen.",
      "Starten kunne have været bedre. Pressechefen kunne også have været venligere."
    ],
    blandet: [
      "{sejre} og {nederlag}. Pressechefen kalder det karakteropbyggende.",
      "{p} point efter lidt af hvert. Pressechefen kalder dem ligaens mest uforudsigelige hold."
    ],
    uafgjort: ["Kun {uafgjorte} indtil videre. Pressechefen kan heller ikke bestemme sig."],
    cas: "{cas} casualties. Apotekerne sender en takkehilsen.",
    td: "{td} touchdowns. Publikum fik noget for pengene.",
    bonus: "Pressebonus",
    ingenBonus: "Ingen pressebonus endnu. Pressechefen belønner hold, der taler med pressen."
  },

  // UGENS RYGTE (Peter 16. nov.): hver uge bringer Rygte Rasmus, Spike!s rygtereporter, ét opdigtet rygte om ét hold.
  // Peter har godkendt, at Rasmus står bag (16. nov.). Han omtaler sig selv i tredje person, som i sine egne artikler. Holdene skiftes i den
  // rækkefølge, de står her; når alle har været igennem, tages næste rygte på hvert holds liste.
  // Regler: Rygtet handler om HOLDET (navn, plakat, slogans), aldrig om coachen som person. Det skal være så
  // åbenlyst fjollet, at ingen tror på det, og det skal give lyst til at svare. Ingen ord i munden på nogen.
  ugensRygte: {
    reporter: "Rygte Rasmus",
    // Rygtereporterne, man kan skrive et rygte som på #indsend (navnene skal stå i figurer ovenfor).
    reportere: ["Rygte Rasmus", "Rygte Ryan", "Lars Langsom", "Leila Langben"],
    intro: [
      "Rygte Rasmus har været på pletten igen.",
      "Rygte Rasmus har haft øret mod døren til omklædningsrummet.",
      "Rygte Rasmus har det fra en, der kender en.",
      "Rygte Rasmus skriver det, de andre ikke tør."
    ],
    kilde: "Ubekræftet, som altid.",
    knap: "Bekræft, benægt eller overgå det",
    tip: "Tip Rygte Rasmus",
    tipTekst: "Rygte Rasmus lytter. Har du hørt noget om et hold, også dit eget? Vælg holdet, skriv rygtet, og lad Rasmus om resten.",
    hold: {
      "The Eternal Sages": [
        "Det forlyder, at The Eternal Sages har ansat en frisør til sidelinjen. Der må ikke sidde ét hår forkert, når der scores.",
        "Rygtet siger, at The Eternal Sages træner foran spejle. Spejlene er begyndt at klage over arbejdstiden."
      ],
      "Elmtree Evaders": [
        "Det forlyder, at Elmtree Evaders har meldt hele holdet til danseundervisning. Kilder kalder det taktik.",
        "Rygtet siger, at Elmtree Evaders' omklædningsrum ligger oppe i et træ. Udeholdet får en stige. Den er kort."
      ],
      "The Maurading Ocras": [
        "Det forlyder, at The Maurading Ocras finder deres spillernavne i en legetøjsbutik. Butikken har siden skiftet forsikringsselskab.",
        "Rygtet siger, at vaskeriet har opgivet The Maurading Ocras. Trøjerne sælges nu som røde fra fabrikken."
      ],
      "Mörkley Crüe": [
        "Det forlyder, at Mörkley Crüe har smadret tre omklædningsrum på turnéen. Det ene var deres eget.",
        "Rygtet siger, at Mörkley Crüe kræver en skål med kun grønne bolsjer før hver kamp. Ingen tør spørge hvorfor."
      ],
      "Fright Night Fumblers": [
        "Det forlyder, at Fright Night Fumblers kun træner efter midnat. Naboerne er flyttet.",
        "Rygtet siger, at ingen nogensinde har set Fright Night Fumblers' nummer 13 blive skiftet ud. Han kommer bare tilbage hver gang."
      ],
      "The Full Moon Foulers": [
        "Det forlyder, at The Full Moon Foulers har hængt en månekalender op i omklædningsrummet. Der er sat kryds ved alle kampdage, for en sikkerheds skyld.",
        "Rygtet siger, at The Full Moon Foulers aldrig mangler reservespillere. De mangler højst reservedele."
      ],
      "The FumbleBoyz": [
        "Det forlyder, at The FumbleBoyz har fået syet håndtag på bolden. Det er endnu ikke afprøvet i kamp.",
        "Rygtet siger, at dværgene og menneskene hos The FumbleBoyz stadig diskuterer, hvem der skal bære bolden. Indtil videre ligger den i midten."
      ],
      "GutBuster Gluttons": [
        "Det forlyder, at GutBuster Gluttons' holdbus er en grillvogn. Den kører kun, når der ligger noget på risten.",
        "Rygtet siger, at en modstander er forsvundet nær The Gutpit. Officielt er det bare svinekød."
      ],
      "Return Of The Living Deadbeats": [
        "Det forlyder, at Return Of The Living Deadbeats aldrig har betalt for holdbussen. Rykkerne sendes til kirkegården.",
        "Rygtet siger, at Return Of The Living Deadbeats har sparet apotekeren væk. Spillerne er jo døde i forvejen."
      ],
      "Da Demolitionaz": [
        "Det forlyder, at Da Demolitionaz har revet deres eget klubhus ned ved en fejl. Der er ingen planer om at bygge et nyt. Der er ingen planer overhovedet.",
        "Rygtet siger, at Da Demolitionaz har meldt nedrivningskuglen til som spiller. Den står allerede for holdets fleste skader."
      ],
      "Black Mountain Slavers": [
        "Det forlyder, at Black Mountain Slavers har indført fem minutters pause om året. Spillerne ved ikke, hvad de skal bruge den til.",
        "Rygtet siger, at Black Mountain Slavers' fanklub er lænket til tribunen. Det kaldes et sæsonkort."
      ],
      "Bedstefars Besudlere": [
        "Det forlyder, at Bedstefars Besudlere aldrig har vasket spilletøjet. Trøjerne går selv ud på banen.",
        "Rygtet siger, at Bedstefars Besudleres omklædningsrum er udlagt som naturreservat. Der er fundet tre nye arter i bruseren."
      ],
      "Bros Being Bros": [
        "Det forlyder, at Bros Being Bros har flyttet træningen ned i baren. Fremmødet er steget med 400 %.",
        "Rygtet siger, at Bros Being Bros' taktikbog er skrevet bag på en pizzabakke. Side to mangler. Den blev spist."
      ]
    }
  },

  // OPTAKT TIL KAMPEN (Peter 16. nov.): før en puljekamp stiller pressechefen holdene op mod hinanden med de rigtige tal,
  // og begge coaches kan give deres bud på resultatet. Efter kampen fælder pressechefen dom over buddene.
  // Pladsholdere: {a} og {b} er de to hold, {favorit} og {underdog} holdene med flest og færrest point, {yndling} yndlingsholdet.
  optakt: {
    intro: "Skriv dit bud på resultatet. Pressechefen gemmer det og finder det frem igen efter kampen.",
    ingenTal: [
      "Ingen af holdene har spillet endnu. Pressechefen forventer alt og ved ingenting.",
      "To uprøvede hold. Pressechefen trækker på skuldrene. Det bliver godt."
    ],
    lige: [
      "{a} og {b} står helt lige. Pressechefen har slået plat og krone. Mønten landede på højkant.",
      "Lige mange point til {a} og {b}. Noget må give sig. Formentlig en spiller."
    ],
    favorit: [
      "{favorit} har flest point. {underdog} har mest at vinde. Pressechefen holder med frokosten.",
      "På papiret er {favorit} favorit. Kampen spilles heldigvis på græs."
    ],
    yndling: [
      "Pressechefen er 100 % neutral. Han har bare allerede bestilt sejrskagen til {yndling}.",
      "{yndling} er på banen. Pressechefen har ryddet kalenderen og spændt servietten."
    ],
    familie: [
      "Pressechefen holder med begge hold. Mest med sin familie.",
      "Pressechefen er 100 % neutral, og 3 % af ham er meget spændt."
    ],
    venter: "{hold} har ikke givet sit bud endnu.",
    dom: {
      plet: "Ramte plet. Pressechefen mistænker tidsrejse eller bestikkelse.",
      vinder: "Rigtig vinder, forkert resultat. Pressechefen kalder det en halv spådom.",
      forkert: "Ved siden af. Pressechefen minder om, at Nuffle ikke læser forudsigelser."
    }
  },

  // HOLDNAVNE I LØBENDE TEKST: sådan kan et hold blive omtalt i en artikel. Bruges til "ret til genmæle".
  // Det fulde holdnavn genkendes altid; her står kun de korte former.
  holdAlias: {
    "The Eternal Sages": ["Eternal Sages", "Sages"],
    "Elmtree Evaders": ["Elmtree", "Evaders"],
    "The Maurading Ocras": ["Maurading Ocras", "Marauding Ocras", "Ocras", "Orcas"],
    "Mörkley Crüe": ["Mörkley", "Morkley Crue"],
    "Fright Night Fumblers": ["Fright Night", "Fumblers"],
    "The Full Moon Foulers": ["Full Moon Foulers", "Foulers"],
    "The FumbleBoyz": ["FumbleBoyz", "Fumble Boyz"],
    "GutBuster Gluttons": ["Gutbusters", "Gluttons"],
    "Return Of The Living Deadbeats": ["Living Deadbeats", "Deadbeats"],
    "Da Demolitionaz": ["Demolitionaz"],
    "Black Mountain Slavers": ["Black Mountain", "Slavers"],
    "Bedstefars Besudlere": ["Besudlere", "Besudlerne"],
    "Bros Being Bros": ["Bros"]
  },

  // RET TIL GENMÆLE (Peter 16. nov.): når en coachs artikel nævner et andet hold, tilbyder pressechefen det hold at svare.
  // {hold} er det nævnte hold, {titel} artiklens overskrift.
  genmaele: {
    tilbud: [
      "{hold} er nævnt i artiklen. Pressechefen tilbyder taletid. Brug den, før andre gør det.",
      "{hold} bliver omtalt her. Pressechefen mener, at alle har ret til at svare igen. Helst højt.",
      "Her tales der om {hold}. Pressechefen har lagt mikrofonen frem."
    ],
    intro: "Pressechefen giver ordet til {hold}. Svar på artiklen »{titel}«. Det må være så kort eller så langt, som du vil."
  },

  // UGENS SPØRGSMÅL (Peter 16. nov.): ét spørgsmål til alle hold, ét svar på én linje. Skifter hver mandag.
  // Spørgsmålene skal handle om holdet og kunne besvares af alle. Hold dem under 120 tegn.
  ugensSpoergsmaal: {
    intro: "Ét spørgsmål til alle hold. Ét svar på én linje. Pressechefen samler svarene her.",
    spoergsmaal: [
      "Beskriv jeres værste spiller med tre ord.",
      "Hvad står der på skiltet over døren til jeres omklædningsrum?",
      "Hvad er holdets officielle undskyldning, hvis I taber næste kamp?",
      "Hvilken spiller på holdet burde aldrig have fået en bold i hænderne?",
      "Hvad er holdets hemmelige våben? Pressechefen siger det ikke til nogen.",
      "Hvad serverer I for udeholdet?",
      "Hvem på holdet ville I bytte for en tønde Bloodweiser?",
      "Hvad er holdets motto, når pressen ikke lytter?",
      "Hvilket hold i ligaen vil I nødigst møde i en mørk gyde?",
      "Hvad har I lovet spillerne, hvis de vinder puljen?",
      "Hvad er det dummeste, en af jeres spillere har gjort på banen?",
      "Hvis jeres hold var en ret på menukortet, hvad var det så?"
    ]
  },

  // GUNNARS TRE SPØRGSMÅL (Peter 16. nov.): efter hver spillet kamp får begge hold de samme tre faste spørgsmål.
  // Coachen svarer med én linje pr. spørgsmål på kampsiden. Svarene er coachens egne ord og vises ordret.
  treSpoergsmaal: {
    spoergsmaal: [
      "Hvem var jeres helt i kampen, og hvad er belønningen?",
      "Hvem skuffede mest, og hvad bliver straffen?",
      "Har I en hilsen til modstanderen, dommeren eller Nuffle?"
    ],
    intro: "Én linje pr. svar er nok. Pressechefen citerer ordret. Det er nyt for ham.",
    venter: [
      "{hold} har ikke svaret endnu. Pressechefen holder mikrofonen og bliver stående.",
      "Ingen kommentar fra {hold} endnu. Pressechefen har sat kaffe over og venter gerne.",
      "{hold} tænker stadig over svarene. Pressechefen minder om, at tre linjer er nok."
    ]
  },

  // Citater fra coachernes EGNE indlæg, ordret (kun forkortet). Vises skiftevis med Star Player-citaterne og på holdsiden.
  // Den daglige pressechef-opgave tilføjer 1-2 nye, når en coach skriver noget citatværdigt.
  holdCitater: [
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "En stjerne skinner kun, fordi resten af himlen holder den oppe." },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Vi slår dem hver gang. Det er ikke en rivalisering; det er en tradition." },
    { hold: "Elmtree Evaders", hvem: "Ard Oakenhead", tekst: "Slet ikke med en træmand, der slår rødder midt på banen... Godt, han har lange arme." },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Man straffer ikke en high elf, det er jo barbarisk!" },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Dommeren! Hvordan kunne han ikke se, at bolden var smurt ind i skaven-olie?!" },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Godt spillet for orker. Men at kaste en goblin er ikke en rigtig completion." },
    { hold: "Black Mountain Slavers", hvem: "Professor Grumli Talknuser", tekst: "TAL LYVER ALDRIG! MEDMINDRE DE ER ELVERTAL!" },
    { hold: "Elmtree Evaders", hvem: "Ard Oakenhead", tekst: "DET ER IKKE EN KOMPOSTBUNKE! DET ER ET NATURLIGT GENFØDSELSCENTER!" },
    { hold: "Elmtree Evaders", hvem: "Ard Oakenhead", tekst: "Det er hans spirituelle navneskilt!" },
    { hold: "Black Mountain Slavers", hvem: "En anonym kaosdværg", tekst: "Vi køber ikke sejre! Vi sælger bare mælk til markedspris!" },
    { hold: "Da Demolitionaz", hvem: "Big Breaka", tekst: "JO! DET BEVISER BARE, AT DET VIRKER!" },
    { hold: "Da Demolitionaz", hvem: "Big Breaka", tekst: "DET VAR EN KONTROLLERET TEST AF VORES FORSVAR!" },
    { hold: "The Full Moon Foulers", hvem: "Cünthenstien", tekst: "Return Of The Living Deadbeats. De er nogle billieche efterligninger!" },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Vold handler ikke om at slå hårdt, men om at slå smukt." },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Det var ikke bestikkelse! Det var en kulturel udveksling mellem to civiliserede individer!" },
    { hold: "Black Mountain Slavers", hvem: "Cheftræneren", tekst: "Vi prøvede trusler, pisk og tortur, men intet virkede!" },
    { hold: "The Maurading Ocras", hvem: "GrimStone", tekst: "Ville du kaste bolden til mig? Jeg ville kaste bolden til mig!" },
    { hold: "The Maurading Ocras", hvem: "GrimStone the Merciless", tekst: "DET ER EN SPILLER, IKKE EN PUDE! I KAN GODT GØRE DET BEDRE!" },
    { hold: "The Maurading Ocras", hvem: "GrimStone the Merciless", tekst: "Vold er så frygteligt primitivt. Kunne vi ikke bare spille lidt mere elegant?" },
    { hold: "Elmtree Evaders", hvem: "Barky", tekst: "Run, Forest, Run!" },
    { hold: "Elmtree Evaders", hvem: "Ard Oakenhead", tekst: "Med kun 4 spillere tilbage på banen holdt han hovedet koldt og bolden varm." },
    { hold: "Mörkley Crüe", hvem: "Kap’n Zak J’parrow", tekst: "Før ku’ vi smadre alt! Nu føler vi bare... ting." },
    { hold: "Mörkley Crüe", hvem: "Cheftræneren", tekst: "DET ER IKKE EYELINER! DET ER KRIGSMALING!" },
    { hold: "Elmtree Evaders", hvem: "Cheftræneren", tekst: "Point er bare et menneskeskabt koncept, Leila." },
    { hold: "Elmtree Evaders", hvem: "Nuckleberry", tekst: "Han har ikke grebet en eneste bold, men han har heller ikke tabt nogen!" },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Træning er for dem, der endnu ikke har opnået perfektion." },
    { hold: "Da Demolitionaz", hvem: "Big Breaka", tekst: "Vi smadrer det, der står foran os! Hvis det stadig står op, så smadrer vi det IGEN!" },
    { hold: "Da Demolitionaz", hvem: "Big Breaka", tekst: "MÖRKLEY CRÜE?! HA! En flok larmende tøsedrenge! De spiller musik, vi spiller BLOOD BOWL!" },
    { hold: "Black Mountain Slavers", hvem: "Cheftræneren", tekst: "Hun skulle være endt som gullasch eller lignende!" },
    { hold: "Bros Being Bros", hvem: "McDew’d", tekst: "Problemet med vand er, at det ikke indeholder øl. Det har vi løst." },
    { hold: "Bros Being Bros", hvem: "McDew’d", tekst: "Man skal også passe på ikke at overanalysere ting." },
    { hold: "Da Demolitionaz", hvem: "Orkernes anfører", tekst: "Hvorfor er hans større end vores?" },
    { hold: "The FumbleBoyz", hvem: "Klubbens manager", tekst: "Vi kan garantere, at ingen halflings har lidt overlast under produktionen. I hvert fald ikke længe." },
    { hold: "The Full Moon Foulers", hvem: "Cünthenstien", tekst: "Rester, halflings og andet ubrugeligt, som iche har min interesse, ryger i gullasch, ja?!" },
    { hold: "The Full Moon Foulers", hvem: "Cünthenstien", tekst: "Hvad vil vi ha?! Gullasch!" },
    { hold: "Bros Being Bros", hvem: "McDew'd", tekst: "Sidste gang dukkede Brohemian op 3 dage senere i en jacuzzi sammen med en flok Bloodweiser-cheerleaders." },
    { hold: "Bedstefars Besudlere", hvem: "Coach Svulst-Stank", tekst: "Tønden kan ikke være dårligere til at samle bolden op." },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Hvilken fornærmelse overhovedet at spørge om sådan noget! ... men hvis det nu var en 2489 Caledor Red, så måske Ranith." },
    { hold: "Bedstefars Besudlere", hvem: "Coach Svulst-Stank", tekst: "Det var ikke tacklinger – det var frivillige jordbegravelser!" },
    { hold: "Bedstefars Besudlere", hvem: "Coach Svulst-Stank", tekst: "Skadeslisten? Jeg følger personligt dødsannoncerne!" },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Vi skuffer ikke." },
    { hold: "GutBuster Gluttons", hvem: "Coach Overbelly", tekst: "Dommeren er inviteret til frokost." },
    { hold: "The Full Moon Foulers", hvem: "Cünthenstien", tekst: "Gullasch med gæt-selv-kød." },
    { hold: "Bedstefars Besudlere", hvem: "Coach Svulst-Stank", tekst: "Håndmadder, med sprødt sårpus." },
    { hold: "The Maurading Ocras", hvem: "GrimStone the Merciless", tekst: "En ny træningsdukke, der er et venligt bidrag fra Gunnar Grådig og redaktionen. Vi kalder den Kenny." },
    { hold: "GutBuster Gluttons", hvem: "Coach Overbelly", tekst: "Hungren efter succes! Og frokost." },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Vi er bedre end de andre. Og vi ved det!" },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Vi glæder os til at vinde over de beskidte wood elves igen en anden gang." },
    { hold: "The Maurading Ocras", hvem: "GrimStone the Merciless", tekst: "Jeg vil hellere tabe en kamp med elleve modstandere på lazarettet end vinde en kamp, hvor alle elverne kan danse hjem til deres små silkepuder bagefter." },
    { hold: "The Maurading Ocras", hvem: "GrimStone the Merciless", tekst: "Sidste sæson kunne mine spillere ikke engang knække en tør kiks uden at få en forstuvning." },
    { hold: "The Full Moon Foulers", hvem: "Herr Doktor von Cünthenstien", tekst: "Etik?! HAHAHA! Jeg forsøgte etik én gang. Den nægtede at rejse sig fra operationsbordet." },
    { hold: "The Full Moon Foulers", hvem: "Herr Doktor von Cünthenstien", tekst: "De må vælge mellem »Ja, Herr Doktor« og »AAAAARGH!« Begge svar betragtes som informeret samtykke." },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Odds er noget, mennesker bruger til at beskrive ting, High Elves endnu ikke har gjort." },
    { hold: "Black Mountain Slavers", hvem: "Taskmaster Flemming", tekst: "Det lyder så skønt, når deres knogler knækker. Det kan kendes på knækket!" },
    { hold: "Black Mountain Slavers", hvem: "Taskmaster Flemming", tekst: "Hvordan skal man kunne nyde en ordentlig Blood Bowl-sæson, når der næsten ikke er nogen elvere at trampe på?" },
    { hold: "Black Mountain Slavers", hvem: "Taskmaster Flemming", tekst: "Bestikkelse? Sikke noget vrøvl! Jeg støtter bare elvernes deltagelse i ligaen. De fortjener alle sammen en chance for at komme på banen ... og blive båret af den igen!" },
    { hold: "Bedstefars Besudlere", hvem: "Coach Svulst-Stank", tekst: "Han. Snublede." },
    { hold: "Bedstefars Besudlere", hvem: "Coach Svulst-Stank", tekst: "Jeg har set zombier uden ben bevæge sig mere elegant!" },
    { hold: "Bedstefars Besudlere", hvem: "Coach Svulst-Stank", tekst: "Man kan ikke vinde en kamp ved bare at stå og rådne! Tro mig, vi har prøvet!" },
    { hold: "Bedstefars Besudlere", hvem: "Coach Svulst-Stank", tekst: "Jeg har aldrig været så stolt og så skuffet på samme tid." },
    { hold: "Bedstefars Besudlere", hvem: "Coach Svulst-Stank", tekst: "PRAISE NURGLE! OG HUSK AT VASKE HÆNDER... NEJ, VENT! LAD VÆRE MED DET! HAHAHAHAHA!" },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Man lykønsker jo heller ikke solen med at stå op om morgenen." },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Mesterskabet er minimumskravet." },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Det er forskellen på vold og kultur." },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Det kan umuligt være vores skyld. Vi er High Elves." },
    { hold: "The Eternal Sages", hvem: "Raelth", tekst: "Send mig artiklen inden udgivelse. Jeg går ud fra, at I har nogen, der kan rette fejlene." }
  ],

  // Rygter om kommissæren og bestikkelse (Peter 9. nov.; bygger på Taskmaster Flemmings eget rygte).
  // Altid fortalt af pressechefen eller Spike!. Læg ALDRIG ord i munden på kommissæren: han er en rigtig person.
  kommissaerRygter: [
    "Ligaens ledelse har angiveligt bedt Slavers' nye professor om at stoppe med at dividere med nul. Pressechefen har tilbudt at dividere sovs i stedet. Det gik heller ikke op.",
    "Kampprogrammet er lagt helt neutralt. At Taskmaster Flemming skal møde begge elverhold, er ren tilfældighed. Det er den meget store kasse Bloodweiser på kommissærens kontor også.",
    "Ifølge rygterne tager kommissærens kontor imod bestikkelse i guld, øl og kage. Pressechefen har tilbudt sovs. Det blev afvist.",
    "En anonym gnoblar påstår, at der ligger guldmønter gemt i stillingsarket. Officielt hedder de »formler«.",
    "Kommissæren afviser alle rygter om bestikkelse. Det gør hans nye sommerresidens i Lustria også.",
    "Uofficiel prisliste fra kommissærens kontor: At flytte en kamp koster tre tønder Bugman's. At flytte den tilbage koster fire.",
    "Pressechefen spurgte kommissæren om Taskmaster Flemmings tomme pengebælte. Der kom intet svar, men pressechefen fik en mistænkeligt god plads ved næste kamp.",
    "Kommissærens nye guldbelagte Bloodweiser-tønde er efter sigende en gave fra »en anonym elverelsker«. Elverne benægter. Flemming smiler."
  ],

  // Gunnar har "opdaget", at han er i familie med The Eternal Sages, og fedter for elverne (Peter 9. nov.).
  // Spillernavnene (Golthorn IX, Taln, Bradur VI, Raelth) kommer fra coachens eget Spike!-interview.
  // Vises på forsiden og stillingen (af og til), på Sages' holdside og i Sages' kampreferater.
  elverfamilie: {
    hold: "The Eternal Sages",
    // Når pressechefen udtaler sig om elverfamilien, skriver han under med et dobbeltnavn (Peter 16. nov.):
    // "Gunnar Grådig-Golthorn". Nævner teksten selv et af navnene, bruges det; ellers skiftes der mellem dem.
    efternavne: ["Golthorn", "Bradur", "Raelth", "Taln"],
    linjer: [
      "Pressechefen kan afsløre, at hans oldemor engang stod i kø bag Golthorn III. Slægtsforskere kalder det et svagt bånd. Pressechefen kalder det blod.",
      "Golthorn IX er pressechefens fætter. En meget fjern fætter. Så fjern, at Golthorn ikke ved det endnu.",
      "Pressechefens ører er spidse. Det kan bare ikke ses under hatten.",
      "Pressechefen er stadig 100 % neutral. Han er bare også 3 % elver.",
      "Taln tackler ikke. Han omfavner med eftertryk. Det ligger til familien.",
      "Bradur VI kaster som pressechefens farfar. Farfar kastede også med ting. Mest tallerkener.",
      "GutBuster Gluttons er pressechefens hjerte. The Eternal Sages er bare hans stamtavle.",
      "Pressechefen har sendt Raelth et julekort, underskrevet ›Din hengivne fætter, Gunnar Grådig-Golthorn‹.",
      "Raelth har ikke svaret på pressechefens breve. Det er typisk elverbeskedenhed. Den har pressechefen også.",
      "Pressechefen har spist med kniv og gaffel en hel uge for at øve sig i at være elver. Gaflen overlevede ikke.",
      "Pressechefen har bestilt et stamtræ. Det er ikke færdigt, men grenene mod The Eternal Sages er allerede malet med guld.",
      "Elvere ældes ikke. Det gør pressechefen heller ikke. Han bliver bare bredere. Det er samme gen.",
      "Pressechefen er ikke blevet elverfan. Han er blevet elverfamilie. Det er noget helt andet, og det er helt neutralt.",
      "Pressechefen har bedt Taskmaster Flemming holde fingrene fra elverfamilien. Flemming spurgte bare, hvor de bor.",
      "Pressechefen sover nu med benskinner på. Man ved aldrig, hvornår Taskmaster Flemming opdager, at pressechefen er 3 % elver.",
      "Pressechefen har lært at sige ›tillykke‹ på elversk. Han har endnu ikke lært at sige det uden smuler i skægget."
    ],
    // Til kampreferater, hvor Sages er med (vinder / taber / uafgjort).
    vandt: "Pressechefen fældede en tåre over sejren. ›Blod er tykkere end sovs,‹ siger han. Det er første gang, han har sagt det.",
    tabte: "Pressechefen kalder nederlaget et familieanliggende og vil ikke kommentere det yderligere. Han har sendt blomster.",
    uafgjort: "Uafgjort. Pressechefen ser det som en moralsk sejr til sine slægtninge, The Eternal Sages."
  },

  sponsorer: [
    { navn: "Bloodweiser", tekst: "Den officielle øl for folk, der allerede har mistet tre tænder." },
    { navn: "Orcidas", tekst: "Støvler med pigge. Til at sparke bolden. Eller noget andet." },
    { navn: "Bugman's XXXXXX", tekst: "Dværgebrygget siden før din bedstefar blev trampet ned." },
    { navn: "Cabalvision", tekst: "Vi sender live fra banen, så længe kameramanden lever." },
    { navn: "Spike! Magazine", tekst: "Ligaens mest pålidelige kilde til rygter om GutBuster Gluttons." },
    { navn: "Nuffles Bandager", tekst: "Til når apotekeren er løbet hjem i første halvleg." },
    { navn: "Trolddommerforeningen", tekst: "Vi ser intet. Vi hører intet. Vi tager imod bestikkelse." },
    { navn: "Gnoblar-Ekspressen", tekst: "Hurtig levering. Pakken lander. Budet gør måske ikke." },
    { navn: "Golthorns Slægtsforskning", tekst: "Vi finder elverblod i alle, der betaler. Spørg pressechefen." },
    // Tilføjet 29. nov. (Peter): ingen sponsorer til bestemte hold; dem finder coachene selv på.
    { navn: "Bestik & Søn", tekst: "Bestik til dommerbordet. Knive, gafler og konvolutter." },
    { navn: "Kiste-Kurts Bedemandsforretning", tekst: "Mængderabat til hele holdet." },
    { navn: "Båre-Bent", tekst: "Vi bærer dig ud. Ind må du selv klare." },
    { navn: "Tandfeen ApS", tekst: "Vi køber løse tænder. Afhentes på banen." },
    { navn: "Halflingernes Rejseforsikring", tekst: "Dækker ikke kast." },
    { navn: "Snotling-Vikar", tekst: "Én falder, ti møder op." },
    { navn: "Apoteker Pjusk", tekst: "Halvt helbredt, eller halvdelen af pengene tilbage." },
    { navn: "Nurgles Vådservietter", tekst: "Gør det værre." },
    { navn: "Dværgenes Regelbog", tekst: "4.812. udgave. Nu med mere nag." },
    { navn: "Dribblesnots Fyrværkeri", tekst: "Garanteret brag. Næsten hver gang." },
    { navn: "Lotherns Elver-shampoo", tekst: "Håret sidder, også når du ligger ned." }
  ],

  // LIGAENS MEST EFTERSØGTE (Peter 15. dec.): spillere med forbedrede stats (+1 ST osv.) udstilles som mål.
  // Kiste-Kurts Bedemandsforretning (sponsor) er efter dem: han har "taget mål". Vises på Ranglister og i optakten til en kamp.
  // Peter 15. dec.: de spillere må gerne fylde meget hos studiets eksperter, men KUN i studiet (Gamenight-artiklerne).
  // Eksperterne står ikke på Ranglister eller andre sider: "Dennis bliver i studiet."
  // Figurerne siger aldrig spil-tal som "+1 ST" (Peter 15. dec.). De giver en grund inde fra universet, i sidens tone,
  // fx "Da jeg begyndte at pumpe og tog vækstfremmende svampe ..." (et eksempel på retningen, ikke en fast replik). Se STILGUIDE.md.
  // {navne} = kampens spillere med forbedrede stats.
  eftersoegte: {
    kort: "Spillere med forbedrede stats. Kiste-Kurt har taget mål. For en sikkerheds skyld.",
    optakt: "🎯 Kiste-Kurts Bedemandsforretning har taget mål af {navne}. For en sikkerheds skyld."
  },

  // Mindeord på Skadestuens kirkegård: én fast linje pr. død spiller (vælges ud fra navnet, så den ikke skifter).
  // {navn} = spilleren, {hold} = holdet. Handler kun om spilleren, aldrig om coachen.
  nekrologer: [
    "{navn} gav alt for {hold}. Bogstaveligt talt.",
    "{navn} forlod banen på en båre og kom aldrig tilbage efter sin vandflaske.",
    "{navn} efterlader sig en hjelm, en tom plads på holdlisten og en regning fra apotekeren.",
    "{hold} har mistet {navn}. Ligaen har mistet en spiller. Graveren har fået en kunde.",
    "{navn} spillede sin sidste kamp uden at vide det. Det er nok den bedste måde at gøre det på.",
    "Pressechefen nåede aldrig at interviewe {navn}. Nu er det for sent, og det er han næsten ked af.",
    "{navn} blev båret ud til stående bifald. Tilskuerne klappede ad tacklingen."
  ],

  // Egne mindeord til bestemte spillere (spillernavn -> tekst). De går forud for skabelonerne ovenfor.
  // Kun ting, der faktisk skete i kampen (Peter 26. nov.: Muffilust endte i Foulers' stuvning).
  mindeord: {
    "Muffilust": "Muffilust gav alt for The FumbleBoyz. Bogstaveligt talt. Resten endte i The Full Moon Foulers' stuvning. En krank skæbne for en håbefuld halfling."
  },

  // BETA-undskyldninger: vises ved BETA-stemplet og på forsiden.
  beta: [
    "Fejl på siden skyldes Nuffle.",
    "Testet af gnoblarer. De fleste overlevede.",
    "Går noget i stykker, er det en feature. Spørg Otto.",
    "Kodet med Mighty Blow. Fejlene har Regeneration.",
    "Siden er ikke godkendt af dommeren. Han blev bestukket af en anden side.",
    "Får du en fejl, er det en turnover. Næste coach.",
    "Klager over siden modtages efter kick-off. Af Gunnar Grådig. Måske.",
    "Rul en d6. På 1 virker siden ikke. På 2-6 virker den sikkert heller ikke helt.",
    "Siden er bygget med elverpræcision. Pressechefen siger, at det ligger til familien."
  ],

  // "Citater" fra kendte Star Players. Opdigtede, med et glimt i øjet.
  citater: [
    { hvem: "Morg 'n' Thorg", tekst: "Jeg tæller ikke touchdowns. Jeg tæller dem, der stadig står op." },
    { hvem: "Griff Oberwald", tekst: "Mit hår har flere fans end de fleste hold. Det er ikke pral, det er statistik." },
    { hvem: "The Mighty Zug", tekst: "Taktik? Jeg løber ligeud. Det har virket hver gang, undtagen de gange det ikke gjorde." },
    { hvem: "Akhorne the Squirrel", tekst: "Nødder! NØDDER! … Undskyld, hvad var spørgsmålet?" },
    { hvem: "Lord Borak the Despoiler", tekst: "Jeg kom for at plyndre. Bolden var bare med i købet." },
    { hvem: "Deeproot Strongbranch", tekst: "Jeg har stået stille i tre hundrede år. En halvleg mere gør ingen forskel." },
    { hvem: "Grashnak Blackhoof", tekst: "Rødt kort? Rødt er min yndlingsfarve." },
    { hvem: "Bomber Dribblesnot", tekst: "Det var ikke en bombe. Det var en meget hurtig aflevering." },
    { hvem: "Hakflem Skuttlespike", tekst: "Fire arme. Én bold. Ingen skrupler." },
    { hvem: "Varag Ghoul-Chewer", tekst: "Jeg spiser ikke modstanderne. Ikke i første halvleg." },
    { hvem: "Kreek Rustgouger", tekst: "Min kugle og kæde er helt lovlig. Spørg dommeren, hvis du kan finde ham." },
    { hvem: "Glart Smashrip", tekst: "Ét skridt ad gangen. Helst hen over nogen." },
    { hvem: "Grim Ironjaw", tekst: "En dværg glemmer aldrig. Især ikke en foul." },
    { hvem: "Roxanna Darknail", tekst: "Jeg undviger ikke tacklinger. Tacklinger undviger mig." },
    { hvem: "Bertha Bigfist", tekst: "Jeg er ikke sur. Jeg er bare sulten. Det ser ens ud." }
  ],

  // Spike! Magazine elsker GutBuster Gluttons. Det er ikke til at skjule.
  spike: [
    "ELVERKNÆK-ALARM: Taskmaster Flemming set med stetoskop ved elvernes træningsbane. Han »lytter efter den rigtige lyd«.",
    "Apotekere melder om rekordsalg af benskinner i elverkvarteret. Taskmaster Flemming nægter at kommentere, men han smiler.",
    "Black Mountain Slavers' nye kampråb er afsløret: »Det kan kendes på knækket!« Elverne er ikke imponerede. De er bange.",
    "BESTIKKELSE? Spike! har fulgt pengebæltet fra Taskmaster Flemming til kommissærens kontor. Derefter mistede vi sporet. Og vores reporter.",
    "AFSLØRET: Pressechef Gunnar Grådig påstår at være i familie med The Eternal Sages. Elverne har ikke kommenteret. De har ikke opdaget ham.",
    "EKSKLUSIVT: GutBuster Gluttons spiste hele buffeten FØR kick-off. Eksperter kalder det mental opvarmning.",
    "Spike! kårer GutBuster Gluttons til ligaens mest fotogene hold. For 14. uge i træk.",
    "Læserafstemning: 97 % mener, at Gluttons fortjener flere point. De sidste 3 % ligger stadig på skadestuen.",
    "Gnoblar taler ud: »Det er en ære at blive kastet af en Ogre. Landingen er mindre ærefuld.«",
    "Holdets kok: »Jeg har aldrig set et hold tackle så godt efter dessert.«",
    "Ogre-eksperten om Gluttons' taktik: enkel, ærlig og ekstremt tung.",
    "Rygte: Gluttons har ansat en ernæringsekspert. Han er sidst set i nærheden af grillen.",
    "Spike! afslører: Modstandere taber modet alene ved synet af Gluttons' frokostmenu.",
    "OVERBELLY BENÆGTER KANNIBALISME FOR SJETTE SÆSON I TRÆK.",
    "RUNTS KRÆVER SIKRERE ARBEJDSPLADS. LEDELSEN BESTILLER NY KATAPULT.",
    "GLUTTONS PRÆSENTERER NYT TAKTISK SYSTEM. DET ER AT SLÅ.",
    "RUNT #8 OPFINDER LØB.",
    "Otto Overbelly om statistik: »Statistik slår ikke folk.« Spike!s analytikere er stadig ved at tolke udtalelsen.",
    "Assistenttræner meldt savnet. Klubben ønsker ikke at spekulere."
  ]
};
