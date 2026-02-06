import { Plus, Users, Shirt, Tag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

const actions = [
  { 
    label: 'Add New Order', 
    subtitle: 'Create order',
    icon: Plus, 
    path: '/orders',
    colorClass: 'btn-stats-blue',
  },
  { 
    label: 'Manage Customers', 
    subtitle: 'View all',
    icon: Users, 
    path: '/customers',
    colorClass: 'btn-stats-teal',
  },
  { 
    label: 'Laundry Items', 
    subtitle: 'Track items',
    icon: Shirt, 
    path: '/orders',
    colorClass: 'btn-stats-coral',
  },
  { 
    label: 'Service Items', 
    subtitle: 'Manage',
    icon: Tag, 
    path: '/services',
    colorClass: 'btn-stats-salmon',
  },
];

export function QuickActions() {
  const navigate = useNavigate();

  const handleAction = (path: string) => {
    navigate(path);
  };

  return (
    <div className="bg-card rounded-xl shadow-card border border-border/50 p-4 sm:p-5 animate-fade-in">
      <h3 className="font-semibold text-foreground mb-3 sm:mb-4">Quick Actions</h3>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
        {actions.map((action) => (
          <button 
            key={action.label} 
            onClick={() => handleAction(action.path)}
            className={cn(
              "flex flex-col items-center justify-center gap-1.5 p-3 sm:p-4 rounded-xl transition-all duration-200 hover:opacity-90 active:scale-[0.98]",
              action.colorClass
            )}
          >
            <action.icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.75} />
            <div className="text-center">
              <span className="font-medium text-xs sm:text-sm block leading-tight">{action.label}</span>
              <span className="text-[10px] sm:text-xs opacity-80 hidden sm:block">{action.subtitle}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
