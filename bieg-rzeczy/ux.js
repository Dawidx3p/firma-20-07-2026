(()=>{
const {topic,car,problem,contact}=form.elements;
const examples={
 kontrolka:['Jaki symbol lub komunikat widzisz?','Po uruchomieniu auta świeci się kontrolka silnika.'],
 stukanie:['Kiedy słychać dźwięk i skąd dochodzi?','Od tygodnia słyszę stukanie z przodu na nierównościach.'],
 drgania:['Gdzie i kiedy czuć drgania?','Czuję drgania kierownicy podczas jazdy.'],
 hamowanie:['Co zmieniło się podczas hamowania?','Podczas hamowania słyszę pisk z tyłu auta.'],
 klimatyzacja:['Co zauważasz po włączeniu klimatyzacji?','Nawiew działa, ale powietrze pozostaje ciepłe.'],
 serwis:['Jaki jest przebieg i kiedy był ostatni serwis?','Auto ma 85 tys. km. Ostatni przegląd był rok temu.'],
 diagnostyka:['Co chcesz sprawdzić?','Silnik pracuje nierówno po uruchomieniu.'],
 zawieszenie:['Co zauważasz podczas jazdy?','Na nierównościach słychać stukanie z lewej strony.'],
 olej:['Co chcesz wymienić i jaki jest przebieg?','Proszę o wymianę oleju i filtrów przy przebiegu 80 tys. km.'],
 mechanika:['Co wymaga sprawdzenia?','Proszę o sprawdzenie sprzęgła.'],
 opony:['Podaj rozmiar i rodzaj usługi, jeśli je znasz.','Sezonowa wymiana opon 205/55 R16.'],
 inne:['Opisz krótko, co się dzieje i od kiedy.','Od dwóch dni nie działa podnośnik szyby kierowcy.']
};
let sample='';
function refresh(){
 if(problem.value===sample)problem.value='';
 sample='';
 document.querySelector('#hint').textContent=examples[topic.value][0];
 problem.required=topic.value==='inne';
 problem.placeholder=problem.required?'Wpisz opis':'Dodatkowe szczegóły (opcjonalnie)';
 for(const field of [problem,contact,car])field.setCustomValidity('');
}
function choose(key){
 topic.value=Object.hasOwn(examples,key)?key:'inne';refresh();
}
choose(new URLSearchParams(location.search).get('temat'));
topic.onchange=refresh;
document.querySelectorAll('[data-topic]').forEach(a=>a.onclick=()=>{choose(a.dataset.topic);topic.focus({preventScroll:true})});
document.querySelector('#sample').onclick=()=>{
 if(!car.value)car.value='Skoda Octavia, 2017';
 if(!problem.value){sample=examples[topic.value][1];problem.value=sample}
 if(!contact.value)contact.value='kierowca@example.com';
 for(const field of [car,problem,contact])field.dispatchEvent(new Event('input'));
};
for(const field of [car,problem,contact])field.oninput=()=>field.setCustomValidity('');
form.addEventListener('submit',e=>{
 const invalid=[car,problem,contact].find(x=>x.required&&!x.value.trim());
 const badContact=!/^(?:[^\s@]+@[^\s@]+\.[^\s@]+|\+?\d{7,15})$/.test(contact.value.trim().replace(/(?<=\d)[ -](?=\d)/g,''));
 if(invalid||badContact){
 e.preventDefault();e.stopImmediatePropagation();
 const field=invalid||contact;field.setCustomValidity(invalid?'Uzupełnij to pole.':'Wpisz numer telefonu lub adres e-mail.');field.reportValidity();return;
 }
 const list=document.querySelector('#review');list.replaceChildren();
 for(const [key,val] of [['Temat',topic.selectedOptions[0].text],['Auto',car.value],['Opis',problem.value],['Kontakt',contact.value]]){
 if(!val.trim())continue;const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=val;list.append(dt,dd)}
},true);
document.querySelector('#restart').onclick=()=>{form.reset();choose('inne');dialog.close();document.querySelector('.br-start').scrollIntoView();if(location.protocol!=='file:')history.replaceState(null,'',location.pathname)};
const sticky=document.querySelector('.mobile-cta'),blocks=new Set();
const observer=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting)blocks.add(e.target);else blocks.delete(e.target);
 sticky.hidden=blocks.size>0;
});
observer.observe(document.querySelector('#kontakt'));
observer.observe(document.querySelector('.br-choices'));
})();