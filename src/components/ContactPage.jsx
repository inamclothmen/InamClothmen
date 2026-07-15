import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, MessageSquare, Clock } from "lucide-react";
import FAQSection from "./FAQSection";
import { motion } from "motion/react";
import toast from "react-hot-toast";

const FormInput = ({ label, type = "text", required = false, placeholder, value, onChange, name }) => {
  const [isFocused, setIsFocused] = useState(false);
  return (
    <div className="flex flex-col gap-2 relative">
      <label className="text-[10px] font-poppins font-bold tracking-wider uppercase text-stone-500">
        {label}
      </label>
      <input
        type={type}
        name={name}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className="border-b border-stone-300 py-2 bg-transparent focus:outline-none font-sans text-sm transition-colors text-stone-900"
      />
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: isFocused ? 1 : 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C5A880] origin-left"
      />
    </div>
  );
};

const FormTextarea = ({ label, required = false, placeholder, rows = 4, value, onChange, name }) => {
  const [isFocused, setIsFocused] = useState(false);
  return (
    <div className="flex flex-col gap-2 relative">
      <label className="text-[10px] font-poppins font-bold tracking-wider uppercase text-stone-500">
        {label}
      </label>
      <textarea
        name={name}
        required={required}
        placeholder={placeholder}
        rows={rows}
        value={value}
        onChange={onChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className="border-b border-stone-300 py-2 bg-transparent focus:outline-none font-sans text-sm transition-colors resize-none text-stone-900"
      />
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: isFocused ? 1 : 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C5A880] origin-left"
      />
    </div>
  );
};

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    const loadingToast = toast.loading("Sending your message...");

    try {
      // Use Vercel Serverless Function endpoint
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          message: `[Subject: ${formData.subject}]\n\n${formData.message}`,
        }),
      });      const rawText = await response.clone().text();
      let data;
      try {
        data = await response.json();
      } catch (e) {
        throw new Error(`API returned non-JSON response: ${rawText.substring(0, 50)}...`);
      }

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Failed to send message.');
      }

      toast.success("Thank you. Your message has been sent successfully.", { id: loadingToast });
      
      // Clear form
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
      
    } catch (error) {      toast.error(error.message || "Failed to send message. Please try again later.", { id: loadingToast });
    } finally {
      setIsSubmitting(false);
    }
  };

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
          Client Relations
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
            href="tel:+918510809293"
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
            href="https://maps.google.com/?q=Inam+Cloth+Emporium,+A-68,+New+Noorani+Market,+Patparganj+Road,+Khureji+Khas,+Delhi+110051"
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
              detail: "+91 8510809293",
              link: "tel:+918510809293",
            },
            {
              icon: Clock,
              title: "Business Hours",
              detail: "Sun-Sat: 10AM–8PM, Mon: Closed",
              link: "#",
            },
            {
              icon: MapPin,
              title: "Headquarters",
              detail: "A-68, New Noorani Market, Delhi",
              link: "https://maps.google.com/?q=Inam+Cloth+Emporium,+A-68,+New+Noorani+Market,+Patparganj+Road,+Khureji+Khas,+Delhi+110051",
            },
          ].map((item, idx) => (
            <motion.a
              key={idx}
              href={item.link}
              target={item.title === "WhatsApp Chat" ? "_blank" : "_self"}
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
              <p className="font-sans text-[13.5px] text-[#1C1B19] font-medium">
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
          className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-[#F0EAE1] max-w-3xl mx-auto w-full font-poppins"
        >
          <h2 className="font-poppins text-2xl text-[#1C1B19] mb-8 text-center">
            Send a Message
          </h2>
          <form onSubmit={handleContactSubmit} className="flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormInput 
                label="Full Name" 
                name="name"
                value={formData.name}
                onChange={handleChange}
                required 
                placeholder="John Doe" 
              />
              <FormInput
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="john@example.com"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormInput
                label="Phone Number"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 9XX XXXXXXX"
              />
              <FormInput 
                label="Subject" 
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required 
                placeholder="Order Inquiry" 
              />
            </div>
            <FormTextarea
              label="Your Message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              required
              placeholder="How can we help you?"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className={`mt-4 bg-[#1C1B19] hover:bg-[#C5A880] text-white py-4 px-8 rounded-full font-poppins text-xs font-bold tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 self-center shadow-lg hover:shadow-xl hover:scale-102 active:scale-98 outline-none cursor-pointer ${isSubmitting ? 'opacity-70 pointer-events-none' : ''}`}
            >
              <Send size={14} className={isSubmitting ? 'animate-pulse' : ''} />
              {isSubmitting ? 'Sending...' : 'Submit Inquiry'}
            </button>
          </form>
        </motion.div>

        {/* 4. Premium Business Information Section (Replacing Map & Business Hours) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="w-full mt-12 mb-8"
        >
          <div className="text-center mb-10">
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
                detail: "care@inamclothmens.com",
                desc: "Send us your custom measurements or bulk order queries.",
                link: "mailto:care@inamclothmens.com",
                action: "Send Email",
              },
              {
                title: "Customer Care",
                detail: "+91 8510809293",
                desc: "Call our flagship helpline for order changes or returns.",
                link: "tel:+918510809293",
                action: "Call Now",
              },
              {
                title: "Business Address",
                detail: "A-68, New Noorani Market, Delhi",
                desc: "Visit our flagship fabrics lounge.",
                link: "https://maps.google.com/?q=Inam+Cloth+Emporium,+A-68,+New+Noorani+Market,+Patparganj+Road,+Khureji+Khas,+Delhi+110051",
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
                  <p className="font-poppins text-[15px] font-semibold text-[#1C1B19] mb-1.5 break-words">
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
                    card.title === "Business Address"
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
