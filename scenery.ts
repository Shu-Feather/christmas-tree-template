import { forestMotion } from './forest'
import { campfire } from './campfire'
import { crescentArt } from './art'

// Locations in the 736 × 1313 source artwork. The original star sits directly
// above the trunk at x=389. It remains a real part of the illustration.
export const firX = 389
export const worldHeight = 1294
export const hooks = [
  [354,350],[425,433],
  [299,504],[462,563],
  [251,633],[382,676],[495,706],
  [263,855],[485,948],
  [firX,237],
]
// Light centers on fir-detail.png, projected onto the original artwork grid.
const bulbs = [
  [397,288],[386,317],[410,321],[350,354],[374,336],[412,363],[398,379],
  [383,392],[361,408],[409,433],[375,420],[356,439],[418,459],[343,477],
  [321,500],[415,505],[443,509],[323,532],[427,528],[328,574],[367,571],
  [404,575],[469,604],[306,612],[301,638],[451,626],[397,633],[430,622],
  [340,649],[402,649],[282,694],[259,699],[383,687],[465,689],[512,720],
  [452,716],[490,739],[344,760],[468,795],[457,828],[430,806],[397,836],
  [332,854],[237,876],[274,882],[292,994],[265,946],[343,1000],[503,989],
  [407,1004],
]

const forest = forestMotion()

// Visible sky along the meteor paths, in the 1942 × 809 panorama. Follow the
// left fir's stepped outline, the central star and crown, then the ridgeline.
const sky = new Path2D(`
  M 630 0 L 630 34 652 53 642 54 670 73 648 72 678 90 665 91
  709 104 743 121 772 151 744 143 780 164 803 198 775 190
  789 218 747 207 768 228 759 229 779 254 819 291 900 259
  929 243 952 232 940 229 942 220 933 216 945 205 953 201
  949 193 960 189 964 179 959 168 968 166 968 160
  960 163 962 152 955 145 966 144 971 133 977 144 988 145
  980 152 983 163 975 160 975 166 982 169 981 179 988 185
  988 195 998 197 993 205 997 215 994 220 1005 228
  1059 246 1120 238 1184 271 1337 278 1410 257 V 0 Z
`)

// A distant streak has a shorter, dimmer trail. The camera may crop a flight
// in portrait, but resizing never changes its direction or its speed in the sky.
const flights = [
  [1378,43,901,232,1.32,103],
  [1028,95,622,212,1.42,74],
  [1186,27,825,186,1.58,61],
  [730,128,1081,222,1.24,90],
]

// Relative to the top center of the view, in CSS or panorama pixels.
export function moonOffset(width:number,height:number) {
  return {x:-Math.min(width*.24,height*.25),y:height*.109}
}

export const moonDuration=4

function smooth(value:number) {
  const t=Math.max(0,Math.min(1,value))
  return t*t*(3-2*t)
}

export function winter(canvas:HTMLCanvasElement,town:HTMLCanvasElement) {
  const ctx=canvas.getContext('2d')!
  const width=worldHeight*canvas.width/canvas.height
  const scale=canvas.height/worldHeight
  ctx.setTransform(scale,0,0,scale,canvas.width/2-firX*scale,0)
  const left=firX-width/2
  const offset=moonOffset(width*1942/3106,809)
  const moonX=971+offset.x, moonY=offset.y
  const crescent=crescentArt()
  const fire=campfire(town,ctx,firX,width,worldHeight)
  let seed=1712
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  const flakes=Array.from({length:Math.min(590,Math.ceil(width*.24))},()=>({
    x:random()*width,y:random()*worldHeight,r:1+Math.floor(random()**2*5),phase:random()*6.28
  }))
  function glow(x:number,y:number,r:number,tint:string) {
    const light=ctx.createRadialGradient(x,y,0,x,y,r)
    light.addColorStop(0,tint)
    light.addColorStop(1,tint.slice(0,7)+'00')
    ctx.fillStyle=light
    ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  function glint(x:number,y:number,size:number) {
    ctx.fillStyle='#fff6c8'
    ctx.fillRect(x-1,y-size,2,2*size)
    ctx.fillRect(x-size*.75,y-1,size*1.5,2)
    ctx.fillRect(x-2,y-2,4,4)
  }

  function meteor(time:number) {
    const [x0,y0,x1,y1,duration,tail]=flights[Math.floor(time/6.7)%flights.length]
    const t=(time%6.7-.5)/duration
    if(t<=0 || t>=1) return
    const dx=x1-x0, dy=y1-y0
    const x=x0+dx*t, y=y0+dy*t
    const light=Math.sin(t*Math.PI)*tail/103
    ctx.fillStyle='#e1efff'
    for(let i=0;i<Math.min(tail,Math.abs(dx)*t);i++){
      ctx.globalAlpha=light*(1-i/tail)**1.6
      ctx.fillRect(Math.round(x-i*Math.sign(dx)),Math.round(y-dy*i/Math.abs(dx)),1,1)
    }
    ctx.globalAlpha=light
    glow(x,y,10,'#ffe7a9cd')
    glint(Math.round(x),Math.round(y),4)
    ctx.globalAlpha=1
  }

  function goldStar(x:number,y:number,size:number) {
    glow(x,y,3.5*size,'#ffbc4b94')
    x=Math.round(x)
    y=Math.round(y)
    // Single-pixel tips around a stepped, warm white diamond.
    const h=Math.round(size), w=Math.round(size*.8)
    const shoulder=Math.round(size*.52)
    ctx.fillStyle='#ffce64'
    ctx.fillRect(x,y-h,1,2*h+1)
    ctx.fillRect(x-w,y,2*w+1,1)
    ctx.fillRect(x-1,y-shoulder,3,2*shoulder+1)
    ctx.fillRect(x-shoulder,y-1,2*shoulder+1,3)
    ctx.fillStyle='#fffde3'
    ctx.fillRect(x-1,y-1,3,3)
    ctx.fillRect(x,y-h+2,1,2*h-3)
    ctx.fillRect(x-w+1,y,2*w-1,1)
  }

  function moon(time:number,age:number) {
    const pulse=.5+.5*Math.sin(time*1.42)
    const swing=age<2 ? -.24*Math.sin(age*11)*Math.exp(-2.3*age) : 0
    const flash=Math.max(0,1-Math.abs(age-.46)/.46)
    ctx.globalAlpha=.58+.37*pulse
    glow(moonX,moonY,76+21*pulse,'#95caff56')
    ctx.globalAlpha=.68+.32*pulse
    glow(moonX-7,moonY+8,41+10*pulse+18*flash,'#ffdf8c60')
    ctx.globalAlpha=1
    ctx.imageSmoothingEnabled=false
    ctx.drawImage(crescent(swing),moonX-27.5,moonY-27.5,55,55)
    ctx.fillStyle='#cbeaff'
    ctx.fillRect(moonX-40,moonY-17,5,1)
    ctx.fillRect(moonX-38,moonY-20,1,7)

    const x=moonX+13.5, y=moonY+5
    const size=5+.6*Math.sin(time*3.2)
    const release=.48, flight=1.6, returnAt=2.25
    if(age<release){
      // The star lags behind the first swing, then pulls free of the lower tip.
      const lift=smooth(age/release)
      const wobble=2.4*Math.sin(age*23)*(1-lift)
      goldStar(x+7*lift+wobble,y-3*lift-16*swing,size+3*flash)
    }else if(age<release+flight){
      // Accelerate toward the ridge. Scale the horizontal distance with the
      // crop so the star crosses behind the treetop even on narrow screens.
      const t=(age-release)/flight
      const p=t*(.2+.8*t)
      const start=x+7, distance=(971-start)*2.05
      const height=(u:number)=>y-3+126*u*(.82+.18*u)
      const fade=1-smooth((p-.76)/.24)
      const length=Math.min(88,distance*(.1+.29*t))
      for(let i=0;i<Math.min(distance*p,length);i++){
        const k=i/length
        const px=Math.round(start+distance*p-i), py=Math.round(height(p-i/distance))
        ctx.globalAlpha=fade*(1-k)**1.25
        if(i%5===0) glow(px,py,7,'#ffb14936')
        ctx.fillStyle=k<.25?'#fff7cb':k<.62?'#ffbf72':'#ceabff'
        ctx.fillRect(px,py,1,k<.32?2:1)
        if(px%8===0){
          ctx.globalAlpha=fade*(1-k)
          const dust=px%24===0?2:1
          ctx.fillRect(px,py+Math.round((3+8*k)*Math.sin(px*17)),dust,dust)
        }
      }
      ctx.globalAlpha=fade
      goldStar(start+distance*p,height(p),4+4*(1-t)**3)
    }else if(age>=returnAt){
      const light=smooth((age-returnAt)/(moonDuration-returnAt))
      ctx.globalAlpha=light
      goldStar(x,y,size*(.65+.35*light)+1.7*Math.sin(Math.PI*light))
    }
    ctx.globalAlpha=1
  }

  return (time:number,finale:number,look:number,moonAge:number)=>{
    ctx.clearRect(left-1,-1,width+2,worldHeight+2)
    forest(time,width)
    // Both meteors, including their glows and trails, share the sky silhouette.
    ctx.save()
    ctx.translate(firX-1553,0)
    ctx.scale(3106/1942,worldHeight/809)
    ctx.clip(sky)
    meteor(time)
    moon(time,moonAge)
    ctx.restore()
    const lit=finale>=0
    // Light travels up the real painted branches when the last print is read.
    for(const [i,[x,y]] of bulbs.entries()){
      const pulse=(1+Math.sin(time*2.2-i*.95))*.5
      const wave=Math.max(0,1-Math.abs(finale-(1050-y)/650)*4)
      const gold=i%3!==1
      ctx.globalAlpha=.24+.7*pulse
      glow(x,y,(lit?25:16)+wave*36,gold?'#ffbd3ad9':'#ff4a2875')
      if(wave>0 || (gold && pulse>.94)) glint(x,y,5+wave*9)
    }
    ctx.globalAlpha=1
    glow(firX,237,(lit?85:46)+7*Math.sin(time*2.4),'#ffc857ab')
    if(lit){
      glint(firX,237,24)
      for(let i=0;i<9;i++){
        const angle=i*2.4+time*.5
        ctx.globalAlpha=.5+.5*Math.sin(3*time+i)
        glint(firX+Math.cos(angle)*55,237+Math.sin(angle)*37,6)
      }
    }
    ctx.globalAlpha=1
    fire(time)
    for(const p of flakes){
      const x=left+(p.x+width+18*Math.sin(time*.58+p.phase)+time*(4+p.r)+look*p.r*4)%width
      const y=(p.y+time*(22+p.r*19))%worldHeight
      ctx.globalAlpha=(.46+.19*Math.sin(p.phase+time))*(y>1060?.42:1)
      ctx.fillStyle='#f0fcff'
      ctx.fillRect(Math.floor(x),Math.floor(y),p.r,p.r)
    }
    ctx.globalAlpha=1
  }
}
