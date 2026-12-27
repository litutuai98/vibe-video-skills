// 灯过石桥 · each layer has a stationary brush texture and an independent clock.
(()=>{
const {sin,cos,PI,abs,pow,exp,sqrt}=Math, N=noise, R=PROJECT.sun, I='#172c2d', B='#365154', W='#f6f0df', M='#81948d';
let c;
const cache=new Map();
function plate(key,w,h,draw){
 if(!cache.has(key)){
  const a=document.createElement('canvas');a.width=w;a.height=h;
  const old=c;c=a.getContext('2d');c.lineCap='round';draw();c=old;cache.set(key,a);
 }
 return cache.get(key);
}
function g(x,y,s,r,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()}
function alpha(a,f){c.save();c.globalAlpha*=a;f();c.restore()}
function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
function path(p,k,w=0){let a=new Path2D(p);if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke(a)}else{c.fillStyle=k;c.fill(a)}}
function line(x,y,u,v,w,k){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=k;c.stroke()}
function dot(x,y,w,h,k,r=0){c.fillStyle=k;c.beginPath();c.ellipse(x,y,w,h,r,0,2*PI);c.fill()}
function soft(x,y,w,h,k){g(x,y,1,0,()=>{c.scale(w,h);let f=c.createRadialGradient(0,0,.05,0,0,1);f.addColorStop(0,k);f.addColorStop(1,k.slice(0,7)+'00');rect(-1,-1,2,2,f)})}
function grad(y,h,k,z){const a=c.createLinearGradient(0,y,0,h);a.addColorStop(0,k);a.addColorStop(1,z);return a}
function sun(x,y,r,k=R){
 dot(x,y,r,r,k);
 for(let j=0;j<840;j++){let a=j*.81,d=r*(.55+.48*N(j));dot(x+d*cos(a),y+d*sin(a),1+N(312+j)*3,1.1,N(54+j)>.5?W+'28':I+'13')}
}
function paper(){
 const im=plate('paper',1280,720,()=>{
  for(let j=0;j<46000;j++){let x=N(j)*1280,y=N(j+47000)*720;line(x,y,x+4*N(j+12),y+.7*sin(j),.5+N(j+93),j%3?'#805c371a':'#fffce829')}
  for(let j=0;j<3000;j++)dot(1280*N(j+609),720*N(j),2+8*N(j+12),.5,'#76452110',sin(j))
 });c.drawImage(im,0,0)
}
// Bone strokes, soft washes, and fine broken hairs are cached together on each landform.
function mountain(seed,x,base,height,k,o=1){
 let im=plate('m'+seed+k,2000,490,()=>{
  function field(x,d){let a=x/d,b=Math.floor(a);return N(b+seed*d)*(1-(a-b))+N(b+1+seed*d)*(a-b)}
  function edge(x){return 448-235*field(x,175)-100*field(x,64)-39*field(x,22)-24*field(x,8)-8*field(x,2)-68*sin(.005*x+seed)}
  for(let p=0;p<7;p++){
   c.beginPath();c.moveTo(0,490);for(let i=0;i<2001;i+=2)c.lineTo(i,edge(i)+p*(19*N(i+p*333)-5));
   c.lineTo(2000,490);c.fillStyle=grad(90,490,k+'4b',k+'00');c.fill()
  }
  for(let i=0;i<3400;i++){
   const x=2000*N(117+i),y=edge(x),d=(480-y)*(.07+.71*N(i+9)),dx=d*(.17+.45*field(x,58));
   let l=N(i)*5+.35;
   path('M'+x+' '+y+'q'+(-dx*.5)+' '+(d*.25)+' '+(-dx*.47)+' '+(.48*d)+'t'+(-dx*.53)+' '+(.52*d),k+'23',l);
   if(i%3===0)line(x,y,x-dx*.48,y+d*.55,.7,W+'4f');
   if(N(i+22)>.77)dot(x,y+N(i+11)*20,1+5*N(i+75),1+3*N(i+68),k+'A0',-.2)
  }
  rect(0,340,2000,150,grad(340,490,W+'00',W));
 });
 alpha(o,()=>c.drawImage(im,-x,base-height,2000,height))
}
function mist(t,y){
 for(let j=0;j<11;j++)soft((N(j)*1850+1850-t*(13+j))%1850-260,y+N(j+23)*104,220+N(j+17)*220,15+43*N(j),W+'a0')
}
function hills(t,n,h=445,dx=0){
 mountain(n,15+dx*.12,h-66,420,M,.58);
 mountain(n+7,76+dx*.32,h,409,B,.74);
 mist(t,h-150);mountain(n+13,40+.64*dx,h+32,262,I,.76);mist(t*.6,h-66)
}
function water(t,y,dx=0){
 rect(0,y,1280,720-y,grad(y,702,W+'a0',W));
 for(let i=0;i<205;i++){
  let x=(N(i+53)*1500+4500-dx-6*t)%1500-150,v=y+N(i)*185;
  line(x,v,x+N(i+4)*114+8*sin(t*3+i),v+.5,.4+N(i+5),B+'49')
 }
}
function rings(x,y,t,k=B){
 for(let j=0;j<3;j++){let a=(t+10+j*.42)%1.26/1.26;alpha((1-a)*.83,()=>{c.beginPath();c.ellipse(x-25*a,y,a*116+2,2+a*14,0,0,PI*2);c.strokeStyle=k;c.lineWidth=1.6;c.stroke()})}
}
function pine(x,y,s,flip=1){
 let img=plate('pine',520,620,()=>{
  path('M186 620Q184 498 232 389L223 329Q304 290 287 195L352 112L301 204L292 278L251 339Q249 394 214 530L217 620Z',I);
  for(let j=0;j<170;j++){
    let dx=N(j+21)*346-170,dy=575+N(j)*56+abs(dx)*.14;
    dot(194+dx,dy,6+39*N(j+63),5+16*N(j+37),j%4?I:B,-.18)
  }
  for(let j=0;j<29;j++)line(193+j,590,227+j*.6,386,1.4,W+'2e');
  for(let i=0;i<11;i++){
   let px=[233,236,246,262,287,290,291,313,326,343,352][i],py=398-i*28,d=i%2?1:-1;
   let ex=px+d*(167-i*8),ey=py-44-N(i)*29;
   path('M'+px+' '+py+' q'+(d*118)+' -6 '+(ex-px)+' '+(ey-py),I,7-i*.34);
   for(let u=-2;u<=2;u++){
    let tx=ex+u*26,ty=ey+abs(u)*7+N(123+i+u)*18;
    line(ex,ey,tx,ty,3,I);dot(tx,ty-8,42,14,I+'72',-.08);
    for(let j=0;j<58;j++){let a=N(j+u*12+i*80)*3.5-.2,l=N(j+u*13)*27+8;line(tx+sin(j)*9,ty,tx+cos(a)*l*1.45,ty-sin(a)*l,1+N(j)*2,I+'c9')}
   }
  }
 });g(x,y,s,0,()=>{c.scale(flip,1);c.drawImage(img,-194,-620);for(let i=0;i<18;i++){let dx=N(i)*327-160;line(dx,6+i*1.6,dx+30*N(i+61),6+i*1.6,1.1,I+'80')}})
}
function crane(x,y,s,t,flip=1){
 g(x,y,s,.04*sin(3*t),()=>{
  c.scale(flip,1);
  let v=sin(t*4.6);
  function wing(front){
   g(-17,0,1,-.22+.50*v+(front?.14:-.22),()=>{
    c.scale(1,.40-.93*v);
    path('M8 0Q-46 -136 -194 -143Q-150 -99 -117 -25L-39 17Z',front?W:'#b0bbb1');
    for(let i=0;i<14;i++){
     let x=-74-i*6,y=-34-i*7;
     dot(x-22,y+14,39+i*1.1,6+1.5*sin(i),I,.05+.45*i/14);
     dot(x-13,y+7,36,7,front?'#e5e2d5':'#a0afaa',.13+.35*i/14);
     line(x+15,y+9,x-40,y+5,1,B+'44')
    }
    path('M8 0Q-46 -136 -194 -143',I,1.8)
   })
  }
  wing(false);
  line(-66,4,-195,16,3,I);line(-66,4,-186,20,2,I);
  path('M-131 11Q-59 -32 18 -6Q53 8 91 -19Q142 -59 161 -39L145 -23Q113 -34 87 -7Q-5 38 -131 11Z',I);
  path('M-114 7Q-64 -23 6 -10Q-27 18 -114 7Z',W);
  dot(147,-37,19,11,W);dot(147,-43,14,6,R);dot(156,-36,3,3,I);
  path('M161 -38L223 -31L161 -31Z',I);
  wing(true)
 })
}
function flock(x,y,t){if(NO_CHAR)return;for(let i=0;i<5;i++)crane(x-54*i,y+10*i+6*sin(t*2+i),.15-i*.012,t+i*.15)}
function lantern(x,y,s,t){
 g(x,y,s,.12*sin(3*t),()=>{
  line(0,0,0,38,2,I);soft(0,68,87,83,'#e8733e58');
  dot(0,71,31,37,R);dot(0,70,23,36,'#da4a2d');dot(0,70,12,35,'#ee7543');
  for(let i=-3;i<=3;i++)line(i*6,41,i*6,99,1.3,I+'56');
  rect(-16,31,32,8,I);rect(-15,103,30,8,I);line(0,110,2,136,4,R)
 })
}
function boat(x,y,s,t){
 g(x,y,s,.012*sin(t*3),()=>{
  let a=t*PI/0.6,lean=14*sin(a);soft(0,18,225,16,I+'54');
  path('M-210 -29 Q-19 6 213 -35 Q170 9 120 13L-147 13Z',I);
  path('M-176 -22Q-39 4 198 -32',W+'ac',2);
  path('M-132 -20Q-124 -134 -25 -107Q23 -97 35 -16Z',I);
  for(let j=0;j<12;j++)path('M'+(-124+j*10)+' -19 q-3 -58 39 -84',W+'4a',2);
  path('M-30 -14Q-33 -101 -8 -94Q14 -81 23 -16Z',B);
  line(-142,-24,-142,-141,4,I);line(-160,-141,-107,-141,4,I);lantern(-148,-141,.76,t);
  if(!NO_CHAR){
   g(82,-51,1,lean*.007,()=>{
    path('M-27 34L-14 -32L9 -45L25 32Z',I);dot(1,-51,11,14,I);
    path('M-35 -57L0 -78L34 -56Z',I);line(-21,-59,21,-59,1,W);
   });
   let x=120+lean,y=-77+8*cos(a),u=155-62*sin(a),v=22+24*cos(a);
   line(85,-78,x,y,10,I);line(91,-62,x+.29*(u-x),y+.29*(v-y),8,I);
   line(x-.32*(u-x),y-.32*(v-y),u,v,4,I);line(u,v,x+.76*(u-x),y+.76*(v-y),9,I)
   if(cos(a)>-.3)rings(u,24,t*.7)
  }
  for(let i=0;i<36;i++){let dx=N(i)*346-207-30*sin(.6*t+i*.8),yy=18+N(i+78)*42;line(dx,yy,dx+12+39*N(i+3),yy,1+3*N(i),dx<-124?R+'78':B+'91')}
 })
}
function bridge(y,h,t){
 g(0,y,1,0,()=>{
  c.scale(1,h/220);
  path('M-20 -24H1300V220H1050C998 -29 284 -12 230 220H-20Z',I);
  for(let i=0;i<7;i++)path('M'+(223-i*6)+' 220 C'+(256-i*3)+' '+(-22-i*5)+' 1014 '+(-20-i*5)+' '+(1054+i*7)+' 220',W+'50',2.5)
  for(let i=0;i<52;i++){line(25*i,-23,25*i,-44,4,I);line(25*i,-44,25*i+25,-44,3,I)}
  for(let i=0;i<560;i++){let x=1340*N(i),y=N(i+873)*174; if(x<200||x>1080||y<20)line(x,y,x+N(i+46)*37,y,1.4,W+'33')}
 })
}
function train(x,y,s,t){
 g(x,y,s,0,()=>{
  for(let i=0;i<10;i++){
   g(-202-236*i,0,1,0,()=>{
    rect(-230,-92,230,77,B);rect(-230,-95,230,10,I);rect(-230,-31,230,11,I);
    for(let j=0;j<7;j++)rect(-219+31*j,-72,22,30,W);
    for(let j=0;j<4;j++)dot(-30-57*j,-10,11,11,I)
   })
  }
  rect(-197,-112,77,90,I);rect(-181,-98,40,36,W);rect(-207,-118,101,9,I);
  rect(-125,-79,119,54,I);dot(-7,-51,10,28,B);rect(-44,-122,22,63,I);rect(-49,-126,32,12,I);
  for(let j=0;j<5;j++){let x=-31-37*j;dot(x,-18,18,18,I);dot(x,-18,12,12,W);dot(x,-18,8,8,I)}
  line(-31+sin(t*14)*9,-18+cos(t*14)*9,-179+sin(t*14)*9,-18+cos(t*14)*9,4,M);
  dot(-1,-71,8,8,R);
  for(let i=0;i<64;i++){let a=(i*.32+t*1.1)%4;let dx=-38-164*a,dy=-128-76*sqrt(a)+sin(i*84)*17*a;soft(dx,dy,27+38*a,25+17*a,'#39444335')}
 })
}
function tower(x,y,s){
 g(x,y,s,0,()=>{
  for(let i=0;i<5;i++){
   g(0,-i*56,1-.094*i,0,()=>{
    rect(-47,-65,94,69,B);
    for(let j=-3;j<=3;j++)rect(j*12-3,-44,6,26,W);
    path('M-100 -78Q-72 -44 0 -112Q69 -45 100 -78Q65 -37 -71 -49Z',I);
    line(-83,-57,82,-57,1,W)
   })
  }
  line(0,-275,0,-330,4,I);dot(0,-315,7,7,I)
 })
}
function lotus(x,y,s,t){
 g(x,y,s,.045*sin(2*t),()=>{
  soft(0,-58,201,181,'#f1814544');dot(0,14,133,5,R+'53');
  let a=ease(t,21.27,23.86);
  for(let j=-3;j<=3;j++)g(0,0,1,j*(.18+a*.24),()=>{
   path('M0 3Q-53 -31 0 -119Q52 -46 0 3Z',['#ad3626','#ce4836','#e86c4a','#c4432b'][abs(j)]);
   path('M0 3Q-53 -31 0 -119Q52 -46 0 3Z',W+'83',1.8)
  });
  let q=sin(t*13)*7;
  path('M-7 -86Q-19 -103 '+q+' -146Q26 -85 -7 -86Z','#fff3b5');soft(0,-117,74,88,'#ffe1a0ce');
  for(let j=0;j<57;j++){
   let u=N(j+84)*103,xx=sin(4*t+j)*13+(N(j)-.5)*(180-u);
   line(xx,u+15,xx+2+21*N(j+99),u+15,1+3*N(j+9),j%3?R+'83':'#eb955fab')
  }
 })
}
function print(x,y,t){
 if(NO_LYRICS||flags.has('nosub'))return;
 g(x,y,1,-.054,()=>{
  rect(-24,-24,48,48,R);rect(-22,-22,44,44,W);rect(-19,-19,38,38,R);
  c.fillStyle=W;c.textAlign='center';c.font='bold 33px "Songti SC",serif';c.fillText(PROJECT.seal,0,12)
 });SubtitleBus.push({kind:'seal',x:x-26,y:y-26,w:52,h:52})
}
function open(t,l){
 sun(934-10*l,185,125);
 hills(t,1,608,l*75);pine(1368-45*l,716,.84,-1);
 if(!NO_CHAR)crane(541+103*l,254+23*sin(2.1*t),1.37-.2*l,t+.24);
 rect(0,0,243,710,(()=>{let u=c.createLinearGradient(0,0,243,0);u.addColorStop(0,W);u.addColorStop(.54,W+'ed');u.addColorStop(1,W+'00');return u})());
 if(!NO_LYRICS&&!flags.has('nosub'))alpha(1-ease(t,2.17,2.53),()=>{
  c.textAlign='center';c.font='bold 80px "Kaiti SC","Songti SC",serif';c.fillStyle=I;
  Array.from(PROJECT.title).forEach((ch,i)=>{c.fillText(ch,122,157+i*93)});
  SubtitleBus.push({kind:'title',x:76,y:77,w:92,h:374});print(122,506)
 })
}
function station(t,l){
 sun(896-l*23,161,68);hills(t,12,510,l*95);flock(556+138*l,109,t);
 train(630+193*l+12*l*l,493,1.04,t);rect(0,493,1280,26,I);
 rect(0,519,1280,63,grad(519,582,'#9ea49e',W));
 for(let j=0;j<13;j++){let x=j*119-38*l;line(x-10,519,x,574,2,grad(519,574,B,W))}
 line(0,536,1280,536,1.5,B+'75');line(0,553,1280,553,1,B+'58');
 g(-58*l,0,1,0,()=>{
  path('M-100 0H788L652 63H-100Z',I);rect(192,0,28,516,I);line(205,239,390,49,15,I);
  for(let j=0;j<10;j++)line(54*j,58,54*j+100,0,5,B);
  line(476,32,476,128,7,I);dot(476,164,70,70,I);dot(476,164,62,62,W);
  for(let i=0;i<12;i++)g(476,164,1,i*PI/6,()=>line(0,-57,0,-48,3,I));
  line(476,164,447,154,5,I);line(476,164,492,121,3,I);
  g(476,164,1,t*.8,()=>line(0,-53,0,8,1.7,R));lantern(312,48,1.42,t)
 })
}
function oar(t,l){
 hills(t,32,360,l*174);mist(t,145);water(t,354,150*l);pine(72-l*191,548,.91);
 boat(513+98*l,453+4*cos(t*4),1.85,t);flock(997+84*l,84,t)
}
function windowGlass(t,l){
 sun(420-44*l,210,87);hills(t,42,532,l*179);water(t,490,125*l);pine(1140-l*392,568,.91);
 c.save();c.beginPath();c.rect(0,32,1280,502);c.clip();if(!NO_CHAR)g(769+15*l,324,.95,-.08+.14*ease(l,1.2,3),()=>{
  path('M-57 59 Q-31 117 -76 156L-181 249L311 260Q151 163 110 132L93 20Z',I);
  dot(76,-66,173,199,I);dot(209,-191,86,72,I);
  path('M-72 -158Q-105 -115 -101 -71L-121 -10L-101 -6Q-102 28 -84 69 Q-59 87 24 44L71 -14L54 -119Z',W);
  path('M-103 -99Q-90 -211 36 -214L125 54Q46 2 12 -101Q4 -77 22 -30Q-22 -76 -16 -132Q-59 -94 -103 -99Z',I);
  path('M-92 -56Q-74 -40 -45 -61Q-73 -32 -92 -56Z',I);path('M-90 -75Q-72 -92 -51 -80',I,3);
  line(-98,19,-78,21,3,R);line(60,-194,252,-244,7,R);dot(251,-244,12,11,R);
  let d=ease(t,11.04,12.29);if(d>0){line(-71,-49,-69,-49+134*d,4,M+'83');dot(-69,-49+134*d,6,10,B+'bb')}
  for(let j=0;j<35;j++)path('M-9 -224 Q'+(120+j)+' -214 '+(82+4*j)+' 45',W+'29',1.1)
 });
 c.restore();for(let j=0;j<80;j++){
  let x=N(227+j)*1280,y=(640*N(j)+l*(23+64*N(741+j)))%596;
  line(x,y,x+8,y-43*N(j+1),1.4,B+'55');dot(x,y,2,4,W+'b7')
 }
 rect(0,0,1280,39,I);rect(0,529,1280,46,B);rect(0,530,1280,12,I);
 for(let x of [69,1155])rect(x,25,37,505,I)
}
function crossing(t,l){
 sun(920-12*l,99,68);hills(t,7,431,l*67);water(t,437,53*l);
 bridge(250,211,t);train(353+326*l,226,.76,t);
 boat(428+130*l,486+4*sin(4*t),.9,t);pine(1364-l*21,580,.71,-1)
}
function city(t,l){
 sun(512-l*11,155,85);mountain(54,68*l,435,352,B,.72);
 for(let j=0;j<39;j++){
  let x=j*44-102-34*l,h=50+N(j+327)*199;
  rect(x,492-h,51,h,grad(490-h,510,M,W))
 }
 mist(t,317);
 for(let j=0;j<14;j++){
  let x=j*112-26-57*l,h=j===9?382:98+167*N(j+26);
  rect(x,483-h,88,h,grad(483-h,487,B,M+'00'));
  for(let u=0;u<3;u++)for(let v=0;v<h/23-1;v++)rect(x+10+u*25,496-h+v*23,14,9,j===9&&u===1&&v===1&&l>1.5?R:W+'7f');
  if(j===9)soft(x+41,126,88,89,'#f89a5f'+(l>1.5?'91':'00'))
 }
 mist(t,373);tower(410-79*l,474,1.24);pine(19-78*l,540,.79);water(t,465,128*l);flock(655+109*l,254-l*57,t)
}
function night(t,l){
 rect(0,0,1280,604,grad(0,593,I,W));sun(304,146,75,W);
 for(let i=0;i<143;i++)dot(1280*N(i),377*N(i+48),1.5+sin(i+t*3),1.5,W+'b6');
 mountain(70,49*l,542,264,I);mist(t,465);
 let a=ease(t,19.29,20.09),r=10+44*a+19*exp(-36*(t-20.09)**2);
 g(861,172,r/60,l*.21,()=>{soft(0,0,140,140,'#fff2cb9f');path('M0 -82Q3 -4 57 0Q3 5 0 82Q-4 4 -57 0Q-3 -5 0 -82Z',W)});
 if(!NO_CHAR)crane(159+270*l,352-26*l+17*sin(3*t),.76,t+.8);
 pine(1330-l*29,580,.72,-1)
}
function light(t,l){
 rect(0,0,1280,610,grad(0,610,B,W));mist(t,234);
 for(let j=0;j<450;j++){
  let x=(N(j)*1490+1490-l*31)%1490-140,y=N(j+90)*512;
  line(x,y,x+N(j+14)*116,y,1+1.4*N(j),j%2?I+'4a':W+'78')
 }
 for(let i=0;i<52;i++){let x=867+N(i)*92+24*sin(t*3+i);line(x,23+5*i,x+34*N(i),23+5*i,2,W+'a0')}
 rings(560+57*l,429,l);lotus(560+57*l,387+5*sin(l*4),1.52-.11*l,t)
 for(let i=0;i<17;i++)g(46*i-317-64*l,544,1,-.31+.27*sin(i)+.05*sin(3*t+i),()=>{
  let h=75+N(i)*286;path('M0 0 Q-3 -110 18 -'+h,I,3);dot(18,-h,6,31,I,.13)
 })
}
function leave(t,l){
 hills(t,61,419,l*125);sun(867-20*l,121,57);
 for(let j=0;j<28;j++){
  let x=87*j-99-l*74,y=285+59*N(j);
  g(x,y,.69+N(j+513)*.48,0,()=>{
   rect(0,0,123,121,W);path('M-17 -4L46 -42H101L139 4H-17Z',I);rect(18,23,26,29,B);rect(65,23,26,29,B);
   for(let k=0;k<8;k++)line(42+k*8,-38,9+k*13,-1,1,W+'57')
  })
 }
 water(t,395,70*l);g(-608-179*l,81,.93,0,()=>{
  bridge(175,218,t);
  path('M1280 150L1489 337L1499 393H1240Z',I);
  for(let i=0;i<14;i++){let x=1280+14*i,y=150+13*i;line(x,y,x+15,y,4,I);line(x,y-20,x+16,y-6,3,I);line(x,y-20,x,y,2,I)}
 });
 boat(540+151*l,489-10*l,1.28-.17*l,t);flock(583+196*l,88,t);pine(1325-23*l,579,.65,-1)
}
function divide(t,l){
 rect(0,0,1280,589,grad(0,584,I,W));
 for(let i=0;i<550;i++){
  let x=(N(i)*1490+1490-l*68)%1490-140,y=N(i+90)*558;
  line(x,y,x+N(i+14)*116,y,1+1.4*N(i),i%2?I+'58':W+'69')
 }
 let a=ease(l,.1,1.56);
 for(let i=0;i<170;i++){
  let y=2*i,x=640+27*sin(i*36+t*2)+sin(i*53)*112*sqrt(1-(i-85)**2/7225);
  line(x+(i%2?1:-1)*a*158,y+106,x+44+(i%2?1:-1)*a*158,y+106,5,i%4?R:'#e87646')
 }
 g(640,277,2,0,()=>rings(0,0,l,W))
}
function finale(t,l){
 sun(644,188,93);hills(t,29,560,45*l);mist(t,379);pine(45-l*32,699,1.06);
 if(!NO_CHAR){crane(473+131*l,196+14*sin(t*3),.34,t);crane(808+31*l,91+111*ease(l,0,2.1),.29,t+.4)}
 if(t>=30.34)alpha(ease(t,30.34,30.47),()=>print(1152,103))
}
const shots=[
 [0,open,'鹤起','close'],[2.53,station,'旧站','wide'],[5.86,oar,'入水','medium'],[8.84,windowGlass,'泪痕','close'],
 [12.29,crossing,'过桥','wide'],[15.03,city,'高楼','wide'],[18.38,night,'望星','wide'],[21.27,light,'莲灯','close'],
 [24.92,leave,'江南','medium'],[27.42,divide,'倒影','detail'],[29.04,finale,'合飞','wide']
];
MVTimeline.shots(shots.map(([start,draw,id,size])=>[start,(ctx,t,l,d)=>{
 c=ctx;c.lineCap='round';c.lineJoin='round';rect(0,0,1280,720,W);draw(t,l,d);
 if(!NO_DECOR)paper()
},{plate:id,focus:id,shotSize:size}]))
})();
