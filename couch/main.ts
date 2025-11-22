/// <reference path="couch.d.ts" />

let kGravity = 0.6
const kGravityMin = 0.6
const kGravityMax = 2.0
const kGravityIncreaseRate = 0.01
const kGravityDecreaseRate = 0.1
const kAttractiveForce = 0.1
const kNumIterations = 40
const kFriction = 0.9
const kFrictionGround = 0.6
const kForceDrag = 0.24

// 重力增强相关变量
let lastInteractionTime = Date.now()
let gravityBoostActive = false
let gravityBoostProgress = 0

// 参数可调系统相关变量
let bounceCoefficient = 0.7
let pressureThreshold = 100
let gravityIncreaseRate = 0.01
let gravityMax = 2.0
let pressureDecayRate = 0.95

let bodies = [] as Body[]
let vertices = [] as Point[]
let constraints = [] as Constraint[]

let draggingPoint: Point | null = null

const register0 = new Vec2
const register1 = new Vec2

const count: { [n: number]: number } = {}

//const numberOfCushions = 3

function mainloop() {
    context.clearRect(0, 0, cwidth, cheight)

    for (let p of vertices) {
        p.integrate()
    }

    // 更新所有物体的压力
    for (let b of bodies) {
        if (b instanceof Piece) {
            b.updatePressure()
        }
    }

    let addPieces = false

    for (let i = 3 /*numberOfCushions*/; i < bodies.length - 1; ++i) {
        const b = bodies[i] as Piece
        //if (!(b instanceof Piece)) continue

        const attractDistance = 2.5 * b.r
        let minDistance = 99999
        let other: Piece | null = null
        let index = 0

        for (let j = i + 1; j < bodies.length; ++j) {
            const bb = bodies[j] as Piece
            //if (!(bb instanceof Piece)) continue
            if (b.n != bb.n) continue

            const distance = b.center.distance(bb.center)
            if (distance < attractDistance && distance < minDistance) {
                minDistance = distance
                other = bb
                index = j
            }
        }

        if (!other) continue

        const x = 0.5 * (b.center.x + other.center.x)
        const y = 0.5 * (b.center.y + other.center.y)

        if (minDistance > 2 * b.r) {
            for (let p of b.positions) {
                p.x += (x - p.x) * kAttractiveForce
                p.y += (y - p.y) * kAttractiveForce
            }

            for (let p of other.positions) {
                p.x += (x - p.x) * kAttractiveForce
                p.y += (y - p.y) * kAttractiveForce
            }
        }
        else {
            constraints = constraints.filter(c => c.parent != b && c.parent != other)
            vertices = vertices.filter(p => p.parent != b && p.parent != other)

            if (draggingPoint && (draggingPoint.parent == b || draggingPoint.parent == other)) {
                draggingPoint = null
                pointer.dragging = false
            }

            bodies.splice(index, 1)
            bodies[i] = new Piece(x, y, b.n << 1, false)

            count[b.n] -= 2

            aa.play('bip')

            addPieces = true

            if (b.n == 1024) {
                gameover()
            }
        }
    }

    if (addPieces) {
        addPiecesRateLimit()
    }

    // 检测用户交互
    if (pointer.dragging || draggingPoint) {
        lastInteractionTime = Date.now()
        gravityBoostActive = false
        // 逐渐恢复正常重力
        if (kGravity > kGravityMin) {
            kGravity = Math.max(kGravity - kGravityDecreaseRate, kGravityMin)
        }
        gravityBoostProgress = 0
    } else {
        // 计算无交互时间
        const idleTime = Date.now() - lastInteractionTime
        if (idleTime > 3000) { // 3秒后开始增强重力
            gravityBoostActive = true
            // 逐渐增加重力
            if (kGravity < kGravityMax) {
                kGravity = Math.min(kGravity + kGravityIncreaseRate, kGravityMax)
            }
            // 计算重力增强进度
            gravityBoostProgress = Math.min((kGravity - kGravityMin) / (kGravityMax - kGravityMin), 1)
        }
    }

    if (draggingPoint) {
        draggingPoint.position.x += (pointer.x - draggingPoint.position.x) * kForceDrag
        draggingPoint.position.y += (pointer.y - draggingPoint.position.y) * kForceDrag
    }

    for (let n = 0; n < kNumIterations; ++n) {
        for (let c of constraints) {
            c.solve()
        }

        for (let b of bodies) {
            b.boundingBox()
        }

        for (let i = 0; i < bodies.length - 1; ++i) {
            for (let j = i + 1; j < bodies.length; ++j) {
                if (sat(bodies[i], bodies[j])) {
                    resolve()
                }
            }
        }
    }

    for (let b of bodies) {
        b.paint(context)
    }

    if (draggingPoint) {
        context.beginPath()
        context.moveTo(draggingPoint.position.x, draggingPoint.position.y)
        context.lineTo(pointer.x, pointer.y)
        context.strokeStyle = '#FFD600'
        context.stroke()
    }

    // 绘制重力增强UI反馈
    if (gravityBoostActive && gravityBoostProgress > 0) {
        // 绘制进度条背景
        context.fillStyle = 'rgba(0, 0, 0, 0.5)'
        context.fillRect(canvas.width - 120, 20, 100, 10)
        
        // 绘制进度条
        const progressWidth = gravityBoostProgress * 100
        const r = Math.floor(255 * gravityBoostProgress)
        const g = Math.floor(255 * (1 - gravityBoostProgress))
        context.fillStyle = `rgb(${r}, ${g}, 0)`
        context.fillRect(canvas.width - 120, 20, progressWidth, 10)
        
        // 绘制文字
        context.font = '12px Arial'
        context.fillStyle = 'white'
        context.fillText('Gravity Boost', canvas.width - 120, 15)
        
        // 绘制重力增强效果（屏幕边缘红色边框）
        if (gravityBoostProgress > 0.5) {
            const borderWidth = Math.floor(gravityBoostProgress * 5)
            context.strokeStyle = `rgba(255, 0, 0, ${gravityBoostProgress})`
            context.lineWidth = borderWidth
            context.strokeRect(borderWidth / 2, borderWidth / 2, canvas.width - borderWidth, canvas.height - borderWidth)
        }
    }

    requestAnimationFrame(mainloop)
}

function spawnLocation() {
    return (Math.random() * 0.3 + 0.35) * cwidth
}

const addPiecesRateLimit = debounce(function () {
    const has256 = count[256] || count[512] || count[1024]

    if (count[2]) {
        new Piece(spawnLocation())
    }
    else if (count[4]) {
        new Piece(spawnLocation(), -44, 4)
    }
    else if (has256) {
        if (count[8]) {
            new Piece(spawnLocation(), -48, 8)
        }
        else {
            new Piece(0.35 * cwidth, -44, 4)
            new Piece(0.65 * cwidth, -44, 4)
        }
    }
    else {
        new Piece(0.35 * cwidth)
        new Piece(0.65 * cwidth)
    }

    aa.play('new')
}, 300)

let couch: Cushion | null = null
let armrest0: Cushion | null = null
let armrest1: Cushion | null = null

// 设置面板相关元素
let settingsPanel: HTMLElement | null = null
let settingsButton: HTMLElement | null = null
let bounceCoefficientSlider: HTMLInputElement | null = null
let bounceCoefficientValue: HTMLElement | null = null
let pressureThresholdSlider: HTMLInputElement | null = null
let pressureThresholdValue: HTMLElement | null = null
let gravityIncreaseRateSlider: HTMLInputElement | null = null
let gravityIncreaseRateValue: HTMLElement | null = null
let gravityMaxSlider: HTMLInputElement | null = null
let gravityMaxValue: HTMLElement | null = null
let pressureDecayRateSlider: HTMLInputElement | null = null
let pressureDecayRateValue: HTMLElement | null = null

function initSettings() {
    // 获取设置面板元素
    settingsPanel = document.getElementById('settings')
    settingsButton = document.getElementById('settingsButton')
    bounceCoefficientSlider = document.getElementById('bounceCoefficient') as HTMLInputElement
    bounceCoefficientValue = document.getElementById('bounceCoefficientValue')
    pressureThresholdSlider = document.getElementById('pressureThreshold') as HTMLInputElement
    pressureThresholdValue = document.getElementById('pressureThresholdValue')
    gravityIncreaseRateSlider = document.getElementById('gravityIncreaseRate') as HTMLInputElement
    gravityIncreaseRateValue = document.getElementById('gravityIncreaseRateValue')
    gravityMaxSlider = document.getElementById('gravityMax') as HTMLInputElement
    gravityMaxValue = document.getElementById('gravityMaxValue')
    pressureDecayRateSlider = document.getElementById('pressureDecayRate') as HTMLInputElement
    pressureDecayRateValue = document.getElementById('pressureDecayRateValue')
    
    // 初始化滑块值
    if (bounceCoefficientSlider) bounceCoefficientSlider.value = bounceCoefficient.toString()
    if (bounceCoefficientValue) bounceCoefficientValue.textContent = bounceCoefficient.toFixed(2)
    if (pressureThresholdSlider) pressureThresholdSlider.value = pressureThreshold.toString()
    if (pressureThresholdValue) pressureThresholdValue.textContent = pressureThreshold.toString()
    if (gravityIncreaseRateSlider) gravityIncreaseRateSlider.value = gravityIncreaseRate.toString()
    if (gravityIncreaseRateValue) gravityIncreaseRateValue.textContent = gravityIncreaseRate.toFixed(3)
    if (gravityMaxSlider) gravityMaxSlider.value = gravityMax.toString()
    if (gravityMaxValue) gravityMaxValue.textContent = gravityMax.toFixed(1)
    if (pressureDecayRateSlider) pressureDecayRateSlider.value = pressureDecayRate.toString()
    if (pressureDecayRateValue) pressureDecayRateValue.textContent = pressureDecayRate.toFixed(2)
    
    // 添加事件监听器
    if (bounceCoefficientSlider && bounceCoefficientValue) {
        bounceCoefficientSlider.addEventListener('input', (e) => {
            bounceCoefficient = parseFloat((e.target as HTMLInputElement).value)
            if (bounceCoefficientValue) bounceCoefficientValue.textContent = bounceCoefficient.toFixed(2)
        })
    }
    
    if (pressureThresholdSlider && pressureThresholdValue) {
        pressureThresholdSlider.addEventListener('input', (e) => {
            pressureThreshold = parseInt((e.target as HTMLInputElement).value)
            if (pressureThresholdValue) pressureThresholdValue.textContent = pressureThreshold.toString()
        })
    }
    
    if (gravityIncreaseRateSlider && gravityIncreaseRateValue) {
        gravityIncreaseRateSlider.addEventListener('input', (e) => {
            gravityIncreaseRate = parseFloat((e.target as HTMLInputElement).value)
            if (gravityIncreaseRateValue) gravityIncreaseRateValue.textContent = gravityIncreaseRate.toFixed(3)
        })
    }
    
    if (gravityMaxSlider && gravityMaxValue) {
        gravityMaxSlider.addEventListener('input', (e) => {
            gravityMax = parseFloat((e.target as HTMLInputElement).value)
            if (gravityMaxValue) gravityMaxValue.textContent = gravityMax.toFixed(1)
        })
    }
    
    if (pressureDecayRateSlider && pressureDecayRateValue) {
        pressureDecayRateSlider.addEventListener('input', (e) => {
            pressureDecayRate = parseFloat((e.target as HTMLInputElement).value)
            if (pressureDecayRateValue) pressureDecayRateValue.textContent = pressureDecayRate.toFixed(2)
        })
    }
    
    // 添加设置按钮点击事件监听器
    if (settingsButton) {
        settingsButton.addEventListener('click', () => {
            toggleSettings()
        })
    }
}

function toggleSettings() {
    if (settingsPanel) {
        settingsPanel.style.display = settingsPanel.style.display === 'none' ? 'block' : 'none'
    }
}

function init() {
    for (let n = 2; n <= 2048; n *= 2) {
        count[n] = 0
    }

    // 初始化设置面板
    initSettings()

    couch = new Cushion(280, 480, 400, 60)
    armrest0 = new Cushion(220, 420, 60, 120)
    armrest1 = new Cushion(680, 420, 60, 120)

    new Constraint(couch, couch.handle0, armrest0.handle0, 0.1)
    new Constraint(couch, couch.handle1, armrest1.handle1, 0.1)

    const y = cheight * 0.5

    new Piece(0.35 * cwidth, y)
    new Piece(0.65 * cwidth, y)
}
