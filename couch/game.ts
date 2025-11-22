/// <reference path="couch.d.ts" />

const loadingScreen = <HTMLElement>document.getElementById('load')
const startScreen = <HTMLElement>document.getElementById('home')
const startButton = <HTMLElement>document.getElementById('start')
const endScreen = <HTMLElement>document.getElementById('end')
const resetButton = <HTMLElement>document.getElementById('reset')
const modeSelectScreen = <HTMLElement>document.getElementById('mode-select')
const modeInfoScreen = <HTMLElement>document.getElementById('mode-info')
const gameStatsScreen = <HTMLElement>document.getElementById('game-stats')

// Mode elements
const scoreAttackModeButton = <HTMLElement>document.getElementById('score-attack-mode')
const endlessModeButton = <HTMLElement>document.getElementById('endless-mode')
const timeAttackModeButton = <HTMLElement>document.getElementById('time-attack-mode')
const backToHomeButton = <HTMLElement>document.getElementById('back-to-home')
const backToModeSelectButton = <HTMLElement>document.getElementById('back-to-mode-select')
const startGameButton = <HTMLElement>document.getElementById('start-game')

// Stats elements
const currentModeElement = <HTMLElement>document.getElementById('current-mode')
const remainingTimeElement = <HTMLElement>document.getElementById('remaining-time')
const currentScoreElement = <HTMLElement>document.getElementById('current-score')
const mergeCountElement = <HTMLElement>document.getElementById('merge-count')

// Mode info elements
const modeInfoTitle = <HTMLElement>document.getElementById('mode-info-title')
const modeInfoDescription = <HTMLElement>document.getElementById('mode-info-description')
const modeInfoSettings = <HTMLElement>document.getElementById('mode-info-settings')

// Game state
let currentGameMode: 'score-attack' | 'endless' | 'time-attack' | null = null
let gameStartTime: number = 0
let gameEndTime: number = 0
let remainingTime: number = 0
let gameTimer: number | null = null
let currentScore: number = 0
let mergeCount: number = 0
let timeLimit: number = 0

// Best scores
interface BestScores {
    'score-attack': { [timeLimit: number]: number }
    'endless': number
    'time-attack': { [timeLimit: number]: { score: number, merges: number } }
}

let bestScores: BestScores = {
    'score-attack': {},
    'endless': 0,
    'time-attack': {}
}

// Load best scores from localStorage
function loadBestScores() {
    const savedScores = localStorage.getItem('couch2048-best-scores')
    if (savedScores) {
        bestScores = JSON.parse(savedScores)
    }
}

// Save best scores to localStorage
function saveBestScores() {
    localStorage.setItem('couch2048-best-scores', JSON.stringify(bestScores))
}

// Initialize best scores
loadBestScores()

startScreen.addEventListener('mousedown', cancel)
startScreen.addEventListener('touchstart', cancel)

startButton.addEventListener('mousedown', showModeSelect)
startButton.addEventListener('touchstart', showModeSelect)

endScreen.addEventListener('mousedown', cancel)
endScreen.addEventListener('touchstart', cancel)

resetButton.addEventListener('mousedown', reset)
resetButton.addEventListener('touchstart', reset)

// Mode select event listeners
scoreAttackModeButton.addEventListener('mousedown', () => showModeInfo('score-attack'))
scoreAttackModeButton.addEventListener('touchstart', () => showModeInfo('score-attack'))

endlessModeButton.addEventListener('mousedown', () => showModeInfo('endless'))
endlessModeButton.addEventListener('touchstart', () => showModeInfo('endless'))

 timeAttackModeButton.addEventListener('mousedown', () => showModeInfo('time-attack'))
 timeAttackModeButton.addEventListener('touchstart', () => showModeInfo('time-attack'))

backToHomeButton.addEventListener('mousedown', showHomeScreen)
backToHomeButton.addEventListener('touchstart', showHomeScreen)

backToModeSelectButton.addEventListener('mousedown', showModeSelect)
backToModeSelectButton.addEventListener('touchstart', showModeSelect)

startGameButton.addEventListener('mousedown', startGame)
startGameButton.addEventListener('touchstart', startGame)

function cancel(event: Event) {
    const target = <HTMLElement>event.target
    if (target.tagName != 'INPUT' && target.tagName != 'LABEL') {
        event.preventDefault()
        event.stopPropagation()
    }
}

function showHomeScreen() {
    modeSelectScreen.style.display = 'none'
    modeInfoScreen.style.display = 'none'
    startScreen.style.display = 'block'
}

function showModeSelect() {
    startScreen.style.display = 'none'
    modeInfoScreen.style.display = 'none'
    modeSelectScreen.style.display = 'block'
}

function showModeInfo(mode: 'score-attack' | 'endless' | 'time-attack') {
    currentGameMode = mode
    modeSelectScreen.style.display = 'none'
    modeInfoScreen.style.display = 'block'
    
    switch (mode) {
        case 'score-attack':
            modeInfoTitle.textContent = 'Score Attack'
            modeInfoDescription.textContent = 'Score as many points as possible within the time limit. Merge pieces to create higher numbers and earn more points.'
            modeInfoSettings.innerHTML = `
                <label for="score-attack-time">Time Limit:</label>
                <select id="score-attack-time">
                    <option value="60">1 Minute</option>
                    <option value="180" selected>3 Minutes</option>
                    <option value="300">5 Minutes</option>
                    <option value="600">10 Minutes</option>
                </select>
            `
            break
        case 'endless':
            modeInfoTitle.textContent = 'Endless Mode'
            modeInfoDescription.textContent = 'Play indefinitely until you can no longer move pieces or they stack to the top. Perfect for practice and exploration.'
            modeInfoSettings.innerHTML = ''
            break
        case 'time-attack':
            modeInfoTitle.textContent = 'Time Attack'
            modeInfoDescription.textContent = 'Merge as many pieces as possible within the time limit. Both the number of merges and your final score contribute to your overall performance.'
            modeInfoSettings.innerHTML = `
                <label for="time-attack-time">Time Limit:</label>
                <select id="time-attack-time">
                    <option value="60">1 Minute</option>
                    <option value="120" selected>2 Minutes</option>
                    <option value="180">3 Minutes</option>
                    <option value="300">5 Minutes</option>
                </select>
            `
            break
    }
}

function startGame() {
    modeInfoScreen.style.display = 'none'
    gameStatsScreen.style.display = 'block'
    
    // Initialize game state
    currentScore = 0
    mergeCount = 0
    
    // Set time limit based on mode
    switch (currentGameMode) {
        case 'score-attack':
            const scoreAttackTimeSelect = <HTMLSelectElement>document.getElementById('score-attack-time')
            timeLimit = parseInt(scoreAttackTimeSelect.value)
            remainingTime = timeLimit
            break
        case 'endless':
            timeLimit = 0
            remainingTime = 0
            break
        case 'time-attack':
            const timeAttackTimeSelect = <HTMLSelectElement>document.getElementById('time-attack-time')
            timeLimit = parseInt(timeAttackTimeSelect.value)
            remainingTime = timeLimit
            break
    }
    
    // Update stats display
    updateStatsDisplay()
    
    // Start game timer if needed
    if (timeLimit > 0) {
        gameStartTime = Date.now()
        gameTimer = window.setInterval(updateTimer, 1000)
    }
    
    aa.play('new')
    
    if ((isMobile || cscale > 1) && document.body.requestFullscreen) {
        document.body.requestFullscreen()
    }
    
    // Initialize game
    init()
}

function updateTimer() {
    if (remainingTime > 0) {
        remainingTime--
        updateStatsDisplay()
        
        if (remainingTime === 0) {
            endGame()
        }
    }
}

function updateStatsDisplay() {
    currentModeElement.textContent = `Mode: ${currentGameMode === 'score-attack' ? 'Score Attack' : currentGameMode === 'endless' ? 'Endless' : 'Time Attack'}`
    
    if (timeLimit > 0) {
        const minutes = Math.floor(remainingTime / 60)
        const seconds = remainingTime % 60
        remainingTimeElement.textContent = `Time: ${minutes}:${('0' + seconds).slice(-2)}`
    } else {
        remainingTimeElement.textContent = ''
    }
    
    currentScoreElement.textContent = `Score: ${currentScore}`
    
    if (currentGameMode === 'time-attack') {
        mergeCountElement.textContent = `Merges: ${mergeCount}`
    } else {
        mergeCountElement.textContent = ''
    }
}

function addScore(points: number) {
    currentScore += points
    updateStatsDisplay()
}

function incrementMergeCount() {
    mergeCount++
    updateStatsDisplay()
}

function gameover() {
    endGame()
}

function endGame() {
    // Stop game timer
    if (gameTimer) {
        clearInterval(gameTimer)
        gameTimer = null
    }
    
    gameEndTime = Date.now()
    const totalTime = Math.floor((gameEndTime - gameStartTime) / 1000)
    
    // Calculate and save best score
    let isNewBest = false
    let bestScoreInfo = ''
    
    switch (currentGameMode) {
        case 'score-attack':
            if (!bestScores['score-attack'][timeLimit] || currentScore > bestScores['score-attack'][timeLimit]) {
                bestScores['score-attack'][timeLimit] = currentScore
                isNewBest = true
                bestScoreInfo = `New best score: ${currentScore}!`
            } else {
                bestScoreInfo = `Best score: ${bestScores['score-attack'][timeLimit]}`
            }
            break
        case 'endless':
            if (currentScore > bestScores['endless']) {
                bestScores['endless'] = currentScore
                isNewBest = true
                bestScoreInfo = `New best score: ${currentScore}!`
            } else {
                bestScoreInfo = `Best score: ${bestScores['endless']}`
            }
            break
        case 'time-attack':
            if (!bestScores['time-attack'][timeLimit] || 
                currentScore > bestScores['time-attack'][timeLimit].score ||
                (currentScore === bestScores['time-attack'][timeLimit].score && mergeCount > bestScores['time-attack'][timeLimit].merges)) {
                bestScores['time-attack'][timeLimit] = { score: currentScore, merges: mergeCount }
                isNewBest = true
                bestScoreInfo = `New best: ${currentScore} points with ${mergeCount} merges!`
            } else {
                const best = bestScores['time-attack'][timeLimit]
                bestScoreInfo = `Best: ${best.score} points with ${best.merges} merges`
            }
            break
    }
    
    // Save best scores
    saveBestScores()
    
    // Update end screen with game stats
    const endScreenTitle = <HTMLElement>endScreen.querySelector('h1')
    const endScreenText = <HTMLElement>endScreen.querySelector('p')
    
    endScreenTitle.textContent = isNewBest ? 'New Best Score!' : 'Game Over'
    endScreenText.innerHTML = `
        <b>Final Stats:</b><br>
        Mode: ${currentGameMode === 'score-attack' ? 'Score Attack' : currentGameMode === 'endless' ? 'Endless' : 'Time Attack'}<br>
        Score: ${currentScore}<br>
        ${currentGameMode === 'time-attack' ? `Merges: ${mergeCount}<br>` : ''}
        Time: ${Math.floor(totalTime / 60)}:${('0' + (totalTime % 60)).slice(-2)}<br>
        <br>
        ${bestScoreInfo}
    `
    
    endScreen.style.display = 'block'
    gameStatsScreen.style.display = 'none'
    
    aa.play('win')
}

function reset() {
    endScreen.style.display = 'none'
    gameStatsScreen.style.display = 'none'
    
    // Stop game timer if it's running
    if (gameTimer) {
        clearInterval(gameTimer)
        gameTimer = null
    }

    aa.play('new')

    bodies = []
    vertices = []
    constraints = []

    draggingPoint = null
    pointer.dragging = false
    
    // Show home screen
    showHomeScreen()
}
