const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const stations=[
 ['蕉个自己','L1 · 铺砖广场大台阶','撕下标签','别人的皮是别人贴的，里面本来就是甜的。','在标签墙上选一句最想撕掉的评价。跟着示范俯身、起跳，伸手把它从墙上撕下来。',[525,795],'#f9ed28'],
 ['不扛了','L1 · 大馆东侧通道','弓步丢压力','扛了一路的东西，走到这儿，手自己松了。','把最近的压力写在纸上，揉成团装进袋子。弓步走到投掷线，把它丢进压力回收站。',[425,625],'#80559d'],
 ['一起划水','B1 · 下沉广场','双人划船','一条船的班，谁也别想独自翻车。','抽张工牌找个搭子，一人喊节奏，一人跟上。坐进龙舟，一起拉动划桨，完成配合挑战。',[295,465],'#c44833'],
 ['砰！烦恼','L1 · 左庭院弧形坡道','踩气球','写上去的烦恼，砰的一声，还给我了。','把一件烦恼写在气球上，跟着现场节奏移动脚步。踩爆属于你的那颗气球，听它砰的一响。',[205,255],'#f39222'],
 ['菜场铁人','L2 · 双庭院连廊','壶铃农夫行走','别人的菜是拎回来的，我的菜是练回来的。','先看教练的壶铃示范，选合适的重量。把菜架上的蔬菜用壶铃搬进自己的菜篮，看你能带走多少菜。',[535,335],'#db659d'],
 ['砸出彩虹','L1 · 城市阶梯','彩色墙球','瞄准那件白 T，砸出你今天的颜色。','选三颗喜欢的颜料球，站到投掷线后，瞄准墙上的巨型白 T 恤。每个人的颜色都留在这件共同完成的作品上。',[880,195],'#cfbdd9'],
 ['滚轮二重奏','L1 · 环形步道','双人推滚轮','滚轮的重量刚好，刚好需要你和一个新朋友。','找个新搭子，两人各站一侧，商量好一个口令。一起发力，把大滚轮沿着标线推向终点。',[845,455],'#217cc6'],
 ['谁拖谁啊','L4 · 圆形树池旁','拉轮胎','生活拖了我那么多年，这二十米，换我拖它。','选一只适合自己的轮胎，听完现场讲解，沿着标记好的二十米路线，把它拖过终点线。',[655,625],'#72b673']
].map(([name,place,task,quote,body,pt,bg],i)=>({name,place,task,quote,body,pt,bg,ink:[1,2,6].includes(i)?'#fffaf1':'#16141b'}))
const num=i=>'0'+(i+1), still=i=>'assets/ip'+(i+1)+'.webp',motion=i=>'assets/play'+(i+1)+'-lite.webp',tag=i=>'assets/tag'+(i+1)+'.png'
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const art=(i,play=true)=>i===7?'<div class="eight">08</div>':'<img alt="'+stations[i].name+'" src="'+(play&&!reduce?motion(i):still(i))+'">'
const posterBackgrounds=['#f2e824','#795a9c','#c23e2d','#cab7d4','#dc669b','#e78713','#1a7cc0']
function detailArt(index){
 if(index===7)return art(index)
 const name=stations[index].name
 const banana=index===0
 const fallback=banana&&!reduce?'<img class="detail-loop" src="assets/detail1-loop.webp" alt="" aria-hidden="true">':''
 return '<div class="detail-media'+(banana&&!reduce?' detail-banana':'')+'">'+
  '<img class="detail-base" src="'+(banana&&!reduce?still(index):'assets/detail'+(index+1)+'.webp')+'" alt="'+name+'">'+fallback+
  '<video aria-hidden="true" loop muted playsinline preload="none"></video>'+
  '<button class="detail-play btn black" type="button"'+(reduce?'':' hidden')+'>播放动画</button>'+
  '</div>'
}
function playDetail(index){
 const player=content.querySelector('.detail-media')
 if(!player)return
 const media=player.querySelector('video')
 const button=player.querySelector('button')
 const thumbnail=player.querySelector('.detail-loop')
 const source='assets/detail'+(index+1)
 let useOriginal=false, hasLoop=false, autoBlocked=false

 function showVideo(){
  if(!player.isConnected || media.paused || media.readyState<2)return
  player.classList.add('is-playing')
  button.hidden=true
 }
 media.addEventListener('playing',()=>{
  if(media.requestVideoFrameCallback)media.requestVideoFrameCallback(showVideo)
  else showVideo()
 })
 function handleFailure(event){
  if(!player.isConnected || event?.name==='AbortError')return
  autoBlocked=true
  if(media.error){
   useOriginal=true
   player.classList.remove('is-playing')
  }
  if(!hasLoop){
   button.textContent=useOriginal?'重试播放':'播放动画'
   button.hidden=false
  }
 }
 if(thumbnail){
  const reveal=()=>{
   if(!thumbnail.naturalWidth || !thumbnail.isConnected)return
   hasLoop=true
   player.classList.add('has-loop')
   button.hidden=true
  }
  thumbnail.addEventListener('load',reveal,{once:true})
  thumbnail.addEventListener('error',()=>{
   player.classList.add('has-no-loop')
   player.querySelector('.detail-base').src=source+'.webp'
   if(autoBlocked)button.hidden=false
  },{once:true})
  if(thumbnail.complete)reveal()
 }
 function start(){
  media.defaultMuted=true
  media.muted=true
  const original=index===0?'banana-motion-poster':'station'+(index+1)+'-motion-poster'
  const url=useOriginal?'assets/'+original+'.mp4':source+'.mp4'
  if(media.getAttribute('src')!==url)media.src=url
  media.play().catch(handleFailure)
 }
 // Call play during the IP click. The animated banana image remains visible until a video frame is presented.
 media.addEventListener('error',handleFailure)
 media.addEventListener('waiting',()=>{
  if(hasLoop)player.classList.remove('is-playing')
 })
 button.onclick=start
 if(!reduce)start()
}
const label=i=>i===7?'<h3>谁拖谁啊</h3>':'<img class="tagline" src="'+tag(i)+'" alt="'+stations[i].name+'">'
const skin=(el,s)=>{el.style.setProperty('--shade',s.bg);el.style.setProperty('--text',s.ink)}
function ipStamp(index){
 const station=stations[index]
 const art=index===stations.length-1?'<b>'+num(index)+'</b>':'<img src="'+still(index)+'" alt="">'
 return '<span class="ip-seal" style="--seal-color:'+station.bg+';--seal-ink:'+station.ink+'" aria-hidden="true">'+art+'<i>'+num(index)+'</i></span>'
}
const film=$('#film'),video=$('#film video'),dialog=$('#experience'),content=$('#content')
const storeKey='cypark-market-v1'
let saved=true,visits=[],current='home'
let dialogMedalViewer=null
try{visits=JSON.parse(localStorage.getItem(storeKey)||'[]').filter(i=>Number.isInteger(i)&&stations[i])}catch{saved=false}
function count(){ $('.count').textContent=new Set(visits).size+'/'+stations.length}
count()
function save(index){
 try{localStorage.setItem(storeKey,JSON.stringify(visits));saved=true}catch{saved=false}
 count()
 document.dispatchEvent(new CustomEvent('market-checkin',{detail:{index}}))
}
function lock(){document.documentElement.style.overflow=(dialog.open||film.open)?'hidden':''}
function introSource(){
 const compact=matchMedia('(max-width: 800px), (pointer: coarse) and (max-width: 1200px)').matches
 const saving=navigator.connection?.saveData
 return compact||saving?'assets/intro-mobile.mp4':'assets/intro.mp4'
}
const soundStart=$('#sound-start')
function filmPlay(){
 const playing=video.play()
 if(playing)playing.catch(()=>{
  if(!film.open)return
  $('#pause').textContent='▶　播放'
  soundStart.hidden=false
  soundStart.textContent=video.muted?'▶　点击播放':'▶　点击有声播放'
 })
}
function enterFilm(){
 const src=introSource()
 if(video.getAttribute('src')!==src){video.src=src}
 $('#progress').style.width='0%'
 $('#poster').classList.remove('arrive');film.showModal();lock();video.defaultMuted=false;video.muted=false;video.currentTime=0;$('#volume').textContent='关闭声音';soundStart.hidden=true
 filmPlay()
}
function exitFilm(){if(film.open)film.close()}
film.onclose=()=>{video.pause();soundStart.hidden=true;if(video.readyState<3){video.removeAttribute('src');video.load()}lock();$('#poster').classList.add('arrive');try{sessionStorage.setItem('market-watched','yes')}catch{}}
function toggle(){if(video.paused)filmPlay();else video.pause()}
$('#pause').onclick=toggle;video.onclick=toggle;soundStart.onclick=filmPlay
video.onplay=()=>{$('#pause').textContent='Ⅱ　暂停';soundStart.hidden=true}
video.onpause=()=>$('#pause').textContent='▶　播放'
video.onended=video.onerror=$('#skip').onclick=exitFilm
$('#volume').onclick=()=>{video.muted=!video.muted;$('#volume').textContent=video.muted?'开启声音':'关闭声音';if(!soundStart.hidden)soundStart.textContent=video.muted?'▶　点击播放':'▶　点击有声播放'}
video.ontimeupdate=()=>$('#progress').style.width=video.currentTime/(video.duration||30)*100+'%'
let seen=false
try{seen=!!sessionStorage.getItem('market-watched')}catch{}
if(!seen&&!location.hash&&!reduce)enterFilm()
const watch=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
 if(isIntersecting)target.classList.add('visible')
}),{threshold:.08})
all('.spread').forEach(x=>watch.observe(x))
// Keep the still image visible while the real animation downloads, and respond immediately in CSS.
const heroCache=new Map(),heroState=new WeakMap()
const quickMotion=i=>'assets/play'+(i+1)+'-instant.webp'
function warmHero(url,priority='low'){
 let entry=heroCache.get(url)
 if(entry){if(priority==='high')entry.image.fetchPriority='high';return entry.ready}
 const image=new Image();image.fetchPriority=priority
 const ready=new Promise((resolve,reject)=>{
  image.onload=()=>resolve(url)
  image.onerror=()=>{heroCache.delete(url);reject(new Error('Animation unavailable'))}
 })
 heroCache.set(url,{image,ready});image.src=url;return ready
}
function setHeroMotion(el,on,upgrade=false){
 const i=Number(el.dataset.go),image=el.firstElementChild
 const previous=heroState.get(el);if(previous?.timer)clearTimeout(previous.timer)
 const state={on,timer:null};heroState.set(el,state)
 if(!on||reduce){el.classList.remove('hero-warming');if(image.getAttribute('src')!==still(i))image.src=still(i);return}
 const valid=()=>heroState.get(el)===state&&el.isConnected&&!$('#poster').inert
 const cached=heroCache.get(motion(i))?.image
 if(upgrade&&cached?.complete&&cached.naturalWidth){image.src=motion(i);el.classList.remove('hero-warming');return}
 // The original still is animated locally while the small loop is being decoded.
 el.classList.add('hero-warming')
 warmHero(quickMotion(i),'high').catch(()=>warmHero(motion(i),'high')).then(url=>{
  if(!valid())return
  image.src=url;el.classList.remove('hero-warming')
  // Long individual hover gets the sharper animation after the quick preview, never all seven at once.
  if(upgrade&&url!==motion(i))state.timer=setTimeout(()=>{
   if(!valid())return
   warmHero(motion(i),'low').then(hq=>{if(valid())image.src=hq}).catch(()=>{})
  },1100+($('#party').getAttribute('aria-pressed')==='true'?i*180:0))
 }).catch(()=>{})
}
function activate(el,on){
 el.classList.toggle('active',on)
 if(reduce||$('#party').getAttribute('aria-pressed')==='true')return
 const visible=!dialog.open&&!film.open&&!$('#poster').inert
 setHeroMotion(el,on&&visible,on)
}
function makePosterSticker(i){
 const el=document.createElement('button')
 el.type='button'
 el.className='ip i'+(i+1);el.dataset.go=i;el.setAttribute('aria-label',stations[i].name+'，查看站点')
 el.innerHTML='<img class="art" alt="" src="'+still(i)+'"><img class="tag" alt="" src="'+tag(i)+'">'
 return el
}
stations.slice(0,-1).forEach((_,i)=>{
 const el=makePosterSticker(i)
 el.onpointerenter=e=>{if(e.pointerType==='mouse')activate(el,true)}
 el.onpointerleave=el.onblur=()=>activate(el,false)
 el.onfocus=()=>{if(el.matches(':focus-visible'))activate(el,true)}
 $('#poster').append(el)
})
// Start the banana first; warm the rest in the background, including while the opening film is on screen.
if(!reduce){
 warmHero(quickMotion(0),'high').catch(()=>{})
 setTimeout(()=>{for(let i=1;i<7;i++)warmHero(quickMotion(i),'low').catch(()=>{})},120)
}
const colors=['#fdea26','#ef8722','#69ba70','#fd76aa','#fff183','#fc674a','#60b7f4','#d29ae6']
function medal(order){
 const coords=order.map(i=>stations[i].pt)
 const unique = [...new Set(order)]
 const xs=unique.map(i=>stations[i].pt[0]),ys=unique.map(i=>stations[i].pt[1])
 const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2
 const k=Math.min(.62,310/Math.max(1,Math.max(...xs)-Math.min(...xs)),273/Math.max(1,Math.max(...ys)-Math.min(...ys)))
 const pts=coords.map(([x,y])=>[Math.round(250+(x-cx)*k),Math.round(284+(y-cy)*k)])
 const r=unique.length===1?92:unique.length===2?54:40
 let top=pts[0],d='M'+pts.join(' L')+' l.01 0'
 top=[Math.min(386,Math.max(110,top[0])),top[1]]
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" role="img" aria-label="打卡顺序 '+order.map(num).join('、')+'"><g stroke="#15121a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">'
 svg+='<g transform="translate('+top+')"><path d="M-12 0L-102 '+(16-top[1])+'h60L14 0Z" fill="#ee6247"/><path d="M-16 0L48 '+(16-top[1])+'h60L18 0Z" fill="#2788cd"/><path d="M0 -20L76 '+(17-top[1])+'" stroke="#fff6e6" stroke-width="12"/><circle cy="-'+(r+8)+'" r="20" fill="#f9ed28"/></g>'
 for(const [w,c,y] of [[r*2+14,'#15121a',7],[r*2+14,'#15121a',0],[r*2+5,'#fffbf1',0],[r*2-14,'#19161e',0],[r*2-22,'#ffd72e',0],[4,'#231928',0]]){
 svg+='<path d="'+d+'" transform="translate(0 '+y+')" fill="none" stroke="'+c+'" stroke-width="'+w+'" '+(w===4?'stroke-dasharray="8 10"':'')+'/>'
 }
 const stamped = new Set()
 pts.forEach(([x,y],j)=>{
 if(stamped.has(order[j])) return
 stamped.add(order[j])
 let i=order[j];svg+='<g transform="translate('+x+' '+y+')"><circle r="'+(r-10)+'" fill="'+colors[i]+'"/><text y="'+r*.22+'" text-anchor="middle" stroke="none" fill="#16141b" font-family="Arial,sans-serif" font-weight="900" font-style="italic" font-size="'+r*.68+'">'+num(i)+'</text></g>'
 })
 return svg+'</g></svg>'
}
const heartOutline='M38 285Q10 57 230 51Q404 31 526 195Q650 35 866 59Q1075 81 1032 275Q1010 553 507 911Q158 686 38 285Z'
const heartPaths='M74 212 Q298 85 491 426T927 233 M256 551Q382 405 701 453L656 119M390 686L600 560L779 594'
function mapScene(){
 const points=ids=>ids.map(i=>stations[i].pt.join(',')).join(' ')
 const pin=stations.map((s,i)=>'<button class="marker '+(visits.includes(i)?'marked':'')+'" style="left:'+s.pt[0]/10.8+'%;top:'+s.pt[1]/9.5+'%" data-go="'+i+'" aria-label="'+s.name+'">'+num(i)+'</button>').join('')
 return '<div class="map"><svg viewBox="0 0 1080 950" aria-hidden="true"><path fill="#abd498" stroke="#16141b" stroke-width="6" d="'+heartOutline+'"/><path d="'+heartPaths+'" fill="none" stroke="#fff9dc" stroke-width="38"/><polyline points="'+points([0,1,2,3,4,5,6,7,0])+'" fill="none" stroke="#171621" stroke-width="8" stroke-dasharray="14 14"/><polyline points="'+points(visits)+'" fill="none" stroke="#d02d74" stroke-width="21" stroke-linejoin="round"/></svg>'+pin+'</div>'
}
function openPage(to){
 if(to==='movie')return enterFilm()
 if(to==='exit'){dialog.close();return}
 if(dialogMedalViewer){dialogMedalViewer.dispose();dialogMedalViewer=null}
 if(!dialog.open){dialog.showModal();lock()}
 current=to
 const onMap=to==='map',onMedal=to==='medal'
 $('#return').textContent=onMap?'←　返回网页':'←　打卡地图'
 $('#return').onclick=()=>openPage(onMap?'exit':'map')
 const record='<small>'+(saved?'打卡记录仅保存在当前浏览器':'存储不可用，关闭页面后记录会丢失')+'</small>'
 const trackLink='<a class="dialog-route-link" href="#personal-route" data-route-mode="live">查看个人轨迹 <svg aria-hidden="true"><use href="#arrow"/></svg></a>'
 if(onMap){
 skin(dialog,{bg:'#fff8e9',ink:'#16141b'})
 content.innerHTML='<div class="split"><div>'+mapScene()+'<small>站点示意 · 虚线为推荐路线，位置以现场为准</small></div><div><h2>打卡地图</h2><p>每次完成现场体验都可以盖章。同一摊位可以重复打卡。</p><div class="list">'+stations.map((s,i)=>{
  const times=visits.filter(index=>index===i).length
  return '<button data-go="'+i+'"><b>'+num(i)+'</b>'+s.name+(times?' ×'+times:'')+'</button>'
 }).join('')+'</div><button class="btn black" data-go="medal">我的奖牌　'+visits.length+' 次打卡　↗</button>'+trackLink+record+'</div></div>'
 }else if(onMedal){
 skin(dialog,{bg:'#267cc3',ink:'#fffaf1'})
 const n=new Set(visits).size
 content.innerHTML='<div class="split"><div class="myMedal">'+routeMedalViewerMarkup()+'</div><div><h2>我的奖牌</h2><p>'+(n?'已打卡 '+visits.length+' 次，走过 '+n+' 站。'+(n===8?'八站集齐！':n>=5?'再去 '+(8-n)+' 个新站点解锁完整奖牌。':n>=3?'再去 '+(5-n)+' 个新站点可领徽章。':'再去 '+(3-n)+' 个新站点可领贴纸。'):'从喜欢的摊位开始。完成第一站，路线奖牌就会在这里长出来。')+'</p><p class="seq">'+visits.map(num).join(' → ')+'</p><div class="actions"><button class="btn yellow" data-go="map">去打卡地图</button>'+(n?'<button class="line" id="download">保存路线图</button>':'')+'</div>'+record+'</div></div>'
 dialogMedalViewer=mountRouteMedal(content.querySelector('.route-medal-viewer'))
 dialogMedalViewer.update(visits)
 if(n)$('#download').onclick=download
 }else{
 const i=Number(to),s=stations[i],times=visits.filter(index=>index===i).length
 skin(dialog,{bg:posterBackgrounds[i]||s.bg,ink:s.ink})
 content.innerHTML='<div class="split"><div class="bigArt'+(i===7?' animate':'')+'">'+detailArt(i)+'</div><div><div class="where">STATION '+num(i)+'　/　'+s.place+'</div>'+label(i)+'<h3>'+s.quote+'</h3><p>'+s.task+'　·　'+s.body+'</p><div class="actions"><button id="stamp" class="btn black">'+(times?'再次完成，盖章！':'我已在现场完成，盖章！')+'</button>'+(times?'<button data-go="medal">查看奖牌</button><button id="undo">撤销本站最近一次</button>':'')+'</div>'+(times?'<p>本站已打卡 '+times+' 次</p>'+trackLink:'')+record+'</div></div>'
 playDetail(i)
 if(times) $('#undo').onclick=()=>{visits.splice(visits.lastIndexOf(i),1);save();openPage(to)}
 $('#stamp').onclick=()=>{visits.push(i);save(i);openPage(to);showStamp(i);$('#stamp').focus({preventScroll:true})}
 }
 dialog.scrollTop=0;$('#return').focus({preventScroll:true})
}
dialog.onclose=()=>{
 if(dialogMedalViewer){dialogMedalViewer.dispose();dialogMedalViewer=null}
 content.innerHTML='';lock()
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)openPage(b.dataset.go)})
function download(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),img=new Image(),order=visits.slice()
 canvas.width=1280;canvas.height=1536
 img.onload=()=>{
 ctx.fillStyle='#ca4385';ctx.fillRect(0,0,1280,1536)
 ctx.strokeStyle='#fffaf1';ctx.lineWidth=3;ctx.strokeRect(35,35,1210,1466)
 ctx.drawImage(img,90,160,1100,1100)
 ctx.textAlign='center';ctx.fillStyle='#fffaf1';ctx.font='900 75px "Microsoft YaHei",sans-serif';ctx.fillText('脆皮青年的宝藏地图',640,139)
 ctx.font='bold 40px "Microsoft YaHei",sans-serif';ctx.fillText('成都  ·  此地 CyPARK      '+order.length+' 次打卡',640,1433)
 ctx.fillStyle='#f9ed28';ctx.font='italic 900 54px Arial';ctx.fillText(order.map(num).join(' → '),640,1322,1110)
 const a=document.createElement('a');a.download='脆皮青年的宝藏地图-'+order.length+'次打卡.png';a.href=canvas.toDataURL();a.click()
 }
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(medal(order).replace('<svg ','<svg width="1100" height="1100" '))
}
