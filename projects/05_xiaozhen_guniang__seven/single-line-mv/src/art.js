// One uninterrupted moonlit stroke. Every cue closes at a measured arc length.
(()=>{
const plot = document.createElementNS('http://www.w3.org/2000/svg','path');
let d='M345 486', keys=[];
function append(t,code,x=0,y=0,s=1,flip=1){
  let j=0;
  d+=' '+code.replace(/-?[0-9]+(?:\.[0-9]+)?/g,n=>((j++%2)?y+s*Number(n):x+s*flip*Number(n)).toFixed(2));
  plot.setAttribute('d',d);
  keys.push([t,plot.getTotalLength()]);
}
const jaw='C176 418 166 393 196 375 C212 367 256 387 271 365 Q277 354 274 340 Q272 331 282 326 Q290 320 279 314 Q261 310 250 314 Q265 304 282 307 Q294 304 286 291 Q280 278 297 277 Q318 274 304 260 Q279 234 271 213 C264 195 248 208 230 207 Q212 208 203 195 Q233 217 265 196 Q272 181 258 155';
const hair='Q256 147 250 136 Q244 147 219 152 Q246 127 231 101 Q209 155 160 165 Q181 144 180 124 C165 157 124 150 121 219 Q100 195 84 218 Q75 239 107 269 Q126 285 133 255';
const phones='C144 235 118 219 107 238 C95 262 126 270 137 253 L140 299 Q133 309 127 296 L124 259 Q119 240 107 244 Q120 243 123 267';
append(0,jaw,155,14);
append(.8,hair,155,14);
append(1.3,phones,155,14);
append(2.53,'C279 344 250 505 417 498 C553 492 610 433 573 418 C528 399 501 493 672 478');
append(3.35,'Q704 476 709 446 L720 510 732 400 744 528 758 370 772 495 787 438 798 478 Q816 490 835 479');
append(4.68,'L899 479 899 258 847 258 1038 159 1230 258 1196 258 1196 479 1177 479 1177 259 915 259 915 479');
append(5.86,'L959 479 959 357 1011 357 1011 478 1057 478 1057 356 Q1090 300 1125 356 L1125 478 1245 478');
append(6.44,'C1354 479 1340 413 1307 414 C1271 415 1290 479 1370 479 L1433 479');
append(7.81,'C1467 479 1467 416 1433 416 C1397 416 1397 479 1433 479 L1550 479 C1589 479 1589 416 1550 416 C1513 416 1513 479 1550 479 L1636 479 1636 405 1389 405 1389 171 Q1389 140 1424 140 L1640 140');
append(8.84,'L1640 178 1598 178 1598 298 1600 299 1600 178 1434 178 1434 300 1600 300 1640 300 1640 140 2050 140 Q2083 140 2083 178 L2083 406 1636 406');
append(9.48,'L1690 406 1690 202 Q1690 174 1717 174 L2010 174 Q2035 174 2035 202 L2035 402 1983 402');
append(10.52,'C1985 380 1967 354 1945 329 C2016 223 1898 158 1826 209 Q1790 232 1796 265 L1777 291 Q1772 298 1792 300 Q1786 311 1796 312 L1811 311 Q1787 317 1796 323 Q1802 327 1801 340 Q1805 355 1847 348 Q1861 372 1840 397');
append(11.08,'Q1903 380 1907 294 C1928 294 1932 252 1908 263 Q1897 268 1899 276 Q1864 253 1860 226 Q1851 260 1816 264 Q1829 278 1850 264 Q1830 274 1816 264');
append(11.68,'C1818 276 1837 304 1837 310 C1836 326 1816 323 1818 308 Q1824 293 1816 264');
append(12.29,'Q1811 219 1852 202 C1929 172 1940 278 1935 312 Q1971 376 2010 405 L2083 406 2083 478');
append(13.03,'L2180 478 C2242 478 2242 378 2180 378 C2116 378 2116 478 2180 478 L2368 478 C2414 478 2414 406 2368 406 C2323 406 2323 478 2368 478 L2460 478 2427 399 2427 318 Q2427 291 2392 291');
append(13.62,'L2253 291 2253 184 2093 184 2093 157 2274 157 2253 184 2253 290 2325 290 2325 236 2307 191 2394 191 2375 236 2375 290');
append(15.03,'Q2375 230 2351 189 C2297 104 2499 75 2478 167 C2457 232 2372 149 2466 125 C2618 81 2653 248 2748 196');
append(15.60,'C2872 123 2657 56 2631 250 Q2614 348 2498 404 Q2453 478 2582 478');
append(16.60,'L2632 478 2632 335 2711 335 2711 478 2735 478 2735 248 2781 207 2826 248 2826 478 2860 478 2860 303 2934 303 2934 478');
append(17.30,'L2967 478 2967 184 3018 162 3018 125 3018 162 3068 184 3068 478 3092 478 3092 255 3180 255 3180 478');
append(18.38,'L3229 478 3229 353 3308 353 3308 478 Q3475 478 3491 361 Q3514 258 3428 272 C3329 293 3387 454 3580 286');
append(19.29,'Q3642 229 3690 230 L3735 222');
append(20.09,'Q3790 219 3800 108 Q3811 218 3904 223 Q3810 233 3800 338 Q3791 232 3690 230');
append(21.27,'C3802 246 3860 173 4037 115 C4190 65 4168 244 4021 299');
append(22.19,'C3918 344 3905 482 4030 469 Q4259 460 4333 260 C4306 332 4173 313 4163 193 Q4246 158 4331 252');
append(23.0,'C4190 111 4371 33 4355 222 C4378 74 4511 117 4462 192 Q4431 238 4351 245');
append(23.86,'C4540 203 4526 366 4386 295 Q4348 277 4342 250 C4440 393 4262 431 4330 261 C4358 204 4382 259 4356 271 C4317 286 4304 225 4341 239');
append(24.92,'C4357 312 4273 413 4322 479 C4306 420 4397 376 4522 379 Q4474 459 4322 479 Q4517 494 4671 479 L4864 479');
append(26.21,jaw,4712,101,.8);
append(26.79,hair,4712,101,.8);
append(27.42,phones,4712,101,.8);
append(29.04,'C4814 561 5178 561 5321 465 C5398 419 5348 362 5313 409 C5269 472 5444 584 5569 487 Q5622 445 5621 338 L5621 308 Q5617 269 5594 288 Q5577 299 5596 318 Q5614 326 5621 308');
append(29.48,'C5638 318 5675 280 5663 253 Q5656 235 5638 255 C5650 99 5420 91 5429 247 Q5484 243 5520 191 Q5517 231 5493 246 Q5542 241 5577 208 C5582 234 5595 258 5638 255');
append(30.02,'C5605 195 5531 169 5481 199 Q5444 215 5429 247 Q5422 271 5434 282 Q5453 300 5480 279 C5468 287 5447 291 5434 282 L5399 325 Q5397 329 5421 332 Q5414 345 5422 347 Q5429 346 5451 342 Q5432 351 5421 351');
append(30.49,'Q5418 359 5425 362 Q5430 366 5427 378 Q5426 401 5486 394 C5516 404 5497 461 5469 491');
const ink=new Path2D(d), length=plot.getTotalLength();
const camera=[[0,459],[2.53,549],[3.35,644],[5.86,989],[7.53,1380],[8.84,1668],[11.68,1827],[13.03,2043],[15.03,2420],[16.6,2765],[18.38,3119],[20.09,3599],[21.27,3793],[23.86,4182],[24.92,4310],[27.42,4778],[29.04,5090],[30.49,5190]];
function interpolate(list,t,move){
 const i=list.findIndex(([k])=>k>t);
 if(i<0)return list.at(-1)[1];if(!i)return list[0][1];
 const [a,x]=list[i-1],[b,y]=list[i],p=(t-a)/(b-a);
 if(!move)return x+(y-x)*(.65*p+.35*p*p*(3-2*p));
 const [pre,u]=list[i-2]||[a,x],[post,v]=list[i+1]||[b,y];
 const m=i===1?0:(y-u)/(b-pre),n=i===list.length-1?0:(v-x)/(post-a);
 return x+(y-x)*p*p*(3-2*p)+(b-a)*p*(1-p)*(m*(1-p)-n*p);
}
if(flags.has('audit')){
 const samples=Array.from({length:746},(_,f)=>{
  const t=f/24, a=interpolate(keys,t), p=plot.getPointAtLength(a);
  return {a,x:p.x,y:p.y,sx:p.x+640-interpolate(camera,t,true)};
 });
 const failures=[];
 for(let i=1;i<samples.length;i++){
   const p=samples[i-1],q=samples[i];
   if(q.a<p.a || Math.hypot(q.x-p.x,q.y-p.y)>q.a-p.a+.5 || q.sx<10 || q.sx>1270 || q.y>590 || q.y<10)failures.push(i);
 }
 window.strokeQA={M:d.match(/M/g).length,length,anchors:keys.length,frames:samples.length,failures,
   peakJoinGap: Math.max(...keys.map(([t])=>interpolate(keys,t+.000001)-interpolate(keys,t-.000001))),
   minX:Math.min(...samples.map(q=>q.sx)),maxX:Math.max(...samples.map(q=>q.sx))};
}
function circle(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function glow(c,x,y,r,tint){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,tint);g.addColorStop(1,'#ff964000');circle(c,x,y,r,g)
}
function draw(c,t){
 const cx=interpolate(camera,t,true), amount=interpolate(keys,t), dot=plot.getPointAtLength(amount);
 let g=c.createLinearGradient(0,0,0,720);
 g.addColorStop(0,'#09142d');g.addColorStop(.62,'#1a3751');g.addColorStop(1,'#101b33');
 c.fillStyle=g;c.fillRect(0,0,1280,720);
 if(!NO_DECOR){
  for(let i=1;i<170;i++){
    const x=((noise(i)*1590-0.16*cx+1590)%1590)-120,y=noise(i+394)*536+18;
    c.globalAlpha=(.16+.24*noise(510+i))*(1+.44*Math.sin(t*1.6+i));circle(c,x,y,.55+noise(i+905)*1.4,'#ffefd3')
  }
  c.globalAlpha=1;
 }
 c.translate(640-cx,0);
 if(!NO_DECOR){
  const moon=(x,y,r,color='#fbba61')=>{
    glow(c,x,y,3.5*r,'#ffb85d4a');circle(c,x,y,r,color);
  };
  c.globalAlpha=1-ease(t,2.65,4.15);moon(649,209,82);
  c.globalAlpha=ease(t,4.2,5.36)*(1-ease(t,7.51,8.69));moon(1258,325,52,'#f5a765');c.globalAlpha=1;
  moon(1917,286,100,'#8fb2bc48');
  moon(3148,208,97,'#de8550');
  glow(c,3800,229,24+142*ease(t,19,20.09),'#ffcc68a2');
  moon(4340,250,9+23*ease(t,21.5,23.86));
  moon(5160,237,111);
 }
 c.lineWidth=4.35;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#fff4df';
 c.setLineDash([amount,length+20]);c.stroke(ink);c.setLineDash([]);
 if(!NO_DECOR)glow(c,dot.x,dot.y,50+9*Math.sin(t*8),'#ffb033b8');
 circle(c,dot.x,dot.y,8.25,PROJECT.accent);
 if(!NO_LYRICS&&!flags.has('nosub')&&t<2.42){
   c.globalAlpha=1-ease(t,1.9,2.42);c.fillStyle='#fff2d7';c.font='bold 50px "Songti SC",serif';c.textAlign='center';c.fillText('小 镇 姑 娘',651,364);
   SubtitleBus.push({kind:'title',x:651+640-cx-132,y:309,w:264,h:70});
 }
}
MVTimeline.shots([[0,'earphone'],[2.53,'station'],[5.86,'train'],[8.84,'window'],[12.29,'smoke'],[15.03,'city'],[18.38,'star'],[21.27,'bloom'],[24.92,'return'],[27.42,'chord'],[29.04,'pair']].map(([t,f])=>[t,draw,{plate:'nocturne',focus:f,shotSize:'tracking'}]));
})();
