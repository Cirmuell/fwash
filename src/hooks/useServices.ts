import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Service {
  id: string;
  name: string;
  description: string | null;
  price: number;
  duration: string | null;
  icon: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export function useServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchServices = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        title: 'Error fetching services',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      setServices(data || []);
    }
    setIsLoading(false);
  };

  const createService = async (serviceData: { name: string; price: number; description?: string; duration?: string; icon?: string }) => {
    const { data, error } = await supabase
      .from('services')
      .insert([serviceData])
      .select()
      .single();

    if (error) {
      toast({
        title: 'Error creating service',
        description: error.message,
        variant: 'destructive',
      });
      return null;
    }

    toast({
      title: 'Service added',
      description: `${serviceData.name} has been added.`,
    });
    
    await fetchServices();
    return data;
  };

  const updateService = async (id: string, updates: Partial<Service>) => {
    const { error } = await supabase
      .from('services')
      .update(updates)
      .eq('id', id);

    if (error) {
      toast({
        title: 'Error updating service',
        description: error.message,
        variant: 'destructive',
      });
      return false;
    }

    await fetchServices();
    return true;
  };

  const deleteService = async (id: string) => {
    const { error } = await supabase
      .from('services')
      .delete()
      .eq('id', id);

    if (error) {
      toast({
        title: 'Error deleting service',
        description: error.message,
        variant: 'destructive',
      });
      return false;
    }

    toast({
      title: 'Service deleted',
      description: 'The service has been removed.',
    });
    
    await fetchServices();
    return true;
  };

  useEffect(() => {
    fetchServices();
  }, []);

  return {
    services,
    isLoading,
    fetchServices,
    createService,
    updateService,
    deleteService,
  };
}
