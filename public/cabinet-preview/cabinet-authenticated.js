import {makeInstrumentPdf} from "./instrument-pdf.js?v=2";
import {readRegister} from "./import.js?v=20261211-ux1";
import {setupPwa, setPwaActive, syncPush} from "./pwa.js?v=20261229-30-7-reminders";

const $ = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const iso = date => date.toISOString().slice(0,10);
const now = new Date();
const today = iso(now);
const shifted = days => iso(new Date(+now + days * 86400000));
const fmt = value => value ? new Date(value+"T12:00:00").toLocaleDateString("ru-RU") : "—";
const uid = () => crypto.randomUUID();
const sections = {
  overview:["⌂","Обзор"], instruments:["▤","Приборы"], schedule:["▦","Сроки"], requests:["◷","Заявки"],
  documents:["▧","Документы"], import:["⇧","Импорт"], reports:["▥","Отчёты"],
  activity:["≡","История"], settings:["⚙","Настройки"]
};
const fields = [
  ["name","Наименование",["прибор","тип","наименование си","средство измерений","название","type","instrument","name"]],
  ["code","Учётный номер",["инвентарный номер","контрольный номер","номер си","control no","control number","asset number"]],
  ["serial","Заводской номер",["серийный номер","зав номер","зав no","serial number","serial no","sn"]],
  ["maker","Производитель",["изготовитель","manufacturer"]],
  ["model","Модель",["марка","model"]],
  ["location","Подразделение",["место","местоположение","location"]],
  ["last","Дата последней поверки",["дата поверки","последняя поверка","last calibrated","last calibration date"]],
  ["due","Дата следующей поверки",["срок поверки","следующая поверка","действительна до","next due","next due date"]],
  ["certificate","Номер свидетельства",["свидетельство","номер записи","certificate","certificate reference"]]
];
const initial = [
  ["Штангенциркуль","Mitutoyo","CD-15APX","43719","ОТК",-6],
  ["Манометр","WIKA","111.10","54821","Цех № 1",8],
  ["Рулетка измерительная","Stanley","PowerLock 5 м","32891","Склад",22],
  ["Мультиметр","Fluke","87V","60912","Лаборатория",68],
  ["Анализатор спектра","Keysight","N9020B","78124","Лаборатория",115],
  ["Линейка измерительная","","300 мм","83143","ОТК",null]
].map(([name,maker,model,serial,location,days],i)=>({
  id:"demo-"+i, name,maker,model,serial,location,code:"СИ-00"+(i+1),
  due:days===null?"":shifted(days), records:days===null?[]:[{date:shifted(days-365),result:"Годен",provider:"Демонстрационная лаборатория",certificate:"ДЕМО-"+(i+1),due:shifted(days)}]
}));
const importFields = [["name","Название",["наименование","прибор"]],["model","Тип",["модель"]],["registry","№ Госреестра",["номер госреестра","госреестр","грси","номер грси","номер в госреестре си","регистрационный номер типа си","номер типа си"]],["serial","Заводской номер",["серийный номер","зав номер","заводской","зав №","serial number","s/n"]]];
let arshin = new Map(), lookup = null;
const pair = i => JSON.stringify([i.registry,i.serial]);
const arshinLink = url => /^https:\/\/fgis\.gost\.ru\/fundmetrology\/cm\/results\/[\w.-]+$/.test(url||"") ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Аршин ↗</a>` : "";
const defaultState = {instruments:[], requests:[], activity:[], settings:{company:"Демо организация",email:"",days:[30,7]}, views:[]};
let state = {...structuredClone(defaultState),instruments:[]}, clientId='', organizations=[], authenticated=false, loading=false, sequence=0, pwaInitialized=false;
async function portal(action,body,params={}){
  const url=new URL('/api/cabinet',location.origin);
  url.searchParams.set('action',action);
  for(const [key,value] of Object.entries(params)) url.searchParams.set(key,value);
  const response=await fetch(url,{method:body===undefined?'GET':'POST',headers:body===undefined?{}:{'Content-Type':'application/json','X-Cabinet-Request':'1'},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});
  const data=await response.json();
  if(!response.ok)throw Object.assign(new Error(data.error||'Ошибка API'),{status:response.status});
  return data;
}
function clearScope(){
  sequence++;authenticated=false;selected.clear();arshin.clear();lookup?.abort();lookup=null;imported=undefined;fileVersion++;clearPhotos();
  state={...structuredClone(defaultState),instruments:[],orders:[],documents:[]};
  setPwaActive(false);
  if(pwaInitialized)void syncPush();
  if($('dialog').open)$('dialog').close();
  $('nav').innerHTML='';
  document.querySelector('.account div').innerHTML='';
}
let joinLink='', onboarding=false;
const currentOrg=()=>organizations.find(o=>String(o.id)===clientId);
function authLayout(step,title,subtitle,body){
  document.body.classList.add('auth-mode');
  $('content').innerHTML=`<section class="welcome"><div class="welcome-kicker">ЛИЧНЫЙ КАБИНЕТ АЛИРА ${step?' · ШАГ '+step+' ИЗ 3':''}</div>${step?`<div class="welcome-progress">${[1,2,3].map(n=>`<span class="${n<=step?'done':''}"></span>`).join('')}</div>`:''}<h1>${title}</h1><p class="muted">${subtitle}</p>${body}</section>`;
}
function loginScreen(error='',register=false){
  clearAllImportDrafts();clearScope();onboarding=false;joinLink='';
  const params=new URLSearchParams(location.hash.slice(1));const token=params.get('invite');const legacy=token&&!params.has('join');
  authLayout(0,token?'Присоединиться к организации':register?'Создать аккаунт':'Войти в личный кабинет','Управляйте приборами и сроками поверки в одном месте.',`<form id="portal-login" class="panel">${legacy?'':field('login','Логин','',true)}${field('password','Пароль','',true,'password')}${register||token?'<small>Логин: от 3 латинских букв или цифр (можно email). Пароль: не менее 12 символов. Подтверждение не требуется.</small>':''}<button class="primary">${register||token?'Создать аккаунт':'Войти'}</button><p role="alert">${esc(error)}</p>${token?'':`<button type="button" id="auth-switch">${register?'Уже есть аккаунт? Войти':'Нет аккаунта? Зарегистрироваться'}</button>`}</form>`);
  if($('auth-switch'))$('auth-switch').onclick=()=>loginScreen('',!register);
  $('portal-login').onsubmit=async event=>{
    event.preventDefault();const form=event.target;const values=Object.fromEntries(new FormData(form));const alert=form.querySelector('[role="alert"]');
    if(register||token){if(new TextEncoder().encode(values.password).length<12||new TextEncoder().encode(values.password).length>72){alert.textContent='Пароль должен содержать не менее 12 символов и не более 72 байт.';return;}if(!legacy&&!/^[a-z0-9_.-]{3,64}$/i.test(values.login.trim())&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.login.trim())){alert.textContent='Введите логин от 3 латинских букв, цифр или email.';return;}}
    const submit=form.querySelector('button.primary');submit.disabled=true;
    try{await portal(token?(legacy?'accept':'join'):register?'register':'login',token?{...values,token}:values);history.replaceState(null,'',location.pathname+'#instruments');await initPortal();}catch(error){alert.textContent=error.status===401?'Неверный логин или пароль.':error.status===429?'Слишком много попыток. Попробуйте через 15 минут.':error.message;submit.disabled=false;}
  };
}
function organizationSetup(){
  authLayout(1,'Настройте свою организацию','Создайте общий реестр для вашей команды.',`<form class="panel" id="org-setup">${field('company','Название организации','',true)}${field('inn','ИНН (необязательно)')}<button class="primary">Продолжить</button></form>`);
  $('org-setup').onsubmit=async e=>{e.preventDefault();try{await portal('create_organization',Object.fromEntries(new FormData(e.target)));await initPortal();}catch(e){notify(e.message);}};
}
function setupInstruments(){
  onboarding=true;
  authLayout(2,'Добавьте ваши приборы','Перенесите имеющийся реестр или начните с одного прибора.',`<div class="panel welcome-import"><h2>Импорт из Excel или CSV</h2><p>Загрузите таблицу, проверьте соответствие столбцов и сведения из Аршина.</p><button class="primary" id="setup-import">Загрузить реестр</button></div><div class="welcome-grid"><div class="panel"><h2>Первый прибор</h2><p>Добавьте вручную название, тип, номер Госреестра и заводской номер.</p><button id="setup-add">Добавить прибор</button></div><div class="panel"><h2>Познакомиться с кабинетом</h2><p>Посмотрите пример реестра без внесения тестовых приборов в CRM.</p><button id="setup-demo">Посмотреть пример</button></div></div><button id="setup-skip">Пропустить этот шаг</button>`);
  $('setup-import').onclick=()=>{location.hash='import';render();};
  $('setup-add').onclick=()=>instrumentForm();
  $('setup-demo').onclick=()=>{authLayout(2,'Пример реестра','Демонстрационные данные не сохраняются в CRM.',`<div class="panel">${initial.map(i=>`<div class="member-row"><strong>${esc(i.name)}</strong><span>${esc(i.model)} · ${fmt(i.due)}</span></div>`).join('')}<button class="primary" id="demo-next">Продолжить</button></div>`);$('demo-next').onclick=setupReminders;};
  $('setup-skip').onclick=setupReminders;
}
function setupReminders(){
  authLayout(3,'Не пропускайте сроки поверки','Пуши приходят только за 30 и за 7 дней до поверки.',`<form class="panel" id="setup-reminders"><input type="hidden" name="days" value="30"><input type="hidden" name="days" value="7"><p>Одна сводка на устройство в день. Уведомлений в день поверки и по просроченным приборам не будет.</p><button class="primary">Перейти в кабинет</button></form>`);
  $('setup-reminders').onsubmit=async e=>{e.preventDefault();try{await portal('finish_onboarding',{days:new FormData(e.target).getAll('days').map(Number)},{clientId});onboarding=false;await initPortal();}catch(e){notify(e.message);}};
}
async function loadScope(){
  clearScope();const seq=sequence,scope=clientId;
  $('content').textContent='Загрузка данных…';
  try{
    const data=await portal('data',undefined,{clientId:scope});
    if(seq!==sequence)return;
    state={...structuredClone(defaultState),instruments:data.instruments.map(i=>({...i,records:i.records||[]})),requests:data.requests,orders:data.orders,documents:data.documents,reminders:data.reminders||[],settings:{company:organizations.find(o=>String(o.id)===scope)?.name||'',email:'',days:[30,7]}};
    authenticated=true;restoreImportDraft();if(currentOrg()?.role==='admin'&&Number(currentOrg()?.onboarding_done)===0&&!onboarding)setupInstruments();else render();
    if(!onboarding){if(!pwaInitialized){setupPwa(readReminderPushData);pwaInitialized=true;}else{setPwaActive(true);void syncPush();}}
  }catch(error){if(seq!==sequence)return;if(error.status===401)loginScreen();else $('content').textContent=error.message;}
}
async function initPortal(){
  try{
    if(new URLSearchParams(location.hash.slice(1)).has('invite')){loginScreen();return;}
    organizations=(await portal('organizations')).organizations;
    if(!organizations.length){clearScope();organizationSetup();return;}
    clientId=String(organizations[0].id);await loadScope();
  }catch(error){loginScreen(error.status===401?'':error.message);}
}

function readReminderPushData(){
  const instruments=authenticated?state.instruments.filter(item=>!item.archived&&/^\d{4}-\d{2}-\d{2}$/.test(item.due||'')):[];
  const dates={};
  for(const item of instruments)dates[item.due]=(dates[item.due]||0)+1;
  return {dates,days:[30,7],instruments:instruments.map(item=>({name:item.name||'',model:item.model||'',due:item.due}))};
}

let filter = "", dueFilter = "all", sort = "name", month = new Date(now.getFullYear(),now.getMonth(),1), scheduleMode = "list";
let registerStatus = "all", compact = false, pageNumber = 0, pageSize = 25, sortDescending = false, scheduleWindow = "30";
const selected = new Set(), hiddenColumns = new Set();
const registerColumns = {name:"Название",model:"Тип",registry:"№ Госреестра",serial:"Заводской номер",status:"Статус",due:"Следующая поверка"};
let savingImport=false;
let imported, mapping, importError = "", fileVersion = 0, aiPending=false, aiMessage="";
let noticeTimer;
let photos=[], photoBusy=false, photoProgress="", photoError="";
const draftPrefix="alira-import-draft:";
function saveImportDraft(){
 if(!authenticated||!imported||currentOrg()?.role==="reader")return;
 try{sessionStorage.setItem(draftPrefix+clientId,JSON.stringify({name:imported.name,rows:imported.rows,headerIndex:imported.headerIndex,mapping,edits:[...imported.edits],removed:[...imported.removed],normalized:[...imported.normalized],normalizedDone:imported.normalizedDone,ocrText:imported.ocrText||""}));}catch{}
}
function restoreImportDraft(){
 if(currentOrg()?.role==="reader")return;
 try{const raw=sessionStorage.getItem(draftPrefix+clientId);if(!raw)return;const d=JSON.parse(raw);if(!Array.isArray(d.rows)||!d.mapping)return;mapping=d.mapping;imported={...d,edits:new Map(d.edits),removed:new Set(d.removed),normalized:new Map(d.normalized)};}catch{}
}
function clearImportDraft(){try{sessionStorage.removeItem(draftPrefix+clientId);}catch{}}
function clearAllImportDrafts(){try{for(const key of Object.keys(sessionStorage))if(key.startsWith(draftPrefix))sessionStorage.removeItem(key);}catch{}}
function clearPhotos(){for(const p of photos)URL.revokeObjectURL(p.url);photos=[];photoBusy=false;photoProgress="";photoError="";}

function notify(message) {
  $("notice").textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(()=>$("notice").textContent="",4300);
}
function change(description, mutate) {
  notify('Эта операция пока не подключена к серверу. Данные не изменены.');
  return false;
}

const heading = (title, description="", action="") => `<div class="heading"><div><h1>${title}</h1>${description ? `<span class="muted">${description}</span>` : ""}</div>${action}</div>`;
const button = (action,label,primary=false) => `<button type="button" data-action="${action}" ${primary?'class="primary"':''}>${label}</button>`;
const link = (route,label) => `<a class="action" href="#${route}">${label}</a>`;
const active = () => state.instruments.filter(i=>!i.archived);
const instrumentLink = i => `<a href="#instrument/${i.id}"><strong>${esc(i.name)}</strong></a>`;
const status = i => !i.due ? "none" : i.due<today ? "late" : i.due<=shifted(30) ? "soon" : "ok";
const statusLabels = {none:"Без даты",late:"Просрочена",soon:"Скоро поверка",ok:"Действует"};
const badge = i => `<span class="badge ${status(i)}">${statusLabels[status(i)]}</span>`;
const empty = message => `<p class="panel muted">${message}</p>`;
const newRequest = button("request","Заявка на поверку",true);

function instrumentList(items) {
  if(!items.length) return empty("Приборы не найдены.");
  return `<div class="panel scroll desktop-table"><table><thead><tr><th>Прибор</th><th>Заводской №</th><th>№ Госреестра</th><th>Следующая поверка</th><th>Состояние</th></tr></thead><tbody>
    ${items.map(i=>`<tr><td>${instrumentLink(i)} <small>${esc([i.maker,i.model].filter(Boolean).join(" "))}</small></td><td>${esc(i.serial)||"—"}</td><td>${esc(i.registry)||"—"}</td><td>${fmt(i.due)}</td><td>${badge(i)}</td></tr>`).join("")}</tbody></table></div>
    <div class="mobile-list">${items.map(i=>`<article class="card"><div class="row">${instrumentLink(i)}${badge(i)}</div><p class="muted">${esc([i.maker,i.model,i.serial&&"зав. № "+i.serial].filter(Boolean).join(" · "))}</p><small>Следующая поверка</small><br><strong>${fmt(i.due)}</strong></article>`).join("")}</div>`;
}
function filtered() {
  return state.instruments.filter(i=>registerStatus==="all"||(registerStatus==="archived" ? i.archived : !i.archived))
    .filter(i=>["all","archived"].includes(dueFilter)||status(i)===dueFilter)
    .filter(i=>[i.name,i.maker,i.model,i.serial,i.registry].join(" ").toLowerCase().includes(filter.trim().toLowerCase()))
    .sort((a,b)=>{
      if(sort==="status") return (Number(!!a.archived)-Number(!!b.archived))*(sortDescending?-1:1);
      return String(a[sort]||"").localeCompare(String(b[sort]||""),"ru",{numeric:true})*(sortDescending?-1:1);
    });
}
function registerRows() {
  const rows = filtered();
  const pages = Math.max(1,Math.ceil(rows.length/pageSize));
  pageNumber = Math.min(pageNumber,pages-1);
  const start = pageNumber*pageSize, items = rows.slice(start,start+pageSize);
  const columns = Object.keys(registerColumns).filter(key=>!hiddenColumns.has(key));
  const checkbox = i => `<input type="checkbox" ${i.archived?"disabled":""} data-pick="${i.id}" aria-label="Выбрать ${esc(i.name)}" ${selected.has(i.id)?"checked":""}>`;
  const life = i => `<span class="badge ${i.archived?"":"ok"}">${i.archived?"В архиве":"Активен"}</span>`;
  const due = i => `${fmt(i.due)} ${arshinLink(i.arshinUrl)} ${["late","soon"].includes(status(i))&&!i.archived?badge(i):""}`;
  const code = i => `<a class="instrument-code" href="#instrument/${i.id}">${esc(i.name)}</a>`;
  const cells = i => ({name:code(i),model:esc(i.model)||"—",registry:esc(i.registry)||"—",serial:esc(i.serial)||"—",status:life(i),due:due(i)});
  return `<div class="register-options"><details class="column-picker"><summary>Столбцы</summary><div>${Object.entries(registerColumns).filter(([key])=>key!=="name").map(([key,label])=>`<label class="check"><input type="checkbox" data-column="${key}" ${hiddenColumns.has(key)?"":"checked"}>${label}</label>`).join("")}</div></details>
    <button data-action="compact" aria-pressed="${compact}">Компактный вид ${compact?"вкл.":"выкл."}</button>
    <span class="muted count">${rows.length?start+1:0}–${start+items.length} из ${rows.length}</span></div>
    ${items.length?`<div class="scroll desktop-table"><table class="register-table"><thead><tr><th><input type="checkbox" id="pickPage" aria-label="Выбрать страницу" ${items.filter(i=>!i.archived).length>0&&items.filter(i=>!i.archived).every(i=>selected.has(i.id))?"checked":""}></th>${columns.map(key=>`<th><button data-action="sort/${key}">${registerColumns[key]}${sort===key?(sortDescending?" ↓":" ↑"):""}</button></th>`).join("")}</tr></thead><tbody>
    ${items.map(i=>{const row=cells(i);return `<tr class="${status(i)==="late"&&!i.archived?"overdue":""}"><td>${checkbox(i)}</td>${columns.map(key=>`<td>${row[key]}</td>`).join("")}</tr>`;}).join("")}</tbody></table></div>
    <div class="mobile-list">${items.map(i=>`<div class="register-mobile-row">${checkbox(i)}<article class="${status(i)==="late"&&!i.archived?"overdue":""}"><div class="row">${code(i)}${columns.includes("status")?life(i):""}</div>
    <p class="muted">${esc([columns.includes("model")&&i.model,columns.includes("registry")&&i.registry&&"Госреестр № "+i.registry,columns.includes("serial")&&i.serial&&"Зав. № "+i.serial].filter(Boolean).join(" · "))}</p>
    ${columns.includes("due")?`<div>Поверка: ${due(i)}</div>`:""}</article></div>`).join("")}</div>`:empty("Приборы не найдены.")}
    <div class="register-footer"><label>Строк на странице <select id="pageSize">${[25,50,100].map(n=>`<option ${n===pageSize?"selected":""}>${n}</option>`).join("")}</select></label>
    <div class="row"><button data-action="page/prev" ${pageNumber===0?"disabled":""}>Назад</button><small>${pageNumber+1} из ${pages}</small><button data-action="page/next" ${pageNumber+1===pages?"disabled":""}>Далее</button></div></div>`;
}
function selectionAction(){if(currentOrg()?.role==="reader")return "";const count=active().filter(i=>selected.has(i.id)).length;return count?button("request","Заявка на поверку ("+count+")",true)+button("bulk-due","Изменить срок ("+count+")"):"";}
function refreshRegister() {
  if($("requestSelection"))$("requestSelection").innerHTML=selectionAction();
  $("instrumentResults").classList.toggle("compact",compact);
  $("instrumentResults").innerHTML = registerRows();
}
function overview() {
  const instruments = active();
  const metrics = [["Все приборы",instruments.length,"instruments"],["Просрочена поверка",instruments.filter(i=>status(i)==="late").length,"instruments/late"],["В ближайшие 30 дней",instruments.filter(i=>status(i)==="soon").length,"instruments/soon"],["Заявки",state.requests.length,"requests"]];
  return heading("Обзор",esc(state.settings.company))+`<section class="hero"><h2>Поверка средств измерений</h2><p>Следите за сроками поверки и оформляйте заявки из кабинета.</p>${newRequest}</section>
    <div class="grid">${metrics.map(([label,value,route])=>`<a class="card" href="#${route}">${label}<strong class="metric">${value}</strong></a>`).join("")}</div>
    <h2>Ближайшие сроки</h2>${instrumentList(instruments.filter(i=>i.due).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,4))}`;
}
function instruments() {
  const buckets = {all:"Все",late:"Просрочены",soon:"Скоро поверка",none:"Без даты",ok:"Действует"};
  const items=state.instruments;
  return heading("Приборы",`В реестре: ${items.length}`,`<div class="heading-actions"><span id="requestSelection">${selectionAction()}</span>${button("export-register","Скачать Excel")}${button("add","Добавить прибор",true)}</div>`)+
    (state.reminders?.length?`<section class="panel"><strong>Напоминания о поверке</strong><p>${state.reminders.map(r=>esc(r.bucket==="late"?`Просрочено: ${r.count}`:`До ${r.bucket} дней: ${r.count}`)).join(" · ")}</p></section>`:"")+
    `<section class="panel register"><div class="register-search"><input id="search" type="search" aria-label="Поиск приборов" placeholder="Название, тип, заводской номер, Госреестр" value="${esc(filter)}">
    <select id="registerStatus" aria-label="Статус прибора">${Object.entries({all:"Все статусы",active:"Активен",archived:"В архиве"}).map(([key,label])=>`<option value="${key}" ${registerStatus===key?"selected":""}>${label}</option>`).join("")}</select></div>
    <div class="register-filters">${Object.entries(buckets).map(([key,label])=>`<a href="#instruments${key==="all"?"":"/"+key}" ${key===dueFilter?'aria-current="true"':""}>${label} <span>${items.filter(i=>(registerStatus==="all"||(registerStatus==="archived"?i.archived:!i.archived))&&(key==="all"||status(i)===key)).length}</span></a>`).join("")}</div>
    <div id="instrumentResults" class="${compact?"compact":""}">${registerRows()}</div></section>`;
}
function details(i) {
  return `<a class="back" href="#instruments">← Все приборы</a>`+heading(esc(i.name),esc([i.maker,i.model].filter(Boolean).join(" ")),newRequest)+
    `<div class="panel"><div class="row"><strong>Следующая поверка: ${fmt(i.due)}</strong>${arshinLink(i.arshinUrl)}${badge(i)}</div>${currentOrg()?.role!=="reader"?`<div class="tools" style="margin-top:12px">${button("check-instrument-arshin","Искать в Аршине",true)}</div>`:""}</div>
    <div class="grid">${importFields.slice(1).map(([key,label])=>`<div class="card"><small>${label}</small><br><strong>${esc(i[key])||"—"}</strong></div>`).join("")}</div>
    <div class="tools">${button("edit","Редактировать")}${button("clone","Копировать")}${button("archive",i.archived?"Вернуть из архива":"В архив")}</div>
    <h2>История поверок</h2>${i.records.length ? i.records.map((r,index)=>`<article class="card"><div class="row"><strong>${fmt(r.date)}</strong><span>${esc(r.result||"Нет результата")}</span></div><p>${esc(r.provider||"")}</p><small>Свидетельство: ${esc(r.certificate)||"—"} · Следующая поверка: ${fmt(r.due)}</small></article>`).join("") : empty("Записей о поверке пока нет.")}`;
}
function schedule() {
  const instruments = active();
  const items = instruments.filter(i=>i.due).sort((a,b)=>a.due.localeCompare(b.due));
  const inWindow = (i,key) => key==="none" ? !i.due : key==="late" ? !!i.due&&i.due<today : !!i.due&&i.due>=today&&i.due<=shifted(Number(key));
  const title = heading("График поверки",`Просрочено: ${instruments.filter(i=>inWindow(i,"late")).length} · В ближайшие 30 дней: ${instruments.filter(i=>status(i)==="soon").length}`,
    `<div class="register-filters switcher">${[["list","Список"],["month","Месяц"]].map(([key,label])=>`<a href="#schedule/${key}" ${scheduleMode===key?'aria-current="true"':""}>${label}</a>`).join("")}</div>`);
  if(scheduleMode==="list") {
    const windows = {late:"Просрочены",7:"7 дней",14:"14 дней",30:"30 дней",60:"60 дней",90:"90 дней",180:"180 дней",none:"Без даты"};
    return title+`<div class="register-filters schedule-filters">${["late","7","14","30","60","90","180","none"].map(key=>`<a href="#schedule/list-${key}" ${scheduleWindow===key?'aria-current="true"':""}>${windows[key]} <span>${instruments.filter(i=>inWindow(i,key)).length}</span></a>`).join("")}</div>`+instrumentList(instruments.filter(i=>inWindow(i,scheduleWindow)).sort((a,b)=>a.due.localeCompare(b.due)));
  }
  const pad = (month.getDay()+6)%7, count = new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
  const cells = Array.from({length:pad},()=>"<div></div>");
  for(let day=1;day<=count;day++){
    const date = `${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
    cells.push(`<div class="day"><strong>${day}</strong>${items.filter(i=>i.due===date).map(i=>instrumentLink(i)).join("")}</div>`);
  }
  return title+`<section class="panel"><div class="row">${button("prev-month","← Пред.")}<h2>${month.toLocaleDateString("ru-RU",{month:"long",year:"numeric"})}</h2>${button("next-month","След. →")}</div>
    <div class="calendar">${["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map(day=>`<small>${day}</small>`).join("")}${cells.join("")}</div></section>`;
}
function requests() {
  return heading("Заявки на поверку","Заявки, переданные в CRM",newRequest)+(state.requests.length?state.requests.map(r=>'<article class="card"><strong>'+esc(r.service)+'</strong><p>'+esc(r.status)+'</p><p>'+esc(r.comment)+'</p></article>').join(''):empty('Заявок пока нет.'));
}
function documents() {
  return heading('Документы','Документы, опубликованные менеджером')+(state.documents.length?state.documents.map(d=>'<article class="card"><a href="/api/cabinet?action=document&clientId='+encodeURIComponent(clientId)+'&id='+encodeURIComponent(d.id)+'">'+esc(d.title)+'</a></article>').join(''):empty('Документов пока нет.'));
}
function orders(){
  return heading('История заказов')+(state.orders.length?'<div class="panel scroll"><table><thead><tr><th>Заказ</th><th>Статус</th><th>Дата</th></tr></thead><tbody>'+state.orders.map(o=>'<tr><td>'+esc(o.title)+'</td><td>'+esc(o.status)+'</td><td>'+esc(o.created_at)+'</td></tr>').join('')+'</tbody></table></div>':empty('Заказов пока нет.'));
}

const normalize = text => String(text ?? "").toLowerCase().replace(/ё/g,"е").replace(/[№._-]+/g," ").replace(/\s+/g," ").trim();

function headerMapping(row){
 const rules={
 registry:[/(?:госреестр|государственн.{0,15}реестр|грси|аршин|mit number|type approval number)/i,/(?:регистрационн.{0,20}(?:номер|тип|си)|рег.{0,10}номер.{0,10}(?:си|типа)|номер.{0,12}реестр|номер типа си)/i],
 serial:[/(?:заводск|серийн|зав\s*(?:номер|n|no|$)|serial|s\s*\/\s*n|сер\s*номер)/i,/(?:номер|no|n|id)\s*(?:прибора|си|изделия|оборудования|экземпляра|device|instrument)|(?:прибор|изделие|экземпляр)\s*(?:номер|no|n)$/i],
 name:[/(?:наименован|название|instrument name|device name|equipment name)/i,/^(?:средств.{0,8}измерен|приборы?|си|оборудование|изделие|instrument|device|equipment)$/i],
 model:[/(?:модификац|модель|марка|model|type|исполнение|обозначение)/i,/^тип(?:\s+(?:прибора|си|оборудования|средства измерений))?$/i]
 };
 const out=Object.fromEntries(importFields.map(([key])=>[key,""])),used=new Set();
 const excluded=/(?:инвентар|инв\s*(?:номер|n|no|$)|учетн|контрольн|порядков|номер\s*(?:строки|заявки|свидетельства|протокола|паспорта)|asset\s*(?:id|number)|inventory)/i;
 for(const key of ["registry","serial","name","model"]){
  const [,label,aliases]=importFields.find(f=>f[0]===key);const exact=[label,...aliases].map(normalize);
  let best=-1,score=0;
  for(const [index,value] of Array.from(row).entries()){
   if(used.has(index))continue;const title=normalize(value);if(!title||title.length>180||(excluded.test(title)&&!(key==="serial"&&/(?:заводск|серийн)/i.test(title)&&/инвентар/i.test(title))))continue;
   if((key==="name"||key==="model")&&/(?:номер|серийн|заводск|госреестр|грси|регистрационн|дата|поверк|serial)/i.test(title)&&!/^наименован/.test(title))continue;
   const rank=exact.includes(title)?4:rules[key][0].test(title)?3:rules[key][1].test(title)?2:0;if(rank>score){best=index;score=rank;}
  }
  if(best>=0){out[key]=best;used.add(best);}
 }
 if(out.name===""&&out.model!==""){out.name=out.model;out.model="";}
 return out;
}
function detectHeader(rows){
 let best=0,bestScore=-1;
 for(let i=0;i<Math.min(40,rows.length-1);i++){
  const m=headerMapping(rows[i]);let score=(m.name!==""?4:0)+(m.registry!==""?5:0)+(m.serial!==""?5:0)+(m.model!==""?2:0);
  if(score>0&&m.registry!==""&&rows.slice(i+1,i+5).some(row=>/^\d{1,10}\s*[-–—]\s*\d{2,4}$/.test(String(row[m.registry]??"").trim())))score+=3;
  if(score>bestScore){best=i;bestScore=score;}
 }
 return best;
}
function setImportHeader(index){
 if(!imported)return;lookup?.abort();lookup=null;arshin.clear();fileVersion++;aiPending=false;aiMessage="";
 imported.headerIndex=index;imported.edits.clear();imported.removed.clear();imported.normalized.clear();imported.normalizedDone=false;mapping=headerMapping(imported.rows[index]);if(location.hash==="#import")render();
}

function cleanRegistry(value){
 const found=[...new Set(String(value??"").match(/\d{1,10}\s*[-–—]\s*\d{2,4}/g)||[])].map(v=>v.replace(/\s/g,"").replace(/[–—]/g,"-"));
 return found.length===1?found[0]:"";
}
function cleanSerial(value){
 let s=String(value??"").trim();
 const explicit=s.match(/(?:заводск[а-яё]*|зав\.?|серийн[а-яё]*|сер\.?|serial(?:\s+number)?|s\s*\/\s*n)\s*(?:(?:номер|№|no\.?|n)\s*)?[:№#\s]*([\p{L}\d][\p{L}\d._\/-]*)/iu);
 if(explicit)s=explicit[1];
 else{
   if(/(?:инвентар|инв\.?\s*(?:№|номер)|уч[её]тн|inventory)/iu.test(s))return "";
   s=s.replace(/^(?:(?:номер\s+(?:прибора|си|изделия)|номер|№|#)\s*[:№#\s]*)+/iu,"").trim();
 }
 s=s.replace(/[.,;:]+$/,"");
 return /^(?=.*\d)[\p{L}\d][\p{L}\d._\/-]*$/u.test(s)?s:"";
}
function localItem(row){
 const item=Object.fromEntries(importFields.map(([key])=>[key,String(row[mapping[key]]??"").trim()]));
 item.registry=cleanRegistry(item.registry);item.serial=cleanSerial(item.serial);
 if(!item.name&&item.model){item.name=item.model;item.model="";}
 if(item.name&&item.model&&!/[а-яё]{3,}/i.test(item.name)&&/[а-яё]{3,}/i.test(item.model)&&/\d/.test(item.name))[item.name,item.model]=[item.model,item.name];
 return item;
}
function rowsForImport() {
  const seen = new Set(state.instruments.filter(i=>i.registry&&i.serial).map(pair));
  return imported.rows.slice(imported.headerIndex+1).map((row,index)=>{
    const line=index+imported.headerIndex+2;
    if(imported.removed.has(line))return null;
    const item = {...localItem(row),...imported.normalized.get(line),...imported.edits.get(line)};
    item.registry=cleanRegistry(item.registry);item.serial=cleanSerial(item.serial);
    const key = pair(item);
    let error = "";
    if(!item.name) error = "Нет наименования";
    else if(!/^\d{1,10}-\d{2,4}$/.test(item.registry)) error = "Проверьте № Госреестра";
    else if(!item.serial || item.serial.length>100) error = "Проверьте заводской номер";
    else if(seen.has(key)) error = "Прибор уже в файле или реестре";
    if(!error) seen.add(key);
    return {item,result:arshin.get(key),error,line};
  }).filter(Boolean);
}
let arshinTimer;
async function normalizeImportRows(){
 if(!imported||aiPending||lookup||imported.normalizedDone)return;
 imported.normalizedDone=true;
 const version=fileVersion,scope=clientId,current=imported;
 const candidates=rowsForImport().filter(r=>!r.error&&r.item.name&&r.item.name.length<=200&&r.item.model.length<=200&&!imported.edits.has(r.line));
 const unique=new Map();
 for(const r of candidates){const key=JSON.stringify([r.item.name,r.item.model]);if(!unique.has(key))unique.set(key,{name:r.item.name,model:r.item.model,lines:[]});unique.get(key).lines.push(r.line);}
 const items=[...unique.values()];
 if(!items.length){scheduleArshin();return;}
 aiPending=true;aiMessage="ИИ уточняет названия и модели…";
 if(location.hash==="#import")render();
 try{
   for(let i=0;i<items.length;i+=20){
     if(version!==fileVersion||scope!==clientId||imported!==current)return;
     const batch=items.slice(i,i+20);
     const result=await portal("normalize_import_rows",{rows:batch.map(({name,model})=>({name:name.slice(0,200),model:model.slice(0,200)}))},{clientId:scope});
     if(version!==fileVersion||scope!==clientId||imported!==current)return;
     for(let j=0;j<batch.length;j++){
       const r=result.rows?.[j];if(!r?.name)continue;
       for(const line of batch[j].lines)current.normalized.set(line,{name:r.name,model:r.model||""});
     }
   }
 }catch{aiMessage="ИИ не смог уточнить все названия. Проверьте предпросмотр.";}
 finally{if(version===fileVersion&&scope===clientId&&imported===current){aiPending=false;if(location.hash==="#import")render();}}
}
const IMPORT_LIMIT=500;
function scheduleArshin(){
  clearTimeout(arshinTimer);
  if(!imported||lookup||aiPending||photoBusy||location.hash!=="#import")return;
  const valid=rowsForImport().filter(r=>!r.error);
  if(!valid.length||valid.length>IMPORT_LIMIT)return;
  if(!imported.normalizedDone&&mapping.name!==""&&mapping.registry!==""&&mapping.serial!==""){arshinTimer=setTimeout(normalizeImportRows,250);return;}
  if(rowsForImport().some(r=>!r.error&&!r.result)) arshinTimer=setTimeout(checkArshin,250);
}
async function checkArshin() {
  if(lookup || aiPending || !imported) return;
  const rows = rowsForImport().filter(r=>!r.error&&!r.result);
  if(!rows.length)return;
  const controller = new AbortController(), scope=clientId, version=fileVersion;
  lookup = controller;
  for(const [index,{item}] of rows.entries()){
    if(controller.signal.aborted||scope!==clientId||version!==fileVersion) return;
    const review = $("import-progress");
    if(review) review.innerHTML = `<p role="status">Поиск в Аршине: проверено ${index} из ${rows.length}</p><progress value="${index}" max="${rows.length}" style="width:100%;height:12px;accent-color:#245a91"></progress>`;
    let result;
    try {
      result=await portal("arshin_lookup",{registry:item.registry,serial:item.serial},{clientId:scope});
      if(result.status==="busy"){
        await new Promise(resolve=>setTimeout(resolve,3000));
        if(controller.signal.aborted||scope!==clientId||version!==fileVersion)return;
        result=await portal("arshin_lookup",{registry:item.registry,serial:item.serial},{clientId:scope});
      }
    } catch { result={status:"unavailable"}; }
    if(controller.signal.aborted||scope!==clientId||version!==fileVersion)return;
    arshin.set(pair(item),result);
    if(["unavailable","busy"].includes(result.status)){
      for(const row of rows.slice(index+1))arshin.set(pair(row.item),{status:"deferred"});
      break;
    }
    if(index<rows.length-1)await new Promise(resolve=>setTimeout(resolve,1200));
  }
  if(controller.signal.aborted||scope!==clientId||version!==fileVersion)return;
  lookup = null;
  if($("review")) $("review").innerHTML = importReview();
}
function importReview() {
  if(!imported) return "";
  saveImportDraft();
  const pending=aiPending||lookup;
  const rows = rowsForImport(), valid = rows.filter(r=>!r.error);
  const checked = valid.every(r=>r.result);
  const overLimit=valid.length>IMPORT_LIMIT;
  const canSave=!savingImport&&!pending&&valid.length>0&&!overLimit&&checked;
  const saveHint=savingImport?"Сохраняем приборы…":pending?"Дождитесь завершения проверки перед сохранением.":overLimit?"Разделите файл или исключите лишние строки.":!valid.length?"Исправьте ошибки в строках или исключите их из импорта.":!checked?"Сохранение станет доступно после проверки приборов.":"После сохранения приборы появятся в разделе «Приборы».";
  const labels = {missing:"Не найдено",unavailable:"Аршин недоступен",ambiguous:"Несколько записей",invalid:"Проверьте номера",busy:"Аршин занят",deferred:"Проверка отложена"};
  return `<div id="import-progress">${pending?`<p role="status">${esc(aiPending?aiMessage:"Идёт поиск в Аршине…")}</p><progress style="width:100%"></progress>`:""}</div><p>${valid.length} к импорту · ${rows.length-valid.length} с ошибками</p>${aiMessage.startsWith("ИИ не смог")?`<p class="muted">${esc(aiMessage)}</p>`:""}
    <div class="scroll"><table><thead><tr><th>Строка</th>${importFields.map(([,label])=>`<th>${label}</th>`).join("")}<th>Последняя поверка</th><th>Действительна до</th><th>Аршин</th><th aria-label="Действия"></th></tr></thead>
    <tbody>${rows.map(({item,result,error,line})=>`<tr><td>${line}</td>${importFields.map(([key])=>`<td>${esc(item[key])}</td>`).join("")}<td>${fmt(result?.date)}</td><td>${fmt(result?.due)}${result?.due&&result.due<today?'<br><small style="color:#a12929">Просрочена</small>':""}</td><td>${error||(result?.status==="found"?(result.unsuitable?"Непригоден · ":"")+arshinLink(result.url):labels[result?.status]||"Ожидает поиска")}</td><td style="white-space:nowrap"><button type="button" data-action="edit-import-row/${line}" aria-label="Редактировать строку ${line}" title="Редактировать" style="padding:6px;min-width:32px">✎</button> <button type="button" data-action="remove-import-row/${line}" aria-label="Исключить строку ${line}" title="Исключить из импорта" style="padding:6px;min-width:32px">×</button></td></tr>`).join("")}</tbody></table></div>
    <p class="muted">Дата берётся из поля «Действительна до». Если её получить не удалось, поле останется пустым.</p>
    <div class="tools" style="align-items:center;gap:12px;flex-wrap:wrap">
    ${overLimit?`<p role="alert">За один импорт можно сохранить до ${IMPORT_LIMIT} приборов. Разделите файл или исключите лишние строки.</p>`:""}
    <button type="button" class="primary" data-action="commit-import" ${canSave?"":"disabled"} style="${canSave?"":"opacity:.55;cursor:not-allowed"}" aria-describedby="import-save-hint">${savingImport?"Сохранение…":`Сохранить приборы (${valid.length})`}</button>
    <p id="import-save-hint" class="muted" role="status">${esc(saveHint)}</p></div>`;
}
async function recognizeImportColumns(){
  if(!imported||aiPending||lookup)return;
  const version=fileVersion, scope=clientId, snapshot={...mapping};
  const headers=Array.from(imported.rows[imported.headerIndex],value=>String(value??"").slice(0,100));
  if(headers.length>100){aiMessage="Слишком много столбцов для AI. Сопоставьте вручную.";render();return;}
  aiPending=true;aiMessage="ИИ распознаёт заголовки…";
  if(location.hash==="#import")render();
  try{
    const result=await portal("map_import_columns",{headers},{clientId:scope});
    if(version!==fileVersion||scope!==clientId||!imported)return;
    const used=new Set(Object.values(mapping).filter(Number.isInteger));
    let found=0;
    for(const [key] of importFields){
      const index=result.mapping?.[key];
      if(snapshot[key]!==mapping[key]||mapping[key]!==""||!Number.isInteger(index)||index<0||index>=headers.length||used.has(index))continue;
      mapping[key]=index;used.add(index);found++;
    }
    arshin.clear();
    aiMessage=found?"ИИ сопоставил дополнительные столбцы: "+found+". Проверьте результат.":"ИИ не нашёл дополнительных соответствий. Проверьте поля вручную.";
  }catch(error){if(version===fileVersion&&scope===clientId)aiMessage="ИИ временно недоступен. Можно сопоставить столбцы вручную.";}
  finally{if(version===fileVersion&&scope===clientId){aiPending=false;if(location.hash==="#import")render();}}
}
function photoPanel(){
  return `<section class="panel"><div class="row"><h2>Импорт с фотографии</h2><span class="muted">OCR · до 10 фото</span></div>
  <p class="muted">Сфотографируйте список приборов или заводскую табличку. Для нескольких страниц добавьте отдельные снимки. Распознавание выполняется на вашем устройстве; фотографии не отправляются на сервер. Проверьте все номера перед сохранением.</p>
  <div class="tools" style="flex-wrap:wrap"><label class="action" style="cursor:pointer" for="photoCapture">${photos.length?"Сделать ещё фото":"Сделать фото"}</label><input id="photoCapture" type="file" accept="image/*" capture="environment" hidden ${photoBusy||photos.length>=10?"disabled":""}><label class="action" style="cursor:pointer" for="photoFiles">${photos.length?"Добавить из галереи":"Выбрать фотографии"}</label><input id="photoFiles" type="file" accept="image/*" multiple hidden ${photoBusy||photos.length>=10?"disabled":""}></div>
  ${photos.length?`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:12px;margin:12px 0">${photos.map((p,index)=>`<div style="min-width:0"><img src="${esc(p.url)}" alt="Фото ${index+1}" style="width:100%;height:100px;object-fit:contain;background:#f5f6f8;border-radius:8px"><div class="row"><small>Фото ${index+1}</small>${photoBusy?"":button("photo-remove/"+index,"×")}</div></div>`).join("")}</div>${photoBusy?`<p role="status">${esc(photoProgress)}</p><progress id="photo-progress" max="100" style="width:100%"></progress>`:button("photo-recognize","Распознать фото ("+photos.length+")",true)}`:""}
  ${photoError?`<p role="alert" style="color:#a12929">${esc(photoError)}</p>`:""}</section>`;
}
function addPhotos(files){
 if(photoBusy)return;
 for(const file of files){
   if(photos.length>=10){photoError="Можно добавить до 10 фотографий за один раз.";break;}
   if(!file.type.startsWith("image/")||file.size>25_000_000){photoError="Выберите изображение размером до 25 МБ.";continue;}
   photos.push({file,url:URL.createObjectURL(file)});
 }
 render();
}
let ocrLibrary;
function loadLocalOcr(){
 if(window.Tesseract)return Promise.resolve(window.Tesseract);
 if(!ocrLibrary)ocrLibrary=new Promise((resolve,reject)=>{
   const script=document.createElement("script");script.src="./ocr-assets/tesseract.min.js";script.onload=()=>resolve(window.Tesseract);script.onerror=()=>{ocrLibrary=null;reject(Error("Не удалось загрузить локальную модель OCR."));};document.head.append(script);
 });
 return ocrLibrary;
}
async function preparePhoto(file){
 const url=URL.createObjectURL(file);
 try{
   const img=new Image();img.src=url;await img.decode();
   const canvas=document.createElement("canvas"),ratio=Math.min(1,2800/Math.max(img.naturalWidth,img.naturalHeight));
   canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));
   const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   return canvas;
 }finally{URL.revokeObjectURL(url);}
}
function parseOcrText(text){
 const lines=String(text).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 const cells=lines.map(x=>x.split(/\t+|\s{2,}|\s*\|\s*/).filter(Boolean));
 const values=(row,m)=>importFields.map(([key])=>String(row[m[key]]??"").trim());
 const out=[];let header=null;
 for(const row of cells){
   const m=headerMapping(row);
   if(m.name!==""&&m.serial!==""&&m.registry!==""){header=m;continue;}
   if(header&&row.length>=2){
     const result=values(row,header);
     if(result.some(Boolean))out.push(result);continue;
   }
   const line=row.join(" ");
   const registry=cleanRegistry(line);
   const explicit=line.match(/(?:заводск[а-яё]*|зав\.?|серийн[а-яё]*|сер\.?|serial(?:\s+number)?|s\s*\/\s*n)\s*(?:(?:номер|№|no\.?|n)\s*)?[:№#\s]*([\p{L}\d][\p{L}\d._\/-]*)/iu);
   if(registry||explicit){
     const serial=explicit?cleanSerial(explicit[0]):"";
     const name=line.replace(/(?:ГРСИ|№\s*Госреестра|Госреестр)\s*[:№]?\s*\d{1,10}\s*[-–—]\s*\d{2,4}/iu,"").replace(explicit?.[0]||"\u0000","").replace(registry||"\u0000","").trim();
     out.push([name,"",registry,serial]);
   }
 }
 // A single equipment label may have separate name, registry and serial lines.
 if(!header&&out.length&&out.length<=3&&out.filter(r=>r[2]).length<=1&&out.filter(r=>r[3]).length<=1){
   const reg=out.find(r=>r[2])?.[2]||"",ser=out.find(r=>r[3])?.[3]||"";
   const candidates=lines.filter(l=>!/(?:заводск|серийн|госреестр|грси|номер|дата|год выпуска|инв\.|^тестов|^паспорт|^табличка|^свидетельство|^s\s*\/\s*n)/i.test(l)&&!cleanRegistry(l));
   const name=candidates.find(l=>/[а-яё]{3,}/i.test(l))||out.find(r=>r[0])?.[0]||"";
   const model=candidates.find(l=>l!==name&&/\d/.test(l)&&!/^\d+$/.test(l))||"";
   return [[name,model,reg,ser]];
 }
 return out.length?out:lines.length?[[lines.slice(0,3).join(" ").slice(0,200),"","",""]]:[];
}
async function recognizePdf(file,version){
 const base=new URL("./ocr-assets/",location.href).href;
 const pdfjs=await import(base+"pdf.mjs");
 pdfjs.GlobalWorkerOptions.workerSrc=base+"pdf.worker.mjs";
 const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false});
 let worker;
 try{
   const pdf=await task.promise;
   if(pdf.numPages>20)throw Error("Для сканов PDF допускается до 20 страниц. Разделите документ.");
   const lib=await loadLocalOcr();
   worker=await lib.createWorker(["rus","eng"],1,{workerPath:base+"worker.min.js",corePath:base+"core/",langPath:base+"lang/"});
   await worker.setParameters({preserve_interword_spaces:"1"});
   const rows=[],raw=[];
   for(let p=1;p<=pdf.numPages;p++){
     if(version!==fileVersion)return null;
     const status=$("drop")?.querySelector('[role="status"]');
     if(status)status.textContent="Распознаём страницу "+p+" из "+pdf.numPages+"…";
     const page=await pdf.getPage(p), original=page.getViewport({scale:1});
     const viewport=page.getViewport({scale:Math.min(3,2400/Math.max(original.width,original.height))});
     const canvas=document.createElement("canvas");canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
     await page.render({canvasContext:canvas.getContext("2d"),viewport}).promise;
     const result=await worker.recognize(canvas);
     const content=result.data.text||"";raw.push(content);rows.push(...parseOcrText(content));
     page.cleanup();canvas.width=0;canvas.height=0;
   }
   if(!rows.length)throw Error("Не удалось распознать текст PDF.");
   return {rows:[importFields.map(([,label])=>label),...rows],ocrText:raw.join("\n\n")};
 }finally{if(worker)await worker.terminate().catch(()=>{});await task.destroy();}
}
async function recognizePhotos(){
 if(photoBusy||!photos.length||!authenticated||currentOrg()?.role==="reader")return;
 if(imported&&!imported.ocrText&&!confirm("Заменить текущий предпросмотр результатом распознавания фотографий?"))return;
 const previous=imported?.ocrText?imported:null;
 lookup?.abort();lookup=null;clearTimeout(arshinTimer);arshin.clear();
 const version=++fileVersion,scope=clientId,batch=[...photos];aiPending=false;aiMessage="";importError="";imported=undefined;photoBusy=true;photoError="";
 const rows=[],rawTexts=[],failures=[];
 const current=()=>version===fileVersion&&scope===clientId&&authenticated;
 let worker;
 try{
   photoProgress="Загружаем локальную модель русского и английского языков…";if(location.hash==="#import")render();
   const lib=await loadLocalOcr();if(!current())return;
   const base=new URL("./ocr-assets/",location.href).href;
   worker=await lib.createWorker(["rus","eng"],1,{workerPath:base+"worker.min.js",corePath:base+"core/",langPath:base+"lang/",logger:m=>{if(current()&&m.status==="recognizing text"){const el=$("photo-progress");if(el)el.value=Math.round(m.progress*100);}}});
   await worker.setParameters({preserve_interword_spaces:"1"});
   for(let index=0;index<batch.length;index++){
     if(!current())return;
     photoProgress="Распознаём фото "+(index+1)+" из "+batch.length+"…";if(location.hash==="#import")render();
     try{
       const canvas=await preparePhoto(batch[index].file);if(!current())return;
       const result=await worker.recognize(canvas);if(!current())return;
       const raw=result.data.text||"";const parsed=parseOcrText(raw);
       if(!parsed.length){failures.push(index+1);continue;}
       rawTexts.push("Фото "+(index+1)+":\n"+raw);rows.push(...parsed);
     }catch{if(!current())return;failures.push(index+1);}
   }
 }catch(error){if(current())photoError=error.message||"Не удалось загрузить OCR.";}
 finally{if(worker)await worker.terminate().catch(()=>{});}
 if(!current())return;
 photoBusy=false;photoProgress="";
 if(!rows.length){imported=previous||undefined;photoError=photoError||"Не удалось распознать приборы. Попробуйте снять ближе, при хорошем освещении.";if(location.hash==="#import")render();return;}
 imported={rows:[...(previous?.rows||[importFields.map(([,label])=>label)]),...rows],name:"Фото · распознавание OCR",ocrText:[previous?.ocrText,rawTexts.join("\n\n")].filter(Boolean).join("\n\n"),headerIndex:0,edits:previous?.edits||new Map(),removed:previous?.removed||new Set(),normalized:new Map(),normalizedDone:true};
 mapping=Object.fromEntries(importFields.map(([key],index)=>[key,index]));
 for(const p of photos)if(!failures.includes(batch.indexOf(p)+1))URL.revokeObjectURL(p.url);photos=photos.filter(p=>failures.includes(batch.indexOf(p)+1));
 if(failures.length)photoError="Не удалось прочитать фото: "+failures.join(", ")+". Остальные снимки распознаны; проверьте предпросмотр.";
 if(location.hash==="#import")render();
}
function importScreen() {
  return heading("Импорт приборов","Загрузите реестр из файла или сфотографируйте приборы.")+
    `<section class="panel drop" id="drop"><h2>Выберите или перетащите файл</h2><p class="muted">XLSX, CSV, DOC, DOCX или PDF, до 10 МБ. Заголовки определяются автоматически. Из XLSX читается первый лист.</p>
    <input type="file" id="importFile" accept=".xlsx,.csv,.doc,.docx,.pdf" aria-label="Файл реестра"></section>
    ${photoPanel()}
    ${importError?`<p role="alert" class="panel late">${esc(importError)}</p>`:""}
    ${imported?`${!aiPending&&["name","registry","serial"].some(key=>mapping[key]==="")?`<section class="panel"><div class="row"><h2>Сопоставление столбцов</h2>${aiPending?'<span class="muted" role="status">Распознавание ИИ…</span>':button("recognize-import","Распознать столбцы с ИИ")}</div><p>${esc(imported.name)}</p><label>Строка заголовков<select id="importHeader">${imported.rows.slice(0,40).map((row,index)=>`<option value="${index}" ${index===imported.headerIndex?"selected":""}>${index+1} · ${esc(Array.from(row).filter(Boolean).join(" | ").slice(0,160))}</option>`).join("")}</select></label><p class="muted" role="status">${esc(aiMessage||"ИИ анализирует только названия столбцов. Перед импортом проверьте соответствия.")}</p><div class="grid">
    ${importFields.map(([key,label])=>`<label>${label}${key!=="model"?" *":""}<select data-map="${key}"><option value="">Пропустить</option>
    ${Array.from(imported.rows[imported.headerIndex],(title,index)=>`<option value="${index}" ${mapping[key]===index?"selected":""}>${esc(title||"Столбец "+(index+1))}</option>`).join("")}</select></label>`).join("")}</div></section>`:""}
    <section class="panel"><div class="row"><h2>Предпросмотр</h2>${button("discard-import","Очистить черновик")}</div><p class="muted">${esc(imported.name)} · черновик сохраняется в этой вкладке</p>${imported.ocrText?`<details><summary>Исходный распознанный текст</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(imported.ocrText)}</pre></details>`:""}<div id="review">${importReview()}</div></section>`:""}`;
}
async function selectFile(file) {
  if(!file||photoBusy) return;
  clearPhotos();
  lookup?.abort();
  lookup = null;
  arshin.clear();
  const version = ++fileVersion;
  imported = undefined;clearImportDraft();
  aiPending=false;aiMessage="";
  importError = "";
  try {
    const drop=$("drop");if(drop)drop.insertAdjacentHTML("beforeend",`<p role="status">Читаем документ…</p><progress aria-label="Чтение документа" style="width:100%;height:12px;accent-color:#245a91"></progress>`);
    let result;
    try{result=await readRegister(file);}catch(error){if(!error.ocrRequired)throw error;result=await recognizePdf(file,version);}
    if(!result)return;
    if(version!==fileVersion) return;
    imported = {...result,name:file.name,edits:new Map(),removed:new Set(),normalized:new Map(),normalizedDone:!!result.ocrText};
    imported.headerIndex=result.ocrText?0:detectHeader(imported.rows);
    mapping=result.ocrText?Object.fromEntries(importFields.map(([key],index)=>[key,index])):headerMapping(imported.rows[imported.headerIndex]);
  } catch(error) {
    if(version!==fileVersion) return;
    importError = error instanceof RangeError ? "Не удалось прочитать файл. Проверьте его формат." : error.message;
  }
  if(location.hash==="#import") render();
  if(version===fileVersion&&imported&&["name","registry","serial"].some(key=>mapping[key]===""))void recognizeImportColumns();
}
async function commitImport() {
  const valid = rowsForImport().filter(r=>!r.error);
  if(savingImport || lookup || aiPending || !valid.length || valid.length>IMPORT_LIMIT || valid.some(r=>!r.result)) return;
  savingImport=true;const submit=document.querySelector('[data-action="commit-import"]');if(submit)submit.disabled=true;
  try{await portal('instrument_add',{items:valid.map(r=>({...r.item,arshinTicket:r.result?.ticket||''}))},{clientId});clearImportDraft();await loadScope();}catch(error){notify(error.message);return;}finally{savingImport=false;if(submit)submit.disabled=false;}

  imported = undefined;
  filter = "";
  if(onboarding){history.replaceState(null,'',location.pathname+'#instruments');setupReminders();}else location.hash = "instruments";
  notify("Сохранено приборов: "+valid.length+". Они отображаются в разделе «Приборы».");
}

const reportTypes = {all:"Реестр приборов",late:"Просроченные поверки",soon:"Поверки в ближайшие 30 дней",history:"История поверок"};
function reports() {
  return heading("Отчёты","Выгрузки для работы с реестром",button("save-view","Сохранить свой отчёт",true))+
    `<div class="grid">${[...Object.entries(reportTypes).map(([key,name])=>({key,name})),...state.views]
      .map(r=>`<article class="card"><h2>${esc(r.name)}</h2><div class="tools">${button("export/"+r.key,"Скачать CSV")}${button("print/"+r.key,"Печать / PDF")}</div></article>`).join("")}</div>`;
}
function activity() {
  return heading("История действий","Изменения в локальном реестре")+(state.activity.length ?
    state.activity.map(e=>`<article class="card"><strong>${esc(e.description)}</strong><br><small>${new Date(e.time).toLocaleString("ru-RU")}</small></article>`).join("") : empty("Изменений пока нет."));
}
function settings() {
  return heading("Настройки")+(currentOrg()?.role==='admin'?`<form class="panel" data-form="settings"><h2>Организация и напоминания</h2>
    <p class="muted">${esc(state.settings.company)} · пуши только за 30 и за 7 дней до поверки. Уведомлений в день поверки и по просроченным приборам не будет.</p>
    <input type="hidden" name="days" value="30"><input type="hidden" name="days" value="7">
    <button class="primary">Сохранить настройки</button></form>`:``)+`<section class="panel"><h2>Пользователи и доступ</h2><p class="muted">Пригласите коллег для просмотра реестра приборов и сроков поверки.</p><div id="members">Загрузка…</div></section>`;
}

async function loadMembers(){
  const scope=clientId;
  try{const data=await portal('members',undefined,{clientId:scope});if(scope!==clientId||!$('members'))return;
    $('members').innerHTML=data.members.map(m=>`<div class="member-row"><strong>${esc(m.login)} ${m.self?'(вы)':''}</strong><span>${({admin:'Администратор',editor:'Редактор',reader:'Читатель'})[m.role]}</span></div>`).join('')+(data.role==='admin'?`<div class="invite-row"><input id="join-link" readonly value="${esc(joinLink)}" placeholder="Создайте ссылку для коллег"><button id="copy-link" ${joinLink?'':'disabled'}>Скопировать</button><button class="primary" id="new-link">Новая ссылка</button></div><small>Ссылка действует 7 дней. Новая ссылка отменяет предыдущую. Коллеги получают доступ на чтение.</small>`:'');
    if($('new-link'))$('new-link').onclick=async()=>{try{const res=await portal('new_join_link',{},{clientId:scope});joinLink=location.origin+location.pathname+'#invite='+res.token+'&join=1';loadMembers();}catch(e){notify(e.message);}};
    if($('copy-link'))$('copy-link').onclick=async()=>{try{await navigator.clipboard.writeText(joinLink);notify('Ссылка скопирована');}catch(e){notify('Скопируйте ссылку вручную');}};
  }catch(e){if($('members'))$('members').textContent=e.message;}
}

function field(key,label,value="",required=false,type="text") {
  return `<label>${label}${required?" *":""}<input name="${key}" type="${type}" value="${esc(value)}" ${required?"required":""}></label>`;
}
function modal(title,inner,form,submit="Сохранить") {
  const d = $("dialog");
  d.innerHTML = `<div class="row"><h2>${title}</h2>${button("close","Закрыть")}</div>
    <form data-form="${form}">${inner}<button class="primary">${submit}</button></form>`;
  if(!d.open) d.showModal();
}
function instrumentForm(i={},editing=false) {
  modal(editing?"Редактировать прибор":"Добавить прибор",
    importFields.map(([key,label])=>field(key,label,i[key],key==="name")).join("")+
    field("due","Следующая поверка",i.due,false,"date"),editing?"edit":"add");
}
function itemRow(name="") {
  return `<div class="line-item"><input name="item" aria-label="Прибор" placeholder="Например, манометр" value="${esc(name)}">
  <input type="number" name="count" min="1" max="99999" value="1" aria-label="Количество">${button("remove-row","×")}</div>`;
}
function requestForm(i) {
  modal("Заявка на поверку",
    field("contact","Телефон или email",state.settings.email,true)+
    `<label>Комментарий<textarea name="comment" rows="3"></textarea></label><strong>Список приборов</strong>
    <div>${active().filter(d=>i?i.id===d.id:selected.has(d.id)).map(d=>`<label class="check" style="display:flex;align-items:flex-start;gap:12px;padding:12px 0;border-bottom:1px solid #e3e8ee"><input type="checkbox" name="instrumentId" value="${esc(d.id)}" checked style="flex:none;margin-top:3px"><span style="min-width:0"><strong style="display:block;font-weight:600;line-height:1.35">${esc(d.name)}</strong><small class="muted" style="display:block;margin-top:5px;line-height:1.5">Заводской № ${esc(d.serial||"—")}<br>Госреестр № ${esc(d.registry||"—")}</small></span></label>`).join("")}</div><div id="items"></div><p>${button("add-row","Добавить прибор")}</p>`,"request","Сохранить заявку");
}
function route() {
  const [page,arg] = location.hash.slice(1).split("/");
  return {page:page||"instruments",arg};
}
function render() {
  if(!authenticated)return;
  document.body.classList.remove("auth-mode");
  const {page,arg} = route();
  if(page==="schedule"){
    scheduleMode=arg==="month"?"month":"list";
    if(arg?.startsWith("list-")) scheduleWindow=arg.slice(5);
  }
  const current = ["instrument","log"].includes(page)?"instruments":page;
  $("nav").innerHTML = (currentOrg()?.role==='reader'?["instruments","schedule","settings"]:["instruments","import","schedule","orders","documents","requests","settings"]).map(key=>
    `<a href="#${key}" ${key===current?'aria-current="page"':""}>${key==="schedule"?"График":(sections[key]?.[1]||"Заказы")}</a>`).join("");
  const screens = {overview,instruments,schedule,requests,documents,orders,import:importScreen,reports,activity,settings};
  const i = state.instruments.find(item=>item.id===arg);
  document.querySelector('.account div').innerHTML='<label>Организация<select id="portal-org">'+organizations.map(o=>'<option value="'+esc(o.id)+'" '+(String(o.id)===clientId?'selected':'')+'>'+esc(o.name)+'</option>').join('')+'</select></label><button id="portal-refresh">Обновить</button><button id="portal-exit">Выйти</button>';
  $('portal-org').onchange=event=>{joinLink='';clientId=event.target.value;loadScope();};
  $('portal-refresh').onclick=()=>loadScope();
  $('portal-exit').onclick=async()=>{try{await portal('logout',{});loginScreen();document.querySelector('.account').open=false;}catch(error){notify(error.message);}};
  $("content").innerHTML = ["instrument","log"].includes(page) ? i?(details(i)):empty("Прибор не найден.") : (screens[page]||instruments)();
  if(page==='settings')loadMembers();
  if(page==="import")scheduleArshin();
  if(page==='import'&&onboarding){$('content').insertAdjacentHTML('afterbegin','<button id=\"setup-import-skip\">Пропустить импорт и продолжить</button>');$('setup-import-skip').onclick=setupReminders;}
  if(currentOrg()?.role==='reader')document.querySelectorAll('[data-action="add"],[data-action="edit"],[data-action="clone"],[data-action="request"],[data-action="archive"],[data-action="bulk-due"],a[href="#import"],form[data-form="settings"]').forEach(el=>el.hidden=true);
}
function logScreen(i) {
  const next = new Date(today+"T12:00:00Z");
  next.setUTCFullYear(next.getUTCFullYear()+1);
  const radio = (key,options) => `<div class="segments">${options.map((value,index)=>`<label><input type="radio" name="${key}" value="${value}" ${index?"":"checked"}><span>${value}</span></label>`).join("")}</div>`;
  return `<a class="back" href="#instrument/${i.id}">← ${esc(i.name)}</a>`+
    heading("Запись о поверке",esc([i.code,i.name].filter(Boolean).join(" · ")))+
    `<form class="panel log-form" data-form="log">${field("date","Дата поверки",today,true,"date")}
    <p class="input-title">Исполнитель</p>${radio("providerType",["Сотрудник","Лаборатория"])}
    ${field("provider","Имя или организация",i.records[0]?.provider||"")}
    <p class="input-title">Результат поверки</p>${radio("result",["Годен","Не годен","Не указан"])}
    ${field("certificate","Номер свидетельства")}
    <div class="log-footer">${field("due","Следующая поверка",iso(next),false,"date")}<div class="heading-actions"><a href="#instrument/${i.id}">Отмена</a><button class="primary">Сохранить поверку</button></div></div></form>`;
}
function exportRegister(){
 const items=filtered();
 const rows=[["Название","Тип","№ Госреестра","Заводской номер","Следующая поверка","Статус","Аршин"],...items.map(i=>[i.name,i.model,i.registry,i.serial,i.due,i.archived?"В архиве":statusLabels[status(i)],i.arshinUrl||""])];
 const xml=v=>String(v??"").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
 const sheet='<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((v,j)=>'<c r="'+String.fromCharCode(65+j)+(i+1)+'" t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is></c>').join("")+'</row>').join("")+'</sheetData></worksheet>';
 const files={
 "[Content_Types].xml":'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
 "_rels/.rels":'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
 "xl/workbook.xml":'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Реестр" sheetId="1" r:id="rId1"/></sheets></workbook>',
 "xl/_rels/workbook.xml.rels":'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
 "xl/worksheets/sheet1.xml":sheet};
 const enc=new TextEncoder(), chunks=[],directory=[];let offset=0,centralSize=0;
 function crc(bytes){let n=0xffffffff;for(const byte of bytes){n^=byte;for(let k=0;k<8;k++)n=(n>>>1)^((n&1)?0xedb88320:0);}return (n^0xffffffff)>>>0;}
 function header(size,fields){const buf=new Uint8Array(size),v=new DataView(buf.buffer);for(const [at,value,length] of fields)length===2?v.setUint16(at,value,true):v.setUint32(at,value,true);return buf;}
 for(const [path,content] of Object.entries(files)){
   const name=enc.encode(path),bytes=enc.encode(content),sum=crc(bytes);
   const local=header(30,[[0,0x04034b50,4],[4,20,2],[14,sum,4],[18,bytes.length,4],[22,bytes.length,4],[26,name.length,2]]);
   const central=header(46,[[0,0x02014b50,4],[4,20,2],[6,20,2],[16,sum,4],[20,bytes.length,4],[24,bytes.length,4],[28,name.length,2],[42,offset,4]]);
   chunks.push(local,name,bytes);directory.push(central,name);offset+=local.length+name.length+bytes.length;centralSize+=central.length+name.length;
 }
 const count=Object.keys(files).length,end=header(22,[[0,0x06054b50,4],[8,count,2],[10,count,2],[12,centralSize,4],[16,offset,4]]);
 const url=URL.createObjectURL(new Blob([...chunks,...directory,end],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));
 const a=document.createElement("a");a.href=url;a.download="Реестр приборов.xlsx";a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function csv(rows,name) {
  const escapeCell = cell => {
    let value = String(cell??"");
    if(/^\s*[=+@-]/.test(value)) value = "'"+value;
    return '"'+value.replaceAll('"','""')+'"';
  };
  const blob = new Blob(["\uFEFF"+rows.map(row=>row.map(escapeCell).join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href=url; a.download=name+".csv"; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function reportRows(key) {
  const columns = ["Наименование","Заводской номер","Модель","Дата следующей поверки"];
  if(key==="history") return [["Прибор","Дата поверки","Результат","Свидетельство"],...state.instruments.flatMap(i=>i.records.map(r=>[i.name,r.date,r.result,r.certificate]))];
  return [columns,...active().filter(i=>key==="all"||status(i)===key).map(i=>[i.name,i.serial,i.model,i.due])];
}
async function printInstrumentExtract(i, recordIndex) {
  if (!i) return;
  const records = Array.isArray(i.records) ? i.records : [];
  const indexed = records.map((r,index)=>({r,index})).sort((a,b)=>String(b.r.date||"").localeCompare(String(a.r.date||"")));
  const r = recordIndex === undefined ? indexed[0]?.r : records[recordIndex];
  const latest = r && r === indexed[0]?.r;
  const source = latest && /^https:\/\/fgis\.gost\.ru\/fundmetrology\/cm\/results\/[\w.-]+$/.test(i.arshinUrl||"") ? i.arshinUrl : "";
  try {
    const blob = await makeInstrumentPdf(i,r,state.settings?.company,source);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href=url; a.download="ALIRA-"+String(i.serial||i.id||"instrument").replace(/[^\w.-]/g,"_")+".pdf";
    document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    notify("PDF сформирован.");
  } catch(error) { console.error(error); notify("Не удалось сформировать PDF. Попробуйте ещё раз."); }
}

function printTable(title,rows) {
  const win = window.open("","_blank");
  if(!win) { notify("Разрешите открытие окна для печати."); return; }
  win.opener=null;
  win.document.write(`<!doctype html><html lang="ru"><meta charset="utf-8"><title>${esc(title)}</title><style>body{font:16px Arial;padding:24px}td,th{padding:8px;border-bottom:1px solid #aaa;text-align:left}</style><h1>${esc(title)}</h1><table>${rows.map((row,index)=>`<tr>${row.map(cell=>index?`<td>${esc(cell)}</td>`:`<th>${esc(cell)}</th>`).join("")}</tr>`).join("")}</table></html>`);
  win.document.close();
  win.print();
}
document.addEventListener("click",event=>{
  const target = event.target.closest("[data-action]");
  if(!target) return;
  const [action,key] = target.dataset.action.split("/");
  const {arg} = route();
  const i = state.instruments.find(item=>item.id===arg);
  const actions = {
    "export-register":exportRegister,
    "discard-import":()=>{if(savingImport||photoBusy)return;if(!confirm("Очистить черновик импорта?"))return;lookup?.abort();lookup=null;fileVersion++;aiPending=false;aiMessage="";imported=undefined;arshin.clear();clearImportDraft();render();},
    "bulk-due":()=>{if(currentOrg()?.role==="reader")return;const count=active().filter(i=>selected.has(i.id)).length;if(count)modal("Изменить срок поверки",`<p>Выбрано приборов: ${count}. Укажите новую дату.</p>`+field("due","Следующая поверка","",true,"date"),"bulk-due");},
    "photo-recognize":recognizePhotos,
    "photo-remove":()=>{if(photoBusy)return;const index=Number(key);if(!Number.isInteger(index)||!photos[index])return;URL.revokeObjectURL(photos[index].url);photos.splice(index,1);photoError="";render();},
    "check-instrument-arshin":async()=>{
      if(!i?.registry||!i?.serial){notify("Укажите номер Госреестра и заводской номер.");return;}
      const scope=clientId;target.disabled=true;target.textContent="Проверяем в Аршине…";
      try{
        const result=await portal("instrument_check_arshin",{id:i.id},{clientId:scope});
        if(scope!==clientId)return;
        if(result.status==="found"){await loadScope();notify(result.unsuitable?"Найдена запись: прибор непригоден.":"Сведения о поверке обновлены.");}
        else notify(({missing:"Запись в Аршине не найдена.",ambiguous:"Найдено несколько записей. Уточните номера.",invalid:"Проверьте номер Госреестра и заводской номер.",unavailable:"Аршин временно недоступен. Повторите позже.",busy:"Аршин занят. Повторите через несколько секунд.",older:"В кабинете уже есть более свежая поверка."})[result.status]||"Не удалось проверить прибор.");
      }catch(error){notify(error.message);}
      finally{target.disabled=false;target.textContent="Искать в Аршине";}
    },
    close:()=>$("dialog").close(), add:()=>instrumentForm(), edit:()=>instrumentForm(i,true),
    clone:()=>instrumentForm({...i,code:"",serial:"",due:""}), request:()=>requestForm(i),
    "add-row":()=>$("items").insertAdjacentHTML("beforeend",itemRow()),
    "remove-row":()=>target.closest(".line-item").remove(),
    "prev-month":()=>{month.setMonth(month.getMonth()-1);render();}, "next-month":()=>{month.setMonth(month.getMonth()+1);render();},
    "commit-import":commitImport,
    "recognize-import":recognizeImportColumns,
    "edit-import-row":()=>{if(!imported||lookup||aiPending)return;const row=rowsForImport().find(r=>r.line===Number(key));if(row)modal("Редактировать строку "+row.line,`<input type="hidden" name="line" value="${row.line}"><input type="hidden" name="version" value="${fileVersion}">`+importFields.map(([k,label])=>field(k,label,row.item[k])).join(""),"import-row");},
    "remove-import-row":()=>{if(!imported||lookup||aiPending)return;imported.removed.add(Number(key));$("review").innerHTML=importReview();},
    "check-arshin":checkArshin,
    "cancel-arshin":()=>{lookup?.abort();lookup=null;$("review").innerHTML=importReview();},
    compact:()=>{compact=!compact;refreshRegister();},
    sort:()=>{sortDescending=sort===key&&!sortDescending;sort=key;pageNumber=0;refreshRegister();},
    page:()=>{pageNumber+=key==="next"?1:-1;refreshRegister();},
    sample:()=>csv([[...importFields.map(([,label])=>label),"Дата следующей поверки"],["Манометр","111.10","12345-20","000123",""]],"Пример реестра"),
    export:()=>csv(reportRows(key),target.closest("article").querySelector("h2").textContent),
    print:()=>printTable(target.closest("article").querySelector("h2").textContent,reportRows(key)),

    archive:async()=>{try{await portal('instrument_edit',{id:i.id,archived:!i.archived},{clientId});await loadScope();}catch(error){notify(error.message);}},
    "save-view":()=>modal("Сохранить отчёт",field("name","Название","",true)+
      `<label>Данные<select name="key">${Object.entries(reportTypes).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select></label>`,"view")
  };
  actions[action]?.();
});
document.addEventListener("submit",async event=>{
  const form = event.target.dataset.form;
  if(!form) return;
  event.preventDefault();
  const data = new FormData(event.target);
  const values = Object.fromEntries([...data].map(([key,value])=>[key,value.trim()]));
  const {arg} = route();
  if(!authenticated)return;
  if(form==='import-row'){if(!imported||lookup||aiPending||Number(values.version)!==fileVersion)return;const row=rowsForImport().find(r=>r.line===Number(values.line));if(!row)return;const item=Object.fromEntries(importFields.map(([k])=>[k,values[k]||'']));item.serial=cleanSerial(item.serial);item.registry=cleanRegistry(item.registry);if(pair(row.item)!==pair(item))arshin.delete(pair(item));imported.edits.set(row.line,item);$('dialog').close();$('review').innerHTML=importReview();scheduleArshin();return;}
  if(form==='bulk-due'){
    if(currentOrg()?.role==='reader'||!values.due)return;
    const scope=clientId,ids=active().filter(i=>selected.has(i.id)).map(i=>i.id),submit=event.target.querySelector('button.primary');if(submit.disabled)return;submit.disabled=true;
    let saved=0;try{for(const id of ids){if(scope!==clientId)break;await portal('instrument_edit',{id,due:values.due},{clientId:scope});saved++;}}catch(error){notify(error.message);}
    if(scope===clientId){await loadScope();notify('Обновлено приборов: '+saved+' из '+ids.length);}return;
  }
  if(form==='settings'){try{await portal('finish_onboarding',{days:data.getAll('days').map(Number)},{clientId});await loadScope();notify('Настройки сохранены');}catch(e){notify(e.message);}return;}
  if(form==='add'||form==='edit'||form==='request'){
    try{
      if(form==='add')await portal('instrument_add',{items:[values]},{clientId});
      else if(form==='edit')await portal('instrument_edit',{...values,id:arg},{clientId});
      else await portal('request',{instrumentIds:data.getAll('instrumentId'),service:'Поверка',comment:[values.contact,values.comment,...data.getAll('item').map((name,index)=>name+' × '+(data.getAll('count')[index]||1))].filter(Boolean).join('\n')},{clientId});
      await loadScope();if(onboarding&&form==='add'){history.replaceState(null,'',location.pathname+'#instruments');setupReminders();}else location.hash=form==='request'?'requests':'instruments';notify('Сохранено в CRM');
    }catch(error){notify(error.message);}
    return;
  }
  if((form==="add"||form==="edit"||form==="view")&&!values.name) { notify("Введите название.");return; }
  if(form==="request"&&!values.contact) { notify("Укажите телефон или email.");return; }
  if((form==="add"||form==="edit")&&values.code&&state.instruments.some(i=>i.id!==arg&&normalize(i.code)===normalize(values.code))){
    notify("Прибор с таким учётным номером уже есть.");return;
  }
  const id = form==="edit"?arg:uid();
  const changes = {
    add:["Добавлен прибор «"+values.name+"»",next=>next.instruments.push({...values,id,records:[]})],
    edit:["Изменён прибор «"+values.name+"»",next=>Object.assign(next.instruments.find(i=>i.id===id),values)],
    log:["Добавлена запись о поверке",next=>{const i=next.instruments.find(i=>i.id===arg);i.records.unshift(values);i.records.sort((a,b)=>b.date.localeCompare(a.date));i.due=i.records[0].due;}],
    request:["Сохранена заявка на поверку",next=>{
      const counts=data.getAll("count");
      const items=data.getAll("item").map((name,index)=>({name:name.trim(),count:Number(counts[index])||1})).filter(i=>i.name);
      next.requests.unshift({number:next.requests.length+1,date:today,contact:values.contact,comment:values.comment,items});
    }],
    settings:["Обновлены настройки",next=>{next.settings={company:values.company,email:values.email,days:data.getAll("days").map(Number)};}],
    view:["Сохранён отчёт",next=>next.views.push(values)]
  };
  if(!changes[form]||!change(...changes[form])) return;
  if($("dialog").open) $("dialog").close();
  if(form==="add") location.hash="instrument/"+id;
  if(form==="request") location.hash="requests";
  if(form==="log") location.hash="instrument/"+arg;
  render();
  notify(form==="request"?"Черновик сохранён в кабинете.":"Изменения сохранены.");
});
document.addEventListener("input",event=>{
  if(event.target.id==="search"){
    filter=event.target.value;
    pageNumber=0;
    refreshRegister();
  }
});
document.addEventListener("change",event=>{
  const input=event.target;
  if(input.id==="importFile") selectFile(input.files[0]);
  if(input.id==="photoCapture"||input.id==="photoFiles")addPhotos(input.files);
  if(input.id==="registerStatus"){registerStatus=input.value;pageNumber=0;refreshRegister();}
  if(input.id==="pageSize"){pageSize=Number(input.value);pageNumber=0;refreshRegister();}
  if(input.dataset.column){
    if(input.checked)hiddenColumns.delete(input.dataset.column);else hiddenColumns.add(input.dataset.column);
    refreshRegister();$("instrumentResults").querySelector("details").open=true;
  }
  if(input.id==="pickPage"||input.dataset.pick){
    const ids=input.dataset.pick?[input.dataset.pick]:filtered().slice(pageNumber*pageSize,(pageNumber+1)*pageSize).filter(i=>!i.archived).map(i=>i.id);
    ids.forEach(id=>input.checked?selected.add(id):selected.delete(id));
    refreshRegister();
  }
  if(input.id==='importHeader'){setImportHeader(Number(input.value));return;}
  if(input.dataset.map){
    lookup?.abort();
    lookup = null;
    arshin.clear();
    mapping[input.dataset.map]=input.value===""?"":Number(input.value);imported.normalized.clear();imported.normalizedDone=false;
    $("review").innerHTML=importReview();scheduleArshin();
  }
});
document.addEventListener("dragover",event=>{if(event.target.closest("#drop"))event.preventDefault();});
document.addEventListener("drop",event=>{
  if(!event.target.closest("#drop"))return;
  event.preventDefault();
  selectFile(event.dataTransfer.files[0]);
});
window.addEventListener("hashchange",()=>{
  const {page,arg}=route();
  if(page==="instruments"){dueFilter=arg||"all";pageNumber=0;}
  document.querySelector(".account").open=false;
  render();
  window.scrollTo(0,0);
});
if(route().page==="instruments") dueFilter=route().arg||"all";
initPortal();
