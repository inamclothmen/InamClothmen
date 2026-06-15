import React, { useState } from "react";
import { Star, CheckCircle, MessageSquare, Plus, PenSquare } from "lucide-react";
import { Review } from "../types";
import { CLIENT_REVIEWS } from "../data";

export default function ReviewSection() {
  const [reviewsList, setReviewsList] = useState<Review[]>(CLIENT_REVIEWS);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Form states
  const [userName, setUserName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [alertSuccess, setAlertSuccess] = useState(false);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !comment.trim()) return;

    const newReview: Review = {
      id: `custom-r-${Date.now()}`,
      userName,
      rating,
      date: "Just Now",
      comment,
      verified: true
    };

    setReviewsList((prev) => [newReview, ...prev]);
    setAlertSuccess(true);
    setUserName("");
    setComment("");
    setRating(5);

    setTimeout(() => {
      setAlertSuccess(false);
      setIsFormOpen(false);
    }, 2000);
  };

  return (
    <section className="py-16 md:py-24 bg-[#FAF9F6] border-t border-[#F0EAE1]" id="feedback-reviews-segment">
      <div className="max-w-5xl mx-auto px-4 md:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-center md:items-end justify-between gap-6 mb-12 md:mb-16">
          <div className="text-center md:text-left">
            <span className="text-[0.65rem] md:text-xs font-sans tracking-[0.3em] text-[#C5A880] uppercase font-bold block mb-2">
              VERIFIABLE SHELTER DIALOGUE
            </span>
            <h2 className="font-sans text-2xl md:text-4xl text-[#1C1B19] font-medium tracking-tight">
              Customer Conversations
            </h2>
            <div className="w-12 h-[2.5px] bg-[#C5A880] mt-3 md:mx-0 mx-auto"></div>
          </div>

          <button
            onClick={() => setIsFormOpen(!isFormOpen)}
            className="px-4.5 py-2.5 bg-white border border-[#DDD2BE] hover:border-[#1C1B19] text-[#1C1B19] font-sans text-xs font-bold tracking-widest rounded-none flex items-center gap-2 transition-all cursor-pointer shadow-none"
            id="review-write-toggle"
          >
            <PenSquare className="w-4 h-4 text-[#C5A880]" />
            <span>WRITE A REVIEW</span>
          </button>
        </div>

        {/* 2. ADD REVIEWS FORM CONTAINER COMPONENT */}
        {isFormOpen && (
          <div className="bg-white rounded-none border border-[#EADFC7] p-6 md:p-8 mb-10 shadow-none max-w-xl mx-auto animate-scaleIn">
            <h3 className="font-sans text-lg text-[#1C1B19] font-medium mb-4 text-center">
              Write Your Experience
            </h3>

            <form onSubmit={handleSubmitReview} className="flex flex-col gap-4 text-left">
              <div>
                <label className="text-[0.62rem] font-sans font-bold text-[#1C1B19] uppercase tracking-wider block mb-1">
                  YOUR COMPREHENSIVE NAME
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Barrister Salman Khan"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#DDD2BE] rounded-none px-3.5 py-2.5 text-xs font-sans focus:outline-none focus:border-[#C5A880]"
                />
              </div>

              <div>
                <label className="text-[0.62rem] font-sans font-bold text-[#1C1B19] uppercase tracking-wider block mb-1">
                  RATING DESIGNATION (1 - 5 STARS)
                </label>
                <div className="flex items-center gap-1.5 mt-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 text-amber-500 rounded hover:scale-110 transition-transform"
                    >
                      <Star className={`w-6 h-6 ${star <= rating ? "fill-amber-500" : "opacity-30"}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[0.62rem] font-sans font-bold text-[#1C1B19] uppercase tracking-wider block mb-1">
                  YOUR HONEST REVIEW
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Tell us about the drape fall, weave structure, shrinkage, packaging weight, or courier speeds..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#DDD2BE] rounded-none px-3.5 py-2.5 text-xs font-sans focus:outline-none focus:border-[#C5A880]"
                />
              </div>

              {alertSuccess && (
                <div className="p-3 bg-green-50 text-green-600 font-sans text-center text-xs rounded-none border border-green-200">
                  ✓ Verified review added successfully! Thank you.
                </div>
              )}

              <button
                type="submit"
                disabled={alertSuccess}
                className="w-full py-3 bg-[#1C1B19] hover:bg-[#C5A880] text-white font-sans text-xs font-bold tracking-widest rounded-none transition-colors cursor-pointer"
                id="submit-custom-review"
              >
                SUBMIT VERIFIABLE REVIEW
              </button>
            </form>
          </div>
        )}

        {/* 3. REVIEWS GRID DISPLAY */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviewsList.map((rev) => (
            <div
              key={rev.id}
              className="p-6 bg-white rounded-none border border-[#F0EAE1]/80 hover:border-[#DDD2BE] shadow-none flex flex-col justify-between text-left"
              id={`review-card-${rev.id}`}
            >
              <div>
                {/* Customer Stars and profile row */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-none bg-[#EADFC7]/55 text-[#C5A880] flex items-center justify-center font-sans text-sm font-bold border border-[#DDD2BE]">
                      {rev.userName.charAt(0)}
                    </span>
                    <div>
                      <p className="text-xs font-sans font-bold text-[#1C1B19]">{rev.userName}</p>
                      <p className="text-[0.65rem] text-[#8A847A] font-sans">{rev.date}</p>
                    </div>
                  </div>

                  <div className="flex text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${i < rev.rating ? "fill-amber-500" : "opacity-30"}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Comment text */}
                <p className="text-xs md:text-sm text-[#5C564E] font-sans font-light leading-relaxed mb-4">
                  "{rev.comment}"
                </p>
              </div>

              {/* Verified Badge indicator */}
              {rev.verified && (
                <div className="flex items-center gap-1 text-[0.62rem] text-green-600 font-sans font-bold tracking-wider pt-2 border-t border-dashed border-[#F5EFE6]">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>VERIFIED INAM SUITER SPECIMEN</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Brand stats row */}
        <div className="mt-12 pt-8 border-t border-[#F0EAE1] flex flex-wrap items-center justify-center gap-8 text-center text-[#8A847A] font-sans text-[0.7rem] tracking-widest font-bold">
          <span>AVERAGE RATING: 4.88 ★ / 5</span>
          <span className="hidden sm:inline-block">•</span>
          <span>99% REPEAT PURCHASERS</span>
          <span className="hidden sm:inline-block">•</span>
          <span>25,000+ PAKISTANI SHALWAR SUITS DELIVERED</span>
        </div>

      </div>
    </section>
  );
}
