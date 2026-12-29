/** The underlying image link also works without scripting and in a new tab. */
function initLightbox() {
  const dialog = document.querySelector<HTMLDialogElement>("#lightbox");
  const items = Array.from(document.querySelectorAll<HTMLAnchorElement>(".gallery-item"));
  if(!dialog?.showModal || !items.length) return;
  const image = dialog.querySelector<HTMLImageElement>("#lightbox-img")!;
  const source = dialog.querySelector<HTMLAnchorElement>("#lb-source")!;
  const caption = dialog.querySelector<HTMLSpanElement>("#lb-caption")!;
  const counter = dialog.querySelector<HTMLSpanElement>("#lb-counter")!;
  const prev = dialog.querySelector<HTMLButtonElement>("#lb-prev")!;
  const next = dialog.querySelector<HTMLButtonElement>("#lb-next")!;
  prev.hidden = next.hidden = items.length===1;
  let current = 0;
  let overflow = "";

  function show(index:number) {
    current=(index+items.length)%items.length;
    const link=items[current];
    source.href=link.href;
    image.src=link.href;
    image.alt=link.querySelector("img")?.alt || "";
    caption.textContent=image.alt;
    counter.textContent=String(current+1).padStart(2,"0")+" / "+String(items.length).padStart(2,"0");
  }
  items.forEach((item,i)=>item.addEventListener("click",event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0) return;
    event.preventDefault();
    show(i);
    overflow=document.body.style.overflow;
    document.body.style.overflow="hidden";
    dialog.showModal();
  }));
  prev.addEventListener("click",()=>show(current-1));
  next.addEventListener("click",()=>show(current+1));
  dialog.querySelector("#lb-close")?.addEventListener("click",()=>dialog.close());
  dialog.addEventListener("close",()=>{document.body.style.overflow=overflow;});
  dialog.addEventListener("click",event=>{
    if(event.target===dialog || event.target===dialog.querySelector("#lightbox-surface")) dialog.close();
  });
  dialog.addEventListener("keydown",event=>{
    if(event.key!=="ArrowRight" && event.key!=="ArrowLeft") return;
    event.preventDefault();
    show(current+(event.key==="ArrowRight"?1:-1));
  });
}
initLightbox();
