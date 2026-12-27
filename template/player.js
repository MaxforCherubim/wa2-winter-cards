(()=>{
 const player=new Audio()
 player.preload='none'
 // Rows match art/ost.png. Keep the version separate from the Japanese glyphs.
 const songs=Object.fromEntries(soundtrack.map(([id,name,variant])=>{
  const row=gameTitles.indexOf(name)
  return [id,[name,row<0?undefined:row,variant?' '+variant:'']]
 }))
 const library=Object.keys(songs)
 const panel=document.querySelector('#nowPlaying')
 const title=panel.querySelector('.track-title')
 const song=panel.querySelector('.song'),version=panel.querySelector('.version')
 const time=panel.querySelector('.track-time'),fill=panel.querySelector('.track-rail div')
 let mode='shuffle',track='',volume=.12,custom='',paused=false,configured=false,showTrack=true
 const failed=new Set()
 let queue=[],lastTrack=''
 try{
  lastTrack=localStorage.getItem('wa2.lastTrack')||''
  const saved=JSON.parse(localStorage.getItem('wa2.shuffle')||'null')
  if(saved?.ids===library.join()&&Array.isArray(saved.queue)&&saved.queue.every(id=>library.includes(id))&&new Set(saved.queue).size===saved.queue.length)queue=saved.queue
 }catch{}
 function nextSong(){
  if(!queue.length)queue=shuffle(library.filter(id=>!failed.has(id)))
  // Space out alternate performances of a single song when possible.
  const last=queue.length-1
  if(last>0&&songs[queue[last]][0]===songs[lastTrack]?.[0]){
   let i=queue.findIndex(id=>songs[id][0]!==songs[lastTrack][0])
   if(i<0)i=queue.findIndex(id=>id!==lastTrack)
   if(i>=0)[queue[i],queue[last]]=[queue[last],queue[i]]
  }
  return queue.pop()
 }
 function recover(){
  hide()
  if(mode==='shuffle'&&track&&songs[track]){
   failed.add(track)
   track=''
   if(failed.size<library.length){
    setTimeout(update,100)
    return
   }
  }
  relinquish()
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
 // Keep the time fixed and fit the title and version together, on one line.
 let fittedWidth=0
 function fitTitle(){
  if(panel.hidden)return
  title.style.fontSize=''
  fittedWidth=title.clientWidth
  if(!fittedWidth)return
  const needed=title.scrollWidth
  if(needed>fittedWidth){
   title.style.fontSize=Math.max(.72,(fittedWidth-3)/needed)+'em'
  }
  // Only a custom filename can be arbitrarily long.
  if(track==='custom')song.style.maxWidth='100%'
 }
 if(window.ResizeObserver)new ResizeObserver(()=>{
  if(title.clientWidth!==fittedWidth)fitTitle()
 }).observe(title)
 else window.addEventListener('resize',fitTitle)
 function showTitle(){
  const [name,row,suffix='']=songs[track]||[custom.split('/').pop().replace(/\.[^.]+$/,'')]
  song.textContent=name
  version.textContent=suffix
  song.style.maxWidth=''
  fittedWidth=0
  song.classList.toggle('game-type',row!==undefined&&glyphs.naturalWidth>0)
  if(row!==undefined){
   song.style.setProperty('--rows',gameTitles.length+'em')
   song.style.setProperty('--length',name.length+'em')
   song.style.setProperty('--offset',-row+'em')
  }
  fitTitle()
 }
 function sync(){
  const t=player.currentTime,d=player.duration
  panel.hidden=!showTrack||!active||player.paused||!!player.error||!(Number.isFinite(d)&&d>0)
  if(panel.hidden)return
  const duration=clock(d),stamp=clock(t)+' / '+duration
  const reserve=duration+' / '+duration
  if(time.dataset.reserve!==reserve)time.dataset.reserve=reserve
  if(time.textContent!==stamp)time.textContent=stamp
  if(!fittedWidth)fitTitle()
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
  if(mode==='shuffle'){
   try{localStorage.setItem('wa2.shuffle',JSON.stringify({ids:library.join(),queue}))}catch{}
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
 player.addEventListener('error',recover)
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
  if(!track){relinquish();hide();return}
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
    failed.clear()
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
