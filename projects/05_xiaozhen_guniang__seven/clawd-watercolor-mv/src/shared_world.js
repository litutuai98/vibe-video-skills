// Shared book of washes and props. Sizes are in 1920x1080 paper coordinates.
const V = (()=>{
 const {sin,cos}=Math, ink='#383346',cream='#FFF2CB', jade='#345A62',gold='#FFBB39';
 const at=(x,y,s,r,fn)=>{artPush();artTranslate(x,y);artRotate(r);artScale(s);fn();artPop()};
 function block(p,c,w=0,shade=null,alpha=255){paint(p,{wash:c,washOp:alpha,fill:shade,fillOp:115,ink:w?ink:null,sw:w})}
 function box(x,y,w,h,c,sw=0,shade=null,r=0){block(r?rrPts(x,y,w,h,r,1.25):rectPts(x,y,w,h,1.5),c,sw,shade)}
 function oval(x,y,a,b,c,w=0,shade=null){block(ellPts(x,y,a,b,28,1.4),c,w,shade)}
 function wet(x,y,a,b,c,opacity=180){paint(ellPts(x,y,a,b,25,4),{fill:c,fillOp:opacity,ink:null,bleed:.31})}
 function sky(t,dark=false){
  boilSeed('sky');box(-600,-380,3180,1920,dark?'#263958':'#FBDFB4');
  wet(1020,600,1660,650,dark?'#F38C66':'#FFFBDD',192);
  wet(230,-80,1250,600,dark?'#152643':'#669AA1',235);
  wet(1790,460,740,590,dark?'#705883':'#EE9C74',177);
  if(dark)for(let i=0;i<66;i++){const x=hash(63*i)*2230-90,y=hash(19*i)*632,r=2.8+1.6*sin(t*3+i);block(starPts(x,y,r,.3,4),cream)}
  for(let i=0;i<9;i++){const x=hash(50*i)*2440-350+20*t,y=hash(31*i)*610;
    wet(x,y,270,41,dark?'#FBBCA4':'#FFFAEA',105);}
 }
 function town(dx,y,s=1,night=false){
  boilSeed('town'+y);
  at(0,y,s,0,()=>{for(let i=-6;i<26;i++){
    const x=dx+i*130,h=64+hash(i*10+15)*116;
    if(x*s<-190||x*s>2160)continue;
    box(x,-h,132,h+50,night?'#3E4B67':'#EFCAA1',.4);
    block([[x-18,-h],[x+60,-h-43-hash(i)*50],[x+151,-h+3],[x+119,-h+12],[x,-h+10]],i%3?'#625665':'#A85945',.58);
    for(let j=0;j<3;j++)box(x+17+j*38,-h+30,20,33,night||hash(i+j)<.3?cream:'#61767C')
  }});
 }
 function hill(t,dx,y,c){
  boilSeed('hills'+y);
  const p=[[-800,1350]];
  for(let i=-11;i<45;i++)p.push([i*75+dx%450,y-62*sin(i*.7)-39*cos(i*.44)-hash(i)*12]);
  p.push([3000,1350]);block(p,c,0,'#547886');
 }
 function field(t,y,dist=0){
  boilSeed('field');box(-400,y,2900,690,'#D4B678',0,'#9D6754');
  for(let i=0;i<62;i++){let x=frac(hash(i*37)-dist/2500)*2500-310,h=y+hash(i*25)*400;inkLine([[x,h],[x+120*hash(53*i),h-2]],.67,i%4?'#AA704D':cream,'inkfine')}
 }
 function rush(t,dx=0,count=45){
  boilSeed('rush');drawForegroundPass(()=>{for(let i=0;i<count;i++){
    let x=frac(hash(i*7)-dx/2400)*2400-260, h=120+hash(i*3)*285,wind=32*sin(4*t+i)+32;
    if(x>440&&x<1480)h*=.43;
    let y=1160-h;inkLine([[x,1170],[x+wind*.32,1170-h*.63],[x+wind,y]],.98,'#5B4C40');
    block(ellPts(x+wind,y,10,47,13,3,.32),i%3?'#AD6338':'#FBDD90',.53);
  }});
 }
 function pin(x,y,s,rot,a=0){
  boilSeed('pin');at(x,y,s,a,()=>{
   box(-7,-220,14,271,'#F5B062',.78);
   at(0,-220,1,rot,()=>{for(let i=0;i<4;i++){
    artRotate(Math.PI/2);
    block([[0,0],[-36,-71],[-113,-113],[75,-115],[45,-54]],i%2?'#EF6745':'#FFC330',.86,i%2?'#A63327':'#DF6523');
    block([[0,0],[75,-115],[96,-55],[70,-24]],i%2?'#FCB05E':'#FFF19B',.84);
    inkLine([[1,-5],[-9,-63],[-65,-110]],.56,cream,'inkfine')
   }oval(0,0,17,17,cream,1)});
  });
 }
 function actor(x,y,u,girl,keys,opts={}){
  let o={...emotions(T,keys,{take:.65}),...cast(girl?'mint':'classic'),hat:null,color:girl?'#75C5AF':'clay',boilKey:girl?'A':'B',emote:null,dy:0,dx:0,...opts};
  if(girl)o.draw=(a)=>at(-3.9*a,-8.12*a,a/40,.3,()=>{
   block([[-47,-28],[-6,-11],[43,-37],[48,19],[0,7],[-35,28]],'#FFB739',1,'#E66B27');oval(0,0,11,11,cream,.85);
  });
  clawd(x,y,u,o);return clawdAnchors(x,y,u,o);
 }
 function leaves(t,speed,y=0){
  if(window.NO_DECOR)return;
  for(let i=0;i<13;i++){
   boilSeed('leaf'+i);let x=frac(hash(i*47)+t*speed/2600)*2600-330;
   at(x,y+hash(i*33)*780+45*sin(i+t*3),.35+hash(19*i)*.8,t*2.2+i,()=>{
   block([[-38,0],[-9,-15],[14,-13],[38,0],[0,12]],i%2?'#E7892A':gold,.44);inkLine([[-40,0],[8,0]],.5,ink,'inkfine')});
  }
 }
 return {at,block,box,oval,wet,sky,town,hill,field,rush,pin,actor,leaves,ink,jade,cream,gold}
})();
