import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Calculator, Minus, Plus, Sparkles, ShoppingBag, Loader2, Check, Copy } from 'lucide-react';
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
  const [copied, setCopied] = useState(false);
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
      // Create customer first
      const { data: customerData, error: customerError } = await supabase
        .from('customers')
        .insert({
          name: customerInfo.name.trim(),
          phone: customerInfo.phone.trim(),
          email: customerInfo.email.trim() || null,
        })
        .select()
        .single();

      if (customerError) throw customerError;

      // Get the first selected service for the order
      const firstService = Array.from(selectedServices.values())[0];
      
      // Build items array
      const items = Array.from(selectedServices.values()).map(({ service, quantity }) => ({
        service_id: service.id,
        service_name: service.name,
        quantity,
        price: service.price,
        subtotal: service.price * quantity,
      }));

      // Generate order number
      const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`;

      // Create the order
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          order_number: orderNumber,
          customer_id: customerData.id,
          service_id: firstService?.service.id || null,
          items: items,
          total_items: totalItems,
          total_amount: totalAmount,
          notes: customerInfo.notes.trim() || null,
          status: 'pending',
          priority: 'normal',
        })
        .select()
        .single();

      if (orderError) throw orderError;

      setOrderPlaced(orderNumber);
      toast({
        title: 'Order placed successfully!',
        description: `Your order number is ${orderNumber}`,
      });
    } catch (error: any) {
      toast({
        title: 'Error placing order',
        description: error.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const copyOrderNumber = () => {
    if (orderPlaced) {
      navigator.clipboard.writeText(orderPlaced);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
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

  // Order placed success view
  if (orderPlaced) {
    return (
      <Card className="w-full max-w-2xl mx-auto bg-card/80 backdrop-blur-xl border-border/50 shadow-2xl">
        <CardContent className="p-6 sm:p-8 text-center space-y-6">
          <div className="h-20 w-20 rounded-full bg-success/10 flex items-center justify-center mx-auto">
            <Check className="h-10 w-10 text-success" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">Order Placed!</h2>
            <p className="text-muted-foreground">Your laundry order has been received</p>
          </div>
          <div className="bg-muted/50 rounded-xl p-4 space-y-2">
            <p className="text-sm text-muted-foreground">Your Order Number</p>
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl font-bold text-primary">{orderPlaced}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={copyOrderNumber}
              >
                {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Save this number to track your order</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="outline" className="flex-1" onClick={resetCalculator}>
              Place Another Order
            </Button>
            <Button 
              className="flex-1" 
              onClick={() => window.location.href = `/track?order=${orderPlaced}`}
            >
              Track Order
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Checkout view
  if (showCheckout) {
    return (
      <Card className="w-full max-w-2xl mx-auto bg-card/80 backdrop-blur-xl border-border/50 shadow-2xl">
        <CardHeader className="space-y-1">
          <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
            <ShoppingBag className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            <span>Complete Your Order</span>
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Enter your details to place the order
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Order Summary */}
          <div className="bg-muted/30 rounded-xl p-4 space-y-3">
            <h4 className="font-medium text-sm text-muted-foreground">Order Summary</h4>
            {Array.from(selectedServices.values()).map(({ service, quantity }) => (
              <div key={service.id} className="flex justify-between text-sm">
                <span>{service.name} × {quantity}</span>
                <span className="font-medium">₦{(service.price * quantity).toLocaleString()}</span>
              </div>
            ))}
            <div className="pt-3 border-t border-border/50 flex justify-between font-bold">
              <span>Total ({totalItems} items)</span>
              <span className="text-primary">₦{totalAmount.toLocaleString()}</span>
            </div>
          </div>

          {/* Customer Form */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  placeholder="Enter your name"
                  value={customerInfo.name}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="e.g., 08012345678"
                  value={customerInfo.phone}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email (optional)</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={customerInfo.email}
                onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Special Instructions (optional)</Label>
              <Input
                id="notes"
                placeholder="Any special requests or notes..."
                value={customerInfo.notes}
                onChange={(e) => setCustomerInfo(prev => ({ ...prev, notes: e.target.value }))}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowCheckout(false)}
            >
              Back to Calculator
            </Button>
            <Button
              className="flex-1"
              onClick={handlePlaceOrder}
              disabled={isPlacingOrder}
            >
              {isPlacingOrder ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Placing Order...
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Place Order
                </>
              )}
            </Button>
          </div>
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
          Estimate your laundry costs and place an order
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Services List */}
        <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-1">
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
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={resetCalculator}
                className="flex-1"
              >
                Reset
              </Button>
              <Button
                size="sm"
                onClick={() => setShowCheckout(true)}
                className="flex-1"
              >
                <ShoppingBag className="h-4 w-4 mr-2" />
                Place Order
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}