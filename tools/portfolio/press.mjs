import {selectedStudies} from "./selection.mjs";
import {join} from "node:path";
import {readFile,writeFile,copyFile} from "node:fs/promises";
export async function pressFiles({catalogue:d,tools,root,press}) {
  const symbol=await readFile(join(tools,"..","tym-trampolin-editorial","brand","tt-symbol.svg"),"utf8");
  await writeFile(join(press,"logo-trampolin.svg"),symbol);
  const onWhite=symbol.replace('<rect width="1536"', '<rect x="320" y="168" width="896" height="672" fill="white"/><rect width="1536"');
  await writeFile(join(press,"logo-trampolin-dark.svg"),onWhite);
  for(const font of ["inter","space-grotesk","newsreader"]){
    await copyFile(join(root,"fonts",font+"-OFL.txt"),join(press,"FONT-LICENSE-"+font+".txt"));
  }
  for(const l of ["en","cs"]){
    const t=(en,cs)=>l==="cs"?cs:en;
    const lines=[
      "TÝM TRAMPOLÍN   /   "+t("PRESS FACTS","PODKLADY PRO MÉDIA")+"   /   "+d.dates.press,
      "We take leaps.",
      t("Portfolio and later analyses prepared by OpenAI Codex.","Portfolio a navazující analýzy připravil OpenAI Codex."),
      "https://tymtrampolin.cz"+d.paths.journal[l],
      t("https://tymtrampolin.cz/","https://tymtrampolin.cz/cs/")+"   •   "+d.contact.email,"",
      t("Three students at Anglicko-české gymnázium Amazon in Prague founded Tým Trampolín for DemocraTICon in January 2026. Today the four members study in Prague and Děčín. They build software, analyse public data, design educational materials and experiment with creative technology.",
        "Tři studenti Anglicko-českého gymnázia Amazon v Praze založili Tým Trampolín v lednu 2026 pro soutěž DemocraTICon. Čtyři členové týmu dnes studují v Praze a Děčíně. Vyvíjejí software, analyzují veřejná data, připravují výukové materiály a experimentují s kreativními technologiemi."),
      "",t("PEOPLE","ČLENOVÉ"),
      ...d.team.map(m=>m.name+" · "+m.role[l]+"\n"+m.bio[l]+"\n"+"https://tymtrampolin.cz/"+t("team/","cs/tym/")+m.id+"/"),
      t("At the 2024 hackathon Honza won first place with Robin János Morvai. He returned with Hugo in 2026. No placement is claimed for that pair.",
        "V roce 2024 vyhrál Honza hackathon s Robinem Jánosem Morvaiem. V roce 2026 se na akci vrátil s Hugem. U této dvojice umístění neuvádíme."),
      d.sources.robotics,d.sources.workshop,d.sources.ml2024,
      "",t("COMPETITIONS","SOUTĚŽE"),
      ...d.results.map(r=>[r.date,r.event[l],r.round[l],r.value[l]+(l==="cs"?" místo":""),r.scope[l],r.kind[l]].join(" · ")+"\n"+r.href),
      "",t("410 teams and 1,136 students registered for the Energy Olympiad. The online standings list 384 teams. The final involved 26 teams. The public calculator documents an island model tested on 88 known scenarios. EnergoMapa is Hugo’s separate project from between the rounds.",
        "Do Energetické olympiády se přihlásilo 410 týmů a celkem 1 136 studentů. V online kole je uvedeno 384 hodnocených týmů, ve finále 26. Veřejná kalkulačka popisuje model ostrova v 88 známých scénářích. EnergoMapa vznikla jako samostatný Hugův projekt mezi soutěžními koly."),
      d.sources.energy,d.sources.island,d.sources.calculator,"",
      t("SELECTED STUDIES AND THEIR SOURCES","VYBRANÉ STUDIE A JEJICH ZDROJE"),
      ...selectedStudies(d.projects).map(({project:p,references,destination})=>[
        p.title[l]+" · "+p.date[l],p.summary[l],p.role[l],p.finding[l],p.limit[l],
        "https://tymtrampolin.cz/"+t("projects/","cs/projekty/")+p.id+"/",
        ...[destination,...references].filter(Boolean).map(a=>a.label[l]+" · "+a.href)
      ].join("\n")+"\n"),
      t("FOLLOW-UP · DECEMBER 2026","NAVAZUJÍCÍ ROZBOR · PROSINEC 2026"),
      t("Codex compared two simple migration forecasts for this portfolio. The December calculation is separate from the team’s October work.",
        "Codex pro toto portfolio porovnal dvě jednoduché předpovědi migrace. Prosincový výpočet je oddělený od říjnové práce týmu."),
      "https://tymtrampolin.cz"+d.paths.forecast[l],"",
      ...d.projects.filter(p=>p.progress).map(p=>[
        t("TEAM UPDATE","ZPRÁVA TÝMU")+" · "+p.progress.asOf,
        p.title[l]+" · "+p.date[l],p.summary[l],p.role[l],p.limit[l],...p.links.map(a=>a.href)
      ].join("\n")+"\n"),
      t("For interviews or permission to reuse materials, contact ","O rozhovor nebo souhlas s použitím materiálů požádejte na ")+d.contact.email+".",
    ];
    await writeFile(join(press,"team-facts-"+l+".txt"),lines.join("\n")+"\n");
  }
  const readme=`Tým Trampolín  /  Press kit  /  ${d.dates.press}
https://tymtrampolin.cz/  •  team@tymtrampolin.cz

ENGLISH

All ten documents are A4 PDFs with selectable text, linked sources and QR codes for use on paper. Choose the files ending in -en for English and -cs for Czech.

• team-profile — one-page team overview and individual roles.
• selected-projects — eight projects, one study per page.
• achievements — two pages of results and sources.
• solar-method — a short exercise with a separate answer key on page two.
• forecast-note — a one-page retrospective comparison, prepared by Codex for this portfolio after the hackathon.
• team-facts — plain-text summaries, credits and public links.
• partner-onepager.pdf — the Czech team profile at its historical filename.

Use the original spelling Tým Trampolín. The slogan is We take leaps. Keep the two Energy Olympiad rounds distinct. ClearMessage was an individual project by Hugo Kubíček. Tým Trampolín was the name he used to present it. He used Codex during development and testing. The school magazine SHAKE is a source for the team’s own account. The linked competition tables are the sources for placements. YEZAM is Hugo’s individual project. The YEZAM and Triple T test results come from unpublished logs. The illustrations in those two studies were created for the portfolio. Hugo and Daniel are taking part in Tour de App. Their result is pending.

Logo.png is the supplied original. Logo-web.webp is its approved transparent web export. The SVG files use the same raster mask. The dark-background version includes a white field. The geometric mark stays unchanged. Contact the team before reusing the logo or requesting other media. No client footage or standalone portrait collection is included. Screenshots identify the published projects. Their inclusion grants no general reuse rights. Font licenses are enclosed.

ČEŠTINA

Všech deset dokumentů je ve formátu A4 s označitelným textem, odkazy a QR kódy pro práci s výtiskem. Soubory s koncovkou -cs jsou česky a -en anglicky.

• team-profile — jednostránkový profil týmu s příspěvky členů.
• selected-projects — osm projektů, každý na samostatné straně.
• achievements — dvě strany výsledků a odkazů na doklady.
• solar-method — krátký pracovní list, na druhé straně samostatné řešení.
• forecast-note — jednostránkové zpětné srovnání, které pro portfolio po hackathonu připravil Codex.
• team-facts — stručné údaje pro redakce, autorství a veřejné odkazy.
• partner-onepager.pdf — český profil týmu pod původním názvem.

Název týmu je Tým Trampolín. Slogan zní We take leaps. Rozlišujte online kolo a finále Energetické olympiády. ClearMessage je samostatná práce Huga Kubíčka. Tým Trampolín je značka, pod kterou ji prezentoval. Při vývoji a testování využil Codex. Ve školním časopise SHAKE vyšla reportáž člena týmu. Pořadí dokládají připojené výsledkové listiny. YEZAM je samostatný projekt Huga Kubíčka. Výsledky testů YEZAM a Triple T vycházejí z neveřejných protokolů. Ilustrace k těmto dvěma studiím vznikly pro portfolio. Tour de App se účastní Hugo a Daniel. Výsledek dosud není znám.

Logo.png je dodaný originál. Logo-web.webp je schválený průhledný export. Soubory SVG obsahují stejnou rastrovou masku. Varianta pro tmavé pozadí má bílý podklad. Geometrie znaku se nemění. Před dalším použitím loga nebo při zájmu o jiné materiály kontaktujte tým. Balíček neobsahuje klientská videa ani samostatnou sadu portrétů. Snímky obrazovky ilustrují zveřejněné projekty. Zařazení do balíčku neuděluje obecné oprávnění k dalšímu užití. Licence písem jsou přiložené.
`;
  for(const name of ["README.txt","README.md"]) await writeFile(join(press,name),readme);
}
