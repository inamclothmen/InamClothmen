export interface Product {
  id: string;
  handle?: string;
  _collectionHandle?: string;
  name: string;
  category: string;
  vendor?: string;
  images?: string[];
  price: number;
  originalPrice?: number;
  description?: string;
  longDescription?: string;
  image: string;
  colors?: { name: string; hex: string }[];
  specs?: { label: string; value: string }[];
  isNew?: boolean;
  isBestSeller?: boolean;
  rating?: number;
  reviewsCount?: number;
  badge?: string;
  isBanner?: boolean;
  isShowcase?: boolean;
  isCollectionCard?: boolean;
  fabricDetails?: {
    weave?: string;
    weight?: string; // e.g. "Lightweight (110 gsm)", "Medium (145 gsm)", "Heavy Finish"
    length?: string; // e.g. "4.5 Meters (Standard suit)"
    blend?: string; // e.g. "100% Egyptian Cotton", "Synthetic micro-fiber blend"
  };
  variants?: any[];
  availableForSale?: boolean;
  isOutOfStock?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor: { name: string; hex: string };
}

export interface Review {
  id: string;
  userName: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

export interface StoreLocation {
  city: string;
  name: string;
  address: string;
  phone: string;
  hours: string;
}

export interface WizardState {
  occasion: string;
  finish: string;
  colorPreference: string;
  budget: string;
}

export interface DiscountCode {
  code: string;
  applicable: boolean;
}

export interface DiscountAllocation {
  discountedAmount: {
    amount: string;
    currencyCode: string;
  };
}

