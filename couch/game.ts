/// <reference path="couch.d.ts" />

const loadingScreen = <HTMLElement>document.getElementById('load')
const startScreen = <HTMLElement>document.getElementById('home')
const startButton = <HTMLElement>document.getElementById('start')
const endScreen = <HTMLElement>document.getElementById('end')
const resetButton = <HTMLElement>document.getElementById('reset')
const multiplayerScreen = <HTMLElement>document.getElementById('multiplayer-screen')
const gameModeScreen = <HTMLElement>document.getElementById('game-mode-screen')
const timeSelectScreen = <HTMLElement>document.getElementById('time-select-screen')
const pauseScreen = <HTMLElement>document.getElementById('pause-screen')
const scoreBoard = <HTMLElement>document.getElementById('score-board')
const pauseButton = <HTMLElement>document.getElementById('pause-button')
const multiplayerButton = <HTMLElement>document.getElementById('multiplayer')
const singleplayerStartButton = <HTMLElement>document.getElementById('singleplayer-start')
const multiplayerStartButton = <HTMLElement>document.getElementById('multiplayer-start')
const timedModeButton = <HTMLElement>document.getElementById('timed-mode')
const infiniteModeButton = <HTMLElement>document.getElementById('infinite-mode')
const time1Button = <HTMLElement>document.getElementById('time-1')
const time3Button = <HTMLElement>document.getElementById('time-3')
const time5Button = <HTMLElement>document.getElementById('time-5')
const resumeButton = <HTMLElement>document.getElementById('resume-button')
const player1ScoreElement = <HTMLElement>document.getElementById('player1-score')
const player2ScoreElement = <HTMLElement>document.getElementById('player2-score')
const rankingsElement = <HTMLElement>document.getElementById('rankings')

startScreen.addEventListener('mousedown', cancel)
startScreen.addEventListener('touchstart', cancel)

startButton.addEventListener('mousedown', startSingleplayer)
startButton.addEventListener('touchstart', startSingleplayer)

endScreen.addEventListener('mousedown', cancel)
endScreen.addEventListener('touchstart', cancel)

resetButton.addEventListener('mousedown', reset)
resetButton.addEventListener('touchstart', reset)

multiplayerScreen.addEventListener('mousedown', cancel)
multiplayerScreen.addEventListener('touchstart', cancel)

gameModeScreen.addEventListener('mousedown', cancel)
gameModeScreen.addEventListener('touchstart', cancel)

timeSelectScreen.addEventListener('mousedown', cancel)
timeSelectScreen.addEventListener('touchstart', cancel)

pauseScreen.addEventListener('mousedown', cancel)
pauseScreen.addEventListener('touchstart', cancel)

multiplayerButton.addEventListener('mousedown', showMultiplayerScreen)
multiplayerButton.addEventListener('touchstart', showMultiplayerScreen)

singleplayerStartButton.addEventListener('mousedown', startSingleplayer)
singleplayerStartButton.addEventListener('touchstart', startSingleplayer)

multiplayerStartButton.addEventListener('mousedown', showGameModeScreen)
multiplayerStartButton.addEventListener('touchstart', showGameModeScreen)

timedModeButton.addEventListener('mousedown', showTimeSelectScreen)
timedModeButton.addEventListener('touchstart', showTimeSelectScreen)

infiniteModeButton.addEventListener('mousedown', startInfiniteMode)
infiniteModeButton.addEventListener('touchstart', startInfiniteMode)

time1Button.addEventListener('mousedown', () => startTimedMode(60))
time1Button.addEventListener('touchstart', () => startTimedMode(60))

time3Button.addEventListener('mousedown', () => startTimedMode(180))
time3Button.addEventListener('touchstart', () => startTimedMode(180))

time5Button.addEventListener('mousedown', () => startTimedMode(300))
time5Button.addEventListener('touchstart', () => startTimedMode(300))

pauseButton.addEventListener('mousedown', togglePause)
pauseButton.addEventListener('touchstart', togglePause)

resumeButton.addEventListener('mousedown', togglePause)
resumeButton.addEventListener('touchstart', togglePause)

function cancel(event: Event) {
    const target = <HTMLElement>event.target
    if (target.tagName != 'INPUT' && target.tagName != 'LABEL') {
        event.preventDefault()
        event.stopPropagation()
    }
}

function showMultiplayerScreen() {
    startScreen.style.display = 'none'
    multiplayerScreen.style.display = 'block'
}

function showGameModeScreen() {
    multiplayerScreen.style.display = 'none'
    gameModeScreen.style.display = 'block'
}

function showTimeSelectScreen() {
    gameModeScreen.style.display = 'none'
    timeSelectScreen.style.display = 'block'
}

function startSingleplayer() {
    startScreen.style.display = 'none'
    multiplayerScreen.style.display = 'none'
    gameModeScreen.style.display = 'none'
    timeSelectScreen.style.display = 'none'
    scoreBoard.style.display = 'none'
    pauseButton.style.display = 'none'
    
    container.removeChild(startScreen)

    aa.play('new')

    if ((isMobile || cscale > 1) && document.body.requestFullscreen) {
        document.body.requestFullscreen()
    }
    
    resetGame()
    bodies = []
    vertices = []
    constraints = []
    draggingPoint = null
    pointer.dragging = false
    init()
}

function startInfiniteMode() {
    startScreen.style.display = 'none'
    multiplayerScreen.style.display = 'none'
    gameModeScreen.style.display = 'none'
    timeSelectScreen.style.display = 'none'
    scoreBoard.style.display = 'block'
    pauseButton.style.display = 'block'
    
    aa.play('new')

    if ((isMobile || cscale > 1) && document.body.requestFullscreen) {
        document.body.requestFullscreen()
    }
    
    resetGame()
    bodies = []
    vertices = []
    constraints = []
    draggingPoint = null
    pointer.dragging = false
    initMultiplayer(2, 'infinite')
}

function startTimedMode(seconds: number) {
    startScreen.style.display = 'none'
    multiplayerScreen.style.display = 'none'
    gameModeScreen.style.display = 'none'
    timeSelectScreen.style.display = 'none'
    scoreBoard.style.display = 'block'
    pauseButton.style.display = 'block'
    
    aa.play('new')

    if ((isMobile || cscale > 1) && document.body.requestFullscreen) {
        document.body.requestFullscreen()
    }
    
    resetGame()
    bodies = []
    vertices = []
    constraints = []
    draggingPoint = null
    pointer.dragging = false
    initMultiplayer(2, 'timed', seconds)
}

function gameover() {
    endScreen.style.display = 'block'

    aa.play('win')
}

// Import functions from main.ts
declare function initMultiplayer(playerCount: number, type: 'timed' | 'infinite', time?: number): void
declare function resetGame(): void
// declare let isPaused: boolean

function reset() {
    endScreen.style.display = 'none'
    pauseScreen.style.display = 'none'
    scoreBoard.style.display = 'none'
    pauseButton.style.display = 'none'

    aa.play('new')

    bodies = []
    vertices = []
    constraints = []

    draggingPoint = null
    pointer.dragging = false

    init()
}

function togglePause() {
    if (isPaused) {
        isPaused = false
        pauseScreen.style.display = 'none'
    } else {
        isPaused = true
        pauseScreen.style.display = 'block'
    }
}

function updateScores(scores: number[]) {
    player1ScoreElement.textContent = `Player 1: ${scores[0]}`
    player2ScoreElement.textContent = `Player 2: ${scores[1]}`
    
    // Sort players by score
    const playerScores = [
        { name: 'Player 1', score: scores[0] },
        { name: 'Player 2', score: scores[1] }
    ]
    
    playerScores.sort((a, b) => b.score - a.score)
    
    rankingsElement.textContent = `Rankings: ${playerScores[0].name} (${playerScores[0].score}), ${playerScores[1].name} (${playerScores[1].score})`
}

function showGameResults(winner: string, scores: number[]) {
    endScreen.innerHTML = `
        <h1>${winner} Wins!</h1>
        <p>Player 1: ${scores[0]}</p>
        <p>Player 2: ${scores[1]}</p>
        <div id=reset>PLAY AGAIN</div>
    `
    endScreen.style.display = 'block'
    aa.play('win')
}
