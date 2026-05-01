import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  readyOrders: number;
  processingOrders: number;
  claimedOrders: number;
  todaySales: number;
  weeklyGrowth: number;
  totalCustomers: number;
}

export interface WeeklySales {
  day: string;
  sales: number;
}

export function useDashboardStats() {
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    pendingOrders: 0,
    readyOrders: 0,
    processingOrders: 0,
    claimedOrders: 0,
    todaySales: 0,
    weeklyGrowth: 0,
    totalCustomers: 0,
  });
  const [weeklySales, setWeeklySales] = useState<WeeklySales[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      // Get all orders
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('status, total_amount, created_at');

      if (ordersError) throw ordersError;

      // Get customer count
      const { count: customerCount, error: customerError } = await supabase
        .from('customers')
        .select('*', { count: 'exact', head: true });

      if (customerError) throw customerError;

      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekStart = new Date(todayStart);
      weekStart.setDate(weekStart.getDate() - 7);
      const lastWeekStart = new Date(weekStart);
      lastWeekStart.setDate(lastWeekStart.getDate() - 7);

      // Calculate stats
      const pendingOrders = orders?.filter(o => o.status === 'pending').length || 0;
      const readyOrders = orders?.filter(o => o.status === 'ready').length || 0;
      const processingOrders = orders?.filter(o => o.status === 'processing').length || 0;
      const claimedOrders = orders?.filter(o => o.status === 'claimed').length || 0;

      // Today's sales
      const todaySales = orders
        ?.filter(o => new Date(o.created_at) >= todayStart)
        .reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0;

      // This week's sales
      const thisWeekSales = orders
        ?.filter(o => new Date(o.created_at) >= weekStart)
        .reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0;

      // Last week's sales
      const lastWeekSales = orders
        ?.filter(o => {
          const date = new Date(o.created_at);
          return date >= lastWeekStart && date < weekStart;
        })
        .reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0;

      // Calculate weekly growth
      const weeklyGrowth = lastWeekSales > 0 
        ? ((thisWeekSales - lastWeekSales) / lastWeekSales) * 100 
        : thisWeekSales > 0 ? 100 : 0;

      // Calculate daily sales for chart
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const dailySales: WeeklySales[] = [];
      
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayEnd.getDate() + 1);

        const daySales = orders
          ?.filter(o => {
            const orderDate = new Date(o.created_at);
            return orderDate >= dayStart && orderDate < dayEnd;
          })
          .reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0;

        dailySales.push({
          day: days[date.getDay()],
          sales: daySales,
        });
      }

      setStats({
        totalOrders: orders?.length || 0,
        pendingOrders,
        readyOrders,
        processingOrders,
        claimedOrders,
        todaySales,
        weeklyGrowth: Math.round(weeklyGrowth * 10) / 10,
        totalCustomers: customerCount || 0,
      });

      setWeeklySales(dailySales);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const { user } = useAuth();

  useEffect(() => {
    fetchStats();

    if (!user) return;

    // Deterministic per-user channel name; guard against StrictMode double-mount
    const channelName = `dashboard-stats-${user.id}`;
    const existing = supabase.getChannels().find((c) => c.topic === `realtime:${channelName}`);
    if (existing) {
      supabase.removeChannel(existing);
    }

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => fetchStats()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'customers' },
        () => fetchStats()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchStats, user]);

  return { stats, weeklySales, isLoading, refetch: fetchStats };
}
