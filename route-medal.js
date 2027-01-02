;(() => {
 const images=stations.map((station,index)=>{
  if(index===stations.length-1) return null
  const img=new Image()
  img.src=still(index)
  return img
 })
 const radians=Math.PI/180
 // Alpha bounds of the supplied IP stickers. Remove transparent margins when fitting on a small inlay.
 const artBounds=[
  [45,0,759,661],[128,66,410,401],[0,68,564,396],[124,74,521,420],
  [0,122,480,361],[76,16,547,472],[0,0,589,411]
 ]

 function drawFace(ctx,mesh,front,yaw,pitch){
  const gloss = Math.sin(yaw)*39+Math.sin(pitch)*28
  const metal=ctx.createLinearGradient(-148+gloss,-158,124+gloss,156)
  for(const [at,color] of (front?
   [[0,'#98603a'],[.19,'#e4a94e'],[.34,'#ffed93'],[.46,'#fff5bf'],[.65,'#c08641'],[.82,'#f2c977'],[1,'#a96a35']]:
   [[0,'#a56835'],[.27,'#ffe5a0'],[.52,'#d49d59'],[.76,'#ffdda0'],[1,'#936037']]))metal.addColorStop(at,color)
  ctx.fillStyle=metal
  ctx.fill(mesh.face,'evenodd')
  ctx.save()
  ctx.clip(mesh.face,'evenodd')
  ctx.lineJoin='round'
  ctx.lineWidth=9
  ctx.strokeStyle='#814c26'
  ctx.stroke(mesh.face)
  ctx.lineWidth=5.4
  ctx.strokeStyle='#fff2ac'
  ctx.stroke(mesh.face)
  ctx.lineWidth=1.6
  ctx.strokeStyle='#fffbe0'
  ctx.stroke(mesh.face)

  // Fine parallel scratches follow the face of the stamped metal.
  ctx.beginPath()
  for(let y=-198;y<198;y+=3.1){
   ctx.moveTo(-200,y)
   ctx.lineTo(200,y+21)
  }
  ctx.lineWidth=.36
  ctx.strokeStyle='#552c2427'
  ctx.stroke()
  ctx.beginPath()
  mesh.points.forEach(({x,y})=>ctx.lineTo(x,y))
  ctx.lineWidth=front?26:18
  ctx.lineCap='round'
  ctx.lineJoin='round'
  ctx.strokeStyle=front?'#5d283d':'#9c622c'
  ctx.stroke()
  ctx.lineWidth=front?22:15
  ctx.strokeStyle=front?'#9d3d72':'#edc98a'
  ctx.stroke()
  ctx.lineWidth=2
  ctx.setLineDash([4,6])
  ctx.strokeStyle=front?'#ffe4b4':'#a06f48'
  ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()

  mesh.stamps.forEach(({x,y,station,position})=>{
   ctx.save()
   ctx.translate(x,y)
   if(!front)ctx.scale(-1,1)
   const circ=(r,color,border,width)=>{
    ctx.beginPath()
    ctx.arc(0,0,r,0,Math.PI*2)
    ctx.fillStyle=color
    ctx.fill()
    if(border){ctx.strokeStyle=border;ctx.lineWidth=width;ctx.stroke()}
   }
   const imprint=stations[station]
   circ(24,front?'#fff1ba':'#edc986',front?'#5d362e':'#986330',2)
   circ(20.5,front?imprint.bg:'#d4a466',front?'#9a6740':'#a06a35',1)
   const image=images[station]
   if(front && image?.complete && image.naturalWidth){
    const [left,top,width,height]=artBounds[station]
    const size=35/Math.max(width,height)
    const w=width*size,h=height*size
    ctx.drawImage(image,left,top,width,height,-w*.5,-h*.5-1,w,h)
   }else{
    ctx.fillStyle=front?imprint.ink:'#613e30'
    ctx.textAlign='center'
    ctx.font='italic 900 22px Arial'
    ctx.fillText(num(station),-1,7)
   }
   const highlight=ctx.createLinearGradient(-15,-20,18,21)
   highlight.addColorStop(0,'#fffdf4a0')
   highlight.addColorStop(.42,'#fffdf400')
   highlight.addColorStop(.92,'#0e0b1736')
   circ(20,highlight)
   ctx.translate(17,17)
   circ(8,front?'#301c28':'#af7c41','#ffefbf',1.15)
   ctx.fillStyle='#fff8dd'
   ctx.textAlign='center'
   ctx.font='900 9px Arial'
   ctx.fillText(position,0,3,13)
   ctx.restore()
  })
 }

 function drawModel(ctx,width,height,mesh,yaw,pitch,forming){
  ctx.clearRect(0,0,width,height)
  if(!mesh)return
  const viewSize=Math.min(width*.80,height*.79)
  const factor=viewSize/Math.max(215,mesh.span)
  const centerX=width/2,centerY=height*.479
  const bend=smooth(phase(forming,.35,1))
  const build=smooth(phase(forming,.22,.70))
  yaw*=bend
  pitch*=bend
  const cx=Math.cos(yaw),sx=Math.sin(yaw),cy=Math.cos(pitch),sy=Math.sin(pitch)
  const depth=15*build
  const post=(x,y,z)=>{
   const u=x-mesh.x,v=y-mesh.y,q=-sx*u+cx*z
   return [centerX+factor*(cx*u+sx*z),centerY+factor*(cy*v-sy*q),sy*v+cy*q]
  }

  if(build<1){
   const progress=phase(forming,0,.49)
   ctx.save()
   ctx.globalAlpha=1-smooth(phase(forming,.43,.69))
   ctx.strokeStyle='#fb77b1'
   ctx.fillStyle='#f8e84c'
   ctx.lineWidth=3
   ctx.lineCap='round'
   ctx.lineJoin='round'
   ctx.beginPath()
   const shown=(mesh.points.length-1)*progress
   for(let i=0;i<mesh.points.length;i++){
    const a=mesh.points[i]
    if(i<=shown)ctx.lineTo(...post(a.x,a.y,0).slice(0,2))
    if(i>=shown && i>0)break
    if(i+1>shown && mesh.points[i+1]){
     const b=mesh.points[i+1],t=shown-i
     ctx.lineTo(...post(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,0).slice(0,2))
     break
    }
   }
   ctx.stroke()
   mesh.points.slice(0,1+Math.floor(shown)).forEach(({x,y})=>{
    ctx.beginPath()
    const [u,v]=post(x,y,0)
    ctx.arc(u,v,4,0,Math.PI*2)
    ctx.fill()
   })
   ctx.restore()
  }
  if(build<.005)return

  const shadow=ctx.createRadialGradient(.5,0,.05,.5,0,.49)
  shadow.addColorStop(0,'#0d0715a1')
  shadow.addColorStop(1,'#0d071500')
  ctx.save()
  const shadowWidth=Math.min(viewSize,mesh.span*factor)*(.66+.24*Math.abs(cx))
  ctx.translate(centerX-shadowWidth*.5,height*.897)
  ctx.scale(shadowWidth,Math.max(14,viewSize*.13))
  ctx.fillStyle=shadow
  ctx.globalAlpha=build
  ctx.fillRect(0,-1,1,2)
  ctx.restore()

  const visible=mesh.sides.filter(s=>sy*s.ny-cy*sx*s.nx>.015)
   .map(s=>({...s,z:post(s.x,s.y,0)[2]})).sort((a,b)=>a.z-b.z)
  ctx.save()
  ctx.globalAlpha=build
  ctx.lineJoin='round'
  for(const side of visible){
   const {a,b,nx,ny}=side
   const frontA=post(a.x,a.y,depth),frontB=post(b.x,b.y,depth)
   const backA=post(a.x,a.y,-depth),backB=post(b.x,b.y,-depth)
   const lit=clamp(.5-.45*(cx*nx+sy*sx*nx+cy*ny))
   const base=Math.round(lit*72)
   const sheen=ctx.createLinearGradient(frontA[0],frontA[1],backA[0],backA[1])
   sheen.addColorStop(0,`rgb(${136+base},${78+base},${39+base})`)
   sheen.addColorStop(.26,`rgb(${172+base},${114+base},${56+base})`)
   sheen.addColorStop(.7,`rgb(${104+base},${52+base},${30+base})`)
   sheen.addColorStop(1,`rgb(${143+base},${81+base},${43+base})`)
   ctx.beginPath()
   for(const [x,y] of [frontA,frontB,backB,backA])ctx.lineTo(x,y)
   ctx.closePath()
   ctx.fillStyle=sheen
   ctx.strokeStyle=sheen
   ctx.lineWidth=.65
   ctx.fill()
   ctx.stroke()
  }
  const front=cy*cx>=0
  const [ox,oy]=post(0,0,front?depth:-depth)
  ctx.transform(cx*factor,sy*sx*factor,0,cy*factor,ox,oy)
  drawFace(ctx,mesh,front,yaw,pitch)
  ctx.restore()
 }

 window.mountRouteMedal = function(container) {
  const canvas=container.querySelector('canvas')
  const ctx=canvas.getContext('2d')
  const empty=container.querySelector('.medal-empty')
  const tools=container.querySelector('.medal-controls')
  const angle=container.querySelector('.medal-angle')
  const reset=container.querySelector('[data-medal-angle="reset"]')
  const flip=container.querySelector('[data-medal-angle="flip"]')
  let mesh=null, key=null, yaw=0, pitch=0
  let activePointer=null, animation=null, frame=0

  function homeView(){
   yaw=reduce?0:-.35
   pitch=reduce?0:.23
  }
  function render(now){
   frame=0
   const box=canvas.getBoundingClientRect()
   if(!box.width || !box.height)return
   const dpr=Math.min(window.devicePixelRatio||1,2)
   const w=Math.round(box.width*dpr), h=Math.round(box.height*dpr)
   if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h}
   ctx.setTransform(dpr,0,0,dpr,0,0)
   const progress=animation===null?1:clamp((now-animation)/990)
   drawModel(ctx,box.width,box.height,mesh,yaw,pitch,progress)
   if(progress<1)requestDraw()
   else animation=null
  }
  function requestDraw(){
   if(!frame)frame=requestAnimationFrame(render)
  }
  function syncAngle(){
   if(!mesh)return
   const visible=Math.cos(yaw)*Math.cos(pitch)
   const face=Math.abs(visible)<.25?'侧面':visible<0?'背面':'正面'
   if(angle.textContent!==face)angle.textContent=face
  }
  function rotateBy(x,y){
   animation=null
   yaw=(yaw+x)%(Math.PI*2)
   pitch=clamp(pitch+y,-1.23,1.23)
   syncAngle()
   requestDraw()
  }
  canvas.addEventListener('pointerdown',event=>{
   if(!mesh || !event.isPrimary || event.button!==0)return
   activePointer={id:event.pointerId,x:event.clientX,y:event.clientY}
   canvas.setPointerCapture(event.pointerId)
   canvas.classList.add('is-dragging')
   canvas.focus({preventScroll:true})
  })
  canvas.addEventListener('pointermove',event=>{
   if(activePointer?.id!==event.pointerId)return
   rotateBy((event.clientX-activePointer.x)*.014,(event.clientY-activePointer.y)*.012)
   activePointer.x=event.clientX
   activePointer.y=event.clientY
  })
  function finish(){
   activePointer=null
   canvas.classList.remove('is-dragging')
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,finish)
  canvas.addEventListener('keydown',event=>{
   const direction={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-13],ArrowDown:[0,13]}[event.key]
   if(!mesh || !direction)return
   event.preventDefault()
   rotateBy(direction[0]*radians,direction[1]*radians)
  })
  reset.onclick=()=>{
   homeView()
   animation=null
   syncAngle()
   requestDraw()
  }
  flip.onclick=()=>rotateBy(Math.PI,0)
  const observer=new ResizeObserver(requestDraw)
  observer.observe(canvas)
  images.forEach(image=>{
   if(image && !image.complete)image.addEventListener('load',requestDraw,{once:true})
  })
  homeView()
  return {
   update(order,{force=false,animate=true}={}){
    const next=order.join(',')
    if(next===key && !force)return
    if(!mesh || force)homeView()
    key=next
    mesh=routeMedalMesh(order)
    canvas.dataset.order=order.map(num).join(' ')
    canvas.tabIndex=mesh?0:-1
    empty.hidden=Boolean(mesh)
    tools.hidden=!mesh
    syncAngle()
    animation=mesh && animate && !reduce?performance.now():null
    requestDraw()
   },
   dispose(){
    observer.disconnect()
    cancelAnimationFrame(frame)
    frame=0
   }
  }
 }

 window.routeMedalViewerMarkup = function(){
  return `<div class="route-medal-viewer">
   <canvas tabindex="-1" aria-label="路线立体奖牌，拖动或按方向键旋转"></canvas>
   <div class="medal-empty"><svg aria-hidden="true"><use href="#pin"/></svg><span>从第一枚印章开始</span></div>
   <div class="medal-controls" hidden>
    <span class="medal-angle" aria-hidden="true"></span>
    <span class="medal-gesture">拖动旋转</span>
    <button type="button" data-medal-angle="flip">翻面</button>
    <button type="button" data-medal-angle="reset">复位</button>
   </div>
  </div>`
 }
})()
