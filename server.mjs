import http from 'node:http'
import {readFileSync} from 'node:fs'
const files=new Map()
for(const name of ['index.html','classic.html','forest.mjs','three.module.js']){
 const path=name==='three.module.js'?'node_modules/three/build/'+name:name
 try{files.set('/'+name,readFileSync(new URL(path,import.meta.url)))}
 catch(error){if(name!=='three.module.js')throw error;console.warn('3D dependency unavailable')}
}
export const server=http.createServer((req,res)=>{
 const path=req.url.split('?')[0]
 if(path==='/health')return res.end('ok')
 const file=files.get(path==='/'?'/index.html':path)
 if(!file){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':(path.endsWith('js')?'text/javascript':'text/html')+'; charset=utf-8','Cache-Control':'no-cache'})
 res.end(file)
}).listen(Number(process.env.PORT||3000),'0.0.0.0')
