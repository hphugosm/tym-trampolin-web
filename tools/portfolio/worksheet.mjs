import {solarProblem} from "../../tym-trampolin-astro/src/data/solar-problem.ts";
import {energySource, sources} from "../../tym-trampolin-astro/src/data/evidence.ts";

export function worksheet(l,t,page,title,link) {
  const rows=solarProblem(l);
  const formula=t("kW per resident = assigned MW × 1,000 ÷ population","kW na osobu = přiřazený výkon v MW × 1 000 ÷ počet obyvatel");
  const table=(headers,body)=>`<table><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join("")}</tr></thead>
  <tbody>${body.map(([name,...values])=>`<tr><th scope="row">${name}</th>${values.map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const question=(i,head,text,lines)=>`<div class="task"><b>0${i}</b><div><h2>${head}</h2><p>${text}</p>${'<div class="write"></div>'.repeat(lines)}</div></div>`;
  const region=t("Region","Kraj");
  const full=t("All residents","všichni obyvatelé");
  const references=`<div class="source-row">${t("Data via EnergoMapa Česka 0.6.1","Podle EnergoMapy Česka 0.6.1")} &nbsp; / &nbsp;
    ${link(energySource+"public/data/metrics/solar_capacity.json",t("ERÚ capacity","Výkon podle ERÚ"))} &nbsp; · &nbsp;
    ${link(energySource+"public/data/territories.json",t("2025 population","Obyvatelstvo 2025"))} &nbsp; · &nbsp;
    ${link(energySource+"docs/data-model.md",t("Aggregation","Sčítání údajů"))}</div>`;
  const unit=t("kW per resident","kW na osobu");
  const challenge=title(t("Student sheet · 10 minutes · calculator","Pracovní list · 10 minut · kalkulačka"),
    t("Whom do we <em>count?</em>","Koho <em>počítáme?</em>"),
    t("Which region has more recorded solar capacity per resident? Try two ways to answer the same question.",
      "Ve kterém kraji připadá na obyvatele vyšší evidovaný výkon solárních elektráren? Zkuste na stejnou otázku odpovědět dvěma způsoby."))+`
    <div class="context"><p>${t("The figures cover licensed solar capacity that the atlas matched to a specific area on 1 October 2026. Some areas have no matching record. Column A counts only people in areas with a match. Column B counts everyone in the region. Both use 2025 population data.",
      "Výkon licencovaných solárních elektráren k 1. říjnu 2026 se atlasu podařilo přiřadit jen k některým územím. Sloupec A uvádí počet obyvatel území se záznamem. Sloupec B zahrnuje celý kraj. Obě populace jsou z roku 2025.")}</p></div>
    ${table([region,t("Assigned MW","Přiřazené MW"),t("A · covered residents","A · s údajem"),"B · "+full],
       rows.map(r=>[r.name,r.mw,r.known,r.all]))}
    <p class="equation">${formula}</p>
    ${question(1,t("Use column A","Použijte sloupec A"),
      t("Calculate both rates. Round only the final answer to three decimal places. Circle the higher value.","Spočítejte oba podíly. Až výsledek zaokrouhlete na tři desetinná místa. Vyšší hodnotu zakroužkujte."),2)}
    ${question(2,t("Switch to column B","Přejděte ke sloupci B"),
      t("Keep the capacity figures fixed. Which region now leads? Explain what changed.","Výkon ponechte stejný. Který kraj teď vede? Popište, co se změnilo."),2)}
    ${question(3,t("Write one careful sentence","Napište přesnou větu"),
      t("An editor wants a headline. State the population you used and one thing the data cannot tell you.","Redaktor chce titulek. Uveďte, kterou populaci jste zvolili a co z dat nelze zjistit."),2)}
    ${references}`;
  const key=title(t("Answer key · teacher copy","Řešení pro vyučující"),
    t("Two different <em>rankings.</em>","Dvě různá <em>pořadí.</em>"),
    t("South Bohemia leads within the areas with records. Plzeň leads when the same capacity is spread across all residents. The numerator stays fixed.",
      "V územích s údajem vede Jihočeský kraj. Když stejný výkon vydělíme počtem všech obyvatel, vede Plzeňský kraj. Čitatel se nemění."))+`
    ${table([region,"A · "+unit,"B · "+unit,t("Population coverage","Pokrytí populace")],
        rows.map(r=>[r.name,r.rateKnown,r.rateAll,r.coverage+(l==="cs"?" %":"%")]))}
    <div class="workings">${rows.map(r=>`<div><h2>${r.name}</h2>
      <p>${r.mw} × 1 000 ÷ ${r.known} ≈ <strong>${r.rateKnown}</strong></p>
      <p>${r.mw} × 1 000 ÷ ${r.all} ≈ <strong>${r.rateAll}</strong></p>
      <small>${t("Residents outside the covered areas","Obyvatelé mimo území s údajem")} · ${r.missing}</small></div>`).join("")}</div>
    <div class="explain"><h2>${t("Why the lead changes","Proč se pořadí obrátí")}</h2>
      <p>${t("Multiply the first rate by the share of residents in areas with records to get the second rate. Records cover 455 of 624 areas in South Bohemia and 395 of 501 in Plzeň. Weight these areas by their population.",
        "První výsledek vynásobte podílem obyvatel v územích s údajem. Dostanete druhý výsledek. V Jihočeském kraji má záznam 455 z 624 území, v Plzeňském 395 z 501. Každé území má jinou velikost, proto záleží na počtu jeho obyvatel.")}</p></div>
    <div class="explain"><h2>${t("A headline we could defend","Příklad přesného titulku")}</h2>
    <p>${t("Among residents of areas covered by the register, South Bohemia has more assigned solar capacity per person than Plzeň. The register alone cannot tell us how much capacity is missing.",
      "V územích se záznamem připadá na obyvatele jižních Čech vyšší přiřazený výkon než na obyvatele Plzeňského kraje. Z registru samotného nezjistíme, jak velký výkon v něm chybí.")}</p></div>
    <div class="callout"><h2>${t("One more check","Kontrolní otázka")}</h2><p>${t("If a region reports every area, must the two rates agree? Yes. The populations are identical, so both rates have the same denominator. In the atlas snapshot, Prague is one example.",
      "Pokud mají údaj všechna území kraje, budou podíly shodné? Ano. Počet obyvatel je v obou případech stejný. V této verzi atlasu je příkladem Praha.")}</p></div>
    <div class="explain"><p class="small">${t("The register describes installed capacity. We cannot infer electricity production or the missing capacity of areas without a matching record.",
      "Záznamy popisují instalovaný výkon. Z výpočtu nezjistíme, kolik elektřiny elektrárny vyrobily ani jaký je výkon v územích bez záznamu.")}</p></div>
    ${references}`;
  return page("lesson",challenge,1,2,sources.atlas,t("Open the atlas · Czech","Otevřít atlas"))+
    page("lesson",key,2,2,sources.atlas,t("Open the atlas · Czech","Otevřít atlas"));
}
