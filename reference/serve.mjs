import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'

const allowed=new Set(['index.html','game.mjs','art.mjs','rules.mjs','level.json','vendor/phaser.min.js'])
export async function listen(port=4111) {
  const server=createServer(async(req,res)=>{
    const name=req.url.split('?')[0].slice(1)||'index.html'
    if(!allowed.has(name)){res.writeHead(404);res.end();return}
    try {
      const bytes=await readFile(new URL(name,import.meta.url))
      res.setHeader('Content-Type',({'html':'text/html','json':'application/json'})[name.split('.').pop()]||'text/javascript')
      res.end(bytes)
    }catch{res.writeHead(404);res.end('Missing local file '+name)}
  })
  server.requestTimeout=15000
  await new Promise((ok,no)=>server.on('error',no).listen(port,'127.0.0.1',ok))
  return server
}
if(resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const server=await listen(process.argv[2]===undefined?undefined:Number(process.argv[2]))
  console.log('http://127.0.0.1:'+server.address().port+'/')
}
