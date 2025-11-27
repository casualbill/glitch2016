"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.dropObjectManager = exports.DropObjectManager = exports.Teleport = exports.Double = exports.Shield = exports.Fire = exports.Ice = exports.Magnet = exports.Bomb = exports.Weight = exports.Needle = exports.DropObject = exports.DropObjectType = void 0;
// 掉落物体类型枚举
var DropObjectType;
(function (DropObjectType) {
    DropObjectType[DropObjectType["Needle"] = 0] = "Needle";
    DropObjectType[DropObjectType["Weight"] = 1] = "Weight";
    DropObjectType[DropObjectType["Bomb"] = 2] = "Bomb";
    DropObjectType[DropObjectType["Magnet"] = 3] = "Magnet";
    DropObjectType[DropObjectType["Ice"] = 4] = "Ice";
    DropObjectType[DropObjectType["Fire"] = 5] = "Fire";
    DropObjectType[DropObjectType["Shield"] = 6] = "Shield";
    DropObjectType[DropObjectType["Double"] = 7] = "Double";
    DropObjectType[DropObjectType["Teleport"] = 8] = "Teleport";
})(DropObjectType || (exports.DropObjectType = DropObjectType = {}));
// 掉落物体基类
var DropObject = /** @class */ (function (_super) {
    __extends(DropObject, _super);
    function DropObject(x, y, type, r) {
        if (r === void 0) { r = 20; }
        var _this = _super.call(this, 1) || this;
        _this.type = type;
        _this.r = r;
        _this.active = true;
        _this.lifetime = 0;
        _this.maxLifetime = 0;
        _this.frozen = false;
        // 创建圆形物体的顶点
        var nPoints = 8;
        var aStep = 2 * Math.PI / nPoints;
        for (var i = 0; i < nPoints; ++i) {
            var a = i * aStep;
            new Point(_this, x + _this.r * Math.cos(a), y + _this.r * Math.sin(a));
        }
        // 创建约束
        for (var i = 0; i < nPoints - 1; ++i) {
            for (var j = i + 1; j < nPoints; ++j) {
                new Constraint(_this, _this.vertices[i], _this.vertices[j], 0.005, j == i + 1);
            }
        }
        _this.boundingBox();
        bodies.push(_this);
        return _this;
    }
    // 更新物体状态
    DropObject.prototype.update = function () {
        if (!this.active || this.frozen)
            return;
        this.lifetime++;
        // 检查是否超出屏幕底部
        if (this.center.y > cheight + this.r) {
            this.destroy();
            return;
        }
        // 检查是否达到最大生命周期
        if (this.maxLifetime > 0 && this.lifetime >= this.maxLifetime) {
            this.destroy();
            return;
        }
        // 处理与数字球的碰撞
        this.checkCollisions();
        // 执行特殊效果
        this.applyEffect();
    };
    // 检查与数字球的碰撞
    DropObject.prototype.checkCollisions = function () {
        for (var i = 3; i < bodies.length; ++i) {
            var b = bodies[i];
            if (b instanceof DropObject)
                continue;
            // 简单的圆形碰撞检测
            var distance = this.center.distance(b.center);
            if (distance < this.r + b.r) {
                this.onCollision(b);
                break;
            }
        }
    };
    // 销毁物体
    DropObject.prototype.destroy = function () {
        var _this = this;
        this.active = false;
        constraints = constraints.filter(function (c) { return c.parent != _this; });
        vertices = vertices.filter(function (p) { return p.parent != _this; });
        var index = bodies.indexOf(this);
        if (index > -1) {
            bodies.splice(index, 1);
        }
    };
    return DropObject;
}(Body));
exports.DropObject = DropObject;
// 针类
var Needle = /** @class */ (function (_super) {
    __extends(Needle, _super);
    function Needle(x, y) {
        return _super.call(this, x, y, DropObjectType.Needle, 15) || this;
    }
    Needle.prototype.onCollision = function (piece) {
        // 分裂数字球
        this.splitPiece(piece);
        // 播放音效
        aa.play('die');
        // 销毁针
        this.destroy();
    };
    Needle.prototype.applyEffect = function () {
        // 针没有持续效果
    };
    // 分裂数字球
    Needle.prototype.splitPiece = function (piece) {
        var x = piece.center.x;
        var y = piece.center.y;
        var n = piece.n;
        // 随机选择分裂数量（2、4或8）
        var splitCount = Math.pow(2, Math.floor(Math.random() * 3) + 1);
        var newN = n / splitCount;
        // 移除原数字球
        constraints = constraints.filter(function (c) { return c.parent != piece; });
        vertices = vertices.filter(function (p) { return p.parent != piece; });
        var index = bodies.indexOf(piece);
        if (index > -1) {
            bodies.splice(index, 1);
        }
        --count[n];
        // 创建新的数字球
        var angleStep = 2 * Math.PI / splitCount;
        for (var i = 0; i < splitCount; ++i) {
            var angle = i * angleStep + Math.random() * 0.5;
            var newX = x + piece.r * Math.cos(angle);
            var newY = y + piece.r * Math.sin(angle);
            new Piece(newX, newY, newN);
        }
    };
    Needle.prototype.paint = function (context) {
        if (!this.active)
            return;
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#FF0000';
        context.fill();
        context.strokeStyle = '#8B0000';
        context.lineWidth = 2;
        context.stroke();
        // 绘制针的尖端
        context.beginPath();
        context.moveTo(this.center.x, this.center.y - this.r);
        context.lineTo(this.center.x - 5, this.center.y + this.r);
        context.lineTo(this.center.x + 5, this.center.y + this.r);
        context.closePath();
        context.fillStyle = '#FF4444';
        context.fill();
    };
    return Needle;
}(DropObject));
exports.Needle = Needle;
// 重物类
var Weight = /** @class */ (function (_super) {
    __extends(Weight, _super);
    function Weight(x, y) {
        var _this = _super.call(this, x, y, DropObjectType.Weight, 30) || this;
        _this.hasCollided = false;
        _this.maxLifetime = 60; // 1秒后消失（假设60fps）
        return _this;
    }
    Weight.prototype.onCollision = function (piece) {
        if (this.hasCollided)
            return;
        this.hasCollided = true;
        // 数字球数值减半
        piece.n = Math.floor(piece.n / 2);
        if (piece.n < 2) {
            // 如果数值小于2，销毁数字球
            constraints = constraints.filter(function (c) { return c.parent != piece; });
            vertices = vertices.filter(function (p) { return p.parent != piece; });
            var index = bodies.indexOf(piece);
            if (index > -1) {
                bodies.splice(index, 1);
            }
            --count[piece.n * 2];
            aa.play('die');
        }
        else {
            // 更新数字球的半径和字体
            piece.r = 40 + 4 * (Math.log2(piece.n) - 1);
            piece.font = "bold ".concat(0.1 * piece.r + 28, "px 'Segoe UI','Helvetica Neue',sans-serif");
            aa.play('bip');
        }
        // 产生冲击波
        this.createShockwave(piece.center, 100);
    };
    Weight.prototype.applyEffect = function () {
        // 重物没有持续效果
    };
    // 创建冲击波
    Weight.prototype.createShockwave = function (center, radius) {
        for (var i = 3; i < bodies.length; ++i) {
            var b = bodies[i];
            if (b instanceof DropObject)
                continue;
            var distance = center.distance(b.center);
            if (distance < radius) {
                // 计算推力方向和大小
                var dx = b.center.x - center.x;
                var dy = b.center.y - center.y;
                var force = (1 - distance / radius) * 10;
                var angle = Math.atan2(dy, dx);
                // 应用推力
                for (var _i = 0, _a = b.positions; _i < _a.length; _i++) {
                    var p = _a[_i];
                    p.x += Math.cos(angle) * force;
                    p.y += Math.sin(angle) * force;
                }
            }
        }
    };
    Weight.prototype.paint = function (context) {
        if (!this.active)
            return;
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#808080';
        context.fill();
        context.strokeStyle = '#404040';
        context.lineWidth = 3;
        context.stroke();
        // 绘制重物的纹理
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r * 0.7, 0, 2 * Math.PI);
        context.strokeStyle = '#606060';
        context.lineWidth = 2;
        context.stroke();
    };
    return Weight;
}(DropObject));
exports.Weight = Weight;
// 炸弹类
var Bomb = /** @class */ (function (_super) {
    __extends(Bomb, _super);
    function Bomb(x, y) {
        var _this = _super.call(this, x, y, DropObjectType.Bomb, 25) || this;
        _this.hasExploded = false;
        return _this;
    }
    Bomb.prototype.onCollision = function (piece) {
        if (this.hasExploded)
            return;
        this.explode();
    };
    Bomb.prototype.applyEffect = function () {
        // 检查是否接触地面
        if (this.center.y >= cheight - this.r && !this.hasExploded) {
            this.explode();
        }
    };
    // 爆炸
    Bomb.prototype.explode = function () {
        this.hasExploded = true;
        // 播放音效
        aa.play('die');
        // 清除周围的数字球
        var explosionRadius = 100; // 2倍数字球尺寸（假设数字球半径为50）
        var _loop_1 = function (i) {
            var b = bodies[i];
            var distance = this_1.center.distance(b.center);
            if (distance < explosionRadius) {
                constraints = constraints.filter(function (c) { return c.parent != b; });
                vertices = vertices.filter(function (p) { return p.parent != b; });
                bodies.splice(i, 1);
                --count[b.n];
            }
        };
        var this_1 = this;
        for (var i = bodies.length - 1; i >= 3; --i) {
            _loop_1(i);
        }
        // 产生强力冲击波
        this.createShockwave(this.center, explosionRadius * 2);
        // 销毁炸弹
        this.destroy();
    };
    // 创建冲击波
    Bomb.prototype.createShockwave = function (center, radius) {
        for (var i = 3; i < bodies.length; ++i) {
            var b = bodies[i];
            if (b instanceof DropObject)
                continue;
            var distance = center.distance(b.center);
            if (distance < radius) {
                // 计算推力方向和大小
                var dx = b.center.x - center.x;
                var dy = b.center.y - center.y;
                var force = (1 - distance / radius) * 20;
                var angle = Math.atan2(dy, dx);
                // 应用推力
                for (var _i = 0, _a = b.positions; _i < _a.length; _i++) {
                    var p = _a[_i];
                    p.x += Math.cos(angle) * force;
                    p.y += Math.sin(angle) * force;
                }
            }
        }
    };
    Bomb.prototype.paint = function (context) {
        if (!this.active)
            return;
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#FF4444';
        context.fill();
        context.strokeStyle = '#8B0000';
        context.lineWidth = 3;
        context.stroke();
        // 绘制炸弹的引信
        context.beginPath();
        context.moveTo(this.center.x, this.center.y - this.r);
        context.lineTo(this.center.x - 5, this.center.y - this.r - 10);
        context.strokeStyle = '#FF8800';
        context.lineWidth = 2;
        context.stroke();
        // 绘制引信的火花
        if (Math.random() > 0.5) {
            context.beginPath();
            context.arc(this.center.x - 5, this.center.y - this.r - 10, 3, 0, 2 * Math.PI);
            context.fillStyle = '#FFFF00';
            context.fill();
        }
    };
    return Bomb;
}(DropObject));
exports.Bomb = Bomb;
// 磁铁类
var Magnet = /** @class */ (function (_super) {
    __extends(Magnet, _super);
    function Magnet(x, y) {
        var _this = _super.call(this, x, y, DropObjectType.Magnet, 25) || this;
        _this.magneticFieldRadius = 150;
        _this.maxLifetime = 600; // 10秒后消失（假设60fps）
        return _this;
    }
    Magnet.prototype.onCollision = function (piece) {
        // 磁铁吸附在数字球上
        this.center.setTo(piece.center);
    };
    Magnet.prototype.applyEffect = function () {
        // 吸引附近的数字球
        for (var i = 3; i < bodies.length; ++i) {
            var b = bodies[i];
            if (b instanceof DropObject)
                continue;
            var distance = this.center.distance(b.center);
            if (distance < this.magneticFieldRadius && distance > 0) {
                // 计算吸引力方向和大小
                var dx = this.center.x - b.center.x;
                var dy = this.center.y - b.center.y;
                var force = (1 - distance / this.magneticFieldRadius) * 0.5;
                var angle = Math.atan2(dy, dx);
                // 应用吸引力
                for (var _i = 0, _a = b.positions; _i < _a.length; _i++) {
                    var p = _a[_i];
                    p.x += Math.cos(angle) * force;
                    p.y += Math.sin(angle) * force;
                }
            }
        }
    };
    Magnet.prototype.paint = function (context) {
        if (!this.active)
            return;
        // 绘制磁场范围（半透明圆圈）
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.magneticFieldRadius, 0, 2 * Math.PI);
        context.fillStyle = 'rgba(0, 255, 255, 0.1)';
        context.fill();
        context.strokeStyle = 'rgba(0, 255, 255, 0.3)';
        context.lineWidth = 2;
        context.stroke();
        // 绘制磁铁
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#00FFFF';
        context.fill();
        context.strokeStyle = '#0080FF';
        context.lineWidth = 3;
        context.stroke();
        // 绘制磁铁的南北极
        context.beginPath();
        context.arc(this.center.x - this.r * 0.3, this.center.y, this.r * 0.4, 0, 2 * Math.PI);
        context.fillStyle = '#FF0000';
        context.fill();
        context.beginPath();
        context.arc(this.center.x + this.r * 0.3, this.center.y, this.r * 0.4, 0, 2 * Math.PI);
        context.fillStyle = '#0000FF';
        context.fill();
    };
    return Magnet;
}(DropObject));
exports.Magnet = Magnet;
// 冰块类
var Ice = /** @class */ (function (_super) {
    __extends(Ice, _super);
    function Ice(x, y) {
        var _this = _super.call(this, x, y, DropObjectType.Ice, 25) || this;
        _this.hasFrozen = false;
        return _this;
    }
    Ice.prototype.onCollision = function (piece) {
        if (this.hasFrozen)
            return;
        this.hasFrozen = true;
        // 冻结数字球
        this.freezePiece(piece);
        // 播放音效
        aa.play('bip');
        // 销毁冰块
        this.destroy();
    };
    Ice.prototype.applyEffect = function () {
        // 冰块没有持续效果
    };
    // 冻结数字球
    Ice.prototype.freezePiece = function (piece) {
        // 为数字球添加冻结属性
        piece.frozen = true;
        piece.freezeTime = 300; // 5秒后解冻（假设60fps）
        // 保存原始颜色
        piece.originalColor = FILL_COLOR[piece.n];
        // 更改数字球颜色为冰蓝色
        FILL_COLOR[piece.n] = '#87CEEB';
        // 冻结数字球，使其无法移动
        for (var _i = 0, _a = piece.vertices; _i < _a.length; _i++) {
            var p = _a[_i];
            p.frozen = true;
        }
    };
    Ice.prototype.paint = function (context) {
        if (!this.active)
            return;
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#87CEEB';
        context.fill();
        context.strokeStyle = '#4682B4';
        context.lineWidth = 3;
        context.stroke();
        // 绘制冰块的纹理
        context.beginPath();
        context.moveTo(this.center.x - this.r * 0.5, this.center.y - this.r * 0.5);
        context.lineTo(this.center.x + this.r * 0.5, this.center.y + this.r * 0.5);
        context.moveTo(this.center.x + this.r * 0.5, this.center.y - this.r * 0.5);
        context.lineTo(this.center.x - this.r * 0.5, this.center.y + this.r * 0.5);
        context.strokeStyle = '#B0C4DE';
        context.lineWidth = 2;
        context.stroke();
    };
    return Ice;
}(DropObject));
exports.Ice = Ice;
// 火焰类
var Fire = /** @class */ (function (_super) {
    __extends(Fire, _super);
    function Fire(x, y) {
        var _this = _super.call(this, x, y, DropObjectType.Fire, 25) || this;
        _this.hasIgnited = false;
        return _this;
    }
    Fire.prototype.onCollision = function (piece) {
        if (this.hasIgnited)
            return;
        this.hasIgnited = true;
        // 点燃数字球
        this.ignitePiece(piece);
        // 播放音效
        aa.play('bip');
        // 销毁火焰
        this.destroy();
    };
    Fire.prototype.applyEffect = function () {
        // 火焰没有持续效果
    };
    // 点燃数字球
    Fire.prototype.ignitePiece = function (piece) {
        // 为数字球添加燃烧属性
        piece.burning = true;
        piece.burnTime = 180; // 3秒后爆炸（假设60fps）
        piece.burnDamage = 1; // 每秒减少1点生命值
        // 保存原始颜色
        piece.originalColor = FILL_COLOR[piece.n];
        // 更改数字球颜色为火焰色
        FILL_COLOR[piece.n] = '#FF6F00';
    };
    Fire.prototype.paint = function (context) {
        if (!this.active)
            return;
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#FF6F00';
        context.fill();
        context.strokeStyle = '#E65100';
        context.lineWidth = 3;
        context.stroke();
        // 绘制火焰的纹理
        context.beginPath();
        context.moveTo(this.center.x, this.center.y - this.r);
        context.lineTo(this.center.x - 8, this.center.y - 3);
        context.lineTo(this.center.x - 5, this.center.y + this.r * 0.7);
        context.lineTo(this.center.x + 5, this.center.y + this.r * 0.7);
        context.lineTo(this.center.x + 8, this.center.y - 3);
        context.closePath();
        context.fillStyle = '#FFA726';
        context.fill();
    };
    return Fire;
}(DropObject));
exports.Fire = Fire;
// 护盾类
var Shield = /** @class */ (function (_super) {
    __extends(Shield, _super);
    function Shield(x, y) {
        var _this = _super.call(this, x, y, DropObjectType.Shield, 25) || this;
        _this.hasProtected = false;
        return _this;
    }
    Shield.prototype.onCollision = function (piece) {
        if (this.hasProtected)
            return;
        this.hasProtected = true;
        // 为数字球添加护盾
        this.addShield(piece);
        // 播放音效
        aa.play('bip');
        // 销毁护盾
        this.destroy();
    };
    Shield.prototype.applyEffect = function () {
        // 护盾没有持续效果
    };
    // 为数字球添加护盾
    Shield.prototype.addShield = function (piece) {
        // 为数字球添加护盾属性
        piece.shielded = true;
        piece.shieldTime = 240; // 4秒后消失（假设60fps）
        piece.shieldStrength = 1; // 可以承受1次伤害
        // 保存原始颜色
        piece.originalColor = FILL_COLOR[piece.n];
        // 更改数字球颜色为护盾色
        FILL_COLOR[piece.n] = '#9C27B0';
    };
    Shield.prototype.paint = function (context) {
        if (!this.active)
            return;
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#9C27B0';
        context.fill();
        context.strokeStyle = '#6A1B9A';
        context.lineWidth = 3;
        context.stroke();
        // 绘制护盾的纹理
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r * 0.6, 0, 2 * Math.PI);
        context.strokeStyle = '#BA68C8';
        context.lineWidth = 2;
        context.stroke();
        context.beginPath();
        context.moveTo(this.center.x - this.r * 0.8, this.center.y);
        context.lineTo(this.center.x + this.r * 0.8, this.center.y);
        context.moveTo(this.center.x, this.center.y - this.r * 0.8);
        context.lineTo(this.center.x, this.center.y + this.r * 0.8);
        context.strokeStyle = '#BA68C8';
        context.lineWidth = 2;
        context.stroke();
    };
    return Shield;
}(DropObject));
exports.Shield = Shield;
// 翻倍类
var Double = /** @class */ (function (_super) {
    __extends(Double, _super);
    function Double(x, y) {
        var _this = _super.call(this, x, y, DropObjectType.Double, 25) || this;
        _this.hasDoubled = false;
        return _this;
    }
    Double.prototype.onCollision = function (piece) {
        if (this.hasDoubled)
            return;
        this.hasDoubled = true;
        // 使数字球翻倍
        this.doublePiece(piece);
        // 播放音效
        aa.play('bip');
        // 销毁翻倍道具
        this.destroy();
    };
    Double.prototype.applyEffect = function () {
        // 翻倍道具没有持续效果
    };
    // 使数字球翻倍
    Double.prototype.doublePiece = function (piece) {
        var newN = piece.n * 2;
        // 创建新的数字球
        var newPiece = new Piece(piece.center.x, piece.center.y, newN);
        // 移除旧的数字球
        constraints = constraints.filter(function (c) { return c.parent != piece; });
        vertices = vertices.filter(function (p) { return p.parent != piece; });
        var index = bodies.indexOf(piece);
        if (index > -1) {
            bodies.splice(index, 1);
        }
        --count[piece.n];
        // 检查是否达到2048
        if (newN === 2048) {
            gameover();
        }
    };
    Double.prototype.paint = function (context) {
        if (!this.active)
            return;
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#388E3C';
        context.fill();
        context.strokeStyle = '#2E7D32';
        context.lineWidth = 3;
        context.stroke();
        // 绘制翻倍的纹理
        context.beginPath();
        context.moveTo(this.center.x - this.r * 0.5, this.center.y - this.r * 0.3);
        context.lineTo(this.center.x - this.r * 0.2, this.center.y - this.r * 0.3);
        context.lineTo(this.center.x - this.r * 0.2, this.center.y - this.r * 0.6);
        context.lineTo(this.center.x + this.r * 0.2, this.center.y - this.r * 0.6);
        context.lineTo(this.center.x + this.r * 0.2, this.center.y - this.r * 0.3);
        context.lineTo(this.center.x + this.r * 0.5, this.center.y - this.r * 0.3);
        context.lineTo(this.center.x + this.r * 0.5, this.center.y + this.r * 0.3);
        context.lineTo(this.center.x + this.r * 0.2, this.center.y + this.r * 0.3);
        context.lineTo(this.center.x + this.r * 0.2, this.center.y + this.r * 0.6);
        context.lineTo(this.center.x - this.r * 0.2, this.center.y + this.r * 0.6);
        context.lineTo(this.center.x - this.r * 0.2, this.center.y + this.r * 0.3);
        context.lineTo(this.center.x - this.r * 0.5, this.center.y + this.r * 0.3);
        context.closePath();
        context.fillStyle = '#66BB6A';
        context.fill();
    };
    return Double;
}(DropObject));
exports.Double = Double;
// 传送类
var Teleport = /** @class */ (function (_super) {
    __extends(Teleport, _super);
    function Teleport(x, y) {
        var _this = _super.call(this, x, y, DropObjectType.Teleport, 25) || this;
        _this.hasTeleported = false;
        return _this;
    }
    Teleport.prototype.onCollision = function (piece) {
        if (this.hasTeleported)
            return;
        this.hasTeleported = true;
        // 传送数字球
        this.teleportPiece(piece);
        // 播放音效
        aa.play('bip');
        // 销毁传送道具
        this.destroy();
    };
    Teleport.prototype.applyEffect = function () {
        // 传送道具没有持续效果
    };
    // 传送数字球
    Teleport.prototype.teleportPiece = function (piece) {
        // 随机选择一个新位置
        var minX = 50;
        var maxX = cwidth - 50;
        var minY = 50;
        var maxY = cheight - 50;
        var newX = minX + Math.random() * (maxX - minX);
        var newY = minY + Math.random() * (maxY - minY);
        // 移动数字球
        var dx = newX - piece.center.x;
        var dy = newY - piece.center.y;
        for (var _i = 0, _a = piece.vertices; _i < _a.length; _i++) {
            var p = _a[_i];
            p.position.x += dx;
            p.position.y += dy;
        }
    };
    Teleport.prototype.paint = function (context) {
        if (!this.active)
            return;
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI);
        context.fillStyle = '#00BCD4';
        context.fill();
        context.strokeStyle = '#0097A7';
        context.lineWidth = 3;
        context.stroke();
        // 绘制传送的纹理
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r * 0.7, 0, 2 * Math.PI);
        context.strokeStyle = '#4DD0E1';
        context.lineWidth = 2;
        context.stroke();
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.r * 0.4, 0, 2 * Math.PI);
        context.fillStyle = '#80DEEA';
        context.fill();
    };
    return Teleport;
}(DropObject));
exports.Teleport = Teleport;
// 掉落物体管理器
var DropObjectManager = /** @class */ (function () {
    function DropObjectManager() {
        this.dropObjects = [];
        this.dropEnabled = true;
        this.dropFrequency = 5; // 默认5%
        this.lastDropTime = 0;
    }
    DropObjectManager.getInstance = function () {
        if (!DropObjectManager.instance) {
            DropObjectManager.instance = new DropObjectManager();
        }
        return DropObjectManager.instance;
    };
    // 更新所有掉落物体
    DropObjectManager.prototype.update = function () {
        // 更新现有掉落物体
        for (var i = this.dropObjects.length - 1; i >= 0; --i) {
            var dropObject = this.dropObjects[i];
            dropObject.update();
            if (!dropObject.active) {
                this.dropObjects.splice(i, 1);
            }
        }
        // 检查是否需要生成新的掉落物体
        this.checkDrop();
        // 检查数字球的冻结状态
        this.checkFrozenPieces();
    };
    // 检查是否需要生成新的掉落物体
    DropObjectManager.prototype.checkDrop = function () {
        if (!this.dropEnabled)
            return;
        // 限制同时存在的掉落物体数量
        if (this.dropObjects.length >= 2)
            return;
        // 随机生成掉落物体
        var random = Math.random() * 100;
        if (random < this.dropFrequency) {
            this.spawnDropObject();
        }
    };
    // 生成掉落物体
    DropObjectManager.prototype.spawnDropObject = function () {
        var x = Math.random() * (cwidth - 100) + 50;
        var y = -50;
        // 根据游戏进度调整掉落物体类型的概率
        var gameProgress = this.calculateGameProgress();
        var randomType;
        // 基础类型（高概率）
        var basicTypes = [DropObjectType.Needle, DropObjectType.Weight, DropObjectType.Ice];
        // 高级类型（中概率）
        var advancedTypes = [DropObjectType.Bomb, DropObjectType.Magnet];
        // 稀有类型（低概率）
        var rareTypes = [DropObjectType.Fire, DropObjectType.Shield, DropObjectType.Double, DropObjectType.Teleport];
        var random = Math.random();
        if (random < 0.6) {
            randomType = basicTypes[Math.floor(Math.random() * basicTypes.length)];
        }
        else if (random < 0.9) {
            randomType = advancedTypes[Math.floor(Math.random() * advancedTypes.length)];
        }
        else {
            randomType = rareTypes[Math.floor(Math.random() * rareTypes.length)];
        }
        var dropObject;
        switch (randomType) {
            case DropObjectType.Needle:
                dropObject = new Needle(x, y);
                break;
            case DropObjectType.Weight:
                dropObject = new Weight(x, y);
                break;
            case DropObjectType.Bomb:
                dropObject = new Bomb(x, y);
                break;
            case DropObjectType.Magnet:
                dropObject = new Magnet(x, y);
                break;
            case DropObjectType.Ice:
                dropObject = new Ice(x, y);
                break;
            case DropObjectType.Fire:
                dropObject = new Fire(x, y);
                break;
            case DropObjectType.Shield:
                dropObject = new Shield(x, y);
                break;
            case DropObjectType.Double:
                dropObject = new Double(x, y);
                break;
            case DropObjectType.Teleport:
                dropObject = new Teleport(x, y);
                break;
            default:
                dropObject = new Needle(x, y);
        }
        this.dropObjects.push(dropObject);
    };
    // 计算游戏进度
    DropObjectManager.prototype.calculateGameProgress = function () {
        var maxNumber = 2;
        var totalPieces = 0;
        for (var _i = 0, bodies_1 = bodies; _i < bodies_1.length; _i++) {
            var body = bodies_1[_i];
            if (body instanceof Piece) {
                totalPieces++;
                if (body.n > maxNumber) {
                    maxNumber = body.n;
                }
            }
        }
        // 进度范围 0-1
        return Math.log2(maxNumber) / 11; // 2048是2^11
    };
    // 检查数字球的冻结状态
    DropObjectManager.prototype.checkFrozenPieces = function () {
        for (var i = 3; i < bodies.length; ++i) {
            var b = bodies[i];
            if (b.frozen && b.freezeTime > 0) {
                b.freezeTime--;
                if (b.freezeTime <= 0) {
                    // 解冻数字球
                    b.frozen = false;
                    FILL_COLOR[b.n] = b.originalColor;
                    // 恢复数字球的移动能力
                    for (var _i = 0, _a = b.vertices; _i < _a.length; _i++) {
                        var p = _a[_i];
                        p.frozen = false;
                    }
                }
            }
        }
    };
    // 绘制所有掉落物体
    DropObjectManager.prototype.paint = function (context) {
        for (var _i = 0, _a = this.dropObjects; _i < _a.length; _i++) {
            var dropObject = _a[_i];
            dropObject.paint(context);
        }
    };
    // 设置掉落物体系统是否启用
    DropObjectManager.prototype.setDropEnabled = function (enabled) {
        this.dropEnabled = enabled;
    };
    // 设置掉落频率
    DropObjectManager.prototype.setDropFrequency = function (frequency) {
        this.dropFrequency = Math.max(1, Math.min(100, frequency));
    };
    // 清除所有掉落物体
    DropObjectManager.prototype.clear = function () {
        for (var _i = 0, _a = this.dropObjects; _i < _a.length; _i++) {
            var dropObject = _a[_i];
            dropObject.destroy();
        }
        this.dropObjects = [];
    };
    return DropObjectManager;
}());
exports.DropObjectManager = DropObjectManager;
// 导出管理器实例
exports.dropObjectManager = DropObjectManager.getInstance();
