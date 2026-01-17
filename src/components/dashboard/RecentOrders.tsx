import { laundryOrders } from "@/data/mockData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Clock, CheckCircle2, Loader2, Package, ArrowRight } from "lucide-react";
import { LaundryStatus, LaundryPriority } from "@/types/laundry";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

const statusConfig: Record<LaundryStatus, { label: string; icon: React.ElementType; className: string }> = {
  pending: { label: 'Pending', icon: Clock, className: 'bg-warning/10 text-warning border-warning/20' },
  processing: { label: 'Processing', icon: Loader2, className: 'bg-info/10 text-info border-info/20' },
  ready: { label: 'Ready', icon: CheckCircle2, className: 'bg-success/10 text-success border-success/20' },
  claimed: { label: 'Claimed', icon: Package, className: 'bg-muted text-muted-foreground border-muted' },
};

const priorityConfig: Record<LaundryPriority, { label: string; className: string }> = {
  normal: { label: 'Normal', className: 'bg-secondary text-secondary-foreground' },
  express: { label: 'Express', className: 'bg-primary/10 text-primary' },
  rush: { label: 'Rush', className: 'bg-destructive/10 text-destructive' },
};

export function RecentOrders() {
  const navigate = useNavigate();
  const recentOrders = laundryOrders.slice(0, 5);

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  };

  const formatDate = (date: Date) => {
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
          const status = statusConfig[order.status];
          const priority = priorityConfig[order.priority];
          const StatusIcon = status.icon;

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
                    {order.customerName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">{order.customerName}</p>
                    <p className="text-sm text-muted-foreground truncate">{order.laundryTypeName} • {order.weight}kg</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right hidden sm:block">
                    <p className="font-semibold text-foreground">₱{order.amount.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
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
