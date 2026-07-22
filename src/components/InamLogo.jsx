import React from "react";
import logoImg from "../assets/images/inam_logo.webp";

/**
 * INAM Premium Men's Clothing Official Logo Component
 * Renders the uploaded INAM Cloth Mens logo image.
 */
export default function InamLogo({
  className = "w-[200px] h-[96px]",
  variant = "light",
  showBorder = true
}) {
  return (
    <div 
      className={`inline-flex items-center justify-center select-none ${className} transition-colors duration-300`} 
      id="inam-brand-logo"
    >
      <img
        src={logoImg}
        alt="INAM Cloth Mens"
        width="200"
        height="96"
        loading="eager"
        fetchPriority="high"
        decoding="sync"
        className={`w-full h-full object-contain ${variant === "dark" ? "invert brightness-200" : ""}`}
        referrerPolicy="no-referrer"
      />
    </div>
  );
}

