import {byId} from "./selection.mjs";
import QRCode from "qrcode";
import {studyPages} from "./studies.mjs";
import {forecastNote} from "./forecast.mjs";
import {worksheet} from "./worksheet.mjs";

export const escape = text=>String(text).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
export const link = (href,label)=>`<a href="${escape(href)}">${escape(label)}</a>`;
const num = n=>String(n).padStart(2,"0");
export function qr(url,label) {
  const {size,data}=QRCode.create(url,{errorCorrectionLevel:"M"}).modules;
  const cells=[];
  for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
    if(data[size*y+x]) cells.push(`M${x} ${y}h1v1h-1z`);
  }
  return `<a href="${escape(url)}" aria-label="${escape(label)}"><svg class="qr" viewBox="-4 -4 ${size+8} ${size+8}" role="img" aria-label="QR · ${escape(label)}" shape-rendering="crispEdges">
    <path d="${cells.join("")}" fill="#10121a"/></svg></a>`;
}

export function books(data,l) {
  const cs=l==="cs";
  const t=(en,cz)=>cs?cz:en;
  const {sources:s,contact,team,results}=data;
  const defs={
    profile:t("Team Academic Profile","Akademický profil týmu"),
    study:t("Selected Projects Portfolio","Portfolio vybraných projektů"),
    forecast:t("Migration · Research note","Migrace · Studie"),
    lesson:t("Solar capacity · worksheet","Fotovoltaika · pracovní list"),
    evidence:t("Achievements & Evidence","Výsledky a doklady"),
  };
  const page=(name,body,n,pages,href,action)=> {
    const short=href.replace(/^https:\/\/(www\.)?/,"").replace(/\/$/,"");
    return `<section class="paper ${name}" aria-label="${defs[name]} · ${n}">
      <header class="print-header">
        <div class="brand"><img src="/brand/tt-symbol.webp" alt="">Tým Trampolín</div>
        <div class="stamp">${defs[name]} <span>${num(n)} / ${num(pages)}</span></div>
      </header>
      <main class="paper-content">${body}</main>
      <footer class="print-footer">
        <div><small>${t("Prague & Děčín, CZ","Praha a Děčín, CZ")} · 29. 12. 2026</small>${link("mailto:"+contact.email,contact.email)}</div>
        <div class="ref"><small>${escape(action)}</small>${link(href,short)}</div>
        ${qr(href,action)}
      </footer>
    </section>`;
  };
  const title=(kicker,main,lead)=>`<div class="kicker">${kicker}</div><h1>${main}</h1><p class="intro">${lead}</p>`;
  const profileRoles={
    "hugo-kubicek": t("Team lead. Built EnergoMapa and published the migration atlas. Used Codex on ClearMessage and YEZAM.","Vede tým. Vytvořil EnergoMapu a zveřejnil atlas migrace. Na ClearMessage a YEZAM pracoval s pomocí Codexu."),
    "daniel-vozenilek": t("Built the first team site with Hugo using AI. Competed with him at DemocraTICon and entered Tour de App.","S Hugem vytvořil pomocí AI první web týmu. Společně soutěžili v DemocraTIConu a přihlásili se do Tour de App."),
    "vojtech-cakrt": t("Founding member listed on the Prague roster for DemocraTICon.","Zakládající člen uvedený na soupisce pražského kola DemocraTIConu."),
    "honza-smrz": t("Teaches robotics at CTU Děčín. Took part in the 2026 ML/AI hackathon there with Hugo.","Učí děti robotiku na ČVUT v Děčíně. V roce 2026 se tam s Hugem zúčastnil hackathonu ML/AI."),
  };
  const selectedResults=[
    ["online",t("National online round · 384 teams ranked","Online kolo ČR · 384 hodnocených týmů"),t("PDF, p. 1","PDF, s. 1")],
    ["final",t("National final · 26 teams","Celostátní finále · 26 týmů"),t("PDF, p. 2","PDF, s. 2")],
    ["democracy",t("National final · 11 teams","Celostátní finále · 11 týmů"),t("Organiser","Pořadatel")],
    ["evo","Hugo Kubíček","Devpost"],
  ].map(([id,summary,label])=>({item:byId(results,id),summary,label}));
  const credited=Object.entries(profileRoles).map(([id,role])=>({member:byId(team,id),role}));
  const profile=page("profile",title(t("Student technology team  /  Prague & Děčín","Studentský technologický tým  /  Praha a Děčín"),
    t("Team Academic <em>Profile</em>","Akademický <em>profil týmu</em>"),
    t("Three students at Anglicko-české gymnázium Amazon formed our team for DemocraTICon in January 2026. Today there are four of us. Our work spans software, experiments with public data and learning materials.",
      "V lednu 2026 jsme na Anglicko-českém gymnáziu Amazon ve třech založili tým pro soutěž DemocraTICon. Dnes jsme čtyři. Vyvíjíme software, testujeme modely na veřejných datech a tvoříme výukové materiály."))+
    `<section class="part">
      <h2 class="rule-heading">${t("Selected results · 2026","Vybrané výsledky · 2026")}</h2>
      ${selectedResults.map(({item,summary,label})=>`<div class="row"><span class="rank">${item.value[l]}</span>
        <p><b>${item.event[l]}</b> · ${summary}</p>
        ${link(item.href,label)}</div>`).join("")}
    </section>
    <p class="sample">${t("Our public work includes an energy atlas with 22 indicators, a migration study of 354 municipalities and a seven-lesson course on pluralism.",
      "Veřejné práce zahrnují energetický atlas s 22 ukazateli, studii migrace ve 354 obcích a sedm lekcí o pluralismu.")}</p>
    <section class="part people">
      <h2 class="rule-heading">${t("Who did what","Zapojení členů")}</h2>
      ${credited.map(({member,role})=>`<div class="row"><b>${link("https://tymtrampolin.cz/"+(cs?"cs/tym/":"team/")+member.id+"/",member.name)}</b><p>${role}</p></div>`).join("")}
    </section>
    <section class="callout"><h2>${t("What we would like to test next","Co chceme dále ověřit")}</h2>
      <p>${t("We welcome research mentoring on two questions. How well does the message classifier transfer to fresh Czech samples? How much does a migration forecast depend on geographic scale?",
        "Uvítáme odborné vedení při řešení dvou otázek. Jak si klasifikátor zpráv poradí s novými českými vzorky? Nakolik výsledek migrační předpovědi závisí na územním měřítku?")}</p>
    </section>`,1,1,"https://tymtrampolin.cz/"+(cs?"cs/":""),t("Team website","Web týmu"));

  const item=(heading,metric,detail,body,links)=>`<section class="item">
    <div class="titlebar"><h2>${heading}</h2><b class="mark">${metric}</b></div>
    <div class="by">${detail}</div><p>${body}</p>
    <div>${links.map(([href,label])=>link(href,label)).join(" ")}</div>
  </section>`;
  const codes=(a,b)=>`<div class="print-links">${[a,b].map(([href,name,detail])=>`<div>${qr(href,name)}<div><b>${name}</b><small>${detail}</small></div></div>`).join("")}</div>`;
  const energy=page("evidence",
    title(t("Team result  /  National competition","Týmový výsledek  /  Celostátní soutěž"),
      t("Energy <em>Olympiad</em>","Energetická <em>olympiáda</em>"),
      t("The organiser publishes two separate standings. Look for the entry “tým trampolín” and Anglicko-české gymnázium AMAZON in Prague.",
        "Pořadatel zveřejnil dvě samostatné listiny. V obou hledejte řádek „tým trampolín“ a Anglicko-české gymnázium AMAZON z Prahy."))+
    `<ul class="counts"><li><strong>410</strong><small>${t("registered teams","přihlášených týmů")}</small></li>
    <li><strong>${t("1,136","1 136")}</strong><small>${t("registered students","přihlášených studentů")}</small></li>
    <li><strong>384</strong><small>${t("teams ranked online","hodnocených týmů online")}</small></li></ul>`+
    item(t("National online round","Celostátní online kolo"),t("1st","1. místo"),t("16 October 2026 · Online","16. října 2026 · online"),
      t("Tým Trampolín scored 22 points in 59 minutes and 8 seconds. We headed the national list in this round and qualified for the in-person final.",
        "Tým Trampolín získal 22 bodů za 59 minut a 8 sekund. První příčka v celostátním pořadí tohoto kola znamenala postup do prezenčního finále."),
      [[s.school,t("Online standings · PDF, p. 1, row 1","Školní kolo · PDF, s. 1, řádek 1")],[s.energy,t("Registration figures","Počty přihlášených")]])+
    item(t("National final","Celostátní finále"),t("19th","19. místo"),
      t("12–13 November 2026 · Faculty of Electrical Engineering, CTU Prague","12.–13. listopadu 2026 · Fakulta elektrotechnická ČVUT v Praze"),
      t("The final list contains 26 teams. The organiser recorded 2.230 for our team. The standings provide one team score. Our registration names Hugo Kubíček and Daniel Voženílek.",
        "Ve finálové listině je 26 týmů. Pořadatel u nás uvádí výsledné hodnocení 2,230. Jde o společné skóre týmu. V naší registraci jsou Hugo Kubíček a Daniel Voženílek."),
      [[s.final,t("Final standings · PDF, p. 2, row 19","Finálová listina · PDF, s. 2, řádek 19")]])+
    `<section class="proof-grid">
      <div><h2>${t("The island brief","Finálový úkol")}</h2><p>${t("Our public calculator records 88 known cases for design F24. Adding pumped storage shortened the worst reserve restoration from 88 to 87 minutes. Three cases got slower.",
        "Veřejná kalkulačka pro F24 uvádí 88 známých případů. Přečerpávání zkrátilo nejdelší obnovu rezervy z 88 na 87 minut. Ve třech případech ji prodloužilo.")}</p>${link(s.calculator,t("Original calculator","Původní kalkulačka"))}</div>
      <div><h2>${t("A separate atlas","Samostatný atlas")}</h2><p>${t("Between rounds, Hugo published EnergoMapa Česka. Its public development ran from 27 October to 7 November. The competition scores belong to the two rounds above.",
        "Mezi koly Hugo zveřejnil EnergoMapu Česka. Veřejný vývoj probíhal od 27. října do 7. listopadu. Soutěžní hodnocení se vztahuje k oběma výše uvedeným kolům.")}</p>${link("https://github.com/hphugosm/energomapa-cr",t("Atlas · public code","Atlas · veřejný kód"))}</div>
    </section>`+codes(
      [s.school,t("Online results","Školní kolo"),t("PDF · page 1, row 1","PDF · strana 1, řádek 1")],
      [s.final,t("Final standings","Finálové pořadí"),t("PDF · page 2, row 19","PDF · strana 2, řádek 19")]
    ),1,2,s.energy,t("Competition organiser","Pořadatel soutěže"));
  const other=page("evidence",
    title(t("DemocraTICon and EVOHACKS  /  2026","DemocraTICon a EVOHACKS  /  2026"),
      t("Team and individual <em>results</em>","Tým a <em>jednotlivec</em>"),
      t("DemocraTICon recognised a team entry. At EVOHACKS, Hugo Kubíček earned the award for an individual project.",
        "V soutěži DemocraTICon porota hodnotila společnou práci týmu. Ocenění na EVOHACKS získal Hugo Kubíček za vlastní projekt."))+
    item(t("DemocraTICon · Prague","DemocraTICon · Praha"),t("1st","1. místo"),t("January 2026 · Regional qualification","Leden 2026 · Krajské kolo"),
      t("The roster lists Hugo Kubíček, Daniel Voženílek and Vojtěch Čakrt. The team scored 65 points in 30 minutes. Nationwide, 318 teams from 65 schools entered.",
        "Na soupisce jsou Hugo Kubíček, Daniel Voženílek a Vojtěch Čakrt. Tým získal 65 bodů za 30 minut. Celkem se přihlásilo 318 týmů z 65 škol."),
      [[s.prague,t("Prague standings · PDF, p. 1","Pořadí v Praze · PDF, s. 1")],[s.teamRoster,t("SHAKE 3 · roster, p. 3","SHAKE 3 · složení týmu, s. 3")]])+
    item("DemocraTICon · Olomouc",t("3rd","3. místo"),t("9–10 April 2026 · National final","9.–10. dubna 2026 · Celostátní finále"),
      t("Hugo and Daniel represented the team among 11 finalists. Our course on pluralism and tolerance uses a disagreement in a flower club to explore different points of view.",
        "Hugo a Daniel reprezentovali tým mezi 11 finalisty. V našem kurzu o pluralismu a toleranci vycházíme ze sporu v květinovém klubu a zkoumáme různé pohledy na stejnou situaci."),
      [[s.democracy,t("Organiser’s results","Výsledky pořadatele")],[s.ceremony,t("SHAKE 4 · p. 3","SHAKE 4 · s. 3")],[s.course,t("ELBOT course","Kurz na ELBOTu")],[s.lookupWeb,t("LookUp #7 · 14:02","LookUp č. 7 · 14:02")]])+
    item("EVOHACKS · ClearMessage",t("2nd","2. místo"),t("10–11 October 2026 · Online · AI for Automation","10.–11. října 2026 · Online · AI for Automation"),
      t("Devpost lists Hugo Kubíček as the sole creator and records second place. His prototype explains cues in suspicious messages. The public demo replays a recorded example.",
        "Devpost uvádí jediného autora Huga Kubíčka a druhé místo. Prototyp vysvětluje varovné znaky u podezřelých zpráv. Veřejná ukázka přehrává připravený příklad."),
      [[s.evo,t("Devpost · award and creator","Devpost · cena a autor")],[s.clear,t("Recorded demo","Uložená ukázka")],[byId(byId(data.projects,"clearmessage").links,"evaluation").href,t("Evaluation","Vyhodnocení")]])+
    `<section class="callout"><h2>${t("Reading this record","Jak číst doklady")}</h2><p>${t("Use the organisers’ lists for placements and the school reports for team membership. Project tests describe specific datasets. They do not measure impact on learners or the public.",
       "Umístění ověřte v seznamech pořadatelů, složení týmu ve školních zprávách. Testy projektů popisují konkrétní datové sady. Dopad na studenty ani veřejnost jimi nebyl měřen.")}</p></section>`+codes(
        [s.prague,t("Prague standings","Pořadí v Praze"),t("DemocraTICon · PDF, p. 1","DemocraTICon · PDF, s. 1")],
        [s.evo,t("Award and creator","Ocenění a autor"),"EVOHACKS · Devpost"]
      ),2,2,s.democracy,t("DemocraTICon results","Výsledky DemocraTIConu"));
  return [
    {file:"forecast-note",title:defs.forecast,body:forecastNote(l,t,page,title,link,data.paths.forecast[l])},
    {file:"solar-method",title:defs.lesson,body:worksheet(l,t,page,title,link)},
    {file:"team-profile",title:defs.profile,body:profile},
    {file:"selected-projects",title:defs.study,body:studyPages(data,l,t,page,title)},
    {file:"achievements",title:defs.evidence,body:energy+other},
  ];
}
