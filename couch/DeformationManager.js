var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
/**
 * 变形管理器 - 负责处理沙发的动态变形效果
 */
var DeformationManager = /** @class */ (function () {
    function DeformationManager() {
        this.deformations = [];
        this.activeDeformations = [];
        this.deformationTypes = [
            function () { return new DepressionDeformation(); },
            function () { return new TiltDeformation(); },
            function () { return new BendDeformation(); },
            function () { return new SpringDeformation(); }
        ];
        // 初始化所有变形类型
        this.deformations = this.deformationTypes.map(function (create) { return create(); });
    }
    DeformationManager.getInstance = function () {
        if (!DeformationManager.instance) {
            DeformationManager.instance = new DeformationManager();
        }
        return DeformationManager.instance;
    };
    /**
     * 尝试触发变形效果
     * @param value 合并的数字值
     */
    DeformationManager.prototype.tryTriggerDeformation = function (value) {
        if (value < 128)
            return;
        // 20%概率触发变形
        if (Math.random() < 0.2) {
            this.triggerRandomDeformation();
        }
    };
    /**
     * 触发随机变形效果
     */
    DeformationManager.prototype.triggerRandomDeformation = function () {
        // 随机选择一个未激活的变形
        var availableDeformations = this.deformations.filter(function (d) { return !d.isActiveState; });
        if (availableDeformations.length === 0)
            return;
        var randomIndex = Math.floor(Math.random() * availableDeformations.length);
        var deformation = availableDeformations[randomIndex];
        deformation.activate();
        this.activeDeformations.push(deformation);
        // 游戏后期允许同时存在多种变形
        if (this.activeDeformations.length > 1) {
            // 可以在这里添加一些限制，比如最多同时存在3种变形
        }
    };
    /**
     * 更新所有变形效果
     */
    DeformationManager.prototype.update = function () {
        for (var i = this.activeDeformations.length - 1; i >= 0; i--) {
            var deformation = this.activeDeformations[i];
            deformation.update();
            if (!deformation.isActiveState) {
                this.activeDeformations.splice(i, 1);
            }
        }
    };
    /**
     * 应用变形效果到物理计算
     * @param point 要应用变形的点
     */
    DeformationManager.prototype.applyDeformation = function (point) {
        for (var _i = 0, _a = this.activeDeformations; _i < _a.length; _i++) {
            var deformation = _a[_i];
            deformation.apply(point);
        }
    };
    /**
     * 重置所有变形效果
     */
    DeformationManager.prototype.reset = function () {
        for (var _i = 0, _a = this.activeDeformations; _i < _a.length; _i++) {
            var deformation = _a[_i];
            deformation.deactivate();
        }
        this.activeDeformations = [];
    };
    return DeformationManager;
}());
/**
 * 变形基类
 */
var Deformation = /** @class */ (function () {
    function Deformation() {
        this.isActive = false;
        this.startTime = 0;
        this.duration = 1000; // 1秒动画过渡
        this.progress = 0;
    }
    Deformation.prototype.activate = function () {
        this.isActive = true;
        this.startTime = Date.now();
        this.progress = 0;
        this.onActivate();
    };
    Deformation.prototype.deactivate = function () {
        this.isActive = false;
        this.onDeactivate();
    };
    Deformation.prototype.update = function () {
        if (!this.isActive)
            return;
        var elapsed = Date.now() - this.startTime;
        this.progress = Math.min(elapsed / this.duration, 1);
        if (this.progress >= 1) {
            this.onComplete();
        }
        this.onUpdate();
    };
    Deformation.prototype.apply = function (point) {
        if (!this.isActive)
            return;
        this.onApply(point);
    };
    Object.defineProperty(Deformation.prototype, "isActiveState", {
        get: function () {
            return this.isActive;
        },
        enumerable: false,
        configurable: true
    });
    return Deformation;
}());
/**
 * 凹陷变形 - 降低局部高度
 */
var DepressionDeformation = /** @class */ (function (_super) {
    __extends(DepressionDeformation, _super);
    function DepressionDeformation() {
        return _super !== null && _super.apply(this, arguments) || this;
    }
    DepressionDeformation.prototype.onActivate = function () {
        // 随机选择凹陷中心（在沙发区域内）
        this.centerX = Math.random() * 400 + 280; // 沙发宽度400，x从280开始
        this.centerY = Math.random() * 60 + 480; // 沙发高度60，y从480开始
        this.radius = Math.random() * 50 + 50;
        this.depth = Math.random() * 30 + 20;
    };
    DepressionDeformation.prototype.onDeactivate = function () {
        // 恢复凹陷区域
    };
    DepressionDeformation.prototype.onUpdate = function () {
        // 动画过渡
    };
    DepressionDeformation.prototype.onApply = function (point) {
        // 只对沙发上的点应用凹陷效果
        if (!(point.parent instanceof Cushion))
            return;
        var dx = point.position.x - this.centerX;
        var dy = point.position.y - this.centerY;
        var distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < this.radius) {
            // 计算凹陷强度（中心最强，边缘为0）
            var strength = (1 - distance / this.radius) * this.progress;
            // 应用凹陷（降低y坐标）
            point.position.y += this.depth * strength;
        }
    };
    DepressionDeformation.prototype.onComplete = function () {
        var _this = this;
        // 凹陷效果持续一段时间后恢复
        setTimeout(function () { return _this.deactivate(); }, 3000 + Math.random() * 2000);
    };
    return DepressionDeformation;
}(Deformation));
/**
 * 倾斜变形 - 改变重力方向
 */
var TiltDeformation = /** @class */ (function (_super) {
    __extends(TiltDeformation, _super);
    function TiltDeformation() {
        return _super !== null && _super.apply(this, arguments) || this;
    }
    TiltDeformation.prototype.onActivate = function () {
        // 随机选择倾斜角度（-30到30度）
        this.tiltAngle = (Math.random() - 0.5) * 60;
        this.horizontalForce = 0;
    };
    TiltDeformation.prototype.onDeactivate = function () {
        // 恢复水平力为0
        this.horizontalForce = 0;
    };
    TiltDeformation.prototype.onUpdate = function () {
        // 平滑过渡倾斜角度
        var radians = (this.tiltAngle * Math.PI / 180) * this.progress;
        // 计算水平方向的力
        this.horizontalForce = kGravity * Math.sin(radians);
    };
    TiltDeformation.prototype.onApply = function (point) {
        // 应用水平方向的力
        point.position.x += this.horizontalForce;
    };
    TiltDeformation.prototype.onComplete = function () {
        var _this = this;
        // 倾斜效果持续一段时间后恢复
        setTimeout(function () { return _this.deactivate(); }, 4000 + Math.random() * 2000);
    };
    return TiltDeformation;
}(Deformation));
/**
 * 弯曲变形 - 形成弧形表面
 */
var BendDeformation = /** @class */ (function (_super) {
    __extends(BendDeformation, _super);
    function BendDeformation() {
        return _super !== null && _super.apply(this, arguments) || this;
    }
    BendDeformation.prototype.onActivate = function () {
        // 随机选择弯曲方向和程度
        this.bendAmount = (Math.random() - 0.5) * 0.002;
        this.centerX = 480; // 沙发中心x坐标
    };
    BendDeformation.prototype.onDeactivate = function () {
        // 恢复平面
    };
    BendDeformation.prototype.onUpdate = function () {
        // 动画过渡
    };
    BendDeformation.prototype.onApply = function (point) {
        // 只对沙发上的点应用弯曲效果
        if (!(point.parent instanceof Cushion))
            return;
        var dx = point.position.x - this.centerX;
        // 应用弯曲（形成抛物线）
        var bend = dx * dx * this.bendAmount * this.progress;
        point.position.y += bend;
    };
    BendDeformation.prototype.onComplete = function () {
        var _this = this;
        // 弯曲效果持续一段时间后恢复
        setTimeout(function () { return _this.deactivate(); }, 3000 + Math.random() * 2000);
    };
    return BendDeformation;
}(Deformation));
/**
 * 弹簧区域 - 随机弹射物体
 */
var SpringDeformation = /** @class */ (function (_super) {
    __extends(SpringDeformation, _super);
    function SpringDeformation() {
        return _super !== null && _super.apply(this, arguments) || this;
    }
    SpringDeformation.prototype.onActivate = function () {
        // 随机选择弹簧区域
        this.centerX = Math.random() * 400 + 280;
        this.centerY = Math.random() * 60 + 480;
        this.radius = Math.random() * 40 + 40;
        this.springForce = Math.random() * 10 + 10;
    };
    SpringDeformation.prototype.onDeactivate = function () {
        // 移除弹簧效果
    };
    SpringDeformation.prototype.onUpdate = function () {
        // 动画过渡
    };
    SpringDeformation.prototype.onApply = function (point) {
        // 对进入弹簧区域的物体施加向上的力
        var dx = point.position.x - this.centerX;
        var dy = point.position.y - this.centerY;
        var distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < this.radius && point.parent instanceof Piece) {
            // 计算弹簧力（中心最强，边缘为0）
            var strength = (1 - distance / this.radius) * this.progress;
            // 应用向上的力
            point.position.y -= this.springForce * strength;
        }
    };
    SpringDeformation.prototype.onComplete = function () {
        var _this = this;
        // 弹簧效果持续一段时间后恢复
        setTimeout(function () { return _this.deactivate(); }, 2000 + Math.random() * 1000);
    };
    return SpringDeformation;
}(Deformation));
// 初始化变形管理器
var deformationManager = DeformationManager.getInstance();
