import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function FAQSection({ selectedCategory }) {
  const [openIndex, setOpenIndex] = useState(null);

  const generalFaqs = [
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
      a: "Nationwide delivery within India typically takes 2 to 4 working days via premium courier services (BlueDart / Delhivery / DTDC)."
    },
    {
      q: "Do you have physical stores?",
      a: "Yes, our flagship store is located at INAM CLOTH EMPORIUM, A-86, NEW NO.A-68, SHOP NO.A-3, NOORANI MKT, KHUREJI KHAS, East Delhi, Delhi - 110051. You can visit us in person or explore our complete collection online with nationwide delivery."
    },
    {
      q: "Do you offer international shipping?",
      a: "Currently, our primary focus is serving our customers within India, but we are actively working on establishing global shipping routes very soon."
    },
    {
      q: "What payment methods are available?",
      a: "We accept Cash on Delivery (COD) across India, as well as direct bank transfers and major credit/debit cards via secure payment gateways."
    }
  ];

  const stitchedFaqs = [
    {
      q: "What is the difference between Stitched and Unstitched collections?",
      a: "Our Stitched collection consists of ready-to-wear, immaculately crafted garments tailored by master artisans to exact specifications, whereas Unstitched offers premium fabric lengths for custom tailoring."
    },
    {
      q: "How do I choose the correct size for Kurta Pajama or Kurta Shalwar?",
      a: "Our ready-to-wear ensembles follow standard regular executive fits. We recommend reviewing chest and shoulder measurements. Each garment includes generous seam allowance for minor bespoke alterations if required."
    },
    {
      q: "What fabric quality is used in the ready-to-wear Stitched collection?",
      a: "We use only superlative fabrics—including 100% Giza Cotton, luxury Egyptian spun silk blends, and dense wrinkle-resistant wash & wear—ensuring superior comfort, structural integrity, and regal drape."
    },
    {
      q: "Are the waistcoats suitable for formal wedding and Eid occasions?",
      a: "Yes, our bespoke-grade Waistcoats are engineered with structured shoulders, rich textured weaves, and metallic or mother-of-pearl button detailing, making them the ultimate centerpiece for formal gatherings and celebrations."
    },
    {
      q: "Can I inspect the stitched garments upon delivery before payment?",
      a: "Absolutely! Under our Allow To Open policy, you can inspect the quality and stitching finish of your parcel upon delivery before finalizing payment."
    },
    {
      q: "What is the return and exchange policy for ready-to-wear stitched items?",
      a: "We offer a 7-day hassle-free return and exchange policy. Garments must remain unworn, unwashed, and with all original brand tags intact."
    }
  ];

  const isStitchedPage = ["stitched", "kurta-pajama", "kurta-shalwar", "waistcoat"].includes(selectedCategory);
  const faqs = isStitchedPage ? stitchedFaqs : generalFaqs;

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
