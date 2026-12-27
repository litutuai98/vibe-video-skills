(() => {
const {D,B,M,G,L,Y,R,P,A,E,N,K,range,shape,oval,box,path,band,stain,local,flower,flutter,sun,sky,clouds,ridge,village,tree,country,road,front,actor,wheel,spray,bike,melon,stars,night,begin}=Valley;
function chaseLights(t,l){
 let v=E(42.35,43.68),x=284+270*l+287*v,d=1070*l;
 begin(962,500,1.029+.083*v,-.056);night(l*2);
 for(let i=0;i<4;i++){let xx=3020*frac(i*.25-d*.72/3020)-470;box(xx,262,24,543,D);path([[xx+8,298],[xx+16,217],[xx+66,178],[xx+150,209]],D,2.1);
 oval(xx+156,209,55,26,Y,.93);glow(xx+135,235,232,Y,.55)}
 road(819,d);bike(x,823+6*wob(l,2),.96,-.043*E(42.79,43.2),9*l,'night',.04+.12*v);
 flutter(l,16,960);front(d,'#111C33');camEnd()
}
function valley(t,l){
 let a=E(45.1,47.5),x=506+314*a;
 begin(854+l*79,520,1.06+.018*l);
 sky('#312F5C','#237187');stars(l,47);sun(1432-71*l,312,215,'#FDE4AE');
 ridge(37,632,274,'#637999',l*74);
 for(let i=0;i<5;i++){let xx=633*i-470-168*l;village(xx,644-23*hash(i),.54,4,'#53627C')}
 ridge(17,661,159,'#2B5871',l*140);
 boilSeed('edge');
 shape([[-329,828],[275,757],[850,767],[1118,782],[1000,888],[766,963],[705,1244],[-430,1250]],D);
 path([[-311,810],[334,755],[817,766],[1105,778]],Y,1.8);
 actor(0,x,764,27,[[0,'neutral'],[45.81,'hopeful'],[46.98,'surprised']],{...turn(t,45.32,45.85,.5,.125),aR:.46+.86*a,walk:l<2.49?t*1.65:null});
 let fx=1836-556*a,fy=201+268*a+36*wob(t,.86);
 flower(fx,fy,53,t*3);glow(fx,fy,162,Y,.55);front(l*197,D);camEnd()
}
function catchFlower(t,l){
 begin(965,519,1.01+.013*l);
 sky('#214467','#346D7E');stars(l,34);stain(1445,351,626,396,'#BC9376',162);
 ridge(71,899,127,D,131*l);
 let q=E(47.89,48.95),a=actor(0,675,804,66,[[0,'surprised'],[49.15,'relieved']],{aR:.15+.32*q,rot:.046+.077*q,emote:null,lookX:1,dy:0});
 let tr=sampleTrajectory([[1790,177],[1496,207],[1409,396],[a.handR.x+25,a.handR.y-47]]);
 let f=tr.at(q);flower(f.x,f.y,85,(t-47.87)*1.7*(1-q)+q*1.86);
 glow(f.x,f.y,422,Y,.38+.38*q);flutter(l,6,217,P);camEnd()
}
function river(t,l){
 const x=485+71*l;
 begin(932+40*l,533,1+.024*l);
 sky('#292F54','#AB747C');stars(l,17);
 sun(1303+46*l,301,171,P);ridge(166,560,171,'#624E69',l*63);ridge(11,658,231,'#373452',l*59);
 boilSeed('waterstars');box(-325,604,2530,772,'#21455D');
 for(let i=0;i<21;i++){
   let y=618+20*i,w=(246+126*hash(i))*(1-i/32),xx=1302+45*l+wob(t,.71,i*.3)*23;
   band([[xx-w/2,y],[xx,y+wob(t,.64,i)*11],[xx+w/2,y+3]],i%4?'#E9AB78':P,12,3);
 }
 shape([[-359,658],[316,687],[762,724],[986,782],[807,812],[474,894],[-358,1038]],D);
 let palm=actor(0,x,740,39,[[0,'relieved'],[50.19,'sad'],[52.55,'thinking']],{view:'q',lookY:.66,aR:.4-.93*E(49.8,50.49),rot:.12-.18*E(50.58,51.61),emote:null});
 let u=E(49.65,50.54),v=E(50.32,53.79);
 let xx=lerp(palm.handR.x+14,1030,u)+696*v,yy=lerp(palm.handR.y-28,806,u)-65*v+9*wob(t,.8);
 flower(xx,yy,48-v*18,t*2);glow(xx,yy,174,Y,.56);if(u>.9)for(let i=1;i<=3;i++)path([[xx-i*80,yy+i*13],[xx+33,yy+18+i*13],[xx+i*64,yy+i*13]],P,.51);
 front(l*127,D);flash(.91*E(52.73,53.18),P);camEnd()
}
function memory(t,l){
 begin(974,502,1.02);
 sky('#FFEFCD','#FFC680');sun(966,413,319,'#FFD56A');clouds(123*l);
 ridge(45,788,207,'#EFA877',117*l);
 boilSeed('thread');band([[-242,804],[886,752],[1094,765],[2164,841]],B,79,20);
 let q=E(54.17,55.83);
 actor(0,684-121*q,766,47,[[0,'happy'],[54.94,'thinking']],{rot:.079-.11*q,lookX:1,aR:.18+.97*q});
 actor(1,1327+1065*q,767,45,[[0,'shy'],[54.02,'happy']],{...turn(t,54.07,54.41,-.125,.25),walk:t>54.26?l*3:null,aR:.38+.77*q});
 flutter(l,18,643,'#E37661');
 for(let i=0;i<6;i++)flower(1661-i*87-l*509,227+118*i+61*wob(t,.65,i),18+i*6,t+i);
 flash(.86*(1-E(53.18,53.69)),P);camEnd()
}
function horizon(t,l){
 const d=l*228,x=246+l*368+E(58.05,59.65)*637;
 begin(968+25*l,534,1.1-.019*l);
 sky('#FCE6B6','#8FC6B2');sun(1413,287,169,Y);clouds(l*42);
 ridge(29,690,273,'#73B9A7',d*.24);ridge(25,748,178,M,d*.46);
 village(1104-d*.59,722,.61);ridge(134,769,99,'#C2BC62',d*.74);
 boilSeed('last-stroke');
 band([[-231,836],[163,852],[563,839],[1093,859],[x+452,832]],D,109,39);
 band([[-176,837],[298,905],[752,1089],[1065,1241]],B,29,7);
 bike(x,828+5*wob(l,2.2),.66-.05*l,-.02,l*7,'end',.03);
 flutter(t,9,221,P);
 let u=E(56.39,58.78);flower(1805-944*u,233+533*u+53*wob(l,.65),32+32*u,3*u);
 glow(1805-944*u,233+533*u+53*wob(l,.65),187,Y,.37);
 front(57*l);camEnd();flash(E(59.24,59.95),P)
}
shots([[41.95,chaseLights],[44.98,valley],[47.87,catchFlower],[49.62,river],[53.18,memory],[55.91,horizon]]);
})();
