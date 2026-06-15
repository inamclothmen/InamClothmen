import React from "react";
import { ShieldCheck, Award, Zap } from "lucide-react";

export default function FeatureIconsSection() {
  const highlights = [
    {
      icon: <ShieldCheck className="w-6 h-6 text-[#C5A880]" />,
      title: "100% Genuine Guarantee",
      desc: "Autographed premium fabrics sourced with rigorous original inspections."
    },
    {
      icon: <Award className="w-6 h-6 text-[#C5A880]" />,
      title: "Unstitched Standard Cut",
      desc: "Generous 4.5 Meter suit lengths matching custom tailoring frames easily."
    },
    {
      icon: <Zap className="w-6 h-6 text-[#C5A880]" />,
      title: "Swift Insured Delivery",
      desc: "Dispatched in under 24 hours with secure real-time shipment codes globally."
    }
  ];

  return (
    <div className="w-full bg-[#FAF3E7] border-t border-b border-[#EADFC7] py-8 px-4 md:px-8" id="aesthetic-feature-proposition-bar">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-[#DDD2BE]">
        {highlights.map((h, i) => (
          <div 
            key={i} 
            className="flex items-center gap-4 justify-start md:justify-center px-4 py-3 md:py-0 transition-all hover:translate-y-[-1px]"
          >
            <div className="p-2.5 bg-white text-[#C5A880] rounded-full border border-[#DDD2BE] shadow-xs flex-shrink-0">
              {h.icon}
            </div>
            <div>
              <p className="text-xs font-sans font-bold tracking-widest text-[#1C1B19] uppercase leading-tight select-none">
                {h.title}
              </p>
              <p className="text-[11px] text-[#5C564E] font-sans mt-1.5 font-light leading-relaxed select-none">
                {h.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
