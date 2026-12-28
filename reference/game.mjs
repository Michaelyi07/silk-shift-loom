import {start,tick} from './rules.mjs'
import {draw} from './art.mjs'
const manual=new URLSearchParams(location.search).has('step')
const keys=["Enter","R","P","ArrowLeft","ArrowRight","Z"]
let data,state,phase,paused=false,queue=[],record=[],paint,canvas
function fresh(){
  state=start(data);queue=[];record=[];paused=false
}
function bind(scene){
  const key=(down,e)=>{
    const k=e.key.length===1?e.key.toUpperCase():e.key
    if(!keys.includes(k))return
    e.preventDefault()
    if(e.repeat)return
    if(phase==='title'&&down&&k==='Enter'){scene.scene.start('play');return}
    if(phase==='result'&&down&&k==='R'){scene.scene.start('play');return}
    if(phase!=='play'||state.over)return
    if(k==='P'&&down){paused=!paused;paint();return}
    if(!['Enter','R','P'].includes(k)&&(!paused||!down))queue.push({key:k,down})
  }
  const kd=e=>key(true,e),ku=e=>key(false,e)
  const blur=()=>{
    if(!manual&&phase==='play'&&!state.over){
      paused=true
      queue=keys.map(key=>({key,down:false}))
      paint()
    }
  }
  window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);window.addEventListener('blur',blur)
  scene.events.once('shutdown',()=>{
    window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);window.removeEventListener('blur',blur)
  })
}
function mount(scene,name){
  phase=name
  scene.add.image(0,0,'stage').setOrigin(0)
  paint=()=>{draw(canvas.context,state,phase,paused,data);canvas.refresh()}
  bind(scene);paint()
}
class Load extends Phaser.Scene{
  constructor(){super('load')}
  preload(){this.load.json('level','level.json')}
  create(){
    data=this.cache.json.get('level')
    canvas=this.textures.createCanvas('stage',1080,660)
    fresh();mount(this,'title')
  }
}
class Arena extends Phaser.Scene{
  constructor(){super('play')}
  create(){fresh();this.bank=0;mount(this,'play')}
  run(count){
    if(paused||state.over)return
    for(let i=0;i<count&&!state.over;i++){
      const input=queue.splice(0)
      tick(state,input)
      for(const e of input)record.push({scene:phase,frame:state.f,ms:Math.round(state.f*1000/data.rate),...e,target:state.lane+1,result:state.cue})
    }
    paint()
    if(state.over)this.scene.start('result')
  }
  update(t,delta){
    if(manual||paused)return
    this.bank+=Math.min(delta,120)*data.rate
    const n=Math.floor(this.bank/1000)
    if(n){this.bank-=1000*n;this.run(n)}
  }
}
class Result extends Phaser.Scene{
  constructor(){super('result')}
  create(){mount(this,'result')}
}
const game=new Phaser.Game({type:Phaser.CANVAS,parent:'screen',width:1080,height:660,
  audio:{noAudio:true},banner:false,backgroundColor:'#0e1321',
  scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
  scene:[Load,Arena,Result]})
window.inspectRun=()=>structuredClone({phase,state,record,paused,engine:Phaser.VERSION,canvas:game.renderer.type===Phaser.CANVAS})
if(manual)window.advance=n=>{
  if(phase!=='play'||!Number.isInteger(n)||n<1||n>3600)throw Error('Invalid step')
  game.scene.getScene('play').run(n)
}
