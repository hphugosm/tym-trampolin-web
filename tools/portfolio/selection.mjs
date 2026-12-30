// This is an edited print selection. New web material is never inserted
// silently into an already typeset PDF.
export function byId(rows,id) {
  const match=rows.filter(row=>row.id===id);
  if(match.length!==1) throw Error("Expected one entry for "+id+", found "+match.length);
  return match[0];
}

export const printSources = {
  energomapa:{primary:"atlas", cite:["code","solar","territories","model"]},
  yezam:{cite:["wang","web-audio"]},
  clearmessage:{primary:"demo", cite:["code","award","evaluation"]},
  democraticon:{primary:"course", cite:["results","roster","website"]},
  "triple-t":{cite:["wgpu","metal"]},
  "tt-decin":{primary:"map", cite:["code","scores","method"]},
  nokitchen:{primary:"planner", cite:["code","decisions","model","tests"]},
  "silent-night":{primary:"story", cite:["geodata","index","plan","after"]},
};

export function selectedStudies(projects) {
  return Object.entries(printSources).map(([id,{primary,cite}])=>{
    const project=byId(projects,id);
    return {
      project,
      destination:primary ? byId(project.links, primary) : null,
      references:cite.map(key=>byId(project.links,key)),
    };
  });
}
