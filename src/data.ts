import { StoreLocation, Review } from "./types";

export const STORE_LOCATIONS: StoreLocation[] = [
  {
    city: "Karachi",
    name: "INAM's Flagship Galleria - Muhammad Ali Society",
    address: "Plot 24-C, Miran Muhammad Shah Road, Block 7/8, MACHS, Karachi, Pakistan",
    phone: "+92 21 111-627-546",
    hours: "11:00 AM - 10:30 PM Everyday"
  },
  {
    city: "Karachi",
    name: "INAM's Studio - Tariq Road",
    address: "First Floor, Dolmen Mall, Tariq Road, Block 3 PECHS, Karachi, Pakistan",
    phone: "+92 21 3455-8791",
    hours: "11:30 AM - 11:00 PM Everyday"
  },
  {
    city: "Lahore",
    name: "INAM's Lounge - Gulberg III",
    address: "Block K, Gulberg 3, Near Mini Market Roundabout, Lahore, Pakistan",
    phone: "+92 42 111-627-546",
    hours: "12:00 PM - 11:00 PM Everyday"
  },
  {
    city: "Islamabad",
    name: "INAM's Pavilion - Centaurus Mall",
    address: "Level 1, Centaurus Mall, Jinnah Avenue, Sector F-8, Islamabad, Pakistan",
    phone: "+92 51 278-0122",
    hours: "11:00 AM - 11:00 PM Everyday"
  },
  {
    city: "Multan",
    name: "INAM's Heritage Outpost - Gulgasht Colony",
    address: "Main Shahi Road, Opp. Landmark Plaza, Gulgasht Colony, Multan, Pakistan",
    phone: "+92 61 622-0941",
    hours: "11:00 AM - 10:00 PM Everyday"
  }
];

export const CLIENT_REVIEWS: Review[] = [
  {
    id: "r1",
    userName: "Chaudhry Salman N.",
    rating: 5,
    date: "June 2, 2026",
    comment: "Bought the Egyptian Supreme Giza 100 for my nephew's wedding suit. Absolutely marvelous! The fall is perfect, and after washing, the crisp sheen holds beautifully. Worth every single rupee.",
    verified: true
  },
  {
    id: "r2",
    userName: "Barrister Hamza Ali",
    rating: 5,
    date: "May 28, 2026",
    comment: "The Micro-Matte Wash & Wear is my daily uniform in court. In the extreme summer heat, it handles moisture great and literally does not wrinkle, regardless of how many hours I am driving or presenting case folders.",
    verified: true
  },
  {
    id: "r3",
    userName: "Dr. Kamran Rashid",
    rating: 5,
    date: "May 15, 2526",
    comment: "Dynasty Bosky (8-pound) is incredible. I have been buying pure Bosky silk for 20 years from various Pakistani brands, but INAM's density is phenomenal. The heavy ivory drape stands unique in any gathering.",
    verified: true
  },
  {
    id: "r4",
    userName: "Mian Shebaz S.",
    rating: 4,
    date: "April 29, 2026",
    comment: "Outstanding customer service on WhatsApp. I ordered a 4.5 Meter suit of Turkish Breeze Crepe, but made a typo in my shipping street address. The INAM logistics squad corrected it via call within 10 minutes and delivered in Lahore in under 48 hours.",
    verified: true
  }
];
