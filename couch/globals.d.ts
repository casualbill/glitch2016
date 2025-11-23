/// <reference path="Vec2.ts" />
/// <reference path="Point.ts" />
/// <reference path="Body.ts" />
/// <reference path="Constraint.ts" />
/// <reference path="Cushion.ts" />
/// <reference path="Piece.ts" />

// Global constants
declare const kGravity: number;
declare const kAttractiveForce: number;
declare const kNumIterations: number;
declare const kFriction: number;
declare const kFrictionGround: number;
declare const kForceDrag: number;

// Global arrays
declare let bodies: Body[];
declare let vertices: Point[];
declare let constraints: Constraint[];

// Global types
declare interface Room {
    id: string;
    name: string;
    players: { [id: string]: Player };
    maxPlayers: number;
    gameMode: 'timed' | 'classic';
    targetScore: number;
    timeLimit: number;
    password: string;
    gameState: 'waiting' | 'playing' | 'ended';
}

declare interface Player {
    id: string;
    name: string;
    isReady: boolean;
    score: number;
    isSpectator: boolean;
}

declare interface GameState {
    pieces: any[];
    gameState: 'waiting' | 'playing' | 'ended';
    // Add other game state properties as needed
}

// Global variables
declare let draggingPoint: Point | null;
declare let currentRoom: Room | null;
declare let currentPlayer: Player | null;
declare let gameState: GameState | null;
declare let isHost: boolean;

// Global Vec2 registers
declare const register0: Vec2;
declare const register1: Vec2;

// Global count object
declare const count: { [n: number]: number };

// Global canvas elements
declare const container: HTMLElement;
declare const backcanvas: HTMLCanvasElement;
declare const canvas: HTMLCanvasElement;
declare const backcontext: CanvasRenderingContext2D;
declare const context: CanvasRenderingContext2D;
declare let cscale: number;
declare const cwidth: number;
declare const cheight: number;



// Global network
declare const network: any;

// Global functions
declare function gameover(): void;
declare function initCouch(): void;
declare function init(): void;
declare function mainloop(): void;