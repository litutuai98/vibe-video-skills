// The scrubber travels through the apps. Positions use seconds on one shared transport.
(()=>{
const D=DESKTOP_WORLD,O=OSChrome,F=DesktopFX,M=PixelMascot,{lerp:L,seg:S,hash:H,rect:R,label:T,clamp:K}=D;
const W=1280,V=720,A='#ffc469',C='#fff1d5',B='#211f29',U='#c95135',pi=Math.PI;
const E=(t,a,b)=>D.ease(S(t,a,b)),P=(t,lag=0)=>Math.exp(-(((t-.03-lag)*1.5%1+1)%1)*5);
function save(c,fn){c.save();fn();c.restore()}
function stroke(c,xy,col,w=2){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.stroke()}
function poly(c,xy,col){c.beginPath();for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.closePath();c.fillStyle=col;c.fill()}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()}
function band(t,i=0){let q=K(t*25,0,BANDS.length-2),a=q|0;return L(BANDS[a][i],BANDS[a+1][i],q-a)/100}
function spect(c,t,x,y,w,h,n=48){return O.drawSpectrum(c,x,y,w,h,{t,levels:Array.from({length:n},(_,i)=>.07+.93*band(t-Math.abs(i-n/2)*.013,i%9)),gap:w/n*.25,step:5})}
function bg(c,t,theme='midnight_glow'){F.drawDesktopWallpaper(c,W,V,t,{theme,camX:t*38});}
function desk(c,t,app,active=0,theme='midnight_glow',dock=true){
 bg(c,t,theme);O.drawMenuBar(c,{app,time:D.storyClock(t).text24,date:false});
 if(dock) O.drawDock(c,{t,y:647,scale:.84,active,bounceIdx:active,bounceK:(t*1.5)%1});
}
function guide(c,t,x,y,w,progress=t/PROJECT.duration){
 R(c,x,y,w,5,3,'#ffffff45');R(c,x,y,w*progress,5,3,A);
 let cx=x+w*progress;dot(c,cx,y+2,7+2*P(t),A);dot(c,cx,y+2,3,C);return cx;
}
function mark(c,x,y,s,pause=false){
 dot(c,x,y,s,'#261d22d9');dot(c,x,y,s-4,A);
 if(pause){for(let k of [-1,1])R(c,x+s*(k*.21-.1),y-s*.4,s*.2,s*.8,1,B)}
 else poly(c,[x-s*.26,y-s*.48,x+s*.48,y,x-s*.26,y+s*.48],B);
}
function words(c,t,x,y,w=1080,sz=76,light=false,kind='cutout_paper'){
 let a=LYRICS.find(v=>t>=v.start&&t<v.end);if(!a||window.NO_LYRICS)return;
 let pos=a.zh.indexOf(a.key),parts=[a.zh.slice(0,pos),a.key,a.zh.slice(pos+a.key.length)];
 const runs=parts.map((text,i)=>({text,at:a.start-.07+i*.033,enter:i===1?'step':'slideUp',size:i===1?sz*1.14:sz,weight:i===1?800:650,
 style:i===1?kind:'editorial_serif',fill:i!==1?(light?B:C):kind==='accent_highlight'?(light?U:A):kind==='cutout_paper'?(light?C:B):undefined,
 paper:i===1&&kind==='cutout_paper'?{bg:light?U:C,radius:3,padX:13,padY:4}:undefined,rot:i===1&&kind==='cutout_paper'?-.025:0})).filter(r=>r.text);
 return DesktopType.drawLyricRuns(c,{t,x,y,maxWidth:w,carrier:a.carrier,runs,gap:12,beat:{bpm:90,offset:.03,amp:.027}});
}
function sprite(c,t,x,y,size,b=false,opts={}){
 let lag=b?.22:0;let o={t,px:size,pose:'idle',emotion:'deadpan',bob:false,sq:.045*P(t,lag),blink:(t+lag)%2.4<.095,color:b?'slate':'clay',flip:b,outline:'#2f2330',...opts};
 M.draw(c,x,y,o);return M.anchors(x,y,o);
}
function plate(at,fn,plate,focus,shotSize){DesktopOSTimeline.shots([[at,(c,t,l,d)=>{c.save();fn(c,t,l,d);c.restore()},{plate,focus,shotSize}]])}
function sky(c,t,pan=0,mode=0){
 const skycolors=[['#4386b6','#a4d1df','#f9e7b4'],['#3a3354','#866383','#e79a70','#ffd798'],['#131932','#353658','#5c586d','#e2a77a'],['#bac6a3','#f0cf89','#eb9f61']];
 F.drawPixelSky(c,W,550,{colors:skycolors[mode],bands:40,dither:true});
 if(mode===2){F.drawPixelStars(c,t,{count:84,w:W,maxY:380});F.drawPixelMoon(c,1060-pan*.03,223,48,{holeCol:'#333559',t})}
 else F.drawPixelSun(c,1040-pan*.02,mode===0?248:302,63,{t,col:'#ffcf87',core:'#fff7ce',soft:true});
 for(let i=0;i<5;i++)F.drawPixelCloud(c,((i*420+2700-pan*.15-t*10)%2100)-220,220+H(i+23)*104,.74+H(i)*.6,'#fbefcd',mode===2?.12:.64);
 let cols=[['#809da4','#516d73','#3b5555'],['#9e7373','#573858','#332644'],['#3c3c59','#292843','#1f1c35'],['#99915b','#776835','#64532c']][mode];
 F.drawPixelHills(c,W,V,{camX:pan,t,layers:cols.map((col,i)=>({baseY:440+i*37,amp:147-i*17,step:8,seed:i+1,drift:.2+i*.3,col,rim:'#ffd99969',freq:.008-i*.001}))})
}
function house(c,x,y,z,lit){
 save(c,()=>{c.translate(x,y);c.scale(z,z);R(c,-48,-74,96,74,0,lit?'#765146':'#eadbc0');R(c,-48,-70,96,13,0,'#31283466');R(c,-48,-74,32,74,0,'#67474377');
 for(let i=0;i<8;i++)R(c,-64+i*6,-72-5*i,128-i*12,6,0,i%2?'#4d3841':'#58444c');
 R(c,0,-47,28,47,0,'#46323b');R(c,-39,-49,16,23,0,lit?'#ffc265':'#4c4144');R(c,-48,-9,96,9,0,'#33252d55')})
}
function road(c,t,pan,mode=0){
 sky(c,t,pan,mode);
 for(let i=0;i<20;i++)house(c,((i*150+3000-pan*.93)%3000)-100,476,.6+.66*H(i*12),mode===2);
 R(c,0,476,W,244,0,['#647071','#67535a','#333345','#736146'][mode]);
 for(let y of [480,635])R(c,0,y,W,7,0,'#e2ceb883');
 for(let i=0;i<14;i++)R(c,(i*162+12960-pan*1.55)%2268-170,570,85,10,0,'#f8cb80');
 R(c,0,645,W,75,0,'#272432');
 for(let i=0;i<20;i++)R(c,(i*104+20800-pan*2.2)%2080-108,651,81,22,1,i%2?'#bb6444':'#e3c5a2')
}
function wheel(c,x,y,r,t){
 dot(c,x,y,r,'#1f1b23');dot(c,x,y,r*.69,'#bba894');dot(c,x,y,r*.54,'#38343b');
 for(let j=0;j<5;j++){let a=t+j*pi*.4;stroke(c,[x,y,x+r*.56*Math.cos(a),y+r*.56*Math.sin(a)],'#cabcb0',4)}
 dot(c,x,y,r*.22,'#eee3c9');
}
function bike(c,t,x,y,z,rotation=0,roll=t*11){
 save(c,()=>{c.translate(x,y);c.scale(z,z);c.translate(109,-44);c.rotate(rotation);c.translate(-109,44);
 wheel(c,-110,-44,44,roll);wheel(c,109,-44,44,roll);
 stroke(c,[-110,-44,-70,-100,-4,-46,60,-46,75,-130,109,-44],'#352930',14);
 stroke(c,[-110,-44,-70,-100,0,-46,60,-46,78,-130,109,-44],'#efb159',6);
 R(c,-93,-101,96,46,12,'#b84431');R(c,-89,-95,66,10,2,'#ef7849');R(c,-102,-112,127,20,8,'#2b2025');R(c,-120,-56,128,15,7,'#c5b4a5');
 let arm=sprite(c,t,-28,-112,9,false,{pose:'reach',emotion:rotation>.05?'shocked':'focus',rot:.11+rotation*.18,sq:.05*Math.sin(t*15),shadow:false}).handR;
 stroke(c,[arm.x,arm.y,69,-156,82,-123],'#e1d3aa',7);
 poly(c,[63,-152,80,-154,106,-54,75,-49],U);R(c,70,-164,31,23,4,'#fff6ca');F.drawLightPool(c,100,-157,67,A,.45);
 R(c,-118,-102,23,16,4,'#fa7143');if(rotation>.02)F.drawLightPool(c,-116,-104,92,'#ff4123',.6)
 })
}
window.CUT={D,O,F,M,W,V,A,C,B,U,pi,L,S,H,R,T,K,E,P,save,stroke,poly,dot,band,spect,bg,desk,guide,mark,words,sprite,plate,sky,house,road,wheel,bike};
})();
