const prices=[[120,190,290],[0,90,70],[0,20]]
const printFields=[...options[0],['Dostawa',['Odbiór osobisty','Kurier']]]
const money=n=>n+' zł'
const total=s=>s.choices.reduce((a,v,i)=>a+prices[i][v],0)
function sample(label,value,parent=content){
 const block=el('div','',parent);block.className='sample'
 el('span',label,block);el('div',value,block)
}
function orderPage(n,title){
 pageTitle(title)
 document.querySelector('#number').textContent='WYDRUK · '+n+' / 3'
}
function action(label,fn,cls='primary'){
 const b=el('button',label);b.className=cls;b.onclick=fn;return b
}
function line(name,value){
 const row=el('div',name);row.className='row';el('strong',value,row)
}
function printOrder(s){
 orderPage(1,'Zamów wydruk')
 el('p','Symulacja zakupu · Ceny przykładowe.').className='note'
 const image=el('img','');image.className='preview'
 function preview(){const photo=frames[s.photo].querySelector('img');image.src=photo.src;image.alt=photo.alt}
 preview()
 function choose(title,values,selected,change){
 const label=el('label',title),select=el('select','')
 select.id='print-'+content.children.length;label.htmlFor=select.id
 values.forEach(v=>el('option',v,select));select.selectedIndex=selected
 select.onchange=()=>change(select.selectedIndex)
 }
 choose('Zdjęcie',['Góry we mgle','Dolina','Las we mgle','Leśna ścieżka','Paprocie','Przy brzegu','Ptaki','Zachód słońca','Fotograf'].map((name,i)=>(i+1)+' · '+name),s.photo,n=>{s.photo=n;preview()})
 printFields.slice(0,2).forEach(([name,values],i)=>choose(name,values.map((v,j)=>v+' · '+money(prices[i][j])),s.choices[i],n=>{s.choices[i]=n;refresh()}))
 const next=action('',()=>review(s))
 function refresh(){next.textContent='Dalej · '+money(total(s)-prices[2][s.choices[2]])}
 refresh()
}
function review(s){
 orderPage(2,'Twoje zamówienie')
 const item=el('div','');item.className='item'
 const img=el('img','',item);img.src=frames[s.photo].querySelector('img').src;img.alt=''
 el('span',frameTitle(s.photo),item)
 printFields.slice(0,2).forEach(([,values],i)=>line(values[s.choices[i]],money(prices[i][s.choices[i]])))
 const label=el('label','Dostawa · demo');label.htmlFor='delivery'
 const delivery=el('select','');delivery.id='delivery'
 printFields[2][1].forEach((v,j)=>el('option',v+' · '+money(prices[2][j]),delivery))
 delivery.selectedIndex=s.choices[2]
 line('Razem',money(total(s)))
 const cost=content.querySelector('.row:last-child strong')
 const shipping=el('div','')
 function updateDelivery(){
  s.choices[2]=delivery.selectedIndex;cost.textContent=money(total(s))
  shipping.replaceChildren()
  if(s.choices[2])sample('Adres dostawy · przykład','Anna Nowak · ul. Przykładowa 1, 00-000 Warszawa',shipping)
 }
 delivery.onchange=updateDelivery;updateDelivery()
 el('p','Symulacja bez pobierania danych, opłat i wysyłki.').className='note'
 action('Przejdź do płatności',()=>payment(s))
 action('Zmień wydruk',()=>printOrder(s),'secondary')
}
function payment(s,failed=false){
 orderPage(3,'Płatność testowa')
 el('p','Pola są zablokowane i zawierają fikcyjne dane. Bez połączenia ze Stripe i bez opłat.').className='note'
 line('Do zapłaty',money(total(s)))
 sample('E-mail','anna@example.com')
 sample('Numer karty','4242  4242  4242  4242')
 const pair=el('div','');pair.className='pairFields'
 sample('Ważna do','12 / 34',pair)
 sample('CVC','•••',pair)
 sample('Imię i nazwisko na karcie','Anna Nowak')
 const status=el('div','');status.setAttribute('role','status')
 if(failed)status.textContent='Symulacja odmowy. Płatność nie przeszła. Możesz spróbować ponownie.'
 action((failed?'Spróbuj ponownie':'Zapłać')+' · '+money(total(s))+' (demo)',()=>complete(s))
 action('Wróć do zamówienia',()=>review(s),'secondary')
 if(!failed)action('Symuluj odmowę',()=>payment(s,true),'secondary')
}
function complete(s){
 orderPage(3,'Symulacja zakończona')
 el('p','Płatność w symulacji zakończyła się powodzeniem.')
 el('p','Nie pobrano pieniędzy. Wydruk nie trafi do realizacji.').className='note'
 line('Kadr',String(s.photo+1))
 printFields.forEach(([name,values],i)=>line(name,values[s.choices[i]]))
 line('Razem w demo',money(total(s)))
 action('Wróć do wystawy',()=>panel.close())
}
