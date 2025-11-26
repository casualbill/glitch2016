/// <reference path="couch.d.ts" />

// 动物类型枚举
enum AnimalType {
    Cat,
    Dog,
    Bird
}

// 动物类
class Animal extends Body {
    type: AnimalType;
    speed: number;
    direction: Vec2;
    lifeTime: number;
    maxLifeTime: number;
    animationFrame: number;
    isFlying: boolean;
    target: Piece | null;
    lastDirectionChange: number;
    directionChangeInterval: number;

    constructor(type: AnimalType, x: number, y: number) {
        super();
        
        this.type = type;
        this.direction = new Vec2(Math.random() - 0.5, Math.random() - 0.5);
        this.direction.multiplyScalar(1); // 初始速度
        this.lifeTime = 0;
        this.maxLifeTime = 15000 + Math.random() * 15000; // 15-30秒
        this.animationFrame = 0;
        this.target = null;
        this.lastDirectionChange = 0;
        this.directionChangeInterval = 1000 + Math.random() * 2000; // 1-3秒

        // 根据动物类型设置物理属性
        switch (type) {
            case AnimalType.Cat:
                this.mass = 0.5;
                this.speed = 1.5;
                this.isFlying = false;
                break;
            case AnimalType.Dog:
                this.mass = 2.0;
                this.speed = 1.2;
                this.isFlying = false;
                break;
            case AnimalType.Bird:
                this.mass = 0.3;
                this.speed = 1.8;
                this.isFlying = true;
                break;
        }

        // 创建动物的碰撞体积（简单的矩形）
        const size = this.isFlying ? 30 : 40;
        new Point(this, x - size/2, y - size/2);
        new Point(this, x + size/2, y - size/2);
        new Point(this, x + size/2, y + size/2);
        new Point(this, x - size/2, y + size/2);

        // 创建约束
        for (let i = 0; i < 4; ++i) {
            new Constraint(this, this.vertices[i], this.vertices[(i + 1) % 4], 0.01, true);
        }

        // 对角线约束
        new Constraint(this, this.vertices[0], this.vertices[2], 0.01, false);
        new Constraint(this, this.vertices[1], this.vertices[3], 0.01, false);

        this.boundingBox();
        bodies.push(this);

        // 播放生成音效
        aa.play('bip');
    }

    update(deltaTime: number) {
        this.lifeTime += deltaTime;
        this.animationFrame += 0.1;
        this.lastDirectionChange += deltaTime;

        // 寻找目标方块
        if (!this.target || Math.random() < 0.01) {
            this.findTarget();
        }

        // 追逐目标
        if (this.target) {
            const directionToTarget = new Vec2();
            directionToTarget.setSubtract(this.target.center, this.center);
            const distance = directionToTarget.length();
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
        const currentSpeed = this.direction.length();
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
        for (let p of this.vertices) {
            // 使用position和oldPosition模拟速度
            const currentVelocity = new Vec2();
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
            const exitDirection = new Vec2(Math.random() - 0.5, Math.random() - 0.5);
            exitDirection.multiplyScalar(2);
            for (let p of this.vertices) {
                // 使用position和oldPosition模拟速度
                const currentVelocity = new Vec2();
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
    }

    findTarget() {
        // 寻找最近的方块
        let closestPiece: Piece | null = null;
        let minDistance = 99999;

        for (let body of bodies) {
            if (body instanceof Piece) {
                const distance = this.center.distance(body.center);
                if (distance < minDistance) {
                    minDistance = distance;
                    closestPiece = body;
                }
            }
        }

        this.target = closestPiece;
    }

    remove() {
        // 从数组中移除动物
        const index = bodies.indexOf(this);
        if (index > -1) {
            bodies.splice(index, 1);
        }

        // 移除相关的顶点和约束
        vertices = vertices.filter(p => p.parent != this);
        constraints = constraints.filter(c => c.parent != this);
    }

    paint(context: CanvasRenderingContext2D) {
        context.beginPath();

        // 绘制像素风格的动物
        const frame = Math.floor(this.animationFrame) % 4;
        const size = this.isFlying ? 20 : 25;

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
    }

    getColor(): string {
        switch (this.type) {
            case AnimalType.Cat:
                return '#8B4513'; // 棕色
            case AnimalType.Dog:
                return '#A52A2A'; // 红色
            case AnimalType.Bird:
                return '#FFD700'; // 金色
        }
    }

    drawCat(context: CanvasRenderingContext2D, frame: number, size: number) {
        // 简单的像素猫
        const x = this.center.x;
        const y = this.center.y;

        // 身体
        context.fillRect(x - size/2, y - size/2, size, size);
        
        // 头部
        context.fillRect(x - size/3, y - size*2/3, size*2/3, size*2/3);
        
        // 耳朵
        context.fillRect(x - size/3, y - size, size/4, size/3);
        context.fillRect(x + size/12, y - size, size/4, size/3);
        
        // 眼睛
        context.fillStyle = '#000000';
        context.fillRect(x - size/6, y - size/2, size/12, size/12);
        context.fillRect(x + size/12, y - size/2, size/12, size/12);
        
        // 尾巴（根据动画帧摆动）
        const tailOffset = Math.sin(frame * 0.5) * size/4;
        context.fillRect(x + size/2, y - size/4, size/2, size/8);
        context.fillRect(x + size*3/4, y - size/4 + tailOffset, size/4, size/8);
    }

    drawDog(context: CanvasRenderingContext2D, frame: number, size: number) {
        // 简单的像素狗
        const x = this.center.x;
        const y = this.center.y;

        // 身体
        context.fillRect(x - size/2, y - size/2, size, size);
        
        // 头部
        context.fillRect(x - size/3, y - size*2/3, size*2/3, size*2/3);
        
        // 耳朵
        context.fillRect(x - size/3, y - size*5/6, size/4, size/2);
        context.fillRect(x + size/12, y - size*5/6, size/4, size/2);
        
        // 眼睛
        context.fillStyle = '#000000';
        context.fillRect(x - size/6, y - size/2, size/12, size/12);
        context.fillRect(x + size/12, y - size/2, size/12, size/12);
        
        // 鼻子
        context.fillRect(x - size/12, y - size/6, size/6, size/6);
        
        // 尾巴（根据动画帧摆动）
        const tailOffset = Math.sin(frame * 0.5) * size/4;
        context.fillRect(x + size/2, y - size/4, size/2, size/8);
        context.fillRect(x + size*3/4, y - size/4 + tailOffset, size/4, size/8);
    }

    drawBird(context: CanvasRenderingContext2D, frame: number, size: number) {
        // 简单的像素鸟
        const x = this.center.x;
        const y = this.center.y;

        // 身体
        context.fillRect(x - size/3, y - size/3, size*2/3, size*2/3);
        
        // 头部
        context.fillRect(x - size/6, y - size*2/3, size/3, size/3);
        
        // 喙
        context.fillStyle = '#FFA500';
        context.fillRect(x + size/6, y - size/2, size/4, size/8);
        
        // 翅膀（根据动画帧扇动）
        const wingOffset = Math.sin(frame) * size/4;
        context.fillStyle = this.getColor();
        context.fillRect(x - size/2, y - size/4 + wingOffset, size/2, size/3);
        
        // 尾巴
        context.fillRect(x - size/3, y + size/6, size/2, size/4);
    }
}

// 动物管理器
class AnimalManager {
    static instance: AnimalManager;
    animals: Animal[];
    moveCounter: number;
    spawnInterval: number;
    isEnabled: boolean;

    constructor() {
        this.animals = [];
        this.moveCounter = 0;
        this.spawnInterval = 3 + Math.random() * 2; // 3-5次移动
        this.isEnabled = true;
    }

    static getInstance(): AnimalManager {
        if (!AnimalManager.instance) {
            AnimalManager.instance = new AnimalManager();
        }
        return AnimalManager.instance;
    }

    update(deltaTime: number) {
        if (!this.isEnabled) return;

        // 更新所有动物
        for (let animal of this.animals) {
            animal.update(deltaTime);
        }

        // 移除已经死亡的动物
        this.animals = this.animals.filter(animal => {
            for (let body of bodies) {
                if (body === animal) {
                    return true;
                }
            }
            return false;
        });
    }

    onMove() {
        if (!this.isEnabled) return;

        this.moveCounter++;
        
        // 检查是否需要生成新动物
        if (this.moveCounter >= this.spawnInterval && this.animals.length < 3) {
            this.spawnAnimal();
            this.moveCounter = 0;
            this.spawnInterval = 3 + Math.random() * 2;
        }
    }

    spawnAnimal() {
        // 随机选择动物类型
        const types = [AnimalType.Cat, AnimalType.Dog, AnimalType.Bird];
        const type = types[Math.floor(Math.random() * types.length)];
        
        // 随机选择生成位置（沙发周围）
        const x = 100 + Math.random() * (cwidth - 200);
        const y = 100 + Math.random() * (cheight - 200);
        
        // 创建动物
        const animal = new Animal(type, x, y);
        this.animals.push(animal);
    }

    toggleEnabled(enabled: boolean) {
        this.isEnabled = enabled;
    }
}

// 初始化动物管理器
const animalManager = AnimalManager.getInstance();
