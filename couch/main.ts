/// <reference path="couch.d.ts" />

const kGravity = 0.6
const kAttractiveForce = 0.1
const kNumIterations = 40
const kFriction = 0.9
const kFrictionGround = 0.6
const kForceDrag = 0.24

// Mouse interaction settings
let mouseInteractionEnabled = true
let mouseSensitivity = 1.0

// Mouse state
let mouseDownTime = 0
let mouseDownPosition = new Vec2
let mouseLastPosition = new Vec2
let mouseMoveSpeed = 0

// Keyboard state
let shiftPressed = false
let ctrlPressed = false
let altPressed = false

// Camera settings
let cameraScale = 1.0
let cameraOffset = new Vec2

// Force field settings
let forceFieldActive = false
let forceFieldPoints = [] as Vec2[]

// Wind field settings
let windFieldActive = false
let windFieldPoints = [] as Vec2[]

let bodies = [] as Body[]
let vertices = [] as Point[]
let constraints = [] as Constraint[]

let draggingPoint: Point | null = null
let draggedBody: Body | null = null
let rotationStartAngle = 0

const register0 = new Vec2
const register1 = new Vec2
const register2 = new Vec2

const count: { [n: number]: number } = {}

//const numberOfCushions = 3

function mainloop() {
    // Update mouse state
    mouseMoveSpeed = pointer.distance(mouseLastPosition)
    mouseLastPosition.set(pointer.x, pointer.y)

    // Clear canvas with camera transformation
    context.save()
    context.translate(cameraOffset.x, cameraOffset.y)
    context.scale(cameraScale, cameraScale)
    context.clearRect(-cameraOffset.x, -cameraOffset.y, cwidth / cameraScale, cheight / cameraScale)

    // Apply force field
    if (forceFieldActive && forceFieldPoints.length > 0) {
        const forceFieldCenter = forceFieldPoints[forceFieldPoints.length - 1]
        const forceFieldStrength = Math.min(forceFieldPoints[0].distance(forceFieldCenter) * 0.1, 50)
        
        for (let b of bodies) {
            if (b instanceof Piece) {
                register0.setSubtract(b.center, forceFieldCenter)
                const distance = register0.length()
                if (distance < 200) {
                    const force = register0.normalize().multiplyScalar(forceFieldStrength * (1 - distance / 200))
                    for (let p of b.vertices) {
                        p.position.add(force)
                    }
                }
            }
        }
    }

    // Apply wind field
    if (windFieldActive && windFieldPoints.length > 1) {
        for (let i = 1; i < windFieldPoints.length; ++i) {
            const p0 = windFieldPoints[i - 1]
            const p1 = windFieldPoints[i]
            const windDirection = register0.setSubtract(p1, p0).normalize()
            const windStrength = Math.min(p0.distance(p1) * 0.05, 10)
            
            for (let b of bodies) {
                if (b instanceof Piece) {
                    const distance = b.center.distanceToLine(p0, p1)
                    if (distance < 100) {
                        const force = windDirection.multiplyScalar(windStrength * (1 - distance / 100))
                        for (let p of b.vertices) {
                            p.position.add(force)
                        }
                    }
                }
            }
        }
        
        // Limit wind field points
        if (windFieldPoints.length > 20) {
            windFieldPoints.shift()
        }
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

            if (b.n == 1024) {
                gameover()
            }
        }
    }

    if (addPieces) {
        addPiecesRateLimit()
    }

    if (draggingPoint && draggedBody) {
        if (shiftPressed) {
            // Rotate body
            const currentAngle = Math.atan2(pointer.y - draggedBody.center.y, pointer.x - draggedBody.center.x)
            const rotationDelta = currentAngle - rotationStartAngle
            
            for (let p of draggedBody.vertices) {
                register0.setSubtract(p.position, draggedBody.center)
                register0.rotate(rotationDelta)
                register0.add(draggedBody.center)
                p.position.set(register0.x, register0.y)
            }
            
            rotationStartAngle = currentAngle
        } else if (ctrlPressed) {
            // Stretch for catapult
            register0.setSubtract(pointer, draggedBody.center)
            const stretchDistance = Math.min(register0.length(), 200)
            register0.normalize().multiplyScalar(stretchDistance)
            
            draggingPoint.position.set(draggedBody.center.x + register0.x, draggedBody.center.y + register0.y)
        } else {
            // Normal drag
            draggingPoint.position.x += (pointer.x - draggingPoint.position.x) * kForceDrag
            draggingPoint.position.y += (pointer.y - draggingPoint.position.y) * kForceDrag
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

    // Draw force field
    if (forceFieldActive && forceFieldPoints.length > 0) {
        const forceFieldCenter = forceFieldPoints[forceFieldPoints.length - 1]
        const forceFieldStrength = Math.min(forceFieldPoints[0].distance(forceFieldCenter) * 0.1, 50)
        const radius = forceFieldStrength * 4
        
        context.beginPath()
        context.arc(forceFieldCenter.x, forceFieldCenter.y, radius, 0, Math.PI * 2)
        context.strokeStyle = 'rgba(255, 0, 0, 0.5)'
        context.lineWidth = 2
        context.stroke()
    }

    // Draw wind field
    if (windFieldActive && windFieldPoints.length > 1) {
        context.beginPath()
        context.moveTo(windFieldPoints[0].x, windFieldPoints[0].y)
        for (let i = 1; i < windFieldPoints.length; ++i) {
            context.lineTo(windFieldPoints[i].x, windFieldPoints[i].y)
        }
        context.strokeStyle = 'rgba(0, 255, 255, 0.5)'
        context.lineWidth = 3
        context.stroke()
    }

    context.restore()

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
}
