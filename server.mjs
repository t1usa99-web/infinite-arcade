import http from 'node:http'
import {readFileSync} from 'node:fs'
const page=readFileSync(new URL('./index.html',import.meta.url))
export const server=http.createServer((req,res)=>{
 const path=req.url.split('?')[0]
 if(path==='/health')return res.end('ok')
 if(!['/','/index.html'].includes(path)){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'})
 res.end(page)
}).listen(Number(process.env.PORT||3000),'0.0.0.0')

