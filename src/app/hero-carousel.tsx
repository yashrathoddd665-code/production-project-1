"use client";

import { useState, useEffect, useRef, useCallback } from "react";

export interface HeroDestinationCard {
  image: string;
  destination: string;
  tagline: string;
  description: string;
  region: string;
  tripType: string;
  ctaText: string;
}

const DESTINATIONS: HeroDestinationCard[] = [
  {
    image: "/images/kerela.jpg",
    destination: "Kerala",
    tagline: "Serene Backwaters & Emerald Hills",
    description: "Houseboat stays in Alleppey and misty tea plantations in Munnar.",
    region: "South India · Tropical",
    tripType: "Customized Tour",
    ctaText: "Plan Kerala Trip ↗",
  },
  {
    image: "/images/himachalpradedh.jpg",
    destination: "Himachal Pradesh",
    tagline: "Snow-Capped Peaks & Pine Valleys",
    description: "Crisp mountain trails and peaceful Himalayan valleys in Manali & Shimla.",
    region: "North India · Himalayas",
    tripType: "Customized Tour",
    ctaText: "Plan Himachal Trip ↗",
  },
  {
    image: "/images/rajasthan.jpg",
    destination: "Rajasthan",
    tagline: "Royal Palaces & Desert Sands",
    description: "Grand hilltop forts in Jaipur & Udaipur and golden dunes in Jaisalmer.",
    region: "West India · Heritage",
    tripType: "Customized Tour",
    ctaText: "Plan Rajasthan Trip ↗",
  },
  {
    image: "/images/uttrakhand.jpg",
    destination: "Uttarakhand",
    tagline: "Sacred Rivers & Forest Trails",
    description: "Spiritual riverfronts in Rishikesh and panoramic lake walks in Nainital.",
    region: "North India · Adventure",
    tripType: "Group Trip",
    ctaText: "Plan Uttarakhand Trip ↗",
  },
  {
    image: "/images/img1.jpg",
    destination: "Across India",
    tagline: "Custom Journeys Designed Around You",
    description: "Curated student tours, industrial visits, and family expeditions.",
    region: "Pan India Expeditions",
    tripType: "Customized Tour",
    ctaText: "Start Planning ↗",
  },
];

interface HeroCarouselProps {
  onPlanTrip: (prefill?: {
    destination?: string;
    tripType?: string;
    specialRequests?: string;
  }) => void;
}

export default function HeroCarousel({ onPlanTrip }: HeroCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(1); // Start on Himachal for immediate visual balance
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const total = DESTINATIONS.length;

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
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
        setCurrentIndex((prev) => (prev + 1) % total);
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

  // Touch swipe support for mobile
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

  const currentDestination = DESTINATIONS[currentIndex];

  return (
    <div
      className="relative w-full max-w-full overflow-hidden py-4 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      role="region"
      aria-roledescription="carousel"
      aria-label="Triti Expeditions Multi-Card Destination Showcase"
    >
      {/* Outer decorative subtle brand frame */}
      <div className="absolute -inset-1 rounded-[2.2rem] border border-[#e5d6b9] -z-10 pointer-events-none" />

      {/* 3D Multi-Card Stage */}
      <div
        className="relative h-[480px] sm:h-[530px] md:h-[560px] w-full flex items-center justify-center"
        style={{ perspective: "1100px" }}
      >
        {/* 5 Distinct 3D Visual Slots: -2 (Far Left), -1 (Left), 0 (Center/Active), 1 (Right), 2 (Far Right) */}
        {[-2, -1, 0, 1, 2].map((slotOffset) => {
          const destIndex = (currentIndex + slotOffset + total * 10) % total;
          const dest = DESTINATIONS[destIndex];

          const isCenter = slotOffset === 0;
          const isLeft = slotOffset < 0;
          const absOffset = Math.abs(slotOffset);

          // Responsive transform calculations for multi-card 3D perspective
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
            translateX = isLeft ? -135 : 135;
            rotateY = isLeft ? 26 : -26;
            scale = 0.84;
            zIndex = 20;
            opacity = 0.85;
          } else if (absOffset === 2) {
            translateX = isLeft ? -245 : 245;
            rotateY = isLeft ? 38 : -38;
            scale = 0.7;
            zIndex = 10;
            opacity = 0.45;
          }

          return (
            <div
              key={`hero-slot-${slotOffset}`}
              onClick={() => {
                if (slotOffset !== 0) {
                  setCurrentIndex((prev) => (prev + slotOffset + total * 10) % total);
                }
              }}
              style={{
                transform: `translateX(${translateX}px) rotateY(${rotateY}deg) scale(${scale})`,
                zIndex,
                opacity,
              }}
              className={`absolute w-[265px] sm:w-[325px] md:w-[365px] h-[430px] sm:h-[480px] md:h-[500px] rounded-[1.8rem] overflow-hidden cursor-pointer transition-all duration-[800ms] ease-out shadow-2xl ${
                isCenter
                  ? "ring-2 ring-[#e5c184] shadow-[#193d32]/35 border border-[#e5d6b9]"
                  : "shadow-black/35 hover:opacity-95 border border-white/25"
              }`}
            >
              {/* Destination Photo */}
              <img
                src={dest.image}
                alt={dest.destination}
                className="h-full w-full object-cover transition-all duration-[800ms] ease-out"
                loading={isCenter ? "eager" : "lazy"}
              />

              {/* Sophisticated gradient overlay */}
              <div
                className={`absolute inset-0 transition-opacity duration-[800ms] ${
                  isCenter
                    ? "bg-gradient-to-t from-[#0d221c]/95 via-[#193d32]/45 to-[#193d32]/25"
                    : "bg-gradient-to-t from-[#0d221c]/95 via-[#193d32]/65 to-black/30"
                }`}
              />

              {/* Top Tag & Active Status */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-black/45 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#f1d7a4] backdrop-blur-md">
                  <span>✦</span>
                  <span>{dest.region}</span>
                </span>

                {isCenter && (
                  <span className="rounded-full bg-[#e5c184] text-[#193d32] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-sm">
                    Featured
                  </span>
                )}
              </div>

              {/* Card Bottom Details */}
              <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 text-white z-10 flex flex-col justify-end transition-all duration-[800ms]">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#f1d7a4]">
                  {dest.destination}
                </p>
                <h3 className="mt-1 font-serif text-xl sm:text-2xl text-white leading-tight">
                  {dest.tagline}
                </h3>
                <p className="mt-2 text-xs text-white/80 line-clamp-2 leading-relaxed">
                  {dest.description}
                </p>

                {/* Plan Your Trip CTA on active center card */}
                {isCenter && (
                  <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlanTrip({
                          destination:
                            dest.destination === "Across India"
                              ? ""
                              : dest.destination,
                          tripType: dest.tripType,
                          specialRequests: `Interested in customized planning for ${dest.destination}.`,
                        });
                      }}
                      className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-[#193d32] shadow-md transition hover:bg-[#f4e8d1] active:scale-95 cursor-pointer"
                    >
                      <span>{dest.ctaText}</span>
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

        {/* Previous & Next Arrow Controls */}
        <div className="absolute inset-y-0 left-2 right-2 flex items-center justify-between pointer-events-none z-40">
          <button
            type="button"
            onClick={goToPrev}
            aria-label="Previous destination"
            className="pointer-events-auto flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-white/40 bg-black/40 text-white/95 backdrop-blur-md transition hover:bg-white hover:text-[#193d32] active:scale-95 cursor-pointer shadow-lg"
          >
            <span className="text-xl sm:text-2xl leading-none font-bold select-none">‹</span>
          </button>

          <button
            type="button"
            onClick={goToNext}
            aria-label="Next destination"
            className="pointer-events-auto flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-white/40 bg-black/40 text-white/95 backdrop-blur-md transition hover:bg-white hover:text-[#193d32] active:scale-95 cursor-pointer shadow-lg"
          >
            <span className="text-xl sm:text-2xl leading-none font-bold select-none">›</span>
          </button>
        </div>
      </div>

      {/* Pagination Indicators & Counter */}
      <div className="mt-4 flex items-center justify-center gap-3">
        <div className="flex items-center gap-2">
          {DESTINATIONS.map((dest, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={dest.destination}
                type="button"
                onClick={() => goToSlide(idx)}
                aria-label={`Go to ${dest.destination}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  isActive
                    ? "w-7 bg-[#193d32]"
                    : "w-2 bg-[#d9d2c5] hover:bg-[#ad7b2f]"
                }`}
              />
            );
          })}
        </div>
        <span className="text-xs font-semibold text-[#8a918a] ml-2">
          {currentIndex + 1} / {total}
        </span>
      </div>

      <p className="mt-2 text-center text-xs text-[#777b72]">
        Swipe or click side cards to explore destinations
      </p>
    </div>
  );
}
