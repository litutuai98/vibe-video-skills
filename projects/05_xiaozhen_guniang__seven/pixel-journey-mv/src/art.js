// A seat under the umbrella. Everything except captions lives on the same 320 x 180 grid.
(()=>{
const frame=document.createElement('canvas');frame.width=320;frame.height=180;
const c=frame.getContext('2d',{alpha:false}), {round:R,sin:S,cos:C,abs:A,floor:F}=Math;
const K='#1a1935',N='#29284b',B='#454274',D='#706195',V='#a18eb2',sky='#9edee1',milk='#ffeab8',gold='#ffbe67',rust='#e77562',crim='#922f53',red='#f1434e',aqua='#53adb0',jade='#326a84',skin='#ffcd95',hair='#45304b',glow='#ffe896';
const px=(x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(R(x),R(y),R(w),R(h))};
function line(x,y,X,Y,q,r=1){let m=Math.max(1,R(A(x-X)),R(A(y-Y)));for(let i=0;i<=m;i++)px(x+(X-x)*i/m,y+(Y-y)*i/m,r,r,q)}
function ball(x,y,r,q){r=R(r);for(let j=-r;j<=r;j++){let n=F(Math.sqrt(r*r-j*j));px(x-n,y+j,2*n+1,1,q)}}
function local(x,y,s,f,draw){c.save();c.translate(R(x),R(y));c.scale(f?-s:s,s);draw();c.restore()}
function star(x,y,r,q=milk){r=R(r);px(x-r,y,2*r+1,1,q);px(x,y-r,1,2*r+1,q);if(r>4){px(x-1,y-2,3,5,q);px(x-2,y-1,5,3,q)}}
function sheen(x,y,r,q){if(NO_DECOR)return;for(let j=4;j>0;j--)ball(x,y,r*j/4,q+'14')}
function twinkle(t,x,y,r){sheen(x,y,2*r,gold);star(x,y,Math.max(1,r*(.68+.30*S(t*6))),milk)}
function rain(t,d=1){
 if(NO_DECOR)return;
 for(let i=0;i<175*d;i++){let x=(noise(i+49)*345+3333-t*(20+i%3*7))%345-10,y=(noise(i+7)*200+t*(91+i%5*23))%200-10;line(x,y,x-1,y+3+i%4,i%4?'#c1ecfa57':'#f7eeed99')}
}
function skybox(t,pan=0,day=false){
 let palette=day?['#555997','#8875ab','#c08fb2','#fda994','#ffcb96','#ffdc9e']:['#212242','#2f3158','#404477','#565d90','#80769f','#b68da5'];
 px(0,0,320,180,N);
 for(let j=0;j<6;j++){px(0,j*20,320,21,palette[j]);if(j)for(let i=0;i<160;i++)px(i*2,j*20-1+(i%2),1,1,palette[j])}
 for(let i=0;i<50;i++){let x=(noise(i+7)*430+1290-t*1.7-pan*.08)%430-56,y=12+noise(i)*72;px(x,y,6+i%48,2,'#ffeec525');px(x+6,y-2,8+i%15,3,'#ffeec522')}
 if(day){ball(231,56,24,milk);sheen(231,56,52,milk)}
 for(let j=0;j<2;j++)for(let x=0;x<320;x+=2){
 let a=x+pan*(.12+j*.1),y=79+14*j+7*S(a*.04)+10*C(a*.019)+3*C(a*.14)+noise(F(a/3))*3;
 px(x,y,2,124-y,day?(j?'#765684':'#b77792'):(j?B:D))}
}
function city(t,pan,base,scale,near,lights=1){
 for(let i=0;i<37;i++){let x=R(i*19*scale-pan%(19*scale*6)-5),w=R((13+6*noise(i))*scale),h=R((14+noise(i+184)*36)*scale),y=R(base-h);
 if(x>320||x+w<0)continue;
 let col=near?(i%3?N:K):B;
 px(x,y,w,h,col);px(x+2,y-3,w-7,4,col);px(x,y,1,h,near?D:V);
 if(i%3===1){px(x+4,y-11,1,10,col);px(x+4,y-11,1,1,red)}
 for(let j=3;j<w-2;j+=4)for(let k=3;k<h-2;k+=5){
 const z=noise(i*61+j*8+k);px(x+j,y+k,2,2,z<lights*.44?(z<.25?gold:milk):near?B:D)}
 }
}
function lamps(t,pan){
 for(let i=-1;i<5;i++){let x=i*128+46-R(pan%128);px(x-2,52,4,80,K);px(x-4,123,8,10,K);
 px(x-9,48,18,4,K);ball(x,44,7,K);px(x-6,52,12,14,N);px(x-4,52,9,11,milk);px(x,52,1,11,gold);px(x-6,65,12,2,K);sheen(x,57,26,gold)}
}
function road(t,pan){
 px(0,130,320,50,'#34355a');px(0,130,320,2,D);
 for(let i=0;i<200;i++){
 let x=(noise(i)*380+3800-pan)%380-25,y=133+noise(i+294)*47;
 px(x,y,3+i%18,1,[B,N,'#696992','#55517d'][i%4])}
 for(let i=0;i<28;i++){let x=(noise(i)*350+3500-pan)%350-12,y=134+noise(i+293)*45,z=(t*1.75+noise(i+2))%1;px(x-z*5,y,9*z,1,'#a6cee673');if(z<.2)px(x,y-z*7,1,1,sky)}
}
function mirror(t){
 if(NO_DECOR)return;
 for(let y=138;y<180;y++){let x=R(1.6*S(y*3+t*7)+1.7*C(y*.4+t*2));c.globalAlpha=.32+.16*S(t*4+y*3);c.drawImage(frame,0,136-(y-138),320,1,x,y,320,1)}
 c.globalAlpha=1
}
function street(t,pan){skybox(t,pan);city(t,pan*.28,117,1.1,false);city(t,pan*.46,131,.92,true);road(t,pan);lamps(t,pan)}
function canopy(x,y,s,t){
 local(x,y,s,false,()=>{
 px(-1,-28,2,34,K);px(0,-28,1,34,milk);px(-3,4,4,2,K);px(-4,2,2,3,K);
 px(-1,-36,2,6,K);
 for(let a=-34;a<=34;a++){
 let k=A(a),top=-32+F(15*(k/34)**2),b=-14-F(3*A(S(a/17*Math.PI)));
 px(a,top-1,1,b-top+2,K);
 px(a,top,1,b-top,k<1.4*(top+33)?red:crim);
 for(let j=top;j<b;j++){let m=(j+33)/18;
 px(a,j,1,1,k<18*Math.sqrt(m)?(a<0?'#ff6151':red):a<0?'#da384c':'#bb304b')}
 px(a,top,1,1,a<0?'#ffb96c':'#ff7658')
 }
 for(let i=-1;i<2;i++)px(i*17,-15,1,3,gold);
 for(let i=-1;i<=1;i+=2){let p=(t*2.2+i*.3)%1;px(i*34,-14+22*p*p,1,2,'#a9def1')}
 })
}
// Pivot at the soles. Hands use an optional target in sprite coordinates.
function actor(x,y,s,girl,flip,t,opt={}){
 if(NO_CHAR)return;
 local(x,y,s,flip,()=>{
 const {walk=0,hand,joy=false,tear=0,office=false,wave=false}=opt;
 let stride=walk?R(4*S(walk)):1,bob=walk?R(A(C(walk))*1.3):0;
 let coat=girl?(office?jade:gold):aqua,shade=girl?(office?N:rust):jade;
 for(let i of [-1,1]){let a=i*(2+stride),lift=walk&&C(walk)*i>0?2:0;
 line(2*i-1,-9-bob,a-1,-3-lift,K,3);px(a-2,-2-lift,6,2,K);px(a+1,-2-lift,2,1,milk)}
 c.translate(0,-bob);
 px(-7,-20,14,13,K);px(-6,-19,12,11,coat);px(-6,-16,3,8,shade);
 if(girl){px(-8,-11,16,4,K);px(-7,-12,14,3,coat);px(-7,-12,3,3,shade)}
 px(2,-18,1,9,shade);px(3,-15,1,1,milk);px(3,-12,1,1,milk);
 px(-4,-20,9,3,office?milk:girl?red:gold);px(-1,-17,4,1,office?milk:girl?crim:rust);
 // Face and moving hair.
 let blink=(t*1.2+(girl ? .27 : 0))%3.2<.14;
 let high=joy?-1:0;
 c.save();c.translate(0,high);
 px(-7,-32,14,13,K);px(-9,-30,18,9,K);px(-6,-34,11,3,K);
 if(girl){px(-10,-27,7,11,K);px(-9,-26,4,8,hair);px(-11,-22,3,5+R(S(t*5)),K)}
 px(-8,-30,15,7,hair);px(-6,-32,10,3,hair);
 px(-5,-28,13,6,skin);px(-4,-24,11,4,skin);px(-7,-24,3,2,'#ef987b');
 px(-7,-30,8,5,hair);px(-5,-27,3,4,hair);px(2,-29,2,3,hair);px(6,-29,3,2,hair);
 px(-6,-31,8,1,'#8a525c');px(-7,-30,2,1,'#b46667');
 if(girl){px(-6,-28,4,2,crim);px(-5,-29,2,4,red);px(-6,-28,4,1,red);px(-5,-28,1,1,milk)}
 for(let e of [1,6]){if(joy){px(e,-25,1,1,K);px(e-1,-24,3,1,K)}else px(e,-24,1,blink?1:2,K);if(tear>0)px(e,-22,1,1+5*tear,sky)}
 px(-2,-22,2,1,'#f19377');px(3,-21,joy?3:2,1,crim);if(joy)px(4,-20,1,1,red);
 c.restore();
 let [hx,hy]=hand||[wave?10:6,wave?-23+2*S(t*11):-11];
 line(3,-16,hx-2,hy-2,K,5);line(4,-15,hx-1,hy-1,coat,3);px(hx-1,hy-1,3,3,skin)
 })
}
function cat(x,y,s,t,happy=false){
 if(NO_CHAR)return;
 local(x,y,s,false,()=>{let z=R(2*S(t*5));
 line(-4,-3,-9,-4,K,3);line(-9,-4,-10,-9+z,K,3);
 line(-4,-3,-9,-4,gold,2);line(-9,-4,-10,-9+z,gold,2);
 px(-5,-8,10,8,K);px(-4,-7,8,6,gold);px(0,-5,3,4,milk);
 px(-5,-12,12,7,K);px(-5,-15,3,4,K);px(4,-15,3,4,K);
 px(-4,-13,1,3,rust);px(5,-13,1,3,rust);px(-4,-11,10,5,gold);px(0,-11,2,2,rust);px(-2,-8,7,2,milk);
 px(-2,-9,happy?2:1,happy?1:2,K);px(4,-9,happy?2:1,happy?1:2,K);px(1,-8,1,1,crim);px(-3,-6,7,1,red)
 })
}
function opening(t){
 street(t,13*t);rain(t,.7);
 let p=ease(t,1.45,2.61),x=195-10*ease(t,0,1.45)+67*p;
 actor(130,135,2,false,false,t,{hand:[13,-20],joy:t<1.5});
 actor(x,135,2,true,t<1.66,t,{walk:14*p,joy:t<1.33});canopy(156,95,2,t);
 mirror(t);rain(t,.32)
}
function station(t){
 let close=ease(t,4.85,5.65),run=Math.max(t-6.22,0),dx=R(77*run*run);
 skybox(t);road(t,0);
 px(0,28,320,105,D);px(0,33,320,86,jade);px(0,37,320,4,aqua);px(0,47,320,54,'#26516b');
 px(0,97,320,7,gold);px(0,105,320,3,rust);px(0,115,320,2,D);px(0,119,320,11,'#8275a0');px(0,130,320,4,V);
 for(let i=-10;i<=4;i++){
 let x=204+dx+78*i;if(x<-45||x>365||!i)continue;
 px(x-33,47,66,44,K);px(x-31,49,62,39,rust);px(x-31,49,62,31,milk);
 px(x-28,52,56,3,gold);px(x-28,77,52,10,crim);px(x-1,48,3,41,N);
 line(x-9,50,x-21,83,'#fff6d579',3);px(x-6,111,12,3,B)
 }
 let x=204+dx;
 // Doors slide around the occupied glazed panel.
 px(x-42,36,84,87,K);px(x-39,38,78,81,'#eb9669');px(x-36,43,72,63,milk);px(x-36,102,72,10,rust);
 let q=ease(t,2.62,4.67);

 for(let dir of [-1,1]){
 let m=x+dir*(38-8*close);
 px(m-4,38,8,81,N);px(m-2,41,3,74,jade)}
 actor(148+56*q+dx,136-21*q,2,true,t>4.6,t,{walk:q<1?15*q:0,wave:t>5.1});
 px(x-33,37,66,7,N);px(x-34,114-23*close,68,25*close,jade);
 if(close){px(x-34,114-23*close,68,5+23*close,'#376882'+Math.max(16,R(255*close)).toString(16));px(x-34,120-23*close,68,7*close,gold);px(x-34,128-23*close,68,3*close,rust);px(x-28,44,56,47,'#ffd19b40');line(x+17,44,x+3,90,'#fff4cf6a',4)}
 rain(t,.6);
 actor(105,136,2,false,false,t,{hand:[11,-21]});canopy(127,94,2,t);
 mirror(t);
 px(0,0,320,17,K);px(0,17,320,3,D);
 for(let j=0;j<6;j++){px(j*63,14,36,5,gold);px(j*63,17,36,2,milk)}
 for(let a of [9,300]){px(a,0,10,139,K);px(a,15,2,119,B);line(a,48,a+(a<20?36:-36),15,K,4)}
 rain(t,.38)
}
function portrait(t){
 px(0,0,320,180,jade);px(0,144,320,12,gold);px(0,158,320,4,rust);
 for(let x of [-250,32,314]){px(x,1,257,139,K);px(x+6,6,245,129,rust);px(x+6,7,245,98,'#ffe2a8');px(x+10,9,234,9,gold);px(x+16,87,220,46,crim);px(x+24,92,209,4,'#ca5361')}
 actor(164+7*S(t*2),203,5,true,true,t,{tear:ease(t,11,11.98),wave:t<10.35});
 px(38,7,245,127,'#587dba35');
 for(let i=0;i<18;i++){let x=42+noise(i)*228,y=10+(noise(i+1)*110+t*(i%5+2)*3)%113;px(x,y,2,6,'#fefaff8b')}
 for(let a of [63,91,274])line(a,7,a-24,123,'#fff7ec42',a===63?11:4);
 px(0,135,320,9,N);px(0,145,320,10,gold);px(0,157,320,23,jade);
 rain(t,.58);
 let p=(t-8.84)*175-100;px(p,0,15,180,N);px(p+15,0,4,180,B)
}
function valley(t,l){
 skybox(t,l*50,true);let x=R(-41+123*l);
 for(let j=0;j<20;j++){let z=(j/20+l*1.3)%1;ball(x-21-212*z,74-52*z+6*S(z*11),5+15*z,'#fff3cfac')}
 for(let i=0;i<4;i++){
 let m=x-99-75*i;px(m,79,72,26,K);px(m+1,81,70,20,jade);
 for(let j=0;j<5;j++)px(m+4+j*13,84,10,11,milk);
 px(m,97,72,2,rust);px(m-3,103,78,3,K)}
 px(x-31,71,14,23,N);px(x-34,69,20,4,K);px(x-85,77,29,28,K);px(x-82,80,22,12,gold);
 px(x-61,85,60,19,N);px(x-55,86,51,3,D);px(x-86,98,89,5,crim);px(x-87,76,35,3,K);ball(x-4,92,4,milk);sheen(x-5,92,13,gold);
 for(let i=0;i<21;i++){let z=x-11-16*i;ball(z,106,7,K);ball(z,106,5,crim);ball(z+3*C(l*15),106+3*S(l*15),1,milk)}
 px(0,113,320,67,B);px(0,113,320,5,K);px(0,119,320,2,rust);
 for(let i=-1;i<9;i++){let m=i*66-R(l*47%66);ball(m,153,27,N);ball(m,154,24,'#d28e91');px(m-24,154,49,26,'#d28e91')}
 for(let i=0;i<42;i++){let m=i*11-R(l*83%60),y=151+14*S(i*.7);line(m,y,m,180,N,3);for(let j=0;j<6;j++)px(m-j,y+j*3,2*j+2,4,N)}
}
function tower(x,y,h,w,t,lit){
 let b=y-h;px(x-w/2,b,w,h,K);px(x-w/2+2,b+2,w-4,h-2,jade);px(x-w/2,b,2,h,gold);
 px(x-w/2+3,b-4,w-6,5,N);px(x,b-13,1,12,K);
 for(let i=0;i<h/6-1;i++)for(let j=0;j<w/5-1;j++)px(x-w/2+3+j*5,b+4+i*6,3,3,noise(i*114+j)<lit?milk:aqua);
 twinkle(t,x,b-13,3+lit*5)
}
function office(t,l,night){
 if(night){skybox(t);city(t,59,127,1.8,false);city(t,103,142,1.14,true)}
 else{skybox(t,l*10,true);city(t,l*3,131,1.05,false)}
 for(let i=0;i<5;i++){px(8+i*87,0,6,140,N);px(9+i*87,0,1,140,V)}
 px(0,0,320,10,K);px(0,11,320,4,B);
 for(let i=0;i<4;i++)px(0,16+i*5,320,2,N);
 px(0,114,320,66,N);px(0,117,320,4,D);
 if(!night){
 let q=ease(t,15.42,17);
 actor(234,149,3,true,true,t,{office:true,hand:[14,-13-8*q],joy:t>17});
 px(0,126,320,54,hair);px(0,126,320,11,rust);px(0,127,320,2,gold);
 px(34,119,151,9,milk);px(38,119,143,4,V);
 for(let i of [0,2,1])tower(68+i*39,119,10+R([35,69,46][i]*ease(t,15.26+i*.27,16.94+i*.25)),30,t,ease(t,17.04,17.7))
 }else{
 rain(t,.25);
 actor(206,184+3*S(t*3),4,true,true,t,{office:true,joy:t>=23.78,hand:[11+5*ease(t,21.5,23.35),-14-6*ease(t,21.5,23.35)]});
 px(0,133,320,47,hair);px(0,133,320,6,rust);px(0,133,320,2,gold);
 px(70,70,70,64,K);px(72,72,66,60,gold);px(76,76,58,52,jade);
 cat(109,124,3,0,true);
 px(300,16,3,115,K);px(279,17,32,14,crim);px(271,30,46,11,rust);px(275,40,38,3,milk);sheen(294,45,68,gold);
 for(let i=0;i<3;i++){px(251+i*4,125-i*7,55,7,[aqua,D,crim][i]);px(252+i*4,126-i*7,47,4,milk)}
 }
}
function stars(t,l){
 skybox(t,l*40);city(t,53+l*6,134,1.55,false);city(t,81+l*14,165,1.14,true,ease(l,.1,1.68));
 for(let i=0;i<38;i++)twinkle(t+i,noise(83+i)*320,noise(47+i)*56,i%6?1:3);
 let p=ease(t,18.62,20.12);
 tower(190,180,128,47,t,p);tower(238,180,91,42,t,p);
 for(let i=0;i<36;i++){let q=Math.max(0,p-i*.007);px(19+171*q,12+27*q*q,2,1,i%3?gold:milk)}
 twinkle(t,19+171*p,12+27*p*p,9+5*p);
 for(let i=0;i<24;i++){let r=ease(t,20.09,21.27)*61;star(190+r*C(i*4),39+r*S(i*4),R(2*(1-r/61)),i%2?milk:gold)}
}
function walk(t,l){
 let d=Math.min(l*42,103);street(t,d);
 let x=103+d*.65,hold=10-21*ease(t,27.71,28.1);actor(x,136,2,false,t>27.91,t,{walk:d<103?d/9:0,hand:[t>27.91?-hold:hold,-21]});
 canopy(x+20-42*ease(t,27.71,28.1),94,2,t);
 let z=-51+d*1.33+13*ease(t,27.42,28.44);
 cat(z,136-(t<28.38?3*A(S(l*10)):0),2,t);
 mirror(t);rain(t,.8)
}
function cover(t,l){
 street(t,126+l*5);
 const p=ease(l,.08,1.37);rain(t,.6);
 actor(221-18*p,136,2,false,true,t,{hand:[10+11*p,-22+2.5*p],joy:p>.85,walk:p<1?6.28*p:0});
 cat(86+37*p,136,3,t,p>.7);
 canopy(201-40*p,92+5*p,2,t);
 mirror(t);rain(t,.29)
}
const list=[
 [0,opening,'lantern','umbrella','medium'],[2.53,station,'platform','boarding','wide'],
 [5.86,station,'departure','wave','medium'],[8.84,portrait,'window','tears','close'],
 [12.29,valley,'viaduct','smoke','long'],[15.03,(t,l)=>office(t,l,false),'studio','model','medium'],
 [18.38,stars,'skyline','beacon','wide'],[21.27,(t,l)=>office(t,l,true),'desk','photo','close'],
 [24.92,walk,'lane','footsteps','wide'],[27.42,(t,l)=>walk(t,l+2.5),'turn','kitten','wide'],[29.04,cover,'under-canopy','shelter','close']
];
MVTimeline.shots(list.map(([start,fn,plate,focus,shotSize])=>[start,(ctx,t,l)=>{fn(t,l);ctx.imageSmoothingEnabled=false;ctx.drawImage(frame,0,0,1280,720)},{plate,focus,shotSize}]))
})();
