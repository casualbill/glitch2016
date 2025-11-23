/// <reference path="couch.d.ts" />

class StaticPoint extends Point {
    x: number
    y: number
    z: number

    constructor(parent: Body, x: number, y: number, z: number = 0) {
        super(parent, x, y, z)

        this.x = x
        this.y = y
        this.z = z
    }

    integrate() {
        this.position.set(this.x, this.y, this.z)
        this.oldPosition.set(this.x, this.y, this.z)
    }
}
