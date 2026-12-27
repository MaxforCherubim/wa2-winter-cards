(()=>{
 const player=new Audio()
 player.preload='none'
 // Rows match art/ost.png. Keep the version separate from the Japanese glyphs.
 const songs={
  '071':   ['幸せな記憶',0,' Piano'],
  '009_B': ['あの頃のように',1],
  '012_B': ['氷の刃',2],
  '064':   ['時の魔法',3],
  '079':   ['恋のような',4],
  '061':   ['優しい嘘',5],
  '066':   ['心はいつもあなたのそばに',6],
  '034':   ['届かない恋',7]
 }
 const library=Object.keys(songs)
 const panel=document.querySelector('#nowPlaying')
 const song=panel.querySelector('.song'),version=panel.querySelector('.version')
 const time=panel.querySelector('.track-time'),fill=panel.querySelector('.track-rail div')
 let mode='shuffle',track='',volume=.12,custom='',paused=false,configured=false,showTrack=true
 let queue=[],lastTrack='071'
 try{lastTrack=localStorage.getItem('wa2.lastTrack')||lastTrack}catch{}
 function nextSong(){
  if(!queue.length){
   queue=shuffle(library.slice())
   // Keep the first draw of a new round different from the previous song.
   if(queue.length>1&&queue[queue.length-1]===lastTrack){
    const i=Math.floor(Math.random()*(queue.length-1))
    ;[queue[i],queue[queue.length-1]]=[queue[queue.length-1],queue[i]]
   }
  }
  return queue.pop()
 }
 let active=false,fadeStart=null,fadeTimer=0,gain=0
 // Fade in once, including on a monitor whose volume slider was left at 100%.
 function fadeIn(){
  if(fadeStart===null)fadeStart=performance.now()
  const u=Math.min(1,(performance.now()-fadeStart)/4500)
  gain=u*u*(3-2*u)
  player.volume=volume*gain
  if(u<1)fadeTimer=setTimeout(fadeIn,50)
 }
 // Only instances that share a browser context can coordinate via Web Locks.
 // Do not infer playback rights from the screen origin: it can be negative.
 let pending=null,release=null,independent=!navigator.locks
 function relinquish(){
  if(pending)pending.abort()
  pending=null
  if(release)release()
  release=null
 }
 function hasOutput(){
  if(independent||release)return true
  if(!pending){
   const controller=pending=new AbortController()
   navigator.locks.request('wa2.winter-cards.audio',{signal:controller.signal},()=>{
    if(pending!==controller)return
    pending=null
    return new Promise(done=>{release=done;update()})
   }).catch(()=>{
    if(pending!==controller)return
    pending=null
    independent=true
    update()
   })
  }
  return false
 }
 const glyphs=new Image()
 glyphs.onload=showTitle
 glyphs.src='art/ost.png'
 function localPath(value){
  let path=value.trim().replace(/^"|"$/g,'').replaceAll('\\','/').replace(/^file:\/\/\//i,'')
  if(/%[a-f0-9]{2}/i.test(path)){
   try{path=decodeURIComponent(path)}catch{}
  }
  return path
 }
 const urlFor=file=>'file:///'+file.split('/').map((s,i)=>i?encodeURIComponent(s):s).join('/')
 const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
 function showTitle(){
  const [name,row,suffix='']=songs[track]||[custom.split('/').pop().replace(/\.[^.]+$/,'')]
  song.textContent=name
  version.textContent=suffix
  song.classList.toggle('game-type',row!==undefined&&glyphs.naturalWidth>0)
  if(row!==undefined){
   song.style.setProperty('--length',name.length+'em')
   song.style.setProperty('--offset',-row+'em')
  }
 }
 function sync(){
  const t=player.currentTime,d=player.duration
  panel.hidden=!showTrack||!active||player.paused||!!player.error||!(Number.isFinite(d)&&d>0)
  if(panel.hidden)return
  const stamp=clock(t)+' / '+clock(d)
  if(time.textContent!==stamp)time.textContent=stamp
  fill.style.width=Math.min(100,100*t/d)+'%'
 }
 function hide(){
  active=false
  panel.hidden=true
 }
 player.addEventListener('playing',()=>{
  if(paused||!configured||!volume||mode==='off'||(!independent&&!release))return
  active=true
  if(gain<1){clearTimeout(fadeTimer);fadeIn()}
  if(songs[track]&&lastTrack!==track){
   lastTrack=track
   try{localStorage.setItem('wa2.lastTrack',track)}catch{}
  }
  sync()
 })
 player.addEventListener('ended',()=>{
  if(mode!=='shuffle'||!player.ended)return
  hide()
  track=''
  update()
 })
 for(const event of ['pause','emptied'])player.addEventListener(event,hide)
 player.addEventListener('error',()=>{hide();relinquish()})
 for(const event of ['timeupdate','durationchange','seeked'])player.addEventListener(event,sync)
 function update(){
  if(!configured||paused||volume===0||mode==='off'||(mode==='custom'&&!custom)){
   player.pause()
   hide()
   relinquish()
   return
  }
  if(!hasOutput())return
  if(!track)track=mode==='shuffle'?nextSong():mode
  player.loop=mode!=='shuffle'
  const url=track==='custom'?urlFor(custom):'music/'+track+'.ogg'
  if(player.getAttribute('src')!==url){
   hide()
   showTitle()
   player.src=url
  }
  player.volume=volume*gain
  if(player.paused)player.play().catch(err=>{
   if(err.name!=='AbortError'&&player.paused){hide();relinquish()}
  })
  sync()
 }
 window.wallpaperPropertyListener={
  applyGeneralProperties(p){
   if(Number.isFinite(p.fps)&&p.fps>0)playback.fps=p.fps
  },
  applyUserProperties(p){
   if(p.quality)playback.profile=p.quality.value
   if(p.rarecard)playback.bonus=p.rarecard.value
   if(p.ost&&p.ost.value!==mode){
    mode=p.ost.value
    track=''
    queue=[]
   }
   if(p.musicvolume)volume=Math.max(0,Math.min(1,p.musicvolume.value/100))
   if(p.ownmusic)custom=localPath(p.ownmusic.value)
   if(p.showtrack)showTrack=p.showtrack.value
   configured=true
   update()
  },
  setPaused(v){paused=v;playback.paused=v;resetClock();update()}
 }
 document.addEventListener('click',update)
})()
