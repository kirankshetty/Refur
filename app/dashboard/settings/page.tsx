"use client";
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useSearchParams } from "next/navigation";
import {
  FiGrid,
  FiSliders,
  FiCreditCard,
  FiBookmark,
  FiStar,
  FiGlobe,
  FiBell,
  FiEdit2,
  FiCheck,
  FiAlertCircle,
  FiLoader,
  FiLink2,
  FiX,
  FiEye,
  FiEyeOff,
  FiKey,
  FiZap,
  FiTrash2,
} from "react-icons/fi";
import { FaLinkedin } from "react-icons/fa";

const settingsItems = [
  { label: "Referral Categories", icon: FiGrid, editable: true },
  { label: "Preferences", icon: FiSliders, editable: true },
  { label: "Bank Account", icon: FiCreditCard, editable: true },
  { label: "Bookmarks", icon: FiBookmark, editable: true },
  { label: "Ratings and Review", icon: FiStar, editable: false },
  { label: "Language Preference", icon: FiGlobe, editable: true },
  { label: "Notification Settings", icon: FiBell, editable: false },
];

type LinkedInStatus = {
  connected: boolean;
  expired: boolean;
  name: string | null;
  email: string | null;
  picture: string | null;
  connectedAt: string | null;
  hasCredentials: boolean;
  clientId: string | null;
};

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const searchParams = useSearchParams();
  const [linkedinStatus, setLinkedinStatus] = useState<LinkedInStatus | null>(null);
  const [linkedinLoading, setLinkedinLoading] = useState(true);
  const [connectingLinkedin, setConnectingLinkedin] = useState(false);
  const [disconnectingLinkedin, setDisconnectingLinkedin] = useState(false);
  const [linkedinMessage, setLinkedinMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [savingCredentials, setSavingCredentials] = useState(false);
  const [copiedUri, setCopiedUri] = useState(false);

  const [hsApiKey, setHsApiKey] = useState("");
  const [showHsKey, setShowHsKey] = useState(false);
  const [hsConfigured, setHsConfigured] = useState(false);
  const [hsLoading, setHsLoading] = useState(true);
  const [hsSaving, setHsSaving] = useState(false);
  const [hsRemoving, setHsRemoving] = useState(false);
  const [hsMessage, setHsMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const redirectUri = typeof window !== "undefined"
    ? `${window.location.origin}/api/auth/linkedin/callback`
    : "";

  useEffect(() => {
    fetchLinkedinStatus();
    fetchHsStatus();
  }, []);

  useEffect(() => {
    const linkedinParam = searchParams.get("linkedin");
    if (linkedinParam === "success") {
      setLinkedinMessage({ type: "success", text: "LinkedIn account connected successfully!" });
      fetchLinkedinStatus();
      refreshUser();
      window.history.replaceState({}, "", "/dashboard/settings");
    } else if (linkedinParam === "error") {
      const reason = searchParams.get("reason") || "unknown";
      const messages: Record<string, string> = {
        user_cancelled_or_denied: "LinkedIn authorization was cancelled.",
        missing_params: "Missing authorization parameters.",
        invalid_state: "Invalid authorization state.",
        not_configured: "Please enter your LinkedIn Client ID and Client Secret first.",
        token_exchange_failed: "Failed to connect with LinkedIn. Please check your credentials and try again.",
        server_error: "An unexpected error occurred. Please try again.",
        unauthorized: "Your session expired. Please log in again.",
      };
      setLinkedinMessage({ type: "error", text: messages[reason] || `Connection failed: ${reason}` });
      window.history.replaceState({}, "", "/dashboard/settings");
    }
  }, [searchParams, refreshUser]);

  const fetchLinkedinStatus = async () => {
    try {
      const res = await fetch("/api/auth/linkedin/status");
      const data = await res.json();
      if (res.ok) {
        setLinkedinStatus(data);
        if (data.clientId) {
          setClientId(data.clientId);
        }
      }
    } catch {
      console.error("Failed to fetch LinkedIn status");
    } finally {
      setLinkedinLoading(false);
    }
  };

  const handleSaveCredentials = async () => {
    if (!clientId.trim() || !clientSecret.trim()) {
      setLinkedinMessage({ type: "error", text: "Both LinkedIn Client ID and Client Secret are required." });
      return;
    }

    setSavingCredentials(true);
    setLinkedinMessage(null);
    try {
      const res = await fetch("/api/auth/linkedin/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: clientId.trim(), clientSecret: clientSecret.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setLinkedinMessage({ type: "success", text: "LinkedIn credentials saved. You can now connect your account." });
        setClientSecret("");
        fetchLinkedinStatus();
      } else {
        setLinkedinMessage({ type: "error", text: data.error || "Failed to save credentials." });
      }
    } catch {
      setLinkedinMessage({ type: "error", text: "Failed to save credentials. Please try again." });
    } finally {
      setSavingCredentials(false);
    }
  };

  const handleConnectLinkedin = async () => {
    setConnectingLinkedin(true);
    setLinkedinMessage(null);
    try {
      const res = await fetch("/api/auth/linkedin/authorize");
      const data = await res.json();
      if (res.ok && data.authUrl) {
        window.location.href = data.authUrl;
      } else {
        setLinkedinMessage({ type: "error", text: data.error || "Failed to start LinkedIn authorization." });
        setConnectingLinkedin(false);
      }
    } catch {
      setLinkedinMessage({ type: "error", text: "Failed to connect. Please try again." });
      setConnectingLinkedin(false);
    }
  };

  const handleDisconnectLinkedin = async () => {
    setDisconnectingLinkedin(true);
    setLinkedinMessage(null);
    try {
      const res = await fetch("/api/auth/linkedin/disconnect", { method: "POST" });
      if (res.ok) {
        setLinkedinStatus({ connected: false, expired: false, name: null, email: null, picture: null, connectedAt: null, hasCredentials: false, clientId: null });
        setClientId("");
        setClientSecret("");
        setLinkedinMessage({ type: "success", text: "LinkedIn account disconnected and credentials cleared." });
        refreshUser();
      } else {
        setLinkedinMessage({ type: "error", text: "Failed to disconnect LinkedIn." });
      }
    } catch {
      setLinkedinMessage({ type: "error", text: "Failed to disconnect. Please try again." });
    } finally {
      setDisconnectingLinkedin(false);
    }
  };

  const fetchHsStatus = async () => {
    try {
      const res = await fetch("/api/happenstance/status");
      const data = await res.json();
      if (res.ok) {
        setHsConfigured(data.configured);
      }
    } catch {
      console.error("Failed to fetch HappenStance status");
    } finally {
      setHsLoading(false);
    }
  };

  const handleSaveHsKey = async () => {
    if (!hsApiKey.trim()) {
      setHsMessage({ type: "error", text: "API key is required." });
      return;
    }
    setHsSaving(true);
    setHsMessage(null);
    try {
      const res = await fetch("/api/happenstance/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: hsApiKey.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setHsMessage({ type: "success", text: "HappenStance API key saved successfully." });
        setHsApiKey("");
        setHsConfigured(true);
      } else {
        setHsMessage({ type: "error", text: data.error || "Failed to save API key." });
      }
    } catch {
      setHsMessage({ type: "error", text: "Failed to save API key. Please try again." });
    } finally {
      setHsSaving(false);
    }
  };

  const handleRemoveHsKey = async () => {
    setHsRemoving(true);
    setHsMessage(null);
    try {
      const res = await fetch("/api/happenstance/credentials", { method: "DELETE" });
      if (res.ok) {
        setHsConfigured(false);
        setHsApiKey("");
        setHsMessage({ type: "success", text: "HappenStance API key removed." });
      } else {
        setHsMessage({ type: "error", text: "Failed to remove API key." });
      }
    } catch {
      setHsMessage({ type: "error", text: "Failed to remove API key. Please try again." });
    } finally {
      setHsRemoving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl sm:text-3xl font-semibold text-customDarkGray mb-6">
        Settings
      </h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
        <div className="px-5 sm:px-6 py-4 border-b border-gray-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <FaLinkedin className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-customDarkGray">Connect LinkedIn</h2>
            <p className="text-sm text-customMidGray">
              Grant access to your LinkedIn account for AI-powered networking
            </p>
          </div>
        </div>

        <div className="px-5 sm:px-6 py-5">
          {linkedinMessage && (
            <div
              className={`flex items-start gap-2 p-3 rounded-xl mb-4 text-sm ${
                linkedinMessage.type === "success"
                  ? "bg-green-50 text-green-700 border border-green-100"
                  : "bg-red-50 text-red-700 border border-red-100"
              }`}
            >
              {linkedinMessage.type === "success" ? (
                <FiCheck className="w-4 h-4 flex-shrink-0 mt-0.5" />
              ) : (
                <FiAlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              )}
              <span className="flex-1">{linkedinMessage.text}</span>
              <button
                onClick={() => setLinkedinMessage(null)}
                className="ml-auto flex-shrink-0"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>
          )}

          {linkedinLoading ? (
            <div className="flex items-center gap-2 text-customMidGray py-4">
              <FiLoader className="w-4 h-4 animate-spin" />
              <span className="text-sm">Checking LinkedIn connection...</span>
            </div>
          ) : linkedinStatus?.connected ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-green-50 rounded-xl border border-green-100">
                {linkedinStatus.picture && (
                  <img
                    src={linkedinStatus.picture}
                    alt=""
                    className="w-12 h-12 rounded-full border-2 border-white shadow-sm"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <FiCheck className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-semibold text-green-700">Connected</span>
                  </div>
                  {linkedinStatus.name && (
                    <p className="text-sm font-medium text-customDarkGray mt-0.5">{linkedinStatus.name}</p>
                  )}
                  {linkedinStatus.email && (
                    <p className="text-xs text-customMidGray">{linkedinStatus.email}</p>
                  )}
                  {linkedinStatus.connectedAt && (
                    <p className="text-xs text-customMidGray mt-1">
                      Connected {new Date(linkedinStatus.connectedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-xl border border-blue-100">
                <FiLink2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-blue-700">
                  Your LinkedIn account is connected. AI processes can access your authorized LinkedIn data to help find and recommend candidates from your network.
                </p>
              </div>

              <button
                onClick={handleDisconnectLinkedin}
                disabled={disconnectingLinkedin}
                className="text-sm text-red-600 hover:text-red-700 hover:underline disabled:opacity-50 flex items-center gap-1.5 transition"
              >
                {disconnectingLinkedin ? (
                  <FiLoader className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FiX className="w-3.5 h-3.5" />
                )}
                Disconnect LinkedIn
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {linkedinStatus?.expired && (
                <div className="flex items-start gap-2 p-3 bg-yellow-50 rounded-xl border border-yellow-100">
                  <FiAlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-yellow-700">
                    Your LinkedIn connection has expired. Please reconnect to continue using AI-powered networking features.
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-customDarkGray mb-1.5">
                    LinkedIn Client ID
                  </label>
                  <div className="relative">
                    <FiKey className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-customMidGray" />
                    <input
                      type="text"
                      value={clientId}
                      onChange={(e) => setClientId(e.target.value)}
                      placeholder="Enter your LinkedIn Client ID"
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm text-customDarkGray placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-customDarkGray mb-1.5">
                    LinkedIn Client Secret
                  </label>
                  <div className="relative">
                    <FiKey className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-customMidGray" />
                    <input
                      type={showSecret ? "text" : "password"}
                      value={clientSecret}
                      onChange={(e) => setClientSecret(e.target.value)}
                      placeholder={linkedinStatus?.hasCredentials ? "••••••••  (saved — enter new value to update)" : "Enter your LinkedIn Client Secret"}
                      className="w-full pl-10 pr-12 py-2.5 border border-gray-200 rounded-xl text-sm text-customDarkGray placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret(!showSecret)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-customMidGray hover:text-customDarkGray transition"
                    >
                      {showSecret ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {linkedinStatus?.hasCredentials && (
                  <div className="flex items-center gap-1.5 text-xs text-green-600">
                    <FiCheck className="w-3.5 h-3.5" />
                    <span>Credentials saved</span>
                  </div>
                )}

                <button
                  onClick={handleSaveCredentials}
                  disabled={savingCredentials || !clientId.trim() || !clientSecret.trim()}
                  className="w-full flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white font-medium py-2.5 px-4 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {savingCredentials ? (
                    <FiLoader className="w-4 h-4 animate-spin" />
                  ) : null}
                  {savingCredentials ? "Saving..." : "Save Credentials"}
                </button>
              </div>

              <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                <p className="text-sm text-customDarkGray font-medium mb-2">
                  Required: Add this Redirect URL in your LinkedIn App
                </p>
                <p className="text-xs text-customMidGray mb-2">
                  Go to your LinkedIn Developer App &rarr; Auth tab &rarr; Authorized redirect URLs, and add:
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs bg-white border border-amber-200 rounded-lg px-3 py-2 text-customDarkGray break-all select-all">
                    {redirectUri}
                  </code>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(redirectUri);
                      setCopiedUri(true);
                      setTimeout(() => setCopiedUri(false), 2000);
                    }}
                    className="flex-shrink-0 text-xs bg-white border border-amber-200 hover:bg-amber-100 text-amber-700 px-3 py-2 rounded-lg transition"
                  >
                    {copiedUri ? "Copied!" : "Copy"}
                  </button>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-5">
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 mb-4">
                  <p className="text-sm text-customDarkGray font-medium mb-2">
                    Why connect LinkedIn?
                  </p>
                  <ul className="space-y-2 text-xs text-customMidGray">
                    <li className="flex items-start gap-2">
                      <FiCheck className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                      Allow AI to access your network for better candidate recommendations
                    </li>
                    <li className="flex items-start gap-2">
                      <FiCheck className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                      Automatically import your professional profile data
                    </li>
                    <li className="flex items-start gap-2">
                      <FiCheck className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                      Enhanced referral matching using your connections
                    </li>
                  </ul>
                </div>

                <button
                  onClick={handleConnectLinkedin}
                  disabled={connectingLinkedin || !linkedinStatus?.hasCredentials}
                  className="w-full flex items-center justify-center gap-2 bg-[#0A66C2] hover:bg-[#004182] text-white font-medium py-3 px-4 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {connectingLinkedin ? (
                    <FiLoader className="w-5 h-5 animate-spin" />
                  ) : (
                    <FaLinkedin className="w-5 h-5" />
                  )}
                  {connectingLinkedin ? "Connecting..." : linkedinStatus?.expired ? "Reconnect LinkedIn" : "Connect LinkedIn"}
                </button>

                {!linkedinStatus?.hasCredentials && (
                  <p className="text-xs text-customMidGray text-center mt-2">
                    Please save your LinkedIn credentials above before connecting.
                  </p>
                )}

                {linkedinStatus?.hasCredentials && (
                  <p className="text-xs text-customMidGray text-center mt-2">
                    You&apos;ll be redirected to LinkedIn to authorize access. You can disconnect anytime.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
        <div className="px-5 sm:px-6 py-4 border-b border-gray-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center">
            <FiZap className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-customDarkGray">HappenStance</h2>
            <p className="text-sm text-customMidGray">
              AI-powered network search to find candidates from your connections
            </p>
          </div>
        </div>

        <div className="px-5 sm:px-6 py-5">
          {hsMessage && (
            <div
              className={`flex items-start gap-2 p-3 rounded-xl mb-4 text-sm ${
                hsMessage.type === "success"
                  ? "bg-green-50 text-green-700 border border-green-100"
                  : "bg-red-50 text-red-700 border border-red-100"
              }`}
            >
              {hsMessage.type === "success" ? (
                <FiCheck className="w-4 h-4 flex-shrink-0 mt-0.5" />
              ) : (
                <FiAlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              )}
              <span className="flex-1">{hsMessage.text}</span>
              <button onClick={() => setHsMessage(null)} className="ml-auto flex-shrink-0">
                <FiX className="w-4 h-4" />
              </button>
            </div>
          )}

          {hsLoading ? (
            <div className="flex items-center gap-2 text-customMidGray py-4">
              <FiLoader className="w-4 h-4 animate-spin" />
              <span className="text-sm">Checking HappenStance configuration...</span>
            </div>
          ) : hsConfigured ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-green-50 rounded-xl border border-green-100">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <FiCheck className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-green-700">API Key Configured</span>
                  </div>
                  <p className="text-xs text-customMidGray mt-0.5">
                    HappenStance is ready to search your network for candidates.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 p-3 bg-orange-50 rounded-xl border border-orange-100">
                <FiZap className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-orange-700">
                  When referring candidates, use the &quot;HappenStance&quot; option in the AI Candidate Finder to search your professional network.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-customDarkGray mb-1.5">
                    Update API Key
                  </label>
                  <div className="relative">
                    <FiKey className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-customMidGray" />
                    <input
                      type={showHsKey ? "text" : "password"}
                      value={hsApiKey}
                      onChange={(e) => setHsApiKey(e.target.value)}
                      placeholder="Enter new API key to update"
                      className="w-full pl-10 pr-12 py-2.5 border border-gray-200 rounded-xl text-sm text-customDarkGray placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-orange-300 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowHsKey(!showHsKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-customMidGray hover:text-customDarkGray transition"
                    >
                      {showHsKey ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleSaveHsKey}
                    disabled={hsSaving || !hsApiKey.trim()}
                    className="flex-1 flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white font-medium py-2.5 px-4 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    {hsSaving && <FiLoader className="w-4 h-4 animate-spin" />}
                    {hsSaving ? "Saving..." : "Update Key"}
                  </button>
                  <button
                    onClick={handleRemoveHsKey}
                    disabled={hsRemoving}
                    className="flex items-center justify-center gap-2 text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 hover:bg-red-50 font-medium py-2.5 px-4 rounded-xl transition disabled:opacity-50 text-sm"
                  >
                    {hsRemoving ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiTrash2 className="w-4 h-4" />}
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-sm text-customDarkGray font-medium mb-2">
                  What is HappenStance?
                </p>
                <ul className="space-y-2 text-xs text-customMidGray">
                  <li className="flex items-start gap-2">
                    <FiCheck className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                    AI-powered search across your professional network (LinkedIn, Gmail, etc.)
                  </li>
                  <li className="flex items-start gap-2">
                    <FiCheck className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                    Natural language candidate matching based on job requirements
                  </li>
                  <li className="flex items-start gap-2">
                    <FiCheck className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                    Find warm introduction paths through mutual connections
                  </li>
                  <li className="flex items-start gap-2">
                    <FiCheck className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                    Get match confidence scores and connection details
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-customDarkGray mb-1.5">
                    HappenStance API Key
                  </label>
                  <div className="relative">
                    <FiKey className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-customMidGray" />
                    <input
                      type={showHsKey ? "text" : "password"}
                      value={hsApiKey}
                      onChange={(e) => setHsApiKey(e.target.value)}
                      placeholder="Enter your HappenStance API key"
                      className="w-full pl-10 pr-12 py-2.5 border border-gray-200 rounded-xl text-sm text-customDarkGray placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-orange-300 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowHsKey(!showHsKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-customMidGray hover:text-customDarkGray transition"
                    >
                      {showHsKey ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-customMidGray mt-1.5">
                    Get your API key from{" "}
                    <a
                      href="https://happenstance.ai"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-orange-600 hover:text-orange-700 underline"
                    >
                      happenstance.ai
                    </a>
                  </p>
                </div>

                <button
                  onClick={handleSaveHsKey}
                  disabled={hsSaving || !hsApiKey.trim()}
                  className="w-full flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white font-medium py-2.5 px-4 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {hsSaving && <FiLoader className="w-4 h-4 animate-spin" />}
                  {hsSaving ? "Saving..." : "Save API Key"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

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
