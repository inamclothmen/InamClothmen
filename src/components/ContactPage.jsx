import React from "react";
import { Mail, Phone, MapPin, MessageSquare, Clock } from "lucide-react";
import FAQSection from "./FAQSection";
import ContactForm from "./ContactForm";
import BusinessInfoCard from "./BusinessInfoCard";
import { motion } from "motion/react";

export default function ContactPage() {
  const mapAddressLink =
    "https://maps.google.com/?q=INAM+CLOTH+EMPORIUM,+A-86,+NEW+NO.A-68,+SHOP+NO.A-3,+NOORANI+MKT,+KIFRULI+KHAS,+East+Delhi,+Delhi+110051";

  return (
    <div className="w-full bg-[#FAF9F6] min-h-screen flex flex-col items-center pb-16">
      {/* 1. Page Header (No Image Banner) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-7xl mx-auto px-6 md:px-12 text-center w-full flex flex-col items-center pt-8 pb-12"
      >
        <span className="text-[10px] font-poppins tracking-[0.3em] text-[#C5A880] font-black uppercase mb-3 block">
          Client Relations & Official Directory
        </span>
        <h1 className="font-poppins text-4xl md:text-5xl font-medium tracking-tight mb-5 text-[#1C1B19]">
          Contact Us
        </h1>
        <div className="w-16 h-[2px] bg-[#C5A880] mb-5"></div>
        <p className="text-stone-600 text-sm font-sans font-light max-w-2xl mx-auto leading-relaxed mb-8">
          Whether you need assistance with custom measurements, bulk orders, or
          tracking an existing delivery, our concierge team is ready to assist
          you.
        </p>

        {/* Action Buttons Above Fold */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-2xl mx-auto">
          <a
            href="tel:+918130474881"
            className="w-full sm:w-auto bg-[#1C1B19] text-white hover:bg-[#C5A880] py-3.5 px-6 rounded-full font-poppins text-xs font-bold tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 shadow-md hover:shadow-xl hover:scale-105"
          >
            <Phone size={14} /> Call Now
          </a>
          <a
            href="https://wa.me/918510809293"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto bg-[#25D366] text-white hover:bg-[#128C7E] py-3.5 px-6 rounded-full font-poppins text-xs font-bold tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 shadow-md hover:shadow-xl hover:scale-105"
          >
            <MessageSquare size={14} /> WhatsApp
          </a>
          <a
            href={mapAddressLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto bg-white text-[#1C1B19] border border-[#1C1B19] hover:bg-stone-100 py-3.5 px-6 rounded-full font-poppins text-xs font-bold tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 shadow-sm hover:shadow-md hover:scale-105"
          >
            <MapPin size={14} /> Get Directions
          </a>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 w-full flex flex-col gap-12">
        {/* 2. Contact Information Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 font-poppins">
          {[
            {
              icon: MessageSquare,
              title: "WhatsApp Chat",
              detail: "+91 8510809293",
              link: "https://wa.me/918510809293",
            },
            {
              icon: Phone,
              title: "Helpline",
              detail: "+91 81304 74881",
              link: "tel:+918130474881",
            },
            {
              icon: Clock,
              title: "Business Hours",
              detail: "Sun-Sat: 10AM–8PM, Mon: Closed",
              link: "#",
            },
            {
              icon: MapPin,
              title: "Registered Address",
              detail:
                "A-86, NEW NO.A-68, SHOP NO.A-3, NOORANI MKT, KHUREJI KHAS, East Delhi, Delhi - 110051",
              link: mapAddressLink,
            },
          ].map((item, idx) => (
            <motion.a
              key={idx}
              href={item.link}
              target={
                item.title === "WhatsApp Chat" ||
                item.title === "Registered Address"
                  ? "_blank"
                  : "_self"
              }
              rel="noreferrer"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              whileHover={{
                y: -5,
                boxShadow: "0 12px 30px -5px rgba(28,27,25,0.06)",
              }}
              className="group bg-white p-6 rounded-2xl shadow-sm border border-[#F0EAE1] flex flex-col items-center text-center transition-all duration-300"
            >
              <div className="w-12 h-12 bg-[#FAF9F6] rounded-full flex items-center justify-center mb-4 group-hover:bg-[#1C1B19] transition-colors duration-300">
                <item.icon
                  size={20}
                  className="text-[#1C1B19] group-hover:text-white transition-colors duration-300"
                />
              </div>
              <h3 className="font-poppins text-[11px] tracking-widest text-[#C5A880] font-bold uppercase mb-2">
                {item.title}
              </h3>
              <p className="font-sans text-xs text-[#1C1B19] font-medium leading-snug">
                {item.detail}
              </p>
            </motion.a>
          ))}
        </div>

        {/* 3. Contact Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto w-full"
        >
          <ContactForm title="Send a Message" className="shadow-sm" />
        </motion.div>

        {/* 4. Official Business Registration Certificate Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto w-full"
        >
          <BusinessInfoCard className="shadow-sm" />
        </motion.div>

        {/* 5. Business Directory */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="w-full mt-4 mb-4"
        >
          <div className="text-center mb-8">
            <span className="text-[10px] font-poppins tracking-[0.3em] text-[#C5A880] font-black uppercase mb-2 block">
              Official Outposts & Channels
            </span>
            <h2 className="font-poppins text-2xl md:text-3xl text-[#1C1B19] font-medium tracking-tight">
              Business Directory
            </h2>
            <div className="w-12 h-[2px] bg-[#C5A880] mt-3.5 mx-auto"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "WhatsApp Support",
                detail: "+91 8510809293",
                desc: "Chat directly with our styling consultants for custom length selection.",
                link: "https://wa.me/918510809293",
                action: "Start Chat",
              },
              {
                title: "Email Support",
                detail: "Inamclothmen@gmail.com",
                desc: "Send us your custom measurements or bulk order queries.",
                link: "mailto:Inamclothmen@gmail.com",
                action: "Send Email",
              },
              {
                title: "Customer Care",
                detail: "+91 81304 74881",
                desc: "Call our flagship helpline for order changes or returns.",
                link: "tel:+918130474881",
                action: "Call Now",
              },
              {
                title: "Registered Office",
                detail: "INAM CLOTH EMPORIUM",
                desc: "A-86, NEW NO.A-68, SHOP NO.A-3, NOORANI MKT, KHUREJI KHAS, East Delhi, Delhi - 110051",
                link: mapAddressLink,
                action: "Get Directions",
              },
            ].map((card, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                whileHover={{
                  y: -6,
                  boxShadow: "0 20px 40px -8px rgba(28,27,25,0.08)",
                }}
                className="bg-white p-6 rounded-3xl border border-[#F0EAE1] flex flex-col justify-between text-left transition-all duration-300 shadow-xs"
              >
                <div>
                  <h3 className="font-poppins text-xs font-bold tracking-widest text-[#C5A880] uppercase mb-2">
                    {card.title}
                  </h3>
                  <p className="font-poppins text-[14px] font-semibold text-[#1C1B19] mb-1.5 break-words">
                    {card.detail}
                  </p>
                  <p className="font-sans text-[11.5px] text-stone-500 font-light leading-relaxed mb-6">
                    {card.desc}
                  </p>
                </div>
                <a
                  href={card.link}
                  target={
                    card.title === "WhatsApp Support" ||
                    card.title === "Registered Office"
                      ? "_blank"
                      : "_self"
                  }
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-poppins font-bold tracking-wider text-[#1C1B19] hover:text-[#C5A880] uppercase transition-colors"
                >
                  <span>{card.action}</span>
                  <span>→</span>
                </a>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* 6. FAQ Included at bottom */}
      <div className="w-full mt-16 bg-white border-t border-[#F0EAE1]">
        <FAQSection />
      </div>
    </div>
  );
}
