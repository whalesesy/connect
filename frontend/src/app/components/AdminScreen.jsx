import { useState, useEffect } from "react";
import { Shield, Users, Compass, CheckCircle, XCircle, Clock, Check, AlertCircle } from "lucide-react";
import { api } from "../services/api";

export function AdminScreen() {
  const [stats, setStats] = useState(null);
  const [pendingAlumni, setPendingAlumni] = useState([]);
  const [pendingOpps, setPendingOpps] = useState([]);
  const [activeTab, setActiveTab] = useState("alumni"); // "alumni" or "opportunities"
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actioningId, setActioningId] = useState(null);

  const fetchAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, alumniData, oppsData] = await Promise.all([
        api.get("/admin/analytics"),
        api.get("/admin/alumni/pending"),
        api.get("/admin/opportunities/pending")
      ]);
      setStats(statsData);
      setPendingAlumni(alumniData || []);
      setPendingOpps(oppsData || []);
    } catch (err) {
      console.error("Failed to load admin data:", err);
      setError("Unable to access administrator dashboard. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleVerifyAlumni = async (id, status) => {
    setActioningId(id);
    try {
      await api.patch(`/admin/alumni/verify/${id}`, { status });
      // Refresh state
      setPendingAlumni((prev) => prev.filter((item) => item._id !== id));
      // Re-fetch analytics
      const updatedStats = await api.get("/admin/analytics");
      setStats(updatedStats);
    } catch (err) {
      console.error("Failed to moderate alumni:", err);
      alert("Error processing verification update.");
    } finally {
      setActioningId(null);
    }
  };

  const handleApproveOpportunity = async (id, approved) => {
    setActioningId(id);
    try {
      await api.patch(`/admin/opportunities/approve/${id}`, { approved });
      // Refresh state
      setPendingOpps((prev) => prev.filter((item) => item._id !== id));
      // Re-fetch analytics
      const updatedStats = await api.get("/admin/analytics");
      setStats(updatedStats);
    } catch (err) {
      console.error("Failed to moderate opportunity:", err);
      alert("Error processing opportunity moderation.");
    } finally {
      setActioningId(null);
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <div className="w-8 h-8 rounded-full border-4 border-[#002868] border-t-transparent animate-spin" />
        <p className="text-xs font-bold text-slate-500">Loading Admin Dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 flex flex-col items-center justify-center text-center gap-4 py-20">
        <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center">
          <AlertCircle size={24} />
        </div>
        <p className="text-sm font-bold text-slate-700">{error}</p>
        <button
          onClick={fetchAdminData}
          className="px-4 py-2 bg-[#002868] text-white font-bold text-xs rounded-xl"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Top Welcome Card */}
      <div className="p-5 rounded-3xl text-white shadow-md relative overflow-hidden" style={{ background: "linear-gradient(135deg, #002868, #003fa5)" }}>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1.5">
            <Shield size={16} className="text-[#C9A227]" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#C9A227]">System Moderation</span>
          </div>
          <h2 className="text-lg font-black leading-snug">Administrator Control Panel</h2>
          <p className="text-[11px] text-white/70 leading-relaxed mt-1 font-medium">
            Manage user verifications, approve community opportunity posts, and analyze engagement metrics.
          </p>
        </div>
        <div className="absolute right-[-20px] bottom-[-20px] opacity-10 text-white select-none pointer-events-none">
          <Shield size={140} />
        </div>
      </div>

      {/* Analytics Grid */}
      {stats && (
        <div className="grid grid-cols-2 gap-3 shrink-0">
          <div className="p-3 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-blue-50 text-[#002868]">
              <Users size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Students</p>
              <p className="text-base font-black text-slate-800 leading-none mt-1">{stats.users?.students || 0}</p>
            </div>
          </div>

          <div className="p-3 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-amber-50 text-[#C9A227]">
              <CheckCircle size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Verified Alumni</p>
              <p className="text-base font-black text-slate-800 leading-none mt-1">{stats.users?.verifiedAlumni || 0}</p>
            </div>
          </div>

          <div className="p-3 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-yellow-50 text-yellow-600">
              <Clock size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pending Alumni</p>
              <p className="text-base font-black text-slate-800 leading-none mt-1">{stats.users?.pendingAlumni || 0}</p>
            </div>
          </div>

          <div className="p-3 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-emerald-50 text-emerald-600">
              <Compass size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pending Opps</p>
              <p className="text-base font-black text-slate-800 leading-none mt-1">{stats.opportunities?.pending || 0}</p>
            </div>
          </div>
        </div>
      )}

      {/* View Switcher Tabs */}
      <div className="flex bg-slate-100 rounded-xl p-1 shrink-0">
        <button
          onClick={() => setActiveTab("alumni")}
          className="flex-1 py-2 text-xs rounded-lg transition-all font-bold relative"
          style={{
            background: activeTab === "alumni" ? "#ffffff" : "transparent",
            color: activeTab === "alumni" ? "#002868" : "#5a6a8a",
            boxShadow: activeTab === "alumni" ? "0 1px 3px rgba(0,0,0,0.05)" : "none"
          }}
        >
          Alumni Accounts ({pendingAlumni.length})
          {pendingAlumni.length > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-yellow-500" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("opportunities")}
          className="flex-1 py-2 text-xs rounded-lg transition-all font-bold relative"
          style={{
            background: activeTab === "opportunities" ? "#ffffff" : "transparent",
            color: activeTab === "opportunities" ? "#002868" : "#5a6a8a",
            boxShadow: activeTab === "opportunities" ? "0 1px 3px rgba(0,0,0,0.05)" : "none"
          }}
        >
          Opportunities ({pendingOpps.length})
          {pendingOpps.length > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#002868]" />
          )}
        </button>
      </div>

      {/* Moderation List Section */}
      <div className="flex flex-col gap-3">
        {activeTab === "alumni" ? (
          pendingAlumni.length === 0 ? (
            <div className="p-8 bg-white border border-slate-100 rounded-2xl flex flex-col items-center justify-center text-center gap-2">
              <CheckCircle size={32} className="text-emerald-500" />
              <p className="text-xs font-bold text-slate-700">All caught up!</p>
              <p className="text-[10px] text-slate-400">No alumni accounts require manual verification at this time.</p>
            </div>
          ) : (
            pendingAlumni.map((member) => (
              <div key={member._id} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={member.profilePicture || "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=80&h=80&fit=crop"}
                    alt={`${member.firstName} ${member.lastName}`}
                    className="w-10 h-10 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-black text-slate-800">{member.firstName} {member.lastName}</h4>
                    <p className="text-[10px] text-[#002868] font-bold mt-0.5">{member.email}</p>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl flex flex-col gap-1.5 text-[10px] text-slate-500 font-medium">
                  <p><strong>School:</strong> {member.alumniDetails?.school || "N/A"}</p>
                  <p><strong>Department:</strong> {member.alumniDetails?.department || "N/A"}</p>
                  <p><strong>Degree:</strong> {member.alumniDetails?.degreeProgram || "N/A"}</p>
                  <p><strong>Graduation Year:</strong> {member.alumniDetails?.graduationYear || "N/A"}</p>
                  <p><strong>Occupation:</strong> {member.alumniDetails?.occupation || "N/A"} at {member.alumniDetails?.company || "N/A"}</p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleVerifyAlumni(member._id, "verified")}
                    disabled={actioningId === member._id}
                    className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-[10px] font-bold transition-all flex items-center justify-center gap-1"
                  >
                    <Check size={12} /> Approve Account
                  </button>
                  <button
                    onClick={() => handleVerifyAlumni(member._id, "rejected")}
                    disabled={actioningId === member._id}
                    className="py-2 px-3 border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 rounded-xl text-[10px] font-bold transition-all flex items-center justify-center"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )
        ) : (
          pendingOpps.length === 0 ? (
            <div className="p-8 bg-white border border-slate-100 rounded-2xl flex flex-col items-center justify-center text-center gap-2">
              <CheckCircle size={32} className="text-[#002868]" />
              <p className="text-xs font-bold text-slate-700">All opportunities reviewed!</p>
              <p className="text-[10px] text-slate-400">No community-posted opportunities are currently pending moderation.</p>
            </div>
          ) : (
            pendingOpps.map((opp) => (
              <div key={opp._id} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm flex flex-col gap-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wider" style={{ background: "#f0f4ff", color: "#002868" }}>
                      {opp.type}
                    </span>
                    <span className="text-[9px] text-slate-400 font-bold">
                      By {opp.createdBy?.firstName} {opp.createdBy?.lastName}
                    </span>
                  </div>
                  <h4 className="text-xs font-black text-slate-800 mt-1.5 leading-snug">{opp.title}</h4>
                  <p className="text-[10px] text-slate-400 font-bold mt-0.5">{opp.company} · {opp.location}</p>
                </div>

                <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                  {opp.description}
                </p>

                {opp.requirements && opp.requirements.length > 0 && (
                  <div className="flex gap-1 flex-wrap">
                    {opp.requirements.map((reqStr) => (
                      <span key={reqStr} className="px-2 py-0.5 rounded bg-slate-100 text-slate-500 text-[8px] font-bold">
                        {reqStr}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex gap-2 border-t pt-3 mt-1">
                  <button
                    onClick={() => handleApproveOpportunity(opp._id, true)}
                    disabled={actioningId === opp._id}
                    className="flex-1 py-2 bg-[#002868] hover:bg-[#003fa5] disabled:opacity-50 text-white rounded-xl text-[10px] font-bold transition-all flex items-center justify-center gap-1"
                  >
                    <Check size={12} /> Approve Post
                  </button>
                  <button
                    onClick={() => handleApproveOpportunity(opp._id, false)}
                    disabled={actioningId === opp._id}
                    className="py-2 px-3 border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 rounded-xl text-[10px] font-bold transition-all flex items-center justify-center"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )
        )}
      </div>
    </div>
  );
}
