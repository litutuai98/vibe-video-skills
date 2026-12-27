(()=>{
 const {at,block,box,oval,wet,sky,town,hill,field,rush,pin,actor,leaves,ink,jade,cream,gold}=V;
 function bank(t,l){
  sky(l,true);hill(l,-l*71,496,'#736780');town(-127*l,644,1,true);
  boilSeed('river');box(-160,624,2380,488,'#5C7086',0,'#234760');
  for(let i=0;i<88;i++){
   const x=frac(hash(34*i)-l*.095)*2200-100,y=631+hash(45*i)*140;
   inkLine([[x,y],[x+64+36*Math.sin(i+t*3),y+2]],.83,i%3?cream:'#F48956','inkfine')
  }
  field(t,775,410*l);
  const f=ease(seg(l,1.61,2.45));
  actor(620+l*287,829,28,false,[[0,'relieved'],[26.94,'thinking']],{view:'side',aL:.6+.56*Math.sin(l*12),walk:l*3.2,rot:.11-.13*f});
  rush(t,l*820);leaves(l,-620)
 }
 function turnBack(t,l){
  sky(l,true);hill(l,-45*l,654,'#907181');field(t,747,22*l);boilSeed('lonely');
  oval(456,285,117,118,'#FFF3C0',0,gold);glow(415,284,454,'#FFBE53',.49);
  actor(1222+68*ease(seg(l,0,.43)),842,57,false,[[0,'nervous'],[28.26,'confused']],{...turn(l,.39,.99,.25,-.125),rot:-.18*ease(seg(l,.67,1.42)),aR:.63*Math.sin(l*3.14),aL:-.45,walk:ease(seg(l,0,.5))});
  leaves(l,-480,-411);rush(t,l*186)
 }
 function empty(t,l){
  camBegin(960-5*l,523,1+.045*l);
  sky(l);hill(l,45*l,647,'#9AAB9B');town(-66*l,738,.94);field(t,755);
  const k=ease(seg(l,.05,.91)),a=actor(1334,815,62,false,[[0,'thinking'],[30.18,'sad']],{aR:-.77+.85*k-.42*ease(seg(l,1.35,2)),aL:-.9,rot:-.056,flip:true,lookX:1,lookY:.19});
  let p=a.handR;
  if(l>=1.36){
    // Lock the launch point to the grip at release, independent of the lowering hand.
    const m=emotions(30.4,[[0,'thinking'],[30.18,'sad']],{take:.65});
    p=clawdAnchors(1334,815,62,{...m,dy:0,dx:0,aR:.08,rot:-.056,flip:true}).handR;
  }
  const path=sampleTrajectory([[15,56],[532,156],[717,344],[p.x,p.y-10]],{dur:1.36});
  const q=path.at(seg(l,0,1.36));
  let leaf=l<1.36?q:handoff({...q,vx:q.tx*q.speed,vy:q.ty*q.speed},l-1.36,{gravity:1330});
  at(leaf.x,leaf.y,1.31,3*l,()=>{block([[-64,0],[-11,-22],[27,-19],[50,0],[5,21]],gold,.76,'#D67223');inkLine([[-65,0],[24,-2]],.65,ink)});
  rush(t,l*149);camEnd()
 }
 shots([[24.92,bank],[27.42,turnBack],[29.04,empty]]);
})();
