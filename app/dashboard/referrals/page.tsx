"use client";
import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  FiSearch,
  FiUserPlus,
  FiHeart,
  FiX,
  FiUpload,
  FiCheck,
  FiChevronDown,
  FiChevronUp,
  FiCompass,
  FiFileText,
  FiZap,
  FiExternalLink,
  FiUser,
  FiStar,
  FiLoader,
  FiGlobe,
  FiLink2,
} from "react-icons/fi";
import { FaLinkedin } from "react-icons/fa";
import Link from "next/link";

type Referral = {
  _id: string;
  referredTo: string;
  status: string;
  claimStatus: string;
  createdAt: string;
};

type Product = {
  _id: string;
  title: string;
  description: string;
  referralAmount: number;
  bonusAmount: number;
  tags: string[];
  orgName: string;
  orgLogo: string;
};

type JobGroup = {
  product: Product;
  referrals: Referral[];
  totalReferrals: number;
};

const statusConfig: Record<string, { label: string; bg: string; text: string }> = {
  active: { label: "Active", bg: "bg-blue-100", text: "text-customBlue" },
  verified: { label: "Verified", bg: "bg-emerald-100", text: "text-emerald-700" },
  rejected: { label: "Rejected", bg: "bg-red-100", text: "text-red-600" },
  pending: { label: "Pending", bg: "bg-yellow-100", text: "text-yellow-700" },
  expired: { label: "Expired", bg: "bg-gray-100", text: "text-gray-500" },
};

function getStatusStyle(status: string) {
  const s = status?.toLowerCase() || "";
  return statusConfig[s] || { label: status || "Unknown", bg: "bg-gray-100", text: "text-customMidGray" };
}

export default function ReferralsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<JobGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedJob, setExpandedJob] = useState<string | null>(null);
  const [referModal, setReferModal] = useState<Product | null>(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [interestLoading, setInterestLoading] = useState<string | null>(null);

  const fetchReferrals = useCallback(async (q = "") => {
    try {
      const base = q.length >= 3 ? `/api/dashboard/referrals?q=${encodeURIComponent(q)}` : "/api/dashboard/referrals";
      const res = await fetch(base, { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setJobs(data.jobs || []);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) fetchReferrals();
  }, [user, fetchReferrals]);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    if (value.length >= 3 || value.length === 0) {
      setLoading(true);
      fetchReferrals(value);
    }
  };

  const handleInterested = async (productId: string) => {
    setInterestLoading(productId);
    try {
      const res = await fetch("/api/dashboard/referrals/interested", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(data.message || "Your interest has been recorded!");
        fetchReferrals(searchQuery);
        setTimeout(() => setSuccessMsg(""), 4000);
      } else {
        setSuccessMsg(data.error || "Something went wrong");
        setTimeout(() => setSuccessMsg(""), 4000);
      }
    } catch {
      setSuccessMsg("Something went wrong");
      setTimeout(() => setSuccessMsg(""), 4000);
    }
    setInterestLoading(null);
  };

  const handleReferralCreated = () => {
    setReferModal(null);
    setSuccessMsg("Referral submitted successfully!");
    fetchReferrals(searchQuery);
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  if (!user) return null;

  return (
    <div className="max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-semibold text-customDarkGray">
          My Referrals
        </h1>
        <div className="relative w-full sm:w-80">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-customMidGray" />
          <input
            type="text"
            placeholder="Search jobs, companies, candidates... (min 3 chars)"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-customDarkGray placeholder:text-customMidGray focus:outline-none focus:border-customBlue focus:ring-1 focus:ring-customBlue"
          />
        </div>
      </div>

      {successMsg && (
        <div className="mb-4 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-700 text-sm font-medium animate-fadeIn">
          <FiCheck className="w-4 h-4 flex-shrink-0" />
          {successMsg}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="simple-spinner"><span></span></div>
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 sm:p-12 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
            <FiCompass className="w-8 h-8 text-customBlue" />
          </div>
          <p className="text-lg font-medium text-customDarkGray mb-2">
            {searchQuery.length >= 3 ? "No matching referrals found" : "No referrals yet"}
          </p>
          <p className="text-customMidGray mb-6">
            {searchQuery.length >= 3
              ? "Try a different search term."
              : "You haven't made any referrals yet. Start exploring opportunities!"}
          </p>
          {searchQuery.length < 3 && (
            <Link
              href="/dashboard/explore"
              className="px-6 py-3 bg-customBlue text-white rounded-xl font-medium hover:bg-blue-600 transition"
            >
              Explore Opportunities
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => {
            const isExpanded = expandedJob === job.product._id;
            return (
              <div
                key={job.product._id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
              >
                <div className="p-4 sm:p-5">
                  <div className="flex items-start gap-3 sm:gap-4">
                    {job.product.orgLogo ? (
                      <img
                        src={job.product.orgLogo}
                        alt={job.product.orgName}
                        className="w-12 h-12 rounded-xl object-contain border border-gray-100 flex-shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-customBlue bg-opacity-10 flex items-center justify-center text-customBlue font-bold text-lg flex-shrink-0">
                        {job.product.orgName?.charAt(0) || "?"}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base sm:text-lg font-semibold text-customDarkGray">
                        {job.product.title}
                      </h3>
                      <p className="text-sm text-customMidGray mt-0.5">
                        {job.product.orgName}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {job.product.referralAmount > 0 && (
                          <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                            ₹{job.product.referralAmount} per referral
                          </span>
                        )}
                        <span className="text-xs text-customMidGray bg-gray-100 px-2.5 py-1 rounded-full">
                          {job.totalReferrals} referral{job.totalReferrals !== 1 ? "s" : ""} made
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => setReferModal(job.product)}
                        className="flex items-center gap-1.5 px-3 py-2 bg-customBlue text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition"
                      >
                        <FiUserPlus className="w-4 h-4" />
                        <span className="hidden sm:inline">Refer Candidate</span>
                        <span className="sm:hidden">Refer</span>
                      </button>
                      <button
                        onClick={() => handleInterested(job.product._id)}
                        disabled={interestLoading === job.product._id}
                        className="flex items-center gap-1.5 px-3 py-2 bg-purple-50 text-purple-600 text-sm font-medium rounded-lg hover:bg-purple-100 transition disabled:opacity-50"
                      >
                        <FiHeart className="w-4 h-4" />
                        <span className="hidden sm:inline">I'm Interested</span>
                        <span className="sm:hidden">Interested</span>
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => setExpandedJob(isExpanded ? null : job.product._id)}
                    className="mt-3 flex items-center gap-1 text-sm text-customBlue hover:underline"
                  >
                    {isExpanded ? "Hide" : "View"} referrals ({job.totalReferrals})
                    {isExpanded ? <FiChevronUp className="w-4 h-4" /> : <FiChevronDown className="w-4 h-4" />}
                  </button>
                </div>

                {isExpanded && (
                  <div className="border-t border-gray-100">
                    <div className="px-4 sm:px-5 py-2 bg-gray-50 grid grid-cols-3 text-xs font-semibold text-customMidGray uppercase tracking-wide">
                      <span>Candidate</span>
                      <span className="text-center">Status</span>
                      <span className="text-right">Date</span>
                    </div>
                    <div className="divide-y divide-gray-50">
                      {job.referrals.map((ref) => {
                        const st = getStatusStyle(ref.status);
                        return (
                          <div
                            key={ref._id}
                            className="px-4 sm:px-5 py-3 grid grid-cols-3 items-center hover:bg-gray-50 transition"
                          >
                            <span className="text-sm font-medium text-customDarkGray truncate">
                              {ref.referredTo}
                            </span>
                            <div className="flex justify-center">
                              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${st.bg} ${st.text}`}>
                                {st.label}
                              </span>
                            </div>
                            <span className="text-xs text-customMidGray text-right">
                              {new Date(ref.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {referModal && (
        <ReferCandidateModal
          product={referModal}
          user={user}
          onClose={() => setReferModal(null)}
          onSuccess={handleReferralCreated}
        />
      )}
    </div>
  );
}

type Recommendation = {
  id: string;
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  hasResume: boolean;
  reason: string;
};

type LinkedInCandidate = {
  name: string;
  headline: string;
  profileUrl: string;
  matchScore: number;
  reason: string;
};

type LinkedInStrategy = {
  label: string;
  keywords: string;
  description: string;
  url: string;
};

type LinkedInNetworkResult = {
  source: "connections" | "search_strategies";
  candidates: LinkedInCandidate[];
  totalConnections: number;
  summary: string;
  idealProfile?: string;
  strategies?: LinkedInStrategy[];
  networkSearchUrls: { label: string; url: string }[];
};

function ReferCandidateModal({
  product,
  user,
  onClose,
  onSuccess,
}: {
  product: Product;
  user: any;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [about, setAbout] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeUrl, setResumeUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [aiRecs, setAiRecs] = useState<Recommendation[]>([]);
  const [linkedinSearchUrl, setLinkedinSearchUrl] = useState("");
  const [searchTip, setSearchTip] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiLoaded, setAiLoaded] = useState(false);
  const [aiError, setAiError] = useState("");

  const [liNetworkResult, setLiNetworkResult] = useState<LinkedInNetworkResult | null>(null);
  const [liNetworkLoading, setLiNetworkLoading] = useState(false);
  const [liNetworkError, setLiNetworkError] = useState("");
  const [liNetworkLoaded, setLiNetworkLoaded] = useState(false);

  const [hsResults, setHsResults] = useState<Array<{
    name: string;
    title?: string;
    company?: string;
    location?: string;
    matchScore?: number;
    reason?: string;
    connectionPath?: string;
    profileUrl?: string;
  }>>([]);
  const [hsLoading, setHsLoading] = useState(false);
  const [hsLoaded, setHsLoaded] = useState(false);
  const [hsError, setHsError] = useState("");

  const fetchHappenStance = async () => {
    setHsLoading(true);
    setHsError("");
    try {
      const res = await fetch("/api/happenstance/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product._id }),
      });
      const data = await res.json();
      if (res.ok) {
        setHsResults(data.candidates || []);
        setHsLoaded(true);
      } else {
        setHsError(data.error || "Could not search your network.");
      }
    } catch {
      setHsError("Failed to search your network. Please try again.");
    }
    setHsLoading(false);
  };

  const selectHsCandidate = (c: typeof hsResults[0]) => {
    setName(c.name || "");
  };

  const fetchLinkedinNetwork = async () => {
    setLiNetworkLoading(true);
    setLiNetworkError("");
    try {
      const res = await fetch("/api/linkedin/network-candidates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product._id }),
      });
      const data = await res.json();
      if (res.ok) {
        setLiNetworkResult(data);
        setLiNetworkLoaded(true);
      } else {
        setLiNetworkError(data.error || "Could not search LinkedIn network.");
      }
    } catch {
      setLiNetworkError("Failed to search LinkedIn network. Please try again.");
    }
    setLiNetworkLoading(false);
  };

  const fetchAiRecommendations = async () => {
    setAiLoading(true);
    setAiError("");
    try {
      const res = await fetch("/api/recommend-candidates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product._id }),
      });
      const data = await res.json();
      if (res.ok) {
        setAiRecs(data.recommendations || []);
        setLinkedinSearchUrl(data.linkedinSearchUrl || "");
        setSearchTip(data.searchTip || "");
        setAiLoaded(true);
      } else {
        setAiError("Could not find recommendations right now. Try again later.");
      }
    } catch {
      setAiError("Could not find recommendations right now. Try again later.");
    }
    setAiLoading(false);
  };

  const selectRecommendation = (rec: Recommendation) => {
    setName(rec.name || "");
    if (rec.phone && !rec.phone.startsWith("***")) setMobile(rec.phone);
    if (rec.email && !rec.email.includes("***")) setEmail(rec.email);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validExts = [".pdf", ".doc", ".docx"];
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (!validExts.includes(ext)) {
      setError("Only PDF, DOC, DOCX files are allowed");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be under 10MB");
      return;
    }

    setResumeFile(file);
    setError("");
    setUploading(true);

    try {
      const uploadForm = new FormData();
      uploadForm.append("file", file);
      const uploadRes = await fetch("/api/referral/upload/resume", {
        method: "POST",
        body: uploadForm,
      });
      const uploadData = await uploadRes.json();
      if (uploadRes.ok) {
        setResumeUrl(uploadData.fileUrl);
      } else {
        setError(uploadData.error || "Failed to upload resume");
        setResumeFile(null);
        setUploading(false);
        return;
      }

      const parseForm = new FormData();
      parseForm.append("file", file);
      try {
        const parseRes = await fetch("/api/referral/parse-cv", {
          method: "POST",
          body: parseForm,
        });
        const parsed = await parseRes.json();
        if (parsed.name && !name) setName(parsed.name);
        if (parsed.mobile && !mobile) setMobile(parsed.mobile);
        if (parsed.email && !email) setEmail(parsed.email);
        if (parsed.linkedin && !linkedin) setLinkedin(parsed.linkedin);
      } catch {}
    } catch {
      setError("Failed to upload resume");
      setResumeFile(null);
    }
    setUploading(false);
  };

  const handleSubmit = async () => {
    setError("");
    if (!name.trim()) { setError("Full Name is required"); return; }
    if (!mobile.trim() || mobile.trim().length < 10) { setError("Valid Mobile Number is required"); return; }

    setSubmitting(true);
    try {
      const res = await fetch("/api/referral/link/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product: product._id,
          referredTo: {
            name: name.trim(),
            mobile: mobile.trim(),
            email: email.trim(),
            linkedin: linkedin.trim(),
            about: about.trim(),
            resume: resumeUrl,
          },
        }),
      });
      const data = await res.json();
      if (res.ok) {
        onSuccess();
      } else {
        setError(data.error || "Failed to create referral");
      }
    } catch {
      setError("Something went wrong");
    }
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="sticky top-0 bg-white px-5 py-4 border-b border-gray-100 flex items-center justify-between rounded-t-2xl z-10">
          <div>
            <h2 className="text-lg font-semibold text-customDarkGray">
              Refer a Candidate
            </h2>
            <p className="text-sm text-customMidGray mt-0.5">
              {product.title} {product.orgName ? `at ${product.orgName}` : ""}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition"
          >
            <FiX className="w-5 h-5 text-customMidGray" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <FiZap className="w-4 h-4 text-indigo-600" />
                <span className="text-sm font-semibold text-indigo-700">AI Candidate Finder</span>
              </div>
              {!aiLoaded && (
                <button
                  onClick={fetchAiRecommendations}
                  disabled={aiLoading}
                  className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 flex items-center gap-1"
                >
                  {aiLoading ? (
                    <>
                      <div className="simple-spinner" style={{ width: 12, height: 12 }}><span></span></div>
                      Finding...
                    </>
                  ) : (
                    <>
                      <FiZap className="w-3 h-3" />
                      Find Candidates
                    </>
                  )}
                </button>
              )}
            </div>
            <p className="text-xs text-indigo-600 mb-3">
              {aiLoaded
                ? "Click a candidate to auto-fill their details below."
                : "Use AI to find matching candidates from our network and LinkedIn."}
            </p>

            {aiError && (
              <p className="text-xs text-red-500 mb-2">{aiError}</p>
            )}

            {aiLoaded && (
              <div className="space-y-2">
                {aiRecs.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {aiRecs.map((rec) => (
                      <button
                        key={rec.id}
                        onClick={() => selectRecommendation(rec)}
                        className="w-full text-left bg-white border border-indigo-100 rounded-lg p-3 hover:border-indigo-300 hover:shadow-sm transition"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <FiUser className="w-3.5 h-3.5 text-indigo-500" />
                          <span className="text-sm font-medium text-customDarkGray">{rec.name}</span>
                          {rec.linkedin && <FaLinkedin className="w-3.5 h-3.5 text-blue-600" title="Has LinkedIn profile" />}
                          {rec.hasResume && <FiFileText className="w-3.5 h-3.5 text-emerald-500" title="Has resume" />}
                        </div>
                        <p className="text-xs text-customMidGray">{rec.reason}</p>
                        {(rec.email || rec.phone) && (
                          <p className="text-xs text-indigo-400 mt-1">{[rec.email, rec.phone].filter(Boolean).join(" · ")}</p>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {aiRecs.length === 0 && (
                  <p className="text-xs text-indigo-500 italic mb-2">No matching candidates found in our network yet.</p>
                )}

                {linkedinSearchUrl && (
                  <a
                    href={linkedinSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-white border border-blue-200 rounded-lg px-3 py-2.5 hover:bg-blue-50 transition"
                  >
                    <FaLinkedin className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium text-blue-700">Search on LinkedIn</span>
                      {searchTip && <p className="text-xs text-customMidGray mt-0.5 truncate">{searchTip}</p>}
                    </div>
                    <FiExternalLink className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <FiZap className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-semibold text-orange-700">HappenStance</span>
              </div>
              {!hsLoaded && (
                <button
                  onClick={fetchHappenStance}
                  disabled={hsLoading}
                  className="text-xs px-3 py-1.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition disabled:opacity-50 flex items-center gap-1"
                >
                  {hsLoading ? (
                    <>
                      <FiLoader className="w-3 h-3 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <FiZap className="w-3 h-3" />
                      Search Network
                    </>
                  )}
                </button>
              )}
            </div>
            <p className="text-xs text-orange-600 mb-3">
              {hsLoaded
                ? `Found ${hsResults.length} candidate${hsResults.length !== 1 ? "s" : ""} from your network.`
                : "Use HappenStance AI to find matching candidates from your professional network."}
            </p>

            {hsError && (
              <p className="text-xs text-red-500 mb-2">{hsError}</p>
            )}

            {hsLoaded && (
              <div className="space-y-2">
                {hsResults.length > 0 ? (
                  <div className="space-y-2">
                    {hsResults.map((c, idx) => (
                      <button
                        key={idx}
                        onClick={() => selectHsCandidate(c)}
                        className="w-full text-left bg-white border border-orange-100 rounded-lg p-3 hover:border-orange-300 hover:shadow-sm transition"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <FiUser className="w-3.5 h-3.5 text-orange-500" />
                          <span className="text-sm font-medium text-customDarkGray">{c.name}</span>
                          {c.matchScore && (
                            <span className="text-xs bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded-full font-medium">
                              {Math.round(c.matchScore * 100)}% match
                            </span>
                          )}
                          {c.profileUrl && (
                            <a
                              href={c.profileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="ml-auto"
                            >
                              <FiExternalLink className="w-3 h-3 text-orange-400 hover:text-orange-600" />
                            </a>
                          )}
                        </div>
                        {(c.title || c.company) && (
                          <p className="text-xs text-customMidGray">
                            {[c.title, c.company].filter(Boolean).join(" at ")}
                          </p>
                        )}
                        {c.reason && (
                          <p className="text-xs text-orange-500 mt-1">{c.reason}</p>
                        )}
                        {c.connectionPath && (
                          <p className="text-[10px] text-customMidGray mt-1 flex items-center gap-1">
                            <FiLink2 className="w-3 h-3" />
                            {c.connectionPath}
                          </p>
                        )}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-orange-500 italic">No matching candidates found in your network.</p>
                )}
              </div>
            )}
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <FaLinkedin className="w-4 h-4 text-[#0A66C2]" />
                <span className="text-sm font-semibold text-blue-700">LinkedIn Network</span>
              </div>
              {!liNetworkLoaded && (
                <button
                  onClick={fetchLinkedinNetwork}
                  disabled={liNetworkLoading}
                  className="text-xs px-3 py-1.5 bg-[#0A66C2] text-white rounded-lg hover:bg-[#004182] transition disabled:opacity-50 flex items-center gap-1"
                >
                  {liNetworkLoading ? (
                    <>
                      <FiLoader className="w-3 h-3 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <FiGlobe className="w-3 h-3" />
                      Search My Network
                    </>
                  )}
                </button>
              )}
            </div>
            <p className="text-xs text-blue-600 mb-3">
              {liNetworkLoaded
                ? liNetworkResult?.summary || "Results from your LinkedIn network."
                : "Find matching candidates from your LinkedIn connections using AI."}
            </p>

            {liNetworkError && (
              <p className="text-xs text-red-500 mb-2">{liNetworkError}</p>
            )}

            {liNetworkLoaded && liNetworkResult && (
              <div className="space-y-2">
                {liNetworkResult.source === "connections" && liNetworkResult.candidates.length > 0 && (
                  <div className="space-y-2 mb-3">
                    <p className="text-xs font-medium text-blue-700">
                      Top matches from {liNetworkResult.totalConnections} connections:
                    </p>
                    {liNetworkResult.candidates.map((c, idx) => (
                      <a
                        key={idx}
                        href={c.profileUrl || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full text-left bg-white border border-blue-100 rounded-lg p-3 hover:border-blue-300 hover:shadow-sm transition"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <FiUser className="w-3.5 h-3.5 text-blue-500" />
                            <span className="text-sm font-medium text-customDarkGray">{c.name}</span>
                          </div>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: c.matchScore }).map((_, i) => (
                              <FiStar key={i} className="w-3 h-3 text-yellow-500 fill-yellow-400" />
                            ))}
                          </div>
                        </div>
                        {c.headline && (
                          <p className="text-xs text-customMidGray mb-1">{c.headline}</p>
                        )}
                        <p className="text-xs text-blue-600">{c.reason}</p>
                        {c.profileUrl && (
                          <div className="flex items-center gap-1 mt-1.5">
                            <FaLinkedin className="w-3 h-3 text-[#0A66C2]" />
                            <span className="text-xs text-blue-500">View Profile</span>
                          </div>
                        )}
                      </a>
                    ))}
                  </div>
                )}

                {liNetworkResult.source === "connections" && liNetworkResult.candidates.length === 0 && (
                  <p className="text-xs text-blue-500 italic mb-2">No strong matches found in your connections for this role.</p>
                )}

                {liNetworkResult.idealProfile && (
                  <div className="bg-white border border-blue-100 rounded-lg p-3 mb-2">
                    <p className="text-xs font-medium text-customDarkGray mb-1">Ideal candidate profile:</p>
                    <p className="text-xs text-customMidGray">{liNetworkResult.idealProfile}</p>
                  </div>
                )}

                {liNetworkResult.strategies && liNetworkResult.strategies.length > 0 && (
                  <div className="space-y-2 mb-2">
                    <p className="text-xs font-medium text-blue-700">AI-powered search strategies for your network:</p>
                    {liNetworkResult.strategies.map((s, idx) => (
                      <a
                        key={idx}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start gap-2 bg-white border border-blue-100 rounded-lg px-3 py-2.5 hover:bg-blue-50 hover:border-blue-300 transition"
                      >
                        <FaLinkedin className="w-4 h-4 text-[#0A66C2] flex-shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <span className="text-sm font-medium text-blue-700">{s.label}</span>
                          <p className="text-xs text-customMidGray mt-0.5">{s.description}</p>
                        </div>
                        <FiExternalLink className="w-3.5 h-3.5 text-blue-400 flex-shrink-0 mt-1" />
                      </a>
                    ))}
                  </div>
                )}

                {(liNetworkResult.networkSearchUrls || []).length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-blue-700">Quick searches in your network:</p>
                    {(liNetworkResult.networkSearchUrls || []).map((u, idx) => (
                      <a
                        key={idx}
                        href={u.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 bg-white border border-blue-100 rounded-lg px-3 py-2 hover:bg-blue-50 transition text-xs"
                      >
                        <FiSearch className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                        <span className="text-blue-700 flex-1">{u.label}</span>
                        <FiExternalLink className="w-3 h-3 text-blue-400 flex-shrink-0" />
                      </a>
                    ))}
                    <p className="text-[10px] text-blue-400 mt-1">These links search only your 1st-degree LinkedIn connections</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-customDarkGray mb-1.5">
              Upload CV / Resume
            </label>
            <div className="relative">
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
                id="refer-cv-upload"
              />
              <label
                htmlFor="refer-cv-upload"
                className={`flex items-center gap-3 px-4 py-3 border-2 border-dashed rounded-xl cursor-pointer transition ${
                  resumeFile
                    ? "border-emerald-300 bg-emerald-50"
                    : "border-gray-200 hover:border-customBlue hover:bg-blue-50"
                }`}
              >
                {uploading ? (
                  <div className="simple-spinner" style={{ width: 20, height: 20 }}><span></span></div>
                ) : resumeFile ? (
                  <FiFileText className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                ) : (
                  <FiUpload className="w-5 h-5 text-customMidGray flex-shrink-0" />
                )}
                <span className={`text-sm truncate ${resumeFile ? "text-emerald-700 font-medium" : "text-customMidGray"}`}>
                  {uploading ? "Uploading..." : resumeFile ? resumeFile.name : "Click to upload (PDF, DOC, DOCX - Max 10MB)"}
                </span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-customDarkGray mb-1.5">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter candidate's full name"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-customDarkGray placeholder:text-customMidGray focus:outline-none focus:border-customBlue focus:ring-1 focus:ring-customBlue"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-customDarkGray mb-1.5">
              Mobile Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="Enter candidate's mobile number"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-customDarkGray placeholder:text-customMidGray focus:outline-none focus:border-customBlue focus:ring-1 focus:ring-customBlue"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-customDarkGray mb-1.5">
              Email ID
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter candidate's email"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-customDarkGray placeholder:text-customMidGray focus:outline-none focus:border-customBlue focus:ring-1 focus:ring-customBlue"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-customDarkGray mb-1.5">
              LinkedIn Profile
            </label>
            <input
              type="url"
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              placeholder="https://linkedin.com/in/..."
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-customDarkGray placeholder:text-customMidGray focus:outline-none focus:border-customBlue focus:ring-1 focus:ring-customBlue"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-customDarkGray mb-1.5">
              Tell more about him/her
            </label>
            <textarea
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Share details about the candidate's experience, skills, why they're a good fit..."
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-customDarkGray placeholder:text-customMidGray focus:outline-none focus:border-customBlue focus:ring-1 focus:ring-customBlue resize-none"
            />
          </div>

          {error && (
            <p className="text-sm text-red-500 font-medium">{error}</p>
          )}
        </div>

        <div className="sticky bottom-0 bg-white px-5 py-4 border-t border-gray-100 rounded-b-2xl">
          <button
            onClick={handleSubmit}
            disabled={submitting || uploading}
            className="w-full py-3 bg-customBlue text-white font-semibold rounded-xl hover:bg-blue-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <div className="simple-spinner" style={{ width: 18, height: 18 }}><span></span></div>
                Submitting...
              </>
            ) : (
              <>
                <FiUserPlus className="w-5 h-5" />
                Refer Now
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
