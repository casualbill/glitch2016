/// <reference path="couch.d.ts" />

class Point {
    parent: Body
    position: Vec3
    oldPosition: Vec3

    constructor(parent: Body, x: number, y: number, z: number = 0) {
        this.parent = parent
        this.position = new Vec3(x, y, z)
        this.oldPosition = new Vec3(x, y, z)

        parent.vertices.push(this)
        parent.positions.push(this.position)
        vertices.push(this)
    }

    integrate() {
        const p = this.position
        const o = this.oldPosition
        const x = p.x
        const y = p.y
        const z = p.z

        p.x += p.x - o.x
        p.y += p.y - o.y + kGravity
        p.z += p.z - o.z

        o.set(x, y, z)

        // screen limits
        if (p.y < -100) p.y = -100

        else if (p.y >= canvas.height + 250) {
            p.x -= (p.x - o.x) * kFrictionGround
            p.y = canvas.height - 1
        }

        if (p.x < 0) p.x = 0
        else if (p.x >= canvas.width) p.x = canvas.width - 1

        if (p.z < -canvas.width * 0.25) p.z = -canvas.width * 0.25
        else if (p.z >= canvas.width * 0.25) p.z = canvas.width * 0.25 - 1
    }
}
