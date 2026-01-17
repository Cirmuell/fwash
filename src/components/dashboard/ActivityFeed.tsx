import { Package, UserPlus, Clock, CheckCircle2, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

interface Activity {
  id: string;
  type: 'order_new' | 'order_ready' | 'order_claimed' | 'customer_new' | 'payment';
  message: string;
  time: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
}

const activities: Activity[] = [
  {
    id: '1',
    type: 'order_new',
    message: 'New order from Maria Santos',
    time: '2 min ago',
    icon: Package,
    iconColor: 'text-primary',
    iconBg: 'bg-primary/10',
  },
  {
    id: '2',
    type: 'order_ready',
    message: 'Order #0003 is ready for pickup',
    time: '15 min ago',
    icon: CheckCircle2,
    iconColor: 'text-success',
    iconBg: 'bg-success/10',
  },
  {
    id: '3',
    type: 'payment',
    message: 'Payment received ₱600.00',
    time: '32 min ago',
    icon: Wallet,
    iconColor: 'text-info',
    iconBg: 'bg-info/10',
  },
  {
    id: '4',
    type: 'customer_new',
    message: 'New customer registered',
    time: '1 hour ago',
    icon: UserPlus,
    iconColor: 'text-primary',
    iconBg: 'bg-primary/10',
  },
  {
    id: '5',
    type: 'order_claimed',
    message: 'Order #0005 claimed by customer',
    time: '2 hours ago',
    icon: Clock,
    iconColor: 'text-muted-foreground',
    iconBg: 'bg-muted',
  },
];

export function ActivityFeed() {
  return (
    <div className="bg-card rounded-xl shadow-card border border-border/50 p-5 animate-fade-in">
      <h3 className="font-semibold text-foreground mb-4">Activity Feed</h3>
      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div 
            key={activity.id} 
            className="flex items-start gap-3"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className={cn("p-2 rounded-lg shrink-0", activity.iconBg)}>
              <activity.icon className={cn("h-4 w-4", activity.iconColor)} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground">{activity.message}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
