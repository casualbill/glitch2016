/// <reference path="couch.d.ts" />

// 动物类型枚举
enum AnimalType {
    Cat,
    Dog,
    Bird
}

// 动物状态枚举
enum AnimalState {
    Idle,
    Walking,
    Jumping,
    Flying,
    Leaving
}

// 动物类
class Animal extends Body {
    type: AnimalType
    state: AnimalState
    direction: Vec2
    speed: number
    jumpForce: number
    isGrounded: boolean
    lifeTime: number
    maxLifeTime: number
    animationFrame: number
    animationSpeed: number
    target: Piece | null
    isLeaving: boolean
    leaveDirection: Vec2

    constructor(type: AnimalType, x: number, y: number) {
        super(getAnimalMass(type))
        this.type = type
        this.state = AnimalState.Walking
        this.direction = new Vec2(Math.random() > 0.5 ? 1 : -1, 0)
        this.speed = getAnimalSpeed(type)
        this.jumpForce = getAnimalJumpForce(type)
        this.isGrounded = false
        this.maxLifeTime = getAnimalMaxLifeTime(type)
        this.lifeTime = this.maxLifeTime
        this.animationFrame = 0
        this.animationSpeed = 0.2
        this.target = null
        this.isLeaving = false
        this.leaveDirection = new Vec2(0, 0)

        // 创建动物的碰撞体积（简单的矩形）
        const size = getAnimalSize(type)
        new Point(this, x - size, y - size)
        new Point(this, x + size, y - size)
        new Point(this, x + size, y + size)
        new Point(this, x - size, y + size)

        // 添加边界约束
        new Constraint(this, this.vertices[0], this.vertices[1], 0.1, true)
        new Constraint(this, this.vertices[1], this.vertices[2], 0.1, true)
        new Constraint(this, this.vertices[2], this.vertices[3], 0.1, true)
        new Constraint(this, this.vertices[3], this.vertices[0], 0.1, true)

        // 添加对角线约束以保持形状
        new Constraint(this, this.vertices[0], this.vertices[2], 0.1)
        new Constraint(this, this.vertices[1], this.vertices[3], 0.1)

        bodies.push(this)
    }

    update() {
        if (this.isLeaving) {
            this.moveLeaving()
            return
        }

        // 更新生命周期
        this.lifeTime -= 1/60 // 按秒计算
        if (this.lifeTime <= 0) {
            this.startLeaving()
            return
        }

        // 更新动画
        this.animationFrame += this.animationSpeed
        if (this.animationFrame >= 4) this.animationFrame = 0

        // 寻找目标（游戏方块）
        this.findTarget()

        // 根据状态更新行为
        switch (this.state) {
            case AnimalState.Walking:
                this.walk()
                break
            case AnimalState.Jumping:
                this.jump()
                break
            case AnimalState.Flying:
                this.fly()
                break
        }

        // 检查边界碰撞
        this.checkBoundaries()
    }

    findTarget() {
        // 寻找最近的游戏方块
        let minDistance = 99999
        let closestPiece: Piece | null = null

        for (let body of bodies) {
            if (body instanceof Piece) {
                const distance = this.center.distance(body.center)
                if (distance < minDistance && distance < 300) {
                    minDistance = distance
                    closestPiece = body
                }
            }
        }

        this.target = closestPiece
    }

    walk() {
        // 如果有目标，朝向目标移动
        if (this.target) {
            const directionX = this.target.center.x > this.center.x ? 1 : -1
            this.direction.x = directionX
        }

        // 随机改变方向
        if (Math.random() < 0.01) {
            this.direction.x *= -1
        }

        // 随机跳跃
        if (this.isGrounded && Math.random() < 0.05) {
            this.state = AnimalState.Jumping
            for (let p of this.vertices) {
                p.oldPosition.y += this.jumpForce
            }
        }

        // 移动
        for (let p of this.vertices) {
            p.position.x += this.direction.x * this.speed
        }
    }

    jump() {
        // 检查是否落地
        this.isGrounded = false
        for (let p of this.vertices) {
            if (p.position.y >= cheight - 100) {
                this.isGrounded = true
                break
            }
        }

        if (this.isGrounded) {
            this.state = AnimalState.Walking
        }
    }

    fly() {
        // 鸟类可以飞行，不受重力影响
        // 如果有目标，朝向目标移动
        if (this.target) {
            const directionX = this.target.center.x > this.center.x ? 1 : -1
            const directionY = this.target.center.y > this.center.y ? 1 : -1
            this.direction.x = directionX
            this.direction.y = directionY
        }

        // 随机改变方向
        if (Math.random() < 0.02) {
            this.direction.x *= -1
        }
        if (Math.random() < 0.02) {
            this.direction.y *= -1
        }

        // 移动
        for (let p of this.vertices) {
            p.position.x += this.direction.x * this.speed
            p.position.y += this.direction.y * this.speed
        }
    }

    checkBoundaries() {
        // 检查左右边界
        for (let p of this.vertices) {
            if (p.position.x < 50) {
                this.direction.x = 1
                break
            }
            if (p.position.x > cwidth - 50) {
                this.direction.x = -1
                break
            }
        }

        // 检查下边界（鸟类除外）
        if (this.type !== AnimalType.Bird) {
            for (let p of this.vertices) {
                if (p.position.y >= cheight - 100) {
                    p.position.y = cheight - 100
                    p.oldPosition.y = p.position.y
                }
            }
        }
    }

    startLeaving() {
        this.isLeaving = true
        // 随机选择离开方向
        const directions = [
            new Vec2(-1, -1), // 左上
            new Vec2(1, -1),  // 右上
            new Vec2(-1, 1),  // 左下
            new Vec2(1, 1)    // 右下
        ]
        this.leaveDirection = directions[Math.floor(Math.random() * directions.length)]
        this.speed = 10
    }

    moveLeaving() {
        // 朝离开方向移动
        for (let p of this.vertices) {
            p.position.x += this.leaveDirection.x * this.speed
            p.position.y += this.leaveDirection.y * this.speed
        }

        // 检查是否完全离开屏幕
        let allOffScreen = true
        for (let p of this.vertices) {
            if (p.position.x >= 0 && p.position.x <= cwidth && p.position.y >= 0 && p.position.y <= cheight) {
                allOffScreen = false
                break
            }
        }

        if (allOffScreen) {
            // 从游戏中移除
            this.remove()
        }
    }

    remove() {
        constraints = constraints.filter(c => c.parent != this)
        vertices = vertices.filter(p => p.parent != this)
        bodies = bodies.filter(b => b != this)
    }

    paint(context: CanvasRenderingContext2D) {
        // 保存当前上下文状态
        context.save()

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
        const size = getAnimalSize(this.type)
        const frame = Math.floor(this.animationFrame)

        switch (this.type) {
            case AnimalType.Cat:
                this.drawCat(context, frame, size)
                break
            case AnimalType.Dog:
                this.drawDog(context, frame, size)
                break
            case AnimalType.Bird:
                this.drawBird(context, frame, size)
                break
        }

        // 恢复上下文状态
        context.restore()
    }

    drawCat(context: CanvasRenderingContext2D, frame: number, size: number) {
        const x = this.center.x
        const y = this.center.y

        // 猫的像素艺术
        const catFrames = [
            // 帧 0
            [
                [0,0,1,1,1,0,0],
                [0,1,1,1,1,1,0],
                [1,2,2,1,2,2,1],
                [1,1,1,1,1,1,1],
                [0,1,0,0,0,1,0],
                [1,0,1,1,1,0,1],
                [0,1,0,0,0,1,0]
            ],
            // 帧 1
            [
                [0,0,1,1,1,0,0],
                [0,1,1,1,1,1,0],
                [1,2,2,1,2,2,1],
                [1,1,1,1,1,1,1],
                [0,1,0,0,0,1,0],
                [0,1,1,1,1,1,0],
                [1,0,0,0,0,0,1]
            ],
            // 帧 2
            [
                [0,0,1,1,1,0,0],
                [0,1,1,1,1,1,0],
                [1,2,2,1,2,2,1],
                [1,1,1,1,1,1,1],
                [0,1,0,0,0,1,0],
                [1,0,1,1,1,0,1],
                [0,1,0,0,0,1,0]
            ],
            // 帧 3
            [
                [0,0,1,1,1,0,0],
                [0,1,1,1,1,1,0],
                [1,2,2,1,2,2,1],
                [1,1,1,1,1,1,1],
                [0,1,0,0,0,1,0],
                [0,1,1,1,1,1,0],
                [1,0,0,0,0,0,1]
            ]
        ]

        this.drawPixelArt(context, x, y, size, catFrames[frame], [
            '#000000', // 黑色
            '#FFFFFF', // 白色
            '#FFC0CB'  // 粉色
        ])
    }

    drawDog(context: CanvasRenderingContext2D, frame: number, size: number) {
        const x = this.center.x
        const y = this.center.y

        // 狗的像素艺术
        const dogFrames = [
            // 帧 0
            [
                [0,0,1,1,1,0,0],
                [0,1,1,1,1,1,0],
                [1,2,2,1,2,2,1],
                [1,1,1,1,1,1,1],
                [0,1,0,0,0,1,0],
                [1,0,1,1,1,0,1],
                [0,1,0,0,0,1,0]
            ],
            // 帧 1
            [
                [0,0,1,1,1,0,0],
                [0,1,1,1,1,1,0],
                [1,2,2,1,2,2,1],
                [1,1,1,1,1,1,1],
                [0,1,0,0,0,1,0],
                [0,1,1,1,1,1,0],
                [1,0,0,0,0,0,1]
            ],
            // 帧 2
            [
                [0,0,1,1,1,0,0],
                [0,1,1,1,1,1,0],
                [1,2,2,1,2,2,1],
                [1,1,1,1,1,1,1],
                [0,1,0,0,0,1,0],
                [1,0,1,1,1,0,1],
                [0,1,0,0,0,1,0]
            ],
            // 帧 3
            [
                [0,0,1,1,1,0,0],
                [0,1,1,1,1,1,0],
                [1,2,2,1,2,2,1],
                [1,1,1,1,1,1,1],
                [0,1,0,0,0,1,0],
                [0,1,1,1,1,1,0],
                [1,0,0,0,0,0,1]
            ]
        ]

        this.drawPixelArt(context, x, y, size, dogFrames[frame], [
            '#000000', // 黑色
            '#FFFFFF', // 白色
            '#8B4513'  // 棕色
        ])
    }

    drawBird(context: CanvasRenderingContext2D, frame: number, size: number) {
        const x = this.center.x
        const y = this.center.y

        // 鸟的像素艺术
        const birdFrames = [
            // 帧 0
            [
                [0,0,1,1,0,0],
                [0,1,1,1,1,0],
                [1,2,2,2,2,1],
                [0,1,1,1,1,0],
                [0,0,1,1,0,0],
                [1,0,0,0,0,1]
            ],
            // 帧 1
            [
                [0,0,1,1,0,0],
                [0,1,1,1,1,0],
                [1,2,2,2,2,1],
                [0,0,1,1,0,0],
                [0,1,0,0,1,0],
                [0,0,1,1,0,0]
            ],
            // 帧 2
            [
                [0,0,1,1,0,0],
                [0,1,1,1,1,0],
                [1,2,2,2,2,1],
                [0,1,1,1,1,0],
                [0,0,1,1,0,0],
                [1,0,0,0,0,1]
            ],
            // 帧 3
            [
                [0,0,1,1,0,0],
                [0,1,1,1,1,0],
                [1,2,2,2,2,1],
                [0,0,1,1,0,0],
                [0,1,0,0,1,0],
                [0,0,1,1,0,0]
            ]
        ]

        this.drawPixelArt(context, x, y, size, birdFrames[frame], [
            '#000000', // 黑色
            '#FFFFFF', // 白色
            '#FFA500'  // 橙色
        ])
    }

    drawPixelArt(context: CanvasRenderingContext2D, x: number, y: number, size: number, pixels: number[][], colors: string[]) {
        const pixelSize = size / 4
        const offsetX = -pixels[0].length * pixelSize / 2
        const offsetY = -pixels.length * pixelSize / 2

        for (let row = 0; row < pixels.length; ++row) {
            for (let col = 0; col < pixels[row].length; ++col) {
                const colorIndex = pixels[row][col]
                if (colorIndex === 0) continue

                context.fillStyle = colors[colorIndex]
                context.fillRect(
                    x + offsetX + col * pixelSize,
                    y + offsetY + row * pixelSize,
                    pixelSize,
                    pixelSize
                )
            }
        }
    }
}

// 获取动物质量
function getAnimalMass(type: AnimalType): number {
    switch (type) {
        case AnimalType.Cat:
            return 0.5
        case AnimalType.Dog:
            return 2.0
        case AnimalType.Bird:
            return 0.2
        default:
            return 1.0
    }
}

// 获取动物速度
function getAnimalSpeed(type: AnimalType): number {
    switch (type) {
        case AnimalType.Cat:
            return 3.0
        case AnimalType.Dog:
            return 2.0
        case AnimalType.Bird:
            return 4.0
        default:
            return 2.0
    }
}

// 获取动物跳跃力
function getAnimalJumpForce(type: AnimalType): number {
    switch (type) {
        case AnimalType.Cat:
            return -15
        case AnimalType.Dog:
            return -10
        case AnimalType.Bird:
            return 0
        default:
            return -10
    }
}

// 获取动物大小
function getAnimalSize(type: AnimalType): number {
    switch (type) {
        case AnimalType.Cat:
            return 30
        case AnimalType.Dog:
            return 40
        case AnimalType.Bird:
            return 20
        default:
            return 30
    }
}

// 获取动物最大生命周期
function getAnimalMaxLifeTime(type: AnimalType): number {
    // 15-30秒随机
    return 15 + Math.random() * 15
}

// 获取随机动物类型
function getRandomAnimalType(): AnimalType {
    const types = [AnimalType.Cat, AnimalType.Dog, AnimalType.Bird]
    return types[Math.floor(Math.random() * types.length)]
}

// 获取随机生成位置（沙发周围）
function getRandomSpawnPosition(): Vec2 {
    // 沙发大约在y=480位置
    const x = 100 + Math.random() * (cwidth - 200)
    const y = cheight - 150 + Math.random() * 50
    return new Vec2(x, y)
}