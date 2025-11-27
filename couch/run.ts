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
    
    // 添加掉落物体系统设置
    const dropToggle = <HTMLInputElement>document.getElementById('drop')
    const dropSlider = <HTMLInputElement>document.getElementById('dropSlider')
    const dropValue = <HTMLElement>document.getElementById('dropValue')

    musicToggle.addEventListener('change', event => {
        if (!music) return

        if (musicToggle.checked) {
            music.currentTime = 0
            music.play()
        } else music.pause()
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
    
    // 掉落物体系统开关事件
    if (dropToggle) {
        dropToggle.addEventListener('change', event => {
            const enabled = dropToggle.checked
            dropObjectManager.setEnabled(enabled)
            if (dropSlider) dropSlider.disabled = !enabled
        })
    }
    
    // 掉落频率滑块事件
    if (dropSlider && dropValue) {
        dropSlider.addEventListener('input', event => {
            const value = parseFloat(dropSlider.value)
            dropObjectManager.setDropProbability(value / 100)
            dropValue.textContent = `${value}%`
        })
        
        // 初始化滑块值
        const initialValue = 5
        dropSlider.value = initialValue.toString()
        dropValue.textContent = `${initialValue}%`
        dropObjectManager.setDropProbability(initialValue / 100)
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
