// Run against the working copy or pass PUBLIC_URL to check GitHub Pages.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const makeGroup=require('../algebra');
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage({viewport:{width:1290,height:970}});
    p.setDefaultTimeout(5000);
    const errors=[];
    p.on('pageerror',err=>errors.push(err.message));
    const open=async(url,hash)=>{
      await p.goto(url+'#'+hash,{waitUntil:'domcontentloaded',timeout:25000});
      await p.waitForSelector('#paint-images');
    };
    const base=process.env.PUBLIC_URL||pathToFileURL('index.html').href;
    const click=a=>p.click('[data-lab="'+a+'"]');
    const enter=async s=>{await p.fill('#relation-text',s);await p.press('#relation-text','Enter')};
    const idle=()=>p.waitForSelector('.merge-layer,.walking',{state:'detached'});
    const vertices=()=>p.locator('#pres-graph [data-word]').evaluateAll(es=>es.map(e=>({
      w:e.dataset.word?e.dataset.word.split(',').map(Number):[],
      a:+e.dataset.image,color:e.querySelector('circle').getAttribute('fill'),shown:e.dataset.display
    })));
    async function verify(G,generators,final=false){
      const vs=await vertices();
      const fills=await p.locator('#image-keys button').evaluateAll(bs=>bs.map(b=>b.style.getPropertyValue('--image')));
      assert.equal(new Set(fills).size,G.size);
      for(const {a,w,color} of vs){
        let expected=0;
        for(const i of G.rtl?w.slice().reverse():w){
          const g=G[generators][Math.abs(i)-1];
          expected=G.mul(expected,i<0?G.inverse(g):g);
        }
        assert.equal(a,expected);assert.equal(color,fills[a]);
      }
      if(final)assert.deepEqual(vs.map(v=>v.a).sort((a,b)=>a-b),G.elements);
      return vs;
    }
    const tri=makeGroup(3);
    await open(base,'presentations/Tri/colors');
    assert.ok(await p.isChecked('#paint-images'));assert.ok(await p.isChecked('#animate-merge'));
    const initial=await verify(tri,'rf');
    assert.equal(initial.length,53);
    assert.deepEqual(initial.slice(0,5).map(v=>v.shown),['1','r','f','r²','f']);
    await p.check('#original-words');
    assert.equal((await vertices())[4].shown,'f⁻¹');
    await p.click('[data-symmetry="3"]');
    assert.ok(await p.locator('.other-image').count()>0);
    await click('preview-merge');
    await p.waitForSelector('.merge-layer');
    const v=await verify(tri,'rf',true);
    const destinations=await p.locator('[data-destination]').evaluateAll(es=>es.map(e=>e.dataset.destination));
    assert.equal(destinations.length,53);
    destinations.forEach((d,i)=>{assert.ok(d);assert.equal(initial[i].a,v[d].a)});
    await idle();
    await click('replay-merge');await p.waitForSelector('.merge-layer');
    await click('leave-preview');assert.deepEqual((await vertices()).map(v=>v.w),initial.map(v=>v.w));
    await p.click('[data-symmetry="3"]');
    await p.uncheck('#original-words');
    await enter('r³=1');await p.waitForSelector('.merge-layer');
    const dest=await p.locator('[data-destination]').evaluateAll(es=>es.map(e=>e.dataset.destination));
    // r^-1 and r² meet. f and f^-1 are still different despite matching colors.
    assert.equal(dest[3],dest[5]);assert.notEqual(dest[2],dest[4]);
    await idle();await enter('f²=1');await idle();await enter('rf=fr²');await idle();
    await verify(tri,'rf',true);
    await p.click('[data-rule="0"]');assert.equal(await p.locator('.merge-layer').count(),0);
    await click('swap');await verify(tri,'rf');await click('zoom');await verify(tri,'rf');
    await p.uncheck('#animate-merge');
    await click('preview-merge');assert.equal(await p.locator('.merge-layer').count(),0);
    await click('leave-preview');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.reload({waitUntil:'domcontentloaded'});
    assert.equal(await p.isChecked('#animate-merge'),false);
    for(let n=2;n<=8;n++){
      const G=makeGroup(n);
      await p.click('[href="#presentations/'+G.name+'"]');
      await p.waitForSelector('[aria-current][href="#presentations/'+G.name+'"]');
      assert.equal(await p.isChecked('#paint-images'),false);
      await p.check('#paint-images');
      for(const pair of ['rf','st']){
        await p.click('[data-choice="'+pair+'"]');
        await p.click('[data-walk="1"]');
        assert.equal(await p.locator('#target-polygon .axis').count(),n);
        assert.equal(await p.locator('#target-polygon .main-axis').count(),pair==='st'?2:1);
        assert.equal(+await p.getAttribute('#presentation-figure','data-symmetry'),G[pair][0]);
        const before=await verify(G,pair);
        await click('preview-merge');await verify(G,pair,true);
        await click('leave-preview');assert.deepEqual(await vertices(),before);
        await click('example');await verify(G,pair,true);
      }
    }
    for(const width of [320,390,768,1100]){
      await p.setViewportSize({width,height:860});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    }
    await p.goto(base+"#Sq");
    await p.click('#reading');await p.click('[data-reading="rtl"]');
    await open(base,'presentations/Sq/colors');
    await p.waitForSelector('#image-keys button');
    assert.match(await p.innerText('.activity-hint'),/8 vertices/);
    const home=await p.innerHTML('#presentation-figure');
    for(let i=0;i<4;i++)await p.click('[data-walk="1"]');
    assert.equal(await p.innerHTML('#presentation-figure'),home);
    assert.match(await p.innerText('#walk-readout'),/r⁴/);
    assert.match(await p.innerText('.shape-result'),/Home/);
    for(const pair of ['rf','st']){
      await p.click('[data-choice="'+pair+'"]');
      await p.click('[data-walk="1"]');await p.click('[data-walk="2"]');
      const G=makeGroup(4,true);
      const view=await verify(G,pair);
      const expected=G.product(G[pair]);
      assert.equal(view[0].a,expected);
      await click('preview-merge');await verify(G,pair,true);
      assert.equal(await p.locator('[data-image="'+expected+'"] circle').count(),2);
      await click('leave-preview');
    }
    if(!process.env.PUBLIC_URL){
      await open(pathToFileURL('dist/Symmetries of an n-gon.html').href,'presentations/Tri/colors');
      await verify(tri,'rf');
    }
    assert.deepEqual(errors,[]);
    console.log('Projection colors, quotient maps, replay, return, zoom, seven groups and both generating pairs passed.');
  }finally{await browser.close()}
})();
