import { io } from 'socket.io-client';

let socket = null;

export function getSocket() {
  if (typeof window === 'undefined') return null;

  if (!socket) {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
    socket = io(wsUrl, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      console.log('[Socket.IO] Connected to live streaming server:', socket.id);
      
      // Auto-join user room if logged in
      const userStr = localStorage.getItem('agentflow_user');
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          if (user?.id) {
            socket.emit('join:user', user.id);
          }
        } catch (e) {}
      }
    });

    socket.on('disconnect', (reason) => {
      console.log('[Socket.IO] Disconnected:', reason);
    });
  }

  return socket;
}

export function joinExecution(executionId, onLogReceived) {
  const s = getSocket();
  if (!s || !executionId) return () => {};

  s.emit('join:execution', executionId);

  const handler = (logData) => {
    if (logData.executionId === executionId && onLogReceived) {
      onLogReceived(logData);
    }
  };

  s.on('execution:log', handler);

  return () => {
    s.emit('leave:execution', executionId);
    s.off('execution:log', handler);
  };
}

export function listenToNotifications(onNotification) {
  const s = getSocket();
  if (!s) return () => {};

  s.on('notification:new', onNotification);

  return () => {
    s.off('notification:new', onNotification);
  };
}

export default getSocket;
