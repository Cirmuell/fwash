import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'primary' | 'success' | 'warning';
  link?: string;
}

const variantStyles = {
  default: {
    iconBg: 'bg-muted',
    iconColor: 'text-muted-foreground',
  },
  primary: {
    iconBg: 'bg-primary/10',
    iconColor: 'text-primary',
  },
  success: {
    iconBg: 'bg-success/10',
    iconColor: 'text-success',
  },
  warning: {
    iconBg: 'bg-warning/10',
    iconColor: 'text-warning',
  },
};

export function StatsCard({ title, value, subtitle, icon: Icon, trend, variant = 'default', link }: StatsCardProps) {
  const styles = variantStyles[variant];
  const navigate = useNavigate();

  const handleClick = () => {
    if (link) {
      navigate(link);
    }
  };

  return (
    <div 
      className={cn(
        "bg-card rounded-xl p-3 sm:p-5 shadow-card animate-fade-in border border-border/50 hover:shadow-soft transition-all duration-300",
        link && "cursor-pointer hover:border-primary/30 hover:scale-[1.02] active:scale-[0.98]"
      )}
      onClick={handleClick}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1 sm:space-y-2 min-w-0 flex-1">
          <p className="text-xs sm:text-sm font-medium text-muted-foreground truncate">{title}</p>
          <div className="flex items-baseline gap-1 sm:gap-2 flex-wrap">
            <h3 className="text-lg sm:text-2xl font-bold text-foreground truncate">{value}</h3>
            {trend && (
              <span className={cn(
                "text-[10px] sm:text-xs font-medium px-1 sm:px-1.5 py-0.5 rounded whitespace-nowrap",
                trend.isPositive 
                  ? "bg-success/10 text-success" 
                  : "bg-destructive/10 text-destructive"
              )}>
                {trend.isPositive ? '+' : ''}{trend.value}%
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-[10px] sm:text-xs text-muted-foreground truncate">{subtitle}</p>
          )}
        </div>
        <div className={cn("p-2 sm:p-3 rounded-lg sm:rounded-xl shrink-0", styles.iconBg)}>
          <Icon className={cn("h-4 w-4 sm:h-5 sm:w-5", styles.iconColor)} />
        </div>
      </div>
    </div>
  );
}
