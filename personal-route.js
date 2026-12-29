;(() => {
 const traceBase = $('.trace-base')
 const pins = $('.trace-pins')
 const passport = $('.passport-grid')
 const status = $('.trace-status')
 const play = $('.demo-play')
 const undo = $('.demo-undo')
 const clear = $('.demo-clear')
 const modeButtons = all('.personal-modes button')
 const demoKey = 'cypark-demo-route-v1'
 const exampleOrder = [4,2,0,3,5,6,7,1]
 let demo = []
 let mode = 'demo'
 let playback = null
 window.currentPersonalRoute = () => ({mode,order:[...(mode==='demo'?demo:visits)]})

 try {
  const stored = JSON.parse(localStorage.getItem(demoKey) || '[]')
  if (Array.isArray(stored)) demo = [...new Set(stored.filter(i => Number.isInteger(i) && stations[i]))]
 } catch {
  // The demonstration also works when this browser disables local storage.
 }

 traceBase.innerHTML = `
  <defs>
   <pattern id="trace-dots" width="30" height="30" patternUnits="userSpaceOnUse">
    <circle fill="#3e703c" cx="7" cy="7" r="2.1" opacity=".32"/>
   </pattern>
   <clipPath id="trace-heart"><path d="${heartOutline}"/></clipPath>
  </defs>
  <path d="${heartOutline}" fill="#56774a" transform="translate(3 14)"/>
  <path d="${heartOutline}" fill="#add58a" stroke="#16141b" stroke-width="8"/>
  <path d="${heartOutline}" fill="url(#trace-dots)"/>
  <path d="${heartPaths}" fill="none" stroke="#eef2cb" stroke-width="42" stroke-linecap="round" clip-path="url(#trace-heart)"/>
  <g class="trace-lines"></g>`
 const lines = traceBase.querySelector('.trace-lines')

 function activate(index) {
  if (mode === 'live') {
   openPage(String(index))
   return
  }
  stopPlayback()
  if (demo.includes(index)) {
   status.textContent = stations[index].name+'已经盖过章了。'
   return
  }
  addDemoStamp(index)
 }

 const stationControls = stations.map((station,index) => {
  const pin = document.createElement('button')
  pin.type = 'button'
  pin.className = 'trace-pin'
  pin.style.cssText = 'left:'+station.pt[0]/10.8+'%;top:'+station.pt[1]/9.5+
   '%;--pin:'+station.bg+';--pin-text:'+station.ink
  pin.innerHTML = '<b>'+num(index)+'</b><i aria-hidden="true"></i>'
  pin.onclick = () => activate(index)
  pins.append(pin)

  const tile = document.createElement('button')
  tile.type = 'button'
  tile.className = 'passport-station'
  tile.innerHTML = ipStamp(index)+'<span>'+station.name+'</span>'
  tile.onclick = () => activate(index)
  passport.append(tile)
  return {pin,tile}
 })

 function buildSegment(from,to,animate) {
  const [x1,y1] = stations[from].pt
  const [x2,y2] = stations[to].pt
  const midX = (x1+x2)/2
  const midY = (y1+y2)/2
  const direction = Math.atan2(y2-y1,x2-x1)*180/Math.PI
  const path = 'M'+x1+' '+y1+'L'+x2+' '+y2
  return '<g class="trace-segment'+(animate?' new-segment':'')+'" data-stations="'+num(from)+' '+num(to)+'">'+
   '<path d="'+path+'" pathLength="1" class="trace-outline"/>'+
   '<path d="'+path+'" pathLength="1" class="trace-ink"/>'+
   '<path class="trace-arrow" d="M4 -15L22 0L4 15" transform="translate('+midX+' '+midY+') rotate('+direction+')"/></g>'
 }

 function render(freshIndex) {
  const simulated = mode === 'demo'
  const order = simulated ? demo : visits
  modeButtons.forEach(button => button.setAttribute('aria-pressed',button.dataset.routeMode===mode))
  $('.trace-mode').textContent = simulated ? '模拟记录' : '现场记录'
  $('.passport-hint').textContent = simulated ? '任选一站盖章。模拟记录单独保存。' : '点站点查看玩法，在详情里确认现场完成。'
  $('.trace-sequence').textContent = order.length ? order.map(num).join(' → ') : '等待第一枚印章'
  $('.passport-count').innerHTML = order.length+' <span>/ '+stations.length+'</span>'
  $('.passport-count').setAttribute('aria-label','已获 '+order.length+' 枚印章，共 '+stations.length+' 枚')
  $('.live-checkin').hidden = simulated
  for (const button of [play,undo,clear]) button.hidden = !simulated
  play.textContent = playback!==null ? '暂停示例' : '播放示例'
  play.disabled = playback===null && order.length===stations.length
  undo.disabled = clear.disabled = order.length===0
  const newSegments = []
  for (let at=1; at<order.length; at++) {
   const fresh = at===order.length-1 && order[at]===freshIndex
   newSegments.push(buildSegment(order[at-1],order[at],fresh))
  }
  lines.innerHTML = newSegments.join('')
  stationControls.forEach(({pin,tile},index) => {
   const position = order.indexOf(index)
   const stamped = position>=0
   const label = '第'+(index+1)+'站，'+stations[index].name+
    (stamped?'，已盖章，打卡顺序第'+(position+1)+'位':simulated?'，模拟盖章':'，查看玩法')
   for (const control of [pin,tile]) {
    control.classList.toggle('is-stamped',stamped)
    control.classList.toggle('just-stamped',index===freshIndex)
    control.setAttribute('aria-label',label)
   }
   pin.title = stations[index].name
   pin.querySelector('i').textContent = stamped ? position+1 : ''
  })
  document.dispatchEvent(new Event('personal-route-change'))
 }

 function storeDemo(){
  try { localStorage.setItem(demoKey,JSON.stringify(demo)) } catch {}
 }
 function addDemoStamp(index){
  demo.push(index)
  storeDemo()
  status.textContent = '盖下第 '+demo.length+' 枚印章 · '+stations[index].name
  render(index)
 }
 function stopPlayback() {
  if (playback===null) return
  clearTimeout(playback)
  playback = null
  play.textContent = '播放示例'
 }
 function playNext(){
  const next = exampleOrder.find(index => !demo.includes(index))
  if (next===undefined) {
   stopPlayback()
   play.disabled = true
   return
  }
  playback = setTimeout(playNext,850)
  addDemoStamp(next)
 }
 play.onclick = () => {
  if (playback===null) playNext()
  else stopPlayback()
 }
 undo.onclick = () => {
  stopPlayback()
  const index = demo.pop()
  if (index===undefined) return
  storeDemo()
  status.textContent = '已撤销 · '+stations[index].name
  render()
 }
 clear.onclick = () => {
  stopPlayback()
  demo = []
  storeDemo()
  status.textContent = '已清空模拟记录，可以重新选站。'
  render()
 }

 document.addEventListener('click',event => {
  const switcher = event.target.closest('[data-route-mode]')
  if (!switcher) return
  stopPlayback()
  mode = switcher.dataset.routeMode
  status.textContent = ''
  render()
  if (dialog.open && dialog.contains(switcher)) {
   dialog.close()
   lock()
  }
 })
 document.addEventListener('market-checkin',() => {
  if (mode==='live') render()
 })
 render()
})()
