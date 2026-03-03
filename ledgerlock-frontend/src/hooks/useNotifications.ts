import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import notificationService from '@/services/notificationService';
import WebSocketService from '@/services/websocketService';
import { Notification } from '@/types';
import { toast } from 'sonner';

interface UseNotificationsReturn {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  handleNotificationClick: (notification: Notification) => Promise<string | null>;
}

export const useNotifications = (): UseNotificationsReturn => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      setError(null);
      const response = await notificationService.getNotifications(user.id, { limit: 50 });
      
      // Transform notifications to ensure they have all required fields
      const processedNotifications = response.data.map(notification => ({
        ...notification,
        // Ensure actionUrl is set, fallback to link for backward compatibility
        actionUrl: notification.actionUrl || notification.link,
        // Ensure type is one of the expected values
        type: ['info', 'warning', 'error', 'success'].includes(notification.type) 
          ? notification.type as 'info' | 'warning' | 'error' | 'success'
          : 'info'
      }));
      
      setNotifications(processedNotifications);
      setUnreadCount(response.pagination?.unreadCount || 0);
    } catch (err) {
      console.error('Error loading notifications:', err);
      setError('Failed to load notifications');
      toast.error('Failed to load notifications');
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  // Initial load
  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // Handle notification click to mark as read and navigate
  const handleNotificationClick = useCallback(async (notification: Notification) => {
    try {
      if (!notification.read) {
        await notificationService.markAsRead(notification.id);
        setNotifications(prev => 
          prev.map(n => 
            n.id === notification.id ? { ...n, read: true } : n
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      
      // If there's an actionUrl, return it for navigation
      if (notification.actionUrl) {
        return notification.actionUrl;
      }
      return null;
    } catch (err) {
      console.error('Error handling notification click:', err);
      toast.error('Failed to update notification status');
      return null;
    }
  }, []);

  // WebSocket setup for real-time updates
  useEffect(() => {
    if (!user?.id) return;

    // Initialize WebSocket connection
    const token = localStorage.getItem('token');
    if (token) {
      WebSocketService.connect(token, user.id);
    }

    // Handle new notifications
    const handleNewNotification = (notification: Notification) => {
      setNotifications(prev => [notification, ...prev]);
      setUnreadCount(prev => prev + 1);
    };

    WebSocketService.on('new_notification', handleNewNotification);

    // Cleanup
    return () => {
      WebSocketService.off('new_notification');
    };
  }, [user?.id]);

  const markAsRead = async (notificationId: string) => {
    try {
      await notificationService.markAsRead(notificationId);
      setNotifications(prev =>
        prev.map(n =>
          n.id === notificationId ? { ...n, read: true } : n
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error marking notification as read:', err);
      throw new Error('Failed to mark notification as read');
    }
  };

  const markAllAsRead = async () => {
    if (!user?.id) return;
    
    try {
      await notificationService.markAllAsRead(user.id);
      setNotifications(prev =>
        prev.map(n => (n.read ? n : { ...n, read: true }))
      );
      setUnreadCount(0);
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      throw new Error('Failed to mark all notifications as read');
    }
  };

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    markAsRead,
    markAllAsRead,
    refreshNotifications: loadNotifications,
    handleNotificationClick,
  };
  
  // Cleanup WebSocket connection on unmount
  useEffect(() => {
    return () => {
      WebSocketService.disconnect();
    };
  }, []);
};

export default useNotifications;
