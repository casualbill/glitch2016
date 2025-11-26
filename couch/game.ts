/// <reference path="couch.d.ts" />

const loadingScreen = <HTMLElement>document.getElementById('load')
const startScreen = <HTMLElement>document.getElementById('home')
const startButton = <HTMLElement>document.getElementById('start')
const multiplayerButton = <HTMLElement>document.getElementById('multiplayer')
const multiplayerSelectScreen = <HTMLElement>document.getElementById('multiplayer-select')
const timedModeButton = <HTMLElement>document.getElementById('mode-timed')
const infiniteModeButton = <HTMLElement>document.getElementById('mode-infinite')
const timedSelectScreen = <HTMLElement>document.getElementById('timed-select')
const duration1Button = <HTMLElement>document.getElementById('duration-1')
const duration3Button = <HTMLElement>document.getElementById('duration-3')
const duration5Button = <HTMLElement>document.getElementById('duration-5')
const backToHomeButton = <HTMLElement>document.getElementById('back-to-home')
const backToMultiplayerButton = <HTMLElement>document.getElementById('back-to-multiplayer')
const endScreen = <HTMLElement>document.getElementById('end')
const resetButton = <HTMLElement>document.getElementById('reset')

startScreen.addEventListener('mousedown', cancel)
startScreen.addEventListener('touchstart', cancel)

startButton.addEventListener('mousedown', start)
startButton.addEventListener('touchstart', start)

multiplayerButton.addEventListener('mousedown', showMultiplayerSelect)
multiplayerButton.addEventListener('touchstart', showMultiplayerSelect)

multiplayerSelectScreen.addEventListener('mousedown', cancel)
multiplayerSelectScreen.addEventListener('touchstart', cancel)

timedModeButton.addEventListener('mousedown', showTimedSelect)
timedModeButton.addEventListener('touchstart', showTimedSelect)

infiniteModeButton.addEventListener('mousedown', startInfiniteMultiplayer)
infiniteModeButton.addEventListener('touchstart', startInfiniteMultiplayer)

timedSelectScreen.addEventListener('mousedown', cancel)
timedSelectScreen.addEventListener('touchstart', cancel)

duration1Button.addEventListener('mousedown', () => startTimedMultiplayer(60))
duration1Button.addEventListener('touchstart', () => startTimedMultiplayer(60))

duration3Button.addEventListener('mousedown', () => startTimedMultiplayer(180))
duration3Button.addEventListener('touchstart', () => startTimedMultiplayer(180))

duration5Button.addEventListener('mousedown', () => startTimedMultiplayer(300))
duration5Button.addEventListener('touchstart', () => startTimedMultiplayer(300))

backToHomeButton.addEventListener('mousedown', showHomeScreen)
backToHomeButton.addEventListener('touchstart', showHomeScreen)

backToMultiplayerButton.addEventListener('mousedown', showMultiplayerSelect)
backToMultiplayerButton.addEventListener('touchstart', showMultiplayerSelect)

endScreen.addEventListener('mousedown', cancel)
endScreen.addEventListener('touchstart', cancel)

resetButton.addEventListener('mousedown', reset)
resetButton.addEventListener('touchstart', reset)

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

function showMultiplayerSelect() {
    startScreen.style.display = 'none'
    multiplayerSelectScreen.style.display = 'block'
}

function showTimedSelect() {
    multiplayerSelectScreen.style.display = 'none'
    timedSelectScreen.style.display = 'block'
}

function showHomeScreen() {
    multiplayerSelectScreen.style.display = 'none'
    timedSelectScreen.style.display = 'none'
    startScreen.style.display = 'block'
}

let gameMode: 'single' | 'multiplayer' = 'single'
let player1Score: number = 0
let player2Score: number = 0

function startInfiniteMultiplayer() {
    container.removeChild(multiplayerSelectScreen)
    aa.play('new')
    gameMode = 'multiplayer'
    player1Score = 0
    player2Score = 0
}

function startTimedMultiplayer(duration: number) {
    container.removeChild(timedSelectScreen)
    aa.play('new')
    gameMode = 'multiplayer'
    player1Score = 0
    player2Score = 0
    // TODO: Implement timer for timed multiplayer mode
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
