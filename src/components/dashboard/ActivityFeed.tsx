import { useActivityFeed } from '@/hooks/useActivityFeed';
import { Package, UserPlus, Clock, CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const typeConfig = {
  order_new: {
    icon: Package,
    iconColor: 'text-primary',
    iconBg: 'bg-primary/10',
  },
  order_processing: {
    icon: Loader2,
    iconColor: 'text-info',
    iconBg: 'bg-info/10',
  },
  order_ready: {
    icon: CheckCircle2,
    iconColor: 'text-success',
    iconBg: 'bg-success/10',
  },
  order_claimed: {
    icon: Clock,
    iconColor: 'text-muted-foreground',
    iconBg: 'bg-muted',
  },
  customer_new: {
    icon: UserPlus,
    iconColor: 'text-primary',
    iconBg: 'bg-primary/10',
  },
  payment: {
    icon: CheckCircle2,
    iconColor: 'text-success',
    iconBg: 'bg-success/10',
  },
};

export function ActivityFeed() {
  const { activities, isLoading } = useActivityFeed();

  if (isLoading) {
    return (
      <div className="bg-card rounded-xl shadow-card border border-border/50 p-4 sm:p-5 animate-fade-in">
        <h3 className="font-semibold text-foreground mb-4">Activity Feed</h3>
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-start gap-3">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl shadow-card border border-border/50 p-4 sm:p-5 animate-fade-in">
      <h3 className="font-semibold text-foreground mb-4">Activity Feed</h3>
      {activities.length === 0 ? (
        <div className="text-center py-8">
          <Package className="h-10 w-10 mx-auto text-muted-foreground/40 mb-2" />
          <p className="text-sm text-muted-foreground">No recent activity</p>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {activities.map((activity, index) => {
            const config = typeConfig[activity.type] || typeConfig.order_new;
            const Icon = config.icon;

            return (
              <div 
                key={activity.id} 
                className="flex items-start gap-3"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className={cn("p-2 rounded-lg shrink-0", config.iconBg)}>
                  <Icon className={cn(
                    "h-4 w-4", 
                    config.iconColor,
                    activity.type === 'order_processing' && "animate-spin"
                  )} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground line-clamp-2">{activity.message}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{activity.time}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
