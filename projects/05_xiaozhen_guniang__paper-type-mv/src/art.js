// Rail paper / an illustrated travel journal, 1280 × 720. All positions in CSS pixels.
(() => {
  const N='#173645',K='#10273b',B='#277478',C='#89bbb1',P='#fff2d6',F='#eddbb9',Y='#f4b636',R='#d84732',M='#952e2d',S='#f5b67d',H='#472f32',A='#e68d62',PI=Math.PI,TAU=PI*2;
  const sin=Math.sin,cos=Math.cos,mix=(a,b,p)=>a+(b-a)*p, E=ease;
  let c,t;
  function g(x,y,rot,s,fn,flip=1){c.save();c.translate(x,y);c.rotate(rot);c.scale(s*flip,s);fn();c.restore()}
  function fade(alpha,fn){if(alpha<=0)return;c.save();c.globalAlpha*=Math.min(1,alpha);fn();c.restore()}
  function raised(fn,level=1){c.save();c.shadowColor='#21142358';c.shadowOffsetX=3*level;c.shadowOffsetY=8*level;c.shadowBlur=8*level;fn();c.restore()}
  function rect(x,y,w,h,col,r=0){c.fillStyle=col;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}}
  function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()}
  function path(d,col,stroke,width=2){let p=new Path2D(d);if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}if(col){c.fillStyle=col;c.fill(p)}}
  function rule(x,y,x2,y2,w,col){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  function type(a,x,y,px,col,font='serif',weight=800){c.textBaseline='middle';c.textAlign='center';c.fillStyle=col;c.font=weight+' '+px+'px '+font;c.fillText(a,x,y)}
  function clip(x,y,w,h,r,fn){c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();fn();c.restore()}
  function paper(x,y,w,h,col,id=1,jit=3){
    c.beginPath();
    for(let s=0;s<4;s++){
      const n=Math.ceil((s%2?h:w)/5);
      for(let i=0;i<n;i++){
        let u=i/n,b=jit*noise(i+112*s+id*172);
        c.lineTo(x+[w*u,w-b,w*(1-u),b][s],y+[b,h*u,h-b,h*(1-u)][s])
      }
    }
    c.closePath();c.fillStyle=col;c.fill()
  }
  function star(x,y,r,col,angle=0,n=5){
    c.beginPath();for(let i=0;i<n*2;i++){
      let a=angle+i*PI/n,rr=i%2?r*.43:r;c.lineTo(x+sin(a)*rr,y-cos(a)*rr)
    }
    c.closePath();c.fillStyle=col;c.fill()
  }
  function sun(x,y,r,col){oval(x,y,r,r,col);fade(.5,()=>{for(let i=0;i<32;i++)rule(x+cos(i*PI/16)*r*1.08,y+sin(i*PI/16)*r*1.08,x+cos(i*PI/16)*r*1.24,y+sin(i*PI/16)*r*1.24,2,col)})}
  function cloud(x,y,s,col=P){g(x,y,0,s,()=>{oval(0,0,80,22,col);oval(12,-16,37,29,col);oval(-23,-9,26,23,col);oval(65,4,33,17,col)})}
  function tape(x,y,a,w=155){g(x,y,a,1,()=>{paper(-w/2,-22,w,44,'#f4bd56ce',6,6);for(let i=-w/2+8;i<w/2-8;i+=15)rule(i,-17,i-5,17,2,'#ffeec258')})}
  // Texture follows the print substrate and is independent of the animation clock.
  const stock=document.createElement('canvas');stock.width=1280;stock.height=720;
  const grain=stock.getContext('2d'),im=grain.createImageData(1280,720);
  for(let i=0;i<im.data.length;i+=4){let v=noise(i+82)>.5?255:0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=noise(i)*27}
  grain.putImageData(im,0,0);
  for(let i=0;i<8300;i++){grain.fillStyle=i%2?'#ffffff26':'#2a170a19';grain.fillRect(noise(i)*1280,noise(i+10000)*720,1+noise(i+22)*5,1)}
  function desk(col){rect(0,0,1280,720,col);for(let i=0;i<1320;i+=41){rule(i,0,i,720,1,'#fff4d831');if(i<720)rule(0,i,1280,i,1,'#fff4d831')}}
  function hills(shift=0,dark=false){
    for(let j=0;j<3;j++){
      c.beginPath();c.moveTo(-20,790);
      for(let x=-20;x<=1310;x+=8)c.lineTo(x,305+j*76+sin((x+shift*(j+1))*.006+j*7)*72+noise(x)*5);
      c.lineTo(1310,790);c.fillStyle=(dark?[B,N,K]:[C,B,N])[j];c.fill()
    }
  }
  function village(x,y,s){
    g(x,y,0,s,()=>{for(let i=0;i<18;i++){
      let a=i*102,b=-50-noise(i)*103;
      rect(a,b,100,378,[F,P,S][i%3]);path('M'+(a-7)+' '+b+' l57 -48 57 48Z',i%2?R:M);
      for(let j=0;j<2;j++) rect(a+16+46*j,b+24,21,29,i%3===0?Y:N)
    }})
  }
  function clock(x,y,s,rot=0){
    g(x,y,rot,s,()=>{
      raised(()=>oval(0,0,87,87,N));oval(0,0,76,76,P);oval(0,0,68,68,F);oval(0,0,65,65,P);
      for(let j=0;j<12;j++)g(0,0,j*PI/6,1,()=>rule(0,-62,0,-53,4,N));
      rule(0,0,-28,-19,7,N);rule(0,0,16,-45,5,N);
      g(0,0,t*.45,1,()=>rule(0,12,0,-53,2,R));oval(0,0,6,6,R)
    })
  }
  // Bilateral puppet: native facing right; scarf/beret are identity anchors.
  function human(x,y,s,girl,dir,wave=0,walk=0,tear=0,nod=0,business=false){
    if(NO_CHAR)return;
    g(x,y,0,s,()=>{
      let coat=girl?business?B:R:N;
      const leg=(sign)=>g(sign*18,154,sign*walk*.49,1,()=>{
        path('M-11 0 L12 0 9 59 -10 59Z',girl?P:K);
        rect(-14,51,40,18,K,9);rect(-16,64,44,6,P,3)
      });
      leg(1);leg(-1);
      if(girl){
        path('M-45 69 Q-95 86 -97 130 Q-103 155 -120 164 Q-37 156 -23 81 Z',H,P,7);
        path('M-74 93 l-20 -21 -7 25 27 5 -7 23 25 -10Z',R)
      }else{
        g(-24,82,.13*sin(8*t),1,()=>path('M0 0 Q-33 1 -54 15 T-129 12 L-115 28 -127 42 Q-84 55 -48 40 T2 28Z',Y,P,4))
      }
      path(girl?'M-34 51 Q-45 83 -62 167 Q0 182 57 167 L35 65Z':'M-39 61 Q-59 111 -44 166 L47 166 36 61Z',coat,P,8);
      if(business){path('M-23 65 L8 115 29 69Z',P);rule(-40,148,42,148,6,N)}
      for(let j=0;j<2;j++)oval(12,119+20*j,3.8,3.8,Y);
      g(-33,91,.15+.15*sin(6*t),1,()=>{rect(-12,0,24,66,coat,11);oval(0,61,10,12,S);
        if(business){rect(-14,68,28,17,H,5);rect(-45,79,90,46,H,4);rule(-39,94,39,94,2,Y);rect(-5,88,10,11,Y)}
      });
      const a=1.42-2.5*wave+.18*sin(9*t)*wave;
      g(30,94,a,1,()=>{
        rect(-13,-15,85,31,P,15);rect(-10,-12,79,25,coat,12);rule(49,-10,49,10,4,Y);
        oval(74,0,15,11,S);oval(72,-8,6,8,S)
      });
      g(0,12,nod+.03*sin(4*t),1,()=>{
        oval(-4,-1,75,77,P);oval(-5,-1,71,73,H);
        oval(6,11,59,57,S);oval(-43,19,14,16,S);
        path(girl?'M-59 21 Q-72 -59 -8 -60 Q59 -64 66 -12 Q24 -14 6 -35 Q0 -3 -40 8 L-47 40Z':'M-48 23 Q-78 -6 -65 -48 L-85 -54 -43 -63 -52 -82 -9 -69 Q60 -85 70 -35 L57 -12 40 -31 12 -13 9 -30 Q-25 -12 -35 -13 L-43 17Z',H);
        if(girl){path('M-78 -27 Q-100 -82 -12 -88 Q61 -92 68 -51 L61 -41 Q-10 -51 -78 -27Z',R,P,5);
          rule(-12,-85,-17,-96,9,M);path('M-69 -27 Q-22 -57 59 -41',null,M,9);star(-39,-57,12,Y,.3)}
        const blink=(t+(girl?.24:0))%2.42<.105;
        for(let ex of [0,45]){
          if(blink)rule(ex-6,16,ex+6,16,4,H);
          else{oval(ex,12,5,8,K);oval(ex+2,10,1.7,2,P)}
          path('M'+(ex-8)+' 0 q6 -4 12 -2',null,H,2.3)
        }
        oval(-12,32,12,6,'#dc565575');oval(49,30,9,5,'#dc565575');
        path(tear>0?'M17 42 q6 -5 12 0':'M15 39 q9 7 15 -2',null,H,3);
        if(tear>0)fade(tear,()=>{
          for(let j=0;j<2;j++){let p=(.55*t+j*.42)%1;g(1+j*43,21+p*31,0,.7+sin(PI*p)*.6,()=>path('M0 -9 C-17 12 16 12 0 -9Z','#e0fcff'))}
        })
      });
      path('M-44 69 Q0 85 41 68 L39 86 Q-1 105 -43 87Z',girl?business?Y:P:Y)
    },dir)
  }
  function letter(ch,x,y,sz,i,active,angle,fill){
    g(x,y,angle,1,()=>{
      raised(()=>paper(-sz*.53,-sz*.62,sz*1.06,sz*1.24,fill,i+6,Math.min(5,sz*.065)),.7);
      type(ch,0,sz*.05,sz*.91,[N,R,M,B].includes(fill)?P:N,'"Songti SC",serif',900)
    })
  }
  // Lyrics are set in movable type. Reserve a single piece of paper per syllable.
  function lyric(i,x,y,s=56,a=0,scale=1.27){
    if(NO_LYRICS)return;
    const [start,end,words]=PROJECT.cues[i],headline=PROJECT.cards[i+1][2];
    if(t<start||t>end+.15)return;
    let items=[],len=0;
    words.forEach(([on,word],j)=>{
      let size=s*(word===headline?scale:1),active=t>=on&&t<(words[j+1]?.[0]??end);
      for(let ch of word){items.push({ch,size,on,active,hot:word===headline,x:len+size*.57});len+=size*1.14}
    });
    g(x,y,a,1,()=>items.forEach(({ch,size,on,active,hot,x},k)=>{
      const p=E(t,start+.009*k,start+.009*k+.14);
      const lift=sin(PI*segment(t,on,on+.22))*size*.15;
      letter(ch,x-len/2,(-1+p)*140-lift+size*.06*sin(k*2),size,k,active,.065*sin(k*4+3),active?Y:hot?R:P)
    }));
    SubtitleBus.push({kind:'paper',x:x-len/2-5,y:y-s*.96,w:len+10,h:s*1.92})
  }
  function intro(){
    desk(R);
    for(let i=0;i<44;i++)g(640,360,i*TAU/44-.05*t,1,()=>path('M0 0 L-37 810 42 810Z','#ffd88d21'));
    const grow=E(t,1.9,2.53), roll=-.078+.03*sin(t*2);
    g(640,360,roll,1+.03*t,()=>{
      raised(()=>paper(-503,-233,1006,466,P,12,7),2);
      paper(-483,-208,966,70,N,4);paper(-478,141,958,49,Y,5);
      for(let i=-410;i<440;i+=38){oval(i,-232,7,7,R);oval(i,232,7,7,R)}
      type('X I A O   Z H E N     •     0 5',-230,-171,26,P,'monospace');
      type('旧 车 票',342,-171,29,P);type('小  镇    —————    远  方',-140,168,25,N);
      if(!NO_LYRICS){
        Array.from('小镇姑娘').forEach((ch,i)=>{
          let p=.82+.18*E(t,i*.1,.35+i*.1);letter(ch,-338+166*i,3+sin(i*4)*12-(1-p)*505,145,i,1,.037*cos(i*3),i%2?R:N)
        });SubtitleBus.push({kind:'title',x:150,y:209,w:733,h:300})
      }
      for(let i=-107;i<122;i+=16)rule(260,i,260,i+6,3,B);
      g(365,61,-.26,1,()=>{for(let i=0;i<46;i++)rect(-70+3*i,0,1+noise(i)*2,40,N);type('N° 0521',0,62,20,N,'monospace')});
      tape(-426,200,-.31);tape(437,-217,.4)
    });
    clock(mix(1026,640,grow),mix(287,115,grow),mix(.76+.6*(1-E(t,.67,1.03)),.82,grow),mix(-.23,0,grow))
  }
  function platform(u){
    rect(0,0,1280,720,'#c0dfd4');sun(1005,271,107,Y);cloud(181+18*u,261,.95);cloud(1075-11*u,292,1.1);
    hills(5*u);village(-54,449,.9);
    paper(-15,536,1310,224,F);for(let i=-390;i<=1640;i+=166)rule(640+(i-640)*.72,540,i,723,2,'#b192686f');
    rect(0,532,1280,21,Y);rect(0,545,1280,5,N);
    for(let x of [132,1148]){
      rule(x,-30,x,535,42,N);rule(x-14,0,x-14,530,4,C);
      rect(x-37,484,74,55,K);rule(x,225,x+(x<640?200:-200),26,28,N)
    }
    paper(-8,-20,1300,89,N);rect(0,56,1280,8,R);
    for(let x=0;x<1280;x+=60)oval(x,66,30,13,N);
    rule(640,35,640,113,13,N);clock(640,115,.82+.05*sin(u*2));
    let boy=342+175*E(u,.12,1.87),girl=854-96*E(u,1,2.45);
    oval(boy,567,95,9,'#512d2240');oval(girl,567,95,9,'#512d2240');
    human(boy,320+4*cos(u*14),1.1,false,1,.58*E(u,1.44,2.4),sin(13*u)*(1-E(u,1.32,2.01)),0,.09*sin(3*u));
    human(girl,317+2*sin(5*u),1.1,true,-1,.58*E(u,.66,1.39),.5*sin(u*12)*sin(PI*segment(u,.97,2.48)),0,.13*sin(2*u));
    rect(895,464,49,49,N,13);rect(902,471,35,42,F,7);
    raised(()=>rect(848,486,145,90,M,13));rect(861,486,10,90,Y);rect(962,486,10,90,Y);star(919,531,19,P,.24);
    lyric(0,637,641,65,-.022)
  }
  function carriage(x,y,s,fn){
    g(x,y,0,s,()=>{
      rect(-210,-187,420,374,N,57);rect(-193,-170,386,340,F,42);clip(-180,-158,360,316,34,()=>{
        rect(-184,-164,368,325,C);fn();
        path('M-190 -85 L-74 -173 L-8 -173 -190 65Z M-180 105 L38 -171 61 -171 -180 138Z','#fff7e640')
      })
    })
  }
  function train(u){
    rect(0,0,1280,720,B);rect(0,397,1280,209,R);rect(0,386,1280,21,Y);
    const girl=647+302*E(u,.15,2.86);
    for(let i=-3;i<=2;i++)carriage(girl+475*i,258,1,()=>{
      rect(-180,50,380,120,M,24);if(i===0)human(5,-10,1.27,true,-1,.9+.09*sin(t*4),0,.1*E(u,1,2),.1);
      else{cloud(-172+u*50,3,.8);rect(-166,-160,48,257,P)}
    });
    paper(-10,553,1300,181,F);
    for(let x=0;x<1280;x+=102)rule(x,566,x-76,707,2,'#aa76662e');
    let boy=341+363*E(u,0,2.8);
    oval(boy,613,113,12,'#101c2454');
    human(boy,283+4*sin(t*19),1.45,false,1,.56+.24*E(u,.5,1.5),.77*sin(t*11),0,-.11);
    lyric(1,621,654,60,.014)
  }
  function windowScene(u){
    rect(0,0,1280,720,B);rect(0,599,1280,125,R);rect(0,586,1280,12,Y);
    carriage(855,371,1.86+u*.08,()=>{
      sun(94,-60,67,Y);cloud(150-68*u,-108,.8);
      village(-(u*281)%189-92,96,.58);
      human(12,8,1.65,true,-1,1-.71*E(u,1.31,2.64),0,E(u,1.47,2.41),.03+.24*E(u,.83,2.7))
    });
    for(let k=0;k<21;k++)oval(434,28+33*k,4,4,N);
    tape(115,169,-.21,154);tape(329,523,-.19);
    // Two torn strips bend around the changing portrait instead of sitting below it.
    const words=PROJECT.cues[2][2];
    if(!NO_LYRICS){
      let j=0;
      words.forEach(([at,w],i)=>Array.from(w).forEach(ch=>{
        let x=j<5?310:j<9?219:128,y=205+(j<5?j:j<9?j-5:j-9)*69;
        let high=t>=at&&t<(words[i+1]?.[0]??12.29);
        letter(ch,x+(1-E(u,0,.3))*-420,y,56,j,high,.06*sin(j),high?Y:i===4?R:P);j++
      }));
      SubtitleBus.push({kind:'paper',x:73,y:170,w:286,h:383})
    }
  }
  function engine(u){
    rect(0,0,1280,720,C);sun(912-18*u,230,116,Y);hills(191*u);
    for(let i=0;i<12;i++){let x=i*150-(u*370)%150-120;rect(x,577,32,172,N);rule(x,708,x+120,580,21,N)}
    rect(0,572,1280,23,K);rect(0,567,1280,7,P);
    let dx=219*u-119,exit=E(u,2,2.77);
    g(dx,0,0,1,()=>{
      rect(-720,280,853,234,R,12);rect(-720,437,853,22,Y);rect(-720,264,857,34,N,12);
      for(let i=-3;i<1;i++)carriage(18+215*i,368,.31,()=>{cloud(-40,44,.8)});
      rect(150,239,239,265,N);rect(181,267,103,115,Y,21);rect(305,267,51,115,Y,12);
      paper(123,222,293,34,R);rect(368,337,421,151,K,46);rect(430,313,93,83,N,18);
      rect(661,246,69,130,K);path('M638 213 H757 L732 263 H660Z',N);rect(633,209,128,19,R);
      rect(151,454,646,48,R,10);path('M752 496 h45 l49 64 h-58Z',M);
      oval(786,377,19,24,Y);
      for(let x of [227,371,514,656,5,-159]){
        g(x,510,x<100?u*9:u*8,1,()=>{
          oval(0,0,58,58,K);oval(0,0,48,48,B);for(let j=0;j<6;j++)rule(0,0,44*sin(j*PI/3),44*cos(j*PI/3),6,F);
          oval(0,0,13,13,Y)
        })
      }
    });
    for(let i=11;i>=0;i--){let f=(u*.68+i/12)%1;cloud(dx+689-1007*f,190-151*f+14*sin(t*5+i),.34+f*1.3+exit*10,P)}
    if(u<2.53)lyric(3,413,109,65,-.094)
  }
  function skyline(x,dy,dark=false){
    for(let j=0;j<2;j++)for(let i=0;i<17;i++){
      let a=-240+i*142-x*(j+1)%142,y=dy+235+j*193-noise(i+21*j)*246;
      rect(a,y,130,820,(dark?[N,K]:[C,B,N])[(i+j)%(dark?2:3)]);
      if(i%3===0){rect(a+31,y-35,69,45,B);rule(a+67,y-35,a+67,y-96,5,N)}
      for(let k=0;k<35;k++){
        let lit=noise(i*71+k)>.65;
        rect(a+10+k%5*23,y+19+Math.floor(k/5)*36,15,21,lit?Y:dark?'#224452':'#e8edcf85')
      }
    }
  }
  function city(u){
    desk(F);const p=E(u,0,.52);
    g(640+(p-1)*660,347+18*sin(u),-.18*(1-p)-.033,1,()=>{
      raised(()=>paper(-552,-293,1104,590,P,7,5),2);
      clip(-522,-266,1045,524,2,()=>{
        rect(-530,-276,1090,540,S);sun(216,-114,101,Y);
        g(-523,-248,0,1,()=>skyline(u*43,118));
        rect(-526,169,1050,172,N);rect(-526,180,1050,5,F);
        for(let i=0;i<14;i++)rule(-540+i*92,53,-540+i*92,170,6,N);
        rule(-542,53,552,53,11,N);
        g(29*u-104,-53+4*sin(11*t),0,1,()=>human(0,0,1.34,true,1,.16+.8*E(u,1.43,2.34),.7*sin(11*t),0,-.06,true))
      });
      tape(-448,-252,-.45);tape(453,251,-.29)
    });
    g(1092,137,.19,1,()=>{raised(()=>oval(0,0,83,83,R));star(0,0,60,P,-.15);star(0,0,39,Y,-.15)});
    lyric(4,640,628,68,-.035)
  }
  function field(u){
    rect(0,0,1280,720,K);
    for(let i=0;i<110;i++){
      let x=(i*197+15*u)%1337,y=noise(2*i)*659;
      star(x,y,2+noise(i+20)*6*(1+.38*sin(t*5+i)),i%3?P:Y,t*.4,4)
    }
  }
  function stars(u){
    field(u);skyline(u*12,473,true);
    const x=985-144*u,y=169+45*sin(2*u)+490*E(u,2.35,2.95);
    g(x,y,.39*u,1,()=>{
      for(let j=0;j<18;j++)g(0,0,j*PI/9,1,()=>rule(0,-131,0,-181+18*sin(j+t*5),4,F));
      raised(()=>star(0,0,128,P,.23));star(0,0,114,Y,.23);star(0,0,70,R,.23)
    });
    lyric(5,508,416,73,-.09,1.52)
  }
  function plane(x,y,rot,s){
    g(x,y,rot,s,()=>{raised(()=>path('M-97 -56 L101 0 -65 54 -56 3Z',P));
      path('M-55 2 L101 0 -42 27 -58 49Z',C);path('M-55 2 L101 0 -79 -8Z',F);star(-50,-21,12,R,.12)})
  }
  function wish(u){
    desk(B);raised(()=>paper(64,59,557,462,P,12));clip(87,83,508,410,0,()=>{
      field(u);sun(397,208,87,Y);hills(-u*5,true);
      rect(336,80,12,420,P);rect(85,318,512,12,P)
    });
    rect(0,537,1280,194,H);paper(-4,542,1296,184,M,6);for(let j=0;j<22;j++)rect(0,548+j*8,1280,2,'#421e222b');
    human(934,298,2.05,false,-1,.32+.42*E(u,1.6,2.31),0,.01,.23-.42*E(u,1.6,2.46));
    rect(0,544,1280,184,H);paper(-5,551,1297,167,M);
    rule(235,544,157,365,16,N);rule(157,365,294,260,16,N);oval(156,365,17,17,Y);rect(167,519,147,26,N,12);
    path('M257 345 L402 289 731 570 230 563Z','#fff4bc41');oval(357,320,25,24,Y);
    path('M220 347 Q218 248 292 249 Q365 224 409 304Z',Y,P,5);
    const fold=E(u,.88,1.86),fly=E(u,2.24,3.65);
    g(600,533,0,1,()=>{fade(1-fold,()=>paper(-168,0,337,83,F));plane(40-229*fly,-193*fly,-.1-.61*fly,1.41*fold+.001)});
    lyric(6,630,105,58,-.034)
  }
  function flight(u){
    field(u);sun(904,217,128,Y);hills(51*u,true);village(-119-19*u,530,1);
    const f=segment(u,0,2.5),x=296+806*f,y=349-166*sin(f*PI);
    c.setLineDash([14,10]);path('M-100 340 Q100 660 296 349 Q'+(296+404*f)+' '+(349-479*f)+' '+x+' '+y,null,P,4);c.setLineDash([]);
    plane(x,y,-.5*cos(PI*f),1.06+.36*cos(PI*f));lyric(7,533,451,86,-.12)
  }
  function portrait(x,y,rot,girl,s){
    g(x,y,rot,s,()=>{
      raised(()=>paper(-210,-214,420,437,P,21,7),1.45);
      clip(-191,-192,382,374,0,()=>{
        rect(-192,-192,385,377,girl?B:Y);sun(97,-84,82,girl?Y:P);
        cloud(-147,-70,1);human(0,-3+4*sin(3*t),1.55,girl,girl?-1:1,.28,0,0,.13*sin(3*t),girl)
      });
      for(let i=0;i<11;i++){oval(-184+i*37,-212,7,7,R);oval(-184+i*37,222,7,7,R)}
      tape(-97,-210,-.14)
    })
  }
  function pair(u){
    desk(R);let a=E(t,28.52,29.1),b=E(t,29.98,30.8);
    portrait(350,371,-.09, false,1.04-.35*a+.15*b);
    portrait(952,327,.085,true,.59+.46*a-.18*b);
    let q=E(t,27.4,30.92);
    c.setLineDash([8,10]);path('M437 434 C570 378 578 542 643 471 C700 410 568 402 644 475 Q680 522 833 386',null,Y,4);c.setLineDash([]);
    star(437+396*q,434-48*q+38*sin(q*PI),19,Y,t);
    lyric(t<29.04?8:9,t<29.04?842:392,t<29.04?560:154,127,t<29.04?.09:-.09)
  }
  // A few transitions reuse the departing prop as an entering edge.
  function bridge(){
    if(t>5.42&&t<6.12){
      const p=segment(t,5.42,6.12);
      const x=1710-2370*p;
      g(x,344,.036,1,()=>{
        raised(()=>paper(-368,-490,736,963,B,31,11));
        paper(-368,74,736,230,R);rect(-368,69,736,23,Y);
        carriage(0,-111,1.21,()=>{cloud(-112,-91,1);cloud(68,64,.58);})
      })
    }
    if(t>17.99&&t<18.77){
      const p=segment(t,17.99,18.77);
      const r=55+sin(PI*p)**5*1520;
      g(1092-260*p,137,1.9*p,1,()=>{
        raised(()=>star(0,0,r,P));star(0,0,r*.94,Y);star(0,0,r*.28,R)
      })
    }
    if(t>26.98&&t<27.71){
      const p=segment(t,26.98,27.71),x=2120-2790*p;
      g(x,355,-.116,1,()=>{
        raised(()=>paper(-606,-600,1212,1200,P,35,9));
        for(let i=0;i<24;i++)path('M-558 '+(i*49-580)+' l52 -21 v33 l-52 21 Z',i%2?R:B);
        rule(-155,-450,-155,450,4,B);
        for(let i=0;i<5;i++)rule(-44,i*84-84,502,i*84-84,4,N);
        star(388,-267,79,R);
      })
    }
  }
  const scenes={ticket:intro,station:platform,stage:train,window:windowScene,engine,city,stars,wish,flight,pair};
  MVTimeline.shots(PROJECT.cards.map(([a,b,title,no,key],idx)=>[a,(ctx,time,u)=>{
    c=ctx;t=time;c.lineCap='round';c.lineJoin='round';
    scenes[key](u);bridge();
    if(!NO_DECOR)c.drawImage(stock,0,0)
  },{plate:key,focus:title,shotSize:['insert','wide','medium','close','wide','wide','wide','medium','wide','insert','insert'][idx]}]));
})();
