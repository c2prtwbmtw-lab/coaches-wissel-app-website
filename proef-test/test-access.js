(()=>{"use strict";
const endpoint="https://jvnbmwmonkuthhbqbclx.supabase.co/functions/v1/coaches-access-test",key="sb_publishable_orWGuNxTDOuSXaEGiwzT7g_h0xdVQl3",storage="coaches-test-access-v1",cookieName="__Secure-coaches-test-access",cookiePath="/proef-test/",by=id=>document.getElementById(id);
let code="",loaded=false,busy=false,lastCheck=0;
const valid=value=>/^[a-f0-9]{64}$/.test(value);
function save(value){
  try{if(valid(value))localStorage.setItem(storage,value);else localStorage.removeItem(storage);}catch{}
  try{sessionStorage.removeItem(storage);}catch{}
  // iOS copies cookies when a web app is added to the Home Screen, not local/session storage.
  try{document.cookie=cookieName+"="+(valid(value)?value:"")+"; Path="+cookiePath+"; Max-Age="+(valid(value)?31536000:0)+"; Secure; SameSite=Strict";}catch{}
}
function read(){
  try{const item=document.cookie.split(";").map(v=>v.trim()).find(v=>v.startsWith(cookieName+"="));const value=item?.slice(cookieName.length+1)||"";if(valid(value))return value;}catch{}
  try{const value=localStorage.getItem(storage)||"";if(valid(value))return value;}catch{}
  try{const value=sessionStorage.getItem(storage)||"";if(valid(value))return value;}catch{}
  return "";
}
function showGate(message){by("licensed-app").hidden=true;by("test-gate").hidden=false;by("test-gate-note").textContent=message;}
function loadScript(path){return new Promise((resolve,reject)=>{let script=document.createElement("script");script.src=path;script.onload=resolve;script.onerror=reject;document.body.appendChild(script)})}
async function unlock(result){by("test-license-label").textContent=result.status==="permanent"?"Test · permanente toegang":"Test · proefperiode tot "+new Date(result.expires_at).toLocaleDateString("nl-NL");if(!loaded){by("test-gate-note").textContent="App laden…";for(const s of ["./app-v43.js?v=access1","./themes-v43.js?v=access1","./backup-v43.js?v=access1"])await loadScript(s);loaded=true;}by("test-gate").hidden=true;by("licensed-app").hidden=false;by("install-help").hidden=!!(navigator.standalone||window.matchMedia("(display-mode: standalone)").matches); }
async function check(value){if(busy)return;busy=true;by("test-check").disabled=true;lastCheck=Date.now();try{if(location.protocol!=="https:"||!(/^[a-f0-9]{64}$/).test(value)){showGate("Gebruik de persoonlijke link van je beheerder.");return;}const r=await fetch(endpoint,{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify({action:"check",code:value}),cache:"no-store",referrerPolicy:"no-referrer"});if(!r.ok)throw Error("server");const d=await r.json();if(!d.active){save("");code="";by("test-code").value="";showGate(d.status==="expired"?"Je proefperiode is verlopen. Neem contact op met de beheerder voor permanente toegang.":d.status==="revoked"?"Je toegang is ingetrokken. Neem contact op met de beheerder.":"Deze link is ongeldig. Vraag de beheerder om toegang.");return;}code=value;save(value);by("test-code").value="";await unlock(d);}catch{if(loaded&&!by("licensed-app").hidden){by("test-license-label").textContent="Test · toegang niet opnieuw gecontroleerd (geen verbinding)";}else showGate("De toegang kon niet worden gecontroleerd. De testversie vereist internet. Probeer opnieuw.");}finally{busy=false;by("test-check").disabled=false;}}
const m=location.hash.match(/^#toegang=([a-f0-9]{64})$/);if(m){history.replaceState(null,"",location.pathname+location.search);code=m[1];}else code=read();
if(code)by("test-code").value=code;
by("test-code-form").addEventListener("submit",e=>{e.preventDefault();check(by("test-code").value.trim());});by("test-logout").addEventListener("click",()=>{save("");location.replace(location.pathname);});
window.addEventListener("focus",()=>{if(code&&Date.now()-lastCheck>60000)check(code)});document.addEventListener("visibilitychange",()=>{if(!document.hidden&&code&&Date.now()-lastCheck>60000)check(code)});if(code)check(code);else showGate("Nog geen toegang op dit toestel. Open je persoonlijke welkomstlink in Safari; voeg de app pas aan je beginscherm toe nadat de app is geopend.");
})();