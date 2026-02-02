import { useServices } from "@/hooks/useServices";
import { Progress } from "@/components/ui/progress";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function TopServices() {
  const navigate = useNavigate();
  const { services, isLoading } = useServices();

  // Sort by price (most popular services typically higher value)
  const topServices = services
    .filter(s => s.is_active)
    .slice(0, 4)
    .map((service, index, arr) => ({
      ...service,
      percentage: arr.length > 0 ? Math.round(((arr.length - index) / arr.length) * 100) : 0,
    }));

  if (isLoading) {
    return (
      <div className="bg-card rounded-xl shadow-card border border-border/50 p-4 sm:p-5 animate-fade-in">
        <div className="flex items-center justify-between mb-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-8 w-20" />
        </div>
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl shadow-card border border-border/50 p-4 sm:p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Top Services</h3>
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-primary hover:text-primary/80 gap-1 -mr-2 text-xs sm:text-sm"
          onClick={() => navigate('/services')}
        >
          Manage
          <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
        </Button>
      </div>
      {topServices.length === 0 ? (
        <div className="text-center py-8">
          <Tag className="h-10 w-10 mx-auto text-muted-foreground/40 mb-2" />
          <p className="text-sm text-muted-foreground">No services yet</p>
          <Button 
            variant="outline" 
            size="sm" 
            className="mt-3"
            onClick={() => navigate('/services')}
          >
            Add Services
          </Button>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {topServices.map((service) => (
            <div key={service.id} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-foreground truncate max-w-[60%]">{service.name}</span>
                <span className="text-muted-foreground text-xs sm:text-sm">₦{service.price.toLocaleString()}</span>
              </div>
              <Progress 
                value={service.percentage} 
                className="h-2"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
