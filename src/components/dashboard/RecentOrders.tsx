import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { useOrders } from "@/hooks/useOrders";
import { Skeleton } from "@/components/ui/skeleton";

// Modern SVG Icons
const PackageIcon = () => (
  <svg className="h-4 w-4 sm:h-5 sm:w-5 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M16.5 9.4l-9-5.19M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
    <line x1="12" y1="22.08" x2="12" y2="12"/>
  </svg>
);

const ArrowRightIcon = () => (
  <svg className="h-3 w-3 sm:h-4 sm:w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M5 12h14m-6-6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const ClockIcon = () => (
  <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
);

const LoaderIcon = ({ className }: { className?: string }) => (
  <svg className={cn("h-3 w-3 animate-spin", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 12a9 9 0 11-6.219-8.56"/>
  </svg>
);

const CheckIcon = () => (
  <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const BoxIcon = () => (
  <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
  </svg>
);

type OrderStatus = 'pending' | 'processing' | 'ready' | 'claimed';

const statusConfig: Record<OrderStatus, { label: string; icon: React.FC; className: string }> = {
  pending: { label: 'Pending', icon: ClockIcon, className: 'bg-warning/10 text-warning border-warning/20' },
  processing: { label: 'Processing', icon: () => <LoaderIcon />, className: 'bg-info/10 text-info border-info/20' },
  ready: { label: 'Ready', icon: CheckIcon, className: 'bg-success/10 text-success border-success/20' },
  claimed: { label: 'Claimed', icon: BoxIcon, className: 'bg-muted text-muted-foreground border-muted' },
};

export function RecentOrders() {
  const navigate = useNavigate();
  const { orders, isLoading } = useOrders();
  const recentOrders = orders.slice(0, 5);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const formatTime = (d: Date) => new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(d);

    if (date.toDateString() === today.toDateString()) {
      return `Today, ${formatTime(date)}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday`;
    }
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
  };

  const getCustomerInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (isLoading) {
    return (
      <div className="bg-card rounded-xl shadow-card border border-border/50 animate-slide-up">
        <div className="p-4 sm:p-5 border-b border-border">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-4 w-40 mt-1" />
        </div>
        <div className="divide-y divide-border">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="p-3 sm:p-4">
              <div className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 sm:h-10 sm:w-10 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-28 mb-1.5" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-5 w-14" />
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
        <div className="p-4 sm:p-5 border-b border-border">
          <h3 className="font-semibold text-foreground">Recent Orders</h3>
          <p className="text-sm text-muted-foreground mt-0.5">Latest laundry orders</p>
        </div>
        <div className="p-6 sm:p-8 text-center text-muted-foreground">
          <div className="inline-flex p-3 bg-muted/50 rounded-xl mb-3">
            <PackageIcon />
          </div>
          <p className="font-medium">No orders yet</p>
          <p className="text-sm mt-1">Create your first order to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl shadow-card border border-border/50 animate-slide-up">
      <div className="p-4 sm:p-5 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-foreground">Recent Orders</h3>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">Latest laundry orders</p>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-primary hover:text-primary/80 gap-1 text-xs sm:text-sm -mr-2"
            onClick={() => navigate('/orders')}
          >
            View All
            <ArrowRightIcon />
          </Button>
        </div>
      </div>
      <div className="divide-y divide-border">
        {recentOrders.map((order, index) => {
          const status = statusConfig[order.status as OrderStatus] || statusConfig.pending;
          const StatusIcon = status.icon;
          const customerName = order.customer?.name || 'Walk-in';
          const serviceName = order.service?.name || 'General';

          return (
            <div 
              key={order.id} 
              className="p-3 sm:p-4 hover:bg-muted/30 transition-colors duration-200 cursor-pointer active:bg-muted/50"
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={() => navigate('/orders')}
            >
              <div className="flex items-center justify-between gap-2 sm:gap-4">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                  <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-xs sm:text-sm shrink-0">
                    {getCustomerInitials(customerName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-foreground text-sm truncate">{customerName}</p>
                    <p className="text-xs text-muted-foreground truncate">{serviceName} • {order.order_number}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  <div className="text-right hidden sm:block">
                    <p className="font-semibold text-foreground text-sm">₦{order.total_amount.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(order.created_at)}</p>
                  </div>
                  <Badge variant="outline" className={cn("gap-1 font-medium text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5", status.className)}>
                    <StatusIcon />
                    <span className="hidden sm:inline">{status.label}</span>
                  </Badge>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
