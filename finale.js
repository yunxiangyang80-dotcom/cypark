;(() => {
 const finale=$('#finale')
 const collage=finale.querySelector('.finale-collage')
 const toggle=finale.querySelector('.finale-motion')
 const stickers=stations.slice(0,-1).map((station,index)=>{
  const button=document.createElement('button')
  button.type='button'
  button.className='finale-ip finale-ip-'+(index+1)
  button.dataset.go=index
  button.setAttribute('aria-label',station.name+'，查看玩法')
  button.innerHTML=`<img class="finale-art" src="${still(index)}" alt=""><img class="finale-tag" src="${tag(index)}" alt="">`
  collage.append(button)
  return {button,art:button.querySelector('.finale-art'),index}
 })
 let paused=reduce
 let near=false
 let playing=false
 let frame=0
 const scenePieces=[
  ...stickers.map(sticker=>sticker.button),
  ...collage.querySelectorAll('.finale-logo,.finale-slot')
 ]

 function updatePlayback(){
  const next=near && !paused && !document.hidden && !dialog.open && !film.open
  if(next!==playing){
   playing=next
   for(const {art,index} of stickers)art.src=playing?motion(index):still(index)
  }
  toggle.textContent=paused?'播放动画':'暂停动画'
  toggle.setAttribute('aria-pressed',String(paused))
 }
 toggle.hidden=false
 toggle.onclick=()=>{
  paused=!paused
  updatePlayback()
 }
 new IntersectionObserver(([entry])=>{
  near=entry.isIntersecting
  updatePlayback()
 },{rootMargin:'40px 0px',threshold:.03}).observe(collage)
 const modals=new MutationObserver(updatePlayback)
 modals.observe(dialog,{attributes:true,attributeFilter:['open']})
 modals.observe(film,{attributes:true,attributeFilter:['open']})
 document.addEventListener('visibilitychange',updatePlayback)

 if(!reduce){
  function drawEntrance(){
   frame=0
   const top=collage.getBoundingClientRect().top
   const current=phase(innerHeight-top,innerHeight*.07,innerHeight*.78)
   scenePieces.forEach((piece,index)=>{
    const delay=index*.032
    const arrival=smooth(phase(current,delay,.58+delay))
    piece.style.setProperty('--arrival',arrival)
   })
  }
  function schedule(){
   if(!frame)frame=requestAnimationFrame(drawEntrance)
  }
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  schedule()
 }
 updatePlayback()
})()
