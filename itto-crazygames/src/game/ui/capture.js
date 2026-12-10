/* ═══════════════════════════════════════════════════════════════════════
   録 · LA CAPTURE
   On n'enregistre pas l'ecran : on enregistre la toile. captureStream()
   branche un flux video directement sur le canvas, ce qui evite la boite
   de dialogue de partage d'ecran, ne filme ni la barre du navigateur ni
   le reste de la page, et sort la scene a sa resolution reelle — 2040 px
   de large en plein ecran, la ou une capture d'ecran donnerait la fenetre
   entiere.
   La bande sonore part avec, prise a la sortie du bus maitre : c'est le
   meme son que celui qu'on entend, sans micro et sans fuite.
   ═══════════════════════════════════════════════════════════════════════ */
const REC={on:0, mr:null, bouts:[], t0:0, sortie:null, ext:"webm"};

/* Les navigateurs ne s'accordent pas sur le format : Safari sait faire du
   mp4, les autres du webm en vp9 puis vp8. On prend le premier qui passe. */
const REC_FORMATS=[
  ["video/mp4;codecs=avc1.42E01E","mp4"],
  ["video/webm;codecs=vp9,opus","webm"],
  ["video/webm;codecs=vp8,opus","webm"],
  ["video/webm",                "webm"]
];
function recFormat(){
  if(typeof MediaRecorder==="undefined")return null;
  for(const f of REC_FORMATS)
    if(!MediaRecorder.isTypeSupported||MediaRecorder.isTypeSupported(f[0]))return f;
  return null
}
function recDemarrer(){
  if(REC.on)return;
  if(!cv.captureStream){note("Ce navigateur ne sait pas filmer une toile.");return}
  const F=recFormat();
  if(!F){note("Ce navigateur ne sait pas enregistrer de vidéo.");return}
  RES.force=1;majResolution(1);          /* on filme en pleine finesse */
  let flux;
  try{flux=cv.captureStream(30)}
  catch(e){RES.force=0;majResolution(1);note("La capture a été refusée.");return}
  /* le son, s'il est reveille : on tire une prise sur le bus maitre */
  try{
    snReveiller();
    if(SN.ac&&SN.maitre){
      if(!REC.sortie){REC.sortie=SN.ac.createMediaStreamDestination();
                      SN.maitre.connect(REC.sortie)}
      REC.sortie.stream.getAudioTracks().forEach(t=>flux.addTrack(t))}
  }catch(e){}
  try{REC.mr=new MediaRecorder(flux,{mimeType:F[0],videoBitsPerSecond:12000000})}
  catch(e){RES.force=0;majResolution(1);note("L'enregistrement n'a pas pu démarrer.");return}
  REC.bouts=[];REC.ext=F[1];
  REC.mr.ondataavailable=e=>{if(e.data&&e.data.size)REC.bouts.push(e.data)};
  REC.mr.onstop=recEcrire;
  REC.mr.start(1000);                    /* un morceau par seconde : rien ne se perd */
  REC.on=1;REC.t0=Date.now();
  recMaj();bruit("clic");
  note("Capture en cours ("+cv.width+"×"+cv.height+"). Reclique sur ■ arrêter pour la terminer.")
}
function recArreter(){
  if(!REC.on||!REC.mr)return;
  REC.on=0;recMaj();
  try{REC.mr.stop()}catch(e){}
  RES.force=0;majResolution(1)           /* on rend a la toile sa taille */
}
/* Le fichier part dans les telechargements, comme n'importe quel autre. */
function recEcrire(){
  const b=new Blob(REC.bouts,{type:REC.mr?REC.mr.mimeType:"video/webm"});
  REC.bouts=[];
  if(!b.size){note("La capture est vide.");return}
  const d=new Date(), p=n=>String(n).padStart(2,"0");
  const nom="itto-"+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())
           +"-"+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds())+"."+(REC.ext||"webm");
  const a=document.createElement("a");
  a.href=URL.createObjectURL(b);a.download=nom;
  document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);
  note("Clip enregistré : "+nom+" ("+(b.size/1048576).toFixed(1)+" Mo).")
}
function recBasculer(){REC.on?recArreter():recDemarrer()}
function recMaj(){
  const b=$("recBtn"), t=$("recTemoin");
  if(b){b.classList.toggle("rec",!!REC.on);
        b.textContent=REC.on?"■ arrêter":"● capturer"}
  if(t)t.classList.toggle("on",!!REC.on)
}
/* le chrono du temoin */
function recHorloge(){
  if(!REC.on)return;
  const s=Math.floor((Date.now()-REC.t0)/1000);
  const e=$("recDuree");
  if(e)e.textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0")
}

