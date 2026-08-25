import React, { useState, useMemo } from "react";
import { X, Sparkles, ArrowRight, ArrowLeft, RefreshCw } from "lucide-react";
import { Product, WizardState } from "../types";
import { useProducts } from "../hooks/useProducts";

interface VirtualConciergeProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number, color: { name: string; hex: string }) => void;
}

const INITIAL_WIZARD_STATE: WizardState = {
  occasion: "",
  finish: "",
  colorPreference: "",
  budget: ""
};

export default function VirtualConcierge({
  isOpen,
  onClose,
  onSelectProduct,
  onAddToCart
}: VirtualConciergeProps) {
  const { products } = useProducts();
  const allProducts: Product[] = (products as Product[]) || [];

  const [step, setStep] = useState(1);
  const [selections, setSelections] = useState<WizardState>(INITIAL_WIZARD_STATE);

  if (!isOpen) return null;

  const totalSteps = 4;

  const handleSelectOption = (key: keyof WizardState, value: string) => {
    setSelections((prev) => ({
      ...prev,
      [key]: value
    }));
    // Auto-advance step
    if (step < totalSteps) {
      setStep((prev) => prev + 1);
    }
  };

  const resetWizard = () => {
    setSelections(INITIAL_WIZARD_STATE);
    setStep(1);
  };

  // 3. ANALYZE AND CALCULATE PERFECT MATCHES
  const matches = useMemo(() => {
    if (step <= totalSteps && !selections.occasion && !selections.finish) return [];

    return allProducts.filter((product: Product) => {
      let score = 0;

      // Occasion Matchers
      if (selections.occasion === "wedding") {
        if (product.category === "bosky" || product.id === "giza-100") score += 3;
      } else if (selections.occasion === "boardroom") {
        if (product.category === "washwear" || product.id === "giza-100") score += 3;
      } else if (selections.occasion === "summer") {
        if (product.id === "turkish-breeze") score += 3;
        if (product.category === "cotton") score += 2;
      }

      // Finish / Feel Matchers
      if (selections.finish === "stiff") {
        if (product.id === "giza-100" || product.id === "imperial-latha") score += 3;
      } else if (selections.finish === "flowing") {
        if (product.category === "bosky" || product.id === "royal-peshawari") score += 3;
      } else if (selections.finish === "lightweight") {
        if (product.id === "turkish-breeze" || product.id === "heritage-bosky-6") score += 3;
      }

      // Color Matches (Check hex approximations or color names)
      if (selections.colorPreference === "light") {
        const hasWhite = product.colors?.some(
          (c) => c.name.toLowerCase().includes("white") || c.name.toLowerCase().includes("ivory") || c.name.toLowerCase().includes("cream")
        );
        if (hasWhite) score += 2;
      } else if (selections.colorPreference === "dark") {
        const hasDark = product.colors?.some(
          (c) => c.name.toLowerCase().includes("black") || c.name.toLowerCase().includes("charcoal") || c.name.toLowerCase().includes("blue")
        );
        if (hasDark) score += 2;
      } else if (selections.colorPreference === "beiges") {
        const hasEarth = product.colors?.some(
          (c) => c.name.toLowerCase().includes("sand") || c.name.toLowerCase().includes("champagne") || c.name.toLowerCase().includes("amber")
        );
        if (hasEarth) score += 2;
      }

      // Budget Matches
      if (selections.budget === "premium") {
        if (product.price >= 10000) score += 3;
      } else if (selections.budget === "economy") {
        if (product.price < 10000) score += 3;
      }

      // We only return it if it matches at least some score criteria
      return score >= 4;
    }).sort((a, b) => (b.rating || 0) - (a.rating || 0)); // sort highest rated first
  }, [allProducts, selections, step]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1B19]/80 backdrop-blur-md flex items-center justify-center p-4"
      id="concierge-assistant-modal"
    >
      <div className="bg-white rounded-none w-full max-w-2xl h-[560px] md:h-[620px] shadow-none overflow-hidden flex flex-col justify-between border border-[#1C1B19] animate-scaleIn">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-[#F0EAE1] flex items-center justify-between bg-[#1C1B19] text-white">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#C5A880] animate-pulse" />
            <div>
              <h2 className="font-sans text-lg md:text-xl font-medium tracking-wide">
                Virtual Fabric Concierge
              </h2>
              <p className="text-[0.62rem] text-[#DDD2BE] font-sans tracking-widest uppercase">
                Step-by-Step Styling Assistant
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-none hover:bg-white/10 text-white/80 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Progression indicators */}
        <div className="bg-[#FAF9F6] px-6 py-3 border-b border-[#F0EAE1] flex items-center justify-between">
          <div className="flex gap-1.5 flex-1 max-w-[160px]">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-none flex-1 transition-all duration-300 ${
                  i < step ? "bg-[#C5A880]" : "bg-stone-200"
                }`}
              />
            ))}
          </div>
          <span className="text-[0.65rem] font-sans text-[#8A847A] font-bold uppercase">
            Step {step} of {totalSteps}
          </span>
        </div>

        {/* 2. BODY CONTENT PANEL */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 flex flex-col justify-center">
          
          {/* STEP 1: Occasion Selection */}
          {step === 1 && (
            <div className="animate-fadeIn">
              <h3 className="font-sans text-xl md:text-2xl text-[#1C1B19] text-center font-medium mb-6">
                What is the primary occasion for your suit?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => handleSelectOption("occasion", "summer")}
                  className={`p-5 rounded-none border text-center transition-all ${
                    selections.occasion === "summer"
                      ? "border-[#C5A880] bg-[#FAF3E7] shadow-none"
                      : "border-[#DDD2BE]/75 bg-white hover:border-[#1C1B19]"
                  }`}
                >
                  <p className="text-sm font-bold text-[#1C1B19]">Casual Summer Wear</p>
                  <p className="text-xs text-[#5C564E] font-light mt-1">Lightweight breathability for daily heat</p>
                </button>
                <button
                  onClick={() => handleSelectOption("occasion", "boardroom")}
                  className={`p-5 rounded-none border text-center transition-all ${
                    selections.occasion === "boardroom"
                      ? "border-[#C5A880] bg-[#FAF3E7] shadow-none"
                      : "border-[#DDD2BE]/75 bg-white hover:border-[#1C1B19]"
                  }`}
                >
                  <p className="text-sm font-bold text-[#1C1B19]">Executive Boardroom</p>
                  <p className="text-xs text-[#5C564E] font-light mt-1">Wrinkle-free posture for power presentations</p>
                </button>
                <button
                  onClick={() => handleSelectOption("occasion", "wedding")}
                  className={`p-5 rounded-none border text-center transition-all ${
                    selections.occasion === "wedding"
                      ? "border-[#C5A880] bg-[#FAF3E7] shadow-none"
                      : "border-[#DDD2BE]/75 bg-white hover:border-[#1C1B19]"
                  }`}
                >
                  <p className="text-sm font-bold text-[#1C1B19]">Elite Wedding / Eid</p>
                  <p className="text-xs text-[#5C564E] font-light mt-1">Luminous pure silks and royal standard cottons</p>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Finish/Feel Preference */}
          {step === 2 && (
            <div className="animate-fadeIn">
              <h3 className="font-sans text-xl md:text-2xl text-[#1C1B19] text-center font-medium mb-6">
                Which textile hand-feel and body fall do you prefer?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => handleSelectOption("finish", "stiff")}
                  className={`p-5 rounded-none border text-center transition-all ${
                    selections.finish === "stiff"
                      ? "border-[#C5A880] bg-[#FAF3E7] shadow-none"
                      : "border-[#DDD2BE]/75 bg-white hover:border-[#1C1B19]"
                  }`}
                >
                  <p className="text-sm font-bold text-[#1C1B19]">Crisp & Stiff Finish</p>
                  <p className="text-xs text-[#5C564E] font-light mt-1">Traditional starch-loving posture holds creases</p>
                </button>
                <button
                  onClick={() => handleSelectOption("finish", "flowing")}
                  className={`p-5 rounded-none border text-center transition-all ${
                    selections.finish === "flowing"
                      ? "border-[#C5A880] bg-[#FAF3E7] shadow-none"
                      : "border-[#DDD2BE]/75 bg-white hover:border-[#1C1B19]"
                  }`}
                >
                  <p className="text-sm font-bold text-[#1C1B19]">Soft, Fluid Drape-fall</p>
                  <p className="text-xs text-[#5C564E] font-light mt-1">Drapes satisfyingly, heavy luxury silk fall</p>
                </button>
                <button
                  onClick={() => handleSelectOption("finish", "lightweight")}
                  className={`p-5 rounded-none border text-center transition-all ${
                    selections.finish === "lightweight"
                      ? "border-[#C5A880] bg-[#FAF3E7] shadow-none"
                      : "border-[#DDD2BE]/75 bg-white hover:border-[#1C1B19]"
                  }`}
                >
                  <p className="text-sm font-bold text-[#1C1B19]">Super Fine & Airy</p>
                  <p className="text-xs text-[#5C564E] font-light mt-1">Extremely light weights for sub-continental heat</p>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Color Paradigm */}
          {step === 3 && (
            <div className="animate-fadeIn">
              <h3 className="font-sans text-xl md:text-2xl text-[#1C1B19] text-center font-medium mb-6">
                What is your color tone paradigm?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => handleSelectOption("colorPreference", "light")}
                  className={`p-5 rounded-none border text-center transition-all ${
                    selections.colorPreference === "light"
                      ? "border-[#C5A880] bg-[#FAF3E7] shadow-none"
                      : "border-[#DDD2BE]/75 bg-white hover:border-[#1C1B19]"
                  }`}
                >
                  <p className="text-sm font-bold text-[#1C1B19]">Pristine Lights</p>
                  <p className="text-xs text-[#5C564E] font-light mt-1">Brilliant white, creamy ivory, traditional alabasters</p>
                </button>
                <button
                  onClick={() => handleSelectOption("colorPreference", "dark")}
                  className={`p-5 rounded-none border text-center transition-all ${
                    selections.colorPreference === "dark"
                      ? "border-[#C5A880] bg-[#FAF3E7] shadow-none"
                      : "border-[#DDD2BE]/75 bg-white hover:border-[#1C1B19]"
                  }`}
                >
                  <p className="text-sm font-bold text-[#1C1B19]">Executive Dark Tones</p>
                  <p className="text-xs text-[#5C564E] font-light mt-1">Onyx black, deep Royal indigo, slate charcoal</p>
                </button>
                <button
                  onClick={() => handleSelectOption("colorPreference", "beiges")}
                  className={`p-5 rounded-none border text-center transition-all ${
                    selections.colorPreference === "beiges"
                      ? "border-[#C5A880] bg-[#FAF3E7] shadow-none"
                      : "border-[#DDD2BE]/75 bg-white hover:border-[#1C1B19]"
                  }`}
                >
                  <p className="text-sm font-bold text-[#1C1B19]">Warm Earths & Pastels</p>
                  <p className="text-xs text-[#5C564E] font-light mt-1">Mint, sand dunes, champagne shades & browns</p>
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Budget */}
          {step === 4 && (
            <div className="animate-fadeIn">
              <h3 className="font-sans text-xl md:text-2xl text-[#1C1B19] text-center font-medium mb-6">
                What is your estimated fabric suiting budget?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={() => handleSelectOption("budget", "economy")}
                  className={`p-6 rounded-none border text-center transition-all ${
                    selections.budget === "economy"
                      ? "border-[#C5A880] bg-[#FAF3E7] shadow-none"
                      : "border-[#DDD2BE]/75 bg-white hover:border-[#1C1B19]"
                  }`}
                >
                  <p className="text-sm font-bold text-[#1C1B19]">Executive Luxury (Under Rs. 10k)</p>
                  <p className="text-xs text-[#5C564E] font-light mt-1">Incredible fabrics representing fine value</p>
                </button>
                <button
                  onClick={() => handleSelectOption("budget", "premium")}
                  className={`p-6 rounded-none border text-center transition-all ${
                    selections.budget === "premium"
                      ? "border-[#C5A880] bg-[#FAF3E7] shadow-none"
                      : "border-[#DDD2BE]/75 bg-white hover:border-[#1C1B19]"
                  }`}
                >
                  <p className="text-sm font-bold text-[#1C1B19]">Imperial Sovereignty (Rs. 10k - 30k)</p>
                  <p className="text-xs text-[#5C564E] font-light mt-1">Premium Egyptian Cottons, heavy Mulberry pure silks</p>
                </button>
              </div>
            </div>
          )}

          {/* SHOW SUITABLE RESULTS PANEL: After Step 4 is matched */}
          {step === 4 && selections.budget && (
            <div className="animate-fadeIn py-2 flex-1 flex flex-col items-center">
              <h3 className="font-sans text-xl text-[#1C1B19] text-center font-medium mb-4">
                We Found {matches.length} Perfect Heritage Recommendations Added For You!
              </h3>

              {matches.length === 0 ? (
                <div className="text-center py-6 bg-[#FAF9F6] rounded-none border border-dashed border-[#DDD2BE] p-6 max-w-md">
                  <p className="text-sm text-[#8A847A] font-sans">
                    No extreme custom limits hit. We've matched you with our flagship <strong>Egyptian Supreme Giza 100</strong>!
                  </p>
                  <button
                    onClick={() => {
                      const fallbackProd = allProducts.find((p: Product) => p.id === "giza-100");
                      if (fallbackProd) onSelectProduct(fallbackProd);
                      onClose();
                    }}
                    className="mt-4 px-4 py-2 bg-[#1C1B19] text-white text-xs font-sans rounded-none"
                  >
                    View Flagship Cotton
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3 w-full max-h-[220px] overflow-y-auto px-1.5 py-1">
                  {matches.map((product) => (
                    <div
                      key={product.id}
                      onClick={() => {
                        onSelectProduct(product);
                        onClose();
                      }}
                      className="p-3 bg-[#FAF9F6] border border-[#F0EAE1] hover:border-[#C5A880] rounded-none flex items-center justify-between gap-4 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-12 h-16 object-cover rounded-none"
                        />
                        <div className="text-left">
                          <p className="text-xs font-sans text-[#C5A880] uppercase tracking-wider">{product.category}</p>
                          <p className="text-xs font-sans font-semibold text-[#1C1B19]">{product.name}</p>
                          <p className="text-[10px] text-[#8A847A] font-sans">Verified rating: {product.rating || 5} ★</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-sans font-bold">Rs. {product.price.toLocaleString()}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddToCart(product, 1, product.colors?.[0] || { name: "Default", hex: "#000000" });
                          }}
                          className="p-1 px-2.5 bg-[#C5A880] text-white rounded-none text-[10px] font-sans hover:bg-[#1C1B19] transition-colors"
                        >
                          Add to luggage
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3. MODAL ACTION FOOTER */}
        <div className="p-4 md:p-5 border-t border-[#F0EAE1] bg-[#FAF9F6] flex items-center justify-between">
          <div>
            {step > 1 && (
              <button
                onClick={() => setStep((prev) => prev - 1)}
                className="px-4 py-2 text-xs font-sans text-[#1C1B19] hover:text-[#C5A880] flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>BACK</span>
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <button
               onClick={resetWizard}
               className="px-3.5 py-2 border border-[#DDD2BE] text-[#8A847A] hover:text-[#1C1B19] rounded-none text-xs font-sans transition-colors flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              <span>RESET</span>
            </button>

            {step < totalSteps && (
              <button
                onClick={() => setStep((prev) => prev + 1)}
                className="px-4 py-2 bg-[#1C1B19] text-white hover:bg-[#C5A880] rounded-none text-xs font-sans tracking-wider flex items-center gap-1 transition-colors"
              >
                <span>SKIP STEP</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
