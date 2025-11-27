/// <reference path="AAudio.ts" />
/// <reference path="Body.ts" />
/// <reference path="Constraint.ts" />
/// <reference path="Cushion.ts" />
/// <reference path="Piece.ts" />
/// <reference path="Point.ts" />
/// <reference path="StaticPoint.ts" />
/// <reference path="Vec2.ts" />
/// <reference path="background.ts" />
/// <reference path="canvas.ts" />
/// <reference path="collision.ts" />
/// <reference path="debounce.ts" />
/// <reference path="game.ts" />
/// <reference path="main.ts" />
/// <reference path="music/sonant.d.ts" />
/// <reference path="pointer.ts" />
/// <reference path="polyfill.d.ts" />
/// <reference path="run.ts" />

// 鼠标交互相关的变量（在main.ts中定义）
declare module 'couch' {
    export let mouseInteractionEnabled: boolean;
    export let mouseSensitivity: number;
    export let hoveredPiece: Piece | null;
    export let clickedPiece: Piece | null;
    export let clickStartTime: number;
    export let rotationStartAngle: number;
    export let rotationStartPointer: Vec2;
    export let launchStartPointer: Vec2;
    export let lastMousePosition: Vec2;
    export let lastMouseTime: number;
    export let viewScale: number;
    export let viewOffset: Vec2;
    
    // 游戏设置相关的变量
    export let settingsPanel: HTMLElement;
    export let mouseInteractionCheckbox: HTMLInputElement;
    export let mouseSensitivitySlider: HTMLInputElement;
    export let sensitivityValue: HTMLElement;
    
    // 力场效果相关的变量
    export let forceFields: ForceField[];
    
    // 力场类
    export class ForceField {
        position: Vec2;
        force: Vec2;
        radius: number;
        life: number;
        maxLife: number;
        
        constructor(position: Vec2, force: Vec2, radius: number);
        
        update(): boolean;
        
        applyForce(piece: Piece): void;
    }
}
