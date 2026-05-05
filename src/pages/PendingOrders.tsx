import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ClipboardCheck, Check, X, Eye, Clock, Phone, Mail, User } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

interface PendingOrder {
  id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  items: any;
  total_items: number;
  total_amount: number;
  notes: string | null;
  status: string;
  created_at: string;
}

export default function PendingOrders() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const pendingIdParam = searchParams.get("pending");
  const [selectedOrder, setSelectedOrder] = useState<PendingOrder | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [statusFilter, setStatusFilter] = useState<"pending" | "all">(
    pendingIdParam ? "all" : "pending"
  );

  const { data: pendingOrders = [], isLoading } = useQuery({
    queryKey: ["pending-orders", statusFilter],
    queryFn: async () => {
      let query = supabase
        .from("pending_orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (statusFilter === "pending") {
        query = query.eq("status", "pending");
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as PendingOrder[];
    },
  });

  const approveMutation = useMutation({
    mutationFn: async (pendingId: string) => {
      const { data, error } = await supabase.rpc("approve_pending_order", {
        p_pending_id: pendingId,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      toast.success(`Order approved! Order number: ${data.order_number}`);
      queryClient.invalidateQueries({ queryKey: ["pending-orders"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      setIsViewOpen(false);
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to approve order");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ pendingId, reason }: { pendingId: string; reason: string }) => {
      const { error } = await supabase.rpc("reject_pending_order", {
        p_pending_id: pendingId,
        p_reason: reason || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Order rejected");
      queryClient.invalidateQueries({ queryKey: ["pending-orders"] });
      setIsRejectOpen(false);
      setIsViewOpen(false);
      setRejectionReason("");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to reject order");
    },
  });

  // Pre-filter list when arriving from a notification deep link
  const visibleOrders = pendingIdParam
    ? pendingOrders.filter((o) => o.id === pendingIdParam)
    : pendingOrders;

  // Auto-open the matching order's details once the data has loaded
  useEffect(() => {
    if (!pendingIdParam || isLoading) return;
    const match = pendingOrders.find((o) => o.id === pendingIdParam);
    if (match) {
      setSelectedOrder(match);
      setIsViewOpen(true);
    } else {
      toast.error("That pending order could not be found.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingIdParam, isLoading, pendingOrders.length]);

  const clearDeepLink = () => {
    if (pendingIdParam) {
      searchParams.delete("pending");
      setSearchParams(searchParams, { replace: true });
    }
  };

  const pendingCount = pendingOrders.filter((o) => o.status === "pending").length;

  const statusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="border-amber-500/50 text-amber-600 bg-amber-50 dark:bg-amber-950/30">Pending</Badge>;
      case "approved":
        return <Badge variant="outline" className="border-emerald-500/50 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30">Approved</Badge>;
      case "rejected":
        return <Badge variant="outline" className="border-red-500/50 text-red-600 bg-red-50 dark:bg-red-950/30">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const renderItems = (items: any) => {
    if (!Array.isArray(items)) return null;
    return items.map((item: any, i: number) => (
      <div key={i} className="flex justify-between text-sm">
        <span>{item.service_name} × {item.quantity}</span>
        <span className="font-medium">₦{Number(item.subtotal).toLocaleString()}</span>
      </div>
    ));
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        icon={ClipboardCheck}
        title="Pending Orders"
        description={`${pendingCount} order${pendingCount !== 1 ? "s" : ""} awaiting approval`}
        actions={
          <div className="flex gap-2 items-center">
            {pendingIdParam && (
              <Button variant="ghost" size="sm" onClick={clearDeepLink}>
                Clear filter
              </Button>
            )}
            <Button
              variant={statusFilter === "pending" ? "default" : "outline"}
              size="sm"
              onClick={() => {
                clearDeepLink();
                setStatusFilter("pending");
              }}
            >
              Pending Only
            </Button>
            <Button
              variant={statusFilter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => {
                clearDeepLink();
                setStatusFilter("all");
              }}
            >
              All
            </Button>
          </div>
        }
      />

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-card rounded-xl border border-border/50 p-4">
              <Skeleton className="h-6 w-48 mb-2" />
              <Skeleton className="h-4 w-32" />
            </div>
          ))}
        </div>
      ) : visibleOrders.length === 0 ? (
        <div className="bg-card rounded-xl border border-border/50 p-12 text-center">
          <ClipboardCheck className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-foreground">No pending orders</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {pendingIdParam
              ? "That order is no longer available."
              : statusFilter === "pending"
              ? "All orders have been reviewed!"
              : "No orders submitted yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleOrders.map((order) => (
            <div
              key={order.id}
              className="bg-card rounded-xl border border-border/50 p-4 sm:p-5 hover:shadow-soft transition-all duration-200"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-semibold text-foreground">{order.customer_name}</span>
                    {statusBadge(order.status)}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {order.customer_phone}
                    </span>
                    {order.customer_email && (
                      <span className="flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {order.customer_email}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-muted-foreground">
                      <Clock className="h-3 w-3 inline mr-1" />
                      {format(new Date(order.created_at), "MMM d, yyyy h:mm a")}
                    </span>
                    <span className="font-semibold text-primary">
                      ₦{Number(order.total_amount).toLocaleString()}
                    </span>
                    <span className="text-muted-foreground">{order.total_items} items</span>
                  </div>
                </div>

                <div className="flex gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedOrder(order);
                      setIsViewOpen(true);
                    }}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  {order.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        onClick={() => approveMutation.mutate(order.id)}
                        disabled={approveMutation.isPending}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          setSelectedOrder(order);
                          setIsRejectOpen(true);
                        }}
                      >
                        <X className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View Details Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>
              Submitted {selectedOrder && format(new Date(selectedOrder.created_at), "MMM d, yyyy h:mm a")}
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                <h4 className="font-medium text-sm text-muted-foreground">Customer</h4>
                <p className="font-semibold">{selectedOrder.customer_name}</p>
                <p className="text-sm text-muted-foreground">{selectedOrder.customer_phone}</p>
                {selectedOrder.customer_email && (
                  <p className="text-sm text-muted-foreground">{selectedOrder.customer_email}</p>
                )}
              </div>
              <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                <h4 className="font-medium text-sm text-muted-foreground">Items</h4>
                {renderItems(selectedOrder.items)}
                <div className="pt-2 border-t border-border/50 flex justify-between font-bold">
                  <span>Total ({selectedOrder.total_items} items)</span>
                  <span className="text-primary">₦{Number(selectedOrder.total_amount).toLocaleString()}</span>
                </div>
              </div>
              {selectedOrder.notes && (
                <div className="bg-muted/50 rounded-xl p-4 space-y-1">
                  <h4 className="font-medium text-sm text-muted-foreground">Notes</h4>
                  <p className="text-sm">{selectedOrder.notes}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            {selectedOrder?.status === "pending" && (
              <div className="flex gap-2 w-full">
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => {
                    setIsRejectOpen(true);
                  }}
                >
                  <X className="h-4 w-4 mr-1" />
                  Reject
                </Button>
                <Button
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                  onClick={() => selectedOrder && approveMutation.mutate(selectedOrder.id)}
                  disabled={approveMutation.isPending}
                >
                  <Check className="h-4 w-4 mr-1" />
                  Approve
                </Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Confirmation */}
      <AlertDialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject Order</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to reject this order from {selectedOrder?.customer_name}?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-2">
            <Label htmlFor="reason">Reason (optional)</Label>
            <Input
              id="reason"
              placeholder="Enter rejection reason..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="mt-1"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setRejectionReason("")}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() =>
                selectedOrder &&
                rejectMutation.mutate({
                  pendingId: selectedOrder.id,
                  reason: rejectionReason,
                })
              }
            >
              Reject Order
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
