/// <reference path="couch.d.ts" />

interface IPointer extends IVec2 {
    dragging: boolean
    x: number
    y: number
}

const pointer: IPointer = {
    dragging: false,
    x: 0,
    y: 0,
}

// Import functions from game.ts
declare function togglePause(): void

interface IPlayerInput {
    up: boolean
    down: boolean
    left: boolean
    right: boolean
    select: boolean
}

const player1Input: IPlayerInput = {
    up: false,
    down: false,
    left: false,
    right: false,
    select: false
}

const player2Input: IPlayerInput = {
    up: false,
    down: false,
    left: false,
    right: false,
    select: false
}

// Keyboard event listeners
document.addEventListener('keydown', (event) => {
    // Player 1 controls: WASD + Left Ctrl
    switch(event.key) {
        case 'w':
            player1Input.up = true
            break
        case 's':
            player1Input.down = true
            break
        case 'a':
            player1Input.left = true
            break
        case 'd':
            player1Input.right = true
            break
        case 'Control':
            if (event.location === 1) { // Left Ctrl
                player1Input.select = true
            }
            break
    }
    
    // Player 2 controls: Arrow keys + Right Ctrl
    switch(event.key) {
        case 'ArrowUp':
            player2Input.up = true
            break
        case 'ArrowDown':
            player2Input.down = true
            break
        case 'ArrowLeft':
            player2Input.left = true
            break
        case 'ArrowRight':
            player2Input.right = true
            break
        case 'Control':
            if (event.location === 2) { // Right Ctrl
                player2Input.select = true
            }
            break
    }
    
    // Pause/Resume with Escape key
    if (event.key === 'Escape') {
        togglePause()
    }
})

document.addEventListener('keyup', (event) => {
    // Player 1 controls: WASD + Left Ctrl
    switch(event.key) {
        case 'w':
            player1Input.up = false
            break
        case 's':
            player1Input.down = false
            break
        case 'a':
            player1Input.left = false
            break
        case 'd':
            player1Input.right = false
            break
        case 'Control':
            if (event.location === 1) { // Left Ctrl
                player1Input.select = false
            }
            break
    }
    
    // Player 2 controls: Arrow keys + Right Ctrl
    switch(event.key) {
        case 'ArrowUp':
            player2Input.up = false
            break
        case 'ArrowDown':
            player2Input.down = false
            break
        case 'ArrowLeft':
            player2Input.left = false
            break
        case 'ArrowRight':
            player2Input.right = false
            break
        case 'Control':
            if (event.location === 2) { // Right Ctrl
                player2Input.select = false
            }
            break
    }
})

interface IPointerEvent {
    clientX: number
    clientY: number
}

function setPointerPosition(event: IPointerEvent) {
    pointer.x = (event.clientX - container.offsetLeft) * cscale
    pointer.y = (event.clientY - container.offsetTop) * cscale
}

addEventListener('mousedown', event => {
    event.preventDefault()

    pointer.dragging = true
    setPointerPosition(event)
})

addEventListener('mousemove', event => {
    event.preventDefault()

    setPointerPosition(event)
})

addEventListener('mouseup', event => {
    event.preventDefault()

    pointer.dragging = false
    draggingPoint = null
})

document.addEventListener('touchstart', event => {
    const target = <HTMLElement>event.target
    if (target.tagName != 'INPUT' && target.tagName != 'LABEL') {
        event.preventDefault()
    }

    pointer.dragging = true
    setPointerPosition(event.targetTouches[0])
})

document.addEventListener('touchmove', event => {
    event.preventDefault()

    setPointerPosition(event.targetTouches[0])
})

document.addEventListener('touchend', event => {
    pointer.dragging = false
    draggingPoint = null
})

document.addEventListener('touchcancel', event => {
    pointer.dragging = false
    draggingPoint = null
})
