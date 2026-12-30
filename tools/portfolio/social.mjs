import {join} from "node:path";
import {mkdir,copyFile,readFile} from "node:fs/promises";
import sharp from "sharp";
import {fieldPath} from "../../tym-trampolin-astro/src/scripts/field.ts";
import {escape} from "./books.mjs";
const style=`
  *{box-sizing:border-box}
  body{margin:0;background:#f8f8f4;color:#111215;font-family:Inter,sans-serif}
  .card{width:1200px;height:630px;position:relative;overflow:hidden;padding:0 62px}
  header,footer,.lockup{display:flex;align-items:center;justify-content:space-between}
  header{height:108px;border-bottom:1px solid #96989c}
  footer{position:absolute;bottom:0;left:62px;right:62px;border-top:1px solid #96989c;height:80px}
  .lockup{font:700 33px/1 'Space Grotesk';letter-spacing:-.06em;gap:14px}
  .lockup img{width:61px}
  header span,footer,.topic{font:570 18px/1.26 Inter;letter-spacing:.045em}
  header span,.topic{text-transform:uppercase}
  .topic{font-size:17px;color:#173da5}
  .topic:before{content:"";display:inline-block;background:#ff5126;width:13px;height:13px;margin-right:13px}
  h1{font:610 91px/1 'Space Grotesk';letter-spacing:-.062em;margin:28px 0 0;text-wrap:balance}
  em{color:#173da5;font:italic 490 1.09em/1 'Newsreader Variable';letter-spacing:-.055em}
  .opening{height:440px;display:grid;grid-template-columns:555px 1fr;gap:30px;align-items:center}
  .default h1{font-size:132px;line-height:.96}
  footer span:first-child{color:#173da5;letter-spacing:-.025em;font-size:21px}
  .art{position:relative;display:grid;place-items:center}
  .photo{width:490px;height:366px;object-fit:cover}
  .island{position:relative;width:547px;height:auto}
  .sun{width:140px;height:140px;border-radius:50%;background:#ff5126;position:absolute;top:44px;left:122px}
  .disc{width:168px;height:168px;border-radius:50%;background:#ff5126;position:absolute;right:86px;top:44px}
  .plate{object-fit:contain;background:#0e0f14}
  .field{height:420px}
  .mesh{position:absolute;width:570px;top:-68px;right:-44px}
  .clock{font:italic 505 185px/1 'Newsreader Variable';color:white;background:#173da5;width:330px;height:330px;border-radius:50%;display:grid;place-items:center;padding-top:44px;letter-spacing:-.07em}
  .work{width:490px;height:366px;object-fit:contain;background:#e2e8fa;padding:20px}
  .letter{object-position:center}
  .map{background:#dbe5ff;object-fit:contain;padding:0}
`;
export async function renderCards({catalogue:d,render,tab,root}){
  const out=join(root,"media","og");
  await mkdir(out,{recursive:true});
  const robot=await readFile(join(root,"../src/assets/images/robot.webp"),"base64");
  const covers={
    default:["portfolio/responsive/island-880.webp","island"],yezam:["portfolio/yezam.webp"],
    "triple-t":["portfolio/triple-t.webp","plate"],"tour-de-app":["portfolio/tour-de-app.webp"],
    "hugo-kubicek":["team-coding.webp"],"daniel-vozenilek":["team-consultation.webp"],
    "vojtech-cakrt":["dekovna-karticka-1.webp","plate"],"honza-smrz":["data:image/webp;base64,"+robot],
    forecast:["portfolio/migration-print.svg","map"],
    energomapa:["portfolio/solar-print.webp","map"],clearmessage:["portfolio/clear-example.webp","work"],
    democraticon:["team-trio.webp"],"tt-decin":["portfolio/migration-print.svg","map"],
    nokitchen:["portfolio/nokitchen.webp","work"],"silent-night":["portfolio/silent-night.webp","work"],
    "education-tools":["portfolio/school.webp","work"],"real-estate-video":["../banners/ai-videa-card.jpg"],
    "website-studies":["portfolio/skyring.webp"],"doom-bounce":["doom_title.webp"],
    about:["team-coding.webp"],journey:["team-trio.webp"],olympiad:["portfolio/responsive/island-880.webp","island"],gallery:["team-consultation.webp"]
  };
  for (const l of ["en","cs"]){
    const t=(en,cs)=>l==="en"?en:cs;
    const entries=[
      ...["default","projects","academics","forecast","journal","about","journey","blog","olympiad","collaborate","gallery","music","shake"].map(id=>({
        id,title:id==="default"?"We take<br><em>leaps.</em>":id==="shake"?t("Learning<br>with <em>AI</em>","Učení<br>s <em>AI</em>"):
        id==="academics"?t("Academic<br><em>profile</em>","Akademický<br><em>profil</em>"):
        id==="journal"?t("Research<br><em>log</em>","Výzkumný<br><em>deník</em>"):
        id==="forecast"?t("Migration<br><em>2023–25</em>","Migrace<br><em>2023–25</em>"):
        id==="olympiad"?t("Energy<br><em>Olympiad</em>","Energetická<br><em>olympiáda</em>"):escape(d.pageCopy[l][id].title),
        caption:id==="journal"?t("Evidence and credits","Doklady a autorství"):id==="forecast"?t("Research note","Datová studie"):id==="shake"?"SHAKE  /  TT Blog":id==="olympiad"?t("National competition","Celostátní soutěž"):d.pageCopy[l].home.title,
      })),
      ...d.team.map(m=>({id:m.id,title:escape(m.name).replace(" ","<br>"),caption:m.focus[l]})),
      ...d.projects.map(p=>({id:p.id,title:escape(p.title[l]),caption:p.id==="clearmessage"?t("Hugo Kubíček · 2nd at EvoHacks2026","Hugo Kubíček · 2. na EvoHacks2026"):p.status[l]})),
    ];
    for(const {id,title,caption} of entries){
      const cover=covers[id];
      const field=`<svg class="mesh" viewBox="0 0 700 560" fill="none" stroke="#214bea" stroke-width="1.7"><path d="${fieldPath(id==="projects"?2:1)}"/></svg>`;
      const image=cover?`${cover[1]==="island"?'<div class="sun"></div>':""}<img src="${cover[0].startsWith("data:")?cover[0]:"/media/"+cover[0]}" class="photo ${cover[1]||""}">`:
        ["blog","shake"].includes(id)?`<div class="clock">30s</div>`:`<div class="disc"></div>${field}`;
      const html=`<div class="card ${id}">
        <header><div class="lockup"><img src="/brand/tt-symbol.webp">Tým Trampolín</div><span>${t("Prague & Děčín, CZ","Praha a Děčín, CZ")} &nbsp; / &nbsp; 2026</span></header>
        <div class="opening"><div><div class="topic">${escape(caption)}</div><h1>${title}</h1></div>
        <div class="art ${cover?"":"field"}">${image}</div></div>
        <footer><span>tymtrampolin.cz</span>${id==="honza-smrz"?"<span>"+t("Robot illustration","Ilustrace robota")+"</span>":""}<span>${l.toUpperCase()} &nbsp; / &nbsp; ${id==="default"?t("Portfolio","Portfolio"): "We take leaps."}</span></footer>
      </div>`;
      await render(html,style,id,l);
      const size=await tab.evaluate(async()=>{
        const el=document.querySelector("h1");
        await document.fonts.ready;
        let size=parseFloat(getComputedStyle(el).fontSize);
        while((el.scrollWidth>el.clientWidth+1||el.offsetHeight>312)&&size>46) {size-=1;el.style.fontSize=size+"px";}
        return size;
      });
      if(size<=46)throw Error("Sharing card overflow: "+id);
      await sharp(await tab.screenshot({clip:{x:0,y:0,width:1200,height:630}}))
        .png({palette:true,colours:256,effort:8,dither:0.65}).toFile(join(out,id+"-"+l+".png"));
    }
    console.log("Generated "+entries.length+" sharing images · "+l);
  }
  await copyFile(join(out,"default-en.png"),join(root,"media/og-default.png"));
}
