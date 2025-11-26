/// <reference path="couch.d.ts" />

const loadingScreen = <HTMLElement>document.getElementById('load')
const startScreen = <HTMLElement>document.getElementById('home')
const startButton = <HTMLElement>document.getElementById('start')
const physicsButton = <HTMLElement>document.getElementById('physicsButton')
const physicsMenu = <HTMLElement>document.getElementById('physicsMenu')
const resetPhysicsButton = <HTMLElement>document.getElementById('resetPhysics')
const closePhysicsButton = <HTMLElement>document.getElementById('closePhysics')
const endScreen = <HTMLElement>document.getElementById('end')
const resetButton = <HTMLElement>document.getElementById('reset')

// 物理参数控件
const gravitySlider = <HTMLInputElement>document.getElementById('gravity')
const gravityValue = <HTMLInputElement>document.getElementById('gravityValue')
const massSlider = <HTMLInputElement>document.getElementById('mass')
const massValue = <HTMLInputElement>document.getElementById('massValue')
const frictionSlider = <HTMLInputElement>document.getElementById('friction')
const frictionValue = <HTMLInputElement>document.getElementById('frictionValue')
const elasticitySlider = <HTMLInputElement>document.getElementById('elasticity')
const elasticityValue = <HTMLInputElement>document.getElementById('elasticityValue')
const dragSlider = <HTMLInputElement>document.getElementById('drag')
const dragValue = <HTMLInputElement>document.getElementById('dragValue')
const stiffnessSlider = <HTMLInputElement>document.getElementById('stiffness')
const stiffnessValue = <HTMLInputElement>document.getElementById('stiffnessValue')

startScreen.addEventListener('mousedown', cancel)
startScreen.addEventListener('touchstart', cancel)

startButton.addEventListener('mousedown', start)
startButton.addEventListener('touchstart', start)

// 物理设置按钮事件
physicsButton.addEventListener('mousedown', () => {
    physicsMenu.style.display = 'block'
})
physicsButton.addEventListener('touchstart', () => {
    physicsMenu.style.display = 'block'
})

// 重置物理参数按钮事件
resetPhysicsButton.addEventListener('mousedown', () => {
    // 重置为默认值
    physicsConfig.gravity = defaultPhysicsConfig.gravity
    physicsConfig.pieceMass = defaultPhysicsConfig.pieceMass
    physicsConfig.friction = defaultPhysicsConfig.friction
    physicsConfig.elasticity = defaultPhysicsConfig.elasticity
    physicsConfig.forceDrag = defaultPhysicsConfig.forceDrag
    physicsConfig.stiffness = defaultPhysicsConfig.stiffness
    
    // 更新UI
    gravitySlider.value = physicsConfig.gravity.toString()
    gravityValue.value = physicsConfig.gravity.toString()
    massSlider.value = physicsConfig.pieceMass.toString()
    massValue.value = physicsConfig.pieceMass.toString()
    frictionSlider.value = physicsConfig.friction.toString()
    frictionValue.value = physicsConfig.friction.toString()
    elasticitySlider.value = physicsConfig.elasticity.toString()
    elasticityValue.value = physicsConfig.elasticity.toString()
    dragSlider.value = physicsConfig.forceDrag.toString()
    dragValue.value = physicsConfig.forceDrag.toString()
    stiffnessSlider.value = physicsConfig.stiffness.toString()
    stiffnessValue.value = physicsConfig.stiffness.toString()
})
resetPhysicsButton.addEventListener('touchstart', () => {
    // 重置为默认值
    physicsConfig.gravity = defaultPhysicsConfig.gravity
    physicsConfig.pieceMass = defaultPhysicsConfig.pieceMass
    physicsConfig.friction = defaultPhysicsConfig.friction
    physicsConfig.elasticity = defaultPhysicsConfig.elasticity
    physicsConfig.forceDrag = defaultPhysicsConfig.forceDrag
    physicsConfig.stiffness = defaultPhysicsConfig.stiffness
    
    // 更新UI
    gravitySlider.value = physicsConfig.gravity.toString()
    gravityValue.value = physicsConfig.gravity.toString()
    massSlider.value = physicsConfig.pieceMass.toString()
    massValue.value = physicsConfig.pieceMass.toString()
    frictionSlider.value = physicsConfig.friction.toString()
    frictionValue.value = physicsConfig.friction.toString()
    elasticitySlider.value = physicsConfig.elasticity.toString()
    elasticityValue.value = physicsConfig.elasticity.toString()
    dragSlider.value = physicsConfig.forceDrag.toString()
    dragValue.value = physicsConfig.forceDrag.toString()
    stiffnessSlider.value = physicsConfig.stiffness.toString()
    stiffnessValue.value = physicsConfig.stiffness.toString()
})

// 关闭物理设置按钮事件
closePhysicsButton.addEventListener('mousedown', () => {
    physicsMenu.style.display = 'none'
})
closePhysicsButton.addEventListener('touchstart', () => {
    physicsMenu.style.display = 'none'
})

// 物理参数滑块事件
gravitySlider.addEventListener('input', () => {
    physicsConfig.gravity = parseFloat(gravitySlider.value)
    gravityValue.value = gravitySlider.value
})
gravityValue.addEventListener('input', () => {
    physicsConfig.gravity = parseFloat(gravityValue.value)
    gravitySlider.value = gravityValue.value
})

massSlider.addEventListener('input', () => {
    physicsConfig.pieceMass = parseFloat(massSlider.value)
    massValue.value = massSlider.value
})
massValue.addEventListener('input', () => {
    physicsConfig.pieceMass = parseFloat(massValue.value)
    massSlider.value = massValue.value
})

frictionSlider.addEventListener('input', () => {
    physicsConfig.friction = parseFloat(frictionSlider.value)
    frictionValue.value = frictionSlider.value
})
frictionValue.addEventListener('input', () => {
    physicsConfig.friction = parseFloat(frictionValue.value)
    frictionSlider.value = frictionValue.value
})

elasticitySlider.addEventListener('input', () => {
    physicsConfig.elasticity = parseFloat(elasticitySlider.value)
    elasticityValue.value = elasticitySlider.value
})
elasticityValue.addEventListener('input', () => {
    physicsConfig.elasticity = parseFloat(elasticityValue.value)
    elasticitySlider.value = elasticityValue.value
})

dragSlider.addEventListener('input', () => {
    physicsConfig.forceDrag = parseFloat(dragSlider.value)
    dragValue.value = dragSlider.value
})
dragValue.addEventListener('input', () => {
    physicsConfig.forceDrag = parseFloat(dragValue.value)
    dragSlider.value = dragValue.value
})

stiffnessSlider.addEventListener('input', () => {
    physicsConfig.stiffness = parseFloat(stiffnessSlider.value)
    stiffnessValue.value = stiffnessSlider.value
})
stiffnessValue.addEventListener('input', () => {
    physicsConfig.stiffness = parseFloat(stiffnessValue.value)
    stiffnessSlider.value = stiffnessValue.value
})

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
