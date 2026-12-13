// Wyłącznie demonstracyjne strony główne
const socialLinks=[
 ['Instagram','https://www.instagram.com/'],
 ['Facebook','https://www.facebook.com/'],
 ['YouTube','https://www.youtube.com/']
]
const services=[
 ['Zamów wydruk','Wydruk','M5 8V3H19V8M5 17H2V8H22V17H19M6 13H18V22H6ZM18 10.5H19'],
 ['Kup licencję','Licencja','M6 2H15L20 7V14M15 2V7H20M11 21H6V2M9 10H15M9 14H11M20 15a3 3 0 1 1-6 0a3 3 0 1 1 6 0M15 18V22L17 20.5L19 22V18'],
 ['Oferta współpracy','Współpraca','M3 4H21V17H12L6 21V17H3ZM7 9H17M7 12H13'],
 ['Social media','Social','M8 11L16 6M8 13L16 18M8 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0a3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0a3 3 0 1 1 6 0']
]
const options=[
 [['Format',['30 × 40 cm','40 × 60 cm','60 × 90 cm']],['Oprawa',['Bez ramy','Dąb naturalny','Czarna rama']]],
 [['Zastosowanie',['Strona internetowa','Kampania reklamowa','Publikacja drukowana']],['Terytorium',['Polska','Unia Europejska','Cały świat']],['Okres',['12 miesięcy','3 miesiące','24 miesiące']]],
 [['Rodzaj współpracy',['Reportaż z wyprawy','Zdjęcia dla hotelu','Sesja produktu w plenerze']],['Materiał',['Seria 10 fotografii','Seria 20 fotografii','Zdjęcia i opowieść tekstowa']]]
]
const dock=document.querySelector('#dock')
const viewHeight=()=>Math.min(innerHeight,document.querySelector('#exhibit').clientHeight)
function currentFrame(){
 const mid=viewHeight()/2
 let best=-Infinity,selected=0
 frames.forEach((f,i)=>{
 const r=f.getBoundingClientRect()
 const visible=Math.max(0,Math.min(r.bottom,2*mid)-Math.max(0,r.top))
 const score=visible*r.width-Math.abs(r.y+r.height/2-mid)
 if(score>best){best=score;selected=i}
 })
 return selected
}
function frameTitle(i){return 'Kadr '+(i+1)+' · '+frames[i].querySelector('img').alt}
services.forEach(([title,label,path],i)=>{
 const btn=el('button','',dock)
 btn.setAttribute('aria-label',title);btn.setAttribute('aria-haspopup','dialog')
 btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg><span>'+label+'</span>'
 btn.onclick=()=>{
  trigger=btn;btn.focus({preventScroll:true});collapse()
  document.querySelector('#number').textContent=i===3?'SERWISY':'ZAPYTANIE'
  const state={photo:currentFrame(),choices:[0,0,0]}
  configure(i,state);panel.showModal()
 }
})
function pageTitle(name){
 content.replaceChildren();heading.textContent=name
 panel.querySelector('article').scrollTop=0
 if(panel.open)closer.focus({preventScroll:true})
}
function configure(i,state){
 pageTitle(services[i][0])
 if(i===0)return printOrder(state)
 if(i===3){
  el('p','Demo · To strony główne serwisów. Jan Wydma jest postacią fikcyjną i nie ma w nich profili.').className='note'
  socialLinks.forEach(([label,url])=>{
   const a=el('a',label+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.className='choice social'
   a.setAttribute('aria-label',label+' — strona główna, nowa karta')
  });return
 }
 el('p','Demo · Tylko zapytanie. Bez wysyłki i płatności.').className='note'
 function field(label,values,index,change){
  const name=el('label',label),select=el('select','')
  select.id='wybor-'+content.children.length;name.htmlFor=select.id
  values.forEach(text=>el('option',text,select))
  select.selectedIndex=index;select.onchange=()=>change(select.selectedIndex)
 }
 if(i!==2){
  const img=el('img','');img.className='preview'
  function preview(n){state.photo=n;const src=frames[n].querySelector('img');img.src=src.src;img.alt=src.alt}
  preview(state.photo)
  field('Zdjęcie',frames.map((_,n)=>(n+1)+' · '+(['Góry we mgle','Dolina','Las we mgle','Leśna ścieżka','Paprocie','Przy brzegu','Ptaki','Zachód słońca','Fotograf'][n]||frameTitle(n))),state.photo,preview)
 }
 options[i].forEach(([label,values],j)=>field(label,values,state.choices[j],n=>state.choices[j]=n))
 const next=el('button','Przygotuj wiadomość');next.className='primary';next.onclick=()=>summary(i,state)
}
function summary(i,state){
 pageTitle('Twoje zapytanie')
 el('p','Demo · Nic nie wysłano. Możesz skopiować tekst lub zmienić wybór.').className='note'
 const intro=['Proszę o wycenę wydruku i informację o dostępnych papierach.','Proszę o wycenę licencji i proponowane warunki wykorzystania zdjęcia.','Czy możemy omówić współpracę? Proszę o propozycję zakresu, dostępne terminy i wycenę.'][i]
 const lines=options[i].map(([label,values],j)=>label+': '+values[state.choices[j]])
 if(i!==2)lines.unshift(frameTitle(state.photo))
 const text=el('textarea','');text.readOnly=true;text.rows=10;text.className='summary';text.setAttribute('aria-label','Gotowa wiadomość')
 text.value=['Dzień dobry,',intro,'',...lines,'','Dziękuję i pozdrawiam!'].join('\n')
 const copy=el('button','Kopiuj wiadomość');copy.className='primary'
 const status=el('div','');status.setAttribute('role','status')
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(text.value);status.textContent='Skopiowano wiadomość.'}
  catch{text.focus();text.select();status.textContent='Skopiuj zaznaczoną wiadomość ręcznie.'}
 }
 const edit=el('button','Zmień wybór');edit.className='secondary';edit.onclick=()=>configure(i,state)
}
