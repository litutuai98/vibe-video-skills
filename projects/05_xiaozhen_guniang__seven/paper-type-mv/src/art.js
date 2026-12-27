(()=>{
const ink='#162936',cream='#F8EBD0',red='#D9432C',peach='#F9B987',gold='#F3B83F',sea='#38868B',blue='#93BBBA',paper='#E9DAB9';
const {sin,cos,PI}=Math, tau=2*PI;
let c;
function group(x,y,r,s,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()}
function rect(x,y,w,h,a){c.fillStyle=a;c.fillRect(x,y,w,h)}
function disk(x,y,r,a,ry=r){c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);c.fillStyle=a;c.fill()}
function path(d,a,sw=0){let p=new Path2D(d);if(sw){c.strokeStyle=a;c.lineWidth=sw;c.stroke(p)}else{c.fillStyle=a;c.fill(p)}}
function line(x,y,X,Y,a,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=a;c.lineWidth=w;c.stroke()}
function txt(str,x,y,s,a,font='bold '+s+'px "DIN Alternate",monospace'){c.font=font;c.fillStyle=a;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y)}
function strip(x,y,w,h,a,seed,shadow=true){
 c.save();c.translate(x,y);if(shadow){c.shadowColor='#140E0947';c.shadowBlur=10;c.shadowOffsetY=8;c.shadowOffsetX=3}
 c.beginPath();for(let j=0;j<4;j++){
 let n=Math.ceil((j%2?h:w)/4);for(let k=0;k<n;k++){let p=k/n,d=3*noise(seed+k+j*144)+3*noise(seed+Math.floor(k/4)+j*33);
 c.lineTo([w*p,w-d,w*(1-p),d][j],[d,h*p,h-d,h*(1-p)][j])}}
 c.closePath();c.fillStyle=a;c.fill();c.restore()
}
function star(x,y,r,t,a){group(x,y,t,r,()=>path('M0 -1 Q.08 -.08 .8 0 Q.08 .08 0 1 Q-.08 .08 -.8 0 Q-.08 -.08 0 -1',a))}
function flower(x,y,r,t,p){
 group(x,y,.24*t,r,()=>{
 for(let j=0;j<2;j++)for(let i=0;i<9;i++){let o=.15+.85*ease(p,.014*i+.18*j,.62+.17*j+.014*i);
 group(0,0,i*tau/9+.31*j+.27*(1-o),o*(1-.32*j),()=>{
 path('M0 0 C-11 -9 -52 -71 -24 -91 Q-10 -108 4 -95 Q35 -99 32 -70 Q30 -35 0 0',j?cream:gold);
 line(0,-12,3,-71,j?peach:red,1.7)})}
 disk(0,0,24,red);for(let i=0;i<13;i++)disk(cos(i)*17,sin(i)*17,2.8,ink);
 })
}
function profile(t,happy=false,end=false){
 if(NO_CHAR)return;
 group(0,0,0,1,()=>{
 if(end){c.translate(560,0);c.scale(-1,1)}
 // A cut-paper profile, lifted curls and a pinned chrysanthemum.
 let f=sin(t*4)*12;
 path('M40 555 Q156 439 156 339 Q55 219 155 114 C226 31 405 49 440 184 C422 299 319 391 366 543Z',ink);
 for(let i=0;i<5;i++)path('M194 '+(153+30*i)+' C110 '+(190+35*i)+' 145 '+(317+12*i)+' '+(-39+i*8)+' '+(271+40*i+f*sin(t+i))+' Q110 '+(421+32*i)+' 240 '+(270+30*i),ink);
 path('M309 146 Q431 146 422 226 Q418 238 456 282 Q459 292 432 296 L429 311 L416 319 Q434 324 421 337 Q418 369 398 367 L337 358 Q312 413 357 475 L188 467 Q268 398 249 284Z',cream);
 path('M250 309 Q251 386 320 357 L340 358 L330 390 L257 421 Z',peach);
 path('M126 279 Q89 110 255 70 Q370 34 436 148 Q341 118 283 248 L257 281 L232 314 Z',ink);
 disk(265,264,20,peach,29);disk(259,298,11,gold);
 path('M347 211 Q366 192 401 210 Q376 203 347 217Z',ink);
 let blink=happy?1:ease(t,.82,1.02)-ease(t,1.06,1.26);
 path('M354 233 Q374 '+(246+blink*6)+' 401 229 Q386 '+(241+blink*15)+' 354 233',ink);
 if(blink<.98)disk(387,235,6,ink,9*(1-blink));
 path(happy?'M385 306 Q404 321 431 310 Q407 341 385 306':'M398 318 Q412 312 432 311 L423 327Z',red);
 path('M-20 603 Q38 458 225 404 L333 432 Q429 442 517 598Z',red);
 path('M206 402 L265 382 L340 430 L302 476 Z',cream);
 path('M337 429 Q387 416 420 450 L363 498Z',ink);
 for(let i=0;i<6;i++)line(47+32*i,572,140+29*i,476,'#7B2326',3);
 flower(338,455,.66,t,happy?1:ease(t,.3,1.6));
 })
}
function hills(t){
 rect(-50,-50,700,700,blue); disk(391,169-t*18,115,red);
 for(let i=0;i<3;i++){
 c.beginPath();c.moveTo(-50,590);for(let j=-50;j<660;j+=5)c.lineTo(j,248+57*i+29*sin(j*.012+i+t*.2*(i+1))+12*sin(.032*j+i*3+t*.6));
 c.lineTo(650,610);c.fillStyle=[cream,sea,ink][i];c.fill()}
}
function wheel(x,y,r,t){group(x,y,t,r,()=>{disk(0,0,1,ink);disk(0,0,.83,cream);disk(0,0,.74,red);
for(let i=0;i<8;i++)line(0,0,.81*cos(i*PI/4),.81*sin(i*PI/4),ink,.095);disk(0,0,.21,ink)})}
function engine(t){
 hills(t);rect(0,430,560,155,cream);for(let i=0;i<9;i++)disk(70*i+11,544,29,sea,86);rect(0,418,560,18,ink);
 let x=140+175*t;
 for(let i=0;i<38;i++){let p=((i+t*15)%38)/38;disk(x-46-470*p,267-161*Math.sqrt(p)-15*sin(p*18),18+47*p,cream)}
 group(x,305,0,1,()=>{
 for(let i=1;i<5;i++){let a=25-187*i-174;rect(a,-17,180,105,ink);rect(a,45,180,7,red);for(let j=0;j<4;j++)rect(a+11+42*j,1,32,30,gold);[25,155].forEach(b=>wheel(a+b,94,19,t*8))}
 rect(-209,15,210,71,ink);rect(-198,-44,80,115,red);rect(-212,-53,106,14,ink);rect(-185,-29,53,35,gold);rect(-59,-34,26,54,ink);rect(-69,-41,46,16,ink);
 rect(-118,6,110,11,red);rect(-117,43,115,6,gold);[0,1,2].forEach(j=>wheel(-165+j*62,82,31,t*6));
 line(-165+16*cos(t*6),82+16*sin(t*6),-41+16*cos(t*6),82+16*sin(t*6),cream,6);
 })
}
function city(t){
 rect(-20,-20,640,640,sea);disk(215,182-36*t,137,gold);
 for(let j=0;j<3;j++)for(let i=-2;i<8;i++){
 let x=i*(114+j*32)-t*(6+j*13),y=169+220*noise(i+j*35)+j*55;
 rect(x,y,112+j*32,500,[blue,'#245565',ink][j]);rect(x+27,y-16,57,16,ink);line(x+44,y,x+44,y-84,ink,4);
 for(let k=0;k<35;k++){let s=noise(i*93+j*599+k);rect(x+9+k%5*(21+j*4),y+17+Math.floor(k/5)*32,13+j*3,16,s<t*.46&&s>.13?cream:'#183544')}
 }
}
function dial(t,clock){
 rect(-20,-20,630,630,clock?red:sea);
 if(clock){
 for(let i=0;i<13;i++)line(0,400+i*31,560,8+i*31,'#992E29',6);
 rect(250,-20,60,181,ink);disk(280,295,234,ink);disk(280,295,211,cream);
 for(let i=0;i<60;i++)group(280,295,tau*i/60,1,()=>rect(-3,-201,6,i%5?12:28,ink));
 for(let i=0;i<12;i++)txt(String(i||12),280+147*sin(tau*i/12),295-147*cos(tau*i/12),36,ink);
 group(280,295,2-.55*t,1,()=>rect(-9,-102,18,123,ink));group(280,295,3-5.3*t,1,()=>rect(-6,-171,12,202,ink));disk(280,295,18,red)
 }else{
 for(let i=0;i<7;i++)group(280,275,t*.13,1,()=>{c.beginPath();c.arc(0,0,190+i*33+25*sin(t*6),.15,5.8);c.strokeStyle=gold;c.lineWidth=5;c.stroke()});
 line(384,195,528,2,ink,8);rect(39,163,485,294,ink);rect(53,176,456,264,peach);rect(77,199,408,69,ink);
 for(let i=0;i<48;i++)rect(90+i*8,207,2,i%5?10:28,cream);rect(130+285*ease(t,0,1.8),204,6,58,red);
 for(let i=0;i<14;i++)rect(81,285+i*10,252,5,ink);
 [332,389].forEach(y=>{disk(418,y-9,29,ink);disk(418,y-9,21,cream);group(418,y-9,t*3,1,()=>rect(0,-22,5,22,red))})
 }
}
function still(t,pic){
 rect(-120,-120,850,850,gold);
 switch(pic){
 case 'clock':dial(t,true);break;
 case 'radio':dial(t,false);break;
 case 'engine':engine(t);break;
 case 'platform':
 hills(t);rect(-20,415,630,230,ink);
 for(let i=-1;i<5;i++){let x=402-425*t+i*250;rect(x,214,248,198,red);rect(x,186,248,28,ink);rect(x,349,248,11,cream);for(let j=0;j<3;j++){rect(x+12+j*79,236,65,89,ink);rect(x+17+j*79,240,55,66,cream)}}
 rect(0,0,560,46,ink);rect(63,18,34,446,ink);line(82,169,236,26,ink,16);line(190,0,190,101,ink,8);
 disk(190,111,46,cream);rect(109,106,162,18,ink);path('M124 111 L153 58 H226 L253 111Z',ink);rect(0,478,580,9,gold);
 for(let j=0;j<16;j++)line(0,499+20*j,560,392+20*j,sea,3);
 break;
 case 'city':city(t);break;
 case 'star':case 'bloom':
 rect(-50,-50,660,660,ink);
 for(let i=0;i<135;i++){let x=(noise(i)*651+20*t)%620,y=noise(i+711)*580;star(x,y,(4+3*sin(2*t+i))*(i%9?1:2.4),.18*t,i%3?cream:gold)}
 if(pic==='star'){let k=ease(t,.32,.92);star(278,233,48+127*k,.6*t,gold);star(278,233,31+91*k,.6*t+.6,cream);
 for(let i=0;i<13;i++){let h=noise(i+91)*118;rect(48*i,522-h,48,171,sea);for(let j=0;j<6;j++)rect(48*i+8+(j%2)*19,531-h+Math.floor(j/2)*21,10,11,noise(i*11+j)<t*.5?gold:ink)}}
 else {path('M230 596 Q190 379 290 255',sea,15);path('M221 507 Q35 523 55 368 Q211 397 221 507 M239 457 Q337 352 456 396 Q348 503 239 457',sea);flower(282,244,2.1,t,ease(t,0,2.34))}
 break;
 case 'track':hills(t);path('M280 249 L620 570 H-30Z',ink);for(let i=0;i<20;i++){let u=((i+t*6)%20/20)**3;rect(277-305*u,249+315*u,6+610*u,5+8*u,sea)}
 line(280,250,99,570,cream,10);line(280,250,481,570,cream,10);
 for(let i=0;i<6;i++){let k=(((i+t*1.2)%6)/6)**2;rect(281-426*k,251-215*k,12*k,466*k,ink);rect(281-485*k,247-180*k,130*k,14*k,ink)}
 break;
 case 'iris':
 rect(-30,-30,650,650,ink);
 group(280,277,t*.68,1,()=>{for(let i=0;i<10;i++)group(0,0,i*tau/10,1,()=>{path('M-145 -260 H145 L63 -77 L-62 -67Z',i%2?sea:blue);line(-145,-260,-62,-67,ink,5)});
 disk(0,0,207-184*ease(t,0,1.35),ink);disk(0,0,193-190*ease(t,0,1.35),red);disk(37*(1-ease(t,0,1)),0,95*(1-ease(t,0,1.25)),cream)});
 break;
 case 'tear':case 'glass':
 let z=pic==='glass'?1.26:3.46;
 group(285-378*z,209-234*z,0,z,()=>profile(.18+t*.24));
 if(pic==='tear'){let y=249+258*ease(t,.02,1.1);path('M260 '+(y-51)+' q-52 84 0 79 q46 -2 0 -79',sea);disk(249,y+8,6,cream)}
 else{for(let i=0;i<19;i++){let x=noise(i)*560,y=(noise(i+34)*700+t*135)%700-54;line(x,y,x-11,y+65,'#A6DAEACC',4)}
 group(810-470*t,0,.35,1,()=>{rect(-50,-130,94,970,'#ffffff60');rect(75,-140,16,970,'#FFFFFF80')});rect(0,0,560,41,ink);rect(0,529,560,50,ink)}
 break;
 case 'torn':
 let offset=97*ease(t,0,2);
 for(let i=0;i<2;i++){c.save();c.translate(i?offset:-offset,(i?-.28:.28)*offset);c.beginPath();c.moveTo(i?646:-91,-83);
 for(let y=-66;y<680;y+=5)c.lineTo(233+y*.15+noise(y)*17,y);c.lineTo(i?646:-91,682);c.closePath();c.clip();rect(-150,-150,900,900,blue);profile(t);c.restore()}
 break;
 default:
 rect(-20,-20,660,660,pic==='back'?sea:pic==='smile'?peach:gold);
 disk(316,245-18*t,226,pic==='back'?gold:pic==='smile'?gold:peach);
 profile(t,pic==='smile',pic==='back');break;
 }
}
let grain,halftone;
function texture(){
 if(grain)return;
 grain=document.createElement('canvas');grain.width=1280;grain.height=720;
 let g=grain.getContext('2d'),a=g.createImageData(1280,720);
 for(let i=0;i<a.data.length;i+=4){let n=noise(i)*255;a.data[i]=a.data[i+1]=a.data[i+2]=n;a.data[i+3]=28}
 g.putImageData(a,0,0);
 for(let i=0;i<1200;i++){g.fillStyle=i%2?'#fffbe535':'#39241c22';g.fillRect(noise(i)*1280,noise(i+9000)*720,3+noise(i)*11,1)}
 halftone=document.createElement('canvas');halftone.width=halftone.height=600;
 let d=halftone.getContext('2d');d.fillStyle='#10202846';
 for(let y=0;y<600;y+=4)for(let x=0;x<600;x+=4)d.fillRect(x+y%8/2,y,1.55,1.55)
}
function photograph(t,d,pic,i,x){
 let q=1-ease(t,0,.31),u=ease(t,d-.18,d),dir=x<640?-1:1;
 group(x+dir*44*q,353+64*q-22*u,(.041+.034*q-.026*t+.05*u)*dir,1,()=>{
 strip(-308,-307,616,632,cream,300+i);
 c.save();c.translate(-280,-284);c.beginPath();c.rect(0,0,560,560);c.clip();
 let z=1.02+.078*(t/d);
 group(280,280,0,z,()=>{c.translate(-280,-280);still(t,pic)});
 if(!NO_DECOR)c.drawImage(halftone,0,0);c.restore();
 rect(-280,292,27,8,red);rect(-247,292,27,8,gold);rect(-214,292,27,8,sea);rect(-180,292,27,8,ink);
 for(let k=0;k<35;k++)rect(142+k*4,286,noise(k)*3,21,ink);
 group(-88,-301,.07,1,()=>strip(-59,-23,196,47,'#E4C686BF',900,false))
 })
}
function lettering(word,ix,t,x,stamp,d,bg){
 if(NO_LYRICS)return;
 let start=0;if(ix===9&&t>=.8){word="星星";start=.8}
 let size=word.length===2?247:218,y0=word.length===2?354:348;
 let palette=bg===ink?[red,cream,sea,cream]:[ink,red,cream,ink];
 for(let j=0;j<word.length;j++){
 let p=ease(t-start,j*.064,j*.064+.218),q=1-p;
 if(!ix)q*=.049;
 let col=(word.length===3&&j===2)?.55:j%2;
 let x1=x+(col-.5)*size*1.11+q*74,
 y=y0+(word.length===2?(j-.5)*88:(Math.floor(j/2)-.5)*size*1.10+(j%2?9:-6))-412*q;
 let color=palette[(ix+j)%4];
 if(color===bg)color=ink;
 group(x1,y,(j%2?.046:-.056)+q*.25+.022*sin(2*t+j),1+.04*sin(5*p)*p,()=>{
 strip(-size*.55,-size*.555,size*1.10,size*1.11,color,ix*17+j);
 let f='900 '+Math.round(size*.90)+'px "Songti SC",serif';
 let m=(c.font=f,c.textBaseline='alphabetic',c.measureText(word[j]));
 let cy=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
 c.textAlign='center';c.fillStyle=color===cream?ink:cream;c.fillText(word[j],0,cy);
 });
 if(p>.05)SubtitleBus.push({kind:'paper',x:x1-size*.55,y:y-size*.56,w:size*1.1,h:size*1.12});
 }
 let fg=bg===ink?cream:ink;
 rect(x-247,67,498,2,fg);rect(x-247,637,498,2,fg);
 txt('Nº  '+String(ix+1).padStart(2,'0'),x-199,43,24,fg);txt('35 MM',x+195,43,23,fg);
 for(let i=0;i<15;i++)rect(x-242+33*i,660,22,11,i===ix?red:fg);
 rect(x-242,683,485*segment(t,0,d),3,fg);
 group(x+(word.length===3?177:0),word.length===3?511:word.length===2?559:613,-.09,1,()=>{
 let a=bg===ink?gold:ink;
 strip(-63,-22,126,44,a,235,false);
 txt(stamp,0,1,23,a===ink?cream:ink,'bold 23px monospace')
 });
}
function draw(i){
 return (ctx,abs,t,d)=>{
 c=ctx;texture();let [,,word,number,pic]=PROJECT.cards[i],left=[1,3,4,7,9,11,14].includes(i);
 let bg=[paper,ink,paper,red,paper,ink,paper,ink,red,paper,ink,paper,red,paper,ink][i];
 rect(0,0,1280,720,bg);
 let x=left?350:930,tx=left?966:314;
 group(x,367,.17*(left?-1:1),1,()=>{strip(-323,-420,659,849,bg===red?gold:bg===ink?red:sea,78,false);
 for(let j=0;j<42;j++)line(-295,-405+j*20,303,-405+j*20,'#FBF8D42B',2)});
 photograph(t,d,pic,i,x);
 lettering(word,i,t,tx,number,d,bg);
 if(i<14&&t>d-.19){
   // A rotating page corner catches the light, then cuts to the next spread.
   let f=ease(t,d-.19,d);
   group(left?0:1280,720,0,1,()=>{
     if(left)c.scale(-1,1);
     c.shadowColor='#14212569';c.shadowBlur=22;
     path('M0 0 L'+(-278*f)+' 0 L0 '+(-323*f)+'Z',cream);
     path('M0 0 L'+(-265*f)+' 0 L0 '+(-292*f)+'Z',i%2?sea:gold)
   })
 }
 if(!NO_DECOR)c.drawImage(grain,0,0);
 }
}
MVTimeline.shots(PROJECT.cards.map(([start,,title,label,pic],i)=>[start,draw(i),{plate:pic,focus:title,shotSize:['tear','glass','clock','iris'].includes(pic)?'close':'wide'}]))
})();
