const SCALE={
  Indie:{monthlyCost:12000,marketing:18000,price:24,work:100,baseUnits:180},
  AA:{monthlyCost:42000,marketing:65000,price:44,work:170,baseUnits:900},
  AAA:{monthlyCost:135000,marketing:220000,price:64,work:260,baseUnits:4200}
};
const round=n=>Math.round(Number(n)||0);
export function createGameProject(state,{name,genre,scale="Indie",configuration={}}) {
  const title=String(name||"").trim();
  if(!title)throw new Error("A game title is required.");
  if(!SCALE[scale])throw new Error("Choose a valid game scale.");
  const engine=configuration["GAME ENGINE"]||"Standard Engine";
  if(engine==="In-house Engine"&&!(state.engines||[]).length)throw new Error("Develop an in-house engine before selecting it.");
  if((state.gameProjects||[]).some(p=>p.name.toLowerCase()===title.toLowerCase()))throw new Error("A project with that title already exists.");
  const licensedIp=(state.gameLicenses||[]).find(x=>x.title.toLowerCase()===title.toLowerCase());
  const project={id:String(Date.now()),name:title,genre,scale,configuration,status:"In development",progress:0,engine,platform:configuration["PLATFORM"]||"Home Console",ageRating:configuration["AGE RATING"]||"Everyone",gameClass:configuration["GAME CLASS"]||"Standard",music:configuration["MUSIC & SOUND"]||"Chiptune",licensedIp:licensedIp?{title:licensedIp.title,developer:licensedIp.developer,rating:licensedIp.rating,royalty:licensedIp.royalty}:null,workRequired:SCALE[scale].work,monthlyCost:SCALE[scale].monthlyCost,createdAt:{year:state.year,month:state.month},teamSkill:round((state.employees.filter(e=>/programmer|designer|engineer/i.test(e.role)).reduce((sum,e)=>sum+(Number(e.skill)||0),0)/Math.max(1,state.employees.filter(e=>/programmer|designer|engineer/i.test(e.role)).length)))};
  state.gameProjects=state.gameProjects||[];
  state.gameProjects.push(project);
  state.news.push("Development started on "+title+".");
  return project;
}
export function advanceGameProjects(state) {
  let monthlyCost=0;
  for(const project of state.gameProjects||[]) {
    if(project.status!=="In development")continue;
    monthlyCost+=Number(project.monthlyCost)||0;
  }
  if(state.cash<monthlyCost)throw new Error("Insufficient capital to fund active game development this month.");
  state.cash-=monthlyCost;
  for(const project of state.gameProjects||[]) {
    if(project.status!=="In development")continue;
    const specialists=state.employees.filter(e=>/programmer|designer|engineer/i.test(e.role));
    const team=specialists.length?specialists:state.employees;
    const teamSize=Math.max(1,team.length);
    const skill=team.length?team.reduce((sum,e)=>sum+(Number(e.skill)||0),0)/teamSize:30;
    const monthlyWork=Math.max(7,round(skill*.12+teamSize*2+(project.engine==="In-house Engine"?3:0)));
    project.progress=Math.min(100,(Number(project.progress)||0)+Math.ceil(monthlyWork/project.workRequired*100));
    if(project.progress>=100) {
      project.status="Ready to publish";
      const softwareBonus=(state.contracts||[]).reduce((n,x)=>n+(x.id==="software-audio"?3:x.id==="software-security"?2:0),0)+(project.gameClass==="Hardcore"?3:project.gameClass==="Casual"?-2:0);
      project.quality=Math.min(100,round(skill*.72+project.progress*.18+(project.scale==="AAA"?8:project.scale==="AA"?4:0)+(project.engine==="In-house Engine"?5:0)+softwareBonus));
      state.news.push(project.name+" has completed development and is ready to publish.");
    }
  }
  return monthlyCost;
}
export function publishGame(state,projectId) {
  const project=(state.gameProjects||[]).find(p=>String(p.id)===String(projectId));
  if(!project||project.status!=="Ready to publish")throw new Error("This game is not ready to publish.");
  const terms=SCALE[project.scale];
  if(state.cash<terms.marketing)throw new Error("Insufficient capital for the game's launch campaign.");
  state.cash-=terms.marketing;
  const quality=Math.max(20,Number(project.quality)||50);
  const publisher=(state.contracts||[]).some(x=>(typeof x==="string"?x:x.id)==="publishing");
  const ipBonus=project.licensedIp?1.2:1;
  const platformBonus=project.platform==="PC"?1.08:project.platform==="VR" ? 0.92 : 1;
  const cloudBonus=(state.contracts||[]).some(x=>x.id==="software-cloud")?1.08:1;
  const units=round(terms.baseUnits*(quality/65)*(1+state.fans/25000)*(publisher?1.1:1)*ipBonus*cloudBonus*platformBonus);
  const retailPrice=Math.max(1,Number(project.configuration?.price)||terms.price);
  const revenue=units*retailPrice;
  const royaltyPaid=project.licensedIp?round(revenue*(Number(project.licensedIp.royalty)||0)/100):0;
  project.status="Published";
  project.publishedAt={year:state.year,month:state.month};
  project.unitsSold=units;
  project.retailPrice=retailPrice;
  project.lifetimeRevenue=revenue-royaltyPaid;
  project.launchRevenue=revenue-royaltyPaid;
  project.royaltyPaid=royaltyPaid;
  state.cash+=revenue-royaltyPaid;
  state.fans+=Math.max(50,round(units*.08));
  state.news.push(project.name+" launched. "+units.toLocaleString()+" copies sold in its opening month.");
  return {marketing:terms.marketing,units,revenue,royaltyPaid,netRevenue:revenue-royaltyPaid,price:retailPrice};
}
