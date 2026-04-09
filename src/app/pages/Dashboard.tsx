import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import {
  ShoppingCart,
  Package,
  AlertTriangle,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Badge } from "../components/ui/badge";

const COLORS = ["#00eaceed", "#8b5cf6", "#f59e0b", "#ef4444", "#10b981"];

export function Dashboard() {
  const [totalOrders, setTotalOrders] = useState(0);
  const [deliveredRevenue, setDeliveredRevenue] = useState(0);
  const [availableStock, setAvailableStock] = useState(0);
  const [outOfStock, setOutOfStock] = useState(0);
  const [lowStock, setLowStock] = useState(0);
  const [activeProducts, setActiveProducts] = useState(0);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState<any[]>([]);
  const [ordersByStatus, setOrdersByStatus] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, productsRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL}/api/orders`),
        fetch(`${import.meta.env.VITE_API_URL}/api/products`),
      ]);

      const orders = await ordersRes.json();
      const products = await productsRes.json();

      console.log("Orders:", orders);
      console.log("Products:", products);

      const totalOrdersCount = orders.length;
      const revenue = orders.reduce((sum: number, o: any) => sum + (o.total || 0), 0);
      const deliveredOrders = orders.filter((o: any) => o.status === "Delivered" || o.status === "delivered");
      const deliveredRevenueValue = deliveredOrders.reduce((sum: number, o: any) => sum + (o.total || 0), 0);

      const totalStock = products.reduce((sum: number, p: any) => sum + (p.stock || 0), 0);
      const outOfStockCount = products.filter((p: any) => p.stock === 0).length;
      const lowStockCount = products.filter((p: any) => p.stock > 0 && p.stock <= 10).length;
      const activeProductsCount = products.length;

      setTotalOrders(totalOrdersCount);
      setDeliveredRevenue(deliveredRevenueValue);
      setAvailableStock(totalStock);
      setOutOfStock(outOfStockCount);
      setLowStock(lowStockCount);
      setActiveProducts(activeProductsCount);
      setRecentOrders(orders.slice(0, 5));

      const statusCounts = orders.reduce((acc: any, o: any) => {
        const status = o.status || "Pending";
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {});
      const statusData = Object.entries(statusCounts).map(([name, value], index) => ({
        name,
        value,
        fill: COLORS[index % COLORS.length],
      }));
      setOrdersByStatus(statusData);

      const monthlyData = processMonthlyData(orders);
      setMonthlyRevenue(monthlyData);

      setLoading(false);
    } catch (error) {
      console.error("Error fetching data:", error);
      setLoading(false);
    }
  };

  const processMonthlyData = (orders: any[]) => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const currentMonth = new Date().getMonth();
    const last6Months = [];
    for (let i = 5; i >= 0; i--) {
      const monthIndex = (currentMonth - i + 12) % 12;
      last6Months.push(months[monthIndex]);
    }

    const monthlyRevenueData = last6Months.map(month => {
      const monthOrders = orders.filter((o: any) => {
        const orderDate = new Date(o.createdAt);
        const orderMonth = months[orderDate.getMonth()];
        return orderMonth === month;
      });
      return {
        month,
        revenue: monthOrders.reduce((sum: number, o: any) => sum + (o.total || 0), 0),
      };
    });

    return monthlyRevenueData;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <h1 className="text-lg md:text-2xl font-bold mb-1">Dashboard Overview</h1>
        <p className="text-xs md:text-sm text-gray-600">Welcome back! Here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 md:gap-4">
        <Card className="shadow-sm col-span-2 sm:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-1 md:pb-2">
            <CardTitle className="text-xs md:text-sm font-medium text-gray-600">
              Total Orders
            </CardTitle>
            <ShoppingCart className="w-3 h-3 md:w-4 md:h-4 text-gray-400" />
          </CardHeader>
          <CardContent className="pt-0 md:pt-1">
            <div className="text-xl md:text-2xl font-semibold">{totalOrders}</div>
            <p className="text-xs text-green-600 flex items-center gap-1 mt-0.5 md:mt-1">
              <TrendingUp className="w-3 h-3" />
              {totalOrders > 0 ? "Active" : "No orders"}
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm col-span-2 sm:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-1 md:pb-2">
            <CardTitle className="text-xs md:text-sm font-medium text-gray-600">
              Revenue
            </CardTitle>
            <TrendingUp className="w-3 h-3 md:w-4 md:h-4 text-gray-400" />
          </CardHeader>
          <CardContent className="pt-0 md:pt-1">
            <div className="text-xl md:text-2xl font-semibold">₹{deliveredRevenue.toLocaleString()}</div>
            <p className="text-xs text-green-600 flex items-center gap-1 mt-0.5 md:mt-1">
              <TrendingUp className="w-3 h-3" />
              From orders
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm col-span-2 sm:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-1 md:pb-2">
            <CardTitle className="text-xs md:text-sm font-medium text-gray-600">
              Stock
            </CardTitle>
            <Package className="w-3 h-3 md:w-4 md:h-4 text-gray-400" />
          </CardHeader>
          <CardContent className="pt-0 md:pt-1">
            <div className="text-xl md:text-2xl font-semibold">{availableStock}</div>
            <p className="text-xs text-green-600 mt-0.5 md:mt-1">Total units</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-1 md:pb-2">
            <CardTitle className="text-xs md:text-sm font-medium text-gray-600">
              Out
            </CardTitle>
            <AlertTriangle className="w-3 h-3 md:w-4 md:h-4 text-red-500" />
          </CardHeader>
          <CardContent className="pt-0 md:pt-1">
            <div className="text-xl md:text-2xl font-semibold text-red-600">{outOfStock}</div>
            <p className="text-xs text-red-600 mt-0.5 md:mt-1">Restock</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-1 md:pb-2">
            <CardTitle className="text-xs md:text-sm font-medium text-gray-600">
              Low
            </CardTitle>
            <AlertTriangle className="w-3 h-3 md:w-4 md:h-4 text-yellow-500" />
          </CardHeader>
          <CardContent className="pt-0 md:pt-1">
            <div className="text-xl md:text-2xl font-semibold text-yellow-600">{lowStock}</div>
            <p className="text-xs text-yellow-600 mt-0.5 md:mt-1">Running low</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm col-span-2 sm:col-span-3 lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-1 md:pb-2">
            <CardTitle className="text-xs md:text-sm font-medium text-gray-600">
              Products
            </CardTitle>
            <CheckCircle2 className="w-3 h-3 md:w-4 md:h-4 text-gray-400" />
          </CardHeader>
          <CardContent className="pt-0 md:pt-1">
            <div className="text-xl md:text-2xl font-semibold">{activeProducts}</div>
            <p className="text-xs text-gray-500 mt-0.5 md:mt-1">Selling</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base md:text-lg">Monthly Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#00eaceed"
                  strokeWidth={2}
                  dot={{ fill: "#00eaceed" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Orders by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={ordersByStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {ordersByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base md:text-lg">Active Products</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={activeProducts > 0 ? [{ name: "Products", value: activeProducts }] : []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow key="header">
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders.length > 0 ? (
                  recentOrders.map((order: any) => (
                    <TableRow key={order._id}>
                      <TableCell className="font-medium">{order._id?.slice(-8)}</TableCell>
                      <TableCell className="text-sm">{order.customerName || "N/A"}</TableCell>
                      <TableCell className="text-sm">₹{(order.total || 0).toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            order.status === "Delivered" || order.status === "delivered"
                              ? "default"
                              : order.status === "Processing" || order.status === "processing"
                              ? "default"
                              : order.status === "Pending" || order.status === "pending"
                              ? "secondary"
                              : "destructive"
                          }
                          className={
                            order.status === "Delivered" || order.status === "delivered"
                              ? "bg-green-500 hover:bg-green-600"
                              : order.status === "Processing" || order.status === "processing"
                              ? "bg-blue-500 hover:bg-blue-600"
                              : order.status === "Pending" || order.status === "pending"
                              ? "bg-yellow-500 hover:bg-yellow-600"
                              : ""
                          }
                        >
                          {order.status || "Pending"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow key="no-orders">
                    <TableCell colSpan={4} className="text-center text-gray-500">
                      No orders yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}