import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

export interface Notification {
  id: string;
  type: string;
  message: string;
  status: string | null;
  created_at: string;
  order_id: string | null;
  customer_id: string | null;
  customer?: {
    name: string;
  } | null;
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const { user } = useAuth();
  // Stable per-mount instance id so the channel name doesn't change across renders
  const instanceIdRef = useRef<string>(Math.random().toString(36).slice(2, 10));

  const fetchNotifications = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select(`
          *,
          customer:customers(name)
        `)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      setNotifications(data || []);
      setUnreadCount(data?.filter(n => n.status === 'sent').length || 0);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const markAsRead = async (id: string) => {
    const { error } = await supabase
      .from('notifications')
      .update({ status: 'read' })
      .eq('id', id);

    if (!error) {
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, status: 'read' } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  const markAllAsRead = async () => {
    // Optimistically update UI immediately
    setNotifications(prev => prev.map(n => ({ ...n, status: 'read' })));
    setUnreadCount(0);

    const { error } = await supabase
      .from('notifications')
      .update({ status: 'read' })
      .eq('status', 'sent');

    if (error) {
      // Revert on failure
      fetchNotifications();
    }
  };

  const createNotification = async (data: {
    type: string;
    message: string;
    order_id?: string;
    customer_id?: string;
  }) => {
    const { error } = await supabase
      .from('notifications')
      .insert([{ ...data, status: 'sent' }]);

    if (error) {
      console.error('Error creating notification:', error);
    }
  };

  useEffect(() => {
    fetchNotifications();

    if (!user) return;

    // Per-user + stable per-mount instance channel name
    const channelName = `notifications-${user.id}-${instanceIdRef.current}`;

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications' },
        (payload) => {
          fetchNotifications();
          toast({
            title: 'New Notification',
            description: (payload.new as Notification).message,
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'notifications' },
        (payload) => {
          const updated = payload.new as Notification;
          setNotifications((prev) => {
            const next = prev.map((n) =>
              n.id === updated.id ? { ...n, ...updated } : n
            );
            setUnreadCount(next.filter((n) => n.status === 'sent').length);
            return next;
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'notifications' },
        (payload) => {
          const deletedId = (payload.old as { id: string }).id;
          setNotifications((prev) => {
            const next = prev.filter((n) => n.id !== deletedId);
            setUnreadCount(next.filter((n) => n.status === 'sent').length);
            return next;
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchNotifications, toast, user]);

  return {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    createNotification,
    refetch: fetchNotifications,
  };
}
