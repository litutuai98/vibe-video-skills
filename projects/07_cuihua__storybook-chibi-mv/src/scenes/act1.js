(()=>{
const {C,F,k,m,h,S,K,P,T,e,beat,mod,ink,red,paper,gold,tx,op,paint,dot,rect,path,line,sky,shade,sun,star,flower,leaves,bush,front,drift,layer,house,hills,street,cord,hero,surge,cup,tear,tape,shots}=Book;
function melon(c,x,y,r,a=0){tx(c,x,y,r/80,a,()=>{
 dot(c,0,0,81,'#70983c',paper,5,69);for(let j=-2;j<=2;j++){
 let p=[];for(let i=0;i<=27;i++){let b=i*P/27;p.push(j*32*S(b)+S(i*1.15)*3,-62*K(b))}
 line(c,p,'#325e45',8)}
 dot(c,-27,-32,17,'#fffab25c',null,1,8,-.5);line(c,[1,-66,-5,-82,7,-85],'#3e5739',6)
})}
function bike(c,x,y,t,s){tx(c,x,y,s,0,()=>{
 shade(c,0,1,3.73); for(let j of [-119,124]){
 dot(c,j,-68,63,ink,paper,5);dot(c,j,-68,39,'#dae5ce','#b69872',6);
 tx(c,j,-68,1,t*10,()=>{for(let i=0;i<8;i++)line(c,[0,0,33*S(i*P/4),33*K(i*P/4)],ink,3)});
 dot(c,j,-68,15,'#b65e3f',ink)}
 line(c,[124,-68,77,-236],ink,16);
 path(c,[-163,-149,-119,-182,6,-152,46,-103,75,-156,99,-152,80,-66,-30,-64,-58,-99,-169,-102],red,ink,5);
 rect(c,-118,-184,127,24,ink,11);dot(c,86,-198,28,gold,ink,5);
 let a=hero(c,'b',-42,-120,1.48,t,{pose:'sit',seatY:56,handlebar:true,view:'side',emotion:'happy',scarfWave:t*5,shadow:false});
 line(c,[79,-203,76,a.p.y,a.p.x,a.p.y],ink,11);dot(c,a.p.x,a.p.y,9,'#ffdfb3',ink,3);
 for(let i=0;i<4;i++)dot(c,-185-i*50,-90+12*S(i+t*8),11+i*4,'#fff2d6a8')
})}
function shop(c,t){
 sky(c,'#753b3f','#d59364');for(let j=0;j<3;j++){
 for(let i=0;i<16;i++)tx(c,36+i*83,169+j*114,.9+h(i)*.21,0,()=>{
 rect(c,-17,-64,32,65,['#cf6c43','#759f82','#ffd878','#eec385'][i%4],6,ink);rect(c,-13,-74,25,14,ink,4);rect(c,-17,-46,32,23,paper);dot(c,-2,-35,8,red)});
 rect(c,0,169+j*114,1280,20,'#75403a')}
 for(let x of [90,1047]){rect(c,x,8,101,470,'#965142',1,ink);for(let j=0;j<4;j++)line(c,[x+12+j*23,40,x+10+j*23,460],'#843b34',4)}
 for(let i=0;i<16;i++){let y=S(t*5+i)*4;
 rect(c,i*80,-33,80,130+y,i%2?'#cb4037':paper,32,ink,2)}
 rect(c,0,438,1280,282,'#b86d4f');rect(c,0,427,1280,31,'#eea471',4,ink)
}
shots([[0,(c,t,l,d,p)=>{
 sky(c,'#76c6bf','#f7e09f');sun(c,645,248,185);layer(c,x=>416+92*S(x*.006+1+t*.22),'#6da682');
 layer(c,x=>525+19*S(x*.016-t*.5),'#edb751');layer(c,x=>573+14*S(x*.014),'#97ae58','fg');
 let a=hero(c,'b',256+102*p,561,2.18,t,{pose:'reach',reachAmt:.67+.21*S(t*5),...C.emotions(t,[[0,'dot'],[.62,'surprised'],[1.46,'shy'],[2.4,'love']]),lookX:1});
 let b=hero(c,'g',1001-86*p,561,2.08,t,{pose:'reach',reachAmt:.93-.16*S(t*5),...C.emotions(t,[[0,'sing'],[C.actAfter(.62,.22),'happy'],[1.64,'sing'],[2.73,'smile']])});
 let A=cup(c,a.p,1,1.38,-.14),B=cup(c,b.p,-1,1.38,.14);
 cord(c,A.x,A.y,B.x,B.y,67-96*e(t,1.2,2.2),t,22,8);
 for(let i=0;i<5;i++){let u=(i+1)/6;star(c,m(A.x,B.x,u),225+22*S(i+t*3),12+10*beat(t+i*.09),'#fffbea')}
 surge(c,505,256,t,.62);front(c,t,-p*100);drift(c,t)
}],[3.36,(c,t,l,d,p)=>{
 let cam=1150*l;hills(c,t,cam);street(c,t,cam);
 let x=230+685*p,y=563-36*S(P*p)+5*S(t*18);
 cord(c,-32,y-115,x-108,y-133,-50,t,31);
 bike(c,x,y,t,1.17);front(c,t,-cam*1.81);drift(c,t)
}],[6.80,(c,t,l,d,p)=>{
 shop(c,t);let a=hero(c,'b',320+133*e(l,.7,1.48),573,1.87,t,{pose:'reach',reachAmt:C.gesture(l,.76,2.6).amount,...C.emotions(l,[[0,'dot'],[1,'surprised'],[2,'shy'],[2.7,'happy']])});
 let b=hero(c,'g',918-80*e(l,.25,1),570,1.86,t,{pose:'reach',reachAmt:C.gesture(l,.23,1.95).amount,...C.emotions(l,[[0,'smile'],[.57,'sing'],[2.21,'happy'],[2.81,'shy']])});
 let f=e(l,1.55,1.78),x=m(b.p.x-31,a.p.x+31,f),y=m(b.p.y,a.p.y,f);
 cord(c,a.p.x,a.p.y,x,y,74*(1-f),t,13*(1-f));
 tx(c,x,y,1,.08*S(l*6),()=>{rect(c,-34,-49,68,98,'#b4252f',6,paper,4);rect(c,-32,-29,64,6,gold);flower(c,0,8,16)});
 surge(c,584,325,l,1.94);bush(c,60,630,1.83,t);bush(c,1230,675,1.88,t,2)
}],[10.36,(c,t,l,d,p)=>{
 hills(c,t,l*414);street(c,t,l*414);let x=110+p*510;
 let a=hero(c,'b',x,530,1.28,t,{pose:'run',view:'side',emotion:'excited'}),b=hero(c,'g',x+290+27*S(7*t),546,1.33,t,{pose:'run',view:'side',flip:false,emotion:'happy'});
 cord(c,a.p.x,a.p.y,b.p.x,b.p.y,42,t,20);front(c,t,-l*820);drift(c,t)
}],[12.45,(c,t,l,d,p)=>{
 sky(c,'#226e70','#d8c87e');sun(c,753,215,122);layer(c,x=>386+62*S(.006*x+t*.32),'#74913d');layer(c,x=>529+11*S(x*.009),'#abae4c');
 for(let i=0;i<9;i++){let x=i*168-36;leaves(c,x,54,184,'#265a46',P+.32*S(t+i));melon(c,x,588-18*S(i),51+h(i)*28,i)}
 let z=1.62, u=e(l,.08,1.19);let a=hero(c,'b',390+22*u,548,z,t,{pose:'reach',reachAmt:.86,grip:1-u,...C.emotions(l,[[0,'pout'],[1.24,'happy'],[2.1,'surprised']])});
 let b=hero(c,'g',890-22*u,548,z,t,{pose:'reach',reachAmt:.88,grip:1-u,...C.emotions(l,[[0,'smile'],[1.47,'excited'],[2.33,'surprised']])});
 let x=(a.p.x+b.p.x)*.5, y=(a.p.y+b.p.y)*.5;
 melon(c,x,y,Math.abs(a.p.x-b.p.x)/2,.09*S(t*6));cord(c,x-92,y+20,x+96,y+20,46,t,2);
 op(c,e(l,1.7,2.5)*.44,()=>path(c,[-20,0,1024,229,1011,560,-20,89],'#fff9b8'));
 front(c,t,p*46)
}],[14.95,(c,t,l,d,p)=>{
 hills(c,t,l*665,1);street(c,t,l*680);let x=397+578*p;
 path(c,[0,272,x+175,145,x+259,513,0,341],'#ffec945b');
 for(let i=0;i<3;i++)line(c,[32,290+i*18,184,257+i*48],paper,8);
 let a=hero(c,'b',x,536,1.15,t,{pose:'run',emotion:'surprised',view:'side',...C.jump(l,.41,1.16,145)}), b=hero(c,'g',x+244,541,1.11,t,{pose:'run',flip:false,view:'side',emotion:'surprised',...C.jump(l,C.actAfter(.41,.22),1.37,128)});
 cord(c,a.p.x,a.p.y,b.p.x,b.p.y,43,t,23);
 melon(c,x-124-267*p,501-50*Math.abs(S(l*6)),65,-t*7);front(c,t,-l*1223)
}]]);
window.paperBike=bike;
})();
