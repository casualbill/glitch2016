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
/// <reference path="replay.ts" />

// 全局变量声明
declare var bodies: Body[];
declare var vertices: Point[];
declare var constraints: Constraint[];
declare var draggingPoint: Point | null;
declare var pointer: IPointer;
declare var couch: Cushion | null;
declare var armrest0: Cushion | null;
declare var armrest1: Cushion | null;
declare var context: CanvasRenderingContext2D;
declare var cwidth: number;
declare var cheight: number;
declare var cscale: number;
declare var container: HTMLElement;
declare var aa: AAudio;
declare var count: { [n: number]: number };
declare var isMobile: boolean;
declare var sonant: any;

// 函数声明
declare function init(): void;
declare function reset(): void;
declare function gameover(): void;
declare function mainloop(): void;
declare function update(): void;
