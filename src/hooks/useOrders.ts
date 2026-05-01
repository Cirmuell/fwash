import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Order {
  id: string;
  order_number: string;
  customer_id: string | null;
  service_id: string | null;
  status: string;
  priority: string;
  items: any[];
  total_items: number;
  total_amount: number;
  notes: string | null;
  pickup_date: string | null;
  delivery_date: string | null;
  created_at: string;
  updated_at: string;
  customer?: {
    id: string;
    name: string;
    phone: string;
    email: string | null;
  };
  service?: {
    id: string;
    name: string;
    price: number;
  };
}

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        customer:customers(id, name, phone, email),
        service:services(id, name, price)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        title: 'Error fetching orders',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      const mappedOrders = (data || []).map(order => ({
        ...order,
        items: Array.isArray(order.items) ? order.items : [],
      })) as Order[];
      setOrders(mappedOrders);
    }
    setIsLoading(false);
  }, [toast]);

  const createOrder = async (orderData: {
    customer_id?: string;
    service_id?: string;
    status?: string;
    priority?: string;
    items?: any[];
    total_items?: number;
    total_amount?: number;
    notes?: string;
    pickup_date?: string;
    delivery_date?: string;
  }) => {
    const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`;
    
    const { data, error } = await supabase
      .from('orders')
      .insert([{ ...orderData, order_number: orderNumber }])
      .select()
      .single();

    if (error) {
      toast({
        title: 'Error creating order',
        description: error.message,
        variant: 'destructive',
      });
      return null;
    }

    toast({
      title: 'Order created',
      description: `Order ${orderNumber} has been created.`,
    });
    
    await fetchOrders();
    return data;
  };

  const updateOrder = async (id: string, updates: Partial<Order>) => {
    const { customer, service, ...dbUpdates } = updates as any;
    const { error } = await supabase
      .from('orders')
      .update(dbUpdates)
      .eq('id', id);

    if (error) {
      toast({
        title: 'Error updating order',
        description: error.message,
        variant: 'destructive',
      });
      return false;
    }

    await fetchOrders();
    return true;
  };

  const deleteOrder = async (id: string) => {
    const { error } = await supabase
      .from('orders')
      .delete()
      .eq('id', id);

    if (error) {
      toast({
        title: 'Error deleting order',
        description: error.message,
        variant: 'destructive',
      });
      return false;
    }

    toast({
      title: 'Order deleted',
      description: 'The order has been removed.',
    });
    
    await fetchOrders();
    return true;
  };

  useEffect(() => {
    fetchOrders();

    // Set up real-time subscription for order updates
    const channel = supabase
      .channel('orders-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        () => {
          // Refetch orders when any change happens
          fetchOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchOrders]);

  return {
    orders,
    isLoading,
    fetchOrders,
    createOrder,
    updateOrder,
    deleteOrder,
  };
}
