// Each sprite is a real, snow-laden branch from the illustration. The joint,
// end of the needles and clearance on either side are in source pixels.
type Branch = [x:number, y:number, tipX:number, tipY:number, radius:number]
// Only the four foreground trees flanking the clearing catch the wind.
const foreground:Branch[] = [
  [237,56,335,213,35], [300,79,450,196,48], [413,40,541,168,38],
  [220,199,372,317,43], [146,378,215,440,23], [169,523,261,589,28],
  [584,206,506,277,27], [574,291,500,345,23], [566,380,501,441,24],
  [690,98,790,193,30], [681,197,775,281,33], [683,273,801,343,32],
  [666,356,764,400,26], [677,406,748,445,20], [660,486,730,523,24],
  [1639,449,1579,502,21], [1691,483,1741,534,22],
  [1695,99,1574,172,32], [1815,46,1719,141,33], [1784,212,1677,302,39],
  [1780,362,1686,449,34], [1773,492,1668,568,30],
]

function surface(w:number,h:number) {
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  return canvas.getContext('2d')!
}

// Share one travelling gust. The needles respond quickly, while heavier
// boughs lag and settle more slowly. The same air carries the chimney plume.
function wind(t:number) {
  return .53*Math.sin(t*1.06)+.31*Math.sin(t*1.83+.65)+.16*Math.sin(t*.53-1)
}

function branchSprite(image:HTMLImageElement,[x,y,u,v,r]:Branch) {
  const dx=u-x, dy=v-y, length=Math.hypot(dx,dy)
  const x0=Math.min(x,u)-r, y0=Math.min(y,v)-r
  const sprite=surface(Math.abs(dx)+2*r,Math.abs(dy)+2*r)
  sprite.drawImage(image,-x0,-y0)

  // The soft margin is outside the needles. Include the small amount of
  // background revealed by the swing so the resting outline never doubles.
  sprite.globalCompositeOperation='destination-in'
  sprite.translate(x-x0,y-y0)
  sprite.rotate(Math.atan2(dy,dx))
  sprite.translate(length*.56,0)
  sprite.scale(length*.62,r)
  const matte=sprite.createRadialGradient(0,0,.79,0,0,1)
  matte.addColorStop(0,'#fff')
  matte.addColorStop(1,'#fff0')
  sprite.fillStyle=matte
  sprite.fillRect(-1,-1,2,2)

  const delay=x/image.naturalWidth*1.25+length*.003+y*.00085
  const phase=y*.043
  const amplitude=Math.min(4.5,length*.036)
  return (ctx:CanvasRenderingContext2D,time:number)=>{
    const t=time-delay
    const swing=amplitude*(wind(t)+.19*Math.sin(t*2.45+phase))
    // A pinned joint with discrete pixel poses keeps frost and needles
    // together and prevents subpixel shimmer on almost stationary branches.
    const angle=swing/length
    if(!angle) return
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(-angle)
    ctx.drawImage(sprite.canvas,x0-x,y0-y)
    ctx.restore()
  }
}

// The source illustration includes a stationary smoke trail. At runtime the
// animated chimney tile occludes only that narrow winding strip. Each row
// takes its uncovered landscape from the same altitude in the nearby forest.
const trail = [
  [338,357,4],[350,350,6],[362,344,6],[377,362,6],[390,353,7],
  [401,362,9],[411,359,9],[423,366,8],[438,378,7],[449,383,6],
  [457,379,6],[469,368,5],[479,370,3],
]
function chimney(image:HTMLImageElement) {
  const x0=295, y0=326, w=140, h=218
  const tile=surface(w,h)
  tile.drawImage(image,-x0,-y0)
  const plate=tile.getImageData(0,0,w,h)
  const source=plate.data.slice()
  for(let i=1;i<trail.length;i++){
    const [y1,x1,r1]=trail[i-1], [y2,x2,r2]=trail[i]
    for(let y=y1;y<y2;y++){
      const f=(y-y1)/(y2-y1)
      const center=x1+f*(x2-x1), radius=r1+f*(r2-r1)
      for(let x=Math.floor(center-radius-3);x<=center+radius+3;x++){
        const p=4*((y-y0)*w+x-x0)
        const blend=Math.min(1,Math.max(0,(radius+3-Math.abs(x-center))/4))
        for(let c=0;c<3;c++) plate.data[p+c]+=blend*(source[p+c+4*29]-source[p+c])
      }
    }
  }
  const frame=tile.createImageData(w,h)
  const density=new Float32Array(w*(480-y0))
  return (ctx:CanvasRenderingContext2D,time:number)=>{
    frame.data.set(plate.data)
    density.fill(0)
    // Track warm parcels by birth time. Each one rises, slows, expands and
    // entrains cooler air. Integrate density before choosing pixel shades.
    for(let n=0;n<116;n++){
      const age=(n+(time*16)%1)/16
      const born=time-age
      const lift=age*(25-age*.82)
      const spread=age/(age+.72)
      const drift=wind(born+.6*age)*age*2.6-2.6*age
      const roll=spread*(8.2*Math.sin(born*2.6)+3*Math.cos(born*4.35+.5*age))
      const radius=2.55+age*(1.62+.5*Math.sin(born*3.6))
      const opacity=(1-age/7.25)**1.28*(.8+.2*Math.sin(born*4.2))/radius
      // The narrow fringe peels away from the hot core and rolls back into it.
      const curl=born*3.8+age*1.1
      for(let strand=0;strand<2;strand++){
        const cx=369.5-x0+drift+roll+strand*spread*radius*Math.sin(curl)
        const cy=479-y0-lift+strand*spread*radius*.6*Math.cos(curl)
        const r=radius*(strand ? .52 : 1)
        for(let y=Math.max(0,Math.floor(cy-r));y<=Math.min(cy+r,479-y0);y++){
          for(let x=Math.floor(cx-r);x<=cx+r;x++){
            const d=((x-cx)**2+(y-cy)**2)/(r*r)
            if(d<1) density[y*w+x]+=opacity*(strand ? .52 : .88)*(1-d)**2
          }
        }
      }
    }
    for(let i=0;i<density.length;i++){
      if(density[i]<.02) continue
      // A few discrete values and advected flecks keep the same pixel grain
      // as the surrounding blue forest, including where the smoke breaks up.
      const x=i%w, y=Math.floor(i/w)+Math.floor(time*19)
      const grain=Math.sin(x*2.4+y*1.7)*.12+Math.sin(x*1.4-y*.9)*.18
      const alpha=Math.round(Math.min(.67,density[i]*(1.44+grain))*13)/13
      const p=i*4
      frame.data[p]+=alpha*(199-frame.data[p])
      frame.data[p+1]+=alpha*(220-frame.data[p+1])
      frame.data[p+2]+=alpha*(242-frame.data[p+2])
    }
    // Brighten only the amber panes, retaining the dark mullions and trim.
    const fire=.09*Math.sin(time*3.2)+.045*Math.sin(time*5.31)
    for(let y=499;y<=544;y++){
      for(let x=317;x<396;x++){
        const p=((y-y0)*w+x-x0)*4
        if(y>=530){
          // Light spills onto just the warm pixels on the bank below the door.
          const reflected=Math.max(0,source[p]-.55*source[p+2])
          frame.data[p]+=reflected*fire*1.5
          frame.data[p+1]+=reflected*fire
          continue
        }
        if(source[p]<145 || source[p]<source[p+2]*1.5) continue
        frame.data[p]+=source[p]*fire
        frame.data[p+1]+=source[p+1]*fire*1.5
      }
    }
    ctx.putImageData(frame,x0,y0)
  }
}

// The high-resolution fir has its own blue sky between the needles. Match
// those pixels to the panorama once, tapering at the painted mountain ridge.
function blendCrown(fir:HTMLImageElement) {
  const ctx=surface(fir.naturalWidth,fir.naturalHeight)
  ctx.drawImage(fir,0,0)
  const crown=ctx.getImageData(300,240,400,320)
  const rgb=crown.data
  for(let x=0;x<crown.width;x++){
    const ridge=471+.46*Math.max(0,Math.abs(x-196)-40)
    for(let y=0;y<crown.height;y++){
      const p=4*(y*crown.width+x)
      const r=rgb[p], g=rgb[p+1], b=rgb[p+2]
      // Snow is nearly neutral. The green needles and gold lights also
      // have little excess blue, so they keep their original colors.
      const sky=Math.min(1,Math.max(0,(b-r-22)/78))
      const mix=sky*Math.min(1,Math.max(0,(ridge+5-(y+240))/12))
      rgb[p]+=mix*(.14*b-.62*r)
      rgb[p+1]-=mix*.66*g
      rgb[p+2]-=mix*.44*b
    }
  }
  ctx.putImageData(crown,300,240)
  ctx.canvas.setAttribute('role','img')
  ctx.canvas.setAttribute('aria-label',fir.alt)
  fir.replaceWith(ctx.canvas)
}

export function forestMotion() {
  const fir=document.querySelector<HTMLImageElement>('#fir img')!
  if(fir.complete && fir.naturalWidth) blendCrown(fir)
  else fir.addEventListener('load',()=>blendCrown(fir),{once:true})
  const host=document.getElementById('valley')!
  const image=host.querySelector('img')!
  host.style.backgroundImage='url("'+image.src+'")'
  const ctx=surface(1,1)
  host.append(ctx.canvas)
  const sprites:ReturnType<typeof branchSprite>[]=[]
  let smoke:ReturnType<typeof chimney>
  return (time:number,width:number)=>{
    if(!image.complete || !image.naturalWidth) return
    if(!sprites.length){
      ctx.canvas.width=image.naturalWidth
      ctx.canvas.height=image.naturalHeight
      ctx.imageSmoothingEnabled=false
      for(const branch of foreground) sprites.push(branchSprite(image,branch))
      smoke=chimney(image)
    }
    ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
    if(!time || width<510) return
    if(width>1810) smoke(ctx,time)
    for(const sprite of sprites) sprite(ctx,time)
  }
}
