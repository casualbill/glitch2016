/// <reference path="couch.d.ts" />

// 掉落物体类型枚举
export enum DropObjectType {
    Needle,
    Weight,
    Bomb,
    Magnet,
    Ice,
    Fire,
    Shield,
    Double,
    Teleport
}

// 掉落物体基类
export abstract class DropObject extends Body {
    type: DropObjectType;
    r: number;
    active: boolean;
    lifetime: number;
    maxLifetime: number;
    frozen: boolean;

    constructor(x: number, y: number, type: DropObjectType, r: number = 20) {
        super(1);
        this.type = type;
        this.r = r;
        this.active = true;
        this.lifetime = 0;
        this.maxLifetime = 0;
        this.frozen = false;

        // 创建圆形物体的顶点
        const nPoints = 8;
        const aStep = 2 * Math.PI / nPoints;

        for (let i = 0; i < nPoints; ++i) {
            let a = i * aStep;
            new Point(this, x + this.r * Math.cos(a), y + this.r * Math.sin(a));
        }

        // 创建约束
        for (let i = 0; i < nPoints - 1; ++i) {
            for (let j = i + 1; j < nPoints; ++j) {
                new Constraint(this, this.vertices[i], this.vertices[j], 0.005, j == i + 1);
            }
        }

        this.boundingBox();
        bodies.push(this);
    }

    // 更新物体状态
    update(): void {
        if (!this.active || this.frozen) return;

        this.lifetime++;

        // 检查是否超出屏幕底部
        if (this.center.y > cheight + this.r) {
            this.destroy();
            return;
        }

        // 检查是否达到最大生命周期
        if (this.maxLifetime > 0 && this.lifetime >= this.maxLifetime) {
            this.destroy();
            return;
        }

        // 处理与数字球的碰撞
        this.checkCollisions();

        // 执行特殊效果
        this.applyEffect();
    }

    // 检查与数字球的碰撞
    checkCollisions(): void {
        for (let i = 3; i < bodies.length; ++i) {
            const b = bodies[i] as Piece;
            if (b instanceof DropObject) continue;

            // 简单的圆形碰撞检测
            const distance = this.center.distance(b.center);
            if (distance < this.r + b.r) {
                this.onCollision(b);
                break;
            }
        }
    }

    // 碰撞处理（子类重写）
    abstract onCollision(piece: Piece): void;

    // 应用特殊效果（子类重写）
    abstract applyEffect(): void;

    // 销毁物体
    destroy(): void {
        this.active = false;
        constraints = constraints.filter(c => c.parent != this);
        vertices = vertices.filter(p => p.parent != this);
        const index = bodies.indexOf(this);
        if (index > -1) {
            bodies.splice(index, 1);
        }
    }

    // 绘制物体（子类重写）
    abstract paint(context: CanvasRenderingContext2D): void;
}

// 针类
export class Needle extends DropObject {
    constructor(x: number, y: number) {
        super(x, y, DropObjectType.Needle, 15);
    }

    onCollision(piece: Piece): void {
        // 分裂数字球
        this.splitPiece(piece);
        // 播放音效
        aa.play('die');
        // 销毁针
        this.destroy();
    }

    applyEffect(): void {
        // 针没有持续效果
    }

    // 分裂数字球
    splitPiece(piece: Piece): void {
        const x = piece.center.x;
        const y = piece.center.y;
        const n = piece.n;

        // 随机选择分裂数量（2、4或8）
        const splitCount = Math.pow(2, Math.floor(Math.random() * 3) + 1);
        const newN = n / splitCount;

        // 移除原数字球
        constraints = constraints.filter(c => c.parent != piece);
        vertices = vertices.filter(p => p.parent != piece);
        const index = bodies.indexOf(piece);
        if (index > -1) {
            bodies.splice(index, 1);
        }
        --count[n];

        // 创建新的数字球
        const angleStep = 2 * Math.PI / splitCount;
        for (let i = 0; i < splitCount; ++i) {
            const angle = i * angleStep + Math.random() * 0.5;
            const newX = x + piece.r * Math.cos(angle);
            const newY = y + piece.r * Math.sin(angle);
            new Piece(newX, newY, newN);
        }
    }

    paint(context: CanvasRenderingContext2D): void {
        if (!this.active) return;

        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#FF0000';
        context.fill();
        context.strokeStyle = '#8B0000';
        context.lineWidth = 2;
        context.stroke();

        // 绘制针的尖端
        context.beginPath();
        context.moveTo(this.center.x, this.center.y - this.r);
        context.lineTo(this.center.x - 5, this.center.y + this.r);
        context.lineTo(this.center.x + 5, this.center.y + this.r);
        context.closePath();
        context.fillStyle = '#FF4444';
        context.fill();
    }
}

// 重物类
export class Weight extends DropObject {
    hasCollided: boolean;

    constructor(x: number, y: number) {
        super(x, y, DropObjectType.Weight, 30);
        this.hasCollided = false;
        this.maxLifetime = 60; // 1秒后消失（假设60fps）
    }

    onCollision(piece: Piece): void {
        if (this.hasCollided) return;

        this.hasCollided = true;

        // 数字球数值减半
        piece.n = Math.floor(piece.n / 2);
        if (piece.n < 2) {
            // 如果数值小于2，销毁数字球
            constraints = constraints.filter(c => c.parent != piece);
            vertices = vertices.filter(p => p.parent != piece);
            const index = bodies.indexOf(piece);
            if (index > -1) {
                bodies.splice(index, 1);
            }
            --count[piece.n * 2];
            aa.play('die');
        } else {
            // 更新数字球的半径和字体
            piece.r = 40 + 4 * (Math.log2(piece.n) - 1);
            piece.font = `bold ${0.1 * piece.r + 28}px 'Segoe UI','Helvetica Neue',sans-serif`;
            aa.play('bip');
        }

        // 产生冲击波
        this.createShockwave(piece.center, 100);
    }

    applyEffect(): void {
        // 重物没有持续效果
    }

    // 创建冲击波
    createShockwave(center: Vec2, radius: number): void {
        for (let i = 3; i < bodies.length; ++i) {
            const b = bodies[i] as Piece;
            if (b instanceof DropObject) continue;

            const distance = center.distance(b.center);
            if (distance < radius) {
                // 计算推力方向和大小
                const dx = b.center.x - center.x;
                const dy = b.center.y - center.y;
                const force = (1 - distance / radius) * 10;
                const angle = Math.atan2(dy, dx);

                // 应用推力
                for (let p of b.positions) {
                    p.x += Math.cos(angle) * force;
                    p.y += Math.sin(angle) * force;
                }
            }
        }
    }

    paint(context: CanvasRenderingContext2D): void {
        if (!this.active) return;

        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#808080';
        context.fill();
        context.strokeStyle = '#404040';
        context.lineWidth = 3;
        context.stroke();

        // 绘制重物的纹理
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r * 0.7, 0, 2 * Math.PI);
        context.strokeStyle = '#606060';
        context.lineWidth = 2;
        context.stroke();
    }
}

// 炸弹类
export class Bomb extends DropObject {
    hasExploded: boolean;

    constructor(x: number, y: number) {
        super(x, y, DropObjectType.Bomb, 25);
        this.hasExploded = false;
    }

    onCollision(piece: Piece): void {
        if (this.hasExploded) return;

        this.explode();
    }

    applyEffect(): void {
        // 检查是否接触地面
        if (this.center.y >= cheight - this.r && !this.hasExploded) {
            this.explode();
        }
    }

    // 爆炸
    explode(): void {
        this.hasExploded = true;

        // 播放音效
        aa.play('die');

        // 清除周围的数字球
        const explosionRadius = 100; // 2倍数字球尺寸（假设数字球半径为50）
        for (let i = bodies.length - 1; i >= 3; --i) {
            const b = bodies[i] as Piece;
            const distance = this.center.distance(b.center);
            if (distance < explosionRadius) {
                constraints = constraints.filter(c => c.parent != b);
                vertices = vertices.filter(p => p.parent != b);
                bodies.splice(i, 1);
                --count[b.n];
            }
        }

        // 产生强力冲击波
        this.createShockwave(this.center, explosionRadius * 2);

        // 销毁炸弹
        this.destroy();
    }

    // 创建冲击波
    createShockwave(center: Vec2, radius: number): void {
        for (let i = 3; i < bodies.length; ++i) {
            const b = bodies[i] as Piece;
            if (b instanceof DropObject) continue;

            const distance = center.distance(b.center);
            if (distance < radius) {
                // 计算推力方向和大小
                const dx = b.center.x - center.x;
                const dy = b.center.y - center.y;
                const force = (1 - distance / radius) * 20;
                const angle = Math.atan2(dy, dx);

                // 应用推力
                for (let p of b.positions) {
                    p.x += Math.cos(angle) * force;
                    p.y += Math.sin(angle) * force;
                }
            }
        }
    }

    paint(context: CanvasRenderingContext2D): void {
        if (!this.active) return;

        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#FF4444';
        context.fill();
        context.strokeStyle = '#8B0000';
        context.lineWidth = 3;
        context.stroke();

        // 绘制炸弹的引信
        context.beginPath();
        context.moveTo(this.center.x, this.center.y - this.r);
        context.lineTo(this.center.x - 5, this.center.y - this.r - 10);
        context.strokeStyle = '#FF8800';
        context.lineWidth = 2;
        context.stroke();

        // 绘制引信的火花
        if (Math.random() > 0.5) {
            context.beginPath();
            context.arc(this.center.x - 5, this.center.y - this.r - 10, 3, 0, 2 * Math.PI);
            context.fillStyle = '#FFFF00';
            context.fill();
        }
    }
}

// 磁铁类
export class Magnet extends DropObject {
    magneticFieldRadius: number;

    constructor(x: number, y: number) {
        super(x, y, DropObjectType.Magnet, 25);
        this.magneticFieldRadius = 150;
        this.maxLifetime = 600; // 10秒后消失（假设60fps）
    }

    onCollision(piece: Piece): void {
        // 磁铁吸附在数字球上
        this.center.setTo(piece.center);
    }

    applyEffect(): void {
        // 吸引附近的数字球
        for (let i = 3; i < bodies.length; ++i) {
            const b = bodies[i] as Piece;
            if (b instanceof DropObject) continue;

            const distance = this.center.distance(b.center);
            if (distance < this.magneticFieldRadius && distance > 0) {
                // 计算吸引力方向和大小
                const dx = this.center.x - b.center.x;
                const dy = this.center.y - b.center.y;
                const force = (1 - distance / this.magneticFieldRadius) * 0.5;
                const angle = Math.atan2(dy, dx);

                // 应用吸引力
                for (let p of b.positions) {
                    p.x += Math.cos(angle) * force;
                    p.y += Math.sin(angle) * force;
                }
            }
        }
    }

    paint(context: CanvasRenderingContext2D): void {
        if (!this.active) return;

        // 绘制磁场范围（半透明圆圈）
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.magneticFieldRadius, 0, 2 * Math.PI);
        context.fillStyle = 'rgba(0, 255, 255, 0.1)';
        context.fill();
        context.strokeStyle = 'rgba(0, 255, 255, 0.3)';
        context.lineWidth = 2;
        context.stroke();

        // 绘制磁铁
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#00FFFF';
        context.fill();
        context.strokeStyle = '#0080FF';
        context.lineWidth = 3;
        context.stroke();

        // 绘制磁铁的南北极
        context.beginPath();
        context.arc(this.center.x - this.r * 0.3, this.center.y, this.r * 0.4, 0, 2 * Math.PI);
        context.fillStyle = '#FF0000';
        context.fill();

        context.beginPath();
        context.arc(this.center.x + this.r * 0.3, this.center.y, this.r * 0.4, 0, 2 * Math.PI);
        context.fillStyle = '#0000FF';
        context.fill();
    }
}

// 冰块类
export class Ice extends DropObject {
    hasFrozen: boolean;

    constructor(x: number, y: number) {
        super(x, y, DropObjectType.Ice, 25);
        this.hasFrozen = false;
    }

    onCollision(piece: Piece): void {
        if (this.hasFrozen) return;

        this.hasFrozen = true;

        // 冻结数字球
        this.freezePiece(piece);

        // 播放音效
        aa.play('bip');

        // 销毁冰块
        this.destroy();
    }

    applyEffect(): void {
        // 冰块没有持续效果
    }

    // 冻结数字球
    freezePiece(piece: Piece): void {
        // 为数字球添加冻结属性
        (piece as any).frozen = true;
        (piece as any).freezeTime = 300; // 5秒后解冻（假设60fps）

        // 保存原始颜色
        (piece as any).originalColor = FILL_COLOR[piece.n];

        // 更改数字球颜色为冰蓝色
        FILL_COLOR[piece.n] = '#87CEEB';

        // 冻结数字球，使其无法移动
        for (let p of piece.vertices) {
            (p as any).frozen = true;
        }
    }

    paint(context: CanvasRenderingContext2D): void {
        if (!this.active) return;

        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#87CEEB';
        context.fill();
        context.strokeStyle = '#4682B4';
        context.lineWidth = 3;
        context.stroke();

        // 绘制冰块的纹理
        context.beginPath();
        context.moveTo(this.center.x - this.r * 0.5, this.center.y - this.r * 0.5);
        context.lineTo(this.center.x + this.r * 0.5, this.center.y + this.r * 0.5);
        context.moveTo(this.center.x + this.r * 0.5, this.center.y - this.r * 0.5);
        context.lineTo(this.center.x - this.r * 0.5, this.center.y + this.r * 0.5);
        context.strokeStyle = '#B0C4DE';
        context.lineWidth = 2;
        context.stroke();
    }
}

// 火焰类
export class Fire extends DropObject {
    hasIgnited: boolean;

    constructor(x: number, y: number) {
        super(x, y, DropObjectType.Fire, 25);
        this.hasIgnited = false;
    }

    onCollision(piece: Piece): void {
        if (this.hasIgnited) return;

        this.hasIgnited = true;

        // 点燃数字球
        this.ignitePiece(piece);

        // 播放音效
        aa.play('bip');

        // 销毁火焰
        this.destroy();
    }

    applyEffect(): void {
        // 火焰没有持续效果
    }

    // 点燃数字球
    ignitePiece(piece: Piece): void {
        // 为数字球添加燃烧属性
        (piece as any).burning = true;
        (piece as any).burnTime = 180; // 3秒后爆炸（假设60fps）
        (piece as any).burnDamage = 1; // 每秒减少1点生命值

        // 保存原始颜色
        (piece as any).originalColor = FILL_COLOR[piece.n];

        // 更改数字球颜色为火焰色
        FILL_COLOR[piece.n] = '#FF6F00';
    }

    paint(context: CanvasRenderingContext2D): void {
        if (!this.active) return;

        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#FF6F00';
        context.fill();
        context.strokeStyle = '#E65100';
        context.lineWidth = 3;
        context.stroke();

        // 绘制火焰的纹理
        context.beginPath();
        context.moveTo(this.center.x, this.center.y - this.r);
        context.lineTo(this.center.x - 8, this.center.y - 3);
        context.lineTo(this.center.x - 5, this.center.y + this.r * 0.7);
        context.lineTo(this.center.x + 5, this.center.y + this.r * 0.7);
        context.lineTo(this.center.x + 8, this.center.y - 3);
        context.closePath();
        context.fillStyle = '#FFA726';
        context.fill();
    }
}

// 护盾类
export class Shield extends DropObject {
    hasProtected: boolean;

    constructor(x: number, y: number) {
        super(x, y, DropObjectType.Shield, 25);
        this.hasProtected = false;
    }

    onCollision(piece: Piece): void {
        if (this.hasProtected) return;

        this.hasProtected = true;

        // 为数字球添加护盾
        this.addShield(piece);

        // 播放音效
        aa.play('bip');

        // 销毁护盾
        this.destroy();
    }

    applyEffect(): void {
        // 护盾没有持续效果
    }

    // 为数字球添加护盾
    addShield(piece: Piece): void {
        // 为数字球添加护盾属性
        (piece as any).shielded = true;
        (piece as any).shieldTime = 240; // 4秒后消失（假设60fps）
        (piece as any).shieldStrength = 1; // 可以承受1次伤害

        // 保存原始颜色
        (piece as any).originalColor = FILL_COLOR[piece.n];

        // 更改数字球颜色为护盾色
        FILL_COLOR[piece.n] = '#9C27B0';
    }

    paint(context: CanvasRenderingContext2D): void {
        if (!this.active) return;

        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#9C27B0';
        context.fill();
        context.strokeStyle = '#6A1B9A';
        context.lineWidth = 3;
        context.stroke();

        // 绘制护盾的纹理
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r * 0.6, 0, 2 * Math.PI);
        context.strokeStyle = '#BA68C8';
        context.lineWidth = 2;
        context.stroke();

        context.beginPath();
        context.moveTo(this.center.x - this.r * 0.8, this.center.y);
        context.lineTo(this.center.x + this.r * 0.8, this.center.y);
        context.moveTo(this.center.x, this.center.y - this.r * 0.8);
        context.lineTo(this.center.x, this.center.y + this.r * 0.8);
        context.strokeStyle = '#BA68C8';
        context.lineWidth = 2;
        context.stroke();
    }
}

// 翻倍类
export class Double extends DropObject {
    hasDoubled: boolean;

    constructor(x: number, y: number) {
        super(x, y, DropObjectType.Double, 25);
        this.hasDoubled = false;
    }

    onCollision(piece: Piece): void {
        if (this.hasDoubled) return;

        this.hasDoubled = true;

        // 使数字球翻倍
        this.doublePiece(piece);

        // 播放音效
        aa.play('bip');

        // 销毁翻倍道具
        this.destroy();
    }

    applyEffect(): void {
        // 翻倍道具没有持续效果
    }

    // 使数字球翻倍
    doublePiece(piece: Piece): void {
        const newN = piece.n * 2;

        // 创建新的数字球
        const newPiece = new Piece(piece.center.x, piece.center.y, newN);

        // 移除旧的数字球
        constraints = constraints.filter(c => c.parent != piece);
        vertices = vertices.filter(p => p.parent != piece);
        const index = bodies.indexOf(piece);
        if (index > -1) {
            bodies.splice(index, 1);
        }
        --count[piece.n];

        // 检查是否达到2048
        if (newN === 2048) {
            gameover();
        }
    }

    paint(context: CanvasRenderingContext2D): void {
        if (!this.active) return;

        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#388E3C';
        context.fill();
        context.strokeStyle = '#2E7D32';
        context.lineWidth = 3;
        context.stroke();

        // 绘制翻倍的纹理
        context.beginPath();
        context.moveTo(this.center.x - this.r * 0.5, this.center.y - this.r * 0.3);
        context.lineTo(this.center.x - this.r * 0.2, this.center.y - this.r * 0.3);
        context.lineTo(this.center.x - this.r * 0.2, this.center.y - this.r * 0.6);
        context.lineTo(this.center.x + this.r * 0.2, this.center.y - this.r * 0.6);
        context.lineTo(this.center.x + this.r * 0.2, this.center.y - this.r * 0.3);
        context.lineTo(this.center.x + this.r * 0.5, this.center.y - this.r * 0.3);
        context.lineTo(this.center.x + this.r * 0.5, this.center.y + this.r * 0.3);
        context.lineTo(this.center.x + this.r * 0.2, this.center.y + this.r * 0.3);
        context.lineTo(this.center.x + this.r * 0.2, this.center.y + this.r * 0.6);
        context.lineTo(this.center.x - this.r * 0.2, this.center.y + this.r * 0.6);
        context.lineTo(this.center.x - this.r * 0.2, this.center.y + this.r * 0.3);
        context.lineTo(this.center.x - this.r * 0.5, this.center.y + this.r * 0.3);
        context.closePath();
        context.fillStyle = '#66BB6A';
        context.fill();
    }
}

// 传送类
export class Teleport extends DropObject {
    hasTeleported: boolean;

    constructor(x: number, y: number) {
        super(x, y, DropObjectType.Teleport, 25);
        this.hasTeleported = false;
    }

    onCollision(piece: Piece): void {
        if (this.hasTeleported) return;

        this.hasTeleported = true;

        // 传送数字球
        this.teleportPiece(piece);

        // 播放音效
        aa.play('bip');

        // 销毁传送道具
        this.destroy();
    }

    applyEffect(): void {
        // 传送道具没有持续效果
    }

    // 传送数字球
    teleportPiece(piece: Piece): void {
        // 随机选择一个新位置
        const minX = 50;
        const maxX = cwidth - 50;
        const minY = 50;
        const maxY = cheight - 50;
        const newX = minX + Math.random() * (maxX - minX);
        const newY = minY + Math.random() * (maxY - minY);

        // 移动数字球
        const dx = newX - piece.center.x;
        const dy = newY - piece.center.y;

        for (let p of piece.vertices) {
            p.position.x += dx;
            p.position.y += dy;
        }
    }

    paint(context: CanvasRenderingContext2D): void {
        if (!this.active) return;

        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#00BCD4';
        context.fill();
        context.strokeStyle = '#0097A7';
        context.lineWidth = 3;
        context.stroke();

        // 绘制传送的纹理
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r * 0.7, 0, 2 * Math.PI);
        context.strokeStyle = '#4DD0E1';
        context.lineWidth = 2;
        context.stroke();

        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r * 0.4, 0, 2 * Math.PI);
        context.fillStyle = '#80DEEA';
        context.fill();
    }
}

// 掉落物体管理器
export class DropObjectManager {
    static instance: DropObjectManager;
    dropObjects: DropObject[];
    dropEnabled: boolean;
    dropFrequency: number;
    lastDropTime: number;

    constructor() {
        this.dropObjects = [];
        this.dropEnabled = true;
        this.dropFrequency = 5; // 默认5%
        this.lastDropTime = 0;
    }

    static getInstance(): DropObjectManager {
        if (!DropObjectManager.instance) {
            DropObjectManager.instance = new DropObjectManager();
        }
        return DropObjectManager.instance;
    }

    // 更新所有掉落物体
    update(): void {
        // 更新现有掉落物体
        for (let i = this.dropObjects.length - 1; i >= 0; --i) {
            const dropObject = this.dropObjects[i];
            dropObject.update();
            if (!dropObject.active) {
                this.dropObjects.splice(i, 1);
            }
        }

        // 检查是否需要生成新的掉落物体
        this.checkDrop();

        // 检查数字球的冻结状态
        this.checkFrozenPieces();
    }

    // 检查是否需要生成新的掉落物体
    checkDrop(): void {
        if (!this.dropEnabled) return;

        // 限制同时存在的掉落物体数量
        if (this.dropObjects.length >= 2) return;

        // 随机生成掉落物体
        const random = Math.random() * 100;
        if (random < this.dropFrequency) {
            this.spawnDropObject();
        }
    }

    // 生成掉落物体
    spawnDropObject(): void {
        const x = Math.random() * (cwidth - 100) + 50;
        const y = -50;

        // 根据游戏进度调整掉落物体类型的概率
        const gameProgress = this.calculateGameProgress();
        let randomType: DropObjectType;

        // 基础类型（高概率）
        const basicTypes = [DropObjectType.Needle, DropObjectType.Weight, DropObjectType.Ice];
        // 高级类型（中概率）
        const advancedTypes = [DropObjectType.Bomb, DropObjectType.Magnet];
        // 稀有类型（低概率）
        const rareTypes = [DropObjectType.Fire, DropObjectType.Shield, DropObjectType.Double, DropObjectType.Teleport];

        const random = Math.random();
        if (random < 0.6) {
            randomType = basicTypes[Math.floor(Math.random() * basicTypes.length)];
        } else if (random < 0.9) {
            randomType = advancedTypes[Math.floor(Math.random() * advancedTypes.length)];
        } else {
            randomType = rareTypes[Math.floor(Math.random() * rareTypes.length)];
        }

        let dropObject: DropObject;
        switch (randomType) {
            case DropObjectType.Needle:
                dropObject = new Needle(x, y);
                break;
            case DropObjectType.Weight:
                dropObject = new Weight(x, y);
                break;
            case DropObjectType.Bomb:
                dropObject = new Bomb(x, y);
                break;
            case DropObjectType.Magnet:
                dropObject = new Magnet(x, y);
                break;
            case DropObjectType.Ice:
                dropObject = new Ice(x, y);
                break;
            case DropObjectType.Fire:
                dropObject = new Fire(x, y);
                break;
            case DropObjectType.Shield:
                dropObject = new Shield(x, y);
                break;
            case DropObjectType.Double:
                dropObject = new Double(x, y);
                break;
            case DropObjectType.Teleport:
                dropObject = new Teleport(x, y);
                break;
            default:
                dropObject = new Needle(x, y);
        }

        this.dropObjects.push(dropObject);
    }

    // 计算游戏进度
    calculateGameProgress(): number {
        let maxNumber = 2;
        let totalPieces = 0;

        for (let body of bodies) {
            if (body instanceof Piece) {
                totalPieces++;
                if (body.n > maxNumber) {
                    maxNumber = body.n;
                }
            }
        }

        // 进度范围 0-1
        return Math.log2(maxNumber) / 11; // 2048是2^11
    }

    // 检查数字球的冻结状态
    checkFrozenPieces(): void {
        for (let i = 3; i < bodies.length; ++i) {
            const b = bodies[i] as Piece;
            if ((b as any).frozen && (b as any).freezeTime > 0) {
                (b as any).freezeTime--;
                if ((b as any).freezeTime <= 0) {
                    // 解冻数字球
                    (b as any).frozen = false;
                    FILL_COLOR[b.n] = (b as any).originalColor;

                    // 恢复数字球的移动能力
                    for (let p of b.vertices) {
                        (p as any).frozen = false;
                    }
                }
            }
        }
    }

    // 绘制所有掉落物体
    paint(context: CanvasRenderingContext2D): void {
        for (let dropObject of this.dropObjects) {
            dropObject.paint(context);
        }
    }

    // 设置掉落物体系统是否启用
    setDropEnabled(enabled: boolean): void {
        this.dropEnabled = enabled;
    }

    // 设置掉落频率
    setDropFrequency(frequency: number): void {
        this.dropFrequency = Math.max(1, Math.min(100, frequency));
    }

    // 清除所有掉落物体
    clear(): void {
        for (let dropObject of this.dropObjects) {
            dropObject.destroy();
        }
        this.dropObjects = [];
    }
}

// 导出管理器实例
export const dropObjectManager = DropObjectManager.getInstance();
