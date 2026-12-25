const Draw = (()=>{
  const pi = Math.PI, {cos,sin,hypot,abs,min,max} = Math;
  const polar = (a,r) => [r*cos(a),r*sin(a)];
  const mid = ([x,y],[u,v]) => [(x+u)/2,(y+v)/2];
  const list = pts => pts.map(([x,y])=>x.toFixed(3)+','+y.toFixed(3)).join(' ');
  const ink='#162334', gold='#ffca20';
  const spectrum=['#ff9895','#ffe68b','#91bfff','#97e8a7','#d3a8fa','#ffbe80','#79e1dc','#ffa9d5'];
  // Edge colors from visualalgebra.sty. Use its text colors on white.
  const red='#ff0000', blue='#0000ff', green='#3cac13', purple='#d287ff', orange='#ff8000';
  const palette = [purple,orange,'#00b9ce','#ff419f','#8ab81b','#368fff','#00bd8a','#ad4dff','#eb5260','#21aac1','#f2a31d','#7581ff'];
  const washes=['#c0e5ff','#fcd1da','#b7efd2','#f7de99','#dcd0ff','#ffc99c','#a9ebe8','#ebc1f4'];
  const elementColors=['#ffeb9e','#ffb4b5','#b0e5dc','#c3dafd','#e9c9ff','#ffcda8','#bae0a0','#fdbedf',
    '#90dfeb','#f4eba0','#dabdaa','#adbffc','#fca98c','#bee8bb','#c4d7dc','#f1c6ec'];
  // The identity subgroup can give as many as 16 singleton cosets.
  washes.push('#9ad2bc','#f6b7b0','#bed1f6','#efe7a2','#ecbbd6','#c6e59f','#a6d9e4','#e6d4c2');
  const tableColor=(a,cluster,byElement)=>cluster&&!byElement?washes[cluster.index[a]]:elementColors[a];
  const tints = n=> n===3 ? ['#94c2ff','#dbb2fc','#9aeda2'] : spectrum;
  function color(G,a) {
    if (G.rect) return ['#687883',green,blue,red][a];
    if (!a) return ink;
    if (a===1) return red;
    if (a===G.n) return blue;
    if (a===G.st[1]) return green;
    const extras=G.elements.filter(i=>i>1 && !G.st.includes(i));
    const axes=extras.filter(i=>i>=G.n);
    return palette[[...axes,...extras.filter(i=>i<G.n)].indexOf(a)];
  }
  function textColor(G,a) {
    const c=color(G,a);
    return c===purple?'#a82bff':c===orange?'#f56600':c===green?'#009000':c;
  }
  const letters = w => w.replace(/\^(\d)/g,(_,k)=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[k]);
  const math = w => '<span class="math">'+w.replace(/[a-z]+/g,'<i>$&</i>').replace(/\^(\d)/g,'<sup>$1</sup>')+'</span>';
  function text(w,x,y,size,fill=ink) {
    const body = w.replace(/[a-z]+/g,'<tspan class="mi">$&</tspan>')
      .replace(/(\^\d)<tspan class="mi">f/g,'$1<tspan class="mi" dx="-0.16em">f')
      .replace(/\^(\d)/g,'<tspan font-size="68%" dy="-0.52em">$1</tspan><tspan dy="0.354em">&#8203;</tspan>');
    return `<text x="${x}" y="${y+size*.31}" fill="${fill}" text-anchor="middle" class="math" style="font-size:${size}px">${body}</text>`;
  }
  // Positive rotations are counterclockwise in screen coordinates.
  function corners(n,r) {
    if (n===2) return [[-r,-r/2],[r,-r/2],[r,r/2],[-r,r/2]];
    const start=n===4 ? -3*pi/4 : n%2 ? -pi/2 : 0;
    return Array.from({length:n},(_,i)=>polar(start+(n===4?1:-1)*2*pi*i/n,r));
  }
  function shapeIcon(n) {
    return `<svg viewBox="-14 -14 28 28" width="25" height="25" aria-hidden="true"><polygon points="${list(corners(n,n===4?13.4:n===2?12:11.5))}" transform="translate(0,${n===3?2:0})" stroke="currentColor" stroke-linejoin="round" stroke-width="1.85" fill="currentColor" fill-opacity=".065"/></svg>`;
  }
  function motion(G,a,t) {
    const angle=-pi*2*a/G.n*t;
    if(a<G.n) return ([x,y])=>[cos(angle)*x-sin(angle)*y,sin(angle)*x+cos(angle)*y];
    // Project a half-turn about the reflection axis onto the screen.
    const theta=pi*(a-G.n)/G.n, u=cos(theta),v=sin(theta),k=cos(pi*t)-1;
    return ([x,y])=>[x+k*(x*u+y*v)*u,y+k*(x*u+y*v)*v];
  }
  function polygon(G,a,r,{move=0,t=0,mark=false,small=false,band=null,plain=false,overlay=''}={}) {
    const home=corners(G.n,r), init=motion(G,a,1), step=motion(G,move,t);
    const pts=home.map(p=>step(init(p))), count=pts.length, fills=tints(G.n);
    const width = small ? max(.65,min(1.7,r*.051)) : 2.25;
    const size = r*(G.rect?.33:G.n===3?.345:G.n===4?.33:G.n<7?.32:.33);
    const distance=G.n===3?.44:G.n<=4?.50:G.n<7?.61:.67;
    let areas='', digits='';
    pts.forEach(([x,y],i)=>{
      const points=[[0,0],mid(pts[i],pts[(i+1)%count]),pts[i],mid(pts[i],pts[(i+count-1)%count])];
      areas+=`<polygon points="${list(points)}" fill="${fills[i]}" stroke="${fills[i]}" stroke-width=".5"/>`;
      const flatten=move>=G.n ? min(1,2.1*abs(cos(pi*t))) : 1;
      digits+=`<text transform="translate(${x*distance} ${y*distance}) scale(${flatten} 1)" y="${size*.35}" text-anchor="middle" fill="#0e1925" font-weight="650" font-size="${size}">${i+1}</text>`;
    });
    const outline=(stroke,w)=>`<polygon points="${list(pts)}" fill="none" stroke="${stroke}" stroke-linejoin="round" stroke-width="${w}"/>`;
    return (band?outline(band,width+max(11,r*.54)):'')+
      (mark?outline(gold,width+max(8,r*.31)):'')+areas+outline(ink,width)+overlay+(plain?'':digits);
  }
  function mini(G,a) {
    return `<svg viewBox="-26 -25 52 50" aria-hidden="true"><g transform="translate(0 ${G.n===3?5:0})">${polygon(G,a,G.n===4?29:23,{small:true})}</g></svg>`;
  }
  function subgroupIcon(G,h) {
    const axes=h.members.filter(a=>a>=G.n).map(a=>{
      const [x,y]=polar(-pi/2+pi*(a-G.n)/G.n,39);
      return `<path d="M${-x} ${-y}L${x} ${y}" stroke="${color(G,a)}" stroke-width="2.4" stroke-dasharray="5 3"/>`;
    });
    const rotation=h.gens.find(a=>a>0&&a<G.n);
    const angle=pi*(rotation||0)/G.n;
    const [x,y]=polar(angle,37);
    const arrow=rotation?`<g fill="${color(G,1)}" transform="rotate(-30)">
      <path d="M${x} ${y}A37 37 0 0 0 ${x} ${-y}" fill="none" stroke="${color(G,1)}" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M0 -6L-5 5H5Z" transform="translate(${x} ${-y}) rotate(${-angle*180/pi})"/></g>`:'';
    return `<svg viewBox="-43 -43 86 86" class="subgroup-icon" aria-hidden="true">
      ${polygon(G,0,G.n===4?33:28,{small:true,overlay:axes.join('')})}${arrow}</svg>`;
  }
  function stage(G,S,selecting=false) {
    const action=selecting?'data-axis-pick':'data-move';
    const reference=S.reference;
    const attributes=(a,title)=>reference?'':`${action}="${a}" role="button" tabindex="0" aria-label="${title}"`;
    const n=G.n, radius=G.rect?100:n===4?108:n===3?96:86;
    const axisList=G.elements.slice(n).sort((a,b)=>Number(S.gens.includes(a))-Number(S.gens.includes(b)));
    const axes=axisList.map(a=>{
      const k=a-n, theta=-pi/2+pi*k/n;
      const [x,y]=polar(theta,(n===3||n===4) && k && 2*k!==n?138:G.rect&&k?134:116);
      const [lx,ly]=polar(theta+(k>n/2?pi:0),(n===3||n===4) && k && 2*k!==n?161:G.rect&&k?151:133);
      const symbol=reference&&S.gens.includes(a)?reference[S.gens.indexOf(a)]:null;
      const word=symbol||G.word(a,S.notation), fg=symbol==='t'?green:color(G,a);
      const active = S.gens.includes(a);
      const size=S.notation==='st'&&n>=7?18:23;
      return `<g ${attributes(a,'Reflect across '+letters(word))} class="axis ${active?'main-axis':''}">
        <title>Reflect across ${letters(word)}</title>
        <path class="target" d="M${-x} ${-y}L${x} ${y}"/>
        <path class="dash" d="M${-x} ${-y}L${x} ${y}" stroke="${fg}" stroke-width="${active?2.5:2.1}" stroke-dasharray="7 6"/>
        <rect x="${lx-max(14,word.length*size*.23)}" y="${ly-14}" width="${max(28,word.length*size*.46)}" height="28" fill="transparent"/>
        ${text(word,lx,ly,size,symbol==='t'?'#009000':textColor(G,a))}</g>`;
    }).join('');
    const c=reference?red:color(G,1), turn=`<g class="turn" ${attributes(1,'Rotate counterclockwise')}>
      <title>Rotate counterclockwise</title>
      <path class="target" d="M151 66 Q181 44 177 13"/>
      <path d="M151 66 Q181 44 177 13" fill="none" stroke="${c}" stroke-width="2.7" stroke-linecap="round"/>
      <path d="M174 5 L172 21 L184 17 Z" fill="${c}"/>${text('r',188,52,25,c)}</g>`;
    return `<svg viewBox="-211 -151 422 290" aria-label="${reference?'Reflection axes of':'Apply a symmetry to'} the ${G.shape.toLowerCase()}">
      ${S.axes?axes:''}<g id="${reference?'presentation-figure':selecting?'reference-figure':'figure'}" data-radius="${radius}">${polygon(G,S.current,radius)}</g>
      ${!reference||S.gens.includes(1)?turn:''}</svg>`;
  }
  function layout(G,S,aspect) {
    const {n,rect}=G, dots=S.nodes==='dots';
    // Chords of custom generating sets should not go through inner vertices.
    const single=!rect && (S.preset==='st' || (S.preset==='custom' && S.gens.some(g=>!G.rf.includes(g))));
    const H=500/max(.05,min(1,aspect)), W=H*aspect;
    const isTri=n===3&&!single;
    const ySpan=rect?.66:n===3&&!single?1:n%2?cos(pi/2/n):1;
    const xSpan=rect||single||n===3||n%2===0?1:(1+cos(pi/n))/2;
    const maxLetter=G.word(G.elements.find(a=>G.spelling(a,S.notation).length===n)??0,S.notation).length;
    const wordWidth=S.nodes==='pictures'?0:S.notation==='st'?min(78,10*maxLetter):34;
    const labelY=S.nodes==='pictures'||dots||isTri?0:32;
    const factor=rect?(dots?.17:.31):dots?min(.166,1.08/n):single?min(.252,1.02/n):
      [0,0,0,.226,.20,.182,.162,.155,.142][n];
    const R=min((H/2-16-labelY)/(ySpan+factor),(W/2-18-(dots?0:wordWidth))/(xSpan+factor));
    const shiftX=rect||single||n===3||n%2===0?0:R*(1-xSpan);
    const radius=R*factor;
    const inner=[0,0,0,.46,.49,.51,.54,.56,.58][n];
    const nodes=G.elements.map(a=>{
      const inside=a>=n && !single && !rect;
      const theta=-(2*(a%n)+(single && a>=n?(G.rtl?-1:1):0))*pi/n;
      const [x,y]=rect?[[-1,-1],[1,1],[1,-1],[-1,1]][a].map((v,i)=>v*R*(i?.66:1))
        :polar(theta,R*(inside?inner:1));
      const r=radius;
      return {a,x:W/2+x-shiftX,y:H/2+y,r,theta,inside};
    });
    return {W,H,nodes,dots,single,cx:W/2-shiftX,cy:H/2};
  }

  // Distance from the center to a polygon edge in the direction of a link.
  function trim(G,node,dx,dy,dots) {
    if (dots) return node.r;
    const pts=corners(G.n,node.r);
    let dist=Infinity;
    pts.forEach(([x,y],i)=>{
      const [u,v]=pts[(i+1)%pts.length];
      const den=dx*(v-y)-dy*(u-x);
      if(abs(den)<.0001)return;
      const t=(x*v-y*u)/den;
      if(t>0) dist=min(dist,t);
    });
    return dist;
  }
  function arrowHead([x,y],ux,uy,tip) {
    return `${x},${y} ${x-ux*tip-uy*tip*.46},${y-uy*tip+ux*tip*.46} ${x-ux*tip+uy*tip*.46},${y-uy*tip-ux*tip*.46}`;
  }
  // r runs on the same circle as the node centers. In SVG coordinates
  // the positive sweep is clockwise, so only the inner ring uses it.
  function ringArc(G,S,L,p,q) {
    const direction=p.inside?1:-1, span=2*pi/G.n;
    const R=hypot(p.x-L.cx,p.y-L.cy);
    function at(t,r=R){
      const angle=p.theta+direction*t;
      return [L.cx+r*cos(angle),L.cy+r*sin(angle)];
    }
    // Intersect the circle with each endpoint outline, including its halo.
    function clearance(node,reverse) {
      const pad=S.cluster?max(8,.3*node.r):node.a===S.current?max(6,node.r*.19):3.5;
      let lo=0,hi=span/2;
      for(let i=0;i<15;i++){
        const t=(lo+hi)/2, [x,y]=at(reverse?span-t:t);
        const d=hypot(x-node.x,y-node.y);
        if(d<trim(G,node,(x-node.x)/d,(y-node.y)/d,L.dots)+pad)lo=t;
        else hi=t;
      }
      return hi;
    }
    const start=clearance(p,false), end=span-clearance(q,true);
    const tip=min(13,R*(end-start)*.54), angle=p.theta+direction*(end-tip*.5/R);
    const head=arrowHead(at(end),-direction*sin(angle),direction*cos(angle),tip);
    const arc=(r,t)=>`M${at(start,r)} A${r} ${r} 0 0 ${p.inside?1:0} ${at(t,r)}`;
    return {
      a:p.a,b:q.a,g:1,arrow:true,path:arc(R,end-tip*.67/R),head,
      samples:Array.from({length:29},(_,i)=>at(start+(end-start)*i/28))
    };
  }
  function links(G,S,L) {
    const result=[];
    for (const g of S.gens) {
      if(S.off.has(g)) continue;
      const inv=G.inverse(g), arrow=g!==inv;
      for(const a of G.elements) {
        const b=G.mul(a,g);
        if (!arrow && b<a) continue;
        const p=L.nodes[a], q=L.nodes[b];
        if(g===1 && !G.rect && !L.single) {
          result.push(ringArc(G,S,L,p,q));
          continue;
        }
        const d=hypot(q.x-p.x,q.y-p.y)||1;
        const dx=(q.x-p.x)/d,dy=(q.y-p.y)/d;
        // Separate opposite arrows and route long custom links around intervening nodes.
        let bend=arrow && S.gens.includes(inv) && !S.off.has(inv) ? min(26,d*.16):0;
        if(S.preset==='custom') {
          for(const u of L.nodes) {
            if(u===p || u===q) continue;
            const h=(u.x-p.x)*dx+(u.y-p.y)*dy;
            if(h<=0 || h>=d)continue;
            const side=(u.y-p.y)*dx-(u.x-p.x)*dy;
            if(abs(side)<u.r+4) {
              const sign=bend?Math.sign(bend):side>0?-1:1;
              bend=sign*max(abs(bend),min(d*.41,u.r*2.6));
            }
          }
        }
        const [cx,cy]=mid([p.x,p.y],[q.x,q.y]);
        const C=[cx-bend*dy,cy+bend*dx];
        const end=(A)=>{
          const len=hypot(C[0]-A.x,C[1]-A.y);
          const u=(C[0]-A.x)/len,v=(C[1]-A.y)/len;
          const inset=trim(G,A,u,v,L.dots)+
            (S.cluster?max(8,.31*A.r):A.a===S.current?max(6,A.r*.19):3.4);
          return [A.x+inset*u,A.y+inset*v];
        };
        const P=end(p), Q=end(q);
        const length=hypot(P[0]-Q[0],P[1]-Q[1]);
        const unit=hypot(Q[0]-C[0],Q[1]-C[1]);
        const ux=(Q[0]-C[0])/unit,uy=(Q[1]-C[1])/unit;
        const tip=min(13,length*.57);
        const head=arrowHead(Q,ux,uy,tip);
        const E=arrow?[Q[0]-ux*tip*.67,Q[1]-uy*tip*.67]:Q;
        const path=`M${P} Q${C} ${E}`;
        result.push({a,b,g,arrow,path,head,P,Q,C,dx,dy});
      }
    }
    return result;
  }
  function trace(G,S,steps) {
    let from=0;
    const trail=new Map();
    let k=0;
    function record(a,g) {
      const b=G.mul(a,g);
      trail.set(g+'-'+(G.inverse(g)===g?min(a,b):a),++k);
      return b;
    }
    for(const g of steps) {
      if (S.gens.includes(g)&&!S.off.has(g)) from=record(from,g);
      else if(S.routes.has(g)) from=S.routes.get(g).reduce(record,from);
      else from=G.mul(from,g);
    }
    return {trail,k};
  }
  function edges(G,S,edges) {
    const recent=trace(G,S,S.walk);
    return edges.map(({a,g,arrow,path,head})=>{
      const id=g+'-'+a, age=recent.k-recent.trail.get(id);
      const marked=recent.trail.has(id) && (!S.saved || age<3);
      const opacity=!S.walk.length?1:marked?max(.6,1-.105*age):.29;
      const width=marked?max(4,6-.5*age):S.gens.length>3?2.4:3.8;
      const c=color(G,g);
      return `<g class="edge" data-edge="${g}" opacity="${opacity}"><path d="${path}" fill="none" stroke="${c}" stroke-width="${width}"/>${arrow?`<polygon fill="${c}" points="${head}"/>`:''}</g>`;
    }).join('');
  }

  // Place words next to their nodes, preferring a clear margin over the links.
  function labels(G,S,L,edges) {
    const used=[],result=[];
    const samples=edges.flatMap(({P,Q,C,samples})=>samples||Array.from({length:17},(_,i)=>{
      const f=i/16;
      return [0,1].map(j=>P[j]*(1-f)**2+Q[j]*f*f+2*C[j]*f*(1-f));
    }));
    if(!L.dots&&S.nodes!=='pictures')for(const node of L.nodes) {
      const {a,x,y,r,theta,inside}=node;
      const w=G.word(a,S.notation), length=letters(w).length;
      const compact=S.view==='both';
      const size=G.n>=7?(compact?22:20):inside?(compact?24:21):(compact?26:23);
      const hw=max(size*.27,length*size*(S.notation==='st'?.217:.245)),hh=size*.48;
      let best=-Infinity, spot;
      let preferred=inside ? theta+pi : theta;
      if (G.rect) preferred=x>L.W/2?0:pi;
      if (G.n===3 && !L.single && !inside) preferred=a===0?0:pi;
      for(let i=0;i<24;i++) {
        const angle=preferred+pi*i/12, ux=cos(angle),uy=sin(angle);
        const extent=G.n===3 && abs(uy)<.35 ? .87*r : trim(G,node,ux,uy,false);
        const offset=extent+abs(ux)*hw+abs(uy)*hh+(inside?3.5:8)+(a===S.current?4:0);
        const px=x+offset*ux,py=y+offset*uy;
        let score=(inside && G.n>=5?180:10)*cos(angle-preferred);
        if(px<hw+4||py<hh+5||px+hw>L.W-4||py+hh>L.H-4)score-=900;
        for(const p of L.nodes) {
          if(p===node)continue;
          const gap=hypot(max(0,abs(px-p.x)-hw),max(0,abs(py-p.y)-hh))-p.r;
          score-=max(0,7-gap)*6;
        }
        for(const [u,v,b,h] of used) if(abs(px-u)<hw+b+6 && abs(py-v)<hh+h+5)score-=500;
        for(const [u,v] of samples) if(abs(px-u)<hw+5&&abs(py-v)<hh+5)score-=14;
        if(score>best) {best=score;spot=[px,py,hw,hh]}
      }
      used.push(spot);
      result.push(text(w,spot[0]-x,spot[1]-y,size));
    }
    // Keep comparison badges off the words, arrowheads and neighboring nodes.
    const badges=[];
    if(S.saved)for(const a of new Set([S.saved.current,S.current])){
      const node=L.nodes[a], half=S.saved.current===S.current?20:10;
      let best=-Infinity;
      for(let i=0;i<24;i++){
        const angle=(i-3)*pi/12, ux=cos(angle),uy=sin(angle);
        const d=trim(G,node,ux,uy,L.dots)+10;
        const px=node.x+d*ux,py=node.y+d*uy;
        let score=cos(i*pi/12);
        if(px<half||py<10||px>L.W-half||py>L.H-10)continue;
        for(const [x,y,w,h] of used) if(abs(px-x)<w+half+3&&abs(py-y)<h+14)score-=100;
        for(const [x,y] of samples) if(abs(px-x)<half+3&&abs(py-y)<14)score-=3;
        for(const other of L.nodes) if(other!==node&&hypot(px-other.x,py-other.y)<other.r+half+3)score-=50;
        if(score>best){best=score;badges[a]=[d*ux,d*uy]}
      }
      used.push([node.x+badges[a][0],node.y+badges[a][1],half,10]);
    }
    return {words:result,badges};
  }
  function graph(G,S,L) {
    const all=links(G,S,L), {words,badges}=labels(G,S,L,all);
    const shapes=L.nodes.map(({a,x,y,r})=>{
      const current=a===S.current, word=G.word(a,S.notation);
      const band=S.cluster?washes[S.cluster.index[a]]:null;
      const dim=!S.routes.has(a)&&!current;
      const content=L.dots?
        `${band?`<circle r="${r+7}" fill="${band}"/>`:''}
        <circle r="${r}" fill="${current?'#fff6cd':'#dfe1e3'}" stroke="${current?gold:ink}" stroke-width="${current?6:1.8}"/>
        ${text(word,0,0,S.notation==='st'?min(26,r*4.2/G.n):min(r*1.02,26))}`
        :polygon(G,a,r,{mark:current,small:true,band});
      const marker=S.saved && (a===S.saved.current || current)
        ? a===S.saved.current ? current?'A=B':'A' : 'B' : '';
      const canGo=S.routes.has(G.mul(G.inverse(S.current),a));
      const title=canGo?'Follow a path to '+letters(word):'No path from here using these generators';
      return `<g class="node" data-node="${a}" transform="translate(${x} ${y})" opacity="${dim?.5:1}" role="button" tabindex="0" aria-label="${title}" aria-current="${current}">
        <title>${title}</title><circle class="hit" r="${r+2}" fill="transparent"/>${content}
        <g class="node-label">${words[a]||''}</g>
        ${marker?`<g class="endpoint" transform="translate(${badges[a]})"><rect x="${marker.length>1?-20:-10}" y="-10" width="${marker.length>1?40:20}" height="20" rx="7" fill="${marker==='A'?'#076a60':gold}" stroke="white" stroke-width="1.5"/><text y="4" text-anchor="middle" font-size="12" font-weight="bold" fill="${marker==='A'?'white':ink}">${marker}</text></g>`:''}
        ${a===0&&!current&&!marker?`<g class="home-icon" transform="translate(${G.rect?-r*.94:r*.68} ${G.rect?-r*.58:-r*.86}) scale(.82)"><circle r="13" fill="#fff5cd" stroke="#e5b21d"/><path d="M-8 0L0-7 8 0M-6-1V6H-1V1H1V6H6V-1" stroke="#775600" stroke-width="1.9" fill="none"/></g>`:''}
        </g>`;
    }).join('');
    return `<svg viewBox="0 0 ${L.W} ${L.H}" aria-label="Cayley graph of ${G.name}"><g class="links">${edges(G,S,all)}</g>${shapes}</svg>`;
  }
  return {shapeIcon,color,textColor,letters,math,polygon,stage,mini,layout,graph,motion,corners,washes,tableColor,subgroupIcon,text};
})();
