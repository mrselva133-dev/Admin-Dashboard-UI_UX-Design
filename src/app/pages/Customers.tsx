import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Users, Mail, Phone, Calendar, ShoppingBag, IndianRupee } from "lucide-react";

interface Customer {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  phone?: string;
  createdAt: string;
  joinedDate?: string;
}

export function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch customers (from User model)
    fetch(`${import.meta.env.VITE_API_URL}/api/customers`)
      .then(res => res.json())
      .then(data => {
        console.log('CUSTOMERS API RESPONSE:', data);
        if (data && Array.isArray(data) && data.length > 0) {
          const formattedCustomers = data.map((c: any) => ({
            _id: c._id,
            id: c._id,
            name: c.name || 'Unknown',
            email: c.email || '',
            phone: c.phone || 'N/A',
            createdAt: c.createdAt,
            joinedDate: c.createdAt
          }));
          setCustomers(formattedCustomers);
          console.log('FORMATTED CUSTOMERS:', formattedCustomers);
        } else {
          setCustomers([]);
          console.log('NO CUSTOMERS FOUND');
        }
      })
      .catch(err => {
        console.error('ERROR FETCHING CUSTOMERS:', err);
        setCustomers([]);
      })
      .finally(() => setLoading(false));

    // Fetch orders for analytics
    fetch(`${import.meta.env.VITE_API_URL}/api/orders`)
      .then(res => res.json())
      .then(data => {
        console.log('ORDERS API RESPONSE:', data);
        if (data && Array.isArray(data)) {
          setOrders(data);
        }
      })
      .catch(err => console.error('ERROR FETCHING ORDERS:', err));
  }, []);

  // Calculate customer stats
  const totalCustomers = customers.length;
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);

  // Get customer order count and spending
  const getCustomerStats = (customerEmail: string) => {
    const customerOrders = orders.filter(o => o.customerEmail === customerEmail);
    const spent = customerOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    return {
      orderCount: customerOrders.length,
      totalSpent: spent
    };
  };
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-lg sm:text-xl font-semibold mb-1">Customer Management</h1>
        <p className="text-sm text-gray-600">View and manage customer information</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Customers
            </CardTitle>
            <Users className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="font-semibold text-2xl">{totalCustomers}</div>
            <p className="text-xs text-green-600 mt-1">
              {loading ? 'Loading...' : `${totalCustomers} active users`}
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Orders
            </CardTitle>
            <ShoppingBag className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="font-semibold text-2xl">{totalOrders}</div>
            <p className="text-xs text-gray-500 mt-1">All time</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Revenue
            </CardTitle>
            <IndianRupee className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="font-semibold text-2xl">₹{totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-gray-500 mt-1">From all customers</p>
          </CardContent>
        </Card>
      </div>

      {/* Customers Table */}
      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle>All Customers ({totalCustomers})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-gray-500">Loading customers...</p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4 px-4 sm:overflow-visible sm:px-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[80px]">ID</TableHead>
                    <TableHead className="min-w-[120px]">Name</TableHead>
                    <TableHead className="min-w-[150px]">Contact</TableHead>
                    <TableHead className="min-w-[80px]">Orders</TableHead>
                    <TableHead className="min-w-[100px]">Total Spent</TableHead>
                    <TableHead className="min-w-[100px]">Joined</TableHead>
                    <TableHead className="min-w-[70px]">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        No customers found
                      </TableCell>
                    </TableRow>
                  ) : (
                    customers.map((customer) => {
                      const stats = getCustomerStats(customer.email);
                      return (
                        <TableRow key={customer._id || customer.id}>
                          <TableCell className="font-medium text-xs">{(customer._id || customer.id || '').slice(-6)}</TableCell>
                          <TableCell className="font-medium text-sm">{customer.name}</TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-xs">
                                <Mail className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                <span className="truncate max-w-[120px]">{customer.email}</span>
                              </div>
                              {customer.phone && customer.phone !== 'N/A' && (
                                <div className="flex items-center gap-2 text-xs text-gray-600">
                                  <Phone className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                  {customer.phone}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">{stats.orderCount}</Badge>
                          </TableCell>
                          <TableCell className="font-medium text-sm">
                            ₹{stats.totalSpent.toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 text-xs text-gray-600">
                              <Calendar className="w-3 h-3 text-gray-400 flex-shrink-0" />
                              {new Date(customer.createdAt || customer.joinedDate || '').toLocaleDateString()}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className="bg-green-500 hover:bg-green-600 text-xs">Active</Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
