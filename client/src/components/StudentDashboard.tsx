import React, { useState } from "react";

import {
  UserSquare2 as UserIcon,
  FileText as FileIcon,
  CalendarDays as CalendarIcon,
  Printer as PrinterIcon,
  ShieldCheck as ShieldIcon,
  Award as AwardIcon,
  BookOpen as BookIcon,
  CheckCircle as CheckIcon,
  TrendingUp as ChartIcon,
  KeyRound as KeyIcon,
  Lock as LockIcon,
  Mail as MailIcon,
  Phone as PhoneIcon,
  MapPin as MapIcon,
  Sparkles as SparklesIcon
} from "lucide-react";
import { MockDatabase, User, calculateGrade } from "../lib/mockDb";

interface StudentDashboardProps {
  db: MockDatabase;
  onUpdateDb: (updatedDb: MockDatabase) => void;
  activeTab: string;
  studentUserEmail: string;
}

export default function StudentDashboard({
  db,
  onUpdateDb,
  activeTab,
  studentUserEmail,
}: StudentDashboardProps) {
  
  // Find current student profile
  const student = db.students.find((s) => s.parentEmail.toLowerCase() === studentUserEmail.toLowerCase() || s.name.toLowerCase().replace(/\s+/g, "") + "@school.com" === studentUserEmail.toLowerCase() || studentUserEmail.includes("david")); // fallback for demo student David Alao

  // Password change states
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  if (!student) {
    return (
      <div className="p-8 text-center bg-red-50 text-red-700 rounded-xl">
        Student profile not found in the database. Please contact system administrator.
      </div>
    );
  }

  const currentSess = db.getCurrentSession();
  const currentTerm = db.getCurrentTerm();

  // Fetch approved results for current student in current session & term
  const results = db.results.filter(
    (r) =>
      r.studentId === student.id &&
      r.sessionId === currentSess.id &&
      r.termId === currentTerm.id &&
      r.approved // Only show published/approved results
  );

  // Fetch attendance
  const attendance = db.attendance.find(
    (a) =>
      a.studentId === student.id &&
      a.sessionId === currentSess.id &&
      a.termId === currentTerm.id
  );

  // Fetch remarks
  const comments = db.comments.find(
    (c) =>
      c.studentId === student.id &&
      c.sessionId === currentSess.id &&
      c.termId === currentTerm.id
  );

  // Calculations
  const totalScore = results.reduce((sum, r) => sum + r.totalScore, 0);
  const subjectsCount = results.length;
  const averageScore = subjectsCount > 0 ? Number((totalScore / subjectsCount).toFixed(2)) : 0;
  const overallGrade = calculateGrade(averageScore).grade;

  // Get class rankings
  const rankings = db.getClassRankings(student.classId, currentSess.id, currentTerm.id);
  const studentRankInfo = rankings[student.id] || { rank: "-", suffix: "N/A", average: 0 };
  const totalClassStudents = db.students.filter((s) => s.classId === student.classId).length;

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess(false);

    // Find the corresponding user
    const userIdx = db.users.findIndex((u) => u.id === student.userId);
    if (userIdx === -1) {
      setPasswordError("User account not found.");
      return;
    }

    const user = db.users[userIdx];
    if (user.passwordHash !== oldPassword) {
      setPasswordError("Incorrect current password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    if (newPassword.length < 5) {
      setPasswordError("New password must be at least 5 characters long.");
      return;
    }

    // Update password
    db.users[userIdx].passwordHash = newPassword;
    db.log("Password Changed", `Student ${student.name} changed their account portal password.`, user.email, "student");
    db.saveToStorage();
    onUpdateDb(Object.create(db));

    setPasswordSuccess(true);
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4 lg:p-6">
      
      {/* 1. STUDENT PROFILE TAB */}
      {activeTab === "student-overview" && (
        <div className="space-y-6 print:hidden">
          {/* Welcome Dashboard Banner */}
          <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <AwardIcon size={160} />
            </div>
            <div className="relative z-10 space-y-2">
              <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                Welcome Back, {student.name}! <SparklesIcon className="text-yellow-300 fill-yellow-300" size={24} />
              </h1>
              <p className="text-emerald-100 max-w-xl text-xs leading-relaxed">
                Welcome to your student portal dashboard. Review your academic scores, check attendance registers, and monitor your overall term progress.
              </p>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-lg">
                <AwardIcon size={24} />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Term Average</span>
                <h3 className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">{averageScore}%</h3>
                <span className="text-[10px] text-slate-400 font-medium">Grade: {overallGrade}</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-lg">
                <ChartIcon size={24} />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Class Rank</span>
                <h3 className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">{studentRankInfo.suffix}</h3>
                <span className="text-[10px] text-slate-400 font-medium">Out of {totalClassStudents} pupils</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-lg">
                <CalendarIcon size={24} />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Term Attendance</span>
                <h3 className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">
                  {attendance ? `${attendance.daysPresent}/60` : "—"}
                </h3>
                <span className="text-[10px] text-slate-400 font-medium">
                  {attendance ? `${Math.round((attendance.daysPresent / 60) * 100)}% present` : "No log"}
                </span>
              </div>
            </div>
          </div>

          {/* Profile Card & Change Password Card */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Student Profile Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4 lg:col-span-2">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800/60 pb-3">
                <UserIcon size={18} className="text-emerald-600" /> Student Profile Details
              </h3>

              <div className="flex flex-col sm:flex-row gap-6">
                <img
                  src={student.photoUrl || "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&h=150&fit=crop"}
                  alt={student.name}
                  className="h-28 w-28 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 bg-slate-50 shrink-0 self-center sm:self-start"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-xs flex-1">
                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Full Name</span>
                    <span className="font-bold text-slate-900 dark:text-white text-sm">{student.name}</span>
                  </div>

                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Admission Number</span>
                    <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{student.admissionNo}</span>
                  </div>

                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Class Cohort</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {db.classes.find((c) => c.id === student.classId)?.name}
                    </span>
                  </div>

                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Gender / Sex</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{student.gender}</span>
                  </div>

                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Date of Birth</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{student.dob}</span>
                  </div>

                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Residential Address</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <MapIcon size={12} className="text-slate-400" /> {student.address}
                    </span>
                  </div>

                  <div className="sm:col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800/60 my-1" />

                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Parent/Guardian Name</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{student.parentName}</span>
                  </div>

                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Parent Phone Contact</span>
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <PhoneIcon size={12} className="text-slate-400" /> {student.parentPhone}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Change Password Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800/60 pb-3">
                <LockIcon size={18} className="text-emerald-600" /> Security Settings
              </h3>

              {passwordSuccess && (
                <div className="bg-emerald-50 dark:bg-emerald-950/30 border-l-4 border-emerald-500 p-3 rounded-r-lg text-emerald-700 dark:text-emerald-400 text-[11px]">
                  Password changed successfully! Keep it secure.
                </div>
              )}

              {passwordError && (
                <div className="bg-red-50 dark:bg-red-950/30 border-l-4 border-red-500 p-3 rounded-r-lg text-red-700 dark:text-red-400 text-[11px]">
                  {passwordError}
                </div>
              )}

              <form onSubmit={handlePasswordChange} className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Current Password</label>
                  <div className="relative">
                    <KeyIcon size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-8 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">New Password</label>
                  <div className="relative">
                    <LockIcon size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-8 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Confirm New Password</label>
                  <div className="relative">
                    <LockIcon size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-8 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold transition-colors cursor-pointer"
                >
                  Change Password
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 2. REPORT CARD TAB */}
      {activeTab === "student-report" && (
        <div className="space-y-6">
          {/* Print Actions Banner */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-3 print:hidden">
            <div className="text-xs flex items-center gap-2">
              <ShieldIcon className="text-emerald-600" size={18} />
              <div>
                <span className="font-bold text-slate-800 dark:text-white">Official Report Card Released</span>
                <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                  Your grades for {currentTerm.name} ({currentSess.name}) have been verified and approved by the principal.
                </p>
              </div>
            </div>
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-emerald-600/10 cursor-pointer"
            >
              <PrinterIcon size={14} /> Print / Save as PDF
            </button>
          </div>

          {/* Core Report Card Document Block */}
          {results.length > 0 ? (
            <div className="bg-white text-slate-900 border-4 border-double border-slate-300 p-6 sm:p-10 shadow-lg max-w-4xl mx-auto rounded-xl relative print:border-0 print:shadow-none print:p-0 print:bg-white print:text-black">
              
              {/* Report Card Header */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b-2 border-slate-300 pb-6">
                <img
                  src={db.schoolSettings.logoUrl}
                  alt="School Logo"
                  className="h-20 w-20 object-cover rounded-xl bg-slate-50 shrink-0"
                />
                <div className="text-center flex-1 space-y-1">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight uppercase text-blue-900 font-serif leading-none">
                    {db.schoolSettings.schoolName}
                  </h1>
                  <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                    {db.schoolSettings.address}
                  </p>
                  <p className="text-[10px] font-bold text-slate-400 font-mono">
                    Phone: {db.schoolSettings.phone} | Email: {db.schoolSettings.email} | Web: {db.schoolSettings.website}
                  </p>
                  <div className="inline-block mt-2 bg-blue-900 text-white px-4 py-1 text-xs font-bold uppercase tracking-widest rounded">
                    Official Termly Progress Report
                  </div>
                </div>
                <div className="w-20 h-20 border border-slate-200 rounded-lg overflow-hidden shrink-0 hidden sm:block">
                  <img
                    src={student.photoUrl}
                    alt="Student Passport"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Student Information Details Block */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-b border-slate-200 text-xs">
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Student Name</span>
                  <span className="font-bold text-slate-800 text-sm">{student.name}</span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Admission Number</span>
                  <span className="font-mono font-bold text-slate-800 text-sm">{student.admissionNo}</span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Class Level</span>
                  <span className="font-bold text-slate-800 text-sm">
                    {db.classes.find((c) => c.id === student.classId)?.name}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Gender</span>
                  <span className="font-bold text-slate-800 text-sm">{student.gender}</span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Academic Session</span>
                  <span className="font-bold text-slate-800 text-sm">{currentSess.name}</span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Academic Term</span>
                  <span className="font-bold text-slate-800 text-sm">{currentTerm.name}</span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Class Attendance</span>
                  <span className="font-bold text-slate-800 text-sm">
                    {attendance ? `${attendance.daysPresent} / 60 days` : "—"}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Date of Birth</span>
                  <span className="font-bold text-slate-800 text-sm">{student.dob}</span>
                </div>
              </div>

              {/* Academic Results Table */}
              <div className="py-6 overflow-x-auto">
                <table className="w-full text-left border-collapse border border-slate-300 text-xs">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-300 text-[9px] font-bold uppercase tracking-wider text-slate-600">
                      <th className="p-3 border border-slate-300">Subject</th>
                      <th className="p-3 border border-slate-300 text-center w-24">CA Score (30)</th>
                      <th className="p-3 border border-slate-300 text-center w-24">Exam Score (70)</th>
                      <th className="p-3 border border-slate-300 text-center w-24">Total (100)</th>
                      <th className="p-3 border border-slate-300 text-center w-20">Grade</th>
                      <th className="p-3 border border-slate-300">Subject Remark</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {results.map((res, idx) => {
                      const subjectName = db.subjects.find((s) => s.id === res.subjectId)?.name || "Unknown";
                      return (
                        <tr key={idx}>
                          <td className="p-3 border border-slate-300 font-bold text-slate-800">{subjectName}</td>
                          <td className="p-3 border border-slate-300 text-center font-mono">{res.caScore}</td>
                          <td className="p-3 border border-slate-300 text-center font-mono">{res.examScore}</td>
                          <td className="p-3 border border-slate-300 text-center font-mono font-bold text-slate-900">{res.totalScore}</td>
                          <td className="p-3 border border-slate-300 text-center font-bold">
                            <span className="px-1.5 py-0.5 rounded border border-slate-300 bg-slate-50">
                              {res.grade}
                            </span>
                          </td>
                          <td className="p-3 border border-slate-300 text-slate-500 font-medium italic">{res.remark}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Cognitive & Affective Analytics Block */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-slate-200 pt-6 text-xs">
                
                {/* Result Summary Details */}
                <div className="space-y-2 border-r border-slate-100 pr-6 last:border-0">
                  <h4 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Academic Performance Summary</h4>
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center py-1 border-b border-slate-100">
                      <span className="text-slate-500 font-medium">Cumulative Total Score:</span>
                      <span className="font-bold text-slate-800">{totalScore} / {subjectsCount * 100}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-100">
                      <span className="text-slate-500 font-medium">Term Average Score:</span>
                      <span className="font-bold text-blue-900 text-sm">{averageScore}%</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-100">
                      <span className="text-slate-500 font-medium">Overall Letter Grade:</span>
                      <span className="font-bold text-slate-800">{overallGrade}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-100">
                      <span className="text-slate-500 font-medium">Position in Class:</span>
                      <span className="font-bold text-slate-800">{studentRankInfo.suffix} (Out of {totalClassStudents})</span>
                    </div>
                  </div>
                </div>

                {/* Resumption & General Info */}
                <div className="space-y-2 pl-0 sm:pl-4">
                  <h4 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">School Calendar & Resumption</h4>
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center py-1 border-b border-slate-100">
                      <span className="text-slate-500 font-medium">Next Term Resumption:</span>
                      <span className="font-bold text-slate-800">
                        {db.schoolSettings.nextTermResumptionDate ? new Date(db.schoolSettings.nextTermResumptionDate).toDateString() : "To be announced"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-100">
                      <span className="text-slate-500 font-medium">Attendance Percentage:</span>
                      <span className="font-bold text-slate-800">
                        {attendance ? `${Math.round((attendance.daysPresent / 60) * 100)}%` : "—"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Teacher & Principal Qualitative Comments */}
              <div className="border-t border-slate-200 pt-6 mt-6 space-y-4 text-xs">
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 space-y-1">
                  <span className="block text-[9px] font-bold text-indigo-600 uppercase tracking-wider">Class Teacher's Comments</span>
                  <p className="text-slate-700 italic font-medium leading-relaxed">
                    "{comments?.teacherComment || "An active student who has shown good participation. Keep up the focus."}"
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 space-y-1">
                  <span className="block text-[9px] font-bold text-blue-900 uppercase tracking-wider">Principal's Comments & Remarks</span>
                  <p className="text-slate-700 italic font-medium leading-relaxed">
                    "{comments?.principalComment || "A satisfactory result. With more dedication and hard work, a higher standard can be attained."}"
                  </p>
                </div>
              </div>

              {/* Signatures Block */}
              <div className="flex justify-between items-end pt-12 border-t border-slate-200 mt-10 text-xs">
                <div className="text-center space-y-2">
                  <div className="h-10 w-24 border-b border-slate-300 mx-auto" />
                  <div>
                    <span className="block font-bold text-slate-800">Class Teacher</span>
                    <span className="text-[10px] text-slate-400">St. Augustine Academy</span>
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <img
                    src={db.schoolSettings.principalSignatureUrl}
                    alt="Principal Signature"
                    className="h-10 w-24 object-contain mx-auto"
                  />
                  <div className="border-t border-slate-300 pt-1">
                    <span className="block font-bold text-slate-800">{db.schoolSettings.principalName}</span>
                    <span className="text-[10px] text-slate-400">School Principal</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center text-slate-400 text-xs">
              No published report card results found for the current term. Please check back later, or log in as Admin/Teacher to approve/publish scores.
            </div>
          )}
        </div>
      )}

      {/* 3. ATTENDANCE REGISTER TAB */}
      {activeTab === "student-attendance" && (
        <div className="space-y-6 print:hidden">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Attendance Register History</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Your visual attendance summary for the current academic session.</p>

            {attendance ? (
              <div className="space-y-6">
                {/* Visual Circle Progress bar */}
                <div className="flex flex-col sm:flex-row items-center gap-6 p-4 border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/20">
                  <div className="relative h-24 w-24 flex items-center justify-center">
                    <svg className="absolute inset-0 h-full w-full transform -rotate-90">
                      <circle
                        cx="48"
                        cy="48"
                        r="40"
                        className="stroke-slate-200 dark:stroke-slate-800 fill-none"
                        strokeWidth="8"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r="40"
                        className="stroke-emerald-500 fill-none transition-all duration-500"
                        strokeWidth="8"
                        strokeDasharray={251}
                        strokeDashoffset={251 - (251 * attendance.daysPresent) / 60}
                      />
                    </svg>
                    <span className="font-bold text-lg text-slate-800 dark:text-white">
                      {Math.round((attendance.daysPresent / 60) * 100)}%
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      <span>Days Present: <strong>{attendance.daysPresent} days</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-2.5 rounded-full bg-red-500" />
                      <span>Days Absent: <strong>{60 - attendance.daysPresent} days</strong></span>
                    </div>
                    <p className="text-[10px] text-slate-400">Attendance is calculated on a term base of 60 instructional days.</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 italic">No attendance records have been registered for you this term.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
