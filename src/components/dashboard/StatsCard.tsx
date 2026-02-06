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
  variant?: 'blue' | 'green' | 'orange' | 'cyan' | 'primary' | 'success' | 'warning';
  link?: string;
}

const variantStyles = {
  blue: {
    iconBg: 'bg-stats-blue',
    iconColor: 'text-stats-blue',
  },
  green: {
    iconBg: 'bg-stats-green',
    iconColor: 'text-stats-green',
  },
  orange: {
    iconBg: 'bg-stats-orange',
    iconColor: 'text-stats-orange',
  },
  cyan: {
    iconBg: 'bg-stats-cyan',
    iconColor: 'text-stats-cyan',
  },
  // Legacy variants mapped to new colors
  primary: {
    iconBg: 'bg-stats-blue',
    iconColor: 'text-stats-blue',
  },
  success: {
    iconBg: 'bg-stats-green',
    iconColor: 'text-stats-green',
  },
  warning: {
    iconBg: 'bg-stats-orange',
    iconColor: 'text-stats-orange',
  },
};

export function StatsCard({ title, value, subtitle, icon: Icon, trend, variant = 'blue', link }: StatsCardProps) {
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
        "bg-card rounded-xl p-4 sm:p-5 shadow-card animate-fade-in border border-border/50 hover:shadow-soft transition-all duration-300",
        link && "cursor-pointer hover:border-border active:scale-[0.98]"
      )}
      onClick={handleClick}
    >
      <div className="flex items-start justify-between gap-3">
        <div className={cn("p-2.5 sm:p-3 rounded-xl shrink-0", styles.iconBg)}>
          <Icon className={cn("h-5 w-5 sm:h-6 sm:w-6", styles.iconColor)} strokeWidth={1.75} />
        </div>
        <div className="flex-1 min-w-0 text-right">
          <p className="text-xs sm:text-sm font-medium text-muted-foreground">{title}</p>
          <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mt-1 truncate">{value}</h3>
          <div className="flex items-center justify-end gap-1.5 mt-1.5">
            {trend && (
              <span className={cn(
                "text-xs font-medium",
                trend.isPositive ? "text-stats-green" : "text-destructive"
              )}>
                {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
              </span>
            )}
            {subtitle && (
              <span className="text-[10px] sm:text-xs text-muted-foreground">
                {trend ? 'vs last week' : subtitle}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
