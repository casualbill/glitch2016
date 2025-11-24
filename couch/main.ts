/// <reference path="couch.d.ts" />

const kGravity = 0.6
const kAttractiveForce = 0.1
const kNumIterations = 40
const kFriction = 0.9
const kFrictionGround = 0.6
const kForceDrag = 0.24

let bodies = [] as Body[]
let vertices = [] as Point[]
let constraints = [] as Constraint[]

let draggingPoint: Point | null = null

const register0 = new Vec2
const register1 = new Vec2

const count: { [n: number]: number } = {}

// 时间回溯功能相关变量
let energy = 0
const maxEnergy = 100
let lastRewindTime = 0
const REWIND_COOLDOWN_MS = 10000 // 10秒冷却
const rewindCost = 50 // 每次回溯消耗50点能量
const snapshotInterval = 1000 // 每秒1个快照
const maxSnapshots = 5 // 保存最近5秒的快照
let snapshots: GameStateSnapshot[] = []

// 游戏状态快照接口
interface GameStateSnapshot {
    timestamp: number
    bodies: any[]
    count: { [n: number]: number }
    energy: number
}

//const numberOfCushions = 3

// 创建游戏状态快照
function createSnapshot() {
    // 过滤掉沙发和扶手（前3个body），只保存数字块
    const gameBodies = bodies.slice(3).map(body => {
        if (body instanceof Piece) {
            return {
                type: 'Piece',
                x: body.center.x,
                y: body.center.y,
                n: body.n
            }
        }
        return null
    }).filter(Boolean)

    // 创建count的深拷贝
    const countCopy: { [n: number]: number } = {}
    for (let key in count) {
        if (count.hasOwnProperty(key)) {
            countCopy[parseInt(key)] = count[parseInt(key)]
        }
    }

    const snapshot: GameStateSnapshot = {
        timestamp: Date.now(),
        bodies: gameBodies,
        count: countCopy,
        energy: energy
    }

    snapshots.push(snapshot)
    
    // 只保留最近的maxSnapshots个快照
    if (snapshots.length > maxSnapshots) {
        snapshots.shift()
    }
}

// 恢复游戏状态快照
function restoreSnapshot(snapshot: GameStateSnapshot) {
    // 清除当前所有数字块（保留前3个body：沙发和扶手）
    const numCushions = 3
    const removedBodies = bodies.slice(numCushions)
    
    removedBodies.forEach(body => {
        constraints = constraints.filter(c => c.parent != body)
        vertices = vertices.filter(p => p.parent != body)
    })
    
    bodies = bodies.slice(0, numCushions)
    
    // 恢复数字块
    snapshot.bodies.forEach((bodyData: any) => {
        if (bodyData.type === 'Piece') {
            new Piece(bodyData.x, bodyData.y, bodyData.n)
        }
    })
    
    // 恢复计数和能量
    // 先清空count
    for (let key in count) {
        if (count.hasOwnProperty(key)) {
            delete count[parseInt(key)]
        }
    }
    // 再复制snapshot中的count
    for (let key in snapshot.count) {
        if (snapshot.count.hasOwnProperty(key)) {
            count[parseInt(key)] = snapshot.count[parseInt(key)]
        }
    }
    energy = snapshot.energy
    
    // 更新lastRewindTime
    lastRewindTime = Date.now()
}

// 时间回溯功能
function rewind() {
    const now = Date.now()
    
    // 检查冷却时间
    if (now - lastRewindTime < REWIND_COOLDOWN_MS) {
        const remaining = Math.ceil((REWIND_COOLDOWN_MS - (now - lastRewindTime)) / 1000)
        console.log(`回溯功能正在冷却中，剩余 ${remaining} 秒`)
        return false
    }
    
    // 检查能量是否足够
    if (energy < rewindCost) {
        console.log('能量不足，无法使用回溯功能')
        return false
    }
    
    // 检查是否有足够的快照
    if (snapshots.length < maxSnapshots) {
        console.log('快照不足，无法回溯到5秒前')
        return false
    }
    
    // 使用最早的快照（5秒前）
    const oldestSnapshot = snapshots[0]
    restoreSnapshot(oldestSnapshot)
    
    // 消耗能量
    energy -= rewindCost
    
    console.log('成功回溯到5秒前')
    return true
}

let lastSnapshotTime = 0

function mainloop() {
    context.clearRect(0, 0, cwidth, cheight)

    // 定期创建快照
    const now = Date.now()
    if (now - lastSnapshotTime >= snapshotInterval) {
        createSnapshot()
        lastSnapshotTime = now
    }

    for (let p of vertices) {
        p.integrate()
    }

    let addPieces = false

    for (let i = 3 /*numberOfCushions*/; i < bodies.length; ++i) {
        const b = bodies[i] as Piece
        //if (!(b instanceof Piece)) continue

        if (b.center.y >= cheight + b.r) {
            constraints = constraints.filter(c => c.parent != b)
            vertices = vertices.filter(p => p.parent != b)

            if (draggingPoint && draggingPoint.parent == b) {
                draggingPoint = null
                pointer.dragging = false
            }

            bodies.splice(i, 1)

            --count[b.n]

            aa.play('die')

            addPieces = true

            --i
        }
    }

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

            // 根据合并的数值增加能量
            const mergedValue = b.n << 1
            let energyGain = 0
            if (mergedValue >= 128) {
                energyGain = mergedValue / 12.8 // 128 -> 10, 256 -> 20, 512 -> 40, 1024 -> 80
            }
            
            if (energyGain > 0) {
                energy = Math.min(energy + energyGain, maxEnergy)
                console.log(`合并 ${mergedValue} 获得 ${energyGain} 点能量，当前能量: ${energy}`)
            }

            if (b.n == 1024) {
                gameover()
            }
        }
    }

    if (addPieces) {
        addPiecesRateLimit()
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
    
    // 更新UI
    updateEnergyUI()
    updateRewindButton()

    if (draggingPoint) {
        context.beginPath()
        context.moveTo(draggingPoint.position.x, draggingPoint.position.y)
        context.lineTo(pointer.x, pointer.y)
        context.strokeStyle = '#FFD600'
        context.stroke()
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

// UI元素
const energyFill = <HTMLElement>document.getElementById('energy-fill')
const energyText = <HTMLElement>document.getElementById('energy-text')
const rewindButton = <HTMLButtonElement>document.getElementById('rewind-button')
const rewindCooldownElement = <HTMLElement>document.getElementById('rewind-cooldown')

// 更新能量UI
function updateEnergyUI() {
    const percentage = (energy / maxEnergy) * 100
    energyFill.style.width = `${percentage}%`
    energyText.textContent = `${Math.floor(energy)}/${maxEnergy}`
}

// 更新回溯按钮状态
function updateRewindButton() {
    const now = Date.now()
    const isCooldown = now - lastRewindTime < REWIND_COOLDOWN_MS
    
    if (isCooldown) {
        rewindButton.style.display = 'none'
        rewindCooldownElement.style.display = 'flex'
        const remaining = Math.ceil((REWIND_COOLDOWN_MS - (now - lastRewindTime)) / 1000)
        rewindCooldownElement.textContent = `${remaining}`
    } else {
        rewindButton.style.display = 'block'
        rewindCooldownElement.style.display = 'none'
        rewindButton.disabled = energy < rewindCost
    }
}

// 初始化UI事件
rewindButton.addEventListener('click', () => {
    if (rewind()) {
        updateEnergyUI()
        updateRewindButton()
    }
})

function init() {
    for (let n = 2; n <= 2048; n *= 2) {
        count[n] = 0
    }

    // 重置能量和快照
    energy = 0
    snapshots = []
    lastRewindTime = 0
    lastSnapshotTime = 0
    
    // 更新UI
    updateEnergyUI()
    updateRewindButton()

    couch = new Cushion(280, 480, 400, 60)
    armrest0 = new Cushion(220, 420, 60, 120)
    armrest1 = new Cushion(680, 420, 60, 120)

    new Constraint(couch, couch.handle0, armrest0.handle0, 0.1)
    new Constraint(couch, couch.handle1, armrest1.handle1, 0.1)

    const y = cheight * 0.5

    new Piece(0.35 * cwidth, y)
    new Piece(0.65 * cwidth, y)
}
