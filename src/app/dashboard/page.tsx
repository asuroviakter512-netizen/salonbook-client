
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { apiRequest } from "@/lib/api";

type Appointment = {
  _id: string;
  service: {
    name: string;
    category?: string;
    price?: number;
    duration?: number;
  } | null;
  appointmentDate: string;
  appointmentTime: string;
  price: number;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  paymentStatus?: "unpaid" | "paid";
};

type UserProfile = {
  name: string;
  email: string;
  role: string;
  photoURL?: string;
};

export default function DashboardPage() {
  const [activeMenu, setActiveMenu] = useState("Overview");

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);
  const [appointmentError, setAppointmentError] = useState("");
  const [cancellingId, setCancellingId] = useState("");

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileName, setProfileName] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const menuItems = [
    { name: "Overview", icon: "⌂" },
    { name: "My Appointments", icon: "▣" },
    { name: "My Profile", icon: "♙" },
  ];

  // Fetch Customer Appointments
  const fetchAppointments = async () => {
    setAppointmentsLoading(true);
    setAppointmentError("");

    try {
      const data = await apiRequest(
        "/api/appointments/my-appointments"
      );

      setAppointments(data.appointments || []);
    } catch (err) {
      setAppointmentError(
        err instanceof Error
          ? err.message
          : "Failed to load appointments."
      );
    } finally {
      setAppointmentsLoading(false);
    }
  };

  useEffect(() => {
    const loadAppointments = async () => {
      await fetchAppointments();
    };

    loadAppointments();
  }, []);

  // Fetch Customer Profile
  useEffect(() => {
    if (activeMenu !== "My Profile") return;

    const fetchProfile = async () => {
      setProfileLoading(true);
      setProfileError("");

      try {
        const data = await apiRequest("/api/users/profile");
        const user: UserProfile = data.user;

        setProfile(user);
        setProfileName(user.name || "");
        setProfileImage(user.photoURL || "");
      } catch (err) {
        setProfileError(
          err instanceof Error
            ? err.message
            : "Failed to load profile."
        );
      } finally {
        setProfileLoading(false);
      }
    };

    fetchProfile();
  }, [activeMenu]);

  const totalAppointments = appointments.length;

  const upcomingAppointments = appointments.filter(
    (appointment) =>
      appointment.status === "pending" ||
      appointment.status === "confirmed"
  ).length;

  const completedAppointments = appointments.filter(
    (appointment) => appointment.status === "completed"
  ).length;

  const cancelAppointment = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    setCancellingId(id);
    setAppointmentError("");

    try {
      await apiRequest(`/api/appointments/${id}/cancel`, {
        method: "PATCH",
      });

      await fetchAppointments();
      alert("Appointment cancelled successfully!");
    } catch (err) {
      setAppointmentError(
        err instanceof Error
          ? err.message
          : "Failed to cancel appointment."
      );
    } finally {
      setCancellingId("");
    }
  };

  const handlePayment = (appointment: Appointment) => {
    alert(
      `Payment for ${appointment.service?.name || "appointment"} will be connected to Stripe next.`
    );
  };

  const handleProfileUpdate = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setProfileSaving(true);
    setProfileMessage("");
    setProfileError("");

    try {
      const data = await apiRequest("/api/users/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: profileName,
          photoURL: profileImage,
        }),
      });

      setProfile(data.user);
      setProfileName(data.user.name);
      setProfileImage(data.user.photoURL || "");
      setProfileMessage("Profile updated successfully!");
    } catch (err) {
      setProfileError(
        err instanceof Error
          ? err.message
          : "Failed to update profile."
      );
    } finally {
      setProfileSaving(false);
    }
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setProfileError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setImageUploading(true);
    setProfileError("");
    setProfileMessage("");

    try {
      const data = await apiRequest("/api/upload", {
        method: "POST",
        body: formData,
      });

      setProfileImage(data.imageUrl);
      setProfileMessage(
        "Image uploaded! Click Save Changes to update your profile."
      );
    } catch (err) {
      setProfileError(
        err instanceof Error
          ? err.message
          : "Image upload failed."
      );
    } finally {
      setImageUploading(false);
      e.target.value = "";
    }
  };

  const statusStyle = (status: Appointment["status"]) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "completed":
        return "bg-blue-100 text-blue-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatStatus = (status: Appointment["status"]) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const recentAppointments = useMemo(
    () => appointments.slice(0, 2),
    [appointments]
  );

  return (
    <main className="min-h-screen bg-[#FFF5F7] md:flex">
      {/* Sidebar */}
      <aside className="w-full border-r border-[#F8D5E0] bg-white p-5 md:min-h-screen md:w-64">
        <Link href="/" className="text-2xl font-bold text-[#E91E63]">
          SalonBook<span className="text-[#4A2635]">.</span>
        </Link>

        <div className="mt-10">
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-[#B58A9A]">
            Customer Menu
          </p>

          <nav className="flex flex-row gap-2 overflow-x-auto md:flex-col">
            {menuItems.map((item) => (
              <button
                key={item.name}
                onClick={() => setActiveMenu(item.name)}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                  activeMenu === item.name
                    ? "bg-[#E91E63] text-white shadow-md"
                    : "text-[#805567] hover:bg-[#FCE4EC]"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-10 hidden rounded-2xl bg-[#FFF5F7] p-5 md:block">
          <p className="font-bold text-[#4A2635]">Need Help?</p>
          <p className="mt-2 text-sm leading-6 text-[#946779]">
            Contact our support team for assistance with your bookings.
          </p>
          <Link
            href="/#contact"
            className="mt-4 inline-block text-sm font-bold text-[#C2185B]"
          >
            Contact Us →
          </Link>
        </div>

        <Link
          href="/"
          className="mt-6 hidden text-sm font-semibold text-[#C2185B] hover:underline md:block"
        >
          ← Back to Website
        </Link>
      </aside>

      {/* Main Content */}
      <section className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#946779]">
              Customer Dashboard
            </p>
            <h1 className="mt-1 text-3xl font-bold text-[#4A2635]">
              {activeMenu}
            </h1>
          </div>

          <div className="flex items-center gap-3 rounded-full bg-white px-4 py-2 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#FCE4EC] font-bold text-[#C2185B]">
              {profileImage ? (
                <Image
                  src={profileImage}
                  alt="Customer"
                  width={40}
                  height={40}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                (profile?.name || "C").charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <p className="text-sm font-bold text-[#4A2635]">
                {profile?.name || "Customer"}
              </p>
              <p className="text-xs text-[#946779]">Welcome back!</p>
            </div>
          </div>
        </div>

        {/* Overview */}
        {activeMenu === "Overview" && (
          <>
            <div className="mb-8 rounded-3xl bg-gradient-to-r from-[#E91E63] to-[#F48FB1] p-7 text-white shadow-lg sm:p-10">
              <p className="text-sm font-medium text-pink-100">
                Welcome to SalonBook
              </p>

              <h2 className="mt-3 text-3xl font-bold">
                Your Beauty, Your Way!
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-6 text-pink-50">
                Manage your appointments and discover your favorite beauty
                treatments in one place.
              </p>

              <Link
                href="/services"
                className="mt-6 inline-block rounded-full bg-white px-6 py-3 text-sm font-bold text-[#C2185B] transition hover:bg-[#FFF5F7]"
              >
                Explore Services →
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[
                {
                  title: "Total Appointments",
                  value: totalAppointments,
                  icon: "▣",
                },
                {
                  title: "Upcoming Appointments",
                  value: upcomingAppointments,
                  icon: "◷",
                },
                {
                  title: "Completed Appointments",
                  value: completedAppointments,
                  icon: "✓",
                },
              ].map((stat) => (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-[#F8D5E0] bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-[#946779]">
                      {stat.title}
                    </p>

                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FCE4EC] text-xl text-[#E91E63]">
                      {stat.icon}
                    </span>
                  </div>

                  <h3 className="mt-4 text-3xl font-bold text-[#4A2635]">
                    {appointmentsLoading
                      ? "..."
                      : String(stat.value).padStart(2, "0")}
                  </h3>
                </div>
              ))}
            </div>

            <div className="mt-10 rounded-2xl border border-[#F8D5E0] bg-white p-6">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-[#4A2635]">
                  Recent Appointments
                </h2>

                <button
                  onClick={() => setActiveMenu("My Appointments")}
                  className="text-sm font-bold text-[#C2185B] hover:underline"
                >
                  View All →
                </button>
              </div>

              {appointmentsLoading ? (
                <p className="py-6 text-center text-[#946779]">
                  Loading appointments...
                </p>
              ) : appointmentError ? (
                <p className="py-6 text-center text-red-600">
                  {appointmentError}
                </p>
              ) : recentAppointments.length === 0 ? (
                <p className="py-6 text-center text-[#946779]">
                  You have no appointments yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {recentAppointments.map((appointment) => (
                    <div
                      key={appointment._id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#FFF5F7] p-4"
                    >
                      <div>
                        <h3 className="font-bold text-[#4A2635]">
                          {appointment.service?.name || "Service unavailable"}
                        </h3>

                        <p className="mt-1 text-sm text-[#946779]">
                          {formatDate(appointment.appointmentDate)} ·{" "}
                          {appointment.appointmentTime}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-4 py-2 text-xs font-bold ${statusStyle(
                          appointment.status
                        )}`}
                      >
                        {formatStatus(appointment.status)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* My Appointments */}
        {activeMenu === "My Appointments" && (
          <div className="rounded-2xl border border-[#F8D5E0] bg-white p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-[#4A2635]">
                My Appointments
              </h2>

              <button
                onClick={fetchAppointments}
                disabled={appointmentsLoading}
                className="rounded-full bg-[#FCE4EC] px-5 py-2 text-sm font-semibold text-[#C2185B] hover:bg-[#F8BBD0] disabled:opacity-60"
              >
                {appointmentsLoading ? "Loading..." : "Refresh"}
              </button>
            </div>

            {appointmentError && (
              <p className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {appointmentError}
              </p>
            )}

            {appointmentsLoading ? (
              <p className="py-10 text-center text-[#946779]">
                Loading appointments...
              </p>
            ) : appointments.length === 0 ? (
              <p className="py-10 text-center text-[#946779]">
                You have no appointments yet.
                <br />
                <Link
                  href="/services"
                  className="mt-3 inline-block font-bold text-[#C2185B] hover:underline"
                >
                  Explore Services →
                </Link>
              </p>
            ) : (
              <div className="space-y-4">
                {appointments.map((appointment) => (
                  <div
                    key={appointment._id}
                    className="rounded-xl border border-[#F8D5E0] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-bold text-[#4A2635]">
                        {appointment.service?.name || "Service unavailable"}
                      </h3>

                      <span
                        className={`rounded-full px-4 py-2 text-xs font-bold ${statusStyle(
                          appointment.status
                        )}`}
                      >
                        {formatStatus(appointment.status)}
                      </span>
                    </div>

                    <p className="mt-3 text-sm text-[#946779]">
                      Date: {formatDate(appointment.appointmentDate)}
                    </p>

                    <p className="mt-1 text-sm text-[#946779]">
                      Time: {appointment.appointmentTime}
                    </p>

                    <p className="mt-1 text-sm font-bold text-[#C2185B]">
                      Price: ${appointment.price}
                    </p>

                    <p className="mt-1 text-sm text-[#946779]">
                      Payment: {appointment.paymentStatus || "unpaid"}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-3">
                      {appointment.status === "pending" && (
                        <button
                          onClick={() => cancelAppointment(appointment._id)}
                          disabled={cancellingId === appointment._id}
                          className="rounded-full border border-red-300 px-5 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                        >
                          {cancellingId === appointment._id
                            ? "Cancelling..."
                            : "Cancel Appointment"}
                        </button>
                      )}

                      {appointment.status === "confirmed" &&
                        appointment.paymentStatus !== "paid" && (
                          <button
                            onClick={() => handlePayment(appointment)}
                            className="rounded-full bg-[#E91E63] px-6 py-2 text-sm font-semibold text-white transition hover:bg-[#C2185B]"
                          >
                            Pay Now
                          </button>
                        )}

                      {appointment.paymentStatus === "paid" && (
                        <span className="rounded-full bg-green-50 px-5 py-2 text-sm font-semibold text-green-700">
                          Payment Completed
                        </span>
                      )}

                      {appointment.status === "completed" && (
                        <span className="rounded-full bg-blue-50 px-5 py-2 text-sm font-semibold text-blue-600">
                          Appointment Completed
                        </span>
                      )}

                      {appointment.status === "cancelled" && (
                        <span className="rounded-full bg-red-50 px-5 py-2 text-sm font-semibold text-red-600">
                          Appointment Cancelled
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* My Profile */}
        {activeMenu === "My Profile" && (
          <div className="max-w-2xl rounded-2xl border border-[#F8D5E0] bg-white p-6 sm:p-8">
            {profileLoading ? (
              <p className="py-10 text-center text-[#946779]">
                Loading profile...
              </p>
            ) : (
              <>
                <div className="mb-8 flex items-center gap-4">
                  <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[#FCE4EC] text-3xl font-bold text-[#C2185B]">
                    {profileImage ? (
                      <Image
                        src={profileImage}
                        alt="Customer profile"
                        width={80}
                        height={80}
                        unoptimized
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      (profileName || "C").charAt(0).toUpperCase()
                    )}
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-[#4A2635]">
                      {profile?.name || "Customer Profile"}
                    </h2>

                    <p className="text-sm text-[#946779]">
                      Manage your personal information.
                    </p>
                  </div>
                </div>

                {profileMessage && (
                  <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                    {profileMessage}
                  </p>
                )}

                {profileError && (
                  <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {profileError}
                  </p>
                )}

                <form onSubmit={handleProfileUpdate} className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#4A2635]">
                      Full Name
                    </label>

                    <input
                      type="text"
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full rounded-xl border border-[#F3B8CB] bg-[#FFF9FB] px-5 py-3 outline-none focus:border-[#E91E63]"
                      placeholder="Enter your name"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#4A2635]">
                      Email Address
                    </label>

                    <input
                      type="email"
                      value={profile?.email || ""}
                      readOnly
                      className="w-full cursor-not-allowed rounded-xl border border-[#F3B8CB] bg-gray-50 px-5 py-3 text-gray-500 outline-none"
                    />

                    <p className="mt-1 text-xs text-[#946779]">
                      Email address cannot be changed here.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#4A2635]">
                      Account Role
                    </label>

                    <input
                      value="Customer"
                      readOnly
                      className="w-full cursor-not-allowed rounded-xl border border-[#F3B8CB] bg-gray-50 px-5 py-3 text-gray-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#4A2635]">
                      Profile Image
                    </label>

                    <label className="inline-block cursor-pointer rounded-full bg-[#FCE4EC] px-5 py-3 text-sm font-semibold text-[#C2185B] transition hover:bg-[#F8BBD0]">
                      {imageUploading
                        ? "Uploading..."
                        : "Upload Profile Image"}

                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={imageUploading}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={
                      profileSaving ||
                      imageUploading ||
                      profileLoading
                    }
                    className="rounded-full bg-[#E91E63] px-8 py-3 font-semibold text-white transition hover:bg-[#C2185B] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {profileSaving ? "Saving..." : "Save Changes"}
                  </button>
                </form>
              </>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
