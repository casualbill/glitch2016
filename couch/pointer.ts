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

    // 检查是否拾取道具
    if (propManager.checkPickup(pointer.x, pointer.y)) {
        return;
    }

    // 检查是否点击了玩家持有的道具
    const propSize = 50;
    const margin = 20;
    const startX = cwidth - (propManager.maxProps * (propSize + margin) + margin);
    const startY = margin;

    for (let i = 0; i < propManager.maxProps; i++) {
        const x = startX + i * (propSize + margin);
        const y = startY;

        if (pointer.x >= x && pointer.x <= x + propSize && pointer.y >= y && pointer.y <= y + propSize) {
            // 使用道具
            propManager.useProp(i, pointer.x, pointer.y);
            break;
        }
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

    // 检查是否拾取道具
    if (propManager.checkPickup(pointer.x, pointer.y)) {
        return;
    }

    // 检查是否点击了玩家持有的道具
    const propSize = 50;
    const margin = 20;
    const startX = cwidth - (propManager.maxProps * (propSize + margin) + margin);
    const startY = margin;

    for (let i = 0; i < propManager.maxProps; i++) {
        const x = startX + i * (propSize + margin);
        const y = startY;

        if (pointer.x >= x && pointer.x <= x + propSize && pointer.y >= y && pointer.y <= y + propSize) {
            // 使用道具
            propManager.useProp(i, pointer.x, pointer.y);
            break;
        }
    }
})

document.addEventListener('touchcancel', event => {
    pointer.dragging = false
    draggingPoint = null
})
