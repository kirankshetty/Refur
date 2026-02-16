"use client";
import React from "react";
import { useAuth } from "../../context/AuthContext";
import {
  FiSettings,
  FiUser,
  FiMail,
  FiPhone,
  FiShield,
} from "react-icons/fi";

export default function AdminSettingsPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <FiSettings className="w-6 h-6" />
          Settings
        </h1>
        <p className="text-sm text-gray-500 mt-1">Admin account settings</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Admin Account</h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
            <div className="w-12 h-12 rounded-full bg-red-500 text-white flex items-center justify-center text-xl font-bold">
              {user?.name?.charAt(0).toUpperCase() || "A"}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{user?.name || "Admin"}</p>
              <p className="text-xs text-red-500 font-medium flex items-center gap-1">
                <FiShield className="w-3 h-3" />
                Administrator
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div className="flex items-center gap-3 p-3 border border-gray-100 rounded-xl">
              <FiMail className="w-4 h-4 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p className="text-sm font-medium text-gray-900">{user?.email || "-"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 border border-gray-100 rounded-xl">
              <FiPhone className="w-4 h-4 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500">Phone</p>
                <p className="text-sm font-medium text-gray-900">{user?.phone || "-"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 border border-gray-100 rounded-xl">
              <FiUser className="w-4 h-4 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500">Role</p>
                <p className="text-sm font-medium text-gray-900 capitalize">{user?.role || "-"}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Platform Configuration</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm font-medium text-gray-900">OTP Expiry</p>
              <p className="text-xs text-gray-500 mt-0.5">10 minutes</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm font-medium text-gray-900">Session Duration</p>
              <p className="text-xs text-gray-500 mt-0.5">7 days</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm font-medium text-gray-900">Referral Coins</p>
              <p className="text-xs text-gray-500 mt-0.5">10 coins per referral</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm font-medium text-gray-900">Max OTP Attempts</p>
              <p className="text-xs text-gray-500 mt-0.5">5 attempts</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
