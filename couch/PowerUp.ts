/// <reference path="couch.d.ts" />

interface PowerUpEffect {
    duration: number;
    remainingTime: number;
    type: PowerUpType;
    apply: () => void;
    remove: () => void;
    update: (dt: number) => void;
}

enum PowerUpType {
    Explosion = 'explosion',
    Shrink = 'shrink',
    ExtendCouch = 'extendCouch',
    Float = 'float',
    SpeedUp = 'speedUp'
}

interface PowerUpConfig {
    type: PowerUpType;
    color: string;
    icon: string;
    duration: number;
    effect: () => PowerUpEffect;
}

class PowerUp extends Body {
    type: PowerUpType;
    color: string;
    icon: string;
    rotation: number;
    rotationSpeed: number;
    fallSpeed: number;
    collected: boolean;
    config: PowerUpConfig;

    constructor(x: number, y: number, type: PowerUpType) {
        super(0.5);
        
        this.type = type;
        this.config = powerUpConfigs[type];
        this.color = this.config.color;
        this.icon = this.config.icon;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.1;
        this.fallSpeed = 0.5;
        this.collected = false;

        // 创建道具的形状（六边形）
        const nPoints = 6;
        const aStep = 2 * Math.PI / nPoints;
        const radius = 25;

        for (let i = 0; i < nPoints; ++i) {
            let a = i * aStep;
            new Point(this, x + radius * Math.cos(a), y + radius * Math.sin(a));
        }

        for (let i = 0; i < nPoints - 1; ++i) {
            for (let j = i + 1; j < nPoints; ++j) {
                new Constraint(this, this.vertices[i], this.vertices[j], 0.01, j == i + 1);
            }
        }

        this.boundingBox();
        powerUps.push(this);
    }

    integrate() {
        if (this.collected) return;

        // 缓慢旋转
        this.rotation += this.rotationSpeed;
        
        // 缓慢下落
        for (let p of this.vertices) {
            p.position.y += this.fallSpeed;
        }

        // 检查是否超出屏幕
        if (this.center.y > cheight + 50) {
            this.remove();
        }
    }

    paint(context: CanvasRenderingContext2D) {
        if (this.collected) return;

        context.save();
        context.translate(this.center.x, this.center.y);
        context.rotate(this.rotation);

        // 绘制六边形
        context.beginPath();
        context.moveTo(25, 0);
        for (let i = 1; i < 6; ++i) {
            const angle = (i * Math.PI * 2) / 6;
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
    }

    drag() {
        if (pointer.dragging && !draggingPoint &&
            context.isPointInPath(pointer.x, pointer.y)) {
            
            // 拾取道具
            this.collect();
        }
    }

    collect() {
        this.collected = true;
        aa.play('new');
        playerPowerUps.addPowerUp(this.type);
        this.remove();
    }

    remove() {
        // 从数组中移除
        powerUps = powerUps.filter(p => p !== this);
        vertices = vertices.filter(v => v.parent !== this);
        constraints = constraints.filter(c => c.parent !== this);
    }
}

// 道具配置
const powerUpConfigs: { [key in PowerUpType]: PowerUpConfig } = {
    [PowerUpType.Explosion]: {
        type: PowerUpType.Explosion,
        color: '#FF5252',
        icon: '💥',
        duration: 0.5,
        effect: () => {
            const effect: PowerUpEffect = {
                duration: 0.5,
                remainingTime: 0.5,
                type: PowerUpType.Explosion,
                apply: () => {},
                remove: () => {},
                update: (dt: number) => {
                    effect.remainingTime -= dt;
                }
            };
            return effect;
        }
    },
    [PowerUpType.Shrink]: {
        type: PowerUpType.Shrink,
        color: '#2196F3',
        icon: '🔍',
        duration: 10,
        effect: () => {
            const originalRadii: { [key: number]: number } = {};
            
            const effect: PowerUpEffect = {
                duration: 10,
                remainingTime: 10,
                type: PowerUpType.Shrink,
                apply: () => {
                    // 缩小所有数字球
                    for (let body of bodies) {
                        if (body instanceof Piece) {
                            originalRadii[body.n] = body.r;
                            body.r *= 0.7;
                        }
                    }
                },
                remove: () => {
                    // 恢复原尺寸
                    for (let body of bodies) {
                        if (body instanceof Piece && originalRadii[body.n]) {
                            body.r = originalRadii[body.n];
                        }
                    }
                },
                update: (dt: number) => {
                    effect.remainingTime -= dt;
                }
            };
            return effect;
        }
    },
    [PowerUpType.ExtendCouch]: {
        type: PowerUpType.ExtendCouch,
        color: '#4CAF50',
        icon: '🛋️',
        duration: 10,
        effect: () => {
            let originalWidth: number | null = null;
            
            const effect: PowerUpEffect = {
                duration: 10,
                remainingTime: 10,
                type: PowerUpType.ExtendCouch,
                apply: () => {
                    if (couch) {
                        originalWidth = couch.positions[3].x - couch.positions[0].x;
                        // 加长沙发
                        const extendAmount = originalWidth * 0.3;
                        couch.positions[1].x += extendAmount * 0.5;
                        couch.positions[2].x += extendAmount * 0.5;
                        couch.positions[3].x += extendAmount;
                    }
                },
                remove: () => {
                    if (couch && originalWidth) {
                        // 恢复原长度
                        const extendAmount = (couch.positions[3].x - couch.positions[0].x) - originalWidth;
                        couch.positions[1].x -= extendAmount * 0.5;
                        couch.positions[2].x -= extendAmount * 0.5;
                        couch.positions[3].x -= extendAmount;
                    }
                },
                update: (dt: number) => {
                    effect.remainingTime -= dt;
                }
            };
            return effect;
        }
    },
    [PowerUpType.Float]: {
        type: PowerUpType.Float,
        color: '#9C27B0',
        icon: '🎈',
        duration: 8,
        effect: () => {
            const effect: PowerUpEffect = {
                duration: 8,
                remainingTime: 8,
                type: PowerUpType.Float,
                apply: () => {
                    // 减少重力
                    playerPowerUps.gravityMultiplier *= 0.2;
                },
                remove: () => {
                    // 恢复原重力
                    playerPowerUps.gravityMultiplier /= 0.2;
                },
                update: (dt: number) => {
                    effect.remainingTime -= dt;
                }
            };
            return effect;
        }
    },
    [PowerUpType.SpeedUp]: {
        type: PowerUpType.SpeedUp,
        color: '#FFC107',
        icon: '⚡',
        duration: 12,
        effect: () => {
            const originalIterations = kNumIterations;
            
            const effect: PowerUpEffect = {
                duration: 12,
                remainingTime: 12,
                type: PowerUpType.SpeedUp,
                apply: () => {
                    // 增加物理模拟速度
                    kNumIterations *= 1.5;
                },
                remove: () => {
                    // 恢复原速度
                    kNumIterations = originalIterations;
                },
                update: (dt: number) => {
                    effect.remainingTime -= dt;
                }
            };
            return effect;
        }
    }
};

// 全局变量
let powerUps: PowerUp[] = [];

// 玩家道具管理器
class PlayerPowerUps {
    private powerUps: PowerUpType[] = [];
    private activeEffects: PowerUpEffect[] = [];
    public gravityMultiplier = 1;
    public physicsSpeedMultiplier = 1;
    private maxPowerUps = 3;

    addPowerUp(type: PowerUpType) {
        if (this.powerUps.length >= this.maxPowerUps) {
            // 替换最后一个道具
            this.powerUps.pop();
        }
        this.powerUps.push(type);
        this.updateUI();
    }

    usePowerUp(index: number) {
        if (index < 0 || index >= this.powerUps.length) return;

        const type = this.powerUps[index];
        this.powerUps.splice(index, 1);
        this.updateUI();

        // 应用道具效果
        const effect = powerUpConfigs[type].effect();
        this.activeEffects.push(effect);
        effect.apply();

        if (type === PowerUpType.Explosion) {
            // 爆炸道具需要特殊处理
            this.activateExplosion();
        }

        aa.play('bip');
    }

    private activateExplosion() {
        // 等待用户点击
        const handleClick = (event: MouseEvent) => {
            event.preventDefault();
            
            // 创建爆炸效果
            const explosion = new ExplosionEffect(pointer.x, pointer.y);
            
            // 清除周围的数字球
            const radius = 1.5 * 40; // 1.5倍数字球基础尺寸
            for (let i = bodies.length - 1; i >= 0; --i) {
                const body = bodies[i];
                if (body instanceof Piece) {
                    const distance = body.center.distance(pointer);
                    if (distance <= radius) {
                        // 移除数字球
                        constraints = constraints.filter(c => c.parent != body);
                        vertices = vertices.filter(p => p.parent != body);
                        
                        if (draggingPoint && draggingPoint.parent == body) {
                            draggingPoint = null;
                            pointer.dragging = false;
                        }
                        
                        bodies.splice(i, 1);
                        --count[body.n];
                        aa.play('die');
                    }
                }
            }

            // 移除点击事件监听
            canvas.removeEventListener('click', handleClick);
        };

        canvas.addEventListener('click', handleClick);
    }

    update(dt: number) {
        // 更新活跃效果
        for (let i = this.activeEffects.length - 1; i >= 0; --i) {
            const effect = this.activeEffects[i];
            effect.update(dt);
            
            if (effect.remainingTime <= 0) {
                effect.remove();
                this.activeEffects.splice(i, 1);
            }
        }
    }

    updateUI() {
        // 更新界面显示
        const powerUpContainer = document.getElementById('power-ups');
        if (!powerUpContainer) return;

        powerUpContainer.innerHTML = '';
        
        this.powerUps.forEach((type, index) => {
            const config = powerUpConfigs[type];
            const powerUpElement = document.createElement('div');
            powerUpElement.className = 'power-up-item';
            powerUpElement.style.backgroundColor = config.color;
            powerUpElement.textContent = config.icon;
            powerUpElement.addEventListener('click', () => this.usePowerUp(index));
            powerUpContainer.appendChild(powerUpElement);
        });
    }
}

// 爆炸特效
class ExplosionEffect {
    x: number;
    y: number;
    radius: number;
    maxRadius: number;
    duration: number;
    remainingTime: number;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.radius = 0;
        this.maxRadius = 100;
        this.duration = 0.5;
        this.remainingTime = 0.5;
    }

    update(dt: number) {
        this.remainingTime -= dt;
        if (this.remainingTime <= 0) return;

        // 扩大爆炸范围
        this.radius = this.maxRadius * (1 - this.remainingTime / this.duration);
    }

    paint(context: CanvasRenderingContext2D) {
        if (this.remainingTime <= 0) return;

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
    }
}

// 全局玩家道具管理器
const playerPowerUps = new PlayerPowerUps();

// 导出全局变量
(window as any).powerUps = powerUps;
(window as any).playerPowerUps = playerPowerUps;