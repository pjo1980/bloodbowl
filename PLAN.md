# Plan og status

## Status 3. november 2026
- Trin 1 er **færdigt**: alle ark er læst og kortlagt i `DATAKORT.md`. Alle er delt offentligt.
- Konklusion: **intet bro-ark**. Siden læser turneringsarket og hold-arket direkte.
- `config.js` har ark-ID'er og fanenavne. `data/` har kopier af fanerne til test.
- Trin 2 (version 1) er **bygget og testet lokalt** samme aften med rigtige data: alle seks faner,
  alle 13 holdlister, mobilbredde uden vandret scroll.
- **Flyttet 6. nov. 2026** til https://bloodbowl.pages.dev/ (Cloudflare Pages, ~15 sek. pr. udgivelse). GitHub-adressen virker stadig.
- **Udgivet 3. november 2026** på https://pjo1980.github.io/bloodbowl/ (repo pjo1980/bloodbowl, offentligt, Pages fra main/rod).
  Ændringer udgives ved at committe og pushe til main.
- Navn: Semper Fortuna Blood Bowl Liga (foreløbigt). Kommissær: Mikkel Steen.

## Trin 2 – Byg siden (version 1)
- `app.js`: CSV-parser (anførselstegn, kommaer i tal som "12,50%"), loader (gviz eller `data/`),
  små "læsere" pr. fane der tåler titelrækker, "I ALT"-rækker, mellemrækker og tomme spillerpladser.
- Faner på siden:
  - **Forside**: velkomst i kommissærens stemme, top 3, fremdrift pr. pulje ("Kampe spillet"), seneste nyhed.
  - **Stilling**: samlet stilling + de fire puljer.
  - **Kampe**: kampprogrammet (vis som det står i arket, se uklarhed 1–2 i DATAKORT.md).
  - **Hold**: liste over 13 hold med holdtal fra "Holdstats ud"; klik → roster fra hold-arket.
  - **Ranglister**: top 5 hold og spillere pr. kategori (TD, Comp, Int, Fouls, CAS, MVP).
  - **Nyheder**: se trin 3.
- "Sidst hentet"-tid i footer. Venlige danske fejlbeskeder.
- Test: preview_start "bloodbowl" (port 8765), også i mobilbredde.

## Trin 3 – Nyheder og husregler
Bygget 3. nov.: siden læser en valgfri fane "Nyheder" i turneringsarket (Dato | Overskrift | Tekst).
Venter på, at Mikkel opretter fanen. Peter har fået en besked at sende ham. Indtil da vises kun velkomstnyheden.

## Trin 4 – Udgiv
- Repo og Pages er oprettet (se status).
- `GUIDE.md` til Peter og kort `KOMMISSAER.md` ("du gør som du plejer, siden følger med inden for ca. 5 minutter").

## Gjort 3. nov. (version 2)
- Holdliste-fejl rettet (4 hold viste kun 1 spiller). Skills fra level-up vises.
- Kampe delt op: **Puljekampe** (resultater fra kampskemaerne) og **Regnbuepuljen** (foreløbigt program).

## Bestillinger fra Mikkel (4. nov.)
- [x] Nyt klubblogo på forsiden + delebillede (se "Nyt logo").
- [x] Fane **Off pitch training** (#traening) med BB School of Block (bbsob.net) og The Bonehead Podcast. Links i `config.js` (TRAENING).
  "Bonehead" er tolket som The Bonehead Podcast. Bekræft med Mikkel.
- [x] 12 holdplakater lagt op 4. nov. (`plakater/`, data i `presse.js` → PLAKATER med slogans). Vises på holdliste, holdside og forsiden.
- [x] Fright Night Fumblers (Beasties Goblin-hold) fik sin plakat 4. nov. Alle 13 hold har nu plakat.
  Plakatnavne der afviger fra arket: "The Marauding Ocras" (arket: Maurading), "FumbleBoyz OWA" (arket: The FumbleBoyz).
- [x] **Pressechef-mail** (valgt af Peter 4. nov.): Gmail til Gunnar Grådig + Google Apps Script (`pressechef/Kode.gs`).
  Mails → arket "Pressechefens indbakke" (privat, Peter + Mikkel) → "Ja" i Godkendt → offentligt ark "Pressechefens udgivelser" → siden.
  **Sat op 4. nov.:** Gmail gunnar.gradig.presse@gmail.com, script kører, offentligt ark-ID i config.js → ARK.presse.
  Coaches tilmelder sig selv (holdnavn i emnet, tåler stavefejl). Automatisk godkendelse (AUTO_GODKEND = true, Peter 4. nov.); "Nej" fjerner.
  Mangler (Peter): indsæt nyeste Kode.gs, del arket med Mikkel, send coach-beskeden fra guiden.
  **NEDE 5. nov.:** Google lukkede Gunnars konto ("lavet af en bot / flere konti"). Mail-ordningen er opgivet.
- [x] **Coach-formular** (6. nov., afløser mailen; LIVE 6. nov.: forms.gle/Lpw221vA9bsW2xv1A, ark "Pressetribunen – svar" på Peters konto): Google-formular på Peters konto → svar-ark → siden (app.js læsPressemail).
  Guide og coach-besked i `pressechef/FORMULAR.md`. Koden er klar og testet med `data/presseformular-eksempel.csv`.
  Mangler: Peter deler arket med Mikkel (Editor). Coach-beskeden er sendt (Gunnar i Messenger-gruppen, 6. nov.).
- [x] **Daglig redaktør** (6. nov.): planlagt opgave "Pressetribunen: sæt nye indlæg op" kl. 7 og 19 på Peters pc
  (C:\Users\pjo19\.claude\scheduled-tasks\pressetribunen-saet-op). `pressechef/nye_indlaeg.py` finder nye indlæg;
  Claude skriver en pæn udgave i presse.js med samme id ("coach-<tidsstempel-cifre>"), som erstatter den rå på siden.
  x i Skjul fjerner begge udgaver. Kører kun, når Claude-appen er åben (ellers ved næste start).
  Fra 6. nov. skriver den også **Spike!-kampreferater** af spillede puljekampe (`pressechef/nye_kampe.py`, id "spike-<fane>",
  kun fakta fra kampskemaet, højst 3 pr. kørsel).
- [x] **Kampdag** (#kampdag, 6. nov.): Mikkels kampark-guide som tjekliste med flueben (gemmes i browseren, "Ny kamp" nulstiller).
  Teksten kommer fra regler.js (afsnittet med guide: "kampark").
- [x] **Skadestuen** (#skadestue, 6. nov.): sygeliste (Miss Next Game i holdarkene + kampskemaerne), varige mén (Niggling),
  slagtere (CAS i kampskemaerne) og mest voldelige hold. Afhænger af, at coaches taster skader; i dag er næsten intet tastet.
- [x] **Gemt kopi** (6. nov.): siden viser de sidst gemte tal fra browseren med det samme og henter friske i baggrunden.
- [x] Kampreferat fra Bedstefars Besudlere (Coach Svulst-Stank) lagt op 6. nov. fra PDF. Original i `lore/`.
- [x] Spike!-interview med Raelth (The Eternal Sages), indsendt af holdets coach, lagt op 4. nov. Original i `lore/`.
  Presse-siden understøtter nu interviews: `afsnit` (mellemoverskrift), svar med flere afsnit (
), `coach`, `indsendt`.

## Kampsider (bygget 3. nov.)
Tryk på et resultat under Puljekampe: score, coaches, winnings, spillerstats og et automatisk referat (kun fakta fra skemaet)
+ en markeret kommentar fra pressechefen. Idé senere: coaches kan skrive deres eget referat via formularen.

## Humor (bygget 3. nov., version 3)
Sponsorbjælke under menuen (skifter hvert 12. sek.), "Fra pressetribunen" på forsiden (Spike!, Star Player-citat,
pressechefen), pressechefen på Stilling og Puljekampe, Spike!-banner på GutBuster Gluttons' holdside, citat på Ranglister,
satire-note i bunden. Pressechefen hedder Gunnar Grådig (godkendt af Peter 3. nov.).

## Idéer og ønsker (Peters ønsker 3. nov.)
- **Blood Bowl-humor rundt omkring:** sponsorer fra Blood Bowl-universet, "citater" fra kendte Star Players.
  Skriv selv originale gags i Blood Bowl-stil; kopiér ikke tekst fra Games Workshops bøger.
- **Peters hold er GutBuster Gluttons (Ogres, Blå pulje), og pressen elsker dem.** Fx Spike! Magazine
  der hylder dem, overskrifter, "eksklusive interviews". En kærlig running gag; de andre hold må gerne få lidt
  medieopmærksomhed også, så det ikke bliver ondt.
- **Stående joke: ligaens pressechef er (ikke så hemmeligt) GutBuster Gluttons-fan.** En opdigtet figur (ikke en rigtig
  person), der skriver pressemeddelelser, kommentarer og "objektive" analyser, som altid ender med at hylde Gluttons.
  Navn: Gunnar Grådig (godkendt). Holdes adskilt fra kommissæren, hvis ord altid er Mikkels egne.
- **Kommissærens ord:** kun hans egne ord (fx fra Nyheder-fanen eller en fane/kolonne han selv skriver i). Opdigt aldrig citater fra Mikkel.
- **Coaches indsender lore, interviews og især pressekonferencer** for deres hold (Peters idé 3. nov.).
  Forslag: en Google Formular (hold, type, overskrift, tekst) der skriver i et ark, som siden læser.
  Indsendt tekst vises først, når Peter eller Mikkel har sat "Godkendt" i arket. Vises på holdsiden og som pressekonference på forsiden.
  **Gjort 3. nov.:** Peters lorepakke ligger i `lore/gutbuster-gluttons.md` (kopi i Google Drive: My Drive/Blood Bowl).
  Første pressekonference + "Om holdet" er bygget ud fra den (`presse.js`, side #presse). Formular til coaches mangler stadig.
- **Mere statistik** på sigt fra ligaens egne spillere (fx flest SPP, flest skader, MVP-konge, "mest farlige fouler").
- Evt. "Seneste resultater" på forsiden (kræver at forsiden henter kampskemaerne, 26 små hentninger).

## Åbne spørgsmål til Peter
- Må kommissæren vide, at siden findes, før den er færdig?
- Eget domæne senere (fx semperfortuna.dk, ca. 100 kr./år)? Kan kobles på Cloudflare Pages.
- Uklarhederne i data (se DATAKORT.md): hvad kampprogrammet er i forhold til puljekampene, og kampprogrammets rækkefølge.

## Stil for pressekonferencer (Peters feedback 3. nov.)
- Gnoblarer taler ikke. De kan nævnes, men har ingen replikker. De er som Doozers i Fraggle Rock: usynlige, indtil de mangler.
- "Family Isn't Food" og "Runts' Union" er ikke officielle. Brug dem ikke.
- Hold dem omkring 40 korte replikker.
- Korte, tætte replikker. Meget få eller ingen beskrivelser af omgivelser og handlinger.
- Passer til sæsonens fase (fx pre-season: forberedelser, nyindkøb, mål, odds).
- Replikker, der nævner tal (point, spillere, kasse), skal passe med Mikkels ark.

## Nyt logo (4. nov.)
Klubbens officielle logo "Odder Brætspilsklub Semper Fortuna – Blood Bowl Liga" (fra Peter): `logo/semper-fortuna.jpg`.
Vises øverst på forsiden. `logo/delebillede.jpg` (1200x630) er forhåndsbillede i Messenger/Facebook (og:image).
Skjoldet (nedenfor) bruges stadig som lille ikon i toppen og i browserfanen, fordi det nye logo ikke kan læses i lille størrelse.

## Logo (idéer 3. nov.)
Klubben hedder Semper Fortuna og ligger i **Odder**. Logoet skal kombinere SF/Semper Fortuna, Blood Bowl-stemning og "ODDER BLOOD BOWL".
**Valgt 3. nov.: A, skjoldet med blokterningen.** Filer: `logo/logo.svg` (stor), `logo/ikon.svg` (top og browserfane).
Tegnes af `logo/generer.py`; ret der og kør `python logo/generer.py`, og kopiér derefter ikonet ind i index.html (header) og
`<template id="logo-stor">`. Udkast til sammenligning: `logo/udkast.html`.
Andre idéer: laurbærkrans med S·F (latinsk/romersk), lykkehjul. Kopiér ikke Games Workshops officielle Blood Bowl-logo.

## Gunnars stemme (Peter 16. nov. 2026)
Når han udtaler sig om elverfamilien (The Eternal Sages), skriver han under med dobbeltnavn: "Gunnar Grådig-Golthorn"
(også -Bradur, -Raelth, -Taln; `humor.js` → elverfamilie.efternavne). Ellers hedder han bare Gunnar Grådig.
I faste noter og kort omtaler Gunnar sig selv som "Pressechefen", aldrig "jeg". Kun i replikker i interviews og
pressekonferencer taler han i jeg-form. Sproglig gennemgang af alle hans faste tekster er lavet 16. nov.
Samme dag: sproglig gennemgang af AL AI-skrevet tekst på siden (sidens faste tekster, humor.js, Spike!s referater,
Gluttons' pressekonference og lore, regler.js, nyheder.csv). Coachernes egne indlæg er ikke rørt.
Den daglige redaktør (SKILL.md) har fået et SPROG-punkt: klart dansk, danske ord, og jokes må ikke stride mod pointreglerne.

## Gunnar opsøger holdene (bygget 16. nov. 2026, Peters ønske)
Mål: forstærke og opmuntre engagement på en humoristisk Blood Bowl-måde. Regler: drilleriet rammer HOLDET, aldrig coachen
som person; Gunnar lægger aldrig ord i munden på nogen; det er en invitation, ikke en skideballe. Tekster i `humor.js`.
- **Ingen kommentar**: hold uden egne indlæg i Pressetribunen (Spike!s referater tæller ikke) får en note fra Gunnar på
  forsiden, holdsiden og øverst på Presse ("Pressechefen efterlyser") med knappen "Bryd tavsheden" → `#indsend/hold/<hold>`.
  Forsvinder af sig selv, når holdet indsender noget.
- **Gunnars tre spørgsmål**: tre faste spørgsmål på kampsiden og under Spike!s referat. Knappen "Svar som <hold>" →
  `#indsend/svar/<fane>/<hold>` med ét felt pr. spørgsmål. Svaret gemmes som Interview med feltet `kamp` (fanenavnet)
  og vises ordret på kampsiden. En kamp regnes som spillet her, når Spike! har skrevet om den (id `spike-<slug af fane>`).
- **Besked til Messenger**: under Redaktør på #indsend ligger en færdig efterlysning, som Peter kan poste som Gunnar.
- **Gunnars power ranking** (`#power`, bygget 16. nov.): yndlingsholdet altid nr. 1. Resten efter RIGTIGE point fra arket;
  ved pointlighed vinder holdet med flest egne indlæg (pressebonus), så det kan betale sig at tale med pressen.
  Begrundelser i `humor.js` → powerRanking, valgt ud fra holdets rigtige tal. Viser også holdets plads i den rigtige stilling.
  Opdaterer sig selv. Indgange: forsiden, Stilling og Presse. Færdig Messenger-besked nederst på siden.
- **Gunnar Grådig har fået ansigt** (16. nov., billede fra Peter): `figurer/gunnar-graadig.jpg` (+ -lille). Vises i signaturen på
  alle hans kort, ved hans replikker og øverst på power rankingen. Billedprompten står i chatten fra 16. nov.
- **Rygte Rasmus har fået ansigt** (16. nov., billede fra Peter): `figurer/rygte-rasmus.jpg` (+ -lille). `humor.js` → figurer.
  Vises som forfatter på hans artikler og i Presse-listen. Nye figurer tilføjes samme sted.
- **Ugens rygte** (bygget 16. nov.): ét opdigtet rygte om ét hold, skifter hver mandag (rotation efter ugenummer, som aldrig
  vises). Tekster i `humor.js` → ugensRygte (2 pr. hold). Vises på forsiden, Presse og holdets side. Knappen åbner
  `#indsend/hold/<hold>/Rygte` (type valgt på forhånd). Fortalt af **Rygte Rasmus** (Peter godkendte det 16. nov.),
  med hans portræt og knappen "Tip Rygte Rasmus" → `#indsend/rygte`. Rasmus omtaler sig selv i tredje person.
- **Optakt til kampen** (bygget 16. nov.): uspillede puljekampe viser holdene stillet op med rigtige tal, pressechefens
  kommentar og coachernes bud (`#indsend/tip/<fane>/<hold>`). Et bud gemmes som type "Forudsigelse" med kamp = "tip:<fane>"
  og resultatet i overskriften. Efter kampen fælder pressechefen dom (ramte plet / rigtig vinder / ved siden af).
  Forsiden og Presse viser én kommende kamp ad gangen (skifter ugentligt). Tekster i `humor.js` → optakt.
  Siden kender ikke kampenes rækkefølge eller datoer, så "ugens optakt" er en vilkårlig uspillet kamp.
- **Ret til genmæle** (bygget 16. nov.): når en coachs artikel nævner et andet hold (navne og kortformer i `humor.js` → holdAlias;
  pressechefens egne replikker tæller ikke), tilbyder en boks under artiklen holdet at svare: `#indsend/genmaele/<artikel-id>/<hold>`.
  Svaret gemmes som type "Genmæle" med kamp = "svar:<artikel-id>" og linkes begge veje. Holdsiden viser "Nævnt i pressen".
  Gælder ikke Spike!s kampreferater (dér er de tre spørgsmål).
- **Ugens spørgsmål** (bygget 16. nov.): ét spørgsmål til alle hold, skifter hver mandag (`humor.js` → ugensSpoergsmaal, 12 stk.).
  Siden `#ugens` samler svarene; `#indsend/ugens[/<hold>]` er svar-formularen. Gemmes som type "Ugens spørgsmål" med
  kamp = "uge:<ugenummer>" (nummeret vises aldrig). Tidligere uger: `#ugens/<nummer>`.
- **Småsvar** (bud på kampe "tip:" og svar på ugens spørgsmål "uge:") vises ikke som egne artikler i Presse-listen,
  men tæller stadig som pressebonus og fjerner "Ingen kommentar".
- Flere idéer fra samme snak (ikke bygget): afstemning om ugens spiller.

## Idéer til senere (parkeret 6. nov. 2026)
Blood Bowl-idéer bor her, ikke i Peters Idébank i Todoist.
- **Ugens Spike!**: hver søndag en kort opsummering (resultater, topscorer, værste skade) på Presse-siden + færdig Messenger-tekst
  i udklipsholderen, som Peter poster som Gunnar. Lille indsats; kan bygges ind i den planlagte redaktør.
- **Slutspilstræ**: visuelt slutspil med Southland Stegadons, Lucky Loser og Tabernes taber, opdateret fra Mikkels ark.
  Venter på Mikkels svar om antal kampe i slutspillet.
- **Coachens egen nekrolog** (Peter 26. nov., kun idé): coachen skriver selv et lille mindeord til sin døde spiller, fx via
  indsend-siden. I dag skriver Gunnar dem (skabeloner i humor.js → `nekrologer`, egne tekster i `mindeord`).
- **Returkampens hukommelse** (26. nov., kun idé): optakten til returkampen viser, hvad der skete i første kamp (resultat, målscorere, skader).

## Nyheder på forsiden (24. nov. 2026)

- `nyheder.csv` har en valgfri kolonne `billeder` (stier adskilt med semikolon); bruges til kampplakater i `kampplakater/`.
- Den nyeste nyhed står øverst på forsiden i en uge, eller til en nyere nyhed kommer; derefter rykker den ned i bunden.
- Idé fra Peter (ikke bygget): en fast mandagsnyhed med resultater og analyse fra ugens kampe ("Monday Blood Bowl results and analysis"), som overtager pladsen øverst.

## Gamenight-studiet (29. nov. 2026)

- Efter en Gamenight laves en "studieanalyse" som presseartikel (type `Studiet`, afsender `Cabalvision`): Anker Afbryder (vært), Tavle-Tove (taktik), Døde Dennis (skader), Halvlegs-Hanne (sidelinjen) og Gunnar Grådig gennemgår kampene. Rygte Rasmus kommer ikke i studiet. Personlighederne står i `humor.js` under `studiet`. Alle fire har portrætter i `figurer/`. Tal kun fra kampskemaerne og Spike!-referaterne; coach-citater kun ordret fra deres egne indlæg.
- Gamenight-nyheden i `nyheder.csv` skrives om til resultater og får en knap til studiet via den valgfrie kolonne `link` (`#side|Knaptekst`, kun interne links).
- Artikler, hvis `hold` ikke er et rigtigt hold, viser afsenderen som almindelig tekst uden holdlink.

## Fane-vagten

- 12. dec. 2026: Siden sidst meldte 5 "nye spillere" på Elmtree Evaders (Leafy Vinehand, Nuts Grabber, Ydun Springleaf, Frey Birchcore, Barki). De stod allerede på holdlisten 11. dec.; de har kun fået nye numre i arket (fx Leafy Vinehand fra nr. 10 til nr. 9). Forslag: lad agt/snapshot.py genkende spillere på navn og position, ikke på nummer, så en omnummerering ikke giver falske "ny spiller"-hændelser. De 5 hændelser falder selv ud efter 14 dage.
- 29. dec. 2026: Siden sidst meldte Asgoth (Black Mountain Slavers) som "ny spiller". Han stod allerede på holdlisten 28. dec. og har kun skiftet nummer fra 14 til 9. Samme fejl som 12. dec., og samme forslag: lad vagt/snapshot.py genkende spillere på navn og position, ikke på nummer. Hændelsen falder selv ud efter 14 dage.
- 31. dec. 2026: Siden sidst fik tre misvisende hændelser på Elmtree Evaders efter kampen mod The Eternal Sages. Barky (Loren Forest Treeman, nr. 13) er meldt som "ny spiller", men hed Barki dagen før. Nuckleberry og Oakenfist er meldt med ny skill "Strip ball", men havde den allerede; kun stavningen i arket er rettet. Omvendt er Heim Hollow-wood (nr. 12) ikke meldt som ny: han har overtaget Frey Birchcores nummer, position og 0 SPP, så scriptet tror, det er et navneskift, og det kan ikke afgøres ud fra arket. Forslag: lad vagt/snapshot.py sammenligne spillernavne og skills med plads til små stavefejl. Hændelserne falder selv ud efter 14 dage.
