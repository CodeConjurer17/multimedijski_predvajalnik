const setActive = (theme) => {
    document.getElementById('theme-light').classList.toggle('active', theme === 'light')
    document.getElementById('theme-dark').classList.toggle('active', theme === 'dark')
}

document.getElementById('theme-light').addEventListener('click', () => {
    window.electronAPI.setTheme('light')
    setActive('light')
})

document.getElementById('theme-dark').addEventListener('click', () => {
    window.electronAPI.setTheme('dark')
    setActive('dark')
})

window.electronAPI.onThemeChanged((theme) => {
    document.getElementById('theme-stylesheet').href = 'styles/' + theme + '.css'
    setActive(theme)
})

setActive('dark')