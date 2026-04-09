import { useState, useEffect } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  FolderTree,
  Users,
  FileText,
  Settings,
  Search,
  Bell,
  ChevronLeft,
  Menu,
  MessageSquare,
  Lightbulb,
} from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Badge } from "./ui/badge";

interface OrderNotification {
  id: string;
  message: string;
  createdAt: Date;
}

const navItems = [
  { path: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { path: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { path: "/admin/partners", label: "Partners", icon: Users },
  { path: "/admin/products", label: "Products", icon: Package },
  { path: "/admin/categories", label: "Categories", icon: FolderTree },
  { path: "/admin/customers", label: "Customers", icon: Users },
  { path: "/admin/messages", label: "Messages", icon: MessageSquare },
  { path: "/admin/suggest-products", label: "Suggestions", icon: Lightbulb },
  { path: "/admin/reports", label: "Reports", icon: FileText },
  { path: "/admin/settings", label: "Settings", icon: Settings },
];

export function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [orderNotifications, setOrderNotifications] = useState<OrderNotification[]>([]);

  // Listen for order notifications from localStorage
  useEffect(() => {
    const handleStorageChange = () => {
      const stored = localStorage.getItem("orderNotifications");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setOrderNotifications(parsed);
        } catch (e) {
          console.error("Failed to parse notifications:", e);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    handleStorageChange(); // Initial load

    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const clearNotifications = () => {
    setOrderNotifications([]);
    localStorage.removeItem("orderNotifications");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarCollapsed ? "w-16 md:w-20" : "w-56 md:w-64"
        } bg-white border-r border-gray-200 transition-all duration-300 flex flex-col fixed h-full z-30 md:relative ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#00eaceed" }}>
                <Package className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold text-lg">GroceryAdmin</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden md:flex"
          >
            <ChevronLeft
              className={`w-5 h-5 transition-transform ${
                sidebarCollapsed ? "rotate-180" : ""
              }`}
            />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                    style={isActive ? { background: "#00eaceed" } : {}}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {!sidebarCollapsed && (
                      <span className="font-medium">{item.label}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden md:ml-0 min-w-0">
        {/* Top Navbar */}
        <header className="h-14 md:h-16 bg-white border-b border-gray-200 flex items-center justify-between px-2 md:px-6 gap-2 flex-shrink-0">
          <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden flex-shrink-0 h-9 w-9"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 flex-shrink-0" />
              <Input
                placeholder="Search..."
                className="pl-9 bg-gray-50 border-gray-200 text-sm h-9"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
            {/* Notifications */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="w-5 h-5" />
                  {orderNotifications.length > 0 && (
                    <Badge
                      className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 text-xs"
                      style={{ background: "#ef4444" }}
                    >
                      {orderNotifications.length}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>Order Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {orderNotifications.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 text-sm">
                    No new notifications
                  </div>
                ) : (
                  <>
                    <div className="space-y-2 p-2 max-h-80 overflow-y-auto">
                      {orderNotifications.map((notif) => (
                        <div
                          key={notif.id}
                          className="p-3 rounded-lg bg-blue-50 border border-blue-200"
                        >
                          <p className="font-medium text-sm">New Order</p>
                          <p className="text-xs text-gray-600 mt-1">{notif.message}</p>
                        </div>
                      ))}
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={clearNotifications} className="text-center text-gray-600">
                      Clear All
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Profile */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback style={{ background: "#00eaceed" }} className="text-white">
                      AD
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden md:block font-medium">Admin</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Profile</DropdownMenuItem>
                <DropdownMenuItem>Settings</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-red-600" onClick={() => { localStorage.removeItem('role'); localStorage.removeItem('token'); navigate('/login'); }}>
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-2 sm:p-3 md:p-4 lg:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
