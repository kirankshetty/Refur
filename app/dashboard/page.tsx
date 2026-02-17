"use client";
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  FiUsers,
  FiAward,
  FiDollarSign,
  FiTrendingUp,
  FiMail,
  FiPhone,
  FiUser,
  FiCalendar,
  FiFileText,
  FiLinkedin,
  FiChevronRight,
  FiGift,
} from "react-icons/fi";
import Link from "next/link";

type DashboardData = {
  account: {
    name: string;
    email: string;
    phone: string;
    role: string;
    applicableRoles: string[];
    linkedinProfile: string;
    resumeUploaded: boolean;
    memberSince: string;
  };
  stats: {
    totalReferrals: number;
    successfulReferrals: number;
    referralEarned: number;
    coinsEarned: number;
    coinsRedeemed: number;
    balance: number;
  };
  leaderboard: {
    rank: number;
    name: string;
    referralsMade: number;
    totalReferralAmount: number;
    referralAmountPercent: number;
    referralsMadePercent: number;
    score: number;
    isCurrentUser: boolean;
  }[];
  recentReferrals: {
    _id: string;
    referredTo: string;
    status: string;
    claimStatus: string;
    productTitle: string;
    orgName: string;
    referralAmount: number;
    createdAt: string;
  }[];
  trending: {
    id: string;
    title: string;
    orgName: string;
    orgLogo: string;
    referralAmount: number;
    applicationCount: number;
  }[];
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [leaderboardTab, setLeaderboardTab] = useState<"amount" | "referrals">("amount");

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const res = await fetch("/api/dashboard");
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch {
      } finally {
        setLoading(false);
      }
    }
    if (user) fetchDashboard();
  }, [user]);

  if (!user) return null;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="simple-spinner">
          <span></span>
        </div>
      </div>
    );
  }

  const stats = data?.stats;
  const account = data?.account;

  const statCards = [
    {
      label: "Referrals Made",
      value: stats?.totalReferrals || 0,
      icon: FiUsers,
      color: "bg-blue-50 text-customBlue",
      borderColor: "border-blue-200",
    },
    {
      label: "Referral Earned",
      value: stats?.referralEarned || 0,
      icon: FiAward,
      color: "bg-emerald-50 text-emerald-600",
      borderColor: "border-emerald-200",
    },
    {
      label: "Coins Earned",
      value: stats?.coinsEarned || 0,
      icon: FiDollarSign,
      color: "bg-amber-50 text-amber-600",
      borderColor: "border-amber-200",
    },
    {
      label: "Coins Redeemed",
      value: stats?.coinsRedeemed || 0,
      icon: FiGift,
      color: "bg-purple-50 text-purple-600",
      borderColor: "border-purple-200",
    },
  ];

  const statusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "verified":
        return "bg-emerald-100 text-emerald-700";
      case "active":
        return "bg-blue-100 text-customBlue";
      case "rejected":
        return "bg-red-100 text-red-600";
      default:
        return "bg-gray-100 text-customMidGray";
    }
  };

  const memberDate = account?.memberSince
    ? new Date(account.memberSince).toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <div className="max-w-6xl space-y-6">
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-customBlue text-white flex items-center justify-center font-bold text-2xl flex-shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold text-customDarkGray">
                {user.name}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm text-customMidGray">
                <span className="flex items-center gap-1">
                  <FiMail className="w-3.5 h-3.5" />
                  {user.email}
                </span>
                <span className="flex items-center gap-1">
                  <FiPhone className="w-3.5 h-3.5" />
                  {user.phone}
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {account?.linkedinProfile && (
              <a
                href={account.linkedinProfile}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-customBlue text-sm hover:bg-blue-100 transition"
              >
                <FiLinkedin className="w-4 h-4" />
                LinkedIn
              </a>
            )}
            {account?.resumeUploaded && (
              <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 text-sm">
                <FiFileText className="w-4 h-4" />
                CV Uploaded
              </span>
            )}
            <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 text-customMidGray text-sm">
              <FiCalendar className="w-4 h-4" />
              {memberDate}
            </span>
            <span className="px-3 py-1.5 bg-customBlue text-white text-sm font-medium rounded-lg capitalize">
              {user.role}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className={`bg-white rounded-2xl p-4 sm:p-5 shadow-sm border ${stat.borderColor} hover:shadow-md transition`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color} mb-3`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-customDarkGray">
              {stat.value}
            </p>
            <p className="text-xs sm:text-sm text-customMidGray mt-1">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-customDarkGray flex items-center gap-2">
            <FiAward className="w-5 h-5 text-amber-500" />
            LeaderBoard
          </h2>
        </div>

        {data?.leaderboard && data.leaderboard.length > 0 ? (
          <>
            <div className="px-5 pt-4 pb-2 flex items-center gap-1">
              <button
                onClick={() => setLeaderboardTab("amount")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition ${
                  leaderboardTab === "amount"
                    ? "bg-customBlue text-white shadow-sm"
                    : "bg-gray-100 text-customMidGray hover:bg-gray-200"
                }`}
              >
                <FiDollarSign className="w-4 h-4" />
                Referral Amount
              </button>
              <button
                onClick={() => setLeaderboardTab("referrals")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition ${
                  leaderboardTab === "referrals"
                    ? "bg-customBlue text-white shadow-sm"
                    : "bg-gray-100 text-customMidGray hover:bg-gray-200"
                }`}
              >
                <FiUsers className="w-4 h-4" />
                Referrals Made
              </button>
            </div>

            {(() => {
              const sorted = [...data.leaderboard].sort((a, b) =>
                leaderboardTab === "amount"
                  ? b.totalReferralAmount - a.totalReferralAmount
                  : b.referralsMade - a.referralsMade
              );
              const currentUser = sorted.find((e) => e.isCurrentUser);
              const currentRank = currentUser ? sorted.indexOf(currentUser) + 1 : null;

              return (
                <>
                  {currentUser ? (
                    <div className="px-5 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-100">
                      <div className="flex flex-wrap items-center gap-6 sm:gap-10">
                        <div className="flex items-center gap-2">
                          <FiAward className="w-5 h-5 text-customBlue" />
                          <div>
                            <p className="text-xs text-customMidGray">Your Rank</p>
                            <p className="text-lg font-bold text-customDarkGray">
                              #{currentRank}{" "}
                              <span className="text-sm font-normal text-customMidGray">
                                of {sorted.length}
                              </span>
                            </p>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-customMidGray">Overall Score</p>
                          <p className="text-lg font-bold text-customDarkGray">{currentUser.score}%</p>
                        </div>
                        <div>
                          <p className="text-xs text-customMidGray">Referrals Made</p>
                          <p className="text-lg font-bold text-customDarkGray">{currentUser.referralsMade}</p>
                        </div>
                        <div>
                          <p className="text-xs text-customMidGray">Total Referral Amount</p>
                          <p className="text-lg font-bold text-customDarkGray">
                            ₹{currentUser.totalReferralAmount.toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <div className="p-4 sm:p-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {sorted.slice(0, 6).map((entry, idx) => {
                        const rank = idx + 1;
                        const initials = entry.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2);
                        const rankIcon =
                          rank === 1
                            ? "🥇"
                            : rank === 2
                              ? "🥈"
                              : rank === 3
                                ? "🥉"
                                : null;
                        const scoreColor =
                          entry.score >= 70
                            ? "bg-emerald-500"
                            : entry.score >= 40
                              ? "bg-amber-500"
                              : "bg-red-500";

                        const metricValue =
                          leaderboardTab === "amount"
                            ? `₹${entry.totalReferralAmount.toLocaleString("en-IN")}`
                            : String(entry.referralsMade);
                        const metricPercent =
                          leaderboardTab === "amount"
                            ? entry.referralAmountPercent
                            : entry.referralsMadePercent;
                        const metricLabel =
                          leaderboardTab === "amount" ? "Referral Amount" : "Referrals Made";
                        const barColor =
                          leaderboardTab === "amount" ? "bg-customBlue" : "bg-amber-400";

                        return (
                          <div
                            key={entry.name + rank}
                            className={`rounded-xl border-2 p-4 transition ${
                              entry.isCurrentUser
                                ? "border-customBlue bg-blue-50/30 shadow-md"
                                : "border-gray-100 hover:border-gray-200 hover:shadow-sm"
                            }`}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2.5">
                                <div
                                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${
                                    entry.isCurrentUser
                                      ? "bg-customBlue text-white"
                                      : "bg-gray-200 text-gray-600"
                                  }`}
                                >
                                  {initials}
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <p className="text-sm font-semibold text-customDarkGray truncate max-w-[120px]">
                                      {entry.name}
                                    </p>
                                    {entry.isCurrentUser && (
                                      <span className="text-[10px] font-bold bg-customBlue text-white px-1.5 py-0.5 rounded flex-shrink-0">
                                        You
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              {rankIcon ? (
                                <span className="text-lg">{rankIcon}</span>
                              ) : (
                                <span className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-customMidGray">
                                  #{rank}
                                </span>
                              )}
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <p className="text-xs text-customMidGray w-24 truncate flex-shrink-0">{metricLabel}</p>
                                <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${barColor} transition-all duration-500`}
                                    style={{ width: `${metricPercent}%` }}
                                  />
                                </div>
                                <span className="text-xs font-semibold text-customDarkGray w-16 text-right flex-shrink-0">
                                  {metricValue}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center justify-end mt-3 pt-2 border-t border-gray-100">
                              <span className="text-xs text-customMidGray mr-1.5">Score:</span>
                              <span
                                className={`text-xs font-bold text-white px-2 py-0.5 rounded-full ${scoreColor}`}
                              >
                                {entry.score}%
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              );
            })()}
          </>
        ) : (
          <div className="px-5 py-10 text-center">
            <FiAward className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-customMidGray text-sm">
              LeaderBoard will appear once referrals are made.
            </p>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-customDarkGray flex items-center gap-2">
            <FiUsers className="w-5 h-5 text-customBlue" />
            My Referrals
          </h2>
          <Link
            href="/dashboard/referrals"
            className="text-sm text-customBlue hover:underline flex items-center gap-0.5"
          >
            View all
            <FiChevronRight className="w-4 h-4" />
          </Link>
        </div>
        {data?.recentReferrals && data.recentReferrals.length > 0 ? (
          <div className="divide-y divide-gray-50">
            {data.recentReferrals.map((ref) => (
              <div
                key={ref._id}
                className="px-5 py-3.5 hover:bg-gray-50 transition flex items-center justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-customDarkGray text-sm">
                      {ref.referredTo}
                    </p>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor(ref.status)}`}
                    >
                      {ref.status}
                    </span>
                  </div>
                  <p className="text-xs text-customMidGray mt-0.5">
                    {ref.productTitle}
                    {ref.orgName ? ` at ${ref.orgName}` : ""}
                  </p>
                </div>
                {ref.referralAmount > 0 && (
                  <span className="text-sm font-semibold text-emerald-600 flex-shrink-0 ml-3">
                    ₹{ref.referralAmount}
                  </span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="px-5 py-10 text-center">
            <FiUsers className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-customMidGray text-sm">
              No referrals yet. Start referring to earn rewards!
            </p>
            <Link
              href="/dashboard/explore"
              className="inline-block mt-3 px-4 py-2 bg-customBlue text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition"
            >
              Explore Opportunities
            </Link>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-customDarkGray flex items-center gap-2">
            <FiTrendingUp className="w-5 h-5 text-customBlue" />
            Trending Referrals
          </h2>
        </div>
        {data?.trending && data.trending.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
            {data.trending.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 hover:bg-gray-50 transition"
              >
                <div className="flex items-start gap-3">
                  {item.orgLogo ? (
                    <img
                      src={item.orgLogo}
                      alt={item.orgName}
                      className="w-10 h-10 rounded-lg object-contain border border-gray-100 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-customBlue bg-opacity-10 flex items-center justify-center text-customBlue font-bold text-sm flex-shrink-0">
                      {item.orgName?.charAt(0) || "?"}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-customDarkGray truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-customMidGray truncate">
                      {item.orgName}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      {item.referralAmount > 0 && (
                        <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                          ₹{item.referralAmount}
                        </span>
                      )}
                      <span className="text-xs text-customMidGray">
                        {item.applicationCount} applications
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-5 py-10 text-center">
            <FiTrendingUp className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-customMidGray text-sm">
              Trending referrals will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
