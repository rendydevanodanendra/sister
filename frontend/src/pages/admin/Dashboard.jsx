import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";
import MainLayout from "../../components/Layout";
import { Button, Card } from "../../components/UI";

const AdminDashboard = () => {
  const [reports, setReports] = useState([]);
  const navigate = useNavigate();

  const fetchReports = async () => {
    try {
      const res = await api.get("/reports");
      setReports(res.data || []);
    } catch (err) {
      console.error("Gagal ambil data laporan");
    }
  };

  const refreshMV = async () => {
    try {
      await api.post("/refresh-mv");
      fetchReports();
      alert("Data laporan diperbarui!");
    } catch (err) {
      alert("Gagal refresh laporan");
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  return (
    <MainLayout role="admin">
      {/* ================= QUICK MENU ================= */}
      <div className="mb-8 grid grid-cols-1 md:grid-cols-4 gap-4">

        {/* PRODUK */}
        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 flex justify-between items-center shadow-sm hover:shadow-md transition">
          <div>
            <h3 className="font-bold text-lg text-blue-800">📦 Produk</h3>
            <p className="text-sm text-blue-600">Stok & Harga</p>
          </div>
          <Button onClick={() => navigate("/admin/products")}>Buka</Button>
        </div>

        {/* SUPPLIER */}
        <div className="bg-purple-50 p-6 rounded-xl border border-purple-100 flex justify-between items-center shadow-sm hover:shadow-md transition">
          <div>
            <h3 className="font-bold text-lg text-purple-800">🚚 Supplier</h3>
            <p className="text-sm text-purple-600">Data pemasok</p>
          </div>
          <Button
            onClick={() => navigate("/admin/suppliers")}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            Buka
          </Button>
        </div>

        {/* TRANSAKSI */}
        <div className="bg-orange-50 p-6 rounded-xl border border-orange-100 flex justify-between items-center shadow-sm hover:shadow-md transition">
          <div>
            <h3 className="font-bold text-lg text-orange-800">📦 Transaksi</h3>
            <p className="text-sm text-orange-600">Order & Penjualan</p>
          </div>
          <Button
            onClick={() => navigate("/admin/transactions")}
            className="bg-orange-600 hover:bg-orange-700 text-white"
          >
            Buka
          </Button>
        </div>

        {/* REFRESH */}
        <div className="bg-green-50 p-6 rounded-xl border border-green-100 flex justify-between items-center shadow-sm hover:shadow-md transition">
          <div>
            <h3 className="font-bold text-lg text-green-800">🔄 Refresh</h3>
            <p className="text-sm text-green-600">Update laporan</p>
          </div>
          <Button
            variant="outline"
            onClick={refreshMV}
            className="bg-white border-green-600 text-green-600 hover:bg-green-50"
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* ================= LAPORAN ================= */}
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-gray-800">
          📊 Laporan Penjualan
        </h2>
        <p className="text-gray-500">Rekap transaksi harian</p>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">
                  Tanggal
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">
                  Total Omset
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">
                  Transaksi
                </th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">
                  Update Terakhir
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reports.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    className="px-6 py-8 text-center text-gray-400"
                  >
                    Belum ada data laporan
                  </td>
                </tr>
              ) : (
                reports.map((r, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 font-medium">
                      {r.report_date}
                    </td>
                    <td className="px-6 py-4 text-green-600 font-bold">
                      Rp {Number(r.total_omset).toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {r.total_trx}
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-sm">
                      {r.last_updated}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </MainLayout>
  );
};

export default AdminDashboard;
