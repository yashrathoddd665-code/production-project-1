"use client";

import { useState, useEffect, useRef, useCallback } from "react";

export interface CoverflowDestination {
  name: string;
  region: string;
  tagline: string;
  description: string;
  image: string;
  tripType: string;
}

const DESTINATIONS: CoverflowDestination[] = [
  {
    name: "Kerala",
    region: "South India · Tropical",
    tagline: "Serene Backwaters & Misty Hills",
    description:
      "Houseboat journeys drifting along Alleppey's palm-shaded canals and fresh mountain tea gardens in Munnar.",
    image: "/images/kerela.jpg",
    tripType: "Customized Tour",
  },
  {
    name: "Himachal Pradesh",
    region: "North India · Himalayas",
    tagline: "Pine Valleys & Snow Peaks",
    description:
      "Crisp mountain air, scenic river drives, and peaceful Himalayan sanctuaries across Manali, Shimla, and Dharamshala.",
    image: "/images/himachalpradedh.jpg",
    tripType: "Customized Tour",
  },
  {
    name: "Rajasthan",
    region: "West India · Heritage",
    tagline: "Royal Forts & Desert Sunsets",
    description:
      "Majestic hilltop citadels, vibrant artisan bazaars, and starlit desert camps across Jaipur, Udaipur, and Jaisalmer.",
    image: "/images/rajasthan.jpg",
    tripType: "Customized Tour",
  },
  {
    name: "Uttarakhand",
    region: "North India · Spiritual & Adventure",
    tagline: "Sacred Rivers & Forest Trails",
    description:
      "Sacred Ganga riverfronts in Rishikesh & Haridwar, tranquil lakeside walks in Nainital, and panoramic Himalayan vistas.",
    image: "/images/uttrakhand.jpg",
    tripType: "Group Trip",
  },
  {
    name: "Pan India Expeditions",
    region: "Customized Group Journeys",
    tagline: "Tailor-Made Domestic Expeditions",
    description:
      "Specialized study tours, college excursions, industrial visits, and curated family getaways across India.",
    image: "/images/img1.jpg",
    tripType: "Educational Tour",
  },
];

interface DestinationCoverflowProps {
  onExplore: (prefill: {
    destination?: string;
    tripType?: string;
    specialRequests?: string;
  }) => void;
}

export default function DestinationCoverflow({ onExplore }: DestinationCoverflowProps) {
  const [activeIndex, setActiveIndex] = useState(1); // Start on Himachal Pradesh for balanced presentation
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const total = DESTINATIONS.length;

  const goToNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goToPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goToIndex = (idx: number) => {
    setActiveIndex(idx);
  };

  // Continuous 5-second autoplay with tab visibility and hover pause support
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;

    const startTimer = () => {
      if (timer) clearInterval(timer);

      // Check tab visibility
      if (typeof document !== "undefined" && document.hidden) {
        return;
      }

      // Check hover pause state
      if (isPaused) {
        return;
      }

      // Check accessibility reduced-motion preference
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      timer = setInterval(() => {
        setActiveIndex((prev) => (prev + 1) % total);
      }, 5000);
    };

    startTimer();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
      } else {
        startTimer();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isPaused, total]);

  // Mobile swipe gestures
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchEndXRef.current = null;
    setIsPaused(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartXRef.current !== null && touchEndXRef.current !== null) {
      const distance = touchStartXRef.current - touchEndXRef.current;
      const minSwipeDistance = 40;
      if (distance > minSwipeDistance) {
        goToNext();
      } else if (distance < -minSwipeDistance) {
        goToPrev();
      }
    }
    touchStartXRef.current = null;
    touchEndXRef.current = null;
    setIsPaused(false);
  };

  const activeDestination = DESTINATIONS[activeIndex];

  return (
    <section
      className="relative overflow-hidden bg-[#fbf9f5] py-20 sm:py-28 border-b border-[#e7decb]"
      role="region"
      aria-roledescription="carousel"
      aria-label="Explore India, One Journey at a Time 3D Coverflow"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto">
          <p className="flex items-center justify-center gap-3 text-xs font-bold uppercase tracking-[0.24em] text-[#ad7b2f]">
            <span className="h-px w-8 bg-[#bd8735]" />
            Curated Indian Destinations
            <span className="h-px w-8 bg-[#bd8735]" />
          </p>
          <h2 className="mt-4 text-3xl font-medium tracking-tight text-[#193d32] sm:text-5xl">
            Explore India, One Journey at a Time
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-7 text-[#68736c]">
            Swipe or click through our signature domestic destinations. Each journey is thoughtfully customized to your travel pace, preferences, and personal style.
          </p>
        </div>

        {/* 3D Coverflow Stage */}
        <div
          className="relative mt-12 sm:mt-16 h-[460px] sm:h-[540px] md:h-[580px] w-full flex items-center justify-center"
          style={{ perspective: "1200px" }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* 5 Distinct 3D Visual Slots: -2 (Far Left), -1 (Left), 0 (Center/Active), 1 (Right), 2 (Far Right) */}
          {[-2, -1, 0, 1, 2].map((slotOffset) => {
            const destIndex = (activeIndex + slotOffset + total * 10) % total;
            const dest = DESTINATIONS[destIndex];

            const isCenter = slotOffset === 0;
            const isLeft = slotOffset < 0;
            const absOffset = Math.abs(slotOffset);

            // Compute 3D translation & rotation values for this slot
            let translateX = 0;
            let rotateY = 0;
            let scale = 1;
            let zIndex = 30;
            let opacity = 1;

            if (isCenter) {
              translateX = 0;
              rotateY = 0;
              scale = 1;
              zIndex = 30;
              opacity = 1;
            } else if (absOffset === 1) {
              translateX = isLeft ? -190 : 190;
              rotateY = isLeft ? 32 : -32;
              scale = 0.84;
              zIndex = 20;
              opacity = 0.85;
            } else if (absOffset === 2) {
              translateX = isLeft ? -340 : 340;
              rotateY = isLeft ? 45 : -45;
              scale = 0.7;
              zIndex = 10;
              opacity = 0.55;
            }

            return (
              <div
                key={`slot-${slotOffset}`}
                onClick={() => {
                  if (slotOffset !== 0) {
                    setActiveIndex((prev) => (prev + slotOffset + total * 10) % total);
                  }
                }}
                style={{
                  transform: `translateX(${translateX}px) rotateY(${rotateY}deg) scale(${scale})`,
                  zIndex,
                  opacity,
                }}
                className={`absolute top-0 bottom-8 w-[270px] sm:w-[360px] md:w-[410px] rounded-3xl overflow-hidden cursor-pointer transition-all duration-[800ms] ease-out select-none shadow-2xl border ${
                  isCenter
                    ? "border-[#d8c39e] shadow-[#193d32]/25 ring-2 ring-[#e5c184]/70"
                    : "border-white/40 shadow-black/30 hover:opacity-95"
                }`}
              >
                {/* Background Image with smooth transition */}
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="h-full w-full object-cover transition-all duration-[800ms] ease-out"
                  loading={isCenter ? "eager" : "lazy"}
                />

                {/* Dark gradient overlay for typography readability */}
                <div
                  className={`absolute inset-0 transition-colors duration-[800ms] ${
                    isCenter
                      ? "bg-gradient-to-t from-[#0e241e]/95 via-[#193d32]/50 to-transparent"
                      : "bg-gradient-to-t from-[#0e241e]/90 via-[#193d32]/65 to-black/30"
                  }`}
                />

                {/* Region Badge */}
                <div className="absolute top-5 left-5 right-5 flex items-center justify-between z-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-black/40 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#f1d7a4] backdrop-blur-md">
                    <span>✦</span>
                    <span>{dest.region}</span>
                  </span>

                  {isCenter && (
                    <span className="rounded-full bg-[#e5c184] text-[#193d32] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-xs">
                      Active
                    </span>
                  )}
                </div>

                {/* Card Bottom Details */}
                <div className="absolute bottom-0 inset-x-0 p-6 sm:p-7 text-white z-10 transition-all duration-[800ms]">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#f1d7a4]">
                    {dest.tagline}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl sm:text-3xl text-white">
                    {dest.name}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-white/80 line-clamp-2 leading-relaxed">
                    {dest.description}
                  </p>

                  {/* Explore Button on the Active Center Card */}
                  {isCenter && (
                    <div className="mt-5 pt-4 border-t border-white/20 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onExplore({
                            destination: dest.name === "Pan India Expeditions" ? "" : dest.name,
                            tripType: dest.tripType,
                            specialRequests: `I would like to explore customized itinerary options for ${dest.name}.`,
                          });
                        }}
                        className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#193d32] hover:bg-[#f4e8d1] transition shadow-md active:scale-95 cursor-pointer"
                      >
                        <span>Explore {dest.name} ↗</span>
                      </button>

                      <span className="text-[11px] font-medium text-white/70">
                        {dest.tripType}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Carousel Navigation Controls */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-md mx-auto">
          {/* Arrow Buttons */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={goToPrev}
              aria-label="Previous destination"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d9d2c5] bg-white text-[#193d32] shadow-sm transition hover:border-[#193d32] hover:bg-[#193d32] hover:text-white active:scale-95 cursor-pointer"
            >
              <span className="text-2xl leading-none font-bold select-none">‹</span>
            </button>

            <button
              type="button"
              onClick={goToNext}
              aria-label="Next destination"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d9d2c5] bg-white text-[#193d32] shadow-sm transition hover:border-[#193d32] hover:bg-[#193d32] hover:text-white active:scale-95 cursor-pointer"
            >
              <span className="text-2xl leading-none font-bold select-none">›</span>
            </button>
          </div>

          {/* Indicator Dots */}
          <div className="flex items-center gap-2">
            {DESTINATIONS.map((dest, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={dest.name}
                  type="button"
                  onClick={() => goToIndex(idx)}
                  aria-label={`Go to ${dest.name}`}
                  className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "w-8 bg-[#193d32]"
                      : "w-2.5 bg-[#ded5c5] hover:bg-[#ad7b2f]"
                  }`}
                />
              );
            })}
          </div>

          {/* Quick Counter */}
          <span className="text-xs font-semibold text-[#8a918a]">
            {activeIndex + 1} / {total}
          </span>
        </div>
      </div>
    </section>
  );
}
