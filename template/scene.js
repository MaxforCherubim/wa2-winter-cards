const crystal='<svg viewBox="-60 -60 120 120" fill="none" stroke="currentColor" stroke-width="1.3">'+
 Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+')" d="M0 0V-55 M-12 -44L0 -33L12 -44 M-7 -49L0 -42L7 -49 M0 -8L-9 -17L0 -29L9 -17Z M0 -21L-18 -31L-18 -10Z"/>').join('')+'</svg>'
document.querySelector('#ornament').innerHTML=crystal
const stage=document.querySelector('#stage'),credit=document.querySelector('#name')
const cards=Array.from({length:5},()=>{
 const node=document.createElement('article')
 node.innerHTML='<section><div class="face front"></div><div class="face back" aria-hidden="true"><div class="foil"></div><div class="back-print"></div><div class="back-credit">©AQUAPLUS</div></div></section>'
 stage.append(node)
 return node
})
let seed=572
const random=()=> (seed=seed*16807%2147483647)/2147483647
const flakes=Array.from({length:155},()=>{
 const left=random(),top=random(),depth=random()**3,phase=random()*Math.PI*2
 return {left,top,phase,radius:.0008+.00365*depth,alpha:.71-.49*depth,
  drift:.017+.019*depth,fall:1.1/40*(depth<.50?1:2)}
})
const ctx=document.querySelector('#snow').getContext('2d')
const playback={profile:'auto',onBattery:false,paused:false,bonus:true,fps:30,
 get quality(){return this.profile==='auto'?(this.onBattery?'quiet':'balanced'):this.profile}}
if(navigator.getBattery){
 navigator.getBattery().then(battery=>{
  function refresh(){playback.onBattery=!battery.charging}
  refresh()
  battery.addEventListener('chargingchange',refresh)
 }).catch(()=>{})
}
const sceneRoot=document.getElementById('locations')
const places=new Set([...album.flat(),...weddings].map(entry=>entry.place))
const scenes=new Map([...places].map(place=>{
 const layer=document.createElement('div')
 layer.className=place
 layer.style.backgroundImage='url("art/'+place+'.jpg")'
 layer.style.opacity='0'
 sceneRoot.append(layer)
 return [place,layer]
}))
let oldFrom,oldTo,oldAmount
function showPlace(from,to,amount){
 if(from===to)amount=1
 if(from===oldFrom&&to===oldTo&&amount===oldAmount)return
 const festival=to==='festival'?amount:from==='festival'?1-amount:0
 stage.style.translate='0 '+(festival*9.6)+'vh'
 document.body.classList.toggle('campus',festival>.08)
 if(from!==oldFrom||to!==oldTo){
  for(const [id,layer] of scenes){
   layer.style.zIndex=id===to?1:0
   layer.style.opacity=id===from?1:0
  }
 }
 scenes.get(to).style.opacity=amount
 if(amount===1&&from!==to)scenes.get(from).style.opacity=0
 else if(from!==to&&oldAmount===1)scenes.get(from).style.opacity=1
 oldFrom=from;oldTo=to;oldAmount=amount
}
let w,h
function resize(){
 w=innerWidth;h=innerHeight
 stage.style.setProperty('--fit',.72*w/h)
 stage.style.setProperty('--wide',.53*w/h)
 const ratio=Math.min(1,1280/w,800/h)
 ctx.canvas.width=Math.round(w*ratio);ctx.canvas.height=Math.round(h*ratio)
 ctx.setTransform(ctx.canvas.width/w,0,0,ctx.canvas.height/h,0,0)
}

onresize=resize;resize()
const clamp=x=>Math.min(1,Math.max(0,x))
function ease(x){x=clamp(x);return x*x*(3-2*x)}
const mod=(a,b)=>(a%b+b)%b
let fixed=new URLSearchParams(location.search).get('t')
const proof=new URLSearchParams(location.search).get('ending')
const liveProgram=createProgram(()=>playback.bonus&&Math.random()<.10?weddings[Math.floor(Math.random()*2)]:null)
function entryAt(n){
 if(fixed===null)return liveProgram(n)
 // Fixed-time previews and 40-second exports are reproducible.
 const bonus=weddings.find(item=>item.id===proof)
 if(bonus&&n===5)return bonus
 return cardAt(bonus&&n>5?n-1:n)
}

const reel=location.search.includes('reel')
const period=reel?8/3:8
const smoother=a=>{a=clamp(a);return a*a*a*(10+a*(-15+6*a))}
let seconds=0,last=null,nextFrame=0,nextCard=0,lastPhase=NaN
let flakeTime=0,lastRate=0
function resetClock(){
 last=null;nextFrame=nextCard=0
}
document.addEventListener('visibilitychange',resetClock)
function drawSnow(t,quiet){
 ctx.clearRect(0,0,w,h)
 ctx.fillStyle='#eaf7ff'
 const count=quiet?40:flakes.length,wind=t*Math.PI/5
 for(let i=0;i<count;i++){
  const f=flakes[i]
  const x=mod(f.left*w+h*f.drift*Math.sin(wind+f.phase),1.1*w)-.05*w
  const y=mod(f.top+t*f.fall,1.1)*h-.05*h
  ctx.globalAlpha=f.alpha
  ctx.beginPath();ctx.arc(x,y,h*f.radius,0,2*Math.PI);ctx.fill()
 }
}
const frontNodes=cards.map(c=>c.querySelector('.front'))
const foils=cards.map(c=>c.querySelector('.foil'))
function frame(ms){
 const quality=playback.quality,quiet=quality==='quiet'
 if(fixed===null){
  requestAnimationFrame(frame)
  if(document.hidden||playback.paused){resetClock();return}
  const rate=Math.min(playback.fps,quiet?15:quality==='smooth'?30:25)
  if(rate!==lastRate){nextFrame=nextCard=0;lastRate=rate}
  const dt=last===null?0:Math.max(0,ms-last)/1000
  seconds+=Math.min(.25,dt)
  // A long scheduling gap must not fling foreground flakes down the screen.
  flakeTime+=Math.min(.064,dt)*(quiet ? .65 : 1)
  last=ms
  if(ms+.5<nextFrame)return
  const stepMs=1000/rate
  if(nextFrame===0||ms-nextFrame>=stepMs)nextFrame=ms
  nextFrame+=stepMs
  // The snow layer keeps a steady cadence through turns and long holds.
  drawSnow(flakeTime,quiet)
  const running=Math.abs(seconds/period-Math.round(seconds/period))<.31
  if(running||quality==='smooth')nextCard=0
  else{
   if(ms+.5<nextCard)return
   const interval=1000/(quiet?3:8)
   nextCard=(!nextCard||ms-nextCard>=interval?ms:nextCard)+interval
  }
 }else drawSnow(Number(fixed),quiet)
 const t=fixed===null?seconds:Number(fixed),beat=t/period,step=Math.floor(beat)
 // The handoff spans both sides of the beat, with no stop at the midpoint.
 const nearest=Math.round(beat),u=beat-nearest
 const travel=smoother(.5+u/(reel ? .94 : .62))
 const phase=nearest-1+travel
 const current=entryAt(step)
 showPlace(entryAt(nearest-1).place,entryAt(nearest).place,travel)
 if(credit.textContent!==current.en){
  credit.textContent=current.en
  credit.style.setProperty('--row',current.row*20+'%')
  credit.style.setProperty('--len',current.name.length)
 }
 credit.style.opacity=smoother(Math.abs(u)*8)
 const moving=phase!==lastPhase||fixed!==null
 lastPhase=phase
 for(let i=0;i<5;i++){
  const node=cards[i],n=i+5*Math.round((phase-i)/5)
  const d=n-phase,angle=d*Math.PI*.4,z=Math.cos(angle),x=Math.sin(angle)
  if(!moving&&playback.quality==='quiet')continue
  if(moving){
   const front=frontNodes[i]
   front.style.visibility=Math.abs(d)>.86?'hidden':'visible'
   foils[i].parentElement.style.visibility=Math.abs(d)<.12?'hidden':'visible'
   if(Math.abs(d)<=.86||fixed!==null)drawCard(front,entryAt(n))
  }
  const flip=180*smoother((Math.abs(d)-.04)/.88)*Math.sign(-d)
  const depth=(z-1)*56
  const drift=playback.quality==='quiet'?0:.56*Math.sin(t*Math.PI/4+angle)
  const dx=x*(54+3*z),dy=-(20-6*z)*(1-z)+x*3+drift
  node.style.transform='translate3d('+dx+'vh,'+dy+'vh,'+depth+'vh) rotateZ('+(x*9)+'deg)'
  node.firstChild.style.transform='rotateY('+(flip-x*25)+'deg)'
  node.style.zIndex=Math.round(1000*z)+1001
  // Keep the paper opaque. The reflection moves with the card's angle.
  if(Math.abs(d)>.28&&(moving||playback.quality==='smooth')){
   const reflection=12*x+6*Math.sin(t*Math.PI/8+angle)+.085*(flip-180*Math.sign(-d))
   foils[i].style.transform='translateX('+reflection+'%)'
  }
  if(Math.abs(d)<.8){
   const sheen=frontNodes[i].querySelector('.sheen')
   sheen.style.transform='translateX('+105*Math.sin((beat-n)*Math.PI*2+.4)+'%)'
   sheen.style.opacity=.1+.35*Math.abs(Math.sin(flip*Math.PI/180))
  }
 }
}
if(fixed===null)requestAnimationFrame(frame)
else frame(0)
