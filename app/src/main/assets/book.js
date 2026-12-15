const $=s=>document.querySelector(s), native=window.LocalBook
const fresh=()=>({name:'My shop',items:[],entries:[],ur:false})
let db=JSON.parse((native?native.read():localStorage.getItem('shopbook1'))||'null')||fresh()
let page=0, timer
const t=(en,ur)=>db.ur?ur:en
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const rs=n=>'Rs '+(n/100).toLocaleString('en-US',{maximumFractionDigits:2})
const sum=(rows,f)=>rows.reduce((v,r)=>v+f(r),0)
const day=d=>new Date(d).toDateString()
const date=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
const balance=name=>sum(db.entries.filter(e=>e.person===name),e=>e.total-e.paid)
const people=()=>[...new Set(db.entries.map(e=>e.person).filter(Boolean))]
const btn=(a,label,cls='')=>'<button type="button" class="'+cls+'" data-a="'+a+'">'+label+'</button>'
const row=(a,icon,title,sub,right,hint='',due=false)=>'<button class="row" data-a="'+a+'"><span class="symbol '+(due?'due':'')+'">'+icon+'</span><div><b>'+safe(title)+'</b><small>'+safe(sub)+'</small></div><div class="end"><b>'+safe(right)+'</b><small class="'+(due?'warn':'')+'">'+safe(hint)+'</small></div></button>'
const list=(rows,msg)=>'<div class="list">'+(rows.join('')||'<p class="empty">'+msg+'</p>')+'</div>'
const heading=(label,action='')=>'<div class="line"><h2>'+label+'</h2>'+action+'</div>'
const paths=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M3 7L12 3L21 7V17L12 21L3 17ZM3 7L12 11L21 7M12 11V21','M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20','M5 3H19V21L16 19L12 21L8 19L5 21ZM9 9H15M9 13H15']
function render(){
 document.documentElement.dir=db.ur?'rtl':'ltr'
 document.documentElement.lang=db.ur?'ur':'en'
 $('#lang').textContent=t('اردو','English')
 const tabs=[t('Overview','خلاصہ'),t('Stock','اسٹاک'),t('Khata','کھاتہ'),t('History','ریکارڈ')]
 $('nav').innerHTML=tabs.map((n,i)=>btn('page'+i,'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'+n,i===page?'active':'')).join('')
 const now=Date.now(), today=db.entries.filter(e=>day(e.when)===day(now))
 const low=db.items.filter(i=>i.qty<=3)
 const due=sum(db.entries,e=>e.total-e.paid)
 let html='<div class="line"><div><small>'+date(now)+'</small><h1>'+safe(page?tabs[page]:db.name)+'</h1></div>'+ (page===0?btn('rename',t('Edit shop','دکان کا نام'),'link'):page===1?btn('add',t('+ Product','+ چیز'),'primary'):btn('sale',t('+ Sale','+ فروخت'),'primary'))+'</div>'
 if(!page){
  html+='<div class="hero"><small>'+t('Sales today','آج کی فروخت')+'</small><strong>'+rs(sum(today,e=>e.total))+'</strong><div class="stats"><div><small>'+t('Gross profit today','آج کا مجموعی منافع')+'</small><b>'+rs(sum(today,e=>e.total-e.cost))+'</b></div><div><small>'+t('Total outstanding','کل بقایا')+'</small><b>'+rs(due)+'</b></div></div></div>'
  html+='<div class="actions">'+btn('sale',t('＋ New sale','نئی فروخت'),'accent')+btn('pay',t('Collect payment','رقم وصول کریں'),'primary')+'</div>'
  if(low.length)html+=row('page1','! ',t('Low stock','کم اسٹاک'),low.slice(0,2).map(i=>i.name).join(', '),low.length+' →','',true)
  if(!db.items.length)html+='<div class="actions">'+btn('add',t('Add first product','پہلی چیز شامل کریں'),'primary')+(!native?btn('demo',t('Try sample data','نمونہ دیکھیں')):'')+'</div>'
  html+=heading(t('Recent activity','حالیہ لین دین'),btn('page3',t('View all','سب دیکھیں'),'link'))
 }
 if(page===0||page===3){
  html+=list(db.entries.slice().reverse().slice(0,page?undefined:4).map(e=>row('entry'+e.id,e.total?'↗':'↓',e.total?e.product+' × '+e.qty:e.person,(e.total?e.person||t('Cash sale','نقد فروخت'):t('Payment','وصولی'))+' · '+date(e.when),rs(e.total||e.paid),e.total>e.paid?t('Due ','بقایا ')+rs(e.total-e.paid):t('Paid','ادا شدہ'),e.total>e.paid)),t('Your sales and payments will appear here.','فروخت اور ادائیگیاں یہاں نظر آئیں گی۔'))
 }
 if(page===1)html+=heading(t('Tap a product to update stock','اسٹاک بدلنے کے لیے چیز منتخب کریں'))+list(db.items.map((i,k)=>row('item'+k,'□',i.name,t('Cost ','لاگت ')+rs(i.cost)+' · '+t('Sell ','قیمت ')+rs(i.price),i.qty+' '+t('left','باقی'),i.qty<=3?t('Low stock','کم اسٹاک'):'',i.qty<=3)),t('Add your first product above.','پہلی چیز شامل کریں۔'))
 if(page===2)html+=heading(t('Outstanding','بقایا')+' · '+rs(due))+list(people().map((n,k)=>row('person'+k,'◎',n,t('View ledger','تفصیل دیکھیں'),rs(balance(n)),'›',balance(n)>0)),t('Record a credit sale to open a customer ledger.','کھاتہ کھولنے کے لیے ادھار فروخت کریں۔'))
 $('main').innerHTML=html
}
function dismissSheet(){if(!$('dialog').open)return false;$('dialog').close();return true}
function show(title,content){
 $('#sheet').innerHTML=heading(title,btn('close','✕'))+content
 if(!$('dialog').open)$('dialog').showModal()
 $('dialog').scrollTop=0
}
function save(fn){
 const next=JSON.parse(JSON.stringify(db))
 fn(next)
 try{
  const data=JSON.stringify(next)
  if(native){if(!native.write(data))throw Error()}else localStorage.setItem('shopbook1',data)
 }catch{alert(t('Storage full or unavailable. Changes were not saved.','ڈیٹا محفوظ نہیں ہوا۔'));return}
 db=next;dismissSheet();render()
 clearTimeout(timer);$('#toast').hidden=false;$('#toast').textContent=t('Saved on this device','محفوظ ہو گیا')
 timer=setTimeout(()=>$('#toast').hidden=true,1400)
}
function field(label,key,value='',type='text',min=0){
 return '<label>'+label+'<input name="'+key+'" value="'+safe(value)+'" required '+(type==='text'?'maxlength="40" pattern=".*\\S.*"':'type="number" inputmode="decimal" max="9999999" min="'+min+'" step="'+(type==='int'?1:0.01)+'"')+'></label>'
}
function form(title,content,submit){
 show(title,'<form>'+content+'<button class="primary">'+t('Save','محفوظ کریں')+'</button></form>')
 $('form').onsubmit=ev=>{ev.preventDefault();submit(Object.fromEntries(new FormData(ev.target)))}
}
const money=x=>Math.round(Number(x)*100)
function product(k){
 const i=db.items[k]||{name:'',qty:0,cost:'',price:''}
 form(t('Product','چیز'),field(t('Product name','چیز کا نام'),'name',i.name)+field(t('Units in stock','موجودہ تعداد'),'qty',i.qty,'int')+field(t('Unit cost (Rs)','فی عدد لاگت'),'cost',i.cost/100,'money')+field(t('Selling price (Rs)','فروخت کی قیمت'),'price',i.price/100,'money',0.01),f=>{
  if(db.items.some((p,j)=>j!==k&&p.name.toLowerCase()===f.name.trim().toLowerCase()))return alert(t('Already in stock list','یہ چیز موجود ہے'))
  save(d=>d.items[k]={name:f.name.trim(),qty:+f.qty,cost:money(f.cost),price:money(f.price)})
 })
}
function sale(){
 const available=db.items.map((i,k)=>i.qty?'<option value="'+k+'">'+safe(i.name)+' · '+rs(i.price)+'</option>':'').join('')
 if(!available)return show(t('Stock needed','اسٹاک درکار ہے'),btn('page1',t('Open stock','اسٹاک دیکھیں'),'primary'))
 form(t('New sale','نئی فروخت'),'<label>'+t('Product','چیز')+'<select name="item">'+available+'</select></label>'+field(t('Quantity','تعداد'),'qty',1,'int',1)+'<label>'+t('Payment','ادائیگی')+'<select name="mode"><option value="cash">'+t('Paid in full','مکمل ادائیگی')+'</option><option value="credit">'+t('Credit · Khata','ادھار')+'</option></select></label><div id="credit">'+field(t('Customer name','گاہک کا نام'),'person')+field(t('Paid now (Rs)','ابھی ادا کی گئی رقم'),'paid',0,'money')+'</div><div id="summary"></div>',f=>{
  const i=db.items[f.item], qty=+f.qty,total=i.price*qty,paid=f.mode==='cash'?total:money(f.paid)
  if(qty>i.qty||paid>total||!Number.isSafeInteger(total)||!Number.isSafeInteger(i.cost*qty))return alert(t('Check quantity and amount','تعداد اور رقم دیکھیں'))
  const name=f.person?.trim()||''
  const person=people().find(n=>n.toLowerCase()===name.toLowerCase())||name
  save(d=>{d.items[f.item].qty-=qty;d.entries.push({when:Date.now(),id:d.entries.length+1,product:i.name,qty,total,paid,cost:i.cost*qty,person})})
 })
 const fields=$('form').elements
 function update(){
  const i=db.items[fields.namedItem('item').value],total=i.price*fields.qty.value
  fields.qty.max=i.qty
  $('#credit').hidden=fields.person.disabled=fields.paid.disabled=fields.mode.value==='cash'
  fields.paid.max=total/100
  $('#summary').textContent=t('Total ','کل ')+rs(total)+' · '+i.qty+t(' available',' موجود')
 }
 $('form').oninput=update;update()
}

function pay(k){
 const options=people().map((n,i)=>balance(n)>0?'<option value="'+i+'" '+(i===k?'selected':'')+'>'+safe(n)+' · '+rs(balance(n))+'</option>':'').join('')
 if(!options)return show(t('No outstanding balances','کوئی بقایا نہیں'),btn('sale',t('New sale','نئی فروخت'),'primary'))
 form(t('Collect payment','وصولی'),'<label>'+t('Customer','گاہک')+'<select name="customer">'+options+'</select></label>'+field(t('Received (Rs)','وصول رقم'),'paid','','money',0.01),f=>{
  const person=people()[f.customer],paid=money(f.paid)
  if(paid>balance(person))return alert(t('Payment exceeds balance','رقم بقایا سے زیادہ ہے'))
  save(d=>d.entries.push({id:d.entries.length+1,when:Date.now(),person,total:0,cost:0,paid}))
 })
}
let message=''
function ledger(k){
 const name=people()[k],due=balance(name)
 message=db.name+' · '+name+'\n'+t('Outstanding balance','بقایا')+' '+rs(due)+'\n'+date(Date.now())
 show(safe(name),heading(t('Balance ','بقایا ')+rs(due))+list(db.entries.filter(e=>e.person===name).reverse().map(e=>row('entry'+e.id,e.total?'＋':'−',e.product||t('Payment','وصولی'),date(e.when),rs(e.total-e.paid))), '')+
 (due?btn('pay'+k,t('Collect payment','وصولی'),'primary')+btn('share',t('Share reminder','یاد دہانی بھیجیں'),'link'):''))
}
function receipt(id){
 const e=db.entries[id-1]
 const lines=[[t('Date','تاریخ'),date(e.when)],[t('Customer','گاہک'),e.person||t('Cash','نقد')]]
 if(e.total)lines.push([e.product+' × '+e.qty,rs(e.total)],[t('Total','کل'),rs(e.total)])
 lines.push([t('Paid','ادا شدہ'),rs(e.paid)])
 if(e.total)lines.push([t('Due at sale','فروخت کے وقت بقایا'),rs(e.total-e.paid)])
 message=db.name+' #'+id+'\n'+lines.map(x=>x.join(' · ')).join('\n')
 show(safe(db.name),'<p>'+t('Receipt','رسید')+' #'+id+'</p>'+lines.map(([a,b])=>'<div class="line"><span>'+safe(a)+'</span><b>'+safe(b)+'</b></div>').join('')+btn('print',t('Print / Save PDF','پرنٹ / PDF'),'primary')+btn('share',t('Share receipt','رسید بھیجیں'),'link'))
}
function sample(){
 if(native||db.items.length)return
 save(d=>{
  d.name='Cedar General Store'
  d.items=[['Basmati rice · 1 kg',18,310,380],['Black tea · 250 g',3,530,650],['Milk · 1 L',12,260,300],['Cooking oil · 1 L',9,480,560]].map(([name,qty,cost,price])=>({name,qty,cost:cost*100,price:price*100}))
  for(const [i,qty,person,paid] of [[0,6,'Ali Khan',1000],[1,4,'',2600],[3,5,'Sara Noor',1500],[2,3,'',900]]){
   const p=d.items[i]
   d.entries.push({id:d.entries.length+1,when:Date.now(),product:p.name,qty,total:p.price*qty,cost:p.cost*qty,person,paid:paid*100})
  }
 })
}
document.onclick=async ev=>{
 const a=ev.target.closest('button')?.dataset.a
 if(!a)return
 const k=Number(a.replace(/\D/g,''))
 if(a.startsWith('page')){page=k;dismissSheet();render();window.scrollTo(0,0)}
 else if(a==='close')dismissSheet()
 else if(a==='demo')sample()
 else if(a==='rename')form(t('Edit shop','دکان کا نام'),field(t('Shop name','دکان کا نام'),'name',db.name),f=>save(d=>d.name=f.name.trim()))
 else if(a==='add')product(db.items.length)
 else if(a.startsWith('item'))product(k)
 else if(a==='sale')sale()
 else if(a.startsWith('pay'))pay(k)
 else if(a.startsWith('person'))ledger(k)
 else if(a.startsWith('entry'))receipt(k)
 else if(a==='print')native?native.print():window.print()
 else if(a==='share'){
  if(native)native.share(message)
  else if(navigator.share){try{await navigator.share({text:message})}catch{}}
  else prompt(t('Copy message','پیغام نقل کریں'),message)
 }
}
$('#lang').onclick=()=>save(d=>d.ur=!d.ur)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()})
render()
