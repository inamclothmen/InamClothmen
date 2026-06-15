import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      q: "Do you have Allow To Open policy?",
      a: "Yes, we allow our customers to inspect their parcels upon delivery to ensure 100% satisfaction before finalizing their payment with the courier."
    },
    {
      q: "Do you return or exchange products?",
      a: "Yes, we offer a hassle-free 7-day return and exchange policy. Items must be unwashed, unworn, and in their original packaging to qualify."
    },
    {
      q: "How much time does delivery take?",
      a: "Nationwide delivery within Pakistan typically takes 2 to 4 working days via premium courier services (TCS / Leopard)."
    },
    {
      q: "Do you have physical stores?",
      a: "Yes, our flagship studio is located in Karachi. However, our complete collection is accessible nationwide through our online boutique."
    },
    {
      q: "Do you offer international shipping?",
      a: "Currently, our primary focus is serving our customers within Pakistan, but we are actively working on establishing global shipping routes very soon."
    },
    {
      q: "What payment methods are available?",
      a: "We accept Cash on Delivery (COD) across Pakistan, as well as direct bank transfers and major credit/debit cards via secure payment gateways."
    }
  ];

  const toggle = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="py-12 md:py-16 bg-[#FAF9F6] border-t border-[#F0EAE1] font-poppins">
      <div className="max-w-[800px] mx-auto px-4 md:px-8">
        <h3 className="font-poppins text-2xl md:text-3xl text-center text-[#1C1B19] font-medium tracking-tight mb-8 uppercase">
          Frequently Asked Questions
        </h3>
        
        <div className="flex flex-col gap-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div 
                key={idx} 
                className={`border rounded-2xl transition-all duration-300 bg-white shadow-sm overflow-hidden ${isOpen ? 'border-[#1C1B19] shadow-md -translate-y-0.5' : 'border-[#F0EAE1] hover:border-[#DDD2BE]'}`}
              >
                <button
                  onClick={() => toggle(idx)}
                  className="w-full flex items-center justify-between p-4 md:p-5 text-left focus:outline-none cursor-pointer"
                >
                  <span className="font-sans text-[14px] md:text-[15px] font-semibold text-[#1C1B19]">
                    {faq.q}
                  </span>
                  <motion.span 
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                    className={`p-1.5 rounded-full transition-colors duration-300 ${isOpen ? 'bg-[#1C1B19] text-white' : 'bg-[#FAF8F5] text-[#C5A880]'}`}
                  >
                    {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <p className="px-4 md:px-5 pb-5 text-[13.5px] font-sans text-[#666666] leading-relaxed">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
