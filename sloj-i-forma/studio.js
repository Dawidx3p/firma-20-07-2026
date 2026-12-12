(()=>{
const $=s=>document.querySelector(s), base=$('.sf-lead')?'':'../';
const projects=[
 ['kitchen-hero',1,'Kuchnia z wyspą','Dębowy fornir, jasny kamień i wyspa z miejscem na poranną kawę.'],
 ['3',2,'Szafa z wnęką','Matowe fronty w kolorze lnu otaczają otwartą niszę z dębu.'],
 ['9',4,'Komoda na nóżkach','Odnowiony fornir i polerowane uchwyty z mosiądzu.'],
 ['2',3,'Czytelnia przy oknie','Siedzisko między regałami skrywa dodatkowe szuflady.'],
 ['0',1,'Kuchnia w oliwce','Oliwkowe szafki pod oknem łączą się z wysoką zabudową z dębu.'],
 ['10',4,'Krzesło gięte','Ciemna rama z giętego drewna i wymieniona plecionka siedziska.'],
 ['wardrobe-concept',2,'Dębowy przedpokój','Podświetlana wnęka z miejscem na płaszcze i siedziskiem.'],
 ['1',1,'Orzech i kamień','Wysokie fronty z orzecha i szeroka wyspa z trawertynu.'],
 ['11',4,'Witryna z przeszkleniem','Odświeżona rama i okucia z zachowaniem podziału szyb.'],
 ['4',3,'Biblioteka z orzecha','Regał na całą ścianę z zamykanymi szafkami u dołu.'],
 ['5',3,'Szafka pod umywalkę','Podwieszana szafka z szufladami i wycięciem na syfon.'],
 ['6',3,'Biurko we wnęce','Blat od ściany do ściany, szuflady i półka z oświetleniem.'],
 ['7',3,'Ryflowana komoda','Pionowe frezy podkreślają rytm frontów niskiej zabudowy.'],
 ['restoration-detail',4,'Odnowienie frontów','Odtworzenie koloru i zabezpieczenie krawędzi drewnianego frontu.']
];
const cats=['Wszystkie','Kuchnie','Szafy','Zabudowy','Renowacja'], tones=['Dąb','Orzech','Oliwka','Len'],shine=['Mat','Satyna'];
const img=p=>base+'assets/'+p[0]+'.webp', scope=p=>p[1]===4?'renowacja':'nowe';
const url=(p,t='',s='')=>base+'proces-i-zapytanie/?'+new URLSearchParams({zakres:scope(p),projekt:p[0],...(t?{kolor:t,polysk:s}:{})})+'#formularz';
if($('.sf-cover')){
 let i=0;
 $('.sf-cover').querySelectorAll('button').forEach((b,k)=>b.onclick=()=>{
 i=(i+(k?1:3))%4;const p=projects[i];$('.sf-cover img').src=img(p);$('.sf-cover img').alt=p[2];$('.sf-cover span').textContent='0'+(i+1)+' / 04　 '+p[2]});
}
const range=$('.sf-compare input');
if(range)range.oninput=()=>range.parentNode.style.setProperty('--pos',range.value+'%');
const gallery=$('#projekty');
if(gallery){
 const items=projects.filter(p=>gallery.dataset.scope==='all'||scope(p)===gallery.dataset.scope);
 const grid=$('.sf-grid'),more=$('.sf-more'),detail=$('#sf-detail');
 function show(p){
 $('#sf-detail img').src=img(p);$('#sf-detail img').alt=p[2];$('#sf-name').textContent=p[2];
 $('#sf-detail p').textContent=p[3];$('#sf-detail .sf-tag').textContent=cats[p[1]]+' · wizualizacja';
 let tone=['1','4','9','10','11'].includes(p[0])?1:p[0]==='0'?2:p[0]==='3'?3:0,finish=0;
 function refresh(){
 $('.sf-chip').className='sf-chip tone'+tone+(finish?' satin':'');
 $('#sf-detail a').href=url(p,tones[tone],shine[finish]);
 for(const [id,index] of [['#sf-tone',tone],['#sf-shine',finish]])$(id).querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
 }
 for(const [id,list] of [['#sf-tone',tones],['#sf-shine',shine]]){
 $(id).replaceChildren();list.forEach((v,i)=>{const b=document.createElement('button');b.textContent=v;b.onclick=()=>{if(id==='#sf-tone')tone=i;else finish=i;refresh()};$(id).append(b)})}
 refresh();openDialog(detail);detail.scrollTop=0;
 }
 function render(cat){
 if($('.sf-lead'))$('.mobile-cta').href='proces-i-zapytanie/'+(cat===4?'?zakres=renowacja':'')+'#formularz';
 const visible=items.filter(p=>!cat||cat===p[1]);
 grid.replaceChildren();
 function add(p){
 const el=document.createElement('article');
 el.innerHTML='<button><img loading="lazy" src="'+img(p)+'" alt=""><span>'+p[2]+'</span></button><a href="'+url(p)+'">Chcę podobny projekt ↗</a>';
 el.querySelector('button').onclick=()=>show(p);grid.append(el);
 }
 visible.slice(0,6).forEach(add);
 more.hidden=visible.length<=6;more.textContent='Pokaż pozostałe ('+(visible.length-6)+') ↓';
 more.onclick=()=>{visible.slice(6).forEach(add);more.hidden=true;grid.children[6].querySelector('button').focus({preventScroll:true})};
 }
 if(items.length>4)cats.forEach((name,i)=>{
 const n=items.filter(p=>!i||i===p[1]).length;if(!n)return;
 const b=document.createElement('button');b.textContent=name+' '+n;b.setAttribute('aria-pressed',String(!i));
 b.onclick=()=>{for(const t of b.parentNode.children)t.setAttribute('aria-pressed',String(t===b));render(i)};
 $('.sf-tabs').append(b)});
 render(0);
}
if(form){
 const q=new URLSearchParams(location.search),p=projects.find(x=>x[0]===q.get('projekt'));
 if(!p||service.value!==scope(p))return;
 const t=q.get('kolor'),s=q.get('polysk'),name=p[2]+(tones.includes(t)&&shine.includes(s)?' · '+t+' · '+s:'');
 const room=form.elements.room,furniture=form.elements.furniture;
 if(p[1]===4)furniture.value=p[2];else room.selectedIndex=p[1]-1;
 const note=document.createElement('div');note.className='sf-note';
 note.innerHTML='<img alt="" src="'+img(p)+'"><strong>'+name+'</strong><button type="button">Usuń</button>';
 $('.form-progress').after(note);
 const summary=document.createElement('p');summary.textContent=name;$('#request-title').after(summary);
 function clear(){
 note.remove();summary.remove();if(furniture.value===p[2])furniture.value='';if(p[1]!==4&&room.selectedIndex===p[1]-1)room.selectedIndex=0;
 if(location.protocol!=='file:')history.replaceState(null,'','?zakres='+service.value+'#formularz');
 service.removeEventListener('change',clear);
 }
 note.querySelector('button').onclick=clear;service.addEventListener('change',clear);
}
})();
