import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Star, Quote, MessageSquarePlus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useReviewModal } from '../lib/ReviewModalContext';

interface PublicReviewItem {
  id: string;
  rating: number;
  review_text: string;
  created_at: string;
}

/**
 * Continuous right-to-left looping review marquee for the About Page.
 * Displays ONLY star rating and review quote inside clean boxes —
 * no email addresses, no names, and no admin accept/reject/delete controls.
 */
export const AboutReviewsMarquee: React.FC = () => {
  const { openReviewModal, reviewSubmittedCount } = useReviewModal();
  const [reviews, setReviews] = useState<PublicReviewItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchApprovedReviews = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('customer_reviews')
        .select('id, rating, review_text, created_at')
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

    // Real-time subscription so newly approved or updated reviews enter the loop automatically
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
            {marqueeLoopItems.map((review, idx) => (
              <div
                key={`${review.id}-${idx}`}
                className="w-[260px] sm:w-[320px] md:w-[350px] shrink-0 bg-white border border-[#c4c7c7]/75 hover:border-black rounded-2xl p-5 sm:p-6 shadow-2xs transition-colors duration-200 flex flex-col justify-between gap-4"
              >
                {/* Stars Only */}
                <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 sm:w-[18px] sm:h-[18px] ${
                        s <= review.rating
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-neutral-200 fill-neutral-100'
                      }`}
                    />
                  ))}
                </div>

                {/* Review Quote Only (No email, no name, no admin actions) */}
                <div className="relative flex-grow">
                  <Quote className="w-5 h-5 text-neutral-200 mb-1.5" aria-hidden="true" />
                  <p className="font-display-tech text-xs sm:text-sm text-[#191c1b] leading-relaxed italic">
                    &ldquo;{review.review_text}&rdquo;
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
