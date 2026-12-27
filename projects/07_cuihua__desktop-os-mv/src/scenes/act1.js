// The player turns into the road into the village.
(()=>{
const {D,O,F,M,W,V,A,C,B,U,pi,L,S,H,R,T,K,E,P,save,stroke,poly,dot,band,spect,bg,desk,guide,mark,words,sprite,plate,sky,house,road,wheel,bike}=CUT;
plate(0,(c,t,l)=>{
 const {main:m,cards}=O.layoutDesktop(W,V);
 desk(c,t,'回放',7,'twilight_dusk',false);
 const clock=D.storyClock(t),pb=O.playbackState(PROJECT.duration,t);
 const args=i=>[c,...['x','y','w','h'].map(k=>cards[i][k])];
 O.drawMusicWidget(...args(0),{title:'翠花',artist:'回放  /  CUIHUA',t,bpm:90,label:pb.label,progress:pb.progress});
 O.drawWeatherWidget(...args(1),{city:'山里',cond:'sunny',t});O.drawClockWidget(...args(2),{...clock,t});
 O.drawPhotoWidget(...args(3),{t,caption:'我的相册 · 寨子口',drawInner(cc,x,y,w,h){save(cc,()=>{cc.translate(x,y);cc.scale(w/W,h/V);road(cc,t,80*t);bike(cc,t,600,574,1.45)})}});
 O.drawDock(c,{t,y:622,scale:.87,active:7,bounceIdx:7,bounceK:(t*1.5)%1});
 O.drawTerminal(c,m.x,m.y,m.w,m.h,{t,title:'cue  —  07_cuihua.mp3  —  stereo',accent:A,statusLeft:'▶  LIVE   /   RECALL',statusRight:pb.label,lines:[{kind:'cmd',text:'play  --from  memory',at:-2}],
 stageDraw(cc,r){let cx=r.x+r.w/2,base=r.y+r.h-108;
 let go=E(t,.01,.59),re=E(t,.83,1.45);
 F.drawLightPool(cc,cx,base-60,310,'#dd783e',.18+.20*P(t));
 const cx1=cx-281+128*go-42*re,cx2=cx+236-28*re-52*E(t,1.58,2.86);
 const yy=base-65*Math.sin(go*pi);
 spect(cc,t,r.x,base+18,r.w,76);
 const edge=guide(cc,t,r.x,base,r.w,S(t,0,3.78));
 sprite(cc,t,cx1,yy,12,false,{pose:go<1?'march':'reach',rot:go<1?.15:0,emotion:t>.59?'happy':'focus'});
 sprite(cc,t,cx2,base-65*Math.sin(pi*re),11,true,{emotion:t>.83?'love':'deadpan',pose:t>.83?'hold':'idle'});
 mark(cc,cx,base-64,57+P(t)*5,t>.59);
 if(t>.59) F.emitBurst(cc,{at:.59,x:cx,y:base-68,count:18,shape:'pixel',speed:180,colors:[A,C],gravity:210,life:.75},t);
 words(cc,t,cx,r.y+76,r.w-40,78,false,'accent_highlight');
 }});
 if(t>2.98){let s=E(t,2.98,3.58);O.drawCursor(c,L(515,1090,s),L(555,522,s),1.55,{click:s>.96})}
},'A1','play','medium');
plate(3.78,(c,t,l)=>{
 let pan=l*516,p=E(l,0,.48);
 bg(c,t,'twilight_dusk');
 O.drawCardMorph(c,{x:780,y:309,w:456,h:278},{x:0,y:0,w:W,h:V},p,(cc,r)=>{save(cc,()=>{
 cc.translate(r.x,r.y);cc.scale(r.w/W,r.h/V);road(cc,t,pan);bike(cc,t,360+444*E(l,.04,2.52),575+3*Math.sin(l*22),1.2);
 for(let i=0;i<7;i++){let a=H(i*3+1);R(cc,70+(i*240-pan*1.3+3500)%1350,320+260*a,160*a,4,0,'#fff5dc61')}
 })},{radius:20,endRadius:0});
 O.drawMenuBar(c,{app:'照片',time:D.storyClock(t).text24,date:false});
 words(c,t,640,139,1110,76,p>.91,'cutout_paper');
 guide(c,t,85,629,1110,l/2.74);
},'A2','ride','track');
plate(6.52,(c,t,l)=>{
 desk(c,t,'预览',4,'dawn_peach',false);
 let u=E(l,0,1.1);
 const x=70+12*u;
 O.drawWindow(c,x,63,1120,566,{title:'小卖部  •  旧照片',theme:'light'},(cc,z,y,w,h)=>{
 R(cc,z,y,w,h,0,'#e8d8b9');
 for(let i=0;i<19;i++)R(cc,z+i*60,y,60,43,i%2?5:3,i%2?'#ce613f':'#fff1d2');
 for(let i=0;i<3;i++){let x0=z+22+406*i;R(cc,x0,275,284,225,1,'#775448');
 for(let j=0;j<3;j++){for(let k=0;k<8;k++){let n=H(i*133+j*19+k);R(cc,x0+8+k*34,294+j*71+10*n,26,50-10*n,4,['#a46848','#d1ab72','#bd9366','#d4cbb2'][k%4]);R(cc,x0+8+k*34,310+j*71,26,16,1,'#ead3a488')}
 R(cc,x0,346+j*71,284,9,0,'#5d443c')}}
 F.drawLightPool(cc,605,360,480,'#ffb052',.42);
 R(cc,z,490,w,160,0,'#976044');R(cc,z,490,w,16,1,'#c99161');
 for(let i=0;i<31;i++)R(cc,z+i*37,515,2,108,0,'#70432c65');
 const q=E(l,1.02,2.02),r=E(l,2.26,3.2);
 let handA=sprite(cc,t,299+112*u-66*r,490,13,false,{pose:'reach',emotion:q>.92?'happy':'deadpan',rot:.06*u-.15*r}).handR;
 let handB=sprite(cc,t,972-107*u+81*r,490,13,true,{pose:'reach',emotion:'happy',rot:-.13+q*.15}).handR;
 save(cc,()=>{cc.translate(L(handB.x,handA.x,q),L(handB.y,handA.y,q)-67*Math.sin(q*pi));cc.rotate(-.1+.35*Math.sin(q*pi));R(cc,-31,-54,62,73,3,'#9e3229');R(cc,-31,-48,62,9,0,A);R(cc,-31,2,62,6,0,A);D.star(cc,0,-18,13,C);});
 guide(cc,t,179,560,924,l/3.73);
 words(cc,t,640,202,1040,70,true,'accent_highlight');
 });
},'A3','exchange','close');
plate(10.25,(c,t,l)=>{
 desk(c,t,'地图',9,'studio_paper',false);
 O.drawWindow(c,54,54,1172,573,{title:'村口  →  河边瓜田',theme:'light'},(cc,x,y,w,h)=>{
 R(cc,x,y,w,h,0,'#cccfaa');
 let k=E(l,0,2.28);save(cc,()=>{cc.translate(-158*k,0);
 for(let i=0;i<20;i++)for(let j=0;j<9;j++){
 let a=H(i*30+j);R(cc,42+77*i,93+j*62,66,55,8,a>.6?'#a7b18c':'#b8be95')}
 stroke(cc,[754,33,780,160,753,271,815,442,764,662],'#90afb0',102);
 for(let i=0;i<6;i++)stroke(cc,[60,120+99*i,680,60+99*i,1510,138+99*i],'#fbebc9',10);
 const point=u=>[205+955*u,440-54*Math.sin(3*pi*u)+41*Math.sin(1.86*pi*u)];
 let path=[];for(let i=0;i<=100;i++)path.push(...point(i/100));stroke(cc,path,'#fff8ec',30);stroke(cc,path.slice(0,4+2*Math.round(99*k)),U,12);
 let [ax,ay]=point(k);
 for(let i of [0,1]){let [x,y]=point(i);dot(cc,x,y,21,B);dot(cc,x,y,13,C)}
 sprite(cc,t,ax,ay,7,false,{pose:'march',emotion:'focus'});
 O.drawCursor(cc,ax+40,ay+7,1.45);});
 R(cc,165,117,950,121,30,'#fff7e8ee');words(cc,t,640,176,875,72,true,'accent_highlight')
 });
},'A4','route','top');
})();
