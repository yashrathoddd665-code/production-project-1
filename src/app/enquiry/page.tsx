import EnquiryForm from "../enquiry-form";

export const metadata = {
  title: "Plan Your Travel | Triti Expeditions",
  description:
    "Request a personalized travel itinerary with Triti Expeditions. Custom tours, group trips, educational tours, and industrial visits.",
};

export default function EnquiryPage() {
  const businessPhone = "9158289365";

  return (
    <main className="min-h-screen bg-[#fbf9f5] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <a
            href="/"
            className="inline-flex items-center text-sm font-semibold text-[#193d32] hover:text-[#bd8735] transition"
          >
            ← Back to Homepage
          </a>
          <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[#ad7b2f]">
            TRITI EXPEDITIONS
          </span>
        </div>
        <EnquiryForm businessPhone={businessPhone} />
      </div>
    </main>
  );
}
