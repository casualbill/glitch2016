/// <reference path="couch.d.ts" />

enum PropType {
    Explosion,
    Shrink,
    Lengthen,
    Float,
    Speed
}

class Prop {
    type: PropType;
    x: number;
    y: number;
    r: number;
    rotation: number;
    rotationSpeed: number;
    fallSpeed: number;
    color: string;
    active: boolean;
    pickedUp: boolean;
    effectStartTime: number;
    effectDuration: number;

    constructor(type: PropType, x: number, y: number) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.r = 25;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = 0.02 + Math.random() * 0.02;
        this.fallSpeed = 0.5 + Math.random() * 0.5;
        this.active = true;
        this.pickedUp = false;
        this.effectStartTime = 0;

        // Set color based on prop type
        switch (type) {
            case PropType.Explosion:
                this.color = '#FF4444';
                this.effectDuration = 0.5; // seconds
                break;
            case PropType.Shrink:
                this.color = '#4444FF';
                this.effectDuration = 10; // seconds
                break;
            case PropType.Lengthen:
                this.color = '#44FF44';
                this.effectDuration = 10; // seconds
                break;
            case PropType.Float:
                this.color = '#FF44FF';
                this.effectDuration = 8; // seconds
                break;
            case PropType.Speed:
                this.color = '#FFFF44';
                this.effectDuration = 12; // seconds
                break;
        }
    }

    update() {
        if (!this.active || this.pickedUp) return;

        // Rotate and fall
        this.rotation += this.rotationSpeed;
        this.y += this.fallSpeed;

        // Remove if falls off screen
        if (this.y > cheight + this.r) {
            this.active = false;
        }
    }

    paint(context: CanvasRenderingContext2D) {
        if (!this.active || this.pickedUp) return;

        context.save();
        context.translate(this.x, this.y);
        context.rotate(this.rotation);

        // Draw prop circle
        context.beginPath();
        context.arc(0, 0, this.r, 0, Math.PI * 2);
        context.fillStyle = this.color;
        context.fill();

        // Draw prop icon
        context.fillStyle = '#FFFFFF';
        context.font = `bold ${this.r * 0.6}px 'Segoe UI','Helvetica Neue',sans-serif`;
        context.textAlign = 'center';
        context.textBaseline = 'middle';

        switch (this.type) {
            case PropType.Explosion:
                context.fillText('💥', 0, 0);
                break;
            case PropType.Shrink:
                context.fillText('🔍', 0, 0);
                break;
            case PropType.Lengthen:
                context.fillText('📏', 0, 0);
                break;
            case PropType.Float:
                context.fillText('🪂', 0, 0);
                break;
            case PropType.Speed:
                context.fillText('⚡', 0, 0);
                break;
        }

        context.restore();
    }

    checkCollision(x: number, y: number): boolean {
        if (!this.active || this.pickedUp) return false;

        const dx = x - this.x;
        const dy = y - this.y;
        return Math.sqrt(dx * dx + dy * dy) <= this.r;
    }

    activate() {
        this.pickedUp = true;
        this.effectStartTime = Date.now();
    }

    isEffectActive(): boolean {
        if (!this.pickedUp) return false;
        return (Date.now() - this.effectStartTime) / 1000 < this.effectDuration;
    }

    getEffectRemainingTime(): number {
        if (!this.pickedUp) return 0;
        return Math.max(0, this.effectDuration - (Date.now() - this.effectStartTime) / 1000);
    }
}
