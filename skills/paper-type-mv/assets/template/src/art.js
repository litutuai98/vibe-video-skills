// A travel journal assembled from cut letters, prints and train tickets.
(() => {
  const cream='#fff2cc',navy='#172f40',red='#d74832',blue='#488988',ochre='#edb54e';
  function paper(c,x,y,w,h,color,seed,shadow=true){
    c.save();c.translate(x,y);
    if(shadow){c.shadowColor='#20140845';c.shadowOffsetY=8;c.shadowBlur=10;}
    c.beginPath();
    for(let side=0;side<4;side++){
      const n=Math.ceil((side%2?h:w)/6);
      for(let i=0;i<n;i++){
        const f=i/n, k=noise(1000*side+seed+i)*6;
        c.lineTo([w*f,w-k,w*(1-f),k][side],[k,h*f,h-k,h*(1-f)][side]);
      }
    }
    c.closePath();c.fillStyle=color;c.fill();c.restore();
  }
  function photograph(c,t,pic){
    c.save();c.translate(860,355+100*(1-ease(t,0,.58)));c.rotate(.085-.05*ease(t,.4,3.6));
    paper(c,-281,-285,562,575,'#fff7df',92);
    c.beginPath();c.rect(-253,-260,506,490);c.clip();
    c.fillStyle=pic==='home'?navy:'#89b8b3';c.fillRect(-260,-270,520,510);
    c.fillStyle=pic==='home'?cream:ochre;c.beginPath();c.arc(85,-105-20*t,66,0,7);c.fill();
    if(pic==='home'){
      for(let i=0;i<5;i++){
        const x=-295+125*i,y=-85+65*Math.sin(i*5);
        paper(c,x,y,130,420,[blue,red,ochre][i%3],i);
        for(let j=0;j<8;j++){
          c.fillStyle=t>j*.2+.12*i?cream:navy;
          c.fillRect(x+20+j%2*52,y+32+Math.floor(j/2)*65,30,38);
        }
      }
    } else {
      for(let j=0;j<5;j++){
        c.fillStyle=[blue,cream,navy,blue,navy][j];c.beginPath();c.moveTo(-260,250);
        for(let x=-260;x<=260;x+=8)c.lineTo(x,j*54-10+10*Math.sin(j+3*t+x*.02)+noise(x)*5);
        c.lineTo(260,250);c.fill();
      }
      if(pic==='sun'){
        c.translate(-190+82*t,58+6*Math.sin(t*3));c.rotate(.08*Math.sin(4*t));
        c.fillStyle=red;c.fill(new Path2D('M-82 0 L79 0 47 36 -51 36Z'));
        c.fillStyle=cream;c.fill(new Path2D('M-7 -152 L-7 -9 -68 -9 Z M1 -122 L65 -10 1 -10Z'));
      }else{
        c.fillStyle=navy;c.fillRect(-260,131,520,32);
        c.translate(253-255*t,0);
        for(let i=0;i<5;i++){
          paper(c,168*i,22,168,108,red,i);
          for(let j=0;j<3;j++){c.fillStyle=cream;c.fillRect(168*i+14+j*49,45,35,44);}
        }
      }
    }
    c.restore();
  }
  function draw(index){
    return (c,t,lt,dur)=>{
      const [,,title,label,pic]=PROJECT.cards[index];
      c.fillStyle='#e6d4ad';c.fillRect(0,0,1280,720);
      c.strokeStyle='#9d785b36';c.lineWidth=1;
      for(let i=0;i<1280;i+=38){c.strokeRect(i,0,38,720);if(i<720)c.strokeRect(0,i,1280,38);}
      c.save();c.translate(0,9*Math.sin(t*1.3));c.rotate(-.05);
      paper(c,-50,205,810,410,blue,33);paper(c,-80,244,820,386,cream,49);c.restore();
      photograph(c,lt,pic);
      if(!NO_LYRICS){
        const chars=Array.from(title),size=Math.min(248,530/chars.length);
        chars.forEach((ch,i)=>{
          const p=ease(lt,.06+.17*i,.56+.17*i);
          const x=342+(i-(chars.length-1)/2)*(size+7),y=342+(i%2?20:-12)-560*(1-p);
          c.save();c.translate(x,y);c.rotate((i%2?.065:-.07)+.23*(1-p));
          paper(c,-size*.51,-size*.59,size*1.02,size*1.18,i%2?red:navy,i*41);
          c.fillStyle=cream;c.font='900 '+size*.94+'px "Songti SC",serif';
          c.textAlign='center';c.textBaseline='middle';c.fillText(ch,0,8);c.restore();
          if(p>.1)SubtitleBus.push({kind:'paper',x:x-size*.55,y:y-size*.65,w:size*1.1,h:size*1.3});
        });
      }
      if(!NO_LYRICS){c.save();c.translate(114,548);c.rotate(-.05);
      paper(c,-14,-38,365,62,ochre,17);c.font='bold 29px monospace';c.fillStyle=navy;c.fillText(label,8,4);c.restore();}
      c.save();c.translate(851,82);c.rotate(-.12);paper(c,-111,-26,222,56,'#efb14bc7',7,false);c.restore();
      if(!NO_DECOR){
        for(let i=0;i<8500;i++){
          c.fillStyle=i%2?'#fff7d82a':'#301c181c';
          c.fillRect(noise(i)*1280,noise(i+23000)*720,1+i%4,2);
        }
      }
      if(index+1<PROJECT.cards.length){
        const wipe=ease(lt,dur-.4,dur);
        if(wipe)paper(c,1286-1310*wipe,-12,1350,760,'#e6d4ad',49,false);
      }
    };
  }
  MVTimeline.shots(PROJECT.cards.map(([start,,,label,pic],i)=>[start,draw(i),{plate:pic,focus:label,shotSize:'insert'}]));
})();
