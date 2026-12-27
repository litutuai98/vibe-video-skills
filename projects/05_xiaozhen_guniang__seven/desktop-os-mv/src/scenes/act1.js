(() => {
 const D=DESKTOP_WORLD,O=OSChrome,F=DesktopFX,M=PixelMascot;
 const {rect:R,box:B,label:L,u}=D;
 function desk(c,t){
  D.drawWallpaper(c,t,{theme:'midnight_glow',camX:t*24});
  D.menu(c,t,'终端');
  const {main:m,cards,dock}=O.layoutDesktop(1280,720),clock=D.storyClock(t),pb=O.playbackState(PROJECT.duration,t);
  const args=i=>[c,...['x','y','w','h'].map(k=>cards[i][k])];
  O.drawMusicWidget(...args(0),{title:'小镇姑娘',artist:'LOCAL · STEREO',t,bpm:100,progress:pb.progress,label:pb.label});
  O.drawWeatherWidget(...args(1),{city:'小镇',temp:'18°',hi:'22°',lo:'13°',cond:'night',t});
  O.drawClockWidget(...args(2),{...clock,t});
  O.drawPhotoWidget(...args(3),{caption:'去年今日',t,drawInner:(cc,x,y,w,h)=>D.photo(cc,t,x,y,w,h)});
  O.drawDock(c,{...dock,t,active:2,bounceIdx:8,bounceK:u(t,1.4,2)});
  let preview;
  O.drawTerminal(c,m.x,m.y,m.w,m.h,{title:'archive — zsh',t,pad:18,fontSize:16,lineH:26,statusLeft:'▶  Quick Look',statusRight:'H.264  •  Stereo',lines:[
   {at:-3,kind:'cmd',text:'open ~/Movies/Station.mov'},
   {at:-2,kind:'toolsub',text:t<1.45?'最近打开  /  去年今日':'正在播放  /  去年今日'}
  ],stageDraw(cc,r){
    const cy=r.y+r.h*.46,cx=r.x+r.w*.697,py=cy+90;
    preview={x:cx-206,y:cy-112,w:412,h:224};
    const v=preview;
    R(cc,v.x-5,v.y-5,v.w+10,v.h+10,8,'#847777');D.photo(cc,t,v.x,v.y,v.w,v.h);
    const target=cx-206-8.5*17;
    const ex=target-42*(1-u(t,0,.94));
    const opt={px:17,bob:false,t,pose:t<.9?'march':t<1.8?'reach':'idle',emotion:t<.88?'deadpan':t<1.58?'focus':'shocked'};
    const hand=M.anchors(ex,py,opt).handR;
    R(cc,r.x,py,v.x-r.x,4,2,'#EAC28D');
    D.hero(cc,ex,py,t,opt);
    if(t>.93)F.drawLightPool(cc,hand.x,hand.y,80,'#FFBE71',.5);
    R(cc,cx-50,cy-50,100,100,50,'#21202AC0');
    cc.fillStyle='#FFF6D8';cc.beginPath();cc.moveTo(cx-13,cy-23);cc.lineTo(cx+24,cy);cc.lineTo(cx-13,cy+23);cc.fill();
    const p=u(t,.48,1.43);
    O.drawCursor(cc,cx+226*(1-p),cy+152*(1-p),1.65);
    cc.strokeStyle='#FFE7B8';cc.lineWidth=3;cc.beginPath();cc.arc(cx,cy,50+u(t,1.46,1.95)*61,0,Math.PI*2);cc.stroke();
    O.drawSpectrum(cc,r.x,r.y+r.h-58,r.w,54,{count:73,t,bpm:100,gap:4,step:5});
  }});
  if(t>1.57){
   const p=u(t,1.57,2.53);
   O.drawCardMorph(c,preview,{x:60,y:88,w:1160,h:425},p,(cc,r)=>{
    D.photo(cc,t,r.x,r.y,r.w,r.h);
    cc.save();cc.translate(r.x,r.y);cc.scale(r.w/1160,r.h/425);cc.globalAlpha*=p;D.station(cc,t);cc.restore();
   },{linear:true,endRadius:0});
  }
 }
 DesktopOSTimeline.shots([[0,desk,D.meta('cli','play','medium')]]);
})();
