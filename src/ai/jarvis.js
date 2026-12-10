import { JARVIS_URL, JARVIS_TIMEOUT_MS, JARVIS_CACHE_PREFIX } from "./config.js";

const offline = {
  advisor: ["The market rewards focus. Invest in reliability before chasing headline performance.","Your next advantage may be production discipline, not another expensive component."],
  review: ["A promising machine with a clear identity. Its value proposition will decide whether players embrace it.","The specification is competitive, but execution and launch stability will shape its reputation."],
  news: ["Analysts watch the rising cost of components as manufacturers prepare their next moves.","A new wave of studios is competing for attention in a crowded entertainment market."],
  rival: ["We respect the ambition. The market, however, only remembers products that ship."],
  generic: ["The board is watching. Make the next decision count."]
};

const pick = (items, seed="") => items[[...seed].reduce((n,c)=>n+c.charCodeAt(0),0)%items.length];
function promptFor(kind,payload) {
  const context=JSON.stringify(payload);
  if(kind==="advisor")return "You are JARVIS, the strategic AI advisor inside a console-industry tycoon game. Address the player as sir naturally. Give concise, practical advice based only on this game state. Identify one priority and one risk. Do not claim to perform game actions. Current game context: "+context;
  if(kind==="review")return "You are an independent video-game hardware critic. Review this released product fairly and specifically. Discuss its strengths, weaknesses, price and technical specification. Give a concise review paragraph; do not invent real-world testing. Product and calculated review data: "+context;
  if(kind==="rival")return "You are JARVIS analysing a competing console manufacturer. Give a concise strategic assessment using only supplied data: "+context;
  if(kind==="news")return "Write a short in-world industry news bulletin based only on this simulation data: "+context;
  return "You are JARVIS, the strategic assistant in a console-industry tycoon game. Answer concisely using only this context: "+context;
}
export function cacheKey(kind, payload) {
  return JARVIS_CACHE_PREFIX + kind + ":" + JSON.stringify(payload);
}
export async function askJarvis(kind, payload={}, fallback) {
  const key=cacheKey(kind,payload);
  try {
    const saved=localStorage.getItem(key);
    if(saved) return JSON.parse(saved);
  } catch {}
  const backup = fallback ?? pick(offline[kind] || offline.generic, JSON.stringify(payload));
  if(!JARVIS_URL) return backup;
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),JARVIS_TIMEOUT_MS);
  try {
    const response=await fetch(JARVIS_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:promptFor(kind,payload),model_choice:"v3"}),signal:controller.signal});
    if(!response.ok) throw new Error("JARVIS proxy unavailable");
    const data=await response.json();
    if(typeof data.response!=="string"||!data.response.trim()) throw new Error("JARVIS returned no response");
    const result=data.response.trim();
    try { localStorage.setItem(key,JSON.stringify(result)); } catch {}
    return result;
  } catch { return backup; }
  finally { clearTimeout(timer); }
}
export function offlineLine(kind="generic", seed="") {
  return pick(offline[kind] || offline.generic, seed);
}
