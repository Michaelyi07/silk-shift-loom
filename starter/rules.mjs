export function start(d){
  return {f:0,lane:d.lane,d,over:'',cue:'← → 换道，Z 检测切线输入'}
}
export function tick(s,events=[]){
  s.f++
  for(const e of events)if(e.down){
    if(e.key==='ArrowLeft')s.lane=Math.max(0,s.lane-1)
    if(e.key==='ArrowRight')s.lane=Math.min(s.d.spindles.length-1,s.lane+1)
    s.cue='收到 '+e.key+' · 第 '+(s.lane+1)+' 道'
  }
  // Implement waves, protection, shuttle, and win/loss from TASK.md.
}
