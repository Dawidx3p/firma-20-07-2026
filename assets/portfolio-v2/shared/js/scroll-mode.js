(() => {
  const iPad = /iPad/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const touchTablet = matchMedia("(pointer: coarse)").matches
    && Math.min(screen.width, screen.height) >= 700;

  if (iPad || touchTablet) document.documentElement.classList.add("native-page-scroll");
})();
