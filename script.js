{
const PAL=['#ffb3cf','#ffd2a8','#fff1a1','#c9eea4','#b5f0d3','#a6f0ec','#a8d8ff','#c7c9ff','#d4c2ff','#f7c6ff','#ff9e9e','#e8d3c0'];
const DN=['L','M','M','J','V','S','D'],DL=['lun.','mar.','mer.','jeu.','ven.','sam.','dim.'];
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const mon=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());return addD(x,-((x.getDay()+6)%7))};
const wd=d=>(d.getDay()+6)%7;
const mins=t=>{const[h,m]=String(t||'0:0').split(':').map(Number);return h*60+(m||0)};
const fmtH=m=>{const h=Math.floor(m/60),r=Math.round(m%60);return r?h+'h'+pad(r):h+'h'};
const uid=()=>Math.random().toString(36).slice(2,9);

function sample(){
  const m=key(mon(new Date())),w=mon(new Date());
  return {sample:true,cats:[{id:'taf',n:'Taf',c:'#ffd2a8'},{id:'cours',n:'Cours',c:'#a8d8ff'},{id:'sport',n:'Sport',c:'#b5f0d3'},{id:'perso',n:'Perso',c:'#d4c2ff'},{id:'sortie',n:'Sorties',c:'#ffb3cf'}],
  events:[
   {id:uid(),t:'Boulot',c:'taf',s:'09:00',e:'17:00',days:[0,1,3,4],from:m,n:'Saint-Orens'},
   {id:uid(),t:'Cours de code',c:'cours',s:'10:00',e:'12:00',days:[2],from:m,n:'HTML / CSS'},
   {id:uid(),t:'Yoga',c:'sport',s:'18:30',e:'19:30',days:[1],from:m},
   {id:uid(),t:'Ménage + lessive',c:'perso',s:'14:00',e:'16:00',date:key(addD(w,6))},
   {id:uid(),t:'Resto entre amis',c:'sortie',s:'20:00',e:'23:00',date:key(addD(w,5))}]};
}
let S=null,ref=null,cloud=false;
try{const r=localStorage.getItem('pxplan');if(r)S=JSON.parse(r)}catch(e){}
if(!S||!Array.isArray(S.cats))S=sample();
let V={wk:mon(new Date()),day:new Date(),mode:'week',tab:'plan'};
try{const m=localStorage.getItem('pxplan-mode2');if(['week','day','month'].includes(m))V.mode=m}catch(e){}

let tmr=null,writing=false,again=false;
function save(msg){
  if(S.sample)S.sample=false;
  try{localStorage.setItem('pxplan',JSON.stringify(S))}catch(e){}
  if(msg)toast(msg);
  clearTimeout(tmr);tmr=setTimeout(push,600);
}
async function push(){
  if(!ref)return;
  if(writing){again=true;return}
  writing=true;
  try{await ref.set(JSON.parse(JSON.stringify(S)));setSync(true,'Sauvegardé dans ton compte')}
  catch(e){setSync(false,'Gardé sur cet appareil')}
  writing=false;if(again){again=false;push()}
}
function setSync(ok,t){const s=$('#sync');s.className='sync'+(ok?' ok':'');s.lastElementChild.textContent=t}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),1400)}

const cat=id=>S.cats.find(c=>c.id===id)||S.cats[0]||{id:'?',n:'Sans catégorie',c:'#e8d3c0'};
function on(d){
  const k=key(d),w=wd(d);
  return S.events.filter(e=>e.days?(e.days.includes(w)&&(!e.from||k>=e.from)):e.date===k).sort((a,b)=>mins(a.s)-mins(b.s));
}
function lanes(list){
  const out=[];let grp=[],end=-1;
  const flush=()=>{const L=[];grp.forEach(e=>{let i=L.findIndex(x=>x<=mins(e.s));if(i<0){i=L.length;L.push(0)}L[i]=mins(e.e);e._l=i});grp.forEach(e=>{e._n=L.length;out.push(e)});grp=[]};
  list.forEach(e=>{const x={...e};if(mins(x.s)>=end&&grp.length)flush();grp.push(x);end=Math.max(end,mins(x.e))});
  if(grp.length)flush();return out;
}
function range(days){
  let a=7*60,b=22*60;
  days.forEach(d=>on(d).forEach(e=>{a=Math.min(a,mins(e.s));b=Math.max(b,mins(e.e))}));
  return [Math.floor(a/60),Math.min(24,Math.ceil(b/60))];
}
const repIcon='<svg class="rep" viewBox="0 0 5 5" fill="#3b2a4d" aria-label="chaque semaine"><rect x="1" y="0" width="3" height="1"/><rect x="0" y="1" width="1" height="2"/><rect x="4" y="2" width="1" height="2"/><rect x="1" y="4" width="3" height="1"/></svg>';

function weekLabel(){
  const a=V.wk,b=addD(V.wk,6),M=x=>x.toLocaleDateString('fr-FR',{month:'long'});
  if(a.getFullYear()!==b.getFullYear())return `Du ${a.getDate()} ${M(a)} ${a.getFullYear()} au ${b.getDate()} ${M(b)} ${b.getFullYear()}`;
  if(a.getMonth()!==b.getMonth())return `Du ${a.getDate()} ${M(a)} au ${b.getDate()} ${M(b)} ${b.getFullYear()}`;
  return `Du ${a.getDate()} au ${b.getDate()} ${M(b)} ${b.getFullYear()}`;
}
function head(){
  const d=V.mode==='week'?V.wk:V.day;
  const mo=d.toLocaleDateString('fr-FR',{month:'long'});
  const sub=V.mode==='month'?'Tout le mois · '+d.getFullYear():V.mode==='day'?V.day.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric'})+' · '+d.getFullYear():weekLabel();
  $('#ttl').innerHTML=esc(mo.charAt(0).toUpperCase()+mo.slice(1))+'<small>'+esc(sub)+'</small>';
  const tk=key(new Date()),sk=key(V.day);
  $('#strip').innerHTML=DN.map((n,i)=>{const d=addD(V.wk,i),k=key(d);
    const cs=[...new Set(on(d).map(e=>cat(e.c).c))].slice(0,3);
    return `<button class="d px${k===tk?' today':''}${k===sk?' sel':''}" data-k="${k}" aria-label="${esc(d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}))}"><b>${n}</b><span>${d.getDate()}</span><div class="dots">${cs.map(c=>`<i style="background:${esc(c)}"></i>`).join('')}</div></button>`}).join('');
  document.querySelectorAll('#seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===V.mode));
  const plan=V.tab==='plan';$('#strip').style.display=plan&&V.mode!=='month'?'':'none';$('#seg').style.display=plan?'':'none';
}
function banner(){return S.sample?`<div class="banner px"><p>Exemple</p><button id="clr">Effacer</button></div>`:''}

function dayView(){
  const [h0,h1]=range([V.day]),PH=60,list=lanes(on(V.day));
  let h='';for(let x=h0;x<=h1;x++)h+=`<button class="hr" style="height:${x<h1?PH:0}px" data-h="${x}" aria-label="Ajouter à ${x}h"><em>${pad(x%24)}:00</em></button>`;
  const ev=list.map(e=>{const c=cat(e.c),top=(mins(e.s)/60-h0)*PH,ht=Math.max(26,(mins(e.e)-mins(e.s))/60*PH-4),w=`(100% - 50px)/${e._n}`;
    return `<button class="ev" data-id="${esc(e.id)}" style="background:${esc(c.c)};top:${top+2}px;height:${ht}px;left:calc(50px + ${w}*${e._l});width:calc(${w} - 6px)"><strong>${esc(e.t)}</strong><time>${esc(e.s)} – ${esc(e.e)}</time>${ht>58&&e.n?`<div style="font-size:12px;opacity:.75;margin-top:2px">${esc(e.n)}</div>`:''}${e.days?repIcon:''}</button>`}).join('');
  let now='';const n=new Date();if(key(n)===key(V.day)){const m=n.getHours()*60+n.getMinutes();if(m>=h0*60&&m<=h1*60)now=`<div class="now" style="top:${(m/60-h0)*PH}px"></div>`}
  const total=list.reduce((a,e)=>a+mins(e.e)-mins(e.s),0);
  return banner()+''+`<div class="tl">${h}${ev}${now}</div>`+sumBlock('Résumé du jour',[V.day]);
}
function weekView(){
  const days=[0,1,2,3,4,5,6].map(i=>addD(V.wk,i)),[h0,h1]=range(days),tk=key(new Date()),PH=Math.round(Math.max(40,Math.min(72,(innerHeight-(innerWidth>=700?260:330))/Math.max(1,h1-h0))));
  const wide=innerWidth>=700,hd=`<div class="wkh"><span></span>${days.map((d,i)=>`<span class="${key(d)===tk?'t':''}">${wide?DL[i]:DN[i]}<br>${d.getDate()}</span>`).join('')}</div>`;
  let hl='<div class="hl">';for(let x=h0;x<h1;x++)hl+=`<em style="top:${(x-h0)*PH}px">${x}h</em>`;hl+='</div>';
  const cols=days.map(d=>{const L=lanes(on(d));
    let g='';for(let x=h0;x<h1;x++)g+=`<div style="position:absolute;left:0;right:0;top:${(x-h0)*PH}px;border-top:2px dashed var(--grid)"></div>`;
    return `<div class="col${key(d)===tk?' t':''}" data-k="${key(d)}" style="height:${(h1-h0)*PH}px">${g}${L.map(e=>{const c=cat(e.c),top=(mins(e.s)/60-h0)*PH,ht=Math.max(20,(mins(e.e)-mins(e.s))/60*PH-3);
      return `<button class="ev" data-id="${esc(e.id)}" style="background:${esc(c.c)};top:${top+2}px;height:${ht}px;left:calc(2px + (100% - 4px)/${e._n}*${e._l});right:auto;width:calc((100% - 4px)/${e._n} - 2px)"><strong>${esc(e.t)}</strong><time>${esc(e.s)}${ht>=30||wide?'–'+esc(e.e):''}</time></button>`}).join('')}</div>`}).join('');
  const leg=`<div class="chips" style="margin:18px 3px 0">${S.cats.map(c=>`<span class="chip" style="min-height:32px;font-size:13px"><i class="sw" style="background:${esc(c.c)}"></i>${esc(c.n)}</span>`).join('')}</div>`;
  const tot=days.reduce((a,d)=>a+on(d).reduce((x,e)=>x+mins(e.e)-mins(e.s),0),0);
  const recap=`<h2 style="margin-top:26px">Tous les horaires · ${fmtH(tot)}</h2><div class="recap">${days.map((d,i)=>{const L=on(d);return `<div class="rd px"><h4 class="${key(d)===tk?'t':''}">${esc(d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric'}))}</h4>${L.length?L.map(e=>`<button class="rl" data-id="${esc(e.id)}"><i class="sw" style="background:${esc(cat(e.c).c)}"></i><span><b>${esc(e.s)}–${esc(e.e)}</b><br>${esc(e.t)}</span></button>`).join(''):'<div class="mute" style="font-size:14px">Libre</div>'}</div>`}).join('')}</div>`;
  return banner()+`<div class="wk">${hd}<div class="wkb">${hl}${cols}</div></div>${leg}${recap}${sumBlock('Résumé de la semaine',days)}`;
}
function monthView(){
  const y=V.day.getFullYear(),m=V.day.getMonth(),first=new Date(y,m,1),start=mon(first),tk=key(new Date()),wide=innerWidth>=700;
  const last=new Date(y,m+1,0),n=Math.ceil((wd(first)+last.getDate())/7)*7;
  const tot={};let all=0;
  const cells=[...Array(n)].map((_,i)=>{const d=addD(start,i),k=key(d),L=on(d),inM=d.getMonth()===m;
    if(inM)L.forEach(e=>{const x=mins(e.e)-mins(e.s);tot[e.c]=(tot[e.c]||0)+x;all+=x});
    const max=wide?4:3,more=L.length-max;
    return `<button class="mc${inM?'':' out'}${k===tk?' t':''}" data-k="${k}" aria-label="${esc(d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}))}, ${L.length} créneau(x)"><b>${d.getDate()}</b>${L.slice(0,max).map(e=>{const c=esc(cat(e.c).c);return `<i class="mb" style="background:${c}"></i><span class="mt" style="background:${c}">${esc(e.s)} ${esc(e.t)}</span>`}).join('')}${more>0?`<span class="mm">+${more}</span>`:''}</button>`}).join('');
  const sum=S.cats.filter(c=>tot[c.id]).map(c=>`<div class="row"><i class="sw" style="background:${esc(c.c)}"></i><span style="flex:1">${esc(c.n)}</span><span class="num">${fmtH(tot[c.id])}</span></div>`).join('');
  return banner()+`<div class="mh">${(wide?DL:DN).map(x=>`<span>${x}</span>`).join('')}</div><div class="mg">${cells}</div>
  ${sumBlock('Résumé du mois',[...Array(last.getDate())].map((_,i)=>new Date(y,m,i+1)))}`;
}
function sumBlock(title,days){
  const t={};let all=0;days.forEach(d=>on(d).forEach(e=>{const x=mins(e.e)-mins(e.s);t[e.c]=(t[e.c]||0)+x;all+=x}));
  const mx=Math.max(1,...Object.values(t)),cs=S.cats.filter(c=>t[c.id]);
  if(!cs.length)return '';
  return `<h2 style="margin-top:28px">${esc(title)} · ${fmtH(all)}</h2><div class="card px">${cs.map(c=>`<div class="row"><i class="sw" style="background:${esc(c.c)}"></i><span style="width:84px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.n)}</span><div class="bar"><i style="width:${t[c.id]/mx*100}%;background:${esc(c.c)}"></i></div><span class="num">${fmtH(t[c.id])}</span></div>`).join('')}</div>`;
}
function weekTotals(){
  const t={};[0,1,2,3,4,5,6].forEach(i=>on(addD(V.wk,i)).forEach(e=>{t[e.c]=(t[e.c]||0)+mins(e.e)-mins(e.s)}));return t;
}
function statsView(){
  const t=weekTotals(),all=Object.values(t).reduce((a,b)=>a+b,0),mx=Math.max(1,...Object.values(t));
  return `<h2>Ma semaine du ${V.wk.getDate()} au ${addD(V.wk,6).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}</h2>
  <div class="card px"><div class="big">${fmtH(all)}</div><div class="mute">planifiées cette semaine</div></div>
  <div class="card px">${S.cats.map(c=>`<div class="row"><i class="sw" style="background:${esc(c.c)}"></i><span style="width:84px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.n)}</span><div class="bar"><i style="width:${(t[c.id]||0)/mx*100}%;background:${esc(c.c)}"></i></div><span class="num">${fmtH(t[c.id]||0)}</span></div>`).join('')}</div>`;
}
function catsView(){
  return `<h2>Mes couleurs</h2><div class="card px">${S.cats.map(c=>`<button class="catrow" data-cat="${esc(c.id)}"><i class="sw" style="background:${esc(c.c)};width:28px;height:28px"></i><span>${esc(c.n)}</span></button>`).join('')}</div>
  <button class="chip" id="newcat" style="margin:0 3px;font-weight:600">+ Nouvelle catégorie</button>
  <h2 style="margin-top:30px">Sauvegarde</h2><div class="card px">
  <div class="chips" style="flex-direction:column;align-items:stretch">
  <button class="chip" id="bk-file">Sauvegarder dans un fichier</button>
  <button class="chip" id="bk-copy">Copier mon code de sauvegarde</button>
  <button class="chip" id="rs-file">Restaurer depuis un fichier</button>
  <button class="chip" id="rs-code">Restaurer avec un code</button>
  </div><input type="file" id="rs-input" accept=".json,application/json,text/plain" hidden>
  <p class="mute" style="margin:12px 0 0">Dernière sauvegarde : ${S.lastBackup?esc(new Date(S.lastBackup).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})):'jamais'}</p></div>`;
}
function tafView(){
  const taf=S.cats.find(c=>/taf|boulot|travail/i.test(c.n))||S.cats[0];
  const rec=S.events.filter(e=>e.c===taf?.id&&e.days);
  return `<h2>Mes horaires de taf</h2><div class="card px">${rec.length?rec.map(e=>`<button class="catrow" data-id="${esc(e.id)}"><i class="sw" style="background:${esc(cat(e.c).c)}"></i><span>${esc(e.t)}<br><small class="mute">${e.days.slice().sort().map(i=>DL[i]).join(' ')}</small></span><b style="white-space:nowrap">${esc(e.s)}–${esc(e.e)}</b></button>`).join(''):''}</div>
  <button class="chip" id="newtaf" style="margin:0 3px;font-weight:600">+ Ajouter des horaires</button>
  <div class="card px" style="margin-top:22px"><div class="big">${fmtH(weekTotals()[taf?.id]||0)}</div><div class="mute">de ${esc(taf?.n||'taf')} cette semaine</div></div>`;
}
function render(){
  document.querySelector('.app').classList.toggle('wide',V.tab==='plan'&&V.mode!=='day');
  head();
  $('#main').innerHTML=V.tab==='plan'?(V.mode==='day'?dayView():V.mode==='month'?monthView():weekView()):V.tab==='stats'?statsView():V.tab==='cats'?catsView():tafView();
  document.querySelectorAll('.tab').forEach(b=>b.setAttribute('aria-current',b.dataset.t===V.tab));
  fit();
}
function fit(){
  const cx=(fit.c||(fit.c=document.createElement('canvas'))).getContext('2d');
  document.querySelectorAll('.wkb .ev').forEach(ev=>{
    const st=ev.querySelector('strong'),tm=ev.querySelector('time');if(!st)return;
    const cs=getComputedStyle(st),w=st.clientWidth-1,words=st.textContent.split(/\s+/);
    let s=parseFloat(cs.fontSize);
    const need=()=>{cx.font=`${cs.fontWeight} ${s}px ${cs.fontFamily}`;return Math.max(...words.map(x=>cx.measureText(x).width))};
    while(s>7&&need()>w)s-=.5;
    st.style.fontSize=s+'px';st.style.textOverflow='clip';
    if(tm&&parseFloat(getComputedStyle(tm).fontSize)>s)tm.style.fontSize=s+'px';
  });
}

/* ---------- sauvegarde ---------- */
const CODE_PREFIX='MONPLANNING:';
const snapshot=()=>JSON.stringify({app:'mon-planning',v:1,date:new Date().toISOString(),cats:S.cats,events:S.events});
const toCode=()=>CODE_PREFIX+btoa(unescape(encodeURIComponent(snapshot())));
function readBackup(txt){
  txt=String(txt||'').trim();
  try{
    if(txt.startsWith(CODE_PREFIX))txt=decodeURIComponent(escape(atob(txt.slice(CODE_PREFIX.length).replace(/\s/g,''))));
    const d=JSON.parse(txt);
    if(!Array.isArray(d.cats)||!Array.isArray(d.events)||!d.cats.length)return null;
    const cats=d.cats.filter(c=>c&&typeof c.id==='string'&&typeof c.n==='string').map(c=>({id:c.id,n:c.n.slice(0,24),c:/^#[0-9a-f]{6}$/i.test(c.c)?c.c:'#e8d3c0'}));
    const ok=t=>/^\d{2}:\d{2}$/.test(t),okd=t=>/^\d{4}-\d{2}-\d{2}$/.test(t);
    const events=d.events.filter(e=>e&&typeof e.t==='string'&&ok(e.s)&&ok(e.e)&&(okd(e.date)||Array.isArray(e.days))).map(e=>{
      const x={id:String(e.id||uid()),t:e.t.slice(0,60),c:String(e.c),s:e.s,e:e.e,n:String(e.n||'').slice(0,80)};
      if(Array.isArray(e.days)){x.days=e.days.filter(i=>Number.isInteger(i)&&i>=0&&i<7);if(okd(e.from))x.from=e.from}else x.date=e.date;
      return x});
    return cats.length?{cats,events}:null;
  }catch(e){return null}
}
function markBackup(){S.lastBackup=Date.now();save()}
async function backupFile(){
  if(window.claude){backupCopy();return}
  const name='mon-planning-'+key(new Date())+'.json',blob=new Blob([snapshot()],{type:'application/json'});
  try{
    const file=new File([blob],name,{type:'application/json'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Sauvegarde Mon Planning'});markBackup();toast('Sauvegardé');render();return}
  }catch(e){if(e&&e.name==='AbortError')return}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);markBackup();toast('Fichier téléchargé');render()}
  catch(e){backupCopy()}
}
async function backupCopy(){
  const code=toCode();
  try{await navigator.clipboard.writeText(code);markBackup();toast('Code copié');render()}
  catch(e){openSheet(`<div class="sh"><span></span><h3>Mon code</h3><button data-a="x">OK</button></div><label class="f" for="bk-ta">Copie ce code et garde-le dans tes notes</label><textarea id="bk-ta" class="in" style="height:140px;padding:10px;font-size:13px" readonly>${esc(code)}</textarea>`);setTimeout(()=>{const t=$('#bk-ta');t&&t.select()},80);markBackup()}
}
let PENDING=null;
function askRestore(data){
  PENDING=data;
  openSheet(`<div class="sh"><button class="cancel" data-a="x">Annuler</button><h3>Restaurer ?</h3><span style="width:44px"></span></div>
  <p style="margin:6px 0 4px">${data.events.length} créneau${data.events.length>1?'x':''} et ${data.cats.length} catégorie${data.cats.length>1?'s':''} trouvés.</p>
  <p class="mute" style="margin:0">Ils vont remplacer ce qu'il y a sur ce téléphone.</p>
  <button class="del" style="color:var(--acc)" data-a="rs-ok">Restaurer</button>`);
}
function pasteCode(){
  openSheet(`<div class="sh"><button class="cancel" data-a="x">Annuler</button><h3>Coller un code</h3><button data-a="rs-paste">OK</button></div>
  <label class="f" for="rs-ta">Ton code de sauvegarde</label><textarea id="rs-ta" class="in" style="height:140px;padding:10px;font-size:14px"></textarea><p id="rs-err" class="mute" style="color:#e04f6f;min-height:20px;margin:8px 0 0"></p>`);
}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

/* ---------- feuilles ---------- */
let F=null;
function openSheet(html){$('#sheet').innerHTML='<div class="grab"></div>'+html;$('#ov').classList.add('on');setTimeout(()=>$('#sheet').querySelector('input')?.focus({preventScroll:true}),60)}
function close(){$('#ov').classList.remove('on');F=null}
function evForm(e){
  F=e?JSON.parse(JSON.stringify(e)):{id:null,t:'',c:S.cats[0]?.id,s:'09:00',e:'10:00',date:key(V.day),n:''};
  if(!F.days&&!F.date)F.date=key(V.day);
  drawEv();
}
function drawEv(){
  const rep=!!F.days;
  openSheet(`<div class="sh"><button class="cancel" data-a="x">Annuler</button><h3>${F.id?'Modifier':'Nouveau créneau'}</h3><button data-a="ok">OK</button></div>
  <label class="f" for="ft">Titre</label><input class="in" id="ft" value="${esc(F.t)}" maxlength="60">
  <label class="f">Catégorie</label><div class="chips">${S.cats.map(c=>`<button class="chip" data-c="${esc(c.id)}" aria-pressed="${c.id===F.c}"><i class="sw" style="background:${esc(c.c)}"></i>${esc(c.n)}</button>`).join('')}</div>
  <div class="two"><div><label class="f" for="fs">Début</label><input class="in" type="time" id="fs" value="${esc(F.s)}"></div><div><label class="f" for="fe">Fin</label><input class="in" type="time" id="fe" value="${esc(F.e)}"></div></div>
  <button class="tog" role="switch" aria-checked="${rep}" data-a="rep"><span>Chaque semaine</span><i class="sw2"></i></button>
  ${rep?`<label class="f">Les jours</label><div class="chips">${DN.map((n,i)=>`<button class="chip dchip" data-d="${i}" aria-pressed="${F.days.includes(i)}" aria-label="${DL[i]}">${n}</button>`).join('')}</div>`
       :`<label class="f" for="fd">Date</label><input class="in" type="date" id="fd" value="${esc(F.date)}">`}
  <label class="f" for="fn">Note</label><input class="in" id="fn" value="${esc(F.n||'')}" maxlength="80">
  ${F.id?'<button class="del" data-a="del">Supprimer ce créneau</button>':''}`);
}
function grab(){F.t=$('#ft').value.trim();F.s=$('#fs').value||F.s;F.e=$('#fe').value||F.e;F.n=$('#fn').value.trim();if($('#fd'))F.date=$('#fd').value||F.date}
let CF=null;
function catForm(c){
  CF=c?{...c}:{id:null,n:'',c:PAL.find(p=>!S.cats.some(x=>x.c===p))||PAL[0]};
  openSheet(`<div class="sh"><button class="cancel" data-a="x">Annuler</button><h3>${CF.id?'Catégorie':'Nouvelle catégorie'}</h3><button data-a="cok">OK</button></div>
  <label class="f" for="cn">Nom</label><input class="in" id="cn" value="${esc(CF.n)}" maxlength="24">
  <label class="f">Couleur</label><div class="sw-row">${PAL.map(p=>`<button class="swb" data-p="${p}" aria-pressed="${p===CF.c}" style="background:${p}" aria-label="Couleur ${p}"></button>`).join('')}</div>
  ${CF.id&&S.cats.length>1?'<button class="del" data-a="cdel">Supprimer la catégorie</button>':''}`);
}
$('#sheet').addEventListener('click',ev=>{
  const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.c&&F){grab();F.c=b.dataset.c;drawEv();return}
  if(b.dataset.d&&F){grab();const i=+b.dataset.d;F.days=F.days.includes(i)?F.days.filter(x=>x!==i):[...F.days,i];drawEv();return}
  if(b.dataset.p&&CF){CF.n=$('#cn').value;CF.c=b.dataset.p;document.querySelectorAll('.swb').forEach(x=>x.setAttribute('aria-pressed',x.dataset.p===CF.c));return}
  const a=b.dataset.a;
  if(a==='x')close();
  if(a==='rs-paste'){const d=readBackup($('#rs-ta').value);if(!d){$('#rs-err').textContent='Ce code ne marche pas. Vérifie qu\'il est complet.';return}askRestore(d);return}
  if(a==='rs-ok'&&PENDING){S.cats=PENDING.cats;S.events=PENDING.events;S.sample=false;PENDING=null;close();save('Planning restauré');render();return}
  if(a==='rep'){grab();if(F.days){F.date=F.date||key(V.day);delete F.days;delete F.from}else{F.days=[wd(parse(F.date||key(V.day)))];F.from=key(mon(parse(F.date||key(V.day))))}drawEv()}
  if(a==='ok'){grab();
    if(!F.t){$('#ft').focus();toast('Donne un titre');return}
    if(mins(F.e)<=mins(F.s)){toast('La fin doit être après le début');return}
    if(F.days&&!F.days.length){toast('Choisis au moins un jour');return}
    if(F.days){delete F.date;F.from=F.from||key(V.wk)}
    if(F.id){S.events=S.events.map(e=>e.id===F.id?F:e)}else{F.id=uid();S.events.push(F)}
    if(F.date){V.day=parse(F.date);V.wk=mon(V.day)}
    close();save('Enregistré');render()}
  if(a==='del'){S.events=S.events.filter(e=>e.id!==F.id);close();save('Supprimé');render()}
  if(a==='cok'){CF.n=$('#cn').value.trim();if(!CF.n){toast('Donne un nom');return}
    if(CF.id)S.cats=S.cats.map(c=>c.id===CF.id?CF:c);else{CF.id=uid();S.cats.push(CF)}
    CF=null;close();save('Enregistré');render()}
  if(a==='cdel'){const id=CF.id;S.cats=S.cats.filter(c=>c.id!==id);S.events.forEach(e=>{if(e.c===id)e.c=S.cats[0].id});CF=null;close();save('Catégorie supprimée');render()}
});
$('#main').addEventListener('change',async e=>{
  if(e.target.id!=='rs-input'||!e.target.files[0])return;
  const txt=await e.target.files[0].text();e.target.value='';
  const d=readBackup(txt);if(!d){toast('Fichier non reconnu');return}askRestore(d);
});
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#ov').classList.contains('on'))close();
  if(!$('#ov').classList.contains('on')&&e.target.tagName!=='INPUT'){if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)}});

function step(n){if(V.tab==='plan'&&V.mode==='month'){V.day=new Date(V.day.getFullYear(),V.day.getMonth()+n,1);V.wk=mon(V.day)}else if(V.tab==='plan'&&V.mode==='day'){V.day=addD(V.day,n);V.wk=mon(V.day)}else{V.wk=addD(V.wk,7*n);V.day=addD(V.day,7*n)}render()}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
$('#tdy').onclick=()=>{V.day=new Date();V.wk=mon(V.day);render()};
$('#seg').onclick=e=>{const b=e.target.closest('button');if(!b)return;V.mode=b.dataset.m;try{localStorage.setItem('pxplan-mode2',V.mode)}catch(x){}render()};
$('#strip').onclick=e=>{const b=e.target.closest('.d');if(!b)return;V.day=parse(b.dataset.k);V.mode='day';render()};
document.querySelector('.tabs').onclick=e=>{const b=e.target.closest('.tab');if(!b)return;V.tab=b.dataset.t;render();scrollTo(0,0)};
$('#add').onclick=()=>{if(V.tab==='cats')catForm();else if(V.tab==='taf')newTaf();else evForm()};
function newTaf(){const taf=S.cats.find(c=>/taf|boulot|travail/i.test(c.n))||S.cats[0];evForm();F.t='Boulot';F.c=taf.id;F.days=[0,1,2,3,4];F.from=key(V.wk);delete F.date;drawEv()}
$('#main').addEventListener('click',e=>{
  const b=e.target.closest('button,.col');if(!b)return;
  if(b.id==='clr'){S.events=[];S.sample=false;save('Planning vidé');render();return}
  if(b.id==='newcat'){catForm();return}
  if(b.id==='bk-file'){backupFile();return}
  if(b.id==='bk-copy'){backupCopy();return}
  if(b.id==='rs-file'){$('#rs-input').click();return}
  if(b.id==='rs-code'){pasteCode();return}
  if(b.id==='newtaf'){newTaf();return}
  if(b.dataset.cat){catForm(S.cats.find(c=>c.id===b.dataset.cat));return}
  if(b.dataset.id){const ev=S.events.find(x=>x.id===b.dataset.id);if(ev)evForm(ev);return}
  if(b.dataset.h){evForm();const h=+b.dataset.h;F.s=pad(h%24)+':00';F.e=pad(Math.min(23,h+1))+':'+(h+1>23?'59':'00');drawEv();return}
  if(b.dataset.k){V.day=parse(b.dataset.k);V.mode='day';render()}
});

document.fonts&&document.fonts.ready.then(()=>render());
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(!$('#ov').classList.contains('on'))render()},200)});
render();
setSync(false,'Gardé sur cet appareil');
if(V.mode==='day'){const n=new Date().getHours();setTimeout(()=>{const r=document.querySelector(`.hr[data-h="${Math.max(0,n-1)}"]`);if(r&&n>9)r.scrollIntoView({block:'center'})},100)}

(async()=>{
  try{
    if(!window.claude||!claude.use)return;
    const db=await claude.use('db'),us=await claude.use('user');
    if(!db||!us)return;
    const id=await us.id();if(!id)return;
    ref=db.doc('data/users/'+id+'/planner');
    const snap=await Promise.race([ref.get(),new Promise((_,r)=>setTimeout(()=>r(0),10000))]);
    if(snap.exists){const d=snap.data();if(d&&Array.isArray(d.cats)&&Array.isArray(d.events)){S=JSON.parse(JSON.stringify(d));try{localStorage.setItem('pxplan',JSON.stringify(S))}catch(e){}render()}}
    else if(!S.sample){push()}
    setSync(true,'Sauvegardé dans ton compte');
  }catch(e){setSync(false,'Gardé sur cet appareil')}
})();
}

if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register('sw.js').catch(()=>{})}
