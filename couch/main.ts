/// <reference path="couch.d.ts" />

// Weather system interfaces
interface WeatherParams {
    name: string;
    frictionMultiplier: number;
    frictionGroundMultiplier: number;
    elasticityMultiplier: number;
    lightIntensity: number;
    shadowBlur: number;
    backgroundColor: string;
    soundName: string;
}

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    opacity: number;
}

// Weather system implementation
const weatherTypes: { [key: string]: WeatherParams } = {
    sunny: {
        name: "Sunny",
        frictionMultiplier: 1.0,
        frictionGroundMultiplier: 1.0,
        elasticityMultiplier: 1.0,
        lightIntensity: 1.0,
        shadowBlur: 25,
        backgroundColor: "#455A64",
        soundName: "sunny"
    },
    rainy: {
        name: "Rainy",
        frictionMultiplier: 0.7,
        frictionGroundMultiplier: 0.7,
        elasticityMultiplier: 0.85,
        lightIntensity: 0.7,
        shadowBlur: 15,
        backgroundColor: "#37474F",
        soundName: "rainy"
    },
    snowy: {
        name: "Snowy",
        frictionMultiplier: 0.5,
        frictionGroundMultiplier: 0.5,
        elasticityMultiplier: 0.75,
        lightIntensity: 0.8,
        shadowBlur: 30,
        backgroundColor: "#546E7A",
        soundName: "snowy"
    },
    foggy: {
        name: "Foggy",
        frictionMultiplier: 1.2,
        frictionGroundMultiplier: 1.2,
        elasticityMultiplier: 1.1,
        lightIntensity: 0.6,
        shadowBlur: 50,
        backgroundColor: "#607D8B",
        soundName: "foggy"
    },
    cloudy: {
        name: "Cloudy",
        frictionMultiplier: 1.0,
        frictionGroundMultiplier: 1.0,
        elasticityMultiplier: 1.0,
        lightIntensity: 0.9,
        shadowBlur: 20,
        backgroundColor: "#4F5B62",
        soundName: "cloudy"
    }
};

let currentWeather: string = "sunny";
let weatherEnabled: boolean = true;
let transitionProgress: number = 0;
let transitionDuration: number = 0.5; // seconds
let transitioning: boolean = false;
let nextWeather: string | null = null;

let particles: Particle[] = [];
const maxParticles = 100;

const kGravity = 0.6
const kAttractiveForce = 0.1
const kNumIterations = 40
const kFriction = 0.9
const kFrictionGround = 0.6
const kForceDrag = 0.24

let bodies = [] as Body[]
let vertices = [] as Point[]
let constraints = [] as Constraint[]

let draggingPoint: Point | null = null

const register0 = new Vec2
const register1 = new Vec2

const count: { [n: number]: number } = {}

//const numberOfCushions = 3

function mainloop() {
    // Update weather transition
    if (transitioning && nextWeather) {
        transitionProgress += 1 / 60; // Assuming 60 FPS
        if (transitionProgress >= transitionDuration) {
            transitioning = false;
            currentWeather = nextWeather;
            nextWeather = null;
            transitionProgress = 0;
            // Apply new weather parameters
            applyWeatherParams();
        }
    }

    // Clear canvas with current weather background
    const weatherParams = weatherTypes[currentWeather];
    context.fillStyle = weatherParams.backgroundColor;
    context.fillRect(0, 0, cwidth, cheight);

    // Update and render weather particles
    if (weatherEnabled) {
        updateParticles();
        renderParticles();
    }

    // Set global light intensity based on weather
    if (weatherEnabled) {
        context.globalAlpha = weatherParams.lightIntensity;
    } else {
        context.globalAlpha = 1.0;
    }

    for (let p of vertices) {
        p.integrate()
    }

    // Apply weather effects to physics
    if (weatherEnabled) {
        applyWeatherPhysics();
    }

    // Reset global alpha
    context.globalAlpha = 1.0;

    let addPieces = false

    for (let i = 3 /*numberOfCushions*/; i < bodies.length; ++i) {
        const b = bodies[i] as Piece
        //if (!(b instanceof Piece)) continue

        if (b.center.y >= cheight + b.r) {
            constraints = constraints.filter(c => c.parent != b)
            vertices = vertices.filter(p => p.parent != b)

            if (draggingPoint && draggingPoint.parent == b) {
                draggingPoint = null
                pointer.dragging = false
            }

            bodies.splice(i, 1)

            --count[b.n]

            aa.play('die')

            addPieces = true

            --i
        }
    }

    for (let i = 3 /*numberOfCushions*/; i < bodies.length - 1; ++i) {
        const b = bodies[i] as Piece
        //if (!(b instanceof Piece)) continue

        const attractDistance = 2.5 * b.r
        let minDistance = 99999
        let other: Piece | null = null
        let index = 0

        for (let j = i + 1; j < bodies.length; ++j) {
            const bb = bodies[j] as Piece
            //if (!(bb instanceof Piece)) continue
            if (b.n != bb.n) continue

            const distance = b.center.distance(bb.center)
            if (distance < attractDistance && distance < minDistance) {
                minDistance = distance
                other = bb
                index = j
            }
        }

        if (!other) continue

        const x = 0.5 * (b.center.x + other.center.x)
        const y = 0.5 * (b.center.y + other.center.y)

        if (minDistance > 2 * b.r) {
            for (let p of b.positions) {
                p.x += (x - p.x) * kAttractiveForce
                p.y += (y - p.y) * kAttractiveForce
            }

            for (let p of other.positions) {
                p.x += (x - p.x) * kAttractiveForce
                p.y += (y - p.y) * kAttractiveForce
            }
        }
        else {
            constraints = constraints.filter(c => c.parent != b && c.parent != other)
            vertices = vertices.filter(p => p.parent != b && p.parent != other)

            if (draggingPoint && (draggingPoint.parent == b || draggingPoint.parent == other)) {
                draggingPoint = null
                pointer.dragging = false
            }

            bodies.splice(index, 1)
            bodies[i] = new Piece(x, y, b.n << 1, false)

            count[b.n] -= 2

            aa.play('bip')

            addPieces = true

            if (b.n == 1024) {
                gameover()
            }
        }
    }

    if (addPieces) {
        addPiecesRateLimit()
    }

    if (draggingPoint) {
        draggingPoint.position.x += (pointer.x - draggingPoint.position.x) * kForceDrag
        draggingPoint.position.y += (pointer.y - draggingPoint.position.y) * kForceDrag
    }

    for (let n = 0; n < kNumIterations; ++n) {
        for (let c of constraints) {
            c.solve()
        }

        for (let b of bodies) {
            b.boundingBox()
        }

        for (let i = 0; i < bodies.length - 1; ++i) {
            for (let j = i + 1; j < bodies.length; ++j) {
                if (sat(bodies[i], bodies[j])) {
                    resolve()
                }
            }
        }
    }

    for (let b of bodies) {
        b.paint(context)
    }

    if (draggingPoint) {
        context.beginPath()
        context.moveTo(draggingPoint.position.x, draggingPoint.position.y)
        context.lineTo(pointer.x, pointer.y)
        context.strokeStyle = '#FFD600'
        context.stroke()
    }

    requestAnimationFrame(mainloop)
}

// Weather system functions
function applyWeatherParams() {
    const weatherParams = weatherTypes[currentWeather];
    
    // Update background color
    backcanvas.style.background = weatherParams.backgroundColor;
    
    // Update shadow settings
    backcontext.shadowBlur = weatherParams.shadowBlur;
    
    // Clear particles and create new ones for current weather
    particles = [];
    if (currentWeather === 'rainy' || currentWeather === 'snowy') {
        for (let i = 0; i < maxParticles; i++) {
            createParticle();
        }
    }
}

function applyWeatherPhysics() {
    const weatherParams = weatherTypes[currentWeather];
    
    // Apply friction multipliers
    const currentFriction = kFriction * weatherParams.frictionMultiplier;
    const currentFrictionGround = kFrictionGround * weatherParams.frictionGroundMultiplier;
    
    // Update all points with new physics parameters
    for (let p of vertices) {
        // Calculate current velocity
        const vx = p.position.x - p.oldPosition.x;
        const vy = p.position.y - p.oldPosition.y;
        
        // Apply friction
        let newVx = vx * currentFriction;
        let newVy = vy * currentFriction;
        
        // Apply ground friction if on ground
        if (p.position.y >= cheight - 1) {
            newVx *= currentFrictionGround;
        }
        
        // Update old position to apply new velocity
        p.oldPosition.x = p.position.x - newVx;
        p.oldPosition.y = p.position.y - newVy;
    }
}

function createParticle() {
    const particle: Particle = {
        x: Math.random() * cwidth,
        y: Math.random() * cheight,
        vx: 0,
        vy: 0,
        size: Math.random() * 3 + 1,
        opacity: Math.random() * 0.5 + 0.5
    };
    
    if (currentWeather === 'rainy') {
        particle.vy = Math.random() * 5 + 3;
        particle.vx = Math.random() * 2 - 1;
        particle.size = Math.random() * 2 + 0.5;
    } else if (currentWeather === 'snowy') {
        particle.vy = Math.random() * 2 + 1;
        particle.vx = Math.random() * 3 - 1.5;
        particle.size = Math.random() * 3 + 1;
    }
    
    particles.push(particle);
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];
        
        // Update position
        particle.x += particle.vx;
        particle.y += particle.vy;
        
        // Add gravity for rain
        if (currentWeather === 'rainy') {
            particle.vy += 0.1;
        }
        
        // Remove particles that are out of bounds
        if (particle.y > cheight || particle.x < 0 || particle.x > cwidth) {
            particles.splice(i, 1);
            // Create new particle to replace it
            if (particles.length < maxParticles) {
                createParticle();
            }
        }
    }
}

function renderParticles() {
    context.save();
    
    if (currentWeather === 'rainy') {
        context.fillStyle = 'rgba(174, 194, 224, 0.8)';
        for (let particle of particles) {
            context.fillRect(particle.x, particle.y, particle.size, particle.size * 3);
        }
    } else if (currentWeather === 'snowy') {
        context.fillStyle = 'rgba(255, 255, 255, 0.8)';
        for (let particle of particles) {
            context.beginPath();
            context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            context.fill();
        }
    } else if (currentWeather === 'foggy') {
        // Add fog effect
        context.fillStyle = 'rgba(100, 120, 140, 0.3)';
        context.fillRect(0, 0, cwidth, cheight);
    }
    
    context.restore();
}

function switchWeather(weather: string) {
    if (weatherEnabled && weather !== currentWeather) {
        nextWeather = weather;
        transitioning = true;
        transitionProgress = 0;
    }
}

function cycleWeather() {
    const weatherKeys = Object.keys(weatherTypes);
    const currentIndex = weatherKeys.indexOf(currentWeather);
    const nextIndex = (currentIndex + 1) % weatherKeys.length;
    switchWeather(weatherKeys[nextIndex]);
}

// Load saved weather settings from localStorage
function loadWeatherSettings() {
    const savedWeather = localStorage.getItem('couch2048_weather');
    const savedWeatherEnabled = localStorage.getItem('couch2048_weatherEnabled');
    
    if (savedWeather && weatherTypes[savedWeather]) {
        currentWeather = savedWeather;
    }
    
    if (savedWeatherEnabled !== null) {
        weatherEnabled = savedWeatherEnabled === 'true';
    }
    
    applyWeatherParams();
}

// Save weather settings to localStorage
function saveWeatherSettings() {
    localStorage.setItem('couch2048_weather', currentWeather);
    localStorage.setItem('couch2048_weatherEnabled', weatherEnabled.toString());
}

function spawnLocation() {
    return (Math.random() * 0.3 + 0.35) * cwidth
}

const addPiecesRateLimit = debounce(function () {
    const has256 = count[256] || count[512] || count[1024]

    if (count[2]) {
        new Piece(spawnLocation())
    }
    else if (count[4]) {
        new Piece(spawnLocation(), -44, 4)
    }
    else if (has256) {
        if (count[8]) {
            new Piece(spawnLocation(), -48, 8)
        }
        else {
            new Piece(0.35 * cwidth, -44, 4)
            new Piece(0.65 * cwidth, -44, 4)
        }
    }
    else {
        new Piece(0.35 * cwidth)
        new Piece(0.65 * cwidth)
    }

    aa.play('new')
}, 300)

let couch: Cushion | null = null
let armrest0: Cushion | null = null
let armrest1: Cushion | null = null

function init() {
    for (let n = 2; n <= 2048; n *= 2) {
        count[n] = 0
    }

    couch = new Cushion(280, 480, 400, 60)
    armrest0 = new Cushion(220, 420, 60, 120)
    armrest1 = new Cushion(680, 420, 60, 120)

    new Constraint(couch, couch.handle0, armrest0.handle0, 0.1)
    new Constraint(couch, couch.handle1, armrest1.handle1, 0.1)

    const y = cheight * 0.5

    new Piece(0.35 * cwidth, y)
    new Piece(0.65 * cwidth, y)
}
