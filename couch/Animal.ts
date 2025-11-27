/// <reference path="couch.d.ts" />

// 动物类型枚举
enum AnimalType {
    CAT,
    DOG,
    BIRD
}

// 动物状态枚举
enum AnimalState {
    IDLE,
    WALKING,
    JUMPING,
    FLYING,
    LEAVING
}

class Animal extends Body {
    type: AnimalType;
    state: AnimalState;
    direction: Vec2;
    speed: number;
    jumpForce: number;
    jumpTimer: number;
    lifeTimer: number;
    maxLifeTime: number;
    animationFrame: number;
    animationSpeed: number;
    isGravityEnabled: boolean;
    targetPiece: Piece | null;
    turnTimer: number;
    maxTurnTimer: number;

    constructor(type: AnimalType = AnimalType.CAT) {
        // 根据动物类型设置质量
        let mass: number;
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
        super(mass);

        this.type = type;
        this.state = AnimalState.IDLE;
        this.direction = new Vec2(Math.random() - 0.5, Math.random() - 0.5);
        this.direction.multiplyScalar(2);
        this.speed = 0;
        this.jumpForce = 0;
        this.jumpTimer = 0;
        this.lifeTimer = 0;
        this.maxLifeTime = 15000 + Math.random() * 15000; // 15-30秒
        this.animationFrame = 0;
        this.animationSpeed = 0.2;
        this.isGravityEnabled = true;
        this.targetPiece = null;
        this.turnTimer = 0;
        this.maxTurnTimer = 1000 + Math.random() * 2000; // 1-3秒

        // 根据动物类型设置初始属性
        switch (type) {
            case AnimalType.CAT:
                this.speed = 2.0;
                this.jumpForce = 15;
                break;
            case AnimalType.DOG:
                this.speed = 1.5;
                this.jumpForce = 10;
                break;
            case AnimalType.BIRD:
                this.speed = 2.5;
                this.jumpForce = 0;
                this.isGravityEnabled = false;
                this.state = AnimalState.FLYING;
                break;
        }

        // 在沙发周围随机位置生成
        const couchX = 400;
        const couchY = 450;
        const spawnX = couchX + (Math.random() - 0.5) * 300;
        const spawnY = couchY + (Math.random() - 0.5) * 100;

        // 创建动物的顶点（简单的矩形形状）
        const size = this.type === AnimalType.BIRD ? 15 : 20;
        new Point(this, spawnX - size, spawnY - size);
        new Point(this, spawnX + size, spawnY - size);
        new Point(this, spawnX + size, spawnY + size);
        new Point(this, spawnX - size, spawnY + size);

        // 创建边界约束
        new Constraint(this, this.vertices[0], this.vertices[1], 0, true);
        new Constraint(this, this.vertices[1], this.vertices[2], 0, true);
        new Constraint(this, this.vertices[2], this.vertices[3], 0, true);
        new Constraint(this, this.vertices[3], this.vertices[0], 0, true);

        // 创建对角线约束以保持形状
        new Constraint(this, this.vertices[0], this.vertices[2], 0.01);
        new Constraint(this, this.vertices[1], this.vertices[3], 0.01);

        this.boundingBox();
        bodies.push(this);

        // 播放生成音效
        aa.play('new');
    }

    update(deltaTime: number) {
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
    }

    handleIdle() {
        // 随机切换到行走或跳跃状态
        if (Math.random() < 0.01) {
            this.state = Math.random() < 0.5 ? AnimalState.WALKING : AnimalState.JUMPING;
        }
    }

    handleWalking() {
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
    }

    handleJumping() {
        if (this.jumpTimer === 0) {
            // 应用跳跃力
            for (let p of this.vertices) {
                p.position.y -= this.jumpForce;
            }
        }

        this.jumpTimer += 16; // 假设60fps

        // 跳跃结束后回到行走状态
        if (this.jumpTimer >= 500) {
            this.jumpTimer = 0;
            this.state = AnimalState.WALKING;
        }
    }

    handleFlying() {
        // 随机改变方向
        if (this.turnTimer >= this.maxTurnTimer) {
            this.direction.set(Math.random() - 0.5, Math.random() - 0.5);
            this.direction.multiplyScalar(2);
            this.turnTimer = 0;
            this.maxTurnTimer = 500 + Math.random() * 1500;
        }
    }

    handleLeaving() {
        // 向窗口外移动
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        this.direction.set(this.center.x - centerX, this.center.y - centerY);
        this.direction.multiplyScalar(2);
        this.speed *= 1.5; // 加速离开
    }

    findTargetPiece() {
        // 寻找最近的方块
        let minDistance = 99999;
        let closestPiece: Piece | null = null;

        for (let b of bodies) {
            if (b instanceof Piece) {
                const distance = this.center.distance(b.center);
                if (distance < minDistance && distance < 200) {
                    minDistance = distance;
                    closestPiece = b;
                }
            }
        }

        this.targetPiece = closestPiece;
    }

    applyMovement() {
        let moveDirection = this.direction;

        // 如果有目标方块，朝向目标移动
        if (this.targetPiece) {
            moveDirection = new Vec2(
                this.targetPiece.center.x - this.center.x,
                this.targetPiece.center.y - this.center.y
            );
            // 归一化方向
            const length = moveDirection.length();
            if (length > 0) {
                moveDirection.multiplyScalar(1 / length);
            }
        }

        // 应用移动速度
        for (let p of this.vertices) {
            p.position.x += moveDirection.x * this.speed;
            p.position.y += moveDirection.y * this.speed;
        }
    }

    checkBoundaries() {
        // 防止动物离开游戏区域
        const minX = 50;
        const maxX = canvas.width - 50;
        const minY = 50;
        const maxY = canvas.height - 50;

        if (this.center.x < minX || this.center.x > maxX) {
            this.direction.x *= -1;
        }

        if (this.center.y < minY || this.center.y > maxY) {
            this.direction.y *= -1;
        }

        // 如果是离开状态，允许离开区域
        if (this.state !== AnimalState.LEAVING) {
            // 限制在游戏区域内
            for (let p of this.vertices) {
                p.position.x = Math.max(minX, Math.min(maxX, p.position.x));
                p.position.y = Math.max(minY, Math.min(maxY, p.position.y));
            }
        }
    }

    paint(context: CanvasRenderingContext2D) {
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
        const p0 = this.positions[0];
        const p1 = this.positions[1];
        const p2 = this.positions[2];
        const p3 = this.positions[3];

        context.moveTo(p0.x, p0.y);
        context.lineTo(p1.x, p1.y);
        context.lineTo(p2.x, p2.y);
        context.lineTo(p3.x, p3.y);
        context.closePath();
        context.fill();

        // 绘制动物特征
        context.fillStyle = '#000000';
        const size = this.type === AnimalType.BIRD ? 15 : 20;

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
    }

    // 重写integrate方法以控制重力
    integrate() {
        if (!this.isGravityEnabled) return;

        for (let p of this.vertices) {
            const pos = p.position;
            const oldPos = p.oldPosition;
            const x = pos.x;
            const y = pos.y;

            pos.x += pos.x - oldPos.x;
            pos.y += pos.y - oldPos.y + kGravity * this.mass;

            oldPos.set(x, y);
        }
    }
}

// 动物管理器类
class AnimalManager {
    static animals: Animal[] = [];
    static moveCounter: number = 0;
    static spawnInterval: number = 3 + Math.random() * 2; // 3-5次移动
    static maxAnimals: number = 3;
    static isEnabled: boolean = true;

    static update(deltaTime: number) {
        // 更新所有动物
        for (let i = this.animals.length - 1; i >= 0; i--) {
            const animal = this.animals[i];
            animal.update(deltaTime);
            animal.integrate();

            // 移除离开屏幕的动物
            if (animal.state === AnimalState.LEAVING && 
                (animal.center.x < -50 || animal.center.x > canvas.width + 50 ||
                 animal.center.y < -50 || animal.center.y > canvas.height + 50)) {
                this.removeAnimal(animal);
            }
        }
    }

    static onMove() {
        if (!this.isEnabled) return;

        this.moveCounter++;

        // 检查是否需要生成新动物
        if (this.moveCounter >= this.spawnInterval && this.animals.length < this.maxAnimals) {
            this.spawnAnimal();
            this.moveCounter = 0;
            this.spawnInterval = 3 + Math.random() * 2;
        }
    }

    static spawnAnimal() {
        // 随机选择动物类型
        const animalType = Math.floor(Math.random() * 3);
        const animal = new Animal(animalType as AnimalType);
        this.animals.push(animal);
    }

    static removeAnimal(animal: Animal) {
        const index = this.animals.indexOf(animal);
        if (index > -1) {
            this.animals.splice(index, 1);
        }

        // 从bodies数组中移除
        const bodyIndex = bodies.indexOf(animal);
        if (bodyIndex > -1) {
            bodies.splice(bodyIndex, 1);
        }
    }

    static toggleEnabled(enabled: boolean) {
        this.isEnabled = enabled;
    }
}
