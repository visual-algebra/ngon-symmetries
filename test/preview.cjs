const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const p=await browser.newPage({viewport:{width:1360,height:840},reducedMotion:'reduce'});
    p.on('pageerror',e=>console.error(e));p.setDefaultTimeout(2400);
    await p.goto(pathToFileURL('index.html').href);
    await p.evaluate(()=>document.fonts.ready);
    const snap=name=>p.screenshot({path:'/tmp/ngon-'+name+'.png', fullPage:true});
    const click=s=>p.locator(s).click();
    const group=n=>click('[data-n="'+n+'"]');
    await snap('start');
    await p.setViewportSize({width:1012,height:796});
    const box=await p.locator('.workspace').boundingBox();
    await p.screenshot({path:'/tmp/ngon-gallery.png',clip:{x:26,y:Math.round(box.y),width:960,height:600}});
    await p.setViewportSize({width:1360,height:840});
    await click('[data-action="triple"]');await snap('triple');
    await p.selectOption('#reading','rtl');
    await click('#board [data-move="1"]');
    await click('[data-action="inverse"]');await snap('inverse');
    await click('[data-action="reset"]');
    await p.selectOption('#reading','ltr');await click('[data-action="triple"]');
    await click('#board [data-move="1"]');await click('#board [data-move="3"]');await snap('rf');
    await click('[data-action="compare"]');
    await click('#board [data-move="3"]');await click('#board [data-move="1"]');await snap('compare');
    await group(4);await snap('sq');
    await group(8);await snap('oct');
    await click('[data-preset="st"]');await snap('st');
    await click('[data-action="triple"]');await snap('oct3');await click('[data-action="triple"]');
    await click('[data-view="table"]');await p.selectOption('#subgroup','0');await snap('table');
    await click('[data-view="graph"]');await group(3);await snap('st3');
    await group(2);await snap('rect');
    await group(3);await p.setViewportSize({width:390,height:844});await snap('mobile');
    await p.setViewportSize({width:1200,height:760});await group(7);await snap('seven');
    await group(6);await click('[data-action="custom"]');
    for(const g of [1,2,3])await click('[data-gen="'+g+'"]');
    await click('[data-action="apply"]');await snap('custom');
    await click('[data-action="expand"]');await snap('large');await click('[data-action="expand"]');
    await group(3);await click('[data-view="table"]');await snap('smalltable');
    await group(8);await click('[data-view="graph"]');await click('[data-action="display"]');await click('[data-value="dots"]');await click('[data-value="st"]');
    await click('#dialog .primary');await snap('dots');
  } finally {await browser.close()}
})()
