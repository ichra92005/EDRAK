let socket: WebSocket | null = null;
const listeners = new Set<(type: string, data: any) => void>();

export const connectSocket = (token: string, userId: string) => {
  if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
    return;
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const socketUrl = `${protocol}//${window.location.host}?token=${token}&userId=${userId}`;
  socket = new WebSocket(socketUrl);

  socket.onopen = () => {
    console.log('Socket connected');
    socket?.send(JSON.stringify({ type: 'auth', userId, token }));
  };

  socket.onmessage = (event) => {
    try {
      const parsed = JSON.parse(event.data);
      if (parsed && parsed.type) {
        listeners.forEach((listener) => listener(parsed.type, parsed.data));
      }
    } catch (err) {
      console.error('Socket message parse error:', err);
    }
  };

  socket.onclose = () => {
    console.log('Socket closed, reconnecting in 5s...');
    setTimeout(() => {
      const savedToken = localStorage.getItem('academy_token');
      const savedUser = localStorage.getItem('academy_user');
      if (savedToken && savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser);
          connectSocket(savedToken, parsedUser.id);
        } catch {
          // ignore
        }
      }
    }, 5000);
  };
};

export const disconnectSocket = () => {
  if (socket) {
    socket.close();
    socket = null;
  }
};

export const onMessage = (callback: (data: any) => void) => {
  const handler = (type: string, data: any) => {
    if (type === 'message') callback(data);
  };
  listeners.add(handler);
  return () => {
    listeners.delete(handler);
  };
};

export const onNotification = (callback: (data: any) => void) => {
  const handler = (type: string, data: any) => {
    if (type === 'notification') callback(data);
  };
  listeners.add(handler);
  return () => {
    listeners.delete(handler);
  };
};

export const onEnrollmentApproved = (callback: (data: any) => void) => {
  const handler = (type: string, data: any) => {
    if (type === 'enrollmentApproved') callback(data);
  };
  listeners.add(handler);
  return () => {
    listeners.delete(handler);
  };
};

export const onPaymentApproved = (callback: (data: any) => void) => {
  const handler = (type: string, data: any) => {
    if (type === 'paymentApproved') callback(data);
  };
  listeners.add(handler);
  return () => {
    listeners.delete(handler);
  };
};

export const onConflict = (callback: (data: any) => void) => {
  const handler = (type: string, data: any) => {
    if (type === 'conflict') callback(data);
  };
  listeners.add(handler);
  return () => {
    listeners.delete(handler);
  };
};
