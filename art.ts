import { trinket } from './trinkets'
import { snowman } from './snowman'

export const star = 9

export function crescentArt() {
  const disk = document.createElement('canvas')
  disk.width = disk.height = 65
  const ctx = disk.getContext('2d')!
  let previous = NaN
  return (angle:number) => {
    if (angle === previous) return disk
    previous = angle
    ctx.clearRect(0,0,65,65)
    // Rotate the center of the shadow instead of resampling a tilted sprite.
    // This keeps the outer rim still and both tips on the original pixel grid.
    const dx = 10*Math.cos(angle) + 8.5*Math.sin(angle)
    const dy = 10*Math.sin(angle) - 8.5*Math.cos(angle)
    for (let v=-32;v<=32;v++) {
      for (let u=-32;u<=32;u++) {
        const rim = 32.3-Math.hypot(u,v)
        const light = Math.hypot(u-dx,v-dy)-31.3
        if (rim < 0 || light <= 0) continue
        ctx.fillStyle = light < 1.2 ? '#ffbd69' : light < 3 ? '#ffdf8e'
          : rim < 1.25 ? '#fff0ad' : light < 5 ? '#fff2bb' : '#fffbe2'
        ctx.fillRect(u+32,v+32,1,1)
      }
    }
    return disk
  }
}

// Draw the sample prints at twice their logical size to keep sharp edges on the tree.
export function postcard(index:number) {
  const card = document.createElement('canvas')
  card.width = 320
  card.height = 240
  const ctx = card.getContext('2d')!
  ctx.scale(2,2)
  ctx.imageSmoothingEnabled = false
  const colors = [
    ['#26305d','#9f596a'], ['#16425a','#389991'], ['#491c45','#b54d59'],
    ['#142e50','#31769a'], ['#403067','#9994c7'], ['#632a51','#c27372'],
    ['#0a133a','#674996'], ['#112751','#55639d'], ['#391940','#ba5269'],
    ['#100d37','#63507e'],
  ]
  const sky = ctx.createLinearGradient(0,0,0,120)
  sky.addColorStop(0,colors[index][0])
  sky.addColorStop(1,colors[index][1])
  ctx.fillStyle = sky
  ctx.fillRect(0,0,160,120)
  for(let i=0;i<105;i++){
    const x=(i*97+index*23)%144+8, y=(i*i*13+i*5+index*11)%101+9
    ctx.fillStyle = i%3 ? '#f8eaff66' : '#fff5ca'
    ctx.fillRect(x,y,1,1)
    if(i%12===0){
      ctx.fillRect(x-1,y,3,1)
      ctx.fillRect(x,y-2,1,5)
    }
  }
  ctx.fillStyle = '#ffdd99'
  for(const x of [5,154]) for(const y of [5,114]){
    ctx.fillRect(x,y,x===5?22:-22,1)
    ctx.fillRect(x,y,1,y===5?17:-17)
    ctx.fillRect(x===5?9:148,y===5?9:108,3,3)
  }
  const glow = ctx.createRadialGradient(80,60,4,80,60,57)
  glow.addColorStop(0,'#ffdd9599')
  glow.addColorStop(1,'#ffbf5000')
  ctx.fillStyle = glow
  ctx.fillRect(20,0,120,120)
  if(index<6) {
    ctx.drawImage(trinket(index),40,20,80,80)
  } else if(index===6) {
    ctx.drawImage(crescentArt()(0),47,27)
    ctx.fillStyle='#fff4ac'
    ctx.fillRect(94,54,3,17)
    ctx.fillRect(89,61,13,3)
    ctx.fillRect(92,59,7,7)
  } else if(index===7) {
    ctx.drawImage(snowman(),20,10)
  } else {
    const rows=index===8
      ? ['.....w.....','....pwp....','....pwp....','wwwwwpppppp','.wpppppppa.','..ppppppa..','...ppppa...','..ppppppa..','..ppp.ppp..','.ppa...aaa.']
      : ['.rrr...rrr.','rpppr.rrrrr','rpwwprrrrra','rpwprrrrrra','rprrrrrrraa','.rrrrrrraa.','..rrrrraa..','...rrraa...','....raa....','.....a.....']
    const palette:Record<string,string>=index===8
      ? {p:'#ffbf42',w:'#fff8b9',a:'#e48133'}
      : {r:'#fa3849',p:'#ff8966',w:'#fffac5',a:'#b71343'}
    rows.forEach((row,y)=>[...row].forEach((pixel,x)=>{
      if(pixel==='.') return
      ctx.fillStyle=palette[pixel]
      ctx.fillRect(47+6*x,30+6*y,6,6)
    }))
  }
  return card.toDataURL()
}
