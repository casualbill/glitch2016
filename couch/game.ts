/// <reference path="couch.d.ts" />

const loadingScreen = <HTMLElement>document.getElementById('load')
const startScreen = <HTMLElement>document.getElementById('home')
const startButton = <HTMLElement>document.getElementById('start')
const customSceneButton = <HTMLElement>document.getElementById('custom-scene')
const endScreen = <HTMLElement>document.getElementById('end')
const resetButton = <HTMLElement>document.getElementById('reset')

startScreen.addEventListener('mousedown', cancel)
startScreen.addEventListener('touchstart', cancel)

startButton.addEventListener('mousedown', () => start(false))
startButton.addEventListener('touchstart', () => start(false))

customSceneButton.addEventListener('mousedown', () => start(true))
customSceneButton.addEventListener('touchstart', () => start(true))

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

function start(useCustomScene: boolean) {
    if (useCustomScene && typeof sceneEditor !== 'undefined') {
        // 打开场景编辑器
        sceneEditor.openEditor();
        return;
    }
    
    container.removeChild(startScreen)

    aa.play('new')

    if ((isMobile || cscale > 1) && document.body.requestFullscreen) {
        document.body.requestFullscreen()
    }
}

function loadScene(sceneData: any) {
    if (!sceneData || !sceneData.furniture) return;
    
    sceneData.furniture.forEach((furnitureData: any) => {
        const furniture = Furniture.createFurniture(furnitureData.type, furnitureData.x, furnitureData.y);
        if (furniture) {
            furniture.rotation = furnitureData.rotation || 0;
            furniture.scale = furnitureData.scale || 1;
        }
    });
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
