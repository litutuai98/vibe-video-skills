(()=>{
const {F,C,W,H,sin,cos,PI,clamp,seg,e,h,navy,milk,red,gold,moss,group,box,dot,poly,line,sky,flash,cast,crane,landscape}=SB_WORLD;
function eaves(c,dx){
 box(c,-20,-8,1320,60,navy);box(c,-20,50,1320,7,gold);
 for(let i=-1;i<5;i++){let x=i*620+dx;box(c,x,52,28,479,navy);line(c,x,167,x+120,51,navy,16);line(c,x,167,x-120,51,navy,16);
 line(c,x+236,57,x+236,104,navy,5);dot(c,x+236,115,16,milk,21);poly(c,[[x+193,111],[x+279,111],[x+244,91],[x+228,91]],moss,navy);F.drawLightPool(c,x+236,120,138,'#ffc96d',.3)}
}
function gift(c,t){
 landscape(c,t,t*48);eaves(c,12-t*21);
 F.drawTornLayer(c,W,H,x=>511+sin(x*.01)*3,'#e8b990',{depth:'fg',seed:90});
 let a=.05+.94*e(t,.06,.8)-.96*e(t,1.54,2.42), b=.04+.95*e(t,.49,1.05)-.8*e(t,1.59,2.25);
 const s=3.52;
 let l=cast(c,t,'b',330,437,s,[[0,'shy'],[.68,'smile'],[1.93,'sad']],{pose:'reach',reachAmt:a,depth:'fg',shadow:false,lookX:2});
 let r=cast(c,t,'g',950,437,s,[[0,'dot'],[C.actAfter(.68),'surprised'],[1.66,'shy']],{pose:'reach',reachAmt:b,flip:true,depth:'fg',shadow:false});
 const hand=(q,m,d)=>{
 let ang=-.62+.44*m,ax=21.6+cos(ang)*(34+14*m),ay=-86+sin(ang)*(34+14*m);
 return F.anchorTo(q.handR,d*s*(ax*cos(.16*m)-ay*sin(.16*m)-34.2),s*(96+ax*sin(.16*m)+ay*cos(.16*m)-4))};
 const p=hand(l,a,1),q=hand(r,b,-1),k=e(t,1.04,1.5);
 let x=p.x*(1-k)+k*q.x,y=p.y*(1-k)+k*q.y-16;
 let folded=e(t,.08,.66);
 if(folded<1){
   group(c,x+21*(1-folded),y,.88,.10,()=>{
     poly(c,[[-89+66*folded,-54],[0,-133+85*folded],[89-64*folded,-54],[0,6]],red,milk,5);
     poly(c,[[0,-133+85*folded],[89-64*folded,-54],[0,6]],'#ffa46c');
     line(c,-89+66*folded,-54,89-64*folded,-54,milk,2);
   })
 }
 if(folded>0)crane(c,x-23*k,y,folded*1.03,.10+.88*e(t,1.12,1.55),.04+.43*k);
 F.applyLightResponse(c,x,y-37,211,'#ffda93',.1+.31*F.envelope(t,1.32));
}
function carriage(c,t,x,face){
 group(c,x,0,1,0,()=>{
 box(c,-2900,138,5200,403,moss);box(c,-2900,135,5200,36,navy);box(c,-2900,173,5200,12,gold);
 box(c,-2900,408,5200,69,'#e7c697');box(c,-2900,419,5200,10,'#c57048');
 for(let i=-7;i<=5;i++){
 let xx=i*335-128;
 box(c,xx-12,202,280,186,milk,30,navy,4);
 F.clipOpening(c,xx,213,256,163,22,()=>{
 box(c,xx,214,256,163,'#e6a479');box(c,xx,302,256,91,'#aa5447',20);
 if(i===0)cast(c,t,'g',1,354,1.27,[[0,'shy'],[4.66,'happy'],[6.53,'sad'],[7.78,'teary']],{flip:true,depth:'bg',tone:'#ffcc880a',pose:face?'wave':'stand',shadow:false});
 },{frameCol:navy,frameW:4})
 }
 })
}
function station(c,t,l){
 landscape(c,t,l*39);carriage(c,t,856+19*l,l>4.21-2.53);
 F.drawTornLayer(c,W,H,x=>509+3*sin(x*.013),'#e7c59e',{seed:95,depth:'mg'});F.drawGroundPlanks(c,W,510,740,11);
 eaves(c,150-32*l);
 const tx=338+176*e(t,2.53,4.12);
 cast(c,t,'b',tx,425,1.45,[[0,'sad'],[4.21,'smile']],{pose:t<4.12?'walk':t<4.49?'stand':'wave',view:t<4.12?'side':'q'});
 F.drawForegroundPass(c,()=>{box(c,1180,-9,100,754,navy);box(c,1200,-9,11,754,'#537a76')},198-95*l);
}
function run(c,t,l){
 landscape(c,t,l*290);let x=700+140*l+100*l*l;
 carriage(c,t,x,true);
 F.drawTornLayer(c,W,H,x=>481+sin(x*.02)*3,'#dda375',{seed:34,depth:'mg'});
 for(let i=-1;i<14;i++)line(c,145*i-(l*265)%145,510,145*i+68-(l*265)%145,510,milk,9);
 let a=C.gesture(t,7.34,8.04,{miss:.6,extend:.49});
 cast(c,t,'b',268+l*187-123*Math.max(0,l-1.57),391,1.85,[[0,'surprised'],[7.27,'sad'],[8.23,'closed']],{view:t<7.36?'side':'q',depth:'fg',pose:t<7.36?'run':'reach',reachAmt:a.amount});
 F.drawForegroundPass(c,()=>{box(c,0,-90,96,950,navy);box(c,14,-90,9,954,'#537a76')},1750-l*985);
}
StorybookTimeline.shots([[0,gift],[2.53,station],[5.86,run]]);
})();
