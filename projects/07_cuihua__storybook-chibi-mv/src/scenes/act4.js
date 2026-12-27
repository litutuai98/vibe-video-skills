(()=>{
const {C,F,k,m,h,S,K,P,T,e,beat,mod,ink,red,paper,gold,tx,op,paint,dot,rect,path,line,sky,shade,sun,star,flower,leaves,bush,front,drift,layer,house,hills,street,cord,hero,surge,cup,tear,tape,shots}=Book;
function city(c,t,shift){
 sky(c,'#102441','#9e6795');sun(c,330+shift*.09,155,72,paper);
 for(let j=0;j<3;j++)for(let i=0;i<22;i++){
 let x=mod(i*87-shift*(.3+j*.28),1914)-340,y=234+j*93+h(i+7*j)*134;
 rect(c,x,y,95,540,['#674f7a','#354265','#222e52'][j]); if(i%3===0){line(c,[x+31,y,x+31,y-52],'#29345c',5);dot(c,x+31,y-52,5,'#ff8e75')}
 for(let row=1;row<=5;row++)for(let q=0;q<3;q++)rect(c,x+10+24*q,y+28*row,11,12,h(i+17*row+4*q)>.68?'#ffd680':'#a9a5d843',2)
 }
 drift(c,t,true,43)
}
function stitch(c,x,y,r,f,base=0){
 let end=Math.max(.01,Math.min(1,f));let pts=[];
 for(let i=0;i<=Math.ceil(300*end);i++){let w=Math.min(end,i/300)*T,a=w+base; let d=r*(.74+.23*K(w*5));pts.push(x+d*S(a),y-d*K(a))}
 line(c,pts,paper,r*.11);line(c,pts,red,r*.074);c.save();c.setLineDash([3.8,12]);line(c,pts,'#ffd396',r*.017);c.restore();
 return {x:pts.at(-2),y:pts.at(-1)}
}
shots([[44.45,(c,t,l,d,p)=>{
 city(c,t,l*556);rect(c,0,511,1280,209,'#556879');line(c,[0,526,1280,526],paper,5);
 for(let j=0;j<8;j++){let x=mod(j*233-t*693,1864)-240;line(c,[x,578,x+130,578],'#f8d789',7)}
 let x=179+511*p;
 let a=hero(c,'b',x,534,1.60,t,{view:'side',pose:'run',emotion:'teary',...C.jump(l,1.35,2.06,88)});
 let X=x+437,Y=279-80*S(P*p);
 cord(c,a.p.x,a.p.y,X,Y,77,t,32);flower(c,X,Y,30,paper,t*3);
 for(let j=0;j<6;j++)rect(c,mod(314*j-l*1200,1884)-288,593,13,146,'#1b2138');
 rect(c,0,583,1280,18,'#25324c',6,paper,2)
}],[47,(c,t,l,d,p)=>{
 city(c,t,l*96);path(c,[-20,483,1083,483,1083,557,997,603,997,753,-20,753],'#14213f',paper,4);
 let a=hero(c,'b',655+110*e(l,0,1.1),479,1.34,t,{...C.turn(l,.38,1.27,.125,.5),pose:l<.88?'wave':'stand',lookUp:true,emotion:'teary'});
 let traj=F.sampleTrajectory([[1088,319],[1130,177],[1023,106],[815,69],[563,80]],{dur:2.2}),q=traj.at(p);
 cord(c,a.p.x,a.p.y,q.x,q.y,49,t,38);flower(c,q.x,q.y,32,paper,t*2);
 for(let i=0;i<4;i++){let z=traj.at(Math.max(0,p-.04*i));star(c,z.x,z.y,16-i*3)}
}],[49.15,(c,t,l,d,p)=>{
 sky(c,'#16214a','#504986');drift(c,t,true,100);
 let x=640+85*S(t*.68),y=289;
 F.drawLightPool(c,x,y,544,'#ffb285',.28);
 let g=e(l,.01,2.59),q=stitch(c,x,y,216+35*S(t*3),g,.15*t);
 cord(c,q.x,q.y,193+960*e(l,1.91,3.2),708,132,t,31);
 for(let j=0;j<5*g;j++){let a=P*.4*j+.15*t;star(c,x+239*S(a),y-239*K(a),27+beat(t)*16,paper)}
 surge(c,x,y,l,2.36);layer(c,x=>600+29*S(t+x*.011),'#19224d')
}],[52.4,(c,t,l,d,p)=>{
 sky(c,'#ba6148','#efae67');
 for(let j=0;j<19;j++)line(c,[0,j*41,1280,j*41-188],'#652e3b40',4);
 for(let i=0;i<5;i++)tx(c,i<3?67+i*97:1054+(i-3)*105,110+500*h(i+8),.72,.81-.22*i,()=>{
 rect(c,-48,-77,96,155,i%2?'#9c3643':'#2f7e72',8,ink,4);for(let i=0;i<20;i++)line(c,[-46,-68+7*i,46,-63+7*i],'#ffe1ba60',3);
 rect(c,-57,-90,114,20,paper,5,ink);rect(c,-57,72,114,20,paper,5,ink)
 });
 let x=619+34*p,y=310;dot(c,x+7,y+13,274,'#632c3e73');dot(c,x,y,269,'#c87c48',ink,5);dot(c,x,y,249,'#ffebc5','#995836',8);
 c.save();c.beginPath();c.arc(x,y,242,0,T);c.clip();
 for(let i=0;i<49;i++){line(c,[x-244,y-240+10*i,x+250,y-240+10*i],'#bb915537',1.6);line(c,[x-240+i*10,y-249,x-240+i*10,y+256],'#bb915530',1.6)}
 let q=stitch(c,x,y,189,e(l,.05,2.57),.6);op(c,e(l,1.86,2.85),()=>flower(c,x,y,99,'#fbb973',.12));
 c.restore();rect(c,x-22,32,46,24,gold,6,ink,3);
 let z=e(l,2.64,3.21);let px=q.x+22+257*z,py=q.y-30+37*z;
 cord(c,q.x,q.y,px+108,py-95,23,t,8,5);
 line(c,[px,py,px+108,py-95],ink,9);line(c,[px,py,px+108,py-95],paper,4);dot(c,px+108,py-95,6,paper,ink,2);
 tx(c,px+67,py-48,.86,.49,()=>{rect(c,-2,-56,440,117,'#ffdebd',48,ink,4);rect(c,169,-72,340,156,'#2c7c7a',28,paper,5);rect(c,-44,-6,152,57,'#ffe0c0',26,ink,5)})
}],[55.65,(c,t,l,d,p)=>{
 hills(c,t,l*44,1);layer(c,x=>495+43*S(x*.006),'#af954f');
 let x=410-77*p,g=e(l,.36,1.34);
 let a=hero(c,'b',x,471+70*p,1.65-.42*p,t,{view:'q',pose:l<1.62?'reach':'wave', ...C.emotions(l,[[0,'teary'],[1.17,'closed'],[1.94,'smile'],[3.33,'shy']]),nod:.1-.24*g});
 let q=F.sampleTrajectory([[590,326],[730,263],[899,265],[1013,177],[1170,132],[1371,65]],{dur:3.1}).at(e(l,.39,4.1));
 let X=m(a.p.x,q.x,g),Y=m(a.p.y,q.y,g);flower(c,X,Y,41-15*p,'#fff8d6',t*2.3);
 for(let i=0;i<10;i++){let b=P*.2*i;dot(c,X+K(b)*43,Y+S(b)*43,3.3,red)}
 surge(c,563,315,l,.83);
 let B=cup(c,{x:697,y:492},-1,1.31,-.26);cord(c,B.x,B.y,831,521,17,t,4);
 layer(c,x=>563+22*S(x*.011),'#607f49','fg');front(c,t,-l*92);drift(c,t,false,46);
 op(c,e(l,3.93,4.35)*.57,()=>rect(c,0,0,1280,720,paper))
}]])
})();
