
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

type Service = {
  _id: string;
  name: string;
  category: string;
  price: number;
  duration: number;
  description: string;
  image: string;
};

function BookingContent() {
  const params = useParams();
  const router = useRouter();
  const serviceId = params.id as string;

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [formData, setFormData] = useState({
    phone: "",
    date: "",
    time: "",
    notes: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchService = async () => {
      try {
        const response = await apiRequest(`/api/services/${serviceId}`);

        if (!cancelled) {
          setService(response.service || null);
          setPageError("");
        }
      } catch (err) {
        if (!cancelled) {
          setPageError(
            err instanceof Error ? err.message : "Could not load service."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (serviceId) {
      void fetchService();
    }

    return () => {
      cancelled = true;
    };
  }, [serviceId]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");
    setError("");

    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/sign-in");
      return;
    }

    if (!service) {
      setError("Service information is unavailable.");
      return;
    }

    if (new Date(`${formData.date}T${formData.time}`) <= new Date()) {
      setError("Please select a future appointment date and time.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiRequest("/api/appointments", {
        method: "POST",
        body: JSON.stringify({
          serviceId,
          appointmentDate: formData.date,
          appointmentTime: formData.time,
          phone: formData.phone,
          notes: formData.notes,
        }),
      });

      setMessage(
        response.message || "Appointment requested successfully!"
      );

      setTimeout(() => {
        router.push("/dashboard");
      }, 1500);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to submit appointment. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFF5F7]">
        <p className="font-semibold text-[#C2185B]">
          Loading booking page...
        </p>
      </main>
    );
  }

  if (pageError || !service) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#FFF5F7] px-6 text-center">
        <h1 className="text-3xl font-bold text-[#4A2635]">
          Service Not Found
        </h1>
        <p className="mt-3 text-[#805567]">
          {pageError || "This service is unavailable."}
        </p>
        <Link
          href="/services"
          className="mt-6 rounded-full bg-[#E91E63] px-8 py-3 font-semibold text-white"
        >
          Browse Services
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF5F7] px-5 py-12">
      <div className="mx-auto max-w-2xl">
        <Link
          href={`/services/${serviceId}`}
          className="font-semibold text-[#C2185B] hover:underline"
        >
          ← Back to Service
        </Link>

        <div className="mt-8 overflow-hidden rounded-3xl border border-[#F8D5E0] bg-white shadow-xl">
          <div className="bg-gradient-to-r from-[#FCE4EC] to-[#FFF0F4] p-8 text-center">
            <p className="font-bold uppercase tracking-widest text-[#E91E63]">
              SalonBook
            </p>
            <h1 className="mt-3 text-3xl font-extrabold text-[#4A2635]">
              Book Your Appointment
            </h1>
            <p className="mt-3 text-[#805567]">
              Complete the form to request your appointment.
            </p>
          </div>

          <div className="border-b border-[#F8D5E0] p-7">
            <p className="text-sm font-semibold text-[#C2185B]">
              Selected Service
            </p>
            <h2 className="mt-2 text-xl font-bold text-[#4A2635]">
              {service.name}
            </h2>
            <p className="mt-1 text-sm text-[#805567]">
              {service.category} • {service.duration} minutes
            </p>
            <p className="mt-3 text-2xl font-extrabold text-[#E91E63]">
              ${Number(service.price).toFixed(2)}
            </p>
          </div>

          <div className="p-7 md:p-9">
            {message && (
              <div className="mb-6 rounded-xl bg-green-100 p-4 text-center text-green-700">
                {message}
              </div>
            )}

            {error && (
              <div className="mb-6 rounded-xl bg-red-100 p-4 text-center text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block font-semibold text-[#4A2635]">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  required
                  className="w-full rounded-xl border border-[#F8BBD0] px-4 py-3 outline-none focus:border-[#E91E63]"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold text-[#4A2635]">
                  Appointment Date
                </label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  min={new Date().toLocaleDateString("en-CA")}
                  required
                  className="w-full rounded-xl border border-[#F8BBD0] px-4 py-3 outline-none focus:border-[#E91E63]"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold text-[#4A2635]">
                  Appointment Time
                </label>
                <input
                  type="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-[#F8BBD0] px-4 py-3 outline-none focus:border-[#E91E63]"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold text-[#4A2635]">
                  Additional Notes
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Any special request? (Optional)"
                  rows={4}
                  className="w-full rounded-xl border border-[#F8BBD0] px-4 py-3 outline-none focus:border-[#E91E63]"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-full bg-[#E91E63] px-6 py-4 font-bold text-white transition hover:bg-[#C2185B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting
                  ? "Submitting..."
                  : "Submit Appointment Request"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#FFF5F7]">
          <p className="font-semibold text-[#C2185B]">
            Loading booking page...
          </p>
        </main>
      }
    >
      <BookingContent />
    </Suspense>
  );
}
