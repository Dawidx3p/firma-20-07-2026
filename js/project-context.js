(()=>{
const names={"kairox": "KAIROX", "bieg-rzeczy": "Bieg Rzeczy", "czysty-uklad": "Czysty Układ", "sloj-i-forma": "Słój i Forma", "galeria-klik": "Galeria Klik", "my-trip-world": "My Trip World", "archiwum-sledcze": "Archiwum Śledcze", "amo": "AMO", "sygnet": "Sygnet KAIROX", "display": "KAIROX Display", "digital-id": "KAIROX Digital ID", "animacja": "Animacja strony głównej", "lena": "Z ręki czy zza biurka?", "biuro": "To biuro nie istnieje"};
const id=new URLSearchParams(location.search).get("projekt");
if(!Object.hasOwn(names,id))return;
const field=document.querySelector("#challenge");
document.querySelector('[for="challenge"]').textContent="Co z projektu chcesz wykorzystać u siebie?";
document.querySelector(".contact-step-label").textContent="Projekt · "+names[id];
document.querySelector(".contact-wizard-progress li").textContent="1. Projekt";
if(!field.value)field.value="Interesuje mnie projekt podobny do „"+names[id]+"”. ";
})();