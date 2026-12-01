
"use client";

import Link from "next/link";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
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

const categories = [
  "All Services",
  "Hair Care",
  "Skin Care",
  "Nail Care",
  "Makeup",
  "Spa",
];

function subscribeToAuth(callback: () => void) {
  if (typeof window === "undefined") return () => {};

  window.addEventListener("storage", callback);
  window.addEventListener("auth-change", callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("auth-change", callback);
  };
}

function getAdminSnapshot(): boolean {
  try {
    const token = localStorage.getItem("token");
    if (!token) return false;

    const payload = token.split(".")[1];
    if (!payload) return false;

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(
      atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="))
    );

    return decoded.role === "admin";
  } catch {
    return false;
  }
}

function getServerAdminSnapshot() {
  return false;
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [selectedCategory, setSelectedCategory] =
    useState("All Services");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isAdmin = useSyncExternalStore(
    subscribeToAuth,
    getAdminSnapshot,
    getServerAdminSnapshot
  );

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiRequest("/api/services");
      setServices(response.services || []);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load services."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadServices() {
      try {
        const response = await apiRequest("/api/services");

        if (!cancelled) {
          setServices(response.services || []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load services."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadServices();

    return () => {
      cancelled = true;
    };
  }, []);

  const activeServices = useMemo(
    () => services.filter((service) => service.isActive === true),
    [services]
  );

  const filteredServices = useMemo(() => {
    let result = activeServices.filter((service) => {
      const keyword = search.toLowerCase().trim();

      const matchesCategory =
        selectedCategory === "All Services" ||
        service.category === selectedCategory;

      const matchesSearch =
        service.name.toLowerCase().includes(keyword) ||
        service.category.toLowerCase().includes(keyword) ||
        (service.description || "").toLowerCase().includes(keyword);

      return matchesCategory && matchesSearch;
    });

    if (sortOrder === "low-high") {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortOrder === "high-low") {
      result = [...result].sort((a, b) => b.price - a.price);
    } else if (sortOrder === "name") {
      result = [...result].sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    return result;
  }, [activeServices, selectedCategory, search, sortOrder]);

  return (
    <main className="min-h-screen bg-[#FFF7F9] text-[#482333]">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FCE4EC] via-[#FFF0F4] to-[#F8DCE7] px-6 py-20 text-center">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-[#C2185B]">
            Beauty • Care • Confidence
          </p>

          <h1 className="text-4xl font-extrabold md:text-6xl">
            Explore Our Services
          </h1>

          <p className="mx-auto mt-5 max-w-2xl leading-7 text-[#805567]">
            Discover our professional beauty treatments and enjoy
            personalized care designed to make you feel confident,
            refreshed and beautiful.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm font-semibold text-[#9C3760]">
            <span className="rounded-full bg-white/80 px-5 py-3 shadow-sm">
              Professional Care
            </span>
            <span className="rounded-full bg-white/80 px-5 py-3 shadow-sm">
              Quality Treatments
            </span>
            <span className="rounded-full bg-white/80 px-5 py-3 shadow-sm">
              Easy Booking
            </span>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section className="mx-auto max-w-7xl px-5 py-14 md:px-8">
        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#E91E63]">
              Our Collection
            </p>

            <h2 className="mt-2 text-3xl font-extrabold">
              Beauty Services
            </h2>

            <p className="mt-2 text-sm text-[#946779]">
              Choose the perfect treatment for yourself.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              placeholder="Search by service or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-[#F3C4D3] bg-white px-5 py-4 outline-none transition focus:border-[#E91E63] focus:ring-2 focus:ring-[#FCE4EC] md:w-72"
            />

            {isAdmin && (
              <Link
                href="/admin/services"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[#351B27] px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-1 hover:bg-[#E91E63]"
              >
                <span className="text-xl">+</span>
                Add Service
              </Link>
            )}
          </div>
        </div>

        {/* CATEGORY FILTER */}
        <div className="mb-7 flex flex-wrap gap-3">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
                selectedCategory === category
                  ? "bg-[#E91E63] text-white shadow-md"
                  : "border border-[#F3C4D3] bg-white text-[#C2185B] hover:bg-[#FCE4EC]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* RESULT COUNT AND SORT */}
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-medium text-[#805567]">
            Showing {filteredServices.length} of {activeServices.length} services
          </p>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="w-full rounded-xl border border-[#F3C4D3] bg-white px-4 py-3 text-sm outline-none focus:border-[#E91E63] sm:max-w-[220px]"
          >
            <option value="default">Default Sorting</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-[420px] animate-pulse rounded-3xl bg-[#FCE4EC]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl bg-white p-10 text-center shadow-sm">
            <p className="font-semibold text-red-600">{error}</p>

            <button
              type="button"
              onClick={fetchServices}
              className="mt-5 rounded-full bg-[#E91E63] px-7 py-3 font-semibold text-white hover:bg-[#C2185B]"
            >
              Try Again
            </button>
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
            <div className="text-5xl text-[#E91E63]">✿</div>

            <h3 className="mt-5 text-2xl font-bold">
              No Services Found
            </h3>

            <p className="mt-3 text-[#946779]">
              Try another search or select a different category.
            </p>

            {isAdmin && (
              <Link
                href="/admin/services"
                className="mt-7 inline-flex rounded-full bg-[#E91E63] px-7 py-3 font-bold text-white transition hover:bg-[#C2185B]"
              >
                + Add New Service
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => (
              <article
                key={service._id}
                className="group overflow-hidden rounded-3xl border border-[#F6DCE5] bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <Link
                  href={`/services/${service._id}`}
                  className="block"
                >
                  <div className="relative h-60 overflow-hidden bg-gradient-to-br from-[#FCE4EC] to-[#F8DCE7]">
                    {service.image ? (
                      <Image
                        src={service.image}
                        alt={service.name}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center text-[#C2185B]">
                        <span className="text-5xl">✿</span>
                        <span className="mt-3 text-sm font-semibold">
                          {service.category}
                        </span>
                      </div>
                    )}

                    <span className="absolute left-4 top-4 rounded-full bg-white/95 px-4 py-2 text-xs font-bold text-[#C2185B] shadow-sm">
                      {service.category}
                    </span>
                  </div>
                </Link>

                <div className="p-6">
                  <Link href={`/services/${service._id}`}>
                    <h3 className="text-xl font-extrabold transition group-hover:text-[#E91E63]">
                      {service.name}
                    </h3>
                  </Link>

                  <p className="mt-3 min-h-[48px] text-sm leading-6 text-[#946779]">
                    {service.description?.trim()
                      ? service.description
                      : "Enjoy our professional beauty treatment with personalized care and attention to detail."}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-[#F6DCE5] pt-5">
                    <div>
                      <p className="text-2xl font-extrabold text-[#E91E63]">
                        ${Number(service.price).toFixed(2)}
                      </p>

                      <p className="mt-1 text-xs font-medium text-[#946779]">
                        {service.duration} minutes
                      </p>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Link
                        href={`/services/${service._id}`}
                        className="rounded-full border border-[#E91E63] px-5 py-2 text-center text-xs font-bold text-[#C2185B] transition hover:bg-[#FCE4EC]"
                      >
                        View Details
                      </Link>

                      <Link
                        href={`/services/${service._id}/book`}
                        className="rounded-full bg-[#E91E63] px-5 py-2.5 text-center text-sm font-bold text-white transition hover:bg-[#C2185B]"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
