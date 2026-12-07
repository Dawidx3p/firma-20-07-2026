(() => {
  "use strict";
  const fallback = document.querySelector("#open-chat");
  const status = document.querySelector("#entry-chat-status");
  if (!fallback || !status) return;
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.id = fallback.id;
  trigger.className = fallback.className;
  trigger.textContent = fallback.textContent;
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-expanded", "false");
  fallback.replaceWith(trigger);

  const load = (src) => new Promise((resolve, reject) => {
    const script = document.createElement("script");
    function fail() {
      clearTimeout(timer);
      script.remove();
      reject(new Error("Chat script unavailable"));
    }
    const timer = setTimeout(fail, 12000);
    script.src = src;
    script.onload = () => { clearTimeout(timer); resolve(); };
    script.onerror = fail;
    document.body.append(script);
  });

  async function getWidget() {
    if (!document.getElementById("kairox-chat")) {
      if (!window.KAIROX_CHAT_CONFIG) await load("/js/chat-config.js");
      await load("/js/chat.js?v=f0544380a27f");
    }
    const widget = document.getElementById("kairox-chat");
    const panel = widget?.querySelector("#kx-chat-panel");
    const launcher = widget?.querySelector(".kx-chat-launcher");
    if (!panel || !launcher) throw new Error("Chat widget unavailable");
    return { panel, launcher };
  }

  let observer;
  trigger.addEventListener("click", async () => {
    trigger.disabled = true;
    status.hidden = true;
    try {
      const { panel, launcher } = await getWidget();
      trigger.setAttribute("aria-controls", panel.id);
      if (!observer) {
        panel.querySelector("#kx-chat-title").textContent = "W czym możemy pomóc?";
        observer = new MutationObserver(() => {
          trigger.setAttribute("aria-expanded", String(!panel.hidden));
          if (panel.hidden) trigger.focus({ preventScroll: true });
        });
        observer.observe(panel, { attributes: true, attributeFilter: ["hidden"] });
      }
      if (panel.hidden) launcher.click();
    } catch {
      const contact = fallback.cloneNode();
      contact.removeAttribute("id");
      contact.textContent = "napisz do nas";
      status.replaceChildren("Czat nie załadował się. Spróbuj ponownie albo ", contact, ".");
      status.hidden = false;
    } finally {
      trigger.disabled = false;
    }
  });
})();
