/// <reference path="couch.d.ts" />

let FILL_COLOR: { [n: number]: string } = {}
~[
    'eee4da', 'ede0c8', 'f2b179', 'f59563',
    'f67c5f', 'f65e3b', 'edcf72', 'edcc61',
    'edc850', 'edc53f', 'edc22e'
].forEach(function (color, index) {
    FILL_COLOR[Math.pow(2, index + 1)] = '#' + color
})

function numberOfPoints(r: number) {
    return Math.min((0 | 0.04 * Math.PI * r) << 1, 16)
}

type Shape = 'circle' | 'square' | 'triangle' | 'trapezoid' | 'rhombus' | 'hexagon'

class Piece extends Body {
    n: number
    r: number
    font: string
    shape: Shape

    constructor(x: number, y: number = -40, n: number = 2, shape: Shape = 'circle', append: boolean = true) {
        super(1 + 0.2 * Math.log10(n))

        ++count[this.n = n]
        this.r = 40 + 4 * (Math.log2(n) - 1)
        this.font = `bold ${0.1 * this.r + 28}px 'Segoe UI','Helvetica Neue',sans-serif`
        this.shape = shape

        // Create vertices based on shape
        this.createVertices(x, y)

        // Create constraints
        this.createConstraints()

        if (append) {
            this.boundingBox()
            bodies.push(this)
        }
    }

    private createVertices(x: number, y: number): void {
        switch (this.shape) {
            case 'circle':
                this.createCircleVertices(x, y)
                break
            case 'square':
                this.createSquareVertices(x, y)
                break
            case 'triangle':
                this.createTriangleVertices(x, y)
                break
            case 'trapezoid':
                this.createTrapezoidVertices(x, y)
                break
            case 'rhombus':
                this.createRhombusVertices(x, y)
                break
            case 'hexagon':
                this.createHexagonVertices(x, y)
                break
        }
    }

    private createCircleVertices(x: number, y: number): void {
        const nPoints = numberOfPoints(this.r)
        const aStep = 2 * Math.PI / nPoints

        for (let i = 0; i < nPoints; ++i) {
            let a = i * aStep
            new Point(this, x + this.r * Math.cos(a), y + this.r * Math.sin(a))
        }
    }

    private createSquareVertices(x: number, y: number): void {
        const halfSide = this.r / Math.sqrt(2)
        new Point(this, x - halfSide, y - halfSide)
        new Point(this, x + halfSide, y - halfSide)
        new Point(this, x + halfSide, y + halfSide)
        new Point(this, x - halfSide, y + halfSide)
    }

    private createTriangleVertices(x: number, y: number): void {
        const height = this.r * Math.sqrt(3) / 2
        new Point(this, x, y - this.r)
        new Point(this, x + this.r / 2, y + height)
        new Point(this, x - this.r / 2, y + height)
    }

    private createTrapezoidVertices(x: number, y: number): void {
        const topWidth = this.r * 0.6
        const bottomWidth = this.r * 1.2
        const height = this.r * 0.8
        new Point(this, x - topWidth / 2, y - height / 2)
        new Point(this, x + topWidth / 2, y - height / 2)
        new Point(this, x + bottomWidth / 2, y + height / 2)
        new Point(this, x - bottomWidth / 2, y + height / 2)
    }

    private createRhombusVertices(x: number, y: number): void {
        const angle = Math.PI / 6 // 30 degrees
        new Point(this, x, y - this.r * Math.cos(angle))
        new Point(this, x + this.r * Math.sin(angle), y)
        new Point(this, x, y + this.r * Math.cos(angle))
        new Point(this, x - this.r * Math.sin(angle), y)
    }

    private createHexagonVertices(x: number, y: number): void {
        const aStep = Math.PI / 3 // 60 degrees
        for (let i = 0; i < 6; ++i) {
            let a = i * aStep
            new Point(this, x + this.r * Math.cos(a), y + this.r * Math.sin(a))
        }
    }

    private createConstraints(): void {
        const nPoints = this.vertices.length
        
        // Create edge constraints
        for (let i = 0; i < nPoints; ++i) {
            const j = (i + 1) % nPoints
            new Constraint(this, this.vertices[i], this.vertices[j], 0.005, true)
        }
        
        // Create internal constraints for structural integrity
        if (nPoints > 3) {
            for (let i = 0; i < nPoints; ++i) {
                const j = (i + 2) % nPoints
                new Constraint(this, this.vertices[i], this.vertices[j], 0.01)
            }
        }
        
        // For shapes with even number of points, add cross constraints
        if (nPoints % 2 === 0) {
            for (let i = 0; i < nPoints / 2; ++i) {
                const j = (i + nPoints / 2) % nPoints
                new Constraint(this, this.vertices[i], this.vertices[j], 0.01)
            }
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
