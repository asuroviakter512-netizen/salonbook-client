
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

export default function SignInPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const data = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: normalizedEmail,
          password,
        }),
      });

      if (!data?.token || !data?.user) {
        throw new Error("Invalid login response from server.");
      }

      if (data.user.isBlocked) {
        throw new Error("Your account is blocked. Please contact support.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      if (rememberMe) {
        localStorage.setItem("rememberMe", "true");
      } else {
        localStorage.removeItem("rememberMe");
      }

      if (data.user.role === "admin") {
        router.replace("/admin");
      } else if (data.user.role === "customer") {
        router.replace("/dashboard");
      } else {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        throw new Error("Your account role is not recognized.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFF5F7] px-5 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">
        <div className="relative hidden min-h-[600px] md:block">
          <Image
            src="https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1000"
            alt="Salon interior"
            fill
            priority
            unoptimized
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-[#4A2635]/65" />

          <div className="relative flex h-full flex-col justify-end p-12 text-white">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-[#F8BBD0]">
              Welcome to SalonBook
            </p>

            <h1 className="text-4xl font-bold leading-tight">
              Beauty begins with a little self-care.
            </h1>

            <p className="mt-5 leading-7 text-pink-100">
              Book your favorite salon services and enjoy a beautiful
              experience with our professional beauty experts.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center px-7 py-12 sm:px-12">
          <div className="w-full max-w-md">
            <Link href="/" className="text-2xl font-bold text-[#E91E63]">
              SalonBook<span className="text-[#4A2635]">.</span>
            </Link>

            <p className="mt-10 text-sm font-semibold uppercase tracking-widest text-[#C2185B]">
              Welcome Back
            </p>

            <h2 className="mt-3 text-3xl font-bold text-[#4A2635]">
              Sign In to Your Account
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#946779]">
              Enter your details below to access your SalonBook account.
            </p>

            <form className="mt-8 space-y-6" onSubmit={handleLogin}>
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
                  autoComplete="email"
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
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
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

              <div className="flex items-center justify-between gap-3 text-sm">
                <label className="flex cursor-pointer items-center gap-2 text-[#805567]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 accent-[#E91E63]"
                  />
                  Remember Me
                </label>

                <Link
                  href="/forgot-password"
                  className="font-semibold text-[#C2185B] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              {error && (
                <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-[#E91E63] py-4 font-semibold text-white shadow-md transition hover:bg-[#C2185B] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing In..." : "Sign In"}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-[#805567]">
              Don&apos;t have an account?{" "}
              <Link
                href="/sign-up"
                className="font-bold text-[#C2185B] hover:underline"
              >
                Create Account
              </Link>
            </p>

            <Link
              href="/"
              className="mt-6 block text-center text-sm text-[#946779] hover:text-[#C2185B]"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
