// The visible ball in a presentation graph. Equality of represented words
// must be decidable here. Never substitute equality in the target.
function presentationBall(M,names,rtl,walk,id,wide=false,motion=null){
  const colors=names[0]==='s'?['#1742e5','#299308']:['#e21c17','#1742e5'];
  const dirs=[1,2,-1,-2],printed=w=>rtl?[...w].reverse():w;
  const equal=(a,b)=>M.equal?M.equal(printed(a),printed(b)):M.trivial([...printed(a),...Relations.inverse(printed(b))]);
  const tree=M.kind==='free'&&M.orders.every(x=>!x);
  const simpleTree=tree||M.kind==='free'&&M.orders.includes(0)&&M.orders.includes(2);
  const nodes=[{w:[],x:300,y:272,r:22,l:0}],links=[],missing=[];
  const depth=(tree?3:2)+Number(wide);
  // The local layout is the same at each stop. Match a new vertex w
  // to the old vertex step·w using equality in the presentation.
  const index=new Map();
  let indexed=0;
  function lookup(w){
    if(!simpleTree)return nodes.findIndex(v=>equal(w,v.w));
    // In these trees the only possible reduction besides free cancellation
    // is that an involution and its inverse are the same letter.
    while(indexed<nodes.length){
      index.set(nodes[indexed].w.join(','),indexed);
      indexed++;
    }
    const stack=[];
    for(const a of w){
      const c=M.orders[Math.abs(a)-1]===2?Math.abs(a):a;
      if(stack.at(-1)===-c||stack.at(-1)===c&&M.orders[Math.abs(c)-1]===2)stack.pop();
      else stack.push(c);
    }
    return index.get(stack.join(','))??-1;
  }
  for(const p of nodes){
    if(p.l===depth)break;
    for(const g of dirs){
      const w=p.w.concat(g);
      if(lookup(w)>=0)continue;
      const t=dirs.indexOf(g)*Math.PI/2,L=[154,65,31,14][p.l];
      nodes.push({w,x:p.x+L*Math.cos(t),y:p.y-L*Math.sin(t),r:[20,15,4,2.4][p.l],l:p.l+1});
    }
  }
  // A free product of cyclic groups is a tree of cycles. Display one
  // central cycle and one branch at every vertex. A dashed ray carries
  // the sign of the omitted edge, even when both signs are available.
  const cycle=M.kind==='free'&&M.orders.findIndex(x=>x>=3&&x<=10);
  if(cycle!==false&&cycle>=0){
    const count=M.orders[cycle],other=M.orders[1-cycle],a=cycle+1,b=3-a;
    const hub=other===2?114:121,arm=other===2?73:98,rad=count>6?16:20;
    nodes.length=0;
    const around=(x,y,r,t)=>({x:x+r*Math.cos(t),y:y+r*Math.sin(t)});
    for(let i=0;i<count;i++){
      const t=-2*Math.PI*i/count;
      const prefix=Array(Math.min(i,count-i)).fill(i>count/2?-a:a);
      nodes.push({...around(300,272,hub,t),l:0,r:rad,w:prefix,t});
    }
    for(const p of nodes.slice()){
      const signs=other===2?[b]:[b,-b];
      for(const sign of signs){
        const t=p.t+(other===2?0:Math.sign(sign)*.46);
        const q={...around(p.x,p.y,arm,t),w:p.w.concat(sign),l:1,r:16,t};
        nodes.push(q);
        if(other===2){
          const R=count>6?38:43,center=around(q.x,q.y,R,t);
          for(let h=1;h<count;h++){
            const angle=t+Math.PI-2*Math.PI*h/count;
            nodes.push({...around(center.x,center.y,R,angle),w:q.w.concat(Array(h).fill(a)),l:2,r:count>6?6:9,t:angle});
          }
        }
      }
    }
  }
  const cycles=cycle!==false&&cycle>=0;
  // Continue the exposed rays one move further around the central cycle.
  if(wide&&cycles){
    for(const p of nodes.slice()){
      const exits=dirs.filter(g=>(g>0||!equal([g,g],[]))&&lookup(p.w.concat(g))<0);
      exits.forEach((g,k)=>{
        const t=p.t+(k-(exits.length-1)/2)*1.35;
        nodes.push({x:p.x+32*Math.cos(t),y:p.y+32*Math.sin(t),w:p.w.concat(g),r:4,l:3,t});
      });
    }
  }
  for(const [i,p] of nodes.entries())for(const g of dirs){
    const j=lookup(p.w.concat(g));
    if(j<0){if(g>0||!equal([g,g],[]))missing.push({i,g});continue}
    if(g<0)continue;
    const bidirectional=equal(p.w.concat(g,g),p.w);
    if(bidirectional&&i>j)continue;
    links.push({i,j,g,bidirectional});

  }
  // For quotient balls, distribute the reduced words by distance.
  if(!simpleTree&&!cycles){
    for(let level=1;level<=depth;level++){
      const row=nodes.filter(p=>p.l===level).sort((a,b)=>Math.atan2(b.y-272,b.x-300)-Math.atan2(a.y-272,a.x-300));
      row.forEach((p,i)=>{
        const t=Math.PI-2*Math.PI*i/row.length;
        p.x=300+level*108*Math.cos(t);p.y=272-level*108*Math.sin(t);
        p.r=level===1?23:level===2?20:6;
      });
    }
  }
  function segment(p,q,c,arrow,dashed=false,bend=0){
    const len=Math.hypot(q.x-p.x,q.y-p.y),x=(q.x-p.x)/len,y=(q.y-p.y)/len;
    const a=p.r+1,b=q.r+1,tip=wide&&simpleTree&&(p.l===4||q.l===4||dashed)?3:dashed?4:p.l===3||q.l===3||q.r<12?6:9;
    const X=q.x-b*x,Y=q.y-b*y;
    const d=`M${p.x+a*x} ${p.y+a*y}Q${(p.x+q.x)/2-y*bend} ${(p.y+q.y)/2+x*bend} ${X} ${Y}`;
    const angle=Math.atan2(y,x)-Math.atan2(bend,len/2);
    return `<path d="${d}" stroke="${c}" stroke-width="${dashed?1.4:2.4}" fill="none" ${dashed?'stroke-dasharray="2 3"':''}/>`+
      (arrow?`<path d="M0 0L-${tip} ${tip*.48}v-${tip*.96}Z" fill="${c}" transform="translate(${X} ${Y})rotate(${angle*180/Math.PI})"/>`:'');
  }
  const edges=links.map(link=>{
    const {i,j,g,bidirectional}=link;
    const p=nodes[i],q=nodes[j];
    let bend=0;
    if(!simpleTree&&!cycles){
      const dx=q.x-p.x,dy=q.y-p.y;
      if(nodes.some(v=>v!==p&&v!==q&&Math.abs((v.x-p.x)*dy-(v.y-p.y)*dx)<29*Math.hypot(dx,dy)&&
        (v.x-p.x)*(v.x-q.x)+(v.y-p.y)*(v.y-q.y)<0))bend=94;
    }
    link.bend=bend;
    return segment(p,q,colors[g-1],!bidirectional,false,bend).replace('<path ',`<path data-arc="${i},${j}" `);
  }).join('');
  const tips=missing.map(({i,g})=>{
    const p=nodes[i],degree=missing.filter(m=>m.i===i),k=degree.findIndex(m=>m.g===g);
    const t=simpleTree?-dirs.indexOf(g)*Math.PI/2:(p.t??Math.atan2(p.y-272,p.x-300))+(k-(degree.length-1)/2)*.7;
    const L=wide?(tree?9:18):tree?17:simpleTree?40:cycles?Math.min(36,p.r+15):45,q={x:p.x+L*Math.cos(t),y:p.y+L*Math.sin(t),r:0};
    return segment(g>0?p:q,g>0?q:p,colors[Math.abs(g)-1],!equal([g,g],[]),true);
  }).join('');

  if(motion){
    const from=nodes.map(p=>lookup([motion.step,...p.w]));
    motion.play=svg=>slideNeighborhood(svg,motion.old,nodes,links,from,colors,segment);
  }
  const points=nodes.map(({x,y,r,w,l},i)=>{
    const here=equal(walk.concat(w),[]);

    const word=printed(walk.concat(w));
    const normal=M.normal&&M.kind==='free'?M.normal(word).flatMap(({g,value})=>{
      const n=M.orders[g-1],v=n&&value>n/2?value-n:value;
      return Array(Math.abs(v)).fill(Math.sign(v)*g);
    }):Relations.reduce(word);
    const label=here?id:Relations.format(normal,names);
    return `<g data-word="${word.join(',')}" transform="translate(${x} ${y})"><title>${label}</title>
      <circle r="${r}" fill="${here?'#fff1b2':!i?'#b5f1dc':l>=3?'#8aa1a8':'#dfe1e3'}" stroke="${here?'#edb20f':!i?'#00776a':'#21404c'}" stroke-width="${here||!i?3:1.6}"/>
      ${l<3&&r>=12?Draw.text(label,0,0,Math.min(22,3*r/label.length)):''}</g>`;
  }).join('');
  return `<svg viewBox="${wide?(simpleTree||cycles?'-48 -44 696 632':'-108 -98 816 740'):'0 0 600 544'}" class="word-ball" aria-label="Cayley graph near the current vertex">${edges}${tips}${points}</svg>`;
}

// Interpolate shared vertices, then grow or retract the outermost
// branches from their nearest shared vertex. Keep arrow tips on the rims.
function slideNeighborhood(svg,old,nodes,links,from,colors,segment){
  const previous=[...old.querySelectorAll(':scope > g:not(.walking-frame)')];
  const next=[...svg.querySelectorAll(':scope > g:not(.walking-frame)')];
  const to=nodes.map(()=>-1);
  from.forEach((i,j)=>{if(i>=0)to[i]=j});
  const adj=nodes.map(()=>[]);
  for(const {i,j} of links){adj[i].push(j);adj[j].push(i)}
  function anchors(mapping){
    const queue=[],roots=mapping.slice();
    roots.forEach((i,j)=>{if(i>=0)queue.push(j)});
    for(const i of queue)for(const j of adj[i])if(roots[j]<0){
      roots[j]=roots[i];queue.push(j);
    }
    return roots.map(i=>nodes[i]||nodes[0]);
  }
  const starts=anchors(from),ends=anchors(to);
  const tracks=nodes.map((p,i)=>({a:starts[i],b:p,enter:from[i]<0,el:next[i]}));
  const oldIds=to.map((j,i)=>{
    if(j>=0)return j;
    return tracks.push({a:nodes[i],b:ends[i],exit:true,el:previous[i]})-1;
  });
  const lines=links.slice();
  for(const link of links){
    const {i,j}=link;
    if(to[i]<0||to[j]<0)lines.push({...link,i:oldIds[i],j:oldIds[j]});
  }
  const layer=document.createElementNS(svg.namespaceURI,'g');
  const frame=layer.cloneNode();
  frame.append(layer);
  for(const [i,t] of tracks.entries()){
    const el=t.el.cloneNode(true);
    t.draw=el;
    const circle=el.querySelector('circle');
    circle.setAttribute('vector-effect','non-scaling-stroke');
    // Retain labels as they recede into dots, and fade them in as a
    // branch expands far enough to read.
    if(!t.enter&&!t.exit){
      const oldLabel=previous[from[i]].querySelector('text');
      const newLabel=el.querySelector('text');
      if(oldLabel&&!newLabel){
        t.fadeOut=oldLabel.cloneNode(true);
        t.fadeOut.setAttribute('transform','scale('+(t.b.r/t.a.r)+')');
        el.append(t.fadeOut);
      }else if(!oldLabel&&newLabel)t.fadeIn=newLabel;
    }
    frame.append(el);
  }
  svg.prepend(frame);
  // Leave the final drawing intact so interruptions and reduced motion
  // never depend on the timing of the last animation frame.
  svg.classList.add('walking');
  frame.classList.add('walking-frame');
  let start;
  function update(now){
    if(!svg.isConnected)return;
    start??=now;
    const u=Math.min(1,(now-start)/620),t=u*u*(3-2*u);
    if(u===1){frame.remove();svg.classList.remove('walking');return}
    for(const p of tracks){
      const {a,b,enter,exit,draw}=p;
      p.x=a.x+(b.x-a.x)*t;p.y=a.y+(b.y-a.y)*t;
      p.alpha=enter?t:exit?1-t:1;
      p.r=((enter?0:a.r)*(1-t)+(exit?0:b.r)*t);
      p.l=b.l;
      draw.setAttribute('transform',`translate(${p.x} ${p.y}) scale(${p.r/(exit?a.r:b.r)})`);
      draw.setAttribute('opacity',p.alpha);
      if(p.fadeOut)p.fadeOut.setAttribute('opacity',1-t);
      if(p.fadeIn)p.fadeIn.setAttribute('opacity',t);
    }
    layer.innerHTML=lines.map(({i,j,g,bidirectional,bend})=>{
      const a=tracks[i],b=tracks[j],opacity=Math.min(a.alpha,b.alpha);
      if(Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r+6)return '';
      return `<g opacity="${opacity}">${segment(a,b,colors[g-1],!bidirectional,false,bend)}</g>`;
    }).join('');
    requestAnimationFrame(update);
  }
  update(performance.now());
}
