(() => {
 const D=DESKTOP_WORLD,O=OSChrome,F=DesktopFX,M=PixelMascot;
 const {rect:R,box:B,label:L,u,hash}=D;
 const cream='#FFE6B8',ink='#242337';
 function office(c,t){
   const a=u(t,15.03,17.15);
   D.drawWallpaper(c,t,{theme:'clear_sky',camX:(t-15)*54});
   D.city(c,t,1280,720,false,14);
   D.menu(c,t,'通讯录');
   const dy=173*(1-a);
   O.drawWindow(c,92,72+dy,1096,416,{title:'通讯录   /   个人名片',titleH:38},(cc,x,y,w,h)=>{
     c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
     B(c,x+39,y+33,310,306,'#EFC398');
     c.save();c.beginPath();c.rect(x+39,y+33,310,306);c.clip();
     for(let i=0;i<9;i++)B(c,x+39,y+33+(i*41+a*185)%310,310,4,'#FFDCAC');
     B(c,x+39,y+286,310,53,'#945446');
     D.partner(c,x+194,y+286,t,{px:17,pose:t<16.55?'idle':'hold',emotion:t<17.14?'focus':'happy'});
     const jump=u(t,16.45,17.04);
     c.save();c.translate(x+189,y-82+jump*184);c.rotate((1-jump)*.48);
     B(c,-78,-18,156,31,'#A76431');B(c,-78,-48,25,31,'#F7C05A');B(c,53,-48,25,31,'#F7C05A');B(c,-13,-57,26,42,'#F7C05A');B(c,-78,-24,156,22,'#F7C05A');B(c,-9,-19,18,16,'#FFE7BA');c.restore();
     c.restore();
     const px=x+707;
     L(c,'C O N T A C T   /   城 市 分 部',px,y+60,17,'#D5BA98');
     R(c,x+396,y+96,622,1,0,'#51484A');
     const v=LYRICS[4];
     if(t<v.end)DesktopType.drawLyricRuns(c,{x:px,y:y+211,t,carrier:v.carrier,maxWidth:621,gap:12,lineGap:22,runs:v.words.map(([at,text],j)=>({at:at-.06,text,size:j===3?86:67,line:j>=2?1:0,style:j===3?'cutout_paper':'editorial_serif',enter:'slideUp'}))});
     c.restore();
   });
   if(t>17.04)F.emitBurst(c,{at:17.04,x:285,y:155,count:27,shape:'pixel',speed:139,life:1.2,gravity:70,colors:['#FFF1D0','#E6AE59']},t);
   const dock=O.layoutDesktop(1280,720).dock;O.drawDock(c,{...dock,t,active:5});
 }
 function sky(c,t){
   D.drawWallpaper(c,t,{theme:'midnight_glow',camX:t*19});
   D.menu(c,t,'照片');
   O.drawWindow(c,50,46,1180,624,{title:'城市夜景  ·  实况照片',titleH:34},(cc,x,y,w,h)=>{
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);
    F.drawPixelSky(c,w,h,{bands:31,colors:['#1C223D','#344369','#C37D76']});
    F.drawPixelStars(c,t,{w,maxY:442,count:124,yMin:8,seed:4});
    D.city(c,t,w,h,true,10);
    D.txt(c,t,5,590,96,1055,75);
    B(c,0,488,540,102,'#202135');B(c,0,488,540,9,'#DEA276');
    for(let i=0;i<11;i++)B(c,21+i*48,520,24,37,i%3?'#435571':'#F9C587');
    const p=u(t,18.75,20.09),lift=114*p;
    D.partner(c,364,488,t,{px:15,pose:t<18.9?'idle':'hold',emotion:t<M.actAfter(20.09,.24)?'focus':'star'});
    const starX=491+354*p,starY=345-lift-48*Math.sin(p*Math.PI);
    D.gift(c,starX,starY,.95+1.1*p,t);
    if(t>=20.09){
      F.drawPixelFirework(c,845,231,20.09,t,{colors:['#FFDBA0','#FFA683','#FFF1DC'],speed:200,life:1.2,count:36});
      F.drawLightPool(c,845,231,180,'#FCD289',.58);
    }
    c.restore();
   });
 }
 function letter(c,t){
   D.drawWallpaper(c,t,{theme:'twilight_dusk',camX:t*12});D.menu(c,t,'邮件');
   const p=u(t,21.27,21.78),y=75+(1-p)*55;
   O.drawWindow(c,68,y,1144,528,{title:'新邮件   —   草稿',titleH:39},()=>{
     O.drawLetter(c,92,y+58,1096,370,{heading:'寄往   /   城市分部',t});
     D.txt(c,t,6,640,y+239,1010,69,true);
     R(c,947,y+449,165,54,15,t>24.62?'#9A5841':'#CA6A47');L(c,'发 送   ↗',1029,y+477,24,'#FFF5DA');
     const k=u(t,23.62,24.67);
     O.drawCursor(c,650+376*k,y+402+73*k,1.75);
   });
   const d=u(t,21.28,23.55);D.hero(c,236+295*d,y+428,t,{px:9,pose:t<23.55?'march':'reach',emotion:t<23.86?'focus':'happy'});
   if(t>24.67){
    const f=u(t,24.67,24.92);
    c.save();c.globalAlpha=f;c.translate(640,360);c.scale(.55+.45*f,.55+.45*f);
    O.drawEnvelopeLetter(c,-212,-126,424,252,{t,insertProgress:1,flapProgress:f,sealProgress:f});c.restore();
   }
 }
 D.sent=(c,t)=>{
   D.drawWallpaper(c,t,{theme:'midnight_glow',camX:t*22});D.menu(c,t,'邮件');
   D.city(c,t,1280,720,true,8);
   const f=u(t,24.92,26.13);
   c.save();c.translate(640+894*f,360-352*f-103*Math.sin(f*Math.PI));c.rotate(-.33*f);c.scale(1-.72*f,1-.72*f);
   O.drawEnvelopeLetter(c,-212,-126,424,252,{t,insertProgress:1,flapProgress:1,sealProgress:1});c.restore();
   if(t<27.52)O.glassCard(c,125,476,1030,155,24,1-u(t,27.14,27.52));
   D.txt(c,t,7,640,552,932,79);
   const k=u(t,25.42,27.2);
   D.hero(c,283-408*k,476,t,{px:11,pose:t>25.42?'march':'hold',emotion:t<25.6?'happy':'deadpan',flip:t>25.42});
   if(t>26.1)O.drawToast(c,881,51-120*(1-u(t,26.1,26.45)),366,90,{title:'已发送',body:'城市分部',icon:'mail',t});
 };
 DesktopOSTimeline.shots([[15.03,office,D.meta('office','contact','profile')],[18.38,sky,D.meta('lights','starlight','wide')],[21.27,letter,D.meta('mail','letter','close')],[24.92,D.sent,D.meta('sent','envelope','wide')]]);
})();
