import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Customer {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  address: string | null;
  total_orders: number;
  total_spent: number;
  created_at: string;
  updated_at: string;
}

export function useCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchCustomers = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        title: 'Error fetching customers',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      setCustomers(data || []);
    }
    setIsLoading(false);
  };

  const createCustomer = async (customerData: { name: string; phone: string; email?: string; address?: string }) => {
    const { data, error } = await supabase
      .from('customers')
      .insert([customerData])
      .select()
      .single();

    if (error) {
      toast({
        title: 'Error creating customer',
        description: error.message,
        variant: 'destructive',
      });
      return null;
    }

    toast({
      title: 'Customer added',
      description: `${customerData.name} has been added.`,
    });
    
    await fetchCustomers();
    return data;
  };

  const updateCustomer = async (id: string, updates: Partial<Customer>) => {
    const { error } = await supabase
      .from('customers')
      .update(updates)
      .eq('id', id);

    if (error) {
      toast({
        title: 'Error updating customer',
        description: error.message,
        variant: 'destructive',
      });
      return false;
    }

    await fetchCustomers();
    return true;
  };

  const deleteCustomer = async (id: string) => {
    const { error } = await supabase
      .from('customers')
      .delete()
      .eq('id', id);

    if (error) {
      toast({
        title: 'Error deleting customer',
        description: error.message,
        variant: 'destructive',
      });
      return false;
    }

    toast({
      title: 'Customer deleted',
      description: 'The customer has been removed.',
    });
    
    await fetchCustomers();
    return true;
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  return {
    customers,
    isLoading,
    fetchCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
  };
}
