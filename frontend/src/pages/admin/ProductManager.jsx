import React, { useState, useEffect } from 'react';
import api from '../../api';
import MainLayout from '../../components/Layout';
import { Button, Input, Card } from '../../components/UI';

const ProductManager = () => {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // State Form
  const [formData, setFormData] = useState({
    id: null,
    name: '',
    price: '',
    stock: '',
    supplier_id: ''
  });

  // 1. Load Data Awal
  const fetchData = async () => {
    try {
      const prodRes = await api.get('/products');
      const supRes = await api.get('/suppliers');
      setProducts(prodRes.data);
      setSuppliers(supRes.data);
    } catch (err) {
      console.error("Gagal load data", err);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // 2. Handle Modal
  const openModalAdd = () => {
    setFormData({ id: null, name: '', price: '', stock: '', supplier_id: suppliers[0]?.id || '' });
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const openModalEdit = (product) => {
    setFormData({
      id: product.id,
      name: product.name,
      price: product.price,
      stock: product.stock,
      // Fallback ke supplier pertama jika supplier_id null/undefined dari backend
      supplier_id: product.supplier_id || suppliers[0]?.id 
    });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  // 3. Handle Submit (Simpan / Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        supplier_id: parseInt(formData.supplier_id)
      };

      if (isEditing) {
        await api.put(`/products/${formData.id}`, payload);
        alert("Produk berhasil diupdate!");
      } else {
        await api.post('/products', payload);
        alert("Produk berhasil ditambahkan!");
      }

      setIsModalOpen(false);
      fetchData(); // Refresh tabel
    } catch (err) {
      alert("Gagal menyimpan: " + (err.response?.data?.detail || err.message));
    }
  };

  // 4. Handle Delete
  const handleDelete = async (id) => {
    if (window.confirm("Yakin ingin menghapus produk ini?")) {
      try {
        await api.delete(`/products/${id}`);
        fetchData();
      } catch (err) {
        alert("Gagal hapus: " + err.response?.data?.detail);
      }
    }
  };

  return (
    <MainLayout role="admin">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">📦 Manajemen Produk</h2>
          <p className="text-gray-500">Tambah, Edit, dan Hapus Barang</p>
        </div>
        <Button onClick={openModalAdd}>+ Tambah Produk</Button>
      </div>

      <Card className="overflow-hidden p-0">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Nama Produk</th>
              <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Harga</th>
              <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Stok</th>
              <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Supplier</th>
              <th className="px-6 py-4 font-semibold text-gray-600 text-sm text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900">{p.name}</td>
                <td className="px-6 py-4">Rp {p.price.toLocaleString()}</td>
                <td className={`px-6 py-4 ${p.stock < 10 ? 'text-red-600 font-bold' : 'text-gray-600'}`}>{p.stock}</td>
                <td className="px-6 py-4 text-gray-500">{p.supplier_name || '-'}</td>
                <td className="px-6 py-4 flex justify-center gap-2">
                  <Button variant="outline" className="px-3 py-1 text-sm" onClick={() => openModalEdit(p)}>Edit</Button>
                  {/* REVISI DI SINI: Warna tombol merah solid, teks putih */}
                  <Button 
                    variant="danger" 
                    className="px-3 py-1 text-sm bg-red-600 text-white hover:bg-red-700 border-none" 
                    onClick={() => handleDelete(p.id)}
                  >
                    Hapus
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* --- MODAL FORM --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold mb-4">{isEditing ? 'Edit Produk' : 'Tambah Produk Baru'}</h3>
            
            <form onSubmit={handleSubmit}>
              <Input 
                label="Nama Produk" 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})} 
                required 
              />
              
              <div className="flex gap-4">
                <Input 
                  label="Harga (Rp)" 
                  type="number" 
                  value={formData.price} 
                  onChange={e => setFormData({...formData, price: e.target.value})} 
                  required 
                />
                <Input 
                  label="Stok Awal" 
                  type="number" 
                  value={formData.stock} 
                  onChange={e => setFormData({...formData, stock: e.target.value})} 
                  required 
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                <select 
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.supplier_id}
                  onChange={e => setFormData({...formData, supplier_id: e.target.value})}
                  required
                >
                  <option value="">-- Pilih Supplier --</option>
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Batal</Button>
                <Button type="submit" variant="primary">{isEditing ? 'Simpan Perubahan' : 'Simpan Produk'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  );
};

export default ProductManager;