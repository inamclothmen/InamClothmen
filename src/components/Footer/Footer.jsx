import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Award,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigationStore } from "../../store/useNavigationStore";

export default function Footer({ onSelectCategory }) {
  const [email, setEmail] = useState("");
  const [signedOk, setSignedOk] = useState(false);
  const [expandedSections, setExpandedSections] = useState({});
  const footerRef = useRef(null);

  const { tree, fetchNavigation } = useNavigationStore();

  useEffect(() => {
    fetchNavigation();
  }, [fetchNavigation]);

  const toggleSection = (id) => {
    setExpandedSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Dynamically mirrors the exact Navbar navigation structure in real-time
  const dynamicNavStructure = useMemo(() => {
    const baseNav = [{ label: "Home", id: "all", hasChildren: false }];

    if (tree) {
      const shopByCollection = {
        ...tree.unstitched,
        label: "Shop By Collection",
        id: "shop_by_collection",
        hasChildren: true,
      };

      const topNavBefore = (tree.topNav || []).filter(
        (item) => item.order <= 3
      );
      const topNavAfter = (tree.topNav || []).filter(
        (item) => item.order > 3
      );

      baseNav.push(
        shopByCollection,
        ...topNavBefore,
        tree.unstitched,
        tree.stitched,
        ...topNavAfter
      );
    } else {
      // Fallback matching exact Navbar
      baseNav.push(
        {
          label: "Shop By Collection",
          id: "shop_by_collection",
          hasChildren: true,
          columns: [
            {
              title: "Cotton",
              items: [
                { label: "Cotton Plain", id: "cotton-plain" },
                { label: "Embroidered Cotton", id: "cotton-embroidered" },
                { label: "Riwaz Embroidery", id: "riwaz-embroidery" },
              ],
            },
            {
              title: "Boski",
              items: [
                { label: "Plain Boski", id: "plain-boski" },
                { label: "Boski Embroidered", id: "boski-embroidered" },
              ],
            },
            {
              title: "Wash & Wear",
              items: [
                { label: "Plain Wash & Wear", id: "plain-wash-wear" },
                { label: "Embroidered Wash & Wear", id: "embroidered-wash-wear" },
              ],
            },
          ],
        },
        { label: "White Collection", id: "white-collection", hasChildren: false },
        { label: "New Arrivals", id: "new-arrivals", hasChildren: false },
        { label: "Sale & Discount", id: "sale-discount", hasChildren: false },
        {
          label: "Unstitched",
          id: "unstitched",
          hasChildren: true,
          columns: [
            {
              title: "Cotton",
              items: [
                { label: "Cotton Plain", id: "cotton-plain" },
                { label: "Embroidered Cotton", id: "cotton-embroidered" },
                { label: "Riwaz Embroidery", id: "riwaz-embroidery" },
              ],
            },
            {
              title: "Boski",
              items: [
                { label: "Plain Boski", id: "plain-boski" },
                { label: "Boski Embroidered", id: "boski-embroidered" },
              ],
            },
            {
              title: "Wash & Wear",
              items: [
                { label: "Plain Wash & Wear", id: "plain-wash-wear" },
                { label: "Embroidered Wash & Wear", id: "embroidered-wash-wear" },
              ],
            },
          ],
        },
        {
          label: "Stitched",
          id: "stitched",
          hasChildren: true,
          columns: [
            {
              title: "Stitched",
              items: [
                { label: "Kurta Pajama", id: "kurta-pajama" },
                { label: "Kurta Shalwar", id: "kurta-shalwar" },
                { label: "Waistcoat", id: "waistcoat" },
              ],
            },
          ],
        },
        { label: "JJ Caps", id: "jj-caps", hasChildren: false },
        { label: "Boutique Work", id: "boutique-work", hasChildren: false },
        { label: "Ihrams", id: "ihrams", hasChildren: false }
      );
    }

    baseNav.push({ label: "Contact", id: "contact", hasChildren: false });

    // Deduplicate by ID
    const uniqueNav = [];
    const seenIds = new Set();
    for (const item of baseNav) {
      if (item && !seenIds.has(item.id)) {
        seenIds.add(item.id);
        uniqueNav.push(item);
      }
    }
    return uniqueNav;
  }, [tree]);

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
        className="bg-[#1C1B19] text-[#FAF8F5] pt-10 md:pt-16 pb-6 md:pb-8 border-t-4 border-[#C5A880]"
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
          className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7 md:gap-8 pb-8 md:pb-12 border-b border-stone-800"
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
            <div className="flex flex-col mb-3 md:mb-4">
              <span className="font-poppins text-white text-2xl md:text-3xl font-light tracking-[0.22em] leading-none select-none">
                INAM
              </span>
              <span className="font-poppins text-white text-[9px] md:text-[10px] font-semibold tracking-[0.35em] uppercase leading-none mt-2 md:mt-2.5 select-none">
                CLOTH MENS
              </span>
            </div>
            <p className="text-[0.62rem] font-poppins tracking-[0.35em] text-[#C5A880] uppercase mt-0.5 font-bold">
              Heritage Fabrics Since 1971
            </p>

            <p className="text-[11.5px] md:text-xs text-[#DDD2BE]/70 font-sans font-light leading-relaxed mt-2.5 md:mt-5">
              For over five decades, INAM has stood as a bastion of luxury
              menswear fabrics in India. Integrating long-staple Egyptian cotton
              weaves with the finest pure silk filaments, we craft fabrics for
              uncompromised executive posture, festive Eid gatherings, and royal
              traditional weddings.
            </p>

            <div className="flex items-center gap-3 mt-3 md:mt-6">
              <span
                className="p-1.5 md:p-2 bg-white/5 border border-white/10 rounded-lg text-[#C5A880]"
                title="India Quality Certified"
              >
                <Award className="w-4 h-4 md:w-5 md:h-5" />
              </span>
              <span
                className="p-1.5 md:p-2 bg-white/5 border border-white/10 rounded-lg text-[#C5A880]"
                title="100% Genuine Fabric"
              >
                <ShieldCheck className="w-4 h-4 md:w-5 md:h-5" />
              </span>
            </div>
          </motion.div>

          {/* Column 2: Quick Links (Dynamically Synchronized with Navbar) */}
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
            <span className="text-[0.68rem] font-poppins tracking-widest text-[#C5A880] font-bold block mb-3 md:mb-4 uppercase">
              QUICK LINKS
            </span>
            <div className="flex flex-col gap-2.5 font-sans text-xs text-[#DDD2BE]/80">
              {dynamicNavStructure.map((navItem) => {
                const subItems =
                  navItem.hasChildren && navItem.columns
                    ? navItem.columns.flatMap((col) => col.items || [])
                    : [];

                if (subItems.length > 0) {
                  const isExpanded = !!expandedSections[navItem.id];
                  return (
                    <div key={navItem.id} className="flex flex-col w-full">
                      <button
                        onClick={() => toggleSection(navItem.id)}
                        className="hover:text-white transition-colors flex items-center justify-between w-full text-left bg-transparent border-none p-0 cursor-pointer outline-none font-sans text-xs text-[#DDD2BE]/80"
                      >
                        <span>{navItem.label}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-300 ${
                            isExpanded ? "rotate-180 text-white" : ""
                          }`}
                        />
                      </button>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: "easeInOut" }}
                            className="overflow-hidden flex flex-col gap-2 mt-2 ml-2.5 border-l border-stone-800 pl-3"
                          >
                            {subItems.map((sub) => (
                              <button
                                key={sub.id || sub.handle}
                                onClick={() =>
                                  onSelectCategory &&
                                  onSelectCategory(sub.id || sub.handle)
                                }
                                className="hover:text-white hover:translate-x-1 transition-all duration-200 block text-left bg-transparent border-none p-0 cursor-pointer outline-none font-sans text-[11px] text-[#DDD2BE]/60"
                              >
                                {sub.label}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }

                return (
                  <button
                    key={navItem.id}
                    onClick={() =>
                      onSelectCategory && onSelectCategory(navItem.id)
                    }
                    className="hover:text-white hover:underline transition-colors block text-left bg-transparent border-none p-0 cursor-pointer outline-none font-sans text-xs text-[#DDD2BE]/80"
                  >
                    {navItem.label}
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Column 3: Quick Contact (Compact 2-col on mobile) */}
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
            <span className="text-[0.68rem] font-poppins tracking-widest text-[#C5A880] font-bold block mb-3 md:mb-4 uppercase">
              QUICK CONTACT
            </span>
            <div className="flex flex-col gap-2.5 w-full font-sans text-xs text-[#DDD2BE]/80">
              {/* Contact links: Phone & Email */}
              <div className="flex flex-col gap-2.5 w-full">
                <a
                  href="tel:+918510809293"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#C5A880] shrink-0" />
                  <span>+91 8510809293</span>
                </a>
                <a
                  href="mailto:inamclothmen@gmail.com"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#C5A880] shrink-0" />
                  <span className="truncate">inamclothmen@gmail.com</span>
                </a>
              </div>

              {/* Address */}
              <div className="flex items-start gap-2 pt-2 border-t border-stone-800/80 md:border-0 md:pt-0 mt-1">
                <MapPin className="w-4 h-4 text-[#C5A880] shrink-0 mt-0.5" />
                <span className="leading-relaxed text-[11px] md:text-[11.5px]">
                  <strong className="text-white block font-medium">
                    INAM CLOTH EMPORIUM
                  </strong>
                  Proprietorship: AHTESHAM UL HUQ • Reg: 07AQVPH5618Q1ZX
                  <br />
                  A-86, NEW NO.A-68, SHOP NO.A-3, NOORANI MKT, KHUREJI KHAS, East Delhi - 110051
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
            <span className="text-[0.68rem] font-poppins tracking-widest text-[#C5A880] font-bold block mb-3 md:mb-4 uppercase">
              HERITAGE CORRESPONDENCE
            </span>
            <p className="text-[11.5px] md:text-xs text-[#DDD2BE]/70 font-sans font-light leading-relaxed mb-3 md:mb-4">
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
        <div className="max-w-7xl mx-auto px-4 md:px-8 pt-5 md:pt-8 pb-3 md:pb-4 border-t border-white/10 flex justify-center">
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
        <div className="max-w-7xl mx-auto px-4 md:px-8 pt-3 md:pt-4 pb-[76px] md:pb-8 flex flex-col md:flex-row items-center justify-between gap-4 md:gap-6 text-[10px] text-stone-500 font-poppins">
          <p className="text-center md:text-left">
            © 2026 INAM CLOTH EMPORIUM (AHTESHAM UL HUQ). ALL RIGHTS RESERVED.
            REG. NO: 07AQVPH5618Q1ZX.
          </p>

          <div className="flex gap-4 items-center">
            <span>COD AVAILABLE</span>
            <span>•</span>
            <span>EXPRESS SECURED</span>
            <span>•</span>
            <span>100% COTTON COMPLIANT</span>
          </div>
        </div>
      </footer>
    </>
  );
}
