"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/// <reference path="couch.d.ts" />
var network_1 = require("./network");
// DOM elements
var multiplayerScreen = document.getElementById('multiplayer-screen');
var playerNameInput = document.getElementById('player-name');
var createRoomBtn = document.getElementById('create-room-btn');
var joinRoomBtn = document.getElementById('join-room-btn');
var singlePlayerBtn = document.getElementById('single-player-btn');
var roomList = document.getElementById('room-list');
var roomsContainer = document.getElementById('rooms-container');
var roomDetails = document.getElementById('room-details');
var roomInfo = document.getElementById('room-info');
var playerList = document.getElementById('player-list');
var startGameBtn = document.getElementById('start-game-btn');
var leaveRoomBtn = document.getElementById('leave-room-btn');
var gameResult = document.getElementById('game-result');
// State
var currentRooms = [];
var isInRoom = false;
// Initialize multiplayer screen
function initMultiplayerScreen() {
    // Show multiplayer screen
    multiplayerScreen.style.display = 'block';
    // Add event listeners
    createRoomBtn.addEventListener('click', createRoom);
    joinRoomBtn.addEventListener('click', function () { return joinRoom(); });
    singlePlayerBtn.addEventListener('click', startSinglePlayer);
    leaveRoomBtn.addEventListener('click', leaveRoom);
    startGameBtn.addEventListener('click', startGame);
    // Listen for network events
    network_1.default.on('room-list', function (payload) {
        currentRooms = payload.rooms;
        updateRoomList();
    });
    network_1.default.on('room-joined', function (payload) {
        isInRoom = true;
        showRoomDetails(payload.room);
    });
    network_1.default.on('room-left', function () {
        isInRoom = false;
        showRoomList();
    });
    network_1.default.on('player-joined', function (payload) {
        updatePlayerList(payload.room);
    });
    network_1.default.on('player-left', function (payload) {
        updatePlayerList(payload.room);
    });
    network_1.default.on('game-started', function (payload) {
        // Hide multiplayer screen and start game
        multiplayerScreen.style.display = 'none';
    });
    network_1.default.on('game-ended', function (payload) {
        // Show game result
        gameResult.innerHTML = payload.winner ? "Winner: ".concat(payload.winner.name, " (Score: ").concat(payload.winner.score, ")") : 'Game ended in a draw';
    });
    // Request initial room list
    network_1.default.send('list-rooms', {});
}
function updateRoomList() {
    roomsContainer.innerHTML = '';
    if (currentRooms.length === 0) {
        roomsContainer.innerHTML = '<p>No available rooms</p>';
        return;
    }
    var _loop_1 = function (room) {
        var roomElement = document.createElement('div');
        roomElement.className = 'room-item';
        roomElement.innerHTML = "\n            <h3>".concat(room.name, "</h3>\n            <p>Players: ").concat(Object.keys(room.players).length, "/").concat(room.maxPlayers, "</p>\n            <p>Mode: ").concat(room.gameMode === 'timed' ? "Timed (".concat(room.timeLimit, "s)") : 'Classic', "</p>\n            <p>Status: ").concat(room.gameState, "</p>\n            ").concat(room.password ? '<p>Password: Required</p>' : '', "\n            <button class=\"join-room-btn\" data-room-id=\"").concat(room.id, "\">Join</button>\n        ");
        roomsContainer.appendChild(roomElement);
        // Add event listener to join button
        var joinBtn = roomElement.querySelector('.join-room-btn');
        joinBtn.addEventListener('click', function () {
            var roomID = joinBtn.getAttribute('data-room-id');
            joinRoom(roomID);
        });
    };
    for (var _i = 0, currentRooms_1 = currentRooms; _i < currentRooms_1.length; _i++) {
        var room = currentRooms_1[_i];
        _loop_1(room);
    }
}
function showRoomDetails(room) {
    roomList.style.display = 'none';
    roomDetails.style.display = 'block';
    roomInfo.innerHTML = "\n        <p>Room Name: ".concat(room.name, "</p>\n        <p>Game Mode: ").concat(room.gameMode === 'timed' ? "Timed (".concat(room.timeLimit, "s)") : 'Classic', "</p>\n        <p>Max Players: ").concat(room.maxPlayers, "</p>\n        <p>Status: ").concat(room.gameState, "</p>\n    ");
    updatePlayerList(room);
    // Show start game button only if host and game is waiting
    if (isHost && room.gameState === 'waiting') {
        startGameBtn.style.display = 'block';
    }
    else {
        startGameBtn.style.display = 'none';
    }
}
function updatePlayerList(room) {
    playerList.innerHTML = '<h3>Players</h3>';
    for (var _i = 0, _a = Object.values(room.players); _i < _a.length; _i++) {
        var player = _a[_i];
        var playerElement = document.createElement('div');
        playerElement.className = 'player-item';
        playerElement.innerHTML = "\n            <p>".concat(player.name, " ").concat(player.isReady ? '(Ready)' : '(Not Ready)', "</p>\n            <p>Score: ").concat(player.score, "</p>\n        ");
        playerList.appendChild(playerElement);
    }
}
function showRoomList() {
    roomDetails.style.display = 'none';
    roomList.style.display = 'block';
    network_1.default.send('list-rooms', {});
}
function createRoom() {
    var playerName = playerNameInput.value.trim();
    if (!playerName) {
        alert('Please enter a player name');
        return;
    }
    var roomName = prompt('Enter room name:');
    if (!roomName)
        return;
    var password = prompt('Enter password (leave blank for no password):');
    var maxPlayers = parseInt(prompt('Enter max players (2-8):', '4')) || 4;
    var gameMode = prompt('Enter game mode (timed/classic):', 'classic') || 'classic';
    var targetScore = gameMode === 'classic' ? parseInt(prompt('Enter target score (default 2048):', '2048')) || 2048 : 0;
    var timeLimit = gameMode === 'timed' ? parseInt(prompt('Enter time limit in seconds (default 180):', '180')) || 180 : 0;
    network_1.default.createRoom(roomName, password || '', maxPlayers, gameMode, targetScore, timeLimit);
}
function joinRoom(roomID) {
    var playerName = playerNameInput.value.trim();
    if (!playerName) {
        alert('Please enter a player name');
        return;
    }
    if (!roomID) {
        roomID = prompt('Enter room ID:');
        if (!roomID)
            return;
    }
    var password = prompt('Enter password (leave blank if none):');
    var isSpectator = confirm('Join as spectator?');
    network_1.default.joinRoom(roomID, password || '', playerName, isSpectator);
}
function leaveRoom() {
    network_1.default.leaveRoom();
}
function startGame() {
    network_1.default.send('start-game', {});
}
function startSinglePlayer() {
    // Hide multiplayer screen and start single player game
    multiplayerScreen.style.display = 'none';
    // Initialize single player game
    init();
}
exports.default = { initMultiplayerScreen: initMultiplayerScreen };
