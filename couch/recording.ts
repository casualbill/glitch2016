/**
 * 截图和录像功能模块
 */

/// <reference path="couch.d.ts" />

// 全局变量
let isRecording = false;
let mediaRecorder: MediaRecorder | null = null;
let recordedChunks: Blob[] = [];
let recordingStartTime: number = 0;
let recordingTimer: number | null = null;
let isSelectingArea = false;
let selectionStart: { x: number; y: number } | null = null;
let selectionEnd: { x: number; y: number } | null = null;

// DOM元素
const screenshotBtn = document.getElementById('screenshot-btn')!;
const recordBtn = document.getElementById('record-btn')!;
const recordingIndicator = document.getElementById('recording-indicator')!;
const recordingTime = document.getElementById('recording-time')!;

// 创建选择区域的DOM元素
const selectionOverlay = document.createElement('div');
selectionOverlay.id = 'selection-overlay';
const selectionRectangle = document.createElement('div');
selectionRectangle.id = 'selection-rectangle';
document.body.appendChild(selectionOverlay);
document.body.appendChild(selectionRectangle);

/**
 * 自定义padStart函数，兼容ES5
 * @param str 要填充的字符串
 * @param length 填充后的长度
 * @param char 填充字符
 * @returns 填充后的字符串
 */
function padStart(str: string, length: number, char: string = ' '): string {
    if (str.length >= length) return str;
    return new Array(length - str.length + 1).join(char) + str;
}

/**
 * 生成当前时间戳的文件名
 * @param prefix 文件名前缀
 * @param extension 文件扩展名
 * @param isArea 是否是区域截图
 * @returns 完整文件名
 */
function generateFilename(prefix: string, extension: string, isArea: boolean = false): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = padStart(String(now.getMonth() + 1), 2, '0');
    const day = padStart(String(now.getDate()), 2, '0');
    const hours = padStart(String(now.getHours()), 2, '0');
    const minutes = padStart(String(now.getMinutes()), 2, '0');
    const seconds = padStart(String(now.getSeconds()), 2, '0');
    const timestamp = `${year}${month}${day}_${hours}${minutes}${seconds}`;
    const areaSuffix = isArea ? '_area' : '';
    return `${prefix}${areaSuffix}_${timestamp}.${extension}`;
}

/**
 * 下载文件
 * @param blob 文件Blob对象
 * @param filename 文件名
 */
function downloadFile(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/**
 * 完整截图
 */
function takeFullScreenshot(): void {
    // 获取游戏画布
    const canvas = document.getElementById('canvas') as HTMLCanvasElement;
    const backcanvas = document.getElementById('backcanvas') as HTMLCanvasElement;
    
    // 创建一个临时画布，合并背景和前景
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempContext = tempCanvas.getContext('2d')!;
    
    // 绘制背景
    tempContext.drawImage(backcanvas, 0, 0);
    // 绘制前景
    tempContext.drawImage(canvas, 0, 0);
    
    // 保存为PNG
    tempCanvas.toBlob((blob) => {
        if (blob) {
            const filename = generateFilename('couch2048', 'png');
            downloadFile(blob, filename);
        }
    }, 'image/png');
}

/**
 * 区域截图
 * @param start 选择区域的起点
 * @param end 选择区域的终点
 */
function takeAreaScreenshot(start: { x: number; y: number }, end: { x: number; y: number }): void {
    // 获取游戏画布
    const canvas = document.getElementById('canvas') as HTMLCanvasElement;
    const backcanvas = document.getElementById('backcanvas') as HTMLCanvasElement;
    
    // 计算选择区域的实际坐标和尺寸
    const left = Math.min(start.x, end.x);
    const top = Math.min(start.y, end.y);
    const width = Math.abs(end.x - start.x);
    const height = Math.abs(end.y - start.y);
    
    // 创建一个临时画布，合并背景和前景
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = width;
    tempCanvas.height = height;
    const tempContext = tempCanvas.getContext('2d')!;
    
    // 绘制背景
    tempContext.drawImage(backcanvas, left, top, width, height, 0, 0, width, height);
    // 绘制前景
    tempContext.drawImage(canvas, left, top, width, height, 0, 0, width, height);
    
    // 保存为PNG
    tempCanvas.toBlob((blob) => {
        if (blob) {
            const filename = generateFilename('couch2048', 'png', true);
            downloadFile(blob, filename);
        }
    }, 'image/png');
}

/**
 * 开始区域选择模式
 */
function startAreaSelection(): void {
    isSelectingArea = true;
    selectionOverlay.style.display = 'block';
    selectionRectangle.style.display = 'block';
    
    // 阻止游戏交互
    document.body.style.pointerEvents = 'none';
    selectionOverlay.style.pointerEvents = 'auto';
    selectionRectangle.style.pointerEvents = 'auto';
}

/**
 * 结束区域选择模式
 * @param save 是否保存截图
 */
function endAreaSelection(save: boolean = false): void {
    isSelectingArea = false;
    selectionOverlay.style.display = 'none';
    selectionRectangle.style.display = 'none';
    selectionRectangle.style.left = '0px';
    selectionRectangle.style.top = '0px';
    selectionRectangle.style.width = '0px';
    selectionRectangle.style.height = '0px';
    
    // 恢复游戏交互
    document.body.style.pointerEvents = 'auto';
    
    if (save && selectionStart && selectionEnd) {
        takeAreaScreenshot(selectionStart, selectionEnd);
    }
    
    selectionStart = null;
    selectionEnd = null;
}

/**
 * 更新选择区域的显示
 */
function updateSelectionRectangle(): void {
    if (!selectionStart || !selectionEnd) return;
    
    const left = Math.min(selectionStart.x, selectionEnd.x);
    const top = Math.min(selectionStart.y, selectionEnd.y);
    const width = Math.abs(selectionEnd.x - selectionStart.x);
    const height = Math.abs(selectionEnd.y - selectionStart.y);
    
    selectionRectangle.style.left = `${left}px`;
    selectionRectangle.style.top = `${top}px`;
    selectionRectangle.style.width = `${width}px`;
    selectionRectangle.style.height = `${height}px`;
}

/**
 * 开始录像
 */
function startRecording(): void {
    // 检查浏览器是否支持MediaRecorder
    if (!('MediaRecorder' in window)) {
        alert('您的浏览器不支持录像功能，请使用Chrome、Firefox或Edge浏览器。');
        return;
    }
    
    isRecording = true;
    recordBtn.classList.add('recording');
    recordBtn.textContent = '停止录像';
    recordingIndicator.style.display = 'block';
    
    // 获取游戏画布
    const canvas = document.getElementById('canvas') as HTMLCanvasElement;
    const backcanvas = document.getElementById('backcanvas') as HTMLCanvasElement;
    
    // 创建一个离屏画布，用于录制
    const offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = canvas.width;
    offscreenCanvas.height = canvas.height;
    const offscreenContext = offscreenCanvas.getContext('2d')!;
    
    // 创建MediaStream
    const stream = offscreenCanvas.captureStream(60);
    
    // 创建MediaRecorder
    mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm; codecs=vp8' });
    recordedChunks = [];
    
    // 监听数据可用事件
    mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
            recordedChunks.push(event.data);
        }
    };
    
    // 监听录制结束事件
    mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
        const filename = generateFilename('couch2048_video', 'webm');
        downloadFile(blob, filename);
    };
    
    // 开始录制
    mediaRecorder.start();
    recordingStartTime = Date.now();
    
    // 启动录制计时器
    recordingTimer = window.setInterval(() => {
        const elapsed = Date.now() - recordingStartTime;
        const hours = Math.floor(elapsed / 3600000);
        const minutes = Math.floor((elapsed % 3600000) / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        recordingTime.textContent = `${padStart(String(hours), 2, '0')}:${padStart(String(minutes), 2, '0')}:${padStart(String(seconds), 2, '0')}`;
    }, 1000);
    
    // 启动帧捕获循环
    const captureFrame = () => {
        if (!isRecording) return;
        
        // 清除离屏画布
        offscreenContext.clearRect(0, 0, offscreenCanvas.width, offscreenCanvas.height);
        // 绘制背景
        offscreenContext.drawImage(backcanvas, 0, 0);
        // 绘制前景
        offscreenContext.drawImage(canvas, 0, 0);
        
        requestAnimationFrame(captureFrame);
    };
    
    captureFrame();
}

/**
 * 停止录像
 */
function stopRecording(): void {
    if (!isRecording || !mediaRecorder) return;
    
    isRecording = false;
    recordBtn.classList.remove('recording');
    recordBtn.textContent = '录像';
    recordingIndicator.style.display = 'none';
    
    // 停止MediaRecorder
    mediaRecorder.stop();
    
    // 清除计时器
    if (recordingTimer) {
        clearInterval(recordingTimer);
        recordingTimer = null;
    }
}

/**
 * 切换录像状态
 */
function toggleRecording(): void {
    if (isRecording) {
        stopRecording();
    } else {
        startRecording();
    }
}

/**
 * 初始化截图和录像功能
 */
function initRecording(): void {
    // 截图按钮事件
    screenshotBtn.addEventListener('click', (event) => {
        if (event.shiftKey) {
            startAreaSelection();
        } else {
            takeFullScreenshot();
        }
    });
    
    // 录像按钮事件
    recordBtn.addEventListener('click', toggleRecording);
    
    // 区域选择事件
    selectionOverlay.addEventListener('mousedown', (event) => {
        selectionStart = { x: event.clientX, y: event.clientY };
        selectionEnd = { x: event.clientX, y: event.clientY };
        updateSelectionRectangle();
    });
    
    selectionOverlay.addEventListener('mousemove', (event) => {
        if (!selectionStart) return;
        selectionEnd = { x: event.clientX, y: event.clientY };
        updateSelectionRectangle();
    });
    
    selectionOverlay.addEventListener('mouseup', () => {
        endAreaSelection(true);
    });
    
    // 键盘事件
    document.addEventListener('keydown', (event) => {
        // F12: 完整截图
        if (event.key === 'F12') {
            event.preventDefault();
            takeFullScreenshot();
        }
        // Shift + F12: 区域截图
        else if (event.shiftKey && event.key === 'F12') {
            event.preventDefault();
            startAreaSelection();
        }
        // F11: 开始/停止录像
        else if (event.key === 'F11') {
            event.preventDefault();
            toggleRecording();
        }
        // ESC: 取消区域选择或停止录像
        else if (event.key === 'Escape') {
            if (isSelectingArea) {
                endAreaSelection(false);
            } else if (isRecording) {
                stopRecording();
            }
        }
    });
    
    // 移动端触摸事件
    selectionOverlay.addEventListener('touchstart', (event) => {
        event.preventDefault();
        const touch = event.touches[0];
        selectionStart = { x: touch.clientX, y: touch.clientY };
        selectionEnd = { x: touch.clientX, y: touch.clientY };
        updateSelectionRectangle();
    });
    
    selectionOverlay.addEventListener('touchmove', (event) => {
        event.preventDefault();
        if (!selectionStart) return;
        const touch = event.touches[0];
        selectionEnd = { x: touch.clientX, y: touch.clientY };
        updateSelectionRectangle();
    });
    
    selectionOverlay.addEventListener('touchend', (event) => {
        event.preventDefault();
        endAreaSelection(true);
    });
}

// 初始化截图和录像功能
window.addEventListener('load', initRecording);