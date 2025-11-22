/// <reference path="couch.d.ts" />

interface FurnitureType {
    name: string;
    width: number;
    height: number;
    mass: number;
    color: string;
}

const furnitureTypes: FurnitureType[] = [
    { name: '桌子', width: 120, height: 80, mass: 50, color: '#8B4513' },
    { name: '椅子', width: 60, height: 80, mass: 20, color: '#A0522D' },
    { name: '电视柜', width: 200, height: 60, mass: 60, color: '#8B4513' },
    { name: '书架', width: 100, height: 150, mass: 40, color: '#8B4513' },
    { name: '茶几', width: 80, height: 40, mass: 30, color: '#8B4513' },
    { name: '花瓶', width: 40, height: 80, mass: 10, color: '#FF69B4' }
];

class Furniture extends Body {
    type: FurnitureType;
    rotation: number;
    scale: number;
    selected: boolean;
    originalWidth: number;
    originalHeight: number;

    constructor(type: FurnitureType, x: number = 0, y: number = 0) {
        super(type.mass);
        this.type = type;
        this.rotation = 0;
        this.scale = 1;
        this.selected = false;
        this.originalWidth = type.width;
        this.originalHeight = type.height;
        
        this.createVertices(x, y);
        bodies.push(this);
    }

    createVertices(x: number, y: number) {
        const width = this.originalWidth * this.scale;
        const height = this.originalHeight * this.scale;
        
        const cos = Math.cos(this.rotation);
        const sin = Math.sin(this.rotation);
        
        const vertices = [
            new Vec2(-width/2, -height/2),
            new Vec2(width/2, -height/2),
            new Vec2(width/2, height/2),
            new Vec2(-width/2, height/2)
        ];
        
        vertices.forEach(v => {
            const rotatedX = v.x * cos - v.y * sin;
            const rotatedY = v.x * sin + v.y * cos;
            new StaticPoint(this, x + rotatedX, y + rotatedY);
        });
        
        this.createBoundaries();
    }

    createBoundaries() {
        this.boundaries = [];
        for (let i = 0; i < this.vertices.length; i++) {
            const p0 = this.vertices[i].position;
            const p1 = this.vertices[(i + 1) % this.vertices.length].position;
            this.boundaries.push(new Constraint(this, this.vertices[i], this.vertices[(i + 1) % this.vertices.length], 0));
        }
    }

    rotate(angle: number) {
        this.rotation += angle;
        this.vertices.forEach(v => v.parent = this);
        this.vertices = [];
        this.positions = [];
        this.createVertices(this.center.x, this.center.y);
    }

    scaleBy(factor: number) {
        this.scale *= factor;
        this.vertices.forEach(v => v.parent = this);
        this.vertices = [];
        this.positions = [];
        this.createVertices(this.center.x, this.center.y);
    }

    paint(context: CanvasRenderingContext2D) {
        context.save();
        context.translate(this.center.x, this.center.y);
        context.rotate(this.rotation);
        context.scale(this.scale, this.scale);
        
        context.beginPath();
        context.rect(-this.originalWidth/2, -this.originalHeight/2, this.originalWidth, this.originalHeight);
        context.fillStyle = this.type.color;
        context.fill();
        context.strokeStyle = '#000';
        context.lineWidth = 2;
        context.stroke();
        
        if (this.selected) {
            context.strokeStyle = '#FFD600';
            context.lineWidth = 3;
            context.setLineDash([5, 5]);
            context.stroke();
            context.setLineDash([]);
        }
        
        context.restore();
    }

    static createFurniture(typeName: string, x: number, y: number): Furniture | null {
        let type: FurnitureType | null = null;
        for (let i = 0; i < furnitureTypes.length; i++) {
            if (furnitureTypes[i].name === typeName) {
                type = furnitureTypes[i];
                break;
            }
        }
        if (type) {
            return new Furniture(type, x, y);
        }
        return null;
    }

    static getFurnitureTypes(): FurnitureType[] {
        return furnitureTypes;
    }
}

let selectedFurniture: Furniture | null = null;

function selectFurniture() {
    if (!pointer.dragging) return;
    
    selectedFurniture = null;
    for (let i = bodies.length - 1; i >= 0; i--) {
        const body = bodies[i];
        if (body instanceof Furniture) {
            body.selected = false;
            context.beginPath();
            context.rect(
                body.center.x - body.halfExtents.x,
                body.center.y - body.halfExtents.y,
                body.halfExtents.x * 2,
                body.halfExtents.y * 2
            );
            if (context.isPointInPath(pointer.x, pointer.y)) {
                selectedFurniture = body;
                body.selected = true;
                break;
            }
        }
    }
}

function handleFurnitureInput() {
    if (!selectedFurniture) return;
    
    // Rotate with R key
    if (keys[82]) {
        selectedFurniture.rotate(Math.PI / 2);
        keys[82] = false;
    }
    
    // Delete with Delete key or Backspace
    if (keys[46] || keys[8]) {
        const index = bodies.indexOf(selectedFurniture);
        if (index !== -1) {
            bodies.splice(index, 1);
        }
        selectedFurniture = null;
        keys[46] = false;
        keys[8] = false;
    }
    
    // Scale with + key or = key
    if (keys[187] && selectedFurniture) {
        selectedFurniture.scaleBy(1.1);
        keys[187] = false;
    }
    
    // Scale with - key or _ key
    if (keys[189] && selectedFurniture) {
        selectedFurniture.scaleBy(0.9);
        keys[189] = false;
    }
}

// Keyboard input handling
const keys: { [key: number]: boolean } = {};
window.addEventListener('keydown', (event) => {
    keys[event.keyCode] = true;
});

window.addEventListener('keyup', (event) => {
    keys[event.keyCode] = false;
});

// Export for use in other files
(window as any).Furniture = Furniture;
(window as any).selectFurniture = selectFurniture;
(window as any).handleFurnitureInput = handleFurnitureInput;
(window as any).selectedFurniture = selectedFurniture;