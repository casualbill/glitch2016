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
// 动物类
var Animal = /** @class */ (function (_super) {
    __extends(Animal, _super);
    function Animal(type, x, y) {
        var _this = _super.call(this) || this;
        _this.type = type;
        _this.direction = new Vec2(Math.random() - 0.5, Math.random() - 0.5);
        _this.direction.multiplyScalar(1); // 初始速度
        _this.lifeTime = 0;
        _this.maxLifeTime = 15000 + Math.random() * 15000; // 15-30秒
        _this.animationFrame = 0;
        _this.target = null;
        _this.lastDirectionChange = 0;
        _this.directionChangeInterval = 1000 + Math.random() * 2000; // 1-3秒
        // 根据动物类型设置物理属性
        switch (type) {
            case AnimalType.Cat:
                _this.mass = 0.5;
                _this.speed = 1.5;
                _this.isFlying = false;
                break;
            case AnimalType.Dog:
                _this.mass = 2.0;
                _this.speed = 1.2;
                _this.isFlying = false;
                break;
            case AnimalType.Bird:
                _this.mass = 0.3;
                _this.speed = 1.8;
                _this.isFlying = true;
                break;
        }
        // 创建动物的碰撞体积（简单的矩形）
        var size = _this.isFlying ? 30 : 40;
        new Point(_this, x - size / 2, y - size / 2);
        new Point(_this, x + size / 2, y - size / 2);
        new Point(_this, x + size / 2, y + size / 2);
        new Point(_this, x - size / 2, y + size / 2);
        // 创建约束
        for (var i = 0; i < 4; ++i) {
            new Constraint(_this, _this.vertices[i], _this.vertices[(i + 1) % 4], 0.01, true);
        }
        // 对角线约束
        new Constraint(_this, _this.vertices[0], _this.vertices[2], 0.01, false);
        new Constraint(_this, _this.vertices[1], _this.vertices[3], 0.01, false);
        _this.boundingBox();
        bodies.push(_this);
        // 播放生成音效
        aa.play('bip');
        return _this;
    }
    Animal.prototype.update = function (deltaTime) {
        this.lifeTime += deltaTime;
        this.animationFrame += 0.1;
        this.lastDirectionChange += deltaTime;
        // 寻找目标方块
        if (!this.target || Math.random() < 0.01) {
            this.findTarget();
        }
        // 追逐目标
        if (this.target) {
            var directionToTarget = new Vec2();
            directionToTarget.setSubtract(this.target.center, this.center);
            var distance = directionToTarget.length();
            if (distance > 0) {
                directionToTarget.multiplyScalar(1 / distance);
                this.direction.add(directionToTarget);
                this.direction.multiplyScalar(0.9); // 平滑转向
            }
        }
        // 根据动物类型调整运动轨迹
        switch (this.type) {
            case AnimalType.Cat:
                // 猫更灵活，经常改变方向
                if (this.lastDirectionChange >= 500 + Math.random() * 1000) {
                    this.direction.set(Math.random() - 0.5, Math.random() - 0.5);
                    this.lastDirectionChange = 0;
                }
                break;
            case AnimalType.Dog:
                // 狗更稳定，较少改变方向
                if (this.lastDirectionChange >= 2000 + Math.random() * 2000) {
                    this.direction.set(Math.random() - 0.5, Math.random() - 0.5);
                    this.lastDirectionChange = 0;
                }
                break;
            case AnimalType.Bird:
                // 鸟会上下飞
                if (this.lastDirectionChange >= 1000 + Math.random() * 1000) {
                    this.direction.set(Math.random() - 0.5, Math.random() - 0.8);
                    this.lastDirectionChange = 0;
                }
                // 鸟会周期性地盘旋
                this.direction.x += Math.sin(this.lifeTime * 0.001) * 0.01;
                break;
        }
        // 限制速度
        var currentSpeed = this.direction.length();
        if (currentSpeed > this.speed) {
            this.direction.multiplyScalar(this.speed / currentSpeed);
        }
        // 根据动物类型调整运动特性
        switch (this.type) {
            case AnimalType.Cat:
                // 猫会跳跃
                if (Math.random() < 0.01) {
                    this.direction.y -= 0.5;
                }
                break;
            case AnimalType.Dog:
                // 狗更稳定，速度变化小
                this.direction.multiplyScalar(0.99);
                break;
            case AnimalType.Bird:
                // 鸟会滑翔，受重力影响小
                this.direction.y *= 0.98;
                break;
        }
        // 应用速度
        for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
            var p = _a[_i];
            // 使用position和oldPosition模拟速度
            var currentVelocity = new Vec2();
            currentVelocity.setSubtract(p.position, p.oldPosition);
            currentVelocity.add(this.direction);
            p.oldPosition.setTo(p.position);
            p.position.add(currentVelocity);
        }
        // 场景边缘转向
        if (this.center.x < 50 || this.center.x > cwidth - 50) {
            this.direction.x *= -0.8;
            // 动物在边缘时会尝试向上跳
            if (this.type !== AnimalType.Bird) {
                this.direction.y -= 0.2;
            }
        }
        if (this.center.y < 50 || this.center.y > cheight - 50) {
            this.direction.y *= -0.8;
        }
        // 生命周期结束，离开场景
        if (this.lifeTime >= this.maxLifeTime) {
            this.direction.set(0, 0);
            // 向屏幕外移动
            var exitDirection = new Vec2(Math.random() - 0.5, Math.random() - 0.5);
            exitDirection.multiplyScalar(2);
            for (var _b = 0, _c = this.vertices; _b < _c.length; _b++) {
                var p = _c[_b];
                // 使用position和oldPosition模拟速度
                var currentVelocity = new Vec2();
                currentVelocity.setSubtract(p.position, p.oldPosition);
                currentVelocity.add(exitDirection);
                p.oldPosition.setTo(p.position);
                p.position.add(currentVelocity);
            }
            // 检查是否已经离开屏幕
            if (this.center.x < -50 || this.center.x > cwidth + 50 ||
                this.center.y < -50 || this.center.y > cheight + 50) {
                // 移除动物
                this.remove();
            }
        }
    };
    Animal.prototype.findTarget = function () {
        // 寻找最近的方块
        var closestPiece = null;
        var minDistance = 99999;
        for (var _i = 0, bodies_1 = bodies; _i < bodies_1.length; _i++) {
            var body = bodies_1[_i];
            if (body instanceof Piece) {
                var distance = this.center.distance(body.center);
                if (distance < minDistance) {
                    minDistance = distance;
                    closestPiece = body;
                }
            }
        }
        this.target = closestPiece;
    };
    Animal.prototype.remove = function () {
        var _this = this;
        // 从数组中移除动物
        var index = bodies.indexOf(this);
        if (index > -1) {
            bodies.splice(index, 1);
        }
        // 移除相关的顶点和约束
        vertices = vertices.filter(function (p) { return p.parent != _this; });
        constraints = constraints.filter(function (c) { return c.parent != _this; });
    };
    Animal.prototype.paint = function (context) {
        context.beginPath();
        // 绘制像素风格的动物
        var frame = Math.floor(this.animationFrame) % 4;
        var size = this.isFlying ? 20 : 25;
        context.fillStyle = this.getColor();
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
        context.fill();
    };
    Animal.prototype.getColor = function () {
        switch (this.type) {
            case AnimalType.Cat:
                return '#8B4513'; // 棕色
            case AnimalType.Dog:
                return '#A52A2A'; // 红色
            case AnimalType.Bird:
                return '#FFD700'; // 金色
        }
    };
    Animal.prototype.drawCat = function (context, frame, size) {
        // 简单的像素猫
        var x = this.center.x;
        var y = this.center.y;
        // 身体
        context.fillRect(x - size / 2, y - size / 2, size, size);
        // 头部
        context.fillRect(x - size / 3, y - size * 2 / 3, size * 2 / 3, size * 2 / 3);
        // 耳朵
        context.fillRect(x - size / 3, y - size, size / 4, size / 3);
        context.fillRect(x + size / 12, y - size, size / 4, size / 3);
        // 眼睛
        context.fillStyle = '#000000';
        context.fillRect(x - size / 6, y - size / 2, size / 12, size / 12);
        context.fillRect(x + size / 12, y - size / 2, size / 12, size / 12);
        // 尾巴（根据动画帧摆动）
        var tailOffset = Math.sin(frame * 0.5) * size / 4;
        context.fillRect(x + size / 2, y - size / 4, size / 2, size / 8);
        context.fillRect(x + size * 3 / 4, y - size / 4 + tailOffset, size / 4, size / 8);
    };
    Animal.prototype.drawDog = function (context, frame, size) {
        // 简单的像素狗
        var x = this.center.x;
        var y = this.center.y;
        // 身体
        context.fillRect(x - size / 2, y - size / 2, size, size);
        // 头部
        context.fillRect(x - size / 3, y - size * 2 / 3, size * 2 / 3, size * 2 / 3);
        // 耳朵
        context.fillRect(x - size / 3, y - size * 5 / 6, size / 4, size / 2);
        context.fillRect(x + size / 12, y - size * 5 / 6, size / 4, size / 2);
        // 眼睛
        context.fillStyle = '#000000';
        context.fillRect(x - size / 6, y - size / 2, size / 12, size / 12);
        context.fillRect(x + size / 12, y - size / 2, size / 12, size / 12);
        // 鼻子
        context.fillRect(x - size / 12, y - size / 6, size / 6, size / 6);
        // 尾巴（根据动画帧摆动）
        var tailOffset = Math.sin(frame * 0.5) * size / 4;
        context.fillRect(x + size / 2, y - size / 4, size / 2, size / 8);
        context.fillRect(x + size * 3 / 4, y - size / 4 + tailOffset, size / 4, size / 8);
    };
    Animal.prototype.drawBird = function (context, frame, size) {
        // 简单的像素鸟
        var x = this.center.x;
        var y = this.center.y;
        // 身体
        context.fillRect(x - size / 3, y - size / 3, size * 2 / 3, size * 2 / 3);
        // 头部
        context.fillRect(x - size / 6, y - size * 2 / 3, size / 3, size / 3);
        // 喙
        context.fillStyle = '#FFA500';
        context.fillRect(x + size / 6, y - size / 2, size / 4, size / 8);
        // 翅膀（根据动画帧扇动）
        var wingOffset = Math.sin(frame) * size / 4;
        context.fillStyle = this.getColor();
        context.fillRect(x - size / 2, y - size / 4 + wingOffset, size / 2, size / 3);
        // 尾巴
        context.fillRect(x - size / 3, y + size / 6, size / 2, size / 4);
    };
    return Animal;
}(Body));
// 动物管理器
var AnimalManager = /** @class */ (function () {
    function AnimalManager() {
        this.animals = [];
        this.moveCounter = 0;
        this.spawnInterval = 3 + Math.random() * 2; // 3-5次移动
        this.isEnabled = true;
    }
    AnimalManager.getInstance = function () {
        if (!AnimalManager.instance) {
            AnimalManager.instance = new AnimalManager();
        }
        return AnimalManager.instance;
    };
    AnimalManager.prototype.update = function (deltaTime) {
        if (!this.isEnabled)
            return;
        // 更新所有动物
        for (var _i = 0, _a = this.animals; _i < _a.length; _i++) {
            var animal = _a[_i];
            animal.update(deltaTime);
        }
        // 移除已经死亡的动物
        this.animals = this.animals.filter(function (animal) {
            for (var _i = 0, bodies_2 = bodies; _i < bodies_2.length; _i++) {
                var body = bodies_2[_i];
                if (body === animal) {
                    return true;
                }
            }
            return false;
        });
    };
    AnimalManager.prototype.onMove = function () {
        if (!this.isEnabled)
            return;
        this.moveCounter++;
        // 检查是否需要生成新动物
        if (this.moveCounter >= this.spawnInterval && this.animals.length < 3) {
            this.spawnAnimal();
            this.moveCounter = 0;
            this.spawnInterval = 3 + Math.random() * 2;
        }
    };
    AnimalManager.prototype.spawnAnimal = function () {
        // 随机选择动物类型
        var types = [AnimalType.Cat, AnimalType.Dog, AnimalType.Bird];
        var type = types[Math.floor(Math.random() * types.length)];
        // 随机选择生成位置（沙发周围）
        var x = 100 + Math.random() * (cwidth - 200);
        var y = 100 + Math.random() * (cheight - 200);
        // 创建动物
        var animal = new Animal(type, x, y);
        this.animals.push(animal);
    };
    AnimalManager.prototype.toggleEnabled = function (enabled) {
        this.isEnabled = enabled;
    };
    return AnimalManager;
}());
// 初始化动物管理器
var animalManager = AnimalManager.getInstance();
