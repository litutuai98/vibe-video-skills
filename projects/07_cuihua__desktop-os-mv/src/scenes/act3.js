// A hard stop, a car with one empty seat and a call that never connects.
(()=>{
const {D,O,F,M,W,V,A,C,B,U,pi,L,S,H,R,T,K,E,P,save,stroke,poly,dot,band,spect,bg,desk,guide,mark,words,sprite,plate,sky,house,road,wheel,bike}=CUT;
plate(25.83,(c,t,l)=>{
 const brake=E(t,26.85,27.46),react=E(t,27.07,27.48),rest=E(t,27.48,28.12),push=E(t,27.88,29.4);
 let pan=890*Math.min(l,1.02)+290*D.easeOut(S(t,26.85,27.78));
 const x=259+275*S(l,0,1.02)+159*brake;
 save(c,()=>{c.translate(694,464);c.scale(1+push*.23,1+push*.23);c.translate(-694,-464);
 road(c,t,pan,1);
 R(c,0,581,x+146,5,1,'#28223583');
 let lift=(react-rest)*.32;
 bike(c,t,x,580,1.54,lift,pan*.02);
 if(t>26.85)F.emitBurst(c,{at:26.85,x:775,y:562,count:40,shape:'pixel',speed:370,baseAngle:pi*1.15,spread:1.55,gravity:160,life:1.12,colors:[C,A]},t);
 let v=E(t,26.52,26.95);
 if(v>0){let y=L(851,451,v);
 R(c,971,y,21,155,1,'#e3d4b7');
 mark(c,979,y,75,true)}
 for(let i=0;i<18;i++){let f=S(l,0,.15)*(1-brake);
 if(f)R(c,1520-(i*241+t*1968)%1750,288+268*H(i+67),174*f,3,0,'#ffebc598')}
 });
 O.drawMenuBar(c,{app:'回放',time:D.storyClock(t).text24,date:false});
 words(c,t,640,110,1180,78,false,'pixel_block');
 let k=guide(c,t,85,630,1110,Math.min(l/1.85,.67));
 if(t>=26.85)O.drawCursor(c,k,627,1.3)
},'C1','brake','track');
function car(c,t,x,y,z,roll){
 save(c,()=>{c.translate(x,y);c.scale(z,z);
 R(c,-248,-37,495,35,17,'#120f19a2');
 R(c,-189,-143,252,82,13,'#211e29');
 
 poly(c,[-218,-128,-171,-250,71,-250,179,-151,245,-119,247,-56,-222,-56],C);
 poly(c,[-193,-144,-163,-236,-22,-236,-22,-144],'#404353');
 poly(c,[-7,-144,-7,-236,66,-236,147,-144],'#3e4149');
 save(c,()=>{c.beginPath();c.rect(-188,-236,305,91);c.clip();
 sprite(c,t,-100,-132,8,true,{emotion:'deadpan',pose:'idle',shadow:false});sprite(c,t,51,-132,8,false,{color:'obsidian',pose:'reach',shadow:false});
 poly(c,[-176,-237,-137,-237,-177,-139,-208,-139],'#ffedde2e')});
 R(c,-252,-128,513,76,16,'#ebe3d9');R(c,-250,-76,513,27,6,'#bfbbbc');R(c,-249,-106,48,17,4,U);R(c,210,-112,52,20,4,'#fcf2c9');
 for(let i of [-1,1])wheel(c,156*i,-49,49,roll);
 R(c,-150,-119,30,7,3,'#605d60');R(c,-3,-119,30,7,3,'#605d60');
 F.drawLightPool(c,-243,-99,99,'#ff6c46',.54);F.drawLightPool(c,237,-99,128,C,.63)
 })
}
plate(29.4,(c,t,l)=>{
 let p=E(l,1.1,2.89),q=E(l,.15,.87);
 road(c,t,l*47,2);O.drawMenuBar(c,{app:'回放',time:D.storyClock(t).text24,date:false});
 sprite(c,t,166+193*q+101*p,585,12,false,{pose:q===1?'reach':'march',emotion:l>1.5?'shocked':'focus',rot:.17*p});
 car(c,t,911+846*p,572,1.02,p*19);
 guide(c,t,100,631,1080,l/2.72);
 words(c,t,640,130,1075,88,false,'accent_highlight');
},'C2','ride away','wide');
function phone(c,x,y,r,hang){
 save(c,()=>{c.translate(x,y);dot(c,0,0,r,hang?'#c94d39':'#66866d');c.rotate(hang?pi*.75+pi*.5:.16);
 stroke(c,[-12,-17,-13,-9,-7,5,6,14,16,14],'#fff5ec',10);
 stroke(c,[-15,-18,-8,-18],'#fff5ec',12);stroke(c,[14,10,14,17],'#fff5ec',12)})
}
plate(32.12,(c,t,l)=>{
 desk(c,t,'电话',5,'midnight_glow',false);
 let p=E(l,0,.4),q=E(l,.75,1.4),shrink=E(l,2.88,3.82);
 let x=300+116*q;
 O.drawWindow(c,78,68,1124,551,{title:'语音通话     •     AUDIO'},(cc)=>{
 F.drawLightPool(cc,313,349,457,'#c08556',.42);
 F.drawLightPool(cc,982,300,352,'#5084a0',.38);
 for(let i=0;i<5;i++){let r=104+((l*.84+i/5)%1)*184;cc.save();cc.beginPath();cc.arc(810,332,r,0,pi*2);cc.strokeStyle=F.rgba('#caa783',(1-(r-104)/184)*.32);cc.lineWidth=2.5;cc.stroke();cc.restore()}
 dot(cc,810,332,133,'#262734');dot(cc,810,332,126,'#464456');
 sprite(cc,t,810,402,12,true,{pose:'idle',emotion:l>1.4?'sleepy':'deadpan',alpha:1-shrink*.84});
 phone(cc,704,528,37,true);phone(cc,916,528,37,false);let key=E(l,.2,1.1);
 O.drawCursor(cc,L(1143,916,key),L(442,528,key),1.35);
 if(l>=1.1)O.drawSpinner(cc,867,527,12,t,A,2);
 words(cc,t,337,234,473,86,false,'accent_highlight');
 R(cc,129,483,398,5,2,A);sprite(cc,t,x-55,483,12,false,{pose:l<.76?'march':'reach',emotion:q===1?'focus':'happy',rot:.13*q});
 spect(cc,t,132,503,394,50)
 });
},'C3','ring','close');
plate(35.94,(c,t,l)=>{
 desk(c,t,'信息',5,'clear_sky',false);
 O.drawWindow(c,67,63,1147,553,{title:'信息  /  未送达',theme:'light'},cc=>{
 let a=E(l,.04,.43),k=E(l,.51,1.25),p=E(l,1.24,2.2);
 R(cc,215,139,891,166,55,'#274965');poly(cc,[1051,272,1120,317,1098,245],'#274965');
 words(cc,t,655,220,808,75,false,'cutout_paper');
 save(cc,()=>{cc.globalAlpha=1-p;R(cc,189,375,226,112,45,'#d1cbc1');poly(cc,[203,434,166,497,239,470],'#d1cbc1');
 for(let i=0;i<3;i++)dot(cc,245+i*57,432-12*Math.cos(i*2-l*9),13,'#7a726b')});
 R(cc,157,535,984,4,1,'#b3a695');
 sprite(cc,t,948-231*a,535,14,false,{pose:a<1?'march':'reach',sq:.36*k,emotion:p>.24?'shocked':'focus',rot:-.14*k});
 T(cc,p>.55?'!':'···',1070,452,54,U);
 })
},'C4','typing','close');
plate(38.35,(c,t,l)=>{
 function above(cc){
 bg(cc,t,'twilight_dusk');
 let x=288+139*E(l,0,3.9);
 for(let m=0;m<2;m++){
 let xx=m?889:x;
 R(cc,xx-122,482,244,13,1,'#231e30');R(cc,xx-122,480,244,4,1,'#dba681');
 for(let j of [-1,1])R(cc,xx+99*j-8,492,15,34,1,'#272238')
 }
 const p=E(l,.22,3.72);let h=sprite(cc,t,x,479,13,false,{emotion:l<2.49?'focus':'sleepy',pose:'reach',rot:.09*Math.sin(l*2)}).handR;
 let u=Math.sin(p*pi),a=L(h.x,893,u);
 if(l>.22){F.drawLightPool(cc,a,h.y,119,'#fdb363',.6);mark(cc,a,h.y,32+band(t)*8)}
 if(l>1.46&&l<2.68)F.emitBurst(cc,{at:1.82,x:890,y:401,count:19,shape:'pixel',colors:[C,A],life:.69,gravity:123,speed:114},t)
 }
 save(c,()=>{c.beginPath();c.rect(0,0,W,516);c.clip();above(c)});
 F.drawPixelWater(c,W,V,516,above,{t,squash:.5,tint:'rgba(32,32,64,.55)',bars:16});
 words(c,t,640,112,1170,89,false,'accent_highlight');
 spect(c,t,86,572,1108,62,100)
},'C5','echo','wide');
})();
