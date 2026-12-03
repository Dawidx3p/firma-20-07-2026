import { formatTokens } from './chat-format.mjs';
const normalize = value => value.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const rules = [
  [/wizualiz|pierwsz\w* ekran/, '/wizualizacja'],
  [/przyklad\w* audyt|audyt\w* przyklad/, '/audyt-komunikacji#przykladowy-audyt'],
  [/audyt/, '/audyt-komunikacji'],
  [/partnerstw|miesieczn\w* opiek|stal\w* opiek|abonament/, '/partnerstwo'],
  [/stron\w* start|stron\w* dla firm/, '/modele-wspolpracy#model-start'],
  [/stron\w* kampani|landing|stron\w* komunikacyjn|model\w* wspolprac/, '/modele-wspolpracy'],
  [/o warsztacie/, '/bieg-rzeczy/o-warsztacie/'],
  [/z czym przyjechac/, '/bieg-rzeczy/z-czym-przyjechac/'],
  [/bieg rzeczy/, '/realizacje#bieg-rzeczy'],
  [/czysty uklad/, '/realizacje#czysty-uklad'],
  [/sloj i forma/, '/realizacje#sloj-i-forma'],
  [/galeria klik/, '/realizacje#galeria-klik'],
  [/my trip world/, '/realizacje#my-trip-world'],
  [/archiwum sledcze/, '/realizacje#archiwum-sledcze'],
  [/\bamo\b/, '/realizacje#amo'],
  [/dlaczego (?:wiekszosc )?stron\w* nie sprzedaj/, '/dlaczego-strony-nie-sprzedaja'],
  [/jak klient podejmuje decyzj/, '/jak-klient-podejmuje-decyzje'],
  [/bled\w* komunikacyjn/, '/bledy-komunikacyjne-firm-uslugowych'],
  [/dlaczego nie zaczyn|dlaczego zaczyn.*strateg/, '/dlaczego-nie-zaczynamy-od-designu'],
  [/stron\w* (?:internetowa )?(?:to nie wizytowka|jako narzedzie)/, '/strona-jako-narzedzie-komunikacji'],
  [/artykul|przeczyta/, '/artykuly'],
  [/realizac|portfolio|wasz\w* projekt|obejrz.*projekt/, '/realizacje'],
  [/metod|proces|strateg|jak.*wspolprac|przygotowac.*prac/, '/metoda'],
  [/dawid|zalozyciel/, '/dla-firm/#zalozyciel'],
  [/prywatn|dane osobow/, '/polityka-prywatnosci'],
  [/cookie/, '/polityka-cookies'],
  [/kontakt|porozmawiac|napisac/, '/formularz-kontaktowy'],
  [/ofert|cen[ayie]|koszt.*stron|now\w* stron|potrzebuj.*stron/, '/modele-wspolpracy'],
];
function topic(text, includeGeneric = true) {
  const matches = rules.slice(0, -1).filter(([pattern]) => pattern.test(normalize(text)));
  // Several services in a comparison should lead to their common overview.
  const servicePaths = new Set(matches.map(([, path]) => path).filter(path => ['/partnerstwo', '/modele-wspolpracy#model-start', '/audyt-komunikacji', '/modele-wspolpracy'].includes(path)));
  return servicePaths.size > 1 ? '/modele-wspolpracy' : matches[0]?.[1] || (includeGeneric && rules.at(-1)[0].test(normalize(text)) ? rules.at(-1)[1] : undefined);
}
export function withReference(reply, message, history = [], referencePath = null) {
  if (/^(?:czesc|hej|witam|dzien dobry|dziekuje|dzieki|ok|dobrze|super)[!.,\s]*$/.test(normalize(message.trim()))) return reply;
  const current = topic(message, false);
  const lastUser = history.filter(item => item.role === 'user').at(-1)?.content;
  const followUp = /^(?:a\s+)?(?:ile|co|jak|czy|kiedy)|\b(?:cen[ayie]|koszt|termin|zakres)\b/.test(normalize(message));
  const existing = formatTokens(reply).find(token => token.type === 'link')?.href;
  const path = referencePath || current || (followUp && lastUser && topic(lastUser)) || existing || topic(message) || topic(reply);
  if (!path) return reply;
  // Discard an unfinished/generated footer: the URL is appended outside the model's token budget.
  const body = reply.replace(/\s*(?:wiecej informacji|więcej informacji)(?: znajdziesz tu)?\s*:[\s\S]*$/i, '').trim();
  const clean = formatTokens(body).map(token => token.type === 'link'
    ? (/^https:\/\//.test(token.text) ? '' : token.text)
    : token.type === 'strong' ? `**${token.text}**` : token.text).join('').trim();
  return [clean, `Więcej informacji znajdziesz tu: https://kairox.pl${path}`].filter(Boolean).join('\n\n');
}
