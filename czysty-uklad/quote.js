(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
$('.cu-kairox button').onclick=()=>$('.cu-kairox').hidden=true;
if(!$('#total'))return;
const full=!!$('#details'),params=new URLSearchParams(location.search),modes=['mieszkanie','biuro','pranie'],names=['Mieszkanie','Biuro','Pranie'];
let mode=Math.max(0,modes.indexOf(params.get('zakres'))),date='',hour='',summary='';
const prices=[['Sofa',160,'M7 24V14Q7 9 13 9H35Q41 9 41 14V24 M4 21H11V28H37V21H44V36H4Z M24 10V27 M9 36V40M39 36V40'],['Fotel',75,'M13 25V10Q24 4 35 10V25 M9 19H16V28H32V19H39V35H9Z M15 35L13 41M33 35L35 41'],['Narożnik',230,'M4 13H44V40H31V29H4Z M4 20H37V40 M15 20V29M25 20V29 M31 30H44'],['Materac',120,'M4 26L21 8L44 18L27 36Z M4 26V32L27 42L44 24V18M27 36V42M19 18L21 19M26 21L28 22'],['Dywan',18,'M5 12H43V36H5Z M9 16H39V32H9Z M24 18L32 24L24 30L16 24Z M1 16H5M1 22H5M1 28H5M1 34H5M43 16H47M43 22H47M43 28H47M43 34H47'],['Wykładzina',12,'M7 34L22 11H43L29 34Z M7 34A5 5 0 0 0 17 34A5 5 0 0 0 7 34 M17 34L30 12M12 39H30L43 17V11']];
const counts=prices.map((_,i)=>Math.min(i<4?12:300,Math.max(0,parseInt((params.get('ile')||'').split(',')[i],10)||0)));
if(!counts.some(Boolean))counts[params.get('item')==='4'?4:0]=params.get('item')==='4'?5:1;
const areas=[60,100];if(mode<2&&params.get('m')){$('#area').value=params.get('m');areas[mode]=+$('#area').value}
const extras=[[['Mycie okien (do 3)',60],['Piekarnik',40],['Lodówka',35]],[['Przeszklenia',90],['Aneks kuchenny',55],['Wnętrza szafek',45]],[['Impregnacja',50],['Dodatkowe odplamianie',30]]];
prices.forEach(([name,price,path],i)=>{
 const el=document.createElement('div');el.className='cu-piece';
 el.innerHTML='<button class="pick" aria-label="Dodaj '+name+'"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="'+path+'"/></svg>'+name+'<small>'+price+' zł / '+(i<4?'szt.':'m²')+'</small></button><div><button aria-label="Odejmij '+name+'">−</button><output></output><button aria-label="Dodaj jeden · '+name+'">+</button></div>';
 if(i>=4){
 const field=document.createElement('input');field.inputMode='numeric';field.maxLength=3;field.setAttribute('aria-label',name+' — metraż w m²');
 field.onfocus=()=>field.select();
 field.oninput=()=>{counts[i]=Math.min(300,Number(field.value.replace(/[^0-9]/g,'')));render()};
 field.onblur=()=>field.value=counts[i];
 el.querySelector('output').replaceWith(field);
 }
 el.querySelectorAll('button').forEach((b,k)=>b.onclick=()=>{counts[i]+=k===1?-1:1;render()});$('#pieces').append(el);
});
function render(){
 const laundry=mode===2,lines=[],charge=(desc,n)=>lines.push([desc,n]);
 all('.cu-tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
 $('#pieces').hidden=!laundry;$('#space').hidden=laundry;
 if(full)$('#cleaning').hidden=laundry;
 if(laundry){
 all('.cu-piece').forEach((el,i)=>{
 const n=counts[i],buttons=el.querySelectorAll('button');el.classList.toggle('chosen',n>0);
 buttons[1].disabled=!n;buttons[0].disabled=buttons[2].disabled=n>=(i<4?12:300);
 if(i<4)el.querySelector('output').textContent=n;
 else {const field=el.querySelector('input');if(field.value||field!==document.activeElement)field.value=n}
 if(n)charge(prices[i][0]+' × '+n+(i>=4?' m²':''),prices[i][1]*n);
 });
 }else{
 const m=areas[mode],kind=full?$('#kind').selectedIndex:0,rate=[[4,6,9],[3,5,8]][mode][kind];
 $('#meters').textContent=m+' m²';$('#area').setAttribute('aria-valuetext',m+' metrów kwadratowych');
 $('#area').style.setProperty('--progress',((m-20)/280*100)+'%');
 charge(names[mode]+' · '+m+' m² × '+rate+' zł',rate*m);
 }
 const valid=lines.length>0;
 if(full&&valid)all('#extras input').forEach((x,i)=>{if(x.checked)charge(...extras[mode][i])});
 const total=lines.reduce((sum,x)=>sum+x[1],0);
 $('#total').textContent=valid?total.toLocaleString('pl-PL')+' zł':'—';
 $('#rate').textContent=!valid?'Dodaj przynajmniej jedną pozycję.':full?'Cena orientacyjna · stawki demonstracyjne':laundry?'Przykładowa cena za wybrane pozycje.':'Stawka demo '+(mode===0?4:3)+' zł/m² · sprzątanie bieżące';
 if(!full){
 const q=new URLSearchParams({zakres:modes[mode],...(laundry?{ile:counts.join(',')}:{m:areas[mode]})});
 for(const a of all('a[href*="jak-zamowic"]')){
 a.href=valid?'jak-zamowic/?'+q+'#formularz':'jak-zamowic/?zakres=pranie#formularz';
 }
 $('.mobile-cta').hidden=!valid||$('#next').getBoundingClientRect().top<innerHeight&&$('#next').getBoundingClientRect().bottom>0;$('#next').setAttribute('aria-disabled',String(!valid));$('#next').onclick=e=>{if(!valid)e.preventDefault()};
 $('.mobile-cta').href=$('#next').href;$('.mobile-cta').onclick=$('#next').onclick;
 return;
 }
 $('#lines').innerHTML=lines.map(([text,cost])=>'<div class="cu-between"><span>'+text+'</span><b>'+cost+' zł</b></div>').join('');
 const term=date&&hour?date+' · '+hour:'Termin do ustalenia';$('#slot').textContent=term;$('#clear-day').hidden=!date;
 $('.cu-jump').textContent=(valid?total+' zł · ':'')+'Do zapytania ↓';
 $('#details button').disabled=!valid;
 summary=[names[mode],...(laundry?[]:[$('#kind').value+' · '+$('#freq').value]),...lines.map(x=>x[0]+' — '+x[1]+' zł'),term,'Szacunkowo za wizytę · '+total+' zł'].join('\n');
}
function change(i){
 mode=i;if(i<2)$('#area').value=areas[i];
 if(full){
 $('#extras').innerHTML=extras[i].map(([n,c])=>'<label><input type="checkbox">'+n+'<b>+'+c+' zł</b></label>').join('');
 $('#details textarea').placeholder=i===2?'Materiał, plamy, wymiary…':'Pomieszczenia, dostęp, szczegóły…';
 }else{
 const captions=['Mieszkanie','Biuro','Pranie tapicerki'];
 $('#clean').src='assets/'+['hero-living','office-space','upholstery-detail'][i]+'.webp';$('#clean').alt=captions[i]+(i<2?' po sprzątaniu':'');
 $('#compare').hidden=i===2;
 if(i<2){$('#before').src='assets/before'+i+'.webp';$('#before').alt=captions[i]+' przed sprzątaniem'}
 $('#legend').textContent=i===2?'Wybierz meble i liczbę sztuk':'Przesuń suwak · wizualizacja';
 }
 render();
}
all('.cu-tabs button').forEach((b,i)=>b.onclick=()=>{if(mode!==i)change(i)});
$('#area').oninput=e=>{areas[mode]=+e.target.value;render()};
if(full){
 $('#kind').selectedIndex=params.get('typ')==='1'?1:0;
 for(const el of all('#extras,#kind,#freq'))el.onchange=render;
 function btn(parent,text,fn){
 const b=document.createElement('button');b.textContent=text;b.setAttribute('aria-pressed','false');
 b.onclick=()=>{for(const t of b.parentNode.children)t.setAttribute('aria-pressed',String(t===b));fn();render()};$(parent).append(b);return b
 }
 const day=new Date();
 for(let i=0;i<5;i++){
 do{day.setDate(day.getDate()+1)}while(day.getDay()===0);
 const caption=day.toLocaleDateString('pl-PL',{weekday:'short',day:'numeric',month:'short'});
 const db=btn('#days',caption,()=>{date=caption;hour='';$('#times').replaceChildren();['08:00','12:00','16:00'].forEach((t,j)=>{const b=btn('#times',t,()=>hour=t);if(j===i%3){b.disabled=true;b.title='Zajęty'}})});
 const [dow,...rest]=caption.split(' ');db.textContent=dow.replace(',','');const sub=document.createElement('small');sub.textContent=rest.join(' ');db.append(sub);
 }
 $('#details').onsubmit=e=>{
 e.preventDefault();if(date&&!hour){$('#times button:not(:disabled)').focus();$('#slot').textContent='Wybierz godzinę wizyty.';return}
 $('#receipt').textContent=[summary,...new FormData(e.target).values()].filter(Boolean).join('\n');openDialog($('#cu-review'));
 };
 $('#clear-day').onclick=()=>{date=hour='';$('#times').replaceChildren();all('#days button').forEach(b=>b.setAttribute('aria-pressed','false'));render()};
}else{
 $('#compare input').oninput=e=>$('#compare').style.setProperty('--split',e.target.value+'%');
 new IntersectionObserver(([e])=>$('.mobile-cta').hidden=e.isIntersecting||$('#next').getAttribute('aria-disabled')==='true').observe($('#next'));
}
change(mode);
})();
