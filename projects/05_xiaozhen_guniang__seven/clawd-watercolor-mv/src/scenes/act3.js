(()=>{
 const {at,block,box,oval,wet,sky,town,hill,field,rush,pin,actor,leaves,ink,jade,cream,gold}=V;
 function skyline(dx,y,night){
  for(let p=0;p<2;p++)for(let j=-3;j<19;j++){
   const x=parallaxX(j*169+p*83,.3+p*.53,960+dx),h=110+hash(j*3+47*p)*336+175*(1-p);
   if(x< -220||x>2200)continue;
   boilSeed('tower'+j+p);box(x,y-h,163,h+230,night?(p?'#273750':'#6B6174'):(p?'#806D79':'#C0837F'),.48,'#2B3853');
   if(j%2)box(x+17,y-h-32,60,32,'#676279');
   for(let i=0;i<Math.floor(h/53);i++)for(let k=0;k<3;k++)
    if(hash(j-i*37+k*147)<.46)box(x+15+48*k,y-h+24+i*53,30,17,i%2?'#FFC677':'#F8E2B9')
  }
 }
 function files(x,y,n,t){
  boilSeed('files'+n);for(let i=0;i<n;i++)at(x+12*Math.sin(i*5),y-i*24,1,.017*Math.cos(i*6),()=>{
   box(-158,-24,309,25,i%4===0?'#C87252':cream,.72,'#C1947C');
   inkLine([[-126,-8],[103,-9]],.7,'#705A5C','inkfine')
  });
  let k=ease(seg(t,.1,1.3));
  at(x+153,y-n*24,1,k*.92,()=>{
   block([[0,0],[-152,-33*Math.sin(k*3.14)],[-303,-4],[-303,-17],[-177,-44*Math.sin(k*3.14)-17],[0,-17]],cream,.55)
  })
 }
 function work(t,l){
  camBegin(960+45*l,526,1+.037*l);
  sky(l);skyline(l*66,775,false);boilSeed('desk');
  for(let j=0;j<4;j++)box(97+590*j,-260,27,1180,ink,1);
  box(-240,83,2560,50,ink,.94);box(-140,719,2536,150,jade,1.1);
  actor(874,762,56,true,[[0,'sleepy'],[15.6,'surprised'],[16.62,'determined'],[17.46,'thinking']],{view:'q',aR:.22,lookX:1,rot:.04+.09*Math.sin(l*3)});
  box(-220,747,2580,456,'#AD634C',.71,'#8D4551');box(-220,784,2580,31,'#713B41',.92);
  files(309,787,13,l);files(1625,829,7,l+1);
  at(918,814,1,0,()=>{box(-271,-257,543,263,'#5E646F',1.34,'#29354F',23);oval(0,-124,35,35,'#EED1A9',.53);box(-291,0,591,17,'#B6AAA9',.94)});
  pin(1352,751,1.01,1+l*.28+Math.max(0,l-1.85)**2*2);
  box(1292,691,133,134,'#82ABA1',1.14,jade,17);applyLightResponse(1355,535,507,'#F9CE72',.32);camEnd()
 }
 function cosmos(t,l){
  sky(l,true);skyline(155*l,1020,true);
  let u=ease(seg(l,.1,1.71));
  const path=sampleTrajectory([[1350,543],[1520,351],[1260,210],[850,247],[556,337]]),p=path.at(u);
  const k=envelope(t,20.09,{attack:.12,hold:.15,decay:1.1});
  for(let i=0;i<12;i++){let q=path.at(Math.max(0,u-.017*i));wet(q.x,q.y,75-i*5,45-i*3,'#FFBC6C',121-i*9)}
  boilSeed('nova');block(starPts(p.x,p.y,118+k*111,.36,4,3*u),cream,.94,gold);drawLightPool(p.x,p.y,395+421*k,gold,.87);
  box(-140,830,2400,350,ink,.97,'#50536B');box(-120,807,2319,42,'#DFAF7C',.87);
  actor(1293,818,42,false,[[0,'thinking'],[actAfter(20.09),'hopeful']],{view:l>1.95?'q':'qback',flip:true,rot:-.048-.12*u,aL:.7*u,aR:1.33*ease(seg(l,1.91,2.4))});
  applyLightResponse(866,503,1131,gold,.23+.43*k);
  leaves(l,-320,-450)
 }
 function wish(t,l){
  camBegin(960,527,1+.031*l);
  sky(l,true);skyline(-l*100,932,true);
  boilSeed('room');box(110,-140,68,1080,ink);box(1630,-140,68,1080,ink);box(-200,764,2500,477,'#89544F',1.32,'#57374C');
  box(-150,857,2480,76,'#422D46',1);
  const b=ease(seg(l,1.45,2.86));
  let hand=actor(1216,834,61,true,[[0,'thinking'],[22.48,'shy'],[23.86,'happy']],{flip:true,aR:-.61+.96*b,aL:-.8+1.45*b,rot:-.053+.09*Math.sin(l*2),lookX:.89,lookY:0}).handR;
  pin(hand.x,hand.y,1.03,l*1.1+l*l*.66,-.23);
  boilSeed('lamp');box(300,436,20,359,'#AC784F',1);oval(310,803,135,20,ink,.83);
  block([[227,218],[372,218],[491,462],[126,462]],'#F2B864',1.28,'#DD6336');
  oval(310,462,182,24,cream,.71);
  drawLightPool(317,497,492,gold,.67);applyLightResponse(697,499,951,'#FFCF75',.26+.21*b);camEnd()
 }
 shots([[15.03,work],[18.38,cosmos],[21.27,wish]]);
})();
