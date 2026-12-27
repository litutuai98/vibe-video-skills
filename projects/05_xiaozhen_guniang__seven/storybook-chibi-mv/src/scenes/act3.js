(()=>{
const {F,C,W,H,sin,cos,PI,clamp,seg,e,h,navy,milk,red,gold,moss,group,box,dot,poly,line,sky,flash,cast,crane,landscape,city}=SB_WORLD;
function board(c,t,l){
 city(c,t,l*86,false);
 for(let i=0;i<6;i++)box(c,285*i-24*l,-10,25,670,'#34566a');
 F.drawTornLayer(c,W,H,x=>484+sin(x*.011)*4,'#dba476',{depth:'mg',seed:223});
 F.drawGroundPlanks(c,W,486,741,9);
 group(c,-l*25,0,1,0,()=>{
 for(let i of [0,1])line(c,282+286*i,273,189+465*i,541,navy,17);
 box(c,142,91,570,342,milk,18,navy,9);
 for(let j=0;j<4;j++){
 let ht=(68+j*52)*e(t,15.17+j*.31,15.84+j*.31);
 box(c,216+111*j,373-ht,75,ht,[moss,moss,moss,red][j],5)}
 line(c,189,378,657,378,navy,5);
 cast(c,t,'g',867,340,1.94,[[0,'dot'],[15.60,'sing'],[17.04,'happy']],{outfit:'jacket',scarf:false,outfitCol:'#ce6543',flip:true,pose:t<15.61?'stand':t<17.03?'point':'wave'});
 });
 for(let i=0;i<2;i++){
 let k=C.jump(t,C.actAfter(17.04,.18+.18*i),17.9+.19*i,52);
 cast(c,t,i?'b':'g',130+i*1010+36*l*(i?-1:1),620,1.94,[[0,'smile']],{view:'back',depth:'fg',hat:null,scarf:false,hairStyle:i?'short':'ponytail',outfitCol:i?'#4c5060':'#568a8d',pose:t<17.19?'stand':'wave',...k})
 }
 for(let i=0;i<8;i++)dot(c,i*220-120,85-e(t,15.03,15.49)*412,231,'#ffefd2')
}
function roof(c,t,l){
 city(c,t,l*103);
 box(c,0,534,W,210,'#475067');box(c,0,535,W,16,'#ddb687');
 for(let i=0;i<8;i++)box(c,i*238-79*l,411,14,124,navy);
 line(c,0,414,W,414,navy,13);
 let turn=C.turn(t,20.26,20.97,.5,.125);
 cast(c,t,'g',484-l*42,427,1.35,[[0,'dot'],[20.74,'shy']],{...turn,lookUp:true,outfit:'jacket',scarf:false,outfitCol:'#ce6543'});
 for(let j=0;j<3;j++){
 let u=seg(t,18.57+j*.39,20.11+j*.32),x=41+846*u,y=12+133*u+31*j;
 c.save();c.globalAlpha=sin(PI*u);line(c,x-170,y-28,x,y,'#fbe4c488',5);flash(c,x,y,42);F.drawLightPool(c,x,y,154,'#ffcb8a',.45);c.restore()}
 F.applyLightResponse(c,585,358,355,'#ffbe73',F.envelope(t,19.97)*.31);
}
function release(c,t,l){
 city(c,t,241+141*l);
 for(let i=0;i<5;i++)box(c,i*485-l*85,430,23,370,navy);box(c,-20,425,1330,30,navy,8);
 let m=.20+.78*e(t,21.58,22.67)-.3*e(t,23.36,24.47);
 const s=3.83;
 const girl=cast(c,t,'g',296,476,s,[[0,'shy'],[22.05,'dot'],[23.19,'surprised'],[24.12,'happy']],{depth:'fg',pose:'reach',reachAmt:m,shadow:false,lookUp:t>22.71,outfit:'jacket',scarf:false,outfitCol:'#ce6543'});
 let a=-.62+.44*m,dx=21.6+cos(a)*(34+14*m),dy=-86+sin(a)*(34+14*m);
 let pos=F.anchorTo(girl.handR,s*(dx*cos(.16*m)-dy*sin(.16*m)-34.2),s*(96+dx*sin(.16*m)+dy*cos(.16*m)-4)-22);
 let k=seg(t,22.72,24.92);
 let x=pos.x+897*k*k,y=pos.y-314*sin(k*PI*.7);
 crane(c,x,y,1.07-.29*k,.6+.56*sin(10*t),-.07+.17*sin(5*t));
 F.applyLightResponse(c,x,y,247,'#ffb262',.25);
 if(!window.NO_DECOR)for(let i=0;i<11;i++){
 let age=(k*10-i*.15);if(age>0&&age<4)flash(c,x-26*age,y+age*(12+21*h(i)),sin(age*PI/4)*23)
 }
}
StorybookTimeline.shots([[15.03,board],[18.38,roof],[21.27,release]]);
})();
