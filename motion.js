// Poster interactions and scroll choreography. No network resources.
const home=$('#home'),poster=$('#poster'),party=$('#party'),gallery=$('#deck'),tear=$('#tear')
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n))
const fine=matchMedia('(pointer:fine)').matches
const fx=(el,frames,opts)=>!reduce&&el.animate(frames,opts)
function burst(parent,x,y){
 if(reduce)return
 for(let j=0;j<14;j++){
  const p=document.createElement('i'),a=j*2.4,r=52+(j%5)*24
  p.className='bit'
  p.style.cssText='left:'+x+'px;top:'+y+'px;background:'+colors[j%8]
  parent.append(p)
  p.animate([{transform:'scale(0)'},{transform:'translate('+Math.cos(a)*r*.62+'px,'+Math.sin(a)*r*.62+'px) rotate(140deg)',offset:.33},{transform:'translate('+Math.cos(a)*r+'px,'+(Math.sin(a)*r+54)+'px) rotate(400deg) scale(.1)',opacity:0}],{duration:500+(j%3)*100,easing:'ease-out'}).onfinish=()=>p.remove()
 }
}
function showStamp(i){
 const el=document.createElement('div')
 el.className='inkStamp';el.setAttribute('role','status')
 el.innerHTML=ipStamp(i)+'<span>'+stations[i].name+' · 已盖章</span>'
 $('.bigArt').append(el)
 const r=el.parentNode.getBoundingClientRect()
 burst(el.parentNode,r.width*.73,r.height*.67)
}
const track=$('.ticker-track')
const strip=stations.map(s=>'<span>'+s.name+' <svg><use href="#spark"/></svg></span>').join('')
track.innerHTML=strip.repeat(4)
party.onclick=()=>{
 const on=party.getAttribute('aria-pressed')!=='true'
 party.setAttribute('aria-pressed',String(on))
 home.classList.toggle('party',on)
 all('.ip').forEach((el,i)=>{
  el.firstElementChild.src=on?motion(i):still(i)
  fx(el.firstElementChild,[{scale:1},{scale:1.13,rotate:(i%2?6:-6)+'deg',offset:.42},{scale:1,rotate:'0deg'}],{duration:480,delay:i*55})
 })
 if(on)burst(home,home.clientWidth*.49,home.clientHeight*.54)
}
let mx=0,my=0,frame=0
const stickers=all('.ip'),headline=$('#poster h1')
const opening=$('.opening'),openingTitle=$('.opening-title')
const titleRows=all('.opening-type span')
const labelScene=$('.label-scene'),labelCards=all('.label-card')
const labelActions=$('.label-actions'),labelNext=$('.label-next')
const removedLabels=new Set()
let labelsReleasedAt=null,labelProgress=0,labelActive=false
const shifts=[[0,0,0],[.38,.50,22],[-.50,-.40,-24],[.48,-.41,26],[-.48,.46,-20],[.52,.04,24],[-.53,.1,-14]]
const phase=(value,start,end)=>clamp((value-start)/(end-start))
const smooth=t=>t*t*(3-2*t)
let pushing=false

function renderOpening(progress){
 const travel=smooth(phase(progress,.025,.51))
 const push=smooth(phase(progress,.16,.65))
 const zoom=Math.pow(15,push)
 const logoDrop=smooth(phase(progress,.035,.43))
 const aperture=smooth(phase(progress,.47,.70))
 const pointerWeight=1-smooth(phase(progress,0,.15))
 const width=home.clientWidth,height=home.clientHeight
 const banana=stickers[0]
 const targetX=banana.offsetLeft+banana.offsetWidth*.52
 const targetY=banana.offsetTop+banana.offsetHeight*.57
 const centerX=poster.offsetLeft-poster.offsetWidth*.5+targetX
 const centerY=poster.offsetTop-poster.offsetHeight*.5+targetY
 const dx=(width*.5-centerX)*push
 const dy=(height*.5-centerY)*push
 const nowPushing=progress>.045
 if(nowPushing!==pushing){
  pushing=nowPushing
  home.classList.toggle('is-pushing',pushing)
  poster.inert=pushing
  if(pushing){
   stickers.forEach((sticker,i)=>{
    sticker.classList.remove('active')
    sticker.firstElementChild.src=still(i)
   })
  }else if(party.getAttribute('aria-pressed')==='true'){
   stickers.forEach((sticker,i)=>sticker.firstElementChild.src=motion(i))
  }
 }
 stickers.forEach((sticker,i)=>{
  const [x,y,angle]=shifts[i]
  const weight=(i===0?16:i%2?10:-10)*pointerWeight
  sticker.style.translate=(mx*weight+x*width*travel)+'px '+(my*weight+y*height*travel)+'px'
  sticker.style.rotate=travel*angle+'deg'
  sticker.style.opacity=i===0?1:1-smooth(phase(progress,.15,.44))
 })
 headline.style.translate=(-7*mx*pointerWeight)+'px '+(-my*6*pointerWeight+height*.48*logoDrop)+'px'
 headline.style.opacity=1-smooth(phase(progress,.11,.39))
 poster.style.transformOrigin=targetX+'px '+targetY+'px'
 poster.style.transform='translate(-50%, -50%) translate('+dx+'px, '+dy+'px) scale('+zoom+')'
 poster.style.visibility=aperture===1?'hidden':'visible'
 openingTitle.style.visibility=aperture>0?'visible':'hidden'
 openingTitle.style.setProperty('--iris',Math.hypot(width,height)*.84*aperture+'px')
 openingTitle.style.setProperty('--iris-x',centerX+dx+'px')
 openingTitle.style.setProperty('--iris-y',centerY+dy+'px')
 home.classList.toggle('in-title',aperture>.40)
 home.style.setProperty('--scroll-progress',progress)
 home.style.setProperty('--tilt',mx*3+'deg')
 titleRows.forEach((row,i)=>{
  const entrance=phase(progress,.59+i*.088,.73+i*.088)
  const settle=1-Math.pow(1-entrance,3)
  row.style.opacity=smooth(phase(entrance,0,.47))
  row.style.transform='translate('+((1-settle)*(i===1?10:-11))+'%, '+((1-settle)*40)+'%) scale('+(1-.16*(1-settle)+.05*Math.sin(entrance*Math.PI))+')'
 })
}
function renderLabels(progress){
 labelProgress=progress
 const active=progress>0
 if(active!==labelActive){
  labelActive=active
  labelScene.inert=!active
  labelScene.style.visibility=active?'visible':'hidden'
  home.classList.toggle('in-labels',active)
 }
 if(!active){
  removedLabels.clear()
  labelsReleasedAt=null
  return
 }

 const curtain=smooth(phase(progress,0,.20))
 const naturalRelease=smooth(phase(progress,.66,.92))
 const manualRelease=labelsReleasedAt===null?0:smooth(phase(performance.now()-labelsReleasedAt,0,480))
 const release=Math.max(naturalRelease,manualRelease)
 const build=smooth(phase(progress,.11,.44))
 const textIn=smooth(phase(progress,.38,.55))*(1-smooth(phase(release,0,.39)))
 labelScene.style.setProperty('--label-curtain',(100-100*curtain)+'%')
 labelScene.style.setProperty('--label-color',release)
 labelScene.style.setProperty('--label-hero-alpha',build)
 labelScene.style.setProperty('--label-hero-light',.73+.27*release)
 labelScene.style.setProperty('--label-hero-scale',.84+.16*build+.10*release)
 labelScene.style.setProperty('--label-hero-rise',(-10*release)+'%')
 labelScene.style.setProperty('--label-question',textIn)
 labelScene.style.setProperty('--question-shift',((1-textIn)*16)+'px')
 labelScene.style.setProperty('--release-alpha',smooth(phase(release,.36,.83)))
 labelScene.style.setProperty('--release-shift',((1-release)*45)+'px')

 labelCards.forEach((card,index)=>{
  const approach=smooth(phase(progress,.17+index*.047,.32+index*.047))
  const manualStart=removedLabels.has(card)?Number(card.dataset.removedAt):null
  const manualRemoval=manualStart===null?0:phase(performance.now()-manualStart,0,360)
  const fall=smooth(Math.max(phase(progress,.66+index*.025,.79+index*.025),manualRemoval,manualRelease))
  const opacity=approach*(1-fall)
  const direction=index%2?1:-1
  const side=labelScene.clientWidth*(.21+index*.018)
  card.style.setProperty('--card-dx',(direction*side*(1-approach+fall))+'px')
  card.style.setProperty('--card-dy',((index<2?-67:65)*(1-approach)+190*fall)+'px')
  card.style.setProperty('--fall-angle',(direction*30*fall)+'deg')
  card.style.opacity=opacity
  card.style.visibility=opacity>.01?'visible':'hidden'
  card.disabled=approach<.65||fall>.01
  if(manualRemoval>0&&manualRemoval<1)requestFrame()
 })
 const actionProgress=smooth(phase(progress,.49,.59))*(1-smooth(phase(release,0,.28)))
 labelActions.style.opacity=actionProgress
 labelActions.style.visibility=actionProgress>.01?'visible':'hidden'
 labelActions.inert=actionProgress<.55
 labelNext.style.visibility=release>.7?'visible':'hidden'
 labelNext.style.opacity=smooth(phase(release,.70,1))
 labelNext.inert=release<.85
 if(manualRelease>0&&manualRelease<1||labelsReleasedAt!==null&&manualRelease===0)requestFrame()
}
function arrange(){
 frame=0
 const b=opening.getBoundingClientRect()
 if(b.bottom>0){
  const total=Math.max(1,b.height-home.offsetHeight)
  const second=clamp(innerHeight*1.16,670,1240)
  const first=Math.max(1,total-second)
  renderOpening(clamp(-b.top/first))
  renderLabels(phase(-b.top,first,first+second))
  home.style.setProperty('--scroll-progress',clamp(-b.top/total))
 }
 const a=$('#about').getBoundingClientRect()
 if(a.bottom>=0&&a.top<=innerHeight){
  $('.peel').style.setProperty('--offset',clamp(a.top*.16,-80,80)+'px')
  $('.peel').style.setProperty('--spin',(-a.top*.045)+'deg')
 }
}
function requestFrame(){if(!frame&&!reduce)frame=requestAnimationFrame(arrange)}
if(!reduce){
 window.addEventListener('scroll',requestFrame,{passive:true})
 window.addEventListener('resize',requestFrame)
 requestFrame()
}
if(fine&&!reduce){
 home.addEventListener('pointermove',e=>{
  mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;requestFrame()
 })
 home.onpointerleave=()=>{mx=my=0;requestFrame()}
 // The cursor keeps its native click point. A small flag follows active artwork.
 const badge=document.createElement('span');badge.className='cursorTag';badge.ariaHidden='true'
 document.body.append(badge)
 document.addEventListener('pointermove',e=>{
  const ip=e.target.closest('.ip'),card=e.target.closest('.stall-art')
  const txt=ip?'去打卡 ↗':card?'看玩法 ↗':''
  badge.hidden=!txt
  if(txt){
   badge.textContent=txt
   badge.style.transform='translate('+Math.min(e.clientX+16,innerWidth-116)+'px,'+Math.min(e.clientY+15,innerHeight-60)+'px) rotate(-6deg)'
  }
 })
 document.documentElement.onmouseleave=()=>badge.hidden=true
 window.addEventListener('scroll',()=>badge.hidden=true,{passive:true})
 document.addEventListener('pointerdown',()=>badge.hidden=true)
 all('.btn,.line,.turn button').forEach(b=>{
  b.addEventListener('pointermove',e=>{
   const r=b.getBoundingClientRect()
   b.style.translate=(e.clientX-r.left-r.width/2)*.14+'px '+(e.clientY-r.top-r.height/2)*.22+'px'
  })
  b.onpointerleave=()=>b.style.translate=''
 })
}
// A swipe can suppress the next native tap while the browser finishes a fling.
let handledTap=0
document.addEventListener('pointerdown',()=>handledTap=0,true)
document.addEventListener('click',e=>{
 if(e.detail&&performance.now()<handledTap){e.stopImmediatePropagation();e.preventDefault()}
},true)
function swipe(el,move,end){
 let start=null,blocked=false
 el.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  blocked=false
  start={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),node:e.target.closest('button')||el}
 })
 el.addEventListener('pointermove',e=>{
  if(!start||start.id!==e.pointerId)return
  const dx=e.clientX-start.x,dy=e.clientY-start.y
  if(!blocked&&Math.abs(dx)<6)return
  if(!blocked&&Math.abs(dy)>Math.abs(dx)){start=null;return}
  if(!blocked)start.node.setPointerCapture(e.pointerId)
  blocked=true;move(dx)
 })
 function finish(e){
  if(!start||start.id!==e.pointerId)return
  if(blocked)end(e.type==='pointercancel'?0:e.clientX-start.x,performance.now()-start.t)
  else if(e.type==='pointerup'&&e.pointerType==='touch'&&start.node!==gallery&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<8){
   handledTap=performance.now()+450
   start.node.click()
  }
  start=null
 }
 el.addEventListener('pointerup',finish);el.addEventListener('pointercancel',finish)
 el.addEventListener('click',e=>{if(blocked&&e.detail){e.stopImmediatePropagation();e.preventDefault();blocked=false}},true)
}
const peel=$('.peel')
function peelLabel(open){
 peel.classList.toggle('open',open)
 $('#about').classList.toggle('peeled',open)
 tear.setAttribute('aria-pressed',open)
 $('#tear small').textContent=open?'贴回去':'向左撕开 ←'
 $('.peel img').src=open&&!reduce?motion(0):still(0)
 if(open)burst(peel,peel.clientWidth/2,peel.clientHeight*.72)
}
tear.onclick=()=>peelLabel(!peel.classList.contains('open'))
swipe(tear,dx=>{
 if(peel.classList.contains('open'))return
 const r=clamp(-dx/tear.offsetWidth)
 tear.classList.add('pulling')
 tear.style.translate=(-r*65)+'% '+(-r*22)+'%'
 tear.style.rotate=(-r*21)+'deg'
 tear.style.setProperty('--fold',10+r*63+'%')
},dx=>{
 tear.classList.remove('pulling');tear.style.cssText=''
 peelLabel(peel.classList.contains('open')?dx<12:dx<-tear.offsetWidth*.2)
})
function tearSceneLabel(card){
 if(removedLabels.has(card))return
 removedLabels.add(card)
 card.dataset.removedAt=performance.now()
 if(removedLabels.size===labelCards.length)labelsReleasedAt=performance.now()
 requestFrame()
}
labelCards.forEach(card=>{
 card.onclick=()=>tearSceneLabel(card)
 swipe(card,dx=>{card.style.translate=dx*.8+'px 0px'},dx=>{
  card.style.translate=''
  if(Math.abs(dx)>27)tearSceneLabel(card)
 })
})
$('.label-tear').onclick=()=>{
 labelsReleasedAt=performance.now()
 labelCards.forEach(tearSceneLabel)
 requestFrame()
}
if(!reduce){
 const posterIllustration=$('#about .peel img')
 posterIllustration.src='assets/poster1.webp'
 posterIllustration.alt='蕉个自己原海报'
}
document.addEventListener('pointerdown',e=>{
 if(dialog.open)return
 dialog.style.setProperty('--origin-x',clamp(e.clientX/innerWidth)*100+'%')
 dialog.style.setProperty('--origin-y',clamp(e.clientY/innerHeight)*100+'%')
},true)

