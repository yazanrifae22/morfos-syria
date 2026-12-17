// Morfose CRM. Loaded only on /admin and /en/admin (dynamic import from app.js).
// Password lives in sessionStorage (cleared when the tab closes) so a refresh does not sign you out.
const IC={
 home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',bag:'M4 7h16l1 15H3z M8 9V6a4 4 0 0 1 8 0v3',users:'M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1 M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7 M21 20v-1a4 4 0 0 0-3-3.9 M16 4.2a3.5 3.5 0 0 1 0 6.6',
 chat:'M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-5A8.5 8.5 0 1 1 21 11.5Z',box:'M21 8l-9-5-9 5v8l9 5 9-5z M3 8l9 5 9-5 M12 13v8',
 chart:'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7 7 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2',
 refresh:'M20 11a8 8 0 1 0-2.3 6.3 M20 4v7h-7',out:'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',
 x:'M6 6l12 12M18 6L6 18',search:'M17 17l5 5 M19 11a8 8 0 1 1-16 0 8 8 0 1 1 19 0',cam:'M3 8h4l2-3h6l2 3h4v12H3z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
 wa:'M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-5A8.5 8.5 0 1 1 21 11.5Z M9 9c0 3 3 6 6 6l1-2-2-1-1 .8c-.8-.4-1.6-1.2-2-2L12 10l-1-2z',
 down:'M12 3v12 M7 10l5 5 5-5 M4 21h16',up:'M5 15l7-7 7 7',dn:'M5 9l7 7 7-7',back:'M15 18l-6-6 6-6',globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2',
 alert:'M12 9v4 M12 17h.01 M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0',trash:'M3 6h18 M8 6V4h8v2 M6 6l1 15h10l1-15',
 star:'M10 3Q11 12 19 13Q11 14 10 23Q9 14 1 13Q9 12 10 3Z'
}
const ic=(k,s=17)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[k]}"/></svg>`
const STATUS=['New','Contacted','Confirmed','Delivered','Cancelled']
const SCOL={New:'#6b2fb3',Contacted:'#c27a13',Confirmed:'#0f7a8a',Delivered:'#12805a',Cancelled:'#9a8a94'}
const PAL=['#a4245f','#6b2fb3','#e8487f','#ffb48f','#2b1033','#0f7a8a','#c27a13']
const num=s=>parseFloat(String(s||'').replace(/[^0-9.]/g,''))||0
const DAY=864e5

export async function mountAdmin(ctx){
 const {setPassword,t,en,esc,root,base,P,main,wa}=ctx
 // every call goes through here: a 401 after sign-in means the password is gone/wrong, so forget it and return to the login screen
 const api=async b=>{
  try{return await ctx.api(b)}catch(err){
   if(err.message==='401'&&S?.data){S.data=null;setPassword('');try{sessionStorage.removeItem('crm')}catch{};login(L('انتهت الجلسة. سجّلي الدخول من جديد.','Session expired. Please sign in again.'))}
   throw err}
 }
 const bd=s=>`<bdi>${esc(s)}</bdi>`
 const rich=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')
 const L=(ar,e)=>t(ar,e)
 document.body.classList.add('crm-on')
 if(!document.querySelector('link[data-crm]')){
  const l=document.createElement('link');l.rel='stylesheet';l.href=root+'/admin.css';l.dataset.crm=1;document.head.append(l)
 }
 document.title='Morfose CRM'
 main.dir=en?'ltr':'rtl'
 const lc=en?'en-GB':'ar-u-nu-latn'
 const stLabel=s=>L(({New:'جديد',Contacted:'تم التواصل',Confirmed:'مؤكد',Delivered:'تم التسليم',Cancelled:'ملغي'})[s],s)
 const usd=n=>'$'+(Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})
 const pd=s=>new Date(String(s).replace(' ','T')+'Z')
 const dayKey=d=>d.toISOString().slice(0,10)
 const fmtD=d=>d.toLocaleDateString(lc,{day:'numeric',month:'short'})
 const fmtDT=d=>d.toLocaleString(lc,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false})
 const rtf=new Intl.RelativeTimeFormat(en?'en':'ar-u-nu-latn',{numeric:'auto',style:'short'})
 const ago=d=>{const s=(Date.now()-d)/1000;return s<3600?rtf.format(-Math.max(1,Math.round(s/60)),'minute'):s<86400?rtf.format(-Math.round(s/3600),'hour'):rtf.format(-Math.round(s/86400),'day')}
 const S={view:'overview',range:30,data:null,sort:{orders:['_t',-1],customers:['total',-1]},of:{q:'',st:'all',mode:'all',from:'',to:''},cq:'',inv:{},base:null,iv:{q:'',f:'all',cat:'all'},
  ch:{list:[],total:0,page:1,q:'',lang:'',handoff:'',photo:false,sel:null,detail:null,busy:false,seq:0,open:0},order:null}
 const store=()=>{try{return sessionStorage}catch{return {}}}
 const toast=(m,bad)=>{const e=document.createElement('div');e.className='c-toast'+(bad?' bad':'');e.textContent=m;main.querySelector('.crm')?.append(e);setTimeout(()=>e.remove(),2600)}

 // ───────── login ─────────
 function login(msg=''){
  document.body.classList.add('crm-login')
  main.innerHTML=`<div class="crm"><form class="c-login"><span class="c-orb"></span><h1>Morfose CRM</h1><p>${L('لوحة إدارة مورفوس سوريا','Morfose Syria admin')}</p><input required type="password" autocomplete="current-password" placeholder="${L('كلمة المرور','Admin password')}" aria-label="password" dir="ltr"><button class="c-btn pri">${L('دخول','Sign in')}</button><output>${msg}</output><a class="c-lang" href="${root}${en?'':'/en'}/admin">${ic('globe',14)} ${L('English','عربي')}</a></form></div>`
  const f=main.querySelector('form'),o=f.querySelector('output')
  f.onsubmit=async e=>{
   e.preventDefault();const pw=f.elements[0].value;setPassword(pw);f.querySelector('button').disabled=true
   try{await load();store().crm=pw;boot()}catch(err){
    setPassword('');f.querySelector('button').disabled=false
    o.textContent=({503:L('اضبطي ADMIN_PASSWORD. النشر يحتاج 16 خانة على الأقل.','Configure ADMIN_PASSWORD. Deployments need at least 16 characters.'),401:L('كلمة المرور غير صحيحة.','Incorrect password.'),429:L('محاولات كثيرة. انتظري عشر دقائق.','Too many attempts. Wait ten minutes.')})[err.message]||L('تحقّقي من الاتصال بالخادم.','Check the API and database connection.')
   }
  }
 }

 // ───────── data ─────────
 async function load(){
  const d=await api({action:'report'})
  d.orders.forEach(o=>{
   o._t=pd(o.created);try{o._items=JSON.parse(o.items||'[]')}catch{o._items=[]}
   o._est=o._items.reduce((a,i)=>a+num(i.price)*(i.qty||1),0);o._val=o.amount??o._est
   o._ref=o.id.slice(0,8).toUpperCase()
  })
  d.visits.forEach(v=>v._t=pd(v.created))
  d.ai??={total:0,handoff:0,photos:0,days:[]}
  S.data=d
 }
 const O=()=>S.data.orders,V=()=>S.data.visits
 const live=o=>o.status!=='Cancelled'
 const earned=o=>o.status==='Confirmed'||o.status==='Delivered'
 const win=(rows,a,b,k='_t')=>rows.filter(r=>r[k]>=a&&r[k]<b)
 const startOfDay=n=>{const d=new Date();d.setUTCHours(0,0,0,0);return new Date(+d-n*DAY)}
 const series=(rows,n,val=()=>1,start=startOfDay(n-1))=>Array.from({length:n},(_,i)=>{
  const a=new Date(+start+i*DAY),b=new Date(+a+DAY);return {d:a,v:rows.filter(r=>r._t>=a&&r._t<b).reduce((s,r)=>s+val(r),0)}})
 const aiSeries=(from,n)=>Array.from({length:n},(_,i)=>{const k=dayKey(new Date(+from+i*DAY));return S.data.ai.days.find(x=>x.d===k)?.n||0})
 const sum=a=>a.reduce((x,y)=>x+y,0)
 const grp=(rows,f)=>{const m=new Map;for(const r of rows){const k=f(r);if(k==null||k==='')continue;m.set(k,[...(m.get(k)||[]),r])}return m}

 // ───────── svg charts ─────────
 function bars(pts,{h=150,color='#a4245f',fmt=String}={}){
  const W=600,max=Math.max(1,...pts.map(p=>p.v)),bw=W/pts.length
  return `<svg class="c-svg" viewBox="0 0 ${W} ${h}" preserveAspectRatio="none" role="img">${[.25,.5,.75,1].map(f=>`<line x1="0" x2="${W}" y1="${h-f*(h-6)}" y2="${h-f*(h-6)}" class="gl"/>`).join('')}
   ${pts.map((p,i)=>{const bh=Math.max(p.v?3:0,p.v/max*(h-6));return `<rect x="${i*bw+bw*.14}" y="${h-bh}" width="${bw*.72}" height="${bh}" rx="3" fill="${color}"><title>${fmtD(p.d)} · ${fmt(p.v)}</title></rect>`}).join('')}</svg>
   <div class="c-axis"><span>${fmtD(pts[0].d)}</span><b>${L('الأعلى','Peak')} ${fmt(max)}</b><span>${fmtD(pts.at(-1).d)}</span></div>`
 }
 function area(pts,{h=150,color='#6b2fb3'}={}){
  const W=600,max=Math.max(1,...pts.map(p=>p.v)),step=W/Math.max(1,pts.length-1),y=v=>h-4-v/max*(h-14)
  const line=pts.map((p,i)=>`${i?'L':'M'}${(i*step).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' '),id='g'+color.slice(1)
  return `<svg class="c-svg" viewBox="0 0 ${W} ${h}" preserveAspectRatio="none" role="img"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".32"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
   ${[.25,.5,.75,1].map(f=>`<line x1="0" x2="${W}" y1="${h-f*(h-10)-4}" y2="${h-f*(h-10)-4}" class="gl"/>`).join('')}
   <path d="${line} L${W} ${h} L0 ${h}Z" fill="url(#${id})"/><path d="${line}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
   ${pts.map((p,i)=>`<circle cx="${i*step}" cy="${y(p.v)}" r="9" class="hit"><title>${fmtD(p.d)} · ${p.v}</title></circle>`).join('')}</svg>
   <div class="c-axis"><span>${fmtD(pts[0].d)}</span><b>${L('الأعلى','Peak')} ${max}</b><span>${fmtD(pts.at(-1).d)}</span></div>`
 }
 const spark=(vals,color)=>{const W=90,h=28,max=Math.max(1,...vals),st=W/Math.max(1,vals.length-1)
  return `<svg class="c-spark" viewBox="0 0 ${W} ${h}" preserveAspectRatio="none"><path d="${vals.map((v,i)=>`${i?'L':'M'}${(i*st).toFixed(1)} ${(h-2-v/max*(h-6)).toFixed(1)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`}
 const hbars=(rows,{fmt=String,color='#a4245f',empty=L('لا بيانات بعد','No data yet')}={})=>{
  const max=Math.max(1,...rows.map(r=>r[1]));return rows.length?rows.map(([k,v,sub])=>`<div class="c-hb"><span title="${esc(k)}" dir="auto">${esc(k)}</span><i><u style="width:${Math.max(3,v/max*100)}%;background:${color}"></u></i><b>${fmt(v)}</b>${sub!=null?`<em>${sub}</em>`:''}</div>`).join(''):`<p class="c-empty">${empty}</p>`}
 const delta=(a,b)=>{if(!b&&!a)return '';if(!b)return `<span class="c-d up">new</span>`;const p=Math.round((a-b)/b*100);return `<span class="c-d ${p>=0?'up':'dn'}">${p>=0?'▲':'▼'} ${Math.abs(p)}%</span>`}
 const badge=s=>`<span class="c-b" style="--c:${SCOL[s]}">${stLabel(s)}</span>`
 const card=(title,body,cls='',extra='')=>`<div class="c-card ${cls}"><div class="c-ch"><h3>${title}</h3>${extra}</div>${body}</div>`

 // ───────── overview ─────────
 function overview(){
  const n=S.range,a=startOfDay(n-1),b=new Date(+startOfDay(0)+DAY),pa=new Date(+a-n*DAY)
  const cur=o=>win(o,a,b),prev=o=>win(o,pa,a)
  const oc=cur(O()),op=prev(O()),vc=cur(V()),vp=prev(V())
  const rev=r=>sum(r.filter(earned).map(o=>o._val)),aov=r=>{const l=r.filter(live);return l.length?sum(l.map(o=>o._val))/l.length:0}
  const aiCur=sum(aiSeries(a,n)),aiPrev=sum(aiSeries(pa,n)),open=O().filter(o=>o.status==='New'||o.status==='Contacted')
  const handoffRate=S.data.ai.total?Math.round(S.data.ai.handoff/S.data.ai.total*100):0
  const conv=(o,v)=>v.length?o.length/v.length*100:0
  const tiles=[
   [L('الإيرادات','Revenue'),usd(rev(oc)),delta(rev(oc),rev(op)),series(O().filter(earned),n,o=>o._val,a).map(x=>x.v),'#a4245f'],
   [L('الطلبات','Orders'),oc.length,delta(oc.length,op.length),series(O(),n,()=>1,a).map(x=>x.v),'#6b2fb3'],
   [L('متوسط الطلب','Avg. order'),usd(aov(oc)),delta(aov(oc),aov(op)),series(O().filter(live),n,o=>o._val,a).map(x=>x.v),'#e8487f'],
   [L('الزيارات','Visits'),vc.length,delta(vc.length,vp.length),series(V(),n,()=>1,a).map(x=>x.v),'#0f7a8a'],
   [L('نسبة التحويل','Conversion'),conv(oc,vc).toFixed(1)+'%',delta(conv(oc,vc),conv(op,vp)),series(O(),n,()=>1,a).map(x=>x.v),'#c27a13'],
   [L('محادثات لونا','AI chats'),aiCur,delta(aiCur,aiPrev),aiSeries(a,n),'#6b2fb3'],
   [L('تحويل للتواصل','Handoff rate'),handoffRate+'%','<span class="c-d flat">'+S.data.ai.handoff+'/'+S.data.ai.total+'</span>',[],'#a4245f'],
   [L('طلبات مفتوحة','Open requests'),open.length,`<span class="c-d flat">${usd(sum(open.map(o=>o._val)))}</span>`,[],'#2b1033']
  ]
  const rows=grp(oc,o=>o.status),total=Math.max(1,oc.length)
  const prod=new Map;for(const o of oc.filter(live))for(const i of o._items){const e=prod.get(i.name)||[0,0];e[0]+=i.qty||1;e[1]+=num(i.price)*(i.qty||1);prod.set(i.name,e)}
  const topP=[...prod].sort((x,y)=>y[1][0]-x[1][0]).slice(0,7).map(([k,[q,r]])=>[k.replace(/^Metamorfose /,''),q,usd(r)])
  const cities=[...grp(oc,o=>o.city)].map(([k,r])=>[k,r.length,usd(sum(r.filter(live).map(o=>o._val)))]).sort((x,y)=>y[1]-x[1]).slice(0,6)
  const src=[...grp(vc,v=>v.source)].map(([k,r])=>[k,r.length,Math.round(r.filter(v=>oc.some(o=>o.visit===v.id)).length/r.length*100)+'% '+L('طلبوا','ordered')]).sort((x,y)=>y[1]-x[1]).slice(0,6)
  const adds=vc.filter(v=>v.adds>0).length,steps=[[L('زيارات','Visits'),vc.length],[L('أضافوا للحقيبة','Added to bag'),adds],[L('طلبات','Orders'),oc.length]]
  const mode=['Retail','Salon'].map(m=>[m==='Retail'?L('أفراد','Retail'):L('صالونات','Salon'),oc.filter(o=>o.mode===m).length])
  return `<div class="c-tiles">${tiles.map(([k,v,d,s,c])=>`<div class="c-tile"><small>${k}</small><b>${v}</b>${d}${s.length?spark(s,c):''}</div>`).join('')}</div>
  <div class="c-row two">${card(L('الإيرادات اليومية','Daily revenue')+` · ${n}${L(' يوم','d')}`,bars(series(O().filter(earned),n,o=>o._val,a),{fmt:usd}))}
  ${card(L('الزيارات اليومية','Daily visits'),area(series(V(),n,()=>1,a)))}</div>
  <div class="c-row three">
   ${card(L('حالة الطلبات','Orders by status'),`<div class="c-stack">${STATUS.map(s=>`<u style="flex:${(rows.get(s)||[]).length};background:${SCOL[s]}" title="${stLabel(s)}"></u>`).join('')}</div>${STATUS.map(s=>`<div class="c-leg"><i style="background:${SCOL[s]}"></i>${stLabel(s)}<b>${(rows.get(s)||[]).length}</b><em>${Math.round((rows.get(s)||[]).length/total*100)}%</em></div>`).join('')}<div class="c-split">${mode.map(([k,v])=>`<span>${k} <b>${v}</b></span>`).join('')}</div>`)}
   ${card(L('الأكثر مبيعاً','Best sellers'),hbars(topP,{fmt:v=>v+'×'}),'wide',`<small>${L('الكمية · القيمة','units · revenue')}</small>`)}
   ${card(L('أعلى المدن','Top cities'),hbars(cities,{color:'#6b2fb3',fmt:v=>v}),'',`<small>${L('طلبات · قيمة','orders · value')}</small>`)}
  </div>
  <div class="c-row three">
   ${card(L('مسار التحويل','Funnel'),steps.map(([k,v],i)=>`<div class="c-fn"><span>${k}</span><i><u style="width:${Math.max(4,v/Math.max(1,steps[0][1])*100)}%;opacity:${1-i*.22}"></u></i><b>${v}</b><em>${i?Math.round(v/Math.max(1,steps[i-1][1])*100)+'%':''}</em></div>`).join(''),'',`<small>${L('% من الخطوة السابقة','% of previous step')}</small>`)}
   ${card(L('مصادر الزيارات','Traffic sources'),hbars(src,{color:'#0f7a8a'}),'',`<small>${L('زيارات · نسبة الطلب','visits · % ordered')}</small>`)}
   ${card(L('آخر الطلبات','Latest orders'),O().slice(0,6).map(o=>`<button class="c-li" data-a="order" data-id="${o.id}"><b dir="auto">${esc(o.name)}</b><small>${bd(o.city)} · ${ago(o._t)}</small>${badge(o.status)}<em>${usd(o._val)}</em></button>`).join(''))}
  </div>`
 }

 // ───────── orders ─────────
 const sortRows=(rows,[k,dir])=>[...rows].sort((a,b)=>{const x=a[k],y=b[k];return (typeof x=='string'?x.localeCompare(y):(x>y)-(x<y))*dir})
 const th=(tbl,k,label)=>{const [sk,d]=S.sort[tbl];return `<th><button data-a="sort" data-t="${tbl}" data-k="${k}" class="${sk===k?'on':''}">${label}${sk===k?ic(d>0?'up':'dn',11):''}</button></th>`}
 const ordersOf=()=>{
  const f=S.of,q=(ctx.norm?ctx.norm(f.q):f.q.toLowerCase().trim()).replace(/^#/,'')
  const from=f.from?new Date(f.from+'T00:00:00Z'):0,to=f.to?new Date(+new Date(f.to+'T00:00:00Z')+DAY):Infinity
  const src=id=>V().find(v=>v.id===id)?.source||''
  return O().filter(o=>(f.st==='all'||o.status===f.st)&&(f.mode==='all'||o.mode===f.mode)&&o._t>=from&&o._t<to&&(!q||(o.name+' '+o.phone+' '+o.city+' '+o._ref+' '+o.id+' '+o.note+' '+o._items.map(i=>i.name).join(' ')+' '+src(o.visit)).toLowerCase().includes(q)))
 }
 function ordersTable(){
  const rows=sortRows(ordersOf(),S.sort.orders),srcOf=id=>V().find(v=>v.id===id)?.source||'—'
  return `<div class="c-sum"><b>${rows.length}</b> ${L('طلب','orders')} · ${usd(sum(rows.filter(live).map(o=>o._val)))}</div>
  <div class="c-tw"><table><thead><tr><th>#</th>${th('orders','_t',L('التاريخ','Date'))}${th('orders','name',L('الزبون','Customer'))}${th('orders','mode',L('القناة','Channel'))}<th>${L('المصدر','Source')}</th>${th('orders','status',L('الحالة','Status'))}${th('orders','_val',L('المجموع','Total'))}</tr></thead><tbody>
  ${rows.map(o=>`<tr data-a="order" data-id="${o.id}"><td class="mono">${o._ref}</td><td>${fmtDT(o._t)}</td><td><b dir="auto">${esc(o.name)}</b><small>${bd(o.city)} · <bdi>${esc(o.phone)}</bdi></small></td><td>${o.mode==='Salon'?L('صالون','Salon'):L('فرد','Retail')}</td><td dir="auto">${esc(srcOf(o.visit))}</td><td>${badge(o.status)}</td><td class="num">${o._val?usd(o._val):'—'}${o.amount==null&&o._est?'<small>'+L('تقديري','est.')+'</small>':''}</td></tr>`).join('')||`<tr><td colspan="7" class="c-empty">${L('لا طلبات مطابقة','No matching orders')}</td></tr>`}</tbody></table></div>`
 }
 function orders(){
  const f=S.of,cnt=s=>s==='all'?O().length:O().filter(o=>o.status===s).length
  return `<div class="c-bar"><label class="c-search">${ic('search',15)}<input data-i="oq" value="${esc(f.q)}" placeholder="${L('بحث بالرقم، الاسم، الهاتف، المدينة، المنتج…','Search ref, name, phone, city, product…')}" dir="auto"></label>
  <select data-i="omode"><option value="all">${L('كل القنوات','All channels')}</option><option value="Retail" ${f.mode==='Retail'?'selected':''}>${L('أفراد','Retail')}</option><option value="Salon" ${f.mode==='Salon'?'selected':''}>${L('صالونات','Salon')}</option></select>
  <input type="date" data-i="ofrom" value="${f.from}" aria-label="from"><input type="date" data-i="oto" value="${f.to}" aria-label="to"></div>
  <div class="c-chips">${['all',...STATUS].map(s=>`<button class="c-chip ${f.st===s?'on':''}" data-a="ost" data-s="${s}">${s==='all'?L('الكل','All'):stLabel(s)} <b>${cnt(s)}</b></button>`).join('')}</div>
  <div id="otable">${ordersTable()}</div>`
 }
 const delBtn=()=>`<button class="c-btn dng" data-a="odel">${ic('trash',14)} ${L('حذف الطلب','Delete order')}</button>`
 function drawer(){
  const o=S.order;if(!o)return ''
  const msg=en?`Hello ${o.name}, this is Morfose Syria about your request ${o._ref}:\n${o._items.map(i=>`${i.qty} x ${i.name} ${i.size}`).join('\n')}\nTotal: ${o._val?usd(o._val):'to be confirmed'}. Shall we confirm delivery to ${o.city}?`
   :`مرحبا ${o.name}، معك مورفوس سوريا بخصوص طلبك ${o._ref}:\n${o._items.map(i=>`${i.qty} × ${i.name} ${i.size}`).join('\n')}\nالمجموع: ${o._val?usd(o._val):'منأكدلك السعر'}. منثبّت التوصيل على ${o.city}؟`
  const link='https://wa.me/'+o.phone.replace(/\D/g,'')+'?text='+encodeURIComponent(msg)
  return `<div class="c-scrim" data-a="close"></div><div class="c-drawer" role="dialog" aria-label="order"><div class="c-dh"><div><small class="mono">#${o._ref} · ${fmtDT(o._t)}</small><h2 dir="auto">${esc(o.name)}</h2></div><button class="c-x" data-a="close" aria-label="close">${ic('x')}</button></div>
  <div class="c-db"><div class="c-kv"><span>${L('الهاتف','Phone')}</span><b dir="ltr">${esc(o.phone)}</b><span>${L('المدينة','City')}</span><b dir="auto">${esc(o.city)}</b><span>${L('القناة','Channel')}</span><b>${o.mode==='Salon'?L('صالون','Salon'):L('فرد','Retail')}</b><span>${L('المصدر','Source')}</span><b dir="auto">${esc(V().find(v=>v.id===o.visit)?.source||'—')}</b></div>
  <a class="c-btn wa" target="_blank" rel="noopener" href="${link}">${ic('wa')} ${L('تواصل واتساب','Message on WhatsApp')}</a>
  <h4>${L('المنتجات','Items')}</h4><div class="c-items">${o._items.map(i=>`<div><span>${i.qty}×</span><b dir="auto">${esc(i.name)}</b><small dir="auto">${esc(i.size)}</small><em>${usd(num(i.price)*i.qty)}</em></div>`).join('')}<div class="tot"><span></span><b>${L('المجموع التقديري','Estimated total')}</b><em>${usd(o._est)}</em></div></div>
  <h4>${L('الحالة','Status')}</h4><div class="c-chips">${STATUS.map(s=>`<button class="c-chip ${o.status===s?'on':''}" data-a="dst" data-s="${s}" style="--c:${SCOL[s]}">${stLabel(s)}</button>`).join('')}</div>
  <label class="c-f">${L('المبلغ المتفق عليه (USD)','Agreed total (USD)')}<input id="d-amt" type="number" min="0" step=".01" value="${o.amount??''}" placeholder="${o._est||''}"></label>
  <label class="c-f">${L('ملاحظات داخلية','Internal notes')}<textarea id="d-note" maxlength="2000" rows="4" dir="auto">${esc(o.note)}</textarea></label>
  <button class="c-btn pri" data-a="dsave">${L('حفظ','Save')}</button>
  <div class="c-del" id="d-del">${delBtn()}</div></div></div>`
 }

 // ───────── customers ─────────
 function customers(){
  const rows=[...grp(O(),o=>o.phone)].map(([ph,r])=>{const l=r.filter(live);return {phone:ph,name:r[0].name,city:r[0].city,n:r.length,total:sum(l.filter(earned).map(o=>o._val)),last:r[0]._t,mode:r.some(o=>o.mode==='Salon')?'Salon':'Retail',aov:l.length?sum(l.map(o=>o._val))/l.length:0}})
  const q=S.cq.toLowerCase().trim(),f=rows.filter(c=>!q||(c.name+c.phone+c.city).toLowerCase().includes(q))
  return `<div class="c-bar"><label class="c-search">${ic('search',15)}<input data-i="cq" value="${esc(S.cq)}" placeholder="${L('بحث عن زبون…','Search customers…')}"></label><div class="c-sum"><b>${rows.length}</b> ${L('زبون','customers')} · ${rows.filter(c=>c.n>1).length} ${L('متكرر','repeat')}</div></div>
  <div id="ctable">${customersTable(f)}</div>`
 }
 function customersTable(f){
  const [k,d]=S.sort.customers,rows=sortRows(f,[k,d])
  return `<div class="c-tw"><table><thead><tr>${th('customers','name',L('الاسم','Name'))}<th>${L('الهاتف','Phone')}</th>${th('customers','city',L('المدينة','City'))}${th('customers','mode',L('النوع','Type'))}${th('customers','n',L('الطلبات','Orders'))}${th('customers','total',L('المحصّل','Earned'))}${th('customers','aov',L('متوسط','AOV'))}${th('customers','last',L('آخر طلب','Last order'))}</tr></thead><tbody>
  ${rows.map(c=>`<tr data-a="cust" data-p="${esc(c.phone)}"><td><b dir="auto">${esc(c.name)}</b></td><td dir="ltr">${esc(c.phone)}</td><td dir="auto">${esc(c.city)}</td><td>${c.mode==='Salon'?L('صالون','Salon'):L('فرد','Retail')}</td><td class="num">${c.n}</td><td class="num">${usd(c.total)}</td><td class="num">${usd(c.aov)}</td><td>${fmtD(c.last)}</td></tr>`).join('')}</tbody></table></div>`
 }
 const custRows=()=>{const q=S.cq.toLowerCase().trim();return [...grp(O(),o=>o.phone)].map(([ph,r])=>{const l=r.filter(live);return {phone:ph,name:r[0].name,city:r[0].city,n:r.length,total:sum(l.filter(earned).map(o=>o._val)),last:r[0]._t,mode:r.some(o=>o.mode==='Salon')?'Salon':'Retail',aov:l.length?sum(l.map(o=>o._val))/l.length:0}}).filter(c=>!q||(c.name+c.phone+c.city).toLowerCase().includes(q))}

 // ───────── AI conversations ─────────
 const hLabel=h=>({whatsapp:L('تحويل واتساب','WhatsApp handoff'),medical:L('تنبيه طبي','Medical advice')})[h]||''
 async function loadChats(more=false){
  const c=S.ch,seq=++c.seq;c.busy=true
  try{
   const r=await api({action:'chats',q:c.q,lang:c.lang,handoff:c.handoff,photo:c.photo,page:more?c.page+1:1,size:30})
   if(seq!==c.seq)return  // a newer search/filter was started; ignore this out-of-date answer
   c.list=more?[...c.list,...r.chats]:r.chats;c.total=r.total;c.page=r.page
  }catch{if(seq!==c.seq)return;toast(L('تعذّر تحميل المحادثات','Could not load conversations'),1)}
  c.busy=false;const el=main.querySelector('#clist');if(el)el.innerHTML=chatList()
  const sm=main.querySelector('#csum');if(sm)sm.textContent=c.total
 }
 function chatList(){
  const c=S.ch
  return c.list.map(x=>`<button class="c-cl ${c.sel===x.id?'on':''}" data-a="chat" data-id="${x.id}"><div><b dir="auto">${esc(x.first||'—')}</b></div><div class="m"><span class="c-lb">${x.lang==='en'?'EN':'AR'}</span>${x.photos?`<span class="c-lb ph">${ic('cam',11)}</span>`:''}${x.handoff&&x.handoff!=='none'?`<span class="c-lb ho ${x.handoff}">${ic('alert',11)} ${hLabel(x.handoff)}</span>`:''}<small>${x.turns} ${L('رسالة','msgs')} · ${ago(pd(x.updated))}</small></div></button>`).join('')||`<p class="c-empty">${L('لا محادثات','No conversations')}</p>`
   +(c.list.length<c.total?`<button class="c-more" data-a="more">${L('عرض المزيد','Load more')} (${c.total-c.list.length})</button>`:'')
 }
 function pickCard(p){
  const it=P[p.id],o=it?.options?.[p.opt]||it?.options?.[0]
  if(!it)return ''
  return `<a class="c-pk" target="_blank" rel="noopener" href="${base}/product/${p.id}">${it.color?`<span class="sw" style="background:${it.color}"></span>`:`<img src="${it.img}" alt="" loading="lazy">`}<div><b dir="auto">${esc(it.name)}</b><small dir="auto">${esc(o?.[0]||'')} ${o?.[2]?'· '+esc(o[2]):''}</small>${p.why?`<p dir="auto">${esc(p.why)}</p>`:''}</div></a>`
 }
 const pageLabel=raw=>{
  if(!raw||raw==='{}')return ''
  let v=raw;try{const o=JSON.parse(raw);v=typeof o==='object'&&o?Object.entries(o).filter(([,x])=>x!==''&&x!=null&&x!==false).map(([k,x])=>k==='path'||k==='url'?x:k+': '+x).join(', '):String(o)}catch{}
  return v?' · '+bd(v):''
 }
 function transcript(){
  const c=S.ch,d=c.detail
  if(!d)return `<div class="c-ph">${ic('chat',38)}<p>${L('اختاري محادثة لعرضها','Select a conversation to read it')}</p></div>`
  const x=d.chat,ho=hLabel(x.handoff)
  return `<div class="c-th"><button class="c-x back" data-a="cback" aria-label="back">${ic('back')}</button><div><h3>${L('محادثة','Conversation')} · ${x.id.slice(0,8).toUpperCase()}</h3><small>${fmtDT(pd(x.created))} · ${x.lang==='en'?'English':'العربية'} · ${x.pro?L('صالون','Salon'):L('أفراد','Retail')}${pageLabel(x.page)}</small></div><button class="c-btn dng" data-a="cdel">${ic('trash',14)} ${L('حذف','Delete')}</button></div>
  ${ho?`<div class="c-ho ${x.handoff}">${ic('alert',16)}<b>${ho}</b><span>${x.handoff==='medical'?L('نصحت لونا بمراجعة الطبيب ولم تقترح منتجات.','Luna advised seeing a doctor and recommended no products.'):L('طلبت لونا تأكيداً من الفريق، جهّزي ردّ واتساب.','Luna asked the team to confirm. Follow up on WhatsApp.')}</span></div>`:''}
  <div class="c-msgs">${d.turns.map(m=>{
   const picks=m.picks?JSON.parse(m.picks):[]
   return m.role==='user'?`<div class="c-m u"><div class="bub" dir="auto">${m.photo?`<span class="c-ph2">${ic('cam',13)} ${L('صورة مرفقة (غير محفوظة)','Photo attached (not stored)')}</span>`:''}${esc(m.text).replace(/\n/g,'<br>')}</div><small>${fmtDT(pd(m.created))}</small></div>`
   :`<div class="c-m l"><span class="av"><i class="c-orb sm"></i></span><div><div class="bub" dir="auto">${rich(m.text)}</div>${picks.length?`<div class="c-picks">${picks.map(pickCard).join('')}</div>`:''}<small>Luna · ${fmtDT(pd(m.created))}</small></div></div>`}).join('')}</div>`
 }
 function chats(){
  const c=S.ch
  return `<div class="c-chat ${c.detail?'has-sel':''}"><div class="c-cside"><div class="c-bar"><label class="c-search">${ic('search',15)}<input data-i="chq" dir="auto" value="${esc(c.q)}" placeholder="${L('بحث في المحادثات…','Search conversations…')}"></label></div>
   <div class="c-chips sm"><button class="c-chip ${c.lang==='ar'?'on':''}" data-a="cf" data-k="lang" data-v="ar">AR</button><button class="c-chip ${c.lang==='en'?'on':''}" data-a="cf" data-k="lang" data-v="en">EN</button><button class="c-chip ${c.handoff==='any'?'on':''}" data-a="cf" data-k="handoff" data-v="any">${ic('alert',12)} ${L('تحويل','Handoff')}</button><button class="c-chip ${c.photo?'on':''}" data-a="cf" data-k="photo">${ic('cam',12)} ${L('صور','Photo')}</button></div>
   <div class="c-cl-sum"><b id="csum">${c.total}</b> ${L('محادثة','conversations')}</div><div id="clist" class="c-list">${chatList()}</div></div><div class="c-cmain" id="cmain">${transcript()}</div></div>`
 }

 // ───────── inventory ─────────
 async function inventoryLoad(){
  if(!S.base)S.base=(await (await fetch(root+'/data.json')).json()).items
  S.inv=await api({action:'inventory'}).catch(()=>S.inv)
  const el=main.querySelector('#invbody');if(el)el.innerHTML=invTable()
 }
 const cats=L('العناية بالشعر|صبغات الشعر|تصفيف الشعر|العناية بالرجال|العناية الشخصية','Hair care|Hair colour|Styling|Men’s care|Personal care').split('|')
 function invTable(){
  if(!S.base)return `<p class="c-empty">…</p>`
  const f=S.iv,q=f.q.toLowerCase().trim(),rows=[]
  S.base.forEach((p,i)=>{
   const opts=p.options.length?p.options:[['—','—','']]
   opts.forEach((o,j)=>{
    const r=S.inv[i+'-'+j],st=r?.stock||'unknown'
    if(f.cat!=='all'&&String(p.cat)!==f.cat)return
    if(f.f==='override'&&!r?.price)return
    if(f.f==='out'&&st!=='out')return
    if(f.f==='available'&&st!=='available')return
    if(q&&!(p.name+' '+o[0]+' '+i).toLowerCase().includes(q))return
    rows.push(`<tr data-sku="${i}-${j}"><td><div class="pr">${p.color?`<span class="sw" style="background:${p.color}"></span>`:`<img src="${(p.img||'').startsWith('/')?root+p.img:p.img}" alt="" loading="lazy">`}<div><b dir="auto">${esc(p.name)}</b><small>${esc(cats[p.cat]||'')} · #${i}</small></div></div></td><td>${esc(o[0])}</td><td class="num">${esc(o[2]||'—')}</td>
    <td><input class="ip" type="number" min="0" step=".01" dir="ltr" value="${esc((r?.price||'').replace('$',''))}" placeholder="${L('افتراضي','default')}" data-i="ipr"></td>
    <td><select class="is st-${st}" data-i="ist"><option value="unknown" ${st==='unknown'?'selected':''}>${L('غير محدد','Not set')}</option><option value="available" ${st==='available'?'selected':''}>${L('متوفر','Available')}</option><option value="out" ${st==='out'?'selected':''}>${L('نفد','Sold out')}</option></select></td><td class="ok"></td></tr>`)
   })
  })
  return `<div class="c-sum"><b>${rows.length}</b> ${L('خيار','options')} · ${Object.values(S.inv).filter(x=>x.price).length} ${L('أسعار معدّلة','price overrides')} · ${Object.values(S.inv).filter(x=>x.stock==='out').length} ${L('نفد','sold out')}</div><div class="c-tw inv"><table><thead><tr><th>${L('المنتج','Product')}</th><th>${L('الحجم','Size')}</th><th>${L('سعر الكتالوج','Catalogue')}</th><th>${L('سعر معدّل USD','Override USD')}</th><th>${L('التوفر','Stock')}</th><th></th></tr></thead><tbody>${rows.join('')||`<tr><td colspan="6" class="c-empty">${L('لا نتائج','No results')}</td></tr>`}</tbody></table></div>`
 }
 function inventory(){
  const f=S.iv
  return `<div class="c-bar"><label class="c-search">${ic('search',15)}<input data-i="iq" value="${esc(f.q)}" placeholder="${L('بحث عن منتج…','Search products…')}"></label>
  <select data-i="icat"><option value="all">${L('كل الفئات','All categories')}</option>${cats.map((c,i)=>`<option value="${i}" ${f.cat===String(i)?'selected':''}>${c}</option>`).join('')}</select></div>
  <div class="c-chips">${[['all',L('الكل','All')],['override',L('سعر معدّل','Overridden')],['out',L('نفد','Sold out')],['available',L('متوفر','Available')]].map(([k,l])=>`<button class="c-chip ${f.f===k?'on':''}" data-a="if" data-v="${k}">${l}</button>`).join('')}</div><div id="invbody">${invTable()}</div>`
 }

 // ───────── analytics ─────────
 function analytics(){
  const v=V(),o=O(),bySrc=[...grp(v,x=>x.source)].map(([k,r])=>({k,v:r.length,views:sum(r.map(x=>x.views)),adds:sum(r.map(x=>x.adds)),o:r.filter(x=>o.some(y=>y.visit===x.id)).length})).sort((a,b)=>b.v-a.v)
  const camp=[...grp(v,x=>x.campaign)].map(([k,r])=>[k+' · '+[...new Set(r.map(x=>x.source))].join('/'),r.length,Math.round(r.filter(x=>o.some(y=>y.visit===x.id)).length)+' '+L('طلب','orders')]).sort((a,b)=>b[1]-a[1]).slice(0,8)
  const dev=[...grp(v,x=>x.device)].map(([k,r])=>[k==='Mobile'?L('موبايل','Mobile'):L('كمبيوتر','Desktop'),r.length,Math.round(r.length/v.length*100)+'%'])
  const land=[...grp(v,x=>x.landing)].map(([k,r])=>[k,r.length]).sort((a,b)=>b[1]-a[1]).slice(0,8)
  return `<div class="c-row two">${card(L('المصادر','Sources'),`<div class="c-tw flat"><table><thead><tr><th>${L('المصدر','Source')}</th><th>${L('زيارات','Visits')}</th><th>${L('مشاهدات','Views')}</th><th>${L('إضافات','Adds')}</th><th>${L('طلبات','Orders')}</th><th>${L('نسبة الطلب','Ordered %')}</th></tr></thead><tbody>${bySrc.map(s=>`<tr><td><b dir="auto">${esc(s.k)}</b></td><td class="num">${s.v}</td><td class="num">${s.views}</td><td class="num">${s.adds}</td><td class="num">${s.o}</td><td class="num">${Math.round(s.o/s.v*100)}%</td></tr>`).join('')}</tbody></table></div>`)}
  ${card(L('الحملات','Campaigns'),hbars(camp,{color:'#a4245f'}),'',`<small>${L('زيارات · طلبات','visits · orders')}</small>`)}</div>
  <div class="c-row two">${card(L('الأجهزة','Devices'),hbars(dev,{color:'#6b2fb3'}),'',`<small>${L('زيارات · حصة','visits · share')}</small>`)}${card(L('صفحات الدخول','Landing pages'),hbars(land.map(([k,n])=>[k,n]),{color:'#0f7a8a'}))}</div>
  ${card(L('آخر الزيارات','Recent visits'),`<div class="c-tw flat"><table><thead><tr><th>${L('الوقت','Time')}</th><th>${L('المصدر','Source')}</th><th>${L('الحملة','Campaign')}</th><th>${L('الجهاز','Device')}</th><th>${L('الصفحة','Landing')}</th><th>${L('مشاهدات','Views')}</th><th>${L('زبون','Customer')}</th></tr></thead><tbody>${v.slice(0,25).map(x=>`<tr><td>${fmtDT(x._t)}</td><td dir="auto">${esc(x.source)}</td><td dir="auto">${esc(x.campaign||'—')}</td><td>${esc(x.device)}</td><td dir="ltr">${esc(x.landing)}</td><td class="num">${x.views}</td><td dir="auto">${esc(o.find(y=>y.visit===x.id)?.name||L('مجهول','Anonymous'))}</td></tr>`).join('')}</tbody></table></div>`)}`
 }

 // ───────── settings / export ─────────
 const dl=(name,body,type)=>{const u=URL.createObjectURL(new Blob([body],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();URL.revokeObjectURL(u)}
 const cell=c=>{let v=String(c??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return `"${v.replace(/"/g,'""')}"`}
 const csv=(head,rows)=>'\ufeff'+[head,...rows].map(r=>r.map(cell).join(',')).join('\r\n')
 const exporters={
  json:()=>dl('morfose-crm.json',JSON.stringify({orders:O().map(({_t,_items,_est,_val,_ref,...o})=>o),visits:V().map(({_t,...v})=>v),ai:S.data.ai},null,1),'application/json'),
  orders:()=>dl('orders.csv',csv(['ref','created','name','phone','city','channel','status','total','estimated','items','note'],O().map(o=>[o._ref,o.created,o.name,o.phone,o.city,o.mode,o.status,o.amount??'',o._est,o._items.map(i=>i.qty+'x '+i.name+' '+i.size).join(' | '),o.note])),'text/csv'),
  customers:()=>dl('customers.csv',csv(['name','phone','city','type','orders','earned','avg_order','last_order'],custRows().map(c=>[c.name,c.phone,c.city,c.mode,c.n,c.total,c.aov.toFixed(2),dayKey(c.last)])),'text/csv'),
  visits:()=>dl('visits.csv',csv(['created','source','campaign','device','landing','views','adds'],V().map(v=>[v.created,v.source,v.campaign,v.device,v.landing,v.views,v.adds])),'text/csv'),
  chats:async()=>{
   const all=[];for(let p=1;p<20;p++){const r=await api({action:'chats',page:p,size:100});all.push(...r.chats);if(all.length>=r.total)break}
   dl('ai-conversations.csv',csv(['id','created','updated','lang','channel','turns','photos','handoff','first question'],all.map(c=>[c.id,c.created,c.updated,c.lang,c.pro?'Salon':'Retail',c.turns,c.photos,c.handoff,c.first])),'text/csv')}
 }
 function settings(){
  const ex=[['json',L('كل البيانات','Everything'),'JSON'],['orders',L('الطلبات','Orders'),'CSV'],['customers',L('الزبائن','Customers'),'CSV'],['visits',L('الزيارات','Visits'),'CSV'],['chats',L('محادثات لونا','AI conversations'),'CSV']]
  return `<div class="c-row two">${card(L('تصدير البيانات','Export data'),`<div class="c-ex">${ex.map(([k,l,f])=>`<button class="c-ex-i" data-a="export" data-k="${k}">${ic('down')}<b>${l}</b><small>${f}</small></button>`).join('')}</div>`)}
  ${card(L('الحساب والأمان','Account & security'),`<ul class="c-notes"><li>${L('كلمة المرور محفوظة في ذاكرة التبويب فقط (sessionStorage) وتُمسح عند إغلاقه.','The password is kept in this tab only (sessionStorage) and is cleared when the tab closes.')}</li><li>${L('يعرض التقرير آخر 1000 طلب و1000 زيارة.','Reports show the latest 1,000 orders and 1,000 visits.')}</li><li>${L('تُحذف محادثات لونا تلقائياً بعد 180 يوماً. الصور لا تُخزَّن أبداً.','Luna conversations are deleted automatically after 180 days. Photos are never stored.')}</li><li>${L('التوقيت المعروض بتوقيت جهازك.','Times are shown in your device time zone.')}</li></ul><button class="c-btn dng" data-a="logout">${ic('out',15)} ${L('تسجيل الخروج','Sign out')}</button>`)}</div>`
 }

 // ───────── shell ─────────
 const NAV=[['overview','home',L('نظرة عامة','Overview')],['orders','bag',L('الطلبات','Orders')],['customers','users',L('الزبائن','Customers')],['chats','chat',L('محادثات لونا','AI chats')],['inventory','box',L('المخزون','Inventory')],['analytics','chart',L('التحليلات','Analytics')],['settings','gear',L('الإعدادات','Settings')]]
 const views={overview,orders,customers,chats,inventory,analytics,settings}
 function boot(){
  document.body.classList.remove('crm-login')
  paint()
 }
 function paint(){
  const title=NAV.find(n=>n[0]===S.view)[2],newN=O().filter(o=>o.status==='New').length
  main.innerHTML=`<div class="crm"><div class="c-side"><div class="c-brand"><i class="c-orb sm"></i><div><b>Morfose</b><small>CRM</small></div></div>
  <div class="c-nav">${NAV.map(([k,i,l])=>`<button class="${S.view===k?'on':''}" data-a="nav" data-v="${k}">${ic(i,18)}<span>${l}</span>${k==='orders'&&newN?`<em>${newN}</em>`:''}${k==='chats'&&S.data.ai.total?`<em class="soft">${S.data.ai.total}</em>`:''}</button>`).join('')}</div>
  <div class="c-sf"><a class="c-lang" href="${root}${en?'':'/en'}/admin">${ic('globe',15)}<span>${L('English','عربي')}</span></a><button data-a="logout">${ic('out',15)}<span>${L('خروج','Sign out')}</span></button></div></div>
  <div class="c-main"><div class="c-top"><h1>${title}</h1>${S.view==='overview'?`<div class="c-seg">${[7,30].map(n=>`<button class="${S.range===n?'on':''}" data-a="range" data-v="${n}">${n}${L(' يوم','d')}</button>`).join('')}</div>`:''}<button class="c-btn" data-a="refresh">${ic('refresh',15)}<span>${L('تحديث','Refresh')}</span></button></div>
  <div class="c-content v-${S.view}">${views[S.view]()}</div></div>${drawer()}</div>`
  if(S.view==='inventory')inventoryLoad()
  if(S.order)main.querySelector('.c-drawer .c-x')?.focus()
 }
 const go=async v=>{S.view=v;S.order=null;paint();if(v==='chats'&&!S.ch.list.length)loadChats()}
 let timer
 const debounce=f=>{clearTimeout(timer);timer=setTimeout(f,250)}
 async function openChat(id){
  const c=S.ch,n=++c.open;c.sel=id;c.detail=null
  let d=null
  try{d=await api({action:'chatGet',id})}catch{if(n===c.open)toast(L('تعذّر فتح المحادثة','Could not open conversation'),1)}
  if(n!==c.open)return  // user already opened another chat
  c.detail=d
  main.querySelector('.c-chat')?.classList.toggle('has-sel',!!c.detail)
  main.querySelector('#cmain').innerHTML=transcript();main.querySelector('#clist').innerHTML=chatList()
  main.querySelector('.c-msgs')?.scrollTo(0,0)
 }
 const A={
  nav:d=>go(d.v),range:d=>{S.range=+d.v;paint()},
  refresh:async()=>{try{await load();if(S.view==='chats')await loadChats();paint();toast(L('تم التحديث','Refreshed'))}catch{toast(L('فشل التحديث','Refresh failed'),1)}},
  logout:()=>{try{sessionStorage.removeItem('crm')}catch{};S.data=null;setPassword('');location.reload()},
  sort:d=>{const s=S.sort[d.t];S.sort[d.t]=[d.k,s[0]===d.k?-s[1]:(d.k==='name'||d.k==='city'||d.k==='mode'||d.k==='status'?1:-1)];paint()},
  ost:d=>{S.of.st=d.s;paint()},
  order:d=>{S.order=O().find(o=>o.id===d.id);paint()},
  close:()=>{S.order=null;paint()},
  dst:d=>{S.order._pend=d.s;main.querySelectorAll('[data-a=dst]').forEach(b=>b.classList.toggle('on',b.dataset.s===d.s))},
  odel:()=>{main.querySelector('#d-del').innerHTML=`<div class="c-conf" role="alert"><span>${L('حذف هذا الطلب نهائياً؟ لا يمكن التراجع.','Delete this order permanently? This cannot be undone.')}</span><button class="c-btn dng" data-a="odel2">${L('نعم، احذف','Yes, delete')}</button><button class="c-btn" data-a="odel0">${L('إلغاء','Cancel')}</button></div>`},
  odel0:()=>{main.querySelector('#d-del').innerHTML=delBtn()},
  odel2:async(_,b)=>{
   b.disabled=true
   try{await api({action:'orderDelete',id:S.order.id});await load();S.order=null;paint();toast(L('تم حذف الطلب','Order deleted'))}
   catch{b.disabled=false;toast(L('فشل الحذف','Delete failed'),1)}
  },
  dsave:async()=>{
   const o=S.order,btn=main.querySelector('[data-a=dsave]');btn.disabled=true
   try{await api({action:'update',id:o.id,status:o._pend||o.status,amount:main.querySelector('#d-amt').value,note:main.querySelector('#d-note').value});await load();S.order=null;paint();toast(L('تم الحفظ','Saved'))}
   catch{btn.disabled=false;toast(L('فشل الحفظ','Save failed'),1)}
  },
  cust:d=>{S.of={q:d.p,st:'all',mode:'all',from:'',to:''};go('orders')},
  chat:d=>openChat(d.id),cback:()=>{S.ch.open++;S.ch.detail=null;S.ch.sel=null;main.querySelector('.c-chat').classList.remove('has-sel');main.querySelector('#cmain').innerHTML=transcript();main.querySelector('#clist').innerHTML=chatList()},
  more:()=>loadChats(true),
  cf:d=>{const c=S.ch;if(d.k==='photo')c.photo=!c.photo;else c[d.k]=c[d.k]===d.v?'':d.v;paint();loadChats()},
  cdel:async()=>{
   const x=S.ch.detail.chat;if(!confirm(L('حذف هذه المحادثة نهائياً؟','Delete this conversation permanently?')))return
   try{await api({action:'chatDelete',id:x.id});S.ch.detail=null;S.ch.sel=null;await load();paint();loadChats();toast(L('تم الحذف','Deleted'))}catch{toast(L('فشل الحذف','Delete failed'),1)}
  },
  if:d=>{S.iv.f=d.v;paint()},
  export:async d=>{try{await exporters[d.k]();toast(L('تم التصدير','Exported'))}catch{toast(L('فشل التصدير','Export failed'),1)}}
 }
 async function saveInv(tr){
  const sku=tr.dataset.sku,price=tr.querySelector('.ip').value.trim(),stock=tr.querySelector('.is').value,ok=tr.querySelector('.ok')
  try{
   await api({action:'publish',sku,price,stock});S.inv[sku]={sku,price:price?'$'+price:'',stock}
   tr.querySelector('.is').className='is st-'+stock;ok.textContent='✓';ok.className='ok yes';setTimeout(()=>ok.textContent='',1800)
  }catch{ok.textContent='!';ok.className='ok no';toast(L('تعذّر الحفظ','Could not save'),1)}
 }
 main.onclick=e=>{
  const el=e.target.closest('[data-a]');if(!el||!A[el.dataset.a])return
  if(el.tagName==='A')return
  A[el.dataset.a](el.dataset,el)
 }
 const live2={
  oq:v=>{S.of.q=v;main.querySelector('#otable').innerHTML=ordersTable()},ofrom:v=>{S.of.from=v;main.querySelector('#otable').innerHTML=ordersTable()},oto:v=>{S.of.to=v;main.querySelector('#otable').innerHTML=ordersTable()},
  omode:v=>{S.of.mode=v;main.querySelector('#otable').innerHTML=ordersTable()},
  cq:v=>{S.cq=v;main.querySelector('#ctable').innerHTML=customersTable(custRows())},
  chq:v=>{S.ch.q=v;debounce(()=>loadChats())},
  iq:v=>{S.iv.q=v;debounce(()=>{main.querySelector('#invbody').innerHTML=invTable()})},icat:v=>{S.iv.cat=v;main.querySelector('#invbody').innerHTML=invTable()}
 }
 main.oninput=e=>{const k=e.target.dataset?.i;if(live2[k]&&e.target.type!=='date'&&e.target.tagName!=='SELECT')live2[k](e.target.value)}
 main.onchange=e=>{
  const k=e.target.dataset?.i
  if(live2[k]&&(e.target.type==='date'||e.target.tagName==='SELECT'))live2[k](e.target.value)
  if(k==='ipr'||k==='ist')saveInv(e.target.closest('tr'))
 }
 if(window.__crmKey)document.removeEventListener('keydown',window.__crmKey)
 window.__crmKey=e=>{
  if(!S.order)return
  if(e.key==='Escape'){S.order=null;paint();return}
  if(e.key==='Tab'){const f=[...main.querySelectorAll('.c-drawer :is(button,a[href],input,textarea,select):not([disabled])')];if(!f.length)return
   const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&(i<0||i===f.length-1)){e.preventDefault();f[0].focus()}}
 }
 document.addEventListener('keydown',window.__crmKey)

 // ───────── start ─────────
 const saved=store().crm
 if(saved){setPassword(saved);try{await load();boot();return}catch{setPassword('');delete store().crm}}
 login()
}
