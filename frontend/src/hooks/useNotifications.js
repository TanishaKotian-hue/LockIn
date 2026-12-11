import { useState, useEffect, useCallback } from 'react';
import * as notificationsApi from '../api/notifications';
import { useAuth } from '../context/AuthContext';
import { useSocket } from './useSocket';

/**
 * Fetches, caches, and updates user notifications in real time.
 */
export function useNotifications({ page = 1, limit = 20, autoFetch = true } = {}) {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchNotifications = useCallback(
    async (targetPage = page) => {
      if (!user) return;
      setLoading(true);
      setError(null);
      try {
        const res = await notificationsApi.getNotifications({
          page: targetPage,
          limit,
        });
        const payload = res.data?.data || res.data || {};
        setNotifications(payload.notifications || []);
        setUnreadCount(payload.unreadCount ?? 0);
        setTotal(payload.total ?? 0);
        setPages(payload.pages ?? 1);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load notifications');
      } finally {
        setLoading(false);
      }
    },
    [user, page, limit]
  );

  useEffect(() => {
    if (autoFetch && user) {
      fetchNotifications(page);
    }
  }, [autoFetch, user, page, fetchNotifications]);

  useEffect(() => {
    if (!socket) return;

    const handleIncoming = (notification) => {
      if (!notification) return;
      setNotifications((prev) => {
        if (prev.some((item) => item._id === notification._id)) return prev;
        return [notification, ...prev];
      });
      if (!notification.isRead) {
        setUnreadCount((prev) => prev + 1);
      }
      setTotal((prev) => prev + 1);
    };

    socket.on('notification', handleIncoming);
    socket.on('new_notification', handleIncoming);

    return () => {
      socket.off('notification', handleIncoming);
      socket.off('new_notification', handleIncoming);
    };
  }, [socket]);

  const markAsRead = useCallback(async (id) => {
    if (!id) return;
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
    try {
      await notificationsApi.markAsRead(id);
    } catch (err) {
      // Revert on failure by re-fetching
      fetchNotifications();
      throw err;
    }
  }, [fetchNotifications]);

  const markAllAsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    try {
      await notificationsApi.markAllAsRead();
    } catch (err) {
      fetchNotifications();
      throw err;
    }
  }, [fetchNotifications]);

  const deleteNotification = useCallback(
    async (id) => {
      if (!id) return;
      const target = notifications.find((n) => n._id === id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      if (target && !target.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
      setTotal((prev) => Math.max(0, prev - 1));
      try {
        await notificationsApi.deleteNotification(id);
      } catch (err) {
        fetchNotifications();
        throw err;
      }
    },
    [notifications, fetchNotifications]
  );

  return {
    notifications,
    unreadCount,
    total,
    pages,
    loading,
    error,
    refresh: fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  };
}

export default useNotifications;
