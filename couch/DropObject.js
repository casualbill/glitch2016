/// <reference path="couch.d.ts" />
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
// 掉落物体类型枚举
var DropObjectType;
(function (DropObjectType) {
    DropObjectType[DropObjectType["Needle"] = 0] = "Needle";
    DropObjectType[DropObjectType["Weight"] = 1] = "Weight";
    DropObjectType[DropObjectType["Bomb"] = 2] = "Bomb";
    DropObjectType[DropObjectType["Magnet"] = 3] = "Magnet";
    DropObjectType[DropObjectType["Ice"] = 4] = "Ice";
})(DropObjectType || (DropObjectType = {}));
// 掉落物体基类
var DropObject = /** @class */ (function () {
    function DropObject(type, x, y) {
        this.type = type;
        this.position = new Vec2(x, y);
        this.velocity = new Vec2(0, 0);
        this.radius = 20;
        this.active = true;
        this.spawnTime = Date.now();
        this.effectTime = 0;
        this.isEffectActive = false;
    }
    // 更新物体位置和状态
    DropObject.prototype.update = function () {
        if (!this.active)
            return;
        // 应用重力
        this.velocity.y += kGravity * 0.5;
        this.position.add(this.velocity);
        // 检查是否落地
        if (this.position.y + this.radius >= cheight) {
            this.position.y = cheight - this.radius;
            this.velocity.y = 0;
            this.onGroundContact();
        }
    };
    // 激活效果
    DropObject.prototype.activateEffect = function () {
        this.isEffectActive = true;
    };
    // 更新效果
    DropObject.prototype.updateEffect = function () {
        if (!this.isEffectActive)
            return;
        if (Date.now() - this.spawnTime >= this.effectTime) {
            this.deactivateEffect();
        }
    };
    // 停用效果
    DropObject.prototype.deactivateEffect = function () {
        this.isEffectActive = false;
        this.active = false;
    };
    return DropObject;
}());
// 针类
var Needle = /** @class */ (function (_super) {
    __extends(Needle, _super);
    function Needle(x, y) {
        var _this = _super.call(this, DropObjectType.Needle, x, y) || this;
        _this.radius = 5;
        return _this;
    }
    Needle.prototype.paint = function (context) {
        if (!this.active)
            return;
        context.save();
        context.translate(this.position.x, this.position.y);
        context.rotate(Math.atan2(this.velocity.y, this.velocity.x));
        // 绘制针的阴影
        context.fillStyle = 'rgba(0, 0, 0, 0.3)';
        context.fillRect(-2, 5, 4, 30);
        // 绘制针身
        context.fillStyle = '#c0c0c0';
        context.fillRect(-2, 0, 4, 30);
        // 绘制针尖
        context.fillStyle = '#ff0000';
        context.beginPath();
        context.moveTo(0, 30);
        context.lineTo(-5, 20);
        context.lineTo(5, 20);
        context.closePath();
        context.fill();
        // 闪烁效果
        if (Math.floor(Date.now() / 100) % 2 === 0) {
            context.strokeStyle = '#ffffff';
            context.lineWidth = 2;
            context.strokeRect(-2, 0, 4, 30);
        }
        context.restore();
    };
    Needle.prototype.onCollisionWithPiece = function (piece) {
        var _a;
        if (!this.active)
            return;
        // 分裂数字球
        var splitCountOptions = [2, 4, 8];
        var splitCount = splitCountOptions[Math.floor(Math.random() * splitCountOptions.length)];
        var newN = piece.n / splitCount;
        if (newN < 2)
            return; // 最小数字为2
        // 移除原数字球
        var index = bodies.indexOf(piece);
        if (index > -1) {
            bodies.splice(index, 1);
            constraints = constraints.filter(function (c) { return c.parent != piece; });
            vertices = vertices.filter(function (p) { return p.parent != piece; });
            --count[piece.n];
        }
        // 创建新的数字球
        var directions = [
            new Vec2(1, 0), new Vec2(-1, 0), new Vec2(0, 1), new Vec2(0, -1),
            new Vec2(1, 1), new Vec2(-1, 1), new Vec2(1, -1), new Vec2(-1, -1)
        ];
        // 随机打乱方向
        for (var i = directions.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            _a = [directions[j], directions[i]], directions[i] = _a[0], directions[j] = _a[1];
        }
        for (var i = 0; i < splitCount; i++) {
            var direction = directions[i % directions.length];
            var newX = piece.center.x + direction.x * 20;
            var newY = piece.center.y + direction.y * 20;
            new Piece(newX, newY, newN);
        }
        // 播放音效
        aa.play('new');
        // 针消失
        this.active = false;
    };
    Needle.prototype.onGroundContact = function () {
        this.active = false;
    };
    return Needle;
}(DropObject));
// 重物类
var Weight = /** @class */ (function (_super) {
    __extends(Weight, _super);
    function Weight(x, y) {
        var _this = _super.call(this, DropObjectType.Weight, x, y) || this;
        _this.radius = 30;
        _this.effectTime = 1000; // 1秒
        return _this;
    }
    Weight.prototype.paint = function (context) {
        if (!this.active)
            return;
        context.save();
        context.translate(this.position.x, this.position.y);
        // 绘制重物的阴影
        context.fillStyle = 'rgba(0, 0, 0, 0.3)';
        context.beginPath();
        context.arc(0, 10, this.radius, 0, Math.PI * 2);
        context.fill();
        // 绘制重物
        context.fillStyle = '#808080';
        context.beginPath();
        context.arc(0, 0, this.radius, 0, Math.PI * 2);
        context.fill();
        // 绘制重物纹理
        context.fillStyle = '#606060';
        context.beginPath();
        context.arc(0, 0, this.radius * 0.8, 0, Math.PI * 2);
        context.fill();
        // 闪烁效果
        if (Math.floor(Date.now() / 150) % 2 === 0) {
            context.strokeStyle = '#a0a0a0';
            context.lineWidth = 3;
            context.stroke();
        }
        context.restore();
    };
    Weight.prototype.onCollisionWithPiece = function (piece) {
        if (!this.active)
            return;
        // 数字球数值减半
        var newN = piece.n / 2;
        if (newN >= 2) {
            piece.n = newN;
            piece.r = 40 + 4 * (Math.log2(newN) - 1);
            piece.font = "bold ".concat(0.1 * piece.r + 28, "px 'Segoe UI','Helvetica Neue',sans-serif");
        }
        // 产生冲击波
        var shockwaveRadius = 100;
        for (var _i = 0, bodies_1 = bodies; _i < bodies_1.length; _i++) {
            var other = bodies_1[_i];
            if (other instanceof Piece && other !== piece) {
                var distance = other.center.distance(this.position);
                if (distance <= shockwaveRadius) {
                    var direction = new Vec2();
                    direction.setSubtract(other.center, this.position);
                    direction.multiplyScalar((shockwaveRadius - distance) / shockwaveRadius * 5);
                    for (var _a = 0, _b = other.vertices; _a < _b.length; _a++) {
                        var p = _b[_a];
                        // 使用位置更新模拟速度效果
                        p.position.add(direction);
                    }
                }
            }
        }
        // 播放音效
        aa.play('win');
        // 激活效果（停留1秒）
        this.activateEffect();
    };
    Weight.prototype.onGroundContact = function () {
        // 激活效果（停留1秒）
        this.activateEffect();
    };
    Weight.prototype.updateEffect = function () {
        _super.prototype.updateEffect.call(this);
        if (this.isEffectActive) {
            // 重物落地后不再移动
            this.velocity.set(0, 0);
        }
    };
    return Weight;
}(DropObject));
// 炸弹类
var Bomb = /** @class */ (function (_super) {
    __extends(Bomb, _super);
    function Bomb(x, y) {
        var _this = _super.call(this, DropObjectType.Bomb, x, y) || this;
        _this.radius = 25;
        _this.effectTime = 1000; // 1秒
        _this.exploded = false;
        return _this;
    }
    Bomb.prototype.paint = function (context) {
        if (!this.active)
            return;
        if (this.exploded) {
            // 绘制爆炸特效
            var elapsed = Date.now() - this.spawnTime;
            var progress = elapsed / this.effectTime;
            var explosionRadius = 100 * progress;
            context.save();
            context.translate(this.position.x, this.position.y);
            // 爆炸波纹
            context.strokeStyle = "rgba(255, 165, 0, ".concat(1 - progress, ")");
            context.lineWidth = 5;
            context.beginPath();
            context.arc(0, 0, explosionRadius, 0, Math.PI * 2);
            context.stroke();
            // 爆炸中心
            context.fillStyle = "rgba(255, 0, 0, ".concat(1 - progress, ")");
            context.beginPath();
            context.arc(0, 0, 20 * (1 - progress), 0, Math.PI * 2);
            context.fill();
            context.restore();
        }
        else {
            // 绘制炸弹
            context.save();
            context.translate(this.position.x, this.position.y);
            // 绘制炸弹的阴影
            context.fillStyle = 'rgba(0, 0, 0, 0.3)';
            context.beginPath();
            context.arc(0, 5, this.radius, 0, Math.PI * 2);
            context.fill();
            // 绘制炸弹主体
            context.fillStyle = '#000000';
            context.beginPath();
            context.arc(0, 0, this.radius, 0, Math.PI * 2);
            context.fill();
            // 绘制炸弹条纹
            context.fillStyle = '#ff0000';
            context.fillRect(-this.radius, -5, this.radius * 2, 10);
            // 闪烁效果
            if (Math.floor(Date.now() / 100) % 2 === 0) {
                context.strokeStyle = '#ff0000';
                context.lineWidth = 2;
                context.stroke();
            }
            context.restore();
        }
    };
    Bomb.prototype.onCollisionWithPiece = function (piece) {
        if (this.exploded)
            return;
        this.explode();
    };
    Bomb.prototype.onGroundContact = function () {
        if (this.exploded)
            return;
        this.explode();
    };
    Bomb.prototype.explode = function () {
        this.exploded = true;
        this.activateEffect();
        // 清除周围2倍数字球尺寸范围内的所有数字球
        var baseRadius = 40; // 数字球基础半径
        var explosionRadius = 2 * baseRadius;
        var piecesToRemove = [];
        for (var _i = 0, bodies_2 = bodies; _i < bodies_2.length; _i++) {
            var body = bodies_2[_i];
            if (body instanceof Piece) {
                var distance = body.center.distance(this.position);
                if (distance <= explosionRadius) {
                    piecesToRemove.push(body);
                }
            }
        }
        var _loop_1 = function (piece) {
            var index = bodies.indexOf(piece);
            if (index > -1) {
                bodies.splice(index, 1);
                constraints = constraints.filter(function (c) { return c.parent != piece; });
                vertices = vertices.filter(function (p) { return p.parent != piece; });
                // @ts-ignore - 假设count对象存在且piece.n是有效的键
                if (count[piece.n]) {
                    // @ts-ignore
                    --count[piece.n];
                }
            }
        };
        for (var _a = 0, piecesToRemove_1 = piecesToRemove; _a < piecesToRemove_1.length; _a++) {
            var piece = piecesToRemove_1[_a];
            _loop_1(piece);
        }
        // 产生强力冲击波
        var shockwaveRadius = 4 * baseRadius;
        for (var _b = 0, bodies_3 = bodies; _b < bodies_3.length; _b++) {
            var body = bodies_3[_b];
            if (body instanceof Piece) {
                var distance = body.center.distance(this.position);
                if (distance <= shockwaveRadius) {
                    var direction = new Vec2();
                    direction.setSubtract(body.center, this.position);
                    var length_1 = direction.length();
                    if (length_1 > 0) {
                        direction.multiplyScalar(1 / length_1);
                    }
                    direction.multiplyScalar((shockwaveRadius - distance) / shockwaveRadius * 10);
                    for (var _c = 0, _d = body.vertices; _c < _d.length; _c++) {
                        var p = _d[_c];
                        // 使用位置更新模拟速度效果
                        p.position.add(direction);
                    }
                }
            }
        }
        // 播放音效
        aa.play('win');
    };
    Bomb.prototype.updateEffect = function () {
        _super.prototype.updateEffect.call(this);
        if (this.isEffectActive && !this.exploded) {
            this.explode();
        }
    };
    return Bomb;
}(DropObject));
// 磁铁类
var Magnet = /** @class */ (function (_super) {
    __extends(Magnet, _super);
    function Magnet(x, y) {
        var _this = _super.call(this, DropObjectType.Magnet, x, y) || this;
        _this.radius = 20;
        _this.effectTime = 10000; // 10秒
        return _this;
    }
    Magnet.prototype.paint = function (context) {
        if (!this.active)
            return;
        context.save();
        context.translate(this.position.x, this.position.y);
        // 绘制磁力场范围
        if (this.isEffectActive) {
            var elapsed = Date.now() - this.spawnTime;
            var progress = elapsed / this.effectTime;
            var fieldRadius = 150 + Math.sin(progress * Math.PI * 4) * 10;
            context.strokeStyle = "rgba(0, 0, 255, ".concat(0.5, ")");
            context.lineWidth = 2;
            context.beginPath();
            context.arc(0, 0, fieldRadius, 0, Math.PI * 2);
            context.stroke();
        }
        // 绘制磁铁的阴影
        context.fillStyle = 'rgba(0, 0, 0, 0.3)';
        context.beginPath();
        context.arc(0, 5, this.radius, 0, Math.PI * 2);
        context.fill();
        // 绘制磁铁
        context.fillStyle = '#0000ff';
        context.beginPath();
        context.arc(0, 0, this.radius, 0, Math.PI * 2);
        context.fill();
        // 绘制磁铁两极
        context.fillStyle = '#ffffff';
        context.fillRect(-this.radius * 0.8, -5, this.radius * 0.3, 10);
        context.fillRect(this.radius * 0.5, -5, this.radius * 0.3, 10);
        // 闪烁效果
        if (Math.floor(Date.now() / 200) % 2 === 0) {
            context.strokeStyle = '#00ffff';
            context.lineWidth = 2;
            context.stroke();
        }
        context.restore();
    };
    Magnet.prototype.onCollisionWithPiece = function (piece) {
        if (!this.active)
            return;
        // 磁铁吸附在数字球上
        this.position.setTo(piece.center);
        this.velocity.set(0, 0);
        this.activateEffect();
    };
    Magnet.prototype.onGroundContact = function () {
        // 磁铁吸附在地面上
        this.velocity.set(0, 0);
        this.activateEffect();
    };
    Magnet.prototype.updateEffect = function () {
        _super.prototype.updateEffect.call(this);
        if (this.isEffectActive) {
            // 产生磁力吸引附近数字球
            var magneticRadius = 200;
            for (var _i = 0, bodies_4 = bodies; _i < bodies_4.length; _i++) {
                var body = bodies_4[_i];
                if (body instanceof Piece) {
                    var distance = body.center.distance(this.position);
                    if (distance <= magneticRadius && distance > 0) {
                        var direction = new Vec2();
                        direction.setSubtract(this.position, body.center);
                        direction.multiplyScalar((magneticRadius - distance) / magneticRadius * 0.5);
                        for (var _a = 0, _b = body.vertices; _a < _b.length; _a++) {
                            var p = _b[_a];
                            // 使用位置更新模拟速度效果
                            p.position.add(direction);
                        }
                    }
                }
            }
        }
    };
    return Magnet;
}(DropObject));
// 冰块类
var Ice = /** @class */ (function (_super) {
    __extends(Ice, _super);
    function Ice(x, y) {
        var _this = _super.call(this, DropObjectType.Ice, x, y) || this;
        _this.radius = 20;
        _this.effectTime = 5000; // 5秒
        _this.frozenPiece = null;
        return _this;
    }
    Ice.prototype.paint = function (context) {
        if (!this.active)
            return;
        if (this.isEffectActive && this.frozenPiece) {
            // 绘制冻结效果
            var elapsed = Date.now() - this.spawnTime;
            var progress = elapsed / this.effectTime;
            context.save();
            context.translate(this.frozenPiece.center.x, this.frozenPiece.center.y);
            // 绘制冰晶包裹
            context.strokeStyle = "rgba(0, 255, 255, ".concat(1 - progress, ")");
            context.lineWidth = 3;
            context.beginPath();
            context.arc(0, 0, this.frozenPiece.r + 10, 0, Math.PI * 2);
            context.stroke();
            // 绘制冰晶刺
            for (var i = 0; i < 8; i++) {
                var angle = i * Math.PI / 4;
                var length_2 = 20 + Math.sin(progress * Math.PI * 2) * 5;
                var x1 = Math.cos(angle) * (this.frozenPiece.r + 10);
                var y1 = Math.sin(angle) * (this.frozenPiece.r + 10);
                var x2 = Math.cos(angle) * (this.frozenPiece.r + 10 + length_2);
                var y2 = Math.sin(angle) * (this.frozenPiece.r + 10 + length_2);
                context.beginPath();
                context.moveTo(x1, y1);
                context.lineTo(x2, y2);
                context.stroke();
            }
            context.restore();
        }
        else {
            // 绘制冰块
            context.save();
            context.translate(this.position.x, this.position.y);
            // 绘制冰块的阴影
            context.fillStyle = 'rgba(0, 0, 0, 0.3)';
            context.beginPath();
            context.arc(0, 5, this.radius, 0, Math.PI * 2);
            context.fill();
            // 绘制冰块
            context.fillStyle = 'rgba(173, 216, 230, 0.8)';
            context.beginPath();
            context.arc(0, 0, this.radius, 0, Math.PI * 2);
            context.fill();
            // 绘制冰块纹理
            context.fillStyle = 'rgba(255, 255, 255, 0.5)';
            context.beginPath();
            context.arc(0, 0, this.radius * 0.6, 0, Math.PI * 2);
            context.fill();
            // 闪烁效果
            if (Math.floor(Date.now() / 150) % 2 === 0) {
                context.strokeStyle = '#ffffff';
                context.lineWidth = 2;
                context.stroke();
            }
            context.restore();
        }
    };
    Ice.prototype.onCollisionWithPiece = function (piece) {
        if (!this.active || this.isEffectActive)
            return;
        // 冻结数字球
        this.frozenPiece = piece;
        this.activateEffect();
        // 播放音效
        aa.play('new');
    };
    Ice.prototype.onGroundContact = function () {
        this.active = false;
    };
    Ice.prototype.updateEffect = function () {
        _super.prototype.updateEffect.call(this);
        if (this.isEffectActive && this.frozenPiece) {
            // 冻结期间数字球无法移动
            this.frozenPiece.frozen = true;
            this.frozenPiece.freezeTime = 5000; // 5秒冻结时间
            // 其他数字球碰撞到冻结数字球时会被弹开
            for (var _i = 0, bodies_5 = bodies; _i < bodies_5.length; _i++) {
                var other = bodies_5[_i];
                if (other instanceof Piece && other !== this.frozenPiece) {
                    var distance = other.center.distance(this.frozenPiece.center);
                    if (distance < other.r + this.frozenPiece.r) {
                        var direction = new Vec2();
                        direction.setSubtract(other.center, this.frozenPiece.center);
                        var length_3 = direction.length();
                        if (length_3 > 0) {
                            direction.multiplyScalar(5 / length_3);
                        }
                        else {
                            direction.set(1, 0);
                            direction.multiplyScalar(5);
                        }
                        for (var _a = 0, _b = other.vertices; _a < _b.length; _a++) {
                            var p = _b[_a];
                            // 使用位置更新模拟速度效果
                            p.position.add(direction);
                        }
                    }
                }
            }
        }
    };
    return Ice;
}(DropObject));
// 掉落物体管理器
var DropObjectManager = /** @class */ (function () {
    function DropObjectManager() {
        this.dropObjects = [];
        this.enabled = true;
        this.dropProbability = 0.05; // 5%
        this.maxObjects = 2;
    }
    // 更新所有掉落物体
    DropObjectManager.prototype.update = function () {
        if (!this.enabled)
            return;
        // 尝试生成新的掉落物体
        if (this.dropObjects.length < this.maxObjects && Math.random() < this.dropProbability) {
            this.spawnRandomDropObject();
        }
        // 更新现有掉落物体
        for (var i = this.dropObjects.length - 1; i >= 0; i--) {
            var obj = this.dropObjects[i];
            obj.update();
            obj.updateEffect();
            // 检查与数字球的碰撞
            for (var _i = 0, bodies_6 = bodies; _i < bodies_6.length; _i++) {
                var body = bodies_6[_i];
                if (body instanceof Piece) {
                    var distance = body.center.distance(obj.position);
                    if (distance <= body.r + obj.radius) {
                        obj.onCollisionWithPiece(body);
                    }
                }
            }
            // 移除 inactive 的物体
            if (!obj.active) {
                this.dropObjects.splice(i, 1);
            }
        }
    };
    // 绘制所有掉落物体
    DropObjectManager.prototype.paint = function (context) {
        if (!this.enabled)
            return;
        for (var _i = 0, _a = this.dropObjects; _i < _a.length; _i++) {
            var obj = _a[_i];
            obj.paint(context);
        }
    };
    // 生成随机掉落物体
    DropObjectManager.prototype.spawnRandomDropObject = function () {
        var x = Math.random() * (cwidth - 100) + 50;
        var y = -50;
        var types = [DropObjectType.Needle, DropObjectType.Weight, DropObjectType.Bomb, DropObjectType.Magnet, DropObjectType.Ice];
        var type = types[Math.floor(Math.random() * types.length)];
        var obj;
        switch (type) {
            case DropObjectType.Needle:
                obj = new Needle(x, y);
                break;
            case DropObjectType.Weight:
                obj = new Weight(x, y);
                break;
            case DropObjectType.Bomb:
                obj = new Bomb(x, y);
                break;
            case DropObjectType.Magnet:
                obj = new Magnet(x, y);
                break;
            case DropObjectType.Ice:
                obj = new Ice(x, y);
                break;
        }
        this.dropObjects.push(obj);
    };
    // 设置掉落物体系统启用状态
    DropObjectManager.prototype.setEnabled = function (enabled) {
        this.enabled = enabled;
    };
    // 设置掉落概率
    DropObjectManager.prototype.setDropProbability = function (probability) {
        this.dropProbability = Math.max(0.01, Math.min(1, probability));
    };
    return DropObjectManager;
}());
// 创建掉落物体管理器实例
var dropObjectManager = new DropObjectManager();
