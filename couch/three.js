/// <reference path="couch.d.ts" />
var scene;
var camera;
var renderer;
var controls;
var meshes = {};
function initThree() {
    // 创建场景
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB);
    scene.fog = new THREE.Fog(0x87CEEB, 1000, 2000);
    // 创建相机
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
    camera.position.set(0, 500, 800);
    camera.lookAt(0, 200, 0);
    // 创建渲染器
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setPixelRatio(window.devicePixelRatio);
    // 添加到DOM
    container.appendChild(renderer.domElement);
    // 创建轨道控制器
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 300;
    controls.maxDistance = 1500;
    controls.maxPolarAngle = Math.PI / 2 - 0.1;
    // 添加光照
    initLights();
    // 添加地面
    initGround();
    // 监听窗口大小变化
    window.addEventListener('resize', onWindowResize, false);
}
function initLights() {
    // 环境光
    var ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);
    // 方向光
    var directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(500, 1000, 500);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 5000;
    directionalLight.shadow.camera.left = -1000;
    directionalLight.shadow.camera.right = 1000;
    directionalLight.shadow.camera.top = 1000;
    directionalLight.shadow.camera.bottom = -1000;
    scene.add(directionalLight);
    // 点光源
    var pointLight = new THREE.PointLight(0xffffff, 0.5, 1000);
    pointLight.position.set(-500, 500, -500);
    scene.add(pointLight);
}
function initGround() {
    var groundGeometry = new THREE.PlaneGeometry(2000, 2000);
    var groundMaterial = new THREE.MeshStandardMaterial({ color: 0x90EE90 });
    var ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
}
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}
function createMesh(body) {
    var geometry;
    var material;
    if (body instanceof Cushion) {
        // 创建沙发垫几何体
        var positions = body.positions;
        geometry = new THREE.BufferGeometry();
        var vertices_1 = new Float32Array(positions.length * 3);
        for (var i = 0; i < positions.length; i++) {
            vertices_1[i * 3] = positions[i].x - cwidth / 2;
            vertices_1[i * 3 + 1] = positions[i].y;
            vertices_1[i * 3 + 2] = positions[i].z;
        }
        geometry.addAttribute('position', new THREE.BufferAttribute(vertices_1, 3));
        // 创建简单的三角形面
        var indices = [];
        for (var i = 1; i < positions.length - 1; i++) {
            indices.push(0, i, i + 1);
        }
        geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(indices), 1));
        geometry.computeFaceNormals();
        // 布料材质
        material = new THREE.MeshStandardMaterial({
            color: 0x8B4513,
            roughness: 0.8,
            metalness: 0.2,
            side: THREE.DoubleSide
        });
    }
    else if (body instanceof Piece) {
        // 创建数字球几何体
        geometry = new THREE.SphereGeometry(body.r, 32, 32);
        // 发光材质
        material = new THREE.MeshStandardMaterial({
            color: getPieceColor(body.n),
            emissive: getPieceColor(body.n),
            emissiveIntensity: 0.3,
            roughness: 0.5,
            metalness: 0.5
        });
    }
    else {
        // 默认几何体
        geometry = new THREE.BoxGeometry(50, 50, 50);
        material = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
    }
    var mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
}
function getPieceColor(n) {
    var colors = {
        2: 0xEEE4DA,
        4: 0xEDE0C8,
        8: 0xF2B179,
        16: 0xF59563,
        32: 0xF67C5F,
        64: 0xF65E3B,
        128: 0xEDCF72,
        256: 0xEDCC61,
        512: 0xECC850,
        1024: 0xEDC22E,
        2048: 0xEDC20F
    };
    return colors[n] || 0xEDC20F;
}
function updateMesh(body) {
    if (!meshes[body.id]) {
        meshes[body.id] = createMesh(body);
    }
    var mesh = meshes[body.id];
    if (body instanceof Cushion) {
        // 更新沙发垫顶点
        var positions = body.positions;
        var geometry = mesh.geometry;
        var vertices_2 = geometry.attributes.position.array;
        for (var i = 0; i < positions.length; i++) {
            vertices_2[i * 3] = positions[i].x - cwidth / 2;
            vertices_2[i * 3 + 1] = positions[i].y;
            vertices_2[i * 3 + 2] = positions[i].z;
        }
        geometry.attributes.position.needsUpdate = true;
        geometry.computeVertexNormals();
    }
    else if (body instanceof Piece) {
        // 更新数字球位置
        mesh.position.set(body.center.x - cwidth / 2, body.center.y, body.center.z);
    }
}
function removeMesh(body) {
    if (meshes[body.id]) {
        scene.remove(meshes[body.id]);
        delete meshes[body.id];
    }
}
function renderThree() {
    controls.update();
    renderer.render(scene, camera);
}
// 导出函数供其他文件使用
window.initThree = initThree(window).updateMesh = updateMesh(window).removeMesh = removeMesh(window).renderThree = renderThree;
