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
 const events=sim('schedule('+l+')')
 const gates=levels[l]
 assert.equal(events.length,29)
 assert.equal(events.filter(e=>e.kind==='enemy').length,10)
 assert.equal(events.filter(e=>e.kind==='spin').length,6)
 const route=[...events,...gates.map((pair,i)=>({pair,at:3+i*12}))].sort((a,b)=>a.at-b.at)
 assert.equal(route.at(-1).kind,"boss")
 assert(route.slice(0,-1).every((e,i)=>e.at===3+i*4))
 for(const lane of [0,-1,1]){
  sim('level='+l+';init();run.steer(-.65)')
  const start=clock
  assert.match(el('#status').textContent,/3:00/)
  for(let second=1;second<=180;second++){
   if(second===74){
    sim('run.toggle()')
    clock+=17000
    assert.equal(el('#undo').textContent,'Resume')
    sim('run.toggle()')
   }
   let e=route.find(e=>e.at>=second)
   let n=sim('state')
   let choice=1
   if(e?.pair)choice=apply(n,e.pair[0])>apply(n,e.pair[1])?-1:1
   else if(e?.kind==='spin')choice=(e.at+l)%5<2?-1:1
   else if(e)choice=(e.kind==='crew'&&n<=e.value)?-e.lane:e.lane
   world.choice=(lane||choice)*.62
   sim('run.steer(choice)')
   for(let frame=0;frame<4;frame++){
    if(!lane&&second>171)sim('run.steer('+(.58*Math.sin((second-172+(frame+1)/4)*1.45))+')')
    tick(clock+=250)
   }
   if(second<180)assert.equal(sim('won'),null)
  }
  assert.equal(clock-start,197000)
  assert.match(el('#status').textContent,/0:00.*15\/15/)
  console.log('Course',l+1,'lane',lane,'score',sim('state'),'win',sim('won'))
  assert.equal(sim('won'),lane===0)
 }
}
