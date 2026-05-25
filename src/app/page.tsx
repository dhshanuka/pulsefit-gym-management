"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Dumbbell, 
  Sparkles, 
  ShieldCheck, 
  Calendar, 
  Users, 
  CheckCircle, 
  Award, 
  Star,
  Activity,
  ArrowRight,
  TrendingUp
} from "lucide-react";

interface Trainer {
  id: string;
  name: string;
  specialization: string;
  bio: string;
  rating: number;
}

interface GymClass {
  id: string;
  name: string;
  description: string;
  duration: number;
  time: string;
  currentBookings: number;
  capacity: number;
  trainer: {
    name: string;
  };
}

export default function Home() {
  const [classes, setClasses] = useState<GymClass[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDayTab, setSelectedDayTab] = useState("All");

  useEffect(() => {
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
          setTrainers(data.trainers || []);
        }
      } catch (err) {
        console.error("Error fetching homepage data:", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const days = ["All", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const filteredClasses = selectedDayTab === "All"
    ? classes
    : classes.filter(cls => cls.time.toLowerCase().includes(selectedDayTab.toLowerCase()));

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col selection:bg-emerald-500 selection:text-black">


      {/* Navigation header */}
      <header className="sticky top-0 z-50 glass-card border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-neon rounded-xl text-black shadow-lg shadow-emerald-500/20">
              <Dumbbell className="w-6 h-6 stroke-[2.5]" />
            </div>
            <span className="text-2xl font-black tracking-wider uppercase text-white">
              Pulse<span className="text-emerald-400">Fit</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold tracking-wide text-zinc-400">
            <a href="#features" className="hover:text-emerald-400 transition-colors">Features</a>
            <a href="#trainers" className="hover:text-emerald-400 transition-colors">Trainers</a>
            <a href="#schedule" className="hover:text-emerald-400 transition-colors">Class Schedule</a>
            <a href="#pricing" className="hover:text-emerald-400 transition-colors">Membership Tiers</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link 
              href="/login" 
              className="px-5 py-2.5 rounded-xl border border-zinc-700/80 text-sm font-semibold tracking-wide hover:bg-zinc-900 transition-all"
            >
              Sign In
            </Link>
            <Link 
              href="/signup" 
              className="px-5 py-2.5 rounded-xl bg-gradient-neon text-black text-sm font-black tracking-wide shadow-lg shadow-emerald-500/20 hover:brightness-110 active:scale-95 transition-all"
            >
              Join PulseFit
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-6 pt-24 pb-20 text-center md:text-left flex flex-col md:flex-row items-center gap-16">
        <div className="flex-1 space-y-8 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5" /> High-Performance Athletics
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.1] text-white">
            UNLEASH YOUR <br className="hidden md:block" />
            <span className="text-emerald-400 text-glow-green">
              ULTRA PHYSICAL
            </span>{" "}
            POTENTIAL
          </h1>
          <p className="text-lg md:text-xl text-zinc-400 font-medium leading-relaxed">
            Experience the future of fitness management. Ultra-premium training spaces, real-time group class bookings, certified coaching, and circular progress goal tracking customized for elite performance.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Link 
              href="/signup" 
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-neon text-black font-extrabold tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/20 hover:brightness-110 active:scale-95 transition-all"
            >
              Start Free Trial <ArrowRight className="w-5 h-5" />
            </Link>
            <a 
              href="#schedule" 
              className="w-full sm:w-auto px-8 py-4 rounded-xl border border-zinc-800 bg-zinc-900/40 font-bold hover:bg-zinc-900 hover:border-zinc-700/80 transition-all flex items-center justify-center"
            >
              Explore Live Schedule
            </a>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-8 border-t border-zinc-800/80">
            <div>
              <div className="text-3xl font-black text-white text-glow-green">950+</div>
              <div className="text-xs font-bold tracking-wider uppercase text-zinc-500 pt-1">Active Members</div>
            </div>
            <div>
              <div className="text-3xl font-black text-white text-glow-cyan">4.9★</div>
              <div className="text-xs font-bold tracking-wider uppercase text-zinc-500 pt-1">Coaching Rating</div>
            </div>
            <div>
              <div className="text-3xl font-black text-white">24/7</div>
              <div className="text-xs font-bold tracking-wider uppercase text-zinc-500 pt-1">Elite Gym Access</div>
            </div>
          </div>
        </div>

        {/* Hero Interactive Image Card */}
        <div className="flex-1 w-full max-w-lg md:max-w-none relative">
          <div className="w-full aspect-[4/3] rounded-3xl overflow-hidden glass-card p-4 border border-zinc-800/80 shadow-2xl relative group">
            {/* Ambient glowing frame */}
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/10 to-cyan-500/10 group-hover:opacity-75 transition-opacity duration-500" />
            
            <div className="w-full h-full bg-zinc-950 rounded-2xl p-8 flex flex-col justify-between border border-zinc-800/50 relative overflow-hidden">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-widest text-emerald-400 uppercase">Live Performance Track</span>
                  <Activity className="w-5 h-5 text-emerald-400 animate-pulse" />
                </div>
                <div className="text-4xl font-black text-white">840 kcal</div>
                <div className="text-sm font-semibold text-zinc-400">Cardio Shred Session - 45 mins</div>
              </div>

              {/* Glowing decorative graph */}
              <div className="h-28 flex items-end gap-2.5 pt-4">
                <div className="flex-1 bg-zinc-800 h-10 rounded-t-md group-hover:bg-emerald-500/40 transition-all duration-700 delay-75" />
                <div className="flex-1 bg-zinc-800 h-16 rounded-t-md group-hover:bg-emerald-500/60 transition-all duration-700 delay-100" />
                <div className="flex-1 bg-zinc-800 h-24 rounded-t-md group-hover:bg-emerald-500/80 transition-all duration-700 delay-150" />
                <div className="flex-1 bg-zinc-800 h-14 rounded-t-md group-hover:bg-cyan-500/60 transition-all duration-700 delay-200" />
                <div className="flex-1 bg-zinc-800 h-20 rounded-t-md group-hover:bg-cyan-500/80 transition-all duration-700 delay-250" />
                <div className="flex-1 bg-gradient-neon h-28 rounded-t-md transition-all duration-700 delay-300" />
              </div>

              <div className="flex items-center justify-between text-xs font-bold text-zinc-500 pt-4 border-t border-zinc-900">
                <span>08:00 AM</span>
                <span>08:20 AM</span>
                <span>08:45 AM</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-zinc-900/30 border-y border-zinc-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs font-black tracking-widest uppercase text-emerald-400">Why PulseFit</h2>
            <p className="text-4xl font-black tracking-tight text-white sm:text-5xl">
              ENGINEERED FOR ELITE ATHLETICS
            </p>
            <p className="text-zinc-400 font-medium leading-relaxed">
              We leverage advanced client portals and data visualization tools to optimize your performance and schedule seamlessly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-card glass-card-hover p-8 rounded-2xl border border-zinc-800/80 flex flex-col justify-between">
              <div className="space-y-6">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Calendar className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white">Real-Time Class Bookings</h3>
                <p className="text-sm font-medium text-zinc-400 leading-relaxed">
                  Never miss your favorite group session. Secure class slots instantly from your customized portal with automatic occupancy limits.
                </p>
              </div>
              <div className="text-xs font-black tracking-wider uppercase text-zinc-600 mt-8">Instant Sync</div>
            </div>

            <div className="glass-card glass-card-hover p-8 rounded-2xl border border-zinc-800/80 flex flex-col justify-between">
              <div className="space-y-6">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white">Personalized Logging</h3>
                <p className="text-sm font-medium text-zinc-400 leading-relaxed">
                  Keep detailed records of active workout duration, exercise sets, and calorie metrics to fuel your circular weekly target charts.
                </p>
              </div>
              <div className="text-xs font-black tracking-wider uppercase text-zinc-600 mt-8">Visual Statistics</div>
            </div>

            <div className="glass-card glass-card-hover p-8 rounded-2xl border border-zinc-800/80 flex flex-col justify-between">
              <div className="space-y-6">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white">Elite Coaching</h3>
                <p className="text-sm font-medium text-zinc-400 leading-relaxed">
                  Train under certified specialists with years of competitive fitness background. Direct digital access to schedule one-on-ones.
                </p>
              </div>
              <div className="text-xs font-black tracking-wider uppercase text-zinc-600 mt-8">Certified Trainers</div>
            </div>
          </div>
        </div>
      </section>

      {/* Trainers Showcase */}
      <section id="trainers" className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <h2 className="text-xs font-black tracking-widest uppercase text-cyan-400">Elite Coaching</h2>
          <p className="text-4xl font-black tracking-tight text-white sm:text-5xl font-sans">
            MEET THE ELITE COACHES
          </p>
          <p className="text-zinc-400 font-medium leading-relaxed">
            Our trainers hold national certifications and decades of combined expertise in hypertrophy, yoga flow, HIIT, and flexibility.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {trainers.map((t) => (
            <div 
              key={t.id} 
              className="glass-card glass-card-hover rounded-2xl border border-zinc-800/80 overflow-hidden flex flex-col justify-between group"
            >
              {/* Avatar Placeholder with nice graphics */}
              <div className="w-full aspect-[4/5] bg-zinc-900 border-b border-zinc-800/50 flex flex-col items-center justify-center p-6 relative overflow-hidden text-center">
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent opacity-60" />
                <div className="w-20 h-20 rounded-full bg-gradient-neon text-black font-black text-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-all duration-300">
                  {t.name.split(" ").map(n => n[0]).join("")}
                </div>
                <h4 className="text-lg font-black text-white mt-4 relative z-10">{t.name}</h4>
                <span className="text-xs font-bold text-emerald-400 mt-1 relative z-10 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20">
                  {t.specialization}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between bg-zinc-950/60">
                <p className="text-xs font-medium text-zinc-400 leading-relaxed italic">
                  "{t.bio}"
                </p>
                <div className="flex items-center justify-between pt-4 mt-4 border-t border-zinc-900/80 text-xs font-bold text-zinc-500">
                  <span>Rating</span>
                  <span className="text-white flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-yellow-500 stroke-yellow-500" />
                    {t.rating.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Class Schedule Section */}
      <section id="schedule" className="py-24 bg-zinc-900/30 border-y border-zinc-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs font-black tracking-widest uppercase text-emerald-400">Interactive Preview</h2>
            <p className="text-4xl font-black tracking-tight text-white sm:text-5xl font-sans">
              LIVE WEEKLY CLASS SCHEDULE
            </p>
            <p className="text-zinc-400 font-medium leading-relaxed">
              Explore group workouts led by certified trainers. Check live slot capacity and book your spot by logging in.
            </p>
          </div>

          {/* Weekday tab toggler */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
            {days.map((day) => (
              <button
                key={day}
                onClick={() => setSelectedDayTab(day)}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold tracking-wider uppercase transition-all duration-200 border ${
                  selectedDayTab === day
                    ? "bg-gradient-neon text-black border-transparent shadow-lg shadow-emerald-500/20 font-black"
                    : "bg-zinc-900/50 border-zinc-800/80 text-zinc-400 hover:text-white hover:border-zinc-700/80"
                }`}
              >
                {day}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="text-center py-20 text-sm font-bold text-zinc-500 animate-pulse">
              Syncing schedules from the live server...
            </div>
          ) : filteredClasses.length === 0 ? (
            <div className="text-center py-20 glass-card rounded-2xl border border-zinc-850 p-8 text-zinc-500 font-bold">
              No classes scheduled for {selectedDayTab}.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredClasses.map((cls) => {
                const occupancyRate = Math.round((cls.currentBookings / cls.capacity) * 100);
                return (
                  <div 
                    key={cls.id} 
                    className="glass-card rounded-2xl border border-zinc-800/80 p-6 flex flex-col justify-between relative overflow-hidden group hover:border-emerald-500/30 transition-all duration-300"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-[10px] font-black uppercase text-zinc-400 tracking-wider">
                          {cls.time.split(" ")[0]} {/* Weekday */}
                        </span>
                        <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                          {cls.duration} Mins
                        </span>
                      </div>
                      <h4 className="text-xl font-bold text-white group-hover:text-glow-green transition-all">
                        {cls.name}
                      </h4>
                      <p className="text-xs text-zinc-400 leading-relaxed font-medium">
                        {cls.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-6 border-t border-zinc-900 space-y-4">
                      <div className="flex items-center justify-between text-xs font-semibold text-zinc-400">
                        <span>Coach: <strong className="text-white">{cls.trainer.name}</strong></span>
                        <span>{cls.time.split(" ").slice(1).join(" ")}</span>
                      </div>

                      {/* Capacity Meter */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-[10px] font-bold text-zinc-500 uppercase tracking-wide">
                          <span>Occupancy</span>
                          <span>{cls.currentBookings} / {cls.capacity} spots</span>
                        </div>
                        <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              occupancyRate >= 90 ? "bg-red-500" : occupancyRate >= 70 ? "bg-yellow-500" : "bg-emerald-500"
                            }`}
                            style={{ width: `${occupancyRate}%` }}
                          />
                        </div>
                      </div>

                      <Link 
                        href="/login"
                        className="w-full py-2.5 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-emerald-500 hover:text-black hover:border-transparent transition-all duration-200 text-center text-xs font-bold flex items-center justify-center gap-1.5"
                      >
                        Book Class Spot
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Pricing Tiers Section */}
      <section id="pricing" className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <h2 className="text-xs font-black tracking-widest uppercase text-cyan-400">Pricing Packages</h2>
          <p className="text-4xl font-black tracking-tight text-white sm:text-5xl font-sans">
            SELECT YOUR MEMBERSHIP TIER
          </p>
          <p className="text-zinc-400 font-medium leading-relaxed">
            Upgrade your level to unlock unlimited classes, certified coaching assessments, and key statistics logging.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {/* Standard Tier */}
          <div className="glass-card rounded-3xl border border-zinc-800/80 p-8 flex flex-col justify-between relative group hover:border-zinc-700/80 transition-all duration-300">
            <div className="space-y-6">
              <div>
                <span className="text-xs font-black tracking-widest uppercase text-zinc-500">Standard Plan</span>
                <div className="text-4xl font-black text-white mt-2">$49<span className="text-sm font-normal text-zinc-500">/mo</span></div>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed font-medium">
                Perfect for fitness enthusiasts wanting direct access to the main floor gym equipment and baseline workout trackers.
              </p>
              <ul className="space-y-3.5 text-xs font-semibold text-zinc-400 border-t border-zinc-900/80 pt-6">
                <li className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  Full access to all fitness machinery
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  Standard Workout Log Tracking
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  Up to 3 weekly class bookings
                </li>
                <li className="flex items-center gap-2.5 text-zinc-600">
                  <ShieldCheck className="w-4 h-4 stroke-[1.5]" />
                  Personal Coach assessment (Elite/VIP only)
                </li>
              </ul>
            </div>
            <Link 
              href="/signup" 
              className="w-full py-3.5 rounded-xl border border-zinc-850 bg-zinc-900/50 hover:bg-zinc-900 hover:border-zinc-700 font-bold transition-all text-xs text-center flex items-center justify-center mt-8"
            >
              Get Standard Access
            </Link>
          </div>

          {/* Elite Tier (Recommended/Hot) */}
          <div className="glass-card rounded-3xl border-2 border-emerald-500/50 p-8 flex flex-col justify-between relative shadow-2xl shadow-emerald-500/5 group hover:brightness-105 transition-all duration-300">
            <div className="absolute top-0 right-8 -translate-y-1/2 px-3 py-1 rounded-full bg-emerald-500 text-black text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20">
              Recommended
            </div>
            <div className="space-y-6">
              <div>
                <span className="text-xs font-black tracking-widest uppercase text-emerald-400 text-glow-green">Elite Plan</span>
                <div className="text-4xl font-black text-white mt-2">$89<span className="text-sm font-normal text-zinc-500">/mo</span></div>
              </div>
              <p className="text-xs text-zinc-350 leading-relaxed font-medium">
                Our most popular tier. Designed for clients looking to step up their performance with unlimited class bookings.
              </p>
              <ul className="space-y-3.5 text-xs font-semibold text-zinc-300 border-t border-zinc-900/80 pt-6">
                <li className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  Full access to all physical machinery
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  Standard Workout Log Tracking
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  Up to 4 weekly class bookings
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  1x Monthly Certified Trainer check-in
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  Access to locker room & recovery sauna
                </li>
              </ul>
            </div>
            <Link 
              href="/signup" 
              className="w-full py-3.5 rounded-xl bg-gradient-neon text-black font-extrabold tracking-wide shadow-lg shadow-emerald-500/20 hover:brightness-110 active:scale-95 transition-all text-xs text-center flex items-center justify-center mt-8"
            >
              Start Elite Journey
            </Link>
          </div>

          {/* VIP Tier */}
          <div className="glass-card rounded-3xl border border-zinc-800/80 p-8 flex flex-col justify-between relative group hover:border-zinc-700/80 transition-all duration-300">
            <div className="space-y-6">
              <div>
                <span className="text-xs font-black tracking-widest uppercase text-cyan-400 text-glow-cyan">VIP Premium</span>
                <div className="text-4xl font-black text-white mt-2">$149<span className="text-sm font-normal text-zinc-500">/mo</span></div>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed font-medium">
                The ultimate experience. VIP grants all recovery protocols, 24/7 dedicated coach, and unlimited group training slots.
              </p>
              <ul className="space-y-3.5 text-xs font-semibold text-zinc-400 border-t border-zinc-900/80 pt-6">
                <li className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  24/7 full gym & premium facility access
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  Unlimited class bookings & priority queues
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  Dedicated 24/7 Coach communication
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  Locker room, recovery sauna & ice bath access
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  Complementary workout towels & drinks bar
                </li>
              </ul>
            </div>
            <Link 
              href="/signup" 
              className="w-full py-3.5 rounded-xl border border-zinc-850 bg-zinc-900/50 hover:bg-zinc-900 hover:border-zinc-700 font-bold transition-all text-xs text-center flex items-center justify-center mt-8"
            >
              Secure VIP Pass
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-zinc-900/80 bg-zinc-950 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-neon rounded-lg text-black">
              <Dumbbell className="w-4 h-4 stroke-[2.5]" />
            </div>
            <span className="text-lg font-black tracking-wider uppercase text-white">
              Pulse<span className="text-emerald-400">Fit</span>
            </span>
          </div>
          <span className="text-xs font-semibold text-zinc-600">
            © {new Date().getFullYear()} PulseFit Labs Inc. Designed for elite athletes. All rights reserved.
          </span>
          <div className="flex items-center gap-6 text-xs font-semibold text-zinc-500">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
