import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { Search, Eye, AlertTriangle, Trash2, UserCheck } from "lucide-react";
import { toast } from "sonner";

export function Orders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [partners, setPartners] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [assignPartnerOpen, setAssignPartnerOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchOrders();
    fetchPartners();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/orders`);
      const data = await res.json();
      if (data && Array.isArray(data)) {
        setOrders(data.map((o: any) => ({
          id: o._id,
          customerName: o.customerName,
          customerEmail: o.customerEmail || '',
          address: o.address || '',
          paymentType: o.paymentType || 'Cash',
          totalAmount: o.total || 0,
          status: o.status || 'Pending',
          createdAt: o.createdAt,
          items: o.products || [],
          assignedPartnerId: o.assignedPartnerId,
          partnerName: o.partnerName || null,
          partnerPhone: o.partnerPhone || null
        })));
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPartners = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/partners`);
      const data = await res.json();
      if (data && Array.isArray(data)) {
        setPartners(data.filter((p: any) => p.status === 'Active'));
      }
    } catch (err) {
      console.error('Failed to fetch partners:', err);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
    } catch {}
    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.id === orderId ? { ...order, status: newStatus as Order["status"] } : order
      )
    );
    toast.success(`Order ${orderId} status updated to ${newStatus}`);
  };

  const openAssignPartner = (orderId: string) => {
    setSelectedOrderId(orderId);
    setAssignPartnerOpen(true);
  };

  const handleAssignPartner = async (partnerId: string) => {
    if (!selectedOrderId || !partnerId) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/orders/${selectedOrderId}/assign-partner`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ partnerId })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Partner assigned successfully');
        setAssignPartnerOpen(false);
        setSelectedOrderId(null);
        fetchOrders();
      } else {
        toast.error(data.message || 'Failed to assign partner');
      }
    } catch (error) {
      toast.error('Failed to assign partner');
      setAssignPartnerOpen(false);
      setSelectedOrderId(null);
    }
  };

  const handleReassign = (orderId: string) => {
    setSelectedOrderId(orderId);
    setAssignPartnerOpen(true);
  };

  const getTodaysOrders = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return orders.filter((order) => {
      const orderDate = new Date(order.createdAt);
      orderDate.setHours(0, 0, 0, 0);
      return orderDate.getTime() === today.getTime();
    });
  };

  const getTotalOrders = () => orders.length;
  const todaysOrders = getTodaysOrders();
  const totalOrders = getTotalOrders();

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getOrderItemCount = (order: any) =>
    order.items.reduce((sum: number, item: any) => sum + (item.quantity || 1), 0);

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prevOrders) => prevOrders.filter((order) => order.id !== orderId));
    setSelectedOrder((prev) => (prev?.id === orderId ? null : prev));
    toast.success(`Order ${orderId} deleted`);
  };

  const addOrderNotification = (order: any) => {
    const notification = {
      id: order.id,
      message: `Order #${order.id} received from ${order.customerName}`,
      createdAt: new Date().toISOString(),
    };

    try {
      const stored = localStorage.getItem("orderNotifications");
      const existing = stored ? JSON.parse(stored) : [];
      const updated = [notification, ...existing];
      localStorage.setItem("orderNotifications", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    } catch (e) {
      console.error("Failed to save notification:", e);
    }
  };

  const handleViewDetails = (order: any) => {
    setSelectedOrder(order);
    setIsDetailsOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Delivered":
        return "bg-green-500 hover:bg-green-600";
      case "Confirmed":
        return "bg-blue-500 hover:bg-blue-600";
      case "Pending":
        return "bg-orange-500 hover:bg-orange-600";
      case "Cancelled":
        return "bg-red-500 hover:bg-red-600";
      case "Packing":
        return "bg-purple-500 hover:bg-purple-600";
      case "Order Pickup":
        return "bg-yellow-500 hover:bg-yellow-600";
      default:
        return "";
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="mb-1">Order Management</h1>
        <p className="text-gray-600">Manage and track all customer orders</p>
      </div>

      {/* Order Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Today's Orders
            </CardTitle>
            <AlertTriangle className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="font-semibold text-2xl">{todaysOrders.length}</div>
            <p className="text-xs text-gray-500 mt-1">Orders placed today</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Orders
            </CardTitle>
            <Eye className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="font-semibold text-2xl">{totalOrders}</div>
            <p className="text-xs text-gray-500 mt-1">All-time total</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by Order ID, Email, or Name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Confirmed">Confirmed</SelectItem>
                <SelectItem value="Packing">Packing</SelectItem>
                <SelectItem value="Order Pickup">Order Pickup</SelectItem>
                <SelectItem value="Delivered">Delivered</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Orders ({orders.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[100px]">Order ID</TableHead>
                  <TableHead className="min-w-[120px]">Customer</TableHead>
                  <TableHead className="min-w-[80px]">Payment</TableHead>
                  <TableHead className="min-w-[80px]">Amount</TableHead>
                  <TableHead className="min-w-[60px]">Items</TableHead>
                  <TableHead className="min-w-[100px]">Partner</TableHead>
                  <TableHead className="min-w-[100px]">Status</TableHead>
                  <TableHead className="min-w-[120px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                      No orders found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium text-xs">{order.id.slice(-8)}</TableCell>
                      <TableCell>
                        <div className="min-w-0">
                          <div className="font-medium text-sm truncate">{order.customerName}</div>
                          <div className="text-xs text-gray-500 truncate">{order.customerEmail}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">{order.paymentType}</Badge>
                      </TableCell>
                      <TableCell className="font-medium text-sm">₹{order.totalAmount.toLocaleString()}</TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {getOrderItemCount(order)}
                      </TableCell>
                      <TableCell>
                        {order.assignedPartnerId ? (
                          <div className="flex items-center gap-2">
                            <Badge className="bg-blue-100 text-blue-700">
                              {order.partnerName || partners.find(p => p._id === order.assignedPartnerId)?.name || 'Assigned'}
                            </Badge>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="h-6 text-xs"
                              onClick={() => handleReassign(order.id)}
                            >
                              Reassign
                            </Button>
                          </div>
                        ) : (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => openAssignPartner(order.id)}
                          >
                            Assign
                          </Button>
                        )}
                      </TableCell>
                      <TableCell>
                        <Select
                          value={order.status}
                          onValueChange={(value) =>
                            handleStatusChange(order.id, value as Order["status"])
                          }
                        >
                          <SelectTrigger className="w-[120px] h-8">
                            <Badge className={`text-xs ${getStatusColor(order.status)}`}>
                              {order.status}
                            </Badge>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Pending">Pending</SelectItem>
                            <SelectItem value="Confirmed">Confirmed</SelectItem>
                            <SelectItem value="Packing">Packing</SelectItem>
                            <SelectItem value="Order Pickup">Order Pickup</SelectItem>
                            <SelectItem value="Delivered">Delivered</SelectItem>
                            <SelectItem value="Cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-1"
                            onClick={() => handleViewDetails(order)}
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-1 text-red-600 hover:bg-red-50"
                            onClick={() => handleDeleteOrder(order.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Order Details Drawer */}
      <Sheet open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <SheetContent className="overflow-y-auto w-full sm:max-w-lg">
          <SheetHeader className="pb-2">
            <SheetTitle>Order Details</SheetTitle>
            <SheetDescription>
              Complete information about this order
            </SheetDescription>
          </SheetHeader>

          {selectedOrder && (
            <div className="mt-4 space-y-4">
              {/* Order Info */}
              <div>
                <h3 className="text-sm font-semibold mb-2">Order Information</h3>
                <div className="space-y-2 bg-gray-50 p-3 rounded-lg text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order ID:</span>
                    <span className="font-medium text-xs">{selectedOrder.id.slice(-8)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date:</span>
                    <span className="font-medium">{new Date(selectedOrder.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <Badge className={`text-xs ${getStatusColor(selectedOrder.status)}`}>
                      {selectedOrder.status}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment:</span>
                    <Badge variant="outline" className="text-xs">{selectedOrder.paymentType}</Badge>
                  </div>
                </div>
              </div>

              {/* Customer Info */}
              <div>
                <h3 className="text-sm font-semibold mb-2">Customer</h3>
                <div className="space-y-2 bg-gray-50 p-3 rounded-lg text-sm">
                  <div>
                    <span className="text-gray-600">Name:</span>
                    <div className="font-medium">{selectedOrder.customerName}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Email:</span>
                    <div className="font-medium text-xs truncate">{selectedOrder.customerEmail}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Address:</span>
                    <div className="font-medium text-xs">{selectedOrder.address || "N/A"}</div>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h3 className="text-sm font-semibold mb-2">Items ({selectedOrder.items.length})</h3>
                <div className="space-y-2">
                  {selectedOrder.items.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-start bg-gray-50 p-2 rounded-lg text-sm"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-sm truncate">{item.productName}</div>
                        <div className="text-xs text-gray-600">
                          {item.quantity} × ₹{item.price.toLocaleString()}
                        </div>
                      </div>
                      <div className="font-medium text-sm whitespace-nowrap ml-2">
                        ₹{(item.quantity * item.price).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Breakdown */}
              <div>
                <h3 className="text-sm font-semibold mb-2">Total</h3>
                <div className="space-y-2 bg-gray-50 p-3 rounded-lg text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-medium">₹{selectedOrder.totalAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Delivery:</span>
                    <span className="font-medium">Free</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between">
                    <span className="font-semibold">Total:</span>
                    <span className="font-semibold">₹{selectedOrder.totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Status Update */}
              <div>
                <h3 className="text-sm font-semibold mb-2">Update Status</h3>
                <Select
                  value={selectedOrder.status}
                  onValueChange={(value) => {
                    handleStatusChange(selectedOrder.id, value as Order["status"]);
                    const updatedOrder = { ...selectedOrder, status: value as Order["status"] };
                    setSelectedOrder(updatedOrder);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Confirmed">Confirmed</SelectItem>
                    <SelectItem value="Packing">Packing</SelectItem>
                    <SelectItem value="Order Pickup">Order Pickup</SelectItem>
                    <SelectItem value="Delivered">Delivered</SelectItem>
                    <SelectItem value="Cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <Dialog open={assignPartnerOpen} onOpenChange={setAssignPartnerOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Partner</DialogTitle>
            <DialogDescription>
              Select an active partner for this order
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-4 max-h-60 overflow-y-auto">
            {partners.length === 0 ? (
              <p className="text-center text-gray-500 py-4">No active partners available</p>
            ) : (
              partners.map(partner => (
                <button
                  key={partner._id}
                  onClick={() => handleAssignPartner(partner._id)}
                  className="w-full text-left p-3 rounded-lg border hover:bg-gray-50 transition"
                >
                  <div className="font-medium">{partner.name}</div>
                  <div className="text-sm text-gray-500">{partner.phone}</div>
                </button>
              ))
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignPartnerOpen(false)}>Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
