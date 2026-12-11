import { cp, mkdir, readdir } from "node:fs/promises";
import path from "node:path";
const root=process.cwd(), modules=path.join(root,"node_modules"), dest=path.join(root,"public","cabinet-preview","ocr-assets");
await mkdir(path.join(dest,"core"),{recursive:true});
await mkdir(path.join(dest,"lang"),{recursive:true});
for(const f of ["tesseract.min.js","worker.min.js"])await cp(path.join(modules,"tesseract.js","dist",f),path.join(dest,f));
for(const f of await readdir(path.join(modules,"tesseract.js-core")))if(/\.wasm(?:\.js)?$/.test(f))await cp(path.join(modules,"tesseract.js-core",f),path.join(dest,"core",f));
for(const lang of ["rus","eng"])await cp(path.join(modules,"@tesseract.js-data",lang,"4.0.0_best_int",lang+".traineddata.gz"),path.join(dest,"lang",lang+".traineddata.gz"));

for(const f of ["pdf.mjs","pdf.worker.mjs"])await cp(path.join(modules,"pdfjs-dist","legacy","build",f),path.join(dest,f));
