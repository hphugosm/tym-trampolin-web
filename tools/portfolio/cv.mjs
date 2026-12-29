// A factual draft for each student to review. This renderer is intentionally
// excluded from public downloads, the media ZIP and the Pages workflow.
import {byId} from "./selection.mjs";
import {escape,link,qr} from "./books.mjs";

export function academicCVs(data,l){
  const cs=l==="cs";
  const t=(en,cz)=>cs?cz:en;
  const {sources:s}=data;
  const name=id=>byId(data.team,id).name;
  const result=id=>byId(data.results,id);
  const proof=id=>[result(id).href,result(id).proof[l]];
  const ref=(key,en,cz)=>[s[key],t(en,cz)];
  const citation=(project,id,en,cz)=>[byId(byId(data.projects,project).links,id).href,t(en,cz)];
  const school=t("Anglicko-české gymnázium Amazon · Prague, Czechia","Anglicko-české gymnázium Amazon · Praha, Česko");
  const section=(title,...entries)=>`<section class="cv-section"><h2>${escape(title)}</h2>${entries.join("")}</section>`;
  const row=(date,title,body,...links)=>`<article>
    <div class="cv-period">${escape(date)}</div>
    <div><h3>${escape(title)}</h3><p>${escape(body)}</p>
    <div class="cv-refs">${links.map(([href,label])=>link(href,label)).join(" &nbsp;·&nbsp; ")}</div></div></article>`;
  const energy=(partner,writer=false)=>row(t("Oct – Nov 2026","Říjen – listopad 2026"),result("final").event[l],
    t(`With ${partner}, placed first in the national online round (384 teams ranked) and 19th of 26 teams in the final at CTU Prague. The pair modelled electricity supply for an island.${writer?" Hugo wrote the school magazine account of their design.":""}`,
      `S ${partner} obsadil první místo v celostátním online kole (384 hodnocených týmů) a 19. místo z 26 ve finále na FEL ČVUT. Ve dvojici modelovali zásobování ostrova elektřinou.${writer?" Hugo o návrhu napsal reportáž pro školní časopis.":""}`),
    proof("online"),proof("final"),ref("island","Team account · SHAKE","Reportáž týmu · SHAKE"));
  const doc=(id,person,affiliation,role,sections,scope,verification)=>{
    const label=t("Academic CV","Akademický životopis");
    const [href,qrLabel]=verification;
    return {
      file:id,title:label+" · "+person,
      body:`<section class="paper cv">
      <header class="print-header">
        <div class="brand"><img src="/brand/tt-symbol.webp" alt="">Tým Trampolín</div>
        <div class="stamp">${t("Draft for review","Návrh ke kontrole")} <span>29. 12. 2026</span></div>
      </header>
      <main class="paper-content">
        <div class="kicker">${label}</div><h1>${escape(person)}</h1>
        <p class="cv-school">${escape(affiliation)}</p><p class="cv-role">${escape(role)}</p>
        ${sections}
        <aside><h2>${t("Scope of this record","Rozsah a původ údajů")}</h2><p>${escape(scope)}</p>
        <p>${t("OpenAI Codex prepared this draft from the linked records. The student has yet to review it.",
          "Tento návrh sestavil OpenAI Codex z uvedených zdrojů. Student ho zatím neschválil.")}</p></aside>
      </main>
      <footer class="print-footer">
        <div><small>${t("Team contact","Kontakt na tým")}</small>${link("mailto:"+data.contact.email,data.contact.email)}</div>
        <div class="ref"><small>${t("Featured source","Vybraný doklad")}</small>${link(href,qrLabel)}</div>
        ${qr(href,qrLabel)}
      </footer></section>`
    };
  };
  return [
    doc("hugo-kubicek",name("hugo-kubicek"),school,
      t("Team lead · Data analysis, software and science writing","Vedoucí týmu · Analýza dat, software a popularizace vědy"),
      section(t("Selected projects","Vybrané projekty"),
        row(t("Oct – Nov 2026","Říjen – listopad 2026"),"EnergoMapa Česka",
          t("Published a Python data pipeline and browser atlas with 22 energy indicators. A test flags charging-station records with identical location and operator fields while retaining both rows.",
            "Zveřejnil zpracování dat v Pythonu a webový atlas s 22 energetickými ukazateli. Test označí dobíjecí stanice se shodnými údaji o místě a provozovateli a zachová oba řádky."),
          ref("chargingTest","Test cases · 86c0c22","Testy · 86c0c22"),ref("atlas","Public atlas","Veřejný atlas")),
        row(t("10–11 Oct 2026","10.–11. října 2026"),"ClearMessage · EVOHACKS",
          t("Sole listed student creator. Earned second place for a message classifier that explains warning signs. Used Codex for implementation and tests. The published test set had been used before.",
            "Jediný uvedený studentský autor. Získal druhé místo za klasifikátor, který vysvětluje varovné znaky zpráv. S vývojem a testy pomáhal Codex. Testovací sada byla použita již dříve."),
          ref("evo","Devpost · award and creator","Devpost · cena a autor"),citation("clearmessage","evaluation","Evaluation","Vyhodnocení")))+
      section(t("Team competitions and writing","Týmové soutěže a články"),
        energy(t("Daniel Voženílek","Danielem Voženílkem"),true),
        row(t("9–10 Apr 2026","9.–10. dubna 2026"),"DemocraTICon",
          t("Presented two short films with Daniel Voženílek. Their team placed third among 11 national finalists.",
            "S Danielem Voženílkem představil dva krátké filmy. Jejich tým skončil třetí mezi 11 finalisty."),
          proof("democracy"),ref("ceremony","School report · p. 3","Školní zpráva · s. 3"))),
      t("The results above refer to the original work. Later portfolio analyses are excluded. The code history alone cannot establish the extent of AI assistance.",
        "Výsledky patří původním pracím. Pozdější rozbory pro portfolio jsou vynechány. Ze samotné historie kódu nelze určit rozsah pomoci AI."),
      ref("evo","ClearMessage · Devpost","ClearMessage · Devpost")),
    doc("daniel-vozenilek",name("daniel-vozenilek"),school,
      t("Team member · Web projects and competition presentations","Člen týmu · Webové projekty a soutěžní prezentace"),
      section(t("Competition work","Soutěžní práce"),
        energy(t("Hugo Kubíček","Hugem Kubíčkem")),
        row(t("9–10 Apr 2026","9.–10. dubna 2026"),"DemocraTICon · Olomouc",
          t("Prepared and presented two short films with Hugo Kubíček, on pluralism and respect and on international law. A teacher assisted with filming. The pair represented the team that placed third of 11 finalists.",
            "S Hugem Kubíčkem připravil a představil filmy o pluralismu a respektu a o mezinárodním právu. Při natáčení pomáhal vyučující. Dvojice reprezentovala tým, který se umístil třetí z 11 finalistů."),
          proof("democracy"),ref("ceremony","School report · p. 3","Školní zpráva · s. 3"),ref("lookupVideos","LookUp · 5:10","LookUp · 5:10")))+
      section(t("Collaborative development","Společný vývoj"),
        row(t("Spring 2026","Jaro 2026"),t("The first team website","První web týmu"),
          t("Worked with Hugo to build the fundraising site for the trip to Olomouc. The pair used AI during development and discussed their approach in the school podcast.",
            "S Hugem vytvořil web na podporu cesty do Olomouce. Při vývoji pracovali s AI. Svůj postup popsali ve školním podcastu."),
          ref("lookupWeb","LookUp · 14:02","LookUp · 14:02")))+
      section(t("In progress","Rozpracováno"),
        row("2026/27","Tour de App",
          t("The team reports that Daniel and Hugo entered the qualifying round together. At the review date the round was still open. The sources below describe the competition only.",
            "Podle sdělení týmu se Daniel a Hugo společně přihlásili do nominačního kola. K datu přehledu soutěž pokračovala. Následující odkazy dokládají jen formát a termíny."),
          citation("tour-de-app","format","Format","Formát"),citation("tour-de-app","schedule","Schedule","Termíny"))),
      t("These results belong to the pair. The available records do not separate individual coding, filming or editing tasks.",
        "Výsledky patří dvojici. Z dostupných podkladů nelze jednotlivcům přiřadit konkrétní části kódu, natáčení nebo střihu."),
      ref("ceremony","SHAKE · DemocraTICon","SHAKE · DemocraTICon")),
    doc("honza-smrz",t("Jan “Honza” Smrž","Jan „Honza“ Smrž"),t("Gymnázium Děčín · Děčín, Czechia","Gymnázium Děčín · Děčín, Česko"),
      t("Team member · Robotics education and data analysis","Člen týmu · Výuka robotiky a analýza dat"),
      section(t("Teaching and outreach","Výuka a práce s veřejností"),
        row(t("Spring 2026","Jaro 2026"),t("Ovládáme roboty 2 · CTU Děčín","Ovládáme roboty 2 · ČVUT Děčín"),
          t("One of four instructors listed for a robotics course for lower secondary pupils. Children programmed robot kits with Microsoft MakeCode.",
            "Jeden ze čtyř lektorů kroužku robotiky pro žáky druhého stupně základních škol. Děti programovaly robotické stavebnice v prostředí Microsoft MakeCode."),
          ref("robotics","CTU · course and instructors","ČVUT · program a lektoři"),ref("instructor","School profile","Školní profil")),
        row(t("Sep 2025","Září 2025"),"Build the Change · Ostrava-Poruba",
          t("Helped lead a workshop where children from three schools built proposals for their neighbourhood from toy bricks. A local TV report documents his role and the children’s designs.",
            "Pomáhal vést dílnu, ve které děti ze tří škol stavěly ze stavebnice návrhy pro svou čtvrť. Jeho lektorskou roli i nápady dětí zachycuje televizní reportáž."),
          ref("workshop","POLAR · workshop report","POLAR · reportáž z dílny")))+
      section(t("ML/AI hackathons in Děčín","Hackathony ML/AI v Děčíně"),
        row(t("23–24 Oct 2026","23.–24. října 2026"),t("Migration · Team participation","Migrace · Týmová účast"),
          t("Tým Trampolín confirms that Honza and Hugo Kubíček took part together. Hugo published the migration atlas. Neither an individual implementation role nor a placement is documented for Honza.",
            "Tým Trampolín potvrzuje společnou účast Honzy a Huga Kubíčka. Hugo zveřejnil atlas migrace. Konkrétní část kódu ani umístění nemáme u Honzy doložené."),
          ref("ml","CTU · event","ČVUT · akce"),citation("tt-decin","code","Project archive","Archiv projektu")),
        row(t("11–12 Oct 2024","11.–12. října 2024"),t("First place · Robin & Honza","První místo · Robin & Honza"),
          t("With Robin János Morvai, won the hackathon with a solution that inferred a building’s type from energy consumption. The pair had 22 hours to solve and present the task.",
            "S Robinem Jánosem Morvaiem vyhrál hackathon. Dvojice měla 22 hodin na řešení a prezentaci úlohy, ve které ze spotřeby energie určovala typ budovy."),
          ref("ml2024","CTU · task and result","ČVUT · úloha a výsledek"),ref("school2024","School report","Školní zpráva"))),
      t("The 2024 award predates Tým Trampolín. These sources document participation and teaching roles. They do not measure pupils’ learning outcomes.",
        "Ocenění z roku 2024 předchází vzniku Týmu Trampolín. Zdroje dokládají účast a výuku. Výsledky učení žáků z nich nelze určit."),
      ref("robotics","CTU · Ovládáme roboty 2","ČVUT · Ovládáme roboty 2")),
    doc("vojtech-cakrt",name("vojtech-cakrt"),school,
      t("Founding team member · DemocraTICon","Zakládající člen týmu · DemocraTICon"),
      section(t("Team membership","Členství v týmu"),
        row(t("Jan 2026","Leden 2026"),t("The founding roster","Původní soupiska"),
          t("The school magazine lists Vojtěch Čakrt, Daniel Voženílek and Hugo Kubíček as the original Tým Trampolín entry in DemocraTICon. The coordinator also names the three students in the school podcast.",
            "Školní časopis uvádí Vojtěcha Čakrta, Daniela Voženílka a Huga Kubíčka jako původní sestavu Týmu Trampolín pro soutěž DemocraTICon. Ve školním podcastu jsou uvedena stejná tři jména."),
          ref("teamRoster","SHAKE · issue 3, p. 3","SHAKE · číslo 3, s. 3"),ref("lookupTeam","LookUp · 1:55","LookUp · 1:55")))+
      section(t("Competition context","Kontext soutěže"),
        row(t("Jan 2026","Leden 2026"),t("Regional round · Prague","Krajské kolo · Praha"),
          t("The organisers recorded 65 points in 30 minutes and first place in Prague for the registered team. The standings list a single team score. They do not identify who completed the test.",
            "Pořadatel uvádí u přihlášeného týmu 65 bodů za 30 minut a první místo v Praze. Ve výsledkové listině je uvedeno jedno týmové skóre. Nelze z ní určit, kdo test vypracoval."),
          proof("regional"))),
      t("This short record documents membership. The school names Hugo and Daniel as the representatives at the national final. No individual score, technical task or national award is attributed to Vojtěch.",
        "Tento stručný přehled dokládá členství. Podle školní zprávy ve finále reprezentovali tým Hugo a Daniel. Vojtěchovi proto nepřipisujeme individuální skóre, konkrétní technický úkol ani ocenění z finále."),
      ref("teamRoster","SHAKE · team roster","SHAKE · soupiska týmu")),
  ];
}
