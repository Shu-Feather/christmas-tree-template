// The lantern faces the fire on the left, with a blue rim of moonlight on the right.
export function snowman(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 120
  canvas.height = 100
  const ctx = canvas.getContext('2d')!
  const ink='#19203c', gold='#ffb64f', cream='#fff6cf', red='#e33b39', wine='#881e3b'
  function box(x:number,y:number,w:number,h:number,color:string) {
    ctx.fillStyle=color
    ctx.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function oval(x:number,y:number,w:number,h:number,color:string) {
    for(let j=-h;j<=h;j++){
      const r=Math.round(w*Math.sqrt(1-(j/(h+.3))**2))
      box(x-r,y+j,2*r+1,1,color)
    }
  }
  function stroke(color:string,r:number,...points:number[][]) {
    for(let j=1;j<points.length;j++){
      const [x,y]=points[j-1], [u,v]=points[j]
      const n=Math.max(1,Math.abs(u-x),Math.abs(v-y))
      for(let i=0;i<=n;i++) oval(x+(u-x)*i/n,y+(v-y)*i/n,r,r,color)
    }
  }
  // Quantize the light across each snowball, leaving a broken frosty edge.
  function snow(x:number,y:number,w:number,h:number) {
    const tones=['#354576','#4b6299','#6381b8','#89a6d1','#b5cde6','#e3e7e9','#fff2d6','#ffdda4']
    for(let j=-h;j<=h;j++) for(let i=-w;i<=w;i++){
      const u=i/w,v=j/h,z=1-u*u-v*v
      if(z<0) continue
      const grain=((i*31+j*19+i*j*7)%13)*.005
      const light=.39*Math.sqrt(z)-.65*u-.14*v+grain
      const tone=Math.max(0,Math.min(7,Math.floor(4.2+4.6*light)))
      box(x+i,y+j,1,1,z<.07 ? (u<-.4?gold:v<.25?'#a4d4fa':'#27375e') : tones[tone])
    }
  }
  function coal(x:number,y:number) {
    oval(x,y+1,3,3,'#8c8698'); oval(x,y,3,3,ink)
    box(x-2,y-2,3,2,'#585275'); box(x-2,y-2,2,1,cream)
  }

  // Forked twigs and the little brass lamp hanging from the raised hand.
  stroke(ink,2,[47,69],[31,57],[24,43],[14,39])
  stroke(ink,1,[24,44],[23,34]); stroke(ink,1,[30,55],[33,47])
  stroke(ink,2,[85,66],[102,54],[106,43],[114,38])
  stroke(ink,1,[106,44],[104,35]); stroke(ink,1,[102,53],[113,49])
  stroke('#b56a44',1,[43,64],[32,56],[25,42],[14,38])
  stroke('#83534b',0,[86,63],[101,53],[105,42],[114,37])
  const glow=ctx.createRadialGradient(17,62,3,17,62,17)
  glow.addColorStop(0,'#ff9a36b0'); glow.addColorStop(1,'#ff953500')
  ctx.fillStyle=glow; ctx.fillRect(0,45,34,34)
  stroke(ink,0,[11,54],[12,46],[17,40],[22,46],[23,54])
  box(10,53,15,19,ink); box(12,55,11,14,'#ee6e28'); box(13,56,9,12,gold)
  oval(17,63,3,5,'#fff491'); box(16,61,3,6,'#ffffeb')
  for(let i=0;i<5;i++) box(14-i,49+i,7+2*i,1,ink)
  box(9,70,17,2,ink); box(11,69,13,1,'#bf6240'); box(12,52,7,1,gold)

  snow(64,73,29,24)
  for(const [x,y] of [[55,66],[54,77],[57,87]]) coal(x,y)
  snow(61,36,20,18)
  oval(48,41,4,2,'#ffad80'); oval(70,41,5,2,'#ee9b8e')
  coal(51,35); coal(65,34)
  for(const [x,y] of [[51,45],[55,47],[59,47],[63,46],[66,44]]) oval(x,y,1,1,ink)
  stroke('#b24b28',1,[42,41],[57,39]); oval(56,39,3,3,'#eb6923')
  stroke('#ff9727',1,[42,40],[56,38]); stroke('#ffda6b',0,[44,39],[55,37])

  // Two knitted ends and the rolled edge of the scarf.
  for(const [i,color] of [ink,wine,red].entries()){
    stroke(color,5-i,[73,52],[84,61],[97,65],[104,63])
    stroke(color,6-i,[71,53],[74,65],[82,77])
    stroke(color,6-i,[45,50],[56,54],[69,53],[78,48])
  }
  stroke('#ff9154',1,[44,48],[56,52],[68,51],[76,47])
  stroke(cream,1,[73,73],[81,68]); stroke(gold,0,[75,76],[83,71])
  stroke(cream,1,[96,61],[95,68]); oval(74,54,6,5,wine); oval(73,53,5,4,red)
  for(let i=0;i<4;i++) stroke(wine,0,[78+i*2,80-i],[80+i*2,84-i])

  // Tilt the hat one pixel at a time to keep the stepped brim sharp.
  for(let i=-23;i<=23;i++){
    const x=61+i, y=23+Math.round(i*.1)
    if(Math.abs(i)<16){
      box(x,y-17,1,18,ink); box(x,y-16,1,11,i< -11?'#86505a':i<0?'#41416a':'#272e53')
      box(x,y-5,1,5,i<0?red:wine); box(x,y-5,1,1,i<0?'#ff8956':red)
      box(x,y-18,1,i< -5?3:2,i<2?cream:'#8dafdc')
    }
    box(x,y,1,4,ink); box(x,y,1,1,i< -8?gold:'#677fa7')
  }
  stroke('#17705c',2,[71,21],[77,14]); stroke('#41a574',1,[73,21],[82,19])
  for(const [x,y] of [[71,20],[75,22],[71,24]]) {
    oval(x,y,2,2,wine); oval(x,y-1,1,1,red); box(x-1,y-2,1,1,cream)
  }
  oval(50,95,13,2,'#ffe8c3'); oval(75,96,17,2,'#a2c0e4')
  oval(83,95,6,2,'#c8e5f8'); box(31,96,7,1,cream)
  return canvas
}
