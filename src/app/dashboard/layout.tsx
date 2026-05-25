"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { 
  Dumbbell, 
  LayoutDashboard, 
  Users, 
  Calendar, 
  LogOut, 
  Menu, 
  X, 
  Bell, 
  Activity, 
  TrendingUp, 
  History,
  Loader2
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  membershipType: string;
  membershipStatus: string;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        if (!res.ok) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        setUser(data.user);
      } catch (err) {
        console.error("Auth check failed:", err);
        router.push("/login");
      } finally {
        setIsLoading(false);
      }
    }
    checkAuth();
  }, [router]);

  async function handleLogout() {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        router.push("/login");
        router.refresh();
      }
    } catch (err) {
      console.error("Logout failed:", err);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-zinc-400">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mb-4" />
        <span className="text-sm font-bold tracking-widest uppercase">
          Initializing Secure Session...
        </span>
      </div>
    );
  }

  if (!user) return null;

  const isAdmin = user.role === "ADMIN";

  // Role specific menu items
  const adminMenuItems = [
    { name: "Overview", path: "/dashboard/admin", icon: LayoutDashboard },
    { name: "Members Database", path: "/dashboard/admin/members", icon: Users },
    { name: "Class Scheduler", path: "/dashboard/admin/classes", icon: Calendar },
  ];

  const memberMenuItems = [
    { name: "My Performance", path: "/dashboard/member", icon: Activity },
    { name: "Book Workouts", path: "/dashboard/member/book", icon: Calendar },
    { name: "My Workout Logs", path: "/dashboard/member/logs", icon: History },
  ];

  const menuItems = isAdmin ? adminMenuItems : memberMenuItems;

  return (
    <div className="min-h-screen bg-zinc-950 flex font-sans text-zinc-200">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-72 bg-zinc-950 border-r border-zinc-900 shrink-0">
        <div className="p-6 border-b border-zinc-900 flex items-center gap-3">
          <div className="p-2 bg-gradient-neon rounded-lg text-black">
            <Dumbbell className="w-5 h-5 stroke-[2.5]" />
          </div>
          <span className="text-xl font-black tracking-wider uppercase bg-gradient-neon bg-clip-text text-transparent">
            PulseFit
          </span>
        </div>

        {/* Profile Card Summary */}
        <div className="p-6 border-b border-zinc-900 space-y-2">
          <div className="text-sm font-bold text-white leading-none truncate">{user.name}</div>
          <div className="text-xs font-semibold text-zinc-500 leading-none truncate">{user.email}</div>
          <div className="flex items-center gap-2 pt-2">
            <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider ${
              isAdmin 
                ? "bg-purple-500/10 border border-purple-500/30 text-purple-400"
                : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
            }`}>
              {user.role}
            </span>
            {!isAdmin && (
              <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider ${
                user.membershipStatus === "ACTIVE"
                  ? "bg-cyan-500/10 border border-cyan-500/30 text-cyan-400"
                  : "bg-red-500/10 border border-red-500/30 text-red-400"
              }`}>
                {user.membershipType} : {user.membershipStatus}
              </span>
            )}
          </div>
        </div>

        {/* Menu Navigation */}
        <nav className="flex-1 p-6 space-y-2">
          {menuItems.map((item) => {
            const isActive = pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3.5 px-4.5 py-3.5 rounded-xl text-sm font-semibold tracking-wide transition-all ${
                  isActive
                    ? "bg-gradient-neon text-black font-extrabold shadow-lg shadow-emerald-500/10"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900/50"
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Logout button */}
        <div className="p-6 border-t border-zinc-900">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4.5 py-3.5 rounded-xl text-sm font-semibold text-zinc-400 hover:text-red-400 hover:bg-red-500/5 hover:border hover:border-red-500/10 transition-all cursor-pointer"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            Sign Out Session
          </button>
        </div>
      </aside>

      {/* Sidebar - Mobile Drawer */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden">
          <aside className="w-72 h-full bg-zinc-950 border-r border-zinc-900 flex flex-col">
            <div className="p-6 border-b border-zinc-900 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-neon rounded-lg text-black">
                  <Dumbbell className="w-5 h-5 stroke-[2.5]" />
                </div>
                <span className="text-xl font-black tracking-wider uppercase bg-gradient-neon bg-clip-text text-transparent">
                  PulseFit
                </span>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 border-b border-zinc-900 space-y-2">
              <div className="text-sm font-bold text-white truncate">{user.name}</div>
              <div className="text-xs font-semibold text-zinc-500 truncate">{user.email}</div>
              <div className="flex items-center gap-2 pt-2">
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-black uppercase tracking-wider">
                  {user.role}
                </span>
              </div>
            </div>

            <nav className="flex-1 p-6 space-y-2">
              {menuItems.map((item) => {
                const isActive = pathname === item.path;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`flex items-center gap-3.5 px-4.5 py-3.5 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? "bg-gradient-neon text-black font-extrabold shadow-lg shadow-emerald-500/15"
                        : "text-zinc-400 hover:text-white hover:bg-zinc-900/50"
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="p-6 border-t border-zinc-900">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4.5 py-3.5 rounded-xl text-sm font-semibold text-zinc-400 hover:text-red-400 hover:bg-red-500/5 transition-all"
              >
                <LogOut className="w-5 h-5 shrink-0" />
                Sign Out Session
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Panel Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="h-20 bg-zinc-950/40 backdrop-blur-md border-b border-zinc-900 px-6 lg:px-10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-lg lg:text-xl font-black text-white tracking-tight uppercase">
              {menuItems.find(m => pathname === m.path)?.name || "Dashboard"}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Ambient indicator */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-[10px] font-black uppercase tracking-wider text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              Live Sync Active
            </div>

            {/* Notification bell */}
            <div className="relative">
              <button className="p-2.5 rounded-xl border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors">
                <Bell className="w-4 h-4" />
              </button>
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-zinc-950" />
            </div>
          </div>
        </header>

        {/* Content body wrapper */}
        <main className="flex-1 p-6 lg:p-10 max-w-7xl w-full mx-auto space-y-10">
          {children}
        </main>
      </div>
    </div>
  );
}
