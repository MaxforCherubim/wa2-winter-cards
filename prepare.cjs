// Build a private wallpaper. Inputs are read only and never included in the source archive.
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const {openPack} = require('./tools/packs.cjs')
const [special, main, music] = process.argv.slice(2).map(x => fs.realpathSync(x))
if (!special || !main) {
  console.error('用法  node prepare.cjs "Special Contents 目录" "本篇目录" ["自备 OGG 的目录"]')
  process.exit(1)
}
for (const dir of [special, main, music].filter(Boolean)) {
  const rel = path.relative(dir, fs.realpathSync(__dirname))
  if (rel === '' || (!path.isAbsolute(rel) && rel.split(path.sep)[0] !== '..'))
    throw Error('请先把源码移到游戏和音乐目录之外。')
}
function check(dir, files) {
  for (const name of files) fs.accessSync(path.join(dir, name), fs.constants.R_OK)
}
const tracks = require('./template/tracks.js').soundtrack.map(([id])=>id)
  .filter(id => music && fs.existsSync(path.join(music,id+'.ogg')))
check(special, ['char.pak', 'bak.pak', 'grp.pak', 'fnt.pak'])
check(main, ['grp.pak'])
if (music && tracks.length === 0) throw Error('未找到对应的 .ogg 文件，请参照 README 命名，或省略第三个参数。')
execFileSync('ffmpeg', ['-version'], {stdio:'ignore', windowsHide:true})
const dest = fs.mkdtempSync(path.join(__dirname, 'private-'))
const root = path.join(dest, 'CardEdition')
fs.mkdirSync(root)
for (const dir of ['art','portraits', 'music']) fs.mkdirSync(path.join(root,dir))
for (const file of ['index.html','tracks.js','cards.js','scene.js','card.css','player.js','player.css','project.json',
                    'crown.svg','kazusa-top.svg','koharu-top.svg','mari-top.svg',
                    'art/card-frost.svg','art/festival-crown.svg','art/ice-seal.svg']) {
  fs.copyFileSync(path.join(__dirname,'template',file),path.join(root,file),fs.constants.COPYFILE_EXCL)
}
process.chdir(dest)
console.log('仅供本人使用，禁止二次分发本地生成的素材。\n' + root)
function readPack(folder, id, action) {
  const pack = openPack(folder, id)
  try { action(pack.unpack) } finally { pack.close() }
}
function ffmpeg(args, input) {
  execFileSync('ffmpeg', ['-hide_banner','-v','error','-nostdin','-y', ...args], {input, windowsHide:true})
}
function image(b, target) {
  const w = b.readUInt16LE(12), h = b.readUInt16LE(14)
  // Some portrait headers omit the bit depth despite a full BGRA pixel array.
  const channels = b[16] === 0 && b.length === 18+w*h*4 ? 4 : b[16] / 8
  const offset = 18 + b[0], end = offset + w * h * channels
  if (b[1] || b[2] !== 2 || ![3,4].includes(channels) || end > b.length || b[17] & 16)
    throw Error('不支持的图片版本 ' + target)
  const args = ['-f','rawvideo','-pix_fmt',channels === 4 ? 'bgra' : 'bgr24','-s',w+'x'+h,'-i','pipe:0']
  if (!(b[17] & 32)) args.push('-vf','vflip')
  if (target.endsWith('.jpg')) args.push('-q:v','2','-pix_fmt','yuvj444p')
  ffmpeg([...args, '-frames:v','1',path.join(root,target)], b.subarray(offset, end))
}
function convert(folder, pack, map, subdir='art', ext='.jpg') {
  console.log(pack, Object.keys(map).length)
  readPack(folder, pack, unpack => {
    for (const [name, id] of Object.entries(map))
      image(unpack(id + '.tga'), subdir + '/' + name + ext)
  })
}
const portraits = {kazusa:'kaz003101', koharu:'koh001001', chiaki:'izu004002', mari:'mar002001'}
for (const id of ['kaz001104','kaz006101','set003102','set001101','set006102','kaz007101','kaz022100','set002102','set009212','koh019003',
                  'koh018003','izu001002','izu002003','mar004002','mar022004']) portraits[id] = id
convert(special,'char',portraits,'portraits','.png')
convert(special,'bak',{kazusa:'b105300', setsuna:'b100101', koharu:'b203813', mari:'b202703',
  chiaki:'b201510', festival:'b106400', theater:'b201500', cafe:'b100810'})
convert(special,'grp',{'vow-kazusa':'v400100', vows:'v220201'})
convert(main,'grp',{'vow-setsuna':'v208800'})
convert(special,'grp',{'card-mark':'t0011old',logo:'catch_wa2'},'art','.png')
const mark = fs.readFileSync(path.join(root,'art','logo.png')).toString('base64')
fs.writeFileSync(path.join(root,'mark.css'), ":root{--wordmark:url('data:image/png;base64,"+mark+"')}\n")
readPack(special,'fnt',unpack => {
  const font = unpack('本体80.tga')
  require('./tools/glyphs.cjs')(font)
  require('./tools/ost-glyphs.cjs')(font)
})
ffmpeg(['-i','CardEdition/art/kazusa.jpg','-vf','scale=512:512:force_original_aspect_ratio=increase,crop=512:512',
        '-frames:v','1','-q:v','2','CardEdition/cover.jpg'])
for (const id of tracks) {
  const file=id+'.ogg'
  fs.copyFileSync(path.join(music,file),path.join(root,'music',file))
}
const file = path.join(root,'project.json')
const data = JSON.parse(fs.readFileSync(file,'utf8'))
const entry = data.general.properties.ost
entry.options = entry.options.filter(o => ['off','custom',...tracks].includes(o.value) ||
    (o.value==='shuffle' && tracks.length > 1))
const shuffle = entry.options.find(o => o.value==='shuffle')
if (shuffle) shuffle.label = '随机播放 · '+tracks.length+' 首不重复'
if (tracks.length === 1) entry.value=tracks[0]
if (!tracks.length) {
  entry.value = 'off'
  entry.text = '本地音乐'
  data.description = data.description.replace('本地游戏原声','自选本地音乐')
}
fs.writeFileSync(file, JSON.stringify(data,null,2)+'\n')
const player = path.join(root, 'player.js')
fs.writeFileSync(player, fs.readFileSync(player,'utf8')
  .replace('const library=Object.keys(songs)','const library='+JSON.stringify(tracks))
  .replace("let mode='shuffle'", "let mode='"+entry.value+"'"))
console.log('完成。请用 Wallpaper Engine 从本地打开 ' + path.join(root,'project.json'))
