/// <reference path="couch.d.ts" />

let bodyIdCounter = 0

abstract class Body {
    id: number
    vertices: Point[]
    positions: Vec3[]
    constraints: Constraint[]
    boundaries: Constraint[]
    center: Vec3
    halfExtents: Vec3
    mass: number

    constructor(mass: number = 1) {
        this.id = bodyIdCounter++
        this.vertices = []
        this.positions = []
        this.constraints = []
        this.boundaries = []
        this.center = new Vec3
        this.halfExtents = new Vec3
        this.mass = mass
    }

    boundingBox() {
        let xmin = 99999
        let ymin = 99999
        let zmin = 99999
        let xmax = -99999
        let ymax = -99999
        let zmax = -99999

        for (let p of this.positions) {
            if (p.x < xmin) xmin = p.x
            if (p.y < ymin) ymin = p.y
            if (p.z < zmin) zmin = p.z
            if (p.x > xmax) xmax = p.x
            if (p.y > ymax) ymax = p.y
            if (p.z > zmax) zmax = p.z
        }

        this.center.set((xmin + xmax) * 0.5, (ymin + ymax) * 0.5, (zmin + zmax) * 0.5)
        this.halfExtents.set((xmax - xmin) * 0.5, (ymax - ymin) * 0.5, (zmax - zmin) * 0.5)
    }

    _min: number
    _max: number

    project(a: Vec3) {
        this._min = 99999
        this._max = -99999

        for (let p of this.positions) {
            const product = p.dot(a)
            if (product < this._min) this._min = product
            if (product > this._max) this._max = product
        }
    }

    abstract paint(context: CanvasRenderingContext2D): void

    drag() {
        if (pointer.dragging && !draggingPoint &&
            context.isPointInPath(pointer.x, pointer.y)) {

            let minDistance = 99999

            for (let p of this.vertices) {
                const distance = p.position.distance(pointer)
                if (distance < minDistance) {
                    minDistance = distance
                    draggingPoint = p
                }
            }
        }
    }
}
