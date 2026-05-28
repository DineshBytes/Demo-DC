import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  Clock, 
  MapPin, 
  Phone, 
  Mail, 
  Check, 
  X, 
  Sparkles, 
  UtensilsCrossed, 
  ChefHat, 
  Info,
  ChevronRight,
  ArrowRight,
  Heart
} from 'lucide-react';
import { MENU_ITEMS } from './data';
import { MenuItem, MenuCategory, CartItem, OrderDetails } from './types';

// Custom DC Logo component
const DCLogo = ({ className = "w-10 h-10" }: { className?: string }) => (
  <div className={`${className} bg-brand-primary text-white font-extrabold flex items-center justify-center rounded-full text-sm select-none shadow-md border-2 border-white`}>
    DC
  </div>
);

export default function App() {
  // Navigation & filtering states
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Favorites storage to record likes
  const [likedDishes, setLikedDishes] = useState<string[]>([]);
  
  // Drawer & Checkout control
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [checkoutStep, setCheckoutStep] = useState<'idle' | 'form' | 'tracking'>('idle');
  
  // Custom Toppings / To chef customizer Modal state
  const [customizerItem, setCustomizerItem] = useState<MenuItem | null>(null);
  const [customizerSpicy, setCustomizerSpicy] = useState(false);
  const [customizerExtraRice, setCustomizerExtraRice] = useState(false);
  const [customizerNotes, setCustomizerNotes] = useState('');
  const [customizerQty, setCustomizerQty] = useState(1);
  
  // Live simulated Order state
  const [liveOrder, setLiveOrder] = useState<OrderDetails | null>(null);
  const [orderProgress, setOrderProgress] = useState(0); // 0 down to 4 level tracker
  const [orderTimer, setOrderTimer] = useState<NodeJS.Timeout | null>(null);

  // Quick text alerts (Toast notification system)
  const [toastText, setToastText] = useState<string | null>(null);

  const triggerToast = (text: string) => {
    setToastText(text);
    setTimeout(() => {
      setToastText(prev => prev === text ? null : prev);
    }, 2500);
  };

  // Filter items based on active category & real-time query match
  const filteredMenuItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      const matchCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  // Order Calculations
  const subtotal = useMemo(() => {
    return cart.reduce((accum, curr) => accum + (curr.item.price * curr.quantity), 0);
  }, [cart]);

  const hstTax = useMemo(() => subtotal * 0.13, [subtotal]); // Torontonian 13% tax
  const totalAmount = useMemo(() => subtotal + hstTax, [subtotal, hstTax]);

  // Handle direct cart quantity changes
  const updateCartQuantity = (cartId: string, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.id === cartId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  // Favorite toggle helper
  const toggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikedDishes(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
    if (!likedDishes.includes(id)) {
      triggerToast("Added to your short-term favorites!");
    }
  };

  // Open customizer popup
  const openCustomizer = (menuItem: MenuItem) => {
    setCustomizerItem(menuItem);
    setCustomizerSpicy(menuItem.spicy || false);
    setCustomizerExtraRice(false);
    setCustomizerNotes('');
    setCustomizerQty(1);
  };

  // Confirm adding customizer option to shopping cart
  const commitToCart = () => {
    if (!customizerItem) return;
    
    // build distinct ID if notes or details make it unique
    const uniqueCartId = `${customizerItem.id}-${customizerSpicy ? 'spicy' : 'regular'}-${customizerExtraRice ? 'extrarice' : 'none'}-${customizerNotes.trim().substring(0, 8)}`;
    
    // Check if duplicate item configuration is in cart
    setCart(prev => {
      const existsIndex = prev.findIndex(c => c.id === uniqueCartId);
      if (existsIndex > -1) {
        const updated = [...prev];
        updated[existsIndex].quantity += customizerQty;
        return updated;
      }
      
      let modifierSummary = '';
      if (customizerSpicy) modifierSummary += '🌶️ Spicy. ';
      if (customizerExtraRice) modifierSummary += '+ Extra Garlic Rice (+₹2). ';
      if (customizerNotes) modifierSummary += `"${customizerNotes}"`;

      // Adjust price for additional side choices
      const adjustedPrice = customizerExtraRice ? customizerItem.price + 2.00 : customizerItem.price;
      const modifiedItemInfo = { ...customizerItem, price: adjustedPrice };

      return [...prev, {
        id: uniqueCartId,
        item: modifiedItemInfo,
        quantity: customizerQty,
        notes: modifierSummary.trim()
      }];
    });

    triggerToast(`Added ${customizerQty}x ${customizerItem.name} to order!`);
    setCustomizerItem(null);
  };

  // Cart quick direct button click (bypassing customizer with default simple values)
  const quickAddToCart = (menuItem: MenuItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const cartId = `${menuItem.id}-simple`;
    setCart(prev => {
      const exists = prev.findIndex(c => c.id === cartId);
      if (exists > -1) {
        const updated = [...prev];
        updated[exists].quantity += 1;
        return updated;
      }
      return [...prev, {
        id: cartId,
        item: menuItem,
        quantity: 1,
        notes: 'House default preparation'
      }];
    });
    triggerToast(`Pristine ${menuItem.name} added to order!`);
  };

  // Live order tracker progress bar cycle simulated
  useEffect(() => {
    if (checkoutStep === 'tracking' && liveOrder) {
      if (orderTimer) clearInterval(orderTimer);
      
      setOrderProgress(0);
      const interval = setInterval(() => {
        setOrderProgress(prev => {
          if (prev >= 4) {
            clearInterval(interval);
            return 4;
          }
          return prev + 1;
        });
      }, 5000); // changes status every 5 seconds nicely
      
      setOrderTimer(interval);
      return () => clearInterval(interval);
    }
  }, [checkoutStep, liveOrder]);

  const mockCustomerCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const nameInput = (form.elements.namedItem('customerName') as HTMLInputElement).value;
    const tableInput = (form.elements.namedItem('tableNumber') as HTMLInputElement).value || 'Table 4';
    const notesInput = (form.elements.namedItem('orderNotes') as HTMLInputElement).value;

    const placedOrder: OrderDetails = {
      customerName: nameInput,
      tableNumber: tableInput,
      notes: notesInput,
      items: [...cart],
      total: totalAmount
    };

    setLiveOrder(placedOrder);
    setCheckoutStep('tracking');
    setCart([]); // clean up basket
  };

  const currentOrderStageText = () => {
    switch(orderProgress) {
      case 0: return { label: "Placing Order with Chef...", desc: "DC kitchen staff is verifying your selections." };
      case 1: return { label: "Order Accepted!", desc: "Master Chef is gathering fresh lemongrass, adobo marinade, and fresh herbs." };
      case 2: return { label: "Sizzling & Simmering", desc: "The wok is hot! Your culinary delight is cooking right now." };
      case 3: return { label: "Artfully Plated", desc: "Plating with warm garnishes, scallions, and signature calamansi slices." };
      case 4: return { label: "Ready at Counter! 🎉", desc: "Prepare your appetite! Your fresh Filipino comfort food is ready for table pickup." };
      default: return { label: "Analyzing Order", desc: "Connecting to kitchen monitor" };
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#1e1d1a] selection:bg-brand-primary selection:text-white font-sans antialiased overflow-x-hidden relative pb-12">
      
      {/* Dynamic Slide Toast Notifications */}
      <AnimatePresence>
        {toastText && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -40, scale: 0.9 }}
            className="fixed top-8 left-1/2 -translate-x-1/2 bg-brand-dark/95 text-white py-3.5 px-6 rounded-full shadow-2xl z-50 flex items-center gap-3 backdrop-blur-md border border-white/10"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-brand-secondary animate-pulse" />
            <span className="text-sm font-medium tracking-wide font-sans">{toastText}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STICKY STYLMED TOP HEADER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#ecebe4] transition-all py-4 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <a href="#" className="flex items-center gap-2.5 group">
            <DCLogo className="w-9 h-9" />
            <div className="flex flex-col">
              <span className="font-sans text-2xl tracking-wide text-brand-dark font-extrabold select-none">DC</span>
              <span className="text-[10px] uppercase tracking-widest text-brand-primary font-bold -mt-1">Filipino Cuisine</span>
            </div>
          </a>

          {/* Desktop & Tablet Links (Scroll Jumps) */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#5c5a52]">
            <a href="#menu-root" className="hover:text-brand-primary transition-colors py-1">Our Menu</a>
            <a href="#join-us" className="hover:text-brand-primary transition-colors py-1">Hours & Location</a>
            {liveOrder && (
              <button 
                onClick={() => { setCheckoutStep('tracking'); setIsCartOpen(true); }}
                className="text-brand-primary font-bold flex items-center gap-1.5 animate-bounce"
              >
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                Track Order
              </button>
            )}
          </nav>

          <div className="flex items-center gap-3">
            {/* Quick Stats Search Indicator */}
            <div className="relative hidden sm:block">
              <input 
                type="text" 
                placeholder="Search dish..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="py-1.5 pl-8 pr-4 rounded-full text-xs bg-[#f4f3ea] border-none text-[#44423a] placeholder-[#a4a29a] focus:ring-1 focus:ring-brand-primary/40 focus:outline-none w-44"
              />
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#8c8a80]" />
            </div>

            {/* Interactive Cart trigger button with animation properties */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-full bg-[#121212] text-white hover:bg-brand-primary transition-all duration-300 shadow-md group hover:scale-105 active:scale-95"
              id="header-cart-btn"
            >
              <ShoppingBag className="w-5 h-5 group-hover:rotate-6" />
              {cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 bg-brand-secondary text-brand-dark font-bold text-[11px] rounded-full flex items-center justify-center border-2 border-white px-1.5 badge-pulse">
                  {cart.reduce((s, i) => s + i.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION / THE "OUR MENU" HEADER - Matching Image 6 & 7 Layout */}
      <section className="relative pt-12 pb-16 px-4 sm:px-8 max-w-6xl mx-auto overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          
          {/* Left Hero detail text */}
          <div className="md:col-span-7 flex flex-col justify-center space-y-6 text-center md:text-left order-2 md:order-1">
            <div className="space-y-2">
              <h1 className="font-serif text-5xl sm:text-6xl text-[#121212] tracking-tight antialiased">
                Our Menu
              </h1>
              {/* Soft Green Underline line (Image 6 aesthetic) */}
              <div className="w-36 h-[3px] bg-brand-green/80 rounded-full mx-auto md:mx-0"></div>
            </div>

            <p className="text-[#555249] text-base sm:text-lg leading-relaxed max-w-xl">
              Discover our menu, a treasure trove of beloved Filipino dishes, thoughtfully prepared with family traditions and bold, soulful flavors!
            </p>

            {/* Realtime Category Filter scrolling row (Image 6 layout) */}
            <div className="pt-4">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#949185] block mb-3">
                Cuisine Categories
              </span>
              <div className="flex items-center gap-2 overflow-x-auto pb-3 -mx-4 px-4 no-scrollbar">
                {(['All', 'Appetizers', 'Main Dishes', 'Drinks'] as MenuCategory[]).map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-6 py-2.5 rounded-full text-xs font-semibold tracking-wide border transition-all shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#121212] text-white border-[#121212] shadow-md'
                          : 'bg-white text-[#4a483e] border-[#eceae1] hover:bg-[#f6f5ec]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Hero graphics with organic rotated color offset blocks (Image 6 Layout) */}
          <div className="md:col-span-5 relative flex justify-center order-1 md:order-2">
            
            {/* The signature organic framing: Orange/Yellow rotated underlying board behind image */}
            <div className="absolute right-6 top-0 w-[85%] aspect-square bg-brand-secondary/90 rounded-[3rem_2rem_4rem_2rem] border-2 border-brand-dark/10 transform rotate-6 scale-95" />
            <div className="absolute left-6 bottom-4 w-[75%] aspect-[1.1] bg-brand-green/20 rounded-[2rem_4rem_2rem_4rem] transform -rotate-3 scale-90" />
            
            {/* Front rounded image block loaded with premium skewers image matching Image 6/7 */}
            <div className="relative w-[85%] aspect-square rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white z-10 transition-transform duration-700 hover:scale-[1.02]">
              <img
                src="https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&q=80&w=600&h=600"
                alt="Filipino skewered sweet specialty foods kwek kwek"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-4 right-4 bg-brand-dark text-white text-[11px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-full backdrop-blur-md">
                Chef's Picks ⭐
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* LIVE INTERACTIVE SEARCH BAR (Visible on smaller screens of menu context) */}
      <div className="px-4 max-w-6xl mx-auto sm:hidden mb-4" id="menu-root">
        <div className="relative">
          <input 
            type="text" 
            placeholder="Search through lumpia, adobo, calamansi..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full py-3.5 pl-11 pr-4 rounded-2xl text-sm bg-white border border-[#eceae0] text-[#44423a] focus:ring-2 focus:ring-brand-primary placeholder-[#a4a29a] focus:outline-none shadow-sm"
          />
          <Search className="w-4.5 h-4.5 absolute left-4 top-4 text-[#8c8a80]" />
        </div>
      </div>

      {/* DISHES LIST SECTION (Matching Image 3, 4, 5 layouts closely) */}
      <main className="max-w-4xl mx-auto px-4 sm:px-8 mt-4">
        
        {/* Render segmented grids based on active categorization state */}
        <AnimatePresence mode="popLayout">
          {['Appetizers', 'Main Dishes', 'Drinks'].map((categoryName) => {
            // Only output if the filter includes this category or is "All"
            if (activeCategory !== 'All' && activeCategory !== categoryName) return null;

            const categoryDishes = filteredMenuItems.filter(item => item.category === categoryName);
            if (categoryDishes.length === 0) return null;

            return (
              <motion.section 
                key={categoryName}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -35 }}
                transition={{ duration: 0.4 }}
                className="mb-14"
              >
                {/* Header title segment */}
                <div className="text-center mb-8">
                  <h2 className="font-serif text-3xl text-brand-dark tracking-wider uppercase font-medium select-none">
                    {categoryName}
                  </h2>
                  <div className="w-16 h-[2.5px] bg-brand-primary mt-1.5 mx-auto rounded-full"></div>
                </div>

                {/* Sub list of actual food items (Image 3, 4, 5 exact design) */}
                <div className="space-y-6">
                  {categoryDishes.map((dish) => {
                    const isFaved = likedDishes.includes(dish.id);
                    return (
                      <div 
                        key={dish.id}
                        onClick={() => openCustomizer(dish)}
                        className="group flex flex-col sm:flex-row gap-5 p-4 rounded-2xl bg-white/40 hover:bg-white hover:shadow-xl hover:shadow-[#e6e2da]/40 border border-transparent hover:border-[#ece9df] transition-all duration-300 cursor-pointer relative"
                      >
                        {/* Circle Cropped Left Food Preview with floating icons */}
                        <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden shrink-0 border border-[#b2b1a9]/20 shadow-md">
                          <img
                            src={dish.image}
                            alt={dish.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-brand-primary/5 group-hover:bg-transparent transition-colors" />
                        </div>

                        {/* Middle textual section & header */}
                        <div className="flex-1 flex flex-col justify-center min-w-0">
                          {/* Row: Title ---------- Price */}
                          <div className="flex items-baseline justify-between w-full">
                            <h3 className="font-sans text-lg sm:text-[19px] font-bold text-brand-dark tracking-tight line-clamp-1 group-hover:text-brand-primary transition-colors flex items-center gap-1.5">
                              {dish.name}
                              {dish.popular && (
                                <span className="inline-block bg-[#fcf2e3] text-brand-primary text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded-md border border-brand-primary/10">Popular</span>
                              )}
                            </h3>
                            
                            {/* The customized dotted dots line connector */}
                            <span className="hidden sm:block dot-leader opacity-30 group-hover:opacity-45 transition-opacity" />
                            
                            <span className="font-sans text-base sm:text-lg font-bold text-[#121212]/90 whitespace-nowrap">
                              ₹{dish.price.toFixed(2)}
                            </span>
                          </div>

                          {/* Authentic Filipino Recipe Description snippet */}
                          <p className="text-xs sm:text-sm text-[#6c695b] leading-relaxed mt-1.5 select-none line-clamp-2">
                            {dish.description}
                          </p>
                        </div>

                        {/* Interactive operations zone on hover/layout */}
                        <div className="flex items-center gap-2 self-end sm:self-center">
                          {/* Heart favorite button */}
                          <button
                            onClick={(e) => toggleLike(dish.id, e)}
                            className={`p-2 rounded-full border transition-all ${
                              isFaved 
                                ? 'bg-red-50 border-red-200 text-red-500' 
                                : 'bg-[#fcfcfa] border-[#eceae0] text-[#939185] hover:text-red-500 hover:bg-red-50'
                            }`}
                            title="Add to Favorites"
                          >
                            <Heart className={`w-3.5 h-3.5 ${isFaved ? 'fill-current' : ''}`} />
                          </button>

                          {/* Quick add (+) button */}
                          <button
                            onClick={(e) => quickAddToCart(dish, e)}
                            className="p-2 sm:p-2.5 rounded-full bg-[#f4f3ea] hover:bg-brand-primary text-[#323027] hover:text-white border border-[#ece9df] transition-all duration-300"
                            title="Quick Add to Bowl"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.section>
            );
          })}
        </AnimatePresence>

        {filteredMenuItems.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl border border-[#ece9df] p-8 max-w-lg mx-auto">
            <UtensilsCrossed className="w-12 h-12 text-[#9da59d] mx-auto opacity-60 mb-3 animate-spin duration-3000" />
            <h3 className="font-serif text-xl font-medium text-brand-dark">No culinary discoveries found</h3>
            <p className="text-sm text-[#8c8a80] mt-1.5">
              Could not match "{searchQuery}" with our recipes. Try typing "Lumpia", "Adobo", or "Smoothie"!
            </p>
            <button
              onClick={() => { setSearchQuery(''); setActiveCategory('All'); }}
              className="mt-4 px-5 py-2 rounded-full bg-brand-dark text-white text-xs font-semibold hover:bg-brand-primary transition-colors cursor-pointer"
            >
              Reset Search Filter
            </button>
          </div>
        )}
      </main>

      {/* BACKING HERO BANNER: "JOIN US NOW" - Layout exactly like Image 2 */}
      <section className="relative mt-24 px-4 sm:px-8 max-w-4xl mx-auto overflow-hidden" id="join-us">
        
        {/* Rounded food bowl flanked by orange backdrop layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-11 items-center">
          
          {/* Left Column Graphic Layout matching Image 2 */}
          <div className="md:col-span-6 relative flex justify-center py-4">
            
            {/* Smooth rounded image offset blocks - subtle light-themed outline and shadow */}
            <div className="absolute left-4 top-2 w-[85%] aspect-square bg-brand-primary/10 border-2 border-brand-primary/25 rounded-[3.5rem_2rem_3.5rem_2rem] transform -rotate-6" />
            
            <div className="relative w-[85%] aspect-square rounded-[3rem_3rem_3rem_3rem] overflow-hidden shadow-2xl border-4 border-white z-10">
              <img
                src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600"
                alt="Colorful fresh ingredients meal bowl"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          {/* Right Column Layout matching Image 2 */}
          <div className="md:col-span-6 flex flex-col space-y-5">
            <div>
              <h2 className="font-sans text-4xl font-extrabold text-[#121212] tracking-tight">
                Join Us Now
              </h2>
              {/* Soft purple signature lines */}
              <div className="w-24 h-[3px] bg-brand-primary/80 rounded-full mt-1"></div>
            </div>

            {/* Custom Opening Hours styled exactly like Image 2 */}
            <div className="bg-white border border-[#eceae0] rounded-2.5xl p-6 shadow-sm">
              <span className="text-xs font-black uppercase text-[#949185] tracking-widest block mb-4 border-b border-[#eceae0] pb-2">
                Opening Hours
              </span>
              
              <div className="space-y-3.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#4a483e]">Monday:</span>
                  <span className="font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded text-xs">CLOSED</span>
                </div>
                
                {['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
                  // highlight today's day
                  const todayIndex = new Date().getDay(); // Sun: 0, Mon: 1... Sat: 6
                  const daysMap = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                  const isToday = daysMap[todayIndex] === day;

                  return (
                    <div key={day} className={`flex items-baseline justify-between ${isToday ? 'text-brand-primary font-bold' : 'text-[#55524c]'}`}>
                      <span>{day}:</span>
                      <span className="flex-grow border-b border-dotted border-[#ece9df] mx-3 opacity-60" />
                      <span className={`${isToday ? 'bg-brand-primary/10 px-2 py-0.5 rounded text-brand-primary' : ''}`}>11AM - 9PM</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Simulated order CTA */}
            <button
              onClick={() => {
                setIsCartOpen(true);
                triggerToast("Order tracker active. Fill basket to complete order!");
              }}
              className="w-full bg-brand-primary text-white hover:bg-brand-secondary active:scale-[0.98] py-4 rounded-full font-bold text-sm tracking-widest uppercase shadow-md hover:shadow-lg transition-all text-center cursor-pointer"
            >
              Order Now
            </button>
          </div>

        </div>
      </section>

      {/* --- FOOTER BLCOK - MATCHES IMAGE 1 SCHEME TO THE DETAIL --- */}
      <footer className="mt-32 bg-[#121212] text-[#bfbdb4] pt-16 pb-8 px-4 sm:px-8 border-t-4 border-brand-primary">
        <div className="max-w-6xl mx-auto flex flex-col items-center text-center space-y-10">
          
          {/* Section A: Golden/Purple slice Logo (White/Gold theme for black base) */}
          <div className="flex flex-col items-center space-y-3">
            <DCLogo className="w-14 h-14 bg-white rounded-full p-0.5" />
            <h2 className="font-sans text-3xl font-extrabold tracking-wider text-white">DC</h2>
            <div className="w-12 h-1 bg-brand-primary rounded-full"></div>
          </div>

          {/* Section B: Geographics and Contacts (Image 1 replica detail) */}
          <div className="flex flex-col space-y-2.5 text-[15px] max-w-md">
            <p className="hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-2">
              <MapPin className="w-4 h-4 text-brand-primary" />
              123 King St W, Toronto, CA A1B 2C3
            </p>
            <p className="hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-2">
              <Phone className="w-4 h-4 text-brand-primary" />
              (123) 456-7890
            </p>
          </div>

          {/* Section C: Navigation Quicklinks in White text (Image 1 spec) */}
          <nav className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs uppercase tracking-widest font-bold text-white/90">
            <a href="#" className="hover:text-brand-primary transition-colors">About</a>
            <a href="#menu-root" className="hover:text-brand-primary transition-colors">Menu</a>
            <a href="#join-us" className="hover:text-brand-primary transition-colors">Contact</a>
            <button 
              onClick={() => setIsCartOpen(true)}
              className="hover:text-brand-primary transition-colors cursor-pointer uppercase text-xs tracking-widest font-bold"
            >
              Order Online
            </button>
          </nav>

          {/* Section D: High Contrast Social Buttons (Email, Facebook, Instagram) */}
          <div className="flex items-center gap-6">
            <a href="mailto:contact@dccuisine.com" className="p-3.5 rounded-full bg-[#1e1e1e] hover:bg-brand-primary text-[#bfbdb4] hover:text-white transition-colors" title="Email Us">
              <Mail className="w-4.5 h-4.5" />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="p-3.5 rounded-full bg-[#1e1e1e] hover:bg-brand-primary text-[#bfbdb4] hover:text-white transition-colors" title="Facebook">
              <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
                <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z"/>
              </svg>
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="p-3.5 rounded-full bg-[#1e1e1e] hover:bg-brand-primary text-[#bfbdb4] hover:text-white transition-colors" title="Instagram">
              <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.085.07-4.849.149-3.225 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881y.1z"/>
              </svg>
            </a>
          </div>

          <div className="w-full border-t border-[#232323] pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#717069] gap-4">
            <p>© {new Date().getFullYear()} DC Filipino Restaurant. All rights reserved.</p>
            <p className="flex items-center gap-1">
              Crafted beautifully with
              <span className="text-brand-primary">❤</span> 
              for food lovers.
            </p>
          </div>

        </div>
      </footer>

      {/* --- CART AND SEAMLESS SIMULATED ORDER CHECKOUT DRAWER --- */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden font-sans">
            
            {/* Dark background overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="absolute inset-0 bg-black backdrop-blur-sm"
            />

            <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
              <motion.div 
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="w-screen max-w-md bg-white shadow-2xl flex flex-col h-full"
              >
                
                {/* Header segment of Drawer */}
                <div className="p-6 border-b border-[#ecebe4] flex items-center justify-between bg-[#fbfbf9]">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-brand-primary" />
                    <h3 className="font-serif text-xl font-bold text-brand-dark">Order Bowl</h3>
                  </div>
                  <button 
                    onClick={() => setIsCartOpen(false)}
                    className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Body Content Switcher depending on Checkout Step */}
                <div className="flex-1 overflow-y-auto p-6 no-scrollbar">
                  
                  {checkoutStep === 'idle' && (
                    <>
                      {cart.length === 0 ? (
                        <div className="text-center py-16 flex flex-col items-center">
                          <div className="w-16 h-16 rounded-full bg-[#fcf2e3] text-[#df8f32] flex items-center justify-center mb-4">
                            <UtensilsCrossed className="w-7 h-7" />
                          </div>
                          <h4 className="font-serif text-lg font-bold text-brand-dark">Your bowl is vacant</h4>
                          <p className="text-xs text-[#8c8a80] mt-1.5 max-w-xs leading-relaxed">
                            Select recipes from our appetizers, entrees, and special halo-halo creations to begin.
                          </p>
                          <button
                            onClick={() => setIsCartOpen(false)}
                            className="mt-6 px-5 py-2.5 rounded-full bg-brand-dark text-white text-xs font-semibold hover:bg-brand-primary transition-colors flex items-center gap-1"
                          >
                            Explore Dishes <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between border-b pb-2 mb-2">
                            <span className="text-[10px] uppercase font-bold tracking-wider text-[#939186]">DISH DETAILS</span>
                            <span className="text-[10px] uppercase font-bold tracking-wider text-[#939186]">TOTAL</span>
                          </div>

                          {cart.map((cartItem) => (
                            <div 
                              key={cartItem.id}
                              className="flex items-start gap-3.5 pb-4 border-b border-[#f4f3ed] last:border-b-0"
                            >
                              <img 
                                src={cartItem.item.image} 
                                alt={cartItem.item.name} 
                                className="w-12 h-12 rounded-lg object-cover shrink-0 border"
                              />

                              <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-bold text-brand-dark truncate">{cartItem.item.name}</h4>
                                <span className="text-xs text-brand-primary font-semibold">₹{cartItem.item.price.toFixed(2)} each</span>
                                
                                {cartItem.notes && (
                                  <p className="text-[11px] text-brand-green font-medium line-clamp-1 italic mt-0.5">
                                    {cartItem.notes}
                                  </p>
                                )}

                                {/* Adjusted Quantity panel */}
                                <div className="flex items-center gap-3 mt-2">
                                  <button 
                                    onClick={() => updateCartQuantity(cartItem.id, -1)}
                                    className="p-1 rounded bg-[#f4f3ea] hover:bg-brand-primary hover:text-white transition-colors"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="text-xs font-bold font-mono">{cartItem.quantity}</span>
                                  <button 
                                    onClick={() => updateCartQuantity(cartItem.id, 1)}
                                    className="p-1 rounded bg-[#f4f3ea] hover:bg-brand-primary hover:text-white transition-colors"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>

                              <div className="text-right">
                                <span className="text-sm font-black text-[#121212]/90 block">
                                  ₹{(cartItem.item.price * cartItem.quantity).toFixed(2)}
                                </span>
                                <button 
                                  onClick={() => {
                                    setCart(prev => prev.filter(c => c.id !== cartItem.id));
                                    triggerToast(`Removed ${cartItem.item.name} entirely.`);
                                  }}
                                  className="text-red-400 hover:text-red-500 transition-colors p-1 mt-1 inline-block"
                                  title="Remove item"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}

                  {checkoutStep === 'form' && (
                    <form onSubmit={mockCustomerCheckout} className="space-y-4">
                      <div className="text-center pb-4 border-b border-[#eceae0]">
                        <h4 className="font-serif text-lg font-bold">Secure Checkout</h4>
                        <p className="text-xs text-[#8c8a80]">Enter table location and notes to finalize.</p>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-brand-dark block">Your Name</label>
                        <input
                          type="text" 
                          name="customerName"
                          required
                          placeholder="e.g. Maria Santos"
                          className="w-full text-sm p-3 border border-[#eceae0] rounded-xl focus:ring-2 focus:ring-brand-primary focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-brand-dark block">Table Selection / Order Style</label>
                        <select 
                          name="tableNumber"
                          className="w-full text-sm p-3 border border-[#eceae0] rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
                        >
                          <option value="Table 1">Table 1 (Near Window)</option>
                          <option value="Table 2">Table 2</option>
                          <option value="Table 3">Table 3 (Cozy booth)</option>
                          <option value="Table 4" selected>Table 4</option>
                          <option value="Bar Counter A">Bar Counter A</option>
                          <option value="Takeout">Express Take-Away Box</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-brand-dark block">Special Directions to Chef (Optional)</label>
                        <textarea
                          name="orderNotes"
                          rows={3} 
                          placeholder="e.g., Allergy warnings, extra spoon, sweet chili sauce on side..."
                          className="w-full text-sm p-3 border border-[#eceae0] rounded-xl focus:ring-2 focus:ring-brand-primary focus:outline-none resize-none"
                        />
                      </div>

                      <div className="bg-[#fbfcfa] border border-brand-primary/20 rounded-xl p-4 text-xs space-y-2 text-[#6c695b]">
                        <div className="flex items-center gap-1.5 text-brand-primary font-bold text-xs uppercase tracking-wide">
                          <ChefHat className="w-3.5 h-3.5" />
                          DC Kitchen Note:
                        </div>
                        <p>We prepare all appetizers fresh off the fire. Simulated delivery states help monitor your dishes step-by-step!</p>
                      </div>

                      <div className="pt-2 flex gap-3">
                        <button
                          type="button"
                          onClick={() => setCheckoutStep('idle')}
                          className="flex-1 py-3 border border-[#eceae0] hover:bg-[#f6f5ee] active:scale-[0.98] text-sm font-semibold rounded-full text-[#4a483e] transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-3 bg-brand-primary text-white hover:bg-[#c97b25] active:scale-[0.98] text-sm font-semibold rounded-full shadow-md transition-all"
                        >
                          Send to Kitchen
                        </button>
                      </div>
                    </form>
                  )}

                  {checkoutStep === 'tracking' && liveOrder && (
                    <div className="space-y-6">
                      <div className="text-center pb-4 border-b border-[#eceae0]">
                        <span className="inline-block bg-green-50 text-green-700 text-[10px] uppercase tracking-widest font-extrabold px-3 py-1 rounded-full border border-green-200">
                          Order Active 📡
                        </span>
                        <h4 className="font-serif text-2xl font-bold mt-2">Simulated Tracker</h4>
                        <p className="text-xs text-[#8c8a80]">Keep this drawer open to watch live preparation stages!</p>
                      </div>

                      {/* Animated Progression bar widget */}
                      <div className="space-y-4">
                        <div className="bg-[#fbfcfa] border border-brand-green/20 rounded-2xl p-4 shadow-sm flex items-start gap-3">
                          <div className="p-2 bg-brand-green/10 text-brand-green rounded-lg shrink-0">
                            <ChefHat className="w-5 h-5 animate-spin duration-3000" />
                          </div>
                          <div>
                            <h5 className="text-sm font-bold text-brand-dark">{currentOrderStageText().label}</h5>
                            <p className="text-xs text-[#626056] mt-0.5">{currentOrderStageText().desc}</p>
                          </div>
                        </div>

                        {/* Dot steps visualization */}
                        <div className="relative pl-6 space-y-6 pt-2">
                          <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-[#e1dfd8]" />
                          
                          {/* Highlight Active Bar */}
                          <div 
                            className="absolute left-2.5 top-2 w-0.5 bg-brand-primary transition-all duration-1000" 
                            style={{ height: `${Math.min(100, (orderProgress / 4) * 100)}%` }}
                          />

                          {[
                            "Submitting to Wok Station",
                            "Ingredients Prepared",
                            "Sizzling Hot Wok Cooker",
                            "Plating & Garnish Magic",
                            "At Delivery Counter! 🎉"
                          ].map((stageLabel, index) => {
                            const isDone = orderProgress >= index;
                            const isCurrent = orderProgress === index;

                            return (
                              <div key={index} className="relative flex items-center gap-3.5 text-xs">
                                <div className={`absolute -left-5 w-3.5 h-3.5 rounded-full border-2 transition-all duration-500 ${
                                  isDone 
                                    ? 'bg-brand-primary border-brand-primary scroll-my-1 ring-4 ring-orange-50' 
                                    : 'bg-white border-[#bebdb4]'
                                } ${isCurrent ? 'scale-125' : ''}`} />
                                <span className={`${isDone ? 'text-brand-dark font-bold' : 'text-[#87857b]'}`}>{stageLabel}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Printed Receipt style copy */}
                      <div className="bg-[#f7f6f1] border-2 border-dashed border-[#dcdad0] rounded-xl p-4 text-xs space-y-2.5 font-mono text-brand-dark select-none">
                        <div className="text-center font-bold text-sm border-b border-dashed border-[#b8b6af] pb-2 mb-2">
                          *** DC RECEIPT ***
                        </div>
                        <div className="flex justify-between">
                          <span>NAME:</span>
                          <strong>{liveOrder.customerName}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>DESTINATION:</span>
                          <strong>{liveOrder.tableNumber}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>TIMESTAMP:</span>
                          <span>{new Date().toLocaleTimeString()}</span>
                        </div>
                        
                        <div className="border-t border-dashed border-[#b8b6af] my-2 pt-2 space-y-1">
                          {liveOrder.items.map((cartItem, idx) => (
                            <div key={idx} className="flex justify-between text-[11px]">
                              <span className="truncate max-w-[200px]">{cartItem.quantity}x {cartItem.item.name}</span>
                              <span>₹{(cartItem.item.price * cartItem.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>

                        <div className="border-t border-dashed border-[#b8b6af] pt-2 text-right text-xs font-bold space-y-1">
                          <div className="flex justify-between text-[11px]">
                            <span>SUBTOTAL:</span>
                            <span>₹{(liveOrder.total / 1.13).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-[11px]">
                            <span>TAX (13% HST):</span>
                            <span>₹{(liveOrder.total - (liveOrder.total / 1.13)).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-base font-black border-t border-dashed border-[#cac8be] pt-1.5 mt-1 text-brand-primary">
                            <span>TOTAL:</span>
                            <span>₹{liveOrder.total.toFixed(2)}</span>
                          </div>
                        </div>

                        {liveOrder.notes && (
                          <div className="bg-white p-2 border rounded border-dashed mt-2">
                            <span className="text-[10px] font-bold text-gray-500 block mb-0.5">CHEF INSTRUCTIONS:</span>
                            <p className="text-[10px] leading-relaxed italic">"{liveOrder.notes}"</p>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setCheckoutStep('idle');
                            setLiveOrder(null);
                          }}
                          className="w-full py-3 border border-red-200 hover:bg-red-50 text-red-600 active:scale-95 text-xs font-bold uppercase tracking-wider rounded-full transition-all text-center"
                        >
                          Cancel order
                        </button>
                        <button
                          onClick={() => setIsCartOpen(false)}
                          className="w-full py-3 bg-brand-dark text-white hover:bg-brand-primary active:scale-95 text-xs font-bold uppercase tracking-wider rounded-full transition-all text-center"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  )}

                </div>

                {/* Subtotal Footer block for idle step */}
                {checkoutStep === 'idle' && cart.length > 0 && (
                  <div className="p-6 border-t border-[#ecebe4] bg-[#fbfbf9] space-y-4 shadow-[0_-8px_24px_rgba(0,0,0,0.03)]">
                    <div className="space-y-1.5 text-sm text-[#5c5a52]">
                      <div className="flex justify-between">
                        <span>Bowl Subtotal</span>
                        <span className="font-semibold text-brand-dark">₹{subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span>HST Tax (13%)</span>
                        <span>₹{hstTax.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-base font-black text-[#121212] pt-2 border-t border-[#e2e1da]">
                        <span>Grand Total</span>
                        <span className="text-xl text-[#121212]">₹{totalAmount.toFixed(2)}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setCheckoutStep('form')}
                      className="w-full bg-brand-primary hover:bg-brand-secondary active:scale-[0.98] text-white py-3.5 rounded-full font-bold text-sm tracking-wider uppercase transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
                    >
                      Process Order <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* --- CUSTOMIZER / ADD EXTRA FLAVORS MODAL --- */}
      <AnimatePresence>
        {customizerItem && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setCustomizerItem(null)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            />

            {/* Customizer dialog */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="bg-white rounded-3xl overflow-hidden max-w-lg w-full shadow-2xl relative z-10 border border-[#b2b1a9]/20"
            >
              {/* Product Hero Header Image */}
              <div className="relative h-44 sm:h-52 w-full bg-slate-100">
                <img 
                  src={customizerItem.image} 
                  alt={customizerItem.name} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                
                {/* Close Button overlay */}
                <button
                  onClick={() => setCustomizerItem(null)}
                  className="absolute top-4 right-4 p-2 bg-black/40 hover:bg-black/60 text-white rounded-full transition-colors backdrop-blur-sm"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-[#e59a3f] bg-orange-50/10 px-2.5 py-1 rounded-full backdrop-blur-md">
                      {customizerItem.category}
                    </span>
                    <h3 className="font-serif text-2xl text-white font-bold mt-1.5">{customizerItem.name}</h3>
                  </div>
                </div>
              </div>

              {/* Contents block of Options */}
              <div className="p-6 space-y-5">
                <p className="text-xs sm:text-sm text-[#6c695b] leading-relaxed">
                  {customizerItem.description}
                </p>

                {/* Customized Add-ons checkboxes */}
                <div className="space-y-3.5 pt-3 border-t border-[#f4f3ed]">
                  <span className="text-xs font-black uppercase text-[#949185] tracking-widest block">
                    Choose Options
                  </span>

                  {/* Spicy toggle */}
                  <label className="flex items-center justify-between p-3.5 rounded-xl border border-[#eceae0] hover:border-brand-primary hover:bg-[#fff9f2] transition-colors cursor-pointer select-none">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-bold text-brand-dark">Make it spicy 🌶️</span>
                      <span className="text-[10px] text-red-500 font-bold bg-red-50 px-1.5 py-0.5 rounded">AUTHENTIC FEEL</span>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={customizerSpicy}
                      onChange={() => setCustomizerSpicy(!customizerSpicy)}
                      className="w-4.5 h-4.5 accent-brand-primary"
                    />
                  </label>

                  {/* Sided Extras */}
                  {customizerItem.category !== 'Drinks' && (
                    <label className="flex items-center justify-between p-3.5 rounded-xl border border-[#eceae0] hover:border-brand-primary hover:bg-[#fff9f2] transition-colors cursor-pointer select-none">
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-bold text-brand-dark">Add Extra Garlic Rice 🍚</span>
                        <span className="text-xs text-brand-primary font-bold">+₹2.00</span>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={customizerExtraRice}
                        onChange={() => setCustomizerExtraRice(!customizerExtraRice)}
                        className="w-4.5 h-4.5 accent-brand-primary"
                      />
                    </label>
                  )}

                  {/* Special input */}
                  <div className="space-y-1.5 pt-2">
                    <span className="text-xs font-bold text-brand-dark block">Message to Chef (allergies, etc.)</span>
                    <input 
                      type="text" 
                      placeholder="e.g. No onions, extra garlic chips on top..."
                      value={customizerNotes}
                      onChange={(e) => setCustomizerNotes(e.target.value)}
                      className="w-full text-xs p-3 border border-[#eceae0] rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-primary placeholder:text-gray-400"
                    />
                  </div>
                </div>

                {/* Quantity + Place to cart controls footer */}
                <div className="flex items-center justify-between pt-4 border-t border-[#f4f3ed] gap-4">
                  
                  {/* Quantity selector */}
                  <div className="flex items-center bg-[#f4f3ea] px-3 py-2 rounded-full border">
                    <button
                      onClick={() => setCustomizerQty(q => Math.max(1, q - 1))}
                      className="p-1 text-[#4a483e] hover:text-brand-primary transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3.5 text-sm font-bold font-mono text-brand-dark select-none">{customizerQty}</span>
                    <button
                      onClick={() => setCustomizerQty(q => q + 1)}
                      className="p-1 text-[#4a483e] hover:text-brand-primary transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Submit Button */}
                  <button
                    onClick={commitToCart}
                    className="flex-1 bg-brand-dark text-white hover:bg-brand-primary py-3 px-6 rounded-full font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-[0.98] select-none cursor-pointer"
                  >
                    Add to Bowl • ₹{( (customizerItem.price + (customizerExtraRice ? 2 : 0)) * customizerQty ).toFixed(2)}
                  </button>
                </div>

              </div>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
