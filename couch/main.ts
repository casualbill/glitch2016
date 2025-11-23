/// <reference path="couch.d.ts" />



// 声明全局函数
declare function updateMesh(body: Body): void
declare function removeMesh(body: Body): void
declare function renderThree(): void


















const kFriction = 0.9
const kFrictionGround = 0.6
const kForceDrag = 0.24

let bodies = [] as Body[]
let vertices = [] as Point[]
let constraints = [] as Constraint[]

let draggingPoint: Point | null = null

const register0 = new Vec3
const register1 = new Vec3

const count: { [n: number]: number } = {}

//const numberOfCushions = 3

function mainloop() {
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

            removeMesh(b)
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
        const z = 0.5 * (b.center.z + other.center.z)

        if (minDistance > 2 * b.r) {
            for (let p of b.positions) {
                p.x += (x - p.x) * kAttractiveForce
                p.y += (y - p.y) * kAttractiveForce
                p.z += (z - p.z) * kAttractiveForce
            }

            for (let p of other.positions) {
                p.x += (x - p.x) * kAttractiveForce
                p.y += (y - p.y) * kAttractiveForce
                p.z += (z - p.z) * kAttractiveForce
            }
        }
        else {
            constraints = constraints.filter(c => c.parent != b && c.parent != other)
            vertices = vertices.filter(p => p.parent != b && p.parent != other)

            if (draggingPoint && (draggingPoint.parent == b || draggingPoint.parent == other)) {
                draggingPoint = null
                pointer.dragging = false
            }

            removeMesh(b)
            removeMesh(other)
            bodies.splice(index, 1)
            bodies[i] = new Piece(x, y, z, b.n << 1, false)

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

    if (draggingPoint) {
        draggingPoint.position.x += (pointer.x - draggingPoint.position.x) * kForceDrag
        draggingPoint.position.y += (pointer.y - draggingPoint.position.y) * kForceDrag
        // 简单的z轴拖拽控制
        draggingPoint.position.z += (pointer.z - draggingPoint.position.z) * kForceDrag * 0.5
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
                    resolve(bodies[i], bodies[j])
                }
            }
        }
    }

    // 更新3D模型
    for (let b of bodies) {
        updateMesh(b)
    }

    // 渲染3D场景
    renderThree()
}

function spawnLocation() {
    return (Math.random() * 0.3 + 0.35) * cwidth
}

const addPiecesRateLimit = debounce(function () {
    const has256 = count[256] || count[512] || count[1024]

    // 随机z位置
    const z = (Math.random() - 0.5) * 100

    if (count[2]) {
        new Piece(spawnLocation(), -40, z)
    } else if (count[4]) {
        new Piece(spawnLocation(), -44, z, 4)
    } else if (has256) {
        if (count[8]) {
            new Piece(spawnLocation(), -48, z, 8)
        } else {
            new Piece(0.35 * cwidth, -44, -20, 4)
            new Piece(0.65 * cwidth, -44, 20, 4)
        }
    } else {
        new Piece(0.35 * cwidth, -40, -20)
        new Piece(0.65 * cwidth, -40, 20)
    }

    aa.play('new')
}, 300)

let couch: Cushion | null = null
let armrest0: Cushion | null = null
let armrest1: Cushion | null = null



function init() {
    initThree()
    for (let n = 2; n <= 2048; n *= 2) {
        count[n] = 0
    }

    couch = new Cushion(280, 480, 0, 400, 60)
    armrest0 = new Cushion(220, 420, -50, 60, 120)
    armrest1 = new Cushion(680, 420, 50, 60, 120)

    new Constraint(couch, couch.handle0, armrest0.handle0, 0.1)
    new Constraint(couch, couch.handle1, armrest1.handle1, 0.1)

    const y = cheight * 0.5

    new Piece(0.35 * cwidth, y, -20)
    new Piece(0.65 * cwidth, y, 20)
}
