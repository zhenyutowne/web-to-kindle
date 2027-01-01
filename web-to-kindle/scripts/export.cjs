const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const {chromium} = require(require.resolve('playwright', {paths: [
  path.join(os.homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/node'), __dirname
]}));

async function run() {
  const [raw, dir='outputs', mode] = process.argv.slice(2);
  const url = new URL(raw);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password)
    throw Error('Expected an HTTP(S) URL without embedded credentials');
  const browser = await chromium.launch({channel:'chrome', chromiumSandbox:true});
  try {
    const page = await browser.newPage({acceptDownloads:false, viewport:{width:1280,height:900}});
    const response = await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:45000});
    if (!response?.ok()) throw Error('HTTP '+response?.status());
    if (!/html/i.test(response.headers()['content-type']||'')) throw Error('Expected HTML');
    await page.waitForLoadState('networkidle',{timeout:5000}).catch(()=>{});
    const issues = await page.evaluate(async ()=>{
      const sleep = ms=>new Promise(resolve=>setTimeout(resolve,ms));
      const warnings=[];
      const root=document.scrollingElement || document.documentElement;
      for(let i=0;i<80;i++){
        window.scrollBy({top:innerHeight*0.85,behavior:'instant'});
        await sleep(120);
        if(root.scrollTop+innerHeight>=root.scrollHeight-2) {
          await sleep(350);
          if(root.scrollTop+innerHeight>=root.scrollHeight-2) break;
        }
        if(i===79) warnings.push('Scroll limit reached, check end of page');
      }
      window.scrollTo({top:0,behavior:'instant'});
      const imgs=[...document.images].filter(i=>i.currentSrc||i.src);
      await Promise.race([Promise.allSettled([document.fonts.ready,...imgs.map(i=>i.decode())]),sleep(6000)]);
      const missing=imgs.filter(i=>!i.naturalWidth).length;
      if(missing) warnings.push(missing+' images unavailable');
      return warnings;
    });
    const title=(await page.title()).trim()||url.hostname;
    if (/^(just a moment|attention required|access denied|verify you are human)/i.test(title))
      throw Error('Site requires verification');
    if(mode==='--screen') await page.emulateMedia({media:'screen'});
    await page.addStyleTag({content:'@page {size:A4;margin:12mm} img, svg, video {max-width:100%} pre {white-space:pre-wrap;overflow-wrap:anywhere}'}).catch(()=>issues.push('Custom print styling unavailable'));
    const pdf=await page.pdf({format:'A4',printBackground:true,tagged:true});
    const base=Array.from(title.replace(/[\x00-\x1f\\/:*?"<>|]/g,' ').replace(/\s+/g,' ').replace(/^[. ]+|[. ]+$/g,'')).slice(0,55).join('')||'Webpage';
    fs.mkdirSync(dir,{recursive:true});
    for(let i=1;;i++){
      const file=path.resolve(dir,base+(i===1?'':' ('+i+')')+'.pdf');
      try {fs.writeFileSync(file,pdf,{flag:'wx'});}
      catch(e){if(e.code==='EEXIST')continue;throw e;}
      console.log(JSON.stringify({file,title,issues}));
      break;
    }
  } finally {await browser.close();}
}
run().catch(e=>{console.error(e.message);process.exitCode=1;});
