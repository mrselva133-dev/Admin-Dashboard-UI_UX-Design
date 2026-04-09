import { createBrowserRouter, Navigate } from "react-router";
import { DashboardLayout } from "./components/DashboardLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Dashboard } from "./pages/Dashboard";
import { Orders } from "./pages/Orders";
import { Products } from "./pages/Products";
import { Categories } from "./pages/Categories";
import { Customers } from "./pages/Customers";
import { Reports } from "./pages/Reports";
import { Settings } from "./pages/Settings";
import { Login } from "./pages/Login";
import { Home } from "./pages/UserHome";
import { Cart } from "./pages/Cart";
import { Messages } from "./pages/Messages";
import { SuggestProducts } from "./pages/SuggestProducts";
import { Partners } from "./pages/Partners";

export const router = createBrowserRouter([
  { path: "/", Component: Login },
  { path: "/login", Component: Login },
  
  // Admin Routes (Protected)
  {
    path: "/admin",
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, Component: Dashboard },
      { path: "orders", Component: Orders },
      { path: "partners", Component: Partners },
      { path: "products", Component: Products },
      { path: "categories", Component: Categories },
      { path: "customers", Component: Customers },
      { path: "messages", Component: Messages },
      { path: "suggest-products", Component: SuggestProducts },
      { path: "reports", Component: Reports },
      { path: "settings", Component: Settings },
    ],
  },
]);