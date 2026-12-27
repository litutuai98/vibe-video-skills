// 两座城，一颗星 · all coordinates are logical pixels. Use hard edges throughout.
(() => {
  const cv=document.createElement('canvas');
  cv.width=320; cv.height=180;
  const g=cv.getContext('2d'), I='#111128', D='#22203e', B='#353459', V='#565180',
    P='#a486ac', C='#ffe8ad', Y='#ffbf71', R='#d4505e', A='#77d7d9', H='#fff7d1';
  const {sin,cos,PI,round:r,abs,floor,min,max}=Math,TAU=PI*2;
  const n=noise, e=ease, mix=(a,b,k)=>a+(b-a)*k;
  function b(x,y,w,h,col=I){g.fillStyle=col;g.fillRect(r(x),r(y),r(w),r(h));}
  function d(x,y,radius,col){
    const R=r(radius); for(let k=-R;k<=R;k++){const w=floor(Math.sqrt(R*R-k*k));b(x-w,y+k,w*2+1,1,col);}
  }
  function l(x,y,X,Y,c,w=1){
    const a=max(1,r(max(abs(X-x),abs(Y-y))));
    for(let i=0;i<=a;i++)b(mix(x,X,i/a)-floor(w/2),mix(y,Y,i/a)-floor(w/2),w,w,c);
  }
  function scope(x,y,w,h,draw){
    g.save();g.beginPath();g.rect(r(x),r(y),r(w),r(h));g.clip();draw();g.restore();
  }
  function opacity(a,fn){g.save();g.globalAlpha*=max(0,min(1,a));fn();g.restore();}
  function halo(x,y,radius,col){
    if(NO_DECOR)return;
    for(let i=4;i>=1;i--)opacity(.055,()=>d(x,y,radius*i/4,col));
  }
  function star(x,y,s,bright=H){
    if(s<1)return;
    s=r(s);l(x-s,y,x+s,y,bright);l(x,y-s-1,x,y+s+1,bright);
    if(s>=3){b(x-1,y-1,3,3,bright);b(x,y,1,1,'#ffffff');}
    if(s>=6){
      for(let i=1;i<=s;i++)b(x-floor(s*.55*(1-i/s)),y+i,2*floor(s*.55*(1-i/s))+1,1,bright);
      for(let i=1;i<=s;i++)b(x-floor(s*.55*(1-i/s)),y-i,2*floor(s*.55*(1-i/s))+1,1,bright);
      b(x-1,y-1,3,3,H);
    }
  }
  function label(text,x,y,size,col=H){
    g.font='bold '+size+'px monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(text,r(x),r(y));
  }
  const night=['#161635','#21204a','#302956','#463867','#624871','#97619a','#c67999','#ffab95'];
  const dawn=['#474479','#636097','#8b76a7','#ad83ac','#d391a7','#f6afa6','#fec497','#ffdfad'];
  function sky(t,base=130,pal=night,drift=0){
    for(let i=0;i<pal.length;i++){
      const y=r(i*base/8);
      b(0,y,320,182-y,pal[i]);
      if(i)for(let k=0;k<320;k+=2){b(k,y,1,1,pal[i-1]);if(k%4===0)b(k+1,y-1,1,1,pal[i]);}
    }
    if(!NO_DECOR)for(let i=1;i<=144;i++){
      const x=(n(i)*340+340-drift*.03)%340-10,y=n(i+888)*base*.8;
      b(x,y,1,1,[P,B,V,C,H][floor((sin(t*3+i)+1)*2.45)]);
      if(i%15===0 && sin(i+t*3)>.32)star(x,y,1.1);
    }
  }
  function moon(x,y,R){
    halo(x,y,R*1.9,Y);d(x,y,R,C);d(x-1,y-2,R-2,H);
    for(const [dx,dy,s] of [[-.3,.32,.15],[-.1,.51,.08],[.55,-.35,.13],[-.45,-.42,.07],[.04,-.1,.06]])d(x+R*dx,y+R*dy,R*s,C);
  }
  function clouds(t,base,drift=0,col=V){
    for(let i=0;i<8;i++){
      const x=r((i*110+n(19+i)*120+t*(2+i%3)+480-drift*.1)%480)-120,y=r(base-n(i+36)*44);
      b(x,y,42+i*6,2,col); b(x+14,y-2,27+i*2,2,col);b(x-9,y+3,22,1,col);
      b(x+18,y-2,30+i*2,1,P);b(x+31,y+4,9,1,P);
    }
  }
  function hills(y,amplitude,drift,col,seed){
    for(let x=0;x<320;x++){
      const z=x+r(drift);
      const h=amplitude*(.67+.34*sin(.04*z+seed)+.18*sin(.131*z+seed)+.077*sin(.37*z));
      b(x,y-h,1,110,col);
    }
  }
  function houses(t,y,cam=0){
    for(let i=0;i<27;i++){
      const x=(i*21+600-r(cam)%600)%600-32,w=12+floor(n(i+33)*12),h=8+floor(n(i)*21),col=[B,D,'#292950'][i%3];
      if(x>320)continue;
      b(x,y-h,w,h,col);
      for(let k=0;k<5;k++)b(x-1+k,y-h-k,w+2-2*k,1,D);
      if(i%3===1)b(x+3,y-h-9,3,8,D);
      for(let j=0;j<w-5;j+=5)for(let k=0;k<h-5;k+=6)if(n(113+i*98+k+j)>.42){
        b(x+j+2,y-h+3+k,3,3,n(j+i*37+k)>.44?Y:P);
        b(x+j+2,y-h+3+k,1,2,H);
      }
    }
  }
  function town(t,cam=0){
    sky(t,130,night,cam);moon(234-cam*.08,49,28);clouds(t,95,cam);
    hills(131,45,cam*.17,B,1);hills(137,29,cam*.28,D,3);houses(t,138,cam*.42);
    b(0,138,320,55,B);
    for(let i=0;i<140;i++){
      const x=n(i)*320,y=139+n(i+9)*41;
      b(x+sin(i+4*t)*3,y,1+i%9,1,abs(x-234+cam*.08)<15?Y:i%2?V:D);
    }
  }
  function skyline(t,cam,lit=true){
    sky(t,133,lit?dawn:night,cam);
    if(lit){d(76,84,32,'#ffe6ae');d(76,81,29,H);}else moon(86,48,20);
    clouds(t,93,cam,lit?'#ffccaa':V);
    for(let layer=0;layer<2;layer++)for(let i=0;i<24;i++){
      const x=(i*23+576+layer*61-r(cam*(.45+.36*layer))%576)%576-39;
      if(x>320)continue;
      const w=13+floor(n(543+i)*18),y=133-floor(n(i+layer*28+44)*74)-layer*9;
      const wall=layer?B:lit?'#906b92':V;
      b(x,y,w,140-y,wall);b(x,y,3,140-y,layer?V:P);b(x+4,y-4,w-8,4,wall);
      if(i%2){b(x+6,y-14,1,13,wall);b(x+6,y-15,1,1,sin(i+t*4)>0?Y:R);}
      for(let u=4;u<w-3;u+=4)for(let j=y+2;j<134;j+=5)b(x+u,j,2,3,n(37*i+u*j)>.7?(i%2?C:Y):layer?V:'#705789');
    }
    for(let i=0;i<5;i++){
      const x=239-r(.8*cam);
      b(x+3*i,64-i*9,42-6*i,70+i*9,B);
      b(x+2+3*i,65-i*9,2,9,Y);b(x+36-3*i,65-i*9,2,9,P);
    }
    for(let i=0;i<5;i++)b(250+i*5-r(.8*cam),65-min(i,4-i)*8,2,56,V);
    b(259-r(.8*cam),8,1,22,B);star(259-r(.8*cam),8,2);
  }
  // Distant bridge, lit windows brighten the valley when the engine passes.
  function bridge(t,start,end){
    const p=e(t,start,end),cam=40*p;
    town(t,cam);
    b(0,117,320,5,I);b(0,117,320,1,V);
    for(let x=-r(cam);x<338;x+=49){
      b(x,119,8,42,I);b(x+2,122,1,38,B);
      for(let i=0;i<10;i++){b(x+7,121+i,10-i,1,I);b(x+39+i,121+i,10-i,1,I);}
    }
    const x=28+488*segment(t,start,end);
    for(let i=1;i<6;i++){
      const k=x-i*37-10;
      b(k,104,35,12,I);b(k+2,103,31,1,V);b(k,112,35,1,R);
      for(let j=0;j<6;j++)b(k+2+5*j,106,3,4,(i+j)%3?Y:C);
    }
    b(x-42,105,40,10,I); b(x-42,99,13,12,I);b(x-39,101,6,4,Y);
    b(x-11,97,6,11,I);b(x-13,97,10,3,I);halo(x-1,108,18,Y);d(x-1,108,2,H);
    for(let i=0;i<26;i++){
      const age=(i/26+t*.84)%1;
      opacity(.76*(1-age),()=>d(x-8-age*104,95-age*49+sin(i)*4,4+age*11,P));
    }
  }
  // Sprites face local +x. A target in screen space locks wrists on contact.
  const skin='#ffc68f',peach='#dc836e',hair='#2d1b39',shine='#683855';
  function person(t,x,y,s,dir,girl,opt={}){
    if(NO_CHAR)return;
    const coat=girl?(opt.work?'#9f4770':'#d74960'):'#406595';
    const shade=girl?'#702c53':'#253c65',light=girl?'#ff9382':'#789cc9';
    const step=opt.walk||0,blink=opt.closed||((t+(girl?.24:1.63))%3.4<.12);
    g.save();g.translate(r(x),r(y));g.scale(dir*s,s);
    const bob=opt.walk?-(abs(sin(step))>.68?1:0):0;
    // Feet plant on the nearest integer on the ground plane.
    for(const side of [-1,1]){
      const knee=side*(3+r(4*sin(step))),foot=side*3+r(6*sin(step)*side);
      const height=-3-(step?max(0,r(cos(step)*side*4)):0);
      l(3*side,-12+bob,knee,-8+bob,I,5);l(knee,-8+bob,foot,height,I,4);
      l(3*side,-12+bob,knee,-8+bob,side>0?V:B,3);
      l(knee,-8+bob,foot,height,side>0?V:B,2);
      b(foot-2,height,7,3,I);b(foot+1,height,3,1,light);
    }
    g.translate(0,bob);
    if(girl){
      for(let j=0;j<10;j++)b(-11-j,-34+j*2,6+j,7,hair);
      for(let i=0;i<16;i++)b(-9-i,-27+r(1.5*sin(t*5+i*.4))-i%2,5,max(1,9-i*.5),i<10?hair:I);
    }
    // Body, seam, collar and strap.
    b(-7,-25,14,16,I);b(-6,-24,12,14,shade);b(-4,-24,10,12,coat);
    if(girl){b(-8,-14,17,5,I);b(-7,-14,15,4,shade);b(-3,-14,11,3,coat);}
    b(4,-21,2,10,light);b(3,-20,1,8,shade);
    b(2,-18,1,1,C);b(2,-14,1,1,C);
    if(opt.work){
      b(0,-23,4,5,H);b(1,-18,2,1,H);l(-4,-22,0,-15,P,1);b(-1,-16,4,4,I);b(-1,-16,3,3,C);
    }else{
      const band=girl?C:A;
      b(-7,-26,15,4,I);b(-6,-25,13,3,band);b(-5,-25,4,1,H);
      for(let j=0;j<15;j++)b(-7-j,-25+r(2*sin(t*5+j*.45))+(j>>2),1,3,j%6===5?H:band);
    }
    if(opt.case){
      l(-6,-21,-9,-12,I,5);l(-6,-21,-9,-12,shade,3);
      b(-13,-12,8,4,I);b(-17,-10,15,10,I);b(-16,-9,13,7,'#874455');b(-16,-7,13,1,peach);b(-10,-7,2,2,Y);
      b(-11,-14,4,3,skin);
    }
    g.save();g.translate(r(opt.lean||0),r(opt.down||0));
    // Hair cap with individual rim and specular streaks.
    b(-9,-41,18,13,I);b(-10,-39,20,8,I);b(-6,-43,12,3,I);
    b(-4,-44,7,2,I);b(-8,-40,17,12,hair);b(-6,-42,12,5,hair);
    b(-8,-40,3,2,shine);b(-5,-42,10,2,shine);b(5,-41,2,1,light);
    b(-6,-36,16,9,I);b(-4,-31,12,6,I);
    b(-5,-36,14,8,peach);b(-3,-35,12,7,skin);b(-3,-29,10,3,skin);
    b(-7,-32,3,3,peach);b(-7,-33,2,2,skin);
    b(-6,-38,5,6,hair);b(-5,-38,9,3,hair);b(2,-36,2,2,hair);b(7,-37,3,2,hair);
    if(girl){
      b(-10,-32,4,8,hair);b(-7,-29,2,5,shine);b(-9,-35,1,4,shine);
      star(-6,-36,2.2,C);b(-6,-36,1,1,H);
    }else{
      b(-7,-45,3,4,hair);b(-9,-44,3,2,I);b(-11,-40,4,3,hair);b(6,-40,5,3,hair);
      b(8,-38,3,2,I);b(-3,-40,4,1,shine);
    }
    for(const ex of [0,7]){
      const eye=ex+(opt.look||0);
      if(blink)b(eye-1,-31,3,1,I);
      else{b(eye,-33,2,3,I);b(eye,-33,1,1,H);}
      b(ex-1,-29,2,1,'#f38a76');
      if(opt.tear>0){
        const length=r(6*opt.tear);
        b(eye,-30,1,length,'#b7edff');b(eye,-30+length,1,1,H);
      }
    }
    b(3,-28,2,1,shine);
    if(opt.smile){b(2,-29,1,1,shine);b(5,-29,1,1,shine);}
    g.restore();
    const [tx,ty]=opt.hand?[(opt.hand[0]-x)/(s*dir),(opt.hand[1]-y)/s-bob]:[3+r(5*sin(step)),-13];
    const ex=(tx-4)/2,ey=(-20+ty)/2+max(0,4-abs(tx-3)*.18);
    l(-4,-21,ex,ey,I,6);l(ex,ey,tx,ty,I,5);
    l(-4,-21,ex,ey,shade,4);l(ex,ey,tx,ty,coat,3);
    b(-5,-22,4,2,light);
    b(tx-2,ty-2,5,5,I);b(tx-1,ty-2,3,4,skin);b(tx-1,ty-2,3,1,C);
    if(opt.wave){b(tx-1,ty-4,3,3,skin);b(tx+2,ty-2,1,2,skin);}
    g.restore();
  }
  function clock(t,x,y,R){
    d(x,y,R+3,I);d(x,y,R+1,Y);d(x,y,R,D);d(x,y,R-2,C);
    for(let i=0;i<12;i++){const a=i*PI/6;b(x+(R-4)*sin(a),y-(R-4)*cos(a),1,1,D);}
    l(x,y,x-R*.43,y-R*.2,D,2);l(x,y,x+R*.44,y-R*.52,I,2);
    l(x,y,x+(R-4)*sin(t*.75),y-(R-4)*cos(t*.75),R>16?Rcolor:'#9b4855');d(x,y,1,I);
  }
  const Rcolor='#b84d4f';
  function station(t,cam){
    sky(t);moon(242-cam,58,31);clouds(t,91,cam);
    hills(126,40,cam*.28,B,1);houses(t,131,cam*.6);
    b(0,129,320,51,D);b(0,131,320,3,V);b(0,135,320,2,C);
    for(let j=-10;j<320;j+=9)b(j,135,3,2,Y);
    for(let j=-20;j<352;j+=28)l(j,139,j-17,180,I);
    b(0,146,320,1,I);b(0,171,320,1,I);
    for(let x=-cam+23;x<341;x+=232){
      b(x-5,8,11,124,I);b(x-3,9,2,118,B);
      b(x+2,9,1,118,V);b(x-8,125,17,7,I);
      for(let k=-1;k<=1;k+=2)l(x,50,x+32*k,18,I,4);
    }
    b(0,0,320,18,I);b(0,18,320,2,B);b(0,21,320,2,I);
    for(let x=-cam-35;x<330;x+=45){
      b(x,3,41,4,D);b(x,13,34,2,D);b(x,18,2,9,I);
      if(x>100&&x<208)continue;
      b(x-7,26,17,3,I);b(x-5,29,13,3,C);halo(x,32,18,Y);
    }
    b(65-cam,20,2,19,I);clock(t,66-cam,48,13);
    b(14-cam,101,74,4,D);b(17-cam,107,71,5,D);b(14-cam,115,76,4,I);b(17-cam,119,4,11,I);b(83-cam,119,4,11,I);
  }
  function opening(c,t){
    bridge(t,0,2.53);
    if(!NO_LYRICS){
      const a=e(t,0,.25)*(1-e(t,2.03,2.42));
      opacity(a,()=>{label('小 镇 姑 娘',86,48,22,I);label('小 镇 姑 娘',85,46,22,H);star(22,45,2);star(149,45,2);});
    }
  }
  function meeting(c,t){
    const p=e(t,2.53,4.32),cam=r(mix(-10,12,e(t,2.53,5.86)));
    station(t,cam);
    const a=mix(94,134,p),z=mix(218,186,p),reach=e(t,4.05,5.5);
    person(t,a,134,2,1,false,{walk:p<1?p*TAU*1.5:0,hand:[mix(a-3,160,reach),mix(108,94,reach)],smile:true});
    person(t,z,134,2,-1,true,{walk:p<1?p*TAU:0,hand:[mix(z+4,160,reach),mix(108,94,reach)],case:true,smile:true});
  }
  function parting(c,t){
    const p=e(t,6.46,7.52),door=e(t,7.5,8.54);
    station(t,27);
    b(0,0,320,140,D);b(72,0,176,140,'#764561');b(78,6,164,132,'#d77a73');b(84,11,152,118,'#eda278');
    for(let side of [-1,1]){
      const x=160+side*(56+24*p);
      person(t,x,188,4,-side,side===1,{hand:[160+side*p*61,106+17*p],down:p*2,closed:p>.68});
    }
    for(let side of [-1,1]){
      const x=side<0?-160*(1-door):320-160*door;
      b(x,0,160,180,I);b(x+3,0,154,180,'#416b77');b(x+8,0,144,180,'#335065');
      b(x+17,13,126,79,D);b(x+21,17,118,71,B);b(x+5,119,150,4,Y);b(x+5,126,150,2,Y);
      for(let j=0;j<2;j++)l(x+33+j*11,82,x+72+j*11,24,V,6);
      b(x+19,102,120,1,V);
    }
  }
  function windowScene(c,t){
    const go=e(t,11.46,12.29),x=r(174+go*166),hand=e(t,8.61,9.87);
    b(0,0,320,180,'#26405a');b(0,133,320,8,Y);b(0,146,320,2,Y);
    for(const wx of [x-244,x]){
      b(wx-115,8,230,120,I);b(wx-112,11,224,114,V);
      scope(wx-108,15,216,106,()=>{
        b(wx-108,15,216,106,'#92576b');b(wx-108,30,216,92,'#cc796a');
        for(let j=0;j<6;j++){b(wx-103+j*44,31,38,63,D);b(wx-100+j*44,35,32,53,V);}
        if(wx===x){
          person(t,x+17,195,4,-1,true,{hand:[x-30-hand*27,113-48*hand],wave:true,down:e(t,10.21,11.7)*2,tear:e(t,10.63,11.68),closed:t>11.14,look:0});
        }
        opacity(.22,()=>b(wx-110,15,221,110,'#699fbf'));
        for(let q=0;q<3;q++)opacity(.03,()=>l(wx-115+q*93-9*(t-9),124,wx-49+q*93-9*(t-9),12,H,q===1?4:11));
        for(let i=0;i<46;i++){
          const u=wx-106+210*n(120+i),v=15+(n(503+i)*106+t*(i%6+1))%106;
          b(u,v,1,2,'#bbd8da');b(u+1,v+2,1,1,V);
        }
      });
    }
    person(t,48,193,3,1,false,{hand:[84,105-31*e(t,9.3,10.24)+31*go],wave:true});
  }
  function engine(c,t){
    const u=t-12.29,p=e(u,0,2.72),x=r(150+269*p);
    sky(t);moon(238,53,30);clouds(t,89);hills(126,35,37*p,B,4);
    houses(t,126,64*p);b(0,126,320,54,D);b(0,130,320,2,V);b(0,134,320,2,Y);
    const shift=r(70*p);
    for(let i=-50;i<400;i+=35)b(i-shift,139,31,1,B);
    for(let i=1;i<6;i++){
      const k=x-126-i*81;b(k,56,79,62,I);b(k+2,58,75,54,'#385267');
      b(k+3,101,73,2,Y);b(k+2,56,76,2,V);
      for(let j=0;j<3;j++){b(k+5+j*24,64,21,29,D);b(k+7+j*24,66,17,23,Y);b(k+7+j*24,67,17,12,C);d(k+13+j*24,82,4,B);b(k+8+j*24,86,11,4,B);}
    }
    b(x-130,51,48,60,I);b(x-134,49,55,4,I);b(x-126,54,40,45,D);
    b(x-121,60,30,24,Y);b(x-107,60,3,24,I);b(x-119,86,28,8,R);
    b(x-91,68,88,42,I);b(x-89,72,83,30,B);b(x-88,75,82,6,V);b(x-83,77,64,1,P);
    b(x-29,43,14,28,I);b(x-32,42,20,5,I);b(x-25,48,3,20,V);
    b(x-130,105,135,6,R);b(x-131,104,133,2,Y);
    for(let i=0;i<4;i++)b(x-78+i*21,69,3,35,I);
    halo(x+1,83,25,Y);d(x,83,6,I);d(x,83,4,C);
    const turn=(x-150)/11;
    for(let j=0;j<4;j++){
      const cx=x-19-29*j;d(cx,115,13,I);d(cx,115,10,V);d(cx,115,8,D);
      for(let k=0;k<6;k++)l(cx,115,cx+9*sin(turn+TAU*k/6),115-9*cos(turn+TAU*k/6),V,2);
      d(cx,115,3,Y);
    }
    b(x-106+6*cos(turn),115+6*sin(turn),88,3,C);
    for(let i=0;i<36;i++){
      const a=(i/36+.7*t)%1;
      opacity(1-a,()=>d(x-23-114*a,40-46*a+sin(i*24)*6,4+16*a,i%2?P:'#dec8cb'));
    }
    const run=e(u,0,1.8);
    person(t,62+95*run,145,2,1,false,{walk:run<1?run*TAU*3:0,hand:[84+95*run,106-11*sin(run*PI)],down:e(u,1.7,2.6)*3});
    for(let i=0;i<42;i++){
      const age=e(t,14.29+n(i)*.10,15.03);
      if(age>0)d(350+50*n(i+404)-age*(110+i*8),-26+n(i+27)*206,age*50,i%3?'#f3d7d7':'#f8e3dc');
    }
  }
  function office(c,t){
    const k=e(t,15.03,18.38),cam=50*k;
    skyline(t,cam);
    b(0,129,320,51,D);b(0,129,320,2,Y);b(0,138,320,2,V);
    for(let i=-58;i<380;i+=38)l(i-r(cam),131,i-16-r(cam),180,B);
    for(let i=0;i<3;i++)b(0,137+i*12,320,1,B);
    for(let i=-32;i<430;i+=91){
      const x=i-r(cam);
      b(x,0,8,131,I);b(x+1,0,3,130,B);b(x+6,0,1,130,Y);
      opacity(.17,()=>{l(x+11,118,x+79,2,H,5);l(x+18,118,x+86,2,H,2);});
    }
    b(0,0,320,12,I);b(0,12,320,2,B);b(0,117,320,2,I);
    for(let x of [26-r(cam*1.35),324-r(cam*1.35)]){
      b(x-9,114,18,22,shadePot);b(x-12,113,24,5,V);
      for(let i=0;i<7;i++){const dx=(i-3)*5;l(x,112,x+dx,87+abs(dx),I,4);l(x+2,112,x+dx+2,87+abs(dx),'#46888b',2);}
    }
    const u=e(t,15.05,17.68),x=r(77+105*u);
    person(t,x,138,2,1,true,{work:true,walk:u<1?u*TAU*3:0,case:true,smile:true,down:-e(t,17.28,18.17)*2});
    opacity(1-e(t,15.03,15.39),()=>b(0,0,320,180,'#f3d7d7'));
    opacity(e(t,17.52,18.38)*.43,()=>b(0,0,320,180,D));
  }
  const shadePot='#914963';
  function comet(t,x,y,scale){
    halo(x,y,scale*3,Y);star(x,y,scale,Y);star(x,y,scale*.58,H);
    for(let i=0;i<16;i++){
      const u=(n(i*32)+2*t)%1,v=i*2.4;
      opacity(1-u,()=>b(x+cos(v)*u*scale*4,y+sin(v)*u*scale*4,2,2,C));
    }
  }
  function stars(c,t){
    skyline(t,51,false);
    b(0,135,320,45,D);b(0,135,320,3,V);b(0,141,320,2,I);
    b(0,116,320,3,I);for(let i=0;i<320;i+=26)b(i,118,2,17,I);
    const p=e(t,18.38,20.34);
    person(t,102,145,2,1,true,{work:true,case:true,hand:[106+20*p,118-31*p],down:-2*p,look:0,smile:true});
    const x=124+74*p,y=88-54*p;
    for(let i=0;i<8;i++){
      const q=e(t-.075*i,18.38,20.34);star(124+74*q,88-54*q,3-i*.25,Y);
    }
    for(let i=0;i<23;i++){
      const a=i*2.4,q=e(t,19.07+.037*i,20.25+.031*i);
      const x0=198+(40+54*n(i))*cos(a)*q,y0=36+(18+28*n(i+95))*sin(a)*q;
      if(q>.1)star(x0,y0,q*(1.87+sin(8*t+i)),i%2?H:Y);
    }
    comet(t,x,y,3+p*(6+2*sin(t*9)));
  }
  function prayer(c,t){
    const u=e(t,21.27,22.62),q=e(t,22.86,24.91);
    sky(t,156);moon(239,55,28);clouds(t,98);hills(139,55,8,B,4);houses(t,145);
    b(0,145,320,36,D);b(33,0,10,145,I);b(35,0,2,145,B);b(0,0,320,7,I);
    l(38,38,78,4,I,5);b(78,0,3,30,I);clock(t,79,40,21);
    const hand=[167+11*q,98-26*u];
    person(t,133,159,3,1,false,{closed:q<.55,lean:2*u*(1-q),down:3*u*(1-q),hand});
    comet(t,hand[0]+3+19*q,hand[1]-10-44*q,3+3*q);
    for(let i=0;i<40;i++){
      const p=(n(i)+t*.33)%1;
      b(n(35+i)*320,144-88*p,1,1,p<.7?Y:P);
    }
  }
  function apart(c,t){
    const reach=e(t,24.92,25.64),drop=e(t,26.14,27.37);
    scope(0,0,160,180,()=>station(t,7));
    scope(160,0,160,180,()=>{skyline(t,22);b(160,134,160,46,D);b(160,120,160,3,I);b(160,134,160,2,Y);});
    b(159,0,2,180,C);
    for(const side of [-1,1]){
      const x=160+side*(53+20*drop),a=reach*(1-drop);
      person(t,x,152,3,-side,side===1,{work:side===1,hand:[mix(x,160+side*3,a),mix(111,92,a)],wave:true,smile:true,closed:drop>.61});
    }
    comet(t,160,91-drop*92,reach*5);
    opacity(drop,()=>b(160,0,160,180,I));
  }
  function question(c,t){
    sky(t,155);moon(223,54,39);clouds(t,113);hills(148,42,0,B,7);houses(t,159);
    const p=e(t,27.42,28.98);
    person(t,117,236,5,1,false,{closed:t>28.15,down:3*p,lean:2*p,hand:[172,105+p*61]});
    for(let j=0;j<11;j++)opacity(1-p,()=>star(167+sin(2*j)*p*54,90+cos(2*j)*p*70,3*(1-p),C));
    b(0,160,320,20,D);
  }
  function end(c,t){
    town(t);b(0,117,320,10,I);b(0,116,320,1,V);b(0,106,320,1,D);
    for(let i=0;i<320;i+=13)b(i,107,1,10,I);
    for(let i=10;i<320;i+=63)b(i,124,9,49,I);
    person(t,112,117,1,1,false,{down:1});
    const p=e(t,29.04,30.88);
    l(144+94*p,4+32*p,145+94*p+14*sin(PI*p),5+32*p+4*sin(PI*p),C);star(145+94*p+14*sin(PI*p),5+32*p+4*sin(PI*p),1+3*sin(PI*p));
    opacity(e(t,30.65,31.08)*.63,()=>b(0,0,320,180,I));
  }
  const cuts=[
    [0,opening,'bridge','engine','wide'],[2.53,meeting,'platform','couple','full'],
    [5.86,parting,'door','hands','close'],[8.56,windowScene,'glass','eyes','close'],
    [12.29,engine,'track','pursuit','medium'],[15.03,office,'office','briefcase','full'],
    [18.38,stars,'skyline','star','wide'],[21.27,prayer,'clock','wish','medium'],
    [24.92,apart,'cities','hands','split'],[27.42,question,'moon','boy','close'],
    [29.04,end,'bridge','alone','wide']
  ];
  MVTimeline.shots(cuts.map(([at,fn,plate,focus,shotSize])=>[at,(ctx,t)=>{
    g.reset();g.imageSmoothingEnabled=false;
    fn(g,t);
    ctx.imageSmoothingEnabled=false;ctx.drawImage(cv,0,0,1280,720);
  },{plate,focus,shotSize}]));
})();
