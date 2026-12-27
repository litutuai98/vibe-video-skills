(() => {
const {D,B,M,G,L,Y,R,P,A,E,N,K,range,shape,oval,box,path,band,stain,local,flower,flutter,sun,sky,clouds,ridge,village,tree,country,road,front,actor,wheel,spray,bike,melon,stars,night,begin}=Valley;
function start(t,l){
 const d=t*863,x=K([0,664],[.72,878],[1.34,1010],[1.68,1010],[2.8,1170],[3.18,1560]),q=N(.45,1.69),h=151*Math.sin(q*Math.PI);
 begin(960+40*l,514,1.04+.055*Math.cos(l*2),-.036);
 sky('#FFDE94','#FF9D53');sun(1559-l*76,295,224,P);clouds(d*.26,210);
 ridge(3,659,280,'#EC976A',d*.28);ridge(7,824,270,'#3B8690',d*.44);
 boilSeed('trace');band([[-240,837],[277,792],[573,816],[x-75,807],[x+480,830]],D,120,36);
 for(let i=0;i<11;i++){let y=165+66*i,xx=610*frac(i*.29-t*2.4)-180;band([[xx,y],[xx+257,y-5]],i%3?P:R,12,2)}
 spray(x-360,794,-613,frac(t*1.48)*.65,D,10);
 bike(x,819-h,1.1-.1*N(1.1,2.7),-.24*Math.sin(q*TAU)+.068*spring(t,1.69),t*8,'solo',-.22*Math.sin(q*TAU)+.13*spring(t,1.69));
 front(d);camEnd();
}
function arrive(t,l){
 let d=1320*easeOut(l/2.95),x=lerp(-171,1130,easeOut(l/2.65));
 begin(890+55*l,540,1.05+.043*l);country(d,684);
 road(793,d);tree(1680,815,1.45,M);village(1510,663,1.15,2);
 bike(x,799+6*wob(t,2.6),.69,.02*wob(t,1),d/66,'solo',.1+.19*spring(t,5.5));
 flutter(l,8);front(d);camEnd()
}
function shop(t,l){
 begin(1010-l*24,540,1.025+.05*E(6.05,8.9));
 sky('#FFDB9A','#FB9B79');clouds(73*l);ridge(9,717,372,'#479E92',l*96);
 boilSeed('awning');
 for(let x of [170,1715]){box(x,0,68,908,'#914E44',1.1);path([[x+20,145],[x+18,344],[x+23,734]],A,.84)}
 box(-130,-112,2200,177,B,1);
 for(let i=0;i<12;i++){let x=i*187-121;shape([[x,-62],[x+193,-62],[x+191,119],[x+134,159],[x+60,159],[x,123]],i%2?R:P,.93)}
 box(-130,809,2230,490,'#BF6143',1.13);box(-130,790,2210,53,'#F5AD59',1);
 let e=E(6.64,7.91),r=E(8.4,9.6);
 let a=actor(0,439+88*e,789,53,[[0,'nervous'],[7.48,'surprised'],[8.84,'shy'],[9.24,'love']],{aR:-.88+.96*e+.42*r,rot:.065*e-.07*r,lookX:1});
 let b=actor(1,1483-105*e+97*r,790,52,[[0,'mischief'],[7.95,'happy'],[9.15,'laugh']],{aL:-.8+.88*e-.99*r,lookX:-1,rot:-.08*e+.13*r});
 let g=E(7.98,8.48),x=lerp(b.handL.x-46,a.handR.x+43,g),y=lerp(b.handL.y,a.handR.y,g);
 local(x,y,1,.14-.34*g,()=>{box(-56,-93,112,186,R,1.4,8);box(-56,-91,112,49,P,.64);oval(0,8,32,31,Y,.72);path([[-46,65],[46,65]],P,1)});
 if(t>=8.38){let u=seg(t,8.38,9.19);for(let i=0;i<6;i++){let a=i*TAU/6;if(u<1)shape(starPts(x+Math.cos(a)*145*u,y+Math.sin(a)*127*u,23*Math.sin(Math.PI*u)),P)}}
 camEnd()
}
function tandem(t,l){
 begin(980,520,1.02,-.054);country(876*l,683);road(810,1254*l);
 const x=327+443*l+209*E(11.4,12.5);
 spray(x-313,810,-650,.56*frac(t*2.2),D,8);bike(x,821+7*wob(l,3),1.12,-.11*E(10.42,11.2)+.1*E(11.2,12.2),l*9,'two',.081);
 front(1000*l);camEnd()
}
function field(t,l){
 begin(850+72*l,530,1+.047*l);sky('#FBE897','#F29F42');clouds(130*l);sun(428,272,125,P);
 ridge(23,508,212,'#318585',l*82);ridge(43,612,108,'#8EB350',l*198);
 let h1=E(12.6,13.19),h2=E(12.9,13.6),raise=E(13.7,14.49);
 actor(0,688,969-196*h1,37,[[0,'suspicious'],[13.42,'mischief'],[14.48,'excited']],{aR:.16+.85*raise,lookX:1});
 actor(1,1250,968-202*h2,37,[[0,'thinking'],[13.72,'mischief'],[14.72,'surprised']],{aL:.19+.92*raise,lookX:-1});
 ridge(267,820,157,G,l*90,200);
 for(let i=0;i<7;i++){if(i===3)continue;let x=i*330-l*27;melon(x,855+41*wob(i,.23),.77+.49*hash(i+17),i*.7)}
 melon(967,716-309*raise,1.14,.2*raise);front(l*145,'#146755');camEnd()
}
shots([[0,start],[3.18,arrive],[6.05,shop],[10.24,tandem],[12.48,field]]);
})();
