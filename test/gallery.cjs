const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const makeGroup=require('../algebra.js');

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const p=await browser.newPage({viewport:{width:1340,height:880},reducedMotion:'reduce'});
    p.setDefaultTimeout(4000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const click=q=>p.locator(q).first().click();
    const count=q=>p.locator(q).count();
    const selected=(key,i)=>'[data-setting="'+key+'"][data-index="'+i+'"]';
    const change=(key,i)=>click(selected(key,i));
    const cards=()=>count('[data-table]');
    const close=()=>p.keyboard.press('Escape');
    const fit=async width=>{
      await p.setViewportSize({width,height:800});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width);
      const wide=await p.evaluate(()=>[...document.querySelectorAll('.gallery-setting,.gallery-setting button,.table-zoom,.mast,.table-card,.card-top,.detail-nav,.gallery-discovery,.view-head')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>el.className));
      assert.deepEqual(wide,[],width+'px');
    };
    await p.goto(pathToFileURL('index.html').href);
    await click('#landing-gallery');await click('#dialog .activity-menu a[href^="#gallery/"]');
    await p.waitForSelector('[data-table]');
    assert.equal(await cards(),8);
    const positions=()=>p.locator('.gallery-results .table-section:first-child [data-table]').evaluateAll(nodes=>nodes.slice(0,3).map(n=>[n.dataset.table,n.offsetLeft,n.offsetTop]));
    const before=await positions();
    await click('[data-family]');
    assert.equal(await cards(),9);
    assert.equal(await count('.family-strip [data-table]'),1);
    assert.deepEqual(await positions(),before);
    await click('[data-family]');
    assert.equal(await cards(),8);
    for(const [key,phrase] of [['family','conjugacy class'],['cosets','Left coset'],['normal','quotient group']]){
      await click('[data-learn="'+key+'"]');
      assert.ok((await p.innerText('#dialog')).includes(phrase));
      await close();
    }
    await click('[data-dismiss]');
    assert.equal(await p.isVisible('.investigate'),false);
    await click('[data-highlight]');
    for(const n of [2,3,4,5,6,7,8]){
      const G=makeGroup(n);
      await click('#gallery [href="#gallery/'+G.name+'"]');
      await p.waitForSelector('#gallery [aria-current][href="#gallery/'+G.name+'"]');
      assert.equal(await cards(),G.families().length);
      assert.equal(await count('.table-card.solid'),G.families().filter(f=>f.length===1).length);
      assert.equal(await p.isVisible('.investigate'),true);
      await change('family',1);
      assert.equal(await cards(),G.subgroups.length);
      const ids=await p.locator('[data-table]').evaluateAll(bs=>bs.map(b=>+b.dataset.table).sort((a,b)=>a-b));
      assert.deepEqual(ids,G.subgroups.map(h=>h.id));
      for(const j of [1,0]){
        await change('side',j);
        // Inspect every painted block, independently of the normality badge.
        const wrong=await p.locator('.table-card').evaluateAll((cards,sizes)=>cards.filter(card=>{
          const cells=card.querySelectorAll('.color-grid rect');
          const size=Math.sqrt(cells.length);
          const k=sizes[card.querySelector('[data-table]').dataset.table];
          const color=(i,j)=>cells[i*size+j].getAttribute('fill');
          let solid=true;
          for(let i=1;i<size;i++)for(let j=1;j<size;j++){
            if(color(i,j)!==color(i-(i-1)%k,j-(j-1)%k))solid=false;
          }
          return solid!==card.classList.contains('solid');
        }).map(c=>c.textContent),G.subgroups.map(h=>h.members.length));
        assert.deepEqual(wrong,[]);
      }
      await change('family',0);
    }
    await click('#entries');
    assert.equal(await p.locator('.color-grid').first().locator('text').count(),33);
    await change('color',1);
    assert.equal(await count('.table-card.solid'),0);
    await change('side',1);
    const widths=[320,375,430,620,650,765,820,970,1024,1150,1280];
    for(const width of widths)await fit(width);
    await click('[data-table]');
    for(const width of widths)await fit(width);
    assert.equal(await count('#dialog [data-product]'),256);
    await click('[data-magnify]');
    assert.ok(await p.isVisible('.magnified'));
    await click('[data-magnify]');
    await click('[data-product="1,8"]');
    assert.ok((await p.innerText('.product-hint')).includes('='));
    await p.focus('.grid-window');
    await p.keyboard.press('ArrowRight');
    assert.equal(await count('.inspect'),1);
    const current=await p.getAttribute('[data-open-table]','data-open-table');
    await click('[data-step="1"]');
    assert.notEqual(await p.getAttribute('[data-open-table]','data-open-table'),current);
    await click('[data-step="-1"]');
    await click('[data-open-table]');
    assert.equal(await p.inputValue('#subgroup'),current);
    assert.equal(await p.inputValue('#side'),'left');
    assert.ok(await p.isChecked('#by-element'));
    await click('[data-action=cosets]');await close();
    await click('#board [data-move="1"]');
    await p.waitForSelector('#board [aria-current=true][data-move="1"]');
    await click('#table-gallery');
    await p.waitForSelector('#gallery [aria-current][href="#gallery/Oct"]');
    await click('#to-explorer');
    await p.waitForSelector('#board [aria-current=true][data-move="1"]');
    await click('#reading');await click('[data-reading=rtl]');
    await click('#explore');await click('#dialog .activity-menu a[href^="#gallery/"]');
    await p.waitForSelector('#gallery [aria-current][href="#gallery/Oct"]');
    assert.equal(await p.getAttribute(selected('side',1),'aria-pressed'),'true');
    const g=makeGroup(8,true);
    const h=g.subgroups.find(h=>h.gens[0]===8);
    await click('[data-table="'+h.id+'"]');
    await click('[data-open-table]');
    const headings=await p.locator('tbody tr').evaluateAll(rows=>rows.map(r=>+r.dataset.a));
    assert.deepEqual(headings,g.clusters(h.members,'left').order);
    await p.goBack();
    await p.waitForSelector('#gallery [aria-current][href="#gallery/Oct"]');
    await click('#gallery-nav [href="#"]');
    await p.waitForSelector('#landing');
    await p.goto(pathToFileURL('dist/Symmetries of an n-gon.html').href+'#gallery/Rect');
    assert.equal(await cards(),5);
    await click('[data-highlight]');
    assert.equal(await count('.table-card.solid'),5);
    for(const id of [3,4]){
      await click('#gallery [data-table="'+id+'"]');
      await click('[data-open-table]');
      assert.equal(await p.inputValue('#subgroup'),String(id));
      assert.equal(await count('td'),16);
      await click('#explore');await click('#dialog .activity-menu a[href^="#gallery/"]');await p.waitForSelector('[data-table]');
    }
    assert.deepEqual(errors,[]);
    console.log('All subgroup galleries, color patterns, zoom, navigation, mobile widths and standalone copy passed.');
  }finally{await browser.close()}
})();
