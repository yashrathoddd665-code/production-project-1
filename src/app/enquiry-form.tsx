"use client";

import { useState } from "react";

export interface EnquiryPrefill {
  tripType?: string;
  destination?: string;
  specialRequests?: string;
}

interface EnquiryFormData {
  fullName: string;
  phone: string;
  email: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  adults: string;
  children: string;
  rooms: string;
  budgetRange: string;
  accommodationCategory: string;
  tripType: string;
  specialRequests: string;
}

interface SelectedPhoto {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  sizeKb: number;
}

const initialFormData: EnquiryFormData = {
  fullName: "",
  phone: "",
  email: "",
  destination: "",
  departureDate: "",
  returnDate: "",
  adults: "",
  children: "",
  rooms: "",
  budgetRange: "",
  accommodationCategory: "",
  tripType: "",
  specialRequests: "",
};

interface EnquiryFormProps {
  businessPhone?: string;
  initialPrefill?: EnquiryPrefill;
  onClose?: () => void;
}

const DEFAULT_BUSINESS_PHONE = "9158289365";
const MAX_PHOTOS = 5;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB per photo
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

export default function EnquiryForm({
  businessPhone = DEFAULT_BUSINESS_PHONE,
  initialPrefill,
  onClose,
}: EnquiryFormProps) {
  const [formData, setFormData] = useState<EnquiryFormData>(() => ({
    ...initialFormData,
    tripType: initialPrefill?.tripType || "",
    destination: initialPrefill?.destination || "",
    specialRequests: initialPrefill?.specialRequests || "",
  }));
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    // 1. Mandatory: Full Name
    const trimmedName = formData.fullName.trim();
    if (!trimmedName) {
      newErrors.fullName = "Please enter your full name.";
    } else if (/\d/.test(trimmedName)) {
      newErrors.fullName = "Name cannot contain numbers or digits.";
    } else if (!/^[\p{L}\s.'\-]{2,60}$/u.test(trimmedName)) {
      newErrors.fullName = "Please enter a valid name (letters, spaces, hyphens, and apostrophes only).";
    }

    // 2. Mandatory: Phone / WhatsApp Number
    const rawPhone = formData.phone.trim();
    if (!rawPhone) {
      newErrors.phone = "Phone / WhatsApp number is required.";
    } else if (/[a-zA-Z]/.test(rawPhone)) {
      newErrors.phone = "Phone number cannot contain letters.";
    } else {
      const digitsOnly = rawPhone.replace(/\D/g, "");
      const isValidIndianMobile =
        (digitsOnly.length === 10 && /^[6-9]\d{9}$/.test(digitsOnly)) ||
        (digitsOnly.length === 12 && digitsOnly.startsWith("91") && /^[6-9]\d{9}$/.test(digitsOnly.slice(2))) ||
        (digitsOnly.length === 11 && digitsOnly.startsWith("0") && /^[6-9]\d{9}$/.test(digitsOnly.slice(1)));

      if (!isValidIndianMobile) {
        newErrors.phone = "Enter a valid 10-digit mobile number (e.g. 9876543210 or +91 9876543210).";
      }
    }

    // Optional: Email validation only if provided
    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    // 3. Mandatory: Destination
    if (!formData.destination.trim()) {
      newErrors.destination = "Please specify your preferred travel destination.";
    }

    // 4. Mandatory: Departure Date
    if (!formData.departureDate) {
      newErrors.departureDate = "Departure date is required.";
    }

    // Optional: Return Date (validate only if provided)
    if (formData.returnDate && formData.departureDate && formData.returnDate < formData.departureDate) {
      newErrors.returnDate = "Return date cannot be earlier than departure date.";
    }

    // Optional: Adults / Rooms - only validate positive number if filled
    if (formData.adults.trim()) {
      const adultsNum = parseInt(formData.adults, 10);
      if (isNaN(adultsNum) || adultsNum < 1) {
        newErrors.adults = "Adult count must be at least 1.";
      }
    }

    if (formData.rooms.trim()) {
      const roomsNum = parseInt(formData.rooms, 10);
      if (isNaN(roomsNum) || roomsNum < 1) {
        newErrors.rooms = "Room count must be at least 1.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const currentCount = photos.length;
    if (currentCount + files.length > MAX_PHOTOS) {
      setPhotoError(`You can select a maximum of ${MAX_PHOTOS} photos in total.`);
      e.target.value = "";
      return;
    }

    const newPhotos: SelectedPhoto[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const lowerName = file.name.toLowerCase();
      const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
      const hasValidMime = ALLOWED_MIME_TYPES.includes(file.type);

      if (!hasValidExt && !hasValidMime) {
        setPhotoError(
          `"${file.name}" is not a supported image format. Please select JPG, PNG, or WebP images.`
        );
        e.target.value = "";
        return;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        setPhotoError(`"${file.name}" exceeds the maximum allowed file size of 5 MB.`);
        e.target.value = "";
        return;
      }

      const previewUrl = URL.createObjectURL(file);
      newPhotos.push({
        id: `${Date.now()}-${i}-${file.name}`,
        file,
        previewUrl,
        name: file.name,
        sizeKb: Math.round(file.size / 1024),
      });
    }

    setPhotos((prev) => [...prev, ...newPhotos]);
    e.target.value = "";
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((p) => p.id !== id);
    });
    setPhotoError(null);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) {
      const firstErrorKey = Object.keys(errors)[0];
      const element = document.getElementsByName(firstErrorKey)[0];
      if (element) {
        element.focus();
      }
      return;
    }

    // Build dates line: include return date only if provided
    const datesText = formData.returnDate
      ? `🗓️ *Dates:* ${formData.departureDate} to ${formData.returnDate}`
      : `🗓️ *Departure Date:* ${formData.departureDate}`;

    // Build travelers line only if provided
    let travelersText: string | null = null;
    if (formData.adults.trim() || formData.children.trim()) {
      const adultsPart = formData.adults.trim() ? `${formData.adults.trim()} Adults` : null;
      const childrenPart = formData.children.trim() ? `${formData.children.trim()} Children` : null;
      travelersText = `👥 *Travelers:* ${[adultsPart, childrenPart].filter(Boolean).join(", ")}`;
    }

    const lines = [
      `*New Travel Enquiry - Triti Expeditions*`,
      `---------------------------------`,
      `👤 *Name:* ${formData.fullName.trim()}`,
      `📱 *Mobile/WhatsApp:* ${formData.phone.trim()}`,
      `📍 *Destination:* ${formData.destination.trim()}`,
      datesText,
      formData.email.trim() ? `✉️ *Email:* ${formData.email.trim()}` : null,
      travelersText,
      formData.rooms.trim() ? `🛏️ *Rooms Required:* ${formData.rooms.trim()}` : null,
      formData.budgetRange ? `💰 *Budget Range:* ${formData.budgetRange}` : null,
      formData.accommodationCategory ? `🏨 *Accommodation:* ${formData.accommodationCategory}` : null,
      formData.tripType ? `🎒 *Trip Type:* ${formData.tripType}` : null,
      formData.specialRequests.trim()
        ? `📝 *Special Requests / Notes:* ${formData.specialRequests.trim()}`
        : null,
      photos.length > 0
        ? `📷 *Travel Photos Attached Locally:* ${photos.length} photo(s) selected (${photos.map((p) => p.name).join(", ")}). Customer will attach these directly in chat.`
        : null,
      `---------------------------------`,
      `_Submitted via Website Enquiry Form_`,
    ].filter(Boolean);

    const messageText = lines.join("\n");
    const encodedMessage = encodeURIComponent(messageText);

    // Sanitize business phone: remove any non-digit characters
    const rawPhone = (businessPhone || DEFAULT_BUSINESS_PHONE).replace(/\D/g, "");

    // Normalize to international Indian number without duplicate country codes
    const formattedPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;

    // Safe check: verify number is valid international format before opening WhatsApp
    if (!formattedPhone || formattedPhone.length < 10) {
      console.error("Invalid business WhatsApp number:", businessPhone);
      return;
    }

    const targetUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;

    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="relative rounded-3xl border border-[#d9d2c5] bg-[#fbf9f5] p-6 shadow-sm sm:p-10 text-[#192c27]">
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close form"
          className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#d9d2c5] bg-white text-[#193d32] transition hover:bg-[#e9eee7] cursor-pointer"
        >
          ✕
        </button>
      )}

      <div className="mb-8 pr-8">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#ad7b2f]">
          Personalized Itinerary Request
        </p>
        <h3 className="mt-2 text-2xl font-medium tracking-tight sm:text-3xl text-[#193d32]">
          Plan Your Travel With Our Team
        </h3>
        <p className="mt-2 text-sm leading-6 text-[#68736c]">
          Only four fields are required to start planning. Submitting will format your trip details and open WhatsApp directly with our team to initiate consultation.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Contact Info Group */}
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#ad7b2f] mb-4">
            1. Contact Information
          </h4>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="fullName" className="block text-xs font-semibold uppercase tracking-wider text-[#193d32] mb-1.5">
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="e.g. Rahul Sharma"
                aria-required="true"
                aria-invalid={!!errors.fullName}
                aria-describedby={errors.fullName ? "fullName-error" : undefined}
                className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#192c27] placeholder:text-[#a0a6a0] focus:outline-none focus:ring-2 focus:ring-[#193d32] ${
                  errors.fullName ? "border-red-500 bg-red-50/20" : "border-[#d9d2c5]"
                }`}
              />
              {errors.fullName && (
                <p id="fullName-error" className="mt-1.5 text-xs text-red-600 font-medium">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="block text-xs font-semibold uppercase tracking-wider text-[#193d32] mb-1.5">
                Phone / WhatsApp <span className="text-red-600">*</span>
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="e.g. 9876543210"
                aria-required="true"
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "phone-error" : undefined}
                className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#192c27] placeholder:text-[#a0a6a0] focus:outline-none focus:ring-2 focus:ring-[#193d32] ${
                  errors.phone ? "border-red-500 bg-red-50/20" : "border-[#d9d2c5]"
                }`}
              />
              {errors.phone && (
                <p id="phone-error" className="mt-1.5 text-xs text-red-600 font-medium">
                  {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-[#193d32] mb-1.5">
                Email Address <span className="text-xs font-normal text-[#68736c] lowercase">(optional)</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@example.com"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#192c27] placeholder:text-[#a0a6a0] focus:outline-none focus:ring-2 focus:ring-[#193d32] ${
                  errors.email ? "border-red-500 bg-red-50/20" : "border-[#d9d2c5]"
                }`}
              />
              {errors.email && (
                <p id="email-error" className="mt-1.5 text-xs text-red-600 font-medium">
                  {errors.email}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Travel Details Group */}
        <div className="pt-2 border-t border-[#e9e3d8]">
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#ad7b2f] my-4">
            2. Destination & Dates
          </h4>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="destination" className="block text-xs font-semibold uppercase tracking-wider text-[#193d32] mb-1.5">
                Destination <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                id="destination"
                name="destination"
                value={formData.destination}
                onChange={handleChange}
                placeholder="e.g. Kashmir, Himachal, Kerala"
                aria-required="true"
                aria-invalid={!!errors.destination}
                aria-describedby={errors.destination ? "destination-error" : undefined}
                className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#192c27] placeholder:text-[#a0a6a0] focus:outline-none focus:ring-2 focus:ring-[#193d32] ${
                  errors.destination ? "border-red-500 bg-red-50/20" : "border-[#d9d2c5]"
                }`}
              />
              {errors.destination && (
                <p id="destination-error" className="mt-1.5 text-xs text-red-600 font-medium">
                  {errors.destination}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="departureDate" className="block text-xs font-semibold uppercase tracking-wider text-[#193d32] mb-1.5">
                Departure Date <span className="text-red-600">*</span>
              </label>
              <input
                type="date"
                id="departureDate"
                name="departureDate"
                value={formData.departureDate}
                onChange={handleChange}
                aria-required="true"
                aria-invalid={!!errors.departureDate}
                aria-describedby={errors.departureDate ? "departureDate-error" : undefined}
                className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#192c27] focus:outline-none focus:ring-2 focus:ring-[#193d32] ${
                  errors.departureDate ? "border-red-500 bg-red-50/20" : "border-[#d9d2c5]"
                }`}
              />
              {errors.departureDate && (
                <p id="departureDate-error" className="mt-1.5 text-xs text-red-600 font-medium">
                  {errors.departureDate}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="returnDate" className="block text-xs font-semibold uppercase tracking-wider text-[#193d32] mb-1.5">
                Return Date <span className="text-xs font-normal text-[#68736c] lowercase">(optional)</span>
              </label>
              <input
                type="date"
                id="returnDate"
                name="returnDate"
                min={formData.departureDate || undefined}
                value={formData.returnDate}
                onChange={handleChange}
                aria-invalid={!!errors.returnDate}
                aria-describedby={errors.returnDate ? "returnDate-error" : undefined}
                className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#192c27] focus:outline-none focus:ring-2 focus:ring-[#193d32] ${
                  errors.returnDate ? "border-red-500 bg-red-50/20" : "border-[#d9d2c5]"
                }`}
              />
              {errors.returnDate && (
                <p id="returnDate-error" className="mt-1.5 text-xs text-red-600 font-medium">
                  {errors.returnDate}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Travelers & Rooms */}
        <div className="pt-2 border-t border-[#e9e3d8]">
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#ad7b2f] my-4">
            3. Travelers & Rooms <span className="text-xs font-normal text-[#68736c] lowercase">(optional)</span>
          </h4>
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3">
            <div>
              <label htmlFor="adults" className="block text-xs font-semibold uppercase tracking-wider text-[#193d32] mb-1.5">
                Adults (12+ yrs) <span className="text-xs font-normal text-[#68736c] lowercase">(optional)</span>
              </label>
              <input
                type="number"
                id="adults"
                name="adults"
                min="1"
                max="100"
                placeholder="e.g. 2"
                value={formData.adults}
                onChange={handleChange}
                className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#192c27] focus:outline-none focus:ring-2 focus:ring-[#193d32] ${
                  errors.adults ? "border-red-500" : "border-[#d9d2c5]"
                }`}
              />
              {errors.adults && (
                <p className="mt-1.5 text-xs text-red-600 font-medium">{errors.adults}</p>
              )}
            </div>

            <div>
              <label htmlFor="children" className="block text-xs font-semibold uppercase tracking-wider text-[#193d32] mb-1.5">
                Children (0-11 yrs) <span className="text-xs font-normal text-[#68736c] lowercase">(optional)</span>
              </label>
              <input
                type="number"
                id="children"
                name="children"
                min="0"
                max="50"
                placeholder="e.g. 0"
                value={formData.children}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#d9d2c5] bg-white px-4 py-3 text-sm text-[#192c27] focus:outline-none focus:ring-2 focus:ring-[#193d32]"
              />
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label htmlFor="rooms" className="block text-xs font-semibold uppercase tracking-wider text-[#193d32] mb-1.5">
                Rooms Required <span className="text-xs font-normal text-[#68736c] lowercase">(optional)</span>
              </label>
              <input
                type="number"
                id="rooms"
                name="rooms"
                min="1"
                max="50"
                placeholder="e.g. 1"
                value={formData.rooms}
                onChange={handleChange}
                className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#192c27] focus:outline-none focus:ring-2 focus:ring-[#193d32] ${
                  errors.rooms ? "border-red-500" : "border-[#d9d2c5]"
                }`}
              />
              {errors.rooms && (
                <p className="mt-1.5 text-xs text-red-600 font-medium">{errors.rooms}</p>
              )}
            </div>
          </div>
        </div>

        {/* Preferences Group */}
        <div className="pt-2 border-t border-[#e9e3d8]">
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#ad7b2f] my-4">
            4. Preferences & Trip Specifications <span className="text-xs font-normal text-[#68736c] lowercase">(optional)</span>
          </h4>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="tripType" className="block text-xs font-semibold uppercase tracking-wider text-[#193d32] mb-1.5">
                Trip Type <span className="text-xs font-normal text-[#68736c] lowercase">(optional)</span>
              </label>
              <select
                id="tripType"
                name="tripType"
                value={formData.tripType}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#d9d2c5] bg-white px-4 py-3 text-sm text-[#192c27] focus:outline-none focus:ring-2 focus:ring-[#193d32]"
              >
                <option value="">Select Trip Type (Optional)</option>
                <option value="Customized Tour">Customized Tour</option>
                <option value="Group Trip">Group Trip</option>
                <option value="Educational Tour">Educational Tour</option>
                <option value="Industrial Visit">Industrial Visit</option>
                <option value="Family Holiday">Family Holiday</option>
                <option value="Honeymoon Package">Honeymoon Package</option>
              </select>
            </div>

            <div>
              <label htmlFor="accommodationCategory" className="block text-xs font-semibold uppercase tracking-wider text-[#193d32] mb-1.5">
                Accommodation Category <span className="text-xs font-normal text-[#68736c] lowercase">(optional)</span>
              </label>
              <select
                id="accommodationCategory"
                name="accommodationCategory"
                value={formData.accommodationCategory}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#d9d2c5] bg-white px-4 py-3 text-sm text-[#192c27] focus:outline-none focus:ring-2 focus:ring-[#193d32]"
              >
                <option value="">Select Category (Optional)</option>
                <option value="Budget / Homestay">Budget / Homestay</option>
                <option value="3-Star Standard">3-Star Standard</option>
                <option value="4-Star Deluxe">4-Star Deluxe</option>
                <option value="5-Star Luxury">5-Star Luxury / Heritage</option>
              </select>
            </div>

            <div>
              <label htmlFor="budgetRange" className="block text-xs font-semibold uppercase tracking-wider text-[#193d32] mb-1.5">
                Budget Range (per person) <span className="text-xs font-normal text-[#68736c] lowercase">(optional)</span>
              </label>
              <select
                id="budgetRange"
                name="budgetRange"
                value={formData.budgetRange}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#d9d2c5] bg-white px-4 py-3 text-sm text-[#192c27] focus:outline-none focus:ring-2 focus:ring-[#193d32]"
              >
                <option value="">Select Budget Range (Optional)</option>
                <option value="Under ₹15,000 per person">Under ₹15,000 per person</option>
                <option value="₹15,000 - ₹30,000 per person">₹15,000 - ₹30,000 per person</option>
                <option value="₹30,000 - ₹50,000 per person">₹30,000 - ₹50,000 per person</option>
                <option value="₹50,000 - ₹80,000 per person">₹50,000 - ₹80,000 per person</option>
                <option value="₹80,000+ per person (Premium)">₹80,000+ per person (Premium)</option>
                <option value="Flexible / To be discussed">Flexible / To be discussed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Special Requests */}
        <div className="pt-2 border-t border-[#e9e3d8]">
          <label htmlFor="specialRequests" className="block text-xs font-semibold uppercase tracking-wider text-[#193d32] mb-1.5">
            Special Requests / Itinerary Notes <span className="text-xs font-normal text-[#68736c] lowercase">(optional)</span>
          </label>
          <textarea
            id="specialRequests"
            name="specialRequests"
            rows={3}
            value={formData.specialRequests}
            onChange={handleChange}
            placeholder="Tell us about specific sightseeing preferences, dietary requirements, transport needs, or college/company group requirements..."
            className="w-full rounded-xl border border-[#d9d2c5] bg-white px-4 py-3 text-sm text-[#192c27] placeholder:text-[#a0a6a0] focus:outline-none focus:ring-2 focus:ring-[#193d32]"
          />
        </div>

        {/* Client Photo Upload Section (Optional) */}
        <div className="pt-2 border-t border-[#e9e3d8]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#ad7b2f]">
              5. Upload Travel Photos <span className="text-xs font-normal text-[#68736c] lowercase">(optional)</span>
            </h4>
            <span className="text-xs text-[#8a918a]">
              Up to {MAX_PHOTOS} photos · JPG, PNG, WebP (Max 5MB each)
            </span>
          </div>

          <p className="text-xs text-[#68736c] mb-3">
            Share reference images, inspiration spots, or previous trip photos. Photos are previewed locally. When your enquiry opens in WhatsApp, please attach these images directly into the chat conversation.
          </p>

          {/* Upload input button */}
          <div className="flex items-center gap-3">
            <label
              htmlFor="photoUpload"
              className={`inline-flex items-center gap-2 rounded-xl border border-dashed border-[#b8ae9d] bg-white px-4 py-3 text-xs font-semibold text-[#193d32] hover:bg-[#f3ede1] transition cursor-pointer ${
                photos.length >= MAX_PHOTOS ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              <span>📷 Select Photos...</span>
              <input
                id="photoUpload"
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                disabled={photos.length >= MAX_PHOTOS}
                onChange={handlePhotoSelect}
                className="sr-only"
              />
            </label>
            <span className="text-xs text-[#68736c]">
              {photos.length} of {MAX_PHOTOS} photos selected
            </span>
          </div>

          {photoError && (
            <div className="mt-2.5 rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
              ⚠ {photoError}
            </div>
          )}

          {/* Photo Previews */}
          {photos.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="group relative aspect-square overflow-hidden rounded-2xl border border-[#d9d2c5] bg-white shadow-xs"
                >
                  <img
                    src={photo.previewUrl}
                    alt={photo.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex flex-col justify-between p-2 text-white">
                    <p className="text-[10px] truncate">{photo.name}</p>
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(photo.id)}
                      className="self-end rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-red-700 transition"
                      aria-label={`Remove ${photo.name}`}
                    >
                      Remove ✕
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(photo.id)}
                    className="sm:hidden absolute top-1 right-1 rounded-full bg-red-600/90 text-white p-1 text-[10px] leading-none"
                    aria-label={`Remove ${photo.name}`}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Button & Disclaimer */}
        <div className="pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-[#e9e3d8]">
          <p className="text-xs text-[#68736c]">
            Clicking below opens WhatsApp with all your entered details pre-formatted for direct consultation.
            {photos.length > 0 && " (Attach your selected photos in the WhatsApp chat when prompted.)"}
          </p>
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-full bg-[#193d32] px-8 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#285646] cursor-pointer shrink-0"
          >
            Send Enquiry via WhatsApp ↗
          </button>
        </div>
      </form>
    </div>
  );
}

