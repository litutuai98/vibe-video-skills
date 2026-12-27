(()=>{
const {F,C,W,H,sin,cos,PI,clamp,seg,e,h,navy,milk,red,gold,moss,group,box,dot,poly,line,sky,flash,cast,crane,landscape,city}=SB_WORLD;
function roofs(c,cam,base){
 for(let i=-1;i<9;i++){
 let x=333*i-cam,y=base+95*h(i);
 box(c,x,y,282,355,'#995f62',3);
 box(c,x+49,y-83,39,92,navy);
 F.drawOrganicShape(c,[[x-25,y+19],[x+4,y-58],[x+273,y-59],[x+301,y+16]],{fillStyle:navy,strokeStyle:'#e2ae85',lineWidth:4,wobble:2,seed:i+73});
 for(let j=0;j<3;j++){box(c,x+27+j*86,y+52,50,80,h(i+j)>.4?gold:navy,5);line(c,x+52+j*86,y+53,x+52+j*86,y+138,'#7c5255',6)}
 }
}
function fly(c,t,l){
 city(c,t,380*l);roofs(c,l*322,432);
 const path=F.sampleTrajectory([[-80,288],[258,175],[613,221],[893,314],[1370,246]],{dur:2.5}),u=path.at(l/2.5);
 crane(c,u.x,u.y+19*sin(l*5),.83+.59*sin(l*1.254),.6+.65*sin(9*t),.11*sin(l*4));
 F.applyLightResponse(c,u.x,u.y,228,'#ff987c',.21);
 F.drawForegroundPass(c,()=>{line(c,0,183,0,728,navy,44);line(c,-115,225,106,225,navy,19);line(c,-3200,84,3060,355,navy,4)},2010-l*1240)
}
function hills(c,t,l){
 sky(c,'#283751','#efad8b');
 dot(c,251+l*20,176,111,milk);F.drawLightPool(c,251+l*20,176,432,'#ffdc91',.48);
 for(let j=0;j<36;j++) flash(c,h(j)*1340+l*13,h(j+75)*355,4+5*sin(t*3+j));
 for(let i=0;i<2;i++)F.drawTornLayer(c,W,H,x=>368+i*95+72*sin(x*.007+i+l*.3),'#' + ['6c6882','454b68'][i],{depth:'bg',seed:i+58});
 roofs(c,121-l*61,529);
}
function catchBird(c,t,l){
 hills(c,t,l);
 box(c,-16,554,1340,172,navy);box(c,-16,554,1340,19,'#df986f');
 let s=1.92,m=.06+.94*e(t,27.49,28.26);
 cast(c,t,'b',967,360,s,[[0,'sad'],[27.65,'surprised'],[28.85,'shy']],{flip:true,pose:'reach',reachAmt:m});
 let f=F.handoff({x:774,y:326,vx:170,vy:187},Math.min(.17,Math.max(0,l-1.05)),{gravity:513});
 let u=seg(l,0,1.05),x=-72+846*(1-(1-u)**2*.895-(1-u)*.105),y=320-107*sin(u*PI)+6*u;
 crane(c,u<1?x:f.x,u<1?y:f.y,.66,.52+.53*sin(t*9)*(1-e(l,.7,1.3)),.11*sin(l*4)+.42*e(l,.6,1));
 F.applyLightResponse(c,808,351,327,'#ffbd72',.42*F.envelope(t,28.44));
}
function glow(c,t,l){
 hills(c,t,l);let s=3.87,m=1-.71*e(l,.43,1.82);
 let actor=cast(c,t,'b',907,449,s,[[0,'surprised'],[29.61,'teary'],[30.37,'closed']],{flip:true,depth:'fg',pose:'reach',reachAmt:m,shadow:false});
 let a=-.62+.44*m,dx=21.6+cos(a)*(34+14*m),dy=-86+sin(a)*(34+14*m);
 let at=F.anchorTo(actor.handR,-s*(dx*cos(.16*m)-dy*sin(.16*m)-34.2),s*(96+dx*sin(.16*m)+dy*cos(.16*m)-4)-19);
 crane(c,at.x-24,at.y,1.23,.59+.31*e(l,.23,.94),.37+.25*e(l,.27,1.47));
 F.applyLightResponse(c,at.x,at.y-58,280,'#ffac7e',.3);
}
StorybookTimeline.shots([[24.92,fly],[27.42,catchBird],[29.04,glow]]);
})();
