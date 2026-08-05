import React, { useState, useRef } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Award,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Footer({ onSelectCategory }) {
  const [email, setEmail] = useState("");
  const [signedOk, setSignedOk] = useState(false);
  const [unstitchedExpanded, setUnstitchedExpanded] = useState(false);
  const [stitchedExpanded, setStitchedExpanded] = useState(false);
  const footerRef = useRef(null);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    setSignedOk(true);
    setEmail("");
    setTimeout(() => {
      setSignedOk(false);
    }, 4500);
  };

  return (
    <>
      <footer
        ref={footerRef}
        className="bg-[#1C1B19] text-[#FAF8F5] pt-16 pb-8 border-t-4 border-[#C5A880]"
        id="inam-brand-footer"
      >
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-10%" }}
          variants={{
            visible: { transition: { staggerChildren: 0.1 } },
            hidden: {},
          }}
          className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-8 pb-12 border-b border-stone-800"
        >
          {/* Column 1: Brand History */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 30 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.7, ease: "easeOut" },
              },
            }}
            className="flex flex-col items-start text-left"
          >
            <div className="flex flex-col mb-4">
              <span className="font-poppins text-white text-3xl font-light tracking-[0.22em] leading-none select-none">
                INAM
              </span>
              <span className="font-poppins text-white text-[10px] font-semibold tracking-[0.35em] uppercase leading-none mt-2.5 select-none">
                CLOTH MENS
              </span>
            </div>
            <p className="text-[0.62rem] font-poppins tracking-[0.35em] text-[#C5A880] uppercase mt-0.5 font-bold">
              Heritage Fabrics Since 1971
            </p>

            <p className="text-xs text-[#DDD2BE]/70 font-sans font-light leading-relaxed mt-5">
              For over five decades, INAM has stood as a bastion of luxury
              menswear fabrics in India. Integrating long-staple Egyptian cotton
              weaves with the finest pure silk filaments, we craft fabrics for
              uncompromised executive posture, festive Eid gatherings, and royal
              traditional weddings.
            </p>

            <div className="flex items-center gap-3 mt-6">
              <span
                className="p-2 bg-white/5 border border-white/10 rounded-lg text-[#C5A880]"
                title="India Quality Certified"
              >
                <Award className="w-5 h-5" />
              </span>
              <span
                className="p-2 bg-white/5 border border-white/10 rounded-lg text-[#C5A880]"
                title="100% Genuine Fabric"
              >
                <ShieldCheck className="w-5 h-5" />
              </span>
            </div>
          </motion.div>

          {/* Column 2: Quick Links */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 30 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.7, ease: "easeOut" },
              },
            }}
            className="flex flex-col items-start text-left"
          >
            <span className="text-[0.68rem] font-poppins tracking-widest text-[#C5A880] font-bold block mb-4 uppercase">
              QUICK LINKS
            </span>
            <div className="flex flex-col gap-2.5 font-sans text-xs text-[#DDD2BE]/80">
              <button
                onClick={() => onSelectCategory && onSelectCategory("all")}
                className="hover:text-white hover:underline transition-colors block text-left bg-transparent border-none p-0 cursor-pointer outline-none font-sans text-xs text-[#DDD2BE]/80"
              >
                Home
              </button>
              <button
                onClick={() =>
                  onSelectCategory && onSelectCategory("white-collection")
                }
                className="hover:text-white hover:underline transition-colors block text-left bg-transparent border-none p-0 cursor-pointer outline-none font-sans text-xs text-[#DDD2BE]/80"
              >
                White Collection
              </button>
              <button
                onClick={() =>
                  onSelectCategory && onSelectCategory("boutique-work")
                }
                className="hover:text-white hover:underline transition-colors block text-left bg-transparent border-none p-0 cursor-pointer outline-none font-sans text-xs text-[#DDD2BE]/80"
              >
                Boutique Work
              </button>
              <button
                onClick={() =>
                  onSelectCategory && onSelectCategory("new-arrivals")
                }
                className="hover:text-white hover:underline transition-colors block text-left bg-transparent border-none p-0 cursor-pointer outline-none font-sans text-xs text-[#DDD2BE]/80"
              >
                New Arrivals
              </button>
              <button
                onClick={() =>
                  onSelectCategory && onSelectCategory("sale-discount")
                }
                className="hover:text-white hover:underline transition-colors block text-left bg-transparent border-none p-0 cursor-pointer outline-none font-sans text-xs text-[#DDD2BE]/80"
              >
                Sale / Discount
              </button>
              {/* Unstitched Dropdown Toggle */}
              <div className="flex flex-col w-full">
                <button
                  onClick={() => setUnstitchedExpanded(!unstitchedExpanded)}
                  className="hover:text-white transition-colors flex items-center justify-between w-full text-left bg-transparent border-none p-0 cursor-pointer outline-none font-sans text-xs text-[#DDD2BE]/80"
                >
                  <span>Unstitched Fabrics</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ${unstitchedExpanded ? "rotate-180 text-white" : ""}`}
                  />
                </button>

                <AnimatePresence>
                  {unstitchedExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="overflow-hidden flex flex-col gap-2.5 mt-2.5 ml-3 border-l border-stone-800 pl-3"
                    >
                      {[
                        { label: "Plain Cotton", handle: "cotton-plain" },
                        {
                          label: "Embroidered Cotton",
                          handle: "cotton-embroidered",
                        },
                        { label: "Plain Boski", handle: "plain-boski" },
                        {
                          label: "Embroidered Boski",
                          handle: "boski-embroidered",
                        },
                        {
                          label: "Plain Wash & Wear",
                          handle: "plain-wash-wear",
                        },
                        {
                          label: "Embroidered Wash & Wear",
                          handle: "embroidered-wash-wear",
                        },
                      ].map((item) => (
                        <button
                          key={item.handle}
                          onClick={() =>
                            onSelectCategory && onSelectCategory(item.handle)
                          }
                          className="hover:text-white hover:translate-x-1 transition-all duration-300 block text-left bg-transparent border-none p-0 cursor-pointer outline-none font-sans text-[11.5px] text-[#DDD2BE]/60"
                        >
                          {item.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Stitched Dropdown Toggle */}
              <div className="flex flex-col w-full">
                <button
                  onClick={() => setStitchedExpanded(!stitchedExpanded)}
                  className="hover:text-white transition-colors flex items-center justify-between w-full text-left bg-transparent border-none p-0 cursor-pointer outline-none font-sans text-xs text-[#DDD2BE]/80"
                >
                  <span>Stitched Collection</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ${stitchedExpanded ? "rotate-180 text-white" : ""}`}
                  />
                </button>

                <AnimatePresence>
                  {stitchedExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="overflow-hidden flex flex-col gap-2.5 mt-2.5 ml-3 border-l border-stone-800 pl-3"
                    >
                      {[
                        { label: "Kurta Pajama", handle: "kurta-pajama" },
                        { label: "Kurta Shalwar", handle: "kurta-shalwar" },
                        { label: "Waistcoat", handle: "waistcoat" },
                      ].map((item) => (
                        <button
                          key={item.handle}
                          onClick={() =>
                            onSelectCategory && onSelectCategory(item.handle)
                          }
                          className="hover:text-white hover:translate-x-1 transition-all duration-300 block text-left bg-transparent border-none p-0 cursor-pointer outline-none font-sans text-[11.5px] text-[#DDD2BE]/60"
                        >
                          {item.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                onClick={() =>
                  onSelectCategory && onSelectCategory("all-season-fabrics")
                }
                className="hover:text-white hover:underline transition-colors block text-left bg-transparent border-none p-0 cursor-pointer outline-none font-sans text-xs text-[#DDD2BE]/80"
              >
                All Season Fabrics
              </button>
              <button
                onClick={() =>
                  onSelectCategory && onSelectCategory("premium-suiting")
                }
                className="hover:text-white hover:underline transition-colors block text-left bg-transparent border-none p-0 cursor-pointer outline-none font-sans text-xs text-[#DDD2BE]/80"
              >
                Premium Suiting
              </button>
              <button
                onClick={() => onSelectCategory && onSelectCategory("ihrams")}
                className="hover:text-white hover:underline transition-colors block text-left bg-transparent border-none p-0 cursor-pointer outline-none font-sans text-xs text-[#DDD2BE]/80"
              >
                Ihrams
              </button>
              <button
                onClick={() => onSelectCategory && onSelectCategory("contact")}
                className="hover:text-white hover:underline transition-colors block text-left bg-transparent border-none p-0 cursor-pointer outline-none font-sans text-xs text-[#DDD2BE]/80"
              >
                Contact Us
              </button>
            </div>
          </motion.div>

          {/* Column 3: Quick Contact */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 30 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.7, ease: "easeOut" },
              },
            }}
            className="flex flex-col items-start text-left"
          >
            <span className="text-[0.68rem] font-poppins tracking-widest text-[#C5A880] font-bold block mb-4 uppercase">
              QUICK CONTACT
            </span>
            <div className="flex flex-col gap-3 font-sans text-xs text-[#DDD2BE]/80">
              <a
                href="tel:+918510809293"
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 text-[#C5A880]" />
                <span>+91 8510809293</span>
              </a>
              <a
                href="https://www.instagram.com/inamclothmen"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <span className="w-4 h-4 text-[#C5A880] flex items-center justify-center font-bold">
                  IG
                </span>
                <span>@inamclothmen</span>
              </a>
              <a
                href="https://www.youtube.com/@inamcloths"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <span className="w-4 h-4 text-[#C5A880] flex items-center justify-center font-bold">
                  YT
                </span>
                <span>@inamcloths</span>
              </a>
              <div className="flex items-start gap-2 mt-1">
                <MapPin className="w-4 h-4 text-[#C5A880] shrink-0 mt-0.5" />
                <span className="leading-relaxed text-[11.5px]">
                  <strong className="text-white block font-medium">
                    INAM CLOTH EMPORIUM
                  </strong>
                  Proprietorship: AHTESHAM UL HUQ
                  <br />
                  Reg. No: 07AQVPH5618Q1ZX
                  <br />
                  A-86, NEW NO.A-68, SHOP NO.A-3,
                  <br />
                  NOORANI MKT, KHUREJI KHAS,
                  <br />
                  East Delhi, Delhi - 110051
                </span>
              </div>
            </div>
          </motion.div>

          {/* Column 4: Newsletter & Exclusive updates */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 30 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.7, ease: "easeOut" },
              },
            }}
            className="flex flex-col items-start text-left"
          >
            <span className="text-[0.68rem] font-poppins tracking-widest text-[#C5A880] font-bold block mb-4 uppercase">
              HERITAGE CORRESPONDENCE
            </span>
            <p className="text-xs text-[#DDD2BE]/70 font-sans font-light leading-relaxed mb-4">
              Register your email below to receive instant launches of winter
              unstitched catalog listings, exclusive holiday voucher packages,
              and bespoke tailored coordinate guides.
            </p>

            <form onSubmit={handleSubscribe} className="w-full">
              <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-lg p-1.5 focus-within:border-[#C5A880]">
                <input
                  type="email"
                  required
                  placeholder="Enter Email Address"
                  aria-label="Enter Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-transparent text-xs text-white placeholder-stone-500 flex-1 px-2 py-1.5 focus:outline-none"
                />
                <button
                  type="submit"
                  className="p-1.5 px-3 bg-[#C5A880] hover:bg-white text-white hover:text-stone-900 rounded font-poppins text-[9px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  JOIN
                </button>
              </div>
              {signedOk && (
                <p className="text-[10px] text-green-400 font-poppins mt-1.5">
                  ✓ Joined! Look out for pristine updates soon.
                </p>
              )}
            </form>
          </motion.div>
        </motion.div>

        {/* Premium Legal Navigation Row */}
        <div className="max-w-7xl mx-auto px-4 md:px-8 pt-8 pb-4 border-t border-white/10 flex justify-center">
          <nav aria-label="Legal Navigation">
            <ul className="flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-5 gap-y-2 text-xs font-poppins font-medium tracking-wider text-[#DDD2BE]/70">
              {[
                { id: "privacy-policy", label: "Privacy Policy" },
                { id: "terms-and-conditions", label: "Terms & Conditions" },
                { id: "shipping-policy", label: "Shipping Policy" },
                { id: "return-refund-policy", label: "Return & Refund Policy" },
                { id: "cancellation-policy", label: "Cancellation Policy" },
              ].map((link, idx) => (
                <React.Fragment key={link.id}>
                  {idx > 0 && (
                    <li
                      aria-hidden="true"
                      className="text-[#C5A880]/40 select-none text-[10px] hidden sm:inline"
                    >
                      •
                    </li>
                  )}
                  <li>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectCategory && onSelectCategory(link.id)
                      }
                      aria-label={`View ${link.label}`}
                      className="hover:text-[#C5A880] focus:text-[#C5A880] focus:outline-none focus:ring-1 focus:ring-[#C5A880]/50 rounded-xs transition-colors duration-200 cursor-pointer bg-transparent border-none p-0 text-xs font-medium tracking-wider text-[#DDD2BE]/70"
                    >
                      {link.label}
                    </button>
                  </li>
                </React.Fragment>
              ))}
            </ul>
          </nav>
        </div>

        {/* Decorative footer details */}
        <div className="max-w-7xl mx-auto px-4 md:px-8 pt-4 pb-[90px] md:pb-8 flex flex-col md:flex-row items-center justify-between gap-6 text-[10px] text-stone-500 font-poppins">
          <p className="text-center md:text-left">
            © 2026 INAM CLOTH EMPORIUM (AHTESHAM UL HUQ). ALL RIGHTS RESERVED.
            REG. NO: 07AQVPH5618Q1ZX.
          </p>

          <div className="flex gap-4 items-center">
            <span>COD AVAILABLE</span>
            <span>•</span>
            <span>TCS SECURED</span>
            <span>•</span>
            <span>100% COTTON COMPLIANT</span>
          </div>
        </div>
      </footer>
    </>
  );
}
