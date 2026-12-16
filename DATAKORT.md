# Datakort: kommissærens Google Sheets

Kortlagt 3. november 2026. Alle ark er delt offentligt ("Anyone with the link"), så siden kan læse dem direkte.
Hent en fane som CSV: `https://docs.google.com/spreadsheets/d/<ID>/gviz/tq?tqx=out:csv&sheet=<fanenavn, URL-kodet>`
(`/export?format=csv` giver 307-omdirigering; gviz med fanenavn virker uden login.)

## Turneringen
Puljeturnering, 13 hold, 4 puljer (Sort 4 hold, Rød 3, Gul 3, Blå 3). Point: **30 for sejr, 10 for uafgjort,
1 point pr. CAS og pr. TD**. Kommissæren beregner selv stillingen i arket. Siden skal **vise** hans tal, ikke regne dem om.

## Ark og faner

### Turneringsstilling (hovedkilden) – `1sYVF9bm5XaG8sHLOOU8SGHGvMKqWEBPfR9ZL46oudtA`
| Fane | Indhold | Brug på siden |
|---|---|---|
| Turneringsstilling | Kolonne A–E: hold, WIN, DRAW, LOST, POINT, sorteret. G–K: samme i fast rækkefølge. Sidste række "I ALT". Række 1's første celle er en lang titel. | Stilling (brug A–E, drop "I ALT") |
| Sort Pulje / Rød pulje / Blå pulje / Gul pulje | Som ovenfor + "Kampe Spillet". "I ALT"-rækken har % spillet i sidste kolonne. | Puljestilling + fremdrift |
| Kampprogram Regnbuepiljen | 2 titelrækker, så HOLD, KAMP 1–4. Puljenavne som mellemrækker ("SORT PULJE"). "—" = oversidder. | Kampprogram |
| Holdranglister | Blokke side om side, adskilt af tom kolonne: TOUCHDOWNS, COMPLETIONS, INTERCEPTIONS … (hold + tal). | Topliste hold |
| Spiller ranglister | Blokke: NR., Spiller, tal for TD, COMP, INT, FOULS, CAS, MVP. **Intet holdnavn.** | Topliste spillere |
| Data Spillerranglister / Data Holdranglister | Rå hjælpedata bag ranglisterne. | Ikke brugt endnu |

### Hold og data – `1wqXQfoZ2DZdCUSWBF0o1tgtiycztq8NuJ2f_nUif46o`
- **En fane pr. hold** (13 stk., fanenavn = holdnavn, dog "Living Deadbeats" for "Return Of The Living Deadbeats"
  og stavning "The Maurading Ocras"). Række 1 = overskrifter (Name, Position, MA, ST, AG, PA, AV, Skills,
  Player Level, Miss Next Game, TD, Comp, Int, Foul, Cas, MVP, SPP, Purchase Cost, Niggling, Current Team Value).
  Række 2–17 = spillerplads 1–16 (tomme pladser har tomt navn). Derunder holdinfo (Re-Rolls, Dedicated Fans,
  Assistant Coaches …) i faste celler; Team Name/Coach/Race ser tomme ud i CSV (sandsynligvis sammenflettede celler).
- **Holdstats ud**: spiller-tal (A–H) og holdtal (J–S: TD, Comp, Int, Foul, Cas, TV increase, CAS balance, gns.).
- **Døde spillere**: tre kolonner (Døde spillere | Position | Hold), én række pr. død spiller. Vises som "Kirkegården" på Skadestuen.
  Fanen siger ikke, i hvilken kamp spilleren døde. Det gør kampskemaet: kolonnen **D 16** er skadesslaget, og skemaets egen tabel
  siger `Dead | 14`, så et slag over 14 er et dødsfald. Rækken mister navnet, når coachen fjerner spilleren fra holdlisten.
  `kampDødsfald()` i app.js kobler de to (15. dec. 2026): et slag tæller kun, hvis rækken er uden navn, eller navnet står i Døde spillere.
- **TeamData**: officielle holdtyper med positioner, priser og skills (opslagsdata, ikke ligadata).
- Øvrige faner (HOW TO USE, Master, Passing Calculator, Injury Tables …) er værktøjer. Ignorér.

### Puljeark – Gul `1vzKPfw-2WmsEEfPjgJPqEBeVN08ODg36qQ1GH3SXVbI`, Blå `1t-ZntRFVAy79VqMz-G6dJwhLalMWs8rHFjPDNsh3ARY`, Rød `1-AdI1rklMUmDNp9wiJWRyE6FJfqc1y2Hrp2QDVVaxLs`, Sort `1rucYUGovKDidPORuZyOO2HxyEYdG7Qg62Q0a-lX3ARc`
- Fane "Stilling <farve> Pulje", **en fane pr. kamp og pr. side** ("A vs. B" og "B vs. A") og "Holddata".
- Kampfanerne er kommissærens kampskema (pre-/post-match, score, winnings, skader pr. spiller).
  Siden læser rækken "Score" (hjemme i cellen til højre, ude to celler længere) og "Tjekbokse Y" i række 1 = coach har afsluttet.
  Fanenavnene står i `config.js` under PULJEKAMPE, fordi en browser ikke kan liste et arks faner.
- Sort pulje (4 hold) har 8 kampfaner, så hvert hold har 4 puljekampe. De 3-holds-puljer har 6 kampfaner: hvert hold møder
  de to andre to gange ("A vs. B" og "B vs. A"). **Sandsynligvis hjemme/ude, altså to forskellige kampe**, ikke én kamp pr. coach.

## Konklusion
**Ingen bro-ark nødvendigt.** Siden læser turneringsarket (stilling, puljer, program, ranglister) og hold-arket
(rosters). Kampresultater pr. kamp (score) står kun i kampfanerne i puljearkene. Version 1 kan vise stilling,
program og ranglister uden dem.

## Uklarheder (spørg Peter/kommissæren, ret ikke selv)
1. ~~Hvornår spilles Regnbuepuljen?~~ **Bekræftet af Mikkel 3. nov.:** først puljespil (Sort/Rød/Blå/Gul), derefter
   "regnbuepuljen". Hvem der møder hvem i regnbuepuljen, afgøres af puljespillet, så fanen
   "Kampprogram Regnbuepiljen" er foreløbig. Puljekampe: 26 kampe, 4 pr. hold. Regnbuepuljen: 26 kampe, 4 pr. hold, kun på tværs.
2. ~~Kampprogrammet er ikke symmetrisk~~: forkert. Alle 26 par står hos begge hold, bare i forskellige kolonner.
   "Kamp N" er holdets egen nummerering, ikke en fælles runde. Ingen oversiddere i programmet.
3. ~~To faner pr. kamp~~: to forskellige kampe (hjemme/ude). Set i data: Sages–Elmtree spillet 2-1, Elmtree–Sages ikke spillet.
4. ~~Sort pulje-arket mangler~~: modtaget 3. nov. og tilføjet.

## Andet delt materiale
- Google Doc "Bud på opbygning af liga" (`1KrB-Q-GpUalk81khfPlMBhfYGEItIMQmYy-qR1gytPo`), delt 13. okt.
  Mulig kilde til husregler på siden. Ikke læst endnu.

## Holdlister: skills fra level-up
Står på en ekstra linje under spilleren (ingen nummer, intet navn) i kolonnerne fra "Skills and Improvements".
Siden sætter dem på spilleren ovenover og viser dem med guld. Stavning vises som i arket.

## Kampskemaer: spillerstats (til kampsiden)
To spillerblokke, hver med en række der indeholder "Player". Kolonnerne efter spillernavnet står altid i rækkefølgen
Miss Next Game, TD, Completion, Interception, Foul, Casualties, MVP (Google mister nogle overskrifter, så læs efter placering).
Kolonnen to pladser efter MVP er spillerens SPP. Første blok hører til holdet i række 2 kolonne C (normalt det første hold
i fanenavnet), og det hold ejer også venstre scorecelle og venstre "Winnings". Coaches står i række 1 kolonne C og D.
Bemærk: Bedstefars–Slavers har 4 MVP'er (2 pr. hold). Siden viser, hvad skemaet siger.

## Siden sidst: daglige øjebliksbilleder (26. nov. 2026)
`vagt/snapshot.py` læser (kun læsning) alle holdfaner, `Døde spillere`, `Turneringsstilling` og alle kampfaner i PULJEKAMPE og gemmer
`vagt/snapshots/ÅÅÅÅ-MM-DD.json`: pr. spiller (nøgle nummer|navn, fordi alle Runts hedder "Runt") position, niveau, level-up-skills,
SPP, Miss Next Game og Niggling; pr. kamp score, spillet ja/nej og varige mén; stillingen som hold + point.
Forskellen til forrige dags billede bliver til hændelser i `data/siden-sidst.json` (felter: dato, type og typens egne felter).
**Holdværdi før kampen** (15. dec. 2026): når en kamp er blevet spillet siden forrige billede, gemmer scriptet begge holds holdværdi fra
forrige billede i `vagt/snapshots/kampvaerdi.json` (pr. kampfane: dato, fra, hjemme, ude, tv1, tv2 i tusinde, s1, s2). Arket viser kun dagens
holdværdi, så tallet kan ikke findes bagefter. Filen ryddes aldrig op og er arkiv til senere statistik (resultater pr. holdværdi).
Kampe spillet før 16. dec. 2026 er ikke med. Brug aldrig dagens holdværdi på en gammel kamp.
**Startværdi** (Moneyball på Ranglister): dagens holdværdi delt med (1 + `TV increase` fra Holdstats ud), afrundet til 5.000.
Tjekket 15. dec. 2026: tallet går op for alle 13 hold (fx 1.730.000 / 1,1234 = 1.540.000). Kampskemaernes egen holdværdi (række 4) følger
dagens tal, også i spillede kampe, og kan derfor ikke bruges som holdværdi på kampdagen.
Typer: `kamp`, `doed`, `men`, `syg`, `rask`, `skill` (ny level-up-skill og/eller nyt niveau), `ny` (ny spiller), `op` (rykket op med flere point).
Fejler en fane, genbruges forrige billedes tal for den fane, så en fejl aldrig bliver til en hændelse. En spiller, der kun har skiftet
navn (samme nummer, position, SPP og skills), meldes ikke som ny. Spillere, der forlader et hold uden at dø, meldes ikke.

**Arkiv til statistik over tid (15. dec. 2026).** Billedet gemmer også, uden at det giver hændelser: pr. spiller `skills` (medfødte),
`stats` (MA, ST, AG, PA, AV), `tal` (TD, Comp, Int, Foul, Cas, MVP i alt) og `vaerdi`; pr. hold under `holdinfo`: `tv` (holdværdi),
`race`, `rerolls`, `fans`, `kasse`, `apo`, `assist` og `cheer`. Beløb står i hele tusinder. De seneste 14 billeder beholdes,
og derudover det første billede i hver uge for altid, så holdværdi og skills kan følges gennem sæsonen.
Billeder fra før 15. dec. har kun de gamle felter.

## Spillerværdi, print og kampkladde (16. dec. 2026)
- **Spillerværdi** = holdarkets kolonne "Current Team Value" pr. spiller (købspris + level-ups). Arket sætter den til **0 for spillere med
  Miss Next Game**, fordi de ikke tæller med i holdværdien (CTV). Siden viser så "Purchase Cost" + "Level-Up Value Increase" i parentes.
  Tjekket 15.-16. dec.: spillernes værdier + rerolls + apotek = holdets holdværdi på alle 13 hold. Low Cost Linemen (Ogre): linjemænd har tom værdi og tæller 0.
- **Linjemand** til journeymen: første position under "Qty" i holdinfo (navn og "Cost").
- **Kampkladde** (#kampkladde/<A>/<B>): holdværdi fra arket + journeymen, hvis under 11 spillere er klar (2025: journeymen tæller med i CTV).
  Priser for inducements og Star Players står i `regler2025.js` (Blood Bowl 2025, kilde i filen). Hvem må købe hvad, afgøres af holdets race i arket.
