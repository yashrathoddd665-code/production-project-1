"use client";

import { useState, useEffect, useRef } from "react";
import EnquiryForm from "./enquiry-form";
import HeroCarousel from "./hero-carousel";
import DestinationCoverflow from "./destination-coverflow";

const phoneNumbers = ["9158289365", "7798212558"];
const businessEmail = "tritiexpeditions@gmail.com";
const whatsappLink = `https://wa.me/91${phoneNumbers[0]}`;
const instagramUrl = "https://www.instagram.com/triti_expeditions?vrfl=bDJ5MmZrNHNiY3hx";
const facebookUrl = "https://www.facebook.com/tritiexpeditions";

const destinations = [
  {
    name: "Himachal Pradesh",
    region: "North India · Himalayas",
    description:
      "Snow-capped peaks, scenic valleys of Manali, Shimla, and Dharamshala, and tranquil pine trails.",
    image: "/images/himachalpradedh.jpg",
    tripType: "Customized Tour",
  },
  {
    name: "Kerala",
    region: "South India · Tropical",
    description:
      "Serene backwaters of Alleppey, lush tea estates of Munnar, and peaceful coastal beaches.",
    image: "/images/kerela.jpg",
    tripType: "Customized Tour",
  },
  {
    name: "Rajasthan",
    region: "West India · Heritage",
    description:
      "Majestic forts, grand royal palaces, vibrant bazaars, and golden desert camps in Jaisalmer.",
    image: "/images/rajasthan.jpg",
    tripType: "Customized Tour",
  },
  {
    name: "Uttarakhand",
    region: "North India · Spiritual & Adventure",
    description:
      "Holy riverfronts of Rishikesh & Haridwar, serene lakeside walks in Nainital, and panoramic Himalayan views.",
    image: "/images/uttrakhand.jpg",
    tripType: "Group Trip",
  },
];

const packages = [
  {
    title: "Himalayan Highlands Escape",
    destination: "Himachal Pradesh",
    tripType: "Customized Tour",
    badge: "Most Popular",
    duration: "Flexible (5 - 8 Days)",
    highlights: ["Shimla & Kufri", "Manali & Solang Valley", "Scenic mountain drives"],
    pricingNote: "Custom pricing based on dates & group size",
  },
  {
    title: "Kerala Backwaters & Hills Retreat",
    destination: "Kerala",
    tripType: "Customized Tour",
    badge: "Leisure & Nature",
    duration: "Flexible (4 - 7 Days)",
    highlights: ["Munnar tea gardens", "Alleppey houseboat stay", "Periyar wildlife reserve"],
    pricingNote: "Custom pricing based on preferences & hotel category",
  },
  {
    title: "Royal Heritage of Rajasthan",
    destination: "Rajasthan",
    tripType: "Group Trip",
    badge: "Culture & History",
    duration: "Flexible (6 - 9 Days)",
    highlights: ["Jaipur Pink City & forts", "Udaipur lake palace", "Desert safari & folk culture"],
    pricingNote: "Custom pricing for family & group departures",
  },
  {
    title: "Educational & Industrial Study Visit",
    destination: "Pan India",
    tripType: "Educational Tour",
    badge: "Student & Institute Focus",
    duration: "Custom (3 - 7 Days)",
    highlights: ["Industry site visits", "College study tours", "Coordinated group transport & stay"],
    pricingNote: "Tailored quotations for colleges & organizations",
  },
];

const services = [
  {
    number: "01",
    title: "Customized Tours",
    tripType: "Customized Tour",
    description:
      "Personalized itineraries designed around your travel preferences, interests and budget.",
    icon: "✳",
  },
  {
    number: "02",
    title: "Group Trips",
    tripType: "Group Trip",
    description:
      "Discover memorable destinations with friends, family and fellow travellers.",
    icon: "↗",
  },
  {
    number: "03",
    title: "Educational Tours",
    tripType: "Educational Tour",
    description:
      "Meaningful journeys that bring learning, discovery and exploration together.",
    icon: "⌘",
  },
  {
    number: "04",
    title: "Industrial Visits",
    tripType: "Industrial Visit",
    description:
      "Organized industry visits for educational institutions and student groups.",
    icon: "◈",
  },
];

interface ReviewPhoto {
  id: string;
  url: string;
  caption?: string;
}

interface Review {
  id: string;
  authorName: string;
  destinationOrTrip: string;
  rating: number;
  comment: string;
  date: string;
  photos?: ReviewPhoto[];
  isApproved: boolean;
}

// Initial approved reviews list - empty state by default to maintain strict authenticity
const initialApprovedReviews: Review[] = [];

// Maximum limits for uploads
const MAX_PHOTOS = 4;
const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ACCEPTED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPrefill, setSelectedPrefill] = useState<{
    tripType?: string;
    destination?: string;
    specialRequests?: string;
  }>({});

  // Review submission modal & state
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [approvedReviews] = useState<Review[]>(initialApprovedReviews);
  const [reviewFormData, setReviewFormData] = useState({
    authorName: "",
    destinationOrTrip: "",
    rating: 5,
    comment: "",
    hasConsent: false,
  });

  // Photo uploads state (client-side preview URLs with File references)
  const [selectedPhotos, setSelectedPhotos] = useState<
    Array<{ id: string; file: File; previewUrl: string }>
  >([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Lightbox preview for gallery photos
  const [activeLightboxPhoto, setActiveLightboxPhoto] = useState<string | null>(null);

  // Social media dropdown menu state
  const [isSocialOpen, setIsSocialOpen] = useState(false);
  const desktopSocialRef = useRef<HTMLDivElement>(null);
  const mobileSocialRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      const clickedInsideDesktop = desktopSocialRef.current?.contains(target);
      const clickedInsideMobile = mobileSocialRef.current?.contains(target);

      if (!clickedInsideDesktop && !clickedInsideMobile) {
        setIsSocialOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsSocialOpen(false);
      }
    }

    if (isSocialOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSocialOpen]);

  const openEnquiry = (prefill?: {
    tripType?: string;
    destination?: string;
    specialRequests?: string;
  }) => {
    setSelectedPrefill(prefill || {});
    setIsModalOpen(true);
  };

  const closeEnquiry = () => {
    setIsModalOpen(false);
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (selectedPhotos.length + files.length > MAX_PHOTOS) {
      setPhotoError(
        `You can upload a maximum of ${MAX_PHOTOS} photos. Please choose up to ${MAX_PHOTOS - selectedPhotos.length
        } more.`
      );
      e.target.value = "";
      return;
    }

    const newPhotos: Array<{ id: string; file: File; previewUrl: string }> = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Validate MIME type
      if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
        setPhotoError(
          `"${file.name}" is not an accepted format. Only JPG, PNG, and WebP images are allowed.`
        );
        e.target.value = "";
        return;
      }

      // Validate File Size
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setPhotoError(
          `"${file.name}" exceeds the ${MAX_FILE_SIZE_MB}MB size limit. Please choose a smaller photo.`
        );
        e.target.value = "";
        return;
      }

      const previewUrl = URL.createObjectURL(file);
      newPhotos.push({
        id: `${Date.now()}-${i}-${Math.random().toString(36).substring(2, 7)}`,
        file,
        previewUrl,
      });
    }

    setSelectedPhotos((prev) => [...prev, ...newPhotos]);
    e.target.value = "";
  };

  const removePhoto = (idToRemove: string) => {
    setSelectedPhotos((prev) => {
      const target = prev.find((p) => p.id === idToRemove);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((p) => p.id !== idToRemove);
    });
    setPhotoError(null);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhotoError(null);

    const trimmedAuthor = reviewFormData.authorName.trim();
    if (!trimmedAuthor) {
      setPhotoError("Please enter your name.");
      return;
    }

    if (/\d/.test(trimmedAuthor)) {
      setPhotoError("Name cannot contain numbers or digits.");
      return;
    }

    if (!/^[\p{L}\s.'\-]{2,60}$/u.test(trimmedAuthor)) {
      setPhotoError("Please enter a valid name (letters, spaces, hyphens, and apostrophes only).");
      return;
    }

    if (!reviewFormData.comment.trim()) {
      setPhotoError("Please write your review feedback.");
      return;
    }

    if (!reviewFormData.hasConsent) {
      setPhotoError("Please confirm your consent to publish your review and photos.");
      return;
    }

    setIsSubmittingReview(true);

    // Simulate async submission handling (validation & pending review packaging)
    await new Promise((resolve) => setTimeout(resolve, 600));

    setIsSubmittingReview(false);
    setReviewSubmitted(true);
  };

  const closeReviewModal = () => {
    // Revoke any created Object URLs to prevent memory leaks
    selectedPhotos.forEach((p) => {
      if (p.previewUrl) URL.revokeObjectURL(p.previewUrl);
    });

    setIsReviewModalOpen(false);
    setReviewSubmitted(false);
    setIsSubmittingReview(false);
    setSelectedPhotos([]);
    setPhotoError(null);
    setReviewFormData({
      authorName: "",
      destinationOrTrip: "",
      rating: 5,
      comment: "",
      hasConsent: false,
    });
  };

  return (
    <main className="min-h-screen bg-[#fbf9f5] text-[#192c27]">
      <div className="bg-[#193d32] px-5 py-2 text-center text-xs tracking-wide text-white sm:text-sm">
        Thoughtfully planned journeys across India · Based in Vasai, Mumbai
      </div>

      <header className="sticky top-0 z-20 border-b border-[#e9e3d8] bg-[#fbf9f5]/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <a href="/" className="flex shrink-0 items-center">
            <img
              src="/triti-logo.png"
              alt="Triti Expeditions"
              className="h-16 w-16 rounded-full object-contain sm:h-20 sm:w-20"
            />
            <span className="ml-3 text-sm font-semibold tracking-[0.12em] text-[#193d32] sm:text-base">
              TRITI EXPEDITIONS
            </span>
          </a>

          <div className="hidden items-center gap-7 text-sm md:flex">
            <a href="#destinations" className="hover:text-[#bd8735] transition">
              Destinations
            </a>
            <a href="#packages" className="hover:text-[#bd8735] transition">
              Tour Packages
            </a>
            <a href="#services" className="hover:text-[#bd8735] transition">
              Our Services
            </a>
            <a href="#about" className="hover:text-[#bd8735] transition">
              About Us
            </a>
            <a href="#reviews" className="hover:text-[#bd8735] transition">
              Reviews
            </a>
            <a href="#contact" className="hover:text-[#bd8735] transition">
              Contact
            </a>
            {/* Social Media Dropdown Menu */}
            <div className="relative" ref={desktopSocialRef}>
              <button
                type="button"
                id="social-media-menu-button"
                aria-haspopup="true"
                aria-expanded={isSocialOpen}
                onClick={() => setIsSocialOpen((prev) => !prev)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown" && !isSocialOpen) {
                    e.preventDefault();
                    setIsSocialOpen(true);
                  }
                }}
                className="inline-flex items-center gap-1.5 font-medium text-[#ad7b2f] hover:text-[#193d32] transition py-1 focus:outline-none cursor-pointer"
              >
                <span>Social Media</span>
                <span
                  aria-hidden="true"
                  className={`text-xs transition-transform duration-200 ${
                    isSocialOpen ? "rotate-180" : ""
                  }`}
                >
                  ⌄
                </span>
              </button>

              {isSocialOpen && (
                <div
                  role="menu"
                  aria-orientation="vertical"
                  aria-labelledby="social-media-menu-button"
                  className="absolute right-0 mt-2 w-48 rounded-2xl border border-[#e4ded2] bg-[#fbf9f5] p-2 shadow-xl ring-1 ring-black/5 z-50 animate-in fade-in zoom-in-95 duration-150"
                >
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#193d32] hover:bg-[#f2ece2] hover:text-[#ad7b2f] transition"
                  >
                    <span>Instagram</span>
                    <span className="text-xs">↗</span>
                  </a>
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#193d32] hover:bg-[#f2ece2] hover:text-[#ad7b2f] transition"
                  >
                    <span>Facebook</span>
                    <span className="text-xs">↗</span>
                  </a>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Mobile Social Media Dropdown */}
            <div className="relative md:hidden" ref={mobileSocialRef}>
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={isSocialOpen}
                onClick={() => setIsSocialOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-full border border-[#d9d2c5] bg-white px-3 py-1.5 text-xs font-medium text-[#ad7b2f] hover:text-[#193d32] transition cursor-pointer"
              >
                <span>Social</span>
                <span
                  aria-hidden="true"
                  className={`text-[10px] transition-transform duration-200 ${
                    isSocialOpen ? "rotate-180" : ""
                  }`}
                >
                  ⌄
                </span>
              </button>

              {isSocialOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-44 rounded-2xl border border-[#e4ded2] bg-[#fbf9f5] p-1.5 shadow-xl ring-1 ring-black/5 z-50"
                >
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#193d32] hover:bg-[#f2ece2] hover:text-[#ad7b2f] transition"
                  >
                    <span>Instagram</span>
                    <span className="text-xs">↗</span>
                  </a>
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#193d32] hover:bg-[#f2ece2] hover:text-[#ad7b2f] transition"
                  >
                    <span>Facebook</span>
                    <span className="text-xs">↗</span>
                  </a>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => openEnquiry()}
              className="rounded-full bg-[#193d32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#285646] cursor-pointer"
            >
              Plan Your Trip ↗
            </button>
          </div>
        </nav>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:py-20 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div className="max-w-xl">
          <p className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.24em] text-[#ad7b2f]">
            <span className="h-px w-9 bg-[#bd8735]" />
            Your journey, thoughtfully planned
          </p>

          <h1 className="text-5xl font-medium leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
            India is waiting.
            <span className="mt-2 block font-serif italic text-[#b78336]">
              Let&apos;s explore.
            </span>
          </h1>

          <p className="mt-7 max-w-lg text-base leading-8 text-[#68736c] sm:text-lg">
            From personalized holidays to educational tours and industrial
            visits, we help turn your travel plans into memorable journeys
            across India.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href="#services"
              className="rounded-full bg-[#193d32] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#285646]"
            >
              Discover Our Services ↗
            </a>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-[#d9d2c5] px-7 py-4 text-sm font-semibold transition hover:border-[#193d32]"
            >
              Talk to Our Team
            </a>
          </div>

          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-4 border-t border-[#e4ded3] pt-6">
            <div>
              <p className="text-2xl font-semibold">Since 2018</p>
              <p className="mt-1 text-xs text-[#68736c]">
                Travel experience
              </p>
            </div>
            <div>
              <p className="text-2xl font-semibold">Your budget</p>
              <p className="mt-1 text-xs text-[#68736c]">
                Your travel style
              </p>
            </div>
            <div>
              <p className="text-2xl font-semibold">Across India</p>
              <p className="mt-1 text-xs text-[#68736c]">
                Domestic journeys
              </p>
            </div>
          </div>
        </div>

        <HeroCarousel onPlanTrip={openEnquiry} />
      </section>

      {/* 3D Coverflow Destination Carousel */}
      <DestinationCoverflow onExplore={openEnquiry} />

      {/* Featured Destinations Showcase */}
      <section id="destinations" className="bg-[#f4efe6] py-20 sm:py-24 border-y border-[#e7decb]">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#ad7b2f]">
                Handpicked Destinations
              </p>
              <h2 className="mt-3 text-3xl font-medium tracking-tight sm:text-5xl text-[#193d32]">
                Explore India&apos;s most breathtaking landscapes.
              </h2>
              <p className="mt-4 leading-7 text-[#68736c]">
                From the snow-dusted heights of the Himalayas to the tropical backwaters of Kerala and the royal palaces of Rajasthan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openEnquiry()}
              className="self-start md:self-auto rounded-full bg-[#193d32] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#285646] cursor-pointer"
            >
              Custom Destination Enquiry ↗
            </button>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {destinations.map((dest) => (
              <div
                key={dest.name}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#ded5c2] bg-white transition duration-300 hover:-translate-y-1.5 hover:shadow-xl"
              >
                <div className="relative h-56 w-full overflow-hidden bg-[#e4ded3]">
                  <img
                    src={dest.image}
                    alt={dest.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
                  <span className="absolute bottom-3 left-4 text-xs font-medium uppercase tracking-wider text-white/90">
                    {dest.region}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="text-xl font-semibold text-[#193d32]">{dest.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#68736c]">{dest.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      openEnquiry({
                        destination: dest.name,
                        tripType: dest.tripType,
                        specialRequests: `Interested in planning a trip to ${dest.name}.`,
                      })
                    }
                    className="mt-6 inline-flex items-center text-sm font-semibold text-[#193d32] group-hover:text-[#ad7b2f] cursor-pointer"
                  >
                    Plan a trip to {dest.name} ↗
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Tour Packages */}
      <section id="packages" className="py-20 sm:py-24 bg-[#fbf9f5]">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#ad7b2f]">
              Curated Experiences
            </p>
            <h2 className="mt-3 text-3xl font-medium tracking-tight sm:text-5xl text-[#193d32]">
              Featured tour packages.
            </h2>
            <p className="mt-4 leading-7 text-[#68736c]">
              Carefully designed itineraries balanced for comfort, discovery, and value. Each package can be customized to your group size and schedule.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {packages.map((pkg) => (
              <div
                key={pkg.title}
                className="group flex flex-col justify-between rounded-2xl border border-[#e5ded0] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#c7a66e] hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#f4ebd9] px-3 py-1 text-xs font-semibold text-[#ad7b2f]">
                      {pkg.badge}
                    </span>
                    <span className="text-xs text-[#8a918a]">{pkg.duration}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-[#193d32]">{pkg.title}</h3>
                  <p className="mt-1 text-xs font-medium text-[#ad7b2f]">{pkg.destination} · {pkg.tripType}</p>

                  <div className="mt-4 space-y-1.5 border-t border-[#f0eae1] pt-4">
                    {pkg.highlights.map((item) => (
                      <div key={item} className="flex items-center gap-2 text-xs text-[#68736c]">
                        <span className="text-[#ad7b2f]">✓</span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>

                  <p className="mt-4 text-xs italic text-[#8a918a]">{pkg.pricingNote}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      destination: pkg.destination,
                      tripType: pkg.tripType,
                      specialRequests: `Interested in ${pkg.title} (${pkg.duration}).`,
                    })
                  }
                  className="mt-6 w-full rounded-full border border-[#193d32] py-2.5 text-center text-xs font-semibold text-[#193d32] transition group-hover:bg-[#193d32] group-hover:text-white cursor-pointer"
                >
                  Enquire for Itinerary ↗
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="services" className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#ad7b2f]">
              Travel your way
            </p>
            <h2 className="mt-4 text-3xl font-medium tracking-tight sm:text-5xl">
              Every journey starts with an idea.
            </h2>
            <p className="mt-5 leading-7 text-[#68736c]">
              Whether you are planning a personal getaway or an educational
              group visit, we can help you explore the right options.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <article
                key={service.number}
                className="group rounded-2xl border border-[#e9e4da] bg-[#fbf9f5] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#c7a66e] hover:shadow-lg flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl text-[#bd8735]">
                      {service.icon}
                    </span>
                    <span className="text-xs text-[#8a918a]">
                      {service.number}
                    </span>
                  </div>
                  <h3 className="mt-8 text-xl font-semibold">{service.title}</h3>
                  <p className="mt-3 min-h-24 text-sm leading-7 text-[#68736c]">
                    {service.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      tripType: service.tripType,
                      specialRequests: `Interested in ${service.title}.`,
                    })
                  }
                  className="mt-5 inline-flex items-center text-sm font-semibold text-[#193d32] group-hover:text-[#ad7b2f] text-left cursor-pointer"
                >
                  Enquire about {service.title} ↗
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="grid gap-8 rounded-3xl bg-[#e9eee7] p-8 sm:p-12 lg:grid-cols-2 lg:p-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#ad7b2f]">
              A little about us
            </p>
            <h2 className="mt-4 max-w-lg text-3xl font-medium leading-tight sm:text-4xl">
              Thoughtful travel. Personal experiences.
            </h2>
          </div>
          <div className="flex flex-col justify-center">
            <p className="leading-8 text-[#53665b]">
              Triti Expeditions has been operating since 2018, offering
              customized domestic tours, group trips, educational tours and
              industrial visits. We aim to make travel planning easier with
              options suited to different preferences and budgets.
            </p>
            <p className="mt-4 text-sm font-semibold text-[#193d32]">
              Based in Vasai West, Maharashtra
            </p>
          </div>
        </div>
      </section>

      {/* Customer Reviews & Testimonials Section */}
      <section id="reviews" className="bg-[#fbf9f5] py-20 sm:py-24 border-t border-[#e9e3d8]">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#ad7b2f]">
                Guest Experiences
              </p>
              <h2 className="mt-3 text-3xl font-medium tracking-tight sm:text-5xl text-[#193d32]">
                Customer reviews & testimonials.
              </h2>
              <p className="mt-4 leading-7 text-[#68736c]">
                Real feedback from travelers who have explored India with Triti Expeditions. Every review submitted by our guests is individually verified.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsReviewModalOpen(true)}
              className="self-start md:self-auto rounded-full border border-[#193d32] bg-white px-6 py-3 text-sm font-semibold text-[#193d32] transition hover:bg-[#193d32] hover:text-white cursor-pointer"
            >
              Write a Review ✍
            </button>
          </div>

          {approvedReviews.length > 0 ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {approvedReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-[#e8e2d5] bg-white p-7 shadow-sm transition hover:shadow-md flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1 text-[#ad7b2f] text-sm">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <span key={i}>★</span>
                      ))}
                      {Array.from({ length: 5 - rev.rating }).map((_, i) => (
                        <span key={i} className="text-[#ded5c5]">★</span>
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-7 text-[#46544e] italic">
                      &ldquo;{rev.comment}&rdquo;
                    </p>

                    {/* Customer Trip Photos Gallery */}
                    {rev.photos && rev.photos.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-[#f0eae0]">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#ad7b2f] mb-2.5">
                          Trip Photos ({rev.photos.length})
                        </p>
                        <div className="grid grid-cols-4 gap-2">
                          {rev.photos.map((photo) => (
                            <button
                              key={photo.id}
                              type="button"
                              onClick={() => setActiveLightboxPhoto(photo.url)}
                              className="group relative aspect-square overflow-hidden rounded-xl border border-[#e0d8ca] bg-[#f5efe4] focus:outline-none focus:ring-2 focus:ring-[#193d32] cursor-pointer"
                              aria-label="View enlarged trip photo"
                            >
                              <img
                                src={photo.url}
                                alt={photo.caption || "Guest trip photo"}
                                className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                              />
                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="mt-6 border-t border-[#f2ede4] pt-4">
                    <p className="font-semibold text-sm text-[#193d32]">{rev.authorName}</p>
                    <p className="text-xs text-[#8a918a]">{rev.destinationOrTrip} · {rev.date}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-12 rounded-3xl border border-dashed border-[#d9d0be] bg-[#f5efe4]/60 p-8 sm:p-12 text-center">
              <div className="mx-auto max-w-xl">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#e8deca] text-xl text-[#ad7b2f]">
                  ✦
                </span>
                <h3 className="mt-4 text-xl font-semibold text-[#193d32]">
                  Traveled with Triti Expeditions?
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#68736c]">
                  We prioritize genuine transparency: We do not display synthetic ratings or invented customer testimonials. If you have journeyed with us on a customized tour, group departure, or educational visit, share your experience with future travelers.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsReviewModalOpen(true)}
                    className="rounded-full bg-[#193d32] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#285646] cursor-pointer"
                  >
                    Share Your Travel Feedback ✍
                  </button>
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-[#cfc5b0] bg-white px-5 py-3 text-sm font-semibold text-[#193d32] transition hover:border-[#193d32]"
                  >
                    View Community on Instagram ↗
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="contact" className="bg-[#193d32] px-5 py-20 text-white sm:py-24">
        <div className="mx-auto max-w-7xl">
          {/* Dedicated Trip Planning Hero / Call-to-Action */}
          <div className="rounded-3xl border border-white/15 bg-white/5 p-8 sm:p-12 backdrop-blur mb-12">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#e6c487]">
                  Ready to explore?
                </p>
                <h2 className="mt-3 text-3xl font-medium leading-tight sm:text-4xl">
                  Start your custom travel enquiry
                </h2>
                <p className="mt-3 text-base leading-7 text-white/80">
                  Tell us about your destination, travel dates, and group size. We&apos;ll formulate a tailored itinerary and connect with you on WhatsApp.
                </p>
              </div>
              <div className="flex flex-wrap gap-4 items-center">
                <button
                  type="button"
                  onClick={() => openEnquiry()}
                  className="rounded-full bg-[#e5c184] px-8 py-4 text-center text-sm font-bold text-[#193d32] hover:bg-white transition cursor-pointer"
                >
                  Start an Enquiry ↗
                </button>
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-white/30 px-7 py-4 text-center text-sm font-semibold hover:bg-white/10 transition"
                >
                  Quick WhatsApp Chat ↗
                </a>
              </div>
            </div>
          </div>

          {/* Direct Consultation Options */}
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center border-t border-white/10 pt-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#e6c487]">
                Prefer Direct Consultation?
              </p>
              <h3 className="mt-2 text-2xl font-medium leading-tight sm:text-3xl">
                Connect directly with our trip specialists.
              </h3>
              <p className="mt-3 max-w-xl leading-7 text-white/75 text-sm">
                Have an urgent booking question or want to discuss a customized itinerary right away? Reach out via direct call or instant message.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:min-w-64">
              <a
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-[#e5c184] px-7 py-3.5 text-center text-sm font-bold text-[#193d32] hover:bg-white transition"
              >
                Direct WhatsApp ↗
              </a>
              <a
                href={`mailto:${businessEmail}`}
                className="rounded-full border border-[#e5c184]/50 bg-white/10 px-7 py-3 text-center text-sm font-medium text-white hover:bg-white/20 transition"
              >
                ✉ {businessEmail}
              </a>
              {phoneNumbers.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone}`}
                  className="rounded-full border border-white/30 px-7 py-3 text-center text-sm hover:bg-white/10 transition"
                >
                  Call {phone}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Accessible Enquiry Form Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 sm:p-6 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeEnquiry();
          }}
        >
          <div className="relative w-full max-w-3xl my-8 max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl">
            <EnquiryForm
              key={JSON.stringify(selectedPrefill)}
              businessPhone={phoneNumbers[0]}
              initialPrefill={selectedPrefill}
              onClose={closeEnquiry}
            />
          </div>
        </div>
      )}

      {/* Accessible Review Submission Modal */}
      {isReviewModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 sm:p-6 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeReviewModal();
          }}
        >
          <div className="relative w-full max-w-lg my-8 rounded-3xl bg-[#fbf9f5] p-6 sm:p-8 shadow-2xl border border-[#e8e2d5]">
            <div className="flex items-center justify-between border-b border-[#e9e3d8] pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#ad7b2f]">
                  Travel Feedback
                </span>
                <h3 id="review-modal-title" className="text-xl font-medium text-[#193d32]">
                  Share Your Experience
                </h3>
              </div>
              <button
                type="button"
                onClick={closeReviewModal}
                className="rounded-full p-2 text-[#68736c] hover:bg-[#e9eee7] hover:text-[#193d32] transition cursor-pointer"
                aria-label="Close review modal"
              >
                ✕
              </button>
            </div>

            {reviewSubmitted ? (
              <div className="py-8 text-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#e8deca] text-2xl text-[#193d32]">
                  ✓
                </span>
                <h4 className="mt-4 text-xl font-semibold text-[#193d32]">
                  Thank you for your feedback!
                </h4>
                <p className="mt-3 text-sm leading-6 text-[#68736c]">
                  Your review has been submitted for verification. To protect our community and maintain authentic feedback, new testimonials remain pending until approved by the Triti Expeditions team.
                </p>
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={closeReviewModal}
                    className="rounded-full bg-[#193d32] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#285646] transition cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#193d32]">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={reviewFormData.authorName}
                    onChange={(e) =>
                      setReviewFormData({ ...reviewFormData, authorName: e.target.value })
                    }
                    placeholder="e.g. Rahul Sharma"
                    className="mt-1.5 w-full rounded-xl border border-[#ded7cb] bg-white px-3.5 py-2.5 text-sm text-[#193d32] outline-none focus:border-[#193d32]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#193d32]">
                    Destination or Trip Type *
                  </label>
                  <input
                    type="text"
                    required
                    value={reviewFormData.destinationOrTrip}
                    onChange={(e) =>
                      setReviewFormData({
                        ...reviewFormData,
                        destinationOrTrip: e.target.value,
                      })
                    }
                    placeholder="e.g. Himachal Pradesh / Customized Family Tour"
                    className="mt-1.5 w-full rounded-xl border border-[#ded7cb] bg-white px-3.5 py-2.5 text-sm text-[#193d32] outline-none focus:border-[#193d32]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#193d32]">
                    Rating (1 to 5 Stars) *
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewFormData({ ...reviewFormData, rating: star })}
                        className={`text-2xl transition cursor-pointer ${star <= reviewFormData.rating ? "text-[#ad7b2f]" : "text-[#dcd3c2]"
                          }`}
                        aria-label={`Rate ${star} stars`}
                      >
                        ★
                      </button>
                    ))}
                    <span className="ml-2 text-xs font-medium text-[#68736c]">
                      {reviewFormData.rating} / 5 Stars
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#193d32]">
                    Your Review & Feedback *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={reviewFormData.comment}
                    onChange={(e) =>
                      setReviewFormData({ ...reviewFormData, comment: e.target.value })
                    }
                    placeholder="Tell us about the travel arrangements, sightseeing, accommodation, and your overall experience..."
                    className="mt-1.5 w-full rounded-xl border border-[#ded7cb] bg-white px-3.5 py-2.5 text-sm text-[#193d32] outline-none focus:border-[#193d32]"
                  />
                </div>

                {/* Trip Photo Upload Section */}
                <div className="rounded-2xl border border-[#e4ded2] bg-[#f7f3ec] p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#193d32]">
                        Trip Photos <span className="text-xs font-normal text-[#68736c] lowercase">(optional, up to 4)</span>
                      </label>
                      <p className="mt-0.5 text-[11px] text-[#68736c]">
                        Accepted: JPG, PNG, WebP (Max {MAX_FILE_SIZE_MB}MB each)
                      </p>
                    </div>
                    <span className="text-xs font-medium text-[#ad7b2f]">
                      {selectedPhotos.length} / {MAX_PHOTOS}
                    </span>
                  </div>

                  {/* Previews grid */}
                  {selectedPhotos.length > 0 && (
                    <div className="mt-3 grid grid-cols-4 gap-2.5">
                      {selectedPhotos.map((photo, idx) => (
                        <div
                          key={photo.id}
                          className="group relative aspect-square overflow-hidden rounded-xl border border-[#ded5c5] bg-white shadow-sm"
                        >
                          <img
                            src={photo.previewUrl}
                            alt={`Preview ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removePhoto(photo.id)}
                            className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/75 text-[10px] font-bold text-white shadow hover:bg-red-600 transition cursor-pointer"
                            title="Remove photo"
                            aria-label={`Remove photo ${idx + 1}`}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Upload input trigger */}
                  {selectedPhotos.length < MAX_PHOTOS && (
                    <div className="mt-3">
                      <label
                        htmlFor="photo-upload-input"
                        className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#c7bead] bg-white/80 px-4 py-3 text-center transition hover:border-[#193d32] hover:bg-white cursor-pointer"
                      >
                        <span className="text-xs font-semibold text-[#193d32]">
                          + Choose Photos from Your Trip
                        </span>
                        <span className="mt-0.5 text-[10px] text-[#8a918a]">
                          Select one or multiple photos to attach
                        </span>
                      </label>
                      <input
                        id="photo-upload-input"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={handlePhotoSelect}
                        className="hidden"
                      />
                    </div>
                  )}

                  {/* Error banner for upload validation */}
                  {photoError && (
                    <div className="mt-2.5 rounded-lg bg-red-50 p-2.5 text-xs text-red-700 border border-red-200">
                      ⚠ {photoError}
                    </div>
                  )}
                </div>

                {/* Consent Checkbox */}
                <div className="rounded-xl border border-[#ded7cb] bg-white p-3.5">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={reviewFormData.hasConsent}
                      onChange={(e) =>
                        setReviewFormData({
                          ...reviewFormData,
                          hasConsent: e.target.checked,
                        })
                      }
                      className="mt-1 h-4 w-4 rounded border-[#ded7cb] text-[#193d32] focus:ring-[#193d32] cursor-pointer"
                    />
                    <span className="text-xs leading-5 text-[#53665b]">
                      I confirm that this review and any uploaded photos reflect my genuine travel experience with Triti Expeditions, and I grant consent for them to be displayed publicly on this website once reviewed by the team. *
                    </span>
                  </label>
                </div>

                <div className="rounded-xl bg-[#e9eee7] p-3 text-xs leading-5 text-[#53665b]">
                  ℹ <strong>Authenticity & Storage Policy:</strong> All submissions and trip photos undergo verification prior to public display.
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeReviewModal}
                    disabled={isSubmittingReview}
                    className="rounded-full px-4 py-2 text-sm text-[#68736c] hover:text-[#193d32] transition disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="inline-flex items-center gap-2 rounded-full bg-[#193d32] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#285646] transition cursor-pointer disabled:opacity-60"
                  >
                    {isSubmittingReview ? (
                      <>
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <span>Submit Review ↗</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Lightbox Modal for Full-Size Photo Inspection */}
      {activeLightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setActiveLightboxPhoto(null)}
        >
          <div className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-black shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveLightboxPhoto(null)}
              className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black transition cursor-pointer"
              aria-label="Close image preview"
            >
              ✕
            </button>
            <img
              src={activeLightboxPhoto}
              alt="Enlarged trip photograph"
              className="max-h-[85vh] w-auto object-contain"
            />
          </div>
        </div>
      )}

      <footer className="bg-[#122b23] px-5 py-9 text-white/70 border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 sm:flex-row sm:items-center text-sm">
          <div>
            <p className="font-semibold tracking-[0.14em] text-white text-base">
              TRITI EXPEDITIONS
            </p>
            <p className="mt-1 text-xs text-white/60">
              Based in Vasai West, Maharashtra · Operating since 2018
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-white/80">
            <a href="#destinations" className="hover:text-white transition">
              Destinations
            </a>
            <a href="#packages" className="hover:text-white transition">
              Packages
            </a>
            <a href="#services" className="hover:text-white transition">
              Services
            </a>
            <a
              href={`mailto:${businessEmail}`}
              className="font-medium text-[#e5c184] hover:text-white transition"
            >
              ✉ {businessEmail}
            </a>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#e5c184] hover:text-white transition"
            >
              Instagram ↗
            </a>
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#e5c184] hover:text-white transition"
            >
              Facebook ↗
            </a>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#e5c184] hover:text-white transition"
            >
              WhatsApp ↗
            </a>
          </div>

          <p className="text-xs text-white/50">© 2026 Triti Expeditions</p>
        </div>
      </footer>
    </main>
  );
}
