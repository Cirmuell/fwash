import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Calculator, Minus, Plus, Sparkles } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

interface Service {
  id: string;
  name: string;
  price: number;
  description: string | null;
  icon: string | null;
}

interface SelectedService {
  service: Service;
  quantity: number;
}

export function PricingCalculator() {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedServices, setSelectedServices] = useState<Map<string, SelectedService>>(new Map());

  useEffect(() => {
    const fetchServices = async () => {
      const { data, error } = await supabase
        .from('services')
        .select('id, name, price, description, icon')
        .eq('is_active', true)
        .order('price', { ascending: true });

      if (!error && data) {
        setServices(data);
      }
      setIsLoading(false);
    };

    fetchServices();
  }, []);

  const updateQuantity = (service: Service, delta: number) => {
    setSelectedServices(prev => {
      const newMap = new Map(prev);
      const current = newMap.get(service.id);
      const newQuantity = (current?.quantity ?? 0) + delta;

      if (newQuantity <= 0) {
        newMap.delete(service.id);
      } else {
        newMap.set(service.id, { service, quantity: newQuantity });
      }

      return newMap;
    });
  };

  const setQuantity = (service: Service, quantity: number) => {
    setSelectedServices(prev => {
      const newMap = new Map(prev);
      if (quantity <= 0) {
        newMap.delete(service.id);
      } else {
        newMap.set(service.id, { service, quantity });
      }
      return newMap;
    });
  };

  const getQuantity = (serviceId: string) => {
    return selectedServices.get(serviceId)?.quantity ?? 0;
  };

  const totalAmount = Array.from(selectedServices.values()).reduce(
    (sum, { service, quantity }) => sum + service.price * quantity,
    0
  );

  const totalItems = Array.from(selectedServices.values()).reduce(
    (sum, { quantity }) => sum + quantity,
    0
  );

  const resetCalculator = () => {
    setSelectedServices(new Map());
  };

  if (isLoading) {
    return (
      <Card className="w-full max-w-2xl mx-auto bg-card/80 backdrop-blur-xl border-border/50">
        <CardHeader>
          <Skeleton className="h-8 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto bg-card/80 backdrop-blur-xl border-border/50 shadow-2xl">
      <CardHeader className="space-y-1">
        <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
          <Calculator className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
          <span>Pricing Calculator</span>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Estimate your laundry costs before visiting
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Services List */}
        <div className="space-y-3">
          {services.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No services available at the moment
            </p>
          ) : (
            services.map(service => {
              const quantity = getQuantity(service.id);
              const isSelected = quantity > 0;

              return (
                <div
                  key={service.id}
                  className={cn(
                    "flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 rounded-xl border transition-all duration-200 gap-3",
                    isSelected
                      ? "border-primary/50 bg-primary/5"
                      : "border-border/50 hover:border-primary/30 hover:bg-muted/30"
                  )}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-foreground truncate">{service.name}</h4>
                      {isSelected && (
                        <Sparkles className="h-3 w-3 text-primary flex-shrink-0" />
                      )}
                    </div>
                    {service.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                        {service.description}
                      </p>
                    )}
                    <p className="text-sm font-semibold text-primary mt-1">
                      ₦{Number(service.price).toLocaleString()} per item
                    </p>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3 self-end sm:self-auto">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 rounded-lg"
                      onClick={() => updateQuantity(service, -1)}
                      disabled={quantity === 0}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    
                    <Input
                      type="number"
                      min="0"
                      value={quantity}
                      onChange={(e) => setQuantity(service, parseInt(e.target.value) || 0)}
                      className="w-14 h-8 text-center text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 rounded-lg"
                      onClick={() => updateQuantity(service, 1)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Summary */}
        {totalItems > 0 && (
          <div className="pt-4 border-t border-border/50 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Total Items</span>
              <span className="font-medium">{totalItems}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-lg font-medium">Estimated Total</span>
              <span className="text-2xl font-bold text-primary">
                ₦{totalAmount.toLocaleString()}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              * Final price may vary based on item condition and special requirements
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={resetCalculator}
              className="w-full"
            >
              Reset Calculator
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
