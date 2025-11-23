/**
 * IndirectControl.ts
 * 间接操控功能实现
 * 允许通过拖拽控制点来间接操控游戏中的方块
 */

/// <reference path="couch.d.ts" />

// 全局变量声明
declare let bodies: Body[]
declare let canvas: HTMLCanvasElement
declare let pointer: { x: number; y: number }
declare class Piece extends Body

// 控制点类
class ControlPoint extends Body {
    radius: number
    color: string
    isDragging: boolean
    dragOffset: Vec2

    constructor(x: number, y: number, radius: number = 20, color: string = '#ff6b6b') {
        super(0.1) // 控制点质量较小
        this.radius = radius
        this.color = color
        this.isDragging = false
        this.dragOffset = new Vec2()

        // 创建圆形控制点的顶点
        const numPoints = 8 // 使用8个顶点近似圆形
        for (let i = 0; i < numPoints; i++) {
            const angle = (i / numPoints) * Math.PI * 2
            const px = x + Math.cos(angle) * radius
            const py = y + Math.sin(angle) * radius
            new Point(this, px, py)
        }

        // 创建约束，保持控制点的形状
        for (let i = 0; i < numPoints; i++) {
            const v0 = this.vertices[i]
            const v1 = this.vertices[(i + 1) % numPoints]
            new Constraint(this, v0, v1, 0.95, true)
        }

        // 创建中心到各顶点的约束，增强稳定性
        const centerX = x
        const centerY = y
        const centerPoint = new Point(this, centerX, centerY)
        for (let i = 0; i < numPoints; i++) {
            const v = this.vertices[i]
            new Constraint(this, v, centerPoint, 0.9, false)
        }

        bodies.push(this)
    }

    paint(context: CanvasRenderingContext2D) {
        context.save()
        context.fillStyle = this.color
        context.beginPath()
        context.arc(this.center.x, this.center.y, this.radius, 0, Math.PI * 2)
        context.fill()
        
        // 绘制拖拽状态指示
        if (this.isDragging) {
            context.strokeStyle = '#ffffff'
            context.lineWidth = 3
            context.beginPath()
            context.arc(this.center.x, this.center.y, this.radius + 5, 0, Math.PI * 2)
            context.stroke()
        }
        context.restore()
    }

    // 检查是否点击在控制点上
    containsPoint(x: number, y: number): boolean {
        const distance = Math.sqrt(
            Math.pow(x - this.center.x, 2) + Math.pow(y - this.center.y, 2)
        )
        return distance <= this.radius
    }

    // 开始拖拽
    startDrag(x: number, y: number) {
        this.isDragging = true
        this.dragOffset.set(x - this.center.x, y - this.center.y)
    }

    // 拖拽中
    drag() {
        if (this.isDragging) {
            const targetX = pointer.x - this.dragOffset.x
            const targetY = pointer.y - this.dragOffset.y
            
            // 移动控制点的所有顶点
            const dx = targetX - this.center.x
            const dy = targetY - this.center.y
            
            for (let point of this.vertices) {
                point.position.x += dx
                point.position.y += dy
                point.oldPosition.x += dx
                point.oldPosition.y += dy
            }
            
            // 更新中心点
            this.center.set(targetX, targetY)
        }
    }

    // 结束拖拽
    endDrag() {
        this.isDragging = false
    }
}

// 间接操控管理器
class IndirectControlManager {
    controlPoints: ControlPoint[]
    isDragging: boolean
    currentControlPoint: ControlPoint | null

    constructor() {
        this.controlPoints = []
        this.isDragging = false
        this.currentControlPoint = null
        
        // 初始化控制点
        this.initializeControlPoints()
        
        // 添加事件监听器
        this.addEventListeners()
    }

    // 初始化控制点
    initializeControlPoints() {
        // 在屏幕边缘创建四个控制点
        const margin = 50
        const radius = 20
        
        // 左上角
        this.controlPoints.push(new ControlPoint(margin, margin, radius, '#ff6b6b'))
        // 右上角
        this.controlPoints.push(new ControlPoint(canvas.width - margin, margin, radius, '#4ecdc4'))
        // 左下角
        this.controlPoints.push(new ControlPoint(margin, canvas.height - margin, radius, '#45b7d1'))
        // 右下角
        this.controlPoints.push(new ControlPoint(canvas.width - margin, canvas.height - margin, radius, '#96ceb4'))
    }

    // 添加事件监听器
    addEventListeners() {
        // 鼠标事件
        canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e))
        canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e))
        canvas.addEventListener('mouseup', () => this.handleMouseUp())
        canvas.addEventListener('mouseleave', () => this.handleMouseUp())
        
        // 触摸事件
        canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e))
        canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e))
        canvas.addEventListener('touchend', () => this.handleTouchEnd())
    }

    // 处理鼠标按下事件
    handleMouseDown(e: MouseEvent) {
        const rect = canvas.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top
        
        this.checkControlPointClick(x, y)
    }

    // 处理鼠标移动事件
    handleMouseMove(e: MouseEvent) {
        const rect = canvas.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top
        
        this.updateDrag(x, y)
    }

    // 处理鼠标释放事件
    handleMouseUp() {
        this.endDrag()
    }

    // 处理触摸开始事件
    handleTouchStart(e: TouchEvent) {
        e.preventDefault()
        const rect = canvas.getBoundingClientRect()
        const touch = e.touches[0]
        const x = touch.clientX - rect.left
        const y = touch.clientY - rect.top
        
        this.checkControlPointClick(x, y)
    }

    // 处理触摸移动事件
    handleTouchMove(e: TouchEvent) {
        e.preventDefault()
        const rect = canvas.getBoundingClientRect()
        const touch = e.touches[0]
        const x = touch.clientX - rect.left
        const y = touch.clientY - rect.top
        
        this.updateDrag(x, y)
    }

    // 处理触摸结束事件
    handleTouchEnd() {
        this.endDrag()
    }

    // 检查是否点击了控制点
    checkControlPointClick(x: number, y: number) {
        // 从后往前检查，确保最后添加的控制点在最上层
        for (let i = this.controlPoints.length - 1; i >= 0; i--) {
            const controlPoint = this.controlPoints[i]
            if (controlPoint.containsPoint(x, y)) {
                this.currentControlPoint = controlPoint
                this.currentControlPoint.startDrag(x, y)
                this.isDragging = true
                return
            }
        }
    }

    // 更新拖拽
    updateDrag(x: number, y: number) {
        if (this.isDragging && this.currentControlPoint) {
            this.currentControlPoint.drag()
        }
    }

    // 结束拖拽
    endDrag() {
        if (this.isDragging && this.currentControlPoint) {
            this.currentControlPoint.endDrag()
            this.currentControlPoint = null
            this.isDragging = false
        }
    }

    // 更新所有控制点
    update() {
        for (let controlPoint of this.controlPoints) {
            // 控制点与方块之间的相互作用
            for (let body of bodies) {
                if (body instanceof Piece) {
                    // 使用简单的引力模型
                    const dx = controlPoint.center.x - body.center.x
                    const dy = controlPoint.center.y - body.center.y
                    const distance = Math.sqrt(dx * dx + dy * dy)
                    
                    // 最小距离，避免过强的引力
                    const minDistance = 50
                    // 最大作用距离
                    const maxDistance = 200
                    
                    if (distance < maxDistance && distance > minDistance) {
                        // 引力强度
                        const force = 0.5 * (1 - distance / maxDistance)
                        
                        // 应用引力到方块的所有顶点
                        for (let point of body.vertices) {
                            point.position.x += dx * force
                            point.position.y += dy * force
                        }
                    }
                }
            }
        }
    }

    // 绘制所有控制点
    paint(context: CanvasRenderingContext2D) {
        for (let controlPoint of this.controlPoints) {
            controlPoint.paint(context)
        }
    }
}

// 初始化间接操控管理器
let indirectControlManager: IndirectControlManager | null = null

// 初始化间接操控功能
export function initIndirectControl() {
    indirectControlManager = new IndirectControlManager()
}

// 更新间接操控
export function updateIndirectControl() {
    if (indirectControlManager) {
        indirectControlManager.update()
    }
}

// 绘制间接操控元素
export function paintIndirectControl(context: CanvasRenderingContext2D) {
    if (indirectControlManager) {
        indirectControlManager.paint(context)
    }
}