/// <reference path="./couch.d.ts" />

// 添加Math.log10和Math.log2的polyfill
if (!Math.log10) {
    Math.log10 = function(x) {
        return Math.log(x) / Math.LN10;
    };
}
if (!Math.log2) {
    Math.log2 = function(x) {
        return Math.log(x) / Math.LN2;
    };
}

// 从AAudio.ts中复制isMobile变量的声明
const isMobile = navigator.userAgent.match(/Android|iPhone|iPad/i) != null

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

    // Gravity field toggle
    const gravityToggle = <HTMLInputElement>document.getElementById('g')
    gravityToggle.addEventListener('change', event => {
        GravityField.active = gravityToggle.checked
    })
    GravityField.active = gravityToggle.checked

    container.removeChild(loadingScreen)
    if (music) music.play()
}

// 修复变量声明顺序：先初始化再使用
init()
initBackground()
initMainMenu()
handleResize()

requestAnimationFrame(mainloop)
paintBackground()
