"use strict";
(() => {
const $=id=>document.getElementById(id);
const prefix="worthkind-vikings:";
let storageAvailable=true;
const get=(key,fallback)=>{try{const raw=localStorage.getItem(prefix+key);return raw===null?fallback:JSON.parse(raw)}catch{storageAvailable=false;return fallback}};
const set=(key,value)=>{try{localStorage.setItem(prefix+key,JSON.stringify(value));return true}catch{storageAvailable=false;return false}};
const theme=$("appearance"), allowed=["system","light","dark"];const savedTheme=get("theme","system");
function applyTheme(value){const next=allowed.includes(value)?value:"system";document.documentElement.dataset.theme=next;theme.value=next;}
applyTheme(savedTheme);theme.addEventListener("change",()=>{applyTheme(theme.value);set("theme",theme.value)});
const nav=document.querySelector(".mobile-nav");nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.open=false));document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.open){nav.open=false;nav.querySelector("summary").focus()}});
document.querySelectorAll("img").forEach(img=>{const fail=()=>{img.hidden=true;const fig=img.closest("figure");if(fig){const caption=fig.querySelector("figcaption");if(caption)caption.textContent="Original Nordic landscape illustration"}};img.addEventListener("error",fail);if(img.complete&&img.naturalWidth===0)fail()});
const goals={
standard:["Upgrade a building","Train warriors","Learn Knowledge","Gather resources","Review available standard quests"],
daily:["Develop a building","Train warriors","Learn Knowledge","Help a clanmate","Check and claim quest rewards"],
weekly:["Review your military setup","Upgrade useful equipment","Participate in clan activities","Review research priorities","Check weekly quest rewards"],
monthly:["Review long-term town goals","Develop Hero or Shaman progression","Plan resource reserves","Review available competitions","Check monthly quest rewards"]};
let period="daily";let state=get("checklists",{});if(!state||typeof state!=="object"||Array.isArray(state))state={};for(const k of Object.keys(goals)){if(!Array.isArray(state[k]))state[k]=[];state[k]=[...new Set(state[k].filter(v=>Number.isInteger(v)&&v>=0&&v<goals[k].length))]}
function renderChecklist(){const list=$("quest-list");list.replaceChildren();const current=state[period];for(const [i,label] of goals[period].entries()){const row=document.createElement("label");row.className="quest-row";const input=document.createElement("input");input.type="checkbox";input.checked=current.includes(i);const span=document.createElement("span");span.textContent=label;row.append(input,span);list.append(row);input.addEventListener("change",()=>{state[period]=input.checked?[...new Set([...state[period],i])]:state[period].filter(x=>x!==i);set("checklists",state);progress()})}progress()}
function progress(){$("quest-progress").max=goals[period].length;$("quest-progress").value=state[period].length;$("quest-count").textContent=state[period].length+" / "+goals[period].length;document.querySelectorAll("#quest-options button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.period===period)))}
$("quest-options").addEventListener("click",e=>{const b=e.target.closest("button[data-period]");if(!b||!Object.hasOwn(goals,b.dataset.period))return;period=b.dataset.period;renderChecklist()});
$("reset-checklist").addEventListener("click",()=>{state[period]=[];set("checklists",state);renderChecklist()});renderChecklist();
async function copy(value){try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value);return true}}catch{}const field=document.createElement("textarea");field.value=value;field.setAttribute("readonly","");field.style.position="fixed";field.style.opacity="0";document.body.append(field);const active=document.activeElement;field.select();let ok=false;try{ok=document.execCommand("copy")}catch{}field.remove();if(active instanceof HTMLElement)active.focus();return ok}
const pageUrl=()=>location.origin+location.pathname;
function status(id,msg){$(id).textContent=msg}
$("copy-site").addEventListener("click",async()=>status("share-status",await copy(pageUrl())?"Link copied.":"Could not copy. Copy the address from your browser."));
$("share-site").addEventListener("click",async()=>{if(navigator.share){try{await navigator.share({title:"Vikings: War of Clans | Worthkind",text:"Explore the independent fan guide.",url:pageUrl()});status("share-status","Share opened successfully.");return}catch(e){if(e.name==="AbortError")return}}status("share-status",await copy(pageUrl())?"Link copied.":"Copy the address from your browser to share.")});
$("whatsapp").href="https://wa.me/?text="+encodeURIComponent("Explore Vikings: War of Clans with Worthkind. "+pageUrl());
const topic=$("idea-topic"),idea=$("idea-text");let draft=get("draft",{});if(draft&&typeof draft==="object"){if([...topic.options].some(o=>o.value===draft.topic))topic.value=draft.topic;if(typeof draft.text==="string")idea.value=draft.text.slice(0,2000)}
function updateDraft(persist=true){$("idea-count").textContent=idea.value.length+" / 2000";$("copy-idea").disabled=!idea.value.trim();if(persist){const ok=set("draft",{topic:topic.value,text:idea.value});status("idea-status",ok?"Draft saved on this device.":"Browser storage unavailable. Draft will not survive a reload.")}}
idea.addEventListener("input",()=>updateDraft());topic.addEventListener("change",()=>updateDraft());updateDraft(false);
$("copy-idea").addEventListener("click",async()=>{const value=idea.value.trim();if(!value)return;const ok=await copy("Topic: "+topic.value+"\n\n"+value);status("idea-status",ok?"Suggestion copied. Open the official forum to post it yourself.":"Copy failed. Select the text and copy it manually.")});
$("clear-idea").addEventListener("click",()=>{idea.value="";topic.selectedIndex=0;updateDraft();status("idea-status","Draft cleared.");idea.focus()});
$("clear-local").addEventListener("click",()=>{if(!window.confirm("Clear this site's theme, checklists and draft on this device?"))return;let ok=true;try{for(const key of ["theme","checklists","draft"])localStorage.removeItem(prefix+key)}catch{ok=false}applyTheme("system");for(const key of Object.keys(goals))state[key]=[];period="daily";renderChecklist();idea.value="";topic.selectedIndex=0;updateDraft(false);status("idea-status","Draft cleared.");status("clear-status",ok?"Local preferences and drafts cleared.":"Session reset; persistent storage could not be accessed.")});
if(!storageAvailable){status("idea-status","Browser storage unavailable. Drafts and checklist changes may not survive a reload.")}
})();