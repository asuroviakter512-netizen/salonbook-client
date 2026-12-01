
"use client";

import { useState } from "react";
import Link from "next/link";

type User = {
  id: number;
  name: string;
  email: string;
  joined: string;
  status: "Active" | "Blocked";
};

const initialUsers: User[] = [
  {
    id: 1,
    name: "Sarah Johnson",
    email: "sarah@example.com",
    joined: "Nov 10, 2026",
    status: "Active",
  },
  {
    id: 2,
    name: "Emily Davis",
    email: "emily@example.com",
    joined: "Nov 12, 2026",
    status: "Active",
  },
  {
    id: 3,
    name: "Sophia Brown",
    email: "sophia@example.com",
    joined: "Nov 15, 2026",
    status: "Blocked",
  },
  {
    id: 4,
    name: "Olivia Wilson",
    email: "olivia@example.com",
    joined: "Nov 18, 2026",
    status: "Active",
  },
  {
    id: 5,
    name: "Isabella Taylor",
    email: "isabella@example.com",
    joined: "Nov 20, 2026",
    status: "Active",
  },
];

export default function ManageUsersPage() {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || user.status === filter;

    return matchesSearch && matchesFilter;
  });

  function toggleUserStatus(id: number) {
    setUsers((previous) =>
      previous.map((user) =>
        user.id === id
          ? {
              ...user,
              status: user.status === "Active" ? "Blocked" : "Active",
            }
          : user
      )
    );
  }

  const activeCount = users.filter(
    (user) => user.status === "Active"
  ).length;

  const blockedCount = users.filter(
    (user) => user.status === "Blocked"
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
              Manage Users
            </h1>
            <p className="mt-2 text-[#805567]">
              View customers and manage their account status.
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
            <p className="text-sm text-[#805567]">Total Customers</p>
            <h2 className="mt-2 text-3xl font-bold text-[#4A2635]">
              {users.length}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-[#805567]">Active Users</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {activeCount}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-[#805567]">Blocked Users</p>
            <h2 className="mt-2 text-3xl font-bold text-red-500">
              {blockedCount}
            </h2>
          </div>
        </div>

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="mb-5 text-xl font-bold text-[#4A2635]">
              Customer List
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or email..."
                className="w-full rounded-lg border border-pink-200 p-3 outline-none focus:border-[#E91E63]"
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full rounded-lg border border-pink-200 p-3 outline-none focus:border-[#E91E63]"
              >
                <option value="All">All Users</option>
                <option value="Active">Active Users</option>
                <option value="Blocked">Blocked Users</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            {filteredUsers.map((user) => (
              <div
                key={user.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-pink-100 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-bold text-[#4A2635]">
                    {user.name}
                  </h3>
                  <p className="mt-1 text-sm text-[#805567]">
                    {user.email}
                  </p>
                  <p className="mt-1 text-xs text-[#946779]">
                    Joined: {user.joined}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${
                      user.status === "Active"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {user.status}
                  </span>

                  <button
                    onClick={() => toggleUserStatus(user.id)}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${
                      user.status === "Active"
                        ? "bg-red-500 hover:bg-red-600"
                        : "bg-green-600 hover:bg-green-700"
                    }`}
                  >
                    {user.status === "Active" ? "Block User" : "Unblock User"}
                  </button>
                </div>
              </div>
            ))}

            {filteredUsers.length === 0 && (
              <p className="py-8 text-center text-[#805567]">
                No users found.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
