// Replay collapses to a single unfinished message.
(()=>{
const {D,O,F,M,W,V,A,C,B,U,pi,L,S,H,R,T,K,E,P,save,stroke,poly,dot,band,spect,bg,desk,guide,mark,words,sprite,plate,sky,house,road,wheel,bike}=CUT;
const FX=F,{hash}=D;
  const screenRect = { x: 88, y: 248, w: 520, h: 288 };

  function room(c, t) {
    // warm dark wall
    const wall = c.createLinearGradient(0, 0, 0, 560);
    wall.addColorStop(0, '#17111D'); wall.addColorStop(0.55, '#241826'); wall.addColorStop(1, '#36222B');
    c.fillStyle = wall; c.fillRect(0, 0, 1280, 720);
    for (let x = 0; x < 1280; x += 48) { c.fillStyle = 'rgba(255,240,220,0.018)'; c.fillRect(x, 0, 24, 560); }
    FX.drawLightPool(c, 760, 420, 480, '#F2A85C', 0.24);

    // night window
    const wx = 842, wy = 40, ww = 398, wh = 316;
    c.fillStyle = '#231820'; c.beginPath(); c.roundRect(wx - 10, wy - 10, ww + 20, wh + 20, 10); c.fill();
    c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); c.translate(wx, wy);
    FX.drawPixelSky(c, ww, wh, { colors: ['#0A0F22', '#121A38', '#1E274E', '#2A3560'], bands: 20, y1: wh, dither: true });
    c.save();
    FX.drawPixelStars(c, t, { w: ww, maxY: wh * 0.7, count: 44, yMin: 8, seed: 11 });
    FX.drawPixelMoon(c, ww * 0.76, wh * 0.26, 26, { holeCol: '#0F1630', t });
    for (let i = 0; i < 11; i++) {
      const bh = 40 + hash(i * 7.3 + 2) * 120, bx = i * (ww / 11) + 2, bw2 = ww / 11 - 4;
      c.fillStyle = i % 2 ? '#0F1530' : '#141B38'; c.fillRect(bx, wh - bh, bw2, bh);
      for (let j = 0; j < 9; j++) if (hash(i * 13 + j * 3.1) > 0.42) {
        c.fillStyle = hash(i + j * 1.7) > 0.5 ? 'rgba(242,190,110,0.78)' : 'rgba(232,160,96,0.55)';
        c.fillRect(bx + 6 + (j % 3) * (bw2 / 3.4), wh - bh + 10 + Math.floor(j / 3) * 22, 6, 8);
      }
    }
    c.restore();
    c.restore();
    c.fillStyle = '#1E141B'; c.fillRect(wx + ww / 2 - 4, wy, 8, wh); c.fillRect(wx, wy + wh * 0.52 - 3, ww, 6);
    c.strokeStyle = 'rgba(255,220,180,0.12)'; c.lineWidth = 1; c.strokeRect(wx + 0.5, wy + 0.5, ww - 1, wh - 1);
    c.fillStyle = '#2A1B24'; c.beginPath(); c.roundRect(wx - 34, wy - 24, 34, wh + 56, 6); c.fill();

    // wooden desk
    const dg = c.createLinearGradient(0, 560, 0, 720);
    dg.addColorStop(0, '#5A3C2C'); dg.addColorStop(0.12, '#3E2A21'); dg.addColorStop(1, '#1F1512');
    c.fillStyle = dg; c.fillRect(0, 560, 1280, 160);
    c.fillStyle = 'rgba(255,206,150,0.26)'; c.fillRect(0, 560, 1280, 2);
    for (let j = 0; j < 5; j++) { c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, 584 + j * 28, 1280, 1); }

    // ---- MacBook: space-grey aluminium lid, bezel, hinge, base with thumb notch ----
    const lidG = c.createLinearGradient(0, 212, 0, 586);
    lidG.addColorStop(0, '#4E4E57'); lidG.addColorStop(0.5, '#33333A'); lidG.addColorStop(1, '#24242A');
    c.save(); c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 30; c.shadowOffsetY = 14;
    c.fillStyle = lidG; c.beginPath(); c.roundRect(58, 214, 580, 368, 16); c.fill(); c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(58.6, 214.6, 578.8, 366.8, 16); c.stroke();
    c.fillStyle = '#0D0D12'; c.beginPath(); c.roundRect(80, 238, 536, 308, 6); c.fill();
    c.fillStyle = '#1A1A1F'; c.fillRect(120, 578, 456, 8);
    const baseG = c.createLinearGradient(0, 584, 0, 610);
    baseG.addColorStop(0, '#5A5A63'); baseG.addColorStop(0.5, '#3A3A42'); baseG.addColorStop(1, '#1F1F24');
    c.save(); c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 18; c.shadowOffsetY = 8;
    c.fillStyle = baseG; c.beginPath(); c.roundRect(26, 584, 644, 24, 9); c.fill(); c.restore();
    c.fillStyle = '#141418'; c.beginPath(); c.roundRect(300, 584, 96, 7, 3.5); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(40, 586, 616, 1.5);
    FX.drawLightPool(c, 348, 604, 340, '#7FB0E8', 0.16);

    // ---- desk lamp + warm cone ----
    const lx = 760;
    c.strokeStyle = '#2A2026'; c.lineWidth = 10; c.lineCap = 'round';
    c.beginPath(); c.moveTo(lx, 560); c.lineTo(lx - 26, 420); c.lineTo(lx + 56, 318); c.stroke();
    c.fillStyle = '#2E2329'; c.beginPath(); c.ellipse(lx, 562, 42, 9, 0, 0, Math.PI * 2); c.fill();
    c.save(); c.translate(lx + 70, 330); c.rotate(0.46);
    c.fillStyle = '#C0784C'; c.beginPath(); c.roundRect(-34, -24, 68, 40, 10); c.fill();
    c.fillStyle = '#FFE2AE'; c.beginPath(); c.roundRect(-30, 10, 60, 10, 5); c.fill();
    c.restore();
    if (!window.NO_DECOR) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const cone = c.createLinearGradient(0, 340, 0, 640); cone.addColorStop(0, 'rgba(255,196,120,0.30)'); cone.addColorStop(1, 'rgba(255,170,90,0)');
      c.fillStyle = cone; c.beginPath(); c.moveTo(lx + 58, 344); c.lineTo(lx + 104, 352); c.lineTo(lx + 340, 640); c.lineTo(lx - 120, 640); c.closePath(); c.fill();
      c.restore();
    }
    FX.drawLightPool(c, lx + 140, 520, 300, '#FFB066', 0.32);

    // ---- books, mug, steam ----
    for (let k = 0; k < 3; k++) {
      c.fillStyle = ['#4A3A5A', '#7A4038', '#3F4A5C'][k];
      c.beginPath(); c.roundRect(1034, 572 - k * 22, 168 - k * 14, 18, 4); c.fill();
      c.fillStyle = 'rgba(255,238,206,0.45)'; c.fillRect(1040, 576 - k * 22, 148 - k * 14, 2);
    }
    c.fillStyle = '#D8CCB8'; c.beginPath(); c.roundRect(1006, 524, 42, 52, 8); c.fill();
    c.strokeStyle = '#D8CCB8'; c.lineWidth = 6; c.beginPath(); c.arc(1054, 548, 13, -Math.PI / 2, Math.PI / 2); c.stroke();
    c.fillStyle = '#3A2A22'; c.beginPath(); c.ellipse(1027, 528, 19, 5, 0, 0, Math.PI * 2); c.fill();
    if (!window.NO_DECOR) for (let k = 0; k < 2; k++) {
      c.strokeStyle = 'rgba(255,240,220,0.18)'; c.lineWidth = 3; c.beginPath();
      for (let yy = 0; yy < 34; yy += 4) c.lineTo(1020 + k * 14 + Math.sin(t * 2 + yy * 0.16 + k) * 5, 516 - yy);
      c.stroke();
    }
    c.fillStyle = 'rgba(255,214,150,0.32)'; c.fillRect(0, 559, 1280, 2);

  }
plate(42.48,(c,t,l)=>{
 desk(c,t,'照片',8,'clear_sky',false);
 let k=E(l,.11,2.52);
 for(let i=0;i<6;i++){
 let q=E(l,i*.16,.42+i*.16),a=E(l,1.81+i*.12,2.28+i*.12);
 if(q-a<.001)continue;
 let x=53+(i%3)*397, y=188+Math.floor(i/3)*226;
 save(c,()=>{c.translate(x+188,y+108);c.scale(q-a,q-a);
 O.drawWindow(c,-188,-108,376,213,{title:['村口','路上','瓜田','通话','停靠','回放'][i],titleH:23},(cc,x,y,w,h)=>{
 cc.save();cc.translate(x,y);cc.beginPath();cc.rect(0,0,w,h);cc.clip();cc.scale(w/W,h/V);
 if(i===1||i===4){road(cc,t,l*610,i===1?0:2);bike(cc,t,182+903*k,566,1.72)}
 else{sky(cc,t,100*l,i%4);
 let v=E(l,.22+i*.13,1.17+i*.18);
 if(i===0)house(cc,850,487,2.25,true);
 if(i===2)for(let j=0;j<7;j++)dot(cc,84+j*188,536,63,'#92ab67');
 if(i===3)spect(cc,t,62,290,1102,294);
 if(i===5)mark(cc,875,372,125,l>1.28);
 R(cc,0,491,W,8,0,'#f4d6a5');
 sprite(cc,t,430+106*v,491,15,i===2||i===5,{pose:'march',emotion:'happy'});
 if(i===3)sprite(cc,t,921-87*v,491,15,true,{pose:'reach',emotion:'happy'})
 }
 cc.restore()})
 })
 }
 words(c,t,640,107,995,88,false,'cutout_paper');
 O.drawCursor(c,263+754*k,601-320*Math.sin(k*pi),1.85);
},'D1','replay','grid');
function skyline(c,t,p){
 sky(c,t,p,2);for(let row=0;row<=1;row++){
 for(let i=0;i<21;i++){
 let x=(i*132+26200-p*(row?.94:.49))%2772-136;
 let y=423+row*105-145*H(i+101*row);
 R(c,x,y,127,750-y,0,row?'#181824':'#24253e');R(c,x+51,y-34,6,34,0,'#262435');
 for(let a=0;a<6;a++)for(let b=0;b<10;b++){
 let n=H(i*1001+a*15+b*70+row*3);if(n>.39)R(c,x+9+a*19,y+19+b*34,10,15,1,n>.72?'#db9f62':'#63505a')
 }
 }}
}
plate(45.27,(c,t,l)=>{
 let a=E(l,.14,2.28),pan=370*a;
 skyline(c,t,pan);
 O.drawMenuBar(c,{app:'聚焦',time:D.storyClock(t).text24,date:false});
 let x=143+a*915;
 poly(c,[x-40,626,x-261,50,x+192,50,x+40,626],'#ffd68220');
 F.drawLightPool(c,x,343,282,'#ffce85',.45);
 O.glassCard(c,168,107,945,155,39);
 c.beginPath();c.arc(243,179,27,0,pi*2);c.strokeStyle=C;c.lineWidth=6;c.stroke();stroke(c,[262,198,285,222],C,7);
 words(c,t,640,181,605,90,false,'accent_highlight');
 if(Math.floor(t*3)%2===1)R(c,823,145,4,77,0,A);
 O.drawSpinner(c,1016,184,25,t,A,5);
 guide(c,t,80,608,1120,a);
 sprite(c,t,x,608,11,false,{pose:'march',emotion:'focus',rot:.12});
},'D2','search','wide');
plate(47.96,(c,t,l)=>{
 skyline(c,t,370+l*47);
 let p=E(l,0,.43);
 save(c,()=>{c.translate(640,367);c.scale(.8+.2*p,.8+.2*p);
 O.drawWindow(c,-458,-225,916,435,{title:'通讯录   •   1 项结果',theme:'light'});
 dot(c,-225,8,144,'#bbc0c4');
 sprite(c,t,-225,86,14,true,{emotion:'happy',pose:'reach'});
 words(c,t,149,0,437,94,true,'accent_highlight');
 O.drawCursor(c,392-183*p,171-p*94,1.66);
 })
},'D3','found','close');
function empty(c,t,l){
 bg(c,t,'sunset_warm');O.drawMenuBar(c,{app:'语音备忘录',date:false,time:D.storyClock(t).text24});
 O.drawWindow(c,72,84,1136,521,{title:'07   /   回放  •  CUIHUA'},cc=>{
 let u=E(l,.08,2.33),q=E(l,2.23,3.14);
 F.drawLightPool(cc,337,359,377,'#dd8650',.35);
 F.drawLightPool(cc,942,356,299,'#a8c3fe',.25*(1-q));
 spect(cc,t,119,484,1047,79,91);
 let x=guide(cc,t,171,466,904,u);
 for(let i=0;i<4;i++){let r=67+i*19+band(t)*12;cc.beginPath();cc.arc(949,368,r,0,pi*2);cc.strokeStyle=F.rgba(C,.18*(1-q));cc.stroke()}
 if(q<1)sprite(cc,t,948,464,13,true,{pose:'idle',emotion:'sleepy',alpha:1-q});
 if(l>=2.23)F.emitBurst(cc,{at:51.27,x:948,y:371,count:65,shape:'pixel',speed:220,gravity:79,colors:['#a4b9d3','#e8d9c9'],life:1.35,seed:46},t);
 if(l<2.25)O.drawCursor(cc,x,447-107*Math.sin(u*pi),1.8);
 if(l>=2.25){let sx=1021-167*E(l,2.3,3.47);O.drawCursor(cc,sx,437,1.61)}
 });
}
plate(49.04,(c,t,l)=>{
 empty(c,t,l);
 let q=E(l,.10,1.55),a=E(l,2.46,3.36);
 sprite(c,t,257+155*q,464,13,false,{pose:l<1.48?'march':'reach',emotion:a>.5?'sleepy':'focus',rot:.13-.18*a});
 words(c,t,640,209,1069,79,false,'accent_highlight')
},'D4','monologue','medium');
plate(53.34,(c,t,l)=>{
 const f=1-E(l,0,2.55);
 F.drawLaptopRoomZoom(c,W,V,f,cc=>room(cc,t),cc=>{
 if(l<2.14)empty(cc,t,l+4.3);
 else {bg(cc,t,'twilight_dusk');mark(cc,640,373,102,true);guide(cc,t,170,564,940)}
 },{linear:true,screenRect,foregroundDraw(cc,e,r){
 let a=E(l,2.65,3.70),k=E(l,3.87,5.28);
 let startX=r.x+r.w*412/W,startY=r.y+r.h*464/V;
 let x=L(startX,813,a)+76*k,y=L(startY,621,a)-202*Math.sin(pi*a);
 let z=L(5.5,13,e)+a*2;
 sprite(cc,t,x,y,z,false,{pose:a>0&&k<1?'march':'idle',emotion:a>.8?'sleepy':'deadpan',rot:Math.sin(pi*a)*.23,shadow:a===0||a===1,sq:.08*P(t)});
 if(a===1){F.drawLightPool(cc,914,563,125,'#ffc784',.22+.11*k)}
 }});
 if(l<2.57){let x=640-257*(1-f);words(c,t,x,119+68*f,1033-410*(1-f),76,false,'accent_highlight')}
 else words(c,t,413,130,740,75,false,'editorial_serif');
 if(l>5.61)R(c,0,0,W,V,0,F.rgba('#191420',.8*E(l,5.61,6.55)))
},'D5','desk','pullback');
})();
