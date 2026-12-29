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
      "TÝM TRAMPOLÍN   /   "+t("PRESS FACTS","PODKLADY PRO MÉDIA")+"   /   29. 12. 2026",
      "We take leaps.",
      t("https://tymtrampolin.cz/","https://tymtrampolin.cz/cs/")+"   •   "+d.contact.email,"",
      t("Three students founded Tým Trampolín for DemocraTICon in January 2026. Today the team has four members from Anglicko-české gymnázium Amazon in Prague. They build software, analyse public data, design educational materials and experiment with creative technology.",
        "Tým Trampolín vznikl v lednu 2026 při soutěži DemocraTICon. Dnes sdružuje čtyři studenty Anglicko-českého gymnázia Amazon v Praze. Vyvíjejí software, analyzují veřejná data, připravují výukové materiály a experimentují s kreativními technologiemi."),
      "",t("PEOPLE","ČLENOVÉ"),
      ...d.team.map(m=>m.name+" · "+m.role[l]+"\n"+m.bio[l]),
      "",t("COMPETITIONS","SOUTĚŽE"),
      ...d.results.map(r=>[r.date,r.event[l],r.round[l],r.value[l]+(l==="cs"?" místo":""),r.scope[l],r.kind[l]].join(" · ")+"\n"+r.href),
      "",t("The 410 teams and 1,136 students registered for the Energy Olympiad include 384 teams in the online standings. The final involved 26 teams. The team's report describes an island model tested on 88 known scenarios. EnergoMapa is Hugo’s separate project from between the rounds.",
        "Do Energetické olympiády se přihlásilo 410 týmů a celkem 1 136 studentů. V online kole je uvedeno 384 hodnocených týmů, ve finále 26. Podle reportáže týmu prošel model ostrova testy na 88 známých scénářích. EnergoMapa vznikla jako samostatný Hugův projekt mezi soutěžními koly."),
      d.sources.energy,d.sources.island,"",
      t("SIX PROJECTS AND THEIR SOURCES","ŠEST PROJEKTŮ A JEJICH ZDROJE"),
      ...d.projects.slice(0,6).map(p=>[p.title[l]+" · "+p.date[l],p.summary[l],p.role[l],p.limit[l],...p.links.slice(0,2).map(a=>a.href)].join("\n")+"\n"),
      t("For interviews or permission to reuse materials, contact ","O rozhovor nebo souhlas s použitím materiálů požádejte na ")+d.contact.email+".",
    ];
    await writeFile(join(press,"team-facts-"+l+".txt"),lines.join("\n")+"\n");
  }
  const readme=`Tým Trampolín  /  Press kit  /  29. 12. 2026
https://tymtrampolin.cz/  •  team@tymtrampolin.cz

ENGLISH

All six documents are A4 PDFs with selectable text, linked sources and QR codes for use on paper. Choose the files ending in -en for English and -cs for Czech.

• team-profile — one-page team overview and individual roles.
• selected-projects — six projects, one study per page.
• achievements — two pages of results and sources.
• team-facts — plain-text summaries, credits and public links.
• partner-onepager.pdf — the Czech team profile at its historical filename.

Use the original spelling Tým Trampolín. The slogan is We take leaps. Keep the two Energy Olympiad rounds distinct. Attribute ClearMessage and its EVOHACKS placement to Hugo Kubíček. The school magazine SHAKE is a source for the team’s own account. The linked competition tables are the sources for placements.

Logo.png is the supplied original. Logo-web.webp is its approved transparent web export. The SVG files use the same raster mask. The dark-background version includes a white field. The geometric mark stays unchanged. Contact the team before reusing the logo or requesting other media. No client footage or standalone portrait collection is included. Screenshots identify the published projects. Their inclusion grants no general reuse rights. Font licenses are enclosed.

ČEŠTINA

Všech šest dokumentů je ve formátu A4 s označitelným textem, odkazy a QR kódy pro práci s výtiskem. Soubory s koncovkou -cs jsou česky a -en anglicky.

• team-profile — jednostránkový profil týmu s příspěvky členů.
• selected-projects — šest projektů, každý na samostatné straně.
• achievements — dvě strany výsledků a odkazů na doklady.
• team-facts — stručné údaje pro redakce, autorství a veřejné odkazy.
• partner-onepager.pdf — český profil týmu pod původním názvem.

Název týmu je Tým Trampolín. Slogan zní We take leaps. Rozlišujte online kolo a finále Energetické olympiády. Projekt ClearMessage a umístění na EVOHACKS připisujte Hugovi Kubíčkovi. Ve školním časopise SHAKE vyšla reportáž člena týmu. Pořadí dokládají připojené výsledkové listiny.

Logo.png je dodaný originál. Logo-web.webp je schválený průhledný export. Soubory SVG obsahují stejnou rastrovou masku. Varianta pro tmavé pozadí má bílý podklad. Geometrie znaku se nemění. Před dalším použitím loga nebo při zájmu o jiné materiály kontaktujte tým. Balíček neobsahuje klientská videa ani samostatnou sadu portrétů. Snímky obrazovky ilustrují zveřejněné projekty. Zařazení do balíčku neuděluje obecné oprávnění k dalšímu užití. Licence písem jsou přiložené.
`;
  for(const name of ["README.txt","README.md"]) await writeFile(join(press,name),readme);
}
