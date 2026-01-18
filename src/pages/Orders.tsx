import { useState } from "react";
import { laundryOrders as initialOrders, laundryTypes, customers } from "@/data/mockData";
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
import { Plus, Search, Filter, Clock, CheckCircle2, Loader2, Package, Trash2, Edit2, MessageSquare, Eye, Send } from "lucide-react";
import { LaundryStatus, LaundryOrder, LaundryPriority } from "@/types/laundry";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const statusConfig: Record<LaundryStatus, { label: string; icon: React.ElementType; className: string }> = {
  pending: { label: 'Pending', icon: Clock, className: 'bg-warning/10 text-warning border-warning/20' },
  processing: { label: 'Processing', icon: Loader2, className: 'bg-info/10 text-info border-info/20' },
  ready: { label: 'Ready', icon: CheckCircle2, className: 'bg-success/10 text-success border-success/20' },
  claimed: { label: 'Claimed', icon: Package, className: 'bg-muted text-muted-foreground border-muted' },
};

const priorityMultiplier: Record<LaundryPriority, number> = {
  normal: 1,
  express: 1.5,
  rush: 2,
};

export default function Orders() {
  const [orders, setOrders] = useState<LaundryOrder[]>(initialOrders);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);
  const [isEditOrderOpen, setIsEditOrderOpen] = useState(false);
  const [isViewOrderOpen, setIsViewOrderOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<LaundryOrder | null>(null);
  
  // New order form state
  const [newOrder, setNewOrder] = useState({
    customerId: "",
    laundryTypeId: "",
    weight: "",
    priority: "normal" as LaundryPriority,
  });

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.id.includes(searchQuery);
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const calculateAmount = (laundryTypeId: string, weight: number, priority: LaundryPriority) => {
    const laundryType = laundryTypes.find(lt => lt.id === laundryTypeId);
    if (!laundryType) return 0;
    return laundryType.pricePerKg * weight * priorityMultiplier[priority];
  };

  const handleCreateOrder = () => {
    if (!newOrder.customerId || !newOrder.laundryTypeId || !newOrder.weight) {
      toast.error("Please fill all required fields");
      return;
    }

    const customer = customers.find(c => c.id === newOrder.customerId);
    const laundryType = laundryTypes.find(lt => lt.id === newOrder.laundryTypeId);
    
    if (!customer || !laundryType) return;

    const weight = parseFloat(newOrder.weight);
    const amount = calculateAmount(newOrder.laundryTypeId, weight, newOrder.priority);

    const order: LaundryOrder = {
      id: (orders.length + 1).toString(),
      customerId: customer.id,
      customerName: customer.name,
      customerPhone: customer.phone,
      laundryTypeId: laundryType.id,
      laundryTypeName: laundryType.name,
      weight,
      priority: newOrder.priority,
      status: 'pending',
      amount,
      createdAt: new Date(),
    };

    setOrders([order, ...orders]);
    setNewOrder({ customerId: "", laundryTypeId: "", weight: "", priority: "normal" });
    setIsNewOrderOpen(false);
    toast.success("Order created successfully!");
    
    // Simulate SMS notification
    if (customer.phone) {
      toast.info(`SMS sent to ${customer.phone}: New order #${order.id} received. Amount: ₦${amount.toLocaleString()}`);
    }
  };

  const handleUpdateStatus = (orderId: string, newStatus: LaundryStatus) => {
    setOrders(orders.map(order => {
      if (order.id === orderId) {
        const updatedOrder = { 
          ...order, 
          status: newStatus,
          ...(newStatus === 'claimed' && { claimedAt: new Date() })
        };
        
        // Send SMS notification based on status change
        if (order.customerPhone) {
          if (newStatus === 'processing') {
            toast.info(`SMS sent to ${order.customerPhone}: Your laundry #${orderId} is now being processed.`);
          } else if (newStatus === 'ready') {
            toast.info(`SMS sent to ${order.customerPhone}: Your laundry #${orderId} is ready for pickup!`);
          } else if (newStatus === 'claimed') {
            toast.info(`SMS sent to ${order.customerPhone}: Thank you! Order #${orderId} has been collected.`);
          }
        }
        
        return updatedOrder;
      }
      return order;
    }));
    toast.success(`Order status updated to ${newStatus}!`);
  };

  const handleEditOrder = () => {
    if (!selectedOrder) return;
    
    setOrders(orders.map(order => 
      order.id === selectedOrder.id ? selectedOrder : order
    ));
    setIsEditOrderOpen(false);
    setSelectedOrder(null);
    toast.success("Order updated successfully!");
  };

  const handleDeleteOrder = () => {
    if (!selectedOrder) return;
    setOrders(orders.filter(order => order.id !== selectedOrder.id));
    setIsDeleteDialogOpen(false);
    setSelectedOrder(null);
    toast.success("Order deleted successfully!");
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-NG', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  };

  const sendSMSReminder = (order: LaundryOrder) => {
    if (order.customerPhone) {
      toast.success(`SMS reminder sent to ${order.customerPhone} for order #${order.id}`);
    } else {
      toast.error("No phone number available for this customer");
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Orders</h1>
          <p className="text-muted-foreground mt-1">Manage laundry orders and track status</p>
        </div>
        <Dialog open={isNewOrderOpen} onOpenChange={setIsNewOrderOpen}>
          <DialogTrigger asChild>
            <Button className="gradient-primary shadow-lg shadow-primary/25">
              <Plus className="h-4 w-4 mr-2" />
              New Order
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create New Order</DialogTitle>
              <DialogDescription>
                Add a new laundry order for a customer.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="customer">Customer *</Label>
                <Select value={newOrder.customerId} onValueChange={(v) => setNewOrder({...newOrder, customerId: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name} - {customer.phone}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="type">Laundry Type *</Label>
                <Select value={newOrder.laundryTypeId} onValueChange={(v) => setNewOrder({...newOrder, laundryTypeId: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {laundryTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.name} - ₦{type.pricePerKg.toLocaleString()}/kg
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="weight">Weight (kg) *</Label>
                  <Input 
                    id="weight" 
                    type="number" 
                    placeholder="0.0" 
                    step="0.5"
                    value={newOrder.weight}
                    onChange={(e) => setNewOrder({...newOrder, weight: e.target.value})}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select value={newOrder.priority} onValueChange={(v: LaundryPriority) => setNewOrder({...newOrder, priority: v})}>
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
              {newOrder.laundryTypeId && newOrder.weight && (
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-sm text-muted-foreground">Estimated Amount:</p>
                  <p className="text-2xl font-bold text-primary">
                    ₦{calculateAmount(newOrder.laundryTypeId, parseFloat(newOrder.weight) || 0, newOrder.priority).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsNewOrderOpen(false)}>Cancel</Button>
              <Button onClick={handleCreateOrder} className="gradient-primary">
                Create Order
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by customer name or order ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filter by status" />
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

      {/* Orders List */}
      <div className="bg-card rounded-xl shadow-card border border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Order ID</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Customer</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground hidden md:table-cell">Service</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground hidden sm:table-cell">Weight</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Amount</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredOrders.map((order) => {
                const status = statusConfig[order.status];
                const StatusIcon = status.icon;

                return (
                  <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-4">
                      <span className="font-mono text-sm text-foreground">#{order.id.padStart(4, '0')}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-foreground">{order.customerName}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      <div>
                        <span className="text-sm text-foreground">{order.laundryTypeName}</span>
                        {order.priority !== 'normal' && (
                          <Badge variant="outline" className="ml-2 text-xs">
                            {order.priority}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 hidden sm:table-cell">
                      <span className="text-sm text-foreground">{order.weight} kg</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-foreground">₦{order.amount.toLocaleString()}</span>
                    </td>
                    <td className="py-3 px-4">
                      <Select 
                        value={order.status} 
                        onValueChange={(value: LaundryStatus) => handleUpdateStatus(order.id, value)}
                      >
                        <SelectTrigger className={cn("w-[130px] h-8 text-xs", status.className)}>
                          <div className="flex items-center gap-1">
                            <StatusIcon className={cn("h-3 w-3", order.status === 'processing' && "animate-spin")} />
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
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost"
                          className="text-muted-foreground hover:text-info"
                          onClick={() => sendSMSReminder(order)}
                        >
                          <MessageSquare className="h-4 w-4" />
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
                          <Edit2 className="h-4 w-4" />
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
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredOrders.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No orders found</p>
          </div>
        )}
      </div>

      {/* View Order Dialog */}
      <Dialog open={isViewOrderOpen} onOpenChange={setIsViewOrderOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>
              Order #{selectedOrder?.id.padStart(4, '0')}
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Customer</p>
                  <p className="font-medium">{selectedOrder.customerName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">{selectedOrder.customerPhone}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Service</p>
                  <p className="font-medium">{selectedOrder.laundryTypeName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Weight</p>
                  <p className="font-medium">{selectedOrder.weight} kg</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Priority</p>
                  <Badge variant="outline" className="capitalize">{selectedOrder.priority}</Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge variant="outline" className={statusConfig[selectedOrder.status].className}>
                    {statusConfig[selectedOrder.status].label}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Created</p>
                  <p className="font-medium">{formatDate(selectedOrder.createdAt)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Amount</p>
                  <p className="font-bold text-primary text-lg">₦{selectedOrder.amount.toLocaleString()}</p>
                </div>
              </div>
              {selectedOrder.claimedAt && (
                <div className="bg-success/10 rounded-lg p-3">
                  <p className="text-sm text-success">Claimed on {formatDate(selectedOrder.claimedAt)}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewOrderOpen(false)}>Close</Button>
            <Button onClick={() => selectedOrder && sendSMSReminder(selectedOrder)} className="gradient-primary">
              <Send className="h-4 w-4 mr-2" />
              Send SMS
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Order Dialog */}
      <Dialog open={isEditOrderOpen} onOpenChange={setIsEditOrderOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Order</DialogTitle>
            <DialogDescription>
              Update order #{selectedOrder?.id.padStart(4, '0')}
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Laundry Type</Label>
                <Select 
                  value={selectedOrder.laundryTypeId} 
                  onValueChange={(v) => {
                    const lt = laundryTypes.find(t => t.id === v);
                    if (lt) {
                      setSelectedOrder({
                        ...selectedOrder, 
                        laundryTypeId: v,
                        laundryTypeName: lt.name,
                        amount: calculateAmount(v, selectedOrder.weight, selectedOrder.priority)
                      });
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {laundryTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.name} - ₦{type.pricePerKg.toLocaleString()}/kg
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Weight (kg)</Label>
                  <Input 
                    type="number" 
                    step="0.5"
                    value={selectedOrder.weight}
                    onChange={(e) => {
                      const weight = parseFloat(e.target.value) || 0;
                      setSelectedOrder({
                        ...selectedOrder,
                        weight,
                        amount: calculateAmount(selectedOrder.laundryTypeId, weight, selectedOrder.priority)
                      });
                    }}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Priority</Label>
                  <Select 
                    value={selectedOrder.priority} 
                    onValueChange={(v: LaundryPriority) => {
                      setSelectedOrder({
                        ...selectedOrder,
                        priority: v,
                        amount: calculateAmount(selectedOrder.laundryTypeId, selectedOrder.weight, v)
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
                  ₦{selectedOrder.amount.toLocaleString()}
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOrderOpen(false)}>Cancel</Button>
            <Button onClick={handleEditOrder} className="gradient-primary">
              Save Changes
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
              Are you sure you want to delete order #{selectedOrder?.id.padStart(4, '0')}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteOrder} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
