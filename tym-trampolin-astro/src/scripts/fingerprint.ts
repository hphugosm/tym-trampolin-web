// A deliberately small timing exercise, with no audio, fingerprint index or
// implementation from the recognition lab. Each letter is a synthetic pair.
export const pairNames = ["K","L","M","N","P","Q","R"];
export const excerpt = [0,1,2,3,4,5,6];
export const offsets = Array.from({length:8},(_,i)=>i);
export const candidates = [
  { id: "a", times: [1,4,7,5,11,6,12] },
  { id: "b", times: [4,5,null,7,8,null,10] },
].map(({id,times})=>{
  const votes = times.map((value,i)=>value===null?null:value-excerpt[i]);
  const bins = offsets.map(offset=>votes.filter(time=>time===offset).length);
  return {id,times,votes,bins,total:bins.reduce((a,b)=>a+b,0),peak:bins.indexOf(Math.max(...bins))};
});
export const xTime = (seconds:number) => 38 + 56*seconds;
export function alignLine(x1:number,x2:number) {
  return `M ${xTime(x1)},57 C ${xTime(x1)},112 ${xTime(x2)},112 ${xTime(x2)},167`;
}
export function voteText(candidate: number,offset: number,cs: boolean) {
  const count = candidates[candidate].bins[offset];
  const sample = candidate ? "B" : "A";
  if(cs) return `Nahrávka ${sample}, posun ${offset} s. Ve stejném čase se shoduje ${count} z ${candidates[candidate].total} otisků.`;
  return `At +${offset} s, ${count} of the ${candidates[candidate].total} shared pairs line up in ${sample}.`;
}
