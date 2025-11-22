/// <reference path="couch.d.ts" />
var SceneEditor = /** @class */ (function () {
    function SceneEditor() {
        this.isDraggingFurniture = false;
        this.draggedFurnitureType = null;
        this.editorFurniture = [];
        this.maxFurnitureCount = 10;
        this.initElements();
        this.initEventListeners();
        this.initFurnitureLibrary();
        this.initSceneCanvas();
    }
    SceneEditor.prototype.initElements = function () {
        this.sceneEditor = document.getElementById('scene-editor');
        this.homeScreen = document.getElementById('home');
        this.customSceneButton = document.getElementById('custom-scene');
        this.sceneCanvas = document.getElementById('scene-canvas');
        this.furnitureItemsContainer = document.getElementById('furniture-items');
        this.saveSceneButton = document.getElementById('save-scene');
        this.loadSceneButton = document.getElementById('load-scene');
        this.backToMenuButton = document.getElementById('back-to-menu');
        this.startGameButton = document.getElementById('start-game');
        this.loadSceneModal = document.getElementById('load-scene-modal');
        this.closeModalButton = document.getElementById('close-modal');
        this.sceneListContainer = document.getElementById('scene-list');
        this.sceneContext = this.sceneCanvas.getContext('2d');
    };
    SceneEditor.prototype.initEventListeners = function () {
        var _this = this;
        this.customSceneButton.addEventListener('click', function () { return _this.openEditor(); });
        this.backToMenuButton.addEventListener('click', function () { return _this.closeEditor(); });
        this.saveSceneButton.addEventListener('click', function () { return _this.saveScene(); });
        this.loadSceneButton.addEventListener('click', function () { return _this.showLoadModal(); });
        this.startGameButton.addEventListener('click', function () { return _this.startGame(); });
        this.closeModalButton.addEventListener('click', function () { return _this.hideLoadModal(); });
        // 场景画布事件
        this.sceneCanvas.addEventListener('mousedown', function (e) { return _this.handleCanvasMouseDown(e); });
        this.sceneCanvas.addEventListener('mousemove', function (e) { return _this.handleCanvasMouseMove(e); });
        this.sceneCanvas.addEventListener('mouseup', function () { return _this.handleCanvasMouseUp(); });
        this.sceneCanvas.addEventListener('mouseleave', function () { return _this.handleCanvasMouseUp(); });
        // 键盘事件
        window.addEventListener('keydown', function (e) { return _this.handleKeyDown(e); });
    };
    SceneEditor.prototype.initFurnitureLibrary = function () {
        var _this = this;
        var furnitureTypes = Furniture.getFurnitureTypes();
        furnitureTypes.forEach(function (type) {
            var item = document.createElement('div');
            item.className = 'furniture-item';
            item.textContent = type.name;
            item.draggable = true;
            item.addEventListener('dragstart', function (e) { return _this.handleFurnitureDragStart(e, type.name); });
            item.addEventListener('dragover', function (e) { return _this.handleFurnitureDragOver(e); });
            item.addEventListener('drop', function (e) { return _this.handleFurnitureDrop(e, type.name); });
            _this.furnitureItemsContainer.appendChild(item);
        });
    };
    SceneEditor.prototype.initSceneCanvas = function () {
        // 设置画布尺寸与容器一致
        this.sceneCanvas.width = this.sceneCanvas.offsetWidth;
        this.sceneCanvas.height = this.sceneCanvas.offsetHeight;
        // 绘制沙发作为参考
        this.drawCouch();
    };
    SceneEditor.prototype.drawCouch = function () {
        var context = this.sceneContext;
        context.save();
        // 绘制沙发主体
        context.fillStyle = '#8B4513';
        context.fillRect(280, 480, 400, 60);
        // 绘制扶手
        context.fillRect(220, 420, 60, 120);
        context.fillRect(680, 420, 60, 120);
        context.strokeStyle = '#000';
        context.lineWidth = 2;
        context.strokeRect(280, 480, 400, 60);
        context.strokeRect(220, 420, 60, 120);
        context.strokeRect(680, 420, 60, 120);
        context.restore();
    };
    SceneEditor.prototype.handleFurnitureDragStart = function (e, typeName) {
        e.dataTransfer.setData('text/plain', typeName);
        this.draggedFurnitureType = typeName;
    };
    SceneEditor.prototype.handleFurnitureDragOver = function (e) {
        e.preventDefault();
    };
    SceneEditor.prototype.handleFurnitureDrop = function (e, typeName) {
        e.preventDefault();
        this.addFurnitureToScene(typeName, e.clientX, e.clientY);
    };
    SceneEditor.prototype.handleCanvasMouseDown = function (e) {
        var rect = this.sceneCanvas.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        // 检查是否点击了现有家具
        for (var i = this.editorFurniture.length - 1; i >= 0; i--) {
            var furniture = this.editorFurniture[i];
            if (this.isPointInFurniture(x, y, furniture)) {
                // 选中家具
                this.editorFurniture.forEach(function (f) { return f.selected = false; });
                furniture.selected = true;
                this.redrawScene();
                return;
            }
        }
        // 如果拖拽中，添加新家具
        if (this.draggedFurnitureType) {
            this.addFurnitureToScene(this.draggedFurnitureType, e.clientX, e.clientY);
            this.draggedFurnitureType = null;
        }
    };
    SceneEditor.prototype.handleCanvasMouseMove = function (e) {
        // 可以在这里添加拖拽家具的逻辑
    };
    SceneEditor.prototype.handleCanvasMouseUp = function () {
        // 结束拖拽
    };
    SceneEditor.prototype.handleKeyDown = function (e) {
        var selectedFurniture;
        for (var i = 0; i < this.editorFurniture.length; i++) {
            if (this.editorFurniture[i].selected) {
                selectedFurniture = this.editorFurniture[i];
                break;
            }
        }
        if (!selectedFurniture)
            return;
        switch (e.key) {
            case 'r':
            case 'R':
                selectedFurniture.rotate(Math.PI / 2);
                this.redrawScene();
                break;
            case 'Delete':
            case 'Backspace':
                this.removeFurniture(selectedFurniture);
                break;
            case '+':
            case '=':
                selectedFurniture.scaleBy(1.1);
                this.redrawScene();
                break;
            case '-':
            case '_':
                selectedFurniture.scaleBy(0.9);
                this.redrawScene();
                break;
        }
    };
    SceneEditor.prototype.addFurnitureToScene = function (typeName, clientX, clientY) {
        if (this.editorFurniture.length >= this.maxFurnitureCount) {
            alert('已达到最大家具数量');
            return;
        }
        var rect = this.sceneCanvas.getBoundingClientRect();
        var x = clientX - rect.left;
        var y = clientY - rect.top;
        var furniture = Furniture.createFurniture(typeName, x, y);
        if (furniture) {
            this.editorFurniture.push(furniture);
            this.redrawScene();
        }
    };
    SceneEditor.prototype.removeFurniture = function (furniture) {
        var index = this.editorFurniture.indexOf(furniture);
        if (index !== -1) {
            this.editorFurniture.splice(index, 1);
            this.redrawScene();
        }
    };
    SceneEditor.prototype.isPointInFurniture = function (x, y, furniture) {
        var context = this.sceneContext;
        context.beginPath();
        context.rect(furniture.center.x - furniture.halfExtents.x, furniture.center.y - furniture.halfExtents.y, furniture.halfExtents.x * 2, furniture.halfExtents.y * 2);
        return context.isPointInPath(x, y);
    };
    SceneEditor.prototype.redrawScene = function () {
        var _this = this;
        this.sceneContext.clearRect(0, 0, this.sceneCanvas.width, this.sceneCanvas.height);
        this.drawCouch();
        this.editorFurniture.forEach(function (furniture) {
            furniture.paint(_this.sceneContext);
        });
    };
    SceneEditor.prototype.saveScene = function () {
        var sceneData = {
            furniture: this.editorFurniture.map(function (f) { return ({
                type: f.type.name,
                x: f.center.x,
                y: f.center.y,
                rotation: f.rotation,
                scale: f.scale
            }); })
        };
        var now = new Date();
        var year = now.getFullYear();
        var month = ('0' + (now.getMonth() + 1)).slice(-2);
        var day = ('0' + now.getDate()).slice(-2);
        var hours = ('0' + now.getHours()).slice(-2);
        var minutes = ('0' + now.getMinutes()).slice(-2);
        var seconds = ('0' + now.getSeconds()).slice(-2);
        var timestamp = "".concat(year).concat(month).concat(day, "_").concat(hours).concat(minutes).concat(seconds);
        var filename = "scene_".concat(timestamp, ".json");
        var dataStr = JSON.stringify(sceneData, null, 2);
        var dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
        var exportFileDefaultName = filename;
        var linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    };
    SceneEditor.prototype.showLoadModal = function () {
        this.loadSceneModal.style.display = 'flex';
        this.loadSceneList();
    };
    SceneEditor.prototype.hideLoadModal = function () {
        this.loadSceneModal.style.display = 'none';
    };
    SceneEditor.prototype.loadSceneList = function () {
        var _this = this;
        // 这里应该从localStorage或文件系统加载场景列表
        // 现在先模拟一些场景
        this.sceneListContainer.innerHTML = '';
        // 模拟场景列表
        var mockScenes = [
            'scene_20231001_120000.json',
            'scene_20231002_133000.json',
            'scene_20231003_154500.json'
        ];
        mockScenes.forEach(function (sceneName) {
            var sceneItem = document.createElement('div');
            sceneItem.className = 'scene-item';
            sceneItem.textContent = sceneName;
            sceneItem.addEventListener('click', function () { return _this.loadScene(sceneName); });
            _this.sceneListContainer.appendChild(sceneItem);
        });
    };
    SceneEditor.prototype.loadScene = function (sceneName) {
        // 这里应该从localStorage或文件系统加载场景数据
        // 现在先模拟加载
        alert("\u52A0\u8F7D\u573A\u666F: ".concat(sceneName));
        this.hideLoadModal();
    };
    SceneEditor.prototype.openEditor = function () {
        this.homeScreen.style.display = 'none';
        this.sceneEditor.style.display = 'block';
        this.redrawScene();
    };
    SceneEditor.prototype.closeEditor = function () {
        this.sceneEditor.style.display = 'none';
        this.homeScreen.style.display = 'block';
        // 清空编辑器中的家具
        this.editorFurniture.forEach(function (f) {
            var index = bodies.indexOf(f);
            if (index !== -1) {
                bodies.splice(index, 1);
            }
        });
        this.editorFurniture = [];
    };
    SceneEditor.prototype.startGame = function () {
        // 隐藏场景编辑器
        this.sceneEditor.style.display = 'none';
        // 显示游戏界面
        container.removeChild(this.homeScreen);
        // 加载场景数据到游戏中
        var sceneData = this.getCurrentScene();
        if (typeof loadScene === 'function') {
            loadScene(sceneData);
        }
        // 开始游戏
        aa.play('new');
        if ((isMobile || cscale > 1) && document.body.requestFullscreen) {
            document.body.requestFullscreen();
        }
    };
    // 获取当前编辑的场景数据
    SceneEditor.prototype.getCurrentScene = function () {
        return {
            furniture: this.editorFurniture.map(function (f) { return ({
                type: f.type.name,
                x: f.center.x,
                y: f.center.y,
                rotation: f.rotation,
                scale: f.scale
            }); })
        };
    };
    return SceneEditor;
}());
// 初始化场景编辑器
var sceneEditor = new SceneEditor();
// 导出供其他文件使用
window.sceneEditor = sceneEditor;
