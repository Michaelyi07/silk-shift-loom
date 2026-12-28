let c,back
const tau=Math.PI*2
function box(x,y,w,h,color,r=0){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function line(x,y,X,Y,color,w=2){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function disc(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function arc(x,y,r,a,b,color,w){
  c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function poly(points,color){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill()
}
function text(t,x,y,n,color,align='center',weight=700){
  c.font=weight+' '+n+'px "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y)
}
function grad(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
}
function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent');disc(x,y,r,g)
}
function layer(ctx,build){
  if(!back){
    back=document.createElement('canvas');back.width=1080;back.height=660
    c=back.getContext('2d');build()
  }
  c=ctx;c.drawImage(back,0,0)
}
const ink='#12132b',gold='#ffc479',silk='#70f7e4',rose='#ff507f',paper='#fff2d8'
function gem(x,y,w,h,col){poly([[x,y-h],[x+w,y],[x,y+h],[x-w,y]],col)}
function motif(x,y,r){
  c.save();c.translate(x,y)
  for(let i=0;i<8;i++){
    c.rotate(Math.PI/4)
    gem(0,-r*.59,r*.18,r*.42,i%2?'#844475':'#bb5d70')
    gem(0,-r*.59,r*.08,r*.22,'#371f47')
    disc(0,-r,2,gold)
  }
  gem(0,0,r*.27,r*.27,gold);gem(0,0,r*.12,r*.12,ink);c.restore()
}
function wall(){
  box(0,0,1080,660,grad(0,660,'#311d46','#11152e','#341c44'))
  for(let y=0;y<660;y+=5)line(0,y,1080,y,'#ffdbbe08',1)
  for(const x of [15,180,900,1065]){
    box(x-6,0,12,660,'#531e48')
    for(let y=0;y<660;y+=17)gem(x,y,4,7,'#d08171')
    for(let dx of [-9,9])line(x+dx,0,x+dx,660,'#94506a',1)
  }
  for(const x of [97,982]){
    motif(x,73,47);motif(x,582,39)
    for(const y of [138,265,397,523]){
      line(x-53,y,x+53,y,'#9e5872',1);gem(x,y,6,5,gold)
    }
  }
  for(let i=0;i<7;i++){
    const x=246+i*98
    box(x-48,95,96,492,i%2?'#1b1933':'#16162f')
    for(let dx=-42;dx<45;dx+=7)box(x+dx,100,1,480,'#cf98ff09')
    for(let y=183;y<570;y+=29)gem(x-49,y,2,4,'#96678c')
    for(let y=184;y<540;y+=80){
      for(const d of [-1,1])line(x,y+29,x+d*47,y,'#f7a3b411',2)
    }
    text('0'+(i+1),x,570,14,'#b595b1')
  }
  for(let y of [94,594]){
    box(193,y-6,694,12,grad(y-6,12,gold,'#8c4553','#482a45'),5)
    for(let x=206;x<881;x+=19)box(x,y-5,7,10,'#39243a',1)
  }
  text('织 机 攻 防',229,44,32,paper,'left')
  text('S I L K    S H I F T',231,72,12,gold,'left')
  text('七 梭 夜 织',851,50,20,gold,'right')
  text('←  →   换道',240,630,17,paper,'left')
  text('Z   切断',540,630,17,silk)
  text('P   暂停',850,630,17,paper,'right')
}
function spool(x,y,col,t){
  box(x-19,y-28,38,56,ink,6)
  box(x-17,y-20,34,40,col,5)
  for(let i=-16;i<=16;i+=5)line(x-17,y+i+2,x+17,y+i-2,'#51173780',2)
  box(x-12,y-19,7,38,'#ffffff38',3)
  for(const dy of [-23,23]){
    box(x-28,y+dy-5,56,10,grad(y+dy-5,10,paper,gold,'#9c494a'),5)
    disc(x,y+dy,4,ink);disc(x,y+dy,2,gold)
  }
  gem(x,y,14,16,ink);gem(x,y,9,11,paper);gem(x,y,4,7,col)
}
function shuttle(x,y,t){
  glow(x,y,55,'#50eddf77')
  for(const i of [-1,1]){
    poly([[x,y-8],[x+i*38,y-19],[x+i*31,y+6],[x+i*10,y+13]],'#128ba3')
    poly([[x,y-8],[x+i*38,y-19],[x+i*18,y+2]],silk)
    line(x+i*30,y+6,x+i*21,y+19,gold,3)
  }
  gem(x,y,18,33,ink);gem(x,y,15,30,paper);gem(x,y,10,20,'#008896')
  gem(x,y,6,11,silk);disc(x,y,3,paper)
}
export function draw(ctx,s,phase,paused,d){
  layer(ctx,wall)
  d.spindles.forEach(p=>spool(p.x,p.y,rose,s.f))
  shuttle(d.spindles[s.lane].x,d.playerY,s.f)
  box(302,246,476,103,ink,9)
  text('STARTER    /    织机输入实验台',540,276,22,silk)
  text(phase==='title'?'Enter 开始':paused?'P 继续':phase==='result'?'R 重开':s.cue,540,318,21,paper)
  text('帧 '+s.f+'    道 '+(s.lane+1),540,51,18,gold)
}
