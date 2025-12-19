import { useEffect, useState } from "react";
import api from "../../api";
import MainLayout from "../../components/Layout";
import { Button, Input, Card } from "../../components/UI";

const SupplierManager = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    contact: ""
  });

  // =====================================
  // FETCH DATA
  // =====================================
  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const res = await api.get("/suppliers");
      setSuppliers(res.data);
    } catch (err) {
      console.error("Gagal load supplier:", err);
      alert("Gagal mengambil data supplier");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  // =====================================
  // MODAL HANDLER
  // =====================================
  const openAdd = () => {
    setForm({ name: "", contact: "" });
    setEditingId(null);
    setModalOpen(true);
  };

  const openEdit = (supplier) => {
    setForm({
      name: supplier.name,
      contact: supplier.contact || ""
    });
    setEditingId(supplier.id);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setForm({ name: "", contact: "" });
    setEditingId(null);
  };

  // =====================================
  // SUBMIT
  // =====================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      alert("Nama supplier wajib diisi");
      return;
    }

    try {
      if (editingId) {
        await api.put(`/suppliers/${editingId}`, form);
        alert("Supplier berhasil diperbarui");
      } else {
        await api.post("/suppliers", form);
        alert("Supplier berhasil ditambahkan");
      }

      closeModal();
      fetchSuppliers();
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan data supplier");
    }
  };

  // =====================================
  // DELETE
  // =====================================
  const handleDelete = async (id) => {
    if (!window.confirm("Yakin hapus supplier ini?")) return;

    try {
      await api.delete(`/suppliers/${id}`);
      fetchSuppliers();
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus supplier");
    }
  };

  return (
    <MainLayout role="admin">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">🚚 Manajemen Supplier</h1>
          <p className="text-gray-500 text-sm">
            Kelola data supplier pemasok barang
          </p>
        </div>
        <Button onClick={openAdd}>+ Tambah Supplier</Button>
      </div>

      <Card className="p-0 overflow-hidden">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold">
                Nama Supplier
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold">
                Kontak
              </th>
              <th className="px-4 py-3 text-center text-sm font-semibold">
                Aksi
              </th>
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan="3" className="text-center py-6">
                  Memuat data...
                </td>
              </tr>
            )}

            {!loading && suppliers.length === 0 && (
              <tr>
                <td colSpan="3" className="text-center py-6 text-gray-500">
                  Belum ada supplier
                </td>
              </tr>
            )}

            {!loading &&
              suppliers.map((s) => (
                <tr
                  key={s.id}
                  className="border-b hover:bg-gray-50 transition"
                >
                  <td className="px-4 py-3">{s.name}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {s.contact || "-"}
                  </td>
                  <td className="px-4 py-3 flex justify-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEdit(s)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDelete(s.id)}
                    >
                      Hapus
                    </Button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </Card>

      {/* ================= MODAL ================= */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold mb-4">
              {editingId ? "Edit Supplier" : "Tambah Supplier"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Nama Supplier"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                required
              />

              <Input
                label="Kontak (opsional)"
                value={form.contact}
                onChange={(e) =>
                  setForm({ ...form, contact: e.target.value })
                }
              />

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="ghost" onClick={closeModal}>
                  Batal
                </Button>
                <Button type="submit" variant="primary">
                  Simpan
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  );
};

export default SupplierManager;
