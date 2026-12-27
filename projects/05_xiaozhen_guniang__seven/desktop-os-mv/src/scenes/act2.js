(() => {
 const D=DESKTOP_WORLD,O=OSChrome,F=DesktopFX,M=PixelMascot;
 const {rect:R,box:B,label:L,u,hash}=D;
 const ink='#272338',cream='#FFDB9D';
 function carriage(c,x,y,t,ride=true){
   c.save(); c.translate(x,y);
   const b=(...args)=>B(c,...args);
   for(let i=0;i<3;i++){
     const dx=i*394;
     b(dx,0,386,212,'#B95642');b(dx+9,6,368,173,'#F2C488');b(dx+6,-9,374,13,ink);
     b(dx,154,386,9,'#A24238');b(dx,205,386,18,ink);
     b(dx+278,19,93,185,'#964434');
     for(let j of [24,147,292]){
       b(dx+j,27,j===292?65:111,106,ink);b(dx+j+6,33,j===292?53:99,94,'#72536A');
       b(dx+j+7,34,j===292?51:97,6,'#A4838A');
     }
     for(let j of [70,300]){R(c,dx+j-20,213,40,40,20,ink);R(c,dx+j-9,224,18,18,9,'#877482')}
   }
   if(ride)D.partner(c,79,127,t,{px:7,pose:t<6.23?'idle':'hold',emotion:t<7?'focus':'sleepy',shadow:false});
   c.restore();
 }
 D.station=(c,t)=>{
   const chase=t>=5.86, a=chase?u(t,5.86,8.84):0,pan=(t-2.53)*13+a*223;
   const b=(...args)=>B(c,...args);
   b(0,336,1160,89,'#332F43'); b(0,349,1160,9,'#E8BC85');
   for(let i=-1;i<24;i++)b(i*74-pan,389,60,4,'#564356');
   b(0,0,1160,23,ink);b(0,23,1160,5,'#D18768');
   for(let i=0;i<4;i++){
    const x=95+i*463-pan;
    b(x,20,20,316,ink);b(x-8,311,36,25,ink);
    for(let j=0;j<10;j++){b(x-6*j,78-j*6,11,9,ink);b(x+10+6*j,78-j*6,11,9,ink)}
    b(x+185,23,4,48,ink);b(x+158,70,58,10,ink);b(x+164,80,46,8,cream);F.drawLightPool(c,x+187,90,65,'#FFB961',.4);
   }
   const plat=405-pan+145*u(t,2.5,4.8)+a*288;
   const cx=633-pan+a*835;
   carriage(c,cx,85,t);
   D.hero(c,plat,336,t,{px:12,pose:t<4.45||t>6.2?'march':'reach',emotion:t<4.45?'happy':t<6.2?'focus':'shocked'});
   if(chase){
    let x=1550-(t-5.86)*780;
    b(x,0,66,425,'#241F33'); b(x+58,0,9,425,'#4F4151');
   }else{
    b(28,61,264,87,ink);b(36,68,248,73,'#443745');L(c,'←  PLATFORM  02',158,106,24,cream);
   }
 };
 function glass(c,t){
   const p=u(t,8.84,12.29),x=577+35*p;
   B(c,0,0,1160,425,'#A85242');B(c,0,0,1160,369,'#E3AB76');
   B(c,0,369,1160,13,'#783C37');
   for(let i=-1;i<2;i++)R(c,x-395+879*i,-37,790,376,28,ink);
   R(c,x-373,-25,746,342,19,'#534765');
   R(c,x-358,56,716,246,9,'#785970');
   for(let i=0;i<4;i++)R(c,x-338+i*180,25,132,14,5,cream);
   const cy=315,px=23;
   D.partner(c,x,cy,t,{px,pose:t<9.44?'idle':'reach',emotion:t<M.actAfter(11.08)?'deadpan':'sleepy',shadow:false});
   if(!new URLSearchParams(location.search).has('nochar')){
    for(let i of [-1,1]){
     const k=u(t,10.62+(i+1)*.16,11.68+(i+1)*.16);
     if(k)B(c,x+i*3*px-9,cy-4*px,17,k*44,'#A9D8ED');
     if(k>.28&&t<11.77)B(c,x+i*3*px-10,cy-4*px+45*k+30*u(t,11.55,11.77),21,17,'#D5F7FF');
    }
   }
   c.save();c.beginPath();c.rect(x-373,0,746,316);c.clip();
   c.transform(1,0,-.45,1,0,0);
   for(let j=0;j<3;j++){
    let xx=320+j*512-465*p;
    B(c,xx,0,112,360,'#FBEFDC20');B(c,xx+131,0,22,360,'#FFEEDC2C');
   } c.restore();
   for(let i=0;i<90;i++){
    const xx=x-355+hash(i*4)*710,yy=(hash(i*11+27)*316+t*(7+hash(i*2)*27))%316;
    B(c,xx,yy,4,3+hash(i)*11,'#FFF5D345');
   }
   B(c,0,379,1160,5,'#F8C78C');
 }
 function rail(c,t){
   const p=u(t,12.29,15.03),x=455+785*p;
   B(c,0,360,1160,65,ink);B(c,0,353,1160,6,cream);
   c.save();c.translate(x,230);c.scale(.48,.48);carriage(c,-1280,0,t,false);c.restore();
   B(c,x-72,251,185,77,ink);B(c,x-83,204,82,121,ink);
   B(c,x-89,196,94,12,'#BB5643');B(c,x-69,218,53,41,cream);
   B(c,x+56,209,31,54,ink);B(c,x+46,197,51,16,ink);B(c,x-92,307,217,11,'#C4604A');
   for(let i=0;i<4;i++){
    let cx=x-65+i*50;
    R(c,cx-19,315,38,38,19,ink);R(c,cx-12,322,24,24,12,'#7D6673');
    B(c,cx+Math.sin(t*14)*8-4,331+Math.cos(t*14)*8,7,7,cream);
   }
   F.drawLightPool(c,x+110,268,88,'#FFBC68',.8);B(c,x+110,262,11,15,cream);
   for(let i=0;i<17;i++){
    const born=11.22+i*.235,s=t-born;if(s<0||s>3.1)continue;
    let xx=455+785*u(born,12.29,15.03)+68-141*s;
    F.drawPixelCloud(c,xx,191-73*s+Math.sin(i)*9,.36+s*1.16,'#FFF2DD',.9-.25*s);
   }
 }
 const draw=(i)=>(c,t)=>{
   D.drawWallpaper(c,t,{theme:'twilight_dusk',camX:t*9});D.menu(c,t,'QuickTime Player');
   O.drawWindow(c,60,54,1160,610,{title:'Station.mov   —   去年今日',titleH:34},()=>{
    c.save();c.translate(60,88);c.beginPath();c.rect(0,0,1160,425);c.clip();D.photo(c,t,0,0,1160,425);
    if(i===1){c.translate(-318,-104);c.scale(1.38,1.38)}
    [D.station,D.station,glass,rail][i](c,t);c.restore();
    D.txt(c,t,i,640,578,1080,68);
    const p=O.playbackState(PROJECT.duration,t);
    L(c,'Ⅱ',104,638,17,cream);R(c,143,636,893,5,2,'#544D53');R(c,143,636,893*p.progress,5,2,cream);R(c,137+893*p.progress,631,14,14,7,'#FFF1CB');L(c,p.label,1130,638,16,'#DED6D3');
   });
 };
 DesktopOSTimeline.shots([2.53,5.86,8.84,12.29].map((t,i)=>[t,draw(i),D.meta(['platform','chase','window','rail'][i],['pair','train','tears','steam'][i],['wide','tracking','close','long'][i])]));
})();
