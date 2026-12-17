import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const code=readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
const {levels,targets,puzzles,apply}=Function(code.slice(code.indexOf('const levels'),code.indexOf('const games'))+code.match(/function apply.*}/)[0]+';return {levels,targets,puzzles,apply}')()
levels.forEach((pairs,i)=>{
 let scores=pairs.reduce((ns,p)=>ns.flatMap(n=>p.map(v=>apply(n,v))),[5])
 console.log('Rush',i+1, Math.max(...scores))
 assert(Math.max(...scores)>=targets[i]&&Math.min(...scores)<targets[i])
})
function solve(tubes,seen=new Set()){
 const key=tubes.map(t=>t.join('')).sort().join('|')
 if(seen.has(key))return false
 seen.add(key)
 if(tubes.every(t=>!t.length||t.length===4&&new Set(t).size===1))return true
 for(let a of tubes)for(let b of tubes){
 if(a===b||!a.length||b.length===4||b.length&&b.at(-1)!==a.at(-1))continue
 b.push(a.pop())
 if(solve(tubes,seen))return true
 a.push(b.pop())
 }
 return false
}
puzzles.forEach((t,i)=>{assert(solve(t));console.log('Stack',i+1,'solved')})
process.env.PORT='0'
const {server}=await import('./server.mjs')
if(!server.listening)await new Promise(resolve=>server.once('listening',resolve))
try{
 const base='http://127.0.0.1:'+server.address().port
 assert.equal(await (await fetch(base+'/health')).text(),'ok')
 assert.equal(await (await fetch(base)).text(),readFileSync('index.html','utf8'))
 assert.equal((await fetch(base+'/test.mjs')).status,404)
 console.log('Server checks passed')
}finally{server.close()}
