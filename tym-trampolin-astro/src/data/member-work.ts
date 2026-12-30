import { pagePath, projectPath, type Locale } from "../i18n/routes";
import { messageSource, sources } from "./evidence";

export interface WorkSample {
  date: string;
  project: string;
  title: string;
  text: string;
  href: string;
  label: string;
  context?: [string, string];
  printSource?: [string, string];
  quote?: boolean;
}

/** In a printout, replace local interactive links with the public primary records. */
export function workSamples(id:string, locale:Locale): WorkSample[] {
  const cs = locale === "cs";
  const t = (en:string,cz:string) => cs ? cz : en;
  const interview = (time:string) => "LookUp #7 · "+time+(cs?"":" (Czech)");
  switch (id) {
    case "hugo-kubicek": return [
      {
        date: t("27 October 2026","27. října 2026"), project:"EnergoMapa Česka",
        title:t("When two records look alike","Když dva záznamy vypadají stejně"),
        text:t("Hugo’s October change added a check for charging stations that share an address, operator and three other fields. His test keeps two matching rows, flags both and leaves an area with no records blank.",
          "Hugova říjnová úprava zachytí dobíjecí stanice se stejnou adresou, provozovatelem a třemi dalšími údaji. V jeho testu zůstanou oba shodné řádky označené a obec bez záznamu má prázdnou hodnotu."),
        href:sources.chargingChange,label:t("Original change · 86c0c22","Původní změna · 86c0c22"),
        printSource:[sources.chargingTest,t("Test cases","Testovací případy")],
        context:[projectPath(locale,"energomapa")+"#charging",t("Inspect the data and test","Prohlédnout data a test")],
      },
      {
        date: t("10–11 October 2026","10.–11. října 2026"),project:"ClearMessage · EvoHacks2026",
        title:t("Who receives a warning?","Komu se zobrazí varování?"),
        text:t("Hugo’s classifier labelled 74 of 88 phishing messages correctly. The application deferred all 88 for review when no language was given. Hugo entered under the Tým Trampolín name as the sole creator, with Codex assistance in development and testing.",
          "Hugův klasifikátor správně zařadil 74 z 88 phishingových zpráv. Bez údaje o jazyce aplikace předala všech 88 k posouzení. Pod značkou Tým Trampolín soutěžil Hugo jako jediný autor. Při vývoji a testování využil Codex."),
        href:sources.evo,label:t("Creator and award · Devpost","Autor a ocenění · Devpost"),
        printSource:[messageSource+"docs/MODEL_CARD.md",t("Evaluation and review policy","Vyhodnocení a pravidla aplikace")],
        context:[projectPath(locale,"clearmessage")+"?stage=policy#explore",t("Compare the decisions","Porovnat rozhodnutí")],
      },
      {
        date: t("November 2026","Listopad 2026"), project:t("SHAKE · Energy Olympiad","SHAKE · Energetická olympiáda"),
        title:t("“How do you supply an entire island with electricity when the wind stops and the sun disappears?”","„Jak zajistit elektřinu pro celý ostrov, když přestane foukat vítr a slunce se schová?“"),
        quote:true,
        text:t("Hugo Kubíček, translated from his article for the school magazine. He describes the problem his team faced in the national final at CTU Prague.",
          "Hugo Kubíček v článku pro školní časopis o úloze, kterou tým řešil v celostátním finále na FEL ČVUT."),
        href:sources.island,label:t("Read Hugo’s article (Czech)","Přečíst Hugův článek"),
        printSource:[sources.calculator,t("Competition calculator","Soutěžní kalkulačka")],
        context:[pagePath(locale,"olympiad"),t("Explore the island model","Prozkoumat model ostrova")],
      },
    ];
    case "daniel-vozenilek": return [
      {
        date:t("Spring 2026","Jaro 2026"), project:t("Fundraising site","Web pro podporovatele"),
        title:t("Learning on a real website","První zkušenost na vlastním webu"),
        text:t("In the school podcast, Hugo explains how he and Daniel learnt to work with AI on the website for their campaign. In the timed competition task, the pair were asked to turn class notes into a quiz.",
          "Ve školním podcastu Hugo popisuje, jak se s Danielem na webu pro podporovatele učili pracovat s AI. V soutěži pak dostali úkol vytvořit v časovém limitu z výpisků kvíz."),
        href:sources.lookupWeb, label:interview("14:02"),
        context:[sources.lookupCoding,t("Hear the quiz brief · 26:35","Poslechnout si zadání · 26:35")],
      },
      {
        date:t("9–10 April 2026","9.–10. dubna 2026"), project:"DemocraTICon · Olomouc",
        title:t("Two short films for the final","Dvě videa pro finále"),
        text:t("Daniel and Hugo prepared and presented two videos, one on pluralism and respect and one on international law. A teacher helped with filming. The pair describe the work together, without assigning editing or camera credits.",
          "Daniel a Hugo připravili a představili dvě videa. První se věnovalo pluralitě a respektu, druhé mezinárodnímu právu. S natáčením jim pomohl učitel. Kdo obsluhoval kameru nebo stříhal, v rozhovoru neupřesňují."),
        href:sources.lookupPitch,label:interview("6:39"),
        context:[sources.lookupVideos,t("Topics and filming · 5:10","Témata a natáčení · 5:10")],
      },
      {
        date:t("9–10 April 2026","9.–10. dubna 2026"),project:"DemocraTICon · SHAKE",
        title:t("Presenting in Olomouc","Prezentace v Olomouci"),
        text:t("The school’s report names Daniel and Hugo at the national final. Tým Trampolín placed third among 11 finalists. The organisers published one result for the team.",
          "Školní zpráva z celostátního finále jmenuje Daniela a Huga. Tým Trampolín obsadil třetí místo mezi 11 finalisty. Hodnocení pořadatele je společné za celý tým."),
        href:sources.ceremony,label:t("School report · SHAKE 4, p. 3","Školní zpráva · SHAKE 4, s. 3"),
        context:[sources.democracy,t("Official results","Oficiální výsledky")],
      },
    ];
    case "vojtech-cakrt": return [
      {
        date:t("January 2026","Leden 2026"),project:"DemocraTICon · SHAKE",
        title:t("The first three names","První tři jména"),
        text:t("The school magazine records the team’s original line-up. The coordinator also names Vojtěch, Daniel and Hugo in the school podcast.",
          "Ve školním časopise je zachycena původní sestava týmu. Vojtěcha, Daniela a Huga jmenuje ve školním podcastu také koordinátor soutěže."),
        href:sources.teamRoster,label:t("Team roster · SHAKE 3, p. 3","Soupiska · SHAKE 3, s. 3"),
        context:[sources.lookupTeam,interview("1:55")],
      },
      {
        date:t("January 2026","Leden 2026"),project:t("DemocraTICon · Prague","DemocraTICon · Praha"),
        title:t("A team result","Výsledek týmu"),
        text:t("The Prague standings record first place and 65 points in 30 minutes for Tým Trampolín. There is no individual score or breakdown by task. Daniel and Hugo went on to represent the team in Olomouc.",
          "V pražském pořadí najdete Tým Trampolín na prvním místě s 65 body za 30 minut. Pořadatel výsledky nerozdělil mezi členy ani podle úkolů. V Olomouci tým následně zastupovali Daniel a Hugo."),
        href:sources.prague,label:t("Prague standings · PDF, p. 1","Pražské pořadí · PDF, s. 1"),
        context:[sources.ceremony,t("School report on the final","Školní zpráva z finále")],
      },
    ];
    case "honza-smrz": return [
      {
        date:t("Spring 2026","Jaro 2026"),project:t("CTU · Robotics","ČVUT · Robotika"),
        title:t("Programming a moving robot","Od programu k pohybu robota"),
        text:t("Honza was one of four instructors on CTU’s Ovládáme roboty 2 course. The class introduced programming to lower secondary pupils using robot kits and Microsoft MakeCode.",
          "Honza patřil ke čtyřem lektorům kroužku Ovládáme roboty 2 na ČVUT. Žáci druhého stupně se učili základům programování na robotických stavebnicích s využitím prostředí Microsoft MakeCode."),
        href:sources.robotics,label:t("Course and instructors · CTU","Kroužek a lektoři · ČVUT"),
        context:[sources.instructor,t("Teaching · Gymnázium Děčín","O lektorství · Gymnázium Děčín")],
      },
      {
        date:t("September 2025","Září 2025"),project:"Build the Change",
        title:t("What would you build in your neighbourhood?","Co byste postavili ve své čtvrti?"),
        text:t("At a free workshop in Ostrava, children from three schools built proposals for their district from toy bricks. Their ideas included a recycling theme park. Honza, one of the instructors, explained on local TV how the workshop gave children a say.",
          "Na bezplatné dílně v Ostravě-Porubě stavěly děti ze tří škol z kostek návrhy pro svou čtvrť. Vymyslely třeba recyklační zábavní park. Honza jako lektor v reportáži vysvětluje, jak dílna dává dětem prostor říct, co jim ve městě chybí."),
        href:sources.workshop,label:t("Workshop report · POLAR","Reportáž z dílny · POLAR"),
        context:[sources.honza,t("Honza’s portfolio · Czech","Honzovo osobní portfolio")],
      },
      {
        date:t("11–12 October 2024","11.–12. října 2024"),project:"ML/AI · Děčín",
        title:t("Can energy use identify a building?","Co prozradí spotřeba o budově?"),
        text:t("Honza and Robin János Morvai had 22 hours to infer the type of a building from its energy consumption and present their solution. They won first place as Robin & Honza, before Tým Trampolín was formed.",
          "Honza a Robin János Morvai měli 22 hodin na to, aby ze spotřeby energie poznali typ budovy a představili řešení. Pod názvem Robin & Honza získali první místo. Tým Trampolín tehdy ještě neexistoval."),
        href:sources.ml2024,label:t("Task 5 and results · CTU","Úloha 5 a výsledky · ČVUT"),
        context:[sources.school2024,t("School report · Gymnázium Děčín","Školní zpráva · Gymnázium Děčín")],
      },
    ];
    default: return [];
  }
}
