/* ENGDNY native shell glue (runs only inside the Android app) */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  window.__native = 1;
  var H = document.documentElement;
  H.classList.add("native");
  H.classList.add("lite");
  /* visible error instead of a silent white screen / crash loop */
  var cr = (navigator.userAgent.match(/Chrome\/(\d+)/) || [0, 0])[1] | 0;
  window.__errs = [];
  function showErr(msg) {
    try {
      window.__errs.push(String(msg).slice(0, 200));
      if (window.__errs.length > 1 || document.getElementById("egerr") || !document.body) return;
      var d = document.createElement("div"); d.id = "egerr";
      d.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#7a0f16;color:#fff;font:13px sans-serif;padding:10px 14px;direction:rtl";
      d.textContent = "حصل خطأ في التطبيق (Chrome " + cr + "): " + String(msg).slice(0, 120) + " . اضغط هنا للإخفاء";
      d.onclick = function () { d.remove(); };
      document.body.appendChild(d);
    } catch (e) {}
  }
  addEventListener("error", function (e) { showErr(e.message || "error"); });
  addEventListener("unhandledrejection", function (e) { showErr((e.reason && e.reason.message) || "promise"); });
  var st = document.createElement("style");
  st.textContent =
    "html.native,html.native body{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;overscroll-behavior:none;-webkit-tap-highlight-color:transparent}" +
    "html.native input,html.native textarea,html.native [contenteditable]{-webkit-user-select:text;user-select:text}" +
    "html.native img,html.native a{-webkit-user-drag:none}" +
    "html.native *,html.native *:before,html.native *:after{animation:none!important;-webkit-animation:none!important;transition-duration:.1s!important;text-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}" +
    "html.native *{filter:none!important}" +
    "html.native .msg{-webkit-user-select:text;user-select:text}";
  document.head.appendChild(st);

  var st2 = document.createElement("style");
  st2.textContent =
    "html.native{--gs:#fff;--gs2:#f3f7fd}" +
    "@media (prefers-color-scheme:dark){html.native:not([data-theme=light]){--gs:#161c29;--gs2:#10151f}}" +
    "html.native[data-theme=dark]{--gs:#161c29;--gs2:#10151f}" +
    "html.native[data-theme=light]{--gs:#fff;--gs2:#f3f7fd}" +
    "html.native .g{background:linear-gradient(160deg,var(--gs),var(--gs2))!important;border-color:rgba(127,127,127,.2)!important;box-shadow:0 4px 14px rgba(0,0,0,.12)!important}" +
    "@keyframes egbeat{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}}" +
    "@keyframes egpulse{0%,100%{opacity:.35}50%{opacity:1}}" +
    "@keyframes egup{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}" +
    "html.native #sp .lg{animation:lg 1.1s cubic-bezier(.2,1.2,.3,1) both,egbeat 1.6s 1.2s ease-in-out infinite!important}" +
    "html.native #sp .ecg path{animation:dw 1.6s .5s ease-out forwards,egpulse 1.8s 2.2s ease-in-out infinite!important}" +
    "html.native #sp .ldr i{animation:ld 14s linear forwards!important}" +
    "html.native #sp .s{animation:egup 1s 1.6s both!important}";
  document.head.appendChild(st2);

  /* contact picker: one contact via the system picker, no contacts permission */
  function setupPick() {
    var cn = document.getElementById("cn");
    if (!cn || document.getElementById("egpick")) return;
    var b = document.createElement("button");
    b.id = "egpick"; b.type = "button"; b.className = "btn sec";
    b.style.cssText = "width:100%;margin-bottom:8px";
    b.textContent = "اختيار من جهات الاتصال";
    cn.parentNode.insertBefore(b, cn);
    b.onclick = function () {
      var E = P("EngdnyNative");
      if (!E || !E.pickContact) return;
      var ok = true;
      try { ok = localStorage.eg_pickok === "1" || confirm("سيفتح التطبيق قائمة جهات الاتصال لتختار شخصًا واحدًا فقط. لا نقرأ باقي جهاتك ولا نرفعها. المتابعة؟"); } catch (e) {}
      if (!ok) return;
      try { localStorage.eg_pickok = "1"; } catch (e) {}
      E.pickContact().then(function (r) {
        if (!r || r.cancelled) return;
        document.getElementById("cn").value = r.name || "";
        document.getElementById("cp").value = String(r.phone || "").replace(/[^\d+]/g, "");
      }).catch(function () {});
    };
  }
  document.addEventListener("DOMContentLoaded", function () { setupPick(); setTimeout(setupPick, 3000); });

  /* explainer before each system permission prompt, shown once per permission, only when the feature is used */
  window.__explain = explain;
  function explain(key, msg) {
    try { if (localStorage["eg_ex_" + key] === "1") return true; } catch (e) {}
    var ok = true;
    try { ok = confirm(msg); } catch (e) {}
    if (ok) { try { localStorage["eg_ex_" + key] = "1"; } catch (e) {} }
    return ok;
  }
  try {
    var g = navigator.geolocation;
    if (g) {
      var gc = g.getCurrentPosition.bind(g), gw = g.watchPosition.bind(g);
      var LM = "نحتاج موقعك لإرسال مكانك مع رسالة الاستغاثة وإظهار أقرب مستشفى وطبيب. لا يُستخدم إلا عند استعمال هذه المزايا. المتابعة؟";
      g.getCurrentPosition = function (a, b, c) { if (!explain("loc", LM)) { b && b({ code: 1, message: "denied" }); return; } return gc(a, b, c); };
      g.watchPosition = function (a, b, c) { if (!explain("loc", LM)) { b && b({ code: 1, message: "denied" }); return 0; } return gw(a, b, c); };
    }
  } catch (e) {}
  try {
    var md = navigator.mediaDevices;
    if (md && md.getUserMedia) {
      var gu = md.getUserMedia.bind(md);
      md.getUserMedia = function (cs) {
        if (cs && cs.audio && !explain("mic", "نستخدم الميكروفون فقط لتسجيل صوتي أثناء الاستغاثة. لا يُسجَّل شيء قبل أن تطلب ذلك. المتابعة؟")) return Promise.reject(new DOMException("denied", "NotAllowedError"));
        return gu(cs);
      };
    }
  } catch (e) {}

  /* optional automatic SOS SMS (off by default). Calls are never automatic. */
  function smsHref(h) {
    var m = /^sms:(?:\/open\?addresses=)?([^?&]*)/.exec(h) || [];
    var b = /[?&]body=([^&]*)/.exec(h);
    var nums = decodeURIComponent(m[1] || "").split(/[,;]/).filter(Boolean);
    return { nums: nums, body: b ? decodeURIComponent(b[1]) : "" };
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="sms:"]');
    if (!a) return;
    var on = false;
    try { on = localStorage.eg_autosms === "1"; } catch (x) {}
    if (!on) return;
    var E = P("EngdnyNative");
    if (!E || !E.sendSms) return;
    e.preventDefault(); e.stopPropagation();
    var d = smsHref(a.getAttribute("href"));
    E.sendSms({ numbers: d.nums, body: d.body }).then(function (r) {
      try { alert("تم إرسال رسالة الاستغاثة تلقائيًا إلى " + r.sent + " من جهات الاتصال."); } catch (x) {}
    }).catch(function () {
      try { alert("تعذّر الإرسال التلقائي. سنفتح تطبيق الرسائل لتضغط إرسال بنفسك."); } catch (x) {}
      location.href = a.getAttribute("href");
    });
  }, true);
  function setupAuto() {
    var host = document.getElementById("pml");
    if (!host || document.getElementById("egauto")) return;
    var c = document.createElement("div");
    c.id = "egauto"; c.className = "g pr";
    c.innerHTML = '<div style="flex:1"><b>إرسال الاستغاثة تلقائيًا بالرسائل (اختياري)</b><div class="t2 s">مغلق افتراضيًا. عند تفعيله ترسل رسالة SOS بموقعك إلى جهات اتصالك مباشرة دون فتح تطبيق الرسائل. لا يتصل أبدًا بأرقام الطوارئ تلقائيًا. قد يحتاج خطوة «السماح بالإعدادات المقيّدة» من إعدادات التطبيق على أندرويد 13 فأحدث، وقد تحسب شركة الاتصالات رسوم الرسائل.</div></div><button class="btn" id="egautob" style="padding:8px 16px"></button>';
    host.parentNode.insertBefore(c, host);
    var btn = c.querySelector("#egautob");
    function paint() { var on = localStorage.eg_autosms === "1"; btn.textContent = on ? "إيقاف" : "تفعيل"; }
    paint();
    btn.onclick = function () {
      var E = P("EngdnyNative");
      if (!E) return;
      if (localStorage.eg_autosms === "1") { localStorage.eg_autosms = "0"; paint(); return; }
      if (!confirm("سيُرسل التطبيق رسالة الاستغاثة تلقائيًا من رقمك إلى جهات الاتصال التي أضفتها فقط، عند الضغط على إرسال. المتابعة؟")) return;
      E.requestSms().then(function (r) {
        if (r && r.granted) { localStorage.eg_autosms = "1"; paint(); alert("تم التفعيل."); return; }
        if (confirm("لم يُمنح إذن الرسائل. على أندرويد 13 فأحدث: افتح إعدادات التطبيق، اضغط على النقاط الثلاث أعلى الشاشة واختر «السماح بالإعدادات المقيّدة»، ثم ادخل «الأذونات» وفعّل «الرسائل». نفتح الإعدادات الآن؟")) E.openSettings();
      }).catch(function () {});
    };
  }
  document.addEventListener("DOMContentLoaded", function () { setupAuto(); setTimeout(setupAuto, 3000); });
  function P(n) { try { return C.registerPlugin(n); } catch (e) { return null; } }
  var App = P("App"), SB = P("StatusBar"), SS = P("SplashScreen"), Br = P("Browser"), Hp = P("Haptics");
  function FAP() { return (C.Plugins && C.Plugins.FirebaseAuthentication) || C.registerPlugin("FirebaseAuthentication"); }
  window.__nat = { App: App, Br: Br, Hp: Hp, P: P, FA: FAP };
  if (/sdk_gphone|Android SDK|Emulator|generic_x86/i.test(navigator.userAgent)) setTimeout(function () {
    var d = document.createElement("div");
    d.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:100000;font:10px monospace;color:#0f0;background:#000;padding:2px;pointer-events:none;direction:ltr";
    document.body.appendChild(d);
    function lg(m) { d.textContent += m + " | "; }
    try {
      var f = FAP();
      lg("FA=" + typeof f + " signIn=" + typeof (f && f.signInWithGoogle) + " plugins=" + Object.keys(C.Plugins || {}).length);
      f.getCurrentUser().then(function (r) { lg("bridge ok"); }, function (e) { lg("bridge err " + (e && (e.message || e.code))); });
    } catch (e) { lg("throw " + (e && e.message)); }
  }, 3000);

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


  /* ---- real Android notifications: permission prompt (Android 13+) + local notifications ---- */
  var LN = P("LocalNotifications");
  var nperm = "default", nid = 1000;
  function mapPerm(r) { var v = r && r.display; return v === "granted" ? "granted" : v === "denied" ? "denied" : "default"; }
  function refreshPerm() { return LN ? LN.checkPermissions().then(function (r) { nperm = mapPerm(r); return nperm; }).catch(function () { return nperm; }) : Promise.resolve(nperm); }
  function NativeNotification(title, opts) {
    opts = opts || {};
    if (LN) LN.schedule({ notifications: [{ id: (nid = (nid + 1) % 2000000000), title: String(title || "انجدني"), body: String(opts.body || ""), smallIcon: "ic_stat_engdny", iconColor: "#E01B27" }] }).catch(function () {});
  }
  NativeNotification.requestPermission = function (cb) {
    if (!explain("notif", "سنرسل لك إشعارات التنبيهات والإعلانات المهمة من انجدني ورسائل المساعدة. يمكنك إيقافها في أي وقت من الإعدادات. المتابعة؟")) return Promise.resolve("default").then(function (v) { if (cb) cb(v); return v; });
    return (LN ? LN.requestPermissions().then(function (r) { nperm = mapPerm(r); return nperm; }) : Promise.resolve("denied")).catch(function () { return "denied"; }).then(function (v) { if (cb) cb(v); return v; });
  };
  Object.defineProperty(NativeNotification, "permission", { get: function () { return nperm; } });
  try { Object.defineProperty(window, "Notification", { value: NativeNotification, configurable: true, writable: true }); } catch (e) { window.Notification = NativeNotification; }
  try {
    if (window.ServiceWorkerRegistration) ServiceWorkerRegistration.prototype.showNotification = function (t, o) { NativeNotification(t, o); return Promise.resolve(); };
  } catch (e) {}
  refreshPerm();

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
