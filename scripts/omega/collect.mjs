// From project root: node scripts/omega/collect.mjs [maxProducts]
// Review output only. Never writes to CMS, src/data or public.
import {load} from 'cheerio';
import fs from 'node:fs/promises';
import {setTimeout as wait} from 'node:timers/promises';
const root='https://omega-tg.com', dir='.omega-review';
const read=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const existing=await read('src/data/products.json'), copy=await read(new URL('./approved-copy.json',import.meta.url));
const max=Number(process.argv[2]||Infinity);
await fs.mkdir(dir,{recursive:true});
const save=async(name,obj)=>fs.writeFile(dir+'/'+name+'.json',JSON.stringify(obj,null,2));
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const norm=s=>clean(s).toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]/g,'');
const known=existing.map(p=>[p.id,norm(p.name)]);
const urls=new Map(), queue=new Set(['/catalog']), errors=[], rows=[];
function url(h,base){
 try{const u=new URL(h,root+base);
 if(u.protocol==='https:'&&['omega-tg.com','www.omega-tg.com'].includes(u.host)&&!u.username&&!u.password)return u;
 }catch{}
}
async function page(path){
 const file=dir+'/'+encodeURIComponent(path)+'.html';
 try{return load(await fs.readFile(file,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
 await wait(1400);
 const r=await fetch(root+path,{redirect:'manual',signal:AbortSignal.timeout(25000)});
 if([403,429].includes(r.status))throw Object.assign(Error('Stop '+r.status),{stop:true});
 if(!r.ok||!r.headers.get('content-type')?.includes('text/html'))throw Error('HTTP '+r.status);
 const html=await r.text();
 if(!load(html)('h1').length)throw Error('No h1');
 await fs.writeFile(file,html);
 return load(html);
}
function fail(path,e){if(e.stop)throw e;errors.push({path,error:String(e)})}
for(const path of queue){
 if(queue.size>3000)throw Error('Check pagination');
 try{
 const $=await page(path);
 $('a[href]').each((_,a)=>{
 const u=url($(a).attr('href'),path);if(!u)return;
 const p=u.pathname.replace(/\/$/,'');
 if(/^\/category\/\d+(\/page\/\d+)?$/.test(p)||p==='/catalog'){
 const n=u.searchParams.get('page');queue.add(p+(n&&/^\d+$/.test(n)?'?page='+n:''));
 }
 if(/^\/product\/\d+$/.test(p)){
 if(!urls.has(p))urls.set(p,new Set());
 urls.get(p).add(path);
 }
 });
 }catch(e){fail(path,e)}
 if(urls.size>=max)break;
}
await save('links',Array.from(urls,([p,v])=>[p,[...v]]));
for(const path of [...urls.keys()].slice(0,max)){
 try{
 const $=await page(path);
 $('script,style,footer,nav,header,noscript').remove();
 const name=clean($('h1').first().text()), source=root+path;
 if(!norm(name))throw Error('Missing product name');
 const text=clean($('body').text());
 const brand=text.match(/Производитель\s*:\s*(.{1,90}?)\s*Метод контроля\s*:/i)?.[1];
 const specs=[];
 $('table tr').each((_,tr)=>{
 const cells=$(tr).children('th,td').map((_,c)=>clean($(c).text())).get();
 if(cells.length>=2&&!/руб|₽|цена|стоимость|телефон|@/i.test(cells.join(' ')))specs.push(cells);
 });
 const assets=new Set();
 $('meta[property="og:image"],img,a[href]').each((_,a)=>{
 const u=url($(a).attr('content')||$(a).attr('data-src')||$(a).attr('src')||$(a).attr('href'),path);
 if(u&&/\.(jpe?g|webp|png|pdf)$/i.test(u.pathname)&&!/logo|icon|banner/i.test(u.pathname))assets.add(u.origin+u.pathname);
 });
 const draft=copy.find(x=>x.source===source);
 const model=norm(draft?.model||name.match(/[\wа-яё-]*\d[\wа-яё-]*/i)?.[0]);
 const matches=known.filter(([id,n])=>n===norm(name)||id===draft?.id||(model.length>=4&&n.includes(model))).map(([id])=>id);
 known.push([source,norm(name)]);
 rows.push({source,name,brand,categories:[...urls.get(path)],specs,assetCandidates:[...assets],matches,draft,
 review:['category','assets','stock','specs',...(!draft?['copy']:norm(draft.name)!==norm(name)?['name']:[]),...(matches.length?['duplicate']:[])]});
 await save('products',rows);
 }catch(e){fail(path,e)}
}
await save('errors',errors);
console.log({discovered:urls.size,parsed:rows.length,errors:errors.length});
if(!rows.length||errors.length)process.exitCode=1;
