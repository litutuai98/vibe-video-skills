// Time-independent pigment atlas. p5.brush lays actual wet blooms on neutral paper once per
// worker. Each scene recolors the masks and redraws animated edges and ink strokes on Canvas.
// ?wet=1 uses the uncached WebGL renderer for comparing hand-painted frames.
const Pigment=(()=>{
  const enabled=!location.search.includes('wet=1');
  const inkCache = new Map(), masks = [];
  let c;
  function cv(w,h){let q=document.createElement('canvas');q.width=w;q.height=h;return q}
  function init(){
    if(!enabled)return;
    const n=480;
    push();translate(-W/2,-H/2);
    boilSeed('paper-atlas');
    paint(rectPts(-60,-60,W+120,H+120),{wash:'#ffffff',ink:null});
    for(let i=0;i<8;i++){
      const x=n*(i%4+.5),y=n*(Math.floor(i/4)+.5);
      paint(ellPts(x,y,159,163,28,6+i),{fill:'#101010',fillOp:181+i*6,tex:.71,bleed:.32,ink:null});
      paint(ellPts(x-29,y-11,110,126,19,10),{fill:'#2A2A2A',fillOp:75,tex:.61,bleed:.28,ink:null});
    }
    flushBrush();pop();
    for(let i=0;i<8;i++){
      const q=cv(n,n),ctx=q.getContext('2d',{willReadFrequently:true});ctx.drawImage(drawingContext.canvas,n*(i%4),n*Math.floor(i/4),n,n,0,0,n,n);
      let id=ctx.getImageData(0,0,n,n),d=id.data;
      for(let j=0;j<d.length;j+=4){d[j+3]=255-d[j];d[j]=d[j+1]=d[j+2]=255}
      ctx.putImageData(id,0,0);masks.push(q);
      if(i===0)window.sampleBloom=q.toDataURL('image/png');
    }
    c=outX;
  }
  function pigment(col,i){
    const key=col+i;if(inkCache.has(key))return inkCache.get(key);
    const q=cv(300,300),x=q.getContext('2d');x.drawImage(masks[i],0,0,300,300);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,300,300);
    if(inkCache.size>53)inkCache.delete(inkCache.keys().next().value);inkCache.set(key,q);return q;
  }
  function stamp(x,y,a,b,col,alpha){
    let i=String(col).split('').reduce((n,a)=>n+a.charCodeAt(0),0)%8;
    c.save(); c.globalAlpha=alpha; c.drawImage(pigment(col,i),x-a*1.5,y-b*1.5,a*3,b*3); c.restore();
  }
  function outline(p,w,col,closed=false,br='ink'){
    if(!w||p.length<2)return;
    c.lineJoin='round';c.lineCap='round';c.strokeStyle=col;
    let width=w*(br==='inkfine'?2.6:br==='dry'?10:5.7);
    c.lineWidth=width*.88;c.beginPath();c.moveTo(...p[0]);
    for(let i=1;i<p.length;i++)c.lineTo(...p[i]);if(closed)c.closePath();c.stroke();
    c.globalAlpha=.59;c.lineWidth=.55*width;c.beginPath();
    let n=closed?p.length:p.length-1;
    for(let i=0;i<n;i++){
      let [x,y]=p[i],[a,b]=p[(i+1)%p.length],steps=Math.min(18,Math.max(1,Math.floor(Math.hypot(x-a,y-b)/9)));
      if(!i)c.moveTo(x,y);
      for(let k=1;k<=steps;k++)c.lineTo(lerp(x,a,k/steps)+jit(width*.32),lerp(y,b,k/steps)+jit(width*.32));
    }
    if(closed)c.closePath();c.stroke();c.globalAlpha=1;
  }
  function fill(p,o){
    if(p.length<2)return;
    if(o.wash||o.fill){
      c.beginPath();c.moveTo(...p[0]);
      for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.closePath();
      if(o.wash){c.fillStyle=o.wash;c.globalAlpha=(o.washOp??255)/255;c.fill();c.globalAlpha=1}
      if(o.fill){
        let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
        for(const [x,y] of p){x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}
        let a=(x1-x0)/2,b=(y1-y0)/2;
        if(a>6&&b>3){
          if(o.wash){c.save();c.clip()}
          stamp(x0+a,y0+b,a,b,o.fill,(o.fillOp??170)/(o.wash?440:300));if(o.wash)c.restore();
        }
      }
    }
    if(o.ink!==null)outline(p,o.sw??1,o.ink||PAL.ink,true,o.br);
  }
  function light(x,y,r,col,a){
    if(a<=0||window.NO_DECOR||r<1)return;
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=clamp(a)*.55;
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.45,col+'65');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  function drawAt(t){
    T=t;LETTERS=[];CAM=LAST_CAM=null;window.SubtitleBus.reset();BOILN=window.FREEZE_BOIL?0:Math.floor(t*BOIL);CLAWD_N=0;boilSeed('frame');noiseSeed(77);
    c.save();c.drawImage(paperG.canvas,0,0);drawWorld(t);c.restore();drawLetters(c);c.save();c.globalCompositeOperation='multiply';c.drawImage(grainC,0,0);c.restore();window.overlayHook(c,t);
  }
  return {init,enabled,fill,outline,light,drawAt,get ctx(){return c}};
})();
const artPush=()=>Pigment.ctx?Pigment.ctx.save():push(),artPop=()=>Pigment.ctx?Pigment.ctx.restore():pop();
const artTranslate=(x,y)=>Pigment.ctx?Pigment.ctx.translate(x,y):translate(x,y),artRotate=r=>Pigment.ctx?Pigment.ctx.rotate(r):rotate(r),artScale=(x,y=x)=>Pigment.ctx?Pigment.ctx.scale(x,y):scale(x,y);
