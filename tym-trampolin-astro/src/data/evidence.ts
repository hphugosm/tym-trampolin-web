import type { Localized } from "./site";

// Set dates deliberately after editing each selection. Building the site never advances a credit.
export const editionsAsOf = { profiles:"2026-12-29", press:"2026-12-29", cv:"2026-12-29" } as const;
export function printDate(iso:string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || new Date(iso).toISOString().slice(0,10)!==iso) {
    throw Error("Invalid document date");
  }
  const [year, month, day]=iso.split("-");
  return `${Number(day)}. ${Number(month)}. ${year}`;
}

/** Public URLs only. Stable snapshots for analyses, live URLs for demos. */
export const repo = "https://github.com/hphugosm/";
export const pages = "https://hphugosm.github.io/";
export const energyVersion = "94d30a807f307c67afd1c1bcc3a3c5a56ea59545";
export const energySource = repo + "energomapa-cr/blob/" + energyVersion + "/";
export const decinSource = repo + "TT-Decin/blob/b765a69e0dafe012dbf181f16ddc790c41c3ae21/";
export const kitchenSource = repo + "nokitchen/blob/7814b13670eaf5ea7e460dd58f36e7196e03e4fa/";
export const flightSource = repo + "santa/blob/d78a99b6f0108b0b04445c6c5e4a8239fe0795a4/";
export const messageSource = repo + "clearmessage-evohacks/blob/8b248e0408472cbcc4a6df6a0b572e1115274497/";
const lookup = "https://www.youtube.com/watch?v=1lBHlnD6FcQ&t=";
export const sources = {
  chargingChange: repo + "energomapa-cr/commit/86c0c220e49e52f538b1817c3f91537386c2b266",
  chargingTest: energySource + "tests/test_charging.py#L16-L26",
  chargingHeader: energySource + "tests/test_charging.py#L36-L43",
  chargingCode: energySource + "pipeline/charging.py#L34-L60",
  chargingNotes: energySource + "docs/charging-methodology.md",
  lookupTeam: lookup + "115s",
  lookupVideos: lookup + "310s",
  lookupPitch: lookup + "399s",
  lookupCards: lookup + "786s",
  lookupWeb: lookup + "842s",
  lookupCoding: lookup + "1595s",
  energy: "https://www.energeticka-gramotnost.cz/olympiada",
  calculator: pages + "eon-kalkulacka-2026/",
  calculatorCode: repo + "eon-kalkulacka-2026/tree/b63906555f5aec934d0c300df237ee641517822d",
  school: "https://www.energeticka-gramotnost.cz/_files/ugd/521834_3b8819ef8cf54f0fb0f4fc187277f0b4.pdf#page=1",
  final: "https://www.energeticka-gramotnost.cz/_files/ugd/521834_d46177d07f0b44d7bdcfa3d5b1ef2a78.pdf#page=2",
  island: "https://sites.google.com/acga.cz/shakemagazinenovember2026/home/tým-trampolín-mezi-nejlepšími-v-energetické-olympiádě",
  democracy: "https://www.democraticon.org/minule-rocniky/2026",
  prague: "https://www.democraticon.org/downloads/democraticon-2026-poradi-podle-kraju.pdf#page=1",
  course: "https://elbot.cz/course/view.php?id=156",
  teamRoster: "https://www.gymnazium-amazon.cz/files/casopis-shake-3-cislo-2025-2026.pdf#page=3",
  ceremony: "https://www.gymnazium-amazon.cz/files/casopis-shake-4-cislo-2025-2026.pdf#page=3",
  evo: "https://devpost.com/software/clearmessage-ai-phishing-detection",
  csoData: "https://csu.gov.cz/databaze-demografickych-udaju-za-obce-cr",
  csoMethods: "https://csu.gov.cz/pohyb-obyvatelstva-metodika",
  csoTerms: "https://csu.gov.cz/podminky_pro_vyuzivani_a_dalsi_zverejnovani_statistickych_udaju_csu",
  csoDefinitions: "https://csu.gov.cz/vysvetlivky-k-databazi",
  municipalPanel: decinSource+"data/radar-data.json",
  ml: "https://ksi.fjfi.cvut.cz/udalosti/hackathon-mlai-2026",
  ml2024: "https://www.ksi.fjfi.cvut.cz/informacni-deska/hackathon-mlai-2024-zna-sve-viteze",
  school2024: "https://www.gymnaziumdc.cz/udalost/skvely-vykon-v-hackathonu",
  robotics: "https://czv.cvut.cz/b86f231a-1536-4f68-8af4-a78235e56fed-ovladame-roboty-2/",
  instructor: "https://www.gymnaziumdc.cz/udalost/dva-studenti-gymnazia-decin-byli-nominovani-do-souteze-stredoskolak-usteckeho-kraje-2026",
  workshop: "https://polar.cz/zpravy/ostrava/ostrava-poruba/11000050804/deti-z-porubskych-zs-stavely-porubu-z-lega-chtely-by-parky-a-kolotoce",
  honza: pages + "honza-smrz-portfolio/",
  atlas: pages + "energomapa-cr/",
  migration: pages + "TT-Decin/mapa/",
  clear: pages + "clearmessage-evohacks/",
  kitchen: pages + "nokitchen/",
  silent: "https://santa.tymtrampolin.cz/",
  timetable: flightSource + "assets/index-Ct3dpGv4.js",
  cityIndex: flightSource + "places/stats.json",
  geodata: flightSource + "THIRD-PARTY.txt",
  clockBefore: "https://www.iana.org/time-zones/releases/2026e",
  clockAfter: "https://www.iana.org/time-zones/releases/2026f",
};
export const tr = (en: string, cs: string): Localized<string> => ({ en, cs });
// The team name is a brand here. It does not imply joint authorship.
export const clearMessageAward = tr(
  "ClearMessage was developed independently by Hugo Kubíček under the Tým Trampolín name and won second place at EvoHacks2026.",
  "ClearMessage vyvinul samostatně Hugo Kubíček pod značkou Tým Trampolín a získal s ním druhé místo na EvoHacks2026.",
);
export const clearMessageCredit = tr(
  clearMessageAward.en + " Devpost lists Hugo as the sole creator. He used Codex for implementation and tests.",
  clearMessageAward.cs + " Devpost uvádí Huga jako jediného autora. Při vývoji a testování využil Codex.",
);
export const members = [
  {
    id: "hugo-kubicek", name: "Hugo Kubíček", role: tr("Team lead", "Vedoucí týmu"),
    focus: tr("Team lead · Data and software", "Vedoucí týmu · Data a software"),
    bio: tr("Hugo built the EnergoMapa atlas and YEZAM, a lab for identifying music in a recording. He developed ClearMessage independently under the Tým Trampolín name and placed second at EvoHacks2026.",
      "Hugo vytvořil EnergoMapu a YEZAM, laboratoř pro rozpoznávání hudby v nahrávce. Pod značkou Tým Trampolín samostatně vyvinul ClearMessage a získal druhé místo na EvoHacks2026."),
    detail: tr("He represented the team with Daniel in Olomouc and wrote the team’s account of the island model at the Energy Olympiad. His writing for SHAKE includes a practical exercise about learning with AI.",
      "S Danielem reprezentoval tým v Olomouci a do časopisu SHAKE napsal, jak ve finále Energetické olympiády vznikal model ostrova. Jeho článek o učení s AI doprovází praktické cvičení."),
    work: ["energomapa", "clearmessage", "yezam", "triple-t", "tt-decin", "tour-de-app", "democraticon", "silent-night", "nokitchen", "education-tools", "website-studies", "real-estate-video", "doom-bounce", "ai-radio"],
  },
  {
    id: "daniel-vozenilek", name: "Daniel Voženílek", role: tr("Team member", "Člen týmu"),
    focus: tr("Web project · Competition finals", "Tvorba webu · Soutěžní finále"),
    bio: tr("Daniel and Hugo used AI to build the team’s first fundraising site, presented two films at the DemocraTICon final and entered Tour de App together.",
      "Daniel s Hugem vytvořil pomocí AI první web pro podporovatele. Společně představili dvě videa ve finále DemocraTIConu a přihlásili se do Tour de App."),
    detail: tr("Daniel and Hugo also entered the Energy Olympiad as a pair. In December 2026 they were working on a web app for the qualifying round of Tour de App. Their individual responsibilities were not public.",
      "S Hugem se Daniel přihlásil také do Energetické olympiády. V prosinci 2026 připravovali webovou aplikaci do nominačního kola Tour de App. Rozdělení práce v té době nezveřejnili."),
    work: ["democraticon", "tour-de-app"],
  },
  {
    id: "vojtech-cakrt", name: "Vojtěch Čakrt", role: tr("Team member", "Člen týmu"),
    focus: tr("Founding team · DemocraTICon", "Zakládající sestava · DemocraTICon"),
    bio: tr("Vojtěch was one of the three students who formed Tým Trampolín at Gymnázium Amazon. The school lists him alongside Hugo and Daniel on the DemocraTICon roster.",
      "Vojtěch patří k trojici, která založila Tým Trampolín na Gymnáziu Amazon. Škola ho spolu s Hugem a Danielem uvádí na soupisce DemocraTIConu."),
    detail: tr("On the back of the team card, Hugo, Dan and Vojta thank their supporters. Both sides are in the photo gallery.",
      "Na rubu týmové kartičky děkují podporovatelům Hugo, Dan a Vojta. Obě strany si můžete prohlédnout ve fotogalerii."),
    work: ["democraticon"],
  },
  {
    id: "honza-smrz", name: "Honza Smrž", role: tr("Team member", "Člen týmu"),
    focus: tr("Robotics instructor · Data", "Výuka robotiky · Data"),
    bio: tr("Jan “Honza” Smrž teaches programming, robotics and 3D printing to schoolchildren at the CTU technical club in Děčín. He and Hugo took part in the 2026 ML/AI hackathon there.",
      "Jan „Honza“ Smrž učí děti v Technickém klubu ČVUT v Děčíně programovat, stavět roboty a pracovat s 3D tiskem. V roce 2026 se tam s Hugem zúčastnil hackathonu ML/AI."),
    detail: tr("In October 2026 Honza returned to the Děčín hackathon with Hugo. Hugo published the migration atlas during the event. The team confirms their participation together. The public code history does not tell us how they divided the work.",
      "V říjnu 2026 se Honza na děčínský hackathon vrátil s Hugem. Hugo během akce zveřejnil atlas migrace. Společnou účast potvrzuje tým. Z veřejné historie kódu jejich rozdělení práce nevyčteme."),
    work: ["tt-decin"],
    fullName: "Jan Smrž", portfolio: sources.honza,
  },
];

export const results = [
  {
    id: "final", study: "island", date: "2026-11-13", event: tr("Energy Olympiad", "Energetická olympiáda"),
    round: tr("National final · CTU Prague", "Celostátní finále · FEL ČVUT"),
    value: tr("19th", "19."), scope: tr("26 finalists", "26 finalistů"), href: sources.final,
    kind: tr("Team", "Tým"), proof: tr("Final standings, p. 2", "Pořadí finále, s. 2"),
  },
  {
    id: "online", study: "island", date: "2026-10-16", event: tr("Energy Olympiad", "Energetická olympiáda"),
    round: tr("National online round", "Celostátní online kolo"),
    value: tr("1st", "1."), scope: tr("22 points · 59 min 8 s", "22 bodů · 59 min 8 s"), href: sources.school,
    kind: tr("Team", "Tým"), proof: tr("Online results, p. 1", "Školní kolo, s. 1"),
  },
  {
    id: "evo", study: "clearmessage", date: "2026-10-11", event: tr("EvoHacks2026", "EvoHacks2026"),
    round: tr("AI for Automation", "AI pro automatizaci"),
    value: tr("2nd", "2."), scope: tr("ClearMessage", "ClearMessage"), href: sources.evo,
    kind: tr("Hugo Kubíček", "Hugo Kubíček"), proof: tr("Award on Devpost", "Ocenění na Devpostu"),
  },
  {
    id: "democracy", study: "democraticon", date: "2026-04-10", event: tr("DemocraTICon", "DemocraTICon"),
    round: tr("National final · Olomouc", "Celostátní finále · Olomouc"),
    value: tr("3rd", "3."), scope: tr("11 finalists", "11 finalistů"), href: sources.democracy,
    kind: tr("Team", "Tým"), proof: tr("Final standings", "Pořadí finále"),
  },
  {
    id: "regional", study: "democraticon", date: "2026-01", event: tr("DemocraTICon", "DemocraTICon"),
    round: tr("Prague qualifying round", "První kolo v Praze"),
    value: tr("1st", "1."), scope: tr("65 points · 30 min", "65 bodů · 30 min"), href: sources.prague,
    kind: tr("Team", "Tým"), proof: tr("Regional results, p. 1", "Krajské výsledky, s. 1"),
  },
];
