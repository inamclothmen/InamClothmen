import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import StarRating from "./StarRating";
import ReviewForm from "./ReviewForm";
import { useReviews } from "../../hooks/useReviews";
import { UserCircle2, Edit2 } from "lucide-react";
import toast from "react-hot-toast";

export default function ReviewList({ productId, productHandle, user, onAuthRequired }) {
  const { reviews, aggregate, isLoading, submitReview, updateReview } = useReviews(productId);
  
  const [isWriting, setIsWriting] = useState(false);
  
  // Edit State
  const [editingId, setEditingId] = useState(null);

  const handleWriteReviewClick = () => {
    if (!user) {
      onAuthRequired();
      return;
    }
    setIsWriting(true);
  };

  const handleFormSubmit = async (data) => {
    try {
      await submitReview({ 
        ...data, 
        user_id: user.id,
        user_email: user.email,
        user_name: user.firstName 
          ? `${user.firstName} ${user.lastName || ''}`.trim() 
          : "Customer",
        productHandle
      });
      setIsWriting(false);
      toast.success("Review submitted successfully");
    } catch (err) {
      toast.error(err.message || "Failed to submit review");
    }
  };

  const handleEditSubmit = async (data) => {
    try {
      await updateReview(editingId, data);
      setEditingId(null);
      toast.success("Review updated successfully");
    } catch (err) {
      toast.error("Failed to update review");
    }
  };

  if (isLoading) {
    return (
      <div className="py-12 flex justify-center">
        <div className="w-8 h-8 border-2 border-[#C5A880]/30 border-t-[#C5A880] rounded-full animate-spin" />
      </div>
    );
  }

  const hasReviews = reviews && reviews.length > 0;

  return (
    <div className="w-full font-poppins relative">
      <div className="flex flex-col md:flex-row gap-8 mb-10">
        {/* Aggregate Stats */}
        <div className="flex-1 bg-[#FAF9F6] border border-[#F0EAE1] rounded-3xl p-6 md:p-8 flex flex-col items-center justify-center text-center">
          <h3 className="text-[10px] font-bold tracking-[0.2em] text-stone-500 uppercase mb-3">Average Rating</h3>
          <div className="text-5xl md:text-6xl font-medium text-[#1C1B19] mb-3 leading-none">
            {aggregate.average}
          </div>
          <StarRating rating={Number(aggregate.average)} size="lg" />
          <p className="text-xs text-stone-500 font-sans mt-3">Based on {aggregate.count} reviews</p>
        </div>

        {/* Breakdown */}
        <div className="flex-1 flex flex-col justify-center gap-2">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = aggregate.breakdown[star] || 0;
            const percentage = aggregate.count > 0 ? (count / aggregate.count) * 100 : 0;
            return (
              <div key={star} className="flex items-center gap-3">
                <span className="text-xs font-bold text-stone-600 w-4">{star}</span>
                <StarRating rating={1} size="sm" />
                <div className="flex-1 h-2 bg-[#F0EAE1] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${percentage}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full bg-[#C5A880] rounded-full"
                  />
                </div>
                <span className="text-xs text-stone-500 w-6 text-right">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between border-b border-stone-200 pb-4 mb-8">
        <h3 className="text-lg font-medium text-stone-900 uppercase tracking-wide">Customer Reviews</h3>
        {!isWriting && (
          <button
            onClick={handleWriteReviewClick}
            className="px-5 py-2 bg-[#1C1B19] hover:bg-[#C5A880] text-white text-[11px] font-bold uppercase tracking-widest rounded-full transition-colors shadow-sm cursor-pointer"
          >
            {user ? "Write a Review" : "Sign in to Review"}
          </button>
        )}
      </div>

      <AnimatePresence>
        {isWriting && (
          <ReviewForm onCancel={() => setIsWriting(false)} onSubmitReview={handleFormSubmit} />
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-6">
        {!hasReviews ? (
          <p className="text-sm text-stone-500 font-sans italic text-center py-8">
            Be the first to review this heritage fabric.
          </p>
        ) : (
          reviews.map((review, idx) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="bg-white border border-[#F0EAE1] rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow relative"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-stone-100 rounded-full flex items-center justify-center text-stone-400">
                    <UserCircle2 size={24} />
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-stone-900">{review.name}</span>
                      {review.is_edited && (
                        <span className="text-[9px] text-stone-400 font-medium italic border border-stone-200 px-1.5 py-0.5 rounded-full">
                          Edited
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-stone-400 font-sans">
                      {review.date}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Edit Button (Only for owner) */}
                  {user && String(user.id) === String(review.user_id) && editingId !== review.id && (
                    <button
                      onClick={() => setEditingId(review.id)}
                      className="p-1.5 text-stone-400 hover:text-[#C5A880] transition-colors bg-stone-50 rounded-full hover:bg-stone-100"
                      title="Edit Review"
                    >
                      <Edit2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              {editingId === review.id ? (
                <div className="mt-4">
                  <ReviewForm 
                    initialData={{ rating: review.rating, text: review.text }}
                    isEdit={true}
                    onCancel={() => setEditingId(null)}
                    onSubmitReview={handleEditSubmit}
                  />
                </div>
              ) : (
                <>
                  <StarRating rating={review.rating} size="sm" />
                  <p className="text-[13.5px] font-sans text-stone-700 mt-3 leading-relaxed whitespace-pre-wrap">
                    {review.text}
                  </p>
                </>
              )}
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
