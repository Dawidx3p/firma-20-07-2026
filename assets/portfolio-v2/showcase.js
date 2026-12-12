(()=>{
const $=s=>document.querySelector(s), cards=[...document.querySelectorAll('.piece')],filters=[...document.querySelectorAll('.filters a')],dialog=$('#viewer'),path='/assets/portfolio-v2/assets/';
let current,visible,device=0,slide=0,sets=[];
function filter(){
 const key=location.hash.slice(1),selected=filters.find(f=>f.hash==='#'+key)||filters[0];
 for(const link of filters)if(link===selected)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');
 visible=cards.filter(c=>!(c.hidden=selected!==filters[0]&&c.dataset.cat!==key));
 $('#results').textContent=visible.length+' / '+cards.length;
 const target=cards.find(c=>c.id===key);
 if(target)target.scrollIntoView({block:'center'});
}
filter();window.addEventListener('hashchange',filter);
function button(label,active,action){
 const el=document.createElement('button');el.textContent=label;el.setAttribute('aria-pressed',String(active));el.onclick=action;return el;
}
function draw(){
 const media=$('#media'),choices=$('#choices'),set=sets[device];
 media.replaceChildren();choices.replaceChildren();
 const video=current.id==='animacja';
 const item=document.createElement(video?'video':'img');
 if(video){item.controls=true;item.playsInline=true;item.src=current.querySelector('.live').href}
 else{item.src=set[slide][1];item.alt=$('#project').textContent+' · '+set[slide][0]}
 media.append(item);
 if(sets.length>1)sets.forEach((s,i)=>choices.append(button(i?'Telefon':'Komputer',device===i,()=>{device=i;slide=0;draw();choices.children[i].focus({preventScroll:true})})));
 if(set.length>1){
 const box=document.createElement('div');box.className='frames';
 set.forEach(([label],i)=>box.append(button(label,i===slide,()=>{slide=i;draw();$('#choices .frames').children[i].focus({preventScroll:true})})));choices.append(box)}
}
function open(c){
 current=c;slide=0;
 sets=[...c.querySelectorAll('img')].map(img=>[['Start',img.src]]);
 const extra={'galeria-klik':['product','Produkt'],'bieg-rzeczy':['bf','Formularz'],'czysty-uklad':['cp','Pranie'],'sloj-i-forma':['d','Wykończenie'],amo:['aroom','Plan sali']}[c.id];
 if(extra)sets.forEach((s,i)=>{
 s[0][0]=c.id==='amo'?'Menu':c.id==='czysty-uklad'?'Kalkulator':'Start';
 if(i&&c.id==='czysty-uklad')s[0][1]=path+'ch390.webp';
 if(i&&c.id==='bieg-rzeczy')s[0][1]=path+'b390.webp';
 if(!i&&c.id==='amo')s.push(['Lista dań',path+'amenu1440.webp']);
 s.push([extra[1],path+extra[0]+(i?390:1440)+'.webp'])});
 if(c.id==='kairox')sets[0].push(['Dla firm',path+'kairox-case-firmy.jpg'],['Labs',path+'kairox-case-labs.jpg']);
 if(c.id==='sygnet')sets[0].push(...['turkus','pomarancz','linkedin','youtube','facebook','instagram'].map((x,i)=>[['Turkus','Pomarańcz','LinkedIn','YouTube','Facebook','Instagram'][i],path+'logo-'+x+'.png']));
 device=sets.length>1&&innerWidth<700?1:0;
 $('#position').textContent=(visible.indexOf(c)+1)+' / '+visible.length;
 $('#back').disabled=$('#forward').disabled=visible.length===1;
 $('#type').textContent=c.querySelector('.meta').textContent;
 $('#project').textContent=c.querySelector('.title').textContent;
 $('#tags').replaceChildren(...c.querySelector('.features').textContent.split(' · ').map(t=>{const el=document.createElement('span');el.textContent=t;return el}));
 $('#destinations').replaceChildren(...[...c.querySelectorAll('a')].map(a=>a.cloneNode(true)));
 $('#similar').href='/formularz-kontaktowy?source=/realizacje&projekt='+c.id+'#formularz';
 draw();if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
const step=n=>open(visible[(visible.indexOf(current)+n+visible.length)%visible.length]);
for(const c of cards)for(const t of c.querySelectorAll('button'))t.onclick=()=>open(c);
$('#back').onclick=()=>step(-1);$('#forward').onclick=()=>step(1);
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>$('#media').replaceChildren();
dialog.onkeydown=e=>{if(e.target.tagName==='VIDEO')return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)};
let start;$('#media').ontouchstart=e=>start=e.touches[0].clientX;
$('#media').ontouchend=e=>{const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>65&&current.id!=='animacja')step(dx<0?1:-1)};
})();
