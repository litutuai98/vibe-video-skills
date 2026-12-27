(()=>{
 const {at,block,box,oval,wet,sky,town,hill,field,rush,pin,actor,leaves,ink,jade,cream,gold}=V;
 function reverse(t,l){
  const pull=ease(seg(l,0,1.14)),z=ease(seg(l,1.99,2.53));
  camBegin(983+335*z,485-157*z,1.1-.15*pull+.58*z,.016*Math.sin(l*6));
  sky(l);hill(l,-89*l,597,'#99AAAA');town(63*l,737,.9);field(t,755);
  const a=ease(seg(l,.45,1.43)),b=ease(seg(l,1.45,1.95));
  const grip=anchorTo(actor(665,828,69,true,[[0,'happy'],[.65,'surprised'],[1.51,'thinking']],{rot:.05-.15*a+.14*b,aR:-.69+.36*a-.14*b,aL:-.15+.91*a-.55*b,lookX:1,lookY:-.3}).handR);
  const spin=4.1*l-2.86*l*l;
  const tilt=.42+.1*Math.sin(l*5);
  const px=grip.x+365*Math.sin(tilt),py=grip.y-365*Math.cos(tilt);
  for(let i=0;i<3;i++){
   boilSeed('swoosh'+i);let path=[];
   for(let j=0;j<19;j++){let angle=i*2.09+spin+j*.062;path.push([px+(269+j)*Math.cos(angle),py+(269+j)*Math.sin(angle)])}
   inkLine(path,1.2,cream);
  }
  pin(grip.x,grip.y,1.66,spin,tilt);leaves(spin,195,-305);rush(l,95*spin);camEnd()
 }
 function carriage(x,pane,angle){
  boilSeed('carriage');box(x-3640,186,7700,660,jade,1,'#16313D',44);
  box(x-3660,165,7700,70,ink,1,'#A65943',40);box(x-3640,652,7700,40,gold);
  for(let i=-7;i<=13;i++){
   let px=x+474*i;if(px< -490||px>2430)continue;
   boilSeed('window'+i);box(px-197,285,394,293,cream,1.22,null,32);
   box(px-182,301,364,261,i%3?'#CDA689':'#FFDE94',.65,'#D98A67',23);
   if(i===0){actor(px,550,21,true,[[0,'nervous'],[4.89,'sad']],{flip:true,aR:1+.33*Math.sin(11*T),aL:0,rot:0,sq:0,take:0});pin(px+149,455,.32,angle,.11)}
   block([[px+97,306],[px+143,306],[px+40,554],[px-11,554]],'#FFFDF1',0,null,88);
  }
 }
 function station(t,l){
  const dx=300*ease(seg(l,0,3.4)),travel=160*Math.pow(Math.max(0,l-1.65),2);
  camBegin(960+dx,540,1+.05*l);
  sky(l);carriage(1100+travel,0,t*5);
  field(t,740);box(-160,740,3100,22,'#FCDC81');
  actor(795,826,30,false,[[0,'hopeful'],[5.1,'nervous']],{view:'qback',aL:.73+.46*Math.sin(t*11),aR:-.55});
  boilSeed('stationClock');box(179,-200,48,1060,ink,1);box(-300,-10,3050,115,ink,1);
  inkLine([[185,420],[442,78]],4,jade);inkLine([[313,181],[500,181]],4,ink);
  oval(500,241,144,144,jade,1.64);oval(500,241,120,120,cream,1.1);
  for(let i=0;i<12;i++)at(500,241,1,i*TAU/12,()=>box(-5,-113,10,i%3?13:25,ink));
  inkLine([[455,185],[500,241],[575,292]],2,ink,'ink',0);oval(500,241,10,10,'#AA4432');
  leaves(l,400);camEnd()
 }
 function wheels(t,l){
  const w=2.34*l+1.1*l*l,dist=272*w,bounce=6*Math.sin(w*2);
  camBegin(960+172*l,540,1+.08*l,-.055);
  sky(l);hill(l,-dist*.24,522,'#718F93');field(t,802,dist);
  boilSeed('rail');for(let j=-1;j<18;j++)box(j*214-dist%214,859,139,80,'#794A43',1.2,ink,10);
  box(-480,821,3560,61,'#575164',1.4,ink);box(-480,821,3560,12,cream);
  box(-480,-161+bounce,3500,454,jade,1,ink);box(-480,96+bounce,3500,41,gold,.83);
  box(-480,189+bounce,3500,155,'#973B39',1.58,ink);
  for(let j=0;j<20;j++)oval(j*160,224+bounce,12,12,'#EEA16A',.73);
  for(let i=0;i<5;i++){
    boilSeed('wheel'+i);at(115+666*i,548,1,w,()=>{
      oval(0,0,273,273,ink,1.91);oval(0,0,237,237,'#DD6943',1.9,'#A53835');
      oval(0,0,196,196,'#364158',1.35,ink);
      for(let j=0;j<10;j++)at(0,0,1,j*TAU/10,()=>box(-19,-213,38,214,'#D95E3F',.75,'#FCB867'));
      oval(0,0,80,80,'#E38049',1.3);oval(0,0,41,41,'#733C48',1.4)
    })
  }
  at(115+113*Math.cos(w),548+113*Math.sin(w),1,0,()=>{
   box(-21,-24,2710,51,'#F7D793',1.12,'#B98463',15);
   for(let i=0;i<5;i++){oval(i*666,0,52,52,cream,1.3);oval(i*666,0,24,24,ink)}
  });
  for(let i=0;i<8;i++){let f=frac(l*.97+i/8);
   drawSoftBlob(2100-2357*f,892-264*f,152*f+37,cream,{seed:'steam'+i,opacity:.8*(1-f)})}
  leaves(l,-1210,177);camEnd()
 }
 shots([[0,reverse],[2.53,station],[5.86,wheels]]);
})();
