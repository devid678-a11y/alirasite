export async function makeRegistryPdf(r,company,logoUrl="/logo-new.png") {
  const i={name:r.title,model:r.designation,registry:r.registry,serial:r.serial};
  const source=r.url;
  const faces=await Promise.all(["cyrillic","latin"].map(part=>new FontFace("AliraPdfRoboto",`url(/cabinet-preview/roboto-${part}.woff2)`,{weight:"100 900",unicodeRange:part==="cyrillic"?"U+301,U+400-45F,U+490-491,U+4B0-4B1,U+2116":"U+0-FF,U+2000-206F,U+20AC"}).load()));
  faces.forEach(face=>document.fonts.add(face));
  await Promise.all([400,700].map(weight => document.fonts.load(`${weight} 24px AliraPdfRoboto`, "АЛИРА ABC 0123456789 № «»")));
  const W=1190,H=1684,M=90,blue="#173b69",ink="#172a40",muted="#566b82";
  const pages=[];let canvas,ctx,y;
  const logo=new Image();logo.src=logoUrl;try{await logo.decode()}catch{}
  const date=v=>v&&/^\d{4}-\d{2}-\d{2}$/.test(v)?v.split("-").reverse().join("."):v||"—";
  function font(size,bold=false){ctx.font=(bold?"700 ":"400 ")+size+"px AliraPdfRoboto";}
  function text(t,x,z,size=24,color=ink,bold=false){font(size,bold);ctx.fillStyle=color;ctx.fillText(String(t),x,z);}
  function wrap(t,width,size=24){font(size);let lines=[],line="";for(const word of String(t||"—").split(/\s+/)){let part=word;while(ctx.measureText(part).width>width){let n=1;while(n<part.length&&ctx.measureText(part.slice(0,n+1)).width<=width)n++;if(line){lines.push(line);line=""}lines.push(part.slice(0,n));part=part.slice(n)}if(line&&ctx.measureText(line+" "+part).width>width){lines.push(line);line=part}else line+=(line?" ":"")+part;}if(line)lines.push(line);return lines;}
  function page(){canvas=document.createElement("canvas");canvas.width=W;canvas.height=H;ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,W,H);if(logo.naturalWidth)ctx.drawImage(logo,M,48,88,88);text("АЛИРА",M+108,107,42,blue,true);text("МЕТРОЛОГИЧЕСКИЙ УЧЁТ",W-450,100,20,muted,true);ctx.fillStyle=blue;ctx.fillRect(M,150,W-2*M,5);y=204;pages.push(canvas);}
  function ensure(h){if(y+h>H-110)page()}
  function paragraph(t,size=24,color=ink){for(const line of wrap(t,W-2*M,size)){ensure(size+12);text(line,M,y+size,size,color);y+=size+12;}y+=12;}
  function heading(t){ensure(80);text(t,M,y+30,30,blue,true);y+=53;}
  function row(label,value){let L=wrap(label,350,23),V=wrap(value,W-2*M-390,24);let max=Math.max(L.length,V.length);for(let start=0;start<max;start+=18){let a=L.slice(start,start+18),b=V.slice(start,start+18),h=Math.max(a.length,b.length)*33+20;ensure(h);ctx.fillStyle="#f3f6fa";ctx.fillRect(M,y,370,h);a.forEach((v,j)=>text(v,M+12,y+30+j*33,23,muted));b.forEach((v,j)=>text(v,M+390,y+30+j*33,24,ink));ctx.fillStyle="#dce5ef";ctx.fillRect(M,y+h-1,W-2*M,1);y+=h;}}
  page();heading("Сведения о средстве измерений и поверке");paragraph("Сформировано: "+new Date().toLocaleDateString("ru-RU"),22,muted);
  heading("Средство измерений");row("Наименование СИ",i.name);row("Тип / модель",i.model);row("Номер в Госреестре",i.registry);row("Заводской / серийный номер",i.serial);row("Модификация СИ",r.modification);if(r.manufactureYear)row("Год выпуска",r.manufactureYear);if(company)row("Владелец СИ",company);
  heading("Сведения о поверке");row("Организация-поверитель",r.organization);if(r.verificationType)row("Тип поверки",r.verificationType);if(r.documentName)row("Поверка выполнена по",r.documentName);if(r.signCipher)row("Шифр знака поверки",r.signCipher);row("Дата поверки",date(r.verificationDate));row("Результат поверки",r.applicability===true||r.applicability==="true"?"Пригоден":r.applicability===false||r.applicability==="false"?"Непригоден":"Не указан");row("Номер свидетельства / извещения",r.certificateNumber);row("Действительна до",date(r.validDate));
  heading("Источник сведений");paragraph(source||"Ссылка на запись ФГИС «Аршин» отсутствует.",22,blue);
  paragraph("Информационный документ. Сформирован сервисом АЛИРА по сведениям ФГИС «Аршин». Не является свидетельством о поверке или извещением о непригодности и не подтверждает проведение поверки АЛИРОЙ.",20,muted);
  const bytes=[],offsets=[0];let offset=0;const enc=new TextEncoder();function push(v){const b=typeof v==="string"?enc.encode(v):v;bytes.push(b);offset+=b.length;}function obj(id,body){offsets[id]=offset;push(id+" 0 obj\n");push(body);push("\nendobj\n");}
  push("%PDF-1.4\n");obj(1,"<< /Type /Catalog /Pages 2 0 R >>");obj(2,"<< /Type /Pages /Count "+pages.length+" /Kids ["+pages.map((_,j)=>(3+j*3)+" 0 R").join(" ")+"] >>");
  for(let j=0;j<pages.length;j++){let p=pages[j],id=3+j*3,c=p.getContext("2d");c.font="20px AliraPdfRoboto";c.fillStyle=muted;c.fillText("АЛИРА · "+(j+1)+" / "+pages.length,M,H-45);const jpg=new Uint8Array(await (await new Promise(resolve=>p.toBlob(resolve,"image/jpeg",.94))).arrayBuffer());obj(id,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 "+(id+1)+" 0 R >> >> /Contents "+(id+2)+" 0 R >>");offsets[id+1]=offset;push((id+1)+" 0 obj\n<< /Type /XObject /Subtype /Image /Width "+W+" /Height "+H+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+jpg.length+" >>\nstream\n");push(jpg);push("\nendstream\nendobj\n");const stream="q 595 0 0 842 0 0 cm /Im0 Do Q\n";obj(id+2,"<< /Length "+stream.length+" >>\nstream\n"+stream+"endstream");}
  const xref=offset;push("xref\n0 "+offsets.length+"\n0000000000 65535 f \n");for(let j=1;j<offsets.length;j++)push(String(offsets[j]).padStart(10,"0")+" 00000 n \n");push("trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n");return new Blob(bytes,{type:"application/pdf"});
}
