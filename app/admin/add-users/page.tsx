"use client";
import React, { useEffect, useState } from "react";
import {
  FiPlus,
  FiSearch,
  FiX,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiUserPlus,
  FiInfo,
} from "react-icons/fi";

type UserItem = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  applicableRoles?: string[];
  linkedinProfile?: string;
  status?: string;
  allowNotifications?: boolean;
  createdAt: string;
};

export default function AdminAddUsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"referrer" | "sponsor">("referrer");
  const [linkedinProfile, setLinkedinProfile] = useState("");
  const [allowNotifications, setAllowNotifications] = useState(true);
  const [status, setStatus] = useState("active");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setRole("referrer");
    setLinkedinProfile("");
    setAllowNotifications(true);
    setStatus("active");
    setError("");
    setSuccess("");
  };

  const fetchUsers = async (p = 1, q = "") => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(p) });
      if (q.length >= 2) params.set("search", q);
      const res = await fetch(`/api/admin/users?${params}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
        setTotal(data.total);
        setPage(data.page);
        setTotalPages(data.totalPages);
      }
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSearch = () => {
    fetchUsers(1, search);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim()) { setError("Name is required"); return; }
    if (!email.trim()) { setError("Email is required"); return; }
    if (!phone.trim()) { setError("Mobile number is required"); return; }

    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          role,
          linkedinProfile: linkedinProfile || undefined,
          allowNotifications,
          status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add user");
      } else {
        const addedName = name;
        const addedRole = role;
        resetForm();
        setSuccess(`User "${addedName}" has been added as a ${addedRole === "referrer" ? "Referrer" : "Sponsor"}!`);
        await fetchUsers(1, search);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setSubmitting(false);
  };

  const getRoleBadge = (r: string) => {
    if (r === "referrer") return "bg-blue-50 text-blue-700 border border-blue-200";
    if (r === "sponsor") return "bg-purple-50 text-purple-700 border border-purple-200";
    if (r === "admin") return "bg-red-50 text-red-700 border border-red-200";
    return "bg-gray-100 text-gray-600";
  };

  const getStatusBadge = (s?: string) => {
    if (s === "active") return "bg-emerald-50 text-emerald-700";
    if (s === "inactive") return "bg-gray-100 text-gray-500";
    return "bg-gray-100 text-gray-500";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add Users</h1>
          <p className="text-sm text-gray-500 mt-1">{total} total users on the platform</p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); if (!showForm) resetForm(); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition"
        >
          {showForm ? <FiX className="w-4 h-4" /> : <FiUserPlus className="w-4 h-4" />}
          {showForm ? "Cancel" : "Add New User"}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <FiUserPlus className="w-5 h-5" />
              Register New User
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">Fields marked with * are mandatory</p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-800">User Type *</label>
              <p className="text-xs text-gray-500 mb-3">Select whether this user will be a Referrer or a Sponsor</p>
              <div className="grid grid-cols-2 gap-3 max-w-md">
                <button
                  type="button"
                  onClick={() => setRole("referrer")}
                  className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition ${
                    role === "referrer"
                      ? "border-blue-500 bg-blue-50 ring-1 ring-blue-200"
                      : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {role === "referrer" && (
                    <div className="absolute top-2 right-2 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                      <FiCheck className="w-3 h-3 text-white" />
                    </div>
                  )}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                    role === "referrer" ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-500"
                  }`}>
                    R
                  </div>
                  <span className={`text-sm font-semibold ${
                    role === "referrer" ? "text-blue-700" : "text-gray-600"
                  }`}>
                    Referrer
                  </span>
                  <span className={`text-xs text-center leading-tight ${
                    role === "referrer" ? "text-blue-600" : "text-gray-400"
                  }`}>
                    Refers candidates for job opportunities
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole("sponsor")}
                  className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition ${
                    role === "sponsor"
                      ? "border-purple-500 bg-purple-50 ring-1 ring-purple-200"
                      : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {role === "sponsor" && (
                    <div className="absolute top-2 right-2 w-5 h-5 bg-purple-500 rounded-full flex items-center justify-center">
                      <FiCheck className="w-3 h-3 text-white" />
                    </div>
                  )}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                    role === "sponsor" ? "bg-purple-500 text-white" : "bg-gray-200 text-gray-500"
                  }`}>
                    S
                  </div>
                  <span className={`text-sm font-semibold ${
                    role === "sponsor" ? "text-purple-700" : "text-gray-600"
                  }`}>
                    Sponsor
                  </span>
                  <span className={`text-xs text-center leading-tight ${
                    role === "sponsor" ? "text-purple-600" : "text-gray-400"
                  }`}>
                    Posts jobs and sponsors referral rewards
                  </span>
                </button>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Personal Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                    placeholder="Enter full name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                    placeholder="user@example.com"
                  />
                  <p className="text-xs text-gray-400 mt-1">OTP will be sent to this email for login</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                    placeholder="e.g. 9876543210"
                  />
                  <p className="text-xs text-gray-400 mt-1">Can also be used for login</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    LinkedIn Profile
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    type="url"
                    value={linkedinProfile}
                    onChange={(e) => setLinkedinProfile(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Account Settings</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Account Status
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 bg-white"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                  <p className="text-xs text-gray-400 mt-1">Inactive users cannot log in</p>
                </div>
                <div className="flex items-start pt-6">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={allowNotifications}
                        onChange={(e) => setAllowNotifications(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 bg-gray-200 rounded-full peer-checked:bg-blue-500 transition" />
                      <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow peer-checked:translate-x-5 transition" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition">
                        Allow Notifications
                      </p>
                      <p className="text-xs text-gray-400">Receive email and platform alerts</p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 flex items-start gap-3">
              <FiInfo className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-gray-500 leading-relaxed">
                <p className="font-medium text-gray-600 mb-1">What happens next?</p>
                <p>The user will be registered on the platform as a <strong className="text-gray-700">{role === "referrer" ? "Referrer" : "Sponsor"}</strong>. They can log in using their email or mobile number and will receive an OTP for verification. Password is not required.</p>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm">
                <FiX className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}
            {success && (
              <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm">
                <FiCheck className="w-4 h-4 flex-shrink-0" />
                {success}
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className={`px-6 py-2.5 text-white text-sm font-semibold rounded-xl transition disabled:opacity-50 ${
                  role === "referrer"
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "bg-purple-600 hover:bg-purple-700"
                }`}
              >
                {submitting ? "Registering..." : `Register as ${role === "referrer" ? "Referrer" : "Sponsor"}`}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2.5 bg-gray-100 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-200 transition"
              >
                Reset
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search by name, email, or phone..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-gray-900"
            />
          </div>
          <button
            onClick={handleSearch}
            className="px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200 transition"
          >
            Search
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-10">
            <div className="simple-spinner"><span></span></div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                  <tr>
                    <th className="px-5 py-3 text-left font-medium">Name</th>
                    <th className="px-5 py-3 text-left font-medium">Email</th>
                    <th className="px-5 py-3 text-left font-medium">Phone</th>
                    <th className="px-5 py-3 text-left font-medium">Type</th>
                    <th className="px-5 py-3 text-left font-medium">Status</th>
                    <th className="px-5 py-3 text-left font-medium">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-gray-50 transition">
                      <td className="px-5 py-3">
                        <div>
                          <p className="font-medium text-gray-900">{u.name}</p>
                          {u.linkedinProfile && (
                            <a
                              href={u.linkedinProfile}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-blue-500 hover:underline"
                            >
                              LinkedIn
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-600">{u.email}</td>
                      <td className="px-5 py-3 text-gray-600">{u.phone}</td>
                      <td className="px-5 py-3">
                        <span className={`capitalize px-2.5 py-1 rounded-full text-xs font-semibold ${getRoleBadge(u.role)}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`capitalize px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(u.status)}`}>
                          {u.status || "active"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-500 text-xs">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        }) : "-"}
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-gray-400 italic">
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between">
                <p className="text-xs text-gray-500">
                  Page {page} of {totalPages} ({total} users)
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => fetchUsers(page - 1, search)}
                    disabled={page <= 1}
                    className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition"
                  >
                    <FiChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => fetchUsers(page + 1, search)}
                    disabled={page >= totalPages}
                    className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition"
                  >
                    <FiChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
