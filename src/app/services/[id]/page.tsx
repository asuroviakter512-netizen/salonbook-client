
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { apiRequest } from "@/lib/api";

type Service = {
  _id: string;
  name: string;
  category: string;
  price: number;
  duration: number;
  description: string;
  image: string;
  isActive: boolean;
};

function ServiceDetailsContent() {
  const params = useParams();
  const id = params.id as string;

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchService = async () => {
      try {
        const response = await apiRequest(`/api/services/${id}`);

        if (!cancelled) {
          setService(response.service || null);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load service details."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (id) {
      void fetchService();
    }

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFF5F7]">
        <p className="font-semibold text-[#C2185B]">
          Loading service details...
        </p>
      </main>
    );
  }

  if (error || !service) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#FFF5F7] px-6 text-center">
        <h1 className="text-3xl font-bold text-[#4A2635]">
          Service Not Found
        </h1>

        <p className="mt-3 text-[#805567]">
          {error || "This service is unavailable or has been removed."}
        </p>

        <Link
          href="/services"
          className="mt-6 rounded-full bg-[#E91E63] px-8 py-3 font-semibold text-white hover:bg-[#C2185B]"
        >
          Browse Services
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF5F7] px-5 py-12">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/services"
          className="mb-8 inline-block font-medium text-[#C2185B] hover:underline"
        >
          ← Back to Services
        </Link>

        <div className="grid overflow-hidden rounded-3xl border border-[#F8D5E0] bg-white shadow-lg md:grid-cols-2">
          <div className="relative min-h-[320px] bg-gradient-to-br from-[#FCE4EC] to-[#F8DCE7] md:min-h-[500px]">
            {service.image ? (
              <Image
                src={service.image}
                alt={service.name}
                fill
                priority
                unoptimized
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[320px] flex-col items-center justify-center text-[#C2185B]">
                <span className="text-7xl">✿</span>
                <p className="mt-4 font-semibold">{service.category}</p>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center p-7 md:p-12">
            <span className="w-fit rounded-full bg-[#FCE4EC] px-4 py-2 text-sm font-semibold text-[#C2185B]">
              {service.category}
            </span>

            <h1 className="mt-5 text-3xl font-extrabold text-[#4A2635] md:text-4xl">
              {service.name}
            </h1>

            <p className="mt-5 leading-7 text-[#805567]">
              {service.description?.trim()
                ? service.description
                : "Enjoy our professional beauty treatment with personalized care and attention to detail."}
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#FFF5F7] p-5">
                <p className="text-sm text-[#805567]">Price</p>
                <p className="mt-2 text-2xl font-extrabold text-[#C2185B]">
                  ${Number(service.price).toFixed(2)}
                </p>
              </div>

              <div className="rounded-2xl bg-[#FFF5F7] p-5">
                <p className="text-sm text-[#805567]">Duration</p>
                <p className="mt-2 text-xl font-bold text-[#4A2635]">
                  {service.duration} minutes
                </p>
              </div>
            </div>

            <Link
              href={`/services/${service._id}/book`}
              className="mt-8 rounded-full bg-[#E91E63] px-8 py-4 text-center font-semibold text-white transition hover:bg-[#C2185B]"
            >
              Book Appointment
            </Link>

            <p className="mt-4 text-center text-sm text-[#805567]">
              Sign in to request your appointment.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ServiceDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#FFF5F7]">
          <p className="font-semibold text-[#C2185B]">
            Loading service details...
          </p>
        </main>
      }
    >
      <ServiceDetailsContent />
    </Suspense>
  );
}
