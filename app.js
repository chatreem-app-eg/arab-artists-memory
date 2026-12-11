'use strict';
const ALL=(window.D_ART||[]).concat(window.D_PPL||[]);
const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('ar-EG').format(n);
const mfmt=new Intl.DateTimeFormat('ar-EG-u-ca-gregory',{day:'numeric',month:'long'});
const dm=(m,d)=>mfmt.format(new Date(2000,m-1,d));
const collator=new Intl.Collator('ar');
function normalize(s){return String(s||'').normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).toLowerCase().trim()}
const CATS=[['all','الكل'],['art','فنانون'],['lead','قادة وملوك وأمراء'],['scholar','علماء'],['egy','مشاهير مصريون'],['extra','كومبارس مصريون']];
const BADGE={art:'فنان',lead:'قائد',scholar:'عالم',egy:'مصري',extra:'كومبارس'};
ALL.forEach((a,i)=>{a.i=i;a.jobs=(a.p||'').split('،').map(s=>s.trim()).filter(Boolean);a.key=normalize([a.n,a.k,a.c,a.p,a.b,a.d].join(' '))});
let cat='all',country='',limit=24,filtered=[];
const rangeIds=['birthFrom','birthTo','deathFrom','deathTo'];
function rangeMatch(year,from,to){if(!from&&!to)return true;if(!year)return false;return (!from||year>=Number(from))&&(!to||year<=Number(to))}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function photoEl(a,cls,w,h){
  const wrap=el('span',cls==='sg-ph'?'sg-ph-wrap':'');
  if(a.ph){const img=document.createElement('img');img.className=cls;img.src=a.ph;img.alt=cls==='sg-ph'?'':'صورة '+a.n;img.loading='lazy';img.decoding='async';if(w)img.width=w;if(h)img.height=h;
    img.onerror=()=>{const m=el('span',cls==='sg-ph'?'sg-mono':'monogram',a.n?a.n[0]:'؟');img.replaceWith(m)};
    return img}
  return el('span',cls==='sg-ph'?'sg-mono':'monogram',a.n?a.n[0]:'؟');
}

function assetVer(){var s=document.querySelector('script[src*="data/artists.js"]');var m=s&&s.getAttribute('src').match(/[?&]v=([^&]+)/);return m?m[1]:''}
function postOf(a){const P=window.D_POSTS||{};return P[a.n]||null}
function hasPost(a){var K=window.D_POSTS_KEYS;if(K)return !!K[a.n];return !!postOf(a)}
let postsLoading=false,postsQueue=[];
function ensurePosts(cb){
  if(window.D_POSTS){cb(null);return}
  postsQueue.push(cb);
  if(postsLoading)return;
  postsLoading=true;
  const s=document.createElement('script');s.src='data/posts.js?v='+assetVer();s.async=true;
  s.onload=()=>{postsLoading=false;const q=postsQueue;postsQueue=[];q.forEach(f=>{try{f(null)}catch(e){}})};
  s.onerror=()=>{postsLoading=false;const q=postsQueue;postsQueue=[];q.forEach(f=>{try{f(new Error('load'))}catch(e){}})};
  document.head.appendChild(s);
}
function fallbackCopy(txt,done){const ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(e){}ta.remove()}
function copyText(txt,btn){const done=()=>{const o=btn.textContent;btn.textContent='اتنسخ ✓';setTimeout(()=>btn.textContent=o,1600)};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done).catch(()=>fallbackCopy(txt,done))}else fallbackCopy(txt,done)}
function postText(a,p){
  const L=[p.h,''];
  (p.sec||[]).forEach(s=>{L.push(s.t);(s.p||[]).forEach(t=>L.push(t));L.push('')});
  if(p.end)L.push(p.end,'');
  L.push('المصادر:');
  (p.s||[]).forEach(s=>{L.push('• '+s.t);L.push(s.u)});
  return L.join('\n');
}
function openPost(a){
  const p=postOf(a);if(!p)return;
  const ov=el('div','post-overlay');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','بوست جاهز عن '+a.n);
  const box=el('div','post-box');
  const head=el('div','post-head');
  head.append(el('span','post-kicker','بوست جاهز · '+a.n));
  const x=el('button','post-close','✕');x.type='button';x.setAttribute('aria-label','إغلاق');
  head.append(x);box.append(head);
  box.append(el('p','post-hook',p.h));
  (p.sec||[]).forEach(s=>{
    box.append(el('h4','post-sec',s.t));
    (s.p||[]).forEach(t=>box.append(el('p','post-para',t)));
  });
  if(p.end)box.append(el('p','post-end',p.end));
  const cp=el('button','post-copy','انسخ البوست كامل');cp.type='button';
  cp.onclick=()=>copyText(postText(a,p),cp);
  box.append(cp);
  const src=el('div','post-src');
  src.append(el('b','','المصادر'));
  (p.s||[]).forEach(s=>{const li=el('a','post-src-link',s.t);li.href=s.u;li.target='_blank';li.rel='noopener noreferrer';src.append(li)});
  box.append(src);
  ov.append(box);document.body.append(ov);
  document.documentElement.style.overflow='hidden';
  const close=()=>{ov.remove();document.documentElement.style.overflow='';document.removeEventListener('keydown',esc)};
  const esc=e=>{if(e.key==='Escape')close()};
  document.addEventListener('keydown',esc);
  ov.addEventListener('click',e=>{if(e.target===ov)close()});
  x.onclick=close;
}
function readyPostBtn(a){
  if(!hasPost(a))return null;
  const b=el('button','post-btn','بوست جاهز');b.type='button';
  b.setAttribute('aria-label','بوست جاهز عن '+a.n);
  b.onclick=e=>{
    e.preventDefault();e.stopPropagation();
    if(window.D_POSTS){openPost(a);return}
    const label=b.textContent;b.disabled=true;b.textContent='بجهّز البوست…';
    ensurePosts(err=>{
      b.disabled=false;b.textContent=label;
      if(err||!postOf(a)){b.textContent='مش قادر أحمّل البوست';setTimeout(()=>{b.textContent=label},2200);return}
      openPost(a);
    });
  };
  return b;
}
function card(a){
  const node=el('article','artist');
  const top=el('div','card-top'),face=el('div','face');
  face.append(photoEl(a,'photo',66,88));
  if(a.ph&&a.pu){const cr=el('a','credit',a.pn+(a.pl?' · '+a.pl:''));cr.href=a.pu;cr.target='_blank';cr.rel='noopener noreferrer';cr.title='مصدر الصورة';face.append(cr)}
  top.append(face,el('span','country',a.c||''));
  node.append(top,el('h3','',a.n));
  const years=el('bdi','years',`${a.b||'؟'} – ${a.d||'؟'}`);years.dir='ltr';
  years.setAttribute('aria-label',`الميلاد: ${a.b||'غير معروف'}، الوفاة: ${a.d||'غير معروفة'}`);
  node.append(years);
  const parts=[];
  if(a.bm)parts.push('الميلاد: '+dm(a.bm,a.bd));
  if(a.dm)parts.push('الوفاة: '+dm(a.dm,a.dd));
  if(parts.length)node.append(el('p','daymonth',parts.join(' · ')));
  if(a.k)node.append(el('span','nickname',a.k));
  const tags=el('div','tags');
  tags.append(el('span','tag cat',BADGE[a.cat]||''));
  if(a.x&&a.cat!=='extra')tags.append(el('span','tag cat',BADGE.extra));
  a.jobs.forEach(j=>tags.append(el('span','tag',j)));
  node.append(tags);
  const pb=readyPostBtn(a);if(pb)node.append(pb);
  if(a.t)node.append(el('p','note',a.t));
  const link=el('a','wiki');
  try{const u=new URL(a.u);if(u.protocol==='https:'&&u.hostname==='ar.wikipedia.org'){
    link.href=u.href;link.target='_blank';link.rel='noopener noreferrer';
    link.setAttribute('aria-label',`قراءة سيرة ${a.n} في ويكيبيديا، يفتح في نافذة جديدة`);
    link.append(el('span','','قراءة السيرة في ويكيبيديا'),el('span','','↗'));
    node.append(link)}}catch{}
  return node;
}
function draw(){
  const frag=document.createDocumentFragment();
  if(!filtered.length){
    const empty=el('div','empty');
    empty.append(el('h3','','لا توجد أسماء مطابقة'),el('p','','جرّب اسماً أقصر أو وسّع نطاق السنوات أو غيّر الفئة.'));
    const b=el('button','load-more','إعادة ضبط البحث');b.onclick=reset;empty.append(b);frag.append(empty);
  } else filtered.slice(0,limit).forEach(a=>frag.append(card(a)));
  const gridEl=$('grid');while(gridEl.firstChild)gridEl.removeChild(gridEl.firstChild);gridEl.appendChild(frag);
  $('count').textContent=`${fmt(filtered.length)} نتيجة من أصل ${fmt(ALL.length)} اسم`;
  $('shown').textContent=filtered.length?`تُعرض ${fmt(Math.min(limit,filtered.length))} من ${fmt(filtered.length)} نتيجة`:'';
  $('more').hidden=limit>=filtered.length;
  $('clearSearch').hidden=!$('search').value;
}
function apply(){
  limit=24;
  const words=normalize($('search').value).split(/\s+/).filter(Boolean);
  const [bf,bt,df,dt]=rangeIds.map(id=>$(id).value);
  const bad=(bf&&bt&&+bf>+bt)||(df&&dt&&+df>+dt);
  $('rangeError').hidden=!bad;
  $('rangeError').textContent=bad?'سنة البداية يجب أن تكون قبل سنة النهاية أو مساوية لها.':'';
  const singer=$('singer').checked;
  filtered=bad?[]:ALL.filter(a=>(cat==='all'||(cat==='extra'?!!a.x:a.cat===cat))&&countryMatch(a)&&(!$('profession').value||a.jobs.includes($('profession').value))&&(!singer||a.s)&&rangeMatch(a.b,bf,bt)&&rangeMatch(a.d,df,dt)&&words.every(w=>a.key.includes(w)));
  const sort=$('sort').value,query=words.join(' ');
  const rank=a=>{const n=normalize(a.n);return !query?0:n===query?0:n.startsWith(query)?1:words.every(w=>n.includes(w))?2:3};
  filtered.sort((a,b)=>{const r=rank(a)-rank(b);if(r)return r;
    if(sort==='name')return collator.compare(a.n,b.n);
    if(!a.d)return 1;if(!b.d)return -1;
    return (sort==='death-asc'?a.d-b.d:b.d-a.d)||collator.compare(a.n,b.n)});
  draw();
}
function countryMatch(a){
  if(!country)return true;
  if(country==='__other__')return !TOP_COUNTRIES.includes(a.c);
  return a.c===country;
}
let TOP_COUNTRIES=[];
function reset(){
  $('search').value='';$('profession').value='';$('singer').checked=false;
  rangeIds.forEach(id=>$(id).value='');
  cat='all';country='';
  document.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat==='all')));
  document.querySelectorAll('[data-country]').forEach(b=>b.setAttribute('aria-pressed',String(!b.dataset.country)));
  syncSinger();apply();
}
let timer;
$('search').addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(apply,100)});
$('clearSearch').onclick=()=>{$('search').value='';apply();$('search').focus()};
function syncSinger(){
  const on=cat==='art';
  $('singer').disabled=!on;
  if(!on)$('singer').checked=false;
  const lab=$('singer').closest('label');
  if(lab)lab.style.opacity=on?'':'0.55';
}
document.querySelectorAll('[data-country]').forEach(b=>b.onclick=()=>{country=b.dataset.country;document.querySelectorAll('[data-country]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));apply()});
['profession','singer','sort'].forEach(id=>$(id).addEventListener('change',apply));
rangeIds.forEach(id=>$(id).addEventListener('input',apply));
$('reset').onclick=reset;
$('more').onclick=()=>{limit+=24;draw()};
const root=document.documentElement,tt=$('themeToggle'),tl=$('themeLabel'),mcolor=document.querySelector('meta[name=theme-color]');
function setTheme(t,persist){root.dataset.theme=t;const dark=t!=='light';tt.setAttribute('aria-pressed',String(!dark));tt.querySelector('span[aria-hidden]').textContent=dark?'☀':'☾';tl.textContent=dark?'نمط نهاري':'نمط ليلي';tt.setAttribute('aria-label',dark?'التبديل إلى النمط النهاري':'التبديل إلى النمط الليلي');mcolor.setAttribute('content',dark?'#0c2424':'#f7efdd');if(persist){try{localStorage.setItem('theme',t)}catch{}}}
let saved=null;try{saved=localStorage.getItem('theme')}catch{}
setTheme(saved||(window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'),false);
if(window.matchMedia){const mq=matchMedia('(prefers-color-scheme: light)');const on=mq.addEventListener?e=>{try{if(!localStorage.getItem('theme'))setTheme(e.matches?'light':'dark',false)}catch{}}:null;if(on)mq.addEventListener('change',on)}
tt.onclick=()=>setTheme(root.dataset.theme==='light'?'dark':'light',true);
/* ===== font style picker ===== */
const FONTS=[
 {id:'ruqaa',n:'الرقعة',d:'الافتراضي: عناوين رقعة وخط تجوال للنص',head:"'Aref Ruqaa',serif",body:'Tajawal,Arial,sans-serif'},
 {id:'amiri',n:'أميري',d:'نسخ كلاسيكي بحبر وورق',head:"'Amiri',serif",body:"'Amiri',serif"},
 {id:'cairo',n:'القاهرة',d:'هندسي حديث وواضح',head:"'Cairo',sans-serif",body:"'Cairo',sans-serif"},
 {id:'messiri',n:'المسيري',d:'معاصر أنيق بانحناءات ناعمة',head:"'El Messiri',sans-serif",body:"'El Messiri',sans-serif"},
 {id:'reem',n:'الكوفي',d:'عناوين كوفية هندسية ونص المرعي',head:"'Reem Kufi',sans-serif",body:"'Almarai',sans-serif"},
 {id:'tajawal',n:'تجوال',d:'بسيط نظيف للعناوين والنص',head:"'Tajawal',sans-serif",body:"'Tajawal',sans-serif"}
];
const FONT_SAMPLE='ذاكرة الأعلام العربية ١٩٦٦';
const fBtn=$('fontBtn'),fPanel=$('fontPanel'),fBack=$('fontBackdrop'),fList=$('fontList');
let fontCur='ruqaa';try{fontCur=localStorage.getItem('font')||root.dataset.font||'ruqaa'}catch{}
if(!FONTS.some(f=>f.id===fontCur))fontCur='ruqaa';
function setFont(id,persist){
  if(!FONTS.some(f=>f.id===id))id='ruqaa';
  fontCur=id;root.dataset.font=id;
  if(persist){try{localStorage.setItem('font',id)}catch{}}
  [...fList.children].forEach(b=>b.setAttribute('aria-checked',String(b.dataset.font===id)));
}
function renderFonts(){
  fList.replaceChildren(...FONTS.map(f=>{
    const b=el('button','font-opt');b.type='button';b.dataset.font=f.id;b.setAttribute('role','radio');
    b.setAttribute('aria-checked',String(f.id===fontCur));
    const nm=el('span','font-opt-name',f.n);nm.style.fontFamily=f.head;
    const ds=el('span','font-opt-desc',f.d);
    const sm=el('span','font-opt-sample',FONT_SAMPLE);sm.style.fontFamily=f.body;
    const ck=el('span','font-opt-check','✓');ck.setAttribute('aria-hidden','true');
    b.append(nm,ds,sm,ck);
    b.onclick=()=>setFont(f.id,true);
    return b;
  }));
}
function openFonts(){renderFonts();fPanel.hidden=false;fBack.hidden=false;fBtn.setAttribute('aria-expanded','true');const c=$('fontClose');if(c)c.focus()}
function closeFonts(){fPanel.hidden=true;fBack.hidden=true;fBtn.setAttribute('aria-expanded','false');fBtn.focus()}
fBtn.onclick=()=>{fPanel.hidden?openFonts():closeFonts()};
fBack.onclick=closeFonts;
$('fontClose').onclick=closeFonts;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!fPanel.hidden){e.preventDefault();closeFonts()}});
setFont(fontCur,false);
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)){var pv=document.getElementById('peopleView');if(pv&&pv.hidden)return;e.preventDefault();$('search').focus()}});
/* suggestions */
const sg=$('suggest'),inp=$('search');let sgItems=[],sgActive=-1;
function closeSuggest(){sg.hidden=true;sgActive=-1;inp.setAttribute('aria-expanded','false');inp.removeAttribute('aria-activedescendant')}
function setActive(n){sgActive=n;[...sg.children].forEach((li,k)=>li.setAttribute('aria-selected',String(k===n)));if(n>=0&&sg.children[n]){inp.setAttribute('aria-activedescendant',sg.children[n].id);sg.children[n].scrollIntoView({block:'nearest'})}else inp.removeAttribute('aria-activedescendant')}
function suggest(){
  const words=normalize(inp.value).split(/\s+/).filter(Boolean);
  if(!words.length){closeSuggest();return}
  const q=words.join(' ');
  const sc=a=>{const n=normalize(a.n),nk=normalize(a.n+' '+a.k);return n===q?0:n.startsWith(q)?1:nk.split(/\s+/).some(w=>w.startsWith(words[0]))&&words.every(w=>nk.includes(w))?2:3};
  sgItems=ALL.filter(a=>{const nk=normalize(a.n+' '+a.k);return words.every(w=>nk.includes(w))})
    .map(a=>[sc(a),a]).sort((x,y)=>x[0]-y[0]||collator.compare(x[1].n,y[1].n)).slice(0,8).map(x=>x[1]);
  sg.replaceChildren();
  if(!sgItems.length)sg.append(el('li','sg-empty','لا توجد أسماء قريبة'));
  else sgItems.forEach((a,k)=>{
    const li=el('li','');li.id='sg'+k;li.setAttribute('role','option');li.setAttribute('aria-selected','false');
    const t=el('span','sg-txt');
    t.append(el('span','sg-name',a.n),el('span','sg-sub',(a.c?a.c+' · ':'')+(BADGE[a.cat]||'')+(a.k?' · '+a.k:'')));
    const y=el('bdi','sg-yrs',`${a.b||'؟'} – ${a.d||'؟'}`);y.dir='ltr';
    li.append(photoEl(a,'sg-ph',38,46),t,y);
    li.addEventListener('mousedown',e=>e.preventDefault());
    li.addEventListener('click',()=>focusArtist(a));
    sg.append(li);
  });
  sg.hidden=false;inp.setAttribute('aria-expanded','true');sgActive=-1;
}
inp.setAttribute('role','combobox');inp.setAttribute('aria-autocomplete','list');inp.setAttribute('aria-controls','suggest');inp.setAttribute('aria-expanded','false');
inp.addEventListener('input',suggest);
inp.addEventListener('focus',()=>{if(inp.value)suggest()});
inp.addEventListener('keydown',e=>{
  if(sg.hidden&&e.key==='ArrowDown'&&inp.value){suggest();e.preventDefault();return}
  if(sg.hidden)return;
  const n=sgItems.length;
  if(e.key==='ArrowDown'){e.preventDefault();if(n)setActive((sgActive+1)%n)}
  else if(e.key==='ArrowUp'){e.preventDefault();if(n)setActive((sgActive-1+n)%n)}
  else if(e.key==='Enter'){e.preventDefault();if(sgActive>=0&&sgItems[sgActive])focusArtist(sgItems[sgActive]);else runSearch()}
  else if(e.key==='Escape'){e.preventDefault();closeSuggest()}
});
inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.defaultPrevented){e.preventDefault();runSearch()}});
function runSearch(){clearTimeout(timer);apply();closeSuggest();$('results').scrollIntoView({behavior:'smooth',block:'start'})}
$('searchBtn').onclick=runSearch;
document.addEventListener('click',e=>{if(!e.target.closest('.searchbox'))closeSuggest()});
$('clearSearch').addEventListener('click',closeSuggest);
function focusArtist(a){
  limit=24;cat='all';country='';
  document.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat==='all')));
  document.querySelectorAll('[data-country]').forEach(b=>b.setAttribute('aria-pressed',String(!b.dataset.country)));
  $('profession').value='';$('singer').checked=false;rangeIds.forEach(id=>$(id).value='');
  syncSinger();
  $('search').value=a.n;apply();
  const pos=filtered.indexOf(a);
  if(pos>=limit){limit=pos+1;draw()}
  const node=$('grid').children[pos];
  closeSuggest();
  if(node){node.scrollIntoView({behavior:'smooth',block:'center'});node.classList.add('flash')}
}
/* today */
let todayKey='';const shownAll={born:false,died:false};
function todayList(ul,more,list,j,key){
  ul.replaceChildren();
  const cap=shownAll[key]?list.length:6;
  list.slice(0,cap).forEach(a=>{
    const li=el('li'),b=el('button','today-item');b.type='button';
    const t=el('span','sg-txt');
    t.append(el('span','sg-name',a.n),el('span','sg-sub',(a.c?a.c+' · ':'')+(a.jobs[0]||BADGE[a.cat]||'')));
    const yb=el('bdi','sg-yrs',String(j===0?a.b:a.d));yb.dir='ltr';
    b.append(photoEl(a,'sg-ph',38,46),t,yb);
    b.addEventListener('click',()=>focusArtist(a));
    li.append(b);ul.append(li);
  });
  more.replaceChildren();
  if(!list.length)ul.append(el('li','today-none','لا أحد في هذا اليوم ضمن من لهم تاريخ كامل موثّق.'));
  else if(list.length>6){const mb=el('button','today-more',shownAll[key]?'عرض أقل':`عرض الكل (${fmt(list.length)})`);mb.type='button';mb.onclick=()=>{shownAll[key]=!shownAll[key];renderToday(true)};more.append(mb)}
}
function renderToday(force){
  const now=new Date(),m=now.getMonth()+1,d=now.getDate(),k=m+'-'+d;
  if(!force&&k===todayKey)return;
  todayKey=k;
  const born=[],died=[];
  ALL.forEach(a=>{if(a.bm===m&&a.bd===d&&a.b)born.push(a);if(a.dm===m&&a.dd===d&&a.d)died.push(a)});
  born.sort((x,y)=>x.b-y.b);died.sort((x,y)=>x.d-y.d);
  $('todayDate').textContent='· '+mfmt.format(now);
  $('todaySub').textContent=`${fmt(born.length)} وُلدوا و${fmt(died.length)} رحلوا في ${mfmt.format(now)}. تتغير القائمة تلقائياً كل يوم.`;
  todayList($('todayBorn'),$('todayBornMore'),born,0,'born');
  todayList($('todayDied'),$('todayDiedMore'),died,1,'died');
  $('today').hidden=false;
  $('statToday').textContent=fmt(born.length+died.length);
}
/* build chips, profession list, stats */
(function init(){
  const cc=$('catChips');
  CATS.forEach(([v,label])=>{
    const n=v==='all'?ALL.length:v==='extra'?ALL.filter(a=>a.x).length:ALL.filter(a=>a.cat===v).length;
    const b=el('button','chip',`${label} (${fmt(n)})`);
    b.type='button';b.dataset.cat=v;b.setAttribute('aria-pressed',String(v==='all'));
    b.onclick=()=>{cat=v;document.querySelectorAll('[data-cat]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));syncSinger();apply()};
    cc.append(b);
  });
  const counts=new Map();
  ALL.forEach(a=>{if(a.c)counts.set(a.c,(counts.get(a.c)||0)+1)});
  const sorted=[...counts.entries()].sort((x,y)=>y[1]-x[1]);
  TOP_COUNTRIES=sorted.filter(([c,n])=>n>=15).map(([c])=>c);
  const others=sorted.filter(([c])=>!TOP_COUNTRIES.includes(c)).reduce((s,[,n])=>s+n,0);
  const cch=$('countryChips');
  const all=el('button','chip','كل البلدان');all.type='button';all.dataset.country='';all.setAttribute('aria-pressed','true');
  all.onclick=()=>{country='';document.querySelectorAll('[data-country]').forEach(x=>x.setAttribute('aria-pressed',String(x===all)));apply()};
  cch.append(all);
  TOP_COUNTRIES.forEach(c=>{
    const b=el('button','chip',`${c} (${fmt(counts.get(c))})`);
    b.type='button';b.dataset.country=c;b.setAttribute('aria-pressed','false');
    b.onclick=()=>{country=c;document.querySelectorAll('[data-country]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));apply()};
    cch.append(b);
  });
  if(others>0){
    const b=el('button','chip',`بلدان أخرى (${fmt(others)})`);
    b.type='button';b.dataset.country='__other__';b.setAttribute('aria-pressed','false');
    b.onclick=()=>{country='__other__';document.querySelectorAll('[data-country]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));apply()};
    cch.append(b);
  }
  const jc=new Map();
  ALL.forEach(a=>a.jobs.forEach(j=>jc.set(j,(jc.get(j)||0)+1)));
  [...jc.entries()].filter(([,n])=>n>=3).sort((x,y)=>y[1]-x[1]||collator.compare(x[0],y[0])).forEach(([j,n])=>{
    const o=document.createElement('option');o.value=j;o.textContent=`${j} (${fmt(n)})`;$('profession').append(o);
  });
  $('statTotal').textContent=fmt(ALL.length);
  $('statCats').textContent=fmt(CATS.length-1);
  syncSinger();
})();
renderToday();
setInterval(()=>renderToday(false),60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderToday(false)});
apply();
