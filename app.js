import {mountLuna} from './luna.js'
const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog')
const root=new URL('.',import.meta.url).pathname.slice(0,-1)
// data.json is preloaded by index.html; the inventory overrides are fetched in parallel and applied when they land,
// so first paint only waits for the catalogue (prices fall back to catalogue prices until then)
const catalogue=fetch(root+'/data.json').then(r=>r.json())
let password=''
const api=async b=>{
 const r=await fetch(document.querySelector('meta[name=api]')?.content||'/api',{method:'POST',headers:{'Content-Type':'application/json',Authorization:password?'Bearer '+encodeURIComponent(password):''},body:JSON.stringify(b)})
 if(!r.ok)throw Error(r.status)
 return r.json()
}
const stockReq=api({action:'inventory'}).catch(()=>({}))
const {items:P,pages}=await catalogue
for(const item of P)if(item.img?.startsWith('/'))item.img=root+item.img
const en=/^\/en(\/|$)/.test(location.pathname.slice(root.length)),t=(ar,eng)=>en?eng:ar,pl=(n,one,few)=>n>=3&&n<=10?few:one,base=root+(en?'/en':'')
const path=location.pathname.slice(base.length).replace(/\/$/,'')||'/',params=new URLSearchParams(location.search)
const pro=['/salon/order','/pro'].includes(path),admin=path==='/admin',key=pro?'salon':'cart'
let cart=JSON.parse(localStorage[key]||'{}'),fav=JSON.parse(localStorage.fav||'[]')
document.documentElement.dir=en?'ltr':'rtl'
document.documentElement.lang=en?'en':'ar'
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let visit=localStorage.analytics==='yes'&&!admin?(sessionStorage.visit??=crypto.randomUUID()):null
function track(action){
 if(visit)api({action,visit,path,source:params.get('utm_source')||(document.referrer?new URL(document.referrer).hostname:'Direct'),campaign:params.get('utm_campaign')}).catch(()=>{})
}
const inventory={}
let repaintRoom=null
for(const p of P)if(!p.options.length)p.options.push(['—','—',''])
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
const shop=t('المتجر','Shop'),studio=t('استوديو الألوان','Colour studio'),routine=t('روتين شعرك','Hair routine'),salon=t('للصالونات','For salons'),bag=t('حقيبتك','Your bag'),search=t('ابحثي باسم المنتج أو رقم اللون','Search by product or shade code'),favorites=t('المفضلة','Favourites')
const about=t('من نحن','About us')
const nav=[['/',t('الرئيسية','Home')],['/shop',shop],['/colors',studio],['/routine',routine],['/salon/order',salon],['/about',about],['/catalogue.pdf',t('الكتالوج','Catalogue')]].map(([href,l])=>link(href,l,href===path?'active':'')).join('')
const wa=(msg='')=>'https://wa.me/963955756123?text='+encodeURIComponent(msg)
const pdf=n=>link('/catalogue.pdf#page='+n,icon('book')+t(' الكتالوج · ص ',' Catalogue · p. ')+n)
// Vector brand mark (same artwork as public/logo.svg), inlined so it is crisp and needs no request; id keeps textPath refs unique
const logo=(id,light)=>`<svg class="mark" viewBox="4 14 332 82" role="img" aria-label="Morfose · Hair Care Series"><defs><path id="${id}" d="M16 55A29 29 0 0 1 45 26H295A29 29 0 0 1 324 55A29 29 0 0 1 295 84H45A29 29 0 0 1 16 55Z"/></defs><text fill="${light?'#ffc8de':'#1d1a1f'}" font-family="Arial,Helvetica,sans-serif" font-size="7.2" font-weight="700" letter-spacing=".6"><textPath href="#${id}" textLength="676" lengthAdjust="spacing">${'HAIR CARE SERIES • '.repeat(6)}</textPath></text><rect x="20" y="30" width="300" height="50" rx="25" fill="#0d0b0e"${light?' stroke="#ffffff59" stroke-width="1.5"':''}/><rect x="22.5" y="32.5" width="295" height="45" rx="22.5" fill="none" stroke="#fff" stroke-opacity=".16"/><g fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M59 68V42l12 18 12-18v26"/><ellipse cx="104" cy="55" rx="12" ry="13"/><path d="M125 68V42h13a7.5 7 0 0 1 0 14h-13m11 0 12 12"/><path d="M181 42h-20v26m0-13h17"/><ellipse cx="203" cy="55" rx="12" ry="13"/><path d="M246 46.5c-2-3-5.5-4.5-10-4.5-6 0-10 3-10 7 0 9 21 4.5 21 12.5 0 4.5-4.5 6.5-10.5 6.5-5 0-9-2-11-5.5"/><path d="M279 42h-22v26h22m-22-13h18"/></g><path d="M283 41h5m-2.5 0v6m4.5 0v-6l2.5 3.5 2.5-3.5v6" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`
main.id='main';main.tabIndex=-1
function header(){
 $('header').innerHTML=`<a class="skip" href="#main">${t('تخطّي إلى المحتوى','Skip to content')}</a><div class="banner">${link('/catalogue.pdf',icon('book')+t('اكتشفي كتالوج مورفوس 2026','Discover the 2026 Morfose catalogue')+'  ·  '+pages+t(' صفحة',' pages')+' '+icon('arrow'))}</div>
 <div class="bar">${btn('menu',icon('menu'),'mobile',t('القائمة','Menu'))}${link('/',logo('ringHead'),'logo')}<nav>${nav}</nav>
 <div class="tools"><a class="lang" href="${root}${en?'':'/en'}${esc(path+location.search)}">${icon('globe')} ${t('EN','عربي')}</a>
 ${btn('search',icon('search'),'',search)}${btn('fav',icon('heart'),'wide',favorites)}${btn('bag',icon('bag')+'<b>'+Object.values(cart).reduce((a,b)=>a+b,0)+'</b>','basket',bag)}</div></div>`
}
header()
const privacy=t('الخصوصية','Privacy')
const cats=t(['العناية بالشعر','صبغات الشعر','تصفيف الشعر','العناية بالرجال','العناية الشخصية'],['Hair care','Hair colour','Styling','Men’s care','Personal care'])
const shadeCount=P.filter(p=>p.color).length
$('footer').innerHTML=`<div class="trust">${[['bag',t('منتجات من كتالوج مورفوس','From the Morfose catalogue'),(P.length-shadeCount)+t(' منتج و',' products & ')+shadeCount+t(' درجة لون',' shades')],['chat',t('تأكيد على واتساب','Confirmed on WhatsApp'),t('السعر والتوفر قبل التوصيل','Price and stock before delivery')],['star',t('نصيحة من لونا','Advice from Luna'),t('اختيار اللون والروتين','Shade and routine picks')],['palette',t('أسعار للصالونات','Salon pricing'),t('قائمة طلب وعرض سعر','Order list and quote')]].map(([ic,b,s])=>`<div>${icon(ic)}<span><b>${b}</b><small>${s}</small></span></div>`).join('')}</div>
 <div class="foot"><div class="footBrand">${link('/',logo('ringFoot',true),'footLogo')}<p>${t('عناية وصبغات وتصفيف من مورفوس للبيت والصالون. اطلبي من الموقع، ورح يؤكّد لك فريقنا السعر والتوفر على واتساب قبل التوصيل.','Morfose hair care, colour and styling for home and salon. Order on the site and we’ll confirm price and availability on WhatsApp before delivery.')}</p>
 <div>${link(wa(),icon('chat')+'<bdi>+963 955 756 123</bdi>','wa')}${admin?'':btn('chat',icon('star')+t('اسألي لونا','Ask Luna'),'ask')}</div></div>
 <div><h3>${shop}</h3>${cats.map((c,i)=>link('/shop?cat='+i,c)).join('')}</div>
 <div><h3>${t('اكتشفي','Discover')}</h3>${link('/colors',studio)}${link('/routine',routine)}${link('/salon/order',salon)}${link('/blog',t('المدوّنة','Journal'))}${link('/catalogue.pdf',t('الكتالوج <bdi>PDF</bdi>','Catalogue PDF'))}</div>
 <div><h3>${t('مساعدة','Help')}</h3>${link('/about',about)}${btn('help',t('كيف أطلب؟','How to order'))}${btn('help',t('التوصيل والاستبدال','Delivery & exchanges'))}${btn('privacy',privacy)}</div></div>
 <div class="footEnd"><span dir="auto">© ${new Date().getFullYear()} <bdi>Morfose Syria</bdi></span><span>${t('الأسعار إرشادية، ونؤكّدها معك عند الطلب.','Prices are indicative and confirmed when you order.')}</span></div>`
const types=[['shampoo','شامبو'],['mask','ماسك'],['conditioner','بلسم'],['serum','سيروم'],['spray','بخاخ'],['wax','واكس'],['mousse','موس'],['perfume','عطر'],['cream','كريم'],['milk','ميلك'],['keratin','كيراتين'],['argan','أرغان'],['collagen','كولاجين'],['biotin','بيوتين'],['honey','عسل']]
const norm=s=>s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/[٠-٩]/g,n=>'٠١٢٣٤٥٦٧٨٩'.indexOf(n)).trim()
function match(p,q){
 const text=norm([p.name,cats[p.cat],...types.filter(([x])=>p.name.toLowerCase().includes(x)).map(x=>x[1])].join(' '))
 return norm(q).split(/\s+/).every(s=>text.includes(s))
}
const art=(i,lazy=true)=>P[i].color?`<span class="swatch" style="--c:${P[i].color}"><b dir="ltr">${P[i].name.split(' ').at(-1)}</b></span>`:`<img ${lazy?'loading="lazy" ':''}decoding="async" src="${P[i].img}" alt="${esc(P[i].name)}">`
const price=p=>p.options[0]?.[2]||t('عند الطلب','On request')
const heart=i=>btn('like:'+i,icon('heart'),fav.includes(i)?'liked':'',favorites)
const grid=ids=>ids.length?`<div class="grid">${ids.map(i=>`<article data-c="${P[i].cat}">${heart(i)}${link('/product/'+i,`<div class="art">${art(i)}</div><small>${cats[P[i].cat]}</small><strong dir="ltr">${P[i].name}</strong>`)}<section><bdi data-price="${i}">${price(P[i])}</bdi>${btn('pick:'+i,icon('plus'),'plus',t('إضافة','Add'))}</section></article>`).join('')}</div>`:`<p class="none">${t('ما لقينا نتائج. جرّبي اسماً أقصر أو اسألي لونا.','No matches found. Try a shorter name or ask Luna.')}</p>`
function campaign(){
 const campaigns=[
 ['hero','#fbcfd4',t('مورفوس سوريا','Morfose Syria'),t('شعرك، <em>حكايتك.</em>','Your hair, <em>your story.</em>'),t('من أول غسلة لآخر لمسة، خلّينا نلاقي العناية اللي بتشبهك.','From the first wash to the final touch, find the care that’s truly yours.'),'/shop',t('تسوّقي الآن','Shop now'),20],
 ['copper','#facba9',studio,t('شو <em>لونك الجاي؟</em>','Your next <em>shade.</em>'),t(`جرّبي لونين جنب بعض، وخلّي لونا تساعدك تختاري من ${shadeCount} درجة.`,`Compare two shades side by side, or let Luna narrow down all ${shadeCount}.`),'/colors',t('جرّبي الألوان','Explore the shades'),153],
 ['curls','#dfcbe9',routine,t('كل خصلة <em>إلها شخصيتها.</em>','Every strand has <em>its own character.</em>'),t('احكيلنا عن شعرك، ورح نرتّب سوا خطوات العناية.','Tell us how your hair feels and we’ll build your routine together.'),'/routine',routine,9]
 ]
 const hero=$('.hero')
 hero.classList.add('campaign')
 let first=true,timer,current=0,paused=matchMedia('(prefers-reduced-motion:reduce)').matches,start
 hero.innerHTML=`<div class="story"></div><div class="controls" dir="ltr">${campaigns.map(([image,,title],i)=>`<button aria-label="${title}" data-index="${i}"><img src="${root}/${image}-t.webp" width="96" height="96" alt="" decoding="async"></button>`).join('')}<button class="pause"></button></div>`
 const pause=$('.pause')
 function paint(i){
 clearInterval(timer);timer=setInterval(advance,5500)
 current=(i+3)%3
 const [image,bg,tag,headline,body,href,cta,spot]=campaigns[current],p=P[spot]
 hero.style.setProperty('--bg',bg)
 hero.dataset.slide=current
 hero.classList.toggle('paused',paused)
 $('.story').innerHTML=`${photo(image,{cls:'model',sizes:'min(96vw,1500px)',lazy:false,high:first,phone:true})}<div class="copy"><label>${icon('star')} ${tag}</label><h1>${headline}</h1><p>${body}</p><section>${link(href,cta+icon('arrow'),'primary')}${btn('chat',icon('star')+t('اسألي لونا','Ask Luna'),'outline')}</section></div>
 ${link(p.color?'/colors?a='+spot:'/product/'+spot,`<span class="art">${art(spot,false)}</span><span><small>${t('من اختياراتنا','Our pick')}</small><b dir="ltr">${p.name}</b><bdi data-price="${spot}">${price(p)}</bdi></span>`,'spot')}<i class="tick"></i>`
 first=false
 // warm the next slide once this one is in, so autoplay never shows an empty frame on a slow line
 const img=$('.story .model'),next=()=>{if(!paused&&!navigator.connection?.saveData){const d=document.createElement('div');d.innerHTML=photo(campaigns[(current+1)%3][0],{cls:'model',sizes:'min(96vw,1500px)',lazy:false,phone:true});d.querySelector('img').decode?.().catch(()=>{})}}
 if(img.complete)setTimeout(next,1200);else img.addEventListener('load',()=>setTimeout(next,1200),{once:true})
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
// Responsive WebP photo. phone:true swaps in the 1.2:1 phone crop under 760px (hero only)
const photo=(n,{cls='',sizes='100vw',lazy=true,high=false,phone=false}={})=>`<picture>${phone?`<source media="(max-width:760px)" srcset="${root}/${n}-m.webp" width="760" height="633">`:''}<img class="${cls}" src="${root}/${n}-1200.webp" srcset="${[800,1200,1600].map(w=>`${root}/${n}-${w}.webp ${w}w`).join(',')}" sizes="${sizes}" width="1600" height="640" alt="" decoding="async"${lazy?' loading="lazy"':''}${high?' fetchpriority="high"':''}></picture>`
const head=(eyebrow,title,href,more)=>`<section class="head"><div><small>${eyebrow}</small><h2>${title}</h2></div>${href?link(href,more+icon('arrow'),'more'):''}</section>`
function home(){
 const sections=[[17,0],[64,1],[82,2],[96,3],[104,4],[23,'serum']]
 const count=c=>P.filter(p=>c==='serum'?match(p,'serum'):!p.color&&p.cat===c).length
 const shades=P.filter(p=>p.color).length,goods=P.length-shades
 const fact=(tag,ic,value,label)=>`<${tag}><span>${icon(ic)}</span><b>${value}</b><small>${label}</small></${tag.split(' ')[0]}>`
 main.innerHTML=`<div class="hero"></div><div class="wrap home">
 <div class="facts">${fact('a href="'+base+'/shop"','bag',goods,t('منتج عناية وتصفيف','care and styling products'))}${fact('a href="'+base+'/colors"','palette',shades,t('درجة لون من <bdi>Morfose 10</bdi>','Morfose 10 colour shades'))}${fact('button type="button" data-act="chat"','star',t('لونا','Luna'),t('بتحلّل صورة شعرك وبتنصحك','reads your hair photo and advises'))}${fact('a href="'+wa()+'"','chat',t('واتساب','WhatsApp'),t('رح نأكّد السعر والتوفر قبل التوصيل','we confirm price and stock before delivery'))}</div>
 ${head(t('الأقسام','Collections'),t('تسوّقي حسب الفئة','Shop by category'),'/shop',t('عرض الكل','View all'))}
 <div class="categories">${sections.map(([i,c])=>link('/shop?'+(c==='serum'?'q=serum':'cat='+c),`<div>${art(i)}</div><b>${cats[c]||t('سيروم الشعر','Hair serums')}</b><small>${count(c)} ${en?'products':pl(count(c),'منتج','منتجات')}</small>`)).join('')}</div>
 ${head(t('مختارات','Editor’s edit'),t('اختيارات مورفوس','Morfose picks'),'/shop',shop)}${grid([20,7,26,81,23,15,3,75])}
 <div class="bento">${link('/colors',`<div><small class="latin">MORFOSE 10 · COLOUR STUDIO</small><h2>${t(shades+' درجة لون، جرّبيها قبل ما تختاري','Try '+shades+' shades before you choose')}</h2><p>${t('قارني درجتين جنب بعض وشوفي الفرق عن قرب.','Compare two shades side by side, up close.')}</p><span class="primary">${t('افتحي استوديو الألوان','Open the colour studio')}${icon('arrow')}</span></div><div class="orbs">${[117,121,153,157,187,193].map((i,n)=>`<i style="--c:${P[i].color};--n:${n}"></i>`).join('')}</div>`,'studioCard')}
 <div class="lunaCard"><span class="orb"></span><h2>${t('لونا، خبيرة شعرك','Luna, your hair expert')}</h2><p>${t('ابعتيلها صورة شعرك أو احكيلها شو بدك، وبتختارلك اللون والروتين المناسب.','Send a photo or tell her what you want, and she’ll suggest the right shade and routine.')}</p>${btn('chat',icon('star')+t('ابدئي المحادثة','Start chatting'),'primary')}</div></div>
 ${head(t('نصائح','Tips'),t('من مدوّنتنا','From the journal'),'/blog',t('كل المقالات','All articles'))}
 <div class="stories">${[['choosing-a-shade','copper',t('كيف تختاري بين درجتين؟','Choosing between two shades')],['building-a-routine','curls',t('روتين بسيط لشعرك','A simple wash-day routine')],['salon-order','hero',t('جهّزي طلب الصالون','Preparing a salon order')]].map(([slug,img,title])=>link('/blog/'+slug,photo(img,{sizes:'(max-width:760px) 118px, 31vw'})+'<h2>'+title+'</h2><span>'+t('اقرئي المقال','Read article')+icon('arrow')+'</span>')).join('')}</div></div>`
 campaign()
}
function show(html){
 modal.innerHTML=btn('close','×','close',t('إغلاق','Close'))+html
 modal.showModal();modal.scrollTop=0
}
function stockLabel(i,j){
 return ({available:t('متوفر','Available'),out:t('نفد','Sold out')})[inventory[i+'-'+j]?.stock]||t('التوفر عند التأكيد','Confirmed on order')
}
function product(i){
 const p=P[i]
 return `<div class="detail" data-i="${i}"><div class="art" data-c="${p.cat}">${art(i,false)}</div><div class="info"><small>${cats[p.cat]}</small><h2 dir="ltr">${p.name}</h2>
 <div class="tags">${pdf(p.page)}<span class="s-${inventory[i+'-0']?.stock||'unknown'}">${stockLabel(i,0)}</span></div>
 ${p.cat===1?'<p class="note">'+t('الألوان تقريبية. استشيري مختصة قبل الصبغ أو التفتيح.','Colours are approximate. Consult a colourist before colouring or lightening.')+'</p>':''}
 <select id="variant" aria-label="${t('الحجم','Size')}">${p.options.length?p.options.map(([size,box,cost],j)=>`<option value="${j}">${size} · ${cost||price(p)} · ${stockLabel(i,j)}${pro&&box!=='—'?' · '+box+t(' بالكرتونة',' per case'):''}</option>`).join(''):'<option value="0">'+price(p)+'</option>'}</select>
 <p class="note">${t('الأسعار إرشادية، ورح نأكّد السعر والتوفر معك قبل التوصيل.','Indicative price. We’ll confirm price and availability with you before delivery.')}</p>
 <div class="cta">${btn('add:'+i,icon('bag')+t('أضيفي للحقيبة','Add to bag'),'primary')}${heart(i)}</div>
 <div class="alt">${link(wa(p.name),icon('chat')+t('اطلبي على واتساب','Order on WhatsApp'),'wa')}${admin?'':btn('ask:'+i,icon('star')+t('اسألي لونا عنه','Ask Luna about it'),'ask')}</div></div></div>`
}
function listing(){
 if(['/colors','/color-studio'].includes(path))return colorRoom()
 main.innerHTML=`<div class="wrap"><div class="pageHead"><small class="latin">MORFOSE SYRIA</small><h1>${pro?salon:shop}</h1>
 <p>${pro?t('اختاري الكميات واطلبي عرض سعر. قائمتك محفوظة على هذا الجهاز.','Choose quantities to request a quote. Your list is saved on this device.'):t('كل منتجات مورفوس للعناية والصبغ والتصفيف في مكان واحد.','Every Morfose care, colour and styling product in one place.')}</p></div>
 <section class="filters"><label class="search">${icon('search')}<input type="search" placeholder="${search}" aria-label="${search}"></label><select hidden aria-label="${t('الفئة','Category')}"><option value="">${t('كل الفئات','All categories')}</option>${cats.map((c,i)=>`<option value="${i}">${c}</option>`).join('')}</select></section>
 <div class="chips" id="cats">${[t('الكل','All'),...cats].map((c,n)=>`<button type="button" class="chip" data-cat="${n?n-1:''}">${c}</button>`).join('')}</div>
 <p id="count"></p><div id="results"></div></div>`
 const input=$('.filters input'),sel=$('.filters select')
 const [,route,slug,type]=path.split('/')
 input.value=params.get('q')||((route==='collections'?slug:type)||'').replaceAll('-',' ')
 sel.value=params.get('cat')??(['haircare','hair-color','styling','men','personal-care'].indexOf(slug)<0?'':['haircare','hair-color','styling','men','personal-care'].indexOf(slug))
 function refresh(){
 const ids=P.map((_,i)=>i).filter(i=>(!sel.value||P[i].cat==sel.value)&&match(P[i],input.value))
 $('#count').textContent=ids.length+' '+(en?(ids.length===1?'result':'results'):pl(ids.length,'نتيجة','نتائج'))
 document.querySelectorAll('#cats button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===sel.value))
 $('#results').innerHTML=pro&&ids.length?`<div class="rows">${ids.map(i=>`<section class="row">${art(i)}<span><bdi>${P[i].name}</bdi><small>${P[i].color?t('صبغة من <bdi>Morfose 10</bdi>','Morfose 10 colour'):P[i].options.map(o=>o[0]).filter(x=>x!=='—').join(' · ')||cats[P[i].cat]}</small></span>${btn('pick:'+i,icon('plus'),'plus',t('إضافة','Add'))}</section>`).join('')}</div>`:grid(ids)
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
 return `<section class="row">${art(i)}<span><bdi>${p.name}</bdi><small>${r?.[2]?r[0]+' · '+r[2]:price(p)}</small></span><span class="qty">${checkout?'× '+v:btn('minus:'+k,v===1?'×':'−','',t('تقليل الكمية','Decrease quantity'))+'<b>'+v+'</b>'+btn('more:'+k,'+','',t('زيادة الكمية','Increase quantity'))}</span></section>`
 }).join('')
 const title=checkout?t('تفاصيل الطلب','Order details'):added?t('تمت الإضافة للحقيبة ✓','Added to bag ✓'):pro?salon:bag
 if(!list)return show(`<div class="empty">${icon('bag')}<h2>${t('حقيبتك فاضية','Your bag is empty')}</h2>${link(pro?'/salon/order':'/shop',shop,'primary')}</div>`)
 const total=pro||unknown?t('السعر عند التأكيد','Price on confirmation'):t('الإجمالي التقديري ','Estimated total ')+'<bdi>$'+sum.toFixed(2)+'</bdi>'
 const summary=`<div class="cartLines">${list}</div><strong>${total}</strong>`
 show(`<div class="orderFlow"><small>${checkout?'02':'01'} / 02</small><h2>${title}</h2>
 ${checkout?`<details><summary>${t('مراجعة المنتجات','Review items')} · ${total}</summary>${summary}</details>
 <form id="checkout">
 <label>${t('الاسم أو الصالون','Name or salon')}<input required maxlength="100" autocomplete="name" name="customer"></label>
 <label>${t('رقم واتساب','WhatsApp number')}<input dir="ltr" required name="phone" autocomplete="tel" type="tel" placeholder="+963…" pattern="[+]?[0-9 ]{8,20}"></label>
 <label>${t('المدينة','City')}<input required maxlength="100" autocomplete="address-level2" name="city"></label>
 <label><input type="checkbox" required> ${t('أوافق على حفظ بياناتي للتواصل وتأكيد السعر والتوصيل.','I agree to my details being saved to confirm price and delivery.')}</label>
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
 const ref=id.slice(0,8).toUpperCase()
 show(`<div class="done"><span class="orb"></span><h2>${t('وصلنا طلبك','Request received')}</h2><b dir="ltr">#${ref}</b><p>${t('رح يتواصل معك فريقنا على واتساب لتأكيد السعر والتوفر.','Our team will message you on WhatsApp to confirm price and availability.')}</p>${link(wa('#'+ref+'\n'+items.map(([i,o,v])=>P[i].name+' '+(P[i].options[o]?.[0]||'')+' × '+v).join('\n')),icon('chat')+t('تابعي على واتساب','Continue on WhatsApp'),'primary')}</div>`)
 }catch(err){f.querySelector('button').disabled=false;f.querySelector('output').textContent=err.message==='409'?t('أحد المنتجات نفد، راجعي الحقيبة.','An item has sold out. Please review your bag.'):t('تعذّر إرسال الطلب. راجعي بياناتك وحاولي مرة ثانية.','We couldn’t send your request. Please check your details and try again.')}
 }
}
const goals=t(['ترطيب','لمعان','شعر تالف','تثبيت'],['Moisture','Shine','Damage','Styling'])
function guide(){
 main.innerHTML=`<div class="wrap guide"><div class="intro">${photo('curls',{sizes:'(max-width:760px) 94vw, 46vw',lazy:false})}<div><small class="latin">MORFOSE ROUTINE</small><h1>${routine}</h1><p>${t('اختاري هدفك وشوفي خطوات العناية المناسبة لشعرك.','Choose a goal and see the care steps that suit your hair.')}</p>${btn('chat',icon('star')+t('اسألي لونا','Ask Luna'),'primary')}</div></div><div class="goals">${goals.map((x,i)=>btn('goal:'+i,x,'chip')).join('')}</div><div id="answer"></div></div>`
 answer(0)
}
function answer(i){
 const ids=[[2,6,9],[1,5,8],[0,4,7],[81,75,82]][i]
 document.querySelectorAll('.goals button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
 const titles=t(['ترطيب الشعر الجاف','لمعة للشعر الباهت','عناية بالأطراف المتعبة','اختاري منتج التصفيف'],['Moisture for dry hair','Shine for dull hair','Care for damaged ends','Pick a styling product'])
 $('#answer').innerHTML=`<h2>${titles[i]}</h2><p>${i===3?t('قارني بين الموس والبخاخ واختاري حسب التسريحة.','Compare mousse and spray for the finish you want.'):t('ابدئي بالشامبو، واختاري البلسم أو الماسك حسب حاجتك. راجعي تعليمات العبوة.','Start with shampoo, then add a conditioner or mask as needed. Follow the directions on the pack.')}</p>${grid(ids)}`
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
 case 'menu':show('<div class="menuLogo">'+logo('ringMenu')+'</div><nav>'+nav+link('/blog',t('المدوّنة','Journal'))+btn('fav',favorites)+'</nav>');break
 case 'search':location.href=base+'/shop?focus=1';break
 
 case 'like':fav=fav.includes(i)?fav.filter(x=>x!==i):[...fav,i];localStorage.fav=JSON.stringify(fav);document.querySelectorAll('[data-act="like:'+i+'"]').forEach(x=>x.classList.toggle('liked',fav.includes(i)));break
 case 'fav':show('<h2>'+favorites+'</h2>'+(fav.length?grid(fav):'<p class="none">'+t('لسا ما حفظتي أي منتج. اضغطي على القلب بجانب أي منتج لتحفظيه هون.','No favourites yet. Tap the heart on any product to save it here.')+'</p>'));break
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
 case 'ask':if(modal.open)modal.close();luna?.open({ask:t('احكيلي عن '+P[i].name+'. هل بيناسب شعري؟','Tell me about '+P[i].name+'. Is it right for my hair?')});break
 case 'goal':answer(i);break
 case 'quiz':luna?.open({ask:t('بدي غيّر لون شعري، ساعديني اختار الدرجة المناسبة','I want to change my hair colour. Help me choose the right shade')});break
 case 'privacy':show('<h2>'+privacy+'</h2>'+'<p>'+t('نحفظ تفاصيل طلبك للتواصل معك وتأكيده. وإذا سمحتِ بالتحليلات، نسجّل مصدر زيارتك والصفحات التي تتصفحينها وما تضيفينه إلى الحقيبة، ونربطه بطلبك.','We save your order details to follow up and confirm your request. If you allow analytics, we record your referral source, page visits and bag activity and link them to your request.')+'</p><p>'+t('محادثات لونا تُحفظ كنص فقط (لا نحفظ أي صور) حتى 180 يوماً لتحسين الخدمة. للحذف، تواصلي معنا.','Luna conversations are saved as text only (never photos) for up to 180 days to improve our service. Contact us to have your data deleted.')+'</p><p>'+btn('allow',t('السماح بالتحليلات','Allow analytics'),'chip')+btn('deny',t('إيقاف التحليلات','Turn off analytics'),'chip')+'</p>');break
 case 'allow':case 'deny':localStorage.analytics=k==='allow'?'yes':'no';delete sessionStorage.visit;location.reload();break
 case 'help':show('<h2>'+t('الطلب والتوصيل والاستبدال','Ordering, delivery & exchanges')+'</h2><p>'+t('أضيفي المنتجات إلى الحقيبة وأرسلي طلبك. نراجع معك التوفر والسعر والتوصيل وطريقة الدفع قبل التأكيد. وللاستبدال، تواصلي معنا مع ذكر رقم الطلب.','Add items to your bag and send your request. We confirm availability, price, delivery and payment with you before the order is final. For exchanges, contact us with your order reference.')+'</p><p>'+link(wa(),'WhatsApp ↗')+'</p>');break
 }
})
if(admin){
 const {mountAdmin}=await import(root+'/admin.js')
 await mountAdmin({api,setPassword:v=>{password=v},t,en,esc,root,base,P,main,wa,norm})
}
else if(path==='/')home()
else if(path==='/routine'||path==='/hair-quiz')guide()
else if(main.querySelector('.editorial,.notfound')){}
else if(/^\/product\/\d+$/.test(path)&&P[path.split('/')[2]]){
 const i=+path.split('/')[2]
 main.innerHTML='<div class="wrap productPage"><p class="crumbs">'+link('/shop',shop)+'<span>/</span>'+link('/shop?cat='+P[i].cat,cats[P[i].cat])+'</p>'+product(i).replace('<h2','<h1').replace('</h2','</h1')+head(cats[P[i].cat],t('منتجات مشابهة','You may also like'))+grid(P.map((_,j)=>j).filter(j=>i!==j&&P[i].cat===P[j].cat&&!P[j].color===!P[i].color).slice(0,4))+'</div>'
}else listing()
if(params.has('focus'))$('.filters input')?.focus()
if(!$('link[rel=canonical]'))document.title=(main.querySelector('h1')?.textContent||routine)+' | '+t('مورفوس سوريا','Morfose Syria')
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
 document.querySelectorAll('select:not([hidden]):not(.crm *)').forEach(dress)
}
refreshControls()
new MutationObserver(refreshControls).observe(document.body,{subtree:true,childList:true})

// Motion: the only hover movement is a calm 3D turn of the product bottle itself (cards never move).
// One delegated listener, transform on a single <img>, rAF-throttled; desktop fine pointers only, never with reduced motion.
const liftOK=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
let liftArt=null,liftImg=null,liftBox=null,liftXY=null,liftFrame=0
function settle(){
 if(!liftImg)return
 const art=liftArt,img=liftImg
 art.classList.remove('lifting');img.style.transform=''
 img.addEventListener('transitionend',()=>{if(!art.classList.contains('lifting'))img.style.willChange=''},{once:true})
 liftArt=liftImg=liftBox=null
}
document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||!liftOK.matches)return
 const card=e.target.closest?.('article,.detail>.art')
 const art=card?.matches('article')?card.querySelector('.art'):card
 const img=art?.querySelector(':scope>img')
 if(img!==liftImg){settle();if(!img)return;liftArt=art;liftImg=img;liftBox=art.getBoundingClientRect();img.style.willChange='transform';art.classList.add('lifting')}
 liftXY=[e.clientX,e.clientY]
 liftFrame||=requestAnimationFrame(()=>{
  liftFrame=0
  if(!liftImg)return
  const {left,top,width,height}=liftBox,x=Math.min(1,Math.max(0,(liftXY[0]-left)/width))-.5,y=Math.min(1,Math.max(0,(liftXY[1]-top)/height))-.5
  liftImg.style.transform=`perspective(800px) rotateY(${(x*14).toFixed(2)}deg) rotateX(${(-y*10).toFixed(2)}deg) scale(1.04)`
 })
},{passive:true})
document.documentElement.addEventListener('pointerleave',settle)
addEventListener('scroll',()=>{if(liftImg)liftBox=liftArt.getBoundingClientRect()},{passive:true})
addEventListener('blur',settle)
const revealSel='.categories>a,main .grid>article,.bento>*,.stories>a,.head,.tones .fam,.about .tilt,.about .band,.about .steps>li,.trust>div,.foot>div'
const reveal=matchMedia('(prefers-reduced-motion:reduce)').matches?null:new IntersectionObserver(list=>{
 for(const {target,isIntersecting} of list)if(isIntersecting){target.classList.add('on');reveal.unobserve(target)}
},{rootMargin:'0px 0px -6% 0px'})
function revealAll(){
 if(!reveal)return
 let n=0,last
 for(const el of document.querySelectorAll(revealSel)){
 if(el.dataset.rv)continue
 if(el.parentElement!==last){n=0;last=el.parentElement}
 el.dataset.rv=1;el.classList.add('rv');el.style.setProperty('--d',Math.min(n++,7)*.06+'s')
 reveal.observe(el)
 }
}
revealAll()
new MutationObserver(revealAll).observe(document.body,{subtree:true,childList:true})
// Inventory overrides arrive after first paint: patch prices and stock in place (no full re-render)
stockReq.then(inv=>{
 if(!inv||!Object.keys(inv).length)return
 Object.assign(inventory,inv)
 P.forEach((p,i)=>p.options.forEach((r,j)=>{r[2]=inventory[i+'-'+j]?.price||r[2]}))
 document.querySelectorAll('[data-price]').forEach(el=>el.textContent=price(P[+el.dataset.price]))
 document.querySelectorAll('.detail[data-i]').forEach(d=>{const html=product(+d.dataset.i);d.outerHTML=d.closest('main')?html.replace('<h2','<h1').replace('</h2','</h1'):html})
 repaintRoom?.()
 if(modal.open&&modal.querySelector('.orderFlow')&&!modal.querySelector('form'))basket()
})
// Language switch keeps the current query (colour studio stores ?a=&b= with replaceState after the header is drawn)
document.addEventListener('click',e=>{const a=e.target.closest('a.lang');if(a)a.href=`${root}${en?'':'/en'}${path}${location.search}`},true)

function colorRoom(){
 const shade=i=>P[i].name.split(' ').at(-1)
 const ids=P.map((p,i)=>i).filter(i=>P[i].color)
 // depth level = whole number of the code; the digits after the dot are the reflects (first = main tone)
 const level=i=>/^\d+(\.\d+)?$/.test(shade(i))?Math.floor(Number(shade(i))):0
 const reflects=i=>level(i)?[...(shade(i).split('.')[1]||'')].map(Number):[]
 const levels={1:['أسود','Black'],3:['بني غامق','Dark brown'],4:['بني متوسط','Medium brown'],5:['بني فاتح','Light brown'],6:['أشقر غامق','Dark blonde'],7:['أشقر متوسط','Medium blonde'],8:['أشقر فاتح','Light blonde'],9:['أشقر فاتح جداً','Very light blonde'],10:['أشقر بلاتيني','Platinum blonde'],11:['أشقر خاص','Special blonde'],12:['أشقر خاص بتفتيح عالي','High-lift blonde']}
 const tones=[['طبيعي','Natural','#8b6b55'],['رمادي','Ash','#8e9097'],['بنفسجي','Violet','#7b4a93'],['ذهبي','Gold','#d6a24a'],['نحاسي','Copper','#c95f2b'],['ماهوغني','Mahogany','#7d2a3a'],['أحمر','Red','#b4202f'],['بني','Brown','#6e4631'],['لؤلؤي','Pearl','#c8b5c6']]
 const mixes={Blue:['أزرق','Blue'],Green:['أخضر','Green'],Grey:['رمادي','Grey'],Lilac:['ليلكي','Lilac'],Neutral:['محايد','Neutral'],Orange:['برتقالي','Orange'],Red:['أحمر','Red'],Yellow:['أصفر','Yellow']}
 const L=n=>t(...levels[n]),T=d=>t(...tones[d])
 const toneLine=i=>{
 const r=reflects(i)
 if(!level(i))return mixes[shade(i)]?t('ميكستون','Mix tone'):t('سلسلة S','S series')
 if(!r.length||r.every(d=>d===0))return T(0)
 const u=[...new Set(r.filter(d=>d<9&&(d||r.length<2)))]
 return (r.length>1&&u.length===1?t('مكثّف ','Intense '):'')+u.map(T).join(' · ')
 }
 const explain=i=>{
 const c=shade(i),n=level(i),r=reflects(i)
 if(mixes[c])return t(`درجة مزج مركّزة (${mixes[c][0]}) لتقوية الانعكاس أو تعديله. استخدميها حسب نصيحة المختص.`,`A concentrated ${mixes[c][1].toLowerCase()} mix tone to boost or correct a reflect. Use as your colourist advises.`)
 if(!n)return t(`من سلسلة S الخاصة ضمن Morfose 10، على عمق ${parseInt(c)}.`,`Part of the special S series in Morfose 10, at depth ${parseInt(c)}.`)
 const u=[...new Set(r.filter(d=>d<9))]
 return t(`الرقم ${n} هو درجة العمق (${L(n)})`,`${n} is the depth (${L(n).toLowerCase()})`)+(r.length?t(`، والانعكاس <bdi dir="ltr">.${r.join('')}</bdi> يعني ${u.map(T).join(' مع ')}${r.length>1&&u.length===1?' بشكل مكثّف':''}.`,`; <bdi dir="ltr">.${r.join('')}</bdi> is the reflect: ${u.map(d=>T(d).toLowerCase()).join(' with ')}${r.length>1&&u.length===1?', intensified':''}.`):t('، بانعكاس طبيعي.',' with a natural reflect.'))
 }
 const text={}
 for(const i of ids){const c=shade(i),n=level(i);text[i]=norm([c,...(levels[n]||[]),...(mixes[c]||[]),...reflects(i).flatMap(d=>tones[d]?.slice(0,2)||[]),n?'':'mix ميكستون'].join(' '))}
 const groups=[
 ['all',t('الكل','All'),'',()=>true],
 ['1','1–4',t('أسود وبني غامق','Black & dark brown'),i=>level(i)>0&&level(i)<5],
 ...[5,6,7,8].map(n=>[n+'',n+'',L(n),i=>level(i)===n]),
 ['9','9–10',t('أشقر فاتح جداً','Very light blonde'),i=>level(i)===9||level(i)===10],
 ['11','11–12',t('أشقر خاص','Special blonde'),i=>level(i)>10],
 ['x','Mix · S',t('ميكستون وسلسلة S','Mix tones & S series'),i=>!level(i)],
 ['fav','♥',favorites,i=>fav.includes(i)]
 ]
 const read=(k,d)=>ids.includes(Number(params.get(k)))?Number(params.get(k)):d
 let pair=[read('a',153),read('b',187)],side=Number(params.has('b')),dual=!!side,group='all',tone=null
 const dot=i=>`<i style="background-color:${P[i].color}"></i>`
 const order=(a,b)=>(level(a)||99)-(level(b)||99)||Number(shade(a).replace(/\D+$/,'').replace(/^\D.*/,'0'))-Number(shade(b).replace(/\D+$/,'').replace(/^\D.*/,'0'))||a-b
 main.innerHTML=`<div class="room">
 <div class="side"><div class="stage"><div class="lock" dir="ltr"><div class="silk"></div><div class="silk split"></div><input aria-label="${t('اسحبي للمقارنة','Drag to compare')}" type="range" value="50"><span class="divider">↔</span>
 <div class="views">${btn('texture:1',t('نظرة كاملة','Full view'))}${btn('texture:0',t('عن قرب','Close-up'))}</div><div class="locklabel"></div></div>
 <div class="quick"></div>
 <p class="note">${icon('palette')}<span>${t('الألوان تقريبية للمعاينة فقط، والنتيجة بتختلف حسب لون شعرك الحالي. استشيري مختصة قبل الصبغ.','Colours are approximate. Your starting colour changes the result, so check with a colourist first.')}</span></p></div>
 <section class="shadeCard"></section></div>
 <div class="palette"><div class="studioHead"><div><small class="latin">MORFOSE 10 · COLOUR STUDIO</small><h1>${t('استوديو الألوان','Colour studio')}</h1><p>${t(`${ids.length} درجة من كتالوج Morfose 10، مرتّبة حسب العمق. اضغطي على أي لون لتشوفيه على الشعر.`,`${ids.length} Morfose 10 shades, grouped by depth. Tap any shade to see it on hair.`)}</p></div>
 <div class="modes"><button type="button" data-mode="0">${t('لون واحد','One shade')}</button><button type="button" data-mode="1">${t('قارني لونين','Compare two')}</button></div></div>
 <div id="slots"></div>
 <div class="finder"><label class="search">${icon('search')}<input id="findTone" type="search" placeholder="${t('رقم اللون أو العائلة: 7.34، نحاسي','Code or family: 7.34, copper')}" aria-label="${t('ابحثي برقم اللون أو العائلة','Search by shade code or family')}"></label></div>
 <div class="chips levels" id="levels" aria-label="${t('درجة العمق','Depth level')}">${groups.map(([k,n,l])=>`<button type="button" class="chip" data-group="${k}"><b dir="ltr">${n}</b>${l?'<span>'+l+'</span>':''}</button>`).join('')}</div>
 <div class="legend"><span>${t('دليل الانعكاس','Reflect guide')}</span>${tones.map(([,,c],d)=>`<button type="button" data-tonef="${d}" aria-pressed="false"><i style="background:${c}"></i><b dir="ltr">.${d}</b>${T(d)}</button>`).join('')}</div>
 <p id="toneCount"></p>
 <div class="tones"></div>
 ${btn('quiz',icon('star')+t('محتارة؟ خلّي لونا تختارلك الدرجة','Not sure? Let Luna pick your shade'),'ask')}</div></div>`
 const room=$('.room'),lock=$('.lock'),range=$('.lock input'),find=$('#findTone'),grid=$('.tones')
 function setTexture(waves){
 lock.classList.toggle('waves',waves)
 room.querySelectorAll('.views button').forEach(el=>el.setAttribute('aria-pressed',(el.dataset.act==='texture:1')===waves))
 }
 setTexture(true)
 range.oninput=()=>lock.style.setProperty('--cut',range.value+'%')
 const tile=i=>{
 const at=dual?pair.indexOf(i):-1
 return `<button type="button" class="tone${at<0?'':' in'}" data-tone="${i}" aria-pressed="${i===pair[side]}" title="${esc(P[i].name)}"><span class="sw" style="--c:${P[i].color}">${at<0?'':'<em>'+'AB'[at]+'</em>'}</span><b dir="ltr">${shade(i)}</b><small>${level(i)?toneLine(i):t(...(mixes[shade(i)]||['سلسلة S','S series']))}</small></button>`
 }
 function paint(){
 const q=norm(find.value).split(/\s+/).filter(Boolean),g=groups.find(x=>x[0]===group)
 const list=ids.filter(i=>g[3](i)&&(tone===null||(tone===0?level(i)&&reflects(i).every(d=>d===0):reflects(i).includes(tone)))&&q.every(w=>text[i].includes(w))).sort(order)
 room.querySelectorAll('#levels button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===group))
 room.querySelectorAll('.legend button').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.tonef)===tone))
 $('#toneCount').innerHTML=`<b>${list.length}</b> ${en?'shades':pl(list.length,'درجة','درجات')}${tone!==null?' · '+t('انعكاس ','reflect ')+'.'+tone+' '+T(tone):''}${q.length||tone!==null||group!=='all'?btn('reset',t('مسح الفلاتر','Clear filters')):''}`
 const sections=group==='all'&&!q.length&&tone===null
 grid.innerHTML=!list.length?`<p class="none">${group==='fav'&&!fav.length?t('لسا ما حفظتي أي درجة. اضغطي على القلب بجانب أي لون.','No saved shades yet. Tap the heart next to any shade.'):t('ما لقينا درجة مطابقة. جرّبي رقماً أقصر مثل 7 أو اسم عائلة مثل ذهبي.','No matching shade. Try a shorter code like 7 or a family like gold.')}</p>`
 :sections?groups.slice(1,-1).map(([k,n,l,f])=>{const s=list.filter(f);return `<section class="fam"><header><b dir="ltr">${n}</b><span>${l}</span><small>${s.length}</small></header><div class="toneGrid">${s.map(tile).join('')}</div></section>`}).join('')
 :`<div class="toneGrid">${list.map(tile).join('')}</div>`
 }
 function refresh(){
 const id=pair[side],p=P[id],n=level(id)
 lock.classList.toggle('dual',dual)
 room.querySelector('.silk').style.backgroundColor=P[pair[0]].color
 room.querySelector('.split').style.backgroundColor=P[pair[1]].color
 room.querySelector('.locklabel').innerHTML=dual?pair.map((i,j)=>`<b>${'AB'[j]} · ${dot(i)}${shade(i)}</b>`).join(''):`<b>${dot(id)}Morfose 10 · ${shade(id)}</b>`
 $('#slots').innerHTML=dual?pair.map((i,j)=>`<button type="button" class="slot" data-side="${j}" aria-pressed="${side===j}"><em>${'AB'[j]}</em>${dot(i)}<span><small>${t(j?'يمين الصورة':'يسار الصورة',j?'Right side':'Left side')}</small><b dir="ltr">${shade(i)}</b></span><mark>${side===j?t('عم تعدّلي هاد','Now editing'):t('اضغطي لتغييره','Tap to change')}</mark></button>`).join(`<button type="button" class="swap" data-swap aria-label="${t('بدّلي اللونين','Swap the two shades')}">⇄</button>`)+`<p class="hint">${t(`اختاري أي لون من القائمة ليتبدّل اللون ${'AB'[side]}. اسحبي الخط على الصورة لتقارني.`,`Tap any shade to replace ${'AB'[side]}. Drag the line on the photo to compare.`)}</p>`:''
 const tags=n?[`<span>${t('العمق','Depth')} <b>${n}</b> · ${L(n)}</span>`,...[...new Set(reflects(id).filter(d=>d<9))].map(d=>`<span><i style="background:${tones[d][2]}"></i><bdi dir="ltr">.${d}</bdi> ${T(d)}</span>`)]:[`<span>${toneLine(id)}</span>`]
 room.querySelector('.shadeCard').innerHTML=`<div class="scTop"><span class="orbit" style="--c:${p.color}"></span><div><small>${dual?t('اللون ','Shade ')+'AB'[side]+' · ':''}Morfose 10</small><h2 dir="ltr">${shade(id)}</h2><div class="scTags">${tags.join('')}</div></div>${heart(id)}</div>
 <p class="expl">${explain(id)}</p>
 <div class="scMeta"><span><small>${t('السعر','Price')}</small><b data-price="${id}">${price(p)}</b></span><span><small>${t('التوفر','Availability')}</small><b>${stockLabel(id,0)}</b></span>${pdf(p.page)}</div><input type="hidden" id="variant" value="0">
 <div class="scCta">${btn('add:'+id,icon('bag')+t('أضيفي للحقيبة','Add to bag'),'primary')}${dual?'':`<button type="button" class="outline" data-compare>${t('قارنيه بلون تاني','Compare with another')}</button>`}${link(wa(t('بدي استفسر عن صبغة ','I’d like to ask about shade ')+p.name),icon('chat')+t('واتساب','WhatsApp'),'wa')}</div>`
 room.querySelector('.quick').innerHTML=`<span>${dot(id)}<b dir="ltr">${shade(id)}</b><small>${n?L(n):toneLine(id)}</small></span>${btn('add:'+id,icon('bag')+t('أضيفي','Add'),'primary')}`
 room.querySelectorAll('.modes button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.mode==='1')===dual))
 history.replaceState(null,'',location.pathname+'?a='+pair[0]+(dual?'&b='+pair[1]:''))
 paint()
 }
 function choose(id){
 pair[side]=id
 lock.classList.remove('sweep');void lock.offsetWidth;lock.classList.add('sweep')
 refresh()
 }
 function compare(on){
 if(on===dual)return
 if(dual)pair=[pair[side],pair[1-side]]
 else if(pair[1]===pair[0])pair[1]=[187,153,121].find(i=>i!==pair[0])
 dual=on;side=Number(dual);range.value=50;range.oninput();refresh()
 }
 room.onclick=e=>{
 const c=s=>e.target.closest(s)
 if(c('[data-tone]'))return choose(Number(c('[data-tone]').dataset.tone))
 if(c('[data-group]')){group=c('[data-group]').dataset.group;return paint()}
 if(c('[data-tonef]')){const d=Number(c('[data-tonef]').dataset.tonef);tone=tone===d?null:d;return paint()}
 if(c('[data-act=reset]')){group='all';tone=null;find.value='';return paint()}
 if(c('.views button'))return setTexture(c('.views button').dataset.act==='texture:1')
 if(c('[data-swap]')){pair.reverse();side=1-side;return refresh()}
 if(c('[data-side]')){side=Number(c('[data-side]').dataset.side);return refresh()}
 if(c('[data-mode]'))return compare(c('[data-mode]').dataset.mode==='1')
 if(c('[data-compare]')){compare(true);$('#slots').scrollIntoView({block:'center',behavior:'smooth'})}
 }
 find.oninput=paint
 repaintRoom=refresh
 refresh()
}
