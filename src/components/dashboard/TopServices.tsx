import { laundryTypes } from "@/data/mockData";
import { Progress } from "@/components/ui/progress";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const serviceStats = [
  { id: '1', orders: 45, percentage: 100 },
  { id: '2', orders: 32, percentage: 71 },
  { id: '3', orders: 28, percentage: 62 },
  { id: '4', orders: 18, percentage: 40 },
  { id: '5', orders: 12, percentage: 27 },
];

export function TopServices() {
  const navigate = useNavigate();

  const servicesWithStats = laundryTypes.map(type => {
    const stats = serviceStats.find(s => s.id === type.id);
    return { ...type, ...stats };
  }).sort((a, b) => (b.orders || 0) - (a.orders || 0));

  return (
    <div className="bg-card rounded-xl shadow-card border border-border/50 p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Top Services</h3>
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-primary hover:text-primary/80 gap-1 -mr-2"
          onClick={() => navigate('/services')}
        >
          Manage
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
      <div className="space-y-4">
        {servicesWithStats.slice(0, 4).map((service, index) => (
          <div key={service.id} className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">{service.name}</span>
              <span className="text-muted-foreground">{service.orders} orders</span>
            </div>
            <Progress 
              value={service.percentage} 
              className="h-2"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
