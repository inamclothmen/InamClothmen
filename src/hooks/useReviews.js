import { useState, useEffect, useCallback } from "react";
import { reviewService } from "../services/reviewService";

export function useReviews(productId) {
  const [reviews, setReviews] = useState([]);
  const [aggregate, setAggregate] = useState({ average: 0, count: 0, breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReviews = useCallback(async () => {
    if (!productId) {
      setIsLoading(false);
      return;
    }
    
    try {
      setIsLoading(true);
      setError(null);
      const [fetchedReviews, fetchedAggregate] = await Promise.all([
        reviewService.getReviews(productId),
        reviewService.getAggregateRating(productId)
      ]);
      setReviews(fetchedReviews);
      setAggregate(fetchedAggregate);
    } catch (err) {
      console.error("Failed to fetch reviews:", err);
      setError("Unable to load reviews at this time.");
    } finally {
      setIsLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const submitReview = async (reviewData) => {
    try {
      await reviewService.submitReview(productId, reviewData);
      await fetchReviews(); // Refetch to update UI
      return true;
    } catch (err) {
      console.error("Failed to submit review:", err);
      throw err;
    }
  };

  const updateReview = async (reviewId, updates) => {
    try {
      await reviewService.updateReview(reviewId, updates);
      await fetchReviews(); // Refetch to update UI
      return true;
    } catch (err) {
      console.error("Failed to update review:", err);
      throw err;
    }
  };

  const deleteReview = async (reviewId) => {
    try {
      await reviewService.deleteReview(reviewId);
      await fetchReviews(); // Refetch to update UI
      return true;
    } catch (err) {
      console.error("Failed to delete review:", err);
      throw err;
    }
  };

  return {
    reviews,
    aggregate,
    isLoading,
    error,
    submitReview,
    updateReview,
    deleteReview,
    refreshReviews: fetchReviews
  };
}
