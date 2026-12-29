import {readFileSync,writeFileSync} from 'node:fs'
const root=new URL('../index.html',import.meta.url)
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8').trim()
const before=readFileSync(root,'utf8')
const start='<!-- ff-cloud-start -->',end='<!-- ff-cloud-end -->'
if(before.split(start).length!==2||before.split(end).length!==2)throw Error('Missing cloud block')
const info=read('info.mjs').split('export function infoPage')[0].replace('export const info=', 'const ffInfo=')
const block=[start,'<script>',info,read('client.js'),read('live-ui.js'),read('panel.js'),'</script>',end].join('\n')
const after=before.slice(0,before.indexOf(start))+block+before.slice(before.indexOf(end)+end.length)
if(process.argv.includes('--check')){
 if(before!==after)throw Error('Embedded client outdated. Run node server/embed.mjs')
}else writeFileSync(root,after)
