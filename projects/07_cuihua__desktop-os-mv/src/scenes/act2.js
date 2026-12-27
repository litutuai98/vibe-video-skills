// The stolen melon, six years, split-screen calls, a clipping that splits the world in two.
(()=>{
const {D,O,F,M,W,V,A,C,B,U,pi,L,S,H,R,T,K,E,P,save,stroke,poly,dot,band,spect,bg,desk,guide,mark,words,sprite,plate,sky,house,road,wheel,bike}=CUT;
function melon(c,x,y,z){
 save(c,()=>{c.translate(x,y);c.scale(z,z);
 for(let i=-8;i<=8;i++){let wid=Math.round(Math.sqrt(8*8-i*i));for(let j=-wid;j<=wid;j++){
 let m=Math.sin((j+i*i*.045)*1.54);R(c,j*6,i*6,6,6,0,i>5?'#203f34':m>0?'#6b9455':'#305b48')}}
 stroke(c,[0,-47,0,-62,14,-64],'#284b38',6);R(c,-28,-28,13,8,1,'#c1d58d')});
}
function farm(c,t,pan,dusk){
 sky(c,t,pan,dusk?2:3);
 for(let i=0;i<6;i++)house(c,(i*280+2200-pan*.78)%1680-115,427,.75,dusk);
 R(c,0,423,W,297,0,dusk?'#404842':'#a78b53');
 for(let i=0;i<5;i++){
 R(c,0,453+55*i,W,12,0,dusk?'#283433':'#504932');
 for(let j=0;j<14;j++){
 let x=(j*140+13000+35*i-pan*(.8+.25*i))%1960-55;
 R(c,x-32,444+55*i,66,8,4,dusk?'#283b35':'#5b693f');
 if(i!==1&&i!==2)melon(c,x,441+55*i,.42+i*.07)
 }}
}
plate(12.62,(c,t,l)=>{
 let p=E(l,.04,1.1),q=E(l,1.1,1.7),run=E(l,1.8,2.48);
 farm(c,t,150*l,false);
 let a=sprite(c,t,282+208*p+96*run,548,11,false,{emotion:'focus',pose:p===1?'reach':'march',rot:.18*p-.3*q,sq:.12*(p-q)}).handR;
 let b=sprite(c,t,911-106*E(l,.3,1.3)+162*run,548,11,true,{emotion:l>1.96?'shocked':'happy',pose:'hold',rot:-.1*Math.sin(l*6)}).handR;
 let x=L(642,b.x,q),y=L(502,b.y,q)-118*Math.sin(pi*q);melon(c,x,y,1.02);
 words(c,t,640,136,1050,86,true);
 F.drawForegroundPass(c,()=>{for(let i=0;i<8;i++){let j=(i*200+4800-l*343)%1600-100;melon(c,j,726,1.77)}},0,{alpha:.9});
 guide(c,t,62,612,1156,l/2.48)
},'B1','melon','wide');
plate(15.1,(c,t,l)=>{
 let pan=l*464;desk(c,t,'监视器',2,'twilight_dusk',false);
 O.drawWindow(c,63,52,1154,580,{title:'CAM  03    •    LIVE'},(cc,x,y,w,h)=>{
 cc.save();cc.translate(x,y);cc.scale(w/W,h/720);farm(cc,t,pan,true);
 let follow=E(l,.15,2.6),x1=256+628*follow,x2=534+621*E(l,.06,2.34);
 let xlight=155+670*follow;
 poly(cc,[20,0,104,0,xlight+246,627,xlight-160,627],'#ffe18f40');
 F.drawLightPool(cc,xlight,467,218,A,.5);
 sprite(cc,t,x1,521-35*Math.sin(E(l,.28,.8)*pi),11,false,{pose:'march',emotion:'shocked',rot:.15,emote:'!',emoteAge:l-.28});
 let a=sprite(cc,t,x2,541,10,true,{pose:'hold',emotion:'focus',rot:.1}).handL;
 melon(cc,a.x+9,a.y-9,.8);
 for(let i=0;i<181;i++)R(cc,0,i*4,W,1,0,'#170e2026');
 R(cc,73,75,16,16,8,P(t)>.23?'#ff5e3d':U);T(cc,'REC',116,84,19,C);
 T(cc,D.storyClock(t).text24,1170,84,20,C);
 for(let [x,y,sg,sy] of [[55,55,1,1],[1225,55,-1,1],[55,673,1,-1],[1225,673,-1,-1]])stroke(cc,[x+sg*52,y,x,y,x,y+sy*53],C,3);
 cc.restore();words(cc,t,613,162,948,74,false,'pixel_block')
 });
},'B2','spotlight','wide');
plate(17.75,(c,t,l)=>{
 desk(c,t,'日历',3,'dawn_peach',false);
 let k=E(l,.04,2.15)*6;
 for(let i=6;i>=0;i--){let a=E(k-i,0,1);if(a>=1)continue;
 let z=Math.abs(k-i);
 save(c,()=>{c.translate(635+z*11-1260*a,347-z*5-196*Math.sin(a*pi));c.rotate(-a*.74+.025*z);
 O.drawWindow(c,-462,-263,924,535,{title:'回忆  /  年历',theme:'light'});
 R(c,-462,-234,924,64,0,U);T(c,'JAN   FEB   MAR   APR   MAY   JUN   JUL   AUG   SEP   OCT   NOV   DEC',0,-204,17,C);
 for(let j=0;j<5;j++)for(let h=0;h<7;h++)T(c,String(1+(h+j*7)%31),-381+h*126,-126+j*59,27,'#382e251d');
 T(c,''+(2018+i),2,11,194,'#312b2a');
 for(let d of [-1,1]){dot(c,d*322,-234,11,'#742f21');R(c,d*322-7,-267,14,34,4,'#ada693')}
 R(c,-459,136,918,2,0,'#bfb6a4')})
 }
 sprite(c,t,1012,608,8,false,{emotion:k>5?'shocked':'focus',pose:'lean'});
 words(c,t,619,544,748,62,true,'accent_highlight')
},'B3','years','detail');
plate(20.17,(c,t,l)=>{
 desk(c,t,'通话',5,'lamplit_night',false);
 let p=E(l,.1,.63);
 for(let i=0;i<2;i++){
 let x=63+i*585+(i?1:-1)*250*(1-p);
 O.drawWindow(c,x,219,566,387,{title:i?'翠花    /    远端':'我    /    本机'},(cc,x,y,w,h)=>{
 let a=band(t,4)*(i?.93:.27);
 F.drawLightPool(cc,x+282,y+161,340,i?'#9db9d7':'#ffba70',.36+.26*a);
 for(let j=0;j<5;j++){let r=90+40*j+14*a;cc.beginPath();cc.arc(x+282,y+149,r,0,pi*2);cc.strokeStyle='rgba(255,246,224,'+(.2-.03*j)+')';cc.stroke()}
 spect(cc,t+i*.1,x+32,y+h-67,w-64,51);
 R(cc,x+77,y+229,412,5,2,i?'#a6b5c4':A);
 sprite(cc,t,x+282,y+228,13,!!i,{pose:i?'reach':'idle',emotion:i?'happy':l>1.15?'shocked':'focus',sq:.11*a});
 })
 }
 words(c,t,640,125,1110,74,false,'accent_highlight')
},'B4','voices','split');
plate(22.47,(c,t,l)=>{
 desk(c,t,'预览',4,'studio_paper',false);
 O.drawWindow(c,68,61,1144,562,{title:'裁剪  —  相片',theme:'light'},(cc,x,y,w,h)=>{
 let k=E(l,.8,2.2),fall=E(l,2.2,3.24);
 R(cc,x,y,493,h,0,'#293244');
 for(let z=0;z<35;z++)R(cc,x+6+z*14,99,1,z%5?8:18,0,'#fbf3d984');
 for(let i=0;i<2;i++){
 let a=147+i*202;R(cc,a,119,160,304,0,'#6482a2');R(cc,a+8,119,8,304,0,'#acbcd6');
 for(let j=0;j<30;j++)R(cc,a+146,119+j*10,2,5,0,'#dee1bc');
 save(cc,()=>{cc.translate(a+80,461+214*fall);cc.rotate((i?1:-1)*fall*.51);
 R(cc,-90,-37,180,76,4,'#91abc0');R(cc,-90,-33,180,5,0,'#bacad2');
 for(let j=0;j<15;j++)R(cc,-85+j*12,25,7,2,0,C)
 }) }
 save(cc,()=>{cc.setLineDash([10,8]);stroke(cc,[95,423,538,423],A,2)});
 let cut=96+444*k;
 stroke(cc,[95,423,cut,423],'#e16e43',6);
 O.drawCursor(cc,cut,423,1.52);
 let edge=guide(cc,t,675,541,397,l/3.36);
 sprite(cc,t,edge,541,8,false,{pose:'march',emotion:fall>0?'shocked':'focus'});
 let line=LYRICS.find(v=>t>=v.start&&t<v.end);
 if(line){let split=line.zh.lastIndexOf('卷');
 DesktopType.drawLyricRuns(cc,{t,x:884,y:275,carrier:line.carrier,maxWidth:535,size:78,runs:[
 {text:line.zh.slice(0,split),style:'editorial_serif',fill:B,at:line.start-.05,enter:'slideUp'},
 {text:line.zh.slice(split),style:'ink_stamp',fill:U,size:88,at:line.start+.05,breakBefore:true}]})}
 })
},'B5','cut','detail');
})();
