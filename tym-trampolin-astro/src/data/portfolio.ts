import { projects as original, type Project, type Localized } from "./site.ts";
import { tr, sources, repo, pages, energySource, messageSource, kitchenSource, decinSource } from "./evidence.ts";

export type Topic = "data" | "ai" | "education" | "engineering" | "creative";
export const topics: Record<Topic, Localized<string>> = {
  data: tr("Data science", "Datová věda"),
  ai: tr("AI & ML", "AI a strojové učení"),
  education: tr("Education", "Vzdělávání"),
  engineering: tr("Engineering", "Vývoj"),
  creative: tr("Creative technology", "Kreativní technologie"),
};
type Dual = Localized<string>;
type Source = { href: string; label: Dual; kind: "demo" | "repo" | "proof" };
export type Study = {
  id: string;
  title: Dual;
  summary: Dual;
  status: Dual;
  date: Dual;
  credit: Dual;
  /** Linked credit profiles. Attribution distinguishes authorship from submitting or publishing. */
  people: string[];
  attribution: "individual" | "team" | "published";
  topics: Topic[];
  stack: string[];
  question: Dual;
  motivation: Dual;
  method: Dual[];
  finding: Dual;
  limit: Dual;
  next: Dual;
  role: Dual;
  links: Source[];
};
const source = (href: string, en: string, cs: string, kind: Source["kind"] = "proof"): Source => ({ href, label: tr(en, cs), kind });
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
    question: tr("Where does a good solar resource translate into installed capacity?",
      "Kde se dobré podmínky pro výrobu ze slunce promítají do instalovaného výkonu?"),
    motivation: tr("A sunny region may have few licensed installations. A map of generation alone cannot distinguish weather, investment and gaps in a registry. The atlas lets readers look at those layers separately.",
      "I slunný kraj může mít málo licencovaných elektráren. Ze samotné výroby nepoznáme vliv počasí, investic ani neúplných registrů. V atlasu se proto dají jednotlivé vrstvy prohlížet zvlášť."),
    method: [
      tr("Python checks file integrity, matches area codes and records units, dates and coverage. Data come from the Czech Statistical Office, energy regulator ERÚ, Ministry of Industry and Trade and the European Commission’s PVGIS model.",
        "Python ověřuje kontrolní součty vstupních souborů, páruje územní kódy a zapisuje katalog s jednotkami, daty a pokrytím. Využívá data ČSÚ, ERÚ a MPO i model PVGIS Evropské komise."),
      tr("The browser loads map shapes and indicators on demand. It sums reported capacity and weights solar yield by area. Missing values stay missing. Readers can set weights to rank sites.",
        "Prohlížeč načítá geometrii krajů a zvolené metriky až podle potřeby. Výkon sčítá za dostupná území, modelovou solární výrobu váží rozlohou. Chybějící záznamy zůstávají prázdné. V analytickém panelu si čtenář může seřadit lokality podle vlastních vah."),
    ],
    finding: tr("South Moravia leads in modelled yield per installed kilowatt-peak and recorded solar capacity. The two measures differ in unit, coverage and date.",
      "V tomto snímku vychází na jižní Moravě nejvyšší modelová roční výroba na jeden kWp i největší součet přiřazeného výkonu fotovoltaických elektráren. Ukazatele mají odlišné jednotky, pokrytí i období."),
    limit: tr("PVGIS estimates the climate at a representative point in each area. It cannot resolve the slope or shading of a specific roof. ERÚ lists licensed capacity. Its absence cannot establish that an area has no solar panels.",
      "PVGIS odhaduje podmínky v reprezentativním bodě území. Sklon ani zastínění konkrétní střechy nezná. Registr ERÚ zachycuje licencovaný výkon. Z chybějícího záznamu nelze vyvodit, že v obci žádné panely nejsou."),
    next: tr("Compare like-for-like snapshots and test how missing registry entries change regional rankings before using the map to screen sites.",
      "Před výběrem lokalit porovnat časově shodné snímky a otestovat, jak se pořadí krajů mění při neúplném registru."),
    role: tr("Hugo published the data pipeline, browser application and methodology. The public history predates the Energy Olympiad final. At the final the team worked on a separate island model.",
      "Hugo zveřejnil datové zpracování, aplikaci i metodiku. Veřejná historie předchází finále Energetické olympiády. V něm tým pracoval na samostatném modelu ostrova."),
    links: [
      source(sources.atlas, "Open the atlas (Czech)", "Otevřít celý atlas", "demo"),
      source(repo + "energomapa-cr", "Source code", "Zdrojový kód", "repo"),
      source(energySource + "docs/data-model.md", "Data model", "Datový model"),
      source(energySource + "docs/analytics.md", "Methods and scoring", "Metody a výpočet skóre"),
      source(energySource + "docs/verification.md", "Verification and coverage", "Ověření a pokrytí"),
      source(energySource + "docs/data-permissions.md", "Data sources and permissions", "Zdroje a oprávnění k datům"),
    ],
  },
  {
    id: "clearmessage", title: tr("ClearMessage", "ClearMessage"),
    summary: tr("A prototype that shows why a message looks suspicious and suggests a next step. Second place at EVOHACKS 2026.",
      "Prototyp vysvětlí, proč zpráva působí podezřele, a nabídne další krok. Druhé místo na EVOHACKS 2026."),
    status: tr("Research prototype", "Výzkumný prototyp"), date: tr("10–11 Oct 2026", "10.–11. 10. 2026"),
    credit: individual, attribution: "individual", people: [hugo], topics: ["ai", "engineering", "education"],
    stack: ["React", "TypeScript", "Tesseract.js", "FastAPI", "scikit-learn"],
    question: tr("What should a reader do after a warning?", "Co má čtenář udělat po varování?"),
    motivation: tr("A warning score leaves the hardest part to the reader. Hugo wanted the interface to explain the cue, acknowledge uncertainty and give someone a way to ask for a second opinion.",
      "Samotné číslo nechává nejtěžší rozhodnutí na čtenáři. Hugo chtěl vysvětlit konkrétní varovné znaky, přiznat nejistotu a usnadnit žádost o druhý názor."),
    method: [
      tr("In the local app, a reader can check the text extracted from a screenshot in the browser. The FastAPI service then combines a text classifier with rules that highlight cues in the confirmed text.",
        "V lokální aplikaci čtenář nejdřív zkontroluje text, který prohlížeč rozpoznal na snímku. Služba FastAPI poté propojí textový klasifikátor s pravidly pro označení konkrétních znaků v potvrzeném textu."),
      tr("The evaluation set aside 98 conflicting records from the Mishra and Soni corpus. The remaining 5,873 messages split into 4,112 for training, 881 for validation and 880 for testing. The selected model paired word and character TF-IDF features with logistic regression.",
        "Z korpusu autorů Mishra a Soni bylo vyřazeno 98 rozporných záznamů. Ze zbývajících 5 873 zpráv sloužilo 4 112 k trénování, 881 k validaci a 880 k testování. Vybraný model spojil slovní a znakové příznaky TF-IDF s logistickou regresí."),
    ],
    finding: tr("The classifier scored 0.864 macro-F1, an average across three classes, on a previously used test set. It still needs an independent test on new messages. It assigned 74 of 88 labelled phishing messages to the correct class, 11 to spam and three to ordinary messages. Hugo placed second in the online AI for Automation hackathon.",
      "Průměr F1 přes tři třídy (macro-F1) byl na dříve použité sadě 0,864. Nezávislý test na nových zprávách dosud chybí. Z 88 phishingových SMS zařadil 74 správně, 11 mezi spam a tři mezi běžné zprávy. Hugo získal druhé místo v online hackathonu zaměřeném na automatizaci pomocí AI."),
    limit: tr("Class labels alone do not tell us who would see a warning. Without a language hint, the current application sent all 880 messages for review and completed no checks. The public demo replays a recorded example. The trained weights are unavailable.",
      "Z klasifikace nepoznáme, kdy aplikace zobrazí varování. Při neuvedeném jazyce předala všech 880 zpráv k posouzení a nedokončila žádnou kontrolu. Veřejné demo přehrává předem připravený příklad. Natrénované váhy nejsou dostupné."),
    next: tr("Test on fresh Czech and English samples separately. Ask readers to explain what action they would take after each warning.",
      "Otestovat nové české a anglické zprávy odděleně. Zjistit, jaký krok by čtenáři po jednotlivých varováních zvolili."),
    role: tr("Devpost lists Hugo as the sole creator. He documents the use of Codex to assist with implementation and tests.",
      "Devpost uvádí Huga jako jediného autora. V dokumentaci popisuje také využití Codexu při implementaci a testování."),
    links: [
      source(sources.clear, "Play the recorded demo", "Přehrát zaznamenané demo", "demo"),
      source(repo + "clearmessage-evohacks", "Source code", "Zdrojový kód", "repo"),
      source(sources.evo, "Devpost · 2nd place", "Devpost · 2. místo"),
      source(messageSource + "docs/MODEL_CARD.md", "Model and evaluation", "Model a vyhodnocení"),
      source(messageSource + "docs/PUBLISHING.md", "Public demo limitations", "Omezení veřejné ukázky"),
      source(messageSource + "docs/submission/DEVPOST.md", "Development notes", "Poznámky k vývoji"),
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
      tr("We chose a flower club as the setting. The course moves from a disagreement to different points of view, then checks understanding with short exercises. ELBOT lists seven lessons and an estimated twelve minutes for the public and older learners.",
        "V květinovém klubu sledujeme spor a různé pohledy na něj. Krátká cvičení ověřují porozumění. ELBOT uvádí sedm lekcí pro seniory a veřejnost s délkou přibližně dvanáct minut."),
      tr("We wrote the material and assembled the activities on the existing ELBOT learning platform. Our accompanying production notes describe AI-assisted images and video, Python and FFmpeg. The public showcase contains two video samples.",
        "Připravili jsme obsah a sestavili aktivity na existující vzdělávací platformě ELBOT. V doprovodné dokumentaci popisujeme tvorbu obrazů a videí s pomocí AI, Pythonu a FFmpegu. Veřejná ukázka obsahuje dvě videa."),
    ],
    finding: tr("The team won the Prague qualifying round with 65 points. In Olomouc on 9–10 April, the team placed third among 11 finalists. The opening round involved 318 teams from 65 schools.",
      "S 65 body jsme vyhráli pražské kolo. Ve dnech 9.–10. dubna jsme v Olomouci obsadili třetí místo mezi 11 finalisty. Do prvního kola se zapojilo 318 týmů z 65 škol."),
    limit: tr("The jury ranked the competition entries. That result tells us little about what learners remember from the course. We have no measured completion or retention rate.",
      "Porota hodnotila soutěžní práci. Z umístění nelze určit, co si lidé z kurzu zapamatují. Dokončení kurzu ani zapamatování látky jsme neměřili."),
    next: tr("Try the course with older learners and ask them to apply its ideas to a new disagreement a week later.",
      "Vyzkoušet kurz se staršími účastníky a po týdnu je nechat použít poznatky při řešení jiného sporu."),
    role: tr("Hugo Kubíček, Daniel Voženílek and Vojtěch Čakrt qualified together. Hugo and Daniel represented the team at the final. ELBOT credits the group for the course.",
      "Do finále se společně kvalifikovali Hugo Kubíček, Daniel Voženílek a Vojtěch Čakrt. V Olomouci tým zastupovali Hugo a Daniel. ELBOT připisuje kurz celému týmu."),
    links: [
      source(sources.course, "View the course (Czech)", "Zobrazit kurz", "demo"),
      source(sources.democracy, "Official 2026 results", "Oficiální výsledky 2026"),
      source(sources.prague, "Prague standings · PDF", "Pořadí v Praze · PDF"),
      source(sources.teamRoster, "Qualifying team · SHAKE", "Složení týmu · SHAKE"),
      source(sources.ceremony, "Final report · SHAKE", "Zpráva z finále · SHAKE"),
      source(repo + "democraticon-showcase", "Video samples and notes", "Videoukázky a dokumentace"),
    ],
  },
  {
    id: "tt-decin", title: tr("Děčín Migration Atlas", "Atlas migrace"),
    summary: tr("Twenty-six years of arrivals and departures in 354 municipalities of the Ústí nad Labem Region. A map and a test of forecasts for 2022.",
      "Příchody a odchody obyvatel 354 obcí Ústeckého kraje v průběhu 26 let. Mapa a test předpovědí pro rok 2022."),
    status: tr("Hackathon study", "Hackathonová studie"), date: tr("23–24 Oct 2026", "23.–24. 10. 2026"),
    credit: tr("Published by Hugo Kubíček", "Zveřejnil Hugo Kubíček"), attribution: "published", people: [hugo],
    topics: ["data", "ai"], stack: ["Python", "JavaScript", "GeoJSON", "CSV"],
    question: tr("Would a more complicated model have forecast migration better?", "Předpověděl by složitější model migraci lépe?"),
    motivation: tr("A regional total can mask very different changes in neighbouring towns. The project makes local changes visible and asks how much of 2022 could have been anticipated from earlier years.",
      "Krajský součet může zakrýt úplně odlišný vývoj v sousedních městech. Projekt ukazuje místní změny a zkoumá, nakolik šlo rok 2022 předvídat z dřívějších let."),
    method: [
      tr("The atlas links each area’s geometry to annual counts of arrivals, departures and their difference. An adjacent cluster view groups neighbouring municipalities with similar characteristics. A separate analysis compares migration with six investment proposals.",
        "Atlas spojuje územní geometrii s ročními počty přistěhovalých, vystěhovalých a jejich rozdílem. Druhá mapa seskupuje sousední obce s podobnými vlastnostmi. Samostatná analýza sleduje migraci ve vztahu k šesti investičním záměrům."),
      tr("The retrospective forecast used history through 2021. For each historical test year the selector chose a model using only earlier errors. Candidates included a moving average, a damped trend and regression models. The 2022 scenario was then compared with observed values.",
        "Zpětná předpověď vycházela z historie do roku 2021. Pro každý testovaný rok se model vybíral jen podle dřívějších chyb. Mezi kandidáty byly klouzavý průměr, tlumený trend i regresní modely. Scénář pro rok 2022 se pak porovnal se skutečností."),
    ],
    finding: tr("The public data contain 9,204 municipality-year records from 2000 to 2025. In historical tests, more complex models did not consistently outperform the simple baselines.",
      "Veřejná data zahrnují 9 204 záznamů za jednotlivé obce a roky 2000–2025. Složitější modely v historických testech nepřekonávaly jednoduché předpovědi soustavně."),
    limit: tr("Counts cannot reveal individual routes between towns or isolate a cause for the 2022 gap. The reports share the outputs, but the training scripts and checkpoints needed to refit the models are absent.",
      "Součty neukazují, kdo se stěhoval mezi konkrétními obcemi, ani neurčují příčinu odchylky v roce 2022. Zveřejněné zprávy obsahují výstupy. K opakování tréninku chybějí skripty a uložené stavy modelů."),
    next: tr("Package the training steps and run the same comparison across additional held-out years.",
      "Zveřejnit postup trénování a zopakovat srovnání na dalších předem odložených letech."),
    role: tr("Hugo published TT-Decin during the FJFI CTU ML/AI hackathon in Děčín. The public history credits his commits. The organiser’s results do not identify the full set of contributors to this repository.",
      "Hugo zveřejnil TT-Decin během hackathonu ML/AI pořádaného FJFI ČVUT v Děčíně. Veřejná historie uvádí jeho commity. Z výsledků pořadatele nelze určit všechny spoluautory této práce."),
    links: [
      source(sources.migration, "Open the map (Czech)", "Otevřít mapu", "demo"),
      source(repo + "TT-Decin", "Code and data", "Kód a data", "repo"),
      source(pages + "TT-Decin/klastry/", "Cluster atlas", "Atlas shluků"),
      source(pages + "TT-Decin/prezentace/", "Presentation", "Prezentace"),
      source(decinSource + "reports/migration_2022/RESULTS.md", "Forecast results", "Výsledky předpovědi"),
      source(decinSource + "reports/migration_2022/METHODOLOGY.md", "Method and limitations", "Metoda a omezení"),
      source(sources.ml, "FJFI · hackathon", "FJFI · hackathon"),
    ],
  },
  {
    id: "nokitchen", title: tr("NoKitchen", "NoKitchen"),
    summary: tr("A food-bank planner that checks whether families can store, open and cook the food they receive. Built around a simulated week.",
      "Plánovač pro potravinové banky ověřuje, zda si rodiny mohou potraviny uskladnit, otevřít a uvařit. Pracuje s modelovým týdnem."),
    status: tr("Simulation · v1.4.1", "Simulace · v1.4.1"), date: tr("November 2026", "Listopad 2026"),
    credit: tr("Tým Trampolín · Submitted by Hugo Kubíček", "Tým Trampolín · Přihlásil Hugo Kubíček"),
    attribution: "team", people: [hugo], topics: ["engineering", "data"], stack: ["TypeScript", "React", "Vite", "Vitest"],
    question: tr("How much should a meal plan change for one extra serving?", "Kolik změn v jídelníčku stojí jedna porce navíc?"),
    motivation: tr("A tin is little use without an opener. A large pack can go to waste in a household without refrigeration. The planner considers the conditions in a home before allocating a donation.",
      "Plechovka bez otvíráku moc nepomůže. Velké balení se v domácnosti bez lednice může zkazit. Plánovač proto před rozdělením zásob zohledňuje vybavení domácnosti."),
    method: [
      tr("Eight fictional households with 18 people request three meals per day for a week. Each batch has a package size, storage rules and an expiry date. The planner checks these against each kitchen’s equipment and access to utilities.",
        "Osm fiktivních domácností s 18 lidmi potřebuje tři jídla denně po celý týden. U každé šarže plánovač porovná velikost balení, podmínky skladování a trvanlivost s vybavením domácnosti a dostupností energií."),
      tr("A deterministic search generates alternatives in the browser. The interface separates draft plans from approved reservations. A coordinator can compare the number of portions, their distribution and how many existing meals would change.",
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
      source(sources.kitchen, "Try the planner", "Vyzkoušet plánovač", "demo"),
      source(repo + "nokitchen", "Source code", "Zdrojový kód", "repo"),
      source(kitchenSource + "docs/data-model.md", "Data model", "Datový model"),
      source(kitchenSource + "docs/results-1.3.1.md", "Scenario results · 1.3.1", "Výsledky scénářů · 1.3.1"),
      source(kitchenSource + "docs/verification-1.4.1.md", "Verification · 1.4.1", "Ověření · 1.4.1"),
    ],
  },
  {
    id: "silent-night", title: tr("Operation: Silent Night", "Operation: Silent Night"),
    summary: tr("A fictional Christmas flight told through a 3D globe, a searchable itinerary and bilingual dispatches on one clock.",
      "Fiktivní vánoční let na 3D glóbu. Prohledávatelnou trasu a dvojjazyčná hlášení řídí společný čas."),
    status: tr("Released · v2.10.0", "Vydáno · v2.10.0"), date: tr("December 2026", "Prosinec 2026"),
    credit: tr("Tým Trampolín · team release", "Tým Trampolín · týmové vydání"), attribution: "team", people: [hugo],
    topics: ["creative", "engineering"], stack: ["React", "Three.js", "GeoNames", "Web Workers"],
    question: tr("How does a story keep its place when a visitor arrives halfway through?", "Jak se zapojit do příběhu, když dorazíte v polovině?"),
    motivation: tr("A visitor opening a Christmas tracker in Prague should enter the same story as someone opening it simultaneously on another continent. They may also want to replay what they missed.",
      "Čtenáři v Praze i na jiném kontinentu mají při současném otevření sledovat stejnou část vánočního příběhu. Přitom se mohou chtít vrátit k tomu, co zmeškali."),
    method: [
      tr("The story follows a scripted UTC timeline. The interface derives the current location and narrative phase from it. A Three.js scene renders the flight while a separate worker supports the radar. Search uses a geographic index derived from GeoNames.",
        "Příběh sleduje scénář v čase UTC. Rozhraní z něj odvozuje polohu i fázi děje. Scéna v Three.js vykresluje let, radar využívá samostatné pracovní vlákno. Vyhledávání používá zeměpisný index odvozený z GeoNames."),
      tr("The December event ran to a fixed schedule. Demo and replay modes let visitors revisit the route independently of the calendar. The English and Czech dispatches include synthetic voices, and the story uses AI-generated imagery.",
        "Prosincové vyprávění mělo pevný časový plán. Díky ukázce a přehrávání se k trase dá vrátit i po skončení. Anglická a česká hlášení využívají syntetické hlasy, příběh také obsahuje obrazy vytvořené pomocí AI."),
    ],
    finding: tr("Release 2.10.0 includes the scheduled flight, timed reports and a finale. After the event, the published page offers a flight demo.",
      "Vydání 2.10.0 obsahuje plánovaný let, časovaná hlášení a závěr. Po skončení příběhu nabízí zveřejněná stránka ukázkový let."),
    limit: tr("The route and counters belong to a work of fiction. The repository contains the distributed application, with no complete source build for independent reproduction.",
      "Trasa i počítadla jsou součástí fikce. Repozitář obsahuje distribuovanou aplikaci, bez úplných vývojových zdrojů pro nezávislé sestavení."),
    next: tr("Test how well the replay explains time jumps, including for readers using a keyboard or a screen reader.",
      "Ověřit, nakolik jsou při přehrávání srozumitelné časové skoky, také při použití klávesnice nebo čtečky obrazovky."),
    role: tr("The production credits Tým Trampolín. Hugo Kubíček published the December builds. The release log does not assign individual roles for writing, audio or graphics.",
      "Dílo uvádí jako autora Tým Trampolín. Prosincová vydání zveřejnil Hugo Kubíček. Historie vydání nerozlišuje individuální podíly na scénáři, zvuku nebo grafice."),
    links: [
      source(sources.silent, "Explore the story", "Prozkoumat příběh", "demo"),
      source(repo + "santa", "Published build", "Publikovaná verze"),
      source(repo + "santa/commit/d78a99b6f0108b0b04445c6c5e4a8239fe0795a4", "Release notes", "Záznam vydání"),
      source(repo + "santa/blob/main/THIRD-PARTY.txt", "Geodata and credits", "Geodata a autoři"),
    ],
  },
];

export const studies = entries;
export const featured = ["energomapa", "clearmessage", "democraticon", "tt-decin"] as const;
const legacyTopics: Record<string, Topic[]> = {
  "website-studies": ["engineering", "creative"],
  "education-tools": ["education", "engineering"],
  "doom-bounce": ["creative", "engineering"],
  "real-estate-video": ["creative", "ai"],
  "ai-radio": ["creative", "ai"],
};
function archiveEntry(project: Project): Study {
  const { en, cs } = project.text;
  const radio = project.id === "ai-radio";
  const limits: Record<string, Dual> = {
    "website-studies": tr("Self-initiated studies. No client engagement or conversion results are attached.", "Vlastní studie bez klientské objednávky nebo měření konverzí."),
    "education-tools": tr("We did not measure long-term effects on subject choice or academic performance.", "Dlouhodobý vliv na volbu předmětů ani studijní výsledky jsme neměřili."),
    "ai-radio": tr("No public benchmark or paper is available. The archive is separate from the paused broadcast.", "Veřejné srovnání modelů ani článek nejsou k dispozici. Hudební archiv je oddělený od pozastaveného vysílání."),
  };
  return {
    id: project.id, title: tr(en.title, cs.title), summary: tr(en.summary, cs.summary),
    status: tr(en.status, cs.status), date: radio ? tr("September 2026", "Září 2026") :
      project.id === "real-estate-video" ? tr("May – Sep 2026", "Květen až září 2026") : tr(project.year, project.year),
    credit: individual, attribution: "individual", people: [hugo], topics: legacyTopics[project.id], stack: project.stack,
    question: tr(en.why, cs.why), motivation: tr(en.made[0], cs.made[0]),
    method: [], finding: radio ? tr("The prototype combined generated audio with an automated radio host.", "Prototyp spojil generovaný zvuk s automatizovaným moderováním.") : tr(en.made[1] ?? en.made[0], cs.made[1] ?? cs.made[0]),
    limit: limits[project.id] ?? tr(en.note ?? "", cs.note ?? ""),
    next: radio ? tr("Compare running costs and audio quality before considering a restart.", "Před případným obnovením porovnat provozní náklady a kvalitu zvuku.") : tr(en.next, cs.next),
    role: tr("An individual project by Hugo Kubíček, presented in the team archive.", "Samostatná práce Huga Kubíčka v archivu týmu."),
    links: [
      ...project.links.map(link => ({ ...link, kind: link.kind ?? "demo" as const })),
      ...(project.studies ?? []).flatMap(item => [
        source(item.href, item.title, item.title, "demo"),
        source(item.repo, item.title + " · code", item.title + " · kód", "repo"),
      ]),
    ],
  };
}
export const archive = original.filter(project => !entries.some(entry => entry.id === project.id)).map(archiveEntry);
export const portfolio = [...entries, ...archive];
export function getStudy(id: string) {
  const item = portfolio.find(study => study.id === id);
  if (!item) throw new Error(`Unknown study: ${id}`);
  return item;
}
