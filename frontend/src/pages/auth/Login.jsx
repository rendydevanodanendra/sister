import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api';
import { Button, Input } from '../../components/UI';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      // Kirim JSON langsung
      const res = await api.post('/token', { username, password });
      
      // Simpan token & role
      localStorage.setItem('token', res.data.access_token);
      localStorage.setItem('role', res.data.role);

      // Redirect sesuai role
      navigate(res.data.role === 'admin' ? '/admin' : '/kasir');
    } catch (err) {
      setError('Username atau Password Salah!');
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">🔐 Login Sistem</h2>
          <p className="text-gray-500 text-sm">Masuk untuk melanjutkan</p>
        </div>
        
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm text-center border border-red-200">{error}</div>}
        
        <form onSubmit={handleLogin}>
          <Input label="Username" value={username} onChange={e => setUsername(e.target.value)} required />
          <Input label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          <Button type="submit" variant="primary" className="w-full mt-2">Masuk</Button>
        </form>

        <div className="mt-4 text-center text-sm">
          Belum punya akun? <Link to="/register" className="text-blue-600 font-semibold hover:underline">Daftar disini</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
