/**
 * 操作记录与回放功能
 */
/// <reference path="couch.d.ts" />

interface IOperation {
    type: string;
    timestamp: number;
    data: any;
}

interface IGameState {
    timestamp: number;
    bodies: Array<{n: number; x: number; y: number;}>
    score?: number;
}

interface IReplayData {
    version: string;
    startTime: number;
    endTime: number;
    operations: IOperation[];
    states: IGameState[];
    finalScore: number;
}

class ReplaySystem {
    private recording: boolean = false;
    private playing: boolean = false;
    private paused: boolean = false;
    private currentTime: number = 0;
    private startTime: number = 0;
    private speed: number = 1;
    private operations: IOperation[] = [];
    private states: IGameState[] = [];
    private replayData: IReplayData | null = null;
    private currentOperationIndex: number = 0;
    private currentStateIndex: number = 0;
    private originalMainLoop: (() => void) | null = null;
    private onGameOverCallback: (() => void) | null = null;

    constructor() {
        this.initUI();
        this.handleUrlHash();
    }

    private handleUrlHash(): void {
        const hash = window.location.hash;
        if (hash.indexOf('#replay=') === 0) {
            const encodedData = hash.slice(8);
            this.importReplay(encodedData);
        }
    }

    private initUI(): void {
        // 创建回放控制界面
        const controlPanel = document.createElement('div');
        controlPanel.id = 'replay-controls';
        controlPanel.innerHTML = `
            <div class="replay-control">
                <button id="record-btn">开始记录</button>
                <button id="stop-record-btn" disabled>停止记录</button>
                <button id="save-replay-btn" disabled>保存回放</button>
                <button id="load-replay-btn">加载回放</button>
                <button id="play-btn" disabled>播放</button>
                <button id="pause-btn" disabled>暂停</button>
                <button id="stop-btn" disabled>停止</button>
                <button id="share-btn" disabled>分享</button>
                <input type="range" id="speed-slider" min="0.5" max="4" step="0.5" value="1">
                <span id="speed-value">1x</span>
                <input type="range" id="time-slider" min="0" max="100" value="0">
                <span id="time-display">00:00</span>
            </div>
        `;
        document.body.appendChild(controlPanel);

        // 添加样式
        const style = document.createElement('style');
        style.textContent = `
            #replay-controls {
                position: absolute;
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: rgba(0, 0, 0, 0.7);
                padding: 10px;
                border-radius: 5px;
                color: white;
                font-family: Arial, sans-serif;
                font-size: 14px;
                z-index: 1000;
            }

            .replay-control button {
                margin: 0 5px;
                padding: 5px 10px;
                border: none;
                border-radius: 3px;
                cursor: pointer;
                background: #4CAF50;
                color: white;
            }

            .replay-control button:disabled {
                background: #cccccc;
                cursor: not-allowed;
            }

            .replay-control input[type="range"] {
                margin: 0 5px;
                width: 100px;
            }

            .replay-control span {
                margin: 0 5px;
            }
        `;
        document.head.appendChild(style);

        // 绑定事件
        document.getElementById('record-btn')!.addEventListener('click', () => this.startRecording());
        document.getElementById('stop-record-btn')!.addEventListener('click', () => this.stopRecording());
        document.getElementById('save-replay-btn')!.addEventListener('click', () => this.saveReplay());
        document.getElementById('load-replay-btn')!.addEventListener('click', () => this.loadReplay());
        document.getElementById('play-btn')!.addEventListener('click', () => this.playReplay());
        document.getElementById('pause-btn')!.addEventListener('click', () => this.pauseReplay());
        document.getElementById('stop-btn')!.addEventListener('click', () => this.stopReplay());
        document.getElementById('speed-slider')!.addEventListener('input', (e) => {
            this.speed = parseFloat((e.target as HTMLInputElement).value);
            document.getElementById('speed-value')!.textContent = `${this.speed}x`;
        });
        document.getElementById('time-slider')!.addEventListener('input', (e) => {
            if (this.replayData) {
                const percentage = parseFloat((e.target as HTMLInputElement).value);
                this.currentTime = this.replayData.startTime + (this.replayData.endTime - this.replayData.startTime) * percentage / 100;
                this.updateTimeDisplay();
            }
        });
        document.getElementById('share-btn')!.addEventListener('click', () => this.copyShareLink());
    }

    private updateTimeDisplay(): void {
        if (this.replayData) {
            const totalSeconds = Math.floor((this.currentTime - this.replayData.startTime) / 1000);
            const minutes = Math.floor(totalSeconds / 60);
            const seconds = totalSeconds % 60;
            document.getElementById('time-display')!.textContent = `${minutes.toString().length === 1 ? '0' + minutes : minutes}:${seconds.toString().length === 1 ? '0' + seconds : seconds}`;
            
            const percentage = ((this.currentTime - this.replayData.startTime) / (this.replayData.endTime - this.replayData.startTime)) * 100;
            (document.getElementById('time-slider') as HTMLInputElement).value = percentage.toString();
        }
    }

    startRecording(): void {
        this.recording = true;
        this.startTime = Date.now();
        this.operations = [];
        this.states = [];
        
        // 记录初始状态
        this.recordState();
        
        // 替换游戏结束函数
        this.onGameOverCallback = window.gameover;
        window.gameover = () => this.onGameOver();
        
        // 更新UI
        (document.getElementById('record-btn') as HTMLButtonElement).disabled = true;
        (document.getElementById('stop-record-btn') as HTMLButtonElement).disabled = false;
        (document.getElementById('save-replay-btn') as HTMLButtonElement).disabled = true;
        console.log('开始记录操作');
    }

    stopRecording(): void {
        this.recording = false;
        
        // 恢复原始函数
        if (this.onGameOverCallback) {
            window.gameover = this.onGameOverCallback;
        }
        
        // 更新UI
        (document.getElementById('record-btn') as HTMLButtonElement).disabled = false;
        (document.getElementById('stop-record-btn') as HTMLButtonElement).disabled = true;
        (document.getElementById('save-replay-btn') as HTMLButtonElement).disabled = false;
        (document.getElementById('share-btn') as HTMLButtonElement).disabled = false;
        console.log('停止记录操作');
    }

    // 记录操作的方法，需要在mainloop中调用
    recordOperation(): void {
        if (!this.recording) return;
        
        // 记录操作
        if (pointer.dragging && draggingPoint) {
            this.operations.push({
                type: 'drag',
                timestamp: Date.now(),
                data: {
                    pieceId: (draggingPoint.parent as Piece).n,
                    x: pointer.x,
                    y: pointer.y
                }
            });
        }
        
        // 定期记录游戏状态（每100ms）
        if (this.states.length === 0 || Date.now() - this.states[this.states.length - 1].timestamp > 100) {
            this.recordState();
        }
    }

    private recordState(): void {
        const state: IGameState = {
            timestamp: Date.now(),
            bodies: bodies.map(b => ({
                n: (b as Piece).n,
                x: b.center.x,
                y: b.center.y
            }))
        };
        this.states.push(state);
    }

    private onGameOver(): void {
        this.stopRecording();
        if (this.onGameOverCallback) {
            this.onGameOverCallback();
        }
    }

    saveReplay(): void {
        if (this.operations.length === 0) {
            alert('没有可保存的操作记录');
            return;
        }
        
        const replayData: IReplayData = {
            version: '1.0',
            startTime: this.startTime,
            endTime: Date.now(),
            operations: this.compressOperations(this.operations),
            states: this.states,
            finalScore: this.calculateScore()
        };
        
        // 下载文件
        const dataStr = JSON.stringify(replayData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `couch2048_replay_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}_score${replayData.finalScore}.json`;
        link.click();
        URL.revokeObjectURL(url);
        
        console.log('回放文件已保存');
    }

    exportReplay(): string {
        if (this.operations.length === 0) {
            alert('没有可导出的操作记录');
            return '';
        }
        
        const replayData: IReplayData = {
            version: '1.0',
            startTime: this.startTime,
            endTime: Date.now(),
            operations: this.compressOperations(this.operations),
            states: this.states,
            finalScore: this.calculateScore()
        };
        
        // 压缩并编码为Base64
        const dataStr = JSON.stringify(replayData);
        const compressed = this.compressData(dataStr);
        return btoa(compressed);
    }

    private compressData(data: string): string {
        // 使用LZ77算法进行简单压缩
        let compressed = '';
        let i = 0;
        const n = data.length;
        
        while (i < n) {
            let j = Math.max(0, i - 100);
            let bestLength = 0;
            let bestOffset = 0;
            
            while (j < i) {
                let length = 0;
                while (i + length < n && data[j + length] === data[i + length] && length < 10) {
                    length++;
                }
                
                if (length > bestLength) {
                    bestLength = length;
                    bestOffset = i - j;
                }
                
                j++;
            }
            
            if (bestLength >= 3) {
                compressed += String.fromCharCode(parseInt(bestOffset.toString(16), 16)) + String.fromCharCode(parseInt(bestLength.toString(16), 16));
                i += bestLength;
            } else {
                compressed += data[i];
                i++;
            }
        }
        
        return compressed;
    }

    importReplay(encodedData: string): void {
        try {
            // 解码并解压缩
            const compressed = atob(encodedData);
            const dataStr = this.decompressData(compressed);
            this.replayData = JSON.parse(dataStr);
            if (this.replayData) { this.replayData.operations = this.decompressOperations(this.replayData.operations); }
            console.log('回放文件已导入');
            
            // 更新UI
            (document.getElementById('play-btn') as HTMLButtonElement).disabled = false;
        (document.getElementById('pause-btn') as HTMLButtonElement).disabled = true;
        (document.getElementById('stop-btn') as HTMLButtonElement).disabled = true;
            
            // 初始化时间滑块
        (document.getElementById('time-slider') as HTMLInputElement).max = '100';
        (document.getElementById('time-slider') as HTMLInputElement).value = '0';
            if (this.replayData) { this.currentTime = this.replayData.startTime; }
            this.updateTimeDisplay();
        } catch (error) {
            console.error('导入回放文件失败:', error);
            alert('导入回放文件失败，请确保文件格式正确');
        }
    }

    generateShareLink(): string {
        if (this.operations.length === 0) {
            alert('没有可分享的操作记录');
            return '';
        }
        
        const encodedData = this.exportReplay();
        const shareUrl = `${window.location.origin}${window.location.pathname}#replay=${encodedData}`;
        return shareUrl;
    }

    copyShareLink(): void {
        const shareUrl = this.generateShareLink();
        if (shareUrl) {
            navigator.clipboard.writeText(shareUrl).then(() => {
                alert('分享链接已复制到剪贴板');
            }).catch(err => {
                console.error('复制链接失败:', err);
                alert('复制链接失败，请手动复制');
            });
        }
    }

    private decompressData(compressed: string): string {
        // 解压缩LZ77算法压缩的数据
        let decompressed = '';
        let i = 0;
        const n = compressed.length;
        
        while (i < n) {
            const charCode = compressed.charCodeAt(i);
            
            if (charCode < 0x20) {
                // 压缩标记
                const offset = compressed.charCodeAt(i + 1);
                const length = compressed.charCodeAt(i + 2);
                const start = decompressed.length - offset;
                
                for (let j = 0; j < length; j++) {
                    decompressed += decompressed[start + j];
                }
                
                i += 3;
            } else {
                // 普通字符
                decompressed += compressed[i];
                i++;
            }
        }
        
        return decompressed;
    }

    private compressOperations(operations: IOperation[]): IOperation[] {
        if (operations.length === 0) return [];
        
        const compressed: IOperation[] = [operations[0]];
        let lastOperation = operations[0];
        
        for (let i = 1; i < operations.length; i++) {
            const current = operations[i];
            
            // 压缩连续的拖拽操作
            if (current.type === 'drag' && lastOperation.type === 'drag') {
                // 如果拖拽的是同一个物体，并且时间间隔小于50ms，只保留最后一个
                if (current.data.pieceId === lastOperation.data.pieceId && 
                    current.timestamp - lastOperation.timestamp < 50) {
                    compressed[compressed.length - 1] = current;
                } else {
                    compressed.push(current);
                }
            } else {
                compressed.push(current);
            }
            
            lastOperation = current;
        }
        
        return compressed;
    }

    private calculateScore(): number {
        let score = 0;
        for (let n in count) {
            const value = parseInt(n);
            score += value * count[n];
        }
        return score;
    }

    loadReplay(): void {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'application/json';
        input.onchange = (e) => {
            const file = (e.target as HTMLInputElement).files![0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        this.replayData = JSON.parse(event.target!.result as string);
                        if (this.replayData) { this.replayData.operations = this.decompressOperations(this.replayData.operations); }
                        console.log('回放文件已加载');
                        
                        // 更新UI
                        (document.getElementById('play-btn') as HTMLButtonElement).disabled = false;
                        (document.getElementById('pause-btn') as HTMLButtonElement).disabled = true;
                        (document.getElementById('stop-btn') as HTMLButtonElement).disabled = true;
                        
                        // 初始化时间滑块
                        (document.getElementById('time-slider') as HTMLInputElement).max = '100';
                        (document.getElementById('time-slider') as HTMLInputElement).value = '0';
                        if (this.replayData) { this.currentTime = this.replayData.startTime; }
                        this.updateTimeDisplay();
                    } catch (error) {
                        console.error('加载回放文件失败:', error);
                        alert('加载回放文件失败，请确保文件格式正确');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }

    private decompressOperations(operations: IOperation[]): IOperation[] {
        // 这里可以添加解压缩逻辑，如果需要的话
        return operations;
    }

    playReplay(): void {
        if (!this.replayData) {
            alert('请先加载回放文件');
            return;
        }
        
        this.playing = true;
        this.paused = false;
        this.currentTime = this.replayData.startTime;
        this.currentOperationIndex = 0;
        this.currentStateIndex = 0;
        
        // 重置游戏状态
        reset();
        
        // 替换主循环
        this.originalMainLoop = window.mainloop;
        window.mainloop = () => this.replayMainLoop();
        
        // 更新UI
        (document.getElementById('play-btn') as HTMLButtonElement).disabled = true;
        (document.getElementById('pause-btn') as HTMLButtonElement).disabled = false;
        (document.getElementById('stop-btn') as HTMLButtonElement).disabled = false;
        (document.getElementById('record-btn') as HTMLButtonElement).disabled = true;
        console.log('开始回放');
    }

    pauseReplay(): void {
        this.paused = !this.paused;
        (document.getElementById('pause-btn') as HTMLButtonElement).textContent = this.paused ? '继续' : '暂停';
        console.log(this.paused ? '回放已暂停' : '回放继续');
    }

    stopReplay(): void {
        this.playing = false;
        this.paused = false;
        
        // 恢复原始主循环
        if (this.originalMainLoop) {
            window.mainloop = this.originalMainLoop;
            requestAnimationFrame(window.mainloop);
        }
        
        // 更新UI
        (document.getElementById('play-btn') as HTMLButtonElement).disabled = false;
        (document.getElementById('pause-btn') as HTMLButtonElement).disabled = true;
        (document.getElementById('pause-btn') as HTMLButtonElement).textContent = '暂停';
        (document.getElementById('stop-btn') as HTMLButtonElement).disabled = true;
        (document.getElementById('record-btn') as HTMLButtonElement).disabled = false;
        console.log('回放已停止');
    }

    private replayMainLoop(): void {
        if (!this.playing || !this.replayData) return;
        
        if (!this.paused) {
            const now = Date.now();
            const elapsed = (now - this.currentTime) * this.speed;
            this.currentTime += elapsed;
            
            // 更新游戏状态到当前时间点
            this.updateReplayState();
            
            // 执行当前时间点的操作
            this.executeOperations();
            
            // 更新时间显示
            this.updateTimeDisplay();
            
            // 检查是否回放结束
            if (this.currentTime >= this.replayData.endTime) {
                this.stopReplay();
                gameover();
                return;
            }
        }
        
        // 继续下一帧
        requestAnimationFrame(() => this.replayMainLoop());
    }

    private updateReplayState(): void {
        // 找到当前时间点的游戏状态
        while (this.currentStateIndex < this.replayData!.states.length - 1 && 
               this.replayData!.states[this.currentStateIndex + 1].timestamp <= this.currentTime) {
            this.currentStateIndex++;
        }
        
        const currentState = this.replayData!.states[this.currentStateIndex];
        
        // 更新游戏状态
        bodies = [];
        vertices = [];
        constraints = [];
        
        // 重新创建所有物体
        for (let bodyData of currentState.bodies) {
            new Piece(bodyData.x, bodyData.y, bodyData.n);
        }
        
        // 重新创建沙发和扶手
        couch = new Cushion(280, 480, 400, 60);
        armrest0 = new Cushion(220, 420, 60, 120);
        armrest1 = new Cushion(680, 420, 60, 120);
        
        new Constraint(couch, couch.handle0, armrest0.handle0, 0.1);
        new Constraint(couch, couch.handle1, armrest1.handle1, 0.1);
    }

    private executeOperations(): void {
        // 执行所有在当前时间点之前的操作
        while (this.currentOperationIndex < this.replayData!.operations.length && 
               this.replayData!.operations[this.currentOperationIndex].timestamp <= this.currentTime) {
            const operation = this.replayData!.operations[this.currentOperationIndex];
            this.executeOperation(operation);
            this.currentOperationIndex++;
        }
    }

    private executeOperation(operation: IOperation): void {
        switch (operation.type) {
            case 'drag':
                // 找到对应的物体并模拟拖拽
                const pieceId = operation.data.pieceId;
                const piece = (bodies as Array<Body>).filter(b => (b as Piece).n === pieceId)[0] as Piece;
                if (piece && piece.vertices.length > 0) {
                    draggingPoint = piece.vertices[0];
                    pointer.x = operation.data.x;
                    pointer.y = operation.data.y;
                    pointer.dragging = true;
                }
                break;
            // 可以添加其他类型的操作处理
        }
    }
}

// 初始化回放系统
const replaySystem = new ReplaySystem();

// 暴露给全局对象
(window as any).replaySystem = replaySystem;