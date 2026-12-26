const bg=sky.getContext('2d'),g=field.getContext('2d')
let W,H,Y
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function scenery(){
 W=sky.width=field.width=Math.round(innerWidth/2.5);H=sky.height=field.height=Math.round(innerHeight/2.5);Y=Math.floor(H*.74)
 let seed=27,r=()=> (seed=seed*16807%2147483647)/2147483647
 let grad=bg.createLinearGradient(0,0,0,Y)
 ;['#090624','#1d1055','#572283','#f33294','#ff9263'].forEach((v,i)=>grad.addColorStop([0,.44,.71,.91,1][i],v))
 rect(bg,0,0,W,H,grad)
 for(let i=0;i<W*.65;i++){let x=r()*W,y=r()*Y*.9,s=r()>.93?2:0;rect(bg,x-s,y,2*s+1,1,'#ffeaffad');rect(bg,x,y-s,1,2*s+1,'#ffffffaa')}
 for(let [x,y,col] of [[.16,.31,'#ff55ac'],[.83,.23,'#4bfafa'],[.9,.43,'#ffb64e'],[.08,.5,'#64ffff']]){
 for(let i=0;i<18;i++)for(let j=4;j<17;j+=2){let a=i*Math.PI/9,d=j*Math.min(W,H)/210;rect(bg,x*W+Math.cos(a)*d,y*H+Math.sin(a)*d+d*d/110,1,1,col)}}
 let R=Math.round(H*.19)
 for(let j=-R;j<R;j++){let w=Math.round(Math.sqrt(R*R-j*j));if(j< -R*.5||j%6<4)rect(bg,W/2-w,Y-R*.48+j,w*2,1,j< -R*.48?'#ffdf77':'#ff8465')}
 for(let l=0;l<3;l++)for(let x=-5;x<W;){
 let w=6+Math.floor(r()*17),h=Math.floor((.035+r()*.1+Math.pow(Math.abs(x/W-.5)*2,1.6)*r()*.36)*H*(1-l*.19)),y=Y-h
 let col=['#642383','#261457','#100e39'][l],light=['#fd4eac','#735dfc','#39f7f6','#ffae54'][Math.floor(r()*4)]
 rect(bg,x,y,w,h,col);rect(bg,x,y,w,1,light);rect(bg,x,y,1,h,'#503abc')
 if(r()<.45){rect(bg,x+4,y-5,w-7,5,col);rect(bg,x+5,y-13,1,10,col);rect(bg,x+5,y-13,1,1,'#ff6998')}
 for(let a=3;a<w-2;a+=4)for(let b=3;b<h;b+=4)if(r()<.48)rect(bg,x+a,y+b,2,2,light+'ad')
 x+=w+Math.floor(r()*3)}
 rect(bg,0,Y,W,H,'#1b1040');rect(bg,0,Y,W,2,'#4cffff')
 for(let j=1;j<=4;j++)rect(bg,0,Y+(H-Y)*j/4-2,W,1,'#ad4ec3')
 for(let x=0;x<W;x+=18)rect(bg,x,Y+4,10,2,'#ff48aa')
 for(let j=0;j<8;j++)for(let i=0;i<4;i++)if((i+j)%2)rect(bg,W*.89+i*4,Y+j*(H-Y)/8,4,Math.ceil((H-Y)/8),'#ffedfa')
}
onresize=scenery;scenery()
function sprite(c,x,y,s,k,t){
 const pal=['','#100829',k?'#04d5de':'#ff3384',k?'#94fff0':'#ff96cb','#fff6dc',k?'#9861fd':'#ffca40']
 let rows=k?['    11  11','   13311331','   12222221','  1322222221','  12111111111','  12144114411','  1221111111','   11222211']:['   11    11','   13111131','   13322221','  1322222221','  12224444441','  12244144141','  1224444441','   11555511']
 rows.push(' 551122221 11','1112123321121','122112222111',' 11 155551')
 rows.push(...(t?['   12211221',' 11221  1221','14441    1441','1111     1111']:['    121121','   1441121','   11112441','      11111']))
 rows.forEach((row,b)=>[...row].forEach((v,a)=>{if(+v)rect(c,x+(a-7)*s,y+(b-16)*s,s,s,pal[v])}))
}
