// Each registered shot is a pure function of scene time. Times are seconds.
function segment(t,a,b) { return Math.min(1,Math.max(0,(t-a)/(b-a))); }
function ease(t,a,b) { const p=segment(t,a,b); return p*p*(3-2*p); }
function noise(i) { const n=Math.sin(i*13.125+4.1)*43758.545; return n-Math.floor(n); }
const flags=new URLSearchParams(location.search);
window.NO_DECOR=flags.has('nodecor');
window.NO_LYRICS=flags.has('nolyrics');
window.NO_CHAR=flags.has('nochar');

(() => {
  const W=1280,H=720, SHOTS=[], boxes=[];
  window.SubtitleBus={getBoxes:()=>boxes, push:box=>boxes.push(box)};
  function shots(list) {
    SHOTS.push(...list);
    SHOTS.sort((a,b)=>a[0]-b[0]);
  }
  // A cue consists of [start, end, [[absolute word onset, text], ...]].
  // A single untimed phrase should stay intact. Never invent word timings.
  function caption(ctx,t) {
    if(NO_LYRICS || flags.has('nosub') || boxes.length) return;
    const cue=PROJECT.cues.find(([a,b])=>a<=t && t<b);
    if(!cue) return;
    const words=cue[2], text=words.map(w=>w[1]).join('');
    ctx.save();
    ctx.font='bold 44px "Songti SC",sans-serif';
    ctx.textBaseline='middle';
    const width=ctx.measureText(text).width;
    if(width>1140) throw new Error('Split long caption at '+cue[0]);
    let x=(W-width)/2;
    const y=PROJECT.captionY??632;
    SubtitleBus.push({kind:'lyric',x:x-14,y:y-32,w:width+28,h:64});
    ctx.fillStyle='transparent';
    ctx.beginPath();ctx.roundRect(x-14,y-32,width+28,64,12);ctx.fill();
    words.forEach(([at,word],i)=>{
      ctx.fillStyle=words.length>1 && at<=t && (words[i+1]?.[0]??cue[1])>t?'#ffc067':'#fffdf3';
      ctx.fillText(word,x,y);
      x+=ctx.measureText(word).width;
    });
    ctx.restore();
  }
  function renderFrame(t,debugOpts={}) {
    const ctx=document.querySelector('#stage').getContext('2d');
    t=Math.min(PROJECT.duration,Math.max(0,t));
    boxes.length=0;
    ctx.reset();
    const i=SHOTS.findLastIndex(s=>s[0]<=t);
    if(i<0) throw new Error('First shot must start at 0');
    const [start,draw]=SHOTS[i];
    ctx.save();
    draw(ctx,t,t-start,(SHOTS[i+1]?.[0]??PROJECT.duration)-start);
    ctx.restore();
    caption(ctx,t);
    const dbg=debugOpts||{};
    if(dbg.silhouette){
      const im=ctx.getImageData(0,0,W,H),d=im.data;
      for(let k=0;k<d.length;k+=4)
        d[k]=d[k+1]=d[k+2]=(.2126*d[k]+.7152*d[k+1]+.0722*d[k+2])>255*dbg.silThresh?255:0;
      ctx.putImageData(im,0,0);
    }
    if(dbg.subBoxes) for(const b of boxes){
      ctx.strokeStyle='#ff33a5';ctx.lineWidth=3;ctx.strokeRect(b.x,b.y,b.w,b.h);
    }
  }
  window.__metricsState = { prevLuma: null };
  window.resetMetrics = () => { window.__metricsState.prevLuma = null; };
  window.frameStats = (t) => {
    renderFrame(t);
    const canvas = document.getElementById('stage');
    const sc = document.createElement('canvas'); sc.width = 640; sc.height = 360;
    const c = sc.getContext('2d', { willReadFrequently: true });
    c.drawImage(canvas, 0, 0, 640, 360);
    const d = c.getImageData(0, 0, 640, 360).data;
    let sum = 0, sum2 = 0, sat = 0, hi = 0, n = 0, roi = 0;
    let dark=0,flat=0;
    const sums=new Float64Array(64*36),squares=new Float64Array(64*36);
    const hist = new Uint32Array(256);
    const luma160 = new Float32Array(160 * 90);
    for (let y = 0; y < 360; y++) for (let x = 0; x < 640; x++) {
      const i = (y * 640 + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2];
      const l255 = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const l = l255 / 255;
      const cell=Math.floor(y/10)*64+Math.floor(x/10);
      if(l255<25)dark++;
      sums[cell]+=l255;squares[cell]+=l255*l255;
      sum += l; sum2 += l * l; n++;
      hist[Math.min(255, Math.max(0, Math.round(l255)))]++;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      sat += mx === 0 ? 0 : (mx - mn) / mx;
      if (x >= 96 && x < 544 && y >= 72 && y < 216) { roi++; if (l255 >= 180) hi++; }
      luma160[(y >> 2) * 160 + (x >> 2)] += l / 16;
    }
    for(let j=0;j<sums.length;j++)if(squares[j]/100-(sums[j]/100)**2<36)flat++;
    const pct = (p) => { let acc = 0, target = n * p; for (let k = 0; k < 256; k++) { acc += hist[k]; if (acc >= target) return k / 255; } return 1; };
    const p05 = pct(0.05), p95 = pct(0.95);
    const mean = sum / n, std = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
    let diff = null;
    if (window.__metricsState.prevLuma) {
      let s = 0; for (let k = 0; k < luma160.length; k++) s += Math.abs(luma160[k] - window.__metricsState.prevLuma[k]);
      diff = s / luma160.length;
    }
    window.__metricsState.prevLuma = luma160;
    const sig16x9 = [];
    for (let gy = 0; gy < 9; gy++) for (let gx = 0; gx < 16; gx++) {
      let acc = 0;
      for (let dy = 0; dy < 10; dy++) for (let dx = 0; dx < 10; dx++) acc += luma160[(gy * 10 + dy) * 160 + (gx * 10 + dx)];
      sig16x9.push(Number((acc / 100).toFixed(3)));
    }
    const boxes = window.SubtitleBus ? window.SubtitleBus.getBoxes() : [];
    const meta=SHOTS.findLast(s=>s[0]<=t)?.[2]||{};
    return { plate:meta.plate,focus:meta.focus,shotSize:meta.shotSize,
      darkArea:dark/n,flatArea:flat/sums.length,t: Number(t.toFixed(3)), lumaMean: Number(mean.toFixed(4)), lumaStd: Number(std.toFixed(4)), lumaP05: Number(p05.toFixed(4)), lumaP95: Number(p95.toFixed(4)), lumaContrast: Number((p95 - p05).toFixed(4)), satMean: Number((sat / n).toFixed(4)), hiArea: Number((hi / Math.max(1, roi)).toFixed(4)), frameDiff: diff == null ? null : Number(diff.toFixed(5)), subBoxCount: boxes.length, sig16x9 };
  };

  window.MVTimeline = { shots, renderFrame, SHOTS, W, H };
  window.renderFrame = renderFrame;
})();
