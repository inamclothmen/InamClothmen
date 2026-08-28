import React from "react";
import { ShieldCheck } from "lucide-react";

export default function BusinessInfoCard({ className = "" }) {
  return (
    <div
      className={`bg-white p-6 md:p-8 rounded-3xl border border-[#F0EAE1] shadow-2xs font-poppins ${className}`}
    >
      {/* Card Header */}
      <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-stone-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#FAF9F6] border border-[#F0EAE1] flex items-center justify-center text-[#C5A880] shrink-0">
            <ShieldCheck size={16} />
          </div>
          <div className="min-w-0">
            <span className="text-[8.5px] sm:text-[9.5px] font-bold tracking-[0.2em] sm:tracking-[0.25em] text-[#C5A880] uppercase block leading-none truncate">
              GOVERNMENT REGISTERED
            </span>
            <h3 className="text-xs md:text-sm font-semibold text-[#1C1B19] tracking-tight mt-1 truncate">
              Official Business Information
            </h3>
          </div>
        </div>
        <span className="whitespace-nowrap shrink-0 text-[9px] sm:text-[10px] font-bold tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60 uppercase">
          Active / Regular
        </span>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 text-left">
        <div>
          <span className="text-[10px] font-bold tracking-wider text-[#C5A880] uppercase block mb-0.5">
            LEGAL NAME
          </span>
          <span className="text-xs font-semibold text-[#1C1B19] font-poppins">
            AHTESHAM UL HUQ
          </span>
        </div>

        <div>
          <span className="text-[10px] font-bold tracking-wider text-[#C5A880] uppercase block mb-0.5">
            TRADE NAME
          </span>
          <span className="text-xs font-semibold text-[#1C1B19] font-poppins">
            INAM CLOTH EMPORIUM
          </span>
        </div>

        <div>
          <span className="text-[10px] font-bold tracking-wider text-[#C5A880] uppercase block mb-0.5">
            BUSINESS TYPE
          </span>
          <span className="text-xs font-medium text-stone-700 font-sans">
            Proprietorship
          </span>
        </div>

        <div>
          <span className="text-[10px] font-bold tracking-wider text-[#C5A880] uppercase block mb-0.5">
            REGISTRATION TYPE
          </span>
          <span className="text-xs font-medium text-stone-700 font-sans">
            Regular
          </span>
        </div>

        <div className="sm:col-span-2 lg:col-span-2">
          <span className="text-[10px] font-bold tracking-wider text-[#C5A880] uppercase block mb-0.5">
            REGISTRATION NUMBER (GSTIN)
          </span>
          <span className="text-xs font-mono font-bold text-[#1C1B19] tracking-wider bg-[#FAF9F6] px-2.5 py-1 rounded-lg border border-[#F0EAE1] inline-block">
            07AQVPH5618Q1ZX
          </span>
        </div>

        <div className="col-span-1 sm:col-span-2 lg:col-span-3 pt-3 border-t border-stone-100">
          <span className="text-[10px] font-bold tracking-wider text-[#C5A880] uppercase block mb-1">
            PRINCIPAL PLACE OF BUSINESS / REGISTERED ADDRESS
          </span>
          <p className="text-xs text-[#1C1B19] font-sans font-normal leading-relaxed">
            A-86, NEW NO.A-68, SHOP NO.A-3, NOORANI MKT, KHUREJI KHAS, East
            Delhi, Delhi - 110051
          </p>
        </div>
      </div>
    </div>
  );
}
