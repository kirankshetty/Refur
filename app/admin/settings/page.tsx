"use client";
import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  FiSettings,
  FiUser,
  FiMail,
  FiPhone,
  FiShield,
  FiLock,
  FiServer,
  FiCheck,
  FiX,
  FiSend,
  FiEye,
  FiEyeOff,
  FiEdit3,
  FiSave,
} from "react-icons/fi";

type SmtpConfig = {
  host: string;
  port: string;
  user: string;
  hasPassword: boolean;
};

type AdminProfile = {
  name: string;
  email: string;
  phone: string;
  role: string;
  hasPassword: boolean;
};

export default function AdminSettingsPage() {
  const { user } = useAuth();

  const [smtp, setSmtp] = useState<SmtpConfig | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  const [smtpTesting, setSmtpTesting] = useState(false);
  const [smtpMsg, setSmtpMsg] = useState("");
  const [smtpErr, setSmtpErr] = useState("");

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/admin/settings");
      if (res.ok) {
        const data = await res.json();
        setSmtp(data.smtp);
        setAdminProfile(data.admin);
        setProfileName(data.admin.name);
        setProfileEmail(data.admin.email);
        setProfilePhone(data.admin.phone);
      }
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveProfile = async () => {
    setProfileErr("");
    setProfileMsg("");
    setProfileSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_profile",
          name: profileName,
          email: profileEmail,
          phone: profilePhone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileErr(data.error || "Failed to update profile");
      } else {
        setProfileMsg("Profile updated successfully!");
        setEditingProfile(false);
        await fetchSettings();
      }
    } catch {
      setProfileErr("Something went wrong");
    }
    setProfileSaving(false);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwErr("");
    setPwMsg("");

    if (newPassword.length < 6) {
      setPwErr("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwErr("New passwords do not match");
      return;
    }

    setPwSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_password",
          currentPassword: adminProfile?.hasPassword ? currentPassword : undefined,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwErr(data.error || "Failed to update password");
      } else {
        setPwMsg("Password updated successfully!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setShowPasswordSection(false);
        await fetchSettings();
      }
    } catch {
      setPwErr("Something went wrong");
    }
    setPwSaving(false);
  };

  const handleTestSmtp = async () => {
    setSmtpErr("");
    setSmtpMsg("");
    setSmtpTesting(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test_smtp" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSmtpErr(data.error || "SMTP test failed");
      } else {
        setSmtpMsg(data.message || "Test email sent successfully!");
      }
    } catch {
      setSmtpErr("Failed to test SMTP connection");
    }
    setSmtpTesting(false);
  };

  const inputClass = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 bg-white";
  const readonlyInputClass = "w-full px-4 py-2.5 border border-gray-100 rounded-xl text-sm bg-gray-50 text-gray-600";

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="simple-spinner"><span></span></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <FiSettings className="w-6 h-6" />
          Settings
        </h1>
        <p className="text-sm text-gray-500 mt-1">Manage your admin account and platform configuration</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <FiUser className="w-5 h-5" />
            Admin Account
          </h2>
          {!editingProfile && (
            <button
              onClick={() => { setEditingProfile(true); setProfileMsg(""); setProfileErr(""); }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
            >
              <FiEdit3 className="w-3.5 h-3.5" />
              Edit
            </button>
          )}
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
            <div className="w-12 h-12 rounded-full bg-red-500 text-white flex items-center justify-center text-xl font-bold">
              {(adminProfile?.name || user?.name || "A").charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{adminProfile?.name || user?.name || "Admin"}</p>
              <p className="text-xs text-red-500 font-medium flex items-center gap-1">
                <FiShield className="w-3 h-3" />
                Administrator
              </p>
            </div>
          </div>

          {editingProfile ? (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className={inputClass}
                  placeholder="Admin name"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Email Address</label>
                <input
                  type="email"
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  className={inputClass}
                  placeholder="admin@refur.app"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className={inputClass}
                  placeholder="9840256845"
                />
              </div>

              {profileErr && (
                <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-sm">
                  <FiX className="w-4 h-4 flex-shrink-0" />
                  {profileErr}
                </div>
              )}
              {profileMsg && (
                <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-sm">
                  <FiCheck className="w-4 h-4 flex-shrink-0" />
                  {profileMsg}
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={handleSaveProfile}
                  disabled={profileSaving}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition disabled:opacity-50"
                >
                  <FiSave className="w-4 h-4" />
                  {profileSaving ? "Saving..." : "Save Changes"}
                </button>
                <button
                  onClick={() => {
                    setEditingProfile(false);
                    setProfileName(adminProfile?.name || "");
                    setProfileEmail(adminProfile?.email || "");
                    setProfilePhone(adminProfile?.phone || "");
                    setProfileErr("");
                  }}
                  className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              <div className="flex items-center gap-3 p-3 border border-gray-100 rounded-xl">
                <FiMail className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="text-sm font-medium text-gray-900">{adminProfile?.email || user?.email || "-"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 border border-gray-100 rounded-xl">
                <FiPhone className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="text-sm font-medium text-gray-900">{adminProfile?.phone || user?.phone || "-"}</p>
                </div>
              </div>

              {profileMsg && (
                <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-sm">
                  <FiCheck className="w-4 h-4 flex-shrink-0" />
                  {profileMsg}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <FiLock className="w-5 h-5" />
            Password Management
          </h2>
          {!showPasswordSection && (
            <button
              onClick={() => { setShowPasswordSection(true); setPwErr(""); setPwMsg(""); }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
            >
              {adminProfile?.hasPassword ? "Change Password" : "Set Password"}
            </button>
          )}
        </div>
        <div className="p-6">
          {!showPasswordSection ? (
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                adminProfile?.hasPassword ? "bg-emerald-100" : "bg-amber-100"
              }`}>
                <FiLock className={`w-5 h-5 ${adminProfile?.hasPassword ? "text-emerald-600" : "text-amber-600"}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {adminProfile?.hasPassword ? "Password is set" : "No password configured"}
                </p>
                <p className="text-xs text-gray-500">
                  {adminProfile?.hasPassword
                    ? "You can change your password anytime using the button above"
                    : "Set a password for additional security. OTP login remains available."
                  }
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleChangePassword} className="space-y-4">
              {adminProfile?.hasPassword && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                  <div className="relative">
                    <input
                      type={showCurrentPw ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className={inputClass}
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPw(!showCurrentPw)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showCurrentPw ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                <div className="relative">
                  <input
                    type={showNewPw ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={inputClass}
                    placeholder="At least 6 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw(!showNewPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showNewPw ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                  </button>
                </div>
                {newPassword.length > 0 && newPassword.length < 6 && (
                  <p className="text-xs text-red-500 mt-1">Password must be at least 6 characters</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass}
                  placeholder="Re-enter new password"
                />
                {confirmPassword.length > 0 && confirmPassword !== newPassword && (
                  <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                )}
              </div>

              {pwErr && (
                <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-sm">
                  <FiX className="w-4 h-4 flex-shrink-0" />
                  {pwErr}
                </div>
              )}
              {pwMsg && (
                <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-sm">
                  <FiCheck className="w-4 h-4 flex-shrink-0" />
                  {pwMsg}
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={pwSaving}
                  className="px-5 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition disabled:opacity-50"
                >
                  {pwSaving ? "Saving..." : (adminProfile?.hasPassword ? "Update Password" : "Set Password")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordSection(false);
                    setCurrentPassword("");
                    setNewPassword("");
                    setConfirmPassword("");
                    setPwErr("");
                  }}
                  className="px-4 py-2.5 bg-gray-100 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <FiMail className="w-5 h-5" />
            Email / SMTP Configuration
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Used for sending OTP codes and platform notifications</p>
        </div>
        <div className="p-6 space-y-4">
          {smtp && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">SMTP Host</label>
                  <input type="text" value={smtp.host} readOnly className={readonlyInputClass} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">SMTP Port</label>
                  <input type="text" value={smtp.port} readOnly className={readonlyInputClass} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Email Address</label>
                  <input type="text" value={smtp.user} readOnly className={readonlyInputClass} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">App Password</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="password"
                      value={smtp.hasPassword ? "••••••••••••" : ""}
                      readOnly
                      className={readonlyInputClass}
                    />
                    <span className={`flex-shrink-0 text-xs px-2 py-1 rounded-full font-medium ${
                      smtp.hasPassword
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-600"
                    }`}>
                      {smtp.hasPassword ? "Configured" : "Missing"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
                <FiServer className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-blue-700 leading-relaxed">
                  <p className="font-semibold mb-1">SMTP Configuration Details</p>
                  <p>
                    The SMTP settings are configured via environment variables for security. 
                    To update the SMTP host, port, email, or password, modify them in the 
                    Secrets/Environment Variables section of your project settings.
                  </p>
                  <ul className="mt-2 space-y-0.5 list-disc ml-4">
                    <li>SMTP_HOST: {smtp.host || "not set"}</li>
                    <li>SMTP_PORT: {smtp.port || "not set"}</li>
                    <li>SMTP_USER: {smtp.user || "not set"}</li>
                    <li>SMTP_PASSWORD: {smtp.hasPassword ? "Set (hidden)" : "Not configured"}</li>
                  </ul>
                </div>
              </div>

              {smtpErr && (
                <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-sm">
                  <FiX className="w-4 h-4 flex-shrink-0" />
                  {smtpErr}
                </div>
              )}
              {smtpMsg && (
                <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-sm">
                  <FiCheck className="w-4 h-4 flex-shrink-0" />
                  {smtpMsg}
                </div>
              )}

              <button
                onClick={handleTestSmtp}
                disabled={smtpTesting || !smtp.hasPassword}
                className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition disabled:opacity-50"
              >
                <FiSend className="w-4 h-4" />
                {smtpTesting ? "Sending Test Email..." : "Send Test Email"}
              </button>
            </>
          )}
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
