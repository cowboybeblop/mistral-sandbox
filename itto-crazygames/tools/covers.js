// Génère les 3 couvertures CrazyGames à partir de tools/scene.png (npm: playwright déjà installé)
const {chromium}=require('playwright');const path=require('path');
const D=path.resolve(__dirname);
const tpl=(w,h,pos,tsize)=>`<html><style>
@font-face{font-family:S;font-weight:600;src:url(shippori-600.woff2)}
*{margin:0;box-sizing:border-box}body{width:${w}px;height:${h}px;overflow:hidden;position:relative;
background:#e8dec5 url(scene.png) ${pos} no-repeat;font-family:S}
.top{position:absolute;inset:0 0 auto 0;height:${h*.42}px;
background:linear-gradient(#e8dec5 0%,#e8dec5 52%,rgba(232,222,197,0) 100%);text-align:center;padding-top:${h*.05}px}
h1{font-size:${tsize}px;font-weight:600;letter-spacing:.14em;color:#191713;line-height:1;padding-left:.14em}
p{font-size:${tsize*.2}px;letter-spacing:.2em;color:#6f6752;margin-top:${tsize*.08}px}
.sceau{position:absolute;right:${w*.04}px;bottom:${h*.05}px;width:${tsize*.5}px;height:${tsize*.5}px;background:#a8413a;
color:#e8dec5;display:grid;place-items:center;font-size:${tsize*.3}px;border-radius:3px}
</style><body><div class="top"><h1>一刀</h1><p>chronique d'une lame</p></div><div class="sceau">侍</div></body></html>`;
(async()=>{const b=await chromium.launch();
 for(const [n,w,h,pos,ts] of [['cover_1920x1080',1920,1080,'center bottom/cover',230],['cover_800x1200',800,1200,'43% bottom/auto 85%',150],['cover_800x800',800,800,'52% bottom/auto 100%',150]]){
  const p=await b.newPage({viewport:{width:w,height:h}});
  require('fs').writeFileSync(path.join(D,'_cover.html'),tpl(w,h,pos,ts));await p.goto('file://'+path.join(D,'_cover.html'));await p.waitForTimeout(800);
  await p.screenshot({path:path.join(D,'..','covers',n+'.png')});await p.close()}
 await b.close();require('fs').unlinkSync(path.join(D,'_cover.html'))})();
