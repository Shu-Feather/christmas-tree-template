import { constants, copyFileSync, existsSync, mkdirSync } from 'node:fs'

mkdirSync('custom', { recursive: true })
if (!existsSync('custom/tree.json')) {
  copyFileSync('tree.example.json', 'custom/tree.json', constants.COPYFILE_EXCL)
}
console.log('Edit custom/tree.json and add images numbered 1 to 9 in custom/.')
