(()=>{
  'use strict';
  // Use the same fixed content as the example chooser.
  const exampleNote=document.getElementById('va-example');
  function showExample(title,description){
    exampleNote.hidden=!title;
    exampleNote.firstElementChild.innerHTML=title?'<strong>'+title+'</strong> '+description:'';
  }
  exampleNote.querySelector('button').addEventListener('click',event=>{
    event.stopPropagation();
    showExample();
  });
  const $ = sel=>document.querySelector(sel);
  const {math,letters,color}=Draw;
  const icons={
    gallery:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
    collapse:'<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
    bulb:'<path d="M9 18h6m-5 3h4M8 15a5 5 0 0 0-1.5-3 7 7 0 1 1 11 0 5 5 0 0 0-1.5 3Z"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.4 9.3a2.6 2.6 0 1 1 4.2 2.1Q12 12.4 12 14M12 17h.01"/>',
    home:'<path d="m3 10 9-7 9 7v10h-6v-7H9v7H3Z"/>',
    graph:'<path d="m6 15 5-9m2 0 5 9M8 18h8"/><circle cx="12" cy="5" r="2.7"/><circle cx="5" cy="18" r="2.7"/><circle cx="19" cy="18" r="2.7"/>',
    grid:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    sliders:'<path d="M3 7h4m5 0h9M3 17h10m5 0h3"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
    chevron:'<path d="m6 9 6 6 6-6"/>',
    undo:'<path d="M4 5v7h7M4 12a8 8 0 1 1 2.8 7"/>',
    play:'<path d="M6 4.5a1 1 0 0 1 1.5-.85L20 11.2a1 1 0 0 1 0 1.6L7.5 20.35A1 1 0 0 1 6 19.5Z"/>',
    compare:'<path d="M5 18v-6q0-6 6-6h9m-3-3 3 3-3 3M5 11q0 6 6 6h9m-3-3 3 3-3 3"/><circle cx="5" cy="19" r="2" fill="white"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    edit:'<path d="m4 15 12-12 5 5-12 12-6 1ZM14 5l5 5"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>',
    inverse:'<path d="M3 8h18m-5-5 5 5-5 5M21 16H3m5 5-5-5 5-5"/>'
  };
  const icon=(id,size=18)=>`<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id]}</svg>`;
  document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon,el.dataset.icon==='help'?21:el.dataset.icon==='chevron'?15:18));
  const dialog=$('#dialog'), canvas=$('#canvas'), tableCanvas=$('#table-canvas'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let G,S, morphFrame, queue=[],running=false, version=0;
  const hasGraph=()=>S.view!=='table', hasTable=()=>S.view!=='graph';
  const tableHint=()=>G.rtl?'Choose a cell to play the column move, then the row move.':'Choose a cell to play the row move, then the column move.';
  const word=a=>G.word(a,S.notation);
  const m=a=>math(word(a)), label=a=>letters(word(a));
  const active=()=>S.gens.filter(g=>!S.off.has(g));
  const announce=s=>$('#live').textContent=s;
  const pressed=b=>`aria-pressed="${!!b}"`;
  const colorStyle=a=>'--c:'+color(G,a);
  const setOf=(gens,notation=S.notation)=>'<span class="math">⟨'+gens.map(a=>`<span style="color:${color(G,a)}">${math(G.word(a,notation))}</span>`).join(', ')+'⟩</span>';
  const describe=a=>G.rect?['Identity','Half-turn','Horizontal flip','Vertical flip'][a]:
    !a?'Identity':a<G.n?'Rotate '+(Number((360*a/G.n).toFixed(2)))+'°':a===G.n?'Flip left to right':'Reflect across '+label(a);
  const shapes=[2,3,4,5,6,7,8].map(n=>makeGroup(n));
  function selectShape(n,rtl=S?.rtl) {
    stop();
    const prev=S;
    G=makeGroup(n,rtl);
    S={view:prev?.view||'both',nodes:prev?.nodes||'both',tablePics:prev?.tablePics||false,axes:prev?.axes??true,
       rtl:G.rtl,steps:prev?.steps??false,current:0,moves:[],walk:[],saved:null,side:G.rtl?'left':'right',group:-1,cluster:null};
    const st=G.rect || prev?.preset==='st' && !prev.rect;
    S.rect=G.rect;
    S.preset=st?'st':'rf';
    S.notation=st&&!G.rect?'st':G.rtl?'fr':'rf';
    S.gens=G[S.preset]; S.off=new Set();
    render();
  }
  function toolbar() {
    $('#graph-gallery').href='#graphs';
    $('#table-gallery').href='#gallery/'+G.name;
    $('#shapes').innerHTML=shapes.map(g=>{
      const n=g.n;
      return `<button data-n="${n}" ${pressed(n===G.n)} title="${g.shape}${n===2?' · Klein four-group':''}">${Draw.shapeIcon(n)}${g.name}</button>`;
    }).join('');
    const presets=G.rect?[['st',setOf(G.st),'Two flips'],['all',setOf([...G.st,1]),'Two flips and a half-turn']]:
      [['rf',setOf(G.rf,'rf'),'Rotation and reflection'],['st',setOf(G.st,'st'),'Two reflections']];
    $('#presets').innerHTML=presets.map(([k,title,hint])=>`<button data-preset="${k}" ${pressed(S.preset===k)} title="${hint}">${title}</button>`).join('')+
      `<button data-action="custom" ${pressed(S.preset==='custom')} title="Choose your own generators">${icon('edit',15)}Custom</button>`;
    $('#shape-name').innerHTML=G.shape+`<span>${G.rect?'Klein four-group':G.size+' symmetries'}</span>`;
    $('#reading').title='How to read products · '+(G.rtl?'Right-to-left':'Left-to-right');
    const visibility=$('#visibility');
    visibility.innerHTML=!hasGraph()?icon('graph')+'Show graph':icon('grid')+(hasTable()?'Hide table':'Show table');
    visibility.setAttribute('aria-controls',hasGraph()?'extra':'view');
    visibility.setAttribute('aria-expanded',S.view==='both');
    for(const el of document.querySelectorAll('[data-motion]')) el.setAttribute('aria-pressed',(el.dataset.motion==='steps')===S.steps);
  }
  function renderBoard() {
    const board=$('#board'), n=G.n;
    board.style.setProperty('--n',n);
    board.classList.toggle('long-words',S.notation==='st'&&n>=6);
    board.innerHTML=G.elements.map(a=>{
      const w=word(a), len=letters(w).length;
      return `<button class="move ${S.gens.includes(a)?'generator':''}" data-move="${a}" title="${label(a)} · ${describe(a)}" style="${colorStyle(a)};--len:${len}">${m(a)}</button>`;
    }).join('');
  }
  function updateState() {
    $('#state').innerHTML=(S.current?'Current':icon('home',14)+'Home')+m(S.current);
    $('#board').querySelectorAll('[data-move]').forEach(b=>{
      const a=+b.dataset.move;
      b.setAttribute('aria-current',a===S.current);
      b.classList.toggle('muted',S.off.has(a));
    });
    $('#stage').querySelectorAll('.axis,.turn').forEach(a=>a.classList.toggle('muted',S.off.has(+a.dataset.move)));
  }
  function equation(moves,current,pending=false) {
    if(!moves.length) return m(0);
    return (G.rtl?moves.slice().reverse():moves).map(({g,w})=>`<span style="color:${g?Draw.textColor(G,g):'inherit'}">${math(w)}</span>`).join('<span class="times">·</span>')+
      (pending||moves.length===1&&moves[0].w===word(current)?'':'<span class="equals">=</span>'+m(current));
  }
  function inversePrompt(){
    const el=$('#inverse'), active=!!S.challenge;
    el.hidden=!active;
    $('[data-action="inverse"]').setAttribute('aria-pressed',active);
    for(const b of document.querySelectorAll('.move')) b.classList.remove('answer');
    if(!active){el.innerHTML='';return}
    const {start,show,guess}=S.challenge, inv=G.inverse(start);
    const solved=guess===inv;
    const move=solved||show?inv:guess;
    if(show&&!solved)$('#board [data-move="'+inv+'"]').classList.add('answer');
    const question='Which move takes '+m(start)+' home?';
    const feedback=solved?'That’s right! '+(start===inv?m(start)+' is its own inverse.':'You’re home.'):
      show?'Choose '+m(inv)+' to return home.':guess!=null?'You would reach '+m(G.mul(start,guess))+'. Try again.':question;
    const factor=move==null?'<b>?</b>':m(move);
    const product=G.rtl?[factor,m(start)]:[m(start),factor];
    const result=move==null?0:G.mul(start,move);
    const message=feedback+'<span class="inverse-equation">'+product.join(' · ')+' = '+m(result)+'</span>';
    el.innerHTML=`<span role="status">${message}</span>${!show&&!solved?'<button data-action="reveal">Show me</button>':''}
      <button data-action="inverse" aria-label="Close inverse prompt">${icon('close',15)}</button>`;
  }
  function history() {
    inversePrompt();
    let html='';
    if(S.saved) {
      const row=(title,{moves,current})=>`<div class="path-row"><b>${title}</b>${title==='A'?'<button data-action="swap" title="Swap paths A and B" aria-label="Swap paths A and B">'+icon('inverse',15)+'</button>':''}<div class="formula">${equation(moves,current,running&&moves===S.moves)}</div>${Draw.mini(G,current)}</div>`;
      html=row('A',S.saved)+row('B',S)+`<p class="verdict">${running?'Following path B…':!S.moves.length?'Choose moves for path B.':S.current===S.saved.current?'Same final configuration':'Different final configurations'}</p>`;
    } else {
      html=`<div class="moves"><span>Your moves</span><div class="formula">${S.moves.length?equation(S.moves,S.current,running):'<span class="prompt">Choose a move to begin</span>'}</div></div>`;
    }
    $('#calculation').innerHTML=html;
    document.querySelectorAll('.formula').forEach(f=>f.scrollLeft=f.scrollWidth);
    for(const action of ['undo','inverse','replay','compare']) {
      const btn=$('.actions [data-action="'+action+'"]');
      btn.disabled=!S.moves.length && !(action==='compare'&&S.saved) && !running;
      if(action==='inverse')btn.disabled=running;
      if(action==='compare') {
        btn.innerHTML=S.saved?icon('close',16)+'End comparison':icon('compare',17)+'Compare paths';
        btn.title=S.saved?'Keep the current path':'Save your path and start a second one';
      }
    }
  }
  function legend() {
    const count=S.routes.size;
    const keys=S.gens.map(g=>{
      const on=!S.off.has(g);
      let description=G.rect?describe(g):S.preset==='custom'?'':g===1?describe(g):'Flip';
      if(S.preset==='st'&&!G.rect) description=g===G.n?'Flip (f)':'Flip (fr)';
      const symbol=S.preset==='custom'?m(g):math(G.word(g,S.preset));
      return `<button class="key" style="${colorStyle(g)}" data-toggle="${g}" ${pressed(on)} title="${on?'Turn off ':'Turn on '}${label(g)}">
        <svg width="28" height="14" viewBox="0 0 28 14" aria-hidden="true"><path d="M1 7H${G.order(g)>2?23:27}" stroke="currentColor" stroke-width="3"/>${G.order(g)>2?'<path d="m18 2 10 5-10 5Z" fill="currentColor"/>':''}</svg>${symbol}
        ${description?`<span class="key-text">${description}</span>`:''}</button>`;
    }).join('');
    $('.table-hint').textContent=tableHint();
    $('#legend').innerHTML=
      `<div class="keys">${keys||'<span>Choose generators with Custom</span>'}</div>
      <span class="count ${count===G.size?'':'partial'}" title="Configurations reachable from home using the active generators"><strong>${count}</strong> of ${G.size} reachable</span>`;
  }
  AnimationExport.bind($('.history .actions'));
  function showGraph(anim=false) {
    cancelAnimationFrame(morphFrame);
    const previous=anim && !reduced.matches?Array.from(canvas.querySelectorAll('.node'),el=>{
      const t=el.transform.baseVal.getItem(0).matrix;
      return {x:t.e,y:t.f,r:+el.querySelector('.hit').getAttribute('r')-2};
    }):[];
    const next=Draw.layout(G,S,canvas.clientWidth/Math.max(1,canvas.clientHeight));
    canvas.innerHTML=Draw.graph(G,S,next);
    if(previous.length!==G.size) return;
    // Keep each numbered configuration intact while it changes rings.
    // Keep the fixed edges hidden until the numbered nodes reach their endpoints.
    const nodes=canvas.querySelectorAll('.node');
    const overlays=canvas.querySelectorAll('.links,.node-label');
    const start=performance.now();
    function frame(now) {
      const t=Math.max(0,Math.min(1,(now-start)/570));
      const u=(1-Math.cos(Math.min(1,t/.8)*Math.PI))/2;
      nodes.forEach((el,i)=>{
        const p=previous[i],q=next.nodes[i],x=q.x*u+p.x*(1-u),y=q.y*u+p.y*(1-u);
        el.setAttribute('transform',`translate(${x} ${y}) scale(${u+(1-u)*p.r/q.r})`);
      });
      overlays.forEach(el=>el.setAttribute('opacity',Math.max(0,5*t-4)));
      if(t<1)morphFrame=requestAnimationFrame(frame);
    }
    frame(start);
    AnimationExport.watch('Change generators · '+G.name,()=>AnimationExport.snapshot(canvas.querySelectorAll(':scope > svg')),630);
  }
  function arrange() {
    const bar=$('#arrange');
    bar.hidden=!hasTable()&&!S.cluster;
    if(bar.hidden)return;
    const subgroup=({gens,members})=>!gens.length?'C₁':members.length===G.size?'G':'⟨'+gens.map(label).join(', ')+'⟩';
    const options=G.subgroups.map((h,i)=>`<option value="${i}" ${i===S.group?'selected':''}>${subgroup(h)} · ${h.members.length} element${h.members.length===1?'':'s'}${i===0&&!G.rect?' (rotations)':''}</option>`).join('');
    bar.innerHTML=`<label>Arrange by subgroup <select id="subgroup"><option value="-1">None</option>${options}</select></label>
      ${S.cluster?`<span class="coset-picker"><select id="side" aria-label="Coset arrangement"><option value="right" ${S.side==='right'?'selected':''}>Left cosets (gH)</option><option value="left" ${S.side==='left'?'selected':''}>Right cosets (Hg)</option></select><button data-action="cosets" aria-label="What is a coset?" title="What is a coset?">${icon('help',16)}</button></span>`:''}
      ${S.cluster&&hasTable()?`<label class="check"><input type="checkbox" id="by-element" ${S.byElement?'checked':''}>Color by element</label>`:''}
      ${hasTable()?`<label class="check"><input type="checkbox" id="table-pics" ${S.tablePics?'checked':''}>Pictures</label>`:''}`;
  }
  function showTable() {
    const order=S.cluster?.order||G.elements, k=S.cluster?.blocks[0].length||G.size;
    const ground=a=>Draw.tableColor(a,S.cluster,S.byElement);
    const band=(a,b)=>`style="--band:${ground(a)}" class="${b%k===0&&b?'block':''}"`;
    const content=a=>S.tablePics?Draw.mini(G,a):m(a);
    const headings=order.map((a,i)=>`<th data-b="${a}" scope="col" ${band(a,i)}>${content(a)}</th>`).join('');
    const rows=order.map((a,i)=>{
      const cells=order.map((b,j)=>{
        const c=G.times(a,b);
        return `<td ${band(c,j)}><button data-pair="${a} ${b}" aria-label="${label(G.rtl?b:a)} then ${label(G.rtl?a:b)} gives ${label(c)}" title="${label(a)} · ${label(b)} = ${label(c)}">${content(c)}</button></td>`;
      }).join('');
      return `<tr data-a="${a}" class="${i%k===0&&i?'block':''}"><th scope="row" ${band(a,0)}>${content(a)}</th>${cells}</tr>`;
    }).join('');
    const length=S.notation==='st'?G.n:3;
    const minCell=S.tablePics?37:Math.max(32,length*4.7+3);
    tableCanvas.innerHTML=`<div class="scroll"><table style="--size:${G.size+1};--min:${minCell}px;--limit:${Math.min(24,Math.floor((minCell-3)*2.3/length))}px" aria-label="${G.name} Cayley table"><thead><tr><th>·</th>${headings}</tr></thead><tbody>${rows}</tbody></table></div>`;
    markRow();
  }
  function markRow() {
    const col=tableCanvas.querySelector('th[data-b="'+S.current+'"]').cellIndex;
    for(const row of tableCanvas.querySelectorAll('tr')){
      row.classList.toggle('current',!G.rtl&&+row.dataset.a===S.current);
      row.querySelector('.current-col')?.classList.remove('current-col');
      if(G.rtl)row.cells[col].classList.add('current-col');
    }
  }
  function render(anim=false) {
    S.routes=G.paths(active());
    S.cluster=S.group<0?null:G.clusters(G.subgroups[S.group].members,S.side);
    toolbar(); renderBoard();
    $('#stage').innerHTML=Draw.stage(G,S);
    history();updateState();arrange();legend();
    const triple=S.view==='both';
    $('.workspace').classList.toggle('triple',triple);
    document.body.classList.toggle('wide',triple);
    $('#view').hidden=!hasGraph();
    $('#extra').hidden=!hasTable();
    const settingsHost=hasGraph()?$('#view'):$('#extra');
    settingsHost.querySelector('.view-actions').prepend($('.settings'));
    const barHost=hasTable()?$('#extra'):$('#view');
    barHost.querySelector('.view-head').after($('#arrange'));
    if(hasGraph())showGraph(anim);else canvas.replaceChildren();
    if(hasTable())showTable();else tableCanvas.replaceChildren();
  }
  function update() {
    updateState();
    if(hasGraph()) showGraph();
    if(hasTable()) markRow();
    announce('Current configuration '+label(S.current));
  }
  // A switchboard press is one undoable move even when it has several frames
  // on the graph. Each move keeps the spelling used when it was entered.
  function makeMove(g,direct=false) {
    let parts=G.spelling(g,S.notation);
    if(direct||!S.steps||!parts.length||(S.preset==='custom'&&active().includes(g))) parts=[g];
    return {g,w:word(g),parts};
  }
  function pulse(g,on) {
    document.querySelectorAll('[data-move="'+g+'"]').forEach(el=>el.classList.toggle('playing',on));
  }
  function animate(g,id,continuing) {
    const figure=$('#figure'), radius=+figure.dataset.radius;
    const duration=reduced.matches?0:!g?240:g<G.n?Math.min(1250,400+145*(g-1)):575;
    const initial=S.current;
    pulse(g,true);
    return new Promise(resolve=>{
      const start=performance.now();
      function frame(now) {
        if(version!==id) return resolve();
        const t=duration?Math.min(1,(now-start)/duration):1;
        const u=.5-.5*Math.cos(t*Math.PI);
        figure.innerHTML=Draw.polygon(G,initial,radius,{move:g,t:u});
        if(t<1)return requestAnimationFrame(frame);
        S.current=G.mul(initial,g);
        S.walk.push(g);
        pulse(g,false);
        update();
        resolve();
      }
      frame(start);
      if(duration)AnimationExport.watch('Polygon motion · '+G.name,()=>AnimationExport.snapshot(
        document.querySelectorAll('#stage > svg,#canvas > svg')),duration+130,continuing);
    });
  }
  async function play(items) {
    queue.push(...items);
    if(running)return;
    const id=version;
    running=true;
    let continuing=false;
    while(queue.length) {
      const item=queue.shift();
      S.moves.push(item);
      history();
      for(const g of item.parts) {
        await animate(g,id,continuing);continuing=true;
        if(id!==version)return;
      }
      history();
    }
    running=false;
    history();
  }
  function stop() {
    ++version;
    queue=[];running=false;
    cancelAnimationFrame(morphFrame);
    if(!S)return;
    S.walk=S.moves.flatMap(m=>m.parts);
    S.current=G.product(S.walk);
  }
  function reset(moves=[]) {
    stop();
    S.challenge=null;
    S.moves=moves;
    S.walk=moves.flatMap(m=>m.parts);
    S.current=G.product(S.walk);
    $('#stage').innerHTML=Draw.stage(G,S);
    update();history();
  }
  function applyMove(g,direct){
    if(S.challenge && S.challenge.guess!==G.inverse(S.challenge.start)){
      S.challenge.guess=g;
      if(g!==G.inverse(S.challenge.start)){inversePrompt();return}
    }else S.challenge=null;
    play([makeMove(g,direct)]);
  }
  function follow(target) {
    if(running)return;
    const path=S.routes.get(G.mul(G.inverse(S.current),target));
    if(!path) {
      announce('There is no path to this configuration using the active generators.');
      $('#legend .count').animate([{background:'#ffe2a9'},{background:'transparent'}],{duration:1000});
      return;
    }
    S.challenge=null;
    play(path.map(g=>makeMove(g,true)));
  }
  function choosePreset(preset,custom) {
    stop();
    const old=S.preset;
    S.preset=preset;
    S.gens=custom || (preset==='all'?[...G.st,1]:G[preset]);
    S.off=new Set();
    if(!G.rect && preset!=='custom') S.notation=preset==='rf'&&G.rtl?'fr':preset;
    render(!G.rect && (old!==preset || preset==='custom'));
  }

  function modal(title,html,kind='') {
    if(running){stop();render()}
    dialog.scrollTop=0;
    dialog.className=kind;
    dialog.innerHTML=`<div class="dialog-head"><h2 id="dialog-title">${title}</h2><button autofocus aria-label="Close" data-action="close">${icon('close',20)}</button></div>${html}`;
    dialog.showModal();
  }
  function choices(name,options,selected) {
    return `<div class="choices">${options.map(([key,title,detail])=>`<button data-option="${name}" data-value="${key}" ${pressed(selected===key)}><span>${title}${detail?`<small>${detail}</small>`:''}</span>${icon('check')}</button>`).join('')}</div>`;
  }
  function display() {
    modal('Display',`
      ${hasGraph()?'<h3>Graph nodes</h3>'+choices('nodes',[['both','Polygons with element labels'],['pictures','Polygons only'],['dots','Element labels only']],S.nodes):''}
      ${G.rect?'':'<h3>Element labels</h3>'+choices('notation',[['rf',math('r')+'<sup><i>i</i></sup>'+math('f')+'<sup><i>j</i></sup> &ensp; Rotation on the left'],['fr',math('f')+'<sup><i>j</i></sup>'+math('r')+'<sup><i>i</i></sup> &ensp; Reflection on the left'],['st','Labels using '+math('s')+' and '+math('t')]],S.notation)}
      <label class="check"><input id="axes" type="checkbox" ${S.axes?'checked':''}>Show reflection axes</label>
      <p>Read products ${G.rtl?'right to left':'left to right'}. Changing labels keeps the same motions.</p>
      <button class="primary" data-action="close">Done</button>`,'options');
  }
  function readingOptions(){
    const [a,b]=G.rect?G.st:G.rf;
    const glyph=x=>`<span style="color:${color(G,x)}">${math(G.word(x))}</span>`;
    const word=glyph(a)+glyph(b);
    const row=rtl=>{
      const [first,second]=rtl?[b,a]:[a,b];
      const caption=G.rect?(rtl?'Flip top to bottom, then left to right.':'Flip left to right, then top to bottom.'):
        rtl?'Flip first, then rotate.':'Rotate first, then flip.';
      const arrow=g=>`<span class="step-arrow" style="color:${color(G,g)}">${glyph(g)}<span>⟶</span></span>`;
      return `<button class="reading-choice" data-reading="${rtl?'rtl':'ltr'}" ${pressed(G.rtl===rtl)}>
        <span class="rule-name">${rtl?'Right-to-left (standard function composition)':'Left-to-right (Visual Algebra default)'}${G.rtl===rtl?icon('check',17):''}</span>
        <span class="rule-note">${rtl?'This is how functions are usually composed. In '+math(G.rect?'h(v(x))':'r(f(x))')+', apply '+glyph(b)+' first.':'This is the convention used in the Visual Algebra book and videos.'}</span>
        <span>${caption}</span>
        <span class="example">${Draw.mini(G,0)}${arrow(first)}${Draw.mini(G,first)}${arrow(second)}${Draw.mini(G,G.mul(first,second))}</span>
        <span class="rule-table">In the table, do the ${rtl?'column':'row'} move first.</span>
      </button>`;
    };
    modal('Reading order',`
      <p>Start at home. Which move comes first in <strong class="sample-word">${word}</strong>?</p>
      <div class="reading-options">${row(false)}${row(true)}</div>
      <p>${G.rect?'Both orders give the same half-turn. Try the triangle to see why the order can matter.':
      'Watch vertex 1. Changing the order of the moves changes where it ends up.'}</p>
      <p>If you ${G.rect?'flip left to right and then top to bottom':'rotate and then flip'}, write ${word} when reading from the left and ${glyph(b)}${glyph(a)} when reading from the right.</p>
      <p class="keep-state">Choosing a direction keeps your current picture and rewrites your moves.</p>`,'reading-guide');
  }
  function reading(rtl){
    stop();
    G=makeGroup(G.n,rtl);
    S.rtl=rtl;
    S.notation=rtl?'fr':'rf';
    S.side=rtl?'left':'right';
    if(S.preset==='st'){
      const previous=S.gens[1];
      S.gens=G.st;
      if(S.off.delete(previous))S.off.add(G.st[1]);
    }
    for(const item of [...S.moves,...(S.saved?.moves||[])])item.w=word(item.g);
    render();
  }
  let draft;
  function custom() {
    draft=active().slice();
    modal('Choose your generators',`<p>Select any combination of moves. See how many configurations you can reach from home using just those moves.</p>
      <div id="custom-list">${G.elements.slice(1).map(g=>`<button data-gen="${g}" style="${colorStyle(g)}" ${pressed(draft.includes(g))}>${m(g)}</button>`).join('')}</div>
      <div id="preview" role="status"></div><button class="primary" data-action="apply">Apply to graph</button>`);
    preview();
  }
  function preview() {
    const reachable=G.paths(draft);
    $('#preview').innerHTML=`<strong>${reachable.size} of ${G.size} reachable</strong><div>${G.elements.map(g=>`<span class="${reachable.has(g)?'found':''}">${m(g)}</span>`).join('')}</div>`;
  }
  function ideas() {
    const n=G.n;
    const problems=G.rect?[
      'Try a horizontal flip followed by a vertical flip. Which single move gets you there?',
      'Compare '+math('hv')+' with '+math('vh')+'. Does the order matter? Now try the triangle.',
      'Can any one button take you to all four configurations?',
      'In the table, arrange by a pair of elements. How often does each color pattern repeat?'
    ]:[
      S.preset==='st'?'Click '+math('s')+' and then '+math('t')+'. How far did the polygon turn? Try the same flips in the opposite order.':
        'Starting at home, keep clicking '+math('r')+'. How many moves bring you home? Which configurations did you miss?',
      'Compare '+math('rf')+' with '+math('fr')+'. Can you find a way to flip first and still end up at '+math(G.rtl?'fr':'rf')+'?',
      'Can you make a single rotation by clicking two dashed axes? What happens if you choose axes farther apart?',
      n%2===0?'Look at the ends of each axis. Which run through two corners? What changes when you switch to an odd number of sides?':
        'Where do the ends of each axis meet the polygon? What changes when you switch to an even number of sides?',
      'Turn off one color in the graph key. Which states can you still reach? Arrange the table by the subgroup those moves generate.',
      n===6?'In Custom, choose '+math('r^2')+', '+math('r^3')+' and '+math('f')+'. Can you remove any one of them and still reach all twelve states?':
        'Can you find two different flips that take you to every configuration? Try another pair.'
    ];
    problems.push('Which moves are their own inverses? Try a move twice, then check with Inverse.');
    modal('Things to try',`<p>${G.shape} · ${G.size} symmetries</p><ol>${problems.map(p=>'<li>'+p+'</li>').join('')}</ol>`);
  }
  function help(){
    modal('How to explore',`
      <h3>Make a move</h3><p>Each button applies a motion to the polygon as it is now. Try clicking an axis or the curved arrow. Gold marks where you are. Reset clears both paths and returns home. Choose Inverse to try finding the one move that takes you home. Show me reveals it.</p>
      <h3>Follow a path</h3><p>The colored buttons are generators. Each color gives a kind of edge on the graph. Click a node to walk there, or click a color in the key to turn its edges off. The count starts at home. The switchboard always offers every move.</p>
      <h3>Read from ${G.rtl?'right to left':'left to right'}</h3><p>${G.rect?'In '+math(G.rtl?'vh':'hv')+', flip left to right and then top to bottom. The half-turn is '+math('r')+' and the identity is '+math('e')+'.':
      'In '+math(G.rtl?'fr':'rf')+', rotate one step counterclockwise and then flip left to right. The identity '+math('1')+' leaves the polygon unchanged. For the two reflections, '+math('s')+' = '+math('f')+' and '+math('t')+' = '+math('fr')+'.'}</p>
      <h3>Compare paths</h3><p>Choose Compare paths to mark your first endpoint A and start again at home. Follow a second path to B. Use the arrows beside A to switch paths and Replay to watch the active path.</p>
      <h3>Look for patterns</h3><p>Each cell is the row times the column. Apply the ${G.rtl?'column':'row'} first. Gold marks the current ${G.rtl?'column':'row'}. Use Hide table to give the graph more space. Show table brings it back. Arrange by subgroup to group results by color in both.</p>
      <p>Choose <b>Explore</b> to compare Cayley graphs, arrange tables by subgroup or build a subgroup on the lattice.</p>
      <p>With the subgroup on the ${G.rtl?'left':'right'}, start anywhere and follow a move from the subgroup. On the other side, do the subgroup move first and then a fixed move.</p>`);
  }

  function expand(panel){
    const open=panel.classList.toggle('expanded');
    const btn=panel.querySelector('.expand');
    btn.title=open?'Restore view (Esc)':panel.id==='extra'?'Enlarge table':'Enlarge view';
    btn.setAttribute('aria-label',btn.title);
    btn.innerHTML=icon(open?'collapse':'expand');
    for(const el of document.querySelectorAll('header,footer,.toolbar,.workspace>.panel')) el.inert=open&&el!==panel;
    document.body.classList.toggle('zoomed',open);
    btn.focus({preventScroll:true});
  }
  function changeView(view){
    const hiddenGraph=!hasGraph();
    stop();
    S.view=view;
    render();
    const panel=view==='graph'||hiddenGraph?$('#view'):$('#extra');
    if(panel.getBoundingClientRect().top>=innerHeight-80 || panel.getBoundingClientRect().bottom<0)
      panel.scrollIntoView({block:'start'});
  }
  const actions={
    expand:()=>expand($('#view')),
    expandTable:()=>expand($('#extra')),
    ideas,help,display,custom,
    explore:()=>activities.menu(currentShape),
    challenges:()=>activities.menu(currentShape,true),
    cosets:()=>gallery.cosets(G,S.notation),
    readingOptions,
    togglePanel:()=>changeView(S.view==='both'?'graph':'both'),
    close:()=>dialog.close(),
    apply:()=>{dialog.close();if(!hasGraph())S.view='graph';choosePreset('custom',draft)},
    undo:()=>reset(S.moves.slice(0,-1)),
    reset:()=>{S.saved=null;reset()},
    inverse:()=>{S.challenge=S.challenge?null:{start:S.current};inversePrompt()},
    reveal:()=>{S.challenge.show=true;inversePrompt()},
    swap:()=>{
      stop();
      const first=S.saved;
      S.saved={current:S.current,moves:S.moves};
      reset(first.moves);
    },
    replay:()=>{const copy=S.moves.slice();reset();play(copy)},
    compare:()=>{
      stop();
      if(S.saved){S.saved=null;reset(S.moves)}
      else{S.saved={current:S.current,moves:S.moves};reset()}
    }
  };
  document.addEventListener('click',e=>{
    if(e.target===dialog){
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
      return;
    }
    const el=e.target.closest('button,[data-node],[data-move]');
    if(!el)return;
    const d=el.dataset;
    if(d.action)actions[d.action]();
    else if(d.n && +d.n!==G.n) {
      window.history.pushState(null,'','#'+shapes.find(g=>g.n===+d.n).name);
      route();
    }
    else if(d.preset)choosePreset(d.preset);
    else if(d.hide){
      changeView(d.hide==='table'?'graph':'table');
      $('#visibility').focus({preventScroll:true});
    }else if(d.reading){
      dialog.close();
      if(G.rtl!==(d.reading==='rtl'))reading(d.reading==='rtl');
    }
    else if(d.motion){
      S.steps=d.motion==='steps';
      for(const b of $('#motion').children)b.setAttribute('aria-pressed',b===el);
    }
    else if(d.move!==undefined)applyMove(+d.move,el.tagName!=='BUTTON');
    else if(d.node!==undefined)follow(+d.node);
    else if(d.toggle){
      stop();
      if(S.off.has(+d.toggle))S.off.delete(+d.toggle);else S.off.add(+d.toggle);
      render();
    } else if(d.pair){
      const [a,b]=d.pair.split(' ').map(Number);
      reset();play((G.rtl?[b,a]:[a,b]).map(g=>makeMove(g)));
    } else if(d.gen){
      const g=+d.gen;
      if(draft.includes(g))draft=draft.filter(a=>a!==g);else draft.push(g);
      el.setAttribute('aria-pressed',draft.includes(g));preview();
    } else if(d.option){
      S[d.option]=d.value;
      for(const b of el.parentNode.children)b.setAttribute('aria-pressed',b===el);
      render();

    }
  });
  document.addEventListener('change',e=>{
    const el=e.target;
    if(el.id==='subgroup') S.group=+el.value;
    else if(el.id==='by-element') S.byElement=el.checked;
    else if(el.id==='side') S.side=el.value;
    else if(el.id==='table-pics') S.tablePics=el.checked;
    else if(el.id==='axes') S.axes=el.checked;
    else return;
    const rearrange=!reduced.matches && hasTable() && ['subgroup','side'].includes(el.id);
    const prev=rearrange?new Map(Array.from(tableCanvas.querySelectorAll('[data-pair]'),b=>[b.dataset.pair,b.getBoundingClientRect()])):null;
    stop();render();
    if(prev) {
      for(const b of tableCanvas.querySelectorAll('[data-pair]')){
        const first=prev.get(b.dataset.pair), last=b.getBoundingClientRect();
        b.parentElement.animate([{transform:'translate('+(first.x-last.x)+'px,'+(first.y-last.y)+'px)'},{transform:'translate(0,0)'}],{duration:420,easing:'ease-in-out'});
      }
    }
    document.getElementById(el.id)?.focus({preventScroll:true});
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!dialog.open&&$('.expanded'))expand($('.expanded'));
    if(e.target.matches('svg [role=button]') && ['Enter',' '].includes(e.key)) {
      e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));
    }
  });
  function linkHover(e,on) {
    const btn=e.target.closest('[data-move]');
    if(btn && !btn.contains(e.relatedTarget)) {
      document.querySelectorAll('[data-move="'+btn.dataset.move+'"]').forEach(b=>b.classList.toggle('linked',on));
    }
    const key=e.target.closest('[data-toggle]');
    if(key && !key.contains(e.relatedTarget) && key.getAttribute('aria-pressed')==='true') {
      for(const line of canvas.querySelectorAll('.edge'))line.classList.toggle('faint',on && line.dataset.edge!==key.dataset.toggle);
    }
    const pair=e.target.closest('[data-pair]');
    if(pair && !pair.contains(e.relatedTarget)) {
      const td=pair.closest('td'),table=pair.closest('table');
      td.parentNode.classList.toggle('over',on);
      for(const row of table.rows)row.cells[td.cellIndex].classList.toggle('over',on);
      const [a,b]=pair.dataset.pair.split(' ').map(Number);
      const hint=$('.table-hint');
      if(hint)hint.innerHTML=on?m(a)+' · '+m(b)+' = '+m(G.times(a,b)):tableHint();
    }
  }
  for(const name of ['mouseover','mouseout','focusin','focusout'])document.addEventListener(name,e=>linkHover(e,name==='mouseover'||name==='focusin'));
  const appTitle=document.title;
  const examples=[
    {id:'order',n:3,title:'Does order matter?',
      prompt:'Path A turns the triangle, then flips it. For path B, press <i>f</i> then <i>r</i>. Do the paths end together?',
      start(){
        S.saved={current:G.product(G.rf),moves:G.rf.map(g=>makeMove(g))};
        reset();
      }},
    {id:'flips',n:2,title:'Two flips, one turn',
      prompt:'The rectangle has already flipped across one axis. Press <i>v</i> to flip across the other. Which single turn gives the same result?',
      start(){reset([makeMove(2)])}},
    {id:'rotation',n:6,title:'Around the hexagon',
      prompt:'Press <i>s</i> then <i>t</i>. Watch vertex 1. How many times must you repeat this pair to get back home?',
      start(){choosePreset('st')}}
  ];
  function buildLanding(){
    const arrow='<span aria-hidden="true">→</span>';
    $('#directory').innerHTML=shapes.map(g=>
      `<a href="#${g.name}">${Draw.mini(g,0)}<span>${g.shape}<small>${g.size} symmetries</small></span><b>${g.name}</b>${arrow}</a>`
    ).join('');
  }
  let currentShape=shapes[2];
  const activities=createActivities({shapes,icon,modal,previewTable:(...args)=>gallery.preview(...args),tableSVG:(...args)=>gallery.plain(...args),openGenerators(shape,gens){
    window.history.pushState({custom:gens,rtl:shape.rtl},'','#'+shape.name);
    route();
    if($('#view').getBoundingClientRect().top>innerHeight*.65)$('#view').scrollIntoView({block:'start'});
  }});
  $('#home-activities').innerHTML=activities.choices(shapes[1],false,true);
  $('#home-challenges').innerHTML=activities.choices(shapes[1],true,true);
  const gallery=createTableGallery({shapes,icon,modal,openTable(shape,selection){
    window.history.pushState({selection,rtl:shape.rtl},'','#'+shape.name);
    route();
    if($('#extra').getBoundingClientRect().top>innerHeight*.65)$('#extra').scrollIntoView({block:'start'});
  }});
  function route(){
    const id=location.hash.slice(1).toLowerCase();
    const example=examples.find(ex=>ex.id===id);
    const shape=shapes.find(g=>g.name.toLowerCase()===id || g.n===example?.n);
    stop();
    dialog.close();
    if($('.expanded'))expand($('.expanded'));
    const wasActivity=!$('#activity').hidden||!$('#gallery').hidden;
    const wasTable=!$('#gallery').hidden;
    const [page,groupName,values]=id.split('/');
    const titles={graphs:'Cayley graph gallery',gallery:'Cayley tables and quotients',subgroups:'Generating sets and subgroups',
      words:'Words, paths, and relations',presentations:'Group presentations',present:'Find a minimal presentation',find:'Find generators',triple:'Find a minimal set of size 3',minimal:'Find all minimal generating sets'};
    const activityShape=page==='triple'?shapes.find(g=>g.n===6):Object.hasOwn(titles,page)?
      shapes.find(g=>g.name.toLowerCase()===(groupName||(['words','presentations'].includes(page)?'tri':'sq'))):null;
    currentShape=activityShape||shape||shapes[2];
    const table=activityShape&&page==='gallery'&&!!groupName;
    const home=!(shape||activityShape);
    $('#gallery').hidden=!table;
    $('#gallery-nav').hidden=!activityShape;
    $('#activity').hidden=!activityShape||table;
    $('#landing').hidden=$('#landing-menus').hidden=!home;
    $('#explorer').hidden=$('.tools').hidden=!shape;
    showExample(example?.title,example?.prompt);
    if(!shape)document.body.classList.remove('wide');
    if(!table)$('#gallery').replaceChildren();
    $('#activity').replaceChildren();
    if(activityShape){
      document.title=(groupName?activityShape.name+' · ':'')+titles[page]+' · '+appTitle;
      $('#to-explorer').href='#'+activityShape.name;
      $('#to-explorer').hidden=!groupName;
      if(table){
        const selected=/^\d+$/.test(values)?activityShape.subgroups[+values]:null;
        gallery.show(activityShape,S,wasTable,selected);
      }else{
        const ids=values?.split(',').map(Number);
        const gens=values==='-'?[]:ids?.every(a=>Number.isInteger(a)&&a>0&&a<activityShape.size)?[...new Set(ids)]:null;
        activities.show(page,activityShape,S,gens,values,!groupName);
      }
    }else{
      document.title=shape?(example?.title||shape.shape)+' · '+appTitle:appTitle;
      if(shape){
        const selection=window.history.state?.selection;
        // A trip to the gallery need not erase the path on the switchboard.
        const custom=window.history.state?.custom;
        const resume=wasActivity&&S&&G.n===shape.n;
        if(!resume){
          if(example)S=null;
          selectShape(shape.n,window.history.state?.rtl);
          example?.start();
        }
        if(selection){
          Object.assign(S,selection);
          if(!hasTable())S.view='both';
        }
        if(custom){
          S.notation=G.rtl?'fr':'rf';
          S.view=hasGraph()?S.view:'both';
          S.current=0;S.walk=[];S.moves=[];S.challenge=S.saved=null;S.group=-1;
          const options=G.rect?['st','all']:['rf','st'];
          const preset=options.find(k=>Atlas.key(custom)===Atlas.key(k==='all'?[...G.st,1]:G[k]));
          if(preset)choosePreset(preset);
          else choosePreset('custom',custom);
        }else if(resume||selection)render();
      }else S=null;
    }
    window.scrollTo(0,0);
  }
  buildLanding();
  // Direct links have no previous screen inside the app.
  const nav=window.history;
  if(!nav.state)nav.replaceState({entry:true},'');
  for(const b of document.querySelectorAll('.va-back'))b.onclick=()=>{
    if(!nav.state?.entry)return nav.back();
    const page=location.hash.split('/')[0];
    const picker=['#presentations','#present','#find','#minimal'].includes(page)&&location.hash.includes('/');
    nav.replaceState({entry:true},'',picker?page:'#');
    route();
  };
  route();
  window.addEventListener('hashchange',route);
  new ResizeObserver(()=>{if(S&&hasGraph()&&canvas.clientWidth)showGraph()}).observe(canvas);
})();
