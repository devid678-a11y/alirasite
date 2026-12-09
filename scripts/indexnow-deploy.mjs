import { readFile, writeFile, rename, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
const host = "xn--80aapko5acgl.xn--p1ai";
const origin = "https://" + host;
const key = "8d22dfb7f94d4d1685e13cbfe4b26715";
const stateFile = ".indexnow-state.json";
const hash = async (directory) => {
  const h = createHash("sha256");
  async function walk(p) {
    const entries = await readdir(p,{withFileTypes:true});
    for (const e of entries.sort((a,b)=>a.name.localeCompare(b.name))) {
      const file = path.join(p,e.name);
      if (e.isDirectory()) await walk(file);
      else if (/\.(tsx?|css|json)$/.test(e.name)) {h.update(file);h.update(await readFile(file));}
    }
  }
  await walk(directory); return h.digest("hex");
};
const response = await fetch("http://127.0.0.1:3000/sitemap.xml",{signal:AbortSignal.timeout(60000)});
if (!response.ok) throw new Error("Sitemap HTTP "+response.status);
const xml = await response.text();
const urls = [...new Set([...xml.matchAll(/<loc>(.*?)<\/loc>/gs)].map(m=>m[1].replaceAll("&amp;","&")).map(raw=>new URL(raw)).filter(u=>u.origin===origin).map(u=>u.href))];
if (!urls.length || !urls.some(u=>u.includes("/catalog/"))) throw new Error("Unexpected empty sitemap/catalog");
const groups = {catalog:await hash("src/app/catalog"),services:await hash("src/app/services"),shared:await hash("src/components")};
let before = {urls:[],groups:{}};
try {before=JSON.parse(await readFile(stateFile,"utf8"));} catch(e){if(e.code!=="ENOENT") throw e;}
if(before.urls.length>100 && urls.length<before.urls.length*0.8) throw new Error("Safety check: sitemap shrank unexpectedly");
const previous = new Set(before.urls), current = new Set(urls);
const changed = new Set([...urls.filter(u=>!previous.has(u) || groups.shared!==before.groups.shared || (u.startsWith(origin+"/catalog") && groups.catalog!==before.groups.catalog) || (u.startsWith(origin+"/services") && groups.services!==before.groups.services)),...before.urls.filter(u=>!current.has(u))]);
console.log("IndexNow: "+changed.size+" URLs changed, "+urls.length+" sitemap URLs.");
const list=[...changed];
for(let i=0;i<list.length;i+=10000){
 const res=await fetch("https://yandex.com/indexnow",{method:"POST",headers:{"Content-Type":"application/json; charset=utf-8"},body:JSON.stringify({host,key,keyLocation:origin+"/"+key+".txt",urlList:list.slice(i,i+10000)}),signal:AbortSignal.timeout(30000)});
 console.log("IndexNow batch "+(i/10000+1)+": HTTP "+res.status);
 if(![200,202].includes(res.status)) throw new Error("IndexNow HTTP "+res.status+" "+(await res.text()).slice(0,300));
}
await writeFile(stateFile+".tmp",JSON.stringify({urls,groups}));
await rename(stateFile+".tmp",stateFile);
