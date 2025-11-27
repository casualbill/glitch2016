/// <reference path="couch.d.ts" />

const kGravity = 0.6
const kAttractiveForce = 0.1
const kNumIterations = 40
const kFriction = 0.9
const kFrictionGround = 0.6
const kForceDrag = 0.24

// 鼠标交互相关的常量
const kHoverScale = 1.05
const kMinClickForce = 50
const kMaxClickForce = 200
const kMinClickTime = 500
const kMaxClickTime = 2000
const kRotationSensitivity = 0.01
const kLaunchForceMultiplier = 0.5
const kForceFieldRadius = 100
const kForceFieldStrength = 10
const kWindFieldStrength = 0.1
const kMinViewScale = 0.5
const kMaxViewScale = 2.0
const kZoomSpeed = 0.01

let bodies = [] as Body[]
let vertices = [] as Point[]
let constraints = [] as Constraint[]
let forceFields = [] as ForceField[]

let draggingPoint: Point | null = null
let hoveredPiece: Piece | null = null
let clickedPiece: Piece | null = null
let clickStartTime: number = 0
let rotationStartAngle: number = 0
let rotationStartPointer: Vec2 = new Vec2()
let launchStartPointer: Vec2 = new Vec2()
let lastMousePosition: Vec2 = new Vec2()
let lastMouseTime: number = 0
let viewScale: number = 1.0
let viewOffset: Vec2 = new Vec2()
let mouseInteractionEnabled: boolean = true
let mouseSensitivity: number = 1.0

const register0 = new Vec2
const register1 = new Vec2
const register2 = new Vec2
const register3 = new Vec2

const count: { [n: number]: number } = {}

// 力场类实现
class ForceField {
    position: Vec2;
    force: Vec2;
    radius: number;
    life: number;
    maxLife: number;
    
    constructor(position: Vec2, force: Vec2, radius: number) {
        this.position = new Vec2(position.x, position.y);
        this.force = new Vec2(force.x, force.y);
        this.radius = radius;
        this.life = 1.0;
        this.maxLife = 1.0;
    }
    
    update(): boolean {
        this.life -= 0.02;
        return this.life > 0;
    }
    
    applyForce(piece: Piece): void {
        const distance = piece.center.distance(this.position);
        if (distance < this.radius) {
            const influence = (1 - distance / this.radius) * this.life;
            for (let vertex of piece.vertices) {
                vertex.position.x += this.force.x * influence;
                vertex.position.y += this.force.y * influence;
            }
        }
    }
}

//const numberOfCushions = 3

function mainloop() {
    context.clearRect(0, 0, cwidth, cheight)
    
    // 应用视图变换
    context.save()
    context.translate(viewOffset.x, viewOffset.y)
    context.scale(viewScale, viewScale)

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

            if (b.n == 1024) {
                gameover()
            }
        }
    }

    if (addPieces) {
        addPiecesRateLimit()
    }

    // 鼠标交互处理
    if (mouseInteractionEnabled) {
        handleMouseInteraction()
    }

    if (draggingPoint) {
        draggingPoint.position.x += (pointer.x - draggingPoint.position.x) * kForceDrag
        draggingPoint.position.y += (pointer.y - draggingPoint.position.y) * kForceDrag
    }

    // 更新和应用力场
    forceFields = forceFields.filter(field => field.update())
    for (let field of forceFields) {
        for (let i = 3; i < bodies.length; ++i) {
            const b = bodies[i] as Piece
            field.applyForce(b)
        }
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

    requestAnimationFrame(mainloop)
    
    // 恢复上下文
    context.restore()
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

function handleMouseInteraction() {
    // 检测悬停的方块
    hoveredPiece = null
    for (let i = 3; i < bodies.length; ++i) {
        const b = bodies[i] as Piece
        // 将IPointer转换为Vec2
        const pointerVec = new Vec2(pointer.x, pointer.y)
        if (isPointInPiece(pointerVec, b)) {
            hoveredPiece = b
            break
        }
    }
    
    // 获取键盘状态
    const keyboardEvent = (window as any).event || { shiftKey: false, ctrlKey: false, altKey: false }
    
    // 处理鼠标拖动
    if (pointer.dragging && !draggingPoint) {
        // 检测点击的方块
        for (let i = 3; i < bodies.length; ++i) {
            const b = bodies[i] as Piece
            // 将IPointer转换为Vec2
            const pointerVec = new Vec2(pointer.x, pointer.y)
            if (isPointInPiece(pointerVec, b)) {
                clickedPiece = b
                clickStartTime = Date.now()
                
                // 根据按键组合处理不同的操作
                if (keyboardEvent.shiftKey) {
                    // Shift+拖动：旋转方块
                    rotationStartPointer.setTo(pointer)
                    const dx = pointer.x - b.center.x
                    const dy = pointer.y - b.center.y
                    rotationStartAngle = Math.atan2(dy, dx)
                } else if (keyboardEvent.ctrlKey) {
                    // Ctrl+拖动：弹射方块
                    launchStartPointer.setTo(pointer)
                } else if (keyboardEvent.altKey) {
                    // Alt+拖动：产生力场
                    // 力场将在鼠标移动时创建
                } else {
                    // 普通拖动：选择最近的顶点（应用灵敏度）
                    let minDistance = 99999
                    for (let vertex of b.vertices) {
                        const distance = vertex.position.distance(pointer)
                        if (distance < minDistance) {
                            minDistance = distance
                            draggingPoint = vertex
                        }
                    }
                }
                break
            }
        }
    }
    
    // 处理鼠标拖动中的操作
    if (pointer.dragging && clickedPiece) {
        if (keyboardEvent.shiftKey) {
            // 旋转方块（应用灵敏度）
            const dx = pointer.x - clickedPiece.center.x
            const dy = pointer.y - clickedPiece.center.y
            const currentAngle = Math.atan2(dy, dx)
            const rotationDelta = (currentAngle - rotationStartAngle) * kRotationSensitivity * mouseSensitivity
            
            // 旋转所有顶点
            for (let vertex of clickedPiece.vertices) {
                const x = vertex.position.x - clickedPiece.center.x
                const y = vertex.position.y - clickedPiece.center.y
                vertex.position.x = clickedPiece.center.x + x * Math.cos(rotationDelta) - y * Math.sin(rotationDelta)
                vertex.position.y = clickedPiece.center.y + x * Math.sin(rotationDelta) + y * Math.cos(rotationDelta)
            }
            
            rotationStartAngle = currentAngle
        } else if (keyboardEvent.altKey) {
            // 创建力场（应用灵敏度）
            const force = register0
            force.setSubtract(pointer, lastMousePosition)
            force.multiplyScalar(kForceFieldStrength * mouseSensitivity)
            
            // 将IPointer转换为Vec2
            const pointerVec = new Vec2(pointer.x, pointer.y)
            const field = new ForceField(pointerVec, force, kForceFieldRadius)
            forceFields.push(field)
        }
    }
    
    // 处理鼠标释放
    if (!pointer.dragging && clickedPiece) {
        if (keyboardEvent.ctrlKey) {
            // 弹射方块（应用灵敏度）
            const force = register0
            force.setSubtract(clickedPiece.center, pointer)
            force.multiplyScalar(kLaunchForceMultiplier * mouseSensitivity)
            
            for (let vertex of clickedPiece.vertices) {
                vertex.position.x += force.x
                vertex.position.y += force.y
            }
        } else {
            // 点击产生推力
            const clickDuration = Date.now() - clickStartTime
            const normalizedDuration = Math.min(Math.max((clickDuration - kMinClickTime) / (kMaxClickTime - kMinClickTime), 0), 1)
            const forceMagnitude = (kMinClickForce + (kMaxClickForce - kMinClickForce) * normalizedDuration) * mouseSensitivity
            
            const force = register0
            force.setSubtract(clickedPiece.center, pointer)
            const length = force.length()
            if (length > 0) {
                force.multiplyScalar(forceMagnitude / length)
                
                for (let vertex of clickedPiece.vertices) {
                    vertex.position.x += force.x
                    vertex.position.y += force.y
                }
            }
        }
        
        clickedPiece = null
    }
    
    // 处理鼠标快速移动产生风场
    const currentTime = Date.now()
    const timeDelta = currentTime - lastMouseTime
    if (timeDelta > 0) {
        const mouseSpeed = register0
        mouseSpeed.setSubtract(pointer, lastMousePosition)
        mouseSpeed.multiplyScalar(1 / timeDelta)
        
        const speedMagnitude = mouseSpeed.length()
        if (speedMagnitude > 1) {
            const windForce = register1
            windForce.setTo(mouseSpeed)
            windForce.multiplyScalar(kWindFieldStrength * mouseSensitivity)
            
            // 将IPointer转换为Vec2
            const pointerVec = new Vec2(pointer.x, pointer.y)
            const windField = new ForceField(pointerVec, windForce, kForceFieldRadius * 0.5)
            forceFields.push(windField)
        }
    }
    
    // 更新最后鼠标位置和时间
    lastMousePosition.setTo(pointer)
    lastMouseTime = currentTime
}

function isPointInPiece(point: Vec2, piece: Piece): boolean {
    // 使用射线法检测点是否在多边形内部
    let inside = false
    const positions = piece.positions
    const n = positions.length
    
    for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = positions[i].x, yi = positions[i].y
        const xj = positions[j].x, yj = positions[j].y
        
        const intersect = ((yi > point.y) !== (yj > point.y)) && 
            (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi)
        
        if (intersect) inside = !inside
    }
    
    return inside
}

function init() {
    for (let n = 2; n <= 2048; n *= 2) {
        count[n] = 0
    }

    couch = new Cushion(280, 480, 400, 60)
    armrest0 = new Cushion(220, 420, 60, 120)
    armrest1 = new Cushion(680, 420, 60, 120)

    new Constraint(couch, couch.handle0, armrest0.handle0, 0.1)
    new Constraint(couch, couch.handle1, armrest1.handle1, 0.1)

    const y = cheight * 0.5

    new Piece(0.35 * cwidth, y)
    new Piece(0.65 * cwidth, y)
    
    // 初始化设置面板
    initSettingsPanel()
}

function initSettingsPanel() {
    // 获取设置面板元素
    const settingsPanel = document.getElementById('settings-panel') as HTMLElement
    const mouseInteractionCheckbox = document.getElementById('mouse-interaction') as HTMLInputElement
    const mouseSensitivitySlider = document.getElementById('mouse-sensitivity') as HTMLInputElement
    const sensitivityValueDisplay = document.getElementById('sensitivity-value-display') as HTMLElement
    
    // 初始化值
    mouseInteractionCheckbox.checked = mouseInteractionEnabled
    mouseSensitivitySlider.value = (mouseSensitivity * 100).toString()
    sensitivityValueDisplay.textContent = `${mouseSensitivity * 100}%`
    
    // 鼠标交互开关事件
    mouseInteractionCheckbox.addEventListener('change', () => {
        mouseInteractionEnabled = mouseInteractionCheckbox.checked
    })
    
    // 灵敏度滑块事件
    mouseSensitivitySlider.addEventListener('input', () => {
        const value = parseInt(mouseSensitivitySlider.value)
        mouseSensitivity = value / 100
        sensitivityValueDisplay.textContent = `${value}%`
    })
    
    // 处理开始界面的设置
    const startMouseInteractionCheckbox = document.getElementById('mi') as HTMLInputElement
    const startMouseSensitivitySlider = document.getElementById('ms') as HTMLInputElement
    const startSensitivityValue = document.getElementById('sensitivity-value') as HTMLElement
    
    if (startMouseInteractionCheckbox) {
        startMouseInteractionCheckbox.checked = mouseInteractionEnabled
        startMouseInteractionCheckbox.addEventListener('change', () => {
            mouseInteractionEnabled = startMouseInteractionCheckbox.checked
            if (mouseInteractionCheckbox) {
                mouseInteractionCheckbox.checked = mouseInteractionEnabled
            }
        })
    }
    
    if (startMouseSensitivitySlider) {
        startMouseSensitivitySlider.value = (mouseSensitivity * 100).toString()
        startMouseSensitivitySlider.addEventListener('input', () => {
            const value = parseInt(startMouseSensitivitySlider.value)
            mouseSensitivity = value / 100
            if (mouseSensitivitySlider) {
                mouseSensitivitySlider.value = value.toString()
            }
            if (sensitivityValueDisplay) {
                sensitivityValueDisplay.textContent = `${value}%`
            }
            if (startSensitivityValue) {
                startSensitivityValue.textContent = `${value}%`
            }
        })
    }
}
