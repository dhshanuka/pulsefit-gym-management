"use client";

import { useEffect, useState } from "react";
import { 
  Flame, 
  Clock, 
  History, 
  Plus, 
  X, 
  CheckCircle,
  Loader2,
  Calendar
} from "lucide-react";

interface WorkoutLog {
  id: string;
  date: string;
  duration: number;
  caloriesBurned: number;
  exercises: string;
  createdAt: string;
}

export default function MemberLogs() {
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState(45);
  const [caloriesBurned, setCaloriesBurned] = useState(350);
  const [exerciseName, setExerciseName] = useState("Strength Training");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function fetchLogs() {
    try {
      const res = await fetch("/api/dashboard/member-stats");
      if (res.ok) {
        const data = await res.json();
        setLogs(data.recentLogs || []);
      }
    } catch (err) {
      console.error("Error fetching logs:", err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    // Default form date to today's date
    const today = new Date().toISOString().split("T")[0];
    setDate(today);

    fetchLogs();
  }, []);

  async function handleAddLog(e: React.FormEvent) {
    e.preventDefault();
    if (!date || !duration || !caloriesBurned || !exerciseName) {
      setError("Please fill in all required fields");
      return;
    }
    setError("");
    setSuccess("");
    setIsSaving(true);

    try {
      const exercisesList = [{ name: exerciseName, sets: 3, reps: 10, weight: 0 }];

      const res = await fetch("/api/workout-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          duration,
          caloriesBurned,
          exercises: exercisesList,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to log workout");
      }

      setSuccess("Workout logged successfully!");
      setIsModalOpen(false);
      
      // Default to today and reset form duration/cals
      const today = new Date().toISOString().split("T")[0];
      setDate(today);
      setDuration(45);
      setCaloriesBurned(350);
      setExerciseName("Strength Training");

      fetchLogs(); // Refresh logs
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Top action header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-sm font-black uppercase text-zinc-400 tracking-wider">Activity History</h3>
          <p className="text-xs font-semibold text-zinc-550 pt-1">
            Log physical metrics to measure cardiovascular, endurance and power gains.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-3 rounded-xl bg-gradient-neon text-black font-extrabold tracking-wide flex items-center gap-2 shadow-lg shadow-emerald-500/10 hover:brightness-110 active:scale-95 transition-all cursor-pointer text-xs uppercase"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" /> Record Active Workout
        </button>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4" /> {success}
        </div>
      )}

      {/* Historical logs lists */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : logs.length === 0 ? (
        <div className="p-16 glass-card rounded-2xl text-center font-bold text-zinc-500 border border-zinc-900">
          No workouts recorded. Click "Record Active Workout" to save your first training session!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {logs.map((log) => {
            const parsedExercises = JSON.parse(log.exercises || "[]");
            return (
              <div 
                key={log.id} 
                className="glass-card rounded-2xl border border-zinc-900 p-6 flex items-center justify-between hover:border-zinc-800 transition-all duration-300"
              >
                <div className="space-y-4">
                  <div className="space-y-1">
                    <h4 className="text-lg font-black text-white leading-none">
                      {parsedExercises[0]?.name || "Physical Training"}
                    </h4>
                    <span className="text-[10px] font-semibold text-zinc-500 block">
                      {new Date(log.date).toLocaleDateString(undefined, {
                        weekday: "long",
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-bold text-zinc-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-zinc-550" /> {log.duration} mins
                    </span>
                    <span className="flex items-center gap-1 text-red-400 text-glow-red">
                      <Flame className="w-3.5 h-3.5 fill-red-500 stroke-transparent animate-pulse" /> {log.caloriesBurned} kcal
                    </span>
                  </div>
                </div>

                <div className="w-12 h-12 rounded-xl bg-zinc-950 border border-zinc-900 flex items-center justify-center text-zinc-600">
                  <History className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Record Workout Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="glass-card w-full max-w-md rounded-3xl border border-zinc-850 p-8 shadow-2xl space-y-6 relative overflow-hidden">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-red-400" />
                <h3 className="text-xl font-black text-white uppercase tracking-tight">Record Workout</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold leading-relaxed">
                {error}
              </div>
            )}

            <form onSubmit={handleAddLog} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black tracking-wider uppercase text-zinc-500">
                  Workout Category / Name
                </label>
                <input
                  type="text"
                  required
                  disabled={isSaving}
                  placeholder="e.g. Strength Training, Run, Cycling"
                  value={exerciseName}
                  onChange={(e) => setExerciseName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-800 bg-zinc-900/50 text-white placeholder-zinc-650 text-sm font-semibold focus:outline-none focus:border-emerald-500/50 transition-all duration-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black tracking-wider uppercase text-zinc-500 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-zinc-500" /> Date Performed
                </label>
                <input
                  type="date"
                  required
                  disabled={isSaving}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-800 bg-zinc-900/50 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500/50 transition-all cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black tracking-wider uppercase text-zinc-500 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-zinc-500" /> Duration (Mins)
                  </label>
                  <input
                    type="number"
                    required
                    disabled={isSaving}
                    min={5}
                    max={360}
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-800 bg-zinc-900/50 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500/50 transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black tracking-wider uppercase text-zinc-500 flex items-center gap-1">
                    <Flame className="w-3 h-3 text-zinc-500" /> Calories (kcal)
                  </label>
                  <input
                    type="number"
                    required
                    disabled={isSaving}
                    min={0}
                    max={5000}
                    value={caloriesBurned}
                    onChange={(e) => setCaloriesBurned(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-800 bg-zinc-900/50 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500/50 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-4 mt-4 rounded-xl bg-gradient-neon text-black font-extrabold tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all cursor-pointer text-sm uppercase"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Recording Workout...
                  </>
                ) : (
                  "Save Workout Session"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
