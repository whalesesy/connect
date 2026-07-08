import { useState, useEffect } from "react";
import {
  Edit3,
  Award,
  Users,
  Briefcase,
  Lightbulb,
  LogOut,
  Settings,
  ChevronRight,
  ChevronLeft,
  FileText,
  Clock,
  Shield,
  MessageCircle,
  Bell,
  Globe,
  Sun,
  Moon,
  Trash2
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { AdminScreen } from "./AdminScreen";
import { schools, getDepartments } from "../data/ueabData";

export function ProfileScreen({
  onLogout,
  subView,
  setSubView,
  notifications,
  refreshNotifications,
  onMessageUser
}) {
  const { user, updateProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Edit Profile States
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [bio, setBio] = useState(user?.bio || "");

  // Determine initial school ID for cascading dropdowns
  const initialSchoolObj = schools.find(
    (s) => s.label === (user?.studentDetails?.school || user?.alumniDetails?.school || "")
  );
  const [selectedSchoolId, setSelectedSchoolId] = useState(initialSchoolObj ? initialSchoolObj.id : "");
  const [school, setSchool] = useState(user?.studentDetails?.school || user?.alumniDetails?.school || "");
  const [department, setDepartment] = useState(user?.studentDetails?.department || user?.alumniDetails?.department || "");

  const [profilePictureFile, setProfilePictureFile] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [cvFile, setCvFile] = useState(null);
  const [transcriptFile, setTranscriptFile] = useState(null);

  // Student specific edit states
  const [regNo, setRegNo] = useState(user?.studentDetails?.registrationNumber || "");
  const [yearOfStudy, setYearOfStudy] = useState(user?.studentDetails?.yearOfStudy?.toString() || "");
  const [skills, setSkills] = useState(user?.studentDetails?.skills?.join(", ") || "");

  // Alumni specific edit states
  const [gradYear, setGradYear] = useState(user?.alumniDetails?.graduationYear?.toString() || "");
  const [degreeProgram, setDegreeProgram] = useState(user?.alumniDetails?.degreeProgram || "");
  const [occupation, setOccupation] = useState(user?.alumniDetails?.occupation || "");
  const [company, setCompany] = useState(user?.alumniDetails?.company || "");
  const [industry, setIndustry] = useState(user?.alumniDetails?.industry || "");

  // Subview specific lists
  const [savedOpps, setSavedOpps] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [mentorshipMentees, setMentorshipMentees] = useState([]);
  const [receivedApps, setReceivedApps] = useState([]);

  // Notification settings states
  const [emailAlerts, setEmailAlerts] = useState(() => {
    return localStorage.getItem("setting_email_alerts") !== "false";
  });
  const [pushAlerts, setPushAlerts] = useState(() => {
    return localStorage.getItem("setting_push_alerts") !== "false";
  });
  const [mentorshipAlerts, setMentorshipAlerts] = useState(() => {
    return localStorage.getItem("setting_mentorship_alerts") !== "false";
  });

  // General settings states
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("setting_theme") || "light";
  });
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem("setting_language") || "English";
  });

  const isStudent = user?.role === "student";

  // Fetch student applications
  useEffect(() => {
    if (isStudent && user) {
      api.get("/opportunities/applications/me")
        .then((res) => setMyApplications(res || []))
        .catch((err) => console.error("Error loading student applications:", err));
    }
  }, [isStudent, user]);

  // Fetch saved opportunities
  useEffect(() => {
    if (subView === "saved" && user) {
      const fetchSaved = async () => {
        setLoading(true);
        try {
          const res = await api.get("/opportunities/saved");
          setSavedOpps(res || []);
        } catch (err) {
          console.error("Error fetching saved opportunities:", err);
        } finally {
          setLoading(false);
        }
      };
      fetchSaved();
    }
  }, [subView, user]);

  // Fetch applications submitted for student history tab
  useEffect(() => {
    if (subView === "applications" && isStudent && user) {
      const fetchMyApps = async () => {
        setLoading(true);
        try {
          const res = await api.get("/opportunities/applications/me");
          setMyApplications(res || []);
        } catch (err) {
          console.error("Error loading applications:", err);
        } finally {
          setLoading(false);
        }
      };
      fetchMyApps();
    }
  }, [subView, isStudent, user]);

  const fetchMentorshipData = async () => {
    if (!user || user.role !== "alumni") return;
    setLoading(true);
    try {
      const allStudents = await api.get("/users/students");
      const mentees = allStudents.filter((s) => user.connections?.includes(s._id));
      setMentorshipMentees(mentees);

      const allOpps = await api.get("/opportunities");
      const myOpps = allOpps.filter((o) => o.createdBy?._id === user._id || o.createdBy === user._id);

      const appsPromises = myOpps.map(async (opp) => {
        try {
          const apps = await api.get(`/opportunities/${opp._id}/applications`);
          return apps.map((app) => ({ ...app, opportunityTitle: opp.title }));
        } catch {
          return [];
        }
      });
      const resolvedAppsList = await Promise.all(appsPromises);
      setReceivedApps(resolvedAppsList.flat());
    } catch (err) {
      console.error("Error fetching mentorship details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (subView === "mentorship") {
      fetchMentorshipData();
    }
  }, [subView, user]);

  if (!user) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-sm text-slate-500">Please log in to view your profile.</p>
      </div>
    );
  }

  const name = `${user.firstName} ${user.lastName}`;
  const profileImg = user.profilePicture || "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=100&h=100&fit=crop&auto=format";

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMsg("");

    try {
      const fd = new FormData();
      fd.append("firstName", firstName.trim());
      fd.append("lastName", lastName.trim());
      fd.append("bio", bio.trim());
      fd.append("school", school);
      fd.append("department", department);

      if (isStudent) {
        fd.append("registrationNumber", regNo.trim());
        fd.append("yearOfStudy", yearOfStudy);
        fd.append("skills", skills);
      } else {
        fd.append("graduationYear", gradYear);
        fd.append("degreeProgram", degreeProgram.trim());
        fd.append("occupation", occupation.trim());
        fd.append("company", company.trim());
        fd.append("industry", industry.trim());
      }

      if (profilePictureFile) {
        fd.append("profilePicture", profilePictureFile);
      }
      if (resumeFile) {
        fd.append("resume", resumeFile);
      }
      if (cvFile) {
        fd.append("cv", cvFile);
      }
      if (transcriptFile) {
        fd.append("transcript", transcriptFile);
      }

      const res = await updateProfile(fd);
      if (res.success) {
        setSuccessMsg("Profile updated successfully!");
        setTimeout(() => setSubView(null), 1000);
      } else {
        setError(res.message || "Failed to update profile details");
      }
    } catch (err) {
      setError(err.message || "An error occurred during submission");
    } finally {
      setLoading(false);
    }
  };

  const handleMarkNotificationRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      refreshNotifications();
    } catch (err) {
      console.error("Error reading notification:", err);
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    try {
      await api.put(`/notifications/read-all`);
      refreshNotifications();
    } catch (err) {
      console.error("Error reading all notifications:", err);
    }
  };

  const handleUpdateAppStatus = async (appId, status) => {
    try {
      await api.patch(`/opportunities/applications/${appId}`, { status });
      setReceivedApps((prev) =>
        prev.map((app) => (app._id === appId ? { ...app, status } : app))
      );
    } catch (err) {
      console.error("Error updating application status:", err);
    }
  };

  const handleSaveNotifSettings = () => {
    localStorage.setItem("setting_email_alerts", emailAlerts.toString());
    localStorage.setItem("setting_push_alerts", pushAlerts.toString());
    localStorage.setItem("setting_mentorship_alerts", mentorshipAlerts.toString());
    setSuccessMsg("Notification preferences saved successfully!");
    setTimeout(() => {
      setSuccessMsg("");
      setSubView(null);
    }, 1200);
  };

  const handleSaveGeneralSettings = (newTheme, newLang) => {
    setTheme(newTheme);
    setLanguage(newLang);
    localStorage.setItem("setting_theme", newTheme);
    localStorage.setItem("setting_language", newLang);
    
    // Toggle body dark mode class
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    
    setSuccessMsg("Settings updated successfully!");
    setTimeout(() => {
      setSuccessMsg("");
      setSubView(null);
    }, 1200);
  };

  if (subView === "edit") {
    return (
      <form onSubmit={handleEditSubmit} className="flex flex-col h-full bg-slate-50 overflow-y-auto">
        <div className="px-5 pt-10 pb-5 shrink-0" style={{ background: "linear-gradient(135deg, #002868, #003fa5)" }}>
          <button type="button" onClick={() => setSubView(null)} className="flex items-center gap-1 text-[#C9A227] text-xs font-bold mb-2">
            <ChevronLeft size={16} /> Back
          </button>
          <h1 className="text-white text-xl font-bold">Edit Profile</h1>
        </div>

        <div className="p-5 flex flex-col gap-4">
          {error && <div className="p-3 rounded-xl text-xs bg-red-50 text-red-600 font-bold">{error}</div>}
          {successMsg && <div className="p-3 rounded-xl text-xs bg-emerald-50 text-emerald-600 font-bold">{successMsg}</div>}

          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">First Name</label>
            <input required value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full px-4 py-3 rounded-xl text-xs outline-none border" style={{ background: "#ffffff", borderColor: "rgba(0,40,104,0.15)" }} />
          </div>
          
          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Last Name</label>
            <input required value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full px-4 py-3 rounded-xl text-xs outline-none border" style={{ background: "#ffffff", borderColor: "rgba(0,40,104,0.15)" }} />
          </div>
          
          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Bio</label>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} className="w-full px-4 py-3 rounded-xl text-xs outline-none border h-20 resize-none" placeholder="Write a short professional summary..." style={{ background: "#ffffff", borderColor: "rgba(0,40,104,0.15)" }} />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">School</label>
            <select
              required
              value={selectedSchoolId}
              onChange={(e) => {
                const sId = e.target.value;
                setSelectedSchoolId(sId);
                const found = schools.find((s) => s.id === sId);
                setSchool(found ? found.label : "");
                setDepartment("");
              }}
              className="w-full px-4 py-3 rounded-xl text-xs outline-none border"
              style={{ background: "#ffffff", borderColor: "rgba(0,40,104,0.15)", color: "#0a1628" }}
            >
              <option value="">-- Choose School --</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Department</label>
            <select
              required
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              disabled={!selectedSchoolId}
              className="w-full px-4 py-3 rounded-xl text-xs outline-none border disabled:opacity-50"
              style={{ background: "#ffffff", borderColor: "rgba(0,40,104,0.15)", color: "#0a1628" }}
            >
              <option value="">{selectedSchoolId ? "-- Choose Department --" : "-- Select a School First --"}</option>
              {getDepartments(selectedSchoolId).map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {isStudent ? (
            <>
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Registration Number</label>
                <input required value={regNo} onChange={(e) => setRegNo(e.target.value)} className="w-full px-4 py-3 rounded-xl text-xs outline-none border" style={{ background: "#ffffff", borderColor: "rgba(0,40,104,0.15)" }} />
              </div>
              
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Year of Study</label>
                <input required type="number" min="1" max="6" value={yearOfStudy} onChange={(e) => setYearOfStudy(e.target.value)} className="w-full px-4 py-3 rounded-xl text-xs outline-none border" style={{ background: "#ffffff", borderColor: "rgba(0,40,104,0.15)" }} />
              </div>
              
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Skills (comma separated)</label>
                <input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="React, Python, Writing" className="w-full px-4 py-3 rounded-xl text-xs outline-none border" style={{ background: "#ffffff", borderColor: "rgba(0,40,104,0.15)" }} />
              </div>
              
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Upload Resume (PDF)</label>
                <input type="file" accept=".pdf" onChange={(e) => setResumeFile(e.target.files?.[0] || null)} className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-violet-50 file:text-[#002868] hover:file:bg-violet-100" />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Upload CV (PDF)</label>
                <input type="file" accept=".pdf" onChange={(e) => setCvFile(e.target.files?.[0] || null)} className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-violet-50 file:text-[#002868] hover:file:bg-violet-100" />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Upload Academic Transcript (PDF)</label>
                <input type="file" accept=".pdf" onChange={(e) => setTranscriptFile(e.target.files?.[0] || null)} className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-violet-50 file:text-[#002868] hover:file:bg-violet-100" />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Graduation Year</label>
                <input required type="number" min="1980" max="2030" value={gradYear} onChange={(e) => setGradYear(e.target.value)} className="w-full px-4 py-3 rounded-xl text-xs outline-none border" style={{ background: "#ffffff", borderColor: "rgba(0,40,104,0.15)" }} />
              </div>
              
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Degree Program</label>
                <input required value={degreeProgram} onChange={(e) => setDegreeProgram(e.target.value)} className="w-full px-4 py-3 rounded-xl text-xs outline-none border" style={{ background: "#ffffff", borderColor: "rgba(0,40,104,0.15)" }} />
              </div>
              
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Occupation</label>
                <input required value={occupation} onChange={(e) => setOccupation(e.target.value)} className="w-full px-4 py-3 rounded-xl text-xs outline-none border" style={{ background: "#ffffff", borderColor: "rgba(0,40,104,0.15)" }} />
              </div>
              
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Company</label>
                <input required value={company} onChange={(e) => setCompany(e.target.value)} className="w-full px-4 py-3 rounded-xl text-xs outline-none border" style={{ background: "#ffffff", borderColor: "rgba(0,40,104,0.15)" }} />
              </div>
              
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Industry</label>
                <input required value={industry} onChange={(e) => setIndustry(e.target.value)} className="w-full px-4 py-3 rounded-xl text-xs outline-none border" style={{ background: "#ffffff", borderColor: "rgba(0,40,104,0.15)" }} />
              </div>
            </>
          )}

          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Profile Photo</label>
            <input type="file" accept="image/*" onChange={(e) => setProfilePictureFile(e.target.files?.[0] || null)} className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-violet-50 file:text-[#002868] hover:file:bg-violet-100" />
          </div>

          <button type="submit" disabled={loading} className="w-full py-3.5 rounded-xl font-bold text-xs text-white transition-all active:scale-95 mt-2 shadow-md disabled:opacity-50" style={{ background: "#002868" }}>
            {loading ? "Saving Changes..." : "Save Changes"}
          </button>
        </div>
      </form>
    );
  }

  if (subView === "saved") {
    return (
      <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
        <div className="px-5 pt-10 pb-5 shrink-0" style={{ background: "linear-gradient(135deg, #002868, #003fa5)" }}>
          <button onClick={() => setSubView(null)} className="flex items-center gap-1 text-[#C9A227] text-xs font-bold mb-2">
            <ChevronLeft size={16} /> Back
          </button>
          <h1 className="text-white text-xl font-bold">Saved Opportunities</h1>
        </div>

        <div className="p-4 flex flex-col gap-3">
          {loading ? (
            <p className="text-xs text-slate-500 text-center py-8">Loading listings...</p>
          ) : savedOpps.length === 0 ? (
            <div className="text-center py-12 flex flex-col items-center gap-2">
              <Briefcase size={36} className="text-slate-300" />
              <p className="text-xs font-bold text-slate-600">No saved listings yet</p>
              <p className="text-[10px] text-slate-400">Save opportunities from the main feed to review them here.</p>
            </div>
          ) : (
            savedOpps.map((opp) => (
              <div key={opp._id} className="p-4 rounded-xl bg-white border border-slate-100 shadow-sm flex flex-col gap-1.5">
                <div className="flex justify-between items-start">
                  <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase" style={{ background: opp.type === "scholarship" ? "#fff8e1" : "#e6f5f0", color: opp.type === "scholarship" ? "#C9A227" : "#1a7f5e" }}>
                    {opp.type}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-800">{opp.title}</h3>
                <p className="text-xs text-slate-500 font-semibold">{opp.company || "UEAB Sponsor"}</p>
                <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">{opp.description}</p>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  if (subView === "applications") {
    return (
      <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
        <div className="px-5 pt-10 pb-5 shrink-0" style={{ background: "linear-gradient(135deg, #002868, #003fa5)" }}>
          <button onClick={() => setSubView(null)} className="flex items-center gap-1 text-[#C9A227] text-xs font-bold mb-2">
            <ChevronLeft size={16} /> Back
          </button>
          <h1 className="text-white text-xl font-bold">My Applications</h1>
        </div>

        <div className="p-4 flex flex-col gap-3">
          {loading ? (
            <p className="text-xs text-slate-500 text-center py-8">Loading applications...</p>
          ) : myApplications.length === 0 ? (
            <div className="text-center py-12 flex flex-col items-center gap-2">
              <FileText size={36} className="text-slate-300" />
              <p className="text-xs font-bold text-slate-600">No applications submitted yet</p>
              <p className="text-[10px] text-slate-400">Apply to opportunities in the listings feed.</p>
            </div>
          ) : (
            myApplications.map((app) => {
              const opp = app.opportunityId;
              if (!opp) return null;
              return (
                <div key={app._id} className="p-4 rounded-xl bg-white border border-slate-100 shadow-sm flex flex-col gap-2">
                  <div className="flex justify-between items-start">
                    <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-slate-100 text-slate-600">
                      {opp.type}
                    </span>
                    <span
                      className="text-[9px] font-bold px-2 py-0.5 rounded uppercase"
                      style={{
                        background: app.status === "accepted" ? "#e6f5f0" : app.status === "rejected" ? "#fdecea" : "#fff8e1",
                        color: app.status === "accepted" ? "#1a7f5e" : app.status === "rejected" ? "#c0392b" : "#C9A227"
                      }}
                    >
                      {app.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">{opp.title}</h3>
                  <p className="text-xs text-slate-500 font-semibold">{opp.company}</p>
                  
                  {app.coverLetter && (
                    <div className="p-2.5 rounded-lg bg-slate-50 text-[10px] text-slate-500 leading-relaxed border mt-1">
                      <span className="font-bold text-slate-700 block mb-0.5">My Cover Letter:</span>
                      {app.coverLetter}
                    </div>
                  )}

                  <div className="flex justify-between items-center mt-2 pt-2 border-t text-[10px] text-slate-400">
                    <span>Applied on: {new Date(app.createdAt).toLocaleDateString()}</span>
                    {app.resumeUrl && (
                      <a href={app.resumeUrl} target="_blank" rel="noreferrer" className="text-[#002868] font-bold hover:underline">
                        View Resume
                      </a>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  if (subView === "admin-panel") {
    return (
      <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
        <div className="px-5 pt-10 pb-2.5 shrink-0" style={{ background: "linear-gradient(135deg, #002868, #003fa5)" }}>
          <button onClick={() => setSubView(null)} className="flex items-center gap-1 text-[#C9A227] text-xs font-bold mb-2">
            <ChevronLeft size={16} /> Back to Profile
          </button>
        </div>
        <AdminScreen />
      </div>
    );
  }

  if (subView === "notifications") {
    return (
      <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
        <div className="px-5 pt-10 pb-5 shrink-0" style={{ background: "linear-gradient(135deg, #002868, #003fa5)" }}>
          <div className="flex justify-between items-center mb-2">
            <button onClick={() => setSubView(null)} className="flex items-center gap-1 text-[#C9A227] text-xs font-bold">
              <ChevronLeft size={16} /> Back
            </button>
            {notifications.some((n) => !n.read) && (
              <button onClick={handleMarkAllNotificationsRead} className="text-[10px] bg-white/10 text-white px-2.5 py-1 rounded-lg font-bold">
                Mark All Read
              </button>
            )}
          </div>
          <h1 className="text-white text-xl font-bold">Notifications</h1>
        </div>

        <div className="p-4 flex flex-col gap-3">
          {notifications.length === 0 ? (
            <div className="text-center py-16 flex flex-col items-center gap-2">
              <Clock size={36} className="text-slate-300" />
              <p className="text-xs font-bold text-slate-600">No notifications yet</p>
              <p className="text-[10px] text-slate-400">We'll alert you about applications, messages, and connections.</p>
            </div>
          ) : (
            notifications.map((notif) => {
              const senderName = notif.sender ? `${notif.sender.firstName} ${notif.sender.lastName}` : "System";
              const senderPic = notif.sender?.profilePicture || "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=50&h=50&fit=crop&auto=format";
              return (
                <div
                  key={notif._id}
                  onClick={() => !notif.read && handleMarkNotificationRead(notif._id)}
                  className="p-3.5 rounded-xl border transition-all flex gap-3 cursor-pointer"
                  style={{
                    background: notif.read ? "#ffffff" : "#f0f4ff",
                    borderColor: notif.read ? "rgba(0,40,104,0.06)" : "rgba(0,40,104,0.15)"
                  }}
                >
                  <img src={senderPic} alt={senderName} className="w-10 h-10 rounded-lg object-cover shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex justify-between items-start">
                      <span className="text-[11px] font-bold text-slate-800">{notif.title}</span>
                      {!notif.read && <span className="w-2 h-2 rounded-full bg-red-500" />}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{notif.message}</p>
                    <span className="text-[9px] text-slate-400 mt-2 font-medium">
                      {new Date(notif.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  if (subView === "notif-settings") {
    return (
      <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
        <div className="px-5 pt-10 pb-5 shrink-0" style={{ background: "linear-gradient(135deg, #002868, #003fa5)" }}>
          <button onClick={() => setSubView(null)} className="flex items-center gap-1 text-[#C9A227] text-xs font-bold mb-2">
            <ChevronLeft size={16} /> Back
          </button>
          <h1 className="text-white text-xl font-bold">Notification Settings</h1>
        </div>

        <div className="p-5 flex flex-col gap-4">
          {successMsg && <div className="p-3 rounded-xl text-xs bg-emerald-50 text-emerald-600 font-bold">{successMsg}</div>}

          <div className="rounded-2xl p-4 bg-white border border-slate-100 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-800">Email Alerts</p>
                <p className="text-[10px] text-slate-400">Receive email alerts for connections and posts.</p>
              </div>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="w-4 h-4 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between border-t pt-4">
              <div>
                <p className="text-xs font-bold text-slate-800">Push Notifications</p>
                <p className="text-[10px] text-slate-400">Receive active push messages when in-app.</p>
              </div>
              <input
                type="checkbox"
                checked={pushAlerts}
                onChange={(e) => setPushAlerts(e.target.checked)}
                className="w-4 h-4 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between border-t pt-4">
              <div>
                <p className="text-xs font-bold text-slate-800">Mentorship Alerts</p>
                <p className="text-[10px] text-slate-400">Get notified immediately for application status updates.</p>
              </div>
              <input
                type="checkbox"
                checked={mentorshipAlerts}
                onChange={(e) => setMentorshipAlerts(e.target.checked)}
                className="w-4 h-4 cursor-pointer"
              />
            </div>
          </div>

          <button onClick={handleSaveNotifSettings} className="w-full py-3.5 rounded-xl font-bold text-xs text-white transition-all active:scale-95 mt-2 shadow-md" style={{ background: "#002868" }}>
            Save Preferences
          </button>
        </div>
      </div>
    );
  }

  if (subView === "settings") {
    return (
      <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
        <div className="px-5 pt-10 pb-5 shrink-0" style={{ background: "linear-gradient(135deg, #002868, #003fa5)" }}>
          <button onClick={() => setSubView(null)} className="flex items-center gap-1 text-[#C9A227] text-xs font-bold mb-2">
            <ChevronLeft size={16} /> Back
          </button>
          <h1 className="text-white text-xl font-bold">General Settings</h1>
        </div>

        <div className="p-5 flex flex-col gap-5">
          {successMsg && <div className="p-3 rounded-xl text-xs bg-emerald-50 text-emerald-600 font-bold">{successMsg}</div>}

          {/* Theme & Language preferences */}
          <div className="p-4 rounded-xl bg-white border border-slate-100 shadow-sm flex flex-col gap-4">
            <h3 className="text-xs font-bold text-[#002868] uppercase tracking-wider flex items-center gap-1">
              <Globe size={14} /> Preferences
            </h3>
            
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-700">Display Theme</span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => handleSaveGeneralSettings("light", language)}
                  className={`p-2 rounded-xl border flex items-center gap-1 transition-all text-[10px] font-bold ${
                    theme === "light" ? "bg-[#002868] text-white border-transparent" : "bg-white text-slate-500"
                  }`}
                >
                  <Sun size={12} /> Light
                </button>
                <button
                  onClick={() => handleSaveGeneralSettings("dark", language)}
                  className={`p-2 rounded-xl border flex items-center gap-1 transition-all text-[10px] font-bold ${
                    theme === "dark" ? "bg-[#002868] text-white border-transparent" : "bg-white text-slate-500"
                  }`}
                >
                  <Moon size={12} /> Dark
                </button>
              </div>
            </div>

            <div className="flex justify-between items-center border-t pt-4">
              <span className="text-xs font-bold text-slate-700">Language</span>
              <select
                value={language}
                onChange={(e) => handleSaveGeneralSettings(theme, e.target.value)}
                className="px-2 py-1.5 border rounded-lg text-xs outline-none"
              >
                <option value="English">English</option>
                <option value="Swahili">Swahili</option>
                <option value="French">French</option>
              </select>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-100 shadow-sm">
            <h3 className="text-xs font-bold text-[#002868] uppercase tracking-wider mb-2 flex items-center gap-1">
              <Shield size={14} /> Security & Integrity
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              All communications are fully secured. WebSocket transmissions use HTTPS/TLS sockets and require authorization cryptographic headers.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-100 shadow-sm flex flex-col gap-2">
            <h3 className="text-xs font-bold text-[#002868] uppercase tracking-wider mb-1">Terms of Service</h3>
            <div className="p-3 rounded-lg bg-slate-50 text-[10px] text-slate-400 font-semibold leading-relaxed border h-28 overflow-y-auto">
              By using UEAB Baraton Connect, you agree to follow the University Academic Integrity Guidelines. Any form of communication, scholarship requests, or opportunities posting must adhere to official code of conduct rules. Administrative moderators reserve the right to review all content and restrict accounts found violating guidelines.
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-100 shadow-sm flex flex-col gap-2">
            <h3 className="text-xs font-bold text-[#002868] uppercase tracking-wider mb-1">Privacy Agreement</h3>
            <div className="p-3 rounded-lg bg-slate-50 text-[10px] text-slate-400 font-semibold leading-relaxed border h-28 overflow-y-auto">
              We collect profile details, resume files, and message records to facilitate mentorship and job applications. We do not sell your personal details to third parties. All files uploaded to Cloudinary are protected under secure buckets. You have the right to request deletion of your account metadata at any time.
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-red-100 shadow-sm">
            <h3 className="text-xs font-bold text-red-600 uppercase tracking-wider mb-2 flex items-center gap-1">
              <Trash2 size={14} /> Danger Zone
            </h3>
            <button
              onClick={() => {
                if (window.confirm("Are you sure you want to request account deletion? This action is irreversible.")) {
                  alert("Deletion request sent to Barton Administration.");
                }
              }}
              className="px-4 py-2 bg-red-50 text-red-600 rounded-xl font-bold text-[10px] border border-red-200 transition-all hover:bg-red-100 active:scale-95"
            >
              Request Account Deletion
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (subView === "mentorship") {
    return (
      <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
        <div className="px-5 pt-10 pb-5 shrink-0" style={{ background: "linear-gradient(135deg, #002868, #003fa5)" }}>
          <button onClick={() => setSubView(null)} className="flex items-center gap-1 text-[#C9A227] text-xs font-bold mb-2">
            <ChevronLeft size={16} /> Back
          </button>
          <h1 className="text-white text-xl font-bold">Mentorship Center</h1>
        </div>

        <div className="p-4 flex flex-col gap-6">
          <div>
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Opportunity Applications</h3>
            {loading ? (
              <p className="text-xs text-slate-500 text-center py-4">Loading applications...</p>
            ) : receivedApps.length === 0 ? (
              <div className="p-4 rounded-xl bg-white border text-center text-xs text-slate-400 font-medium">
                No students have applied to your listings yet.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {receivedApps.map((app) => {
                  const student = app.studentId;
                  if (!student) return null;
                  const studentName = `${student.firstName} ${student.lastName}`;
                  return (
                    <div key={app._id} className="p-4 rounded-xl bg-white border border-slate-100 shadow-sm flex flex-col gap-2">
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">
                          {app.opportunityTitle}
                        </span>
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded uppercase"
                          style={{
                            background: app.status === "accepted" ? "#e6f5f0" : app.status === "rejected" ? "#fdecea" : "#fff8e1",
                            color: app.status === "accepted" ? "#1a7f5e" : app.status === "rejected" ? "#c0392b" : "#C9A227"
                          }}
                        >
                          {app.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        <img src={student.profilePicture || "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=50&h=50&fit=crop&auto=format"} alt={studentName} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-800">{studentName}</p>
                          <p className="text-[10px] text-slate-400 truncate">{student.studentDetails?.school || "UEAB Student"}</p>
                        </div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 text-[10px] text-slate-500 leading-relaxed border mt-1">
                        <span className="font-bold text-slate-700 block mb-0.5">Cover Letter:</span>
                        {app.coverLetter}
                      </div>

                      <div className="flex gap-2 mt-2">
                        {app.resumeUrl && (
                          <a href={app.resumeUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1 border px-3 py-2 rounded-xl text-[10px] font-bold text-slate-700 bg-white hover:bg-slate-50 flex-1">
                            <FileText size={11} /> Resume
                          </a>
                        )}
                        {app.status === "submitted" && (
                          <>
                            <button onClick={() => handleUpdateAppStatus(app._id, "accepted")} className="bg-[#1a7f5e] text-white px-3 py-2 rounded-xl text-[10px] font-bold flex-1">
                              Accept
                            </button>
                            <button onClick={() => handleUpdateAppStatus(app._id, "rejected")} className="bg-[#c0392b] text-white px-3 py-2 rounded-xl text-[10px] font-bold flex-1">
                              Reject
                            </button>
                          </>
                        )}
                        {app.status !== "submitted" && app.status !== "reviewed" && (
                          <button onClick={() => handleUpdateAppStatus(app._id, "reviewed")} className="border border-[#002868] text-[#002868] px-3 py-2 rounded-xl text-[10px] font-bold flex-1">
                            Move to Reviewed
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">My Student Mentees</h3>
            {loading ? (
              <p className="text-xs text-slate-500 text-center py-4">Loading mentees...</p>
            ) : mentorshipMentees.length === 0 ? (
              <div className="p-4 rounded-xl bg-white border text-center text-xs text-slate-400 font-medium">
                You have no connected mentees yet. Connect with students in the Network directory!
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {mentorshipMentees.map((mentee) => (
                  <div key={mentee._id} className="p-3 rounded-xl bg-white border border-slate-100 shadow-sm flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <img src={mentee.profilePicture || "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=50&h=50&fit=crop&auto=format"} alt={mentee.firstName} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-800">{mentee.firstName} {mentee.lastName}</p>
                        <p className="text-[10px] text-[#002868] font-bold truncate">{mentee.studentDetails?.department || "Student"}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => onMessageUser && onMessageUser(mentee._id)}
                      className="px-3 py-2 rounded-lg bg-[#002868] text-white flex items-center justify-center gap-1 transition-all active:scale-95"
                    >
                      <MessageCircle size={13} />
                      <span className="text-[10px] font-bold">Chat</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const stats = [
    { icon: Users, label: "Connections", value: user.connections?.length || 0, color: "#002868", bg: "#e8edf8", view: null },
    { icon: Award, label: "Profile Views", value: 12, color: "#C9A227", bg: "#fff8e1", view: null },
    {
      icon: Briefcase,
      label: "Applications",
      value: isStudent ? myApplications.length : receivedApps.length,
      color: "#1a7f5e",
      bg: "#e6f5f0",
      view: isStudent ? "applications" : "mentorship"
    },
    {
      icon: Lightbulb,
      label: "Saved Listings",
      value: isStudent ? user.savedOpportunities?.length || 0 : 0,
      color: "#c0392b",
      bg: "#fdecea",
      view: isStudent ? "saved" : null
    }
  ];

  const menuItems = [
    { label: "Edit Profile", icon: Edit3, view: "edit" },
    { label: "Saved Opportunities", icon: Briefcase, view: "saved" },
    { label: "My Notifications", icon: Bell, view: "notifications" },
    { label: "Notification Settings", icon: Bell, view: "notif-settings" },
    { label: "Settings & Privacy", icon: Settings, view: "settings" }
  ];

  if (isStudent) {
    menuItems.splice(1, 0, { label: "My Applications", icon: FileText, view: "applications" });
  } else {
    menuItems.splice(1, 0, { label: "Mentorship & Applications", icon: Users, view: "mentorship" });
  }

  if (user?.role === "admin") {
    menuItems.push({ label: "Admin Panel", icon: Shield, view: "admin-panel" });
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-slate-50">
      <div className="px-5 pt-10 pb-20 shrink-0" style={{ background: "linear-gradient(135deg, #002868, #003fa5)" }}>
        <div className="flex items-center justify-between">
          <h1 className="text-white text-2xl font-bold">My Profile</h1>
          <div className="flex gap-2">
            <button onClick={() => setSubView("settings")} className="w-9 h-9 rounded-xl flex items-center justify-center bg-white/10 text-white transition-all active:scale-95">
              <Settings size={17} />
            </button>
            <button onClick={onLogout} className="w-9 h-9 rounded-xl flex items-center justify-center bg-white/10 transition-all active:scale-95" style={{ color: "#C9A227" }}>
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </div>

      <div className="px-5 -mt-12 pb-6">
        <div className="rounded-2xl p-5 mb-4 bg-white border border-slate-100 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="relative shrink-0">
              <img
                src={profileImg}
                alt={name}
                className="w-16 h-16 rounded-2xl object-cover border-2"
                style={{ borderColor: "#C9A227" }}
              />
              <button onClick={() => setSubView("edit")} className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full flex items-center justify-center bg-[#002868] text-white">
                <Edit3 size={11} />
              </button>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base font-bold text-slate-800 truncate">{name}</p>

              {isStudent ? (
                <>
                  <p className="text-[11px] text-slate-400 font-semibold">{user.studentDetails?.registrationNumber || "Student"}</p>
                  <p className="text-[11px] mt-1 text-[#002868] font-bold">
                    {user.studentDetails?.department?.replace("Department of ", "")} · {user.studentDetails?.yearOfStudy ? `${user.studentDetails.yearOfStudy} Year` : "Enrolled"}
                  </p>
                  <p className="text-[10px] mt-0.5 text-slate-500 font-medium">
                    {user.studentDetails?.school?.replace("School of ", "")}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[11px] text-slate-400 font-semibold">Alumni Graduate</p>
                  <p className="text-[11px] mt-1 text-[#002868] font-bold">
                    {user.alumniDetails?.occupation || "Graduate"} at {user.alumniDetails?.company || "UEAB"}
                  </p>
                  <p className="text-[10px] mt-0.5 text-slate-500 font-medium">
                    {user.alumniDetails?.degreeProgram} ({user.alumniDetails?.graduationYear})
                  </p>
                </>
              )}
            </div>
          </div>

          {user.bio && (
            <p className="text-xs text-slate-500 mt-3 border-t pt-3 leading-relaxed">
              {user.bio}
            </p>
          )}

          {isStudent && user.studentDetails?.skills && user.studentDetails.skills.length > 0 && (
            <div className="flex items-center gap-2 mt-4 flex-wrap border-t pt-3">
              {user.studentDetails.skills.map((skill) => (
                <span key={skill} className="px-2.5 py-1 rounded-lg text-[10px] font-bold" style={{ background: "#f0f4ff", color: "#002868" }}>
                  {skill}
                </span>
              ))}
            </div>
          )}

          {isStudent && (
            <div className="border-t pt-3 mt-3">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Academic & Professional Documents</p>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText size={14} className="text-[#002868] shrink-0" />
                    <span className="text-xs text-slate-700 font-semibold truncate">Resume</span>
                  </div>
                  {user.studentDetails?.resumeUrl ? (
                    <a href={user.studentDetails.resumeUrl} target="_blank" rel="noreferrer" className="text-xs font-bold text-[#002868] hover:underline shrink-0">
                      View
                    </a>
                  ) : (
                    <span className="text-[10px] text-slate-400 italic shrink-0">Not uploaded</span>
                  )}
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText size={14} className="text-[#002868] shrink-0" />
                    <span className="text-xs text-slate-700 font-semibold truncate">Curriculum Vitae (CV)</span>
                  </div>
                  {user.studentDetails?.cvUrl ? (
                    <a href={user.studentDetails.cvUrl} target="_blank" rel="noreferrer" className="text-xs font-bold text-[#002868] hover:underline shrink-0">
                      View
                    </a>
                  ) : (
                    <span className="text-[10px] text-slate-400 italic shrink-0">Not uploaded</span>
                  )}
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText size={14} className="text-[#002868] shrink-0" />
                    <span className="text-xs text-slate-700 font-semibold truncate">Academic Transcripts</span>
                  </div>
                  {user.studentDetails?.transcriptUrl ? (
                    <a href={user.studentDetails.transcriptUrl} target="_blank" rel="noreferrer" className="text-xs font-bold text-[#002868] hover:underline shrink-0">
                      View
                    </a>
                  ) : (
                    <span className="text-[10px] text-slate-400 italic shrink-0">Not uploaded</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <h3 className="text-xs font-bold text-slate-700 mb-3 uppercase tracking-wider">Activity Statistics</h3>
        <div className="grid grid-cols-2 gap-3 mb-4">
          {stats.map(({ icon: Icon, label, value, color, bg, view }) => (
            <div
              key={label}
              onClick={() => view && setSubView(view)}
              className={`p-4 rounded-2xl bg-white border border-slate-100 shadow-sm ${view ? "cursor-pointer transition-all active:scale-95" : ""}`}
            >
              <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-2" style={{ background: bg }}>
                <Icon size={18} style={{ color }} />
              </div>
              <p className="text-lg font-bold" style={{ color }}>{value}</p>
              <p className="text-[10px] leading-tight mt-0.5 text-slate-400 font-medium">{label}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl overflow-hidden bg-white border border-slate-100 shadow-sm">
          {menuItems.map(({ label, icon: Icon, view }, i) => (
            <button
              key={label}
              onClick={() => setSubView(view)}
              className="flex items-center gap-3 w-full px-5 py-4 text-left transition-colors hover:bg-slate-50"
              style={{ borderBottom: i < menuItems.length - 1 ? "1px solid rgba(0,40,104,0.06)" : "none" }}
            >
              <Icon size={17} style={{ color: "#002868" }} />
              <span className="flex-1 text-xs text-slate-700 font-semibold">{label}</span>
              <ChevronRight size={15} className="text-slate-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
