"use client";

import { useEffect, useState } from "react";
import { 
  Calendar, 
  Clock, 
  Users, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Loader2
} from "lucide-react";

interface GymClass {
  id: string;
  name: string;
  description: string;
  duration: number;
  time: string;
  capacity: number;
  currentBookings: number;
  isBooked: boolean;
  trainer: {
    name: string;
  };
}

export default function MemberBooking() {
  const [classes, setClasses] = useState<GymClass[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeDayFilter, setActiveDayFilter] = useState("All");
  const [bookingIdInProgress, setBookingIdInProgress] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [isActiveUser, setIsActiveUser] = useState(true);

  async function fetchSchedules() {
    try {
      const res = await fetch("/api/classes");
      if (res.ok) {
        const data = await res.json();
        setClasses(data.classes || []);
      }

      // Check fresh auth status to verify if they are active
      const userRes = await fetch("/api/auth/me");
      if (userRes.ok) {
        const userData = await userRes.json();
        setIsActiveUser(userData.user?.membershipStatus === "ACTIVE");
      }
    } catch (err) {
      console.error("Error fetching booking schedules:", err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchSchedules();
  }, []);

  async function handleBookingToggle(cls: GymClass) {
    setBookingIdInProgress(cls.id);
    setNotification(null);

    const endpoint = "/api/bookings";
    const method = cls.isBooked ? "DELETE" : "POST";

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classId: cls.id }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Action failed");
      }

      setNotification({
        type: "success",
        message: cls.isBooked 
          ? `Booking cancelled successfully for ${cls.name}`
          : `Slot booked successfully for ${cls.name}!`,
      });

      // Refresh list
      fetchSchedules();
    } catch (err: any) {
      setNotification({
        type: "error",
        message: err.message || "An unexpected error occurred",
      });
    } finally {
      setBookingIdInProgress(null);
    }
  }

  const days = ["All", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const filteredClasses = activeDayFilter === "All"
    ? classes
    : classes.filter((cls) => cls.time.toLowerCase().includes(activeDayFilter.toLowerCase()));

  return (
    <div className="space-y-8">
      {/* Top Banner Warning if Suspended */}
      {!isActiveUser && (
        <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-semibold flex items-start gap-4">
          <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-white uppercase tracking-wide">Class Booking Disabled</h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Your PulseFit membership is currently inactive or suspended. You will not be able to book live workout sessions. Please contact an administrator to reactivate your portal.
            </p>
          </div>
        </div>
      )}

      {/* Notifications */}
      {notification && (
        <div className={`p-4 rounded-xl text-xs font-semibold flex items-center gap-2 ${
          notification.type === "success" 
            ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
            : "bg-red-500/10 border border-red-500/20 text-red-400"
        }`}>
          {notification.type === "success" ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
          {notification.message}
        </div>
      )}

      {/* Weekday Toggles */}
      <div className="flex flex-wrap items-center gap-2.5">
        {days.map((day) => (
          <button
            key={day}
            onClick={() => setActiveDayFilter(day)}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-bold tracking-wider uppercase border transition-all ${
              activeDayFilter === day
                ? "bg-gradient-neon text-black border-transparent font-black shadow-lg shadow-emerald-500/10"
                : "bg-zinc-900/50 border-zinc-900 text-zinc-400 hover:text-white"
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {/* Live Class schedule grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : filteredClasses.length === 0 ? (
        <div className="p-16 glass-card rounded-2xl text-center font-bold text-zinc-500 border border-zinc-900">
          No classes scheduled for {activeDayFilter}. Check back later!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredClasses.map((cls) => {
            const occupancyRate = Math.round((cls.currentBookings / cls.capacity) * 100);
            const isFull = cls.currentBookings >= cls.capacity;
            const actionLabel = cls.isBooked ? "Cancel Slot Booking" : isFull ? "Class Full" : "Book Class Spot";

            return (
              <div 
                key={cls.id} 
                className={`glass-card rounded-2xl border p-6 flex flex-col justify-between hover:border-zinc-700/50 transition-all duration-300 relative group ${
                  cls.isBooked ? "border-emerald-500/30 shadow-lg shadow-emerald-500/2" : "border-zinc-900"
                }`}
              >
                {/* Glowing status tag if registered */}
                {cls.isBooked && (
                  <span className="absolute top-0 right-6 -translate-y-1/2 px-2.5 py-0.5 rounded-full bg-emerald-500 text-black text-[9px] font-black uppercase tracking-widest shadow-md shadow-emerald-500/20">
                    Registered
                  </span>
                )}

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

                <div className="mt-6 pt-6 border-t border-zinc-900 space-y-4">
                  <div className="flex justify-between items-center text-xs font-semibold text-zinc-500">
                    <span>Coach: <strong className="text-white">{cls.trainer.name}</strong></span>
                    <span>{cls.time.split(" ").slice(1).join(" ")}</span>
                  </div>

                  {/* Occupancy Progress bar */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold text-zinc-650 uppercase tracking-wide">
                      <span>Occupied Spots</span>
                      <span>{cls.currentBookings} / {cls.capacity} spots</span>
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

                  {/* Dynamic Action Booking Toggle Button */}
                  <button
                    onClick={() => handleBookingToggle(cls)}
                    disabled={bookingIdInProgress === cls.id || (!cls.isBooked && (isFull || !isActiveUser))}
                    className={`w-full py-3.5 rounded-xl font-extrabold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      cls.isBooked 
                        ? "bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-black hover:border-transparent hover:shadow-lg hover:shadow-red-500/10"
                        : isFull
                        ? "bg-zinc-900 border border-zinc-800 text-zinc-600 cursor-not-allowed"
                        : !isActiveUser
                        ? "bg-zinc-900 border border-zinc-800 text-zinc-600 cursor-not-allowed"
                        : "bg-zinc-900 border border-zinc-800 hover:bg-emerald-500 hover:text-black hover:border-transparent hover:shadow-lg hover:shadow-emerald-500/10"
                    }`}
                  >
                    {bookingIdInProgress === cls.id ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Processing Spot...
                      </>
                    ) : (
                      actionLabel
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
