/// <reference path="couch.d.ts" />

const kGravity = 0.6
const kAttractiveForce = 0.1
const kNumIterations = 40
const kFriction = 0.9
const kFrictionGround = 0.6
const kForceDrag = 0.24

// Game settings
const gameSettings = {
    mouseInteractionEnabled: true,
    sensitivity: 1.0, // 0.5 - 2.0
    zoomLevel: 1.0, // 0.5 - 2.0
    maxZoom: 2.0,
    minZoom: 0.5
}

let bodies = [] as Body[]
let vertices = [] as Point[]
let constraints = [] as Constraint[]

let draggingPoint: Point | null = null
let hoveredBody: Body | null = null
let lastMousePosition: Vec2 = new Vec2()
let mouseVelocity: Vec2 = new Vec2()

// Force field variables
interface ForceFieldPoint extends Vec2 {
    timestamp: number
}

let forceFieldPoints: ForceFieldPoint[] = []
const forceFieldDecayTime = 1000 // milliseconds
const forceFieldMaxStrength = 5.0

const register0 = new Vec2
const register1 = new Vec2

const count: { [n: number]: number } = {}

//const numberOfCushions = 3

function mainloop() {
    context.clearRect(0, 0, cwidth, cheight)
    
    // Calculate mouse velocity
    mouseVelocity.set(pointer.x - lastMousePosition.x, pointer.y - lastMousePosition.y)
    lastMousePosition.set(pointer.x, pointer.y)
    
    // Update force field
    updateForceField()
    
    // Apply force field to bodies
    applyForceField()
    
    // Apply wind field from fast mouse movement
    applyWindField()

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

    if (draggingPoint && gameSettings.mouseInteractionEnabled) {
        const body = draggingPoint.parent
        
        if (pointer.isShiftPressed) {
            // Shift + drag to rotate
            rotateBody(body)
        } else if (pointer.isCtrlPressed) {
            // Ctrl + drag to charge弹射
            // Will apply force on mouse up
        } else {
            // Regular drag
            draggingPoint.position.x += (pointer.x - draggingPoint.position.x) * kForceDrag
            draggingPoint.position.y += (pointer.y - draggingPoint.position.y) * kForceDrag
        }
    }
    
    // Check for hovered body
    checkHoveredBody()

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
        // Apply hover effect
        if (b === hoveredBody && gameSettings.mouseInteractionEnabled) {
            context.save()
            // Translate to the center of the body before scaling
            context.translate(b.center.x, b.center.y)
            // Scale the object
            context.scale(1.1, 1.1)
            // Translate back to the original position
            context.translate(-b.center.x, -b.center.y)
            // Paint the body
            b.paint(context)
            context.restore()
            
            // Draw highlight
            context.beginPath()
            context.arc(b.center.x, b.center.y, b.halfExtents.x * 1.2, 0, Math.PI * 2)
            context.strokeStyle = '#FFD600'
            context.lineWidth = 3
            context.stroke()
        } else {
            b.paint(context)
        }
    }

    if (draggingPoint) {
        context.beginPath()
        context.moveTo(draggingPoint.position.x, draggingPoint.position.y)
        context.lineTo(pointer.x, pointer.y)
        context.strokeStyle = '#FFD600'
        context.stroke()
        
        // Draw弹射charge indicator
        if (pointer.isCtrlPressed && pointer.dragStartPoint) {
            const distance = pointer.dragStartPoint.distance(pointer)
            const maxDistance = 100
            const charge = Math.min(distance / maxDistance, 1)
            
            context.beginPath()
            context.arc(pointer.dragStartPoint.x, pointer.dragStartPoint.y, distance, 0, Math.PI * 2)
            context.strokeStyle = `rgba(255, 214, 0, ${charge})`
            context.lineWidth = 3
            context.stroke()
        }
    }

    requestAnimationFrame(mainloop)
}

function checkHoveredBody() {
    if (!gameSettings.mouseInteractionEnabled) {
        hoveredBody = null
        draggingPoint = null
        return
    }
    
    hoveredBody = null
    let closestDistance = Number.MAX_VALUE
    
    for (let b of bodies) {
        // Check if mouse is inside the body's bounding box
        if (pointer.x >= b.center.x - b.halfExtents.x &&
            pointer.x <= b.center.x + b.halfExtents.x &&
            pointer.y >= b.center.y - b.halfExtents.y &&
            pointer.y <= b.center.y + b.halfExtents.y) {
            
            // For Piece objects, we can do a more accurate check
            if (b instanceof Piece) {
                context.beginPath()
                
                let p0 = b.positions[0]
                let p1 = b.positions[1]
                context.moveTo(0.5 * (p0.x + p1.x), 0.5 * (p0.y + p1.y))
                
                for (let i = 1; i <= b.positions.length; ++i) {
                    p0 = b.positions[i % b.positions.length]
                    p1 = b.positions[(i + 1) % b.positions.length]
                    context.quadraticCurveTo(p0.x, p0.y, 0.5 * (p0.x + p1.x), 0.5 * (p0.y + p1.y))
                }
                
                if (context.isPointInPath(pointer.x, pointer.y)) {
                    const distance = b.center.distance(pointer)
                    if (distance < closestDistance) {
                        closestDistance = distance
                        hoveredBody = b
                    }
                }
            } else {
                // For other bodies, use bounding box
                const distance = b.center.distance(pointer)
                if (distance < closestDistance) {
                    closestDistance = distance
                    hoveredBody = b
                }
            }
        }
    }
    
    // Select dragging point if pointer is dragging and no dragging point selected yet
    if (pointer.dragging && !draggingPoint && hoveredBody) {
        let minDistance = Number.MAX_VALUE
        
        for (let p of hoveredBody.vertices) {
            const distance = p.position.distance(pointer)
            if (distance < minDistance) {
                minDistance = distance
                draggingPoint = p
            }
        }
    }
}

function rotateBody(body: Body) {
    if (!pointer.dragStartPoint) return
    
    const center = body.center
    const startAngle = Math.atan2(pointer.dragStartPoint.y - center.y, pointer.dragStartPoint.x - center.x)
    const currentAngle = Math.atan2(pointer.y - center.y, pointer.x - center.x)
    const angleDelta = currentAngle - startAngle
    
    // Rotate all vertices around the center
    for (let p of body.vertices) {
        const dx = p.position.x - center.x
        const dy = p.position.y - center.y
        
        p.position.x = center.x + dx * Math.cos(angleDelta) - dy * Math.sin(angleDelta)
        p.position.y = center.y + dx * Math.sin(angleDelta) + dy * Math.cos(angleDelta)
        
        // Update old position to maintain velocity
        p.oldPosition.x = center.x + (p.oldPosition.x - center.x) * Math.cos(angleDelta) - (p.oldPosition.y - center.y) * Math.sin(angleDelta)
        p.oldPosition.y = center.y + (p.oldPosition.x - center.x) * Math.sin(angleDelta) + (p.oldPosition.y - center.y) * Math.cos(angleDelta)
    }
    
    // Update drag start point for next frame
    pointer.dragStartPoint.set(pointer.x, pointer.y)
}

function applyForceField() {
    const currentTime = Date.now()
    
    for (let point of forceFieldPoints) {
        const age = currentTime - point.timestamp
        if (age > forceFieldDecayTime) continue
        
        const strength = (1 - age / forceFieldDecayTime) * forceFieldMaxStrength * gameSettings.sensitivity
        
        for (let b of bodies) {
            const distance = b.center.distance(point)
            if (distance < 100) {
                const force = new Vec2()
                force.setSubtract(point, b.center)
                force.multiplyScalar(strength / (distance + 1))
                
                // Apply force to all vertices of the body
                for (let p of b.vertices) {
                    p.position.add(force)
                }
            }
        }
    }
}

function updateForceField() {
    if (pointer.isAltPressed && pointer.dragging) {
        const newPoint: ForceFieldPoint = new Vec2(pointer.x, pointer.y) as ForceFieldPoint
        newPoint.timestamp = Date.now()
        forceFieldPoints.push(newPoint)
    }
    
    // Remove old force field points
    const currentTime = Date.now()
    forceFieldPoints = forceFieldPoints.filter(point => currentTime - point.timestamp <= forceFieldDecayTime)
}

function applyWindField() {
    const mouseSpeed = mouseVelocity.length()
    const windThreshold = 50 // Minimum speed to create wind
    
    if (mouseSpeed > windThreshold && gameSettings.mouseInteractionEnabled) {
        const windStrength = (mouseSpeed - windThreshold) * 0.01 * gameSettings.sensitivity
        const windDirection = new Vec2(mouseVelocity.x, mouseVelocity.y)
        windDirection.multiplyScalar(windStrength / mouseSpeed)
        
        for (let b of bodies) {
            const distance = b.center.distance(pointer)
            if (distance < 150) {
                const influence = 1 - distance / 150
                const force = new Vec2(windDirection.x * influence, windDirection.y * influence)
                
                for (let p of b.vertices) {
                    p.position.add(force)
                }
            }
        }
    }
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
