/// <reference path="couch.d.ts" />

interface IVec3 {
    x: number
    y: number
    z: number
}

class Vec3 implements IVec3 {
    x: number
    y: number
    z: number

    constructor(x: number = 0, y: number = 0, z: number = 0) {
        this.x = x
        this.y = y
        this.z = z
    }

    set(x: number, y: number, z: number = 0) {
        this.x = x
        this.y = y
        this.z = z
    }

    setTo(other: IVec3) {
        this.x = other.x
        this.y = other.y
        this.z = other.z
    }

    length() {
        return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z)
    }

    distance(other: IVec3) {
        const x = this.x - other.x
        const y = this.y - other.y
        const z = this.z - other.z
        return Math.sqrt(x * x + y * y + z * z)
    }

    add(other: IVec3) {
        this.x += other.x
        this.y += other.y
        this.z += other.z
    }

    subtract(other: IVec3) {
        this.x -= other.x
        this.y -= other.y
        this.z -= other.z
    }

    setSubtract(a: IVec3, b: IVec3) {
        this.x = a.x - b.x
        this.y = a.y - b.y
        this.z = a.z - b.z
    }

    dot(other: IVec3) {
        return this.x * other.x + this.y * other.y + this.z * other.z
    }

    cross(other: IVec3) {
        const x = this.y * other.z - this.z * other.y
        const y = this.z * other.x - this.x * other.z
        const z = this.x * other.y - this.y * other.x
        return new Vec3(x, y, z)
    }

    multiplyScalar(a: number) {
        this.x *= a
        this.y *= a
        this.z *= a
    }

    setMultiplyScalar(other: IVec3, a: number) {
        this.x = other.x * a
        this.y = other.y * a
        this.z = other.z * a
    }

    normalize() {
        const length = this.length()
        if (length > Number.MIN_VALUE) {
            this.x /= length
            this.y /= length
            this.z /= length
        }
        return this
    }

    setNormal(a: IVec3, b: IVec3, c: IVec3) {
        // Calculate normal from three points (a, b, c)
        const ab = new Vec3()
        ab.setSubtract(b, a)
        const ac = new Vec3()
        ac.setSubtract(c, a)
        const cross = ab.cross(ac)
        cross.normalize()
        this.setTo(cross)
    }
}
