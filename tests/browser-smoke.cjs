/* Run with Playwright installed, or available in NODE_PATH.
 * Set CHROMIUM_PATH to use a custom Chromium executable. */
const assert = require('node:assert/strict');
const {createServer} = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const {chromium} = require('playwright');

const root = path.resolve(__dirname,'..');
const routes = ['', 'business.html', 'developers.html', 'pricing.html', 'resources.html', 'contact-sales.html', 'scan.html', 'products.html'];
const type = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript'};
const server = createServer(async (req,res) => {
  try {
    const url = new URL(req.url,'http://localhost');
    if (!url.pathname.startsWith('/Kryft/')) throw new Error('Not found');
    const file = path.resolve(root, url.pathname.slice('/Kryft/'.length) || 'index.html');
    if (!file.startsWith(root+path.sep)) throw new Error('Not found');
    const data = await fs.readFile(file);
    res.writeHead(200,{'Content-Type':type[path.extname(file)]||'application/octet-stream'}).end(data);
  } catch { res.writeHead(404).end(); }
});
async function main() {
  await new Promise(done => server.listen(0,'127.0.0.1',done));
  const base = 'http://127.0.0.1:'+server.address().port+'/Kryft/';
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
  let failed;
  try {
    for (const colorScheme of ['light','dark']) for (const viewport of [{width:1348,height:930},{width:768,height:900},{width:390,height:844},{width:320,height:740}]) {
      const ctx = await browser.newContext({viewport,colorScheme,reducedMotion:'reduce',acceptDownloads:true});
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', err => errors.push(String(err)));
      page.on('response', r => {if(r.url().startsWith(base)&&r.status()>=400) errors.push(r.status()+' '+r.url());});
      for (const route of routes) {
        await page.goto(base+route);
        if (route === 'products.html') await page.waitForURL(base+'index.html');
        assert.equal(await page.locator('main h1').first().isVisible(),true,route+' heading');
        assert.equal(await page.locator('nav .brand').isVisible(),true,route+' brand');
        const layout = await page.evaluate(() => ({
          page:document.documentElement.clientWidth, scroll:document.documentElement.scrollWidth,
          bg:getComputedStyle(document.body).backgroundColor,
          over:[...document.querySelectorAll('body *')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&b.right>document.documentElement.clientWidth+2}).map(e=>e.tagName+'.'+e.className).slice(0,9)
        }));
        assert(layout.scroll<=layout.page+1,`${route} overflows at ${viewport.width}: ${JSON.stringify(layout)}`);
        assert.equal(layout.bg,colorScheme==='dark'?'rgb(11, 11, 11)':'rgb(247, 247, 245)',route+' surface');
        assert.equal(await page.locator('html').getAttribute('data-theme'),colorScheme);
        if(process.env.KRYFT_SHOTS && [1348,390].includes(viewport.width))
          await page.screenshot({path:path.join(process.env.KRYFT_SHOTS, colorScheme+'-'+viewport.width+'-'+(route||'home.html')+'.png')});
      }
      await page.goto(base);
      const products=page.locator('.product-trigger');
      if (viewport.width<=850) {
        await page.getByRole('button',{name:'Toggle navigation'}).click();
        assert.equal(await page.locator('.mobile-toggle').getAttribute('aria-expanded'),'true');
        await products.click();
      } else {
        await products.hover();
      }
      assert.equal(await products.getAttribute('aria-expanded'),'true');
      await page.locator('.product-options a').nth(1).focus();
      assert.equal(await page.locator('.product-art [data-art]').nth(1).isVisible(),viewport.width>850);
      await page.keyboard.press('Escape');
      assert.equal(await products.getAttribute('aria-expanded'),'false');
      if (viewport.width<=850) await page.keyboard.press('Escape');
      assert.deepEqual(errors,[]);
      await ctx.close();
      console.log(`${colorScheme} ${viewport.width}px: ${routes.length} routes rendered without document overflow or page errors; navigation verified`);
    }

    const ctx = await browser.newContext({viewport:{width:1348,height:930},colorScheme:'light',reducedMotion:'reduce',acceptDownloads:true});
    const page = await ctx.newPage();
    await page.goto(base);
    const themeSwitch = () => page.getByRole('button',{name:'Dark mode',exact:true});
    await page.emulateMedia({colorScheme:'dark'});
    await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
    await page.emulateMedia({colorScheme:'light'});
    await page.waitForFunction(()=>document.documentElement.dataset.theme==='light');
    await themeSwitch().click();
    assert.equal(await themeSwitch().getAttribute('aria-pressed'),'true');
    await page.goto(base+'pricing.html');
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    await page.reload();
    assert.equal(await themeSwitch().getAttribute('aria-pressed'),'true');
    await themeSwitch().click();
    await page.goto(base);
    assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
    console.log('Theme: live device preference, manual switch, navigation and reload persistence verified');
    assert.equal(await page.locator('.launch').count(),1);
    const workspace = page.getByRole('tablist',{name:'Workspace views'});
    await workspace.getByRole('tab',{name:'Surface'}).click();
    assert.equal(await page.getByRole('tabpanel',{name:'Surface'}).locator('h2').innerText(),'Public footprint');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.getByRole('tabpanel',{name:'Intel'}).locator('h2').innerText(),'Remediation priorities');
    assert.equal(await page.locator('#field-detail').getAttribute('href'),'#intel');
    await page.keyboard.press('Home');
    assert.equal(await page.getByRole('tabpanel',{name:'Scan'}).locator('h2').innerText(),'Exposure overview');
    assert.equal(await page.locator('.assessment-steps li').count(),3);
    assert.match(await page.locator('h1').innerText(),/Vulnerability scans/);
    assert.match(await page.locator('.scope-stamp').innerText(),/NOT LIVE/);
    assert.equal(await page.getByRole('link',{name:'Choose an assessment',exact:true}).getAttribute('href'),'pricing.html');
    for (const [id,expected] of [['scan','Priority findings'],['surface','Sample services'],['intel','Evidence categories']]) {
      const section = page.locator('#'+id);
      await section.locator('[data-view="1"]').click();
      assert.match(await section.locator('.workspace h3').innerText(),new RegExp(expected));
      assert.equal(await section.locator('[data-sidebar-view="1"]').getAttribute('aria-pressed'),'true');
      await section.locator('.run-demo').click();
      await section.getByText('Demonstration complete · Sample data only.').waitFor();
    }
    await page.locator('[data-report="2"]').click();
    assert.equal(await page.locator('#kreport h2').innerText(),'Fix-first checklist');
    await page.locator('[data-flow="3"]').click();
    assert.equal(await page.locator('#flow-title').innerText(),'Compliance');
    await page.locator('[data-kformat="3"]').click();
    assert.match(await page.locator('#kx-filename').innerText(),/Example ticket/);
    await page.locator('#cta-domain').fill('example.com');
    await page.locator('#cta-domain').press('Enter');
    await page.waitForURL(base+'scan.html?domain=example.com');
    assert.equal(await page.locator('#target').inputValue(),'example.com');
    console.log('Home: all three simulations and product tabs, report/workflow controls, and domain handoff verified');

    // Deterministic public DNS response: this tests parsing, states and export, not the external provider.
    let lookups=0;
    await page.route('https://dns.google/resolve?**',route=>{
      lookups++;
      const url = new URL(route.request().url());
      const answer=url.searchParams.get('type')==='A'?[{type:1,name:'example.com.',data:'192.0.2.1',TTL:300}]:[];
      return route.fulfill({json:{Status:0,Answer:answer},headers:{'Access-Control-Allow-Origin':'*'}});
    });
    await page.locator('#target').fill('https://example.com/');
    await page.locator('#target').press('Enter');
    assert.match(await page.locator('#status').innerText(),/valid domain/);
    assert.equal(lookups,0);
    await page.locator('#target').fill('example.com');
    await page.locator('#mode').selectOption({label:'Address records'});
    await page.locator('#target').press('Enter');
    await page.getByText('Live lookup complete · 1 records').waitFor();
    assert.equal(lookups,2);
    assert.equal(await page.locator('#m0').innerText(),'1');
    const dns = page.waitForEvent('download'); await page.locator('#export').click();
    assert.equal((await dns).suggestedFilename(),'kryft-dns-report.json');

    await page.goto(base+'developers.html');
    await page.locator('[data-api="1"]').click();
    assert.match(await page.locator('#endpoint').innerText(),/assets/i);
    await page.locator('[data-lang="1"]').click();
    assert.match(await page.locator('#code').innerText(),/python|import/i);

    await page.goto(base+'resources.html');
    await page.locator('#help-search').fill('authorization');
    await page.locator('#search-results a').first().waitFor();
    await page.locator('#help-search').press('Enter');
    await page.locator('#article-view').waitFor();
    await page.locator('#help-back').click();
    await page.locator('#help-topics').waitFor();

    await page.goto(base+'pricing.html');
    await page.locator('[data-kplan="ongoing"]').click();
    await page.locator('#ongoing').waitFor();
    assert.match(await page.locator('#ongoing').innerText(),/\$129/);
    assert.match(await page.locator('#ongoing').innerText(),/\$149/);
    await page.locator('[data-kplan="assess"]').click();
    assert.match(await page.locator('#assess').innerText(),/\$299[\s\S]+\$399[\s\S]+\$499/);
    await page.locator('#kx-more').click();
    assert.equal(await page.locator('#kx-more').getAttribute('aria-expanded'),'true');

    await page.goto(base+'contact-sales.html?interest=External%20assessment&plan=Standard');
    assert.equal(await page.locator('input[value="External assessment"]').isChecked(),true);
    assert.equal(await page.locator('select[name=Plan]').inputValue(),'Standard');
    for(const [name,value] of [['First name','Sample'],['Last name','Tester'],['Work email','sample@example.com'],['Company','Example']])
      await page.locator('input[name="'+name+'"]').fill(value);
    await page.locator('input[name="Company size"]').first().check();
    await page.locator('textarea').fill('A local test of the Kryft inquiry download.');
    const inquiry = page.waitForEvent('download');
    await page.getByRole('button',{name:'Download inquiry'}).click();
    assert.equal((await inquiry).suggestedFilename(),'kryft-inquiry.txt');
    assert.match(await page.locator('#salesstatus').innerText(),/has not been sent/);
    console.log('DNS fixture and export, developer examples, help search, prices/comparison and local inquiry download verified');
  } catch(error){failed=error;}
  finally{await browser.close();server.close();}
  if(failed) throw failed;
}
main().catch(error=>{console.error(error);process.exit(1);});
