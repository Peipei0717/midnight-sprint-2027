const $=id=>document.getElementById(id), room=location.hash.slice(1), now=()=>performance.now()
let mode='home',players=[],peer,client,demo=false,startAt,round=0,avatar=0,last=0,prev,stage='',id=crypto.getRandomValues(new Uint32Array(3)).join('-')
fs.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
function panel(html){app.innerHTML='<section class=panel>'+html+'<div id=message></div><button class=link onclick="location.replace(location.pathname);location.reload()">返回首頁</button></section>'}
function msg(s){if($('message'))$('message').textContent=s}
function home(){app.innerHTML='<div id=home><small>★ 100M SHAKE RACE ★</small><h1>2027</h1><h2>跨年趴踢</h2><button class=go onclick="host()">▶　建立房間</button><button class=link onclick="practice()">單機試跑　→</button></div>'}
function network(hosting){
 peer=new Peer(hosting?'nye27-'+id:undefined,{config:{iceServers:[{urls:'stun:stun.l.google.com:19302'}]}})
 peer.on('error',()=>msg('連線失敗，請確認網路及房間是否開啟，再重新整理。'))
 peer.on('disconnected',()=>{if(!peer.destroyed)peer.reconnect()})
}
function host(){
 if(location.protocol==='file:'){panel('<h3>多人模式需要 HTTPS 網址</h3><p>請先部署到 GitHub Pages。離線可返回首頁選單機試跑。</p>');return}
 mode='lobby';panel('<h3>正在建立房間…</h3><p>使用 PeerJS 配對與 Google STUN 連線</p>')
 network(true)
 peer.on('open',()=>{
 if($('names')||mode!=='lobby')return
 showRoom()
 })
 peer.on('connection',c=>{
 let p
 c.on('data',d=>{
 if(!p&&d?.join&&typeof d.join==='string'){
 let name=d.join.trim().slice(0,10)
 if(!name||mode!=='lobby'||players.length>=8||players.some(a=>a.name===name))return c.send({error:'比賽中、房間已滿或暱稱重複，請稍後重新整理或換個暱稱。'})
 p={name,k:+!!d.k,c};players.push(p);lobby()
 }else if(p&&d?.step===round)step(p)
 })
 c.on('close',()=>{if(p){p.off=true;if(mode==='lobby')lobby()}})
 })
}
function lobby(){
 players=players.filter(p=>!p.off)
 $('names').textContent=players.length+' / 8　'+(players.map(p=>p.name).join('、')||'等待玩家加入')
 $('begin').disabled=!players.length
 players.forEach(p=>send(p,'等待房主開始'))
}
function send(p,state){if(p.c?.open)p.c.send({state,m:p.m||0,round})}
function practice(){demo=true;players=[{name:'YOU',k:0},{name:'CPU',k:1}];begin()}
function begin(){
 round++;mode='race';stage='';startAt=now()+3000
 players.forEach(p=>Object.assign(p,{m:0,finish:0,last:0}))
 app.innerHTML='<div id=hud><small>100M • MIDNIGHT SPRINT</small><div id=count></div>'+(demo?'<button class=go id=run>連按空白鍵或點此跑步</button>':'')+'</div>'
 if(demo)$('run').onclick=()=>step(players[0])
}
onkeydown=e=>{if(demo&&mode==='race'&&e.code==='Space'){e.preventDefault();if(!e.repeat)step(players[0])}}
function step(p){
 let t=now()
 if(mode!=='race'||t<startAt||p.finish||t-p.last<105)return
 p.last=t;p.m+=2
 if(p.m===100)p.finish=t-startAt
 send(p,p.finish?'完成！等候排名':'搖晃衝刺！')
}
function finish(){
 mode='result';players.sort((a,b)=>b.m-a.m||a.finish-b.finish)
 panel('<small>★ FINISH ★</small><h3>2027 完賽排名</h3><ol></ol><button class=go id=again>'+(demo?'再跑一次':'回到房間')+'</button>')
 players.forEach((p,i)=>{let li=document.createElement('li');li.textContent=p.name+'　'+(p.finish?(p.finish/1000).toFixed(2)+' 秒':p.m+' m • 未完賽');document.querySelector('ol').append(li);send(p,p.finish?'第 '+(i+1)+' 名！':'時間到')})
 $('again').onclick=()=>{if(demo)return begin();mode='lobby';players.forEach(p=>p.m=0);showRoom()}
}
function showRoom(){
 let q=qrcode(0,'M');q.addData(location.href.split('#')[0]+'#'+id);q.make()
 panel('<h3>掃碼加入比賽</h3>'+q.createImgTag(6,24)+'<div id=names></div><button class=go id=begin onclick="begin()">開始比賽</button>');lobby()
}
function draw(t){
 g.clearRect(0,0,W,H)
 if(mode==='home'){
 let s=Math.max(1,Math.floor(Math.min(W/58,H/70)))
 ;[0,1].forEach(k=>sprite(g,W*(.27+.38*k),H*(.83+.1*k),s,k,Math.floor(t/190+k)%2))
 }
 if(mode==='race'){
 let dt=t-startAt,n=players.length,h=Math.floor(H*.6/n),top=Math.floor(H*.34)
 let label=dt<0?String(Math.min(3,Math.ceil(-dt/1000))):dt<800?'GO!':(dt/1000).toFixed(1)+'s'
 $('count').textContent=label
 if(dt<0||stage!=='跑！'){let a=dt<0?label:'跑！';if(a!==stage){stage=a;players.forEach(p=>send(p,a))}}
 if(demo&&dt>0&&t-players[1].last>270)step(players[1])
 players.forEach((p,i)=>{
 let y=top+i*h,s=Math.max(1,Math.floor(Math.min(h/18,W/100,5)))
 rect(g,0,y,W,h,i%2?'#321956':'#482069')
 rect(g,0,y,W,1,'#f791df')
 for(let j=0;j<5;j++)rect(g,W*(.18+.18*j),y,1,h,'#ffffff55')
 for(let b=0;b<h;b+=4)rect(g,W*.9+(b%8?0:4),y+b,4,4,'white')
 g.fillStyle='#fff';g.font='bold '+Math.min(10,Math.floor(h*.48))+'px system-ui';g.fillText(p.name,3,y+h*.6,W*.135)
 sprite(g,W*(.18+.0072*p.m),y+h/2+s*8,s,p.k,p.m%4)
 })
 if(dt>=45000||players.every(p=>p.finish))finish()
 }
 requestAnimationFrame(draw)
}
function phone(){
 mode='phone'
 panel('<small>PLAYER SELECT</small><h3>選擇角色</h3><input id=nick maxlength=10 placeholder="輸入暱稱"><div><button class="choice on" aria-label="粉紅角色"><canvas width=80 height=80></canvas></button><button class=choice aria-label="青綠角色"><canvas width=80 height=80></canvas></button></div><button class=go id=join>加入比賽</button><p>加入後請允許動作感測。暱稱與角色會顯示在大螢幕。使用 PeerJS 與 Google STUN 配對，請用化名。</p>')
 let buttons=document.querySelectorAll('.choice')
 buttons.forEach((b,i)=>{sprite(b.firstChild.getContext('2d'),40,72,4,i,1);b.onclick=()=>{buttons[avatar].classList.remove('on');avatar=i;b.classList.add('on')}})
 $('join').onclick=async()=>{
 let name=$('nick').value.trim()
 if(!name)return msg('請輸入暱稱')
 $('join').disabled=true
 try{await window.DeviceMotionEvent?.requestPermission?.()}catch{}
 msg('連線中…');network(false)
 peer.once('open',()=>{
 client=peer.connect('nye27-'+room,{reliable:true})
 client.on('open',()=>client.send({join:name,k:avatar}))
 client.on('close',()=>{stage='';msg('房間已斷線，請重新掃碼')})
 client.on('data',d=>{
 if(d.error){msg(d.error);peer.destroy();$('join').disabled=false;return}
 if(!$('tap')){
 panel('<h3 id=status></h3><p id=meters></p><button disabled id=tap>點按衝刺</button><p>握牢手機，輕輕來回搖晃<br>也可以連點按鈕</p>')
 $('tap').onclick=pulse
 window.addEventListener('devicemotion',e=>{
 let a=e.accelerationIncludingGravity
 if(!a)return
 if(prev&&Math.hypot(a.x-prev.x,a.y-prev.y,a.z-prev.z)>6)pulse()
 prev=a
 })
 }
 round=d.round;stage=d.state;$('status').textContent=stage;$('meters').textContent=name+'　'+d.m+' / 100 m';$('tap').disabled=!running()
 })
 })
 }
}
function running(){return stage==='跑！'||stage==='搖晃衝刺！'}
function pulse(){if(client?.open&&running()&&now()-last>130){last=now();client.send({step:round})}}
if(/^\d+-\d+-\d+$/.test(room))phone();else home()
requestAnimationFrame(draw)
