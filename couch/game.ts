/// <reference path="couch.d.ts" />

const loadingScreen = <HTMLElement>document.getElementById('load')
const startScreen = <HTMLElement>document.getElementById('home')
const startButton = <HTMLElement>document.getElementById('start')
const endScreen = <HTMLElement>document.getElementById('end')
const resetButton = <HTMLElement>document.getElementById('reset')
// Add menu element
const menuDiv = <HTMLElement>document.getElementById('menu')

startScreen.addEventListener('mousedown', cancel)
startScreen.addEventListener('touchstart', cancel)

startButton.addEventListener('mousedown', start)
startButton.addEventListener('touchstart', start)

endScreen.addEventListener('mousedown', cancel)
endScreen.addEventListener('touchstart', cancel)

resetButton.addEventListener('mousedown', reset)
resetButton.addEventListener('touchstart', reset)

// Add mouse interaction settings
menuDiv.innerHTML += '<br><input type=checkbox class=opt id=mi checked><label for=mi> Mouse Interaction</label><br>'
menuDiv.innerHTML += '<input type=range class=opt id=ms min=50 max=200 value=100><label for=ms> Mouse Sensitivity: 100%</label>'

const mouseInteractionToggle = <HTMLInputElement>document.getElementById('mi')
const mouseSensitivitySlider = <HTMLInputElement>document.getElementById('ms')
const mouseSensitivityLabel = <HTMLLabelElement>document.querySelector('label[for="ms"]')

// Mouse interaction toggle
mouseInteractionToggle.addEventListener('change', event => {
    mouseInteractionEnabled = mouseInteractionToggle.checked
})

// Mouse sensitivity slider
mouseSensitivitySlider.addEventListener('input', event => {
    mouseSensitivity = parseInt(mouseSensitivitySlider.value) / 100
    mouseSensitivityLabel.textContent = ` Mouse Sensitivity: ${mouseSensitivitySlider.value}%`
})

function cancel(event: Event) {
    const target = <HTMLElement>event.target
    if (target.tagName != 'INPUT' && target.tagName != 'LABEL') {
        event.preventDefault()
        event.stopPropagation()
    }
}

function start() {
    container.removeChild(startScreen)

    aa.play('new')

    if ((isMobile || cscale > 1) && document.body.requestFullscreen) {
        document.body.requestFullscreen()
    }
}

function gameover() {
    endScreen.style.display = 'block'

    aa.play('win')
}

function reset() {
    endScreen.style.display = 'none'

    aa.play('new')

    bodies = []
    vertices = []
    constraints = []

    draggingPoint = null
    pointer.dragging = false

    init()
}
