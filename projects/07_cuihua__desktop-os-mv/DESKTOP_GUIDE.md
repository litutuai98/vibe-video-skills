# Desktop studio quickstart

From the skill root run `bash scripts/new_project.sh /tmp/my-studio` with a new path. Preview with `node scripts/render.mjs --project /tmp/my-studio --auto-shots --duration 12`. No npm install is needed. Open studio.html for an interactive console.

Replace the four demonstrations, set the duration and cue times, then lock the shared palette, actor, props and plate plan. Start from a large active surface. Give each line one carrier, each action a contact edge and each returning view a changed outcome and framing. Check the mobile sheet, remove lyrics for a second pass, then inspect metrics and continuous playback.

## Anti-childish / anti-cheap red lines

- ≤ 3 dominant colours per shot (charcoal + cream + one amber/rust accent is the house default). Crowds stay in one family (`clay / ochre / slate`). No candy rainbow.
- No default thick black cartoon outline. Use the six editorial material presets (`editorial_serif`, `cutout_paper`, `accent_highlight`, `ink_stamp`, `pixel_block`, `mono_code`); pass `stroke` explicitly only for a deliberate reason.
- Every shot is anchored in real Mac / desk context: charcoal CLI window, real widgets, paper letter/envelope, pixel wallpaper plate or the physical laptop room. No flat pastel PPT pages.
- Mascot = hard-edged 14×11 pixel sprite with charcoal pixel eyes and no blush / no chibi shape. Default `clay`; expression variants are small pixel changes.
- Keep a cinematic light chain: charcoal terminal → violet dusk pixel sea → clear sky blue → warm lamplit room. No all-pastel reel, no dead-black reel.

```js
const {main:m}=OSChrome.layoutDesktop(1280,720)
OSChrome.drawTerminal(c,m.x,m.y,m.w,m.h,{t,stageDraw(ctx,r,t){
  const line=DesktopType.drawLyricRuns(ctx,{x:r.x+r.w/2,y:r.y+r.h/2,t,maxWidth:r.w-40,
    carrier:'title',runs:[
      {text:'凌晨',style:'editorial_serif',font:'serif',size:72},
      {text:'的',style:'editorial_serif',font:'serif',size:44,fill:'#C9C0AE'},
      {text:'桌面',style:'cutout_paper',font:'sans',size:68,rot:-0.02}
    ]})
  const edge=line.walkEdges[0]
  if(edge) PixelMascot.draw(ctx,edge.cx,edge.y,{pose:'lean',bob:false,t})
}})
```

## Canvas API

Use classic browser globals in the order loaded by `studio.html`. Times are absolute seconds, angles are radians, and progress runs from 0 to 1. Rectangles use `{x,y,w,h}`. Unless noted, position arguments and callback rectangles are in the current canvas coordinate system. A **surface** includes these fields plus transformed `screenRect` (axis-aligned) and `topEdge:{x0,x1,y,cx}` (y at the midpoint). Use projected coordinates on the untransformed stage. Restore the parent transform before placing a character there.

### OSChrome

- `layoutDesktop(W,H,preset='dense_desk') → {main,cards,dock}`. Dense gives a 50.9% main window, four right widgets and a 14-icon Dock plus divider (index 12 is the divider; icon indices 0–11 stay stable). `paper_stage` and `widget_takeover` give a large sheet or a full-frame main with no side cards. Pass dock options to `drawDock`. `DOCK_ICON_KINDS` lists the icon order.
- `drawMenuBar(c,opts={}) → {h}` — frosted dark glass menu bar (`rgba(24,20,30,0.58)` + bottom hairline). Options `app,items` (default `文件 编辑 视图 窗口 帮助`), `time,date` (default `10月15日 周三`, set `date:false` to hide), `battery,wifi,search,theme,alpha,h,controlCenter`. Right cluster draws date + time, control-center toggles, battery gauge and Wi-Fi fan. Bind labels and hands to `clockState(startMinutes=1422,elapsedSec=0,rate=1)` and `playbackState(totalSec=212,positionSec=21)`.
- `drawAppIcon(c,x,y,size,kind='terminal',col=null,opts={})` — macOS-style rounded icon. Kinds `finder launchpad terminal calendar notes messages mail music photos weather clock settings folder trash` plus legacy aliases `palette camera gear chat spark photo`. `ICON_COLORS` maps both.
- `drawDock(c,opts={}) → surface + {icons}` — frosted glass tray with inner specular, 14 icons, divider line and active indicator dot. Options `icons:[{kind,col}],active,bounceIdx,bounceK,t,bpm,offset,scale,y,alpha,dark`. Returned `icons` mirrors the input order (each `{x,y,w,h,cx,cy,kind}`).
- `drawTerminal(c,x,y,w,h,opts={}) → surface + {titleH,contentY,contentRect,freeRect,lineBaselines,cursor,statusH}`. Defaults: title `workspace — zsh — 120×40`, charcoal `#17171B`, radius 12, accent `#E8B25C`. Options `title,theme,bg,radius,active,dim,lines,t,prompt,fontSize,lineH,pad,scroll,speed,accent,stageDraw,statusBar,statusLeft,statusRight`. `statusBar` defaults to on for windows taller than 150px (footer hint line, `statusLeft='▸▸ accept edits on (shift+tab to cycle)'`, `statusRight='Context left: 42%'`). Line kinds: `cmd out dim ok warn bullet tool toolsub spinner diff- diff+ pill prompt blank banner`. Each line is `{at,text,kind,busy,status,right,col,h,gap}`. `banner` is a CLI welcome card (`{kind:'banner',title,sub,path,tag,color,emotion,h}`) with a small pixel sprite, version info and path. `tool` is `● text` with spinner/✓; `toolsub` is `└─ text` with an optional trailing spinner when `busy`. `freeRect` is the clipped stage below the last live line and above the status bar; `stageDraw(c,freeRect,t)` runs there.
- `drawSpectrum(c,x,y,w,h,opts={}) → {bars,barTops}`. Warm amber segmented LED bars by default (bottom dark amber → top cream, luminous cap). Options `t,bpm,offset,count,levels,colors,gap,step,alpha`. Passing `colors` switches to the explicit palette; omit it for the restrained monochrome ramp. Each bar is a surface with local `cx,topY`.
- `drawCardMorph(c,fromRect,toRect,p,drawContent,opts={}) → surface`. Draw once in clipped `drawContent(c,rect,e)`, translate to the rect for local drawing. Options `linear,radius,endRadius`. Reverse p to retract.
- `drawEnvelopeLetter(c,x,y,w,h,opts={}) → surface + {pocketRect}`. Kraft envelope with fiber, fold creases and soft shadow (no black outlines). Options `heading,from,lines,progress,insertProgress,sealProgress,flapProgress,accent,drawOccupant,t,signature`. Animate `progress` (writing), `insertProgress` (slide in), `flapProgress` (open→closed), `sealProgress` (wax seal). `lines` accepts strings or `{text,hl:true}`. `drawOccupant(c,pocketRect)` runs above the sliding page and behind the front folds.
- `drawLetter(c,x,y,w,h,opts={})` — cream ruled paper sheet with serif heading, mono body, optional `from`, `signature`, `rotate`, `heading`, `lines`, `progress`, `accent`. Returns a surface.
- `drawModal(c,x,y,w,h,opts={})` returns a surface plus `options,confirm`. Options `title,kicker,body,options,selected,t,revealAt,confirm,accent,footer,alpha,scale`. `drawToast(c,x,y,w,h,opts={})` takes `title,body,icon,accent,alpha,t`. Both return surfaces.
- `drawWindow(c,x,y,w,h,opts={},drawInner=null)` returns a surface plus `titleH,contentX,contentY,contentW,contentH`. Options `title,subtitle,active,theme,radius,titleH,dim,shadow,clipInner,accent`. Dark theme is charcoal glass; light theme is warm paper.
- `drawWindowGrid(c,cols,rows,opts={},drawCell=null) → cells[]`. Options `x,y,w,h,gap,t,titles,accent,activeIdx,pops,alpha,radius,titleH,theme,cascadeProgress,cascadeOrder`. Pops array or function of i yields scale or `{s,a,dx,dy}`. Each cell is a surface with `cx,cy,bodyY,bodyH,alpha,progress`. Use `drawCell(c,i,bx,by,bw,bh,t,progress)` to light or animate the body — `progress` runs 0→1 as the cascade reaches that cell (cold night scrim → warm daylight). Progress is clamp(cascadeProgress × count − rank), default 1.
- `glassCard(c,x,y,w,h,r=18,alpha=1)` — dark charcoal frosted card with highlight, inner edge and shadow. Returns a surface.
- `drawMusicWidget(c,x,y,w,h,opts={})` — deep wine album-tinted glass card, square pixel cover, fine waveform, progress bar. Options `title,artist,t,bpm,offset,playing,progress,accent,bars,label,compact,cover`.
- `drawWeatherWidget(c,x,y,w,h,opts={})` — Apple-sky gradient card (sunny `#2F6FC4 → #4A90D9 → #87CEFA`; cloud / rain / night ramps via `WEATHER_BG`), big thin temperature, soft pixel sun/cloud/rain icon, hourly strip. Options `city,temp,hi,lo,cond,t,accent` (`cond: sunny|cloud|rain|night`).
- `drawWeatherScene(c,w,h,opts={cond:'sunny',t:0})` — full-bleed clear-sky scene (dithered sky, soft sun, three-tone clouds, rim-lit hills, rain streaks for `rain`) for `drawCardMorph` targets.
- `drawClockWidget(c,x,y,w,h,opts={})` — dark charcoal dial, 60 ticks, 12 numerals, thin hands, orange second hand, optional digital label. Options `hour,minute,second,accent,digital,t`.
- `drawPhotoWidget(c,x,y,w,h,opts={})` — framed pixel landscape thumbnail with a thin translucent caption bottom-left. Options `caption,drawInner,t,accent` with `drawInner(c,x,y,w,h,t)`.
- `drawCursor(c,x,y,s=1,opts={})`, `drawSpinner(c,x,y,r,t,col='#E8B25C',lw=2.4)`, `drawWidgetSheet(ctx,W,H,layout={})`. Color helpers `mixCol(a,b,k)` and `rgba(hex,a)` share DesktopFX parsing.

### DesktopType and SubtitleBus

- `drawLyricRuns(c,cfg) → {box,runBoxes,walkEdges}`. Use `{runs,x=640,y=360,t=0,size=88,at=0,end=Infinity,gap=12,lineGap=18,slope=0,curve=0,maxWidth=1200,beat,carrier,alpha=1,style}`. Curve is a quadratic edge rise in pixels or a function of centered fractional x. Beat takes `{bpm,offset,amp}`. All lines share one fit scale.
- Each run is a string or `{text,font,weight,size,fill,style,preset,tone,rule,ruleCol,stroke,strokeW,paper,stamp,dy,rot,at,enter,line,breakBefore}`. Fonts `display serif sans mono` or CSS family. Enter with `pop slideUp stamp step flip`.
- **Material presets** (`run.style` / `run.preset`, or `cfg.style`; exported as `DesktopType.MATERIALS`):
  - `editorial_serif` — thin high-contrast serif (Songti/Georgia), cream / warm gold fill, soft drop shadow, no outline. Default enter `slideUp`.
  - `cutout_paper` — cream paper cut-out tile, sharp 3–4px radius, hairline paper shadow, deep charcoal type. `paper:{bg,radius,padX,padY,border,rot}` overrides.
  - `accent_highlight` — amber / caramel / rust display type with soft inner-light gradient and shadow, no outline.
  - `ink_stamp` — vermilion / warm-orange double hairline stamp frame with faint tint, slight tilt (`rot:-0.03`), enter `stamp`. Pass `fill` for the stamp colour. Legacy `stamp:true` with `paper.bg` still renders a filled band stamp with a fine frame.
  - `pixel_block` — retro 8-bit hard-edge extruded block tile (stepped corners, top face highlight, darker extrusion). `tone: charcoal|amber|rust|slate` picks the block colour. Use `enter:'flip'` for a per-word flip.
  - `mono_code` — dark terminal chip (`#16161A`) with thin border, left caret tick and amber/green mono type.
  - A run with only `stroke`/`strokeW` keeps the legacy plain outlined look (explicitly opted in). Legacy `paper` runs map to `cutout_paper`; legacy `stamp` runs map to `ink_stamp`.
- `drawPosterLine(c,cfg) → box|null` delegates cfg.runs to the previous API. Legacy options `text,items:[{ch,size,col,rot,dy,scale,tileCol,at}],t,x,y,at,end,size,maxWidth,gradient,fill,stroke,strokeW,shadow,glow,tile,tileCol,tileStroke,rot,charTilt,stagger,spacing,beat,enter,font,weight,kind,alpha,exit,vertical,align,carrier`. **`stroke` defaults to `null`** (no outline unless passed).
- `drawSubtitles(c,W,H,t,lyrics,climaxEvents=null,opts={})` accepts opts.accent. `drawClimaxImpact(c,W,H,t,cfg)` and `drawClimaxPoetry(c,W,H,t,cfg)` are editorial (no thick black outline; `cfg.palette` = `[cream, amber, rust]`), `drawEnglishSubline(c,W,H,text,alpha)` remain available.
- Set `window.LYRICS_CONFIG={mode:'integrated',autoDedupe:true}`, `window.LYRICS=[{start,end,zh,en,carrier,style}]`, `window.CLIMAX_EVENTS=[]`. Use a distinct string carrier ID on both cue and stage. A matching complete planned line owns its timed reveal. Missing content falls back to captions. For explicit captions use mode `bar` or line style `os_bar` / `mono_caption`. Dedupe still applies. Legacy carrier true or 'world' forces suppression, so use it only for verified self-contained lines.
- `SubtitleBus.reset()`, `push(box)`, `avoid(rect)`, `getBoxes()`, `bottomMode(t,activeLine,climaxEvents)` (full, zh_only, en_only or hidden). Check bilingual coverage independently, especially during staggered reveals.

### PixelMascot

- `draw(c,x,y,opts={}) → box` (alias drawMascot) uses feet center. Options `px,color,emotion,hat,flip,dy,sq,rot,alpha,t,bob,emote,emoteAge,shadow,blink,seed,pose,outline`. Default `color='clay'`, `emotion='deadpan'`. Palette `COLORWAYS`: `clay ochre sage slate cobalt ivory obsidian` (+ desaturated legacy aliases `orange gold mint sky rose violet ghost noir`). Expressions `EXPRESSIONS`: `deadpan happy focus shocked love sleepy star` (+ `normal` alias, `blink` flag, `emotion:'blink'`). Accessories `HATS`: `none antenna cap headphones crown party`. No blush pixels exist. Poses `idle reach hold lean lie march peek`. Set `bob:false` for contact holds. `outline` draws a block silhouette behind the sprite — use a CSS colour matched to a light surface.
- `computeTransform(x,y,opts={}) → {matrix,point,p,hands,feet,box}`. point(u,v) takes grid units. `anchors(x,y,opts={}) → {head,top,center,handL,handR,footL,footR,bottom}`. Pass identical pose and timing to drawing and anchors. These return coordinates in the parent canvas, before its transform.
- `drawCrowd(c,positions,opts={}) → box[]`. Positions accept bars or `{x,y,opts}`. Options add `t,stagger,bpm,lift,colors` to draw options. Default colours `['clay','ochre','slate']` (one family). Use lift 0 to plant feet.
- `emotions(t,keys,opts={})` takes sorted `[time,name,overrides]` keys and `take,seed`. `jump(t,t0,t1,heightPx=60)`, `take(t,t0,amt=1)`, `gesture(t,t0,t1,opts={})` with `anticipation,extend,overshoot,settle,miss`, `actAfter(cueT,lag=.25)`, `drawMascotSheet(ctx,W,H,layout={})`.

### DesktopFX and DESKTOP_WORLD

- `DesktopFX.hexToRgb(col)` accepts hex and comma-separated rgb/rgba. `drawDesktopWallpaper(c,W,H,t,{theme='sunset_warm',camX=0,minimal=false,dither=true}={})` supports `sunset_warm, dawn_peach, studio_paper, twilight_dusk, midnight_glow, clear_sky, lamplit_night` (see `DesktopFX.THEMES`). Translate into the window before drawing the sky. `minimal:true` skips clouds/rays for thumbnails.
- `drawLaptopRoomZoom(c,W,H,p,roomDraw,screenDraw,opts={})` interpolates from full screen (1) to room (0). Supply `roomDraw(c,e)`, `screenDraw(c,W,H)` and options `screenRect,linear,onScreenRect(rect),foregroundDraw(c,e,screenRect)`. Render the crossing actor once in foregroundDraw. `DesktopFX.handoffPoint(screenPt,roomPt,e,screenRect) → {x,y}` is also `OSChrome.handoffPoint`. Pass the current callback rect and design-space screen point (1280×720). Add a jump arc that vanishes at both endpoints.
- `drawWorldText(c,txt,x,y,size=34,col='#ffffff',opts={})` uses proportional advances and registers a transformed box. Options `font,weight,stroke,strokeW,shadow,glowCol,glowR,glowA,rot,vertical,spacing,maxWidth,align,wobble,perChar,alpha,t,carrier`. `stroke` defaults to null.
- `DESKTOP_WORLD.storyClock(t)`, `drawWallpaper(c,t,opts={})` (theme, camX, legacy warm), `drawScreenContent(c,t)`, `drawDesktopStage(c,t)` (fixture act 1), `rect(c,x,y,w,h,r,col)`, `label(c,text,x,y,size,col,align='center')`, `star(c,x,y,r,col,rotation=0)`, `gift(c,x,y,k,t)` (pixel star token), `orbit(c,w,h,t)` (pixel night orbit), `hero(c,x,y,t,opts={})`, `partner(c,x,y,t,opts={})` (slate sprite). Use label only for interface furniture. Replace the demo content per song.
- `DesktopFX.emitBurst(c, { at, x, y, count, shape:'pixel'|'petal'|'confetti'|'spark'|'dot', spread, baseAngle, speed, gravity, delay, life, size, colors, fade, flip, shadow, glowAmt, seed, drawParticle }, t)`
- `DesktopFX.drawLightPool(c, x, y, r, col, intensity, { falloff })` · `applyLightResponse(c, x, y, r, col, intensity)` · `drawSoftBlob(c, x, y, r, col, { opacity, lobes, seed })`
- `DesktopFX.drawPixelSky(c, W, H, { colors, bands, y0, y1, dither })` · `drawPixelStars(c, t, { count, w, maxY, yMin, seed, col, alpha })` · `drawPixelSun(c, x, y, r, { col, core, rayCol, t, rays, glow, soft })` (`soft` default true: stepped halo + thin cross rays) · `drawPixelMoon(c, x, y, r, { col, holeCol, t })` · `drawPixelCloud(c, x, y, s, col, alpha)` (three-tone) · `drawPixelHills(c, W, H, { layers:[{baseY,amp,step,col,seed,drift,freq,scroll,rim}], t, camX })` · `drawPixelWater(c, W, H, yShore, drawAbove, { t, squash, fade, tint, bars, col })` · `drawPixelFirework(c, x, y, at, t, { colors, count, speed, gravity, life, size, seed, glowAmt })`
- `DesktopFX.drawGrain(c, W, H, t, amount)` (fine film grain, skipped under NO_DECOR) · `drawVignette(c, W, H, strength)` (cinematic vignette; called automatically by timeline.js).
- `DesktopFX.sampleTrajectory(P, { dur }) → { pts, at(k), tangent(k), speed(k) }` · `handoff(state, dt, { gravity, drag })` · `envelope(t, t0, { attack, hold, decay, power })` · `parallaxX(x, factor, camX, W)` · `drawForegroundPass(c, fn, dx, { alpha })` · `drawMirror(c, W, H, surfaceY, drawFn, { squash, fade, tint, ripple, t })` · `shakeXY(t, amt)`

### Timeline and diagnostics

- `DesktopOSTimeline.shots([[t0,fn,{plate,focus,shotSize}],...])` also accepts `[t0,fn]`. Keep `fn(ctx,t,lt,dur)` pure in t. Set window.PROJECT.duration. `window.renderFrame(t,debugOpts=null)` accepts silhouette, silThresh and subBoxes. `window.renderCharacterSheet()` shows palette, expressions, poses and the OS widget sheet.
- `window.resetMetrics()` before sampling `window.frameStats(t)` in time order. Includes plate, focus, shotSize, sig16x9, subBoxCount, darkArea (Y′ < 25), flatArea (10×10 blocks with σ < 6 at 640×360), luma, contrast, motion and saturation.
- `--no-lyrics` sets nolyrics=1 and nosub=1, removing integrated type, posters, world words, events and captions. `?nolyrics=1` sets window.NO_LYRICS. `--nosub` alone keeps integrated scene type. Add `--nochar --no-decor` to isolate backgrounds.
- Metrics flag simultaneous dark/flat fractions above .65 for ≥2s. Review longest_low_motion_span_s, backdrop_sim_2s_ratio and top_similar_non_adjacent_pairs. Long-range similarity is 1 minus mean absolute signature difference. Count each sample with any partner ≥8s away scoring >.92 once, divide by all samples, flag >.60. Below 9s return zero and no pairs. Use `--audio-map` with analysis/mood_timeline.json for section_peak_ratio.

## 《翠花》桌面版复现

当前工程的原声为仓库根目录的 `assets/audio/07_cuihua.mp3`。进入本工程目录，执行 `bash check.sh video` 按当前分镜重新渲染，脚本会覆盖 `out/final.mp4`。本机需具备 Chrome/Chromium、Node.js 22+ 和 FFmpeg。预览与分析另需 Python 3、NumPy、Pillow。

- 镜头从 `src/scenes/act1.js` 至 `act4.js` 按绝对秒数注册，19 个镜头起点详见 `STORYBOARD.md`。
- `src/player.js` 统一定义播放键、声谱、路面、摩托、演员、文字和时间函数。`src/pulse.js` 是按本地录音分析得到的频带能量数据，改歌后需运行 `python3 analysis/pulse.py`。
- `src/lyrics.js` 保存 25 句录音转写及翻译。调整歌词先改共同的 `../07_cuihua_shared/verified.lrc` 和 `analysis/lyrics.py` 中对应的英文与强调词，再运行 `python3 analysis/lyrics.py`。也可直接修改工程内的 `src/lyrics.js`。
- `bash check.sh qa` 生成质检图、声画分析与背景相似度检查。`bash analysis/review.sh` 针对已导出的 MP4 连续解码、校验时长和原声音轨、制作检查图。
- 上方通用模板 API 仅供参考，时间轴为 59.9 秒，原录音解码 59.883 秒，合成后文件总时长 59.883 秒。没有补唱截断的尾音或混入其他音频。
