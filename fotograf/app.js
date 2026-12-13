const mobile=matchMedia('(hover:none),(pointer:coarse),(max-width:700px)')
function collapse(){document.querySelectorAll('.expanded').forEach(f=>f.classList.remove('expanded'))}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!panel.open){
 const current=document.querySelector('.expanded');collapse()
 current?.querySelector('.more').focus({preventScroll:true})
 }
})
document.addEventListener('click',e=>{if(!panel.open&&!e.target.closest('.frame,dialog'))collapse()})
mobile.addEventListener('change',collapse)
const panel=document.querySelector('#panel'),content=document.querySelector('#body'),heading=document.querySelector('#heading'),closer=document.querySelector('#closePanel')
const actions={
 story:['Historia kadru','M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21'],
 behind:['Kulisy wyprawy','M3 5H21V19H3ZM3 10L21 7M7 5L10 9M14 5L17 8M10 12L15 14L10 17Z'],
 place:['Lokalizacja','M20 10Q20 15 12 22Q4 15 4 10A8 8 0 1 1 20 10M15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10'],
 sound:['Posłuchaj miejsca','M3 10V14M7 6V18M12 2V22M17 7V17M21 10V14'],
 camera:['Parametry zdjęcia','M3 7H7L9 4H15L17 7H21V20H3ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13'],
 share:['Udostępnij','M12 15V2M7 7L12 2L17 7M6 10H4V21H20V10H18'],
 more:['Odkryj kadr','M4 12h.2M12 12h.2M20 12h.2']
}
function icon(key){
 return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+actions[key][1]+'" '+(key==='more'?'stroke-width="3"':'')+'/></svg>'
}
let audio,trigger,playing
function soundState(frame,on){
 const b=frame.querySelector('.sound')
 frame.classList.toggle('playing',on)
 b.innerHTML=on?'<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" fill="currentColor"/></svg>':icon('sound')
 b.title=on?'Zatrzymaj dźwięk':actions.sound[0]
 b.setAttribute('aria-label',b.title+' — '+frame.querySelector('img').alt)
 b.setAttribute('aria-pressed',String(on))
}
function toggleSound(frame,kind){
 const same=playing===frame
 stop()
 if(same){
  if(frame.querySelector('.sound').offsetWidth===0)frame.querySelector('.more').focus({preventScroll:true})
  return
 }
 try{
  playing=frame
  play(kind)
  soundState(frame,true)
  collapse()
  frame.querySelector('.sound').focus({preventScroll:true})
 }catch{stop()}
}
window.addEventListener('pagehide',stop)
function stop(){if(playing){soundState(playing,false);playing=null}if(audio){audio.close();audio=null}}
panel.onclose=()=>{trigger?.focus({preventScroll:true})}
closer.onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel)panel.close()}
function el(tag,text,parent=content){
 const node=document.createElement(tag);node.textContent=text;parent.append(node);return node
}
function setup(frame,i){
 const data=kadry[i]||{},photo=frame.firstElementChild
 const tools=el('div','',frame);tools.className='tools'
 const valid=k=>typeof k==='string'&&k.trim()
 const sizes={behind:3,place:3,camera:5}
 const keys=Object.keys(actions).filter(k=>{
 const v=data[k]
 if(k==='share')return v===true
 if(k==='sound')return ['wiatr','las','fale'].includes(v)
 if(sizes[k])return Array.isArray(v)&&v.length===sizes[k]&&v.every(x=>valid(x)||Number.isFinite(x))&&(k!=='place'||(Number.isFinite(v[1])&&Number.isFinite(v[2])))
 return k==='story'&&valid(v)
 })
 if(!keys.length){tools.remove();return}
 const more=el('button','',tools)
 frame.onclick=e=>{
 if(e.composedPath().includes(tools)||!mobile.matches)return
 more.click()
 }
 function bind(b,k){
 b.title=actions[k][0];b.setAttribute('aria-label',b.title+' — '+photo.alt)
 b.className=k;b.innerHTML=icon(k)
 if(k==='sound'){soundState(frame,false);b.onclick=()=>toggleSound(frame,data.sound);return}
 b.setAttribute('aria-haspopup','dialog')
 b.onclick=()=>{
 if(k==='more'&&mobile.matches&&frame.clientWidth>=289){
 const expand=!frame.classList.contains('expanded')
 collapse()
 if(expand){frame.classList.add('expanded');if(b.matches(":focus-visible"))tools.querySelector('button:not(.more)').focus({preventScroll:true})}
 return
 }
 trigger=b;b.focus({preventScroll:true})
 document.querySelector('#number').textContent='KADR '+String(i+1).padStart(2,'0')
 render(k,data,keys);panel.showModal()}
 }
 bind(more,'more')
 for(const k of keys)bind(el('button','',tools),k)
 if(keys.includes('behind')){
 const test=new Image()
 test.onerror=()=>{keys.splice(keys.indexOf('behind'),1);tools.querySelector('.behind').remove();if(!keys.length)tools.remove()}
 test.src=data.behind[0]
 }
 return
}
function render(k,data,keys){
 content.replaceChildren();heading.textContent=actions[k][0]
 panel.querySelector('article').scrollTop=0
 if(k==='more'){
 keys.forEach(key=>{
 const b=el('button','');b.className='choice';b.innerHTML=icon(key)+actions[key][0]
 if(key==='sound'){
 const frame=trigger.closest('.frame')
 if(playing===frame)b.textContent='Zatrzymaj dźwięk'
 b.onclick=()=>{panel.close();toggleSound(frame,data.sound);if(playing===frame)trigger=frame.querySelector(".sound")}
 return
 }
 b.onclick=()=>{render(key,data,keys);closer.focus({preventScroll:true})}
 });return
 }
 const v=data[k]
 if(k==='share')shareFrame(trigger.closest('.frame'))
 if(k==='story')el('p',v)
 if(k==='behind'){const img=el('img','');img.alt=v[1];img.src=v[0];el('p',v[2])}
 if(k==='camera')v.forEach((value,i)=>{const r=el('div',['Aparat','Obiektyw','ISO','Przysłona','Czas'][i]);r.className='row';el('strong',value,r)})
 if(k==='place')mapView(...v)
 if(trigger.classList.contains('more')){
 const list=el('button','← Wszystkie funkcje');list.className='choice';list.style.marginTop='18px'
 list.onclick=()=>{render('more',data,keys);content.querySelector('button').focus()}
 }
}
function play(kind){
 const a=audio=new AudioContext(),buf=a.createBuffer(1,a.sampleRate*8,a.sampleRate),samples=buf.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const settings={wiatr:[[240,.095,.25],[620,.17,.055]],las:[[420,.16,.10],[2400,.31,.033]],fale:[[450,.115,.15],[2900,.115,.067]]}
 for(const [hz,rate,vol] of settings[kind]){
 const noise=a.createBufferSource(),filter=a.createBiquadFilter(),gain=a.createGain(),lfo=a.createOscillator(),depth=a.createGain()
 noise.buffer=buf;noise.loop=true;filter.type='lowpass';filter.frequency.value=hz
 gain.gain.value=vol;depth.gain.value=vol*.84;lfo.frequency.value=rate
 lfo.connect(depth).connect(gain.gain);noise.connect(filter).connect(gain).connect(a.destination)
 lfo.start();noise.start(0,Math.random()*5)
 }
 a.resume().catch(()=>{if(audio===a)stop()})
}
function mapView(name,lat,lon){
 el('p',name+' · '+lat.toFixed(2)+'° N, '+lon.toFixed(2)+'° E')
 const x=(lon-19)*16,y=(52-lat)*26
 const wrap=el('div','')
 wrap.innerHTML='<svg class="geo" role="img" aria-label="Mapa Polski z przykładową pinezką" viewBox="-145 -110 290 220"><g stroke="#798d83" stroke-width=".6">'+terrain+'</g><g fill="#203936" font-size="9"></g><g fill="#a63921" stroke="white" stroke-width="1.5"><path d="M0 0Q-10 -12 -10 -17A10 10 0 1 1 10 -17Q10 -12 0 0"/><circle cy="-17" r="3" fill="white"/></g></svg>'
 const svg=wrap.firstChild,[land,labels,pin]=svg.children
 let z=1,cx=0,cy=0,drag
 const bar=el('div','');bar.className='mapbar'
 const minus=el('button','−',bar),center=el('button','Pokaż pinezkę',bar),plus=el('button','+',bar)
 minus.setAttribute('aria-label','Oddal mapę');plus.setAttribute('aria-label','Przybliż mapę')
 function draw(){
 land.setAttribute('transform','scale('+z+') translate('+(-cx)+' '+(-cy)+')')
 pin.setAttribute('transform','translate('+((x-cx)*z)+' '+((y-cy)*z)+')')
 labels.innerHTML=[['Warszawa',52.23,21],['Kraków',50.06,19.94],['Gdańsk',54.35,18.65],['Poznań',52.41,16.93],['Wrocław',51.11,17.04]].map(([n,a,b])=>'<text x="'+(((b-19)*16-cx)*z)+'" y="'+(((52-a)*26-cy)*z)+'">· '+n+'</text>').join('')
 minus.disabled=z===1;plus.disabled=z===8
 }
 function reset(){cx=z===1?0:x;cy=z===1?0:y;draw()}
 plus.onclick=()=>{z*=2;reset()};minus.onclick=()=>{z/=2;reset()};center.onclick=reset
 svg.onpointerdown=e=>{drag=[e.clientX,e.clientY,cx,cy];svg.setPointerCapture(e.pointerId)}
 svg.onpointermove=e=>{if(!drag)return
 const factor=Math.min(svg.clientWidth/290,svg.clientHeight/220)*z
 cx=Math.max(-90,Math.min(90,drag[2]+(drag[0]-e.clientX)/factor));cy=Math.max(-85,Math.min(85,drag[3]+(drag[1]-e.clientY)/factor));draw()}
 svg.onlostpointercapture=()=>drag=null
 draw()
}
