/* ENGDNY native shell glue (runs only inside the Android app) */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  window.__native = 1;
  var H = document.documentElement;
  H.classList.add("native");
  var st = document.createElement("style");
  st.textContent =
    "html.native,html.native body{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;overscroll-behavior:none;-webkit-tap-highlight-color:transparent}" +
    "html.native input,html.native textarea,html.native [contenteditable]{-webkit-user-select:text;user-select:text}" +
    "html.native img,html.native a{-webkit-user-drag:none}" +
    "html.native .msg{-webkit-user-select:text;user-select:text}";
  document.head.appendChild(st);
  function P(n) { try { return C.registerPlugin(n); } catch (e) { return null; } }
  var App = P("App"), SB = P("StatusBar"), SS = P("SplashScreen"), Br = P("Browser"), Hp = P("Haptics");
  window.__nat = { App: App, Br: Br, Hp: Hp, P: P };

  function lum(c) {
    var m = (c || "").match(/\d+/g); if (!m) return 0;
    return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
  }
  function paintBar() {
    if (!SB) return;
    try {
      var bg = getComputedStyle(document.body).backgroundColor;
      var dark = lum(bg) < 0.5;
      SB.setStyle({ style: dark ? "DARK" : "LIGHT" }).catch(function () {});
      var hex = "#" + (bg.match(/\d+/g) || [11, 11, 15]).slice(0, 3).map(function (n) { return ("0" + (+n).toString(16)).slice(-2); }).join("");
      SB.setBackgroundColor({ color: hex }).catch(function () {});
    } catch (e) {}
  }
  addEventListener("load", function () {
    paintBar();
    new MutationObserver(paintBar).observe(H, { attributes: true, attributeFilter: ["data-theme"] });
    matchMedia("(prefers-color-scheme:dark)").addEventListener && matchMedia("(prefers-color-scheme:dark)").addEventListener("change", paintBar);
    setTimeout(function () { SS && SS.hide && SS.hide().catch(function () {}); }, 300);
  });

  /* hardware back: close a sheet, else go home, else minimise */
  var lastBack = 0;
  if (App) App.addListener("backButton", function () {
    var sh = document.querySelector(".sheet.on:not(#sp):not(#lg):not(#pm)");
    if (sh) { sh.classList.remove("on"); return; }
    var ov = document.querySelector("#pko");
    if (ov && ov.style.display === "flex") { ov.style.display = "none"; return; }
    var cur = document.querySelector("section.v.on");
    if (cur && cur.id !== "v-home" && typeof go === "function") { go("home"); return; }
    if (App.minimizeApp) App.minimizeApp(); else App.exitApp();
  });

  /* links: external pages in a Custom Tab, phone/sms/mail through the system */
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("a[href]");
    if (!a) return;
    var h = a.getAttribute("href") || "";
    if (/^(tel:|sms:|smsto:|mailto:|geo:|intent:)/i.test(h)) { ev.preventDefault(); location.href = h; return; }
    if (/^https?:\/\//i.test(h) && a.hostname !== location.hostname) {
      ev.preventDefault();
      if (Br && Br.open) Br.open({ url: h }).catch(function () { window.open(h, "_system"); });
      else window.open(h, "_system");
    }
  }, true);

  /* light haptic on buttons */
  document.addEventListener("touchstart", function (ev) {
    if (Hp && ev.target.closest && ev.target.closest("nav button,.btn,button.sos,#sos")) Hp.impact({ style: "LIGHT" }).catch(function () {});
  }, { passive: true });
})();
