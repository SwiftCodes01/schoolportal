import React, { useState } from "react";
import {
  BookOpen,
  Users,
  PenTool,
  ClipboardList,
  FileSpreadsheet,
  CheckCircle,
  Save,
  Send,
  AlertCircle,
  Sparkles,
  Info,
  ChevronRight
} from "lucide-react";
import {
  MockDatabase,
  Teacher,
  Student,
  Result,
  calculateGrade,
  Attendance,
  TermComment
} from "../lib/mockDb";

interface TeacherDashboardProps {
  db: MockDatabase;
  onUpdateDb: (updatedDb: MockDatabase) => void;
  activeTab: string;
  teacherUserEmail: string;
}

export default function TeacherDashboard({
  db,
  onUpdateDb,
  activeTab,
  teacherUserEmail,
}: TeacherDashboardProps) {
  
  // Find current teacher profile
  const teacher = db.teachers.find((t) => t.email.toLowerCase() === teacherUserEmail.toLowerCase());

  // Component States
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  
  // Scores entry states
  const [scoreEntries, setScoreEntries] = useState<{
    [studentId: string]: { caScore: string; examScore: string; remark: string };
  }>({});
  const [scoreSuccess, setScoreSuccess] = useState(false);

  // Attendance entry states
  const [attendanceEntries, setAttendanceEntries] = useState<{
    [studentId: string]: { daysPresent: string };
  }>({});
  const [attendanceSuccess, setAttendanceSuccess] = useState(false);

  // Comments entry states
  const [commentEntries, setCommentEntries] = useState<{
    [studentId: string]: { teacherComment: string };
  }>({});
  const [commentSuccess, setCommentSuccess] = useState(false);

  if (!teacher) {
    return (
      <div className="p-8 text-center bg-red-50 text-red-700 rounded-xl">
        Teacher profile not found in the database. Please contact system administrator.
      </div>
    );
  }

  const triggerDbUpdate = (action: string, details: string) => {
    db.log(action, details, teacher.email, "teacher");
    db.saveToStorage();
    onUpdateDb(Object.create(db)); // Trigger re-render
  };

  // Load scores for selected Class + Subject
  const handleLoadScores = (classId: string, subjectId: string) => {
    setSelectedClassId(classId);
    setSelectedSubjectId(subjectId);

    const currentSess = db.getCurrentSession();
    const currentTerm = db.getCurrentTerm();
    const classStudents = db.students.filter((s) => s.classId === classId);

    const entries: typeof scoreEntries = {};
    classStudents.forEach((student) => {
      const existingResult = db.results.find(
        (r) =>
          r.studentId === student.id &&
          r.classId === classId &&
          r.subjectId === subjectId &&
          r.sessionId === currentSess.id &&
          r.termId === currentTerm.id
      );

      entries[student.id] = {
        caScore: existingResult ? String(existingResult.caScore) : "",
        examScore: existingResult ? String(existingResult.examScore) : "",
        remark: existingResult ? existingResult.remark : "",
      };
    });

    setScoreEntries(entries);
  };

  // Save scores as Draft
  const handleSaveScoresDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const currentSess = db.getCurrentSession();
    const currentTerm = db.getCurrentTerm();

    Object.entries(scoreEntries).forEach(([studentId, scores]) => {
      const ca = parseFloat(scores.caScore) || 0;
      const exam = parseFloat(scores.examScore) || 0;
      const total = ca + exam;
      const { grade } = calculateGrade(total);

      // Check if result already exists
      const existingIndex = db.results.findIndex(
        (r) =>
          r.studentId === studentId &&
          r.classId === selectedClassId &&
          r.subjectId === selectedSubjectId &&
          r.sessionId === currentSess.id &&
          r.termId === currentTerm.id
      );

      const resultData: Result = {
        id: existingIndex !== -1 ? db.results[existingIndex].id : "res-" + Date.now() + Math.random().toString(36).substr(2, 5),
        studentId,
        classId: selectedClassId,
        subjectId: selectedSubjectId,
        sessionId: currentSess.id,
        termId: currentTerm.id,
        caScore: ca,
        examScore: exam,
        totalScore: total,
        grade,
        remark: scores.remark || calculateGrade(total).remark,
        submitted: existingIndex !== -1 ? db.results[existingIndex].submitted : false,
        approved: existingIndex !== -1 ? db.results[existingIndex].approved : false,
      };

      if (existingIndex !== -1) {
        db.results[existingIndex] = resultData;
      } else {
        db.results.push(resultData);
      }
    });

    const clsName = db.classes.find((c) => c.id === selectedClassId)?.name || "";
    const subName = db.subjects.find((s) => s.id === selectedSubjectId)?.name || "";

    setScoreSuccess(true);
    triggerDbUpdate("Scores Draft Saved", `Saved draft academic results for ${subName} in class ${clsName}.`);
    setTimeout(() => setScoreSuccess(false), 3000);
  };

  // Submit scores to Admin
  const handleSubmitScores = () => {
    const currentSess = db.getCurrentSession();
    const currentTerm = db.getCurrentTerm();

    // First save the current values
    Object.entries(scoreEntries).forEach(([studentId, scores]) => {
      const ca = parseFloat(scores.caScore) || 0;
      const exam = parseFloat(scores.examScore) || 0;
      const total = ca + exam;
      const { grade } = calculateGrade(total);

      const existingIndex = db.results.findIndex(
        (r) =>
          r.studentId === studentId &&
          r.classId === selectedClassId &&
          r.subjectId === selectedSubjectId &&
          r.sessionId === currentSess.id &&
          r.termId === currentTerm.id
      );

      const resultData: Result = {
        id: existingIndex !== -1 ? db.results[existingIndex].id : "res-" + Date.now() + Math.random().toString(36).substr(2, 5),
        studentId,
        classId: selectedClassId,
        subjectId: selectedSubjectId,
        sessionId: currentSess.id,
        termId: currentTerm.id,
        caScore: ca,
        examScore: exam,
        totalScore: total,
        grade,
        remark: scores.remark || calculateGrade(total).remark,
        submitted: true, // Mark as submitted
        approved: false,
      };

      if (existingIndex !== -1) {
        db.results[existingIndex] = resultData;
      } else {
        db.results.push(resultData);
      }
    });

    const clsName = db.classes.find((c) => c.id === selectedClassId)?.name || "";
    const subName = db.subjects.find((s) => s.id === selectedSubjectId)?.name || "";

    setScoreSuccess(true);
    triggerDbUpdate("Scores Submitted", `Submitted academic results for ${subName} (${clsName}) to Admin for publishing approval.`);
    setTimeout(() => setScoreSuccess(false), 3000);
  };

  // Load Attendance data
  const handleLoadAttendance = (classId: string) => {
    setSelectedClassId(classId);
    const currentSess = db.getCurrentSession();
    const currentTerm = db.getCurrentTerm();
    const classStudents = db.students.filter((s) => s.classId === classId);

    const entries: typeof attendanceEntries = {};
    classStudents.forEach((student) => {
      const att = db.attendance.find(
        (a) =>
          a.studentId === student.id &&
          a.sessionId === currentSess.id &&
          a.termId === currentTerm.id
      );
      entries[student.id] = {
        daysPresent: att ? String(att.daysPresent) : "60",
      };
    });
    setAttendanceEntries(entries);
  };

  const handleSaveAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    const currentSess = db.getCurrentSession();
    const currentTerm = db.getCurrentTerm();

    Object.entries(attendanceEntries).forEach(([studentId, data]) => {
      const present = parseInt(data.daysPresent) || 0;

      const existingIndex = db.attendance.findIndex(
        (a) =>
          a.studentId === studentId &&
          a.sessionId === currentSess.id &&
          a.termId === currentTerm.id
      );

      const attendanceData: Attendance = {
        id: existingIndex !== -1 ? db.attendance[existingIndex].id : "att-" + Date.now() + Math.random().toString(36).substr(2, 5),
        studentId,
        sessionId: currentSess.id,
        termId: currentTerm.id,
        totalDays: 60,
        daysPresent: present,
      };

      if (existingIndex !== -1) {
        db.attendance[existingIndex] = attendanceData;
      } else {
        db.attendance.push(attendanceData);
      }
    });

    const clsName = db.classes.find((c) => c.id === selectedClassId)?.name || "";
    setAttendanceSuccess(true);
    triggerDbUpdate("Attendance Updated", `Recorded student attendance register for class ${clsName}.`);
    setTimeout(() => setAttendanceSuccess(false), 3000);
  };

  // Load Comments data
  const handleLoadComments = (classId: string) => {
    setSelectedClassId(classId);
    const currentSess = db.getCurrentSession();
    const currentTerm = db.getCurrentTerm();
    const classStudents = db.students.filter((s) => s.classId === classId);

    const entries: typeof commentEntries = {};
    classStudents.forEach((student) => {
      const comm = db.comments.find(
        (c) =>
          c.studentId === student.id &&
          c.sessionId === currentSess.id &&
          c.termId === currentTerm.id
      );
      entries[student.id] = {
        teacherComment: comm ? comm.teacherComment : "",
      };
    });
    setCommentEntries(entries);
  };

  const handleSaveComments = (e: React.FormEvent) => {
    e.preventDefault();
    const currentSess = db.getCurrentSession();
    const currentTerm = db.getCurrentTerm();

    Object.entries(commentEntries).forEach(([studentId, data]) => {
      const existingIndex = db.comments.findIndex(
        (c) =>
          c.studentId === studentId &&
          c.sessionId === currentSess.id &&
          c.termId === currentTerm.id
      );

      const commentData: TermComment = {
        id: existingIndex !== -1 ? db.comments[existingIndex].id : "comm-" + Date.now() + Math.random().toString(36).substr(2, 5),
        studentId,
        sessionId: currentSess.id,
        termId: currentTerm.id,
        teacherComment: data.teacherComment,
        principalComment: existingIndex !== -1 ? db.comments[existingIndex].principalComment : "",
      };

      if (existingIndex !== -1) {
        db.comments[existingIndex] = commentData;
      } else {
        db.comments.push(commentData);
      }
    });

    const clsName = db.classes.find((c) => c.id === selectedClassId)?.name || "";
    setCommentSuccess(true);
    triggerDbUpdate("Teacher Remarks Saved", `Added termly remarks and performance evaluations for class ${clsName}.`);
    setTimeout(() => setCommentSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-4 lg:p-6 print:hidden">
      {/* 1. OVERVIEW TAB */}
      {activeTab === "teacher-overview" && (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <div className="bg-gradient-to-r from-indigo-700 to-purple-800 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <BookOpen size={160} />
            </div>
            <div className="relative z-10 space-y-2">
              <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                Hello, {teacher.name}! <Sparkles className="text-yellow-300 fill-yellow-300" size={24} />
              </h1>
              <p className="text-indigo-100 max-w-xl text-xs leading-relaxed">
                Welcome to your teaching console. You can enter grades, record student attendance, and submit comments for classes assigned to you.
              </p>
            </div>
          </div>

          {/* Assigned Classes Heading */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-wider">My Assigned Classes & Subjects</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {teacher.assignments.map((as, idx) => {
                const cls = db.classes.find((c) => c.id === as.classId);
                const sub = db.subjects.find((s) => s.id === as.subjectId);
                if (!cls || !sub) return null;

                const classStudentCount = db.students.filter((s) => s.classId === cls.id).length;

                return (
                  <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4 flex flex-col justify-between hover:border-indigo-400 dark:hover:border-indigo-800 transition-all">
                    <div className="space-y-1">
                      <div className="inline-flex px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 text-[10px] font-bold uppercase tracking-wider">
                        {sub.code}
                      </div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-base leading-snug">{sub.name}</h3>
                      <p className="text-xs text-slate-500 font-medium">Class: {cls.name}</p>
                    </div>

                    <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-800/60 pt-3">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                        <Users size={12} /> {classStudentCount} Students
                      </span>
                      <button
                        onClick={() => handleLoadScores(cls.id, sub.id)}
                        className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 flex items-center gap-0.5 cursor-pointer"
                      >
                        Enter Grades <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 2. MY STUDENTS TAB */}
      {activeTab === "teacher-students" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Class Student Registers</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Select an assigned class to review the student roster and parent contacts.</p>

            <div className="space-y-1 max-w-sm">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Class</label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none"
              >
                <option value="">Select Class...</option>
                {Array.from(new Set(teacher.assignments.map((a) => a.classId))).map((clsId) => {
                  const name = db.classes.find((c) => c.id === clsId)?.name;
                  return <option key={clsId} value={clsId}>{name}</option>;
                })}
              </select>
            </div>
          </div>

          {selectedClassId ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="p-4">Student Name</th>
                    <th className="p-4">Admission No</th>
                    <th className="p-4">Gender</th>
                    <th className="p-4">Parent Contact Name</th>
                    <th className="p-4">Parent Phone</th>
                    <th className="p-4">Parent Email</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                  {db.students.filter((s) => s.classId === selectedClassId).length > 0 ? (
                    db.students
                      .filter((s) => s.classId === selectedClassId)
                      .map((student) => (
                        <tr key={student.id}>
                          <td className="p-4 font-bold text-slate-800 dark:text-white">
                            <div className="flex items-center gap-3">
                              <img
                                src={student.photoUrl}
                                alt={student.name}
                                className="h-8 w-8 rounded-full object-cover"
                              />
                              <span>{student.name}</span>
                            </div>
                          </td>
                          <td className="p-4 font-mono font-bold text-slate-500">{student.admissionNo}</td>
                          <td className="p-4">{student.gender}</td>
                          <td className="p-4 text-slate-700 dark:text-slate-300">{student.parentName}</td>
                          <td className="p-4 font-mono text-slate-600 dark:text-slate-400">{student.parentPhone}</td>
                          <td className="p-4 text-slate-500">{student.parentEmail || "N/A"}</td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        No students enrolled in this class.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-slate-400 text-xs">
              Select a class from the dropdown to view the roster.
            </div>
          )}
        </div>
      )}

      {/* 3. ENTER SCORES TAB */}
      {activeTab === "teacher-scores" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Academic Score Entry</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Select a class and subject combination to enter Continuous Assessment (CA) and Exam scores.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assigned Duty</label>
                <select
                  value={`${selectedClassId}|${selectedSubjectId}`}
                  onChange={(e) => {
                    const [clsId, subId] = e.target.value.split("|");
                    if (clsId && subId) {
                      handleLoadScores(clsId, subId);
                    } else {
                      setSelectedClassId("");
                      setSelectedSubjectId("");
                    }
                  }}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none"
                >
                  <option value="">Choose Class & Subject...</option>
                  {teacher.assignments.map((as, idx) => {
                    const cls = db.classes.find((c) => c.id === as.classId);
                    const sub = db.subjects.find((s) => s.id === as.subjectId);
                    if (!cls || !sub) return null;
                    return (
                      <option key={idx} value={`${cls.id}|${sub.id}`}>
                        {cls.name} — {sub.name}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          </div>

          {selectedClassId && selectedSubjectId ? (
            <form onSubmit={handleSaveScoresDraft} className="space-y-4">
              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-center gap-3">
                <div className="text-xs flex items-center gap-2">
                  <Info className="text-indigo-600" size={16} />
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Grading Parameters:
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 text-[11px] ml-1">
                      Max CA Score: {db.schoolSettings.caMaxScore} | Max Exam Score: {db.schoolSettings.examMaxScore}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Save size={14} /> Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitScores}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-md shadow-indigo-600/10 transition-colors cursor-pointer"
                  >
                    <Send size={14} /> Submit to Admin
                  </button>
                </div>
              </div>

              {scoreSuccess && (
                <div className="bg-emerald-50 dark:bg-emerald-950/30 border-l-4 border-emerald-500 p-4 rounded-r-lg text-emerald-700 dark:text-emerald-400 text-xs">
                  Scores recorded successfully!
                </div>
              )}

              {/* Score Input Table */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="p-4">Student Name</th>
                      <th className="p-4 w-32">CA Score (Max 30)</th>
                      <th className="p-4 w-32">Exam Score (Max 70)</th>
                      <th className="p-4 w-28">Total</th>
                      <th className="p-4 w-28">Grade</th>
                      <th className="p-4">Teacher's Remark</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                    {db.students.filter((s) => s.classId === selectedClassId).length > 0 ? (
                      db.students
                        .filter((s) => s.classId === selectedClassId)
                        .map((student) => {
                          const entry = scoreEntries[student.id] || { caScore: "", examScore: "", remark: "" };
                          const caVal = parseFloat(entry.caScore) || 0;
                          const examVal = parseFloat(entry.examScore) || 0;
                          const totalVal = caVal + examVal;
                          const grading = calculateGrade(totalVal);

                          // Check if already approved (if so, inputs should be read-only for security)
                          const isApproved = db.results.some(
                            (r) =>
                              r.studentId === student.id &&
                              r.classId === selectedClassId &&
                              r.subjectId === selectedSubjectId &&
                              r.sessionId === db.getCurrentSession().id &&
                              r.termId === db.getCurrentTerm().id &&
                              r.approved
                          );

                          return (
                            <tr key={student.id} className="hover:bg-slate-50/20">
                              <td className="p-4">
                                <div className="font-bold text-slate-900 dark:text-white">{student.name}</div>
                                <span className="text-[10px] text-slate-400 font-mono">{student.admissionNo}</span>
                              </td>
                              <td className="p-4">
                                <input
                                  type="number"
                                  min={0}
                                  max={db.schoolSettings.caMaxScore}
                                  required
                                  disabled={isApproved}
                                  value={entry.caScore}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    if (Number(val) > db.schoolSettings.caMaxScore) return;
                                    setScoreEntries({
                                      ...scoreEntries,
                                      [student.id]: { ...entry, caScore: val },
                                    });
                                  }}
                                  className="w-20 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono font-bold text-center disabled:opacity-50"
                                />
                              </td>
                              <td className="p-4">
                                <input
                                  type="number"
                                  min={0}
                                  max={db.schoolSettings.examMaxScore}
                                  required
                                  disabled={isApproved}
                                  value={entry.examScore}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    if (Number(val) > db.schoolSettings.examMaxScore) return;
                                    setScoreEntries({
                                      ...scoreEntries,
                                      [student.id]: { ...entry, examScore: val },
                                    });
                                  }}
                                  className="w-20 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono font-bold text-center disabled:opacity-50"
                                />
                              </td>
                              <td className="p-4 font-mono font-bold text-sm text-slate-900 dark:text-white">
                                {totalVal}
                              </td>
                              <td className="p-4">
                                <span className={`px-2 py-0.5 rounded font-bold ${
                                  grading.grade === "A" ? "bg-emerald-50 text-emerald-700" :
                                  grading.grade === "B" || grading.grade === "C" ? "bg-blue-50 text-blue-700" :
                                  "bg-red-50 text-red-700"
                                }`}>
                                  {grading.grade}
                                </span>
                              </td>
                              <td className="p-4">
                                <input
                                  type="text"
                                  disabled={isApproved}
                                  value={entry.remark}
                                  onChange={(e) => {
                                    setScoreEntries({
                                      ...scoreEntries,
                                      [student.id]: { ...entry, remark: e.target.value },
                                    });
                                  }}
                                  placeholder={grading.remark}
                                  className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs disabled:opacity-50"
                                />
                              </td>
                            </tr>
                          );
                        })
                    ) : (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-slate-400">
                          No students in this class.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </form>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-slate-400 text-xs">
              Please select an assigned class & subject from the dropdown above to manage scores.
            </div>
          )}
        </div>
      )}

      {/* 4. MARK ATTENDANCE TAB */}
      {activeTab === "teacher-attendance" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Daily Attendance Register</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Record total days present for students in your classes for the current term (Total term days: 60).</p>

            <div className="space-y-1 max-w-sm">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Class</label>
              <select
                value={selectedClassId}
                onChange={(e) => {
                  if (e.target.value) {
                    handleLoadAttendance(e.target.value);
                  } else {
                    setSelectedClassId("");
                  }
                }}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none"
              >
                <option value="">Select Class...</option>
                {Array.from(new Set(teacher.assignments.map((a) => a.classId))).map((clsId) => {
                  const name = db.classes.find((c) => c.id === clsId)?.name;
                  return <option key={clsId} value={clsId}>{name}</option>;
                })}
              </select>
            </div>
          </div>

          {selectedClassId ? (
            <form onSubmit={handleSaveAttendance} className="space-y-4">
              <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Attendance Log: {db.classes.find((c) => c.id === selectedClassId)?.name}
                </span>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Save size={14} /> Save Attendance
                </button>
              </div>

              {attendanceSuccess && (
                <div className="bg-emerald-50 dark:bg-emerald-950/30 border-l-4 border-emerald-500 p-4 rounded-r-lg text-emerald-700 dark:text-emerald-400 text-xs">
                  Attendance records updated successfully!
                </div>
              )}

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="p-4">Student Name</th>
                      <th className="p-4">Admission No</th>
                      <th className="p-4 w-40">Days Present (Out of 60)</th>
                      <th className="p-4">Days Absent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                    {db.students.filter((s) => s.classId === selectedClassId).map((student) => {
                      const entry = attendanceEntries[student.id] || { daysPresent: "60" };
                      const present = parseInt(entry.daysPresent) || 0;
                      const absent = Math.max(0, 60 - present);

                      return (
                        <tr key={student.id}>
                          <td className="p-4 font-bold text-slate-800 dark:text-white">{student.name}</td>
                          <td className="p-4 font-mono font-bold text-slate-500">{student.admissionNo}</td>
                          <td className="p-4">
                            <input
                              type="number"
                              min={0}
                              max={60}
                              required
                              value={entry.daysPresent}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (Number(val) > 60) return;
                                setAttendanceEntries({
                                  ...attendanceEntries,
                                  [student.id]: { daysPresent: val },
                                });
                              }}
                              className="w-24 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono font-bold text-center"
                            />
                          </td>
                          <td className="p-4 font-mono font-semibold text-red-600">
                            {absent} days
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </form>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-slate-400 text-xs">
              Select a class from the dropdown to mark attendance.
            </div>
          )}
        </div>
      )}

      {/* 5. COMMENTS & REMARKS TAB */}
      {activeTab === "teacher-comments" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Class Teacher Comments & Remarks</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Provide personal qualitative remarks on student behavior, leadership qualities, and academic efforts.</p>

            <div className="space-y-1 max-w-sm">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Class</label>
              <select
                value={selectedClassId}
                onChange={(e) => {
                  if (e.target.value) {
                    handleLoadComments(e.target.value);
                  } else {
                    setSelectedClassId("");
                  }
                }}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none"
              >
                <option value="">Select Class...</option>
                {Array.from(new Set(teacher.assignments.map((a) => a.classId))).map((clsId) => {
                  const name = db.classes.find((c) => c.id === clsId)?.name;
                  return <option key={clsId} value={clsId}>{name}</option>;
                })}
              </select>
            </div>
          </div>

          {selectedClassId ? (
            <form onSubmit={handleSaveComments} className="space-y-4">
              <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Remarks Sheet: {db.classes.find((c) => c.id === selectedClassId)?.name}
                </span>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Save size={14} /> Save Remarks
                </button>
              </div>

              {commentSuccess && (
                <div className="bg-emerald-50 dark:bg-emerald-950/30 border-l-4 border-emerald-500 p-4 rounded-r-lg text-emerald-700 dark:text-emerald-400 text-xs">
                  Teacher comments updated successfully!
                </div>
              )}

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="p-4 w-1/4">Student Name</th>
                      <th className="p-4 w-1/5">Admission No</th>
                      <th className="p-4">Teacher's Qualitative Remark</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                    {db.students.filter((s) => s.classId === selectedClassId).map((student) => {
                      const entry = commentEntries[student.id] || { teacherComment: "" };

                      return (
                        <tr key={student.id}>
                          <td className="p-4 font-bold text-slate-800 dark:text-white">{student.name}</td>
                          <td className="p-4 font-mono font-bold text-slate-500">{student.admissionNo}</td>
                          <td className="p-4">
                            <textarea
                              rows={2}
                              value={entry.teacherComment}
                              onChange={(e) => {
                                setCommentEntries({
                                  ...commentEntries,
                                  [student.id]: { teacherComment: e.target.value },
                                });
                              }}
                              placeholder="e.g. He is very attentive in class and participates actively. Excellent academic potential."
                              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </form>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-slate-400 text-xs">
              Select a class from the dropdown to write student remarks.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
