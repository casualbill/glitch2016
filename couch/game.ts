/// <reference path="couch.d.ts" />

const loadingScreen = <HTMLElement>document.getElementById('load')
const startScreen = <HTMLElement>document.getElementById('home')
const gameModesScreen = <HTMLElement>document.getElementById('game-modes')
const modeInfoScreen = <HTMLElement>document.getElementById('mode-info')
const modeTitle = <HTMLElement>document.getElementById('mode-title')
const modeDescription = <HTMLElement>document.getElementById('mode-description')
const timeOptions = <HTMLElement>document.getElementById('time-options')
const backToModesButton = <HTMLElement>document.getElementById('back-to-modes')
const startGameButton = <HTMLElement>document.getElementById('start-game')
const endScreen = <HTMLElement>document.getElementById('end')
const resetButton = <HTMLElement>document.getElementById('reset')

// 游戏模式
enum GameMode {
    Score,
    Endless,
    Time
}

// 游戏状态
let currentGameMode: GameMode | null = null
let currentTimeLimit: number = 0 // 秒
let startTime: number = 0
let elapsedTime: number = 0
let score: number = 0
let mergeCount: number = 0

// 模式选项元素
const modeScoreButton = <HTMLElement>document.getElementById('mode-score')
const modeEndlessButton = <HTMLElement>document.getElementById('mode-endless')
const modeTimeButton = <HTMLElement>document.getElementById('mode-time')

// 时间选项元素
const time1Button = <HTMLElement>document.getElementById('time-1')
const time3Button = <HTMLElement>document.getElementById('time-3')
const time5Button = <HTMLElement>document.getElementById('time-5')
const time10Button = <HTMLElement>document.getElementById('time-10')

startScreen.addEventListener('mousedown', cancel)
startScreen.addEventListener('touchstart', cancel)

// 游戏模式选择事件
modeScoreButton.addEventListener('mousedown', () => showModeInfo(GameMode.Score))
modeScoreButton.addEventListener('touchstart', () => showModeInfo(GameMode.Score))

modeEndlessButton.addEventListener('mousedown', () => showModeInfo(GameMode.Endless))
modeEndlessButton.addEventListener('touchstart', () => showModeInfo(GameMode.Endless))

modeTimeButton.addEventListener('mousedown', () => showModeInfo(GameMode.Time))
modeTimeButton.addEventListener('touchstart', () => showModeInfo(GameMode.Time))

// 模式信息界面事件
backToModesButton.addEventListener('mousedown', backToModes)
backToModesButton.addEventListener('touchstart', backToModes)

startGameButton.addEventListener('mousedown', startGame)
startGameButton.addEventListener('touchstart', startGame)

// 时间选项事件
time1Button.addEventListener('mousedown', () => selectTimeLimit(60))
time1Button.addEventListener('touchstart', () => selectTimeLimit(60))

time3Button.addEventListener('mousedown', () => selectTimeLimit(180))
time3Button.addEventListener('touchstart', () => selectTimeLimit(180))

time5Button.addEventListener('mousedown', () => selectTimeLimit(300))
time5Button.addEventListener('touchstart', () => selectTimeLimit(300))

time10Button.addEventListener('mousedown', () => selectTimeLimit(600))
time10Button.addEventListener('touchstart', () => selectTimeLimit(600))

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

function showModeInfo(mode: GameMode) {
    currentGameMode = mode
    gameModesScreen.style.display = 'none'
    modeInfoScreen.style.display = 'block'
    timeOptions.style.display = 'none'
    startGameButton.style.display = 'none'

    switch (mode) {
        case GameMode.Score:
            modeTitle.textContent = '计分赛'
            modeDescription.textContent = '在限定时间内尽可能获得高分，时间结束后根据得分排名或达到目标分数判定胜负。'
            timeOptions.style.display = 'block'
            break
        case GameMode.Endless:
            modeTitle.textContent = '无尽模式'
            modeDescription.textContent = '游戏持续进行直到玩家无法继续移动或物体堆积至顶部，无时间限制，玩家可以无限次移动，适合探索和练习。'
            startGameButton.style.display = 'block'
            break
        case GameMode.Time:
            modeTitle.textContent = '时间赛'
            modeDescription.textContent = '设置时间限制，玩家需要在限定时间内尽可能多地合并方块，时间结束后根据合并次数和得分综合判定成绩。'
            timeOptions.style.display = 'block'
            break
    }
}

function backToModes() {
    gameModesScreen.style.display = 'block'
    modeInfoScreen.style.display = 'none'
    currentGameMode = null
    currentTimeLimit = 0
}

function selectTimeLimit(seconds: number) {
    currentTimeLimit = seconds
    startGameButton.style.display = 'block'
}

function startGame() {
    if (!currentGameMode) return

    container.removeChild(startScreen)

    aa.play('new')

    if ((isMobile || cscale > 1) && document.body.requestFullscreen) {
        document.body.requestFullscreen()
    }

    // 初始化游戏状态
    score = 0
    mergeCount = 0
    startTime = Date.now()
    elapsedTime = 0

    // 开始计时（如果需要）
    if (currentGameMode !== GameMode.Endless) {
        startTimer()
    }
}

function startTimer() {
    const timerInterval = setInterval(() => {
        elapsedTime = Date.now() - startTime
        const remainingTime = currentTimeLimit - Math.floor(elapsedTime / 1000)

        if (remainingTime <= 0) {
            clearInterval(timerInterval)
            gameover()
        }
    }, 1000)
}

function gameover() {
    endScreen.style.display = 'block'

    // 保存最佳成绩
    saveBestScore()

    aa.play('win')
}

function saveBestScore() {
    const bestScores = JSON.parse(localStorage.getItem('bestScores') || '{}')
    const key = GameMode[currentGameMode!]
    const currentResult = {
        score,
        mergeCount,
        time: elapsedTime,
        date: new Date().toISOString()
    }

    if (!bestScores[key] || currentResult.score > bestScores[key].score) {
        bestScores[key] = currentResult
        localStorage.setItem('bestScores', JSON.stringify(bestScores))
    }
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

    // 重置游戏状态
    currentGameMode = null
    currentTimeLimit = 0
    score = 0
    mergeCount = 0
    startTime = 0
    elapsedTime = 0
}

// 增加得分和合并次数
function addScore(points: number) {
    score += points
    mergeCount++
}

// 获取剩余时间（秒）
function getRemainingTime(): number {
    if (currentGameMode === GameMode.Endless) return -1
    const remaining = currentTimeLimit - Math.floor((Date.now() - startTime) / 1000)
    return Math.max(0, remaining)
}

// 获取当前游戏状态
function getGameState() {
    return {
        mode: currentGameMode,
        score,
        mergeCount,
        remainingTime: getRemainingTime(),
        elapsedTime: Math.floor(elapsedTime / 1000)
    }
}
