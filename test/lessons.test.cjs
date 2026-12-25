const test=require('node:test');
const assert=require('node:assert/strict');
const makeGroup=require('../algebra');
const Lessons=require('../lessons');
const R=require('../relations');
const read=(G,eq,pair='rf')=>R.check(G,G[pair],pair.split(''),eq);
const analyse=(G,rules,pair)=>R.analyse(rules.flatMap(s=>read(G,s,pair).rows));
for(let n=2;n<=8;n++){
  const G=makeGroup(n);
  test(G.name+' all minimal generating sets, including triples',()=>{
    const all=Lessons.minimal(G);
    assert.equal(all.filter(s=>s.length===2).length,[0,0,3,9,12,30,18,63,48][n]);
    assert.equal(all.length,[0,0,3,9,12,30,42,63,48][n]);
    const expected=[];
    // Independent exhaustive search using bit masks.
    const generated=[];
    for(let mask=0;mask<1<<(G.size-1);mask++){
      const moves=G.elements.slice(1).filter(a=>mask&(1<<(a-1)));
      generated[mask]=G.paths(moves).size===G.size;
      if(generated[mask]&&moves.every(a=>!generated[mask^(1<<(a-1))]))expected.push(moves.join());
    }
    assert.deepEqual(all.map(s=>s.join()).sort(),expected.sort());
    for(const H of G.subgroups){
      const list=Lessons.minimal(G,H);
      assert.ok(list.length);
      for(const s of list){
        const result=Lessons.assessment(G,H,s);
        assert.ok(result.exact);assert.deepEqual(result.removable,[]);
      }
    }
  });
  for(const rtl of [false,true]){
    const G=makeGroup(n,rtl);
    test(G.name+' '+rtl+' quotient products',()=>{
      for(const h of G.subgroups)for(const side of ['left','right']){
        const C=G.clusters(h.members,side);
        const Q=Lessons.quotient(G,C);
        assert.equal(!!Q,G.conjugates(h.members).every(list=>list.every(a=>h.members.includes(a))));
        if(Q)for(const a of G.elements)for(const b of G.elements)
          assert.equal(Q[C.index[a]][C.index[b]],C.index[G.times(a,b)]);
      }
    });
    test(G.name+' '+rtl+' presentations in both alphabets',()=>{
      const r='r^'+n;
      assert.equal(analyse(G,[]).model.size,Infinity);
      for(const [pair,rules] of [['rf',[r,'f^2','rf=fr^-1']],['rf',[r,'f^2','(rf)^2']],['st',['s^2','t^2','(st)^'+n]]]){
        const {model,status}=analyse(G,rules,pair);
        assert.equal(model.size,2*n);assert.deepEqual(status,['needed','needed','needed']);
        const [a,b]=pair;
        for(const w of [a,b,a+b,b+a,a+b+a,'('+a+b+')^2',a+'^-1'+b]){
          const word=R.parse(w,pair.split(''));
          assert.equal(model.trivial(word),R.end(G,G[pair],word)===0);
        }
      }
      const {model}=analyse(G,[r+'=f²=1','rf=fr^'+(n-1)]);
      assert.equal(model.size,2*n);
      assert.equal(analyse(G,['s²','t²'],'st').model.size,Infinity);
      assert.equal(analyse(G,['f²','rf=fr^-1']).model.size,Infinity);
      assert.ok(read(G,'r^'+(n+1)+'=1').error);
    });
  }
}
test('The two triangular presentations behave differently when r³ is dropped',()=>{
  const G=makeGroup(3);
  assert.equal(analyse(G,['r³=f²=1']).model.size,Infinity);
  const eqs=['r³=1','f^2=1','rf=fr^2'];
  assert.deepEqual(analyse(G,eqs).status,['redundant','needed','needed']);
  assert.equal(analyse(G,eqs.slice(1)).model.size,6);
  assert.equal(analyse(G,['rf=fr²']).model.size,Infinity);
  assert.equal(analyse(G,['rf=fr²','r³']).model.size,Infinity);
  assert.equal(analyse(G,['r^3=f^2=(rf)^2']).model.size,12);
  assert.equal(analyse(G,['r^3','f^2','(rf)^4']).model.size,24);
  assert.equal(analyse(G,['f²','rf=fr²','r^6']).model.size,6);
  assert.equal(analyse(G,['r³','r⁶']).status[1],'redundant');
  assert.equal(analyse(G,['r³','r⁶']).status[0],'needed');
  assert.deepEqual(analyse(G,['r³','f²','rf=fr^-1','rf=fr²']).status,['redundant','needed','redundant','redundant']);
});
test('Parser rejects false and malformed relations before editing',()=>{
  const G=makeGroup(4);
  for(const bad of ['r^','rf=','^3','f(1','r^100','(rf)^-','rx','r^(x)','<script>'])assert.throws(()=>read(G,bad));
  assert.ok(read(G,'r³=1').error);
  assert.ok(read(G,'r^4=1=f').error);
  assert.deepEqual(R.parse('(rf)^{-2}',['r','f']),[-2,-1,-2,-1]);
  assert.ok(read(G,'rf=fr⁻¹').rows);
});
for(let n=3;n<=8;n++)test('Compare the flip rules for n = '+n,()=>{
  const G=makeGroup(n);
  for(const k of [n-1,-1]){
    const rules=['f²=1','rf=fr^'+k];
    const {model}=analyse(G,rules);
    assert.equal(model.size,k<0?Infinity:2*n*(n-2));
    assert.equal(model.trivial(Array(n).fill(1)),k>0&&n===3);
    assert.equal(analyse(G,[...rules,'r^'+n+'=1']).model.size,2*n);
  }
});
