/// <reference path="couch.d.ts" />
// 道具类型枚举
var PropType;
(function (PropType) {
    PropType["Explosion"] = "explosion";
    PropType["Shrink"] = "shrink";
    PropType["Lengthen"] = "lengthen";
    PropType["Float"] = "float";
    PropType["Speed"] = "speed";
})(PropType || (PropType = {}));
// 道具类
var Prop = /** @class */ (function () {
    function Prop(type, x, y) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.radius = 25;
        this.rotation = 0;
        this.rotationSpeed = 0.05;
        this.fallSpeed = 0.5;
        this.isPickedUp = false;
        this.pickedUpTime = 0;
        // 根据道具类型设置颜色和效果持续时间
        switch (type) {
            case PropType.Explosion:
                this.color = '#FF4444';
                this.effectDuration = 0.5;
                this.icon = '💥';
                break;
            case PropType.Shrink:
                this.color = '#4444FF';
                this.effectDuration = 10;
                this.icon = '🔍';
                break;
            case PropType.Lengthen:
                this.color = '#44FF44';
                this.effectDuration = 10;
                this.icon = '📏';
                break;
            case PropType.Float:
                this.color = '#FF44FF';
                this.effectDuration = 8;
                this.icon = '🪂';
                break;
            case PropType.Speed:
                this.color = '#FFFF44';
                this.effectDuration = 12;
                this.icon = '⚡';
                break;
        }
    }
    // 更新道具状态
    Prop.prototype.update = function () {
        if (!this.isPickedUp) {
            // 旋转
            this.rotation += this.rotationSpeed;
            // 下落
            this.y += this.fallSpeed;
        }
    };
    // 绘制道具
    Prop.prototype.paint = function (context) {
        if (!this.isPickedUp) {
            context.save();
            context.translate(this.x, this.y);
            context.rotate(this.rotation);
            // 绘制道具形状
            context.beginPath();
            context.arc(0, 0, this.radius, 0, Math.PI * 2);
            context.fillStyle = this.color;
            context.fill();
            context.strokeStyle = '#FFFFFF';
            context.lineWidth = 3;
            context.stroke();
            // 绘制道具图标
            context.font = "bold ".concat(this.radius, "px Arial");
            context.fillStyle = '#FFFFFF';
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            context.fillText(this.icon, 0, 0);
            context.restore();
        }
    };
    // 检查是否被拾取
    Prop.prototype.checkPickup = function (pointerX, pointerY) {
        if (this.isPickedUp)
            return false;
        var distance = Math.sqrt(Math.pow((pointerX - this.x), 2) + Math.pow((pointerY - this.y), 2));
        return distance <= this.radius;
    };
    return Prop;
}());
// 道具管理器类
var PropManager = /** @class */ (function () {
    function PropManager() {
        this.props = [];
        this.activeProps = {};
        this.playerProps = [];
        this.maxProps = 3;
    }
    // 生成随机道具
    PropManager.prototype.spawnRandomProp = function () {
        // 10%的概率生成道具
        if (Math.random() < 0.1) {
            var propTypes = [PropType.Explosion, PropType.Shrink, PropType.Lengthen, PropType.Float, PropType.Speed];
            var randomType = propTypes[Math.floor(Math.random() * propTypes.length)];
            var x = Math.random() * (cwidth - 100) + 50;
            var y = -50;
            var prop = new Prop(randomType, x, y);
            this.props.push(prop);
        }
    };
    // 更新所有道具
    PropManager.prototype.update = function () {
        // 更新未拾取的道具
        this.props = this.props.filter(function (prop) {
            prop.update();
            // 移除超出屏幕的道具
            return prop.y < cheight + prop.radius;
        });
        // 更新激活的道具效果
        var currentTime = Date.now() / 1000;
        for (var type in this.activeProps) {
            var propEffect = this.activeProps[type];
            if (currentTime - propEffect.startTime >= propEffect.duration) {
                // 效果结束
                delete this.activeProps[type];
                this.onPropEffectEnd(type);
            }
        }
    };
    // 绘制所有道具
    PropManager.prototype.paint = function (context) {
        this.props.forEach(function (prop) { return prop.paint(context); });
    };
    // 检查道具拾取
    PropManager.prototype.checkPickup = function (pointerX, pointerY) {
        for (var _i = 0, _a = this.props; _i < _a.length; _i++) {
            var prop = _a[_i];
            if (prop.checkPickup(pointerX, pointerY)) {
                // 拾取道具
                prop.isPickedUp = true;
                this.addPropToPlayer(prop);
                aa.play('bip'); // 使用现有的音效
                return true;
            }
        }
        return false;
    };
    // 添加道具给玩家
    PropManager.prototype.addPropToPlayer = function (prop) {
        if (this.playerProps.length >= this.maxProps) {
            // 替换最旧的道具
            this.playerProps.shift();
        }
        this.playerProps.push(prop);
    };
    // 使用道具
    PropManager.prototype.useProp = function (index, pointerX, pointerY) {
        if (index < 0 || index >= this.playerProps.length)
            return;
        var prop = this.playerProps[index];
        this.playerProps.splice(index, 1);
        // 应用道具效果
        this.applyPropEffect(prop, pointerX, pointerY);
        aa.play('new'); // 使用现有的音效
    };
    // 应用道具效果
    PropManager.prototype.applyPropEffect = function (prop, pointerX, pointerY) {
        var currentTime = Date.now() / 1000;
        switch (prop.type) {
            case PropType.Explosion:
                if (pointerX !== undefined && pointerY !== undefined) {
                    this.triggerExplosion(pointerX, pointerY);
                }
                break;
            case PropType.Shrink:
                if (this.activeProps[PropType.Shrink]) {
                    // 累加持续时间
                    this.activeProps[PropType.Shrink].duration += prop.effectDuration;
                }
                else {
                    this.activeProps[PropType.Shrink] = { duration: prop.effectDuration, startTime: currentTime };
                    this.onPropEffectStart(PropType.Shrink);
                }
                break;
            case PropType.Lengthen:
                if (this.activeProps[PropType.Lengthen]) {
                    // 累加持续时间
                    this.activeProps[PropType.Lengthen].duration += prop.effectDuration;
                }
                else {
                    this.activeProps[PropType.Lengthen] = { duration: prop.effectDuration, startTime: currentTime };
                    this.onPropEffectStart(PropType.Lengthen);
                }
                break;
            case PropType.Float:
                if (this.activeProps[PropType.Float]) {
                    // 累加持续时间
                    this.activeProps[PropType.Float].duration += prop.effectDuration;
                }
                else {
                    this.activeProps[PropType.Float] = { duration: prop.effectDuration, startTime: currentTime };
                    this.onPropEffectStart(PropType.Float);
                }
                break;
            case PropType.Speed:
                if (this.activeProps[PropType.Speed]) {
                    // 累加持续时间
                    this.activeProps[PropType.Speed].duration += prop.effectDuration;
                }
                else {
                    this.activeProps[PropType.Speed] = { duration: prop.effectDuration, startTime: currentTime };
                    this.onPropEffectStart(PropType.Speed);
                }
                break;
        }
    };
    // 触发爆炸
    PropManager.prototype.triggerExplosion = function (x, y) {
        var explosionRadius = 2.0 * 40; // 2.0倍数字球基础尺寸
        var explosionForce = 500; // 爆炸冲击力
        // 对爆炸范围内的数字球施加爆炸力
        for (var _i = 0, bodies_1 = bodies; _i < bodies_1.length; _i++) {
            var body = bodies_1[_i];
            if (body instanceof Piece) {
                for (var _a = 0, _b = body.vertices; _a < _b.length; _a++) {
                    var point = _b[_a];
                    var distance = Math.sqrt(Math.pow((point.position.x - x), 2) + Math.pow((point.position.y - y), 2));
                    if (distance <= explosionRadius && distance > 0) {
                        // 计算爆炸方向
                        var dx = (point.position.x - x) / distance;
                        var dy = (point.position.y - y) / distance;
                        // 计算爆炸力，距离越近力越大
                        var force = explosionForce * (1 - distance / explosionRadius);
                        // 施加爆炸力
                        point.force.x += dx * force;
                        point.force.y += dy * force;
                    }
                }
            }
        }
        // 播放爆炸音效
        aa.play('die');
    };
    // 道具效果开始
    PropManager.prototype.onPropEffectStart = function (type) {
        switch (type) {
            case PropType.Shrink:
                // 缩小所有数字球30% 
                for (var _i = 0, bodies_2 = bodies; _i < bodies_2.length; _i++) {
                    var body = bodies_2[_i];
                    if (body instanceof Piece && !body.originalRadius) {
                        body.originalRadius = body.r; // 保存原始半径
                        body.r *= 0.7;
                    }
                }
                break;
            case PropType.Lengthen:
                // 加长沙发30%
                if (couch) {
                    // 这里需要修改沙发的宽度，具体实现可能需要调整
                    // 由于Cushion类的构造函数设置了固定宽度，可能需要添加一个方法来调整宽度
                }
                break;
            case PropType.Float:
                // 减少重力80%
                kGravity *= 0.2;
                break;
            case PropType.Speed:
                // 提升物理模拟速度150%
                kNumIterations *= 1.5;
                break;
        }
    };
    // 道具效果结束
    PropManager.prototype.onPropEffectEnd = function (type) {
        switch (type) {
            case PropType.Shrink:
                // 恢复所有数字球原尺寸
                for (var _i = 0, bodies_3 = bodies; _i < bodies_3.length; _i++) {
                    var body = bodies_3[_i];
                    if (body instanceof Piece && body.originalRadius) {
                        body.r = body.originalRadius; // 恢复原始半径
                        delete body.originalRadius; // 删除临时存储的原始半径
                    }
                }
                break;
            case PropType.Lengthen:
                // 恢复沙发原长度
                if (couch) {
                    // 这里需要恢复沙发的宽度
                }
                break;
            case PropType.Float:
                // 恢复原重力
                kGravity /= 0.2;
                break;
            case PropType.Speed:
                // 恢复原物理模拟速度
                kNumIterations /= 1.5;
                break;
        }
    };
    // 绘制玩家持有的道具
    PropManager.prototype.paintPlayerProps = function (context) {
        var propSize = 50;
        var margin = 20;
        var startX = cwidth - (this.maxProps * (propSize + margin) + margin);
        var startY = margin;
        for (var i = 0; i < this.maxProps; i++) {
            var x = startX + i * (propSize + margin);
            var y = startY;
            // 绘制道具槽
            context.beginPath();
            context.rect(x, y, propSize, propSize);
            context.fillStyle = '#333333';
            context.fill();
            context.strokeStyle = '#666666';
            context.lineWidth = 2;
            context.stroke();
            // 绘制道具
            if (i < this.playerProps.length) {
                var prop = this.playerProps[i];
                context.save();
                context.translate(x + propSize / 2, y + propSize / 2);
                context.rotate(prop.rotation);
                context.beginPath();
                context.arc(0, 0, propSize / 2 - 5, 0, Math.PI * 2);
                context.fillStyle = prop.color;
                context.fill();
                context.strokeStyle = '#FFFFFF';
                context.lineWidth = 2;
                context.stroke();
                context.font = "bold ".concat(propSize / 2, "px Arial");
                context.fillStyle = '#FFFFFF';
                context.textAlign = 'center';
                context.textBaseline = 'middle';
                context.fillText(prop.icon, 0, 0);
                context.restore();
            }
        }
    };
    return PropManager;
}());
// 创建道具管理器实例
var propManager = new PropManager();
