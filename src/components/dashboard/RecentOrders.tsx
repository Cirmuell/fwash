import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Clock, CheckCircle2, Loader2, Package, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { useOrders } from "@/hooks/useOrders";
import { Skeleton } from "@/components/ui/skeleton";

type OrderStatus = 'pending' | 'processing' | 'ready' | 'claimed';
type OrderPriority = 'normal' | 'express' | 'rush';

const statusConfig: Record<OrderStatus, { label: string; icon: React.ElementType; className: string }> = {
  pending: { label: 'Pending', icon: Clock, className: 'bg-warning/10 text-warning border-warning/20' },
  processing: { label: 'Processing', icon: Loader2, className: 'bg-info/10 text-info border-info/20' },
  ready: { label: 'Ready', icon: CheckCircle2, className: 'bg-success/10 text-success border-success/20' },
  claimed: { label: 'Claimed', icon: Package, className: 'bg-muted text-muted-foreground border-muted' },
};

const priorityConfig: Record<OrderPriority, { label: string; className: string }> = {
  normal: { label: 'Normal', className: 'bg-secondary text-secondary-foreground' },
  express: { label: 'Express', className: 'bg-primary/10 text-primary' },
  rush: { label: 'Rush', className: 'bg-destructive/10 text-destructive' },
};

export function RecentOrders() {
  const navigate = useNavigate();
  const { orders, isLoading } = useOrders();
  const recentOrders = orders.slice(0, 5);

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return `Today, ${formatTime(date)}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${formatTime(date)}`;
    }
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  };

  const getCustomerInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  if (isLoading) {
    return (
      <div className="bg-card rounded-xl shadow-card border border-border/50 animate-slide-up">
        <div className="p-5 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-foreground">Recent Orders</h3>
              <p className="text-sm text-muted-foreground mt-0.5">Latest laundry orders</p>
            </div>
          </div>
        </div>
        <div className="divide-y divide-border">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="p-4">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-32 mb-2" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-6 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (recentOrders.length === 0) {
    return (
      <div className="bg-card rounded-xl shadow-card border border-border/50 animate-slide-up">
        <div className="p-5 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-foreground">Recent Orders</h3>
              <p className="text-sm text-muted-foreground mt-0.5">Latest laundry orders</p>
            </div>
          </div>
        </div>
        <div className="p-8 text-center text-muted-foreground">
          <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>No orders yet</p>
          <p className="text-sm mt-1">Create your first order to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl shadow-card border border-border/50 animate-slide-up">
      <div className="p-5 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-foreground">Recent Orders</h3>
            <p className="text-sm text-muted-foreground mt-0.5">Latest laundry orders</p>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-primary hover:text-primary/80 gap-1"
            onClick={() => navigate('/orders')}
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="divide-y divide-border">
        {recentOrders.map((order, index) => {
          const status = statusConfig[order.status as OrderStatus] || statusConfig.pending;
          const StatusIcon = status.icon;
          const customerName = order.customer?.name || 'Unknown Customer';
          const serviceName = order.service?.name || 'Service';

          return (
            <div 
              key={order.id} 
              className="p-4 hover:bg-muted/30 transition-colors duration-200 cursor-pointer"
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={() => navigate('/orders')}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm shrink-0">
                    {getCustomerInitials(customerName)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">{customerName}</p>
                    <p className="text-sm text-muted-foreground truncate">{serviceName} • {order.order_number}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right hidden sm:block">
                    <p className="font-semibold text-foreground">₦{order.total_amount.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(order.created_at)}</p>
                  </div>
                  <Badge variant="outline" className={cn("gap-1 font-medium", status.className)}>
                    <StatusIcon className={cn("h-3 w-3", order.status === 'processing' && "animate-spin")} />
                    <span className="hidden sm:inline">{status.label}</span>
                  </Badge>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
