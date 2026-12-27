(()=>{
 const {at,block,box,oval,wet,sky,town,hill,field,rush,pin,actor,leaves,ink,jade,cream,gold}=V;
 function glass(t,l,d){
  let slow=ease(seg(t,11.32,12.21)),cx=1110-l*88;
  camBegin(971+45*l,524,1.015+.033*l);
  boilSeed('glass');box(-300,-300,2600,1700,jade,0,'#142944');
  box(173,57,1574,848,'#F0C389',1.6,'#BD695F',92);
  box(198,82,1524,796,'#FFDA99',1.1,'#CE7B64',80);
  wet(1000,385,927,325,'#FFF5CF',230);
  for(let i=0;i<6;i++){const x=i*288+235;box(x,164,32,560,'#DF9266')}
  box(220,642,1480,175,'#9A6252',.7,'#704353',42);
  let hand=actor(cx,840,75,true,[[0,'nervous'],[9.86,'sad'],[11.08,'cry']],{aR:.84+.36*Math.sin(l*7)-1.7*slow,aL:-.11,flip:true,rot:-.027*l,mouth:'frown'}).handL;
  pin(hand.x,hand.y,1.02,4*(l-Math.max(t-11.32,0)**2*.48),.12);
  boilSeed('reflection');for(let i=0;i<3;i++){
   let x=503+465*i;
   block([[x,92],[x+(i?53:103),92],[x-152,849],[x-(i?205:255),849]],'#FFFCEE',0,null,52)
  }
  box(167,824,1596,90,jade,1.46,'#163449',20);box(-170,937,2350,30,gold);
  for(let i=0;i<20;i++){let x=237+hash(i*89)*1410,y=147+frac(hash(i*7)+t*.05)*617;
    block(ellPts(x,y,5,11,10),cream,0,null,153)}
  applyLightResponse(580,310,720,'#FFF8D6',.23);
  camEnd()
 }
 function engine(t,l){
  sky(l);boilSeed('sun');oval(490-26*l,346,187,187,'#F99B6F',0,'#C75F57');glow(490-26*l,346,440,'#FFDB76',.45);
  hill(l,-32*l,420,'#B7BBAD');hill(l,-85*l,538,'#719590');
  town(-170*l,669,.86);box(-100,672,2370,600,'#96BABB',0,'#54737E');
  boilSeed('water');for(let i=0;i<100;i++){
   const x=frac(hash(i*11)-l*.07)*2300-180,y=694+hash(i*13)*420;
   inkLine([[x,y],[x+46+hash(i)*150,y+3*Math.sin(i+t*4)]],.78,i%3?'#E1E8CC':'#527B85','inkfine')}
  boilSeed('bridge');for(let i=-1;i<9;i++){
   const x=i*480-353*l;box(x,690,73,179,'#895F4C',1,'#563E46');box(x-35,679,145,35,'#B77D58',1);
   wet(x,880,118,21,'#32656B',122)}
  box(-180,649,2490,53,ink,1,'#BC764D');
  let X=920+246*l;
  at(X,595,1,0,()=>{
   boilSeed('engine');box(-2501,-240,2143,260,jade,1,ink,14);
   box(-2501,-62,2138,15,gold);box(-2500,-260,2156,32,ink,.88);
   for(let i=0;i<16;i++){box(-491-128*i,-191,87,94,cream,.74,'#DF8455',8)}
   box(-348,-290,197,295,jade,1.17,ink);box(-372,-310,249,35,ink,1.03);box(-311,-251,115,98,cream,1,'#CE7952',10);
   box(-164,-205,307,191,'#47404E',1,'#201F36',30);box(43,-271,53,72,ink,.95);box(25,-303,90,33,ink,.86);
   for(let j=0;j<4;j++)box(-130+j*72,-200,7,123,'#957962');
   box(-337,-58,537,48,'#CC6045',1);oval(140,-148,30,30,cream,.88);drawLightPool(167,-151,170,gold,.7);
   for(let j=0;j<5;j++)at(-286+j*94,5,1,l*9,()=>{
    oval(0,0,46,46,ink,.97);oval(0,0,31,31,'#C2654C',.72);box(-29,-4,59,8,cream)});
  });
  for(let i=0;i<12;i++){
    const u=frac(i/12+l*.46),r=28+97*u;
    drawSoftBlob(X+67-1400*u,294-245*Math.sqrt(u),r,cream,{seed:'puff'+i,lobes:3,opacity:.91*(1-u**6)})
  }
  if(t>13.62)for(let i=0;i<6;i++){
   const k=ease(seg(t,13.62+i*.086,14.96));
   drawSoftBlob(X+66-k*(150+i*285),287+k*(390*Math.sin(i)),k*711,'#FFF7D7',{seed:'fog'+i,opacity:.8})
  }
  rush(t,l*920,66)
 }
 shots([[8.84,glass],[12.29,engine]]);
})();
