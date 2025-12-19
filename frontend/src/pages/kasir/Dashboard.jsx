import React, { useState, useEffect } from 'react';
import api from '../../api'; // Menggunakan instance axios yang sudah dikonfigurasi
import MainLayout from '../../components/Layout';
import { Button, Card } from '../../components/UI';

const CashierDashboard = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  // 1. Ambil data produk khusus untuk kasir (Katalog)
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      // Endpoint disesuaikan dengan prefix /kasir di backend
      const res = await api.get('/kasir/products');
      setProducts(res.data);
    } catch (err) {
      console.error("Gagal memuat produk:", err);
      alert("Gagal mengambil data produk terbaru.");
    }
  };

  // Fungsi menambah barang ke keranjang
  const addToCart = (p) => {
    const exist = cart.find(x => x.product_id === p.id);
    if (exist) {
      setCart(cart.map(x => x.product_id === p.id ? { ...exist, qty: exist.qty + 1 } : x));
    } else {
      setCart([...cart, { product_id: p.id, name: p.name, price: p.price, qty: 1 }]);
    }
  };

  // Fungsi menghapus barang dari keranjang
  const removeFromCart = (id) => setCart(cart.filter(x => x.product_id !== id));

  // 2. Fungsi Checkout ke endpoint /kasir/checkout
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    setLoading(true);
    try {
      // Mengirim data items ke router kasir
      const res = await api.post('/kasir/checkout', { items: cart });
      
      // Menampilkan invoice dari response backend
      alert(`✅ TRANSAKSI BERHASIL!\nNo. Invoice: ${res.data.invoice}\nTotal: Rp ${res.data.total_amount.toLocaleString()}`);
      
      // Reset keranjang dan refresh stok produk di katalog
      setCart([]);
      fetchProducts(); 
    } catch (err) {
      const errorMsg = err.response?.data?.detail || "Gagal melakukan transaksi";
      alert("❌ Error: " + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const grandTotal = cart.reduce((a, b) => a + (b.price * b.qty), 0);

  return (
    <MainLayout role="kasir">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* KOLOM KIRI: Katalog Produk */}
        <div className="lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">🛍️ Katalog Produk</h2>
            <Button onClick={fetchProducts} variant="ghost" className="text-sm">🔄 Refresh</Button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {products.map(p => (
              <Card key={p.id} className="flex flex-col justify-between hover:shadow-lg transition-shadow duration-200">
                <div>
                  <h3 className="font-bold text-lg text-gray-800">{p.name}</h3>
                  <p className="text-xl font-bold text-blue-600 mt-1">Rp {p.price.toLocaleString()}</p>
                  <p className={`text-sm font-medium mt-2 ${p.stock <= 0 ? 'text-red-500' : p.stock < 10 ? 'text-orange-500' : 'text-green-600'}`}>
                    Stok: {p.stock}
                  </p>
                </div>
                <Button 
                  onClick={() => addToCart(p)} 
                  disabled={p.stock <= 0} 
                  className="w-full mt-4" 
                  variant={p.stock > 0 ? "primary" : "ghost"}>
                  {p.stock > 0 ? "+ Keranjang" : "Habis"}
                </Button>
              </Card>
            ))}
          </div>
        </div>

        {/* KOLOM KANAN: Keranjang Belanja */}
        <div className="relative">
          <Card className="sticky top-24 border-blue-200 bg-white shadow-xl">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              🛒 Keranjang <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-600 rounded-full text-xs">{cart.length}</span>
            </h2>
            
            <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
              {cart.length === 0 ? (
                <p className="text-gray-400 text-center py-8 italic">Belum ada barang...</p>
              ) : (
                cart.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">{item.name}</p>
                      <p className="text-xs text-gray-500">{item.qty} x Rp {item.price.toLocaleString()}</p>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.product_id)} 
                      className="text-red-400 hover:text-red-600 font-bold transition-colors"
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="mt-6 pt-4 border-t border-gray-100">
                 <div className="flex justify-between font-bold mb-4 text-xl text-gray-900">
                    <span>Total</span>
                    <span>Rp {grandTotal.toLocaleString()}</span>
                 </div>
                 <Button 
                    onClick={handleCheckout} 
                    disabled={loading}
                    className={`w-full py-4 text-lg font-bold ${loading ? 'opacity-50' : 'bg-green-600 hover:bg-green-700'}`}
                 >
                    {loading ? "MEMPROSES..." : "BAYAR SEKARANG"}
                 </Button>
              </div>
            )}
          </Card>
        </div>

      </div>
    </MainLayout>
  );
};

export default CashierDashboard;