const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    const p=await b.newPage({reducedMotion:'reduce',viewport:{width:1370,height:940}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(4500);
    const base=process.env.PUBLIC_URL||pathToFileURL('index.html').href;
    const click=q=>p.locator(q).first().click();
    const choose=(k,on)=>click('[data-case="'+k+'"][data-period="'+on+'"]');
    const check=async re=>assert.match(await p.innerText('#outcome'),re);
    const shot=async n=>{if(process.env.SHOTS)await p.screenshot({path:n+'.png'})};
    await p.goto(base+'#presentations/Tri/compare',{timeout:20000,waitUntil:'domcontentloaded'});
    await p.waitForSelector('.flip-grid');
    assert.deepEqual(await p.locator('.flip-grid button').allTextContents(),['6','6','6','∞']);
    await choose(2,0);await check(/6 elements/);
    await choose(-1,0);await check(/Infinite dihedral/);
    await click('#flip-why summary');await click('#flip-why a');
    await p.waitForSelector('[data-case="3"]');
    assert.deepEqual(await p.locator('.flip-grid button').allTextContents(),['8','16','8','∞']);
    await choose(3,0);await check(/16 elements/);
    assert.equal(await p.locator('#pres-graph [data-word]').count(),16);
    await shot('flip');
    await click('[data-walk="f"]');await click('[data-walk="r"]');
    assert.match(await p.innerText('#walk-readout'),/r³f/);
    await choose(-1,0);await check(/Infinite dihedral/);
    await choose(-1,1);await check(/8 elements/);
    await click('#history summary');await p.locator('[data-restore="0"]').scrollIntoViewIfNeeded();
    await shot('timeline');
    assert.equal(await p.locator('[data-restore]').count(),4);
    assert.match(await p.innerText('[data-restore="1"]'),/Order 16/);
    await click('[data-restore="1"]');await check(/16 elements/);
    await click('[data-lab="undo"]');await check(/8 elements/);
    await click('[data-choice="st"]');assert.ok(await p.isHidden('#flip-comparison'));
    await click('[data-choice="rf"]');await click('#history summary');
    for(const width of [320,390,820,1250]){
      await p.setViewportSize({width,height:850});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    }
    assert.deepEqual(errors,[]);
    console.log('Flip rule cases, restored relations, undo, graph moves and widths passed.');
  }finally{await b.close()}
})();
