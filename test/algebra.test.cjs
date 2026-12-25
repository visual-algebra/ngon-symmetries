const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const makeGroup = require('../algebra.js');
const D=vm.runInNewContext(fs.readFileSync(require.resolve('../draw.js'),'utf8')+'\nDraw');
function near(a,b){
  assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-8,a+' differs from '+b);
}
for(let n=2;n<=8;n++){
  const G=makeGroup(n),{mul,product,order,elements:E}=G;
  test(G.name+' motions, multiplication and spelling',()=>{
    assert.equal(mul(...G.st),1);
    assert.equal(mul(n,1),2*n-1);
    const corners=D.corners(n,1);
    const permutations=new Set();
    for(const a of E){
      const P=D.motion(G,a,1);
      const perm=corners.map(p=>corners.findIndex(q=>Math.hypot(P(p)[0]-q[0],P(p)[1]-q[1])<1e-8));
      assert.ok(!perm.includes(-1));
      permutations.add(perm.join());
      assert.equal(mul(a,G.inverse(a)),0);
      assert.equal(product(Array(order(a)).fill(a)),0);
      assert.equal(new Set(E.map(b=>mul(a,b))).size,G.size);
      for(const b of E){
        for(const p of corners)near(D.motion(G,b,1)(P(p)),D.motion(G,mul(a,b),1)(p));
        for(const c of E)assert.equal(mul(mul(a,b),c),mul(a,mul(b,c)));
      }
    }
    assert.equal(permutations.size,G.size);
    for(const notation of ['rf','fr','st']){
      assert.equal(new Set(E.map(a=>G.word(a,notation))).size,G.size);
      for(const a of E)assert.equal(product(G.spelling(a,notation)),a);
    }
    for(const gens of [G.rf,G.st]){
      const paths=G.paths(gens);
      assert.equal(paths.size,G.size);
      for(const [a,path] of paths)assert.equal(product(path),a);
    }
  });
  test(G.name+' subgroup enumeration and both arrangements',()=>{
    const names=new Set();
    for(const {members:H} of G.subgroups){
      const key=H.slice().sort().join();
      assert.ok(!names.has(key));names.add(key);
      for(const side of ['left','right']){
        const {order,blocks,index}=G.clusters(H,side);
        assert.equal(new Set(order).size,G.size);
        assert.deepEqual(blocks[0],H);
        for(const a of E)for(const b of H){
          assert.equal(index[a],index[side==='left'?mul(b,a):mul(a,b)]);
        }
      }
    }
    const count=E.slice(1,n+1).filter(d=>n%d===0).reduce((a,d)=>a+1+d,0);
    assert.equal(G.subgroups.length,count);
  });
  if(n===2)continue;
  test(G.name+' root positions and alternating cycle',()=>{
    for(const preset of ['rf','st']){
      const {nodes}=D.layout(G,{preset,notation:preset,nodes:'both'},1.3);
      const center=nodes.slice(0,n).reduce((s,p)=>[s[0]+p.x/n,s[1]+p.y/n],[0,0]);
      for(const {x,y,a} of nodes){
        const theta=-(2*(a%n)+(a>=n&&preset==='st'?1:0))*Math.PI/n;
        const R=Math.hypot(x-center[0],y-center[1]);
        near([x-center[0],y-center[1]],[R*Math.cos(theta),R*Math.sin(theta)]);
        if(preset==='st')near([R,0],[nodes[0].x-center[0],0]);
      }
    }
  });
}
test('Chapter 1 examples',()=>{
  const T=makeGroup(3),H=makeGroup(6);
  assert.equal(T.word(T.mul(1,3),'fr'),'fr^2');
  assert.notEqual(T.mul(1,3),T.mul(3,1));
  assert.equal(H.paths([2,3,6]).size,12);
  for(const gens of [[2,6],[3,6],[2,3]])assert.ok(H.paths(gens).size<12);
});
for(let n=2;n<=8;n++) {
  const G=makeGroup(n,true), base=makeGroup(n);
  test(G.name+' right-to-left words and products',()=>{
    const names={r:1,f:n,s:n,t:G.st[1],h:2,v:3};
    assert.equal(G.times(...G.st),1);
    assert.equal(G.times(n,1),G.st[1]);
    for(const a of G.elements){
      for(const notation of ['rf','fr','st']){
        const printed=G.word(a,notation).replace(/r\^(\d)/g,(_,k)=>'r'.repeat(+k));
        const path=[...printed].reverse().map(ch=>names[ch]).filter(Boolean);
        assert.equal(G.product(path),a);
        assert.equal(G.product(G.spelling(a,notation)),a);
        if(!G.rect)assert.deepEqual(G.spelling(a,notation),path);
      }
      for(const b of G.elements)assert.equal(G.times(a,b),base.mul(b,a));
    }
    for(const {members} of G.subgroups) {
      assert.deepEqual(G.clusters(members,'left'),base.clusters(members,'right'));
      assert.deepEqual(G.clusters(members,'right'),base.clusters(members,'left'));
    }
    if(n===2)return;
    const {nodes}=D.layout(G,{preset:'st',notation:'st',nodes:'both'},1.4);
    let a=0;
    for(let i=0;i<2*n;i++){
      const {theta}=nodes[a];
      near([Math.cos(theta),Math.sin(theta)],[Math.cos(-i*Math.PI/n),Math.sin(-i*Math.PI/n)]);
      a=G.mul(a,G.st[1-i%2]);
    }
  });
}

for(let n=2;n<=8;n++) for(const rtl of [false,true]){
  const G=makeGroup(n,rtl);
  test(G.name+' gallery, '+(rtl?'right-to-left':'left-to-right'),()=>{
    const families=G.families(), E=G.elements;
    const key=set=>[...set].sort((a,b)=>a-b).join(',');
    assert.equal(families.length,[0,0,5,4,8,4,10,4,11][n]);
    assert.deepEqual(families.flat().map(h=>h.id).sort((a,b)=>a-b),G.subgroups.map(h=>h.id));
    assert.deepEqual(families[0][0].members,[0]);
    assert.deepEqual(families.at(-1)[0].members,E);
    for(const family of families){
      const H=family[0].members;
      // A conjugating element g satisfies Hg = gK.
      const expected=G.subgroups.filter(k=>E.some(g=>
        key(H.map(x=>G.times(x,g)))===key(k.members.map(y=>G.times(g,y)))));
      assert.deepEqual(family,expected);
      for(const h of family){
        assert.equal(key(G.paths(h.gens).keys()),key(h.members));
        const normal=E.every(g=>key(h.members.map(x=>G.times(x,g)))===key(h.members.map(x=>G.times(g,x))));
        assert.equal(family.length===1,normal);
        for(const side of ['left','right']){
          const cluster=G.clusters(h.members,side);
          const colors=E.map(a=>D.tableColor(a,cluster,false));
          assert.ok(colors.every(Boolean));
          assert.equal(new Set(colors).size,cluster.blocks.length);
          assert.equal(new Set(E.map(a=>D.tableColor(a,cluster,true))).size,G.size);
          const solid=cluster.blocks.every(rows=>cluster.blocks.every(cols=>
            new Set(rows.flatMap(a=>cols.map(b=>colors[G.times(a,b)]))).size===1));
          assert.equal(solid,normal,h.gens+' '+side);
        }
      }
    }
  });
}
