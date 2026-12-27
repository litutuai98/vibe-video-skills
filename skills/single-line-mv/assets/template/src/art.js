// The entire contour has a single move command. The pen uses the same length as the ink.
(() => {
  const d=[
    'M-12 550 Q153 546 302 550',
    // cup, handle, rim, steam
    'C256 532 240 506 237 486 C109 512 130 389 225 428',
    'C195 402 116 427 157 476 Q175 498 232 472 L218 397',
    'C235 366 453 369 470 395 C453 422 231 416 218 397',
    'Q330 369 468 396 Q469 518 408 548 L302 550',
    'C368 529 419 473 373 421 C267 318 441 322 367 237',
    'C292 151 461 158 518 180',
    // steam becomes the ridge line
    'L570 131 583 141 649 77 734 173 777 140 882 236',
    'Q956 280 1038 208 C1158 99 952 42 943 145',
    'C937 233 1042 247 1106 181 Q1144 161 1206 184',
    // a sleeping cat's tail and back
    'C1380 256 1022 315 1096 424 C1207 578 978 596 939 535',
    'C1030 579 1144 511 1082 432 C1022 340 890 313 764 382',
    'L706 332 683 399 Q637 394 598 411 L556 373 563 450',
    'Q492 527 635 537 Q691 546 747 503 Q782 460 764 382',
    // sleepy eyes, muzzle and paws
    'Q782 463 736 475 Q697 489 682 461 Q703 484 720 464',
    'Q700 496 650 493 L638 504 623 493',
    'Q605 499 590 468 Q610 485 619 460 Q595 499 553 478',
    'Q530 513 589 533 Q513 527 516 550 L677 550',
    'C682 526 730 519 748 546 Q753 558 843 545',
    'C730 521 782 433 861 452 Q935 457 939 535',
    'Q853 565 766 549 Q1016 552 1296 548'
  ].join(' ');
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d',d);
  const length=path.getTotalLength(), ink=new Path2D(d);
  function draw(c,t){
    c.fillStyle='#f5efdf';c.fillRect(0,0,1280,720);
    if(!NO_DECOR){
      c.fillStyle='#ab83431b';
      for(let i=0;i<12000;i++)c.fillRect(noise(i)*1280,noise(13000+i)*720,i%4+1,1);
    }
    c.save();c.globalAlpha=.85*ease(t,4.4,6);c.fillStyle='#edaa70';
    c.beginPath();c.arc(1002,154,67+4*Math.sin(t),0,7);c.fill();c.restore();
    const u=segment(t,0,10.7);
    const written=length*(.75*u+.25*u*u*(3-2*u));
    c.lineCap='round';c.lineJoin='round';c.lineWidth=4.7;c.strokeStyle='#27373c';
    c.setLineDash([written,length+15]);c.stroke(ink);c.setLineDash([]);
    const tip=path.getPointAtLength(written);
    c.fillStyle=PROJECT.accent;c.beginPath();c.arc(tip.x,tip.y,8,0,7);c.fill();
    if(!NO_LYRICS && t>9.65){
      c.globalAlpha=ease(t,9.65,10.75);
      c.textAlign='center';c.font='44px "Songti SC",serif';c.fillText(PROJECT.caption,640,640);
      const w=c.measureText(PROJECT.caption).width;
      SubtitleBus.push({kind:'title',x:640-w/2,y:592,w,h:64});
    }
  }
  MVTimeline.shots([0,3.6,7.2].map((t,i)=>[t,draw,{plate:'paper',focus:['cup','hills','cat'][i],shotSize:'wide'}]));
})();
