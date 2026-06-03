import React, { useContext, useState } from 'react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { Star, Flame, Plus, Sparkles, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function FoodCard({ food }) {
  const { addToCart, addToast } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const [showCustoms, setShowCustoms] = useState(false);
  const [spice, setSpice] = useState('medium');
  const [extraCheese, setExtraCheese] = useState(false);
  const [selectedRemoves, setSelectedRemoves] = useState([]);
  const navigate = useNavigate();

  // Parse customizations allowed
  let custsAllowed = null;
  if (food.customizations_allowed) {
    try {
      custsAllowed = JSON.parse(food.customizations_allowed);
    } catch (e) {
      custsAllowed = null;
    }
  }

  const handleToggleRemove = (ing) => {
    if (selectedRemoves.includes(ing)) {
      setSelectedRemoves(selectedRemoves.filter((i) => i !== ing));
    } else {
      setSelectedRemoves([...selectedRemoves, ing]);
    }
  };

  const handleAddToCart = () => {
    if (!user) {
      addToast("Please login to start ordering!", "info");
      navigate('/dashboard');
      return;
    }

    if (custsAllowed && !showCustoms) {
      setShowCustoms(true);
      return;
    }

    const customizationPayload = {};
    if (custsAllowed) {
      if (custsAllowed.spice_level) {
        customizationPayload.spice_level = spice;
      }
      if (custsAllowed.extra_cheese) {
        customizationPayload.extra_cheese = extraCheese;
      }
      if (selectedRemoves.length > 0) {
        customizationPayload.remove_ingredients = selectedRemoves;
      }
    }

    addToCart(food.id, 1, Object.keys(customizationPayload).length > 0 ? customizationPayload : null);
    setShowCustoms(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3 }}
      className="glass-card rounded-2xl overflow-hidden flex flex-col h-full relative border border-white/5 shadow-lg group"
    >
      {/* Featured/Trending Tag */}
      {food.is_trending && (
        <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-wider uppercase bg-rose-600 text-white flex items-center space-x-1 shadow-md shadow-rose-600/30">
          <Flame size={10} className="fill-white" />
          <span>Chef Pick</span>
        </span>
      )}

      {/* Food Image */}
      <div className="relative h-44 overflow-hidden">
        <img
          src={food.image_url}
          alt={food.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-60" />
      </div>

      {/* Card Info */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] uppercase font-bold tracking-wider text-orange-400">
              {food.category_id === 1 ? 'Pizza' : food.category_id === 2 ? 'Burgers' : food.category_id === 3 ? 'South Indian' : food.category_id === 4 ? 'Chinese' : food.category_id === 5 ? 'Desserts' : 'Drinks'}
            </span>
            <div className="flex items-center space-x-1 text-yellow-500">
              <Star size={12} className="fill-yellow-500" />
              <span className="text-xs font-bold text-slate-200">{food.rating.toFixed(1)}</span>
              <span className="text-[10px] text-slate-500">({food.reviews_count})</span>
            </div>
          </div>
          <h3 className="font-poppins font-bold text-sm text-white group-hover:text-orange-400 transition-colors">
            {food.name}
          </h3>
          <p className="text-slate-400 text-[11px] leading-relaxed mt-1 line-clamp-2">
            {food.description}
          </p>
        </div>

        {/* Customization Slidover drawer inside the card */}
        <AnimatePresence>
          {showCustoms && custsAllowed && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-white/10 pt-3 mt-1 space-y-3 overflow-hidden bg-slate-900/60 p-2.5 rounded-xl text-left"
            >
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Customize Recipe</span>
                <button onClick={() => setShowCustoms(false)} className="text-[10px] text-slate-500 hover:text-white">Cancel</button>
              </div>

              {/* Spice Options */}
              {custsAllowed.spice_level && (
                <div className="space-y-1">
                  <span className="text-[9px] font-semibold text-slate-400">Spice Level:</span>
                  <div className="flex space-x-2">
                    {custsAllowed.spice_level.map((sp) => (
                      <button
                        key={sp}
                        onClick={() => setSpice(sp)}
                        className={`text-[9px] px-2 py-0.5 rounded font-bold capitalize ${
                          spice === sp ? 'bg-orange-500 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                      >
                        {sp.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Extra Cheese Checkbox */}
              {custsAllowed.extra_cheese && (
                <label className="flex items-center space-x-2 cursor-pointer py-1">
                  <input
                    type="checkbox"
                    checked={extraCheese}
                    onChange={(e) => setExtraCheese(e.target.checked)}
                    className="accent-orange-500 h-3 w-3"
                  />
                  <span className="text-[9px] font-semibold text-slate-400">Add Extra Cheese (+$1.50)</span>
                </label>
              )}

              {/* Removals */}
              {custsAllowed.remove_ingredients && (
                <div className="space-y-1">
                  <span className="text-[9px] font-semibold text-slate-400">Exclude Ingredients:</span>
                  <div className="flex flex-wrap gap-1">
                    {custsAllowed.remove_ingredients.map((ing) => (
                      <button
                        key={ing}
                        onClick={() => handleToggleRemove(ing)}
                        className={`text-[8px] px-1.5 py-0.5 rounded font-bold ${
                          selectedRemoves.includes(ing) ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        No {ing}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center justify-between pt-2 border-t border-white/5 mt-auto">
          <span className="font-poppins font-extrabold text-sm text-white">
            ${food.price.toFixed(2)}
          </span>
          <button
            onClick={handleAddToCart}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-orange-500/10 text-orange-400 border border-orange-500/20 text-xs font-semibold hover:bg-orange-500 hover:text-white transition-all cursor-pointer"
          >
            {showCustoms ? (
              <>
                <Check size={12} />
                <span>Confirm</span>
              </>
            ) : (
              <>
                <Plus size={12} />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
