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

class Piece extends Body {
    n: number
    r: number
    font: string
    pressure: number = 0
    lastCollisionTime: number = 0

    constructor(x: number, y: number = -40, n: number = 2, append: boolean = true) {
        super(1 + 0.2 * Math.log10(n))

        ++count[this.n = n]
        this.r = 40 + 4 * (Math.log2(n) - 1)
        this.font = `bold ${0.1 * this.r + 28}px 'Segoe UI','Helvetica Neue',sans-serif`

        const nPoints = numberOfPoints(this.r)
        const aStep = 2 * Math.PI / nPoints

        for (let i = 0; i < nPoints; ++i) {
            let a = i * aStep
            new Point(this, x + this.r * Math.cos(a), y + this.r * Math.sin(a))
        }

        for (let i = 0; i < nPoints - 1; ++i) {
            for (let j = i + 1; j < nPoints; ++j) {
                new Constraint(this, this.vertices[i], this.vertices[j], 0.005, j == i + 1)
            }
        }

        if (append) {
            this.boundingBox()

            bodies.push(this)
        }
    }

    updatePressure() {
        // 压力随时间衰减
        if (Date.now() - this.lastCollisionTime > 100) {
            this.pressure *= pressureDecayRate
        }
    }

    applyPressure(force: number) {
        this.pressure += force
        this.lastCollisionTime = Date.now()
        
        // 检查是否需要分裂
        if (this.pressure >= pressureThreshold && this.n >= 4) {
            this.split()
        }
    }

    split() {
        // 创建两个新的物体
        const newN = this.n / 2
        const angle = Math.random() * Math.PI * 2
        const velocity = 5
        
        // 计算分裂方向
        const vx = Math.cos(angle) * velocity
        const vy = Math.sin(angle) * velocity
        
        // 创建第一个新物体
        const piece1 = new Piece(this.center.x - vx, this.center.y - vy, newN)
        // 设置速度
        for (let p of piece1.vertices) {
            p.oldPosition.x = p.position.x - vx
            p.oldPosition.y = p.position.y - vy
        }
        
        // 创建第二个新物体
        const piece2 = new Piece(this.center.x + vx, this.center.y + vy, newN)
        // 设置速度
        for (let p of piece2.vertices) {
            p.oldPosition.x = p.position.x + vx
            p.oldPosition.y = p.position.y + vy
        }
        
        // 移除当前物体
        const index = bodies.indexOf(this)
        if (index !== -1) {
            bodies.splice(index, 1)
        }
        constraints = constraints.filter(c => c.parent !== this)
        vertices = vertices.filter(p => p.parent !== this)
        
        // 更新计数
        --count[this.n]
        
        aa.play('die')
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

        // 根据压力调整颜色
        const pressureRatio = Math.min(this.pressure / pressureThreshold, 1)
        const baseColor = FILL_COLOR[this.n]
        const r = parseInt(baseColor.slice(1, 3), 16)
        const g = parseInt(baseColor.slice(3, 5), 16)
        const b = parseInt(baseColor.slice(5, 7), 16)
        
        // 压力越大，颜色越红
        const red = Math.min(r + pressureRatio * (255 - r), 255)
        const green = Math.max(g - pressureRatio * g, 0)
        const blue = Math.max(b - pressureRatio * b, 0)
        
        context.fillStyle = `rgb(${Math.floor(red)}, ${Math.floor(green)}, ${Math.floor(blue)})`
        context.fill()

        // 绘制压力粒子指示器
        if (this.pressure > 0) {
            const particleCount = Math.floor(pressureRatio * 10)
            const particleRadius = 2
            
            for (let i = 0; i < particleCount; ++i) {
                const angle = (i / particleCount) * Math.PI * 2
                const distance = this.r + pressureRatio * 10
                const x = this.center.x + Math.cos(angle) * distance
                const y = this.center.y + Math.sin(angle) * distance
                
                context.beginPath()
                context.arc(x, y, particleRadius, 0, Math.PI * 2)
                context.fillStyle = `rgba(255, 0, 0, ${pressureRatio})`
                context.fill()
            }
        }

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
