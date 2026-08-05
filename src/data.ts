import { Review, StoreLocation } from "./types";

export const CLIENT_REVIEWS: Review[] = [
  {
    id: "rev-1",
    userName: "Mohd. Aamir",
    rating: 5,
    date: "12 Feb 2026",
    comment: "Pristine fabric quality! The 100% Giza cotton unstitched suit has an outstanding drape and vibrant color fastness.",
    verified: true
  },
  {
    id: "rev-2",
    userName: "Tariq Anwar",
    rating: 5,
    date: "28 Jan 2026",
    comment: "Extremely lightweight wash & wear fabric for Delhi summers. Delivery arrived within 48 hours.",
    verified: true
  },
  {
    id: "rev-3",
    userName: "Shahbaz Khan",
    rating: 5,
    date: "15 Jan 2026",
    comment: "The Mulberry Silk Boski cut length is authentic 4.5 meters. Tailored perfectly without shrinkage.",
    verified: true
  }
];

export const STORE_LOCATIONS: StoreLocation[] = [
  {
    city: "Delhi",
    name: "Inam Cloth Emporium (Flagship Lounge)",
    address: "A-86, NEW NO.A-68, SHOP NO.A-3, NOORANI MKT, KIFRULI KHAS, East Delhi, Delhi - 110051",
    phone: "+91 8510809293",
    hours: "Sun-Sat: 10:00 AM - 8:00 PM (Mon: Closed)"
  }
];
