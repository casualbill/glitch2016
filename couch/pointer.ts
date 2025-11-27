/// <reference path="couch.d.ts" />

interface IPointer extends IVec2 {
    dragging: boolean
    x: number
    y: number
    lastX: number
    lastY: number
    lastMoveTime: number
    clickStartTime: number
    clickStartPoint: Vec2 | null
    dragStartPoint: Vec2 | null
    isShiftPressed: boolean
    isCtrlPressed: boolean
    isAltPressed: boolean
}

const pointer: IPointer = {
    dragging: false,
    x: 0,
    y: 0,
    lastX: 0,
    lastY: 0,
    lastMoveTime: 0,
    clickStartTime: 0,
    clickStartPoint: null,
    dragStartPoint: null,
    isShiftPressed: false,
    isCtrlPressed: false,
    isAltPressed: false,
}

interface IPointerEvent {
    clientX: number
    clientY: number
}

function setPointerPosition(event: IPointerEvent) {
    pointer.lastX = pointer.x
    pointer.lastY = pointer.y
    pointer.x = (event.clientX - container.offsetLeft) * cscale
    pointer.y = (event.clientY - container.offsetTop) * cscale
    pointer.lastMoveTime = Date.now()
}

document.addEventListener('mousedown', event => {
    event.preventDefault()

    pointer.dragging = true
    pointer.clickStartTime = Date.now()
    pointer.clickStartPoint = new Vec2(pointer.x, pointer.y)
    pointer.dragStartPoint = new Vec2(pointer.x, pointer.y)
    setPointerPosition(event)
})

document.addEventListener('mousemove', event => {
    event.preventDefault()

    setPointerPosition(event)
})

document.addEventListener('mouseup', event => {
    event.preventDefault()

    // Apply click force if it was a short click
    if (pointer.clickStartTime > 0) {
        const clickDuration = Date.now() - pointer.clickStartTime
        const maxDuration = 2000 // 2 seconds
        const minDuration = 500 // 0.5 seconds
        
        if (clickDuration >= minDuration && clickDuration <= maxDuration && gameSettings.mouseInteractionEnabled) {
            applyClickForce(pointer.clickStartPoint!, clickDuration)
        }
    }
    
    // Apply弹射force if Ctrl was pressed during drag
    if (pointer.isCtrlPressed && pointer.dragStartPoint && draggingPoint && gameSettings.mouseInteractionEnabled) {
        const endPoint = new Vec2(pointer.x, pointer.y)
        applyCatapultForce(draggingPoint.parent, pointer.dragStartPoint, endPoint)
    }

    pointer.dragging = false
    pointer.clickStartTime = 0
    pointer.clickStartPoint = null
    pointer.dragStartPoint = null
    draggingPoint = null
})

document.addEventListener('touchstart', event => {
    const target = <HTMLElement>event.target
    if (target.tagName != 'INPUT' && target.tagName != 'LABEL') {
        event.preventDefault()
    }

    pointer.dragging = true
    pointer.clickStartTime = Date.now()
    pointer.clickStartPoint = new Vec2(pointer.x, pointer.y)
    pointer.dragStartPoint = new Vec2(pointer.x, pointer.y)
    setPointerPosition(event.targetTouches[0])
})

document.addEventListener('touchmove', event => {
    event.preventDefault()

    setPointerPosition(event.targetTouches[0])
})

document.addEventListener('touchend', event => {
    // Apply click force if it was a short touch
    if (pointer.clickStartTime > 0) {
        const clickDuration = Date.now() - pointer.clickStartTime
        const maxDuration = 2000 // 2 seconds
        const minDuration = 500 // 0.5 seconds
        
        if (clickDuration >= minDuration && clickDuration <= maxDuration && gameSettings.mouseInteractionEnabled) {
            applyClickForce(pointer.clickStartPoint!, clickDuration)
        }
    }
    
    // Apply弹射force if Ctrl was pressed during drag (simulated on touch)
    if (pointer.isCtrlPressed && pointer.dragStartPoint && draggingPoint && gameSettings.mouseInteractionEnabled) {
        const endPoint = new Vec2(pointer.x, pointer.y)
        applyCatapultForce(draggingPoint.parent, pointer.dragStartPoint, endPoint)
    }

    pointer.dragging = false
    pointer.clickStartTime = 0
    pointer.clickStartPoint = null
    pointer.dragStartPoint = null
    draggingPoint = null
})

document.addEventListener('touchcancel', event => {
    pointer.dragging = false
    pointer.clickStartTime = 0
    pointer.clickStartPoint = null
    pointer.dragStartPoint = null
    draggingPoint = null
})

// Keyboard event listeners
document.addEventListener('keydown', event => {
    switch (event.key) {
        case 'Shift':
            pointer.isShiftPressed = true
            break
        case 'Control':
            pointer.isCtrlPressed = true
            break
        case 'Alt':
            pointer.isAltPressed = true
            break
    }
})

document.addEventListener('keyup', event => {
    switch (event.key) {
        case 'Shift':
            pointer.isShiftPressed = false
            break
        case 'Control':
            pointer.isCtrlPressed = false
            break
        case 'Alt':
            pointer.isAltPressed = false
            break
    }
})

// Mouse wheel event listener
document.addEventListener('wheel', event => {
    event.preventDefault()
    
    if (!gameSettings.mouseInteractionEnabled) return
    
    // Zoom in/out based on wheel delta
    const zoomFactor = event.deltaY > 0 ? 0.9 : 1.1
    const newZoomLevel = Math.max(gameSettings.minZoom, Math.min(gameSettings.maxZoom, gameSettings.zoomLevel * zoomFactor))
    
    if (newZoomLevel !== gameSettings.zoomLevel) {
        gameSettings.zoomLevel = newZoomLevel
        // Apply zoom to canvas
        applyZoom()
    }
})

function applyClickForce(clickPoint: Vec2, duration: number) {
    const maxDuration = 2000
    const minDuration = 500
    const forceMultiplier = (duration - minDuration) / (maxDuration - minDuration) * 10 * gameSettings.sensitivity
    
    for (let b of bodies) {
        const distance = b.center.distance(clickPoint)
        if (distance < 150) {
            const force = new Vec2()
            force.setSubtract(b.center, clickPoint)
            force.multiplyScalar(forceMultiplier / (distance + 1))
            
            for (let p of b.vertices) {
                p.position.add(force)
            }
        }
    }
}

function applyCatapultForce(body: Body, startPoint: Vec2, endPoint: Vec2) {
    const distance = startPoint.distance(endPoint)
    const maxDistance = 100
    const forceMultiplier = Math.min(distance / maxDistance, 1) * 20 * gameSettings.sensitivity
    
    const force = new Vec2()
    force.setSubtract(startPoint, endPoint)
    force.multiplyScalar(forceMultiplier / (distance + 1))
    
    for (let p of body.vertices) {
        p.position.add(force)
    }
}

function applyZoom() {
    // Apply zoom transformation to canvas
    context.setTransform(gameSettings.zoomLevel, 0, 0, gameSettings.zoomLevel, 0, 0)
    // Need to adjust pointer coordinates for zoom
    cscale *= gameSettings.zoomLevel
}

// Prevent context menu on right click
document.addEventListener('contextmenu', event => {
    event.preventDefault()
})
