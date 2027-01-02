;(() => {
 const section=$('#reward')
 const stage=$('.reward-showcase')
 const replay=$('.reward-replay')
 const example=$('.reward-example')
 const personal=$('.reward-personal')
 const samples=[
  [4,2,0,1,3,5,6,7],
  [4,2,6,0,5,4]
 ]
 let exampleIndex=-1
 let onScreen=false
 let seen=false
 stage.innerHTML=routeMedalViewerMarkup()
 const viewer=mountRouteMedal(stage.querySelector('.route-medal-viewer'))

 function render({force=false,animate=onScreen}={}){
  const current=currentPersonalRoute()
  const showingSample=exampleIndex>=0
  const order=showingSample?samples[exampleIndex]:current.order
  $('.reward-mode').textContent=showingSample?'示例路线':current.mode==='demo'?'模拟记录':'现场记录'
  $('.reward-count').textContent=order.length+' 次打卡 · '+new Set(order).size+' 站'
  $('.reward-order').textContent=order.length?order.map(num).join(' → '):'完成一次打卡后，奖牌会在这里成形。'
  example.textContent=showingSample?'换条示例':'播放示例'
  personal.hidden=!showingSample
  replay.hidden=!order.length
  viewer.update(order,{force,animate})
 }
 example.onclick=()=>{
  exampleIndex=(exampleIndex+1)%samples.length
  render({force:true,animate:true})
 }
 personal.onclick=()=>{
  exampleIndex=-1
  render({force:true,animate:true})
 }
 replay.onclick=()=>render({force:true,animate:true})
 document.addEventListener('personal-route-change',()=>{
  if(exampleIndex<0){
   if(!onScreen)seen=false
   render()
  }
 })
 $('.trace-to-medal').addEventListener('click',()=>{
  exampleIndex=-1
  seen=false
  render()
  if(onScreen){
   seen=true
   render({force:true,animate:true})
  }
 })
 new IntersectionObserver(([entry])=>{
  onScreen=entry.isIntersecting
  if(onScreen && !seen){
   seen=true
   render({force:true,animate:true})
  }
 },{threshold:.25}).observe(stage)
 render({animate:false})
})()
