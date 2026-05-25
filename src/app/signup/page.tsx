"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Dumbbell, Eye, EyeOff, Loader2 } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !email || !password) {
      setError("Please fill in all fields");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }
    setError("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Signup failed");
      }

      // Success -> Redirect to dashboard
      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6 relative font-sans selection:bg-emerald-500 selection:text-black">
      {/* Glow backgrounds */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[350px] h-[350px] bg-emerald-500/5 rounded-full blur-[90px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 space-y-8">
        {/* Branding header */}
        <Link href="/" className="flex flex-col items-center gap-3 group text-center">
          <div className="p-3 bg-gradient-neon rounded-2xl text-black shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-all duration-300">
            <Dumbbell className="w-7 h-7 stroke-[2.5]" />
          </div>
          <span className="text-3xl font-black tracking-wider uppercase bg-gradient-neon bg-clip-text text-transparent">
            PulseFit
          </span>
          <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
            Elite Athletics Portal
          </span>
        </Link>

        {/* Card Form */}
        <div className="glass-card rounded-3xl border border-zinc-800/80 p-8 shadow-2xl">
          <h2 className="text-2xl font-black text-white text-center mb-6">
            Create Account
          </h2>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold leading-relaxed">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-black tracking-wider uppercase text-zinc-400">
                Full Name
              </label>
              <input
                type="text"
                required
                disabled={isLoading}
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl border border-zinc-800 bg-zinc-900/50 text-white placeholder-zinc-500 text-sm font-semibold focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition-all duration-200"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black tracking-wider uppercase text-zinc-400">
                Email Address
              </label>
              <input
                type="email"
                required
                disabled={isLoading}
                placeholder="jane@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl border border-zinc-800 bg-zinc-900/50 text-white placeholder-zinc-500 text-sm font-semibold focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition-all duration-200"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-black tracking-wider uppercase text-zinc-400">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  {showPassword ? (
                    <span className="flex items-center gap-1"><EyeOff className="w-3.5 h-3.5" /> Hide</span>
                  ) : (
                    <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> Show</span>
                  )}
                </button>
              </div>
              <input
                type={showPassword ? "text" : "password"}
                required
                disabled={isLoading}
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl border border-zinc-800 bg-zinc-900/50 text-white placeholder-zinc-500 text-sm font-semibold focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition-all duration-200"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 mt-2 rounded-xl bg-gradient-neon text-black font-extrabold tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 hover:brightness-110 active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Register Member"
              )}
            </button>
          </form>
        </div>

        {/* Footer redirection */}
        <p className="text-center text-xs font-semibold text-zinc-500">
          Already have an account?{" "}
          <Link href="/login" className="text-emerald-400 hover:text-emerald-300 font-bold transition-colors">
            Sign In Instead
          </Link>
        </p>
      </div>
    </div>
  );
}
