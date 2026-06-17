import React from "react";
import { Phone, Instagram, Youtube, MessageCircle } from "lucide-react";

export default function TopHeaderBar() {
  return (
    <div className="w-full bg-[#1C1B19] text-[#C5A880] py-2 px-4 text-xs font-poppins z-[100] relative border-b border-[#2A2926]">
      <div className="max-w-[1600px] mx-auto flex items-center justify-center md:justify-between">
        
        {/* Desktop Left / Mobile Hidden: Phone Number */}
        <div className="hidden md:flex items-center gap-2">
          <Phone className="w-3.5 h-3.5" />
          <a
            href="tel:+918510809293"
            className="hover:text-white transition-colors duration-300 tracking-wider font-medium"
            title="Call Us"
          >
            +91 8510809293
          </a>
        </div>

        {/* Right Side Socials (Centered on Mobile) */}
        <div className="flex items-center gap-6">
          {/* Mobile Only Call Icon */}
          <a
            href="tel:+918510809293"
            className="flex md:hidden items-center gap-1.5 hover:text-white transition-colors duration-300"
            title="Call Us"
          >
            <Phone className="w-[18px] h-[18px]" />
          </a>
          
          <a
            href="https://wa.me/918510809293"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-white transition-colors duration-300"
            title="WhatsApp"
          >
            <MessageCircle className="w-[18px] h-[18px] md:w-3.5 md:h-3.5" />
            <span className="hidden md:inline tracking-wider uppercase font-semibold text-[10px]">WhatsApp</span>
          </a>
          
          <div className="w-[1px] h-3 bg-[#C5A880]/30 hidden md:block"></div>

          <a
            href="https://www.instagram.com/inamclothmen"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-white transition-colors duration-300"
            title="Instagram"
          >
            <Instagram className="w-[18px] h-[18px] md:w-3.5 md:h-3.5" />
            <span className="hidden md:inline tracking-wider uppercase font-semibold text-[10px]">Instagram</span>
          </a>

          <div className="w-[1px] h-3 bg-[#C5A880]/30 hidden md:block"></div>

          <a
            href="https://www.youtube.com/@inamcloths"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-white transition-colors duration-300"
            title="YouTube"
          >
            <Youtube className="w-[18px] h-[18px] md:w-3.5 md:h-3.5" />
            <span className="hidden md:inline tracking-wider uppercase font-semibold text-[10px]">YouTube</span>
          </a>
        </div>
        
      </div>
    </div>
  );
}
