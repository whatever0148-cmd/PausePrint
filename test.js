const test=require("node:test");
const assert=require("node:assert/strict");
const P=require("./print");
const a=P.edit(P.blank,"a",0), ab=P.edit(a,"ab",850);
test("insert and delete preserve neighboring pauses",()=>{
  const middle=P.edit(ab,"axb",230);
  assert.deepEqual(middle.pauses,[0,230,850]);
  assert.deepEqual(P.edit(middle,"ab",100).pauses,[0,850]);
  assert.equal(middle.time,1080);
});
test("replay respects event boundaries",()=>{
  assert.equal(P.at([a,ab],849),a);
  assert.equal(P.at([a,ab],850),ab);
});
test("timing changes both rings and spacing",()=>{
  const slow=P.svg(ab,0,false),fast=P.svg(P.edit(a,"ab",50),0,false);
  for(const re of [/<ellipse[^>]+/g,/<tspan[^>]+/g]) assert.notDeepEqual(slow.match(re),fast.match(re));
});
test("paste is one beat and markup stays inert",()=>{
  const f=P.edit(a,"a<script>&👩‍🎨",350);
  assert.equal(f.chars.at(-1),"👩‍🎨");
  assert.equal(f.pauses.reduce((x,y)=>x+y),350);
  const svg=P.svg(f,1,false);
  assert.doesNotMatch(svg,/<script|NaN|Infinity/);
  assert.match(svg,/&lt;script&gt;&amp;/);
});
test("app wiring scopes capture, scrubs and exports the displayed frame",()=>{
  const vm=require("node:vm"),fs=require("node:fs");
  const elements={}, listeners=[];
  let now=10,blob,frame;
  const document={getElementById:id=>elements[id]??={
    children:[],addEventListener:(event,fn)=>{listeners.push([id,event]);elements[id][event]=fn},focus(){}
  },createElement:()=>({click(){}})};
  vm.runInNewContext(fs.readFileSync("app.js","utf8"),{Print:P,document,performance:{now:()=>now},cancelAnimationFrame(){},requestAnimationFrame(fn){frame=fn;return 1},setTimeout(){},Blob:class{constructor([s]){blob=s}},URL:{createObjectURL(){}},confirm:()=>true});
  assert.deepEqual(listeners,[["poem","input"],["poem","blur"]]);
  const {reset,poem,seek,play,save,art}=elements;
  reset.onclick();
  poem.value="a";poem.input();now+=850;poem.value="ab";poem.input();
  assert.equal(seek.max,850);
  play.onclick();now+=400;frame();save.onclick();
  assert.equal(blob,P.svg(a,0,false));
  assert.equal(blob,art.innerHTML);
  now+=450;frame();
  assert.equal(art.innerHTML,P.svg(ab,0,false));
  poem.blur();now+=9000;poem.value="abc";poem.input();
  assert.equal(seek.max,851);
  reset.onclick();assert.equal(poem.value,"");assert.ok(save.disabled);
});
