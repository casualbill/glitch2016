/**
 * Physics Menu Handler
 * Handles the physics parameter adjustment menu
 */
import { physicsConfig, savePhysicsConfig, resetPhysicsConfig, PhysicsConfig } from "./main";

// Function implementations
export function initPhysicsMenu(): void {
    // Load saved parameters
    loadParameters();
    // Setup event listeners
    setupEventListeners();
}

export function showPhysicsMenu(): void {
    if (physicsMenu) {
        physicsMenu.style.display = 'block';
    }
}

// DOM elements
const physicsMenuToggle = document.getElementById('physics-menu-toggle') as HTMLButtonElement;
const physicsMenu = document.getElementById('physics-menu') as HTMLDivElement;
const closePhysicsMenu = document.getElementById('close-physics-menu') as HTMLButtonElement;
const resetPhysics = document.getElementById('reset-physics') as HTMLButtonElement;
// Parameter elements
const gravitySlider = document.getElementById('gravity') as HTMLInputElement;
const gravityValue = document.getElementById('gravity-value') as HTMLSpanElement;
const gravityInput = document.getElementById('gravity-input') as HTMLInputElement;
const pieceMassSlider = document.getElementById('piece-mass') as HTMLInputElement;
const pieceMassValue = document.getElementById('piece-mass-value') as HTMLSpanElement;
const pieceMassInput = document.getElementById('piece-mass-input') as HTMLInputElement;
const frictionSlider = document.getElementById('friction') as HTMLInputElement;
const frictionValue = document.getElementById('friction-value') as HTMLSpanElement;
const frictionInput = document.getElementById('friction-input') as HTMLInputElement;
const elasticitySlider = document.getElementById('elasticity') as HTMLInputElement;
const elasticityValue = document.getElementById('elasticity-value') as HTMLSpanElement;
const elasticityInput = document.getElementById('elasticity-input') as HTMLInputElement;
const stiffnessSlider = document.getElementById('stiffness') as HTMLInputElement;
const stiffnessValue = document.getElementById('stiffness-value') as HTMLSpanElement;
const stiffnessInput = document.getElementById('stiffness-input') as HTMLInputElement;
const forceDragSlider = document.getElementById('force-drag') as HTMLInputElement;
const forceDragValue = document.getElementById('force-drag-value') as HTMLSpanElement;
const forceDragInput = document.getElementById('force-drag-input') as HTMLInputElement;
const attractiveForceSlider = document.getElementById('attractive-force') as HTMLInputElement;
const attractiveForceValue = document.getElementById('attractive-force-value') as HTMLSpanElement;
const attractiveForceInput = document.getElementById('attractive-force-input') as HTMLInputElement;
const numIterationsSlider = document.getElementById('num-iterations') as HTMLInputElement;
const numIterationsValue = document.getElementById('num-iterations-value') as HTMLSpanElement;
const numIterationsInput = document.getElementById('num-iterations-input') as HTMLInputElement;
const frictionGroundSlider = document.getElementById('friction-ground') as HTMLInputElement;
const frictionGroundValue = document.getElementById('friction-ground-value') as HTMLSpanElement;
const frictionGroundInput = document.getElementById('friction-ground-input') as HTMLInputElement;

/**
 * Setup event listeners for menu elements
 */
function setupEventListeners() {
    // Menu toggle
    if (physicsMenuToggle) {
        physicsMenuToggle.addEventListener('click', togglePhysicsMenu);
    }
    // Close menu
    if (closePhysicsMenu) {
        closePhysicsMenu.addEventListener('click', hidePhysicsMenu);
    }
    // Reset to default
    if (resetPhysics) {
        resetPhysics.addEventListener('click', resetToDefault);
    }
    
    // Save button
    var savePhysics = document.getElementById('save-physics');
    if (savePhysics) {
        savePhysics.addEventListener('click', savePhysicsSettings);
    }
    
    // Parameter sliders
    setupParameterListener(gravitySlider, gravityValue, gravityInput, 'gravity', parseFloat);
    setupParameterListener(pieceMassSlider, pieceMassValue, pieceMassInput, 'pieceMass', parseFloat);
    setupParameterListener(frictionSlider, frictionValue, frictionInput, 'friction', parseFloat);
    setupParameterListener(elasticitySlider, elasticityValue, elasticityInput, 'elasticity', parseFloat);
    setupParameterListener(stiffnessSlider, stiffnessValue, stiffnessInput, 'stiffness', parseFloat);
    setupParameterListener(forceDragSlider, forceDragValue, forceDragInput, 'forceDrag', parseFloat);
    setupParameterListener(attractiveForceSlider, attractiveForceValue, attractiveForceInput, 'attractiveForce', parseFloat);
    setupParameterListener(numIterationsSlider, numIterationsValue, numIterationsInput, 'numIterations', parseInt);
    setupParameterListener(frictionGroundSlider, frictionGroundValue, frictionGroundInput, 'frictionGround', parseFloat);
}
/**
 * Setup event listeners for a parameter slider and value input
 * @param slider - The slider element
 * @param valueDisplay - The value display element
 * @param valueInput - The value input element
 * @param parameterName - The name of the parameter in physicsConfig
 * @param parser - The function to parse the value (parseFloat or parseInt)
 */
function setupParameterListener(slider: HTMLInputElement, valueDisplay: HTMLSpanElement, valueInput: HTMLInputElement, parameterName: string, parser: (value: string) => number) {
    // Update value display and input when slider changes
    slider.addEventListener('input', function () {
        var value = parser(slider.value);
        valueDisplay.textContent = value.toString();
        valueInput.value = value.toString();
        updateParameter(parameterName, value);
    });
    
    // Update slider and value display when value input changes
    valueInput.addEventListener('input', function () {
        var value = parser(valueInput.value);
        slider.value = value.toString();
        valueDisplay.textContent = value.toString();
        updateParameter(parameterName, value);
    });
    
    // Update when value input loses focus
    valueInput.addEventListener('blur', function () {
        var value = parser(valueInput.value);
        // Ensure value is within slider range
        var min = parser(slider.min);
        var max = parser(slider.max);
        var clampedValue = Math.min(Math.max(value, min), max);
        valueInput.value = clampedValue.toString();
        valueDisplay.textContent = clampedValue.toString();
        slider.value = clampedValue.toString();
        updateParameter(parameterName, clampedValue);
    });
}
/**
 * Update a physics parameter
 * @param parameterName - The name of the parameter to update
 * @param value - The new value of the parameter
 */
function updateParameter(parameterName: string, value: number) {
    physicsConfig[parameterName] = value;
    savePhysicsConfig();
}
/**
 * Load parameters from physicsConfig and update UI
 */
function loadParameters() {
    gravitySlider.value = physicsConfig.gravity.toString();
    gravityValue.textContent = physicsConfig.gravity.toString();
    gravityInput.value = physicsConfig.gravity.toString();
    pieceMassSlider.value = physicsConfig.pieceMass.toString();
    pieceMassValue.textContent = physicsConfig.pieceMass.toString();
    pieceMassInput.value = physicsConfig.pieceMass.toString();
    frictionSlider.value = physicsConfig.friction.toString();
    frictionValue.textContent = physicsConfig.friction.toString();
    frictionInput.value = physicsConfig.friction.toString();
    elasticitySlider.value = physicsConfig.elasticity.toString();
    elasticityValue.textContent = physicsConfig.elasticity.toString();
    elasticityInput.value = physicsConfig.elasticity.toString();
    stiffnessSlider.value = physicsConfig.stiffness.toString();
    stiffnessValue.textContent = physicsConfig.stiffness.toString();
    stiffnessInput.value = physicsConfig.stiffness.toString();
    forceDragSlider.value = physicsConfig.forceDrag.toString();
    forceDragValue.textContent = physicsConfig.forceDrag.toString();
    forceDragInput.value = physicsConfig.forceDrag.toString();
    attractiveForceSlider.value = physicsConfig.attractiveForce.toString();
    attractiveForceValue.textContent = physicsConfig.attractiveForce.toString();
    attractiveForceInput.value = physicsConfig.attractiveForce.toString();
    numIterationsSlider.value = physicsConfig.numIterations.toString();
    numIterationsValue.textContent = physicsConfig.numIterations.toString();
    numIterationsInput.value = physicsConfig.numIterations.toString();
    frictionGroundSlider.value = physicsConfig.frictionGround.toString();
    frictionGroundValue.textContent = physicsConfig.frictionGround.toString();
    frictionGroundInput.value = physicsConfig.frictionGround.toString();
}
/**
 * Toggle the physics menu visibility
 */
function togglePhysicsMenu() {
    if (physicsMenu) {
        physicsMenu.style.display = physicsMenu.style.display === 'none' ? 'block' : 'none';
    }
}
/**
 * Hide the physics menu
 */
function hidePhysicsMenu() {
    if (physicsMenu) {
        physicsMenu.style.display = 'none';
    }
}
/**
 * Reset parameters to default values
 */
function resetToDefault() {
    resetPhysicsConfig();
    loadParameters();
}

/**
 * Save physics configuration to local storage
 */
function savePhysicsSettings() {
    savePhysicsConfig();
    alert('Physics configuration saved successfully!');
}
