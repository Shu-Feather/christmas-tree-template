import defaults from './tree.example.json'
import { postcard, star } from './art'

// Only numbered images and the settings file are album inputs.
const custom = import.meta.glob<typeof defaults>('./custom/tree.json', {
  eager: true, import: 'default',
})
const photos = import.meta.glob<string>('./custom/[1-9].{jpg,jpeg,png,webp}', {
  eager: true, query: '?url', import: 'default',
})
export const settings = custom['./custom/tree.json'] ?? defaults

export function album() {
  const { captions, starMessage } = settings
  if (!Array.isArray(captions) || captions.length !== star || captions.some(s => typeof s !== 'string')) {
    throw new Error('Expected nine caption strings in custom/tree.json')
  }
  const gifts = captions.map((line, i) => {
    const id = String(i + 1)
    const matches = Object.keys(photos).filter(path => path.startsWith('./custom/' + id + '.'))
    if (matches.length > 1) throw new Error('Use only one image for gift ' + id)
    const src = photos[matches[0]]
    const title = '第' + id + '份礼物'
    return {id, title, line, src:src ?? postcard(i), illustration:!src, alt:title + (src ? '的照片' : '的圣诞卡')}
  })
  gifts.push({id:'star', title:'树顶的星星', line:starMessage, src:postcard(star), illustration:true, alt:'星光下的红心'})
  return gifts
}
