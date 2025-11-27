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

// 鼠标滚轮缩放功能
document.addEventListener('wheel', event => {
    event.preventDefault()
    
    if (mouseInteractionEnabled) {
        const delta = event.deltaY > 0 ? -kZoomSpeed : kZoomSpeed
        const newScale = viewScale * (1 + delta * mouseSensitivity)
        
        // 限制缩放范围
        viewScale = Math.min(Math.max(newScale, kMinViewScale), kMaxViewScale)
        
        // 调整视图偏移，使鼠标位置保持在屏幕上的相同位置
        const mouseX = (event.clientX - container.offsetLeft) * cscale
        const mouseY = (event.clientY - container.offsetTop) * cscale
        
        viewOffset.x += (mouseX - viewOffset.x) * (1 - 1 / (1 + delta * mouseSensitivity))
        viewOffset.y += (mouseY - viewOffset.y) * (1 - 1 / (1 + delta * mouseSensitivity))
    }
})

// 全局键盘事件处理
let shiftKeyPressed = false
let ctrlKeyPressed = false
let altKeyPressed = false

document.addEventListener('keydown', event => {
    shiftKeyPressed = event.shiftKey
    ctrlKeyPressed = event.ctrlKey || event.metaKey // 支持Mac的Command键
    altKeyPressed = event.altKey || (event as any).optionKey // 支持Mac的Option键
})

document.addEventListener('keyup', event => {
    shiftKeyPressed = event.shiftKey
    ctrlKeyPressed = event.ctrlKey || event.metaKey
    altKeyPressed = event.altKey || (event as any).optionKey
})

// 为了在main.ts中访问键盘状态，我们需要将这些变量暴露到全局作用域
;(window as any).event = {
    get shiftKey() { return shiftKeyPressed },
    get ctrlKey() { return ctrlKeyPressed },
    get altKey() { return altKeyPressed }
}
