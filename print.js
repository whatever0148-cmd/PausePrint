"use strict";
const Print = (() => {
  const inks = ["#ed4820","#264fd4","#4c7646"];
  const segmenter = new Intl.Segmenter("en",{granularity:"grapheme"});
  function edit(previous, value, gap) {
    const old = previous.chars;
    const chars = Array.from(segmenter.segment(value),s=>s.segment);
    let a=0, b=0;
    while(a<old.length && old[a]===chars[a]) a++;
    while(b<Math.min(old.length,chars.length)-a && old[old.length-b-1]===chars[chars.length-b-1]) b++;
    const pauses = chars.map((_,i)=> i<a ? previous.pauses[i] :
      i>=chars.length-b ? previous.pauses[old.length-chars.length+i] : i===a ? gap : 0);
    return {chars,pauses,time:previous.time+gap};
  }
  const blank = {chars:[],pauses:[],time:0};
  function at(history,t) {
    return history.findLast(f=>f.time<=t) || blank;
  }
  function escape(s) {
    return s.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
  }
  function svg(frame, ink, sample) {
    const {chars,pauses,time}=frame;
    const strength = pauses.map(p=>Math.min(1,Math.sqrt(p/2400)));
    const rows=[[]];
    chars.forEach((c,i)=>{
      if(c==="\n") rows.push([]);
      else {
        if(rows.at(-1).length>=16) rows.push([]);
        rows.at(-1).push(i);
      }
    });
    const lines=rows.filter(r=>r.some(i=>chars[i].trim()));
    const n=lines.length;
    const step=Math.min(158,720/Math.max(1,n));
    const color=inks[ink];
    const rings = Array.from({length:85},(_,i)=>{
      const t=i/84, p=strength[Math.floor(t*(chars.length-1))]||0;
      const x=400+108*Math.sin(t*5.4-2.7), y=489+80*Math.cos(t*4.8+.7);
      return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+(247+53*p)+'" ry="'+(89+80*t+22*p)+'" transform="rotate('+(-58+146*t+18*p)+' '+x+' '+y+')" stroke-width="'+(1.1+p*2.4)+'"/>';
    }).join("");
    const poem=lines.map((line,j)=>{
      const emphasis=Math.max(...line.map(i=>strength[i]));
      const size=Math.min(166,step*1.04,1190/(line.length+1));
      const width=Math.min(684,size*(line.length*.53+.6)+emphasis*60);
      const x=58+(684-width)*(j%2 ? .96 : .06);
      const y=494+(j-(n-1)/2)*step+size*.31;
      const letters=line.map(i=>'<tspan dx="'+(strength[i]*size*.32)+'" font-size="'+size*(.91+.29*strength[i])+'">'+escape(chars[i])+'</tspan>').join("");
      return '<text x="'+x+'" y="'+y+'" font-style="'+(j%2?'italic':'normal')+'" textLength="'+width+'" lengthAdjust="spacingAndGlyphs">'+letters+'</text>';
    }).join("");
    const bars=pauses.map((p,i)=>{
      const h=4+strength[i]*40;
      return '<path d="M'+(52+480*i/pauses.length)+' 942v-'+h+'" stroke="currentColor" stroke-width="'+Math.min(4,290/pauses.length)+'"/>';
    }).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000" role="img" aria-label="Typographic print" color="#171710" fill="currentColor">
<title>${escape(chars.join(""))||"PausePrint"}</title>
<rect width="800" height="1000" fill="#fff9e9"/>
<g font-family="monospace" font-size="16" letter-spacing="2">
<path stroke="currentColor" d="M52 87H748 M52 878H748"/>
<text x="52" y="65">PAUSEPRINT</text><text x="748" y="65" text-anchor="end">${sample?"STUDY 01":"ORIGINAL"} / ${String(n).padStart(2,"0")} LINES</text>
${bars}<text x="748" y="940" text-anchor="end">${(time/1000).toFixed(2)} SEC</text></g>
<g stroke="${color}" fill="none">${rings}</g>
<g font-family="Georgia, 'Times New Roman', serif" xml:space="preserve">${poem}</g></svg>`;
  }
  return {edit,blank,at,svg};
})();
if(typeof module!=="undefined") module.exports=Print;
