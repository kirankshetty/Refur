"use client";
import React, { useEffect, useState } from "react";
import {
  FiUsers,
  FiBriefcase,
  FiArrowUp,
  FiBox,
  FiTrendingUp,
} from "react-icons/fi";

type StatsData = {
  stats: {
    totalUsers: number;
    totalProducts: number;
    totalReferrals: number;
    totalOrganizations: number;
    activeProducts: number;
  };
  recentUsers: {
    _id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    createdAt: string;
  }[];
  recentReferrals: {
    _id: string;
    referrerName: string;
    candidateName: string;
    jobTitle: string;
    status: string;
    createdAt: string;
  }[];
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/stats");
        if (res.ok) setData(await res.json());
      } catch {}
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="simple-spinner"><span></span></div>
      </div>
    );
  }

  if (!data) {
    return <p className="text-center text-gray-500 py-10">Failed to load admin dashboard.</p>;
  }

  const statCards = [
    { label: "Total Users", value: data.stats.totalUsers, icon: FiUsers, color: "bg-blue-500" },
    { label: "Total Jobs", value: data.stats.totalProducts, icon: FiBriefcase, color: "bg-emerald-500" },
    { label: "Total Referrals", value: data.stats.totalReferrals, icon: FiArrowUp, color: "bg-purple-500" },
    { label: "Organizations", value: data.stats.totalOrganizations, icon: FiBox, color: "bg-amber-500" },
    { label: "Active Jobs", value: data.stats.activeProducts, icon: FiTrendingUp, color: "bg-red-500" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Overview of platform activity</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                <p className="text-xs text-gray-500">{card.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Recent Users</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {data.recentUsers.map((u) => (
              <div key={u._id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{u.name}</p>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </div>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full capitalize">
                  {u.role}
                </span>
              </div>
            ))}
            {data.recentUsers.length === 0 && (
              <p className="px-5 py-4 text-sm text-gray-400 italic">No users yet.</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Recent Referrals</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {data.recentReferrals.map((r) => (
              <div key={r._id} className="px-5 py-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900">{r.candidateName}</p>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    r.status === "verified"
                      ? "bg-emerald-50 text-emerald-700"
                      : r.status === "rejected"
                      ? "bg-red-50 text-red-700"
                      : "bg-amber-50 text-amber-700"
                  }`}>
                    {r.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  {r.jobTitle} &middot; Referred by {r.referrerName}
                </p>
              </div>
            ))}
            {data.recentReferrals.length === 0 && (
              <p className="px-5 py-4 text-sm text-gray-400 italic">No referrals yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
