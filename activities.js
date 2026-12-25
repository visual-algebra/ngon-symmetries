function createActivities({shapes,icon,modal,previewTable,tableSVG,openGenerators}){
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
  function choices(shape,challenges=false,home=false){
    const graphPreview=`<g stroke-width="2.6" fill="none"><path stroke="#e44a3f" d="M35 6L64 35 35 64 6 35Z M35 21L49 35 35 49 21 35Z"/><path stroke="#156699" d="M35 6V21M64 35H49M35 64V49M6 35H21"/></g>`+
      [[35,6],[64,35],[35,64],[6,35],[35,21],[49,35],[35,49],[21,35]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4.5" stroke="${i===1?'#e7af18':'#22434b'}" stroke-width="2" fill="${i===1?'#ffe988':'white'}"/>`).join('');
    const swatch=['#91c8ee','#f9bbcb','#96dfbc','#f6d078'];
    const cells=Array.from({length:16},(_,i)=>`<rect x="${5+i%4*15}" y="${5+Math.floor(i/4)*15}" width="14" height="14" fill="${swatch[(i%4)^Math.floor(i/4)]}"/>`).join('');
    const pic=content=>`<svg viewBox="0 0 70 70" aria-hidden="true">${content}</svg>`;
    const diamond=pic(`<path d="M35 9L9 35L35 61L61 35ZM35 9V61" stroke="#648389" stroke-width="2" fill="none"/>${[[35,9],[9,35],[35,35],[61,35],[35,61]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="6" stroke="${i===2?'#e7af18':'#096559'}" stroke-width="2" fill="${i===2?'#ffe988':'#e3f5ef'}"/>`).join('')}`);
    const words=pic('<path d="M8 54V16H60" fill="none" stroke="#df302a" stroke-width="3"/><path d="M8 54H60V16" fill="none" stroke="#244cf1" stroke-width="3"/><g stroke="#17525a" stroke-width="2" fill="#fff"><circle cx="8" cy="54" r="6" fill="#ffe889"/><circle cx="8" cy="16" r="6"/><circle cx="60" cy="54" r="6"/><circle cx="60" cy="16" r="6" fill="#9ef1cd"/></g>');
    const pres=pic('<g font-family="Georgia" font-size="28" text-anchor="middle"><text x="34" y="45" fill="#20454b">⟨  |  ⟩</text><text x="21" y="42" font-size="21" font-style="italic" fill="#c13424">r</text><text x="49" y="42" font-size="21" font-style="italic" fill="#154cff">f</text></g>');
    const triple=pic('<g stroke="#08665c" stroke-width="2"><circle cx="34" cy="16" r="13" fill="#a7d7fa"/><circle cx="17" cy="47" r="13" fill="#ffdf84"/><circle cx="51" cy="47" r="13" fill="#c8f0dc"/></g><g text-anchor="middle" font-family="Georgia" font-size="17" fill="#23414a"><text x="34" y="22">1</text><text x="17" y="53">2</text><text x="51" y="53">3</text></g>');
    const target=pic('<g stroke="#096659" stroke-width="3" fill="#e5f6f0"><circle cx="33" cy="37" r="26"/><circle cx="33" cy="37" r="16" fill="white"/><circle cx="33" cy="37" r="6" fill="#ffda76"/><path d="M33 37L62 8M54 6V16H64" fill="none"/></g>');
    const collection=pic([0,1,2].map((a)=>`<rect x="${7+8*a}" y="${5+8*a}" width="39" height="43" rx="6" fill="${['#b6dcfa','#ffe495','#d2f3e2'][a]}" stroke="#2e6c64" stroke-width="2"/>`).join('')+'<path d="M32 43L40 51L54 33" stroke="#007262" stroke-width="4" fill="none"/>');
    const rows=challenges?[
      ['present','Find a minimal presentation','Can you define the group so that every relation is essential?',pres],
      ['find','Find generators','Add symmetries until you generate exactly the target subgroup.',target],
      ['triple','Find a minimal set of size 3','Generate Hex with three moves, each essential.',triple],
      ['minimal','Find all minimal generating sets','Collect sets in which every move is needed.',collection]
    ]:[
      ['graphs','Cayley graph gallery','Compare all seven groups or change the generators.',pic(graphPreview)],
      ['subgroups','Generating sets and subgroups','Which symmetries can you generate with the moves you choose?',diamond],
      ['gallery','Cayley tables and quotients','Cluster the table by subgroup. When do the blocks form a smaller Cayley table?',pic(cells)],
      ['words','Words, paths, and relations','Which pairs of paths have the same endpoint?',words],
      ['presentations','Group presentations','Start with the free group’s Cayley graph. Add relations and watch vertices merge.',pres]
    ];
    return rows.map(([page,name,question,art])=>{
      const choose=home&&challenges||['graphs','presentations','present'].includes(page);
      const suffix=page==='triple'?'/Hex':choose?'':'/'+(home&&['gallery','subgroups'].includes(page)?'Sq':shape.name);
      return `<a href="#${page}${suffix}"><span aria-hidden="true">${art}</span><span>${name}<small>${question}</small></span><span aria-hidden="true">→</span></a>`;
    }).join('');
  }
  function menu(shape,challenges=false){
    const home=!document.querySelector('#landing').hidden;
    const title=challenges?'Challenges':'Explore';
    modal(title,`<nav class="activity-menu" aria-label="${title}">${choices(home?shapes[1]:shape,challenges,home)}</nav>`,'activity-picker');
    dialog.querySelector('nav').onclick=e=>{if(e.target.closest('a'))dialog.close()};
  }
  const shared={root,dialog,icon,modal,previewTable,tableSVG,openGenerators,shapeTitle,hint,pick,generatorLabel,shapes};
  const subgroups=createSubgroups(shared);
  const prompts={
    Rect:'Try all three pairs of moves. Why does each pair give a square?',
    Tri:'Look at the pairs of mirrors. Can any two different reflections generate the whole group?',
    Sq:'Compare a rotation and a flip with two flips. How do the paths change?',
    Pent:'Compare the two mirror pairs. Can you visit all ten vertices without using a rotation button?',
    Hex:'Find a set of three moves that reaches every vertex, even though no two of them do.',
    Hept:'Start with two mirrors. What changes if you move one mirror farther from the other?',
    Oct:'Compare a one-step turn with a three-step turn. How does the order of the vertices change?'
  };
  let G,notation,custom,list,pin=null;
  const settings={mode:'featured',fixed:false,words:false,singles:false,one:false};
  let focusH,only;
  function show(page,group,lab,gens,values,overview){
    G=makeGroup(group.n,lab?.rtl);
    notation=lab?.notation==='fr'||(G.rtl&&lab?.notation!=='rf')?'fr':'rf';
    if(page==='presentations'||page==='present'){
      const challenge=page==='present';
      if(!overview)return showPresentations(shared,G,challenge?'':values,challenge);
      root.innerHTML=`<div class="challenge-intro"><h2>${challenge?'Find a minimal presentation':'Group presentations'}</h2>
        <p>Choose a shape. Start with the free group on two generators, then add relations to define its symmetry group.</p>
        <nav aria-label="Choose a group">${shapes.map(g=>`<a href="#${page}/${g.name}">${Draw.mini(g,0)}<b>${g.name}</b>${g.shape}<small>${g.size} symmetries</small></a>`).join('')}</nav></div>`;
      return;
    }
    if(page==='words')return showWords(shared,G,values);
    if(page==='triple')return subgroups.show(G,notation,[],page);
    if(page==='find'||page==='minimal')return overview?challengeChooser(shared,page):subgroups.show(G,notation,[],page);
    if(page==='subgroups')return subgroups.show(G,notation,gens||[]);
    if(overview)return showCatalog(shared,page,lab);
    only=false;
    focusH=values==='subgroup'?G.subgroups[0]:null;
    pin=null;
    custom=gens;
    if(custom)settings.mode=G.paths(custom).size===G.size?'featured':'non';
    const {mode,fixed,words,singles,one}=settings;
    const toggle=(id,checked,label)=>`<label class="check"><input type="checkbox" data-flag="${id}" ${checked?'checked':''}>${label}</label>`;
    const heading=shapeTitle(G,'graphs','Cayley graph gallery','Follow the same vertex across graphs. Select a graph to look closer.');
    root.innerHTML=(focusH?heading.replace(/(href="#graphs\/[A-Za-z]+)"/g,'$1/subgroup"'):heading)+graphNav(G,focusH?'subgroup':'sets')+
      `<div class="atlas-options">
        <div>${pick('Generating sets',[['featured','Featured'],['generating','Generating pairs'],['non','Non-generating sets']],mode)}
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
    if(focusH){
      const options=root.querySelector('.atlas-options');
      options.firstElementChild.innerHTML=`<label>Choose a subgroup <select id="which-subgroup">${G.subgroups.map(h=>`<option value="${h.id}">${h.members.length===G.size?G.name:h.gens.length?'⟨'+h.gens.map(a=>letters(G.word(a,notation))).join(', ' )+'⟩':G.word(0)} · order ${h.members.length}</option>`).join('')}</select></label>`;
      options.firstElementChild.insertAdjacentHTML('beforeend','<label class="check"><input id="only-component" type="checkbox">Show subgroup alone</label>');
      root.querySelector('.activity-hint span').innerHTML='<strong>Try this</strong> Compare the component containing the identity with the faded copies. Each graph uses a different minimal generating set for the subgroup.';
    }
    drawAtlas();
    if(custom)enlarge(0);
  }
  function graphProps(gens){
    const size=G.paths(gens).size,k=G.size/size;
    if(only)return `<div class="graph-stats"><span class="connected">Order ${size}</span><span>Subgroup alone</span></div>`;
    return `<div class="graph-stats"><span class="${k===1?'connected':'split'}">${size} of ${G.size} reachable</span><span>${k===1?'Connected':k+' components'}</span></div>`;
  }
  const drawing=gens=>Atlas.svg(G,gens,{...settings,notation,only});
  const legend=gens=>`<span class="atlas-keys">${generatorLabel(G,gens,notation,settings.words)}</span>`;
  function drawAtlas(){
    const {mode,one,singles,words}=settings;
    list=focusH?Lessons.minimal(G,focusH):Atlas.sets(G,mode,singles,one);
    if(!focusH){
      root.querySelector('[data-flag="singles"]').parentElement.hidden=mode!=='non'||G.rect;
      root.querySelector('.activity-hint span').innerHTML='<strong>Try this</strong> '+(mode==='non'?
        G.rect?'Each single move reaches only two vertices. What happens if you add a second move?':
        'Start at the identity. How many vertices can you reach? What do the other components have in common?':
        mode==='generating'?'Compare the pairs. Which give the same graph shape?':prompts[G.name]);
    }
    if(custom){
      const same=new Set((one?G.conjugates(custom):[custom]).map(Atlas.key));
      list=[custom,...list.filter(g=>!same.has(Atlas.key(g)))];
    }
    if(focusH){
      for(const option of root.querySelectorAll('#track option'))option.disabled=only&&option.value!==''&&!focusH.members.includes(+option.value);
      if(only&&pin!==null&&!focusH.members.includes(pin)){pin=null;root.querySelector('#track').value=''}
    }
    root.querySelector('#atlas-total').textContent=list.length+(list.length===1?' graph · ':' graphs · ')+G.shape;
    const split=!only&&list.some(gs=>G.paths(gs).size<G.size);
    root.querySelector('.atlas-caption').textContent=(split?'Gold marks the identity. Faded vertices are out of reach from it. ':'')+
      (words?`Read the letters ${G.rtl?'right to left':'left to right'} starting at the identity.`:'An edge without an arrow works both ways.');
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
    if(pin!==null)diagram.querySelector('[data-vertex="'+pin+'"]')?.classList.add('is-tracked');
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
    if(e.target.id==='only-component'){only=e.target.checked;drawAtlas()}
    if(e.target.id==='which-subgroup'){focusH=G.subgroups[+e.target.value];drawAtlas()}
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
      modal('Choosing generators',`<p>Start at the identity. Each color gives a move. If you can reach every vertex, those moves <b>generate</b> the group. Each separate piece of the graph is a <b>component</b>.</p>
        <p><b>Featured</b> and <b>Generating pairs</b> show connected graphs. <b>Non-generating sets</b> shows pairs that reach only part of the group. Add individual moves with <b>Include singles</b>. In Rect every pair generates the group, so only singles appear there.</p>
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
