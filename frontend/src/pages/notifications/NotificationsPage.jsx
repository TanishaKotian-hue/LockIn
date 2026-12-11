import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Trash2,
  Users,
  MessageSquare,
  CheckSquare,
  Clock,
  ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from '../../api/notifications';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Spinner } from '../../components/ui/Spinner';
import { timeAgo } from '../../utils/helpers';

export function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    try {
      setLoading(true);
      const res = await getNotifications();
      const payload = res.data?.data ?? res.data;
      const list = payload?.notifications || (Array.isArray(payload) ? payload : []);
      setNotifications(list);
    } catch (err) {
      console.error('Failed to load notifications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const handleMarkOne = async (id) => {
    try {
      await markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      toast.error('Failed to update notification');
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read');
    } catch (err) {
      toast.error('Failed to mark all as read');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      toast.success('Notification removed');
    } catch (err) {
      toast.error('Failed to delete notification');
    }
  };

  if (loading) {
    return <Spinner fullScreen label="Loading notifications..." />;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-text">Notifications</h1>
          <p className="text-xs sm:text-sm text-text-muted mt-0.5">
            Stay updated on group invites, assignment reminders, replies & messages.
          </p>
        </div>

        {notifications.length > 0 && (
          <Button variant="secondary" size="sm" onClick={handleMarkAll}>
            <CheckCheck className="h-4 w-4 mr-1.5" />
            Mark All as Read
          </Button>
        )}
      </div>

      {/* List */}
      {notifications.length > 0 ? (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`rounded-2xl border p-4 flex items-start justify-between gap-3 transition-colors ${
                !n.isRead
                  ? 'border-primary/40 bg-primary-soft/30'
                  : 'border-border bg-surface'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`mt-0.5 h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                    !n.isRead
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-2 text-text-muted'
                  }`}
                >
                  <Bell className="h-4 w-4" />
                </div>

                <div className="min-w-0">
                  {n.link ? (
                    <Link
                      to={n.link}
                      onClick={() => !n.isRead && handleMarkOne(n._id)}
                      className="text-xs sm:text-sm font-semibold text-text hover:text-primary transition-colors block"
                    >
                      {n.message}
                    </Link>
                  ) : (
                    <p className="text-xs sm:text-sm font-semibold text-text">
                      {n.message}
                    </p>
                  )}
                  <p className="text-[11px] text-text-muted mt-1">
                    {timeAgo(n.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => handleMarkOne(n._id)}
                    className="p-1.5 text-text-muted hover:text-primary rounded-lg cursor-pointer"
                    title="Mark as read"
                  >
                    <CheckCheck className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(n._id)}
                  className="p-1.5 text-text-muted hover:text-danger rounded-lg cursor-pointer"
                  title="Delete notification"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You are completely caught up! We will alert you when you have new messages or updates."
        />
      )}
    </div>
  );
}

export default NotificationsPage;
