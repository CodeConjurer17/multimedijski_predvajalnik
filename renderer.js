let currentItems = []

const defaultItems = [
    {
        title: 'Bohemian Rhapsody',
        artist: 'Queen',
        album: 'A Night at the Opera',
        year: 1975,
        duration: '5:54',
        genre: 'Rock',
        type: 'audio',
        file: null,
    },
    {
        title: 'Interstellar Theme',
        artist: 'Hans Zimmer',
        album: 'Interstellar OST',
        year: 2014,
        duration: '4:25',
        genre: 'Soundtrack',
        type: 'audio',
        file: null,
    },
    {
        title: 'Big Buck Bunny',
        artist: 'Blender Foundation',
        album: 'Open Movies',
        year: 2008,
        duration: '9:56',
        genre: 'Animation',
        type: 'video',
        file: 'media/Rick.mp4',
    },
]

const playlist = document.getElementById('playlist')
const nowTitle = document.getElementById('now-title')
const nowArtist = document.getElementById('now-artist')
const videoPlayer = document.getElementById('video-player')

let isPlaying = false
let isRepeat = false

/* ── Voice state ─────────────────────────────────────────────────────────── */

let voiceState = 'idle'
let recognition = null
let isListening = false

const synth = window.speechSynthesis

const commands = {
    idle: [
        { cmd: 'predvajaj', desc: 'Predvajaj prvi element' },
        { cmd: 'naprej', desc: 'Naslednji element' },
        { cmd: 'nazaj', desc: 'Prejšnji element' },
        { cmd: 'premešaj', desc: 'Premeša seznam' },
        { cmd: 'nastavitve', desc: 'Odpri nastavitve' },
    ],
    playing: [
        { cmd: 'ustavi', desc: 'Ustavi predvajanje' },
        { cmd: 'naprej', desc: 'Naslednji element' },
        { cmd: 'nazaj', desc: 'Prejšnji element' },
        { cmd: 'premešaj', desc: 'Premeša seznam' },
        { cmd: 'info', desc: 'Informacije o elementu' },
    ]
}

const updateCommandsPopup = () => {
    const list = document.getElementById('commands-popup-list')
    if (!list) return
    list.innerHTML = ''
    commands[voiceState].forEach(({ cmd, desc }) => {
        const el = document.createElement('div')
        el.className = 'voice-command'
        el.innerHTML = `<strong>${cmd}</strong> — ${desc}`
        list.appendChild(el)
    })
}

const setVoiceState = (state) => {
    voiceState = state
    updateCommandsPopup()
}

const speak = (text) => {
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'sl-SI'
    synth.speak(utterance)
}

/* ── Player helpers ──────────────────────────────────────────────────────── */

const updatePlayBtn = () => {
    const btn = document.querySelector('.center-buttons button:nth-child(2)')
    btn.innerHTML = isPlaying
        ? '<i class="ri-pause-line"></i>'
        : '<i class="ri-play-line"></i>'
}

const playItem = (item, card) => {
    document.querySelectorAll('.playlist-item').forEach(c => c.classList.remove('active', 'playing'))
    card.classList.add('playing')
    nowTitle.textContent = item.title
    nowArtist.textContent = item.artist
    setVoiceState('playing')

    if (item.file) {
        videoPlayer.src = item.file
        videoPlayer.style.display = 'block'
        videoPlayer.play()
        isPlaying = true
    } else {
        videoPlayer.style.display = 'none'
        videoPlayer.pause()
        videoPlayer.src = ''
        isPlaying = false
    }
    updatePlayBtn()
}

/* ── Playlist ────────────────────────────────────────────────────────────── */

const renderPlaylist = (items) => {
    playlist.innerHTML = ''

    items.forEach(item => {
        const card = document.createElement('div')
        card.className = 'playlist-item'
        card.innerHTML = `
            <div class="card-thumb">🎵</div>
            <div class="card-info">
                <div class="card-title">${item.title}</div>
                <div class="card-artist">${item.artist}</div>
                <div class="card-meta">${item.genre} · ${item.year}</div>
                <div class="card-duration">${item.duration}</div>
            </div>
        `

        card.addEventListener('click', () => {
            document.querySelectorAll('.playlist-item').forEach(c => c.classList.remove('active'))
            card.classList.add('active')
        })

        card.addEventListener('dblclick', () => {
            playItem(item, card)
        })

        playlist.appendChild(card)
    })
}

/* ── Filter and sort ─────────────────────────────────────────────────────── */

const applyFilterAndSort = () => {
    const query = document.getElementById('search-input').value
    const filterAttr = document.getElementById('filter-attr').value
    const caseSensitive = document.getElementById('case-sensitive').checked
    const sortAttr = document.getElementById('sort-attr').value
    const sortDir = document.getElementById('sort-dir').value

    let result = currentItems.filter(item => {
        const value = String(item[filterAttr] || '')
        const q = caseSensitive ? query : query.toLowerCase()
        const v = caseSensitive ? value : value.toLowerCase()
        return v.includes(q)
    })

    if (sortAttr) {
        result = result.sort((a, b) => {
            const valA = String(a[sortAttr] || '')
            const valB = String(b[sortAttr] || '')
            const cmp = valA.localeCompare(valB, undefined, { numeric: true })
            return sortDir === 'asc' ? cmp : -cmp
        })
    }

    renderPlaylist(result)
}

/* ── Init ────────────────────────────────────────────────────────────────── */

currentItems = [...defaultItems]
renderPlaylist(currentItems)
updateCommandsPopup()

/* ── Filter/sort listeners ───────────────────────────────────────────────── */

document.getElementById('search-input').addEventListener('input', applyFilterAndSort)
document.getElementById('filter-attr').addEventListener('change', applyFilterAndSort)
document.getElementById('case-sensitive').addEventListener('change', applyFilterAndSort)
document.getElementById('sort-attr').addEventListener('change', applyFilterAndSort)
document.getElementById('sort-dir').addEventListener('change', applyFilterAndSort)

/* ── Settings / load ─────────────────────────────────────────────────────── */

document.getElementById('settings-btn').addEventListener('click', () => {
    window.electronAPI.openSettings()
})

window.electronAPI.onThemeChanged((theme) => {
    document.getElementById('theme-stylesheet').href = 'styles/' + theme + '.css'
})

document.getElementById('load-btn').addEventListener('click', () => {
    window.electronAPI.openFileDialog()
})

window.electronAPI.onFileSelected((data) => {
    currentItems = [...data]
    applyFilterAndSort()
})

window.electronAPI.onFileInvalid(() => {
    alert('Napaka: Datoteka ne vsebuje ustreznih podatkov. Ohranjam trenutne podatke.')
})

/* ── Commands popup ──────────────────────────────────────────────────────── */

document.getElementById('commands-btn').addEventListener('click', (e) => {
    const popup = document.getElementById('commands-popup')
    popup.classList.toggle('hidden')
    e.stopPropagation()
})

document.addEventListener('click', () => {
    document.getElementById('commands-popup').classList.add('hidden')
})

/* ── Video events ────────────────────────────────────────────────────────── */

videoPlayer.addEventListener('ended', () => {
    if (isRepeat) {
        videoPlayer.play()
    } else {
        document.querySelector('.center-buttons button:nth-child(3)').click()
    }
})

/* ── Playback buttons ────────────────────────────────────────────────────── */

document.querySelector('.center-buttons button:nth-child(1)').addEventListener('click', () => {
    const items = document.querySelectorAll('.playlist-item')
    const active = document.querySelector('.playlist-item.active, .playlist-item.playing')
    const activeIndex = Array.from(items).indexOf(active)
    if (activeIndex > 0) {
        items[activeIndex - 1].dispatchEvent(new MouseEvent('dblclick'))
    } else {
        items[items.length - 1].dispatchEvent(new MouseEvent('dblclick'))
    }
})

document.querySelector('.center-buttons button:nth-child(2)').addEventListener('click', () => {
    const playing = document.querySelector('.playlist-item.playing')
    if (!playing) {
        const first = document.querySelector('.playlist-item')
        if (first) first.dispatchEvent(new MouseEvent('dblclick'))
    } else if (isPlaying) {
        videoPlayer.pause()
        isPlaying = false
        updatePlayBtn()
    } else {
        videoPlayer.play()
        isPlaying = true
        updatePlayBtn()
    }
})

document.querySelector('.center-buttons button:nth-child(3)').addEventListener('click', () => {
    const items = document.querySelectorAll('.playlist-item')
    const active = document.querySelector('.playlist-item.active, .playlist-item.playing')
    const activeIndex = Array.from(items).indexOf(active)
    if (activeIndex < items.length - 1) {
        items[activeIndex + 1].dispatchEvent(new MouseEvent('dblclick'))
    } else {
        items[0].dispatchEvent(new MouseEvent('dblclick'))
    }
})

/* repeat button */
document.querySelector('.side-buttons button:nth-child(3)').addEventListener('click', () => {
    isRepeat = !isRepeat
    const btn = document.querySelector('.side-buttons button:nth-child(3)')
    btn.style.color = isRepeat ? '#ffcc00' : 'white'
})

/* shuffle button */
document.querySelector('.side-buttons button:nth-child(1)').addEventListener('click', () => {
    const items = document.querySelectorAll('.playlist-item')
    if (items.length > 0) {
        const randomIndex = Math.floor(Math.random() * items.length)
        items[randomIndex].dispatchEvent(new MouseEvent('dblclick'))
    }
})

/* ── Voice recognition ───────────────────────────────────────────────────── */

const handleCommand = (transcript) => {
    const t = transcript.toLowerCase().trim()
    console.log('Prepoznan ukaz:', t)

    if (voiceState === 'idle') {
        if (t.includes('predvajaj')) {
            const first = document.querySelector('.playlist-item')
            if (first) {
                first.dispatchEvent(new MouseEvent('dblclick'))
                speak('Predvajam')
            } else {
                speak('Seznam je prazen')
            }
        } else if (t.includes('naprej')) {
            const items = document.querySelectorAll('.playlist-item')
            if (items.length > 0) {
                items[0].dispatchEvent(new MouseEvent('dblclick'))
                speak('Predvajam prvi element')
            }
        } else if (t.includes('nazaj')) {
            const items = document.querySelectorAll('.playlist-item')
            if (items.length > 0) {
                items[items.length - 1].dispatchEvent(new MouseEvent('dblclick'))
                speak('Predvajam zadnji element')
            }
        } else if (t.includes('premešaj')) {
            currentItems = [...currentItems].sort(() => Math.random() - 0.5)
            applyFilterAndSort()
            speak('Seznam je premešan')
        } else if (t.includes('nastavitve')) {
            window.electronAPI.openSettings()
            speak('Odpiranje nastavitev')
        }

    } else if (voiceState === 'playing') {
        if (t.includes('ustavi')) {
            document.querySelectorAll('.playlist-item').forEach(c => c.classList.remove('active', 'playing'))
            nowTitle.textContent = ''
            nowArtist.textContent = ''
            videoPlayer.pause()
            videoPlayer.src = ''
            videoPlayer.style.display = 'none'
            isPlaying = false
            updatePlayBtn()
            setVoiceState('idle')
            speak('Predvajanje ustavljeno')
        } else if (t.includes('naprej')) {
            document.querySelector('.center-buttons button:nth-child(3)').click()
            speak('Naslednji')
        } else if (t.includes('nazaj')) {
            document.querySelector('.center-buttons button:nth-child(1)').click()
            speak('Prejšnji')
        } else if (t.includes('premešaj')) {
            currentItems = [...currentItems].sort(() => Math.random() - 0.5)
            applyFilterAndSort()
            speak('Seznam je premešan')
        } else if (t.includes('info')) {
            const title = nowTitle.textContent
            const artist = nowArtist.textContent
            speak(`${title} od ${artist}`)
        }
    }
}

const startRecognition = () => {
    recognition = new webkitSpeechRecognition()
    recognition.lang = 'sl-SI'
    recognition.continuous = true
    recognition.interimResults = false

    recognition.onresult = (event) => {
        const transcript = event.results[event.results.length - 1][0].transcript
        handleCommand(transcript)
    }

    recognition.onend = () => {
        if (isListening) recognition.start()
    }

    recognition.start()
}

const stopRecognition = () => {
    if (recognition) {
        recognition.stop()
        recognition = null
    }
}

document.getElementById('mic-btn').addEventListener('click', () => {
    isListening = !isListening
    const btn = document.getElementById('mic-btn')

    if (isListening) {
        btn.classList.add('active')
        startRecognition()
        speak('Mikrofon vklopljen')
    } else {
        btn.classList.remove('active')
        stopRecognition()
        speak('Mikrofon izklopljen')
    }
})