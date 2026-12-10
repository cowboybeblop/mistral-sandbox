/* ---------- le camp ---------- */
/* Les allies recrutes marchent derriere toi et frappent a leur rythme. */
const CAMP=[
 {id:"ronin", type:"ronin",  ech:.92,arme:1},
 {id:"archer",type:"archer", ech:.90,arme:0},
 {id:"moine", type:"moine",  ech:.92,arme:1},
 {id:"onmyo", type:"pelerin",ech:.94,arme:1}
];
const FLECHES=[];
function campVisible(){
  const o=[];
  CAMP.forEach(a=>{if(lvl(a.id)>0)o.push(a)});
  return o.slice(0,4)
}
function poseAllie(a,k,arret){
  if(!arret)return "course";
  const per=27+k*6, ph=(tick+k*11)%per;
  if(a.id==="archer")return ph<5?"arme":(ph<10?"tire":"garde");
  if(ph<4)return "arme";
  if(ph<7)return "frappe";
  if(ph<11)return "suivi";
  return "garde"
}
function dessinerCamp(arret,vent){
  const L=campVisible();
  L.forEach((a,k)=>{
    const x=212-64-k*44, y=PIED_S+7+(k%2)*7, e=a.ech*(1-k*.045);
    const po=poseAllie(a,k,arret);
    ombre(x,y,20*e,.13);
    cx.globalAlpha=.88;
    guerrier(x,y,a.type,po,po==="course"?ROUTE.ph:tick+k*11,1,e,vent*.6);
    cx.globalAlpha=1;
    if(arret&&a.id==="archer"&&po==="tire"&&(tick+k*11)%(27+k*6)===5&&FLECHES.length<9)
      FLECHES.push({x:x+26*e,y:y-58*e,v:34});
    if(arret&&po==="frappe"&&(tick+k*11)%(27+k*6)===4&&E&&!E.mort){
      cx.globalAlpha=.55;
      ligne([[E.x-24+jx(10),PIED_E-54+jx(16)],[E.x+8+jx(10),PIED_E-32+jx(16)]],2.4,1.6);
      cx.globalAlpha=1}
  });
  for(let i=FLECHES.length-1;i>=0;i--){
    const f=FLECHES[i];f.x+=f.v;
    ligne([[f.x,f.y],[f.x-17,f.y+4]],1.5,.6);
    forme([[f.x,f.y],[f.x-6,f.y-3],[f.x-6,f.y+3]],.5);
    if(f.x>(E?E.x:W)-14||f.x>W+30)FLECHES.splice(i,1)}
}

