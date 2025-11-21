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
var _a;
var PowerUpType;
(function (PowerUpType) {
    PowerUpType["Explosion"] = "explosion";
    PowerUpType["Shrink"] = "shrink";
    PowerUpType["ExtendCouch"] = "extendCouch";
    PowerUpType["Float"] = "float";
    PowerUpType["SpeedUp"] = "speedUp";
})(PowerUpType || (PowerUpType = {}));
var PowerUp = /** @class */ (function (_super) {
    __extends(PowerUp, _super);
    function PowerUp(x, y, type) {
        var _this = _super.call(this, 0.5) || this;
        _this.type = type;
        _this.config = powerUpConfigs[type];
        _this.color = _this.config.color;
        _this.icon = _this.config.icon;
        _this.rotation = Math.random() * Math.PI * 2;
        _this.rotationSpeed = (Math.random() - 0.5) * 0.1;
        _this.fallSpeed = 0.5;
        _this.collected = false;
        // 创建道具的形状（六边形）
        var nPoints = 6;
        var aStep = 2 * Math.PI / nPoints;
        var radius = 25;
        for (var i = 0; i < nPoints; ++i) {
            var a = i * aStep;
            new Point(_this, x + radius * Math.cos(a), y + radius * Math.sin(a));
        }
        for (var i = 0; i < nPoints - 1; ++i) {
            for (var j = i + 1; j < nPoints; ++j) {
                new Constraint(_this, _this.vertices[i], _this.vertices[j], 0.01, j == i + 1);
            }
        }
        _this.boundingBox();
        powerUps.push(_this);
        return _this;
    }
    PowerUp.prototype.integrate = function () {
        if (this.collected)
            return;
        // 缓慢旋转
        this.rotation += this.rotationSpeed;
        // 缓慢下落
        for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
            var p = _a[_i];
            p.position.y += this.fallSpeed;
        }
        // 检查是否超出屏幕
        if (this.center.y > cheight + 50) {
            this.remove();
        }
    };
    PowerUp.prototype.paint = function (context) {
        if (this.collected)
            return;
        context.save();
        context.translate(this.center.x, this.center.y);
        context.rotate(this.rotation);
        // 绘制六边形
        context.beginPath();
        context.moveTo(25, 0);
        for (var i = 1; i < 6; ++i) {
            var angle = (i * Math.PI * 2) / 6;
            context.lineTo(25 * Math.cos(angle), 25 * Math.sin(angle));
        }
        context.closePath();
        context.fillStyle = this.color;
        context.fill();
        context.strokeStyle = '#fff';
        context.lineWidth = 3;
        context.stroke();
        // 绘制图标
        context.fillStyle = '#fff';
        context.font = 'bold 24px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(this.icon, 0, 0);
        context.restore();
        this.drag();
    };
    PowerUp.prototype.drag = function () {
        if (pointer.dragging && !draggingPoint &&
            context.isPointInPath(pointer.x, pointer.y)) {
            // 拾取道具
            this.collect();
        }
    };
    PowerUp.prototype.collect = function () {
        this.collected = true;
        aa.play('new');
        playerPowerUps.addPowerUp(this.type);
        this.remove();
    };
    PowerUp.prototype.remove = function () {
        var _this = this;
        // 从数组中移除
        powerUps = powerUps.filter(function (p) { return p !== _this; });
        vertices = vertices.filter(function (v) { return v.parent !== _this; });
        constraints = constraints.filter(function (c) { return c.parent !== _this; });
    };
    return PowerUp;
}(Body));
// 道具配置
var powerUpConfigs = (_a = {},
    _a[PowerUpType.Explosion] = {
        type: PowerUpType.Explosion,
        color: '#FF5252',
        icon: '💥',
        duration: 0.5,
        effect: function () {
            var effect = {
                duration: 0.5,
                remainingTime: 0.5,
                type: PowerUpType.Explosion,
                apply: function () { },
                remove: function () { },
                update: function (dt) {
                    effect.remainingTime -= dt;
                }
            };
            return effect;
        }
    },
    _a[PowerUpType.Shrink] = {
        type: PowerUpType.Shrink,
        color: '#2196F3',
        icon: '🔍',
        duration: 10,
        effect: function () {
            var originalRadii = {};
            var effect = {
                duration: 10,
                remainingTime: 10,
                type: PowerUpType.Shrink,
                apply: function () {
                    // 缩小所有数字球
                    for (var _i = 0, bodies_1 = bodies; _i < bodies_1.length; _i++) {
                        var body = bodies_1[_i];
                        if (body instanceof Piece) {
                            originalRadii[body.n] = body.r;
                            body.r *= 0.7;
                        }
                    }
                },
                remove: function () {
                    // 恢复原尺寸
                    for (var _i = 0, bodies_2 = bodies; _i < bodies_2.length; _i++) {
                        var body = bodies_2[_i];
                        if (body instanceof Piece && originalRadii[body.n]) {
                            body.r = originalRadii[body.n];
                        }
                    }
                },
                update: function (dt) {
                    effect.remainingTime -= dt;
                }
            };
            return effect;
        }
    },
    _a[PowerUpType.ExtendCouch] = {
        type: PowerUpType.ExtendCouch,
        color: '#4CAF50',
        icon: '🛋️',
        duration: 10,
        effect: function () {
            var originalWidth = null;
            var effect = {
                duration: 10,
                remainingTime: 10,
                type: PowerUpType.ExtendCouch,
                apply: function () {
                    if (couch) {
                        originalWidth = couch.positions[3].x - couch.positions[0].x;
                        // 加长沙发
                        var extendAmount = originalWidth * 0.3;
                        couch.positions[1].x += extendAmount * 0.5;
                        couch.positions[2].x += extendAmount * 0.5;
                        couch.positions[3].x += extendAmount;
                    }
                },
                remove: function () {
                    if (couch && originalWidth) {
                        // 恢复原长度
                        var extendAmount = (couch.positions[3].x - couch.positions[0].x) - originalWidth;
                        couch.positions[1].x -= extendAmount * 0.5;
                        couch.positions[2].x -= extendAmount * 0.5;
                        couch.positions[3].x -= extendAmount;
                    }
                },
                update: function (dt) {
                    effect.remainingTime -= dt;
                }
            };
            return effect;
        }
    },
    _a[PowerUpType.Float] = {
        type: PowerUpType.Float,
        color: '#9C27B0',
        icon: '🎈',
        duration: 8,
        effect: function () {
            var effect = {
                duration: 8,
                remainingTime: 8,
                type: PowerUpType.Float,
                apply: function () {
                    // 减少重力
                    playerPowerUps.gravityMultiplier *= 0.2;
                },
                remove: function () {
                    // 恢复原重力
                    playerPowerUps.gravityMultiplier /= 0.2;
                },
                update: function (dt) {
                    effect.remainingTime -= dt;
                }
            };
            return effect;
        }
    },
    _a[PowerUpType.SpeedUp] = {
        type: PowerUpType.SpeedUp,
        color: '#FFC107',
        icon: '⚡',
        duration: 12,
        effect: function () {
            var originalIterations = kNumIterations;
            var effect = {
                duration: 12,
                remainingTime: 12,
                type: PowerUpType.SpeedUp,
                apply: function () {
                    // 增加物理模拟速度
                    kNumIterations *= 1.5;
                },
                remove: function () {
                    // 恢复原速度
                    kNumIterations = originalIterations;
                },
                update: function (dt) {
                    effect.remainingTime -= dt;
                }
            };
            return effect;
        }
    },
    _a);
// 全局变量
var powerUps = [];
// 玩家道具管理器
var PlayerPowerUps = /** @class */ (function () {
    function PlayerPowerUps() {
        this.powerUps = [];
        this.activeEffects = [];
        this.gravityMultiplier = 1;
        this.physicsSpeedMultiplier = 1;
        this.maxPowerUps = 3;
    }
    PlayerPowerUps.prototype.addPowerUp = function (type) {
        if (this.powerUps.length >= this.maxPowerUps) {
            // 替换最后一个道具
            this.powerUps.pop();
        }
        this.powerUps.push(type);
        this.updateUI();
    };
    PlayerPowerUps.prototype.usePowerUp = function (index) {
        if (index < 0 || index >= this.powerUps.length)
            return;
        var type = this.powerUps[index];
        this.powerUps.splice(index, 1);
        this.updateUI();
        // 应用道具效果
        var effect = powerUpConfigs[type].effect();
        this.activeEffects.push(effect);
        effect.apply();
        if (type === PowerUpType.Explosion) {
            // 爆炸道具需要特殊处理
            this.activateExplosion();
        }
        aa.play('bip');
    };
    PlayerPowerUps.prototype.activateExplosion = function () {
        // 等待用户点击
        var handleClick = function (event) {
            event.preventDefault();
            // 创建爆炸效果
            var explosion = new ExplosionEffect(pointer.x, pointer.y);
            // 清除周围的数字球
            var radius = 1.5 * 40; // 1.5倍数字球基础尺寸
            var _loop_1 = function (i) {
                var body = bodies[i];
                if (body instanceof Piece) {
                    var distance = body.center.distance(pointer);
                    if (distance <= radius) {
                        // 移除数字球
                        constraints = constraints.filter(function (c) { return c.parent != body; });
                        vertices = vertices.filter(function (p) { return p.parent != body; });
                        if (draggingPoint && draggingPoint.parent == body) {
                            draggingPoint = null;
                            pointer.dragging = false;
                        }
                        bodies.splice(i, 1);
                        --count[body.n];
                        aa.play('die');
                    }
                }
            };
            for (var i = bodies.length - 1; i >= 0; --i) {
                _loop_1(i);
            }
            // 移除点击事件监听
            canvas.removeEventListener('click', handleClick);
        };
        canvas.addEventListener('click', handleClick);
    };
    PlayerPowerUps.prototype.update = function (dt) {
        // 更新活跃效果
        for (var i = this.activeEffects.length - 1; i >= 0; --i) {
            var effect = this.activeEffects[i];
            effect.update(dt);
            if (effect.remainingTime <= 0) {
                effect.remove();
                this.activeEffects.splice(i, 1);
            }
        }
    };
    PlayerPowerUps.prototype.updateUI = function () {
        var _this = this;
        // 更新界面显示
        var powerUpContainer = document.getElementById('power-ups');
        if (!powerUpContainer)
            return;
        powerUpContainer.innerHTML = '';
        this.powerUps.forEach(function (type, index) {
            var config = powerUpConfigs[type];
            var powerUpElement = document.createElement('div');
            powerUpElement.className = 'power-up-item';
            powerUpElement.style.backgroundColor = config.color;
            powerUpElement.textContent = config.icon;
            powerUpElement.addEventListener('click', function () { return _this.usePowerUp(index); });
            powerUpContainer.appendChild(powerUpElement);
        });
    };
    return PlayerPowerUps;
}());
// 爆炸特效
var ExplosionEffect = /** @class */ (function () {
    function ExplosionEffect(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 0;
        this.maxRadius = 100;
        this.duration = 0.5;
        this.remainingTime = 0.5;
    }
    ExplosionEffect.prototype.update = function (dt) {
        this.remainingTime -= dt;
        if (this.remainingTime <= 0)
            return;
        // 扩大爆炸范围
        this.radius = this.maxRadius * (1 - this.remainingTime / this.duration);
    };
    ExplosionEffect.prototype.paint = function (context) {
        if (this.remainingTime <= 0)
            return;
        context.save();
        context.globalAlpha = this.remainingTime / this.duration;
        // 绘制爆炸效果
        context.beginPath();
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        context.fillStyle = '#FF5252';
        context.fill();
        context.beginPath();
        context.arc(this.x, this.y, this.radius * 0.7, 0, Math.PI * 2);
        context.fillStyle = '#FF9800';
        context.fill();
        context.beginPath();
        context.arc(this.x, this.y, this.radius * 0.4, 0, Math.PI * 2);
        context.fillStyle = '#FFF';
        context.fill();
        context.restore();
    };
    return ExplosionEffect;
}());
// 全局玩家道具管理器
var playerPowerUps = new PlayerPowerUps();
// 导出全局变量
window.powerUps = powerUps;
window.playerPowerUps = playerPowerUps;
