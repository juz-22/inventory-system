import { Routes, Route } from "react-router-dom";

import AuthGate from "./components/AuthGate";
import MainLayout from "./layouts/MainLayout";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import ImportProducts from "./pages/ImportProducts";
import Orders from "./pages/Orders";
import Suppliers from "./pages/Suppliers";
import Activity from "./pages/Activity";
import Sales from "./pages/Sales";
import SalesHistory from "./pages/SalesHistory";
import Receipt from "./pages/Receipt";
import Analytics from "./pages/Analytics";

function App() {
  return (
    <AuthGate>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          {/* Dashboard */}
          <Route index element={<Dashboard />} />

          {/* Products */}
          <Route path="products" element={<Products />} />
          <Route path="import-products" element={<ImportProducts />} />

          {/* Sales */}
          <Route path="sales" element={<Sales />} />
          <Route path="sales-history" element={<SalesHistory />} />

          {/* Receipt */}
          <Route path="receipt/:receiptNumber" element={<Receipt />} />

          {/* Business */}
          <Route path="orders" element={<Orders />} />
          <Route path="suppliers" element={<Suppliers />} />

          {/* Activity */}
          <Route path="activity" element={<Activity />} />

          {/* Business Health / Analytics */}
          <Route path="analytics" element={<Analytics />} />
        </Route>
      </Routes>
    </AuthGate>
  );
}

export default App;
