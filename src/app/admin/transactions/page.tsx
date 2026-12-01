
"use client";

import { useState } from "react";
import Link from "next/link";

type Transaction = {
  id: string;
  customer: string;
  email: string;
  service: string;
  amount: number;
  method: string;
  status: "Paid" | "Pending" | "Failed";
  date: string;
};

const initialTransactions: Transaction[] = [
  {
    id: "TXN-1001",
    customer: "Sarah Johnson",
    email: "sarah@example.com",
    service: "Haircut & Styling",
    amount: 35,
    method: "Stripe",
    status: "Paid",
    date: "Nov 20, 2026",
  },
  {
    id: "TXN-1002",
    customer: "Emily Davis",
    email: "emily@example.com",
    service: "Hair Coloring",
    amount: 75,
    method: "Stripe",
    status: "Pending",
    date: "Nov 22, 2026",
  },
  {
    id: "TXN-1003",
    customer: "Sophia Brown",
    email: "sophia@example.com",
    service: "Facial Treatment",
    amount: 50,
    method: "Stripe",
    status: "Failed",
    date: "Nov 24, 2026",
  },
  {
    id: "TXN-1004",
    customer: "Olivia Wilson",
    email: "olivia@example.com",
    service: "Manicure & Pedicure",
    amount: 60,
    method: "Stripe",
    status: "Paid",
    date: "Nov 26, 2026",
  },
];

export default function TransactionsPage() {
  const [transactions] = useState(initialTransactions);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      transaction.id.toLowerCase().includes(search.toLowerCase()) ||
      transaction.customer.toLowerCase().includes(search.toLowerCase()) ||
      transaction.email.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || transaction.status === filter;

    return matchesSearch && matchesFilter;
  });

  const totalPaid = transactions
    .filter((item) => item.status === "Paid")
    .reduce((total, item) => total + item.amount, 0);

  const pendingCount = transactions.filter(
    (item) => item.status === "Pending"
  ).length;

  const failedCount = transactions.filter(
    (item) => item.status === "Failed"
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
              Transactions
            </h1>
            <p className="mt-2 text-[#805567]">
              View all customer payments and transaction records.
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
            <p className="text-sm text-[#805567]">Total Paid</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              ${totalPaid}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-[#805567]">Pending Payments</p>
            <h2 className="mt-2 text-3xl font-bold text-orange-500">
              {pendingCount}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-[#805567]">Failed Payments</p>
            <h2 className="mt-2 text-3xl font-bold text-red-500">
              {failedCount}
            </h2>
          </div>
        </div>

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-[#4A2635]">
            All Transactions
          </h2>

          <div className="mb-6 grid gap-3 sm:grid-cols-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transaction, customer or email..."
              className="w-full rounded-lg border border-pink-200 p-3 outline-none focus:border-[#E91E63]"
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full rounded-lg border border-pink-200 p-3 outline-none focus:border-[#E91E63]"
            >
              <option value="All">All Payments</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>
          </div>

          <div className="space-y-4">
            {filteredTransactions.map((transaction) => (
              <div
                key={transaction.id}
                className="rounded-xl border border-pink-100 p-5"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div>
                    <p className="text-sm font-semibold text-[#E91E63]">
                      {transaction.id}
                    </p>

                    <h3 className="mt-2 font-bold text-[#4A2635]">
                      {transaction.customer}
                    </h3>

                    <p className="text-sm text-[#805567]">
                      {transaction.email}
                    </p>

                    <p className="mt-3 text-sm font-semibold text-[#C2185B]">
                      {transaction.service}
                    </p>

                    <p className="mt-1 text-sm text-[#805567]">
                      {transaction.date} · {transaction.method}
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-3 md:items-end">
                    <h3 className="text-2xl font-bold text-[#4A2635]">
                      ${transaction.amount}
                    </h3>

                    <span
                      className={`rounded-full px-4 py-2 text-sm font-semibold ${
                        transaction.status === "Paid"
                          ? "bg-green-100 text-green-700"
                          : transaction.status === "Pending"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      {transaction.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {filteredTransactions.length === 0 && (
              <p className="py-8 text-center text-[#805567]">
                No transactions found.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
