// src/services/reviewService.js
// Production Supabase Review Architecture
import { supabase } from '../lib/supabaseClient';

export const reviewService = {
  /**
   * Fetch reviews for a specific product
   * @param {string} productId - Shopify product ID
   */
  async getReviews(productId) {
    console.log(`[Supabase] Fetching reviews for product: ${productId}`);
    if (!supabase) {
      console.warn("[Supabase] Client is not initialized.");
      return [];
    }

    try {
      const { data, error } = await supabase
        .from('product_reviews')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error("[Supabase] Error fetching reviews:", error.message);
        return [];
      }

      console.log(`[Supabase] Successfully fetched ${data.length} reviews.`);

      return data.map(row => ({
        id: row.id,
        user_id: row.user_id,
        name: row.user_name,
        email: row.user_email,
        rating: row.rating,
        text: row.review,
        date: new Date(row.created_at).toISOString().split("T")[0],
        is_edited: row.is_edited,
        updated_at: row.updated_at ? new Date(row.updated_at).toISOString().split("T")[0] : null
      }));
    } catch (err) {
      console.error("[Supabase] Unexpected error fetching reviews:", err);
      return [];
    }
  },

  /**
   * ADMIN ONLY: Fetch all reviews across all products
   */
  async getAllReviews() {
    console.log(`[Supabase Admin] Fetching all reviews`);
    if (!supabase) return [];

    try {
      const { data, error } = await supabase
        .from('product_reviews')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      return data.map(row => ({
        id: row.id,
        product_id: row.product_id,
        user_id: row.user_id,
        name: row.user_name,
        email: row.user_email,
        rating: row.rating,
        text: row.review,
        date: new Date(row.created_at).toISOString().split("T")[0],
        is_edited: row.is_edited,
        updated_at: row.updated_at ? new Date(row.updated_at).toISOString().split("T")[0] : null
      }));
    } catch (err) {
      console.error("[Supabase Admin] Failed to fetch all reviews:", err);
      return [];
    }
  },

  /**
   * ADMIN ONLY: Get global review statistics
   */
  async getAdminStats() {
    const reviews = await this.getAllReviews();
    
    if (!reviews || reviews.length === 0) {
      return {
        totalReviews: 0,
        averageRating: "0.0",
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
      totalReviews: reviews.length,
      averageRating: (total / reviews.length).toFixed(1),
      breakdown
    };
  },

  /**
   * Submit a new review
   * @param {string} productId - Shopify product ID
   * @param {Object} reviewData - { user_id, user_email, user_name, rating, review }
   */
  async submitReview(productId, reviewData) {
    console.log(`[Supabase] Attempting to insert review for product: ${productId}`);
    
    if (!supabase) {
      throw new Error("Supabase client is not configured.");
    }

    try {
      const payload = { 
        product_id: productId, 
        user_id: reviewData.user_id,
        user_email: reviewData.user_email,
        user_name: reviewData.user_name || "Anonymous",
        rating: reviewData.rating,
        review: reviewData.text || reviewData.review,
        is_edited: false
      };
      console.log("FINAL REVIEW PAYLOAD:", payload);
      console.log("REVIEW FIELD VALUE:", payload.review);
      
      const { data, error } = await supabase
        .from('product_reviews')
        .insert([payload])
        .select()
        .single();

      if (error) {
        console.error("[Supabase] Insert Failure:", error.message);
        throw error;
      }

      console.log(`[Supabase] Insert Success! Review ID: ${data.id}`);
      return data;
    } catch (err) {
      console.error("[Supabase] Unexpected error submitting review:", err);
      throw err;
    }
  },

  /**
   * Update an existing review
   */
  async updateReview(reviewId, updates) {
    console.log(`[Supabase] Attempting to update review: ${reviewId}`);
    
    if (!supabase) throw new Error("Supabase client is not configured.");

    try {
      const payload = {
        rating: updates.rating,
        review: updates.text || updates.review,
        is_edited: true,
        updated_at: new Date().toISOString()
      };
      console.log(`[Supabase] Update Payload for ${reviewId}:`, payload);
      
      const { data, error } = await supabase
        .from('product_reviews')
        .update(payload)
        .eq('id', reviewId)
        .select()
        .single();

      if (error) {
        console.error("[Supabase] Update Failure:", error.message);
        throw error;
      }

      console.log(`[Supabase] Update Success! Review ID: ${data.id}`);
      return data;
    } catch (err) {
      console.error("[Supabase] Unexpected error updating review:", err);
      throw err;
    }
  },

  /**
   * Delete a review
   */
  async deleteReview(reviewId) {
    console.log(`[Supabase] Attempting to delete review: ${reviewId}`);
    
    if (!supabase) throw new Error("Supabase client is not configured.");

    try {
      const { data: user } = await supabase.auth.getUser();
      const { data: session } = await supabase.auth.getSession();
      
      const isAnon = !session?.session;
      const role = session?.session?.user?.role || 'anon';
      
      console.log("=== DELETE AUTH VERIFICATION ===");
      console.log("1. Current User:", user?.user || "NONE");
      console.log("2. Has Valid JWT Token?:", !!session?.session?.access_token);
      console.log("3. Executing Request As Role:", role);
      console.log("================================");
      
      if (isAnon) {
        throw new Error("Cannot execute delete. Missing authenticated session.");
      }

      console.log("Deleting Review:", reviewId);
      const { data, error } = await supabase
        .from('product_reviews')
        .delete()
        .eq('id', reviewId)
        .select()
        .single();

      console.log("Delete Response:", data);
      
      if (error) {
        console.log("Delete Error:", error);
        console.error("[Supabase] Delete Failure:", error.message);
        throw error;
      }

      console.log(`[Supabase] Delete Success! Review ID: ${reviewId}`);
      return true;
    } catch (err) {
      console.log("Delete Error:", err);
      console.error("[Supabase] Unexpected error deleting review:", err);
      throw err;
    }
  },

  /**
   * Get aggregated stats for a product
   */
  async getAggregateRating(productId) {
    const reviews = await this.getReviews(productId);
    
    if (!reviews || reviews.length === 0) {
      return {
        average: "0.0",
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
