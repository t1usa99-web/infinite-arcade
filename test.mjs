import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const code=readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
const {levels,targets,puzzles,apply}=Function(code.slice(code.indexOf('const levels'),code.indexOf('const games'))+code.match(/function apply.*}/)[0]+';return {levels,targets,puzzles,apply}')()
levels.forEach((pairs,i)=>{
 let scores=pairs.reduce((ns,p)=>ns.flatMap(n=>p.map(v=>apply(n,v))),[5])
 console.log('Rush',i+1, Math.max(...scores))
 assert(Math.max(...scores)>Math.min(...scores)&&Math.min(...scores)<targets[i])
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
import vm from 'node:vm'
const noop=()=>{}
const ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createLinearGradient:()=>({addColorStop:noop})},{get:(t,k)=>t[k]??noop})
const elements={}
const el=k=>elements[k]??={append:noop,style:{},addEventListener:noop,setAttribute:noop,getContext:()=>ctx,replaceChildren:noop,insertAdjacentHTML:noop}
let tick,clock=0
const world=vm.createContext({document:{querySelector:el,createElement:el,addEventListener:noop},performance:{now:()=>clock},requestAnimationFrame:f=>tick=f,cancelAnimationFrame:noop,location:{hash:''},structuredClone})
const sim=s=>vm.runInContext(s,world)
sim(code)
for(let l=0;l<3;l++){
 sim('level='+l+';init();run.steer(-.65);run.toggle();run.toggle()')
 for(let i=0;i<480&&sim('won===null');i++){
  let step=Math.min(4,Number(el('#status').textContent.split('·')[1].split('/')[0]))
  let choice=sim('apply(state,levels[level]['+step+'][0])>apply(state,levels[level]['+step+'][1])?-.72:.72')
  let seconds=(i+1)*.05, speed=3.25-l*.26
  const side=l===1?1:-1
  for(const [at,lane] of [[1.18,side],[2.18,-side],[3.18,-side],[4.18,side],[5.25,side],[5.84,-side]]){
   if(seconds<=at*speed+.05&&seconds>at*speed-.75)choice=.58*lane
  }
  world.runChoice=choice;sim('run.steer(runChoice)');tick(clock+=50)
 }
 console.log('Timed finish',l+1,sim('state'));assert(sim('won'))
}

for(let l=0;l<3;l++)for(const lane of [-1,1]){
 sim('level='+l+';init()')
 world.lane=lane
 sim('run.steer(lane*.56)')
 for(let i=0;i<470&&sim('won===null');i++)tick(clock+=50)
 assert.equal(sim('won'),false,'level '+l+' lane '+lane+' score '+sim('state'))
 console.log('Single lane loss',lane,sim('state'))
}
