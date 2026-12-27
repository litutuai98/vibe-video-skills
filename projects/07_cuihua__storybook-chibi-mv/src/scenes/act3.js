(()=>{
const {C,F,k,m,h,S,K,P,T,e,beat,mod,ink,red,paper,gold,tx,op,paint,dot,rect,path,line,sky,shade,sun,star,flower,leaves,bush,front,drift,layer,house,hills,street,cord,hero,surge,cup,tear,tape,shots}=Book;
function sea(c,t,s){
 sky(c,'#202d58','#ff9488');
 sun(c,876+80*s,224,120);drift(c,t,true,39);
 for(let j=0;j<6;j++){
 let y=335+j*63,a=(x)=>y+(11+3*j)*S((x+42*t)*.012+j*2)+7*K(x*.022-t*2);
 layer(c,a,['#756390','#4b5e8c','#336087','#2c537a','#224461','#122f55'][j],j<3?'bg':'mg',j+27);
 for(let i=0;i<14;i++){let x=mod((i*121+j*32)-t*60,1512)-100;line(c,[x,a(x)+27,x+42*h(i+j),a(x)+23],i>7&&i<11?'#ffe398':'#ffd6cb5d',3)}
 }
}
function rain(c,t,n=80){
 for(let i=0;i<n;i++){
 let y=mod(h(i)*800+t*(431+93*h(i+11)),800)-40,x=mod(h(i+714)*1420-t*143,1420)-80;
 line(c,[x,y,x-6,y+20*h(i+4)+8],'#fde2d889',2.4)
 }}
function face(c,t,l,d,p){
 hills(c,t,599*l,1);street(c,t,l*705);rect(c,0,0,1280,720,'#18325e3c');
 let a=hero(c,'g',545+206*p,754,3.12,t,{view:'q',flip:true,outfit:'coat',outfitCol:'#ffd8ae',...C.emotions(l,[[0,'sad'],[.63,'surprised'],[1.26,'teary'],[1.96,'sad']],{take:.32}),nod:-.08+.24*e(l,.95,2.44),lookX:1,lookY:l>1?1:0});
 path(c,[-28,-8,1280,-8,1280,720,-28,720,-28,64,140,64,128,490,1156,490,1032,64,-28,64],'#23304c');
 path(c,[0,35,166,34,153,494,1163,494,1170,555,0,555],'#273552');
 path(c,[980,32,1075,32,1266,523,1111,523],'#213250');
 rect(c,0,500,1280,232,'#26344a');rect(c,0,503,1280,15,'#d8c194');
 rect(c,801,553,219,24,'#d1c5ac',12);
 for(let i=0;i<4;i++){let x=mod(i*471-511*t,1789);path(c,[x,64,x+69,64,x-117,491,x-187,491],'#ffeec628')}
 F.applyLightResponse(c,821-332*p,350,351,'#ffbb8f',.35);rain(c,t,48)
}
shots([[31.65,face],[34.10,(c,t,l,d,p)=>{
 sky(c,'#20345c','#bd8191');sun(c,341,218,104,'#ffd59a');layer(c,x=>339+38*S(x*.009),'#595583');
 for(let j=0;j<29;j++){let x=47*j-28*p, y=249+h(j+77)*167;rect(c,x,y,49,280,'#344670');for(let i=0;i<4;i++)rect(c,x+8,y+15+i*29,8+h(i*j)*20,11,j%4?'#658394':'#ffa370')}
 layer(c,x=>496+x*.03,'#1d3458');rect(c,125,154,11,380,ink);line(c,[128,169,183,127,231,124],ink,11);dot(c,223,132,37,paper,ink,4,20);
 path(c,[199,142,247,142,754,624,36,661],'#fcecb944');F.drawLightPool(c,242,157,235,gold,.57);
 let r=e(l,1.61,1.91);
 let a=hero(c,'b',477+72*p,547,1.48,t,{emotion:l>1?'cry':'teary',pose:r>.5?'kneel':'stand',sq:.12*r,nod:.16*r});
 cord(c,a.p.x,a.p.y,880-81*p,541,29,t,8);cup(c,{x:831-81*p,y:545},1,1.33,.16);
 F.drawRipple(c,537,552,l-1.81,190);rain(c,t)
}],[36.30,(c,t,l,d,p)=>{
 sky(c,'#342956','#dc525a');
 for(let i=0;i<18;i++){let r=mod(1300-(t-35.9)*324+115*i,1540);dot(c,698,322,r,null,['#ffd9a166','#71245566','#f1786766'][i%3],6+27*h(i),r*.74,.1)}
 for(let i=0;i<17;i++){let a=i*T/17+t*.34;line(c,[687+466*S(a),344+278*K(a),685+875*S(a),347+682*K(a)],'#ffde9d9c',9)}
 let a=hero(c,'b',366+107*p,564,2.30+.12*p,t,{pose:l<1.14?'kneel':'reach',reachAmt:.6+.24*S(l*5),...C.emotions(l,[[0,'cry'],[.7,'teary'],[1.47,'sad'],[2,'cry']],{take:.47})});
 let A=cup(c,a.p,1,1.91,-.28);
 cord(c,A.x,A.y,1344,159,45,t,68,10);
 for(let i=0;i<4;i++) {let r=mod(531*l+i*163,714);dot(c,A.x+r,A.y-.25*r,11+.02*r,null,'#ffeccc',5,r*.27,-.15)}
 surge(c,A.x,A.y,l,.8)
}],[38.70,(c,t,l,d,p)=>{
 sea(c,t,p);path(c,[-20,423,399,396,463,424,423,478,317,526,240,729,-20,729],'#292743',paper,5);
 let a=hero(c,'b',233+65*p,412,1.03,t,{pose:'reach',emotion:'sad',nod:.16*e(l,1.6,2.8),lookY:.61});
 let x=1059-384*e(l,1.04,3.3),y=288+214*e(l,.44,1.85)+15*K(l*6);
 let A=cup(c,{x,y},-1,1.05,-.16+.21*S(t*5));
 cord(c,a.p.x,a.p.y,A.x,A.y,113-81*e(l,1.26,2.85),t,18);F.drawRipple(c,1034,529,l-1.57,164);
 bush(c,33,536,1,t,3,true);layer(c,x=>623+23*K(x*.013+t*1.62),'#142b51','fg')
}],[41.80,(c,t,l,d,p)=>{
 sky(c,'#f4a472','#b8514a');for(let i=0;i<8;i++)flower(c,i*177,420+196*S(i+t),72,'#ffd58880',t*.28);
 let z=e(l,1.8,2.65);
 tx(c,640-911*z,315-26*S(l*5),.89+.15*p,-.09+.15*p-.32*z,()=>{
 rect(c,-484,-258,968,514,paper,8,ink,3);c.save();rect(c,-469,-241,939,469,'#ffdfa0');c.clip();
 sun(c,124,-106,128);layerPhoto();
 let A=hero(c,'b',-156+77*e(l,0,.79),211,1.72,t,{pose:'hug',emotion:l<1.47?'happy':'teary',hugReach:e(l,.16,.87),shadow:false});
 op(c,1-e(l,1.21,1.86),()=>hero(c,'g',131-39*e(l,0,1),211,1.68,t,{pose:'hug',emotion:'love',hugReach:e(l,.36,1.09),shadow:false}));
 cord(c,A.p.x,A.p.y,379+233*z,114,-50,t,24);
 function layerPhoto(){for(let i=0;i<6;i++)dot(c,-480+i*186,227,165,i%2?'#629673':'#86a75a',paper,4)}c.restore();
 tape(c,-391,-221,223,-.45);tape(c,391,214,211,-.48)
 });drift(c,t)
}]]);
window.seaBook=sea;
})();
