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

// Mouse interaction settings
declare var mouseInteractionEnabled: boolean;
declare var mouseSensitivity: number;

// Mouse state
declare var mouseDownTime: number;
declare var mouseDownPosition: Vec2;
declare var mouseLastPosition: Vec2;
declare var mouseMoveSpeed: number;

// Keyboard state
declare var shiftPressed: boolean;
declare var ctrlPressed: boolean;
declare var altPressed: boolean;

// Camera settings
declare var cameraScale: number;
declare var cameraOffset: Vec2;

// Force field settings
declare var forceFieldActive: boolean;
declare var forceFieldPoints: Vec2[];

// Wind field settings
declare var windFieldActive: boolean;
declare var windFieldPoints: Vec2[];
