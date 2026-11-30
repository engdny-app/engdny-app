(function(){
var URL="https://firestore.googleapis.com/v1/projects/engdny-app/databases/(default)/documents/engdny_settings/main";
function val(v){if(!v)return null;if("stringValue" in v)return v.stringValue;if("booleanValue" in v)return v.booleanValue;if("integerValue" in v)return +v.integerValue;if(v.arrayValue)return(v.arrayValue.values||[]).map(val);if(v.mapValue){var o={},f=v.mapValue.fields||{};for(var k in f)o[k]=val(f[k]);return o}return null}
function parse(j){var o={},f=j.fields||{};for(var k in f)o[k]=val(f[k]);return o}
function apply(s){if(!s)return;window.ENGDNY_SETTINGS=s;
 try{
 var d=String(s.wa||"").replace(/\D/g,"");
 if(d.length>=8)document.querySelectorAll('a[href*="wa.me/"]').forEach(function(a){a.href=a.href.replace(/wa\.me\/\d+/,"wa.me/"+d)});
 if(s.apk)document.querySelectorAll("a.dlbtn").forEach(function(a){if(a.getAttribute("href")!=="#download")a.href=s.apk});
 if(/^https:\/\//.test(s.delUrl||""))document.querySelectorAll("a[data-del]").forEach(function(a){a.href=s.delUrl});
 document.querySelectorAll(".apknote").forEach(function(e){e.textContent=s.apkNote||""});
 if(s.iosSoon===false)document.querySelectorAll(".soon").forEach(function(e){e.style.display="none"});
 if(s.social&&s.social.length)document.querySelectorAll(".egsoc").forEach(function(c){c.innerHTML="";s.social.forEach(function(x){if(!x||!/^https?:\/\//.test(x.url||""))return;var a=document.createElement("a");a.className="egs";a.href=x.url;a.target="_blank";a.rel="noopener me";var fb=/facebook\.com|fb\.com/.test(x.url);if(fb)a.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z"/></svg>';var sp=document.createElement("span");sp.textContent=x.name||"";a.appendChild(sp);if(!fb)a.style.background="#334155";c.appendChild(a)})});
 document.querySelectorAll(".ftx").forEach(function(e){e.textContent=s.footer||""});
 var t=document.getElementById("dtx");if(t)t.textContent=s.delText||"";
 var old=document.getElementById("egbn");if(old)old.remove();
 if(s.bannerOn&&s.banner&&sessionStorage.getItem("eg_bn")!==s.banner){
  var b=document.createElement("div");b.id="egbn";b.style.cssText="background:#c20e1b;color:#fff;padding:8px 14px;font:700 14px/1.6 system-ui,Tahoma,sans-serif;text-align:center;position:relative;z-index:50;border-radius:0 0 12px 12px";
  b.textContent=s.banner;var x=document.createElement("button");x.textContent="\u00d7";x.setAttribute("aria-label","close");x.style.cssText="background:none;border:0;color:#fff;font-size:20px;position:absolute;inset-inline-start:8px;top:2px;cursor:pointer";
  x.onclick=function(){try{sessionStorage.setItem("eg_bn",s.banner)}catch(e){}b.remove()};b.appendChild(x);
  var slot=document.getElementById("egbanner-slot");if(slot)slot.appendChild(b);else document.body.insertBefore(b,document.body.firstChild)}
 }catch(e){}
 document.dispatchEvent(new CustomEvent("engdny-settings",{detail:s}))}
function run(){var c=null;try{c=JSON.parse(localStorage.getItem("eg_set")||"null")}catch(e){}
 apply(c);
 fetch(URL).then(function(r){return r.ok?r.json():null}).then(function(j){if(!j||!j.fields)return;var s=parse(j);try{localStorage.setItem("eg_set",JSON.stringify(s))}catch(e){}apply(s)}).catch(function(){})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
})();
