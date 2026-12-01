
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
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
  isActive: boolean;
};

const initialForm = {
  name: "",
  category: "Hair Care",
  price: "",
  duration: "",
  description: "",
};

const LOCAL_SERVICE_IMAGES = {
  facial: "/images/facial.jfif",
  makeup: "/images/makeup.jfif",
  nail: "/images/nail.jfif",
  massage: "/images/massage.jfif",
  hair: "/images/aaa.jfif",
  facialCare: "/images/facial-care.jfif",
};

function getLocalServiceImage(service: Service) {
  const name = service.name.toLowerCase();
  const category = service.category.toLowerCase();
  const value = `${name} ${category}`;

  if (value.includes("makeup")) return LOCAL_SERVICE_IMAGES.makeup;

  if (
    value.includes("nail") ||
    value.includes("manicure") ||
    value.includes("pedicure")
  ) {
    return LOCAL_SERVICE_IMAGES.nail;
  }

  if (value.includes("massage") || value.includes("spa")) {
    return LOCAL_SERVICE_IMAGES.massage;
  }

  if (value.includes("hair")) return LOCAL_SERVICE_IMAGES.hair;

  if (value.includes("facial care")) {
    return LOCAL_SERVICE_IMAGES.facialCare;
  }

  if (value.includes("facial") || value.includes("skin")) {
    return LOCAL_SERVICE_IMAGES.facial;
  }

  return service.image || LOCAL_SERVICE_IMAGES.facial;
}

export default function ManageServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState(initialForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [currentImage, setCurrentImage] = useState("");

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isApplyingImages, setIsApplyingImages] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Initial loading: asynchronous fetch inside effect
  useEffect(() => {
    let ignore = false;

    async function loadServices() {
      try {
        const response = await apiRequest("/api/services/admin/all");

        if (!ignore) {
          setServices(response.services || []);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load services. Please try again."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadServices();

    return () => {
      ignore = true;
    };
  }, []);

  // Reload services after add, edit, delete or status change
  const fetchServices = useCallback(async () => {
    try {
      const response = await apiRequest("/api/services/admin/all");
      setServices(response.services || []);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load services. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  function resetForm() {
    setFormData(initialForm);
    setImageFile(null);
    setCurrentImage("");
    setEditingId(null);
    setShowForm(false);
  }

  function handleEdit(service: Service) {
    setFormData({
      name: service.name,
      category: service.category,
      price: String(service.price),
      duration: String(service.duration),
      description: service.description || "",
    });

    setCurrentImage(getLocalServiceImage(service));
    setImageFile(null);
    setEditingId(service._id);
    setShowForm(true);
    setError("");
    setMessage("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setMessage("");
    setIsSubmitting(true);

    try {
      let imageUrl = currentImage;

      if (imageFile) {
        const uploadData = new FormData();
        uploadData.append("image", imageFile);

        const uploadResponse = await apiRequest("/api/upload", {
          method: "POST",
          body: uploadData,
        });

        imageUrl = uploadResponse.imageUrl || "";
      }

      const payload = {
        name: formData.name.trim(),
        category: formData.category,
        description: formData.description.trim(),
        price: Number(formData.price),
        duration: Number(formData.duration),
        image: imageUrl,
      };

      if (
        !payload.name ||
        !payload.description ||
        !Number.isFinite(payload.price) ||
        payload.price < 0 ||
        !Number.isInteger(payload.duration) ||
        payload.duration < 1
      ) {
        setError("Please enter valid service information.");
        return;
      }

      if (editingId) {
        const response = await apiRequest(`/api/services/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });

        setMessage(response.message || "Service updated successfully!");
      } else {
        const response = await apiRequest("/api/services", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setMessage(response.message || "Service added successfully!");
      }

      resetForm();
      await fetchServices();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save service."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function saveAllLocalImages() {
    if (services.length === 0) {
      setError("No services found.");
      return;
    }

    const confirmed = window.confirm(
      "Do you want to save the matching local image paths for all services to the database?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");
    setIsApplyingImages(true);

    try {
      await Promise.all(
        services.map((service) =>
          apiRequest(`/api/services/${service._id}`, {
            method: "PATCH",
            body: JSON.stringify({
              image: getLocalServiceImage(service),
            }),
          })
        )
      );

      setMessage("Local service images saved to the database successfully!");
      await fetchServices();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to save local service images."
      );
    } finally {
      setIsApplyingImages(false);
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await apiRequest(`/api/services/${id}`, {
        method: "DELETE",
      });

      setMessage(response.message || "Service deleted successfully!");
      await fetchServices();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete service."
      );
    }
  }

  async function toggleStatus(service: Service) {
    setError("");
    setMessage("");

    try {
      const response = await apiRequest(
        `/api/services/${service._id}/status`,
        { method: "PATCH" }
      );

      setMessage(
        response.message || "Service status updated successfully!"
      );

      await fetchServices();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update service status."
      );
    }
  }

  const filteredServices = services.filter((service) =>
    service.name.toLowerCase().includes(search.toLowerCase())
  );

  const activeCount = services.filter(
    (service) => service.isActive
  ).length;

  const inactiveCount = services.length - activeCount;

  return (
    <main className="min-h-screen bg-[#FFF5F7] px-5 py-10 md:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/admin"
          className="font-semibold text-[#C2185B] hover:underline"
        >
          ← Back to Admin Dashboard
        </Link>

        <div className="mt-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-bold uppercase tracking-widest text-[#E91E63]">
              Admin Dashboard
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-[#4A2635] md:text-4xl">
              Manage Services
            </h1>

            <p className="mt-2 text-[#805567]">
              Add, edit and manage your salon services.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm(true);
              setError("");
              setMessage("");
            }}
            className="rounded-full bg-[#E91E63] px-7 py-3 font-bold text-white transition hover:bg-[#C2185B]"
          >
            + Add New Service
          </button>
        </div>

        {message && (
          <div className="mt-6 rounded-xl bg-green-100 p-4 font-semibold text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-xl bg-red-100 p-4 font-semibold text-red-700">
            {error}
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-[#805567]">Total Services</p>
            <h2 className="mt-2 text-3xl font-bold text-[#4A2635]">
              {services.length}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-[#805567]">Active Services</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {activeCount}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-[#805567]">Inactive Services</p>
            <h2 className="mt-2 text-3xl font-bold text-red-500">
              {inactiveCount}
            </h2>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-[#F8BBD0] bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-[#4A2635]">
            Update Existing Service Images
          </h2>

          <p className="mt-2 text-sm text-[#805567]">
            Match the existing services with the six images in your public/images folder and save their paths to the database.
          </p>

          <button
            type="button"
            onClick={() => void saveAllLocalImages()}
            disabled={isApplyingImages || loading || services.length === 0}
            className="mt-4 rounded-full bg-[#E91E63] px-6 py-3 font-bold text-white hover:bg-[#C2185B] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isApplyingImages
              ? "Saving Images..."
              : "Save All 6 Images to Database"}
          </button>
        </div>

        {showForm && (
          <section className="mt-8 rounded-3xl bg-white p-6 shadow-md md:p-8">
            <h2 className="mb-6 text-2xl font-bold text-[#4A2635]">
              {editingId ? "Edit Service" : "Add New Service"}
            </h2>

            <form
              onSubmit={handleSubmit}
              className="grid gap-5 md:grid-cols-2"
            >
              <div>
                <label className="mb-2 block font-semibold text-[#4A2635]">
                  Service Name
                </label>

                <input
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter service name"
                  className="w-full rounded-xl border border-[#F8BBD0] px-4 py-3 outline-none focus:border-[#E91E63]"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold text-[#4A2635]">
                  Category
                </label>

                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#F8BBD0] px-4 py-3 outline-none focus:border-[#E91E63]"
                >
                  <option>Hair Care</option>
                  <option>Skin Care</option>
                  <option>Nail Care</option>
                  <option>Makeup</option>
                  <option>Spa</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block font-semibold text-[#4A2635]">
                  Price ($)
                </label>

                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  placeholder="Enter price"
                  className="w-full rounded-xl border border-[#F8BBD0] px-4 py-3 outline-none focus:border-[#E91E63]"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold text-[#4A2635]">
                  Duration (Minutes)
                </label>

                <input
                  required
                  type="number"
                  min="1"
                  step="1"
                  value={formData.duration}
                  onChange={(e) =>
                    setFormData({ ...formData, duration: e.target.value })
                  }
                  placeholder="e.g. 45"
                  className="w-full rounded-xl border border-[#F8BBD0] px-4 py-3 outline-none focus:border-[#E91E63]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block font-semibold text-[#4A2635]">
                  Description
                </label>

                <textarea
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  placeholder="Write service description"
                  className="w-full rounded-xl border border-[#F8BBD0] px-4 py-3 outline-none focus:border-[#E91E63]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block font-semibold text-[#4A2635]">
                  Service Image
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setImageFile(e.target.files?.[0] || null)
                  }
                  className="w-full rounded-xl border border-[#F8BBD0] p-3 text-sm"
                />

                <p className="mt-2 text-xs text-[#805567]">
                  Maximum image size: 5 MB. Image will be uploaded to ImgBB.
                </p>

                {imageFile && (
                  <p className="mt-2 text-sm font-medium text-[#C2185B]">
                    Selected: {imageFile.name}
                  </p>
                )}

                {!imageFile && currentImage && (
                  <div className="mt-4">
                    <Image
                      src={currentImage}
                      alt="Current service"
                      width={180}
                      height={120}
                      unoptimized
                      className="h-32 w-44 rounded-xl border border-[#F8BBD0] object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3 md:col-span-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-full bg-[#E91E63] px-8 py-3 font-bold text-white hover:bg-[#C2185B] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting
                    ? "Saving..."
                    : editingId
                      ? "Update Service"
                      : "Add Service"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  disabled={isSubmitting}
                  className="rounded-full border border-[#E91E63] px-8 py-3 font-bold text-[#C2185B]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="mt-8 rounded-3xl bg-white p-6 shadow-md md:p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-[#4A2635]">
              All Services
            </h2>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services..."
              className="mt-5 w-full rounded-xl border border-[#F8BBD0] px-4 py-3 outline-none focus:border-[#E91E63] md:max-w-sm"
            />
          </div>

          {loading ? (
            <p className="py-8 text-center text-[#805567]">
              Loading services...
            </p>
          ) : error && services.length === 0 ? (
            <div className="py-8 text-center">
              <p className="font-semibold text-red-600">
                Unable to load services.
              </p>

              <button
                type="button"
                onClick={() => void fetchServices()}
                className="mt-4 rounded-full bg-[#E91E63] px-6 py-3 font-bold text-white hover:bg-[#C2185B]"
              >
                Try Again
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredServices.map((service) => (
                <div
                  key={service._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#F8D5E0] p-5 md:flex-row md:items-center"
                >
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <Image
                      src={getLocalServiceImage(service)}
                      alt={service.name}
                      width={120}
                      height={100}
                      unoptimized
                      className="h-24 w-28 rounded-xl object-cover"
                    />

                    <div>
                      <h3 className="text-lg font-bold text-[#4A2635]">
                        {service.name}
                      </h3>

                      <p className="mt-1 text-sm text-[#805567]">
                        {service.category} · ${service.price} ·{" "}
                        {service.duration} min
                      </p>

                      <p className="mt-2 text-sm text-[#946779]">
                        {service.description}
                      </p>

                      <span
                        className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-bold ${
                          service.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {service.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(service)}
                      className="rounded-full bg-[#FCE4EC] px-5 py-2 text-sm font-bold text-[#C2185B] hover:bg-[#F8BBD0]"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => void toggleStatus(service)}
                      className="rounded-full border border-[#E91E63] px-5 py-2 text-sm font-bold text-[#C2185B]"
                    >
                      {service.isActive ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(service._id)}
                      className="rounded-full bg-red-100 px-5 py-2 text-sm font-bold text-red-600 hover:bg-red-200"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}

              {filteredServices.length === 0 && (
                <p className="py-8 text-center text-[#805567]">
                  {services.length === 0
                    ? "No services have been added yet."
                    : "No services match your search."}
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
