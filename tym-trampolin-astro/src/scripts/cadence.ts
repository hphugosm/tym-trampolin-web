// Both examples span one second from the first boundary to the last.
// A includes 30 equal intervals. B has 12 equal intervals, a 200 ms
// pause and 17 shorter intervals, keeping the total count and duration.
export const clocks = [
  Array.from({length:31},(_,i)=>i*1000/30),
  Array.from({length:31},(_,i)=>i<13?i*1000/30:600+(i-13)*400/17),
];
export const stops = Array.from({length:101},(_,i)=>i*10);
export const initialTime = 570;
export function frameAt(clock: number[], time:number) {
  const next=clock.findIndex(t=>t>time);
  const position=next<0 ? clock.length-1 : next-1;
  return {position, time:clock[position]};
}
export function timeText(ms:number,cs:boolean) {
  const value=String(Math.round(ms*10)/10);
  return (cs ? value.replace(".",",") : value) + " ms";
}
export function differenceText(time:number,cs:boolean) {
  const [a,b]=clocks.map(clock=>frameAt(clock,time).time);
  const diff=Math.abs(a-b);
  if (diff<.01) return cs?"Oba obrazy ukazují stejný okamžik.":"Both images show the same instant.";
  const lagging = a>b?"B":"A";
  const delta=timeText(diff,cs);
  return cs?`Obraz ${lagging} zaostává o ${delta}.`:`Image ${lagging} is ${delta} behind.`;
}
