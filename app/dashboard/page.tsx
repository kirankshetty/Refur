"use client";
import React from "react";
import { useAuth } from "../context/AuthContext";
import { FiUsers, FiClock, FiDollarSign } from "react-icons/fi";

export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) return null;

  const stats = [
    { label: "Total Referrals", value: "0", icon: FiUsers, color: "bg-blue-50 text-customBlue" },
    { label: "Pending", value: "0", icon: FiClock, color: "bg-yellow-50 text-yellow-600" },
    { label: "Earnings", value: "\u20B90", icon: FiDollarSign, color: "bg-green-50 text-green-600" },
  ];

  return (
    <div className="max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-semibold text-customDarkGray">
          Welcome back, {user.name}!
        </h1>
        <div className="flex flex-wrap gap-2 mt-3">
          {user.applicableRoles.map((role) => (
            <span
              key={role}
              className="px-3 py-1 bg-blue-50 text-customBlue text-sm font-medium rounded-full"
            >
              {role}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg transition"
          >
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-customMidGray">{stat.label}</p>
                <p className="text-2xl font-semibold text-customDarkGray">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
