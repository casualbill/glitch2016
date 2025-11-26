/**
 * 截图和录像功能模块
 */
/// <reference path="couch.d.ts" />
// 全局变量
var isRecording = false;
var mediaRecorder = null;
var recordedChunks = [];
var recordingStartTime = 0;
var recordingTimer = null;
var isSelectingArea = false;
var selectionStart = null;
var selectionEnd = null;
// DOM元素
var screenshotBtn = document.getElementById('screenshot-btn');
var recordBtn = document.getElementById('record-btn');
var recordingIndicator = document.getElementById('recording-indicator');
var recordingTime = document.getElementById('recording-time');
// 创建选择区域的DOM元素
var selectionOverlay = document.createElement('div');
selectionOverlay.id = 'selection-overlay';
var selectionRectangle = document.createElement('div');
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
function padStart(str, length, char) {
    if (char === void 0) { char = ' '; }
    if (str.length >= length)
        return str;
    return new Array(length - str.length + 1).join(char) + str;
}
/**
 * 生成当前时间戳的文件名
 * @param prefix 文件名前缀
 * @param extension 文件扩展名
 * @param isArea 是否是区域截图
 * @returns 完整文件名
 */
function generateFilename(prefix, extension, isArea) {
    if (isArea === void 0) { isArea = false; }
    var now = new Date();
    var year = now.getFullYear();
    var month = padStart(String(now.getMonth() + 1), 2, '0');
    var day = padStart(String(now.getDate()), 2, '0');
    var hours = padStart(String(now.getHours()), 2, '0');
    var minutes = padStart(String(now.getMinutes()), 2, '0');
    var seconds = padStart(String(now.getSeconds()), 2, '0');
    var timestamp = "".concat(year).concat(month).concat(day, "_").concat(hours).concat(minutes).concat(seconds);
    var areaSuffix = isArea ? '_area' : '';
    return "".concat(prefix).concat(areaSuffix, "_").concat(timestamp, ".").concat(extension);
}
/**
 * 下载文件
 * @param blob 文件Blob对象
 * @param filename 文件名
 */
function downloadFile(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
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
function takeFullScreenshot() {
    // 获取游戏画布
    var canvas = document.getElementById('canvas');
    var backcanvas = document.getElementById('backcanvas');
    // 创建一个临时画布，合并背景和前景
    var tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    var tempContext = tempCanvas.getContext('2d');
    // 绘制背景
    tempContext.drawImage(backcanvas, 0, 0);
    // 绘制前景
    tempContext.drawImage(canvas, 0, 0);
    // 保存为PNG
    tempCanvas.toBlob(function (blob) {
        if (blob) {
            var filename = generateFilename('couch2048', 'png');
            downloadFile(blob, filename);
        }
    }, 'image/png');
}
/**
 * 区域截图
 * @param start 选择区域的起点
 * @param end 选择区域的终点
 */
function takeAreaScreenshot(start, end) {
    // 获取游戏画布
    var canvas = document.getElementById('canvas');
    var backcanvas = document.getElementById('backcanvas');
    // 计算选择区域的实际坐标和尺寸
    var left = Math.min(start.x, end.x);
    var top = Math.min(start.y, end.y);
    var width = Math.abs(end.x - start.x);
    var height = Math.abs(end.y - start.y);
    // 创建一个临时画布，合并背景和前景
    var tempCanvas = document.createElement('canvas');
    tempCanvas.width = width;
    tempCanvas.height = height;
    var tempContext = tempCanvas.getContext('2d');
    // 绘制背景
    tempContext.drawImage(backcanvas, left, top, width, height, 0, 0, width, height);
    // 绘制前景
    tempContext.drawImage(canvas, left, top, width, height, 0, 0, width, height);
    // 保存为PNG
    tempCanvas.toBlob(function (blob) {
        if (blob) {
            var filename = generateFilename('couch2048', 'png', true);
            downloadFile(blob, filename);
        }
    }, 'image/png');
}
/**
 * 开始区域选择模式
 */
function startAreaSelection() {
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
function endAreaSelection(save) {
    if (save === void 0) { save = false; }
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
function updateSelectionRectangle() {
    if (!selectionStart || !selectionEnd)
        return;
    var left = Math.min(selectionStart.x, selectionEnd.x);
    var top = Math.min(selectionStart.y, selectionEnd.y);
    var width = Math.abs(selectionEnd.x - selectionStart.x);
    var height = Math.abs(selectionEnd.y - selectionStart.y);
    selectionRectangle.style.left = "".concat(left, "px");
    selectionRectangle.style.top = "".concat(top, "px");
    selectionRectangle.style.width = "".concat(width, "px");
    selectionRectangle.style.height = "".concat(height, "px");
}
/**
 * 开始录像
 */
function startRecording() {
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
    var canvas = document.getElementById('canvas');
    var backcanvas = document.getElementById('backcanvas');
    // 创建一个离屏画布，用于录制
    var offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = canvas.width;
    offscreenCanvas.height = canvas.height;
    var offscreenContext = offscreenCanvas.getContext('2d');
    // 创建MediaStream
    var stream = offscreenCanvas.captureStream(60);
    // 创建MediaRecorder
    mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm; codecs=vp8' });
    recordedChunks = [];
    // 监听数据可用事件
    mediaRecorder.ondataavailable = function (event) {
        if (event.data.size > 0) {
            recordedChunks.push(event.data);
        }
    };
    // 监听录制结束事件
    mediaRecorder.onstop = function () {
        var blob = new Blob(recordedChunks, { type: 'video/webm' });
        var filename = generateFilename('couch2048_video', 'webm');
        downloadFile(blob, filename);
    };
    // 开始录制
    mediaRecorder.start();
    recordingStartTime = Date.now();
    // 启动录制计时器
    recordingTimer = window.setInterval(function () {
        var elapsed = Date.now() - recordingStartTime;
        var hours = Math.floor(elapsed / 3600000);
        var minutes = Math.floor((elapsed % 3600000) / 60000);
        var seconds = Math.floor((elapsed % 60000) / 1000);
        recordingTime.textContent = "".concat(padStart(String(hours), 2, '0'), ":").concat(padStart(String(minutes), 2, '0'), ":").concat(padStart(String(seconds), 2, '0'));
    }, 1000);
    // 启动帧捕获循环
    var captureFrame = function () {
        if (!isRecording)
            return;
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
function stopRecording() {
    if (!isRecording || !mediaRecorder)
        return;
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
function toggleRecording() {
    if (isRecording) {
        stopRecording();
    }
    else {
        startRecording();
    }
}
/**
 * 初始化截图和录像功能
 */
function initRecording() {
    // 截图按钮事件
    screenshotBtn.addEventListener('click', function (event) {
        if (event.shiftKey) {
            startAreaSelection();
        }
        else {
            takeFullScreenshot();
        }
    });
    // 录像按钮事件
    recordBtn.addEventListener('click', toggleRecording);
    // 区域选择事件
    selectionOverlay.addEventListener('mousedown', function (event) {
        selectionStart = { x: event.clientX, y: event.clientY };
        selectionEnd = { x: event.clientX, y: event.clientY };
        updateSelectionRectangle();
    });
    selectionOverlay.addEventListener('mousemove', function (event) {
        if (!selectionStart)
            return;
        selectionEnd = { x: event.clientX, y: event.clientY };
        updateSelectionRectangle();
    });
    selectionOverlay.addEventListener('mouseup', function () {
        endAreaSelection(true);
    });
    // 键盘事件
    document.addEventListener('keydown', function (event) {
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
            }
            else if (isRecording) {
                stopRecording();
            }
        }
    });
    // 移动端触摸事件
    selectionOverlay.addEventListener('touchstart', function (event) {
        event.preventDefault();
        var touch = event.touches[0];
        selectionStart = { x: touch.clientX, y: touch.clientY };
        selectionEnd = { x: touch.clientX, y: touch.clientY };
        updateSelectionRectangle();
    });
    selectionOverlay.addEventListener('touchmove', function (event) {
        event.preventDefault();
        if (!selectionStart)
            return;
        var touch = event.touches[0];
        selectionEnd = { x: touch.clientX, y: touch.clientY };
        updateSelectionRectangle();
    });
    selectionOverlay.addEventListener('touchend', function (event) {
        event.preventDefault();
        endAreaSelection(true);
    });
}
// 初始化截图和录像功能
window.addEventListener('load', initRecording);
