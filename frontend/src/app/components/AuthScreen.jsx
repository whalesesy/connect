import { useState } from "react";
import { Eye, EyeOff, Mail, Lock, GraduationCap, Briefcase, ChevronLeft } from "lucide-react";
import { UEABLogo } from "./UEABLogo";
import { useAuth } from "../context/AuthContext";
import { schools, getDepartments } from "../data/ueabData";

export function AuthScreen({ onLogin }) {
  const { login, register } = useAuth();
  const [view, setView] = useState("login");
  const [showPassword, setShowPassword] = useState(false);

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [regNo, setRegNo] = useState("");
  
  // Cascading dropdown states
  const [selectedSchoolId, setSelectedSchoolId] = useState("");
  const [school, setSchool] = useState("");
  const [dept, setDept] = useState("");
  
  const [yearOfStudy, setYearOfStudy] = useState("");
  const [gradYear, setGradYear] = useState("");
  const [degree, setDegree] = useState("");
  const [occupation, setOccupation] = useState("");
  const [company, setCompany] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Separate checkboxes
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const handleViewChange = (newView) => {
    setView(newView);
    setError("");
    setEmail("");
    setPassword("");
    setRepeatPassword("");
    setShowRegPassword(false);
    setShowRepeatPassword(false);
    setFullName("");
    setRegNo("");
    setSelectedSchoolId("");
    setSchool("");
    setDept("");
    setYearOfStudy("");
    setGradYear("");
    setDegree("");
    setOccupation("");
    setCompany("");
    setTermsAccepted(false);
    setPrivacyAccepted(false);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    
    // Form Validation - Login
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (res.success) {
      if (onLogin) onLogin();
    } else {
      setError(res.message || "Invalid credentials");
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    const isStudent = view === "register-student";

    // Form Validation - Required Fields
    if (!fullName.trim()) {
      setError("Full name is required.");
      return;
    }
    if (!email.trim() || !password.trim()) {
      setError("Email and password are required.");
      return;
    }

    // Email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    // Password strength check
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      setError("Password must be at least 8 characters long, contain at least one uppercase letter, one lowercase letter, one number, and one special character.");
      return;
    }

    // Repeat password check
    if (password !== repeatPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Role-specific check
    if (isStudent) {
      if (!regNo.trim()) {
        setError("Registration number is required.");
        return;
      }
      const regRegex = /^[A-Z]{2,4}\/\d{4}\/\d{3}$/i;
      if (!regRegex.test(regNo.trim())) {
        setError("Registration number must follow the format: BCS/2021/001");
        return;
      }
      if (!school) {
        setError("Please select a school.");
        return;
      }
      if (!dept) {
        setError("Please select a department.");
        return;
      }
      const yStudy = parseInt(yearOfStudy);
      if (isNaN(yStudy) || yStudy < 1 || yStudy > 6) {
        setError("Year of study must be a number between 1 and 6.");
        return;
      }
    } else {
      // Alumni validations
      const gYear = parseInt(gradYear);
      const currentYear = new Date().getFullYear();
      if (isNaN(gYear) || gYear >= currentYear || gYear < 1980) {
        setError(`Graduation year must be previous to the current year (${currentYear}).`);
        return;
      }
      if (!degree.trim()) {
        setError("Degree program is required.");
        return;
      }
      if (!school) {
        setError("Please select a school.");
        return;
      }
      if (!dept) {
        setError("Please select a department.");
        return;
      }
      if (!occupation.trim()) {
        setError("Occupation is required.");
        return;
      }
      if (!company.trim()) {
        setError("Current organization is required.");
        return;
      }
    }

    // Checkboxes validation
    if (!termsAccepted) {
      setError("You must accept the Terms & Conditions.");
      return;
    }
    if (!privacyAccepted) {
      setError("You must accept the Privacy Agreement.");
      return;
    }

    setError("");
    setLoading(true);

    const parts = fullName.trim().split(/\s+/);
    const firstName = parts[0] || "";
    const lastName = parts.slice(1).join(" ") || "";

    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);
    formData.append("firstName", firstName);
    formData.append("lastName", lastName);
    formData.append("role", isStudent ? "student" : "alumni");

    if (isStudent) {
      formData.append("registrationNumber", regNo.trim());
      formData.append("school", school);
      formData.append("department", dept);
      formData.append("yearOfStudy", yearOfStudy ? parseInt(yearOfStudy).toString() : "");
    } else {
      formData.append("graduationYear", gradYear);
      formData.append("degreeProgram", degree.trim());
      formData.append("school", school);
      formData.append("department", dept);
      formData.append("occupation", occupation.trim());
      formData.append("company", company.trim());
    }

    const res = await register(formData);
    setLoading(false);
    if (res.success) {
      if (onLogin) onLogin();
    } else {
      setError(res.message || "Registration failed");
    }
  };

  if (view === "register-select") {
    return (
      <div className="flex flex-col h-full bg-[#f0f4ff]">
        <div className="px-6 pt-12 pb-6" style={{ background: "#002868" }}>
          <button onClick={() => handleViewChange("login")} className="flex items-center gap-1 mb-4" style={{ color: "#C9A227" }}>
            <ChevronLeft size={18} />
            <span className="text-sm">Back</span>
          </button>
          <h1 className="text-white text-xl" style={{ fontWeight: 700 }}>Create Account</h1>
          <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.6)" }}>I am a...</p>
        </div>
        <div className="flex flex-col gap-4 p-6 flex-1">
          <button
            onClick={() => handleViewChange("register-student")}
            className="flex items-center gap-4 p-5 rounded-2xl border-2 transition-all active:scale-95"
            style={{ borderColor: "#002868", background: "#ffffff" }}
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "#002868" }}>
              <GraduationCap size={24} color="#C9A227" />
            </div>
            <div className="text-left">
              <p style={{ color: "#002868", fontWeight: 600 }}>Student</p>
              <p className="text-xs mt-0.5" style={{ color: "#5a6a8a" }}>Currently enrolled at UEAB</p>
            </div>
          </button>
          <button
            onClick={() => handleViewChange("register-alumni")}
            className="flex items-center gap-4 p-5 rounded-2xl border-2 transition-all active:scale-95"
            style={{ borderColor: "#C9A227", background: "#ffffff" }}
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "#C9A227" }}>
              <Briefcase size={24} color="#002868" />
            </div>
            <div className="text-left">
              <p style={{ color: "#002868", fontWeight: 600 }}>Alumni</p>
              <p className="text-xs mt-0.5" style={{ color: "#5a6a8a" }}>UEAB graduate, offering opportunities</p>
            </div>
          </button>
        </div>
      </div>
    );
  }

  if (view === "register-student" || view === "register-alumni") {
    const isStudent = view === "register-student";

    return (
      <form onSubmit={handleRegisterSubmit} className="flex flex-col h-full bg-[#f0f4ff] overflow-y-auto">
        <div className="px-6 pt-12 pb-6" style={{ background: "#002868" }}>
          <button type="button" onClick={() => handleViewChange("register-select")} className="flex items-center gap-1 mb-4" style={{ color: "#C9A227" }}>
            <ChevronLeft size={18} />
            <span className="text-sm">Back</span>
          </button>
          <h1 className="text-white text-xl" style={{ fontWeight: 700 }}>
            {isStudent ? "Student Registration" : "Alumni Registration"}
          </h1>
        </div>
        <div className="p-6 flex flex-col gap-4">
          {error && (
            <div className="p-3 rounded-xl text-xs font-semibold" style={{ background: "#fdecea", color: "#c0392b" }}>
              {error}
            </div>
          )}

          <div>
            <label className="text-xs mb-1 block" style={{ color: "#5a6a8a" }}>Full Name</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl text-sm outline-none"
              placeholder={isStudent ? "e.g. John Kamau" : "e.g. Dr. Grace Mwangi"}
              style={{ background: "#ffffff", border: "1.5px solid rgba(0,40,104,0.15)", color: "#002868" }}
            />
          </div>

          {isStudent ? (
            <>
              <div>
                <label className="text-xs mb-1 block" style={{ color: "#5a6a8a" }}>Registration Number</label>
                <input
                  required
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  placeholder="e.g. BCS/2021/001"
                  style={{ background: "#ffffff", border: "1.5px solid rgba(0,40,104,0.15)", color: "#002868" }}
                />
              </div>
              
              <div>
                <label className="text-xs mb-1 block" style={{ color: "#5a6a8a" }}>School</label>
                <select
                  required
                  value={selectedSchoolId}
                  onChange={(e) => {
                    const sId = e.target.value;
                    setSelectedSchoolId(sId);
                    const found = schools.find((s) => s.id === sId);
                    setSchool(found ? found.label : "");
                    setDept("");
                  }}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  style={{ background: "#ffffff", border: "1.5px solid rgba(0,40,104,0.15)", color: "#002868" }}
                >
                  <option value="" style={{ color: "#002868" }}>-- Choose School --</option>
                  {schools.map((s) => (
                    <option key={s.id} value={s.id} style={{ color: "#002868" }}>{s.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs mb-1 block" style={{ color: "#5a6a8a" }}>Department</label>
                <select
                  required
                  value={dept}
                  onChange={(e) => setDept(e.target.value)}
                  disabled={!selectedSchoolId}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none disabled:opacity-50"
                  style={{ background: "#ffffff", border: "1.5px solid rgba(0,40,104,0.15)", color: "#002868" }}
                >
                  <option value="" style={{ color: "#002868" }}>{selectedSchoolId ? "-- Choose Department --" : "-- Select a School First --"}</option>
                  {getDepartments(selectedSchoolId).map((d) => (
                    <option key={d} value={d} style={{ color: "#002868" }}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs mb-1 block" style={{ color: "#5a6a8a" }}>Year of Study</label>
                <input
                  required
                  type="number"
                  min="1"
                  max="6"
                  value={yearOfStudy}
                  onChange={(e) => setYearOfStudy(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  placeholder="e.g. 3"
                  style={{ background: "#ffffff", border: "1.5px solid rgba(0,40,104,0.15)", color: "#002868" }}
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="text-xs mb-1 block" style={{ color: "#5a6a8a" }}>Graduation Year</label>
                <input
                  required
                  type="number"
                  min="1980"
                  max="2030"
                  value={gradYear}
                  onChange={(e) => setGradYear(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  placeholder="e.g. 2018"
                  style={{ background: "#ffffff", border: "1.5px solid rgba(0,40,104,0.15)", color: "#002868" }}
                />
              </div>

              <div>
                <label className="text-xs mb-1 block" style={{ color: "#5a6a8a" }}>School</label>
                <select
                  required
                  value={selectedSchoolId}
                  onChange={(e) => {
                    const sId = e.target.value;
                    setSelectedSchoolId(sId);
                    const found = schools.find((s) => s.id === sId);
                    setSchool(found ? found.label : "");
                    setDept("");
                  }}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  style={{ background: "#ffffff", border: "1.5px solid rgba(0,40,104,0.15)", color: "#002868" }}
                >
                  <option value="" style={{ color: "#002868" }}>-- Choose School --</option>
                  {schools.map((s) => (
                    <option key={s.id} value={s.id} style={{ color: "#002868" }}>{s.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs mb-1 block" style={{ color: "#5a6a8a" }}>Department</label>
                <select
                  required
                  value={dept}
                  onChange={(e) => setDept(e.target.value)}
                  disabled={!selectedSchoolId}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none disabled:opacity-50"
                  style={{ background: "#ffffff", border: "1.5px solid rgba(0,40,104,0.15)", color: "#002868" }}
                >
                  <option value="" style={{ color: "#002868" }}>{selectedSchoolId ? "-- Choose Department --" : "-- Select a School First --"}</option>
                  {getDepartments(selectedSchoolId).map((d) => (
                    <option key={d} value={d} style={{ color: "#002868" }}>{d}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="text-xs mb-1 block" style={{ color: "#5a6a8a" }}>Degree Program</label>
                <input
                  required
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  placeholder="e.g. BSc. Computer Science"
                  style={{ background: "#ffffff", border: "1.5px solid rgba(0,40,104,0.15)", color: "#002868" }}
                />
              </div>

              <div>
                <label className="text-xs mb-1 block" style={{ color: "#5a6a8a" }}>Occupation</label>
                <input
                  required
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  placeholder="e.g. Software Engineer"
                  style={{ background: "#ffffff", border: "1.5px solid rgba(0,40,104,0.15)", color: "#002868" }}
                />
              </div>

              <div>
                <label className="text-xs mb-1 block" style={{ color: "#5a6a8a" }}>Current Organization</label>
                <input
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  placeholder="e.g. Safaricom PLC"
                  style={{ background: "#ffffff", border: "1.5px solid rgba(0,40,104,0.15)", color: "#002868" }}
                />
              </div>
            </>
          )}

          <div>
            <label className="text-xs mb-1 block" style={{ color: "#5a6a8a" }}>Email Address</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl text-sm outline-none"
              placeholder="you@example.com"
              style={{ background: "#ffffff", border: "1.5px solid rgba(0,40,104,0.15)", color: "#002868" }}
            />
          </div>

          <div>
            <label className="text-xs mb-1 block" style={{ color: "#5a6a8a" }}>Password</label>
            <div className="relative">
              <input
                required
                type={showRegPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 pr-10 rounded-xl text-sm outline-none"
                placeholder="Create a strong password"
                style={{ background: "#ffffff", border: "1.5px solid rgba(0,40,104,0.15)", color: "#002868" }}
              />
              <button type="button" onClick={() => setShowRegPassword(!showRegPassword)} className="absolute right-4 top-1/2 -translate-y-1/2">
                {showRegPassword ? <EyeOff size={16} style={{ color: "#5a6a8a" }} /> : <Eye size={16} style={{ color: "#5a6a8a" }} />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs mb-1 block" style={{ color: "#5a6a8a" }}>Repeat Password</label>
            <div className="relative">
              <input
                required
                type={showRepeatPassword ? "text" : "password"}
                value={repeatPassword}
                onChange={(e) => setRepeatPassword(e.target.value)}
                className="w-full px-4 py-3 pr-10 rounded-xl text-sm outline-none"
                placeholder="Confirm your password"
                style={{ background: "#ffffff", border: "1.5px solid rgba(0,40,104,0.15)", color: "#002868" }}
              />
              <button type="button" onClick={() => setShowRepeatPassword(!showRepeatPassword)} className="absolute right-4 top-1/2 -translate-y-1/2">
                {showRepeatPassword ? <EyeOff size={16} style={{ color: "#5a6a8a" }} /> : <Eye size={16} style={{ color: "#5a6a8a" }} />}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 mt-2 mb-2">
            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                id="terms"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-1 cursor-pointer"
              />
              <label htmlFor="terms" className="text-xs select-none cursor-pointer" style={{ color: "#5a6a8a", lineHeight: "1.3" }}>
                I agree to the <span style={{ color: "#002868", fontWeight: 700 }}>Terms & Conditions</span> of UEAB Baraton Connect.
              </label>
            </div>

            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                id="privacy"
                checked={privacyAccepted}
                onChange={(e) => setPrivacyAccepted(e.target.checked)}
                className="mt-1 cursor-pointer"
              />
              <label htmlFor="privacy" className="text-xs select-none cursor-pointer" style={{ color: "#5a6a8a", lineHeight: "1.3" }}>
                I agree to the <span style={{ color: "#002868", fontWeight: 700 }}>Privacy Agreement</span> of UEAB Baraton Connect.
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl text-sm mt-2 transition-all active:scale-95 disabled:opacity-50"
            style={{ background: "#002868", color: "#ffffff", fontWeight: 700 }}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleLoginSubmit} className="flex flex-col h-full bg-[#f0f4ff]">
      <div
        className="flex flex-col items-center px-6 pt-16 pb-10"
        style={{ background: "linear-gradient(160deg, #002868 0%, #004ecc 100%)" }}
      >
        <UEABLogo size="md" />
        <h1 className="text-white text-2xl mt-4" style={{ fontWeight: 700 }}>Welcome Back</h1>
        <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.75)" }}>Sign in to your UniConnect account</p>
      </div>

      <div className="flex flex-col gap-4 p-6 flex-1 bg-[#f0f4ff]">
        {error && (
          <div className="p-3 rounded-xl text-xs font-semibold" style={{ background: "#fdecea", color: "#c0392b" }}>
            {error}
          </div>
        )}

        <div>
          <label className="text-xs mb-1 block" style={{ color: "#5a6a8a" }}>Email Address</label>
          <div className="relative">
            <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "#002868" }} />
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none"
              placeholder="you@ueab.ac.ke"
              style={{ background: "#ffffff", border: "1.5px solid rgba(0,40,104,0.15)", color: "#002868" }}
            />
          </div>
        </div>
        
        <div>
          <label className="text-xs mb-1 block" style={{ color: "#5a6a8a" }}>Password</label>
          <div className="relative">
            <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "#002868" }} />
            <input
              required
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-10 py-3 rounded-xl text-sm outline-none"
              placeholder="Enter your password"
              style={{ background: "#ffffff", border: "1.5px solid rgba(0,40,104,0.15)", color: "#002868" }}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2">
              {showPassword ? <EyeOff size={16} style={{ color: "#5a6a8a" }} /> : <Eye size={16} style={{ color: "#5a6a8a" }} />}
            </button>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: "#5a6a8a" }}>
            <input type="checkbox" className="w-3.5 h-3.5 rounded border-slate-300" style={{ color: "#002868" }} />
            Remember me
          </label>
          <button type="button" className="text-xs" style={{ color: "#C9A227", fontWeight: 600 }}>Forgot Password?</button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-2xl text-sm mt-2 transition-all active:scale-95 disabled:opacity-50"
          style={{ background: "#002868", color: "#ffffff", fontWeight: 700 }}
        >
          {loading ? "Signing In..." : "Sign In"}
        </button>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px" style={{ background: "rgba(0,40,104,0.12)" }} />
          <span className="text-xs" style={{ color: "#5a6a8a" }}>or</span>
          <div className="flex-1 h-px" style={{ background: "rgba(0,40,104,0.12)" }} />
        </div>

        <button
          type="button"
          className="w-full py-4 rounded-2xl text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
          style={{ border: "1.5px solid rgba(0,40,104,0.2)", background: "#ffffff", color: "#002868", fontWeight: 600 }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Continue with Google
        </button>

        <p className="text-center text-sm" style={{ color: "#5a6a8a" }}>
          Don't have an account?{" "}
          <button type="button" onClick={() => handleViewChange("register-select")} style={{ color: "#002868", fontWeight: 600 }}>
            Register
          </button>
        </p>
      </div>
    </form>
  );
}
