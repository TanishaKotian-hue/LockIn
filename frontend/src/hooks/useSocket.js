import { useContext, useCallback } from 'react';
import { SocketContext } from '../context/SocketContext';

/**
 * Provides access to the Socket.io client, connection state, and online users.
 */
export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }

  const { socket, isConnected = false, onlineUsers = [] } = context;

  const isUserOnline = useCallback(
    (userId) => {
      if (!userId) return false;
      const target = String(userId);
      if (onlineUsers instanceof Set) return onlineUsers.has(target);
      if (Array.isArray(onlineUsers)) return onlineUsers.map(String).includes(target);
      return false;
    },
    [onlineUsers]
  );

  const emit = useCallback(
    (event, payload) => {
      if (socket && isConnected) {
        socket.emit(event, payload);
      }
    },
    [socket, isConnected]
  );

  return {
    ...context,
    socket,
    isConnected,
    onlineUsers,
    isUserOnline,
    emit,
  };
}

export default useSocket;
