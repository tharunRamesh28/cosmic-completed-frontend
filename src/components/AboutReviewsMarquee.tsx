import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Star, MessageSquarePlus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useReviewModal } from '../lib/ReviewModalContext';

interface PublicReviewItem {
  id: string;
  customer_name: string;
  rating: number;
  review_text: string;
  created_at: string;
}

/**
 * Strip any embedded email address from stored customer_name (e.g. "Renee Vincent (mail@gmail.com)")
 * so public reviews never expose visitor email IDs.
 */
function getCleanDisplayName(rawName: string | null | undefined): string {
  if (!rawName) return 'Client';
  const stripped = rawName
    .replace(/\s*\([^)]*@[^)]*\)\s*/g, ' ')
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '')
    .trim();
  return stripped || 'Client';
}

/**
 * Continuous right-to-left looping review marquee for the About Page.
 * Displays reviewer avatar initial + clean name + (rating / 5) + stars + review quote box —
 * with NO email addresses and NO admin accept/reject/delete controls.
 */
export const AboutReviewsMarquee: React.FC = () => {
  const { openReviewModal, reviewSubmittedCount } = useReviewModal();
  const [reviews, setReviews] = useState<PublicReviewItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchApprovedReviews = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('customer_reviews')
        .select('id, customer_name, rating, review_text, created_at')
        .eq('status', 'approved')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setReviews(data as PublicReviewItem[]);
      }
    } catch {
      // Graceful fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApprovedReviews();

    const channel = supabase
      .channel('about-page-reviews-loop')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'customer_reviews' },
        () => {
          fetchApprovedReviews();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchApprovedReviews, reviewSubmittedCount]);

  // Repeat items enough times so a single half-track fills even ultra-wide screens seamlessly
  const marqueeLoopItems = useMemo(() => {
    if (reviews.length === 0) return [];
    const minCardsPerHalf = 6;
    const halfTrack: PublicReviewItem[] = [];
    while (halfTrack.length < minCardsPerHalf || halfTrack.length < reviews.length) {
      halfTrack.push(...reviews);
    }
    return [...halfTrack, ...halfTrack];
  }, [reviews]);

  const durationSeconds = useMemo(() => {
    const halfCount = marqueeLoopItems.length / 2;
    return Math.max(22, halfCount * 5);
  }, [marqueeLoopItems.length]);

  return (
    <section
      aria-label="Client Reviews"
      className="mb-16 sm:mb-20 pt-8 sm:pt-12 border-t border-[#c4c7c7]/30 select-none"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
        <div>
          <span className="font-mono-tech text-xs text-[#74a81e] font-bold uppercase tracking-wider block mb-2">
            # CLIENT FEEDBACK
          </span>
          <h2 className="font-display-tech text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#000000] tracking-tight">
            CLIENT REVIEWS.
          </h2>
        </div>

        <button
          type="button"
          onClick={openReviewModal}
          className="self-start sm:self-auto inline-flex items-center gap-2 bg-[#c8f179] hover:bg-[#bbf060] text-[#191c1b] px-4 py-2.5 rounded-xl font-mono-tech text-xs font-bold tracking-wider transition-all duration-200 border border-[#a8df48] shadow-2xs hover:shadow-[0_0_20px_rgba(200,241,121,0.4)] cursor-pointer"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>WRITE A REVIEW</span>
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-12 flex items-center justify-center font-mono-tech text-xs text-[#476800]">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 border-2 border-[#476800]/30 border-t-[#476800] rounded-full animate-spin" />
            <span>LOADING CLIENT REVIEWS...</span>
          </div>
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-white border border-[#c4c7c7]/60 rounded-2xl p-6 sm:p-8 text-center shadow-2xs">
          <p className="font-display-tech text-sm text-[#444748]">
            No approved reviews yet. Be the first to share your feedback!
          </p>
        </div>
      ) : (
        /* Continuous Right-to-Left Infinite Loop Container */
        <div className="marquee-container relative overflow-hidden w-full py-2">
          {/* Left & Right Soft Edge Fades */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-16 bg-gradient-to-r from-[#f9faf7] to-transparent z-10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-16 bg-gradient-to-l from-[#f9faf7] to-transparent z-10"
            aria-hidden="true"
          />

          <div
            className="animate-marquee-left flex w-max gap-4 sm:gap-5 will-change-transform"
            style={{ animationDuration: `${durationSeconds}s` }}
          >
            {marqueeLoopItems.map((review, idx) => {
              const displayName = getCleanDisplayName(review.customer_name);
              const initial = displayName.charAt(0).toUpperCase();
              const numericRating = Number(review.rating || 5).toFixed(1);

              return (
                <div
                  key={`${review.id}-${idx}`}
                  className="w-[275px] sm:w-[340px] md:w-[370px] shrink-0 bg-white border border-[#c4c7c7]/80 hover:border-black rounded-2xl p-5 sm:p-6 shadow-2xs transition-colors duration-200 flex flex-col justify-between gap-4"
                >
                  {/* Top Header: Black Initial Box + Name + Rating Score + Stars (No Email) */}
                  <div className="flex items-start gap-3 pb-3.5 border-b border-[#c4c7c7]/35">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-black text-[#c8f179] font-display-tech font-bold text-sm sm:text-base flex items-center justify-center shrink-0">
                      {initial}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <h3 className="font-display-tech text-sm sm:text-base font-bold text-[#000000] truncate">
                          {displayName}
                        </h3>
                        <span className="font-mono-tech text-xs text-[#74786d] shrink-0">
                          ({numericRating} / 5)
                        </span>
                      </div>

                      <div
                        className="flex items-center gap-0.5 mt-1"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                              s <= review.rating
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-neutral-200 fill-neutral-100'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Inner Review Quote Box */}
                  <div className="bg-[#f9faf7] border border-[#c4c7c7]/50 rounded-xl px-3.5 py-3 flex-grow">
                    <p className="font-display-tech text-xs sm:text-sm text-[#191c1b] leading-relaxed italic">
                      &ldquo;{review.review_text}&rdquo;
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
