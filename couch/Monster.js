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
var Monster = /** @class */ (function (_super) {
    __extends(Monster, _super);
    function Monster(x, y) {
        var _this = _super.call(this, 10) || this; // 怪物初始质量
        _this.n = 0;
        _this.r = 60;
        _this.hp = 100;
        _this.maxHp = 200;
        _this.吞噬的球 = [];
        _this.倒计时 = 60;
        _this.生成时间 = Date.now();
        _this.isAlive = true;
        _this.目标 = null;
        _this.移动速度 = 2;
        _this.吞噬范围 = 80;
        _this.武器栏 = [];
        _this.当前武器 = null;
        _this.武器冷却时间 = 0;
        _this.上次攻击时间 = 0;
        // 创建怪物的形状（像素龙形态）
        _this.createDragonShape(x, y);
        bodies.push(_this);
        return _this;
    }
    Monster.prototype.createDragonShape = function (x, y) {
        // 简化的像素龙形状，使用多个点和约束构成
        var points = [
            new Point(this, x, y), // 头部中心
            new Point(this, x + 30, y - 20), // 右耳
            new Point(this, x - 30, y - 20), // 左耳
            new Point(this, x + 40, y + 10), // 右爪
            new Point(this, x - 40, y + 10), // 左爪
            new Point(this, x, y + 50), // 身体
            new Point(this, x + 20, y + 70), // 右尾
            new Point(this, x - 20, y + 70), // 左尾
            new Point(this, x, y + 90), // 尾尖
        ];
        // 添加约束连接各个点
        new Constraint(this, points[0], points[1], 0.1, true);
        new Constraint(this, points[0], points[2], 0.1, true);
        new Constraint(this, points[0], points[3], 0.1, true);
        new Constraint(this, points[0], points[4], 0.1, true);
        new Constraint(this, points[0], points[5], 0.1, true);
        new Constraint(this, points[5], points[6], 0.1, true);
        new Constraint(this, points[5], points[7], 0.1, true);
        new Constraint(this, points[6], points[8], 0.1, true);
        new Constraint(this, points[7], points[8], 0.1, true);
        // 添加额外的约束以保持形状稳定
        new Constraint(this, points[1], points[3], 0.1);
        new Constraint(this, points[2], points[4], 0.1);
        new Constraint(this, points[3], points[5], 0.1);
        new Constraint(this, points[4], points[5], 0.1);
    };
    Monster.prototype.update = function () {
        if (!this.isAlive)
            return;
        // 更新倒计时
        this.倒计时 = 60 - Math.floor((Date.now() - this.生成时间) / 1000);
        if (this.倒计时 <= 0) {
            this.消失();
            return;
        }
        // 更新武器冷却
        if (this.当前武器 && this.武器冷却时间 > 0) {
            this.武器冷却时间 -= 1 / 60; // 假设60fps
        }
        // 寻找附近的数字球作为目标
        this.findTarget();
        // 移动向目标
        if (this.目标) {
            this.moveTowardsTarget();
        }
        // 尝试吞噬附近的数字球
        this.尝试吞噬();
        // 检查是否被推出边界
        this.checkBoundary();
    };
    Monster.prototype.findTarget = function () {
        var closestPiece = null;
        var minDistance = Infinity;
        for (var _i = 0, bodies_1 = bodies; _i < bodies_1.length; _i++) {
            var body = bodies_1[_i];
            if (body instanceof Piece && body != this.目标) {
                var distance = this.center.distance(body.center);
                if (distance < minDistance && distance < 300) { // 只寻找300像素内的目标
                    minDistance = distance;
                    closestPiece = body;
                }
            }
        }
        this.目标 = closestPiece;
    };
    Monster.prototype.moveTowardsTarget = function () {
        if (!this.目标)
            return;
        var direction = new Vec2();
        direction.setSubtract(this.目标.center, this.center);
        var distance = direction.length();
        if (distance > 0) {
            direction.multiplyScalar(this.移动速度 / distance);
            // 移动怪物的所有点
            for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
                var point = _a[_i];
                point.position.add(direction);
            }
        }
    };
    Monster.prototype.尝试吞噬 = function () {
        for (var i = bodies.length - 1; i >= 0; i--) {
            var body = bodies[i];
            if (body instanceof Piece && this.center.distance(body.center) < this.吞噬范围) {
                // 吞噬数字球
                this.吞噬(body);
                bodies.splice(i, 1);
                break;
            }
        }
    };
    Monster.prototype.吞噬 = function (piece) {
        this.吞噬的球.push(piece);
        this.n += piece.n;
        // 恢复HP
        var hp恢复 = Math.ceil(piece.n / 10);
        this.hp = Math.min(this.hp + hp恢复, this.maxHp);
        // 增大体积和质量
        this.r += piece.r * 0.1;
        this.mass += piece.mass * 0.5;
        // 更新怪物的形状以适应新的大小
        this.updateShape();
    };
    Monster.prototype.updateShape = function () {
        // 简化的形状更新，实际可以更复杂
        var centerX = this.center.x;
        var centerY = this.center.y;
        // 重新排列点的位置以适应新的大小
        var points = this.vertices;
        if (points.length >= 9) {
            points[0].position.set(centerX, centerY);
            points[1].position.set(centerX + this.r * 0.5, centerY - this.r * 0.33);
            points[2].position.set(centerX - this.r * 0.5, centerY - this.r * 0.33);
            points[3].position.set(centerX + this.r * 0.67, centerY + this.r * 0.17);
            points[4].position.set(centerX - this.r * 0.67, centerY + this.r * 0.17);
            points[5].position.set(centerX, centerY + this.r * 0.83);
            points[6].position.set(centerX + this.r * 0.33, centerY + this.r * 1.17);
            points[7].position.set(centerX - this.r * 0.33, centerY + this.r * 1.17);
            points[8].position.set(centerX, centerY + this.r * 1.5);
        }
    };
    Monster.prototype.checkBoundary = function () {
        // 检查怪物是否被推出游戏区域
        if (this.center.x < -this.r || this.center.x > cwidth + this.r ||
            this.center.y < -this.r || this.center.y > cheight + this.r) {
            this.被击败();
        }
    };
    Monster.prototype.攻击 = function (target) {
        if (!this.当前武器 || this.武器冷却时间 > 0)
            return;
        // 计算伤害
        var damage = 0;
        switch (this.当前武器.type) {
            case '锤子':
                damage = 15;
                break;
            case '板砖':
                damage = 10;
                break;
            case '飞镖':
                damage = 5;
                break;
        }
        // 对目标造成伤害
        if (target instanceof Monster) {
            target.hp -= damage;
            if (target.hp <= 0) {
                target.被击败();
            }
        }
        else if (target instanceof Piece) {
            // 攻击数字球会将其推开
            var direction = new Vec2();
            direction.setSubtract(target.center, this.center);
            direction.multiplyScalar(10 / direction.length());
            for (var _i = 0, _a = target.vertices; _i < _a.length; _i++) {
                var point = _a[_i];
                point.position.add(direction);
            }
        }
        // 设置冷却时间
        this.武器冷却时间 = this.当前武器.冷却时间;
        this.上次攻击时间 = Date.now();
    };
    Monster.prototype.拾取武器 = function (weapon) {
        if (this.武器栏.length < 3) {
            this.武器栏.push(weapon);
            if (!this.当前武器) {
                this.当前武器 = weapon;
            }
            // 从地图上移除武器
            var index = bodies.indexOf(weapon);
            if (index > -1) {
                bodies.splice(index, 1);
            }
        }
    };
    Monster.prototype.切换武器 = function () {
        if (this.武器栏.length > 0) {
            var currentIndex = this.武器栏.indexOf(this.当前武器);
            this.当前武器 = this.武器栏[(currentIndex + 1) % this.武器栏.length];
        }
    };
    Monster.prototype.被击败 = function () {
        this.isAlive = false;
        // 翻倍吐出所有吞噬的球
        for (var _i = 0, _a = this.吞噬的球; _i < _a.length; _i++) {
            var piece = _a[_i];
            for (var i = 0; i < 2; i++) {
                // 创建新的数字球并向随机方向弹射
                var angle = Math.random() * Math.PI * 2;
                var velocity = 5;
                var x = this.center.x + Math.cos(angle) * velocity;
                var y = this.center.y + Math.sin(angle) * velocity;
                new Piece(x, y, piece.n);
            }
        }
        // 从游戏中移除怪物
        var index = bodies.indexOf(this);
        if (index > -1) {
            bodies.splice(index, 1);
        }
    };
    Monster.prototype.消失 = function () {
        this.isAlive = false;
        // 所有被吞噬的球一起消失（不返还）
        this.吞噬的球 = [];
        // 从游戏中移除怪物
        var index = bodies.indexOf(this);
        if (index > -1) {
            bodies.splice(index, 1);
        }
    };
    Monster.prototype.paint = function (context) {
        if (!this.isAlive)
            return;
        // 绘制怪物身体
        context.beginPath();
        var p0 = this.positions[0];
        context.moveTo(p0.x, p0.y);
        for (var i = 1; i < this.positions.length; i++) {
            var p = this.positions[i];
            context.lineTo(p.x, p.y);
        }
        context.closePath();
        context.fillStyle = '#ff6b6b'; // 红色身体
        context.fill();
        context.strokeStyle = '#333';
        context.stroke();
        // 绘制眼睛
        context.beginPath();
        context.arc(this.center.x + 10, this.center.y - 10, 5, 0, Math.PI * 2);
        context.arc(this.center.x - 10, this.center.y - 10, 5, 0, Math.PI * 2);
        context.fillStyle = '#fff';
        context.fill();
        context.beginPath();
        context.arc(this.center.x + 12, this.center.y - 12, 2, 0, Math.PI * 2);
        context.arc(this.center.x - 8, this.center.y - 12, 2, 0, Math.PI * 2);
        context.fillStyle = '#000';
        context.fill();
        // 绘制HP血条
        this.drawHpBar(context);
        // 绘制倒计时
        this.drawCountdown(context);
        // 绘制吞噬计数
        this.draw吞噬计数(context);
        // 绘制当前武器
        this.draw当前武器(context);
    };
    Monster.prototype.drawHpBar = function (context) {
        var barWidth = 100;
        var barHeight = 10;
        var x = this.center.x - barWidth / 2;
        var y = this.center.y - this.r - 20;
        // 背景
        context.fillStyle = '#333';
        context.fillRect(x, y, barWidth, barHeight);
        // HP条
        var hpWidth = (this.hp / this.maxHp) * barWidth;
        context.fillStyle = this.hp > this.maxHp * 0.5 ? '#4ecdc4' : this.hp > this.maxHp * 0.25 ? '#ffe66d' : '#ff6b6b';
        context.fillRect(x, y, hpWidth, barHeight);
        // 边框
        context.strokeStyle = '#fff';
        context.strokeRect(x, y, barWidth, barHeight);
        // 文字
        context.font = '10px Arial';
        context.fillStyle = '#fff';
        context.fillText("".concat(this.hp, "/").concat(this.maxHp), this.center.x, y + barHeight / 2);
    };
    Monster.prototype.drawCountdown = function (context) {
        var x = this.center.x;
        var y = this.center.y - this.r - 40;
        context.font = 'bold 16px Arial';
        context.fillStyle = this.倒计时 > 10 ? '#4ecdc4' : this.倒计时 > 5 ? '#ffe66d' : '#ff6b6b';
        context.fillText("\u5012\u8BA1\u65F6: ".concat(this.倒计时, "s"), x, y);
    };
    Monster.prototype.draw吞噬计数 = function (context) {
        var x = this.center.x;
        var y = this.center.y + this.r + 20;
        context.font = '14px Arial';
        context.fillStyle = '#fff';
        context.fillText("\u541E\u566C: ".concat(this.吞噬的球.length, "\u4E2A"), x, y);
    };
    Monster.prototype.draw当前武器 = function (context) {
        if (!this.当前武器)
            return;
        var x = this.center.x;
        var y = this.center.y + this.r + 40;
        context.font = '12px Arial';
        context.fillStyle = '#fff';
        context.fillText("\u5F53\u524D\u6B66\u5668: ".concat(this.当前武器.type), x, y);
        // 绘制冷却指示器
        if (this.武器冷却时间 > 0) {
            var coolDownPercent = this.武器冷却时间 / this.当前武器.冷却时间;
            var barWidth = 80;
            var barHeight = 5;
            var barX = x - barWidth / 2;
            var barY = y + 15;
            context.fillStyle = '#333';
            context.fillRect(barX, barY, barWidth, barHeight);
            var coolDownWidth = barWidth * coolDownPercent;
            context.fillStyle = '#ff6b6b';
            context.fillRect(barX, barY, coolDownWidth, barHeight);
        }
    };
    return Monster;
}(Body));
var Weapon = /** @class */ (function (_super) {
    __extends(Weapon, _super);
    function Weapon(x, y, type) {
        var _this = _super.call(this, 1) || this;
        _this.掉落时间 = Date.now();
        _this.闪烁计时器 = 0;
        _this.type = type;
        // 设置不同武器的属性
        switch (type) {
            case '锤子':
                _this.冷却时间 = 2;
                _this.伤害 = 15;
                break;
            case '板砖':
                _this.冷却时间 = 1.5;
                _this.伤害 = 10;
                break;
            case '飞镖':
                _this.冷却时间 = 1;
                _this.伤害 = 5;
                break;
        }
        // 创建武器的形状
        _this.createWeaponShape(x, y);
        bodies.push(_this);
        return _this;
    }
    Weapon.prototype.createWeaponShape = function (x, y) {
        switch (this.type) {
            case '锤子':
                // 圆形锤子
                var nPoints = 8;
                var aStep = 2 * Math.PI / nPoints;
                for (var i = 0; i < nPoints; i++) {
                    var a = i * aStep;
                    new Point(this, x + 20 * Math.cos(a), y + 20 * Math.sin(a));
                }
                break;
            case '板砖':
                // 方形板砖
                new Point(this, x - 15, y - 15);
                new Point(this, x + 15, y - 15);
                new Point(this, x + 15, y + 15);
                new Point(this, x - 15, y + 15);
                break;
            case '飞镖':
                // 三角形飞镖
                new Point(this, x, y - 20);
                new Point(this, x + 15, y + 15);
                new Point(this, x - 15, y + 15);
                break;
        }
        // 添加约束以保持形状
        for (var i = 0; i < this.vertices.length; i++) {
            for (var j = i + 1; j < this.vertices.length; j++) {
                new Constraint(this, this.vertices[i], this.vertices[j], 0.1, j == i + 1 || (i == 0 && j == this.vertices.length - 1));
            }
        }
    };
    Weapon.prototype.update = function () {
        // 闪烁效果
        this.闪烁计时器 += 1 / 60;
    };
    Weapon.prototype.paint = function (context) {
        // 绘制闪烁效果
        var alpha = 0.5 + 0.5 * Math.sin(this.闪烁计时器 * 10);
        context.globalAlpha = alpha;
        // 绘制武器形状
        context.beginPath();
        var p0 = this.positions[0];
        context.moveTo(p0.x, p0.y);
        for (var i = 1; i < this.positions.length; i++) {
            var p = this.positions[i];
            context.lineTo(p.x, p.y);
        }
        context.closePath();
        // 设置不同武器的颜色
        switch (this.type) {
            case '锤子':
                context.fillStyle = '#95e1d3';
                break;
            case '板砖':
                context.fillStyle = '#f38181';
                break;
            case '飞镖':
                context.fillStyle = '#fce38a';
                break;
        }
        context.fill();
        context.strokeStyle = '#333';
        context.stroke();
        // 绘制武器类型文字
        context.font = '10px Arial';
        context.fillStyle = '#333';
        context.fillText(this.type, this.center.x, this.center.y);
        context.globalAlpha = 1;
    };
    return Weapon;
}(Body));
// 怪物生成管理器
var MonsterSpawner = /** @class */ (function () {
    function MonsterSpawner() {
    }
    MonsterSpawner.update = function () {
        // 检查是否需要生成武器
        if (Date.now() - MonsterSpawner.上次武器掉落时间 > MonsterSpawner.武器掉落间隔) {
            MonsterSpawner.spawnWeapon();
            MonsterSpawner.上次武器掉落时间 = Date.now();
        }
    };
    MonsterSpawner.尝试生成怪物 = function (合并的数字) {
        // 检查是否达到生成概率
        if (MonsterSpawner.生成概率[合并的数字] && Math.random() < MonsterSpawner.生成概率[合并的数字]) {
            // 检查当前怪物数量是否已达上限
            var currentMonsters = bodies.filter(function (body) { return body instanceof Monster; }).length;
            if (currentMonsters < MonsterSpawner.最大同时怪物数) {
                // 在随机位置生成怪物
                var x = Math.random() * (cwidth - 100) + 50;
                var y = Math.random() * (cheight - 200) + 50;
                new Monster(x, y);
            }
        }
    };
    MonsterSpawner.spawnWeapon = function () {
        // 检查当前武器数量是否已达上限
        var currentWeapons = bodies.filter(function (body) { return body instanceof Weapon; }).length;
        if (currentWeapons < MonsterSpawner.最大同时武器数) {
            // 在随机位置生成随机武器
            var x = Math.random() * (cwidth - 50) + 25;
            var y = Math.random() * (cheight - 200) + 50;
            var weaponTypes = ['锤子', '板砖', '飞镖'];
            var randomType = weaponTypes[Math.floor(Math.random() * weaponTypes.length)];
            new Weapon(x, y, randomType);
        }
    };
    MonsterSpawner.上次生成时间 = 0;
    MonsterSpawner.生成概率 = {
        64: 0.2,
        128: 0.3,
        256: 0.5,
        512: 0.8,
        1024: 1.0
    };
    MonsterSpawner.最大同时怪物数 = 1;
    MonsterSpawner.武器掉落间隔 = 30000; // 30秒
    MonsterSpawner.上次武器掉落时间 = 0;
    MonsterSpawner.最大同时武器数 = 3;
    return MonsterSpawner;
}());
// 全局变量存储当前玩家控制的怪物
var playerMonster = null;
// 输入处理函数
function handleMonsterInput() {
    if (!playerMonster || !playerMonster.isAlive)
        return;
    // 鼠标点击攻击
    if (pointer.dragging) {
        // 寻找点击位置附近的目标
        var target = null;
        var minDistance = Infinity;
        for (var _i = 0, bodies_2 = bodies; _i < bodies_2.length; _i++) {
            var body = bodies_2[_i];
            if ((body instanceof Monster && body != playerMonster) || body instanceof Piece) {
                var distance = body.center.distance(pointer);
                if (distance < minDistance) {
                    minDistance = distance;
                    target = body;
                }
            }
        }
        if (target && minDistance < 100) { // 攻击范围100像素
            playerMonster.攻击(target);
        }
    }
    // 键盘按键处理
    document.addEventListener('keydown', function (event) {
        if (!playerMonster)
            return;
        switch (event.key) {
            case '1':
            case '2':
            case '3':
                // 切换武器
                if (playerMonster.武器栏.length > 0) {
                    var index = parseInt(event.key) - 1;
                    if (index < playerMonster.武器栏.length) {
                        playerMonster.当前武器 = playerMonster.武器栏[index];
                    }
                }
                break;
            case ' ': // 空格键攻击
                // 寻找最近的目标
                var target = null;
                var minDistance = Infinity;
                for (var _i = 0, bodies_3 = bodies; _i < bodies_3.length; _i++) {
                    var body = bodies_3[_i];
                    if ((body instanceof Monster && body != playerMonster) || body instanceof Piece) {
                        var distance = body.center.distance(playerMonster.center);
                        if (distance < minDistance && distance < 100) {
                            minDistance = distance;
                            target = body;
                        }
                    }
                }
                if (target) {
                    playerMonster.攻击(target);
                }
                break;
        }
    });
}
// 初始化怪物系统
function initMonsterSystem() {
    // 添加输入处理
    handleMonsterInput();
}
window.Monster = Monster;
window.Weapon = Weapon;
window.MonsterSpawner = MonsterSpawner;
window.initMonsterSystem = initMonsterSystem;
window.playerMonster = playerMonster;
