import { snowman } from './snowman'

// The stage and the canvas use the same clearing, in CSS and scene units.
export function clearing(width:number,height:number) {
  return {
    ground:height*(width<height*.82 ? .914 : .878),
    gap:Math.min(width*.119,height*.092),
    seat:Math.min(width*.372,height*.211),
    base:height*.933,
    pit:Math.min(width*.208,height*.126),
  }
}

type Brush = CanvasRenderingContext2D

function light(ctx:Brush,x:number,y:number,w:number,h:number,shade:string) {
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(w,h)
  const halo=ctx.createRadialGradient(0,0,0,0,0,1)
  halo.addColorStop(0,shade)
  halo.addColorStop(1,shade.slice(0,7)+'00')
  ctx.fillStyle=halo
  ctx.fillRect(-1,-1,2,2)
  ctx.restore()
}

// Elevation above the coals is positive. Each tongue has its own root,
// radius, height and phase, but all carry the same breeze up the flame.
const tongues=[
  [-24,6,37,2.3],[-15,10,46,4.2],[-6,13,61,2.1],
  [3,13,77,0],[12,10,43,3.4],[21,6,46,1.2],
]
const palette=[
  [255,68,14,198],[255,83,10,255],[255,123,10,255],[255,163,14,255],
  [255,202,33,255],[255,228,73,255],[255,246,149,255],[255,255,222,255],
]

function flames(lift:number) {
  const tile=document.createElement('canvas')
  tile.width=80
  tile.height=96
  const brush=tile.getContext('2d')!
  const pixels=brush.createImageData(80,96)
  const heat=new Float32Array(80*96)
  return (t:number,breeze:number)=>{
    heat.fill(0)
    pixels.data.fill(0)
    for(const [root,radius,height,phase] of tongues){
      const peak=lift*height*(.91+.13*Math.sin(6*t+phase)+.09*Math.sin(9*t-phase))
      for(let y=0;y<peak;y++){
        const f=y/peak
        // Delaying the motion by height sends each curl up from the logs.
        const wave=8*t-y*.19
        const curl=5*Math.sin(wave+phase)+2.5*Math.sin(1.7*wave-phase)
        const center=40+root*(1-.36*f)+f*breeze+(.12+.85*f)*curl
        const spread=radius*(1-f)**.7*(1+.24*Math.sin(wave-phase)+.14*Math.sin(wave*2.4))
        for(let x=Math.ceil(center-spread);x<=center+spread;x++){
          const d=(x-center)/spread
          const energy=(1-d*d)*(1-f)**.64
          const i=(95-y)*80+x
          heat[i]=Math.max(heat[i],energy)+Math.min(heat[i],energy)*.32
        }
      }
    }
    for(let i=0;i<heat.length;i++){
      if(!heat[i]) continue
      const x=i%80-40, y=95-Math.floor(i/80)
      // Clip the foot to the slope of the front log. Break up the edges
      // with traveling ripples before quantizing the hot core and rim.
      if(y<Math.max(-x*.28,x*.2)) continue
      const ripple=.08*Math.sin(.52*x+.28*y-12*t)+.055*Math.sin(x-.48*y+15*t)
      const tone=Math.floor((heat[i]+ripple)*7.1)
      if(tone>=0) pixels.data.set(palette[Math.min(tone,7)],4*i)
    }
    brush.putImageData(pixels,0,0)
    return tile
  }
}

export function campfire(town:HTMLCanvasElement,ctx:Brush,center:number,width:number,height:number) {
  const {ground,gap,seat,pit,base}=clearing(width,height)
  const bg=town.getContext('2d')!
  const logs=town.querySelector('img')!
  // The trunk meets the snow at 82.8% of the frame. Keep the tallest flame
  // and even the last ember below 84%, measured in the 128-unit firepit.
  const rise=(base-height*.84)*128/pit
  const lift=Math.min(1,(rise-23)/88)
  // Cache the large sprites and their contact shadows on the static layer.
  bg.save()
  bg.setTransform(ctx.getTransform())
  bg.imageSmoothingQuality='high'
  light(bg,center,base-pit*.05,pit*1.58,pit*.44,'#ffad4699')
  light(bg,center,base-pit*.025,pit*.58,pit*.09,'#39142bf7')
  light(bg,center+gap+seat*.55,ground-seat*.01,seat*.67,seat*.085,'#142043ef')
  const figure=snowman()
  const h=seat*figure.height/figure.width
  bg.imageSmoothingEnabled=false
  bg.drawImage(figure,center+gap,ground-h,seat,h)
  bg.imageSmoothingEnabled=true
  if(logs.naturalWidth){
    const h=pit*logs.naturalHeight/logs.naturalWidth
    bg.drawImage(logs,center-pit/2,base-h,pit,h)
  }
  bg.restore()

  const drawFlames=flames(lift)
  return (time:number)=>{
    const t=Math.floor(time*16)/16
    const breeze=4*Math.sin(t*1.06)+2*Math.sin(t*1.83+.65)
    const pulse=.82+.11*Math.sin(t*6)+.07*Math.sin(t*9)
    ctx.save()
    ctx.translate(center,base)
    ctx.scale(pit/128,pit/128)
    ctx.globalAlpha=pulse
    light(ctx,0,-3,145,26,'#ff812033')
    light(ctx,0,-23-32*lift,84,65*lift,'#ff6117c4')
    light(ctx,0,-34,47,19,'#ffbd32b0')
    ctx.globalCompositeOperation='screen'
    light(ctx,72,-62,98,117,'#ff842560')
    ctx.globalCompositeOperation='source-over'
    ctx.globalAlpha=1
    ctx.imageSmoothingEnabled=false
    ctx.drawImage(drawFlames(t,breeze),-40,-118)
    for(let i=0;i<13;i++){
      const age=(t*(.52+.14*Math.sin(i))+i*.618)%1
      const x=Math.round(18*Math.sin(i*5)+age*(breeze*3+11*Math.sin(i+4*age)))
      const y=Math.round(-42-age*Math.min(101,rise-46)*(.65+.35*Math.sin(i*7)))
      ctx.globalAlpha=1-age**2
      light(ctx,x,y,4,4,'#ff611aab')
      ctx.fillStyle=age<.42 ? '#fff6ac' : '#ffb241'
      ctx.fillRect(x,y,age<.6 ? 2 : 1,age<.65 ? 3 : 2)
    }
    ctx.restore()
  }
}
