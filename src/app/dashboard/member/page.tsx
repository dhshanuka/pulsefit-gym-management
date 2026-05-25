"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Award, 
  Activity, 
  Flame, 
  Clock, 
  Calendar, 
  ChevronRight,
  TrendingUp,
  History,
  AlertTriangle,
  Loader2
} from "lucide-react";

interface MemberStats {
  profile: {
    id: string;
    name: string;
    email: string;
    membershipType: string;
    membershipStatus: string;
    createdAt: string;
  };
  activeClasses: Array<{
    bookingId: string;
    classId: string;
    name: string;
    description: string;
    duration: number;
    time: string;
    trainerName: string;
    trainerSpec: string;
  }>;
  workoutStats: {
    totalSessions: number;
    totalDuration: number;
    totalCalories: number;
    targetWorkouts: number;
    completedWorkoutsThisWeek: number;
    progressPercent: number;
  };
  recentLogs: Array<{
    id: string;
    date: string;
    duration: number;
    caloriesBurned: number;
    exercises: string;
  }>;
}

export default function MemberDashboard() {
  const [stats, setStats] = useState<MemberStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/dashboard/member-stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) {
        console.error("Error fetching member stats:", err);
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
        Failed to retrieve performance metrics. Please refresh the page.
      </div>
    );
  }

  const userActive = stats.profile.membershipStatus === "ACTIVE";

  // Circular progress math
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (stats.workoutStats.progressPercent / 100) * circumference;

  return (
    <div className="space-y-10">
      {/* Active Membership Lock Warning Banner */}
      {!userActive && (
        <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-semibold flex items-start gap-4">
          <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-white uppercase tracking-wide">Membership Suspended / Inactive</h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Your subscription tier is currently set to **{stats.profile.membershipType} ({stats.profile.membershipStatus})**. You will not be able to book live workout sessions. Please contact a PulseFit administrator to activate your membership.
            </p>
          </div>
        </div>
      )}

      {/* Hero Performance Overview grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* User Membership Status Glowing Card */}
        <div className="glass-card rounded-3xl border border-zinc-900 p-6 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="space-y-4">
            <span className="text-[10px] font-black tracking-widest text-zinc-500 uppercase">Membership Identity</span>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-neon rounded-xl text-black">
                <Award className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <h4 className="text-xl font-black text-white uppercase leading-none tracking-tight">
                  {stats.profile.membershipType} Tier
                </h4>
                <span className="text-[10px] font-bold text-zinc-500 mt-1 block">PulseFit VIP Athlete</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-zinc-900 space-y-4">
            <div className="flex justify-between text-xs font-semibold text-zinc-400">
              <span>Status</span>
              <span className={`font-bold ${userActive ? "text-emerald-400" : "text-red-400"}`}>
                {stats.profile.membershipStatus}
              </span>
            </div>
            <div className="flex justify-between text-xs font-semibold text-zinc-400">
              <span>Registered Email</span>
              <span className="text-white truncate max-w-[150px]">{stats.profile.email}</span>
            </div>
            <div className="flex justify-between text-xs font-semibold text-zinc-400">
              <span>Joined</span>
              <span className="text-white">
                {new Date(stats.profile.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short" })}
              </span>
            </div>
          </div>
        </div>

        {/* Weekly Targets - Circular SVG Graph Card */}
        <div className="glass-card rounded-3xl border border-zinc-900 p-6 flex items-center justify-between col-span-1 lg:col-span-2">
          <div className="space-y-6">
            <div className="space-y-1">
              <span className="text-[10px] font-black tracking-widest text-zinc-500 uppercase">Weekly Gym Target</span>
              <h4 className="text-2xl font-black text-white uppercase tracking-tight">Active Progress</h4>
            </div>

            <div className="space-y-2 max-w-sm">
              <p className="text-sm font-medium text-zinc-400 leading-relaxed">
                You have completed <strong className="text-white">{stats.workoutStats.completedWorkoutsThisWeek}</strong> out of your <strong className="text-white">{stats.workoutStats.targetWorkouts}</strong> target weekly workout sessions!
              </p>
              <div className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> High caloric burning state active
              </div>
            </div>
          </div>

          {/* SVG Circular Graph Ring */}
          <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="stroke-zinc-900 stroke-[10] fill-transparent"
              />
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="stroke-emerald-500 stroke-[10] fill-transparent transition-all duration-1000 ease-out"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-2xl font-black text-white leading-none block">
                {stats.workoutStats.progressPercent}%
              </span>
              <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest mt-1 block">
                Finished
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Grid Workout Log Counters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card rounded-2xl border border-zinc-900 p-6 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Completed Sessions</span>
            <div className="text-3xl font-black text-white">{stats.workoutStats.totalSessions}</div>
          </div>
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card rounded-2xl border border-zinc-900 p-6 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Active Training Time</span>
            <div className="text-3xl font-black text-white">{stats.workoutStats.totalDuration} mins</div>
          </div>
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card rounded-2xl border border-zinc-900 p-6 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Burned Calories</span>
            <div className="text-3xl font-black text-white">{stats.workoutStats.totalCalories} kcal</div>
          </div>
          <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl">
            <Flame className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Double Column: Registered classes & recent logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Active bookings list */}
        <div className="glass-card rounded-2xl border border-zinc-900 p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-black uppercase text-zinc-400 tracking-wider">Booked Workouts</h3>
            <Link 
              href="/dashboard/member/book" 
              className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
            >
              Classes Portal <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {stats.activeClasses.length === 0 ? (
            <div className="py-12 rounded-xl bg-zinc-900/20 border border-dashed border-zinc-900 text-center font-bold text-zinc-500 text-xs">
              No upcoming scheduled class slots booked.
            </div>
          ) : (
            <div className="space-y-4">
              {stats.activeClasses.map((ac) => (
                <div key={ac.bookingId} className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-900 flex items-center justify-between">
                  <div className="space-y-1">
                    <h4 className="font-bold text-white text-sm leading-none">{ac.name}</h4>
                    <span className="text-[10px] font-semibold text-zinc-500 block">{ac.time}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest block">
                      {ac.duration} Mins
                    </span>
                    <span className="text-[9px] font-semibold text-zinc-500 block mt-0.5">
                      Coach: {ac.trainerName}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent logs */}
        <div className="glass-card rounded-2xl border border-zinc-900 p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-black uppercase text-zinc-400 tracking-wider">Recent Activity Logs</h3>
            <Link 
              href="/dashboard/member/logs" 
              className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
            >
              All Activity <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {stats.recentLogs.length === 0 ? (
            <div className="py-12 rounded-xl bg-zinc-900/20 border border-dashed border-zinc-900 text-center font-bold text-zinc-500 text-xs">
              No logged workouts recorded.
            </div>
          ) : (
            <div className="space-y-4">
              {stats.recentLogs.map((log) => {
                const parsedExercises = JSON.parse(log.exercises || "[]");
                return (
                  <div key={log.id} className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-900 flex items-center justify-between">
                    <div className="space-y-1">
                      <h4 className="font-bold text-white text-sm leading-none">
                        {parsedExercises[0]?.name || "Gym Session"}
                      </h4>
                      <span className="text-[10px] font-semibold text-zinc-500 block">
                        {new Date(log.date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-black text-red-400 flex items-center justify-end gap-1">
                        <Flame className="w-3.5 h-3.5 fill-red-500 stroke-transparent animate-pulse" />
                        {log.caloriesBurned} kcal
                      </span>
                      <span className="text-[10px] font-semibold text-zinc-500 block mt-0.5">
                        Duration: {log.duration} mins
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
