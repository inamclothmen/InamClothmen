// src/services/reviewService.js
// Supabase Review Architecture
// To activate: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabaseClient = null;

if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  // If Supabase was installed, we would initialize here:
  // import { createClient } from '@supabase/supabase-js';
  // supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

// Temporary Mock Data for UI construction
const mockReviewsDB = {
  "giza-100": [
    {
      id: "rev-1",
      name: "Ahmed K.",
      rating: 5,
      date: "2026-06-12",
      text: "Exceptional quality. The Giza cotton feels exactly as premium as advertised. Highly recommended for formal wear.",
      verified: true
    },
    {
      id: "rev-2",
      name: "Salman R.",
      rating: 4,
      date: "2026-06-05",
      text: "Very nice fabric, though the delivery took an extra day. The finish on the material is beautiful.",
      verified: true
    }
  ],
  "dynasty-bosky": [
    {
      id: "rev-3",
      name: "Imran A.",
      rating: 5,
      date: "2026-05-20",
      text: "The fall and weight of this Boski is unmatched. I wore it for a wedding and it looked incredible.",
      verified: true
    }
  ]
};

export const reviewService = {
  /**
   * Fetch reviews for a specific product
   * @param {string} productId - Shopify product ID or Handle
   * @returns {Promise<Array>} List of reviews
   */
  async getReviews(productId) {
    if (supabaseClient) {
      // Production Supabase Query
      // const { data, error } = await supabaseClient
      //   .from('product_reviews')
      //   .select('*')
      //   .eq('product_id', productId)
      //   .order('created_at', { ascending: false });
      // if (error) throw error;
      // return data;
      return [];
    }

    // Temporary Phase Response
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([...(mockReviewsDB[productId] || [])]);
      }, 600); // simulate network latency
    });
  },

  /**
   * Submit a new review
   * @param {string} productId - Shopify product ID or Handle
   * @param {Object} reviewData - { name, rating, text }
   */
  async submitReview(productId, reviewData) {
    if (supabaseClient) {
      // Production Supabase Insert
      // const { data, error } = await supabaseClient
      //   .from('product_reviews')
      //   .insert([
      //     { 
      //       product_id: productId, 
      //       name: reviewData.name,
      //       rating: reviewData.rating,
      //       text: reviewData.text,
      //       verified_purchase: reviewData.verified || false
      //     }
      //   ]);
      // if (error) throw error;
      // return data;
      return null;
    }

    // Temporary Phase Response
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!reviewData.rating || !reviewData.text) {
          reject(new Error("Rating and text are required."));
          return;
        }
        
        const newReview = {
          id: `rev-${Date.now()}`,
          name: reviewData.name || "Anonymous",
          rating: reviewData.rating,
          date: new Date().toISOString().split("T")[0],
          text: reviewData.text,
          verified: true
        };

        if (!mockReviewsDB[productId]) {
          mockReviewsDB[productId] = [];
        }
        
        mockReviewsDB[productId].unshift(newReview);
        resolve(newReview);
      }, 800);
    });
  },

  /**
   * Get aggregated stats for a product
   * @param {string} productId 
   */
  async getAggregateRating(productId) {
    const reviews = await this.getReviews(productId);
    
    if (!reviews || reviews.length === 0) {
      return {
        average: 0,
        count: 0,
        breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
      };
    }

    let total = 0;
    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

    reviews.forEach(r => {
      total += r.rating;
      if (breakdown[r.rating] !== undefined) {
        breakdown[r.rating]++;
      }
    });

    return {
      average: (total / reviews.length).toFixed(1),
      count: reviews.length,
      breakdown
    };
  }
};
