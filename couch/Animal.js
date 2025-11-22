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
// 动物类型枚举
var AnimalType;
(function (AnimalType) {
    AnimalType[AnimalType["Cat"] = 0] = "Cat";
    AnimalType[AnimalType["Dog"] = 1] = "Dog";
    AnimalType[AnimalType["Bird"] = 2] = "Bird";
})(AnimalType || (AnimalType = {}));
// 动物状态枚举
var AnimalState;
(function (AnimalState) {
    AnimalState[AnimalState["Idle"] = 0] = "Idle";
    AnimalState[AnimalState["Walking"] = 1] = "Walking";
    AnimalState[AnimalState["Jumping"] = 2] = "Jumping";
    AnimalState[AnimalState["Flying"] = 3] = "Flying";
    AnimalState[AnimalState["Leaving"] = 4] = "Leaving";
})(AnimalState || (AnimalState = {}));
// 动物类
var Animal = /** @class */ (function (_super) {
    __extends(Animal, _super);
    function Animal(type, x, y) {
        var _this = _super.call(this, getAnimalMass(type)) || this;
        _this.type = type;
        _this.state = AnimalState.Walking;
        _this.direction = new Vec2(Math.random() > 0.5 ? 1 : -1, 0);
        _this.speed = getAnimalSpeed(type);
        _this.jumpForce = getAnimalJumpForce(type);
        _this.isGrounded = false;
        _this.maxLifeTime = getAnimalMaxLifeTime(type);
        _this.lifeTime = _this.maxLifeTime;
        _this.animationFrame = 0;
        _this.animationSpeed = 0.2;
        _this.target = null;
        _this.isLeaving = false;
        _this.leaveDirection = new Vec2(0, 0);
        // 创建动物的碰撞体积（简单的矩形）
        var size = getAnimalSize(type);
        new Point(_this, x - size, y - size);
        new Point(_this, x + size, y - size);
        new Point(_this, x + size, y + size);
        new Point(_this, x - size, y + size);
        // 添加边界约束
        new Constraint(_this, _this.vertices[0], _this.vertices[1], 0.1, true);
        new Constraint(_this, _this.vertices[1], _this.vertices[2], 0.1, true);
        new Constraint(_this, _this.vertices[2], _this.vertices[3], 0.1, true);
        new Constraint(_this, _this.vertices[3], _this.vertices[0], 0.1, true);
        // 添加对角线约束以保持形状
        new Constraint(_this, _this.vertices[0], _this.vertices[2], 0.1);
        new Constraint(_this, _this.vertices[1], _this.vertices[3], 0.1);
        bodies.push(_this);
        return _this;
    }
    Animal.prototype.update = function () {
        if (this.isLeaving) {
            this.moveLeaving();
            return;
        }
        // 更新生命周期
        this.lifeTime -= 1 / 60; // 按秒计算
        if (this.lifeTime <= 0) {
            this.startLeaving();
            return;
        }
        // 更新动画
        this.animationFrame += this.animationSpeed;
        if (this.animationFrame >= 4)
            this.animationFrame = 0;
        // 寻找目标（游戏方块）
        this.findTarget();
        // 根据状态更新行为
        switch (this.state) {
            case AnimalState.Walking:
                this.walk();
                break;
            case AnimalState.Jumping:
                this.jump();
                break;
            case AnimalState.Flying:
                this.fly();
                break;
        }
        // 检查边界碰撞
        this.checkBoundaries();
    };
    Animal.prototype.findTarget = function () {
        // 寻找最近的游戏方块
        var minDistance = 99999;
        var closestPiece = null;
        for (var _i = 0, bodies_1 = bodies; _i < bodies_1.length; _i++) {
            var body = bodies_1[_i];
            if (body instanceof Piece) {
                var distance = this.center.distance(body.center);
                if (distance < minDistance && distance < 300) {
                    minDistance = distance;
                    closestPiece = body;
                }
            }
        }
        this.target = closestPiece;
    };
    Animal.prototype.walk = function () {
        // 如果有目标，朝向目标移动
        if (this.target) {
            var directionX = this.target.center.x > this.center.x ? 1 : -1;
            this.direction.x = directionX;
        }
        // 随机改变方向
        if (Math.random() < 0.01) {
            this.direction.x *= -1;
        }
        // 随机跳跃
        if (this.isGrounded && Math.random() < 0.05) {
            this.state = AnimalState.Jumping;
            for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
                var p = _a[_i];
                p.oldPosition.y += this.jumpForce;
            }
        }
        // 移动
        for (var _b = 0, _c = this.vertices; _b < _c.length; _b++) {
            var p = _c[_b];
            p.position.x += this.direction.x * this.speed;
        }
    };
    Animal.prototype.jump = function () {
        // 检查是否落地
        this.isGrounded = false;
        for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
            var p = _a[_i];
            if (p.position.y >= cheight - 100) {
                this.isGrounded = true;
                break;
            }
        }
        if (this.isGrounded) {
            this.state = AnimalState.Walking;
        }
    };
    Animal.prototype.fly = function () {
        // 鸟类可以飞行，不受重力影响
        // 如果有目标，朝向目标移动
        if (this.target) {
            var directionX = this.target.center.x > this.center.x ? 1 : -1;
            var directionY = this.target.center.y > this.center.y ? 1 : -1;
            this.direction.x = directionX;
            this.direction.y = directionY;
        }
        // 随机改变方向
        if (Math.random() < 0.02) {
            this.direction.x *= -1;
        }
        if (Math.random() < 0.02) {
            this.direction.y *= -1;
        }
        // 移动
        for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
            var p = _a[_i];
            p.position.x += this.direction.x * this.speed;
            p.position.y += this.direction.y * this.speed;
        }
    };
    Animal.prototype.checkBoundaries = function () {
        // 检查左右边界
        for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
            var p = _a[_i];
            if (p.position.x < 50) {
                this.direction.x = 1;
                break;
            }
            if (p.position.x > cwidth - 50) {
                this.direction.x = -1;
                break;
            }
        }
        // 检查下边界（鸟类除外）
        if (this.type !== AnimalType.Bird) {
            for (var _b = 0, _c = this.vertices; _b < _c.length; _b++) {
                var p = _c[_b];
                if (p.position.y >= cheight - 100) {
                    p.position.y = cheight - 100;
                    p.oldPosition.y = p.position.y;
                }
            }
        }
    };
    Animal.prototype.startLeaving = function () {
        this.isLeaving = true;
        // 随机选择离开方向
        var directions = [
            new Vec2(-1, -1), // 左上
            new Vec2(1, -1), // 右上
            new Vec2(-1, 1), // 左下
            new Vec2(1, 1) // 右下
        ];
        this.leaveDirection = directions[Math.floor(Math.random() * directions.length)];
        this.speed = 10;
    };
    Animal.prototype.moveLeaving = function () {
        // 朝离开方向移动
        for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
            var p = _a[_i];
            p.position.x += this.leaveDirection.x * this.speed;
            p.position.y += this.leaveDirection.y * this.speed;
        }
        // 检查是否完全离开屏幕
        var allOffScreen = true;
        for (var _b = 0, _c = this.vertices; _b < _c.length; _b++) {
            var p = _c[_b];
            if (p.position.x >= 0 && p.position.x <= cwidth && p.position.y >= 0 && p.position.y <= cheight) {
                allOffScreen = false;
                break;
            }
        }
        if (allOffScreen) {
            // 从游戏中移除
            this.remove();
        }
    };
    Animal.prototype.remove = function () {
        var _this = this;
        constraints = constraints.filter(function (c) { return c.parent != _this; });
        vertices = vertices.filter(function (p) { return p.parent != _this; });
        bodies = bodies.filter(function (b) { return b != _this; });
    };
    Animal.prototype.paint = function (context) {
        // 保存当前上下文状态
        context.save();
        // 绘制动物的碰撞体积（调试用）
        /*context.beginPath()
        context.moveTo(this.vertices[0].position.x, this.vertices[0].position.y)
        for (let i = 1; i < this.vertices.length; ++i) {
            context.lineTo(this.vertices[i].position.x, this.vertices[i].position.y)
        }
        context.closePath()
        context.strokeStyle = 'red'
        context.stroke()*/
        // 绘制像素风格的动物
        var size = getAnimalSize(this.type);
        var frame = Math.floor(this.animationFrame);
        switch (this.type) {
            case AnimalType.Cat:
                this.drawCat(context, frame, size);
                break;
            case AnimalType.Dog:
                this.drawDog(context, frame, size);
                break;
            case AnimalType.Bird:
                this.drawBird(context, frame, size);
                break;
        }
        // 恢复上下文状态
        context.restore();
    };
    Animal.prototype.drawCat = function (context, frame, size) {
        var x = this.center.x;
        var y = this.center.y;
        // 猫的像素艺术
        var catFrames = [
            // 帧 0
            [
                [0, 0, 1, 1, 1, 0, 0],
                [0, 1, 1, 1, 1, 1, 0],
                [1, 2, 2, 1, 2, 2, 1],
                [1, 1, 1, 1, 1, 1, 1],
                [0, 1, 0, 0, 0, 1, 0],
                [1, 0, 1, 1, 1, 0, 1],
                [0, 1, 0, 0, 0, 1, 0]
            ],
            // 帧 1
            [
                [0, 0, 1, 1, 1, 0, 0],
                [0, 1, 1, 1, 1, 1, 0],
                [1, 2, 2, 1, 2, 2, 1],
                [1, 1, 1, 1, 1, 1, 1],
                [0, 1, 0, 0, 0, 1, 0],
                [0, 1, 1, 1, 1, 1, 0],
                [1, 0, 0, 0, 0, 0, 1]
            ],
            // 帧 2
            [
                [0, 0, 1, 1, 1, 0, 0],
                [0, 1, 1, 1, 1, 1, 0],
                [1, 2, 2, 1, 2, 2, 1],
                [1, 1, 1, 1, 1, 1, 1],
                [0, 1, 0, 0, 0, 1, 0],
                [1, 0, 1, 1, 1, 0, 1],
                [0, 1, 0, 0, 0, 1, 0]
            ],
            // 帧 3
            [
                [0, 0, 1, 1, 1, 0, 0],
                [0, 1, 1, 1, 1, 1, 0],
                [1, 2, 2, 1, 2, 2, 1],
                [1, 1, 1, 1, 1, 1, 1],
                [0, 1, 0, 0, 0, 1, 0],
                [0, 1, 1, 1, 1, 1, 0],
                [1, 0, 0, 0, 0, 0, 1]
            ]
        ];
        this.drawPixelArt(context, x, y, size, catFrames[frame], [
            '#000000', // 黑色
            '#FFFFFF', // 白色
            '#FFC0CB' // 粉色
        ]);
    };
    Animal.prototype.drawDog = function (context, frame, size) {
        var x = this.center.x;
        var y = this.center.y;
        // 狗的像素艺术
        var dogFrames = [
            // 帧 0
            [
                [0, 0, 1, 1, 1, 0, 0],
                [0, 1, 1, 1, 1, 1, 0],
                [1, 2, 2, 1, 2, 2, 1],
                [1, 1, 1, 1, 1, 1, 1],
                [0, 1, 0, 0, 0, 1, 0],
                [1, 0, 1, 1, 1, 0, 1],
                [0, 1, 0, 0, 0, 1, 0]
            ],
            // 帧 1
            [
                [0, 0, 1, 1, 1, 0, 0],
                [0, 1, 1, 1, 1, 1, 0],
                [1, 2, 2, 1, 2, 2, 1],
                [1, 1, 1, 1, 1, 1, 1],
                [0, 1, 0, 0, 0, 1, 0],
                [0, 1, 1, 1, 1, 1, 0],
                [1, 0, 0, 0, 0, 0, 1]
            ],
            // 帧 2
            [
                [0, 0, 1, 1, 1, 0, 0],
                [0, 1, 1, 1, 1, 1, 0],
                [1, 2, 2, 1, 2, 2, 1],
                [1, 1, 1, 1, 1, 1, 1],
                [0, 1, 0, 0, 0, 1, 0],
                [1, 0, 1, 1, 1, 0, 1],
                [0, 1, 0, 0, 0, 1, 0]
            ],
            // 帧 3
            [
                [0, 0, 1, 1, 1, 0, 0],
                [0, 1, 1, 1, 1, 1, 0],
                [1, 2, 2, 1, 2, 2, 1],
                [1, 1, 1, 1, 1, 1, 1],
                [0, 1, 0, 0, 0, 1, 0],
                [0, 1, 1, 1, 1, 1, 0],
                [1, 0, 0, 0, 0, 0, 1]
            ]
        ];
        this.drawPixelArt(context, x, y, size, dogFrames[frame], [
            '#000000', // 黑色
            '#FFFFFF', // 白色
            '#8B4513' // 棕色
        ]);
    };
    Animal.prototype.drawBird = function (context, frame, size) {
        var x = this.center.x;
        var y = this.center.y;
        // 鸟的像素艺术
        var birdFrames = [
            // 帧 0
            [
                [0, 0, 1, 1, 0, 0],
                [0, 1, 1, 1, 1, 0],
                [1, 2, 2, 2, 2, 1],
                [0, 1, 1, 1, 1, 0],
                [0, 0, 1, 1, 0, 0],
                [1, 0, 0, 0, 0, 1]
            ],
            // 帧 1
            [
                [0, 0, 1, 1, 0, 0],
                [0, 1, 1, 1, 1, 0],
                [1, 2, 2, 2, 2, 1],
                [0, 0, 1, 1, 0, 0],
                [0, 1, 0, 0, 1, 0],
                [0, 0, 1, 1, 0, 0]
            ],
            // 帧 2
            [
                [0, 0, 1, 1, 0, 0],
                [0, 1, 1, 1, 1, 0],
                [1, 2, 2, 2, 2, 1],
                [0, 1, 1, 1, 1, 0],
                [0, 0, 1, 1, 0, 0],
                [1, 0, 0, 0, 0, 1]
            ],
            // 帧 3
            [
                [0, 0, 1, 1, 0, 0],
                [0, 1, 1, 1, 1, 0],
                [1, 2, 2, 2, 2, 1],
                [0, 0, 1, 1, 0, 0],
                [0, 1, 0, 0, 1, 0],
                [0, 0, 1, 1, 0, 0]
            ]
        ];
        this.drawPixelArt(context, x, y, size, birdFrames[frame], [
            '#000000', // 黑色
            '#FFFFFF', // 白色
            '#FFA500' // 橙色
        ]);
    };
    Animal.prototype.drawPixelArt = function (context, x, y, size, pixels, colors) {
        var pixelSize = size / 4;
        var offsetX = -pixels[0].length * pixelSize / 2;
        var offsetY = -pixels.length * pixelSize / 2;
        for (var row = 0; row < pixels.length; ++row) {
            for (var col = 0; col < pixels[row].length; ++col) {
                var colorIndex = pixels[row][col];
                if (colorIndex === 0)
                    continue;
                context.fillStyle = colors[colorIndex];
                context.fillRect(x + offsetX + col * pixelSize, y + offsetY + row * pixelSize, pixelSize, pixelSize);
            }
        }
    };
    return Animal;
}(Body));
// 获取动物质量
function getAnimalMass(type) {
    switch (type) {
        case AnimalType.Cat:
            return 0.5;
        case AnimalType.Dog:
            return 2.0;
        case AnimalType.Bird:
            return 0.2;
        default:
            return 1.0;
    }
}
// 获取动物速度
function getAnimalSpeed(type) {
    switch (type) {
        case AnimalType.Cat:
            return 3.0;
        case AnimalType.Dog:
            return 2.0;
        case AnimalType.Bird:
            return 4.0;
        default:
            return 2.0;
    }
}
// 获取动物跳跃力
function getAnimalJumpForce(type) {
    switch (type) {
        case AnimalType.Cat:
            return -15;
        case AnimalType.Dog:
            return -10;
        case AnimalType.Bird:
            return 0;
        default:
            return -10;
    }
}
// 获取动物大小
function getAnimalSize(type) {
    switch (type) {
        case AnimalType.Cat:
            return 30;
        case AnimalType.Dog:
            return 40;
        case AnimalType.Bird:
            return 20;
        default:
            return 30;
    }
}
// 获取动物最大生命周期
function getAnimalMaxLifeTime(type) {
    // 15-30秒随机
    return 15 + Math.random() * 15;
}
// 获取随机动物类型
function getRandomAnimalType() {
    var types = [AnimalType.Cat, AnimalType.Dog, AnimalType.Bird];
    return types[Math.floor(Math.random() * types.length)];
}
// 获取随机生成位置（沙发周围）
function getRandomSpawnPosition() {
    // 沙发大约在y=480位置
    var x = 100 + Math.random() * (cwidth - 200);
    var y = cheight - 150 + Math.random() * 50;
    return new Vec2(x, y);
}
