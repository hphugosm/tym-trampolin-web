import {leg} from "../../tym-trampolin-astro/src/data/itinerary.ts";
import {escape,link} from "./books.mjs";
const bar=(label,value,fraction,secondary=false)=>`<div><div class="scale-label"><span>${label}</span><b>${value}</b></div>
  <div class="bar${secondary?" alt":""}" aria-hidden="true"><b style="width:${fraction*100}%"></b></div></div>`;
export function studyPages(data,l,t,page,title) {
  const cases=data.projects.filter(p=>p.method.length);
  const number=n=>n.toLocaleString(l==="cs"?"cs-CZ":"en-GB",{minimumFractionDigits:2});
  const flight=leg(513,"2026f",l);
  const figures={
    energomapa:["atlas-solar.webp",t("The national view in the energy atlas","Celostátní pohled v atlasu"),
      `<strong>${t("6,258 areas","6 258 území")}</strong><p>${t("6,254 municipalities and four military districts. Version 0.6.1 has 22 available map indicators.",
        "6 254 obcí a čtyři vojenské újezdy. Verze 0.6.1 má 22 dostupných mapových ukazatelů.")}</p>
        <h2>${t("Areas with data","Území s dostupným údajem")}</h2>
        ${bar(t("Solar yield · PVGIS","Solární výnos · PVGIS"),t("6,258 / 6,258","6 258 / 6 258"),1)}
        ${bar(t("Licensed solar · ERÚ","Výkon FVE · ERÚ"),t("4,484 / 6,258","4 484 / 6 258"),4484/6258,true)}
        ${bar(t("Charging points · MPO","Dobíjení · MPO"),t("530 / 6,258","530 / 6 258"),530/6258)}`],
    yezam:["yezam.webp",t("Illustration of paired peaks","Ilustrace párování vrcholů"),
      `<h2>${t("Two different tests","Dvě různé zkoušky")}</h2>
      ${bar(t("Correctly rejected","Správné odmítnutí"),"34 / 34",1)}
      ${bar(t("Correct foreground and offset","Správné popředí i posun"),"5 / 6",5/6,true)}
      <p>${t("A match can be real and still point to the wrong sound in a mixture.",
        "I skutečná shoda může ve směsi ukázat na jiný zvuk, než který hledáme.")}</p>`],
    "triple-t":["triple-t.webp",t("A synthetic ribbon study","Vlastní studie stuhy"),
      `<h2>${t("Browser preview","Náhled v prohlížeči")}</h2>
      <strong>${number(29.32)} ${t("fps","sn./s")}</strong>
      <p>${t("Interval between draws, in milliseconds","Interval mezi vykresleními v milisekundách")}</p>
      ${bar(t("At the average rate","Při průměrném tempu"),t("34.1","34,1"),34.1/210.1)}
      ${bar(t("Longest gap","Nejdelší mezera"),t("210.1","210,1"),1,true)}`],
    clearmessage:["clear-example.webp",t("A recorded ClearMessage example","Zaznamenaný příklad v ClearMessage"),
      `<h2>${t("SMS phishing test cases","Testovací zprávy s phishingem")}</h2>
      <strong>74 / 88</strong>
      <div class="tallies" aria-hidden="true">${Array.from({length:88},(_,i)=>`<i class="${i>=74?"lost":""}"></i>`).join("")}</div>
      <p>${t("The model missed 14 examples (outlined). Of the 83 messages it called phishing, 74 matched the test labels. The app has separate warning rules.",
        "Model nerozpoznal 14 zpráv (obrysy). Z 83 SMS, které označil za phishing, se u 74 shodl s testem. Pro varování má aplikace další pravidla.")}</p>`],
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
      <p class="small">${t("Decision records in 1.4.1 show that replanning would cancel two meals for six servings in total.","Podle záznamu 1.4.1 by při přeplánování odpadla dvě slíbená jídla, celkem šest porcí.")}</p>`],
    "silent-night":["silent-night.webp",t("The fictional flight application","Aplikace s fiktivním letem"),
      `<h2>${t("Two stops on 24 December","Dvě zastávky 24. prosince")}</h2>
      <table class="clocks"><thead><tr><th scope="col">${t("Stop","Zastávka")}</th><th scope="col">UTC</th><th scope="col">${t("Local","Místní čas")}</th></tr></thead>
      <tbody>${flight.views.map(v=>`<tr><th scope="row">${escape(v.place)}</th><td>${v.utc.slice(0,5)}</td><td>${v.wall.slice(0,5)}</td></tr>`).join("")}</tbody></table>
      <p>${t("Local time goes back 33 minutes. UTC advances 27 minutes and keeps the story in order.",
        "Místní čas se vrátí o 33 minut. V UTC uplyne 27 minut a pořadí příběhu zůstane zachované.")}</p>`],
  };
  return cases.map((p,i)=>{
    const [image,alt,plot]=figures[p.id];
    const section=(name,body,cls="")=>`<div class="line ${cls}"><h3>${name}</h3><p>${body}</p></div>`;
    const refs=p.links.filter((_,index)=>({
      "energomapa":[1,2,3,4],"yezam":[0,1],"triple-t":[0,1],"clearmessage":[1,2,3],"democraticon":[1,3,4],"tt-decin":[1,4,5],"nokitchen":[1,2,3,5],"silent-night":[3,4,5,7]
    }[p.id]).includes(index));
    const contents=i===0 ? `<p class="contents">${t("Eight studies","Osm studií")} &nbsp; / &nbsp; ${cases.map(c=>escape(c.title[l])).join(" · ")}</p>` : "";
    const lab=p.id==="yezam" || p.id==="triple-t";
    const methods=p.id==="yezam" ? [
      t("Overlapping windows each contain 2,048 samples at 11,025 Hz. A Fourier transform finds strong frequencies. Each fingerprint stores the frequencies of two peaks and the time between them.",
        "Při frekvenci 11 025 Hz zpracováváme překrývající se úseky po 2 048 vzorcích. Fourierova transformace odhalí výrazné frekvence. Otisk obsahuje frekvence dvou vrcholů a čas mezi nimi."),
      t("For a pair in the index, subtract the anchor times. Many pairs agreeing on the same shift support a match. If they all share one anchor, the evidence is weaker.",
        "U stejné dvojice v indexu odečteme časy prvních vrcholů. Shodný posun u více dvojic podporuje shodu. Pokud mají společný první vrchol, je výsledek méně průkazný."),
    ] : p.id==="triple-t" ? [
      t("Each scene is a graph of sources and effects. Rust checks edits before swapping graphs. Working back from the output tells the GPU which steps to run. Feedback effects retain the last image.",
        "Scénu tvoří graf zdrojů a efektů. Před výměnou grafu ověříme úpravy v Rustu. Cesta od výstupu zpět určí, co má grafický procesor vykreslit. Efekty se zpětnou vazbou uchovávají minulý obraz."),
      t("The editor receives JPEGs. A native output sends textures directly through Metal. Drawing in the browser, presenting a texture and lighting a screen have separate timings.",
        "Do editoru putují snímky JPEG. Přímý výstup přes Metal pracuje s texturou. Zápis do plátna prohlížeče, předání textury a rozsvícení projekční plochy jsou různé okamžiky."),
    ] : p.method.map(para=>para[l]);
    const role=p.id==="yezam"?t(
      "Hugo Kubíček confirms YEZAM was his individual project. Codex assisted with development, testing and documentation. The code and log are private. The exercise uses synthetic data.",
      "Hugo Kubíček potvrdil, že YEZAM byl jeho samostatný projekt. S vývojem, testy a dokumentací pomáhal Codex. Protokol ani kód nejsou veřejné. Cvičení používá umělá data."
    ):p.role[l];
    const text=contents+title(escape(p.date[l])+" &nbsp; / &nbsp; "+escape(p.status[l]),escape(p.title[l]),escape(p.question[l]))+`
      <figure class="figure-block">
        <div class="image"><img src="/media/portfolio/${image}?print" alt="${escape(alt)}"></div>
        <figcaption class="chart">${plot}</figcaption>
      </figure>
      <div class="tools">${escape(p.stack.join("   ·   "))}</div>
      <section class="method">
        ${methods.map((paragraph,j)=>`<div><h3>${[
        {yezam:t("Fingerprint","Otisk"),"triple-t":t("Render graph","Graf vykreslování"),energomapa:t("Data pipeline","Zpracování dat"),clearmessage:t("Interface","Rozhraní"),democraticon:t("Story structure","Stavba příběhu"),"tt-decin":t("Mapping","Mapování"),nokitchen:t("Constraints","Podmínky"),"silent-night":t("Architecture","Architektura")},
        {yezam:t("Alignment","Zarovnání"),"triple-t":t("Output paths","Cesty výstupu"),energomapa:t("Aggregation","Agregace"),clearmessage:t("Training and test","Trénování a test"),democraticon:t("Production","Tvorba obsahu"),"tt-decin":t("Backtesting","Zpětné testy"),nokitchen:t("Allocation","Přidělování"),"silent-night":t("Replay","Přehrávání")}
      ][j][p.id]}</h3><p>${escape(paragraph)}</p></div>`).join("")}
      </section>
      ${section(t("Contribution","Zapojení"),escape(role))}
      ${section(t("Findings","Výsledky"),escape(p.finding[l]))}
      ${section(t("Limits","Omezení"),escape(p.limit[l])+(p.id==="tt-decin"?" "+t(
        "From 2022 the population figures also include some people with temporary protection.",
        "Od roku 2022 statistika obyvatel zahrnuje i některé držitele dočasné ochrany."
      ):""))}
      ${section(t("Next test","Další krok"),escape(p.next[l]))}
      ${section(lab?t("Background","K metodě"):t("Evidence","Zdroje"),refs.map(ref=>link(ref.href,ref.label[l])).join(" "),"links")}`;
    const studyURL="https://tymtrampolin.cz/"+(l==="cs"?"cs/projekty/":"projects/")+p.id+"/#explore";
    return page("study",text,i+1,cases.length,lab?studyURL:p.links[0].href,lab?t("Try the portfolio exercise","Cvičení na webu týmu"):p.links[0].label[l]);
  }).join("");
}
