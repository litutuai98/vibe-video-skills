// 窗里窗外 | wash and drypoint in world coordinates, timing in seconds.
(() => {
const paper='#f5efdf', ash='#859389', ink='#1d2a2b', dark='#111d20', tea='#475c5b', red=PROJECT.sun, pale='#d9d8c7';
const {sin,cos,PI,abs,floor,min,max}=Math, E=ease, N=noise;
let g;
function push(x=0,y=0,s=1,r=0){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s)}
function pop(){g.restore()}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function path(d,f,c,w=1){const p=typeof d=='string'?new Path2D(d):d;if(f){g.fillStyle=f;g.fill(p)}if(c){g.lineWidth=w;g.strokeStyle=c;g.stroke(p)}}
function line(d,c=ink,w=1){path(d,null,c,w)}
function ln(x,y,u,v,c=ink,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function oval(x,y,rx,ry,c,r=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,r,0,PI*2);g.fill()}
function tint(x,y,u,v,...colors){let a=g.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a}
function smudge(x,y,rx,ry,c){
 push(x,y);g.scale(rx,ry);let a=g.createRadialGradient(0,0,0,0,0,1);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');rect(-1,-1,2,2,a);pop()
}
const layers=new Map();
function cached(key,w,h,fn,x=0,y=0){
 if(!layers.has(key)){
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   const orig=g;g=cv.getContext('2d');g.lineJoin=g.lineCap='round';fn();g=orig;layers.set(key,cv)
 }
 g.drawImage(layers.get(key),x,y)
}
function grain(){
 if(NO_DECOR)return;
 cached('fibers',1280,720,()=>{
  for(let j=0;j<55000;j++){
    let x=N(j+973)*1280,y=N(j+333)*720;
    rect(x,y,1+N(j+3344)*3,1.4,j%2?'#47392318':'#fff5d81e');
    if(j%20===0)ln(x,y,x+14*N(j+61)-2,y+6*N(j+71)-3,'#77694a18',.65)
  }
 })
}
// Dry brush with embedded gaps
function dry(x,y,u,v,width,color){
 push(x,y,1,Math.atan2(v-y,u-x));let l=Math.hypot(u-x,v-y);
 for(let j=0;j<25;j++){
  const yy=width*(N(j+81)-.5);
  ln(l*N(j+55)*.15,yy,l*(1-N(j)*.21),yy+N(j)*1.9,color,width*.045+.5)
 }
 pop()
}
function mountain(q,a,b,color,dx){
 cached('ridge'+q,1820,600,()=>{
  const high=x=>a-b*(.5+.22*sin(.009*x+q*23)+.18*cos(.017*x+q)+.065*sin(x*.041+q*3)+.044*cos(x*.097)+.025*N(x)-.1);
  for(let pass=0;pass<4;pass++){
   const p=new Path2D();p.moveTo(0,a);
   for(let x=0;x<=1820;x+=2)p.lineTo(x,high(x)+N(3*x+pass)*6-pass*1.5);
   p.lineTo(1820,a);p.closePath();
   path(p,tint(0,a-b,0,a,color+'8a',color+'3a',color+'00'));
  }
  for(let x=0;x<1820;x++){
   let y=high(x),h=(a-y)*N(x+941)*.8,w=h*.48;
   let p=new Path2D();p.moveTo(x,y);p.lineTo(x-w*.5,y+h*.25);p.lineTo(x-w*.6+N(x)*8,y+h*.56);p.lineTo(x-w,y+h);
   line(p,x%5===0?color+'20':color+'10',N(x)*3)
  }
  for(let j=0;j<2600;j++){let x=floor(N(j)*1820);oval(x,high(x)+N(j+14)*35,1.8*N(j+8),N(j+5)*4,color+'35',.36)}
 },dx,0)
}
function valley(t,move=0){
 mountain(1,383,356,'#889992',-move*.16);
 mountain(2,430,285,'#626f6c',-move*.38);
 mountain(3,485,254,'#2a4244',-move*.8);
 for(let i=0;i<8;i++)smudge(780+510*sin(i*12+t*.17),307+97*cos(i*9),475,48,paper+'bd')
}
function birds(t,x,y,num=5,col=dark){
 for(let j=0;j<num;j++){
  let xx=x-39*j,yy=y+32*sin(t+j*.77)+j*7,v=10*sin(7*t+j*1.35);
  push(xx,yy,1.05-j*.062,.09*sin(j));
  path('M-19 '+(-v)+' Q-6 -3 0 2 Q8 -5 17 '+(-v*.76)+' Q3 0 0 7 Q-6 0 -19 '+(-v),col);
  pop()
 }
}
function water(t,base,night=false){
 for(let j=0;j<240;j++){
  const y=base+N(j+38)*(720-base),x=N(j+675)*1420-70+10*sin(t+j);
  ln(x,y,x+N(j+9)*145,y+1,night?paper+'44':tea+'45',.55+N(j+64)*1.1)
 }
}
function branch(t,x,y,size=1){
 push(x,y,size,.009*sin(t*1.8));
 path('M30 -51 Q-111 45 -153 81 L-222 85 L-284 113 Q-300 107 -316 98 L-275 122 L-198 99 L-185 105 Q-215 130 -285 152 L-393 158 L-287 160 L-225 149 L-148 106 Q-42 58 43 22Z',ink);
 line('M-118 69 L-193 46 -298 49 -348 27 M-189 47 L-271 8 M-259 154 L-317 186 -354 189 M-173 110 L-163 144 -199 183',ink,3);
 for(let j=0;j<68;j++){
  let x=-120-215*N(j),y=[46,101,158,187][j%4]+(N(j+917)-.5)*22;
  if(j%4==1||j%4==3)ln(x,y,-208,y-10,ink+'64',1.3);
  push(x,y,.48+N(j+60)*.82,j);
  for(let i=0;i<5;i++){g.rotate(1.257);oval(0,3,3,4,j%3?red+'b0':red)}
  oval(0,0,1.5,1.5,paper);pop()
 }
 pop()
}
function petals(t){
 if(NO_DECOR)return;
 for(let i=0;i<18;i++){
  let y=(t*(43+i*2.8)+720*N(8*i))%760;
  let x=1300-N(i+58)*657-y*.46+65*sin(1.12*t+i);
  oval(x,y,2+N(i),5+N(i)*2,red+'a8',t*3+i);
 }
}
function town(t,late=false){
 const m=late?235-7*t:11*t;
 valley(t,m);
 const sun=late?paper:'#ce5944';
 smudge(874,159,129,129,sun+'62');oval(874,159,62,62,sun);
 push(0,0);
 for(let j=0;j<2;j++){
  for(let i=0;i<18;i++){
   let k=j*37+i,w=97+40*N(k+9),h=40+73*N(k),x=113*i-m*.6-j*69,y=437+j*51;
   push(x,y,1+.15*j);g.globalAlpha=.59+j*.36;
   rect(-w*.45,-h,w*.9,h,paper);
   rect(-w*.46,-h,w*.12,h,pale);
   rect(-w*.44,-h,w*.88,h,tint(0,-h,0,0,tea+'78',paper+'08',ash+'30'));
   for(let p=0;p<3;p++){
    rect((p-1)*w*.25-8,11-h,17,17,late&&k%4===0?red:tea);
    rect((p-1)*w*.25,11-h,1.5,17,pale)
   }
   rect(-9,-h*.38,18,h*.38,tea);
   push(0,-h);g.scale(w/100,1);
   path('M-60 -15 Q-34 -12 -19 -29 H15 Q35 -11 61 -15 L53 -6 Q23 0 -44 -4Z',ink);
   line('M-62 -17 Q-35 -15 -19 -31 H15 Q34 -15 61 -17',ink,2);
   for(let k=-25;k<=28;k+=3)ln(k,-20,k*1.44,-8,paper+'45',.7);
   pop();pop()
  }
 }
 pop();
 rect(0,488,1280,232,tint(0,488,0,720,ash+'9a',paper+'24',tea+'30'));
 water(t,489);
 if(!late){
   push(-m*1.45,0);
   path('M160 550 Q420 558 506 527 Q664 443 779 445 Q960 446 1108 548 H1420 V578 H1043 C984 427 621 424 562 578 L160 575Z',tea);
   line('M160 546 Q410 552 506 521 Q666 436 779 438 Q960 439 1108 541 H1420',ink,3);
   for(let i=0;i<18;i++){let x=514+i*34;let y=439+.0011*(x-778)**2;ln(x,y,x,y-22,ink,4);ln(x,y-18,x+34,421+.0011*(x+34-778)**2,ink,1.7)}
   pop()
 }
}
// She faces the platform (left). The red knot identifies her across the time jump.
function woman(t,x,y,s,turn,tear=0,city=false){
 if(NO_CHAR)return;
 push(x,y,s);
 path('M-81 305 L-69 158 Q-67 108 -21 90 L29 79 Q98 90 108 161 L128 305Z',city?ink:tea);
 path('M-63 129 L-21 87 L11 184 L42 88 L71 107 L23 203 L18 248 L-5 248 L-16 178Z',pale);
 path('M-20 44 L-18 91 L-4 136 L40 86 L31 29Z',paper,ink,1.7);
 push(0,57,1,turn);
 path('M-48 -61 C-40 -152 80 -125 86 -31 C93 28 134 43 145 112 Q96 76 40 89 L-34 37Z',ink);
 if(city) oval(78,-51,33,35,dark);
 path('M-54 -42 Q-65 -25 -59 -11 L-58 4 L-70 23 L-58 27 Q-56 56 -42 60 Q-20 65 16 38 Q38 38 42 5 Q50 -84 -54 -42Z',paper,ink,1.85);
 path('M-64 -14 C-84 -124 57 -143 73 -57 Q102 11 76 57 Q36 40 29 0 C2 -22 -30 -19 -35 -68 Q-38 -20 -64 -14Z',dark);
 for(let i=0;i<22;i++)line('M'+(-61+i*2)+' -48 Q-11 '+(-120+i*.75)+' 44 -67 Q89 -36 77 25',paper+'23',.65);
 path('M-56 -11 Q-41 -20 -27 -10 Q-44 -15 -56 -8',ink);
 if(tear>.1)line('M-55 2 Q-44 9 -31 2',ink,2.7);
 else {path('M-56 1 Q-48 -6 -32 2 Q-43 -1 -56 4',ink);oval(-49,3,3.6,5,ink);oval(-50,1,1,1,paper)}
 line('M-56 39 Q-49 38 -43 41',red,1.9);
 oval(21,32,3,5,red);
 if(tear>0){let yy=6+tear*49;ln(-47,5,-44,yy,'#77a0a689',2.2);oval(-44,yy,2.3,3.6,'#63949e');oval(-45,yy-1,1,1.4,'white')}
 pop();
 push(0,35);path('M-30 87 Q-6 111 41 72 L55 88 Q23 120 -24 110Z',red);
 let d=11*sin(t*3);
 path('M17 99 Q76 130 114 '+(105+d)+' T193 '+(133-d)+' Q159 '+(116-d)+' 124 '+(134+d)+' Q72 156 17 99Z',red);
 line('M26 102 Q74 138 131 '+(108+d),paper+'85',1.5);pop();
 if(city){
   path('M-116 164 L-34 135 L16 238 L-73 259Z',pale,ink,3);
   path('M-113 164 L-39 142 L-30 159 L-103 181Z',paper);
   path('M90 156 Q91 223 -36 221 L-35 194 Q55 191 43 152',tea,ink,1.7);
   oval(-43,208,21,10,paper,-.12);
 }else if(s<1){
  let r=E(t,4.7,6.41);push(-54,136,1,r*.935);
  line('M0 0 L-38 44 -65 81',ink,25);
  path('M-72 74 L-89 78 Q-103 96 -86 105 L-65 90Z',paper,ink,2);pop()
 }
 pop()
}
function man(x,y,s,r,wind){
 if(NO_CHAR)return;
 push(x,y,s);
 path('M-29 -133 L-31 -72 L-34 0 H-13 L0 -78 L12 0 H35 L29 -81 L25 -133Z',dark);
 path('M-37 -9 L-14 -8 L2 0 V3 H-39Z M9 -8 L33 -8 L49 0 V3 H9Z',ink);
 path('M-37 -105 L-36 -210 Q-37 -223 -13 -230 L11 -230 Q38 -228 31 -164 L40 -102Z',tea,ink,2);
 path('M-19 -211 L-29 -106 L-15 -102 L-7 -169 L-5 -211Z',ink+'97');
 push(0,-228,1,wind*.22);
 path('M-23 -36 L-13 6 L7 12 L26 7 L30 -17 L36 -20 L24 -45Z',paper,dark,2);
 path('M-18 6 Q-54 -33 -24 -52 Q-8 -66 25 -58 L18 -54 L35 -53 Q40 -33 17 -34 L12 -17 L6 -26 L-1 -9Z',dark);
 oval(23,-24,2.5,2,ink);pop();
 push(18,-202);g.rotate(-r*1.34);
 path('M-11 -6 Q-4 36 19 77 L42 66 Q13 31 16 -3Z',tea,ink,2);
 path('M19 76 L28 88 L45 97 Q55 95 50 87 L44 77 L52 76 L34 69Z',paper,ink,1.8);
 pop();pop()
}
function platform(t,last){
 const a=last?0:168*E(t,6.69,9),zoom=last?1.08:1+E(t,2.5,5.9)*.16+E(t,5.86,8.8)*.59;
 push(733,345,zoom);g.translate(-733,-345);
 valley(t,65);
 if(!last){
   rect(0,156,1300,334,tea);rect(0,169,1300,8,ink);rect(0,428,1300,6,pale);rect(0,461,1300,34,ink);
   for(let i=-2;i<=2;i++){
     const x=826+a+358*i;
     rect(x-160,199,320,216,dark);
     rect(x-151,207,302,200,tint(0,201,0,390,ash,paper,pale));
     push();g.beginPath();g.rect(x-151,207,302,200);g.clip();
     if(!i)woman(t,x+12,246,.54,-.025-.14*E(t,6,8));
     for(let k=0;k<3;k++)ln(x-154+k*51,405,x+37+k*51,205,paper+'58',11+k*3);
     pop();rect(x-160,402,320,7,ink);
     dry(x-172,169,x-172,457,5,ink+'6c')
   }
   dry(0,156,1280,156,9,ink)
 }else {
   birds(t,435+(t-27)*139,211);
   for(let i=0;i<2;i++)dry(0,440+40*i,1354,440+40*i,4,ink)
 }
 rect(0,501,1280,230,pale);dry(0,504,1401,504,16,ink);
 for(let i=0;i<57;i++)ln(i*23,507,i*38-550,720,ash+'73',1.1);
 for(let i=0;i<6;i++)ln(0,540+i*i*8,1280,540+i*i*8,ash+'96',1.4);
 path('M0 0 H1280 V86 L0 75Z',ink);
 for(let i=0;i<7;i++){let x=i*213;ln(x,81,x-91,5,tea,5);ln(x,81,x+96,5,tea,5)}
 for(let x of [412,1126]){
   rect(x,70,24,479,ink);rect(x+5,70,5,478,ash);rect(x-9,493,44,62,dark);
   ln(x,195,x-134,80,ink,12);ln(x+19,177,x+125,79,ink,12)
 }
 ln(548,76,548,114,dark,9);oval(548,157,53,53,ink);oval(548,157,46,46,paper);
 push(548,157);for(let i=0;i<12;i++){g.rotate(PI/6);ln(0,-44,0,-36,ink,2.4)}
 ln(0,0,-19,17,ink,5);ln(0,0,17,-30,ink,3);
 g.rotate(t*PI/30);ln(0,0,0,-39,red,1.6);pop();
 oval(631,562,106,6,ink+'3d');
 man(612,559,1.08,last?1-E(t,27.3,28.99):E(t,3,5.6),last?1:E(t,6.2,8.5));
 pop()
}
function glass(t){
 valley(t,t*11);
 const x=743+75*E(t,8.8,12.1);
 push(x,0);
 rect(-409,0,889,720,tint(0,0,130,600,tea+'92',paper+'d0',ash+'c0'));
 push();g.beginPath();g.rect(-362,57,799,585);g.clip();
 woman(t,0,213,2.72,-.02-.23*E(t,9,11.77),E(t,10,11.98));
 for(let j=0;j<4;j++)ln(-395+j*93,680,164+j*93,0,paper+'44',19+j*5);
 for(let j=0;j<56;j++){
   let dx=N(j)*811-402,dy=(N(j+198)*850+t*(10+32*N(j+31)))%810-43;
   ln(dx,dy-38,dx,dy,'#54818454',1.7);oval(dx,dy,3,5,ink+'54');oval(dx-1,dy-2,1.4,2,paper)
 }
 pop();rect(-389,0,36,720,ink);rect(421,0,36,720,ink);
 rect(-389,0,872,59,ink);rect(-389,639,872,81,ink);
 pop()
}
function engine(t,x,y,s){
 push(x,y,s);
 for(let j=0;j<6;j++){
   let a=-216-j*321;
   rect(a,-125,309,124,tea);dry(a-5,-125,a+318,-125,13,dark);
   rect(a,-25,309,4,pale);
   for(let i=0;i<7;i++)rect(a+15+41*i,-95,33,38,pale);
   for(let i=0;i<2;i++)oval(a+45+i*220,2,20,20,dark)
 }
 rect(106,-141,102,141,ink);rect(133,-114,54,46,pale);rect(94,-152,128,14,dark);
 rect(206,-99,236,96,ink);rect(218,-87,215,8,tea);
 for(let i=0;i<4;i++)ln(241+55*i,-99,241+55*i,-20,ash,3);
 path('M357 -95 L353 -132 L341 -150 H404 L389 -132 L385 -95Z',dark);
 oval(293,-107,25,20,dark);rect(96,-22,363,22,dark);oval(443,-85,12,12,red);
 for(let j=0;j<4;j++){
  push(173+j*69,-7,1,t*8);
  oval(0,0,33,33,dark);oval(0,0,28,28,ash);oval(0,0,24,24,ink);
  for(let i=0;i<5;i++){g.rotate(PI*.2);ln(0,-24,0,24,pale,1.9)}
  pop()
 }
 ln(173-16*sin(t*8),-7+16*cos(t*8),380-16*sin(t*8),-7+16*cos(t*8),red,7);
 for(let i=0;i<53;i++){
   let u=(i/53+t*.42)%1;
   const dx=368-u*633,dy=-151-193*Math.sqrt(u)+sin(13*u)*12;
   smudge(dx,dy,30+u*146,25+u*68,ink+Math.round(111*(1-u)+15).toString(16).padStart(2,'0'))
 }
 pop()
}
function viaduct(t){
 const m=(t-12)*100;
 valley(t,m);
 for(let i=-1;i<9;i++){
   push(i*231-m+130,498);path('M-116 220 V0 H116 V220 H92 V137 C92 17 -92 17 -92 137 V220Z',tea);pop()
 }
 engine(t,113+m*2.8,476,.82);
 dry(-150,498,1490,498,23,ink);birds(t,800+(t-12)*91,83,4)
}
function skyline(t,night=false){
 const m=60*(t-15);
 rect(0,0,1280,720,night?tint(0,0,0,747,dark,'#243d44',tea,ash):tint(0,0,0,620,pale,paper,ash));
 for(let l=0;l<3;l++){
  for(let i=0;i<24;i++){
    let a=l*41+i,h=120+N(a+30)*314,y=(night?855:611)+89*l-h*.77,x=88*i-m*(l+1)*.35,w=36+N(a)*74;
    if(x>1280||x+w<0)continue;
    rect(x,y,w,720,tint(0,y,0,720,[ash,tea,ink][l]+(night?'f1':'be'),night?dark:pale));
    rect(x,y,w*.14,720,dark+'39');
    if(i%3===1){ln(x+w/2,y,x+w/2,y-71,tea,2);rect(x+14,y-25,w-26,25,tea)}
    for(let k=0;k<6;k++)for(let j=1;j<20;j++){
      if(N(k*21+j+i*9)>.61)rect(x+w*(k+.4)/6,y+19*j,6,8,night&&k%3?paper+'c8':paper+'85')
    }
  }
 }
}
function office(t){
 skyline(t);
 for(let x of [346,668,1028,1284]){rect(x-7,0,19,720,ink);rect(x+3,0,3,720,ash)}
 rect(343,454,940,9,tea);rect(343,469,940,4,tea);
 for(let i=0;i<3;i++)ln(649+123*i,0,323+123*i,583,paper+'67',31);
 const x=970-90*E(t,15,18);
 woman(t,x,225+4*sin(t*3),1.92,-.2+.36*E(t,16.4,18.18),0,true);
 rect(0,649,1300,71,ink);
 path('M516 646 L462 511 L632 506 L685 646 H731 V653 H531Z',tea,ink,3);
 oval(576,579,10,11,pale);
 for(let i=0;i<3;i++){rect(1084,627-i*19,170,17,pale);rect(1084,627-i*19,176,5,tea)}
}
function stars(t){
 skyline(t,true);let v=E(t,18.38,21.17);
 smudge(839,227,240,240,paper+'65');oval(839,227,101,101,paper);
 for(let i=0;i<157;i++){
  const x=307+N(i+623)*976,y=N(i+34)*489,k=(.55+.45*sin(4*t+i*21));
  if(Math.hypot(x-839,y-227)<106)continue;
  oval(x,y,1+2*k,1+2*k,paper);
  if(i%8===0){smudge(x,y,32,32,paper+'6a');ln(x,y-12*k,x,y+12*k,paper,1.3);ln(x-11*k,y,x+11*k,y,paper,1.3)}
 }
 let x=1020-492*v,y=90+251*v;
 ln(x,y,x+133,y-66,tint(x,y,x+133,y-66,paper,paper+'00'),2);
 oval(x,y,5,5,red);birds(t,400+430*v,323,5,ink);
}
function river(t,near){
 if(near){
  rect(0,0,1280,720,tint(0,0,0,720,ash,paper,pale));
  smudge(1030,282,189,118,red+'5f');water(t,0)
 }else {
  town(t,true);
  path('M0 720 L0 561 Q422 520 706 604 L784 649 L964 720Z',ink);
  man(596,573,.92,1-E(t,22.1,24.4),E(t,21.4,23.2));
  for(let i=0;i<64;i++){const x=330+i*6;ln(x,599,x+12*N(i),577-N(i)*67,ink,1.5)}
 }
 const q=E(t,21.6,27.42);
 push(near?553+231*(t-24.88):723+312*q,near?401-69*sin(t*2.1):577-43*q+7*sin(t*4),near?1.35-.48*q:.47,.055*sin(t*4));
 for(let i=0;i<5;i++){
   const a=24+i*10+10*sin(i+t*3);
   oval(i*-21,a,126+i*11,1.3,ink+'61')
 }
 path('M-146 -75 L-110 -8 L88 5 L141 -74 L-21 -35Z',red,ink,1.5);
 path('M-77 -14 L-8 -139 L60 -17Z',paper,ink,3);
 path('M-8 -139 L-12 -27 L62 -18Z',pale,ink,2);
 path('M-146 -75 L-103 21 L78 21 L141 -74 L-19 -22Z',red,ink,2);
 line('M-146 -75 L15 0 L141 -74',paper,2);pop()
}
function lettering(t,night,last){
 if(NO_LYRICS||flags.has('nosub'))return;
 let cue=PROJECT.cues.find(([a,b])=>t>=a&&t<b);
 const title=t<2.5,ft=title?PROJECT.title:cue?.[2].map(w=>w[1]).join('');
 if(!ft&&!last)return;
 const color=night?paper:ink;
 push();g.textAlign='center';g.textBaseline='middle';
 const x=145,l=ft?.length||0;
 const fs=title?97:l<=4?87:min(57,536/l),gap=fs*1.12;
 const top=title?138:l<=4?157:100;
 if(ft){
   g.font='bold '+fs+'px "Xingkai SC","Kaiti SC","Songti SC",serif';
   let word=cue?.[2].findIndex((w,i)=>w[0]<=t&&(cue[2][i+1]?.[0]??cue[1])>t);
   let start=cue?.[2].slice(0,word).map(p=>p[1]).join('').length??-1;
   let end=start+(cue?.[2][word]?.[1]?.length||0);
   for(let i=0;i<l;i++){
     g.globalAlpha=title?(.37+.63*E(t,.05*i,.44+.13*i)):1;
     g.fillStyle=i>=start&&i<end?(night?'#f47659':red):color;
     g.fillText(ft[i],x+3*sin(i),top+i*gap)
   }
   SubtitleBus.push({x:x-fs*.6,y:top-fs*.57,w:fs*1.2,h:gap*l,kind:'lyric'})
 }
 if(title||last){
   g.globalAlpha=title?E(t,.83,1.09):E(t,29.6,30.02);
   push(x,title?562:441,1,-.053);rect(-25,-25,50,50,red);g.strokeStyle=paper;g.lineWidth=1.5;g.strokeRect(-21,-21,42,42);
   g.font='bold 36px "Xingkai SC","Kaiti SC",serif';g.fillStyle=paper;g.fillText(PROJECT.seal,1,1);pop()
 }
 pop()
}
function render(index){
 return (ctx,t,lt,d)=>{
   g=ctx;g.lineCap=g.lineJoin='round';rect(0,0,1280,720,paper);
   switch(index){
    case 0:town(t);birds(t,603+t*162,149);branch(t,1308,-40,1.23);break;
    case 1:case 2:platform(t,false);break;
    case 3:glass(t);break;
    case 4:viaduct(t);break;
    case 5:office(t);break;
    case 6:stars(t);break;
    case 7:case 8:river(t,index===8);branch(t,1337,-45,.97);break;
    default:platform(t,true);branch(t,1340,5,1.02);
   }
   if([0,1,2,7,8,9].includes(index))petals(t);
   const night=index===6,p=night?dark:paper;
   rect(0,0,446,720,tint(0,0,446,0,p,p+'fa',p+'ef',p+'80',p+'00'));
   if(index===4||index===5){
    const u=index===4?E(lt,d-.55,d):1-E(lt,0,.5);
    g.globalAlpha=u;rect(0,0,1280,720,paper);g.globalAlpha=1;
   }
   lettering(t,night,index===9);grain()
 }
}
const shots=[
 [0,'water town','sun','wide'],[2.53,'station','wave','medium'],[5.86,'window','palms','close'],
 [8.71,'glass','tear','close'],[12.19,'viaduct','train','wide'],[14.94,'office','scarf','medium'],
 [18.38,'roof','star','wide'],[21.24,'shore','release','wide'],[24.92,'river','paper boat','close'],[27.42,'platform','empty','wide']
];
MVTimeline.shots(shots.map(([t,plate,focus,shotSize],i)=>[t,render(i),{plate,focus,shotSize}]));
})();
