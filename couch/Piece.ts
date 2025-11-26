/// <reference path="couch.d.ts" />

let FILL_COLOR: { [n: number]: string } = {}
~[
    'eee4da', 'ede0c8', 'f2b179', 'f59563',
    'f67c5f', 'f65e3b', 'edcf72', 'edcc61',
    'edc850', 'edc53f', 'edc22e'
].forEach(function (color, index) {
    FILL_COLOR[Math.pow(2, index + 1)] = '#' + color
})

enum Shape {
    Square,
    Triangle,
    Trapezoid,
    Rhombus,
    Hexagon
}

class Piece extends Body {
    n: number
    r: number
    font: string
    shape: Shape

    constructor(x: number, y: number = -40, n: number = 2, shape: Shape = Shape.Square, append: boolean = true) {
        super(1 + 0.2 * Math.log10(n))

        ++count[this.n = n]
        this.r = 40 + 4 * (Math.log2(n) - 1)
        this.font = `bold ${0.1 * this.r + 28}px 'Segoe UI','Helvetica Neue',sans-serif`
        this.shape = shape

        // Create vertices based on shape
        switch (shape) {
            case Shape.Square:
                this.createSquareVertices(x, y)
                break
            case Shape.Triangle:
                this.createTriangleVertices(x, y)
                break
            case Shape.Trapezoid:
                this.createTrapezoidVertices(x, y)
                break
            case Shape.Rhombus:
                this.createRhombusVertices(x, y)
                break
            case Shape.Hexagon:
                this.createHexagonVertices(x, y)
                break
        }

        // Create constraints based on shape
        this.createConstraints()

        if (append) {
            this.boundingBox()
            bodies.push(this)
        }
    }

    private createSquareVertices(x: number, y: number) {
        const halfSize = this.r / Math.sqrt(2)
        new Point(this, x - halfSize, y - halfSize)
        new Point(this, x + halfSize, y - halfSize)
        new Point(this, x + halfSize, y + halfSize)
        new Point(this, x - halfSize, y + halfSize)
    }

    private createTriangleVertices(x: number, y: number) {
        const height = this.r * Math.sqrt(3) / 2
        new Point(this, x, y - height)
        new Point(this, x + this.r / 2, y + height / 2)
        new Point(this, x - this.r / 2, y + height / 2)
    }

    private createTrapezoidVertices(x: number, y: number) {
        const topWidth = this.r
        const bottomWidth = this.r * 1.5
        const height = this.r * Math.sqrt(3) / 2
        new Point(this, x - topWidth / 2, y - height / 2)
        new Point(this, x + topWidth / 2, y - height / 2)
        new Point(this, x + bottomWidth / 2, y + height / 2)
        new Point(this, x - bottomWidth / 2, y + height / 2)
    }

    private createRhombusVertices(x: number, y: number) {
        const angle = Math.PI / 4
        new Point(this, x, y - this.r / Math.sqrt(2))
        new Point(this, x + this.r / Math.sqrt(2), y)
        new Point(this, x, y + this.r / Math.sqrt(2))
        new Point(this, x - this.r / Math.sqrt(2), y)
    }

    private createHexagonVertices(x: number, y: number) {
        const aStep = Math.PI / 3
        for (let i = 0; i < 6; ++i) {
            let a = i * aStep + Math.PI / 2
            new Point(this, x + this.r * Math.cos(a), y + this.r * Math.sin(a))
        }
    }

    private createConstraints() {
        const nPoints = this.vertices.length

        // Create boundary constraints (edges)
        for (let i = 0; i < nPoints; ++i) {
            const j = (i + 1) % nPoints
            new Constraint(this, this.vertices[i], this.vertices[j], 0.005, true)
        }

        // Create internal constraints for structural integrity
        switch (this.shape) {
            case Shape.Square:
                // Add diagonal constraints
                new Constraint(this, this.vertices[0], this.vertices[2], 0.005)
                new Constraint(this, this.vertices[1], this.vertices[3], 0.005)
                break
            case Shape.Triangle:
                // No internal constraints needed for triangle
                break
            case Shape.Trapezoid:
                // Add vertical constraints
                new Constraint(this, this.vertices[0], this.vertices[3], 0.005)
                new Constraint(this, this.vertices[1], this.vertices[2], 0.005)
                break
            case Shape.Rhombus:
                // Add diagonal constraints
                new Constraint(this, this.vertices[0], this.vertices[2], 0.005)
                new Constraint(this, this.vertices[1], this.vertices[3], 0.005)
                break
            case Shape.Hexagon:
                // Add internal constraints to connect opposite vertices
                for (let i = 0; i < 3; ++i) {
                    const j = (i + 3) % 6
                    new Constraint(this, this.vertices[i], this.vertices[j], 0.005)
                }
                break
        }
    }

    paint(context: CanvasRenderingContext2D) {
        context.beginPath()

        let p0 = this.positions[0]
        let p1 = this.positions[1]

        context.moveTo(0.5 * (p0.x + p1.x), 0.5 * (p0.y + p1.y))

        for (let i = 1; i <= this.positions.length; ++i) {
            p0 = this.positions[i % this.positions.length]
            p1 = this.positions[(i + 1) % this.positions.length]

            context.quadraticCurveTo(p0.x, p0.y, 0.5 * (p0.x + p1.x), 0.5 * (p0.y + p1.y))
        }

        context.fillStyle = FILL_COLOR[this.n]
        context.fill()

        context.save()

        context.translate(this.center.x, this.center.y)
        context.rotate(Math.atan2(p0.y - this.center.y, p0.x - this.center.x))

        context.font = this.font
        context.fillStyle = this.n > 4 ? '#f9f6f2' : '#776e65'
        context.fillText('' + this.n, 0, 0)

        context.restore()

        this.drag()
    }

    paintLow(context: CanvasRenderingContext2D) {
        context.beginPath()

        const {p0} = this.boundaries[0]
        context.moveTo(p0.x, p0.y)

        for (let {p1} of this.boundaries) {
            context.lineTo(p1.x, p1.y)
        }

        context.fillStyle = FILL_COLOR[this.n]
        context.fill()

        context.save()

        context.translate(this.center.x, this.center.y)
        context.rotate(Math.atan2(p0.y - this.center.y, p0.x - this.center.x))

        context.font = this.font
        context.fillStyle = this.n > 4 ? '#f9f6f2' : '#776e65'
        context.fillText('' + this.n, 0, 0)

        context.restore()

        this.drag()
    }
}
