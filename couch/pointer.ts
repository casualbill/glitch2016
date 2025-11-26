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

// Declare useProp function (implemented in main.ts)
declare function useProp(index: number): void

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

    // Check if clicking on a player prop
    const propSize = 50
    const spacing = 10
    const startX = cwidth - (playerProps.length * (propSize + spacing) + spacing)
    const startY = 20

    for (let i = 0; i < playerProps.length; ++i) {
        const x = startX + i * (propSize + spacing) + spacing
        const y = startY

        if (pointer.x >= x && pointer.x <= x + propSize && pointer.y >= y && pointer.y <= y + propSize) {
            // Toggle selected prop
            selectedProp = selectedProp === i ? null : i
            return
        }
    }

    // If a prop is selected, use it
    if (selectedProp !== null) {
        useProp(selectedProp)
        selectedProp = null
    }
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

    // For touch devices, use the first prop if any
    if (playerProps.length > 0) {
        useProp(0)
    }
})

document.addEventListener('touchcancel', event => {
    pointer.dragging = false
    draggingPoint = null
})

// Add keyboard support for using props
addEventListener('keydown', event => {
    if (event.code === 'Space') {
        event.preventDefault()
        if (selectedProp !== null) {
            useProp(selectedProp)
            selectedProp = null
        } else if (playerProps.length > 0) {
            // Use the first prop if none selected
            useProp(0)
        }
    }
})
