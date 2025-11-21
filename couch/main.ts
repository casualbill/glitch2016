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
let draggingPlayer: number | null = null

const register0 = new Vec2
const register1 = new Vec2

const count: { [n: number]: number } = {}

// Multiplayer variables
let gameMode: 'singleplayer' | 'multiplayer' = 'singleplayer'
let gameType: 'timed' | 'infinite' = 'infinite'
let playerCount: number = 1
let scores: number[] = [0, 0]
let timeLeft: number = 0
let timerInterval: number | null = null
let isPaused: boolean = false

//const numberOfCushions = 3

function mainloop() {
    if (isPaused) {
        requestAnimationFrame(mainloop)
        return
    }
    
    context.clearRect(0, 0, cwidth, cheight)
    
    // Draw divider for multiplayer
    if (gameMode === 'multiplayer' && playerCount === 2) {
        context.beginPath()
        context.moveTo(cwidth / 2, 0)
        context.lineTo(cwidth / 2, cheight)
        context.strokeStyle = '#fff'
        context.stroke()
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
                draggingPlayer = null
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
            
            // Update score for the player who merged the pieces
            if (gameMode === 'multiplayer') {
                const playerIndex = x < cwidth / 2 ? 0 : 1
                scores[playerIndex] += b.n << 1
                updateScores(scores)
                
                // Check for infinite mode win condition
                if (gameType === 'infinite' && (b.n << 1) === 2048) {
                    endGame(`Player ${playerIndex + 1}`)
                }
            } else {
                if (b.n == 1024) {
                    gameover()
                }
            }
        }
    }

    if (addPieces) {
        addPiecesRateLimit()
    }

    // Handle keyboard input for multiplayer
    if (gameMode === 'multiplayer') {
        // Player 1 control area: left half
        if (draggingPlayer === 0 && draggingPoint) {
            const speed = 5
            if (player1Input.up) draggingPoint.position.y -= speed
            if (player1Input.down) draggingPoint.position.y += speed
            if (player1Input.left) draggingPoint.position.x -= speed
            if (player1Input.right) draggingPoint.position.x += speed
            
            // Keep player 1's pieces in their half
            draggingPoint.position.x = Math.max(0, Math.min(cwidth / 2 - (draggingPoint.parent as any).r, draggingPoint.position.x))
        }
        
        // Player 2 control area: right half
        if (draggingPlayer === 1 && draggingPoint) {
            const speed = 5
            if (player2Input.up) draggingPoint.position.y -= speed
            if (player2Input.down) draggingPoint.position.y += speed
            if (player2Input.left) draggingPoint.position.x -= speed
            if (player2Input.right) draggingPoint.position.x += speed
            
            // Keep player 2's pieces in their half
            draggingPoint.position.x = Math.max(cwidth / 2 + (draggingPoint.parent as any).r, Math.min(cwidth, draggingPoint.position.x))
        }
        
        // Handle selection for both players
        if (player1Input.select && !draggingPlayer) {
            // Find the closest piece in player 1's area
            let closestPiece: Piece | null = null
            let closestDistance = 99999
            
            for (let b of bodies) {
                if (b instanceof Piece && b.center.x < cwidth / 2) {
                    const distance = b.center.distance(pointer)
                    if (distance < closestDistance && distance < b.r * 2) {
                        closestDistance = distance
                        closestPiece = b
                    }
                }
            }
            
            if (closestPiece) {
                draggingPoint = closestPiece.positions[0] as any
                draggingPlayer = 0
            }
        }
        
        if (player2Input.select && !draggingPlayer) {
            // Find the closest piece in player 2's area
            let closestPiece: Piece | null = null
            let closestDistance = 99999
            
            for (let b of bodies) {
                if (b instanceof Piece && b.center.x >= cwidth / 2) {
                    const distance = b.center.distance(pointer)
                    if (distance < closestDistance && distance < b.r * 2) {
                        closestDistance = distance
                        closestPiece = b
                    }
                }
            }
            
            if (closestPiece) {
                draggingPoint = closestPiece.positions[0]
                draggingPlayer = 1
            }
        }
        
        // Deselect when select key is released
        if (!player1Input.select && !player2Input.select && draggingPlayer) {
            draggingPoint = null
            draggingPlayer = null
        }
    } else {
        // Single player mode (original mouse/touch control)
        if (draggingPoint) {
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
    
    // Draw player indicators and scores for multiplayer
    if (gameMode === 'multiplayer' && playerCount === 2) {
        context.fillStyle = '#fff'
        context.font = '24px Arial'
        context.fillText('Player 1', 20, 40)
        context.fillText('Score: ' + scores[0], 20, 70)
        context.fillText('Player 2', cwidth - 100, 40)
        context.fillText('Score: ' + scores[1], cwidth - 100, 70)
    } else {
        // Draw score for single player
        context.fillStyle = '#fff'
        context.font = '24px Arial'
        context.fillText('Score: ' + scores[0], 20, 40)
    }
    
    // Draw timer for timed mode
    if (gameType === 'timed' && timeLeft > 0) {
        context.fillStyle = '#fff'
        context.font = '24px Arial'
        const minutes = Math.floor(timeLeft / 60)
        const seconds = timeLeft % 60
        context.fillText(`Time: ${minutes}:${seconds.toString().length === 1 ? '0' + seconds : seconds}`, cwidth / 2 - 60, 40)
    }

    if (draggingPoint) {
        context.beginPath()
        context.moveTo(draggingPoint.position.x, draggingPoint.position.y)
        context.lineTo(pointer.x, pointer.y)
        context.strokeStyle = '#FFD600'
        context.stroke()
    }

    requestAnimationFrame(mainloop)
}

function initMultiplayer(playerCount: number, type: 'timed' | 'infinite', time?: number) {
    gameMode = 'multiplayer'
    gameType = type
    playerCount = playerCount
    scores = [0, 0]
    isPaused = false
    
    // Initialize scores
    updateScores(scores)
    
    // Initialize timer if in timed mode
    if (type === 'timed' && time) {
        timeLeft = time
        timerInterval = setInterval(() => {
            if (!isPaused) {
                timeLeft--
                if (timeLeft <= 0) {
                    clearInterval(timerInterval!)
                    // Determine winner based on scores
                    if (scores[0] > scores[1]) {
                        endGame('Player 1')
                    } else if (scores[1] > scores[0]) {
                        endGame('Player 2')
                    } else {
                        endGame('Tie')
                    }
                }
            }
        }, 1000)
    }
    
    init()
}

function endGame(winner: string) {
    // Stop timer if running
    if (timerInterval) {
        clearInterval(timerInterval)
        timerInterval = null
    }
    
    // Show game results
    showGameResults(winner, scores)
}

function resetGame() {
    // Stop timer if running
    if (timerInterval) {
        clearInterval(timerInterval)
        timerInterval = null
    }
    
    // Reset game state
    gameMode = 'singleplayer'
    gameType = 'infinite'
    playerCount = 1
    scores = [0, 0]
    timeLeft = 0
    isPaused = false
    draggingPlayer = null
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
    
    if (gameMode === 'multiplayer' && playerCount === 2) {
        // Spawn pieces in each player's area
        new Piece(0.2 * cwidth, y)
        new Piece(0.8 * cwidth, y)
    } else {
        // Single player spawn
        new Piece(0.35 * cwidth, y)
        new Piece(0.65 * cwidth, y)
    }
}
