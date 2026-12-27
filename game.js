const $=id=>document.getElementById(id), room=location.hash.slice(1), now=()=>performance.now()
let mode='home',players=[],peer,client,demo=false,startAt,round=0,avatar=0,last=0,prev,stage='',id=crypto.getRandomValues(new Uint32Array(3)).join('-')
fs.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
function panel(html){app.innerHTML='<section class=panel>'+html+'<div id=message></div><button class=link onclick="backHome()">返回首頁</button></section>'}
function msg(s){if($('message'))$('message').textContent=s}
function home(){app.innerHTML='<div id=home><small>MINI-GAME CONTEST</small><h1 aria-label="NYE 27"><svg viewBox="0 0 1000 260" preserveAspectRatio="none" aria-hidden="true"><defs><path id="nye" d="M8 243L20 13 92 7 128 132 127 3 193 8 177 246 103 241 71 114 73 238Z M200 10L279 4 305 100 340 6 412 12 339 166 341 243 254 245 260 157Z M417 4L580 13 574 77 493 68 492 100 558 98 556 150 490 151 491 180 578 174 582 241 410 245Z"/><path id="num" d="M610 95Q611 -5 715 5C828 10 825 124 711 178L799 174 796 244 604 240 610 184C639 155 739 98 718 71Q696 50 686 104Z M811 12L986 4 983 71Q926 153 924 246L828 241Q843 151 907 75L810 86Z"/></defs><g fill="var(--blue)" transform="translate(-7 13)"><use href="#nye"/><use href="#num"/></g><use href="#nye" fill="var(--sun)"/><use href="#num" fill="var(--red)"/><path fill="var(--blue)" d="M39 27L50 60 74 43 57 71 81 83 52 81 44 111 39 81 22 89 35 68 23 52 41 58Z"/><path fill="var(--sun)" d="M945 11L950 34 974 32 952 45 956 64 941 49 921 60 933 40 918 24 940 30Z"/></svg></h1><button class=go onclick="host()">enter</button><button class=link onclick="select(true)">單機試跑 →</button><button class=link onclick="quick=true;select(true)">補給試玩 →</button></div>'}
function network(hosting){
 peer=new Peer(hosting?'nye27-'+id:undefined,{config:{iceServers:[{urls:'stun:stun.l.google.com:19302'}]}})
 peer.on('error',()=>msg('連線失敗，請確認網路及房間是否開啟，再重新整理。'))
 peer.on('disconnected',()=>{if(!peer.destroyed)peer.reconnect()})
}
function host(){
 if(location.protocol==='file:'){panel('<h3>多人模式需要 HTTPS 網址</h3><p>請先部署到 GitHub Pages。離線可返回首頁選單機試跑。</p>');return}
 mode='lobby';panel('<h3>正在連線…</h3><p>使用 PeerJS 配對與 Google STUN 連線</p>')
 network(true)
 peer.on('open',()=>{
 if($('names')||mode!=='lobby')return
 showRoom()
 })
 peer.on('connection',c=>{
 let p
 c.on('data',d=>{
 if(!p&&d?.join===true&&teams[d.team]&&Number.isInteger(d.team)){
 if(mode!=='lobby'||players.length>=8)return c.send({error:'已開賽或滿 8 人，請下一輪再加入。'})
 p={team:d.team,k:[0,1,2,3].includes(d.k)?d.k:0,c};players.push(p);lobby()
 }else if(p&&d?.step===round)step(p)
 else if(p&&mode==="intro"&&d?.ready===unitNo){p.ready=true;readyCount()}
 else if(p&&mode==='supply'&&d?.move===round&&Number.isFinite(d.x))p.target=clamp(d.x)
 })
 c.on('close',()=>{if(p){p.off=true;if(mode==='lobby')lobby()}})
 })
}
function backHome(){location.hash='';location.reload()}
const teams=['紅隊','白隊','黃隊','藍隊'],colors=[red,'#fff',sun,blue]
const events=[
 {title:'暖身賽',sec:10},
 {title:'100 m 競速賽',sec:20,length:100,goal:80},
 {title:'5,000 m 長跑',sec:180,length:5000,goal:450}
]
let eventIndex=0,race=events[0],team=-1,results=[],tick=-1
const badge=i=>'<b style="--team:'+colors[i]+'">'+teams[i]+'</b>'
function select(local=false){
 demo=local;mode='select'
 panel('<small>PLAYER SELECT</small><h3>選擇隊伍</h3><div class=teams>'+teams.map((v,i)=>'<button class=color aria-pressed=false style="--team:'+colors[i]+'">'+v+'</button>').join('')+'</div><h3>選擇角色</h3><div class=icons>'+[0,1,2,3].map(i=>'<button class=choice aria-label="角色 '+(i+1)+'" aria-pressed="'+(!i)+'"><canvas width=160 height=160></canvas></button>').join('')+'</div><button class=go id=join disabled>'+(demo?'進入單元':'加入比賽')+'</button><p>'+(demo?'單機試跑 · 其他三隊由電腦操作':'加入後請允許動作感測，或使用點按。<br>使用 PeerJS 與 Google STUN 配對。')+'</p>')
 const choose=(selector,callback)=>{
 const buttons=document.querySelectorAll(selector)
 buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(a=>a.setAttribute('aria-pressed',a===b));callback(i)})
 }
 choose('.color',i=>{team=i;$('join').disabled=false})
 choose('.choice',i=>avatar=i)
 document.querySelectorAll('.choice canvas').forEach((v,i)=>sprite(v.getContext('2d'),80,144,8,i,1))
 $('join').onclick=async()=>{
 if(demo){players=[{team,k:avatar},...teams.flatMap((_,i)=>i===team?[]:[{team:i,k:(avatar+1+i-(i>team?1:0))%4,bot:true}])];intro(quick?2:1);return}
 document.querySelectorAll('.choice,.color,#join').forEach(b=>b.disabled=true)
 try{await window.DeviceMotionEvent?.requestPermission?.()}catch{}
 msg('連線中…');network(false)
 peer.once('open',()=>{
 client=peer.connect('nye27-'+room,{reliable:true})
 client.on('open',()=>client.send({join:true,team,k:avatar}))
 client.on('close',()=>{stage='';msg('房間已斷線，請重新掃碼')})
 client.on('data',d=>{
 if(d.error){msg(d.error);peer.destroy();return}
 if(d.unit){phoneUnit(d);return}
 mode='controller'
 if(!$('tap')){
 panel(badge(team)+'<p id=meters></p><h3 id=status></h3><button disabled id=tap>點按衝刺</button><p>握牢手機，輕輕來回搖晃<br>也可以連點按鈕</p>')
 $('tap').onclick=pulse
 if(!motionBound)window.addEventListener('devicemotion',e=>{
 let a=e.accelerationIncludingGravity
 if(!a)return
 if(prev&&Math.hypot(a.x-prev.x,a.y-prev.y,a.z-prev.z)>6)pulse()
 prev=a
 })
 motionBound=true
 }
 round=d.round;stage=d.state;$('status').textContent=stage;$('meters').textContent=d.info;$('tap').disabled=!running()
 })
 })
 }
}
function running(){return stage==='搖晃衝刺！'}
function pulse(){if(client?.open&&running()&&now()-last>130){last=now();client.send({step:round})}}
function showRoom(){
 let q=qrcode(0,'M');q.addData(location.href.split('#')[0]+'#'+id);q.make()
 panel('<h3>掃碼加入比賽</h3>'+q.createSvgTag(6,24).replace('white',sun).replace('black',ink)+'<div id=names></div><button class=go id=begin onclick="intro(1)">進入第一單元</button>');lobby()
}
function lobby(){
 players=players.filter(p=>!p.off)
 $('names').innerHTML=teams.map((_,i)=>badge(i)+' '+players.filter(p=>p.team===i).length).join('　')+'<br>'+players.length+' / 8'
 $('begin').disabled=!players.length
 players.forEach(p=>send(p,'等待房主開始'))
}
function distance(p){return race.length?+(race.length*p.steps/race.goal).toFixed(2):p.steps}
function send(p,state){
 if(p.c?.open)p.c.send({state,round,info:race.title+' · '+(race.length?distance(p)+' m':p.steps+' 次')+(mode==='race'?' · '+Math.max(0,Math.ceil(race.sec-(now()-startAt)/1000))+' 秒':'')})
}
function begin(){
 round++;race=events[eventIndex];mode='race';tick=-1;startAt=now()+3000
 players.forEach(p=>Object.assign(p,{steps:0,last:0,finish:0,velocity:0,scroll:0,frame:0,interval:0}))
 app.innerHTML='<div id=hud><small>'+race.title+'</small><div id=count></div>'+(demo?'<button class=go id=run>連按空白鍵或點此跑步</button>':'')+'</div>'
 if(eventIndex===2)$('hud').classList.add('long')
 if(demo)$('run').onclick=()=>step(players[0])
}
onkeydown=e=>{if(demo&&mode==='race'&&e.code==='Space'){e.preventDefault();if(!e.repeat)step(players[0])}}
function step(p){
 const t=now()
 if(mode!=='race'||t<startAt||t>=startAt+race.sec*1000||p.finish||t-p.last<105)return
 p.interval=p.last?t-p.last:300;p.last=t;p.steps++
 if(p.steps===race.goal)p.finish=Math.round(t-startAt)
 send(p,p.finish?'已完賽，等候隊友':'搖晃衝刺！')
}
function scores(){
 const rows=[]
 teams.forEach((_,i)=>{
 const group=players.filter(p=>p.team===i)
 if(!group.length)return
 const avg=fn=>group.reduce((sum,p)=>sum+fn(p),0)/group.length
 rows.push({i,m:+(avg(p=>p.steps)*race.length/race.goal).toFixed(2),time:Math.round(avg(p=>p.finish||race.sec*1000))})
 })
 rows.sort((a,b)=>b.m-a.m||a.time-b.time)
 rows.forEach((r,i)=>{let prev=rows[i-1];r.rank=prev&&r.m===prev.m&&r.time===prev.time?prev.rank:i+1})
 return rows
}
function finish(){
 mode='result'
 let rows=eventIndex?scores():[]
 if(eventIndex)raceRanks[eventIndex-1]=rows.map(({i,rank})=>({i,rank}))
 if(eventIndex)results.push('<h3>'+race.title+'</h3>'+rows.map(r=>'<div class=row><strong>#'+r.rank+'</strong>'+badge(r.i)+'<span>'+r.m+' m</span><span>'+(r.time/1000).toFixed(2)+' 秒</span></div>').join(''))
 players.forEach(p=>send(p,eventIndex?teams[p.team]+' 第 '+rows.find(r=>r.i===p.team).rank+' 名':'暖身完成，不計排名'))
 const next=events[eventIndex+1]
 panel('<small>NYE 27</small>'+(eventIndex?results.join('')+'<p>依人均距離排名，同距離比平均用時</p>':'<h3>暖身完成！</h3><p>本場不計排名，休息一下再出發。</p>')+'<button class=go id=again>'+(next?'開始 '+next.title:'第二單元 →')+'</button>')
 $('again').onclick=()=>{
 if(next){eventIndex++;begin();return}
 intro(2)
 }
}
function resetGame(){
 eventIndex=0;race=events[0];results=[];raceRanks=[]
 players.forEach(p=>p.steps=0)
 if(demo){team=-1;avatar=0;select(true)}else{mode='lobby';showRoom()}
}
function draw(t){
 g.clearRect(0,0,W,H)
 if(mode==='home'){
 let s=Math.min(W/80,H/90)
 ;[0,1].forEach(k=>sprite(g,W*(.215+.57*k),H*(.85+.05*k),s,k,Math.floor(t/190+k)%2))
 }
 if(mode==='supply')updateSupply()
 if(mode==='race'){
 const dt=now()-startAt,sec=Math.ceil(-dt/1000),left=Math.max(0,Math.ceil(race.sec-dt/1000))
 const ended=dt>=race.sec*1000||players.every(p=>p.finish||p.off)
 const effects=[]
 if(ended&&!players.some(p=>p.finish&&dt-p.finish<1250)){finish();requestAnimationFrame(draw);return}
 if(tick!==left){
 tick=left
 $('count').textContent=ended?'FINISH':dt<0?sec:Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
 players.forEach(p=>send(p,ended?'比賽結束':dt<0?String(sec):p.finish?'已完賽，等候隊友':'搖晃衝刺！'))
 }
 const top=Math.floor(H*.34),h=Math.floor((H-top)/players.length)
 if(eventIndex===2)forestRun(Math.max(0,dt)/1000,top)
 players.forEach((p,i)=>{
 if(p.bot&&dt>=0&&now()-p.last> (eventIndex===2?365:205)+i*26)step(p)
 const y=top+i*h,color=colors[p.team],u=Math.min(h, W*.22,220)
 const progress=race.goal?p.steps/race.goal:Math.min(.99,p.steps/78)
 const start=W*.21,end=W*.92,span=end-start
 const road=x=>y+h*.5+u*(.175+.076*Math.sin((x-start)/span*9.42+.4)+.022*Math.sin((x-start)/span*16))
 const x=start+span*progress,base=road(x),s=Math.min(u/29,W/150)
 const elapsed=Math.max(0,t-(p.frame||t))/1000
 p.frame=t
 const effort=p.last&&!p.finish&&!p.off?Math.min(1,260/(p.interval||300))*Math.max(0,Math.min(1,(640-(now()-p.last))/290)):0
 p.velocity+=(effort-p.velocity)*(1-Math.exp(-elapsed*12))
 const v=p.velocity
 p.scroll+=elapsed*v
 const lane=color
 g.save()
 rect(g,0,y,W,h,ink)
 g.lineCap='butt'
 function band(offset,width,fill){
 g.beginPath()
 for(let j=0;j<=100;j++){
 const xx=W*(.155+.85*j/100)
 g.lineTo(xx,road(xx)+offset*u)
 }
 g.lineWidth=u*width;g.strokeStyle=fill;g.stroke()
 }
 band(.015,.345,lane)
 band(.14,.045,ink)
 band(.201,.056,[sun,blue,red,sun][p.team])
 g.setLineDash([u*.28,u*.45]);g.lineDashOffset=p.scroll*u*3.6
 band(.057,.024,ink)
 g.setLineDash([])
 const size=u*.34/6
 for(let j=0;j<6;j++)for(let k=0;k<3;k++){
 g.fillStyle=(j+k)%2?ink:sun
 g.fillRect(end+k*size,road(end)-u*.156+j*size,size+.4,size+.4)
 }
 g.font='bold '+Math.min(22,h*.29,W*.031)+'px system-ui'
 g.fillStyle=color;g.fillText(teams[p.team]+' '+(p.bot?'CPU':i+1),W*.015,y+h*.47,W*.13)
 g.fillStyle=sun;g.fillText(p.off?'已斷線':distance(p)+(race.length?' m':' 次'),W*.015,y+h*.47+Math.min(29,h*.32),W*.13)
 g.beginPath();g.rect(W*.155,y,W,h);g.clip()
 if(v>.06){
 g.lineCap='round'
 for(let j=0;j<5;j++){
 const f=(p.scroll*3+j*.37)%1
 const a=x-s*(4+f*10),b=base-s*(2+j*2.6)
 g.strokeStyle=[sun,blue,red,lane,sun][j]
 g.lineWidth=s*(.24+.52*(1-f))*v
 g.beginPath();g.moveTo(a,b);g.lineTo(a-s*v*(4+10*(j%2)),b+s*v);g.stroke()
 }
 for(let j=0;j<7;j++){
 const f=(p.scroll*2.8+j/7)%1
 g.fillStyle=[ink,sun,red][j%3];g.beginPath()
 g.arc(x-s*(3+13*f),base-s*(.3+(j%4+1)*Math.sin(f*Math.PI)),s*(1-f)*v*1.45,0,Math.PI*2);g.fill()
 }
 }
 g.fillStyle=ink;g.beginPath();g.ellipse(x,base,s*8,s*1.2,0,0,Math.PI*2);g.fill()
 if(p.finish)effects.push([end,road(end),Math.min(u,W*.096),(dt-p.finish)/1250,i,color])
 const phase=p.scroll*23
 g.translate(x,base-Math.abs(Math.sin(phase))*s*1.7*v)
 g.rotate(.095*v)
 sprite(g,0,0,s,p.k,v>.1?Math.floor(phase/Math.PI)%2:0)
 g.restore()
 })
 for(const effect of effects)popper(...effect)
 }
 requestAnimationFrame(draw)
}
if(/^\d+-\d+-\d+$/.test(room))select();else home()
requestAnimationFrame(draw)
