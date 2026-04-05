import { createBrowserRouter } from "react-router";
import { DashboardLayout } from "./components/DashboardLayout";
import { Dashboard } from "./pages/Dashboard";
import { Orders } from "./pages/Orders";
import { Products } from "./pages/Products";
import { Categories } from "./pages/Categories";
import { Customers } from "./pages/Customers";
import { Reports } from "./pages/Reports";
import { Settings } from "./pages/Settings";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: DashboardLayout,
    children: [
      { index: true, Component: Dashboard },
      { path: "orders", Component: Orders },
      { path: "products", Component: Products },
      { path: "categories", Component: Categories },
      { path: "customers", Component: Customers },
      { path: "reports", Component: Reports },
      { path: "settings", Component: Settings },
    ],
  },
]);
