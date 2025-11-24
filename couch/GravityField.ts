/// <reference path="couch.d.ts" />

class GravityField {
    static active: boolean = false;
    static probability: number = 0.2;
    static minDuration: number = 60000; // 1 minute in milliseconds
    static maxDuration: number = 120000; // 2 minutes in milliseconds
    static minAngle: number = 0; // 0 degrees
    static maxAngle: number = 360; // 360 degrees
    static radius: number = 100;
    static fields: GravityField[] = [];

    id: number;
    center: Vec2;
    radius: number;
    gravity: Vec2;
    color: string;
    creationTime: number;
    duration: number;
    priority: number;

    constructor(x: number, y: number, gravityAngle: number = Math.random() * 360) {
        this.id = Date.now() + Math.random();
        this.center = new Vec2(x, y);
        this.radius = GravityField.radius;
        
        // Convert angle to gravity vector
        const angleRad = gravityAngle * Math.PI / 180;
        this.gravity = new Vec2(Math.sin(angleRad), Math.cos(angleRad));
        this.gravity.multiplyScalar(kGravity); // Use same strength as global gravity
        
        // Generate color based on gravity direction
        this.color = this.getColorFromAngle(gravityAngle);
        
        this.creationTime = Date.now();
        this.duration = GravityField.minDuration + Math.random() * (GravityField.maxDuration - GravityField.minDuration);
        this.priority = Math.random(); // Random priority for overlapping fields
    }

    private getColorFromAngle(angle: number): string {
        // Convert angle (0-360) to hue (0-360)
        const hue = angle;
        return `hsl(${hue}, 100%, 75%)`;
    }

    isExpired(): boolean {
        return Date.now() - this.creationTime > this.duration;
    }

    contains(point: Vec2): boolean {
        return this.center.distance(point) <= this.radius;
    }

    draw(context: CanvasRenderingContext2D) {
        // Draw semi-transparent circle
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.radius, 0, Math.PI * 2);
        context.fillStyle = this.color;
        context.globalAlpha = 0.3;
        context.fill();
        context.globalAlpha = 1;

        // Draw gravity direction arrow
        const arrowLength = this.radius * 0.8;
        const arrowWidth = 10;
        
        // Calculate arrow tip position
        const tipX = this.center.x + this.gravity.x * arrowLength;
        const tipY = this.center.y + this.gravity.y * arrowLength;
        
        // Calculate arrow base position (opposite direction)
        const baseX = this.center.x - this.gravity.x * arrowLength * 0.2;
        const baseY = this.center.y - this.gravity.y * arrowLength * 0.2;
        
        // Calculate perpendicular vectors for arrow wings
        const perpX = -this.gravity.y * arrowWidth;
        const perpY = this.gravity.x * arrowWidth;
        
        context.beginPath();
        context.moveTo(tipX, tipY);
        context.lineTo(baseX + perpX, baseY + perpY);
        context.lineTo(baseX - perpX, baseY - perpY);
        context.closePath();
        
        context.fillStyle = this.color;
        context.fill();
        
        // Draw arrow shaft
        context.beginPath();
        context.moveTo(this.center.x, this.center.y);
        context.lineTo(tipX, tipY);
        context.strokeStyle = this.color;
        context.lineWidth = 3;
        context.stroke();
    }

    static update() {
        // Remove expired fields
        GravityField.fields = GravityField.fields.filter(field => !field.isExpired());
    }

    static drawAll(context: CanvasRenderingContext2D) {
        for (const field of GravityField.fields) {
            field.draw(context);
        }
    }

    static createRandomField(x: number, y: number): GravityField | null {
        if (!GravityField.active) return null;
        
        if (Math.random() > GravityField.probability) return null;
        
        const angle = GravityField.minAngle + Math.random() * (GravityField.maxAngle - GravityField.minAngle);
        const field = new GravityField(x, y, angle);
        GravityField.fields.push(field);
        return field;
    }

    static getGravityForPoint(point: Vec2): Vec2 {
        if (GravityField.fields.length === 0) {
            return new Vec2(0, kGravity); // Default gravity
        }

        // Find all fields that contain the point
        const containingFields = GravityField.fields.filter(field => field.contains(point));
        
        if (containingFields.length === 0) {
            return new Vec2(0, kGravity); // Default gravity
        }

        // Sort by priority (higher first)
        containingFields.sort((a, b) => b.priority - a.priority);
        
        // For now, just return the highest priority field's gravity
        // TODO: Implement gravity vector addition for overlapping fields
        return containingFields[0].gravity;
    }
}