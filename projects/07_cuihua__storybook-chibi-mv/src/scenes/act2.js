(()=>{
const {C,F,k,m,h,S,K,P,T,e,beat,mod,ink,red,paper,gold,tx,op,paint,dot,rect,path,line,sky,shade,sun,star,flower,leaves,bush,front,drift,layer,house,hills,street,cord,hero,surge,cup,tear,tape,shots}=Book;
function car(c,x,y,s,t){
 tx(c,x,y,s,0,()=>{
 shade(c,0,10,4.3);path(c,[-324,-62,-308,-151,-217,-156,-102,-269,89,-272,221,-164,321,-139,346,-61,327,-31,-314,-31],'#2a3348',paper,7);
 path(c,[-179,-167,-91,-248,81,-248,183,-167],'#a7e1dd',ink,6);line(c,[24,-251,32,-159],ink,12);
 c.save();rect(c,-148,-251,163,88,'#294750',17);c.clip();
 hero(c,'g',-71,-106,.73,t,{emotion:'dot',lookX:-1,shadow:false});c.restore();
 for(let q of [-205,214]){
 dot(c,q,-58,65,'#1c1e2e','#ebe3cd',5);dot(c,q,-58,40,'#52617b',paper);
 for(let j=0;j<7;j++){let a=T*j/7+t*12;line(c,[q,-58,q+32*S(a),-58+32*K(a)],'#cfdfd8',6)}
 dot(c,q,-58,11,ink,paper,2)}
 rect(c,-311,-138,51,24,red,7);rect(c,273,-137,47,23,paper,9);rect(c,-130,-133,42,9,paper,4);rect(c,76,-133,40,8,paper,4);
 line(c,[29,-164,37,-46],'#60707e',3);line(c,[-123,-61,131,-61],'#c99868',4);
 path(c,[308,-135,835,-203,835,8,308,-109],'#ffde9e42')
 })
}
function streetlamps(c,t,cam){
 for(let j=0;j<4;j++){let x=mod(449*j-cam,1796)-160;
 rect(c,x-5,158,10,359,ink);rect(c,x-34,94,68,82,'#ffc56d',22,ink,4);
 rect(c,x-35,91,70,12,ink,6);line(c,[x,108,x,163],paper,6);F.drawLightPool(c,x,128,122,'#ffe992',.44)
 }}
shots([[17.2,(c,t,l,d,p)=>{
 sky(c,'#9c6344','#70403a');
 for(let j=0;j<17;j++)line(c,[0,42*j,1280,42*j-12],'#542f3544',4);
 tx(c,640,315,1.05+.08*p,-.1+.15*p,()=>{
 rect(c,-487,-253,984,520,ink,28);rect(c,-479,-258,961,506,paper,19);
 for(let i=0;i<6;i++){
 let g=e(l,i*.4,i*.4+.45),x=-466+i*155;
 rect(c,x,-245,156,483,'#d4b497',5);
 c.save(); c.translate(x,0); c.scale(.04+.96*g,1);
 rect(c,0,-245,155,483,['#71b09d','#f6b74e','#dd7459','#6483aa','#a35463','#49748b'][i]);c.clip();
 for(let j=0;j<12;j++)flower(c,130*h(i*14+j)+9,-218+h(j+i*4)*357,7+11*h(j*8),paper,j);
 hero(c,i%2?'g':'b',80,127,.91,t,{emotion:i<3?'happy':'sad',pose:'wave',view:'front'});
 rect(c,141,-245,14,483,'#40232740');rect(c,0,-245,6,483,'#fffdec55');c.restore()
 }
 cord(c,-483,155,-483+957*p,155,15,t,12);tape(c,-442,-241,143,-.5);tape(c,448,239,169,-.4)
 })
}],[19.96,(c,t,l,d,p)=>{
 hills(c,t,-l*62,3);street(c,t,-l*55);streetlamps(c,t,107-l*52);
 let a=hero(c,'b',389-72*p,545,1.51,t,{pose:l<1.1?'wave':'reach',...C.emotions(l,[[0,'excited'],[.97,'surprised'],[1.91,'sad']])});
 let b=hero(c,'g',748+134*e(l,1,2.6),552,1.56,t,{pose:l<1.12?'stand':'walk',...C.turn(l,.97,1.41,-.125,.25),emotion:l<1?'sing':'closed',prop:'suitcase',outfit:'coat',outfitCol:'#ead3b6'});
 cord(c,a.p.x,a.p.y,b.x-21,522,50,t,9);
 op(c,1-e(l,1.06,1.45),()=>{for(let i=0;i<3;i++)dot(c,604+27*i,292-15*i,6+9*beat(t-i*.12),paper,ink,2)});
 front(c,t,138*p)
}],[22.65,(c,t,l,d,p)=>{
 sky(c,'#ffd9a2','#eda573');for(let i=0;i<24;i++)line(c,[i*71-140,0,i*71,720],'#fff6d348',3);
 let lift=e(l,1.77,2.8),roll=60*e(l,.21,1.17);
 tx(c,746+280*lift,0,1,-.06-.09*lift,()=>{
 rect(c,-130,-130,240,574,'#355470',23,paper,9);rect(c,-50,410,103,102,'#ffe0b9',14,ink,5);
 rect(c,-65,489,230,69,'#c7543b',34,paper,9);rect(c,-64,541,226,19,paper,12);
 rect(c,-141,355-roll,264,107,'#6693a9',10,paper,8);c.setLineDash([13,12]);line(c,[-123,437-roll,111,437-roll],paper,4);c.setLineDash([])
 });
 let a=hero(c,'b',334+51*e(l,.1,.8)-80*lift,556,2.32,t,{pose:'reach',reachAmt:.91-.72*lift,...C.emotions(l,[[0,'smile'],[1.73,'dot'],[2.18,'sad']])});
 const x=681+341*lift,y=404-roll-55*lift;cord(c,a.p.x,a.p.y,x,y,69*(1-lift),t,7);flower(c,x,y,20,paper,t*.2);bush(c,1194,692,1.53,t)
}],[25.50,(c,t,l,d,p)=>{
 let dt=l-1.35,g=e(l,1.34,1.78),v=e(l,1.56,2.23),stretch=e(l,.2,1.3);
 sky(c,'#322b4e','#ce4852');let gap=5+g*142+77*e(l,1.84,3.1);
 tear(c,640-gap,t,-30,'#efae60');tear(c,640+gap,t,1310,'#96c3bc');
 for(let j=0;j<8;j++){let a=j*.4;line(c,[0,34+j*77,174,119+j*53],'#fff4b659',8);line(c,[1280,70+j*62,1178,96+j*51],'#fff6c49c',7)}
 let a=hero(c,'b',399-52*stretch-141*g,544,1.84,t,{pose:'reach',reachAmt:stretch,...C.emotions(l,[[0,'dot'],[1.36,'surprised'],[2.23,'cry']]),...C.jump(l,1.35,1.95,55)});
 let b=hero(c,'g',881+52*stretch+141*v,551,1.83,t,{pose:'reach',reachAmt:stretch,...C.emotions(l,[[0,'closed'],[C.actAfter(1.35,.24),'surprised'],[2.57,'teary']]),...C.jump(l,1.59,2.14,57)});
 let y=(a.p.y+b.p.y)*.5;
 if(dt<0)cord(c,a.p.x,a.p.y,b.p.x,b.p.y,169*(1-stretch),t,7*(1-stretch),10);
 else {
 let z=e(dt,.15,1.45);
 for(let j of [-1,1]){let pt=j<0?a.p:b.p,u=F.handoff({x:640,y,vx:j*285,vy:-302},Math.min(1.01,dt),{drag:1.4,gravity:730});
 cord(c,pt.x,pt.y,m(u.x,pt.x-j*56,z),m(u.y,567,z),41*g,t,27*g,9)}
 surge(c,640,y,l,1.35);
 F.emitBurst(c,{at:1.35,count:40,x:640,y,shape:'confetti',speed:485,gravity:340,size:22,colors:[gold,paper,red]},l)
 }
}],[28.60,(c,t,l,d,p)=>{
 hills(c,t,185*l,1);street(c,t,250*l);streetlamps(c,t,278*l);
 let x=665+446*e(l,.85,3.18);
 let a=hero(c,'b',160+206*p,523,1.41,t,{pose:l<.71?'reach':'run',view:'side',emotion:'teary'});
 cord(c,a.p.x,a.p.y,x-74,452,86,t,26);
 car(c,x,575,1.17,t);front(c,t,-l*425)
}]]);
window.paperCar=car;
})();
