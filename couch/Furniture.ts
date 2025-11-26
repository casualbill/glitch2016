/// <reference path="couch.d.ts" />

class Furniture extends Body {
    type: string;
    rotation: number;
    scale: number;
    selected: boolean;

    constructor(type: string, x: number, y: number) {
        super();
        this.type = type;
        this.rotation = 0;
        this.scale = 1;
        this.selected = false;
        
        // 根据家具类型设置不同的物理属性
        switch (type) {
            case 'table':
                this.mass = 100; // 质量大
                break;
            case 'tv-stand':
                this.mass = 80; // 质量大
                break;
            case 'bookshelf':
                this.mass = 70; // 质量中等
                break;
            case 'chair':
                this.mass = 50; // 质量中等
                break;
            case 'coffee-table':
                this.mass = 40; // 质量中等
                break;
            case 'vase':
                this.mass = 20; // 质量小
                break;
            default:
                this.mass = 50;
        }
        
        // 初始化家具的形状
        this.initShape(x, y);
    }

    private initShape(x: number, y: number): void {
        let width: number;
        let height: number;
        
        // 根据家具类型设置不同的尺寸
        switch (this.type) {
            case 'table':
                width = 150;
                height = 100;
                break;
            case 'chair':
                width = 80;
                height = 100;
                break;
            case 'tv-stand':
                width = 200;
                height = 80;
                break;
            case 'bookshelf':
                width = 120;
                height = 180;
                break;
            case 'coffee-table':
                width = 120;
                height = 60;
                break;
            case 'vase':
                width = 40;
                height = 80;
                break;
            default:
                width = 100;
                height = 100;
        }
        
        // 创建矩形形状的家具
        const halfWidth = width / 2;
        const halfHeight = height / 2;
        
        new Point(this, x - halfWidth, y - halfHeight);
        new Point(this, x + halfWidth, y - halfHeight);
        new Point(this, x + halfWidth, y + halfHeight);
        new Point(this, x - halfWidth, y + halfHeight);
        
        // 创建约束
        for (let i = 0; i < this.vertices.length; i++) {
            const p0 = this.vertices[i];
            const p1 = this.vertices[(i + 1) % this.vertices.length];
            const constraint = new Constraint(this, p0, p1);
            this.constraints.push(constraint);
            this.boundaries.push(constraint);
            constraints.push(constraint);
        }
    }

    paint(context: CanvasRenderingContext2D): void {
        context.save();
        
        // 绘制家具
        context.beginPath();
        for (let i = 0; i < this.vertices.length; i++) {
            const p = this.vertices[i].position;
            if (i === 0) {
                context.moveTo(p.x, p.y);
            } else {
                context.lineTo(p.x, p.y);
            }
        }
        context.closePath();
        
        // 根据家具类型设置不同的颜色
        switch (this.type) {
            case 'table':
                context.fillStyle = '#8B4513'; // 棕色
                break;
            case 'chair':
                context.fillStyle = '#A0522D'; // 深棕色
                break;
            case 'tv-stand':
                context.fillStyle = '#654321'; // 深棕色
                break;
            case 'bookshelf':
                context.fillStyle = '#DEB887'; // 浅棕色
                break;
            case 'coffee-table':
                context.fillStyle = '#F4A460'; // 沙棕色
                break;
            case 'vase':
                context.fillStyle = '#FF69B4'; // 粉红色
                break;
            default:
                context.fillStyle = '#808080'; // 灰色
        }
        context.fill();
        
        // 如果家具被选中，绘制边框
        if (this.selected) {
            context.strokeStyle = '#E1FF5F';
            context.lineWidth = 3;
            context.stroke();
        }
        
        context.restore();
    }

    rotate(angle: number): void {
        this.rotation += angle;
        const center = this.center;
        
        // 旋转所有顶点
        for (let p of this.vertices) {
            const dx = p.position.x - center.x;
            const dy = p.position.y - center.y;
            const newX = dx * Math.cos(angle) - dy * Math.sin(angle) + center.x;
            const newY = dx * Math.sin(angle) + dy * Math.cos(angle) + center.y;
            p.position.set(newX, newY);
            p.oldPosition.set(newX, newY);
        }
    }

    scaleBy(factor: number): void {
        this.scale *= factor;
        const center = this.center;
        
        // 缩放所有顶点
        for (let p of this.vertices) {
            const dx = p.position.x - center.x;
            const dy = p.position.y - center.y;
            const newX = center.x + dx * factor;
            const newY = center.y + dy * factor;
            p.position.set(newX, newY);
            p.oldPosition.set(newX, newY);
        }
    }
}
