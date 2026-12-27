let quick=false,motionBound=false
const music=new Audio('boost.mp3')
music.loop=true;music.volume=.32
const toggle=$('music')
function syncMusic(){toggle.setAttribute('aria-pressed',String(!music.paused))}
music.onplay=music.onpause=syncMusic
function playMusic(){music.play().catch(syncMusic)}
toggle.onclick=()=>music.paused?playMusic():music.pause()
document.addEventListener('fullscreenchange',()=>$('fs').setAttribute('aria-pressed',String(!!document.fullscreenElement)))
if(mode==='home')document.addEventListener('click',e=>{if(!toggle.contains(e.target))playMusic()},{once:true})
const goodies=['水','毛巾','飯糰','石頭'],points=[10,20,30,-20]
const clamp=x=>Math.min(.94,Math.max(.06,x))
function packet(p,data){if(p.c?.open)p.c.send({...data,round})}
function item(c,k,x,y,z,angle=0){
 c.save();c.translate(x,y);c.scale(z,z);c.rotate(angle);c.lineJoin='round'
 const shape=(d,f,l=ink,w=3)=>path(c,d,f,l,w)
 if(k===0){
 shape('M-9 -24L9 -24 9 -15 Q18 -10 16 0L16 25Q16 30 11 30H-11Q-16 30 -16 24V-3Q-16 -10 -9 -15Z',blue)
 shape('M-11 -30H11V-21H-11Z',red)
 shape('M-16 -4H16V19H-16Z','#fff')
 shape('M0 -2Q-14 15 0 16Q14 15 0 -2',blue,null)
 }else if(k===1){
 shape('M-20 -20Q-20 -26 -10 -26H17Q24 -26 24 -19V16H-12Z',sun)
 shape('M-20 -19Q-18 -27 -11 -26Q-6 -25 -7 -17V25H-26Z',blue)
 shape('M-12 -26Q-4 -26 -5 -17V25H17V-18Q17 -26 23 -24Z',red)
 shape('M-4 8L16 8M-5 15L16 15',null,sun,4)
 shape('M-19 25v6M-10 25v6M0 25v6M9 25v6',null,sun)
 }else if(k===2){
 shape('M-28 10L-9 -21Q0 -33 10 -20L28 10Q34 24 19 25H-20Q-35 23 -28 10Z','#fff')
 shape('M-10 4H10V25H-10Z',ink)
 shape('M-13 -2l2 -4M10 -7l2 3M-1 -16l3 2',null,red,3)
 }else{
 shape('M-32 5L-21 -19 1 -28 23 -17 32 8 20 24 -19 24Z',ink,'#fff',3)
 shape('M-29 4L-19 -17 1 -25 17 -17 -6 -13Z',blue,null)
 shape('M-10 -7L11 13M10 -7L-10 13',null,red,7)
 }
 c.restore()
}
function poster(n,phone=false){
 const run=n===1
 mode='intro'
 app.innerHTML='<section class=intro><small>UNIT 0'+n+'　/　NYE 27</small><h2>'+(run?'TRACK <em>EVENTS</em>':'REST <em>&amp;</em> REFUEL')+'</h2><canvas id=strip width=660 height=205></canvas><p>'+(run?'先暖身 10 秒，再挑戰 100 m 和 5,000 m。<br>輕搖手機或連點衝刺，暖身不計排名。':'左右移動搶補給，限時 90 秒。<br>最後 20 秒補給雙倍！石頭固定扣 20 分，最低 0 分。')+'</p><button class=go id=ready>READY</button><div id=message></div><button class=link onclick="backHome()">返回首頁</button></section>'
 const c=$('strip').getContext('2d')
 for(let j=0;j<(run?3:4);j++){
 let x=run?120+210*j:85+163*j
 if(run)sprite(c,x,146,7,[0,1,3][j],j%2)
 else item(c,j,x,97,1.44,(j-1)*.19)
 c.font='900 26px system-ui';c.textAlign='center';c.fillStyle=sun;c.fillText(run?['WARM-UP','100 m','5,000 m'][j]:goodies[j]+(j===3?' −':' +')+Math.abs(points[j]),x,188)
 }
 for(let x of [22,222,431,625]){c.save();c.translate(x,x%3?57:117);path(c,'M-18 0L-5 -5 1 -24 6 -6 21 0 6 5 0 23 -5 4Z',x%2?red:blue);c.restore()}
 if(phone){
 $('ready').onclick=()=>{$('ready').disabled=true;$('ready').textContent='READY ✓';client.send({ready:n});msg('等待房主開始')}
 }else $('ready').onclick=run?begin:startSupply
}
function readyCount(){
 if(!demo&&mode==='intro')msg('已準備 '+players.filter(p=>p.ready&&!p.off).length+' / '+players.filter(p=>!p.off).length+'　房主按 READY 開始')
}
let unitNo=0
function intro(n){
 unitNo=n;poster(n)
 players.forEach((p,i)=>{p.ready=false;packet(p,{unit:'intro',n,slot:i+1})})
 readyCount()
}
let drops=[],nextDrop=0,lastFrame=0,dir=0,aim=.5,labels=[]
const duration=90,rushAt=70
// Shared travel clock keeps airborne items continuous across pace changes.
const pace=[ [0,2.6,.88], [20,2.15,.70], [50,1.8,.56], [70,1.42,.41] ]
function fallTime(t){
 let value=0
 for(let i=0;i<pace.length;i++){
  const [start,span]=pace[i]
  value+=Math.max(0,Math.min(t,pace[i+1]?.[0]??duration)-start)/span
 }
 return value
}
function startSupply(){
 mode='supply';round++;startAt=now()+3000;lastFrame=0;nextDrop=0;drops=[];captures=[]
 let prev=.5,untilRock=5
 const density=Math.min(1.25,.6+.1*players.length)
 for(let at=2.6,i=0;at<duration;i++){
  const x=.08+.84*((prev+.22+Math.random()*.56)%1)
  prev=(x-.08)/.84
  let k=[0,1,0,2,1,0,2][i%7]
  if(at>10&&--untilRock<=0){k=3;untilRock=6+Math.floor(Math.random()*4)}
  drops.push({at,k,x,span:1,tie:Math.random(),travel:fallTime(at)})
  at+=pace.filter(row=>at>=row[0]).pop()[2]/density
 }
 players.forEach((p,i)=>{
  const x=(i+.5)/players.length
  Object.assign(p,{x,target:x,score:0,flash:-5,slot:i+1,focus:null})
  packet(p,{unit:'start',x})
 })
 app.innerHTML='<div id=supply><div id=scores></div><div id=bar><small id=boostLabel>REST &amp; REFUEL</small><strong id=clock>READY</strong><span id=legend></span></div><canvas id=arena></canvas></div>'

 $('scores').style.setProperty('--count',players.length)
 labels=players.map(p=>{
  const card=document.createElement('div')
  card.className='stat';card.style.setProperty('--team',colors[p.team])
  card.innerHTML='<canvas width=96 height=96></canvas><div>P'+p.slot+' '+teams[p.team]+(demo&&!p.bot?' · YOU':'')+'<strong>0</strong></div>'
  sprite(card.firstChild.getContext('2d'),48,89,4.14,p.k,1)
  $('scores').append(card)
  return card.querySelector('strong')
 })
 if(demo){
  release();aim=players[0].x
  const cv=$('arena')
  function drag(e){let r=cv.getBoundingClientRect();aim=clamp((e.clientX-r.left)/r.width);steer()}
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag(e)}
  cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId))drag(e)}
 }
}
function arrows(){return '<div id=controls><button id=lt aria-label="向左"></button><button id=rt aria-label="向右"></button></div>'}
function steer(){
 if(mode==='pad'&&client?.open)client.send({move:round,x:aim})
 else if(mode==='supply'&&demo)players[0].target=aim
}
let hold=0
function release(){dir=0;clearInterval(hold)}
function press(d){
 release();dir=d;aim=clamp(aim+d*.036);steer()
 hold=setInterval(()=>{const x=clamp(aim+dir*.026);if(x!==aim){aim=x;steer()}},40)
}
function controls(initial){
 release();aim=initial
 for(const [id,d] of [['lt',-1],['rt',1]]){
  const el=$(id)
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);press(d)}
  el.onpointerup=el.onlostpointercapture=el.onpointercancel=()=>{if(dir===d)release()}
  el.onclick=e=>{if(e.detail===0){press(d);release()}}
 }
}
addEventListener('keydown',e=>{
 if((mode==='supply'&&demo||mode==='pad')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(!e.repeat)press(e.key==='ArrowLeft'?-1:1)}
})
addEventListener('keyup',e=>{if(e.key.startsWith('Arrow'))release()})
addEventListener('blur',release)
document.addEventListener('visibilitychange',release)
function phoneUnit(d){
 stage='';round=d.round;release()
 if(d.unit==='intro'){poster(d.n,true);if(d.n===2)msg(teams[team]+' · P'+Number(d.slot))}
 if(d.unit==='start'){
  mode='pad';app.innerHTML='<div id=pad>'+arrows()+'</div>';controls(d.x)
 }
 if(d.unit==='end'){mode='result';showFinal(d.data,Number(d.score))}
}
function updateSupply(){
 const time=now(),dt=Math.min(duration,(time-startAt)/1000),delta=Math.min(.12,(time-lastFrame)/1000)
 lastFrame=time
 const sec=Math.ceil(duration-dt)
 $('clock').textContent=dt<0?'READY':Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
 const rush=dt>=rushAt
 if(!$('legend').textContent||rush!==$('clock').classList.contains('rush')){
  $('clock').classList.toggle('rush',rush)
  $('boostLabel').classList.toggle('double',rush)
  $('boostLabel').textContent=rush?'DOUBLE POINTS ×2':'REST & REFUEL'
  $('legend').textContent=(rush?'水 +20　毛巾 +40　飯糰 +60':'水 +10　毛巾 +20　飯糰 +30')+'　石頭 −20'
 }
 const active=players.filter(p=>!p.off)
 for(const p of active){
  if(p.bot){
   if(!p.focus||p.focus.at<dt){
    p.focus=drops.slice(nextDrop,nextDrop+5).find(a=>a.k!==3&&a.at>dt&&a.at-dt<1.5&&Math.abs(a.x-p.x)<.32&&Math.abs(a.x-p.x)<(a.at-dt)*.39&&!active.some(q=>q.bot&&q.focus===a))
    p.target=p.focus?p.focus.x+(Math.random()-.5)*.145:p.slot/(players.length+1)
   }
  }
  p.x+=Math.sign(p.target-p.x)*Math.min(delta*(p.bot?.4:.95),Math.abs(p.target-p.x))
 }
 while(drops[nextDrop]?.at<=dt){
  const a=drops[nextDrop++]
  const near=Math.min(...active.map(p=>Math.abs(p.x-a.x)))
  if(near>.061)continue
  const tied=active.filter(p=>Math.abs(p.x-a.x)<=near+.000001)
  const winner=tied[Math.floor(a.tie*tied.length)]
  winner.bonus=Math.max(-winner.score,points[a.k]*(a.at>=rushAt&&a.k!==3?2:1));winner.penalty=a.k===3;winner.score+=winner.bonus;winner.flash=a.at;captures.push([winner.team,winner.bonus])
 }
 if(dt>=duration){release();finishSupply();return}
 paintArena(dt)
}
function paintArena(dt){
 const cv=$('arena'),w=cv.clientWidth,h=cv.clientHeight
 if(w<1||h<1)return
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const c=cv.getContext('2d'),s=Math.min(w/760,h/390,1.8),base=h-137*s
 c.clearRect(0,0,w,h)
 for(let j=0;j<35;j++){
  const x=(j*137%101)/101*w,y=((j*89+dt*8)%h+h)%h
  c.fillStyle=j%3?blue:red;c.fillRect(x,y,3,3)
  if(j%5===1){c.fillRect(x-4,y,11,2);c.fillRect(x,y-4,2,11)}
 }
 for(let j=0;j<3;j++)path(c,'M-5 '+(h-(33-11*j)*s)+' q'+w*.25+' '+(-20*s)+' '+w*.5+' 0 t'+(w*.55)+' 0',null,[blue,red,sun][j],s*9)
 for(let j=nextDrop;j<drops.length;j++){
  const a=drops[j];if(a.travel-fallTime(dt)>a.span)break
  item(c,a.k,a.x*w,(base+30*s)*(1-(a.travel-fallTime(dt))/a.span)-30*s,.792*s,Math.sin(dt*4+a.at)*.27)
 }
 // Spread labels when players cross while keeping each basket at its true position.
 const slots=[]
 players.forEach((p,i)=>{
  labels[i].textContent=p.off?'離線':p.score+' PTS'
  if(p.off)return
  const cx=w*p.x,col=colors[p.team],bw=w*.052
  let level=0
  while(slots.some(a=>a.level===level&&Math.abs(a.x-cx)<Math.max(40,54*s)))level++
  slots.push({x:cx,level})
  c.save()
  const walk=Math.abs(p.target-p.x)>.002
  c.translate(cx,h-46*s);if(p.target<p.x)c.scale(-1,1)
  sprite(c,0,0,4.32*s,p.k,walk?Math.floor(dt*8)%2:1)
  c.restore()
  path(c,'M'+(cx-bw)+' '+base+'h'+bw*2+'l'+(-bw*.22)+' '+(16*s)+'h'+(-bw*1.56)+'Z',col,ink,2)
  const y=base+13*s-level*Math.max(17,24*s)
  c.textAlign='center';c.font='900 '+Math.max(12,s*13)+'px Arial'
  if(level||s<.85){c.fillStyle=col;c.fillRect(cx-Math.max(16,19*s),y-Math.max(12,14*s),Math.max(32,38*s),Math.max(16,20*s))}
  c.fillStyle=ink;c.fillText('P'+p.slot,cx,y)
  const age=dt-p.flash
  if(age>=0&&age<.6){c.fillStyle=p.penalty?red:sun;c.font='900 '+Math.max(16,s*23)+'px Arial';c.fillText((p.bonus>0?'+':'')+p.bonus,cx,y-(26+age*65)*s)}
 })
 if(dt<0){c.fillStyle=sun;c.font='900 '+Math.min(w*.33,h*.34)+'px Arial';c.textAlign='center';c.fillText(Math.ceil(-dt),w/2,h*.49)}
}
let captures=[],raceRanks=[]
function finishSupply(){
 mode='result'
 const data={races:raceRanks,hits:captures,players:players.map(p=>[p.team,p.score])}
 players.forEach(p=>packet(p,{unit:'end',data,score:p.score}))
 showFinal(data)
}
function showFinal(data,personal){
 const host=personal===undefined,full=data.races.length===2
 const entries=data.players.map(([i,v])=>[Number(i),Number(v)])
 const totals=teams.map((_,i)=>entries.reduce((n,[k,v])=>n+(i===k?v:0),0))
 const played=teams.map((_,i)=>entries.some(([k])=>k===i))
 const ranks=totals.map(v=>1+totals.filter(x=>x>v).length)
 const awards=[...data.races.map(r=>teams.map((_,i)=>{const row=r.find(a=>a.i===i);return row?5-row.rank:0})),ranks.map((r,i)=>played[i]&&totals[i]>0?5-r:0)]
 const hits=data.hits
 app.innerHTML='<section class=final><small>NYE 27　★　RESULTS</small><h2 id=heading></h2><div id=phase></div><div id=ladder></div><p id=detail></p><p id=personal></p>'+(host?(demo?'':'<button class=go id=reset disabled>回到房間</button>'):'<p>等待房主開場</p>')+'<button class=link onclick="backHome()">返回首頁</button></section>'
 const board=$('ladder')
 const bars=teams.map((name,i)=>{
  const row=document.createElement('div')
  row.className='rankline';row.style.setProperty('--col',colors[i])
  row.style.transform='translateY('+100*i+'%)'
  row.innerHTML='<b></b><span>'+name+'</span><i></i><strong></strong>'
  board.append(row);return row
 })
 let serial=0
 function render(values,scale){
  const order=[0,1,2,3].sort((a,b)=>Number(played[b])-Number(played[a])||values[b]-values[a])
  order.forEach((i,j)=>{
   const row=bars[i]
   row.style.transform='translateY('+j*100+'%)'
   row.children[0].textContent=played[i]?'#'+(1+values.filter((v,k)=>played[k]&&v>values[i]).length):'—'
   row.children[2].style.transform='scaleX('+Math.min(1,values[i]/scale)+')'
   row.children[3].textContent=played[i]?values[i]:'未參賽'
  })
 }
 function play(all,auto=false){
  const token=++serial,started=now()

  $('heading').textContent=all?'FINAL STANDINGS':'REST & REFUEL'
  $('detail').textContent=all?'各場依名次得 4、3、2、1 分，暖身不計。補給零分不加分。':'全隊補給分數加總，同分並列'
  $('personal').textContent=''
  function animate(){
   if(!board.isConnected||token!==serial)return
   const t=Math.max(0,now()-started-300),values=[0,0,0,0]
   const done=t>=(all?5400:5500)
   if(all){
    const k=Math.min(2,Math.floor(t/1800))
    for(let j=0;j<=k;j++)values.forEach((v,i)=>values[i]+=Math.floor(awards[j][i]*Math.min(1,(t-j*1800)/1050)))
    $('phase').textContent=done?'四隊總積分':['01　100 m 競速','02　5,000 m 長跑','03　補給賽'][k]
    render(values,12)
   }else{
    const count=Math.floor(Math.min(1,t/5500)*hits.length)
    for(let j=0;j<count;j++)values[hits[j][0]]+=hits[j][1]
    $('phase').textContent=done?'補給賽總分':'補給計分中　'+count+' / '+hits.length
    render(done?totals:values,Math.max(1,...totals))
   }
   if(!done){requestAnimationFrame(animate);return}
   $('personal').textContent=all?teams.filter((_,i)=>played[i]&&values[i]===Math.max(...values)).join('、')+'　★ 第一名':host?entries.map((a,j)=>'P'+(j+1)+' · '+a[1]).join('　'):'個人 '+personal+' 分'
   if(full&&auto&&!all)setTimeout(()=>{if(board.isConnected&&serial===token)play(true)},1800)
   if(host&&!demo&&(all||!full))$('reset').disabled=false
  }
  animate()
 }
 if(host&&!demo)$('reset').onclick=resetGame
 play(false,true)
}
