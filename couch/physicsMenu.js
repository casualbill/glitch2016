"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initPhysicsMenu = initPhysicsMenu;
exports.showPhysicsMenu = showPhysicsMenu;
/**
 * Physics Menu Handler
 * Handles the physics parameter adjustment menu
 */
var main_1 = require("./main");
// Function implementations
function initPhysicsMenu() {
    // Load saved parameters
    loadParameters();
    // Setup event listeners
    setupEventListeners();
}
function showPhysicsMenu() {
    if (physicsMenu) {
        physicsMenu.style.display = 'block';
    }
}
// DOM elements
var physicsMenuToggle = document.getElementById('physics-menu-toggle');
var physicsMenu = document.getElementById('physics-menu');
var closePhysicsMenu = document.getElementById('close-physics-menu');
var resetPhysics = document.getElementById('reset-physics');
// Parameter elements
var gravitySlider = document.getElementById('gravity');
var gravityValue = document.getElementById('gravity-value');
var gravityInput = document.getElementById('gravity-input');
var pieceMassSlider = document.getElementById('piece-mass');
var pieceMassValue = document.getElementById('piece-mass-value');
var pieceMassInput = document.getElementById('piece-mass-input');
var frictionSlider = document.getElementById('friction');
var frictionValue = document.getElementById('friction-value');
var frictionInput = document.getElementById('friction-input');
var elasticitySlider = document.getElementById('elasticity');
var elasticityValue = document.getElementById('elasticity-value');
var elasticityInput = document.getElementById('elasticity-input');
var stiffnessSlider = document.getElementById('stiffness');
var stiffnessValue = document.getElementById('stiffness-value');
var stiffnessInput = document.getElementById('stiffness-input');
var forceDragSlider = document.getElementById('force-drag');
var forceDragValue = document.getElementById('force-drag-value');
var forceDragInput = document.getElementById('force-drag-input');
var attractiveForceSlider = document.getElementById('attractive-force');
var attractiveForceValue = document.getElementById('attractive-force-value');
var attractiveForceInput = document.getElementById('attractive-force-input');
var numIterationsSlider = document.getElementById('num-iterations');
var numIterationsValue = document.getElementById('num-iterations-value');
var numIterationsInput = document.getElementById('num-iterations-input');
var frictionGroundSlider = document.getElementById('friction-ground');
var frictionGroundValue = document.getElementById('friction-ground-value');
var frictionGroundInput = document.getElementById('friction-ground-input');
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
function setupParameterListener(slider, valueDisplay, valueInput, parameterName, parser) {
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
function updateParameter(parameterName, value) {
    main_1.physicsConfig[parameterName] = value;
    (0, main_1.savePhysicsConfig)();
}
/**
 * Load parameters from physicsConfig and update UI
 */
function loadParameters() {
    gravitySlider.value = main_1.physicsConfig.gravity.toString();
    gravityValue.textContent = main_1.physicsConfig.gravity.toString();
    gravityInput.value = main_1.physicsConfig.gravity.toString();
    pieceMassSlider.value = main_1.physicsConfig.pieceMass.toString();
    pieceMassValue.textContent = main_1.physicsConfig.pieceMass.toString();
    pieceMassInput.value = main_1.physicsConfig.pieceMass.toString();
    frictionSlider.value = main_1.physicsConfig.friction.toString();
    frictionValue.textContent = main_1.physicsConfig.friction.toString();
    frictionInput.value = main_1.physicsConfig.friction.toString();
    elasticitySlider.value = main_1.physicsConfig.elasticity.toString();
    elasticityValue.textContent = main_1.physicsConfig.elasticity.toString();
    elasticityInput.value = main_1.physicsConfig.elasticity.toString();
    stiffnessSlider.value = main_1.physicsConfig.stiffness.toString();
    stiffnessValue.textContent = main_1.physicsConfig.stiffness.toString();
    stiffnessInput.value = main_1.physicsConfig.stiffness.toString();
    forceDragSlider.value = main_1.physicsConfig.forceDrag.toString();
    forceDragValue.textContent = main_1.physicsConfig.forceDrag.toString();
    forceDragInput.value = main_1.physicsConfig.forceDrag.toString();
    attractiveForceSlider.value = main_1.physicsConfig.attractiveForce.toString();
    attractiveForceValue.textContent = main_1.physicsConfig.attractiveForce.toString();
    attractiveForceInput.value = main_1.physicsConfig.attractiveForce.toString();
    numIterationsSlider.value = main_1.physicsConfig.numIterations.toString();
    numIterationsValue.textContent = main_1.physicsConfig.numIterations.toString();
    numIterationsInput.value = main_1.physicsConfig.numIterations.toString();
    frictionGroundSlider.value = main_1.physicsConfig.frictionGround.toString();
    frictionGroundValue.textContent = main_1.physicsConfig.frictionGround.toString();
    frictionGroundInput.value = main_1.physicsConfig.frictionGround.toString();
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
    (0, main_1.resetPhysicsConfig)();
    loadParameters();
}
/**
 * Save physics configuration to local storage
 */
function savePhysicsSettings() {
    (0, main_1.savePhysicsConfig)();
    alert('Physics configuration saved successfully!');
}
