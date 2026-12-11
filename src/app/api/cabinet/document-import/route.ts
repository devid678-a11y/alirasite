import { NextResponse } from "next/server";
// @ts-expect-error The legacy Word parser has no bundled declarations.
import WordExtractor from "word-extractor";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const LIMIT = 10_000_000;
let busy = 0;
const fail = (error:string,status=400) => NextResponse.json({error},{status});

export async function POST(request:Request) {
  if(request.headers.get("x-cabinet-request")!=="1")return fail("Требуется авторизация.",401);
  const format=new URL(request.url).searchParams.get("format");
  if(format!=="doc"&&format!=="pdf")return fail("Неподдерживаемый формат.");
  const length=Number(request.headers.get("content-length"));
  if(!length||length>LIMIT)return fail("Выберите файл до 10 МБ.",413);
  try{
    const upstream=new URL(process.env.CRM_CABINET_API_URL||"https://46.254.20.209/cabinet_api.php");
    if(upstream.protocol!=="https:"||upstream.username||upstream.password)return fail("Сервис недоступен.",503);
    upstream.searchParams.set("action","organizations");
    const auth=await fetch(upstream,{headers:{cookie:request.headers.get("cookie")||"",accept:"application/json"},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000)});
    if(!auth.ok)return fail("Войдите в личный кабинет.",401);
    const data=await auth.json();
    if(!Array.isArray(data.organizations)||!data.organizations.length)return fail("Войдите в личный кабинет.",401);
  }catch{return fail("Не удалось проверить авторизацию.",503);}
  if(busy>=2)return fail("Распознавание занято. Повторите через минуту.",429);
  busy++;
  try{
    const bytes=Buffer.from(await request.arrayBuffer());
    if(bytes.length>LIMIT)return fail("Выберите файл до 10 МБ.",413);
    let rows:string[][]=[];
    if(format==="doc"){
      if(bytes.subarray(0,8).toString("hex")!=="d0cf11e0a1b11ae1")return fail("Файл не является документом DOC.");
      const doc=await new WordExtractor().extract(bytes);
      const body:string=doc.getBody();
      rows=body.split(/\r?\n/).map(line=>line.split(/\t|\x07| {2,}/).map(cell=>cell.trim()));
    }else{
      if(!bytes.subarray(0,1024).includes(Buffer.from("%PDF-")))return fail("Файл не является PDF.");
      const task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,useSystemFonts:true,disableFontFace:true});
      try{
        const pdf=await task.promise;
        if(pdf.numPages>100)return fail("В PDF допускается до 100 страниц.");
        for(let p=1;p<=pdf.numPages;p++){
          const page=await pdf.getPage(p);
          const content=await page.getTextContent();
          const lines:{y:number;parts:{x:number;w:number;s:string;h:number}[]}[]=[];
          for(const item of content.items){
            if(!("str" in item)||!item.str.trim())continue;
            const x=item.transform[4],y=item.transform[5],h=Math.abs(item.height)||10;
            let line=lines.find(l=>Math.abs(l.y-y)<3);
            if(!line){line={y,parts:[]};lines.push(line);}
            line.parts.push({x,w:item.width,s:item.str,h});
          }
          for(const line of lines.sort((a,b)=>b.y-a.y)){
            const cells:string[]=[];let end=-Infinity;
            for(const part of line.parts.sort((a,b)=>a.x-b.x)){
              if(!cells.length||part.x-end>Math.max(7,part.h*0.8))cells.push(part.s.trim());
              else cells[cells.length-1]+=(part.x-end>1?" ":"")+part.s.trim();
              end=part.x+part.w;
            }
            if(cells.length)rows.push(cells);
          }
          page.cleanup();
        }
      }finally{await task.destroy();}
    }
    rows=rows.filter(row=>row.some(Boolean));
    if(!rows.some(row=>row.length>1))return format==="pdf"?NextResponse.json({error:"PDF требует OCR.",ocrRequired:true},{status:422}):fail("Не найдена таблица с текстом.");
    if(rows.length>10001)return fail("В одном файле допускается до 10 000 строк.");
    return NextResponse.json({rows});
  }catch{return fail("Не удалось прочитать документ. Проверьте формат и отсутствие пароля.");}
  finally{busy--;}
}
