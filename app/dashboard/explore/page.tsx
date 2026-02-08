"use client";
import React from "react";
import { FiCompass } from "react-icons/fi";

export default function ExplorePage() {
  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl sm:text-3xl font-semibold text-customDarkGray mb-8">
        Explore Opportunities
      </h1>

      <div className="bg-white rounded-2xl p-8 sm:p-12 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
          <FiCompass className="w-8 h-8 text-customBlue" />
        </div>
        <p className="text-lg font-medium text-customDarkGray mb-2">
          No opportunities yet
        </p>
        <p className="text-customMidGray">
          No opportunities available at the moment. Check back soon!
        </p>
      </div>
    </div>
  );
}
