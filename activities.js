function createActivities({shapes,icon,modal,previewTable,openGenerators}){
  const root=document.querySelector('#activity'),dialog=document.querySelector('#dialog');
  const {math,letters}=Draw;
  const shapeTitle=(G,page,title,subtitle)=>`<div class="gallery-top">
    <div><h2>${title}</h2><p>${subtitle}</p></div>
    <nav aria-label="Activity shape">${shapes.map(s=>`<a href="#${page}/${s.name}" title="${s.shape}" ${s.n===G.n?'aria-current="page"':''}>${Draw.shapeIcon(s.n)}${s.name}</a>`).join('')}</nav>
    </div>`;
  const hint=text=>`<div class="activity-hint">${icon('bulb',20)}<span><strong>Try this</strong> ${text}</span>
    <button aria-label="Close question" data-hide-hint>${icon('close',17)}</button></div>`;
  const pick=(name,values,value)=>`<div class="segmented" role="group" aria-label="${name}">${values.map(([id,label])=>
    `<button data-choice="${id}" aria-pressed="${value===id}">${label}</button>`).join('')}</div>`;
  const genWord=(G,g,notation)=>math(G.word(g,notation));
  function generatorLabel(G,gens,notation,aliases=false){
    const names=Atlas.symbols(G,gens);
    const standard=!G.rect&&Atlas.key(gens)===Atlas.key(G.st);
    const parts=gens.map((g,i)=>{
      const label=genWord(G,g,notation);
      const arrow=G.order(g)>2;
      return `<span class="gen-key"><svg width="24" height="12" aria-hidden="true" style="color:${Draw.color(G,g)}"><path d="M1 6H${arrow?18:23}" stroke="currentColor" stroke-width="3"/>${arrow?'<path d="M15 1L24 6L15 11Z" fill="currentColor"/>':''}</svg>${(aliases||standard)&&names[i]!==G.word(g,notation)?math(names[i])+' = ':''}${label}</span>`;
    });
    return parts.length?parts.join(''):'No generators';
  }
  function choices(shape){
    const graphPreview=`<g stroke-width="2.6" fill="none"><path stroke="#e44a3f" d="M35 6L64 35 35 64 6 35Z M35 21L49 35 35 49 21 35Z"/><path stroke="#156699" d="M35 6V21M64 35H49M35 64V49M6 35H21"/></g>`+
      [[35,6],[64,35],[35,64],[6,35],[35,21],[49,35],[35,49],[21,35]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4.5" stroke="${i===1?'#e7af18':'#22434b'}" stroke-width="2" fill="${i===1?'#ffe988':'white'}"/>`).join('');
    const swatch=['#91c8ee','#f9bbcb','#96dfbc','#f6d078'];
    const cells=Array.from({length:16},(_,i)=>`<rect x="${5+i%4*15}" y="${5+Math.floor(i/4)*15}" width="14" height="14" fill="${swatch[(i%4)^Math.floor(i/4)]}"/>`).join('');
    const pic=content=>`<svg viewBox="0 0 70 70" aria-hidden="true">${content}</svg>`;
    const diamond=pic(`<path d="M35 9L9 35L35 61L61 35ZM35 9V61" stroke="#648389" stroke-width="2" fill="none"/>${[[35,9],[9,35],[35,35],[61,35],[35,61]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="6" stroke="${i===2?'#e7af18':'#096559'}" stroke-width="2" fill="${i===2?'#ffe988':'#e3f5ef'}"/>`).join('')}`);
    return [
      ['graphs','Cayley graph gallery','How does the picture change when you change generators?',pic(graphPreview)],
      ['gallery','Cayley table gallery','What patterns appear when you rearrange the same products?',pic(cells)],
      ['subgroups','Explore subgroups','Which symmetries can you make from the ones you choose?',diamond]
    ].map(([page,name,question,art])=>`<a href="#${page}/${shape.name}"><span aria-hidden="true">${art}</span><span>${name}<small>${question}</small></span><span aria-hidden="true">→</span></a>`).join('');
  }
  function menu(shape){
    modal('Explore',`<nav class="activity-menu" aria-label="Explore activities">${choices(shape)}</nav>`,'activity-picker');
    // An anchor to the current activity doesn't fire a hashchange event.
    dialog.querySelector('nav').onclick=e=>{if(e.target.closest('a'))dialog.close()};
  }
  const shared={root,dialog,icon,modal,previewTable,openGenerators,shapeTitle,hint,pick,generatorLabel};
  const subgroups=createSubgroups(shared);
  const prompts={
    Rect:'Try all three pairs of moves. Why does each pair give a square?',
    Tri:'Look at the pairs of mirrors. Can any two different reflections generate the whole group?',
    Sq:'Compare the two pairs of mirrors. How does the angle between them affect which vertices you can reach?',
    Pent:'Compare the two mirror pairs. Can you visit all ten vertices without using a rotation button?',
    Hex:'Find a set of three moves that reaches every vertex, even though no two of them do.',
    Hept:'Start with two mirrors. What changes if you move one mirror farther from the other?',
    Oct:'Compare a quarter-turn and a flip with a half-turn and a flip. How many pieces do you see?'
  };
  let G,notation,custom,list,pin=null;
  const settings={mode:'featured',fixed:false,words:false,singles:false,one:false};
  function show(page,group,lab,gens){
    G=makeGroup(group.n,lab?.rtl);
    notation=lab?.notation==='fr'||(G.rtl&&lab?.notation!=='rf')?'fr':'rf';
    if(page==='subgroups')return subgroups.show(G,notation,gens||[]);
    pin=null;
    custom=gens;
    const {mode,fixed,words,singles,one}=settings;
    const toggle=(id,checked,label)=>`<label class="check"><input type="checkbox" data-flag="${id}" ${checked?'checked':''}>${label}</label>`;
    root.innerHTML=shapeTitle(G,'graphs','Cayley graph gallery','Follow the same vertex across graphs. Select a graph to look closer.')+
      `<div class="atlas-options">
        <div>${pick('Generating sets',[['featured','Featured'],['generating','Generating pairs'],['all','All pairs']],mode)}
          <div class="atlas-flags">${toggle('singles',singles,'Include singles')}${toggle('one',one,'One of each kind')}
            <button class="learn" data-atlas-help aria-label="About generating sets and symmetry">${icon('help',17)}</button></div>
        </div>
        <div>${pick('Layout',[['natural','Natural layouts'],['fixed','Fixed positions']],fixed?'fixed':'natural')}
          <label>Track a vertex <select id="track"><option value="">Hover or tap</option>${G.elements.map(a=>`<option value="${a}">${letters(G.word(a,notation))}</option>`).join('')}</select></label>
        </div>
        <div>${pick('Labels',[['elements','Elements'],['words','Generator words']],words?'words':'elements')}
          <span id="atlas-total" role="status"></span>
        </div>
      </div>
      ${hint(prompts[G.name])}
      <p class="atlas-caption"></p>
      <div id="graph-cards"></div>`;
    drawAtlas();
    if(custom)enlarge(0);
  }
  function graphProps(gens){
    const size=G.paths(gens).size,k=G.size/size;
    return `<div class="graph-stats"><span class="${k===1?'connected':'split'}">${size} of ${G.size} reachable</span><span>${k===1?'Connected':k+' components'}</span></div>`;
  }
  const drawing=gens=>Atlas.svg(G,gens,{...settings,notation});
  const legend=gens=>`<span class="atlas-keys">${generatorLabel(G,gens,notation,settings.words)}</span>`;
  function drawAtlas(){
    const {mode,one,singles,words}=settings;
    list=Atlas.sets(G,mode,singles,one);
    if(custom){
      const same=new Set((one?G.conjugates(custom):[custom]).map(Atlas.key));
      list=[custom,...list.filter(g=>!same.has(Atlas.key(g)))];
    }
    root.querySelector('#atlas-total').textContent=list.length+' graphs · '+G.shape;
    root.querySelector('.atlas-caption').innerHTML=words?
      `Letters name the moves above each graph. Read ${G.rtl?'right to left':'left to right'} from the gold vertex. Gray vertices have no word in these moves.`:
      'Gold marks home. Gray vertices are out of reach from home. An edge without an arrow works both ways.';
    root.querySelector('#graph-cards').innerHTML=list.map((gens,i)=>
      `<article class="graph-card">${custom&&i===0?'<span class="custom-tag">Your selection</span>':''}
        <button class="graph-heading" data-enlarge="${i}" aria-haspopup="dialog" title="Enlarge graph">${legend(gens)}${icon('expand',17)}</button>
        <div data-picture="${i}">${drawing(gens)}</div>
        ${graphProps(gens)}
      </article>`).join('');
    track(pin);
  }
  function track(a){
    root.querySelectorAll('.is-tracked').forEach(el=>el.classList.remove('is-tracked'));
    if(a!==null)root.querySelectorAll('[data-vertex="'+a+'"]').forEach(el=>el.classList.add('is-tracked'));
  }
  function togglePin(a){
    pin=pin===a?null:a;
    root.querySelector('#track').value=pin??'';
    track(pin);
  }
  function enlarge(i){
    const gens=list[i];
    modal('Cayley graph · '+G.name,`<div class="large-graph">
      ${legend(gens)}${drawing(gens)}${graphProps(gens)}
      <div class="graph-jump"><a href="#subgroups/${G.name}/${gens.join(',')||'-'}">Explore subgroup</a>
      <button class="primary" data-use-graph>Open in explorer →</button></div>
      <div class="detail-nav"><button data-skip="-1">← Previous</button><span>${i+1} of ${list.length}</span>
      <button data-skip="1">Next →</button></div></div>`,'graph-zoom');
    dialog.querySelector('[data-use-graph]').onclick=()=>openGenerators(G,gens);
    for(const el of dialog.querySelectorAll('[data-skip]'))el.onclick=()=>{
      const delta=+el.dataset.skip;
      enlarge((i+delta+list.length)%list.length);
      dialog.querySelector('[data-skip="'+delta+'"]').focus({preventScroll:true});
    };
    const diagram=dialog.querySelector('.atlas-drawing');
    if(pin!==null)diagram.querySelector('[data-vertex="'+pin+'"]').classList.add('is-tracked');
    diagram.onclick=e=>{
      const vertex=e.target.closest('[data-vertex]');
      if(!vertex)return;
      togglePin(+vertex.dataset.vertex);
      diagram.querySelector('.is-tracked')?.classList.remove('is-tracked');
      if(pin!==null)vertex.classList.add('is-tracked');
    };
  }
  root.addEventListener('pointerover',e=>{
    const v=e.target.closest('#graph-cards [data-vertex]');
    if(v&&e.pointerType!=='touch'&&!v.contains(e.relatedTarget))track(+v.dataset.vertex);
  });
  root.addEventListener('pointerout',e=>{
    const v=e.target.closest('#graph-cards [data-vertex]');
    if(v&&!v.contains(e.relatedTarget))track(pin);
  });
  root.addEventListener('change',e=>{
    if(e.target.id==='track'){
      pin=e.target.value===''?null:+e.target.value;
      track(pin);
    }
    if(e.target.dataset.flag){
      settings[e.target.dataset.flag]=e.target.checked;
      drawAtlas();
    }
  });
  root.addEventListener('click',e=>{
    const target=e.target.closest('button,[data-vertex],[data-picture]');
    if(!target)return;
    const d=target.dataset;
    if(d.hideHint!==undefined){target.closest('.activity-hint').hidden=true;return}
    if(!root.querySelector('#graph-cards'))return;
    if(d.atlasHelp!==undefined){
      modal('Choosing generators',`<p>Start at the gold vertex. Each color gives a move. If you can reach every vertex, those moves <b>generate</b> the group. Each separate piece of the graph is a <b>component</b>.</p>
        <p><b>All pairs</b> lists every pair of different moves except the identity, once in either order. <b>Generating pairs</b> keeps just the connected graphs. Add individual moves with <b>Include singles</b>.</p>
        <p><b>One of each kind</b> keeps one set from each family. A single symmetry must carry the entire set to the other by conjugation. For example, turning the square a quarter-turn moves both mirrors in a pair together.</p>
        <p><b>Natural layouts</b> follow the moves. <b>Fixed positions</b> keep every element in the same place. Choose a vertex to track it in every graph.</p>`);
    }else if(d.choice){
      const c=d.choice;
      if(['natural','fixed'].includes(c))settings.fixed=c==='fixed';
      else if(['elements','words'].includes(c))settings.words=c==='words';
      else {settings.mode=c;custom=null}
      for(const b of target.parentNode.children)b.setAttribute('aria-pressed',b===target);
      drawAtlas();
    }else if(d.vertex!==undefined){
      togglePin(+d.vertex);
    }else if(d.enlarge!==undefined||d.picture!==undefined)enlarge(+(d.enlarge??d.picture));
  });
  return {menu,show,choices};
}
