// Keep the market on the document's native scroll axis, including for touch.
;(() => {
 const tour=$('#tour'), stage=$('.market-stage'), stops=$('.market-stops')
 const prev=$('.market-prev'), next=$('.market-next'), status=$('.market-status')
 const mapStart=$('.market-map-start'), mapAnchor=$('#treasure-map')
 const last=stations.length-1
 const roofs=['#805b9e','#f58a23','#1682c9','#51b585','#f7eb26','#cd4432','#ed72a6','#246343']
 // The decoded H.264 flats differ slightly from the source PNGs.
 const flats=['#fce31e','#7f569c','#c24831','#f29221','#d9659c','#cdbdd7','#1f7cc6']
 const moods=['jump','drop','paddle','pop','catch','splash','roll','finish']
 const makeRoof=()=>'<div class="stall-roof" aria-hidden="true">'+ '<i></i>'.repeat(16)+'</div>'
 // Props are separate from the original films, so reverse scrolling undoes each entrance.
 const prop=(d,cls)=>'<svg class="prop '+cls+'" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="#16141b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>'
 const paper=prop('<path fill="#fff9e6" d="M6 22L90 17 96 74 10 81Z"/><path stroke="#8357a5" stroke-width="5" d="M19 57l17-17 12 15 18-18 14 13"/>','paper')
 const drops=prop('<path fill="#5ec9fb" d="M16 86Q49 16 77 13C105 14 84 51 16 86ZM15 63Q9 8 28 15Q44 21 15 63ZM46 83Q90 59 91 76Q90 91 46 83Z"/>','drops')
 const balloon=prop('<path fill="#ea619c" d="M46 82C-2 69 7 4 49 4C99 4 92 67 51 82L60 94H39Z"/><path stroke="white" stroke-width="5" d="M27 33Q28 23 39 20"/>','balloon')
 const flash=prop('<path fill="#fcf61b" d="M51 4L61 34L92 14L73 45L99 56L68 64L76 97L49 72L18 94L31 61L2 47L35 39Z"/>','flash')
 const flower=prop('<path fill="#f7ed23" d="M41 34C10 1 -4 37 30 43C-9 46 7 83 35 61C11 91 52 107 51 69C60 107 96 81 65 60C102 74 106 32 68 43C99 16 62 3 55 32C60 -6 21 3 41 34Z"/><circle fill="#f69224" cx="49" cy="49" r="12"/>','flower')
 const paint=prop('<path fill="#ee6293" d="M7 79C9 59 29 62 40 39Q56 10 59 22T50 48Q95 16 94 32T53 63Q88 56 80 68T40 79Q7 108 7 79Z"/><circle fill="#fd9126" cx="76" cy="13" r="8"/>','paint')
 const veggies=[0,2,3].map(i=>'<i class="prop veg" style="background-position:'+i*100/6+'% 50%"></i>').join('')
 const props=[paper,paper+flash,drops,balloon+flash,veggies,paint,flower,'']
 const stalls=stations.map((s,i)=>{
  const el=document.createElement('article')
  el.className='stall '+moods[i]
  el.dataset.awning=roofs[i]
  el.style.cssText='--wall:'+s.bg+';--letter:'+s.ink+';--awning:'+roofs[i]
  const path='assets/'+(i===0?'street1':'station'+(i+1))
  const stillFrame='<img draggable="false" alt="" src="'+path+'.png">'
  const media=i===last?'<span class="stall-eight">08</span>':reduce?stillFrame:
   '<video muted loop playsinline preload="none" poster="'+path+'.png" src="'+path+'.mp4"></video>'
  el.innerHTML=makeRoof()+
   '<div class="stall-sign" aria-hidden="true"><svg><use href="#spark"/></svg> STATION <b>'+num(i)+'</b></div>'+
   '<div class="stall-body"><div class="stall-info">'+
   '<h2>'+(i===last?s.name:'<img alt="'+s.name+'" src="'+tag(i)+'">')+'</h2>'+
   '<p>'+s.quote.replace('，','，<br>')+'</p>'+
   '<div class="stall-place"><svg><use href="#pin"/></svg>'+s.place+'</div>'+
   '<button type="button" class="stall-play" data-go="'+i+'" aria-label="'+s.name+'，查看玩法">'+s.task+'<svg><use href="#arrow"/></svg></button></div>'+
   '<button type="button" class="stall-art" tabindex="-1" data-go="'+i+'" aria-label="'+s.name+'，查看玩法">'+media+
   '<span class="props" aria-hidden="true">'+props[i]+'</span></button></div>'
  gallery.append(el)
  const stop=document.createElement('button')
  stop.type='button'
  stop.setAttribute('aria-label','第'+(i+1)+'站 '+s.name)
  stop.title=s.name
  stop.textContent=num(i)
  stop.style.setProperty('--dot',s.bg)
  stop.style.setProperty('--number',s.ink)
  stop.onclick=()=>go(i)
  stops.append(stop)
  const filmEl=el.querySelector('video')
  if(filmEl){
   filmEl.muted=true
   filmEl.addEventListener('playing',()=>el.style.setProperty('--wall',flats[i]),{once:true})
   filmEl.addEventListener('error',()=>{el.style.setProperty('--wall',s.bg);filmEl.outerHTML=stillFrame},{once:true})
  }
  return {el,stop,filmEl,playing:false}
 })
 let active=-1, position=0, frameId=0, drag=null, previousTime=0, destination=null
 let restTimer, gestureStart=null, touching=false
 const stride=()=>Math.max(1,mapStart.offsetTop/last)
 const progress=()=>-tour.getBoundingClientRect().top/stride()
 function cancelRest(){
  clearTimeout(restTimer)
  gestureStart=null
 }
 function go(i){
  cancelRest()
  destination=clamp(i,0,last)
  if(reduce){position=destination;update();return}
  scrollTo({top:scrollY+tour.getBoundingClientRect().top+destination*stride(),behavior:'smooth'})
 }
 function step(n){
  const i=(destination??active)+n
  if(i<0||i>last) {(i<0?$('#about'):mapAnchor).scrollIntoView();return}
  go(i)
 }
 prev.onclick=()=>step(-1)
 next.onclick=()=>step(1)
 tour.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  step(e.key==='ArrowLeft'?-1:1)
 })
 function update(){
  const idx=Math.round(position)
  const rect=stage.getBoundingClientRect()
  const visible=rect.bottom>0&&rect.top<innerHeight&&!stage.classList.contains('map-in-view')&&
   !document.hidden&&!dialog.open&&!film.open
  if(idx!==active){
   active=idx
   const refocus=gallery.contains(document.activeElement)
   stalls.forEach(({el,stop},i)=>{
    el.inert=i!==idx
    stop.setAttribute('aria-pressed',String(i===idx))
   })
   if(refocus)stalls[idx].el.querySelector('.stall-play').focus({preventScroll:true})
   status.textContent='第'+(idx+1)+'站，'+stations[idx].name
   prev.setAttribute('aria-label',idx===0?'返回项目介绍':'上一站')
   next.setAttribute('aria-label',idx===last?'看爱心地图':'下一站')
   next.classList.toggle('at-end',idx===last)
  }
  stalls.forEach((item,i)=>{
   const {el,filmEl}=item
   const d=i-position, far=Math.abs(d)
   const play=visible&&far<.94
   if(filmEl&&play!==item.playing){
    item.playing=play
    if(play)filmEl.play().catch(()=>{item.playing=false})
    else filmEl.pause()
   }
   el.hidden=far>1.13
   if(el.hidden)return
   el.style.transform='translate3d('+(d*100)+'%,0,0)'
   el.style.setProperty('--dist',d)
   el.style.setProperty('--away',far)
   el.style.setProperty('--impact',Math.sin(Math.PI*clamp(far/.62)))
  })
 }
 function tick(now){
  frameId=0
  if(drag||reduce){update();return}
  const raw=clamp(progress(),0,last)
  const t=raw%1
  // Leave a short reading zone on either side of each stop.
  const target=Math.floor(raw)+smooth(phase(t,.105,.895))
  const blend=1-Math.exp(-clamp(now-previousTime,12,75)/58)
  previousTime=now
  position+=(target-position)*blend
  if(Math.abs(target-position)<.001)position=target
  else schedule()
  update()
 }
 function schedule(){if(!frameId)frameId=requestAnimationFrame(tick)}
 // Only settle a paused gesture inside the street. Never capture the page at its ends.
 function rest(){
  clearTimeout(restTimer)
  if(gestureStart===null||touching||drag)return
  restTimer=setTimeout(()=>{
   const x=progress(), start=gestureStart
   cancelRest()
   if(x<=0||x>=last||dialog.open||film.open||drag)return
   const delta=x-start
   let goal=Math.round(x)
   if(Math.abs(delta)>.115&&goal===Math.round(start))goal+=Math.sign(delta)
   if(Math.abs(goal-x)>.1)go(goal)
  },235)
 }
 window.addEventListener('scroll',()=>{schedule();rest()},{passive:true})
 window.addEventListener('resize',schedule)
 window.addEventListener('scrollend',()=>{destination=null})
 function begin(wheelDirection=0){
  destination=null
  if(reduce||dialog.open||film.open)return
  clearTimeout(restTimer)
  if(gestureStart===null){
   const x=clamp(progress(),0,last)
   // Passive wheel listeners can run after the compositor has scrolled the first step.
   gestureStart=wheelDirection>0?Math.floor(x+.05):wheelDirection<0?Math.ceil(x-.05):x
  }
 }
 window.addEventListener('wheel',e=>{if(!e.ctrlKey&&e.deltaY){begin(e.deltaY);rest()}},{passive:true})
 window.addEventListener('touchstart',()=>{touching=true;begin()},{passive:true})
 for(const evt of ['touchend','touchcancel'])window.addEventListener(evt,()=>{touching=false;rest()},{passive:true})
 document.addEventListener('click',cancelRest,true)
 document.addEventListener('visibilitychange',schedule)
 const observe=new MutationObserver(schedule)
 for(const el of [dialog,film])observe.observe(el,{attributes:true,attributeFilter:['open']})
 swipe(gallery,dx=>{
  if(!drag){
   cancelRest()
   drag={start:active,width:stalls[active].el.offsetWidth}
   gallery.classList.add('is-dragging')
  }
  if(!reduce)position=clamp(drag.start-clamp(dx/drag.width,-1,1),0,last)
  schedule()
 },(dx,ms)=>{
  if(!drag)return
  const move=Math.abs(dx)>Math.min(drag.width*.14,75)||(ms<275&&Math.abs(dx)>20)
  const goal=clamp(drag.start-(move?Math.sign(dx):0),0,last)
  drag=null
  gallery.classList.remove('is-dragging')
  if(reduce)go(goal)
  else{
   scrollTo({top:scrollY+tour.getBoundingClientRect().top+goal*stride(),behavior:'instant'})
   destination=null
   schedule()
  }
 })
 update()
 schedule()
})()
