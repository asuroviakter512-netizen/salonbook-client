
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { apiRequest } from "@/lib/api";

interface UserProfile {
  name: string;
  email: string;
  role: string;
  photoURL?: string;
}

export default function AdminProfilePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await apiRequest("/api/users/profile");

        const user: UserProfile = data.user;

        setName(user.name || "");
        setEmail(user.email || "");
        setImage(user.photoURL || "");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const data = await apiRequest("/api/users/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name,
          photoURL: image,
        }),
      });

      setName(data.user.name);
      setImage(data.user.photoURL || "");
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleImageChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const data = await apiRequest("/api/upload", {
        method: "POST",
        body: formData,
      });

      setImage(data.imageUrl);
      setMessage("Image uploaded successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Image upload failed."
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <main className="min-h-screen bg-[#FFF5F7] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#E91E63]">
              ADMIN PANEL
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#4A2635]">
              My Profile
            </h1>

            <p className="mt-2 text-[#805567]">
              View and manage your administrator profile.
            </p>
          </div>

          <Link
            href="/admin"
            className="rounded-lg border border-[#E91E63] px-5 py-3 font-semibold text-[#C2185B] hover:bg-[#FCE4EC]"
          >
            Back to Dashboard
          </Link>
        </div>

        <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          {loading ? (
            <p className="py-10 text-center text-[#805567]">
              Loading profile...
            </p>
          ) : (
            <>
              <div className="mb-8 flex flex-col items-center">
                <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-[#FCE4EC] text-4xl font-bold text-[#C2185B]">
                  {image ? (
                    <Image
                      src={image}
                      alt="Admin profile"
                      width={112}
                      height={112}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    name.charAt(0).toUpperCase() || "A"
                  )}
                </div>

                <h2 className="mt-4 text-xl font-bold text-[#4A2635]">
                  {name}
                </h2>

                <p className="text-sm text-[#805567]">
                  Administrator
                </p>

                <label className="mt-4 cursor-pointer rounded-lg bg-[#FCE4EC] px-5 py-2 font-semibold text-[#C2185B] hover:bg-[#F8BBD0]">
                  {uploading ? "Uploading..." : "Upload Profile Image"}

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
              </div>

              {message && (
                <p className="mb-4 rounded-lg bg-green-50 p-3 text-center text-sm text-green-700">
                  {message}
                </p>
              )}

              {error && (
                <p className="mb-4 rounded-lg bg-red-50 p-3 text-center text-sm text-red-600">
                  {error}
                </p>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="mb-2 block font-medium text-[#4A2635]">
                    Full Name
                  </label>

                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-pink-200 p-3 outline-none focus:border-[#E91E63]"
                    placeholder="Enter your name"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-medium text-[#4A2635]">
                    Email Address
                  </label>

                  <input
                    type="email"
                    value={email}
                    readOnly
                    className="w-full cursor-not-allowed rounded-lg border border-pink-200 bg-gray-50 p-3 text-gray-500 outline-none"
                  />

                  <p className="mt-1 text-xs text-[#946779]">
                    Admin email is currently read-only.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block font-medium text-[#4A2635]">
                    Account Role
                  </label>

                  <input
                    value="Administrator"
                    readOnly
                    className="w-full cursor-not-allowed rounded-lg border border-pink-200 bg-gray-50 p-3 text-gray-500 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="w-full rounded-lg bg-[#E91E63] py-3 font-semibold text-white transition hover:bg-[#C2185B] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Profile Changes"}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
