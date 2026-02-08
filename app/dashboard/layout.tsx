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
  FiEdit2,
  FiUpload,
  FiFileText,
  FiRefreshCw,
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
  const { user, loading, logout, refreshUser } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [editingHeader, setEditingHeader] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [headerSaving, setHeaderSaving] = useState(false);
  const [headerError, setHeaderError] = useState("");
  const [uploadingCv, setUploadingCv] = useState(false);
  const [cvError, setCvError] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const cvInputRef = useRef<HTMLInputElement>(null);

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
        setEditingHeader(false);
        setHeaderError("");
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

  const handleStartEditHeader = () => {
    if (!user) return;
    setEditName(user.name);
    setEditEmail(user.email);
    setEditPhone(user.phone);
    setEditingHeader(true);
    setHeaderError("");
  };

  const handleSaveHeader = async () => {
    if (!user) return;
    setHeaderSaving(true);
    setHeaderError("");
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          email: editEmail.trim(),
          phone: editPhone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setHeaderError(data.error || "Failed to update");
        setHeaderSaving(false);
        return;
      }
      await refreshUser();
      setEditingHeader(false);
    } catch {
      setHeaderError("Something went wrong");
    }
    setHeaderSaving(false);
  };

  const handleCvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCvError("");
    setUploadingCv(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/auth/upload-cv", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setCvError(data.error || "Failed to upload");
        setUploadingCv(false);
        return;
      }
      await refreshUser();
    } catch {
      setCvError("Something went wrong");
    }
    setUploadingCv(false);
    if (cvInputRef.current) cvInputRef.current.value = "";
  };

  const handleSwitchRole = async () => {
    if (!user) return;
    const newRole = user.role === "referrer" ? "SPONSOR" : "REFERRER";
    const currentRoles = user.applicableRoles || [];
    const newRoles = currentRoles.includes(newRole)
      ? currentRoles
      : [...currentRoles, newRole];

    await fetch("/api/auth/update-roles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user._id, roles: newRoles }),
    });
    await refreshUser();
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
    { label: "Referral Categories", icon: FiGrid, editable: true },
    { label: "Preferences", icon: FiSliders, editable: true },
    { label: "Bank Account", icon: FiCreditCard, editable: true },
    { label: "Bookmarks", icon: FiBookmark, editable: true },
    { label: "Ratings and Review", icon: FiStar, editable: false },
    { label: "Language Preference", icon: FiGlobe, editable: true },
    { label: "Notification Settings", icon: FiBell, editable: false },
  ];

  const userInitial = user.name.charAt(0).toUpperCase();
  const switchToLabel = user.role === "referrer" ? "Sponsor" : "Referrer";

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
              onClick={() => {
                setShowDropdown(!showDropdown);
                if (showDropdown) {
                  setEditingHeader(false);
                  setHeaderError("");
                }
              }}
              className="w-10 h-10 rounded-full bg-customBlue text-white flex items-center justify-center font-semibold text-lg hover:shadow-lg transition"
            >
              {userInitial}
            </button>

            {showDropdown && (
              <div className="absolute right-0 top-14 bg-white rounded-xl shadow-lg w-80 z-50 border border-gray-100 overflow-hidden">
                {editingHeader ? (
                  <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold text-customMidGray uppercase tracking-wide">Edit Profile</p>
                      <button
                        onClick={() => { setEditingHeader(false); setHeaderError(""); }}
                        className="text-customMidGray hover:text-customDarkGray"
                      >
                        <FiX className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <FiUser className="w-4 h-4 text-customMidGray flex-shrink-0" />
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Name"
                          className="w-full text-sm px-2 py-1.5 border border-gray-200 rounded-lg text-customDarkGray focus:outline-none focus:border-customBlue"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <FiMail className="w-4 h-4 text-customMidGray flex-shrink-0" />
                        <input
                          type="email"
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          placeholder="Email"
                          className="w-full text-sm px-2 py-1.5 border border-gray-200 rounded-lg text-customDarkGray focus:outline-none focus:border-customBlue"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <FiPhone className="w-4 h-4 text-customMidGray flex-shrink-0" />
                        <input
                          type="tel"
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          placeholder="Mobile Number"
                          className="w-full text-sm px-2 py-1.5 border border-gray-200 rounded-lg text-customDarkGray focus:outline-none focus:border-customBlue"
                        />
                      </div>
                      {headerError && (
                        <p className="text-xs text-red-500">{headerError}</p>
                      )}
                      <button
                        onClick={handleSaveHeader}
                        disabled={headerSaving}
                        className="w-full mt-1 py-1.5 bg-customBlue text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition disabled:opacity-50"
                      >
                        {headerSaving ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-customDarkGray truncate">
                          {user.name}
                        </p>
                        <p className="text-sm text-customMidGray truncate flex items-center gap-1.5">
                          <FiMail className="w-3 h-3 flex-shrink-0" />
                          {user.email}
                        </p>
                        <p className="text-sm text-customMidGray truncate flex items-center gap-1.5 mt-0.5">
                          <FiPhone className="w-3 h-3 flex-shrink-0" />
                          {user.phone}
                        </p>
                      </div>
                      <button
                        onClick={handleStartEditHeader}
                        className="text-customBlue hover:text-blue-600 p-1 flex-shrink-0"
                        title="Edit profile"
                      >
                        <FiEdit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="px-4 py-2.5 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <FiFileText className="w-4 h-4 text-customMidGray flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-customDarkGray">CV / Resume</p>
                        {user.resumeName ? (
                          <p className="text-xs text-customMidGray truncate">{user.resumeName}</p>
                        ) : (
                          <p className="text-xs text-customMidGray">No file uploaded</p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => cvInputRef.current?.click()}
                      disabled={uploadingCv}
                      className="text-customBlue hover:text-blue-600 p-1 flex-shrink-0"
                      title={user.resumeUrl ? "Change CV" : "Upload CV"}
                    >
                      {uploadingCv ? (
                        <div className="w-4 h-4 border-2 border-customBlue border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <FiUpload className="w-4 h-4" />
                      )}
                    </button>
                    <input
                      ref={cvInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleCvUpload}
                      className="hidden"
                    />
                  </div>
                  {cvError && (
                    <p className="text-xs text-red-500 mt-1">{cvError}</p>
                  )}
                </div>

                <div className="py-1 max-h-[300px] overflow-y-auto">
                  {profileMenuItems.map((item) => (
                    <button
                      key={item.label}
                      onClick={() => setShowDropdown(false)}
                      className="w-full px-4 py-2.5 text-left hover:bg-customWhite flex items-center justify-between transition"
                    >
                      <div className="flex items-center gap-3">
                        <item.icon className="w-4 h-4 text-customMidGray flex-shrink-0" />
                        <p className="text-sm font-medium text-customDarkGray">
                          {item.label}
                        </p>
                      </div>
                      {item.editable && (
                        <FiEdit2 className="w-3.5 h-3.5 text-customBlue flex-shrink-0" />
                      )}
                    </button>
                  ))}
                </div>

                <div className="border-t border-gray-100">
                  <button
                    onClick={handleSwitchRole}
                    className="w-full px-4 py-2.5 text-left hover:bg-blue-50 flex items-center gap-3 transition"
                  >
                    <FiRefreshCw className="w-4 h-4 text-customBlue flex-shrink-0" />
                    <p className="text-sm font-medium text-customBlue">
                      Switch to {switchToLabel}
                    </p>
                  </button>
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
