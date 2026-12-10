import "./styles.css";
import balance from "./data/balance.json";
import translations from "./data/i18n.json";
import { askJarvis } from "./ai/jarvis.js";
import { getProductWizard, availableParts, createProduct, wizardProgress } from "./modules/product-designer.js";
import { launchProduct, manufactureUnits, closeMonth } from "./modules/industry-simulation.js";
import { createGameProject, publishGame } from "./modules/game-studio.js";

const STORAGE_KEY="console-empire-save-v1";
const fresh=()=>({company:"Nova Interactive",country:"South Africa",player:"Founder",role:"CEO",cash:balance.startingCash,fans:balance.startingFans,year:balance.startingYear,month:balance.startingMonth,office:1,employees:[{id:1,name:"Mika Chen",role:"Designer",skill:62},{id:2,name:"Ethan Cole",role:"Engineer",skill:58},{id:3,name:"Amara Dlamini",role:"Coder",skill:65}],products:[],gameProjects:[],research:[],lastMonth:null,news:["A new generation of interactive entertainment is taking shape."],language:"en",tutorial:0});
let state=load();
let page="dashboard";
let toastTimer;
let designDraft=null;
function load(){try{const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}");return {...fresh(),...saved,products:(saved.products||[]).map(p=>({...p,inventory:Number(p.inventory)||0,unitsSold:Number(p.unitsSold)||0,lifetimeRevenue:Number(p.lifetimeRevenue)||0})),gameProjects:saved.gameProjects||[]}}catch{return fresh()}}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));toast("Progress saved to this device.");}
function money(n){return new Intl.NumberFormat("en-ZA",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(n)}
function t(k){return translations[state.language]?.[k]||translations.en[k]||k}
function toast(message){const el=document.querySelector("#toast");if(!el)return;el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2400)}
const nav=[["dashboard","⌂","dashboard"],["office","▦","office"],["design","◇","design"],["studio","▣","studio"],["market","↗","market"],["research","⌘","research"]];
function shell(){document.querySelector("#app").innerHTML=`
<div class="app-shell">
<header class="topbar"><div class="brand"><div class="brand-mark">CE</div><div><b>CONSOLE EMPIRE</b><small>INDUSTRY SIMULATOR</small></div></div><button class="icon-btn" id="saveBtn" aria-label="Save">↥</button></header>
<section class="company-strip"><div><span class="eyebrow">YOUR COMPANY</span><h1>${escapeHtml(state.company)}</h1><p>${escapeHtml(state.country)} · ${state.year}</p></div><div class="rank-chip"><span>●</span> INDEPENDENT</div></section>
<div class="stats-row"><div class="stat"><small>AVAILABLE CAPITAL</small><b>${money(state.cash)}</b></div><div class="stat"><small>FANBASE</small><b>${state.fans.toLocaleString()}</b></div><div class="stat"><small>MONTH</small><b>${monthName(state.month)} ${state.year}</b></div></div>
<main id="screen" class="screen"></main>
<nav class="bottom-nav">${nav.map(([id,ico,key])=>`<button data-page="${id}" class="${page===id?"active":""}"><span>${ico}</span><small>${t(key)}</small></button>`).join("")}</nav>
<div id="toast" class="toast"></div>
</div>`;
document.querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>{page=b.dataset.page;render()});
document.querySelector("#saveBtn").onclick=save;
renderScreen();}
function monthName(m){return ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][m-1]}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function card(title,body,tag=""){return `<section class="panel"><div class="panel-head"><h3>${title}</h3>${tag?`<span class="tag">${tag}</span>`:""}</div>${body}</section>`}
function render(){document.querySelectorAll("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));renderScreen()}
function renderScreen(){
 const screen=document.querySelector("#screen");if(!screen)return;
 const views={
 dashboard:()=>dashboard(),
 office:()=>office(),
 design:()=>design(),
 studio:()=>studio(),
 market:()=>market(),
 research:()=>research()
 };
 screen.innerHTML=(views[page]||dashboard)();
 screen.querySelectorAll("[data-action]").forEach(b=>b.onclick=()=>action(b.dataset.action));
 screen.querySelectorAll("[data-style]").forEach(b=>b.onclick=()=>{designDraft.style=b.dataset.style;renderScreen()});
 screen.querySelectorAll("[data-color]").forEach(b=>b.onclick=()=>{designDraft.color=b.dataset.color;renderScreen()});
 screen.querySelectorAll("[data-component]").forEach(b=>b.onchange=()=>{const id=b.dataset.component;designDraft.parts=b.checked?[...new Set([...designDraft.parts,id])]:designDraft.parts.filter(x=>x!==id)});
}
function dashboard(){return `
<div class="welcome"><div><span class="eyebrow">EXECUTIVE OVERVIEW</span><h2>Build what comes next.</h2><p>Your first chapter in the entertainment industry starts here.</p></div><div class="orb"><span>CE</span></div></div>
<div class="section-title"><h3>Company pulse</h3><span class="muted">LIVE SIMULATION</span></div>
<div class="metric-grid"><div class="metric-card"><small>TEAM SIZE</small><b>${state.employees.length}</b><span>talented people</span></div><div class="metric-card"><small>OFFICE TIER</small><b>0${state.office}</b><span>${balance.officeLevels[state.office-1].name}</span></div><div class="metric-card"><small>PRODUCTS</small><b>${state.products.length}</b><span>in your portfolio</span></div><div class="metric-card"><small>MARKET REACH</small><b>${Math.round(state.fans/1000)}K</b><span>potential fans</span></div></div>
${state.lastMonth?card("Last month · financial report",'<div class="ledger-row"><span>Sales revenue</span><b>'+money(state.lastMonth.revenue)+'</b></div><div class="ledger-row"><span>Operating costs</span><b>'+money(state.lastMonth.operatingCost)+'</b></div><div class="ledger-row"><span>Units sold</span><b>'+state.lastMonth.totalSold.toLocaleString()+'</b></div><div class="ledger-row"><span>Net result</span><b>'+money(state.lastMonth.net)+'</b></div>'): ""}${card("JARVIS · Executive intelligence",`<div class="jarvis-line"><div class="jarvis-avatar">J</div><p id="advisor">Your company is young. Build a reliable first product, keep your burn rate controlled and give the market a reason to remember your name.</p></div><button class="text-button" data-action="advisor">Ask JARVIS for an update ↗</button>`,"ADVISOR")}
${card("Market briefing",`<div class="news-list">${state.news.slice(-3).reverse().map(n=>`<p><span class="news-dot"></span>${escapeHtml(n)}</p>`).join("")}</div>`)}
<div class="action-grid"><button class="primary-btn" data-action="advance">Advance one month <span>→</span></button><button class="secondary-btn" data-action="save">Save company</button></div>`}
function office(){const tier=balance.officeLevels[state.office-1],next=balance.officeLevels[state.office];return `
<div class="page-heading"><span class="eyebrow">PEOPLE & CULTURE</span><h2>Your offices</h2><p>Build a team that can turn ambitious ideas into real hardware.</p></div>
${card(tier.name,`<div class="office-visual"><div class="office-building"><i></i><i></i><i></i><i></i><i></i><i></i></div><div><b>LEVEL 0${tier.level}</b><p>Team capacity: ${state.employees.length} / ${tier.capacity}</p></div></div>`, "HEADQUARTERS")}
${card("Your people",state.employees.map(e=>`<div class="employee"><div class="employee-avatar">${e.name.split(" ").map(x=>x[0]).join("")}</div><div class="employee-info"><b>${escapeHtml(e.name)}</b><small>${e.role} · Skill ${e.skill}</small></div><span class="skill-pill">${e.skill}</span></div>`).join("")+`<button class="secondary-btn full" data-action="hire">＋ Hire a junior specialist · $18,000</button>`)}
${card("Next office expansion",next?`<p class="muted">Upgrade to ${next.name} and expand capacity to ${next.capacity} employees.</p><button class="primary-btn full" data-action="upgrade">Upgrade · ${money(next.cost)} →</button>`:"<p>Your company has reached the highest office tier.</p>")}`}
function design(){
 if(designDraft)return designWizard();
 const tiles='<div class="product-grid">'+
 '<button class="product-tile" data-action="new-console"><div class="hardware console-art"><i></i></div><b>Home console</b><small>Living-room power</small><span>DESIGN HARDWARE ↗</span></button>'+
 '<button class="product-tile" data-action="new-gamepad"><div class="hardware pad-art"><i></i></div><b>Gamepad</b><small>Precision in your hands</small><span>DESIGN HARDWARE ↗</span></button>'+
 '<button class="product-tile" data-action="new-handheld"><div class="hardware handheld-art"><i></i></div><b>Handheld</b><small>Play beyond the room</small><span>DESIGN HARDWARE ↗</span></button>'+
 '<button class="product-tile" data-action="new-vr"><div class="hardware vr-art"><i></i></div><b>VR headset</b><small>Step into new worlds</small><span>DESIGN HARDWARE ↗</span></button></div>';
 const portfolio=state.products.length?state.products.map(p=>'<div class="portfolio-row"><b>'+escapeHtml(p.name)+'</b><span>'+escapeHtml(p.family)+' · '+escapeHtml(p.stage)+'</span><small>'+(p.inventory||0).toLocaleString()+' in stock · '+(p.unitsSold||0).toLocaleString()+' sold · '+money(p.lifetimeRevenue||0)+' revenue</small><button class="secondary-btn" data-action="'+(p.stage==="Live"?"manufacture:":"launch:")+p.id+'">'+(p.stage==="Live"?"Produce 500":"Launch product")+'</button></div>').join(""):"<p class='muted'>Your product portfolio is empty. Start designing your first device.</p>";
 return '<div class="page-heading"><span class="eyebrow">PRODUCT ENGINEERING</span><h2>Design laboratory</h2><p>Build your hardware from the shell up.</p></div>'+tiles+card("Your portfolio",portfolio);
}
function designWizard(){
 const w=getProductWizard(designDraft.family),p=wizardProgress(designDraft.family,designDraft.step),s=designDraft.step;let body="";
 if(s===0)body=`<label class="field-label">PRODUCT NAME</label><input id="draftName" class="field" maxlength="36" placeholder="Name your device" value="${escapeHtml(designDraft.name)}">`;
 else if(s===1)body=`<label class="field-label">CHASSIS / FORM FACTOR</label><div class="choice-grid">${w.styles.map(x=>`<button class="choice ${designDraft.style===x?"selected":""}" data-style="${escapeHtml(x)}">${escapeHtml(x)}</button>`).join("")}</div><label class="field-label">FINISH</label><div class="choice-grid">${w.colors.map(x=>`<button class="choice ${designDraft.color===x?"selected":""}" data-color="${escapeHtml(x)}">${escapeHtml(x)}</button>`).join("")}</div>`;
 else if(s>=2&&s<=7){const cat=w.subsystems[s-2];const items=availableParts(designDraft.family,state.year).filter(x=>x.category===cat);body=`<div class="component-heading"><b>${cat} selection</b><span class="tag">ERA ${state.year}</span></div><p class="muted">Choose the components for this subsystem.</p>${items.length?items.map(x=>`<label class="component-option"><input type="checkbox" data-component="${x.id}" ${designDraft.parts.includes(x.id)?"checked":""}><span><b>${escapeHtml(x.name)}</b><small>${x.category} · ${x.era} · ${money(x.cost)}</small></span><strong>${x.performance} PWR</strong></label>`).join(""):"<p class='muted'>No parts available in this era. Continue to the next stage.</p>"}`;}
 else body=`<label class="field-label">TARGET RETAIL PRICE (USD)</label><input id="draftPrice" class="field" type="number" min="1" value="${designDraft.price}"><p class="muted">The production cost is calculated from your selected components.</p>`;
 return `<div class="page-heading"><span class="eyebrow">HARDWARE DESIGN WORKSHOP</span><h2>${escapeHtml(w.label)}</h2><p>Configure your next product.</p></div><div class="wizard-progress"><div><b>STEP ${p.current} / ${p.total}</b><span>${p.percent}% COMPLETE</span></div><i><em style="width:${p.percent}%"></em></i></div>${card(p.title,body)}<div class="wizard-actions"><button class="secondary-btn" data-action="wizard-back" ${s===0?"disabled":""}>← Back</button><button class="primary-btn" data-action="wizard-next">${s===8?"Build prototype":"Continue →"}</button></div><button class="text-button" data-action="wizard-cancel">Cancel design</button>`;
}
function studio(){
 const projects=(state.gameProjects||[]).map(p=>'<div class="project-row"><div><b>'+escapeHtml(p.name)+'</b><small>'+escapeHtml(p.genre)+' · '+escapeHtml(p.scale)+' · '+escapeHtml(p.status)+'</small><div class="bar"><i style="width:'+p.progress+'%"></i></div><small>'+p.progress+'% complete'+(p.status==="Published"?' · '+(p.unitsSold||0).toLocaleString()+' copies sold':'')+'</small></div>'+(p.status==="Ready to publish"?'<button class="primary-btn" data-action="publish:'+p.id+'">Publish game</button>':'')+'</div>').join("");
 return '<div class="page-heading"><span class="eyebrow">CREATIVE DIVISION</span><h2>Game studio</h2><p>Develop games, manage production and publish original releases.</p></div>'+
 card("New game project",'<label class="field-label">GAME TITLE</label><input id="gameName" class="field" placeholder="e.g. Echoes of Meridian" maxlength="40"><div class="form-grid"><div><label class="field-label">GENRE</label><select id="genre" class="field"><option>Adventure</option><option>Action</option><option>Racing</option><option>Strategy</option><option>Role-playing</option><option>Sports</option><option>Simulation</option></select></div><div><label class="field-label">SCALE</label><select id="scale" class="field"><option>Indie</option><option>AA</option><option>AAA</option></select></div></div><button class="primary-btn full" data-action="create-game">Start development →</button>')+
 card("Studio pipeline",projects||'<p class="muted">No games in development yet. Start an indie project or fund a larger production.</p>');
}
function market(){return `
<div class="page-heading"><span class="eyebrow">INTELLIGENCE & COMMERCE</span><h2>Market centre</h2><p>Watch demand, understand rivals and make your next move.</p></div>
${card("Regional outlook",`<div class="region-row"><span>North America</span><b>High demand</b><div class="bar"><i style="width:88%"></i></div></div><div class="region-row"><span>Europe</span><b>Growing</b><div class="bar"><i style="width:70%"></i></div></div><div class="region-row"><span>Asia-Pacific</span><b>Emerging</b><div class="bar"><i style="width:62%"></i></div></div><div class="region-row"><span>South America</span><b>Developing</b><div class="bar"><i style="width:42%"></i></div></div>`)}
${card("Sales & marketing",`<p class="muted">Launch campaigns become available when you have a product ready for the market.</p><button class="secondary-btn full" data-action="campaign">Plan awareness campaign · $35,000</button>`)}
${card("Company ledger",`<div class="ledger-row"><span>Current capital</span><b>${money(state.cash)}</b></div><div class="ledger-row"><span>Monthly team payroll</span><b>${money(state.employees.length*balance.monthlyCosts.employee)}</b></div><div class="ledger-row"><span>Fans</span><b>${state.fans.toLocaleString()}</b></div>`)}`}
function research(){return `
<div class="page-heading"><span class="eyebrow">FUTURE SYSTEMS</span><h2>Research & development</h2><p>Unlock the materials, architectures and manufacturing methods of tomorrow.</p></div>
${card("Available disciplines",["Silicon architecture","Thermal engineering","Memory systems","Storage technology","Wireless communication","Display science","Acoustics","Manufacturing","Online infrastructure","Developer tools"].map((x,i)=>`<div class="research-row"><div class="research-icon">${["◈","♨","▤","▣","⌁","◉","♫","⚙","⌘","⌑"][i]}</div><div><b>${x}</b><small>Foundation programme · ${i<3?"Available":"Locked"}</small></div><span class="tag">${i<3?"OPEN":"LATER"}</span></div>`).join(""))}
${card("Research budget",`<p class="muted">Invest in research to unlock higher-performing components and more efficient production.</p><button class="primary-btn full" data-action="research">Fund research · $25,000</button>`)}`}
function action(type){
 if(type==="save")return save();
 if(type==="advance"){try{closeMonth(state,balance);saveSilent();render();toast(`Month closed. Net result: ${money(state.lastMonth.net)}.`)}catch(e){toast(e.message)}return;}
 if(type.startsWith("publish:")){try{const result=publishGame(state,type.split(":")[1]);saveSilent();render();toast(`Published. ${result.units.toLocaleString()} copies sold for ${money(result.revenue)} revenue.`)}catch(e){toast(e.message)}return;}
 if(type.startsWith("launch:")){try{const result=launchProduct(state,type.split(":")[1]);saveSilent();render();toast(`Launch funded. ${result.openingStock} units manufactured.`)}catch(e){toast(e.message)}return;}
 if(type.startsWith("manufacture:")){try{const result=manufactureUnits(state,type.split(":")[1],500);saveSilent();render();toast(`${result.units} units manufactured for ${money(result.cost)}.`)}catch(e){toast(e.message)}return;}
 if(type==="hire"){if(state.cash<18000)return toast("Not enough capital.");state.cash-=18000;const roles=["Designer","Coder","Engineer","Marketer"];const names=["Noah Patel","Zara Mokoena","Leo Fischer","Maya Okafor","Aiden Brooks"];state.employees.push({id:Date.now(),name:names[state.employees.length%names.length],role:roles[state.employees.length%4],skill:45+Math.floor(Math.random()*20)});saveSilent();render();toast("A new specialist joined your team.");}
 if(type==="upgrade"){const next=balance.officeLevels[state.office];if(!next||state.cash<next.cost)return toast("Insufficient capital for this upgrade.");state.cash-=next.cost;state.office++;saveSilent();render();toast("Headquarters upgraded.");}
 if(type==="advisor"){const el=document.querySelector("#advisor");el.textContent="JARVIS is reviewing the current market...";askJarvis("advisor",{company:state.company,cash:state.cash,fans:state.fans,year:state.year}).then(r=>{if(el.isConnected)el.textContent=typeof r==="string"?r:r.text||r.message||JSON.stringify(r)})}
 if(type.startsWith("new-")){const family=({"new-console":"homeConsole","new-gamepad":"gamepad","new-handheld":"handheld","new-vr":"vr"})[type];const w=getProductWizard(family);designDraft={family,step:0,name:"",style:w.styles[0],color:w.colors[0],price:family==="homeConsole"?399:99,parts:[]};renderScreen();return;}
 if(type==="wizard-cancel"){designDraft=null;renderScreen();return;}
 if(type==="wizard-back"){if(designDraft.step>0)designDraft.step--;renderScreen();return;}
 if(type==="wizard-next"){const s=designDraft.step;if(s===0){const n=document.querySelector("#draftName").value.trim();if(!n)return toast("Enter a product name.");designDraft.name=n;}if(s===8){const price=Number(document.querySelector("#draftPrice").value);if(!Number.isFinite(price)||price<1)return toast("Enter a valid price.");designDraft.price=price;try{const product=createProduct({id:Date.now(),...designDraft,year:state.year});state.products.push(product);state.news.push(product.name+" entered the hardware prototype programme.");designDraft=null;saveSilent();render();toast("Prototype created with your selected components.");}catch(e){toast(e.message)}return;}designDraft.step++;renderScreen();return;}
 if(type==="create-game"){const name=document.querySelector("#gameName").value.trim();const genre=document.querySelector("#genre").value,scale=document.querySelector("#scale").value;try{createGameProject(state,{name,genre,scale});saveSilent();render();toast("Game project entered development.");}catch(e){toast(e.message)}return;}
 if(type==="campaign"){if(state.cash<35000)return toast("Insufficient capital.");state.cash-=35000;state.fans+=Math.round(500+Math.random()*700);saveSilent();render();toast("Awareness campaign completed.");}
 if(type==="research"){if(state.cash<25000)return toast("Insufficient capital.");state.cash-=25000;state.research.push("Foundation research "+state.research.length);saveSilent();render();toast("Research programme funded.");}
}
function saveSilent(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}
shell();

