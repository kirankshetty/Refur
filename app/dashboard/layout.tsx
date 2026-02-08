"use client";
import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import {
  FiHome,
  FiUsers,
  FiCompass,
  FiUser,
  FiMail,
  FiPhone,
  FiGrid,
  FiSliders,
  FiCreditCard,
  FiBookmark,
  FiStar,
  FiGlobe,
  FiBell,
  FiLogOut,
  FiMenu,
  FiX,
} from "react-icons/fi";

const sidebarItems = [
  { label: "Dashboard", href: "/dashboard", icon: FiHome },
  { label: "My Referrals", href: "/dashboard/referrals", icon: FiUsers },
  { label: "Explore", href: "/dashboard/explore", icon: FiCompass },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
    }
  }, [user, loading, router]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    setShowDropdown(false);
    router.push("/");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-customWhite">
        <div className="simple-spinner">
          <span></span>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const profileMenuItems = [
    { label: "Name", icon: FiUser, subtitle: user.name },
    { label: "Email ID", icon: FiMail, subtitle: user.email },
    { label: "Mobile Number", icon: FiPhone, subtitle: user.phone },
    { label: "Referral Categories", icon: FiGrid },
    { label: "Preferences", icon: FiSliders },
    { label: "Bank Account", icon: FiCreditCard },
    { label: "Bookmarks", icon: FiBookmark },
    { label: "Ratings and Review", icon: FiStar },
    { label: "Language Preference", icon: FiGlobe },
    { label: "Notification Settings", icon: FiBell },
  ];

  const userInitial = user.name.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-customWhite">
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-4 sm:px-6 h-16">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowMobileSidebar(!showMobileSidebar)}
              className="lg:hidden text-customDarkGray"
            >
              {showMobileSidebar ? (
                <FiX className="w-6 h-6" />
              ) : (
                <FiMenu className="w-6 h-6" />
              )}
            </button>
            <Link href="/" className="font-semibold uppercase text-2xl text-customBlue">
              REFUR
            </Link>
          </div>

          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="w-10 h-10 rounded-full bg-customBlue text-white flex items-center justify-center font-semibold text-lg hover:shadow-lg transition"
            >
              {userInitial}
            </button>

            {showDropdown && (
              <div className="absolute right-0 top-14 bg-white rounded-xl shadow-lg w-72 z-50 border border-gray-100 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                  <p className="font-semibold text-customDarkGray truncate">
                    {user.name}
                  </p>
                  <p className="text-sm text-customMidGray truncate">
                    {user.email}
                  </p>
                </div>
                <div className="py-1 max-h-[400px] overflow-y-auto">
                  {profileMenuItems.map((item) => (
                    <button
                      key={item.label}
                      onClick={() => setShowDropdown(false)}
                      className="w-full px-4 py-2.5 text-left hover:bg-customWhite flex items-center gap-3 transition"
                    >
                      <item.icon className="w-4 h-4 text-customMidGray flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-customDarkGray">
                          {item.label}
                        </p>
                        {item.subtitle && (
                          <p className="text-xs text-customMidGray truncate">
                            {item.subtitle}
                          </p>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
                <div className="border-t border-gray-100">
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-2.5 text-left hover:bg-red-50 flex items-center gap-3 transition"
                  >
                    <FiLogOut className="w-4 h-4 text-red-500 flex-shrink-0" />
                    <p className="text-sm font-medium text-red-500">Logout</p>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      {showMobileSidebar && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setShowMobileSidebar(false)}
        />
      )}

      <div className="flex">
        <aside
          className={`fixed lg:sticky top-16 left-0 z-30 h-[calc(100vh-4rem)] w-60 bg-white border-r border-gray-100 transition-transform duration-300 ${
            showMobileSidebar
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <nav className="p-4 flex flex-col gap-1">
            {sidebarItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setShowMobileSidebar(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition ${
                    isActive
                      ? "bg-blue-50 text-customBlue"
                      : "text-customMidGray hover:bg-customWhite hover:text-customDarkGray"
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-h-[calc(100vh-4rem)]">
          {children}
        </main>
      </div>
    </div>
  );
}
