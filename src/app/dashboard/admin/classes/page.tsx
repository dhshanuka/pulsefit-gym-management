"use client";

import { useEffect, useState } from "react";
import { 
  Calendar, 
  Clock, 
  Users, 
  Plus, 
  Trash2, 
  Sparkles, 
  Loader2,
  CheckCircle,
  X
} from "lucide-react";

interface Trainer {
  id: string;
  name: string;
  specialization: string;
}

interface GymClass {
  id: string;
  name: string;
  description: string;
  duration: number;
  time: string;
  capacity: number;
  currentBookings: number;
  trainer: {
    name: string;
  };
}

export default function AdminClasses() {
  const [classes, setClasses] = useState<GymClass[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [className, setClassName] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState(60);
  const [time, setTime] = useState("Monday 09:00 AM");
  const [trainerId, setTrainerId] = useState("");
  const [capacity, setCapacity] = useState(20);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const times = ["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "04:00 PM", "05:00 PM", "06:00 PM", "07:00 PM"];

  async function fetchData() {
    try {
      const [classesRes, trainersRes] = await Promise.all([
        fetch("/api/classes"),
        fetch("/api/trainers")
      ]);

      if (classesRes.ok) {
        const data = await classesRes.json();
        setClasses(data.classes || []);
      }

      if (trainersRes.ok) {
        const data = await trainersRes.json();
        const trainerData = data.trainers || [];
        setTrainers(trainerData);
        if (trainerData.length > 0) {
          setTrainerId(trainerData[0].id);
        }
      }
    } catch (err) {
      console.error("Error fetching classes scheduler data:", err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  async function handleScheduleClass(e: React.FormEvent) {
    e.preventDefault();
    if (!className || !description || !duration || !time || !trainerId) {
      setError("Please fill in all required fields");
      return;
    }
    setError("");
    setSuccess("");
    setIsCreating(true);

    try {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: className,
          description,
          duration,
          time,
          trainerId,
          capacity
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to schedule class");
      }

      setSuccess("Class scheduled successfully!");
      setClassName("");
      setDescription("");
      setIsModalOpen(false);
      fetchData(); // Refresh list
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Top Header Actions */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-sm font-black uppercase text-zinc-400 tracking-wider">Scheduled Workouts</h3>
          <p className="text-xs font-semibold text-zinc-550 pt-1">
            Organize, create and allocate trainers to weekly gym classes.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-3 rounded-xl bg-gradient-neon text-black font-extrabold tracking-wide flex items-center gap-2 shadow-lg shadow-emerald-500/10 hover:brightness-110 active:scale-95 transition-all cursor-pointer text-xs uppercase"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" /> Schedule Workout Class
        </button>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4" /> {success}
        </div>
      )}

      {/* Class Scheduler Grid List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : classes.length === 0 ? (
        <div className="p-16 glass-card rounded-2xl text-center font-bold text-zinc-500 border border-zinc-900">
          No classes scheduled. Click "Schedule Workout Class" to add the first session.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {classes.map((cls) => {
            const occupancyRate = Math.round((cls.currentBookings / cls.capacity) * 100);
            return (
              <div 
                key={cls.id} 
                className="glass-card rounded-2xl border border-zinc-900 p-6 flex flex-col justify-between hover:border-emerald-500/20 transition-all duration-300 relative group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-[10px] font-black uppercase text-zinc-400 tracking-wider">
                      {cls.time.split(" ")[0]}
                    </span>
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                      {cls.duration} Mins
                    </span>
                  </div>
                  <h4 className="text-lg font-black text-white">{cls.name}</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed font-medium">
                    {cls.description}
                  </p>
                </div>

                <div className="mt-6 pt-6 border-t border-zinc-900 space-y-4 bg-zinc-950/20">
                  <div className="flex justify-between items-center text-xs font-semibold text-zinc-500">
                    <span>Trainer: <strong className="text-white">{cls.trainer.name}</strong></span>
                    <span>{cls.time.split(" ").slice(1).join(" ")}</span>
                  </div>

                  {/* Occupancy Indicator */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold text-zinc-650 uppercase tracking-wide">
                      <span>Occupied Spots</span>
                      <span>{cls.currentBookings} / {cls.capacity} Members</span>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          occupancyRate >= 90 ? "bg-red-500" : occupancyRate >= 70 ? "bg-yellow-500" : "bg-emerald-500"
                        }`}
                        style={{ width: `${occupancyRate}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Class Scheduler Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="glass-card w-full max-w-lg rounded-3xl border border-zinc-850 p-8 shadow-2xl space-y-6 relative overflow-hidden">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-400" />
                <h3 className="text-xl font-black text-white uppercase tracking-tight">Schedule New Workout</h3>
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

            <form onSubmit={handleScheduleClass} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black tracking-wider uppercase text-zinc-500">
                  Class Workout Name
                </label>
                <input
                  type="text"
                  required
                  disabled={isCreating}
                  placeholder="e.g. HIIT Power Shred"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-800 bg-zinc-900/50 text-white placeholder-zinc-650 text-sm font-semibold focus:outline-none focus:border-emerald-500/50 transition-all duration-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black tracking-wider uppercase text-zinc-500">
                  Workout Description
                </label>
                <textarea
                  required
                  disabled={isCreating}
                  rows={2}
                  placeholder="Describe the workout focus, target levels..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-800 bg-zinc-900/50 text-white placeholder-zinc-650 text-sm font-semibold focus:outline-none focus:border-emerald-500/50 transition-all duration-200 resize-none"
                />
              </div>

              {/* Grid 2x2 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black tracking-wider uppercase text-zinc-500">
                    Day of Week
                  </label>
                  <select
                    disabled={isCreating}
                    value={time.split(" ")[0]}
                    onChange={(e) => {
                      const hourPart = time.split(" ").slice(1).join(" ");
                      setTime(`${e.target.value} ${hourPart}`);
                    }}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-800 bg-zinc-900 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500/50 transition-all cursor-pointer"
                  >
                    {days.map(d => (
                      <option key={d} value={d} className="bg-zinc-950">{d}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black tracking-wider uppercase text-zinc-500">
                    Class Time Slot
                  </label>
                  <select
                    disabled={isCreating}
                    value={time.split(" ").slice(1).join(" ")}
                    onChange={(e) => {
                      const dayPart = time.split(" ")[0];
                      setTime(`${dayPart} ${e.target.value}`);
                    }}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-800 bg-zinc-900 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500/50 transition-all cursor-pointer"
                  >
                    {times.map(t => (
                      <option key={t} value={t} className="bg-zinc-950">{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black tracking-wider uppercase text-zinc-500">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    required
                    disabled={isCreating}
                    min={15}
                    max={180}
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-800 bg-zinc-900/50 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500/50 transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black tracking-wider uppercase text-zinc-500">
                    Maximum Capacity
                  </label>
                  <input
                    type="number"
                    required
                    disabled={isCreating}
                    min={5}
                    max={100}
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-800 bg-zinc-900/50 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500/50 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black tracking-wider uppercase text-zinc-500">
                  Assign Elite Coach
                </label>
                <select
                  disabled={isCreating}
                  value={trainerId}
                  onChange={(e) => setTrainerId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-800 bg-zinc-900 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500/50 transition-all cursor-pointer"
                >
                  {trainers.map((t) => (
                    <option key={t.id} value={t.id} className="bg-zinc-950">{t.name} ({t.specialization})</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={isCreating}
                className="w-full py-4 mt-4 rounded-xl bg-gradient-neon text-black font-extrabold tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all cursor-pointer text-sm uppercase"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Scheduling Class...
                  </>
                ) : (
                  "Confirm and Schedule"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
