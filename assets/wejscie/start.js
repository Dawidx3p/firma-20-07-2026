const chat=document.querySelector('#chat');
document.querySelector('.help').hidden=false;
const opener=document.querySelector('#open-chat');
opener.addEventListener('click',()=>chat.showModal());
chat.addEventListener('close',()=>opener.focus({preventScroll:true}));
const examples={
 audit:['Jeśli masz już stronę, zacznij od audytu komunikacji. Pomoże ustalić, co poprawić bez budowania wszystkiego od nowa.','Zobacz audyt','/audyt-komunikacji'],
 site:['Jeśli potrzebujesz nowej strony dla firmy, porównaj zakresy i wybierz, od czego zacząć.','Porównaj modele współpracy','/modele-wspolpracy'],
 id:['Wizytówki online, fonty i materiały graficzne znajdziesz w Labs. W cenniku możesz zaznaczyć to, czego potrzebujesz.','Zobacz cennik Labs','/labs/oferta/'],
 other:['Jeśli nie wiesz, do której oferty pasuje Twój pomysł, opisz go zespołowi KAIROX.','Skontaktuj się z KAIROX','/formularz-kontaktowy']
};
function show(key){
 const [reply,label,url]=examples[key]??examples.other;
 document.querySelector('#reply').textContent=reply;
 const next=document.querySelector('#next');
 next.textContent=label;next.href=url;
 document.querySelector('#answer').hidden=false;
}
document.querySelectorAll('[data-topic]').forEach(button=>button.addEventListener('click',()=>show(button.dataset.topic)));
document.querySelector('#question').addEventListener('submit',event=>{
 event.preventDefault();
 const q=document.querySelector('#ask').value.trim().toLowerCase();
 if(!q)return;
 show(/wizyt|digital|font|logo|grafi/.test(q)?'id':/audyt|popraw|istniej/.test(q)?'audit':/stron|witryn|www/.test(q)?'site':'other');
});
