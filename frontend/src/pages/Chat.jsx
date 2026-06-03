import React, { useState, useEffect, useRef, useContext } from 'react';
import { chatbotAPI } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { Send, Mic, MicOff, Star, Sparkles, Smile, MessageSquare, Plus, Bike, ShoppingBag, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';

export default function Chat() {
  const { user, loading } = useContext(AuthContext);
  const { addToCart, addToast, refreshCart, setIsCartOpen } = useContext(CartContext);
  
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: `Hello there! I'm your AI Food Butler. 🌟\n\nI can help you browse today's menu, customize recipes (e.g. extra cheese, spicy), manage your cart, and place orders. What are you craving today?`,
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechTimer, setSpeechTimer] = useState(null);
  
  const chatEndRef = useRef(null);
  const navigate = useNavigate();

  const suggestionChips = [
    "🍔 Show popular burgers",
    "🍕 Add a Truffle Mushroom Pizza",
    "🌶️ Add Nashville chicken burger (extra spicy)",
    "🛒 View my cart subtotal",
    "🛵 Place my order now"
  ];

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend) => {
    if (!textToSend.trim()) return;
    
    if (!user) {
      addToast("Please sign in first to use the AI Butler!", "error");
      navigate('/dashboard');
      return;
    }

    // 1. Add User Message
    const userMsgId = Date.now();
    setMessages((prev) => [...prev, { id: userMsgId, sender: 'user', text: textToSend }]);
    setInputText('');
    setIsTyping(true);

    try {
      // 2. Call API
      const response = await chatbotAPI.sendMessage(textToSend);
      
      // Simulating a minor network latency for realistic premium chatbot feel
      setTimeout(async () => {
        setIsTyping(false);
        
        // Add Bot Message
        setMessages((prev) => [...prev, {
          id: Date.now(),
          sender: 'bot',
          text: response.reply,
          recommendedFoods: response.recommended_foods || []
        }]);

        // Process Bot Actions
        if (response.action) {
          console.log("Chatbot action received:", response.action, response.action_data);
          
          if (response.action === 'add_to_cart' || response.action === 'clear_cart' || response.action === 'remove_from_cart') {
            await refreshCart();
          }
          
          if (response.action === 'order_confirmed' && response.action_data?.order_id) {
            await refreshCart();
            // Automatically open order tracking after a short delay
            setTimeout(() => {
              navigate(`/tracking/${response.action_data.order_id}`);
            }, 3000);
          }
        }
      }, 700);

    } catch (error) {
      console.error(error);
      setIsTyping(false);
      const errMsg = error?.response?.status === 401
        ? "You are not signed in. Please go to the Dashboard and sign in first."
        : "Oops! I encountered a connection issue. Please make sure the backend is active.";
      setMessages((prev) => [...prev, {
        id: Date.now(),
        sender: 'bot',
        text: errMsg
      }]);
    }
  };

  // Mock voice search helper
  const handleToggleListening = () => {
    if (!isListening) {
      setIsListening(true);
      addToast("Listening for speech...", "info");
      
      // Simulate speech text writing after 3.5s
      const timer = setTimeout(() => {
        setIsListening(false);
        const speechPhrases = [
          "Add double pepperoni pizza and lava cake",
          "Recommend trending desserts",
          "Checkout my cart",
          "Add classic cheeseburger"
        ];
        const randomPhrase = speechPhrases[Math.floor(Math.random() * speechPhrases.length)];
        setInputText(randomPhrase);
        addToast("Speech captured!", "success");
      }, 3500);
      setSpeechTimer(timer);
    } else {
      setIsListening(false);
      if (speechTimer) clearTimeout(speechTimer);
    }
  };

  const handleMiniAdd = (foodItem) => {
    if (!user) {
      addToast("Please sign in first!", "error");
      navigate('/dashboard');
      return;
    }
    addToCart(foodItem.id, 1);
  };

  // --- AUTH GUARD: Show login prompt if not signed in ---
  if (!loading && !user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 min-h-[calc(100vh-68px)] flex flex-col items-center justify-center text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card rounded-3xl p-10 border border-white/5 shadow-2xl space-y-6"
        >
          <div className="h-16 w-16 mx-auto rounded-full bg-gradient-premium flex items-center justify-center text-white shadow-glow-orange">
            <Sparkles size={28} />
          </div>
          <h2 className="font-poppins font-extrabold text-xl text-white">Sign In to Chat</h2>
          <p className="text-slate-400 text-xs leading-relaxed max-w-xs mx-auto">
            The AI Food Butler needs to know who you are so it can manage your cart, customize recipes, and place orders for you.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center space-x-2 px-8 py-3 rounded-2xl bg-gradient-premium shadow-glow-orange hover:shadow-orange-500/40 text-white font-bold text-sm transition-all"
          >
            <LogIn size={16} />
            <span>Sign In / Create Account</span>
          </Link>
          <p className="text-slate-500 text-[10px]">
            Demo login: <strong className="text-slate-300">demouser</strong> / <strong className="text-slate-300">password123</strong>
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 md:px-8 h-[calc(100vh-68px)] flex flex-col justify-between overflow-hidden">
      {/* Bot Header Card */}
      <div className="glass-card rounded-2xl p-4 border border-white/5 flex items-center justify-between shadow-lg flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <span className="absolute -bottom-0.5 -right-0.5 block h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-slate-950" />
            <div className="h-10 w-10 rounded-full bg-gradient-premium flex items-center justify-center text-white font-bold">
              <Sparkles size={18} />
            </div>
          </div>
          <div className="text-left">
            <h2 className="font-poppins font-bold text-xs text-white">AI Dining Butler</h2>
            <p className="text-[10px] text-slate-400">Online & Ready to order</p>
          </div>
        </div>
        <button
          onClick={() => setIsCartOpen(true)}
          className="text-slate-400 hover:text-white flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-xl border border-white/5 transition-all text-xs font-semibold"
        >
          <ShoppingBag size={14} />
          <span>My Cart</span>
        </button>
      </div>

      {/* Chat Stream Bubble Area */}
      <div className="flex-1 overflow-y-auto my-4 pr-1 space-y-4 no-scrollbar">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-xs leading-relaxed text-left border ${
                msg.sender === 'user'
                  ? 'bg-gradient-premium border-transparent text-white rounded-br-none shadow-md shadow-orange-950/20'
                  : 'bg-white/5 border-white/5 text-slate-200 rounded-bl-none'
              }`}
            >
              {/* Message Text formatted with line breaks */}
              <p className="whitespace-pre-line font-medium leading-normal">{msg.text}</p>

              {/* Inline Food Recommendations */}
              {msg.recommendedFoods && msg.recommendedFoods.length > 0 && (
                <div className="mt-3.5 pt-3 border-t border-white/10 space-y-2">
                  <p className="text-[9px] uppercase tracking-wider font-bold text-orange-400 mb-2">Suggestions:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {msg.recommendedFoods.map((food) => (
                      <div
                        key={food.id}
                        className="bg-slate-900/60 rounded-xl p-2 flex items-center justify-between border border-white/5 hover:border-orange-500/20 transition-all"
                      >
                        <div className="flex items-center space-x-2 min-w-0">
                          <img
                            src={food.image_url}
                            alt={food.name}
                            className="w-10 h-10 object-cover rounded-lg flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <h4 className="font-bold text-[10px] text-white truncate">{food.name}</h4>
                            <span className="text-[9px] text-orange-400 font-extrabold">${food.price.toFixed(2)}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleMiniAdd(food)}
                          className="p-1 rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition-colors flex-shrink-0"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        <AnimatePresence>
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex justify-start"
            >
              <div className="bg-white/5 border border-white/5 rounded-2xl rounded-bl-none px-4 py-3 flex items-center space-x-1">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scroll anchor */}
        <div ref={chatEndRef} />
      </div>

      {/* Suggestion Chips Selector */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-3 flex-shrink-0 no-scrollbar select-none">
        {suggestionChips.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(chip.slice(2).trim())}
            className="flex-shrink-0 px-3.5 py-1.5 rounded-full border border-white/5 bg-slate-900/60 text-[10px] font-semibold text-slate-300 hover:border-orange-500 hover:text-white transition-colors cursor-pointer"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Chat Input Console Box */}
      <div className="flex-shrink-0 pt-2 border-t border-white/5 relative bg-slate-950/60 pb-3">
        {/* Voice Input Wave overlay */}
        <AnimatePresence>
          {isListening && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="absolute left-0 right-0 bottom-16 bg-slate-900 border border-orange-500/25 rounded-2xl p-4 flex items-center justify-between shadow-2xl z-20"
            >
              <div className="flex items-center space-x-3">
                <span className="h-2.5 w-2.5 bg-orange-500 rounded-full animate-ping" />
                <div className="flex items-center space-x-1 h-6">
                  {[...Array(6)].map((_, i) => (
                    <span
                      key={i}
                      className="wave-bar w-0.5 bg-orange-500 rounded-full"
                      style={{ animationDelay: `${i * 150}ms` }}
                    />
                  ))}
                </div>
                <span className="text-[10px] text-slate-300 font-bold tracking-wide">Listening to food commands...</span>
              </div>
              <button
                onClick={handleToggleListening}
                className="text-xs text-rose-500 hover:text-rose-400 font-bold cursor-pointer"
              >
                Cancel
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center space-x-2">
          {/* Voice Input Button */}
          <button
            onClick={handleToggleListening}
            className={`p-3 rounded-xl border transition-all flex-shrink-0 cursor-pointer ${
              isListening
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                : 'bg-white/5 border-white/5 text-slate-400 hover:border-orange-500/30 hover:text-orange-400'
            }`}
          >
            {isListening ? <MicOff size={16} /> : <Mic size={16} />}
          </button>

          {/* Text Input field */}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendMessage(inputText);
            }}
            placeholder="Type 'Add burger', 'Check subtotal' or ask FAQs..."
            className="flex-1 bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-orange-500 transition-colors placeholder:text-slate-500"
          />

          {/* Send Action */}
          <button
            onClick={() => handleSendMessage(inputText)}
            disabled={!inputText.trim()}
            className="p-3 bg-gradient-premium text-white rounded-xl shadow-glow-orange hover:shadow-orange-500/35 transition-all flex-shrink-0 cursor-pointer disabled:opacity-50 disabled:shadow-none"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
