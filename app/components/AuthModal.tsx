"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { IoClose } from "react-icons/io5";

type AuthModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

type Step = "choice" | "login" | "login-otp" | "register" | "role-select" | "success";

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const router = useRouter();
  const { login, verifyOtp, register, updateRoles } = useAuth();

  const [step, setStep] = useState<Step>("choice");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [identifier, setIdentifier] = useState("");
  const [loginUserId, setLoginUserId] = useState("");
  const [emailHint, setEmailHint] = useState<string | null>(null);
  const [otp, setOtp] = useState("");

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regMobile, setRegMobile] = useState("");
  const [newUserId, setNewUserId] = useState("");

  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);

  const reset = () => {
    setStep("choice");
    setError("");
    setLoading(false);
    setIdentifier("");
    setLoginUserId("");
    setEmailHint(null);
    setOtp("");
    setRegName("");
    setRegEmail("");
    setRegMobile("");
    setNewUserId("");
    setSelectedRoles([]);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleLogin = async () => {
    if (!identifier.trim()) {
      setError("Please enter your email or mobile number");
      return;
    }
    setError("");
    setLoading(true);
    const result = await login(identifier.trim());
    setLoading(false);
    if ("error" in result) {
      setError(result.error);
    } else {
      setLoginUserId(result.userId);
      setEmailHint(result.emailHint);
      setStep("login-otp");
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim() || otp.length !== 4) {
      setError("Please enter a valid 4-digit OTP");
      return;
    }
    setError("");
    setLoading(true);
    const result = await verifyOtp(loginUserId, otp.trim());
    setLoading(false);
    if ("error" in result) {
      setError(result.error);
    } else {
      handleClose();
      router.push("/dashboard");
    }
  };

  const handleRegister = async () => {
    if (!regName.trim() || !regEmail.trim() || !regMobile.trim()) {
      setError("All fields are required");
      return;
    }
    setError("");
    setLoading(true);
    const result = await register(regName.trim(), regEmail.trim(), regMobile.trim());
    setLoading(false);
    if ("error" in result) {
      setError(result.error);
    } else {
      setNewUserId(result.user._id);
      setStep("role-select");
    }
  };

  const toggleRole = (role: string) => {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handleRoleSubmit = async () => {
    if (selectedRoles.length === 0) {
      setError("Please select at least one role");
      return;
    }
    setError("");
    setLoading(true);
    const result = await updateRoles(newUserId, selectedRoles);
    setLoading(false);
    if ("error" in result) {
      setError(result.error);
    } else {
      setStep("success");
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      onClick={handleClose}
    >
      <div
        className="relative bg-white rounded-2xl shadow-xl w-[90%] max-w-[420px] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <IoClose className="w-6 h-6" />
        </button>

        {step === "choice" && (
          <div className="flex flex-col items-center gap-4 pt-4">
            <h2 className="text-2xl font-semibold text-customDarkGray">
              Welcome to Refur
            </h2>
            <p className="text-customMidGray text-sm text-center">
              Login to your account or create a new one
            </p>
            <button
              onClick={() => setStep("login")}
              className="w-full py-3 bg-customBlue text-white rounded-xl font-medium hover:bg-blue-600 transition"
            >
              Login
            </button>
            <button
              onClick={() => setStep("register")}
              className="w-full py-3 border-2 border-customBlue text-customBlue rounded-xl font-medium hover:bg-blue-50 transition"
            >
              Register
            </button>
          </div>
        )}

        {step === "login" && (
          <div className="flex flex-col gap-4 pt-4">
            <h2 className="text-2xl font-semibold text-customDarkGray">Login</h2>
            <p className="text-customMidGray text-sm">
              Enter your email or mobile number to receive an OTP
            </p>
            <input
              type="text"
              placeholder="Email or Mobile Number"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-customDarkGray focus:outline-none focus:border-customBlue"
            />
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full py-3 bg-customBlue text-white rounded-xl font-medium hover:bg-blue-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
            <button
              onClick={() => { setStep("choice"); setError(""); }}
              className="text-customMidGray text-sm hover:underline"
            >
              Back
            </button>
          </div>
        )}

        {step === "login-otp" && (
          <div className="flex flex-col gap-4 pt-4">
            <h2 className="text-2xl font-semibold text-customDarkGray">
              Verify OTP
            </h2>
            <p className="text-customMidGray text-sm">
              {emailHint
                ? `An OTP has been sent to ${emailHint}`
                : "An OTP has been sent to your email"}
            </p>
            <input
              type="text"
              placeholder="Enter 4-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))}
              onKeyDown={(e) => e.key === "Enter" && handleVerifyOtp()}
              maxLength={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-customDarkGray text-center text-2xl tracking-widest focus:outline-none focus:border-customBlue"
            />
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button
              onClick={handleVerifyOtp}
              disabled={loading}
              className="w-full py-3 bg-customBlue text-white rounded-xl font-medium hover:bg-blue-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? "Verifying..." : "Verify & Login"}
            </button>
            <button
              onClick={() => { setStep("login"); setError(""); setOtp(""); }}
              className="text-customMidGray text-sm hover:underline"
            >
              Back
            </button>
          </div>
        )}

        {step === "register" && (
          <div className="flex flex-col gap-4 pt-4">
            <h2 className="text-2xl font-semibold text-customDarkGray">
              Create Account
            </h2>
            <input
              type="text"
              placeholder="Full Name"
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-customDarkGray focus:outline-none focus:border-customBlue"
            />
            <input
              type="email"
              placeholder="Email Address"
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-customDarkGray focus:outline-none focus:border-customBlue"
            />
            <input
              type="tel"
              placeholder="Mobile Number"
              value={regMobile}
              onChange={(e) => setRegMobile(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleRegister()}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-customDarkGray focus:outline-none focus:border-customBlue"
            />
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button
              onClick={handleRegister}
              disabled={loading}
              className="w-full py-3 bg-customBlue text-white rounded-xl font-medium hover:bg-blue-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? "Creating Account..." : "Register"}
            </button>
            <button
              onClick={() => { setStep("choice"); setError(""); }}
              className="text-customMidGray text-sm hover:underline"
            >
              Back
            </button>
          </div>
        )}

        {step === "role-select" && (
          <div className="flex flex-col gap-4 pt-4">
            <h2 className="text-2xl font-semibold text-customDarkGray">
              Choose Your Role
            </h2>
            <p className="text-customMidGray text-sm">
              How would you like to use Refur? You can select both.
            </p>
            <button
              onClick={() => toggleRole("REFERRER")}
              className={`w-full py-4 px-4 rounded-xl border-2 text-left transition ${
                selectedRoles.includes("REFERRER")
                  ? "border-customBlue bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedRoles.includes("REFERRER")
                      ? "border-customBlue bg-customBlue"
                      : "border-gray-300"
                  }`}
                >
                  {selectedRoles.includes("REFERRER") && (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-customDarkGray">Referrer</p>
                  <p className="text-xs text-customMidGray">
                    Refer candidates and earn rewards
                  </p>
                </div>
              </div>
            </button>
            <button
              onClick={() => toggleRole("SPONSOR")}
              className={`w-full py-4 px-4 rounded-xl border-2 text-left transition ${
                selectedRoles.includes("SPONSOR")
                  ? "border-customBlue bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedRoles.includes("SPONSOR")
                      ? "border-customBlue bg-customBlue"
                      : "border-gray-300"
                  }`}
                >
                  {selectedRoles.includes("SPONSOR") && (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-customDarkGray">Job Sponsor</p>
                  <p className="text-xs text-customMidGray">
                    Post jobs and find the best candidates
                  </p>
                </div>
              </div>
            </button>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button
              onClick={handleRoleSubmit}
              disabled={loading}
              className="w-full py-3 bg-customBlue text-white rounded-xl font-medium hover:bg-blue-600 transition disabled:opacity-50"
            >
              {loading ? "Saving..." : "Continue"}
            </button>
          </div>
        )}

        {step === "success" && (
          <div className="flex flex-col items-center gap-4 pt-4 pb-2">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-customDarkGray">
              Registration Complete!
            </h2>
            <p className="text-customMidGray text-sm text-center">
              Your account has been created. You can now login with your email or mobile number.
            </p>
            <button
              onClick={() => { setStep("login"); setError(""); }}
              className="w-full py-3 bg-customBlue text-white rounded-xl font-medium hover:bg-blue-600 transition"
            >
              Login Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthModal;
