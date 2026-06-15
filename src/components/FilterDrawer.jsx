import React from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function FilterDrawer({ isOpen, onClose, filters, setFilters, productCount }) {
  
  const handleCheckboxChange = (group, value) => {
    setFilters(prev => {
      const currentList = prev[group] || [];
      if (currentList.includes(value)) {
        return { ...prev, [group]: currentList.filter(item => item !== value) };
      } else {
        return { ...prev, [group]: [...currentList, value] };
      }
    });
  };

  const handleRadioChange = (group, value) => {
    setFilters(prev => ({ ...prev, [group]: value }));
  };

  const clearFilters = () => {
    setFilters({
      fabricType: [],
      style: [],
      collection: [],
      maxPrice: 30000,
      availability: [],
      sorting: "featured"
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[200] cursor-pointer"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div 
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 left-0 h-full w-[320px] md:w-[380px] bg-white z-[210] shadow-2xl flex flex-col rounded-r-3xl font-poppins"
          >
            {/* Header */}
            <div className="flex flex-col gap-1 p-6 border-b border-[#F0EAE1] bg-[#FAF9F6] rounded-tr-3xl relative">
              <button 
                onClick={onClose} 
                className="absolute top-6 right-6 p-1.5 hover:bg-[#EADFC7] rounded-full transition-colors cursor-pointer text-[#8A847A] hover:text-black"
                aria-label="Close filters"
              >
                <X size={20} />
              </button>
              <h2 className="font-poppins text-2xl text-[#1C1B19] font-medium tracking-tight">Refine Collection</h2>
              <p className="text-[10px] font-poppins tracking-widest text-[#C5A880] uppercase">Showing {productCount || 0} Products</p>
            </div>

            {/* Scrollable Content */}
            <motion.div 
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: {
                    staggerChildren: 0.05,
                    delayChildren: 0.1
                  }
                }
              }}
              initial="hidden"
              animate="visible"
              className="flex-1 overflow-y-auto p-6 flex flex-col gap-8 text-sm hide-scrollbar"
            >
              
              {/* Sorting */}
              <motion.div 
                variants={{
                  hidden: { opacity: 0, x: -12 },
                  visible: { opacity: 1, x: 0, transition: { duration: 0.3 } }
                }}
                className="flex flex-col gap-3"
              >
                <span className="font-poppins text-[10px] tracking-widest text-[#C5A880] font-bold uppercase border-b border-[#F0EAE1] pb-2">Sorting</span>
                <div className="flex flex-col gap-2.5 mt-1">
                  {[
                    { label: '★ Featured', value: 'featured' },
                    { label: 'Latest Additions', value: 'latest' },
                    { label: 'Price: Low to High', value: 'price-asc' },
                    { label: 'Price: High to Low', value: 'price-desc' }
                  ].map(opt => (
                    <label key={opt.value} className="flex items-center gap-3 cursor-pointer group select-none">
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${filters.sorting === opt.value ? 'border-[#1C1B19]' : 'border-stone-300 group-hover:border-[#C5A880]'}`}>
                        {filters.sorting === opt.value && <div className="w-2 h-2 bg-[#1C1B19] rounded-full" />}
                      </div>
                      <span className={`text-[13.5px] transition-colors ${filters.sorting === opt.value ? 'text-[#1C1B19] font-semibold' : 'text-[#666666] group-hover:text-black'}`}>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </motion.div>

              {/* Fabric Type */}
              <motion.div 
                variants={{
                  hidden: { opacity: 0, x: -12 },
                  visible: { opacity: 1, x: 0, transition: { duration: 0.3 } }
                }}
                className="flex flex-col gap-3"
              >
                <span className="font-poppins text-[10px] tracking-widest text-[#C5A880] font-bold uppercase border-b border-[#F0EAE1] pb-2">Fabric Type</span>
                <div className="flex flex-col gap-2.5 mt-1">
                  {['Cotton', 'Boski', 'Wash & Wear'].map(type => (
                    <label key={type} className="flex items-center gap-3 cursor-pointer group select-none">
                      <input 
                        type="checkbox"
                        checked={filters.fabricType.includes(type)}
                        onChange={() => handleCheckboxChange('fabricType', type)}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 border flex items-center justify-center transition-all duration-200 ${filters.fabricType.includes(type) ? 'bg-[#1C1B19] border-[#1C1B19]' : 'border-stone-300 group-hover:border-[#C5A880]'}`}>
                        {filters.fabricType.includes(type) && <X size={12} className="text-white stroke-[3px]" />}
                      </div>
                      <span className={`text-[13.5px] transition-colors ${filters.fabricType.includes(type) ? 'text-black font-medium' : 'text-[#666666] group-hover:text-black'}`}>{type}</span>
                    </label>
                  ))}
                </div>
              </motion.div>

              {/* Style */}
              <motion.div 
                variants={{
                  hidden: { opacity: 0, x: -12 },
                  visible: { opacity: 1, x: 0, transition: { duration: 0.3 } }
                }}
                className="flex flex-col gap-3"
              >
                <span className="font-poppins text-[10px] tracking-widest text-[#C5A880] font-bold uppercase border-b border-[#F0EAE1] pb-2">Style</span>
                <div className="flex flex-col gap-2.5 mt-1">
                  {['Plain', 'Embroidered'].map(style => (
                    <label key={style} className="flex items-center gap-3 cursor-pointer group select-none">
                      <input 
                        type="checkbox"
                        checked={filters.style.includes(style)}
                        onChange={() => handleCheckboxChange('style', style)}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 border flex items-center justify-center transition-all duration-200 ${filters.style.includes(style) ? 'bg-[#1C1B19] border-[#1C1B19]' : 'border-stone-300 group-hover:border-[#C5A880]'}`}>
                        {filters.style.includes(style) && <X size={12} className="text-white stroke-[3px]" />}
                      </div>
                      <span className={`text-[13.5px] transition-colors ${filters.style.includes(style) ? 'text-black font-medium' : 'text-[#666666] group-hover:text-black'}`}>{style}</span>
                    </label>
                  ))}
                </div>
              </motion.div>

              {/* Collection Specifics */}
              <motion.div 
                variants={{
                  hidden: { opacity: 0, x: -12 },
                  visible: { opacity: 1, x: 0, transition: { duration: 0.3 } }
                }}
                className="flex flex-col gap-3"
              >
                <span className="font-poppins text-[10px] tracking-widest text-[#C5A880] font-bold uppercase border-b border-[#F0EAE1] pb-2">Collection Focus</span>
                <div className="flex flex-col gap-2.5 mt-1">
                  {['White Collection', 'Boutique Work', 'New Arrivals', 'Sale / Discount'].map(col => (
                    <label key={col} className="flex items-center gap-3 cursor-pointer group select-none">
                      <input 
                        type="checkbox"
                        checked={filters.collection.includes(col)}
                        onChange={() => handleCheckboxChange('collection', col)}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 border flex items-center justify-center transition-all duration-200 ${filters.collection.includes(col) ? 'bg-[#1C1B19] border-[#1C1B19]' : 'border-stone-300 group-hover:border-[#C5A880]'}`}>
                        {filters.collection.includes(col) && <X size={12} className="text-white stroke-[3px]" />}
                      </div>
                      <span className={`text-[13.5px] transition-colors ${filters.collection.includes(col) ? 'text-black font-medium' : 'text-[#666666] group-hover:text-black'}`}>{col}</span>
                    </label>
                  ))}
                </div>
              </motion.div>

              {/* Price Range */}
              <motion.div 
                variants={{
                  hidden: { opacity: 0, x: -12 },
                  visible: { opacity: 1, x: 0, transition: { duration: 0.3 } }
                }}
                className="flex flex-col gap-3"
              >
                <div className="flex items-center justify-between border-b border-[#F0EAE1] pb-2">
                  <span className="font-poppins text-[10px] tracking-widest text-[#C5A880] font-bold uppercase">Price Limit</span>
                  <span className="font-poppins text-[10px] text-[#1C1B19] font-bold">Rs. {filters.maxPrice.toLocaleString()}</span>
                </div>
                <div className="mt-2 relative">
                  <input 
                    type="range" 
                    min="5000" 
                    max="30000" 
                    step="1000" 
                    value={filters.maxPrice}
                    onChange={(e) => handleRadioChange('maxPrice', parseInt(e.target.value))}
                    className="w-full accent-[#1C1B19] h-1 bg-stone-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-poppins text-stone-400 mt-2">
                    <span>5k</span>
                    <span>30k</span>
                  </div>
                </div>
              </motion.div>

              {/* Availability */}
              <motion.div 
                variants={{
                  hidden: { opacity: 0, x: -12 },
                  visible: { opacity: 1, x: 0, transition: { duration: 0.3 } }
                }}
                className="flex flex-col gap-3"
              >
                <span className="font-poppins text-[10px] tracking-widest text-[#C5A880] font-bold uppercase border-b border-[#F0EAE1] pb-2">Availability</span>
                <div className="flex flex-col gap-2.5 mt-1">
                  {['In Stock', 'Out of Stock'].map(avail => (
                    <label key={avail} className="flex items-center gap-3 cursor-pointer group select-none">
                      <input 
                        type="checkbox"
                        checked={filters.availability.includes(avail)}
                        onChange={() => handleCheckboxChange('availability', avail)}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 border flex items-center justify-center transition-all duration-200 ${filters.availability.includes(avail) ? 'bg-[#1C1B19] border-[#1C1B19]' : 'border-stone-300 group-hover:border-[#C5A880]'}`}>
                        {filters.availability.includes(avail) && <X size={12} className="text-white stroke-[3px]" />}
                      </div>
                      <span className={`text-[13.5px] transition-colors ${filters.availability.includes(avail) ? 'text-black font-medium' : 'text-[#666666] group-hover:text-black'}`}>{avail}</span>
                    </label>
                  ))}
                </div>
              </motion.div>

            </motion.div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-[#F0EAE1] bg-white flex gap-4 rounded-br-3xl">
              <button 
                onClick={clearFilters}
                className="flex-1 py-3.5 border border-[#1C1B19] text-[#1C1B19] text-[12px] font-poppins font-bold tracking-widest uppercase hover:bg-[#FAF8F5] transition-all rounded-full cursor-pointer hover:shadow-sm"
              >
                Clear Filters
              </button>
              <button 
                onClick={onClose}
                className="flex-1 py-3.5 bg-[#1C1B19] text-white text-[12px] font-poppins font-bold tracking-widest uppercase hover:bg-[#C5A880] transition-all shadow-lg hover:-translate-y-0.5 rounded-full cursor-pointer"
              >
                Apply Filters
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
