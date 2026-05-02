import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Calculator,
  Minus,
  Plus,
  ShoppingBag,
  Loader2,
  Check,
  Info,
  ShoppingBasket,
  Save,
  ArrowLeft,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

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

interface CustomerInfo {
  name: string;
  phone: string;
  email: string;
  notes: string;
}

export function PricingCalculator() {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedServices, setSelectedServices] = useState<Map<string, SelectedService>>(new Map());
  const [showCheckout, setShowCheckout] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState<string | null>(null);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    name: '',
    phone: '',
    email: '',
    notes: '',
  });
  const { toast } = useToast();

  useEffect(() => {
    const fetchServices = async () => {
      const { data, error } = await supabase
        .from('services')
        .select('id, name, price, description, icon')
        .eq('is_active', true)
        .order('price', { ascending: true });

      if (!error && data) setServices(data);
      setIsLoading(false);
    };

    fetchServices();
  }, []);

  const updateQuantity = (service: Service, delta: number) => {
    setSelectedServices(prev => {
      const newMap = new Map(prev);
      const current = newMap.get(service.id);
      const newQuantity = (current?.quantity ?? 0) + delta;
      if (newQuantity <= 0) newMap.delete(service.id);
      else newMap.set(service.id, { service, quantity: newQuantity });
      return newMap;
    });
  };

  const getQuantity = (serviceId: string) => selectedServices.get(serviceId)?.quantity ?? 0;

  const totalAmount = Array.from(selectedServices.values()).reduce(
    (sum, { service, quantity }) => sum + service.price * quantity,
    0,
  );
  const totalItems = Array.from(selectedServices.values()).reduce(
    (sum, { quantity }) => sum + quantity,
    0,
  );

  const resetCalculator = () => {
    setSelectedServices(new Map());
    setShowCheckout(false);
    setOrderPlaced(null);
    setCustomerInfo({ name: '', phone: '', email: '', notes: '' });
  };

  const handlePlaceOrder = async () => {
    if (!customerInfo.name.trim() || !customerInfo.phone.trim()) {
      toast({
        title: 'Missing information',
        description: 'Please provide your name and phone number.',
        variant: 'destructive',
      });
      return;
    }

    setIsPlacingOrder(true);

    try {
      const items = Array.from(selectedServices.values()).map(({ service, quantity }) => ({
        service_id: service.id,
        service_name: service.name,
        quantity,
        price: service.price,
        subtotal: service.price * quantity,
      }));

      const { error } = await supabase.rpc('submit_public_order', {
        p_customer_name: customerInfo.name.trim(),
        p_customer_phone: customerInfo.phone.trim(),
        p_customer_email: customerInfo.email.trim() || null,
        p_items: items,
        p_total_items: totalItems,
        p_total_amount: totalAmount,
        p_notes: customerInfo.notes.trim() || null,
      });

      if (error) throw error;

      setOrderPlaced('SUBMITTED');
      toast({
        title: 'Order placed!',
        description: 'Your order has been received and is awaiting confirmation.',
      });
    } catch (error: any) {
      toast({
        title: 'Error submitting order',
        description: error.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (isLoading) {
    return (
      <Card className="w-full max-w-2xl mx-auto bg-card/80 backdrop-blur-xl border-border/50">
        <CardContent className="p-6 space-y-4">
          <Skeleton className="h-8 w-48" />
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  // ============ Order placed success view ============
  if (orderPlaced) {
    return (
      <Card className="w-full max-w-2xl mx-auto bg-card/80 backdrop-blur-xl border-border/50 shadow-2xl">
        <CardContent className="p-8 text-center space-y-6">
          <div className="h-20 w-20 rounded-full bg-success/10 flex items-center justify-center mx-auto">
            <Check className="h-10 w-10 text-success" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">Order Placed!</h2>
            <p className="text-muted-foreground">
              Your order has been received and is awaiting confirmation. You'll be contacted once
              it's confirmed.
            </p>
          </div>
          <Button variant="outline" className="w-full sm:w-auto" onClick={resetCalculator}>
            Place Another Order
          </Button>
        </CardContent>
      </Card>
    );
  }

  // ============ Checkout view ============
  if (showCheckout) {
    return (
      <Card className="w-full max-w-2xl mx-auto bg-card/80 backdrop-blur-xl border-border/50 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-border/50 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
            <ShoppingBasket className="h-5 w-5 text-primary" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground">Complete Your Order</h2>
        </div>

        <CardContent className="p-6 space-y-8">
          {/* Order Summary */}
          <section>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground mb-3">
              Order Summary
            </p>
            <div className="rounded-xl border border-border/50 bg-muted/20 p-4 space-y-3">
              {Array.from(selectedServices.values()).map(({ service, quantity }) => (
                <div key={service.id} className="flex justify-between items-center text-sm">
                  <span className="text-foreground">
                    {service.name} <span className="text-muted-foreground">× {quantity}</span>
                  </span>
                  <span className="font-mono font-medium text-foreground">
                    ₦{(service.price * quantity).toLocaleString()}
                  </span>
                </div>
              ))}
              <div className="pt-3 border-t border-border/50 flex justify-between items-center">
                <span className="text-base font-semibold text-foreground">
                  Total ({totalItems} items)
                </span>
                <span className="text-xl font-bold text-primary">
                  ₦{totalAmount.toLocaleString()}
                </span>
              </div>
            </div>
          </section>

          {/* Delivery Details */}
          <section className="space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              Delivery Details
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs text-muted-foreground">
                  Full Name *
                </Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={customerInfo.name}
                  onChange={e => setCustomerInfo(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone" className="text-xs text-muted-foreground">
                  Phone Number *
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+234 000 000 0000"
                  value={customerInfo.phone}
                  onChange={e => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs text-muted-foreground">
                Email (optional)
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="john@example.com"
                value={customerInfo.email}
                onChange={e => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="notes" className="text-xs text-muted-foreground">
                Special Instructions (optional)
              </Label>
              <Textarea
                id="notes"
                rows={3}
                placeholder="Any specific handling instructions for your laundry?"
                value={customerInfo.notes}
                onChange={e => setCustomerInfo(prev => ({ ...prev, notes: e.target.value }))}
                className="resize-none"
              />
            </div>
          </section>
        </CardContent>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-border/50 bg-muted/20 flex flex-col-reverse sm:flex-row gap-3 sm:justify-between">
          <Button
            variant="outline"
            onClick={() => setShowCheckout(false)}
            className="gap-2 border-primary/40 text-primary hover:bg-primary/5 hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Calculator
          </Button>
          <Button onClick={handlePlaceOrder} disabled={isPlacingOrder} className="gap-2 font-bold">
            {isPlacingOrder ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Placing Order...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Place Order
              </>
            )}
          </Button>
        </div>
      </Card>
    );
  }

  // ============ Calculator view ============
  return (
    <Card className="w-full max-w-2xl mx-auto bg-card/80 backdrop-blur-xl border-border/50 shadow-2xl overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-6 sm:px-8 pt-6 sm:pt-8 pb-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Calculator className="h-5 w-5 text-primary" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Pricing Calculator
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Estimate your laundry costs and place an order
        </p>
      </div>

      {/* Services list */}
      <div className="px-6 sm:px-8 pb-2">
        <div className="space-y-3 max-h-[44vh] overflow-y-auto pr-1">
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
                    'group flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 rounded-xl border transition-all duration-200 gap-4',
                    isSelected
                      ? 'border-2 border-primary bg-primary/5'
                      : 'border-border/60 bg-muted/10 hover:bg-muted/20 hover:border-border',
                  )}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base sm:text-lg font-semibold text-foreground truncate">
                        {service.name}
                      </h3>
                      {isSelected && (
                        <span className="text-primary text-[10px] font-bold uppercase tracking-[0.15em]">
                          Active
                        </span>
                      )}
                    </div>
                    {service.description && (
                      <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 line-clamp-1">
                        {service.description}
                      </p>
                    )}
                    <p
                      className={cn(
                        'mt-1 text-sm font-medium',
                        isSelected ? 'text-primary' : 'text-foreground/80',
                      )}
                    >
                      ₦{Number(service.price).toLocaleString()}{' '}
                      <span className="text-muted-foreground text-[10px] uppercase tracking-wider">
                        per item
                      </span>
                    </p>
                  </div>

                  {/* Segmented Quantity Stepper */}
                  <div className="flex items-center gap-1 self-end sm:self-auto bg-background/60 rounded-lg p-1 border border-border/60">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-md text-muted-foreground hover:text-foreground"
                      onClick={() => updateQuantity(service, -1)}
                      disabled={quantity === 0}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-7 text-center font-bold text-foreground tabular-nums">
                      {quantity}
                    </span>
                    <Button
                      type="button"
                      size="icon"
                      className={cn(
                        'h-8 w-8 rounded-md transition-colors',
                        isSelected
                          ? 'bg-primary text-primary-foreground hover:bg-primary/90 shadow'
                          : 'bg-muted text-foreground hover:bg-primary hover:text-primary-foreground',
                      )}
                      onClick={() => updateQuantity(service, 1)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Footer summary */}
      {totalItems > 0 && (
        <div className="px-6 sm:px-8 py-6 border-t border-border/50 bg-muted/20 backdrop-blur space-y-5">
          <div className="flex justify-between items-end">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground mb-1">
                Total Items
              </span>
              <p className="text-xl sm:text-2xl font-bold text-foreground">
                {totalItems}{' '}
                <span className="text-sm font-normal text-muted-foreground">items selected</span>
              </p>
            </div>
            <div className="text-right">
              <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground mb-1">
                Estimated Total
              </span>
              <p className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
                ₦{totalAmount.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-border/50 bg-background/40 p-3">
            <Info className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
            <p className="text-xs text-muted-foreground italic leading-relaxed">
              Final price may vary based on item condition, specific material requirements, and
              additional special instructions provided at drop-off.
            </p>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={resetCalculator} className="flex-1 h-11">
              Reset All
            </Button>
            <Button
              onClick={() => setShowCheckout(true)}
              className="flex-[2] h-11 font-bold gap-2 shadow-[0_0_20px_hsl(var(--primary)/0.25)] hover:shadow-[0_0_24px_hsl(var(--primary)/0.4)] transition-shadow"
            >
              <ShoppingBag className="h-4 w-4" />
              Place Order Now
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
