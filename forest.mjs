import * as T from './three.module.js'
let renderer
export function forest(level,gates,encounters,speed,finishAt,gateAt){
 const R=renderer??=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:'high-performance'})
 R.setSize(540,960,false)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,9/16,.1,125)
 const [sky,earth,leaf,sun,road]=[
 [0xffe1b9,0x97653b,0x355339,0xffd19a,0x48444a],
 [0xc5e7fc,0xd1ddea,0x345466,0xffebd5,0x526477],
 [0xb597de,0x644c71,0x282143,0xff8b6a,0x373552]
 ][level]
 scene.fog=new T.FogExp2(sky,.018)
 scene.background=new T.Color(sky)
 scene.add(new T.HemisphereLight(0xfff8ef,0x8d8aa2,1.72))
 const light=new T.DirectionalLight(sun,2.45)
 light.position.set(-8,14,-5);scene.add(light)
 let seed=91
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const dummy=new T.Object3D(),col=new T.Color()
 const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(.5,8,5),rock=new T.IcosahedronGeometry(.5),pine=new T.ConeGeometry(.5,1,7)
 const mat=new T.MeshLambertMaterial({flatShading:true})
 function batch(geo,n,m=mat){
  let obj=new T.InstancedMesh(geo,m,n);obj.frustumCulled=false;scene.add(obj);return obj
 }
 function add(o,x,y,z,w,h,d,tint,rx=0,ry=0,rz=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix()
  o.setMatrixAt(o.count,dummy.matrix);o.setColorAt(o.count++,col.set(tint))
 }
 function finish(o){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}
 const woods=[batch(cube,1000),batch(pine,1400),batch(rock,1050)]
 const [boxes,trees,stones]=woods
 woods.forEach(o=>o.count=0)
 for(let side of [-1,1]){
  if(level)add(boxes,side*20,-.22,-85,30,.4,220,earth)
  for(let j=0;j<68;j++){
   let x=side*(7.6+rand()**2*15),z=13-rand()*110,h=3+rand()*11
   if(level)add(boxes,x,h*.35,z,h*.034,h*.72,h*.034,0x51382e)
   for(let k=0;k<5;k++){
    const tint=level===1&&k>2?0xd6e6f0:col.set(leaf).multiplyScalar(.48+rand()*.65+k*.11).getHex()
    add(trees,x,h*(.38+k*.134),z,h*(.42-.06*k),h*.38,h*(.42-.06*k),tint,0,k*.74)
   }
   add(stones,x+h*.13,.012,z+h*.2,h*.34,.016,h*.77,level===1?0xa2b9cc:0x60432e,0,.42)
  }
  for(let j=0;j<165;j++){
   let a=rand()**3+.08
   add(stones,side*(5.2+rand()*6),a*.18,12-rand()*104,a*1.6,a,a*1.2,j%3?leaf:0x82736c,0,j)
  }
  for(let j=0;level&&j<28;j++){
   let z=10-j*4
   add(boxes,side*5.4,.43,z,.14,.9,.14,0xe1dcd3)
   add(boxes,side*5.4,.75,z,.16,.17,.16,0xff5b19)
   if(j%7<4)add(boxes,side*5.4,.54,z-2,.14,.24,4.1,0x9fa4a7)
  }
 }
 for(let j=0;j<30;j++){
  add(boxes,0,.02,10-j*4,.105,.012,1.84,0xffdb82)
  for(let s of [-1,1])add(boxes,s*4.69,.021,10-j*4,.1,.01,4,0xe9e4cd)
 }
 const highway=level===0
 const flames=batch(rock,420),lights=batch(cube,650,new T.MeshBasicMaterial())
 const wrecks=[]
 if(highway){
  trees.visible=stones.visible=false
  scene.fog=new T.FogExp2(0xf8ae78,.024)
  const skyMap=document.createElement('canvas');skyMap.width=2048;skyMap.height=1024
  const ctx=skyMap.getContext('2d'),g=ctx.createLinearGradient(0,0,0,354)
  g.addColorStop(0,'#51365e');g.addColorStop(.38,'#ed7360');g.addColorStop(.79,'#ffbf73');g.addColorStop(1,'#ffe4b3')
  ctx.fillStyle=g;ctx.fillRect(0,0,2048,1024)
  const halo=ctx.createRadialGradient(1090,147,28,1090,147,202)
  halo.addColorStop(0,'#fffadc');halo.addColorStop(.25,'#ffdb7eb0');halo.addColorStop(1,'#ffad5500')
  ctx.fillStyle=halo;ctx.fillRect(0,0,2048,1024)
  for(let i=0;i<68;i++){
   ctx.fillStyle='#ffd5a330';ctx.fillRect(rand()*2048,rand()*230,rand()*200,rand()*5)
  }
  for(let layer=0;layer<3;layer++)for(let u=0;u<2048;){
   let w=14+rand()*55,y=80+layer*55+rand()*130+Math.max(0,120-Math.abs(u-1060)*.5)
   ctx.fillStyle=['#b65f6180','#854858a0','#593951'][layer]
   ctx.fillRect(u,y,w,380);ctx.fillRect(u+w*.2,y-12,w*.6,15)
   if(rand()<.4)ctx.fillRect(u+w*.4,y-52,2,55)
   ctx.fillStyle='#ffcb8544'
   for(let v=y+5;v<360;v+=10)for(let j=4;j<w-4;j+=8)if(rand()<.4)ctx.fillRect(u+j,v,4,5)
   u+=w+rand()*9
  }
  scene.background=new T.CanvasTexture(skyMap);scene.background.colorSpace=T.SRGBColorSpace
  const city=batch(cube,2300);city.count=0
  for(let side of [-1,1]){
   add(city,side*14,-.1,-54,18,.2,148,0x403947)
   for(let j=0;j<30;j++){
    let z=12-j*4
    add(city,side*5,.41,z,.39,.82,3.96,0x82757a)
    add(city,side*5,.84,z,.42,.06,3.96,0xffad34)
    for(let i=0;i<4;i++)add(city,side*4.79,.48,z+i-1.5,.03,.59,.28,0x282435,side*.48)
    if(j%4===0){
     add(city,side*5.65,4,z,.14,8,.14,0x372e3d)
     add(city,side*4.47,8,z,2.5,.13,.15,0x372e3d,0,0,-side*.13)
     add(city,side*3.47,8,z,.85,.15,.35,0xffdf88)
    }
    if(j%2===0){
     let h=5+rand()*20,u=side*(16+rand()*9)
     add(city,u,h/2,z,7,h,7,0x44384c)
     for(let k=1;k<h;k+=2)for(let i=-2;i<=2;i++)add(city,u-side*3.52,k,z+i,.05,.66,.58,rand()<.23?0xff984e:0x211f32)
    }
    if((j+(side===1?1:0))%3===0){
     const x=side*(7.3+rand()*1.8),a=rand()*.8-.4,paint=[0x942925,0x2a4154,0xceb384,0x394052][j%4]
     function car(dx,y,dz,w,h,d,color){add(city,x+dx*Math.cos(a)+dz*Math.sin(a),y,z+dz*Math.cos(a)-dx*Math.sin(a),w,h,d,color,0,a)}
     car(0,.72,0,2.16,.8,4.35,paint);car(0,1.39,.12,1.88,.69,2.36,0x171e2a);car(0,1.76,.12,1.95,.14,2.44,paint)
     car(0,.47,2.2,2.15,.21,.21,0x171421)
     for(let q of [-1,1]){
      car(.73*q,.9,2.19,.46,.22,.07,0xff3824)
      for(let f of [-1,1])car(q,.41,f*1.34,.4,.76,.77,0x141521)
     }
     if((j+(side===1?1:0))%2===0)wrecks.push([x,z])
    }
   }
  }
  finish(city);woods.push(city)
 }
 function effects(t,flash,msg,x){
  flames.count=lights.count=0
  for(const [a,z] of wrecks)for(let i=0;i<16;i++){
   const p=(t*.68+i/16)%1,r=.45+p*.94
   add(flames,a+Math.sin(i*7)*.68+p*p*1.8,1+p*6,z+t*9%60+Math.cos(i),r,r*1.55,r,p>.44?0x413443:p>.24?0xff4610:0xffc328,t+i,i)
   if(p<.4)add(lights,a+Math.sin(i),1+p*8,z+t*9%60,.055,.25,.055,0xffe487)
  }
  const age=t-flash
  if(age>=0&&age<.75)for(let i=0;i<64;i++){
   let k=i*2.4,r=(1-age/.75)*(.1+i%6*.06),gate=/^[+x][0-9]/.test(msg)
   add(gate?lights:flames,x*3+Math.cos(k)*(1+age*5),.4+age*(5+i%10)-10*age*age,(msg==='BLAST'?-21+age*7:-2)+Math.sin(k)*age*5,r,r*1.65,r*.5,gate?(i%2?0x60f5ff:0xffe57a):(i%2?0xff4912:0xffcf46),k+t*8,k,t*7)
  }
  finish(flames);finish(lights)
 }
 woods.forEach(finish)
 const image=document.createElement('canvas');image.width=image.height=512
 const m=image.getContext('2d')
 m.fillStyle='#'+road.toString(16);m.fillRect(0,0,512,512)
 for(let i=0;i<43000;i++){
  m.fillStyle=i%2?'#ffffff19':'#00000025';m.fillRect(rand()*512,rand()*512,rand()*3,rand()*4)
 }
 for(let k of [48,176,318,455]){
  let g=m.createLinearGradient(k-23,0,k+23,0)
  g.addColorStop(0,'transparent');g.addColorStop(.5,'#100f1d2c');g.addColorStop(1,'transparent')
  m.fillStyle=g;m.fillRect(k-23,0,46,512)
 }
 const tex=new T.CanvasTexture(image);tex.colorSpace=T.SRGBColorSpace;tex.wrapT=T.RepeatWrapping;tex.repeat.y=14
 const deck=new T.Mesh(new T.PlaneGeometry(10.1,140),new T.MeshLambertMaterial({map:tex}))
 deck.rotation.x=-Math.PI/2;deck.position.z=-50;scene.add(deck)
 for(let j=-4;level&&j<=4;j++){
  const mountain=new T.Mesh(new T.ConeGeometry(24,24+rand()*24,7),new T.MeshLambertMaterial({color:0x706480}))
  mountain.position.set(j*16,-2,-64-rand()*16);scene.add(mountain)
 }
 function mesh(parent,geo,tint,x,y,z,w,h,d,alpha=1){
  let o=new T.Mesh(geo,new T.MeshBasicMaterial({color:tint,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1}))
  o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 function sign(parent,text,x,y,w,h,bg){
  let b=document.createElement('canvas');b.width=256;b.height=112
  let a=b.getContext('2d');a.scale(.5,.5);a.fillStyle=bg;a.roundRect(3,3,506,218,27);a.fill()
  a.textAlign='center';a.textBaseline='middle';a.font='1000 162px Arial';a.lineWidth=16;a.strokeStyle='#11162c';a.strokeText(text,256,118,464);a.fillStyle='white';a.fillText(text,256,118,464)
  let map=new T.CanvasTexture(b);map.colorSpace=T.SRGBColorSpace
  let obj=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false}))
  obj.position.set(x,y,.28);obj.scale.set(w,h,1);obj.renderOrder=4;parent.add(obj);return obj
 }
 const props=[]
 function prop(at,x){
  const group=new T.Group();scene.add(group);group.position.x=x;props.push({at,group});return group
 }
 gates.forEach((pair,i)=>{
  let group=prop(gateAt(i),0)
  pair.forEach((v,j)=>{
   let x=j?2.44:-2.44,tint=j?0xff5b21:0x0088ff
   mesh(group,cube,tint,x,1.58,0,4.76,3.16,.12,.53)
   for(let k of [-1,1])mesh(group,cube,tint,x+2.36*k,1.65,0,.12,3.3,.2)
   mesh(group,cube,0xfff6d8,x,3.19,0,4.8,.09,.17)
   sign(group,v<0?'×'+(-v):'+'+v,x,1.84,4.5,2.15,'#0000')
  })
 })
 const heli=new T.Group()
 if(highway){
  scene.add(heli)
  mesh(heli,orb,0x211f32,0,0,0,4,1.7,1.8)
  mesh(heli,orb,0x65384a,1,.12,.26,1.9,1.22,1.44)
  mesh(heli,cube,0x262331,-2.7,.17,0,3.6,.36,.36)
  mesh(heli,cube,0x262331,-4.25,.58,0,.38,1.36,.24)
  mesh(heli,cube,0xff4728,-4.25,1.3,0,.25,.18,.26)
  mesh(heli,cube,0x17172a,0,.88,0,.17,.72,.17)
  for(let q of [-1,1]){
   mesh(heli,cube,0x17172a,0,-.92,q*.46,.13,.62,.14)
   mesh(heli,cube,0x17172a,0,-1.21,q*.46,3,.12,.13)
  }
  heli.userData.rotor=mesh(heli,cube,0x17172a,0,1.23,0,8,.07,.24)
 }
 const drum=new T.Group();scene.add(drum)
 mesh(drum,new T.CylinderGeometry(.62,.62,1.65,12),0xe63315,0,.89,0,1,1,1)
 for(let y of [.21,.88,1.55])mesh(drum,new T.CylinderGeometry(.65,.65,.14,12),0xffdc48,0,y,0,1,1,1)
 const rivals=[]
 encounters.forEach(e=>{
  if(e.max)return
  let o=prop(e.at,(e.lane||0)*2.46)
  if(e.kind==='spin'){
   let blade=new T.Group();o.add(blade);blade.position.y=1.48
   mesh(o,cube,0x492836,0,.76,0,.25,1.52,.35)
   for(let j=0;j<4;j++){
    let arm=new T.Group();blade.add(arm);arm.rotation.z=j*Math.PI/2
    mesh(arm,cube,0xff2535,0,.79,0,.42,1.45,.26)
    mesh(arm,cube,0xffeed5,0,1.18,0,.44,.23,.28)
   }
   mesh(blade,orb,0xffb000,0,0,.1,.8,.8,.8);sign(o,'−20%',0,3.5,2.8,1.2,'#a91233')
   o.userData.spin=blade
  }else if(e.kind==='wall'){
   for(let row=0;row<5;row++)for(let j=-1;j<=1;j++)mesh(o,cube,row%2?0xc45831:0xe57942,j*1.07+.14*(row%2),.26+row*.5,0,1.03,.46,.5)
   sign(o,'+18',0,2.76,2.8,1.3,'#84301e')
  }else if(e.kind==='gold'){
   let ring=mesh(o,new T.TorusGeometry(.89,.175,10,36),0xffba13,0,1.42,0,1,1,1)
   o.userData.coin=ring;sign(o,'+'+e.value,0,1.46,2.1,.97,'#e68600')
  }else{
   o.userData.enemy=e.kind==='enemy'
   rivals.push(o)
   sign(o,o.userData.enemy?'−15%':String(e.value),0,3.1,3,1.4,o.userData.enemy?'#c92a13':'#dc1654')
  }
 })
 const line=prop(finishAt,0)
 for(let j=0;j<16;j++)for(let k=0;k<2;k++)mesh(line,cube,(j+k)%2?0xffffff:0x141827,(j-7.5)*.62,.04,k*.62,.62,.03,.62)
 sign(line,'FINISH',0,4,6,2,'#192b42')
 const marks=batch(cube,70,new T.MeshBasicMaterial({transparent:true,opacity:.16,depthWrite:false}))
 marks.count=0
 for(let j=0;j<20;j++){
  const z=9-j*4.6
  for(let k=0;k<3;k++)add(marks,-3.7+k*.8,.035,z+k*.64,6+rand()*3,.003,.18+rand()*.52,0x080923,0,-.53)
 }
 finish(marks)
 const joints=batch(orb,2200),armor=batch(cube,1100),shade=batch(orb,400,new T.MeshBasicMaterial({transparent:true,opacity:.34,depthWrite:false}))
 function soldier(x,z,angle,s,red,lean){
  const shirt=red===2?0xff3012:red?0xe3215b:0x168aff,helmet=red===2?0xff3512:red?0xff4374:0x36bbff,dark=0x18233b
  const swing=Math.sin(angle),lift=.06*Math.abs(swing)
  function part(o,a,b,f,w,h,d,tint,rot=0){
   add(o,x+(a+lean*b)*s,(b+lift)*s,z+(red?-f:f)*s,w*s,h*s,d*s,tint,red?-rot:rot,0,-lean)
  }
  add(shade,x+.13*s,.05,z+.17*s,.9*s,.018,1.22*s,0x090b1d,0,.44)
  part(joints,0,1.03,-.03,.61,.82,.44,shirt,-.17)
  part(armor,0,1.06,.17,.43,.56,.23,dark,-.17)
  part(armor,0,1.12,.31,.29,.09,.04,red?0xff4466:0xb9ff39)
  part(joints,0,1.53,-.14,.43,.49,.46,dark)
  if(red)part(armor,0,1.54,-.36,.37,.1,.05,0xffde85)
  part(joints,0,1.66,-.14,.56,.4,.59,helmet)
  part(armor,0,1.75,-.13,.09,.16,.49,0xf0fdff)
  for(let side of [-1,1]){
   let q=side*swing,r=.54*q,knee=.35+.55*q
   let y=.74-.4*Math.cos(r),f=-.4*Math.sin(r)
   part(joints,.14*side,(.74+y)/2,f/2,.24,.54,.24,0x354965,r)
   part(joints,.14*side,y-.17*Math.cos(knee),f+.17*Math.sin(knee),.18,.44,.19,dark,-knee)
   part(armor,.14*side,y-.31*Math.cos(knee)+.06,f+.31*Math.sin(knee)-.05,.2,.15,.32,dark)
   part(joints,.35*side,1.09,.2*q,.21,.46,.22,shirt,-q*.92)
   part(joints,.35*side,.91+.1*q,.33*q-.12,.18,.43,.18,dark,1.15-q*.56)
  }
 }
 const swarm=batch(rock,1100),glow=batch(cube,360,new T.MeshBasicMaterial())
 let prev=0,slow=0
 function render({ready,msg,fight,power,t,x,aim,state,step,hit,rotor,flash}){
  if(t-prev>.042)slow++
  prev=t
  if(slow===9&&!highway){R.setSize(360,640,false);slow++}
  if(highway){
   const aspect=R.domElement.clientWidth/Math.max(1,R.domElement.clientHeight)
   if(aspect>0&&aspect!==camera.aspect){
    camera.aspect=aspect
    let h=Math.min(1080,Math.floor(1760/aspect))
    R.setSize(Math.round(h*aspect),h,false)
    scene.background.repeat.x=Math.min(1,aspect/2)
    scene.background.offset.x=(1-scene.background.repeat.x)/2
   }
  }
  if(highway){
   heli.position.set((t%19)*4-38,8.8+Math.sin(t*1.5),-29)
   heli.userData.rotor.rotation.y=t*44
  }
  drum.visible=!!fight?.barrel
  if(drum.visible)drum.position.set(fight.pos*3.33,0,-fight.left*7)
  effects(t,flash,msg,x)
  const dist=t*9
  woods.forEach(o=>o.position.z=dist%60);marks.position.z=dist%46
  tex.offset.y=dist/10
  camera.position.set(x*2.58,7.3+.025*Math.sin(t*14),10.8)
  camera.lookAt(x*1.55+.1*Math.max(0,1-(t-flash)*5)*Math.sin(t*81),highway?.55:.35,-4.9)
  camera.fov=54+Math.max(0,1-(t-flash)*3)*3;camera.updateProjectionMatrix()
  for(let {at,group} of props){
   let delay=at*speed-t
   group.position.z=-delay*(group.userData.enemy?11:9)
   group.visible=!(highway&&ready)&&delay>0&&delay<5.7
   if(group.userData.spin){
    let r=rotor({at});group.position.x=r.center*4.4;group.userData.spin.rotation.z=r.theta*2
   }
   if(group.userData.coin)group.userData.coin.rotation.y=Math.sin(t*4)*.92
  }
  joints.count=armor.count=shade.count=0
  let count=Math.min(90,state),size=Math.min(1.12,3.86/Math.sqrt(count))
  for(let i=0;i<count;i++){
   const angle=i*2.4,r=Math.sqrt(i)*size*.62
   soldier(x*3.33+Math.cos(angle)*r,.55+Math.sin(angle)*r*.86,t*14+i*2,size,false,(aim-x)*.1)
  }
  for(const squad of rivals)if(squad.visible){
   const rows=squad.userData.enemy?4+level:3
   for(let i=0;i<rows*6;i++)soldier(squad.position.x+(i%6-2.5)*.57,squad.position.z-Math.floor(i/6)*.79,t*15+i,.85,squad.userData.enemy?2:1,0)
  }
  swarm.count=glow.count=0
  if(fight){
   const {pos,boss,left,hp,on}=fight
   const a=pos*3.33,z=boss?-6-left*1.7:-1-left*7
   if(boss){
    for(let side of [-1,1]){
     add(armor,a+side*.69,3.16,z+.55,1.23,1.66,.73,0x372f46,0,0,-side*.18)
     for(let j=0;j<3;j++)add(glow,a+side*.77,2.8+j*.29,z+.95,.64,.09,.06,0xff8721)
     add(armor,a+side*1.14,2.04,z+1,1.05,1.15,1.2,0x272637)
    }
    soldier(a,z,t*7,2.85,2,.04*Math.sin(t*5))
    for(let side of [-1,1]){
     add(swarm,a+side*1.13,3.35,z,1.25,1.24,1.36,0x472244)
     add(glow,a+side*1.13,3.45,z+.57,.62,.15,.12,0xffac31)
    }
    add(glow,a,3,z+.65,.66,.66,.22,on?0xfff488:0xff5236,0,0,t*3)
   }else for(let i=0;i<Math.ceil(hp);i++){
    const u=a+((i*7%13)-6)*.39+.065*Math.sin(i+t*5)
    const v=z-Math.floor(i/13)*.52+.13*Math.sin(i*17)
    const y=.34+.07*Math.abs(Math.sin(t*14+i))
    add(shade,u,.05,v,.42,.014,.56,0x130c29)
    add(swarm,u,y,v,.39,.53,.36,i%3?0xce1638:0xff4921)
    add(swarm,u,y+.32,v+.06,.39,.36,.38,0xff3726)
    add(glow,u,y+.32,v+.24,.23,.055,.05,0xffde90)
    for(let side of [-1,1])add(swarm,u+side*.09,.14,v+side*.1*Math.sin(t*16+i),.14,.28,.17,0x301932)
   }
   for(let j=0;j<2+power;j++){
    const off=(j-(1+power)/2)*.26
    for(let i=0;i<6;i++){
     const p=(i/6+t*2.3+j*.036)%1
     add(glow,x*3.33+off+(a-x*3.33)*p,.85+(boss?2.15:-.34)*p,z*p,.07,.08,.55,on?0x60ffff:0xffeb96,0,Math.atan((a-x*3.33)/z))
    }
    add(glow,a+off,.55+(boss?2.45:0)+.22*Math.sin(j+t*45),z+.72,.15,.42,.14,0xfff4ab,0,0,t*11+j)
   }
  }
  for(let o of [joints,armor,shade,swarm,glow])finish(o)
  R.render(scene,camera)
 }
 return {element:R.domElement,render,dispose(){
  const resources=new Set();if(highway)resources.add(scene.background)
  scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&!o.isSprite)resources.add(o.geometry);if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}})
  for(let o of resources)o.dispose()
 }}
}
