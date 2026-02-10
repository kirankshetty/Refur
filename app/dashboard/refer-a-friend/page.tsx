"use client";
import React, { useEffect, useState } from "react";
import {
  FiGift,
  FiPlus,
  FiCheck,
  FiX,
  FiUser,
  FiMail,
  FiPhone,
  FiClock,
  FiAward,
} from "react-icons/fi";

type FriendReferral = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  coinsAwarded: number;
  createdAt: string;
};

export default function ReferAFriendPage() {
  const [referrals, setReferrals] = useState<FriendReferral[]>([]);
  const [totalCoins, setTotalCoins] = useState(0);
  const [walletBalance, setWalletBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchReferrals = async () => {
    try {
      const res = await fetch("/api/refer-friend");
      if (res.ok) {
        const data = await res.json();
        setReferrals(data.referrals);
        setTotalCoins(data.totalCoinsFromReferrals);
        setWalletBalance(data.walletBalance);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReferrals();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/refer-friend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), phone: phone.trim() }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to send referral");
        setSubmitting(false);
        return;
      }

      setSuccess(`${name.trim()} referred successfully! You earned 10 coins.`);
      setName("");
      setEmail("");
      setPhone("");
      await fetchReferrals();
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="simple-spinner"><span></span></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-customBlue to-indigo-600 rounded-2xl p-6 text-white">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FiGift className="w-6 h-6" />
              Refer a Friend
            </h1>
            <p className="text-blue-100 mt-1">
              Invite your friends to Refur and earn 10 coins for each referral!
            </p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl px-5 py-3 text-center">
            <p className="text-3xl font-bold">{walletBalance}</p>
            <p className="text-xs text-blue-100 mt-0.5">Coins Balance</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <FiUser className="w-5 h-5 text-customBlue" />
            </div>
            <div>
              <p className="text-2xl font-bold text-customDarkGray">{referrals.length}</p>
              <p className="text-xs text-customMidGray">Friends Referred</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <FiAward className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-customDarkGray">{totalCoins}</p>
              <p className="text-xs text-customMidGray">Coins Earned</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <FiGift className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-customDarkGray">10</p>
              <p className="text-xs text-customMidGray">Coins Per Referral</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-customDarkGray flex items-center gap-2">
            <FiPlus className="w-5 h-5 text-customBlue" />
            Refer a New Friend
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-customDarkGray mb-1">
                Friend&apos;s Name *
              </label>
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-customMidGray" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter friend's name"
                  required
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm text-customDarkGray focus:outline-none focus:border-customBlue focus:ring-1 focus:ring-customBlue"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-customDarkGray mb-1">
                Friend&apos;s Email *
              </label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-customMidGray" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter friend's email"
                  required
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm text-customDarkGray focus:outline-none focus:border-customBlue focus:ring-1 focus:ring-customBlue"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-customDarkGray mb-1">
              Friend&apos;s Phone (Optional)
            </label>
            <div className="relative">
              <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-customMidGray" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter friend's phone number"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm text-customDarkGray focus:outline-none focus:border-customBlue focus:ring-1 focus:ring-customBlue sm:max-w-[calc(50%-0.5rem)]"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-sm">
              <FiX className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-sm">
              <FiCheck className="w-4 h-4 flex-shrink-0" />
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 bg-customBlue text-white text-sm font-semibold rounded-xl hover:bg-blue-600 transition disabled:opacity-50 flex items-center gap-2"
          >
            {submitting ? (
              <>
                <div className="simple-spinner" style={{ width: 14, height: 14 }}><span></span></div>
                Sending...
              </>
            ) : (
              <>
                <FiGift className="w-4 h-4" />
                Refer Friend & Earn 10 Coins
              </>
            )}
          </button>
        </form>
      </div>

      {referrals.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-customDarkGray">
              Your Referrals ({referrals.length})
            </h2>
          </div>
          <div className="divide-y divide-gray-50">
            {referrals.map((r) => (
              <div key={r._id} className="px-6 py-4 flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-semibold text-customBlue">
                      {r.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-customDarkGray truncate">{r.name}</p>
                    <p className="text-xs text-customMidGray truncate">{r.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                    <FiAward className="w-3 h-3" />
                    +{r.coinsAwarded} coins
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-customMidGray">
                    <FiClock className="w-3 h-3" />
                    {new Date(r.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
