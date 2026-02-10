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
  FiMapPin,
  FiBriefcase,
  FiClock,
  FiAward,
  FiArrowLeft,
  FiFileText,
  FiBookOpen,
  FiTool,
  FiZap,
  FiExternalLink,
  FiUser,
  FiStar,
  FiLoader,
  FiGlobe,
  FiLink2,
} from "react-icons/fi";
import { FaLinkedin } from "react-icons/fa";

type JobSummary = {
  _id: string;
  title: string;
  description: string;
  referralAmount: number;
  bonusAmount: number;
  tags: string[];
  currency: string;
  orgName: string;
  orgLogo: string;
  orgLocation: string;
  location: string;
  workType: string;
  jobType: string;
  minExperience: number | null;
  maxExperience: number | null;
  skills: string[];
};

type JobDetail = JobSummary & {
  validTill: string | null;
  specialPromotion: string;
  positions: string;
  jobDescription: string;
  qualification: string;
  referralCount: number;
};

export default function ExplorePage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<JobSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJob, setSelectedJob] = useState<JobDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [referModal, setReferModal] = useState<JobSummary | null>(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [interestLoading, setInterestLoading] = useState<string | null>(null);

  const fetchJobs = useCallback(async (q = "") => {
    try {
      const base =
        q.length >= 3
          ? `/api/explore?q=${encodeURIComponent(q)}`
          : "/api/explore";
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
    if (user) fetchJobs();
  }, [user, fetchJobs]);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    if (value.length >= 3 || value.length === 0) {
      setLoading(true);
      fetchJobs(value);
    }
  };

  const openJobDetail = async (jobId: string) => {
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/explore?id=${jobId}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok) {
        setSelectedJob(data.job);
      }
    } catch {
    } finally {
      setDetailLoading(false);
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
      setSuccessMsg(
        res.ok
          ? data.message || "Your interest has been recorded!"
          : data.error || "Something went wrong"
      );
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch {
      setSuccessMsg("Something went wrong");
      setTimeout(() => setSuccessMsg(""), 4000);
    }
    setInterestLoading(null);
  };

  const handleReferralCreated = () => {
    setReferModal(null);
    setSuccessMsg("Referral submitted successfully!");
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  const formatCurrency = (amount: number, currency: string) => {
    if (currency === "INR") return `₹${amount.toLocaleString("en-IN")}`;
    return `${currency} ${amount.toLocaleString()}`;
  };

  if (!user) return null;

  if (selectedJob) {
    return (
      <JobDetailView
        job={selectedJob}
        user={user}
        onBack={() => setSelectedJob(null)}
        onRefer={() => setReferModal(selectedJob)}
        onInterested={() => handleInterested(selectedJob._id)}
        interestLoading={interestLoading === selectedJob._id}
        successMsg={successMsg}
        formatCurrency={formatCurrency}
      />
    );
  }

  return (
    <div className="max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-semibold text-customDarkGray">
          Explore Opportunities
        </h1>
        <div className="relative w-full sm:w-80">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-customMidGray" />
          <input
            type="text"
            placeholder="Search jobs, skills, companies... (min 3 chars)"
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
          <div className="simple-spinner">
            <span></span>
          </div>
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 sm:p-12 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
            <FiSearch className="w-8 h-8 text-customBlue" />
          </div>
          <p className="text-lg font-medium text-customDarkGray mb-2">
            {searchQuery.length >= 3
              ? "No matching opportunities"
              : "No opportunities available"}
          </p>
          <p className="text-customMidGray">
            {searchQuery.length >= 3
              ? "Try different search terms."
              : "Check back soon for new opportunities!"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group flex flex-col"
            >
              <div className="p-4 sm:p-5 flex-1 flex flex-col">
                <div className="flex items-start gap-3 mb-3">
                  {job.orgLogo ? (
                    <img
                      src={job.orgLogo}
                      alt={job.orgName}
                      className="w-11 h-11 rounded-xl object-contain border border-gray-100 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-customBlue bg-opacity-10 flex items-center justify-center text-customBlue font-bold text-base flex-shrink-0">
                      {job.orgName?.charAt(0) || "?"}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3
                      className="text-base font-semibold text-customDarkGray truncate cursor-pointer hover:text-customBlue transition"
                      onClick={() => openJobDetail(job._id)}
                    >
                      {job.title}
                    </h3>
                    <p className="text-sm text-customMidGray truncate">
                      {job.orgName}
                    </p>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-xl px-3 py-2.5 mb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-600 font-medium">
                      Referral Fee
                    </span>
                    {job.bonusAmount > 0 && (
                      <span className="text-xs text-amber-600 font-medium bg-amber-50 px-2 py-0.5 rounded-full">
                        +{formatCurrency(job.bonusAmount, job.currency)} bonus
                      </span>
                    )}
                  </div>
                  <p className="text-xl font-bold text-emerald-700 mt-0.5">
                    {formatCurrency(job.referralAmount, job.currency)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-3">
                  {job.location && (
                    <span className="inline-flex items-center gap-1 text-xs text-customMidGray bg-gray-100 px-2 py-1 rounded-full">
                      <FiMapPin className="w-3 h-3" />
                      {job.location}
                    </span>
                  )}
                  {job.workType && (
                    <span className="inline-flex items-center gap-1 text-xs text-customMidGray bg-gray-100 px-2 py-1 rounded-full">
                      <FiBriefcase className="w-3 h-3" />
                      {job.workType}
                    </span>
                  )}
                  {job.minExperience !== null && (
                    <span className="inline-flex items-center gap-1 text-xs text-customMidGray bg-gray-100 px-2 py-1 rounded-full">
                      <FiClock className="w-3 h-3" />
                      {job.minExperience}-{job.maxExperience} yrs
                    </span>
                  )}
                </div>

                {job.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {job.skills.slice(0, 4).map((skill, i) => (
                      <span
                        key={i}
                        className="text-xs text-customBlue bg-blue-50 px-2 py-0.5 rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                    {job.skills.length > 4 && (
                      <span className="text-xs text-customMidGray px-1">
                        +{job.skills.length - 4}
                      </span>
                    )}
                  </div>
                )}

                <button
                  onClick={() => openJobDetail(job._id)}
                  className="text-sm text-customBlue hover:underline mt-auto pt-1 text-left"
                >
                  View Details →
                </button>
              </div>

              <div className="border-t border-gray-100 px-4 sm:px-5 py-3 flex gap-2">
                <button
                  onClick={() => setReferModal(job)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-customBlue text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition"
                >
                  <FiUserPlus className="w-4 h-4" />
                  Refer Candidate
                </button>
                <button
                  onClick={() => handleInterested(job._id)}
                  disabled={interestLoading === job._id}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 bg-purple-50 text-purple-600 text-sm font-medium rounded-lg hover:bg-purple-100 transition disabled:opacity-50"
                >
                  <FiHeart className="w-4 h-4" />
                  <span className="hidden sm:inline">I'm Interested</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {detailLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-30 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-8 shadow-xl">
            <div className="simple-spinner">
              <span></span>
            </div>
          </div>
        </div>
      )}

      {referModal && (
        <ReferCandidateModal
          product={referModal}
          onClose={() => setReferModal(null)}
          onSuccess={handleReferralCreated}
        />
      )}
    </div>
  );
}

function JobDetailView({
  job,
  user,
  onBack,
  onRefer,
  onInterested,
  interestLoading,
  successMsg,
  formatCurrency,
}: {
  job: JobDetail;
  user: any;
  onBack: () => void;
  onRefer: () => void;
  onInterested: () => void;
  interestLoading: boolean;
  successMsg: string;
  formatCurrency: (amount: number, currency: string) => string;
}) {
  return (
    <div className="max-w-4xl">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-customMidGray hover:text-customDarkGray mb-4 transition"
      >
        <FiArrowLeft className="w-4 h-4" />
        Back to Explore
      </button>

      {successMsg && (
        <div className="mb-4 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-700 text-sm font-medium animate-fadeIn">
          <FiCheck className="w-4 h-4 flex-shrink-0" />
          {successMsg}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-gray-100">
          <div className="flex items-start gap-4">
            {job.orgLogo ? (
              <img
                src={job.orgLogo}
                alt={job.orgName}
                className="w-14 h-14 rounded-xl object-contain border border-gray-100 flex-shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-customBlue bg-opacity-10 flex items-center justify-center text-customBlue font-bold text-xl flex-shrink-0">
                {job.orgName?.charAt(0) || "?"}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-customDarkGray">
                {job.title}
              </h1>
              <p className="text-base text-customMidGray mt-1">{job.orgName}</p>
              {(job.location || job.orgLocation) && (
                <p className="text-sm text-customMidGray mt-1 flex items-center gap-1">
                  <FiMapPin className="w-3.5 h-3.5" />
                  {job.location || job.orgLocation}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <div className="flex-1 bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-xl px-4 py-3">
              <span className="text-xs text-emerald-600 font-medium">
                Referral Fee
              </span>
              <p className="text-2xl font-bold text-emerald-700 mt-0.5">
                {formatCurrency(job.referralAmount, job.currency)}
              </p>
              {job.bonusAmount > 0 && (
                <p className="text-xs text-amber-600 font-medium mt-1">
                  +{formatCurrency(job.bonusAmount, job.currency)} bonus
                </p>
              )}
            </div>
            <div className="flex gap-2 sm:flex-col">
              <button
                onClick={onRefer}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-customBlue text-white font-medium rounded-xl hover:bg-blue-600 transition"
              >
                <FiUserPlus className="w-4 h-4" />
                Refer Candidate
              </button>
              <button
                onClick={onInterested}
                disabled={interestLoading}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-purple-50 text-purple-600 font-medium rounded-xl hover:bg-purple-100 transition disabled:opacity-50"
              >
                <FiHeart className="w-4 h-4" />
                I'm Interested
              </button>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {job.workType && (
              <InfoCard
                icon={<FiBriefcase className="w-4 h-4" />}
                label="Work Type"
                value={job.workType}
              />
            )}
            {job.jobType && (
              <InfoCard
                icon={<FiClock className="w-4 h-4" />}
                label="Job Type"
                value={job.jobType}
              />
            )}
            {job.minExperience !== null && (
              <InfoCard
                icon={<FiAward className="w-4 h-4" />}
                label="Experience"
                value={`${job.minExperience}-${job.maxExperience} years`}
              />
            )}
            {job.qualification && (
              <InfoCard
                icon={<FiBookOpen className="w-4 h-4" />}
                label="Qualification"
                value={job.qualification}
              />
            )}
            {job.positions && (
              <InfoCard
                icon={<FiUserPlus className="w-4 h-4" />}
                label="Positions"
                value={job.positions}
              />
            )}
            {job.location && (
              <InfoCard
                icon={<FiMapPin className="w-4 h-4" />}
                label="Location"
                value={job.location}
              />
            )}
          </div>

          {job.skills.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-customDarkGray mb-2 flex items-center gap-1.5">
                <FiTool className="w-4 h-4" />
                Skills Required
              </h3>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill, i) => (
                  <span
                    key={i}
                    className="text-sm text-customBlue bg-blue-50 px-3 py-1.5 rounded-full font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {job.jobDescription && (
            <div>
              <h3 className="text-sm font-semibold text-customDarkGray mb-2">
                Job Description
              </h3>
              <p className="text-sm text-customMidGray leading-relaxed whitespace-pre-wrap">
                {job.jobDescription}
              </p>
            </div>
          )}

          {job.description && job.description !== job.jobDescription && (
            <div>
              <h3 className="text-sm font-semibold text-customDarkGray mb-2">
                About this Role
              </h3>
              <p className="text-sm text-customMidGray leading-relaxed">
                {job.description}
              </p>
            </div>
          )}

          {job.specialPromotion && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
              <h3 className="text-sm font-semibold text-amber-700 mb-1">
                Special Promotion
              </h3>
              <p className="text-sm text-amber-600">{job.specialPromotion}</p>
            </div>
          )}

          {job.tags.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-customDarkGray mb-2">
                Tags
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {job.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="text-xs text-customMidGray bg-gray-100 px-2.5 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {job.validTill && (
            <p className="text-xs text-customMidGray">
              Valid till:{" "}
              {new Date(job.validTill).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-gray-50 rounded-xl px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-customMidGray mb-1">
        {icon}
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="text-sm font-semibold text-customDarkGray">{value}</p>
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
  onClose,
  onSuccess,
}: {
  product: JobSummary;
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
    if (!name.trim()) {
      setError("Full Name is required");
      return;
    }
    if (!mobile.trim() || mobile.trim().length < 10) {
      setError("Valid Mobile Number is required");
      return;
    }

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
              {product.title}
              {product.orgName ? ` at ${product.orgName}` : ""}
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
                id="explore-cv-upload"
              />
              <label
                htmlFor="explore-cv-upload"
                className={`flex items-center gap-3 px-4 py-3 border-2 border-dashed rounded-xl cursor-pointer transition ${
                  resumeFile
                    ? "border-emerald-300 bg-emerald-50"
                    : "border-gray-200 hover:border-customBlue hover:bg-blue-50"
                }`}
              >
                {uploading ? (
                  <div
                    className="simple-spinner"
                    style={{ width: 20, height: 20 }}
                  >
                    <span></span>
                  </div>
                ) : resumeFile ? (
                  <FiFileText className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                ) : (
                  <FiUpload className="w-5 h-5 text-customMidGray flex-shrink-0" />
                )}
                <span
                  className={`text-sm truncate ${resumeFile ? "text-emerald-700 font-medium" : "text-customMidGray"}`}
                >
                  {uploading
                    ? "Uploading..."
                    : resumeFile
                      ? resumeFile.name
                      : "Click to upload (PDF, DOC, DOCX - Max 10MB)"}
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
                <div
                  className="simple-spinner"
                  style={{ width: 18, height: 18 }}
                >
                  <span></span>
                </div>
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
