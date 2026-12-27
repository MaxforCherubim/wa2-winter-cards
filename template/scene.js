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
 get quality(){return this.profile==='auto'?(this.onBattery?'quiet':'smooth'):this.profile}}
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
 if(place==='festival')layer.innerHTML='<div class="banner"></div>'
 layer.style.opacity='0'
 sceneRoot.append(layer)
 return [place,layer]
}))
const trackPanel=document.getElementById('nowPlaying')
function trackDock(place){
 // Tall screens keep the transport below the cards for the whole rotation.
 if(w<=.83*h)return 'home'
 if(place==='cafe')return w<=1.25*h?'bottom':'left'
 if(place==='festival'&&(w<=1.74*h||w<1080))return w<=1.25*h?'bottom':'below-banner'
 return 'home'
}
function placeTrack(from,to,amount){
 const start=trackDock(from),end=trackDock(to)
 let dock=start,alpha=1
 if(start!==end){
  // The café sign appears earlier than the stage banner. Reverse the same
  // envelope on exit. Keep the anchor change inside a fully invisible gap.
  const lead=place=>place==='cafe' ? .18 : .39
  const pivot=start==='home'?lead(to):end==='home'?1-lead(from):.5
  const offset=amount-pivot
  alpha=ease((Math.abs(offset)-.022)/.13)
  if(offset>=0)dock=end
 }
 if(trackPanel.dataset.dock!==dock)trackPanel.dataset.dock=dock
 trackPanel.style.opacity=alpha
}
let oldFrom,oldTo,oldAmount
function showPlace(from,to,amount){
 if(from===to)amount=1
 if(from===oldFrom&&to===oldTo&&amount===oldAmount)return
 // Lower the wheel before the lettering fades in. Reverse that order on exit.
 const festival=to==='festival'?amount:from==='festival'?1-amount:0
 const light=ease((festival-.41)/.59)
 const mix=to==='festival'?light:from==='festival'?1-light:amount
 const cafe=to==='cafe'?mix:from==='cafe'?1-mix:0
 if(oldFrom==='festival'||oldTo==='festival'||oldFrom==='cafe'||oldTo==='cafe'||festival>0||cafe>0)
  stage.style.translate='0 '+(ease(festival/.52)*(w/h<=1.25?2.5:10)+ease(cafe/.65)*(w/h<=1.25?0:8.5))+'vh'
 document.body.classList.toggle('campus',light>.01)
 placeTrack(from,to,amount)
 if(from!==oldFrom||to!==oldTo){
  for(const [id,layer] of scenes){
   layer.style.zIndex=id===to?1:0
   layer.style.opacity=id===from?1:0
  }
 }
 scenes.get(to).style.opacity=mix
 if(amount===1&&from!==to)scenes.get(from).style.opacity=0
 else if(from!==to&&oldAmount===1)scenes.get(from).style.opacity=1
 oldFrom=from;oldTo=to;oldAmount=amount
}
let w,h,spacing=1,lastResize=false
function resize(){
 w=innerWidth;h=innerHeight
 const aspect=w/h
 spacing=aspect<1?Math.max(.67,aspect):1
 stage.style.setProperty('--fit',Math.min(.74,(.622+.063*ease((aspect-.84)/.29))*aspect/(.33+.67*spacing)))
 oldAmount=undefined;lastResize=true
 stage.style.setProperty('--wide',.53*w/h)
 const ratio=Math.min(1,1280/w,800/h)
 ctx.canvas.width=Math.round(w*ratio);ctx.canvas.height=Math.round(h*ratio)
 ctx.setTransform(ctx.canvas.width/w,0,0,ctx.canvas.height/h,0,0)
}

const clamp=x=>Math.min(1,Math.max(0,x))
function ease(x){x=clamp(x);return x*x*(3-2*x)}
onresize=resize;resize()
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
let seconds=0,last=null,nextFrame=0,lastPhase=NaN
let flakeTime=0,lastRate=0
function targetRate(quality){
 if(quality!=='smooth')return Math.min(playback.fps,quality==='quiet'?15:30)
 if(playback.profile==='smooth')return 60
 // The outer part of the easing curve and the hold need fewer frames.
 const beat=seconds/period
 return Math.abs(beat-Math.round(beat))<.25?60:30
}
function resetClock(){
 last=null;nextFrame=0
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
  const rate=targetRate(quality)
  if(rate!==lastRate){
   if(nextFrame&&lastRate)nextFrame+=1000/rate-1000/lastRate
   lastRate=rate
  }
  const dt=last===null?0:Math.max(0,ms-last)/1000
  // Limit a late callback without skipping forward through a flip.
  seconds+=Math.min(quiet ? .09 : .045,dt)
  // A long scheduling gap must not fling foreground flakes down the screen.
  flakeTime+=Math.min(.064,dt)*(quiet ? .65 : 1)
  last=ms
  if(ms+.5<nextFrame)return
  const stepMs=1000/rate
  if(nextFrame===0||ms-nextFrame>=stepMs)nextFrame=ms
  nextFrame+=stepMs
  // Position follows elapsed time, independently of the render rate.
  drawSnow(flakeTime,quiet)
 }else drawSnow(Number(fixed),quiet)
 const t=fixed===null?seconds:Number(fixed),beat=t/period,step=Math.floor(beat)
 // The handoff spans both sides of the beat, with no stop at the midpoint.
 const nearest=Math.round(beat),u=beat-nearest
 const travel=reel?smoother(.5+u/.94):ease(.5+u/.68)
 const phase=nearest-1+travel
 const current=entryAt(step)
 showPlace(entryAt(nearest-1).place,entryAt(nearest).place,travel)
 if(credit.textContent!==current.en){
  credit.textContent=current.en
  credit.style.setProperty('--row',current.row*20+'%')
  credit.style.setProperty('--len',current.name.length)
 }
 credit.style.opacity=smoother(Math.abs(u)*8)
 const moving=phase!==lastPhase||fixed!==null||lastResize
 lastResize=false
 lastPhase=phase
 for(let i=0;i<5;i++){
  const node=cards[i],n=i+5*Math.round((phase-i)/5)
  const d=n-phase,angle=d*Math.PI*.4,z=Math.cos(angle),x=Math.sin(angle)
  if(!moving&&quiet)continue
  if(moving){
   const front=frontNodes[i]
   front.style.visibility=Math.abs(d)>.86?'hidden':'visible'
   foils[i].parentElement.style.visibility=Math.abs(d)<.12?'hidden':'visible'
   if(Math.abs(d)<=.86||fixed!==null)drawCard(front,entryAt(n))
  }
  const flip=180*ease((Math.abs(d)-.04)/.88)*Math.sign(-d)
  const depth=(z-1)*56
  const drift=playback.quality==='quiet'?0:.56*Math.sin(t*Math.PI/4+angle)
  const dx=spacing*x*(54+3*z),dy=-(20-6*z)*(1-z)+x*3+drift
  node.style.transform='translate3d('+dx+'vh,'+dy+'vh,'+depth+'vh) rotateZ('+(x*9)+'deg)'
  if(moving){
   node.firstChild.style.transform='rotateY('+(flip-x*25)+'deg)'
   // Change stacking order only as the front pair trade places.
   const order=Math.round(Math.abs(d))
   const layer=order===0?'2001':order===1?'1001':'1'
   if(node.style.zIndex!==layer)node.style.zIndex=layer
  }
  // Keep the paper opaque. The reflection moves with the card's angle.
  if(Math.abs(d)>.28&&(moving||playback.quality==='smooth')){
   const reflection=12*x+6*Math.sin(t*Math.PI/8+angle)+.085*(flip-180*Math.sign(-d))
   foils[i].style.transform='translateX('+reflection+'%)'
  }
  if(Math.abs(d)<.8&&frontNodes[i].entry){
   const sheen=frontNodes[i].querySelector('.sheen')
   sheen.style.transform='translateX('+105*Math.sin((beat-n)*Math.PI*2+.4)+'%)'
   sheen.style.opacity=.1+.35*Math.abs(Math.sin(flip*Math.PI/180))
  }
 }
}
if(fixed===null)requestAnimationFrame(frame)
else frame(0)
