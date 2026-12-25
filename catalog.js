function graphNav(G,view){
  return `<nav class="lesson-nav" aria-label="Graph comparison">
    <a href="#graphs" ${view==='all'?'aria-current="page"':''}>All groups</a>
    <a href="#graphs/${G.name}" ${view==='sets'?'aria-current="page"':''}>Compare generating sets</a>
    <a href="#graphs/${G.name}/subgroup" ${view==='subgroup'?'aria-current="page"':''}>Choose a subgroup</a></nav>`;
}
function showCatalog({root,icon,modal,tableSVG,shapes,generatorLabel,pick},page,lab){
  const table=page==='gallery',initial=shapes.find(g=>g.n===lab?.n)||shapes[2];
  const groups=shapes.map(g=>makeGroup(g.n,lab?.rtl));
  const notation=lab?.notation==='fr'||lab?.rtl&&lab?.notation!=='rf'?'fr':'rf';
  let pair='rf',labels=true;
  root.innerHTML=`<div class="gallery-top"><div><h2>${table?'Cayley tables and quotients':'Cayley graph gallery'}</h2>
    <p>Compare all seven symmetry groups. Select a picture to enlarge it.</p></div>
    ${table?'<label class="check"><input type="checkbox" checked id="catalog-labels">Show entries</label>':
    pick('Generator pair',[['rf','Rotation and flip'],['st','Two flips']],pair)}</div>
    ${table?`<nav class="lesson-nav" aria-label="Table comparison"><a href="#gallery" aria-current="page">All groups</a>
      <a href="#gallery/${initial.name}">Arrange by subgroup</a></nav>`:graphNav(initial,'all')}
    <div id="catalog-items"></div>`;
  const items=root.querySelector('#catalog-items');
  const picture=G=>table?tableSVG(G,notation,labels):Atlas.svg(G,G[pair],{notation});
  const links=G=>`<div class="lesson-links">${table?
    `<a href="#gallery/${G.name}">Arrange by subgroup →</a>`:
    `<a href="#graphs/${G.name}">Compare generators</a><a href="#graphs/${G.name}/subgroup">Choose a subgroup</a>`}</div>`;
  function draw(){
    items.innerHTML=groups.map((G,i)=>`<section class="panel catalog-item">
      <button data-catalog="${i}" aria-haspopup="dialog"><span class="catalog-heading">${Draw.mini(G,0)}<b>${G.name}</b>
      <small>${G.size} elements</small>${icon('expand',16)}</span>
      ${picture(G)}${table?'':`<span class="atlas-keys">${generatorLabel(G,G[pair],notation)}</span>`}</button>${links(G)}</section>`).join('');
  }
  root.querySelector('#catalog-labels')?.addEventListener('change',e=>{labels=e.target.checked;draw()});
  for(const b of root.querySelectorAll('[data-choice]'))b.onclick=()=>{
    pair=b.dataset.choice;
    for(const option of b.parentElement.children)option.setAttribute('aria-pressed',b===option);
    draw();
  };
  items.onclick=e=>{
    const b=e.target.closest('[data-catalog]');if(!b)return;
    const G=groups[+b.dataset.catalog];
    modal(G.name+' · '+(table?'Cayley table':'Cayley graph'),`<div class="catalog-zoom">${picture(G)}
      ${table?'':`<div class="atlas-keys">${generatorLabel(G,G[pair],notation)}</div>`}
      ${links(G)}</div>`,'graph-zoom');
  };
  draw();
}
