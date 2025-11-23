/**
 * 变形管理器 - 负责处理沙发的动态变形效果
 */
class DeformationManager {
    private static instance: DeformationManager;
    private deformations: Deformation[] = [];
    private activeDeformations: Deformation[] = [];
    private readonly deformationTypes = [
        () => new DepressionDeformation(),
        () => new TiltDeformation(),
        () => new BendDeformation(),
        () => new SpringDeformation()
    ];

    private constructor() {
        // 初始化所有变形类型
        this.deformations = this.deformationTypes.map(create => create());
    }

    public static getInstance(): DeformationManager {
        if (!DeformationManager.instance) {
            DeformationManager.instance = new DeformationManager();
        }
        return DeformationManager.instance;
    }

    /**
     * 尝试触发变形效果
     * @param value 合并的数字值
     */
    public tryTriggerDeformation(value: number): void {
        if (value < 128) return;
        
        // 20%概率触发变形
        if (Math.random() < 0.2) {
            this.triggerRandomDeformation();
        }
    }

    /**
     * 触发随机变形效果
     */
    private triggerRandomDeformation(): void {
        // 随机选择一个未激活的变形
        const availableDeformations = this.deformations.filter(d => !d.isActiveState);
        
        if (availableDeformations.length === 0) return;
        
        const randomIndex = Math.floor(Math.random() * availableDeformations.length);
        const deformation = availableDeformations[randomIndex];
        
        deformation.activate();
        this.activeDeformations.push(deformation);
        
        // 游戏后期允许同时存在多种变形
        if (this.activeDeformations.length > 1) {
            // 可以在这里添加一些限制，比如最多同时存在3种变形
        }
    }

    /**
     * 更新所有变形效果
     */
    public update(): void {
        for (let i = this.activeDeformations.length - 1; i >= 0; i--) {
            const deformation = this.activeDeformations[i];
            deformation.update();
            
            if (!deformation.isActiveState) {
                this.activeDeformations.splice(i, 1);
            }
        }
    }

    /**
     * 应用变形效果到物理计算
     * @param point 要应用变形的点
     */
    public applyDeformation(point: Point): void {
        for (const deformation of this.activeDeformations) {
            deformation.apply(point);
        }
    }

    /**
     * 重置所有变形效果
     */
    public reset(): void {
        for (const deformation of this.activeDeformations) {
            deformation.deactivate();
        }
        this.activeDeformations = [];
    }
}

/**
 * 变形基类
 */
abstract class Deformation {
    protected isActive: boolean = false;
    protected startTime: number = 0;
    protected duration: number = 1000; // 1秒动画过渡
    protected progress: number = 0;

    public activate(): void {
        this.isActive = true;
        this.startTime = Date.now();
        this.progress = 0;
        this.onActivate();
    }

    public deactivate(): void {
        this.isActive = false;
        this.onDeactivate();
    }

    public update(): void {
        if (!this.isActive) return;
        
        const elapsed = Date.now() - this.startTime;
        this.progress = Math.min(elapsed / this.duration, 1);
        
        if (this.progress >= 1) {
            this.onComplete();
        }
        
        this.onUpdate();
    }

    public apply(point: Point): void {
        if (!this.isActive) return;
        this.onApply(point);
    }

    protected abstract onActivate(): void;
    protected abstract onDeactivate(): void;
    protected abstract onUpdate(): void;
    protected abstract onApply(point: Point): void;
    protected abstract onComplete(): void;

    public get isActiveState(): boolean {
        return this.isActive;
    }
}

/**
 * 凹陷变形 - 降低局部高度
 */
class DepressionDeformation extends Deformation {
    private centerX: number;
    private centerY: number;
    private radius: number;
    private depth: number;

    protected onActivate(): void {
        // 随机选择凹陷中心（在沙发区域内）
        this.centerX = Math.random() * 400 + 280; // 沙发宽度400，x从280开始
        this.centerY = Math.random() * 60 + 480; // 沙发高度60，y从480开始
        this.radius = Math.random() * 50 + 50;
        this.depth = Math.random() * 30 + 20;
    }

    protected onDeactivate(): void {
        // 恢复凹陷区域
    }

    protected onUpdate(): void {
        // 动画过渡
    }

    protected onApply(point: Point): void {
        // 只对沙发上的点应用凹陷效果
        if (!(point.parent instanceof Cushion)) return;
        
        const dx = point.position.x - this.centerX;
        const dy = point.position.y - this.centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < this.radius) {
            // 计算凹陷强度（中心最强，边缘为0）
            const strength = (1 - distance / this.radius) * this.progress;
            // 应用凹陷（降低y坐标）
            point.position.y += this.depth * strength;
        }
    }

    protected onComplete(): void {
        // 凹陷效果持续一段时间后恢复
        setTimeout(() => this.deactivate(), 3000 + Math.random() * 2000);
    }
}

/**
 * 倾斜变形 - 改变重力方向
 */
class TiltDeformation extends Deformation {
    private tiltAngle: number;
    private horizontalForce: number;

    protected onActivate(): void {
        // 随机选择倾斜角度（-30到30度）
        this.tiltAngle = (Math.random() - 0.5) * 60;
        this.horizontalForce = 0;
    }

    protected onDeactivate(): void {
        // 恢复水平力为0
        this.horizontalForce = 0;
    }

    protected onUpdate(): void {
        // 平滑过渡倾斜角度
        const radians = (this.tiltAngle * Math.PI / 180) * this.progress;
        // 计算水平方向的力
        this.horizontalForce = kGravity * Math.sin(radians);
    }

    protected onApply(point: Point): void {
        // 应用水平方向的力
        point.position.x += this.horizontalForce;
    }

    protected onComplete(): void {
        // 倾斜效果持续一段时间后恢复
        setTimeout(() => this.deactivate(), 4000 + Math.random() * 2000);
    }
}

/**
 * 弯曲变形 - 形成弧形表面
 */
class BendDeformation extends Deformation {
    private bendAmount: number;
    private centerX: number;

    protected onActivate(): void {
        // 随机选择弯曲方向和程度
        this.bendAmount = (Math.random() - 0.5) * 0.002;
        this.centerX = 480; // 沙发中心x坐标
    }

    protected onDeactivate(): void {
        // 恢复平面
    }

    protected onUpdate(): void {
        // 动画过渡
    }

    protected onApply(point: Point): void {
        // 只对沙发上的点应用弯曲效果
        if (!(point.parent instanceof Cushion)) return;
        
        const dx = point.position.x - this.centerX;
        // 应用弯曲（形成抛物线）
        const bend = dx * dx * this.bendAmount * this.progress;
        point.position.y += bend;
    }

    protected onComplete(): void {
        // 弯曲效果持续一段时间后恢复
        setTimeout(() => this.deactivate(), 3000 + Math.random() * 2000);
    }
}

/**
 * 弹簧区域 - 随机弹射物体
 */
class SpringDeformation extends Deformation {
    private centerX: number;
    private centerY: number;
    private radius: number;
    private springForce: number;

    protected onActivate(): void {
        // 随机选择弹簧区域
        this.centerX = Math.random() * 400 + 280;
        this.centerY = Math.random() * 60 + 480;
        this.radius = Math.random() * 40 + 40;
        this.springForce = Math.random() * 10 + 10;
    }

    protected onDeactivate(): void {
        // 移除弹簧效果
    }

    protected onUpdate(): void {
        // 动画过渡
    }

    protected onApply(point: Point): void {
        // 对进入弹簧区域的物体施加向上的力
        const dx = point.position.x - this.centerX;
        const dy = point.position.y - this.centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < this.radius && point.parent instanceof Piece) {
            // 计算弹簧力（中心最强，边缘为0）
            const strength = (1 - distance / this.radius) * this.progress;
            // 应用向上的力
            point.position.y -= this.springForce * strength;
        }
    }

    protected onComplete(): void {
        // 弹簧效果持续一段时间后恢复
        setTimeout(() => this.deactivate(), 2000 + Math.random() * 1000);
    }
}

// 初始化变形管理器
const deformationManager = DeformationManager.getInstance();