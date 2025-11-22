/// <reference path="couch.d.ts" />

class SceneEditor {
    private sceneCanvas: HTMLCanvasElement;
    private sceneContext: CanvasRenderingContext2D;
    private furnitureItemsContainer: HTMLElement;
    private saveSceneButton: HTMLElement;
    private loadSceneButton: HTMLElement;
    private backToMenuButton: HTMLElement;
    private startGameButton: HTMLElement;
    private loadSceneModal: HTMLElement;
    private closeModalButton: HTMLElement;
    private sceneListContainer: HTMLElement;
    private sceneEditor: HTMLElement;
    private homeScreen: HTMLElement;
    private customSceneButton: HTMLElement;
    
    private isDraggingFurniture: boolean = false;
    private draggedFurnitureType: string | null = null;
    private editorFurniture: Furniture[] = [];
    private maxFurnitureCount: number = 10;
    
    constructor() {
        this.initElements();
        this.initEventListeners();
        this.initFurnitureLibrary();
        this.initSceneCanvas();
    }
    
    private initElements(): void {
        this.sceneEditor = document.getElementById('scene-editor') as HTMLElement;
        this.homeScreen = document.getElementById('home') as HTMLElement;
        this.customSceneButton = document.getElementById('custom-scene') as HTMLElement;
        this.sceneCanvas = document.getElementById('scene-canvas') as HTMLCanvasElement;
        this.furnitureItemsContainer = document.getElementById('furniture-items') as HTMLElement;
        this.saveSceneButton = document.getElementById('save-scene') as HTMLElement;
        this.loadSceneButton = document.getElementById('load-scene') as HTMLElement;
        this.backToMenuButton = document.getElementById('back-to-menu') as HTMLElement;
        this.startGameButton = document.getElementById('start-game') as HTMLElement;
        this.loadSceneModal = document.getElementById('load-scene-modal') as HTMLElement;
        this.closeModalButton = document.getElementById('close-modal') as HTMLElement;
        this.sceneListContainer = document.getElementById('scene-list') as HTMLElement;
        
        this.sceneContext = this.sceneCanvas.getContext('2d') as CanvasRenderingContext2D;
    }
    
    private initEventListeners(): void {
        this.customSceneButton.addEventListener('click', () => this.openEditor());
        this.backToMenuButton.addEventListener('click', () => this.closeEditor());
        this.saveSceneButton.addEventListener('click', () => this.saveScene());
        this.loadSceneButton.addEventListener('click', () => this.showLoadModal());
        this.startGameButton.addEventListener('click', () => this.startGame());
        this.closeModalButton.addEventListener('click', () => this.hideLoadModal());
        
        // 场景画布事件
        this.sceneCanvas.addEventListener('mousedown', (e) => this.handleCanvasMouseDown(e));
        this.sceneCanvas.addEventListener('mousemove', (e) => this.handleCanvasMouseMove(e));
        this.sceneCanvas.addEventListener('mouseup', () => this.handleCanvasMouseUp());
        this.sceneCanvas.addEventListener('mouseleave', () => this.handleCanvasMouseUp());
        
        // 键盘事件
        window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    }
    
    private initFurnitureLibrary(): void {
        const furnitureTypes = Furniture.getFurnitureTypes();
        furnitureTypes.forEach(type => {
            const item = document.createElement('div');
            item.className = 'furniture-item';
            item.textContent = type.name;
            item.draggable = true;
            
            item.addEventListener('dragstart', (e) => this.handleFurnitureDragStart(e, type.name));
            item.addEventListener('dragover', (e) => this.handleFurnitureDragOver(e));
            item.addEventListener('drop', (e) => this.handleFurnitureDrop(e, type.name));
            
            this.furnitureItemsContainer.appendChild(item);
        });
    }
    
    private initSceneCanvas(): void {
        // 设置画布尺寸与容器一致
        this.sceneCanvas.width = this.sceneCanvas.offsetWidth;
        this.sceneCanvas.height = this.sceneCanvas.offsetHeight;
        
        // 绘制沙发作为参考
        this.drawCouch();
    }
    
    private drawCouch(): void {
        const context = this.sceneContext;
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
    }
    
    private handleFurnitureDragStart(e: DragEvent, typeName: string): void {
        e.dataTransfer!.setData('text/plain', typeName);
        this.draggedFurnitureType = typeName;
    }
    
    private handleFurnitureDragOver(e: DragEvent): void {
        e.preventDefault();
    }
    
    private handleFurnitureDrop(e: DragEvent, typeName: string): void {
        e.preventDefault();
        this.addFurnitureToScene(typeName, e.clientX, e.clientY);
    }
    
    private handleCanvasMouseDown(e: MouseEvent): void {
        const rect = this.sceneCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // 检查是否点击了现有家具
        for (let i = this.editorFurniture.length - 1; i >= 0; i--) {
            const furniture = this.editorFurniture[i];
            if (this.isPointInFurniture(x, y, furniture)) {
                // 选中家具
                this.editorFurniture.forEach(f => f.selected = false);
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
    }
    
    private handleCanvasMouseMove(e: MouseEvent): void {
        // 可以在这里添加拖拽家具的逻辑
    }
    
    private handleCanvasMouseUp(): void {
        // 结束拖拽
    }
    
    private handleKeyDown(e: KeyboardEvent): void {
        let selectedFurniture: Furniture | undefined;
        for (let i = 0; i < this.editorFurniture.length; i++) {
            if (this.editorFurniture[i].selected) {
                selectedFurniture = this.editorFurniture[i];
                break;
            }
        }
        if (!selectedFurniture) return;
        
        switch(e.key) {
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
    }
    
    private addFurnitureToScene(typeName: string, clientX: number, clientY: number): void {
        if (this.editorFurniture.length >= this.maxFurnitureCount) {
            alert('已达到最大家具数量');
            return;
        }
        
        const rect = this.sceneCanvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        
        const furniture = Furniture.createFurniture(typeName, x, y);
        if (furniture) {
            this.editorFurniture.push(furniture);
            this.redrawScene();
        }
    }
    
    private removeFurniture(furniture: Furniture): void {
        const index = this.editorFurniture.indexOf(furniture);
        if (index !== -1) {
            this.editorFurniture.splice(index, 1);
            this.redrawScene();
        }
    }
    
    private isPointInFurniture(x: number, y: number, furniture: Furniture): boolean {
        const context = this.sceneContext;
        context.beginPath();
        context.rect(
            furniture.center.x - furniture.halfExtents.x,
            furniture.center.y - furniture.halfExtents.y,
            furniture.halfExtents.x * 2,
            furniture.halfExtents.y * 2
        );
        return context.isPointInPath(x, y);
    }
    
    private redrawScene(): void {
        this.sceneContext.clearRect(0, 0, this.sceneCanvas.width, this.sceneCanvas.height);
        this.drawCouch();
        
        this.editorFurniture.forEach(furniture => {
            furniture.paint(this.sceneContext);
        });
    }
    
    private saveScene(): void {
        const sceneData = {
            furniture: this.editorFurniture.map(f => ({
                type: f.type.name,
                x: f.center.x,
                y: f.center.y,
                rotation: f.rotation,
                scale: f.scale
            }))
        };
        
        const now = new Date();
        const year = now.getFullYear();
        const month = ('0' + (now.getMonth() + 1)).slice(-2);
        const day = ('0' + now.getDate()).slice(-2);
        const hours = ('0' + now.getHours()).slice(-2);
        const minutes = ('0' + now.getMinutes()).slice(-2);
        const seconds = ('0' + now.getSeconds()).slice(-2);
        const timestamp = `${year}${month}${day}_${hours}${minutes}${seconds}`;
        const filename = `scene_${timestamp}.json`;
        
        const dataStr = JSON.stringify(sceneData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = filename;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    }
    
    private showLoadModal(): void {
        this.loadSceneModal.style.display = 'flex';
        this.loadSceneList();
    }
    
    private hideLoadModal(): void {
        this.loadSceneModal.style.display = 'none';
    }
    
    private loadSceneList(): void {
        // 这里应该从localStorage或文件系统加载场景列表
        // 现在先模拟一些场景
        this.sceneListContainer.innerHTML = '';
        
        // 模拟场景列表
        const mockScenes = [
            'scene_20231001_120000.json',
            'scene_20231002_133000.json',
            'scene_20231003_154500.json'
        ];
        
        mockScenes.forEach(sceneName => {
            const sceneItem = document.createElement('div');
            sceneItem.className = 'scene-item';
            sceneItem.textContent = sceneName;
            sceneItem.addEventListener('click', () => this.loadScene(sceneName));
            this.sceneListContainer.appendChild(sceneItem);
        });
    }
    
    private loadScene(sceneName: string): void {
        // 这里应该从localStorage或文件系统加载场景数据
        // 现在先模拟加载
        alert(`加载场景: ${sceneName}`);
        this.hideLoadModal();
    }
    
    public openEditor(): void {
        this.homeScreen.style.display = 'none';
        this.sceneEditor.style.display = 'block';
        this.redrawScene();
    }
    
    private closeEditor(): void {
        this.sceneEditor.style.display = 'none';
        this.homeScreen.style.display = 'block';
        
        // 清空编辑器中的家具
        this.editorFurniture.forEach(f => {
            const index = bodies.indexOf(f);
            if (index !== -1) {
                bodies.splice(index, 1);
            }
        });
        this.editorFurniture = [];
    }
    
    private startGame(): void {
        // 隐藏场景编辑器
        this.sceneEditor.style.display = 'none';
        
        // 显示游戏界面
        container.removeChild(this.homeScreen);
        
        // 加载场景数据到游戏中
        const sceneData = this.getCurrentScene();
        if (typeof loadScene === 'function') {
            loadScene(sceneData);
        }
        
        // 开始游戏
        aa.play('new');
        
        if ((isMobile || cscale > 1) && document.body.requestFullscreen) {
            document.body.requestFullscreen();
        }
    }
    
    // 获取当前编辑的场景数据
    public getCurrentScene(): any {
        return {
            furniture: this.editorFurniture.map(f => ({
                type: f.type.name,
                x: f.center.x,
                y: f.center.y,
                rotation: f.rotation,
                scale: f.scale
            }))
        };
    }
}

// 初始化场景编辑器
const sceneEditor = new SceneEditor();

// 导出供其他文件使用
(window as any).sceneEditor = sceneEditor;