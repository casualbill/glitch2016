/// <reference path="couch.d.ts" />
var PropType;
(function (PropType) {
    PropType[PropType["Explosion"] = 0] = "Explosion";
    PropType[PropType["Shrink"] = 1] = "Shrink";
    PropType[PropType["Lengthen"] = 2] = "Lengthen";
    PropType[PropType["Float"] = 3] = "Float";
    PropType[PropType["Speed"] = 4] = "Speed";
})(PropType || (PropType = {}));
var Prop = /** @class */ (function () {
    function Prop(type, x, y) {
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
    Prop.prototype.update = function () {
        if (!this.active || this.pickedUp)
            return;
        // Rotate and fall
        this.rotation += this.rotationSpeed;
        this.y += this.fallSpeed;
        // Remove if falls off screen
        if (this.y > cheight + this.r) {
            this.active = false;
        }
    };
    Prop.prototype.paint = function (context) {
        if (!this.active || this.pickedUp)
            return;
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
        context.font = "bold ".concat(this.r * 0.6, "px 'Segoe UI','Helvetica Neue',sans-serif");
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
    };
    Prop.prototype.checkCollision = function (x, y) {
        if (!this.active || this.pickedUp)
            return false;
        var dx = x - this.x;
        var dy = y - this.y;
        return Math.sqrt(dx * dx + dy * dy) <= this.r;
    };
    Prop.prototype.activate = function () {
        this.pickedUp = true;
        this.effectStartTime = Date.now();
    };
    Prop.prototype.isEffectActive = function () {
        if (!this.pickedUp)
            return false;
        return (Date.now() - this.effectStartTime) / 1000 < this.effectDuration;
    };
    Prop.prototype.getEffectRemainingTime = function () {
        if (!this.pickedUp)
            return 0;
        return Math.max(0, this.effectDuration - (Date.now() - this.effectStartTime) / 1000);
    };
    return Prop;
}());
