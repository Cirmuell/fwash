import { useState } from "react";
import { laundryTypes as initialTypes } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Edit2, Trash2, Tag, DollarSign, Sparkles, Shirt } from "lucide-react";
import { LaundryType } from "@/types/laundry";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";

export default function Services() {
  const [services, setServices] = useState<LaundryType[]>(initialTypes);
  const [isAddServiceOpen, setIsAddServiceOpen] = useState(false);
  const [isEditServiceOpen, setIsEditServiceOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<LaundryType | null>(null);
  
  const [newService, setNewService] = useState({
    name: "",
    pricePerKg: "",
    description: "",
  });

  const handleAddService = () => {
    if (!newService.name || !newService.pricePerKg) {
      toast.error("Please fill in name and price");
      return;
    }

    const service: LaundryType = {
      id: (services.length + 1).toString(),
      name: newService.name,
      pricePerKg: parseFloat(newService.pricePerKg),
      description: newService.description || undefined,
    };

    setServices([...services, service]);
    setNewService({ name: "", pricePerKg: "", description: "" });
    setIsAddServiceOpen(false);
    toast.success("Service added successfully!");
  };

  const handleEditService = () => {
    if (!selectedService) return;

    setServices(services.map(s => 
      s.id === selectedService.id ? selectedService : s
    ));
    setIsEditServiceOpen(false);
    setSelectedService(null);
    toast.success("Service updated successfully!");
  };

  const handleDeleteService = () => {
    if (!selectedService) return;

    setServices(services.filter(s => s.id !== selectedService.id));
    setIsDeleteDialogOpen(false);
    setSelectedService(null);
    toast.success("Service deleted successfully!");
  };

  const totalServices = services.length;
  const avgPrice = services.reduce((sum, s) => sum + s.pricePerKg, 0) / totalServices;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <PageHeader
        icon={Shirt}
        title="Services"
        description="Manage laundry service types and pricing"
        actions={
          <Dialog open={isAddServiceOpen} onOpenChange={setIsAddServiceOpen}>
            <DialogTrigger asChild>
              <Button className="gradient-primary shadow-lg shadow-primary/25">
                <Plus className="h-4 w-4 mr-2" />
                Add Service
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Add New Service</DialogTitle>
                <DialogDescription>
                  Create a new laundry service type
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="serviceName">Service Name *</Label>
                  <Input 
                    id="serviceName" 
                    placeholder="e.g., Premium Wash"
                    value={newService.name}
                    onChange={(e) => setNewService({...newService, name: e.target.value})}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="price">Price per Kg (₦) *</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₦</span>
                    <Input 
                      id="price" 
                      type="number"
                      className="pl-8"
                      placeholder="0"
                      value={newService.pricePerKg}
                      onChange={(e) => setNewService({...newService, pricePerKg: e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea 
                    id="description" 
                    placeholder="Describe this service..."
                    value={newService.description}
                    onChange={(e) => setNewService({...newService, description: e.target.value})}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddServiceOpen(false)}>Cancel</Button>
                <Button onClick={handleAddService} className="gradient-primary">
                  Add Service
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-card rounded-xl shadow-card border border-border/50 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="p-2.5 sm:p-3 rounded-xl shrink-0 bg-stats-blue">
              <Tag className="h-5 w-5 sm:h-6 sm:w-6 text-white" strokeWidth={1.75} />
            </div>
            <div className="flex-1 min-w-0 text-right">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total Services</p>
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mt-1">{totalServices}</h3>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-xl shadow-card border border-border/50 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="p-2.5 sm:p-3 rounded-xl shrink-0 bg-stats-green">
              <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-white" strokeWidth={1.75} />
            </div>
            <div className="flex-1 min-w-0 text-right">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Average Price</p>
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mt-1">₦{avgPrice.toLocaleString()}</h3>
              <p className="text-[10px] sm:text-xs text-muted-foreground">per kg</p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-xl shadow-card border border-border/50 p-4 sm:p-5 col-span-2 lg:col-span-1">
          <div className="flex items-start justify-between gap-3">
            <div className="p-2.5 sm:p-3 rounded-xl shrink-0 bg-stats-orange">
              <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-white" strokeWidth={1.75} />
            </div>
            <div className="flex-1 min-w-0 text-right">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Premium Services</p>
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mt-1">{services.filter(s => s.pricePerKg > 1000).length}</h3>
            </div>
          </div>
        </div>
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
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  onClick={() => {
                    setSelectedService(service);
                    setIsEditServiceOpen(true);
                  }}
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => {
                    setSelectedService(service);
                    setIsDeleteDialogOpen(true);
                  }}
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
                <span className="text-2xl font-bold text-foreground">₦{service.pricePerKg.toLocaleString()}</span>
                <span className="text-sm text-muted-foreground">/ kg</span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                <div className="bg-muted/50 rounded px-2 py-1 text-center">
                  <p className="text-muted-foreground">Express</p>
                  <p className="font-medium">₦{(service.pricePerKg * 1.5).toLocaleString()}</p>
                </div>
                <div className="bg-muted/50 rounded px-2 py-1 text-center">
                  <p className="text-muted-foreground">Rush</p>
                  <p className="font-medium">₦{(service.pricePerKg * 2).toLocaleString()}</p>
                </div>
                <div className="bg-muted/50 rounded px-2 py-1 text-center">
                  <p className="text-muted-foreground">5kg</p>
                  <p className="font-medium">₦{(service.pricePerKg * 5).toLocaleString()}</p>
                </div>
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

      {/* Edit Service Dialog */}
      <Dialog open={isEditServiceOpen} onOpenChange={setIsEditServiceOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Service</DialogTitle>
            <DialogDescription>
              Update service details
            </DialogDescription>
          </DialogHeader>
          {selectedService && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="editServiceName">Service Name</Label>
                <Input 
                  id="editServiceName" 
                  value={selectedService.name}
                  onChange={(e) => setSelectedService({...selectedService, name: e.target.value})}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="editPrice">Price per Kg (₦)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₦</span>
                  <Input 
                    id="editPrice" 
                    type="number"
                    className="pl-8"
                    value={selectedService.pricePerKg}
                    onChange={(e) => setSelectedService({...selectedService, pricePerKg: parseFloat(e.target.value) || 0})}
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="editDescription">Description</Label>
                <Textarea 
                  id="editDescription" 
                  value={selectedService.description || ''}
                  onChange={(e) => setSelectedService({...selectedService, description: e.target.value})}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditServiceOpen(false)}>Cancel</Button>
            <Button onClick={handleEditService} className="gradient-primary">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Service</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{selectedService?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteService} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
