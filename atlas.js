// Finite sets of generators, their components and the geometry of each drawing.
const Atlas=(()=>{
  const {cos,sin,PI,hypot,min,max}=Math;
  const key=gens=>[...gens].sort((a,b)=>a-b).join(',');
  function sets(G,mode,singles,one){
    const n=G.n, choices=G.elements.slice(1);
    const pairs=choices.flatMap((g,i)=>choices.slice(i+1).map(h=>[g,h]));
    let list;
    if(mode==='featured'){
      if(G.rect)list=[G.st,G.rf,[1,3],[1,2,3]];
      else{
        list=[G.rf,G.st,[n,n+2],[1,n+1],[2,n],[n,n+1,n+2]];
        if(n===3)list[2]=[n+1,n+2];
        if(n===6)list.push([2,3,n],[n,n+2,n+3]);
        if(n===8)list.push([3,n],[n,n+1,n+4]);
        if(n===5||n===7)list.push([1,n+1],[2,n+1],[2,n+1,n+2]);
      }
    }else list=mode==='generating'?pairs.filter(pair=>G.paths(pair).size===G.size):pairs;
    if(mode==='featured')list=list.filter(gs=>G.paths(gs).size===G.size);
    if(mode==='non')list=list.filter(gs=>G.paths(gs).size<G.size);
    if(mode==='non'&&(singles||G.rect)||mode==='all'&&singles)list.push(...choices.map(x=>[x]));
    const seen=new Set();
    return list.filter(set=>{
      if(seen.has(key(set)))return false;
      if(one)for(const conjugate of G.conjugates(set))seen.add(key(conjugate));
      else seen.add(key(set));
      return true;
    });
  }

  // Use the familiar names for the standard pairs. Other combinations
  // get short local names, excluding f to avoid a collision with the flip.
  function symbols(G,gens){
    if(G.rect)return gens.map(g=>G.word(g));
    if(key(gens)===key(G.st))return gens.map(g=>g===G.n?'s':'t');
    if(key(gens)===key(G.rf))return gens.map(g=>G.word(g));
    return [...'abcdeghijklmnop'].slice(0,gens.length);
  }

  const W=456,H=380;
  function layout(G,gens,fixed=false){
    const {n,elements:E,mul}=G, nodes=[],rings=[];
    const rotations=gens.filter(x=>x<n),mirrors=gens.filter(x=>x>=n);
    const routes=G.paths(gens), subgroup=[...routes.keys()];
    // Physical moves act on the right in mul, so every component is xH.
    const components=G.clusters(subgroup,G.rtl?'left':'right').blocks;
    function ring(ids,x,y,r,start=0,sign=-1){
      const circle={x,y,r,count:ids.length};
      rings.push(circle);
      ids.forEach((a,i)=>{
        const theta=start+sign*2*PI*i/ids.length;
        nodes[a]={x:x+r*cos(theta),y:y+r*sin(theta),theta,circle};
      });
    }
    const walk=(a,steps,count)=>Array.from({length:count},(_,i)=>{
      const here=a;
      a=mul(a,steps[i%steps.length]);
      return here;
    });
    if(fixed){
      if(G.rect)ring([0,2,1,3],W/2,H/2,158,-3*PI/4,1);
      else{
        ring(E.slice(0,n),W/2,H/2,154);
        ring(E.slice(n),W/2,H/2,154*(n>=7?.58:.5));
      }
    }else{
      const count=components.length;
      const cols=count===1?1:count<=4?2:count<=6?3:4, rows=Math.ceil(count/cols);
      const w=W/cols,h=H/rows;
      components.forEach((part,i)=>{
        const k=part.length, cx=w*(i%cols+.5),cy=h*(Math.floor(i/cols)+.5);
        const radius=min(w,h)/2-(count===1?36:count<=2?30:23);
        const a=part[0];
        if(k===1)nodes[a]={x:cx,y:cy};
        else if(k===2){
          const vertical=w<h;
          const d=(vertical?h:w)*.265;
          nodes[a]={x:cx-(vertical?0:d),y:cy-(vertical?d:0)};
          nodes[part[1]]={x:cx+(vertical?0:d),y:cy+(vertical?d:0)};
        }else if(gens.length===2&&gens.every(g=>G.order(g)===2)){
          ring(walk(a,gens,k),cx,cy,radius,k===4?-3*PI/4:0,k===4||G.rtl?1:-1);
        }else if(!mirrors.length){
          const step=rotations.find(r=>G.order(r)===k)||n/k;
          ring(walk(a,[step],k),cx,cy,radius,0,a<n?-1:1);
        }else if(rotations.length&&k>=6){
          // Put a mirror on the spokes. The inner rotation runs backwards.
          const step=rotations.find(r=>G.order(r)===k/2)||2*n/k;
          const outer=walk(a,[step],k/2);
          ring(outer,cx,cy,radius);
          ring(outer.map(x=>mul(x,mirrors[0])),cx,cy,radius*(k>=14?.58:.5));
        }else{
          // Alternate two mirrors around a cycle. If they reach only part
          // of the component, interleave rotations and reflections instead.
          const pair=mirrors.flatMap((g,j)=>mirrors.slice(j+1).map(f=>[g,f]))
            .find(p=>G.paths(p).size===k);
          const ids=pair?walk(a,pair,k):part.filter(x=>x<n).sort((a,b)=>a-b)
            .flatMap(x=>[x,mul(x,mirrors[0])]);
          ring(ids,cx,cy,radius,k===4?-3*PI/4:0,k===4?1:-1);
        }
      });
    }
    let distance=Infinity;
    nodes.forEach((p,i)=>nodes.slice(i+1).forEach(q=>distance=min(distance,hypot(p.x-q.x,p.y-q.y))));
    const radius=min(fixed&&n>=6?20:G.size<=8?29:25,distance*.337);
    return {nodes,radius,routes,components,fixed};
  }

  // A circular arc for neighboring rotations, a chord for involutions,
  // and a curved detour if a chord would pass through another vertex.
  function link(G,L,gens,a,g){
    const b=G.mul(a,g), p=L.nodes[a],q=L.nodes[b], r=L.radius;
    const directed=G.inverse(g)!==g, paired=directed&&gens.includes(G.inverse(g));
    const dist=hypot(q.x-p.x,q.y-p.y), ux=(q.x-p.x)/dist,uy=(q.y-p.y)/dist;
    const tip=directed?min(13,(dist-2*r)*.49):0;
    const R=p.circle?.r;
    let at,arc='';
    const adjacent=directed&&p.circle&&p.circle===q.circle&&Math.abs(dist-2*R*sin(PI/p.circle.count))<.01;
    if(adjacent&&(!paired||g<G.inverse(g))){
      const angle=Math.sign(sin(q.theta-p.theta))*2*PI/p.circle.count;
      arc=`A${R} ${R} 0 0 ${angle>0?1:0}`;
      at=t=>[p.circle.x+R*cos(p.theta+t*angle),p.circle.y+R*sin(p.theta+t*angle)];
    }else{
      const candidates=paired?[.20,.32,.45,.58,.72,.85]:[0,.18,-.18,.36,-.36,.55,-.55,.8,-.8,1.1,-1.1];
      // Keep a reverse arrow inside the forward arc, on either ring.
      if(paired&&adjacent){
        const sign=Math.sign(sin(q.theta-p.theta));
        candidates.unshift(sign*.19,0);
      }
      if(L.fixed)for(let j=1;j<36;j++)candidates.push(j*.03,-j*.03);
      let best=Infinity;
      for(const f of candidates){
        const bend=f*dist;
        const curve=t=>[p.x+dist*t*ux-2*(1-t)*t*bend*uy,p.y+dist*t*uy+2*(1-t)*t*bend*ux];
        let loss=0;
        for(let j=1;j<24;j++){
          const [x,y]=curve(j/24);
          loss+=max(0,6-x,x-W+6,6-y,y-H+6);
          for(const v of L.nodes)if(v!==p&&v!==q)loss+=max(0,r+5-hypot(v.x-x,v.y-y));
        }
        if(loss<best){best=loss;at=curve}
        if(!loss)break;
      }
    }
    function cutoff(v,fromEnd,pad){
      let lo=0,hi=.5;
      for(let i=0;i<12;i++){
        const mid=(lo+hi)/2,[x,y]=at(fromEnd?1-mid:mid);
        if(hypot(x-v.x,y-v.y)<r+pad)lo=mid;else hi=mid;
      }
      return fromEnd?1-hi:hi;
    }
    const start=cutoff(p,false,2),end=cutoff(q,true,2+tip*.68);
    const A=at(start),B=at(end),M=at((start+end)/2);
    const command=arc||'Q'+M.map((v,i)=>2*v-(A[i]+B[i])/2).join(' ');
    const point=at(cutoff(q,true,2)),theta=Math.atan2(point[1]-B[1],point[0]-B[0]);
    const wing=s=>[point[0]-tip*cos(theta)+s*tip*.47*sin(theta),point[1]-tip*sin(theta)-s*tip*.47*cos(theta)];
    return {a,b,g,d:`M${A} ${command} ${B}`,head:directed?[point,wing(1),wing(-1)].join(' '):''};
  }
  function edges(G,L,gens){
    return gens.flatMap(g=>G.elements.filter(a=>G.inverse(g)!==g||a<G.mul(a,g)).map(a=>link(G,L,gens,a,g)));
  }
  function svg(G,gens,{fixed,words,notation,only=false}){
    const L=layout(G,gens,fixed),r=L.radius;
    const links=edges(G,L,gens).filter(e=>!only||L.routes.has(e.a)).map(({a,b,g,d,head})=>
      `<g stroke="${Draw.color(G,g)}" data-link="${a} ${b} ${g}"><path d="${d}" stroke-width="${gens.length>3?2.4:3.7}" fill="none"/>${head?`<polygon points="${head}" fill="${Draw.color(G,g)}"/>`:''}</g>`
    ).join('');
    const names=symbols(G,gens);
    const points=L.nodes.map(({x,y},a)=>{
      if(only&&!L.routes.has(a))return '';
      const path=L.routes.get(a),base=G.word(a,notation);
      const letters=path?.map(g=>names[gens.indexOf(g)]);
      if(G.rtl)letters?.reverse();
      const label=words&&letters?.length?letters.join('')
        .replace(/^([a-z]{2})\1{2,}([a-z]?)$/,(raw,pair,last)=>pair[0]===pair[1]?raw:'('+pair+')^'+Math.floor(letters.length/2)+last)
        .replace(/([a-z])\1+/g,s=>s[0]+'^'+s.length):base;
      const size=min(26,r*1.03,3.05*r/Draw.letters(label).length);
      return `<g transform="translate(${x} ${y})" data-vertex="${a}" class="atlas-vertex${path?'':' away'}${!a&&!only&&L.components.length>1?' origin':''}">
        <title>${Draw.letters(base)}${path?words&&a?' = '+Draw.letters(label):'':' · Outside the home component'}</title>
        <circle r="${r}"/>${Draw.text(label,0,0,size)}</g>`;
    }).join('');
    let box=[0,0,W,H];
    if(only&&!fixed&&L.components.length>1){
      const part=[...L.routes.keys()].map(a=>L.nodes[a]),circle=part[0].circle;
      const center=axis=>part.reduce((v,p)=>v+p[axis],0)/part.length;
      const extent=circle?circle.r+r+12:Math.max(92,...part.map(p=>hypot(p.x-center('x'),p.y-center('y'))+r+10));
      box=[center('x')-extent*W/H,center('y')-extent,2*extent*W/H,2*extent];
    }
    return `<svg viewBox="${box.join(' ')}" class="atlas-drawing" aria-label="Cayley graph of ${G.name}">${links}${points}</svg>`;
  }
  return {key,sets,symbols,layout,edges,svg};
})();
if(typeof module!=='undefined')module.exports=Atlas;
