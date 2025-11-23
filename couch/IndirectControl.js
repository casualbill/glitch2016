"use strict";
/**
 * IndirectControl.ts
 * 间接操控功能实现
 * 允许通过拖拽控制点来间接操控游戏中的方块
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.initIndirectControl = initIndirectControl;
exports.updateIndirectControl = updateIndirectControl;
exports.paintIndirectControl = paintIndirectControl;
/// <reference path="couch.d.ts" />
 | null;
null;
// 初始化间接操控功能
function initIndirectControl() {
    indirectControlManager = new IndirectControlManager();
}
// 更新间接操控
function updateIndirectControl() {
    if (indirectControlManager) {
        indirectControlManager.update();
    }
}
// 绘制间接操控元素
function paintIndirectControl(context) {
    if (indirectControlManager) {
        indirectControlManager.paint(context);
    }
}
