/// <reference path="couch.d.ts" />

const loadingScreen = <HTMLElement>document.getElementById('load')
const startScreen = <HTMLElement>document.getElementById('home')
const startButton = <HTMLElement>document.getElementById('start')
const customSceneButton = <HTMLElement>document.getElementById('custom-scene')
const endScreen = <HTMLElement>document.getElementById('end')
const resetButton = <HTMLElement>document.getElementById('reset')
const sceneEditor = <HTMLElement>document.getElementById('scene-editor')
const saveSceneButton = <HTMLElement>document.getElementById('save-scene')
const loadSceneButton = <HTMLElement>document.getElementById('load-scene')
const backToMenuButton = <HTMLElement>document.getElementById('back-to-menu')

startScreen.addEventListener('mousedown', cancel)
startScreen.addEventListener('touchstart', cancel)

startButton.addEventListener('mousedown', start)
startButton.addEventListener('touchstart', start)

customSceneButton.addEventListener('mousedown', openSceneEditor)
customSceneButton.addEventListener('touchstart', openSceneEditor)

endScreen.addEventListener('mousedown', cancel)
endScreen.addEventListener('touchstart', cancel)

resetButton.addEventListener('mousedown', reset)
resetButton.addEventListener('touchstart', reset)

sceneEditor.addEventListener('mousedown', cancel)
sceneEditor.addEventListener('touchstart', cancel)

saveSceneButton.addEventListener('mousedown', saveScene)
saveSceneButton.addEventListener('touchstart', saveScene)

loadSceneButton.addEventListener('mousedown', loadScene)
loadSceneButton.addEventListener('touchstart', loadScene)

backToMenuButton.addEventListener('mousedown', backToMenu)
backToMenuButton.addEventListener('touchstart', backToMenu)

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

function openSceneEditor() {
    container.removeChild(startScreen)
    sceneEditor.style.display = 'block'
    // 初始化场景编辑器
    initSceneEditor()
}

function backToMenu() {
    sceneEditor.style.display = 'none'
    container.appendChild(startScreen)
}

function saveScene() {
    // 保存场景为JSON文件
    const sceneData = {
        furniture: bodies.filter(body => body instanceof Furniture).map(furniture => ({
            type: (furniture as Furniture).type,
            x: furniture.center.x,
            y: furniture.center.y,
            rotation: (furniture as Furniture).rotation,
            scale: (furniture as Furniture).scale
        }))
    }
    
    const dataStr = JSON.stringify(sceneData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    
    // 生成文件名：scene_YYYYMMDD_HHMMSS.json
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    const hour = String(now.getHours()).padStart(2, '0')
    const minute = String(now.getMinutes()).padStart(2, '0')
    const second = String(now.getSeconds()).padStart(2, '0')
    const fileName = `scene_${year}${month}${day}_${hour}${minute}${second}.json`
    
    link.href = url
    link.download = fileName
    link.click()
    URL.revokeObjectURL(url)
}

function loadScene() {
    // 加载场景JSON文件
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'application/json'
    input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files[0]
        if (file) {
            const reader = new FileReader()
            reader.onload = (event) => {
                try {
                    const sceneData = JSON.parse(event.target.result as string)
                    // 清除当前场景中的家具
                    bodies = bodies.filter(body => !(body instanceof Furniture))
                    vertices = vertices.filter(vertex => !(vertex.parent instanceof Furniture))
                    constraints = constraints.filter(constraint => !(constraint.parent instanceof Furniture))
                    
                    // 添加加载的家具
                    sceneData.furniture.forEach((furnitureData: any) => {
                        const furniture = new Furniture(furnitureData.type, furnitureData.x, furnitureData.y)
                        furniture.rotation = furnitureData.rotation
                        furniture.scale = furnitureData.scale
                        bodies.push(furniture)
                    })
                } catch (error) {
                    console.error('Failed to load scene:', error)
                }
            }
            reader.readAsText(file)
        }
    }
    input.click()
}

function initSceneEditor() {
    // 初始化场景编辑器
    const editorCanvas = <HTMLCanvasElement>document.getElementById('editor-canvas')
    const context = editorCanvas.getContext('2d')
    
    // 设置画布大小
    editorCanvas.width = 1000
    editorCanvas.height = 600
    
    // 初始化家具库拖拽
    const furnitureItems = document.querySelectorAll('.furniture-item')
    furnitureItems.forEach(item => {
        item.addEventListener('mousedown', (e) => {
            const type = (e.target as HTMLElement).dataset.type
            if (type) {
                // 开始拖拽家具
                startDraggingFurniture(type)
            }
        })
    })
    
    // 初始化编辑器画布事件
    editorCanvas.addEventListener('mousedown', (e) => {
        const rect = editorCanvas.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top
        selectFurnitureAt(x, y)
    })
    
    // 初始化键盘事件
    document.addEventListener('keydown', (e) => {
        const selectedFurniture = bodies.find(body => body instanceof Furniture && (body as Furniture).selected) as Furniture
        if (selectedFurniture) {
            switch (e.key) {
                case 'r':
                case 'R':
                    // 旋转家具
                    selectedFurniture.rotate(Math.PI / 2)
                    break
                case '+':
                case '=':
                    // 放大家具
                    selectedFurniture.scaleBy(1.1)
                    break
                case '-':
                case '_':
                    // 缩小家具
                    selectedFurniture.scaleBy(0.9)
                    break
                case 'Delete':
                    // 删除家具
                    deleteFurniture(selectedFurniture)
                    break
            }
        }
    })
    
    // 初始化鼠标滚轮事件
    editorCanvas.addEventListener('wheel', (e) => {
        const selectedFurniture = bodies.find(body => body instanceof Furniture && (body as Furniture).selected) as Furniture
        if (selectedFurniture) {
            e.preventDefault()
            // 根据滚轮方向旋转家具
            const angle = e.deltaY > 0 ? Math.PI / 2 : -Math.PI / 2
            selectedFurniture.rotate(angle)
        }
    })
}

function startDraggingFurniture(type: string) {
    // 开始拖拽家具
    const editorCanvas = <HTMLCanvasElement>document.getElementById('editor-canvas')
    
    const onMouseMove = (e: MouseEvent) => {
        // 可以添加拖拽预览
    }
    
    const onMouseUp = (e: MouseEvent) => {
        const rect = editorCanvas.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top
        addFurnitureToScene(type, x, y)
        
        document.removeEventListener('mousemove', onMouseMove)
        document.removeEventListener('mouseup', onMouseUp)
    }
    
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
}

function addFurnitureToScene(type: string, x: number, y: number) {
    // 检查家具数量是否达到限制
    const furnitureCount = bodies.filter(body => body instanceof Furniture).length
    if (furnitureCount >= 10) {
        alert('已达到最大家具数量')
        return
    }
    
    // 添加家具到场景
    const furniture = new Furniture(type, x, y)
    bodies.push(furniture)
}

function selectFurnitureAt(x: number, y: number) {
    // 取消当前选中的家具
    bodies.forEach(body => {
        if (body instanceof Furniture) {
            (body as Furniture).selected = false
        }
    })
    
    // 选择点击位置的家具
    for (let body of bodies) {
        if (body instanceof Furniture) {
            const furniture = body as Furniture
            // 检查点击位置是否在家具范围内
            const rect = {
                x: furniture.center.x - furniture.halfExtents.x,
                y: furniture.center.y - furniture.halfExtents.y,
                width: furniture.halfExtents.x * 2,
                height: furniture.halfExtents.y * 2
            }
            
            if (x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height) {
                furniture.selected = true
                break
            }
        }
    }
}

function deleteFurniture(furniture: Furniture) {
    // 删除家具
    const index = bodies.indexOf(furniture)
    if (index !== -1) {
        bodies.splice(index, 1)
    }
    
    // 删除相关的顶点和约束
    vertices = vertices.filter(vertex => vertex.parent !== furniture)
    constraints = constraints.filter(constraint => constraint.parent !== furniture)
}

