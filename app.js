// Kommissærens Kontor – læser kommissærens Google Sheets og viser dem som hjemmeside.
// Se DATAKORT.md for hvad der ligger hvor. Ingen frameworks, ingen build.
(() => {
  "use strict";
  const C = window.CONFIG;
  const $main = document.getElementById("main");
  const $foot = document.getElementById("foot");

  // Lokale testfiler i data/ (bruges når CONFIG.BRUG_LOKALE_DATA = true).
  const LOKAL = {
    "turnering|Turneringsstilling": "turneringsstilling.csv",
    "turnering|Sort Pulje": "pulje-sort.csv",
    "turnering|Kampprogram Regnbuepiljen": "kampprogram.csv",
    "turnering|Holdranglister": "holdranglister.csv",
    "turnering|Spiller ranglister": "spillerranglister.csv",
    "hold|Holdstats ud": "holdstats-ud.csv",
    "hold|GutBuster Gluttons": "roster-gutbuster-gluttons.csv",
    "turnering|Nyheder": "nyheder-fane-eksempel.csv",
    "presse|Form Responses 1": "presseformular-eksempel.csv"
  };

  // ---------- Hjælpere ----------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tal = (s) => {
    const t = String(s ?? "").replace(/[^\d,.\-]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
    const n = parseFloat(t);
    return Number.isFinite(n) ? n : 0;
  };
  // Spillerens værdi i tusinder (købspris + skills/level-ups), som kommissæren regner den i holdarket ("Current Team Value").
  // Arket sætter tallet til 0 for spillere med Miss Next Game, fordi de ikke tæller med i holdværdien til næste kamp.
  // For dem bruges "Purchase Cost" + "Level-Up Value Increase", og tæller er false.
  const spillerVærdi = (s) => {
    const v = tal(s.vaerdi) / 1000;
    if (v > 0) return { k: v, tæller: true };
    const r = (tal(s.pris) + tal(s.stigning)) / 1000;
    return r > 0 ? { k: r, tæller: false } : null;
  };
  const kVis = (k) => k.toLocaleString("da-DK") + "k";
  const værdiCelle = (s) => {
    const v = spillerVærdi(s);
    return !v ? '<td class="num muted">–</td>' : v.tæller ? `<td class="num">${kVis(v.k)}</td>`
      : `<td class="num muted" title="Tæller ikke med i holdværdien, mens spilleren er skadet">(${kVis(v.k)})</td>`;
  };
  const fejlboks = (tekst) => `<div class="fejl">${esc(tekst)}</div>`;
  const holdLink = (navn) => `<a href="#hold/${encodeURIComponent(navn)}">${esc(navn)}</a>`;
  const titel = (s) => s.toLowerCase().replace(/(^|\s)\S/g, (m) => m.toUpperCase());

  function parseCSV(text) {
    const rows = [];
    let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) {
        if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += ch;
      } else if (ch === '"') q = true;
      else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += ch;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows.map((r) => r.map((c) => c.trim()));
  }

  // ---------- Hentning ----------
  let cache = {};
  // Gemt kopi i browseren: siden viser først de tal, browseren gemte sidst, og henter friske i baggrunden.
  // Er Google langsom eller nede, ser man stadig de seneste tal. Alt i try/catch: privat browsing kan blokere lageret.
  const LAGER = "bb-ark|";
  let brugGemt = false;  // true = svar med den gemte kopi uden at spørge Google
  let ændret = false;    // sat, når friske tal afviger fra den gemte kopi
  let brugteGemt = false; // sat, når Google svigtede, og den gemte kopi blev brugt i stedet
  const gemtTekst = (key) => { try { return localStorage.getItem(LAGER + key); } catch (e) { return null; } };
  const gem = (key, t) => { try { localStorage.setItem(LAGER + key, t); } catch (e) { /* fuldt eller blokeret */ } };
  function hent(ark, fane) {
    const key = ark + "|" + fane;
    if (cache[key]) return cache[key];
    if (brugGemt && !C.BRUG_LOKALE_DATA) {
      const t = gemtTekst(key);
      if (t != null) return (cache[key] = Promise.resolve(parseCSV(t)));
    }
    let url;
    if (C.BRUG_LOKALE_DATA) {
      if (!LOKAL[key]) return Promise.reject(new Error(`Ingen lokal testfil for fanen "${fane}".`));
      url = "data/" + encodeURIComponent(LOKAL[key]);
    } else {
      url = `https://docs.google.com/spreadsheets/d/${C.ARK[ark]}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(fane)}`;
    }
    const p = fetch(url, { cache: "no-store" }).then(async (r) => {
      if (!r.ok) throw new Error(`Kunne ikke hente fanen "${fane}" (fejl ${r.status}).`);
      const t = await r.text();
      if (/^\s*</.test(t)) throw new Error(`Fanen "${fane}" kunne ikke læses. Er arket stadig delt med "Anyone with the link"?`);
      if (!C.BRUG_LOKALE_DATA) {
        if (gemtTekst(key) !== t) ændret = true;
        gem(key, t);
      }
      return parseCSV(t);
    }).catch((e) => {
      delete cache[key];
      const gemt = C.BRUG_LOKALE_DATA ? null : gemtTekst(key);
      if (gemt != null) { brugteGemt = true; return parseCSV(gemt); }
      if (e instanceof TypeError) throw new Error(`Ingen forbindelse til Google Sheets (fanen "${fane}").`);
      throw e;
    });
    cache[key] = p;
    return p;
  }

  // ---------- Læsere: én pr. fanetype. De tåler titelrækker, "I ALT" og tomme rækker. ----------
  // Google sender den FØRSTE fane, hvis et fanenavn ikke findes. Derfor tjekker hver læser formen.

  function læsStilling(rows, fane) {
    const h = rows.findIndex((r) => r.some((c) => /^win$/i.test(c)) && r.some((c) => /^point$/i.test(c)));
    if (h < 0) throw new Error(`Fanen "${fane}" ligner ikke en stilling (mangler WIN/POINT).`);
    const hr = rows[h];
    const col = (n) => hr.findIndex((c) => c.toLowerCase() === n.toLowerCase());
    const iW = col("WIN"), iD = col("DRAW"), iL = col("LOST"), iP = col("POINT"), iK = col("Kampe Spillet");
    const hold = [];
    let total = null;
    for (const r of rows.slice(h + 1)) {
      if (!r[0]) continue;
      if (/^I ALT/i.test(r[0])) { total = r; break; }
      hold.push({ navn: r[0], w: tal(r[iW]), d: tal(r[iD]), l: tal(r[iL]), p: tal(r[iP]), kampe: iK >= 0 ? tal(r[iK]) : null });
    }
    // Regeltekst står i titelcellen: "TURNERINGSSTILLING 13 hold • 30 point for sejr • ... HOLDNAVN"
    const regler = (hr[0] || rows[0][0] || "").replace(/^TURNERINGSSTILLING\s*/i, "").replace(/\s*HOLDNAVN\s*$/i, "").replace(/\s+/g, " ").trim();
    const spillet = total && iK >= 0 ? tal(total[iK]) : null; // fx "12,50%" -> 12.5
    return { hold, regler, spillet };
  }

  function læsProgram(rows, fane) {
    const h = rows.findIndex((r) => r[0] === "HOLD");
    if (h < 0) throw new Error(`Fanen "${fane}" ligner ikke et kampprogram (mangler HOLD-række).`);
    const kolonner = rows[h].slice(1).filter(Boolean);
    const info = rows.slice(0, h).map((r) => r[0]).filter(Boolean);
    const puljer = [];
    let cur = null;
    for (const r of rows.slice(h + 1)) {
      if (!r[0]) continue;
      if (r.slice(1).every((c) => !c) && /PULJE/i.test(r[0])) {
        cur = { navn: titel(r[0]), hold: [] };
        puljer.push(cur);
        continue;
      }
      if (!cur) { cur = { navn: "", hold: [] }; puljer.push(cur); }
      cur.hold.push({ navn: r[0], kampe: kolonner.map((_, i) => r[i + 1] || "") });
    }
    return { info, kolonner, puljer };
  }

  // Ranglister: blokke side om side. Hold: [navn, tal, tom]. Spillere: [nr, navn, tal, tom].
  function læsRanglister(rows, fane, bredde) {
    const kategorier = [];
    let aktive = null;
    const erOverskrift = (s) => /^[A-ZÆØÅ][A-ZÆØÅ .]{2,}/.test(s || "") && !/[a-zæøå]{3,}/.test((s || "").split(/\s+/)[0]);
    for (const r of rows) {
      if (r.some((c, i) => i % bredde === 0 && erOverskrift(c))) {
        aktive = [];
        for (let i = 0; i < r.length; i += bredde) {
          if (!erOverskrift(r[i])) { aktive.push(null); continue; }
          const k = { navn: r[i].replace(/\s+(Hold|NR\.?)$/i, "").trim(), liste: [] };
          kategorier.push(k);
          aktive.push(k);
        }
        continue;
      }
      if (!aktive) continue;
      aktive.forEach((k, b) => {
        if (!k) return;
        const o = b * bredde;
        const navn = bredde === 4 ? r[o + 1] : r[o];
        const v = bredde === 4 ? r[o + 2] : r[o + 1];
        if (navn) k.liste.push({ nr: bredde === 4 ? r[o] : "", navn, v });
      });
    }
    if (!kategorier.length) throw new Error(`Fanen "${fane}" ligner ikke en rangliste.`);
    return kategorier;
  }

  function læsHoldstats(rows, fane) {
    const hr = rows[0] || [];
    const iH = hr.indexOf("Hold");
    if (iH < 0) throw new Error(`Fanen "${fane}" ligner ikke holdstatistik (mangler kolonnen Hold).`);
    const navne = hr.slice(iH + 1);
    const ud = {};
    for (const r of rows.slice(1)) {
      if (!r[iH]) continue;
      const o = {};
      navne.forEach((n, i) => { if (n) o[n.trim()] = r[iH + 1 + i]; });
      ud[r[iH]] = o;
    }
    return ud;
  }

  function læsRoster(rows, fane) {
    const h = rows.findIndex((r) => r.includes("Name") && r.includes("Position"));
    if (h < 0) throw new Error(`Fanen "${fane}" ligner ikke en holdliste.`);
    const hr = rows[h];
    const c = (n) => hr.indexOf(n);
    const felt = {
      navn: c("Name"), pos: c("Position"), MA: c("MA"), ST: c("ST"), AG: c("AG"), PA: c("PA"), AV: c("AV"),
      skills: c("Skills and Improvements"), niveau: c("Player Level"), mng: c("Miss Next Game"),
      td: c("Touch Down"), cas: c("Cas"), mvp: c("MVP"), spp: c("Current SPP"), nig: c("Niggling Injuries"),
      vaerdi: c("Current Team Value"), pris: c("Purchase Cost"), stigning: c("Level-Up Value Increase")
    };
    // Spillerlisten slutter, hvor holdinfo begynder ("Team Name:").
    let slut = rows.findIndex((r, i) => i > h && r.some((x) => x.startsWith("Team Name")));
    if (slut < 0) slut = rows.length;
    // Skills fra level-up står på en ekstra linje UNDER spilleren: uden nummer og navn,
    // i kolonnerne fra "Skills and Improvements" og frem til "Player Level".
    const skillFra = felt.skills, skillTil = felt.niveau > felt.skills ? felt.niveau : felt.skills + 6;
    const spillere = [];
    for (let i = h + 1; i < slut; i++) {
      const r = rows[i];
      if (/^\d+$/.test(r[0] || "")) {
        if (!r[felt.navn]) { spillere.push(null); continue; } // tom plads: ekstra linjer under den ignoreres
        const s = { nr: r[0], nye: [] };
        for (const [k, idx] of Object.entries(felt)) s[k] = idx >= 0 ? r[idx] : "";
        spillere.push(s);
      } else if (!r[0] && !r[felt.navn] && skillFra >= 0) {
        const sidste = spillere[spillere.length - 1];
        if (sidste) sidste.nye.push(...r.slice(skillFra, skillTil).filter(Boolean));
      }
    }
    // Altid i nummerorden: nye spillere står ofte nederst i arket, selv med et lavt nummer.
    const fundne = spillere.filter(Boolean).sort((a, b) => Number(a.nr) - Number(b.nr));
    spillere.length = 0;
    spillere.push(...fundne);
    // Holdinfo under spillerlisten: find etiketten og tag første udfyldte celle til højre / nedenunder.
    const rest = rows.slice(slut);
    const højre = (lbl) => {
      for (const r of rest) {
        const i = r.findIndex((x) => x.startsWith(lbl));
        if (i >= 0) return r.slice(i + 1).find(Boolean) || "";
      }
      return "";
    };
    const under = (lbl) => {
      for (let j = 0; j < rest.length; j++) {
        const i = rest[j].findIndex((x) => x.startsWith(lbl));
        if (i < 0) continue;
        for (let k = j + 1; k < Math.min(j + 4, rest.length); k++) if (rest[k][i]) return rest[k][i];
      }
      return "";
    };
    const qty = rest.findIndex((r) => r.includes("Qty"));
    // Første position under "Qty" er holdets linjemand (0-12/0-16). Bruges til journeymen i kampkladden.
    const lm = qty >= 0 && rest[qty + 1] ? rest[qty + 1] : null, iCost = qty >= 0 ? rest[qty].indexOf("Cost") : -1;
    const linjemand = lm && iCost >= 0 ? { pos: lm[rest[qty].indexOf("Position")] || "", pris: lm[iCost] || "" } : null;
    return {
      linjemand,
      spillere,
      race: qty > 0 ? rest[qty - 1].find(Boolean) || "" : "",
      tv: højre("Current Team Value"),
      rerolls: højre("Re-Rolls"),
      fans: højre("Dedicated Fans"),
      treasury: højre("Treasury"),
      apo: højre("Apothecary"),
      assist: højre("Assistant Coaches"),
      cheer: højre("Cheerleaders"),
      liga: under("Leagues"),
      regler: under("Special Rules")
    };
  }

  // ---------- Data ----------
  const D = {};
  const puljeKlasse = { sort: "p-sort", "rød": "p-roed", "blå": "p-blaa", gul: "p-gul" };
  const puljeAf = {}; // holdnavn -> puljenavn
  const chip = (pulje) => pulje ? `<span class="chip ${puljeKlasse[pulje.split(" ")[0].toLowerCase()] || ""}">${esc(pulje)}</span>` : "";
  const puljeKl = (pulje) => puljeKlasse[(pulje || "").split(" ")[0].toLowerCase()] || "";

  async function hentAlt() {
    const F = C.FANER;
    const job = {
      stilling: hent("turnering", F.stilling).then((r) => læsStilling(r, F.stilling)),
      program: hent("turnering", F.program).then((r) => læsProgram(r, F.program)),
      holdrang: hent("turnering", F.holdrang).then((r) => læsRanglister(r, F.holdrang, 3)),
      spillerrang: hent("turnering", F.spillerrang).then((r) => læsRanglister(r, F.spillerrang, 4)),
      holdstats: hent("hold", F.holdstats).then((r) => læsHoldstats(r, F.holdstats)),
      nyheder: fetch("nyheder.csv", { cache: "no-store" }).then((r) => r.ok ? r.text() : "").then(parseCSV),
      nyhedsfane: hent("turnering", F.nyheder), // valgfri: Mikkels fane "Nyheder" i turneringsarket
      pressemail: C.ARK.presse || C.BRUG_LOKALE_DATA ? hent("presse", F.presseUdgivet || "Udgivet") : Promise.resolve([]),
      // Indlæg fra sidens egen indsend-side (Cloudflare, functions/api/presse). Lokalt findes den ikke -> tom liste.
      webpresse: fetch("/api/presse", { cache: "no-store" }).then((r) => r.ok ? r.json() : []).catch(() => []),
      // Siden sidst: hændelser fundet af vagt/snapshot.py (daglig sammenligning af arkene). Mangler filen, vises intet.
      sidensidst: fetch("data/siden-sidst.json", { cache: "no-store" }).then((r) => r.ok ? r.json() : null).catch(() => null)
    };
    F.puljer.forEach((p) => { job["pulje:" + p] = hent("turnering", p).then((r) => læsStilling(r, p)); });
    const navne = Object.keys(job);
    const res = await Promise.allSettled(Object.values(job));
    res.forEach((r, i) => { D[navne[i]] = r.status === "fulfilled" ? { ok: r.value } : { fejl: r.reason.message }; });

    // Hvem er i hvilken pulje: puljefanerne først, ellers kampprogrammet.
    for (const k of Object.keys(puljeAf)) delete puljeAf[k];
    if (D.program.ok) D.program.ok.puljer.forEach((p) => p.hold.forEach((h) => { puljeAf[h.navn] = p.navn; }));
    F.puljer.forEach((p) => {
      const d = D["pulje:" + p];
      if (d && d.ok) d.ok.hold.forEach((h) => { puljeAf[h.navn] = titel(p); });
    });
    // Indlæg fra coachernes Google-formular flettes med dem i presse.js.
    // Formular-indlæg: Claudes pæne udgave i presse.js (samme id) vinder over coachens rå tekst.
    // "x" i Skjul fjerner både den rå og den pæne udgave.
    const form = [...læsWebPresse(D.webpresse && D.webpresse.ok), ...læsPressemail(D.pressemail && D.pressemail.ok)];
    const skjulte = new Set(form.filter((p) => p.skjult).map((p) => p.id));
    // Svar på Gunnars tre spørgsmål hører til en kamp. Den pæne udgave i presse.js arver feltet fra coachens rå indlæg.
    const kampAf = new Map(form.filter((p) => p.kamp).map((p) => [p.id, p.kamp]));
    const faste = (window.PRESSE || []).filter((p) => !skjulte.has(p.id))
      .map((p) => (!p.kamp && kampAf.has(p.id) ? { ...p, kamp: kampAf.get(p.id) } : p));
    const fasteId = new Set(faste.map((p) => p.id));
    PRESSE = [...faste, ...form.filter((p) => !p.skjult && !fasteId.has(p.id))]
      .sort((a, b) => (b.dato || "").localeCompare(a.dato || ""));
    D.hentet = new Date();
  }

  // ---------- Sider ----------
  const liga = C.LIGA || "Blood Bowl-ligaen";

  function stillingTabel(hold, medPulje) {
    let plads = 0, forrige = null;
    const rækker = hold.map((h, i) => {
      if (h.p !== forrige) { plads = i + 1; forrige = h.p; }
      return `<tr><td class="rank">${plads}</td><td>${holdLink(h.navn)}${medPulje ? " " + chip(puljeAf[h.navn]) : ""}</td>
        <td class="num">${h.w}</td><td class="num">${h.d}</td><td class="num">${h.l}</td>
        ${h.kampe !== null && !medPulje ? `<td class="num">${h.kampe}</td>` : ""}<td class="num pts">${h.p}</td></tr>`;
    }).join("");
    const kampeKol = !medPulje && hold.some((h) => h.kampe !== null);
    return `<div class="tabel-wrap"><table class="stilling"><thead><tr><th>#</th><th>Hold</th>
      <th class="num" title="Sejre">V</th><th class="num" title="Uafgjorte">U</th><th class="num" title="Nederlag">T</th>
      ${kampeKol ? '<th class="num" title="Kampe spillet">K</th>' : ""}<th class="num">Point</th></tr></thead><tbody>${rækker}</tbody></table></div>`;
  }

  // ---------- Humor (indholdet står i humor.js) ----------
  const H = window.HUMOR || { sponsorer: [], citater: [], spike: [], pressechef: { navn: "Pressechefen", titel: "" }, yndlingshold: "" };
  const tilfældig = (a) => (a && a.length ? a[Math.floor(Math.random() * a.length)] : null);

  // Pressechefens "analyse" bygger på de rigtige tal, men ender altid med at hylde yndlingsholdet.
  const EF = H.elverfamilie;
  function pressechefAnalyse() {
    if (EF && Math.random() < 0.35) return tilfældig(EF.linjer); // af og til fedter han for elverne i stedet
    const s = D.stilling.ok, Y = H.yndlingshold;
    const y = s && Y ? s.hold.find((h) => h.navn === Y) : null;
    if (!y) return "";
    const fører = s.hold[0];
    const plads = s.hold.findIndex((h) => h.p === y.p) + 1;
    const delt = s.hold.filter((h) => h.p === y.p).length > 1;
    if (plads === 1) return tilfældig([
      `Som forventet ligger ${Y} øverst. Pressechefen har intet at tilføje, ud over at han havde ret hele tiden.`,
      `${Y} fører ligaen. Pressechefen har bestilt kage til hele pressekorpset. Gluttons har allerede spist den.`
    ]);
    const valg = [
      `Ja, ${fører.navn} fører med ${fører.p} point. Men lad os være ærlige: Alle taler om ${Y} på en ${delt ? "delt " : ""}${plads}.-plads. Det hedder at ligge på lur.`,
      `Tabellen lyver ikke. Den er bare ikke færdig endnu. Pressechefen venter roligt på, at ${Y} rykker op.`,
      `${fører.navn} fører. Det er noteret. Pressechefen vil nu hellere tale om ${Y}' imponerende appetit.`,
      y.p === 1 ? `1 point til ${Y}. Pressechefen understreger, at det er ligaens tungeste point.`
        : y.p > 0 ? `${y.p} point til ${Y}. Pressechefen understreger, at det er ${y.p} meget tunge point.`
        : `0 point til ${Y}. Pressechefen understreger, at det er ligaens tungeste 0 point.`
    ];
    if (y.w + y.d + y.l === 0) valg.push(`${Y} har ikke tabt en eneste kamp i år. De har heller ikke spillet nogen, men det er en detalje.`);
    return tilfældig(valg);
  }
  // Pressechefens signatur med ansigt (humor.js -> figurer). Tryk på ansigtet for at se hele portrættet.
  const gunnarAnsigt = (kl) => {
    const f = (H.figurer || {})[H.pressechef.navn];
    return f ? `<a href="${esc(f.billede)}" target="_blank" rel="noopener" title="Se hele portrættet"><img class="figur ${kl || ""}" src="${esc(f.lille)}" alt="${esc(H.pressechef.navn)}" loading="lazy"></a>` : "";
  };
  // Pressechefens dobbeltnavn, når han udtaler sig om sin "elverfamilie": Gunnar Grådig-Golthorn (humor.js -> elverfamilie).
  const erGunnar = (navn) => navn === H.pressechef.navn || String(navn || "").startsWith(H.pressechef.navn + "-");
  function elverNavn(tekst) {
    const navne = (EF && EF.efternavne) || [];
    if (!navne.length) return H.pressechef.navn;
    const nævnt = navne.find((n) => String(tekst).includes(n));
    return `${H.pressechef.navn}-${nævnt || navne[hashTal(String(tekst)) % navne.length]}`;
  }
  // Handler teksten om elverfamilien? Så er det en af de faste elverlinjer i humor.js.
  const elverTekst = (tekst) => !!EF && !!tekst && ((EF.linjer || []).includes(tekst) || [EF.vandt, EF.tabte, EF.uafgjort].includes(tekst)
    || ((H.optakt || {}).familie || []).includes(tekst));
  const gunnar = (tekst) => `${gunnarAnsigt()}${esc(elverTekst(tekst) ? elverNavn(tekst) : H.pressechef.navn)}, ${esc(H.pressechef.titel)}`;
  const pressechefKort = (tekst) => tekst ? `<aside class="card presse"><p class="kicker">Pressechefens hjørne</p>
    <p class="presse-tekst">»${esc(tekst)}«</p><div class="small muted">${gunnar(tekst)}</div></aside>` : "";
  // Skiftevis et Star Player-citat og et ordret citat fra en af ligaens egne coaches.
  function citatKort() {
    const hc = H.holdCitater || [];
    if (hc.length && Math.random() < 0.5) return holdCitatKort(tilfældig(hc));
    const c = tilfældig(H.citater);
    return c ? `<figure class="card citat"><p class="kicker">Star Player-citatet</p><blockquote>»${esc(c.tekst)}«</blockquote>
      <figcaption>${esc(c.hvem)}</figcaption></figure>` : "";
  }
  const holdCitatKort = (c) => c ? `<figure class="card citat"><p class="kicker">Coachen har ordet</p><blockquote>»${esc(c.tekst)}«</blockquote>
      <figcaption>${esc(c.hvem)}, ${holdLink(c.hold)}</figcaption></figure>` : "";
  // Rygter om kommissæren: altid fra pressechefen, aldrig kommissærens egne ord.
  const rygteKort = () => {
    const t = tilfældig(H.kommissaerRygter);
    return t ? `<aside class="card presse"><p class="kicker">Rygter fra gangene</p><p class="presse-tekst">${esc(t)}</p>
      <div class="small muted">${gunnarAnsigt()}Ubekræftet. Kilde: ${esc(H.pressechef.navn)}s mest upålidelige kilder.</div></aside>` : "";
  };
  function spikeKort(overskrift) {
    const t = tilfældig(H.spike);
    return t ? `<div class="card spike"><span class="spike-logo">Spike!</span><span class="kicker">${esc(overskrift || "Magazine")}</span>
      <p>${esc(t)}</p></div>` : "";
  }
  function visSponsor() {
    const el = document.getElementById("sponsor");
    const s = tilfældig(H.sponsorer);
    if (el && s) el.innerHTML = `Sponsoreret af <b>${esc(s.navn)}</b>: ${esc(s.tekst)}`;
  }

  function sideForside() {
    const s = D.stilling.ok;
    const top = s ? s.hold.slice(0, 3) : [];
    const nyhed = nyheder().filter((n) => !n.patch)[0];
    // Den nyeste nyhed står øverst på forsiden i en uge (eller til en nyere kommer); derefter rykker den ned i bunden.
    const frisk = !!nyhed && !!nyhed.dato && !isNaN(nyhed.dato) && Date.now() - nyhed.dato.getTime() < 7 * 864e5;
    const td = førsteMed(D.spillerrang, "TOUCHDOWNS");
    const cas = førsteMed(D.spillerrang, "CASUALTIES");
    return `
      ${mitHoldKort()}
      ${frisk ?`<h2 class="foerst">Seneste fra kontoret</h2>${nyhedKort(nyhed)}<p style="margin-bottom:24px"><a href="#nyheder">Alle nyheder</a></p>` : ""}
      ${sidenSidstKort()}
      <h2>Toppen af tabellen</h2>
      ${s ? `<div class="podie">${top.map((h, i) => `
        <a class="card" href="#hold/${encodeURIComponent(h.navn)}">
          <div class="plads">${i + 1}</div>
          <div class="navn">${esc(h.navn)}</div>
          ${chip(puljeAf[h.navn])}
          <div class="stor">${h.p} point</div>
          <div class="muted small">${h.w} V · ${h.d} U · ${h.l} T</div>
        </a>`).join("")}</div>` : fejlboks(D.stilling.fejl)}

      <div class="grid-2" style="margin-top:24px">
        <div class="card">
          <h3>Hvor langt er puljerne?</h3>
          <div class="fremdrift">${C.FANER.puljer.map((p) => {
            const d = D["pulje:" + p];
            if (!d.ok) return `<div>${chip(titel(p))} <span class="muted small">kunne ikke hentes</span></div>`;
            // Regnes ud fra kolonnen "Kampe Spillet" og antallet af kampfaner i config.js. Arkets egen procent regner,
            // som om alle puljer har 4 hold, og bliver for lav i puljer med 3. Mangler tallene, bruges arkets procent.
            const antal = ((C.PULJEKAMPE || []).find((x) => x.pulje === p) || { faner: [] }).faner.length;
            const kendt = antal > 0 && d.ok.hold.length > 0 && d.ok.hold.every((h) => h.kampe != null);
            const egen = kendt ? d.ok.hold.reduce((s, h) => s + h.kampe, 0) / 2 / antal * 100 : d.ok.spillet ?? 0;
            const pct = Math.max(0, Math.min(100, egen));
            return `<div><div class="fremdrift-row">${chip(titel(p))}<span>${pct.toLocaleString("da-DK", { maximumFractionDigits: 0 })} % spillet</span></div>
              <div class="bar"><span style="width:${pct}%"></span></div></div>`;
          }).join("")}</div>
        </div>
        <div class="card">
          <h3>Kontorets øjne</h3>
          <ul class="top5">
            <li><span>Flest touchdowns</span><span>${td ? `${esc(td.navn)} <span class="v">${esc(td.v)}</span>` : '<span class="muted">Ingen endnu</span>'}</span></li>
            <li><span>Flest casualties</span><span>${cas ? `${esc(cas.navn)} <span class="v">${esc(cas.v)}</span>` : '<span class="muted">Ingen endnu</span>'}</span></li>
          </ul>
          <p class="small muted" style="margin:10px 0 0"><a href="#ranglister">Se alle ranglister</a></p>
        </div>
      </div>

      <h2>Fra pressetribunen</h2>
      <div class="grid">${ugensSpørgsmålKort()}</div>
      ${presseListe().length ? `<div style="margin-top:16px">${pkTeaser(presseListe()[0])}</div>` : ""}
      <p style="margin-top:12px"><a href="#presse">Mere fra pressetribunen</a></p>

      ${nyhed && !frisk ?`<h2>Seneste fra kontoret</h2>${nyhedKort(nyhed)}<p><a href="#nyheder">Alle nyheder</a></p>` : ""}

      <!-- Banneret står nederst (17. dec. 2026): på mobil skubbede det nyhederne ned under første skærm. -->
      <section class="hero" style="margin-top:32px">
        <img class="hero-billede" src="logo/semper-fortuna.jpg" width="1536" height="1024"
          alt="Odder Brætspilsklub Semper Fortuna – Blood Bowl Liga">
        <div class="hero-tekst">
        <p class="kicker">Odder Brætspilsklub · Officielt fra kommissærens kontor</p>
        ${H.beta && H.beta.length ? `<p class="beta-note"><span class="beta">Beta</span> ${esc(tilfældig(H.beta))}</p>` : ""}
        <h1>${esc(liga)}</h1>
        <p class="lead">Kommissær: <b>${esc(C.KOMMISSAER || "")}</b>. Stilling, kampprogram, hold og ranglister,
          hentet direkte fra kommissærens egne ark. Blod på banen, orden i papirerne.</p>
        ${s && s.regler ? `<span class="regler">${esc(s.regler)}</span>` : ""}
        </div>
      </section>`;
  }

  // Mit hold: coachen vælger sit hold én gang (gemmes kun i browseren). Forsiden viser så placering, resterende puljekampe og sygeliste øverst.
  const MITHOLD = "bb-mithold";
  const mitHold = () => { let n = ""; try { n = localStorage.getItem(MITHOLD) || ""; } catch (e) {} return alleHold().includes(n) ? n : ""; };
  function mitHoldKort() {
    const hold = alleHold().slice().sort((a, b) => a.localeCompare(b, "da")), n = mitHold();
    if (!hold.length) return "";
    const vælger = `<select id="mithold-valg" aria-label="Vælg dit hold"><option value="">${n ? "Intet hold" : "Vælg dit hold …"}</option>${hold.map((h) => `<option${h === n ? " selected" : ""}>${esc(h)}</option>`).join("")}</select>`;
    if (!n) return `<div class="mithold tom"><span>Coach? Få dit eget hold øverst på forsiden:</span> ${vælger}</div>`;
    const s = D.stilling.ok, i = s ? s.hold.findIndex((h) => h.navn === n) : -1, r = i >= 0 ? s.hold[i] : null;
    const pn = puljeAf[n], pf = pn ? C.FANER.puljer.find((p) => titel(p) === titel(pn)) : "", pd = pf ? (D["pulje:" + pf] || {}).ok : null;
    const pi = pd ? pd.hold.findIndex((h) => h.navn === n) : -1;
    return `<section class="card mithold pulje ${puljeKl(pn)}"><div class="mithold-top"><p class="kicker">Mit hold</p>${vælger}</div>
      <h2 style="margin:0 0 6px">${holdLink(n)}</h2>
      <p style="margin:0 0 8px">${r ? `Nr. ${i + 1} samlet med <b>${esc(r.p)} point</b> (${r.w}-${r.d}-${r.l})` : "Ikke i stillingen endnu"}${pi >= 0 ? `. Nr. ${pi + 1} i ${esc(titel(pn))}` : ""}.</p>
      <div id="mithold-mere" class="small muted">Henter kampe og sygeliste …</div></section>`;
  }
  async function mitHoldKlar() {
    const valg = document.getElementById("mithold-valg");
    if (valg) valg.onchange = () => { try { localStorage.setItem(MITHOLD, valg.value); } catch (e) {} vis(); };
    const n = mitHold(), nr = visNr;
    if (!n || !document.getElementById("mithold-mere")) return;
    const egne = (C.PULJEKAMPE || []).flatMap((p) => p.faner.filter((f) => kampHold(f).includes(n)).map((f) => [p.ark, f]));
    const [kampe, syge] = await Promise.all([
      Promise.all(egne.map(([ark, f]) => hent(ark, f).then((r) => læsKamp(r, f)).catch(() => null))), sygeliste(n)]);
    const el = document.getElementById("mithold-mere");
    if (nr !== visNr || !el) return; // brugeren har skiftet side imens
    const rest = kampe.filter((k) => k && !k.spillet);
    const fejl = kampe.some((k) => !k);
    el.classList.remove("muted");
    el.innerHTML = `<p style="margin:0 0 4px"><b>Puljekampe tilbage:</b> ${fejl && !rest.length ? "kunne ikke hentes." : rest.length ? rest.map((k) =>
        `<a href="#kamp/${encodeURIComponent(k.fane)}">${k.hjemme === n ? "hjemme mod " + esc(k.ude) : "ude mod " + esc(k.hjemme)}</a>`).join(", ") + "." : "ingen. Puljespillet er færdigt for jer."}</p>
      <p style="margin:0"><b>Sygelisten:</b> ${syge == null ? "kunne ikke hentes." : syge.length ? syge.map(esc).join(", ") + "." : "tom. Alle er klar."}</p>`;
  }

  // Siden sidst: hvad der er sket i arkene fra dag til dag. Hændelserne kommer fra data/siden-sidst.json (vagt/snapshot.py).
  // Kun fakta fra arkene: sætningerne her må ikke digte noget til eller lægge ord i munden på coaches.
  const SS_TYPER = {
    kamp: (e) => `🏈 Kamp spillet: <a href="#kamp/${encodeURIComponent(e.fane)}">${esc(e.hjemme)} ${esc(e.s1)}-${esc(e.s2)} ${esc(e.ude)}</a>`,
    doed: (e) => `⚰️ <b>${esc(e.spiller)}</b> fra ${holdLink(e.hold)} er død.`,
    men: (e) => `🦴 <b>${esc(e.spiller)}</b> fra ${holdLink(e.hold)} har fået en varig skade: ${esc(e.men)}.`,
    syg: (e) => `🩹 <b>${esc(e.spiller)}</b> fra ${holdLink(e.hold)} misser næste kamp.`,
    rask: (e) => `💪 <b>${esc(e.spiller)}</b> fra ${holdLink(e.hold)} er ikke længere på sygelisten.`,
    skill: (e) => { const sk = (e.skills || []).length ? "har fået " + esc(listeTekst(e.skills)) : "";
      return `⭐ <b>${esc(e.spiller)}</b> fra ${holdLink(e.hold)} ${e.niveau ? "er nu " + esc(e.niveau) + (sk ? " og " : "") : ""}${sk}.`; },
    ny: (e) => `🆕 ${holdLink(e.hold)} har fået en ny spiller: <b>${esc(e.spiller)}</b>${e.pos ? ` (${esc(e.pos)})` : ""}.`,
    op: (e) => `📈 ${holdLink(e.hold)} er rykket op fra nr. ${esc(e.fra)} til nr. ${esc(e.til)} i stillingen.`
  };
  const sidenSidst = () => { const l = D.sidensidst && D.sidensidst.ok && D.sidensidst.ok.haendelser;
    return Array.isArray(l) ? l.filter((e) => e && SS_TYPER[e.type] && e.hold !== "" && (e.type !== "skill" || e.niveau || (e.skills || []).length)) : []; };
  // Listen med en lille datolinje, hver gang dagen skifter.
  function sidenSidstListe(liste) {
    let sidst = "";
    return `<ul class="top5 sidensidst">${liste.map((e) => {
      const d = læsDato(e.dato), ny = e.dato !== sidst;
      sidst = e.dato;
      return `${ny ? `<li class="dato">${esc(d ? bbDato(d) : "")}</li>` : ""}<li><span>${SS_TYPER[e.type](e)}</span></li>`;
    }).join("")}</ul>`;
  }
  function sidenSidstKort() {
    const l = sidenSidst();
    if (!l.length) return "";
    return `<section class="card" style="margin-top:24px"><p class="kicker">Siden sidst</p>${sidenSidstListe(l.slice(0, 5))}
      ${l.length > 5 ? `<p class="small" style="margin:8px 0 0"><a href="#sidensidst">Se alle ${l.length} hændelser</a></p>` : ""}</section>`;
  }
  function sideSidenSidst() {
    const l = sidenSidst();
    return `<p class="kicker">Kontoret holder øje</p><h1>Siden sidst</h1>
      <p class="lead">Hvad der er sket i ligaen de seneste to uger: spillede kampe, nye skills, skader og nye spillere.</p>
      ${l.length ? `<div class="card">${sidenSidstListe(l)}</div>` : '<p class="muted">Der er ikke sket noget nyt de seneste to uger.</p>'}
      <p class="small muted">Listen opdateres én gang om dagen.</p>`;
  }

  // De skiftende kort fra pressetribunen. Forsiden viser ét tilfældigt; Presse-siden viser dem alle.
  function tribuneKort() {
    return [ugensRygteKort(), spikeKort(), citatKort(), pressechefKort(pressechefAnalyse()), rygteKort(), powerKort(),
      ingenKommentarKort(tilfældig(stilleHold())), plakatKort()].filter(Boolean);
  }

  function førsteMed(d, kat) {
    if (!d || !d.ok) return null;
    const k = d.ok.find((x) => x.navn.startsWith(kat));
    return k ? k.liste.find((e) => tal(e.v) > 0) || null : null;
  }

  function sideStilling() {
    const s = D.stilling;
    return `
      <p class="kicker">Hvem bløder mest?</p>
      <h1>Stilling</h1>
      ${s.ok && s.ok.regler ? `<p class="lead">${esc(s.ok.regler)}</p>` : ""}
      ${pressechefKort(pressechefAnalyse())}
      <p><a class="knap knap-link" href="#power">📊 Gunnars power ranking</a></p>
      <h2>Samlet</h2>
      ${s.ok ? stillingTabel(s.ok.hold, true) : fejlboks(s.fejl)}
      <h2>Puljerne</h2>
      <div class="grid-2">${C.FANER.puljer.map((p) => {
        const d = D["pulje:" + p];
        const pn = titel(p);
        return `<div class="card pulje ${puljeKl(pn)}"><h3>${esc(pn)}</h3>${d.ok ? stillingTabel(d.ok.hold, false) : fejlboks(d.fejl)}</div>`;
      }).join("")}</div>
      <p class="small muted">V = sejre, U = uafgjorte, T = nederlag, K = kampe spillet. Tallene er kommissærens egne.</p>`;
  }

  // Ét kampskema (én fane i et puljeark). Score står i rækken "Score": hjemmeholdet (først i fanenavnet)
  // i cellen lige til højre, udeholdet to celler længere henne. Coachernes afkrydsning står i række 1
  // som "Tjekbokse Y". Kampen regnes som spillet, hvis en coach har krydset af, eller der er scoret.
  function læsKamp(rows, fane) {
    const [hjemme, ude] = fane.split(/\s+vs[.,]\s*/i).map((s) => s.trim());
    const r = rows.find((x) => x.includes("Score"));
    if (!r || !ude) throw new Error(`Fanen "${fane}" ligner ikke et kampskema.`);
    const i = r.indexOf("Score");
    const hold1 = (rows[1] || [])[2] === ude ? ude : hjemme; // holdet i skemaets venstre kolonne
    const hold2 = hold1 === hjemme ? ude : hjemme;
    const venstre = (lbl) => { const x = rows.find((y) => y.includes(lbl)); if (!x) return ["", ""]; const j = x.indexOf(lbl); return [x[j + 1] || "", x[j + 3] || ""]; };
    const [sc1, sc2] = [r[i + 1], r[i + 3]];
    const score = { [hold1]: sc1, [hold2]: sc2 };
    const [w1, w2] = venstre("Winnings");
    const c0 = rows[0] || [];
    const coach = { [hold1]: c0[2] || "", [hold2]: c0[3] || "" };
    // Spillerblokke: to rækker med "Player". Kolonnerne står altid i samme rækkefølge efter spillernavnet:
    // Miss Next Game, TD, Completion, Interception, Foul, Casualties, MVP. (Google mister nogle af overskrifterne.)
    const blokke = [];
    rows.forEach((x, idx) => { if (x.includes("Player")) blokke.push(idx); });
    // Dødsslag: skemaets egen tabel siger "Dead | 14", og et D16-slag over det tal er et dødsfald (15-16).
    // Rækken mister spillerens navn, når coachen fjerner ham fra holdlisten, så rækker uden navn skal med her.
    const dødRække = rows.find((y) => y.some((t) => /^Dead$/i.test((t || "").trim())));
    const dødGrænse = (dødRække && tal(dødRække[dødRække.findIndex((t) => /^Dead$/i.test((t || "").trim())) + 1])) || 14;
    const spillere = {}, dødsslag = {};
    blokke.slice(0, 2).forEach((h, b) => {
      const iN = rows[h].indexOf("Player");
      const c = (n) => iN + { "Miss Next Game": 1, TD: 2, Completion: 3, Interception: 4, Foul: 5, Casualties: 6, MVP: 7 }[n];
      // Varige mén (Lasting injury): kolonnerne "- ST", "-AG", "-PA", "-AV" til højre i skemaet (Niggling tælles i holdarket).
      // Kolonnen lige før "- ST" er MA (Google mister overskriften). Coachen taster −1 i den rigtige kolonne.
      const iST = rows[h].findIndex((t) => /^-\s*ST$/i.test(t || ""));
      const hk = (re) => rows[h].findIndex((t) => re.test(t || ""));
      const skadeKol = iST < 0 ? {} : { MA: iST - 1, ST: iST, AG: hk(/^-\s*AG$/i), PA: hk(/^-\s*PA$/i), AV: hk(/^-\s*AV$/i) };
      const iD16 = rows[h].findIndex((t) => /^D\s*16$/i.test((t || "").trim()));
      const liste = [];
      for (let k = h + 1; k < rows.length && /^\d+$/.test(rows[k][0] || ""); k++) {
        const x = rows[k];
        if (iD16 >= 0 && tal(x[iD16]) > dødGrænse) (dødsslag[b === 0 ? hold1 : hold2] = dødsslag[b === 0 ? hold1 : hold2] || []).push({ nr: x[0], navn: (x[iN] || "").trim() });
        if (!x[iN]) continue;
        const v = (j) => (j >= 0 ? tal(x[j]) : 0);
        const men = Object.entries(skadeKol).filter(([, j]) => j >= 0 && tal(x[j]) < 0).map(([stat, j]) => `−${Math.abs(tal(x[j]))} ${stat}`);
        liste.push({ men, skadet: iD16 >= 0 && tal(x[iD16]) > 0, nr: x[0], navn: x[iN], td: v(c("TD")), comp: v(c("Completion")), int: v(c("Interception")), foul: v(c("Foul")),
          cas: v(c("Casualties")), mvp: v(c("MVP")), mng: x[c("Miss Next Game")] === "Y" });
      }
      spillere[b === 0 ? hold1 : hold2] = liste;
    });
    const flueben = c0.filter((x) => /^Tjekbokse/i.test(x)).some((x) => /Y$/i.test(x));
    return { fane, hjemme, ude, s1: score[hjemme], s2: score[ude], coach, spillere, dødsslag,
      winnings: { [hold1]: w1, [hold2]: w2 }, spillet: flueben || tal(sc1) > 0 || tal(sc2) > 0 };
  }

  async function sidePuljekampe() {
    const hoved = `<p class="kicker">Første fase</p><h1>Puljekampe</h1>
      <p class="lead">Hvert hold spiller 4 kampe i sin egen pulje. Når puljerne er spillet færdige, går turneringen videre til
        <a href="#regnbue">Regnbuepuljen</a>.</p>`;
    $main.innerHTML = hoved + '<p class="loading">Henter kampskemaerne …</p>';
    const puljer = await Promise.all((C.PULJEKAMPE || []).map(async (p) => ({
      ...p,
      kampe: await Promise.all(p.faner.map((f) => hent(p.ark, f).then((r) => læsKamp(r, f)).catch((e) => ({ fejl: e.message, fane: f }))))
    })));
    const kort = (k) => {
      if (k.fejl) return `<li class="kamp">${fejlboks(k.fejl)}</li>`;
      const v1 = k.spillet && tal(k.s1) > tal(k.s2), v2 = k.spillet && tal(k.s2) > tal(k.s1);
      return `<li class="kamp${k.spillet ? " spillet" : ""}">
        <span class="h${v1 ? " vinder" : ""}">${holdLink(k.hjemme)}</span>
        ${k.spillet ? `<a class="score" href="#kamp/${encodeURIComponent(k.fane)}" title="Se kampen">${esc(k.s1)} – ${esc(k.s2)}</a>` : `<a class="score optakt-link" href="#kamp/${encodeURIComponent(k.fane)}" title="Optakt og bud på resultatet">optakt</a>`}
        <span class="u${v2 ? " vinder" : ""}">${holdLink(k.ude)}</span></li>`;
    };
    // Pressechefen kommenterer yndlingsholdets puljekampe ud fra de rigtige resultater.
    const Y = H.yndlingshold;
    const yk = puljer.flatMap((p) => p.kampe).filter((k) => !k.fejl && k.spillet && (k.hjemme === Y || k.ude === Y));
    const yv = yk.filter((k) => (k.hjemme === Y ? tal(k.s1) > tal(k.s2) : tal(k.s2) > tal(k.s1))).length;
    const presse = !Y ? "" : yk.length === 0
      ? `${Y} har endnu ikke spillet en puljekamp. Pressechefen kalder det en perfekt sæson: De er stadig ubesejrede.`
      : yv === yk.length
        ? `${Y} har ${yk.length === 1 ? "spillet én kamp og vundet den" : `spillet ${yk.length} kampe og vundet dem alle`}. Pressechefen arbejder allerede på biografien.`
        : yv === 0
          ? `${Y} har spillet ${yk.length === 1 ? "én kamp" : `${yk.length} kampe`} uden at vinde. Pressechefen kalder det taktisk opvarmning.`
          : `${Y} har vundet ${yv} af ${yk.length} kampe. Pressechefen tæller kun de vundne.`;
    return hoved + `<div class="grid-2">${pressechefKort(presse)}${rygteKort()}</div>` + `<div class="grid-2" style="margin-top:16px">${puljer.map((p) => {
      const spillet = p.kampe.filter((k) => k.spillet).length;
      return `<div class="card pulje ${puljeKl(p.pulje)}"><h3>${esc(titel(p.pulje))}</h3>
        <p class="small muted" style="margin:0 0 8px">${spillet} af ${p.kampe.length} kampe spillet</p>
        <ul class="kampe">${[...p.kampe.filter((k) => k.spillet), ...p.kampe.filter((k) => !k.spillet)].map(kort).join("")}</ul></div>`;
    }).join("")}</div>
      <p class="small muted">Hjemmeholdet står til venstre.</p>`;
  }

  function sideRegnbue() {
    const d = D.program;
    if (!d.ok) return `<h1>Regnbuepuljen</h1>${fejlboks(d.fejl)}`;
    const p = d.ok;
    // Prik i modstanderens puljefarve, så man kan se, at modstanderen kommer fra en anden pulje.
    const prik = (navn) => puljeAf[navn]
      ? `<span class="prik ${puljeKl(puljeAf[navn])}" title="${esc(puljeAf[navn])}" aria-label="${esc(puljeAf[navn])}"></span>` : "";
    const forklaring = Object.values(puljeAf).filter((v, i, a) => a.indexOf(v) === i)
      .sort((a, b) => C.FANER.puljer.findIndex((x) => titel(x) === a) - C.FANER.puljer.findIndex((x) => titel(x) === b))
      .map((v) => chip(v)).join(" ");
    return `
      <p class="kicker">Anden fase</p>
      <h1>Regnbuepuljen</h1>
      <p class="lead">Spilles, når puljespillet er færdigt. Hvem der møder hvem, afgøres af resultaterne i
        <a href="#puljekampe">puljekampene</a>, så programmet herunder kan ændre sig indtil da.</p>
      ${p.info.slice(1).map((t) => `<p class="small muted">${esc(t)}</p>`).join("")}
      <p class="small muted">Modstanderne kommer fra alle puljer. Prikken viser modstanderens egen pulje: ${forklaring}</p>
      <div class="grid-2">${p.puljer.map((pu) => `
        <div class="card pulje ${puljeKl(pu.navn)}"><h3>${esc(pu.navn || "Hold")}</h3>
          <div class="tabel-wrap"><table><thead><tr><th>Hold</th>${p.kolonner.map((k) => `<th>${esc(titel(k))}</th>`).join("")}</tr></thead>
          <tbody>${pu.hold.map((h) => `<tr><td>${holdLink(h.navn)}</td>${h.kampe.map((m) =>
            !m || /^[—–-]$/.test(m) ? '<td class="oversidder">Oversidder</td>' : `<td>${prik(m)}${holdLink(m)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
        </div>`).join("")}</div>
      <p class="small muted">Programmet vises, som det står i kommissærens ark.</p>`;
  }

  function alleHold() {
    const navne = new Set();
    if (D.stilling.ok) D.stilling.ok.hold.forEach((h) => navne.add(h.navn));
    Object.keys(puljeAf).forEach((n) => navne.add(n));
    return [...navne];
  }

  function sideHoldListe() {
    const st = D.holdstats.ok || {};
    const point = {};
    if (D.stilling.ok) D.stilling.ok.hold.forEach((h) => { point[h.navn] = h; });
    const navne = alleHold();
    if (!navne.length) return `<h1>Hold</h1>${fejlboks(D.stilling.fejl || "Ingen hold fundet.")}`;
    return `
      <p class="kicker">Ligaens ${navne.length} hold</p>
      <h1>Hold</h1>
      <p class="lead">Tryk på et hold for at se holdlisten.</p>
      ${D.holdstats.fejl ? fejlboks(D.holdstats.fejl) : ""}
      <div class="grid">${navne.map((n) => {
        const s = st[n] || {}, p = point[n];
        return `<a class="card pulje hold-kort ${puljeKl(puljeAf[n])}" href="#hold/${encodeURIComponent(n)}">
          ${PLAKATER[n] ? `<img class="hold-plakat" src="${plakatSti(n, true)}" alt="" loading="lazy">` : '<div class="hold-plakat tom">Plakat mangler</div>'}
          <h3>${esc(n)}</h3>${chip(puljeAf[n])}
          ${PLAKATER[n] ? `<p class="slogan small">»${esc(PLAKATER[n].slogans[0])}«</p>` : ""}
          <div class="stats">
            ${p ? `<span><b>${p.p}</b> point</span><span><b>${p.w}-${p.d}-${p.l}</b></span>` : ""}
            <span><b>${esc(s["Touch Down"] ?? "–")}</b> TD</span><span><b>${esc(s["Casualties"] ?? "–")}</b> CAS</span>
          </div></a>`;
      }).join("")}</div>`;
  }

  async function sideHold(navn) {
    const fane = (C.ROSTER_FANE || {})[navn] || navn;
    const st = (D.holdstats.ok || {})[navn] || {};
    const p = D.stilling.ok ? D.stilling.ok.hold.find((h) => h.navn === navn) : null;
    // Forkert eller gammelt link: sig det venligt i stedet for en fejl om fanen. Kendes ingen hold (stillingen kunne ikke hentes), prøves alligevel.
    const kendte = alleHold();
    if (kendte.length && !kendte.includes(navn)) return `<a class="tilbage" href="#hold">← Alle hold</a><h1>Ukendt hold</h1>
      <p class="lead">Der er ikke noget hold i ligaen, der hedder »${esc(navn)}«. Find holdet under <a href="#hold">Hold</a>.</p>`;
    const hoved = `<a class="tilbage" href="#hold">← Alle hold</a>
      <p class="kicker">${chip(puljeAf[navn])}</p><h1>${esc(navn)}</h1>`;
    $main.innerHTML = hoved + '<p class="loading">Henter holdlisten …</p>';
    let r;
    try { r = læsRoster(await hent("hold", fane), fane); }
    catch (e) { return hoved + fejlboks(e.message); }
    // Varige mén (Lasting injury) står i kampskemaerne, ikke i holdarket. Runts hedder det samme, så nøglen er nummer + navn.
    const men = {};
    const egneKampe = (C.PULJEKAMPE || []).flatMap((pu) => pu.faner.filter((x) => x.split(/\s+vs[.,]\s*/i).map((y) => y.trim()).includes(navn)).map((x) => [pu.ark, x]));
    // Lægejournal: én linje pr. gang en spiller er kommet til skade i en kamp, plus holdets døde.
    const journal = [];
    const [egne, døde, pris] = await Promise.all([
      Promise.all(egneKampe.map(([ark, x]) => hent(ark, x).then((rk) => læsKamp(rk, x)).catch(() => null))), hentDøde(), hentLevelPriser()]);
    egne.forEach((k) => ((k && k.spillet && k.spillere[navn]) || []).forEach((sp) => {
      if (sp.men.length) (men[sp.nr + "|" + sp.navn] = men[sp.nr + "|" + sp.navn] || []).push(...sp.men);
      if (sp.skadet || sp.mng || sp.men.length) journal.push({ navn: sp.navn === "Runt" ? "Runt #" + sp.nr : sp.navn, mod: k.hjemme === navn ? k.ude : k.hjemme, fane: k.fane,
        tekst: (sp.men.length ? `Varig skade (${sp.men.join(", ")})` : sp.mng ? "Skadet" : "Slået ud") + (sp.mng ? ", misser næste kamp" : sp.men.length ? "" : ", men klar igen") });
    }));
    const drab = kampDødsfald(egne, døde);
    døde.filter((d) => d.hold === navn).forEach((d) => {
      const x = drab.find((y) => y.hold === navn && y.navn === d.navn);
      journal.push({ navn: d.navn, tekst: "Død", mod: x && x.mod, fane: x && x.fane });
    });
    // Nagbogen: holdets nederlag og dødsfald i sæsonens kampe, hvad kampene kostede i skader, og om de er hævnet (en senere sejr over samme hold).
    // "Senere" er rækkefølgen i PULJEKAMPE i config.js. Uafgjort giver intet nag. Kun fakta fra kampskemaerne.
    const udfald = egne.filter((k) => k && k.spillet).map((k, i) => {
      const hj = k.hjemme === navn;
      return { k, i, mod: hj ? k.ude : k.hjemme, egen: tal(hj ? k.s1 : k.s2), mods: tal(hj ? k.s2 : k.s1) };
    });
    const hævn = (taber, u) => udfald.some((v) => v.i > u.i && v.mod === u.mod && (taber === navn ? v.egen > v.mods : v.mods > v.egen));
    const faldne = (u, h) => drab.filter((x) => x.hold === h && x.fane === u.k.fane);
    const nag = udfald.filter((u) => u.egen < u.mods || faldne(u, navn).length).map((u) => {
      const ramte = u.k.spillere[navn] || [];
      const skadet = ramte.filter((sp) => sp.skadet || sp.mng || sp.men.length).length;
      const varige = ramte.filter((sp) => sp.men.length).map((sp) => `${sp.navn === "Runt" ? "Runt #" + sp.nr : sp.navn} (${sp.men.join(", ")})`);
      const kostede = [skadet ? `${skadet} ${skadet === 1 ? "spiller" : "spillere"} skadet` : "",
        varige.length ? `${varige.length === 1 ? "Varig skade" : "Varige skader"}: ${listeTekst(varige)}` : "",
        ...((dd) => { const kendte = dd.filter((x) => x.navn).map((x) => x.navn), uden = dd.length - kendte.length;
          return [kendte.length ? `${listeTekst(kendte)} døde i kampen` : "", uden ? `${uden} ${uden === 1 ? "spiller" : "spillere"}${kendte.length ? " mere" : ""} døde i kampen` : ""]; })(faldne(u, navn))
      ].filter(Boolean).join(". ");
      return { ...u, kostede: kostede ? kostede + "." : "", hævnet: hævn(navn, u) };
    });
    // Hold, der har tabt til dette hold og ikke har hævnet det endnu.
    const iAndres = [...new Set(udfald.filter((u) => (u.egen > u.mods || faldne(u, u.mod).length) && !hævn(u.mod, u)).map((u) => u.mod))];
    const nagKort = !udfald.length ? "" : `<h2>📖 Nagbogen</h2><div class="card" style="max-width:560px">
      <p class="small muted" style="margin:0 0 6px">Holdets nederlag og dødsfald i denne sæson, og om de er hævnet.</p>
      ${nag.length ? `<ul class="top5">${nag.map((n) => `<li><span>${n.egen < n.mods ? "Tabte" : n.egen > n.mods ? "Vandt" : "Spillede"} <b>${n.egen}-${n.mods}</b> ${n.egen < n.mods ? "til" : n.egen > n.mods ? "over" : "mod"} ${holdLink(n.mod)}<br><span class="muted small">${n.kostede ? esc(n.kostede) + " " : ""}<a href="#kamp/${encodeURIComponent(n.k.fane)}">Se kampen</a></span></span>
          <span class="${n.hævnet ? "stig" : "mng"}" style="white-space:nowrap">${n.hævnet ? "Hævnet" : "Ikke hævnet"}</span></li>`).join("")}</ul>`
        : '<p class="muted" style="margin:0">Nagbogen er tom. Holdet har hverken tabt en kamp eller mistet en spiller i denne sæson.</p>'}
      ${iAndres.length ? `<p class="small" style="margin:10px 0 0">Holdet står selv i nagbogen hos ${listeTekst(iAndres.map(holdLink))}.</p>` : ""}</div>`;
    // Pil ved SPP: spilleren har SPP nok til den billigste stigning (tilfældig Primary skill) efter ligaens tabel.
    const stig = (sp) => { const p = pris[NIVEAUER.indexOf((sp.niveau || "").trim())]; return p ? tal(sp.spp) - p : null; };
    const f = (lbl, val) => val ? `<div class="card"><div class="lbl">${lbl}</div><div class="val">${esc(val)}</div></div>` : "";
    return `${hoved}
      ${navn === H.yndlingshold ? `<div class="spike-bane">${spikeKort("Pressens yndlinge")}</div>` : ""}
      ${r.race || r.liga ? `<p class="lead">${esc([r.race, r.liga].filter(Boolean).join(" · "))}</p>` : ""}
      <div class="fakta">
        ${p ? f("Point", String(p.p)) + f("V-U-T", `${p.w}-${p.d}-${p.l}`) : ""}
        ${f("Holdværdi", r.tv)}${f("Rerolls", r.rerolls)}${f("Dedicated fans", r.fans)}
        ${f("Treasury", r.treasury)}${f("Apothecary", r.apo === "1" ? "Ja" : r.apo === "0" ? "Nej" : r.apo)}
        ${f("Touchdowns", st["Touch Down"])}${f("Casualties", st["Casualties"])}
      </div>
      ${r.regler ? `<p class="small muted">Særregler: ${esc(r.regler)}</p>` : ""}
      <p><a class="knap knap-link" href="#print/${encodeURIComponent(navn)}">🖨 Print roster til bordet</a>
        ${(C.HOLD_GID || {})[navn] ? `<a class="knap knap-link" href="https://docs.google.com/spreadsheets/d/${C.ARK.hold}/edit#gid=${C.HOLD_GID[navn]}" target="_blank" rel="noopener noreferrer">📋 Åbn holdarket ↗</a>` : ""}</p>
      ${r.spillere.length > 1 ? rosterSorterMenu() : ""}<div class="tabel-wrap roster-wrap"><table class="roster"><thead><tr><th>#</th><th>Navn</th><th>Position</th><th class="num">Værdi</th>
        <th class="num">MA</th><th class="num">ST</th><th class="num">AG</th><th class="num">PA</th><th class="num">AV</th>
        <th>Skills</th><th class="num">SPP</th><th class="num">TD</th><th class="num">CAS</th><th class="num">MVP</th><th>Skader</th></tr></thead>
        <tbody>${r.spillere.map((s) => `<tr>
          <td class="rank">${esc(s.nr)}</td><td><b>${esc(s.navn === "Runt" ? "Runt #" + s.nr : s.navn)}</b>${s.niveau && s.niveau !== "Rookie" ? ` <span class="chip">${esc(s.niveau)}</span>` : ""}</td>
          <td>${esc(s.pos)}</td>${værdiCelle(s)}${["MA", "ST", "AG", "PA", "AV"].map((k) => {
            // Varige mén fra kampskemaerne: tallet er holdarkets, den røde pil viser, at spilleren har fået −1 på den egenskab.
            const m = (men[s.nr + "|" + s.navn] || []).filter((x) => x.split(" ")[1] === k);
            return m.length ? `<td class="num skadet" title="Varig skade: ${esc(m.join(", "))}">${esc(s[k])} <span class="small">▼</span></td>` : `<td class="num">${esc(s[k])}</td>`;
          }).join("")}<td class="wrap-ok">${s.skills === "None" ? (s.nye.length ? "" : '<span class="muted">–</span>') : esc(s.skills)}${s.nye.length ? `${s.skills && s.skills !== "None" ? ", " : ""}<span class="ny" title="Ny skill fra level-up">${s.nye.map(esc).join(", ")}</span>` : ""}</td>
          <td class="num">${esc(s.spp)}${stig(s) != null && stig(s) >= 0 ? ' <span class="stig" title="Har SPP nok til en ny skill">▲</span>' : stig(s) === -1 ? ' <span class="muted small" title="Mangler 1 SPP til en ny skill">(−1)</span>' : ""}</td><td class="num">${esc(s.td)}</td><td class="num">${esc(s.cas)}</td><td class="num">${esc(s.mvp)}</td>
          <td>${s.mng === "Y" ? '<span class="mng">Misser næste kamp</span>' : ""}${tal(s.nig) > 0 ? ` <span class="mng">Niggling ×${esc(s.nig)}</span>` : ""}${(men[s.nr + "|" + s.navn] || []).map((m) => ` <span class="mng">${esc(m)}</span>`).join("")}</td>
        </tr>`).join("") || '<tr><td colspan="15" class="muted">Ingen spillere på holdlisten endnu.</td></tr>'}</tbody></table></div>
      ${r.spillere.some((x) => x && spillerVærdi(x) && !spillerVærdi(x).tæller) ? '<p class="small muted">(Værdi i parentes) = spilleren misser næste kamp og tæller ikke med i holdværdien imens.</p>' : ""}
      ${Object.keys(men).length ? '<p class="small muted"><span class="mng">▼</span> = varig skade, som måske ikke er trukket fra tallet endnu.</p>' : ""}
      ${r.spillere.some((x) => x && stig(x) != null && stig(x) >= -1) ? '<p class="small muted"><span class="stig">▲</span> = har SPP nok til en ny skill. (−1) = mangler 1 SPP.</p>' : ""}
      ${journal.length ? `<h2>🩺 Lægejournal</h2><div class="card"><ul class="top5">${journal.map((j) =>
        `<li><span><b>${esc(j.navn)}</b>${j.mod ? ` <span class="muted small">mod ${esc(j.mod)} · <a href="#kamp/${encodeURIComponent(j.fane)}">kampen</a></span>` : ""}</span><span class="mng">${esc(j.tekst)}</span></li>`).join("")}</ul></div>` : ""}
      ${nagKort}
      ${r.spillere.length ? `<h2>🧬 Team DNA</h2><div class="card" style="max-width:560px">${dnaPlads([navn])}</div>` : ""}
      ${plakatBlok(navn)}
      ${holdLore(navn)}`;
  }

  // Sortering af holdlisten: tryk på en overskrift. Tal sorteres højeste først (# laveste først), tekst A-Å.
  // Tryk igen vender rækkefølgen. Lige værdier står i nummerorden. Kun på skærmen; print-rosteret er altid i nummerorden.
  // På mobil er overskrifterne skjult; dér sorterer menuen "Sortér efter" over listen (værdi = kolonne + retning).
  function sorterRoster(th, ønsket) {
    const række = th.parentNode, kol = [...række.children].indexOf(th), tb = th.closest("table").tBodies[0];
    const rows = [...tb.rows].filter((r) => r.cells.length > 1);
    if (rows.length < 2) return;
    const erTal = kol === 0 || th.classList.contains("num");
    const tekst = (r) => (r.cells[kol] ? r.cells[kol].textContent.trim() : "");
    const talAf = (r) => { const m = tekst(r).replace("−", "-").match(/-?\d+(?:[.,]\d+)?/); return m ? parseFloat(m[0].replace(",", ".")) : NaN; };
    const nr = (r) => parseFloat(r.cells[0].textContent) || 0;
    const standard = erTal && kol !== 0 ? "ned" : "op";
    const ret = ønsket || (th.dataset.ret ? (th.dataset.ret === "op" ? "ned" : "op") : standard);
    const menu = th.closest(".roster-wrap").previousElementSibling;
    if (menu && menu.classList.contains("roster-sorter")) { const v = menu.querySelector("select"); v.value = kol + "|" + ret; if (v.value !== kol + "|" + ret) v.value = ""; }
    [...række.children].forEach((x) => { delete x.dataset.ret; x.removeAttribute("aria-sort"); });
    th.dataset.ret = ret;
    th.setAttribute("aria-sort", ret === "op" ? "ascending" : "descending");
    const fortegn = ret === "op" ? 1 : -1;
    rows.sort((a, b) => {
      let d;
      if (erTal) {
        const x = talAf(a), y = talAf(b);
        if (isNaN(x) || isNaN(y)) d = isNaN(x) - isNaN(y); // tomme felter altid nederst
        else d = fortegn * (x - y);
      } else d = fortegn * tekst(a).localeCompare(tekst(b), "da");
      return d || nr(a) - nr(b);
    });
    rows.forEach((r) => tb.appendChild(r));
  }
  document.addEventListener("click", (e) => {
    const th = e.target.closest && e.target.closest("table.roster thead th");
    if (th) sorterRoster(th);
  });
  document.addEventListener("change", (e) => {
    const v = e.target.closest && e.target.closest(".roster-sorter select");
    if (!v || !v.value) return;
    const [kol, ret] = v.value.split("|");
    const th = v.closest(".roster-sorter").nextElementSibling.querySelectorAll("table.roster thead th")[+kol];
    if (th) sorterRoster(th, ret);
  });
  // Menuens valg: kolonnenummer i holdlisten + retning.
  const ROSTER_SORTER = [["0|op", "Nummer"], ["10|ned", "SPP (flest først)"], ["3|ned", "Værdi (højest først)"], ["11|ned", "Touchdowns"],
    ["12|ned", "Casualties"], ["13|ned", "MVP"], ["1|op", "Navn (A-Å)"], ["2|op", "Position"]];
  const rosterSorterMenu = () => `<label class="roster-sorter small">Sortér efter <select>${ROSTER_SORTER.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select></label>`;

  // Spillere med Miss Next Game i holdarket. Bruges i optakten og i Mit hold. Fejl giver null (så vises linjen ikke).
  // Hele holdlisten for et hold. Fejl giver null (så vises tallene ikke).
  function hentRoster(navn) {
    const fane = (C.ROSTER_FANE || {})[navn] || navn;
    return hent("hold", fane).then((r) => læsRoster(r, fane)).catch(() => null);
  }
  function sygeliste(navn) {
    const fane = (C.ROSTER_FANE || {})[navn] || navn;
    return hent("hold", fane).then((r) => læsRoster(r, fane).spillere.filter((s) => s && /^y/i.test(s.mng || "")).map((s) => (s.navn === "Runt" ? "Runt #" + s.nr : s.navn))).catch(() => null);
  }

  // ---------- Print: roster til bordet (#print/<hold>) ----------
  // Én A4-side på tværs pr. hold, sort på hvidt. De tomme felter følger kampskemaets rækkefølge (TD, Comp, Int, Foul, CAS, MVP),
  // så tallene er nemme at føre ind bagefter. Altid 16 rækker, så der er plads til journeymen og nye spillere.
  const tvK = (s) => { const n = tal(s); return n >= 10000 ? n / 1000 : n; }; // holdværdi i tusinder ("1575 TV" eller "1.575.000 GP")
  function printArk(navn, r, mod) {
    const sp = r.spillere.slice(0, 16);
    const skills = (s) => [s.skills && s.skills !== "None" ? esc(s.skills) : "", s.nye.length ? `<b>${s.nye.map(esc).join(", ")}</b>` : ""].filter(Boolean).join(", ");
    const skriv = '<td class="skriv"></td>'.repeat(6) + '<td class="skriv"></td>';
    const række = (s) => {
      const syg = /^y/i.test(s.mng || "");
      return `<tr${syg ? ' class="syg"' : ""}><td class="num">${esc(s.nr)}</td>
        <td><b>${esc(s.navn)}</b>${((x) => x ? `<br><span class="niv">${esc(x)}</span>` : "")([s.niveau && s.niveau !== "Rookie" ? s.niveau : "", syg ? "Misser kampen" : "", tal(s.nig) > 0 ? "Niggling ×" + s.nig : ""].filter(Boolean).join(" · "))}</td>
        <td>${esc(s.pos)}</td>${["MA", "ST", "AG", "PA", "AV"].map((k) => `<td class="num">${esc(s[k])}</td>`).join("")}
        <td class="skills">${skills(s)}</td>${værdiCelle(s)}<td class="num">${esc(s.spp)}</td>${skriv}</tr>`;
    };
    const tom = `<tr><td></td><td></td><td></td>${'<td></td>'.repeat(5)}<td></td><td></td><td></td>${skriv}</tr>`;
    const fakta = [["Holdværdi", r.tv ? kVis(tvK(r.tv)) : ""], ["Rerolls", r.rerolls], ["Apotek", r.apo === "1" ? "Ja" : r.apo === "0" ? "Nej" : r.apo],
      ["Dedicated fans", r.fans], ["Assistant coaches", r.assist], ["Cheerleaders", r.cheer], ["Treasury", r.treasury ? kVis(tal(r.treasury) / 1000) : ""]];
    return `<section class="papir">
      <div class="papir-top"><div><p class="papir-liga">${esc(liga)}</p><h2>${esc(navn)}</h2>
        <p class="papir-race">${esc([r.race, r.liga, r.regler].filter(Boolean).join(" · "))}</p></div>
        <div class="papir-mod">Modstander<span>${mod ? esc(mod) : ""}</span></div></div>
      <div class="papir-fakta">${fakta.map(([l, v]) => `<div><span>${l}</span><b>${esc(v || "–")}</b></div>`).join("")}</div>
      <table class="papir-tabel"><colgroup><col style="width:7mm"><col style="width:38mm"><col style="width:30mm">${'<col style="width:8mm">'.repeat(5)}
        <col style="width:62mm"><col style="width:14mm"><col style="width:10mm">${'<col style="width:9mm">'.repeat(6)}<col style="width:22mm"></colgroup>
        <thead><tr><th>#</th><th>Navn</th><th>Position</th><th>MA</th><th>ST</th><th>AG</th><th>PA</th><th>AV</th><th>Skills</th>
          <th>Værdi</th><th>SPP</th><th>TD</th><th>Comp</th><th>Int</th><th>Foul</th><th>CAS</th><th>MVP</th><th>Skade</th></tr></thead>
        <tbody>${sp.map(række).join("")}${tom.repeat(Math.max(0, 16 - sp.length))}</tbody></table>
      <div class="papir-bund"><div>Score<span></span>–<span></span></div><div>Winnings<span class="lang"></span></div>
        <div>Dedicated fans (+/−)<span></span></div><div>Noter<span class="lang"></span></div></div>
      <p class="papir-note">Fede skills = fra level-up. (Værdi i parentes) tæller ikke med i holdværdien, mens spilleren er skadet.</p>
    </section>`;
  }
  const printKnap = (tekst) => `<p class="ikke-print"><button class="knap print-knap" type="button">🖨 ${tekst}</button>
    <span class="small muted">Vælg A4 og liggende (landscape), hvis printeren spørger. Du kan også gemme som PDF.</span></p>`;
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest(".print-knap")) window.print(); });

  async function sidePrint(navn) {
    const tilbage = `<a class="tilbage ikke-print" href="#hold/${encodeURIComponent(navn)}">← Tilbage til ${esc(navn)}</a>`;
    if (!alleHold().includes(navn)) return `${tilbage}<h1>Ukendt hold</h1><p class="lead">Der er ikke noget hold i ligaen, der hedder »${esc(navn)}«.</p>`;
    const r = await hentRoster(navn);
    if (!r) return tilbage + fejlboks("Holdlisten kunne ikke hentes lige nu. Prøv igen om lidt.");
    return `${tilbage}<h1 class="ikke-print">Roster til bordet</h1>
      <p class="lead ikke-print">Én side med hele holdet og tomme felter til kampens tal. Tag den med til kampen, og før tallene ind i kampskemaet bagefter.</p>
      ${printKnap("Print roster")}<div class="papir-ramme">${printArk(navn, r)}</div>`;
  }

  // ---------- Kampkladde: pre-game udregner (#kampkladde/<A>/<B>) ----------
  // Holdværdierne er kommissærens egne tal fra holdarket (spillere med Miss Next Game tæller allerede 0 dér).
  // Priser og regler for inducements og Star Players står i regler2025.js (Blood Bowl 2025, Third Season), i tusinder.
  const R25 = () => window.REGLER2025 || { inducements: [], stjerner: [] };
  // Hvem må købe hvad, afgøres af holdtypen (race i holdarket), fx "Ogre" eller "Old World Alliance".
  const erHold = (r, liste) => !liste || liste.includes((r.race || "").trim());
  const inducementsFor = (r) => R25().inducements.filter((x) => erHold(r, x.hold)).map((x) => {
    const rabat = (x.rabat || []).find((y) => erHold(r, y.hold));
    return rabat ? { ...x, pris: rabat.pris, max: rabat.max ?? x.max } : x;
  });
  const stjernerFor = (r) => R25().stjerner.filter((x) => erHold(r, x.hold)).sort((a, b) => a.pris - b.pris || a.navn.localeCompare(b.navn));
  // Journeymen: har et hold under 11 spillere klar, fylder det op med journeymen (holdets linjemand) før inducements,
  // og de tæller med i holdværdien (2025). Low Cost Linemen (Ogre, Snotling): linjemænd tæller 0.
  function medJourneymen(r) {
    const klar = r.spillere.filter((s) => !/^y/i.test(s.mng || "")).length, n = Math.max(0, 11 - klar);
    const pris = /low cost linemen/i.test(r.regler || "") || ["Ogre", "Snotling"].includes((r.race || "").trim()) ? 0 : tal((r.linjemand || {}).pris) / 1000;
    return { n, pos: (r.linjemand || {}).pos || "Lineman", pris, tv: tvK(r.tv) + n * pris };
  }

  async function sideKampkladde(navn) {
    const hold = alleHold().filter((h) => !/^#/.test(h)).sort((a, b) => a.localeCompare(b, "da"));
    const [A, B] = (navn || "").split("/").map((x) => x.trim());
    const vælg = (id, valgt) => `<select id="${id}" class="kk-valg"><option value="">Vælg hold</option>${hold.map((h) => `<option${h === valgt ? " selected" : ""}>${esc(h)}</option>`).join("")}</select>`;
    const hoved = `<p class="kicker ikke-print">Til bordet</p><h1 class="ikke-print">Kampkladde</h1>
      <p class="lead ikke-print">Vælg de to hold. Kladden regner forskellen i holdværdi ud og viser, hvad underdoggen kan købe for.
        Print den, og tag den med til kampen: en side med tallene og en roster til hvert hold.</p>
      <div class="kk-vaelg ikke-print">${vælg("kk-a", A)}<span class="muted">mod</span>${vælg("kk-b", B)}</div>`;
    if (!A || !B || !hold.includes(A) || !hold.includes(B) || A === B) return hoved + (A && B && A === B ? '<p class="muted ikke-print">Vælg to forskellige hold.</p>' : "");
    const [ra, rb] = await Promise.all([hentRoster(A), hentRoster(B)]);
    if (!ra || !rb) return hoved + fejlboks("Holdlisterne kunne ikke hentes lige nu. Prøv igen om lidt.");
    const jA = medJourneymen(ra), jB = medJourneymen(rb);
    const tvA = jA.tv, tvB = jB.tv, kA = tal(ra.treasury) / 1000, kB = tal(rb.treasury) / 1000;
    const forskel = Math.abs(tvA - tvB), under = tvA < tvB ? A : tvB < tvA ? B : "";
    // 2025: favoritten bruger kun af sin treasury. Underdoggen får forskellen som petty cash og må lægge op til 50k til fra sin treasury.
    const petty = [under === A ? forskel : 0, under === B ? forskel : 0];
    const fraKasse = [!under ? 0 : under === A ? Math.min(50, kA) : kA, !under ? 0 : under === B ? Math.min(50, kB) : kB];
    const jTekst = (j) => j.n ? `inkl. ${j.n} journey${j.n === 1 ? "man" : "men"}${j.pris ? ` à ${kVis(j.pris)}` : " (tæller 0)"}` : "";
    const indA = inducementsFor(ra), indB = inducementsFor(rb), stA = stjernerFor(ra), stB = stjernerFor(rb);
    return hoved + `${printKnap("Print kampkladde")}
      <div class="papir-ramme"><section class="papir kk-forside">
        <div class="papir-top"><div><p class="papir-liga">${esc(liga)} · Kampkladde</p><h2>${esc(A)} <span class="kk-mod">mod</span> ${esc(B)}</h2></div></div>
        <table class="papir-tabel kk-tal"><thead><tr><th></th><th>${esc(A)}</th><th>${esc(B)}</th></tr></thead><tbody>
          <tr><td>Holdværdi (CTV)</td><td class="num">${kVis(tvA)}<br><span class="niv">${jTekst(jA)}</span></td><td class="num">${kVis(tvB)}<br><span class="niv">${jTekst(jB)}</span></td></tr>
          <tr><td>Treasury</td><td class="num">${kVis(kA)}</td><td class="num">${kVis(kB)}</td></tr>
          <tr><td>Petty cash</td><td class="num">${kVis(petty[0])}${under === A ? " + det, favoritten bruger" : ""}</td><td class="num">${kVis(petty[1])}${under === B ? " + det, favoritten bruger" : ""}</td></tr>
          <tr><td>Må bruge af treasury</td><td class="num">${kVis(fraKasse[0])}</td><td class="num">${kVis(fraKasse[1])}</td></tr>
          <tr><td>Brugt på inducements</td><td class="skriv"></td><td class="skriv"></td></tr></tbody></table>
        <p class="kk-forskel">${under ? `Forskel i holdværdi: <b>${kVis(forskel)}</b>. <b>${esc(under)}</b> er underdog.` : "Holdene har samme holdværdi. Ingen petty cash til nogen."}</p>
        <p class="papir-note">${esc(R25().budgetTekst || "")}</p>
        <div class="kk-lister">${[[A, indA, stA, petty[0] + fraKasse[0]], [B, indB, stB, petty[1] + fraKasse[1]]].map(([h, ind, st, max]) => `<div>
          <h3>${esc(h)}</h3>${ind.length ? `<table class="papir-tabel kk-ind"><colgroup><col style="width:58%"><col style="width:12%"><col style="width:10%"><col style="width:20%"></colgroup><thead><tr><th>Inducement</th><th>Pris</th><th>Max</th><th>Antal</th></tr></thead><tbody>
            ${ind.map((x) => `<tr><td>${esc(x.navn)}${x.note ? ` <span class="niv">(${esc(x.note.toLowerCase())})</span>` : ""}</td><td class="num">${kVis(x.pris)}</td><td class="num">${esc(x.max ?? "")}</td><td class="skriv"></td></tr>`).join("")}</tbody></table>` : ""}
          <p class="kk-stjerner"><b>Star Players${max > 0 ? ` inden for ${kVis(max)}` : ""}:</b> ${((l) => esc(l.slice(0, 12).map((x) => `${x.navn} ${kVis(x.pris)}`).join(", ") || "Ingen") + (l.length > 12 ? ` og ${l.length - 12} mere (se siden)` : ""))(st.filter((x) => x.pris <= max))}</p></div>`).join("")}</div>
      </section>${printArk(A, ra, B)}${printArk(B, rb, A)}</div>
      <h2 class="ikke-print">Star Players, holdene må købe</h2>
      <div class="grid-2 ikke-print">${[[A, stA], [B, stB]].map(([h, st]) => `<div class="card"><h3>${esc(h)}</h3>${st.length ? `<div class="tabel-wrap"><table><thead><tr><th>Navn</th><th class="num">Pris</th><th>MA ST AG PA AV</th><th>Skills</th></tr></thead><tbody>
        ${st.map((x) => `<tr><td><b>${esc(x.navn)}</b></td><td class="num">${kVis(x.pris)}</td><td style="white-space:nowrap">${esc(x.stats || "–")}</td><td class="small wrap-ok">${esc(x.skills)}${x.note ? `<br><span class="muted">${esc(x.note)}</span>` : ""}</td></tr>`).join("")}</tbody></table></div>` : '<p class="muted">Ingen.</p>'}</div>`).join("")}</div>`;
  }
  document.addEventListener("change", (e) => {
    if (!e.target.classList || !e.target.classList.contains("kk-valg")) return;
    const a = document.getElementById("kk-a").value, b = document.getElementById("kk-b").value;
    location.hash = "#kampkladde" + (a || b ? "/" + encodeURIComponent(a) + "/" + encodeURIComponent(b) : "");
  });

  const KAT = {
    "TOUCHDOWNS": "Touchdowns", "COMPLETIONS": "Completions", "INTERCEPTIONS": "Interceptions", "FOULS": "Fouls",
    "CASUALTIES": "Casualties", "MVP": "MVP", "TV INCREASE": "Stigning i holdværdi", "CASUALTIES BALANCE": "CAS-balance",
    "GENNEMSNITLIGE CASUALTIES PR. KAMP": "Casualties pr. kamp", "GENNEMSNITLIGE TOUCHDOWNS PR. KAMP": "Touchdowns pr. kamp"
  };
  // Arkets tal, sat op som resten af siden: "10,49%" -> "10,49 %" og "-3" -> "−3".
  const pænV = (v) => String(v).replace(/^-/, "−").replace(/(\d)%$/, "$1 %");
  function rangKort(kategorier, spillere) {
    return `<div class="grid">${kategorier.map((k) => {
      // Top 5 vises med det samme. Er der flere (uden nuller), ligger resten bag "Vis alle".
      const liste = k.liste.filter((e) => tal(e.v) !== 0);
      const linje = (e) => `<li><span>${spillere && e.nr ? `<span class="nr">#${esc(e.nr)}</span>` : ""}${spillere ? esc(e.navn) : holdLink(e.navn)}</span><span class="v">${esc(pænV(e.v))}</span></li>`;
      return `<div class="card"><h3>${esc(KAT[k.navn] || titel(k.navn))}</h3>
        ${liste.length ? `<ol class="top5">${liste.slice(0, 5).map(linje).join("")}</ol>`
          + (liste.length > 5 ? `<details class="flere"><summary class="small">Vis alle ${liste.length}</summary><ol class="top5">${liste.slice(5).map(linje).join("")}</ol></details>` : "")
          : '<p class="muted small" style="margin:0">Ingen endnu.</p>'}</div>`;
    }).join("")}</div>`;
  }
  // Pokalræset: de fem spillerpokaler fra regler.js (Præmier og titler) med top 3 fra kommissærens fane "Spiller ranglister".
  const POKALER = [
    { kat: "TOUCHDOWNS", navn: "Chimichangor-pokalen", hvad: "Flest touchdowns", ikon: "🏈" },
    { kat: "CASUALTIES", navn: "Razguhl-pokalen", hvad: "Flest casualties", ikon: "🩸" },
    { kat: "COMPLETIONS", navn: "Bradur VI-pokalen", hvad: "Flest completions", ikon: "🎯" },
    { kat: "MVP", navn: "MVP-pokalen", hvad: "Flest MVP'er", ikon: "⭐" },
    { kat: "FOULS", navn: "Foul-pokalen", hvad: "Flest vellykkede fouls", ikon: "🥾" }
  ];
  function pokalræs() {
    const kat = D.spillerrang.ok || [];
    const kort = POKALER.map((p) => {
      const k = kat.find((x) => x.navn === p.kat);
      const liste = (k ? k.liste : []).filter((e) => tal(e.v) > 0).sort((a, b) => tal(b.v) - tal(a.v));
      // Top 3, men står flere lige på 3.-pladsen, kommer de alle med (højst 6). Lige mange = samme medalje.
      const grænse = liste.length >= 3 ? tal(liste[2].v) : 0;
      const vist = liste.filter((e, i) => i < 3 || tal(e.v) === grænse).slice(0, 6);
      const plads = (e) => liste.findIndex((x) => tal(x.v) === tal(e.v));
      return `<div class="card pokal"><h3>${p.ikon} ${esc(p.navn)}</h3><p class="small muted" style="margin:0 0 6px">${esc(p.hvad)}</p>
        ${vist.length ? `<ol class="top5">${vist.map((e) => `<li><span>${["🥇", "🥈", "🥉"][plads(e)] || "🥉"} ${esc(e.navn)}</span><span class="v">${esc(e.v)}</span></li>`).join("")}</ol>`
          : '<p class="muted small" style="margin:0">Ingen endnu. Pokalen samler støv.</p>'}</div>`;
    }).join("");
    return `<h2>🏆 Pokalræset</h2><p class="small muted">Spillerpokalerne, der uddeles efter ligaen. Se alle præmier under <a href="#regler">Regler</a>.</p><div class="grid">${kort}</div>`;
  }
  function sideRanglister() {
    return `
      <p class="kicker">Helte og skurke</p>
      <h1>Ranglister</h1>
      ${D.spillerrang.ok ? pokalræs() : ""}
      <h2>Spillere</h2>${D.spillerrang.ok ? rangKort(D.spillerrang.ok, true) : fejlboks(D.spillerrang.fejl)}
      <h2>Hold</h2>${D.holdrang.ok ? rangKort(D.holdrang.ok, false) : fejlboks(D.holdrang.fejl)}
      <p class="small muted">Top 5 pr. kategori. Tryk på Vis alle for at se resten. Nuller vises ikke.</p>
      <h2>🧠 Ligaens skills</h2><div id="skillmeta"><p class="loading">Tæller skills på holdlisterne …</p></div>
      <div style="max-width:560px;margin-top:24px">${citatKort()}</div>`;
  }

  // ---------- Ligaens skills: optælling på tværs af alle holdlister (vises nederst på Ranglister) ----------
  // Hver spiller tæller én gang pr. skill. Parenteser ("Loner (4+)") og stavemåder ("Side Step"/"Sidestep") lægges sammen.
  const SKILL_ALIAS = { jugganaut: "juggernaut", stipball: "stripball", "striåpball": "stripball" }; // tastefejl set i holdarket
  const skillRen = (s) => s.replace(/\(.*?\)/g, "").replace(/\s+/g, " ").trim();
  // Forbedrede stats står blandt level-up-skills i arket ("MA +1", "STR +", "+1 AV"). De tælles som "+1 MA", "+1 ST" osv.
  const STAT_KORT = { STR: "ST", AGI: "AG" };
  const statNavn = (s) => { const m = /^(?:\+\s*\d?\s*)?(MA|ST|STR|AG|AGI|PA|AV)(?:\s*\+\s*\d?)?$/i.exec(s); return m && s.includes("+") ? "+1 " + (STAT_KORT[m[1].toUpperCase()] || m[1].toUpperCase()) : ""; };
  const skillNøgle = (s) => { const r = skillRen(s), k = r.toLowerCase().replace(/[^a-zæøå]/g, ""); return statNavn(r) || SKILL_ALIAS[k] || k; };
  const spNavn = (s) => (s.navn === "Runt" ? "Runt #" + s.nr : s.navn);
  const skillDel = (x) => String(x || "").split(",").map(skillRen).filter((s) => s && !/^none$/i.test(s)).map((s) => statNavn(s) || s);
  const spillerSkills = (s) => [...skillDel(s.skills), ...(s.nye || []).flatMap(skillDel)];
  const spillerStats = (s) => (s.nye || []).flatMap(skillDel).filter((x) => x.startsWith("+1 ")); // fx ["+1 ST"]
  // Pæn stavemåde for skills, coaches selv taster ved level-up ("Stripball", "Sure hands"). Ukendte vises, som de står i arket.
  const SKILL_NAVNE = {};
  ("Accurate,Arm Bar,Big Hand,Block,Brawler,Break Tackle,Cannoneer,Catch,Claws,Cloud Burster,Dauntless,Defensive,Dirty Player,"
    + "Disturbing Presence,Diving Catch,Diving Tackle,Dodge,Dump-off,Extra Arms,Eye Gouge,Fend,Foul Appearance,Frenzy,Fumblerooski,"
    + "Grab,Guard,Hail Mary Pass,Hatred,Horns,Iron Hard Skin,Juggernaut,Jump Up,Kick,Leader,Leap,Lone Fouler,Mighty Blow,Multiple Block,"
    + "Nerves of Steel,On the Ball,Pass,Pile Driver,Prehensile Tail,Pro,Put the Boot In,Quick Foul,Running Pass,Safe Pass,Shadowing,"
    + "Sidestep,Sneaky Git,Sprint,Stand Firm,Steady Footing,Strip Ball,Strong Arm,Sure Feet,Sure Hands,Tackle,Taunt,Tentacles,Thick Skull,"
    + "Two Heads,Very Long Legs,Wrestle").split(",").forEach((n) => { SKILL_NAVNE[skillNøgle(n)] = n; });
  let skillVisning = "alle", skillVisAlle = false, skillData = null;
  async function skillOptælling() {
    const hold = alleHold().filter((h) => !/^#/.test(h));
    const rostre = await Promise.all(hold.map((n) => {
      const fane = (C.ROSTER_FANE || {})[n] || n;
      return hent("hold", fane).then((r) => ({ hold: n, spillere: læsRoster(r, fane).spillere })).catch(() => ({ hold: n, fejl: true }));
    }));
    const skills = {}, stjerner = [];
    let spillere = 0;
    rostre.filter((r) => !r.fejl).forEach((r) => r.spillere.forEach((s) => {
      spillere++;
      spillerStats(s).forEach((st) => stjerner.push({ navn: spNavn(s), hold: r.hold, pos: s.pos, st, nu: s[st.slice(3)] || "" }));
      const medfødt = skillDel(s.skills), nye = (s.nye || []).flatMap(skillDel);
      const nyeNøgler = new Set(nye.map(skillNøgle));
      const set = new Set();
      // Medfødte først, så navnet vises med den officielle stavemåde, når skillen findes på en position.
      [...medfødt, ...nye].forEach((navn) => {
        const k = skillNøgle(navn);
        if (!k || set.has(k)) return;
        set.add(k);
        const x = skills[k] || (skills[k] = { navn: SKILL_NAVNE[k] || navn, alle: 0, nye: 0, hold: {}, holdNye: {} });
        x.alle++; x.hold[r.hold] = (x.hold[r.hold] || 0) + 1;
        if (nyeNøgler.has(k)) { x.nye++; x.holdNye[r.hold] = (x.holdNye[r.hold] || 0) + 1; }
      });
    }));
    return { skills: Object.values(skills), spillere, stjerner, mangler: rostre.filter((r) => r.fejl).map((r) => r.hold) };
  }
  function skillTegn() {
    const el = document.getElementById("skillmeta"), m = skillData;
    if (!el || !m) return;
    if (!m.spillere) { el.innerHTML = fejlboks("Holdlisterne kunne ikke hentes, så der er ingen skills at tælle."); return; }
    const kunNye = skillVisning === "nye";
    const n = (x) => (kunNye ? x.nye : x.alle), pr = (x) => (kunNye ? x.holdNye : x.hold);
    const liste = m.skills.filter((x) => n(x) > 0).sort((a, b) => n(b) - n(a) || a.navn.localeCompare(b.navn, "da"));
    const andel = (v) => { const p = Math.round(v * 100 / m.spillere); return (p < 1 ? "under 1" : p) + " %"; };
    const flest = (x) => {
      const e = Object.entries(pr(x)), top = Math.max(...e.map((y) => y[1])), l = e.filter((y) => y[1] === top).map((y) => y[0]);
      return l.length === 1 ? `${holdLink(l[0])} <span class="muted">(${top})</span>`
        : l.length === 2 ? `${holdLink(l[0])} og ${holdLink(l[1])} <span class="muted">(${top} hver)</span>`
        : `<span class="muted">${l.length} hold med ${top} hver</span>`;
    };
    const række = (x) => `<tr><td><b>${esc(x.navn)}</b></td><td class="num">${n(x)}</td>${kunNye ? "" : `<td class="num kun-bred">${andel(x.alle)}</td>
      <td class="num">${x.nye ? `<span class="ny">${x.nye}</span>` : '<span class="muted">0</span>'}</td>`}<td class="num kun-bred">${Object.keys(pr(x)).length}</td><td>${flest(x)}</td></tr>`;
    const TOP = 12, vist = skillVisAlle ? liste : liste.slice(0, TOP);
    const knap = (id, tekst) => `<button type="button" class="knap pf${skillVisning === id ? " on" : ""}" data-sv="${id}">${tekst}</button>`;
    el.innerHTML = `<p class="small muted">${kunNye ? "De skills, spillerne har fået ved level-up. Det er her, man ser, hvad ligaen satser på."
        : `Sådan er ligaens ${m.spillere} spillere skruet sammen. Tallet i guld viser, hvor mange der har fået skillen ved level-up.`}</p>
      <p style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px">${knap("alle", "Alle skills")}${knap("nye", "Kun fra level-up")}</p>
      ${liste.length ? `<div class="tabel-wrap"><table class="skilltabel"><thead><tr><th>Skill</th><th class="num">Spillere</th>${kunNye ? "" : '<th class="num kun-bred">Andel</th><th class="num">Level-up</th>'}
        <th class="num kun-bred">Hold</th><th>Flest hos</th></tr></thead><tbody>${vist.map(række).join("")}</tbody></table></div>
        ${liste.length > TOP && !skillVisAlle ? `<p style="margin:12px 0 0"><button type="button" class="knap pf" id="skill-flere">Vis alle ${liste.length}</button></p>` : ""}`
        : '<p class="muted">Ingen spillere har fået en skill ved level-up endnu.</p>'}
      <p class="small muted">Hver spiller tæller én gang pr. skill. Forbedrede stats står som +1 MA, +1 ST og så videre.${m.mangler.length
        ? ` ${m.mangler.length === 1 ? "Holdlisten" : "Holdlisterne"} for ${esc(listeTekst(m.mangler))} kunne ikke hentes og er ikke talt med.` : ""}</p>
      ${m.stjerner.length ? `<div class="card" style="max-width:560px;margin-top:16px"><h3>🎯 Ligaens mest eftersøgte</h3>
        <p class="small muted" style="margin:0 0 6px">${esc((H.eftersoegte || {}).kort || "Spillere med forbedrede stats.")}</p>
        <ul class="top5">${m.stjerner.map((x) => `<li><span><b>${esc(x.navn)}</b> ${holdLink(x.hold)} <span class="muted small">${esc(x.pos)}</span></span>
          <span class="v">${esc(x.st)}${x.nu ? ` <span class="muted small">nu ${esc(x.nu)}</span>` : ""}</span></li>`).join("")}</ul></div>` : ""}`;
    el.querySelectorAll("[data-sv]").forEach((b) => { b.onclick = () => { skillVisning = b.dataset.sv; skillVisAlle = false; skillTegn(); }; });
    const flere = document.getElementById("skill-flere");
    if (flere) flere.onclick = () => { skillVisAlle = true; skillTegn(); };
  }
  async function skillKlar() {
    if (!document.getElementById("skillmeta")) return;
    if (skillData) skillTegn(); // vis de sidst talte tal med det samme; friske tal tegnes ovenpå
    skillData = await skillOptælling();
    skillTegn();
  }

  // Ingen datoer fra den virkelige verden på siden: alt vises i Warhammers Imperial Calendar.
  // Rigtig dato -> samme dag i den tilsvarende Imperial-måned, år + 500. Fx 4. nov. 2026 = 4. Ulriczeit 2526 IC.
  const IC_MÅNEDER = ["Nachexen", "Jahrdrung", "Pflugzeit", "Sigmarzeit", "Sommerzeit", "Vorgeheim",
    "Nachgeheim", "Erntezeit", "Brauzeit", "Kaldezeit", "Ulriczeit", "Vorhexen"];
  const bbDato = (d) => `${d.getDate()}. ${IC_MÅNEDER[d.getMonth()]} ${d.getFullYear() + 500} IC`;

  // Datoer som Mikkel skriver dem: 2026-11-05, 5-11-2026, 5.11.2026 eller 5/11/26 (dag først).
  function læsDato(s) {
    s = (s || "").trim();
    let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return new Date(+m[1], m[2] - 1, +m[3]);
    m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})/);
    if (m) return new Date(+m[3] < 100 ? 2000 + +m[3] : +m[3], m[2] - 1, +m[1]);
    return null;
  }
  // Nyheder fra én kilde: kræver kolonnerne Dato, Overskrift, Tekst (store/små bogstaver er ligegyldige).
  // Hvis fanen ikke findes, sender Google den første fane; den har ingen "Overskrift" og giver derfor ingen nyheder.
  function læsNyheder(rows, kilde) {
    if (!rows || !rows.length) return [];
    const h = rows.findIndex((r) => r.some((c) => /^(overskrift|titel)$/i.test(c)));
    if (h < 0) return [];
    const hr = rows[h].map((x) => x.toLowerCase());
    const i = (...n) => hr.findIndex((x) => n.includes(x));
    const iD = i("dato"), iO = i("overskrift", "titel"), iT = i("tekst", "nyhed"), iB = i("billeder", "billede"), iP = i("type"), iL = i("link");
    return rows.slice(h + 1).filter((r) => r[iO]).map((r) => {
      const dt = iD >= 0 ? læsDato(r[iD]) : null;
      // Billeder (kun i sidens egen nyheder.csv): stier adskilt med semikolon, fx "kampplakater/a.webp;kampplakater/b.webp".
      const billeder = kilde === "redaktion" && iB >= 0 ? String(r[iB] || "").split(";").map((x) => x.trim()).filter((x) => /^[\w\-./]+\.(webp|jpg|jpeg|png)$/i.test(x)) : [];
      // Link (kun nyheder.csv): "#side|Knaptekst". Kun interne links, altså dem der begynder med #.
      const lk = kilde === "redaktion" && iL >= 0 ? String(r[iL] || "").split("|").map((x) => x.trim()) : [];
      return { dato: dt, datoTekst: iD >= 0 ? r[iD] : "", overskrift: r[iO], tekst: iT >= 0 ? r[iT] : "", kilde, billeder,
        link: /^#[\w\-/%.]+$/.test(lk[0] || "") ? { href: lk[0], tekst: lk[1] || "Læs mere" } : null,
        // type "patch" (kun nyheder.csv): patchnotes. De står nederst på Nyheder-siden og kommer aldrig på forsiden.
        patch: kilde === "redaktion" && iP >= 0 && /^patch/i.test(String(r[iP] || "").trim()) };
    });
  }
  function nyheder() {
    const alle = [
      ...læsNyheder(D.nyhedsfane && D.nyhedsfane.ok, "kommissaer"),
      ...læsNyheder(D.nyheder && D.nyheder.ok, "redaktion")
    ];
    return alle.sort((a, b) => (b.dato ? b.dato.getTime() : 0) - (a.dato ? a.dato.getTime() : 0));
  }
  function nyhedKort(n) {
    const dato = n.dato && !isNaN(n.dato) ? bbDato(n.dato) : n.datoTekst;
    return `<article class="card nyhed"><div class="dato">${esc(dato)} · ${n.kilde === "kommissaer" ? `Kommissær ${esc(C.KOMMISSAER || "")} skriver` : "Redaktionen"}</div><h3>${esc(n.overskrift)}</h3><p>${esc(n.tekst)}</p>${n.link ? `<p class="nyhed-link"><a class="knap" href="${esc(n.link.href)}">${esc(n.link.tekst)} →</a></p>` : ""}${(n.billeder || []).length ? `<div class="nyhed-billeder">${n.billeder.map((b) =>
      `<a href="${esc(b)}" target="_blank" rel="noopener" title="Se plakaten i fuld størrelse"><img src="${esc(b)}" alt="Plakat" loading="lazy"></a>`).join("")}</div>` : ""}</article>`;
  }
  function sideNyheder() {
    const alle = nyheder();
    const liste = alle.filter((n) => !n.patch), patch = alle.filter((n) => n.patch);
    const s = D.stilling.ok;
    return `
      <p class="kicker">Fra kommissærens skrivebord</p>
      <h1>Nyheder og regler</h1>
      ${liste.length ? liste.map(nyhedKort).join("") : '<p class="muted">Ingen nyheder endnu.</p>'}
      <h2>Pointregler</h2>
      <div class="card">${s && s.regler ? esc(s.regler) : '<span class="muted">Kunne ikke hente reglerne fra arket.</span>'}</div>
      ${patch.length ? `<h2>Patchnotes</h2><p class="small muted">Hvad der er ændret på siden.</p>${patch.map((n) =>
        `<details class="card nyhed patch"><summary><span class="dato">${esc(n.dato && !isNaN(n.dato) ? bbDato(n.dato) : n.datoTekst)}</span> · <b>${esc(n.overskrift)}</b></summary><p>${esc(n.tekst)}</p></details>`).join("")}` : ""}`;
  }

  // ---------- Presse og holdlore (indholdet står i presse.js) ----------
  const LORE = window.LORE || {};
  let PRESSE = (window.PRESSE || []).slice().sort((a, b) => (b.dato || "").localeCompare(a.dato || ""));

  // Tekst fra coachens formular -> replikker. Regler (står også i coach-beskeden i pressechef/FORMULAR.md):
  //   "NAVN: tekst"           -> replik (navnet højst 4 ord, ikke et klokkeslæt)
  //   linje i anførselstegn  -> mellemoverskrift (også linjer der starter med en emoji)
  //   linje i (parentes)     -> regi
  //   andre linjer           -> fortsættelse af replikken ovenover, ellers et almindeligt afsnit
  const pæntNavn = (n) => (n === n.toUpperCase() && /\p{Lu}/u.test(n) ? n.toLowerCase().replace(/(^|\s)\S/g, (m) => m.toUpperCase()) : n);
  // Fjerner Markdown, som ChatGPT og lignende tager med, når man bruger deres kopiknap.
  // Giver { tekst, overskrift } — overskrift = true for "## Titel" og linjer, der kun er **fed tekst**.
  function rensMarkdown(l) {
    let overskrift = false;
    const h = l.match(/^#{1,6}\s+(.+?)\s*#*$/);
    if (h) { l = h[1]; overskrift = true; }
    if (/^(\*\*|__)[^*_]+(\*\*|__)$/.test(l) && !/:/.test(l.slice(0, -2))) overskrift = true;
    l = l.replace(/^>\s?/, "")                                   // citat-markering
      .replace(/^[-*+]\s+/, "• ")                                // punktopstilling
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")                   // [tekst](link)
      .replace(/(\*\*|__)(.+?)\1/g, "$2")                      // **fed**
      .replace(/(^|[\s(])[*_]([^*_\s][^*_]*?)[*_](?=[\s).,!?:;]|$)/g, "$1$2") // *kursiv*
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\*\*/g, "");
    return { tekst: l.trim(), overskrift };
  }
  function tekstTilReplikker(t) {
    const ud = [];
    let cur = null;
    const emoji = /^[\u{1F000}-\u{1FFFF}\u2600-\u27BF\u2B50\uFE0F\s]+/u;
    for (let l of String(t || "").split(/\n/)) {
      l = l.trim();
      if (!l || /^([-*_]\s*){3,}$/.test(l)) continue; // tomme linjer og skillestreger (---)
      const md = rensMarkdown(l);
      l = md.tekst;
      if (!l) continue;
      if (md.overskrift) { ud.push({ afsnit: l.replace(emoji, "").trim() || l }); cur = null; continue; }
      const m = l.match(/^([^:]{1,40}):\s*(.+)$/);
      const navn = m ? m[1].trim() : "";
      if (m && navn.split(/\s+/).length <= 4 && /^\p{L}/u.test(navn) && !/\d$/.test(navn)) {
        cur = { hvem: pæntNavn(navn), tekst: m[2].trim() };
        ud.push(cur);
      } else if (emoji.test(l) || /^[“"«»].+[”"«»]$/.test(l)) {
        ud.push({ afsnit: l.replace(emoji, "").trim() }); cur = null;
      } else if (/^\(.+\)$/.test(l)) {
        ud.push({ scene: l.slice(1, -1).trim() });
      } else if (cur) {
        cur.tekst += "\n" + l;
      } else {
        ud.push({ p: l });
      }
    }
    return ud;
  }
  // Formularens tidsstempel: "6/11/2026 14.03.22" (dansk) eller "11/6/2026 14:03:22" (amerikansk). Et indlæg kan
  // aldrig være fra fremtiden, så den læsning, der ikke ligger i fremtiden, vinder.
  function formularDato(s) {
    s = String(s || "").trim();
    if (/^\d{4}-/.test(s)) return s.slice(0, 10);
    const m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:\s+\d{1,2}([:.]))?/);
    if (!m) return s;
    const iso = (y, mo, d) => `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const dk = iso(m[3], m[2], m[1]), us = iso(m[3], m[1], m[2]);
    const imorgen = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
    const gyldig = (d) => +d.slice(5, 7) <= 12 && d <= imorgen;
    const først = m[4] === ":" ? [us, dk] : [dk, us];
    return først.find(gyldig) || først[0];
  }
  // Billede fra formularen: et Google Drive-upload (deles offentligt af pressechef/OpretFormular.gs) eller et link.
  function billedUrl(s) {
    const u = String(s || "").split(/[,\s]+/)[0];
    const id = (u.match(/drive\.google\.com\/.*?(?:[?&]id=|\/d\/)([\w-]{20,})/) || [])[1];
    if (id) return `https://drive.google.com/thumbnail?id=${id}&sz=w1600`;
    return /^https:\/\//.test(u) ? u : "";
  }
  const kortCitat = (s) => (s.length > 160 ? s.slice(0, 157).replace(/\s+\S*$/, "") + " …" : s);
  // Indlæg om noget generelt (Michael 8. dec.): på #indsend kan man vælge "Hele ligaen" som hold. Det gemmes som dette holdnavn,
  // som ikke er et rigtigt hold, så det får ingen holdlink, plakat eller pressebonus.
  const HELE_LIGAEN = "Hele ligaen";
  // Uden navn: et rygte er anonymt (holdet er tit det hold, rygtet handler om, ikke afsenderens eget).
  const indsendtAf = (navn, hold, type) => navn ? `Indsendt af ${navn}` : type === "Rygte" ? "Indsendt af en anonym kilde"
    : hold === HELE_LIGAEN ? "Indsendt af en coach" : "Indsendt af holdets coach";
  // Indlæg fra indsend-siden: { id, dato, hold, type, overskrift, tekst, navn, billede, skjult }.
  function læsWebPresse(liste) {
    return (Array.isArray(liste) ? liste : []).filter((p) => p && p.id).map((p) => {
      if (p.skjult) return { id: p.id, skjult: true };
      const replikker = tekstTilReplikker(p.tekst);
      const første = replikker.find((x) => x.hvem || x.p);
      return {
        id: p.id, skjult: false, hold: p.hold, dato: p.dato, titel: p.overskrift, kamp: p.kamp || "",
        undertitel: p.type || "Pressemeddelelse", indsendt: indsendtAf(p.navn, p.hold, p.type), replikker,
        forside: p.billede ? `/api/presse/billede/${encodeURIComponent(p.id)}` : "",
        citat: første ? { hvem: første.hvem || p.hold, tekst: kortCitat((første.tekst || første.p).split("\n")[0]) } : null
      };
    });
  }
  function læsPressemail(rows) {
    if (!rows || !rows.length) return [];
    const h = rows.findIndex((r) => r.some((x) => /^overskrift/i.test(x)) && r.some((x) => /^hold$/i.test(x.trim())));
    if (h < 0) return [];
    const kol = (re) => rows[h].findIndex((x) => re.test(String(x).trim()));
    const k = { id: kol(/^id$/i), dato: kol(/^(dato|timestamp|tidsstempel)$/i), hold: kol(/^hold$/i), type: kol(/^type/i),
      titel: kol(/^overskrift/i), tekst: kol(/^tekst/i), navn: kol(/^(dit navn|navn|coach)/i), skjul: kol(/^skjul/i),
      billede: kol(/^billede/i) };
    const v = (r, i) => (i >= 0 ? String(r[i] || "").trim() : "");
    const kort = (s) => (s.length > 160 ? s.slice(0, 157).replace(/\s+\S*$/, "") + " …" : s);
    return rows.slice(h + 1).map((r, i) => ({ r, i })).filter(({ r }) => v(r, k.hold) && v(r, k.titel)).map(({ r, i }) => {
      const replikker = tekstTilReplikker(v(r, k.tekst));
      const første = replikker.find((x) => x.hvem || x.p);
      const navn = v(r, k.navn);
      return {
        // Fast id ud fra tidsstemplet, så Claudes pæne udgave i presse.js kan genkende indlægget.
        id: "coach-" + (v(r, k.id) || v(r, k.dato).replace(/\D/g, "") || String(i + 1)).replace(/[^\w-]/g, ""),
        skjult: !!v(r, k.skjul),
        hold: v(r, k.hold), dato: formularDato(v(r, k.dato)), titel: v(r, k.titel),
        undertitel: v(r, k.type) || "Pressemeddelelse", indsendt: indsendtAf(navn, v(r, k.hold), v(r, k.type)), replikker,
        forside: billedUrl(v(r, k.billede)),
        citat: første ? { hvem: første.hvem || v(r, k.hold), tekst: kort((første.tekst || første.p).split("\n")[0]) } : null
      };
    });
  }
  const pkDato = (pk) => { const d = læsDato(pk.dato); return d ? bbDato(d) : pk.dato || ""; };

  // Faste skribenter med ansigt (humor.js -> figurer), fx Rygte Rasmus.
  const FIGURER = H.figurer || {};
  const figur = (navn) => FIGURER[navn] || (erGunnar(navn) ? FIGURER[H.pressechef.navn] : undefined);
  const figurBillede = (navn, kl) => figur(navn) ? `<img class="figur ${kl || ""}" src="${esc(figur(navn).lille)}" alt="" loading="lazy" title="${esc(navn)}${figur(navn).titel ? ", " + esc(figur(navn).titel) : ""}">` : "";
  const bylineFigur = (pk) => { const n = String(pk.indsendt || "").replace(/^Indsendt af\s+/, ""); return FIGURER[n] ? n : ""; };
  // Skribentens portræt og titel under overskriften. Tryk på portrættet for at se hele billedet.
  function forfatterBlok(pk) {
    const n = bylineFigur(pk), f = FIGURER[n];
    return f ? `<p class="forfatter"><a href="${esc(f.billede)}" target="_blank" rel="noopener">${figurBillede(n, "figur-stor")}</a>
      <span><b>${esc(n)}</b><br><span class="small muted">${esc(f.titel || "")}</span></span></p>` : "";
  }
  function pkLinjer(pk) {
    const set = new Set();
    const coachNavn = pk.coach || (LORE[pk.hold] || {}).coach;
    return pk.replikker.map((r) => {
      if (r.afsnit) return `<h3 class="pk-afsnit">${esc(r.afsnit)}</h3>`;
      if (r.p) return `<p class="pk-p">${esc(r.p)}</p>`;
      if (r.scene) return `<p class="scene">${esc(r.scene)}</p>`;
      const rolle = r.rolle && !set.has(r.hvem) ? ` <span class="rolle">${esc(r.rolle)}</span>` : "";
      // Artikler med "kortnavne" (fx studiet) viser det korte navn, når taleren har været præsenteret én gang.
      const visNavn = set.has(r.hvem) && (pk.kortnavne || {})[r.hvem] ? pk.kortnavne[r.hvem] : r.hvem;
      set.add(r.hvem);
      if (rolle && pk.kompakt) set.add("#" + r.hvem); // kompakt: vis ikke figurens titel igen ved næste replik
      const kl = erGunnar(r.hvem) ? " formand" : r.hvem === coachNavn ? " coach" : "";
      return `<div class="replik${kl}"><div class="taler">${figurBillede(r.hvem)}${esc(visNavn)}${rolle || (figur(r.hvem) && !set.has("#" + r.hvem) && set.add("#" + r.hvem) ? ` <span class="rolle">${esc(figur(r.hvem).titel || "")}</span>` : "")}${r.note ? ` <span class="note">(${esc(r.note)})</span>` : ""}</div>
        ${String(r.tekst || "").split("\n").map((t) => `<p>${esc(t)}</p>`).join("")}</div>`;
    }).join("");
  }
  // "Mød værterne": portræt, titel og en kort præsentation af hver figur. Tryk på portrættet for at se hele billedet.
  function værterBoks(pk) {
    const v = (pk.vaerter || []).filter((n) => FIGURER[n]);
    if (!v.length) return "";
    return `<section class="vaerter"><h3>Mød værterne</h3><div class="vaerter-grid">${v.map((n) => {
      const f = FIGURER[n];
      return `<div class="vaert"><a href="${esc(f.billede)}" target="_blank" rel="noopener" title="Se hele portrættet"><img src="${esc(f.lille)}" alt="${esc(n)}" loading="lazy"></a>
        <div><b>${esc(n)}</b><br><span class="small muted">${esc(f.titel || "")}</span>${f.om ? `<p>${esc(f.om)}</p>` : ""}</div></div>`;
    }).join("")}</div></section>`;
  }
  function pressekonference(pk) {
    const linjer = pkLinjer(pk);
    return `<article class="card pk${pk.kompakt ? " pk-kompakt" : ""}" id="pk-${esc(pk.id)}">
      <p class="kicker">${esc(pk.undertitel || "Pressekonference")} · ${esc(pkDato(pk))}</p>
      <h2 class="pk-titel">${esc(pk.titel)}</h2>
      <p class="small muted">${alleHold().includes(pk.hold) ? `${holdLink(pk.hold)} ${chip(puljeAf[pk.hold])}` : esc(pk.hold)}${pk.sted ? ` · ${esc(pk.sted)}` : ""}${pk.indsendt && !bylineFigur(pk) ? ` · ${esc(pk.indsendt)}` : ""}</p>
      ${forfatterBlok(pk)}
      ${værterBoks(pk)}
      ${pk.forside ? `<a href="${esc(pk.forside)}" target="_blank" rel="noopener"><img class="pk-forside" src="${esc(pk.forside)}" alt="Forside til ${esc(pk.titel)}"></a>` : ""}
      <div class="pk-tekst">${linjer}</div></article>`;
  }

  function pkTeaser(pk) {
    return pk ? `<a class="card pk-teaser" href="#presse/${encodeURIComponent(pk.id)}">
      <p class="kicker">${esc(pk.undertitel || "Pressekonference")} · ${esc(pk.hold)}</p>
      <h3>${esc(pk.titel)}</h3>
      ${pk.citat ? `<blockquote>»${esc(pk.citat.tekst)}«</blockquote><div class="small muted">${esc(pk.citat.hvem)}</div>` : ""}
      <p class="small" style="margin:10px 0 0">Læs det hele →</p></a>` : "";
  }

  // Én linje i presse-oversigten: plakat, type og dato, overskrift, hold og et kort citat. Klik åbner artiklen.
  const forsideLille = (pk) => !pk.forside ? "" : /^forsider\//.test(pk.forside) ? pk.forside.replace(/\.jpg$/i, "-lille.jpg")
    : pk.forside.replace(/sz=w1600$/, "sz=w400");
  function pkLinje(pk) {
    const img = forsideLille(pk) || plakatSti(pk.hold, true);
    return `<a class="card pk-linje" href="#presse/${encodeURIComponent(pk.id)}">
      ${img ? `<img src="${img}" alt="" loading="lazy">` : '<div class="pk-linje-tom">📰</div>'}
      <div>
        <p class="kicker">${esc(pk.undertitel || "Pressekonference")} · ${esc(pkDato(pk))}</p>
        <h3>${esc(pk.titel)}</h3>
        <p class="small muted">${esc(pk.hold)}${bylineFigur(pk) ? ` · ${figurBillede(bylineFigur(pk), "figur-byline")}${esc(bylineFigur(pk))}` : ""}</p>
        ${pk.citat ? `<p class="pk-linje-citat">»${esc(pk.citat.tekst)}«</p>` : ""}
      </div></a>`;
  }

  function sidePresse(id) {
    const valgt = id ? PRESSE.find((p) => p.id === id) : null;
    const tilbage = '<p><a href="#presse">← Alle artikler fra pressetribunen</a></p>';
    if (valgt) return `
      <p class="kicker">Pressetribunen</p>
      ${tilbage}
      ${(() => {
        const o = /^svar:/.test(valgt.kamp || "") ? PRESSE.find((p) => p.id === valgt.kamp.slice(5)) : null;
        return o ? `<p class="small">↩️ Genmæle til <a href="#presse/${encodeURIComponent(o.id)}">»${esc(bareTitel(o.titel))}«</a> <span class="muted">(${esc(o.hold)})</span></p>` : "";
      })()}
      ${pressekonference(valgt)}
      ${fraSpike(valgt) && faneAfSpike(valgt) ? treSpørgsmålBoks(faneAfSpike(valgt)) : ""}
      ${genmæleBoks(valgt)}
      ${tilbage}`;
    return `
      <p class="kicker">Pressetribunen</p>
      <h1>Presse</h1>
      <p class="lead">Pressekonferencer, kampreferater og interviews fra ligaens hold. Tryk på en overskrift for at læse.</p>
      ${C.PRESSE_FORMULAR ? `<p><a class="knap" style="display:inline-block;text-decoration:none" href="${esc(C.PRESSE_FORMULAR)}"${/^#/.test(C.PRESSE_FORMULAR) ? "" : ' target="_blank" rel="noopener"'}>✍️ Indsend til pressetribunen</a> <a class="knap knap-link" href="#power">📊 Gunnars power ranking</a>${UR ? ` <a class="knap knap-link" href="#indsend/rygte">🐀 ${esc(UR.tip)}</a>` : ""}</p>` : ""}
      ${presseOversigt()}
      ${efterlysning()}
      <div class="grid" style="margin-top:16px">${ugensSpørgsmålKort()}${optaktKort()}</div>
      <h2>Mere fra tribunen</h2>
      <div class="grid">${tribuneKort().join("")}</div>
      <p class="small muted">Satire. Skrevet af holdenes coaches eller ud fra deres indlæg.</p>`;
  }

  // Artikellisten på Presse: filter på type og kun de 10 nyeste, til man beder om resten. Valget huskes, mens siden er åben.
  let presseType = "", presseAlle = false;
  function presseOversigt() {
    const alle = presseListe();
    if (!alle.length) return '<p class="muted">Ingen artikler endnu.</p>';
    const typer = [...new Set(alle.map((p) => p.type).filter(Boolean))];
    if (!typer.includes(presseType)) presseType = "";
    const valgt = presseType ? alle.filter((p) => p.type === presseType) : alle;
    const vist = presseAlle ? valgt : valgt.slice(0, 10);
    const knap = (t, lbl) => `<button type="button" class="knap pf${presseType === t ? " on" : ""}" data-pf="${esc(t)}">${esc(lbl)}</button>`;
    return `<div class="presse-filter">${knap("", "Alle")}${typer.map((t) => knap(t, t)).join("")}</div>
      <div class="pk-liste">${vist.map(pkLinje).join("")}</div>
      ${valgt.length > vist.length ? `<p><button type="button" class="knap" id="presse-flere">Vis alle ${valgt.length}</button></p>` : ""}`;
  }
  function presseKlar() {
    const igen = () => { const y = window.scrollY; vis().then(() => window.scrollTo(0, y)); };
    $main.querySelectorAll(".pf").forEach((b) => { b.onclick = () => { presseType = b.dataset.pf; presseAlle = false; igen(); }; });
    const flere = document.getElementById("presse-flere");
    if (flere) flere.onclick = () => { presseAlle = true; igen(); };
  }

  function holdLore(navn) {
    const egne = (H.holdCitater || []).filter((c) => c.hold === navn);
    const kort = [nævntKort(navn), ugensRygteKort(navn), stilleHold().includes(navn) ? ingenKommentarKort(navn) : "",
      EF && navn === EF.hold ? pressechefKort(tilfældig(EF.linjer)) : "", egne.length ? holdCitatKort(tilfældig(egne)) : ""].filter(Boolean);
    return (kort.length ? `<div class="grid-2" style="margin-bottom:16px">${kort.join("")}</div>` : "") + holdLoreIndhold(navn);
  }
  function holdLoreIndhold(navn) {
    const L = LORE[navn];
    const pk = presseListe().filter((p) => p.hold === navn);
    if (!L) return pk.length ? `<h2>Presse</h2><div class="grid">${pk.map(pkTeaser).join("")}</div>` : "";
    return `
      <h2>Om holdet</h2>
      <div class="fakta">
        ${L.coach ? `<div class="card"><div class="lbl">Coach</div><div class="val">${esc(L.coach)}</div></div>` : ""}
        ${L.hjemmebane ? `<div class="card"><div class="lbl">Hjemmebane</div><div class="val">${esc(L.hjemmebane)}</div></div>` : ""}
      </div>
      ${L.motto ? `<div class="card motto"><div class="lbl">Klubbens motto</div><div class="motto-tekst">${esc(L.motto)}</div>
        ${L.mottoDa ? `<div class="small muted">${esc(L.mottoDa)}</div>` : ""}</div>` : ""}
      <div class="grid" style="margin-top:16px">${(L.afsnit || []).map((a) => `<div class="card"><h3>${esc(a.titel)}</h3><p style="margin:0">${esc(a.tekst)}</p></div>`).join("")}
        ${L.spillebog ? `<div class="card"><h3>Den officielle spillebog</h3><ol class="spillebog">${L.spillebog.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
          <p class="small muted" style="margin:8px 0 0">Komplet. Der findes ingen side 2.</p></div>` : ""}
        ${L.ottoCitater && L.coach ? `<figure class="card citat"><p class="kicker">Coachen siger</p><blockquote>»${esc(tilfældig(L.ottoCitater))}«</blockquote><figcaption>${esc(L.coach)}</figcaption></figure>` : ""}
      </div>
      ${pk.length ? `<h2>Presse</h2><div class="grid">${pk.map(pkTeaser).join("")}</div>` : ""}`;
  }

  // ---------- Gunnar opsøger holdene: "Ingen kommentar" og de tre spørgsmål (tekster i humor.js) ----------
  const IK = H.ingenKommentar, TS = H.treSpoergsmaal;
  // Samme slug som pressechef/nye_kampe.py: Spike!s referat af en kamp har id "spike-<slug af fanenavnet>".
  const slug = (s) => s.toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "oe").replace(/å/g, "aa").replace(/ö/g, "o").replace(/ü/g, "u")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const fraSpike = (p) => /^spike-/.test(p.id);
  const alleFaner = () => (C.PULJEKAMPE || []).flatMap((p) => p.faner);
  const faneAfSpike = (p) => alleFaner().find((f) => "spike-" + slug(f) === p.id) || "";
  const kampHold = (fane) => fane.split(/\s+vs[.,]\s*/i).map((s) => s.trim());
  const svarPå = (fane, hold) => PRESSE.find((p) => p.kamp === fane && p.hold === hold);
  const kampNavn = (fane) => (PRESSE.find((p) => p.id === "spike-" + slug(fane)) || {}).sted || fane;
  // En kamp regnes som spillet her, når Spike! har skrevet om den, eller et hold har svaret på spørgsmålene.
  const spilledeFaner = () => alleFaner().filter((f) => PRESSE.some((p) => p.id === "spike-" + slug(f) || p.kamp === f));
  const indsendLink = (hold) => `#indsend/hold/${encodeURIComponent(hold)}`;
  const svarLink = (fane, hold) => `#indsend/svar/${encodeURIComponent(fane)}/${encodeURIComponent(hold)}`;

  // Hold, der endnu ikke selv har sendt noget til pressetribunen. Spike!s egne kampreferater tæller ikke.
  function stilleHold() {
    if (!IK) return [];
    const harTalt = new Set(PRESSE.filter((p) => !fraSpike(p)).map((p) => p.hold));
    return alleHold().filter((h) => !harTalt.has(h) && !/^#/.test(h)); // "#REF!" o.l. er regnefejl i arket, ikke hold
  }
  const ikTekst = (hold) => {
    const egne = (IK.hold || {})[hold];
    return (tilfældig(egne && egne.length ? egne : IK.generelle) || "").replace(/\{hold\}/g, hold);
  };
  function ingenKommentarKort(hold) {
    if (!IK || !hold) return "";
    return `<aside class="card presse"><p class="kicker">Ingen kommentar · ${esc(hold)}</p>
      <p class="presse-tekst">»${esc(ikTekst(hold))}«</p><div class="small muted">${gunnar()}</div>
      <p style="margin:10px 0 0"><a class="knap knap-link" href="${indsendLink(hold)}">🎤 ${esc(IK.knap)}</a></p></aside>`;
  }

  // Boksen på kampsiden og under Spike!s referat: spørgsmålene, og for hvert hold enten svarene eller en knap.
  function treSpørgsmålBoks(fane) {
    if (!TS || !alleFaner().includes(fane)) return "";
    const del = (hold, nr) => {
      const s = svarPå(fane, hold);
      if (s) return `<div class="ts-hold"><h3>${holdLink(hold)}</h3>${pkLinjer(s)}
        <p class="small" style="margin:0"><a href="#presse/${encodeURIComponent(s.id)}">Læs som artikel →</a></p></div>`;
      return `<div class="ts-hold"><h3>${holdLink(hold)}</h3>
        <p class="presse-tekst">»${esc((TS.venter[(hashTal(fane) + nr) % TS.venter.length] || "").replace(/\{hold\}/g, hold))}«</p>
        <p style="margin:0"><a class="knap knap-link" href="${svarLink(fane, hold)}">🎤 Svar som ${esc(hold)}</a></p></div>`;
    };
    return `<section class="card presse ts"><p class="kicker">Gunnars tre spørgsmål</p>
      <ol class="ts-q">${TS.spoergsmaal.map((q) => `<li>${esc(q)}</li>`).join("")}</ol>
      <div class="grid-2">${kampHold(fane).map(del).join("")}</div>
      <div class="small muted" style="margin-top:10px">${gunnar()}</div></section>`;
  }

  // Hvem mangler pressechefen at høre fra? Bruges på Presse-siden og i beskeden til Messenger.
  function mangler() {
    const svar = TS ? spilledeFaner().map((f) => ({ fane: f, hold: kampHold(f).filter((h) => !svarPå(f, h)) })).filter((x) => x.hold.length) : [];
    return { stille: stilleHold(), svar };
  }
  function efterlysning() {
    const m = mangler();
    if (!m.stille.length && !m.svar.length) return "";
    const et = tilfældig(m.stille);
    return `<section class="card presse efterlys"><p class="kicker">Pressechefen efterlyser</p>
      ${et ? `<p class="presse-tekst">»${esc(ikTekst(et))}«</p>
        <p class="small muted efterlys-lbl">Ingen kommentar endnu fra (tryk på dit hold):</p>
        <p class="ik-hold">${m.stille.map((h) => `<a class="knap knap-link" href="${indsendLink(h)}">${esc(h)}</a>`).join("")}</p>` : ""}
      ${m.svar.length ? `<p class="small muted efterlys-lbl">Gunnars tre spørgsmål venter på svar efter:</p>
        <ul class="ts-venter">${m.svar.map((x) => `<li><a href="#kamp/${encodeURIComponent(x.fane)}">${esc(kampNavn(x.fane))}</a>
          <span class="muted">· mangler</span> ${x.hold.map((h) => `<a href="${svarLink(x.fane, h)}">${esc(h)}</a>`).join(" og ")}</li>`).join("")}</ul>` : ""}
      <div class="small muted" style="margin-top:10px">${gunnar()}. Mikrofonen er tændt.</div></section>`;
  }
  // Færdig besked, som Peter kan poste som Gunnar i Messenger-gruppen.
  function gunnarBesked() {
    const m = mangler();
    const rod = /^(localhost|127\.)/.test(location.hostname) ? "https://bloodbowl.pages.dev" : location.origin;
    const l = [`📣 Pressechef ${H.pressechef.navn} efterlyser!`];
    if (m.stille.length) l.push("", `🤐 Ingen kommentar endnu fra: ${listeTekst(m.stille)}.`,
      `Mikrofonen er tændt, og forsiden er holdt fri: ${rod}/#indsend`);
    if (m.svar.length) l.push("", "🎤 Tre hurtige spørgsmål venter (én linje pr. svar er nok):",
      ...m.svar.map((x) => `• ${kampNavn(x.fane)}: mangler ${listeTekst(x.hold)}\n  ${rod}/#kamp/${encodeURIComponent(x.fane)}`));
    if (l.length === 1) l.push("", "Alle hold har svaret. Pressechefen er rørt og en smule mistænksom.");
    const ry = ugensRygte(), op = ugensOptakt();
    if (US && ugensSpørgsmål()) l.push("", `❓ Ugens spørgsmål: ${ugensSpørgsmål()}`, `Ét svar på én linje er nok: ${rod}/#ugens`);
    if (ry) l.push("", `🗣️ Ugens rygte fra ${UR.reporter}: ${ry.tekst}`, `Bekræft, benægt eller overgå det: ${rod}/${indsendLink(ry.hold)}/Rygte`,
      `Har du selv hørt noget? ${UR.tip}: ${rod}/#indsend/rygte`);
    if (op) l.push("", `🔮 Optakt: ${kampHold(op).join(" mod ")}. Hvordan ender den?`, `Giv jeres bud: ${rod}/#kamp/${encodeURIComponent(op)}`);
    l.push("", `Hilsen ${H.pressechef.navn.split(" ")[0]} (100 % neutral)`);
    return l.join("\n");
  }

  // ---------- Holdplakater ----------
  const PLAKATER = window.PLAKATER || {};
  const plakatSti = (navn, lille) => PLAKATER[navn] ? `plakater/${PLAKATER[navn].fil}${lille ? "-lille" : ""}.jpg` : "";
  function plakatBlok(navn) {
    const p = PLAKATER[navn];
    if (!p) return "";
    return `<div class="plakat-blok">
      <a href="${plakatSti(navn)}" target="_blank" rel="noopener" title="Se plakaten i fuld størrelse">
        <img src="${plakatSti(navn)}" alt="Holdplakat for ${esc(navn)}" loading="lazy"></a>
      <div><p class="kicker">Fra holdets plakat</p>
        <ul class="slogans">${p.slogans.map((t) => `<li>»${esc(t)}«</li>`).join("")}</ul>
        <p class="small muted" style="margin:0">Tryk på plakaten for at se den i fuld størrelse.</p></div></div>`;
  }
  function plakatKort() {
    const navne = Object.keys(PLAKATER);
    const n = tilfældig(navne);
    if (!n) return "";
    return `<a class="card plakat-kort" href="#hold/${encodeURIComponent(n)}">
      <img src="${plakatSti(n, true)}" alt="" loading="lazy">
      <div><p class="kicker">Fra omklædningsrummet</p><p class="slogan">»${esc(tilfældig(PLAKATER[n].slogans))}«</p>
      <div class="small muted">${esc(n)}</div></div></a>`;
  }

  // ---------- Kampside ----------
  const listeTekst = (a) => a.length <= 1 ? (a[0] || "") : a.slice(0, -1).join(", ") + " og " + a[a.length - 1];
  const hashTal = (t) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

  // Referatet skrives automatisk ud fra kampskemaets tal. Kun fakta, plus en markeret kommentar fra pressechefen.
  function referat(k) {
    const A = k.hjemme, B = k.ude, a = tal(k.s1), b = tal(k.s2);
    const sp = (h) => k.spillere[h] || [];
    const navne = (h, felt) => sp(h).filter((p) => p[felt] > 0).map((p) => (p[felt] > 1 ? `${p.navn} (${p[felt]})` : p.navn));
    const vinder = a > b ? A : b > a ? B : null, taber = vinder === A ? B : vinder === B ? A : null;
    const linjer = [];
    linjer.push(vinder ? `${vinder} vandt ${Math.max(a, b)}-${Math.min(a, b)} over ${taber}.` : `${A} og ${B} spillede ${a}-${b}.`);
    const tdV = navne(vinder || A, "td"), tdT = navne(taber || B, "td");
    if (tdV.length && tdT.length) linjer.push(`${listeTekst(tdV)} scorede for ${vinder || A}, mens ${listeTekst(tdT)} scorede for ${taber || B}.`);
    else if (tdV.length) linjer.push(`${listeTekst(tdV)} scorede for ${vinder || A}.`);
    else if (tdT.length) linjer.push(`${listeTekst(tdT)} scorede for ${taber || B}.`);
    const cas = [...navne(A, "cas"), ...navne(B, "cas")];
    const casTal = [...sp(A), ...sp(B)].reduce((n, p) => n + p.cas, 0);
    if (cas.length) linjer.push(`${listeTekst(cas)} stod for ${casTal === 1 ? "kampens eneste casualty" : `kampens ${casTal} casualties`}.`);
    const passer = [...sp(A), ...sp(B)].filter((p) => p.comp >= 2).sort((x, y) => y.comp - x.comp)[0];
    if (passer) linjer.push(`${passer.navn} leverede ${passer.comp} completions${taber && sp(taber).includes(passer) ? " i nederlaget" : ""}.`);
    const ints = [...navne(A, "int"), ...navne(B, "int")];
    if (ints.length) linjer.push(`${listeTekst(ints)} snuppede bolden med en interception.`);
    const fouls = [...navne(A, "foul"), ...navne(B, "foul")];
    if (fouls.length) linjer.push(`${listeTekst(fouls)} gik efter manden med en foul.`);
    const mvp = [...navne(A, "mvp"), ...navne(B, "mvp")];
    if (mvp.length) linjer.push(`${mvp.length > 1 ? "Kampens MVP'er" : "Kampens MVP"}: ${listeTekst(mvp)}.`);
    const Y = H.yndlingshold;
    const presse = EF && [A, B].includes(EF.hold) && ![A, B].includes(Y)
      ? (vinder === EF.hold ? EF.vandt : vinder ? EF.tabte : EF.uafgjort)
      : [A, B].includes(Y)
      ? (vinder === Y ? `En historisk aften for ${Y}. Pressechefen har allerede bestilt statuen.` : vinder ? `Et resultat, der ikke afspejler ${Y}' enorme overlegenhed. Pressechefen har klaget til Nuffle.` : `Uafgjort, men en moralsk sejr til ${Y}.`)
      : [`Pressechefen kalder kampen solid, men bemærker, at den havde været bedre med ${Y} på banen.`,
         `Pressechefen konstaterer, at ${Y} heller ikke tabte denne kamp. De spillede den ikke, men alligevel.`,
         `Pressechefen roser begge hold og minder om, at ${Y} også findes.`][hashTal(k.fane) % 3];
    return { tekst: linjer.join(" "), presse };
  }

  async function sideKamp(fane) {
    const def = (C.PULJEKAMPE || []).find((p) => p.faner.includes(fane));
    const tilbage = '<a class="tilbage" href="#puljekampe">← Alle puljekampe</a>';
    if (!def) return tilbage + fejlboks("Kampen findes ikke.");
    $main.innerHTML = tilbage + '<p class="loading">Henter kampskemaet …</p>';
    let k;
    try { k = læsKamp(await hent(def.ark, fane), fane); } catch (e) { return tilbage + fejlboks(e.message); }
    const A = k.hjemme, B = k.ude, a = tal(k.s1), b = tal(k.s2);
    const hoved = `${tilbage}<p class="kicker">${chip(titel(def.pulje))} Puljekamp</p>
      <div class="kamp-hoved">
        <div class="side${k.spillet && a > b ? " vinder" : ""}">${holdLink(A)}<span class="small muted">Hjemme${k.coach[A] ? ` · Coach ${esc(k.coach[A])}` : ""}</span></div>
        <div class="stor-score">${k.spillet ? `${esc(k.s1)} – ${esc(k.s2)}` : "–"}</div>
        <div class="side u${k.spillet && b > a ? " vinder" : ""}">${holdLink(B)}<span class="small muted">Ude${k.coach[B] ? ` · Coach ${esc(k.coach[B])}` : ""}</span></div>
      </div>`;
    if (!k.spillet) { const [ra, rb] = await Promise.all([hentRoster(A), hentRoster(B)]); return hoved + optaktBoks(fane, ra && rb ? { [A]: ra, [B]: rb } : null); }
    const r = referat(k);
    const holdTabel = (h) => {
      const aktive = (k.spillere[h] || []).filter((p) => p.td || p.comp || p.int || p.foul || p.cas || p.mvp || p.mng);
      const n = (v) => (v ? esc(v) : '<span class="muted">·</span>');
      return `<div class="card"><h3>${esc(h)}</h3>
        <p class="small muted" style="margin:0 0 8px">Winnings: ${esc(k.winnings[h] ? Number(tal(k.winnings[h])).toLocaleString("da-DK") + " GP" : "–")}</p>
        ${aktive.length ? `<div class="tabel-wrap"><table><thead><tr><th>#</th><th>Spiller</th><th class="num">TD</th><th class="num">Comp</th>
          <th class="num">Int</th><th class="num">Foul</th><th class="num">CAS</th><th class="num">MVP</th></tr></thead><tbody>
          ${aktive.map((p) => `<tr><td class="rank">${esc(p.nr)}</td><td><b>${esc(p.navn === "Runt" ? "Runt #" + p.nr : p.navn)}</b>${p.mng ? ' <span class="mng">Misser næste kamp</span>' : ""}</td>
            <td class="num">${n(p.td)}</td><td class="num">${n(p.comp)}</td><td class="num">${n(p.int)}</td><td class="num">${n(p.foul)}</td>
            <td class="num">${n(p.cas)}</td><td class="num">${n(p.mvp)}</td></tr>`).join("")}</tbody></table></div>`
          : '<p class="muted small" style="margin:0">Ingen spillere med stats i kampen.</p>'}</div>`;
    };
    return `${hoved}
      <article class="card referat"><p class="kicker">Kampreferat</p><p class="referat-tekst">${esc(r.tekst)}</p>
        <p class="small muted" style="margin:0">Skrevet automatisk ud fra kommissærens kampskema.</p></article>
      ${pressechefKort(r.presse)}
      ${treSpørgsmålBoks(fane)}
      ${tipFacit(fane, a, b)}
      <h2>Stats</h2><div class="grid-2">${holdTabel(A)}${holdTabel(B)}</div>`;
  }

  // ---------- Off pitch training ----------
  function sideTraening() {
    const ext = (url, tekst) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(tekst)} ↗</a>`;
    return `
      <p class="kicker">Uden for banen</p>
      <h1>Off pitch training</h1>
      <p class="lead">Bliv en bedre coach mellem kampene. Her er ligaens anbefalede steder at lære, øve og lytte.</p>
      ${pressechefKort("Hos GutBuster Gluttons hedder træning uden for banen frokost. Pressechefen kalder det visionært.")}
      <div class="grid-2" style="margin-top:16px">${(C.TRAENING || []).map((t) => `
        <div class="card traening"><h3>${ext(t.url, t.navn)}</h3><p>${esc(t.tekst)}</p>
          <ul class="top5">${(t.links || []).map((l) => `<li><span>${ext(l.url, l.navn)}</span><span class="muted small">${esc(l.tekst)}</span></li>`).join("")}</ul>
        </div>`).join("")}</div>
      <p class="small muted">Links åbner i en ny fane. Siderne er lavet af andre og har intet med ligaen at gøre.</p>`;
  }

  // Regler og guider (indholdet står i regler.js). Hvert afsnit kan foldes ud og sammen.
  function sideRegler() {
    const R = window.REGLER || { afsnit: [], docs: {} };
    const ext = (url, tekst) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(tekst)} ↗</a>`;
    const punkt = (p) => typeof p === "string" ? `<li>${esc(p)}</li>`
      : `<li>${esc(p.tekst)}${p.under ? `<ul>${p.under.map((u) => `<li>${esc(u)}</li>`).join("")}</ul>` : ""}</li>`;
    const afsnit = R.afsnit.map((a) => `
      <details class="card regel"${a.aaben ? " open" : ""}>
        <summary><h2>${esc(a.titel)}</h2></summary>
        ${a.intro ? `<p>${esc(a.intro)}</p>` : ""}
        <ul class="regel-liste">${a.punkter.map(punkt).join("")}</ul>
        ${a.guide && R.docs[a.guide] ? `<p class="small">${ext(R.docs[a.guide], "Kommissærens guide med billeder")}</p>` : ""}
      </details>`).join("");
    return `
      <p class="kicker">Kommissærens kontor</p>
      <h1>Regler og guider</h1>
      <p class="lead">Ligaens husregler, slutspillet og hjælp til kamparket og holdarket. Tryk på en overskrift for at folde den ud.</p>
      ${pressechefKort("Pressechefen har læst alle reglerne. Han forstod dem ikke, men han er helt enig.")}
      <div class="regler">${afsnit}</div>
      <p class="small muted">Kilde: ${ext(R.docs.regler, "Kommissærens regeldokument")} · ${ext(R.docs.cheatsheet, "Cheat sheet til kampen")}</p>`;
  }

  // Døde spillere: Mikkels fane i holdarket (Døde spillere | Position | Hold). Fejl giver en tom liste.
  // Dødsfald pr. kamp: kobler listen over døde spillere til kampskemaernes dødsslag (se læsKamp).
  // Et slag tæller kun, når rækken er uden navn, eller navnet står på listen over døde, og aldrig flere end holdet har på listen:
  // en spiller, der stadig står på holdlisten, er reddet (apoteker eller Regeneration).
  // Navnet sættes på, når det står i rækken, eller når holdet kun har ét dødsfald uden navn og én død spiller tilbage at vælge.
  function kampDødsfald(kampe, døde) {
    const ud = [], brugt = {};
    const liste = (h) => døde.filter((d) => d.hold === h).map((d) => d.navn);
    kampe.filter((k) => k && k.spillet).forEach((k) => Object.entries(k.dødsslag || {}).forEach(([h, slag]) => {
      const navne = liste(h);
      slag.forEach((s) => {
        if ((s.navn && !navne.includes(s.navn)) || (brugt[h] || 0) >= navne.length) return;
        brugt[h] = (brugt[h] || 0) + 1;
        ud.push({ hold: h, mod: h === k.hjemme ? k.ude : k.hjemme, fane: k.fane, navn: s.navn });
      });
    }));
    [...new Set(ud.map((x) => x.hold))].forEach((h) => {
      const uden = ud.filter((x) => x.hold === h && !x.navn), ledige = liste(h).filter((n) => !ud.some((x) => x.hold === h && x.navn === n));
      if (uden.length === 1 && ledige.length === 1) uden[0].navn = ledige[0];
    });
    return ud;
  }
  function hentDøde() {
    return !C.FANER.doede ? Promise.resolve([]) : hent("hold", C.FANER.doede).then((r) => {
      const h = r.findIndex((x) => /^Døde spillere/i.test((x[0] || "").trim()));
      return h < 0 ? [] : r.slice(h + 1).filter((x) => (x[0] || "").trim()).map((x) => ({ navn: x[0].trim(), pos: (x[1] || "").trim(), hold: (x[2] || "").trim() }));
    }).catch(() => []);
  }
  // Ligaens level-tabel (Mikkels fane med "ADVANCEMENTS TABLE"): pris i SPP for den billigste stigning (tilfældig Primary skill)
  // fra hvert niveau. pris[0] = fra Rookie, pris[1] = fra Experienced osv. Fejl giver en tom liste (så vises ingen pile).
  const NIVEAUER = ["Rookie", "Experienced", "Veteran", "Emerging Star", "Star", "Super Star", "Legend"];
  function hentLevelPriser() {
    return !C.FANER.level ? Promise.resolve([]) : hent("hold", C.FANER.level).then((r) =>
      NIVEAUER.slice(1).map((n) => { const x = r.find((y) => (y[0] || "").trim().toLowerCase().startsWith(n.toLowerCase() + " (")); const m = x && /^(\d+)\s*SPP/i.exec((x[2] || "").trim()); return m ? +m[1] : null; })
    ).catch(() => []);
  }

  // Skadestuen: hvem er ude (holdarkene: Miss Next Game, Niggling) og hvem har gjort skade (kampskemaerne: CAS, MNG).
  async function sideSkadestue() {
    const hoved = `<p class="kicker">Lægen er ikke uddannet</p><h1>Skadestuen</h1>
      <p class="lead">Hvem er på sygelisten, hvem har varige mén, hvem er døde, og hvem har sendt flest modstandere på bænken.</p>`;
    $main.innerHTML = hoved + '<p class="loading">Lægen kigger på patienterne …</p>';
    const hold = alleHold();
    const rostre = (await Promise.all(hold.map((n) => {
      const fane = (C.ROSTER_FANE || {})[n] || n;
      return hent("hold", fane).then((r) => ({ hold: n, spillere: læsRoster(r, fane).spillere })).catch(() => null);
    }))).filter(Boolean);
    const kampe = (await Promise.all((C.PULJEKAMPE || []).flatMap((p) => p.faner.map((f) =>
      hent(p.ark, f).then((r) => læsKamp(r, f)).catch(() => null))))).filter((k) => k && k.spillet);

    // Døde spillere: Mikkels fane i holdarket (Døde spillere | Position | Hold). Forkert fanenavn giver første fane, så overskriften tjekkes.
    const døde = await hentDøde();
    const drab = kampDødsfald(kampe, døde);

    const syge = [], nig = [];
    rostre.forEach((r) => r.spillere.forEach((s) => {
      if (/^y/i.test(s.mng || "")) syge.push({ ...s, hold: r.hold });
      if (tal(s.nig) > 0) nig.push({ ...s, hold: r.hold });
    }));
    // Slagterne tælles pr. spiller på tværs af kampe (nøgle: hold + nummer + navn, for Runts hedder det samme).
    const slagtere = [], slagter = {}, kampMng = [], kampMen = [];
    // Afdelingen for beskidte kneb (hed The Dark Arts Department til 15. dec.): vellykkede fouls pr. spiller og hold, og flest CAS af ét hold i én kamp.
    const bøller = [], bølle = {}, foulHold = {}, kampeAf = {}, kampCas = [];
    kampe.forEach((k) => Object.entries(k.spillere).forEach(([h, liste]) => {
      const mod = h === k.hjemme ? k.ude : k.hjemme;
      kampeAf[h] = (kampeAf[h] || 0) + 1;
      const casIKamp = liste.reduce((sum, s) => sum + (s.cas > 0 ? s.cas : 0), 0);
      if (casIKamp > 0) kampCas.push({ hold: h, mod, fane: k.fane, cas: casIKamp });
      liste.forEach((s) => {
        if (s.foul > 0) {
          const nøgle = h + "|" + s.nr + "|" + s.navn;
          if (!bølle[nøgle]) bøller.push(bølle[nøgle] = { navn: s.navn === "Runt" ? "Runt #" + s.nr : s.navn, hold: h, foul: 0, mod: [] });
          bølle[nøgle].foul += s.foul;
          if (!bølle[nøgle].mod.includes(mod)) bølle[nøgle].mod.push(mod);
          const fh = foulHold[h] || (foulHold[h] = { foul: 0, mod: [] });
          fh.foul += s.foul;
          if (!fh.mod.includes(mod)) fh.mod.push(mod);
        }
        if (s.cas > 0) {
          const nøgle = h + "|" + s.nr + "|" + s.navn;
          if (!slagter[nøgle]) slagtere.push(slagter[nøgle] = { navn: s.navn === "Runt" ? "Runt #" + s.nr : s.navn, hold: h, cas: 0, kampe: [] });
          slagter[nøgle].cas += s.cas;
          slagter[nøgle].kampe.push({ mod, fane: k.fane });
        }
        if (s.mng) kampMng.push({ navn: s.navn, hold: h, mod, fane: k.fane });
        if (s.men.length) kampMen.push({ navn: s.navn, hold: h, mod, fane: k.fane, men: s.men.join(", ") });
      });
    }));
    slagtere.sort((a, b) => b.cas - a.cas);
    const casHold = {};
    slagtere.forEach((s) => { casHold[s.hold] = (casHold[s.hold] || 0) + s.cas; });
    const casListe = Object.entries(casHold).sort((a, b) => b[1] - a[1]);

    const kampLink = (f) => `<a href="#kamp/${encodeURIComponent(f)}">kampen</a>`;
    const tom = (t) => `<p class="muted">${esc(t)}</p>`;
    const liste = (rækker) => `<ul class="top5">${rækker.join("")}</ul>`;
    const kortSyge = `<div class="card"><h2>🩹 Sygelisten</h2><p class="small muted">Spillere, der misser næste kamp.</p>
      ${syge.length ? liste(syge.map((s) => `<li><span><b>${esc(s.navn)}</b> <span class="muted small">${esc(s.pos || "")}</span></span><span>${holdLink(s.hold)}</span></li>`))
        : tom("Ingen er på sygelisten. Enten er alle raske, eller også har ingen tastet skaderne ind.")}
      ${kampMng.length ? `<p class="small" style="margin-top:12px"><b>Skadet i de seneste kampe:</b></p>` + liste(kampMng.map((s) =>
        `<li><span><b>${esc(s.navn)}</b> ${holdLink(s.hold)}</span><span class="muted small">mod ${esc(s.mod)} · ${kampLink(s.fane)}</span></li>`)) : ""}
    </div>`;
    const kortNig = `<div class="card"><h2>🦴 Varige mén</h2><p class="small muted">Skader, der ikke går væk igen.</p>
      ${kampMen.length ? liste(kampMen.map((s) => `<li><span><b>${esc(s.navn)}</b> ${holdLink(s.hold)} <span class="muted small">mod ${esc(s.mod)} · ${kampLink(s.fane)}</span></span><span class="v">${esc(s.men)}</span></li>`)) : ""}
      ${nig.length ? liste(nig.map((s) => `<li><span><b>${esc(s.navn)}</b> ${holdLink(s.hold)}</span><span class="v">Niggling ×${esc(s.nig)}</span></li>`)) : ""}
      ${kampMen.length || nig.length ? "" : tom("Ingen varige mén endnu. Sæsonen er ung.")}</div>`;
    const slagterLinje = (s) => `<li><span><b>${esc(s.navn)}</b> ${holdLink(s.hold)} <span class="muted small">mod ${
      s.kampe.map((k) => `${esc(k.mod)} · ${kampLink(k.fane)}`).join(" og ")}</span></span><span class="v">${s.cas}</span></li>`;
    const kortSlagtere = `<div class="card"><h2>🪓 Slagterne</h2><p class="small muted">Spillere, der har påført skader (CAS) i puljekampene.</p>
      ${slagtere.length ? liste(slagtere.slice(0, 10).map(slagterLinje))
        + (slagtere.length > 10 ? `<details class="flere"><summary class="small">Vis alle ${slagtere.length}</summary>${liste(slagtere.slice(10).map(slagterLinje))}</details>` : "")
        : tom("Ingen CAS endnu. Usædvanligt fredeligt.")}</div>`;
    // Hold med lige mange CAS deler pladsen, som i stillingen.
    const kortHold = `<div class="card"><h2>🏥 Mest voldelige hold</h2><p class="small muted">CAS påført i puljekampene.</p>
      ${casListe.length ? liste(casListe.map(([h, n]) => `<li><span><span class="nr">${casListe.findIndex((x) => x[1] === n) + 1}.</span>${holdLink(h)}</span><span class="v">${n}</span></li>`))
        : tom("Ingen endnu.")}</div>`;
    bøller.sort((a, b) => b.foul - a.foul || a.navn.localeCompare(b.navn, "da"));
    const foulListe = Object.entries(foulHold).sort((a, b) => b[1].foul - a[1].foul || a[0].localeCompare(b[0], "da"));
    const flestCas = Math.max(0, ...kampCas.map((x) => x.cas)), rekorder = kampCas.filter((x) => x.cas === flestCas);
    const bølleLinje = (s) => `<li><span><b>${esc(s.navn)}</b> ${holdLink(s.hold)} <span class="muted small">mod ${esc(listeTekst(s.mod))}</span></span><span class="v">${s.foul}</span></li>`;
    const kortDark = `<div class="card"><h2>🥾 Afdelingen for beskidte kneb</h2><p class="small muted">Vellykkede fouls i puljekampene. Forsøgene tæller ingen.</p>
      ${bøller.length ? `<p class="small" style="margin-bottom:0"><b>Spillere</b></p>` + liste(bøller.slice(0, 10).map(bølleLinje))
        + (bøller.length > 10 ? `<details class="flere"><summary class="small">Vis alle ${bøller.length}</summary>${liste(bøller.slice(10).map(bølleLinje))}</details>` : "")
        + `<p class="small" style="margin:12px 0 0"><b>Hold</b></p>` + liste(foulListe.map(([h, x]) =>
          `<li><span><span class="nr">${foulListe.findIndex((y) => y[1].foul === x.foul) + 1}.</span>${holdLink(h)} <span class="muted small">${komma(x.foul / kampeAf[h])} pr. kamp · mod ${x.mod.length} hold</span></span><span class="v">${x.foul}</span></li>`))
        : tom("Ingen fouls endnu. Dommerne mangler indtægter.")}
      ${flestCas > 0 ? `<p class="small" style="margin:12px 0 0"><b>Flest CAS i én kamp</b></p>` + liste(rekorder.slice(0, 3).map((x) =>
          `<li><span>${holdLink(x.hold)} <span class="muted small">mod ${esc(x.mod)} · ${kampLink(x.fane)}</span></span><span class="v">${x.cas}</span></li>`))
        + (rekorder.length > 3 ? `<p class="small muted" style="margin:6px 0 0">Og ${rekorder.length - 3} ${rekorder.length - 3 === 1 ? "kamp" : "kampe"} mere med ${flestCas} CAS.</p>` : "") : ""}</div>`;
    const kortDøde = `<div class="card"><h2>⚰️ Kirkegården</h2><p class="small muted">Spillere, der er døde på banen.</p>
      ${døde.length ? liste(døde.map((s) => {
        const N = H.nekrologer || [];
        const ord = (H.mindeord || {})[s.navn] ? H.mindeord[s.navn] : N.length ? N[hashTal(s.navn + s.hold) % N.length].replace(/\{navn\}/g, s.navn).replace(/\{hold\}/g, s.hold || "holdet") : "";
        const fald = drab.find((x) => x.hold === s.hold && x.navn === s.navn);
        return `<li><span><b>${esc(s.navn)}</b> <span class="muted small">${esc(s.pos)}</span>${fald ? `<br><span class="muted small">Døde mod ${esc(fald.mod)} · ${kampLink(fald.fane)}</span>` : ""}${ord ? `<br><span class="mindeord">»${esc(ord)}«</span>` : ""}</span><span>${hold.includes(s.hold) ? holdLink(s.hold) : esc(s.hold)}</span></li>`;
      })) + ((H.nekrologer || []).length ? `<div class="small muted" style="margin-top:10px">Mindeord: ${gunnar()}</div>` : "")
        : tom("Ingen døde endnu. Graveren keder sig.")}</div>`;
    const værst = slagtere[0];
    const delt = slagtere.filter((s) => værst && s.cas === værst.cas).length;
    const gunnarTekst = !værst ? "Skadestuen er tom. Pressechefen er skuffet. Han havde købt popcorn." : delt > 1
      ? `${delt} spillere deler førstepladsen blandt slagterne med ${værst.cas} CAS hver. Pressechefen kalder det ›fysisk spil‹. Lægen kalder det overarbejde.`
      : `${værst.navn} fra ${værst.hold} topper listen over slagtere. Pressechefen kalder det ›fysisk spil‹. Lægen kalder det overarbejde.`;
    return hoved + pressechefKort(gunnarTekst) + `<div class="grid-2" style="margin-top:16px">${kortSyge}${kortSlagtere}${kortNig}${kortHold}${kortDark}${kortDøde}</div>
      <p class="small muted">Mangler der en skade? Så er den ikke tastet ind endnu.
        Se <a href="#kampdag">Kampdag</a>.</p>`;
  }

  // Kampdag: Mikkels guide til kamparket som tjekliste. Afkrydsningerne gemmes i browseren, til man trykker "Ny kamp".
  const KAMPDAG = "bb-kampdag";
  const kampdagLæs = () => { try { return JSON.parse(localStorage.getItem(KAMPDAG) || "{}"); } catch (e) { return {}; } };
  const kampdagGem = (o) => { try { localStorage.setItem(KAMPDAG, JSON.stringify(o)); } catch (e) {} };
  function sideKampdag() {
    const R = window.REGLER || { afsnit: [], docs: {} };
    const g = R.afsnit.find((a) => a.guide === "kampark");
    if (!g) return '<h1>Kampdag</h1><p class="muted">Guiden mangler.</p>';
    const valgt = kampdagLæs();
    const dele = g.punkter.filter((p) => typeof p !== "string");
    const noter = g.punkter.filter((p) => typeof p === "string");
    const ext = (url, tekst) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(tekst)} ↗</a>`;
    const blok = (p, i) => {
      const n = p.under.filter((_, j) => valgt[`${i}-${j}`]).length;
      return `<section class="card tjek" data-del="${i}">
        <h2>${esc(p.tekst.replace(/:$/, ""))} <span class="tjek-tal">${n}/${p.under.length}</span></h2>
        <ul>${p.under.map((u, j) => `<li><label><input type="checkbox" data-id="${i}-${j}"${valgt[`${i}-${j}`] ? " checked" : ""}>
          <span>${esc(u)}</span></label></li>`).join("")}</ul></section>`;
    };
    return `
      <p class="kicker">Til bordet</p>
      <h1>Kampdag</h1>
      <p class="lead">Tjeklisten til kamparket. Sæt flueben undervejs, så glemmer du ikke noget. Fluebenene huskes på denne
        telefon eller tablet, til du trykker "Ny kamp".</p>
      <p><a class="knap knap-link" href="#kampkladde">🖨 Kampkladde: holdværdi, inducements og rosters til print</a></p>
      <p><button class="knap" type="button" id="ny-kamp">🔄 Ny kamp</button>
        ${R.docs.cheatsheet ? ` · ${ext(R.docs.cheatsheet, "Cheat sheet")}` : ""}
        ${R.docs.kampark ? ` · ${ext(R.docs.kampark, "Guide med billeder")}` : ""}</p>
      <div class="tjekliste">${dele.map(blok).join("")}</div>
      ${noter.map((t) => `<p class="tjek-note">✅ ${esc(t)}</p>`).join("")}
      <p class="small muted">Reglerne står under <a href="#regler">Regler</a>.</p>`;
  }
  document.addEventListener("change", (e) => {
    const cb = e.target.closest && e.target.closest(".tjek input[type=checkbox]");
    if (!cb) return;
    const o = kampdagLæs();
    if (cb.checked) o[cb.dataset.id] = 1; else delete o[cb.dataset.id];
    kampdagGem(o);
    const sek = cb.closest(".tjek");
    const alle = sek.querySelectorAll("input[type=checkbox]");
    sek.querySelector(".tjek-tal").textContent = `${[...alle].filter((x) => x.checked).length}/${alle.length}`;
    sek.classList.toggle("faerdig", [...alle].every((x) => x.checked));
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest || !e.target.closest("#ny-kamp")) return;
    if (!confirm("Fjern alle flueben og start en ny kamp?")) return;
    kampdagGem({});
    vis();
  });

  // ---------- Indsend til pressetribunen (sidens egen formular; serveren er functions/api/presse) ----------
  const gemt = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ""; localStorage.setItem(k, v); } catch (e) {} return ""; };
  // Ved typen Rygte kan man skrive som en af rygtereporterne (humor.js -> ugensRygte.reportere). Et tryk udfylder navnefeltet,
  // så indlægget får reporterens portræt som byline. Vises og skjules af indsendKlar(), når typen skifter.
  function reporterValg(vis) {
    const r = ((UR || {}).reportere || []).filter((n) => FIGURER[n]);
    if (!r.length) return "";
    return `<div class="reporter-valg" id="reporter-valg"${vis ? "" : " hidden"}><p class="lbl">Skriv som en af rygtereporterne (valgfrit)</p>
      <div class="reporter-knapper">${r.map((n) => `<button type="button" class="reporter" data-navn="${esc(n)}">${figurBillede(n, "figur-stor")}
        <span><b>${esc(n)}</b><br><span class="small muted">${esc(FIGURER[n].titel || "")}</span></span></button>`).join("")}</div></div>`;
  }
  function sideIndsend(navn) {
    // Alle hold fra både puljer og stilling, så et hold ikke mangler, hvis en celle i arket viser en regnefejl (#REF!).
    const hold = [...new Set([...Object.keys(puljeAf), ...alleHold()])].filter((h) => !/^#/.test(h)).sort((a, b) => a.localeCompare(b, "da"));
    const typer = ["Pressemeddelelse", "Kampreferat", "Interview", "Rygte", "Lore"];
    const [måde, a1, a2] = String(navn || "").split("/");
    const orig = GM && måde === "genmaele" && hold.includes(a2) ? PRESSE.find((p) => p.id === a1) : null;
    const valgtType = orig ? "Genmæle" : måde === "rygte" ? "Rygte" : måde === "hold" && typer.includes(a2) ? a2 : "";
    const ordet = orig ? `<aside class="card presse" style="margin-bottom:16px"><p class="kicker">Ret til genmæle</p>
        <p class="presse-tekst">${esc(GM.intro.replace(/\{hold\}/g, a2).replace(/\{titel\}/g, bareTitel(orig.titel)))}</p>
        <div class="small muted">${gunnar()}</div>
        <p class="small" style="margin:8px 0 0"><a href="#presse/${encodeURIComponent(orig.id)}">Læs artiklen igen →</a></p></aside>` : "";
    const rasmus = UR && (måde === "rygte" || valgtType === "Rygte") ? `<aside class="card presse" style="margin-bottom:16px">
        <p class="kicker">${esc(UR.tip)}</p><p class="presse-tekst">${esc(UR.tipTekst)}</p>
        <div class="small muted">${figurBillede(UR.reporter)}${esc(UR.reporter)}${(FIGURER[UR.reporter] || {}).titel ? ", " + esc(FIGURER[UR.reporter].titel) : ""}</div></aside>` : "";
    // Ved et tip til Rygte Rasmus vælges intet hold på forhånd: rygtet kan handle om et hvilket som helst hold.
    const valgt = orig ? a2 : måde === "rygte" ? "" : måde === "hold" && hold.includes(a1) ? a1 : gemt("bb-hold");
    const redaktør = `<details class="card" id="redaktoer"><summary>Redaktør (Peter og Mikkel)</summary>
        <p class="small muted">Skriv redaktør-koden for at skjule eller vise indlæg fra denne side.</p>
        <label>Redaktør-kode<input id="admin-kode" value="${esc(gemt("bb-admin"))}"></label>
        <button class="knap" type="button" id="admin-hent">Vis indlæg</button>
        <div id="admin-liste"></div>
        <p class="small muted" style="margin-top:16px">Gunnars efterlysning: en færdig besked til Messenger-gruppen om de hold, pressechefen mangler at høre fra.</p>
        <textarea id="gunnar-besked" rows="9" readonly>${esc(gunnarBesked())}</textarea>
        <button class="knap" type="button" id="gunnar-kopi">Kopiér beskeden</button> <span class="small" id="gunnar-kopi-status" role="status"></span>
      </details>`;
    // Svar på ugens spørgsmål: vælg hold og skriv én linje. Gemmes med kamp = "uge:<ugenummer>".
    if (US && måde === "ugens" && ugensSpørgsmål()) {
      const forvalgt = hold.includes(a1) ? a1 : gemt("bb-hold");
      return `
      <p class="kicker">Pressetribunen</p>
      <p><a href="#ugens">← Tilbage til ugens spørgsmål</a></p>
      <h1>Ugens spørgsmål</h1>
      <p class="us-spm us-stor">${esc(ugensSpørgsmål())}</p>
      <form id="indsend" class="card indsend" autocomplete="off" data-uge="${ugeNr()}">
        <input type="hidden" name="type" value="Ugens spørgsmål">
        <input type="hidden" name="kamp" value="uge:${ugeNr()}">
        <input type="hidden" name="overskrift" value="${esc(("Ugens spørgsmål: " + ugensSpørgsmål()).slice(0, 150))}">
        <label>Hold<select name="hold" required><option value="">Vælg hold</option>
          ${hold.map((h) => `<option${forvalgt === h ? " selected" : ""}>${esc(h)}</option>`).join("")}</select></label>
        <label>Holdets svar (én linje er nok)<textarea class="kort" name="svar" rows="2" maxlength="300" required></textarea></label>
        <label>Hvem svarer? (valgfrit)<input name="navn" maxlength="60" placeholder="Coachens eller figurens navn" value="${esc(gemt("bb-navn"))}"></label>
        <label>Liga-kode<input name="kode" required placeholder="Fås hos Peter eller Mikkel" value="${esc(gemt("bb-kode"))}"></label>
        <input name="hjemmeside" tabindex="-1" aria-hidden="true" autocomplete="off" style="position:absolute;left:-9999px">
        <button class="knap" type="submit">Send svaret til Gunnar</button>
        <p class="small" id="indsend-status" role="status"></p>
      </form>
      ${redaktør}`;
    }
    // Bud på en kommende kamp: to tal og en valgfri hilsen. Gemmes med kamp = "tip:<fane>".
    if (OP && måde === "tip" && alleFaner().includes(a1) && kampHold(a1).includes(a2)) {
      const [A, B] = kampHold(a1);
      const tilbage = `<p><a href="#kamp/${encodeURIComponent(a1)}">← Tilbage til kampen</a></p>`;
      if (spilledeFaner().includes(a1)) return `<p class="kicker">Pressetribunen</p>${tilbage}<h1>Giv dit bud</h1>
        <p class="lead">Kampen er allerede spillet, så der kan ikke gives flere bud.</p>`;
      return `
      <p class="kicker">Pressetribunen</p>
      ${tilbage}
      <h1>Giv dit bud</h1>
      <p class="lead">Bud fra ${esc(a2)} på ${esc(A)} mod ${esc(B)}. ${esc(OP.intro)}</p>
      <form id="indsend" class="card indsend" autocomplete="off" data-tip="${esc(a1)}">
        <input type="hidden" name="hold" value="${esc(a2)}">
        <input type="hidden" name="type" value="Forudsigelse">
        <input type="hidden" name="kamp" value="${esc("tip:" + a1)}">
        <input type="hidden" name="overskrift" value="">
        <div class="tip-felter">
          <label>${esc(A)}<input name="maal1" type="number" inputmode="numeric" min="0" max="20" required></label>
          <label>${esc(B)}<input name="maal2" type="number" inputmode="numeric" min="0" max="20" required></label>
        </div>
        <label>En hilsen til modstanderen (valgfrit)<textarea class="kort" name="hilsen" rows="2" maxlength="400"></textarea></label>
        <label>Hvem giver buddet? (valgfrit)<input name="navn" maxlength="60" placeholder="Coachens eller figurens navn" value="${esc(gemt("bb-navn"))}"></label>
        <label>Liga-kode<input name="kode" required placeholder="Fås hos Peter eller Mikkel" value="${esc(gemt("bb-kode"))}"></label>
        <input name="hjemmeside" tabindex="-1" aria-hidden="true" autocomplete="off" style="position:absolute;left:-9999px">
        <button class="knap" type="submit">Send buddet til Gunnar</button>
        <p class="small" id="indsend-status" role="status"></p>
      </form>
      ${redaktør}`;
    }
    // Svar på Gunnars tre spørgsmål: ét felt pr. spørgsmål. Hold, type, overskrift og kamp er givet på forhånd.
    if (TS && måde === "svar" && alleFaner().includes(a1) && kampHold(a1).includes(a2)) {
      const modstander = kampHold(a1).find((h) => h !== a2);
      return `
      <p class="kicker">Pressetribunen</p>
      <p><a href="#kamp/${encodeURIComponent(a1)}">← Tilbage til kampen</a></p>
      <h1>Gunnars tre spørgsmål</h1>
      <p class="lead">Tre hurtige til ${esc(a2)} efter ${esc(kampNavn(a1))}. ${esc(TS.intro)}</p>
      <form id="indsend" class="card indsend" autocomplete="off" data-svar="${esc(a1)}">
        <input type="hidden" name="hold" value="${esc(a2)}">
        <input type="hidden" name="type" value="Interview">
        <input type="hidden" name="kamp" value="${esc(a1)}">
        <input type="hidden" name="overskrift" value="${esc(`Tre hurtige: ${a2} efter kampen mod ${modstander}`.slice(0, 150))}">
        ${TS.spoergsmaal.map((q, i) => `<label>${i + 1}. ${esc(q)}<textarea class="kort" name="svar${i + 1}" rows="2" maxlength="600"></textarea></label>`).join("")}
        <label>Hvem svarer? (valgfrit)<input name="navn" maxlength="60" placeholder="Coachens eller figurens navn" value="${esc(gemt("bb-navn"))}"></label>
        <label>Liga-kode<input name="kode" required placeholder="Fås hos Peter eller Mikkel" value="${esc(gemt("bb-kode"))}"></label>
        <input name="hjemmeside" tabindex="-1" aria-hidden="true" autocomplete="off" style="position:absolute;left:-9999px">
        <button class="knap" type="submit">Send svarene til Gunnar</button>
        <p class="small" id="indsend-status" role="status"></p>
      </form>
      <p class="small muted">Vil du hellere skrive et helt indlæg? <a href="${indsendLink(a2)}">Brug den almindelige formular</a>.</p>
      ${redaktør}`;
    }
    return `
      <p class="kicker">Pressetribunen</p>
      <p><a href="#presse">← Tilbage til Presse</a></p>
      <h1>Indsend til pressetribunen</h1>
      <p class="lead">Kampreferater, interviews, rygter og pressemeddelelser. Gerne med et billede, fx lavet med AI.
        Det kommer på siden med det samme, og pressechefen sætter det pænt op senere.</p>
      ${ordet || rasmus}
      <form id="indsend" class="card indsend" autocomplete="off">
        ${orig ? `<input type="hidden" name="kamp" value="${esc("svar:" + orig.id)}">` : ""}
        <label>Hold<select name="hold" required><option value="">Vælg hold</option>
          ${orig ? "" : `<option value="${HELE_LIGAEN}"${valgt === HELE_LIGAEN ? " selected" : ""}>Hele ligaen</option>`}
          ${hold.map((h) => `<option${valgt === h ? " selected" : ""}>${esc(h)}</option>`).join("")}</select></label>
        <label>Type<select name="type">${(orig ? ["Genmæle", ...typer] : typer).map((t) => `<option${valgtType === t ? " selected" : ""}>${t}</option>`).join("")}</select></label>
        <label>Overskrift<input name="overskrift" maxlength="150" required value="${esc(orig ? ("Genmæle: " + bareTitel(orig.titel)).slice(0, 150) : "")}"></label>
        <label>Tekst<textarea name="tekst" rows="12" maxlength="20000" required placeholder="Sæt bare teksten ind. Også tekst fra ChatGPT."></textarea></label>
        <label>Billede (valgfrit)<input name="billede" type="file" accept="image/*"></label>
        ${reporterValg(valgtType === "Rygte")}
        <label>Dit navn (valgfrit)<input name="navn" maxlength="60" placeholder="Coachens eller figurens navn" value="${esc(gemt("bb-navn"))}">
          <span class="small muted hjaelp">Lad feltet stå tomt for at være anonym.</span></label>
        <label>Liga-kode<input name="kode" required placeholder="Fås hos Peter eller Mikkel" value="${esc(gemt("bb-kode"))}"></label>
        <input name="hjemmeside" tabindex="-1" aria-hidden="true" autocomplete="off" style="position:absolute;left:-9999px">
        <button class="knap" type="submit">Send til pressetribunen</button>
        <p class="small" id="indsend-status" role="status"></p>
      </form>
      ${redaktør}`;
  }
  // Skalerer billedet ned i browseren (højst 1600 px, JPEG). Fjerner samtidig skjulte data som GPS-position.
  async function lilleBillede(fil) {
    const bmp = await createImageBitmap(fil);
    const f = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * f); c.height = Math.round(bmp.height * f);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.85));
  }
  function indsendKlar() {
    const form = document.getElementById("indsend");
    const status = document.getElementById("indsend-status");
    const rv = document.getElementById("reporter-valg");
    if (rv && form.type && form.navn) {
      const markér = () => rv.querySelectorAll(".reporter").forEach((b) => b.classList.toggle("valgt", b.dataset.navn === form.navn.value.trim()));
      form.type.onchange = () => { rv.hidden = form.type.value !== "Rygte"; };
      rv.onclick = (e) => {
        const b = e.target.closest(".reporter");
        if (!b) return;
        form.navn.value = form.navn.value.trim() === b.dataset.navn ? "" : b.dataset.navn; // tryk igen = fortryd
        markér();
      };
      form.navn.oninput = markér;
      markér();
    }
    form.onsubmit = async (e) => {
      e.preventDefault();
      const knap = form.querySelector("button[type=submit]");
      const fd = new FormData(form);
      fd.delete("billede");
      const fil = form.billede && form.billede.files[0];
      knap.disabled = true; status.textContent = "Sender …";
      try {
        if (form.dataset.uge) {
          const a = String(fd.get("svar") || "").replace(/\s*\n+\s*/g, " ").trim();
          if (!a) throw new Error("Skriv holdets svar.");
          fd.delete("svar");
          fd.set("tekst", `${H.pressechef.navn}: ${ugensSpørgsmål(+form.dataset.uge)}\n${talerAf(fd)}: ${a}`);
        }
        if (form.dataset.tip) {
          const [A, B] = kampHold(form.dataset.tip);
          const m1 = parseInt(fd.get("maal1"), 10), m2 = parseInt(fd.get("maal2"), 10);
          if (!(m1 >= 0 && m2 >= 0)) throw new Error("Skriv et tal for begge hold.");
          const n = String(fd.get("navn") || "").trim();
          const taler = /^\p{L}[^:]{0,39}$/u.test(n) && n.split(/\s+/).length <= 4 && !/\d$/.test(n) ? n : "Coachen";
          const hilsen = String(fd.get("hilsen") || "").replace(/\s*\n+\s*/g, " ").trim();
          const udfald = m1 === m2 ? "Uafgjort" : `Sejr til ${m1 > m2 ? A : B}`;
          ["maal1", "maal2", "hilsen"].forEach((k) => fd.delete(k));
          fd.set("overskrift", `Forudsigelse: ${A} ${m1}-${m2} ${B}`.slice(0, 150));
          fd.set("tekst", `${H.pressechef.navn}: Hvordan ender ${A} mod ${B}?\n${taler}: ${m1}-${m2}. ${udfald}.${hilsen ? " " + hilsen : ""}`);
        }
        if (form.dataset.svar) {
          // "Navn: tekst" bliver til replikker på siden. Et navn, der ikke kan stå foran et kolon, bliver til "Coachen".
          const n = String(fd.get("navn") || "").trim();
          const taler = /^\p{L}[^:]{0,39}$/u.test(n) && n.split(/\s+/).length <= 4 && !/\d$/.test(n) ? n : "Coachen";
          const linjer = [];
          TS.spoergsmaal.forEach((q, i) => {
            const a = String(fd.get("svar" + (i + 1)) || "").replace(/\s*\n+\s*/g, " ").trim();
            fd.delete("svar" + (i + 1));
            if (a) linjer.push(`${H.pressechef.navn}: ${q}`, `${taler}: ${a}`);
          });
          if (!linjer.length) throw new Error("Svar på mindst ét af spørgsmålene.");
          fd.set("tekst", linjer.join("\n"));
        }
        if (fil) {
          const b = await lilleBillede(fil).catch(() => null);
          if (!b) throw new Error("Billedet kunne ikke læses. Prøv et JPG- eller PNG-billede.");
          fd.append("billede", b, "billede.jpg");
        }
        const r = await fetch("/api/presse", { method: "POST", body: fd });
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.ok) throw new Error(d.fejl || "Det gik galt. Prøv igen om lidt.");
        gemt("bb-kode", fd.get("kode"));
        if (!((UR || {}).reportere || []).includes(String(fd.get("navn")).trim())) gemt("bb-navn", fd.get("navn")); // en rygtereporter huskes ikke som dit navn
        if (fd.get("hold") !== HELE_LIGAEN) gemt("bb-hold", fd.get("hold")); // husk kun et rigtigt hold til næste gang
        status.textContent = "Tak! Indlægget er på siden.";
        await hentAlt();
        const kampEfter = form.dataset.svar || form.dataset.tip;
        location.hash = form.dataset.uge ? "#ugens" : kampEfter ? "#kamp/" + encodeURIComponent(kampEfter) : d.id ? "#presse/" + d.id : "#presse";
      } catch (err) {
        status.textContent = err.message;
        knap.disabled = false;
      }
    };
    kopiKnap();
    const adminKode = document.getElementById("admin-kode");
    const listeEl = document.getElementById("admin-liste");
    async function visListe() {
      gemt("bb-admin", adminKode.value.trim());
      const r = await fetch("/api/presse", { cache: "no-store", headers: { "x-admin-kode": adminKode.value.trim() } });
      const alle = r.ok ? await r.json() : [];
      const fuld = alle.filter((p) => p.overskrift !== undefined);
      if (alle.length && !fuld.length) { listeEl.innerHTML = '<p class="small">Forkert redaktør-kode.</p>'; return; }
      listeEl.innerHTML = fuld.length ? fuld.map((p) => `<p class="small"><button class="knap" type="button" data-id="${esc(p.id)}" data-skjul="${p.skjult ? "" : "1"}">${p.skjult ? "Vis" : "Skjul"}</button>
        ${p.skjult ? "<s>" : ""}${esc(p.hold)}: ${esc(p.overskrift)}${p.skjult ? "</s>" : ""} <span class="muted">${esc(p.dato)}</span></p>`).join("")
        : '<p class="small muted">Ingen indlæg fra denne side endnu.</p>';
    }
    document.getElementById("admin-hent").onclick = visListe;
    listeEl.onclick = async (e) => {
      const b = e.target.closest("button[data-id]");
      if (!b) return;
      b.disabled = true;
      const r = await fetch("/api/presse/skjul", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: b.dataset.id, kode: adminKode.value.trim(), skjul: !!b.dataset.skjul }) });
      if (!r.ok) { const d = await r.json().catch(() => ({})); alert(d.fejl || "Det gik galt."); }
      await visListe(); hentAlt();
    };
  }

  // ---------- Ugens rygte og optakt til kampen (tekster i humor.js) ----------
  const UR = H.ugensRygte, OP = H.optakt;
  // Ugenummer til rotation (uger siden 1970, skifter mandag). Vises aldrig på siden: ingen rigtige datoer.
  const ugeNr = () => Math.floor((Date.now() / 864e5 + 3) / 7);
  function ugensRygte() {
    const hold = UR ? Object.keys(UR.hold || {}) : [];
    if (!hold.length) return null;
    const u = ugeNr(), h = hold[u % hold.length], liste = UR.hold[h];
    return { hold: h, tekst: liste[Math.floor(u / hold.length) % liste.length] };
  }
  // kunHold: vis kun kortet, hvis ugens rygte handler om netop det hold (bruges på holdsiden).
  function ugensRygteKort(kunHold) {
    const r = ugensRygte();
    if (!r || (kunHold && r.hold !== kunHold)) return "";
    const R = UR.reporter, f = (H.figurer || {})[R] || {};
    return `<aside class="card presse rygte"><p class="kicker">Ugens rygte · ${esc(r.hold)}</p>
      ${UR.intro && UR.intro.length ? `<p class="small muted" style="margin:0">${esc(UR.intro[ugeNr() % UR.intro.length])}</p>` : ""}
      <p class="presse-tekst">»${esc(r.tekst)}«</p>
      <div class="small muted">${f.billede ? `<a href="${esc(f.billede)}" target="_blank" rel="noopener" title="Se hele portrættet">${figurBillede(R)}</a>` : ""}${esc(R)}${f.titel ? ", " + esc(f.titel) : ""}. ${esc(UR.kilde)}</div>
      <p class="rygte-knapper"><a class="knap knap-link" href="${indsendLink(r.hold)}/Rygte">🗣️ ${esc(UR.knap)}</a>
        <a class="knap knap-link" href="#indsend/rygte">🐀 ${esc(UR.tip)}</a></p></aside>`;
  }

  // Et bud på en kamp gemmes som et indlæg med kamp = "tip:<fanenavn>" og resultatet i overskriften ("... 2-1 ...").
  const tipPå = (fane, hold) => PRESSE.find((p) => p.kamp === "tip:" + fane && p.hold === hold);
  const tipLink = (fane, hold) => `#indsend/tip/${encodeURIComponent(fane)}/${encodeURIComponent(hold)}`;
  const tipScore = (p) => { const m = String((p && p.titel) || "").match(/(\d+)\s*[-–]\s*(\d+)/); return m ? [+m[1], +m[2]] : null; };
  // Coachens egne ord i buddet. Selve resultatet ("2-1.") står allerede med store tal og tages ikke med igen.
  const tipOrd = (p) => p.replikker.filter((r) => r.hvem && !erGunnar(r.hvem)).map((r) => r.tekst).join(" ").replace(/^\d+\s*[-–]\s*\d+\.\s*/, "");
  const kommendeFaner = () => { const sp = new Set(spilledeFaner()); return alleFaner().filter((f) => !sp.has(f)); };
  const ugensOptakt = () => { const k = kommendeFaner(); return k.length ? k[ugeNr() % k.length] : ""; };

  function optaktTekst(A, B) {
    if (!OP) return "";
    const s = D.stilling.ok, Y = H.yndlingshold;
    const a = s && s.hold.find((h) => h.navn === A), b = s && s.hold.find((h) => h.navn === B);
    const spillet = (h) => (h ? h.w + h.d + h.l : 0);
    const liste = [A, B].includes(Y) ? OP.yndling : EF && [A, B].includes(EF.hold) ? OP.familie
      : !spillet(a) && !spillet(b) ? OP.ingenTal : a && b && a.p !== b.p ? OP.favorit : OP.lige;
    const fav = a && b && b.p > a.p ? B : A, und = fav === A ? B : A;
    return (liste[hashTal(A + B) % liste.length] || "").replace(/\{a\}/g, A).replace(/\{b\}/g, B)
      .replace(/\{favorit\}/g, fav).replace(/\{underdog\}/g, und).replace(/\{yndling\}/g, Y);
  }
  // Truppen til optakten. Skills, snit og forbedrede stats tælles kun for spillere, der er klar (ikke Miss Next Game).
  const OPTAKT_SKILLS = ["Block", "Dodge", "Tackle", "Guard", "Mighty Blow", "Defensive", "Eye Gouge", "Dirty Player"];
  const komma = (x, d = 1) => x.toFixed(d).replace(".", ",");
  function trup(r) {
    const erUde = (s) => /^y/i.test(s.mng || "");
    const klar = r.spillere.filter((s) => !erUde(s));
    const nøgler = klar.map((s) => new Set(spillerSkills(s).map(skillNøgle)));
    const snit = (felt) => { const v = klar.map((s) => parseInt(s[felt], 10)).filter((x) => !isNaN(x)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    return { klar: klar.length, alle: r.spillere.length, ude: r.spillere.filter(erUde).map(spNavn), snit,
      antal: (navn) => nøgler.filter((n) => n.has(skillNøgle(navn))).length,
      tv: tal(r.tv), tvTekst: r.tv, rerolls: r.rerolls,
      stjerner: klar.flatMap((s) => spillerStats(s).map((st) => `${spNavn(s)} (${st})`)),
      stjerneNavne: klar.filter((s) => spillerStats(s).length).map(spNavn) };
  }
  // De største forskelle mellem to trupper, skrevet som korte fakta. Højst tre, de største først.
  function optaktForskelle(A, B, ta, tb) {
    const f = [], ingen = (n) => (n === 0 ? "ingen" : String(n));
    [[A, ta, B, tb], [B, tb, A, ta]].forEach(([X, x, Y, y]) => {
      const d = x.antal("Dodge"), tk = y.antal("Tackle");
      if (d - tk >= 4) f.push({ v: d - tk, t: `${X} har ${d} med Dodge. ${Y} har ${ingen(tk)} med Tackle.` });
    });
    const mod = (navn, min, vægt) => {
      const x = ta.antal(navn), y = tb.antal(navn);
      if (Math.abs(x - y) >= min) f.push({ v: Math.abs(x - y) * vægt, t: `${navn}: ${ingen(x)} hos ${A}, ${ingen(y)} hos ${B}.` });
    };
    mod("Guard", 2, 1.5); mod("Mighty Blow", 3, 1); mod("Block", 3, 1);
    const sp = (n) => (n === 1 ? "1 spiller" : n + " spillere"), færrest = Math.min(ta.klar, tb.klar);
    if (Math.abs(ta.klar - tb.klar) >= 2 || færrest < 11) f.push({ v: Math.abs(ta.klar - tb.klar) * 2 + (færrest < 11 ? 3 : 0), t: `${A} stiller med ${sp(ta.klar)}, ${B} med ${tb.klar}.` });
    if (ta.tv && tb.tv && Math.abs(ta.tv - tb.tv) >= 100) {
      const [X, Y] = ta.tv > tb.tv ? [A, B] : [B, A], forskel = Math.abs(ta.tv - tb.tv);
      f.push({ v: forskel / 50, t: `${X} har ${(forskel * 1000).toLocaleString("da-DK")} mere i holdværdi end ${Y}.` });
    }
    const snitMod = (felt, min, vægt, ord) => {
      const x = ta.snit(felt), y = tb.snit(felt);
      if (x == null || y == null || Math.abs(x - y) < min) return;
      const [X, hø, la] = x > y ? [A, x, y] : [B, y, x];
      f.push({ v: (hø - la) * vægt, t: `${X} er ${ord}: ${komma(hø)} i ${felt} i snit mod ${komma(la)}.` });
    };
    snitMod("MA", 0.7, 3, "hurtigst"); snitMod("ST", 0.4, 5, "stærkest");
    return f.sort((a, b) => b.v - a.v).slice(0, 3).map((x) => x.t);
  }
  // Før kampen: holdene stillet op mod hinanden med rigtige tal, pressechefens kommentar og coachernes bud.
  // ros = { holdnavn: holdliste fra læsRoster } for begge hold, eller null, hvis en af holdlisterne ikke kunne hentes.
  function optaktBoks(fane, ros) {
    if (!OP || !alleFaner().includes(fane)) return '<p class="muted">Kampen er ikke spillet endnu.</p>';
    const [A, B] = kampHold(fane);
    const s = D.stilling.ok, st = D.holdstats.ok || {}, pr = powerRanking();
    const tal_ = (h) => {
      const r = s && s.hold.find((x) => x.navn === h), p = pr.find((x) => x.navn === h);
      const kampe = r ? r.w + r.d + r.l : 0;
      // Holdets samlede tal, og i parentes tallet pr. kamp, når holdet har spillet mere end én kamp og tallet ikke er 0.
      const medSnit = (v) => (kampe > 1 && tal(v) > 0 ? `${v} (${komma(tal(v) / kampe)} pr. kamp)` : v);
      return { point: r ? r.p : "–", vut: r ? `${r.w}-${r.d}-${r.l}` : "–", td: medSnit((st[h] || {})["Touch Down"] || "0"), cas: medSnit((st[h] || {})["Casualties"] || "0"),
        foul: medSnit((st[h] || {})["Foul"] || "0"), power: p ? `nr. ${p.nr}` : "–", slogan: PLAKATER[h] ? PLAKATER[h].slogans[0] : "" };
    };
    const a = tal_(A), b = tal_(B);
    const ta = ros ? trup(ros[A]) : null, tb = ros ? trup(ros[B]) : null;
    const række = (lbl, x, y) => `<tr><td class="num">${esc(x)}</td><th>${lbl}</th><td>${esc(y)}</td></tr>`;
    const del = (tekst) => `<tr class="optakt-del"><th colspan="3">${tekst}</th></tr>`;
    const snitRække = (felt, hale) => { const x = ta.snit(felt), y = tb.snit(felt); return x == null || y == null ? "" : række(`${felt} i snit`, komma(x) + hale, komma(y) + hale); };
    const skillRækker = ros ? OPTAKT_SKILLS.filter((n) => ta.antal(n) || tb.antal(n)).map((n) => række(n, ta.antal(n), tb.antal(n))).join("") : "";
    const harStjerner = ros && (ta.stjerner.length || tb.stjerner.length);
    const forskelle = ros ? optaktForskelle(A, B, ta, tb) : [];
    const bud = (hold) => {
      const t = tipPå(fane, hold), sc = tipScore(t);
      return t ? `<div class="ts-hold"><h3>${holdLink(hold)}</h3>${sc ? `<p class="tip-score">${sc[0]} – ${sc[1]}</p>` : ""}
          ${tipOrd(t) ? `<p class="presse-tekst">»${esc(tipOrd(t))}«</p>` : ""}<p class="small muted" style="margin:0">${esc(t.indsendt || "")}</p></div>`
        : `<div class="ts-hold"><h3>${holdLink(hold)}</h3><p class="small muted">${esc(OP.venter.replace(/\{hold\}/g, hold))}</p>
          <p style="margin:0"><a class="knap knap-link" href="${tipLink(fane, hold)}">🔮 Giv bud som ${esc(hold)}</a></p></div>`;
    };
    return `<section class="card optakt"><p class="kicker">Optakt</p>
      <div class="tabel-wrap"><table class="optakt-tabel"><thead><tr><th class="num">${esc(A)}</th><th></th><th>${esc(B)}</th></tr></thead><tbody>
        ${række("Point", a.point, b.point)}${række("V-U-T", a.vut, b.vut)}${række("Touchdowns", a.td, b.td)}
        ${række("Casualties", a.cas, b.cas)}${række("Fouls", a.foul, b.foul)}${række("Power ranking", a.power, b.power)}
        ${ros ? del("Truppen") + (ta.tvTekst || tb.tvTekst ? række("Holdværdi", ta.tvTekst || "–", tb.tvTekst || "–") : "")
          + (ta.rerolls || tb.rerolls ? række("Re-rolls", ta.rerolls || "–", tb.rerolls || "–") : "")
          + række("Klar til kamp", `${ta.klar} af ${ta.alle}`, `${tb.klar} af ${tb.alle}`)
          + række("På sygelisten", ta.ude.join(", ") || "Ingen", tb.ude.join(", ") || "Ingen")
          + snitRække("MA", "") + snitRække("ST", "") + snitRække("AV", "+")
          + (skillRækker ? del("Skills hos dem, der er klar") + skillRækker : "")
          + (harStjerner ? række("🎯 Forbedrede stats", ta.stjerner.join(", ") || "Ingen", tb.stjerner.join(", ") || "Ingen") : "") : ""}
        ${a.slogan || b.slogan ? række("Slogan", a.slogan, b.slogan) : ""}</tbody></table></div>
        ${forskelle.length ? `<p class="kicker" style="margin:14px 0 4px">Det skiller holdene</p><ul class="forskelle">${forskelle.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
        ${ros ? `<p class="small muted" style="margin:8px 0 0">På sygelisten = misser næste kamp. Skills og snit er talt for de spillere, der er klar.</p>` : ""}
        ${harStjerner && (H.eftersoegte || {}).optakt ? `<p class="small" style="margin:8px 0 0">${esc(H.eftersoegte.optakt.replace(/\{navne\}/g, listeTekst([...ta.stjerneNavne, ...tb.stjerneNavne])))}</p>` : ""}
        ${ros ? `<p class="kicker" style="margin:16px 0 4px">Team DNA</p>${dnaPlads([A, B])}` : ""}
        <p style="margin:14px 0 0"><a class="knap knap-link" href="#kampkladde/${encodeURIComponent(A)}/${encodeURIComponent(B)}">🖨 Kampkladde: inducements og rosters til print</a></p></section>
      ${pressechefKort(optaktTekst(A, B))}
      <section class="card presse ts"><p class="kicker">Hvordan ender den?</p>
        <p class="small muted" style="margin:0 0 12px">Hjemmeholdet står først i resultatet. Buddene gemmes, og pressechefen fælder dom efter kampen.</p>
        <div class="grid-2">${bud(A)}${bud(B)}</div></section>`;
  }
  // Efter kampen: pressechefens dom over de bud, der blev givet. Vises kun, hvis nogen gav et bud.
  function tipFacit(fane, s1, s2) {
    if (!OP) return "";
    const tips = kampHold(fane).map((h) => tipPå(fane, h)).filter(Boolean);
    if (!tips.length) return "";
    const tegn = (x, y) => Math.sign(x - y);
    return `<section class="card presse ts"><p class="kicker">Forudsigelserne</p><div class="grid-2">${tips.map((t) => {
      const sc = tipScore(t);
      const dom = !sc ? "" : sc[0] === s1 && sc[1] === s2 ? OP.dom.plet : tegn(sc[0], sc[1]) === tegn(s1, s2) ? OP.dom.vinder : OP.dom.forkert;
      return `<div class="ts-hold"><h3>${holdLink(t.hold)}</h3>${sc ? `<p class="tip-score">${sc[0]} – ${sc[1]}</p>` : ""}
        ${tipOrd(t) ? `<p class="small muted">»${esc(tipOrd(t))}«</p>` : ""}${dom ? `<p class="presse-tekst">»${esc(dom)}«</p>` : ""}</div>`;
    }).join("")}</div><div class="small muted" style="margin-top:10px">${gunnar()}</div></section>`;
  }
  // Kort til forsiden og Presse: én kommende kamp ad gangen, skifter hver uge.
  function optaktKort() {
    const fane = ugensOptakt();
    if (!OP || !fane) return "";
    const [A, B] = kampHold(fane);
    return `<aside class="card presse"><p class="kicker">Optakt til kampen</p>
      <h3 class="optakt-kamp">${esc(A)} <span class="muted">mod</span> ${esc(B)}</h3>
      <p class="presse-tekst">»${esc(optaktTekst(A, B))}«</p><div class="small muted">${gunnar(optaktTekst(A, B))}</div>
      <p style="margin:10px 0 0"><a class="knap knap-link" href="#kamp/${encodeURIComponent(fane)}">🔮 Se optakten, og giv dit bud</a></p></aside>`;
  }

  // ---------- Ret til genmæle og ugens spørgsmål (tekster i humor.js) ----------
  const GM = H.genmaele, US = H.ugensSpoergsmaal;
  // Overskrift uden de anførselstegn, den måske selv har, så den kan stå inde i »...«.
  const bareTitel = (t) => String(t || "").replace(/^[»"“]\s*|\s*[«"”]$/g, "");
  // Småsvar (bud på en kamp og svar på ugens spørgsmål) vises samlet på deres egne sider, ikke som artikler i listen.
  const erSmåsvar = (p) => /^(tip|uge):/.test(p.kamp || "");
  const presseListe = () => PRESSE.filter((p) => !erSmåsvar(p));
  const talerAf = (fd) => {
    const n = String(fd.get("navn") || "").trim();
    return /^\p{L}[^:]{0,39}$/u.test(n) && n.split(/\s+/).length <= 4 && !/\d$/.test(n) ? n : "Coachen";
  };

  // Hvilke andre hold nævner artiklen? Pressechefens egne replikker tæller ikke (han nævner altid Gluttons).
  const holdMønstre = () => alleHold().filter((h) => !/^#/.test(h)).map((h) => {
    const navne = [h, ...((H.holdAlias || {})[h] || [])].map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    return { hold: h, re: new RegExp("(^|[^\\p{L}])(" + navne.join("|") + ")(?![\\p{L}])", "iu") };
  });
  function nævnteHold(pk) {
    if (!GM || fraSpike(pk) || (pk.kamp && !/^svar:/.test(pk.kamp))) return [];
    const tekst = [pk.titel, pk.sted, ...pk.replikker.filter((r) => !erGunnar(r.hvem)).map((r) => r.p || r.tekst || r.afsnit || r.scene || "")].join("\n");
    return holdMønstre().filter((m) => m.hold !== pk.hold && m.re.test(tekst)).map((m) => m.hold).slice(0, 4);
  }
  const genmæleAf = (pk, hold) => PRESSE.find((p) => p.kamp === "svar:" + pk.id && p.hold === hold);
  const genmæleLink = (pk, hold) => `#indsend/genmaele/${encodeURIComponent(pk.id)}/${encodeURIComponent(hold)}`;
  // Boksen under en artikel: hvert nævnt hold får et tilbud om at svare, eller et link til det svar, holdet har givet.
  function genmæleBoks(pk) {
    const hold = nævnteHold(pk);
    const flere = PRESSE.filter((p) => p.kamp === "svar:" + pk.id && !hold.includes(p.hold)).map((p) => p.hold);
    const alle = [...hold, ...new Set(flere)];
    if (!GM || !alle.length) return "";
    const del = (h, nr) => {
      const g = genmæleAf(pk, h);
      return g ? `<div class="ts-hold"><h3>${holdLink(h)}</h3><p class="small muted" style="margin:0 0 6px">har taget til genmæle:</p>
          <p style="margin:0"><a href="#presse/${encodeURIComponent(g.id)}">»${esc(bareTitel(g.titel))}« →</a></p></div>`
        : `<div class="ts-hold"><h3>${holdLink(h)}</h3>
          <p class="presse-tekst">»${esc(GM.tilbud[(hashTal(pk.id) + nr) % GM.tilbud.length].replace(/\{hold\}/g, h))}«</p>
          <p style="margin:0"><a class="knap knap-link" href="${genmæleLink(pk, h)}">📢 Svar som ${esc(h)}</a></p></div>`;
    };
    return `<section class="card presse ts"><p class="kicker">Ret til genmæle</p>
      <div class="grid-2">${alle.map(del).join("")}</div>
      <div class="small muted" style="margin-top:10px">${gunnar()}</div></section>`;
  }
  // På holdsiden: artikler fra andre hold, der nævner holdet, og som holdet endnu ikke har svaret på.
  function nævntKort(hold) {
    if (!GM) return "";
    const art = presseListe().filter((p) => p.hold !== hold && nævnteHold(p).includes(hold) && !genmæleAf(p, hold)).slice(0, 3);
    return art.length ? `<aside class="card presse"><p class="kicker">Nævnt i pressen · ret til genmæle</p>
      <ul class="ts-venter">${art.map((p) => `<li><a href="#presse/${encodeURIComponent(p.id)}">»${esc(bareTitel(p.titel))}«</a>
        <span class="muted">· ${esc(p.hold)} ·</span> <a href="${genmæleLink(p, hold)}">Svar igen</a></li>`).join("")}</ul>
      <div class="small muted" style="margin-top:10px">${gunnar()}</div></aside>` : "";
  }

  // Ugens spørgsmål: svarene gemmes som indlæg med kamp = "uge:<ugenummer>". Ugenummeret vises aldrig.
  const ugensSpørgsmål = (u) => (US && US.spoergsmaal.length ? US.spoergsmaal[(u === undefined ? ugeNr() : u) % US.spoergsmaal.length] : "");
  const ugeSvar = (u) => { const set = new Set(); return PRESSE.filter((p) => p.kamp === "uge:" + u && !set.has(p.hold) && set.add(p.hold)); };
  const svarOrd = (p) => p.replikker.filter((r) => r.hvem && !erGunnar(r.hvem)).map((r) => r.tekst).join(" ");
  const spmAf = (p) => (p.replikker.find((r) => erGunnar(r.hvem)) || {}).tekst || "";
  function ugensSpørgsmålKort() {
    if (!US || !ugensSpørgsmål()) return "";
    const n = ugeSvar(ugeNr()).length;
    return `<aside class="card presse"><p class="kicker">Ugens spørgsmål</p>
      <p class="us-spm">${esc(ugensSpørgsmål())}</p>
      <div class="small muted">${gunnar()}</div>
      <p class="small muted" style="margin:8px 0 0">${n === 0 ? "Ingen har svaret endnu. Bliv det første hold." : n === 1 ? "1 hold har svaret." : `${n} hold har svaret.`}</p>
      <p style="margin:10px 0 0"><a class="knap knap-link" href="#ugens">💬 Svar, og se de andres svar</a></p></aside>`;
  }
  function sideUgens(navn) {
    if (!US) return '<h1>Ugens spørgsmål</h1><p class="muted">Der er ingen spørgsmål endnu.</p>';
    const nu = ugeNr(), u = /^\d+$/.test(navn || "") ? +navn : nu;
    const svar = ugeSvar(u);
    const spm = u === nu ? ugensSpørgsmål() : (svar[0] && spmAf(svar[0])) || ugensSpørgsmål(u);
    const mangler = u === nu ? alleHold().filter((h) => !/^#/.test(h) && !svar.some((s) => s.hold === h)) : [];
    const gamle = [...new Set(PRESSE.map((p) => (/^uge:(\d+)$/.exec(p.kamp || "") || [])[1]).filter(Boolean).map(Number))]
      .filter((x) => x !== u).sort((a, b) => b - a);
    return `
      <p class="kicker">Pressechefens hjørne</p>
      <h1>Ugens spørgsmål</h1>
      ${u !== nu ? '<p><a href="#ugens">← Til denne uges spørgsmål</a></p>' : ""}
      <section class="card presse"><p class="us-spm us-stor">${esc(spm)}</p>
        <div class="small muted">${gunnar()}</div>
        ${u === nu ? `<p class="small muted" style="margin:8px 0 0">${esc(US.intro)}</p>
        <p style="margin:10px 0 0"><a class="knap knap-link" href="#indsend/ugens">💬 Svar for dit hold</a></p>` : ""}</section>
      <h2>Svarene</h2>
      ${svar.length ? `<div class="grid">${svar.map((s) => `<div class="card"><h3>${holdLink(s.hold)}</h3>
        <p class="presse-tekst">»${esc(svarOrd(s))}«</p><div class="small muted">${esc(s.indsendt || "")}</div></div>`).join("")}</div>`
        : `<p class="muted">${u === nu ? "Ingen har svaret endnu. Bliv det første hold." : "Ingen svar."}</p>`}
      ${mangler.length && svar.length ? `<p class="small muted efterlys-lbl">Pressechefen venter stadig på svar fra (tryk på dit hold):</p>
        <p class="ik-hold">${mangler.map((h) => `<a class="knap knap-link" href="#indsend/ugens/${encodeURIComponent(h)}">${esc(h)}</a>`).join("")}</p>` : ""}
      ${gamle.length ? `<h2>Tidligere spørgsmål</h2><ul class="ts-venter">${gamle.map((x) => {
        const s = ugeSvar(x);
        return `<li><a href="#ugens/${x}">${esc(spmAf(s[0]) || ugensSpørgsmål(x))}</a> <span class="muted">· ${s.length} svar</span></li>`;
      }).join("")}</ul>` : ""}`;
  }

  // ---------- Gunnars power ranking (tekster i humor.js -> powerRanking) ----------
  const PR = H.powerRanking;
  // Yndlingsholdet først. Resten efter RIGTIGE point; ved pointlighed vinder holdet med flest egne indlæg (pressebonus).
  function powerRanking() {
    const s = D.stilling.ok;
    if (!PR || !s) return [];
    const st = D.holdstats.ok || {}, Y = H.yndlingshold;
    const flertal = (n, en, flere) => `${n} ${n === 1 ? en : flere}`;
    const hold = s.hold.filter((h) => h.navn && !/^#/.test(h.navn)).map((h, i) => ({
      ...h, i, rigtig: s.hold.findIndex((x) => x.p === h.p) + 1,
      presse: PRESSE.filter((p) => !fraSpike(p) && p.hold === h.navn).length,
      td: tal((st[h.navn] || {})["Touch Down"]), cas: tal((st[h.navn] || {})["Casualties"])
    }));
    hold.sort((a, b) => (b.navn === Y) - (a.navn === Y) || b.p - a.p || b.presse - a.presse || a.i - b.i);
    const brugt = new Map(); // hvor mange hold har allerede fået en linje fra samme liste
    return hold.map((h, nr) => {
      const spillet = h.w + h.d + h.l;
      const er = h.navn === Y ? "yndling" : EF && h.navn === EF.hold ? "familie" : "";
      const form = !spillet ? "ikkeSpillet" : h.w && !h.l ? "ubesejret" : h.l && !h.w ? "sejrloes" : h.w && h.l ? "blandet" : "uafgjort";
      const liste = er === "yndling" ? PR.yndling[!spillet ? "ikkeSpillet" : h.w ? "vinder" : h.l ? "taber" : "andet"]
        : er === "familie" && spillet ? PR.familie : PR[form];
      // Fast rækkefølge (ikke tilfældig ved hver visning), og naboer på listen får ikke samme linje.
      const n = brugt.get(liste) || 0;
      brugt.set(liste, n + 1);
      let tekst = (liste && liste[n % liste.length]) || "";
      if (!er && h.cas >= 2) tekst += " " + PR.cas; else if (!er && h.td >= 3) tekst += " " + PR.td;
      tekst = tekst.replace(/\{hold\}/g, h.navn).replace(/\{p\}/g, h.p).replace(/\{td\}/g, h.td).replace(/\{cas\}/g, h.cas)
        .replace(/\{yndling\}/g, Y).replace(/\{sejre\}/g, flertal(h.w, "sejr", "sejre")).replace(/\{nederlag\}/g, flertal(h.l, "nederlag", "nederlag"))
        .replace(/\{uafgjorte\}/g, flertal(h.d, "uafgjort", "uafgjorte"));
      return { ...h, nr: nr + 1, er, tekst };
    });
  }
  function sidePower() {
    const liste = powerRanking();
    if (!liste.length) return `<h1>Gunnars power ranking</h1>${fejlboks(D.stilling.fejl || "Stillingen kunne ikke hentes.")}`;
    const kampe = liste.reduce((n, h) => n + h.w + h.d + h.l, 0) / 2;
    return `
      <p class="kicker">Pressechefens hjørne</p>
      <h1>Gunnars power ranking</h1>
      <p class="forfatter">${gunnarAnsigt("figur-stor")}<span><b>${esc(H.pressechef.navn)}</b><br><span class="small muted">${esc(H.pressechef.titel)}</span></span></p>
      <p class="lead">${esc(PR.intro)}</p>
      <p class="small muted">Opdateret efter ${kampe.toLocaleString("da-DK")} spillede kampe. Point og resultater er kommissærens egne tal. Rækkefølgen er Gunnars.</p>
      <ol class="pr-liste">${liste.map((h) => `<li class="card pr-linje${h.er === "yndling" ? " pr-et" : ""}">
        <div class="pr-nr">${h.nr}</div>
        ${plakatSti(h.navn, true) ? `<a href="#hold/${encodeURIComponent(h.navn)}"><img src="${plakatSti(h.navn, true)}" alt="" loading="lazy"></a>` : "<span></span>"}
        <div><h3>${holdLink(h.navn)} ${chip(puljeAf[h.navn])}</h3>
          <p class="small muted pr-tal">${h.p} point · ${h.w}-${h.d}-${h.l} · nr. ${h.rigtig} i den rigtige stilling</p>
          <p class="presse-tekst">»${esc(h.tekst)}«</p>
          <p class="small pr-bund">${h.presse ? `🎤 ${esc(PR.bonus)}: ${h.presse} indlæg` : `<span class="muted">${esc(PR.ingenBonus)}</span>`}
            · <a href="${indsendLink(h.navn)}">${h.presse ? "Uenig? Send et genmæle" : "Bryd tavsheden"}</a></p>
        </div></li>`).join("")}</ol>
      <p class="small muted">Satire. Den rigtige stilling står under <a href="#stilling">Stilling</a>.</p>
      <details class="card"><summary>Del ranglisten i Messenger</summary>
        <textarea id="gunnar-besked" rows="12" readonly>${esc(powerBesked(liste))}</textarea>
        <button class="knap" type="button" id="gunnar-kopi">Kopiér beskeden</button> <span class="small" id="gunnar-kopi-status" role="status"></span>
      </details>`;
  }
  function powerBesked(liste) {
    const rod = /^(localhost|127\.)/.test(location.hostname) ? "https://bloodbowl.pages.dev" : location.origin;
    return [`📊 ${H.pressechef.navn.split(" ")[0]}s power ranking (100 % neutral)`, "",
      ...liste.map((h) => `${h.nr}. ${h.navn}${h.nr <= 3 ? `: ${h.tekst}` : ""}`), "",
      `Begrundelser og genmæle: ${rod}/#power`].join("\n");
  }
  function powerKort() {
    const top = powerRanking().slice(0, 3);
    return top.length ? `<a class="card presse pr-kort" href="#power"><p class="kicker">Gunnars power ranking</p>
      <ol>${top.map((h) => `<li>${esc(h.navn)}</li>`).join("")}</ol>
      <p class="small muted" style="margin:0">Pressechefen om nummer et, ${esc(top[0].navn)}:</p>
      <p class="presse-tekst">»${esc(top[0].tekst)}«</p><p class="small" style="margin:0">Se hele ranglisten →</p></a>` : "";
  }
  function kopiKnap() {
    const k = document.getElementById("gunnar-kopi");
    if (!k) return;
    k.onclick = async () => {
      const felt = document.getElementById("gunnar-besked"), st = document.getElementById("gunnar-kopi-status");
      felt.select();
      try { await navigator.clipboard.writeText(felt.value); st.textContent = "Kopieret. Sæt den ind i Messenger."; }
      catch (e) { st.textContent = "Markér teksten, og kopiér den selv (Ctrl + C)."; }
    };
  }

  // ---------- Moneyball ----------
  // SLÅET FRA 15. dec. 2026 (Peter: "drop Moneyball for nu. Den kan vi smide på når vi kommer til playoffs").
  // Koden bliver stående, og vagt/snapshot.py samler stadig holdværdi før hver kamp. Tænd igen ved at sætte denne linje ind
  // i sideRanglister efter Ligaens skills: <h2>💰 Moneyball</h2><div id="moneyball"><p class="loading">Regner på holdværdierne …</p></div>
  // Peters idé 15. dec.: hvem får mest ud af holdværdien. Startværdien regnes ud fra kommissærens egne tal:
  // dagens holdværdi delt med (1 + "TV increase" fra Holdstats ud), afrundet til 5.000. Point og kampe er stillingens.
  // Dagens holdværdi bruges ALDRIG på en gammel kamp. Overraskelser måles på holdværdien før kampen, når vagt/snapshot.py
  // har gemt den (vagt/snapshots/kampvaerdi.json, kampe fra 16. dec. 2026), og ellers på startværdien.
  // Peter 15. dec.: ingen rangliste på en eller to kampe, ingen tal, man skal regne på, og en overraskelse skal være en rigtig forskel.
  // Ranglisten (plads efter startværdi mod plads efter point pr. kamp) vises først, når MONEY_MIN_HOLD hold har spillet MONEY_MIN_KAMPE kampe.
  const MONEY_MIN_KAMPE = 3, MONEY_MIN_HOLD = 4, MONEY_OVERRASKELSE = 100; // 100 = 100.000 i holdværdi
  const kroner = (tusinde) => (tusinde * 1000).toLocaleString("da-DK");
  async function moneyData() {
    const hold = alleHold().filter((h) => !/^#/.test(h)), st = D.holdstats.ok || {}, s = D.stilling.ok;
    const [rostre, kampe, gemt] = await Promise.all([
      Promise.all(hold.map((n) => hentRoster(n))),
      Promise.all((C.PULJEKAMPE || []).flatMap((p) => p.faner.map((f) => hent(p.ark, f).then((r) => læsKamp(r, f)).catch(() => null)))),
      fetch("vagt/snapshots/kampvaerdi.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({}))]);
    const start = {};
    hold.forEach((h, i) => {
      const nu = rostre[i] ? tal(rostre[i].tv) : 0, pct = parseFloat(String((st[h] || {})["TV increase"] || "").replace("%", "").replace(",", "."));
      if (nu > 0 && !isNaN(pct) && pct > -100) start[h] = Math.round(nu / (1 + pct / 100) / 5) * 5;
    });
    const rækker = hold.map((h) => {
      const r = s && s.hold.find((x) => x.navn === h), n = r ? tal(r.w) + tal(r.d) + tal(r.l) : 0, p = r ? tal(r.p) : 0;
      return { hold: h, start: start[h], kampe: n, prKamp: n ? p / n : null };
    });
    const sejre = kampe.filter((k) => k && k.spillet).map((k) => {
      const g = gemt[k.fane] || {}, a = tal(k.s1), b = tal(k.s2), v1 = g.tv1 || start[k.hjemme], v2 = g.tv2 || start[k.ude];
      if (a === b || !v1 || !v2) return null;
      const hj = a > b;
      return { fane: k.fane, vinder: hj ? k.hjemme : k.ude, taber: hj ? k.ude : k.hjemme, res: `${Math.max(a, b)}-${Math.min(a, b)}`, forskel: hj ? v2 - v1 : v1 - v2 };
    }).filter((x) => x && x.forskel >= MONEY_OVERRASKELSE).sort((x, y) => y.forskel - x.forskel);
    return { rækker, sejre };
  }
  function moneyTegn(d) {
    const el = document.getElementById("moneyball");
    if (!el) return;
    const kendte = d.rækker.filter((r) => r.start);
    if (!kendte.length) { el.innerHTML = '<p class="muted small">Moneyball kan ikke regnes lige nu.</p>'; return; }
    const med = kendte.filter((r) => r.kampe >= MONEY_MIN_KAMPE);
    const overraskelser = `<div class="card" style="max-width:560px;margin-top:16px"><h3>🎲 Største overraskelser</h3>
        <p class="small muted" style="margin:0 0 6px">Sejre over et hold, der er mindst ${kroner(MONEY_OVERRASKELSE)} dyrere.</p>
        ${d.sejre.length ? `<ul class="top5">${d.sejre.slice(0, 3).map((x) => `<li><span>${holdLink(x.vinder)} slog ${holdLink(x.taber)} <b>${x.res}</b>
            <span class="muted small">· <a href="#kamp/${encodeURIComponent(x.fane)}">kampen</a></span></span><span class="v" style="white-space:nowrap">${kroner(x.forskel)} billigere</span></li>`).join("")}</ul>`
          : '<p class="muted" style="margin:0">Ingen endnu.</p>'}</div>
      <p class="small muted">Startværdi = holdets værdi ved sæsonstart. Overraskelser måles på holdværdien før kampen, når den er gemt, og ellers på startværdien.</p>`;
    if (med.length < MONEY_MIN_HOLD) {
      // For få kampe til en rangliste: holdene efter startværdi, dyrest øverst, med det, de har fået ud af det indtil nu.
      const liste = [...kendte].sort((a, b) => b.start - a.start || a.hold.localeCompare(b.hold, "da"));
      el.innerHTML = `<p class="small muted">Holdene efter værdi ved sæsonstart, dyrest øverst, og deres point pr. kamp.
          Når mindst ${MONEY_MIN_HOLD} hold har spillet ${MONEY_MIN_KAMPE} kampe, bliver det til en rangliste over, hvem der får mest ud af prisen.</p>
        <div class="tabel-wrap"><table class="moneytabel"><thead><tr><th>Hold</th><th class="num">Startværdi</th><th class="num">Kampe</th><th class="num">Point pr. kamp</th></tr></thead>
          <tbody>${liste.map((r) => `<tr><td>${holdLink(r.hold)}</td><td class="num">${kroner(r.start)}</td><td class="num">${r.kampe}</td>
            <td class="num">${r.kampe ? `<b>${komma(r.prKamp)}</b>` : '<span class="muted">–</span>'}</td></tr>`).join("")}</tbody></table></div>${overraskelser}`;
      return;
    }
    // Ranglisten: plads efter startværdi (dyrest er nr. 1) mod plads efter point pr. kamp, kun blandt hold med nok kampe.
    const plads = (felt, r) => 1 + med.filter((x) => x[felt] > r[felt]).length;
    const dom = (n) => (n > 0 ? `${n} ${n === 1 ? "plads" : "pladser"} bedre end prisen` : n < 0 ? `${-n} ${n === -1 ? "plads" : "pladser"} dårligere end prisen` : "Som prisen");
    const liste = med.map((r) => ({ ...r, pris: plads("start", r), res: plads("prKamp", r) })).map((r) => ({ ...r, forskel: r.pris - r.res }))
      .sort((a, b) => b.forskel - a.forskel || a.res - b.res || a.hold.localeCompare(b.hold, "da"));
    const forFå = kendte.filter((r) => r.kampe < MONEY_MIN_KAMPE).map((r) => r.hold);
    el.innerHTML = `<p class="small muted">Hvem får mere ud af holdet, end prisen lægger op til? Plads efter værdi ved sæsonstart (dyrest er nr. 1) mod plads efter point pr. kamp.</p>
      <div class="tabel-wrap"><table class="moneytabel"><thead><tr><th>Hold</th><th class="num kun-bred">Startværdi</th><th class="num kun-bred">Point pr. kamp</th>
        <th class="num">Efter pris</th><th class="num">Efter resultater</th><th>Forskel</th></tr></thead>
        <tbody>${liste.map((r) => `<tr><td>${holdLink(r.hold)}</td><td class="num kun-bred">${kroner(r.start)}</td><td class="num kun-bred">${komma(r.prKamp)}</td>
          <td class="num">nr. ${r.pris}</td><td class="num">nr. ${r.res}</td><td class="${r.forskel > 0 ? "stig" : r.forskel < 0 ? "mng" : "muted"}">${dom(r.forskel)}</td></tr>`).join("")}</tbody></table></div>
      ${forFå.length ? `<p class="small muted">Kun hold med mindst ${MONEY_MIN_KAMPE} kampe er med. Mangler kampe: ${esc(listeTekst(forFå))}.</p>` : ""}${overraskelser}`;
  }
  async function moneyKlar() {
    if (!document.getElementById("moneyball")) return;
    try { moneyTegn(await moneyData()); }
    catch (e) { const el = document.getElementById("moneyball"); if (el) el.innerHTML = '<p class="muted small">Moneyball kan ikke regnes lige nu.</p>'; }
  }

  // ---------- Team DNA ----------
  // Sidens egen udregning (Peters idé 15. dec.): seks akser ud fra holdlisten. Hver spiller giver 1 point pr. skill på aksens
  // liste, og høje stats giver ekstra point. Diagrammet viser holdet i forhold til det hold i ligaen, der har flest point på aksen.
  // Formlen vises for coaches under "Sådan er det regnet", så tallene ikke ligner noget officielt. Rækkefølgen er diagrammets (med uret fra toppen).
  const dnaTal = (x) => parseInt(x, 10) || 0;
  const DNA = [
    { navn: "Vold", om: "Styrke og skills til at slå hårdt.", stat: "ST 4 giver 1 point, ST 5 eller mere giver 2.", point: (s) => (dnaTal(s.ST) >= 5 ? 2 : dnaTal(s.ST) === 4 ? 1 : 0),
      skills: ["Block", "Mighty Blow", "Frenzy", "Claws", "Horns", "Juggernaut", "Dauntless", "Brawler", "Multiple Block", "Hatred", "Projectile Vomit", "Breathe Fire", "Chainsaw", "Ball & Chain", "Bombardier"] },
    { navn: "Kontrol", om: "Skills til at holde stand og låse modstanderen fast.", stat: "",
      skills: ["Guard", "Stand Firm", "Tackle", "Sidestep", "Defensive", "Wrestle", "Diving Tackle", "Shadowing", "Grab", "Tentacles", "Prehensile Tail", "Strip Ball", "Disturbing Presence", "Foul Appearance", "Kick", "Leader", "Pro"] },
    { navn: "Holdbarhed", om: "Rustning, bænk og skills til at overleve.", stat: "AV 9+ giver 1 point, AV 10+ giver 2, og AV 11+ giver 3. En apoteker giver 2 point, og hver spiller ud over 11 giver 1.",
      point: (s) => Math.max(0, Math.min(3, dnaTal(s.AV) - 8)), hold: (r) => (r.apo === "1" ? 2 : 0) + Math.max(0, r.spillere.length - 11),
      skills: ["Thick Skull", "Regeneration", "Iron Hard Skin", "Steady Footing"] },
    { navn: "Beskidte kneb", om: "Skills til fouls, snyd og hemmelige våben. Alle hold kan foule; her tælles kun dem, der har skills til det.", stat: "",
      skills: ["Dirty Player", "Sneaky Git", "Eye Gouge", "Put the Boot In", "Quick Foul", "Lone Fouler", "Pile Driver", "Secret Weapon", "Stab"] },
    { navn: "Boldspil", om: "Hænder og skills til at samle, kaste og gribe bolden.", stat: "AG 2+ giver 1 point, AG 1+ giver 2. PA 3+ giver 1 point, PA 2+ eller bedre giver 2.",
      point: (s) => { const ag = dnaTal(s.AG), pa = dnaTal(s.PA); return (ag === 1 ? 2 : ag === 2 ? 1 : 0) + (pa >= 1 && pa <= 2 ? 2 : pa === 3 ? 1 : 0); },
      skills: ["Sure Hands", "Catch", "Pass", "Accurate", "Cannoneer", "Nerves of Steel", "On the Ball", "Diving Catch", "Dump-off", "Safe Pass", "Safe Pair of Hands", "Cloud Burster", "Hail Mary Pass", "Running Pass", "Strong Arm", "Extra Arms", "Big Hand"] },
    { navn: "Fart", om: "Hurtige ben og skills til at komme forbi modstanderen.", stat: "MA 6 giver 1 point, MA 7 giver 2, og MA 8 eller mere giver 3.", point: (s) => Math.max(0, Math.min(3, dnaTal(s.MA) - 5)),
      skills: ["Dodge", "Sprint", "Sure Feet", "Leap", "Pogo Stick", "Jump Up", "Break Tackle", "Throw Team-mate", "Kick Team-mate"], ekstra: ["pogo"] }
  ];
  // "Hatred (human)" og "Loner (4+)" skal matche uden parentesen.
  const dnaNøgle = (x) => skillNøgle(String(x).replace(/\(.*?\)/g, ""));
  DNA.forEach((a) => { a.nøgler = new Set([...a.skills.map(dnaNøgle), ...(a.ekstra || [])]); });
  // Point for alle hold, ligaens højeste og gennemsnit pr. akse. Hold, hvis liste ikke kan hentes, er ikke med.
  async function dnaBeregn() {
    const hold = alleHold().filter((h) => !/^#/.test(h));
    const alle = (await Promise.all(hold.map((n) => hentRoster(n).then((r) => ({ hold: n, r }))))).filter((x) => x.r && x.r.spillere.length);
    const point = {};
    alle.forEach(({ hold: h, r }) => {
      const nøgler = r.spillere.map((s) => new Set(spillerSkills(s).map(dnaNøgle)));
      point[h] = DNA.map((a) => r.spillere.reduce((sum, s, i) => sum + (a.point ? a.point(s) : 0) + [...nøgler[i]].filter((k) => a.nøgler.has(k)).length, 0) + (a.hold ? a.hold(r) : 0));
    });
    const maks = DNA.map((_, i) => Math.max(0, ...alle.map((x) => point[x.hold][i])));
    const snit = DNA.map((_, i) => alle.reduce((s, x) => s + point[x.hold][i], 0) / (alle.length || 1));
    return { point, maks, snit, antal: alle.length, plads: (h, i) => 1 + alle.filter((x) => point[x.hold][i] > point[h][i]).length };
  }
  const DNA_MIDT = [180, 140], DNA_RADIUS = 92;
  const dnaPunkt = (i, f) => { const v = (Math.PI * 2 * i) / DNA.length - Math.PI / 2; return [DNA_MIDT[0] + Math.cos(v) * DNA_RADIUS * f, DNA_MIDT[1] + Math.sin(v) * DNA_RADIUS * f]; };
  const dnaFigur = (andele, kl) => `<polygon class="${kl}" points="${andele.map((f, i) => dnaPunkt(i, Math.max(0.04, f)).map((x) => x.toFixed(1)).join(",")).join(" ")}"/>`;
  function dnaDiagram(d, hold) {
    const andel = (v, i) => (d.maks[i] ? v / d.maks[i] : 0);
    const net = [0.25, 0.5, 0.75, 1].map((f) => dnaFigur(DNA.map(() => f), "dna-net")).join("");
    const akser = DNA.map((a, i) => {
      const [x, y] = dnaPunkt(i, 1), [tx, ty] = dnaPunkt(i, 1.1), c = Math.cos((Math.PI * 2 * i) / DNA.length - Math.PI / 2);
      const anker = c > 0.3 ? "start" : c < -0.3 ? "end" : "middle";
      return `<line class="dna-akse" x1="${DNA_MIDT[0]}" y1="${DNA_MIDT[1]}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>
        <text x="${tx.toFixed(1)}" y="${(ty + (anker !== "middle" ? 4 : ty < DNA_MIDT[1] ? -4 : 13)).toFixed(1)}" text-anchor="${anker}">${esc(a.navn)}</text>`;
    }).join("");
    return `<svg viewBox="0 0 360 280" role="img" aria-label="${esc("Team DNA for " + listeTekst(hold))}">${net}${akser}
      ${hold.length === 1 ? dnaFigur(d.snit.map(andel), "dna-snit") : ""}
      ${hold.map((h, n) => dnaFigur(d.point[h].map(andel), n ? "dna-b" : "dna-a")).join("")}</svg>`;
  }
  function dnaFormel() {
    return `<details class="flere"><summary class="small">Sådan er det regnet</summary>
      <p class="small muted">Hver spiller giver 1 point pr. skill på aksens liste, og høje stats giver ekstra point. Holdets point lægges sammen og måles mod resten af ligaen.
        Det er sidens egen udregning, ikke et officielt tal. Skadede spillere tæller med. Skills, der ikke står på en liste, tæller ikke.</p>
      ${DNA.map((a) => `<p class="small"><b>${esc(a.navn)}:</b> ${esc(a.om)} ${esc(a.stat || "Kun skills tæller.")} <span class="muted">Skills: ${esc(a.skills.join(", "))}.</span></p>`).join("")}</details>`;
  }
  // Ét hold: diagram med ligaens gennemsnit, plads på hver akse og holdets stærkeste og svageste akse. To hold: begge i samme diagram.
  function dnaTegn(d, hold) {
    // Uden point er der ingen plads at vise.
    const plads = (h, i) => (d.point[h][i] ? `nr. ${d.plads(h, i)} <span class="muted small">· ${d.point[h][i]} point</span>` : '<span class="muted small">0 point</span>');
    if (hold.length > 1) {
      const [A, B] = hold;
      return `<p class="small muted" style="margin:0">Holdene på papiret. Yderst = det hold i ligaen, der har mest. Pladsen er blandt ligaens ${d.antal} hold.</p>
        ${dnaDiagram(d, hold)}
        <p class="small dna-forklaring"><span><i class="dna-a"></i>${esc(A)}</span> <span><i class="dna-b"></i>${esc(B)}</span></p>
        <div class="tabel-wrap"><table class="optakt-tabel"><tbody>${DNA.map((a, i) => `<tr><td>${plads(A, i)}</td><th>${esc(a.navn)}</th><td>${plads(B, i)}</td></tr>`).join("")}</tbody></table></div>
        ${dnaFormel()}`;
    }
    const h = hold[0], andel = (i) => (d.maks[i] ? d.point[h][i] / d.maks[i] : 0);
    const orden = DNA.map((_, i) => i).sort((x, y) => d.plads(h, x) - d.plads(h, y) || andel(y) - andel(x));
    const top = orden[0], bund = orden[orden.length - 1];
    return `<p class="small muted" style="margin:0">Holdet på papiret: skills og stats på holdlisten, målt mod resten af ligaen. Yderst = det hold i ligaen, der har mest. Stiplet = ligaens gennemsnit.</p>
      ${dnaDiagram(d, hold)}
      ${d.plads(h, top) !== d.plads(h, bund) ? `<p class="small" style="margin:0 0 6px"><b>Stærkest:</b> ${esc(DNA[top].navn)} (nr. ${d.plads(h, top)} af ${d.antal}). <b>Svagest:</b> ${esc(DNA[bund].navn)} (nr. ${d.plads(h, bund)} af ${d.antal}).</p>` : ""}
      <ul class="top5">${DNA.map((a, i) => `<li><span><b>${esc(a.navn)}</b><br><span class="muted small">${esc(a.om)}</span></span><span class="v dna-plads">${plads(h, i)}</span></li>`).join("")}</ul>
      ${dnaFormel()}`;
  }
  const dnaPlads = (hold) => `<div class="dna" data-dna="${encodeURIComponent(JSON.stringify(hold))}"><p class="loading">Regner på holdlisterne …</p></div>`;
  async function dnaKlar() {
    const pladser = [...$main.querySelectorAll("[data-dna]")];
    if (!pladser.length) return;
    let d = null;
    try { d = await dnaBeregn(); } catch (e) { /* vises som "kan ikke regnes" nedenfor */ }
    pladser.forEach((el) => {
      if (!el.isConnected) return;
      const hold = JSON.parse(decodeURIComponent(el.dataset.dna));
      el.innerHTML = d && hold.every((h) => d.point[h]) ? dnaTegn(d, hold) : '<p class="muted small">Team DNA kan ikke regnes lige nu.</p>';
    });
  }

  // ---------- Trafik: anonym sidetæller (functions/api/tael.js) ----------
  // Hver ny side, en gæst åbner, lægger 1 til dagens tal for siden. Kun sidens navn sendes: intet om hvem der kigger.
  // Tæller ikke, når siden køres lokalt, ved genindlæsning af samme side, eller i en browser, hvor redaktøren har slået det fra.
  let sidstTalt = "";
  function tælVisning(key) {
    if (key === "trafik" || location.hash === sidstTalt) return;
    sidstTalt = location.hash;
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) || gemt("bb-taelikke") === "1") return;
    try { navigator.sendBeacon("/api/tael", JSON.stringify({ side: key })); } catch (e) { /* tælleren må aldrig forstyrre siden */ }
  }
  const TRAFIKNAVN = { forside: "Forside", stilling: "Stilling", puljekampe: "Puljekampe", kamp: "Puljekampe: en kamp", regnbue: "Regnbue",
    hold: "Hold", print: "Hold: print roster", ranglister: "Ranglister", skadestue: "Skadestuen", presse: "Presse", indsend: "Presse: indsend",
    power: "Presse: power ranking", ugens: "Presse: ugens spørgsmål", traening: "Off pitch", regler: "Regler", kampdag: "Kampdag",
    kampkladde: "Kampdag: kampkladde", nyheder: "Nyheder", sidensidst: "Siden sidst" };
  function sideTrafik() {
    return `<p class="kicker">Kun for redaktøren</p><h1>Trafik</h1>
      <p class="lead">Hvor mange gange hver side er åbnet. Tælleren gemmer kun sidens navn og datoen, intet om hvem der kigger.</p>
      <div class="card"><label>Redaktør-kode<input id="trafik-kode" type="password" value="${esc(gemt("bb-admin"))}"></label>
        <button class="knap" type="button" id="trafik-hent">Vis tal</button>
        <label class="small" style="display:block;margin-top:10px"><input type="checkbox" id="trafik-mig"${gemt("bb-taelikke") === "1" ? " checked" : ""}> Tæl ikke mine egne besøg i denne browser</label></div>
      <div id="trafik-tal" style="margin-top:16px"></div>`;
  }
  // Tabellen: én række pr. side, mest brugte først. Kolonner: seneste 7 dage, seneste 30 dage og i alt.
  function trafikTabel(data) {
    const dage = Object.keys(data).sort();
    if (!dage.length) return '<p class="muted">Ingen besøg talt endnu. Kig igen om et par dage.</p>';
    const før = (n) => new Date(Date.now() - n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Copenhagen" });
    const sum = {};
    for (const d of dage) for (const [side, n] of Object.entries(data[d] || {})) {
      const r = sum[side] || (sum[side] = { u7: 0, u30: 0, alt: 0 });
      r.alt += n; if (d > før(30)) r.u30 += n; if (d > før(7)) r.u7 += n;
    }
    const rækker = Object.entries(sum).sort((a, b) => b[1].u30 - a[1].u30 || b[1].alt - a[1].alt);
    const max = Math.max(...rækker.map(([, r]) => r.u30), 1);
    const ialt = rækker.reduce((s, [, r]) => s + r.alt, 0);
    return `<p class="small muted">Talt fra ${esc(dage[0].split("-").reverse().join("."))} · ${ialt} visninger i alt.</p>
      <div class="tabel-wrap"><table><thead><tr><th>Side</th><th class="num">7 dage</th><th class="num">30 dage</th><th class="num">I alt</th><th style="width:30%"></th></tr></thead><tbody>
      ${rækker.map(([side, r]) => `<tr><td>${esc(TRAFIKNAVN[side] || side)}</td><td class="num">${r.u7}</td><td class="num">${r.u30}</td><td class="num">${r.alt}</td>
        <td><div class="bar"><span style="width:${(r.u30 / max * 100).toFixed(0)}%"></span></div></td></tr>`).join("")}
      </tbody></table></div>
      <p class="small muted">Sider, der ikke står her, er ikke åbnet endnu.</p>`;
  }
  function trafikKlar() {
    const kode = document.getElementById("trafik-kode"), ud = document.getElementById("trafik-tal");
    const mig = document.getElementById("trafik-mig");
    mig.onchange = () => gemt("bb-taelikke", mig.checked ? "1" : "0");
    const hentTal = async () => {
      if (!kode.value.trim()) return;
      gemt("bb-admin", kode.value.trim());
      ud.innerHTML = '<p class="muted">Henter …</p>';
      try {
        const r = await fetch("/api/tael", { headers: { "x-admin-kode": kode.value.trim() }, cache: "no-store" });
        const d = await r.json();
        ud.innerHTML = r.ok ? trafikTabel(d) : fejlboks(d.fejl || "Kunne ikke hente tallene.");
      } catch (e) { ud.innerHTML = fejlboks("Kunne ikke hente tallene. Tælleren virker kun på den udgivne side."); }
    };
    document.getElementById("trafik-hent").onclick = hentTal;
    hentTal();
  }

  // ---------- Router ----------
  const SIDER = { forside: sideForside, stilling: sideStilling, puljekampe: sidePuljekampe, regnbue: sideRegnbue,
    hold: sideHoldListe, ranglister: sideRanglister, presse: () => sidePresse(""), nyheder: sideNyheder, kamp: sidePuljekampe, traening: sideTraening, regler: sideRegler, kampdag: sideKampdag, skadestue: sideSkadestue, indsend: sideIndsend, power: sidePower, ugens: () => sideUgens(""), sidensidst: sideSidenSidst, print: sideHoldListe, kampkladde: () => sideKampkladde(""), trafik: sideTrafik };
  const ALIAS = { kampe: "puljekampe", regel: "regler", guide: "regler", powerranking: "power", ranking: "power", ugensspoergsmaal: "ugens", spoergsmaal: "ugens", "siden-sidst": "sidensidst" }; // gamle og nemme links
  const SIDENAVN = { puljekampe: "Puljekampe", regnbue: "Regnbuepuljen", presse: "Presse", traening: "Off pitch training", regler: "Regler og guider", kampdag: "Kampdag", skadestue: "Skadestuen", indsend: "Indsend til pressetribunen", power: "Gunnars power ranking", ugens: "Ugens spørgsmål", sidensidst: "Siden sidst", print: "Print roster", kampkladde: "Kampkladde", trafik: "Trafik" };
  let visNr = 0;
  async function vis() {
    const nr = ++visNr;
    const [rå, ...rest] = (location.hash.replace(/^#/, "") || "forside").split("/");
    const side = ALIAS[rå] || rå;
    const navn = rest.length ? decodeURIComponent(rest.join("/")) : "";
    const key = SIDER[side] ? side : "forside";
    const fane = key === "kamp" ? "puljekampe" : key === "print" ? "hold" : key === "kampkladde" ? "kampdag" : key;
    document.querySelectorAll("#nav a").forEach((a) => a.classList.toggle("on", a.dataset.page === (["indsend", "power", "ugens"].includes(fane) ? "presse" : fane)));
    const $nav = document.getElementById("nav"), $mk = document.getElementById("menu-knap");
    if ($mk) {
      const aktiv = $nav.querySelector("a.on");
      const skjult = aktiv && !aktiv.classList.contains("pri");
      $nav.classList.remove("aaben"); $mk.setAttribute("aria-expanded", "false");
      $mk.textContent = "☰ " + (skjult ? aktiv.textContent : "Menu"); $mk.classList.toggle("on", !!skjult);
    }
    if (!navn || ["presse", "indsend", "ugens"].includes(key)) window.scrollTo(0, 0);
    const html = key === "hold" && navn ? await sideHold(navn) : key === "print" && navn ? await sidePrint(navn) : key === "kampkladde" ? await sideKampkladde(navn) : key === "presse" && navn ? sidePresse(navn)
      : key === "kamp" && navn ? await sideKamp(navn) : key === "indsend" ? sideIndsend(navn) : key === "ugens" ? sideUgens(navn) : await SIDER[key]();
    if (nr !== visNr) return; // brugeren har skiftet side imens
    $main.innerHTML = html;
    if (key === "indsend") indsendKlar();
    if (key === "power") kopiKnap();
    if (key === "ranglister") { skillKlar(); moneyKlar(); }
    if (key === "hold" || key === "kamp") dnaKlar();
    if (key === "forside") mitHoldKlar();
    if (key === "presse" && !navn) presseKlar();
    if (key === "trafik") trafikKlar();
    tælVisning(key);
    $main.querySelectorAll(".tjek").forEach((sek) => {
      const alle = sek.querySelectorAll("input[type=checkbox]");
      sek.classList.toggle("faerdig", alle.length > 0 && [...alle].every((x) => x.checked));
    });
    const pkTitel = key === "presse" && navn ? (PRESSE.find((p) => p.id === navn) || {}).titel : key === "kamp" && navn ? navn
      : key === "print" && navn ? "Print roster: " + navn : key === "kampkladde" && navn ? "Kampkladde: " + navn.replace("/", " mod ") : key === "indsend" ? SIDENAVN.indsend : key === "ugens" ? SIDENAVN.ugens : "";
    document.title = (key === "forside" ? "" : (pkTitel || navn || SIDENAVN[key] || titel(key)) + " · ") + liga;
  }

  function visFod() {
    const kl = D.hentet ? D.hentet.toLocaleTimeString("da-DK", { hour: "2-digit", minute: "2-digit" }) : "";
    const status = D.gemt ? ". Viser sidst gemte tal, mens nye hentes"
      : brugteGemt ? ". Google svarer ikke lige nu, så du ser de sidst gemte tal"
      : kl ? `. Sidst hentet kl. ${kl}` : "";
    $foot.innerHTML = `<span>Data hentes direkte fra kommissærens Google Sheets${status}.
      ${C.BRUG_LOKALE_DATA ? "<b>Testdata.</b>" : ""}<br>Sponsorer, Star Player-citater, Spike! og pressechefen er satire. Kommissærens ord er hans egne.</span>
      <button class="knap" id="opdater" type="button">Hent igen</button>`;
    document.getElementById("opdater").onclick = start;
  }

  async function start() {
    cache = {};
    brugteGemt = false;
    const harGemt = !C.BRUG_LOKALE_DATA && gemtTekst("turnering|" + C.FANER.stilling) != null;
    if (harGemt) {
      // 1) Vis den gemte kopi med det samme.
      brugGemt = true;
      try { await hentAlt(); D.gemt = true; visFod(); await vis(); } catch (e) { /* så venter vi på de friske */ }
      brugGemt = false;
      // 2) Hent friske tal i baggrunden, og tegn kun siden igen, hvis noget er ændret.
      cache = {}; ændret = false;
      const side = location.hash, y = window.scrollY;
      await hentAlt(); D.gemt = false; visFod();
      if (ændret && location.hash === side) { await vis(); window.scrollTo(0, y); }
      return;
    }
    $main.innerHTML = '<p class="loading">Henter papirerne fra kommissærens kontor …</p>';
    await hentAlt();
    visFod();
    await vis();
  }

  document.getElementById("liganavn").textContent = liga;
  document.getElementById("saeson").textContent = C.KOMMISSAER ? "Kommissær: " + C.KOMMISSAER : "";
  window.addEventListener("hashchange", vis);
  const $menuKnap = document.getElementById("menu-knap");
  if ($menuKnap) $menuKnap.onclick = () => {
    const nav = document.getElementById("nav"), åben = nav.classList.toggle("aaben");
    $menuKnap.setAttribute("aria-expanded", åben ? "true" : "false");
  };
  document.getElementById("nav").addEventListener("click", (e) => { if (e.target.closest("a")) document.getElementById("nav").classList.remove("aaben"); });
  window.addEventListener("scroll", () => {
    const b = document.body.classList, y = window.scrollY;
    if (y > 200 && !b.contains("rullet")) b.add("rullet"); else if (y < 40 && b.contains("rullet")) b.remove("rullet");
  }, { passive: true });
  visSponsor();
  setInterval(visSponsor, 12000);
  const $beta = document.getElementById("beta");
  if ($beta && H.beta) $beta.title = "BETA: " + tilfældig(H.beta);
  start();
})();
