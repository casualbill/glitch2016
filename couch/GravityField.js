/// <reference path="couch.d.ts" />
var GravityField = /** @class */ (function () {
    function GravityField(x, y, gravityAngle) {
        if (gravityAngle === void 0) { gravityAngle = Math.random() * 360; }
        this.id = Date.now() + Math.random();
        this.center = new Vec2(x, y);
        this.radius = GravityField.radius;
        // Convert angle to gravity vector
        var angleRad = gravityAngle * Math.PI / 180;
        this.gravity = new Vec2(Math.sin(angleRad), Math.cos(angleRad));
        this.gravity.multiplyScalar(kGravity); // Use same strength as global gravity
        // Generate color based on gravity direction
        this.color = this.getColorFromAngle(gravityAngle);
        this.creationTime = Date.now();
        this.duration = GravityField.minDuration + Math.random() * (GravityField.maxDuration - GravityField.minDuration);
        this.priority = Math.random(); // Random priority for overlapping fields
    }
    GravityField.prototype.getColorFromAngle = function (angle) {
        // Convert angle (0-360) to hue (0-360)
        var hue = angle;
        return "hsl(".concat(hue, ", 100%, 75%)");
    };
    GravityField.prototype.isExpired = function () {
        return Date.now() - this.creationTime > this.duration;
    };
    GravityField.prototype.contains = function (point) {
        return this.center.distance(point) <= this.radius;
    };
    GravityField.prototype.draw = function (context) {
        // Draw semi-transparent circle
        context.beginPath();
        context.arc(this.center.x, this.center.y, this.radius, 0, Math.PI * 2);
        context.fillStyle = this.color;
        context.globalAlpha = 0.3;
        context.fill();
        context.globalAlpha = 1;
        // Draw gravity direction arrow
        var arrowLength = this.radius * 0.8;
        var arrowWidth = 10;
        // Calculate arrow tip position
        var tipX = this.center.x + this.gravity.x * arrowLength;
        var tipY = this.center.y + this.gravity.y * arrowLength;
        // Calculate arrow base position (opposite direction)
        var baseX = this.center.x - this.gravity.x * arrowLength * 0.2;
        var baseY = this.center.y - this.gravity.y * arrowLength * 0.2;
        // Calculate perpendicular vectors for arrow wings
        var perpX = -this.gravity.y * arrowWidth;
        var perpY = this.gravity.x * arrowWidth;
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
    };
    GravityField.update = function () {
        // Remove expired fields
        GravityField.fields = GravityField.fields.filter(function (field) { return !field.isExpired(); });
    };
    GravityField.drawAll = function (context) {
        for (var _i = 0, _a = GravityField.fields; _i < _a.length; _i++) {
            var field = _a[_i];
            field.draw(context);
        }
    };
    GravityField.createRandomField = function (x, y) {
        if (!GravityField.active)
            return null;
        if (Math.random() > GravityField.probability)
            return null;
        var angle = GravityField.minAngle + Math.random() * (GravityField.maxAngle - GravityField.minAngle);
        var field = new GravityField(x, y, angle);
        GravityField.fields.push(field);
        return field;
    };
    GravityField.getGravityForPoint = function (point) {
        if (GravityField.fields.length === 0) {
            return new Vec2(0, kGravity); // Default gravity
        }
        // Find all fields that contain the point
        var containingFields = GravityField.fields.filter(function (field) { return field.contains(point); });
        if (containingFields.length === 0) {
            return new Vec2(0, kGravity); // Default gravity
        }
        // Sort by priority (higher first)
        containingFields.sort(function (a, b) { return b.priority - a.priority; });
        // For now, just return the highest priority field's gravity
        // TODO: Implement gravity vector addition for overlapping fields
        return containingFields[0].gravity;
    };
    GravityField.active = false;
    GravityField.probability = 0.2;
    GravityField.minDuration = 60000; // 1 minute in milliseconds
    GravityField.maxDuration = 120000; // 2 minutes in milliseconds
    GravityField.minAngle = 0; // 0 degrees
    GravityField.maxAngle = 360; // 360 degrees
    GravityField.radius = 100;
    GravityField.fields = [];
    return GravityField;
}());
