/// <reference path="couch.d.ts" />

const kGravity = 0.6
const kAttractiveForce = 0.1
let kNumIterations = 40
const kFriction = 0.9
const kFrictionGround = 0.6
const kForceDrag = 0.24

let bodies = [] as Body[]
let vertices = [] as Point[]
let constraints = [] as Constraint[]
let props = [] as Prop[]
let playerProps = [] as Prop[]

let draggingPoint: Point | null = null
let selectedProp: number | null = null

const register0 = new Vec2
const register1 = new Vec2

const count: { [n: number]: number } = {}

//const numberOfCushions = 3

function mainloop() {
    context.clearRect(0, 0, cwidth, cheight)

    // Update and render props
    for (let i = props.length - 1; i >= 0; --i) {
        const prop = props[i]
        prop.update()
        prop.paint(context)
        if (!prop.active) {
            props.splice(i, 1)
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
        // Chance to spawn a prop after adding pieces
        if (Math.random() < 0.1) {
            spawnProp()
        }
    }

    // Check for prop collisions with pointer
    if (!pointer.dragging) {
        for (let prop of props) {
            if (prop.checkCollision(pointer.x, pointer.y)) {
                pickUpProp(prop)
                break
            }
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

    // Render player props
    renderPlayerProps()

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

function spawnProp() {
    const x = Math.random() * (cwidth - 100) + 50
    const y = -50
    const type = Math.floor(Math.random() * 5) as PropType
    props.push(new Prop(type, x, y))
}

function pickUpProp(prop: Prop) {
    prop.activate()
    if (playerProps.length >= 3) {
        // Replace the oldest prop
        playerProps.shift()
    }
    playerProps.push(prop)
    aa.play('new')
}

function renderPlayerProps() {
    const propSize = 50
    const spacing = 10
    const startX = cwidth - (playerProps.length * (propSize + spacing) + spacing)
    const startY = 20

    for (let i = 0; i < playerProps.length; ++i) {
        const prop = playerProps[i]
        const x = startX + i * (propSize + spacing) + spacing
        const y = startY

        // Draw prop background
        context.beginPath()
        context.rect(x, y, propSize, propSize)
        context.fillStyle = selectedProp === i ? 'rgba(255, 214, 0, 0.5)' : 'rgba(0, 0, 0, 0.3)'
        context.fill()
        context.strokeStyle = '#FFFFFF'
        context.stroke()

        // Draw prop icon
        context.save()
        context.translate(x + propSize / 2, y + propSize / 2)
        context.scale(0.8, 0.8)

        context.fillStyle = prop.color
        context.font = `bold ${30}px 'Segoe UI','Helvetica Neue',sans-serif`
        context.textAlign = 'center'
        context.textBaseline = 'middle'

        switch (prop.type) {
            case PropType.Explosion:
                context.fillText('💥', 0, 0)
                break
            case PropType.Shrink:
                context.fillText('🔍', 0, 0)
                break
            case PropType.Lengthen:
                context.fillText('📏', 0, 0)
                break
            case PropType.Float:
                context.fillText('🪂', 0, 0)
                break
            case PropType.Speed:
                context.fillText('⚡', 0, 0)
                break
        }

        context.restore()

        // Draw remaining time
        if (prop.isEffectActive()) {
            const remaining = prop.getEffectRemainingTime()
            context.fillStyle = '#FFFFFF'
            context.font = `12px 'Segoe UI','Helvetica Neue',sans-serif`
            context.textAlign = 'center'
            context.fillText(`${remaining.toFixed(1)}s`, x + propSize / 2, y + propSize + 15)
        }
    }
}

function useProp(index: number) {
    if (index < 0 || index >= playerProps.length) return

    const prop = playerProps[index]
    playerProps.splice(index, 1)

    switch (prop.type) {
        case PropType.Explosion:
            useExplosionProp(pointer.x, pointer.y)
            break
        case PropType.Shrink:
            useShrinkProp()
            break
        case PropType.Lengthen:
            useLengthenProp()
            break
        case PropType.Float:
            useFloatProp()
            break
        case PropType.Speed:
            useSpeedProp()
            break
    }

    aa.play('bip')
}

function useExplosionProp(x: number, y: number) {
    // Remove all pieces within 1.5x piece size radius
    const explosionRadius = 1.5 * 40 // Base piece size
    const piecesToRemove = [] as number[]

    for (let i = 3; i < bodies.length; ++i) {
        const b = bodies[i] as Piece
        const distance = Math.sqrt((b.center.x - x) ** 2 + (b.center.y - y) ** 2)
        if (distance <= explosionRadius + b.r) {
            piecesToRemove.push(i)
        }
    }

    // Remove pieces in reverse order to avoid index shifting
    for (let i = piecesToRemove.length - 1; i >= 0; --i) {
        const index = piecesToRemove[i]
        const b = bodies[index] as Piece

        constraints = constraints.filter(c => c.parent != b)
        vertices = vertices.filter(p => p.parent != b)

        if (draggingPoint && draggingPoint.parent == b) {
            draggingPoint = null
            pointer.dragging = false
        }

        bodies.splice(index, 1)
        --count[b.n]
    }

    // Add explosion effect
    addExplosionEffect(x, y)
}

function useShrinkProp() {
    // Shrink all pieces by 30% for 10 seconds
    for (let i = 3; i < bodies.length; ++i) {
        const b = bodies[i] as Piece
        b.r *= 0.7
        // Update font size
        b.font = `bold ${0.1 * b.r + 28}px 'Segoe UI','Helvetica Neue',sans-serif`
    }

    // Schedule restore after 10 seconds
    setTimeout(() => {
        for (let i = 3; i < bodies.length; ++i) {
            const b = bodies[i] as Piece
            b.r /= 0.7
            // Update font size
            b.font = `bold ${0.1 * b.r + 28}px 'Segoe UI','Helvetica Neue',sans-serif`
        }
    }, 10000)
}

function useLengthenProp() {
    // Lengthen couch by 30% for 10 seconds
    if (!couch || !armrest0 || !armrest1) return

    const originalWidth = 400
    const newWidth = originalWidth * 1.3
    const deltaWidth = (newWidth - originalWidth) / 2

    // Move armrests outwards
    armrest0.vertices.forEach(p => p.position.x -= deltaWidth)
    armrest1.vertices.forEach(p => p.position.x += deltaWidth)

    // Schedule restore after 10 seconds
    setTimeout(() => {
        if (!couch || !armrest0 || !armrest1) return

        // Move armrests back
        armrest0.vertices.forEach(p => p.position.x += deltaWidth)
        armrest1.vertices.forEach(p => p.position.x -= deltaWidth)
    }, 10000)
}

function useFloatProp() {
    // Float prop effect is handled in Point.integrate()
    // We just need to add a new prop to the playerProps array
    // with the float type, which will be checked in the integrate method
    const floatProp = new Prop(PropType.Float, 0, 0)
    floatProp.activate()
    playerProps.push(floatProp)
}

function useSpeedProp() {
    // Speed up game by 150% for 12 seconds
    // This would require modifying the physics timestep
    // For simplicity, we'll increase the number of iterations
    const originalIterations = kNumIterations
    kNumIterations = Math.floor(originalIterations * 1.5)

    // Schedule restore after 12 seconds
    setTimeout(() => {
        kNumIterations = originalIterations
    }, 12000)
}

function addExplosionEffect(x: number, y: number) {
    // Add an explosion animation
    const explosion = {
        x: x,
        y: y,
        radius: 0,
        maxRadius: 150,
        opacity: 1,
        duration: 500, // milliseconds
        startTime: Date.now()
    }

    // Add explosion to a temporary array for rendering
    const explosions = [explosion]

    // Render explosion in main loop
    const renderExplosion = () => {
        const elapsed = Date.now() - explosion.startTime
        const progress = Math.min(elapsed / explosion.duration, 1)

        explosion.radius = explosion.maxRadius * progress
        explosion.opacity = 1 - progress

        context.save()
        context.globalAlpha = explosion.opacity
        context.beginPath()
        context.arc(explosion.x, explosion.y, explosion.radius, 0, Math.PI * 2)
        context.fillStyle = '#FF4444'
        context.fill()
        context.restore()

        if (progress < 1) {
            requestAnimationFrame(renderExplosion)
        }
    }

    renderExplosion()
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

    // Clear props
    props = []
    playerProps = []
    selectedProp = null
}
