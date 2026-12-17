// Luna chat panel. Non-modal and persistent: the conversation survives page changes
// (sessionStorage) so a customer can open a product, add it to the bag and keep talking.
const ICONS={
 cam:'M4 8h3l2-3h6l2 3h3v11H4z M12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z',
 send:'M12 20V5 M5 12l7-7 7 7',close:'M6 6l12 12 M18 6 6 18',plus:'M12 5v14 M5 12h14',check:'M5 12.5l4.5 4.5L19 7.5',
 expand:'M9 4H4v5 M15 4h5v5 M9 20H4v-5 M15 20h5v-5',shrink:'M4 9h5V4 M20 9h-5V4 M4 15h5v5 M20 15h-5v5',
 fresh:'M4 12a8 8 0 0 1 14-5.3L20 9 M20 4v5h-5 M20 12a8 8 0 0 1-14 5.3L4 15 M4 20v-5h5',
 palette:'M12 3a9 9 0 1 0 0 18c1.7 0 2-1.2 1.3-2.2-.8-1.2 0-2.8 1.7-2.8H17a4 4 0 0 0 4-4c0-5-4-9-9-9Z M7.5 11.5h.01 M10 7.5h.01 M14.5 7.5h.01',
 drop:'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z',
 spark:'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z M19 16v4 M17 18h4',
 chat:'M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-5A8.5 8.5 0 1 1 21 11.5Z',
 swap:'M7 7h13l-3-3 M17 17H4l3 3',bag:'M4 7h16l1 15H3z M8 9V6a4 4 0 0 1 8 0v3',alert:'M12 3 2 20h20Z M12 10v4 M12 17h.01'
}
const svg=(k,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[k]}"/></svg>`
const ORB='<span class="lu-orb"><i></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8Z"/></svg></span>'

export function mountLuna(c){
 const {P,t,en,base,esc,inventory}=c
 const KEY='luna-chat'
 let S
 try{S=JSON.parse(sessionStorage[KEY])}catch{}
 if(!S||!Array.isArray(S.msgs))S={open:false,full:false,msgs:[],profile:'',teased:false}
 const photos=new Map // full-resolution photos of this page view, keyed by message index
 let busy=false,offline=false,failures=0,attached=null,lastFocus=null
 // Chat logging contract: one anonymous session id per chat (sessionStorage), reset when the chat is cleared
 const sid=()=>sessionStorage['luna-sid']??=crypto.randomUUID()
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 // Never show "online" while the local guide is answering
 function status(){
  const basic=offline||failures>0
  root.dataset.mode=basic?'basic':'ai'
  root.querySelectorAll('.lu-st span').forEach((el,k)=>el.textContent=basic?t('وضع أساسي · بدون ذكاء اصطناعي','Basic mode · AI unavailable'):k?t('خبيرة الشعر والألوان · مورفوس','Hair & colour expert · Morfose'):t('خبيرة شعرك · متصلة','Your hair expert · online'))
 }
 function save(){
  try{sessionStorage[KEY]=JSON.stringify(S)}
  catch{S.msgs.slice(0,-2).forEach(m=>delete m.img);try{sessionStorage[KEY]=JSON.stringify(S)}catch{}}
 }
 const starters=[
  ['palette',t('اختاريلي لون صبغة','Pick my next colour'),t(`من ${P.filter(p=>p.color).length} درجة Morfose 10`,`From ${P.filter(p=>p.color).length} Morfose 10 shades`),t('بدي غيّر لون شعري، ساعديني اختار الدرجة المناسبة','I want to change my hair colour. Help me choose the right shade')],
  ['drop',t('شعري جاف ومتقصّف','Dry, damaged hair'),t('روتين ترطيب وإصلاح','A repair routine'),t('شعري جاف ومتقصّف، شو الروتين المناسب إلي؟','My hair is dry and damaged. What routine do you recommend?')],
  ['spark',t('روتين كامل بـ 15$','Full routine for $15'),t('شامبو، ماسك وسيروم','Shampoo, mask and serum'),t('بدي روتين عناية كامل بحدود 15 دولار','I want a complete care routine for around $15')],
  ['bag',t('عندي صالون','I run a salon'),t('طلبات الجملة والتجهيز','Stocking and wholesale'),t('أنا صاحبة صالون وبدي جهّز طلب منتجات وصبغات','I own a salon and want to prepare an order of products and colour')]
 ]
 const root=document.createElement('div')
 root.id='luna'
 root.innerHTML=`<button type="button" class="lu-fab" data-lu="open" aria-label="${t('افتحي المحادثة مع لونا','Chat with Luna')}">${ORB}<span class="lu-fab-t"><b>${t('اسألي لونا','Ask Luna')}</b><small class="lu-st"><i class="lu-dot"></i><span>${t('خبيرة شعرك · متصلة','Your hair expert · online')}</span></small></span></button>
 <div class="lu-teaser" hidden><button type="button" data-lu="open">${t('صوّريلي شعرك وبقلك شو بيناسبه','Send me a photo of your hair and I’ll tell you what suits it')}</button><button type="button" data-lu="tease" aria-label="${t('إغلاق','Dismiss')}">${svg('close',14)}</button></div>
 <div class="lu-shade" data-lu="close"></div>
 <div class="lu-panel" role="dialog" aria-modal="false" aria-label="${t('لونا، خبيرة الشعر','Luna, hair expert')}">
  <div class="lu-head">${ORB}<div class="lu-id"><b>${t('لونا','Luna')}</b><small class="lu-st"><i class="lu-dot"></i><span>${t('خبيرة الشعر والألوان · مورفوس','Hair & colour expert · Morfose')}</span></small></div>
   <button type="button" data-lu="new" title="${t('محادثة جديدة','New chat')}" aria-label="${t('محادثة جديدة','New chat')}">${svg('fresh',18)}</button>
   <button type="button" data-lu="full" class="lu-wide" title="${t('تكبير','Expand')}" aria-label="${t('تكبير','Expand')}"></button>
   <button type="button" data-lu="close" title="${t('إغلاق','Close')}" aria-label="${t('إغلاق','Close')}">${svg('close',18)}</button></div>
  <div class="lu-body" aria-live="polite"></div>
  <div class="lu-chips"></div>
  <form class="lu-compose" novalidate>
   <div class="lu-attach" hidden><img alt=""><span>${t('الصورة جاهزة. اكتبي سؤالك أو ابعتيها متل ما هي','Photo ready. Add a question or just send it')}</span><button type="button" data-lu="detach" aria-label="${t('حذف الصورة','Remove photo')}">${svg('close',14)}</button></div>
   <div class="lu-bar"><button type="button" class="lu-cam" data-lu="photo" title="${t('صورة لشعرك','Photo of your hair')}" aria-label="${t('أرفقي صورة','Attach a photo')}">${svg('cam')}</button>
    <textarea rows="1" maxlength="1500" placeholder="${t('احكيلي عن شعرك…','Ask about your hair…')}" aria-label="${t('رسالتك','Your message')}"></textarea>
    <button class="lu-send" aria-label="${t('إرسال','Send')}" disabled>${svg('send')}</button></div>
   <input type="file" accept="image/*" hidden>
   <small class="lu-note">${t('لونا مساعدة ذكاء اصطناعي ولا تغني عن الطبيب. نحفظ نص محادثتك فقط (لا نحفظ أي صور) لتحسين خدمتنا ومتابعتك، ويُحذف تلقائياً بعد 180 يوماً. تُحلَّل الصور عبر OpenAI ولا نحتفظ بها. تجنّبي مشاركة معلومات شخصية.','Luna is an AI assistant, not a substitute for a doctor. We save your conversation as text only (never photos) to improve our service and follow up with you, and delete it automatically after 180 days. Photos are analysed through OpenAI and are not stored. Please avoid sharing personal details.')}</small>
  </form>
  <div class="lu-dropzone">${svg('cam',34)}<b>${t('أفلتي الصورة هون','Drop your photo here')}</b></div>
 </div>`
 document.body.append(root)
 const $=s=>root.querySelector(s)
 const body=$('.lu-body'),chips=$('.lu-chips'),form=$('.lu-compose'),input=$('textarea'),file=$('input[type=file]'),sendBtn=$('.lu-send'),attach=$('.lu-attach')
 const mobile=()=>matchMedia('(max-width:760px)').matches
 const shade=p=>p.name.split('·').pop().trim()
 const rich=text=>esc(text).split(/\n+/).filter(l=>l.trim()).map(l=>{
  const bullet=/^\s*[•\-–]\s+/.test(l)
  return `<p dir="auto"${bullet?' class="lu-li"':''}>${l.replace(/^\s*[•\-–]\s+/,'').replace(/\*\*(.+?)\*\*/g,'<b dir="auto">$1</b>')}</p>`
 }).join('')
 // Word-by-word reveal for a fresh reply
 function reveal(el){
  if(reduced.matches)return
  let n=0
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[]
  while(walker.nextNode())nodes.push(walker.currentNode)
  for(const node of nodes){
   const frag=document.createDocumentFragment()
   for(const part of node.textContent.split(/(\s+)/)){
    if(!part)continue
    if(/^\s+$/.test(part)){frag.append(part);continue}
    const w=document.createElement('span')
    w.className='lu-w';w.style.setProperty('--i',Math.min(n++,110));w.textContent=part
    frag.append(w)
   }
   node.replaceWith(frag)
  }
 }
 function card(pick,n){
  const p=P[pick.id]
  if(!p)return ''
  const why=pick.why?`<em dir="auto">${esc(pick.why)}</em>`:''
  if(p.color)return `<div class="lu-card lu-tone" style="--n:${n};--c:${p.color}"><button type="button" class="lu-sw" data-lu="view:${pick.id}" aria-label="${esc(p.name)}"></button>
   <div class="lu-info"><b dir="ltr">${esc(shade(p))}</b><small>Morfose 10</small>${why}</div>
   <div class="lu-acts"><a href="${base}/colors?a=${pick.id}">${t('جرّبيه','Preview')}</a>${inventory[pick.id+'-0']?.stock==='out'?`<button type="button" disabled>${t('نفد','Sold out')}</button>`:`<button type="button" class="${c.count(pick.id+'-0')?'done':''}" data-lu="add:${pick.id}-0">${c.count(pick.id+'-0')?t('بالحقيبة ✓','In bag ✓'):t('اطلبيه','Order')}</button>`}</div></div>`
  const opt=p.options[pick.opt]?pick.opt:0,o=p.options[opt],sku=pick.id+'-'+opt,out=inventory[sku]?.stock==='out',has=c.count(sku)
  return `<div class="lu-card" style="--n:${n}"><button type="button" class="lu-img" data-lu="view:${pick.id}" aria-label="${esc(p.name)}"><img loading="lazy" src="${p.img}" alt=""></button>
   <div class="lu-info"><b dir="ltr">${esc(p.name)}</b><small><bdi>${o[0]==='—'?'':esc(o[0])+' · '}${o[2]||t('السعر عند الطلب','Price on request')}</bdi>${out?' · '+t('نفد','Sold out'):''}</small>${why}</div>
   <button type="button" class="lu-add${has?' done':''}" data-lu="add:${sku}" ${out?'disabled':''} aria-label="${t('أضيفي للحقيبة: ','Add to bag: ')}${esc(p.name)}">${svg(has?'check':'plus')}</button></div>`
 }
 function extras(m){
  const picks=(m.picks||[]).filter(x=>P[x.id])
  let html=picks.length?`<div class="lu-cards">${picks.map(card).join('')}</div>`:''
  const tones=picks.filter(x=>P[x.id].color),goods=picks.filter(x=>!P[x.id].color&&P[x.id].options[x.opt]?.[2])
  if(tones.length>1)html+=`<a class="lu-link" href="${base}/colors?a=${tones[0].id}&b=${tones[1].id}">${svg('swap',16)}${t('قارني الدرجتين جنب بعض','Compare these two shades')}</a>`
  if(goods.length>1){
   // Only sum prices that really parse as dollar amounts ("$1,200" ok, "price on request" skipped)
   const price=x=>{const m=/\$\s*([\d,]+(?:\.\d+)?)/.exec(P[x.id].options[x.opt][2]);return m?Number(m[1].replace(/,/g,'')):NaN}
   const priced=goods.filter(x=>Number.isFinite(price(x))),sum=priced.reduce((a,x)=>a+price(x),0)
   if(priced.length>1&&Number.isFinite(sum))html+=`<div class="lu-total"><span>${t('مجموع الروتين','Routine total')} <b><bdi>≈ $${sum.toFixed(2)}</bdi></b></span><button type="button" data-lu="all:${priced.map(x=>x.id+'-'+x.opt).join(',')}">${svg('bag',16)}${t('أضيفي الكل','Add all')}</button></div>`
  }
  if(m.handoff==='medical')html+=`<div class="lu-med" role="note"><span>${svg('alert',20)}</span><div><b>${t('انتبهي لصحتك','Please look after your health')}</b><p>${t('هالحالة بدها رأي طبيب أو صيدلاني قبل أي منتج. وقّفي استخدام أي منتج جديد، وإذا في تورّم بالوجه أو صعوبة بالتنفس توجهي للطوارئ فوراً.','This needs a doctor or pharmacist before any product. Stop any new product, and for facial swelling or trouble breathing go to emergency care straight away.')}</p></div></div>`
  if(m.handoff==='whatsapp')html+=`<a class="lu-link lu-wa" target="_blank" rel="noopener" href="${c.wa(t('مرحبا، حكيت مع لونا وبدي مساعدة من فريق مورفوس.','Hi, I chatted with Luna and would like help from the Morfose team.'))}">${svg('chat',16)}${t('كمّلي مع الفريق على واتساب','Continue with our team on WhatsApp')}</a>`
  return html
 }
 function paint(m,fresh=false){
  const el=document.createElement('div')
  el.className='lu-msg '+(m.r==='u'?'u':'a')+(fresh?' fresh':'')
  el.innerHTML=(m.img?`<img class="lu-photo" src="${m.img}" alt="${t('صورتك','Your photo')}">`:m.r==='u'&&m.photo?`<span class="lu-ghost">${svg('cam',16)}${t('صورة','Photo')}</span>`:'')+(m.t?`<div class="lu-bub">${rich(m.t)}</div>`:'')+(m.r==='a'?extras(m):'')
  if(fresh&&m.r==='a'&&el.querySelector('.lu-bub'))reveal(el.querySelector('.lu-bub'))
  body.append(el)
  return el
 }
 function welcome(){
  body.innerHTML=`<div class="lu-welcome">${ORB}<h3>${t('أهلاً فيكي، أنا لونا','Hi, I’m Luna')}</h3>
   <p>${t('خبيرة الشعر والألوان عند مورفوس. صوّريلي شعرك أو احكيلي شو حابة تغيّري، وبرتّبلك اللون والروتين المناسب من منتجاتنا.','Morfose’s hair and colour expert. Show me your hair or tell me what you’d like to change, and I’ll build the right colour and routine from our products.')}</p>
   <div class="lu-starts"><button type="button" class="lu-hero" data-lu="photo"><span>${svg('cam',22)}</span><b>${t('حلّلي صورة شعري','Analyse my hair photo')}</b><small>${t('اللون، الحالة، والنصيحة خلال ثواني','Colour, condition and advice in seconds')}</small></button>
   ${starters.map(([icon,title,sub],i)=>`<button type="button" data-lu="start:${i}"><span>${svg(icon)}</span><b>${title}</b><small>${sub}</small></button>`).join('')}</div></div>`
  const page=c.page()
  setChips([...(page.product!==undefined?[t('هالمنتج بيناسب شعري؟','Is this product right for my hair?')]:[]),...(page.shades?[t('أي درجة بتلبقلي أكتر؟','Which shade suits me best?')]:[]),t('شو الفرق بين Milk Therapy و Bond Care؟','Milk Therapy vs Bond Care?'),t('بدي تسريحة ثابتة بدون ما تنشف شعري','Strong hold that won’t dry my hair'),t('كيف بغطّي الشيب؟','How do I cover grey?')])
 }
 function setChips(list){
  chips.innerHTML=(list||[]).map(x=>`<button type="button" data-lu="say">${esc(x)}</button>`).join('')
  chips.hidden=!chips.innerHTML
 }
 const bottom=(smooth=true)=>body.scrollTo({top:body.scrollHeight,behavior:smooth?'smooth':'instant'})
 function render(){
  body.replaceChildren()
  if(!S.msgs.length)return welcome()
  S.msgs.forEach(m=>paint(m))
  setChips(S.msgs.at(-1).r==='a'?S.msgs.at(-1).sug:[])
  bottom(false)
 }
 function sync(){
  root.dataset.open=S.open;root.dataset.full=S.full
  panel.setAttribute('aria-modal',String(S.open&&(S.full||mobile())))
  $('.lu-wide').innerHTML=svg(S.full?'shrink':'expand',18)
  $('.lu-panel').inert=!S.open
  document.documentElement.classList.toggle('lu-lock',S.open&&(S.full||mobile()))
  if(S.open){S.teased=true;$('.lu-teaser').hidden=true}
  save()
 }
 function open(o={}){
  if(!S.open)lastFocus=document.activeElement
  S.open=true
  if(o.full!==undefined)S.full=o.full
  sync();bottom(false)
  if(!mobile())input.focus({preventScroll:true})
  if(o.ask&&!S.msgs.slice(-2).some(m=>m.r==='u'&&m.t===o.ask))send(o.ask)
 }
 const close=()=>{
  S.open=false;sync()
  const back=lastFocus&&lastFocus.isConnected&&lastFocus!==document.body?lastFocus:$('.lu-fab')
  lastFocus=null;setTimeout(()=>back.focus({preventScroll:true}),30)
 }
 // Local catalogue guide used when the AI is switched off or unreachable
 function guide(text,photo){
  const n=text.toLowerCase().replace(/[أإآ]/g,'ا')
  const rules=[
   [/حرق|حكة|حكه|طفح|تورم|ورم|جروح|حامل|حمل|ارضاع|رضاعة|حساسية|burn|itch|rash|swell|pregnan|breastfe|allerg|sore/,[],t('هالحالة بدها رأي طبيب قبل أي منتج، ما بقدر أنصح بشي من هون. وقّفي أي منتج جديد وراجعي طبيب، وللطوارئ إذا في تورّم بالوجه أو صعوبة بالتنفس.','This needs a doctor’s advice before any product, so I can’t recommend anything from here. Stop any new product and see a doctor, or emergency care if there is facial swelling or trouble breathing.'),'medical'],
   [/صالون|سالون|جمل|salon|wholesale/,[],t('لطلبات الصالونات استخدمي صفحة طلب الصالون أو تواصلي مع الفريق.','For salon orders use the salon order page or message the team.')],
   [/شيب|شايب|grey|gray|white hair/,[69,70,71],t('لتغطية الشيب المؤقتة جرّبي سبراي تغطية الشعر الأبيض، وللتغطية الثابتة افتحي استوديو الألوان.','For temporary grey cover try the white-hair coverage spray, and open the Colour Studio for a lasting colour.')],
   [/جاف|جفاف|ناشف|هيشان|ترطيب|dry|frizz|moist/,[2,9,13],t('للشعر الجاف بنصحك بسلسلة Moist Boost: شامبو، ماسك 3–5 دقايق، وبلسم بخاخ بدون شطف.','For dry hair I’d start with the Moist Boost line: shampoo, a 3–5 minute mask and a leave-in spray.')],
   [/تالف|تلف|تقصف|متقصف|damage|break|split/,[0,7,11],t('للشعر التالف والمتقصّف جرّبي سلسلة Bond Care بالكيراتين: شامبو، ماسك وبلسم بخاخ.','For damaged hair try the keratin Bond Care line: shampoo, mask and leave-in spray.')],
   [/لمع|باهت|shin|dull|gloss/,[1,8,12],t('للمعة والنعومة: سلسلة Glossy Touch.','For shine and softness: the Glossy Touch line.')],
   [/تثبيت|تصفيف|تسريح|سبراي|styl|hold|spray|mousse|wax|واكس/,[81,75],t('للتصفيف: موس Milk Therapy للحجم، وسبراي Extra Strong للتثبيت.','For styling: Milk Therapy mousse for volume and Extra Strong spray for hold.')],
   [/لون|صبغ|درج|نحاس|اشقر|colou?r|shade|dye|blond|copper/,[153,157],t('للألوان جرّبي استوديو الألوان وقارني الدرجات جنب بعض. وقبل أي صبغة اعملي اختبار حساسية قبلها بـ48 ساعة.','For colour, open the Colour Studio and compare shades side by side. Always do an allergy patch test 48 hours before any dye.')]
  ]
 const hit=rules.find(r=>r[0].test(n))
  const medical=hit?.[3]==='medical'
 return {reply:(medical?'':t('المساعدة الذكية مو متاحة حالياً. ','Luna’s AI is unavailable right now. '))+(photo?t('ما فيني حلّل الصور حالياً. ','I can’t analyse photos at the moment. '):'')+(hit?hit[2]:t('اختاري موضوع من تحت أو تواصلي مع الفريق على واتساب.','Pick a topic below or message the team on WhatsApp.')),
   picks:photo||medical?[]:(hit?hit[1]:[]).map(id=>({id,opt:0,why:''})),suggestions:hit?[]:[t('شعري جاف','Dry hair'),t('شعري تالف','Damaged hair'),t('بدي لون جديد','New colour')],profile:S.profile,handoff:medical?'medical':'whatsapp'}
 }
 function payload(){
  const from=Math.max(0,S.msgs.length-14)
  let budget=2
  const rows=S.msgs.slice(from).map((m,k)=>({role:m.r==='u'?'user':'assistant',text:m.t,i:from+k,photo:m.r==='u'&&(m.img||m.photo)}))
  for(let k=rows.length-1;k>=0;k--){
   const row=rows[k]
   if(row.photo)row.image=budget-->0?(photos.get(row.i)||S.msgs[row.i].img||1):1
   delete row.photo;delete row.i
  }
  return rows
 }
 async function request(){
  busy=true;setChips([]);sendBtn.disabled=true
  const last=S.msgs.at(-1)
  const wait=document.createElement('div')
  wait.className='lu-msg a lu-wait'
  wait.innerHTML=`<div class="lu-bub"><i></i><i></i><i></i><span>${last.img||last.photo?t('لونا عم تشوف صورتك…','Luna is looking at your photo…'):t('لونا عم تكتب…','Luna is typing…')}</span></div>`
  body.append(wait);bottom()
  let out,problem
  try{
   const visit=sessionStorage.visit
   out=offline?null:await c.api({action:'chat',lang:en?'en':'ar',pro:c.pro,page:c.page(),profile:S.profile,sid:sid(),...(visit?{visit}:{}),messages:payload()})
   if(!out||out.offline){offline=true;out=guide(last.t,!!(last.img||last.photo))}
   else if(out.retry||out.error){
    // The AI failed: answer from the local guide instead of a dead "try again" loop. Two failures in a row keep the guide for this page view.
    if(++failures>=2)offline=true
    out=guide(last.t,!!(last.img||last.photo))
   }else failures=0
  }catch(err){
   if(err.message==='429')problem=t('وصلتِ للحد المسموح من الرسائل. جرّبي بعد شوي أو كمّلي مع الفريق على واتساب.','You’ve reached the message limit. Please try again in a few minutes, or continue with the team on WhatsApp.')
   else{if(++failures>=2)offline=true;out=guide(last.t,!!(last.img||last.photo))}
  }
  status()
  wait.remove();busy=false;toggleSend()
  if(problem){
   const el=document.createElement('div')
   el.className='lu-msg a lu-error'
   el.innerHTML=`<div class="lu-bub"><p>${problem}</p><div class="lu-errs"><button type="button" data-lu="retry">${svg('fresh',15)}${t('جرّبي مرة تانية','Try again')}</button><a href="${c.wa(t('مرحبا، بدي مساعدة من فريق مورفوس.','Hi, I need help from the Morfose team.'))}" target="_blank" rel="noopener">${svg('chat',15)}${t('واتساب','WhatsApp')}</a></div></div>`
   body.append(el);return bottom()
  }
  const m={r:'a',t:out.reply,picks:out.picks||[],sug:out.suggestions||[],handoff:out.handoff}
  if(out.profile)S.profile=out.profile
  S.msgs.push(m);save()
  const el=paint(m,true)
  setChips(m.sug)
  // Keep the customer's question and the start of the answer in view
  const asked=el.previousElementSibling,top=asked&&asked.offsetHeight<body.clientHeight*.4?asked:el
  body.scrollTo({top:top.offsetTop-body.offsetTop-10,behavior:'smooth'})
 }
 function send(text){
  text=(text||'').trim()
  if(busy||(!text&&!attached))return
  if(!S.msgs.length)body.replaceChildren()
  root.querySelector('.lu-error')?.remove()
  const m={r:'u',t:text}
  if(attached){m.img=attached.thumb;m.photo=1;photos.set(S.msgs.length,attached.full);detach()}
  S.msgs.push(m);save();paint(m,true);bottom()
  request()
 }
 async function load(image){
  if(!image)return
  try{
   if(!/^image\//.test(image.type)||image.size>26e6)throw Error()
   const bitmap=await createImageBitmap(image,{imageOrientation:'from-image'}).catch(()=>createImageBitmap(image))
   const draw=(max,q)=>{
    const s=Math.min(1,max/Math.max(bitmap.width,bitmap.height)),cv=document.createElement('canvas')
    cv.width=Math.max(1,Math.round(bitmap.width*s));cv.height=Math.max(1,Math.round(bitmap.height*s))
    cv.getContext('2d').drawImage(bitmap,0,0,cv.width,cv.height)
    return cv.toDataURL('image/jpeg',q)
   }
   let full=draw(1280,.84)
   if(full.length>900000)full=draw(1024,.72)
   attached={full,thumb:draw(420,.72)}
   bitmap.close()
   attach.querySelector('img').src=attached.thumb
   attach.hidden=false;toggleSend()
   if(!mobile())input.focus()
  }catch{
   detach()
   const el=document.createElement('div')
   el.className='lu-msg a lu-error'
   el.innerHTML=`<div class="lu-bub" role="alert"><p>${t('ما قدرت أفتح هالصورة. جرّبي صورة JPG أو PNG.','I couldn’t open that image. Please try a JPG or PNG photo.')}</p></div>`
   if(!S.msgs.length)body.replaceChildren()
   body.append(el);bottom()
  }
 }
 function detach(){attached=null;attach.hidden=true;file.value='';toggleSend()}
 function toggleSend(){sendBtn.disabled=busy||(!input.value.trim()&&!attached)}
 function grow(){input.style.height='auto';input.style.height=Math.min(input.scrollHeight,132)+'px'}
 root.addEventListener('click',e=>{
  const el=e.target.closest('[data-lu]')
  if(!el)return
  const [k,v]=el.dataset.lu.split(':')
  switch(k){
   case 'open':open();break
   case 'close':close();break
   case 'tease':S.teased=true;$('.lu-teaser').hidden=true;save();break
   case 'full':S.full=!S.full;sync();bottom(false);break
   case 'new':if(busy)break;S.msgs=[];S.profile='';delete sessionStorage['luna-sid'];photos.clear();detach();save();render();break
   case 'photo':file.click();break
   case 'detach':detach();break
   case 'start':send(starters[v][3]);break
   case 'say':send(el.textContent);break
   case 'retry':el.closest('.lu-msg').remove();if(!busy)request();break
   case 'view':c.view(Number(v));break
   case 'add':
    if(el.classList.contains('done'))return c.bag()
    c.add(v);el.classList.add('done')
    el.innerHTML=el.closest('.lu-acts')?t('بالحقيبة ✓','In bag ✓'):svg('check');break
   case 'all':
    v.split(',').forEach(sku=>{if(inventory[sku]?.stock!=='out'&&!c.count(sku))c.add(sku)})
    el.closest('.lu-msg').querySelectorAll('.lu-add:not([disabled])').forEach(b=>{b.classList.add('done');b.innerHTML=svg('check')})
    el.classList.add('done');el.innerHTML=svg('check',16)+t('صاروا بالحقيبة · عرض','In your bag · view');el.dataset.lu='bagview';break
   case 'bagview':c.bag();break
  }
 })
 form.onsubmit=e=>{e.preventDefault();const text=input.value;input.value='';input.dir='';grow();send(text);toggleSend()}
 input.oninput=()=>{input.dir=input.value?'auto':'';grow();toggleSend()}
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();form.requestSubmit()}}
 input.onpaste=e=>{const image=[...e.clipboardData.files].find(f=>f.type.startsWith('image/'));if(image){e.preventDefault();load(image)}}
 file.onchange=()=>load(file.files[0])
 const panel=$('.lu-panel')
 panel.ondragover=e=>{if([...e.dataTransfer.types].includes('Files')){e.preventDefault();panel.classList.add('drag')}}
 panel.ondragleave=e=>{if(!panel.contains(e.relatedTarget))panel.classList.remove('drag')}
 panel.ondrop=e=>{e.preventDefault();panel.classList.remove('drag');load(e.dataTransfer.files[0])}
 root.addEventListener('keydown',e=>{
  if(!S.open)return
  if(e.key==='Escape')return close()
  // Full-screen / sheet modes are modal: keep Tab inside the panel
  if(e.key==='Tab'&&(S.full||mobile())){
   const list=[...panel.querySelectorAll('button:not([disabled]),a[href],textarea,input:not([hidden])')].filter(el=>!el.closest('[hidden]')&&el.offsetParent!==null)
   if(!list.length)return
   const first=list[0],last=list.at(-1)
   if(e.shiftKey&&(document.activeElement===first||!panel.contains(document.activeElement))){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  }
 })
 addEventListener('resize',()=>document.documentElement.classList.toggle('lu-lock',S.open&&(S.full||mobile())))
 // Phones: the orb docks to the screen edge while reading/scrolling down and slides out on scroll up, then re-docks when idle
 {let y=scrollY,idle;const dock=on=>root.classList.toggle('lu-dock',on&&mobile())
 dock(false);setTimeout(()=>dock(true),3500)
 addEventListener('scroll',()=>{const d=scrollY-y;y=scrollY;clearTimeout(idle);if(d>4)dock(true);else if(d<-4){dock(false);idle=setTimeout(()=>dock(true),2600)}},{passive:true})}
 render();sync();status()
 panel.setAttribute('aria-modal',String(S.full||mobile()))
 if(!S.teased&&!S.open)setTimeout(()=>{if(!S.open&&!S.teased){$('.lu-teaser').hidden=false;S.teased=true;save()}},4500)
 return {open}
}
