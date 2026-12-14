const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icons = {files:"▤",notes:"✎",terminal:"⌘",calculator:"＋",settings:"⚙",about:"◈"};
const names = {files:"Files",notes:"Notes",terminal:"Terminal",calculator:"Calculator",settings:"Settings",about:"About"};
let zIndex = 5, sessionStart = Date.now(), deferredInstall = null;
const openWindows = new Map();
const store = {
  get(k, fallback=""){try{return localStorage.getItem("nexus-"+k) ?? fallback}catch{return fallback}},
  set(k,v){try{localStorage.setItem("nexus-"+k,v)}catch{}}
};

function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("show"),2300)}
function clock(){const d=new Date(),t=d.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});$("#topClock").textContent=t;$("#bottomClock").textContent=t;$("#bottomDate").textContent=d.toLocaleDateString([], {weekday:"short",month:"short",day:"numeric"});$("#sessionTime").textContent=elapsed()}
function elapsed(){let s=Math.floor((Date.now()-sessionStart)/1000);return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
setInterval(clock,1000);clock();
setTimeout(()=>{$("#boot").classList.add("hidden");$("#desktop").classList.remove("hidden")},1050);

function launcher(show){$("#launcher").classList.toggle("hidden",!show)}
$("#startBtn").onclick=()=>launcher($("#launcher").classList.contains("hidden"));
$("#taskStart").onclick=()=>launcher($("#launcher").classList.contains("hidden"));
$("#closeLauncher").onclick=()=>launcher(false);
$("#desktopArea").addEventListener("click",e=>{const b=e.target.closest("[data-open]");if(b)openApp(b.dataset.open)});
$("#launcher").addEventListener("click",e=>{const b=e.target.closest("[data-open]");if(b){openApp(b.dataset.open);launcher(false)}});

function openApp(app){
  if(openWindows.has(app)){const w=openWindows.get(app);w.style.zIndex=++zIndex;w.classList.remove("minimized");return}
  const win=document.createElement("section");win.className="app-window";win.dataset.app=app;win.style.zIndex=++zIndex;
  win.innerHTML=`<div class="window-titlebar"><div class="window-title"><span class="mini-icon">${icons[app]}</span>${names[app]}</div><div class="window-controls"><button title="Minimize" class="minimize">−</button><button title="Close" class="close">×</button></div></div><div class="window-body">${appContent(app)}</div>`;
  $("#windowLayer").append(win);openWindows.set(app,win);addTask(app);
  win.querySelector(".close").onclick=()=>closeApp(app);
  win.querySelector(".minimize").onclick=()=>{win.classList.add("minimized");win.style.display="none"};
  win.addEventListener("pointerdown",()=>win.style.zIndex=++zIndex);
  makeDraggable(win);
  wireApp(app,win);
}
function closeApp(app){const w=openWindows.get(app);if(w)w.remove();openWindows.delete(app);const t=document.querySelector(`[data-task="${app}"]`);if(t)t.remove()}
function addTask(app){const b=document.createElement("button");b.className="task-app active";b.dataset.task=app;b.textContent=icons[app]+" "+names[app];b.onclick=()=>{const w=openWindows.get(app);if(w){if(w.style.display==="none"){w.style.display="flex";w.style.zIndex=++zIndex}else{w.style.display="none"}}};$("#taskApps").append(b)}
function makeDraggable(win){const bar=win.querySelector(".window-titlebar");let startX,startY,left,top,drag=false;bar.addEventListener("pointerdown",e=>{if(e.target.closest("button")||innerWidth<701)return;drag=true;startX=e.clientX;startY=e.clientY;const r=win.getBoundingClientRect();left=r.left;top=r.top;bar.setPointerCapture(e.pointerId)});bar.addEventListener("pointermove",e=>{if(!drag)return;const x=Math.max(0,Math.min(innerWidth-win.offsetWidth,left+e.clientX-startX));const y=Math.max(48,Math.min(innerHeight-100,top+e.clientY-startY));win.style.left=x+"px";win.style.top=(y-54)+"px";win.style.transform="none"});bar.addEventListener("pointerup",()=>drag=false)}
function appContent(app){
 if(app==="notes")return `<h3>Quick notes</h3><p class="subtle">Saved automatically on this device.</p><textarea id="notesText" class="field notes-area" placeholder="Capture an idea...">${escapeHtml(store.get("notes",""))}</textarea><p class="subtle">LOCAL AUTOSAVE ENABLED</p>`;
 if(app==="files")return `<h3>Your workspace</h3><p class="subtle">Files you add here stay in this browser session. Downloaded files are saved normally to your device.</p><div class="file-toolbar"><button class="action-btn" id="uploadFile">＋ Add files</button><button class="action-btn secondary" id="newTextFile">＋ New text file</button><input id="fileInput" type="file" multiple hidden></div><div id="fileList" class="file-list"></div>`;
 if(app==="terminal")return `<div class="terminal"><div class="terminal-output" id="termOutput">NEXUS CORE [Version 1.0.0]<br>Portable web environment initialized.<br>Type <span style="color:#70ddc2">help</span> to see available commands.<br><br></div><div class="terminal-input-row"><span>nexus:~$</span><input class="terminal-input" id="termInput" autocomplete="off" spellcheck="false" aria-label="Terminal command"></div></div>`;
 if(app==="calculator")return `<div class="calc"><div class="subtle" style="margin-bottom:12px">QUICK CALCULATOR</div><input id="calcDisplay" class="calc-display" value="0" readonly><div class="calc-grid">${["C","±","%","÷","7","8","9","×","4","5","6","−","1","2","3","+","0",".","⌫","="].map(x=>`<button class="${["÷","×","−","+","="].includes(x)?"operator ":""}${x==="="?"equals":""}" data-key="${x}">${x}</button>`).join("")}</div></div>`;
 if(app==="settings")return `<h3>Personalize</h3><p class="subtle">Adjust your NEXUS workspace.</p><div class="settings-row"><span>Accent glow</span><input id="accentToggle" class="toggle" type="checkbox" ${store.get("glow","on")==="on"?"checked":""}></div><div class="settings-row"><span>Show desktop system card</span><input id="cardToggle" class="toggle" type="checkbox" checked></div><div class="settings-row"><span>Clear saved notes</span><button id="clearNotes" class="action-btn secondary">Clear notes</button></div><div class="settings-row"><span>Reset NEXUS data</span><button id="resetApp" class="action-btn secondary">Reset</button></div><p class="subtle">NEXUS stores your notes and preferences locally in this browser.</p>`;
 return `<div style="max-width:520px"><div class="eyebrow"><span class="live-dot"></span> PORTABLE WEB DESKTOP</div><h3 style="font-size:28px;margin-top:18px">NEXUS <span style="color:#9c90ff">1.0</span></h3><p class="subtle">A mini desktop environment built with web technologies. Designed to work across phones and computers.</p><div class="settings-row"><span>Platform</span><b>Progressive Web App</b></div><div class="settings-row"><span>Interface</span><b>HTML · CSS · JavaScript</b></div><div class="settings-row"><span>Persistence</span><b>Local storage</b></div><div class="settings-row"><span>Install support</span><b>When served over HTTPS</b></div><p class="subtle">This is a browser-based simulated desktop, not a replacement for Windows, Android or iOS. Browser security prevents it from reading system processes or unrestricted device files.</p></div>`;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function wireApp(app,win){
 if(app==="notes"){const ta=win.querySelector("#notesText");ta.addEventListener("input",()=>store.set("notes",ta.value))}
 if(app==="files")wireFiles(win);
 if(app==="terminal")wireTerminal(win);
 if(app==="calculator")wireCalc(win);
 if(app==="settings"){win.querySelector("#accentToggle").onchange=e=>{store.set("glow",e.target.checked?"on":"off");document.documentElement.style.setProperty("--accent",e.target.checked?"#9a8cff":"#6b9caa");toast("Appearance updated")};win.querySelector("#clearNotes").onclick=()=>{store.set("notes","");toast("Saved notes cleared")};win.querySelector("#resetApp").onclick=()=>{if(confirm("Reset NEXUS notes and preferences on this browser?")){localStorage.removeItem("nexus-notes");localStorage.removeItem("nexus-glow");toast("NEXUS data reset")}};win.querySelector("#cardToggle").onchange=e=>{$(".system-card").style.display=e.target.checked?"":"none"}}
}
function wireFiles(win){
 const input=win.querySelector("#fileInput"),list=win.querySelector("#fileList");
 function render(){list.innerHTML="";const files=window.nexusFiles||[];if(!files.length){list.innerHTML='<p class="subtle">Your workspace is empty. Add a file to get started.</p>';return}files.forEach((f,i)=>{const el=document.createElement("div");el.className="file-item";el.innerHTML=`<span class="file-glyph">${f.type.startsWith("image/")?"▧":"▤"}</span><b title="${escapeHtml(f.name)}">${escapeHtml(f.name)}</b><small>${formatSize(f.size)}</small><button class="action-btn secondary">Download</button>`;el.querySelector("button").onclick=()=>{const a=document.createElement("a");a.href=f.url;a.download=f.name;a.click()};list.append(el)})}
 win.querySelector("#uploadFile").onclick=()=>input.click();
 input.onchange=()=>{window.nexusFiles=[...(window.nexusFiles||[]),...Array.from(input.files).map(f=>({name:f.name,size:f.size,type:f.type,url:URL.createObjectURL(f)}))];render();toast("Files added to this session")};
 win.querySelector("#newTextFile").onclick=()=>{const name=prompt("Name your text file","idea.txt");if(!name)return;const content=prompt("Enter file content","");const blob=new Blob([content||""],{type:"text/plain"});const url=URL.createObjectURL(blob);window.nexusFiles=[...(window.nexusFiles||[]),{name:name.endsWith(".txt")?name:name+".txt",size:blob.size,type:"text/plain",url}];render()};
 render();
}
function formatSize(n){return n<1024?n+" B":n<1048576?(n/1024).toFixed(1)+" KB":(n/1048576).toFixed(1)+" MB"}
function wireTerminal(win){
 const input=win.querySelector("#termInput"),out=win.querySelector("#termOutput");
 const write=(s)=>{out.innerHTML+=escapeHtml(s)+"<br>";out.scrollTop=out.scrollHeight};
 input.focus();input.addEventListener("keydown",e=>{if(e.key!=="Enter")return;const cmd=input.value.trim();write("nexus:~$ "+cmd);input.value="";const [c,...args]=cmd.split(" "),arg=args.join(" ");
 switch(c.toLowerCase()){
 case "":break;case "help":write("Available commands: help, date, time, whoami, apps, clear, echo [text], about");break;
 case "date":write(new Date().toDateString());break;case "time":write(new Date().toLocaleTimeString());break;
 case "whoami":write("guest@NEXUS · local browser session");break;
 case "apps":write("Files · Notes · Terminal · Calculator · Settings · About");break;
 case "echo":write(arg);break;case "about":write("NEXUS 1.0 — portable web desktop. This console is simulated.");break;
 case "clear":out.innerHTML="";break;default:write("Command not found: "+c+". Type help.");}
 });
}
function wireCalc(win){let current="0",stored=null,op=null,reset=false;const display=win.querySelector("#calcDisplay");function show(){display.value=current}win.querySelectorAll("[data-key]").forEach(b=>b.onclick=()=>{const k=b.dataset.key;if(k==="C"){current="0";stored=null;op=null}else if(k==="⌫"){current=current.length>1?current.slice(0,-1):"0"}else if(k==="±"){current=String(-Number(current))}else if(k==="%"){current=String(Number(current)/100)}else if(["+","−","×","÷"].includes(k)){stored=Number(current);op=k;reset=true}else if(k==="="){if(op&&stored!==null){const n=Number(current);let r=op==="+"?stored+n:op==="−"?stored-n:op==="×"?stored*n:stored/n;current=Number.isFinite(r)?String(Number(r.toPrecision(11))):"Error";op=null;stored=null;reset=true}}else{if(current==="Error"||reset){current="0";reset=false}current=current==="0"&&k!=="."?k:current+(k==="."&&current.includes(".")?"":k)}show()})}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("#installBtn").classList.remove("hidden")});
$("#installBtn").onclick=async()=>{if(!deferredInstall){toast("Use your browser menu → Install app / Add to Home screen");return}deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("#installBtn").classList.add("hidden")};
window.addEventListener("appinstalled",()=>toast("NEXUS installed successfully"));
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
if(location.protocol==="file:")$("#networkState").textContent="PREVIEW MODE";
else $("#networkState").textContent="WEB ENVIRONMENT";
