(() => {
  const links = document.querySelectorAll('.options .card-link');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const navigationLead = 300;
  let openingLink;
  let navigationTimer;

  function resetOpeningLink() {
    window.clearTimeout(navigationTimer);
    openingLink?.classList.remove('is-opening');
    openingLink = undefined;
  }

  window.addEventListener('pageshow', resetOpeningLink);
  window.addEventListener('hashchange', resetOpeningLink);

  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
          reducedMotion.matches) return;

      if (openingLink) {
        event.preventDefault();
        return;
      }

      link.classList.add('is-opening');
      const animation = link.getAnimations().find(item => item.animationName === 'offer-open');
      if (!animation) {
        link.classList.remove('is-opening');
        return;
      }

      event.preventDefault();
      openingLink = link;
      navigationTimer = window.setTimeout(() => {
        window.location.assign(link.href);
      }, navigationLead);
    });
  }
})();
