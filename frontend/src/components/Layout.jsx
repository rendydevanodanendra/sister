import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from './UI';

const MainLayout = ({ children, role }) => {
  const navigate = useNavigate();
  
  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <span className="text-xl font-bold text-blue-600 flex items-center gap-2">
                🏪 <span className="hidden sm:block">Toko {role.toUpperCase()}</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 hidden sm:block">Halo, <b>{role}</b></span>
              <Button variant="ghost" onClick={handleLogout} className="text-red-500 hover:bg-red-50">
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
};

export default MainLayout;