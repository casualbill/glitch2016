/// <reference path="couch.d.ts" />

let music: HTMLAudioElement | null = null

function initMusic() {
    const synth = new sonant
    for (let i = 0; i < 8; ++i) {
        synth.generate(i)
    }
    music = synth.createAudio()
    music.loop = true
    music.volume = 0.9
}

if (!isMobile) {
    try {
        initMusic()
    }
    catch (err) {
    }
}


function initMainMenu() {
    if (isMobile) document.body.className = 'mobile'

    const musicToggle = <HTMLInputElement>document.getElementById('m')
    const soundToggle = <HTMLInputElement>document.getElementById('s')
    const qualityToggle = <HTMLInputElement>document.getElementById('q')

    musicToggle.addEventListener('change', event => {
        if (!music) return

        if (musicToggle.checked) {
            music.currentTime = 0
            music.play()
        }
        else music.pause()
    })

    soundToggle.addEventListener('change', event => {
        aa.on = soundToggle.checked
    })

    const _cpaint = Cushion.prototype.paint
    const _cpaintLow = Cushion.prototype.paintLow
    const _ppaint = Piece.prototype.paint
    const _ppaintLow = Piece.prototype.paintLow

    if (isMobile) {
        qualityToggle.checked = false
        Cushion.prototype.paint = _cpaintLow
        Piece.prototype.paint = _ppaintLow
    }

    qualityToggle.addEventListener('change', event => {
        Cushion.prototype.paint = qualityToggle.checked ? _cpaint : _cpaintLow
        Piece.prototype.paint = qualityToggle.checked ? _ppaint : _ppaintLow
        paintBackground()
    })

    // Weather settings
    const weatherToggle = <HTMLInputElement>document.getElementById('w')
    const weatherSelect = <HTMLSelectElement>document.getElementById('weatherSelect')

    // Load saved weather settings
    loadWeatherSettings()

    // Update UI with saved settings
    weatherToggle.checked = weatherEnabled
    weatherSelect.value = currentWeather

    weatherToggle.addEventListener('change', event => {
        weatherEnabled = weatherToggle.checked
        if (weatherEnabled) {
            applyWeatherParams()
        } else {
            // Reset to default sunny weather when disabled
            backcanvas.style.background = weatherTypes['sunny'].backgroundColor
            backcontext.shadowBlur = weatherTypes['sunny'].shadowBlur
            particles = []
        }
        saveWeatherSettings()
    })

    weatherSelect.addEventListener('change', event => {
        switchWeather(weatherSelect.value)
        saveWeatherSettings()
    })

    // Add keyboard shortcut for cycling weather (F2)
    document.addEventListener('keydown', event => {
        if (event.key === 'F2') {
            event.preventDefault()
            cycleWeather()
            // Update UI
            weatherSelect.value = currentWeather
            saveWeatherSettings()
        }
    })

    container.removeChild(loadingScreen)
    if (music) music.play()
}

handleResize()

initMainMenu()
init()
initBackground()

requestAnimationFrame(mainloop)
paintBackground()
