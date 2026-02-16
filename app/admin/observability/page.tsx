"use client";
import React, { useEffect, useState, useCallback } from "react";
import {
  FiActivity,
  FiUsers,
  FiBriefcase,
  FiArrowUp,
  FiClock,
  FiAlertTriangle,
  FiCheckCircle,
  FiXCircle,
  FiDollarSign,
  FiGlobe,
  FiRefreshCw,
  FiMonitor,
  FiSmartphone,
  FiTrendingUp,
  FiZap,
  FiServer,
} from "react-icons/fi";

type RegionData = {
  region: string;
  code: string;
  lat: number;
  lng: number;
  users: number;
  sessions: number;
};

type UptimeData = {
  status: string;
  statusCode?: number;
  latencyMs?: number;
  checkedAt: string;
  domain?: string;
  error?: string;
};

type GrowthPoint = { _id: string; count: number };

type TransactionItem = {
  _id: string;
  type?: string;
  amount?: number;
  description?: string;
  createdAt?: string;
  userId?: string;
};

type ObsData = {
  stats: {
    totalUsers: number;
    totalProducts: number;
    totalReferrals: number;
    totalTransactions: number;
    activeProducts: number;
    activeSessions: number;
    usersToday: number;
    usersLast7Days: number;
    usersLast30Days: number;
    jobsToday: number;
    jobsLast7Days: number;
    referralsToday: number;
    referralsLast7Days: number;
  };
  recentUsers: { _id: string; name: string; email: string; phone?: string; role?: string; createdAt: string }[];
  recentJobs: { _id: string; title: string; referralAmount?: number; isActive?: boolean; status?: string; createdAt: string }[];
  recentReferrals: { _id: string; referrerName: string; candidateName: string; jobTitle: string; status: string; createdAt: string }[];
  transactions: TransactionItem[];
  growth: { users: GrowthPoint[]; jobs: GrowthPoint[]; referrals: GrowthPoint[] };
  uptime: UptimeData;
  regions: RegionData[];
};

function WorldHeatMap({ regions }: { regions: RegionData[] }) {
  const maxUsers = Math.max(...regions.map((r) => r.users), 1);

  const regionPositions: Record<string, { x: number; y: number }> = {
    IN: { x: 680, y: 280 },
    US: { x: 200, y: 210 },
    GB: { x: 470, y: 160 },
    AE: { x: 620, y: 255 },
    SG: { x: 740, y: 320 },
    CA: { x: 210, y: 150 },
    AU: { x: 810, y: 400 },
    DE: { x: 510, y: 170 },
  };

  return (
    <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl overflow-hidden">
      <svg viewBox="0 0 1000 500" className="w-full h-auto" style={{ minHeight: 280 }}>
        <defs>
          <radialGradient id="pulseGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
          </radialGradient>
          <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
          </pattern>
        </defs>

        <rect width="1000" height="500" fill="url(#grid)" />

        <g opacity="0.12" stroke="rgba(255,255,255,0.4)" strokeWidth="0.5" fill="rgba(255,255,255,0.05)">
          <path d="M160,120 L280,100 L320,120 L300,140 L340,150 L360,180 L340,200 L300,200 L280,220 L260,240 L240,280 L220,300 L200,280 L180,240 L160,220 L140,200 L120,180 L130,160 L140,140 Z" />
          <path d="M440,100 L560,90 L580,100 L600,130 L580,160 L560,170 L540,190 L520,200 L500,210 L480,200 L460,180 L440,170 L420,150 L430,130 Z" />
          <path d="M620,200 L720,180 L760,200 L780,240 L770,280 L750,320 L720,340 L700,330 L680,310 L660,290 L640,270 L620,250 L610,230 Z" />
          <path d="M760,350 L840,340 L870,360 L880,400 L860,430 L830,440 L800,430 L780,410 L760,390 Z" />
          <path d="M380,200 L420,190 L480,200 L520,220 L540,250 L520,290 L490,310 L460,320 L430,310 L400,290 L380,260 L370,230 Z" />
          <path d="M140,310 L200,300 L240,310 L280,340 L300,380 L280,420 L240,440 L200,430 L170,400 L150,370 L140,340 Z" />
          <path d="M580,80 L620,70 L660,80 L700,100 L720,130 L710,160 L680,170 L640,160 L610,140 L590,110 Z" />
          <path d="M720,160 L780,150 L800,170 L810,200 L800,220 L770,230 L740,220 L720,200 Z" />
        </g>

        {regions.map((r) => {
          const pos = regionPositions[r.code];
          if (!pos) return null;
          const intensity = r.users / maxUsers;
          const radius = 8 + intensity * 25;
          const pulseRadius = radius * 2.5;

          return (
            <g key={r.code}>
              <circle cx={pos.x} cy={pos.y} r={pulseRadius} fill="url(#pulseGlow)" opacity={0.3 + intensity * 0.4}>
                <animate attributeName="r" values={`${pulseRadius * 0.8};${pulseRadius * 1.2};${pulseRadius * 0.8}`} dur="3s" repeatCount="indefinite" />
                <animate attributeName="opacity" values={`${0.2 + intensity * 0.2};${0.4 + intensity * 0.3};${0.2 + intensity * 0.2}`} dur="3s" repeatCount="indefinite" />
              </circle>

              <circle
                cx={pos.x}
                cy={pos.y}
                r={radius}
                fill={intensity > 0.5 ? "#ef4444" : intensity > 0.2 ? "#f97316" : "#eab308"}
                opacity={0.5 + intensity * 0.4}
                stroke="rgba(255,255,255,0.3)"
                strokeWidth="1"
              />

              <circle cx={pos.x} cy={pos.y} r={3} fill="#ffffff" opacity="0.9" />

              <text x={pos.x} y={pos.y - radius - 6} textAnchor="middle" fill="white" fontSize="10" fontWeight="600" opacity="0.9">
                {r.region}
              </text>
              <text x={pos.x} y={pos.y - radius + 5} textAnchor="middle" fill="rgba(255,255,255,0.6)" fontSize="8">
                {r.users.toLocaleString()} users
              </text>
            </g>
          );
        })}

        <text x="20" y="480" fill="rgba(255,255,255,0.3)" fontSize="9">Global Usage Heatmap - Web & Mobile</text>
      </svg>
    </div>
  );
}

function MiniSparkline({ data, color }: { data: GrowthPoint[]; color: string }) {
  if (data.length < 2) {
    return <div className="text-xs text-gray-400 italic">No data yet</div>;
  }

  const maxVal = Math.max(...data.map((d) => d.count), 1);
  const w = 120;
  const h = 32;
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - (d.count / maxVal) * h * 0.8 - 2;
    return `${x},${y}`;
  }).join(" ");

  const areaPoints = `0,${h} ${points} ${w},${h}`;

  return (
    <svg width={w} height={h} className="block">
      <defs>
        <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#grad-${color})`} />
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function UptimeStatusBanner({ uptime }: { uptime: UptimeData }) {
  const isDown = uptime.status === "down";
  const isDegraded = uptime.status === "degraded";
  const isOk = !isDown && !isDegraded;

  if (isOk) return null;

  return (
    <div className={`rounded-xl p-4 flex items-start gap-3 border ${
      isDown
        ? "bg-red-50 border-red-200"
        : "bg-amber-50 border-amber-200"
    }`}>
      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
        isDown ? "bg-red-100" : "bg-amber-100"
      }`}>
        {isDown ? (
          <FiXCircle className="w-5 h-5 text-red-600" />
        ) : (
          <FiAlertTriangle className="w-5 h-5 text-amber-600" />
        )}
      </div>
      <div>
        <p className={`text-sm font-semibold ${isDown ? "text-red-800" : "text-amber-800"}`}>
          {isDown ? "Service Outage Detected" : "Service Degradation Detected"}
        </p>
        <p className={`text-xs mt-0.5 ${isDown ? "text-red-600" : "text-amber-600"}`}>
          {isDown
            ? `The application appears to be unreachable. Error: ${uptime.error || "Connection failed"}`
            : `The application is responding with errors (HTTP ${uptime.statusCode}). Latency: ${uptime.latencyMs}ms`
          }
        </p>
        <p className="text-xs text-gray-400 mt-1">
          Last checked: {new Date(uptime.checkedAt).toLocaleString("en-IN")}
        </p>
      </div>
    </div>
  );
}

function formatTimeAgo(dateStr: string): string {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

export default function AdminObservabilityPage() {
  const [data, setData] = useState<ObsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<"users" | "jobs" | "referrals" | "transactions">("users");

  const fetchData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await fetch("/api/admin/observability");
      if (res.ok) setData(await res.json());
    } catch {}
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => fetchData(true), 60000);
    return () => clearInterval(interval);
  }, [fetchData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="simple-spinner"><span></span></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-20 text-gray-400">
        Failed to load observability data.
      </div>
    );
  }

  const { stats, uptime, regions, growth } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <FiActivity className="w-6 h-6" />
            Observability
          </h1>
          <p className="text-sm text-gray-500 mt-1">Real-time platform health, activity monitoring, and global usage</p>
        </div>
        <button
          onClick={() => fetchData(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-sm text-gray-700 rounded-xl hover:bg-gray-50 transition disabled:opacity-50"
        >
          <FiRefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <UptimeStatusBanner uptime={uptime} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                uptime.status === "operational" ? "bg-emerald-100" : uptime.status === "degraded" ? "bg-amber-100" : "bg-red-100"
              }`}>
                <FiServer className={`w-5 h-5 ${
                  uptime.status === "operational" ? "text-emerald-600" : uptime.status === "degraded" ? "text-amber-600" : "text-red-600"
                }`} />
              </div>
              <div>
                <p className="text-xs text-gray-500">Application Status</p>
                <p className={`text-lg font-bold capitalize ${
                  uptime.status === "operational" ? "text-emerald-600" : uptime.status === "degraded" ? "text-amber-600" : "text-red-600"
                }`}>
                  {uptime.status}
                </p>
              </div>
            </div>
            {uptime.status === "operational" && <FiCheckCircle className="w-5 h-5 text-emerald-500" />}
            {uptime.status === "degraded" && <FiAlertTriangle className="w-5 h-5 text-amber-500" />}
            {uptime.status === "down" && <FiXCircle className="w-5 h-5 text-red-500" />}
          </div>
          {uptime.latencyMs !== undefined && (
            <p className="text-xs text-gray-400 mt-2">Latency: {uptime.latencyMs}ms</p>
          )}
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1.5">
              <FiMonitor className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-xs text-gray-500">Web</span>
              <span className={`w-2 h-2 rounded-full ${uptime.status === "operational" ? "bg-emerald-400" : "bg-red-400"}`} />
            </div>
            <div className="flex items-center gap-1.5">
              <FiSmartphone className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-xs text-gray-500">Mobile</span>
              <span className={`w-2 h-2 rounded-full ${uptime.status === "operational" ? "bg-emerald-400" : "bg-amber-400"}`} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
              <FiZap className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Active Sessions</p>
              <p className="text-2xl font-bold text-gray-900">{stats.activeSessions}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>{stats.totalUsers} total users</span>
            <span className="text-emerald-600 font-medium">+{stats.usersToday} today</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
              <FiDollarSign className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Transactions</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalTransactions}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>{stats.totalReferrals} referrals</span>
            <span className="text-emerald-600 font-medium">+{stats.referralsToday} today</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "New Users (7d)", value: stats.usersLast7Days, today: stats.usersToday, color: "#3b82f6", icon: FiUsers, data: growth.users },
          { label: "New Jobs (7d)", value: stats.jobsLast7Days, today: stats.jobsToday, color: "#10b981", icon: FiBriefcase, data: growth.jobs },
          { label: "Referrals (7d)", value: stats.referralsLast7Days, today: stats.referralsToday, color: "#8b5cf6", icon: FiArrowUp, data: growth.referrals },
          { label: "Active Jobs", value: stats.activeProducts, today: null, color: "#f59e0b", icon: FiTrendingUp, data: [] },
        ].map((item, idx) => (
          <div key={idx} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${item.color}15` }}>
                <item.icon className="w-4 h-4" style={{ color: item.color }} />
              </div>
              {item.today !== null && item.today > 0 && (
                <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">+{item.today} today</span>
              )}
            </div>
            <p className="text-xl font-bold text-gray-900">{item.value}</p>
            <p className="text-xs text-gray-500 mb-2">{item.label}</p>
            <MiniSparkline data={item.data} color={item.color} />
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <FiGlobe className="w-5 h-5" />
            Global Usage Heatmap
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">User distribution and active sessions across regions (Web & Mobile)</p>
        </div>
        <WorldHeatMap regions={regions} />
        <div className="px-5 py-3 border-t border-gray-100 bg-gray-50">
          <div className="flex flex-wrap gap-4">
            {regions
              .sort((a, b) => b.users - a.users)
              .map((r) => (
                <div key={r.code} className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{
                    backgroundColor: r.users / Math.max(...regions.map((x) => x.users), 1) > 0.5 ? "#ef4444" : r.users / Math.max(...regions.map((x) => x.users), 1) > 0.2 ? "#f97316" : "#eab308",
                  }} />
                  <span className="text-xs text-gray-600">{r.region}</span>
                  <span className="text-xs font-semibold text-gray-900">{r.users.toLocaleString()}</span>
                  <span className="text-xs text-gray-400">({r.sessions} active)</span>
                </div>
              ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="border-b border-gray-100">
          <div className="flex items-center gap-0">
            {([
              { key: "users", label: "New Users", icon: FiUsers, count: data.recentUsers.length },
              { key: "jobs", label: "New Jobs", icon: FiBriefcase, count: data.recentJobs.length },
              { key: "referrals", label: "Referrals", icon: FiArrowUp, count: data.recentReferrals.length },
              { key: "transactions", label: "Transactions", icon: FiDollarSign, count: data.transactions.length },
            ] as const).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium border-b-2 transition ${
                  activeTab === tab.key
                    ? "border-gray-900 text-gray-900"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                {tab.count > 0 && (
                  <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full">{tab.count}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
          {activeTab === "users" && (
            <>
              {data.recentUsers.map((u) => (
                <div key={u._id} className="px-5 py-3.5 flex items-center gap-3 hover:bg-gray-50 transition">
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-sm flex-shrink-0">
                    {(u.name || "U").charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{u.name || "Unnamed User"}</p>
                    <p className="text-xs text-gray-500 truncate">{u.email || u.phone || "-"}</p>
                  </div>
                  {u.role && (
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full capitalize">{u.role}</span>
                  )}
                  <p className="text-xs text-gray-400 flex-shrink-0">{formatTimeAgo(u.createdAt)}</p>
                </div>
              ))}
              {data.recentUsers.length === 0 && (
                <p className="px-5 py-8 text-center text-gray-400 italic text-sm">No registered users yet.</p>
              )}
            </>
          )}

          {activeTab === "jobs" && (
            <>
              {data.recentJobs.map((j) => (
                <div key={j._id} className="px-5 py-3.5 flex items-center gap-3 hover:bg-gray-50 transition">
                  <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <FiBriefcase className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{j.title}</p>
                    {j.referralAmount && j.referralAmount > 0 ? (
                      <p className="text-xs text-emerald-600 font-medium">{"\u20B9"}{j.referralAmount.toLocaleString()} referral fee</p>
                    ) : (
                      <p className="text-xs text-gray-400">No referral fee set</p>
                    )}
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    j.isActive !== false || j.status === "active"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-gray-100 text-gray-500"
                  }`}>
                    {j.isActive !== false || j.status === "active" ? "Active" : "Inactive"}
                  </span>
                  <p className="text-xs text-gray-400 flex-shrink-0">{formatTimeAgo(j.createdAt)}</p>
                </div>
              ))}
              {data.recentJobs.length === 0 && (
                <p className="px-5 py-8 text-center text-gray-400 italic text-sm">No jobs added yet.</p>
              )}
            </>
          )}

          {activeTab === "referrals" && (
            <>
              {data.recentReferrals.map((r) => (
                <div key={r._id} className="px-5 py-3.5 flex items-center gap-3 hover:bg-gray-50 transition">
                  <div className="w-9 h-9 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                    <FiArrowUp className="w-4 h-4 text-purple-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">
                      <span className="font-medium">{r.referrerName}</span>
                      <span className="text-gray-400 mx-1">{"\u2192"}</span>
                      <span className="font-medium">{r.candidateName}</span>
                    </p>
                    <p className="text-xs text-gray-500 truncate">{r.jobTitle}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    r.status === "verified" || r.status === "accepted"
                      ? "bg-emerald-50 text-emerald-700"
                      : r.status === "rejected"
                      ? "bg-red-50 text-red-600"
                      : "bg-amber-50 text-amber-700"
                  }`}>
                    {r.status}
                  </span>
                  <p className="text-xs text-gray-400 flex-shrink-0">{formatTimeAgo(r.createdAt)}</p>
                </div>
              ))}
              {data.recentReferrals.length === 0 && (
                <p className="px-5 py-8 text-center text-gray-400 italic text-sm">No referrals yet.</p>
              )}
            </>
          )}

          {activeTab === "transactions" && (
            <>
              {data.transactions.map((t) => (
                <div key={t._id} className="px-5 py-3.5 flex items-center gap-3 hover:bg-gray-50 transition">
                  <div className="w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <FiDollarSign className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 capitalize">{t.type || t.description || "Transaction"}</p>
                    {t.amount !== undefined && (
                      <p className={`text-xs font-medium ${(t.amount || 0) >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                        {(t.amount || 0) >= 0 ? "+" : ""}{t.amount} coins
                      </p>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 flex-shrink-0">{t.createdAt ? formatTimeAgo(t.createdAt) : "-"}</p>
                </div>
              ))}
              {data.transactions.length === 0 && (
                <p className="px-5 py-8 text-center text-gray-400 italic text-sm">No transactions in the last 30 days.</p>
              )}
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <FiClock className="w-4 h-4" />
              System Information
            </h3>
          </div>
          <div className="divide-y divide-gray-50">
            {[
              { label: "Server Time", value: new Date().toLocaleString("en-IN", { dateStyle: "full", timeStyle: "medium" }) },
              { label: "Active Sessions", value: String(stats.activeSessions) },
              { label: "Database Status", value: "Connected" },
              { label: "Uptime Latency", value: uptime.latencyMs ? `${uptime.latencyMs}ms` : "N/A" },
              { label: "Last Health Check", value: uptime.checkedAt ? new Date(uptime.checkedAt).toLocaleTimeString("en-IN") : "N/A" },
            ].map((item, i) => (
              <div key={i} className="px-5 py-3 flex items-center justify-between">
                <span className="text-sm text-gray-500">{item.label}</span>
                <span className="text-sm font-medium text-gray-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <FiGlobe className="w-4 h-4" />
              Regional Breakdown
            </h3>
          </div>
          <div className="divide-y divide-gray-50">
            {regions
              .sort((a, b) => b.users - a.users)
              .map((r) => {
                const pct = stats.totalUsers > 0 ? Math.round((r.users / stats.totalUsers) * 100) : 0;
                return (
                  <div key={r.code} className="px-5 py-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm text-gray-700">{r.region}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-500">{r.users.toLocaleString()} users</span>
                        <span className="text-xs font-semibold text-gray-900">{pct}%</span>
                      </div>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-red-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
