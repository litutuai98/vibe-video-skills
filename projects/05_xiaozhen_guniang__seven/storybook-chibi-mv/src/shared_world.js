(() => {
window.PROJECT={duration:31.084,bpm:100,offset:0};
const F=StorybookFX,C=StorybookChars, W=1280,H=720;
const {sin,cos,PI}=Math;
const clamp=n=>Math.min(1,Math.max(0,n)), seg=(t,a,b)=>clamp((t-a)/(b-a)), smooth=k=>k*k*(3-2*k), e=(t,a,b)=>smooth(seg(t,a,b)), h=i=>(Math.sin(i*34.73+6.32)*1356.92%1+1)%1;
const navy='#28394d', milk='#fff2d3',red='#dc5143', gold='#f6bc5e', moss='#34716e';
function group(c,x,y,s,rot,f){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);f();c.restore()}
function shape(c,col,edge,w=3){if(col){c.fillStyle=col;c.fill()}if(edge){c.lineJoin=c.lineCap='round';c.strokeStyle=edge;c.lineWidth=w;c.stroke()}}
function box(c,x,y,w,h,col,r=0,edge,l){c.beginPath();c.roundRect(x,y,w,h,r);shape(c,col,edge,l)}
function dot(c,x,y,r,col,ry=r,edge,l){c.beginPath();c.ellipse(x,y,r,ry,0,0,PI*2);shape(c,col,edge,l)}
function poly(c,pts,col,edge,l){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(col)c.closePath();shape(c,col,edge,l)}
function line(c,x,y,u,v,col,w=3){poly(c,[[x,y],[u,v]],null,col,w)}
function sky(c,a,b){const g=c.createLinearGradient(0,0,0,640);g.addColorStop(0,a);g.addColorStop(1,b);box(c,-200,-100,1700,1050,g)}
function flash(c,x,y,r,col=milk){poly(c,[[x,y-r],[x+.17*r,y-.17*r],[x+.66*r,y],[x+.17*r,y+.17*r],[x,y+r],[x-.17*r,y+.17*r],[x-.66*r,y],[x-.17*r,y-.17*r]],col)}
function cast(c,t,name,x,y,s,keys,opt={}){
 const girl=name==='g',opts={gender:girl?'girl':'boy',hairStyle:girl?'bob':'short',hairCol:girl?'#533033':'#313042',outfit:'coat',outfitCol:girl?'#efac48':'#33747a',scarfCol:girl?'#d75341':'#f7deac',hat:girl?'flower':null,seed:girl?17:31,t,depth:'mg',view:'q',...C.emotions(t,keys,{take:.45}),...opt};
 C.drawChibiSticker(c,x,y,s,opts);return C.anchors(x,y,s,opts)
}
function crane(c,x,y,s,p,rot=0){
 group(c,x,y,s,rot,()=>{
 c.shadowColor='#62211955';c.shadowBlur=9;c.shadowOffsetY=6;
 let a=[-96,-47],b=[20,-32],d=[76,-88],f=[105,-64],g=[77,-70],j=[28,0],k=[-18,4],u=[-36,-37-64*p],v=[-48,6+46*p];
 poly(c,[a,[-5,-23],u,b,d,f,g,j,k],red,'#fff5de',7);
 c.shadowColor='transparent';poly(c,[a,[0,-25],k],'#9c2536');
 poly(c,[u,[11,-22],k],'#ff8d60');poly(c,[k,b,d,j],'#ec5136');
 poly(c,[k,b,v],'#ef6746','#fff5de',3);poly(c,[v,k,[-30,-15]],'#af3033');line(c,-16,2,13,-24,'#ffcb96',2);poly(c,[a,[-5,-23],u,b,d,f,g,j,k,v,k,a],null,'#762a38',2.6)
 })
}
function landscape(c,t,cam=0){
 sky(c,'#6bb8bd','#ffe5ae');dot(c,950-cam*.05,156,93,'#ffecb7');F.drawLightPool(c,955-cam*.05,170,330,'#ffcf82',.32);
 for(let i=0;i<4;i++)F.drawPaperCloud(c,F.parallaxX(i*550+70+t*8,.09,640+cam),90+100*h(i),.58+h(i+2)*.8,milk);
 for(let i=0;i<3;i++)F.drawTornLayer(c,W,H,x=>335+i*75+sin((x+cam*(.18+i*.18))*.008+i*1.8)*54+cos((x+cam*(.18+i*.18))*.023)*10,['#99b7a9','#659d90','#357872'][i],{seed:i+340,depth:i?'mg':'bg'});
}
function city(c,t,cam=0,night=true){
 sky(c,night?'#223654':'#84b8cc',night?'#b88188':'#ffdaae');
 if(night){dot(c,960-cam*.06,150,88,milk);F.drawLightPool(c,960-cam*.06,150,300,'#ffd78a',.28);
 for(let j=0;j<53;j++)flash(c,1400*h(j)-cam*.03,310*h(80+j),3+h(j+2)*8*(.66+.33*sin(t*3+j)))}
 for(let d=0;d<2;d++)for(let i=-9;i<24;i++){
 const x=i*113-cam*(.13+d*.23),y=300+d*124+h(i+d*23)*161;
 box(c,x,y,110,600,night?['#585779','#323d5a'][d]:['#99b6ba','#6b8fa1'][d],4);
 if(h(i+3)>.5)line(c,x+52,y,x+52,y-55,'#5d7284',4)
 for(let a=0;a<3;a++)for(let b=0;b<6;b++)if(h(i*30+a*23+b)>.35)box(c,x+14+30*a,y+18+b*37,16,19,night?(h(i+a+b)>.56?'#ffd17d':'#b3938a'):'#c0d3cb',2)
 }
}
window.SB_WORLD={F,C,W,H,sin,cos,PI,clamp,seg,e,h,navy,milk,red,gold,moss,group,box,dot,poly,line,sky,flash,cast,crane,landscape,city};
window.renderCharacterSheet=()=>C.drawCharacterSheet(document.getElementById('stage').getContext('2d'),W,H)
})();
