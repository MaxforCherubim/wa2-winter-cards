const album=[
 ['kazusa','冬马 和纱','TOUMA KAZUSA',1,'#afcaff',['kazusa','kaz001104','kaz006101','kaz007101','kaz022100']],
 ['setsuna','小木曾 雪菜','OGISO SETSUNA',-2,'#ffc7da',['set003102','set001101','set006102','set002102','set009212']],
 ['koharu','杉浦 小春','SUGIURA KOHARU',-6,'#ace3dd',['koharu','koh019003','koh018003']],
 ['chiaki','和泉 千晶','IZUMI CHIAKI',5,'#ffe0b2',['chiaki','izu001002','izu002003']],
 ['mari','风冈 麻理','KAZAOKA MARI',4,'#cfbbec',['mari','mar004002','mar022004']]
].map(([id,name,en,x,tint,files],row)=>files.map((file,v)=>{
 const art=new Image()
 art.decoding='async'
 art.src='portraits/'+file+'.png'
 const place=({
  kazusa:['festival','kazusa','kazusa'],
  setsuna:['festival','setsuna','setsuna','setsuna','cafe'],
  chiaki:['chiaki','festival','theater']
 })[id]?.[v]||id
 return {id,art,name,en,x,tint,v,place,row}
}))
function shuffle(a){
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
const bags=[],previous=[],rounds=new Map()
function outfit(i){
 if(!bags[i]?.length){
  const variants=album[i].map((_,k)=>k)
  do{bags[i]=shuffle(variants)}while(variants.length>1&&bags[i][variants.length-1]===previous[i])
 }
 return previous[i]=bags[i].pop()
}
// Keep all five identities on the wheel. Change outfits only behind the card backs.
const order=location.search.includes('t=')?[0,1,2,3,4]:shuffle([[0,1],[2],[3],[4]]).flat()
function cardAt(n){
 const r=Math.floor(n/5),i=order[mod(n,5)]
 if(fixed!==null||n<0)return album[i][mod(r,album[i].length)]
 if(!rounds.has(r)){
  const pair=outfit(0)
  rounds.set(r,[pair,pair,outfit(2),outfit(3),outfit(4)])
  rounds.delete(r-3)
 }
 return album[i][rounds.get(r)[i]]
}
const weddings=['kazusa','setsuna'].map((id,i)=>{
 const art=new Image()
 art.src='art/vow-'+id+'.jpg'
 return {id,art,place:'vows',special:true,bride:i?'Setsuna':'Kazusa',row:i,name:album[i][0].name,
  en:id.toUpperCase()+' · TRUE END',number:i?'02':'01'}
})
// A bonus borrows the next physical card. Keep outfit indices independent
// of the presentation slots, including the two cards behind the wheel.
function createProgram(roll){
 let slot=0,regular=0
 const program=new Map()
 return n=>{
  if(n<0)return cardAt(n)
  while(slot<=n){
   if(regular>0&&regular%5===0){
    const bonus=roll(regular/5)
    if(bonus)program.set(slot++,bonus)
   }
   program.set(slot++,cardAt(regular++))
   while(program.size>12)program.delete(program.keys().next().value)
  }
  return program.get(n)
 }
}
function kanji(entry){
 return `<span class="kanji" role="img" aria-label="${entry.name}" style="--row:${entry.row*20}%;--len:${entry.name.length}"></span>`
}
function drawWedding(face,entry){
 face.innerHTML=`<div class="vow-print ${entry.id}">
   <div class="vow-heading"><span class="waLogo"></span><div>WEDDING COLLECTION</div></div>
   <div class="vow-photo"></div>
   <div class="vow-rim"></div>
   <div class="vow-caption">
    <div class="vow-symbol"><svg viewBox="0 0 96 55" aria-hidden="true" fill="none" stroke="currentColor">
     <g stroke-width="2.4"><circle cx="36" cy="32" r="19"/><circle cx="60" cy="32" r="19"/></g>
     <path d="M30 8l3-4h6l3 4-6 6zm0 0h12M18 12l-6-6m14 3-2-7m-9 16-9-2m65-5 4-6m1 12 10-3" stroke-width="1.7"/>
    </svg></div>
    <div class="vow-kanji">${kanji(entry)}<em>&amp;</em>${kanji({row:5,name:'北原 春希'})}</div>
    <div class="vow-names">${entry.bride} <em>&amp;</em> Haruki</div>
    <div class="vow-edition">TRUE END　·　Nº ${entry.number}</div>
   </div>
   <div class="ice-seal" aria-hidden="true"></div>
  </div><div class="copyright">©AQUAPLUS</div><div class="sheen"></div>`
 const photo=entry.art.cloneNode()
 photo.alt=entry.en
 face.querySelector('.vow-photo').append(photo)
}
function drawCard(face,entry){
 if(face.entry===entry)return
 face.entry=entry
 if(entry.special)return drawWedding(face,entry)
 face.style.setProperty('--tint',entry.tint)
 face.innerHTML=`<div class="dots"></div><div class="brand waLogo"></div>
 <div class="ice-seal" aria-hidden="true"></div><div class="picture"></div>
 <div class="plate">${crystal}<div><strong>${kanji(entry)}</strong><span>${entry.en}</span></div>${crystal}</div>
 <div class="copyright">©AQUAPLUS</div><div class="sheen"></div>`
 const art=entry.art.cloneNode()
 art.className='art'
 art.style.left=(50+entry.x)+'%'
 const picture=face.querySelector('.picture')
 if(['kazusa','koharu','mari'].includes(entry.id)){
  picture.classList.add('complete',entry.id,'variant'+entry.v)
  const holder=document.createElement('div')
  holder.className='portrait'
  holder.style.left=art.style.left
  art.style.left='50%'
  holder.append(art)
  picture.append(holder)
 }else picture.append(art)
}
