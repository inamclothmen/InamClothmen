import React, { useEffect } from "react";
import SEO from "../SEO";
import ContactForm from "../ContactForm";
import {
  ShieldCheck,
  FileText,
  Truck,
  RotateCcw,
  XCircle,
  Mail,
  Phone,
  MessageSquare,
  Clock,
  MapPin,
  Building2,
  Lock,
} from "lucide-react";

const LEGAL_CONTENT = {
  "privacy-policy": {
    seoTitle: "Privacy Policy",
    seoDesc:
      "Read the official Privacy Policy of INAM Cloth Mens. Learn how we collect, protect, and handle your personal data and luxury shopping confidentiality.",
    url: "/privacy-policy",
    breadcrumbLabel: "Privacy Policy",
    h1: "Privacy Policy",
    subtitle:
      "Client Confidentiality, Data Protection & Privacy Governance Directive",
    effectiveDate: "Effective Date: January 1, 2026",
    icon: Lock,
    highlight:
      "Orders and transaction details are encrypted using enterprise-grade PCI-DSS Level 1 SSL protocols. INAM never stores raw credit card numbers or sensitive banking passwords.",
    sections: [
      {
        id: "commitment",
        title: "1. Privacy Commitment & Scope",
        paragraphs: [
          "At INAM CLOTH EMPORIUM (Proprietorship: AHTESHAM UL HUQ, Reg. No: 07AQVPH5618Q1ZX, 'INAM', 'we', 'our', or 'us'), protecting the confidentiality and integrity of our esteemed clients' personal information is fundamental to our heritage. This Privacy Policy details our rigorous protocols for collecting, safeguarding, utilizing, and disclosing personal data when you access our digital lounge (inamclothmen.com), consult with our virtual concierge, or acquire our handcrafted unstitched and ready-to-wear menswear garments.",
          "By accessing our platform or engaging our concierge services, you acknowledge the data handling practices described in this directive.",
        ],
      },
      {
        id: "collection",
        title: "2. Personal Information We Collect",
        paragraphs: [
          "To provide a seamless, bespoke shopping experience, we collect specific categories of personal data, provided directly by you or acquired automatically via secure browsing protocols:",
          "• Identity & Contact Records: Your full legal name, delivery address, billing address, personal telephone number, and email address.",
          "• Financial & Payment Tokenization Data: Transaction records and payment verification tokens. All online credit/debit card, UPI, and net-banking payments are processed via PCI-DSS Level 1 certified gateways.",
          "• Order & Bespoke Preference History: Selection history of unstitched fabric lengths (Giza Cotton, Mulberry Silk Boski, Wash & Wear), tailored garment specifications, swatch requests, and wishlist items.",
          "• Device & Technical Telemetry: IP addresses, browser types, device identifiers, and session cookies utilized to maintain secure shopping cart luggage and regional currency localization.",
        ],
      },
      {
        id: "utilization",
        title: "3. How We Utilize Client Data",
        paragraphs: [
          "Your information is utilized exclusively for legitimate business and client-service purposes:",
          "1. Order Fulfillment & Delivery: Processing tailored fabric orders, managing courier dispatch via verified logistics partners (BlueDart, Delhivery, DTDC), and issuing SMS/email tracking updates.",
          "2. Client Relations & Concierge Support: Responding to inquiries regarding custom suit lengths, fabric weight specifications, order modifications, or returns.",
          "3. Fraud Prevention & Security: Verifying transaction authenticity to protect our clients against fraudulent charges or unauthorized access.",
          "4. Bespoke Correspondence: Delivering exclusive previews of seasonal catalog launches, holiday gift packaging offers, and private client invitations (only with your explicit consent).",
        ],
      },
      {
        id: "disclosure",
        title: "4. Information Sharing & Third-Party Protections",
        paragraphs: [
          "INAM strictly prohibits the sale, rental, or commercial trade of client data to third-party marketers. We disclose personal information solely to essential operational service providers bound by strict non-disclosure contracts:",
          "• Logistics & Express Courier Partners: Delivering sealed parcels to your specified address.",
          "• Secure Payment Gateways: Processing authorized financial transactions.",
          "• IT Infrastructure & Cloud Partners: Hosting encrypted database systems under enterprise-grade firewall protection.",
          "• Regulatory & Legal Authorities: Compelled disclosure only when required by statutory law, court orders, or law enforcement mandates.",
        ],
      },
      {
        id: "rights",
        title: "5. Client Data Rights & Security Controls",
        paragraphs: [
          "You retain full authority over your personal records. Under applicable data privacy laws, you possess the right to inspect, update, or request complete erasure of your personal records stored within our dossier system ('Right to be Forgotten').",
          "To exercise any of these rights, please contact our Data Governance Officer at Inamclothmen@gmail.com.",
        ],
      },
    ],
  },
  "terms-and-conditions": {
    seoTitle: "Terms & Conditions",
    seoDesc:
      "Official Terms & Conditions governing your purchases, bespoke fabric specifications, and digital lounge usage with INAM Cloth Mens.",
    url: "/terms-and-conditions",
    breadcrumbLabel: "Terms & Conditions",
    h1: "Terms & Conditions",
    subtitle:
      "Digital Lounge Usage, Purchase Agreements & Fabric Quality Standards",
    effectiveDate: "Effective Date: January 1, 2026",
    icon: FileText,
    highlight:
      "All fabric suit lengths designated as 100% Giza Cotton, Mulberry Silk Boski, or Executive Wash & Wear adhere strictly to master yarn count and composition metrics.",
    sections: [
      {
        id: "acceptance",
        title: "1. Acceptance of Terms",
        paragraphs: [
          "Welcome to the official digital lounge of INAM CLOTH EMPORIUM (Proprietorship: AHTESHAM UL HUQ, Reg. No: 07AQVPH5618Q1ZX, 'INAM'). These Terms & Conditions constitute a legally binding agreement between you ('Client', 'User', or 'You') and INAM governing your access to inamclothmen.com and the acquisition of our unstitched luxury fabrics, bespoke garments, and accessories.",
          "By entering our lounge or placing an order, you agree to adhere strictly to these terms. If you do not accept these terms in full, you must refrain from utilizing our services.",
        ],
      },
      {
        id: "specifications",
        title: "2. Fabric Authenticity & Product Specifications",
        paragraphs: [
          "INAM guarantees the authenticity of all signature fabrics listed across our catalog:",
          "• Material Authenticity: Unstitched suit lengths designated as 100% Giza Cotton, Mulberry Silk Boski, Executive Wash & Wear, or Wool Blend adhere to strict yarn count and composition metrics.",
          "• Color & Drape Representation: We utilize professional studio photography to capture exact fabric hues and weave textures. However, slight variations may occur depending on your display device calibration.",
          "• Fabric Length Standards: Standard unstitched suit lengths are provided as specified (e.g., 4.25 Meters or 4.5 Meters). Clients are encouraged to verify tailor requirements prior to cutting.",
        ],
      },
      {
        id: "pricing",
        title: "3. Pricing, Currency & Payment Directives",
        paragraphs: [
          "All fabric prices displayed across our platform are inclusive of applicable taxes unless stated otherwise. Prices are subject to adjustment without prior notice, provided that accepted orders will always be fulfilled at the confirmed checkout price.",
          "Payment must be settled in full prior to order dispatch via our secure digital payment gateways (Credit Card, Debit Card, NetBanking, UPI) or authorized Cash on Delivery (COD) channels.",
        ],
      },
      {
        id: "orders",
        title: "4. Order Acceptance & Inventory Allocation",
        paragraphs: [
          "The receipt of an automated electronic order confirmation does not signify final order acceptance by INAM. We reserve the right to decline or limit order quantities in cases of unexpected stock depletion, payment verification failures, or suspected unauthorized reseller transactions.",
        ],
      },
      {
        id: "intellectual",
        title: "5. Intellectual Property & Governing Law",
        paragraphs: [
          "All intellectual property showcased on inamclothmen.com—including brand trademarks, bespoke collection names ('Prestige Crown', 'Riwaz Embroidery', 'Boski Royal'), photographic assets, videography, typography, and graphic designs—remains the exclusive property of INAM CLOTH EMPORIUM (Proprietorship: AHTESHAM UL HUQ).",
          "These Terms shall be governed by and construed in accordance with the statutory laws of India. Any legal disputes arising hereunder shall fall under the exclusive jurisdiction of the courts of Delhi, India.",
        ],
      },
    ],
  },
  "shipping-policy": {
    seoTitle: "Shipping Policy",
    seoDesc:
      "Explore INAM Cloth Mens shipping rates, delivery timelines, courier logistics, and nationwide express dispatch across India.",
    url: "/shipping-policy",
    breadcrumbLabel: "Shipping Policy",
    h1: "Shipping Policy",
    subtitle:
      "Express Logistics, Nationwide Transit & Parcel Delivery Protocols",
    effectiveDate: "Effective Date: January 1, 2026",
    icon: Truck,
    highlight:
      "Orders for in-stock unstitched fabrics placed before 2:00 PM IST Monday through Saturday are prepared for express courier dispatch within 24 to 48 hours.",
    sections: [
      {
        id: "overview",
        title: "1. Dispatch & Delivery Overview",
        content: [
          "INAM Cloth Mens is dedicated to delivering your luxury fabric purchases with swift, secure, and pristine presentation. Every unstitched suit length and ready-to-wear garment is inspect-checked, custom-wrapped in protective weather-resistant luxury packaging, and dispatched directly from our central Delhi fulfillment lounge.",
        ],
        paragraphs: [
          "INAM Cloth Mens is dedicated to delivering your luxury fabric purchases with swift, secure, and pristine presentation. Every unstitched suit length and ready-to-wear garment is inspect-checked, custom-wrapped in protective weather-resistant luxury packaging, and dispatched directly from our central Delhi fulfillment lounge.",
        ],
      },
      {
        id: "timelines",
        title: "2. Order Processing & Dispatch Timelines",
        paragraphs: [
          "• Standard Order Dispatch: Orders for in-stock unstitched fabrics placed before 2:00 PM IST Monday through Saturday are prepared for courier dispatch within 24 to 48 hours.",
          "• Tailored & Bespoke Work: Orders requiring custom embroidery inspection or boutique coordination may require 3 to 5 business days prior to dispatch.",
          "• Non-Dispatch Days: Dispatches do not occur on Sundays or gazetted national public holidays.",
        ],
      },
      {
        id: "schedules",
        title: "3. Nationwide Express Transit Schedules",
        paragraphs: [
          "We partner exclusively with premier express courier logistics networks (including BlueDart, Delhivery, and DTDC) to guarantee optimal transit times:",
          "• Metro Cities (Delhi NCR, Mumbai, Bengaluru, Hyderabad, Chennai, Kolkata): 2 to 4 Business Days post-dispatch.",
          "• Tier 2 & Tier 3 Regional Destinations: 4 to 7 Business Days post-dispatch.",
          "• Free Express Shipping: Offered across all domestic orders exceeding ₹2,500.",
        ],
      },
      {
        id: "inspection",
        title: "4. Tamper-Evident Packaging & Delivery Inspection",
        paragraphs: [
          "All INAM parcels are dispatched in branded, tamper-evident sealed outer packaging. Upon arrival, please inspect the external packaging prior to accepting delivery.",
          "If the outer package appears visibly torn, tampered with, or unsealed, please refuse delivery and notify our Client Relations helpline (+91 8510809293) immediately.",
        ],
      },
    ],
  },
  "return-refund-policy": {
    seoTitle: "Return & Refund Policy",
    seoDesc:
      "Hassle-free 7-day inspection and return policy for INAM Cloth Mens. Learn about our fabric exchange criteria and prompt refund processing.",
    url: "/return-refund-policy",
    breadcrumbLabel: "Return & Refund Policy",
    h1: "Return & Refund Policy",
    subtitle: "7-Day Quality Guarantee, Doorstep Exchanges & Refund Directives",
    effectiveDate: "Effective Date: January 1, 2026",
    icon: RotateCcw,
    highlight:
      "INAM offers a 7-Day Quality Inspection Window from delivery date. Uncut, unwashed, and un-tailored fabrics with original tags intact qualify for 100% full refund or free swatch exchange.",
    sections: [
      {
        id: "guarantee",
        title: "1. 7-Day Quality Inspection Guarantee",
        paragraphs: [
          "Your complete satisfaction with our suit fabrics is our highest priority. INAM offers a gracious 7-Day Quality Inspection Window commencing from the date your shipment is delivered to your address. If you are not fully satisfied with your fabric selection, you may request an exchange or return in accordance with the terms below.",
        ],
      },
      {
        id: "eligibility",
        title: "2. Return Eligibility Requirements",
        paragraphs: [
          "To qualify for a full return or item exchange, the fabric must satisfy the following conditions:",
          "• Uncut & Unaltered: The unstitched fabric length must be completely uncut, unwashed, and un-tailored.",
          "• Original Condition: All original brand tags, woven selvage edges, ribbon ties, and boutique packaging must remain intact.",
          "• Proof of Purchase: Accompanied by the original digital invoice or order receipt number.",
        ],
      },
      {
        id: "non-returnable",
        title: "3. Non-Returnable Items",
        paragraphs: [
          "Fabric suit lengths that have been cut, altered, sewn, or laundered by the client or tailor cannot be accepted for return or exchange unless a verified manufacturing weave defect existed prior to cutting.",
        ],
      },
      {
        id: "refunds",
        title: "4. Refund Modes & Processing Timelines",
        paragraphs: [
          "Once your return passes inspection at our central lounge, refunds are issued promptly:",
          "• Prepaid Transactions: Refunds are credited directly back to your original credit/debit card, UPI, or net-banking account within 5 to 7 business days.",
          "• Cash on Delivery (COD) Orders: Refunds are processed via direct NEFT/UPI bank transfer to your provided account details, or issued as an instant digital Store Credit Voucher.",
          "• Exchanges: Replacement items are dispatched immediately free of shipping charges.",
        ],
      },
    ],
  },
  "cancellation-policy": {
    seoTitle: "Cancellation Policy",
    seoDesc:
      "Order cancellation terms at INAM Cloth Mens. Instant pre-dispatch cancellation rights and fast payment refund processing.",
    url: "/cancellation-policy",
    breadcrumbLabel: "Cancellation Policy",
    h1: "Cancellation Policy",
    subtitle:
      "Pre-Dispatch Cancellation Rights, Timeline Windows & Refund Protocols",
    effectiveDate: "Effective Date: January 1, 2026",
    icon: XCircle,
    highlight:
      "Orders can be canceled 100% free of charge anytime within 12 hours of placement or prior to courier Airway Bill (AWB) generation and warehouse dispatch.",
    sections: [
      {
        id: "overview",
        title: "1. Pre-Dispatch Cancellation Rights",
        paragraphs: [
          "We understand that shopping plans may change. INAM allows clients to cancel any standard unstitched fabric order free of charge, provided the cancellation request is submitted before the order enters warehouse packaging and courier dispatch processing.",
        ],
      },
      {
        id: "window",
        title: "2. Cancellation Window & Timelines",
        paragraphs: [
          "• Standard Cancellation Window: You may submit a cancellation request within 12 hours of placing your order or prior to receiving your shipping AWB tracking number.",
          "• Express Same-Day Orders: Orders submitted with same-day express handling must be canceled within 2 hours of placement.",
        ],
      },
      {
        id: "how-to-cancel",
        title: "3. How to Cancel Your Order",
        paragraphs: [
          "You can request an instant cancellation through any of the following direct concierge channels:",
          "• WhatsApp Concierge: Send 'CANCEL [Order ID]' to +91 8510809293.",
          "• Client Account Portal: Log in to your INAM Dossier, navigate to 'Orders', and select 'Cancel Order' if eligible.",
          "• Client Relations Email: Email Inamclothmen@gmail.com with subject line 'Order Cancellation - [Order ID]'.",
        ],
      },
      {
        id: "refunds",
        title: "4. Cancellation Refund Timelines",
        paragraphs: [
          "For canceled prepaid orders, 100% of the transaction value is credited back to your original payment method (Credit/Debit Card, NetBanking, UPI) within 3 to 5 business days.",
          "No cancellation fees or restocking charges are ever assessed for pre-dispatch cancellations.",
        ],
      },
    ],
  },
};

export default function LegalPage({
  policyType = "privacy-policy",
  onSelectCategory,
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [policyType]);

  const pageData = LEGAL_CONTENT[policyType] || LEGAL_CONTENT["privacy-policy"];
  const IconComponent = pageData.icon || ShieldCheck;

  return (
    <div className="w-full bg-[#FAF9F6] min-h-screen font-sans selection:bg-[#C5A880] selection:text-[#1C1B19] pb-16">
      <SEO
        title={pageData.seoTitle}
        description={pageData.seoDesc}
        url={pageData.url}
      />

      {/* Centered Main Container (Max 1100px as per layout specification) */}
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 md:px-8 pt-8 md:pt-14">
        {/* Centered Hero Section */}
        <header className="text-center flex flex-col items-center mb-8 md:mb-12">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-4 select-none">
            <ol className="flex items-center justify-center gap-2 text-[10.5px] font-poppins tracking-[0.2em] text-stone-400 uppercase font-semibold">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory && onSelectCategory("all")}
                  className="hover:text-[#C5A880] focus:text-[#C5A880] focus:outline-none transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li aria-hidden="true" className="text-stone-300">
                /
              </li>
              <li className="text-stone-400">Legal</li>
              <li aria-hidden="true" className="text-stone-300">
                /
              </li>
              <li className="text-[#C5A880] font-bold">
                {pageData.breadcrumbLabel}
              </li>
            </ol>
          </nav>

          {/* Small Premium Label */}
          <div className="flex items-center justify-center gap-2 text-[10px] font-poppins tracking-[0.3em] text-[#C5A880] font-bold uppercase mb-3">
            <IconComponent size={14} className="text-[#C5A880] shrink-0" />
            <span>INAM CLOTH MENS • LEGAL DIRECTIVE</span>
          </div>

          {/* H1 Heading */}
          <h1 className="font-poppins text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-[#1C1B19] mb-3 leading-tight">
            {pageData.h1}
          </h1>

          {/* Subtitle */}
          <p className="font-sans text-xs sm:text-sm md:text-base text-stone-600 font-light max-w-xl mx-auto leading-relaxed mb-5">
            {pageData.subtitle}
          </p>

          {/* Luxury Gold Divider */}
          <div className="w-16 h-[2px] bg-[#C5A880] mb-5 mx-auto"></div>

          {/* Effective Date Badge */}
          <span className="inline-block text-[10.5px] font-poppins tracking-wider text-stone-600 uppercase bg-white px-4 py-1.5 rounded-full border border-[#F0EAE1] font-medium shadow-2xs">
            {pageData.effectiveDate}
          </span>
        </header>

        {/* Main Content Card (Pure White, 20px+ Radius, Soft Border) */}
        <main className="bg-white p-6 sm:p-10 md:p-16 rounded-3xl border border-[#F0EAE1] shadow-2xs font-sans text-left text-stone-700 text-sm md:text-[15px] font-light leading-relaxed flex flex-col gap-10">
          {/* Highlight Box */}
          {pageData.highlight && (
            <div className="bg-[#FAF9F6] border border-[#F0EAE1] border-l-4 border-l-[#C5A880] p-5 md:p-6 rounded-2xl text-xs md:text-sm text-[#1C1B19] font-light leading-relaxed">
              <span className="font-poppins text-[10px] tracking-widest text-[#C5A880] font-bold uppercase block mb-1">
                KEY DIRECTIVE HIGHLIGHT
              </span>
              {pageData.highlight}
            </div>
          )}

          {/* Policy Sections */}
          {pageData.sections.map((section, idx) => (
            <article key={section.id || idx} className="flex flex-col gap-3.5">
              <h2 className="font-poppins text-base md:text-lg font-semibold text-[#1C1B19] tracking-tight border-l-2 border-[#C5A880] pl-3.5 py-0.5">
                {section.title}
              </h2>
              {section.paragraphs.map((paragraph, pIdx) => (
                <p
                  key={pIdx}
                  className="text-stone-600 font-light leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
              {idx < pageData.sections.length - 1 && (
                <hr className="mt-6 border-t border-stone-100" />
              )}
            </article>
          ))}
        </main>

        {/* Bottom Contact Section (Responsive 2-Column Layout: Left 45%, Right 55%) */}
        <section
          aria-labelledby="legal-contact-heading"
          className="mt-12 md:mt-16 pt-8 border-t border-stone-200/80"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-start text-left">
            {/* LEFT SIDE (45% on Desktop) — Company Information */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-poppins tracking-[0.3em] text-[#C5A880] font-bold uppercase mb-2 block">
                  CLIENT RELATIONS & SUPPORT
                </span>
                <h2
                  id="legal-contact-heading"
                  className="font-poppins text-2xl md:text-3xl font-medium text-[#1C1B19] tracking-tight mb-3"
                >
                  We'd Love to Hear From You
                </h2>
                <p className="font-sans text-xs md:text-sm text-stone-600 font-light leading-relaxed mb-8">
                  Have a question regarding custom fabric lengths, tailoring
                  guidelines, or policy details? Our client concierge team is
                  always available to assist.
                </p>

                {/* Company Details List */}
                <div className="flex flex-col gap-5 text-xs md:text-sm font-sans text-stone-700">
                  {/* Email */}
                  <a
                    href="mailto:Inamclothmen@gmail.com"
                    className="flex items-start gap-3.5 group hover:text-[#C5A880] transition-colors"
                  >
                    <div className="w-9 h-9 bg-white rounded-xl border border-[#F0EAE1] flex items-center justify-center shrink-0 text-[#C5A880] group-hover:bg-[#1C1B19] group-hover:text-white transition-colors">
                      <Mail size={16} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-poppins font-bold tracking-wider text-stone-400 uppercase">
                        EMAIL SUPPORT
                      </span>
                      <span className="font-medium text-[#1C1B19] group-hover:text-[#C5A880] transition-colors">
                        Inamclothmen@gmail.com
                      </span>
                    </div>
                  </a>

                  {/* Phone / Call */}
                  <a
                    href="tel:+918510809293"
                    className="flex items-start gap-3.5 group hover:text-[#C5A880] transition-colors"
                  >
                    <div className="w-9 h-9 bg-white rounded-xl border border-[#F0EAE1] flex items-center justify-center shrink-0 text-[#C5A880] group-hover:bg-[#1C1B19] group-hover:text-white transition-colors">
                      <Phone size={16} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-poppins font-bold tracking-wider text-stone-400 uppercase">
                        CONCIERGE HELPLINE
                      </span>
                      <span className="font-medium text-[#1C1B19] group-hover:text-[#C5A880] transition-colors">
                        +91 8510809293
                      </span>
                    </div>
                  </a>

                  {/* WhatsApp */}
                  <a
                    href="https://wa.me/918510809293"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3.5 group hover:text-[#C5A880] transition-colors"
                  >
                    <div className="w-9 h-9 bg-white rounded-xl border border-[#F0EAE1] flex items-center justify-center shrink-0 text-[#C5A880] group-hover:bg-[#25D366] group-hover:text-white transition-colors">
                      <MessageSquare size={16} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-poppins font-bold tracking-wider text-stone-400 uppercase">
                        WHATSAPP CHAT
                      </span>
                      <span className="font-medium text-[#1C1B19] group-hover:text-[#C5A880] transition-colors">
                        +91 8510809293
                      </span>
                    </div>
                  </a>

                  {/* Business Hours */}
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 bg-white rounded-xl border border-[#F0EAE1] flex items-center justify-center shrink-0 text-[#C5A880]">
                      <Clock size={16} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-poppins font-bold tracking-wider text-stone-400 uppercase">
                        BUSINESS HOURS
                      </span>
                      <span className="font-medium text-[#1C1B19]">
                        Sun–Sat: 10:00 AM – 8:00 PM IST (Mon: Closed)
                      </span>
                    </div>
                  </div>

                  {/* Registered Office & Business Information */}
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 bg-white rounded-xl border border-[#F0EAE1] flex items-center justify-center shrink-0 text-[#C5A880]">
                      <Building2 size={16} />
                    </div>
                    <div className="flex flex-col leading-relaxed">
                      <span className="text-[10px] font-poppins font-bold tracking-wider text-stone-400 uppercase">
                        OFFICIAL BUSINESS & REGISTERED OFFICE
                      </span>
                      <span className="font-medium text-[#1C1B19]">
                        INAM CLOTH EMPORIUM
                      </span>
                      <span className="text-[11px] text-stone-500 font-sans">
                        Proprietorship: AHTESHAM UL HUQ | Reg. No:
                        07AQVPH5618Q1ZX
                      </span>
                      <span className="text-[11px] text-stone-600 font-sans mt-0.5">
                        A-86, NEW NO.A-68, SHOP NO.A-3, NOORANI MKT, KHUREJI
                        KHAS, East Delhi, Delhi - 110051
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE (55% on Desktop) — Reused Contact Form */}
            <div className="lg:col-span-7">
              <ContactForm title="Send Us a Message" className="shadow-2xs" />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
