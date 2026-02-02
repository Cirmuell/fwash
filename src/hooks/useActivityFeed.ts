import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Activity {
  id: string;
  type: 'order_new' | 'order_ready' | 'order_claimed' | 'order_processing' | 'customer_new' | 'payment';
  message: string;
  time: string;
  created_at: string;
}

export function useActivityFeed() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return `${days} day${days > 1 ? 's' : ''} ago`;
  };

  const fetchActivities = useCallback(async () => {
    try {
      // Fetch recent orders with customer info
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select(`
          id,
          order_number,
          status,
          total_amount,
          created_at,
          updated_at,
          customer:customers(name)
        `)
        .order('updated_at', { ascending: false })
        .limit(10);

      if (ordersError) throw ordersError;

      // Fetch recent customers
      const { data: customers, error: customersError } = await supabase
        .from('customers')
        .select('id, name, created_at')
        .order('created_at', { ascending: false })
        .limit(5);

      if (customersError) throw customersError;

      // Build activity feed
      const orderActivities: Activity[] = (orders || []).map(order => {
        const customerName = order.customer?.name || 'Unknown';
        let type: Activity['type'] = 'order_new';
        let message = `New order from ${customerName}`;

        if (order.status === 'processing') {
          type = 'order_processing';
          message = `Order ${order.order_number} is being processed`;
        } else if (order.status === 'ready') {
          type = 'order_ready';
          message = `Order ${order.order_number} is ready for pickup`;
        } else if (order.status === 'claimed') {
          type = 'order_claimed';
          message = `Order ${order.order_number} claimed by customer`;
        }

        return {
          id: order.id,
          type,
          message,
          time: formatTimeAgo(new Date(order.updated_at)),
          created_at: order.updated_at,
        };
      });

      const customerActivities: Activity[] = (customers || []).map(customer => ({
        id: `customer-${customer.id}`,
        type: 'customer_new' as const,
        message: `New customer: ${customer.name}`,
        time: formatTimeAgo(new Date(customer.created_at)),
        created_at: customer.created_at,
      }));

      // Combine and sort by date
      const allActivities = [...orderActivities, ...customerActivities]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 8);

      setActivities(allActivities);
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActivities();

    // Subscribe to real-time changes
    const channel = supabase
      .channel('activity-feed')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => fetchActivities()
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'customers' },
        () => fetchActivities()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchActivities]);

  return { activities, isLoading, refetch: fetchActivities };
}
