import React, { useState } from "react";
import { Send } from "lucide-react";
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

export default function ContactForm({ title = "Send a Message", className = "" }) {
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
      });
      const rawText = await response.clone().text();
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
      
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
    } catch (error) {
      toast.error(error.message || "Failed to send message. Please try again later.", { id: loadingToast });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`bg-white p-5 md:p-7 rounded-3xl border border-[#F0EAE1] w-full max-w-[550px] mx-auto font-poppins ${className}`}>
      {title && (
        <h2 className="font-poppins text-lg md:text-xl font-medium text-[#1C1B19] mb-4 text-left">
          {title}
        </h2>
      )}
      <form onSubmit={handleContactSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput 
            label="Full Name *" 
            name="name"
            value={formData.name}
            onChange={handleChange}
            required 
            placeholder="John Doe" 
          />
          <FormInput
            label="Email Address *"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder="john@example.com"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput
            label="Phone Number"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            placeholder="+91 9XX XXXXXXX"
          />
          <FormInput 
            label="Subject *" 
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            required 
            placeholder="Order Inquiry" 
          />
        </div>
        <FormTextarea
          label="Your Message *"
          name="message"
          value={formData.message}
          onChange={handleChange}
          required
          rows={3}
          placeholder="How can our concierge team assist you?"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className={`mt-1 bg-[#1C1B19] hover:bg-[#C5A880] text-white py-3 px-6 rounded-full font-poppins text-[11px] font-bold tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 self-start shadow-md hover:shadow-lg outline-none cursor-pointer ${isSubmitting ? 'opacity-70 pointer-events-none' : ''}`}
        >
          <Send size={13} className={isSubmitting ? 'animate-pulse' : ''} />
          {isSubmitting ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
}
