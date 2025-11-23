/**
 * 操作记录与回放功能
 */
/// <reference path="couch.d.ts" />
var ReplaySystem = /** @class */ (function () {
    function ReplaySystem() {
        this.recording = false;
        this.playing = false;
        this.paused = false;
        this.currentTime = 0;
        this.startTime = 0;
        this.speed = 1;
        this.operations = [];
        this.states = [];
        this.replayData = null;
        this.currentOperationIndex = 0;
        this.currentStateIndex = 0;
        this.originalMainLoop = null;
        this.onGameOverCallback = null;
        this.initUI();
        this.handleUrlHash();
    }
    ReplaySystem.prototype.handleUrlHash = function () {
        var hash = window.location.hash;
        if (hash.indexOf('#replay=') === 0) {
            var encodedData = hash.slice(8);
            this.importReplay(encodedData);
        }
    };
    ReplaySystem.prototype.initUI = function () {
        var _this = this;
        // 创建回放控制界面
        var controlPanel = document.createElement('div');
        controlPanel.id = 'replay-controls';
        controlPanel.innerHTML = "\n            <div class=\"replay-control\">\n                <button id=\"record-btn\">\u5F00\u59CB\u8BB0\u5F55</button>\n                <button id=\"stop-record-btn\" disabled>\u505C\u6B62\u8BB0\u5F55</button>\n                <button id=\"save-replay-btn\" disabled>\u4FDD\u5B58\u56DE\u653E</button>\n                <button id=\"load-replay-btn\">\u52A0\u8F7D\u56DE\u653E</button>\n                <button id=\"play-btn\" disabled>\u64AD\u653E</button>\n                <button id=\"pause-btn\" disabled>\u6682\u505C</button>\n                <button id=\"stop-btn\" disabled>\u505C\u6B62</button>\n                <button id=\"share-btn\" disabled>\u5206\u4EAB</button>\n                <input type=\"range\" id=\"speed-slider\" min=\"0.5\" max=\"4\" step=\"0.5\" value=\"1\">\n                <span id=\"speed-value\">1x</span>\n                <input type=\"range\" id=\"time-slider\" min=\"0\" max=\"100\" value=\"0\">\n                <span id=\"time-display\">00:00</span>\n            </div>\n        ";
        document.body.appendChild(controlPanel);
        // 添加样式
        var style = document.createElement('style');
        style.textContent = "\n            #replay-controls {\n                position: absolute;\n                bottom: 20px;\n                left: 50%;\n                transform: translateX(-50%);\n                background: rgba(0, 0, 0, 0.7);\n                padding: 10px;\n                border-radius: 5px;\n                color: white;\n                font-family: Arial, sans-serif;\n                font-size: 14px;\n                z-index: 1000;\n            }\n\n            .replay-control button {\n                margin: 0 5px;\n                padding: 5px 10px;\n                border: none;\n                border-radius: 3px;\n                cursor: pointer;\n                background: #4CAF50;\n                color: white;\n            }\n\n            .replay-control button:disabled {\n                background: #cccccc;\n                cursor: not-allowed;\n            }\n\n            .replay-control input[type=\"range\"] {\n                margin: 0 5px;\n                width: 100px;\n            }\n\n            .replay-control span {\n                margin: 0 5px;\n            }\n        ";
        document.head.appendChild(style);
        // 绑定事件
        document.getElementById('record-btn').addEventListener('click', function () { return _this.startRecording(); });
        document.getElementById('stop-record-btn').addEventListener('click', function () { return _this.stopRecording(); });
        document.getElementById('save-replay-btn').addEventListener('click', function () { return _this.saveReplay(); });
        document.getElementById('load-replay-btn').addEventListener('click', function () { return _this.loadReplay(); });
        document.getElementById('play-btn').addEventListener('click', function () { return _this.playReplay(); });
        document.getElementById('pause-btn').addEventListener('click', function () { return _this.pauseReplay(); });
        document.getElementById('stop-btn').addEventListener('click', function () { return _this.stopReplay(); });
        document.getElementById('speed-slider').addEventListener('input', function (e) {
            _this.speed = parseFloat(e.target.value);
            document.getElementById('speed-value').textContent = "".concat(_this.speed, "x");
        });
        document.getElementById('time-slider').addEventListener('input', function (e) {
            if (_this.replayData) {
                var percentage = parseFloat(e.target.value);
                _this.currentTime = _this.replayData.startTime + (_this.replayData.endTime - _this.replayData.startTime) * percentage / 100;
                _this.updateTimeDisplay();
            }
        });
        document.getElementById('share-btn').addEventListener('click', function () { return _this.copyShareLink(); });
    };
    ReplaySystem.prototype.updateTimeDisplay = function () {
        if (this.replayData) {
            var totalSeconds = Math.floor((this.currentTime - this.replayData.startTime) / 1000);
            var minutes = Math.floor(totalSeconds / 60);
            var seconds = totalSeconds % 60;
            document.getElementById('time-display').textContent = "".concat(minutes.toString().length === 1 ? '0' + minutes : minutes, ":").concat(seconds.toString().length === 1 ? '0' + seconds : seconds);
            var percentage = ((this.currentTime - this.replayData.startTime) / (this.replayData.endTime - this.replayData.startTime)) * 100;
            document.getElementById('time-slider').value = percentage.toString();
        }
    };
    ReplaySystem.prototype.startRecording = function () {
        var _this = this;
        this.recording = true;
        this.startTime = Date.now();
        this.operations = [];
        this.states = [];
        // 记录初始状态
        this.recordState();
        // 替换游戏结束函数
        this.onGameOverCallback = window.gameover;
        window.gameover = function () { return _this.onGameOver(); };
        // 更新UI
        document.getElementById('record-btn').disabled = true;
        document.getElementById('stop-record-btn').disabled = false;
        document.getElementById('save-replay-btn').disabled = true;
        console.log('开始记录操作');
    };
    ReplaySystem.prototype.stopRecording = function () {
        this.recording = false;
        // 恢复原始函数
        if (this.onGameOverCallback) {
            window.gameover = this.onGameOverCallback;
        }
        // 更新UI
        document.getElementById('record-btn').disabled = false;
        document.getElementById('stop-record-btn').disabled = true;
        document.getElementById('save-replay-btn').disabled = false;
        document.getElementById('share-btn').disabled = false;
        console.log('停止记录操作');
    };
    // 记录操作的方法，需要在mainloop中调用
    ReplaySystem.prototype.recordOperation = function () {
        if (!this.recording)
            return;
        // 记录操作
        if (pointer.dragging && draggingPoint) {
            this.operations.push({
                type: 'drag',
                timestamp: Date.now(),
                data: {
                    pieceId: draggingPoint.parent.n,
                    x: pointer.x,
                    y: pointer.y
                }
            });
        }
        // 定期记录游戏状态（每100ms）
        if (this.states.length === 0 || Date.now() - this.states[this.states.length - 1].timestamp > 100) {
            this.recordState();
        }
    };
    ReplaySystem.prototype.recordState = function () {
        var state = {
            timestamp: Date.now(),
            bodies: bodies.map(function (b) { return ({
                n: b.n,
                x: b.center.x,
                y: b.center.y
            }); })
        };
        this.states.push(state);
    };
    ReplaySystem.prototype.onGameOver = function () {
        this.stopRecording();
        if (this.onGameOverCallback) {
            this.onGameOverCallback();
        }
    };
    ReplaySystem.prototype.saveReplay = function () {
        if (this.operations.length === 0) {
            alert('没有可保存的操作记录');
            return;
        }
        var replayData = {
            version: '1.0',
            startTime: this.startTime,
            endTime: Date.now(),
            operations: this.compressOperations(this.operations),
            states: this.states,
            finalScore: this.calculateScore()
        };
        // 下载文件
        var dataStr = JSON.stringify(replayData, null, 2);
        var dataBlob = new Blob([dataStr], { type: 'application/json' });
        var url = URL.createObjectURL(dataBlob);
        var link = document.createElement('a');
        link.href = url;
        link.download = "couch2048_replay_".concat(new Date().toISOString().slice(0, 19).replace(/:/g, '-'), "_score").concat(replayData.finalScore, ".json");
        link.click();
        URL.revokeObjectURL(url);
        console.log('回放文件已保存');
    };
    ReplaySystem.prototype.exportReplay = function () {
        if (this.operations.length === 0) {
            alert('没有可导出的操作记录');
            return '';
        }
        var replayData = {
            version: '1.0',
            startTime: this.startTime,
            endTime: Date.now(),
            operations: this.compressOperations(this.operations),
            states: this.states,
            finalScore: this.calculateScore()
        };
        // 压缩并编码为Base64
        var dataStr = JSON.stringify(replayData);
        var compressed = this.compressData(dataStr);
        return btoa(compressed);
    };
    ReplaySystem.prototype.compressData = function (data) {
        // 使用LZ77算法进行简单压缩
        var compressed = '';
        var i = 0;
        var n = data.length;
        while (i < n) {
            var j = Math.max(0, i - 100);
            var bestLength = 0;
            var bestOffset = 0;
            while (j < i) {
                var length_1 = 0;
                while (i + length_1 < n && data[j + length_1] === data[i + length_1] && length_1 < 10) {
                    length_1++;
                }
                if (length_1 > bestLength) {
                    bestLength = length_1;
                    bestOffset = i - j;
                }
                j++;
            }
            if (bestLength >= 3) {
                compressed += String.fromCharCode(parseInt(bestOffset.toString(16), 16)) + String.fromCharCode(parseInt(bestLength.toString(16), 16));
                i += bestLength;
            }
            else {
                compressed += data[i];
                i++;
            }
        }
        return compressed;
    };
    ReplaySystem.prototype.importReplay = function (encodedData) {
        try {
            // 解码并解压缩
            var compressed = atob(encodedData);
            var dataStr = this.decompressData(compressed);
            this.replayData = JSON.parse(dataStr);
            if (this.replayData) {
                this.replayData.operations = this.decompressOperations(this.replayData.operations);
            }
            console.log('回放文件已导入');
            // 更新UI
            document.getElementById('play-btn').disabled = false;
            document.getElementById('pause-btn').disabled = true;
            document.getElementById('stop-btn').disabled = true;
            // 初始化时间滑块
            document.getElementById('time-slider').max = '100';
            document.getElementById('time-slider').value = '0';
            if (this.replayData) {
                this.currentTime = this.replayData.startTime;
            }
            this.updateTimeDisplay();
        }
        catch (error) {
            console.error('导入回放文件失败:', error);
            alert('导入回放文件失败，请确保文件格式正确');
        }
    };
    ReplaySystem.prototype.generateShareLink = function () {
        if (this.operations.length === 0) {
            alert('没有可分享的操作记录');
            return '';
        }
        var encodedData = this.exportReplay();
        var shareUrl = "".concat(window.location.origin).concat(window.location.pathname, "#replay=").concat(encodedData);
        return shareUrl;
    };
    ReplaySystem.prototype.copyShareLink = function () {
        var shareUrl = this.generateShareLink();
        if (shareUrl) {
            navigator.clipboard.writeText(shareUrl).then(function () {
                alert('分享链接已复制到剪贴板');
            }).catch(function (err) {
                console.error('复制链接失败:', err);
                alert('复制链接失败，请手动复制');
            });
        }
    };
    ReplaySystem.prototype.decompressData = function (compressed) {
        // 解压缩LZ77算法压缩的数据
        var decompressed = '';
        var i = 0;
        var n = compressed.length;
        while (i < n) {
            var charCode = compressed.charCodeAt(i);
            if (charCode < 0x20) {
                // 压缩标记
                var offset = compressed.charCodeAt(i + 1);
                var length_2 = compressed.charCodeAt(i + 2);
                var start_1 = decompressed.length - offset;
                for (var j = 0; j < length_2; j++) {
                    decompressed += decompressed[start_1 + j];
                }
                i += 3;
            }
            else {
                // 普通字符
                decompressed += compressed[i];
                i++;
            }
        }
        return decompressed;
    };
    ReplaySystem.prototype.compressOperations = function (operations) {
        if (operations.length === 0)
            return [];
        var compressed = [operations[0]];
        var lastOperation = operations[0];
        for (var i = 1; i < operations.length; i++) {
            var current = operations[i];
            // 压缩连续的拖拽操作
            if (current.type === 'drag' && lastOperation.type === 'drag') {
                // 如果拖拽的是同一个物体，并且时间间隔小于50ms，只保留最后一个
                if (current.data.pieceId === lastOperation.data.pieceId &&
                    current.timestamp - lastOperation.timestamp < 50) {
                    compressed[compressed.length - 1] = current;
                }
                else {
                    compressed.push(current);
                }
            }
            else {
                compressed.push(current);
            }
            lastOperation = current;
        }
        return compressed;
    };
    ReplaySystem.prototype.calculateScore = function () {
        var score = 0;
        for (var n in count) {
            var value = parseInt(n);
            score += value * count[n];
        }
        return score;
    };
    ReplaySystem.prototype.loadReplay = function () {
        var _this = this;
        var input = document.createElement('input');
        input.type = 'file';
        input.accept = 'application/json';
        input.onchange = function (e) {
            var file = e.target.files[0];
            if (file) {
                var reader = new FileReader();
                reader.onload = function (event) {
                    try {
                        _this.replayData = JSON.parse(event.target.result);
                        if (_this.replayData) {
                            _this.replayData.operations = _this.decompressOperations(_this.replayData.operations);
                        }
                        console.log('回放文件已加载');
                        // 更新UI
                        document.getElementById('play-btn').disabled = false;
                        document.getElementById('pause-btn').disabled = true;
                        document.getElementById('stop-btn').disabled = true;
                        // 初始化时间滑块
                        document.getElementById('time-slider').max = '100';
                        document.getElementById('time-slider').value = '0';
                        if (_this.replayData) {
                            _this.currentTime = _this.replayData.startTime;
                        }
                        _this.updateTimeDisplay();
                    }
                    catch (error) {
                        console.error('加载回放文件失败:', error);
                        alert('加载回放文件失败，请确保文件格式正确');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    };
    ReplaySystem.prototype.decompressOperations = function (operations) {
        // 这里可以添加解压缩逻辑，如果需要的话
        return operations;
    };
    ReplaySystem.prototype.playReplay = function () {
        var _this = this;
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
        window.mainloop = function () { return _this.replayMainLoop(); };
        // 更新UI
        document.getElementById('play-btn').disabled = true;
        document.getElementById('pause-btn').disabled = false;
        document.getElementById('stop-btn').disabled = false;
        document.getElementById('record-btn').disabled = true;
        console.log('开始回放');
    };
    ReplaySystem.prototype.pauseReplay = function () {
        this.paused = !this.paused;
        document.getElementById('pause-btn').textContent = this.paused ? '继续' : '暂停';
        console.log(this.paused ? '回放已暂停' : '回放继续');
    };
    ReplaySystem.prototype.stopReplay = function () {
        this.playing = false;
        this.paused = false;
        // 恢复原始主循环
        if (this.originalMainLoop) {
            window.mainloop = this.originalMainLoop;
            requestAnimationFrame(window.mainloop);
        }
        // 更新UI
        document.getElementById('play-btn').disabled = false;
        document.getElementById('pause-btn').disabled = true;
        document.getElementById('pause-btn').textContent = '暂停';
        document.getElementById('stop-btn').disabled = true;
        document.getElementById('record-btn').disabled = false;
        console.log('回放已停止');
    };
    ReplaySystem.prototype.replayMainLoop = function () {
        var _this = this;
        if (!this.playing || !this.replayData)
            return;
        if (!this.paused) {
            var now = Date.now();
            var elapsed = (now - this.currentTime) * this.speed;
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
        requestAnimationFrame(function () { return _this.replayMainLoop(); });
    };
    ReplaySystem.prototype.updateReplayState = function () {
        // 找到当前时间点的游戏状态
        while (this.currentStateIndex < this.replayData.states.length - 1 &&
            this.replayData.states[this.currentStateIndex + 1].timestamp <= this.currentTime) {
            this.currentStateIndex++;
        }
        var currentState = this.replayData.states[this.currentStateIndex];
        // 更新游戏状态
        bodies = [];
        vertices = [];
        constraints = [];
        // 重新创建所有物体
        for (var _i = 0, _a = currentState.bodies; _i < _a.length; _i++) {
            var bodyData = _a[_i];
            new Piece(bodyData.x, bodyData.y, bodyData.n);
        }
        // 重新创建沙发和扶手
        couch = new Cushion(280, 480, 400, 60);
        armrest0 = new Cushion(220, 420, 60, 120);
        armrest1 = new Cushion(680, 420, 60, 120);
        new Constraint(couch, couch.handle0, armrest0.handle0, 0.1);
        new Constraint(couch, couch.handle1, armrest1.handle1, 0.1);
    };
    ReplaySystem.prototype.executeOperations = function () {
        // 执行所有在当前时间点之前的操作
        while (this.currentOperationIndex < this.replayData.operations.length &&
            this.replayData.operations[this.currentOperationIndex].timestamp <= this.currentTime) {
            var operation = this.replayData.operations[this.currentOperationIndex];
            this.executeOperation(operation);
            this.currentOperationIndex++;
        }
    };
    ReplaySystem.prototype.executeOperation = function (operation) {
        switch (operation.type) {
            case 'drag':
                // 找到对应的物体并模拟拖拽
                var pieceId_1 = operation.data.pieceId;
                var piece = bodies.filter(function (b) { return b.n === pieceId_1; })[0];
                if (piece && piece.vertices.length > 0) {
                    draggingPoint = piece.vertices[0];
                    pointer.x = operation.data.x;
                    pointer.y = operation.data.y;
                    pointer.dragging = true;
                }
                break;
            // 可以添加其他类型的操作处理
        }
    };
    return ReplaySystem;
}());
// 初始化回放系统
var replaySystem = new ReplaySystem();
// 暴露给全局对象
window.replaySystem = replaySystem;
