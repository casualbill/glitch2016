/// <reference path="couch.d.ts" />
/// <reference path="music/sonant.d.ts" />

let music: HTMLAudioElement | null = null

function initMusic() {
    const synth = new sonant
    for (let i = 0; i < 8; ++i) {
        synth.generate(i)
    }
    music = synth.createAudio()
    if (music) {
        music.loop = true
        music.volume = 0.9
    }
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

    // Shape selector
    const shapeOptions = document.querySelectorAll('.shape-option')
    shapeOptions.forEach(option => {
        option.addEventListener('click', () => {
            // Remove active class from all options
            shapeOptions.forEach(opt => opt.classList.remove('active'))
            // Add active class to selected option
            option.classList.add('active')
            // Update current shape
            const shape = option.getAttribute('data-shape') as Shape
            currentShape = shape
        })
    })
    // Set initial active shape
    const initialShapeOption = document.querySelector('.shape-option[data-shape="circle"]')
    if (initialShapeOption) {
        initialShapeOption.classList.add('active')
    }

    container.removeChild(loadingScreen)
    if (music) music.play()
}

handleResize()

initMainMenu()
init()
initBackground()

requestAnimationFrame(mainloop)
paintBackground()
