(()=>{
const {F,C,W,H,sin,cos,PI,clamp,seg,e,h,navy,milk,red,gold,moss,group,box,dot,poly,line,sky,flash,cast,crane,landscape}=SB_WORLD;
function pane(c,t,l){
 sky(c,moss,'#23535a');box(c,0,612,1280,77,'#edc789');box(c,0,631,1280,10,red);
 const dx=48*l;
 group(c,dx,0,1,0,()=>{
 box(c,84,10,985,570,milk,99,navy,9);
 F.clipOpening(c,110,37,930,513,68,()=>{
 sky(c,'#c97a59','#ffc485');
 for (let i=0;i<4;i++)box(c,220+i*235,84,202,258,'#ffe4b4',26,'#ba6b51',8);
 box(c,110,310,930,317,'#aa5140',53);box(c,110,367,930,199,'#823f40',27);
 cast(c,t,'g',536,509,4.08,[[0,'sad'],[9.68,'teary'],[11.08,'cry']],{view:'front',depth:'fg',shadow:false,pose:l<.82?'wave':'stand'});
 for(let i=0;i<2;i++){
 let x=448+153*i-285*l;
 poly(c,[[x,0],[x+81,0],[x-163,600],[x-244,600]],'#fff3cf44');
 }
 for(let i=0;i<26;i++){
 const x=117+h(i)*904,y=(h(i+56)*600+12*l+e(t,C.actAfter(11.08),12.24)*105*h(17+i))%600;
 dot(c,x,y,2+h(i)*4,'#fff3dd66',6+h(i)*4,'#feefc885',1.2)
 }
 },{frameCol:navy,frameW:11});
 for(let i=0;i<8;i++)dot(c,180+i*115,565,4,'#96715a')
 });
 F.applyLightResponse(c,906-104*l,150,384,'#ffc480',.25);
}
function train(c,t,l){
 let x=228+321*l; landscape(c,t,l*356);box(c,0,464,1280,284,'#ab7158');
 for(let i=-1;i<7;i++){
 let ax=i*272-80*l;dot(c,ax,706,110,navy,192);
 line(c,ax-116,493,ax+116,493,'#d9956e',7)}
 box(c,0,453,1280,29,navy);line(c,0,460,1280,460,milk,4);
 group(c,x,0,1,0,()=>{
 for(let i=0;i<4;i++){
 let sx=-834-i*436;
 box(c,sx,240,417,157,moss,13,navy,6);box(c,sx-5,224,427,26,navy,12);
 for(let j=0;j<5;j++)box(c,sx+24+j*78,270,55,59,milk,10,navy,5);
 box(c,sx,350,414,17,gold);dot(c,sx+64,414,38,navy);dot(c,sx+366,414,38,navy)}
 box(c,-402,201,163,198,red,8,navy,7);box(c,-427,186,202,26,navy,11);box(c,-369,239,96,89,milk,13,navy,7);
 box(c,-115,194,55,130,navy);box(c,-131,189,87,29,navy,8);box(c,-130,199,86,8,gold);
 box(c,-268,266,271,135,navy,45);box(c,-239,275,195,23,'#46716f',12);
 for(let j=0;j<3;j++)box(c,-206+j*69,268,9,122,gold);
 box(c,-412,376,437,33,red,7,navy,4);dot(c,0,316,22,milk,22,navy,6);F.drawLightPool(c,0,316,128,'#ffda8b',.47);
 let a=l*6.43;
 for(let j=0;j<3;j++){
 let cx=-330+j*119;dot(c,cx,399,53,navy,53,navy,3);dot(c,cx,399,42,red,42,gold,5);
 for(let i=0;i<4;i++)line(c,cx,399,cx+40*cos(a+i*PI/2),399+40*sin(a+i*PI/2),navy,7)}
 line(c,-330+27*cos(a),399+27*sin(a),-92+27*cos(a),399+27*sin(a),milk,12)
 for(let j=0;j<13;j++){let u=(l*3+j)%13;dot(c,-88-u*59,181-29*u+sin(u*2)*9,22+u*6,'#fff4da')}
 });
 for(let i=0;i<8;i++)dot(c,i*220-120,915-e(t,14.39,15.04)*825,231,'#ffefd2');
}
StorybookTimeline.shots([[8.84,pane],[12.29,train]])
})();
