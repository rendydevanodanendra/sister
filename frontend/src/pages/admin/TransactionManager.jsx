import React, { useEffect, useState } from "react";
import api from "../../api";
import MainLayout from "../../components/Layout";
import { Card, Button } from "../../components/UI";

export default function TransactionManager() {
  const [transactions, setTransactions] = useState([]);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);

  // ================= FETCH LIST =================
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const res = await api.get("/transactions/");
      setTransactions(res.data);
    } catch {
      alert("Gagal memuat transaksi");
    } finally {
      setLoading(false);
    }
  };

  // ================= FETCH DETAIL =================
  const fetchDetail = async (id) => {
    try {
      const res = await api.get(`/transactions/${id}`);
      setDetail({
        ...res.data,
        items: res.data.items || [] // 🔑 normalisasi response
      });
    } catch {
      alert("Gagal memuat detail transaksi");
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  return (
    <MainLayout role="admin">
      <h2 className="text-2xl font-bold mb-4">📦 Manajemen Transaksi</h2>

      {/* ================= LIST TRANSAKSI ================= */}
      <Card className="p-0 mb-6 overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Invoice</th>
              <th className="p-3">Kasir</th>
              <th className="p-3">Total</th>
              <th className="p-3">Tanggal</th>
              <th className="p-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="p-4 text-center text-gray-500">
                  Loading...
                </td>
              </tr>
            ) : transactions.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-4 text-center text-gray-500">
                  Tidak ada transaksi
                </td>
              </tr>
            ) : (
              transactions.map((t) => (
                <tr key={t.id} className="border-t hover:bg-gray-50">
                  <td className="p-3">{t.id}</td>
                  <td className="p-3 font-mono">{t.invoice_no}</td>
                  <td className="p-3">{t.kasir ?? "-"}</td>
                  <td className="p-3 font-semibold">
                    Rp {Number(t.total_amount).toLocaleString("id-ID")}
                  </td>
                  <td className="p-3">
                    {new Date(t.trx_date).toLocaleDateString("id-ID")}
                  </td>
                  <td className="p-3 text-center">
                    <Button
                      variant="outline"
                      onClick={() => fetchDetail(t.id)}
                    >
                      Detail
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>

      {/* ================= DETAIL TRANSAKSI ================= */}
      {detail && (
        <Card>
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-lg font-bold">
                🧾 Invoice {detail.invoice_no}
              </h3>
              <p className="text-sm text-gray-500">
                Kasir: {detail.kasir ?? "-"}
              </p>
            </div>
            <Button variant="ghost" onClick={() => setDetail(null)}>
              Tutup
            </Button>
          </div>

          <table className="w-full text-left mb-4">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="p-2">Produk</th>
                <th className="p-2">Qty</th>
                <th className="p-2">Harga</th>
                <th className="p-2">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {detail.items.length === 0 && (
                <tr>
                  <td
                    colSpan="4"
                    className="p-4 text-center text-gray-500 italic"
                  >
                    Tidak ada item pada transaksi ini
                  </td>
                </tr>
              )}

              {detail.items.map((i, idx) => (
                <tr key={idx} className="border-t">
                  <td className="p-2">{i.product_name}</td>
                  <td className="p-2">{i.quantity}</td>
                  <td className="p-2">
                    Rp{" "}
                    {Number(i.price_at_transaction).toLocaleString("id-ID")}
                  </td>
                  <td className="p-2 font-semibold">
                    Rp{" "}
                    {(i.quantity * i.price_at_transaction).toLocaleString(
                      "id-ID"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="text-right text-lg font-bold">
            Total: Rp {Number(detail.total_amount).toLocaleString("id-ID")}
          </div>
        </Card>
      )}
    </MainLayout>
  );
}
