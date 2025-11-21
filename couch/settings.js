"use strict";
/// <reference path="couch.d.ts" />
Object.defineProperty(exports, "__esModule", { value: true });
exports.initSettings = initSettings;
var settingsScreen = document.getElementById('settings');
var settingsButton = document.getElementById('settings-button');
var closeSettingsButton = document.getElementById('close-settings');
var resetSettingsButton = document.getElementById('reset-settings');
// 参数输入元素
var gravitySlider = document.getElementById('gravity');
var gravityInput = document.getElementById('gravity-input');
var gravityValue = document.getElementById('gravity-value');
var frictionSlider = document.getElementById('friction');
var frictionInput = document.getElementById('friction-input');
var frictionValue = document.getElementById('friction-value');
var frictionGroundSlider = document.getElementById('friction-ground');
var frictionGroundInput = document.getElementById('friction-ground-input');
var frictionGroundValue = document.getElementById('friction-ground-value');
var forceDragSlider = document.getElementById('force-drag');
var forceDragInput = document.getElementById('force-drag-input');
var forceDragValue = document.getElementById('force-drag-value');
var pieceMassSlider = document.getElementById('piece-mass');
var pieceMassInput = document.getElementById('piece-mass-input');
var pieceMassValue = document.getElementById('piece-mass-value');
var stiffnessSlider = document.getElementById('stiffness');
var stiffnessInput = document.getElementById('stiffness-input');
var stiffnessValue = document.getElementById('stiffness-value');
var elasticitySlider = document.getElementById('elasticity');
var elasticityInput = document.getElementById('elasticity-input');
var elasticityValue = document.getElementById('elasticity-value');
// 默认参数值
var defaultSettings = {
    gravity: 0.6,
    friction: 0.9,
    frictionGround: 0.6,
    forceDrag: 0.24,
    pieceMass: 1,
    stiffness: 0.5,
    elasticity: 0.5
};
// 显示设置界面
function showSettings() {
    settingsScreen.style.display = 'block';
}
// 隐藏设置界面
function hideSettings() {
    settingsScreen.style.display = 'none';
}
// 重置为默认设置
function resetSettings() {
    kGravity = defaultSettings.gravity;
    kFriction = defaultSettings.friction;
    kFrictionGround = defaultSettings.frictionGround;
    kForceDrag = defaultSettings.forceDrag;
    kPieceMass = defaultSettings.pieceMass;
    kStiffness = defaultSettings.stiffness;
    kElasticity = defaultSettings.elasticity;
    updateUI();
    saveSettings();
}
// 更新UI显示
function updateUI() {
    gravitySlider.value = kGravity.toString();
    gravityInput.value = kGravity.toString();
    gravityValue.textContent = kGravity.toFixed(2);
    frictionSlider.value = kFriction.toString();
    frictionInput.value = kFriction.toString();
    frictionValue.textContent = kFriction.toFixed(2);
    frictionGroundSlider.value = kFrictionGround.toString();
    frictionGroundInput.value = kFrictionGround.toString();
    frictionGroundValue.textContent = kFrictionGround.toFixed(2);
    forceDragSlider.value = kForceDrag.toString();
    forceDragInput.value = kForceDrag.toString();
    forceDragValue.textContent = kForceDrag.toFixed(2);
    pieceMassSlider.value = kPieceMass.toString();
    pieceMassInput.value = kPieceMass.toString();
    pieceMassValue.textContent = kPieceMass.toFixed(2);
    stiffnessSlider.value = kStiffness.toString();
    stiffnessInput.value = kStiffness.toString();
    stiffnessValue.textContent = kStiffness.toFixed(2);
    elasticitySlider.value = kElasticity.toString();
    elasticityInput.value = kElasticity.toString();
    elasticityValue.textContent = kElasticity.toFixed(2);
}
// 保存设置到本地存储
function saveSettings() {
    var settings = {
        gravity: kGravity,
        friction: kFriction,
        frictionGround: kFrictionGround,
        forceDrag: kForceDrag,
        pieceMass: kPieceMass,
        stiffness: kStiffness,
        elasticity: kElasticity
    };
    localStorage.setItem('couchPhysicsSettings', JSON.stringify(settings));
}
// 加载本地存储的设置
function loadSettings() {
    var savedSettings = localStorage.getItem('couchPhysicsSettings');
    if (savedSettings) {
        var settings = JSON.parse(savedSettings);
        kGravity = settings.gravity;
        kFriction = settings.friction;
        kFrictionGround = settings.frictionGround;
        kForceDrag = settings.forceDrag;
        kPieceMass = settings.pieceMass;
        kStiffness = settings.stiffness;
        kElasticity = settings.elasticity || defaultSettings.elasticity;
    }
}
// 初始化设置界面
function initSettings() {
    // 加载保存的设置
    loadSettings();
    // 更新UI
    updateUI();
    // 绑定事件监听器
    settingsButton.addEventListener('click', showSettings);
    closeSettingsButton.addEventListener('click', hideSettings);
    resetSettingsButton.addEventListener('click', resetSettings);
    // 重力
    gravitySlider.addEventListener('input', function () {
        kGravity = parseFloat(gravitySlider.value);
        updateUI();
        saveSettings();
    });
    gravityInput.addEventListener('input', function () {
        kGravity = parseFloat(gravityInput.value);
        updateUI();
        saveSettings();
    });
    // 摩擦力
    frictionSlider.addEventListener('input', function () {
        kFriction = parseFloat(frictionSlider.value);
        updateUI();
        saveSettings();
    });
    frictionInput.addEventListener('input', function () {
        kFriction = parseFloat(frictionInput.value);
        updateUI();
        saveSettings();
    });
    // 地面摩擦力
    frictionGroundSlider.addEventListener('input', function () {
        kFrictionGround = parseFloat(frictionGroundSlider.value);
        updateUI();
        saveSettings();
    });
    frictionGroundInput.addEventListener('input', function () {
        kFrictionGround = parseFloat(frictionGroundInput.value);
        updateUI();
        saveSettings();
    });
    // 拖拽力
    forceDragSlider.addEventListener('input', function () {
        kForceDrag = parseFloat(forceDragSlider.value);
        updateUI();
        saveSettings();
    });
    forceDragInput.addEventListener('input', function () {
        kForceDrag = parseFloat(forceDragInput.value);
        updateUI();
        saveSettings();
    });
    // 块质量
    pieceMassSlider.addEventListener('input', function () {
        kPieceMass = parseFloat(pieceMassSlider.value);
        updateUI();
        saveSettings();
    });
    pieceMassInput.addEventListener('input', function () {
        kPieceMass = parseFloat(pieceMassInput.value);
        updateUI();
        saveSettings();
    });
    // 刚度
    stiffnessSlider.addEventListener('input', function () {
        kStiffness = parseFloat(stiffnessSlider.value);
        updateUI();
        saveSettings();
    });
    stiffnessInput.addEventListener('input', function () {
        kStiffness = parseFloat(stiffnessInput.value);
        updateUI();
        saveSettings();
    });
    // 弹性
    elasticitySlider.addEventListener('input', function () {
        kElasticity = parseFloat(elasticitySlider.value);
        updateUI();
        saveSettings();
    });
    elasticityInput.addEventListener('input', function () {
        kElasticity = parseFloat(elasticityInput.value);
        updateUI();
        saveSettings();
    });
}
