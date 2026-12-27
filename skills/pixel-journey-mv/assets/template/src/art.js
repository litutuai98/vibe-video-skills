// Twilight pier. All world coordinates are snapped before the 4x enlargement.
(() => {
  const layer=document.createElement('canvas');
  layer.width=320; layer.height=180;
  const c=layer.getContext('2d'), ink='#171833', purple='#40365b', gold='#ffcf82';
  function box(x,y,w,h,color){
    c.fillStyle=color;
    c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  function disk(x,y,r,col){
    for(let j=-r;j<=r;j++){
      const dx=Math.floor(Math.sqrt(r*r-j*j));
      box(x-dx,y+j,2*dx+1,1,col);
    }
  }
  function harbor(t,pan){
    ['#24214a','#433564','#71507c','#ab647e','#e88176','#ffa777',gold].forEach((col,i)=>box(0,i*16,320,16,col));
    disk(223-pan*.045,80,23,'#ffe8b0');
    for(let i=0;i<64;i++){
      const x=(noise(i)*400+400-pan*.12-t*1.5)%400-40;
      const y=3+noise(125+i)*83;
      if(y<38) box(x,y,1,1,Math.sin(i+t*3)>.2?'#fff2c9':'#71507c');
      else {
        box(x,y,12+i%36,2,'#ffa777');
        box(x+9,y-2,8+i%9,2,'#ffa777');
      }
    }
    for(let i=0;i<100;i++){
      const x=i*5-90-pan*.2,y=97-Math.round(13*noise(i+43)+8*Math.sin(i/5));
      box(x,y,6,108-y,'#624568');
      if(i%3===0)box(x+1,y+2,2,2,gold);
    }
    box(0,105,320,75,'#53456d');
    for(let j=0;j<280;j++){
      const x=(noise(j+90)*360+360-t*(j%4+1))%360-20,y=106+noise(j+600)*73;
      const reflection=Math.abs(x-222+pan*.045)<9+(y-100)*.25;
      box(x,y,2+j%13,1,reflection?gold:(j%3?'#71507c':'#ab647e'));
    }
    const ship=343-13*t-pan*.24;
    box(ship,98,53,7,ink); box(ship+3,105,46,3,purple);
    box(ship+9,89,30,9,purple); box(ship+17,83,6,6,ink);
    for(let j=0;j<6;j++)box(ship+11+5*j,92,3,3,gold);
    for(let j=0;j<13;j++)disk(ship+20+j*4,81-j*2+Math.sin(j+t*3)*2,1+j%3,'#ab647e');
  }
  function pier(pan){
    for(let x=-pan;x<350;x+=24){
      box(x,125,2,26,purple);box(x,157,8,23,ink);
      box(x,148,23,2,gold);box(x,150,23,4,'#ab647e');
    }
    box(0,124,320,2,purple);box(0,154,320,7,ink);
    for(let x=40-pan;x<360;x+=166){
      box(x,70,4,78,ink);box(x-4,142,12,6,ink);
      box(x,69,22,3,ink);box(x+15,72,2,5,ink);
      box(x+10,77,12,13,ink);box(x+12,79,8,9,'#ffe8b0');
      box(x+8,77,16,2,ink);box(x+8,90,16,2,ink);
    }
  }
  function traveler(x,running,t,recipient){
    const stride=running?Math.round(4*Math.sin(t*14)):1;
    const y=148-(running?Math.round(2*Math.abs(Math.cos(t*14))):0);
    const coat=recipient?'#65baba':'#f05c50';
    for(let s of [-1,1]){
      const foot=s*stride, lift=running&&s*Math.cos(t*14)>0?2:0;
      for(let k=0;k<7;k++)box(x+s*2+(foot-s*2)*k/6-1,y-9+k-lift,3,3,ink);
      box(x+foot-1,y-3-lift,4,3,ink);
    }
    box(x-6,y-19,13,12,ink);box(x-5,y-19,11,10,coat);
    box(x-6,y-29,13,11,ink);box(x+(recipient?-5:0),y-26,6,7,'#ffe8b0');
    box(x+(recipient?-4:4),y-24,1,2,ink);
    box(x-7,y-29,15,4,coat);box(x-5,y-32,11,3,coat);box(x-2,y-35,4,3,gold);
    box(x-6,y-19,13,3,gold);
    for(let i=0;i<12;i++)box(x+(recipient?1:-1)*(6+i),y-19+Math.sin(i*.5-t*8)*2,1,3,gold);
    const lift=recipient?ease(t,8.1,8.8):ease(t,6.3,7);
    for(let i=0;i<8;i++)box(x+(recipient?-1:1)*(4+i),y-15+i*(.7-1.5*lift),3,4,i>5?'#ffe8b0':coat);
  }
  function draw(ctx,t){
    const pan=250*ease(t,.5,8.2), x=78+328*ease(t,.4,8.35)-pan;
    harbor(t,pan);pier(pan);
    if(!NO_CHAR){
      traveler(x,t>.45&&t<8.22,t,false);
      traveler(470-pan,false,t,true);
    }
    const catchP=ease(t,6.1,8.65),pass=ease(t,9.15,10.65);
    const ex=(x+38+22*Math.sin(t*1.7))*(1-catchP)+(x+13)*catchP+38*pass;
    const ey=(104+12*Math.cos(t*2))*(1-catchP)+126*catchP-16*Math.sin(pass*Math.PI);
    box(ex-7,ey-5,15,11,ink);box(ex-6,ey-4,13,9,'#fff2c9');
    for(let i=-5;i<=5;i++)box(ex+i,ey+1-Math.abs(i),1,1,'#e88176');
    // Track the runner in the middle shot.
    const zoom=t>=3.8&&t<7.55?2:1;
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(layer,zoom===2?Math.round(x-58):0,zoom===2?69:0,320/zoom,180/zoom,0,0,1280,720);
  }
  MVTimeline.shots([[0,draw,{plate:'harbor',focus:'letter',shotSize:'wide'}],
    [3.8,draw,{plate:'pier',focus:'chase',shotSize:'medium'}],
    [7.55,draw,{plate:'ferry',focus:'exchange',shotSize:'wide'}]]);
})();
