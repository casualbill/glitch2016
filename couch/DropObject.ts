/// <reference path="couch.d.ts" />

// 掉落物体类型枚举
enum DropObjectType {
    Needle,
    Weight,
    Bomb,
    Magnet,
    Ice
}

// 掉落物体基类
abstract class DropObject {
    type: DropObjectType;
    position: Vec2;
    velocity: Vec2;
    radius: number;
    active: boolean;
    spawnTime: number;
    effectTime: number; // 效果持续时间
    isEffectActive: boolean; // 效果是否激活

    constructor(type: DropObjectType, x: number, y: number) {
        this.type = type;
        this.position = new Vec2(x, y);
        this.velocity = new Vec2(0, 0);
        this.radius = 20;
        this.active = true;
        this.spawnTime = Date.now();
        this.effectTime = 0;
        this.isEffectActive = false;
    }

    // 更新物体位置和状态
    update() {
        if (!this.active) return;

        // 应用重力
        this.velocity.y += kGravity * 0.5;
        this.position.add(this.velocity);

        // 检查是否落地
        if (this.position.y + this.radius >= cheight) {
            this.position.y = cheight - this.radius;
            this.velocity.y = 0;
            this.onGroundContact();
        }
    }

    // 绘制物体
    abstract paint(context: CanvasRenderingContext2D): void;

    // 处理与数字球的碰撞
    abstract onCollisionWithPiece(piece: Piece): void;

    // 处理落地
    abstract onGroundContact(): void;

    // 激活效果
    activateEffect() {
        this.isEffectActive = true;
    }

    // 更新效果
    updateEffect() {
        if (!this.isEffectActive) return;

        if (Date.now() - this.spawnTime >= this.effectTime) {
            this.deactivateEffect();
        }
    }

    // 停用效果
    deactivateEffect() {
        this.isEffectActive = false;
        this.active = false;
    }
}

// 针类
class Needle extends DropObject {
    constructor(x: number, y: number) {
        super(DropObjectType.Needle, x, y);
        this.radius = 5;
    }

    paint(context: CanvasRenderingContext2D) {
        if (!this.active) return;

        context.save();
        context.translate(this.position.x, this.position.y);
        context.rotate(Math.atan2(this.velocity.y, this.velocity.x));
        
        // 绘制针的阴影
        context.fillStyle = 'rgba(0, 0, 0, 0.3)';
        context.fillRect(-2, 5, 4, 30);
        
        // 绘制针身
        context.fillStyle = '#c0c0c0';
        context.fillRect(-2, 0, 4, 30);
        
        // 绘制针尖
        context.fillStyle = '#ff0000';
        context.beginPath();
        context.moveTo(0, 30);
        context.lineTo(-5, 20);
        context.lineTo(5, 20);
        context.closePath();
        context.fill();
        
        // 闪烁效果
        if (Math.floor(Date.now() / 100) % 2 === 0) {
            context.strokeStyle = '#ffffff';
            context.lineWidth = 2;
            context.strokeRect(-2, 0, 4, 30);
        }
        
        context.restore();
    }

    onCollisionWithPiece(piece: Piece) {
        if (!this.active) return;

        // 分裂数字球
        const splitCountOptions = [2, 4, 8];
        const splitCount = splitCountOptions[Math.floor(Math.random() * splitCountOptions.length)];
        const newN = piece.n / splitCount;
        
        if (newN < 2) return; // 最小数字为2
        
        // 移除原数字球
        const index = bodies.indexOf(piece);
        if (index > -1) {
            bodies.splice(index, 1);
            constraints = constraints.filter(c => c.parent != piece);
            vertices = vertices.filter(p => p.parent != piece);
            --count[piece.n];
        }
        
        // 创建新的数字球
        const directions = [
            new Vec2(1, 0), new Vec2(-1, 0), new Vec2(0, 1), new Vec2(0, -1),
            new Vec2(1, 1), new Vec2(-1, 1), new Vec2(1, -1), new Vec2(-1, -1)
        ];
        
        // 随机打乱方向
        for (let i = directions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [directions[i], directions[j]] = [directions[j], directions[i]];
        }
        
        for (let i = 0; i < splitCount; i++) {
            const direction = directions[i % directions.length];
            const newX = piece.center.x + direction.x * 20;
            const newY = piece.center.y + direction.y * 20;
            new Piece(newX, newY, newN);
        }
        
        // 播放音效
        aa.play('new');
        
        // 针消失
        this.active = false;
    }

    onGroundContact() {
        this.active = false;
    }
}

// 重物类
class Weight extends DropObject {
    constructor(x: number, y: number) {
        super(DropObjectType.Weight, x, y);
        this.radius = 30;
        this.effectTime = 1000; // 1秒
    }

    paint(context: CanvasRenderingContext2D) {
        if (!this.active) return;

        context.save();
        context.translate(this.position.x, this.position.y);
        
        // 绘制重物的阴影
        context.fillStyle = 'rgba(0, 0, 0, 0.3)';
        context.beginPath();
        context.arc(0, 10, this.radius, 0, Math.PI * 2);
        context.fill();
        
        // 绘制重物
        context.fillStyle = '#808080';
        context.beginPath();
        context.arc(0, 0, this.radius, 0, Math.PI * 2);
        context.fill();
        
        // 绘制重物纹理
        context.fillStyle = '#606060';
        context.beginPath();
        context.arc(0, 0, this.radius * 0.8, 0, Math.PI * 2);
        context.fill();
        
        // 闪烁效果
        if (Math.floor(Date.now() / 150) % 2 === 0) {
            context.strokeStyle = '#a0a0a0';
            context.lineWidth = 3;
            context.stroke();
        }
        
        context.restore();
    }

    onCollisionWithPiece(piece: Piece) {
        if (!this.active) return;

        // 数字球数值减半
        const newN = piece.n / 2;
        if (newN >= 2) {
            piece.n = newN;
            piece.r = 40 + 4 * (Math.log2(newN) - 1);
            piece.font = `bold ${0.1 * piece.r + 28}px 'Segoe UI','Helvetica Neue',sans-serif`;
        }
        
        // 产生冲击波
        const shockwaveRadius = 100;
        for (let other of bodies) {
            if (other instanceof Piece && other !== piece) {
                const distance = other.center.distance(this.position);
                if (distance <= shockwaveRadius) {
                    const direction = new Vec2();
                    direction.setSubtract(other.center, this.position);
                    direction.multiplyScalar((shockwaveRadius - distance) / shockwaveRadius * 5);
                    for (let p of other.vertices) {
                        // 使用位置更新模拟速度效果
                        p.position.add(direction);
                    }
                }
            }
        }
        
        // 播放音效
        aa.play('win');
        
        // 激活效果（停留1秒）
        this.activateEffect();
    }

    onGroundContact() {
        // 激活效果（停留1秒）
        this.activateEffect();
    }

    updateEffect() {
        super.updateEffect();
        if (this.isEffectActive) {
            // 重物落地后不再移动
            this.velocity.set(0, 0);
        }
    }
}

// 炸弹类
class Bomb extends DropObject {
    exploded: boolean;

    constructor(x: number, y: number) {
        super(DropObjectType.Bomb, x, y);
        this.radius = 25;
        this.effectTime = 1000; // 1秒
        this.exploded = false;
    }

    paint(context: CanvasRenderingContext2D) {
        if (!this.active) return;

        if (this.exploded) {
            // 绘制爆炸特效
            const elapsed = Date.now() - this.spawnTime;
            const progress = elapsed / this.effectTime;
            const explosionRadius = 100 * progress;
            
            context.save();
            context.translate(this.position.x, this.position.y);
            
            // 爆炸波纹
            context.strokeStyle = `rgba(255, 165, 0, ${1 - progress})`;
            context.lineWidth = 5;
            context.beginPath();
            context.arc(0, 0, explosionRadius, 0, Math.PI * 2);
            context.stroke();
            
            // 爆炸中心
            context.fillStyle = `rgba(255, 0, 0, ${1 - progress})`;
            context.beginPath();
            context.arc(0, 0, 20 * (1 - progress), 0, Math.PI * 2);
            context.fill();
            
            context.restore();
        } else {
            // 绘制炸弹
            context.save();
            context.translate(this.position.x, this.position.y);
            
            // 绘制炸弹的阴影
            context.fillStyle = 'rgba(0, 0, 0, 0.3)';
            context.beginPath();
            context.arc(0, 5, this.radius, 0, Math.PI * 2);
            context.fill();
            
            // 绘制炸弹主体
            context.fillStyle = '#000000';
            context.beginPath();
            context.arc(0, 0, this.radius, 0, Math.PI * 2);
            context.fill();
            
            // 绘制炸弹条纹
            context.fillStyle = '#ff0000';
            context.fillRect(-this.radius, -5, this.radius * 2, 10);
            
            // 闪烁效果
            if (Math.floor(Date.now() / 100) % 2 === 0) {
                context.strokeStyle = '#ff0000';
                context.lineWidth = 2;
                context.stroke();
            }
            
            context.restore();
        }
    }

    onCollisionWithPiece(piece: Piece) {
        if (this.exploded) return;
        this.explode();
    }

    onGroundContact() {
        if (this.exploded) return;
        this.explode();
    }

    explode() {
        this.exploded = true;
        this.activateEffect();
        
        // 清除周围2倍数字球尺寸范围内的所有数字球
        const baseRadius = 40; // 数字球基础半径
        const explosionRadius = 2 * baseRadius;
        const piecesToRemove: Piece[] = [];
        
        for (let body of bodies) {
            if (body instanceof Piece) {
                const distance = body.center.distance(this.position);
                if (distance <= explosionRadius) {
                    piecesToRemove.push(body);
                }
            }
        }
        
        for (let piece of piecesToRemove) {
            const index = bodies.indexOf(piece);
            if (index > -1) {
                bodies.splice(index, 1);
                constraints = constraints.filter(c => c.parent != piece);
                vertices = vertices.filter(p => p.parent != piece);
                // @ts-ignore - 假设count对象存在且piece.n是有效的键
                if (count[piece.n]) {
                    // @ts-ignore
                    --count[piece.n];
                }
            }
        }
        
        // 产生强力冲击波
        const shockwaveRadius = 4 * baseRadius;
        for (let body of bodies) {
            if (body instanceof Piece) {
                const distance = body.center.distance(this.position);
                if (distance <= shockwaveRadius) {
                    const direction = new Vec2();
                    direction.setSubtract(body.center, this.position);
                    const length = direction.length();
                    if (length > 0) {
                        direction.multiplyScalar(1 / length);
                    }
                    direction.multiplyScalar((shockwaveRadius - distance) / shockwaveRadius * 10);
                    for (let p of body.vertices) {
                        // 使用位置更新模拟速度效果
                        p.position.add(direction);
                    }
                }
            }
        }
        
        // 播放音效
        aa.play('win');
    }

    updateEffect() {
        super.updateEffect();
        if (this.isEffectActive && !this.exploded) {
            this.explode();
        }
    }
}

// 磁铁类
class Magnet extends DropObject {
    constructor(x: number, y: number) {
        super(DropObjectType.Magnet, x, y);
        this.radius = 20;
        this.effectTime = 10000; // 10秒
    }

    paint(context: CanvasRenderingContext2D) {
        if (!this.active) return;

        context.save();
        context.translate(this.position.x, this.position.y);
        
        // 绘制磁力场范围
        if (this.isEffectActive) {
            const elapsed = Date.now() - this.spawnTime;
            const progress = elapsed / this.effectTime;
            const fieldRadius = 150 + Math.sin(progress * Math.PI * 4) * 10;
            
            context.strokeStyle = `rgba(0, 0, 255, ${0.5})`;
            context.lineWidth = 2;
            context.beginPath();
            context.arc(0, 0, fieldRadius, 0, Math.PI * 2);
            context.stroke();
        }
        
        // 绘制磁铁的阴影
        context.fillStyle = 'rgba(0, 0, 0, 0.3)';
        context.beginPath();
        context.arc(0, 5, this.radius, 0, Math.PI * 2);
        context.fill();
        
        // 绘制磁铁
        context.fillStyle = '#0000ff';
        context.beginPath();
        context.arc(0, 0, this.radius, 0, Math.PI * 2);
        context.fill();
        
        // 绘制磁铁两极
        context.fillStyle = '#ffffff';
        context.fillRect(-this.radius * 0.8, -5, this.radius * 0.3, 10);
        context.fillRect(this.radius * 0.5, -5, this.radius * 0.3, 10);
        
        // 闪烁效果
        if (Math.floor(Date.now() / 200) % 2 === 0) {
            context.strokeStyle = '#00ffff';
            context.lineWidth = 2;
            context.stroke();
        }
        
        context.restore();
    }

    onCollisionWithPiece(piece: Piece) {
        if (!this.active) return;
        // 磁铁吸附在数字球上
        this.position.setTo(piece.center);
        this.velocity.set(0, 0);
        this.activateEffect();
    }

    onGroundContact() {
        // 磁铁吸附在地面上
        this.velocity.set(0, 0);
        this.activateEffect();
    }

    updateEffect() {
        super.updateEffect();
        if (this.isEffectActive) {
            // 产生磁力吸引附近数字球
        const magneticRadius = 200;
            
            for (let body of bodies) {
                if (body instanceof Piece) {
                    const distance = body.center.distance(this.position);
                    if (distance <= magneticRadius && distance > 0) {
                        const direction = new Vec2();
                        direction.setSubtract(this.position, body.center);
                        direction.multiplyScalar((magneticRadius - distance) / magneticRadius * 0.5);
                        
                        for (let p of body.vertices) {
                            // 使用位置更新模拟速度效果
                            p.position.add(direction);
                        }
                    }
                }
            }
        }
    }
}

// 冰块类
class Ice extends DropObject {
    frozenPiece: Piece | null;

    constructor(x: number, y: number) {
        super(DropObjectType.Ice, x, y);
        this.radius = 20;
        this.effectTime = 5000; // 5秒
        this.frozenPiece = null;
    }

    paint(context: CanvasRenderingContext2D) {
        if (!this.active) return;

        if (this.isEffectActive && this.frozenPiece) {
            // 绘制冻结效果
            const elapsed = Date.now() - this.spawnTime;
            const progress = elapsed / this.effectTime;
            
            context.save();
            context.translate(this.frozenPiece.center.x, this.frozenPiece.center.y);
            
            // 绘制冰晶包裹
            context.strokeStyle = `rgba(0, 255, 255, ${1 - progress})`;
            context.lineWidth = 3;
            context.beginPath();
            context.arc(0, 0, this.frozenPiece.r + 10, 0, Math.PI * 2);
            context.stroke();
            
            // 绘制冰晶刺
            for (let i = 0; i < 8; i++) {
                const angle = i * Math.PI / 4;
                const length = 20 + Math.sin(progress * Math.PI * 2) * 5;
                const x1 = Math.cos(angle) * (this.frozenPiece.r + 10);
                const y1 = Math.sin(angle) * (this.frozenPiece.r + 10);
                const x2 = Math.cos(angle) * (this.frozenPiece.r + 10 + length);
                const y2 = Math.sin(angle) * (this.frozenPiece.r + 10 + length);
                
                context.beginPath();
                context.moveTo(x1, y1);
                context.lineTo(x2, y2);
                context.stroke();
            }
            
            context.restore();
        } else {
            // 绘制冰块
            context.save();
            context.translate(this.position.x, this.position.y);
            
            // 绘制冰块的阴影
            context.fillStyle = 'rgba(0, 0, 0, 0.3)';
            context.beginPath();
            context.arc(0, 5, this.radius, 0, Math.PI * 2);
            context.fill();
            
            // 绘制冰块
            context.fillStyle = 'rgba(173, 216, 230, 0.8)';
            context.beginPath();
            context.arc(0, 0, this.radius, 0, Math.PI * 2);
            context.fill();
            
            // 绘制冰块纹理
            context.fillStyle = 'rgba(255, 255, 255, 0.5)';
            context.beginPath();
            context.arc(0, 0, this.radius * 0.6, 0, Math.PI * 2);
            context.fill();
            
            // 闪烁效果
            if (Math.floor(Date.now() / 150) % 2 === 0) {
                context.strokeStyle = '#ffffff';
                context.lineWidth = 2;
                context.stroke();
            }
            
            context.restore();
        }
    }

    onCollisionWithPiece(piece: Piece) {
        if (!this.active || this.isEffectActive) return;
        
        // 冻结数字球
        this.frozenPiece = piece;
        this.activateEffect();
        
        // 播放音效
        aa.play('new');
    }

    onGroundContact() {
        this.active = false;
    }

    updateEffect() {
        super.updateEffect();
        if (this.isEffectActive && this.frozenPiece) {
            // 冻结期间数字球无法移动
            (this.frozenPiece as any).frozen = true;
            (this.frozenPiece as any).freezeTime = 5000; // 5秒冻结时间
            
            // 其他数字球碰撞到冻结数字球时会被弹开
            for (let other of bodies) {
                if (other instanceof Piece && other !== this.frozenPiece) {
                    const distance = other.center.distance(this.frozenPiece.center);
                    if (distance < other.r + this.frozenPiece.r) {
                        const direction = new Vec2();
                        direction.setSubtract(other.center, this.frozenPiece.center);
                        const length = direction.length();
                        if (length > 0) {
                            direction.multiplyScalar(5 / length);
                        } else {
                            direction.set(1, 0);
                            direction.multiplyScalar(5);
                        }
                        
                        for (let p of other.vertices) {
                            // 使用位置更新模拟速度效果
                            p.position.add(direction);
                        }
                    }
                }
            }
        }
    }
}

// 掉落物体管理器
class DropObjectManager {
    dropObjects: DropObject[];
    enabled: boolean;
    dropProbability: number;
    maxObjects: number;

    constructor() {
        this.dropObjects = [];
        this.enabled = true;
        this.dropProbability = 0.05; // 5%
        this.maxObjects = 2;
    }

    // 更新所有掉落物体
    update() {
        if (!this.enabled) return;
        
        // 尝试生成新的掉落物体
        if (this.dropObjects.length < this.maxObjects && Math.random() < this.dropProbability) {
            this.spawnRandomDropObject();
        }
        
        // 更新现有掉落物体
        for (let i = this.dropObjects.length - 1; i >= 0; i--) {
            const obj = this.dropObjects[i];
            obj.update();
            obj.updateEffect();
            
            // 检查与数字球的碰撞
            for (let body of bodies) {
                if (body instanceof Piece) {
                    const distance = body.center.distance(obj.position);
                    if (distance <= body.r + obj.radius) {
                        obj.onCollisionWithPiece(body);
                    }
                }
            }
            
            // 移除 inactive 的物体
            if (!obj.active) {
                this.dropObjects.splice(i, 1);
            }
        }
    }

    // 绘制所有掉落物体
    paint(context: CanvasRenderingContext2D) {
        if (!this.enabled) return;
        
        for (let obj of this.dropObjects) {
            obj.paint(context);
        }
    }

    // 生成随机掉落物体
    spawnRandomDropObject() {
        const x = Math.random() * (cwidth - 100) + 50;
        const y = -50;
        
        const types = [DropObjectType.Needle, DropObjectType.Weight, DropObjectType.Bomb, DropObjectType.Magnet, DropObjectType.Ice];
        const type = types[Math.floor(Math.random() * types.length)];
        
        let obj: DropObject;
        switch (type) {
            case DropObjectType.Needle:
                obj = new Needle(x, y);
                break;
            case DropObjectType.Weight:
                obj = new Weight(x, y);
                break;
            case DropObjectType.Bomb:
                obj = new Bomb(x, y);
                break;
            case DropObjectType.Magnet:
                obj = new Magnet(x, y);
                break;
            case DropObjectType.Ice:
                obj = new Ice(x, y);
                break;
        }
        
        this.dropObjects.push(obj);
    }

    // 设置掉落物体系统启用状态
    setEnabled(enabled: boolean) {
        this.enabled = enabled;
    }

    // 设置掉落概率
    setDropProbability(probability: number) {
        this.dropProbability = Math.max(0.01, Math.min(1, probability));
    }
}

// 创建掉落物体管理器实例
const dropObjectManager = new DropObjectManager();
