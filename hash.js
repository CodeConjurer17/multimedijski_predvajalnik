const fs = require('fs')
const crypto = require('crypto')
const path = require('path')
const debPath = path.join(__dirname, 'out', 'make', 'deb', 'x64')
const files = fs.readdirSync(debPath)
const debFile = files.find(f => f.endsWith('.deb'))

if (!debFile) {
    console.log('Nisem našel .deb datoteke!')
    process.exit(1)
}

const fullPath = path.join(debPath, debFile)
const fileBuffer = fs.readFileSync(fullPath)
const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex')

console.log('Datoteka:', debFile)
console.log('SHA-256:', hash)

fs.writeFileSync(path.join(__dirname, 'ElectronAppHash.txt'), hash)
console.log('Hash shranjen v ElectronAppHash.txt')