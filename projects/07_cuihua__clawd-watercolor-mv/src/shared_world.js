// Indigo on rag paper. All geometry is a pure function of shot time.
(() => {
const D='#20283E',B='#134460',M='#137980',G='#449978',L='#9EBF73',Y='#FFC45D',R='#EB5648',P='#FFF0CD',A='#E59C64';
const E=(a,b)=>ease(seg(T,a,b)),N=(a,b)=>seg(T,a,b),K=(...v)=>kf(T,v);
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const shape=(pts,col,w=0,edge=D)=>paint(pts,{wash:col,sw:w,ink:w?edge:null});
const oval=(x,y,a,b,col,w=0,r=0)=>shape(ellPts(x,y,a,b,20,Math.min(1.9,a*.04),r),col,w);
const box=(x,y,w,h,c,s=0,r=0)=>shape(r?rrPts(x,y,w,h,r,1.3):rectPts(x,y,w,h,1.6),c,s);
const path=(p,c=D,s=1)=>inkLine(p,s,c,'ink',.45);
const band=(pts,c,w=20,v=w)=>shape(ribbon(pts,w,v),c);
const stain=(x,y,a,b,c,o=120)=>paint(ellPts(x,y,a,b,18,a*.037),{fill:c,fillOp:o,bleed:.29,tex:.68,ink:null});
function local(x,y,z,r,fn){artPush();artTranslate(x,y);artRotate(r);artScale(z);fn();artPop()}
function flower(x,y,r,a=0,col=P){
  local(x,y,r/45,a,()=>{for(let i=0;i<5;i++){let q=TAU*i/5;oval(23*Math.cos(q),23*Math.sin(q),24,15,col,.5,q)}
    oval(0,0,12,12,Y,.7);oval(-4,-4,4,4,P)})
}
function flutter(t,n=12,speed=500,col=P){
  boilSeed('wind');for(let i=0;i<n;i++){let x=2420*frac(hash(i+14)-t*speed*(.75+hash(i)*.5)/2420)-250,y=50+750*hash(i*3)+60*wob(t,.55,i*.3);oval(x,y,6+hash(i+9)*14,4.5,col,0,t*3+i)}
}
function sun(x,y,r,col=Y){boilSeed('sun');stain(x,y,r*1.26,r*1.17,col,95);oval(x,y,r,r,col);glow(x-4,y-10,r*1.8,P,.25)}
function sky(c,d,x=1000,y=300){
  boilSeed('sky');box(-370,-310,2640,1680,c);
  stain(x,y,1100,490,d,152);stain(260,70,810,260,d,100);
  for(let i=1;i<=9;i++){boilSeed('rag-grain'+i);stain(1728*hash(i),1130*hash(51+i),194+213*hash(i+6),92+117*hash(i+3),i%3?d:P,i%3?65:35)}
}
function clouds(scroll,base=245,col=P){
  for(let i=0;i<5;i++){boilSeed('cloud'+i);let x=frac((i+.25)/5-scroll/2900)*2900-500,y=base-144*hash(i+11)+48*wob(T,.09,i*.63);
    band([[x-140,y+11],[x-47,y-8],[x+30,y],[x+220,y-9]],col,17,3);stain(x,y-16,119,25,col,120)}
}
function ridge(key,level,height,c,scroll=0,step=258){
  boilSeed(key);let off=scroll/step,idx=Math.floor(off),p=range(Math.ceil(2620/step)+3,i=>[(i-1-frac(off))*step-300,level-height*(.23+.77*hash((idx+i+key)*2.39))]);
  const contour=through(p,3);shape([...contour,[p.at(-1)[0],1380],[p[0][0],1380]],c);
  for(let i=1;i<p.length-1;i+=2){let [x,y]=p[i];if(x>-250&&x<2200)stain(x,y+88,step*.75,94,mixCol(c,D,.34),145)}
}
function village(x,y,z,n=4,col='#DB8566'){
  local(x,y,z,0,()=>{for(let i=0;i<n;i++){boilSeed('home'+i);let h=125+78*hash(i+6),x=i*166,y=-h-32*wob(i,.4);
    box(x,y,147,h+124,i%2?'#F9D3A1':P,.61);
    shape([[x-30,y+9],[x+6,y-55],[x+124,y-58],[x+171,y+4],[x+60,y+17]],i%2?D:col,.87);
    box(x+20,y+37,33,39,B);box(x+77,y+30,44,112,col);path([[x+106,y+126],[x+106,y+140]],Y,.41);
    path([[x+37,y+37],[x+37,y+77]],Y,.46);path([[x+20,y+56],[x+53,y+56]],Y,.46);
    for(let j=0;j<5;j++)path([[x+j*26+4,y-45],[x+j*30-13,y-4]],'#F4C28B',.43);path([[x-15,y+14],[x+75,y+20],[x+154,y+11]],D,.55);
  }})
}
function tree(x,y,z,col=M){
  if(x< -420||x>2310)return;boilSeed('tree'+Math.floor(z*7));
  local(x,y,z,0,()=>{band([[0,12],[1,-126],[23,-253]],D,22,5);path([[0,-106],[-35,-132],[-64,-206]],D,1.2);
    for(let i=0;i<3;i++){let xx=[-62,65,10][i],yy=[-165,-191,-247][i];stain(xx,yy,86,87,col,175);oval(xx,yy,63,72,col);path([[xx-35,yy],[xx-23,yy-24],[xx-14,yy-29]],P,.45)}})
}
function country(d=0,h=680){
  sky('#A4DAD1','#4296B2');sun(1440-d*.03,219,115,'#FFDB71');clouds(d*.15);
  ridge(15,h-90,298,'#78B4A7',d*.23,318);
  ridge(21,h,220,'#247984',d*.45,229);
  for(let i=0;i<3;i++)village(2740*frac(i/3+.11-d*.46/2740)-430,h+23,.64,4);
  ridge(42,h+40,114,L,d*.67,219);
  for(let i=0;i<3;i++)tree(2900*frac((i+.16)/3-d*.79/2900)-401,h+80,.71+hash(i)*.47);
}
function road(y,d,c=D){
  boilSeed('road');band([[-330,y+102],[329,y+68],[941,y+94],[1644,y+69],[2260,y+104]],c,213,198);
  path([[-240,y-11],[320,y-36],[770,y-20],[1600,y-36],[2330,y-18]],c,1.35);
  for(let i=0;i<8;i++){let x=2480*frac(i/8-d/2480)-240;band([[x,y+105],[x+55,y+103],[x+141,y+99]],Y,14,9)}
}
function front(d,c=B){
  for(let i=0;i<3;i++){let x=3000*frac(i/3-d*1.41/3000)-480;boilSeed('fg'+i);
    for(let j=0;j<6;j++){let a=j*.47-1.26;oval(x+j*28,1110+30*wob(T,.52,j),36,125+130*hash(i*27+j),j%2?c:mixCol(c,D,.35),0,a)}
  }
}
function actor(id,x,y,u,keys,opts={}){
  let o={...emotions(T,keys,{take:.68}),...cast(id===0?'classic':id===1?'sakura':'noir'),...{boilKey:'player'+id,seed:id*.57+1,hat:id===1?'flower':id===2?'fedora':null},...opts};
  clawd(x,y,u,o);return clawdAnchors(x,y,u,o)
}
function wheel(x,y,r,a){
  local(x,y,r/100,a,()=>{oval(0,0,102,100,D,1.43);oval(0,0,67,66,P,1.15);oval(0,0,52,51,'#7FB3B0',.8);
    for(let i=0;i<5;i++){let r=i*TAU/5;path([[0,0],[31*Math.cos(r),31*Math.sin(r)],[65*Math.cos(r),65*Math.sin(r)]],D,1.03)}
    oval(0,0,21,21,Y,1.2);path([[-75,-36],[-50,-66],[0,-84]],P,.71)})
}
function spray(x,y,l,q,c=D,n=14){
  if(q<=0||q>1.5)return;boilSeed('spray');
  for(let i=1;i<=n;i++){
    let b=hash(2*i),m=handoff({x,y,vx:l*(.22+hash(i)*.89),vy:-(360+b*890),av:1.8+i},q*(.71+hash(77+i)*.52),{gravity:1700,drag:.36});
    if(m.y>1110||m.x< -50||m.x>2000)continue;
    oval(m.x,m.y,(13+23*b)*(1-q*.59),6+b*10,i%4?c:Y,0,Math.atan2(m.vy,m.vx))
  }
}
function bike(x,y,z,a,d,mode='solo',lean=0){
  const both=mode==='two',skid=mode==='brake';
  boilSeed('bike');
  stain(x,y+6,452*z,51*z,D,117);
  local(x,y,z,a,()=>{
    wheel(-259,-109,110,d);wheel(283,-109,110,d+.22);
    band([[-259,-103],[-150,-232],[45,-226],[199,-105]],D,51,30);
    band([[285,-110],[237,-247],[189,-375]],D,41,28);
    shape([[-372,-229],[-339,-276],[-198,-280],[1,-279],[109,-214],[187,-297],[205,-333],[251,-330],[275,-187],[140,-137],[78,-90],[-120,-118],[-212,-207]],R,1.9);
    path([[-342,-240],[-251,-246],[-145,-225],[-98,-161],[35,-146]],P,1.83);
    oval(-54,-151,63,57,D,1.2);oval(-53,-151,40,36,'#749AA3',.8);
    box(-317,-314,439,50,D,1.4,22); path([[-291,-300],[-143,-299],[79,-300]],'#9C8294',1.1);
    if(both)actor(1,-198,-265,29,[[-1,'excited'],[11.22,'surprised'],[11.7,'laugh']],{view:'q',rot:-.07+.08*wob(T,1.1),dy:0,noShadow:true,aL:1+.33*wob(T,2),aR:-.21});
    let opt={view:'q',rot:lean+.05*wob(T,1.12),dy:0,noShadow:true,aR:-.43,aL:-.74,emote:null};
    actor(0,both?68:-6,-259,34,skid?[[0,'determined'],[26.84,'scared'],[28.37,'surprised'],[28.92,'dizzy']]:mode==='night'?[[0,'sad'],[42.37,'determined'],[43.79,'hopeful']]:mode==='end'?[[0,'sad'],[56.7,'relieved']]:[[0,'happy'],[.51,'excited'],[1.39,'scared'],[1.86,'laugh'],[3.9,'determined'],[5.36,'shy'],[10.4,'excited']],opt);
    oval(242,-344,62,55,R,1.75);oval(275,-345,35,49,Y,1.22);oval(286,-352,15,27,P);
    path([[210,-365],[194,-394],[136,-399]],D,2.22);
    box(-342,-290,40,35,Y,1.2,9);
    band([[-129,-319],[-240,-327+13*wob(T,3)],[-412,-354+22*wob(T,2)]],Y,37,5);
    if(mode==='night'){
      paint([[288,-357],[2300,-676],[2290,92],[291,-327]],{wash:'#FFE6A0',washOp:102,ink:null});
      paint([[289,-357],[2160,-430],[2150,-77],[290,-327]],{wash:'#FFF7D1',washOp:85,ink:null});
    }
  });
  glow(x+287*z,y-347*z,175*z,Y,mode==='night'?.96:.43)
}
function melon(x,y,z,a=0){
  local(x,y,z,a,()=>{boilSeed('melon');oval(0,0,107,100,'#80B656',1.64);
    for(let i=-2;i<3;i++){let k=i*.42;band([[k*64,-84+30*Math.abs(k)],[k*97+4,-39],[k*112-5,0],[k*101+6,45],[k*71,83-Math.abs(k)*32]],'#196453',15,9)}
    path([[0,-98],[9,-127],[29,-132]],D,1.32);oval(-38,-54,21,11,'#DEE3A7',0,-.48)})
}
function stars(t,n=24){
  boilSeed('dots');for(let i=1;i<=n;i++){let x=2050*frac(hash(i)-t*.011),y=40+488*hash(2*i);shape(starPts(x,y,3+5*hash(78+i)+3*wob(T,.77,i),.28),P)}
}
function night(t){
  sky('#23345B','#3C7993');stars(t);sun(1492-36*t,214,116,P);ridge(29,670,343,'#31566E',t*39,325);ridge(60,752,237,D,t*85,254)
}
function begin(cx=960,cy=540,z=1,a=0){camBegin(cx,cy,z,a)}
window.Valley={D,B,M,G,L,Y,R,P,A,E,N,K,range,shape,oval,box,path,band,stain,local,flower,flutter,sun,sky,clouds,ridge,village,tree,country,road,front,actor,wheel,spray,bike,melon,stars,night,begin};
})();
