function shareFrame(frame){
 const url=new URL(location.href)
 url.search='';url.hash=frame.id
 const link=url.href
 el('p','Udostępnij link do tego kadru wystawy.')
 const label=el('label','Link do kadru');label.htmlFor='link'
 const field=el('input','');field.id='link';field.readOnly=true;field.value=link
 field.onclick=()=>field.select()
 const buttons=el('div','');buttons.className='shareActions'
 const status=el('div','');status.className='feedback';status.setAttribute('role','status')
 function manual(){field.focus();field.select();status.textContent='Skopiuj zaznaczony link ręcznie z menu urządzenia lub skrótem Ctrl+C / ⌘C.'}
 const payload={title:'Jan Wydma · '+frame.querySelector('img').alt,url:link}
 if(navigator.share&&(!navigator.canShare||navigator.canShare(payload))){
  const native=el('button','Udostępnij…',buttons)
  native.onclick=async()=>{
   try{await navigator.share(payload)}
   catch(e){if(e.name==='AbortError')status.textContent='Anulowano.';else manual()}
  }
 }
 const copy=el('button','Kopiuj link',buttons)
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(link);status.textContent='Skopiowano link do kadru.'}
  catch{manual()}
 }
}
const mail=document.querySelector('#mail'),result=document.querySelector('#result')
function clearMessage(){mail.removeAttribute('aria-invalid');result.textContent=''}
mail.oninput=clearMessage
document.querySelector('#check').onclick=()=>{
 const valid=mail.validity.valid&&/@[^@]+\.[^.]+$/.test(mail.value)
 mail.setAttribute('aria-invalid',String(!valid))
 result.textContent=valid?'Symulacja zakończona. Adres jest poprawny, ale nie został wysłany ani zapisany.':'Wpisz adres w formacie adres@example.com.'
 if(valid)mail.value=''
 else mail.focus()
}
mail.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)document.querySelector('#check').click()}
addEventListener('pagehide',()=>{mail.value='';clearMessage()})
function goToFrame(){
 const target=frames.find(f=>'#'+f.id===location.hash)
 if(target)target.scrollIntoView({block:'center'})
}
addEventListener('load',()=>requestAnimationFrame(goToFrame))
addEventListener('hashchange',goToFrame)
if(new URLSearchParams(location.search).get('baner')==='1'){
 const banner=document.querySelector('#banner'),foot=document.querySelector('footer')
 let dismissed=false,active=0,last=performance.now()
 try{dismissed=sessionStorage.getItem('wydma-v4-closed')==='1'}catch{}
 const seen=new Set()
 function update(){
  const now=performance.now()
  if(!document.hidden&&document.hasFocus()&&!panel.open){
   active+=Math.min(500,now-last)
   for(const f of frames){
    const r=f.getBoundingClientRect()
    if(Math.min(viewHeight(),r.bottom)-Math.max(0,r.top)>=Math.min(viewHeight(),r.height)*.5)seen.add(f)
   }
  }
  last=now
  const bottom=viewHeight()-(mobile.matches ? 8 : 15)
  const collision=frames.some(f=>{
   const t=f.querySelector('.tools')
   if(!t||getComputedStyle(t).opacity==='0')return false
   const r=t.getBoundingClientRect()
   return r.left<(mobile.matches?innerWidth*.04:80)+300&&r.bottom>bottom-60&&r.top<bottom
  })
  banner.classList.toggle("lift",collision)
  banner.hidden=dismissed||document.hidden||active<45000||seen.size<3||panel.open||foot.getBoundingClientRect().top<=viewHeight()+8||!!document.querySelector('.expanded')
 }
 function dismiss(){
  dismissed=true;banner.hidden=true
  try{sessionStorage.setItem('wydma-v4-closed','1')}catch{}
 }
 banner.querySelector('button').onclick=dismiss
 banner.querySelector('a').onclick=()=>{dismiss();mail.focus({preventScroll:true})}
 if(!dismissed){
  setInterval(update,250);addEventListener('scroll',update,{passive:true,capture:true})
  addEventListener('visibilitychange',update)
  new MutationObserver(update).observe(panel,{attributes:true,attributeFilter:['open']})
 }
}
