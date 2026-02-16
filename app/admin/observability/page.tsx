"use client";
import React, { useEffect, useState } from "react";
import {
  FiActivity,
  FiUsers,
  FiBriefcase,
  FiArrowUp,
  FiClock,
} from "react-icons/fi";

type ObservabilityData = {
  stats: {
    totalUsers: number;
    totalProducts: number;
    totalReferrals: number;
    totalOrganizations: number;
    activeProducts: number;
  };
  recentUsers: { _id: string; name: string; email: string; createdAt: string }[];
  recentReferrals: { _id: string; referrerName: string; candidateName: string; jobTitle: string; status: string; createdAt: string }[];
};

export default function AdminObservabilityPage() {
  const [data, setData] = useState<ObservabilityData | null>(null);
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <FiActivity className="w-6 h-6" />
          Observability
        </h1>
        <p className="text-sm text-gray-500 mt-1">Platform health and activity monitoring</p>
      </div>

      {data && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                  <FiUsers className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{data.stats.totalUsers}</p>
                  <p className="text-xs text-gray-500">Registered Users</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <FiBriefcase className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{data.stats.activeProducts}</p>
                  <p className="text-xs text-gray-500">Active Jobs</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                  <FiArrowUp className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{data.stats.totalReferrals}</p>
                  <p className="text-xs text-gray-500">Total Referrals</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FiClock className="w-5 h-5" />
                Recent Activity Log
              </h2>
            </div>
            <div className="divide-y divide-gray-50">
              {data.recentUsers.map((u) => (
                <div key={`user-${u._id}`} className="px-5 py-3 flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">
                      <span className="font-medium">{u.name}</span> joined the platform
                    </p>
                    <p className="text-xs text-gray-500">{u.email}</p>
                  </div>
                  <p className="text-xs text-gray-400">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : ""}
                  </p>
                </div>
              ))}
              {data.recentReferrals.map((r) => (
                <div key={`ref-${r._id}`} className="px-5 py-3 flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">
                      <span className="font-medium">{r.referrerName}</span> referred{" "}
                      <span className="font-medium">{r.candidateName}</span>
                    </p>
                    <p className="text-xs text-gray-500">{r.jobTitle}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    r.status === "verified"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}>
                    {r.status}
                  </span>
                </div>
              ))}
              {data.recentUsers.length === 0 && data.recentReferrals.length === 0 && (
                <p className="px-5 py-8 text-center text-gray-400 italic">No activity yet.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
