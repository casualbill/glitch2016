/// <reference path="couch.d.ts" />

// 动物管理器类
class AnimalManager {
    animals: Animal[]
    maxAnimals: number
    spawnInterval: number
    spawnCounter: number
    isEnabled: boolean
    moveCounter: number
    minMovesBetweenSpawn: number
    maxMovesBetweenSpawn: number

    constructor() {
        this.animals = []
        this.maxAnimals = 3
        this.spawnInterval = 0
        this.spawnCounter = 0
        this.isEnabled = true
        this.moveCounter = 0
        this.minMovesBetweenSpawn = 3
        this.maxMovesBetweenSpawn = 5
    }

    update() {
        if (!this.isEnabled) return

        // 更新所有动物
        for (let i = this.animals.length - 1; i >= 0; --i) {
            const animal = this.animals[i]
            animal.update()

            // 检查动物是否已经离开
            if (animal.isLeaving && animal.vertices.every(p => 
                p.position.x < 0 || p.position.x > cwidth || 
                p.position.y < 0 || p.position.y > cheight
            )) {
                this.animals.splice(i, 1)
            }
        }

        // 检查是否需要生成新动物
        this.checkSpawn()
    }

    checkSpawn() {
        // 检查是否达到最大动物数量
        if (this.animals.length >= this.maxAnimals) return

        // 检查移动次数是否足够
        if (this.moveCounter < this.spawnInterval) return

        // 生成新动物
        this.spawnAnimal()
        this.moveCounter = 0
        this.spawnInterval = this.minMovesBetweenSpawn + Math.floor(Math.random() * (this.maxMovesBetweenSpawn - this.minMovesBetweenSpawn + 1))
    }

    spawnAnimal() {
        const type = getRandomAnimalType()
        const position = getRandomSpawnPosition()
        const animal = new Animal(type, position.x, position.y)
        this.animals.push(animal)

        // 播放生成音效
        aa.play('new')

        // 显示生成动画提示
        this.showSpawnEffect(position.x, position.y)
    }

    showSpawnEffect(x: number, y: number) {
        // 创建一个简单的生成动画
        const effect = {
            x: x,
            y: y,
            radius: 0,
            maxRadius: 50,
            opacity: 1,
            lifeTime: 30
        }

        const updateEffect = () => {
            if (effect.lifeTime <= 0) return

            effect.lifeTime -= 1
            effect.radius += effect.maxRadius / 30
            effect.opacity = effect.lifeTime / 30

            // 绘制效果
            context.save()
            context.globalAlpha = effect.opacity
            context.beginPath()
            context.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2)
            context.strokeStyle = '#FFD600'
            context.lineWidth = 3
            context.stroke()
            context.restore()

            if (effect.lifeTime > 0) {
                requestAnimationFrame(updateEffect)
            }
        }

        updateEffect()
    }

    onMove() {
        if (!this.isEnabled) return
        this.moveCounter += 1
    }

    toggleEnabled(enabled: boolean) {
        this.isEnabled = enabled
        if (!enabled) {
            // 移除所有动物
            for (let animal of this.animals) {
                animal.startLeaving()
            }
        }
    }

    clear() {
        for (let animal of this.animals) {
            animal.remove()
        }
        this.animals = []
        this.spawnCounter = 0
        this.moveCounter = 0
    }
}

// 创建全局动物管理器
const animalManager = new AnimalManager