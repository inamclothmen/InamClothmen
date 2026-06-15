import React, { useState } from "react";
import { StoreLocation } from "../types";
import { STORE_LOCATIONS } from "../data";
import { MapPin, Phone, Clock, Search, Navigation, Send, HelpCircle } from "lucide-react";

export default function StoreFinder() {
  const [selectedCity, setSelectedCity] = useState("all");
  const [directionRequestName, setDirectionRequestName] = useState("");
  const [directionPhone, setDirectionPhone] = useState("");
  const [successSent, setSuccessSent] = useState(false);

  const cities = ["all", "Karachi", "Lahore", "Islamabad", "Multan"];

  const filteredStores = STORE_LOCATIONS.filter((store) => {
    return selectedCity === "all" || store.city.toLowerCase() === selectedCity.toLowerCase();
  });

  const handleSendDirections = (e: React.FormEvent, storeName: string) => {
    e.preventDefault();
    if (!directionRequestName.trim() || !directionPhone.trim()) return;

    setSuccessSent(true);
    setTimeout(() => {
      setSuccessSent(false);
      setDirectionRequestName("");
      setDirectionPhone("");
    }, 3000);
  };

  return (
    <section className="py-16 md:py-24 bg-white border-t border-[#F0EAE1]" id="stores-locations-finder">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-12 md:mb-16">
          <span className="text-[0.65rem] md:text-xs font-sans tracking-[0.3em] text-[#C5A880] uppercase font-bold mb-2">
            PHYSICAL BRICK-AND-MORTAR PRESENCE
          </span>
          <h2 className="font-sans text-3xl md:text-5xl text-[#1C1B19] font-medium tracking-tight">
            INAM Flagship Lounges
          </h2>
          <div className="w-16 h-[2.5px] bg-[#C5A880] mt-4 mb-4"></div>
          <p className="text-[#5C564E] text-xs md:text-sm font-sans max-w-lg font-light leading-relaxed">
            Walk into our flagship boutique spaces to feel the weight of Chinese mulberry raw silk, touch Egyptian cotton yarns, and design custom suiting measurements with in-store tailor veterans.
          </p>
        </div>

        {/* City Filter toggling bar */}
        <div className="flex items-center justify-center gap-2 md:gap-4 flex-wrap mb-10 md:mb-12">
          {cities.map((city) => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className={`px-4.5 py-2.5 rounded-none border font-sans text-xs font-bold tracking-widest transition-all cursor-pointer ${
                selectedCity === city
                  ? "bg-[#1C1B19] text-white border-transparent shadow-none"
                  : "bg-[#FAF9F6] border-[#DDD2BE]/75 text-stone-600 hover:border-[#1C1B19] hover:bg-white"
              }`}
              id={`city-finder-tab-${city}`}
            >
              {city.toUpperCase() === "ALL" ? "ALL PAKISTAN OUTPOSTS" : city.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Grid display layout split (Stores on Left, direction tools on Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Block: Stores address catalog */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {filteredStores.map((store, i) => (
              <div
                key={store.name + i}
                className="p-6 bg-[#FAF9F6] border border-[#F0EAE1] hover:border-[#C5A880] rounded-none text-left flex flex-col md:flex-row justify-between items-start md:items-center gap-6 transition-all"
                id={`store-${store.city}-${i}`}
              >
                <div className="flex-1">
                  <span className="text-[0.62rem] font-sans text-[#C5A880] tracking-widest font-bold uppercase block mb-1.5">
                    {store.city} FLAGSHIP OUTPOST
                  </span>
                  
                  <h3 className="font-sans text-lg font-medium text-[#1C1B19] mb-3">
                    {store.name}
                  </h3>

                  <div className="flex flex-col gap-2.5 text-xs text-[#5C564E] font-sans font-light">
                    <p className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#C5A880] shrink-0 mt-0.5" />
                      <span>{store.address}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-[#C5A880]" />
                      <a href={`tel:${store.phone}`} className="hover:underline text-[#1C1B19] font-sans font-bold">
                        {store.phone}
                      </a>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#C5A880]" />
                      <span>{store.hours}</span>
                    </p>
                  </div>
                </div>

                {/* Micro CTA buttons */}
                <div className="flex flex-row md:flex-col gap-2 w-full md:w-auto">
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(store.address)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 md:flex-none px-4 py-2.5 bg-[#1C1B19] hover:bg-[#C5A880] text-white text-xs font-sans font-bold tracking-wider rounded-none transition-colors flex items-center justify-center gap-1.5 shadow-none text-center"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>LAUNCH MAP</span>
                  </a>
                  
                  <a
                    href={`tel:${store.phone}`}
                    className="flex-1 md:flex-none px-4 py-2.5 border border-[#DDD2BE] text-stone-700 hover:bg-white text-xs font-sans font-bold tracking-wider rounded-none transition-colors flex items-center justify-center gap-1.5 shadow-none text-center"
                  >
                    <span>CALL BOUTIQUE</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Right Block: Instant directions text service */}
          <div className="lg:col-span-5 bg-[#FAF9F6] border border-[#1C1B19] p-6 md:p-8 rounded-none text-left shadow-none relative overflow-hidden">
            <span className="w-1.5 h-12 bg-[#C5A880] absolute top-10 left-0"></span>
            
            <h3 className="font-sans text-xl font-medium text-[#1C1B19] mb-2 pl-3">
              SMS Me Boutique Directions
            </h3>
            
            <p className="text-xs text-[#5C564E] leading-relaxed mb-6 pl-3 font-sans font-light">
              Submit your mobile number below and we'll send the location links and contact numbers for the nearest INAM outlet to your phone via SMS instantly.
            </p>

            <form onSubmit={(e) => handleSendDirections(e, "Nearest Store")} className="flex flex-col gap-4">
              <div>
                <label className="text-[0.62rem] font-sans font-bold text-[#1C1B19] uppercase tracking-wider block mb-1">
                  CUSTOMER NAME
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mian Shebaz"
                  value={directionRequestName}
                  onChange={(e) => setDirectionRequestName(e.target.value)}
                  className="w-full bg-white border border-[#DDD2BE] rounded-none px-3.5 py-2.5 text-xs font-sans focus:outline-none focus:border-[#C5A880]"
                />
              </div>

              <div>
                <label className="text-[0.62rem] font-sans font-bold text-[#1C1B19] uppercase tracking-wider block mb-1">
                  PAKISTANI MOBILE NUMBER
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 03211234567"
                  value={directionPhone}
                  onChange={(e) => setDirectionPhone(e.target.value)}
                  className="w-full bg-white border border-[#DDD2BE] rounded-none px-3.5 py-2.5 text-xs font-sans focus:outline-none focus:border-[#C5A880]"
                />
              </div>

              {successSent && (
                <p className="p-3 bg-green-50 text-green-600 font-sans text-center text-xs rounded-none border border-green-200">
                  ✓ Directions bundle SMS queued and sent! Check your smartphone shortly.
                </p>
              )}

              <button
                type="submit"
                disabled={successSent}
                className="w-full py-3.5 bg-[#1C1B19] hover:bg-[#C5A880] text-white text-xs font-sans font-bold tracking-widest rounded-none transition-all shadow-none flex items-center justify-center gap-2 cursor-pointer"
                id="submit-sms-directions"
              >
                <Send className="w-4 h-4" />
                <span>SEND OUTPOST LOCATION SHEETS</span>
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-[#DDD2BE]/60 flex items-start gap-3 text-xs text-[#8A847A] font-sans">
              <HelpCircle className="w-5 h-5 text-[#C5A880] shrink-0 mt-0.5" />
              <div>
                <strong>Boutette tailored assistance?</strong>
                <p className="font-light mt-0.5">Need custom cuts (e.g., 5-6 meters suits)? Give us a call or contact our custom design desk on WhatsApp.</p>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
