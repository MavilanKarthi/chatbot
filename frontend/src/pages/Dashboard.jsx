import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { ordersAPI } from '../services/api';
import { User, Mail, Lock, MapPin, Phone, History, Heart, Shield, Eye, LogIn } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user, login, register, updateProfile } = useContext(AuthContext);
  const { addToast } = useContext(CartContext);
  
  // Auth states
  const [isLoginTab, setIsLoginTab] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Profile states
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);

  // Orders states
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setAddress(user.address || '');
      setPhone(user.phone || '');
      
      const fetchHistory = async () => {
        setOrdersLoading(true);
        try {
          const list = await ordersAPI.getMyOrders();
          setOrders(list);
        } catch (e) {
          console.error(e);
        } finally {
          setOrdersLoading(false);
        }
      };
      fetchHistory();
    }
  }, [user]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    let result;
    if (isLoginTab) {
      result = await login(username, password);
    } else {
      result = await register(username, email, password);
    }
    setAuthLoading(false);
    
    if (result.success) {
      addToast(isLoginTab ? "Logged in successfully! 👋" : "Account registered successfully! Welcome!");
    } else {
      addToast(result.error, "error");
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    const result = await updateProfile(address, phone, user.avatar);
    setProfileLoading(false);
    
    if (result.success) {
      addToast("Profile details updated successfully! ✨");
    } else {
      addToast(result.error, "error");
    }
  };

  if (!user) {
    // Unauthenticated View: Tabbed login & register forms
    return (
      <div className="max-w-md mx-auto px-4 py-16 min-h-[calc(100vh-68px)] flex flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card rounded-3xl p-8 border border-white/5 shadow-2xl relative overflow-hidden text-left"
        >
          {/* Tab selector */}
          <div className="flex border-b border-white/5 mb-6 relative">
            <button
              onClick={() => setIsLoginTab(true)}
              className={`flex-1 pb-3 text-sm font-poppins font-bold text-center transition-colors cursor-pointer ${
                isLoginTab ? 'text-orange-500' : 'text-slate-500'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setIsLoginTab(false)}
              className={`flex-1 pb-3 text-sm font-poppins font-bold text-center transition-colors cursor-pointer ${
                !isLoginTab ? 'text-orange-500' : 'text-slate-500'
              }`}
            >
              Create Account
            </button>
            {/* Sliding tab line */}
            <motion.div
              layout
              className="absolute bottom-0 h-0.5 bg-orange-500 w-1/2"
              style={{ left: isLoginTab ? 0 : '50%' }}
            />
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Username</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 text-slate-500" size={14} />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. foodlover1"
                  className="w-full bg-white/5 border border-white/5 rounded-xl pl-10 pr-4 py-3 text-xs text-white focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>
            </div>

            {!isLoginTab && (
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 text-slate-500" size={14} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. user@domain.com"
                    className="w-full bg-white/5 border border-white/5 rounded-xl pl-10 pr-4 py-3 text-xs text-white focus:outline-none focus:border-orange-500 transition-colors"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 text-slate-500" size={14} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white/5 border border-white/5 rounded-xl pl-10 pr-4 py-3 text-xs text-white focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 bg-gradient-premium rounded-xl text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-md hover:shadow-orange-500/30 transition-all cursor-pointer disabled:opacity-50 mt-6"
            >
              <LogIn size={15} />
              <span>{authLoading ? 'Please Wait...' : isLoginTab ? 'Sign In' : 'Sign Up'}</span>
            </button>
          </form>

          {/* Dev credentials tips */}
          {isLoginTab && (
            <div className="mt-6 p-3 bg-slate-900 border border-white/5 rounded-xl text-[10px] text-slate-400 text-center leading-normal">
              💡 Guest Demo Login: <strong>demouser</strong> / <strong>password123</strong>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  // Authenticated View: Dashboard panels
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:px-8 min-h-[calc(100vh-68px)] text-left">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left Column: User Profile Info Card */}
        <div className="md:col-span-5 space-y-6">
          <div className="glass-card rounded-2xl p-6 border border-white/5 shadow-lg relative flex flex-col items-center text-center">
            <img
              src={user.avatar}
              alt={user.username}
              className="h-20 w-20 rounded-full border-2 border-orange-500 shadow-lg object-cover"
            />
            <h2 className="font-poppins font-bold text-white text-base mt-3">{user.username}</h2>
            <p className="text-slate-400 text-[11px]">{user.email}</p>
            <span className="mt-2.5 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] font-bold text-slate-400 uppercase tracking-widest">
              Premium Foodie
            </span>
          </div>

          <div className="glass-card rounded-2xl p-6 border border-white/5 shadow-lg space-y-4">
            <h3 className="font-poppins font-bold text-sm text-white flex items-center space-x-2">
              <Shield size={16} className="text-orange-500" />
              <span>Profile Settings</span>
            </h3>
            
            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Delivery Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 text-slate-500" size={14} />
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Provide a delivery address"
                    rows={2}
                    className="w-full bg-white/5 border border-white/5 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-orange-500 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Contact Phone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 text-slate-500" size={14} />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555-0199"
                    className="w-full bg-white/5 border border-white/5 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-orange-500 transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={profileLoading}
                className="w-full py-2.5 bg-gradient-premium rounded-xl text-white font-bold text-xs shadow-md hover:shadow-orange-500/20 transition-all cursor-pointer disabled:opacity-50"
              >
                {profileLoading ? 'Saving...' : 'Save Settings'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Orders History */}
        <div className="md:col-span-7 space-y-6">
          <div className="glass-card rounded-2xl p-6 border border-white/5 shadow-lg min-h-[400px] flex flex-col justify-between">
            <div>
              <h3 className="font-poppins font-bold text-sm text-white flex items-center space-x-2 mb-6">
                <History size={16} className="text-orange-500" />
                <span>Orders History</span>
              </h3>

              {ordersLoading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-16 bg-white/5 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-20">
                  <span className="text-4xl text-slate-700">🛵</span>
                  <p className="text-xs text-slate-400 mt-3 font-semibold">No order logs found</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-4 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between transition-all hover:bg-white/10"
                    >
                      <div className="text-left space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-poppins font-bold text-white">Order #{ord.id}</span>
                          <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase ${
                            ord.status === 'delivered'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
                          }`}>
                            {ord.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400">
                          {new Date(ord.created_at).toLocaleDateString()} • {ord.items.length} items
                        </p>
                      </div>

                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <span className="text-[10px] text-slate-500 uppercase block">Total</span>
                          <span className="text-xs font-poppins font-bold text-white">${ord.total_amount.toFixed(2)}</span>
                        </div>
                        <Link
                          to={`/tracking/${ord.id}`}
                          className="p-2 rounded-xl bg-orange-500/10 hover:bg-orange-500 text-orange-400 hover:text-white transition-colors"
                          title="Track Live Status"
                        >
                          <Eye size={14} />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
