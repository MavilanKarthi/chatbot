import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import Navbar from './components/Navbar';
import CartSidebar from './components/CartSidebar';
import Toasts from './components/Toasts';

import Landing from './pages/Landing';
import Menu from './pages/Menu';
import Chat from './pages/Chat';
import OrderTracking from './pages/OrderTracking';
import Dashboard from './pages/Dashboard';

export default function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <div className="relative min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-orange-500 selection:text-white">
              {/* Global Navigation Header */}
              <Navbar />

              {/* Page Route Router Mapping */}
              <main className="flex-1 w-full max-w-7xl mx-auto">
                <Routes>
                  <Route path="/" element={<Landing />} />
                  <Route path="/menu" element={<Menu />} />
                  <Route path="/chat" element={<Chat />} />
                  <Route path="/tracking/:id" element={<OrderTracking />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                </Routes>
              </main>

              {/* Side Panels and Notifications */}
              <CartSidebar />
              <Toasts />
            </div>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}
