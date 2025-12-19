import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api';
import { Button, Input } from '../../components/UI';

const Register = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('kasir'); // Default role
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      // Sesuaikan payload dengan Backend Anda
      await api.post('/register', { username, password, role });
      alert("Registrasi Berhasil! Silakan Login.");
      navigate('/login');
    } catch (err) {
      setError('Gagal mendaftar. Username mungkin sudah dipakai.');
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">📝 Daftar Akun</h2>
          <p className="text-gray-500 text-sm">Buat akun pegawai baru</p>
        </div>
        
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm text-center border border-red-200">{error}</div>}
        
        <form onSubmit={handleRegister}>
          <Input label="Username" value={username} onChange={e => setUsername(e.target.value)} required />
          <Input label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select 
              value={role} 
              onChange={e => setRole(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="kasir">Kasir</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <Button type="submit" variant="primary" className="w-full mt-2">Daftar</Button>
        </form>

        <div className="mt-4 text-center text-sm">
          Sudah punya akun? <Link to="/login" className="text-blue-600 font-semibold hover:underline">Login disini</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;