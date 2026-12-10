import { advanceGameProjects } from "./game-studio.js";
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const round=n=>Math.round(Number(n)||0);

export function unitManufacturingCost(product,state={}) {
  const componentCost=Math.max(0,Number(product.manufacturingCost)||0);
  const base=Math.max(18,round(componentCost*1.55+24));
  const partner=(state.contracts||[]).some(x=>(typeof x==="string"?x:x.id)==="manufacturing");
  return Math.max(18,round(base*(partner ? 0.88 : 1)));
}

export function launchProduct(state,productId) {
  const product=state.products.find(p=>String(p.id)===String(productId));
  if(!product)throw new Error("Product not found.");
  if(product.stage!=="Concept")throw new Error("This product is already in the launch pipeline.");
  const marketing=45000;
  const unitCost=unitManufacturingCost(product,state);
  const openingStock=300;
  const production=unitCost*openingStock;
  const total=marketing+production;
  if(state.cash<total)throw new Error("Not enough capital for launch marketing and the first 300 units.");
  state.cash-=total;
  product.stage="Ready for presentation";
  product.unitCost=unitCost;
  product.inventory=(Number(product.inventory)||0)+openingStock;
  product.unitsSold=Number(product.unitsSold)||0;
  product.lifetimeRevenue=Number(product.lifetimeRevenue)||0;
  product.launchMonth={year:state.year,month:state.month};
  state.news.push(`${product.name} is ready for its official product presentation.`);
  return {marketing,production,openingStock,unitCost};
}

export function publishProduct(state,productId) {
  const product=state.products.find(p=>String(p.id)===String(productId));
  if(!product)throw new Error("Product not found.");
  if(product.stage!=="Ready for presentation")throw new Error("This product is not awaiting presentation.");
  product.stage="Live";
  state.storeOpen=true;
  product.launchMonth={year:state.year,month:state.month};
  state.news.push(product.name+" has been officially unveiled and is now available in the store.");
  return product;
}

export function manufactureUnits(state,productId,units=500) {
  const product=state.products.find(p=>String(p.id)===String(productId));
  if(!product||product.stage!=="Live")throw new Error("Only launched products can be manufactured.");
  const count=clamp(round(units),100,5000);
  const unitCost=Number(product.unitCost)||unitManufacturingCost(product);
  const cost=count*unitCost;
  if(state.cash<cost)throw new Error("Insufficient capital for this production run.");
  state.cash-=cost;
  product.inventory=(Number(product.inventory)||0)+count;
  state.news.push(`${count.toLocaleString()} additional ${product.name} units entered production.`);
  return {units:count,cost};
}

export function closeMonth(state,balance) {
  const payroll=state.employees.length*balance.monthlyCosts.employee;
  const office=balance.monthlyCosts.officeBase*state.office;
  const developmentCost=(state.gameProjects||[]).filter(p=>p.status==="In development").reduce((sum,p)=>sum+(Number(p.monthlyCost)||0),0);
  const operatingCost=payroll+office+developmentCost;
  if(state.cash<operatingCost)throw new Error("Insufficient funds to cover operations and active game development.");
  advanceGameProjects(state);
  state.cash-=payroll+office;
  let revenue=0,totalSold=0;
  const sales=[];
  for(const product of state.products.filter(p=>p.stage==="Live"&&state.storeOpen)) {
    const baseQuality=clamp(Number(product.spec?.performance||40)*.45+Number(product.spec?.reliability||60)*.3+Number(product.spec?.value||55)*.25,15,100);
    const reviews=product.reviews||[];
    const reviewAverage=reviews.length?reviews.reduce((sum,review)=>sum+(Number(review.score)||0),0)/reviews.length:baseQuality;
    const quality=clamp(reviews.length?baseQuality*.75+reviewAverage*.25:baseQuality,15,100);
    const priceFactor=clamp(1.35-(Number(product.price)||399)/650,.25,1.35);
    const retailPartner=(state.contracts||[]).some(x=>(typeof x==="string"?x:x.id)==="retail");
    const campaign=state.marketingCampaign;
    const regionBoost=campaign?({"north-america":1.1,europe:1.05,asia:1.12,"south-america":.96,africa:.92}[campaign.region]||1):1;
    const typeBoost=campaign?(campaign.type==="competitive"?1.08:campaign.type==="launch"?1.05:1):1;
    const campaignBoost=campaign&&campaign.productId===product.id?(Number(campaign.multiplier)||1)*regionBoost*typeBoost:1;
    const demandBoost=(retailPartner?1.15:1)*(Number(state.marketingBoost)||1)*campaignBoost;
    const demand=Math.max(1,round((state.fans*.035+18)*(quality/65)*priceFactor*demandBoost));
    const sold=Math.min(Number(product.inventory)||0,demand);
    const income=sold*(Number(product.price)||0);
    product.inventory=Math.max(0,(Number(product.inventory)||0)-sold);
    product.unitsSold=(Number(product.unitsSold)||0)+sold;
    product.lifetimeRevenue=(Number(product.lifetimeRevenue)||0)+income;
    revenue+=income;totalSold+=sold;
    if(sold)sales.push(`${product.name}: ${sold.toLocaleString()} sold`);
  }
  const subscriptionRevenue=state.subscription&&state.storeOpen?round(state.fans*.75):0;
  revenue+=subscriptionRevenue;
  state.cash+=revenue;
  if(totalSold)state.fans+=Math.max(1,round(totalSold*.12));
  state.month++;
  if(state.month>12){state.month=1;state.year++;state.fans=round(state.fans*1.08);state.news.push("A new year begins. Consumer expectations and technology continue to evolve.");}
  state.lastMonth={operatingCost,revenue,subscriptionRevenue,totalSold,net:revenue-operatingCost};
  state.marketingBoost=1;
  state.marketingCampaign=null;
  state.news.push(`Month closed: ${moneyLabel(revenue)} sales revenue, ${moneyLabel(operatingCost)} operating costs, ${totalSold.toLocaleString()} units sold.`);
  for(const line of sales)state.news.push(line+".");
  return state.lastMonth;
}

function moneyLabel(value){return "$"+round(value).toLocaleString("en-US");}
