import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from "react-router-dom";
import { Button } from "./components/UI";

// Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import AdminDashboard from "./pages/admin/Dashboard";
import ProductManager from "./pages/admin/ProductManager";
import SupplierManager from "./pages/admin/SupplierManager";
import TransactionManager from "./pages/admin/TransactionManager";
import CashierDashboard from "./pages/kasir/Dashboard";

// Landing Page
const LandingPage = () => (
  <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-blue-600 to-indigo-900 text-white text-center px-4">
    <h1 className="text-5xl font-bold mb-4">🚀 Toko Modern</h1>
    <p className="text-xl text-blue-100 mb-8">
      Sistem Point of Sales & Manajemen Stok
    </p>
    <div className="flex gap-4">
      <Link to="/login">
        <Button className="bg-white text-blue-700 hover:bg-gray-100">
          Login Pegawai
        </Button>
      </Link>
      <Link to="/register">
        <Button variant="outline" className="border-white text-white hover:bg-white/10">
          Daftar Baru
        </Button>
      </Link>
    </div>
  </div>
);

// Protected Route
const ProtectedRoute = ({ children, allowedRole }) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) return <Navigate to="/login" replace />;
  if (role !== allowedRole) return <Navigate to="/" replace />;

  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ADMIN */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/products"
          element={
            <ProtectedRoute allowedRole="admin">
              <ProductManager />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/suppliers"
          element={
            <ProtectedRoute allowedRole="admin">
              <SupplierManager />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/transactions"
          element={
            <ProtectedRoute allowedRole="admin">
              <TransactionManager />
            </ProtectedRoute>
          }
        />

        {/* KASIR */}
        <Route
          path="/kasir"
          element={
            <ProtectedRoute allowedRole="kasir">
              <CashierDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
