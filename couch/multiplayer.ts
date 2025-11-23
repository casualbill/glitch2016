/// <reference path="couch.d.ts" />
import network from './network'

// DOM elements
const multiplayerScreen = <HTMLElement>document.getElementById('multiplayer-screen')
const playerNameInput = <HTMLInputElement>document.getElementById('player-name')
const createRoomBtn = <HTMLElement>document.getElementById('create-room-btn')
const joinRoomBtn = <HTMLElement>document.getElementById('join-room-btn')
const singlePlayerBtn = <HTMLElement>document.getElementById('single-player-btn')
const roomList = <HTMLElement>document.getElementById('room-list')
const roomsContainer = <HTMLElement>document.getElementById('rooms-container')
const roomDetails = <HTMLElement>document.getElementById('room-details')
const roomInfo = <HTMLElement>document.getElementById('room-info')
const playerList = <HTMLElement>document.getElementById('player-list')
const startGameBtn = <HTMLElement>document.getElementById('start-game-btn')
const leaveRoomBtn = <HTMLElement>document.getElementById('leave-room-btn')
const gameResult = <HTMLElement>document.getElementById('game-result')

// State
let currentRooms: Room[] = []
let isInRoom: boolean = false

// Initialize multiplayer screen
function initMultiplayerScreen() {
    // Show multiplayer screen
    multiplayerScreen.style.display = 'block'

    // Add event listeners
    createRoomBtn.addEventListener('click', createRoom)
    joinRoomBtn.addEventListener('click', () => joinRoom())
    singlePlayerBtn.addEventListener('click', startSinglePlayer)
    leaveRoomBtn.addEventListener('click', leaveRoom)
    startGameBtn.addEventListener('click', startGame)

    // Listen for network events
    network.on('room-list', (payload: any) => {
        currentRooms = payload.rooms
        updateRoomList()
    })

    network.on('room-joined', (payload: any) => {
        isInRoom = true
        showRoomDetails(payload.room)
    })

    network.on('room-left', () => {
        isInRoom = false
        showRoomList()
    })

    network.on('player-joined', (payload: any) => {
        updatePlayerList(payload.room)
    })

    network.on('player-left', (payload: any) => {
        updatePlayerList(payload.room)
    })

    network.on('game-started', (payload: any) => {
        // Hide multiplayer screen and start game
        multiplayerScreen.style.display = 'none'
    })

    network.on('game-ended', (payload: any) => {
        // Show game result
        gameResult.innerHTML = payload.winner ? `Winner: ${payload.winner.name} (Score: ${payload.winner.score})` : 'Game ended in a draw'
    })

    // Request initial room list
    network.send('list-rooms', {})
}

function updateRoomList() {
    roomsContainer.innerHTML = ''

    if (currentRooms.length === 0) {
        roomsContainer.innerHTML = '<p>No available rooms</p>'
        return
    }

    for (const room of currentRooms) {
        const roomElement = document.createElement('div')
        roomElement.className = 'room-item'
        roomElement.innerHTML = `
            <h3>${room.name}</h3>
            <p>Players: ${Object.keys(room.players).length}/${room.maxPlayers}</p>
            <p>Mode: ${room.gameMode === 'timed' ? `Timed (${room.timeLimit}s)` : 'Classic'}</p>
            <p>Status: ${room.gameState}</p>
            ${room.password ? '<p>Password: Required</p>' : ''}
            <button class="join-room-btn" data-room-id="${room.id}">Join</button>
        `
        roomsContainer.appendChild(roomElement)

        // Add event listener to join button
        const joinBtn = roomElement.querySelector('.join-room-btn') as HTMLElement
        joinBtn.addEventListener('click', () => {
            const roomID = joinBtn.getAttribute('data-room-id') as string
            joinRoom(roomID)
        })
    }
}

function showRoomDetails(room: Room) {
    roomList.style.display = 'none'
    roomDetails.style.display = 'block'

    roomInfo.innerHTML = `
        <p>Room Name: ${room.name}</p>
        <p>Game Mode: ${room.gameMode === 'timed' ? `Timed (${room.timeLimit}s)` : 'Classic'}</p>
        <p>Max Players: ${room.maxPlayers}</p>
        <p>Status: ${room.gameState}</p>
    `

    updatePlayerList(room)

    // Show start game button only if host and game is waiting
    if (isHost && room.gameState === 'waiting') {
        startGameBtn.style.display = 'block'
    } else {
        startGameBtn.style.display = 'none'
    }
}

function updatePlayerList(room: Room) {
    playerList.innerHTML = '<h3>Players</h3>'

    for (const player of Object.values(room.players)) {
        const playerElement = document.createElement('div')
        playerElement.className = 'player-item'
        playerElement.innerHTML = `
            <p>${player.name} ${player.isReady ? '(Ready)' : '(Not Ready)'}</p>
            <p>Score: ${player.score}</p>
        `
        playerList.appendChild(playerElement)
    }
}

function showRoomList() {
    roomDetails.style.display = 'none'
    roomList.style.display = 'block'
    network.send('list-rooms', {})
}

function createRoom() {
    const playerName = playerNameInput.value.trim()
    if (!playerName) {
        alert('Please enter a player name')
        return
    }

    const roomName = prompt('Enter room name:')
    if (!roomName) return

    const password = prompt('Enter password (leave blank for no password):')
    const maxPlayers = parseInt(prompt('Enter max players (2-8):', '4')) || 4
    const gameMode = prompt('Enter game mode (timed/classic):', 'classic') || 'classic'
    const targetScore = gameMode === 'classic' ? parseInt(prompt('Enter target score (default 2048):', '2048')) || 2048 : 0
    const timeLimit = gameMode === 'timed' ? parseInt(prompt('Enter time limit in seconds (default 180):', '180')) || 180 : 0

    network.createRoom(roomName, password || '', maxPlayers, gameMode, targetScore, timeLimit)
}

function joinRoom(roomID?: string) {
    const playerName = playerNameInput.value.trim()
    if (!playerName) {
        alert('Please enter a player name')
        return
    }

    if (!roomID) {
        roomID = prompt('Enter room ID:')
        if (!roomID) return
    }

    const password = prompt('Enter password (leave blank if none):')
    const isSpectator = confirm('Join as spectator?')

    network.joinRoom(roomID, password || '', playerName, isSpectator)
}

function leaveRoom() {
    network.leaveRoom()
}

function startGame() {
    network.send('start-game', {})
}

function startSinglePlayer() {
    // Hide multiplayer screen and start single player game
    multiplayerScreen.style.display = 'none'
    // Initialize single player game
    init()
}

export default { initMultiplayerScreen }