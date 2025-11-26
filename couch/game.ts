/// <reference path="couch.d.ts" />

const loadingScreen = <HTMLElement>document.getElementById('load')
const startScreen = <HTMLElement>document.getElementById('home')
const startButton = <HTMLElement>document.getElementById('start')
const endScreen = <HTMLElement>document.getElementById('end')
const resetButton = <HTMLElement>document.getElementById('reset')
const physicsSettingsButton = <HTMLElement>document.getElementById('physics-settings')
const physicsMenu = <HTMLElement>document.getElementById('physics-menu')
const closePhysicsButton = <HTMLElement>document.getElementById('close-physics')
const resetPhysicsButton = <HTMLElement>document.getElementById('reset-physics')

// Physics controls
const gravitySlider = <HTMLInputElement>document.getElementById('gravity')
const gravityValue = <HTMLInputElement>document.getElementById('gravity-value')
const massSlider = <HTMLInputElement>document.getElementById('mass')
const massValue = <HTMLInputElement>document.getElementById('mass-value')
const frictionSlider = <HTMLInputElement>document.getElementById('friction')
const frictionValue = <HTMLInputElement>document.getElementById('friction-value')
const frictionGroundSlider = <HTMLInputElement>document.getElementById('friction-ground')
const frictionGroundValue = <HTMLInputElement>document.getElementById('friction-ground-value')
const dragSlider = <HTMLInputElement>document.getElementById('drag')
const dragValue = <HTMLInputElement>document.getElementById('drag-value')
const stiffnessSlider = <HTMLInputElement>document.getElementById('stiffness')
const stiffnessValue = <HTMLInputElement>document.getElementById('stiffness-value')

startScreen.addEventListener('mousedown', cancel)
startScreen.addEventListener('touchstart', cancel)

startButton.addEventListener('mousedown', start)
startButton.addEventListener('touchstart', start)

endScreen.addEventListener('mousedown', cancel)
endScreen.addEventListener('touchstart', cancel)

resetButton.addEventListener('mousedown', reset)
resetButton.addEventListener('touchstart', reset)

// Physics settings event listeners
physicsSettingsButton.addEventListener('mousedown', showPhysicsMenu)
physicsSettingsButton.addEventListener('touchstart', showPhysicsMenu)

closePhysicsButton.addEventListener('mousedown', hidePhysicsMenu)
closePhysicsButton.addEventListener('touchstart', hidePhysicsMenu)

resetPhysicsButton.addEventListener('mousedown', resetPhysicsParams)
resetPhysicsButton.addEventListener('touchstart', resetPhysicsParams)

// Slider and input event listeners
gravitySlider.addEventListener('input', updateGravity)
gravityValue.addEventListener('input', updateGravity)
massSlider.addEventListener('input', updateMass)
massValue.addEventListener('input', updateMass)
frictionSlider.addEventListener('input', updateFriction)
frictionValue.addEventListener('input', updateFriction)
frictionGroundSlider.addEventListener('input', updateFrictionGround)
frictionGroundValue.addEventListener('input', updateFrictionGround)
dragSlider.addEventListener('input', updateDrag)
dragValue.addEventListener('input', updateDrag)
stiffnessSlider.addEventListener('input', updateStiffness)
stiffnessValue.addEventListener('input', updateStiffness)

// Load saved settings from localStorage
loadSavedSettings()

function cancel(event: Event) {
    const target = <HTMLElement>event.target
    if (target.tagName != 'INPUT' && target.tagName != 'LABEL' && target.tagName != 'BUTTON') {
        event.preventDefault()
        event.stopPropagation()
    }
}

function showPhysicsMenu(event: Event) {
    event.preventDefault()
    event.stopPropagation()
    physicsMenu.style.display = 'block'
}

function hidePhysicsMenu(event: Event) {
    event.preventDefault()
    event.stopPropagation()
    physicsMenu.style.display = 'none'
}

function updateGravity(event: Event) {
    const target = <HTMLInputElement>event.target
    const value = parseFloat(target.value)
    kGravity = value
    gravitySlider.value = value.toString()
    gravityValue.value = value.toString()
    saveSettings()
}

function updateMass(event: Event) {
    const target = <HTMLInputElement>event.target
    const value = parseFloat(target.value)
    kBaseMass = value
    massSlider.value = value.toString()
    massValue.value = value.toString()
    saveSettings()
}

function updateFriction(event: Event) {
    const target = <HTMLInputElement>event.target
    const value = parseFloat(target.value)
    kFriction = value
    frictionSlider.value = value.toString()
    frictionValue.value = value.toString()
    saveSettings()
}

function updateFrictionGround(event: Event) {
    const target = <HTMLInputElement>event.target
    const value = parseFloat(target.value)
    kFrictionGround = value
    frictionGroundSlider.value = value.toString()
    frictionGroundValue.value = value.toString()
    saveSettings()
}

function updateDrag(event: Event) {
    const target = <HTMLInputElement>event.target
    const value = parseFloat(target.value)
    kForceDrag = value
    dragSlider.value = value.toString()
    dragValue.value = value.toString()
    saveSettings()
}

function updateStiffness(event: Event) {
    const target = <HTMLInputElement>event.target
    const value = parseFloat(target.value)
    kStiffness = value
    stiffnessSlider.value = value.toString()
    stiffnessValue.value = value.toString()
    saveSettings()
}

function resetPhysicsParams(event: Event) {
    event.preventDefault()
    event.stopPropagation()
    
    // Reset to default values
    kGravity = defaultParams.gravity
    kBaseMass = defaultParams.mass
    kFriction = defaultParams.friction
    kFrictionGround = defaultParams.frictionGround
    kForceDrag = defaultParams.drag
    kStiffness = defaultParams.stiffness
    
    // Update UI
    gravitySlider.value = defaultParams.gravity.toString()
    gravityValue.value = defaultParams.gravity.toString()
    massSlider.value = defaultParams.mass.toString()
    massValue.value = defaultParams.mass.toString()
    frictionSlider.value = defaultParams.friction.toString()
    frictionValue.value = defaultParams.friction.toString()
    frictionGroundSlider.value = defaultParams.frictionGround.toString()
    frictionGroundValue.value = defaultParams.frictionGround.toString()
    dragSlider.value = defaultParams.drag.toString()
    dragValue.value = defaultParams.drag.toString()
    stiffnessSlider.value = defaultParams.stiffness.toString()
    stiffnessValue.value = defaultParams.stiffness.toString()
    
    // Save default settings
    saveSettings()
}

function saveSettings() {
    const settings = {
        gravity: kGravity,
        mass: kBaseMass,
        friction: kFriction,
        frictionGround: kFrictionGround,
        drag: kForceDrag,
        stiffness: kStiffness
    }
    localStorage.setItem('couchPhysicsSettings', JSON.stringify(settings))
}

function loadSavedSettings() {
    const saved = localStorage.getItem('couchPhysicsSettings')
    if (saved) {
        try {
            const settings = JSON.parse(saved)
            
            // Update parameters
            kGravity = settings.gravity || defaultParams.gravity
            kBaseMass = settings.mass || defaultParams.mass
            kFriction = settings.friction || defaultParams.friction
            kFrictionGround = settings.frictionGround || defaultParams.frictionGround
            kForceDrag = settings.drag || defaultParams.drag
            kStiffness = settings.stiffness || defaultParams.stiffness
            
            // Update UI
            gravitySlider.value = kGravity.toString()
            gravityValue.value = kGravity.toString()
            massSlider.value = kBaseMass.toString()
            massValue.value = kBaseMass.toString()
            frictionSlider.value = kFriction.toString()
            frictionValue.value = kFriction.toString()
            frictionGroundSlider.value = kFrictionGround.toString()
            frictionGroundValue.value = kFrictionGround.toString()
            dragSlider.value = kForceDrag.toString()
            dragValue.value = kForceDrag.toString()
            stiffnessSlider.value = kStiffness.toString()
            stiffnessValue.value = kStiffness.toString()
        } catch (e) {
            console.error('Failed to load saved physics settings:', e)
        }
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
