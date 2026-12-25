const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const makeGroup=require('../algebra.js');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const p=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    p.setDefaultTimeout(3600);
    const click=s=>p.locator(s).first().click();
    const action=name=>click('[data-action="'+name+'"]');
    const move=g=>click('#board [data-move="'+g+'"]');
    const group=n=>click('[data-n="'+n+'"]');
    async function view(name) {
      const graph=await p.isVisible('#view'), table=await p.isVisible('#extra');
      if((name==='both'&&graph&&table)||(name==='graph'&&!table)||(name==='table'&&!graph))return;
      if(!table||!graph)await click('#visibility');
      if(name!=='both')await click('[data-hide="'+(name==='graph'?'table':'graph')+'"]');
    }
    const count=s=>p.locator(s).count();
    const txt=s=>p.locator(s).textContent();
    const state=async a=>{
      assert.equal(await count('#board [data-move="'+a+'"][aria-current=true]'),1,'expected state '+a);
      if(await count('.node'))assert.equal(await count('[data-node="'+a+'"][aria-current=true]'),1);
      else assert.equal(await count('tr.current[data-a="'+a+'"]'),1);
    };
    async function open(path){
      await p.goto(pathToFileURL(path).href);
      await p.evaluate(()=>document.fonts.ready);
      assert.equal(await count('#directory a:visible'),7);
      for(const [id,n,a] of [['order',3,0],['flips',2,2],['rotation',6,0]]){
        assert.equal(await count('#landing #home-activities a:visible'),5);
        await p.goto(pathToFileURL(path).href+'#'+id);
        await p.waitForSelector('.node');
        await state(a);
        assert.equal(await count('.node'),2*n);
        assert.match(await txt('#va-example'),/\?/);
        await click('#va-example button');
        await state(a);
        assert.equal(await count('#va-example:visible'),0);
        if(id==='rotation')assert.equal(await count('[data-preset="st"][aria-pressed=true]'),1);
        await click('h1 .app-home');
        await p.waitForSelector('#landing');
      }
      await click('#directory [href="#Tri"]');
      await p.waitForSelector('.node');
      await p.goBack();
      await p.waitForSelector('#landing');
      await p.goForward();
      await p.waitForSelector('.node');
      await state(0);
      assert.equal(await count('.node'),6);
    }
    await open('index.html');
    assert.equal(await txt('#shapes button:first-child'),'Rect');
    assert.equal(await count('[data-motion="one"][aria-pressed=true]'),1);
    assert.equal(await txt('#visibility'),'Hide table');
    assert.equal(await count('#extra:visible td'),36);
    await click('#visibility');
    assert.equal(await txt('#visibility'),'Show table');
    assert.equal(await count('#extra:visible'),0);
    await click('#visibility');
    assert.equal(await count('#extra:visible td'),36);
    await click('[data-hide="graph"]');
    assert.equal(await txt('#visibility'),'Show graph');
    await click('#visibility');
    await move(1);await state(1);
    assert.equal(await count('tr.current[data-a="1"]'),1);
    await action('inverse');assert.match(await txt('.inverse-equation'),/\?/);await move(1);await state(1);
    assert.match(await txt('#inverse'),/Try again/);
    await action('reveal');assert.match(await txt('#inverse'),/to return home/);assert.equal(await count('.move.answer[data-move="2"]'),1);
    await move(2);await state(0);assert.match(await txt('#inverse'),/That’s/);
    await action('reset');
    await move(1);await move(3);await state(4);
    await click('#reading');
    assert.equal(await count('.example svg'),6);
    assert.equal(await txt('#reading'),'Reading order');
    assert.match(await txt('[data-reading="ltr"]'),/Visual Algebra book and videos/);
    assert.match(await txt('[data-reading="rtl"]'),/standard function composition/);
    assert.match(await txt('[data-reading="rtl"]'),/Flip first, then rotate/);
    await click('[data-reading="rtl"]');
    await state(4);
    assert.equal(await txt('.node[aria-current=true] .math'),'fr');
    assert.equal(await count('th.current-col[data-b="4"]'),1);
    assert.equal(await txt('.formula'),'f·r=fr');
    await click('[data-pair="1 3"]');await state(5);
    assert.equal(await txt('.formula'),'r·f=fr2');
    await click('[data-motion="steps"]');await move(5);await state(0);
    await action('expandTable');assert.equal(await count('#extra.expanded'),1);
    await p.keyboard.press('Escape');
    await click('#reading');await click('[data-reading="ltr"]');await click('#visibility');await action('reset');
    await move(1);await move(3);await state(4);
    await action('compare');await move(3);await move(1);await state(5);
    assert.match(await txt('.verdict'),/Different/);
    assert.equal(await count('.endpoint'),2);
    assert.equal(await count('.links [stroke-dasharray]'),0);
    await action('swap');await state(4);await action('swap');await state(5);
    await move(1);await state(4);
    assert.match(await txt('.verdict'),/Same/);
    await action('compare');await action('undo');await state(5);
    await action('replay');await state(5);await action('reset');await state(0);
    await click('.axis[data-move="4"] text');await state(4);await move(4);await state(0);
    await click('[data-motion=one]');await move(5);await state(5);
    await action('reset');await click('[data-node="5"]');await state(5);
    await click('[data-preset=st]');await state(5);
    assert.equal(await txt('.node[aria-current=true] .math'),'t');
    await action('display');assert.equal(await txt('[data-value=both]'),'Polygons with element labels');assert.equal(await txt('[data-value=dots]'),'Element labels only');await click('[data-value=fr]');await click('[data-value=dots]');
    await action('close');await state(5);
    assert.equal(await txt('.node[aria-current=true] .math'),'fr');
    await action('display');await click('[data-value=pictures]');await action('close');
    assert.equal(await count('.node .math'),0);
    await action('display');await click('[data-value=both]');await action('close');
    await click('[data-preset=rf]');await group(6);
    await action('custom');
    for(const g of [1,2,3])await click('[data-gen="'+g+'"]');
    assert.match(await txt('#preview'),/12 of 12/);
    await action('apply');
    for(const [g,k] of [[2,4],[3,6],[6,6]]){
      await click('[data-toggle="'+g+'"]');
      assert.equal(await txt('.count strong'),String(k));
      await click('[data-toggle="'+g+'"]');
      assert.equal(await txt('.count strong'),'12');
    }
    await group(2);await move(2);await move(3);await state(1);
    await click('[data-preset=all]');assert.equal(await count('.edge'),6);
    await group(4);await view('table');await p.selectOption('#subgroup','4');
    const headings=()=>p.locator('tbody tr').evaluateAll(nodes=>nodes.map(n=>+n.dataset.a));
    const right=await headings();
    await p.selectOption('#side','left');assert.notDeepEqual(await headings(),right);
    await click('#table-pics');assert.equal(await count('td svg'),64);
    await click('[data-pair="1 4"]');await state(5);
    await view('graph');await state(5);await p.selectOption('#subgroup','-1');
    await action('expand');assert.equal(await count('#view.expanded'),1);
    await p.keyboard.press('Escape');assert.equal(await count('#view.expanded'),0);
    await action('help');await action('close');await action('ideas');await action('close');
    console.log('Actions, paths, generators, labels, rectangle and table passed');
    for(const n of [2,3,4,5,6,7,8]){
      const G=makeGroup(n);
      await group(n);
      for(const preset of (n===2?['st','all']:['rf','st'])){
        await click('[data-preset="'+preset+'"]');
        assert.equal(await count('.node'),G.size);
        assert.equal(await p.locator('.node .hit').evaluateAll(nodes=>new Set(nodes.map(n=>n.getAttribute('r'))).size),1);
        if(n===8&&preset==='st'){
          for(const selector of ['.node-label text','#board .math']){
            assert.equal(await p.locator(selector).evaluateAll(nodes=>new Set(nodes.map(n=>getComputedStyle(n).fontSize)).size),1);
          }
        }
        assert.equal(await count('.edge'),n===2?preset==='all'?6:4:preset==='rf'?n*3:n*2);
        assert.equal(await count('#figure text'),n===2?4:n);
        const arcs=await p.locator('.edge path').evaluateAll(paths=>paths.filter(path=>path.getAttribute('d').includes(' A')).map(path=>{
          const L=path.getTotalLength();
          const nodes=[...document.querySelectorAll('.node')].slice(0,paths.length/3);
          const cx=nodes.reduce((s,node)=>s+node.transform.baseVal.getItem(0).matrix.e,0)/nodes.length;
          const cy=nodes.reduce((s,node)=>s+node.transform.baseVal.getItem(0).matrix.f,0)/nodes.length;
          const points=[0,.25,.5,.75,1].map(t=>path.getPointAtLength(L*t));
          const radii=points.map(p=>Math.hypot(p.x-cx,p.y-cy));
          const a=points[0],b=points[1];
          return {g:path.parentNode.dataset.edge,L,variation:Math.max(...radii)-Math.min(...radii),direction:Math.sign((a.x-cx)*(b.y-cy)-(a.y-cy)*(b.x-cx))};
        }));
        assert.equal(arcs.length,preset==='rf'?2*n:0);
        arcs.forEach(({g,L,variation,direction},i)=>{
          assert.equal(g,'1');assert.ok(L>3);
          assert.ok(variation<.15,'radius varies by '+variation);
          assert.equal(direction,i<n?-1:1);
        });
        await view('table');
        const entries=await p.locator('[data-pair]').evaluateAll(nodes=>nodes.map(b=>b.getAttribute('aria-label')));
        assert.equal(entries.length,G.size**2);
        const name=x=>G.word(x,preset).replace(/\^(\d)/g,(_,k)=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[k]);
        for(const a of G.elements)for(const b of G.elements){
          assert.equal(entries[a*G.size+b],name(a)+' then '+name(b)+' gives '+name(G.mul(a,b)));
        }
        await view('graph');
      }
    }
    console.log('All 7 groups, edge counts and products passed');
    for(const width of [320,390,650,768,920,1024,1100,1366,1600]){
      await p.setViewportSize({width,height:780});
      for(const mode of ['graph','table','both']){
        await view(mode);
        const excess=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
        assert.ok(excess<=1,width+' '+mode+' horizontal overflow '+excess);
        if(mode==='both'){
          assert.ok(await p.locator('#extra').isVisible());
          await click('#visibility');
        }
      }
    }
    await p.setViewportSize({width:1200,height:780});
    await open('dist/Symmetries of an n-gon.html');
    await p.emulateMedia({reducedMotion:'no-preference'});
    await move(1);await move(3);
    await p.waitForSelector('.node[data-node="4"][aria-current=true]');
    await state(4);
    await click('[data-preset=st]');await p.waitForTimeout(680);await state(4);
    await move(1);await action('reset');await p.waitForTimeout(650);await state(0);
    await move(1);await group(8);await p.waitForTimeout(650);await state(0);
    assert.deepEqual(errors,[]);
    console.log('Responsive layout, single file, queued moves, morph and cancellation passed');
  }finally{await browser.close()}
})();
