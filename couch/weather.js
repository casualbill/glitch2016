/// <reference path="couch.d.ts" />
export var WeatherType;
(function (WeatherType) {
    WeatherType[WeatherType["Sunny"] = 0] = "Sunny";
    WeatherType[WeatherType["Rainy"] = 1] = "Rainy";
    WeatherType[WeatherType["Snowy"] = 2] = "Snowy";
    WeatherType[WeatherType["Foggy"] = 3] = "Foggy";
    WeatherType[WeatherType["Cloudy"] = 4] = "Cloudy";
})(WeatherType || (WeatherType = {}));
var WeatherSystem = /** @class */ (function () {
    function WeatherSystem() {
        var _this = this;
        this.currentWeather = WeatherType.Sunny;
        this.weatherEnabled = true;
        this.transitionProgress = 1;
        this.transitionDuration = 500;
        this.lastWeatherChange = 0;
        this.particles = [];
        this.weatherParams = {};
        // 初始化天气参数
        this.weatherParams[WeatherType.Sunny] = {
            frictionMultiplier: 1.0,
            elasticityMultiplier: 1.0,
            lightIntensity: 1.0,
            shadowOpacity: 0.4,
            ambientColor: "rgba(255, 255, 255, 0.8)",
            effectColor: "rgba(255, 255, 200, 0.5)"
        };
        this.weatherParams[WeatherType.Rainy] = {
            frictionMultiplier: 0.7,
            elasticityMultiplier: 0.85,
            lightIntensity: 0.6,
            shadowOpacity: 0.2,
            ambientColor: "rgba(100, 120, 150, 0.7)",
            effectColor: "rgba(100, 150, 200, 0.3)"
        };
        this.weatherParams[WeatherType.Snowy] = {
            frictionMultiplier: 0.5,
            elasticityMultiplier: 0.75,
            lightIntensity: 0.7,
            shadowOpacity: 0.1,
            ambientColor: "rgba(200, 220, 255, 0.8)",
            effectColor: "rgba(255, 255, 255, 0.6)"
        };
        this.weatherParams[WeatherType.Foggy] = {
            frictionMultiplier: 1.2,
            elasticityMultiplier: 1.1,
            lightIntensity: 0.5,
            shadowOpacity: 0.15,
            ambientColor: "rgba(180, 190, 200, 0.9)",
            effectColor: "rgba(200, 210, 220, 0.4)"
        };
        this.weatherParams[WeatherType.Cloudy] = {
            frictionMultiplier: 1.0,
            elasticityMultiplier: 1.0,
            lightIntensity: 0.8,
            shadowOpacity: 0.25,
            ambientColor: "rgba(150, 170, 200, 0.8)",
            effectColor: "rgba(180, 200, 230, 0.3)"
        };
        // 从本地存储加载天气设置
        this.loadSettings();
        // 初始化粒子效果
        this.initParticles();
        // 监听键盘事件切换天气
        document.addEventListener('keydown', function (event) {
            if (event.key === 'F2') {
                _this.nextWeather();
            }
        });
    }
    WeatherSystem.prototype.initParticles = function () {
        // 根据天气类型初始化粒子
        var particleCount = 100;
        for (var i = 0; i < particleCount; i++) {
            this.particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                speedX: (Math.random() - 0.5) * 2,
                speedY: Math.random() * 3 + 1,
                size: Math.random() * 3 + 1,
                opacity: Math.random() * 0.5 + 0.5
            });
        }
    };
    WeatherSystem.prototype.getCurrentWeather = function () {
        return this.currentWeather;
    };
    WeatherSystem.prototype.isWeatherEnabled = function () {
        return this.weatherEnabled;
    };
    WeatherSystem.prototype.setWeather = function (weather) {
        if (this.currentWeather !== weather) {
            this.currentWeather = weather;
            this.lastWeatherChange = Date.now();
            this.transitionProgress = 0;
            this.saveSettings();
            // 这里不需要调用updatePhysicsParams，因为它会在mainloop中被调用
            this.updateAudio();
        }
    };
    WeatherSystem.prototype.setWeatherEnabled = function (enabled) {
        this.weatherEnabled = enabled;
        this.saveSettings();
        // 这里不需要调用updatePhysicsParams，因为它会在mainloop中被调用
    };
    WeatherSystem.prototype.nextWeather = function () {
        var next = (this.currentWeather + 1) % Object.keys(WeatherType).length / 2;
        this.setWeather(next);
    };
    WeatherSystem.prototype.updatePhysicsParams = function (friction, frictionGround) {
        if (!this.weatherEnabled) {
            // 恢复默认参数
            return { friction: 0.9, frictionGround: 0.6 };
        }
        var params = this.weatherParams[this.currentWeather];
        if (params) {
            // 调整摩擦力
            return {
                friction: 0.9 * params.frictionMultiplier,
                frictionGround: 0.6 * params.frictionMultiplier
            };
        }
        return { friction: friction, frictionGround: frictionGround };
    };
    WeatherSystem.prototype.updateAudio = function () {
        // 根据天气类型切换音效
        // 这里需要根据实际音效系统实现
        switch (this.currentWeather) {
            case WeatherType.Sunny:
                // 播放晴天音效
                break;
            case WeatherType.Rainy:
                // 播放雨天音效
                break;
            case WeatherType.Snowy:
                // 播放雪天音效
                break;
            case WeatherType.Foggy:
                // 播放雾天音效
                break;
            case WeatherType.Cloudy:
                // 播放阴天音效
                break;
        }
    };
    WeatherSystem.prototype.update = function () {
        if (!this.weatherEnabled)
            return;
        // 更新过渡效果
        if (this.transitionProgress < 1) {
            var elapsed = Date.now() - this.lastWeatherChange;
            this.transitionProgress = Math.min(elapsed / this.transitionDuration, 1);
        }
        // 更新粒子效果
        this.updateParticles();
    };
    WeatherSystem.prototype.updateParticles = function () {
        var params = this.weatherParams[this.currentWeather];
        if (!params)
            return;
        for (var _i = 0, _a = this.particles; _i < _a.length; _i++) {
            var particle = _a[_i];
            switch (this.currentWeather) {
                case WeatherType.Rainy:
                    // 雨滴效果
                    particle.x += particle.speedX;
                    particle.y += particle.speedY * 2;
                    particle.size = 1;
                    break;
                case WeatherType.Snowy:
                    // 雪花效果
                    particle.x += particle.speedX * 0.5;
                    particle.y += particle.speedY * 0.5;
                    particle.size = Math.random() * 3 + 1;
                    break;
                default:
                    // 其他天气不需要粒子效果
                    return;
            }
            // 重置超出屏幕的粒子
            if (particle.y > canvas.height) {
                particle.y = -10;
                particle.x = Math.random() * canvas.width;
            }
            if (particle.x < 0 || particle.x > canvas.width) {
                particle.x = Math.random() * canvas.width;
            }
        }
    };
    WeatherSystem.prototype.render = function (context) {
        if (!this.weatherEnabled)
            return;
        var params = this.weatherParams[this.currentWeather];
        if (!params)
            return;
        // 应用过渡效果
        var alpha = this.transitionProgress;
        // 绘制环境光效果
        context.save();
        context.globalAlpha = 0.3 * alpha;
        context.fillStyle = params.ambientColor;
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.restore();
        // 绘制粒子效果
        if (this.currentWeather === WeatherType.Rainy || this.currentWeather === WeatherType.Snowy) {
            context.save();
            context.globalAlpha = 0.5 * alpha;
            context.fillStyle = params.effectColor;
            for (var _i = 0, _a = this.particles; _i < _a.length; _i++) {
                var particle = _a[_i];
                context.beginPath();
                context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                context.fill();
            }
            context.restore();
        }
        // 绘制雾效果
        if (this.currentWeather === WeatherType.Foggy) {
            context.save();
            context.globalAlpha = 0.4 * alpha;
            context.fillStyle = params.effectColor;
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.restore();
        }
        // 调整光照和阴影
        context.save();
        context.globalAlpha = alpha;
        context.shadowColor = "rgba(0, 0, 0, ".concat(params.shadowOpacity, ")");
        context.shadowBlur = 10 * params.lightIntensity;
        // 这里需要根据实际渲染流程调整光照效果
        context.restore();
    };
    WeatherSystem.prototype.saveSettings = function () {
        localStorage.setItem('weatherEnabled', JSON.stringify(this.weatherEnabled));
        localStorage.setItem('currentWeather', JSON.stringify(this.currentWeather));
    };
    WeatherSystem.prototype.loadSettings = function () {
        var enabled = localStorage.getItem('weatherEnabled');
        var weather = localStorage.getItem('currentWeather');
        if (enabled !== null) {
            this.weatherEnabled = JSON.parse(enabled);
        }
        if (weather !== null) {
            this.currentWeather = JSON.parse(weather);
        }
    };
    WeatherSystem.prototype.getCurrentParams = function () {
        return this.weatherParams[this.currentWeather] || this.weatherParams[WeatherType.Sunny];
    };
    return WeatherSystem;
}());
export { WeatherSystem };
// 全局天气系统实例
export var weatherSystem = new WeatherSystem();
