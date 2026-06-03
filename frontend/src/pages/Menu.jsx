import React, { useState, useEffect } from 'react';
import { foodsAPI } from '../services/api';
import FoodCard from '../components/FoodCard';
import { Search, SlidersHorizontal, ArrowUpDown, Star, Compass } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Menu() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null); // ID or null
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [sortBy, setSortBy] = useState('rating'); // 'price_asc', 'price_desc', 'rating'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const cats = await foodsAPI.getCategories();
        setCategories(cats);
      } catch (err) {
        console.error("Failed to load categories:", err);
      }
    };
    fetchMetadata();
  }, []);

  useEffect(() => {
    const fetchFoods = async () => {
      setLoading(true);
      try {
        const params = {};
        if (selectedCategory) {
          params.category_id = selectedCategory;
        }
        if (searchTerm.trim() !== '') {
          params.search = searchTerm;
        }
        const data = await foodsAPI.getFoods(params);
        
        // Sort local array
        const sortedData = [...data].sort((a, b) => {
          if (sortBy === 'price_asc') return a.price - b.price;
          if (sortBy === 'price_desc') return b.price - a.price;
          return b.rating - a.rating;
        });

        setFoods(sortedData);
      } catch (err) {
        console.error("Failed to fetch food items:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFoods();
  }, [selectedCategory, searchTerm, sortBy]);

  // Autocomplete Logic
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setSuggestions([]);
      return;
    }
    const matched = foods
      .filter((f) => f.name.toLowerCase().includes(searchTerm.toLowerCase()))
      .slice(0, 4);
    setSuggestions(matched);
  }, [searchTerm, foods]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:px-8 min-h-[calc(100vh-68px)]">
      {/* Search and Filters Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-poppins font-bold text-white flex items-center space-x-2">
            <Compass className="text-orange-500" size={24} />
            <span>Gourmet Menu</span>
          </h1>
          <p className="text-slate-400 text-xs mt-1">Discover handcrafted recipe delights prepared by top chefs.</p>
        </div>

        <div className="w-full md:w-auto flex flex-col sm:flex-row items-center gap-3">
          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-3 text-slate-500" size={16} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search dishes (e.g. Dosa, Pizza)..."
              className="w-full bg-white/5 border border-white/5 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-orange-500 transition-colors placeholder:text-slate-500"
            />
            {/* Autocomplete Dropdown */}
            <AnimatePresence>
              {suggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute left-0 right-0 mt-2 bg-slate-900 border border-white/10 rounded-xl overflow-hidden z-30 shadow-xl"
                >
                  {suggestions.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        setSearchTerm(s.name);
                        setSuggestions([]);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-white/5 text-slate-200 text-xs border-b border-white/5 last:border-0 flex items-center justify-between"
                    >
                      <span className="font-medium">{s.name}</span>
                      <span className="text-[10px] text-orange-400 font-semibold">${s.price.toFixed(2)}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sort Selector */}
          <div className="relative w-full sm:w-auto">
            <div className="flex items-center space-x-2 bg-white/5 border border-white/5 rounded-xl px-3 py-2.5">
              <ArrowUpDown size={14} className="text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-xs text-slate-300 focus:outline-none font-medium cursor-pointer"
              >
                <option value="rating" className="bg-slate-900 text-white">Top Rated</option>
                <option value="price_asc" className="bg-slate-900 text-white">Price: Low to High</option>
                <option value="price_desc" className="bg-slate-900 text-white">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Category Chips Bar */}
      <div className="flex items-center space-x-3 overflow-x-auto pb-4 mb-8 no-scrollbar scroll-smooth">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`flex-shrink-0 px-5 py-2.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
            selectedCategory === null
              ? 'bg-gradient-premium border-transparent text-white shadow-glow-orange'
              : 'bg-white/5 border-white/5 text-slate-300 hover:border-orange-500/30'
          }`}
        >
          All Delicacies
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`flex-shrink-0 px-5 py-2.5 rounded-full text-xs font-semibold border transition-all flex items-center space-x-1.5 cursor-pointer ${
              selectedCategory === cat.id
                ? 'bg-gradient-premium border-transparent text-white shadow-glow-orange'
                : 'bg-white/5 border-white/5 text-slate-300 hover:border-orange-500/30'
            }`}
          >
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      {/* Food Cards Grid */}
      {loading ? (
        // Loading Skeleton State
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="bg-slate-900/40 border border-white/5 rounded-2xl p-4 space-y-4 animate-pulse">
              <div className="h-40 bg-slate-800 rounded-xl" />
              <div className="space-y-2">
                <div className="h-4 bg-slate-800 rounded w-2/3" />
                <div className="h-3 bg-slate-800 rounded w-full" />
                <div className="h-3 bg-slate-800 rounded w-5/6" />
              </div>
              <div className="flex justify-between items-center pt-2">
                <div className="h-4 bg-slate-800 rounded w-1/4" />
                <div className="h-7 bg-slate-800 rounded-lg w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : foods.length === 0 ? (
        // Empty State
        <div className="flex flex-col items-center justify-center text-center py-20">
          <span className="text-5xl">🔍</span>
          <h3 className="font-poppins font-bold text-lg text-white mt-4">No dishes found</h3>
          <p className="text-slate-400 text-xs max-w-sm mt-1">
            Try adjusting your spelling or explore other category selections.
          </p>
        </div>
      ) : (
        // Grid Display
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {foods.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </motion.div>
      )}
    </div>
  );
}
