module.exports = function renderNames(b) {
const dec=new TextDecoder('shift_jis'),table={}
let index=748
for(let hi=0x88;hi<=0xea;hi++){
 if(hi===0xa0)hi=0xe0
 for(let lo=hi===0x88?159:64;lo<=252;lo++){
 if(lo===127)continue
 let ch=dec.decode(Buffer.from([hi,lo]))
 if(ch==='�')continue
 table[ch]=index++
 }}
const names=['冬馬 和紗','小木曾 雪菜','杉浦 小春','和泉 千晶','風岡 麻理','北原 春希']
// Per-character offsets into 本体80.tga. 小 is 2084, immediately before 少.
const offsets={冬:10,馬:11,和:15,紗:6,小:7,木:14,曾:8,雪:8,菜:5,杉:8,浦:0,
 春:6,泉:8,千:8,晶:7,風:13,岡:1,麻:14,理:15,北:13,原:4,希:2}
const buf=Buffer.alloc(240*240*4)
function opacity(id,x,y){
 const p=82+(3839-Math.floor(id/80)*40-y)*3200+(id%80)*40+x
 return b[21+4*b[p]]
}
// The Japanese 曾 in this atlas has a joined roof. Use the game's separate
// top strokes from 曽 above the dotted middle of 曾 for the Chinese name.
function nameGlyph(ch,id,x,y){
 if(ch!=='曾')return opacity(id,x,y)
 if(y<11)return opacity(2383,x,[0,1,2,3,4,5,6,6,7,7,7][y])
 if(y<14&&(x<9||x>28))return 0
 return opacity(id,x,y)
}
names.forEach((str,i)=>[...str].forEach((ch,j)=>{
 if(ch===' ')return
 const id=table[ch]+offsets[ch]
 if(!Number.isInteger(id))throw new Error('Missing glyph '+ch)
 console.log(ch,id)
 for(let y=0;y<40;y++)for(let x=0;x<40;x++){
 const q=((i*40+y)*240+j*40+x)*4
 buf.writeUInt32BE(0xffffff00+nameGlyph(ch,id,x,y),q)
 }
}))
require('child_process').execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','240x240','-i','-','CardEdition/art/names.png'],{input:buf})
}
