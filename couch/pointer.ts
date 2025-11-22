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
    draggedBody = null
    forceFieldActive = false
    windFieldActive = false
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
    draggedBody = null
    forceFieldActive = false
    windFieldActive = false
})

document.addEventListener('touchcancel', event => {
    pointer.dragging = false
    draggingPoint = null
    draggedBody = null
    forceFieldActive = false
    windFieldActive = false
})

// Keyboard event handlers
addEventListener('keydown', event => {
    shiftPressed = event.shiftKey
    ctrlPressed = event.ctrlKey || event.metaKey
    altPressed = event.altKey || event.optionKey
})

addEventListener('keyup', event => {
    shiftPressed = event.shiftKey
    ctrlPressed = event.ctrlKey || event.metaKey
    altPressed = event.altKey || event.optionKey
})

// Mouse wheel event handler for zoom
addEventListener('wheel', event => {
    event.preventDefault()
    
    const zoomFactor = 0.1
    if (event.deltaY < 0) {
        cameraScale = Math.min(cameraScale + zoomFactor, 2.0)
    } else {
        cameraScale = Math.max(cameraScale - zoomFactor, 0.5)
    }
})
