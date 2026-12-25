// A separate view of the same group and table data used by the switchboard.
function createTableGallery({shapes,icon,modal,openTable}) {
  const root=document.querySelector('#gallery');
  const {math,letters,tableColor}=Draw;
  const prompts={
    Rect:'Compare the half-turn with the two flips. What do the blocks in all three tables have in common?',
    Tri:'Show all three mirrors. What changes from one table to the next? What stays the same?',
    Sq:'Compare the half-turn with the two mirrors. Which table has just one color in every outlined block?',
    Pent:'Open the five mirror tables. Can you find a solid block and a mixed block in the same table?',
    Hex:'Compare the three kinds of subgroup of order two. Which tables have mixed blocks?',
    Hept:'Compare a reflection with the rotations. What happens to each pattern when you switch sides?',
    Oct:'Compare the rotations of orders 2, 4 and 8. Which smaller blocks fit inside the larger ones?'
  };
  let G,notation,families,visible,side,byElement;
  let all=false,highlight=false,entries=true;
  const expanded=new Set();
  const word=a=>G.word(a,notation);
  const m=a=>math(word(a));
  const name=h=>h.members.length===1?'C₁':h.members.length===G.size?'G':
    '⟨'+h.gens.map(a=>letters(word(a))).join(', ')+'⟩';
  const title=h=>h.members.length===1?'<i>C</i><sub>1</sub>':h.members.length===G.size?'<i>G</i>':
    '⟨'+h.gens.map(m).join(', ')+'⟩';
  function description(h) {
    if(!h.gens.length)return 'Identity only';
    if(h.members.length===G.size)return 'All symmetries';
    const mirrors=h.members.filter(a=>a>=G.n);
    if(!mirrors.length){
      if(h.members.length===2)return 'Half-turn';
      return h.members.length===G.n?'All rotations':'Rotations by multiples of '+360/h.members.length+'°';
    }
    if(mirrors.length>1)return (mirrors.length===2?'Half-turn':'Rotations')+' and '+mirrors.length+' mirrors';
    if(G.rect)return mirrors[0]===2?'Horizontal flip':'Vertical flip';
    if(G.n%2)return 'Mirror through a vertex';
    const reflect=Draw.motion(G,mirrors[0],1);
    const fixesVertex=Draw.corners(G.n,1).some(p=>{
      const [x,y]=reflect(p);
      return Math.hypot(p[0]-x,p[1]-y)<1e-6;
    });
    return fixesVertex?'Mirror through vertices':'Mirror through edge midpoints';
  }
  const helpButton=(key,label)=>`<button class="learn" data-learn="${key}" title="${label}" aria-label="${label}" aria-haspopup="dialog">${icon('help',17)}</button>`;
  const toggle=(key,label,index,options)=>`<div class="gallery-setting">
    <div>${label}${key==='family'?helpButton('family','What does one of each kind mean?')+'<span class="shown-count" role="status"></span>':key==='side'?helpButton('cosets','What is a coset?'):''}</div>
    <div class="segmented" role="group" aria-label="${label}">${options.map((text,i)=>
      `<button data-setting="${key}" data-index="${i}" aria-pressed="${index===i}">${text}</button>`).join('')}</div>
  </div>`;
  function show(shape,lab,withinGallery,selected) {
    if(G?.n!==shape.n)expanded.clear();
    G=makeGroup(shape.n,lab?.rtl);
    // Use short labels so entries fit even in the 16-by-16 thumbnails.
    notation=lab?.notation==='fr'||(lab?.notation!=='rf'&&G.rtl)?'fr':'rf';
    if(!withinGallery){
      side=lab?.side??(G.rtl?'left':'right');
      byElement=!!lab?.byElement;
      if(byElement)highlight=false;
    }
    families=G.families();
    if(selected){
      byElement=false;
      const family=families.find(f=>f.some(h=>h.id===selected.id));
      expanded.add(family[0].id);
    }
    root.innerHTML=`<div class="gallery-top">
      <div><h2 tabindex="-1">Cayley table gallery</h2>
      <p>Same products, different arrangements. ${G.rtl?'Read products right to left.':'Select a table to look closer.'}</p></div>
      <nav aria-label="Gallery shape">${shapes.map(g=>`<a href="#gallery/${g.name}" title="${g.shape}" ${g.n===G.n?'aria-current="page"':''}>${Draw.shapeIcon(g.n)}${g.name}</a>`).join('')}</nav>
      </div>
      <div class="gallery-options">
        ${toggle('family','Subgroups',+all,['One of each kind','All subgroups'])}
        ${toggle('side','Arrange by',+(side==='left'),['Left cosets '+math('gH'),'Right cosets '+math('Hg')])}
        ${toggle('color','Color by',+byElement,['Subgroup blocks','Elements'])}
        <label class="check"><input id="entries" type="checkbox" ${entries?'checked':''}>Show entries</label>
      </div>
      <div class="gallery-discovery">
        <div class="investigate">${icon('bulb',20)}<span><strong>Try this</strong> <span id="question"></span></span>
        <button data-dismiss aria-label="Close question" title="Close question">${icon('close',17)}</button></div>
        <div class="solid-actions"><button data-highlight title="Mark tables where every block has a single coset color" aria-pressed="${highlight}">${icon('check',16)}Highlight solid-block tables</button>
        <button data-learn="normal" aria-haspopup="dialog">Why?</button></div>
      </div>
      <div class="gallery-results"></div>`;
    drawCards();
    if(selected)enlarge(selected.id);
  }

  // The same grid scales from a thumbnail to an enlarged table.
  function grid(cluster,large=false) {
    const {order,blocks}=cluster, k=blocks[0].length;
    const N=G.size+1,unit=40,w=N*unit;
    const font=G.rect?22:19;
    let cells='',lines='',labels='';
    const axis=[null,...order];
    axis.forEach((a,i)=>axis.forEach((b,j)=>{
      const header=!i||!j;
      const c=header?(a??b):G.times(a,b);
      const fill=c===null?'#f0f4f4':tableColor(c,cluster,byElement);
      const x=j*unit,y=i*unit;
      cells+=`<rect x="${x}" y="${y}" width="40" height="40" fill="${fill}" fill-opacity="${header?1:.81}"${large&&!header?` data-product="${a},${b}"`:''}/>`;
      if(header||large||entries)labels+=Draw.text(c===null?'·':word(c),x+20,y+20,font,header?'#102731':'#21343e');
    }));
    for(let i=1;i<N;i++){
      const header=i===1,edge=(i-1)%k===0&&k>1;
      const x=i*unit;
      const stroke=header?'#314d57':edge?'#516c76':'#fff';
      const width=header||edge?(G.size>=12?2.7:2):1.1;
      lines+=`<path d="M${x} 0V${w}M0 ${x}H${w}" stroke="${stroke}" stroke-width="${width}"/>`;
    }
    return `<svg class="color-grid" viewBox="0 0 ${w} ${w}" aria-hidden="true">${cells}<g pointer-events="none">${lines}${labels}</g></svg>`;
  }

  function card(h,family) {
    const solid=highlight&&family.length===1;
    const cluster=G.clusters(h.members,side);
    const lead=h===family[0], open=expanded.has(family[0].id);
    let note=family.length===1?'One of a kind':family.length+' of this kind';
    if(!all&&lead&&family.length>1){
      note=`<button data-family="${h.id}" aria-expanded="${open}">${open?'Show one':family.length===2?'Show both of this kind':'Show all '+family.length+' of this kind'}${icon('chevron',14)}</button>`;
    }else if(solid)note=icon('check',16)+'Solid blocks';
    return `<article class="table-card${solid?' solid':''}">
      <button data-table="${h.id}" aria-haspopup="dialog" aria-label="Enlarge ${name(h)} · ${description(h)}${solid?' · Solid blocks':''}">
        <span class="card-top">${Draw.subgroupIcon(G,h)}
          <span><span class="group-name">${title(h)}</span><small>${description(h)}</small></span>${icon('expand',17)}
        </span>
        ${grid(cluster)}
      </button>
      <div class="family-size">${note}</div>
    </article>`;
  }
  function drawCards(){
    // A singleton conjugacy class means exactly that H is normal.
    const sections=new Map();
    root.querySelector('#question').textContent=byElement?
      'Follow the color of the identity. Where does it appear in each row and column?':prompts[G.name];
    for(const family of families){
      const h=family[0],size=h.members.length;
      const key=size===1||size===G.size?'endpoints':size;
      if(!sections.has(key))sections.set(key,[]);
      for(const item of all||expanded.has(h.id)?family:[h]){
        sections.get(key).push(card(item,family));
      }
    }
    const section=(label,cards)=>`<section class="table-section${cards.length===1?' single':''}">
      <h3>${label}</h3><div class="card-grid">${cards.join('')}</div>
    </section>`;
    let html='';
    for(const [size,cards] of sections)if(size!=='endpoints'){
      html+=section('Subgroups of order '+size,cards);
    }
    html+=section('The identity subgroup and the whole group',sections.get('endpoints'));
    root.querySelector('.gallery-results').innerHTML=html;
    visible=[...root.querySelectorAll('[data-table]')].map(el=>G.subgroups[+el.dataset.table]);
    root.querySelector('.shown-count').textContent=visible.length+' of '+G.subgroups.length;
  }
  function enlarge(id){
    const h=G.subgroups[id], pos=visible.indexOf(h),cluster=G.clusters(h.members,side);
    const heading=`<span class="group-name">${title(h)}</span> <span>${G.name} · ${description(h)}</span>`;
    const total=visible.length;
    modal(heading,`<div class="table-detail">
        <div class="detail-grid">
          <div class="grid-window" tabindex="0" role="group" aria-label="Multiplication table. Use arrow keys to inspect products.">${grid(cluster,true)}</div>
          <div class="readout"><div class="product-hint" aria-live="polite">Choose a cell to see its product.</div>
          <button data-magnify aria-pressed="false">Zoom in</button></div>
        </div>
        <div class="detail-key"><button class="primary" data-open-table="${h.id}">Open in explorer →</button>
          <h3>${side==='right'?'Left cosets '+math('gH'):'Right cosets '+math('Hg')}</h3>
          <p>Each set gives a group of rows and columns. ${byElement?'Each element has its own color.':'Each set has its own color.'}</p>
          <div class="coset-key">${cluster.blocks.map((block,i)=>`<div>
            <b>${!i?math('H'):side==='right'?m(block[0])+'H':'H'+m(block[0])}</b>
            <span style="${byElement?'':'background:'+Draw.washes[i]}">${block.map(a=>`<span style="${byElement?'background:'+tableColor(a,cluster,true):''}">${m(a)}</span>`).join('')}</span>
          </div>`).join('')}</div>
        </div>
      </div>
      <div class="detail-nav">
        <button data-step="-1">← Previous</button>
        <span>${pos+1} of ${total}</span>
        <button data-step="1">Next →</button>
      </div>`,'table-zoom');
    const dialog=document.querySelector('#dialog');
    dialog.scrollTop=0;
    dialog.querySelector('[data-open-table]').onclick=()=>openTable(G,{group:id,side,byElement});
    for(const button of dialog.querySelectorAll('[data-step]'))button.onclick=()=>{
      const delta=+button.dataset.step;
      enlarge(visible[(pos+delta+total)%total].id);
      dialog.querySelector('[data-step="'+delta+'"]').focus({preventScroll:true});
    };
    const svg=dialog.querySelector('.color-grid');
    const viewport=dialog.querySelector('.grid-window');
    const magnify=dialog.querySelector('[data-magnify]');
    magnify.onclick=()=>{
      const on=viewport.classList.toggle('magnified');
      magnify.setAttribute('aria-pressed',on);
      magnify.textContent=on?'Fit table':'Zoom in';
    };
    let row=0,col=0;
    function inspect(cell){
      if(!cell.dataset.product||cell.classList.contains('inspect'))return;
      const [a,b]=cell.dataset.product.split(',').map(Number);
      row=cluster.order.indexOf(a);
      col=cluster.order.indexOf(b);
      svg.querySelector('.inspect')?.classList.remove('inspect');
      cell.classList.add('inspect');
      dialog.querySelector('.product-hint').innerHTML=m(a)+' · '+m(b)+' = '+m(G.times(a,b));
    }
    svg.addEventListener('pointermove',e=>inspect(e.target));
    svg.addEventListener('click',e=>inspect(e.target));
    viewport.onfocus=()=>inspect(svg.querySelector('.inspect')||svg.querySelector('[data-product]'));
    viewport.onkeydown=e=>{
      if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const step=(i,k)=>Math.max(0,Math.min(i+k,G.size-1));
      const r=step(row,(e.key==='ArrowDown')-(e.key==='ArrowUp'));
      const c=step(col,(e.key==='ArrowRight')-(e.key==='ArrowLeft'));
      const cell=svg.querySelector(`[data-product="${cluster.order[r]},${cluster.order[c]}"]`);
      inspect(cell);
      cell.scrollIntoView({block:'nearest',inline:'nearest'});
    };
  }

  function cosets(group,style){
    const [r,f]=group.rf, label=a=>math(group.word(a,style));
    const pair=a=>'{'+label(r)+', '+label(a)+'}';
    modal('What is a coset?',`<p>Start with a subgroup <i>H</i>. Multiply every member by the same group element <i>g</i>. The resulting set is a <b>coset</b>. The side where you write <i>g</i> gives the coset its name.</p>
      <h3>Try it with the ${group.shape.toLowerCase()}</h3>
      <p>Take <i>H</i> = {${label(0)}, ${label(f)}} and <i>g</i> = ${label(r)}.</p>
      <p><b>Left coset</b> &nbsp; ${math('gH')} = ${label(r)}<i>H</i> = ${pair(group.times(r,f))}<br>
      <b>Right coset</b> &nbsp; ${math('Hg')} = <i>H</i>${label(r)} = ${pair(group.times(f,r))}</p>
      <p>${group.rect?'These sets agree for the rectangle. Try a triangle to see how they can differ.':'Notice the different reflections. Try switching sides in the table.'} The rows and columns are grouped by these sets.</p>`);
  }
  function explainBlocks(){
    // Compare two actual blocks of the first mirror's table, including
    // the exceptional case of the rectangle, where both are solid.
    const H=[0,G.n],cluster=G.clusters(H,side);
    const sample=(rows,cols)=>{
      const cell=(a,result=false)=>`<span style="background:${result?tableColor(a,cluster,false):'#f0f4f4'}">${m(a)}</span>`;
      return `<div class="sample-block"><span>·</span>${cols.map(a=>cell(a)).join('')}
        ${rows.map(a=>cell(a)+cols.map(b=>cell(G.times(a,b),true)).join('')).join('')}</div>`;
    };
    const second=cluster.blocks[1];
    modal('Why are some blocks solid?',`<p>Look at two blocks from the ${G.shape.toLowerCase()} table for <i>H</i> = {${m(0)}, ${m(G.n)}}. Each coset has its own color.</p>
      <div class="sample-pair">${sample(H,H)}${side==='right'?sample(H,second):sample(second,H)}</div>
      <p>The first block is solid because every product of two moves in <i>H</i> stays in <i>H</i>. ${G.rect?'The second is solid too. All four answers belong to the same coset.':'In the second block the answers fall into two different cosets. That gives two colors.'}</p>
      <h3>When is every block solid?</h3>
      <p>Switch between left and right cosets. If ${math('gH')} and ${math('Hg')} are the same set for every move <i>g</i>, the subgroup <i>H</i> is called <b>normal</b>. Then the two cosets you start with determine the coset of the answer.</p>
      <p>These are exactly the tables with all blocks solid. You can replace each block with one colored square to get the table of a <b>quotient group</b>.</p>
      <p>${families.filter(f=>f.length===1).length} of the ${G.subgroups.length} subgroups here are normal. Each is alone in its family.</p>`);
  }
  function learn(topic){
    if(topic==='cosets')return cosets(G,notation);
    if(topic==='family'){
      const square=makeGroup(4);
      const mirror=a=>Draw.subgroupIcon(square,square.subgroups.find(h=>h.gens.length===1&&h.gens[0]===a));
      return modal('One of each kind',`<p>A <b>subgroup</b> is a set of moves that forms a group on its own. Its <b>order</b> is the number of moves, counting the identity.</p>
      <h3>Try turning a square</h3>
      <div class="mirror-demo" aria-hidden="true">${mirror(4)} → ${mirror(6)}<span></span>${mirror(5)}</div>
      <p>A quarter-turn takes the vertical mirror to the horizontal mirror. Those two subgroups belong to one family. No symmetry of the square takes either mirror to a diagonal.</p>
      <p>To compare two subgroups, look for a symmetry that lines up all their mirrors at once and check that they have the same rotations.</p>
      <p>Mathematicians call each family a <b>conjugacy class of subgroups</b>. In symbols, its members are the subgroups <i>gHg</i><sup>−1</sup> as <i>g</i> runs through the group.</p>
      <p>The ${G.shape.toLowerCase()} has <b>${G.subgroups.length} subgroups</b> in <b>${families.length} families</b>, including the identity subgroup <i>C</i>₁ and the whole group <i>G</i>.</p>`);
    }
    explainBlocks();
  }

  root.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    const d=button.dataset;
    if(d.learn)return learn(d.learn);
    if(d.table!==undefined)return enlarge(+d.table);
    if(d.dismiss!==undefined){
      root.querySelector('.investigate').hidden=true;
      return;
    }
    if(d.family!==undefined){
      const id=+d.family;
      if(expanded.has(id))expanded.delete(id);else expanded.add(id);
      drawCards();
      root.querySelector('[data-family="'+id+'"]').focus({preventScroll:true});
      return;
    }
    if(d.setting==='family'){all=!!+d.index;expanded.clear()}
    if(d.setting==='side')side=+d.index?'left':'right';
    if(d.setting==='color'){byElement=!!+d.index;if(byElement)highlight=false}
    if(d.highlight!==undefined){
      highlight=!highlight;
      if(highlight)byElement=false;
    }
    const selected={family:+all,side:+(side==='left'),color:+byElement};
    for(const b of root.querySelectorAll('[data-setting]'))b.setAttribute('aria-pressed',+b.dataset.index===selected[b.dataset.setting]);
    root.querySelector('[data-highlight]').setAttribute('aria-pressed',highlight);
    drawCards();
  });
  root.addEventListener('change',event=>{
    if(event.target.id==='entries'){entries=event.target.checked;drawCards()}
  });
  return {show,cosets};
}
