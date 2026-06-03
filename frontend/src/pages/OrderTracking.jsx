import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ordersAPI } from '../services/api';
import { useSocket } from '../hooks/useSocket';
import { CartContext } from '../context/CartContext';
import { Check, ClipboardList, Flame, MapPin, Bike, CheckCircle2, ChevronRight, Play } from 'lucide-react';
import { motion } from 'framer-motion';

export default function OrderTracking() {
  const { id } = useParams();
  const { addToast } = useContext(CartContext);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  // Define steps
  const steps = [
    { key: 'confirmed', label: 'Order Confirmed', desc: 'Kitchen is checking your specifications.' },
    { key: 'preparing', label: 'Cooking Meal', desc: 'Chefs are crafting your premium dish.' },
    { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'Our courier is riding to your address.' },
    { key: 'delivered', label: 'Delivered', desc: 'Enjoy your warm gourmet food!' }
  ];

  const fetchOrderDetails = async () => {
    try {
      const data = await ordersAPI.getOrderDetails(id);
      setOrder(data);
    } catch (err) {
      console.error(err);
      addToast("Failed to load order tracking details", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [id]);

  // Hook up WebSocket
  useSocket((event) => {
    if (event.type === 'ORDER_STATUS_UPDATED' && Number(event.order_id) === Number(id)) {
      setOrder((prev) => (prev ? { ...prev, status: event.status } : null));
      addToast(`Order status updated to: ${event.status.toUpperCase()}!`);
    }
  });

  const getStepIndex = (statusStr) => {
    return steps.findIndex((step) => step.key === statusStr);
  };

  // Simulate Status Update Helper (Developer/Admin helper)
  const handleSimulateNextStage = async () => {
    if (!order) return;
    const currentIndex = getStepIndex(order.status);
    if (currentIndex < steps.length - 1) {
      const nextStatus = steps[currentIndex + 1].key;
      try {
        await ordersAPI.updateOrderStatus(order.id, nextStatus);
        // The state will be updated via WebSocket!
      } catch (err) {
        console.error(err);
        addToast("Failed to simulate status change", "error");
      }
    } else {
      addToast("Order is already delivered!");
    }
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-68px)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-6">
        <span className="text-5xl">🛑</span>
        <h3 className="font-poppins font-bold text-white text-lg mt-4">Order not found</h3>
        <p className="text-slate-400 text-xs mt-1">This order does not exist or you lack authorization to track it.</p>
        <Link to="/menu" className="mt-4 inline-block px-5 py-2.5 bg-slate-800 text-white rounded-xl text-xs font-semibold">
          Back to Menu
        </Link>
      </div>
    );
  }

  const activeIndex = getStepIndex(order.status);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:px-8 min-h-[calc(100vh-68px)] grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Timeline and Details Section */}
      <div className="lg:col-span-7 space-y-6">
        {/* Header Block */}
        <div className="glass-card rounded-2xl p-5 border border-white/5 shadow-lg flex items-center justify-between">
          <div className="text-left">
            <span className="text-[10px] text-orange-500 font-bold uppercase tracking-wider">Order Tracking</span>
            <h1 className="font-poppins font-extrabold text-lg text-white">Order #{order.id}</h1>
            <p className="text-[10px] text-slate-400 mt-0.5">Est. Delivery in {order.estimated_delivery_time} mins</p>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-500 uppercase font-semibold">Total Paid</span>
            <p className="font-poppins font-extrabold text-sm text-orange-500">${order.total_amount.toFixed(2)}</p>
          </div>
        </div>

        {/* Timeline Status Display */}
        <div className="glass-card rounded-2xl p-6 border border-white/5 shadow-lg space-y-6">
          <h2 className="font-poppins font-bold text-sm text-white text-left">Delivery Progress</h2>
          <div className="relative pl-6 border-l border-white/10 space-y-8">
            {steps.map((step, idx) => {
              const isFinished = idx <= activeIndex;
              const isCurrent = idx === activeIndex;

              return (
                <div key={step.key} className="relative text-left">
                  {/* Bullet Node */}
                  <span
                    className={`absolute -left-[31px] top-0 flex items-center justify-center h-[18px] w-[18px] rounded-full border transition-all duration-300 ${
                      isFinished
                        ? 'bg-orange-500 border-transparent text-white shadow-glow-orange'
                        : 'bg-slate-900 border-white/20 text-slate-500'
                    }`}
                  >
                    {isFinished ? <Check size={10} className="stroke-[3px]" /> : <span className="w-1 h-1 bg-slate-500 rounded-full" />}
                  </span>

                  <div>
                    <h4
                      className={`font-poppins font-bold text-xs transition-colors duration-300 ${
                        isCurrent ? 'text-orange-500' : isFinished ? 'text-white' : 'text-slate-500'
                      }`}
                    >
                      {step.label}
                    </h4>
                    <p className={`text-[10px] leading-relaxed mt-0.5 ${isFinished ? 'text-slate-400' : 'text-slate-600'}`}>
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Details items */}
        <div className="glass-card rounded-2xl p-6 border border-white/5 shadow-lg">
          <h3 className="font-poppins font-bold text-sm text-white text-left mb-4">Items Summary</h3>
          <div className="divide-y divide-white/5">
            {order.items.map((item) => (
              <div key={item.id} className="py-3 flex justify-between items-center text-xs">
                <div className="text-left">
                  <p className="font-bold text-slate-200">
                    {item.quantity}x {item.food_item.name}
                  </p>
                  {item.selected_customizations && (
                    <span className="text-[10px] text-orange-400 font-semibold block mt-0.5">
                      {Object.entries(JSON.parse(item.selected_customizations))
                        .map(([k, v]) => `${k.replace('_', ' ').toUpperCase()}: ${v}`)
                        .join(' | ')}
                    </span>
                  )}
                </div>
                <span className="font-semibold text-slate-300">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Map Placeholder and Simulation Panel Section */}
      <div className="lg:col-span-5 space-y-6">
        {/* Glow Map Placeholder */}
        <div className="glass-card rounded-2xl p-5 border border-white/5 shadow-lg h-[340px] flex flex-col relative overflow-hidden">
          <h3 className="font-poppins font-bold text-sm text-white text-left mb-2 z-10 flex items-center space-x-1.5">
            <MapPin size={15} className="text-orange-500" />
            <span>Courier Dispatch Map</span>
          </h3>
          <p className="text-[10px] text-slate-400 text-left z-10">Courier heading to: {order.delivery_address}</p>

          {/* Grid Background graphics */}
          <div className="absolute inset-0 z-0 bg-slate-950 opacity-90 flex flex-col justify-between p-8 pt-16">
            <svg className="w-full h-full stroke-orange-500/10 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" fill="none">
              <defs>
                <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
            
            {/* Courier Vector Line simulation */}
            <div className="absolute top-1/2 left-[15%] right-[15%] h-0.5 border-t-2 border-dashed border-orange-500/30" />
            
            {/* Rider moving icon */}
            <motion.div
              animate={{
                left: ['15%', '35%', '60%', '82%'][activeIndex] || '15%'
              }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              className="absolute top-[48.5%] -translate-y-1/2 -translate-x-1/2 z-10 bg-orange-500 p-2 rounded-full text-white shadow-lg shadow-orange-500/50"
            >
              <Bike size={16} />
            </motion.div>

            {/* Target home destination */}
            <div className="absolute top-[48.5%] right-[15%] -translate-y-1/2 z-10 bg-slate-900 border border-white/20 p-2 rounded-full text-slate-300">
              <MapPin size={16} />
            </div>
          </div>
        </div>

        {/* Live Simulator control panel */}
        <div className="glass-card rounded-2xl p-5 border border-white/5 bg-orange-600/5 shadow-lg border-orange-500/20 text-left space-y-4">
          <div>
            <h3 className="font-poppins font-bold text-sm text-white flex items-center space-x-1.5">
              <Play size={14} className="text-orange-500 fill-orange-500 animate-pulse" />
              <span>Real-Time Status Simulator</span>
            </h3>
            <p className="text-[10px] text-slate-400 mt-1 leading-normal">
              Click below to simulate the kitchen and courier updates. The server will update the SQLite database and instantly push events over WebSockets to this browser.
            </p>
          </div>

          <button
            onClick={handleSimulateNextStage}
            disabled={order.status === 'delivered'}
            className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-md shadow-orange-500/20 flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-40 disabled:hover:bg-orange-500 disabled:shadow-none"
          >
            <span>Simulate Next Stage</span>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
