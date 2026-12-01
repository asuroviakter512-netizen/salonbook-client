
"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

type Customer = {
  _id: string;
  name: string;
  email: string;
  isBlocked?: boolean;
};

type Service = {
  _id: string;
  name: string;
  category: string;
  description?: string;
  price: number;
  duration: number;
  image?: string;
  isActive: boolean;
};

type Appointment = {
  _id: string;
  customer?: Customer;
  service?: Service;
  appointmentDate: string;
  appointmentTime: string;
  phone?: string;
  notes?: string;
  price: number;
  status: string;
  createdAt?: string;
};

type Transaction = {
  _id: string;
  customer?: Customer;
  appointment?: {
    _id: string;
    appointmentDate: string;
    appointmentTime: string;
    status: string;
  };
  amount: number;
  currency: string;
  transactionId: string;
  paymentStatus: "paid" | "failed";
  createdAt?: string;
};

type AdminProfile = {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: string;
  photoURL?: string;
};

const menuItems = [
  "Overview",
  "Manage Services",
  "Manage Appointments",
  "Manage Users",
  "Transactions",
  "My Profile",
];

const formatDate = (date?: string) => {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatMoney = (amount: number, currency = "usd") => {
  const code = /^[a-zA-Z]{3}$/.test(currency)
    ? currency.toUpperCase()
    : "USD";

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
    }).format(Number(amount || 0));
  } catch {
    return `${code} ${Number(amount || 0).toFixed(2)}`;
  }
};

const statusClass = (status: string) => {
  switch ((status || "").toLowerCase()) {
    case "confirmed":
    case "completed":
    case "paid":
    case "active":
      return "bg-green-100 text-green-700";
    case "pending":
      return "bg-amber-100 text-amber-700";
    case "cancelled":
    case "failed":
    case "inactive":
    case "blocked":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

export default function AdminDashboardPage() {
  const [activeMenu, setActiveMenu] = useState("Overview");

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [users, setUsers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [profile, setProfile] = useState<AdminProfile | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionLoading, setActionLoading] = useState("");
  const [profileName, setProfileName] = useState("");

  const loadDashboard = useCallback(async () => {
    setError("");

    try {
      const results = await Promise.allSettled([
        apiRequest("/api/appointments/admin/all"),
        apiRequest("/api/services/admin/all"),
        apiRequest("/api/users"),
        apiRequest("/api/transactions"),
        apiRequest("/api/users/profile"),
      ]);

      const errors: string[] = [];

      const [
        appointmentResult,
        serviceResult,
        userResult,
        transactionResult,
        profileResult,
      ] = results;

      if (appointmentResult.status === "fulfilled") {
        setAppointments(appointmentResult.value.appointments || []);
      } else {
        errors.push("Appointments could not be loaded.");
      }

      if (serviceResult.status === "fulfilled") {
        setServices(serviceResult.value.services || []);
      } else {
        errors.push("Services could not be loaded.");
      }

      if (userResult.status === "fulfilled") {
        setUsers(userResult.value.users || []);
      } else {
        errors.push("Customers could not be loaded.");
      }

      if (transactionResult.status === "fulfilled") {
        setTransactions(transactionResult.value.transactions || []);
      } else {
        errors.push("Transactions could not be loaded.");
      }

      if (profileResult.status === "fulfilled") {
        const admin = profileResult.value.user || null;
        setProfile(admin);
        setProfileName(admin?.name || "");
      } else {
        errors.push("Admin profile could not be loaded.");
      }

      if (errors.length) {
        setError(errors.join(" "));
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // IMPORTANT: Automatically load dashboard data when the page opens.
  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleAppointmentStatus = async (
    appointmentId: string,
    status: string
  ) => {
    setActionLoading(appointmentId);
    setError("");
    setSuccess("");

    try {
      const result = await apiRequest(
        `/api/appointments/admin/${appointmentId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );

      setSuccess(result.message || "Appointment updated successfully.");
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Appointment update failed."
      );
    } finally {
      setActionLoading("");
    }
  };

  const handleUserBlock = async (userId: string) => {
    setActionLoading(userId);
    setError("");
    setSuccess("");

    try {
      const result = await apiRequest(`/api/users/${userId}/block`, {
        method: "PATCH",
      });

      setSuccess(result.message || "Customer status updated.");
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Customer update failed."
      );
    } finally {
      setActionLoading("");
    }
  };

  const handleProfileUpdate = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setActionLoading("profile");
    setError("");
    setSuccess("");

    try {
      const result = await apiRequest("/api/users/profile", {
        method: "PATCH",
        body: JSON.stringify({ name: profileName.trim() }),
      });

      setProfile(result.user || profile);
      setSuccess(result.message || "Profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Profile update failed."
      );
    } finally {
      setActionLoading("");
    }
  };

  const paidTransactions = transactions.filter(
    (item) => item.paymentStatus === "paid"
  );

  const revenueByCurrency = paidTransactions.reduce<
    Record<string, number>
  >((totals, item) => {
    const currency = (item.currency || "usd").toLowerCase();
    totals[currency] = (totals[currency] || 0) + Number(item.amount || 0);
    return totals;
  }, {});

  const revenueLabel =
    Object.keys(revenueByCurrency).length > 0
      ? Object.entries(revenueByCurrency)
          .map(([currency, amount]) => formatMoney(amount, currency))
          .join(" + ")
      : formatMoney(0);

  const stats = [
    {
      title: "Total Services",
      value: services.length,
      icon: "✂",
      detail: `${services.filter((s) => s.isActive).length} active services`,
    },
    {
      title: "Total Appointments",
      value: appointments.length,
      icon: "▣",
      detail: `${appointments.filter((a) => a.status === "pending").length} pending requests`,
    },
    {
      title: "Total Customers",
      value: users.length,
      icon: "♙",
      detail: `${users.filter((u) => !u.isBlocked).length} active customers`,
    },
    {
      title: "Paid Revenue",
      value: revenueLabel,
      icon: "$",
      detail: `${paidTransactions.length} successful payments`,
    },
  ];

  return (
    <main className="min-h-screen bg-[#FFF5F7] md:flex">
      <aside className="w-full border-r border-[#F8D5E0] bg-white p-5 md:min-h-screen md:w-72">
        <Link href="/" className="text-2xl font-bold text-[#E91E63]">
          SalonBook<span className="text-[#4A2635]">.</span>
        </Link>

        <div className="mt-10">
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-[#B58A9A]">
            Admin Panel
          </p>

          <nav className="flex gap-2 overflow-x-auto md:flex-col">
            {menuItems.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setActiveMenu(item);
                  setError("");
                  setSuccess("");
                }}
                className={`shrink-0 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                  activeMenu === item
                    ? "bg-[#E91E63] text-white shadow-md"
                    : "text-[#805567] hover:bg-[#FCE4EC]"
                }`}
              >
                {item}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-10 hidden rounded-2xl bg-[#FFF5F7] p-5 md:block">
          <p className="font-bold text-[#4A2635]">Admin Support</p>
          <p className="mt-2 text-sm leading-6 text-[#946779]">
            Manage salon services, appointments, customers and payments from
            one place.
          </p>
        </div>

        <Link
          href="/"
          className="mt-6 hidden text-sm font-semibold text-[#C2185B] hover:underline md:block"
        >
          ← Back to Website
        </Link>
      </aside>

      <section className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#946779]">
              Administration
            </p>
            <h1 className="mt-1 text-3xl font-bold text-[#4A2635]">
              {activeMenu}
            </h1>
            <p className="mt-2 text-sm text-[#946779]">
              Manage your salon business operations.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-full bg-white px-4 py-2 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#FCE4EC] font-bold text-[#C2185B]">
              {profile?.photoURL ? (
                <Image
                  src={profile.photoURL}
                  alt="Admin"
                  width={40}
                  height={40}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                (profile?.name || "A").charAt(0).toUpperCase()
              )}
            </div>

            <div>
              <p className="text-sm font-bold text-[#4A2635]">
                {profile?.name || "Administrator"}
              </p>
              <p className="text-xs text-[#946779]">
                {profile?.email || "Admin account"}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                void loadDashboard();
              }}
              className="ml-2 font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-[#F8D5E0] bg-white p-10 text-center">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#F8D5E0] border-t-[#E91E63]" />
            <p className="mt-4 text-sm font-medium text-[#946779]">
              Loading dashboard data...
            </p>
          </div>
        ) : (
          <>
            {activeMenu === "Overview" && (
              <>
                <div className="mb-8 rounded-3xl bg-gradient-to-r from-[#E91E63] to-[#F48FB1] p-8 text-white shadow-lg">
                  <p className="text-sm font-medium text-pink-100">
                    SALONBOOK ADMINISTRATION
                  </p>
                  <h2 className="mt-3 text-3xl font-bold">
                    Welcome, {profile?.name || "Administrator"}!
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-6 text-pink-50">
                    Monitor services, manage appointments, support customers
                    and track successful payments.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  {stats.map((stat) => (
                    <div
                      key={stat.title}
                      className="rounded-2xl border border-[#F8D5E0] bg-white p-6 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-[#946779]">
                          {stat.title}
                        </p>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FCE4EC] text-xl font-bold text-[#E91E63]">
                          {stat.icon}
                        </span>
                      </div>
                      <h3 className="mt-4 break-words text-2xl font-bold text-[#4A2635]">
                        {stat.value}
                      </h3>
                      <p className="mt-2 text-xs text-[#946779]">
                        {stat.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-10 rounded-2xl border border-[#F8D5E0] bg-white p-6">
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-[#4A2635]">
                        Recent Appointments
                      </h2>
                      <p className="mt-1 text-sm text-[#946779]">
                        Latest appointment requests from customers.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveMenu("Manage Appointments")}
                      className="text-sm font-semibold text-[#C2185B] hover:underline"
                    >
                      View all →
                    </button>
                  </div>

                  {appointments.length === 0 ? (
                    <p className="rounded-xl bg-[#FFF5F7] p-6 text-center text-sm text-[#946779]">
                      No appointments found yet.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {appointments.slice(0, 5).map((item) => (
                        <div
                          key={item._id}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#FFF5F7] p-4"
                        >
                          <div>
                            <h3 className="font-bold text-[#4A2635]">
                              {item.customer?.name || "Customer"}
                            </h3>
                            <p className="mt-1 text-sm text-[#946779]">
                              {item.service?.name || "Service"} ·{" "}
                              {formatDate(item.appointmentDate)}
                            </p>
                            <p className="mt-1 text-xs text-[#946779]">
                              {item.appointmentTime}
                            </p>
                          </div>
                          <div className="text-right">
                            <span
                              className={`rounded-full px-4 py-2 text-xs font-bold capitalize ${statusClass(item.status)}`}
                            >
                              {item.status}
                            </span>
                            <p className="mt-2 text-sm font-bold text-[#C2185B]">
                              {formatMoney(item.price)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-8 grid gap-5 md:grid-cols-2">
                  <div className="rounded-2xl border border-[#F8D5E0] bg-white p-6">
                    <h3 className="font-bold text-[#4A2635]">
                      Service Summary
                    </h3>
                    <p className="mt-2 text-3xl font-bold text-[#E91E63]">
                      {services.filter((s) => s.isActive).length}
                    </p>
                    <p className="mt-1 text-sm text-[#946779]">
                      Active services available to customers
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveMenu("Manage Services")}
                      className="mt-4 text-sm font-semibold text-[#C2185B] hover:underline"
                    >
                      Manage services →
                    </button>
                  </div>

                  <div className="rounded-2xl border border-[#F8D5E0] bg-white p-6">
                    <h3 className="font-bold text-[#4A2635]">
                      Payment Summary
                    </h3>
                    <p className="mt-2 text-3xl font-bold text-[#E91E63]">
                      {paidTransactions.length}
                    </p>
                    <p className="mt-1 text-sm text-[#946779]">
                      Successful paid transactions
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveMenu("Transactions")}
                      className="mt-4 text-sm font-semibold text-[#C2185B] hover:underline"
                    >
                      View transactions →
                    </button>
                  </div>
                </div>
              </>
            )}

            {activeMenu === "Manage Services" && (
              <div className="rounded-2xl border border-[#F8D5E0] bg-white p-6">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-[#4A2635]">
                      Salon Services
                    </h2>
                    <p className="mt-1 text-sm text-[#946779]">
                      Services saved in your database.
                    </p>
                  </div>
                  <Link
                    href="/admin/services"
                    className="rounded-full bg-[#E91E63] px-5 py-3 text-sm font-semibold text-white hover:bg-[#C2185B]"
                  >
                    Manage Services →
                  </Link>
                </div>

                {services.length === 0 ? (
                  <p className="rounded-xl bg-[#FFF5F7] p-6 text-center text-sm text-[#946779]">
                    No services found. Add a service from the service
                    management page.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {services.map((service) => (
                      <div
                        key={service._id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#F8D5E0] p-4"
                      >
                        <div className="flex min-w-0 items-center gap-4">
                          {service.image ? (
                            <Image
                              src={service.image}
                              alt={service.name}
                              width={64}
                              height={64}
                              unoptimized
                              className="h-16 w-16 shrink-0 rounded-xl object-cover"
                            />
                          ) : (
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#FCE4EC] text-2xl text-[#E91E63]">
                              ✂
                            </div>
                          )}
                          <div className="min-w-0">
                            <h3 className="font-bold text-[#4A2635]">
                              {service.name}
                            </h3>
                            <p className="mt-1 text-sm text-[#946779]">
                              {service.category} · {service.duration} min
                            </p>
                            <p className="mt-1 text-sm font-bold text-[#C2185B]">
                              {formatMoney(service.price)}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-4 py-2 text-xs font-bold ${statusClass(service.isActive ? "active" : "inactive")}`}
                        >
                          {service.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeMenu === "Manage Appointments" && (
              <div className="rounded-2xl border border-[#F8D5E0] bg-white p-6">
                <h2 className="text-xl font-bold text-[#4A2635]">
                  All Appointments
                </h2>
                <p className="mb-6 mt-1 text-sm text-[#946779]">
                  Review requests and update appointment status.
                </p>

                {appointments.length === 0 ? (
                  <p className="rounded-xl bg-[#FFF5F7] p-6 text-center text-sm text-[#946779]">
                    No appointments found.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {appointments.map((item) => (
                      <div
                        key={item._id}
                        className="rounded-xl border border-[#F8D5E0] p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-bold text-[#4A2635]">
                              {item.customer?.name || "Customer"}
                            </h3>
                            <p className="mt-1 text-sm text-[#946779]">
                              {item.customer?.email || ""}
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-4 py-2 text-xs font-bold capitalize ${statusClass(item.status)}`}
                          >
                            {item.status}
                          </span>
                        </div>

                        <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                          <p className="text-[#946779]">
                            Service:{" "}
                            <strong className="text-[#4A2635]">
                              {item.service?.name || "Service"}
                            </strong>
                          </p>
                          <p className="text-[#946779]">
                            Date:{" "}
                            <strong className="text-[#4A2635]">
                              {formatDate(item.appointmentDate)}
                            </strong>
                          </p>
                          <p className="text-[#946779]">
                            Time:{" "}
                            <strong className="text-[#4A2635]">
                              {item.appointmentTime}
                            </strong>
                          </p>
                          <p className="text-[#946779]">
                            Phone:{" "}
                            <strong className="text-[#4A2635]">
                              {item.phone || "Not provided"}
                            </strong>
                          </p>
                        </div>

                        {item.notes && (
                          <p className="mt-3 rounded-lg bg-[#FFF5F7] p-3 text-sm text-[#805567]">
                            Notes: {item.notes}
                          </p>
                        )}

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F8D5E0] pt-4">
                          <p className="text-lg font-bold text-[#C2185B]">
                            {formatMoney(item.price)}
                          </p>

                          <div className="flex flex-wrap gap-2">
                            {item.status === "pending" && (
                              <>
                                <button
                                  type="button"
                                  disabled={actionLoading === item._id}
                                  onClick={() =>
                                    void handleAppointmentStatus(item._id, "confirmed")
                                  }
                                  className="rounded-lg bg-green-600 px-4 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  disabled={actionLoading === item._id}
                                  onClick={() =>
                                    void handleAppointmentStatus(item._id, "cancelled")
                                  }
                                  className="rounded-lg bg-red-100 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-200 disabled:opacity-50"
                                >
                                  Cancel
                                </button>
                              </>
                            )}

                            {item.status === "confirmed" && (
                              <>
                                <button
                                  type="button"
                                  disabled={actionLoading === item._id}
                                  onClick={() =>
                                    void handleAppointmentStatus(item._id, "completed")
                                  }
                                  className="rounded-lg bg-green-600 px-4 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                                >
                                  Mark Completed
                                </button>
                                <button
                                  type="button"
                                  disabled={actionLoading === item._id}
                                  onClick={() =>
                                    void handleAppointmentStatus(item._id, "cancelled")
                                  }
                                  className="rounded-lg bg-red-100 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-200 disabled:opacity-50"
                                >
                                  Cancel
                                </button>
                              </>
                            )}
                            {actionLoading === item._id && (
                              <span className="self-center text-xs text-[#946779]">
                                Updating...
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeMenu === "Manage Users" && (
              <div className="rounded-2xl border border-[#F8D5E0] bg-white p-6">
                <h2 className="text-xl font-bold text-[#4A2635]">
                  Customer Management
                </h2>
                <p className="mb-6 mt-1 text-sm text-[#946779]">
                  View registered customers and manage account access.
                </p>

                {users.length === 0 ? (
                  <p className="rounded-xl bg-[#FFF5F7] p-6 text-center text-sm text-[#946779]">
                    No customers found.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {users.map((user) => (
                      <div
                        key={user._id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#F8D5E0] p-4"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FCE4EC] font-bold text-[#C2185B]">
                            {(user.name || "C").charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-bold text-[#4A2635]">
                              {user.name}
                            </h3>
                            <p className="break-all text-sm text-[#946779]">
                              {user.email}
                            </p>
                            <p className="mt-1 text-xs text-[#946779]">
                              Customer account
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <span
                            className={`rounded-full px-4 py-2 text-xs font-bold ${statusClass(user.isBlocked ? "blocked" : "active")}`}
                          >
                            {user.isBlocked ? "Blocked" : "Active"}
                          </span>
                          <button
                            type="button"
                            disabled={actionLoading === user._id}
                            onClick={() => void handleUserBlock(user._id)}
                            className={`rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-50 ${
                              user.isBlocked
                                ? "bg-green-100 text-green-700 hover:bg-green-200"
                                : "bg-red-100 text-red-700 hover:bg-red-200"
                            }`}
                          >
                            {actionLoading === user._id
                              ? "Updating..."
                              : user.isBlocked
                                ? "Unblock"
                                : "Block"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeMenu === "Transactions" && (
              <div className="rounded-2xl border border-[#F8D5E0] bg-white p-6">
                <h2 className="text-xl font-bold text-[#4A2635]">
                  Payment Transactions
                </h2>
                <p className="mb-6 mt-1 text-sm text-[#946779]">
                  Payment records retrieved from your database.
                </p>

                <div className="mb-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#FFF5F7] p-5">
                    <p className="text-sm text-[#946779]">
                      Paid Transactions
                    </p>
                    <p className="mt-2 text-2xl font-bold text-[#4A2635]">
                      {paidTransactions.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FFF5F7] p-5">
                    <p className="text-sm text-[#946779]">Paid Revenue</p>
                    <p className="mt-2 break-words text-2xl font-bold text-[#C2185B]">
                      {revenueLabel}
                    </p>
                  </div>
                </div>

                {transactions.length === 0 ? (
                  <p className="rounded-xl bg-[#FFF5F7] p-6 text-center text-sm text-[#946779]">
                    No transactions found yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {transactions.map((item) => (
                      <div
                        key={item._id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#F8D5E0] p-4"
                      >
                        <div className="min-w-0">
                          <h3 className="break-all font-bold text-[#4A2635]">
                            {item.transactionId}
                          </h3>
                          <p className="mt-1 text-sm text-[#946779]">
                            {item.customer?.name || "Customer"}
                          </p>
                          <p className="mt-1 text-xs text-[#946779]">
                            Appointment:{" "}
                            {item.appointment
                              ? formatDate(item.appointment.appointmentDate)
                              : "Not available"}
                          </p>
                          <p className="mt-1 text-xs text-[#946779]">
                            {formatDate(item.createdAt)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-[#C2185B]">
                            {formatMoney(item.amount, item.currency)}
                          </p>
                          <span
                            className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold capitalize ${statusClass(item.paymentStatus)}`}
                          >
                            {item.paymentStatus}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeMenu === "My Profile" && (
              <div className="max-w-2xl rounded-2xl border border-[#F8D5E0] bg-white p-6 sm:p-8">
                <div className="mb-8 flex items-center gap-4">
                  <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[#FCE4EC] text-3xl font-bold text-[#C2185B]">
                    {profile?.photoURL ? (
                      <Image
                        src={profile.photoURL}
                        alt="Admin profile"
                        width={80}
                        height={80}
                        unoptimized
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      (profile?.name || "A").charAt(0).toUpperCase()
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#4A2635]">
                      Admin Profile
                    </h2>
                    <p className="text-sm text-[#946779]">
                      Update your administrator information.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleProfileUpdate} className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#4A2635]">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(event) => setProfileName(event.target.value)}
                      required
                      className="w-full rounded-xl border border-[#F3B8CB] bg-[#FFF9FB] px-5 py-3 text-[#4A2635] outline-none focus:border-[#E91E63]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#4A2635]">
                      Admin Email
                    </label>
                    <input
                      type="email"
                      value={profile?.email || ""}
                      readOnly
                      className="w-full rounded-xl border border-[#F3B8CB] bg-gray-50 px-5 py-3 text-[#4A2635] outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#4A2635]">
                      Account Role
                    </label>
                    <input
                      type="text"
                      value={profile?.role || "admin"}
                      readOnly
                      className="w-full rounded-xl border border-[#F3B8CB] bg-gray-50 px-5 py-3 capitalize text-[#4A2635] outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={actionLoading === "profile"}
                    className="rounded-full bg-[#E91E63] px-8 py-3 font-semibold text-white hover:bg-[#C2185B] disabled:opacity-50"
                  >
                    {actionLoading === "profile"
                      ? "Saving..."
                      : "Save Changes"}
                  </button>
                </form>
              </div>
            )}
          </>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#946779]">
            SalonBook Administration Panel
          </p>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadDashboard();
            }}
            disabled={loading}
            className="rounded-lg border border-[#F3B8CB] bg-white px-4 py-2 text-sm font-semibold text-[#C2185B] hover:bg-[#FFF5F7] disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh Dashboard"}
          </button>
        </div>
      </section>
    </main>
  );
}
