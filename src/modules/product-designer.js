import { hasResearch } from "../data/research-catalog.js";
import families from "../data/product-families.json";
import parts from "../data/components.json";

export function getProductWizard(family) {
  const definition=families[family];
  if(!definition)throw new Error("Unknown product family: "+family);
  return {...definition,key:family,totalPages:definition.pages.length};
}

export function availableParts(family,year) {
  const key=({homeConsole:"homeConsole",gamepad:"gamepad",handheld:"handheld",vr:"vr"})[family];
  return (parts[key]||[]).filter(part=>part.era<=year).map(part=>({...part,available:true}));
}

export function partsForSubsystem(family,subsystem,year) {
  const aliases = {
    "homeConsole|CPU": ["CPU"],
    "homeConsole|GPU": ["GPU"],
    "homeConsole|Connectivity & media": ["Connectivity & media"],
    "gamepad|Sensors & haptics": ["Sensors & haptics", "Haptics"],
    "handheld|CPU": ["CPU"],
    "handheld|GPU": ["GPU"],
    "handheld|Memory & storage": ["Memory & storage", "Memory", "Storage"],
    "vr|Display & lenses": ["Display & lenses", "Optics"],
    "vr|Tracking": ["Tracking", "Sensors"],
    "vr|Battery & power": ["Battery & power"],
    "vr|Camera": ["Camera"],
    "vr|Spatial audio": ["Spatial audio"],
    "vr|Input controls": ["Input controls"]
  };
  const categories=aliases[`${family}|${subsystem}`]||[subsystem];
  return availableParts(family,year).filter(part=>categories.includes(part.category));
}

export function summarizeDesign(family,selectedParts=[],year=1985,research=[]) {
  const catalog=availableParts(family,year);
  const selected=[...new Set(selectedParts)].map(id=>catalog.find(part=>part.id===id)).filter(Boolean);
  const sum=key=>selected.reduce((total,part)=>total+(Number(part[key])||0),0);
  const average=key=>selected.length?sum(key)/selected.length:0;
  let performance=average("performance");
  if(hasResearch(research,"cpu")&&selected.some(p=>p.category==="CPU"))performance+=6;
  if(hasResearch(research,"gpu")&&selected.some(p=>p.category==="GPU"))performance+=6;
  let reliability=average("reliability");
  if(hasResearch(research,"memory")&&selected.some(p=>["RAM","Memory & storage"].includes(p.category)))reliability+=5;
  return {
    selected:selected.length,
    componentCost:Math.round(sum("cost")*(hasResearch(research,"manufacturing")?0.9:1)),
    performance:Math.round(Math.min(100,performance)),
    reliability:Math.round(Math.min(100,reliability)),
    powerDraw:sum("power"),
    heat:sum("heat"),
    selectedParts:selected
  };
}

export function createProduct({id=Date.now(),name,family,year=1985,price=399,style,color,selectedParts=[],research=[]}) {
  const wizard=getProductWizard(family);
  if(!String(name||"").trim())throw new Error("Product name is required.");
  if(!wizard.styles.includes(style))throw new Error("Choose a valid case or form style.");
  if(!wizard.colors.includes(color))throw new Error("Choose a valid finish.");
  if(!Number.isFinite(Number(price))||Number(price)<=0)throw new Error("Retail price must be greater than zero.");
  const catalog=availableParts(family,year);
  const uniqueIds=[...new Set(selectedParts)];
  const chosen=uniqueIds.map(partId=>{
    const part=catalog.find(item=>item.id===partId);
    if(!part)throw new Error("A selected component is not available in this era.");
    return part;
  });
  if(!chosen.length)throw new Error("Select at least one component before building the prototype.");
  const rawCost=chosen.reduce((sum,p)=>sum+p.cost,0);
  const cost=Math.round(rawCost*(hasResearch(research,"manufacturing")?0.9:1));
  let performance=chosen.length?chosen.reduce((sum,p)=>sum+p.performance,0)/chosen.length:35;
  if(hasResearch(research,"cpu")&&chosen.some(p=>p.category==="CPU"))performance+=6;
  if(hasResearch(research,"gpu")&&chosen.some(p=>p.category==="GPU"))performance+=6;
  let reliability=chosen.length?chosen.reduce((sum,p)=>sum+p.reliability,0)/chosen.length:65;
  if(hasResearch(research,"memory")&&chosen.some(p=>["RAM","Memory & storage"].includes(p.category)))reliability+=5;
  const heat=chosen.reduce((sum,p)=>sum+Math.max(0,p.heat),0);
  const cooling=chosen.reduce((sum,p)=>sum+Math.max(0,-p.heat),0)+(hasResearch(research,"cooling")?8:0);
  return {
    id:String(id),name:String(name).trim(),family,year,price:Number(price)||0,style,color,
    stage:"Concept",revision:1,parts:chosen.map(({id,name,category})=>({id,name,category})),
    manufacturingCost:Math.round(cost),componentCount:chosen.length,componentIds:chosen.map(p=>p.id),spec:{
      performance:Math.round(Math.min(100,performance)),
      reliability:Math.round(Math.min(100,reliability)),
      thermals:Math.round(Math.max(0,Math.min(100,78+cooling-heat))),
      noise:Math.round(Math.max(10,Math.min(100,82-heat*.7+(hasResearch(research,"acoustics")?8:0)))),
      battery:Math.min(100,(family==="handheld"?65:family==="gamepad"?75:45)+(hasResearch(research,"battery")?10:0)),
      stability:70,library:20,
      value:Math.round(Math.max(0,Math.min(100,100-(Number(price)||0)/12+(hasResearch(research,"market")?6:0))))
    }
  };
}

export function wizardProgress(family,pageIndex) {
  const wizard=getProductWizard(family);
  const current=Math.max(0,Math.min(wizard.totalPages-1,pageIndex));
  return {current:current+1,total:wizard.totalPages,percent:Math.round((current+1)/wizard.totalPages*100),title:wizard.pages[current],canGoBack:current>0,canGoNext:current<wizard.totalPages-1};
}
