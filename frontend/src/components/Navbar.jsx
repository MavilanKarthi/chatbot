import React, { useContext, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { ThemeContext } from '../context/ThemeContext';
import { ShoppingCart, User as UserIcon, MessageSquare, LogOut, Sun, Moon, Menu, X, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { cartCount, setIsCartOpen, cartBounce } = useContext(CartContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Menu', path: '/menu' },
    { name: 'AI Assistant', path: '/chat', icon: <MessageSquare size={16} /> },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-40 w-full glass-panel border-b border-white/10 px-4 py-3 md:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center space-x-2">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="text-orange-500"
          >
            <Flame size={28} className="fill-orange-500" />
          </motion.div>
          <span className="font-poppins font-extrabold text-xl tracking-tight bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-transparent">
            ANTIGRAVITY BITES
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className={`font-medium flex items-center space-x-1 transition-colors duration-200 ${
                isActive(link.path)
                  ? 'text-orange-500'
                  : 'text-slate-300 hover:text-orange-400'
              }`}
            >
              {link.icon}
              <span>{link.name}</span>
            </Link>
          ))}
          {user && (
            <Link
              to="/dashboard"
              className={`font-medium flex items-center space-x-1 transition-colors duration-200 ${
                isActive('/dashboard')
                  ? 'text-orange-500'
                  : 'text-slate-300 hover:text-orange-400'
              }`}
            >
              <UserIcon size={16} />
              <span>Dashboard</span>
            </Link>
          )}
        </div>

        {/* Actions Section */}
        <div className="hidden md:flex items-center space-x-4">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-orange-400 transition-colors"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Cart Icon */}
          {user && (
            <motion.button
              onClick={() => setIsCartOpen(true)}
              animate={cartBounce ? { scale: [1, 1.2, 0.95, 1] } : {}}
              transition={{ duration: 0.3 }}
              className="relative p-2.5 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 hover:bg-orange-500 hover:text-white transition-all cursor-pointer"
            >
              <ShoppingCart size={20} />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white shadow-md shadow-rose-600/30"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          )}

          {/* Auth Button */}
          {user ? (
            <div className="flex items-center space-x-3">
              <Link to="/dashboard">
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="h-9 w-9 rounded-full ring-2 ring-orange-500/40 object-cover cursor-pointer hover:ring-orange-500 transition-all"
                />
              </Link>
              <button
                onClick={logout}
                className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <Link
              to="/dashboard"
              className="px-5 py-2 rounded-full bg-gradient-premium font-semibold text-white shadow-glow-orange hover:shadow-orange-500/45 transition-all text-sm"
            >
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center space-x-3">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full bg-slate-800 text-slate-300"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {user && (
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 rounded-full bg-slate-800 text-slate-300"
            >
              <ShoppingCart size={18} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-rose-600 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-300"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden mt-3 pt-3 border-t border-white/10 flex flex-col space-y-3"
          >
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2 px-3 rounded-lg font-medium flex items-center space-x-2 ${
                  isActive(link.path)
                    ? 'bg-orange-500/10 text-orange-500'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                {link.icon}
                <span>{link.name}</span>
              </Link>
            ))}
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`py-2 px-3 rounded-lg font-medium flex items-center space-x-2 ${
                    isActive('/dashboard')
                      ? 'bg-orange-500/10 text-orange-500'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <UserIcon size={16} />
                  <span>Dashboard</span>
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="py-2 px-3 rounded-lg font-medium flex items-center space-x-2 text-rose-500 hover:bg-rose-500/5 text-left w-full"
                >
                  <LogOut size={16} />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-gradient-premium font-semibold text-white text-sm"
              >
                Sign In
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
