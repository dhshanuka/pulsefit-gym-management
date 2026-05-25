"use client";

import { useEffect, useState } from "react";
import { 
  Search, 
  Filter, 
  ChevronDown, 
  UserCheck, 
  UserMinus, 
  UserX,
  CreditCard,
  Mail,
  Calendar,
  Loader2,
  Check
} from "lucide-react";

interface Member {
  id: string;
  name: string;
  email: string;
  membershipType: string;
  membershipStatus: string;
  createdAt: string;
}

export default function AdminMembers() {
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);

  async function fetchMembers() {
    try {
      const res = await fetch("/api/members");
      if (res.ok) {
        const data = await res.json();
        setMembers(data.members || []);
      }
    } catch (err) {
      console.error("Error fetching members:", err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchMembers();
  }, []);

  async function handleUpdate(userId: string, updates: { membershipType?: string; membershipStatus?: string }) {
    setUpdatingId(userId);
    try {
      const res = await fetch("/api/members", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...updates }),
      });

      if (res.ok) {
        // Optimistic UI or simple re-fetch
        fetchMembers();
      }
    } catch (err) {
      console.error("Failed to update member:", err);
    } finally {
      setUpdatingId(null);
      setActiveDropdownId(null);
    }
  }

  const filteredMembers = members.filter((m) => {
    const matchesSearch = 
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      m.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = 
      statusFilter === "ALL" || 
      m.membershipStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8">
      {/* Top Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch">
        <div className="flex-1 relative max-w-md">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-zinc-500" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-zinc-900 bg-zinc-900/50 text-white placeholder-zinc-500 text-sm font-semibold focus:outline-none focus:border-emerald-500/50 transition-all duration-200"
          />
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {["ALL", "ACTIVE", "INACTIVE", "SUSPENDED"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold tracking-wider uppercase border transition-all ${
                statusFilter === status
                  ? "bg-gradient-neon text-black border-transparent font-black shadow-lg shadow-emerald-500/10"
                  : "bg-zinc-900/50 border-zinc-900 text-zinc-400 hover:text-white"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Members Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="p-16 glass-card rounded-2xl text-center font-bold text-zinc-500 border border-zinc-900">
          No members found matching the current search parameters.
        </div>
      ) : (
        <div className="glass-card rounded-2xl border border-zinc-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-900 bg-zinc-950/40 text-xs font-bold text-zinc-500 uppercase tracking-widest">
                  <th className="p-6">Member Profile</th>
                  <th className="p-6">Subscription Tier</th>
                  <th className="p-6">Status Details</th>
                  <th className="p-6">Join Date</th>
                  <th className="p-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 text-sm font-semibold text-zinc-300">
                {filteredMembers.map((m) => (
                  <tr key={m.id} className="hover:bg-zinc-900/30 transition-colors">
                    {/* Name / Email */}
                    <td className="p-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-zinc-800 text-white font-black flex items-center justify-center border border-zinc-700/50 text-xs uppercase">
                          {m.name.split(" ").map(n => n[0]).join("")}
                        </div>
                        <div>
                          <div className="font-bold text-white">{m.name}</div>
                          <div className="text-xs font-medium text-zinc-500 flex items-center gap-1 mt-0.5">
                            <Mail className="w-3.5 h-3.5 shrink-0" /> {m.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Membership Type */}
                    <td className="p-6">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-zinc-500" />
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                          m.membershipType === "VIP" ? "bg-purple-500/10 border border-purple-500/20 text-purple-400" :
                          m.membershipType === "ELITE" ? "bg-cyan-500/10 border border-cyan-500/20 text-cyan-400" :
                          m.membershipType === "STANDARD" ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" :
                          "bg-zinc-800 text-zinc-500"
                        }`}>
                          {m.membershipType}
                        </span>
                      </div>
                    </td>

                    {/* Status details */}
                    <td className="p-6">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border ${
                        m.membershipStatus === "ACTIVE"
                          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 text-glow-green"
                          : m.membershipStatus === "SUSPENDED"
                          ? "bg-red-500/10 border-red-500/30 text-red-400"
                          : "bg-zinc-800/80 border-zinc-750 text-zinc-500"
                      }`}>
                        {m.membershipStatus}
                      </span>
                    </td>

                    {/* Join Date */}
                    <td className="p-6">
                      <div className="text-zinc-500 text-xs font-semibold flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(m.createdAt).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </div>
                    </td>

                    {/* Actions Menu */}
                    <td className="p-6 text-right relative">
                      {updatingId === m.id ? (
                        <Loader2 className="w-5 h-5 text-emerald-500 animate-spin ml-auto" />
                      ) : (
                        <div className="flex items-center justify-end gap-2">
                          {/* Quick change status action buttons */}
                          {m.membershipStatus !== "ACTIVE" && (
                            <button
                              onClick={() => handleUpdate(m.id, { membershipStatus: "ACTIVE" })}
                              title="Activate Member"
                              className="p-2 rounded-lg border border-zinc-800 hover:border-emerald-500/40 text-zinc-500 hover:text-emerald-400 hover:bg-emerald-500/5 transition-all"
                            >
                              <UserCheck className="w-4 h-4" />
                            </button>
                          )}
                          {m.membershipStatus === "ACTIVE" && (
                            <button
                              onClick={() => handleUpdate(m.id, { membershipStatus: "SUSPENDED" })}
                              title="Suspend Member"
                              className="p-2 rounded-lg border border-zinc-800 hover:border-red-500/40 text-zinc-500 hover:text-red-400 hover:bg-red-500/5 transition-all"
                            >
                              <UserMinus className="w-4 h-4" />
                            </button>
                          )}

                          {/* Quick Upgrade/Downgrade selector dropdown */}
                          <div className="relative">
                            <button
                              onClick={() => setActiveDropdownId(activeDropdownId === m.id ? null : m.id)}
                              className="px-3 py-1.5 rounded-lg border border-zinc-800 hover:border-zinc-750 hover:bg-zinc-900 text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
                            >
                              Tier <ChevronDown className="w-3 h-3" />
                            </button>

                            {activeDropdownId === m.id && (
                              <div className="absolute right-0 mt-2 w-40 rounded-xl bg-zinc-950 border border-zinc-900 shadow-2xl p-2 z-50 text-left space-y-1">
                                {["STANDARD", "ELITE", "VIP"].map((tier) => (
                                  <button
                                    key={tier}
                                    onClick={() => handleUpdate(m.id, { membershipType: tier })}
                                    className={`w-full px-3 py-2 rounded-lg text-xs font-bold tracking-wide flex items-center justify-between text-zinc-400 hover:text-white hover:bg-zinc-900 ${
                                      m.membershipType === tier ? "text-emerald-400 bg-zinc-900/30" : ""
                                    }`}
                                  >
                                    {tier}
                                    {m.membershipType === tier && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
