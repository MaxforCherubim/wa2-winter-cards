module.exports = function renderTrackTitles(b) {
const dec=new TextDecoder('shift_jis'),table={}
let index=748
for(let hi=0x88;hi<=0xea;hi++){
 if(hi===0xa0)hi=0xe0
 for(let lo=hi===0x88?159:64;lo<=252;lo++){
 if(lo===127)continue
 let ch=dec.decode(Buffer.from([hi,lo]))
 if(ch!=='�')table[ch]=index++
 }}
for(let i=0;i<83;i++)table[String.fromCharCode(0x3041+i)]=360+i
function render(rows,out,cols,check=false){
 const width=cols*40,height=rows.length*40,buf=Buffer.alloc(width*height*4)
 rows.forEach((row,i)=>row.forEach((id,j)=>{
 for(let y=0;y<40;y++)for(let x=0;x<40;x++){
 const p=82+(3839-Math.floor(id/80)*40-y)*3200+(id%80)*40+x
 const q=((i*40+y)*width+j*40+x)*4
 const alpha=b[21+4*b[p]]
 buf.writeUInt32BE(check?((alpha*0x01010100+255)>>>0) :0xffffff00+alpha,q)
 }
 }))
 require('child_process').execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',width+'x'+height,'-i','-',out],{input:buf})
}
const {gameTitles:names}=require('../template/tracks.js')
const correction={幸:4,記:2,憶:1,頃:5,氷:12,刃:7,時:6,魔:14,法:13,恋:15,優:14,嘘:0,心:7,届:11,冬:10,街:1,路:15,樹:6,見:4,景:3,色:7,穏:1,過:1,言:4,葉:14,想:8,静:8,夜:14,一:0,途:10,深:7,聖:8,愛:0,吐:10,露:15,最:5,後:4,残:5,溶:14,合:5,誰:9,傷:7}
render(names.map(name=>[...name].map(ch=>table[ch]+(correction[ch]||0))),'CardEdition/art/ost.png',12)
}
