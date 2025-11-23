/// <reference path="couch.d.ts" />

interface WebSocketMessage {
    type: string;
    payload: any;
}

interface Player {
    id: string;
    name: string;
    score: number;
    isReady: boolean;
    isSpectator: boolean;
}

interface Room {
    id: string;
    name: string;
    password: string;
    players: Player[];
    maxPlayers: number;
    gameMode: string;
    gameState: string;
    startTime: number;
    endTime: number;
    targetScore: number;
    timeLimit: number;
}

interface PieceState {
    id: string;
    x: number;
    y: number;
    n: number;
}

interface GameState {
    roomID: string;
    gameMode: string;
    gameState: string;
    players: Player[];
    pieces: PieceState[];
    startTime: number;
    endTime: number;
}

class Network {
    private ws: WebSocket | null = null;
    private listeners: Map<string, (payload: any) => void> = new Map();
    private reconnectAttempts: number = 0;
    private maxReconnectAttempts: number = 5;
    private reconnectDelay: number = 2000;
    private isConnected: boolean = false;

    constructor() {
        this.connect();
    }

    private connect(): void {
        try {
            const url = `ws://${window.location.hostname}:8080/ws`;
            this.ws = new WebSocket(url);

            this.ws.onopen = () => {
                console.log('WebSocket connected');
                this.isConnected = true;
                this.reconnectAttempts = 0;
            };

            this.ws.onmessage = (event) => {
                this.handleMessage(event.data);
            };

            this.ws.onerror = (error) => {
                console.error('WebSocket error:', error);
            };

            this.ws.onclose = () => {
                console.log('WebSocket disconnected');
                this.isConnected = false;
                this.attemptReconnect();
            };
        } catch (error) {
            console.error('Failed to connect WebSocket:', error);
            this.attemptReconnect();
        }
    }

    private attemptReconnect(): void {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
            setTimeout(() => this.connect(), this.reconnectDelay);
        } else {
            console.error('Max reconnect attempts reached');
        }
    }

    private handleMessage(data: string): void {
        try {
            const message: WebSocketMessage = JSON.parse(data);
            const listener = this.listeners.get(message.type);
            if (listener) {
                listener(message.payload);
            }
        } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
        }
    }

    public send(type: string, payload: any): void {
        if (this.ws && this.isConnected) {
            const message: WebSocketMessage = { type, payload };
            this.ws.send(JSON.stringify(message));
        } else {
            console.error('WebSocket not connected');
        }
    }

    public on(type: string, listener: (payload: any) => void): void {
        this.listeners.set(type, listener);
    }

    public off(type: string): void {
        this.listeners.delete(type);
    }

    // Room management methods
    public createRoom(name: string, password: string, maxPlayers: number, gameMode: string, targetScore: number = 2048, timeLimit: number = 180): void {
        this.send('create-room', {
            name,
            password,
            maxPlayers,
            gameMode,
            targetScore,
            timeLimit
        });
    }

    public joinRoom(roomID: string, password: string, playerName: string, isSpectator: boolean = false): void {
        this.send('join-room', {
            roomID,
            password,
            playerName,
            isSpectator
        });
    }

    public leaveRoom(): void {
        this.send('leave-room', {});
    }

    // Game methods
    public sendPlayerInput(input: any): void {
        this.send('player-input', input);
    }

    public setReady(ready: boolean): void {
        this.send('ready', { ready });
    }

    public disconnect(): void {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
    }
}

// Export a singleton instance
const network = new Network();
export default network;