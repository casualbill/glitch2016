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
    AnimalType[AnimalType["CAT"] = 0] = "CAT";
    AnimalType[AnimalType["DOG"] = 1] = "DOG";
    AnimalType[AnimalType["BIRD"] = 2] = "BIRD";
})(AnimalType || (AnimalType = {}));
// 动物状态枚举
var AnimalState;
(function (AnimalState) {
    AnimalState[AnimalState["IDLE"] = 0] = "IDLE";
    AnimalState[AnimalState["WALKING"] = 1] = "WALKING";
    AnimalState[AnimalState["JUMPING"] = 2] = "JUMPING";
    AnimalState[AnimalState["FLYING"] = 3] = "FLYING";
    AnimalState[AnimalState["LEAVING"] = 4] = "LEAVING";
})(AnimalState || (AnimalState = {}));
var Animal = /** @class */ (function (_super) {
    __extends(Animal, _super);
    function Animal(type) {
        if (type === void 0) { type = AnimalType.CAT; }
        var _this = this;
        // 根据动物类型设置质量
        var mass;
        switch (type) {
            case AnimalType.CAT:
                mass = 0.5;
                break;
            case AnimalType.DOG:
                mass = 2.0;
                break;
            case AnimalType.BIRD:
                mass = 0.3;
                break;
            default:
                mass = 1.0;
        }
        _this = _super.call(this, mass) || this;
        _this.type = type;
        _this.state = AnimalState.IDLE;
        _this.direction = new Vec2(Math.random() - 0.5, Math.random() - 0.5);
        _this.direction.multiplyScalar(2);
        _this.speed = 0;
        _this.jumpForce = 0;
        _this.jumpTimer = 0;
        _this.lifeTimer = 0;
        _this.maxLifeTime = 15000 + Math.random() * 15000; // 15-30秒
        _this.animationFrame = 0;
        _this.animationSpeed = 0.2;
        _this.isGravityEnabled = true;
        _this.targetPiece = null;
        _this.turnTimer = 0;
        _this.maxTurnTimer = 1000 + Math.random() * 2000; // 1-3秒
        // 根据动物类型设置初始属性
        switch (type) {
            case AnimalType.CAT:
                _this.speed = 2.0;
                _this.jumpForce = 15;
                break;
            case AnimalType.DOG:
                _this.speed = 1.5;
                _this.jumpForce = 10;
                break;
            case AnimalType.BIRD:
                _this.speed = 2.5;
                _this.jumpForce = 0;
                _this.isGravityEnabled = false;
                _this.state = AnimalState.FLYING;
                break;
        }
        // 在沙发周围随机位置生成
        var couchX = 400;
        var couchY = 450;
        var spawnX = couchX + (Math.random() - 0.5) * 300;
        var spawnY = couchY + (Math.random() - 0.5) * 100;
        // 创建动物的顶点（简单的矩形形状）
        var size = _this.type === AnimalType.BIRD ? 15 : 20;
        new Point(_this, spawnX - size, spawnY - size);
        new Point(_this, spawnX + size, spawnY - size);
        new Point(_this, spawnX + size, spawnY + size);
        new Point(_this, spawnX - size, spawnY + size);
        // 创建边界约束
        new Constraint(_this, _this.vertices[0], _this.vertices[1], 0, true);
        new Constraint(_this, _this.vertices[1], _this.vertices[2], 0, true);
        new Constraint(_this, _this.vertices[2], _this.vertices[3], 0, true);
        new Constraint(_this, _this.vertices[3], _this.vertices[0], 0, true);
        // 创建对角线约束以保持形状
        new Constraint(_this, _this.vertices[0], _this.vertices[2], 0.01);
        new Constraint(_this, _this.vertices[1], _this.vertices[3], 0.01);
        _this.boundingBox();
        bodies.push(_this);
        // 播放生成音效
        aa.play('new');
        return _this;
    }
    Animal.prototype.update = function (deltaTime) {
        this.lifeTimer += deltaTime;
        this.turnTimer += deltaTime;
        this.animationFrame += this.animationSpeed;
        // 检查生命周期是否结束
        if (this.lifeTimer >= this.maxLifeTime) {
            this.state = AnimalState.LEAVING;
        }
        // 根据状态更新行为
        switch (this.state) {
            case AnimalState.IDLE:
                this.handleIdle();
                break;
            case AnimalState.WALKING:
                this.handleWalking();
                break;
            case AnimalState.JUMPING:
                this.handleJumping();
                break;
            case AnimalState.FLYING:
                this.handleFlying();
                break;
            case AnimalState.LEAVING:
                this.handleLeaving();
                break;
        }
        // 寻找目标方块
        this.findTargetPiece();
        // 应用移动
        this.applyMovement();
        // 检查边界
        this.checkBoundaries();
    };
    Animal.prototype.handleIdle = function () {
        // 随机切换到行走或跳跃状态
        if (Math.random() < 0.01) {
            this.state = Math.random() < 0.5 ? AnimalState.WALKING : AnimalState.JUMPING;
        }
    };
    Animal.prototype.handleWalking = function () {
        // 随机改变方向
        if (this.turnTimer >= this.maxTurnTimer) {
            this.direction.set(Math.random() - 0.5, Math.random() - 0.5);
            this.direction.multiplyScalar(2);
            this.turnTimer = 0;
            this.maxTurnTimer = 1000 + Math.random() * 2000;
        }
        // 随机切换到跳跃或空闲状态
        if (Math.random() < 0.005) {
            this.state = Math.random() < 0.3 ? AnimalState.JUMPING : AnimalState.IDLE;
        }
    };
    Animal.prototype.handleJumping = function () {
        if (this.jumpTimer === 0) {
            // 应用跳跃力
            for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
                var p = _a[_i];
                p.position.y -= this.jumpForce;
            }
        }
        this.jumpTimer += 16; // 假设60fps
        // 跳跃结束后回到行走状态
        if (this.jumpTimer >= 500) {
            this.jumpTimer = 0;
            this.state = AnimalState.WALKING;
        }
    };
    Animal.prototype.handleFlying = function () {
        // 随机改变方向
        if (this.turnTimer >= this.maxTurnTimer) {
            this.direction.set(Math.random() - 0.5, Math.random() - 0.5);
            this.direction.multiplyScalar(2);
            this.turnTimer = 0;
            this.maxTurnTimer = 500 + Math.random() * 1500;
        }
    };
    Animal.prototype.handleLeaving = function () {
        // 向窗口外移动
        var centerX = canvas.width / 2;
        var centerY = canvas.height / 2;
        this.direction.set(this.center.x - centerX, this.center.y - centerY);
        this.direction.multiplyScalar(2);
        this.speed *= 1.5; // 加速离开
    };
    Animal.prototype.findTargetPiece = function () {
        // 寻找最近的方块
        var minDistance = 99999;
        var closestPiece = null;
        for (var _i = 0, bodies_1 = bodies; _i < bodies_1.length; _i++) {
            var b = bodies_1[_i];
            if (b instanceof Piece) {
                var distance = this.center.distance(b.center);
                if (distance < minDistance && distance < 200) {
                    minDistance = distance;
                    closestPiece = b;
                }
            }
        }
        this.targetPiece = closestPiece;
    };
    Animal.prototype.applyMovement = function () {
        var moveDirection = this.direction;
        // 如果有目标方块，朝向目标移动
        if (this.targetPiece) {
            moveDirection = new Vec2(this.targetPiece.center.x - this.center.x, this.targetPiece.center.y - this.center.y);
            // 归一化方向
            var length_1 = moveDirection.length();
            if (length_1 > 0) {
                moveDirection.multiplyScalar(1 / length_1);
            }
        }
        // 应用移动速度
        for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
            var p = _a[_i];
            p.position.x += moveDirection.x * this.speed;
            p.position.y += moveDirection.y * this.speed;
        }
    };
    Animal.prototype.checkBoundaries = function () {
        // 防止动物离开游戏区域
        var minX = 50;
        var maxX = canvas.width - 50;
        var minY = 50;
        var maxY = canvas.height - 50;
        if (this.center.x < minX || this.center.x > maxX) {
            this.direction.x *= -1;
        }
        if (this.center.y < minY || this.center.y > maxY) {
            this.direction.y *= -1;
        }
        // 如果是离开状态，允许离开区域
        if (this.state !== AnimalState.LEAVING) {
            // 限制在游戏区域内
            for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
                var p = _a[_i];
                p.position.x = Math.max(minX, Math.min(maxX, p.position.x));
                p.position.y = Math.max(minY, Math.min(maxY, p.position.y));
            }
        }
    };
    Animal.prototype.paint = function (context) {
        // 根据动物类型设置颜色
        switch (this.type) {
            case AnimalType.CAT:
                context.fillStyle = '#8B4513'; // 棕色
                break;
            case AnimalType.DOG:
                context.fillStyle = '#A52A2A'; // 红色
                break;
            case AnimalType.BIRD:
                context.fillStyle = '#4682B4'; // 蓝色
                break;
        }
        // 绘制动物身体
        context.beginPath();
        var p0 = this.positions[0];
        var p1 = this.positions[1];
        var p2 = this.positions[2];
        var p3 = this.positions[3];
        context.moveTo(p0.x, p0.y);
        context.lineTo(p1.x, p1.y);
        context.lineTo(p2.x, p2.y);
        context.lineTo(p3.x, p3.y);
        context.closePath();
        context.fill();
        // 绘制动物特征
        context.fillStyle = '#000000';
        var size = this.type === AnimalType.BIRD ? 15 : 20;
        switch (this.type) {
            case AnimalType.CAT:
                // 猫的耳朵
                context.beginPath();
                context.moveTo(this.center.x - size * 0.3, this.center.y - size * 0.5);
                context.lineTo(this.center.x - size * 0.6, this.center.y - size * 0.9);
                context.lineTo(this.center.x - size * 0.1, this.center.y - size * 0.7);
                context.closePath();
                context.fill();
                context.beginPath();
                context.moveTo(this.center.x + size * 0.3, this.center.y - size * 0.5);
                context.lineTo(this.center.x + size * 0.6, this.center.y - size * 0.9);
                context.lineTo(this.center.x + size * 0.1, this.center.y - size * 0.7);
                context.closePath();
                context.fill();
                // 猫的眼睛
                context.fillRect(this.center.x - size * 0.2, this.center.y - size * 0.1, 3, 3);
                context.fillRect(this.center.x + size * 0.2 - 3, this.center.y - size * 0.1, 3, 3);
                // 猫的嘴巴
                context.fillRect(this.center.x - 1, this.center.y + size * 0.1, 2, 2);
                break;
            case AnimalType.DOG:
                // 狗的耳朵
                context.beginPath();
                context.moveTo(this.center.x - size * 0.3, this.center.y - size * 0.4);
                context.lineTo(this.center.x - size * 0.5, this.center.y - size * 0.1);
                context.lineTo(this.center.x - size * 0.1, this.center.y - size * 0.2);
                context.closePath();
                context.fill();
                context.beginPath();
                context.moveTo(this.center.x + size * 0.3, this.center.y - size * 0.4);
                context.lineTo(this.center.x + size * 0.5, this.center.y - size * 0.1);
                context.lineTo(this.center.x + size * 0.1, this.center.y - size * 0.2);
                context.closePath();
                context.fill();
                // 狗的眼睛
                context.fillRect(this.center.x - size * 0.2, this.center.y - size * 0.1, 4, 4);
                context.fillRect(this.center.x + size * 0.2 - 4, this.center.y - size * 0.1, 4, 4);
                // 狗的鼻子
                context.fillRect(this.center.x - 2, this.center.y + size * 0.1, 4, 3);
                break;
            case AnimalType.BIRD:
                // 鸟的翅膀
                context.beginPath();
                context.moveTo(this.center.x - size * 0.3, this.center.y);
                context.lineTo(this.center.x - size * 0.6, this.center.y + size * 0.2);
                context.lineTo(this.center.x - size * 0.4, this.center.y + size * 0.4);
                context.closePath();
                context.fill();
                context.beginPath();
                context.moveTo(this.center.x + size * 0.3, this.center.y);
                context.lineTo(this.center.x + size * 0.6, this.center.y + size * 0.2);
                context.lineTo(this.center.x + size * 0.4, this.center.y + size * 0.4);
                context.closePath();
                context.fill();
                // 鸟的眼睛
                context.fillRect(this.center.x - size * 0.15, this.center.y - size * 0.15, 3, 3);
                // 鸟的嘴巴
                context.beginPath();
                context.moveTo(this.center.x + size * 0.15, this.center.y - size * 0.05);
                context.lineTo(this.center.x + size * 0.3, this.center.y);
                context.lineTo(this.center.x + size * 0.15, this.center.y + size * 0.05);
                context.closePath();
                context.fillStyle = '#FF6347'; // 红色嘴巴
                context.fill();
                break;
        }
    };
    // 重写integrate方法以控制重力
    Animal.prototype.integrate = function () {
        if (!this.isGravityEnabled)
            return;
        for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
            var p = _a[_i];
            var pos = p.position;
            var oldPos = p.oldPosition;
            var x = pos.x;
            var y = pos.y;
            pos.x += pos.x - oldPos.x;
            pos.y += pos.y - oldPos.y + kGravity * this.mass;
            oldPos.set(x, y);
        }
    };
    return Animal;
}(Body));
// 动物管理器类
var AnimalManager = /** @class */ (function () {
    function AnimalManager() {
    }
    AnimalManager.update = function (deltaTime) {
        // 更新所有动物
        for (var i = this.animals.length - 1; i >= 0; i--) {
            var animal = this.animals[i];
            animal.update(deltaTime);
            animal.integrate();
            // 移除离开屏幕的动物
            if (animal.state === AnimalState.LEAVING &&
                (animal.center.x < -50 || animal.center.x > canvas.width + 50 ||
                    animal.center.y < -50 || animal.center.y > canvas.height + 50)) {
                this.removeAnimal(animal);
            }
        }
    };
    AnimalManager.onMove = function () {
        if (!this.isEnabled)
            return;
        this.moveCounter++;
        // 检查是否需要生成新动物
        if (this.moveCounter >= this.spawnInterval && this.animals.length < this.maxAnimals) {
            this.spawnAnimal();
            this.moveCounter = 0;
            this.spawnInterval = 3 + Math.random() * 2;
        }
    };
    AnimalManager.spawnAnimal = function () {
        // 随机选择动物类型
        var animalType = Math.floor(Math.random() * 3);
        var animal = new Animal(animalType);
        this.animals.push(animal);
    };
    AnimalManager.removeAnimal = function (animal) {
        var index = this.animals.indexOf(animal);
        if (index > -1) {
            this.animals.splice(index, 1);
        }
        // 从bodies数组中移除
        var bodyIndex = bodies.indexOf(animal);
        if (bodyIndex > -1) {
            bodies.splice(bodyIndex, 1);
        }
    };
    AnimalManager.toggleEnabled = function (enabled) {
        this.isEnabled = enabled;
    };
    AnimalManager.animals = [];
    AnimalManager.moveCounter = 0;
    AnimalManager.spawnInterval = 3 + Math.random() * 2; // 3-5次移动
    AnimalManager.maxAnimals = 3;
    AnimalManager.isEnabled = true;
    return AnimalManager;
}());
