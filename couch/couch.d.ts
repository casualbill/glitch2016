/// <reference path="AAudio.ts" />
/// <reference path="Body.ts" />
/// <reference path="Constraint.ts" />
/// <reference path="Cushion.ts" />
/// <reference path="Piece.ts" />
/// <reference path="Point.ts" />
/// <reference path="StaticPoint.ts" />
/// <reference path="Vec2.ts" />
/// <reference path="DropObject.ts" />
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

// Global variables declaration
declare var bodies: Body[];
declare var vertices: Point[];
declare var constraints: Constraint[];
declare var draggingPoint: Point | null;
declare var register0: Vec2;
declare var register1: Vec2;
declare var count: { [n: number]: number };
declare var kGravity: number;
declare var kAttractiveForce: number;
declare var kNumIterations: number;
declare var kFriction: number;
declare var kFrictionGround: number;
declare var kForceDrag: number;
declare var init: () => void;
declare var mainloop: () => void;
declare var gameover: () => void;
declare var couch: Cushion | null;
declare var armrest0: Cushion | null;
declare var armrest1: Cushion | null;
declare var music: HTMLAudioElement | null;
declare var initMusic: () => void;
declare var initMainMenu: () => void;
declare var loadingScreen: HTMLElement;
declare var startScreen: HTMLElement;
declare var endScreen: HTMLElement;
