/// <reference path="couch.d.ts" />
var _a;
// 天气类型定义
var WeatherType;
(function (WeatherType) {
    WeatherType["SUNNY"] = "sunny";
    WeatherType["RAINY"] = "rainy";
    WeatherType["SNOWY"] = "snowy";
    WeatherType["FOGGY"] = "foggy";
    WeatherType["CLOUDY"] = "cloudy";
})(WeatherType || (WeatherType = {}));
// 天气配置
var weatherConfigs = (_a = {},
    _a[WeatherType.SUNNY] = {
        frictionMultiplier: 1.0,
        elasticityMultiplier: 1.0,
        lightIntensity: 1.0,
        shadowBlur: 25,
        shadowOpacity: 0.4,
        backgroundColor: '#87CEEB'
    },
    _a[WeatherType.RAINY] = {
        frictionMultiplier: 0.7,
        elasticityMultiplier: 0.85,
        lightIntensity: 0.6,
        shadowBlur: 15,
        shadowOpacity: 0.2,
        backgroundColor: '#4A5568',
        particleCount: 100,
        particleSpeed: 8,
        particleSize: 1
    },
    _a[WeatherType.SNOWY] = {
        frictionMultiplier: 0.5,
        elasticityMultiplier: 0.75,
        lightIntensity: 0.8,
        shadowBlur: 20,
        shadowOpacity: 0.3,
        backgroundColor: '#E2E8F0',
        particleCount: 80,
        particleSpeed: 3,
        particleSize: 2
    },
    _a[WeatherType.FOGGY] = {
        frictionMultiplier: 1.2,
        elasticityMultiplier: 1.1,
        lightIntensity: 0.5,
        shadowBlur: 35,
        shadowOpacity: 0.1,
        backgroundColor: '#A0AEC0',
        fogDensity: 0.3
    },
    _a[WeatherType.CLOUDY] = {
        frictionMultiplier: 1.0,
        elasticityMultiplier: 1.0,
        lightIntensity: 0.7,
        shadowBlur: 20,
        shadowOpacity: 0.25,
        backgroundColor: '#718096'
    },
    _a);
// 天气系统类
var WeatherSystem = /** @class */ (function () {
    function WeatherSystem() {
        this.currentWeather = WeatherType.SUNNY;
        this.weatherEnabled = true;
        this.transitionProgress = 1;
        this.transitionDuration = 500; // 0.5秒
        this.fromWeather = WeatherType.SUNNY;
        this.toWeather = WeatherType.SUNNY;
        this.particles = [];
        this.audioElements = {};
        this.customWeathers = {};
        this.loadSettings();
        this.initParticles();
        this.initAudio();
        this.setupEventListeners();
    }
    // 加载本地存储的设置
    WeatherSystem.prototype.loadSettings = function () {
        var savedWeather = localStorage.getItem('weatherType');
        var savedEnabled = localStorage.getItem('weatherEnabled');
        if (savedWeather && Object.values(WeatherType).includes(savedWeather)) {
            this.currentWeather = savedWeather;
        }
        if (savedEnabled !== null) {
            this.weatherEnabled = savedEnabled === 'true';
        }
    };
    // 保存设置到本地存储
    WeatherSystem.prototype.saveSettings = function () {
        localStorage.setItem('weatherType', this.currentWeather);
        localStorage.setItem('weatherEnabled', this.weatherEnabled.toString());
    };
    // 初始化粒子
    WeatherSystem.prototype.initParticles = function () {
        var config = this.getWeatherConfig(this.currentWeather);
        if (config.particleCount) {
            this.generateParticles(config.particleCount);
        }
    };
    // 生成粒子
    WeatherSystem.prototype.generateParticles = function (count) {
        this.particles = [];
        for (var i = 0; i < count; i++) {
            this.particles.push({
                x: Math.random() * cwidth,
                y: Math.random() * cheight,
                speedX: (Math.random() - 0.5) * 2,
                speedY: Math.random() * 3 + 1,
                size: Math.random() * 2 + 1,
                opacity: Math.random() * 0.5 + 0.5
            });
        }
    };
    // 初始化音效
    WeatherSystem.prototype.initAudio = function () {
        // 这里需要根据实际音效文件路径进行修改
        // 目前使用占位符，实际项目中需要添加音效文件
        this.audioElements[WeatherType.SUNNY] = this.createAudio('assets/sounds/sunny.mp3');
        this.audioElements[WeatherType.RAINY] = this.createAudio('assets/sounds/rainy.mp3');
        this.audioElements[WeatherType.SNOWY] = this.createAudio('assets/sounds/snowy.mp3');
        this.audioElements[WeatherType.FOGGY] = this.createAudio('assets/sounds/foggy.mp3');
        this.audioElements[WeatherType.CLOUDY] = this.createAudio('assets/sounds/cloudy.mp3');
        // 设置循环播放
        Object.values(this.audioElements).forEach(function (audio) {
            if (audio) {
                audio.loop = true;
                audio.volume = 0.5;
            }
        });
    };
    // 创建音频元素
    WeatherSystem.prototype.createAudio = function (src) {
        var audio = new Audio(src);
        audio.preload = 'auto';
        return audio;
    };
    // 设置事件监听器
    WeatherSystem.prototype.setupEventListeners = function () {
        var _this = this;
        // 监听F2键切换天气
        document.addEventListener('keydown', function (event) {
            if (event.key === 'F2') {
                _this.cycleWeather();
            }
        });
    };
    // 获取天气配置
    WeatherSystem.prototype.getWeatherConfig = function (weatherType) {
        if (this.customWeathers[weatherType]) {
            return this.customWeathers[weatherType];
        }
        return weatherConfigs[weatherType] || weatherConfigs[WeatherType.SUNNY];
    };
    // 切换天气
    WeatherSystem.prototype.setWeather = function (weatherType) {
        if (!this.weatherEnabled)
            return;
        var newWeather = weatherType;
        if (newWeather === this.currentWeather)
            return;
        this.fromWeather = this.currentWeather;
        this.toWeather = newWeather;
        this.transitionProgress = 0;
        // 停止当前天气音效
        if (this.audioElements[this.currentWeather]) {
            this.audioElements[this.currentWeather].pause();
            this.audioElements[this.currentWeather].currentTime = 0;
        }
        // 播放新天气音效
        if (this.audioElements[newWeather]) {
            this.audioElements[newWeather].play();
        }
        this.currentWeather = newWeather;
        this.saveSettings();
        // 重新生成粒子
        var config = this.getWeatherConfig(newWeather);
        if (config.particleCount) {
            this.generateParticles(config.particleCount);
        }
        else {
            this.particles = [];
        }
    };
    // 循环切换天气
    WeatherSystem.prototype.cycleWeather = function () {
        var weatherTypes = Object.values(WeatherType);
        var currentIndex = weatherTypes.indexOf(this.currentWeather);
        var nextIndex = (currentIndex + 1) % weatherTypes.length;
        this.setWeather(weatherTypes[nextIndex]);
    };
    // 切换天气效果开关
    WeatherSystem.prototype.toggleWeatherEnabled = function () {
        this.weatherEnabled = !this.weatherEnabled;
        this.saveSettings();
        if (!this.weatherEnabled) {
            // 停止所有音效
            Object.values(this.audioElements).forEach(function (audio) {
                if (audio) {
                    audio.pause();
                    audio.currentTime = 0;
                }
            });
            this.particles = [];
        }
        else {
            // 恢复当前天气音效
            if (this.audioElements[this.currentWeather]) {
                this.audioElements[this.currentWeather].play();
            }
            // 重新生成粒子
            var config = this.getWeatherConfig(this.currentWeather);
            if (config.particleCount) {
                this.generateParticles(config.particleCount);
            }
        }
    };
    // 获取当前天气
    WeatherSystem.prototype.getCurrentWeather = function () {
        return this.currentWeather;
    };
    // 检查天气是否开启
    WeatherSystem.prototype.isWeatherEnabled = function () {
        return this.weatherEnabled;
    };
    // 添加自定义天气
    WeatherSystem.prototype.addCustomWeather = function (name, params) {
        this.customWeathers[name] = params;
    };
    // 获取天气参数（用于物理计算）
    WeatherSystem.prototype.getPhysicsParams = function () {
        if (!this.weatherEnabled) {
            return { friction: 1.0, elasticity: 1.0 };
        }
        var config = this.getWeatherConfig(this.currentWeather);
        return { friction: config.frictionMultiplier, elasticity: config.elasticityMultiplier };
    };
    // 更新天气效果
    WeatherSystem.prototype.update = function (deltaTime) {
        if (!this.weatherEnabled)
            return;
        // 更新过渡效果
        if (this.transitionProgress < 1) {
            this.transitionProgress += deltaTime / this.transitionDuration;
            if (this.transitionProgress > 1) {
                this.transitionProgress = 1;
            }
        }
        // 更新粒子
        var config = this.getWeatherConfig(this.currentWeather);
        if (config.particleCount) {
            for (var _i = 0, _a = this.particles; _i < _a.length; _i++) {
                var particle = _a[_i];
                particle.x += particle.speedX;
                particle.y += particle.speedY * (config.particleSpeed || 1);
                // 粒子超出屏幕后重置
                if (particle.y > cheight) {
                    particle.y = -particle.size;
                    particle.x = Math.random() * cwidth;
                }
                if (particle.x < 0 || particle.x > cwidth) {
                    particle.x = Math.random() * cwidth;
                }
            }
        }
    };
    // 渲染天气效果
    WeatherSystem.prototype.render = function (context) {
        if (!this.weatherEnabled)
            return;
        var fromConfig = this.getWeatherConfig(this.fromWeather);
        var toConfig = this.getWeatherConfig(this.toWeather);
        var progress = this.transitionProgress;
        // 插值计算当前参数
        var currentConfig = {
            lightIntensity: fromConfig.lightIntensity + (toConfig.lightIntensity - fromConfig.lightIntensity) * progress,
            shadowBlur: fromConfig.shadowBlur + (toConfig.shadowBlur - fromConfig.shadowBlur) * progress,
            shadowOpacity: fromConfig.shadowOpacity + (toConfig.shadowOpacity - fromConfig.shadowOpacity) * progress,
            backgroundColor: this.interpolateColor(fromConfig.backgroundColor, toConfig.backgroundColor, progress),
            particleCount: toConfig.particleCount,
            particleSpeed: toConfig.particleSpeed,
            particleSize: toConfig.particleSize,
            fogDensity: fromConfig.fogDensity !== undefined && toConfig.fogDensity !== undefined
                ? fromConfig.fogDensity + (toConfig.fogDensity - fromConfig.fogDensity) * progress
                : undefined
        };
        // 应用光照效果
        context.save();
        context.globalAlpha = currentConfig.lightIntensity;
        // 渲染背景
        context.fillStyle = currentConfig.backgroundColor;
        context.fillRect(0, 0, cwidth, cheight);
        // 渲染粒子（雨滴/雪花）
        if (currentConfig.particleCount && this.particles.length > 0) {
            context.save();
            for (var _i = 0, _a = this.particles; _i < _a.length; _i++) {
                var particle = _a[_i];
                context.fillStyle = "rgba(255, 255, 255, ".concat(particle.opacity, ")");
                context.beginPath();
                context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                context.fill();
            }
            context.restore();
        }
        // 渲染雾效果
        if (currentConfig.fogDensity !== undefined) {
            context.save();
            context.fillStyle = "rgba(160, 174, 192, ".concat(currentConfig.fogDensity, ")");
            context.fillRect(0, 0, cwidth, cheight);
            context.restore();
        }
        context.restore();
    };
    // 插值颜色
    WeatherSystem.prototype.interpolateColor = function (color1, color2, progress) {
        var r1 = parseInt(color1.slice(1, 3), 16);
        var g1 = parseInt(color1.slice(3, 5), 16);
        var b1 = parseInt(color1.slice(5, 7), 16);
        var r2 = parseInt(color2.slice(1, 3), 16);
        var g2 = parseInt(color2.slice(3, 5), 16);
        var b2 = parseInt(color2.slice(5, 7), 16);
        var r = Math.round(r1 + (r2 - r1) * progress);
        var g = Math.round(g1 + (g2 - g1) * progress);
        var b = Math.round(b1 + (b2 - b1) * progress);
        // 替代padStart方法，确保兼容性
        var pad = function (num) {
            var str = num.toString(16);
            return str.length === 1 ? '0' + str : str;
        };
        return "#".concat(pad(r)).concat(pad(g)).concat(pad(b));
    };
    return WeatherSystem;
}());
var weatherSystem = new WeatherSystem;
