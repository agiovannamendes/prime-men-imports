// Execute com node tests/catalog.browser.cjs [URL] [diretório de capturas].
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {once} = require('node:events');
const url = process.argv[2] || pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const profile = fs.mkdtempSync(path.join(os.tmpdir(),'prime-browser-'));
const chrome = spawn(process.env.CHROME_BIN || 'google-chrome', [
 '--headless','--remote-debugging-pipe','--no-first-run','--user-data-dir='+profile,'about:blank'
], {stdio:['ignore','ignore','inherit','pipe','pipe']});

// Protocolo DevTools pelo pipe privado do processo, sem abrir porta de rede.
let seq=0, buffer='', sessionId;
const pending=new Map();
chrome.stdio[4].setEncoding('utf8').on('data',chunk=>{
 const messages=(buffer+chunk).split('\0');
 buffer=messages.pop();
 for(const message of messages){
  const {id,result,error}=JSON.parse(message);
  if(!pending.has(id)) continue;
  const {resolve,reject}=pending.get(id);
  pending.delete(id);
  if(error) reject(new Error(error.message)); else resolve(result);
 }
});
function send(method,params={}){
 return new Promise((resolve,reject)=>{
  const id=++seq;
  pending.set(id,{resolve,reject});
  chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0');
 });
}
async function evaluate(expression){
 const {result,exceptionDetails}=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
 if(exceptionDetails) throw Error(exceptionDetails.exception?.description || exceptionDetails.text);
 return result.value;
}
async function check(){
 const {targetId}=await send('Target.createTarget',{url:'about:blank'});
 sessionId=(await send('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 for(const width of [1280,390]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:width<700});
  const nav=await send('Page.navigate',{url});
  assert.ok(!nav.errorText,nav.errorText);
  await evaluate(`new Promise(resolve=>{
   if(document.readyState==='complete') resolve(true);
   else window.addEventListener('load',()=>resolve(true),{once:true});
  })`);
  const state=await evaluate(`(async()=>{
   const grid=document.querySelector('#categories-grid');
   document.querySelector('#catalogo').scrollIntoView({behavior:'instant'});
   const cards=[...grid.querySelectorAll('button')];
   await Promise.all(cards.map(b=>b.querySelector('img').decode()));
   const first=cards[0].getBoundingClientRect();
   return {
    names:cards.map(b=>b.innerText.trim()), hasAll:!!grid.querySelector('[data-category="Todos"]'),
    firstVisible:first.width>0 && first.left>=grid.getBoundingClientRect().left-1 && first.right<=innerWidth,
    selected:grid.querySelectorAll('[aria-pressed="true"]').length,
    products:document.querySelectorAll('#catalog-grid .product').length,
    count:document.querySelector('#result-count').innerText
   };
  })()`);
  console.log(url,width,state);
  if(process.argv[3]){
   const {data}=await send('Page.captureScreenshot',{format:'png'});
   fs.writeFileSync(path.join(process.argv[3],'catalog-'+width+'.png'),Buffer.from(data,'base64'));
  }
  assert.equal(state.hasAll,false);
  assert.ok(!state.names.includes('Todos'));
  assert.equal(state.names.length,9);
  assert.equal(state.names[0],'Polos');
  assert.ok(state.firstVisible);
  assert.equal(state.selected,0);
  assert.equal(state.products,24);
  assert.equal(state.count,'249 produtos encontrados · Exibindo 24');
  for(const pressed of ['true','false']){
   assert.equal(await evaluate(`(()=>{
    const button=document.querySelector('#categories-grid button');
    button.click();
    return button.getAttribute('aria-pressed');
   })()`),pressed);
  }
 }
}
const timeout=setTimeout(()=>{process.exitCode=1;chrome.kill();console.error('Tempo esgotado')},60000);
check().catch(error=>{console.error(error);process.exitCode=1}).finally(()=>chrome.kill());
once(chrome,'exit').then(()=>{
 clearTimeout(timeout);
 if(pending.size) process.exitCode=1;
 fs.rmSync(profile,{recursive:true,force:true,maxRetries:3});
});
