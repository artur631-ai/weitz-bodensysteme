/* ===================================================================
   KONTAKT-EINSTELLUNGEN – HIER ÄNDERN
   Alle Knöpfe "Fotos schicken" / "Kontakt" öffnen WhatsApp.
   Der Link steht zusätzlich fest im HTML (href), damit er auch ohne
   JavaScript funktioniert. WhatsApp-Nummer eintragen: in allen Dateien
   "380633776049" suchen und durch die echte Nummer ersetzen
   (nur Ziffern, mit 49 vorne, ohne + und ohne 0).
   Solange dort noch "XXXX" steht, öffnen die Knöpfe stattdessen eine
   E-Mail an die Adresse unten.
   =================================================================== */
var CONTACT = {
  whatsapp: "https://wa.me/380633776049",  // WhatsApp (Alina), eingetragen 20.12
  messageText: "Guten Tag, ich interessiere mich für die Sanierung meines Futtertisches.",
  email: "gerhard.weitz@arcor.de",
  emailSubject: "Anfrage Futtertisch",
  phone:    "+491742801111"                // echte Nummer (bestätigt 20.12)
};
/* =================================================================== */

(function () {
  "use strict";

  function isPlaceholder(v) { return !v || /X{4,}/.test(v); }

  function mailLink(text) {
    return "mailto:" + CONTACT.email +
      "?subject=" + encodeURIComponent(CONTACT.emailSubject) +
      "&body=" + encodeURIComponent(text + "\n\n(Fotos bitte anhängen)");
  }

  function targetFor(kind, el) {
    var text = el.getAttribute("data-text") || CONTACT.messageText;
    if (kind === "wa") {
      if (isPlaceholder(CONTACT.whatsapp)) return mailLink(text);
      return CONTACT.whatsapp + "?text=" + encodeURIComponent(text);
    }
    if (kind === "mail") return mailLink(text);
    if (kind === "tel") return "tel:" + CONTACT.phone.replace(/[^+\d]/g, "");
    return null;
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-link]"), function (el) {
    var kind = el.getAttribute("data-link");
    var href = targetFor(kind, el);
    if (!href) return;
    el.setAttribute("href", href);
    if (/^https?:/.test(href)) {
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    } else {
      el.removeAttribute("target");
      el.removeAttribute("rel");
    }
  });
})();

/* Kopf-Navigation: Burger-Knopf öffnet/schließt das Menü (Slide-in auf dem Telefon). */
(function () {
  "use strict";
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("hauptmenu");
  var backdrop = document.querySelector(".nav-backdrop");
  var closeBtn = nav ? nav.querySelector(".nav-close") : null;
  if (!toggle || !nav) return;

  function open() {
    nav.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Menü schließen");
    if (backdrop) backdrop.hidden = false;
  }
  function close() {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Menü öffnen");
    if (backdrop) backdrop.hidden = true;
  }
  function isOpen() { return nav.classList.contains("is-open"); }

  toggle.addEventListener("click", function () { isOpen() ? close() : open(); });
  if (closeBtn) closeBtn.addEventListener("click", close);
  if (backdrop) backdrop.addEventListener("click", close);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isOpen()) { close(); toggle.focus(); }
  });
  // Nach Klick auf einen Menüpunkt schließen (nur im Slide-in-Zustand).
  Array.prototype.forEach.call(nav.querySelectorAll("a"), function (a) {
    a.addEventListener("click", function () { if (isOpen()) close(); });
  });
})();

/* Mobile Leiste unten: erst zeigen, wenn man ca. 2 Bildschirme gescrollt hat
   (oder den Abschnitt "Was bringt ein glatter Futtertisch?" erreicht). */
(function () {
  "use strict";
  var bar = document.querySelector(".sticky-cta");
  if (!bar) return;
  var nutzen = document.getElementById("nutzen");
  var ticking = false;
  function check() {
    ticking = false;
    var limit = 2 * window.innerHeight;
    if (nutzen) limit = Math.min(limit, nutzen.getBoundingClientRect().top + window.pageYOffset);
    bar.classList.toggle("is-shown", window.pageYOffset > limit);
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(check); }
  }, { passive: true });
  window.addEventListener("resize", check);
  check();
})();
