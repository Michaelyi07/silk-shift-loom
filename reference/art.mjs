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
  const f=s.f,title=phase==='title',pos=d.spindles[s.lane].x
  const ready=s.ready<=f
  box(pos-44,106,88,450,grad(106,450,'#37ead707','#37ead724','#37ead744'),9)
  for(const [i,p] of d.spindles.entries()){
    const t=s.threads[i],x=p.x
    if(t.live){
      const col=t.shield?silk:gold
      for(let dy=0;dy<350;dy+=8){
        const a=Math.sin((dy+f)*.07)*3
        line(x+a,166+dy,x-a,174+dy,t.shield?'#55cdb999':'#ed876786',1.7)
      }
      const since=(f-1-p.delay)%d.period
      if(f>p.delay&&d.volley.some(v=>since>=v&&since-v<7))glow(x,p.y,55,rose)
      spool(x,p.y,rose,f)
      if(t.shield){
        glow(x,d.shieldY,45,'#57f7d844')
        for(const j of [-1,1]){gem(x+j*16,d.shieldY,21,10,silk);gem(x+j*16,d.shieldY,14,5,ink)}
        gem(x,d.shieldY,14,18,paper);gem(x,d.shieldY,9,12,'#239990')
      }else{
        for(const j of [-1,1])line(x+j*29,325,x+j*18,334,gold,3)
        if(i===s.lane&&ready){
          box(x-29,355,58,25,gold,5);text('Z 切',x,368,15,ink)
        }
      }
      if(f<t.flash)arc(x,329,8+(22-t.flash+f)*1.7,0,tau,silk,2)
      if(i===s.lane)arc(x,p.y,37,0,tau,col,2)
    }else{
      gem(x,p.y,22,23,'#32283e')
      line(x-9,p.y,x-2,p.y+7,silk,3);line(x-2,p.y+7,x+11,p.y-8,silk,3)
      if(f-t.cutAt<15){
        glow(x,340,90,'#65ffdd55')
        line(x,510,x,147,silk,13);line(x,510,x,147,paper,5)
        for(let j=0;j<12;j++){
          const r=8+(f-t.cutAt)*3
          gem(x+r*Math.cos(j*2.4),p.y+r*Math.sin(j*2.4),3,7,gold)
        }
      }
    }
  }
  line(201,527,878,527,'#55f7de54',2)
  for(const b of s.bullets){
    const x=d.spindles[b.lane].x,y=b.y
    gem(x,y-11,7,23,'#f6408050');gem(x,y,11,15,ink)
    gem(x,y,9,13,rose);gem(x,y,4,7,paper)
  }
  shuttle(pos,d.playerY,f)
  if(f<s.hurt){
    arc(pos,527,46,0,tau,rose,5)
    box(195,99,690,488,'#ff275318')
  }
  text('已切断',97,171,17,paper)
  text(s.cut+' / 7',97,216,31,gold)
  text('击穿',97,301,17,paper)
  for(let i=0;i<3;i++){
    gem(59+i*38,349,14,19,i<s.hits?rose:'#70425e')
    gem(59+i*38,349,8,12,i<s.hits?paper:ink)
  }
  text('梭刃回充',97,432,17,paper)
  box(41,462,112,8,'#593955',4)
  box(41,462,112*(1-Math.max(0,s.ready-f)/d.charge),8,silk,4)
  text(ready?'就绪':((s.ready-f)/d.rate).toFixed(1)+' s',97,494,17,silk)
  for(const [y,a,b,col] of [[171,'粉色飞梭','避开弹幕',rose],[301,'青色护结','仅挡首弹',silk],[432,'金色经线','对准切断',gold]]){
    text(a,982,y,18,col);text(b,982,y+36,16,paper)
  }
  text('R  结算重开',982,490,14,'#ebb7b7')
  text(s.cue,563,51,17,paper)
  if(title||paused||s.over){
    box(292,205,496,105,ink,12);box(298,211,484,93,grad(211,93,'#402446','#261833'),10)
    for(const x of [332,748])motif(x,257,22)
    text(title?'ENTER    启动织机':paused?'P    恢复织造':s.over==='win'?'七源尽断   ·   胜利':'三次击穿   ·   失败',540,240,25,title?gold:s.over==='loss'?rose:silk)
    text(title?'首弹破结，切断全部七个发射源':paused?'换道躲开仍在飞行的弹幕':'R  再织一局    /    切断 '+s.cut+'    击穿 '+s.hits,540,278,16,paper)
  }
}
