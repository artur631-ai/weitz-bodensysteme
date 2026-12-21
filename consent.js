/* ===================================================================
   GOOGLE ANALYTICS 4 / GOOGLE ADS – IDs HIER EINTRAGEN (nur hier)
   ga4:      Mess-ID aus Google Analytics, Form "G-XXXXXXXXXX"
   ads:      Konto-ID (Google-Tag) aus Google Ads, Form "AW-XXXXXXXXXX"
   adsLabel: optional – Conversion-Label der Aktion "Kontakt" aus Google Ads
             (der Teil nach dem Schrägstrich bei "AW-123/AbCdEf"). Leer = nur GA4-Ereignis.

   Solange ga4 UND ads leer sind: kein Cookie-Hinweis, nichts wird von Google
   geladen, keine Cookies – die Seite bleibt genau wie bisher. Der Abschnitt
   zu Google in datenschutz.html erscheint erst, wenn hier eine ID steht.

   Ablauf mit IDs (Google Consent Mode v2, "Basic"):
   - Standard: alles "denied". gtag.js wird NICHT geladen.
   - "Alle akzeptieren": consent update -> granted, erst dann gtag.js laden.
   - "Nur notwendige": nichts wird geladen.
   - Auswahl liegt 12 Monate im localStorage ("weitz-consent"), danach neu fragen.
   - Widerruf: Link "Cookie-Einstellungen" im Fuß jeder Seite.
   =================================================================== */
const TRACKING = { ga4: 'G-YY6WWZNXEE', ads: '', adsLabel: '' };
/* =================================================================== */

(function () {
  "use strict";

  var ga4 = /^G-[A-Z0-9]+$/i.test((TRACKING.ga4 || "").trim()) ? TRACKING.ga4.trim() : "";
  var ads = /^AW-\d+$/i.test((TRACKING.ads || "").trim()) ? TRACKING.ads.trim() : "";
  var adsLabel = (TRACKING.adsLabel || "").trim();
  if (!ga4 && !ads) return;   // keine IDs -> nichts tun

  var KEY = "weitz-consent";
  var VERSION = 1;
  var MAX_AGE = 365 * 24 * 60 * 60 * 1000;   // 12 Monate

  /* ---------- Datenschutzseite: Google-Abschnitt zeigen, "keine Cookies" ausblenden ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-tracking="on"]'), function (el) { el.hidden = false; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-tracking="off"]'), function (el) { el.hidden = true; });
  // Überschriften "1. … 2. …" neu durchzählen (nur sichtbare)
  var n = 0;
  Array.prototype.forEach.call(document.querySelectorAll(".legal h2"), function (h) {
    if (h.closest("[hidden]") || !/^\d+\.\s/.test(h.textContent)) return;
    n += 1;
    h.textContent = h.textContent.replace(/^\d+\./, n + ".");
  });

  /* ---------- Google Consent Mode v2: Standard = alles abgelehnt ---------- */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("consent", "default", {
    ad_storage: "denied",
    analytics_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    wait_for_update: 500
  });
  gtag("set", "ads_data_redaction", true);

  var loaded = false;
  var granted = false;

  function loadGoogle() {
    if (loaded) return;
    loaded = true;
    gtag("js", new Date());
    if (ga4) gtag("config", ga4, { allow_google_signals: false, allow_ad_personalization_signals: false });
    if (ads) gtag("config", ads, { allow_ad_personalization_signals: false });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ga4 || ads);
    document.head.appendChild(s);
  }

  function grant() {
    granted = true;
    // ad_personalization bleibt "denied": kein Remarketing, nur Conversion-Messung.
    gtag("consent", "update", {
      ad_storage: "granted",
      analytics_storage: "granted",
      ad_user_data: "granted",
      ad_personalization: "denied"
    });
    loadGoogle();
  }

  function deleteGoogleCookies() {
    var host = location.hostname;
    var parts = host.split(".");
    var domains = ["", host, "." + host];
    if (parts.length > 2) domains.push("." + parts.slice(-2).join("."));
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (!/^(_ga|_gid|_gat|_gcl_|_gac_)/.test(name)) return;
      domains.forEach(function (d) {
        document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + (d ? "; domain=" + d : "");
      });
    });
  }

  function deny() {
    var wasGranted = granted;
    granted = false;
    gtag("consent", "update", {
      ad_storage: "denied",
      analytics_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    if (wasGranted || loaded) deleteGoogleCookies();
  }

  function readChoice() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!v || v.v !== VERSION || (v.choice !== "all" && v.choice !== "necessary")) return null;
      if (!(Date.now() - v.ts < MAX_AGE)) return null;
      return v.choice;
    } catch (e) { return null; }
  }
  function saveChoice(choice) {
    try { localStorage.setItem(KEY, JSON.stringify({ v: VERSION, choice: choice, ts: Date.now() })); } catch (e) {}
  }

  /* ---------- Cookie-Hinweis ---------- */
  var banner = document.createElement("div");
  banner.className = "cookie-banner";
  banner.hidden = true;
  banner.setAttribute("role", "dialog");
  banner.setAttribute("aria-modal", "false");
  banner.setAttribute("aria-labelledby", "cookie-h");
  banner.setAttribute("aria-describedby", "cookie-t");
  banner.innerHTML =
    '<div class="cookie-inner">' +
      '<p class="cookie-title" id="cookie-h">Cookies und Statistik</p>' +
      '<p class="cookie-text" id="cookie-t">Mit Ihrer Zustimmung nutzen wir Google Analytics und Google Ads. ' +
        'So sehen wir, wie Besucher auf unsere Seite kommen und ob unsere Anzeigen wirken. ' +
        'Dafür werden Cookies gesetzt und Daten an Google übermittelt, auch in die USA. ' +
        'Ohne Zustimmung funktioniert die Seite genauso. Ihre Wahl können Sie jederzeit unter ' +
        '„Cookie-Einstellungen“ unten auf der Seite ändern. ' +
        '<a href="datenschutz.html#google">Mehr in der Datenschutzerklärung</a></p>' +
      '<div class="cookie-actions">' +
        '<button type="button" class="btn btn-primary" data-consent="all">Alle akzeptieren</button>' +
        '<button type="button" class="btn btn-primary" data-consent="necessary">Nur notwendige</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(banner);

  function showBanner() {
    banner.hidden = false;
    document.documentElement.classList.add("cookie-open");
  }
  function hideBanner() {
    banner.hidden = true;
    document.documentElement.classList.remove("cookie-open");
  }

  banner.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-consent]");
    if (!btn) return;
    var choice = btn.getAttribute("data-consent");
    saveChoice(choice);
    if (choice === "all") grant(); else deny();
    hideBanner();
  });

  // Link "Cookie-Einstellungen" (Fußzeile, Datenschutzseite)
  Array.prototype.forEach.call(document.querySelectorAll("[data-cookie-settings]"), function (el) {
    el.hidden = false;
    el.addEventListener("click", function (e) {
      e.preventDefault();
      showBanner();
      var first = banner.querySelector("[data-consent]");
      if (first) first.focus();
    });
  });

  var stored = readChoice();
  if (stored === "all") grant();
  else if (stored !== "necessary") showBanner();

  /* ---------- Kontakt-Klicks als Conversion (nur mit Zustimmung) ---------- */
  document.addEventListener("click", function (e) {
    if (!granted) return;
    var el = e.target.closest('[data-link="wa"], a[href^="https://wa.me"], a[href^="tel:"], a[href^="mailto:"], [data-voice]');
    if (!el) return;
    var method = el.hasAttribute("data-voice") ? "sprachassistentin"
      : /^tel:/.test(el.getAttribute("href") || "") ? "telefon"
      : /^mailto:/.test(el.getAttribute("href") || "") ? "email" : "whatsapp";
    gtag("event", "generate_lead", { method: method });
    if (ads && adsLabel) gtag("event", "conversion", { send_to: ads + "/" + adsLabel });
  }, true);
})();
