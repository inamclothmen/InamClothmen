import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import StarRating from "./StarRating";
import { Send, CheckCircle2 } from "lucide-react";

export default function ReviewForm({ onCancel, onSubmitReview, initialData = null, isEdit = false }) {
  const [rating, setRating] = useState(initialData?.rating || 0);
  const [text, setText] = useState(initialData?.text || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      setError("Please select a star rating.");
      return;
    }
    if (text.trim().length < 10) {
      setError("Please write at least 10 characters.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      await onSubmitReview({ rating, text });
      setIsSuccess(true);
      setTimeout(() => {
        onCancel();
      }, 2000);
    } catch (err) {
      setError(err.message || "Failed to submit review.");
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, height: 0 }}
      animate={{ opacity: 1, y: 0, height: "auto" }}
      exit={{ opacity: 0, y: 10, height: 0 }}
      className="bg-white border border-[#F0EAE1] rounded-2xl p-6 shadow-[0_10px_40px_rgba(28,27,25,0.04)] mb-8 overflow-hidden"
    >
      <AnimatePresence mode="wait">
        {isSuccess ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-8 text-center"
          >
            <CheckCircle2 className="w-12 h-12 text-[#C5A880] mb-3" />
            <h4 className="font-poppins text-lg font-medium text-stone-900 mb-1">
              {isEdit ? "Review Updated" : "Review Submitted"}
            </h4>
            <p className="text-xs text-stone-500 font-sans">Thank you for your feedback.</p>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-poppins font-bold tracking-[0.15em] text-stone-500 uppercase">
                Overall Rating
              </label>
              <StarRating rating={rating} interactive={true} onRatingChange={setRating} size="lg" />
            </div>

            <div className="flex flex-col gap-2 relative group">
              <label className="text-[10px] font-poppins font-bold tracking-[0.15em] text-stone-500 uppercase">
                Your Review
              </label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Share your experience with this premium fabric..."
                rows={4}
                className="w-full bg-[#FAF9F6] border border-[#F0EAE1] rounded-xl p-4 text-[13px] font-sans text-stone-900 focus:outline-none focus:border-[#C5A880] transition-colors resize-none"
              />
            </div>

            {error && (
              <p className="text-xs text-red-500 font-sans">{error}</p>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-2.5 text-xs font-poppins font-bold uppercase tracking-widest text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-8 py-2.5 bg-[#1C1B19] hover:bg-[#C5A880] text-white rounded-full text-xs font-poppins font-bold uppercase tracking-widest transition-all cursor-pointer shadow-md disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>{isEdit ? "Update" : "Submit"} <Send size={14} /></>
                )}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
