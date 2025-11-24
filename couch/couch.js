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
/// <reference path="couch.d.ts" />
var Body = /** @class */ (function () {
    function Body(mass) {
        if (mass === void 0) { mass = 1; }
        this.vertices = [];
        this.positions = [];
        this.constraints = [];
        this.boundaries = [];
        this.center = new Vec2;
        this.halfExtents = new Vec2;
        this.mass = mass;
    }
    Body.prototype.boundingBox = function () {
        var xmin = 99999;
        var ymin = 99999;
        var xmax = -99999;
        var ymax = -99999;
        for (var _i = 0, _a = this.positions; _i < _a.length; _i++) {
            var p = _a[_i];
            if (p.x < xmin)
                xmin = p.x;
            if (p.y < ymin)
                ymin = p.y;
            if (p.x > xmax)
                xmax = p.x;
            if (p.y > ymax)
                ymax = p.y;
        }
        this.center.set((xmin + xmax) * 0.5, (ymin + ymax) * 0.5);
        this.halfExtents.set((xmax - xmin) * 0.5, (ymax - ymin) * 0.5);
    };
    Body.prototype.project = function (a) {
        this._min = 99999;
        this._max = -99999;
        for (var _i = 0, _a = this.positions; _i < _a.length; _i++) {
            var p = _a[_i];
            var product = p.dot(a);
            if (product < this._min)
                this._min = product;
            if (product > this._max)
                this._max = product;
        }
    };
    Body.prototype.drag = function () {
        if (pointer.dragging && !draggingPoint &&
            context.isPointInPath(pointer.x, pointer.y)) {
            var minDistance = 99999;
            for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
                var p = _a[_i];
                var distance = p.position.distance(pointer);
                if (distance < minDistance) {
                    minDistance = distance;
                    draggingPoint = p;
                }
            }
        }
    };
    return Body;
}());
/// <reference path="couch.d.ts" />
var Constraint = /** @class */ (function () {
    function Constraint(parent, v0, v1, stiffness, isBoundary) {
        if (isBoundary === void 0) { isBoundary = false; }
        this.parent = parent;
        this.v0 = v0;
        this.v1 = v1;
        this.p0 = v0.position;
        this.p1 = v1.position;
        this.length = this.p0.distance(this.p1);
        this.stiffness = stiffness;
        this.isBoundary = isBoundary;
        parent.constraints.push(this);
        if (isBoundary)
            parent.boundaries.push(this);
        constraints.push(this);
    }
    Constraint.prototype.solve = function () {
        register0.setSubtract(this.p0, this.p1);
        var length = register0.length();
        if (length) {
            register0.multiplyScalar(this.stiffness * (this.length - length) / length);
            this.p0.add(register0);
            this.p1.subtract(register0);
        }
    };
    return Constraint;
}());
/// <reference path="couch.d.ts" />
var Cushion = /** @class */ (function (_super) {
    __extends(Cushion, _super);
    function Cushion(x, y, width, height, append) {
        if (append === void 0) { append = true; }
        var _this = _super.call(this, 250) || this;
        var p0 = _this.handle0 = new Point(_this, x, y + Cushion.chamfer);
        var p1 = new Point(_this, x + Cushion.chamfer, y);
        var p2 = new Point(_this, x + width - Cushion.chamfer, y);
        var p3 = _this.handle1 = new Point(_this, x + width, y + Cushion.chamfer);
        var p4 = new StaticPoint(_this, x + width, y + height);
        var p5 = new StaticPoint(_this, x, y + height);
        new Constraint(_this, p0, p1, 0.1, true);
        new Constraint(_this, p1, p2, 0.1, true);
        new Constraint(_this, p2, p3, 0.1, true);
        new Constraint(_this, p3, p4, 0.1, true);
        new Constraint(_this, p4, p5, 0.1, true);
        new Constraint(_this, p5, p0, 0.1, true);
        new Constraint(_this, p0, p3, 0.1);
        new Constraint(_this, p0, p4, 0.1);
        new Constraint(_this, p1, p4, 0.1);
        new Constraint(_this, p1, p5, 0.1);
        new Constraint(_this, p2, p4, 0.1);
        new Constraint(_this, p2, p5, 0.1);
        new Constraint(_this, p3, p5, 0.1);
        if (append) {
            bodies.push(_this);
        }
        return _this;
    }
    Cushion.prototype.paint = function (context, color) {
        context.beginPath();
        var p0 = this.positions[0];
        var p1 = this.positions[1];
        context.moveTo(0.5 * (p0.x + p1.x), 0.5 * (p0.y + p1.y));
        for (var i = 1; i <= 6 /*this.positions.length*/; ++i) {
            // bottom part
            if (i == 4 || i == 5) {
                context.lineTo(this.positions[i].x, this.positions[i].y);
                continue;
            }
            p0 = this.positions[i % 6 /*this.positions.length*/];
            p1 = this.positions[(i + 1) % 6 /*this.positions.length*/];
            context.quadraticCurveTo(p0.x, p0.y, 0.5 * (p0.x + p1.x), 0.5 * (p0.y + p1.y));
        }
        context.fillStyle = color || '#00B0FF';
        context.fill();
    };
    Cushion.prototype.paintLow = function (context, color) {
        context.beginPath();
        for (var _i = 0, _a = this.positions; _i < _a.length; _i++) {
            var p = _a[_i];
            context.lineTo(p.x, p.y);
        }
        context.fillStyle = color || '#00B0FF';
        context.fill();
    };
    Cushion.chamfer = 10;
    return Cushion;
}(Body));
/// <reference path="couch.d.ts" />
var FILL_COLOR = {};
~[
    'eee4da', 'ede0c8', 'f2b179', 'f59563',
    'f67c5f', 'f65e3b', 'edcf72', 'edcc61',
    'edc850', 'edc53f', 'edc22e'
].forEach(function (color, index) {
    FILL_COLOR[Math.pow(2, index + 1)] = '#' + color;
});
function numberOfPoints(r) {
    return Math.min((0 | 0.04 * Math.PI * r) << 1, 16);
}
var Piece = /** @class */ (function (_super) {
    __extends(Piece, _super);
    function Piece(x, y, n, append) {
        if (y === void 0) { y = -40; }
        if (n === void 0) { n = 2; }
        if (append === void 0) { append = true; }
        var _this = _super.call(this, 1 + 0.2 * Math.log10(n)) || this;
        ++count[_this.n = n];
        _this.r = 40 + 4 * (Math.log2(n) - 1);
        _this.font = "bold ".concat(0.1 * _this.r + 28, "px 'Segoe UI','Helvetica Neue',sans-serif");
        var nPoints = numberOfPoints(_this.r);
        var aStep = 2 * Math.PI / nPoints;
        for (var i = 0; i < nPoints; ++i) {
            var a = i * aStep;
            new Point(_this, x + _this.r * Math.cos(a), y + _this.r * Math.sin(a));
        }
        for (var i = 0; i < nPoints - 1; ++i) {
            for (var j = i + 1; j < nPoints; ++j) {
                new Constraint(_this, _this.vertices[i], _this.vertices[j], 0.005, j == i + 1);
            }
        }
        if (append) {
            _this.boundingBox();
            bodies.push(_this);
        }
        return _this;
    }
    Piece.prototype.paint = function (context) {
        context.beginPath();
        var p0 = this.positions[0];
        var p1 = this.positions[1];
        context.moveTo(0.5 * (p0.x + p1.x), 0.5 * (p0.y + p1.y));
        for (var i = 1; i <= this.positions.length; ++i) {
            p0 = this.positions[i % this.positions.length];
            p1 = this.positions[(i + 1) % this.positions.length];
            context.quadraticCurveTo(p0.x, p0.y, 0.5 * (p0.x + p1.x), 0.5 * (p0.y + p1.y));
        }
        context.fillStyle = FILL_COLOR[this.n];
        context.fill();
        context.save();
        context.translate(this.center.x, this.center.y);
        context.rotate(Math.atan2(p0.y - this.center.y, p0.x - this.center.x));
        context.font = this.font;
        context.fillStyle = this.n > 4 ? '#f9f6f2' : '#776e65';
        context.fillText('' + this.n, 0, 0);
        context.restore();
        this.drag();
    };
    Piece.prototype.paintLow = function (context) {
        context.beginPath();
        var p0 = this.boundaries[0].p0;
        context.moveTo(p0.x, p0.y);
        for (var _i = 0, _a = this.boundaries; _i < _a.length; _i++) {
            var p1 = _a[_i].p1;
            context.lineTo(p1.x, p1.y);
        }
        context.fillStyle = FILL_COLOR[this.n];
        context.fill();
        context.save();
        context.translate(this.center.x, this.center.y);
        context.rotate(Math.atan2(p0.y - this.center.y, p0.x - this.center.x));
        context.font = this.font;
        context.fillStyle = this.n > 4 ? '#f9f6f2' : '#776e65';
        context.fillText('' + this.n, 0, 0);
        context.restore();
        this.drag();
    };
    return Piece;
}(Body));
/// <reference path="couch.d.ts" />
var Point = /** @class */ (function () {
    function Point(parent, x, y) {
        this.parent = parent;
        this.position = new Vec2(x, y);
        this.oldPosition = new Vec2(x, y);
        parent.vertices.push(this);
        parent.positions.push(this.position);
        vertices.push(this);
    }
    Point.prototype.integrate = function () {
        var p = this.position;
        var o = this.oldPosition;
        var x = p.x;
        var y = p.y;
        p.x += p.x - o.x;
        // Apply gravity (either global or from local gravity fields)
        var gravity = GravityField.getGravityForPoint(p);
        p.y += p.y - o.y + gravity.y;
        p.x += gravity.x;
        o.set(x, y);
        // screen limits
        if (p.y < -100)
            p.y = -100;
        else if (p.y >= canvas.height + 250) {
            p.x -= (p.x - o.x) * kFrictionGround;
            p.y = canvas.height - 1;
        }
        if (p.x < 0)
            p.x = 0;
        else if (p.x >= canvas.width)
            p.x = canvas.width - 1;
    };
    return Point;
}());
/// <reference path="couch.d.ts" />
var StaticPoint = /** @class */ (function (_super) {
    __extends(StaticPoint, _super);
    function StaticPoint(parent, x, y) {
        var _this = _super.call(this, parent, x, y) || this;
        _this.x = x;
        _this.y = y;
        return _this;
    }
    StaticPoint.prototype.integrate = function () {
        this.position.set(this.x, this.y);
        this.oldPosition.set(this.x, this.y);
    };
    return StaticPoint;
}(Point));
/// <reference path="couch.d.ts" />
var Vec2 = /** @class */ (function () {
    function Vec2(x, y) {
        if (x === void 0) { x = 0; }
        if (y === void 0) { y = 0; }
        this.x = x;
        this.y = y;
    }
    Vec2.prototype.set = function (x, y) {
        this.x = x;
        this.y = y;
    };
    Vec2.prototype.setTo = function (other) {
        this.x = other.x;
        this.y = other.y;
    };
    Vec2.prototype.length = function () {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    };
    Vec2.prototype.distance = function (other) {
        var x = this.x - other.x;
        var y = this.y - other.y;
        return Math.sqrt(x * x + y * y);
    };
    Vec2.prototype.add = function (other) {
        this.x += other.x;
        this.y += other.y;
    };
    Vec2.prototype.subtract = function (other) {
        this.x -= other.x;
        this.y -= other.y;
    };
    Vec2.prototype.setSubtract = function (a, b) {
        this.x = a.x - b.x;
        this.y = a.y - b.y;
    };
    Vec2.prototype.dot = function (other) {
        return this.x * other.x + this.y * other.y;
    };
    Vec2.prototype.multiplyScalar = function (a) {
        this.x *= a;
        this.y *= a;
    };
    Vec2.prototype.setMultiplyScalar = function (other, a) {
        this.x = other.x * a;
        this.y = other.y * a;
    };
    Vec2.prototype.setNormal = function (a, b) {
        // perpendicular
        var x = a.y - b.y;
        var y = b.x - a.x;
        // normalize
        var length = Math.sqrt(x * x + y * y);
        if (length < Number.MIN_VALUE) {
            this.x = x;
            this.y = y;
            return;
        }
        var inverseLength = 1 / length;
        this.x = x * inverseLength;
        this.y = y * inverseLength;
    };
    return Vec2;
}());
/// <reference path="couch.d.ts" />
var backCushion = null;
function initBackground() {
    backCushion = new Cushion(255, 360, 450, 180, false);
}
function paintBackground() {
    backcontext.clearRect(0, 0, cwidth, cheight);
    backcontext.save();
    backcontext.shadowColor = 'rgba(0,0,0,0.4)';
    backcontext.shadowBlur = 25;
    backCushion.paint(backcontext, '#0091EA');
    backcontext.shadowColor = '#000';
    backcontext.translate(0, 1);
    couch.paint(backcontext, 'rgba(55,71,79,0.4)');
    armrest0.paint(backcontext, 'rgba(55,71,79,0.4)');
    armrest1.paint(backcontext, 'rgba(55,71,79,0.4)');
    backcontext.restore();
}
/// <reference path="couch.d.ts" />
var cwidth = 960;
var cheight = 540;
var aspect = 16 / 9;
var cscale = 1;
var container = document.getElementById('container');
var backcanvas = document.getElementById('backcanvas');
var canvas = document.getElementById('canvas');
var backcontext = backcanvas.getContext('2d');
var context = canvas.getContext('2d');
var transformProperty = 'transform';
if (!(transformProperty in container.style)) {
    transformProperty = 'webkitTransform';
}
backcanvas.width = canvas.width = cwidth;
backcanvas.height = canvas.height = cheight;
context.lineWidth = 2;
context.textAlign = 'center';
context.textBaseline = 'middle';
function setSize(x, property, value) {
    x.style[property] = "".concat(value, "px");
}
function handleResize() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    if (w / h > aspect)
        w = h * aspect;
    else
        h = w / aspect;
    cscale = cwidth / w;
    setSize(container, 'width', w);
    setSize(container, 'height', h);
    setSize(container, 'left', 0.5 * (window.innerWidth - w));
    setSize(container, 'top', 0.5 * (window.innerHeight - h));
    var scale = 0.5 * w / cwidth;
    var scale3d = "scale3d(".concat(scale, ",").concat(scale, ",1)");
    startScreen.style[transformProperty] = scale3d;
    endScreen.style[transformProperty] = scale3d;
}
//handleResize()
window.addEventListener('resize', handleResize);
window.addEventListener('orientationchange', handleResize);
canvas.addEventListener('contextmenu', function (event) {
    event.preventDefault();
});
/// <reference path="couch.d.ts" />
var _a = (function () {
    var satDistance;
    var satAxis = new Vec2;
    var satBoundary;
    var satPoint;
    // Separating Axis Theorem collision test
    function sat(b0, b1) {
        // aabb overlap test
        if (Math.abs(b1.center.x - b0.center.x) - (b0.halfExtents.x + b1.halfExtents.x) >= 0 ||
            Math.abs(b1.center.y - b0.center.y) - (b0.halfExtents.y + b1.halfExtents.y) >= 0)
            return false;
        satDistance = 99999;
        for (var _i = 0, _a = [b0, b1]; _i < _a.length; _i++) {
            var b = _a[_i];
            for (var _b = 0, _c = b.boundaries; _b < _c.length; _b++) {
                var boundary = _c[_b];
                register0.setNormal(boundary.p0, boundary.p1);
                b0.project(register0);
                b1.project(register0);
                var distance = (b0._min < b1._min) ? b1._min - b0._max : b0._min - b1._max;
                if (distance > 0)
                    return false;
                distance *= -1; // == Math.abs(distance)
                if (distance < satDistance) {
                    satDistance = distance;
                    satAxis.setTo(register0);
                    satBoundary = boundary;
                }
            }
        }
        if (satBoundary.parent != b1) {
            // [b0, b1] = [b1, b0]
            var t = b0;
            b0 = b1;
            b1 = t;
        }
        register0.setSubtract(b0.center, b1.center);
        if (register0.dot(satAxis) < 0) {
            satAxis.multiplyScalar(-1);
        }
        var minDistance = 99999;
        for (var _d = 0, _e = b0.vertices; _d < _e.length; _d++) {
            var p = _e[_d];
            register0.setSubtract(p.position, b1.center);
            var distance = satAxis.dot(register0);
            if (distance < minDistance) {
                minDistance = distance;
                satPoint = p;
            }
        }
        return true;
    }
    // collision resolution
    function resolve() {
        var p0 = satBoundary.p0;
        var p1 = satBoundary.p1;
        var o0 = satBoundary.v0.oldPosition;
        var o1 = satBoundary.v1.oldPosition;
        var pp = satPoint.position;
        var po = satPoint.oldPosition;
        register0.setMultiplyScalar(satAxis, satDistance);
        var t = (Math.abs(p0.x - p1.x) > Math.abs(p0.y - p1.y)) ?
            (pp.x - register0.x - p0.x) / (p1.x - p0.x) :
            (pp.y - register0.y - p0.y) / (p1.y - p0.y);
        var u = 1 / (t * t + (1 - t) * (1 - t));
        var m0 = satPoint.parent.mass;
        var m1 = satBoundary.parent.mass;
        var tm = m0 + m1;
        m0 /= tm * 2;
        m1 /= tm;
        var k0 = (1 - t) * u * m0;
        var k1 = t * u * m0;
        p0.x -= register0.x * k0;
        p0.y -= register0.y * k0;
        p1.x -= register0.x * k1;
        p1.y -= register0.y * k1;
        pp.x += register0.x * m1;
        pp.y += register0.y * m1;
        //if (kFriction) {
        register0.set(pp.x - po.x - (p0.x + p1.x - o0.x - o1.x) * 0.5, pp.y - po.y - (p0.y + p1.y - o0.y - o1.y) * 0.5);
        register1.set(-satAxis.y, satAxis.x);
        register0.setMultiplyScalar(register1, register0.dot(register1));
        o0.x -= register0.x * kFriction * k0;
        o0.y -= register0.y * kFriction * k0;
        o1.x -= register0.x * kFriction * k1;
        o1.y -= register0.y * kFriction * k1;
        po.x += register0.x * kFriction * m1;
        po.y += register0.y * kFriction * m1;
        //}
    }
    return [sat, resolve];
}()), sat = _a[0], resolve = _a[1];
function debounce(proc, wait) {
    var timeout = null;
    var lastCall;
    return function () {
        lastCall = Date.now();
        function wrapped() {
            var napping = Date.now() - lastCall;
            if (napping < wait) {
                timeout = setTimeout(wrapped, wait - napping);
            }
            else {
                timeout = null;
                proc();
            }
        }
        if (!timeout) {
            timeout = setTimeout(wrapped, wait);
        }
    };
}
/// <reference path="couch.d.ts" />
var loadingScreen = document.getElementById('load');
var startScreen = document.getElementById('home');
var startButton = document.getElementById('start');
var endScreen = document.getElementById('end');
var resetButton = document.getElementById('reset');
startScreen.addEventListener('mousedown', cancel);
startScreen.addEventListener('touchstart', cancel);
startButton.addEventListener('mousedown', start);
startButton.addEventListener('touchstart', start);
endScreen.addEventListener('mousedown', cancel);
endScreen.addEventListener('touchstart', cancel);
resetButton.addEventListener('mousedown', reset);
resetButton.addEventListener('touchstart', reset);
function cancel(event) {
    var target = event.target;
    if (target.tagName != 'INPUT' && target.tagName != 'LABEL') {
        event.preventDefault();
        event.stopPropagation();
    }
}
function start() {
    container.removeChild(startScreen);
    aa.play('new');
    if ((isMobile || cscale > 1) && document.body.requestFullscreen) {
        document.body.requestFullscreen();
    }
}
function gameover() {
    endScreen.style.display = 'block';
    aa.play('win');
}
function reset() {
    endScreen.style.display = 'none';
    aa.play('new');
    bodies = [];
    vertices = [];
    constraints = [];
    draggingPoint = null;
    pointer.dragging = false;
    init();
}
/// <reference path="couch.d.ts" />
var kGravity = 0.6;
var kAttractiveForce = 0.1;
var kNumIterations = 40;
var kFriction = 0.9;
var kFrictionGround = 0.6;
var kForceDrag = 0.24;
var bodies = [];
var vertices = [];
var constraints = [];
var draggingPoint = null;
var register0 = new Vec2;
var register1 = new Vec2;
var count = {};
//const numberOfCushions = 3
function mainloop() {
    context.clearRect(0, 0, cwidth, cheight);
    for (var _i = 0, vertices_1 = vertices; _i < vertices_1.length; _i++) {
        var p = vertices_1[_i];
        p.integrate();
    }
    var addPieces = false;
    var _loop_1 = function (i) {
        var b = bodies[i];
        //if (!(b instanceof Piece)) continue
        if (b.center.y >= cheight + b.r) {
            constraints = constraints.filter(function (c) { return c.parent != b; });
            vertices = vertices.filter(function (p) { return p.parent != b; });
            if (draggingPoint && draggingPoint.parent == b) {
                draggingPoint = null;
                pointer.dragging = false;
            }
            bodies.splice(i, 1);
            --count[b.n];
            aa.play('die');
            addPieces = true;
            --i;
        }
        out_i_1 = i;
    };
    var out_i_1;
    for (var i = 3 /*numberOfCushions*/; i < bodies.length; ++i) {
        _loop_1(i);
        i = out_i_1;
    }
    var _loop_2 = function (i) {
        var b = bodies[i];
        //if (!(b instanceof Piece)) continue
        var attractDistance = 2.5 * b.r;
        var minDistance = 99999;
        var other = null;
        var index = 0;
        for (var j = i + 1; j < bodies.length; ++j) {
            var bb = bodies[j];
            //if (!(bb instanceof Piece)) continue
            if (b.n != bb.n)
                continue;
            var distance = b.center.distance(bb.center);
            if (distance < attractDistance && distance < minDistance) {
                minDistance = distance;
                other = bb;
                index = j;
            }
        }
        if (!other)
            return "continue";
        var x = 0.5 * (b.center.x + other.center.x);
        var y = 0.5 * (b.center.y + other.center.y);
        if (minDistance > 2 * b.r) {
            for (var _d = 0, _e = b.positions; _d < _e.length; _d++) {
                var p = _e[_d];
                p.x += (x - p.x) * kAttractiveForce;
                p.y += (y - p.y) * kAttractiveForce;
            }
            for (var _f = 0, _g = other.positions; _f < _g.length; _f++) {
                var p = _g[_f];
                p.x += (x - p.x) * kAttractiveForce;
                p.y += (y - p.y) * kAttractiveForce;
            }
        }
        else {
            constraints = constraints.filter(function (c) { return c.parent != b && c.parent != other; });
            vertices = vertices.filter(function (p) { return p.parent != b && p.parent != other; });
            if (draggingPoint && (draggingPoint.parent == b || draggingPoint.parent == other)) {
                draggingPoint = null;
                pointer.dragging = false;
            }
            bodies.splice(index, 1);
            bodies[i] = new Piece(x, y, b.n << 1, false);
            count[b.n] -= 2;
            aa.play('bip');
            addPieces = true;
            // Create gravity field if the new piece is 128 or larger
            if (b.n << 1 >= 128) {
                GravityField.createRandomField(x, y);
            }
            if (b.n == 1024) {
                gameover();
            }
        }
    };
    for (var i = 3 /*numberOfCushions*/; i < bodies.length - 1; ++i) {
        _loop_2(i);
    }
    if (addPieces) {
        addPiecesRateLimit();
    }
    if (draggingPoint) {
        draggingPoint.position.x += (pointer.x - draggingPoint.position.x) * kForceDrag;
        draggingPoint.position.y += (pointer.y - draggingPoint.position.y) * kForceDrag;
    }
    for (var n = 0; n < kNumIterations; ++n) {
        for (var _a = 0, constraints_1 = constraints; _a < constraints_1.length; _a++) {
            var c = constraints_1[_a];
            c.solve();
        }
        for (var _b = 0, bodies_1 = bodies; _b < bodies_1.length; _b++) {
            var b = bodies_1[_b];
            b.boundingBox();
        }
        for (var i = 0; i < bodies.length - 1; ++i) {
            for (var j = i + 1; j < bodies.length; ++j) {
                if (sat(bodies[i], bodies[j])) {
                    resolve();
                }
            }
        }
    }
    for (var _c = 0, bodies_2 = bodies; _c < bodies_2.length; _c++) {
        var b = bodies_2[_c];
        b.paint(context);
    }
    // Update and draw gravity fields
    GravityField.update();
    GravityField.drawAll(context);
    if (draggingPoint) {
        context.beginPath();
        context.moveTo(draggingPoint.position.x, draggingPoint.position.y);
        context.lineTo(pointer.x, pointer.y);
        context.strokeStyle = '#FFD600';
        context.stroke();
    }
    requestAnimationFrame(mainloop);
}
function spawnLocation() {
    return (Math.random() * 0.3 + 0.35) * cwidth;
}
var addPiecesRateLimit = debounce(function () {
    var has256 = count[256] || count[512] || count[1024];
    if (count[2]) {
        new Piece(spawnLocation());
    }
    else if (count[4]) {
        new Piece(spawnLocation(), -44, 4);
    }
    else if (has256) {
        if (count[8]) {
            new Piece(spawnLocation(), -48, 8);
        }
        else {
            new Piece(0.35 * cwidth, -44, 4);
            new Piece(0.65 * cwidth, -44, 4);
        }
    }
    else {
        new Piece(0.35 * cwidth);
        new Piece(0.65 * cwidth);
    }
    aa.play('new');
}, 300);
var couch = null;
var armrest0 = null;
var armrest1 = null;
function init() {
    for (var n = 2; n <= 2048; n *= 2) {
        count[n] = 0;
    }
    couch = new Cushion(280, 480, 400, 60);
    armrest0 = new Cushion(220, 420, 60, 120);
    armrest1 = new Cushion(680, 420, 60, 120);
    new Constraint(couch, couch.handle0, armrest0.handle0, 0.1);
    new Constraint(couch, couch.handle1, armrest1.handle1, 0.1);
    var y = cheight * 0.5;
    new Piece(0.35 * cwidth, y);
    new Piece(0.65 * cwidth, y);
}
/// <reference path="couch.d.ts" />
var pointer = {
    dragging: false,
    x: 0,
    y: 0,
};
function setPointerPosition(event) {
    pointer.x = (event.clientX - container.offsetLeft) * cscale;
    pointer.y = (event.clientY - container.offsetTop) * cscale;
}
addEventListener('mousedown', function (event) {
    event.preventDefault();
    pointer.dragging = true;
    setPointerPosition(event);
});
addEventListener('mousemove', function (event) {
    event.preventDefault();
    setPointerPosition(event);
});
addEventListener('mouseup', function (event) {
    event.preventDefault();
    pointer.dragging = false;
    draggingPoint = null;
});
document.addEventListener('touchstart', function (event) {
    var target = event.target;
    if (target.tagName != 'INPUT' && target.tagName != 'LABEL') {
        event.preventDefault();
    }
    pointer.dragging = true;
    setPointerPosition(event.targetTouches[0]);
});
document.addEventListener('touchmove', function (event) {
    event.preventDefault();
    setPointerPosition(event.targetTouches[0]);
});
document.addEventListener('touchend', function (event) {
    pointer.dragging = false;
    draggingPoint = null;
});
document.addEventListener('touchcancel', function (event) {
    pointer.dragging = false;
    draggingPoint = null;
});
/// <reference path="./couch.d.ts" />
// 添加Math.log10和Math.log2的polyfill
if (!Math.log10) {
    Math.log10 = function (x) {
        return Math.log(x) / Math.LN10;
    };
}
if (!Math.log2) {
    Math.log2 = function (x) {
        return Math.log(x) / Math.LN2;
    };
}
// 从AAudio.ts中复制isMobile变量的声明
var isMobile = navigator.userAgent.match(/Android|iPhone|iPad/i) != null;
var music = null;
function initMusic() {
    var synth = new sonant;
    for (var i = 0; i < 8; ++i) {
        synth.generate(i);
    }
    music = synth.createAudio();
    music.loop = true;
    music.volume = 0.9;
}
if (!isMobile) {
    try {
        initMusic();
    }
    catch (err) {
    }
}
function initMainMenu() {
    if (isMobile)
        document.body.className = 'mobile';
    var musicToggle = document.getElementById('m');
    var soundToggle = document.getElementById('s');
    var qualityToggle = document.getElementById('q');
    musicToggle.addEventListener('change', function (event) {
        if (!music)
            return;
        if (musicToggle.checked) {
            music.currentTime = 0;
            music.play();
        }
        else
            music.pause();
    });
    soundToggle.addEventListener('change', function (event) {
        aa.on = soundToggle.checked;
    });
    var _cpaint = Cushion.prototype.paint;
    var _cpaintLow = Cushion.prototype.paintLow;
    var _ppaint = Piece.prototype.paint;
    var _ppaintLow = Piece.prototype.paintLow;
    if (isMobile) {
        qualityToggle.checked = false;
        Cushion.prototype.paint = _cpaintLow;
        Piece.prototype.paint = _ppaintLow;
    }
    qualityToggle.addEventListener('change', function (event) {
        Cushion.prototype.paint = qualityToggle.checked ? _cpaint : _cpaintLow;
        Piece.prototype.paint = qualityToggle.checked ? _ppaint : _ppaintLow;
        paintBackground();
    });
    // Gravity field toggle
    var gravityToggle = document.getElementById('g');
    gravityToggle.addEventListener('change', function (event) {
        GravityField.active = gravityToggle.checked;
    });
    GravityField.active = gravityToggle.checked;
    container.removeChild(loadingScreen);
    if (music)
        music.play();
}
// 修复变量声明顺序：先初始化再使用
init();
initBackground();
initMainMenu();
handleResize();
requestAnimationFrame(mainloop);
paintBackground();
/// <reference path="couch.d.ts" />
var GravityField = /** @class */ (function () {
    function GravityField(x, y, gravityAngle) {
        if (gravityAngle === void 0) { gravityAngle = Math.random() * 360; }
        this.id = Date.now() + Math.random();
        this.center = new Vec2(x, y);
        this.radius = GravityField.radius;
        // Convert angle to gravity vector
        var angleRad = gravityAngle * Math.PI / 180;
        this.gravity = new Vec2(Math.sin(angleRad), Math.cos(angleRad));
        this.gravity.multiplyScalar(kGravity); // Use same strength as global gravity
        // Generate color based on gravity direction
        this.color = this.getColorFromAngle(gravityAngle);
        this.creationTime = Date.now();
        this.duration = GravityField.minDuration + Math.random() * (GravityField.maxDuration - GravityField.minDuration);
        this.priority = Math.random(); // Random priority for overlapping fields
    }
    GravityField.prototype.getColorFromAngle = function (angle) {
        // Convert angle (0-360) to hue (0-360)
        var hue = angle;
        return "hsl(".concat(hue, ", 100%, 75%)");
    };
    GravityField.prototype.isExpired = function () {
        return Date.now() - this.creationTime > this.duration;
    };
    GravityField.prototype.contains = function (point) {
        return this.center.distance(point) <= this.radius;
    };
    GravityField.prototype.draw = function (context) {
        // Draw semi-transparent circle
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.radius, 0, Math.PI * 2);
        context.fillStyle = this.color;
        context.globalAlpha = 0.3;
        context.fill();
        context.globalAlpha = 1;
        // Draw gravity direction arrow
        var arrowLength = this.radius * 0.8;
        var arrowWidth = 10;
        // Calculate arrow tip position
        var tipX = this.center.x + this.gravity.x * arrowLength;
        var tipY = this.center.y + this.gravity.y * arrowLength;
        // Calculate arrow base position (opposite direction)
        var baseX = this.center.x - this.gravity.x * arrowLength * 0.2;
        var baseY = this.center.y - this.gravity.y * arrowLength * 0.2;
        // Calculate perpendicular vectors for arrow wings
        var perpX = -this.gravity.y * arrowWidth;
        var perpY = this.gravity.x * arrowWidth;
        context.beginPath();
        context.moveTo(tipX, tipY);
        context.lineTo(baseX + perpX, baseY + perpY);
        context.lineTo(baseX - perpX, baseY - perpY);
        context.closePath();
        context.fillStyle = this.color;
        context.fill();
        // Draw arrow shaft
        context.beginPath();
        context.moveTo(this.center.x, this.center.y);
        context.lineTo(tipX, tipY);
        context.strokeStyle = this.color;
        context.lineWidth = 3;
        context.stroke();
    };
    GravityField.update = function () {
        // Remove expired fields
        GravityField.fields = GravityField.fields.filter(function (field) { return !field.isExpired(); });
    };
    GravityField.drawAll = function (context) {
        for (var _i = 0, _a = GravityField.fields; _i < _a.length; _i++) {
            var field = _a[_i];
            field.draw(context);
        }
    };
    GravityField.createRandomField = function (x, y) {
        if (!GravityField.active)
            return null;
        if (Math.random() > GravityField.probability)
            return null;
        var angle = GravityField.minAngle + Math.random() * (GravityField.maxAngle - GravityField.minAngle);
        var field = new GravityField(x, y, angle);
        GravityField.fields.push(field);
        return field;
    };
    GravityField.getGravityForPoint = function (point) {
        if (GravityField.fields.length === 0) {
            return new Vec2(0, kGravity); // Default gravity
        }
        // Find all fields that contain the point
        var containingFields = GravityField.fields.filter(function (field) { return field.contains(point); });
        if (containingFields.length === 0) {
            return new Vec2(0, kGravity); // Default gravity
        }
        // Sort by priority (higher first)
        containingFields.sort(function (a, b) { return b.priority - a.priority; });
        // For now, just return the highest priority field's gravity
        // TODO: Implement gravity vector addition for overlapping fields
        return containingFields[0].gravity;
    };
    GravityField.active = false;
    GravityField.probability = 0.2;
    GravityField.minDuration = 60000; // 1 minute in milliseconds
    GravityField.maxDuration = 120000; // 2 minutes in milliseconds
    GravityField.minAngle = 0; // 0 degrees
    GravityField.maxAngle = 360; // 360 degrees
    GravityField.radius = 100;
    GravityField.fields = [];
    return GravityField;
}());
/// <reference path="couch.d.ts" />
var AAudio = /** @class */ (function () {
    function AAudio() {
        this.on = true;
        this.sounds = {};
    }
    AAudio.prototype.add = function (name, count, settings) {
        this.sounds[name] = {
            tick: 0,
            count: count,
            pool: [],
        };
        for (var i = 0; i < count; ++i) {
            var audio = new Audio;
            audio.src = window.SOUND(settings);
            this.sounds[name].pool.push(audio);
        }
    };
    AAudio.prototype.play = function (name) {
        if (!this.on)
            return;
        var sound = this.sounds[name];
        sound.pool[sound.tick].play();
        if (++sound.tick >= sound.count) {
            sound.tick = 0;
        }
    };
    return AAudio;
}());
var aa = new AAudio;
// 从run.ts中导入isMobile变量
// const isMobile = navigator.userAgent.match(/Android|iPhone|iPad/i) != null
if (isMobile) {
    aa.on = false;
}
else {
    aa.add('bip', 9, [1, , 0.1241, , 0.1855, 0.5336, , , , , , , , , , , , , 1, , , 0.1, , 0.64]);
    aa.add('die', 4, [1, 0.0013, 0.3576, 0.0681, 0.8007, 0.5117, , -0.3453, 0.0049, 0.148, -0.2563, -0.2717, 0.2608, , -0.3543, -0.1884, -0.0106, -0.0281, 0.9971, -0.6629, -0.7531, 0.0097, -0.0086, 0.5]);
    aa.add('new', 2, [1, , 0.2548, , 0.1007, 0.7539, 0.0996, -0.5302, , , , , , 0.7769, -0.4436, , , , 1, , , , , 0.5]);
    aa.add('win', 1, [1, 0.0309, 0.5597, 0.0464, 0.7472, 0.369, , -0.1366, , -0.3111, , -0.1581, -0.8665, , -0.0414, 0.2802, 0.0258, -0.1198, 0.9955, 0.1759, , , -0.0005, 0.64]);
}
