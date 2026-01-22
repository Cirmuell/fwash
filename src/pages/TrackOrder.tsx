import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { supabase } from "@/integrations/supabase/client";
import { 
  Search, 
  Package, 
  Clock, 
  Loader2, 
  CheckCircle2, 
  Truck,
  Phone,
  MapPin,
  Calendar,
  ArrowLeft,
  Sparkles,
  WashingMachine
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

type OrderStatus = 'pending' | 'washing' | 'drying' | 'folding' | 'ready' | 'delivered';

interface OrderData {
  id: string;
  order_number: string;
  status: string;
  total_amount: number;
  total_items: number | null;
  pickup_date: string | null;
  delivery_date: string | null;
  created_at: string;
  priority: string;
  service: { name: string } | null;
  customer: { name: string; phone: string } | null;
}

const statusSteps: { status: OrderStatus; label: string; icon: React.ElementType }[] = [
  { status: 'pending', label: 'Order Received', icon: Package },
  { status: 'washing', label: 'Washing', icon: WashingMachine },
  { status: 'drying', label: 'Drying', icon: Clock },
  { status: 'folding', label: 'Folding', icon: Package },
  { status: 'ready', label: 'Ready for Pickup', icon: CheckCircle2 },
  { status: 'delivered', label: 'Delivered', icon: Truck },
];

const statusOrder: OrderStatus[] = ['pending', 'washing', 'drying', 'folding', 'ready', 'delivered'];

export default function TrackOrder() {
  const [searchParams] = useSearchParams();
  const [trackingId, setTrackingId] = useState(searchParams.get('order') || "");
  const [order, setOrder] = useState<OrderData | null>(null);
  const [error, setError] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const orderParam = searchParams.get('order');
    if (orderParam) {
      setTrackingId(orderParam);
      searchOrder(orderParam);
    }
  }, [searchParams]);

  const searchOrder = async (orderNum: string) => {
    setIsSearching(true);
    setError("");
    
    // Clean and normalize the input - handle various formats like #0001, 0001, ORD-0001
    let cleanId = orderNum.replace('#', '').trim().toUpperCase();
    
    // If user enters just numbers or partial format, try to find matching order
    // First, try exact match
    let { data, error: fetchError } = await supabase
      .from('orders')
      .select(`
        id,
        order_number,
        status,
        total_amount,
        total_items,
        pickup_date,
        delivery_date,
        created_at,
        priority,
        service:services(name),
        customer:customers(name, phone)
      `)
      .eq('order_number', cleanId)
      .maybeSingle();

    // If no exact match, try with ORD- prefix
    if (!data && !fetchError && !cleanId.startsWith('ORD-')) {
      const prefixedId = `ORD-${cleanId}`;
      const result = await supabase
        .from('orders')
        .select(`
          id,
          order_number,
          status,
          total_amount,
          total_items,
          pickup_date,
          delivery_date,
          created_at,
          priority,
          service:services(name),
          customer:customers(name, phone)
        `)
        .eq('order_number', prefixedId)
        .maybeSingle();
      
      data = result.data;
      fetchError = result.error;
    }
    
    // If still no match, try partial matching (contains the search term)
    if (!data && !fetchError) {
      const result = await supabase
        .from('orders')
        .select(`
          id,
          order_number,
          status,
          total_amount,
          total_items,
          pickup_date,
          delivery_date,
          created_at,
          priority,
          service:services(name),
          customer:customers(name, phone)
        `)
        .ilike('order_number', `%${cleanId}%`)
        .limit(1)
        .maybeSingle();
      
      data = result.data;
      fetchError = result.error;
    }

    if (fetchError) {
      setOrder(null);
      setError("An error occurred while searching. Please try again.");
    } else if (data) {
      setOrder(data as OrderData);
      setError("");
    } else {
      setOrder(null);
      setError("Order not found. Please check your order ID and try again.");
    }
    setIsSearching(false);
  };

  const handleSearch = () => {
    if (!trackingId.trim()) {
      setError("Please enter an order ID");
      return;
    }
    searchOrder(trackingId);
  };

  const formatDate = (dateStr: string) => {
    return new Intl.DateTimeFormat('en-NG', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(dateStr));
  };

  const getCurrentStepIndex = (status: string) => {
    return statusOrder.indexOf(status as OrderStatus);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">Back to Home</span>
          </Link>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="font-bold text-foreground">FreshWash</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-12 max-w-3xl">
        {/* Hero Section */}
        <div className="text-center mb-6 sm:mb-12 animate-fade-in">
          <div className="inline-flex items-center justify-center h-14 w-14 sm:h-20 sm:w-20 rounded-full bg-primary/10 mb-4 sm:mb-6">
            <Package className="h-7 w-7 sm:h-10 sm:w-10 text-primary" />
          </div>
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-2 sm:mb-4">
            Track Your Order
          </h1>
          <p className="text-muted-foreground text-sm sm:text-lg max-w-md mx-auto px-2">
            Enter your order number to see real-time status updates
          </p>
        </div>

        {/* Search Box */}
        <Card className="shadow-2xl border-border/50 mb-6 sm:mb-12 overflow-hidden animate-slide-up">
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-4 sm:p-8">
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
                <Input
                  placeholder="e.g., ORD-TEST001 or 001"
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10 sm:pl-12 h-12 sm:h-14 text-base sm:text-lg bg-card border-border/50 rounded-xl"
                />
              </div>
              <Button 
                onClick={handleSearch} 
                className="h-12 sm:h-14 px-4 sm:px-8 text-base sm:text-lg rounded-xl shadow-lg"
                disabled={isSearching}
              >
                {isSearching ? (
                  <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                ) : (
                  <>
                    <Search className="h-4 w-4 sm:h-5 sm:w-5 sm:mr-2" />
                    <span className="hidden sm:inline">Track</span>
                  </>
                )}
              </Button>
            </div>
            {error && (
              <div className="mt-4 p-4 bg-destructive/10 border border-destructive/20 rounded-xl">
                <p className="text-destructive text-sm">{error}</p>
              </div>
            )}
          </div>
        </Card>

        {/* Order Result */}
        {order && (
          <div className="space-y-6 animate-fade-in">
            {/* Order Info Card */}
            <Card className="shadow-xl border-border/50 overflow-hidden">
              <div className="bg-gradient-to-r from-primary via-primary to-primary/80 px-6 py-6 text-primary-foreground">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-primary-foreground/80 text-sm font-medium">Order Number</p>
                    <p className="text-3xl sm:text-4xl font-bold">{order.order_number}</p>
                  </div>
                  <Badge 
                    className={cn(
                      "text-sm px-4 py-2 font-semibold",
                      order.status === 'pending' && "bg-warning/20 text-warning border-warning/30",
                      order.status === 'processing' && "bg-info/20 text-info border-info/30",
                      order.status === 'ready' && "bg-success/20 text-success border-success/30",
                      order.status === 'claimed' && "bg-muted text-muted-foreground border-muted",
                    )}
                  >
                    {order.status === 'ready' ? '🎉 Ready for Pickup!' : order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </Badge>
                </div>
              </div>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="flex items-start gap-4 p-4 bg-muted/30 rounded-xl">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Package className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Service</p>
                      <p className="font-semibold text-foreground">{order.service?.name || 'N/A'}</p>
                      <Badge variant="secondary" className="mt-1 capitalize">{order.priority}</Badge>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-muted/30 rounded-xl">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Calendar className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Order Date</p>
                      <p className="font-semibold text-foreground">{formatDate(order.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-muted/30 rounded-xl">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Clock className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Items</p>
                      <p className="font-semibold text-foreground">{order.total_items || 0} items</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-primary/10 rounded-xl">
                    <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-primary font-bold text-lg">₦</span>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Amount</p>
                      <p className="font-bold text-2xl text-primary">₦{order.total_amount.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Progress Tracker */}
            <Card className="shadow-xl border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">Order Progress</CardTitle>
                <CardDescription>Track your laundry in real-time</CardDescription>
              </CardHeader>
              <CardContent className="p-6 pt-4">
                <div className="relative">
                  {/* Progress Line */}
                  <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-border" />
                  <div 
                    className="absolute left-6 top-6 w-0.5 bg-primary transition-all duration-500"
                    style={{ 
                      height: `calc(${(getCurrentStepIndex(order.status) / (statusSteps.length - 1)) * 100}% - 24px)` 
                    }}
                  />

                  {/* Steps */}
                  <div className="space-y-8">
                    {statusSteps.map((step, index) => {
                      const isCompleted = getCurrentStepIndex(order.status) >= index;
                      const isCurrent = order.status === step.status;
                      const StepIcon = step.icon;

                      return (
                        <div key={step.status} className="relative flex items-start gap-6">
                          <div 
                            className={cn(
                              "relative z-10 h-12 w-12 rounded-full flex items-center justify-center transition-all duration-300 flex-shrink-0",
                              isCompleted 
                                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30" 
                                : "bg-muted text-muted-foreground",
                              isCurrent && "ring-4 ring-primary/20 scale-110"
                            )}
                          >
                            <StepIcon className={cn("h-5 w-5", step.status === 'washing' && isCurrent && "animate-spin")} />
                          </div>
                          <div className="flex-1 pt-2">
                            <p className={cn(
                              "font-semibold text-lg",
                              isCompleted ? "text-foreground" : "text-muted-foreground"
                            )}>
                              {step.label}
                            </p>
                            {isCurrent && step.status === 'ready' && (
                              <p className="text-sm text-success mt-1 font-medium">
                                🎉 Your laundry is ready! Please pick it up during business hours.
                              </p>
                            )}
                            {isCurrent && step.status === 'washing' && (
                              <p className="text-sm text-info mt-1">
                                Your clothes are being washed right now!
                              </p>
                            )}
                            {isCurrent && step.status === 'drying' && (
                              <p className="text-sm text-info mt-1">
                                Your clothes are in the dryer. Almost done!
                              </p>
                            )}
                            {isCurrent && step.status === 'folding' && (
                              <p className="text-sm text-info mt-1">
                                We're folding your clothes with care.
                              </p>
                            )}
                            {isCurrent && step.status === 'pending' && (
                              <p className="text-sm text-warning mt-1">
                                Your order has been received and is in queue.
                              </p>
                            )}
                            {isCurrent && step.status === 'delivered' && (
                              <p className="text-sm text-muted-foreground mt-1">
                                Order completed. Thank you for choosing us!
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <Card className="shadow-xl border-border/50 bg-gradient-to-br from-card to-muted/30">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="text-center sm:text-left">
                    <p className="font-semibold text-lg text-foreground">Need Help?</p>
                    <p className="text-muted-foreground">Contact us for any questions about your order</p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    <Button variant="outline" className="flex-1 sm:flex-initial gap-2">
                      <Phone className="h-4 w-4" />
                      Call Us
                    </Button>
                    <Button variant="outline" className="flex-1 sm:flex-initial gap-2">
                      <MapPin className="h-4 w-4" />
                      Get Directions
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Empty State */}
        {!order && !error && (
          <div className="text-center py-16 animate-fade-in">
            <div className="h-32 w-32 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-8">
              <Package className="h-16 w-16 text-muted-foreground/50" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-3">Enter your order ID</h3>
            <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
              Your order ID can be found on your receipt or in the SMS we sent you when placing your order.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 mt-12 bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="font-bold text-foreground">FreshWash</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2026 FreshWash Laundry. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
