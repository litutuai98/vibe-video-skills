// Mist and dry brush belong to the land. Only the camera, boat and birds travel.
(() => {
  const ink='#233334',paper='#f4efdf';
  function stroke(c,points,w,col){
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
    c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function ridge(c,base,scale,seed,pan,color){
    const height=x=>scale*(.35+.24*Math.sin(x*.009+seed)+.17*Math.sin(x*.021+seed*1.7)+.13*Math.sin(.036*x+seed*.28)+.07*noise(x>>3)+.04*noise(x));
    const wash=c.createLinearGradient(0,base-scale,0,base);
    wash.addColorStop(0,color);wash.addColorStop(.65,color+'93');wash.addColorStop(1,color+'00');
    c.save();c.translate(-pan,0);
    for(let pass=0;pass<5;pass++){
      c.beginPath();c.moveTo(0,base);
      for(let x=0;x<=2048;x+=3)c.lineTo(x,base-height(x)+noise(x+pass*511)*pass*4);
      c.lineTo(2048,base);c.fillStyle=wash;c.globalAlpha=.32;c.fill();
    }
    for(let x=1;x<2048;x+=3){
      const y=base-height(x),len=noise(x+85)*(base-y)*.72;
      c.globalAlpha=.04+noise(x)*.17;
      stroke(c,[[x,y],[x-len*.21,y+len*.3],[x-.19*len,y+.5*len],[x-len*.48,y+len]],noise(x)*3,color);
    }
    c.restore();
  }
  function pine(c,x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);
    stroke(c,[[0,0],[9,-92],[41,-151],[36,-196],[89,-244]],8,ink);
    for(let i=0;i<8;i++){
      const a=i%2?-1:1,px=[34,37,39,40,43,56,68,88][i],py=-133-i*16;
      const end=px+a*(112-9*i);
      stroke(c,[[px,py],[end-a*14,py-8],[end,py-22]],4,ink);
      for(let j=0;j<80;j++){
        const dx=noise(j+i*17)*99-49;
        stroke(c,[[end+dx*.82,py-18],[end+dx,py-23-noise(j+80)*21+Math.abs(dx)*.22]],1.8,ink+'bd');
      }
    }
    c.restore();
  }
  function scene(c,t){
    c.fillStyle=paper;c.fillRect(0,0,1280,720);
    if(!NO_DECOR)for(let i=0;i<15000;i++){
      c.fillStyle='#8c734918';c.fillRect(noise(i)*1280,noise(i+19000)*720,1+i%5,1);
    }
    const pan=480*ease(t,0,11.6);
    c.fillStyle=PROJECT.sun;c.beginPath();c.arc(964-pan*.13,116,61,0,7);c.fill();

    ridge(c,396,389,4,pan*.17,'#879d98');
    ridge(c,452,375,7,pan*.44,'#566e70');
    ridge(c,484,321,2,pan*.78,'#263e40');
    // A quiet column of negative space for the title. Mist moves independently.
    const fog=c.createLinearGradient(0,0,369,0);
    fog.addColorStop(0,paper+'ed');fog.addColorStop(.38,paper+'ea');fog.addColorStop(1,paper+'00');
    c.fillStyle=fog;c.fillRect(0,0,370,487);
    for(let j=0;j<9;j++){
      c.save();
      c.translate((noise(j)*1600+1600-17*t)%1600-130,252+noise(j+100)*198);
      c.scale(1,.12);
      const mist=c.createRadialGradient(0,0,0,0,0,242);
      mist.addColorStop(0,paper+'90');mist.addColorStop(1,paper+'00');
      c.fillStyle=mist;c.fillRect(-243,-243,486,486);c.restore();
    }
    for(let i=0;i<145;i++){
      const x=(noise(i)*1500+1500-pan*.62-t*3)%1500-110,y=449+noise(i+940)*260;
      stroke(c,[[x,y],[x+noise(i+18)*116,y+1]],.4+noise(i),ink+'41');
    }
    for(let j=0;j<7;j++){
      const x=410+47*t-j*36,y=130+34*Math.sin(t*.7+j*.55)-j*4,v=9*Math.sin(4*t-j);
      stroke(c,[[x-11,y-v],[x,y],[x+13,y-v*.8]],2.4,ink);
    }
    const boat=229+59*t-pan*.46;
    c.save();c.translate(boat,536+4*Math.sin(2*t));c.rotate(.024*Math.sin(t*2));
    c.fillStyle=ink;c.fill(new Path2D('M-111 -11 Q0 11 115 -14 Q87 16 69 16 L-78 16Z'));
    c.fill(new Path2D('M-68 -2 Q-54 -71 1 -44 Q21 -33 28 -1Z'));
    for(let i=0;i<7;i++)stroke(c,[[-52+i*11,-6],[-44+i*10,-31]],1,paper+'83');
    if(!NO_CHAR){
      const reach=12*Math.sin(2*t);
      c.beginPath();c.arc(58+reach,-64,8,0,7);c.fill();
      stroke(c,[[48,-2],[51,-36],[58+reach,-58]],12,ink);
      stroke(c,[[53,-47],[78+reach,-34]],7,ink);
      stroke(c,[[88+reach,-79],[55-reach,40]],3,ink);
      c.fillStyle=PROJECT.sun;c.fillRect(47+reach,-59,22,6);
    }
    for(let i=0;i<9;i++)stroke(c,[[-100-i*8,19+i*3],[69-i*16,19+i*3]],1.3,ink+'76');
    c.restore();
    c.save();c.translate(1550-pan,0);
    c.fillStyle=ink;c.fill(new Path2D('M-145 720 L-84 657 -32 636 0 590 72 604 101 575 182 596 253 551 310 740Z'));
    for(let i=0;i<95;i++){
      const x=noise(i)*320-105,y=651-.28*x+noise(i+23)*46;
      c.fillStyle=ink;c.beginPath();c.ellipse(x,y,noise(i+26)*39,9,-.33,0,7);c.fill();
    }
    pine(c,79,610,1.35);pine(c,13,641,.72);c.restore();
    if(!NO_LYRICS){
      c.textAlign='center';c.fillStyle=ink;c.font='64px "Kaiti SC","Songti SC",serif';
      Array.from(PROJECT.title).forEach((ch,i)=>{
        c.globalAlpha=ease(t,6.9+.55*i,7.45+.55*i);c.fillText(ch,126,132+i*76);
      });
      if(t>6.9)SubtitleBus.push({kind:'title',x:84,y:68,w:84,h:PROJECT.title.length*76});
      c.globalAlpha=ease(t,10.15,10.36);c.fillStyle=PROJECT.sun;
      const y=90+76*PROJECT.title.length;
      c.fillRect(102,y,48,48);c.fillStyle=paper;c.font='34px serif';c.fillText(PROJECT.seal,126,y+36);
    }
  }
  MVTimeline.shots([0,4,8].map((t,i)=>[t,scene,{plate:'river',focus:['birds','oar','seal'][i],shotSize:'wide'}]));
})();
