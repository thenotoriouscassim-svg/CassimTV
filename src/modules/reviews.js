import weights from "../data/balance.json";
import critics from "../data/critics.json";
import { askJarvis } from "../ai/jarvis.js";

const clamp=(n,min=0,max=100)=>Math.max(min,Math.min(max,Number(n)||0));
const round=n=>Math.round(n*10)/10;
const scoreKey="console-empire:published-review:";

export function calculateReviewScore(spec={},market={}) {
  const factors={
    performance:clamp(spec.performance),
    value:clamp(spec.value ?? (100-clamp((Number(spec.price)||399)/(Number(market.typicalPrice)||399)*50,0,100))),
    thermals:clamp(spec.thermals),
    noise:clamp(spec.noise),
    battery:clamp(spec.battery ?? 65),
    reliability:clamp(spec.reliability ?? 65),
    library:clamp(spec.library ?? market.libraryStrength ?? 35),
    stability:clamp(spec.stability ?? 65)
  };
  const total=Object.entries(weights.reviewWeights).reduce((sum,[key,weight])=>sum+factors[key]*weight,0);
  return {score:round(clamp(total)),factors,weights:weights.reviewWeights};
}

function comparison(spec,market={}) {
  const rivals=(market.rivals||[]).filter(r=>r.name).slice(0,8);
  if(!rivals.length)return "The wider field is still taking shape, so this product must establish its own benchmark.";
  const faster=rivals.filter(r=>(r.performance||0)<(spec.performance||0)).sort((a,b)=>(spec.performance-a.performance)-(spec.performance-b.performance))[0];
  const cheaper=rivals.filter(r=>(r.price||Infinity)<(spec.price||0)).sort((a,b)=>b.price-a.price)[0];
  const lines=[];
  if(faster)lines.push(`Its measured performance rating edges ahead of ${faster.name}.`);
  if(cheaper)lines.push(`${cheaper.name} enters at a lower price, putting pressure on value.`);
  return lines.join(" ")||"Its position is closely matched with the current rival field.";
}

export async function publishReview({product,market={},criticId="the-bench"}) {
  if(!product?.id)throw new Error("A stable product id is required to publish a review.");
  const revision=product.revision||1;
  const key=scoreKey+product.id+":"+revision+":"+criticId;
  try {const cached=localStorage.getItem(key);if(cached)return JSON.parse(cached)} catch {}
  const calculated=calculateReviewScore(product.spec||{},market);
  const critic=critics.find(c=>c.id===criticId)||critics[0];
  const context={product:{name:product.name,family:product.family,price:product.price,spec:calculated.factors},market:{rivals:market.rivals||[],typicalPrice:market.typicalPrice||null},score:calculated.score,critic};
  const generated=await askJarvis("review",context,{outlet:critic.outlet,score:calculated.score,title:`${product.name}: a ${calculated.score>=80?"strong":calculated.score>=65?"promising":"uneven"} first impression`,text:`${comparison(product.spec||{},market)} The published score reflects performance, value, thermals, noise, battery, reliability, library strength and launch stability.`});
  const textValue=typeof generated==="string"?generated:generated.text;
  const review={
    outlet:critic.outlet,
    score:calculated.score,
    title:typeof generated==="object"&&generated.title?generated.title:`${product.name}: review`,
    text:typeof textValue==="string"&&textValue.trim()?textValue:comparison(product.spec||{},market),
    factors:calculated.factors,
    publishedAt:new Date().toISOString(),
    productId:String(product.id),
    revision
  };
  // The first published review for this exact product revision is immutable.
  try {localStorage.setItem(key,JSON.stringify(review))} catch {}
  return review;
}

export function listCritics(){return critics.map(({id,outlet,voice})=>({id,outlet,voice}))}
