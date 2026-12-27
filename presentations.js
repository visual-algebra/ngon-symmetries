// Interactive presentations for an involution acting on a rotation,
// and for a pair of involutions. Zero period denotes an infinite graph.
function showPresentations(ui,G,start,challenge=false){
  const {root,shapeTitle,hint,icon,pick}=ui;
  const sup=i=>String(i).split('').map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
  const power=i=>!i?'':i===1?'r':'r'+sup(i);
  const red='#df2621',blue='#163ff1',green='#259403';
  const id=G.rect?'e':'1';
  const names=['s','t'],drafts=[];
  const alternating=(len,j=0)=>Array.from({length:len},(_,i)=>names[(i+j)%2]).join('');
  const comparing=start==='compare'&&!G.rect&&!challenge;
  const initialK=comparing||G.n===3?G.n-1:-1;
  let wide=false;
  let mirrors=start==='st',k=initialK,walk=[],proof=0,model;
  const twoFlips=()=>mirrors||result.model.kind==='mirrors';
  const first=()=>twoFlips()?0:[0,0];
  const where=()=>walk.reduce(model.move,first());
  const printed=word=>G.rtl?[...word].reverse():word;
  const formal=word=>word.map(x=>x==='R'?'r⁻¹':x==='s'?names[0]:x==='t'?names[1]:x).join('')||id;
  const relation=()=>alternating(G.n)+' = '+alternating(G.n,1);
  const change=()=>k===0?'rf = f':'rf = f'+power(k);
  const pMath=s=>'<span class="math">'+s.replace(/[a-z]+/g,'<i>$&</i>')+'</span>';
  const diagramWord=(i,j)=>{
    if(!twoFlips()){
      const a=power(i);
      return (j?(G.rtl?'f'+a:a+'f'):a)||id;
    }
    const len=model.d&&i>model.d?i-2*model.d:i;
    if(!len)return id;
    const a=alternating(Math.abs(len),+(len<0));
    return G.rtl?[...a].reverse().join(''):a;
  };
  const shape=G.shape.toLowerCase();
  const objective='Define the symmetry group of the '+shape+' using two generators.';
  const goal='Start with the free group. Add relations that hold for the '+shape+
    ' and watch the Cayley graph collapse to '+G.size+' vertices, one for each symmetry.';
  root.innerHTML=shapeTitle(G,challenge?'present':'presentations',(challenge?'Find a minimal presentation':'Group presentations')+' · '+G.name,objective)+
    hint(challenge?'Get exactly '+G.size+' vertices. Then switch off one relation at a time. Does the group change each time?':goal)+
    `<div class="lesson-grid" id="presentation">
      <section class="panel lab-editor">
        <div class="sub-head"><h3>${G.shape} · ${G.size} symmetries</h3><div><button data-lab="help">${icon('help',17)}Help</button></div></div>
        <div class="lesson-body">
          <div class="shape-reference">
            <div id="target-polygon"></div>
            <div class="motion-guide"></div>
          </div>
          <div id="pair-choice"></div>
          <div class="equation-band" id="formula"></div>
          <div class="lab-line"><button data-lab="example" ${challenge?'hidden':''}>${G.n===3?'Load chapter example':'Load example'}</button>
            <button data-lab="empty">Start free</button><button data-lab="undo">Undo edit</button></div>
          <details id="flip-comparison" ${comparing?'open':''}>
            <summary>Compare flip rules</summary>
            <div id="flip-cases"></div>
          </details>
          <form id="relation-form">
            <label for="relation-text">Relation in ${G.name} <small>· target order ${G.size}</small></label>
            <div><input id="relation-text" maxlength="200" spellcheck="false" autocorrect="off" autocomplete="off"><button id="submit-relation" class="accent">Add relation</button></div>
            <div role="status" id="relation-note"></div>
          </form>
          <div id="saved-rules"></div>
          <div id="rules"></div>
          <div id="variant" class="lab-line"></div>
          <div id="outcome" aria-live="polite"></div>
          <div id="proof"></div>
          <details id="history"><summary></summary><div id="edit-steps"></div></details>
          <div class="lesson-links"><a href="#words/${G.name}">Words and paths →</a>
          <a href="#${challenge?'presentations':'present'}/${G.name}">${challenge?'Explore presentations':'Try the challenge'} →</a>
          ${!challenge&&G.n!==3?'<a href="#presentations/Tri">Try the triangle example →</a>':''}</div>
        </div>
      </section>
      <section class="panel">
        <div class="sub-head"><h3>Cayley graph</h3><div><span id="order-result"></span><button data-lab="zoom" hidden>Zoom out</button></div></div>
        <div class="projection-tools">
          <label class="check"><input type="checkbox" id="paint-images">Color by symmetry in ${G.name}</label>
          <label class="check"><input type="checkbox" id="animate-merge" checked>Animate collapse</label>
          <button data-lab="replay-merge" hidden>Replay</button>${AnimationExport.button}
        </div>
        <div id="projection-key" hidden>
          <div id="image-keys" aria-label="Highlight a symmetry"></div>
          <div class="projection-line">
            <span id="image-caption"></span>
            <label class="check"><input type="checkbox" id="original-words">Show original words</label>
          </div>
          <button data-lab="preview-merge">Preview collapse to ${G.name}</button>
          <button data-lab="leave-preview" hidden>← Back to my graph</button>
        </div>
        <div id="pres-graph"></div>
        <div class="preview-footer" hidden><strong>${G.name} · ${G.size} elements</strong>
          <span>Preview only. Your relations and path are unchanged.</span>
          <button data-lab="leave-preview">Back to my graph</button>
        </div>
        <div class="lesson-body walk-controls">
          <h3>Move around</h3>
          <div class="lab-line" id="walk-buttons"></div>
          <div id="walk-readout" role="status"></div>
          <small id="walk-help"></small>
        </div>
      </section>
    </div>`;
  const find=q=>root.querySelector(q);
  const proofRows=[
    ['rf = fr²','Keep this rule and f² = 1. Can we recover r³ = 1?'],
    ['frf = r²','Multiply both sides on the left by f.'],
    ['(frf)² = r⁴','Square both sides.'],
    ['fr²f = r⁴','Cancel the middle pair of flips.'],
    ['(rf)f = r⁴','Replace fr² with rf using the original rule.'],
    ['r = r⁴','Cancel the last two flips.'],
    ['1 = r³','Cancel r on the left. The order relation follows from the other two.']
  ];
  const alphabet=()=>mirrors?['s','t']:['r','f'];
  const gen=()=>mirrors?G.st:G.rf;
  const projection=createProjection(find,G,gen,start);
  let preview=false;
  const fmt=w=>Relations.format(w,alphabet(),id);
  const readable=r=>fmt(r.left)+' = '+fmt(r.right);
  const key=r=>[r.left.join(','),r.right.join(',')].sort().join('=');
  const label=a=>Draw.letters(G.word(a,G.rtl?'fr':'rf'));
  const defaults=()=>mirrors?[names[0]+'²='+id,names[1]+'²='+id,relation()]:
    ['r'+sup(G.n)+'=1','f²=1',change()];
  const parsed=text=>Relations.check(G,gen(),alphabet(),text);
  const load=()=>defaults().map(t=>parsed(t).rows[0]);
  let rows=start==='example'||comparing?load():[],prior=[],editing=-1,result,standard=false;
  let edit=rows.length?'Example':'Free group';
  const active=()=>rows.filter(row=>!row.off);
  const field=find('#relation-text');
  const status=find('#relation-note');
  const sizeText=n=>n===null?'?':n===Infinity?'∞':String(n);
  function snapshot(){
    return {rows,k,edit,order:sizeText(result.model.size)};
  }
  function modify(next,description,nextK=k){
    prior.push(snapshot());
    rows=next;k=nextK;edit=description;editing=-1;field.value='';status.textContent='';
    controls();
  }
  function showHistory(){
    const history=find('#history');
    history.hidden=!prior.length;
    history.querySelector('summary').textContent='Edit history · '+(prior.length+1)+' steps';
    if(!history.open){find('#edit-steps').replaceChildren();return}
    const steps=[...prior,snapshot()];
    find('#edit-steps').innerHTML='<p>Select a step to restore its relations and graph. Undo edit takes you back.</p>'+
      steps.map(({rows,order,edit},i)=>{
        const rules=rows.filter(r=>!r.off).map(readable);
        const current=i===steps.length-1;
        return `<button data-restore="${i}" ${current?'aria-current="step" disabled':''}>
          <span>${i+1}. ${edit}</span><b>Order ${order}</b>
          <span class="step-rules">${rules.length?pMath(rules.join(',  ')):'No active relations'}</span></button>`;
      }).reverse().join('');
  }
  find('#history').ontoggle=showHistory;
  const period=power(G.n)+' = 1';
  const flipRule=m=>'rf = f'+power(m);
  function caseRules(m,include){
    const rules=[period,'f² = 1',flipRule(m)].map(text=>parsed(text).rows[0]);
    rules[0].off=!include;
    return rules;
  }
  function compareRules(){
    const box=find('#flip-comparison');
    box.hidden=mirrors||challenge||G.rect;
    if(box.hidden)return;
    const n=G.n,m=n-1,d=m*m-1;
    const selected=active().map(key).sort().join('|');
    const cell=(exponent,include)=>{
      const example=caseRules(exponent,include).filter(row=>!row.off);
      const current=selected===example.map(key).sort().join('|');
      const order=sizeText(Relations.analyse(example).model.size);
      return `<button data-case="${exponent}" data-period="${+include}" aria-pressed="${current}"
        aria-label="${flipRule(exponent)}, ${include?'with':'without'} ${period}, order ${order}">${order}</button>`;
    };
    const open=find('#flip-why')?.open;
    find('#flip-cases').innerHTML=`<p>Keep ${pMath('f² = 1')}. Choose an order to load those relations and see the graph.</p>
      <div class="flip-grid">
        <strong>Flip rule</strong><span>With<br>${pMath(period)}</span><span>Without<br>${pMath(period)}</span>
        ${[m,-1].map(j=>pMath(flipRule(j))+cell(j,true)+cell(j,false)).join('')}
      </div>
      <details id="flip-why" ${open?'open':''}><summary>Why do the orders differ?</summary>
        <p>With ${pMath(period)}, the powers ${pMath(power(m))} and ${pMath('r⁻¹')} agree. Now drop ${pMath(period)}.</p>
        <p>The first rule gives ${pMath('frf = '+power(m))}. Flipping twice takes us back to ${pMath('r')}.</p>
        <div class="proof-line">${pMath('r = f'+power(m)+'f = ('+power(m)+')'+sup(m)+' = '+power(m*m))}</div>
        <p>Cancel one turn to get ${pMath(power(d)+' = 1')}. ${n===3?'That recovers the missing rule!':'This allows '+d+' different turns. In particular, '+pMath(power(n))+' need not be the identity.'}</p>
        <p>With the inverse rule, flipping twice gives ${pMath('r = (r⁻¹)⁻¹ = r')}. The ladder can extend forever.</p>
        <details><summary>Why exactly ${2*d} elements?</summary>
          <p>Move every flip to the right and cancel pairs of flips. That leaves at most ${d} turns and ${d} turns followed by a flip.</p>
          <p>To see that all ${2*d} are possible, number two rows of ${d} positions starting at 0. Wrap around each row. Let ${pMath('r')} advance one place on top and ${m} places below. Let ${pMath('f')} switch rows at the same number. These moves satisfy both rules because ${m} × ${m} = ${d} + 1. From the top left, the words reach all ${2*d} positions.</p>
        </details>
        <p>For an ${pMath('n')}-gon, the first rule forces ${pMath('n(n − 2)')} turns to bring you home. Only for the triangle does that recover the original turn relation.</p>
        <a href="#presentations/${n===3?'Sq':'Tri'}/compare">Compare with the ${n===3?'square':'triangle'} →</a>
      </details>`;
  }
  function explain(){
    const {model:M,status:flags}=result;
    const count=M.size,correct=count===G.size;
    const redundant=flags.indexOf('redundant'),unsure=flags.includes('unknown');
    const slide=!mirrors&&G.n===3&&M.kind==='rotation'&&M.k===2&&active().some(r=>readable(r)==='f² = 1')&&active().some(r=>readable(r)==='rf = fr²');
    const name=correct?G.name+' · '+count+' elements':count===Infinity?'Infinitely many elements':count===null?'Size undetermined':count+' elements · larger than '+G.name;
    const minimum=redundant>=0?'Not minimal':unsure?'Minimality undetermined':flags.length?'Minimal relations':'No relations';
    const cyclic=n=>n?'C'+String(n).replace(/[0-9]/g,x=>'₀₁₂₃₄₅₆₇₈₉'[x]):'ℤ';
    const dihedral=M.kind==='mirrors'||M.kind==='rotation'&&M.k===-1;
    const group=correct?'':M.kind==='free'?(M.orders.every(n=>!n)?'Free group F₂':M.orders.map(cyclic).join(' ∗ ')):
      dihedral?!M.d?'Infinite dihedral group':M.d<=8?makeGroup(M.d).name:'Dihedral group':'';
    const conclusion=group?group+' · '+name:name;
    const note=redundant>=0?'Remove '+pMath(readable(active()[redundant]))+' and the group stays the same. Test again after each removal.':
      unsure?'Some rules could not be decided.':flags.length?'Removing any single rule changes the group.':'There are no rules to remove.';
    const flipExplanation=M.kind==='rotation'&&M.k===-1&&M.d?
      'The flip reverses each turn. Flipping twice gives the original turn, so the other rules must determine how many turns bring you home.':
      M.reason?.replace(/r\^(-?\d+)/g,(_,n)=>power(+n));
    const reason=slide?'The flip rule and f² = 1 force r³ = 1. Switch off r³ = 1 and try the other flip rule.':!flags.length?'With no relations you have the free group on two generators.':flipExplanation;
    const goal=!challenge?'':correct?(redundant>=0?'Right group! Remove a redundant rule.':unsure?'Right group! Minimality is still undecided.':'Solved! Every relation is necessary.'):count===null?'Order still undecided.':'Keep going. Aim for '+G.size+' elements.';
    find('#outcome').innerHTML=`${goal?'<p class="presentation-goal">'+goal+'</p>':''}<strong>${conclusion}</strong> <span class="verdict">${minimum}</span>
      <p>${note}</p><p>${mirrors&&M.kind==='rotation'?reason.replace(/\br\b/g,'s').replace('The flip','The second flip'):reason}</p>`;
    find('#proof').innerHTML=slide?`<details ${proof?'open':''}><summary>Why does r³ = 1 follow?</summary>
       <div class="proof-line">${pMath(proofRows[proof][0])}</div>
       <p>${proofRows[proof][1]}</p>
       <div class="lab-line"><button data-lab="previous" ${!proof?'disabled':''}>← Back</button>
       <span>${proof+1} of ${proofRows.length}</span><button data-lab="next">${proof===6?'Restart':'Next →'}</button></div></details>`:'';
  }
  function controls(){
    const before=!preview&&result?projection.capture():null;
    preview=false;
    walk=[];proof=0;
    result=Relations.analyse(active());
    const M=result.model;
    // Only use a polygon graph when its order proves the surjection is an isomorphism.
    standard=M.size===G.size||(['rotation','mirrors'].includes(M.kind)&&M.d<=10&&
      (M.kind==='mirrors'||M.k===-1||M.k===2&&M.d===3||M.k===3&&M.d===8));
    if(!mirrors)names.splice(0,2,'r','f');else names.splice(0,2,'s','t');
    model=twoFlips()?Lessons.mirrorModel(M.size===G.size?G.n:M.d):Lessons.rotationModel(M.size===G.size?G.n:M.d,M.size===G.size?-1:M.k??-1);
    find('#pair-choice').innerHTML=pick('Generators',[['rf','r, f · Rotation and flip'],['st','s, t · Two flips']],mirrors?'st':'rf');
    find('#formula').innerHTML=pMath('⟨ '+alphabet().join(', ')+'  |  '+active().map(readable).join(',  ')+' ⟩');
    const saved=Notebook.read(['relations',G.name,mirrors?'st':'rf'].join('.')).filter(eq=>{
      try{return /^[rfstve0-9⁻⁰¹²³⁴⁵⁶⁷⁸⁹ =]+$/.test(eq)&&!!parsed(eq).rows}catch{return false}
    });
    find('#saved-rules').innerHTML=saved.length?'<details><summary>My saved relations</summary><div class="lab-line">'+
      saved.map(eq=>`<button data-use-rule="${eq}">${pMath(eq)}</button>`).join('')+'</div></details>':'';
    let ix=0;
    find('#rules').innerHTML=rows.map((row,i)=>{
      const flag=row.off?'off':result.status[ix++];
      return `<div class="rule-row ${flag}"><label><input type="checkbox" data-rule="${i}" ${row.off?'':'checked'}>${pMath(readable(row))}</label>
        <small>${{needed:'Needed',redundant:'Redundant',unknown:'Undecided',off:'Off'}[flag]}</small>
        <button data-edit-rule="${i}" aria-label="Edit ${readable(row)}" title="Edit relation">${icon('edit',16)}</button>
        <button data-delete-rule="${i}" aria-label="Delete ${readable(row)}" title="Delete relation">${icon('close',16)}</button></div>`;
    }).join('');
    find('#order-result').textContent=M.size===null?'Target only':M.size===Infinity?'Infinite · part shown':M.size+' vertices';
    showHistory();compareRules();
    find('[data-lab="undo"]').disabled=!prior.length;
    find('[data-lab="empty"]').disabled=!rows.length;
    find('#submit-relation').textContent='Add relation';
    field.placeholder=mirrors?'('+names.join('')+')^'+G.n+'='+id:'('+alphabet().join('')+')^2=1';
    const present=[G.n-1,-1].filter(m=>active().some(r=>readable(r)===flipRule(m)));
    const swap=present.includes(k)?k:present[0];
    find('#variant').innerHTML=mirrors||swap===undefined?'':`<button data-lab="swap" data-current="${swap}">Try ${pMath(flipRule(swap===-1?G.n-1:-1))}</button>`;
    explain();paint();
    projection.transition(before,M,active());
  }
  function submit(e){
    e.preventDefault();
    try{
      const {rows:added,error}=parsed(field.value);
      if(error){
        const {left,right,a,b}=error;
        status.innerHTML=`<strong>False in ${G.name}.</strong> ${pMath(fmt(left))} gives ${pMath(label(a))}, but ${pMath(fmt(right))} gives ${pMath(label(b))}. <div class="counterexample">${Draw.mini(G,a)} ≠ ${Draw.mini(G,b)}</div>`;
        return;
      }
      const next=rows.filter((_,i)=>i!==editing);
      const insert=editing<0?next.length:editing;
      added.forEach((r,i)=>{
        const existing=next.findIndex(t=>key(t)===key(r));
        if(existing>=0){
          if(!next[existing].off)throw Error('That relation is already active.');
          next[existing]=r;
        }else next.splice(insert+i,0,r);
      });
      if(next.length>16)throw Error('Keep up to 16 rules. Delete a rule to make room.');
      modify(next,editing>=0?'Edited relation':added.length>1?'Added relations':'Added '+readable(added[0]));field.focus();
    }catch(err){status.textContent=err.message}
  }
  function graph(preview){
    const pair=preview?mirrors:twoFlips();
    const d=preview?G.n:model.d;
    const origin=pair?0:[0,0];
    const current=preview?origin:where(),points=new Map(),edges=[];
    // Use signed generator words independently of displayed abbreviations.
    const signed=key=>{
      if(pair){
        const pos=d&&key>d?key-2*d:key;
        return printed(Array.from({length:Math.abs(pos)},(_,i)=>1+((i+Number(pos<0))%2)));
      }
      const [i,j]=key;
      return printed(Array(Math.abs(i)).fill(i<0?-1:1).concat(j?[2]:[]));
    };
    const innerStep=preview||pair?-1:model.move([0,1],'r')[0];
    const word=(...args)=>preview?fmt(signed(pair?args[0]:args)):diagramWord(...args);
    const mod=i=>d?(i+d)%d:i;
    const at=(key,x,y,label)=>points.set(String(key),{x,y,label,key:String(key),w:signed(key),index:points.size});
    const connect=(a,b,c,arrow=false,arc=0)=>edges.push([String(a),String(b),c,arrow,arc]);
    const span=wide?6:3;
    const radius=!d?24:pair?Math.min(27,270/d):d<5?26:21;
    let more='';
    if(!d){
      const center=pair?current:current[0];
      for(let i=center-span;i<=center+span;i++){
        const x=300+82*(i-center);
        if(pair){
          const len=Math.abs(i),sign=i<0?1:0;
          const block=alternating(2,sign),odd=len%2;
          let label=word(i);
          if(len>5){
            const part=odd?names[sign]:'';
            label=G.rtl?part+'('+block[1]+block[0]+')'+sup(Math.floor(len/2)):'('+block+')'+sup(Math.floor(len/2))+part;
          }
          at(i,x,207,label);
          if(i<center+span)connect(i,i+1,i%2?(mirrors?green:blue):(mirrors?blue:red));
        }else{
          for(let j=0;j<2;j++){
            at([i,j],x,130+154*j,word(i,j));
            if(Math.abs(i+(j?-1:1)-center)<=span)connect([i,j],[i+(j?-1:1),j],red,true);
          }
          connect([i,0],[i,1],blue);
        }
      }
      for(const y of pair?[207]:[130,284])for(const x of [300-82*span-39,300+82*span+39])more+=`<text x="${x}" y="${y+5}" font-size="24">⋯</text>`;
    }else if(pair){
      for(let i=0;i<2*d;i++){
        const angle=G.rect&&d===2?Math.PI*(i/2-.75):(G.rtl?1:-1)*Math.PI*i/d;
        at(i,300+170*Math.cos(angle),207+170*Math.sin(angle),word(i));
        connect(i,(i+1)%(2*d),i%2?(mirrors?green:blue):(mirrors?blue:red));
      }
    }else if(d<=2){
      for(let i=0;i<d;i++){
        for(let j=0;j<2;j++)at([i,j],300+(i-(d-1)/2)*210,107+200*j,word(i,j));
        connect([i,0],[i,1],blue);
      }
      for(let j=0;j<2;j++)connect([0,j],[d-1,j],red,d===1);
    }else{
      for(let i=0;i<d;i++){
        const angle=-2*Math.PI*i/d;
        for(let j=0;j<2;j++){
          const R=j?(d>6?99:88):170;
          at([i,j],300+R*Math.cos(angle),207+R*Math.sin(angle),word(i,j));
          const step=mod(j?innerStep:1);
          connect([i,j],[mod(i+step),j],red,true,step===1?-R:step===d-1?R:0);
        }
        connect([i,0],[i,1],blue);
      }
    }
    const links=edges.map(([a,b,c,arrow,arc])=>{
      const p=points.get(a),q=points.get(b);
      let path;
      if(a===b)path=`M${p.x-21} ${p.y-19}c-75 -70 75 -70 42 0`;
      else if(arc){
        const r=Math.abs(arc),s=Math.sign(arc);
        function end(v,t,pad){
          const angle=Math.atan2(v.y-207,v.x-300)+t*s*2*Math.asin((radius+pad)/(2*r));
          return [300+r*Math.cos(angle),207+r*Math.sin(angle)];
        }
        path=`M${end(p,1,2)}A${r} ${r} 0 0 ${s>0?1:0} ${end(q,-1,12)}`;
      }else{
        const len=Math.hypot(q.x-p.x,q.y-p.y),x=(q.x-p.x)/len,y=(q.y-p.y)/len;
        path=`M${p.x+x*(radius+2)} ${p.y+y*(radius+2)}L${q.x-x*(radius+(arrow?12:2))} ${q.y-y*(radius+(arrow?12:2))}`;
      }
      return `<path data-arc="${p.index},${q.index}" stroke="${c}" stroke-width="3.8" d="${path}" fill="none" ${arrow?'marker-end="url(#pres-tip)"':''}/>`;
    }).join('');
    const nodes=[...points.values()].map(({x,y,label,key,w})=>{
      const home=key===String(origin),active=preview?Relations.end(G,gen(),w)===lastSymmetry:key===String(current);
      return `<g data-word="${w.join(',')}" transform="translate(${x} ${y})"><title>${label}</title>
        <circle r="${radius}" fill="${home?'#fff0ac':active?'#b7f2de':'#dfe1e3'}" stroke="${home?'#efb300':active?'#006d60':'#25454b'}" stroke-width="${home||active?4:2}"/>
        ${active?`<circle r="${radius+5}" fill="none" stroke="#007a68" stroke-width="2.5"/>`:''}
        ${Draw.text(label,0,0,Math.min(24,3.2*radius/label.length))}</g>`;
    }).join('');
    return `<svg viewBox="0 0 600 414" aria-label="${d?2*d+' vertices':'A window into the infinite graph'}" text-anchor="middle"><defs>
      <marker id="pres-tip" markerWidth="12" markerHeight="11" refX="1" refY="5.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L12 5.5 0 11Z" fill="${red}"/></marker></defs><g transform="${!d&&wide?'translate(300 207) scale(.55) translate(-300 -207)':''}">${links}${nodes}${more}</g></svg>`;
  }
  // Follow the same path on the polygon, even when its endpoint in
  // the free group is different from its endpoint in the target.
  let lastSymmetry=0;
  function showShape(animate){
    const path=standard?walk.map(a=>a==='r'||a==='s'?1:a==='R'?-1:2):walk;
    const a=Relations.end(G,gen(),printed(path));
    const notation=mirrors?'st':G.rtl?'fr':'rf';
    find('#target-polygon').innerHTML=Draw.stage(G,{gens:gen(),current:a,axes:true,notation,reference:alphabet()});
    const turn=G.n===7?'Turn one seventh of a circle counterclockwise':'Turn '+(360/G.n)+'° counterclockwise';
    const descriptions=mirrors?['Flip across the blue axis','Flip across the green axis']:[turn,'Flip across the blue axis'];
    find('#presentation-figure').dataset.symmetry=a;
    const guide=alphabet().map((name,i)=>{
      const alias=G.rect&&gen()[i]!==1?' = '+G.word(gen()[i]):'';
      return `<div><b style="color:${i?(mirrors?green:blue):(mirrors?blue:red)}">${pMath(name+alias)}</b><span>${descriptions[i]}</span></div>`;
    }).join('');
    find('.motion-guide').innerHTML=guide+`<div class="shape-result">In ${G.name} &nbsp;${Draw.math(G.word(a,notation))}${a===0?' · Home':''}</div>`;
    const from=lastSymmetry;
    lastSymmetry=a;
    if(!animate||from===a)return;
    const figure=find('#presentation-figure'),radius=+figure.dataset.radius,start=performance.now();
    const move=G.mul(G.inverse(from),a);
    const motion=move===G.n-1&&G.n>2?-1:move;
    function frame(now){
      if(!figure.isConnected)return;
      const t=Math.min(1,Math.max(0,(now-start)/540));
      figure.innerHTML=Draw.polygon(G,from,radius,{move:motion,t:t*t*(3-2*t)});
      if(t<1)requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    AnimationExport.watch('Symmetry · '+G.name,()=>AnimationExport.snapshot([figure.ownerSVGElement,...find('#pres-graph').querySelectorAll('svg:not(svg svg)')]),610);
  }
  function paint(step,previous){
    projection.reset();
    const animate=step!=null&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    showShape(animate);
    const motion=animate&&!standard?{step,old:find('.word-ball')}:null;
    const M=result.model,ball=!standard&&!!M.trivial;
    const known=standard||ball;
    const zoom=find('[data-lab="zoom"]');
    zoom.hidden=preview||M.size!==Infinity;
    if(M.size!==Infinity)wide=false;
    find('.preview-footer').hidden=!preview;
    if(preview){
      find('#order-result').textContent=G.name+' preview';
      find('.walk-controls').hidden=true;
      find('#pres-graph').innerHTML=graph(true);
      projection.decorate(true,true);
      return;
    }
    zoom.textContent=wide?'＋ Zoom in':'− Zoom out';
    find('#pres-graph').innerHTML=standard?graph():ball?presentationBall(M,alphabet(),G.rtl,walk,id,wide,motion):
      `<div class="target-only"><b>Partial graph</b><p>Only proven identifications are shown. More vertices may merge.</p>${presentationBall({equal:Relations.partial(active())},alphabet(),G.rtl,[],id,wide)}</div>`;
    projection.decorate(M.size===G.size,false);
    if(motion?.play)motion.play(find('.word-ball'));
    if(animate)AnimationExport.watch('Symmetry · '+G.name,()=>AnimationExport.snapshot(
      [find('#presentation-figure')?.closest('svg'),...find('#pres-graph').querySelectorAll('svg:not(svg svg)')]),700);
    if(animate&&standard&&!model.d){
      const offset=twoFlips()?where()-previous:where()[0]-previous[0];
      const svg=find('#pres-graph svg');
      const dx=offset*82*(wide?.55:1);
      if(dx)svg.querySelector(':scope > g').animate([{translate:dx+'px 0'},{translate:'0 0'}],{duration:540,easing:'ease-in-out'});
    }
    if(!known)find('#order-result').textContent=M.size===Infinity?'Infinite · partial graph':'Order unknown';
    if(ball)find('#order-result').textContent=(M.size===Infinity?'Infinite':M.size+' vertices')+' · local view';
    const colors=mirrors?[blue,green]:[red,blue];
    const moves=ball?[1,-1,2,-2].filter(g=>g>0||!M.trivial([g,g])).map(g=>[g,fmt([g]),colors[Math.abs(g)-1]]):
      twoFlips()?[['s',names[0],colors[0]],['t',names[1],colors[1]]]:[['r','r',red],['R','r⁻¹',red],['f','f',blue]];
    find('.walk-controls').hidden=!known;
    if(!known)return;
    find('#walk-buttons').innerHTML=moves.map(([a,label,c])=>`<button data-walk="${a}" class="move-key" style="--key:${c}">${pMath(label)}</button>`).join('')+
      `<button data-lab="back" ${walk.length?'':'disabled'}>Undo</button><button data-lab="clear">Clear</button>`;
    const pos=ball?null:where(),here=ball?M.trivial(printed(walk))?id:find('.word-ball > g:not(.walking-frame)').dataset.original:twoFlips()?diagramWord(pos):diagramWord(...pos);
    find('#walk-readout').innerHTML=`<div class="walk-word">Path &nbsp;${pMath(ball?fmt(printed(walk)):formal(printed(walk)))}</div>
      <strong>${walk.length} ${walk.length===1?'step':'steps'} · ${here===id?'Home':'At '+pMath(here)}</strong>`;
    const intro=ball&&M.kind==='free'&&M.orders.every(n=>!n)?
      'Follow an arrow to bring the next vertex to the center. Try '+alphabet()[0]+' and then '+alphabet()[0]+'⁻¹ to go back.':
      'Choose a move to follow its edge.';
    const guide=projection.enabled()?'The green outline follows you. Gold outlines home.':
      'Green marks your position. Gold marks home.';
    find('#walk-help').textContent=[intro,guide,ball?'Dotted edges continue beyond the picture.':'',
      G.rtl?'Read your path from right to left.':''].filter(Boolean).join(' ');
  }
  const lab=find('#presentation');
  find('#relation-form').onsubmit=submit;
  lab.onchange=e=>{
    if(e.target.id==='animate-merge'){projection.stop();return}
    if(['paint-images','original-words'].includes(e.target.id)){
      if(!projection.enabled())preview=false;
      paint();return;
    }
    if(e.target.dataset.rule===undefined)return;
    const i=+e.target.dataset.rule;
    modify(rows.map((r,j)=>i===j?{...r,off:!r.off}:r),(rows[i].off?'Enabled ':'Disabled ')+readable(rows[i]));
    find('[data-rule="'+i+'"]').focus({preventScroll:true});
  };
  lab.onclick=e=>{
    const b=e.target.closest('button');
    if(!b||b.type==='submit'&&b.form)return;
    const {choice,lab:action,walk:letter,editRule,deleteRule}=b.dataset;
    if(b.dataset.restore!==undefined){
      const i=+b.dataset.restore,saved=prior[i];
      if(saved)modify(saved.rows,'Restored step '+(i+1),saved.k);
      find('#history').open=false;
      find('#formula').scrollIntoView({block:'nearest'});
      return;
    }
    if(b.dataset.case!==undefined){
      if(b.getAttribute('aria-pressed')==='true')return;
      const m=+b.dataset.case,include=!!+b.dataset.period;
      modify(caseRules(m,include),flipRule(m)+(include?' with ':' without ')+period,m);
      find('[data-case][aria-pressed=true]').focus({preventScroll:true});
      return;
    }
    if(b.dataset.useRule){
      field.value=b.dataset.useRule;field.focus();return;
    }
    if(action==='preview-merge'){
      const before=projection.capture();
      preview=true;paint();projection.transition(before,{size:G.size},[],true);
      find('[data-lab="leave-preview"]').focus({preventScroll:true});return;
    }
    if(action==='leave-preview'){
      preview=false;paint();find('[data-lab="preview-merge"]').focus({preventScroll:true});return;
    }
    if(action==='replay-merge'){projection.replay();return}
    if(action==='zoom'){wide=!wide;paint();return}
    if(choice){
      if(mirrors===(choice==='st'))return;
      drafts[+mirrors]={rows,prior,k,edit};
      mirrors=choice==='st';
      ({rows,prior,k,edit}=drafts[+mirrors]||{rows:[],prior:[],k:initialK,edit:'Free group'});
      editing=-1;field.value='';status.textContent='';controls();
    }else if(action==='example'||action==='empty'){
      modify(action==='example'?load():[],action==='example'?'Loaded example':'Started free');
    }else if(action==='undo'){
      ({rows,k,edit}=prior.pop());editing=-1;field.value='';status.textContent='';controls();
    }else if(action==='swap'){
      const current=+b.dataset.current,nextK=current===-1?G.n-1:-1;
      const pos=rows.findIndex(r=>readable(r)===flipRule(current));
      const relation=parsed('rf=f'+power(nextK)).rows[0];
      const next=rows.slice();
      const other=rows.findIndex(r=>key(r)===key(relation));
      if(other!==-1){
        next[other]=relation;
        if(pos!==-1)next.splice(pos,1);
      }else if(pos!==-1)next[pos]=relation;
      else next.push(relation);
      modify(next,'Switched to '+flipRule(nextK),nextK);
    }else if(editRule!==undefined){
      editing=+editRule;field.value=readable(rows[editing]);
      find('#submit-relation').textContent='Save edit';field.focus();field.select();
      status.textContent='Editing one rule. Press Escape to cancel.';
    }else if(deleteRule!==undefined)modify(rows.filter((_,i)=>i!==+deleteRule),'Removed '+readable(rows[+deleteRule]));
    else if(action==='next'||action==='previous'){
      proof=action==='next'?(proof+1)%proofRows.length:proof-1;
      explain();find('#proof details').open=true;
    }else if(action==='help'){
      ui.modal('How to read a presentation',`<p>Start with two free generators. The bar in ⟨ generators | relations ⟩ means “subject to.” Every equation joins the two paths at their ends, starting at every vertex.</p>
        <p>Enter a word or equation. Use ^ for powers, parentheses for repetition, and 1 or e for the identity. A word alone means that it equals the identity. You can also chain equalities.</p>
        <p>Only equations true in ${G.name} are accepted. Until enough rules are included, several vertices can represent the same symmetry. Exactly ${G.size} elements means you have presented ${G.name}.</p>
        <p><b>Color by symmetry in ${G.name}</b> gives two words the same color if they do the same thing in ${G.name}. They may still lead to different vertices until you add more relations. Select a color to follow it, or show the original words to compare paths.</p>
        <p><b>Preview collapse</b> shows where each visible vertex lands in ${G.name}. Adding a relation instead merges only what follows from your rules. You can switch the animation off or replay a merge.</p>
        <p><b>Minimal</b> means every active relation is needed with these generators. A shorter presentation might exist. Two rules can each be redundant individually, so remove one at a time.</p>
        <p>Exact formulas and a bounded search check the order and try removing each relation. A question mark means the search was inconclusive. Dotted lines show edges continuing beyond the drawing.</p>`);
    }else if(letter||action==='back'||action==='clear'){
      const previous=standard?where():null;
      const step=letter?(standard?letter:+letter):action==='back'?(standard?'back':-walk.at(-1)):null;
      if(letter)walk.push(standard?letter:+letter);
      else if(action==='back')walk.pop();
      else walk=[];
      paint(step,previous);
      if(letter)find('[data-walk="'+letter+'"]').focus({preventScroll:true});
    }
  };
  field.onkeydown=e=>{
    if(e.key==='Escape'){editing=-1;field.value='';find('#submit-relation').textContent='Add relation';status.textContent=''}
  };
  controls();
}
