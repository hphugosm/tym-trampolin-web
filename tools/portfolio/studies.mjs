import {escape,link} from "./books.mjs";
const bar=(label,value,fraction,secondary=false)=>`<div><div class="scale-label"><span>${label}</span><b>${value}</b></div>
  <div class="bar${secondary?" alt":""}" aria-hidden="true"><b style="width:${fraction*100}%"></b></div></div>`;
export function studyPages(data,l,t,page,title) {
  const cases=data.projects.filter(p=>p.method.length);
  const number=n=>n.toLocaleString(l==="cs"?"cs-CZ":"en-GB",{minimumFractionDigits:2});
  const figures={
    energomapa:["atlas-solar.webp",t("The national view in the energy atlas","Celostátní pohled v atlasu"),
      `<strong>${t("6,258 areas","6 258 území")}</strong><p>${t("6,254 municipalities and four military districts. Version 0.6.1 has 22 available map indicators.",
        "6 254 obcí a čtyři vojenské újezdy. Verze 0.6.1 má 22 dostupných mapových ukazatelů.")}</p>
        <h2>${t("Areas with data","Území s dostupným údajem")}</h2>
        ${bar(t("Solar yield · PVGIS","Solární výnos · PVGIS"),t("6,258 / 6,258","6 258 / 6 258"),1)}
        ${bar(t("Licensed solar · ERÚ","Výkon FVE · ERÚ"),t("4,484 / 6,258","4 484 / 6 258"),4484/6258,true)}
        ${bar(t("Charging points · MPO","Dobíjení · MPO"),t("530 / 6,258","530 / 6 258"),530/6258)}`],
    clearmessage:["clear-example.webp",t("A recorded ClearMessage example","Zaznamenaný příklad v ClearMessage"),
      `<h2>${t("SMS phishing test cases","Testovací zprávy s phishingem")}</h2>
      <strong>74 / 88</strong>
      <div class="tallies" aria-hidden="true">${Array.from({length:88},(_,i)=>`<i class="${i>=74?"lost":""}"></i>`).join("")}</div>
      <p>${t("74 classified as phishing. The 14 outlined cases received other labels. This measures the classifier, not whether the app warns a reader.",
        "74 SMS klasifikovaných jako phishing. Zbylých 14 dostalo jiný štítek. Počty popisují klasifikaci. Pro varování má aplikace další pravidla.")}</p>`],
    democraticon:["elbot.webp",t("The course listing on ELBOT","Kurz v katalogu ELBOT"),
      `<strong>${t("7 lessons","7 lekcí")}</strong>
      <p>${t("A flower club has to make a collective decision. What happens when members disagree?",
        "Květinový klub se musí společně rozhodnout. Co se stane, když se členové neshodnou?")}</p>
      <div class="trace">${[t("Story","Příběh"),t("Viewpoints","Pohledy"),t("Exercise","Cvičení")].map((v,i)=>`<div><b>0${i+1}</b>${v}</div>`).join("")}</div>
      <p class="small">${t("Estimated duration on ELBOT · 12 min","Odhadovaný čas podle ELBOTu · 12 min")}</p>`],
    "tt-decin":["migration.webp",t("Municipal migration atlas","Atlas migrace v obcích"),
      `<h2>${t("Regional balance","Saldo v kraji")}</h2>
      <p>${t("Mean absolute error in people, 2015–2021. Lower is better.","Průměrná absolutní chyba v osobách, 2015–2021. Méně je lépe.")}</p>
      ${bar(t("Moving average","Klouzavý průměr"),number(925.38),925.38/1200)}
      ${bar(t("Model selector","Výběr modelu"),number(1087.62),1087.62/1200,true)}
      <p class="small">${t("Municipal errors were 14.33 and 14.25 respectively. The selector could choose a simple baseline.",
        "V obcích byly chyby 14,33 a 14,25 ve stejném pořadí. Ve výběru byly i jednoduché metody.")}</p>`],
    nokitchen:["nokitchen.webp",t("Weekly meal plan on synthetic data","Týdenní plán na modelových datech"),
      `<h2>${t("A late donation","Dodatečný dar")}</h2>
      <p>${t("12 extra packs of chickpeas. Servings covered out of 378 requested.","12 balení cizrny navíc. Pokryté porce z celkem 378 požadovaných.")}</p>
      ${bar(t("Keep commitments","Dodržet závazky"),"309 / 378",309/378)}
      ${bar(t("Replan","Přeplánovat"),"310 / 378",310/378,true)}
      <p class="small">${t("Scenario results from 1.3.1. The public interface shows 1.4.1.","Scénáře podle 1.3.1. Veřejná verze rozhraní je 1.4.1.")}</p>`],
    "silent-night":["silent-night.webp",t("The fictional flight application","Aplikace s fiktivním letem"),
      `<h2>${t("One timeline, two languages","Jedna osa, dva jazyky")}</h2>
      <div class="trace">${["UTC",t("Scene","Scéna"),t("Report","Zpráva")].map((v,i)=>`<div><b>0${i+1}</b>${v}</div>`).join("")}</div>
      <p>${t("A shared clock determines the position and the dispatch that plays. A replay can revisit the same sequence after Christmas.",
        "Společný čas určuje polohu i přehrávané hlášení. Stejnou sekvenci lze znovu sledovat i po Vánocích.")}</p>`],
  };
  return cases.map((p,i)=>{
    const [image,alt,plot]=figures[p.id];
    const section=(name,body,cls="")=>`<div class="line ${cls}"><h3>${name}</h3><p>${body}</p></div>`;
    const refs=p.links.filter((_,index)=>({
      "energomapa":[1,2,3,4],"clearmessage":[1,2,3],"democraticon":[1,3,4],"tt-decin":[1,4,5],"nokitchen":[1,3,4],"silent-night":[1,3]
    }[p.id]).includes(index));
    const contents=i===0 ? `<p class="contents">${t("Six studies","Šest studií")} &nbsp; / &nbsp; ${cases.map(c=>escape(c.title[l])).join(" · ")}</p>` : "";
    const text=contents+title(escape(p.date[l])+" &nbsp; / &nbsp; "+escape(p.status[l]),escape(p.title[l]),escape(p.question[l]))+`
      <figure class="figure-block">
        <div class="image"><img src="/media/portfolio/${image}?print" alt="${escape(alt)}"></div>
        <figcaption class="chart">${plot}</figcaption>
      </figure>
      <div class="tools">${escape(p.stack.join("   ·   "))}</div>
      <section class="method">
        ${p.method.map((paragraph,j)=>`<div><h3>${[
        {energomapa:t("Data pipeline","Zpracování dat"),clearmessage:t("Interface","Rozhraní"),democraticon:t("Story structure","Stavba příběhu"),"tt-decin":t("Mapping","Mapování"),nokitchen:t("Constraints","Podmínky"),"silent-night":t("Architecture","Architektura")},
        {energomapa:t("Aggregation","Agregace"),clearmessage:t("Training and test","Trénování a test"),democraticon:t("Production","Tvorba obsahu"),"tt-decin":t("Backtesting","Zpětné testy"),nokitchen:t("Allocation","Přidělování"),"silent-night":t("Replay","Přehrávání")}
      ][j][p.id]}</h3><p>${escape(paragraph[l])}</p></div>`).join("")}
      </section>
      ${section(t("Contribution","Zapojení"),escape(p.role[l]))}
      ${section(t("Findings","Výsledky"),escape(p.finding[l]))}
      ${section(t("Limits","Omezení"),escape(p.limit[l])+(p.id==="tt-decin"?" "+t(
        "From 2022 the population figures also include some people with temporary protection.",
        "Od roku 2022 statistika obyvatel zahrnuje i některé držitele dočasné ochrany."
      ):""))}
      ${section(t("Next test","Další krok"),escape(p.next[l]))}
      ${section(t("Evidence","Zdroje"),refs.map(ref=>link(ref.href,ref.label[l])).join(" "),"links")}`;
    return page("study",text,i+1,cases.length,p.links[0].href,p.links[0].label[l]);
  }).join("");
}
