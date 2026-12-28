export function start(d){
  return {f:0,lane:d.lane,d,over:'',hits:0,ready:0,cut:0,hurt:0,
    cue:'等待首弹 · 护结消耗后按 Z',bullets:[],log:[],
    threads:d.spindles.map(()=>({live:true,shield:true,fired:0,blocked:0,through:0,flash:0,cutAt:null}))}
}
function event(s,lane,kind,id){
  s.log.push({scene:'play',frame:s.f,lane:lane+1,kind,id})
}
function action(s,key){
  if(key==='ArrowLeft'||key==='ArrowRight'){
    s.lane=Math.max(0,Math.min(s.threads.length-1,s.lane+(key==='ArrowRight'?1:-1)))
    s.cue='梭位 0'+(s.lane+1)
    return
  }
  if(key!=='Z')return
  const t=s.threads[s.lane]
  if(!t.live){s.cue='此源已断 · 换道';return}
  if(t.shield){s.cue='护结尚在 · 等待首弹';return}
  if(s.ready>s.f){s.cue='梭刃回充中';return}
  t.live=false;t.cutAt=s.f;s.cut++;s.ready=s.f+s.d.charge
  event(s,s.lane,'cut');s.cue='切断 0'+(s.lane+1)+' 号源'
  if(s.cut===s.threads.length)s.over='win'
}
export function tick(s,events=[]){
  if(s.over)return
  s.f++
  for(const e of events)if(e.down&&!s.over)action(s,e.key)
  if(s.over)return
  const d=s.d
  s.threads.forEach((t,i)=>{
    const emitter=d.spindles[i],age=s.f-1-emitter.delay
    if(t.live&&age>=0&&d.volley.includes(age%d.period)){
      const id=(i+1)+'-'+(++t.fired)
      s.bullets.push({lane:i,y:emitter.y,id})
      event(s,i,'fire',id)
    }
  })
  const next=[]
  for(const b of s.bullets){
    const before=b.y
    b.y+=d.speed
    const t=s.threads[b.lane]
    if(before<d.shieldY&&b.y>=d.shieldY){
      if(t.shield){
        t.shield=false;t.blocked++;t.flash=s.f+22
        event(s,b.lane,'block',b.id)
        if(s.lane===b.lane)s.cue='护结耗尽 · Z 切断'
        continue
      }
      t.through++;event(s,b.lane,'pass',b.id)
    }
    if(!s.over&&b.lane===s.lane&&Math.abs(b.y-d.playerY)<=14){
      s.hits++;s.hurt=s.f+22;s.cue='经线击穿  '+s.hits+' / 3'
      event(s,b.lane,'hit',b.id)
      if(s.hits===3)s.over='loss'
      continue
    }
    if(b.y<600)next.push(b)
  }
  s.bullets=next
}
