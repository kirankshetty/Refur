"use client";
import React from "react";
import { useAuth } from "../../context/AuthContext";
import {
  FiGrid,
  FiSliders,
  FiCreditCard,
  FiBookmark,
  FiStar,
  FiGlobe,
  FiBell,
  FiEdit2,
} from "react-icons/fi";

const settingsItems = [
  { label: "Referral Categories", icon: FiGrid, editable: true },
  { label: "Preferences", icon: FiSliders, editable: true },
  { label: "Bank Account", icon: FiCreditCard, editable: true },
  { label: "Bookmarks", icon: FiBookmark, editable: true },
  { label: "Ratings and Review", icon: FiStar, editable: false },
  { label: "Language Preference", icon: FiGlobe, editable: true },
  { label: "Notification Settings", icon: FiBell, editable: false },
];

export default function SettingsPage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl sm:text-3xl font-semibold text-customDarkGray mb-6">
        Settings
      </h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {settingsItems.map((item) => (
            <button
              key={item.label}
              className="w-full px-5 sm:px-6 py-4 text-left hover:bg-gray-50 flex items-center justify-between transition"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center">
                  <item.icon className="w-5 h-5 text-customMidGray" />
                </div>
                <p className="text-base font-medium text-customDarkGray">
                  {item.label}
                </p>
              </div>
              {item.editable && (
                <FiEdit2 className="w-4 h-4 text-customBlue flex-shrink-0" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
