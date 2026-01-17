import { useState } from "react";
import { laundryTypes } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Edit2, Trash2, Tag } from "lucide-react";
import { LaundryType } from "@/types/laundry";
import { toast } from "sonner";

export default function Services() {
  const [services, setServices] = useState<LaundryType[]>(laundryTypes);

  const handleDelete = (id: string) => {
    setServices(services.filter(s => s.id !== id));
    toast.success("Service deleted successfully!");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Services</h1>
          <p className="text-muted-foreground mt-1">Manage laundry service types and pricing</p>
        </div>
        <Button className="gradient-primary shadow-lg shadow-primary/25">
          <Plus className="h-4 w-4 mr-2" />
          Add Service
        </Button>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {services.map((service, index) => (
          <div 
            key={service.id} 
            className="bg-card rounded-xl shadow-card border border-border/50 p-5 hover:shadow-soft transition-all duration-300 animate-fade-in group"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <Tag className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{service.name}</h3>
                  <p className="text-xs text-muted-foreground">ID: {service.id}</p>
                </div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                  <Edit2 className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => handleDelete(service.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {service.description && (
              <p className="mt-3 text-sm text-muted-foreground">{service.description}</p>
            )}

            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-foreground">₱{service.pricePerKg}</span>
                <span className="text-sm text-muted-foreground">/ kg</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pricing Info */}
      <div className="bg-accent/50 rounded-xl p-5 border border-accent">
        <h3 className="font-semibold text-foreground mb-2">Pricing Modifiers</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-muted-foreground" />
            <span className="text-muted-foreground">Normal: Base price</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-muted-foreground">Express: +50% (24h)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-destructive" />
            <span className="text-muted-foreground">Rush: +100% (12h)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
