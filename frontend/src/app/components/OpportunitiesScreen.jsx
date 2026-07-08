import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Search, Award, Users, Briefcase, BookOpen, Calendar, DollarSign, Clock, Star, CheckCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
const mockScholarships = [
  {
    id: "s1",
    type: "scholarship",
    title: "UEAB Presidential Scholarship",
    subtitle: "University of Eastern Africa, Baraton",
    deadline: "31 Aug 2026",
    amount: "KES 150,000 / year",
    description: "Full academic scholarship for top-performing students with a minimum KCSE grade of A and demonstrated financial need. Covers tuition, accommodation and meals.",
    requirements: ["KCSE Grade A or A-", "Financial need assessment", "Two academic referees", "Personal statement (500 words)"],
    img: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400&h=200&fit=crop&auto=format"
  },
  {
    id: "s2",
    type: "scholarship",
    title: "Adventist Education Fund",
    subtitle: "General Conference of SDA",
    deadline: "15 Sep 2026",
    amount: "KES 80,000 / year",
    description: "For Seventh-day Adventist students pursuing undergraduate studies. Applicants must demonstrate active church membership and community involvement.",
    requirements: ["SDA church membership", "CGPA \u2265 3.0", "Pastor's recommendation", "Community service record"],
    img: "https://images.unsplash.com/photo-1434030216411-0b793f4b6f72?w=400&h=200&fit=crop&auto=format"
  }
];
const mockMentors = [
  {
    id: "m1",
    type: "mentorship",
    title: "Dr. Grace Mwangi",
    subtitle: "Cardiologist \xB7 Kenyatta National Hospital",
    description: "15+ years in cardiology. Passionate about mentoring the next generation of health professionals. Specialises in clinical research and patient care excellence.",
    requirements: ["Health Sciences students", "Commitment to 4 sessions/month", "Research interest preferred"],
    img: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=200&fit=crop&auto=format",
    deadline: "Open",
    amount: "Free \xB7 Remote & In-person"
  },
  {
    id: "m2",
    type: "mentorship",
    title: "Samuel Odhiambo",
    subtitle: "Senior Software Engineer \xB7 Safaricom",
    description: "Full-stack developer with expertise in cloud infrastructure and mobile payments. Mentors students in computer science, software engineering and fintech.",
    requirements: ["CS / IT students", "Basic programming knowledge", "Monthly check-ins"],
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=200&fit=crop&auto=format",
    deadline: "Open",
    amount: "Free \xB7 Remote"
  }
];
const mockSponsorships = [
  {
    id: "sp1",
    type: "sponsorship",
    title: "Safaricom Foundation STEM Grant",
    subtitle: "Safaricom PLC",
    deadline: "30 Sep 2026",
    amount: "KES 200,000",
    description: "Supports STEM projects and clubs at Kenyan universities. Covers lab equipment, travel for competitions and project materials.",
    requirements: ["STEM department clubs", "Project proposal", "Faculty advisor required", "Mid-year progress report"],
    img: "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=400&h=200&fit=crop&auto=format"
  }
];
const mockAttachments = [
  {
    id: "a1",
    type: "attachment",
    title: "Junior Software Developer Intern",
    subtitle: "Safaricom PLC \xB7 Nairobi",
    deadline: "15 Dec 2026",
    amount: "KES 25,000 / month",
    description: "6-month attachment in the Engineering division. Work on mobile payment systems, APIs and internal tools under senior engineering mentorship.",
    requirements: ["CS / Software Engineering", "React or Python knowledge", "3rd year or above", "Cover letter + CV"],
    img: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&h=200&fit=crop&auto=format"
  }
];
const badgeMap = {
  scholarship: { label: "Scholarship", color: "#C9A227", bg: "#fff8e1" },
  mentorship: { label: "Mentorship", color: "#002868", bg: "#e8edf8" },
  sponsorship: { label: "Sponsorship", color: "#1a7f5e", bg: "#e6f5f0" },
  attachment: { label: "Attachment", color: "#c0392b", bg: "#fdecea" },
  internship: { label: "Internship", color: "#c0392b", bg: "#fdecea" },
  job: { label: "Job", color: "#002868", bg: "#f0f4ff" }
};
function CategoryBadge({ type }) {
  const cfg = badgeMap[type] ?? { label: type, color: "#5a6a8a", bg: "#f0f0f0" };
  return <span className="px-2 py-0.5 rounded-md text-xs font-semibold" style={{ background: cfg.bg, color: cfg.color }}>
      {cfg.label}
    </span>;
}
function DetailView({ item, onBack }) {
  const [applied, setApplied] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const handleApply = async () => {
    setLoading(true);
    try {
      await api.post(`/opportunities/${item.id}/apply`, {
        coverLetter: "Interested in this opportunity."
      });
      setApplied(true);
    } catch (err) {
      console.error("Apply error", err);
      alert("Failed to submit application. Make sure you set your resume in profile.");
    } finally {
      setLoading(false);
    }
  };
  return <div className="flex flex-col h-full overflow-y-auto" style={{ background: "#f5f7fa" }}>
      <div className="relative">
        <img src={item.img} alt={item.title} className="w-full object-cover" style={{ height: 180 }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(0,40,104,0.35), rgba(0,40,104,0.7))" }} />
        <button onClick={onBack} className="absolute top-10 left-4 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.2)" }}>
          <ChevronLeft size={20} color="white" />
        </button>
        <div className="absolute bottom-4 left-5 right-5">
          <CategoryBadge type={item.type} />
          <h2 className="text-white mt-1 text-base font-bold" style={{ lineHeight: 1.25 }}>{item.title}</h2>
          <p className="text-xs mt-0.5 text-slate-200">{item.subtitle}</p>
        </div>
      </div>

      <div className="flex gap-3 px-5 py-4">
        {item.amount && <div className="flex items-center gap-2 flex-1 p-3 rounded-xl bg-white border border-slate-100">
            <DollarSign size={16} style={{ color: "#C9A227" }} />
            <div>
              <p className="text-[10px] text-slate-500">{item.type === "mentorship" ? "Format" : "Amount"}</p>
              <p className="text-xs font-bold text-slate-800">{item.amount}</p>
            </div>
          </div>}
        {item.deadline && <div className="flex items-center gap-2 flex-1 p-3 rounded-xl bg-white border border-slate-100">
            <Calendar size={16} style={{ color: "#C9A227" }} />
            <div>
              <p className="text-[10px] text-slate-500">Deadline</p>
              <p className="text-xs font-bold text-slate-800">{item.deadline}</p>
            </div>
          </div>}
      </div>

      <div className="flex flex-col gap-4 px-5 pb-6">
        <div className="p-4 rounded-2xl bg-white border border-slate-100">
          <h3 className="text-sm font-bold text-indigo-950 mb-2">About</h3>
          <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
        </div>

        {item.requirements && item.requirements.length > 0 && <div className="p-4 rounded-2xl bg-white border border-slate-100">
            <h3 className="text-sm font-bold text-indigo-950 mb-3">Requirements</h3>
            <div className="flex flex-col gap-2">
              {item.requirements.map((req) => <div key={req} className="flex items-start gap-2">
                  <CheckCircle size={14} className="mt-0.5 shrink-0" style={{ color: "#C9A227" }} />
                  <p className="text-xs text-slate-600">{req}</p>
                </div>)}
            </div>
          </div>}

        {user?.role === "student" && <button
    onClick={handleApply}
    disabled={applied || loading}
    className="w-full py-4 rounded-2xl text-sm transition-all active:scale-95 disabled:opacity-80"
    style={{ background: applied ? "#1a7f5e" : "#002868", color: "white", fontWeight: 700 }}
  >
            {loading ? "Applying..." : applied ? "\u2713 Application Submitted" : item.type === "mentorship" ? "Request Mentorship" : "Apply Now"}
          </button>}
      </div>
    </div>;
}
function PostOpportunityForm({ onBack, onSave }) {
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [type, setType] = useState("internship");
  const [location, setLocation] = useState("Remote");
  const [deadline, setDeadline] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !company || !deadline || !description) {
      setError("Please fill in all required fields.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await api.post("/opportunities", {
        title,
        company,
        type,
        location,
        deadline,
        description,
        requirements: requirements ? requirements.split(",").map((r) => r.trim()) : []
      });
      onSave();
    } catch (err) {
      console.error("Post error", err);
      setError(err.message || "Failed to post opportunity");
    } finally {
      setLoading(false);
    }
  };
  const typeOpts = [
    { id: "scholarship", label: "Scholarship" },
    { id: "mentorship", label: "Mentorship" },
    { id: "sponsorship", label: "Sponsorship" },
    { id: "attachment", label: "Attachment / Internship" },
    { id: "job", label: "Job" }
  ];
  return <div className="flex flex-col h-full bg-white overflow-y-auto">
      <div className="px-6 pt-12 pb-6" style={{ background: "#002868" }}>
        <button type="button" onClick={onBack} className="flex items-center gap-1 mb-4" style={{ color: "#C9A227" }}>
          <ChevronLeft size={18} />
          <span className="text-sm">Back</span>
        </button>
        <h1 className="text-white text-xl" style={{ fontWeight: 700 }}>Post Opportunity</h1>
      </div>

      <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
        {error && <div className="p-3 rounded-xl text-xs font-semibold" style={{ background: "#fdecea", color: "#c0392b" }}>
            {error}
          </div>}

        <div>
          <label className="text-xs mb-1 block font-semibold text-slate-600">Opportunity Title *</label>
          <input
    required
    value={title}
    onChange={(e) => setTitle(e.target.value)}
    placeholder="e.g. Software Development Intern"
    className="w-full px-4 py-3 rounded-xl text-sm outline-none border border-slate-200"
    style={{ background: "#f0f4ff", color: "#0a1628" }}
  />
        </div>

        <div>
          <label className="text-xs mb-1 block font-semibold text-slate-600">Company/Provider *</label>
          <input
    required
    value={company}
    onChange={(e) => setCompany(e.target.value)}
    placeholder="e.g. Safaricom PLC"
    className="w-full px-4 py-3 rounded-xl text-sm outline-none border border-slate-200"
    style={{ background: "#f0f4ff", color: "#0a1628" }}
  />
        </div>

        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-xs mb-1 block font-semibold text-slate-600">Type *</label>
            <select
    value={type}
    onChange={(e) => setType(e.target.value)}
    className="w-full px-4 py-3 rounded-xl text-sm outline-none border border-slate-200"
    style={{ background: "#f0f4ff", color: "#0a1628" }}
  >
              {typeOpts.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="text-xs mb-1 block font-semibold text-slate-600">Location</label>
            <input
    value={location}
    onChange={(e) => setLocation(e.target.value)}
    placeholder="e.g. Nairobi / Remote"
    className="w-full px-4 py-3 rounded-xl text-sm outline-none border border-slate-200"
    style={{ background: "#f0f4ff", color: "#0a1628" }}
  />
          </div>
        </div>

        <div>
          <label className="text-xs mb-1 block font-semibold text-slate-600">Application Deadline *</label>
          <input
    required
    type="date"
    value={deadline}
    onChange={(e) => setDeadline(e.target.value)}
    className="w-full px-4 py-3 rounded-xl text-sm outline-none border border-slate-200"
    style={{ background: "#f0f4ff", color: "#0a1628" }}
  />
        </div>

        <div>
          <label className="text-xs mb-1 block font-semibold text-slate-600">Description *</label>
          <textarea
    required
    rows={4}
    value={description}
    onChange={(e) => setDescription(e.target.value)}
    placeholder="Describe the opportunity details, responsibilities..."
    className="w-full px-4 py-3 rounded-xl text-sm outline-none border border-slate-200 resize-none"
    style={{ background: "#f0f4ff", color: "#0a1628" }}
  />
        </div>

        <div>
          <label className="text-xs mb-1 block font-semibold text-slate-600">Requirements (comma separated)</label>
          <input
    value={requirements}
    onChange={(e) => setRequirements(e.target.value)}
    placeholder="e.g. React knowledge, 3rd year or above"
    className="w-full px-4 py-3 rounded-xl text-sm outline-none border border-slate-200"
    style={{ background: "#f0f4ff", color: "#0a1628" }}
  />
        </div>

        <button
    type="submit"
    disabled={loading}
    className="w-full py-4 rounded-2xl text-sm mt-2 transition-all active:scale-95 disabled:opacity-50"
    style={{ background: "#002868", color: "#ffffff", fontWeight: 700 }}
  >
          {loading ? "Posting..." : "Publish Opportunity"}
        </button>
      </form>
    </div>;
}
export function OpportunitiesScreen() {
  const { user } = useAuth();
  const [screen, setScreen] = useState("main");
  const [activeCategory, setActiveCategory] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const loadOpportunities = async () => {
    setLoading(true);
    try {
      const data = await api.get("/opportunities");
      if (data && data.length > 0) {
        const normalized = data.map((o) => ({
          id: o._id,
          type: o.type === "internship" ? "attachment" : o.type,
          title: o.title,
          subtitle: `${o.company} \xB7 ${o.location || "Remote"}`,
          deadline: o.deadline ? new Date(o.deadline).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Open",
          amount: o.type === "mentorship" ? "Free" : "Stipend Provided",
          description: o.description,
          requirements: o.requirements || [],
          img: o.img || (o.type === "scholarship" ? "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400&h=200&fit=crop&auto=format" : o.type === "mentorship" ? "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=200&fit=crop&auto=format" : o.type === "sponsorship" ? "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=400&h=200&fit=crop&auto=format" : "https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&h=200&fit=crop&auto=format")
        }));
        setOpportunities(normalized);
      } else {
        setOpportunities([
          ...mockScholarships,
          ...mockMentors,
          ...mockSponsorships,
          ...mockAttachments
        ]);
      }
    } catch (err) {
      console.error("Error loading opportunities:", err);
      setOpportunities([
        ...mockScholarships,
        ...mockMentors,
        ...mockSponsorships,
        ...mockAttachments
      ]);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadOpportunities();
  }, []);
  const handleSearch = async (val) => {
    setSearchQuery(val);
    try {
      const data = await api.get(`/opportunities?search=${val}`);
      if (data && data.length > 0) {
        const normalized = data.map((o) => ({
          id: o._id,
          type: o.type === "internship" ? "attachment" : o.type,
          title: o.title,
          subtitle: `${o.company} \xB7 ${o.location || "Remote"}`,
          deadline: o.deadline ? new Date(o.deadline).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Open",
          amount: o.type === "mentorship" ? "Free" : "Stipend Provided",
          description: o.description,
          requirements: o.requirements || [],
          img: o.img || "https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&h=200&fit=crop&auto=format"
        }));
        setOpportunities(normalized);
      }
    } catch (e) {
      console.error(e);
    }
  };
  const scholarships = opportunities.filter((o) => o.type === "scholarship");
  const mentors = opportunities.filter((o) => o.type === "mentorship");
  const sponsorships = opportunities.filter((o) => o.type === "sponsorship");
  const attachments = opportunities.filter((o) => o.type === "attachment" || o.type === "internship");
  const categoryConfig = {
    scholarships: { icon: Award, label: "Scholarships", color: "#C9A227", bg: "#fff8e1", data: scholarships },
    mentorship: { icon: Users, label: "Mentorship", color: "#002868", bg: "#e8edf8", data: mentors },
    sponsorship: { icon: Briefcase, label: "Sponsorships", color: "#1a7f5e", bg: "#e6f5f0", data: sponsorships },
    attachments: { icon: BookOpen, label: "Attachments", color: "#c0392b", bg: "#fdecea", data: attachments }
  };
  if (screen === "post") {
    return <PostOpportunityForm
      onBack={() => setScreen("main")}
      onSave={() => {
        setScreen("main");
        loadOpportunities();
      }}
    />;
  }
  if (screen === "detail" && detailItem) {
    return <DetailView
      item={detailItem}
      onBack={() => setScreen(activeCategory ?? "main")}
    />;
  }
  if (screen !== "main" && activeCategory) {
    const category = categoryConfig[activeCategory];
    const { icon: Icon, label, color, data } = category;
    return <div className="flex flex-col h-full" style={{ background: "#f5f7fa" }}>
        <div className="px-5 pt-10 pb-5" style={{ background: "linear-gradient(135deg, #002868, #003fa5)" }}>
          <button onClick={() => setScreen("main")} className="flex items-center gap-1 mb-3" style={{ color: "#C9A227" }}>
            <ChevronLeft size={18} />
            <span className="text-sm">Opportunities</span>
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.15)" }}>
              <Icon size={20} color={color === "#002868" ? "#C9A227" : color} />
            </div>
            <h1 className="text-white text-xl" style={{ fontWeight: 700 }}>{label}</h1>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
          {data.map((item) => <button key={item.id || item.title} onClick={() => {
      setDetailItem(item);
      setScreen("detail");
    }} className="text-left rounded-2xl overflow-hidden transition-all active:scale-95 bg-white border border-slate-100">
              <img src={item.img} alt={item.title} className="w-full object-cover" style={{ height: 120 }} />
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate font-bold text-slate-800">{item.title}</p>
                    <p className="text-xs mt-0.5 truncate text-slate-500">{item.subtitle}</p>
                  </div>
                  <CategoryBadge type={item.type} />
                </div>
                <div className="flex items-center gap-4 mt-3">
                  {item.deadline && <div className="flex items-center gap-1">
                      <Clock size={12} style={{ color: "#C9A227" }} />
                      <span className="text-xs text-slate-500">{item.deadline}</span>
                    </div>}
                  {item.amount && <div className="flex items-center gap-1">
                      <Star size={12} style={{ color: "#C9A227" }} />
                      <span className="text-xs text-slate-500">{item.amount}</span>
                    </div>}
                </div>
              </div>
            </button>)}
        </div>
      </div>;
  }
  return <div className="flex flex-col h-full overflow-y-auto bg-slate-50">
      <div className="px-5 pt-10 pb-6" style={{ background: "linear-gradient(135deg, #002868, #003fa5)" }}>
        <h1 className="text-white text-2xl" style={{ fontWeight: 800 }}>Opportunities</h1>
        <p className="text-sm mt-1 text-slate-300">Explore scholarships, mentors, and more</p>
        <div className="relative mt-4">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#5a6a8a" }} />
          <input
    className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
    placeholder="Search all opportunities..."
    value={searchQuery}
    onChange={(e) => handleSearch(e.target.value)}
    style={{ background: "#ffffff", color: "#0a1628" }}
  />
        </div>
      </div>

      <div className="flex flex-col gap-5 p-5">
        {user?.role === "alumni" && <button
    onClick={() => setScreen("post")}
    className="w-full py-3.5 rounded-2xl text-xs transition-all active:scale-95 font-bold text-center border-2 border-dashed border-[#002868]"
    style={{ background: "#e8edf8", color: "#002868" }}
  >
            + Post a New Opportunity
          </button>}

        <div className="grid grid-cols-2 gap-3">
          {Object.entries(categoryConfig).map(([key, { icon: Icon, label, color, bg, data }]) => <button
    key={key}
    onClick={() => {
      setActiveCategory(key);
      setScreen(key);
    }}
    className="flex flex-col p-4 rounded-2xl text-left transition-all active:scale-95 bg-white border"
    style={{ borderColor: `${color}33` }}
  >
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
                <Icon size={22} style={{ color }} />
              </div>
              <p className="text-xs font-bold text-slate-800">{label}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{data.length} available</p>
              <div className="flex items-center gap-1 mt-2">
                <span className="text-[10px] font-semibold" style={{ color }}>Explore</span>
                <ChevronRight size={10} style={{ color }} />
              </div>
            </button>)}
        </div>

        <div>
          <h3 className="text-sm font-bold text-indigo-950 mb-3">Featured Opportunities</h3>
          <div className="flex flex-col gap-3">
            {opportunities.slice(0, 3).map((item) => <button
    key={item.id || item.title}
    onClick={() => {
      setDetailItem(item);
      setActiveCategory(item.type === "scholarship" ? "scholarships" : item.type === "mentorship" ? "mentorship" : "attachments");
      setScreen("detail");
    }}
    className="flex items-center gap-3 p-3 rounded-2xl text-left transition-all active:scale-95 bg-white border border-slate-100"
  >
                <img src={item.img} alt={item.title} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <CategoryBadge type={item.type} />
                  <p className="text-xs font-bold text-slate-800 mt-1 truncate">{item.title}</p>
                  <p className="text-[10px] text-slate-400 truncate">{item.subtitle}</p>
                  {item.deadline && item.deadline !== "Open" && <div className="flex items-center gap-1 mt-1">
                      <Clock size={10} style={{ color: "#C9A227" }} />
                      <span className="text-[9px] text-[#C9A227] font-semibold">Deadline: {item.deadline}</span>
                    </div>}
                </div>
                <ChevronRight size={16} style={{ color: "#002868" }} className="shrink-0" />
              </button>)}
          </div>
        </div>
      </div>
    </div>;
}
