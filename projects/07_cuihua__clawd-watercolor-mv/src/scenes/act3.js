(() => {
const {D,B,M,G,L,Y,R,P,A,E,N,K,range,shape,oval,box,path,band,stain,local,flower,flutter,sun,sky,clouds,ridge,village,tree,country,road,front,actor,wheel,spray,bike,melon,stars,night,begin}=Valley;
function sedan(x,y,z,d,front=false){
 local(x,y,z,0,()=>{
   boilSeed('sedan');oval(0,-8,574,33,D);
   shape([[-540,-101],[-549,-206],[-510,-283],[-350,-307],[-216,-456],[42,-477],[171,-448],[314,-308],[483,-275],[557,-213],[556,-94],[498,-74],[-453,-66]],'#F1DBB6',1.73);
   shape([[-342,-287],[-204,-435],[34,-453],[155,-425],[284,-287]],B,1.63);
   actor(1,-133,-256,18,[[0,'thinking'],[30.36,'sad'],[31.13,'nervous']],{noShadow:true,flip:true,view:'q',emote:null,dy:0});
   actor(2,78,-250,16,[[0,'cool']],{view:'q',noShadow:true,dy:0});
   box(-13,-448,30,175,D);path([[-438,-264],[-113,-254],[293,-261],[490,-245]],R,1.2);
   box(-542,-242,90,50,R,1,18);box(441,-220,109,45,Y,1,19);
   for(let x of [-210,84])box(x,-229,68,14,D,0,6);
   for(let x of [-335,348])wheel(x,-97,101,d);
   path([[8,-261],[22,-107]],D,.65);
 });glow(x-514*z,y-220*z,164*z,R,.79)
}
function depart(t,l){
 let s=E(30.55,32.35),x=1018+1088*s;
 begin(960+l*63,535,1.035);
 sky('#ED7766','#F6A66E');sun(1398,376,249,Y);clouds(160*l);
 ridge(19,687,289,'#623D60',132*l);road(813,l*83);
 actor(0,258+l*72,798,32,[[0,'surprised'],[30.55,'nervous'],[31.4,'sad']],{aR:.2+1.12*s,view:'q',walk:l*.8,rot:.1+.08*s});
 sedan(x+285,806,1.21,10*s);front(217*l,D);camEnd()
}
function windowSeat(t,l){
 begin(944+l*12,508,1.011+.023*l);
 sky('#FEC57A','#D25C6B');clouds(580*l);ridge(37,772,462,'#5F5278',726*l);
 for(let i=0;i<5;i++)tree(2600*frac(i*.2-l*.61)-320,731,1.6,B);
 boilSeed('windowframe');
 box(-100,-190,2220,274,D);box(-70,741,2190,524,'#FCC594');
 shape([[-100,0],[623,16],[275,740],[-115,821]],D);shape([[1600,-123],[2218,36],[2200,898],[1774,776]],B);
 oval(1498,630,193,361,'#433250',1.82);
 actor(1,1074,860+8*wob(t,2.7),73,[[0,'thinking'],[33.17,'scared'],[33.87,'sad'],[34.64,'shy']],{...turn(t,32.56,32.98,-.125,0),lookX:-.85,emote:null,noShadow:true,aL:.16+1.15*E(32.42,33.01)-1.07*E(33.29,34.5),rot:-.068+.172*E(33.63,34.97)});
 box(-174,739,2210,155,D);box(-171,802,2240,535,'#F3D19F');path([[-141,838],[614,838],[2060,841]],R,1.45);
 let x=2480-l*994;paint([[x-211,82],[x+81,82],[x-259,739],[x-551,739]],{wash:P,washOp:82,ink:null});
 let j=E(34.83,35.38);if(j>0)box(1940-2120*j,-220,2440,1770,B);
 camEnd()
}
function rain(t,l,n=28){
 boilSeed('rain');
 for(let i=0;i<n;i++){
 let x=2430*frac(hash(i+17)-l*.16)-160,y=1350*frac(hash(i+21)+l*1.2)-150;
 band([[x+16,y-48],[x,y]],'#AFD3D5',1,3)}
}
function bridge(t,l){
 let q=E(35.66,36.19),x=540+288*easeOut(l/1.38),cy=819;
 begin(1055-l*59,550,1.02+.047*l);sky('#33385E','#9A7397');
 ridge(85,685,300,'#545073',l*23);village(1390-l*144,662,.59,5,'#805472');
 boilSeed('bridge');box(-194,712,2384,569,'#2D4767');
 for(let i=0;i<10;i++)box(i*265-126*l,591,30,176,D);
 box(-226,553,2500,38,D);box(-290,578,2620,7,Y);
 road(cy,l*89);sedan(1548+1100*easeOut(l/1.25),816,.75,8*l);
 actor(0,x,cy,56,[[0,'scared'],[36.25,'cry'],[37.86,'sad']],{walk:q<.68?l*3:null,view:'q',sq:.27*q+.045*spring(t,36.2),rot:.11+.075*q-.075*E(36.36,37.26),aR:.43+.8*E(35.6,36.36),emote:null});
 spray(x,cy,-333,t-36.05,'#ADD5DB',14);
 let lx=358-l*38;box(lx,222,23,629,D);path([[lx+9,273],[lx+42,161],[lx+132,149],[lx+187,186]],D,2.73);oval(lx+187,205,61,32,Y,.6);
 glow(lx+180,205,447,Y,.86);rain(t,l);front(l*116,D);camEnd()
}
function echo(t,l){
 begin(947+41*l,540,1.02);sky('#293451','#586C8C');stars(l,21);sun(1482-35*l,222,127,P);
 ridge(33,591,223,'#233055',24*l);
 boilSeed('echo');box(-229,514,2510,803,B);
 for(let i=0;i<14;i++){let y=559+i*34,x=1321+56*wob(t,.41,i*.64)-49*l;oval(x,y,136+78*hash(i),6,i%3?A:P)}
 const x=680+45*l;
 shape([[-258,539],[168,500],[535,488],[988,507],[1149,535],[869,554],[388,549],[-293,655]],D);
 path([[-13,545],[484,509],[941,511],[1072,529]],'#A6B0C0',.94);
 actor(0,x,527,42,[[0,'sad'],[39.44,'thinking'],[40.19,'cry'],[41.47,'surprised']],{rot:.065+.081*E(39,40.45),dy:0,aR:.5-1.21*E(38.63,39.67),view:'q',lookY:1,emote:null});
 let h=E(39.74,41.6);
 local(x,553,1,0,()=>{artScale(1,-.75*(1-h*.76));actor(0,0,0,42,[[0,'sad'],[39.44,'thinking'],[40.19,'cry']],{rot:.09,view:'q',color:'#8FA3AB',emote:null,noShadow:true})});
 for(let i=0;i<23;i++){let y=566+14*i,x0=x+124*wob(t,.64,i*.468);oval(x0,y,160+120*hash(i),3+h*7,B)}
 let p=E(38.58,39.78);if(p<1)oval(x+196,405+143*p,10,22,P);
 for(let i=0;i<3;i++){let r=seg(t,39.74+.31*i,41.63+.16*i);if(r>0&&r<1)paint(ellPts(x+221,564,59+r*598,r*108,35,1),{ink:'#B1DAD8',sw:1-r*.85})}
 rain(t,l,16);camEnd()
}
shots([[29.35,depart],[32.12,windowSeat],[35.38,bridge],[38.18,echo]]);
})();
