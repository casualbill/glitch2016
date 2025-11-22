/// <reference path="couch.d.ts" />

abstract class Body {
    vertices: Point[]
    positions: Vec2[]
    constraints: Constraint[]
    boundaries: Constraint[]
    center: Vec2
    halfExtents: Vec2
    mass: number

    constructor(mass: number = 1) {
        this.vertices = []
        this.positions = []
        this.constraints = []
        this.boundaries = []
        this.center = new Vec2
        this.halfExtents = new Vec2
        this.mass = mass
    }

    boundingBox() {
        let xmin = 99999
        let ymin = 99999
        let xmax = -99999
        let ymax = -99999

        for (let p of this.positions) {
            if (p.x < xmin) xmin = p.x
            if (p.y < ymin) ymin = p.y
            if (p.x > xmax) xmax = p.x
            if (p.y > ymax) ymax = p.y
        }

        this.center.set((xmin + xmax) * 0.5, (ymin + ymax) * 0.5)
        this.halfExtents.set((xmax - xmin) * 0.5, (ymax - ymin) * 0.5)
    }

    _min: number
    _max: number

    project(a: Vec2) {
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
        if (!mouseInteractionEnabled) return
        
        if (pointer.dragging && !draggingPoint && context.isPointInPath(pointer.x, pointer.y)) {
            if (altPressed) {
                // Create force field
                forceFieldActive = true
                forceFieldPoints = [new Vec2(pointer.x, pointer.y)]
            } else if (mouseMoveSpeed > 10) {
                // Create wind field
                windFieldActive = true
                windFieldPoints.push(new Vec2(pointer.x, pointer.y))
            } else {
                // Normal drag or rotation
                let minDistance = 99999
                
                for (let p of this.vertices) {
                    const distance = p.position.distance(pointer)
                    if (distance < minDistance) {
                        minDistance = distance
                        draggingPoint = p
                    }
                }
                
                draggedBody = this
                if (shiftPressed) {
                    // Start rotation
                    rotationStartAngle = Math.atan2(pointer.y - this.center.y, pointer.x - this.center.x)
                }
            }
        }
        
        // Update force field
        if (forceFieldActive && pointer.dragging) {
            forceFieldPoints.push(new Vec2(pointer.x, pointer.y))
            if (forceFieldPoints.length > 2) {
                forceFieldPoints.shift()
            }
        }
        
        // Update wind field
        if (windFieldActive && pointer.dragging && mouseMoveSpeed > 5) {
            windFieldPoints.push(new Vec2(pointer.x, pointer.y))
        }
    }
}
