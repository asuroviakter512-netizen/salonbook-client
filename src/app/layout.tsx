
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SalonBook | Beauty & Salon Services",
  description:
    "Discover professional beauty treatments and book your salon appointments with SalonBook.",
};

function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#F8D5E0] bg-white/95 shadow-sm backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-2xl font-extrabold text-[#E91E63]">
          Salon<span className="text-[#4A2635]">Book.</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link href="/" className="font-medium text-[#4A2635] hover:text-[#E91E63]">Home</Link>
          <Link href="/services" className="font-medium text-[#4A2635] hover:text-[#E91E63]">Services</Link>
          <Link href="/#about" className="font-medium text-[#4A2635] hover:text-[#E91E63]">About</Link>
          <Link href="/#contact" className="font-medium text-[#4A2635] hover:text-[#E91E63]">Contact</Link>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/sign-in" className="hidden rounded-full px-4 py-2 font-semibold text-[#C2185B] hover:bg-[#FCE4EC] sm:block">
            Sign In
          </Link>
          <Link href="/sign-up" className="rounded-full bg-[#E91E63] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C2185B]">
            Get Started
          </Link>
        </div>
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="bg-[#351B27] px-6 py-12 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="text-2xl font-extrabold text-[#F8BBD0]">
            SalonBook.
          </Link>
          <p className="mt-4 text-sm leading-7 text-pink-100/75">
            Your beauty, our passion. Discover beauty services and enjoy a
            wonderful salon experience.
          </p>
        </div>

        <div>
          <h3 className="mb-4 font-bold text-[#F8BBD0]">Quick Links</h3>
          <div className="flex flex-col gap-3 text-sm text-pink-100/75">
            <Link href="/" className="hover:text-white">Home</Link>
            <Link href="/services" className="hover:text-white">Services</Link>
            <Link href="/sign-in" className="hover:text-white">Sign In</Link>
            <Link href="/sign-up" className="hover:text-white">Sign Up</Link>
          </div>
        </div>

        <div id="contact">
          <h3 className="mb-4 font-bold text-[#F8BBD0]">Contact Us</h3>
          <div className="space-y-3 text-sm text-pink-100/75">
            <p>Email: support@salonbook.com</p>
            <p>Phone: +880 1234-567890</p>
            <p>Location: Dhaka, Bangladesh</p>
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-bold text-[#F8BBD0]">Opening Hours</h3>
          <div className="space-y-3 text-sm text-pink-100/75">
            <p>Saturday - Thursday</p>
            <p>10:00 AM - 9:00 PM</p>
            <p>Friday: Closed</p>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-white/15 pt-6 text-center text-sm text-pink-100/60">
        © 2026 SalonBook. All rights reserved.
      </div>
    </footer>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
