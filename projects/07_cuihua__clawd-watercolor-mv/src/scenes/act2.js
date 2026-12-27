(() => {
const {D,B,M,G,L,Y,R,P,A,E,N,K,range,shape,oval,box,path,band,stain,local,flower,flutter,sun,sky,clouds,ridge,village,tree,country,road,front,actor,wheel,spray,bike,melon,stars,night,begin}=Valley;
function chase(t,l){
 const h=E(15.05,15.68),k=N(16.17,17.42),d=l*784;
 begin(940,524,1.048,-.05);
 sky('#FFAF54','#E05042');sun(258+l*70,290,197,P);
 ridge(11,648,177,'#DE6758',.5*d);ridge(31,764,125,'#7C9A58',d);road(809,d);
 for(let i=0;i<17;i++){let x=2117*frac(hash(i)-l*1.52)-300,y=69+32*i;band([[x,y],[x+380,y-20]],P,15,2)}
 actor(2,-176+495*h,788,51,[[0,'angry'],[15.75,'furious']],{walk:t*4,aR:1.09+.3*wob(t,3.6),rot:.1});
 actor(0,786+l*218,771,34,[[0,'surprised'],[15.67,'scared'],[16.55,'dizzy']],{walk:t*3.5,view:'q',dy:-.81*Math.abs(wob(t,2.1)),rot:.19});
 actor(1,1311+l*279,776,33,[[0,'surprised'],[15.92,'scared']],{walk:t*3.3,view:'q',dy:-1.14*Math.abs(wob(t,2.1,.4)),rot:.25});
 melon(1053+l*140-426*k,693-160*Math.sin(Math.PI*k),1.05+10*Math.pow(k,4),l*5);
 front(d);camEnd();
}
function years(t,l){
 let q=E(17.42,18.21);
 begin(961,519,1.03);sky('#EF985F','#E95645');sun(535+85*l,184+88*l,137,Y);clouds(89*l);
 ridge(4,737,202,'#813956',136*l);
 local(960,498,1,0,()=>{wheel(0,0,315+863*(1-q),l*3.16);for(let j=0;j<6;j++){let a=j*TAU/6-1.57+l*.57,h=backOut(N(17.55+j*.211,18.08+j*.211)),r=378+160*E(19,19.65);if(h>0)flower(r*Math.cos(a),r*Math.sin(a)*.91,h*53,a,j%2?P:'#FDA8AF')}});
 flutter(l,10);camEnd()
}
function stop(t,l){
 begin(930+l*31,514,1.03+.03*l);sky('#FFD7AF','#CE898D');clouds(71*l);ridge(18,671,289,'#6F828E',l*34,341);
 village(1203-l*65,696,.92);ridge(21,786,119,M,113*l);road(845,0);
 boilSeed('bus');box(244,247,47,589,B,.73);box(940,226,41,594,B,.63);
 shape([[70,267],[217,121],[1049,122],[1147,255]],R,1.18);
 for(let j=0;j<8;j++)path([[200+j*114,140],[176+j*121,244]],P,.66);
 box(286,692,646,52,'#DE8A4A',1.12);box(813,740,46,110,D);
 let x=1788-577*E(19.65,21.22),a=E(21.31,22.3);
 actor(0,640-67*a,834,37,[[0,'sleepy'],[20.18,'hopeful'],[21.17,'confused']],{aR:.33+1.05*envelope(t,20.39,{attack:.36,decay:1}),rot:.06-.22*a,lookX:.85});
 actor(1,x,826,36,[[0,'happy'],[20.65,'proud'],[21.49,'neutral']],{view:'q',flip:true,walk:t<21.1?t*2:null,aL:.82+.5*wob(t,1.7)});
 box(x+191,628,172,204,'#9E4846',1.4,28);box(x+252,560,41,68,B,.9);box(x+231,550,78,24,D,0,7);path([[x+232,635],[x+234,810]],Y,1.12);
 front(77*l);camEnd()
}
function stream(t,l){
 const j=jump(t,23.37,24.36,4.67),s=E(23.35,24.45),x=1028+631*s+131*E(24.45,25.6);
 begin(930+85*l,490,1.07);
 sky('#F3B58D','#D35865');sun(1171,285,164,Y);ridge(95,519,184,'#70516D',49*l);
 boilSeed('river');box(-400,495,2950,866,'#489294');
 for(let i=0;i<29;i++){let xx=2230*frac(hash(39+i)+l*(.06+.011*(i%4)))-160,y=511+i*18;
 band([[xx,y],[xx+43,y+8*wob(t,.89,i)],[xx+120,y-4]],i%3?'#8CC2B0':P,8,1)}
 oval(624,832,578,72,B,1);oval(1712,802,259,60,B,1);stain(1398,824,166,28,P,151);
 actor(0,353+72*E(22.48,23.4),782,48,[[0,'hopeful'],[23.65,'surprised'],[24.7,'sad']],{aR:-.67+.85*E(22.47,23.55),rot:.12-.20*E(23.72,24.78),lookX:1});
 actor(1,x,767-22*s,42,[[0,'thinking'],[23.35,'determined'],[24.7,'neutral']],{view:'q',...j,aL:1.18*s,rot:.04+.13*Math.sin(s*Math.PI)});
 spray(1617,764,-330,t-24.31,P,11);front(l*112);camEnd()
}
function race(t,l){
 let d=l*1050,e=E(26.85,27.97);
 begin(961,539,1.05+.12*e,.035+.048*e);
 sky('#CF5963','#F67E44');sun(1374,320,242,Y);
 ridge(14,690,345,'#784564',d*.43);ridge(77,795,245,'#392D52',d*.64);road(778,d);
 for(let i=0;i<4;i++){let x=2960*frac(i*.25-d/2960)-490;box(x,224,24,544,D);box(x-24,184,70,115,D,1,14);oval(x+8,224,24,24,R);glow(x,224,168,R,.73)}
 bike(508+546*l-180*e,803-14*wob(l,3),.83,.048*e,l*9.4,'brake',-.13+.38*e);
 spray(393+475*l,797,-790,l-1.21,P,12);front(d,D);camEnd()
}
function brake(t,l){
 let q=E(27.96,28.37),x=428+518*easeOut(N(27.96,28.46)),v=E(28.15,28.7),b=spring(t,28.38,4.8,14);
 let [dx,dy]=shakeXY(t,12*envelope(t,28.3,{attack:.07,decay:.46}));
 begin(966+dx,511+dy,1.09,-.06);
 sky('#FFCD73','#EB5648');
 for(let i=0;i<20;i++){let a=i*TAU/20,cs=Math.cos(a),sn=Math.sin(a);band([[1270+cs*2010,630+sn*2010],[1270+cs*(355-113*v),630+sn*(355-113*v)]],i%2?P:'#DE4A42',91,3)}
 road(825,q*380);
 for(let i=0;i<4;i++){
 let xx=1235+i*108,h=v*(512+82*i+85*b);band([[356,849],[xx-175,804-i*14],[xx,783-h*.37],[xx+64+i*75,755-h*.88],[xx+i*48-28,736-h]],i===1?B:D,104,11+i*5)}
 spray(1313,766,728,t-28.18,D,34);spray(1287,779,-586,t-28.27,B,16);
 bike(x,844,1.09,.14*q-.155*E(28.42,28.81),q*4.5,'brake',.25*q-.26*E(28.44,28.88)-.28*b);
 if(v>.06)glow(1265,772,259,P,.81*v);
 camEnd()
}
shots([[15.02,chase],[17.42,years],[19.65,stop],[22.42,stream],[25.66,race],[27.96,brake]]);
})();
