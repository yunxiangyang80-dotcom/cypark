;(() => {
 const tour = $('#tour')
 const stage = $('.market-stage')
 const front = $('.market-front')
 const start = $('.market-map-start')
 const anchor = $('#treasure-map')
 const overview = $('.market-overview')
 const paper = $('.overview-paper')
 const area = $('.overview-area')
 const layer = $('.overview-stations')
 const stalls = all('#deck .stall')
 const routePoints = [...stations, stations[0]].map(station => station.pt.join(',')).join(' ')

 area.innerHTML = `
  <defs>
   <pattern id="heart-dots" width="32" height="32" patternUnits="userSpaceOnUse">
    <circle fill="#527448" cx="8" cy="8" r="2.4" opacity=".33"/>
   </pattern>
   <clipPath id="heart-border"><path d="${heartOutline}"/></clipPath>
  </defs>
  <path d="${heartOutline}" fill="#213124" transform="translate(5 13)" stroke="#213124" stroke-width="9"/>
  <path d="${heartOutline}" fill="#a7d17e" stroke="#16141b" stroke-width="9"/>
  <path d="${heartOutline}" fill="url(#heart-dots)"/>
  <g clip-path="url(#heart-border)" fill="none" stroke-linecap="round">
   <path d="${heartPaths}" stroke="#ecf0cb" stroke-width="39"/>
   <path d="M120 365C235 310 272 363 345 357M159 411C233 382 278 398 327 386
     M729 148Q808 99 921 143M751 179Q832 134 918 175M459 733Q512 686 571 716M467 768Q512 728 547 751"
     stroke="#668b59" stroke-width="4" opacity=".65"/>
  </g>
  <g class="overview-route" fill="none" stroke-linejoin="round" stroke-linecap="round">
   <polyline points="${routePoints}" stroke="#fffaf1" stroke-width="21" pathLength="1"/>
   <polyline points="${routePoints}" stroke="#a62a68" stroke-width="12" pathLength="1"/>
  </g>
 `
 const pins = stations.map((station, index) => {
  const pin = document.createElement('button')
  pin.type = 'button'
  pin.className = 'overview-pin'
  pin.dataset.go = index
  pin.setAttribute('aria-label', '第'+(index+1)+'站，'+station.name)
  pin.title = station.name
  pin.style.setProperty('--pin-bg', station.bg)
  pin.style.setProperty('--pin-ink', station.ink)
  pin.style.setProperty('--roof-color', stalls[index].dataset.awning)
  const illustration = index < stalls.length-1
   ? `<img src="${still(index)}" alt="">` : '<b class="overview-eight">08</b>'
  pin.innerHTML = `
   <span class="overview-mini">${illustration}<i class="overview-mini-roof"></i></span>
   <span class="overview-number">${num(index)}</span>`
  layer.append(pin)
  return pin
 })
 let frame = 0
 let mapVisible = false
 let previousProgress, previousWidth, previousHeight

 function render(){
  frame = 0
  const stageRect = stage.getBoundingClientRect()
  const travel = tour.offsetHeight-stage.offsetHeight-start.offsetTop
  const progress = reduce ? 1 : clamp((-tour.getBoundingClientRect().top-start.offsetTop)/Math.max(1,travel))
  const width = stageRect.width
  const height = layer.offsetHeight
  if (progress === previousProgress && width === previousWidth && height === previousHeight) return
  previousProgress = progress
  previousWidth = width
  previousHeight = height
  const mapRect = paper.getBoundingClientRect()
  const compact = width <= 760
  const zoom = smooth(phase(progress,0,.30))
  const mapOpen = smooth(phase(progress,.245,.58))
  const row = smooth(phase(progress,.10,.39))
  const labelIn = smooth(phase(progress,.65,.90))
  const mapReady = progress >= .925
  const rowGap = Math.min(width * (compact ? .113 : .109),150)

  overview.style.visibility = progress > 0 ? 'visible' : 'hidden'
  overview.style.setProperty('--map-open',mapOpen)
  overview.style.setProperty('--map-label-in',labelIn)
  overview.style.setProperty('--map-trace',smooth(phase(progress,.73,.93)))
  const visibleNow = progress > .32
  if (mapVisible !== visibleNow) {
   mapVisible = visibleNow
   stage.classList.toggle('map-in-view',mapVisible)
  }
  if (!reduce) {
   const cameraShift = smooth(phase(progress,.09,.29))
   front.classList.toggle('is-pulling-back',progress > .02)
   front.style.setProperty('--street-scale',Math.pow(.118,zoom))
   front.style.setProperty('--street-shift',3.5*rowGap*row*cameraShift+'px')
   front.style.setProperty('--street-fade',1-smooth(phase(progress,.185,.315)))
   front.style.setProperty('--street-nav',1-smooth(phase(progress,.015,.15)))
   front.style.visibility = visibleNow ? 'hidden' : 'visible'
   front.inert = progress > .115
  }
  overview.inert = !mapReady

  const rowSize = Math.min(width * (compact ? .103 : .091),120)
  const pinSize = Math.min(mapRect.width * .138,122)
  const mapLeft = mapRect.left-stageRect.left
  const mapTop = mapRect.top-layer.getBoundingClientRect().top
  pins.forEach((pin,index) => {
   const [mapX,mapY] = stations[index].pt
   const settle = smooth(phase(progress,.375+index*.023,.59+index*.025))
   const rowX = width*.5+3.5*rowGap*row+(index-7)*rowGap*(1+4*(1-zoom))
   const rowY = height*(.48+.025*row)
   const x = rowX+(mapLeft+mapRect.width*mapX/1080-rowX)*settle
   const y = rowY+(mapTop+mapRect.height*mapY/950-rowY)*settle-Math.sin(Math.PI*settle)*Math.min(90,height*.14)
   const fade = smooth(phase(progress,index===7?.205:.095,index===7?.31:.235))
   pin.style.setProperty('--pin-x',x+'px')
   pin.style.setProperty('--pin-y',y+'px')
   pin.style.setProperty('--pin-size',rowSize+(pinSize-rowSize)*settle+'px')
   pin.style.setProperty('--pin-rotate',(1-settle)*(index%2===0?-5:5)+'deg')
   pin.style.setProperty('--pin-fade',fade)
   pin.style.setProperty('--pin-card',1-smooth(phase(settle,.24,.81)))
   pin.style.setProperty('--pin-label',smooth(phase(settle,.61,1)))
  })
 }

 function schedule() {
  if (!frame) frame = requestAnimationFrame(render)
 }
 window.addEventListener('scroll',schedule,{passive:true})
 window.addEventListener('resize',schedule)
 new ResizeObserver(schedule).observe(paper)

 // Keep the destination usable with the keyboard and when following an internal link.
 function focusMap() {
  const cta = overview.querySelector('.btn')
  function finish() {
   if (location.hash === '#treasure-map' || Math.abs(anchor.getBoundingClientRect().top) < 3) {
    render()
    if (!overview.inert) cta.focus({preventScroll:true})
   }
  }
  if (reduce || Math.abs(anchor.getBoundingClientRect().top) < 3) requestAnimationFrame(finish)
  else window.addEventListener('scrollend',finish,{once:true})
 }
 $('.market-nav a').addEventListener('click',focusMap)
 $('.market-next').addEventListener('click',() => {
  if ($('.market-next').classList.contains('at-end')) focusMap()
 })
 render()
})()
