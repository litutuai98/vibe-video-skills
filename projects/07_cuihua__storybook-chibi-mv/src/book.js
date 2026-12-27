// 翠花 • 与原始贴纸模型共享同一时间轴。所有时间、缝线和纸页只由 t 决定。
window.Book=(()=>{
const C=StorybookChars,F=StorybookFX,{cast,clamp:k,lerp:m,seg,hash:h,drawSky}=SB_WORLD,
{sin:S,cos:K,PI:P}=Math,T=P*2,W=1280,H=720,ink='#372c42',red='#e13639',paper='#fff1d1',gold='#ffc460',
e=(t,a,b)=>{let x=seg(t,a,b);return x*x*(3-2*x)}, beat=(t)=>.5+.5*K((t-.34)*P*3),mod=(x,r)=>((x%r)+r)%r;
function tx(c,x,y,s,a,f){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);f();c.restore()}
function op(c,a,f){if(a<=0)return;c.save();c.globalAlpha*=k(a);f();c.restore()}
function paint(c,b,l,w){if(b){c.fillStyle=b;c.fill()} if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke()}}
function dot(c,x,y,r,b,l,w=3,yr=r,a=0){c.beginPath();c.ellipse(x,y,Math.max(.01,r),Math.max(.01,yr),a,0,T);paint(c,b,l,w)}
function rect(c,x,y,xw,yh,b,r=0,l=null,w=3){c.beginPath();c.roundRect(x,y,xw,yh,r);paint(c,b,l,w)}
function path(c,p,b,l,w=3){c.beginPath();for(let i=0;i<p.length;i+=2){if(i)c.lineTo(p[i],p[i+1]);else c.moveTo(...p.slice(0,2))}if(b)c.closePath();paint(c,b,l,w)}
function line(c,p,l=ink,w=3){path(c,p,null,l,w)}
function sky(c,a,b,d){drawSky(c,[[0,a],[.68,b],[1,d||b]])}
function shade(c,x,y,s=1){dot(c,x,y,60*s,'#39264240',null,0,10*s)}
function sun(c,x,y,r,col=paper){
 F.drawLightPool(c,x,y,r*2.3,'#fff5c8',.36);dot(c,x,y,r,col,'#fff9da',3);
 for(let i=0;i<8;i++)dot(c,x+S(i*7)*r*.5,y+(i-4)*r*.16,(i%3+1)*r*.11,'#fffbea44',null,0,1.5)
}
function star(c,x,y,r,col=paper){let p=[];for(let i=0;i<8;i++){let d=i%2?r*.26:r;p.push(x+d*S(i*P/4),y-d*K(i*P/4))}path(c,p,col)}
function flower(c,x,y,r,b=paper,rot=0){
 for(let i=0;i<5;i++){let a=i*T/5+rot;dot(c,x+r*.57*K(a),y+r*.57*S(a),r*.57,b,null,1,r*.39,a)}
 dot(c,x,y,r*.35,gold,'#a9583038',1);dot(c,x-r*.1,y-r*.1,r*.19,'#fff4d280')
}
function leaves(c,x,y,r,col,a){tx(c,x,y,r,a,()=>{c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-.45,-.62,.06,-1);c.quadraticCurveTo(.47,-.55,0,0);c.fillStyle=col;c.fill();line(c,[0,0,.03,-.72],'#fffad04d',.025)})}
function bush(c,x,y,s,t,phase=0,night=false){
 tx(c,x,y,s,.06*S(t*2+phase),()=>{
 for(let i=0;i<7;i++)leaves(c,0,0,85+42*h(phase+i),night?['#183450','#254664','#2c596e'][i%3]:['#2f7465','#728953','#497b57'][i%3],(i-3)*.42);
 for(let i=0;i<4;i++){let dx=(h(i+phase*3)-.5)*140,dy=-58-70*h(i+phase*5);
 line(c,[0,0,dx,dy],night?'#40607b':'#658750',3);flower(c,dx,dy,10+15*h(i+phase*17),[paper,'#ff9876',gold,'#ef6147'][i%4],t*.22+i)}
 })
}
function front(c,t,shift=0,night=false){
 F.drawForegroundPass(c,()=>{for(let j=0;j<5;j++)bush(c,mod(j*331+shift,1655)-140,748+60*h(j+2),1.36+.68*h(j+21),t,j+8,night)},0)
}
function drift(c,t,night=false,n=27){
 if(window.NO_DECOR)return;
 for(let i=0;i<n;i++){let x=mod(h(i+211)*1460+t*(46+45*h(i+20)),1460)-90,y=mod(880*h(i)+t*(24+58*h(i+91))+38*S(i+t),880)-80;
 if(night)star(c,x,y,(3+h(i)*9)*(.62+.38*S(i+t*4)),'#ffe09bcc');
 else dot(c,x,y,6+h(i+2)*8,i%4?'#ffefb5ba':'#f38062be',null,0,1+5*Math.abs(S(t*4+i)),i+t*2)}
}
function layer(c,f,col,d='mg',seed=3){F.drawTornLayer(c,W,H,f,col,{depth:d,step:13,seed,edgeW:d=='bg'?2:3.5})}
function house(c,x,y,s,i,light=false){tx(c,x,y,s,0,()=>{
 const wide=44+16*h(i+14),height=64+60*h(i);
 rect(c,-wide,y*0-height,wide*2,height,'#a36644',0,'#533e40',3);
 rect(c,-wide,-height,wide*1.50,height,'#e1aa66');rect(c,-wide,-height+7,wide*1.50,height*.45,'#f6daad');
 for(let j=0;j<4;j++)rect(c,-wide+6+j*(wide*1.55/4),7-height,wide*.22,height*.35,light||h(i+j)>.58?'#ffde7a':'#48364a',1,'#543943',1.5);
 for(let q=0;q<2;q++){let yy=-height+.49*q*height;
 path(c,[-wide-14,yy-3,-wide*.55,yy-height*.39,wide*.64,yy-height*.39,wide+16,yy-3,wide+7,yy+5,-wide-10,yy+5],'#364153','#2f2b39',3);
 for(let n=0;n<7;n++){let u=n/7;line(c,[m(-wide*.55,wide*.6,u),yy-height*.33,m(-wide-9,wide+9,u),yy-1],'#eff6dc42',1.8)}
 line(c,[-wide-13,yy-2,wide+15,yy-2],'#f4dfad',2)}
 for(let j=0;j<5;j++)rect(c,-wide+j*(wide*.45),-height*.38,4,height*.38,'#734840')
})}
function hills(c,t,cam=0,kind=0){
 const palette=[['#51bed2','#ffefb2','#6cae9a','#3e8678','#ffd271','#a4ae55'],['#f48872','#ffe3a0','#ae7181','#705574','#efaa63','#9a7855'],['#122e56','#7896b4','#53618a','#37476b','#547580','#275165'],['#9b8fb3','#f6c79b','#95879a','#817094','#d5978a','#a16b71']][kind];
 let [a,b,o,u,v,w]=palette;
 sky(c,a,b); sun(c,F.parallaxX(934,.07,640+cam),155+18*S(.16*t),84,kind===2?'#ffeaca':'#ffe996');
 for(let j=0;j<5;j++)F.drawPaperCloud(c,mod(j*360+t*14-cam*.19,1800)-210,55+h(j+3)*150,.37+.53*h(j+9),kind===2?'#6987a8':'#fff2d1');
 layer(c,x=>275+64*S(x*.009+cam*.002)+28*S(x*.024+cam*.005),o,'bg');
 layer(c,x=>333+62*S(x*.007+3+cam*.003)+23*S(x*.018+cam*.009),u,'bg',8);
 for(let i=0;i<15;i++){let x=mod(i*124-cam*.55,1860)-220;house(c,x,395+39*S(i+cam*.001),.56+.72*h(i+91),i,kind===2)}
 layer(c,x=>367+40*K((x+cam*.72)*.007),w,'mg',92);
 for(let i=0;i<5;i++){let y=i*20+396;layer(c,x=>y+(37-i*4)*K((x+cam*.72)*.007+i*.08),i%2?w:v,'bg',90+i)}
}
function street(c,t,cam=0,night=false){layer(c,x=>472+12*S(x*.007+cam*.001),night?'#324459':'#f4cd90','mg');
 for(let i=0;i<36;i++){let x=mod(h(i)*1480-cam,1480)-100;let y=508+h(i+20)*136;line(c,[x,y,x+12+23*h(i+21),y-1],i%2?'#763f3931':'#fff3bf88',2.7)}
 layer(c,x=>628+10*K((x+cam)*.01),night?'#1c3354':'#619554','fg')}
function curvecord(c,x,y,X,Y,sag,t=0,amp=0,w=7,col=red){
 let p=[]; for(let i=0;i<=48;i++){let q=i/48;p.push(m(x,X,q),m(y,Y,q)+S(P*q)*(sag+amp*S(11*q-t*11)))}
 line(c,p,'#fff4d0',w+3);line(c,p,col,w);c.save();c.setLineDash([4,11]);line(c,p,'#ffb7a99c',w*.28);c.restore()
}
function hero(c,id,x,y,s,t,opts={}){
 const g=id==='g',sq=opts.sq||0,z={view:'q',depth:s>1.6?'fg':s<.7?'bg':'mg',t,lookX:.5,flip:g,emotion:'smile',nod:.043*S(t*3.5+(g?3:0)),...opts,contact:{},shadow:false};
 const cfg=cast[g?'girl':'boy'](z);
 const top=y-s*(1-.62*sq)*102;
 if(opts.shadow!==false)shade(c,x,y,s*.74);
 C.drawChibiSticker(c,x,top,s,cfg);
 const a=C.anchors(x,top,s,cfg);
 a.p=F.anchorTo(a.handR);a.x=x;a.y=y;return a
}
function surge(c,x,y,t,a,col=gold){
 const f=F.envelope(t,a,{attack:.07,decay:.72});if(f<=0)return;
 F.applyLightResponse(c,x,y,134,col,.20*f);
 F.emitBurst(c,{x,y,at:a,count:22,shape:'petal',speed:290,life:1.1,size:14,delay:.14,gravity:320,colors:[paper,col,'#f86450']},t)
}
function cup(c,p,d=1,s=1,a=0){tx(c,p.x,p.y,s,a,()=>{
 c.scale(d,1);
 path(c,[-21,-31,36,-21,38,20,-21,31],paper,ink,3);path(c,[8,-25,29,-21,31,20,8,24],'#ee6a4c');dot(c,-21,0,8,'#c08263',ink,3,31);dot(c,37,0,3,red)
 });return {x:p.x+37*d*s*K(a),y:p.y+37*d*s*S(a)}}
function tear(c,x,t,side,b){
 let pts=[side,0];for(let i=0;i<=74;i++)pts.push(x+19*S(i*.42)+h(i+1)*15,i*10);pts.push(side,740);
 path(c,pts,b,paper,8)
}
function tape(c,x,y,w,rot,col='#f5c76dbb'){tx(c,x,y,1,rot,()=>{
 rect(c,-w/2,-17,w,34,col);for(let i=-w/2;i<w/2;i+=19)line(c,[i,-16,i+12,16],'#fff3d85c',5)})}
function shots(arr){StorybookTimeline.shots(arr.map(([start,fn])=>[start,(c,t,l,d)=>{c.save();c.lineJoin='round';c.lineCap='round';fn(c,t,l,d,l/d);c.restore()}]))}
return {C,F,k,m,h,S,K,P,T,e,beat,mod,ink,red,paper,gold,tx,op,paint,dot,rect,path,line,sky,shade,sun,star,flower,leaves,bush,front,drift,layer,house,hills,street,cord:curvecord,hero,surge,cup,tear,tape,shots}
})();
