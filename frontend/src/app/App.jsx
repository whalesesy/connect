import { useState, useEffect } from "react";
import { Home, Compass, Users, MessageCircle, User, Bell } from "lucide-react";
import { SplashScreen } from "./components/SplashScreen";
import { AuthScreen } from "./components/AuthScreen";
import { HomeScreen } from "./components/HomeScreen";
import { OpportunitiesScreen } from "./components/OpportunitiesScreen";
import { NetworkScreen } from "./components/NetworkScreen";
import { MessagesScreen } from "./components/MessagesScreen";
import { ProfileScreen } from "./components/ProfileScreen";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { api } from "./services/api";
const navItems = [
  { key: "home", icon: Home, label: "Home" },
  { key: "opportunities", icon: Compass, label: "Opportunities" },
  { key: "network", icon: Users, label: "Network" },
  { key: "messages", icon: MessageCircle, label: "Messages" },
  { key: "profile", icon: User, label: "Profile" }
];
function AppContent() {
  const { user, isLoading, logout } = useAuth();
  const [screen, setScreen] = useState("splash");
  const [activeTab, setActiveTab] = useState("home");
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [profileSubView, setProfileSubView] = useState(null);
  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const data = await api.get("/notifications");
      setNotifications(data || []);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  };
  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 1e4);
      return () => clearInterval(interval);
    } else {
      setNotifications([]);
    }
  }, [user]);
  useEffect(() => {
    if (!isLoading && screen !== "splash") {
      if (user) {
        setScreen(activeTab);
      } else {
        setScreen("auth");
      }
    }
  }, [isLoading, user, activeTab, screen]);
  function handleTabChange(tab) {
    setActiveTab(tab);
    setScreen(tab);
    if (tab !== "profile") {
      setProfileSubView(null);
    }
  }
  const isLoggedIn = !!user;
  const isWide = typeof window !== "undefined" && window.innerWidth > 480;
  const unreadCount = notifications.filter((n) => !n.read).length;
  return <div className="size-full flex items-center justify-center" style={{ background: "#001c4a" }}>
      <div
    className="relative flex flex-col overflow-hidden"
    style={{
      width: "100%",
      maxWidth: 390,
      height: "100%",
      maxHeight: 844,
      background: "#f5f7fa",
      borderRadius: isWide ? 40 : 0,
      boxShadow: isWide ? "0 32px 80px rgba(0,0,0,0.6)" : "none"
    }}
  >
        {isLoggedIn && screen !== "splash" && screen !== "auth" && <div
    className="flex items-center justify-between px-5 py-3.5 shrink-0"
    style={{
      background: "#002868",
      borderBottom: "1.5px solid rgba(201,162,39,0.3)",
      zIndex: 10
    }}
  >
            <span className="text-sm font-extrabold text-white tracking-wider">UEAB CONNECT</span>
            <button
    onClick={() => {
      setActiveTab("profile");
      setScreen("profile");
      setProfileSubView("notifications");
    }}
    className="relative w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 text-white transition-all active:scale-90"
  >
              <Bell size={16} />
              {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-red-500 rounded-full flex items-center justify-center text-[9px] text-white font-extrabold shadow-sm">
                  {unreadCount}
                </span>}
            </button>
          </div>}

        <div className="flex-1 min-h-0">
          {screen === "splash" ? <SplashScreen onStart={() => {
    if (user) {
      setScreen("home");
      setActiveTab("home");
    } else {
      setScreen("auth");
    }
  }} /> : !isLoggedIn ? <AuthScreen onLogin={() => {
    setScreen("home");
    setActiveTab("home");
  }} /> : <>
              {screen === "home" && <HomeScreen onOpportunities={() => handleTabChange("opportunities")} />}
              {screen === "opportunities" && <OpportunitiesScreen />}
              {screen === "network" && <NetworkScreen
    onMessageUser={async (recipientId) => {
      try {
        const data = await api.post("/chat/conversation", { recipientId });
        setSelectedConversation(data);
        setActiveTab("messages");
        setScreen("messages");
      } catch (err) {
        console.error("Error messaging user:", err);
      }
    }}
  />}
              {screen === "messages" && <MessagesScreen
    initialConversation={selectedConversation}
    clearInitialConversation={() => setSelectedConversation(null)}
  />}
              {screen === "profile" && <ProfileScreen
    onLogout={logout}
    subView={profileSubView}
    setSubView={setProfileSubView}
    notifications={notifications}
    refreshNotifications={fetchNotifications}
    onMessageUser={async (recipientId) => {
      try {
        const data = await api.post("/chat/conversation", { recipientId });
        setSelectedConversation(data);
        setActiveTab("messages");
        setScreen("messages");
      } catch (err) {
        console.error("Error messaging user:", err);
      }
    }}
  />}
            </>}
        </div>

        {isLoggedIn && screen !== "splash" && screen !== "auth" && <div
    className="flex items-center justify-around px-2 pt-2 pb-3 shrink-0"
    style={{
      background: "#ffffff",
      borderTop: "1px solid rgba(0,40,104,0.1)",
      boxShadow: "0 -4px 24px rgba(0,40,104,0.08)"
    }}
  >
            {navItems.map(({ key, icon: Icon, label }) => {
    const active = activeTab === key;
    return <button
      key={key}
      onClick={() => handleTabChange(key)}
      className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all active:scale-90"
      style={{ minWidth: 56 }}
    >
                  <div
      className="w-8 h-8 rounded-xl flex items-center justify-center"
      style={{ background: active ? "#002868" : "transparent" }}
    >
                    <Icon size={18} style={{ color: active ? "#C9A227" : "#5a6a8a" }} />
                  </div>
                  <span
      style={{
        fontSize: 10,
        color: active ? "#002868" : "#5a6a8a",
        fontWeight: active ? 700 : 400
      }}
    >
                    {label}
                  </span>
                </button>;
  })}
          </div>}
      </div>
    </div>;
}
export default function App() {
  return <AuthProvider>
      <AppContent />
    </AuthProvider>;
}
