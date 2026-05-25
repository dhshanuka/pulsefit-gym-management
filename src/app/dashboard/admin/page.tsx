"use client";

import { useEffect, useState } from "react";
import { 
  Users, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  Activity, 
  ArrowUpRight,
  UserCheck,
  UserX,
  Clock,
  Loader2
} from "lucide-react";

interface AdminStats {
  totalMembers: number;
  activeMembers: number;
  pendingMembers: number;
  totalBookings: number;
  projectedRevenue: number;
  averageOccupancyRate: number;
  classOccupancy: Array<{
    id: string;
    name: string;
    time: string;
    occupancy: number;
    capacity: number;
    rate: number;
  }>;
  revenueHistory: Array<{
    month: string;
    revenue: number;
  }>;
  membershipGrowth: Array<{
    month: string;
    members: number;
  }>;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/dashboard/admin-stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) {
        console.error("Error fetching admin stats:", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-40">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="p-8 glass-card border border-zinc-800 rounded-2xl text-center font-bold text-zinc-500">
        Failed to retrieve live metrics. Please refresh the page.
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* 4 Grid KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-card rounded-2xl border border-zinc-900 p-6 flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Total Members</span>
            <div className="text-3xl font-black text-white">{stats.totalMembers}</div>
            <div className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> +12% from last month
            </div>
          </div>
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card rounded-2xl border border-zinc-900 p-6 flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Active Members</span>
            <div className="text-3xl font-black text-white">{stats.activeMembers}</div>
            <div className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5" /> {Math.round((stats.activeMembers / stats.totalMembers) * 100)}% attendance rate
            </div>
          </div>
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-xl">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card rounded-2xl border border-zinc-900 p-6 flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Class Bookings</span>
            <div className="text-3xl font-black text-white">{stats.totalBookings}</div>
            <div className="text-[10px] font-bold text-cyan-400 flex items-center gap-1">
              <Activity className="w-3.5 h-3.5" /> {stats.averageOccupancyRate}% occupancy avg
            </div>
          </div>
          <div className="p-3 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card rounded-2xl border border-zinc-900 p-6 flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Projected Revenue</span>
            <div className="text-3xl font-black text-white">${stats.projectedRevenue}</div>
            <div className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5" /> Monthly projected gross
            </div>
          </div>
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Two Columns: Visual Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Growth Custom SVG Chart */}
        <div className="glass-card rounded-2xl border border-zinc-900 p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-black uppercase text-zinc-400 tracking-wider">Revenue Performance</h3>
            <span className="text-xs font-black uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">6 Months View</span>
          </div>

          <div className="h-64 flex items-end justify-between gap-6 px-4 relative pt-4">
            {/* Background grids */}
            <div className="absolute inset-x-0 top-1/4 border-t border-zinc-900/60" />
            <div className="absolute inset-x-0 top-2/4 border-t border-zinc-900/60" />
            <div className="absolute inset-x-0 top-3/4 border-t border-zinc-900/60" />

            {stats.revenueHistory.map((item, index) => {
              const maxVal = Math.max(...stats.revenueHistory.map(h => h.revenue));
              const heightPct = maxVal > 0 ? (item.revenue / maxVal) * 85 : 0;
              return (
                <div key={index} className="flex-1 flex flex-col items-center gap-2 group z-10">
                  <div className="text-[10px] font-bold text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    ${item.revenue}
                  </div>
                  <div 
                    className="w-full bg-gradient-to-t from-emerald-600/30 to-emerald-500/90 rounded-t-lg group-hover:brightness-110 shadow-lg shadow-emerald-500/10 transition-all duration-500 border border-emerald-500/20"
                    style={{ height: `${heightPct}%`, minHeight: "8px" }}
                  />
                  <div className="text-[10px] font-black uppercase text-zinc-500 group-hover:text-white transition-colors">
                    {item.month}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Member Signups Area Line Custom SVG Chart */}
        <div className="glass-card rounded-2xl border border-zinc-900 p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-black uppercase text-zinc-400 tracking-wider">Membership Expansion</h3>
            <span className="text-xs font-black uppercase text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">6 Months View</span>
          </div>

          <div className="h-64 flex items-end justify-between gap-6 px-4 relative pt-4">
            {/* Background grids */}
            <div className="absolute inset-x-0 top-1/4 border-t border-zinc-900/60" />
            <div className="absolute inset-x-0 top-2/4 border-t border-zinc-900/60" />
            <div className="absolute inset-x-0 top-3/4 border-t border-zinc-900/60" />

            {stats.membershipGrowth.map((item, index) => {
              const maxVal = Math.max(...stats.membershipGrowth.map(h => h.members));
              const heightPct = maxVal > 0 ? (item.members / maxVal) * 85 : 0;
              return (
                <div key={index} className="flex-1 flex flex-col items-center gap-2 group z-10">
                  <div className="text-[10px] font-bold text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.members} members
                  </div>
                  <div 
                    className="w-full bg-gradient-to-t from-cyan-600/30 to-cyan-500/90 rounded-t-lg group-hover:brightness-110 shadow-lg shadow-cyan-500/10 transition-all duration-500 border border-cyan-500/20"
                    style={{ height: `${heightPct}%`, minHeight: "8px" }}
                  />
                  <div className="text-[10px] font-black uppercase text-zinc-500 group-hover:text-white transition-colors">
                    {item.month}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Class occupancy detailed preview grid */}
      <div className="glass-card rounded-2xl border border-zinc-900 p-6">
        <h3 className="text-sm font-black uppercase text-zinc-400 tracking-wider mb-6">Class Occupancy Analysis</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.classOccupancy.slice(0, 6).map((c) => (
            <div key={c.id} className="p-5 rounded-2xl bg-zinc-900/50 border border-zinc-900/80 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-white leading-tight">{c.name}</h4>
                  <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                    c.rate >= 90 ? "bg-red-500/10 border border-red-500/20 text-red-400" :
                    c.rate >= 70 ? "bg-yellow-500/10 border border-yellow-500/20 text-yellow-400" :
                    "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                  }`}>
                    {c.rate}% Full
                  </span>
                </div>
                <div className="text-[10px] font-semibold text-zinc-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {c.time}
                </div>
              </div>

              <div className="space-y-2 mt-5">
                <div className="flex justify-between text-[10px] font-bold text-zinc-650 uppercase tracking-wide">
                  <span>Capacity Filled</span>
                  <span>{c.occupancy} / {c.capacity} Registered</span>
                </div>
                <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      c.rate >= 90 ? "bg-red-500" : c.rate >= 70 ? "bg-yellow-500" : "bg-emerald-500"
                    }`}
                    style={{ width: `${c.rate}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
