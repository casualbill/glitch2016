"use strict";
/// <reference path="couch.d.ts" />
Object.defineProperty(exports, "__esModule", { value: true });
var Network = /** @class */ (function () {
    function Network() {
        this.ws = null;
        this.listeners = new Map();
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectDelay = 2000;
        this.isConnected = false;
        this.connect();
    }
    Network.prototype.connect = function () {
        var _this = this;
        try {
            var url = "ws://".concat(window.location.hostname, ":8080/ws");
            this.ws = new WebSocket(url);
            this.ws.onopen = function () {
                console.log('WebSocket connected');
                _this.isConnected = true;
                _this.reconnectAttempts = 0;
            };
            this.ws.onmessage = function (event) {
                _this.handleMessage(event.data);
            };
            this.ws.onerror = function (error) {
                console.error('WebSocket error:', error);
            };
            this.ws.onclose = function () {
                console.log('WebSocket disconnected');
                _this.isConnected = false;
                _this.attemptReconnect();
            };
        }
        catch (error) {
            console.error('Failed to connect WebSocket:', error);
            this.attemptReconnect();
        }
    };
    Network.prototype.attemptReconnect = function () {
        var _this = this;
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log("Attempting to reconnect... (".concat(this.reconnectAttempts, "/").concat(this.maxReconnectAttempts, ")"));
            setTimeout(function () { return _this.connect(); }, this.reconnectDelay);
        }
        else {
            console.error('Max reconnect attempts reached');
        }
    };
    Network.prototype.handleMessage = function (data) {
        try {
            var message = JSON.parse(data);
            var listener = this.listeners.get(message.type);
            if (listener) {
                listener(message.payload);
            }
        }
        catch (error) {
            console.error('Failed to parse WebSocket message:', error);
        }
    };
    Network.prototype.send = function (type, payload) {
        if (this.ws && this.isConnected) {
            var message = { type: type, payload: payload };
            this.ws.send(JSON.stringify(message));
        }
        else {
            console.error('WebSocket not connected');
        }
    };
    Network.prototype.on = function (type, listener) {
        this.listeners.set(type, listener);
    };
    Network.prototype.off = function (type) {
        this.listeners.delete(type);
    };
    // Room management methods
    Network.prototype.createRoom = function (name, password, maxPlayers, gameMode, targetScore, timeLimit) {
        if (targetScore === void 0) { targetScore = 2048; }
        if (timeLimit === void 0) { timeLimit = 180; }
        this.send('create-room', {
            name: name,
            password: password,
            maxPlayers: maxPlayers,
            gameMode: gameMode,
            targetScore: targetScore,
            timeLimit: timeLimit
        });
    };
    Network.prototype.joinRoom = function (roomID, password, playerName, isSpectator) {
        if (isSpectator === void 0) { isSpectator = false; }
        this.send('join-room', {
            roomID: roomID,
            password: password,
            playerName: playerName,
            isSpectator: isSpectator
        });
    };
    Network.prototype.leaveRoom = function () {
        this.send('leave-room', {});
    };
    // Game methods
    Network.prototype.sendPlayerInput = function (input) {
        this.send('player-input', input);
    };
    Network.prototype.setReady = function (ready) {
        this.send('ready', { ready: ready });
    };
    Network.prototype.disconnect = function () {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
    };
    return Network;
}());
// Export a singleton instance
var network = new Network();
exports.default = network;
