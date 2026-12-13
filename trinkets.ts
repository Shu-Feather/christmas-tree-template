export const giftNames = ['姜饼人', '拐杖糖', '圣诞袜', '金铃铛', '雪人', '圣诞小熊']

const ink = '#2c1939', cream = '#fff7d9', white = '#fffef2'
const ruby = '#881c3d', red = '#ef3641', coral = '#ff8062'
const pine = '#0a4946', jade = '#11855b', leaf = '#65c967'
const honey = '#ab501c', gold = '#ffb934', light = '#ffe774'
const blue = '#7489b5', frost = '#b9e1ef'

export function trinket(index:number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 40
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')!

  // Integer scanlines keep the silhouette crisp without a background matte.
  function box(x:number, y:number, w:number, h:number, color:string) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }
  function oval(x:number, y:number, w:number, h:number, color:string) {
    for (let j=-h; j<=h; j++) {
      const r = Math.round(w*Math.sqrt(1-(j/(h+.3))**2))
      box(x-r,y+j,2*r+1,1,color)
    }
  }
  function stroke(color:string, r:number, ...points:number[][]) {
    for (let j=1; j<points.length; j++) {
      const [x,y] = points[j-1], [u,v] = points[j]
      const steps = Math.max(1,Math.abs(u-x),Math.abs(v-y))
      for (let n=0; n<=steps; n++) oval(x+(u-x)*n/steps,y+(v-y)*n/steps,r,r,color)
    }
  }
  function bead(x:number,y:number) {
    oval(x,y,2,2,ruby); oval(x,y-1,2,1,red); box(x-1,y-2,2,1,cream)
  }
  function holly(x:number,y:number) {
    for (const d of [-1,1]) {
      stroke(pine,2,[x,y],[x+5*d,y-3])
      stroke(leaf,1,[x+d,y-1],[x+5*d,y-4])
      box(x+3*d,y-5,1,3,jade)
    }
    bead(x-2,y); bead(x+2,y+1)
  }
  function bow(y:number) {
    for (const d of [-1,1]) {
      const x=20+d*7
      stroke(ink,3,[20,y],[x,y+5]); stroke(red,2,[20,y],[x,y+5])
      oval(x,y-1,6,5,ink); oval(x,y-1,5,4,ruby)
      oval(x,y-2,5,3,red); oval(x,y-3,3,1,coral)
      box(x-2,y-4,3,1,cream)
      stroke(ruby,1,[20+d*3,y],[x,y+1])
    }
    oval(20,y,4,4,ink); oval(20,y,3,3,ruby)
    oval(20,y-1,3,2,red); box(18,y-2,3,1,cream)
  }

  if (index===0) {
    // The limbs share one baked edge. Leave the white icing above the bevel.
    for (const [j,c] of [ink,'#934220','#e58a38'].entries()) {
      stroke(c,5-j,[6,19],[20,22],[33,19])
      stroke(c,6-j,[12,33],[20,22],[27,33])
      oval(20,23-j,9-j,9-j,c)
    }
    for (const d of [-1,1]) {
      stroke(cream,1,[20+d*10,17],[20+d*11,21])
      stroke(cream,1,[20+d*10,30],[20+d*6,33])
      box(19+d*14,17,3,2,light)
    }
    oval(20,11,11,10,ink); oval(20,11,10,9,'#a74c24')
    oval(20,10,10,8,'#f2a34a')
    stroke(cream,1,[13,7],[16,5],[19,7],[23,5],[26,7])
    for (const x of [15,24]) {
      box(x,9,3,4,ink); box(x,9,1,1,white)
      box(x<20 ? 12 : 26,13,3,2,'#f56a54')
    }
    stroke(ink,0,[17,14],[19,16],[21,16],[23,14])
    for (const x of [16,24]) { oval(x,21,3,2,pine); oval(x,20,2,1,leaf) }
    oval(20,21,2,2,jade); bead(20,26); box(19,29,3,2,cream)
  } else if (index===1) {
    // Rotate into cane coordinates. Distance along the bend keeps the satin
    // stripes continuous from the long stem around to the rounded tip.
    for (let y=0; y<40; y++) for (let x=0; x<40; x++) {
      const u=(2*(x-17)+y-11)/Math.sqrt(5), v=(2*(y-11)-x+17)/Math.sqrt(5)
      const bend=v<0, left=u<8
      const offset=bend ? 8-Math.hypot(u-8,v) : left ? u : 16-u
      const along=bend ? 8*(Math.atan2(v,u-8)+Math.PI) : left ? -v : Math.PI*8+v
      const radius=Math.hypot(offset,Math.max(0,v-(left ? 24 : 4)))
      if (radius>5.9) continue
      const stripe=(along+offset*.72+40)%10<5
      const color=radius>4.45 ? ink : offset>2.1 ? (stripe ? ruby : blue) :
        offset< -3 ? (stripe ? coral : light) : stripe ? red : cream
      box(x,y,1,1,color)
      if (radius<4 && offset> -2.8 && offset< -1.4) box(x,y,1,1,stripe ? '#ffa087' : white)
    }
    holly(15,25)
  } else if (index===2) {
    for (const [j,c] of [ink,ruby,red].entries()) {
      stroke(c,8-j,[27,11],[25,25],[11,30])
    }
    oval(10,30,7,7,ink); oval(10,30,6,6,blue)
    oval(9,29,5,5,cream); oval(8,28,3,3,white)
    stroke(coral,1,[21,16],[20,22],[17,24])
    for (const d of [-1,1]) stroke(cream,0,[21,20-d*3],[27,20+d*3])
    box(23,15,2,11,cream); box(19,19,10,2,cream); box(23,19,2,2,gold)
    for (const [j,c] of [ink,blue,cream].entries()) stroke(c,6-j,[19,8],[32,8])
    for (const x of [18,23,28,33]) oval(x,7,3,3,white)
    holly(29,10)
  } else if (index===3) {
    // Flared brass skirt, rolled lip, recessed mouth and swinging clapper.
    oval(20,19,12,13,ink); box(8,19,25,9,ink)
    oval(20,19,10,12,honey); box(10,17,21,12,honey)
    oval(19,19,9,11,gold); box(10,17,18,11,gold)
    for (let j=0; j<6; j++) {
      box(8-j,23+j,25+2*j,2,ink); box(10-j,23+j,21+2*j,2,honey)
      box(10-j,23+j,17+2*j,1,gold)
    }
    stroke(light,2,[16,14],[14,18],[14,23],[11,27])
    stroke(cream,1,[15,16],[13,20])
    box(27,17,2,6,light); box(21,18,1,6,cream); box(19,20,5,2,cream)
    oval(20,30,17,5,ink); oval(20,30,16,4,gold); oval(19,29,14,2,light)
    box(8,28,9,2,white); oval(20,32,13,2,'#682335')
    oval(20,35,4,4,ink); oval(20,35,3,3,honey); oval(19,34,2,2,gold)
    box(18,33,2,2,cream); bow(7)
  } else if (index===4) {
    for (const d of [-1,1]) {
      stroke(ink,1,[20+d*8,28],[20+d*17,21])
      stroke(ink,1,[20+d*14,23],[20+d*14,19])
    }
    oval(20,28,12,11,ink); oval(20,28,11,10,blue)
    oval(19,27,10,10,frost); oval(18,28,8,8,white)
    oval(20,15,10,9,ink); oval(20,15,9,8,frost); oval(19,14,8,7,white)
    for (const x of [15,23]) box(x,13,2,3,ink)
    box(13,16,3,2,'#ffab92'); box(25,16,3,2,'#ffab92')
    stroke(honey,0,[19,18],[13,17]); box(16,16,5,2,'#ff9435')
    for (const y of [28,33]) oval(20,y,1,1,ink)
    stroke(pine,3,[13,22],[26,22],[28,29])
    stroke(jade,2,[13,22],[26,22],[28,29])
    box(12,21,12,1,leaf); box(26,26,5,2,light)
    oval(20,6,10,6,ink); oval(20,6,9,5,ruby); oval(18,6,7,4,red)
    stroke(coral,1,[14,6],[18,3]); stroke(ink,3,[11,9],[29,9])
    stroke(cream,2,[11,9],[29,9]); box(12,11,17,1,frost)
    oval(30,6,5,5,ink); oval(30,6,4,4,frost); oval(29,5,3,3,white)
  } else if (index===5) {
    // Keep both ears clear of the hat and the muzzle large at tree scale.
    const cocoa='#7a3629', fur='#bd6b37', caramel='#e39855'
    for (const x of [7,32]) {
      oval(x,16,6,6,ink); oval(x,16,5,5,caramel)
      oval(x,17,4,4,cocoa); oval(x,17,2,2,'#ff9b7c')
    }
    oval(20,24,15,14,ink); oval(20,24,14,13,cocoa)
    oval(20,23,14,12,fur); oval(19,23,12,11,caramel)
    for (const x of [13,27]) {
      oval(x,23,2,2,ink); box(x-1,21,2,2,white)
      oval(x<20 ? 11 : 29,27,2,1,'#ff8a76')
    }
    oval(20,30,7,5,'#f6c586'); oval(20,29,7,5,cream)
    oval(20,27,3,2,ink); box(18,26,2,1,white)
    stroke(ink,0,[16,30],[17,31],[19,31],[20,30],[21,31],[23,31],[24,30])
    box(20,28,1,3,ink)
    oval(20,8,11,7,ink); oval(20,8,10,6,ruby); oval(19,8,9,5,red)
    stroke(coral,1,[13,10],[16,6],[20,4])
    stroke(ink,3,[10,15],[18,12],[28,12])
    stroke(frost,2,[10,15],[18,12],[28,12])
    stroke(white,1,[10,14],[18,11],[28,11])
    oval(30,6,5,5,ink); oval(30,6,4,4,frost); oval(29,5,3,3,white)
  }
  return canvas
}
