# Kommissærens Kontor – hjemmeside til Peters Blood Bowl-liga

Peter er strategisk, ikke teknisk: forklar enkelt og kort, på dansk. Menunavne i Google/GitHub på engelsk.
Kommissæren (ligaens leder, en anden person end Peter) er heller ikke teknisk og skal **ikke lære noget nyt**:
han fører allerede ligaen i sine egne Google Sheets, og det skal han blive ved med.

## Projektets opbygning (29. november 2026)
Blood Bowl er sit eget projekt med denne mappe som rod. Start nye Blood Bowl-tråde her, ikke i Mission.
- **Hjemmesiden** er alt i roden og undermapperne, undtagen `univers/`. **Det hele er offentligt:** GitHub-repoet er
  offentligt, og Cloudflare udgiver hver fil, også CLAUDE.md, PLAN.md, `lore/` og `pressechef/`. Skriv aldrig noget
  privat i disse filer.
- **`univers/`** er Peters private del: lore, figurer, eget hold, idéer, kladder og billeder. Git ignorerer mappen
  (`.gitignore`), så den aldrig bliver udgivet. Begynd i `univers/README.md`. Brug aldrig `git add -f` på noget derfra.
  Backup: kopieres dagligt kl. 18 til Google Drive (`G:\My Drive\Blood Bowl\univers`) af Windows-opgaven
  "BloodBowl univers-backup". Envejs fra pc til Drive; intet slettes på Drive.
- Skal noget fra `univers/` på siden, kopieres det bevidst ud, og kun når Peter beder om det.
- Flyt ikke projektmappen: tre planlagte opgaver peger på `F:\Projekter\BloodBowl`
  (pressetribunen-saet-op, bloodbowl-fanevagt, bloodbowl-muffilust-staevning).

## Beslutninger (3. november 2026)
- **Formål:** rigtig ligadata (stilling, kampe, hold, nyheder/husregler) pakket ind i kommissærens stemme og humor.
- **Data:** siden læser **direkte fra kommissærens eksisterende Google Sheets**. Vi laver ikke et nyt ark,
  medmindre hans ark er umuligt at læse maskinelt (så laver vi et "bro-ark" i Peters Drive med IMPORTRANGE,
  der rydder op, og kommissæren rører stadig kun sit eget ark).
- **Hosting:** gratis på **Cloudflare Pages: https://bloodbowl.pages.dev/** (hovedadresse fra 6. nov. 2026, udgiver på ~15 sek.).
  Cloudflare henter selv fra GitHub-repoet pjo1980/bloodbowl, branch main. Push til main = udgivelse begge steder.
  Den gamle adresse https://pjo1980.github.io/bloodbowl/ sender videre til bloodbowl.pages.dev (og beholder #side).
  GitHub Pages udgiver fra grenen **gh-pages**, som KUN indeholder index.html/404.html med videresendelsen (6. nov. 2026).
  Push til main udløser derfor ingen GitHub-udgivelse og ingen fejlmails. Rør ikke gh-pages uden grund.
  Push til main = udgivelse. Ingen server, ingen build, ingen login.
- **Teknik:** ren HTML + CSS + JavaScript. Ingen frameworks, ingen npm. Data hentes i browseren som CSV via
  `https://docs.google.com/spreadsheets/d/<SHEET_ID>/gviz/tq?tqx=out:csv&sheet=<fanenavn>`
  (kræver at arket er delt "Anyone with the link → Viewer"). `BRUG_LOKALE_DATA: true` i `config.js` = lokale filer i `data/`.
- **Læsning af data:** app.js skal have et **mapping-lag** (fanenavn + kolonnenavne → sidens felter), så siden
  tilpasses kommissærens kolonner, ikke omvendt. **Stillingen beregnes IKKE i browseren**: kommissæren regner
  den selv i arket (30 sejr / 10 uafgjort / +1 pr. TD og CAS), og siden viser hans tal. Se DATAKORT.md.
- **Udseende:** mørk, "sports-tabloid"-stemning i Blood Bowl-stil (orange/blodrød/guld), fonte Bangers + Barlow.
  Skal virke på mobil (coaches kigger på telefonen).

## Mappestruktur
- `index.html` – skelet (header, faner Forside/Stilling/Kampe/Hold/Ranglister/Nyheder). Hæv `?v=N` på css/js ved ændringer (browsere cacher).
- `config.js` – ark-ID'er, fanenavne og holdnavn→fane-afvigelser.
- `DATAKORT.md` – hvad der ligger i hvilket ark og hvilken fane, og åbne uklarheder i data.
- `style.css` – design. `app.js` – hentning, CSV-parser, én læser pr. fanetype, sider og router.
- Nyheder: Mikkel skriver dem i en fane **"Nyheder"** i turneringsarket (kolonner Dato | Overskrift | Tekst, dato med dag først).
  `nyheder.csv` i repoet er en ekstra kilde (velkomstnyheden); begge flettes og sorteres efter dato.
- `data/` – kopier af kommissærens faner (hentet 3. nov. 2026) til test uden net.
- `.claude/launch.json` – lokal test: `python -m http.server 8765` (fetch virker ikke fra file://).
  Navn: Semper Fortuna Blood Bowl Liga (foreløbigt). Kommissær: Mikkel Steen.
- `.nojekyll` – GitHub Pages skal servere filerne råt.

## Regler for arbejdet
- **Stilguide:** al tekst til siden skrives efter `STILGUIDE.md` (stemme, greb, ordrette eksempler og tjekliste). Læs den, før du skriver.
- **Sprogtjek før push** (Peter 16. nov.): Læs al ny dansk tekst mindst to gange. Er det tydeligt, hvem der gør hvad?
  Giver sætningen mening, hvis den står alene (fx på et forsidekort)? Passer vittigheden med fakta og pointreglerne?
  Prøv skabeloner med rigtige tal: 0, 1, flertal og holdnavne, der ender på s.
- **Ingen datoer fra den virkelige verden på siden** (Peter 4. nov.). Vis datoer med `bbDato()` i app.js: Warhammers Imperial Calendar,
  samme dag, tilsvarende måned (Nachexen … Vorhexen), år + 500 + "IC". Datafiler må stadig gemme rigtige datoer (ÅÅÅÅ-MM-DD) til sortering.
- **Ingen kildenoter til coaches** (Peter 26. nov.): Skriv ikke på siden, hvilket ark, hvilken fane eller hvilken kolonne
  et tal kommer fra ("Fra fanen Døde spillere i holdarket"). Coaches er ligeglade. Den slags hører hjemme i kodekommentarer
  og DATAKORT.md. Undtagelser: guiderne under Regler/Kampdag, fejlbeskeder og mærkningen af automatisk skrevne referater.
- **Patchnotes ved hver udgivelse** (Peter 26. nov.): Ændrer en udgivelse noget, coaches kan se eller mærke, så skriv det i
  `nyheder.csv` som en række med type `patch` (vises nederst på Nyheder, aldrig på forsiden). Én note pr. dag: findes der
  allerede en med dagens dato, så tilføj en linje dér. Én linje pr. ændring, begynd med sidens navn ("Skadestuen: ...").
  Skriv ikke om rettede stavefejl, intern oprydning eller nye presseindlæg.
- **Tjek den anden tråd før udgivelse:** flere tråde arbejder i denne mappe. Kør `git fetch` og `git status`, og udgiv kun egne ændringer.
- **Fane-vagten:** `python vagt/tjek_faner.py` sammenligner fanerne i Mikkels ark med config.js og `vagt/kendte_faner.json`
  (planlagt opgave bloodbowl-fanevagt, dagligt). Nye kampfaner skal ind i PULJEKAMPE i config.js.
- **Siden sidst:** `python vagt/snapshot.py` (samme planlagte opgave, efter fane-tjekket) gemmer et dagligt øjebliksbillede af
  holdlister, døde, stilling og kampskemaer i `vagt/snapshots/` (de seneste 14, plus ugens første for altid, som arkiv med
  holdværdi og alle skills; se DATAKORT.md) og skriver forskellene til `data/siden-sidst.json`.
  Scriptet gemmer også begge holds holdværdi fra dagen før, når en kamp bliver spillet (`vagt/snapshots/kampvaerdi.json`, kun arkiv).
  Forsiden viser de 5 nyeste hændelser, #sidensidst viser alle. Sætningerne står i `SS_TYPER` i app.js: kun fakta fra arkene.
- Rør aldrig kommissærens ark uden Peters ja; læs det kun.
- Alt brugerdata fra arket HTML-escapes før visning.
- Google sender den FØRSTE fane, hvis et fanenavn er forkert. Hver læser i app.js tjekker derfor fanens form.
- Vis venlige fejl på dansk (fx "Arket er ikke delt offentligt"), ikke tekniske stakke.
- Spørg Peter før: ændring af deling på ark, kontakt til kommissæren, eget domæne.

- `humor.js` – sponsorer, Star Player-citater, Spike!-overskrifter, pressechef Gunnar Grådig (opdigtet, Gluttons-fan).
- `presse.js` – holdlore (`LORE`) og pressekonferencer (`PRESSE`). Vises på #presse, holdsider og forsiden.
- `functions/api/presse/` – eneste server-del: indsend-siden #indsend (Cloudflare Pages Functions + KV). Se pressechef/INDSEND.md.
- `pressechef/` – Apps Script (Kode.gs) og guide til pressechefens Gmail-indbakke. Mailadresser må ALDRIG i det offentlige ark eller på siden.
- `plakater/` – holdplakater (stor + -lille). Data og slogans i presse.js → PLAKATER.
- `lore/` – coachernes egne lorepakker. Ny tekst om et hold skal følge holdets kanon-principper.
- Kommissærens ord kommer KUN fra hans Nyheder-fane. Opdigt aldrig citater fra Mikkel eller andre rigtige personer.
- Præmier, pokaler og priser er kommissærens (Peter 15. dec. 2026). Siden opfinder ikke egne priser eller kåringer,
  heller ikke "uofficielle" fra pressechefen. Vis kun dem, kommissæren selv har udskrevet (Pokalræset, Regler).
