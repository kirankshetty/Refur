"use client";
import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import {
  FiHome,
  FiUsers,
  FiBriefcase,
  FiActivity,
  FiBell,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiShield,
} from "react-icons/fi";

const adminSidebarItems = [
  { label: "Dashboard", href: "/admin", icon: FiHome },
  { label: "Add Users", href: "/admin/add-users", icon: FiUsers },
  { label: "Add Jobs", href: "/admin/add-jobs", icon: FiBriefcase },
  { label: "Observability", href: "/admin/observability", icon: FiActivity },
  { label: "Notifications", href: "/admin/notifications", icon: FiBell },
  { label: "Settings", href: "/admin/settings", icon: FiSettings },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!loading && user) {
      const isAdmin =
        user.applicableRoles?.includes("ADMIN") || user.role === "admin";
      if (!isAdmin) {
        router.push("/dashboard");
      }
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
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    setShowDropdown(false);
    router.push("/");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="simple-spinner">
          <span></span>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const isAdmin =
    user.applicableRoles?.includes("ADMIN") || user.role === "admin";
  if (!isAdmin) return null;

  const userInitial = user.name.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="sticky top-0 z-40 bg-gray-900 border-b border-gray-800 shadow-sm">
        <div className="flex items-center justify-between px-4 sm:px-6 h-16">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowMobileSidebar(!showMobileSidebar)}
              className="lg:hidden text-gray-300"
            >
              {showMobileSidebar ? (
                <FiX className="w-6 h-6" />
              ) : (
                <FiMenu className="w-6 h-6" />
              )}
            </button>
            <Link
              href="/admin"
              className="flex items-center gap-2"
            >
              <img src="/refur-logo.png" alt="Refur" className="w-8 h-8 rounded" />
              <span className="font-semibold uppercase text-2xl text-white">
                REFUR
              </span>
              <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full font-semibold uppercase tracking-wide">
                Admin
              </span>
            </Link>
          </div>

          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="w-10 h-10 rounded-full bg-red-500 text-white flex items-center justify-center font-semibold text-lg hover:shadow-lg transition"
            >
              {userInitial}
            </button>

            {showDropdown && (
              <div className="absolute right-0 top-14 bg-white rounded-xl shadow-lg w-64 z-50 border border-gray-100 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                  <p className="font-semibold text-customDarkGray truncate">
                    {user.name}
                  </p>
                  <p className="text-sm text-customMidGray truncate">
                    {user.email}
                  </p>
                  <p className="text-xs text-red-500 font-medium mt-1 flex items-center gap-1">
                    <FiShield className="w-3 h-3" />
                    Administrator
                  </p>
                </div>
                <div className="border-t border-gray-100">
                  <Link
                    href="/dashboard"
                    onClick={() => setShowDropdown(false)}
                    className="w-full px-4 py-2.5 text-left hover:bg-gray-50 flex items-center gap-3 transition"
                  >
                    <FiHome className="w-4 h-4 text-customMidGray" />
                    <p className="text-sm font-medium text-customDarkGray">
                      Switch to Normal User
                    </p>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-2.5 text-left hover:bg-red-50 flex items-center gap-3 transition"
                  >
                    <FiLogOut className="w-4 h-4 text-red-500" />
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
          className={`fixed lg:sticky top-16 left-0 z-30 h-[calc(100vh-4rem)] w-60 bg-gray-900 border-r border-gray-800 transition-transform duration-300 ${
            showMobileSidebar
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <nav className="p-4 flex flex-col gap-1">
            {adminSidebarItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setShowMobileSidebar(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition ${
                    isActive
                      ? "bg-red-500/10 text-red-400"
                      : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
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
