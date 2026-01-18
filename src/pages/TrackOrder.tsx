import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { laundryOrders } from "@/data/mockData";
import { LaundryOrder, LaundryStatus } from "@/types/laundry";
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
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

const statusSteps: { status: LaundryStatus; label: string; icon: React.ElementType }[] = [
  { status: 'pending', label: 'Order Received', icon: Package },
  { status: 'processing', label: 'Processing', icon: Loader2 },
  { status: 'ready', label: 'Ready for Pickup', icon: CheckCircle2 },
  { status: 'claimed', label: 'Claimed', icon: Truck },
];

const statusOrder: LaundryStatus[] = ['pending', 'processing', 'ready', 'claimed'];

export default function TrackOrder() {
  const [trackingId, setTrackingId] = useState("");
  const [order, setOrder] = useState<LaundryOrder | null>(null);
  const [error, setError] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = () => {
    if (!trackingId.trim()) {
      setError("Please enter an order ID");
      return;
    }

    setIsSearching(true);
    setError("");
    
    // Simulate API call
    setTimeout(() => {
      const cleanId = trackingId.replace('#', '').replace(/^0+/, '');
      const foundOrder = laundryOrders.find(o => o.id === cleanId);
      
      if (foundOrder) {
        setOrder(foundOrder);
        setError("");
      } else {
        setOrder(null);
        setError("Order not found. Please check your order ID and try again.");
      }
      setIsSearching(false);
    }, 800);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-NG', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  };

  const getCurrentStepIndex = (status: LaundryStatus) => {
    return statusOrder.indexOf(status);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Dashboard</span>
          </Link>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="font-bold text-foreground">FreshWash</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Track Your Order
          </h1>
          <p className="text-muted-foreground">
            Enter your order ID to check the status of your laundry
          </p>
        </div>

        {/* Search Box */}
        <Card className="shadow-card border-border/50 mb-8">
          <CardContent className="p-6">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Enter order ID (e.g., #0001)"
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-11 h-12 text-lg"
                />
              </div>
              <Button 
                onClick={handleSearch} 
                className="gradient-primary h-12 px-6"
                disabled={isSearching}
              >
                {isSearching ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  "Track"
                )}
              </Button>
            </div>
            {error && (
              <p className="text-destructive text-sm mt-3">{error}</p>
            )}
          </CardContent>
        </Card>

        {/* Order Result */}
        {order && (
          <div className="space-y-6 animate-fade-in">
            {/* Order Info Card */}
            <Card className="shadow-card border-border/50 overflow-hidden">
              <div className="bg-primary/10 px-6 py-4 border-b border-border/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Order ID</p>
                    <p className="text-2xl font-bold text-foreground">#{order.id.padStart(4, '0')}</p>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={cn(
                      "text-sm px-3 py-1",
                      order.status === 'pending' && "bg-warning/10 text-warning border-warning/20",
                      order.status === 'processing' && "bg-info/10 text-info border-info/20",
                      order.status === 'ready' && "bg-success/10 text-success border-success/20",
                      order.status === 'claimed' && "bg-muted text-muted-foreground",
                    )}
                  >
                    {order.status === 'ready' ? '🎉 Ready for Pickup!' : order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </Badge>
                </div>
              </div>
              <CardContent className="p-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="flex items-start gap-3">
                    <Package className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Service</p>
                      <p className="font-medium">{order.laundryTypeName}</p>
                      <Badge variant="secondary" className="mt-1 capitalize">{order.priority}</Badge>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Order Date</p>
                      <p className="font-medium">{formatDate(order.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Weight</p>
                      <p className="font-medium">{order.weight} kg</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-primary font-bold text-lg mt-0.5">₦</span>
                    <div>
                      <p className="text-sm text-muted-foreground">Amount</p>
                      <p className="font-bold text-lg text-primary">₦{order.amount.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Progress Tracker */}
            <Card className="shadow-card border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">Order Progress</CardTitle>
                <CardDescription>Track your laundry status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  {/* Progress Line */}
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />
                  <div 
                    className="absolute left-6 top-0 w-0.5 bg-primary transition-all duration-500"
                    style={{ 
                      height: `${(getCurrentStepIndex(order.status) / (statusSteps.length - 1)) * 100}%` 
                    }}
                  />

                  {/* Steps */}
                  <div className="space-y-8">
                    {statusSteps.map((step, index) => {
                      const isCompleted = getCurrentStepIndex(order.status) >= index;
                      const isCurrent = order.status === step.status;
                      const StepIcon = step.icon;

                      return (
                        <div key={step.status} className="relative flex items-start gap-4">
                          <div 
                            className={cn(
                              "relative z-10 h-12 w-12 rounded-full flex items-center justify-center transition-all duration-300",
                              isCompleted 
                                ? "bg-primary text-primary-foreground" 
                                : "bg-muted text-muted-foreground",
                              isCurrent && "ring-4 ring-primary/20"
                            )}
                          >
                            <StepIcon className={cn("h-5 w-5", step.status === 'processing' && isCurrent && "animate-spin")} />
                          </div>
                          <div className="flex-1 pt-2">
                            <p className={cn(
                              "font-medium",
                              isCompleted ? "text-foreground" : "text-muted-foreground"
                            )}>
                              {step.label}
                            </p>
                            {isCurrent && step.status === 'ready' && (
                              <p className="text-sm text-success mt-1">
                                Your laundry is ready! Please pick it up during business hours.
                              </p>
                            )}
                            {isCurrent && step.status === 'processing' && (
                              <p className="text-sm text-info mt-1">
                                We're working on your laundry. Almost done!
                              </p>
                            )}
                            {step.status === 'claimed' && order.claimedAt && (
                              <p className="text-sm text-muted-foreground mt-1">
                                Picked up on {formatDate(order.claimedAt)}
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
            <Card className="shadow-card border-border/50 bg-muted/30">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-center sm:text-left">
                    <p className="font-medium text-foreground">Need Help?</p>
                    <p className="text-sm text-muted-foreground">Contact us for any questions about your order</p>
                  </div>
                  <div className="flex gap-3">
                    <Button variant="outline" size="sm">
                      <Phone className="h-4 w-4 mr-2" />
                      Call Us
                    </Button>
                    <Button variant="outline" size="sm">
                      <MapPin className="h-4 w-4 mr-2" />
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
          <div className="text-center py-12">
            <div className="h-24 w-24 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-6">
              <Package className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">Enter your order ID</h3>
            <p className="text-muted-foreground max-w-sm mx-auto">
              Your order ID can be found on your receipt or in the SMS we sent you when placing your order.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 mt-12">
        <div className="container mx-auto px-4 py-6 text-center">
          <p className="text-sm text-muted-foreground">
            © 2026 FreshWash Laundry. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
