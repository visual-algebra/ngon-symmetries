// Small Groups Explorer's V4 and dihedral layouts, rounded to SVG units.
// Rows run by decreasing order. Columns use physical generators so changing
// notation never exchanges two mirrors.
const latticeSites={
  2:{w:594,y:[77,187,297],center:297,x:{1:189,2:297,3:405}},
  3:{w:763,y:[77,245,365,581],center:303,x:{1:135,3:359,4:499,5:639}},
  4:{w:600,y:[48,147,246,345],center:300,x:{
    '2,4':197,1:300,'2,5':403,4:94,6:197,2:300,7:403,5:506}},
  5:{w:867,y:[77,294,359,576],center:517,x:{1:164,5:331,6:424,7:517,8:610,9:703}},
  6:{w:1217,y:[77,264,451,638,825,1012],center:479,x:{
    1:191,'2,6':335,'2,7':479,'3,6':824,'3,7':925,'3,8':1026,
    2:191,3:479,6:565,10:652,8:738,9:824,7:925,11:1026}},
  7:{w:1053,y:[77,380,441,744],center:610,x:{1:164,7:331,8:424,9:517,10:610,11:703,12:796,13:889}},
  8:{w:1112,y:[77,253,429,605,781],center:556,x:{
    '2,8':372,1:556,'2,9':740,'4,8':189,'4,10':372,2:556,'4,11':740,'4,9':923,
    8:124,12:232,10:340,14:448,4:556,15:664,11:772,13:880,9:988}}
};

function latticeDrawing(G,notation,geometry,playing=false){
  const {n,subgroups}=G;
  const orders=[...new Set(subgroups.map(h=>h.members.length))].sort((a,b)=>b-a);
  const sites=latticeSites[n];
  const longWords=notation==='st'&&n>=4;
  const scale=longWords?1.6:1;
  const w=sites.w*scale;
  const rowY=i=>sites.y[i]*(geometry&&n<=4?1.45:1);
  const height=rowY(orders.length-1)+55;
  const points=subgroups.map(h=>{
    const row=orders.indexOf(h.members.length);
    const x=row===0||row===orders.length-1?sites.center:sites.x[h.gens.join(',')];
    return {row,x:x*scale,y:rowY(row)};
  });
  const font=n>=6?28:21;
  const axis=(title,x,number)=>`<text style="font-size:${font}px" x="${x}" y="${font}">${title}</text>`+
    orders.map((order,i)=>`<text style="font-size:${font}px" x="${x}" y="${rowY(i)+font*.34}">${number(order)}</text>`).join('');
  const guides=axis('Index',n>=6?52:38,k=>G.size/k)+axis('Order',w-(n>=6?52:38),k=>k);
  // The node backgrounds mask the ends of each straight cover.
  const lines=G.covers().map(([lo,hi])=>{
    const a=points[hi.id],b=points[lo.id];
    const path=`M${a.x} ${a.y} L${b.x} ${b.y}`;
    return `<g data-under="${hi.id}"><path class="bridge" d="${path}"/><path d="${path}"/></g>`;
  }).join('');
  const nodes=[...subgroups].sort((a,b)=>points[a.id].row-points[b.id].row||points[a.id].x-points[b.id].x).map(h=>{
    const {x,y}=points[h.id],whole=h.members.length===G.size;
    const label=whole?G.name:!h.gens.length?G.word(0):'⟨'+h.gens.map(a=>G.word(a,notation)).join(', ')+'⟩';
    const small=n>=6&&h.members.length===2;
    const width=whole?88:!h.gens.length?58:longWords?(h.gens.length===2?166:126):h.gens.length===2?98:small?78:82;
    const size=geometry?88:42,base=geometry?24:0;
    const picture=geometry?Draw.subgroupIcon(G,h).replace('<svg ','<svg x="-28" y="-43" width="56" height="56" '):'';
    const text=whole?`<text text-anchor="middle" y="${base+9}" font-size="${n>=6?32:25}" font-weight="650">${label}</text>`:
      Draw.text(label,0,base,longWords?21:small?29:30);
    return `<g data-h="${h.id}" transform="translate(${x} ${y})" ${playing?'role="img"':'role="button" tabindex="0"'}
      aria-label="${Draw.letters(label)}, order ${h.members.length}">
      <rect x="${-width/2}" y="${-size/2}" width="${width}" height="${size}" rx="${geometry?12:20}"/>
      ${picture}${text}${playing&&!whole&&h.gens.length?`<text class="target-question" y="${base+8}" text-anchor="middle" font-size="28" font-weight="600">?</text>`:''}</g>`;
  }).join('');
  return `<svg class="lat-svg" viewBox="0 0 ${w} ${height}" style="min-width:${w*.64}px"
    aria-label="Subgroups of ${G.name} by order">
    <g class="orders">${guides}</g>
    <g class="containments">${lines}</g>${nodes}</svg>`;
}

function createSubgroups(ui){
  const {root,dialog,icon,modal,previewTable,openGenerators,shapeTitle,hint,pick,generatorLabel}=ui;
  let challenge;
  const {math,letters}=Draw;
  const tasks={
    Rect:'Pick any two different flips. Can you make the half-turn? What changes if you select it too?',
    Tri:'Choose one mirror, then add another. How far up the lattice do you go?',
    Sq:'Find two reflections that generate only four moves. Can you change just one to get all eight?',
    Pent:'Can a single move generate all five rotations? Which moves work?',
    Hex:'Try r², r³ and f. Can you remove any one of them and still reach all twelve moves?',
    Hept:'Compare two different mirrors. What do they generate separately? What can they make together?',
    Oct:'Start with r⁴. Add one move at a time to reach subgroups of order 4, 8 and 16.'
  };
  let G,notation,gens,undo,routes,H,waves,step,redundant;
  let geometry=false,stepping=false;
  const word=a=>G.word(a,notation);
  const m=a=>math(word(a));
  const groupLabel=items=>items.length?'⟨'+items.map(m).join(', ')+'⟩':m(0);
  const panel=()=>root.querySelector('#generator-panel');
  function show(group,style,initial,page='subgroups'){
    challenge=null;
    G=group;notation=style;gens=initial;undo=[];
    const playing=page!=='subgroups';
    const title=page==='triple'?'Find a minimal set of size 3':playing?page==='find'?'Find generators':'Find all minimal generating sets':'Generating sets and subgroups';
    root.innerHTML=shapeTitle(G,page,title,playing?page==='find'?'Choose symmetries that generate exactly the subgroup outlined in blue.':'A minimal set generates the group and stops doing so if you remove any one move.':'Select moves or click the axes. Follow the edges from home to see what you can reach.')+
      (playing?'<section class="panel" id="challenge"></section>':hint(tasks[G.name]))+`<div class="sub-layout">
      <section class="panel" id="generator-panel">
        <div class="sub-head"><h3>Choose generators</h3>
          <div><button data-undo>${icon('undo',15)}Undo</button><button data-clear>${icon('reset',15)}Clear</button></div>
        </div>
        <div class="sub-body">
          <div id="axis-reference"></div>
          <div class="sub-options">${pick('Generation mode',[['instant','Instant'],['steps','Step by step']],stepping?'steps':'instant')}
          <button class="learn" data-how aria-label="How generation works">${icon('help',18)}</button></div>
          <div id="generator-grid" data-count="${G.n}" style="--columns:${G.n}" role="group" aria-label="Generators">
            ${G.elements.map(a=>`<button data-pick="${a}" aria-label="${letters(word(a))}" ${a?'':'aria-disabled="true" title="The identity is always reached"'}>
              ${Draw.mini(G,a)}${m(a)}${icon('check',12)}</button>`).join('')}
          </div>
          <div class="sub-key"><span>Selected</span><span>Generated</span><span>Not reached</span></div>
          <div class="generated-summary" aria-live="polite"></div>
          <div id="growth"></div>
          <button data-redundancy>Can I remove a generator? ${icon('chevron',15)}</button>
          <div id="removal" role="status"></div>
        </div>
      </section>
      <section id="live-panel" class="panel">
        <div class="sub-head"><h3>Cayley graph</h3><div>
          <button data-zoom-live aria-label="Enlarge Cayley graph" title="Enlarge Cayley graph">${icon('expand')}</button></div>
        </div>
        <div id="live-graph"></div>
        <div id="derivation"></div>
        <nav class="sub-links"><button id="show-generated-graph" data-zoom-live aria-haspopup="dialog">${icon('graph',16)}Enlarge graph</button>
          <button id="show-generated-table" data-preview-table aria-haspopup="dialog">${icon('grid',16)}View Cayley table</button>
          <button data-open-generated>Open in explorer →</button></nav>
      </section>
      <section id="lat-panel" class="panel">
        <div class="sub-head"><h3>Subgroup lattice</h3><button class="learn" data-about-lattice aria-label="How to read the lattice">${icon('help',17)}</button>
          <div><label class="check"><input type="checkbox" id="geometry" ${geometry?'checked':''}>Geometry</label>
          <button data-zoom-lattice aria-label="Enlarge lattice" title="Enlarge lattice">${icon('expand')}</button></div>
        </div>
        <div class="lat-window"></div>
        <div class="lat-key"><span>Generated subgroup</span>${playing?'<span class="target-key">Target</span>':''}<span>Contained subgroup</span></div>
      </section></div>${playing?'<section class="panel lesson-body" id="progress"></section>':''}`;
    if(page==='triple')root.querySelector('.gallery-top nav').innerHTML='<a href="#Hex">'+Draw.shapeIcon(6)+' Hex</a><a href="#minimal/Hex">Find all minimal sets →</a>';
    root.querySelector('.lat-window').innerHTML=latticeDrawing(G,notation,geometry,playing);
    root.querySelector('#axis-reference').innerHTML=Draw.stage(G,{gens,axes:true,current:0,notation},true);
    if(playing){
      stepping=false;
      root.querySelectorAll('.sub-options [data-choice]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.choice==='instant'));
      challenge=startChallenge(ui,G,page,notation,()=>{undo=[];choose([],false)});
    }
    connect();
    refresh();
  }
  function refresh(){
    ({subgroup:H,routes}=G.generated(gens));
    waves=Math.max(...[...routes.values()].map(p=>p.length));
    step=stepping?0:waves+1;
    redundant=null;
    panel().querySelector('[data-undo]').disabled=!undo.length;
    panel().querySelector('[data-clear]').disabled=!gens.length;
    panel().querySelector('[data-redundancy]').disabled=!gens.length;
    paint();
    challenge?.update(gens);
  }
  function choose(next,record=true){
    if(record)undo.push(gens);
    gens=next;
    if(!challenge)window.history.replaceState(window.history.state,'','#subgroups/'+G.name+(gens.length?'/'+gens.join(','):''));
    refresh();
  }
  function lightLattice(subgroup){
    for(const el of root.querySelectorAll('[data-h]')){
      const h=G.subgroups[+el.dataset.h];
      el.classList.toggle('within',G.contains(subgroup,h));
      el.classList.toggle('preview',subgroup!==H&&subgroup===h);
      el.classList.toggle('generated-node',h===H);
      if(!challenge)el.setAttribute('aria-pressed',h===H);
    }
    for(const el of root.querySelectorAll('[data-under]'))el.classList.toggle('within',G.contains(subgroup,G.subgroups[+el.dataset.under]));
  }
  function lightBoard(preview){
    for(const b of panel().querySelectorAll('[data-pick]')){
      const a=+b.dataset.pick,chosen=gens.includes(a);
      const reached=preview?preview.members.includes(a):routes.has(a)&&routes.get(a).length<=step;
      b.classList.toggle('reached',reached);
      b.classList.toggle('fresh',!preview&&stepping&&step>0&&routes.get(a)?.length===step);
      b.classList.toggle('removable',!preview&&!!redundant?.includes(a));
      b.classList.toggle('selected',!preview&&chosen);
      b.setAttribute('aria-pressed',chosen);
      const status=chosen?'selected':reached?'generated':'not reached';
      b.setAttribute('aria-label',letters(word(a))+', '+status);
    }
  }
  function liveGraph(preview){
    const moves=preview?preview.gens:gens;
    const paths=preview?G.paths(moves):routes;
    const seen=a=>paths.has(a)&&(preview||!stepping||paths.get(a).length<=step);
    for(const axis of root.querySelectorAll('[data-axis-pick]')){
      const active=moves.includes(+axis.dataset.axisPick);
      axis.classList.toggle('main-axis',active);
      axis.setAttribute('aria-pressed',active);
    }
    const graph=root.querySelector('#live-graph');
    const legend=moves.length?generatorLabel(G,moves,notation):'Choose a move to add its edges.';
    graph.innerHTML=Atlas.svg(G,moves,{fixed:true,notation})+
      `<div class="atlas-keys">${legend}</div>`;
    for(const node of graph.querySelectorAll('[data-vertex]')){
      const a=+node.dataset.vertex;
      node.classList.toggle('away',!seen(a));
      node.classList.toggle('new-step',!!(!preview&&stepping&&step&&paths.get(a)?.length===step));
    }
    for(const edge of graph.querySelectorAll('[data-link]')){
      const [a,b]=edge.dataset.link.split(' ').map(Number);
      edge.classList.toggle('remote',!seen(a)||!seen(b));
    }
  }
  function derivation(a){
    const diagram=root.querySelector('#live-graph');
    diagram.querySelectorAll('.on-route').forEach(el=>el.classList.remove('on-route'));
    for(const node of root.querySelectorAll('#live-graph [data-vertex]')){
      node.classList.toggle('is-tracked',+node.dataset.vertex===a);
    }
    for(const axis of root.querySelectorAll('[data-axis-pick]'))axis.classList.toggle('linked',+axis.dataset.axisPick===a);
    const box=root.querySelector('#derivation');
    if(a===undefined){
      box.innerHTML='Point to a move to trace a shortest path from home.';
      return;
    }
    const path=routes.get(a);
    if(!path){box.innerHTML='<div>'+m(a)+' is out of reach with these generators.</div>';return}
    if(!path.length){box.innerHTML='<div>'+m(0)+' is the identity. You start here without making a move.</div>';return}
    if(stepping&&path.length>step){box.innerHTML='<div>'+m(a)+' first appears at step '+path.length+'.</div>';return}
    const factors=G.rtl?[...path].reverse():path;
    let state=0;
    const frames=[Draw.mini(G,0),...path.map(g=>{
      const from=state;
      state=G.mul(state,g);
      // Involutions have just one SVG edge, shared by both directions.
      const ends=G.order(g)===2&&from>state?[state,from]:[from,state];
      diagram.querySelector('[data-link="'+ends.join(' ')+' '+g+'"]').classList.add('on-route');
      return `<span>${m(g)}<br>→</span>${Draw.mini(G,state)}`;
    })];
    box.innerHTML=`<div class="word-result">${m(a)} ${path.length===1?'is a selected generator.':' = '+factors.map(m).join(' · ')} </div>
      <div class="word-film">${frames.join('')}</div>`;
  }
  function paint(preview){
    const el=panel();
    lightBoard(preview);lightLattice(preview||H);liveGraph(preview);
    const size=preview?.members.length??routes.size;
    el.querySelector('.generated-summary').innerHTML=`<span>${preview?'Preview ':' '}${groupLabel(preview?preview.gens:gens)}</span>
      <strong>${size} of ${G.size} elements</strong>`;
    const growth=el.querySelector('#growth');
    growth.hidden=!stepping;
    if(stepping){
      const found=G.elements.filter(a=>routes.get(a)?.length<=step);
      const added=found.filter(a=>routes.get(a).length===step);
      growth.innerHTML=`<div class="step-tools">
        <button data-back-step ${step===0?'disabled':''} aria-label="Previous step">←</button>
        <strong aria-live="polite">Step ${step} · ${found.length} reached</strong>
        <button data-next-step ${step>waves?'disabled':''}>Next step →</button></div>
        <div>${step===0?'Start with the identity '+m(0)+'.':!added.length?'No new moves. The subgroup is complete.':'New at this step &nbsp;'+added.map(m).join(',  ')}</div>`;
    }
    if(preview)root.querySelector('#derivation').innerHTML='<div>Members &nbsp; '+preview.members.map(m).join(',  ')+'</div>';
    else derivation();
    el.querySelector('[data-redundancy]').setAttribute('aria-expanded',!!redundant);
    el.querySelector('#removal').innerHTML=!redundant?'':redundant.length?
      'Remove any one of these and you still get the same subgroup. '+redundant.map(m).join(',  '):
      'Every selected move is needed. Removing any one makes the subgroup smaller.';
  }
  function latticeEvents(host,zoom){
    if(challenge)return;
    const node=e=>e.target.closest('[data-h]');
    const pickNode=el=>{
      if(zoom)dialog.close();
      choose([...G.subgroups[+el.dataset.h].gens]);
    };
    host.addEventListener('click',e=>{if(node(e))pickNode(node(e))});
    host.addEventListener('keydown',e=>{
      if(node(e)&&['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();pickNode(node(e))}
    });
    if(zoom)return;
    for(const event of ['pointerover','pointerout','focusin','focusout'])host.addEventListener(event,e=>{
      const el=node(e);
      if(!el||el.contains(e.relatedTarget)||e.pointerType==='touch')return;
      paint(['pointerover','focusin'].includes(event)?G.subgroups[+el.dataset.h]:null);
    });
  }
  function connect(){
    const win=root.querySelector('.lat-window');
    latticeEvents(win,false);
    const grid=root.querySelector('.sub-layout');
    for(const event of ['pointerover','pointerout','focusin','focusout'])grid.addEventListener(event,e=>{
      const b=e.target.closest('[data-pick],[data-axis-pick],[data-vertex]');
      if(!b||b.contains(e.relatedTarget))return;
      derivation(event==='pointerover'||event==='focusin'?+(b.dataset.pick??b.dataset.axisPick??b.dataset.vertex):undefined);
    });
    root.querySelector('#geometry').onchange=e=>{
      geometry=e.target.checked;
      win.innerHTML=latticeDrawing(G,notation,geometry,!!challenge);
      lightLattice(H);challenge?.update(gens);
    };
  }
  root.addEventListener('click',e=>{
    const target=e.target.closest('[data-axis-pick],#live-graph [data-vertex]');
    if(target&&panel()){
      const a=target.dataset.axisPick??target.dataset.vertex;
      panel().querySelector('[data-pick="'+a+'"]').click();
      return;
    }
    const button=e.target.closest('button');
    if(!button||!panel())return;
    const d=button.dataset;
    if(d.pick!==undefined){
      const a=+d.pick;
      if(a)choose(gens.includes(a)?gens.filter(g=>g!==a):[...gens,a]);
      derivation(a);
    }else if(d.clear!==undefined)choose([]);
    else if(d.undo!==undefined)choose(undo.pop(),false);
    else if(d.choice){
      stepping=d.choice==='steps';
      for(const b of button.parentNode.children)b.setAttribute('aria-pressed',b===button);
      step=stepping?0:waves+1;paint();
    }else if(d.backStep!==undefined||d.nextStep!==undefined){
      step+=d.nextStep!==undefined?1:-1;paint();
      const next=panel().querySelector('[data-next-step]'),prev=panel().querySelector('[data-back-step]');
      (prev.disabled||!next.disabled&&d.nextStep!==undefined?next:prev).focus({preventScroll:true});
    }else if(d.redundancy!==undefined){
      redundant=redundant?null:gens.filter(a=>G.paths(gens.filter(g=>g!==a)).size===routes.size);
      paint();
    }else if(d.openGenerated!==undefined)openGenerators(G,gens);
    else if(d.aboutLattice!==undefined)modal('How to read the lattice',`<p>Each node is a subgroup. Its <b>index</b> on the left counts its cosets. The number on the right is its <b>order</b>, the number of elements it contains.</p>
      <p>Follow lines upward to find larger subgroups that contain it. A line skips no intermediate subgroup. At the bottom is the identity alone. At the top is the whole group.</p>
      <p>Gold marks the subgroup generated by your choices. Green shows the smaller subgroups it contains. ${challenge?'A dashed blue outline marks the target. A question mark hides its generators until you solve it.':'Select any node to try a set of generators for it.'}</p>`);
    else if(d.how!==undefined)modal('How generation works',`<p>The selected moves are your <b>generators</b>. You can use them as often as you like, in any order. All the moves you can make this way form a <b>subgroup</b>.</p>
      <p>Start at the identity. At each step, try one more generator from every move you just reached. When there is nothing new, you have found the whole subgroup.</p>
      <p>Gold on the lattice shows the final subgroup even as you work through the steps. Read products ${G.rtl?'right to left':'left to right'}.</p>`);
    else if(d.previewTable!==undefined)previewTable(G,notation,H);
    else if(d.zoomLive!==undefined){
      modal('Cayley graph · '+G.name,'<div class="live-zoom">'+root.querySelector('#live-graph').innerHTML+'</div>','graph-zoom');
    }
    else if(d.zoomLattice!==undefined){
      modal('Subgroup lattice · '+G.name,`<div class="lat-window">${root.querySelector('.lat-window').innerHTML}</div><p>${challenge?'The dashed outline marks your target.':'Select a node to use its generators.'}</p>`,'lat-zoom');
      latticeEvents(dialog.querySelector('.lat-window'),true);
    }
  });
  return {show};
}
