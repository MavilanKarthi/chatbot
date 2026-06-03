import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, MessageSquare, Utensils, Star, Flame, Sparkles } from 'lucide-react';

export default function Landing() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const floatFoodImages = [
    {
      img: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=300&auto=format&fit=crop&q=60",
      x: "10%", y: "15%", rot: -12, delay: 0
    },
    {
      img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&auto=format&fit=crop&q=60",
      x: "75%", y: "20%", rot: 8, delay: 0.5
    },
    {
      img: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=300&auto=format&fit=crop&q=60",
      x: "65%", y: "65%", rot: -6, delay: 1
    },
    {
      img: "https://images.unsplash.com/photo-1534353436294-0dbd4bdac845?w=300&auto=format&fit=crop&q=60",
      x: "12%", y: "60%", rot: 15, delay: 1.5
    }
  ];

  return (
    <div className="relative min-h-[calc(100vh-68px)] flex flex-col items-center justify-center overflow-hidden py-16 px-4 md:px-8">
      {/* Dynamic Animated Background Gradients */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-orange-600/10 blur-[100px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] rounded-full bg-rose-600/10 blur-[120px] pointer-events-none animate-pulse-slow" />

      {/* Floating Animated Food Cards (Desktop-Only Showcase) */}
      <div className="hidden lg:block absolute inset-0 pointer-events-none select-none">
        {floatFoodImages.map((f, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: 0.65,
              scale: 1,
              y: [0, -15, 0],
              rotate: [f.rot, f.rot + 2, f.rot - 2, f.rot]
            }}
            transition={{
              opacity: { duration: 0.8 },
              scale: { duration: 0.8 },
              y: { repeat: Infinity, duration: 4 + idx, ease: "easeInOut" },
              rotate: { repeat: Infinity, duration: 6 + idx, ease: "easeInOut" }
            }}
            style={{ left: f.x, top: f.y }}
            className="absolute w-28 h-28 rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-orange-950/20"
          >
            <img src={f.img} alt="Floating food" className="w-full h-full object-cover" />
          </motion.div>
        ))}
      </div>

      {/* Hero Content Section */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-4xl text-center space-y-8 z-10"
      >
        <motion.div variants={itemVariants} className="flex justify-center">
          <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/5 border border-white/10 text-orange-400 flex items-center space-x-1.5 backdrop-blur-md shadow-sm">
            <Sparkles size={13} />
            <span>AI-Powered Dining Experience</span>
          </span>
        </motion.div>

        <motion.h1
          variants={itemVariants}
          className="text-4xl md:text-6xl font-poppins font-extrabold tracking-tight text-white leading-[1.1]"
        >
          Artisanal Bites. <br />
          Ordered with <span className="text-gradient">Conversational AI.</span>
        </motion.h1>

        <motion.p
          variants={itemVariants}
          className="text-slate-400 text-sm md:text-lg max-w-2xl mx-auto leading-relaxed"
        >
          Skip the endless scrolling menus. Talk directly to our smart AI Food Butler to customize recipe ingredients, select spice levels, and order gourmet meals in real-time.
        </motion.p>

        {/* CTA Actions */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
        >
          <Link
            to="/chat"
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-premium shadow-glow-orange hover:shadow-orange-500/40 text-white font-bold flex items-center justify-center space-x-2.5 transition-all text-sm tracking-wide cursor-pointer"
          >
            <MessageSquare size={16} />
            <span>Order with AI Butler</span>
            <ArrowRight size={16} />
          </Link>
          <Link
            to="/menu"
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 font-bold flex items-center justify-center space-x-2 transition-colors text-sm tracking-wide"
          >
            <Utensils size={16} />
            <span>Browse Gourmet Menu</span>
          </Link>
        </motion.div>

        {/* Dynamic Visual Trust Banner */}
        <motion.div
          variants={itemVariants}
          className="pt-12 grid grid-cols-2 md:grid-cols-3 gap-6 max-w-xl mx-auto border-t border-white/5 mt-8 text-center"
        >
          <div>
            <span className="block text-2xl font-poppins font-extrabold text-orange-500">25 Min</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mt-1 block">Average Delivery</span>
          </div>
          <div>
            <span className="block text-2xl font-poppins font-extrabold text-rose-500">4.9 Star</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mt-1 block">Customer Rating</span>
          </div>
          <div className="col-span-2 md:col-span-1">
            <span className="block text-2xl font-poppins font-extrabold text-orange-500">Zero Fee</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mt-1 block">Orders Above $30</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
