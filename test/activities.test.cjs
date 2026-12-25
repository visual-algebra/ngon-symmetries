const assert=require('node:assert/strict');
const test=require('node:test');
const makeGroup=require('../algebra.js');
const Atlas=require('../atlas.js');

for(let n=2;n<=8;n++)for(const rtl of [false,true]){
  const G=makeGroup(n,rtl), E=G.elements, label=G.name+(rtl?' RTL':' LTR');
  test(label+' unordered generating sets and their symmetry classes',()=>{
    assert.deepEqual(Atlas.symbols(G,G.st),G.rect?['h','v']:['s','t']);
    assert.deepEqual(Atlas.symbols(G,G.rf),G.rect?['r','h']:['r','f']);
    assert.equal(new Set(Atlas.symbols(G,E.slice(1))).size,G.size-1);
    const all=Atlas.sets(G,'all',false,false);
    assert.equal(all.length,(G.size-1)*(G.size-2)/2);
    assert.equal(Atlas.sets(G,'generating',false,false).length,[0,0,3,9,12,30,18,63,48][n]);
    assert.equal(Atlas.sets(G,'all',true,false).length,all.length+G.size-1);
    for(const mode of ['featured','all','generating','non']){
      const list=Atlas.sets(G,mode,false,false);
      const reps=Atlas.sets(G,mode,false,true);
      assert.equal(new Set(list.map(Atlas.key)).size,list.length);
      for(const gens of list){
        assert.equal(gens.length,new Set(gens).size);
        assert.ok(gens.every(a=>a>=1&&a<G.size));
        if(mode==='non')assert.ok(G.paths(gens).size<G.size);
        if(mode==='generating'||mode==='featured')assert.equal(G.paths(gens).size,G.size);
        const family=reps.filter(r=>E.some(g=>Atlas.key(r.map(x=>G.mul(x,g)))===Atlas.key(gens.map(x=>G.mul(g,x)))));
        assert.equal(family.length,1);
      }
    }
  });
  test(label+' graph positions, connected components and exact products',()=>{
    const fixed=Atlas.layout(G,G.rf,true);
    for(const gens of [[],E.slice(1),...Atlas.sets(G,'all',true,false),...Atlas.sets(G,'featured',false,false)]){
      for(const fixedMode of [false,true]){
        const L=Atlas.layout(G,gens,fixedMode);
        if(fixedMode)assert.deepEqual(L.nodes,fixed.nodes);
        assert.equal(L.nodes.filter(Boolean).length,G.size);
        assert.equal(new Set(L.components.flat()).size,G.size);
        assert.equal(L.components.length*L.routes.size,G.size);
        for(const a of E){
          const p=L.nodes[a];
          assert.ok(p.x>=L.radius&&p.y>=L.radius&&p.x+L.radius<=456&&p.y+L.radius<=380,gens+' · '+a);
          for(const b of E)if(a!==b){
            const q=L.nodes[b];
            assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>2*L.radius);
          }
        }
        const edges=Atlas.edges(G,L,gens);
        for(const g of gens){
          const links=edges.filter(edge=>edge.g===g),directed=G.order(g)>2;
          assert.equal(links.length,directed?G.size:n);
          for(const {a,b,d,head} of links){
            assert.equal(G.mul(a,g),b);
            assert.equal(!!head,directed);
            assert.ok(!/NaN|Infinity/.test(d+head));
            assert.ok(L.components.some(part=>part.includes(a)&&part.includes(b)));
          }
        }
      }
    }
  });
  test(label+' lattice, generation layers and redundant choices',()=>{
    const edges=G.covers();
    for(const h of G.subgroups){
      const {subgroup,routes}=G.generated(h.gens);
      assert.equal(subgroup,h);
      let seen=new Set([0]);
      for(let step=0;step<routes.size;step++){
        for(const a of routes.keys()){
          assert.equal(G.product(routes.get(a)),a);
          assert.equal(routes.get(a).length<=step,seen.has(a));
        }
        seen=new Set([...seen,...[...seen].flatMap(x=>h.gens.map(g=>G.mul(x,g)))]);
      }
      const above=new Set([h]);
      for(let i=0;i<G.size;i++)for(const [lo,hi] of edges)if(above.has(lo))above.add(hi);
      for(const k of G.subgroups){
        assert.equal(above.has(k),h.members.every(x=>k.members.includes(x)));
        if(edges.some(([lo,hi])=>lo===h&&hi===k))
          assert.ok(![...above].some(j=>j!==h&&j!==k&&G.contains(k,j)));
      }
    }
    if(n===6){
      const gens=[2,3,6];
      assert.equal(G.paths(gens).size,12);
      assert.ok(gens.every(g=>G.paths(gens.filter(x=>x!==g)).size<12));
      assert.equal(G.paths([1,2,6]).size,G.paths([1,6]).size);
    }
  });
}
