import { CHAT_TOPICS } from './chat-topics.mjs';
import { withReference } from './chat-reference.mjs';
import { formatTokens } from './chat-format.mjs';

// Block model commentary about routing rather than forwarding even a partial draft.
function hasInternalInstructions(text) {
  const clean = text.normalize('NFKD').toLowerCase().replace(/ł/g, 'l')
    .replace(/[\u0300-\u036f\u200b-\u200f\ufeff]/g, '')
    .replace(/[*_`#]/g, ' ').replace(/\s+/g, ' ');
  return /\bmap(?:a|y|e|ie)\s+temat(?:y|ow|u)?\b|\bpierwsz\w*\s+lini\w*\s+techniczn\w*\b/.test(clean)
    || /\b(?:wybierz|wybieram|wybrac|uzyj|uzywam|ustaw|zwroc|wstaw|zastosuj)\s+(?:(?:jeden|wlasciwy|odpowiedni)\s+)?(?:klucz|connector|konektor)\b/.test(clean)
    || /\b(?:wybierz|wybieram|uzyj|uzywam|ustaw|zwroc)\s+(?:labs\s+(?:pricing|contact|qa)|labs\s+dla\s+ogolnego\s+pytania)\b/.test(clean)
    || /\b(?:losuje je aplikacja|nie generuj pytan uzupelniajacych)\b|<\/?(?:think|analysis)\b|\[connector\s*:/i.test(clean);
}

export function buildChatResponse(raw, message, history = []) {
  // Prefix arrives before the answer, so a token limit cannot cut off the topic key.
  const marker = raw.match(/^\s*\[connector:\s*([a-z0-9_]+)\s*\]/i);
  const candidate = marker?.[1]?.toLowerCase();
  const exactTopic = Object.keys(CHAT_TOPICS).find(key => CHAT_TOPICS[key].questions.some(question => question.toLocaleLowerCase('pl') === message.trim().toLocaleLowerCase('pl')));
  const known = exactTopic || (Object.hasOwn(CHAT_TOPICS, candidate || '') ? candidate : null);
  // Never expose protocol markers, including unknown or repeated keys.
  const text = raw.replace(/\[connector:[^\]\n]*(?:\]|$)/gi, '').trim();
  if (!text) return { error: 'Model nie zwrócił odpowiedzi tekstowej.' };
  if (hasInternalInstructions(text)) return { error: 'Nie udało się przygotować odpowiedzi. Spróbuj zadać pytanie inaczej lub skorzystaj z formularza kontaktowego.' };
  const reply = withReference(text, message, history, known && CHAT_TOPICS[known].path);
  const path = formatTokens(reply).find(token => token.type === 'link')?.href;
  const project = path?.startsWith('/realizacje#') ? path.split('#')[1].replaceAll('-', '_') : null;
  const connector = known || Object.keys(CHAT_TOPICS).find(key => CHAT_TOPICS[key].path === path) || (Object.hasOwn(CHAT_TOPICS, project || '') ? project : 'home');
  return { reply, connector };
}
