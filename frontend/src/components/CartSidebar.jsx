import React, { useContext, useState } from 'react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { X, Trash2, Plus, Minus, CreditCard, Tag, Check, Bike } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ordersAPI } from '../services/api';

export default function CartSidebar() {
  const {
    cartItems,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartItem,
    removeCartItem,
    clearCart,
    addToast,
    refreshCart
  } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0); // in percent
  const [appliedCode, setAppliedCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [deliveryPhone, setDeliveryPhone] = useState(user?.phone || '');
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [placeLoading, setPlaceLoading] = useState(false);

  const navigate = useNavigate();

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (couponCode.toUpperCase() === 'NOMNOM20') {
      setAppliedDiscount(20);
      setAppliedCode('NOMNOM20');
      setCouponError('');
      addToast("20% Coupon Code Applied! 🎉");
    } else {
      setCouponError('Invalid coupon code');
    }
  };

  const deliveryFee = cartSubtotal > 30 ? 0 : 3.99;
  const discountAmount = (cartSubtotal * appliedDiscount) / 100;
  const finalTotal = cartSubtotal - discountAmount + deliveryFee;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!deliveryAddress.trim()) {
      addToast("Please specify a delivery address!", "error");
      return;
    }
    setPlaceLoading(true);
    try {
      const order = await ordersAPI.createOrder(deliveryAddress, deliveryPhone);
      addToast("Order created successfully! 🛵");
      setIsCheckingOut(false);
      setIsCartOpen(false);
      refreshCart();
      navigate(`/tracking/${order.id}`);
    } catch (err) {
      console.error(err);
      addToast("Failed to create order. Try again.", "error");
    } finally {
      setPlaceLoading(false);
    }
  };

  const formatCustomizations = (custStr) => {
    if (!custStr) return null;
    try {
      const cust = JSON.parse(custStr);
      const labels = [];
      if (cust.extra_cheese) labels.push("Extra Cheese");
      if (cust.spice_level) labels.push(`${cust.spice_level.replace('_', ' ').toUpperCase()} Spice`);
      if (cust.remove_ingredients && cust.remove_ingredients.length > 0) {
        labels.push(`No ${cust.remove_ingredients.join(', ')}`);
      }
      if (labels.length === 0) return null;
      return (
        <span className="text-[10px] text-orange-400 font-medium tracking-wide block mt-0.5">
          Custom: {labels.join(' | ')}
        </span>
      );
    } catch (e) {
      return null;
    }
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Dark Overlay Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setIsCartOpen(false);
              setIsCheckingOut(false);
            }}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm"
          />

          {/* Sidebar Drawer Container */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-slate-900 border-l border-white/10 shadow-2xl flex flex-col h-full overflow-hidden"
          >
            {/* Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-slate-900/80 backdrop-blur-md">
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-poppins font-bold text-white">Your Cart</h2>
                <span className="bg-orange-500/10 text-orange-400 text-xs px-2 py-0.5 rounded-full font-bold">
                  {cartItems.reduce((acc, item) => acc + item.quantity, 0)} items
                </span>
              </div>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  setIsCheckingOut(false);
                }}
                className="p-1.5 rounded-full hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content Switcher: Normal Cart or Checkout form */}
            {!isCheckingOut ? (
              <>
                {/* Cart Item List */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {cartItems.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 px-6">
                      <div className="text-slate-600 text-6xl">🍽️</div>
                      <h3 className="font-poppins font-bold text-white text-base">Your cart is empty</h3>
                      <p className="text-slate-400 text-xs max-w-xs">
                        Hungry? Explore our delicious menu items or order dynamically by talking directly to our AI Butler!
                      </p>
                      <button
                        onClick={() => setIsCartOpen(false)}
                        className="px-6 py-2 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20 text-xs font-semibold hover:bg-orange-500 hover:text-white transition-all"
                      >
                        Browse Menu
                      </button>
                    </div>
                  ) : (
                    cartItems.map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-start space-x-3 p-3 rounded-xl bg-white/5 border border-white/5"
                      >
                        <img
                          src={item.food_item.image_url}
                          alt={item.food_item.name}
                          className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-poppins font-bold text-xs text-white truncate">
                            {item.food_item.name}
                          </h4>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            ${item.food_item.price.toFixed(2)} each
                          </p>
                          {formatCustomizations(item.selected_customizations)}
                        </div>

                        {/* Controls */}
                        <div className="flex flex-col items-end justify-between h-full min-h-[64px]">
                          <button
                            onClick={() => removeCartItem(item.id)}
                            className="text-slate-500 hover:text-rose-500 transition-colors p-0.5"
                          >
                            <Trash2 size={14} />
                          </button>
                          <div className="flex items-center bg-slate-800 rounded-lg p-1 space-x-2">
                            <button
                              onClick={() => updateCartItem(item.id, item.quantity - 1, item.selected_customizations ? JSON.parse(item.selected_customizations) : null)}
                              className="text-slate-400 hover:text-white p-0.5"
                            >
                              <Minus size={11} />
                            </button>
                            <span className="text-[11px] font-bold text-white min-w-[12px] text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCartItem(item.id, item.quantity + 1, item.selected_customizations ? JSON.parse(item.selected_customizations) : null)}
                              className="text-slate-400 hover:text-white p-0.5"
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>

                {/* Footer Section */}
                {cartItems.length > 0 && (
                  <div className="p-5 border-t border-white/10 bg-slate-900/90 space-y-4">
                    {/* Promo Code Form */}
                    <form onSubmit={handleApplyCoupon} className="flex space-x-2">
                      <div className="relative flex-1">
                        <Tag className="absolute left-3 top-2.5 text-slate-500" size={14} />
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          placeholder="Promo Code (NOMNOM20)"
                          className="w-full bg-slate-800 text-xs rounded-xl pl-9 pr-3 py-2.5 border border-white/5 focus:border-orange-500 focus:outline-none text-white uppercase placeholder:normal-case"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl border border-white/5 transition-colors"
                      >
                        Apply
                      </button>
                    </form>

                    {couponError && (
                      <p className="text-[10px] text-rose-500">{couponError}</p>
                    )}
                    {appliedCode && (
                      <div className="flex items-center space-x-1.5 text-[10px] text-emerald-500 font-medium">
                        <Check size={12} />
                        <span>Code <strong>{appliedCode}</strong> applied ({appliedDiscount}% Off)</span>
                      </div>
                    )}

                    {/* Summary Calculations */}
                    <div className="space-y-2 text-xs text-slate-400">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span className="text-white">${cartSubtotal.toFixed(2)}</span>
                      </div>
                      {appliedDiscount > 0 && (
                        <div className="flex justify-between text-emerald-400 font-medium">
                          <span>Discount ({appliedDiscount}%)</span>
                          <span>-${discountAmount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center">
                        <span className="flex items-center space-x-1">
                          <Bike size={13} />
                          <span>Delivery Fee</span>
                        </span>
                        {deliveryFee === 0 ? (
                          <span className="text-emerald-400 font-bold">FREE</span>
                        ) : (
                          <span className="text-white">${deliveryFee.toFixed(2)}</span>
                        )}
                      </div>
                      {deliveryFee > 0 && (
                        <p className="text-[9px] text-slate-500 text-right">Add ${(30 - cartSubtotal).toFixed(2)} more for FREE Delivery</p>
                      )}
                      <div className="border-t border-white/5 pt-2.5 flex justify-between font-poppins font-bold text-sm text-white">
                        <span>Total</span>
                        <span className="text-orange-500 font-extrabold">${finalTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Action Button */}
                    <button
                      onClick={() => setIsCheckingOut(true)}
                      className="w-full py-3 rounded-xl bg-gradient-premium hover:shadow-orange-500/30 shadow-md font-bold text-white text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer"
                    >
                      <CreditCard size={15} />
                      <span>Proceed to Checkout</span>
                    </button>
                  </div>
                )}
              </>
            ) : (
              /* Checkout Form View */
              <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col justify-between p-5">
                <div className="space-y-4">
                  <h3 className="font-poppins font-bold text-sm text-white">Delivery Details</h3>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Delivery Address</label>
                    <textarea
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="e.g. 123 Neon Avenue, Cyber District"
                      rows={3}
                      className="w-full bg-slate-800 text-xs rounded-xl p-3 border border-white/5 focus:border-orange-500 focus:outline-none text-white placeholder:text-slate-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Contact Phone</label>
                    <input
                      type="tel"
                      required
                      value={deliveryPhone}
                      onChange={(e) => setDeliveryPhone(e.target.value)}
                      placeholder="e.g. +1 555-0199"
                      className="w-full bg-slate-800 text-xs rounded-xl p-3 border border-white/5 focus:border-orange-500 focus:outline-none text-white placeholder:text-slate-500"
                    />
                  </div>

                  {/* Summary review */}
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Order Subtotal:</span>
                      <span className="text-white">${cartSubtotal.toFixed(2)}</span>
                    </div>
                    {appliedDiscount > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Discount Coupon:</span>
                        <span>-${discountAmount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-slate-400">Delivery Charge:</span>
                      <span className="text-white">${deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}</span>
                    </div>
                    <div className="border-t border-white/5 pt-2 flex justify-between font-bold text-white">
                      <span>Total Amount:</span>
                      <span className="text-orange-500 font-extrabold">${finalTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 border-t border-white/10 pt-4 bg-slate-900/50">
                  <button
                    type="submit"
                    disabled={placeLoading}
                    className="w-full py-3 bg-gradient-premium rounded-xl text-white text-xs font-bold shadow-md hover:shadow-orange-500/30 flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {placeLoading ? (
                      <span>Placing Order...</span>
                    ) : (
                      <>
                        <Bike size={15} />
                        <span>Place Order (${finalTotal.toFixed(2)})</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCheckingOut(false)}
                    className="w-full py-2.5 text-center text-xs text-slate-400 hover:text-white transition-colors"
                  >
                    Back to Cart
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
