// Each vertex carries a signed word in reading order. Its image is always
// defined in the chosen symmetry group, even in an unfinished presentation.
function createProjection(find,G,generators,start){
  const plot=find('#pres-graph'),key=find('#image-keys'),caption=find('#image-caption');
  const replayButton=find('[data-lab="replay-merge"]');
  const animator=find('#animate-merge');
  const enabled=()=>find('#paint-images').checked;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  animator.checked=!reduced.matches;
  find('#paint-images').checked=start==='colors';
  // Chapter 1, Tri as a quotient of F₂. Extend each row for larger polygons.
  const turns=['#ffe574','#ff9290','#ffba72','#71dedc','#f5a6d1','#c8dc70','#a5a7fd','#d6ada1'];
  const flips=['#94c2ff','#d9a3fa','#8fe491','#f49967','#59c1a3','#ed86ad','#b4ccf0','#eed4a8'];
  const color=a=>a<G.n?turns[a]:flips[a-G.n];
  const notation=()=>generators()===G.st?'st':G.rtl?'fr':'rf';
  const imageLabel=a=>Draw.letters(G.word(a,notation()));
  const decode=el=>el.dataset.word?el.dataset.word.split(',').map(Number):[];
  let pin=null,record=null,animation=null,rules=[],pair=null;
  function highlight(a){
    for(const el of plot.querySelectorAll('[data-image]')){
      el.classList.toggle('other-image',a!==null&&+el.dataset.image!==a);
    }
    for(const b of key.children)b.setAttribute('aria-pressed',+b.dataset.symmetry===pin);
    caption.textContent=a===null?'Same color, same symmetry in '+G.name+'. Select a color to follow it.':
      'Showing all vertices that give '+imageLabel(a)+' in '+G.name+'.';
  }
  key.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const a=+b.dataset.symmetry;
    pin=pin===a?null:a;highlight(pin);
  };
  function decorate(final,preview){
    const nextPair=generators();
    if(pair!==nextPair||!enabled())pin=null;
    pair=nextPair;
    const original=find('#original-words');
    find('#projection-key').hidden=!enabled();
    find('[data-lab="preview-merge"]').hidden=final;
    find('[data-lab="leave-preview"]').hidden=!preview;
    original.parentElement.hidden=preview;
    for(const el of plot.querySelectorAll('[data-word]')){
      const a=Relations.end(G,pair,decode(el)),title=el.querySelector('title');
      el.dataset.original=title.textContent;
      el.dataset.display=el.dataset.original;
      el.dataset.image=a;
      if(!enabled())continue;
      const circle=el.querySelector('circle'),r=+circle.getAttribute('r');
      circle.setAttribute('fill',color(a));
      title.textContent=el.dataset.original+' → '+imageLabel(a)+' in '+G.name;
      const text=el.querySelector('text');
      if(text&&(preview||!original.checked)){
        const label=el.dataset.display=imageLabel(a);
        text.outerHTML=Draw.text(label,0,0,Math.min(23,3*r/label.length));
      }
    }
    if(!enabled())return;
    key.innerHTML=G.elements.map(a=>`<button data-symmetry="${a}" style="--image:${color(a)}" aria-pressed="false">${Draw.math(G.word(a,notation()))}</button>`).join('');
    highlight(pin);
  }

  // Measure the two SVG layouts separately. Their view boxes, scales,
  // and ring/line/tree coordinates need not have anything in common.
  function capture(){
    const svg=plot.querySelector('svg:not(.merge-layer)');
    if(!svg)return null;
    // An edit may interrupt a walk. Measure the settled positions.
    svg.classList.remove('walking');
    svg.querySelector('.walking-frame')?.remove();
    const rect=plot.getBoundingClientRect();
    const vertices=[...svg.querySelectorAll('[data-word]')].map(el=>{
      const c=el.querySelector('circle'),box=c.getBoundingClientRect();
      return {x:box.left+box.width/2-rect.left,y:box.top+box.height/2-rect.top,
        r:box.width/2,fill:c.getAttribute('fill'),stroke:c.getAttribute('stroke'),
        word:decode(el),image:+el.dataset.image,label:el.querySelector('text')?el.dataset.display:''};
    });
    const edges=[...svg.querySelectorAll('[data-arc]')].map(path=>{
      const [a,b]=path.dataset.arc.split(',').map(Number);
      return {a,b,color:path.getAttribute('stroke')};
    });
    return {vertices,edges,width:rect.width,height:rect.height,rules,pair};
  }
  function stop(){
    if(animation)cancelAnimationFrame(animation);
    animation=null;
    plot.querySelector('.merge-layer')?.remove();
    plot.classList.remove('merging');
    plot.style.removeProperty('--reveal');
  }
  function reset(){
    stop();record=null;replayButton.hidden=true;
  }
  function transition(before,M,rows,preview=false){
    if(!preview)rules=rows.map(row=>row.rel);
    if(!before||pair!==before.pair)return;
    const final=M.size===G.size;
    // Adding rules gives a quotient. Replacing a rule or changing the
    // alphabet need not. Require evidence before animating a merge.
    if(!final&&(!M.trivial||!before.rules.every(w=>M.trivial(w))))return;
    const after=capture();
    if(!after)return;
    const byImage=G.elements.map(()=>[]);
    after.vertices.forEach((v,j)=>byImage[v.image].push(j));
    const destinations=before.vertices.map(v=>byImage[v.image].find(j=>
      final||M.trivial(v.word.concat(Relations.inverse(after.vertices[j].word)))));
    const seen=destinations.filter(j=>j!==undefined);
    if(!preview&&new Set(seen).size===seen.length)return;
    record={before,after,destinations};
    replayButton.hidden=false;
    if(animator.checked)replay();
  }
  function replay(){
    if(!record)return;
    stop();
    const {before,after,destinations}=record;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox',`0 0 ${after.width} ${after.height}`);
    svg.setAttribute('aria-hidden','true');
    svg.classList.add('merge-layer');
    const lines=before.edges.map(e=>`<line stroke="${e.color}" stroke-width="2.2"/>`).join('');
    const vertices=before.vertices.map((v,i)=>{
      const d=destinations[i],size=Math.min(20,v.r*2.8/Math.max(1,v.label.length));
      return `<g data-destination="${d??''}"><circle r="${v.r}" fill="${v.fill}" stroke="${v.stroke}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>${v.label?Draw.text(v.label,0,0,size):''}</g>`;
    }).join('');
    svg.innerHTML='<g>'+lines+'</g>'+vertices;
    const edgeLayer=svg.firstElementChild;
    const dots=[...svg.children].slice(1);
    const scale=Math.min(after.width/before.width,after.height/before.height);
    const tracks=before.vertices.map((v,i)=>{
      const x=after.width/2+(v.x-before.width/2)*scale;
      const y=after.height/2+(v.y-before.height/2)*scale;
      const dest=after.vertices[destinations[i]];
      return {v,x,y,dest,dot:dots[i],text:dots[i].querySelector('text')};
    });
    plot.append(svg);
    plot.classList.add('merging');
    const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
    const start=performance.now();
    function frame(now){
      if(!svg.isConnected||!plot.isConnected)return;
      const t=(now-start)/1450;
      if(t>=1){stop();return}
      const movement=ease((t-.08)/.70);
      plot.style.setProperty('--reveal',ease((t-.78)/.17));
      edgeLayer.setAttribute('opacity',.85*(1-ease((t-.08)/.55)));
      for(const p of tracks){
        const {x,y,dest,dot,v}=p;
        p.cx=dest?x+(dest.x-x)*movement:x;
        p.cy=dest?y+(dest.y-y)*movement:y;
        // Pull each cluster into a single visible point before revealing
        // the final label. Unmatched vertices just leave the local view.
        const endRadius=dest?Math.min(9,dest.r*.6):0;
        const radius=v.r*scale*(1-movement)+endRadius*movement;
        dot.setAttribute('transform',`translate(${p.cx} ${p.cy}) scale(${radius/Math.max(.1,v.r)})`);
        const fading=dest?ease((t-.81)/.17):ease(t/.35);
        dot.setAttribute('opacity',(1-fading)*(pin===null||pin===v.image?1:.12));
        if(p.text)p.text.setAttribute('opacity',1-ease((t-.12)/.45));
      }
      if(t<.64)before.edges.forEach(({a,b},i)=>{
        const line=edgeLayer.children[i],u=tracks[a],v=tracks[b];
        line.setAttribute('opacity',pin===null||u.v.image===pin||v.v.image===pin?1:.15);
        line.setAttribute('x1',u.cx);line.setAttribute('y1',u.cy);
        line.setAttribute('x2',v.cx);line.setAttribute('y2',v.cy);
      });
      animation=requestAnimationFrame(frame);
    }
    frame(start);
    AnimationExport.watch('Collapse by relations · '+G.name,()=>AnimationExport.snapshot(plot.querySelectorAll('svg:not(svg svg)')),1540);
  }
  return {enabled,decorate,capture,transition,reset,stop,replay};
}
