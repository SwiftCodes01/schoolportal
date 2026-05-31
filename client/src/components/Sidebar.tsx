import React from "react";
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  UserSquare2,
  BookOpen,
  CalendarDays,
  FileCheck2,
  Settings,
  History,
  LogOut,
  Moon,
  Sun,
  ClipboardList,
  PenTool,
  FileSpreadsheet,
  FileText,
  Code
} from "lucide-react";
import { User } from "../lib/mockDb";

interface SidebarProps {
  user: User;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (val: boolean) => void;
}

export default function Sidebar({
  user,
  activeTab,
  setActiveTab,
  onLogout,
  darkMode,
  setDarkMode,
  mobileOpen,
  setMobileOpen,
}: SidebarProps) {
  
  // Define navigation items based on role
  const getNavItems = () => {
    switch (user.role) {
      case "admin":
        return [
          { id: "admin-overview", label: "Dashboard Overview", icon: LayoutDashboard },
          { id: "admin-students", label: "Manage Students", icon: Users },
          { id: "admin-teachers", label: "Manage Teachers", icon: UserSquare2 },
          { id: "admin-classes", label: "Classes & Subjects", icon: BookOpen },
          { id: "admin-academic", label: "Academic Settings", icon: CalendarDays },
          { id: "admin-approvals", label: "Approve & Publish", icon: FileCheck2 },
          { id: "admin-settings", label: "School Settings", icon: Settings },
          { id: "admin-logs", label: "Audit Logs", icon: History },
        ];
      case "teacher":
        return [
          { id: "teacher-overview", label: "Dashboard Overview", icon: LayoutDashboard },
          { id: "teacher-students", label: "My Students", icon: Users },
          { id: "teacher-scores", label: "Enter & Edit Scores", icon: PenTool },
          { id: "teacher-attendance", label: "Mark Attendance", icon: ClipboardList },
          { id: "teacher-comments", label: "Comments & Remarks", icon: FileSpreadsheet },
        ];
      case "student":
        return [
          { id: "student-overview", label: "My Profile", icon: UserSquare2 },
          { id: "student-report", label: "View Report Card", icon: FileText },
          { id: "student-attendance", label: "Attendance History", icon: CalendarDays },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    setMobileOpen(false); // Close mobile menu after choice
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 text-slate-300 border-r border-slate-800 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo / Header */}
        <div className="flex h-16 items-center gap-2 px-6 border-b border-slate-800">
          <div className="p-1.5 bg-blue-600 rounded-lg text-white">
            <GraduationCap size={22} />
          </div>
          <div>
            <h1 className="font-bold text-white text-sm tracking-tight leading-none">St. Augustine</h1>
            <span className="text-[10px] text-slate-400 font-medium">Academy Portal</span>
          </div>
        </div>

        {/* User Badge */}
        <div className="px-4 py-4 border-b border-slate-800/60 bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-sm">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <h2 className="text-xs font-bold text-white truncate">{user.name}</h2>
              <span className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">{user.role}</span>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/10"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon size={16} className={isActive ? "text-white" : "text-slate-400"} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-4 border-t border-slate-800/60 my-2" />

          {/* Developer Center Link (Available to all for assessment) */}
          <button
            onClick={() => handleTabClick("developer-center")}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "developer-center"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                : "text-indigo-400 hover:bg-indigo-950/30 hover:text-indigo-300"
            }`}
          >
            <Code size={16} />
            <span>Developer Center</span>
          </button>
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/20 space-y-2">
          {/* Dark / Light Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="w-full flex items-center justify-between px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3">
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              <span>{darkMode ? "Light Mode" : "Dark Mode"}</span>
            </span>
            <div className={`w-8 h-4 rounded-full bg-slate-700 p-0.5 transition-colors ${darkMode ? "bg-blue-600" : ""}`}>
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${darkMode ? "translate-x-4" : ""}`} />
            </div>
          </button>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-colors cursor-pointer"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
