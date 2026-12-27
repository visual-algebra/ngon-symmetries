function showWords(ui,G,start){
  const {root,shapeTitle,pick,hint,icon}=ui;
  let mode='compare',pair=start==='st'?'st':'rf',words,step,timer,shortest;
  const gens=()=>G[pair];
  const letters=()=>pair.split('');
  const path=w=>Relations.moves(G,gens(),w);
  const end=w=>G.product(path(w));
  const storage=()=>['relations',G.name,pair].join('.');
  const fmt=w=>Relations.format(w,letters(),G.rect?'e':'1');
  const math=w=>Draw.math(fmt(w));
  const gLabel=a=>Draw.math(G.word(a,G.rtl?'fr':'rf'));
  const find=q=>root.querySelector(q);
  function seed(){
    words=[[],[]];shortest=false;step=null;
    if(mode==='compare'){
      words=pair==='rf'?[[1,2],[2,...Array(G.n-1).fill(1)]]:
        [1,2].map(a=>Array.from({length:G.n},(_,i)=>i%2?3-a:a));
    }else if(mode==='simplify')puzzle();
  }
  function puzzle(){
    const old=words[0].join();
    do{
      words=[Array.from({length:G.n+5},()=>Math.random()<.5?1:2),[]];
    }while(!end(words[0])||words[0].join()===old);
    shortest=false;
  }
  function stop(){clearInterval(timer);timer=null;step=null}
  function editor(i){
    const locked=i===0&&mode==='simplify';
    const title=mode==='compare'?'Path '+(i?'B':'A'):mode==='simplify'?i?'Your shorter word':'Original word':'Build a loop';
    return `<div class="word-editor">
      <strong>${title}</strong>
      ${locked?`<div class="equation-band">${math(words[0])}</div>`:`<input aria-label="${title}" data-word="${i}" maxlength="200" spellcheck="false" autocomplete="off" placeholder="Identity">`}
      <div class="lab-line">
        ${locked?'<button data-word-action="new">New word</button>':letters().map((a,j)=>`<button data-add-letter="${j+1}" data-slot="${i}" class="move-key" style="--key:${Draw.color(G,gens()[j])}">${Draw.math(a)}</button>`).join('')+
        `<button data-add-letter="undo" data-slot="${i}">Undo</button><button data-add-letter="clear" data-slot="${i}">Clear</button>`}
        <button data-play-word="${i}">${icon('play',14)}Replay</button>
      </div></div>`;
  }
  function render(){
    stop();
    root.innerHTML=shapeTitle(G,'words','Words, paths, and relations','Follow the letters '+(G.rtl?'right to left':'left to right')+'. Each path starts at home.')+
      `<div class="lab-line mode-row">${pick('Activity',[['compare','Compare words'],['loops','Find relations'],['simplify','Simplify a word']],mode)}
      ${pick('Generators',[['rf','r, f'],['st','s, t']],pair)}</div>`+
      hint(mode==='compare'?'Change one letter. Which different words lead to the same numbered polygon?':
        mode==='loops'?'Find a nonempty word that takes you home. Can you find one using both generators?':
        'Use only the two forward moves. Can you reach the same vertex with fewer letters?')+
      `<div class="word-layout">
        <section class="panel lesson-body">${editor(0)}${mode==='loops'?'':editor(1)}
          <div id="word-error" role="alert"></div>
          <div class="lab-line">
            ${mode==='compare'?'<button class="accent" data-play-word="both">Replay together</button>':''}
            ${mode==='simplify'?'<button data-word-action="short">Show shortest</button>':'<button data-word-action="save">Save relation</button>'}
            <button data-word-action="stop" hidden>Stop</button>${AnimationExport.button}
          </div><div id="comparison" aria-live="polite"></div>
          <a class="to-lesson" href="#presentations/${G.name}/${pair}">Try a group presentation →</a>
        </section>
        <div class="word-panels ${mode==='loops'?'one':''}">${(mode==='loops'?[0]:[0,1]).map(i=>`<section class="panel path-pane" data-path="${i}">
          <div class="sub-head"><h3>${i?'Path B':'Path A'}</h3><div class="path-position"></div></div>
          ${Atlas.svg(G,gens(),{notation:G.rtl?'fr':'rf'})}<div class="path-foot"></div></section>`).join('')}
          ${mode==='loops'?'<section class="panel lesson-body"><h3>Relations found</h3><div id="saved"></div></section>':''}
        </div></div>${mode==='compare'?'<section class="panel lesson-body notebook"><h3>Relations found</h3><div id="saved"></div></section>':''}`;
    sync();paint();saved();
  }
  function saved(){
    const box=find('#saved');if(!box)return;
    const data=Notebook.read(storage()).filter(s=>/^[rfstve0-9⁻⁰¹²³⁴⁵⁶⁷⁸⁹ =]+$/.test(s));
    box.innerHTML=data.length?data.map(s=>`<span>${Draw.math(s)}</span>`).join('')+
      '<button data-word-action="erase">Clear list</button>':'Saved equations for this pair will appear here.';
  }
  function sync(){
    for(const el of root.querySelectorAll('[data-word]')){
      const w=words[+el.dataset.word];el.value=w.length?fmt(w):'';
    }
    find('#word-error').textContent='';
  }
  function paint(){
    const A=end(words[0]),B=end(words[1]),together=A===B;
    const answer=G.paths(gens()).get(A).map(a=>gens().indexOf(a)+1);
    if(G.rtl)answer.reverse();
    const valid=!find('#word-error').textContent;
    if(mode!=='simplify')find('[data-word-action="save"]').disabled=!valid||!together||words[0].join()===words[1].join();
    let result=together?'Same endpoint.':'Different endpoints.';
    if(mode==='loops')result=!words[0].length?'Choose a letter to begin.':A?'Keep going to close the path.':'Back home! You found a relation.';
    if(mode==='simplify'){
      result=!together?'Try reaching '+gLabel(A)+'.':words[1].length===answer.length?'You found a shortest word!':words[1].length<words[0].length?'Shorter! Can you go further?':'Same endpoint. Try fewer moves.';
      if(shortest)result+='<p>A shortest word is '+math(answer)+'.</p>';
    }
    find('#comparison').innerHTML=valid?result:'';
    find('[data-word-action="stop"]').hidden=!timer;
    for(const pane of root.querySelectorAll('[data-path]')){
      const i=+pane.dataset.path;
      const moves=path(words[i]);
      const at=step&&(step.id==='both'||+step.id===i)?Math.min(step.n,moves.length):moves.length;
      pane.querySelectorAll('.on-route,.is-tracked,.last-step').forEach(v=>v.classList.remove('on-route','is-tracked','last-step'));
      let x=0;
      for(const [index,a] of moves.slice(0,at).entries()){
        const next=G.mul(x,a),forward=gens().includes(a),g=forward?a:G.inverse(a);
        let [u,v]=forward?[x,next]:[next,x];
        if(G.order(g)===2&&u>v)[u,v]=[v,u];
        const edge=pane.querySelector('[data-link="'+[u,v,g].join(' ')+'"]');
        edge.classList.add('on-route');if(index===at-1)edge.classList.add('last-step');
        x=next;
      }
      pane.querySelector('[data-vertex="'+x+'"]').classList.add('is-tracked');
      const visible=G.rtl?words[i].slice(words[i].length-at):words[i].slice(0,at);
      pane.querySelector('.path-position').innerHTML=gLabel(x)+' '+Draw.mini(G,x);
      pane.querySelector('.path-foot').innerHTML=math(visible)+'<small>'+at+' of '+moves.length+' moves</small>';
    }
  }
  function play(id){
    stop();if(find('#word-error').textContent)return;
    step={id,n:0};
    const max=id==='both'?Math.max(...words.map(w=>w.length)):words[+id].length;
    timer=setInterval(()=>{
      if(!find('.word-layout')||!host.isConnected){stop();return}
      step.n++;
      if(step.n>=max)stop();
      paint();
    },470);
    paint();
    AnimationExport.watch('Words and paths · '+G.name,()=>AnimationExport.snapshot(
      host.querySelectorAll('.word-panels svg:not(svg svg)')),470*max+150);
  }
  seed();render();
  // Delegate only on this activity. Replacing the contents on mode changes
  // keeps the wrapper and its event handlers alive.
  const host=document.createElement('div');
  host.className='word-host';host.append(...root.childNodes);root.append(host);
  function refresh(){
    render();host.replaceChildren(...root.childNodes);root.append(host);
  }
  host.oninput=e=>{
    if(e.target.dataset.word===undefined)return;
    stop();
    try{
      for(const input of host.querySelectorAll('[data-word]')){
        const text=input.value.trim();
        const parsed=text?Relations.parse(text,letters()):[];
        if(mode==='simplify'&&parsed.some(a=>a<0))throw Error('Use forward moves for this puzzle.');
        words[+input.dataset.word]=parsed;
      }
      find('#word-error').textContent='';
    }catch(err){find('#word-error').textContent=err.message}
    paint();
  };
  host.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    const d=b.dataset;
    if(d.playWord!==undefined)return play(d.playWord);
    stop();
    if(d.choice){
      if(['rf','st'].includes(d.choice))pair=d.choice;else mode=d.choice;
      seed();refresh();return;
    }
    if(d.addLetter){
      const w=words[+d.slot];
      if(d.addLetter==='clear')w.length=0;
      else if(d.addLetter==='undo')w.splice(G.rtl?0:-1,1);
      else if(w.length<96)G.rtl?w.unshift(+d.addLetter):w.push(+d.addLetter);
      sync();
    }
    if(d.wordAction==='new'){puzzle();refresh();return}
    if(d.wordAction==='short')shortest=true;
    if(d.wordAction==='erase'){Notebook.write(storage(),[]);saved()}
    if(d.wordAction==='save'){
      const entry=fmt(words[0])+' = '+fmt(words[1]);
      Notebook.write(storage(),[...new Set([...Notebook.read(storage()),entry])]);saved();
    }
    paint();
  };
}
