import { useState, useEffect } from "react";
import { Search, Bell, BookOpen, Users, Award, Briefcase, ChevronRight, MapPin } from "lucide-react";
import { Dropdown } from "./Dropdown";
import { schools, getDepartments } from "../data/ueabData";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
const featuredAlumni = [
  { name: "Dr. Grace Mwangi", occupation: "Cardiologist", org: "Kenyatta National Hospital", img: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=80&h=80&fit=crop&auto=format" },
  { name: "Samuel Odhiambo", occupation: "Software Engineer", org: "Safaricom PLC", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&auto=format" },
  { name: "Faith Chebet", occupation: "Finance Director", org: "KCB Group", img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&h=80&fit=crop&auto=format" }
];
const news = [
  { label: "University Updates", items: ["UEAB Open Day \u2013 July 20", "New Engineering Block Opens", "Chapel Revival Week: Aug 5\u20139"] },
  { label: "Industry News", items: ["Tech Jobs Surge in Nairobi", "USAID Announces Youth Grants", "East Africa Startup Funding Up 34%"] }
];
const quickAccess = [
  { icon: Users, label: "Mentorship", count: 24, color: "#002868", bg: "#e8edf8" },
  { icon: Award, label: "Scholarships", count: 12, color: "#C9A227", bg: "#fff8e1" },
  { icon: Briefcase, label: "Sponsorships", count: 8, color: "#1a7f5e", bg: "#e6f5f0" },
  { icon: BookOpen, label: "Attachments", count: 31, color: "#c0392b", bg: "#fdecea" }
];
const schoolOptions = schools.map((s) => ({ id: s.id, label: s.label }));
export function HomeScreen({ onOpportunities }) {
  const { user } = useAuth();
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [selectedDept, setSelectedDept] = useState(null);
  const [studentList, setStudentList] = useState([]);
  const [selectedUpdate, setSelectedUpdate] = useState(null);
  useEffect(() => {
    api.get("/users/students").then((data) => {
      if (data && data.length > 0) {
        setStudentList(data.slice(0, 3).map((s) => ({
          name: `${s.firstName} ${s.lastName}`,
          occupation: s.studentDetails?.department?.replace("Department of ", "") || "Student",
          org: s.studentDetails?.school?.replace("School of ", "") || "UEAB",
          img: s.profilePicture || "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=80&h=80&fit=crop&auto=format"
        })));
      }
    }).catch((err) => {
      console.log("Error loading students", err);
    });
  }, []);
  function handleSchoolChange(id) {
    setSelectedSchool(id);
    setSelectedDept(null);
  }
  const deptOptions = getDepartments(selectedSchool).map((d) => ({ id: d, label: d }));
  const activeFilter = selectedSchool || selectedDept;
  return <div className="flex flex-col h-full overflow-y-auto" style={{ background: "#f5f7fa" }}>
      {
    /* Header */
  }
      <div className="px-5 pt-10 pb-5" style={{ background: "linear-gradient(135deg, #002868, #003fa5)" }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.6)" }}>Good morning 👋</p>
            <p className="text-white text-base" style={{ fontWeight: 700 }}>
              {user ? `${user.firstName} ${user.lastName}` : "John Kamau"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.12)" }}>
              <Bell size={17} color="white" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{ background: "#C9A227" }} />
            </button>
            <img
    src={user?.profilePicture || "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=80&h=80&fit=crop&auto=format"}
    alt="Profile"
    className="w-9 h-9 rounded-full object-cover border-2"
    style={{ borderColor: "#C9A227" }}
  />
          </div>
        </div>

        {
    /* Search */
  }
        <div className="relative mb-3">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "#5a6a8a" }} />
          <input
    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none"
    placeholder="Search alumni, scholarships, mentorships..."
    style={{ background: "#ffffff", color: "#0a1628" }}
  />
        </div>

        {
    /* Cascading Filter Dropdowns */
  }
        <div className="flex gap-2">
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
    placeholder="All Departments"
    options={deptOptions}
    value={selectedDept}
    onChange={setSelectedDept}
    disabled={!selectedSchool}
  />
          </div>
        </div>

        {
    /* Active filter pill */
  }
        {activeFilter && <div className="flex items-center gap-2 mt-2 flex-wrap">
            {selectedSchool && <span className="px-2.5 py-1 rounded-lg text-xs" style={{ background: "#C9A227", color: "#002868", fontWeight: 700 }}>
                {schools.find((s) => s.id === selectedSchool)?.label.replace("School of ", "")}
              </span>}
            {selectedDept && <span className="px-2.5 py-1 rounded-lg text-xs" style={{ background: "rgba(255,255,255,0.2)", color: "white", fontWeight: 600 }}>
                {selectedDept.replace("Department of ", "")}
              </span>}
          </div>}
      </div>

      <div className="flex flex-col gap-5 p-5">
        {
    /* Quick Access */
  }
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm" style={{ color: "#0a1628", fontWeight: 700 }}>Quick Access</h3>
            <button onClick={onOpportunities} className="text-xs" style={{ color: "#C9A227", fontWeight: 600 }}>View All</button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {quickAccess.map(({ icon: Icon, label, count, color, bg }) => <button
    key={label}
    onClick={onOpportunities}
    className="flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all active:scale-95"
    style={{ background: bg }}
  >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: color }}>
                  <Icon size={18} color={label === "Scholarships" ? "#002868" : "white"} />
                </div>
                <span className="leading-tight text-center" style={{ color: "#0a1628", fontWeight: 600, fontSize: 10 }}>{label}</span>
                <span style={{ color, fontWeight: 700, fontSize: 11 }}>{count}</span>
              </button>)}
          </div>
        </div>

        {
    /* News */
  }
        <div>
          <h3 className="text-sm mb-3" style={{ color: "#0a1628", fontWeight: 700 }}>Latest Updates</h3>
          <div className="flex gap-3 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
            {news.map(({ label, items }) => <div key={label} className="rounded-2xl p-4 shrink-0" style={{ background: "#ffffff", width: 220, border: "1px solid rgba(0,40,104,0.08)" }}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 rounded-full" style={{ background: "#C9A227" }} />
                  <p className="text-xs" style={{ color: "#002868", fontWeight: 700 }}>{label}</p>
                </div>
                <div className="flex flex-col gap-2">
                  {items.map((item) => <div key={item} onClick={() => setSelectedUpdate({ category: label, title: item })} className="flex items-start gap-2 cursor-pointer hover:bg-slate-50 p-1.5 rounded-lg transition-all active:scale-[0.98]">
                      <ChevronRight size={12} className="mt-0.5 shrink-0" style={{ color: "#C9A227" }} />
                      <p className="text-xs leading-snug" style={{ color: "#5a6a8a" }}>{item}</p>
                    </div>)}
                </div>
              </div>)}
          </div>
        </div>

        {
    /* Featured Students */
        }
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm" style={{ color: "#0a1628", fontWeight: 700 }}>
              Featured Students
              {activeFilter && <span className="ml-2 text-xs font-normal" style={{ color: "#5a6a8a" }}>— filtered</span>}
            </h3>
            <button className="text-xs" style={{ color: "#C9A227", fontWeight: 600 }}>See All</button>
          </div>
          <div className="flex flex-col gap-3">
            {studentList.map(({ name, occupation, org, img }) => <div key={name} className="flex items-center gap-3 p-3 rounded-2xl" style={{ background: "#ffffff", border: "1px solid rgba(0,40,104,0.08)" }}>
                <img src={img} alt={name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate" style={{ color: "#0a1628", fontWeight: 600 }}>{name}</p>
                  <p className="text-xs truncate" style={{ color: "#5a6a8a" }}>{occupation}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <MapPin size={10} style={{ color: "#C9A227" }} />
                    <p className="text-xs truncate" style={{ color: "#C9A227", fontSize: 10 }}>{org}</p>
                  </div>
                </div>
                <button onClick={onOpportunities} className="px-3 py-1.5 rounded-lg text-xs shrink-0 transition-all active:scale-95" style={{ background: "#002868", color: "white", fontWeight: 600 }}>
                  Connect
                </button>
              </div>)}
          </div>
        </div>
      </div>

      {selectedUpdate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-[280px] overflow-hidden shadow-2xl p-6 relative">
            <button
              onClick={() => setSelectedUpdate(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 transition-all"
            >
              <span className="text-xs font-bold">✕</span>
            </button>
            <div className="flex items-center gap-2 mb-3 mt-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#C9A227" }} />
              <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "#002868" }}>
                {selectedUpdate.category}
              </p>
            </div>
            <h3 className="text-xs font-extrabold text-slate-800 leading-snug mb-3">
              {selectedUpdate.title}
            </h3>
            <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
              Detailed official announcement regarding this update at University College of Baraton. Please keep tabs on this section for more updates, event registrations, and schedule updates.
            </p>
            <button
              onClick={() => setSelectedUpdate(null)}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white transition-all active:scale-95"
              style={{ background: "#002868" }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>;
}
