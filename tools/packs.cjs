// Read only the requested KCAP entries in the user's own installation.
const fs = require('node:fs')
const path = require('node:path')
function openPack(folder, pack) {
  const file = path.join(folder, pack + '.pak')
  const fd = fs.openSync(file, 'r')
  const size = fs.fstatSync(fd).size
  function read(pos, n) {
    if (pos + n > size || n > 160000000) throw Error('Invalid range in ' + file)
    const b = Buffer.alloc(n)
    if (fs.readSync(fd, b, 0, n, pos) !== n) throw Error('Short read in ' + file)
    return b
  }
  const head = read(0, 16)
  if (head.toString('ascii', 0, 4) !== 'KCAP') throw Error('Unsupported version of ' + file)
  const list = new Map()
  const decoder = new TextDecoder('shift_jis')
  const count = head.readUInt32LE(12)
  if (count > 100000 || count * 44 + 16 > size) throw Error('Invalid entry count in ' + file)
  const index = read(16, 44 * count)
  for (let i = 0; i < count; i++) {
    const e = index.subarray(i * 44, i * 44 + 44)
    const key = decoder.decode(e.subarray(4, 28)).split('\0')[0].toLowerCase()
    list.set(key, [e.readUInt32LE(36), e.readUInt32LE(40), e.readUInt32LE(0)])
  }
  function unpack(key) {
    if (!list.has(key)) throw Error('Missing ' + key + ' in ' + file)
    const [pos, length, compressed] = list.get(key)
    const src = read(pos, length)
    if (!compressed) return src
    const n = src.readUInt32LE(4)
    if (n > 160000000) throw Error('Invalid length for ' + key)
    const out = Buffer.alloc(n), ring = Buffer.alloc(4096)
    let i = 8, j = 0, r = 4078
    function put(x) { out[j++] = x; ring[r++ & 4095] = x }
    while (i < src.length && j < n) {
      const f = src[i++]
      for (let bit = 1; bit < 256 && j < n; bit *= 2) {
        if (f & bit) put(src[i++])
        else {
          const a = src[i++], b = src[i++], start = a | ((b & 240) << 4)
          for (let t = 0; t < 3 + (b & 15); t++) put(ring[(start + t) & 4095])
        }
      }
    }
    if (j !== n || i > src.length) throw Error('Incomplete file ' + key)
    return out
  }
  return {unpack, close: () => fs.closeSync(fd)}
}
module.exports = {openPack}
