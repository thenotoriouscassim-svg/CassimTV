export const researchCatalog=[
 {id:"cpu",name:"CPU Architecture",cost:25000,description:"Improve processor design and system performance.",benefit:"+6 CPU performance"},
 {id:"gpu",name:"GPU Architecture",cost:30000,description:"Advance graphics processing and rendering technology.",benefit:"+6 GPU performance"},
 {id:"memory",name:"Memory Technology",cost:22000,description:"Improve memory stability and component reliability.",benefit:"+5 reliability"},
 {id:"cooling",name:"Thermal Engineering",cost:28000,description:"Improve airflow, heat transfer and operating temperatures.",benefit:"+8 thermal rating"},
 {id:"manufacturing",name:"Advanced Manufacturing",cost:45000,description:"Optimise assembly and reduce hardware production costs.",benefit:"−10% component cost"},
 {id:"acoustics",name:"Acoustic Engineering",cost:20000,description:"Reduce fan and system noise through acoustic research.",benefit:"+8 noise rating"},
 {id:"battery",name:"Portable Power Systems",cost:35000,description:"Improve energy density for handheld systems and controllers.",benefit:"+10 battery rating"},
 {id:"market",name:"Market Intelligence",cost:40000,description:"Understand consumer demand and improve product value positioning.",benefit:"+6 value rating"}
];
export function hasResearch(research=[],id){
 return research.some(item=>item===id||item?.id===id);
}