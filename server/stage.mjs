// Wrangler custom build. Only public, allowlisted game assets may be served.
import {mkdirSync,readFileSync,writeFileSync,copyFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
const root=fileURLToPath(new URL('../',import.meta.url))
const dist=join(root,'server','stage-assets')
const game=join(dist,'spel')
const voices=join(game,'voices')
mkdirSync(voices,{recursive:true})
const html=readFileSync(join(root,'index.html'),'utf8')
if(!html.includes('<!-- ff-cloud-start -->')||!html.includes('https://fablefang-test.tim-kohl.workers.dev'))throw Error('Missing staging client')
writeFileSync(join(game,'index.html'),html)
for(const file of readdirSync(join(root,'voices'),{withFileTypes:true})){
  if(file.isFile() && (file.name==='manifest.json'||file.name.endsWith('.mp3')))
    copyFileSync(join(root,'voices',file.name),join(voices,file.name))
}
const icon=html.match(/<link rel="apple-touch-icon" href="data:image\/png;base64,([A-Za-z0-9+/=]+)"/)
if(!icon)throw Error('Missing embedded icon')
writeFileSync(join(dist,'icon-180.png'),Buffer.from(icon[1],'base64'))
writeFileSync(join(dist,'manifest.json'),JSON.stringify({
  name:'Fablefang · Test',short_name:'Fablefang',lang:'nl',start_url:'/spel/',scope:'/spel/',
  display:'standalone',background_color:'#071528',theme_color:'#071528',
  icons:[{src:'/icon-180.png',type:'image/png',sizes:'180x180'}]
}))
const revision=createHash('sha256')
for(const part of ['spel/index.html','manifest.json','icon-180.png','spel/voices/manifest.json'])revision.update(readFileSync(join(dist,part)))
const script=readFileSync(join(root,'server','offline.js'),'utf8')
const version=revision.update(script).digest('hex').slice(0,20)
writeFileSync(join(game,'sw.js'),script.replace('FF_REVISION',version))
writeFileSync(join(dist,'_headers'),'/spel/*\n  X-Robots-Tag: noindex, nofollow\n  X-Frame-Options: DENY\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n/spel/\n  Cache-Control: no-cache\n/spel/sw.js\n  Cache-Control: no-cache\n')
console.log('Staging web game with',readdirSync(voices).length-1,'voice clips')
