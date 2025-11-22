/// <reference path="couch.d.ts" />
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
var furnitureTypes = [
    { name: '桌子', width: 120, height: 80, mass: 50, color: '#8B4513' },
    { name: '椅子', width: 60, height: 80, mass: 20, color: '#A0522D' },
    { name: '电视柜', width: 200, height: 60, mass: 60, color: '#8B4513' },
    { name: '书架', width: 100, height: 150, mass: 40, color: '#8B4513' },
    { name: '茶几', width: 80, height: 40, mass: 30, color: '#8B4513' },
    { name: '花瓶', width: 40, height: 80, mass: 10, color: '#FF69B4' }
];
var Furniture = /** @class */ (function (_super) {
    __extends(Furniture, _super);
    function Furniture(type, x, y) {
        if (x === void 0) { x = 0; }
        if (y === void 0) { y = 0; }
        var _this = _super.call(this, type.mass) || this;
        _this.type = type;
        _this.rotation = 0;
        _this.scale = 1;
        _this.selected = false;
        _this.originalWidth = type.width;
        _this.originalHeight = type.height;
        _this.createVertices(x, y);
        bodies.push(_this);
        return _this;
    }
    Furniture.prototype.createVertices = function (x, y) {
        var _this = this;
        var width = this.originalWidth * this.scale;
        var height = this.originalHeight * this.scale;
        var cos = Math.cos(this.rotation);
        var sin = Math.sin(this.rotation);
        var vertices = [
            new Vec2(-width / 2, -height / 2),
            new Vec2(width / 2, -height / 2),
            new Vec2(width / 2, height / 2),
            new Vec2(-width / 2, height / 2)
        ];
        vertices.forEach(function (v) {
            var rotatedX = v.x * cos - v.y * sin;
            var rotatedY = v.x * sin + v.y * cos;
            new StaticPoint(_this, x + rotatedX, y + rotatedY);
        });
        this.createBoundaries();
    };
    Furniture.prototype.createBoundaries = function () {
        this.boundaries = [];
        for (var i = 0; i < this.vertices.length; i++) {
            var p0 = this.vertices[i].position;
            var p1 = this.vertices[(i + 1) % this.vertices.length].position;
            this.boundaries.push(new Constraint(this, this.vertices[i], this.vertices[(i + 1) % this.vertices.length], 0));
        }
    };
    Furniture.prototype.rotate = function (angle) {
        var _this = this;
        this.rotation += angle;
        this.vertices.forEach(function (v) { return v.parent = _this; });
        this.vertices = [];
        this.positions = [];
        this.createVertices(this.center.x, this.center.y);
    };
    Furniture.prototype.scaleBy = function (factor) {
        var _this = this;
        this.scale *= factor;
        this.vertices.forEach(function (v) { return v.parent = _this; });
        this.vertices = [];
        this.positions = [];
        this.createVertices(this.center.x, this.center.y);
    };
    Furniture.prototype.paint = function (context) {
        context.save();
        context.translate(this.center.x, this.center.y);
        context.rotate(this.rotation);
        context.scale(this.scale, this.scale);
        context.beginPath();
        context.rect(-this.originalWidth / 2, -this.originalHeight / 2, this.originalWidth, this.originalHeight);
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
    };
    Furniture.createFurniture = function (typeName, x, y) {
        var type = null;
        for (var i = 0; i < furnitureTypes.length; i++) {
            if (furnitureTypes[i].name === typeName) {
                type = furnitureTypes[i];
                break;
            }
        }
        if (type) {
            return new Furniture(type, x, y);
        }
        return null;
    };
    Furniture.getFurnitureTypes = function () {
        return furnitureTypes;
    };
    return Furniture;
}(Body));
var selectedFurniture = null;
function selectFurniture() {
    if (!pointer.dragging)
        return;
    selectedFurniture = null;
    for (var i = bodies.length - 1; i >= 0; i--) {
        var body = bodies[i];
        if (body instanceof Furniture) {
            body.selected = false;
            context.beginPath();
            context.rect(body.center.x - body.halfExtents.x, body.center.y - body.halfExtents.y, body.halfExtents.x * 2, body.halfExtents.y * 2);
            if (context.isPointInPath(pointer.x, pointer.y)) {
                selectedFurniture = body;
                body.selected = true;
                break;
            }
        }
    }
}
function handleFurnitureInput() {
    if (!selectedFurniture)
        return;
    // Rotate with R key
    if (keys[82]) {
        selectedFurniture.rotate(Math.PI / 2);
        keys[82] = false;
    }
    // Delete with Delete key or Backspace
    if (keys[46] || keys[8]) {
        var index = bodies.indexOf(selectedFurniture);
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
var keys = {};
window.addEventListener('keydown', function (event) {
    keys[event.keyCode] = true;
});
window.addEventListener('keyup', function (event) {
    keys[event.keyCode] = false;
});
// Export for use in other files
window.Furniture = Furniture;
window.selectFurniture = selectFurniture;
window.handleFurnitureInput = handleFurnitureInput;
window.selectedFurniture = selectedFurniture;
