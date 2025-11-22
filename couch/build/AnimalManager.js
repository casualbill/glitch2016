/// <reference path="couch.d.ts" />
// 动物管理器类
var AnimalManager = /** @class */ (function () {
    function AnimalManager() {
        this.animals = [];
        this.maxAnimals = 3;
        this.spawnInterval = 0;
        this.spawnCounter = 0;
        this.isEnabled = true;
        this.moveCounter = 0;
        this.minMovesBetweenSpawn = 3;
        this.maxMovesBetweenSpawn = 5;
    }
    AnimalManager.prototype.update = function () {
        if (!this.isEnabled)
            return;
        // 更新所有动物
        for (var i = this.animals.length - 1; i >= 0; --i) {
            var animal = this.animals[i];
            animal.update();
            // 检查动物是否已经离开
            if (animal.isLeaving && animal.vertices.every(function (p) {
                return p.position.x < 0 || p.position.x > cwidth ||
                    p.position.y < 0 || p.position.y > cheight;
            })) {
                this.animals.splice(i, 1);
            }
        }
        // 检查是否需要生成新动物
        this.checkSpawn();
    };
    AnimalManager.prototype.checkSpawn = function () {
        // 检查是否达到最大动物数量
        if (this.animals.length >= this.maxAnimals)
            return;
        // 检查移动次数是否足够
        if (this.moveCounter < this.spawnInterval)
            return;
        // 生成新动物
        this.spawnAnimal();
        this.moveCounter = 0;
        this.spawnInterval = this.minMovesBetweenSpawn + Math.floor(Math.random() * (this.maxMovesBetweenSpawn - this.minMovesBetweenSpawn + 1));
    };
    AnimalManager.prototype.spawnAnimal = function () {
        var type = getRandomAnimalType();
        var position = getRandomSpawnPosition();
        var animal = new Animal(type, position.x, position.y);
        this.animals.push(animal);
        // 播放生成音效
        aa.play('new');
        // 显示生成动画提示
        this.showSpawnEffect(position.x, position.y);
    };
    AnimalManager.prototype.showSpawnEffect = function (x, y) {
        // 创建一个简单的生成动画
        var effect = {
            x: x,
            y: y,
            radius: 0,
            maxRadius: 50,
            opacity: 1,
            lifeTime: 30
        };
        var updateEffect = function () {
            if (effect.lifeTime <= 0)
                return;
            effect.lifeTime -= 1;
            effect.radius += effect.maxRadius / 30;
            effect.opacity = effect.lifeTime / 30;
            // 绘制效果
            context.save();
            context.globalAlpha = effect.opacity;
            context.beginPath();
            context.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
            context.strokeStyle = '#FFD600';
            context.lineWidth = 3;
            context.stroke();
            context.restore();
            if (effect.lifeTime > 0) {
                requestAnimationFrame(updateEffect);
            }
        };
        updateEffect();
    };
    AnimalManager.prototype.onMove = function () {
        if (!this.isEnabled)
            return;
        this.moveCounter += 1;
    };
    AnimalManager.prototype.toggleEnabled = function (enabled) {
        this.isEnabled = enabled;
        if (!enabled) {
            // 移除所有动物
            for (var _i = 0, _a = this.animals; _i < _a.length; _i++) {
                var animal = _a[_i];
                animal.startLeaving();
            }
        }
    };
    AnimalManager.prototype.clear = function () {
        for (var _i = 0, _a = this.animals; _i < _a.length; _i++) {
            var animal = _a[_i];
            animal.remove();
        }
        this.animals = [];
        this.spawnCounter = 0;
        this.moveCounter = 0;
    };
    return AnimalManager;
}());
// 创建全局动物管理器
var animalManager = new AnimalManager;
