function challengeChooser(ui,page){
  const all=page==='minimal';
  ui.root.innerHTML=`<div class="challenge-intro"><h2>${all?'Find all minimal generating sets':'Find generators'}</h2>
    <p>${all?'Collect every set that generates the whole group and needs every move in the set.':'Choose a group, then add symmetries until you generate exactly the target subgroup.'}</p>
    <nav aria-label="Choose a group">${ui.shapes.map(g=>{
      const count=Notebook.read(page+'.'+g.name).length;
      return `<a href="#${page}/${g.name}">${Draw.mini(g,0)}<b>${g.name}</b>${g.shape}<small>${count?count+(all?' found':' solved'):g.size+' symmetries'}</small></a>`;
    }).join('')}</nav></div>`;
}
function startChallenge({root,dialog,modal},G,page,notation,reset){
  const triple=page==='triple',all=triple||page==='minimal',id=(all?'minimal':page)+'.'+G.name,full=G.subgroups.at(-1);
  const m=a=>Draw.math(G.word(a,notation));
  const set=s=>'{'+s.map(m).join(',  ')+'}';
  const proper=G.subgroups.filter(h=>h.members.length>1&&h!==full);
  const find=q=>root.querySelector(q);
  let difficulty='beginner',target=full,attempt=[],found=new Set(Notebook.read(id)),filter=0,local=true;
  const key=()=>difficulty+'-'+target.id;
  const solutions=()=>Lessons.minimal(G,target).filter(s=>!triple||s.length===3);
  const task=find('#challenge');
  task.innerHTML=`<div class="task-main"><div class="lab-line">
    ${all?'':`<select id="difficulty" aria-label="Challenge level"><option value="beginner">Beginner · whole group</option>
     <option value="intermediate">Intermediate · subgroups</option><option value="advanced">Advanced · fewest moves</option></select>`}
     <strong id="goal"></strong></div><div id="feedback" role="status"></div></div>
    <div class="lab-line"><button data-task="retry">Try again</button>
      <button data-task="hint">Hint</button><button data-task="answer">Show a solution</button>
      ${all?'':'<button data-task="new">New target</button>'}
      <button data-task="check" class="accent">${all?'Check and save':'Check answer'}</button></div>`;
  const progress=find('#progress');
  const msg=(s,good=false)=>{
    find('#feedback').innerHTML=s;
    find('#feedback').classList.toggle('correct',good);
  };
  function update(gens){
    attempt=gens;
    const result=Lessons.assessment(G,target,gens);
    const advanced=difficulty==='advanced';
    find('#goal').innerHTML=triple?'Generate Hex with exactly 3 necessary moves':all?found.size+' of '+solutions().length+' found':
      (target===full?'Generate '+G.name:'Reach exactly '+set([...target.members].sort((a,b)=>a-b)))+(advanced?' with the fewest generators':'');
    // Keep the usual lattice labels. Only the target's own generators
    // would give away a solution to a proper-subgroup challenge.
    const solved=result.exact&&(!advanced||gens.length===solutions()[0].length);
    for(const node of root.querySelectorAll('#lat-panel [data-h]')){
      const goal=+node.dataset.h===target.id;
      const mask=goal&&target!==full&&!solved&&!found.has(key());
      node.classList.toggle('goal-node',goal);
      node.classList.toggle('hide-generators',mask);
      node.dataset.name??=node.getAttribute('aria-label');
      node.setAttribute('aria-label',(goal?'Target subgroup, ':'')+(mask?'order '+target.members.length:node.dataset.name));
    }
    if(result.extra.length)msg(m(result.extra[0])+' is outside the target. Try removing a move.');
    else if(!result.exact)msg(result.count+' of '+target.members.length+' target elements reached.');
    else if(triple&&gens.length!==3)msg('You reached Hex with '+gens.length+' moves. Try a set of size 3.');
    else if(all&&result.removable.length)msg('You reached every element. Can you remove a move?');
    else if(advanced&&gens.length>solutions()[0].length)msg('You reached the target! Try using fewer generators.');
    else msg(all?'All elements reached. Check your set to add it to the collection.':'Target reached! Check your answer.',true);
  }
  function collection(){
    const items=all?solutions().filter(gs=>found.has(Atlas.key(gs))):[];
    const sizes=[...new Set(solutions().map(s=>s.length))];
    progress.innerHTML=`<div class="lab-line">
      <h3>${all?'My Cayley graphs':'My progress'}</h3>
      <span>${all?triple?(items.length?'Solved · '+items.length+' triples collected':'Find one triple'):items.length+' of '+solutions().length+' sets':found.size+' of '+(1+proper.length*2)+' targets solved'}</span>
      ${all&&sizes.length>1?`<select aria-label="Filter collected sets" id="set-filter"><option value="0">All sizes</option>${sizes.map(n=>`<option value="${n}" ${filter===n?'selected':''}>${n} generators</option>`).join('')}</select>`:''}
      <button data-task="library">Clear progress</button></div>
      <small>${local?'Progress is saved in this browser.':'Browser storage is unavailable. Progress lasts only for this visit.'}</small>
      ${all?`<div class="my-graphs">${items.filter(s=>!filter||filter===s.length).map(gs=>`<button data-collected="${Atlas.key(gs)}">${set(gs)}${Atlas.svg(G,gs,{notation})}</button>`).join('')}</div>`:''}`;
  }
  function save(value){
    found.add(value);local=Notebook.write(id,[...found]);
    filter=0;collection();update(attempt);
  }
  function newTarget(){
    const old=target;
    const other=proper.filter(h=>h!==old);
    const fresh=other.filter(h=>!found.has(difficulty+'-'+h.id));
    target=difficulty==='beginner'?full:(fresh.length?fresh:other)[0];
    find('[data-task="new"]').hidden=difficulty==='beginner';
    reset();collection();
  }
  function actions(e){
    const b=e.target.closest('button');if(!b)return;
    const {task:action,collected}=b.dataset;
    if(collected){
      const gens=collected.split(',').map(Number);
      modal('My generating set · '+G.name,`<div class="large-graph">${set(gens)}${Atlas.svg(G,gens,{notation})}</div>`,'graph-zoom');
      return;
    }
    const list=solutions(),next=list.find(s=>!all||!found.has(Atlas.key(s)));
    const {extra,exact,removable}=Lessons.assessment(G,target,attempt);
    if(action==='retry')reset();
    if(action==='new')newTarget();
    if(action==='library'){
      modal('Clear progress for '+G.name+'?',`<p>${all?'The minimal set collection for '+G.name+' will be cleared, including any triples.':'Only this challenge for '+G.name+' will be cleared.'}</p><button class="primary" id="confirm-clear">Clear progress</button>`);
      dialog.querySelector('#confirm-clear').onclick=()=>{found.clear();filter=0;Notebook.write(id,[]);reset();collection();dialog.close()};
    }
    if(action==='hint'){
      if(triple&&!attempt.length)return msg('Look for two rotations that work together to generate all six turns, though neither does alone. Add a reflection.');
      if(extra.length)msg('Remove '+m(attempt.find(g=>!target.members.includes(g)))+'. It is outside the target.');
      else if(removable.length)msg('Try removing '+m(removable[0])+'. The reachable set stays the same.');
      else if(!next)msg('You found them all!',true);
      else if(difficulty==='advanced'&&attempt.length>list[0].length)msg('There is a solution with '+list[0].length+' generators.');
      else{
        const compatible=list.find(s=>(!all||!found.has(Atlas.key(s)))&&attempt.every(g=>s.includes(g)));
        const move=compatible?.find(g=>!attempt.includes(g));
        msg(move?'Try adding '+m(move)+'.':'Try starting a new set with '+m(next[0])+'.');
      }
    }
    if(action==='answer')msg(next?'One solution is '+set(next)+'. Select it to try the moves.':'You found them all!');
    if(action!=='check')return;
    if(!exact){update(attempt);return}
    if(triple&&attempt.length!==3){update(attempt);return}
    if(!all){
      if(difficulty==='advanced'&&attempt.length>list[0].length)return msg('The target can be reached with fewer generators.');
      save(key());msg('Solved! '+(difficulty==='beginner'?'Try the intermediate level.':'Try a new target.'),true);
    }else if(removable.length)msg('Every move must be needed. Try removing '+m(removable[0])+'.');
    else if(triple){
      save(Atlas.key(attempt));msg('Solved! Every move is needed in your triple, even though a pair can also generate Hex.',true);
    }else if(found.has(Atlas.key(attempt)))msg('Already collected. Changing the order gives the same set.');
    else{
      save(Atlas.key(attempt));
      msg(found.size===list.length?'Complete! You found every minimal generating set.':
        attempt.length>list[0].length?'Saved! This set is minimal, although a smaller generating set exists.':'Saved! Your Cayley graph is in the collection below.',true);
    }
  }
  task.onclick=progress.onclick=actions;
  task.onchange=e=>{difficulty=e.target.value;newTarget()};
  progress.onchange=e=>{filter=+e.target.value;collection()};
  if(!all)find('[data-task="new"]').hidden=true;
  collection();
  return {update};
}
