const bg=sky.getContext('2d'),g=field.getContext('2d')
let W,H,Y
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
const [ink,sun,red,blue]=['ink','sun','red','blue'].map(k=>getComputedStyle(document.documentElement).getPropertyValue('--'+k))
function path(c,d,f,l,w=2){
 const p=new Path2D(d)
 if(f){c.fillStyle=f;c.fill(p)}
 if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke(p)}
}
function scenery(){
 W=sky.width=field.width=innerWidth;H=sky.height=field.height=innerHeight
 bg.save();bg.scale(W/1000,H/700)
 bg.lineCap='round'
 for(let [i,color] of [blue,red,sun].entries()){
 bg.save();bg.translate(0,i*34)
 path(bg,'M-60 510 C170 701 368 460 608 553 S932 628 1080 470',null,color,29)
 bg.restore()
 }
 path(bg,'M-10 358 Q105 270 70 345 C21 416 22 309 149 300 Q94 364 109 385 Q124 406 165 355',null,red,4)
 path(bg,'M862 437 C913 378 967 447 932 467 C895 488 897 393 1010 360',null,sun,4)
 for(let [x,y,r,color] of [[153,100,31,blue],[823,59,22,red],[95,448,22,sun],[931,333,26,blue],[398,435,14,red],[624,416,16,blue],[532,649,21,sun]]){
 bg.save();bg.translate(x,y);bg.scale(r/30,r/30)
 path(bg,'M-7 -36L3 -9 27 -26 11 -1 36 8 8 9 8 36 -4 10 -32 24 -13 3 -35 -9 -9 -6Z',color);bg.restore()
 }
 path(bg,'M303 472l47 -18M311 440l33 4M669 457l41 15M661 445l38 -7M657 430l27 -25',null,blue,5)
 bg.restore()
 let seed=12
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<W*H*.009;i++)rect(bg,random()*W,(.7+.3*random())*H,1+Math.floor(random()*3),1,ink)
}
onresize=scenery;scenery()
function sprite(c,x,y,s,k,t){
 c.save();c.translate(x,y);c.scale(s/10,s/10);c.lineCap='round';c.lineJoin='round'
 let coat=[red,sun,blue,sun][k],shoe=[sun,red,sun,red][k]
 const paint=(d,f,l=ink,w=5)=>path(c,d,f,l,w)
 const limb=(d,color)=>{paint(d,null,ink,22);paint(d,null,color,12)}
 if(t){
 limb('M-6 -60L-39 -21 -75 -45',coat)
 limb('M1 -61L43 -54 59 -17',coat)
 paint('M-77 -34Q-100 -40 -76 -72Q-62 -84 -64 -58L-65 -43Z',shoe)
 paint('M49 -21L69 -24Q72 -12 91 -16Q107 -9 91 -2L52 -2Z',shoe)
 }else{
 limb('M-5 -61L-4 -21 -44 -21',coat)
 limb('M1 -61L34 -47 9 -15',coat)
 paint('M-40 -10Q-63 -6 -55 -53Q-44 -63 -42 -37L-36 -30Z',shoe)
 paint('M0 -19L18 -23Q22 -10 42 -14Q56 -7 40 -2L3 -2Z',shoe)
 }
 limb('M14 -93Q50 -52 68 -101',shoe)
 paint('M-18 -94L29 -94 14 -52Q-12 -40 -34 -62Z',blue)
 paint('M-18 -80L16 -74',null,sun,6)
 limb('M-7 -92Q-47 -106 -56 -67',shoe)
 c.translate(3,t?-3:0)
 if(k===2){
 paint('M-24 -130C-51 -152 -10 -174 -5 -146L19 -145C42 -175 63 -140 42 -130C67 -69 -62 -74 -24 -130Z',blue)
 paint('M-32 -135L45 -143 48 -130 -33 -122Z',sun)
 paint('M5 -97C3 -117 46 -120 45 -102C43 -88 11 -86 5 -97Z',sun,ink,3)
 paint('M19 -108Q42 -112 31 -101Q23 -97 19 -108',ink)
 paint('M4 -119v5M36 -122v5',null,ink,6)
 }else if(k===3){
 paint('M-24 -99C-47 -145 40 -160 39 -112Q41 -83 -24 -88L-42 -103Z',sun)
 paint('M27 -111L65 -106Q56 -91 27 -98Z',red)
 paint('M-32 -126Q-19 -176 23 -149L37 -134 62 -136 58 -128 -32 -119Z',red)
 paint('M-14 -138l11 -2',null,sun,6)
 paint('M13 -115v8',null,ink,7)
 }else{
 paint(k?'M-24 -119Q-53 -168 -21 -152L2 -132Q19 -176 34 -151L29 -131C85 -102 34 -79 -12 -92Q-45 -99 -24 -119Z':'M-29 -98L-29 -151 0 -133 30 -155 39 -128C86 -90 9 -76 -29 -98Z',coat)
 paint('M-28 -120L-66 -127 -57 -117 -76 -114 -34 -108Z',blue)
 paint('M-28 -126L38 -130 43 -119 -30 -114Z',shoe)
 paint('M13 -112l-1 8M34 -114l-1 8',null,ink,6)
 paint('M18 -99q6 7 12 -1',null,ink,3)
 }
 c.restore()
}
function forestRun(t,top){
 const s=Math.min(top/195,W/550),w=W/s, height=top/s
 g.save();g.translate(0,top);g.scale(s,s);g.lineCap='round';g.lineJoin='round'
 const draw=(d,f,l,b=3)=>path(g,d,f,l,b)
 function dot(x,y,r,color){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill()}
 function at(x,y,z,fn){g.save();g.translate(x,y);g.scale(z,z);fn();g.restore()}
 for(let j=0;j<2;j++){
 const dx=t*(9+j*11),gap=255
 for(let i=Math.floor(dx/gap);i*gap<dx+w+gap;i++)at(i*gap-dx,-j*4,1,()=>{
 draw('M-175 10 Q-76 -92 0 -56 Q100 -125 185 10Z',j?ink:blue)
 })
 }
 for(let i=0;i<3;i++)at((w+160)-((t*44+i*42+w*.26)%(w+220)),-height*.63+i%2*17,.8,()=>{
 let a=Math.sin(t*6+i)*10
 draw('M-16 '+a+' Q-5 -4 0 4 Q5 -4 16 '+a,null,sun,3)
 })
 let dx=t*54
 for(let i=Math.floor(dx/210)-1;i*210<dx+w+120;i++){
 let x=i*210-dx+32
 at(x,0,.78+.13*(i%3),()=>{
 const crown=i%3===1?red:blue
 if(i%2)draw('M-53 -21L-28 -63 -41 -61 0 -137 40 -65 25 -67 52 -25Z',crown,ink)
 else draw('M0 -26 C-68 -16 -68 -83 -39 -85 C-49 -143 28 -160 35 -95 C79 -86 59 -22 0 -26Z',crown,ink)
 draw('M-4 0L0 -99M-2 -47L-28 -74M-1 -65L22 -88',null,sun,5)
 })
 at(x+52,-2,.8,()=>draw('M-20 0L-32 -23 -8 -9 1 -36 7 -9 24 -18 16 0Z',i%2?blue:red))
 if(i%3===0)at(x+113,-3,1,()=>{
 const bounce=Math.max(0,Math.sin(t*4+i))
 g.translate(0,-bounce*12)
 draw('M-17 -13Q-58 -6 -48 -47Q-10 -45 -17 -13Z',red,ink)
 draw('M-49 -47L-30 -41 -46 -30Z',sun)
 draw('M-24 0Q-30 -33 4 -29L3 -53 19 -43 31 -55 32 -34 47 -26 21 -15 16 0Z',red,ink)
 draw('M5 -31Q11 -20 32 -29L18 -16Z',sun)
 dot(24,-34,2.5,ink);dot(45,-27,4,ink)
 })
 if(i%3===1)at(x+110,-2,1,()=>{
 draw('M-20 0Q-38 -19 -11 -29L-18 -54Q-9 -65 1 -33Q4 -65 14 -56L10 -32Q39 -15 16 -8L21 0Z',sun,ink)
 dot(-26,-10,7,sun);dot(13,-21,2.5,ink)
 })
 if(i%3===2)at(x+110,-3,1,()=>{
 draw('M-23 0L-20 -26Q0 -43 19 -22L24 0M-2 -28L-2 -52M-2 -41L-17 -52M-2 -45L11 -60',null,red,6)
 dot(0,-21,18,sun);dot(-7,-24,4,ink);dot(7,-24,4,ink);dot(0,-15,5,red)
 })
 }
 g.restore()
}

// Each lane uses its own crossing time and a repeatable spray pattern.
function popper(x,y,size,age,lane,teamColor){
 if(age<0||age>=1)return
 g.save()
 g.translate(x,y)
 g.scale(size,size)
 g.lineCap='round'
 const palette=[teamColor,sun,red,blue,'#fff']
 let seed=741+lane*91
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const flight=t=>1-Math.exp(-4*t)
 for(let i=0;i<47;i++){
  const side=i%2?1:-1
  const speed=(.22+random()*1.45)*side
  const lift=1.1+random()*.98
  const a=age-random()*.065
  const spin=random()*6.28
  const color=palette[i%5]
  if(a<0)continue
  g.globalAlpha=Math.min(1,(1-age)*4)
  g.fillStyle=g.strokeStyle=color
  if(i<8){
   g.beginPath()
   for(let j=0;j<=22;j++){
    let t=Math.max(0,a-j*.009)
    const curl=Math.sin(t*66+spin)*.046*Math.min(1,t*18)
    g.lineTo(side*.25+speed*flight(t)+curl,-lift*flight(t)+2.2*t*t+Math.cos(t*66+spin)*.022)
   }
   g.lineWidth=.028;g.stroke()
  }else{
   g.save()
   g.translate(side*.25+speed*flight(a)+.06*Math.sin(a*15+spin),-lift*flight(a)+2.32*a*a)
   g.rotate(spin+10*a)
   if(i%6===0){
    g.beginPath()
    for(let j=0;j<8;j++){let r=j%2?.023:.084;g.lineTo(r*Math.cos(j*Math.PI/4),r*Math.sin(j*Math.PI/4))}
    g.fill()
   }else g.fillRect(-.05,-.022,.1,.018+.036*Math.abs(Math.sin(a*14+spin)))
   g.restore()
  }
 }
 g.restore()
}
