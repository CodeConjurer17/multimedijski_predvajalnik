const { test, expect, _electron: electron } = require('@playwright/test')
const fs = require('fs')
const os = require('os')
const path = require('path')

let electronApp
let window

test.beforeEach(async () => {
        const savedPath = path.join(os.homedir(), '.config', 'multim_prev', 'lastFile.json')
    if (fs.existsSync(savedPath)) {
        fs.unlinkSync(savedPath)
    }
    
    electronApp = await electron.launch({ args: ['.'] })
    window = await electronApp.firstWindow()
    await window.waitForLoadState('domcontentloaded')
})

test.afterEach(async () => {
    await electronApp.close()
})

/* filter tests */

test('filtriranje po naslovu najde pravi element', async () => {
    await window.fill('#search-input', 'Bohemian')
    const items = await window.$$('.playlist-item')
    expect(items.length).toBe(1)
    const title = await window.textContent('.card-title')
    expect(title).toContain('Bohemian')
})

test('filtriranje po izvajalcu najde pravi element', async () => {
    await window.selectOption('#filter-attr', 'artist')
    await window.fill('#search-input', 'Zimmer')
    const items = await window.$$('.playlist-item')
    expect(items.length).toBe(1)
    const artist = await window.textContent('.card-artist')
    expect(artist).toContain('Zimmer')
})

test('filtriranje brez ločevanja velikih in malih črk deluje', async () => {
    await window.fill('#search-input', 'bohemian')
    const itemsInsensitive = await window.$$('.playlist-item')
    expect(itemsInsensitive.length).toBe(1)

    await window.check('#case-sensitive')
    await window.fill('#search-input', 'bohemian')
    const itemsSensitive = await window.$$('.playlist-item')
    expect(itemsSensitive.length).toBe(0)
})

test('sortiranje po naslovu naraščajoče deluje', async () => {
    await window.selectOption('#sort-attr', 'title')
    await window.selectOption('#sort-dir', 'asc')
    const titles = await window.$$eval('.card-title', els => els.map(e => e.textContent))
    const sorted = [...titles].sort()
    expect(titles).toEqual(sorted)
})

test('sortiranje po letu padajoče deluje', async () => {
    await window.selectOption('#sort-attr', 'year')
    await window.selectOption('#sort-dir', 'desc')
    const metas = await window.$$eval('.card-meta', els => els.map(e => e.textContent))
    const years = metas.map(m => parseInt(m.split('·')[1].trim()))
    const sorted = [...years].sort((a, b) => b - a)
    expect(years).toEqual(sorted)
})

/* other tests */

test('klik na element prikaže naslov in izvajalca', async () => {
    await window.click('.playlist-item')
    const title = await window.textContent('#now-title')
    const artist = await window.textContent('#now-artist')
    expect(title.length).toBeGreaterThan(0)
    expect(artist.length).toBeGreaterThan(0)
})

test('nastavitve okno se odpre ob kliku', async () => {
    await window.click('#settings-btn')
    await electronApp.waitForEvent('window')
    const windows = electronApp.windows()
    expect(windows.length).toBe(2)
})