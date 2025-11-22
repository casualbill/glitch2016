/// <reference path="couch.d.ts" />

class Point {
    parent: Body
    position: Vec2
    oldPosition: Vec2

    constructor(parent: Body, x: number, y: number) {
        this.parent = parent
        this.position = new Vec2(x, y)
        this.oldPosition = new Vec2(x, y)

        parent.vertices.push(this)
        parent.positions.push(this.position)
        vertices.push(this)
    }

    integrate() {
        const p = this.position
        const o = this.oldPosition
        const x = p.x
        const y = p.y

        p.x += p.x - o.x
        p.y += p.y - o.y + kGravity

        o.set(x, y)

        // screen limits
        if (p.y < -100) p.y = -100

        else if (p.y >= canvas.height - 1) {
            // 重力反弹机制
            const velocityY = p.y - o.y
            p.y = canvas.height - 1
            o.y = p.y + velocityY * bounceCoefficient
            p.x -= (p.x - o.x) * kFrictionGround
        }

        if (p.x < 0) {
            // 左右边界反弹
            const velocityX = p.x - o.x
            p.x = 0
            o.x = p.x + velocityX * bounceCoefficient
        }

        else if (p.x >= canvas.width - 1) {
            // 左右边界反弹
            const velocityX = p.x - o.x
            p.x = canvas.width - 1
            o.x = p.x + velocityX * bounceCoefficient
        }
    }
}
