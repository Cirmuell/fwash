import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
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

export type NotificationFilter = 'all' | 'unread';

const FILTER_STORAGE_KEY = 'notifications:filter';

function loadSavedFilter(): NotificationFilter {
  if (typeof window === 'undefined') return 'all';
  const v = window.localStorage.getItem(FILTER_STORAGE_KEY);
  return v === 'unread' ? 'unread' : 'all';
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRealtimeReady, setIsRealtimeReady] = useState(false);
  const [filter, setFilterState] = useState<NotificationFilter>(loadSavedFilter);
  const { toast } = useToast();
  const { user } = useAuth();
  // Stable per-mount instance id so the channel name doesn't change across renders
  const instanceIdRef = useRef<string>(Math.random().toString(36).slice(2, 10));
  // Track in-flight optimistic updates so realtime echoes don't double-apply
  const pendingRef = useRef<Map<string, string>>(new Map());

  const setFilter = useCallback((f: NotificationFilter) => {
    setFilterState(f);
    try {
      window.localStorage.setItem(FILTER_STORAGE_KEY, f);
    } catch {
      // ignore quota / privacy errors
    }
  }, []);

  // Always derive unread count from notifications — single source of truth
  const unreadCount = useMemo(
    () => notifications.filter((n) => n.status === 'sent').length,
    [notifications]
  );

  const visibleNotifications = useMemo(
    () =>
      filter === 'unread'
        ? notifications.filter((n) => n.status === 'sent')
        : notifications,
    [notifications, filter]
  );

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
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const markAsRead = useCallback(async (id: string) => {
    // Snapshot previous status for rollback
    let previousStatus: string | null = null;
    setNotifications((prev) =>
      prev.map((n) => {
        if (n.id === id) {
          previousStatus = n.status;
          return { ...n, status: 'read' };
        }
        return n;
      })
    );

    // No-op if already read — avoids needless write conflicts
    if (previousStatus !== 'sent') return;

    pendingRef.current.set(id, 'read');

    // Conflict-safe: only update rows still in 'sent' state
    const { error } = await supabase
      .from('notifications')
      .update({ status: 'read' })
      .eq('id', id)
      .eq('status', 'sent');

    pendingRef.current.delete(id);

    if (error) {
      // Rollback on failure
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, status: previousStatus } : n))
      );
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    // Snapshot previous state for rollback
    const previous = notifications;
    const unreadIds = previous.filter((n) => n.status === 'sent').map((n) => n.id);
    if (unreadIds.length === 0) return;

    setNotifications((prev) => prev.map((n) => ({ ...n, status: 'read' })));
    unreadIds.forEach((id) => pendingRef.current.set(id, 'read'));

    const { error } = await supabase
      .from('notifications')
      .update({ status: 'read' })
      .eq('status', 'sent');

    unreadIds.forEach((id) => pendingRef.current.delete(id));

    if (error) {
      setNotifications(previous);
    }
  }, [notifications]);

  const createNotification = useCallback(async (data: {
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
  }, []);

  useEffect(() => {
    fetchNotifications();

    if (!user) {
      setIsRealtimeReady(false);
      return;
    }

    const channelName = `notifications-${user.id}-${instanceIdRef.current}`;

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications' },
        (payload) => {
          const inserted = payload.new as Notification;
          setNotifications((prev) => {
            if (prev.some((n) => n.id === inserted.id)) return prev;
            return [inserted, ...prev].slice(0, 20);
          });
          toast({
            title: 'New Notification',
            description: inserted.message,
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'notifications' },
        (payload) => {
          const updated = payload.new as Notification;
          // If we have an in-flight optimistic write for this row, ignore
          // the echo so we don't fight ourselves.
          if (pendingRef.current.has(updated.id)) return;
          setNotifications((prev) =>
            prev.map((n) => (n.id === updated.id ? { ...n, ...updated } : n))
          );
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'notifications' },
        (payload) => {
          const deletedId = (payload.old as { id: string }).id;
          setNotifications((prev) => prev.filter((n) => n.id !== deletedId));
        }
      )
      .subscribe((status) => {
        setIsRealtimeReady(status === 'SUBSCRIBED');
      });

    return () => {
      setIsRealtimeReady(false);
      supabase.removeChannel(channel);
    };
  }, [fetchNotifications, toast, user]);

  return {
    notifications: visibleNotifications,
    allNotifications: notifications,
    unreadCount,
    isLoading,
    isRealtimeReady,
    filter,
    setFilter,
    markAsRead,
    markAllAsRead,
    createNotification,
    refetch: fetchNotifications,
  };
}
