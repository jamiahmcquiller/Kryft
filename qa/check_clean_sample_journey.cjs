/* Run against a loopback static root serving the full site at /Kryft/.
 * PLAYWRIGHT_MODULE and CHROMIUM can select the local test installation. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
const base=new URL(process.env.KAERU_FIXTURE_ORIGIN || 'http://127.0.0.1:18767');
assert.ok(['127.0.0.1','localhost'].includes(base.hostname),'Refusing to use a remote target');
const go=s=>new URL('/Kryft/'+s,base).href;
const priced=[
 ['Basic','299','5kQ3cugFu4rXakpae50x203'],
 ['Standard','399','8x27sK1KAgaFcsx1Hz0x200'],
 ['Premium','499','6oUdR83SIcYt649cmd0x204'],
 ['Re-scan','149','bJe5kCah61fLgINgCt0x201'],
 ['Quarterly','129','7sYfZgblabUpgIN85X0x202']
];
async function selected(container,name){
 const hit=container.getByRole('tab',{name:new RegExp(name,'i'),selected:true});
 await hit.waitFor();
 assert.equal(await container.getByRole('tab',{selected:true}).count(),1);
 const panel=await hit.getAttribute('aria-controls');
 await container.locator('#'+panel).waitFor({state:'visible'});
 return container.locator('#'+panel);
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 let cases=0;
 try {
 for(const width of [390,1440])for(const colorScheme of ['light','dark'])for(const reducedMotion of ['reduce','no-preference']){
  const p=await b.newPage({viewport:{width,height:850},colorScheme,reducedMotion});
  const externalOps=[];
  await p.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.origin===base.origin)return r.continue();
   if(['fetch','xhr','document'].includes(r.request().resourceType()))externalOps.push(u.hostname);
   return r.abort();
  });
  try {
   await p.goto(go('pricing.html?qa=alias#plan-re-scan'));
   await p.waitForURL(go('pricing/?qa=alias#plan-re-scan'));
   await p.locator('#plan-re-scan').waitFor();
   assert.equal(await p.locator('html').evaluate(e=>matchMedia('(prefers-color-scheme: dark)').matches),colorScheme==='dark');
   for(const [name,price,link] of priced){
    const card=p.getByRole('article',{name:new RegExp(name,'i')}).filter({has:p.locator('a[href="https://buy.stripe.com/'+link+'"]')});
    assert.equal(await card.count(),1,name+' checkout link');
    assert.match(await card.innerText(),new RegExp('\\$'+price+'\\b'));
   }
   await p.getByText('Scanning starts only after written authorization.').waitFor();
   await p.getByRole('link',{name:'See a sample report',exact:true}).click();
   await p.waitForURL(go('samples.html?view=report'));
   const lab=p.locator('.ks-lab'),panel=await selected(lab,'Report');
   const counts=await panel.locator('.ks-bars li strong').allTextContents();
   assert.deepEqual(counts,['0','0','4','10','27']);
   await panel.getByRole('link',{name:'View the sample report'}).click();
   await p.waitForURL(go('?demo=report#app'));
   await selected(p.locator('.kryft-demo'),'Report');
   await p.goBack();await p.waitForURL(go('samples.html?view=report'));await selected(lab,'Report');
   const report=lab.getByRole('tab',{name:/Report/i}); await report.focus();await p.keyboard.press('ArrowRight');
   const rescan=await selected(lab,'Re-scan');assert.equal(new URL(p.url()).searchParams.get('view'),'rescan');
   await rescan.getByRole('link',{name:'View the sample re-scan'}).click();
   await p.waitForURL(go('?demo=rescan#app'));await selected(p.locator('.kryft-demo'),'Re-scan');
   assert.deepEqual(externalOps,[]);
   cases++;
  } finally { await p.close(); }
 }
 } finally {await b.close();}
 console.log('PASS: '+cases+' pricing alias / sample report / re-scan cases; read-only checkout URLs and approval copy checked; no external operational request.');
})().catch(e=>{console.error(e);process.exit(1)});
