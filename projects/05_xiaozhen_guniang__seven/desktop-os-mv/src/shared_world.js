(() => {
  const W = 1280, H = 720;
  window.PROJECT = window.PROJECT || { duration: 31.084, bpm: 100, offset: 0 };

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const easeOut = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
  const easeIn = t => { t = clamp(t); return t * t * t; };
  const easeInOut = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const backOut = t => { t = clamp(t); const s = 1.65; return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); };
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const rgba = (hex, a) => window.DesktopFX.rgba(hex, a);
  const mixCol = (a, b, k) => window.DesktopFX.mixCol(a, b, k);

  // Restraint palette: cream + amber + rust + clay on charcoal. No candy rainbow.
  const PALETTE = {
    accent: '#E8B25C', amber: '#E8B25C', gold: '#C9964A',
    cream: '#F3E9D2', text: '#F3ECE0', dim: '#9C9486',
    ink: '#1B191F', charcoal: '#17171B', wine: '#3B1F1E',
    clay: '#D97757', clayDark: '#B3583B', rust: '#C2593F',
    slate: '#6F7F91', sage: '#8FA98F', wall: '#241A2B', desk: '#3A2A26',
    // legacy keys so older scene snippets keep resolving
    peach: '#D97757', jade: '#8FA98F', bgDeep: '#1B191F', bgMid: '#2A2430',
    accentWarm: '#D97757', accentCool: '#6F7F91', good: '#8FA98F', wallHi: '#4A2E36',
  };

  const storyClock = t => window.OSChrome.clockState(22 * 60 + 48, t, 1);

  function drawWallpaper(c, t, opts = {}) {
    const theme = opts.theme ?? (opts.warm == null ? 'sunset_warm' : opts.warm > .5 ? 'dawn_peach' : 'midnight_glow');
    window.DesktopFX.drawDesktopWallpaper(c, W, H, t, { ...opts, theme });
  }

  function rect(c, x, y, w, h, r, col) {
    c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
  }
  function label(c, text, x, y, size, col, align = 'center') {
    c.save(); c.fillStyle = col; c.textBaseline = 'middle'; c.textAlign = align;
    c.font = '600 ' + size + 'px ' + window.OSChrome.FONT_MONO;
    c.fillText(text, x, y); c.restore();
  }
  function star(c, x, y, r, col, rotation = 0) {
    c.save(); c.translate(x, y); c.rotate(rotation); c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 - Math.PI / 2, k = i % 2 ? r * .46 : r;
      c.lineTo(Math.cos(a) * k, Math.sin(a) * k);
    }
    c.closePath(); c.fillStyle = col; c.fill(); c.restore();
  }
  /** Pixel star token (hard-edged, amber + cream). */
  function gift(c, x, y, k, t) {
    if (k <= 0.001) return;
    const fx = window.DesktopFX;
    fx.drawLightPool(c, x, y, 130 * k, '#F2B85A', .42 * k);
    const s = (r, col) => { c.fillStyle = col; c.fillRect(Math.round(x - r), Math.round(y - r * .34), Math.round(r * 2), Math.round(r * .68)); c.fillRect(Math.round(x - r * .34), Math.round(y - r), Math.round(r * .68), Math.round(r * 2)); };
    s(15 * k, '#8E5A32'); s(12 * k, '#E8B25C'); s(7 * k, '#FFF3CE');
    c.fillStyle = 'rgba(255,246,214,0.85)';
    const sp = 1 + 0.12 * Math.sin(t * 6);
    c.fillRect(Math.round(x - 1), Math.round(y - 30 * k * sp), 2, 8 * k); c.fillRect(Math.round(x - 1), Math.round(y + 22 * k * sp), 2, 8 * k);
    c.fillRect(Math.round(x - 30 * k * sp), Math.round(y - 1), 8 * k, 2); c.fillRect(Math.round(x + 22 * k * sp), Math.round(y - 1), 8 * k, 2);
  }
  /** Hard-edged clay pixel hero (deadpan by default; no blush, no outline). */
  function hero(c, x, y, t, opts = {}) {
    return window.PixelMascot.draw(c, x, y, { t, px: 7, bob: false, color: 'clay', emotion: 'deadpan', shadow: true, ...opts });
  }
  function partner(c, x, y, t, opts = {}) {
    return window.PixelMascot.draw(c, x, y, { t, px: 7, bob: false, color: 'slate', emotion: 'deadpan', shadow: true, ...opts });
  }

  // ---------- Model sheet for `--character-sheet` ----------
  window.renderCharacterSheet = function () {
    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);
    window.PixelMascot.drawMascotSheet(ctx, W, H, { y: 0, h: 470 });
    rect(ctx, 0, 452, W, 268, 0, '#141418');
    label(ctx, 'MOTION STUDY   /   07    ·    clay hard-edged sprite', 45, 490, 16, '#E8B25C', 'left');
    ['idle', 'march', 'reach', 'hold', 'peek', 'lean', 'lie'].forEach((pose, i) => {
      const x = 100 + i * 180;
      rect(ctx, x - 118, 621, 236, 2, 1, 'rgba(243,233,210,0.18)');
      hero(ctx, x, 621, .9, { pose, emotion: pose === 'lie' ? 'sleepy' : 'deadpan', bob: false });
      label(ctx, pose, x, 661, 16, '#C9C0AE');
    });
    if (window.OSChrome && window.OSChrome.drawWidgetSheet) {
      ctx.save(); ctx.translate(0, 470); window.OSChrome.drawWidgetSheet(ctx, W, H, { y: 0, h: 250 }); ctx.restore();
    }
  };

  window.DESKTOP_WORLD = {
    W, H, PALETTE, accent: PALETTE.accent,
    clamp, lerp, seg, ease, easeOut, easeIn, easeInOut, backOut, hash, rgba, mixCol,
    storyClock, drawWallpaper, rect, label, star, gift, hero, partner,
  };
})();
(() => {
 const D=DESKTOP_WORLD, O=OSChrome, F=DesktopFX;
 const {rect:R,label:L,hash}=D;
 D.u=(t,a,b)=>D.ease(D.seg(t,a,b));
 D.menu=(c,t,app)=>O.drawMenuBar(c,{app,time:D.storyClock(t).text24,date:false,battery:.86});
 D.txt=(c,t,i,x,y,maxWidth,size=67,paper=false)=>{
   const v=LYRICS[i];
   if(t<v.start || t>=v.end)return;
   return DesktopType.drawLyricRuns(c,{x,y,t,maxWidth,gap:9,end:v.end,carrier:v.carrier,
    runs:v.words.map(([at,text],j)=>{
     const key=j===v.words.length-1;
     return {text,at:Math.max(at-.06,v.start-.07),style:key&&!paper?'accent_highlight':'editorial_serif',enter:'slideUp',
     size:size*(key?1.14:1),weight:key?800:600,font:key?'display':'serif',fill:paper?(key?'#A43F29':'#302B2C'):(key?'#FFBE6D':'#FFF4DD')};
    })});
 };
 D.box=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 D.city=(c,t,w,h,night=false,speed=16)=>{
  const b=(...v)=>D.box(c,...v);
  for(let j=0;j<2;j++)for(let i=-2;i<22;i++){
    let bw=j?96:72,x=i*bw-(t*speed*(1+j))%bw,idx=i+Math.floor(t*speed*(1+j)/bw),bh=36+Math.round(hash(idx*4+j)*h*.55);
    b(x,h-bh,bw-3,bh,night?(j?'#1E253B':'#394765'):(j?'#4A6986':'#81A4C1'));
    if(idx%3===0)b(x+16,h-bh-21,3,21,'#525B73');
    for(let a=6;a<bw-9;a+=15)for(let q=9;q<bh-5;q+=17){
      const n=hash(a*2+q*3+idx*31);
      if(n>.49)b(x+a,h-bh+q,8,7,night?(n>.74?'#F0BC7E':'#536286'):'#B2CDD5');
    }
  }
 };
 D.photo=(c,t,x,y,w,h)=>{
  c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip();c.translate(x,y); c.scale(w/1160,h/425);
  F.drawPixelSky(c,1160,425,{bands:32,colors:['#444375','#9C7695','#F8AF7A','#FFE1A8']});
  F.drawPixelSun(c,888-7*t,218,70,{t,col:'#FFDC95',core:'#FFF6CA',rays:true});
  for(let i=0;i<5;i++)F.drawPixelCloud(c,70+i*272-(t*13)%268,48+hash(i+2)*118,1.6,'#FFDBAF',.5);
  F.drawPixelHills(c,1160,425,{t,camX:t*22,layers:[{baseY:268,amp:47,step:5,col:'#856482',seed:8,drift:2,freq:.005,scroll:.32,rim:'#ECA289'},{baseY:306,amp:53,step:5,col:'#4E4669',seed:3,drift:2,freq:.009,scroll:.7,rim:'#AC7D87'}]});
  c.restore();
 };
 D.meta=(plate,focus,shotSize)=>({plate,focus,shotSize});
})();
