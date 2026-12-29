import {municipal, region, scores, numbers, firstGap, laterGains} from "../../tym-trampolin-astro/src/data/rolling-forecast.ts";
import {sources} from "../../tym-trampolin-astro/src/data/evidence.ts";

export function forecastNote(l,t,page,title,link,path) {
  const fmt=numbers(l);
  const number=fmt.number;
  const rows=municipal.map(r=>[String(r.year),scores([r])]);
  const all=scores(municipal);
  rows.push(["2023–25",all]);
  const reg=scores(region);
  const after=scores(municipal.slice(1));
  const bar=(n,style)=>`<td><div class="strip"><span><i class="${style}" style="width:${n*2}%"></i></span><b>${number(n)}</b></div></td>`;
  const body=title(t("Net migration · Ústí nad Labem Region · 2023–2025","Saldo stěhování · Ústecký kraj · 2023–2025"),
    t("How much can <em>one year</em> change?","Co změní <em>jediný rok?</em>"),
    t("A forecast based on the previous year had lower error in 2024 and 2025. Across all three years, the three-year mean was more accurate. Why do these comparisons differ?",
      "Předpověď podle loňské hodnoty měla v letech 2024 a 2025 menší chybu. Za celé tři roky byl přesnější tříletý průměr. Proč se tato dvě srovnání liší?"))+`
    <h2>${t("Two rules, one year ahead","Dvě pravidla pro příští rok")}</h2>
    <p>${t("For each of 354 municipalities, net migration equals arrivals minus departures. Both rules predict year t from earlier balances. One uses t−1. The other averages t−3 to t−1. The window moves forward each year. Each of 1,062 municipality-years carries the same weight in the mean absolute error. Only displayed values are rounded.",
      "V každé z 354 obcí je saldo rozdílem mezi počtem přistěhovalých a vystěhovalých. První pravidlo odhaduje rok t podle hodnoty z roku t−1. Druhé používá průměr let t−3 až t−1. S dalším rokem se vstupy posunou. V průměrné absolutní chybě má všech 1 062 dvojic obec a rok stejnou váhu. Zaokrouhlují se jen zobrazené hodnoty.")}</p>
    <table>
      <caption>${t("Mean absolute error in people · lower is better · common scale 0–50","Průměrná absolutní chyba v osobách · méně je lépe · společné měřítko 0–50")}</caption>
      <thead><tr><th scope="col">${t("Year","Rok")}</th><th scope="col">${t("Pairs","Dvojice")}</th>
      <th scope="col">${t("Previous year","Minulý rok")}</th><th scope="col">${t("Three-year mean","Průměr tří let")}</th></tr></thead>
      <tbody>${rows.map(([year,v])=>`<tr><th scope="row">${year}</th><td>${fmt.count(v.count)}</td>${bar(v.last,"previous")}${bar(v.average,"average")}</tr>`).join("")}</tbody>
    </table>
    <p class="equation">${t(`In 2023 the previous-year rule lost by ${number(firstGap)} people per municipality. Its two later wins added up to just ${number(laterGains)}. Each year counts equally.`,
      `V roce 2023 loňská hodnota zaostala o ${number(firstGap)} osoby na obec. Za další dva roky získala v součtu náskok jen ${number(laterGains)} osoby. Všechny roky mají stejnou váhu.`)}</p>
    <h2>${t("The influence of 2022","Jak se projevil rok 2022")}</h2>
    <p>${t(`The regional balance rose to +16,061 in 2022 and fell to +2,017 in 2023. Repeating 2022 carried the entire spike into 2023. The three-year mean still included it in 2024 and 2025. Looking only at 2024–25, the errors were ${number(after.last)} versus ${number(after.average)} people per municipality.`,
      `Saldo kraje vzrostlo v roce 2022 na +16 061 osob a o rok později kleslo na +2 017. Loňská hodnota přenesla celý skok do roku 2023. V průměru zůstal rok 2022 i pro odhady let 2024 a 2025. Za tyto poslední dva roky vyšly chyby ${number(after.last)} a ${number(after.average)} osoby na obec.`)}</p>
    <p>${t(`Adding local balances before scoring gives a separate regional comparison. Across just three forecasts, the errors were ${number(reg.last)} and ${number(reg.average)} people. Opposing local errors can cancel.`,
      `Krajské srovnání vychází ze součtu sald obcí. U pouhých tří předpovědí vyšly chyby ${number(reg.last)} a ${number(reg.average)} osoby. Opačné odchylky se mohou vyrušit.`)}</p>
    <h2>${t("Scope and reproducibility","Meze a ověření")}</h2>
    <p>${t("These retrospective estimates use one data release. The population definition changed in 2022. Three years cannot establish future performance or the cause of the spike. All 2,124 input rows matched seven CZSO workbooks.",
        "Zpětný test vychází z jednoho vydání dat. V roce 2022 se změnilo vymezení sledované populace. Tři roky nestačí k určení budoucí převahy ani příčiny výkyvu. Všech 2 124 vstupních řádků souhlasí se sedmi sešity ČSÚ.")}</p>
    <div class="byline">${t("Codex prepared the analysis and code for this portfolio after the Děčín hackathon. The event’s original model selector was not rerun. This note has not been peer reviewed.",
      "Analýzu a kód pro portfolio připravil Codex po hackathonu v Děčíně. Test nevyužívá původní algoritmus pro výběr modelů. Studie neprošla odborným recenzním řízením.")}</div>
    <div class="citations">${t("Derived data","Upravená data")} · ${link(sources.csoData,t("CZSO","ČSÚ"))} · ${link("https://creativecommons.org/licenses/by/4.0/","CC BY 4.0")} · ${link(sources.municipalPanel,"TT-Decin · b765a69")} · ${link(sources.csoMethods,t("Definitions","Metodika"))} · ${link("https://tymtrampolin.cz/media/portfolio/reproduce.zip",t("Code and CSV","Kód a CSV"))}</div>`;
  return page("forecast",body,1,1,"https://tymtrampolin.cz"+path,t("Interactive analysis","Interaktivní rozbor"));
}
