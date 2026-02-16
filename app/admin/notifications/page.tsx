"use client";
import React, { useEffect, useState, useRef } from "react";
import {
  FiBell,
  FiPlus,
  FiX,
  FiCheck,
  FiSend,
  FiUsers,
  FiUser,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiInfo,
  FiAlertCircle,
  FiGift,
  FiVolume2,
} from "react-icons/fi";

type NotificationItem = {
  _id: string;
  title: string;
  message: string;
  type: string;
  category: string;
  audience: string;
  recipientCount: number;
  recipientName: string;
  senderName: string;
  read: boolean;
  createdAt: string;
};

type UserResult = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
};

const CATEGORIES = [
  { value: "general", label: "General", icon: FiInfo, color: "blue" },
  { value: "announcement", label: "Announcement", icon: FiVolume2, color: "purple" },
  { value: "update", label: "Platform Update", icon: FiBell, color: "emerald" },
  { value: "alert", label: "Alert", icon: FiAlertCircle, color: "red" },
  { value: "promotion", label: "Promotion", icon: FiGift, color: "amber" },
];

const AUDIENCES = [
  { value: "all", label: "All Users", desc: "Send to every registered user", icon: FiUsers },
  { value: "referrers", label: "Referrers Only", desc: "Send to users with Referrer role", icon: FiUser },
  { value: "sponsors", label: "Sponsors Only", desc: "Send to users with Sponsor role", icon: FiUser },
  { value: "individual", label: "Specific User", desc: "Send to a single user", icon: FiUser },
];

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("general");
  const [audience, setAudience] = useState("all");
  const [targetUserId, setTargetUserId] = useState("");
  const [targetUserName, setTargetUserName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [confirmSend, setConfirmSend] = useState(false);

  const [userSearch, setUserSearch] = useState("");
  const [userResults, setUserResults] = useState<UserResult[]>([]);
  const [searchingUsers, setSearchingUsers] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout>>();

  const fetchNotifications = async (p = 1) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/notifications?page=${p}`);
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications);
        setTotal(data.total);
        setPage(data.page);
        setTotalPages(data.totalPages);
      }
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const searchUsers = async (q: string) => {
    if (q.length < 2) {
      setUserResults([]);
      return;
    }
    setSearchingUsers(true);
    try {
      const res = await fetch(`/api/admin/users?search=${encodeURIComponent(q)}&page=1`);
      if (res.ok) {
        const data = await res.json();
        setUserResults(
          (data.users || []).map((u: any) => ({
            _id: u._id,
            name: u.name || "",
            email: u.email || "",
            phone: u.phone || "",
          }))
        );
      }
    } catch {}
    setSearchingUsers(false);
  };

  const handleUserSearchChange = (val: string) => {
    setUserSearch(val);
    setTargetUserId("");
    setTargetUserName("");
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => searchUsers(val), 300);
  };

  const selectUser = (u: UserResult) => {
    setTargetUserId(u._id);
    setTargetUserName(u.name || u.email);
    setUserSearch("");
    setUserResults([]);
  };

  const resetForm = () => {
    setTitle("");
    setMessage("");
    setCategory("general");
    setAudience("all");
    setTargetUserId("");
    setTargetUserName("");
    setUserSearch("");
    setUserResults([]);
    setError("");
    setSuccess("");
    setConfirmSend(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !message.trim()) {
      setError("Title and message are required");
      return;
    }

    if (audience === "individual" && !targetUserId) {
      setError("Please search and select a user");
      return;
    }

    if (audience !== "individual" && !confirmSend) {
      setConfirmSend(true);
      return;
    }

    setSubmitting(true);
    setConfirmSend(false);
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          message: message.trim(),
          category,
          audience,
          targetUserId: audience === "individual" ? targetUserId : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send notification");
      } else {
        setSuccess(`Notification sent successfully to ${data.sent} user(s)!`);
        resetForm();
        setSuccess(`Notification sent successfully to ${data.sent} user(s)!`);
        await fetchNotifications();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setSubmitting(false);
  };

  const getCategoryMeta = (cat: string) => {
    return CATEGORIES.find((c) => c.value === cat) || CATEGORIES[0];
  };

  const inputClass = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 bg-white";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <FiBell className="w-6 h-6" />
            Notifications
          </h1>
          <p className="text-sm text-gray-500 mt-1">Send announcements and notifications to platform users</p>
        </div>
        <button
          onClick={() => {
            if (showForm) { setShowForm(false); resetForm(); }
            else setShowForm(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition"
        >
          {showForm ? <FiX className="w-4 h-4" /> : <FiPlus className="w-4 h-4" />}
          {showForm ? "Cancel" : "New Announcement"}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <FiVolume2 className="w-5 h-5" />
              Create Announcement
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">Compose and send notifications to registered users</p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => {
                  const Icon = c.icon;
                  const isActive = category === c.value;
                  const colorMap: Record<string, string> = {
                    blue: isActive ? "bg-blue-100 border-blue-400 text-blue-700" : "hover:bg-blue-50",
                    purple: isActive ? "bg-purple-100 border-purple-400 text-purple-700" : "hover:bg-purple-50",
                    emerald: isActive ? "bg-emerald-100 border-emerald-400 text-emerald-700" : "hover:bg-emerald-50",
                    red: isActive ? "bg-red-100 border-red-400 text-red-700" : "hover:bg-red-50",
                    amber: isActive ? "bg-amber-100 border-amber-400 text-amber-700" : "hover:bg-amber-50",
                  };
                  return (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setCategory(c.value)}
                      className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-medium transition ${
                        isActive ? colorMap[c.color] : `bg-white border-gray-200 text-gray-600 ${colorMap[c.color]}`
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputClass}
                placeholder="e.g. New Feature Launch, Scheduled Maintenance..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Message <span className="text-red-500">*</span>
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                className={`${inputClass} resize-none`}
                placeholder="Write your announcement message here..."
              />
              <p className="text-xs text-gray-400 mt-1">{message.length} characters</p>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <label className="block text-sm font-medium text-gray-700 mb-3">Send To</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {AUDIENCES.map((a) => {
                  const Icon = a.icon;
                  const isActive = audience === a.value;
                  return (
                    <button
                      key={a.value}
                      type="button"
                      onClick={() => {
                        setAudience(a.value);
                        setConfirmSend(false);
                        if (a.value !== "individual") {
                          setTargetUserId("");
                          setTargetUserName("");
                          setUserSearch("");
                          setUserResults([]);
                        }
                      }}
                      className={`flex items-start gap-3 p-4 border rounded-xl text-left transition ${
                        isActive
                          ? "bg-gray-900 border-gray-900 text-white"
                          : "bg-white border-gray-200 text-gray-700 hover:border-gray-400"
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        isActive ? "bg-white/20" : "bg-gray-100"
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{a.label}</p>
                        <p className={`text-xs mt-0.5 ${isActive ? "text-gray-300" : "text-gray-400"}`}>{a.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {audience === "individual" && (
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <label className="block text-sm font-medium text-gray-700">Search User</label>
                {targetUserId && targetUserName ? (
                  <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-4 py-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-sm">
                      {targetUserName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{targetUserName}</p>
                      <p className="text-xs text-gray-400">ID: {targetUserId}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setTargetUserId(""); setTargetUserName(""); }}
                      className="p-1 text-gray-400 hover:text-red-500 transition"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => handleUserSearchChange(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-900 bg-white"
                      placeholder="Search by name, email, or phone..."
                    />
                    {searchingUsers && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <div className="simple-spinner" style={{ width: 16, height: 16 }}><span></span></div>
                      </div>
                    )}
                    {userResults.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                        {userResults.map((u) => (
                          <button
                            key={u._id}
                            type="button"
                            onClick={() => selectUser(u)}
                            className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition text-left"
                          >
                            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-xs flex-shrink-0">
                              {(u.name || "U").charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm text-gray-900 truncate">{u.name || "Unnamed"}</p>
                              <p className="text-xs text-gray-500 truncate">{u.email || u.phone}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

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

            {confirmSend && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="text-sm font-medium text-amber-800 flex items-center gap-2">
                  <FiAlertCircle className="w-4 h-4" />
                  Confirm Broadcast
                </p>
                <p className="text-xs text-amber-700 mt-1">
                  This will send a notification to{" "}
                  <strong>{audience === "all" ? "all registered users" : audience === "referrers" ? "all referrers" : "all sponsors"}</strong>.
                  Click Send again to confirm.
                </p>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className={`px-6 py-2.5 text-sm font-semibold rounded-xl transition disabled:opacity-50 flex items-center gap-2 ${
                  confirmSend
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-gray-900 text-white hover:bg-gray-800"
                }`}
              >
                {submitting ? (
                  "Sending..."
                ) : confirmSend ? (
                  <>
                    <FiSend className="w-4 h-4" />
                    Confirm & Send to All
                  </>
                ) : (
                  <>
                    <FiSend className="w-4 h-4" />
                    {audience === "individual" ? "Send Notification" : "Send Announcement"}
                  </>
                )}
              </button>
              {confirmSend && (
                <button
                  type="button"
                  onClick={() => setConfirmSend(false)}
                  className="px-4 py-2.5 bg-gray-100 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Sent Notifications</h2>
          <span className="text-xs text-gray-400">{total} total</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-10">
            <div className="simple-spinner"><span></span></div>
          </div>
        ) : (
          <>
            <div className="divide-y divide-gray-50">
              {notifications.map((n) => {
                const catMeta = getCategoryMeta(n.category);
                const CatIcon = catMeta.icon;
                const catColorMap: Record<string, string> = {
                  blue: "bg-blue-100 text-blue-600",
                  purple: "bg-purple-100 text-purple-600",
                  emerald: "bg-emerald-100 text-emerald-600",
                  red: "bg-red-100 text-red-600",
                  amber: "bg-amber-100 text-amber-600",
                };
                const catBadgeMap: Record<string, string> = {
                  blue: "bg-blue-50 text-blue-600",
                  purple: "bg-purple-50 text-purple-600",
                  emerald: "bg-emerald-50 text-emerald-600",
                  red: "bg-red-50 text-red-600",
                  amber: "bg-amber-50 text-amber-600",
                };
                return (
                  <div key={n._id} className="px-5 py-4 hover:bg-gray-50 transition">
                    <div className="flex items-start gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${catColorMap[catMeta.color] || catColorMap.blue}`}>
                        <CatIcon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-semibold text-gray-900">{n.title}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${catBadgeMap[catMeta.color] || catBadgeMap.blue}`}>
                            {catMeta.label}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">{n.message}</p>
                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            {n.audience === "individual" ? (
                              <>
                                <FiUser className="w-3 h-3" />
                                To: {n.recipientName || "1 user"}
                              </>
                            ) : (
                              <>
                                <FiUsers className="w-3 h-3" />
                                {n.audience === "all" ? "All Users" : n.audience === "referrers" ? "Referrers" : n.audience === "sponsors" ? "Sponsors" : "Broadcast"}
                                {n.recipientCount > 0 && ` (${n.recipientCount})`}
                              </>
                            )}
                          </span>
                          <span className="text-xs text-gray-400">
                            by {n.senderName}
                          </span>
                          <span className="text-xs text-gray-400">
                            {n.createdAt ? new Date(n.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : ""}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {notifications.length === 0 && (
                <p className="px-5 py-8 text-center text-gray-400 italic text-sm">No notifications have been sent yet.</p>
              )}
            </div>

            {totalPages > 1 && (
              <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between">
                <p className="text-xs text-gray-500">
                  Page {page} of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => fetchNotifications(page - 1)}
                    disabled={page <= 1}
                    className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition"
                  >
                    <FiChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => fetchNotifications(page + 1)}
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
