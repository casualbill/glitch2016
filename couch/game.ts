/// <reference path="couch.d.ts" />

const loadingScreen = <HTMLElement>document.getElementById('load')
const startScreen = <HTMLElement>document.getElementById('home')
const startButton = <HTMLElement>document.getElementById('start')
const multiplayerButton = <HTMLElement>document.getElementById('multiplayer')
const multiplayerScreen = <HTMLElement>document.getElementById('multiplayer-screen')
const endScreen = <HTMLElement>document.getElementById('end')
const resetButton = <HTMLElement>document.getElementById('reset')
const startMultiplayerButton = <HTMLElement>document.getElementById('start-multiplayer')

startScreen.addEventListener('mousedown', cancel)
startScreen.addEventListener('touchstart', cancel)

startButton.addEventListener('mousedown', start)
startButton.addEventListener('touchstart', start)

multiplayerButton.addEventListener('mousedown', showMultiplayerScreen)
multiplayerButton.addEventListener('touchstart', showMultiplayerScreen)

multiplayerScreen.addEventListener('mousedown', cancel)
multiplayerScreen.addEventListener('touchstart', cancel)

endScreen.addEventListener('mousedown', cancel)
endScreen.addEventListener('touchstart', cancel)

resetButton.addEventListener('mousedown', reset)
resetButton.addEventListener('touchstart', reset)

startMultiplayerButton.addEventListener('mousedown', startMultiplayer)
startMultiplayerButton.addEventListener('touchstart', startMultiplayer)

// Add event listeners for player count selection
const playerOptions = document.querySelectorAll('.player-option')
playerOptions.forEach(option => {
    option.addEventListener('mousedown', () => {
        playerOptions.forEach(opt => opt.classList.remove('active'))
        option.classList.add('active')
    })
})

// Add event listeners for game mode selection
const modeOptions = document.querySelectorAll('.mode-option')
const timedOptions = document.getElementById('timed-options')
modeOptions.forEach(option => {
    option.addEventListener('mousedown', () => {
        modeOptions.forEach(opt => opt.classList.remove('active'))
        option.classList.add('active')
        
        // Show/hide time limit options based on game mode
        if (timedOptions) {
            if (option.getAttribute('data-mode') === 'timed') {
                timedOptions.style.display = 'block'
            } else {
                timedOptions.style.display = 'none'
            }
        }
    })
})

// Add event listeners for time limit selection
const timeOptions = document.querySelectorAll('.time-option')
timeOptions.forEach(option => {
    option.addEventListener('mousedown', () => {
        timeOptions.forEach(opt => opt.classList.remove('active'))
        option.classList.add('active')
    })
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

function showMultiplayerScreen() {
    container.removeChild(startScreen)
    multiplayerScreen.style.display = 'block'
}

function startMultiplayer() {
    multiplayerScreen.style.display = 'none'
    
    // Get selected options
    const selectedPlayerCount = parseInt(document.querySelector('.player-option.active')!.getAttribute('data-count')!)
    const selectedGameMode = document.querySelector('.mode-option.active')!.getAttribute('data-mode')!
    const selectedTimeLimit = parseInt(document.querySelector('.time-option.active')!.getAttribute('data-time')!)
    
    // Initialize multiplayer game with selected options
    initMultiplayerGame(selectedPlayerCount, selectedGameMode, selectedTimeLimit)
    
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

    // Reset to main menu
    startScreen.style.display = 'block'
    multiplayerScreen.style.display = 'none'

    init()
}
