/// <reference path="couch.d.ts" />

// 掉落物体类型枚举
enum DropObjectType {
    Needle,      // 针
    Weight,      // 重物
    Bomb,        // 炸弹
    Magnet,      // 磁铁
    IceBlock     // 冰块
}

// 掉落物体基类
abstract class DropObject extends Body {
    type: DropObjectType
    spawnTime: number
    lifetime: number
    isActive: boolean
    isExpired: boolean
    hasCollision: boolean

    constructor(type: DropObjectType, x: number, y: number, lifetime: number = -1) {
        super(1)
        this.type = type
        this.spawnTime = Date.now()
        this.lifetime = lifetime
        this.isActive = true
        this.isExpired = false
        this.hasCollision = false
    }

    update() {
        if (this.isExpired) return

        // 检查生命周期
        if (this.lifetime > 0 && Date.now() - this.spawnTime >= this.lifetime) {
            this.expire()
            return
        }

        // 检查是否超出屏幕
        if (this.center.y > cheight + 100) {
            this.expire()
            return
        }
    }

    expire() {
        this.isActive = false
        this.isExpired = true
        // 从游戏世界中移除
        const index = bodies.indexOf(this)
        if (index !== -1) {
            bodies.splice(index, 1)
        }
        vertices = vertices.filter(p => p.parent !== this)
        constraints = constraints.filter(c => c.parent !== this)
    }

    // 处理与数字球的碰撞
    onCollisionWithPiece(piece: Piece) {
        // 子类实现具体逻辑
    }

    // 处理与地面的碰撞
    onCollisionWithGround() {
        // 子类实现具体逻辑
    }

    // 绘制阴影和闪烁效果
    paint(context: CanvasRenderingContext2D) {
        // 绘制阴影
        context.save()
        context.globalAlpha = 0.3
        context.fillStyle = '#000000'
        context.beginPath()
        context.arc(this.center.x, this.center.y + 20, this.halfExtents.x, 0, Math.PI * 2)
        context.fill()
        context.restore()

        // 绘制闪烁效果
        const flash = Math.sin(Date.now() * 0.01) * 0.5 + 0.5
        context.save()
        context.globalAlpha = 0.8 + flash * 0.2
        this.paintObject(context)
        context.restore()
    }

    // 绘制具体物体（子类实现）
    abstract paintObject(context: CanvasRenderingContext2D): void
}

// 针类
class Needle extends DropObject {
    constructor(x: number, y: number) {
        super(DropObjectType.Needle, x, y)
        // 创建针的形状（简单的线段）
        new Point(this, x - 5, y)
        new Point(this, x + 5, y)
        new Constraint(this, this.vertices[0], this.vertices[1], 0.1, true)
    }

    update() {
        super.update()
        // 针应该快速下落
        for (let p of this.vertices) {
            p.position.y += 10
        }
    }

    onCollisionWithPiece(piece: Piece) {
        if (!this.isActive) return

        // 分裂数字球
        this.splitPiece(piece)
        // 播放碰撞音效
        aa.play('bip')
        // 针消失
        this.expire()
    }

    splitPiece(piece: Piece) {
        // 确保数字球不会被分裂成太小的数值
        if (piece.n < 4) return

        // 随机选择分裂数量（2、4）
        const splitCount = Math.pow(2, Math.floor(Math.random() * 2) + 1)
        // 计算每个新数字球的数值
        const newNumber = piece.n / splitCount
        // 计算分裂方向（8个方向）
        const angleStep = Math.PI * 2 / splitCount
        const speed = 5

        // 创建新的数字球
        for (let i = 0; i < splitCount; i++) {
            const angle = i * angleStep + Math.random() * 0.5 - 0.25
            const x = piece.center.x + Math.cos(angle) * speed
            const y = piece.center.y + Math.sin(angle) * speed
            new Piece(x, y, newNumber)
        }

        // 移除原数字球
        piece.expire()
    }

    paintObject(context: CanvasRenderingContext2D) {
        context.beginPath()
        context.moveTo(this.vertices[0].position.x, this.vertices[0].position.y)
        context.lineTo(this.vertices[1].position.x, this.vertices[1].position.y)
        context.strokeStyle = '#FF0000'
        context.lineWidth = 3
        context.stroke()
    }
}

// 重物类
class Weight extends DropObject {
    private hasHit: boolean
    private hitTime: number

    constructor(x: number, y: number) {
        super(DropObjectType.Weight, x, y, 1000) // 1秒后消失
        this.hasHit = false
        this.hitTime = 0
        // 创建重物的形状（圆形）
        const nPoints = 8
        const radius = 20
        const angleStep = Math.PI * 2 / nPoints
        for (let i = 0; i < nPoints; i++) {
            const angle = i * angleStep
            new Point(this, x + radius * Math.cos(angle), y + radius * Math.sin(angle))
        }
        // 添加约束以保持形状
        for (let i = 0; i < nPoints; i++) {
            for (let j = i + 1; j < nPoints; j++) {
                new Constraint(this, this.vertices[i], this.vertices[j], 0.01, j === i + 1 || (i === 0 && j === nPoints - 1))
            }
        }
    }

    update() {
        super.update()
        // 重物受重力影响下落
        for (let p of this.vertices) {
            p.position.y += kGravity * 2
        }

        // 如果已经撞击，停止移动
        if (this.hasHit) {
            for (let p of this.vertices) {
                p.position.y = this.center.y
            }
        }
    }

    onCollisionWithPiece(piece: Piece) {
        if (!this.isActive || this.hasHit) return

        this.hasHit = true
        this.hitTime = Date.now()

        // 确保数字球不会被减半成太小的数值
        if (piece.n >= 4) {
            piece.n = Math.floor(piece.n / 2)
        }
        // 播放碰撞音效
        aa.play('die')
        // 产生冲击波
        this.createShockwave(piece.center, 5)
    }

    onCollisionWithGround() {
        if (!this.isActive || this.hasHit) return

        this.hasHit = true
        this.hitTime = Date.now()
        // 播放碰撞音效
        aa.play('die')
    }

    createShockwave(center: Vec2, strength: number) {
        // 推动周围的数字球
        for (let body of bodies) {
            if (body instanceof Piece) {
                const distance = center.distance(body.center)
                if (distance < 100) {
                    const force = strength * (1 - distance / 100)
                    const direction = new Vec2()
                    direction.setSubtract(body.center, center)
                    direction.multiplyScalar(force)
                    for (let p of body.vertices) {
                        p.position.add(direction)
                    }
                }
            }
        }
    }

    paintObject(context: CanvasRenderingContext2D) {
        context.beginPath()
        context.arc(this.center.x, this.center.y, 20, 0, Math.PI * 2)
        context.fillStyle = '#888888'
        context.fill()
        context.strokeStyle = '#000000'
        context.lineWidth = 2
        context.stroke()
    }
}

// 炸弹类
class Bomb extends DropObject {
    private hasExploded: boolean

    constructor(x: number, y: number) {
        super(DropObjectType.Bomb, x, y)
        this.hasExploded = false
        // 创建炸弹的形状（圆形）
        const nPoints = 8
        const radius = 15
        const angleStep = Math.PI * 2 / nPoints
        for (let i = 0; i < nPoints; i++) {
            const angle = i * angleStep
            new Point(this, x + radius * Math.cos(angle), y + radius * Math.sin(angle))
        }
        // 添加约束以保持形状
        for (let i = 0; i < nPoints; i++) {
            for (let j = i + 1; j < nPoints; j++) {
                new Constraint(this, this.vertices[i], this.vertices[j], 0.01, j === i + 1 || (i === 0 && j === nPoints - 1))
            }
        }
    }

    update() {
        super.update()
        // 炸弹受重力影响下落
        for (let p of this.vertices) {
            p.position.y += kGravity
        }

        // 爆炸后显示特效
        if (this.hasExploded) {
            this.lifetime = 1000 // 爆炸特效持续1秒
        }
    }

    onCollisionWithPiece(piece: Piece) {
        if (!this.isActive || this.hasExploded) return

        this.explode()
    }

    onCollisionWithGround() {
        if (!this.isActive || this.hasExploded) return

        this.explode()
    }

    explode() {
        this.hasExploded = true
        this.isActive = false
        // 播放爆炸音效
        aa.play('win')
        // 清除周围的数字球
        this.clearPieces()
        // 产生强力冲击波
        this.createShockwave(this.center, 10)
    }

    clearPieces() {
        // 清除周围2倍数字球尺寸范围内的所有数字球
        const radius = 2 * 40 // 假设数字球基础半径为40
        const piecesToRemove: Piece[] = []

        for (let body of bodies) {
            if (body instanceof Piece) {
                const distance = this.center.distance(body.center)
                if (distance < radius) {
                    piecesToRemove.push(body)
                }
            }
        }

        for (let piece of piecesToRemove) {
            piece.expire()
        }
    }

    createShockwave(center: Vec2, strength: number) {
        // 推动周围的数字球
        for (let body of bodies) {
            if (body instanceof Piece) {
                const distance = center.distance(body.center)
                if (distance < 200) {
                    const force = strength * (1 - distance / 200)
                    const direction = new Vec2()
                    direction.setSubtract(body.center, center)
                    direction.multiplyScalar(force)
                    for (let p of body.vertices) {
                        p.position.add(direction)
                    }
                }
            }
        }
    }

    paintObject(context: CanvasRenderingContext2D) {
        if (this.hasExploded) {
            // 绘制爆炸特效
            const timeSinceExplosion = Date.now() - this.spawnTime
            const progress = timeSinceExplosion / 1000
            const radius = 20 + progress * 100
            const alpha = 1 - progress

            context.save()
            context.globalAlpha = alpha
            context.beginPath()
            context.arc(this.center.x, this.center.y, radius, 0, Math.PI * 2)
            context.fillStyle = `rgba(255, ${Math.floor(255 * (1 - progress))}, 0, ${alpha})`
            context.fill()
            context.restore()
        } else {
            // 绘制炸弹
            context.beginPath()
            context.arc(this.center.x, this.center.y, 15, 0, Math.PI * 2)
            context.fillStyle = '#FF0000'
            context.fill()
            context.strokeStyle = '#000000'
            context.lineWidth = 2
            context.stroke()
        }
    }
}

// 磁铁类
class Magnet extends DropObject {
    private attractionRadius: number

    constructor(x: number, y: number) {
        super(DropObjectType.Magnet, x, y, 10000) // 10秒后消失
        this.attractionRadius = 150
        // 创建磁铁的形状（圆形）
        const nPoints = 8
        const radius = 15
        const angleStep = Math.PI * 2 / nPoints
        for (let i = 0; i < nPoints; i++) {
            const angle = i * angleStep
            new Point(this, x + radius * Math.cos(angle), y + radius * Math.sin(angle))
        }
        // 添加约束以保持形状
        for (let i = 0; i < nPoints; i++) {
            for (let j = i + 1; j < nPoints; j++) {
                new Constraint(this, this.vertices[i], this.vertices[j], 0.01, j === i + 1 || (i === 0 && j === nPoints - 1))
            }
        }
    }

    update() {
        super.update()
        // 磁铁吸附在场景中，不移动
        for (let p of this.vertices) {
            p.position.set(this.center.x, this.center.y)
        }

        // 吸引附近的数字球
        this.attractPieces()
    }

    attractPieces() {
        // 吸引附近的数字球向磁铁中心聚集
        for (let body of bodies) {
            if (body instanceof Piece) {
                const distance = this.center.distance(body.center)
                if (distance < this.attractionRadius) {
                    const force = 0.5 * (1 - distance / this.attractionRadius)
                    const direction = new Vec2()
                    direction.setSubtract(this.center, body.center)
                    direction.multiplyScalar(force)
                    for (let p of body.vertices) {
                        p.position.add(direction)
                    }
                }
            }
        }
    }

    paintObject(context: CanvasRenderingContext2D) {
        // 绘制磁力场范围
        context.save()
        context.globalAlpha = 0.2
        context.beginPath()
        context.arc(this.center.x, this.center.y, this.attractionRadius, 0, Math.PI * 2)
        context.fillStyle = '#00FFFF'
        context.fill()
        context.restore()

        // 绘制磁铁
        context.beginPath()
        context.arc(this.center.x, this.center.y, 15, 0, Math.PI * 2)
        context.fillStyle = '#00FFFF'
        context.fill()
        context.strokeStyle = '#000000'
        context.lineWidth = 2
        context.stroke()
    }
}

// 冰块类
class IceBlock extends DropObject {
    constructor(x: number, y: number) {
        super(DropObjectType.IceBlock, x, y)
        // 创建冰块的形状（正方形）
        const size = 20
        new Point(this, x - size / 2, y - size / 2)
        new Point(this, x + size / 2, y - size / 2)
        new Point(this, x + size / 2, y + size / 2)
        new Point(this, x - size / 2, y + size / 2)
        // 添加约束以保持形状
        new Constraint(this, this.vertices[0], this.vertices[1], 0.1, true)
        new Constraint(this, this.vertices[1], this.vertices[2], 0.1, true)
        new Constraint(this, this.vertices[2], this.vertices[3], 0.1, true)
        new Constraint(this, this.vertices[3], this.vertices[0], 0.1, true)
        new Constraint(this, this.vertices[0], this.vertices[2], 0.1)
        new Constraint(this, this.vertices[1], this.vertices[3], 0.1)
    }

    update() {
        super.update()
        // 冰块受重力影响下落
        for (let p of this.vertices) {
            p.position.y += kGravity
        }
    }

    onCollisionWithPiece(piece: Piece) {
        if (!this.isActive) return

        // 冻结数字球
        this.freezePiece(piece)
        // 播放碰撞音效
        aa.play('bip')
        // 冰块消失
        this.expire()
    }

    freezePiece(piece: Piece) {
        // 标记数字球为冻结状态
        ;(piece as any).isFrozen = true
        ;(piece as any).freezeTime = Date.now()
        ;(piece as any).freezeDuration = 5000 // 5秒
    }

    paintObject(context: CanvasRenderingContext2D) {
        context.beginPath()
        context.moveTo(this.vertices[0].position.x, this.vertices[0].position.y)
        context.lineTo(this.vertices[1].position.x, this.vertices[1].position.y)
        context.lineTo(this.vertices[2].position.x, this.vertices[2].position.y)
        context.lineTo(this.vertices[3].position.x, this.vertices[3].position.y)
        context.closePath()
        context.fillStyle = '#00FFFF'
        context.fill()
        context.strokeStyle = '#0000FF'
        context.lineWidth = 2
        context.stroke()
    }
}

// 掉落物体管理器
class DropObjectManager {
    private dropObjects: DropObject[]
    private spawnProbability: number
    private maxActiveObjects: number
    private isEnabled: boolean

    constructor() {
        this.dropObjects = []
        this.spawnProbability = 0.01 // 1%的概率
        this.maxActiveObjects = 1
        this.isEnabled = true
    }

    update() {
        if (!this.isEnabled) return

        // 更新所有掉落物体
        for (let obj of this.dropObjects) {
            obj.update()
        }

        // 移除过期的物体
        this.dropObjects = this.dropObjects.filter(obj => !obj.isExpired)

        // 尝试生成新的掉落物体
        this.trySpawnDropObject()
    }

    trySpawnDropObject() {
        // 检查是否达到最大同时存在数量
        if (this.dropObjects.length >= this.maxActiveObjects) return

        // 检查随机概率
        if (Math.random() > this.spawnProbability) return

        // 随机选择掉落物体类型
        const types = [DropObjectType.Needle, DropObjectType.Weight, DropObjectType.Bomb, DropObjectType.Magnet, DropObjectType.IceBlock]
        const randomType = types[Math.floor(Math.random() * types.length)]

        // 随机选择生成位置
        const x = Math.random() * cwidth
        const y = -50

        // 创建掉落物体
        let dropObject: DropObject
        switch (randomType) {
            case DropObjectType.Needle:
                dropObject = new Needle(x, y)
                break
            case DropObjectType.Weight:
                dropObject = new Weight(x, y)
                break
            case DropObjectType.Bomb:
                dropObject = new Bomb(x, y)
                break
            case DropObjectType.Magnet:
                dropObject = new Magnet(x, y)
                break
            case DropObjectType.IceBlock:
                dropObject = new IceBlock(x, y)
                break
            default:
                return
        }

        // 添加到游戏世界
        this.dropObjects.push(dropObject)
        bodies.push(dropObject)
    }

    // 处理碰撞
    handleCollisions() {
        if (!this.isEnabled) return

        for (let obj of this.dropObjects) {
            if (!obj.isActive) continue

            // 检查与数字球的碰撞
            for (let body of bodies) {
                if (body instanceof Piece && sat(obj, body)) {
                    obj.onCollisionWithPiece(body)
                    resolve()
                }
            }

            // 检查与地面的碰撞
            if (obj.center.y >= cheight - 50) {
                obj.onCollisionWithGround()
            }
        }
    }

    // 绘制所有掉落物体
    paint(context: CanvasRenderingContext2D) {
        if (!this.isEnabled) return

        for (let obj of this.dropObjects) {
            obj.paint(context)
        }
    }

    // 设置是否启用掉落物体系统
    setEnabled(enabled: boolean) {
        this.isEnabled = enabled
        if (!enabled) {
            // 清除所有掉落物体
            for (let obj of this.dropObjects) {
                obj.expire()
            }
            this.dropObjects = []
        }
    }

    // 设置掉落频率
    setSpawnProbability(probability: number) {
        this.spawnProbability = Math.max(0, Math.min(1, probability))
    }

    // 获取当前设置
    getSettings() {
        return {
            enabled: this.isEnabled,
            spawnProbability: this.spawnProbability
        }
    }
}

// 全局掉落物体管理器
const dropObjectManager = new DropObjectManager