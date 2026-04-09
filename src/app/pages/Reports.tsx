import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
  PieChart,
  Pie,
  Cell,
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
import { TrendingUp, TrendingDown, IndianRupee, Package } from "lucide-react";

const COLORS = ["#00eaceed", "#8b5cf6", "#f59e0b", "#ef4444", "#10b981"];

export function Reports() {
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [avgOrderValue, setAvgOrderValue] = useState(0);
  const [productsSold, setProductsSold] = useState(0);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [ordersByStatus, setOrdersByStatus] = useState<any[]>([]);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, productsRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL}/api/orders`),
        fetch(`${import.meta.env.VITE_API_URL}/api/products?includeInactive=true`),
      ]);

      const orders = await ordersRes.json();
      const products = await productsRes.json();

      console.log("Orders:", orders);
      console.log("Products:", products);

      const revenue = orders.reduce((sum: number, o: any) => sum + (o.total || 0), 0);
      const avgValue = orders.length > 0 ? revenue / orders.length : 0;

      const totalQty = orders.reduce((sum: number, o: any) => {
        return sum + (o.products?.reduce((s: number, p: any) => s + (p.quantity || 1), 0) || 0);
      }, 0);

      setTotalRevenue(revenue);
      setAvgOrderValue(avgValue);
      setProductsSold(totalQty);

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

      const productRevenue: any = {};
      orders.forEach((order: any) => {
        (order.products || []).forEach((item: any) => {
          if (!productRevenue[item.name]) {
            productRevenue[item.name] = { name: item.name, revenue: 0, quantity: 0 };
          }
          productRevenue[item.name].revenue += (item.price || 0) * (item.quantity || 1);
          productRevenue[item.name].quantity += item.quantity || 1;
        });
      });
      const top5 = Object.values(productRevenue)
        .sort((a: any, b: any) => b.revenue - a.revenue)
        .slice(0, 5);
      setTopProducts(top5);

      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const currentMonth = new Date().getMonth();
      const last6Months: string[] = [];
      for (let i = 5; i >= 0; i--) {
        const monthIndex = (currentMonth - i + 12) % 12;
        last6Months.push(months[monthIndex]);
      }

      const monthlyChartData = last6Months.map(month => {
        const monthOrders = orders.filter((o: any) => {
          const orderDate = new Date(o.createdAt);
          const orderMonth = months[orderDate.getMonth()];
          return orderMonth === month;
        });
        return {
          month,
          revenue: monthOrders.reduce((sum: number, o: any) => sum + (o.total || 0), 0),
          orders: monthOrders.length,
          growth: 0,
        };
      });
      setMonthlyData(monthlyChartData);

      const lowStock = products.filter((p: any) => p.stock <= 10);
      setLowStockProducts(lowStock);

      setLoading(false);
    } catch (error) {
      console.error("Error fetching data:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold mb-1">Reports & Analytics</h1>
        <p className="text-sm text-gray-600">Business insights and performance metrics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Revenue
            </CardTitle>
            <IndianRupee className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="font-semibold text-2xl">₹{totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3" />
              From all orders
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Average Order Value
            </CardTitle>
            <IndianRupee className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="font-semibold text-2xl">₹{avgOrderValue.toLocaleString()}</div>
            <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3" />
              Per order
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Orders
            </CardTitle>
            <TrendingUp className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="font-semibold text-2xl">{ordersByStatus.reduce((s, o) => s + o.value, 0)}</div>
            <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3" />
              All time
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Products Sold
            </CardTitle>
            <Package className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="font-semibold text-2xl">{productsSold}</div>
            <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3" />
              Total units
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Revenue & Order Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Bar
                  yAxisId="left"
                  dataKey="revenue"
                  fill="#00eaceed"
                  name="Revenue (₹)"
                  radius={[8, 8, 0, 0]}
                />
                <Bar
                  yAxisId="right"
                  dataKey="orders"
                  fill="#8b5cf6"
                  name="Orders"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Monthly Growth Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
                <Line
                  type="monotone"
                  dataKey="growth"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: "#10b981", r: 4 }}
                  name="Growth Rate"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Order Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={ordersByStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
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

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Top 5 Products by Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rank</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topProducts.length > 0 ? (
                  topProducts.map((product: any, index: number) => (
                    <TableRow key={product.name || index}>
                      <TableCell>
                        <Badge
                          className={
                            index === 0
                              ? "bg-yellow-500 hover:bg-yellow-600"
                              : index === 1
                              ? "bg-gray-400 hover:bg-gray-500"
                              : index === 2
                              ? "bg-orange-600 hover:bg-orange-700"
                              : "bg-blue-500 hover:bg-blue-600"
                          }
                        >
                          #{index + 1}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>{product.quantity} units</TableCell>
                      <TableCell className="font-medium">
                        ₹{product.revenue.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))
              ) : (
                <TableRow key="no-products">
                  <TableCell colSpan={4} className="text-center text-gray-500">
                    No data yet
                  </TableCell>
                </TableRow>
              )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Stock Alert - Low Inventory</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product ID</TableHead>
                <TableHead>Product Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Current Stock</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lowStockProducts.length > 0 ? (
                lowStockProducts.map((product: any) => (
                  <TableRow key={product._id}>
                    <TableCell className="font-medium">{product._id?.slice(-8)}</TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{product.category || "N/A"}</Badge>
                    </TableCell>
                    <TableCell>{product.stock}</TableCell>
                    <TableCell>
                      {product.stock === 0 ? (
                        <Badge className="bg-red-500 hover:bg-red-600">
                          Out of Stock
                        </Badge>
                      ) : (
                        <Badge className="bg-yellow-500 hover:bg-yellow-600">
                          Low Stock
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow key="no-low-stock">
                  <TableCell colSpan={5} className="text-center text-gray-500">
                    All products well stocked
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}