const assert=require('node:assert/strict');
async function watchReturnDisabled(page){
  await page.evaluate(()=>{
    window.qaDisabledReturn=[];
    const check=()=>{
      const b=document.querySelector('button.ds72-context-return:disabled');
      if(b&&!qaDisabledReturn.some(x=>x.id===b.id))qaDisabledReturn.push({id:b.id,opacity:getComputedStyle(b).opacity,cursor:getComputedStyle(b).cursor});
    };
    new MutationObserver(check).observe(document.body,{subtree:true,childList:true,attributes:true});check();
  });
}
async function assertReturnStyle(page,id,label){
  const b=page.locator('#'+id),preview=page.locator('#ds34Run');
  await page.mouse.move(0,0);
  assert(await page.getByRole('button',{name:label,exact:true}).isVisible());
  assert.equal(await b.locator('.ds72-return-arrow[aria-hidden=true]').textContent(),'←');
  const colors=async()=>b.evaluate(e=>{const s=getComputedStyle(e);return [s.backgroundColor,s.color,s.borderTopColor]});
  assert.deepEqual(await colors(),['rgb(22, 59, 56)','rgb(167, 243, 223)','rgb(73, 173, 158)']);
  assert(await preview.evaluate(e=>e.classList.contains('primary')));
  assert.notEqual((await colors())[0],await preview.evaluate(e=>getComputedStyle(e).backgroundColor));
  await b.hover();
  assert.deepEqual(await colors(),['rgb(33, 75, 71)','rgb(212, 255, 242)','rgb(119, 217, 197)']);
  await page.mouse.move(0,0);
  await preview.focus();await page.keyboard.press('Shift+Tab');
  assert.equal(await page.evaluate(()=>document.activeElement.id),id,'Return button is reachable through keyboard navigation');
  assert.deepEqual(await b.evaluate(e=>{const s=getComputedStyle(e);return [s.outlineStyle,s.outlineWidth,s.outlineColor]}),['solid','2px','rgb(119, 217, 197)']);
  const disabled=await page.evaluate(()=>qaDisabledReturn);
  assert(disabled.some(x=>x.id===id&&x.opacity==='0.45'&&x.cursor==='not-allowed'),'Disabled return control remains visibly muted during read-only preview: '+JSON.stringify(disabled));
}
module.exports={watchReturnDisabled,assertReturnStyle};
