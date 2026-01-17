import { Plus, Package, UserPlus, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";

const actions = [
  { label: 'New Order', icon: Plus, variant: 'default' as const },
  { label: 'Claim Order', icon: Package, variant: 'outline' as const },
  { label: 'Add Customer', icon: UserPlus, variant: 'outline' as const },
  { label: 'Daily Report', icon: Receipt, variant: 'outline' as const },
];

export function QuickActions() {
  return (
    <div className="bg-card rounded-xl shadow-card border border-border/50 p-5 animate-fade-in">
      <h3 className="font-semibold text-foreground mb-4">Quick Actions</h3>
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action) => (
          <Button 
            key={action.label} 
            variant={action.variant}
            className={`h-auto py-4 flex-col gap-2 ${
              action.variant === 'default' 
                ? 'gradient-primary hover:opacity-90 shadow-lg shadow-primary/25' 
                : ''
            }`}
          >
            <action.icon className="h-5 w-5" />
            <span className="text-xs font-medium">{action.label}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}
