"use client";
import React, { useEffect, useState, useRef } from "react";
import {
  FiPlus,
  FiSearch,
  FiX,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiUploadCloud,
  FiDownload,
  FiInfo,
  FiFile,
  FiBriefcase,
} from "react-icons/fi";

type JobItem = {
  _id: string;
  title: string;
  orgName: string;
  referralAmount: number;
  bonusAmount: number;
  currency: string;
  location: string;
  workType: string;
  jobType: string;
  positions: string;
  status: string;
  validTill: string | null;
  createdAt: string;
};

type FormData = {
  title: string;
  description: string;
  tags: string;
  positions: string;
  minExperience: string;
  maxExperience: string;
  qualification: string;
  skills: string;
  annualCtc: string;
  location: string;
  validTill: string;
  workType: string;
  jobType: string;
  referralAmount: string;
  bonusAmount: string;
  bonusCriteria: string;
  currency: string;
  coolingPeriod: string;
  restrictDomains: string;
  socialPublish: boolean;
  category: string;
};

const emptyForm: FormData = {
  title: "",
  description: "",
  tags: "",
  positions: "",
  minExperience: "",
  maxExperience: "",
  qualification: "",
  skills: "",
  annualCtc: "",
  location: "",
  validTill: "",
  workType: "",
  jobType: "",
  referralAmount: "",
  bonusAmount: "",
  bonusCriteria: "",
  currency: "INR",
  coolingPeriod: "",
  restrictDomains: "",
  socialPublish: true,
  category: "Job",
};

export default function AdminAddJobsPage() {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<"none" | "single" | "bulk">("none");
  const [form, setForm] = useState<FormData>({ ...emptyForm });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [bulkUploading, setBulkUploading] = useState(false);
  const [bulkError, setBulkError] = useState("");
  const [bulkSuccess, setBulkSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateForm = (key: keyof FormData, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setForm({ ...emptyForm });
    setError("");
    setSuccess("");
  };

  const fetchJobs = async (p = 1, q = "") => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(p) });
      if (q.length >= 2) params.set("search", q);
      const res = await fetch(`/api/admin/jobs?${params}`);
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs);
        setTotal(data.total);
        setPage(data.page);
        setTotalPages(data.totalPages);
      }
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleSearch = () => {
    fetchJobs(1, search);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.title.trim()) {
      setError("Job Title is required");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          minExperience: form.minExperience ? Number(form.minExperience) : undefined,
          maxExperience: form.maxExperience ? Number(form.maxExperience) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add job");
      } else {
        const addedTitle = form.title;
        resetForm();
        setSuccess(`Job "${addedTitle}" has been created successfully!`);
        await fetchJobs(1, search);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setSubmitting(false);
  };

  const handleBulkUpload = async () => {
    if (!bulkFile) return;
    setBulkError("");
    setBulkSuccess("");
    setBulkUploading(true);

    try {
      const fd = new FormData();
      fd.append("file", bulkFile);
      const res = await fetch("/api/admin/jobs/bulk-upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setBulkError(data.error || "Failed to upload");
      } else {
        setBulkSuccess(`Successfully imported ${data.imported} job(s)!`);
        setBulkFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        await fetchJobs(1, search);
      }
    } catch {
      setBulkError("Something went wrong during upload.");
    }
    setBulkUploading(false);
  };

  const handleDownloadTemplate = () => {
    const headers = [
      "S. No",
      "Registered Number",
      "Job Title",
      "Job Description",
      "Tags",
      "No. of Positions",
      "Experience From",
      "Experience To",
      "Qualification",
      "Skills",
      "Annual CTC",
      "Job Location",
      "Closure Date",
      "Work Type",
      "Requirement Type",
      "Referral Amount",
      "Bonus Amount",
      "Bonus Criteria",
      "Currency",
      "Referral Cooling Period (days)",
      "Restrict to Domains",
      "Can this job be published on social mediums?",
      "Category",
      "Number of referrals",
    ];
    const sampleRow = [
      1,
      "9876543210",
      "Senior React Developer",
      "We are looking for an experienced React developer...",
      "Technology",
      2,
      3,
      7,
      "B.Tech / M.Tech",
      "React, TypeScript, Node.js",
      "20-30 LPA",
      "Bangalore",
      "2026-06-30",
      "Remote",
      "Full Time",
      5000,
      1000,
      "If closed within 30 days",
      "INR",
      60,
      "",
      "yes",
      "Job",
      "",
    ];

    let csv = headers.map((h) => `"${h}"`).join(",") + "\n";
    csv += sampleRow.map((v) => `"${v}"`).join(",") + "\n";

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "JobAdditionTemplate.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputClass = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 bg-white";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add Jobs</h1>
          <p className="text-sm text-gray-500 mt-1">{total} total job listings on the platform</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (activeTab === "bulk") { setActiveTab("none"); setBulkError(""); setBulkSuccess(""); }
              else { setActiveTab("bulk"); resetForm(); }
            }}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition ${
              activeTab === "bulk"
                ? "bg-gray-200 text-gray-800"
                : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
            }`}
          >
            <FiUploadCloud className="w-4 h-4" />
            Bulk Upload
          </button>
          <button
            onClick={() => {
              if (activeTab === "single") { setActiveTab("none"); resetForm(); }
              else { setActiveTab("single"); setBulkError(""); setBulkSuccess(""); }
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition"
          >
            {activeTab === "single" ? <FiX className="w-4 h-4" /> : <FiPlus className="w-4 h-4" />}
            {activeTab === "single" ? "Cancel" : "Add Single Job"}
          </button>
        </div>
      </div>

      {activeTab === "bulk" && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <FiUploadCloud className="w-5 h-5" />
              Bulk Upload Jobs
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">Upload an Excel file (.xlsx) to add multiple jobs at once</p>
          </div>
          <div className="p-6 space-y-5">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
              <FiInfo className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-blue-700 leading-relaxed">
                <p className="font-semibold mb-1">How to use bulk upload:</p>
                <ol className="list-decimal ml-4 space-y-0.5">
                  <li>Download the template file below</li>
                  <li>Fill in your job details (Job Title is the only required column)</li>
                  <li>Upload the completed file and click Import</li>
                </ol>
                <p className="mt-2">Supported columns: Job Title, Job Description, Tags, No. of Positions, Experience From/To, Qualification, Skills, Annual CTC, Job Location, Closure Date, Work Type, Requirement Type, Referral Amount, Bonus Amount, Bonus Criteria, Currency, Cooling Period, Restrict to Domains, Social Publish, Category</p>
              </div>
            </div>

            <button
              onClick={handleDownloadTemplate}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition"
            >
              <FiDownload className="w-4 h-4" />
              Download Template (CSV)
            </button>

            <div className="border-t border-gray-100 pt-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">Upload Excel File</label>
              <div
                className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-gray-400 transition cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                  onChange={(e) => {
                    setBulkFile(e.target.files?.[0] || null);
                    setBulkError("");
                    setBulkSuccess("");
                  }}
                />
                {bulkFile ? (
                  <div className="flex items-center justify-center gap-3">
                    <FiFile className="w-8 h-8 text-emerald-500" />
                    <div className="text-left">
                      <p className="text-sm font-medium text-gray-900">{bulkFile.name}</p>
                      <p className="text-xs text-gray-500">{(bulkFile.size / 1024).toFixed(1)} KB</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setBulkFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="ml-2 p-1 text-gray-400 hover:text-red-500 transition"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div>
                    <FiUploadCloud className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Click to select or drag and drop your Excel file here</p>
                    <p className="text-xs text-gray-400 mt-1">Supports .xlsx, .xls, and .csv files</p>
                  </div>
                )}
              </div>
            </div>

            {bulkError && (
              <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm">
                <FiX className="w-4 h-4 flex-shrink-0" />
                {bulkError}
              </div>
            )}
            {bulkSuccess && (
              <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm">
                <FiCheck className="w-4 h-4 flex-shrink-0" />
                {bulkSuccess}
              </div>
            )}

            <button
              onClick={handleBulkUpload}
              disabled={!bulkFile || bulkUploading}
              className="px-6 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition disabled:opacity-50"
            >
              {bulkUploading ? "Importing..." : "Import Jobs"}
            </button>
          </div>
        </div>
      )}

      {activeTab === "single" && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <FiBriefcase className="w-5 h-5" />
              Create New Job Listing
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">Fields marked with * are mandatory</p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Basic Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Job Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => updateForm("title", e.target.value)}
                    className={inputClass}
                    placeholder="e.g. Senior React Developer"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Job Description
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) => updateForm("description", e.target.value)}
                    rows={5}
                    className={`${inputClass} resize-none`}
                    placeholder="Describe the role, responsibilities, and requirements..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tags / Department
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={form.tags}
                    onChange={(e) => updateForm("tags", e.target.value)}
                    className={inputClass}
                    placeholder="e.g. Technology, Finance"
                  />
                  <p className="text-xs text-gray-400 mt-1">Comma-separated</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => updateForm("category", e.target.value)}
                    className={inputClass}
                  >
                    <option value="Job">Job</option>
                    <option value="Internship">Internship</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Requirements</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    No. of Positions
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.positions}
                    onChange={(e) => updateForm("positions", e.target.value)}
                    className={inputClass}
                    placeholder="e.g. 2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Qualification
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={form.qualification}
                    onChange={(e) => updateForm("qualification", e.target.value)}
                    className={inputClass}
                    placeholder="e.g. B.Tech / M.Tech / CA"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Experience From (years)
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.minExperience}
                    onChange={(e) => updateForm("minExperience", e.target.value)}
                    className={inputClass}
                    placeholder="e.g. 2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Experience To (years)
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.maxExperience}
                    onChange={(e) => updateForm("maxExperience", e.target.value)}
                    className={inputClass}
                    placeholder="e.g. 7"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Skills
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={form.skills}
                    onChange={(e) => updateForm("skills", e.target.value)}
                    className={inputClass}
                    placeholder="e.g. React, TypeScript, Node.js, MongoDB"
                  />
                  <p className="text-xs text-gray-400 mt-1">Comma-separated list of required skills</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Annual CTC
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={form.annualCtc}
                    onChange={(e) => updateForm("annualCtc", e.target.value)}
                    className={inputClass}
                    placeholder="e.g. 15-25 LPA"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Location & Work Mode</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Job Location
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => updateForm("location", e.target.value)}
                    className={inputClass}
                    placeholder="e.g. Bangalore, India"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Closure Date
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    type="date"
                    value={form.validTill}
                    onChange={(e) => updateForm("validTill", e.target.value)}
                    className={inputClass}
                  />
                  <p className="text-xs text-gray-400 mt-1">Last date to accept referrals</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Work Type
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <select
                    value={form.workType}
                    onChange={(e) => updateForm("workType", e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select...</option>
                    <option value="Onsite">Onsite</option>
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Requirement Type
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <select
                    value={form.jobType}
                    onChange={(e) => updateForm("jobType", e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select...</option>
                    <option value="Full Time">Full Time</option>
                    <option value="Part Time">Part Time</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Referral & Compensation</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Referral Amount
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.referralAmount}
                    onChange={(e) => updateForm("referralAmount", e.target.value)}
                    className={inputClass}
                    placeholder="e.g. 5000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bonus Amount
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.bonusAmount}
                    onChange={(e) => updateForm("bonusAmount", e.target.value)}
                    className={inputClass}
                    placeholder="e.g. 1000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Currency
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <select
                    value={form.currency}
                    onChange={(e) => updateForm("currency", e.target.value)}
                    className={inputClass}
                  >
                    <option value="INR">INR (Indian Rupee)</option>
                    <option value="USD">USD (US Dollar)</option>
                    <option value="EUR">EUR (Euro)</option>
                    <option value="GBP">GBP (British Pound)</option>
                  </select>
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bonus Criteria
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={form.bonusCriteria}
                    onChange={(e) => updateForm("bonusCriteria", e.target.value)}
                    className={inputClass}
                    placeholder="e.g. If position is closed within 30 days"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Additional Settings</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Referral Cooling Period (days)
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.coolingPeriod}
                    onChange={(e) => updateForm("coolingPeriod", e.target.value)}
                    className={inputClass}
                    placeholder="e.g. 60"
                  />
                  <p className="text-xs text-gray-400 mt-1">Minimum days before same candidate can be re-referred</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Restrict to Domains
                    <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={form.restrictDomains}
                    onChange={(e) => updateForm("restrictDomains", e.target.value)}
                    className={inputClass}
                    placeholder="e.g. IT, BFSI, Healthcare"
                  />
                </div>
                <div className="flex items-start pt-2">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={form.socialPublish}
                        onChange={(e) => updateForm("socialPublish", e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 bg-gray-200 rounded-full peer-checked:bg-blue-500 transition" />
                      <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow peer-checked:translate-x-5 transition" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition">
                        Publish on Social Media
                      </p>
                      <p className="text-xs text-gray-400">Allow this job to be shared on social platforms</p>
                    </div>
                  </label>
                </div>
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
                className="px-6 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition disabled:opacity-50"
              >
                {submitting ? "Creating..." : "Create Job Listing"}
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
              placeholder="Search jobs by title, tags, or skills..."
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
                    <th className="px-5 py-3 text-left font-medium">Title</th>
                    <th className="px-5 py-3 text-left font-medium">Location</th>
                    <th className="px-5 py-3 text-left font-medium">Work Type</th>
                    <th className="px-5 py-3 text-left font-medium">Referral</th>
                    <th className="px-5 py-3 text-left font-medium">Status</th>
                    <th className="px-5 py-3 text-left font-medium">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {jobs.map((j) => (
                    <tr key={j._id} className="hover:bg-gray-50 transition">
                      <td className="px-5 py-3">
                        <div>
                          <p className="font-medium text-gray-900">{j.title}</p>
                          {j.orgName && (
                            <p className="text-xs text-gray-500">{j.orgName}</p>
                          )}
                          {j.positions && (
                            <p className="text-xs text-gray-400">{j.positions} position(s)</p>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-600 text-xs">{j.location || "-"}</td>
                      <td className="px-5 py-3">
                        <div className="flex flex-col gap-0.5">
                          {j.workType && (
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full w-fit">{j.workType}</span>
                          )}
                          {j.jobType && (
                            <span className="text-xs text-gray-400">{j.jobType}</span>
                          )}
                          {!j.workType && !j.jobType && <span className="text-gray-400">-</span>}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div>
                          {j.referralAmount > 0 ? (
                            <p className="text-sm font-semibold text-emerald-600">
                              {j.currency === "USD" ? "$" : j.currency === "EUR" ? "\u20AC" : j.currency === "GBP" ? "\u00A3" : "\u20B9"}{j.referralAmount.toLocaleString()}
                            </p>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                          {j.bonusAmount > 0 && (
                            <p className="text-xs text-gray-400">+{j.currency === "USD" ? "$" : "\u20B9"}{j.bonusAmount.toLocaleString()} bonus</p>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          j.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-gray-100 text-gray-500"
                        }`}>
                          {j.status === "active" ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-500 text-xs">
                        {j.createdAt ? new Date(j.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        }) : "-"}
                      </td>
                    </tr>
                  ))}
                  {jobs.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-gray-400 italic">
                        No jobs found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between">
                <p className="text-xs text-gray-500">
                  Page {page} of {totalPages} ({total} jobs)
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => fetchJobs(page - 1, search)}
                    disabled={page <= 1}
                    className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition"
                  >
                    <FiChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => fetchJobs(page + 1, search)}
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
