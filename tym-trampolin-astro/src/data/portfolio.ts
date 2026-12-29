import { projects as original, type Project, type Localized } from "./site.ts";
import { tr, sources, clearMessageCredit, repo, pages, energySource, messageSource, kitchenSource, decinSource } from "./evidence.ts";

export type Topic = "data" | "ai" | "education" | "engineering" | "creative";
export const topics: Record<Topic, Localized<string>> = {
  data: tr("Data science", "Datová věda"),
  ai: tr("AI & ML", "AI a strojové učení"),
  education: tr("Education", "Vzdělávání"),
  engineering: tr("Engineering", "Vývoj"),
  creative: tr("Creative technology", "Kreativní technologie"),
};
type Dual = Localized<string>;
type Source = { id: string; href: string; label: Dual; kind: "demo" | "repo" | "proof" };
export type Study = {
  id: string;
  title: Dual;
  summary: Dual;
  status: Dual;
  date: Dual;
  credit: Dual;
  /** Linked credit profiles. Attribution distinguishes authorship from submitting or publishing. */
  people: string[];
  /** A teammate may have attended an event without a public code or publishing credit. */
  attendees?: string[];
  attribution: "individual" | "pair" | "team" | "published" | "release" | "contributor";
  progress?: {
    asOf: string;
    reviewOn: string;
    heading: Dual;
    events: {when: string; label: Dual; text: Dual}[];
  };
  topics: Topic[];
  stack: string[];
  question: Dual;
  motivation: Dual;
  method: (Dual & { printHeading?: Dual })[];
  finding: Dual;
  limit: Dual;
  next: Dual;
  role: Dual;
  links: Source[];
};
// Named sources survive changes to the order of the web bibliography.
// Only explicitly captioned paragraphs are part of the one-page print summary.
const printStep = (heading: Dual, en: string, cs: string) => ({ printHeading: heading, en, cs });
const source = (id: string, href: string, en: string, cs: string, kind: Source["kind"] = "proof"): Source => ({ id, href, label: tr(en, cs), kind });
const hugo = "Hugo Kubíček";
const individual = tr("Individual · Hugo Kubíček", "Samostatná práce · Hugo Kubíček");
const entries: Study[] = [
  {
    id: "energomapa",
    title: tr("EnergoMapa Česka", "EnergoMapa Česka"),
    summary: tr("A Czech energy atlas that puts solar potential, installed power and public charging on the same map.",
      "Energetický atlas Česka propojuje solární potenciál, instalovaný výkon a veřejné dobíjení na jedné mapě."),
    status: tr("Public atlas · v0.6.1", "Veřejný atlas · v0.6.1"),
    date: tr("27 Oct – 7 Nov 2026", "27. 10. – 7. 11. 2026"),
    credit: individual, attribution: "individual", people: [hugo], topics: ["data", "engineering"],
    stack: ["Python", "JavaScript", "GeoJSON", "CSV"],
    question: tr("Do the same regions lead in solar potential and installed capacity?",
      "Vedou stejné kraje v solárním potenciálu i instalovaném výkonu?"),
    motivation: tr("A sunny region may have few licensed installations. A map of generation alone cannot distinguish weather, investment and gaps in a registry. The atlas lets readers look at those layers separately.",
      "I slunný kraj může mít málo licencovaných elektráren. Ze samotné výroby nepoznáme vliv počasí, investic ani neúplných registrů. V atlasu se proto dají jednotlivé vrstvy prohlížet zvlášť."),
    method: [
      printStep(tr("Data pipeline", "Zpracování dat"), "Python checks file integrity, matches area codes and records units, dates and coverage. Data come from the Czech Statistical Office, energy regulator ERÚ, Ministry of Industry and Trade and the European Commission’s PVGIS model.",
        "Python ověřuje kontrolní součty vstupních souborů, páruje územní kódy a zapisuje katalog s jednotkami, daty a pokrytím. Využívá data ČSÚ, ERÚ a MPO i model PVGIS Evropské komise."),
      printStep(tr("Aggregation", "Agregace"), "The browser loads map shapes and indicators on demand. It sums reported capacity and weights solar yield by area. Missing values stay missing. Readers can set weights to rank sites.",
        "Prohlížeč načítá geometrii krajů a zvolené metriky až podle potřeby. Výkon sčítá za dostupná území, modelovou solární výrobu váží rozlohou. Chybějící záznamy zůstávají prázdné. V analytickém panelu si čtenář může seřadit lokality podle vlastních vah."),
    ],
    finding: tr("South Moravia leads in modelled yield per installed kilowatt-peak and recorded solar capacity. They cover different dates and areas. For capacity per resident, the leader depends on which population we count.",
      "V tomto snímku vychází na jižní Moravě nejvyšší modelová roční výroba na jeden kWp i největší součet přiřazeného výkonu fotovoltaických elektráren. U výkonu na obyvatele ale o prvním místě rozhoduje i to, koho započítáme do jmenovatele."),
    limit: tr("PVGIS estimates the climate at a representative point in each area. It cannot resolve the slope or shading of a specific roof. ERÚ lists licensed capacity. Its absence cannot establish that an area has no solar panels.",
      "PVGIS odhaduje podmínky v reprezentativním bodě území. Sklon ani zastínění konkrétní střechy nezná. Registr ERÚ zachycuje licencovaný výkon. Z chybějícího záznamu nelze vyvodit, že v obci žádné panely nejsou."),
    next: tr("Compare like-for-like snapshots and test how missing registry entries change regional rankings before using the map to screen sites.",
      "Před výběrem lokalit porovnat časově shodné snímky a otestovat, jak se pořadí krajů mění při neúplném registru."),
    role: tr("Hugo published the data pipeline, browser application and methodology. The public history predates the Energy Olympiad final. At the final the team worked on a separate island model.",
      "Hugo zveřejnil datové zpracování, aplikaci i metodiku. Veřejná historie předchází finále Energetické olympiády. V něm tým pracoval na samostatném modelu ostrova."),
    links: [
      source("atlas", sources.atlas, "Open the atlas (Czech)", "Otevřít celý atlas", "demo"),
      source("code", repo + "energomapa-cr", "Source code", "Zdrojový kód", "repo"),
      source("solar", energySource + "public/data/metrics/solar_capacity.json", "Solar data · ERÚ", "Přiřazený výkon · ERÚ"),
      source("territories", energySource + "public/data/territories.json", "Territories and population", "Území a počty obyvatel"),
      source("model", energySource + "docs/data-model.md", "Data model", "Datový model"),
      source("scoring", energySource + "docs/analytics.md", "Methods and scoring", "Metody a výpočet skóre"),
      source("coverage", energySource + "docs/verification.md", "Verification and coverage", "Ověření a pokrytí"),
      source("permissions", energySource + "docs/data-permissions.md", "Data sources and permissions", "Zdroje a oprávnění k datům"),
    ],
  },
  {
    id: "yezam",
    title: tr("YEZAM", "YEZAM"),
    summary: tr("A music recognition lab that lets you follow a sound from a wave to a match, and see why a quieter recording can win.",
      "Laboratoř rozpoznávání hudby ukazuje cestu od zvukové vlny ke shodě i to, proč někdy vyhraje tišší nahrávka."),
    status: tr("Lab prototype · 1.0", "Laboratorní prototyp · 1.0"),
    date: tr("November 2026", "Listopad 2026"),
    credit: individual, attribution: "individual", people: [hugo], topics: ["engineering", "education", "creative"],
    stack: ["TypeScript", "Web Audio", "IndexedDB"],
    question: tr("Why does an excerpt match?", "Jak ukázat, proč se úryvek shoduje?"),
    motivation: tr("Imagine recording two songs playing at once. Finding one of them is a different task from identifying the louder one. Hugo built a lab where a visitor can stop at each step and see what the recogniser is actually counting.",
      "Představte si, že nahráváte dvě skladby, které hrají zároveň. Poznat jednu z nich je jiný úkol než určit tu hlasitější. V Hugově laboratoři se dá každý krok zastavit a prohlédnout si, co algoritmus vlastně počítá."),
    method: [
      tr("YEZAM converts an excerpt to one channel at 11,025 samples per second. It analyses overlapping windows of 2,048 samples, moving 256 samples at a time. A Hann window softens the edges before each Fourier transform. The resulting spectrogram shows how the frequencies change over time.",
        "YEZAM převede úryvek na jeden kanál s 11 025 vzorky za sekundu. Zpracovává překrývající se úseky po 2 048 vzorcích s posunem o 256 vzorků. Před Fourierovou transformací ztlumí okraje každého úseku Hannovým oknem. Vzniklý spektrogram ukazuje, jak se v čase mění zastoupení frekvencí."),
      tr("Each fingerprint links a local peak to a later peak. It encodes both frequency bins and their separation in time. When the same pair occurs in the index, the two anchor times give a possible starting point for the excerpt.",
        "Každý otisk spojuje místní maximum s jedním pozdějším. Kóduje obě frekvenční pásma a časovou vzdálenost mezi vrcholy. U stejné dvojice v indexu stačí odečíst časy prvních vrcholů a získáme možný začátek úryvku."),
      tr("A cluster of similar offsets is useful evidence. The recogniser also checks how distinctive the pairs are, how widely they span the excerpt and whether many share a single anchor. When the evidence is weak or ambiguous, it can decline to name a recording.",
        "Shluk podobných posunů podporuje shodu. Rozhoduje také vzácnost dvojic, jejich rozložení v úryvku a to, zda více dvojic nesdílí jediný výchozí vrchol. Při slabých nebo nejednoznačných důkazech může algoritmus odpověď odmítnout."),
    ],
    finding: tr("In Hugo’s 40-query test, the lab rejected all 34 inputs that should have no match. It identified the intended foreground recording and offset in five of six known queries. In the sixth it selected the quieter recording that was also present. The test failed on that case.",
      "V Hugově testu se 40 dotazy laboratoř správně odmítla všech 34 vstupů bez očekávané shody. U pěti ze šesti známých úryvků našla nahrávku v popředí i správný posun. V poslední směsi vybrala druhou, tišší nahrávku. Kvůli tomuto případu test neprošel."),
    limit: tr("The 34 negatives were 20 unindexed generated examples, 12 noise, mixture or rearrangement controls and two processed excerpts. These are local results with simulated distortions. They do not measure performance in a crowded room. An overlap score is a fraction of fingerprints, not the probability of a correct answer.",
      "Mezi 34 zápornými příklady bylo 20 generovaných ukázek mimo index, 12 kontrol se šumem, směsmi či přeskupeným zvukem a dva upravené úryvky. Místní testy se simulovaným zkreslením nevypovídají o úspěšnosti v rušné místnosti. Skóre překryvu udává podíl otisků a nelze je číst jako pravděpodobnost správné odpovědi."),
    next: tr("Vary the level of each source in a controlled mix. Report whether the system finds any source, the intended foreground, or neither. Then repeat with a physical microphone.",
      "Ve směsi postupně měnit hlasitost obou zdrojů. Zvlášť vyhodnotit rozpoznání libovolného zdroje, požadovaného popředí a odmítnutí. Pak totéž zopakovat s mikrofonem v místnosti."),
    role: tr("Hugo Kubíček built YEZAM as an individual project. The 1.0 release carries the team name. Hugo confirmed he was the sole student author. OpenAI Codex helped with implementation, tests and documentation. Recognition uses deterministic signal processing. The code and test log are private. This exercise uses new, synthetic timings.",
      "YEZAM je samostatný projekt Huga Kubíčka. Ve verzi 1.0 je uveden název týmu. Hugo potvrdil, že byl jediným studentským autorem. S implementací, testy a dokumentací pomáhal OpenAI Codex. Rozpoznávání stojí na deterministickém zpracování signálu. Kód i protokol testů jsou neveřejné. Cvičení zde používá nová, umělá časová data."),
    links: [
      source("wang", "https://www.princeton.edu/~cuff/ele201old2015/files/Wang03-shazam.pdf", "Landmark matching · A. Wang, ISMIR 2003 · PDF", "Párování vrcholů · A. Wang, ISMIR 2003 · PDF"),
      source("web-audio", "https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Basic_concepts_behind_Web_Audio_API", "Audio processing in a browser · MDN", "Zpracování zvuku v prohlížeči · MDN"),
    ],
  },
  {
    id: "clearmessage", title: tr("ClearMessage", "ClearMessage"),
    summary: tr("Hugo Kubíček’s prototype explains what makes a message suspicious and suggests a next step. His individual entry placed second at EvoHacks2026.",
      "Prototyp Huga Kubíčka vysvětlí, proč zpráva působí podezřele, a nabídne další krok. Hugo s tímto samostatným projektem získal druhé místo na EvoHacks2026."),
    status: tr("Research prototype", "Výzkumný prototyp"), date: tr("10–11 Oct 2026", "10.–11. 10. 2026"),
    credit: individual, attribution: "individual", people: [hugo], topics: ["ai", "engineering", "education"],
    stack: ["React", "TypeScript", "Tesseract.js", "FastAPI", "scikit-learn"],
    question: tr("What should a reader do after a warning?", "Co má čtenář udělat po varování?"),
    motivation: tr("A warning score leaves the hardest part to the reader. Hugo wanted the interface to explain the cue, acknowledge uncertainty and give someone a way to ask for a second opinion.",
      "Samotné číslo nechává nejtěžší rozhodnutí na čtenáři. Hugo chtěl vysvětlit konkrétní varovné znaky, přiznat nejistotu a usnadnit žádost o druhý názor."),
    method: [
      printStep(tr("Interface", "Rozhraní"), "In the local app, a reader can check the text extracted from a screenshot in the browser. The FastAPI service then combines a text classifier with rules that highlight cues in the confirmed text.",
        "V lokální aplikaci čtenář nejdřív zkontroluje text, který prohlížeč rozpoznal na snímku. Služba FastAPI poté propojí textový klasifikátor s pravidly pro označení konkrétních znaků v potvrzeném textu."),
      printStep(tr("Training and test", "Trénování a test"), "The evaluation set aside 98 conflicting records from the Mishra and Soni corpus. The remaining 5,873 messages split into 4,112 for training, 881 for validation and 880 for testing. The selected model paired word and character TF-IDF features with logistic regression.",
        "Z korpusu autorů Mishra a Soni bylo vyřazeno 98 rozporných záznamů. Ze zbývajících 5 873 zpráv sloužilo 4 112 k trénování, 881 k validaci a 880 k testování. Vybraný model spojil slovní a znakové příznaky TF-IDF s logistickou regresí."),
    ],
    finding: tr("The classifier scored 0.864 macro-F1, an average across three classes, on a previously used test set. It still needs an independent test on new messages. It assigned 74 of 88 labelled phishing messages to the correct class, 11 to spam and three to ordinary messages. Hugo placed second in the online AI for Automation hackathon.",
      "Průměr F1 přes tři třídy (macro-F1) byl na dříve použité sadě 0,864. Nezávislý test na nových zprávách dosud chybí. Z 88 phishingových SMS zařadil 74 správně, 11 mezi spam a tři mezi běžné zprávy. Hugo získal druhé místo v online hackathonu zaměřeném na automatizaci pomocí AI."),
    limit: tr("Class labels alone do not tell us who would see a warning. Without a language hint, the current application sent all 880 messages for review and completed no checks. The public demo replays a recorded example. The trained weights are unavailable.",
      "Z klasifikace nepoznáme, kdy aplikace zobrazí varování. Při neuvedeném jazyce předala všech 880 zpráv k posouzení a nedokončila žádnou kontrolu. Veřejné demo přehrává předem připravený příklad. Natrénované váhy nejsou dostupné."),
    next: tr("Test on fresh Czech and English samples separately. Ask readers to explain what action they would take after each warning.",
      "Otestovat nové české a anglické zprávy odděleně. Zjistit, jaký krok by čtenáři po jednotlivých varováních zvolili."),
    role: clearMessageCredit,
    links: [
      source("demo", sources.clear, "Play the recorded demo", "Přehrát zaznamenané demo", "demo"),
      source("code", repo + "clearmessage-evohacks", "Source code", "Zdrojový kód", "repo"),
      source("award", sources.evo, "Devpost · 2nd place", "Devpost · 2. místo"),
      source("evaluation", messageSource + "docs/MODEL_CARD.md", "Model and evaluation", "Model a vyhodnocení"),
      source("counts", messageSource + "docs/data/approved-model-audit-v1.json", "Original test counts · JSON", "Původní výsledky testu · JSON"),
      source("dataset", "https://data.mendeley.com/datasets/f45bkkt8pr/1", "Dataset · Mishra and Soni, 2022", "Datová sada · Mishra a Soni, 2022"),
      source("limits", messageSource + "docs/PUBLISHING.md", "Public demo limitations", "Omezení veřejné ukázky"),
      source("notes", messageSource + "docs/submission/DEVPOST.md", "Development notes", "Poznámky k vývoji"),
    ],
  },
  {
    id: "democraticon", title: tr("DemocraTICon", "DemocraTICon"),
    summary: tr("A seven-lesson course about pluralism, told through a disagreement in a flower club. Third in the national final in Olomouc.",
      "Sedm lekcí o pluralismu na příběhu neshody v květinovém klubu. Třetí místo v celostátním finále v Olomouci."),
    status: tr("Published course", "Zveřejněný kurz"), date: tr("Jan – Apr 2026", "Leden až duben 2026"),
    credit: tr("Team · Tým Trampolín", "Společná práce · Tým Trampolín"), attribution: "team", people: [hugo, "Daniel Voženílek", "Vojtěch Čakrt"],
    topics: ["education", "creative"], stack: ["ELBOT", "Moodle", "Python", "FFmpeg"],
    question: tr("How can a short story make pluralism tangible?", "Jak přiblížit pluralismus pomocí krátkého příběhu?"),
    motivation: tr("An abstract definition is easy to repeat and hard to apply. We wanted a familiar setting where people disagree and still have to make a decision together.",
      "Abstraktní definice se snadno opakuje, ale hůř používá. Hledali jsme známé prostředí, kde se lidé neshodnou, a přesto se potřebují společně rozhodnout."),
    method: [
      printStep(tr("Story structure", "Stavba příběhu"), "We chose a flower club as the setting. The course moves from a disagreement to different points of view, then checks understanding with short exercises. ELBOT lists seven lessons and an estimated twelve minutes for the public and older learners. The public page shows the course outline.",
        "V květinovém klubu sledujeme spor a různé pohledy na něj. Krátká cvičení ověřují porozumění. Veřejný přehled na ELBOTu uvádí sedm lekcí pro seniory a veřejnost s délkou přibližně dvanáct minut."),
      printStep(tr("Production", "Tvorba obsahu"), "We wrote the material and assembled the activities on the existing ELBOT learning platform. Our accompanying production notes describe AI-assisted images and video, Python and FFmpeg. The public showcase contains two video samples.",
        "Připravili jsme obsah a sestavili aktivity na existující vzdělávací platformě ELBOT. V doprovodné dokumentaci popisujeme tvorbu obrazů a videí s pomocí AI, Pythonu a FFmpegu. Veřejná ukázka obsahuje dvě videa."),
    ],
    finding: tr("The team won the Prague qualifying round with 65 points. In Olomouc on 9–10 April, the team placed third among 11 finalists. The opening round involved 318 teams from 65 schools.",
      "S 65 body jsme vyhráli pražské kolo. Ve dnech 9.–10. dubna jsme v Olomouci obsadili třetí místo mezi 11 finalisty. Do prvního kola se zapojilo 318 týmů z 65 škol."),
    limit: tr("The jury ranked the competition entries. That result tells us little about what learners remember from the course. We have no measured completion or retention rate.",
      "Porota hodnotila soutěžní práci. Z umístění nelze určit, co si lidé z kurzu zapamatují. Dokončení kurzu ani zapamatování látky jsme neměřili."),
    next: tr("Try the course with older learners and ask them to apply its ideas to a new disagreement a week later.",
      "Vyzkoušet kurz se staršími účastníky a po týdnu je nechat použít poznatky při řešení jiného sporu."),
    role: tr("The school lists Hugo Kubíček, Daniel Voženílek and Vojtěch Čakrt on the Prague roster. Hugo and Daniel represented the team in Olomouc. They describe practising with AI on the team’s fundraising site and making two videos. ELBOT credits the team for the course.",
      "Na pražské soupisce škola uvádí Huga Kubíčka, Daniela Voženílka a Vojtěcha Čakrta. V Olomouci tým zastupovali Hugo a Daniel. V rozhovoru popisují, jak si programování s AI nacvičili na webu pro podporovatele a jak vznikala dvě videa. ELBOT připisuje kurz celému týmu."),
    links: [
      source("course", sources.course, "Course outline (Czech)", "Veřejný popis kurzu", "demo"),
      source("results", sources.democracy, "Official 2026 results", "Oficiální výsledky 2026"),
      source("prague", sources.prague, "Prague standings · PDF", "Pořadí v Praze · PDF"),
      source("roster", sources.teamRoster, "Team roster · SHAKE", "Složení týmu · SHAKE"),
      source("website", sources.lookupWeb, "Building the first site · LookUp #7, 14:02 (Czech)", "Tvorba prvního webu · LookUp č. 7, 14:02"),
      source("film", sources.lookupVideos, "Filming with a teacher · LookUp #7, 5:10 (Czech)", "Natáčení s učitelem · LookUp č. 7, 5:10"),
      source("final", sources.ceremony, "Final report · SHAKE", "Zpráva z finále · SHAKE"),
      source("samples", repo + "democraticon-showcase", "Video samples and notes", "Videoukázky a dokumentace"),
    ],
  },
  {
    id: "triple-t",
    title: tr("Triple T", "Triple T"),
    summary: tr("A visual instrument built in Rust. An editor, a live preview and a projection window share one description of the scene.",
      "Vizuální nástroj v Rustu. Editor, živý náhled i projekční okno vycházejí z jednoho popisu scény."),
    status: tr("Studio prototype", "Prototyp studia"),
    date: tr("December 2026", "Prosinec 2026"),
    credit: tr("Team project · Hugo Kubíček", "Týmový projekt · Hugo Kubíček"),
    attribution: "contributor", people: [hugo], topics: ["creative","engineering"],
    stack: ["Rust", "wgpu", "WGSL", "Metal"],
    question: tr("Does 29 frames per second look smooth?", "Stačí pro plynulý obraz 29 snímků za sekundu?"),
    motivation: tr("A small pause is easy to miss in a summary and hard to miss on a large screen. For an audiovisual set we wanted to change a scene while it was running and understand where the image fell behind.",
      "V souhrnném čísle se krátká pauza snadno ztratí. Na projekční ploše si jí všimne každý. Pro audiovizuální set jsme chtěli umět měnit scénu za běhu a zjistit, kdy obraz zaostává."),
    method: [
      tr("A graph describes the sources, effects and final output. One Rust process checks edits before replacing a running graph. It follows connections back from the output to find which passes to render on the GPU. An effect that feeds its previous image back into itself has to retain that history.",
        "Graf popisuje zdroje, efekty a výstup. Jeden proces v Rustu zkontroluje úpravy před výměnou běžícího grafu. Od výstupu postupuje zpět po spojích a určí, které kroky vykreslí grafický procesor. Efekt se zpětnou vazbou potřebuje uchovat obraz z minulého kroku."),
      tr("The web editor receives preview frames as JPEGs. A later native path presents the output texture directly through Metal. The two paths have different clocks. Drawing into a browser canvas, presenting a GPU texture and lighting a physical screen are three distinct events.",
        "Webový editor přijímá náhledy ve formátu JPEG. Později přibyl přímý výstup přes Metal. Obě cesty měří čas jinde. Zápis do plátna prohlížeče, předání textury k zobrazení a rozsvícení projekční plochy jsou tři různé události."),
    ],
    finding: tr("In one private 1920 × 1080 browser test on an Apple M5, 9,027 active preview draws averaged 29.32 frames per second. Ten gaps exceeded 100 ms. The longest was 210.1 ms. The exported video includes the lead-in and tail, for 9,030 frames in total.",
      "Při jednom interním testu v prohlížeči v rozlišení 1 920 × 1 080 na Apple M5 vyšel průměr z 9 027 aktivních vykreslení na 29,32 snímku za sekundu. Deset mezer přesáhlo 100 ms. Nejdelší trvala 210,1 ms. Video včetně úvodu a konce obsahovalo 9 030 snímků."),
    limit: tr("These are local measurements of the INTERCEPT test set. Gaps between browser draws do not establish dropped video frames. In a separate test, 12 pairs of native and reference images matched byte for byte. That checks the sampled images only. We have no measurements from a live venue.",
      "Jde o místní měření testovacího setu INTERCEPT. Mezery v náhledu nedokazují ztrátu snímků videa. V samostatné zkoušce se 12 dvojic z přímého a referenčního výstupu shodovalo po bajtech. To ověřuje jen vybrané obrazy. Měření z živé produkce nemáme."),
    next: tr("Run both output paths for the full set on the same hardware. Compare the distribution of frame intervals and measure the actual projector separately.",
      "Na stejném zařízení přehrát celý set oběma výstupními cestami. Porovnat rozdělení intervalů mezi snímky a zvlášť změřit skutečnou projekci."),
    role: tr("Triple T is a Tým Trampolín experiment. The local development history credits Hugo Kubíček with the studio revisions. Development and scene editing involved Codex and tools connected through MCP. The studio source and test logs are unpublished. The silent visual study is original to this portfolio.",
      "Triple T je experiment Týmu Trampolín. V místní historii vývoje je u verzí studia uveden Hugo Kubíček. Na vývoji a úpravách scén se podílel Codex a nástroje připojené přes MCP. Kód studia ani testovací protokoly nejsou veřejné. Tichá vizuální ukázka vznikla pro toto portfolio."),
    links: [
      source("wgpu", "https://wgpu.rs/", "wgpu · library and backends", "wgpu · knihovna a podporovaná rozhraní"),
      source("metal", "https://developer.apple.com/documentation/metal/mtldrawable/presentedtime", "Metal · presentation timestamps", "Metal · časové značky zobrazení"),
    ],
  },
  {
    id: "tt-decin", title: tr("Děčín Migration Atlas", "Atlas migrace"),
    summary: tr("Twenty-six years of arrivals and departures in 354 municipalities of the Ústí nad Labem Region. A map and a test of forecasts for 2022.",
      "Příchody a odchody obyvatel 354 obcí Ústeckého kraje v průběhu 26 let. Mapa a test předpovědí pro rok 2022."),
    status: tr("Hackathon study", "Hackathonová studie"), date: tr("23–24 Oct 2026", "23.–24. 10. 2026"),
    credit: tr("Hackathon · Hugo Kubíček and Honza Smrž", "Hackathon · Hugo Kubíček a Honza Smrž"),
    attribution: "published", people: [hugo], attendees: ["Honza Smrž"],
    topics: ["data", "ai"], stack: ["Python", "JavaScript", "GeoJSON", "CSV"],
    question: tr("Would a more complicated model have forecast migration better?", "Předpověděl by složitější model migraci lépe?"),
    motivation: tr("A regional total can mask very different changes in neighbouring towns. The project makes local changes visible and asks how much of 2022 could have been anticipated from earlier years.",
      "Krajský součet může zakrýt úplně odlišný vývoj v sousedních městech. Projekt ukazuje místní změny a zkoumá, nakolik šlo rok 2022 předvídat z dřívějších let."),
    method: [
      printStep(tr("Mapping", "Mapování"), "The atlas links each area’s geometry to annual counts of arrivals, departures and their difference. An adjacent cluster view groups neighbouring municipalities with similar characteristics. A separate analysis compares migration with six investment proposals.",
        "Atlas spojuje územní geometrii s ročními počty přistěhovalých, vystěhovalých a jejich rozdílem. Druhá mapa seskupuje sousední obce s podobnými vlastnostmi. Samostatná analýza sleduje migraci ve vztahu k šesti investičním záměrům."),
      printStep(tr("Backtesting", "Zpětné testy"), "The retrospective forecast used history through 2021. For each historical test year the selector chose a model using only earlier errors. Candidates included a moving average, a damped trend and regression models. The 2022 scenario was then compared with observed values.",
        "Zpětná předpověď vycházela z historie do roku 2021. Pro každý testovaný rok se model vybíral jen podle dřívějších chyb. Mezi kandidáty byly klouzavý průměr, tlumený trend i regresní modely. Scénář pro rok 2022 se pak porovnal se skutečností."),
    ],
    finding: tr("The public data contain 9,204 municipality-year records from 2000 to 2025. In historical tests, more complex models did not consistently outperform the simple baselines.",
      "Veřejná data zahrnují 9 204 záznamů za jednotlivé obce a roky 2000–2025. Složitější modely v historických testech nepřekonávaly jednoduché předpovědi soustavně."),
    limit: tr("Counts cannot reveal individual routes between towns or isolate a cause for the 2022 gap. The reports share the outputs, but the training scripts and checkpoints needed to refit the models are absent.",
      "Součty neukazují, kdo se stěhoval mezi konkrétními obcemi, ani neurčují příčinu odchylky v roce 2022. Zveřejněné zprávy obsahují výstupy. K opakování tréninku chybějí skripty a uložené stavy modelů."),
    next: tr("Package the training steps and run the same comparison across additional held-out years.",
      "Zveřejnit postup trénování a zopakovat srovnání na dalších předem odložených letech."),
    role: tr("The team confirms Hugo Kubíček and Honza Smrž entered the 2026 Děčín hackathon together. Hugo published TT-Decin. Public records do not show how they split the work or where they placed.",
      "Podle údajů týmu se Hugo Kubíček a Honza Smrž společně zúčastnili hackathonu ML/AI na ČVUT v Děčíně v roce 2026. Hugo zveřejnil TT-Decin. Rozdělení práce ani umístění dvojice veřejné zdroje nedokládají."),
    links: [
      source("map", sources.migration, "Open the map (Czech)", "Otevřít mapu", "demo"),
      source("code", repo + "TT-Decin", "Code and data", "Kód a data", "repo"),
      source("cluster", pages + "TT-Decin/klastry/", "Cluster atlas", "Atlas shluků"),
      source("slides", pages + "TT-Decin/prezentace/", "Presentation", "Prezentace"),
      source("scores", decinSource + "reports/migration_2022/RESULTS.md", "Forecast results", "Výsledky předpovědi"),
      source("method", decinSource + "reports/migration_2022/METHODOLOGY.md", "Method and limitations", "Metoda a omezení"),
      source("event", sources.ml, "FJFI · hackathon", "FJFI · hackathon"),
    ],
  },
  {
    id: "nokitchen", title: tr("NoKitchen", "NoKitchen"),
    summary: tr("A food-bank planner that checks whether families can store, open and cook the food they receive. Built around a simulated week.",
      "Plánovač pro potravinové banky ověřuje, zda si rodiny mohou potraviny uskladnit, otevřít a uvařit. Pracuje s modelovým týdnem."),
    status: tr("Simulation · v1.4.1", "Simulace · v1.4.1"), date: tr("November 2026", "Listopad 2026"),
    credit: tr("Tým Trampolín · Submitted by Hugo Kubíček", "Tým Trampolín · Přihlásil Hugo Kubíček"),
    attribution: "release", people: [hugo], topics: ["engineering", "data"], stack: ["TypeScript", "React", "Vite", "Vitest"],
    question: tr("How much should a meal plan change for one extra serving?", "Kolik změn v jídelníčku stojí jedna porce navíc?"),
    motivation: tr("A tin is little use without an opener. A large pack can go to waste in a household without refrigeration. The planner considers the conditions in a home before allocating a donation.",
      "Plechovka bez otvíráku moc nepomůže. Velké balení se v domácnosti bez lednice může zkazit. Plánovač proto před rozdělením zásob zohledňuje vybavení domácnosti."),
    method: [
      printStep(tr("Constraints", "Podmínky"), "Eight fictional households with 18 people request three meals per day for a week. Each batch has a package size, storage rules and an expiry date. The planner checks these against each kitchen’s equipment and access to utilities.",
        "Osm fiktivních domácností s 18 lidmi potřebuje tři jídla denně po celý týden. U každé šarže plánovač porovná velikost balení, podmínky skladování a trvanlivost s vybavením domácnosti a dostupností energií."),
      printStep(tr("Allocation", "Přidělování"), "A deterministic search generates alternatives in the browser. The interface separates draft plans from approved reservations. A coordinator can compare the number of portions, their distribution and how many existing meals would change.",
        "Omezené deterministické prohledávání vytváří varianty přímo v prohlížeči. Rozhraní odděluje návrhy od schválených rezervací. Koordinátor porovná počet a rozdělení porcí i počet změn v dřívějším plánu."),
    ],
    finding: tr("The documented baseline covers 297 of 378 requested servings. Adding twelve 200 g packs of chickpeas gets to 309 without disturbing existing meals. Replanning reaches 310 but drops two previous meals and alters 28 other assignments.",
      "Výchozí plán pokrývá 297 z 378 požadovaných porcí. Dvanáct dvousetgramových balení cizrny zvýší pokrytí na 309 bez zásahu do dosavadních jídel. Nové rozdělení nabídne 310 porcí, ale dvě původní jídla odebere a dalších 28 přidělení změní."),
    limit: tr("These are synthetic scenarios. The planner does not establish a global optimum or dietary adequacy. No field deployment or food-bank partnership is claimed.",
      "Všechny scénáře používají umělá data. Postup nezaručuje globální optimum ani výživovou dostatečnost. Jde o demonstraci bez doloženého provozu v potravinové bance."),
    next: tr("Ask coordinators how they weigh disruption against extra portions and compare those choices with the planner’s ranking.",
      "Zjistit, jak koordinátoři poměřují zásahy do plánu s počtem porcí navíc, a jejich volbu porovnat s pořadím variant v programu."),
    role: tr("Hugo submitted NoKitchen to EvoHacks 2. The public release credits Tým Trampolín and uses a shared release identity, so individual implementation tasks are not assigned here.",
      "Hugo přihlásil NoKitchen do EvoHacks 2. Veřejná verze uvádí Tým Trampolín a vydání mají společný technický účet. Jednotlivé části implementace proto konkrétním členům nepřipisujeme."),
    links: [
      source("planner", sources.kitchen, "Try the planner", "Vyzkoušet plánovač", "demo"),
      source("code", repo + "nokitchen", "Source code", "Zdrojový kód", "repo"),
      source("decisions", kitchenSource + "docs/decision-results-1.4.1.json", "Decision records · JSON", "Záznamy rozhodnutí · JSON"),
      source("model", kitchenSource + "docs/data-model.md", "Data model", "Datový model"),
      source("scenarios", kitchenSource + "docs/results-1.3.1.md", "Scenario results · 1.3.1", "Výsledky scénářů · 1.3.1"),
      source("tests", kitchenSource + "docs/verification-1.4.1.md", "Verification · 1.4.1", "Ověření · 1.4.1"),
    ],
  },
  {
    id: "silent-night", title: tr("Operation: Silent Night", "Operation: Silent Night"),
    summary: tr("A fictional Christmas flight told through a 3D globe, a searchable itinerary and bilingual dispatches on one clock.",
      "Fiktivní vánoční let na 3D glóbu. Prohledávatelnou trasu a dvojjazyčná hlášení řídí společný čas."),
    status: tr("Released · v2.10.0", "Vydáno · v2.10.0"), date: tr("December 2026", "Prosinec 2026"),
    credit: tr("Tým Trampolín · team release", "Tým Trampolín · týmové vydání"), attribution: "release", people: [hugo],
    topics: ["creative", "engineering"], stack: ["React", "Three.js", "GeoNames", "Web Workers"],
    question: tr("How does a story keep its place when a visitor arrives halfway through?", "Jak se zapojit do příběhu, když dorazíte v polovině?"),
    motivation: tr("At the Prague stop, a viewer in Honolulu sees 07:21 on 24 December. On Kiritimati the clock also reads 07:21, but the date is 25 December. Both viewers should join the same scene in Prague. How do you keep that sequence intact on replay?",
      "Při zastávce v Praze je v Honolulu 24. prosince 07:21. Na ostrově Kiritimati je také 07:21, ale už 25. prosince. Diváci na obou místech mají vidět stejnou scénu v Praze. Jak zachovat pořadí i při přehrávání?"),
    method: [
      printStep(tr("Architecture", "Architektura"), "Each stop stores the seconds elapsed since launch. Adding that interval to 05:00 UTC on 24 December gives the same arrival for everyone. Three.js draws the flight, a worker supports the radar and a search index holds 5,173,476 place records from GeoNames.",
        "Každá zastávka má uložený počet sekund od startu 24. prosince v 05:00 UTC. Po jejich přičtení vyjde všem stejný okamžik příletu. Let vykresluje Three.js, radar má vlastní pracovní vlákno a vyhledávací index obsahuje 5 173 476 záznamů míst z GeoNames."),
      printStep(tr("Replay", "Přehrávání"), "The December event ran to a fixed schedule. Demo and replay modes let visitors revisit the route independently of the calendar. The English and Czech dispatches include synthetic voices, and the story uses AI-generated imagery.",
        "Prosincové vyprávění mělo pevný časový plán. Díky ukázce a přehrávání se k trase dá vrátit i po skončení. Anglická a česká hlášení využívají syntetické hlasy, příběh také obsahuje obrazy vytvořené pomocí AI."),
    ],
    finding: tr("The 27-hour flight has 1,014 scheduled stops. The last 217 fall on 25 December in UTC, yet all arrive on 24 December by local clocks. A separate check by Codex found 88 backward steps with IANA 2026e and 90 with 2026f. Only the two Cuban arrival times changed.",
      "Let má za 27 hodin 1 014 zastávek. Posledních 217 připadá podle UTC na 25. prosince, podle místního času všechny na 24. prosince. Codex při dodatečném přepočtu napočítal 88 kroků zpět s pravidly IANA 2026e a 90 s vydáním 2026f. Změnily se pouze oba kubánské přílety."),
    limit: tr("The route and counters belong to a work of fiction. The repository contains the distributed application, with no complete source build for independent reproduction.",
      "Trasa i počítadla jsou součástí fikce. Repozitář obsahuje distribuovanou aplikaci, bez úplných vývojových zdrojů pro nezávislé sestavení."),
    next: tr("Test how well the replay explains time jumps, including for readers using a keyboard or a screen reader.",
      "Ověřit, nakolik jsou při přehrávání srozumitelné časové skoky, také při použití klávesnice nebo čtečky obrazovky."),
    role: tr("The production credits Tým Trampolín. Hugo Kubíček published the December builds. The release log does not assign individual roles for writing, audio or graphics.",
      "Dílo uvádí jako autora Tým Trampolín. Prosincová vydání zveřejnil Hugo Kubíček. Historie vydání nerozlišuje individuální podíly na scénáři, zvuku nebo grafice."),
    links: [
      source("story", sources.silent, "Explore the story", "Prozkoumat příběh", "demo"),
      source("build", repo + "santa", "Published build", "Publikovaná verze"),
      source("release", repo + "santa/commit/d78a99b6f0108b0b04445c6c5e4a8239fe0795a4", "Release notes", "Záznam vydání"),
      source("geodata", sources.geodata, "Geodata and credits", "Geodata a autoři"),
      source("index", sources.cityIndex, "Search index size", "Velikost vyhledávacího indexu"),
      source("plan", sources.timetable, "Flight plan · JS", "Letový plán · JS"),
      source("before", sources.clockBefore, "IANA · 2026e", "IANA · 2026e"),
      source("after", sources.clockAfter, "IANA · 2026f", "IANA · 2026f"),
    ],
  },
];

export const ongoing: (Study & { progress: NonNullable<Study["progress"]> })[] = [
  {
    id: "tour-de-app",
    title: tr("Tour de App", "Tour de App"),
    summary: tr("Hugo and Daniel are building a web app in the qualifying round of a competition for secondary school teams.",
      "Hugo s Danielem připravují webovou aplikaci do nominačního kola vývojářské soutěže pro středoškolské týmy."),
    status: tr("Qualifying round", "Nominační kolo"),
    date: tr("2026/27 season", "Ročník 2026/27"),
    credit: tr("Hugo Kubíček and Daniel Voženílek", "Hugo Kubíček a Daniel Voženílek"),
    attribution: "pair", people: [hugo, "Daniel Voženílek"], topics: ["engineering"], stack: [],
    progress: {
      asOf: "2026-12-29", reviewOn: "2027-01-15",
      heading: tr("The qualifying round", "Nominační kolo"),
      events: [
        {when:"2026-10", label:tr("October 2026","Říjen 2026"), text:tr("Team registration","Přihlášení týmu")},
        {when:"2026-11", label:tr("November and December","Listopad a prosinec"), text:tr("Test feedback","Zpětná vazba z testů")},
        {when:"2027-01-15", label:tr("15 January 2027","15. ledna 2027"), text:tr("Scheduled close of the round","Plánovaný konec kola")},
      ],
    },
    question: tr("What has the team reported?", "Co o průběhu víme od týmu?"),
    motivation: tr("In the online round, teams of two or three students work from a common brief. The organisers offer material on version control, containers and the two sides of a web app, the browser and the server.",
      "V online kole vyvíjejí dvoučlenné nebo tříčlenné týmy webovou aplikaci podle zadání. Pořadatel nabízí materiály k verzování, kontejnerům i vývoji v prohlížeči a na serveru."),
    method: [],
    finding: tr("The pair registered in October and received feedback on tests in November and December. The qualifying round is scheduled to close on 15 January 2027.",
      "Dvojice se přihlásila v říjnu. V listopadu a prosinci dostala zpětnou vazbu z testů. Nominační kolo má skončit 15. ledna 2027."),
    limit: tr("No result has been announced for the pair.",
      "Výsledek dvojice zatím není známý."),
    next: tr("If they qualify, the next round in February will involve working with a client.",
      "V případě postupu do únorového kola čeká Huga a Daniela jednání s klientem."),
    role: tr("The team confirms the pair’s participation and progress. The public sources below describe the competition and its dates. The solution and the division of work remain private during the round.",
      "Složení dvojice a dosavadní průběh potvrzuje tým. Veřejné odkazy níže dokládají podobu a termíny soutěže. Rozpracované řešení a rozdělení práce během kola zůstávají neveřejné."),
    links: [
      source("format", "https://www.podporatalentu.cz/databaze-aktivit/?aktivita=tour-de-app-2026-2027", "Format and eligibility · GoHigher", "Formát soutěže a účast · GoHigher"),
      source("schedule", "https://www.hackmania.cz/hackathony/tour-de-app-2026-27", "2026/27 schedule · Hackmania", "Harmonogram ročníku 2026/27 · Hackmania"),
    ],
  },
];

export const studies = entries;
// Only these five legacy entries have reviewed individual attribution.
const hugoArchive: Record<string, Topic[]> = {
  "website-studies": ["engineering", "creative"],
  "education-tools": ["education", "engineering"],
  "doom-bounce": ["creative", "engineering"],
  "real-estate-video": ["creative", "ai"],
  "ai-radio": ["creative", "ai"],
};
function archiveEntry(project: Project): Study {
  if (!Object.hasOwn(hugoArchive, project.id)) {
    throw new Error("Specify authorship and evidence for the new project " + project.id);
  }
  const { en, cs } = project.text;
  const radio = project.id === "ai-radio";
  const limits: Record<string, Dual> = {
    "doom-bounce": tr("Frame rate and controls vary by device. A game score is not a graphics benchmark.", "Plynulost a ovládání závisí na zařízení. Ze skóre hráče nelze hodnotit výkon grafiky."),
    "website-studies": tr("Self-initiated studies. No client engagement or conversion results are attached.", "Vlastní studie bez klientské objednávky nebo měření konverzí."),
    "education-tools": tr("We did not measure long-term effects on subject choice or academic performance.", "Dlouhodobý vliv na volbu předmětů ani studijní výsledky jsme neměřili."),
    "ai-radio": tr("No public benchmark or paper is available. The archive is separate from the paused broadcast.", "Veřejné srovnání modelů ani článek nejsou k dispozici. Hudební archiv je oddělený od pozastaveného vysílání."),
  };
  return {
    id: project.id, title: tr(en.title, cs.title), summary: tr(en.summary, cs.summary),
    status: tr(en.status, cs.status), date: radio ? tr("September 2026", "Září 2026") :
      project.id === "real-estate-video" ? tr("May – Sep 2026", "Květen až září 2026") : tr(project.year, project.year),
    credit: individual, attribution: "individual", people: [hugo], topics: hugoArchive[project.id], stack: project.stack,
    question: tr(en.why, cs.why), motivation: tr(en.made[0], cs.made[0]),
    method: [], finding: radio ? tr("The prototype combined generated audio with an automated radio host.", "Prototyp spojil generovaný zvuk s automatizovaným moderováním.") : tr(en.made[1] ?? en.made[0], cs.made[1] ?? cs.made[0]),
    limit: limits[project.id] ?? tr(en.note ?? "", cs.note ?? ""),
    next: radio ? tr("Compare running costs and audio quality before considering a restart.", "Před případným obnovením porovnat provozní náklady a kvalitu zvuku.") : tr(en.next, cs.next),
    role: tr("An individual project by Hugo Kubíček, presented in the team archive.", "Samostatná práce Huga Kubíčka v archivu týmu."),
    links: [
      ...project.links.map(link => ({ ...link, id: link.href, kind: link.kind ?? "demo" as const })),
      ...(project.studies ?? []).flatMap(item => [
        source(item.href, item.href, item.title, item.title, "demo"),
        source(item.repo, item.repo, item.title + " · code", item.title + " · kód", "repo"),
      ]),
    ],
  };
}
const featuredIds = new Set([...entries,...ongoing].map(p=>p.id));
export const archive = original.filter(project => !featuredIds.has(project.id)).map(archiveEntry);
export const portfolio = [...entries, ...ongoing, ...archive];
export function getStudy(id: string) {
  const item = portfolio.find(study => study.id === id);
  if (!item) throw new Error(`Unknown study: ${id}`);
  return item;
}
