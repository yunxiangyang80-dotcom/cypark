// The route and its circular inlays share an extruded silhouette.
;(() => {
 const pitch = 2.8
 const plateRadius = 31
 const barRadius = 19
 const discDistance = (x,y,point) => Math.hypot(x-point.x,y-point.y)
 function segmentDistance(x,y,a,b){
  const dx=b.x-a.x, dy=b.y-a.y
  const t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy))
  return Math.hypot(x-a.x-t*dx,y-a.y-t*dy)
 }

 function makePaths(field,limit) {
  // March across the signed distance grid and join the interpolated edge crossings.
  const side = Math.ceil(limit*2/pitch)
  const origin = -side*pitch/2
  const values = Array.from({length:side+1},(_,j) =>
   Float32Array.from({length:side+1},(_,i) => field(origin+i*pitch,origin+j*pitch)))
  const crossings = new Map()
  const edges = new Map()

  function crossing(x,y,dx,dy){
   const key = (y*(side+1)+x)*2+dy
   if (!crossings.has(key)) {
    const a=values[y][x], b=values[y+dy][x+dx]
    const t=a/(a-b)
    crossings.set(key,{x:origin+(x+dx*t)*pitch,y:origin+(y+dy*t)*pitch})
   }
   return key
  }
  function connect(a,b){
   if(!edges.has(a)) edges.set(a,[])
   if(!edges.has(b)) edges.set(b,[])
   edges.get(a).push(b)
   edges.get(b).push(a)
  }
  for(let y=0;y<side;y++){
   for(let x=0;x<side;x++){
    const a=values[y][x]<0, b=values[y][x+1]<0
    const c=values[y+1][x+1]<0, d=values[y+1][x]<0
    const ids=[]
    if(a!==b) ids.push(crossing(x,y,1,0))
    if(b!==c) ids.push(crossing(x+1,y,0,1))
    if(c!==d) ids.push(crossing(x,y+1,1,0))
    if(d!==a) ids.push(crossing(x,y,0,1))
    if(ids.length===2) connect(ids[0],ids[1])
    else if(ids.length===4){
     const centerInside=field(origin+(x+.5)*pitch,origin+(y+.5)*pitch)<0
     const shift=centerInside===a ? 0 : 1
     connect(ids[shift],ids[shift+1])
     connect(ids[(shift+2)%4],ids[(shift+3)%4])
    }
   }
  }
  const seen=new Set()
  const paths=[]
  for(const key of crossings.keys()){
   if(seen.has(key)) continue
   const points=[]
   let previous=null, current=key
   while(current!==undefined && !seen.has(current)){
    seen.add(current)
    points.push(crossings.get(current))
    const next=edges.get(current)?.find(neighbor=>neighbor!==previous)
    previous=current
    current=next
   }
   if(points.length>2 && current===key) paths.push(points)
  }
  return paths
 }

 window.routeMedalMesh = function(order){
  if (!order.length) return null
  const original = order.map(index=>stations[index].pt)
  const maxX=Math.max(...original.map(pt=>pt[0])), minX=Math.min(...original.map(pt=>pt[0]))
  const maxY=Math.max(...original.map(pt=>pt[1])), minY=Math.min(...original.map(pt=>pt[1]))
  const scale=266/Math.max(223,maxX-minX,maxY-minY)
  const points=original.map(([x,y],i)=>({
   x:(x-(maxX+minX)/2)*scale, y:(y-(maxY+minY)/2)*scale, station:order[i]
  }))
  const start=points[0]
  const centerY=points.reduce((sum,p)=>sum+p.y,0)/points.length
  const centerX=points.reduce((sum,p)=>sum+p.x,0)/points.length
  const angle=points.length===1 ? -Math.PI/2 : Math.atan2(start.y-centerY,start.x-centerX)
  function bodyDistance(x,y){
   let distance=Infinity
   for(let i=0;i<points.length;i++){
    distance=Math.min(distance,discDistance(x,y,points[i])-plateRadius)
    if(i>0) distance=Math.min(distance,segmentDistance(x,y,points[i-1],points[i])-barRadius)
   }
   return distance
  }
  // Pick a clear spot beside the first stamp so the eye does not cut another stretch of the route.
  let eye, bestClearance=-Infinity
  for(let i=0;i<24;i++){
   const turn=i*Math.PI/12
   const candidate={x:start.x+44*Math.cos(angle+turn),y:start.y+44*Math.sin(angle+turn)}
   const clearance=bodyDistance(candidate.x,candidate.y)+Math.cos(turn)*2
   if(clearance>bestClearance){eye=candidate;bestClearance=clearance}
  }
  function field(x,y){
   const distance=Math.min(bodyDistance(x,y),discDistance(x,y,eye)-14,segmentDistance(x,y,start,eye)-12)
   return Math.max(distance,7.1-discDistance(x,y,eye))
  }
  const rings=makePaths(field,192)
  const face=new Path2D()
  const sides=[]
  for(const ring of rings){
   face.moveTo(ring[0].x,ring[0].y)
   for(let i=0;i<ring.length;i++){
    const a=ring[i], b=ring[(i+1)%ring.length]
    const length=Math.hypot(b.x-a.x,b.y-a.y)
    if(length<.035) continue
    let nx=(b.y-a.y)/length, ny=(a.x-b.x)/length
    const x=(a.x+b.x)/2, y=(a.y+b.y)/2
    if(field(x+nx*.25,y+ny*.25)<0){nx=-nx;ny=-ny}
    sides.push({a,b,x,y,nx,ny})
    face.lineTo(b.x,b.y)
   }
   face.closePath()
  }
  const vertices=rings.flat()
  const x0=Math.min(...vertices.map(v=>v.x)), x1=Math.max(...vertices.map(v=>v.x))
  const y0=Math.min(...vertices.map(v=>v.y)), y1=Math.max(...vertices.map(v=>v.y))
  return {points,face,sides,x:(x0+x1)/2,y:(y0+y1)/2,span:Math.max(x1-x0,y1-y0)}
 }
})()
