import sheet from './design/giftboxes.png?url'

export const wrapping = new Image()
wrapping.src = sheet

// Each gift keeps its slot by photo index, even while the photo is on the tree.
// Coordinates are [distance left of the fire, height above its base, width].
const pile = [
  [66,24,38], [98,17,41], [132,19,40], [164,28,37],
  [81,46,37], [115,44,39], [148,52,38],
  [99,71,36], [134,77,35],
]

export function giftArc(w:number,h:number,base:number) {
  // Scale the pile as a unit so each upper parcel rests on the two below.
  const scale = Math.min(w/390,h/640)
  return pile.map(([left,up,size],i) => {
    const width = size*scale
    // Keep the hit area on the exposed box. The bow and lower point
    // extend past it over adjoining parcels without intercepting taps.
    const height = width*1.12*.8
    const y = base-up*scale
    return {x:w/2-left*scale,y,width,height,depth:i >= 7 ? y+h : y}
  })
}

// The source sheet has a small transparent gutter around each 396 × 456 crop.
const colors = [4,0,1,3,2,4,0,1,5]

export function drawPresent(canvas:HTMLCanvasElement,i:number,seen:boolean) {
  if (!wrapping.naturalWidth) return
  const cell = colors[i]
  canvas.width = 132
  canvas.height = 152
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(wrapping,85+485*(cell%3),33+505*Math.floor(cell/3),396,456,0,0,132,152)
  if (!seen) return

  // Hang a red heart with an ivory border from the right edge of the lid.
  ctx.scale(2.7,2.7)
  ctx.fillStyle = '#ffc151'
  for (let d=0;d<6;d++) ctx.fillRect(29+d,25+d,2,2)
  const heart = ['..444..444..','.4111441114.','412221122214','412322222214',
    '412222222214','.4122222214.','..41222214..','...412214...','....4114....','.....44.....']
  heart.forEach((row,y) => [...row].forEach((pixel,x) => {
    if (pixel==='.') return
    ctx.fillStyle = ['', '#901b3a', '#ed3241', '#ffa795', '#fff8cb'][Number(pixel)]
    ctx.fillRect(29+x,30+y,1,1)
  }))
}
