const sets = [...document.querySelectorAll('main > .portfolio-set')];
const galleries = sets.map(set => set.querySelector('.gallery'));
const cards = galleries.flatMap(gallery => [...gallery.children]);
const filters = [...document.querySelectorAll('.filters a')];
const results = document.querySelector('#results');
const pageSize = 4;
const getFilterHash = () => location.hash === '#digital-id' ? '#aplikacje' : location.hash;
let activeCategory;

function renderWorks(resetPosition = false) {
  if (location.hash === '#digital-id') history.replaceState(history.state, '', '#aplikacje');
  const active = filters.find(link => link.hash === location.hash) ?? filters[0];
  const category = active.hash.slice(1);
  let count = 0;
  activeCategory = active;
  const orderedCards = category === 'aplikacje'
    ? [...cards].sort((a, b) => Number(b.dataset.appPriority ?? 0) - Number(a.dataset.appPriority ?? 0))
    : cards;
  for (const card of orderedCards) {
    const matches = category === 'wszystkie' || card.dataset.category === category;
    card.hidden = !matches;
    if (matches) galleries[Math.floor(count++ / pageSize)].append(card);
    else card.querySelector('video')?.pause();
  }
  const setCount = Math.ceil(count / pageSize);
  sets.forEach((set, index) => {
    set.hidden = index >= setCount;
    set.setAttribute('aria-label', 'Zestaw ' + (index + 1) + ' z ' + setCount);
  });
  for (const filter of filters) {
    if (filter === active) filter.setAttribute('aria-current', 'true');
    else filter.removeAttribute('aria-current');
  }
  results.textContent = active.textContent + '. Liczba prac: ' + count +
    '. Liczba zestawów: ' + setCount + '.';

  if (resetPosition) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.dispatchEvent(new Event('kairox:views-changed'));
  }
}

for (const filter of filters) {
  filter.addEventListener('click', () => {
    if (filter === activeCategory && filter.hash === location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  });
}
window.addEventListener('hashchange', () => {
  if (!location.hash || filters.some(filter => filter.hash === getFilterHash())) renderWorks(true);
});
renderWorks();

document.querySelector('.categories-button').addEventListener('click', () => {
  // Use the shared controller's existing Home command to cancel any queued move.
  const homeKey = new KeyboardEvent('keydown', { key: 'Home', cancelable: true });
  if (window.dispatchEvent(homeKey)) window.scrollTo({ top: 0, behavior: 'instant' });
  activeCategory.focus({ preventScroll: true });
});
