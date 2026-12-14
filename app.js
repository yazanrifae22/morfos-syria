import {mountLuna} from './luna.js'
const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog')
const root=new URL('.',import.meta.url).pathname.slice(0,-1)
const {items:P,pages}=await (await fetch(root+'/data.json')).json()
for(const item of P)if(item.img?.startsWith('/'))item.img=root+item.img
const en=/^\/en(\/|$)/.test(location.pathname.slice(root.length)),t=(ar,eng)=>en?eng:ar,base=root+(en?'/en':'')
const path=location.pathname.slice(base.length).replace(/\/$/,'')||'/',params=new URLSearchParams(location.search)
const pro=['/salon/order','/pro'].includes(path),admin=path==='/admin',key=pro?'salon':'cart'
let cart=JSON.parse(localStorage[key]||'{}'),fav=JSON.parse(localStorage.fav||'[]')
document.documentElement.dir=en?'ltr':'rtl'
document.documentElement.lang=en?'en':'ar'
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const api=async b=>{
 const r=await fetch(document.querySelector('meta[name=api]')?.content||'/api',{method:'POST',headers:{'Content-Type':'application/json',Authorization:password?'Bearer '+encodeURIComponent(password):''},body:JSON.stringify(b)})
 if(!r.ok)throw Error(r.status)
 return r.json()
}
let password='',visit=localStorage.analytics==='yes'&&!admin?(sessionStorage.visit??=crypto.randomUUID()):null
function track(action){
 if(visit)api({action,visit,path,source:params.get('utm_source')||(document.referrer?new URL(document.referrer).hostname:'Direct'),campaign:params.get('utm_campaign')}).catch(()=>{})
}
const inventory=await api({action:'inventory'}).catch(()=>({}))
P.forEach((p,i)=>{
 if(!p.options.length)p.options.push(['—','—',''])
 p.options.forEach((r,j)=>{r[2]=inventory[i+'-'+j]?.price||r[2]})
})
track('view')
const icons={
 search:'M17 17l5 5 M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
 bag:'M4 7h16l1 15H3z M8 9V6a4 4 0 0 1 8 0v3',
 heart:'M12 21S2 15 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3q0 6-10 13Z',
 menu:'M2 6h20M2 12h20M2 18h20',
 star:'M10 3Q11 12 19 13Q11 14 10 23Q9 14 1 13Q9 12 10 3Z M19 1v7M15.5 4.5h7',
 arrow:'M3 12h18m-7-7 7 7-7 7',globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5Q17 3 12 6v15',
 plus:'M12 5v14M5 12h14',chat:'M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-5A8.5 8.5 0 1 1 21 11.5Z',
 palette:'M12 3a9 9 0 1 0 0 18c1.7 0 2-1.2 1.3-2.2-.8-1.2 0-2.8 1.7-2.8H17a4 4 0 0 0 4-4c0-5-4-9-9-9Z M7.5 11.5h.01 M10 7.5h.01 M14.5 7.5h.01'
}
const icon=k=>`<svg class="${k}" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const link=(href,label,c='')=>`<a class="${c}" href="${href.startsWith('http')?href:href.startsWith('/catalogue.pdf')?root+href:base+href}">${label}</a>`
const btn=(act,label,c='',title='')=>`<button type="button" data-act="${act}" class="${c}" ${title?'aria-label="'+title+'"':''}>${label}</button>`
const shop=t('المتجر','Shop'),studio=t('استوديو الألوان','Color studio'),routine=t('روتين شعرك','Hair routine'),salon=t('للصالونات','For salons'),bag=t('حقيبتك','Your bag'),search=t('ابحثي باسم المنتج أو رقم اللون','Search by product or shade code'),favorites=t('المفضلة','Favorites')
const nav=[['/',t('الرئيسية','Home')],['/shop',shop],['/colors',studio],['/routine',routine],['/salon/order',salon],['/catalogue.pdf',t('الكتالوج','Catalogue')]].map(([href,l])=>link(href,l,href===path?'active':'')).join('')
const wa=(msg='')=>'https://wa.me/963955756123?text='+encodeURIComponent(msg)
const pdf=n=>link('/catalogue.pdf#page='+n,icon('book')+t(' الكتالوج · ص ',' Catalogue · p. ')+n)
function header(){
 $('header').innerHTML=`<div class="banner">${link('/catalogue.pdf',icon('book')+t('اكتشفي كتالوج مورفوس 2026','Discover the 2026 Morfose catalogue')+'  ·  '+pages+t(' صفحة',' pages')+' '+icon('arrow'))}</div>
 <div class="bar">${btn('menu',icon('menu'),'mobile','Menu')}${link('/','<img src="${root}/images.png" alt="Morfose">','logo')}<nav>${nav}</nav>
 <div class="tools"><a class="lang" href="${root}${en?'':'/en'}${esc(path+location.search)}">${icon('globe')} ${t('EN','عربي')}</a>
 ${btn('search',icon('search'),'',search)}${btn('fav',icon('heart'),'wide',favorites)}${btn('bag',icon('bag')+'<b>'+Object.values(cart).reduce((a,b)=>a+b,0)+'</b>','basket',bag)}</div></div>`
}
header()
const privacy=t('الخصوصية','Privacy')
const cats=t(['العناية بالشعر','صبغات الشعر','تصفيف الشعر','العناية بالرجال','العناية الشخصية'],['Hair care','Hair color','Styling','Men’s care','Personal care'])
$('footer').innerHTML=`<div class="foot"><div class="footBrand"><strong>MORFOSE <i>SYRIA</i></strong><p>${t('عناية بالشعر، صبغات وتصفيف من مورفوس. اطلبي من الموقع ومنأكّد معك السعر والتوفر على واتساب.','Morfose hair care, colour and styling. Order on the site and we confirm price and availability on WhatsApp.')}</p>
 <div>${link(wa(),icon('chat')+'<bdi>+963 955 756 123</bdi>','wa')}${admin?'':btn('chat',icon('star')+t('اسألي لونا','Ask Luna'),'ask')}</div></div>
 <div><h3>${shop}</h3>${cats.map((c,i)=>link('/shop?cat='+i,c)).join('')}</div>
 <div><h3>${t('اكتشفي','Discover')}</h3>${link('/colors',studio)}${link('/routine',routine)}${link('/salon/order',salon)}${link('/blog',t('المدوّنة','Journal'))}${link('/catalogue.pdf',t('الكتالوج PDF','Catalogue PDF'))}</div>
 <div><h3>${t('مساعدة','Help')}</h3>${link('/about',t('من نحن','About us'))}${btn('help',t('الأسئلة الشائعة','FAQ'))}${btn('privacy',privacy)}${link('/admin','CRM')}</div></div>
 <div class="footEnd"><span>© ${new Date().getFullYear()} Morfose Syria</span><span>${t('الأسعار إرشادية ويتم تأكيدها عند الطلب.','Prices are indicative and confirmed on order.')}</span></div>`
const types=[['shampoo','شامبو'],['mask','ماسك'],['conditioner','بلسم'],['serum','سيروم'],['spray','بخاخ'],['wax','واكس'],['mousse','موس'],['perfume','عطر'],['cream','كريم'],['milk','ميلك'],['keratin','كيراتين'],['argan','أرغان'],['collagen','كولاجين'],['biotin','بيوتين'],['honey','عسل']]
const norm=s=>s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/[٠-٩]/g,n=>'٠١٢٣٤٥٦٧٨٩'.indexOf(n)).trim()
function match(p,q){
 const text=norm([p.name,cats[p.cat],...types.filter(([x])=>p.name.toLowerCase().includes(x)).map(x=>x[1])].join(' '))
 return norm(q).split(/\s+/).every(s=>text.includes(s))
}
const art=(i,lazy=true)=>P[i].color?`<span class="swatch" style="--c:${P[i].color}"></span>`:`<img ${lazy?'loading="lazy"':''} src="${P[i].img}" alt="${esc(P[i].name)}">`
const price=p=>p.options[0]?.[2]||t('عند الطلب','On request')
const heart=i=>btn('like:'+i,icon('heart'),fav.includes(i)?'liked':'',favorites)
const grid=ids=>ids.length?`<div class="grid">${ids.map(i=>`<article data-c="${P[i].cat}">${heart(i)}${link('/product/'+i,`<div class="art">${art(i)}</div><small>${cats[P[i].cat]}</small><strong dir="ltr">${P[i].name}</strong>`)}<section><bdi>${price(P[i])}</bdi>${btn('pick:'+i,icon('plus'),'plus',t('إضافة','Add'))}</section></article>`).join('')}</div>`:`<p class="none">${t('ما لقينا نتائج. جرّبي اسماً أقصر.','No matches. Try a shorter name.')}</p>`
function campaign(){
 const campaigns=[
 ['hero','#fbcfd4',t('مورفوس سوريا','Morfose Syria'),t('شعرك، <em>حكايتك.</em>','Your hair, <em>your story.</em>'),t('من أول غسلة لآخر لمسة، خلّينا نلاقي العناية اللي بتشبهك.','From wash day to the finishing touch, find your routine.'),'/shop',t('تسوّقي الآن','Shop now'),20],
 ['copper','#facba9',studio,t('شو <em>لونك الجاي؟</em>','Your next <em>shade.</em>'),t('جرّبي لونين جنب بعض، وخلّي لونا تساعدك تختاري من 93 درجة.','Compare two shades or let Luna narrow down all 93.'),'/colors',t('جرّبي الألوان','Explore shades'),153],
 ['curls','#dfcbe9',routine,t('كل خصلة <em>إلها طبع.</em>','Love your <em>curls.</em>'),t('احكيلنا عن شعرك، ومنرتّب سوا خطوات العناية فيه.','Tell us how your hair feels. We’ll help build your routine.'),'/routine',routine,9]
 ]
 const hero=$('.hero')
 hero.classList.add('campaign')
 let timer,current=0,paused=matchMedia('(prefers-reduced-motion:reduce)').matches,start
 hero.innerHTML=`<div class="story"></div><div class="controls" dir="ltr">${campaigns.map(([image,,title],i)=>`<button aria-label="${title}" data-index="${i}"><img src="${root}/${image}.png" alt=""></button>`).join('')}<button class="pause"></button></div>`
 const pause=$('.pause')
 function paint(i){
 clearInterval(timer);timer=setInterval(advance,5500)
 current=(i+3)%3
 const [image,bg,tag,headline,body,href,cta,spot]=campaigns[current],p=P[spot]
 hero.style.setProperty('--bg',bg)
 hero.dataset.slide=current
 hero.classList.toggle('paused',paused)
 $('.story').innerHTML=`<img class="model" src="${root}/${image}.png" alt=""><div class="copy"><label>${icon('star')} ${tag}</label><h1>${headline}</h1><p>${body}</p><section>${link(href,cta+icon('arrow'),'primary')}${btn('chat',icon('star')+t('اسألي لونا','Ask Luna'),'outline')}</section></div>
 ${link(p.color?'/colors?a='+spot:'/product/'+spot,`<span class="art">${art(spot,false)}</span><span><small>${t('من اختياراتنا','Our pick')}</small><b dir="ltr">${p.name}</b><bdi>${price(p)}</bdi></span>`,'spot')}<i class="tick"></i>`
 hero.querySelectorAll('[data-index]').forEach((b,j)=>b.setAttribute('aria-pressed',j===current))
 pause.textContent=paused?'▶':'Ⅱ'
 pause.setAttribute('aria-label',paused?t('تشغيل','Play'):t('إيقاف مؤقت','Pause'))
 }
 paint(0)
 hero.onclick=e=>{
 const b=e.target.closest('[data-index]')
 if(b){paint(Number(b.dataset.index))}
 if(e.target===pause){paused=!paused;paint(current)}
 }
 hero.onpointerdown=e=>start=e.clientX
 hero.onpointerup=e=>{if(e.pointerType==='touch'&&Math.abs(start-e.clientX)>60){paint(current+Math.sign(start-e.clientX))}}
 function advance(){if(!paused&&!document.hidden&&!modal.open&&hero.getBoundingClientRect().bottom>0)paint(current+1)}
}
const head=(eyebrow,title,href,more)=>`<section class="head"><div><small>${eyebrow}</small><h2>${title}</h2></div>${href?link(href,more+icon('arrow'),'more'):''}</section>`
function home(){
 const sections=[[17,0],[64,1],[82,2],[96,3],[104,4],[23,'serum']]
 const count=c=>P.filter(p=>c==='serum'?match(p,'serum'):!p.color&&p.cat===c).length
 const shades=P.filter(p=>p.color).length,goods=P.length-shades
 const fact=(tag,ic,value,label)=>`<${tag}><span>${icon(ic)}</span><b>${value}</b><small>${label}</small></${tag.split(' ')[0]}>`
 main.innerHTML=`<div class="hero"></div><div class="wrap home">
 <div class="facts">${fact('a href="'+base+'/shop"','bag',goods,t('منتج عناية وتصفيف','care and styling products'))}${fact('a href="'+base+'/colors"','palette',shades,t('درجة لون Morfose 10','Morfose 10 colour shades'))}${fact('button type="button" data-act="chat"','star',t('لونا','Luna'),t('بتحلّل صورة شعرك وبتنصحك','reads your hair photo and advises'))}${fact('a href="'+wa()+'"','chat',t('واتساب','WhatsApp'),t('منأكّد السعر والتوفر قبل التوصيل','we confirm price and stock before delivery'))}</div>
 ${head(t('الأقسام','Collections'),t('تسوّقي حسب الفئة','Shop by category'),'/shop',t('عرض الكل','View all'))}
 <div class="categories">${sections.map(([i,c])=>link('/shop?'+(c==='serum'?'q=serum':'cat='+c),`<div>${art(i,false)}</div><b>${cats[c]||t('سيروم الشعر','Hair serums')}</b><small>${count(c)} ${t('منتج','products')}</small>`)).join('')}</div>
 ${head(t('مختارات','Editor’s edit'),t('اختيارات مورفوس','Morfose picks'),'/shop',shop)}${grid([20,7,26,81,23,15,3,75])}
 <div class="bento">${link('/colors',`<div><small class="latin">MORFOSE 10 · COLOR STUDIO</small><h2>${t(shades+' درجة لون، جرّبيها قبل ما تختاري',shades+' shades to try before you choose')}</h2><p>${t('قارني درجتين جنب بعض وشوفي الفرق عن قرب.','Compare two shades side by side, up close.')}</p><span class="primary">${t('افتحي استوديو الألوان','Open the colour studio')}${icon('arrow')}</span></div><div class="orbs">${[117,121,153,157,187,193].map((i,n)=>`<i style="--c:${P[i].color};--n:${n}"></i>`).join('')}</div>`,'studioCard')}
 <div class="lunaCard"><span class="orb"></span><h2>${t('لونا، خبيرة شعرك','Luna, your hair expert')}</h2><p>${t('صوّريلي شعرك أو احكيلي شو بدك، وبختارلك اللون والروتين المناسب.','Send a photo or say what you want. She picks your colour and routine.')}</p>${btn('chat',icon('star')+t('ابدئي المحادثة','Start chatting'),'primary')}</div></div>
 ${head(t('نصائح','Tips'),t('من مدوّنتنا','From the journal'),'/blog',t('كل المقالات','All articles'))}
 <div class="stories">${[['choosing-a-shade','copper',t('كيف تختاري بين درجتين؟','Choosing between two shades')],['building-a-routine','curls',t('روتين بسيط لشعرك','A simple wash-day routine')],['salon-order','hero',t('جهّزي طلب الصالون','Preparing a salon order')]].map(([slug,img,title])=>link('/blog/'+slug,'<img loading="lazy" src="'+root+'/'+img+'.png" alt=""><h2>'+title+'</h2><span>'+t('اقرئي المقال','Read article')+icon('arrow')+'</span>')).join('')}</div></div>`
 campaign()
}
function show(html){
 modal.innerHTML=btn('close','×','close',t('إغلاق','Close'))+html
 modal.showModal();modal.scrollTop=0
}
function stockLabel(i,j){
 return ({available:t('متوفر','Available'),out:t('نفد','Sold out')})[inventory[i+'-'+j]?.stock]||t('حسب التوفر','Check availability')
}
function product(i){
 const p=P[i]
 return `<div class="detail"><div class="art" data-c="${p.cat}">${art(i,false)}</div><div class="info"><small>${cats[p.cat]}</small><h2 dir="ltr">${p.name}</h2>
 <div class="tags">${pdf(p.page)}<span class="s-${inventory[i+'-0']?.stock||'unknown'}">${stockLabel(i,0)}</span></div>
 ${p.cat===1?'<p class="note">'+t('الألوان تقريبية. استشيري مختصاً قبل الصبغ أو التفتيح.','Colors are approximate. Consult a colorist before chemical treatments.')+'</p>':''}
 <select id="variant" aria-label="Size">${p.options.length?p.options.map(([size,box,cost],j)=>`<option value="${j}">${size} ·  ${cost||price(p)} · ${stockLabel(i,j)} ${pro&&box!=='—'?' · '+box+t(' بالكرتونة',' per case'):''}</option>`).join(''):'<option value="0">'+price(p)+'</option>'}</select>
 <p class="note">${t('الأسعار إرشادية. منأكّد السعر والتوفر معك قبل التوصيل.','Indicative price. We confirm price and availability before delivery.')}</p>
 <div class="cta">${btn('add:'+i,icon('bag')+t('أضيفي للحقيبة','Add to bag'),'primary')}${heart(i)}</div>
 <div class="alt">${link(wa(p.name),icon('chat')+t('اطلبي على واتساب','Order on WhatsApp'),'wa')}${admin?'':btn('ask:'+i,icon('star')+t('اسألي لونا عنه','Ask Luna about it'),'ask')}</div></div></div>`
}
function listing(){
 if(['/colors','/color-studio'].includes(path))return colorRoom()
 main.innerHTML=`<div class="wrap"><div class="pageHead"><small class="latin">MORFOSE SYRIA</small><h1>${pro?salon:shop}</h1>
 <p>${pro?t('اختاري عدد القطع لطلب عرض سعر. قائمتك محفوظة على هذا الجهاز.','Select units to request a quote. Drafts stay on this device.'):t('كل منتجات مورفوس للعناية والتلوين والتصفيف بمكان واحد.','Every Morfose care, colour and styling product in one place.')}</p></div>
 <section class="filters"><label class="search">${icon('search')}<input type="search" placeholder="${search}" aria-label="${search}"></label><select hidden aria-label="Category"><option value="">${t('كل الفئات','All categories')}</option>${cats.map((c,i)=>`<option value="${i}">${c}</option>`).join('')}</select></section>
 <div class="chips" id="cats">${[t('الكل','All'),...cats].map((c,n)=>`<button type="button" class="chip" data-cat="${n?n-1:''}">${c}</button>`).join('')}</div>
 <p id="count"></p><div id="results"></div></div>`
 const input=$('.filters input'),sel=$('.filters select')
 const [,route,slug,type]=path.split('/')
 input.value=params.get('q')||((route==='collections'?slug:type)||'').replaceAll('-',' ')
 sel.value=params.get('cat')??(['haircare','hair-color','styling','men','personal-care'].indexOf(slug)<0?'':['haircare','hair-color','styling','men','personal-care'].indexOf(slug))
 function refresh(){
 const ids=P.map((_,i)=>i).filter(i=>(!sel.value||P[i].cat==sel.value)&&match(P[i],input.value))
 $('#count').textContent=ids.length+' '+t('نتيجة','results')
 document.querySelectorAll('#cats button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===sel.value))
 $('#results').innerHTML=pro&&ids.length?`<div class="rows">${ids.map(i=>`<section class="row">${art(i)}<span><bdi>${P[i].name}</bdi><small>${P[i].color?t('صبغة Morfose 10','Morfose 10 colour'):P[i].options.map(o=>o[0]).filter(x=>x!=='—').join(' · ')||cats[P[i].cat]}</small></span>${btn('pick:'+i,icon('plus'),'plus','Add')}</section>`).join('')}</div>`:grid(ids)
 }
 $('#cats').onclick=e=>{const b=e.target.closest('button');if(b){sel.value=b.dataset.cat;refresh()}}
 input.oninput=refresh;refresh()
}
const entries=()=>Object.entries(cart).map(([k,v])=>[...k.split('-').map(Number),v])
function change(k,d,added=false,quiet=false){
 cart[k]=Math.min(999,(cart[k]||0)+d)
 if(!cart[k])delete cart[k]
 localStorage[key]=JSON.stringify(cart);delete localStorage[key+'Id'];header()
 if(d>0)track('add')
 if(!quiet)basket(false,added)
}
let checkoutDraft={}
function basket(checkout=false,added=false){
 let sum=0,unknown=false
 const list=entries().map(([i,o,v])=>{
 const p=P[i],r=p.options[o],k=i+'-'+o
 if(r?.[2])sum+=v*Number(r[2].replace('$',''));else unknown=true
 return `<section class="row">${art(i)}<span><bdi>${p.name}</bdi><small>${r?.[2]?r[0]+' · '+r[2]:price(p)}</small></span><span class="qty">${checkout?'× '+v:btn('minus:'+k,v===1?'×':'−','',t('إنقاص','Decrease'))+'<b>'+v+'</b>'+btn('more:'+k,'+','',t('زيادة','Increase'))}</span></section>`
 }).join('')
 const title=checkout?t('تفاصيل الطلب','Order details'):added?t('انضاف للحقيبة ✓','Added to bag ✓'):pro?salon:bag
 if(!list)return show(`<div class="empty">${icon('bag')}<h2>${t('حقيبتك فاضية','Your bag is empty')}</h2>${link(pro?'/salon/order':'/shop',shop,'primary')}</div>`)
 const total=pro||unknown?t('السعر عند التأكيد','Quote on confirmation'):t('تقدير قبل الشحن ','Estimate before delivery ')+'<bdi>$'+sum.toFixed(2)+'</bdi>'
 const summary=`<div class="cartLines">${list}</div><strong>${total}</strong>`
 show(`<div class="orderFlow"><small>${checkout?'02':'01'} / 02</small><h2>${title}</h2>
 ${checkout?`<details><summary>${t('مراجعة المنتجات','Review items')} · ${total}</summary>${summary}</details>
 <form id="checkout">
 <label>${t('الاسم أو الصالون','Name or salon')}<input required maxlength="100" autocomplete="name" name="customer"></label>
 <label>${t('رقم واتساب','WhatsApp number')}<input dir="ltr" required name="phone" autocomplete="tel" type="tel" placeholder="+963…" pattern="[+]?[0-9 ]{8,20}"></label>
 <label>${t('المدينة','City')}<input required maxlength="100" autocomplete="address-level2" name="city"></label>
 <label><input type="checkbox" required> ${t('أوافق على حفظ بياناتي للتواصل وتأكيد السعر والتوصيل.','Save my details to confirm pricing and delivery.')}</label>
 <button class="primary">${t('إرسال الطلب للتأكيد','Submit order request')}</button><output></output></form>
 ${btn('bag',t('تعديل الحقيبة','Edit bag'))}`:summary+btn('checkout',t('متابعة الطلب','Continue to checkout')+icon('arrow'),'primary')+btn('close',t('متابعة التسوّق','Keep shopping'),'outline')}
 </div>`)
 if(!checkout)return
 const form=$('#checkout')
 for(const name of ['customer','phone','city'])form.elements[name].value=checkoutDraft[name]||''
 form.oninput=()=>checkoutDraft=Object.fromEntries(new FormData(form))
 form.onsubmit=async e=>{
 e.preventDefault()
 const f=e.target,id=localStorage[key+'Id']??=crypto.randomUUID(),items=entries()
 f.querySelector('button').disabled=true
 try{
 await api({action:'order',id,visit,cart:items,pro,name:f.customer.value,phone:f.phone.value.replaceAll(" ",""),city:f.city.value})
 if(localStorage[key+'Id']===id){cart={};checkoutDraft={};delete localStorage[key];delete localStorage[key+'Id'];header()}
 show(`<div class="done"><span class="orb"></span><h2>${t('وصلنا طلبك','Request received')}</h2><b dir="ltr">#${id.slice(0,8)}</b><p>${t('بانتظار تأكيد الفريق','Awaiting team confirmation')}</p>${link(wa('#'+id.slice(0,8)+'\n'+items.map(([i,o,v])=>P[i].name+' '+(P[i].options[o]?.[0]||'')+' × '+v).join('\n')),icon('chat')+t('تابعي على واتساب','Continue on WhatsApp'),'primary')}</div>`)
 }catch(err){f.querySelector('button').disabled=false;f.querySelector('output').textContent=err.message==='409'?t('أحد المنتجات نفد، راجعي الحقيبة','An item sold out. Please review your bag.'):t('تعذّر الإرسال، راجعي البيانات وحاولي مجدداً','Check details and retry')}
 }
}
const goals=t(['ترطيب','لمعان','شعر تالف','تثبيت'],['Moisture','Shine','Damage','Styling'])
function guide(){
 main.innerHTML=`<div class="wrap guide"><div class="intro"><img src="${root}/curls.png" alt=""><div><small class="latin">MORFOSE ROUTINE</small><h1>${routine}</h1><p>${t('اختاري هدفك وشوفي خطوات العناية المناسبة لشعرك.','Pick a goal to build a routine for your hair.')}</p>${btn('chat',icon('star')+t('ساعديني يا لونا','Ask Luna'),'primary')}</div></div><div class="goals">${goals.map((x,i)=>btn('goal:'+i,x,'chip')).join('')}</div><div id="answer"></div></div>`
 answer(0)
}
function answer(i){
 const ids=[[2,6,9],[1,5,8],[0,4,7],[81,75,82]][i]
 document.querySelectorAll('.goals button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
 const titles=t(['ترطيب الشعر الجاف','لمعة للشعر الباهت','عناية بالأطراف المتعبة','اختاري منتج التصفيف'],['Moisture for dry hair','Shine for dull hair','Care for damaged ends','Pick a styling product'])
 $('#answer').innerHTML=`<h2>${titles[i]}</h2><p>${i===3?t('قارني الموس والبخاخ واختاري حسب التسريحة.','Compare mousse and spray for the finish you want.'):t('ابدئي بالشامبو، واختاري البلسم أو الماسك حسب حاجتك. راجعي تعليمات العبوة.','Start with shampoo and choose a conditioner or mask. Follow the directions on the pack.')}</p>${grid(ids)}`
}
// Luna, the AI stylist (chat panel lives in luna.js and survives page changes)
const luna=admin?null:mountLuna({P,t,en,base,esc,api,wa,inventory,pro,
 page:()=>{
 const q=new URLSearchParams(location.search)
 if(/^\/product\/\d+$/.test(path))return {product:+path.split('/')[2]}
 if(['/colors','/color-studio'].includes(path))return {shades:['a','b'].filter(k=>q.has(k)).map(k=>+q.get(k))}
 return {}
 },
 count:sku=>cart[sku]||0,
 add:sku=>change(sku,1,true,true),
 view:i=>show(product(i)),
 bag:()=>basket()
})
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-act]')
 if(!a)return
 const [k,v]=a.dataset.act.split(':'),i=Number(v)
 switch(k){
 case 'close':modal.close();break
 case 'menu':show('<nav>'+nav+link('/about',t('من نحن','About us'))+link('/blog',t('المدوّنة','Journal'))+btn('fav',favorites)+'</nav>');break
 case 'search':location.href=base+'/shop?focus=1';break
 
 case 'like':fav=fav.includes(i)?fav.filter(x=>x!==i):[...fav,i];localStorage.fav=JSON.stringify(fav);document.querySelectorAll('[data-act="like:'+i+'"]').forEach(x=>x.classList.toggle('liked',fav.includes(i)));break
 case 'fav':show('<h2>'+favorites+'</h2>'+grid(fav));break
 case 'pick':show(product(i));break
 case 'add':{
 const sku=i+'-'+$(modal.open?'dialog #variant':'main #variant').value
 if(inventory[sku]?.stock==='out')return show(stockLabel(...sku.split('-')))
 change(sku,1,true);break
 }
 case 'checkout':basket(true);break
 case 'bag':basket();break
 case 'more':case 'minus':change(v,k==='more'?1:-1);break
 case 'chat':if(modal.open)modal.close();luna?.open();break
 case 'ask':if(modal.open)modal.close();luna?.open({ask:t('احكيلي عن '+P[i].name+'، بيناسب شعري؟','Tell me about '+P[i].name+'. Is it right for my hair?')});break
 case 'goal':answer(i);break
 case 'quiz':luna?.open({ask:t('بدي غيّر لون شعري، ساعديني اختار الدرجة المناسبة','I want to change my hair colour. Help me choose the right shade')});break
 case 'privacy':show('<h2>'+privacy+'</h2>'+t('منحفظ تفاصيل الطلب للتواصل. بموافقتك منسجّل مصدر الزيارة والصفحات والإضافات ومنربطها بطلبك. للحذف تواصلي معنا.','We save order details for follow-up. Optional analytics links referral, page visits and bag activity to your request. Contact us for deletion.')+'<p>'+btn('allow',t('السماح بالتحليلات','Allow analytics'),'chip')+btn('deny',t('إيقاف','Disable'),'chip')+'</p>');break
 case 'allow':case 'deny':localStorage.analytics=k==='allow'?'yes':'no';delete sessionStorage.visit;location.reload();break
 case 'help':show('<h2>'+t('كيف بطلب؟','How do I order?')+'</h2>'+t('ضيفي المنتجات للحقيبة وابعتي طلبك. منراجع التوفر والسعر والشحن وطريقة الدفع معك قبل التأكيد. للاستبدال تواصلي معنا برقم الطلب.','Add items and submit your request. We check availability, delivery and payment before confirmation. Contact us with your reference for exchanges.')+'<p>'+link(wa(),'WhatsApp ↗')+'</p>');break
 case 'inventory':manage();break
 case 'logout':location.reload();break
 case 'refresh':report();break
 case 'edit':edit(v);break
 case 'export':{
 const url=URL.createObjectURL(new Blob([JSON.stringify(records)],{type:'application/json'})),el=document.createElement('a')
 el.href=url;el.download='crm.json';el.click();URL.revokeObjectURL(url);break}
 }
})
let records
function manage(){
 modal.dir='ltr'
 show('<h2>Inventory</h2><form><select id="sku">'+P.map((p,i)=>p.options.map(([size],j)=>'<option value="'+i+'-'+j+'">'+p.name+' · '+size+'</option>').join('')).join('')+'</select><label>Override USD · blank uses catalogue<input id="cost" type="number" min="0" step=".01"></label><select id="stock"><option value="unknown">Check availability</option><option value="available">Available</option><option value="out">Sold out</option></select><button class="primary">Publish change</button><output></output></form>')
 const sku=$('#sku')
 sku.onchange=()=>{
 const row=inventory[sku.value]
 $('#cost').value=row?.price.slice(1)||''
 $('#stock').value=row?.stock||'unknown'
 $('dialog output').textContent=''
 }
 sku.onchange()
 $('dialog form').onsubmit=async e=>{
 e.preventDefault()
 const data={action:'publish',sku:sku.value,price:$('#cost').value,stock:$('#stock').value}
 try{await api(data);inventory[data.sku]={...data,price:data.price?'$'+data.price:''};$('dialog output').textContent='Saved'}
 catch{$('dialog output').textContent='Could not publish'}
 }
}
function login(){
 main.dir='ltr'
 main.innerHTML='<div class="wrap login"><form id="login"><span class="orb"></span><h1>Morfose CRM</h1><input required type="password" placeholder="Admin password"><button class="primary">Sign in</button><output></output></form></div>'
 $('#login').onsubmit=async e=>{
 e.preventDefault();password=e.target.elements[0].value
 try{await report()}catch(err){password='';$('output').textContent=({'503':'Configure ADMIN_PASSWORD. Deployments require at least 16 characters.','401':'Incorrect password.','429':'Too many attempts. Wait ten minutes.'})[err.message]||'Check the API and database connection.'}
 }
}
const table=(cols,rows)=>`<div class="table"><table><thead><tr>${cols.split('|').map(c=>'<th>'+c+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
function weekly(rows){
 return Array.from({length:7},(_,j)=>{
 const date=new Date(Date.now()-(6-j)*86400000).toISOString().slice(0,10)
 return [date.slice(5),rows.filter(x=>x.created.startsWith(date)).length]
 })
}
function bars(data){
 const max=Math.max(1,...data.map(r=>r[1]))
 return data.map(([key,value])=>`<div class="chart"><span>${esc(key)}</span><meter min="0" max="${max}" value="${value}"></meter>${value}</div>`).join('')
}
async function report(){
 records=await api({action:'report'})
 const {orders:o,visits:v}=records,clients=Object.groupBy(o,x=>x.phone),sources=Object.groupBy(v,x=>x.source)
 const total=rows=>rows.reduce((a,x)=>a+(x.status==='Delivered'?x.amount||0:0),0)
 main.innerHTML=`<div class="wrap"><section><h1>Dashboard</h1><div>${btn('inventory','Inventory','chip')+btn('refresh','Refresh','chip')}${btn('export','Export JSON','chip')}${btn('logout','Sign out','chip')}</div></section>
 Latest 1,000 records per list · UTC · Opt-in visits only
 <div class="grid">${[['Visits',v.length],['New requests',o.filter(x=>x.status==='New').length],['Customers',Object.keys(clients).length],['Delivered USD',total(o).toFixed(2)]].map(([k,n])=>'<div class="stat">'+k+'<h2>'+n+'</h2></div>').join('')}</div>
 <div class="charts"><div><h2>Visits · last 7 days</h2>${bars(weekly(v))}</div><div><h2>Top sources</h2>${bars(Object.entries(sources).map(([k,r])=>[k,r.length]).sort((a,b)=>b[1]-a[1]).slice(0,7))||'No tracked visits yet'}</div></div>
 <h2>Orders</h2><input id="filter" placeholder="Search orders and customers"><div id="orders"></div>
 <h2>Customers</h2>${table('Name|Phone|City|Requests|Last request|Delivered USD',Object.values(clients).map(rows=>[esc(rows[0].name),esc(rows[0].phone),esc(rows[0].city),rows.length,rows[0].created,total(rows)]))}
 <h2>Acquisition</h2>${table('Source|Visits|Views|Bag adds|Sessions with requests|Conversion',Object.entries(sources).map(([s,rows])=>{
 const count=rows.filter(x=>o.some(y=>y.visit===x.id)).length
 return [esc(s),rows.length,...['views','adds'].map(k=>rows.reduce((a,x)=>a+x[k],0)),count,Math.round(count*100/rows.length)+'%']
 }))}
 <h2>Visits</h2>${table('UTC|Source|Campaign|Device|Landing|Last page|Views|Customer',v.map(x=>[x.created,x.source,x.campaign,x.device,x.landing,x.last,x.views,o.find(y=>y.visit===x.id)?.name||'Anonymous'].map(esc)))}</div>`
 $('#filter').oninput=()=>$('#orders').innerHTML=table('Request|UTC|Customer|Phone|Channel|Source|Status|USD',o.filter(x=>norm(JSON.stringify(x)).includes(norm($('#filter').value))).map(x=>[btn('edit:'+x.id,x.id.slice(0,8),'chip'),x.created,esc(x.name),esc(x.phone),x.mode,esc(v.find(y=>y.id===x.visit)?.source||'—'),'<span class="badge b-'+x.status+'">'+x.status+'</span>',x.amount??'—']))
 $('#filter').oninput()
}
function edit(id){
 const x=records.orders.find(x=>x.id===id)
 modal.dir='ltr'
 show(`<h2>${esc(x.name)} · ${esc(x.city)}</h2><bdi>${esc(x.phone)}</bdi>${JSON.parse(x.items).map(i=>`<p>${i.qty} × ${esc(i.name)} ${esc(i.size)} ${esc(i.price)}</p>`).join('')}
 <form><select>${['New','Contacted','Confirmed','Delivered','Cancelled'].map(s=>`<option ${s===x.status?'selected':''}>${s}</option>`).join('')}</select>
 <input type="number" min="0" step=".01" placeholder="Agreed total USD" value="${x.amount??''}"><textarea maxlength="2000" placeholder="Internal notes">${esc(x.note)}</textarea><button class="primary">Save</button><output></output></form>`)
 $('dialog form').onsubmit=async e=>{
 e.preventDefault()
 const s=e.target.querySelector('select'),a=e.target.querySelector('input[type=number]'),n=e.target.querySelector('textarea')
 try{await api({action:'update',id,status:s.value,amount:a.value,note:n.value});await report();modal.close()}catch{$('dialog output').textContent='Save or refresh failed'}
 }
}
if(admin)login()
else if(path==='/')home()
else if(path==='/routine'||path==='/hair-quiz')guide()
else if(main.querySelector('.editorial')){}
else if(/^\/product\/\d+$/.test(path)&&P[path.split('/')[2]]){
 const i=+path.split('/')[2]
 main.innerHTML='<div class="wrap productPage"><p class="crumbs">'+link('/shop',shop)+'<span>/</span>'+link('/shop?cat='+P[i].cat,cats[P[i].cat])+'</p>'+product(i).replace('<h2','<h1').replace('</h2','</h1')+head(cats[P[i].cat],t('منتجات مشابهة','You may also like'))+grid(P.map((_,j)=>j).filter(j=>i!==j&&P[i].cat===P[j].cat&&!P[j].color===!P[i].color).slice(0,4))+'</div>'
}else listing()
if(params.has('focus'))$('.filters input')?.focus()
if(!$('link[rel=canonical]'))document.title=(main.querySelector('h1')?.textContent||routine)+' | Morfose Syria'
if(['/cart','/checkout'].includes(path))basket(path==='/checkout')
if(path==='/assistant')luna?.open({full:true})
if(['/faq','/privacy','/contact','/delivery','/returns'].includes(path))$('[data-act="'+(path==='/privacy'?'privacy':'help')+'"]').click()
if(path==='/catalogue')location.replace(root+'/catalogue.pdf')
// Searchable listbox with the native select retained as form state
function dress(select){
 if(select.hidden||select.closest('.picker'))return
 const box=document.createElement('div')
 box.className='picker'
 select.before(box)
 box.append(select)
 select.hidden=true
 const trigger=document.createElement('button')
 trigger.type='button'
 trigger.setAttribute('aria-haspopup','listbox')
 box.append(trigger)
 const label=o=>`${select.closest('#compare')?'<i style="background:'+P[o.value].color+'"></i>':''}<span>${esc(o.text)}</span>`
 function sync(){trigger.innerHTML=label(select.selectedOptions[0])+'<b>⌄</b>';trigger.setAttribute('aria-expanded','false')}
 sync()
 select.addEventListener('change',sync)
 trigger.onclick=()=>{
 const pop=document.createElement('div')
 pop.className='choices'
 pop.popover='auto'
 const many=select.length>10
 pop.innerHTML=(many?`<input type="search" placeholder="${t('بحث…','Search…')}">`:'')+`<div role="listbox">${Array.from(select.options,(o,i)=>`<button type="button" role="option" data-n="${i}" aria-selected="${o.selected}">${label(o)}</button>`).join('')}</div>`
 box.append(pop)
 const rect=trigger.getBoundingClientRect()
 const below=innerHeight-rect.bottom,above=rect.top
 const width=Math.min(innerWidth-20,Math.max(248,rect.width))
 Object.assign(pop.style,{width:width+'px',maxHeight:Math.min(345,Math.max(below,above)-14)+'px',left:Math.max(10,Math.min(innerWidth-width-10,rect.left))+'px',[below<300&&above>below?'bottom':'top']:((below<300&&above>below?innerHeight-rect.top:rect.bottom)+6)+'px'})
 const options=[...pop.querySelectorAll('button')]
 if(many)pop.firstChild.oninput=e=>options.forEach(b=>b.hidden=!norm(b.textContent).includes(norm(e.target.value)))
 pop.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 select.selectedIndex=Number(b.dataset.n)
 select.dispatchEvent(new Event('change',{bubbles:true}))
 pop.hidePopover();trigger.focus()
 }
 pop.onkeydown=e=>{
 const visible=options.filter(b=>!b.hidden)
 if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();visible[0]?.click()}
 if(['ArrowUp','ArrowDown'].includes(e.key)){
 e.preventDefault()
 visible.at((visible.indexOf(e.target)+(e.key==='ArrowUp'?-1:1))%visible.length)?.focus()
 }
 }
 const dismiss=()=>pop.hidePopover()
 pop.ontoggle=()=>{if(!pop.matches(':popover-open')){pop.remove();sync();window.removeEventListener('resize',dismiss)}}
 window.addEventListener('resize',dismiss)
 pop.showPopover()
 trigger.setAttribute('aria-expanded','true')
 ;(many?pop.firstChild:options[select.selectedIndex]).focus({preventScroll:true})
 }
}
function refreshControls(){
 document.querySelectorAll('select:not([hidden])').forEach(dress)
}
refreshControls()
new MutationObserver(refreshControls).observe(document.body,{subtree:true,childList:true})


function colorRoom(){
 const featured=[117,121,153,157,187,193]
 const labels=t(['أسود','بني','نحاسي','أحمر','ذهبي','أشقر'],['Black','Brown','Copper','Red','Gold','Blonde'])
 const shade=i=>P[i].name.split(' ').at(-1)
 const ids=P.map((p,i)=>i).filter(i=>P[i].color)
 // depth level is the whole number in the shade code; named shades and the S series are "special"
 const level=i=>/^\d+(\.\d+)?$/.test(shade(i))?Math.floor(Number(shade(i))):0
 const groups=[
 ['all',t('الكل','All'),()=>true],['top',t('مختارات','Highlights'),i=>featured.includes(i)],
 ['5','1–5',i=>level(i)>0&&level(i)<6],['6','6',i=>level(i)===6],['7','7',i=>level(i)===7],['8','8',i=>level(i)===8],
 ['9','9–10',i=>level(i)===9||level(i)===10],['11','11–12',i=>level(i)>10],['x',t('خاصة','Special'),i=>!level(i)]
 ]
 const read=(k,d)=>ids.includes(Number(params.get(k)))?Number(params.get(k)):d
 let pair=[read('a',153),read('b',187)],side=Number(params.has('b')),dual=!!side,group='all'
 const dot=i=>`<i style="background-color:${P[i].color}"></i>`
 main.innerHTML=`<div class="room">
 <div class="stage"><div class="lock" dir="ltr"><div class="silk"></div><div class="silk split"></div><input aria-label="${t('اسحبي للمقارنة','Drag to compare')}" type="range" value="50"><span class="divider">↔</span>
 <div class="views">${btn('texture:1',t('الشعر كامل','Full hair'))}${btn('texture:0',t('عن قرب','Close-up'))}</div><div class="locklabel"></div></div>
 <p class="note">${t('الألوان للمعاينة فقط. النتيجة بتختلف حسب لون شعرك الحالي.','Preview only. Your starting color affects the result.')}</p></div>
 <div class="palette"><div class="studioHead"><div><small class="latin">MORFOSE 10 · COLOR STUDIO</small><h1>${t('جرّبي لونك','Try a shade')}</h1></div>
 <div class="modes"><button type="button" data-mode="0">${t('لون واحد','One shade')}</button><button type="button" data-mode="1" id="dual">${t('قارني لونين','Compare two')}</button></div></div>
 <div id="slots"></div>
 <p class="hint">${t('اختاري الخانة، بعدين اضغطي على أي لون. اسحبي الخط على الصورة لتقارني.','Pick a slot, then tap any shade. Drag the line on the photo to compare.')}</p>
 <div class="finder"><label class="search">${icon('search')}<input id="findTone" type="search" placeholder="${t('رقم اللون','Shade code')}" aria-label="${t('ابحثي برقم اللون','Search by shade code')}"></label>
 <div class="chips" id="levels" aria-label="${t('درجة العمق','Depth level')}">${groups.map(([k,l])=>`<button type="button" class="chip" data-group="${k}">${l}</button>`).join('')}</div></div>
 <div class="tones"></div>
 <div class="buy"></div>
 ${btn('quiz',icon('star')+t('محتارة؟ خلّي لونا تختارلك لون','Not sure? Let Luna pick my shade'),'ask')}</div></div>`
 const lock=$('.lock'),range=$('.lock input'),find=$('#findTone'),tones=$('.tones')
 $('.views').onclick=e=>{if(e.target.tagName==='BUTTON')setTexture(e.target.dataset.act==='texture:1')}
 function setTexture(waves){
 lock.classList.toggle('waves',waves)
 document.querySelectorAll('.views button').forEach(el=>el.setAttribute('aria-pressed',(el.dataset.act==='texture:1')===waves))
 }
 setTexture(true)
 range.oninput=()=>lock.style.setProperty('--cut',range.value+'%')
 function paint(){
 const q=norm(find.value)
 const list=(q?ids.filter(i=>norm(shade(i)).includes(q)):ids.filter(groups.find(g=>g[0]===group)[2])).sort((a,b)=>!level(a)-!level(b)||a-b)
 document.querySelectorAll('#levels button').forEach(b=>b.setAttribute('aria-pressed',!q&&b.dataset.group===group))
 tones.innerHTML=list.map(i=>{
 const at=dual?pair.indexOf(i):-1
 return `<button type="button" data-tone="${i}" aria-pressed="${i===pair[side]}" class="${at<0?'':'in'}" title="${esc(P[i].name)}">${dot(i)}<span>${group==='top'&&!q?labels[featured.indexOf(i)]:shade(i)}</span>${at<0?'':'<em>'+(at?'▶':'◀')+'</em>'}</button>`
 }).join('')||`<p>${t('ما لقينا درجة بهالرقم','No shade matches that code')}</p>`
 }
 function refresh(){
 const id=pair[side]
 lock.classList.toggle('dual',dual)
 $('.silk').style.backgroundColor=P[pair[0]].color
 $('.split').style.backgroundColor=P[pair[1]].color
 $('.locklabel').innerHTML=dual?pair.map(i=>`<b>${dot(i)}${shade(i)}</b>`).join(''):`<b>${dot(id)}Morfose 10 · ${shade(id)}</b>`
 $('#slots').innerHTML=dual?pair.map((i,j)=>`<button type="button" class="slot" data-side="${j}" aria-pressed="${side===j}">${dot(i)}<span><small>${t(j?'يمين':'يسار',j?'Right':'Left')}</small><b>${shade(i)}</b></span><em>${side===j?t('عم تختاري','Editing'):t('غيّري','Change')}</em></button>`).join(`<button type="button" class="swap" data-swap aria-label="${t('بدّلي اللونين','Swap the two shades')}">⇄</button>`)
 :`<div class="slot">${dot(id)}<span><small>Morfose 10</small><b>${shade(id)}</b></span>${heart(id)}</div>`
 $('.hint').hidden=!dual
 document.querySelectorAll('.modes button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.mode==='1')===dual))
 $('.buy').innerHTML=dual?pair.map(i=>btn('pick:'+i,dot(i)+t('اطلبي ','Order ')+shade(i),'primary')).join(''):btn('pick:'+id,icon('bag')+t('اطلبي درجة ','Order shade ')+shade(id),'primary')
 history.replaceState(null,'',location.pathname+'?a='+pair[0]+(dual?'&b='+pair[1]:''))
 paint()
 }
 function choose(id){
 pair[side]=id
 lock.classList.remove('sweep');void lock.offsetWidth;lock.classList.add('sweep')
 refresh()
 }
 tones.onclick=e=>{const b=e.target.closest('[data-tone]');if(b)choose(Number(b.dataset.tone))}
 $('#levels').onclick=e=>{const b=e.target.closest('button');if(b){group=b.dataset.group;find.value='';paint();tones.scrollTop=0}}
 find.oninput=()=>{paint();tones.scrollTop=0}
 $('#slots').onclick=e=>{
 if(e.target.closest('[data-swap]')){pair.reverse();side=1-side;refresh();return}
 const b=e.target.closest('[data-side]')
 if(b){side=Number(b.dataset.side);refresh()}
 }
 $('.modes').onclick=e=>{
 const b=e.target.closest('button')
 if(!b||(b.dataset.mode==='1')===dual)return
 if(dual)pair=[pair[side],pair[1-side]]
 else if(pair[1]===pair[0])pair[1]=featured.find(i=>i!==pair[0])
 dual=!dual;side=Number(dual);range.value=50;range.oninput();refresh()
 }
 refresh()
 const current=tones.querySelector('[aria-pressed=true]')
 if(current&&tones.scrollHeight>tones.clientHeight)tones.scrollTop=current.offsetTop-tones.clientHeight/2
}
