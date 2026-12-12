const privacyButton = document.querySelector("#privacySettings");
const privacyPanel = document.querySelector("#consentBanner");
const closeButton = privacyPanel.querySelector("button");

function closePrivacy() {
  privacyPanel.classList.remove("is-visible");
  privacyPanel.hidden = true;
  privacyButton.focus({ preventScroll: true });
}

privacyButton.addEventListener("click", () => {
  privacyPanel.hidden = false;
  privacyPanel.classList.add("is-visible");
  closeButton.focus({ preventScroll: true });
});
closeButton.addEventListener("click", closePrivacy);
privacyPanel.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closePrivacy();
  if (event.key === "Tab") event.preventDefault();
});

document.querySelector('.site-footer a[href="#top"]')?.addEventListener("click", (event) => {
  event.preventDefault();
  const top = document.getElementById("top");
  top.setAttribute("tabindex", "-1");
  top.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "instant" });
});
