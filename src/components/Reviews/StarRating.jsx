import React from "react";
import { Star } from "lucide-react";
import { motion } from "motion/react";

export default function StarRating({ rating, interactive = false, onRatingChange, size = "md" }) {
  const [hoverRating, setHoverRating] = React.useState(0);

  const starSize = size === "sm" ? 12 : size === "lg" ? 24 : 16;
  const gap = size === "sm" ? "gap-0.5" : "gap-1";

  return (
    <div className={`flex items-center ${gap}`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const isActive = star <= (hoverRating || rating);
        const isHalf = !isActive && star === Math.ceil(rating) && rating % 1 !== 0;

        return (
          <motion.button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onRatingChange(star)}
            onMouseEnter={() => interactive && setHoverRating(star)}
            onMouseLeave={() => interactive && setHoverRating(0)}
            whileHover={interactive ? { scale: 1.15 } : {}}
            whileTap={interactive ? { scale: 0.9 } : {}}
            className={`${interactive ? "cursor-pointer" : "cursor-default"} outline-none bg-transparent border-none p-0 relative`}
          >
            {/* Background Star */}
            <Star 
              size={starSize} 
              className={`text-[#DDD2BE]/40 stroke-[1px]`} 
              fill="currentColor"
            />
            {/* Active Star Overlay */}
            {(isActive || isHalf) && (
              <div 
                className="absolute inset-0 overflow-hidden" 
                style={{ width: isActive ? "100%" : "50%" }}
              >
                <Star 
                  size={starSize} 
                  className="text-amber-400 stroke-[1px]" 
                  fill="currentColor"
                />
              </div>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
