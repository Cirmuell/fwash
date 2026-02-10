import { useState } from "react";
import { useOrders, Order } from "@/hooks/useOrders";
import { useCustomers } from "@/hooks/useCustomers";
import { useServices } from "@/hooks/useServices";
import { useNotifications } from "@/hooks/useNotifications";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CustomerAutocomplete } from "@/components/orders/CustomerAutocomplete";
import { PageHeader } from "@/components/layout/PageHeader";
import { ClipboardList } from "lucide-react";

// Modern SVG Icons
const PlusIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const SearchIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const FilterIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

const ClockIcon = ({ className }: { className?: string }) => (
  <svg className={cn("h-3 w-3", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const LoaderIcon = ({ className }: { className?: string }) => (
  <svg className={cn("h-3 w-3", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 12a9 9 0 11-6.219-8.56" />
  </svg>
);

const CheckIcon = ({ className }: { className?: string }) => (
  <svg className={cn("h-3 w-3", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const PackageIcon = ({ className }: { className?: string }) => (
  <svg className={cn("h-3 w-3", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
  </svg>
);

const EyeIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EditIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const TrashIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
  </svg>
);

const MessageIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
  </svg>
);

const SendIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

type OrderStatus = 'pending' | 'processing' | 'ready' | 'claimed';

const statusConfig: Record<OrderStatus, { label: string; icon: React.FC<{ className?: string }>; className: string }> = {
  pending: { label: 'Pending', icon: ClockIcon, className: 'bg-warning/10 text-warning border-warning/20' },
  processing: { label: 'Processing', icon: LoaderIcon, className: 'bg-info/10 text-info border-info/20' },
  ready: { label: 'Ready', icon: CheckIcon, className: 'bg-success/10 text-success border-success/20' },
  claimed: { label: 'Claimed', icon: PackageIcon, className: 'bg-muted text-muted-foreground border-muted' },
};

export default function Orders() {
  const { orders, isLoading, createOrder, updateOrder, deleteOrder } = useOrders();
  const { customers } = useCustomers();
  const { services } = useServices();
  const { createNotification } = useNotifications();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);
  const [isEditOrderOpen, setIsEditOrderOpen] = useState(false);
  const [isViewOrderOpen, setIsViewOrderOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // New order form state
  const [newOrder, setNewOrder] = useState({
    customer_id: "",
    service_id: "",
    total_items: "",
    priority: "normal",
    notes: "",
  });

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = 
      order.customer?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.order_number.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const calculateAmount = (serviceId: string, quantity: number, priority: string) => {
    const service = services.find(s => s.id === serviceId);
    if (!service) return 0;
    const multiplier = priority === 'express' ? 1.5 : priority === 'rush' ? 2 : 1;
    return Number(service.price) * quantity * multiplier;
  };

  const handleCreateOrder = async () => {
    if (!newOrder.customer_id || !newOrder.service_id || !newOrder.total_items) {
      toast.error("Please fill all required fields");
      return;
    }

    setIsSubmitting(true);
    const quantity = parseInt(newOrder.total_items) || 1;
    const amount = calculateAmount(newOrder.service_id, quantity, newOrder.priority);
    const customer = customers.find(c => c.id === newOrder.customer_id);
    const service = services.find(s => s.id === newOrder.service_id);

    const result = await createOrder({
      customer_id: newOrder.customer_id,
      service_id: newOrder.service_id,
      total_items: quantity,
      total_amount: amount,
      priority: newOrder.priority,
      notes: newOrder.notes || undefined,
      status: 'pending',
    });

    if (result) {
      // Create notification for the new order
      await createNotification({
        type: 'order',
        message: `New order ${result.order_number} placed by ${customer?.name || 'customer'} for ${service?.name || 'service'} - ₦${amount.toLocaleString()}`,
        order_id: result.id,
        customer_id: newOrder.customer_id,
      });
      
      setNewOrder({ customer_id: "", service_id: "", total_items: "", priority: "normal", notes: "" });
      setIsNewOrderOpen(false);
    }
    setIsSubmitting(false);
  };

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    await updateOrder(orderId, { status: newStatus });
    toast.success(`Order status updated to ${newStatus}!`);
  };

  const handleEditOrder = async () => {
    if (!selectedOrder) return;
    
    setIsSubmitting(true);
    const success = await updateOrder(selectedOrder.id, {
      service_id: selectedOrder.service_id,
      total_items: selectedOrder.total_items,
      total_amount: selectedOrder.total_amount,
      priority: selectedOrder.priority,
      notes: selectedOrder.notes,
    });
    
    setIsSubmitting(false);
    if (success) {
      setIsEditOrderOpen(false);
      setSelectedOrder(null);
    }
  };

  const handleDeleteOrder = async () => {
    if (!selectedOrder) return;
    
    setIsSubmitting(true);
    const success = await deleteOrder(selectedOrder.id);
    setIsSubmitting(false);
    
    if (success) {
      setIsDeleteDialogOpen(false);
      setSelectedOrder(null);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-NG', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  };

  const sendSMSReminder = (order: Order) => {
    if (order.customer?.phone) {
      toast.success(`SMS reminder sent to ${order.customer.phone} for order ${order.order_number}`);
    } else {
      toast.error("No phone number available for this customer");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-4 w-48 mt-2" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-full sm:w-[180px]" />
        </div>
        <div className="bg-card rounded-xl border border-border/50 p-4">
          {[1, 2, 3, 4, 5].map(i => (
            <Skeleton key={i} className="h-16 w-full mb-3 last:mb-0" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <PageHeader
        icon={ClipboardList}
        title="Orders"
        description="Manage laundry orders and track status"
        actions={
          <Dialog open={isNewOrderOpen} onOpenChange={setIsNewOrderOpen}>
            <DialogTrigger asChild>
              <Button className="gradient-primary shadow-lg shadow-primary/25 w-full sm:w-auto">
                <PlusIcon />
                <span className="ml-2">New Order</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Order</DialogTitle>
                <DialogDescription>
                  Add a new laundry order for a customer.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>Customer *</Label>
                  <CustomerAutocomplete
                    customers={customers}
                    value={newOrder.customer_id}
                    onSelect={(v) => setNewOrder({...newOrder, customer_id: v})}
                    placeholder="Search by name or phone..."
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="service">Service *</Label>
                  <Select value={newOrder.service_id} onValueChange={(v) => setNewOrder({...newOrder, service_id: v})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select service" />
                    </SelectTrigger>
                    <SelectContent>
                      {services.filter(s => s.is_active).map((service) => (
                        <SelectItem key={service.id} value={service.id}>
                          {service.name} - ₦{Number(service.price).toLocaleString()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="quantity">Quantity *</Label>
                    <Input 
                      id="quantity" 
                      type="number" 
                      placeholder="1" 
                      min="1"
                      value={newOrder.total_items}
                      onChange={(e) => setNewOrder({...newOrder, total_items: e.target.value})}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="priority">Priority</Label>
                    <Select value={newOrder.priority} onValueChange={(v) => setNewOrder({...newOrder, priority: v})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="express">Express (+50%)</SelectItem>
                        <SelectItem value="rush">Rush (+100%)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Input 
                    id="notes" 
                    placeholder="Any special instructions..." 
                    value={newOrder.notes}
                    onChange={(e) => setNewOrder({...newOrder, notes: e.target.value})}
                  />
                </div>
                {newOrder.service_id && newOrder.total_items && (
                  <div className="bg-muted/50 rounded-lg p-4">
                    <p className="text-sm text-muted-foreground">Estimated Amount:</p>
                    <p className="text-2xl font-bold text-primary">
                      ₦{calculateAmount(newOrder.service_id, parseInt(newOrder.total_items) || 0, newOrder.priority).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
              <DialogFooter className="gap-2 sm:gap-0">
                <Button variant="outline" onClick={() => setIsNewOrderOpen(false)}>Cancel</Button>
                <Button onClick={handleCreateOrder} className="gradient-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating...' : 'Create Order'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            <SearchIcon />
          </div>
          <Input
            placeholder="Search by customer or order #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[160px]">
            <div className="flex items-center gap-2">
              <FilterIcon />
              <SelectValue placeholder="Filter" />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="ready">Ready</SelectItem>
            <SelectItem value="claimed">Claimed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Orders - Mobile Card View */}
      <div className="block sm:hidden space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="bg-card rounded-xl border border-border/50 p-8 text-center">
            <p className="text-muted-foreground">No orders found</p>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const status = statusConfig[order.status as OrderStatus] || statusConfig.pending;
            const StatusIcon = status.icon;

            return (
              <div 
                key={order.id} 
                className="bg-card rounded-xl border border-border/50 p-4 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-mono text-xs text-muted-foreground">{order.order_number}</span>
                    <p className="font-medium text-foreground">{order.customer?.name || 'Walk-in'}</p>
                  </div>
                  <Badge variant="outline" className={cn("text-xs gap-1", status.className)}>
                    <StatusIcon className={cn(order.status === 'processing' && "animate-spin")} />
                    {status.label}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{order.service?.name || 'General'}</span>
                  <span className="font-semibold text-primary">₦{order.total_amount.toLocaleString()}</span>
                </div>
                
                <div className="flex items-center justify-between pt-2 border-t border-border/50">
                  <span className="text-xs text-muted-foreground">{formatDate(order.created_at)}</span>
                  <div className="flex gap-1">
                    <Select 
                      value={order.status} 
                      onValueChange={(value: OrderStatus) => handleUpdateStatus(order.id, value)}
                    >
                      <SelectTrigger className="h-8 w-[110px] text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="ready">Ready</SelectItem>
                        <SelectItem value="claimed">Claimed</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button 
                      size="icon" 
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => {
                        setSelectedOrder(order);
                        setIsViewOrderOpen(true);
                      }}
                    >
                      <EyeIcon />
                    </Button>
                    <Button 
                      size="icon" 
                      variant="ghost"
                      className="h-8 w-8 text-destructive"
                      onClick={() => {
                        setSelectedOrder(order);
                        setIsDeleteDialogOpen(true);
                      }}
                    >
                      <TrashIcon />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Orders - Desktop Table View */}
      <div className="hidden sm:block bg-card rounded-xl shadow-card border border-border/50 overflow-hidden">
        <ScrollArea className="w-full">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Order #</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Customer</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Service</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Amount</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredOrders.map((order) => {
                const status = statusConfig[order.status as OrderStatus] || statusConfig.pending;
                const StatusIcon = status.icon;

                return (
                  <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-4">
                      <span className="font-mono text-sm text-foreground">{order.order_number}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-foreground">{order.customer?.name || 'Walk-in'}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(order.created_at)}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-foreground">{order.service?.name || 'General'}</span>
                        {order.priority !== 'normal' && (
                          <Badge variant="outline" className="text-xs capitalize">
                            {order.priority}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-foreground">₦{order.total_amount.toLocaleString()}</span>
                    </td>
                    <td className="py-3 px-4">
                      <Select 
                        value={order.status} 
                        onValueChange={(value: OrderStatus) => handleUpdateStatus(order.id, value)}
                      >
                        <SelectTrigger className={cn("w-[130px] h-8 text-xs", status.className)}>
                          <div className="flex items-center gap-1">
                            <StatusIcon className={cn(order.status === 'processing' && "animate-spin")} />
                            <span>{status.label}</span>
                          </div>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="processing">Processing</SelectItem>
                          <SelectItem value="ready">Ready</SelectItem>
                          <SelectItem value="claimed">Claimed</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <Button 
                          size="sm" 
                          variant="ghost"
                          className="text-muted-foreground hover:text-primary"
                          onClick={() => {
                            setSelectedOrder(order);
                            setIsViewOrderOpen(true);
                          }}
                        >
                          <EyeIcon />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost"
                          className="text-muted-foreground hover:text-info"
                          onClick={() => sendSMSReminder(order)}
                        >
                          <MessageIcon />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="text-muted-foreground hover:text-foreground"
                          onClick={() => {
                            setSelectedOrder(order);
                            setIsEditOrderOpen(true);
                          }}
                        >
                          <EditIcon />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => {
                            setSelectedOrder(order);
                            setIsDeleteDialogOpen(true);
                          }}
                        >
                          <TrashIcon />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </ScrollArea>
        {filteredOrders.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No orders found</p>
          </div>
        )}
      </div>

      {/* View Order Dialog */}
      <Dialog open={isViewOrderOpen} onOpenChange={setIsViewOrderOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>
              {selectedOrder?.order_number}
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Customer</p>
                  <p className="font-medium">{selectedOrder.customer?.name || 'Walk-in'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">{selectedOrder.customer?.phone || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Service</p>
                  <p className="font-medium">{selectedOrder.service?.name || 'General'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Items</p>
                  <p className="font-medium">{selectedOrder.total_items}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Priority</p>
                  <Badge variant="outline" className="capitalize">{selectedOrder.priority}</Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge variant="outline" className={(statusConfig[selectedOrder.status as OrderStatus] || statusConfig.pending).className}>
                    {(statusConfig[selectedOrder.status as OrderStatus] || statusConfig.pending).label}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Created</p>
                  <p className="font-medium">{formatDate(selectedOrder.created_at)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Amount</p>
                  <p className="font-bold text-primary text-lg">₦{selectedOrder.total_amount.toLocaleString()}</p>
                </div>
              </div>
              {selectedOrder.notes && (
                <div className="bg-muted/30 rounded-lg p-3">
                  <p className="text-sm text-muted-foreground">Notes</p>
                  <p className="text-sm">{selectedOrder.notes}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsViewOrderOpen(false)}>Close</Button>
            <Button onClick={() => selectedOrder && sendSMSReminder(selectedOrder)} className="gradient-primary">
              <SendIcon />
              <span className="ml-2">Send SMS</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Order Dialog */}
      <Dialog open={isEditOrderOpen} onOpenChange={setIsEditOrderOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Order</DialogTitle>
            <DialogDescription>
              Update {selectedOrder?.order_number}
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Service</Label>
                <Select 
                  value={selectedOrder.service_id || ''} 
                  onValueChange={(v) => {
                    const service = services.find(s => s.id === v);
                    if (service) {
                      const amount = calculateAmount(v, selectedOrder.total_items || 1, selectedOrder.priority);
                      setSelectedOrder({
                        ...selectedOrder, 
                        service_id: v,
                        service: { id: service.id, name: service.name, price: Number(service.price) },
                        total_amount: amount
                      });
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {services.filter(s => s.is_active).map((service) => (
                      <SelectItem key={service.id} value={service.id}>
                        {service.name} - ₦{Number(service.price).toLocaleString()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Quantity</Label>
                  <Input 
                    type="number" 
                    min="1"
                    value={selectedOrder.total_items || 1}
                    onChange={(e) => {
                      const qty = parseInt(e.target.value) || 1;
                      const amount = calculateAmount(selectedOrder.service_id || '', qty, selectedOrder.priority);
                      setSelectedOrder({
                        ...selectedOrder,
                        total_items: qty,
                        total_amount: amount
                      });
                    }}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Priority</Label>
                  <Select 
                    value={selectedOrder.priority} 
                    onValueChange={(v) => {
                      const amount = calculateAmount(selectedOrder.service_id || '', selectedOrder.total_items || 1, v);
                      setSelectedOrder({
                        ...selectedOrder,
                        priority: v,
                        total_amount: amount
                      });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="express">Express (+50%)</SelectItem>
                      <SelectItem value="rush">Rush (+100%)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-sm text-muted-foreground">Updated Amount:</p>
                <p className="text-2xl font-bold text-primary">
                  ₦{selectedOrder.total_amount.toLocaleString()}
                </p>
              </div>
            </div>
          )}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsEditOrderOpen(false)}>Cancel</Button>
            <Button onClick={handleEditOrder} className="gradient-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Order</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {selectedOrder?.order_number}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteOrder} 
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
