
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

export default function SignUpPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const data = await apiRequest("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });

      setSuccess(data.message || "Registration successful!");

      setTimeout(() => {
        router.push("/sign-in");
      }, 1500);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFF5F7] px-5 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">
        {/* Left Side */}
        <div className="relative hidden min-h-[650px] md:block">
          <Image
            src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=1000"
            alt="Beautiful salon interior"
            fill
            priority
            unoptimized
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-[#4A2635]/65" />

          <div className="relative flex h-full flex-col justify-end p-12 text-white">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-[#F8BBD0]">
              Join SalonBook
            </p>

            <h1 className="text-4xl font-bold leading-tight">
              Your beauty journey starts here.
            </h1>

            <p className="mt-5 leading-7 text-pink-100">
              Create your account and discover professional salon services
              designed to make you feel confident and beautiful.
            </p>
          </div>
        </div>

        {/* Right Side */}
        <div className="flex items-center justify-center px-7 py-12 sm:px-12">
          <div className="w-full max-w-md">
            <Link href="/" className="text-2xl font-bold text-[#E91E63]">
              SalonBook<span className="text-[#4A2635]">.</span>
            </Link>

            <p className="mt-9 text-sm font-semibold uppercase tracking-widest text-[#C2185B]">
              Get Started
            </p>

            <h2 className="mt-3 text-3xl font-bold text-[#4A2635]">
              Create Your Account
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#946779]">
              Sign up today and enjoy a personalized salon booking experience.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#4A2635]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  className="w-full rounded-xl border border-[#F3B8CB] bg-[#FFF9FB] px-5 py-3.5 text-sm outline-none transition focus:border-[#E91E63] focus:ring-2 focus:ring-pink-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#4A2635]">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="w-full rounded-xl border border-[#F3B8CB] bg-[#FFF9FB] px-5 py-3.5 text-sm outline-none transition focus:border-[#E91E63] focus:ring-2 focus:ring-pink-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#4A2635]">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="w-full rounded-xl border border-[#F3B8CB] bg-[#FFF9FB] px-5 py-3.5 pr-20 text-sm outline-none transition focus:border-[#E91E63] focus:ring-2 focus:ring-pink-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#C2185B]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#4A2635]">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full rounded-xl border border-[#F3B8CB] bg-[#FFF9FB] px-5 py-3.5 pr-20 text-sm outline-none transition focus:border-[#E91E63] focus:ring-2 focus:ring-pink-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#C2185B]"
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-xl bg-[#FCE4EC] px-4 py-3 text-sm text-[#C2185B]">
                  {error}
                </p>
              )}

              {success && (
                <p className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
                  {success}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-[#E91E63] py-4 font-semibold text-white shadow-md transition hover:bg-[#C2185B] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[#805567]">
              Already have an account?{" "}
              <Link
                href="/sign-in"
                className="font-bold text-[#C2185B] hover:underline"
              >
                Sign In
              </Link>
            </p>

            <Link
              href="/"
              className="mt-5 block text-center text-sm text-[#946779] hover:text-[#C2185B]"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
