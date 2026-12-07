import test from 'node:test';
import assert from 'node:assert/strict';
import { buildChatResponse } from './chat-response.mjs';
import { CHAT_TOPICS } from './chat-topics.mjs';
import { getSuggestions } from './chat-suggestions.mjs';
import { formatTokens } from './chat-format.mjs';
import { existsSync, readFileSync } from 'node:fs';

test('pełny przepływ tematu: metadane, klikalny link i lokalne pytania właściwego projektu', () => {
  for (const [connector, topic] of Object.entries(CHAT_TOPICS)) {
    assert(/^[a-z][a-z0-9_]*$/.test(connector));
    const result = buildChatResponse(`[connector:${connector}]\nPrzykładowa odpowiedź.`, 'Powiedz więcej');
    assert.equal(result.connector, connector);
    assert(!result.reply.includes('[connector:'));
    assert.equal(formatTokens(result.reply).find(t => t.type === 'link')?.href, topic.path);
    assert(getSuggestions('Powiedz więcej', [], result.connector).every(q => topic.questions.includes(q)));
    const [path, anchor] = topic.path.split('#');
    const file = '.' + path + (path.endsWith('/') ? 'index.html' : '.html');
    assert(existsSync(file), file);
    if (anchor) assert(readFileSync(file, 'utf8').includes(`id="${anchor}"`), topic.path);
  }
});
test('brak lub błędny connector nie ujawnia protokołu ani nie blokuje odpowiedzi', () => {
  for (const marker of ['', '[connector:fake]\n', '[connector:__proto__]\n']) {
    const result = buildChatResponse(marker + 'Koszt to 1990 zł. Więcej informacji:', 'Ile kosztuje miesięczna opieka?');
    assert.equal(result.connector, 'partnership');
    assert(result.reply.endsWith('https://kairox.pl/partnerstwo'));
    assert(!result.reply.includes('[connector:'));
  }
  assert(buildChatResponse('[connector:bieg_rzeczy]', 'Hej').error);
});
test('kliknięte pytanie zachowuje temat również przy braku markera lub błędzie klasyfikacji', () => {
  const question = CHAT_TOPICS.sloj_renovation.questions[0];
  for (const marker of ['', '[connector:home]\n']) {
    const result = buildChatResponse(marker + 'To koncepcja podstrony o renowacji.', question);
    assert.equal(result.connector, 'sloj_renovation');
    assert(result.reply.endsWith('https://kairox.pl/sloj-i-forma/renowacja/'));
  }
});

test('wewnętrzne instrukcje nie trafiają do odpowiedzi, także po poprawnym znaczniku', () => {
  for (const raw of [
    'Wybierz klucz labs z mapy TEMATY.',
    '[connector:labs]\nWybierz **klucz** Labs z mapy tematów. Oferujemy wizytówki.',
    '[connector:labs]\nWybierz labs_pricing dla pytania o koszt.',
    '[connector:labs]\nOferta jest dostępna. Pierwsza linia techniczna: labs.',
    '[connector:labs]\n<think>Wybieram temat.</think>W Labs znajdziesz fonty.',
    'Wybieram odpowiedni klucz: labs.',
  ]) {
    const result = buildChatResponse(raw, 'Co oferuje KAIROX Labs?');
    assert.equal(result.reply, undefined, raw);
    assert(result.error.includes('Nie udało się przygotować odpowiedzi.'), raw);
  }
  const good = buildChatResponse('[connector:labs]\nWybierz wizytówkę, jeśli chcesz zebrać linki w jednym miejscu.', 'Co oferuje KAIROX Labs?');
  assert(good.reply.startsWith('Wybierz wizytówkę'));
  assert.equal(good.connector, 'labs');
});

test('zwykły nagłówek klucz nie wycieka i nie usuwa odpowiedzi Labs', () => {
  const cases = [
    'klucz: labs_pricing\nWłasny font kosztuje 20 zł.',
    '**Klucz:** `labs_pricing`\n\nWłasny font kosztuje 20 zł.',
    'Klucz: labs_pricing — Własny font kosztuje 20 zł.',
    'Klucz: labs_pricing Własny font kosztuje 20 zł.',
    '### Klucz tematu: labs_pricing\nWłasny font kosztuje 20 zł.',
    '[connector:labs_pricing]\nKlucz: labs_pricing. Własny font kosztuje 20 zł.',
  ];
  for (const raw of cases) {
    const { reply, connector } = buildChatResponse(raw, 'Jaka jest cena fontu?');
    assert.equal(connector, 'labs_pricing', raw);
    assert(reply.startsWith('Własny font kosztuje 20 zł.'), raw);
    assert(!/klucz|labs_pricing/i.test(reply), raw);
    assert(reply.endsWith('https://kairox.pl/labs/oferta/'), raw);
  }
  assert.equal(buildChatResponse('klucz: labs_pricing', 'Ile kosztuje font?').reply, undefined);
});
