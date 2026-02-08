"use client";
import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { FiUser, FiLinkedin, FiUpload, FiFileText, FiEdit2, FiCheck, FiX } from "react-icons/fi";

export default function MyProfilePage() {
  const { user, refreshUser } = useAuth();

  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState("");
  const [nameSaving, setNameSaving] = useState(false);
  const [nameError, setNameError] = useState("");

  const [editingLinkedin, setEditingLinkedin] = useState(false);
  const [linkedinValue, setLinkedinValue] = useState("");
  const [linkedinSaving, setLinkedinSaving] = useState(false);
  const [linkedinError, setLinkedinError] = useState("");

  const [uploadingCv, setUploadingCv] = useState(false);
  const [cvError, setCvError] = useState("");
  const cvInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setNameValue(user.name);
      setLinkedinValue(user.linkedinProfile || "");
    }
  }, [user]);

  if (!user) return null;

  const handleSaveName = async () => {
    if (!nameValue.trim()) {
      setNameError("Name cannot be empty");
      return;
    }
    setNameSaving(true);
    setNameError("");
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nameValue.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNameError(data.error || "Failed to update");
        setNameSaving(false);
        return;
      }
      await refreshUser();
      setEditingName(false);
    } catch {
      setNameError("Something went wrong");
    }
    setNameSaving(false);
  };

  const handleSaveLinkedin = async () => {
    setLinkedinSaving(true);
    setLinkedinError("");
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ linkedinProfile: linkedinValue.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLinkedinError(data.error || "Failed to update");
        setLinkedinSaving(false);
        return;
      }
      await refreshUser();
      setEditingLinkedin(false);
    } catch {
      setLinkedinError("Something went wrong");
    }
    setLinkedinSaving(false);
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

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl sm:text-3xl font-semibold text-customDarkGray mb-8">
        My Profile
      </h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100">
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2 text-customMidGray">
              <FiUser className="w-4 h-4" />
              <span className="text-sm font-medium">Name</span>
            </div>
            {!editingName && (
              <button
                onClick={() => { setEditingName(true); setNameValue(user.name); setNameError(""); }}
                className="text-customBlue hover:text-blue-600 p-1"
              >
                <FiEdit2 className="w-4 h-4" />
              </button>
            )}
          </div>
          {editingName ? (
            <div className="mt-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={nameValue}
                  onChange={(e) => setNameValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-customDarkGray focus:outline-none focus:border-customBlue"
                  autoFocus
                />
                <button
                  onClick={handleSaveName}
                  disabled={nameSaving}
                  className="p-2 bg-customBlue text-white rounded-xl hover:bg-blue-600 transition disabled:opacity-50"
                >
                  <FiCheck className="w-4 h-4" />
                </button>
                <button
                  onClick={() => { setEditingName(false); setNameError(""); }}
                  className="p-2 bg-gray-100 text-customMidGray rounded-xl hover:bg-gray-200 transition"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>
              {nameError && <p className="text-xs text-red-500 mt-1">{nameError}</p>}
            </div>
          ) : (
            <p className="text-base text-customDarkGray font-medium mt-1">{user.name}</p>
          )}
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2 text-customMidGray">
              <FiLinkedin className="w-4 h-4" />
              <span className="text-sm font-medium">LinkedIn Profile</span>
            </div>
            {!editingLinkedin && (
              <button
                onClick={() => { setEditingLinkedin(true); setLinkedinValue(user.linkedinProfile || ""); setLinkedinError(""); }}
                className="text-customBlue hover:text-blue-600 p-1"
              >
                <FiEdit2 className="w-4 h-4" />
              </button>
            )}
          </div>
          {editingLinkedin ? (
            <div className="mt-2">
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={linkedinValue}
                  onChange={(e) => setLinkedinValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveLinkedin()}
                  placeholder="https://linkedin.com/in/your-profile"
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-customDarkGray focus:outline-none focus:border-customBlue"
                  autoFocus
                />
                <button
                  onClick={handleSaveLinkedin}
                  disabled={linkedinSaving}
                  className="p-2 bg-customBlue text-white rounded-xl hover:bg-blue-600 transition disabled:opacity-50"
                >
                  <FiCheck className="w-4 h-4" />
                </button>
                <button
                  onClick={() => { setEditingLinkedin(false); setLinkedinError(""); }}
                  className="p-2 bg-gray-100 text-customMidGray rounded-xl hover:bg-gray-200 transition"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>
              {linkedinError && <p className="text-xs text-red-500 mt-1">{linkedinError}</p>}
            </div>
          ) : (
            <div className="mt-1">
              {user.linkedinProfile ? (
                <a
                  href={user.linkedinProfile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-customBlue hover:underline text-base"
                >
                  {user.linkedinProfile}
                </a>
              ) : (
                <p className="text-customMidGray text-sm">Not added yet</p>
              )}
            </div>
          )}
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2 text-customMidGray">
              <FiFileText className="w-4 h-4" />
              <span className="text-sm font-medium">CV / Resume</span>
            </div>
            <button
              onClick={() => cvInputRef.current?.click()}
              disabled={uploadingCv}
              className="text-customBlue hover:text-blue-600 p-1"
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
          <div className="mt-1">
            {user.resumeName ? (
              <div className="flex items-center gap-2">
                <FiFileText className="w-4 h-4 text-green-600" />
                <span className="text-base text-customDarkGray">{user.resumeName}</span>
              </div>
            ) : (
              <p className="text-customMidGray text-sm">No file uploaded</p>
            )}
          </div>
          {cvError && <p className="text-xs text-red-500 mt-1">{cvError}</p>}
        </div>
      </div>
    </div>
  );
}
