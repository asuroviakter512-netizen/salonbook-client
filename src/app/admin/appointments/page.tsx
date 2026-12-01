
"use client";

import { useState } from "react";
import Link from "next/link";

type Appointment = {
  id: number;
  customer: string;
  email: string;
  service: string;
  date: string;
  time: string;
  status: "Pending" | "Confirmed" | "Cancelled";
};

const initialAppointments: Appointment[] = [
  {
    id: 1,
    customer: "Sarah Johnson",
    email: "sarah@example.com",
    service: "Haircut & Styling",
    date: "2026-12-02",
    time: "10:00 AM",
    status: "Pending",
  },
  {
    id: 2,
    customer: "Emily Davis",
    email: "emily@example.com",
    service: "Hair Coloring",
    date: "2026-12-03",
    time: "12:30 PM",
    status: "Confirmed",
  },
  {
    id: 3,
    customer: "Sophia Brown",
    email: "sophia@example.com",
    service: "Facial Treatment",
    date: "2026-12-04",
    time: "02:00 PM",
    status: "Pending",
  },
  {
    id: 4,
    customer: "Olivia Wilson",
    email: "olivia@example.com",
    service: "Manicure & Pedicure",
    date: "2026-12-05",
    time: "04:00 PM",
    status: "Cancelled",
  },
];

export default function ManageAppointmentsPage() {
  const [appointments, setAppointments] = useState(initialAppointments);
  const [filter, setFilter] = useState("All");

  const filteredAppointments =
    filter === "All"
      ? appointments
      : appointments.filter((appointment) => appointment.status === filter);

  function updateStatus(
    id: number,
    status: "Confirmed" | "Cancelled"
  ) {
    setAppointments((previous) =>
      previous.map((appointment) =>
        appointment.id === id &&
        appointment.status === "Pending"
          ? { ...appointment, status }
          : appointment
      )
    );
  }

  const pendingCount = appointments.filter(
    (item) => item.status === "Pending"
  ).length;

  const confirmedCount = appointments.filter(
    (item) => item.status === "Confirmed"
  ).length;

  const cancelledCount = appointments.filter(
    (item) => item.status === "Cancelled"
  ).length;

  return (
    <main className="min-h-screen bg-[#FFF5F7] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#E91E63]">
              ADMIN PANEL
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#4A2635]">
              Manage Appointments
            </h1>
            <p className="mt-2 text-[#805567]">
              View and manage all customer appointments.
            </p>
          </div>

          <Link
            href="/admin"
            className="rounded-lg border border-[#E91E63] px-5 py-3 font-semibold text-[#C2185B] hover:bg-[#FCE4EC]"
          >
            Back to Dashboard
          </Link>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-[#805567]">Pending</p>
            <h2 className="mt-2 text-3xl font-bold text-orange-500">
              {pendingCount}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-[#805567]">Confirmed</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {confirmedCount}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-[#805567]">Cancelled</p>
            <h2 className="mt-2 text-3xl font-bold text-red-500">
              {cancelledCount}
            </h2>
          </div>
        </div>

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-[#4A2635]">
              All Appointments
            </h2>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-pink-200 px-4 py-2 text-[#4A2635] outline-none focus:border-[#E91E63]"
            >
              <option value="All">All Appointments</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="space-y-4">
            {filteredAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="rounded-xl border border-pink-100 p-5"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div>
                    <h3 className="text-lg font-bold text-[#4A2635]">
                      {appointment.customer}
                    </h3>
                    <p className="text-sm text-[#805567]">
                      {appointment.email}
                    </p>

                    <p className="mt-3 font-semibold text-[#C2185B]">
                      {appointment.service}
                    </p>

                    <p className="mt-1 text-sm text-[#805567]">
                      {appointment.date} · {appointment.time}
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-3 md:items-end">
                    <span
                      className={`rounded-full px-4 py-2 text-sm font-semibold ${
                        appointment.status === "Pending"
                          ? "bg-orange-100 text-orange-700"
                          : appointment.status === "Confirmed"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      {appointment.status}
                    </span>

                    {appointment.status === "Pending" && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() =>
                            updateStatus(appointment.id, "Confirmed")
                          }
                          className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                        >
                          Confirm
                        </button>

                        <button
                          onClick={() =>
                            updateStatus(appointment.id, "Cancelled")
                          }
                          className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {filteredAppointments.length === 0 && (
              <p className="py-8 text-center text-[#805567]">
                No appointments found.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
