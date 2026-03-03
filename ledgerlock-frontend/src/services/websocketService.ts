import { io, Socket } from 'socket.io-client';

class WebSocketService {
  private static instance: WebSocketService;
  private socket: Socket | null = null;
  private callbacks: { [event: string]: (data: any) => void } = {};
  private isAuthenticated = false;

  private constructor() {}

  public static getInstance(): WebSocketService {
    if (!WebSocketService.instance) {
      WebSocketService.instance = new WebSocketService();
    }
    return WebSocketService.instance;
  }

  public connect(token: string, userId: string): void {
    if (this.socket?.connected) return;

    // Initialize socket connection
    this.socket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    // Set up event listeners
    this.socket.on('connect', () => {
      console.log('WebSocket connected');
      this.authenticate(userId);
    });

    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
    });

    // Register all callbacks
    Object.entries(this.callbacks).forEach(([event, callback]) => {
      this.socket?.on(event, callback);
    });
  }

  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isAuthenticated = false;
    }
  }

  public on(event: string, callback: (data: any) => void): void {
    this.callbacks[event] = callback;
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  public off(event: string): void {
    delete this.callbacks[event];
    if (this.socket) {
      this.socket.off(event);
    }
  }

  private authenticate(userId: string): void {
    if (this.socket && !this.isAuthenticated) {
      this.socket.emit('authenticate', userId);
      this.isAuthenticated = true;
    }
  }
}

export default WebSocketService.getInstance();
