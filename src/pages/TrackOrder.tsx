import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

// Modern SVG Icons
const SearchIcon = () => (
  <svg className="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <circle cx="11" cy="11" r="7"/>
    <path d="M21 21l-4.35-4.35" strokeLinecap="round"/>
  </svg>
);

const PackageIcon = ({ className }: { className?: string }) => (
  <svg className={cn("h-7 w-7 sm:h-10 sm:w-10 text-primary", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M16.5 9.4l-9-5.19M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
    <line x1="12" y1="22.08" x2="12" y2="12"/>
  </svg>
);

const ClockIcon = ({ className }: { className?: string }) => (
  <svg className={cn("h-5 w-5", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
);

const LoaderIcon = ({ className }: { className?: string }) => (
  <svg className={cn("h-4 w-4 sm:h-5 sm:w-5 animate-spin", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 12a9 9 0 11-6.219-8.56"/>
  </svg>
);

const CheckIcon = ({ className }: { className?: string }) => (
  <svg className={cn("h-5 w-5", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
);

const TruckIcon = ({ className }: { className?: string }) => (
  <svg className={cn("h-5 w-5", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z"/>
    <circle cx="5.5" cy="18.5" r="2.5"/>
    <circle cx="18.5" cy="18.5" r="2.5"/>
  </svg>
);

const PhoneIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/>
  </svg>
);

const MapPinIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

const CalendarIcon = ({ className }: { className?: string }) => (
  <svg className={cn("h-5 w-5", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);

const ArrowLeftIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M19 12H5m6-6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const SparkleIcon = () => (
  <svg className="h-5 w-5 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 3v1m0 16v1m-9-9h1m16 0h1m-2.636-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707" strokeLinecap="round"/>
    <circle cx="12" cy="12" r="4" fill="currentColor" opacity="0.3"/>
  </svg>
);

const WashingIcon = ({ className }: { className?: string }) => (
  <svg className={cn("h-5 w-5", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="2" y="2" width="20" height="20" rx="3"/>
    <circle cx="12" cy="13" r="5"/>
    <path d="M12 8v1M8 6h8"/>
  </svg>
);

type OrderStatus = 'pending' | 'washing' | 'drying' | 'folding' | 'ready' | 'delivered' | 'processing' | 'claimed';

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

const statusSteps: { status: OrderStatus; label: string; icon: React.FC<{ className?: string }> }[] = [
  { status: 'pending', label: 'Received', icon: PackageIcon },
  { status: 'processing', label: 'Processing', icon: WashingIcon },
  { status: 'ready', label: 'Ready', icon: CheckIcon },
  { status: 'claimed', label: 'Collected', icon: TruckIcon },
];

const statusOrder: OrderStatus[] = ['pending', 'processing', 'ready', 'claimed'];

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
    
    let cleanId = orderNum.replace('#', '').trim().toUpperCase();
    
    let { data, error: fetchError } = await supabase
      .from('orders')
      .select(`
        id, order_number, status, total_amount, total_items,
        pickup_date, delivery_date, created_at, priority,
        service:services(name),
        customer:customers(name, phone)
      `)
      .eq('order_number', cleanId)
      .maybeSingle();

    if (!data && !fetchError && !cleanId.startsWith('ORD-')) {
      const prefixedId = `ORD-${cleanId}`;
      const result = await supabase
        .from('orders')
        .select(`
          id, order_number, status, total_amount, total_items,
          pickup_date, delivery_date, created_at, priority,
          service:services(name),
          customer:customers(name, phone)
        `)
        .eq('order_number', prefixedId)
        .maybeSingle();
      
      data = result.data;
      fetchError = result.error;
    }
    
    if (!data && !fetchError) {
      const result = await supabase
        .from('orders')
        .select(`
          id, order_number, status, total_amount, total_items,
          pickup_date, delivery_date, created_at, priority,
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
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeftIcon />
            <span className="hidden sm:inline text-sm">Back</span>
          </Link>
          <div className="flex items-center gap-2">
            <SparkleIcon />
            <span className="font-bold text-foreground">FreshWash</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-6 sm:py-10">
        {/* Hero Section */}
        <div className="text-center mb-6 sm:mb-10 animate-fade-in">
          <div className="inline-flex items-center justify-center h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-primary/10 mb-4">
            <PackageIcon className="h-7 w-7 sm:h-8 sm:w-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
            Track Your Order
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base max-w-md mx-auto">
            Enter your order number to see real-time status updates
          </p>
        </div>

        {/* Search Box */}
        <Card className="shadow-xl border-border/50 mb-6 sm:mb-10 overflow-hidden animate-slide-up">
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-4 sm:p-6">
            <div className="flex gap-2 sm:gap-3">
              <div className="relative flex-1">
                <div className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <SearchIcon />
                </div>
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
                className="h-11 sm:h-12 px-4 sm:px-6 rounded-xl shadow-lg"
                disabled={isSearching}
              >
                {isSearching ? (
                  <LoaderIcon />
                ) : (
                  <>
                    <SearchIcon />
                    <span className="ml-2 hidden sm:inline">Track</span>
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
                      <PackageIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Service</p>
                      <p className="font-semibold text-foreground">{order.service?.name || 'N/A'}</p>
                      <Badge variant="secondary" className="mt-1 capitalize">{order.priority}</Badge>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-muted/30 rounded-xl">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <CalendarIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Order Date</p>
                      <p className="font-semibold text-foreground">{formatDate(order.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-muted/30 rounded-xl">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <ClockIcon className="h-5 w-5 text-primary" />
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
                      <PhoneIcon />
                      Call Us
                    </Button>
                    <Button variant="outline" className="flex-1 sm:flex-initial gap-2">
                      <MapPinIcon />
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
          <div className="text-center py-12 sm:py-16 animate-fade-in">
            <div className="h-24 w-24 sm:h-32 sm:w-32 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-6 sm:mb-8">
              <PackageIcon className="h-12 w-12 sm:h-16 sm:w-16 text-muted-foreground/50" />
            </div>
            <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-2 sm:mb-3">Enter your order ID</h3>
            <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto leading-relaxed px-4">
              Your order ID can be found on your receipt or in the SMS we sent you.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 mt-8 sm:mt-12 bg-card/50 backdrop-blur-sm">
        <div className="max-w-xl mx-auto px-4 py-6 sm:py-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-2 sm:mb-3">
            <SparkleIcon />
            <span className="font-bold text-foreground">FreshWash</span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground">
            © 2026 FreshWash Laundry. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
