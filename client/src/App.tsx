import { useState, useEffect } from "react";
import { GraduationCap, Menu, UserSquare2, Sun, Moon, ShieldAlert, Code } from "lucide-react";
import { MockDatabase, User } from "./lib/mockDb";
import Login from "./components/Login";
import Sidebar from "./components/Sidebar";
import AdminDashboard from "./components/AdminDashboard";
import TeacherDashboard from "./components/TeacherDashboard";
import StudentDashboard from "./components/StudentDashboard";
import DeveloperCenter from "./components/DeveloperCenter";

function App() {
  const [db, setDb] = useState<MockDatabase>(() => new MockDatabase());
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>("admin-overview");
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Initialize database and authentication state
  useEffect(() => {
    // Check if user session is saved in localStorage
    const savedUser = localStorage.getItem("sms_active_user");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        // Verify user still exists in current db
        const verifiedUser = db.users.find((u) => u.id === parsed.id);
        if (verifiedUser) {
          setCurrentUser(verifiedUser);
          setDefaultTabForRole(verifiedUser.role);
        } else {
          localStorage.removeItem("sms_active_user");
        }
      } catch (e) {
        console.error("Failed to parse saved user", e);
      }
    }
  }, [db]);

  // Apply dark mode class to root HTML element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const setDefaultTabForRole = (role: "admin" | "teacher" | "student") => {
    if (role === "admin") {
      setActiveTab("admin-overview");
    } else if (role === "teacher") {
      setActiveTab("teacher-overview");
    } else {
      setActiveTab("student-overview");
    }
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem("sms_active_user", JSON.stringify(user));
    setDefaultTabForRole(user.role);
    db.log("User Login", `${user.name} logged into the portal.`, user.email, user.role);
    setDb(Object.create(db)); // trigger update
  };

  const handleLogout = () => {
    if (currentUser) {
      db.log("User Logout", `${currentUser.name} logged out of the portal.`, currentUser.email, currentUser.role);
    }
    setCurrentUser(null);
    localStorage.removeItem("sms_active_user");
    setMobileMenuOpen(false);
  };

  const handleUpdateDb = (updatedDb: MockDatabase) => {
    setDb(updatedDb);
  };

  // Render the appropriate dashboard tab/page
  const renderTabContent = () => {
    if (!currentUser) return null;

    if (activeTab === "developer-center") {
      return <DeveloperCenter />;
    }

    switch (currentUser.role) {
      case "admin":
        return <AdminDashboard db={db} onUpdateDb={handleUpdateDb} activeTab={activeTab} />;
      case "teacher":
        return (
          <TeacherDashboard
            db={db}
            onUpdateDb={handleUpdateDb}
            activeTab={activeTab}
            teacherUserEmail={currentUser.email}
          />
        );
      case "student":
        return (
          <StudentDashboard
            db={db}
            onUpdateDb={handleUpdateDb}
            activeTab={activeTab}
            studentUserEmail={currentUser.email}
          />
        );
      default:
        return null;
    }
  };

  // If user is not logged in, show the login screen
  if (!currentUser) {
    return <Login onLoginSuccess={handleLoginSuccess} users={db.users} />;
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 overflow-hidden transition-colors duration-200">
      {/* Sidebar Navigation */}
      <Sidebar
        user={currentUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        mobileOpen={mobileMenuOpen}
        setMobileOpen={setMobileMenuOpen}
      />

      {/* Main App Container */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header (Hidden during print) */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900 px-6 shadow-sm print:hidden">
          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden cursor-pointer"
          >
            <Menu size={20} />
          </button>

          {/* Current Session Indicator */}
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Current Session:</span>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[10px] font-bold border border-blue-100 dark:border-blue-900">
              {db.getCurrentSession().name} — {db.getCurrentTerm().name}
            </span>
          </div>

          {/* Active User Badges / Controls */}
          <div className="flex items-center gap-3">
            {/* Quick Demo Reset Button for testing */}
            <button
              onClick={() => {
                if (confirm("Are you sure you want to reset all data back to the default seed state? This will clear any changes you made.")) {
                  db.resetToDefault();
                  setDb(Object.create(db));
                  // If current user is deleted, force logout
                  const stillExists = db.users.find((u) => u.id === currentUser.id);
                  if (!stillExists) {
                    handleLogout();
                  } else {
                    setDefaultTabForRole(currentUser.role);
                  }
                  alert("Database reset to default seed data successfully!");
                }
              }}
              className="px-2.5 py-1 text-[10px] font-bold border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 bg-red-50/50 dark:bg-red-950/20 hover:bg-red-100 rounded-lg cursor-pointer transition-colors"
              title="Reset Database to Default Seeds"
            >
              Reset Demo Data
            </button>

            <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 hidden md:inline">
                {currentUser.name}
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {currentUser.role}
              </span>
            </div>
          </div>
        </header>

        {/* Scrollable Content Pane */}
        <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950/40 focus:outline-none">
          {renderTabContent()}
        </main>
      </div>
    </div>
  );
}

export default App;
