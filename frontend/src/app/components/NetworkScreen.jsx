import { useState, useEffect } from "react";
import { Search, UserPlus, BookOpen, GraduationCap, X, Briefcase, FileText, Mail, MessageCircle, Clock } from "lucide-react";
import { Dropdown } from "./Dropdown";
import { schools, getDepartments } from "../data/ueabData";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

const studentsData = [
  { id: "1", name: "John Kamau", regNo: "BCS/2022/047", yearOfStudy: "3rd Year", schoolId: "science", dept: "Department of Information Systems & Computing", img: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=80&h=80&fit=crop&auto=format", skills: ["Python", "React", "Data Analysis"], isConnected: false, bio: "Interested in full-stack web development and data analytics.", schoolLabel: "School of Science & Technology" },
  { id: "2", name: "Amina Wanjiru", regNo: "BNS/2023/012", yearOfStudy: "2nd Year", schoolId: "nursing", dept: "Department of Nursing", img: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=80&h=80&fit=crop&auto=format", skills: ["Patient Care", "Research"], isConnected: false, bio: "Nursing student passionate about pediatric care and healthcare research.", schoolLabel: "School of Nursing & Health Sciences" }
];

const alumniMockData = [
  { id: "alumni-1", name: "Dr. Grace Mwangi", regNo: "Director at Safaricom", yearOfStudy: "BSc. Software Engineering", schoolId: "science", dept: "Graduated 2015", img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&h=80&fit=crop&auto=format", skills: ["Technology"], isConnected: false, bio: "Passionate about mentoring the next generation of health professionals.", schoolLabel: "School of Science & Technology" },
  { id: "alumni-2", name: "Peter Lagat", regNo: "Lead Analyst at KCB", yearOfStudy: "BBA. Accounting", schoolId: "business", dept: "Graduated 2012", img: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=80&h=80&fit=crop&auto=format", skills: ["Finance"], isConnected: false, bio: "Guides students in accounting, financial planning, and career development.", schoolLabel: "School of Business" }
];

const schoolOptions = schools.map((s) => ({ id: s.id, label: s.label }));

export function NetworkScreen({ onMessageUser }) {
  const { user } = useAuth();
  const [activeDirectoryTab, setActiveDirectoryTab] = useState("students");
  
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [selectedDept, setSelectedDept] = useState(null);
  const [selectedYear, setSelectedYear] = useState(null);
  const [search, setSearch] = useState("");
  
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);

  function handleSchoolChange(id) {
    setSelectedSchool(id);
    setSelectedDept(null);
  }

  function handleTabChange(tab) {
    setActiveDirectoryTab(tab);
    setSelectedYear(null);
    setSelectedSchool(null);
    setSelectedDept(null);
    setSearch("");
  }

  const deptOptions = getDepartments(selectedSchool).map((d) => ({ id: d, label: d }));
  const yearOptions = activeDirectoryTab === "students" 
    ? ["2026", "2025", "2024", "2023", "2022", "2021", "2020"].map((y) => ({ id: y, label: y }))
    : ["1st Year", "2nd Year", "3rd Year", "4th Year"].map((y) => ({ id: y, label: y }));

  const activeFilterCount = [selectedSchool, selectedDept, selectedYear].filter(Boolean).length;

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const schoolLabel = selectedSchool ? schoolOptions.find((o) => o.id === selectedSchool)?.label : "";
        const queryParams = new URLSearchParams();
        if (schoolLabel) queryParams.append("school", schoolLabel);
        if (selectedDept) queryParams.append("department", selectedDept);
        if (selectedYear) {
          if (activeDirectoryTab === "students") {
            queryParams.append("graduationYear", selectedYear);
          } else {
            const yearNum = selectedYear.match(/\d+/)?.[0] || "";
            queryParams.append("yearOfStudy", yearNum);
          }
        }
        if (search) queryParams.append("search", search);

        // Swap queries: Students tab fetches /users/alumni, Alumni tab fetches /users/students
        const endpoint = activeDirectoryTab === "students" ? "/users/alumni" : "/users/students";
        const data = await api.get(`${endpoint}?${queryParams.toString()}`);
        
        if (data && data.length > 0) {
          const normalized = data.map((s) => {
            let schoolId = "";
            const isStudent = s.role === "student";
            const detailsObj = isStudent ? s.studentDetails : s.alumniDetails;
            const foundSchool = schools.find((sch) => sch.label === detailsObj?.school);
            if (foundSchool) {
              schoolId = foundSchool.id;
            }

            if (isStudent) {
              return {
                id: s._id,
                name: `${s.firstName} ${s.lastName}`,
                regNo: s.studentDetails?.registrationNumber || "Student",
                yearOfStudy: s.studentDetails?.yearOfStudy ? `${s.studentDetails.yearOfStudy} Year` : "Enrolled",
                schoolId,
                schoolLabel: detailsObj?.school || "UEAB School",
                dept: s.studentDetails?.department || "N/A",
                img: s.profilePicture || "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=80&h=80&fit=crop&auto=format",
                skills: s.studentDetails?.skills || [],
                isConnected: user?.connections?.includes(s._id) || false,
                bio: s.bio || "",
                resumeUrl: s.studentDetails?.resumeUrl || "",
                cvUrl: s.studentDetails?.cvUrl || "",
                transcriptUrl: s.studentDetails?.transcriptUrl || "",
                isStudent: true
              };
            } else {
              return {
                id: s._id,
                name: `${s.firstName} ${s.lastName}`,
                regNo: s.alumniDetails?.occupation ? `${s.alumniDetails.occupation} at ${s.alumniDetails.company || "UEAB"}` : "Alumni Graduate",
                yearOfStudy: s.alumniDetails?.degreeProgram || "Graduate",
                schoolId,
                schoolLabel: detailsObj?.school || "UEAB School",
                dept: s.alumniDetails?.graduationYear ? `Graduated ${s.alumniDetails.graduationYear}` : "N/A",
                img: s.profilePicture || "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=80&h=80&fit=crop&auto=format",
                skills: s.alumniDetails?.industry ? [s.alumniDetails.industry] : [],
                isConnected: user?.connections?.includes(s._id) || false,
                bio: s.bio || "",
                isStudent: false
              };
            }
          });
          setUsersList(normalized);
        } else {
          if (!selectedSchool && !selectedDept && !selectedYear && !search) {
            setUsersList(activeDirectoryTab === "students" ? alumniMockData : studentsData);
          } else {
            setUsersList([]);
          }
        }
      } catch (err) {
        console.error(`Error fetching ${activeDirectoryTab}:`, err);
        setUsersList(activeDirectoryTab === "students" ? alumniMockData : studentsData);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [activeDirectoryTab, selectedSchool, selectedDept, selectedYear, search, user?.connections]);

  const handleConnect = async (targetId) => {
    try {
      const res = await api.post(`/users/connect/${targetId}`);
      setUsersList((prev) =>
        prev.map((s) => (s.id === targetId ? { ...s, isConnected: true } : s))
      );
      if (user) {
        const updatedUser = { ...user, connections: res.connections };
        localStorage.setItem("auth_user", JSON.stringify(updatedUser));
      }
    } catch (err) {
      console.error("Failed to connect:", err);
    }
  };

  return (
    <div className="flex flex-col h-full relative" style={{ background: "#f5f7fa" }}>
      {/* Header */}
      <div className="px-5 pt-10 pb-4 shrink-0" style={{ background: "linear-gradient(135deg, #002868, #003fa5)" }}>
        <div className="flex items-center justify-between mb-1">
          <div>
            <h1 className="text-white text-2xl font-extrabold">UEAB Network</h1>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>
              {usersList.length} members listed
            </p>
          </div>
          {activeFilterCount > 0 && (
            <button
              onClick={() => {
                setSelectedSchool(null);
                setSelectedDept(null);
                setSelectedYear(null);
              }}
              className="text-xs px-3 py-1.5 rounded-lg"
              style={{ background: "#C9A227", color: "#002868", fontWeight: 700 }}
            >
              Clear ({activeFilterCount})
            </button>
          )}
        </div>

        {/* Directory selection tabs */}
        <div className="flex bg-white/10 rounded-xl p-1 mt-2.5 mb-2">
          <button
            onClick={() => handleTabChange("students")}
            className="flex-1 py-1.5 text-xs rounded-lg transition-all font-bold"
            style={{
              background: activeDirectoryTab === "students" ? "#C9A227" : "transparent",
              color: activeDirectoryTab === "students" ? "#002868" : "rgba(255,255,255,0.7)"
            }}
          >
            Students
          </button>
          <button
            onClick={() => handleTabChange("alumni")}
            className="flex-1 py-1.5 text-xs rounded-lg transition-all font-bold"
            style={{
              background: activeDirectoryTab === "alumni" ? "#C9A227" : "transparent",
              color: activeDirectoryTab === "alumni" ? "#002868" : "rgba(255,255,255,0.7)"
            }}
          >
            Alumni
          </button>
        </div>

        {/* Search */}
        <div className="relative mt-3 mb-2">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#5a6a8a" }} />
          <input
            className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
            placeholder={activeDirectoryTab === "students" ? "Search students..." : "Search alumni..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ background: "#ffffff", color: "#0a1628" }}
          />
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-2">
          <div className="flex-1">
            <Dropdown
              dark
              placeholder="All Schools"
              options={schoolOptions}
              value={selectedSchool}
              onChange={handleSchoolChange}
            />
          </div>
          <div className="flex-1">
            <Dropdown
              dark
              placeholder={activeDirectoryTab === "students" ? "Year of Study" : "Grad. Year"}
              options={yearOptions}
              value={selectedYear}
              onChange={setSelectedYear}
            />
          </div>
        </div>

        {/* Department (cascades from school) */}
        <Dropdown
          dark
          placeholder={selectedSchool ? "All Departments" : "Select a school first"}
          options={deptOptions}
          value={selectedDept}
          onChange={setSelectedDept}
          disabled={!selectedSchool}
        />
      </div>

      {/* User list */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        {user?.role === "alumni" && activeDirectoryTab === "alumni" && usersList.length > 0 && (
          <div className="p-4 rounded-2xl border shrink-0 shadow-sm" style={{ background: "#fffbf0", borderColor: "#C9A227" }}>
            <div className="flex gap-2 items-start">
              <span className="text-lg">🌟</span>
              <div>
                <h4 className="text-xs font-bold animate-pulse" style={{ color: "#002868" }}>Students Seeking Mentorship</h4>
                <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5 font-medium">
                  As a UEAB Alumni, your guidance is invaluable. The students below are looking to connect and gain professional insights. Connect or message them to start a conversation!
                </p>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center py-16">
            <p className="text-sm" style={{ color: "#5a6a8a" }}>Loading directory...</p>
          </div>
        ) : usersList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "#e8edf8" }}>
              <Search size={28} style={{ color: "#002868" }} />
            </div>
            <p className="text-sm" style={{ color: "#0a1628", fontWeight: 600 }}>No members found</p>
            <p className="text-xs text-center" style={{ color: "#5a6a8a" }}>Try adjusting your filters or search term</p>
          </div>
        ) : (
          usersList.map((member) => {
            const schoolLabel = schools.find((s) => s.id === member.schoolId)?.label ?? member.schoolLabel ?? member.schoolId;
            return (
              <div key={member.id} className="p-4 rounded-xl bg-white border border-slate-100 shadow-sm flex flex-col gap-3">
                <div 
                  className="flex items-start gap-3 cursor-pointer"
                  onClick={() => setSelectedMember(member)}
                >
                  <img src={member.img} alt={member.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 hover:text-[#002868] transition-colors">{member.name}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <BookOpen size={10} className="text-[#C9A227]" />
                      <p className="text-xs text-slate-500 font-medium truncate">{member.regNo}</p>
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <GraduationCap size={10} className="text-[#002868]" />
                      <p className="text-xs truncate font-bold text-[#002868]">
                        {member.yearOfStudy} · {member.dept.replace("Department of ", "")}
                      </p>
                    </div>
                    {schoolLabel && (
                      <p className="text-[10px] mt-0.5 truncate text-slate-400 font-medium">
                        {schoolLabel.replace("School of ", "")}
                      </p>
                    )}
                    {member.skills && member.skills.length > 0 && (
                      <div className="flex gap-1 mt-2 flex-wrap">
                        {member.skills.slice(0, 3).map((skill) => (
                          <span key={skill} className="px-2 py-0.5 rounded text-[9px] font-bold" style={{ background: "#f0f4ff", color: "#002868" }}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 pt-2 border-t border-slate-50">
                  <button
                    onClick={() => onMessageUser && onMessageUser(member.id)}
                    className="flex-1 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 text-white"
                    style={{ background: "#002868" }}
                  >
                    Message
                  </button>
                  <button
                    onClick={() => handleConnect(member.id)}
                    disabled={member.isConnected}
                    className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 disabled:opacity-85"
                    style={{
                      background: member.isConnected ? "#e6f5f0" : "#f0f4ff",
                      color: member.isConnected ? "#1a7f5e" : "#002868"
                    }}
                  >
                    <UserPlus size={13} /> {member.isConnected ? "Connected" : "Connect"}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* View Full Profile Modal */}
      {selectedMember && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl relative">
            <div className="h-20" style={{ background: "linear-gradient(135deg, #002868, #003fa5)" }} />
            
            <button 
              onClick={() => setSelectedMember(null)} 
              className="absolute top-4 right-4 bg-white/20 text-white hover:bg-white/30 w-8 h-8 rounded-full flex items-center justify-center transition-all"
            >
              <X size={15} />
            </button>

            <div className="px-5 pb-5 -mt-8 flex flex-col gap-4">
              <div className="relative">
                <img 
                  src={selectedMember.img} 
                  alt={selectedMember.name} 
                  className="w-16 h-16 rounded-2xl object-cover border-4 border-white shadow-sm"
                />
              </div>

              <div>
                <h2 className="text-base font-extrabold text-slate-800">{selectedMember.name}</h2>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                  {selectedMember.regNo}
                </p>
              </div>

              {selectedMember.bio && (
                <div className="border-t pt-3">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">About</p>
                  <p className="text-xs text-slate-600 leading-relaxed italic">
                    "{selectedMember.bio}"
                  </p>
                </div>
              )}

              <div className="border-t pt-3 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <GraduationCap size={13} className="text-[#002868] shrink-0" />
                  <span className="truncate">
                    <strong>School:</strong> {selectedMember.schoolLabel || selectedMember.schoolId}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <BookOpen size={13} className="text-[#C9A227] shrink-0" />
                  <span className="truncate">
                    <strong>Dept:</strong> {selectedMember.dept}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <Clock size={13} className="text-[#1a7f5e] shrink-0" />
                  <span>
                    <strong>Details:</strong> {selectedMember.yearOfStudy}
                  </span>
                </div>
              </div>

              {selectedMember.skills && selectedMember.skills.length > 0 && (
                <div className="border-t pt-3">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Skills / Industry</p>
                  <div className="flex gap-1 flex-wrap">
                    {selectedMember.skills.map((skill) => (
                      <span key={skill} className="px-2 py-0.5 rounded text-[9px] font-bold" style={{ background: "#f0f4ff", color: "#002868" }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(selectedMember.resumeUrl || selectedMember.cvUrl || selectedMember.transcriptUrl) && (
                <div className="border-t pt-3 flex flex-col gap-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Documents</p>
                  
                  {selectedMember.resumeUrl && (
                    <a 
                      href={selectedMember.resumeUrl} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="flex items-center gap-1.5 text-xs font-bold text-[#002868] hover:underline"
                    >
                      <FileText size={13} /> Professional Resume
                    </a>
                  )}

                  {selectedMember.cvUrl && (
                    <a 
                      href={selectedMember.cvUrl} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="flex items-center gap-1.5 text-xs font-bold text-[#002868] hover:underline"
                    >
                      <FileText size={13} /> Curriculum Vitae (CV)
                    </a>
                  )}

                  {selectedMember.transcriptUrl && (
                    <a 
                      href={selectedMember.transcriptUrl} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="flex items-center gap-1.5 text-xs font-bold text-[#002868] hover:underline"
                    >
                      <FileText size={13} /> Academic Transcripts
                    </a>
                  )}
                </div>
              )}

              <div className="flex gap-2 border-t pt-4 mt-1">
                <button
                  onClick={() => {
                    onMessageUser && onMessageUser(selectedMember.id);
                    setSelectedMember(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white transition-all active:scale-95 flex items-center justify-center gap-1"
                  style={{ background: "#002868" }}
                >
                  <MessageCircle size={13} /> Message
                </button>
                <button
                  onClick={() => {
                    handleConnect(selectedMember.id);
                    setSelectedMember(prev => ({ ...prev, isConnected: true }));
                  }}
                  disabled={selectedMember.isConnected}
                  className="px-3 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center gap-1 disabled:opacity-85"
                  style={{
                    background: selectedMember.isConnected ? "#e6f5f0" : "#f0f4ff",
                    color: selectedMember.isConnected ? "#1a7f5e" : "#002868"
                  }}
                >
                  <UserPlus size={13} /> {selectedMember.isConnected ? "Connected" : "Connect"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
