"use strict";
const byId=id=>document.getElementById(id);
const poem=byId("poem"), seek=byId("seek"), play=byId("play"), save=byId("save");
let initialLength, historyFrames, sample, ink=0, last=null, animation=null, previous;
const end=()=>historyFrames.at(-1);
function show(t){
  const frame=Print.at(historyFrames,t);
  if(frame!==previous){
    byId("art").innerHTML=Print.svg(frame,ink,sample);
    previous=frame;
  }
  seek.value=t;
  byId("clock").textContent=(t/1000).toFixed(2)+" / "+(end().time/1000).toFixed(2)+" s";
  save.disabled=!frame.chars.join("").trim();
  byId("status").textContent=t<end().time?"Replay preview":sample?"Simulated example":poem.value?"Your poem":"Ready";
}
function stop(){
  cancelAnimationFrame(animation);
  animation=null;
  play.textContent="Replay";
}
function update(){
  stop();
  seek.max=end().time;
  play.disabled=seek.disabled=!end().time;
  byId("count").textContent=poem.value.length+" / 180";
  show(end().time);
}
function start(example){
  if(historyFrames?.length>1 && (!sample || historyFrames.length!==initialLength) && !confirm("Clear this poem and its replay?")) return;
  sample=example;
  historyFrames=[Print.blank];
  last=null;
  if(sample){
    let value="";
    for(const c of "I keep\nthe quiet\nbetween\nwords."){
      value+=c;
      historyFrames.push(Print.edit(end(),value,c==="\n"?970:value.length===1?0:c==="q"?1400:90+(value.length*73)%170));
    }
  }
  initialLength=historyFrames.length;
  poem.value=end().chars.join("");
  update();
  if(!sample) poem.focus();
}
poem.addEventListener("input",()=>{
  const now=performance.now();
  const gap=last===null?(end().chars.length?1:0):Math.max(1,Math.round(now-last));
  last=now;
  historyFrames.push(Print.edit(end(),poem.value,gap));
  update();
});
poem.addEventListener("blur",()=>last=null);
byId("reset").onclick=()=>start(false);
byId("sample").onclick=()=>start(true);
seek.oninput=()=>{stop();show(+seek.value)};
play.onclick=()=>{
  if(animation!==null){stop();play.textContent="Resume";return}
  const from=+seek.value===end().time?0:+seek.value;
  const origin=performance.now()-from;
  play.textContent="Pause";
  function tick(){
    const t=Math.min(end().time,Math.round(performance.now()-origin));
    show(t);
    if(t===end().time) stop();
    else animation=requestAnimationFrame(tick);
  }
  tick();
};
const choices=Array.from(byId("inks").children);
choices.forEach((button,i)=>button.onclick=()=>{
  ink=i;
  choices.forEach((el,j)=>el.setAttribute("aria-pressed",String(i===j)));
  previous=null;
  show(+seek.value);
});
save.onclick=()=>{
  const link=document.createElement("a");
  link.href=URL.createObjectURL(new Blob([Print.svg(Print.at(historyFrames,+seek.value),ink,sample)],{type:"image/svg+xml"}));
  link.download="PausePrint.svg";
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
start(true);
