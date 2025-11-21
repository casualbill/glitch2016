"use strict";
/**
 * Physics Menu Handler
 * Handles the physics parameter adjustment menu
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.initPhysicsMenu = initPhysicsMenu;
exports.showPhysicsMenu = showPhysicsMenu;
exports.hidePhysicsMenu = hidePhysicsMenu;
var main_1 = require("./main");
// DOM elements
var physicsMenuToggle = document.getElementById('physics-menu-toggle');
var physicsMenu = document.getElementById('physics-menu');
var closePhysicsMenu = document.getElementById('close-physics-menu');
var resetPhysics = document.getElementById('reset-physics');
// Parameter elements
var gravitySlider = document.getElementById('gravity');
var gravityValue = document.getElementById('gravity-value');
var pieceMassSlider = document.getElementById('piece-mass');
var pieceMassValue = document.getElementById('piece-mass-value');
var frictionSlider = document.getElementById('friction');
var frictionValue = document.getElementById('friction-value');
var stiffnessSlider = document.getElementById('stiffness');
var stiffnessValue = document.getElementById('stiffness-value');
var forceDragSlider = document.getElementById('force-drag');
var forceDragValue = document.getElementById('force-drag-value');
var attractiveForceSlider = document.getElementById('attractive-force');
var attractiveForceValue = document.getElementById('attractive-force-value');
var numIterationsSlider = document.getElementById('num-iterations');
var numIterationsValue = document.getElementById('num-iterations-value');
var frictionGroundSlider = document.getElementById('friction-ground');
var frictionGroundValue = document.getElementById('friction-ground-value');
/**
 * Initialize the physics menu
 */
function initPhysicsMenu() {
    // Load saved parameters
    loadParameters();
    // Setup event listeners
    setupEventListeners();
}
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
    // Parameter sliders
    setupParameterListener(gravitySlider, gravityValue, 'gravity', parseFloat);
    setupParameterListener(pieceMassSlider, pieceMassValue, 'pieceMass', parseFloat);
    setupParameterListener(frictionSlider, frictionValue, 'friction', parseFloat);
    setupParameterListener(stiffnessSlider, stiffnessValue, 'stiffness', parseFloat);
    setupParameterListener(forceDragSlider, forceDragValue, 'forceDrag', parseFloat);
    setupParameterListener(attractiveForceSlider, attractiveForceValue, 'attractiveForce', parseFloat);
    setupParameterListener(numIterationsSlider, numIterationsValue, 'numIterations', parseInt);
    setupParameterListener(frictionGroundSlider, frictionGroundValue, 'frictionGround', parseFloat);
}
/**
 * Setup event listeners for a parameter slider and value input
 * @param slider - The slider element
 * @param valueInput - The value input element
 * @param parameterName - The name of the parameter in physicsConfig
 * @param parser - The function to parse the value (parseFloat or parseInt)
 */
function setupParameterListener(slider, valueInput, parameterName, parser) {
    // Update value input when slider changes
    slider.addEventListener('input', function () {
        var value = parser(slider.value);
        valueInput.value = value.toString();
        updateParameter(parameterName, value);
    });
    // Update slider when value input changes
    valueInput.addEventListener('input', function () {
        var value = parser(valueInput.value);
        slider.value = value.toString();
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
    gravityValue.value = main_1.physicsConfig.gravity.toString();
    pieceMassSlider.value = main_1.physicsConfig.pieceMass.toString();
    pieceMassValue.value = main_1.physicsConfig.pieceMass.toString();
    frictionSlider.value = main_1.physicsConfig.friction.toString();
    frictionValue.value = main_1.physicsConfig.friction.toString();
    stiffnessSlider.value = main_1.physicsConfig.stiffness.toString();
    stiffnessValue.value = main_1.physicsConfig.stiffness.toString();
    forceDragSlider.value = main_1.physicsConfig.forceDrag.toString();
    forceDragValue.value = main_1.physicsConfig.forceDrag.toString();
    attractiveForceSlider.value = main_1.physicsConfig.attractiveForce.toString();
    attractiveForceValue.value = main_1.physicsConfig.attractiveForce.toString();
    numIterationsSlider.value = main_1.physicsConfig.numIterations.toString();
    numIterationsValue.value = main_1.physicsConfig.numIterations.toString();
    frictionGroundSlider.value = main_1.physicsConfig.frictionGround.toString();
    frictionGroundValue.value = main_1.physicsConfig.frictionGround.toString();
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
 * Show the physics menu
 */
function showPhysicsMenu() {
    if (physicsMenu) {
        physicsMenu.style.display = 'block';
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
