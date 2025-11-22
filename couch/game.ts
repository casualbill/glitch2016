/// <reference path="couch.d.ts" />

const loadingScreen = <HTMLElement>document.getElementById('load')
const startScreen = <HTMLElement>document.getElementById('home')
const startButton = <HTMLElement>document.getElementById('start')
const endScreen = <HTMLElement>document.getElementById('end')
const resetButton = <HTMLElement>document.getElementById('reset')

startScreen.addEventListener('mousedown', cancel)
startScreen.addEventListener('touchstart', cancel)

startButton.addEventListener('mousedown', start)
startButton.addEventListener('touchstart', start)

endScreen.addEventListener('mousedown', cancel)
endScreen.addEventListener('touchstart', cancel)

resetButton.addEventListener('mousedown', reset)
resetButton.addEventListener('touchstart', reset)

function cancel(event: Event) {
    const target = <HTMLElement>event.target
    if (target.tagName != 'INPUT' && target.tagName != 'LABEL') {
        event.preventDefault()
        event.stopPropagation()
    }
}

function start() {
    container.removeChild(startScreen)

    aa.play('new')

    if ((isMobile || cscale > 1) && document.body.requestFullscreen) {
        document.body.requestFullscreen()
    }
}

function gameover() {
    endScreen.style.display = 'block'

    aa.play('win')
}

function reset() {
    endScreen.style.display = 'none'

    aa.play('new')

    bodies = []
    vertices = []
    constraints = []

    draggingPoint = null
    pointer.dragging = false

    init()
}

// 截图功能实现
const screenshotButton = <HTMLElement>document.getElementById('screenshot')
let isSelectingArea = false
let selectionStart = { x: 0, y: 0 }
let selectionEnd = { x: 0, y: 0 }

// 添加截图按钮点击事件
if (screenshotButton) {
    screenshotButton.addEventListener('click', () => {
        // 隐藏截图按钮，避免被截图包含
        screenshotButton.style.display = 'none'
        
        // 创建一个临时Canvas用于合并两个Canvas的内容
        const tempCanvas = document.createElement('canvas')
        const tempContext = tempCanvas.getContext('2d')
        
        if (tempContext) {
            // 设置临时Canvas的尺寸与游戏Canvas一致
            tempCanvas.width = cwidth
            tempCanvas.height = cheight
            
            // 先绘制背景Canvas
            tempContext.drawImage(backcanvas, 0, 0)
            
            // 再绘制游戏内容Canvas
            tempContext.drawImage(canvas, 0, 0)
            
            // 保存完整截图
            saveScreenshot(tempCanvas, 'full')
        }
        
        // 显示截图按钮
        screenshotButton.style.display = 'block'
    })
}

// 区域截图功能
canvas.addEventListener('mousedown', (event) => {
    // 如果按住Ctrl键或Cmd键，则开始区域截图
    if (event.ctrlKey || event.metaKey) {
        isSelectingArea = true
        const rect = canvas.getBoundingClientRect()
        selectionStart = {
            x: Math.round((event.clientX - rect.left) * cscale),
            y: Math.round((event.clientY - rect.top) * cscale)
        }
        selectionEnd = { ...selectionStart }
        event.preventDefault()
    }
})

canvas.addEventListener('mousemove', (event) => {
    if (isSelectingArea) {
        const rect = canvas.getBoundingClientRect()
        selectionEnd = {
            x: Math.round((event.clientX - rect.left) * cscale),
            y: Math.round((event.clientY - rect.top) * cscale)
        }
        // 绘制选区框
        drawSelectionBox()
    }
})

canvas.addEventListener('mouseup', (event) => {
    if (isSelectingArea) {
        isSelectingArea = false
        
        // 隐藏截图按钮，避免被截图包含
        screenshotButton.style.display = 'none'
        
        // 创建一个临时Canvas用于合并两个Canvas的内容
        const tempCanvas = document.createElement('canvas')
        const tempContext = tempCanvas.getContext('2d')
        
        if (tempContext) {
            // 设置临时Canvas的尺寸与游戏Canvas一致
            tempCanvas.width = cwidth
            tempCanvas.height = cheight
            
            // 先绘制背景Canvas
            tempContext.drawImage(backcanvas, 0, 0)
            
            // 再绘制游戏内容Canvas
            tempContext.drawImage(canvas, 0, 0)
            
            // 计算选区的实际尺寸
            const x = Math.min(selectionStart.x, selectionEnd.x)
            const y = Math.min(selectionStart.y, selectionEnd.y)
            const width = Math.abs(selectionEnd.x - selectionStart.x)
            const height = Math.abs(selectionEnd.y - selectionStart.y)
            
            // 如果选区太小，则不保存
            if (width > 10 && height > 10) {
                // 创建一个新的Canvas用于保存区域截图
                const areaCanvas = document.createElement('canvas')
                const areaContext = areaCanvas.getContext('2d')
                
                if (areaContext) {
                    areaCanvas.width = width
                    areaCanvas.height = height
                    areaContext.drawImage(tempCanvas, x, y, width, height, 0, 0, width, height)
                    saveScreenshot(areaCanvas, 'area')
                }
            }
        }
        
        // 显示截图按钮
        screenshotButton.style.display = 'block'
    }
})

// 绘制选区框
function drawSelectionBox() {
    // 保存当前上下文状态
    context.save()
    
    // 设置选区框样式
    context.strokeStyle = 'rgba(255, 255, 255, 0.8)'
    context.lineWidth = 2
    context.setLineDash([5, 5])
    
    // 计算选区的实际位置和尺寸
    const x = Math.min(selectionStart.x, selectionEnd.x)
    const y = Math.min(selectionStart.y, selectionEnd.y)
    const width = Math.abs(selectionEnd.x - selectionStart.x)
    const height = Math.abs(selectionEnd.y - selectionStart.y)
    
    // 绘制选区框
    context.strokeRect(x, y, width, height)
    
    // 恢复上下文状态
    context.restore()
}

// 保存截图到本地
function saveScreenshot(canvas: HTMLCanvasElement, type: 'full' | 'area') {
    // 创建一个链接元素
    const link = document.createElement('a')
    
    // 生成唯一的文件名
    const timestamp = new Date().toISOString().replace(/:/g, '-').substring(0, 19)
    const filename = `game_screenshot_${type}_${timestamp}.png`
    
    // 设置链接的下载属性和URL
    link.download = filename
    link.href = canvas.toDataURL('image/png')
    
    // 触发点击事件下载图片
    link.click()
    
    // 显示提示信息
    alert(`截图已保存为: ${filename}`)
}
