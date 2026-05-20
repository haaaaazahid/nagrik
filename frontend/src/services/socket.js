import { io } from 'socket.io-client';

let socket = null;

const socketService = {
  connect: (userId) => {
    if (socket) return socket;

    socket = io(import.meta.env.VITE_API_BASE_URL.replace('/api', ''), {
      query: { userId },
      transports: ['websocket'],
      reconnection: true
    });

    socket.on('connect', () => {
      console.log('📡 Connected to Nagrik Real-time Network');
    });

    socket.on('disconnect', () => {
      console.log('❌ Disconnected from Nagrik Real-time Network');
    });

    return socket;
  },

  getSocket: () => socket,

  disconnect: () => {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  }
};

export default socketService;
