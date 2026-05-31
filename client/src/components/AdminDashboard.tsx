import React, { useState } from "react";
import {
  Users,
  UserSquare2,
  BookOpen,
  CalendarDays,
  FileCheck2,
  Settings,
  History,
  Plus,
  Edit,
  Trash,
  Check,
  Search,
  Filter,
  GraduationCap,
  Sparkles,
  ArrowUpRight,
  ShieldAlert,
  Save,
  CheckCircle,
  XCircle,
  RefreshCw,
  Upload,
  Camera,
  Key
} from "lucide-react";
import {
  MockDatabase,
  Student,
  Teacher,
  Class,
  Subject,
  Session,
  Term,
  Result,
  calculateGrade
} from "../lib/mockDb";

interface AdminDashboardProps {
  db: MockDatabase;
  onUpdateDb: (updatedDb: MockDatabase) => void;
  activeTab: string;
}

export default function AdminDashboard({ db, onUpdateDb, activeTab }: AdminDashboardProps) {
  // Search & Filter States
  const [studentSearch, setStudentSearch] = useState("");
  const [studentClassFilter, setStudentClassFilter] = useState("all");
  const [teacherSearch, setTeacherSearch] = useState("");
  const [logSearch, setLogSearch] = useState("");

  // Modal / Form States
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentForm, setStudentForm] = useState({
    name: "",
    gender: "Male" as "Male" | "Female",
    classId: "",
    dob: "",
    address: "",
    parentName: "",
    parentPhone: "",
    parentEmail: "",
    photoUrl: "",
  });

  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [teacherForm, setTeacherForm] = useState({
    name: "",
    email: "",
    phone: "",
    qualification: "",
  });

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignTeacherId, setAssignTeacherId] = useState("");
  const [assignForm, setAssignForm] = useState({
    classId: "",
    subjectId: "",
  });

  const [classModalOpen, setClassModalOpen] = useState(false);
  const [classFormName, setClassFormName] = useState("");

  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [subjectForm, setSubjectForm] = useState({ name: "", code: "" });

  const [settingsForm, setSettingsForm] = useState({ ...db.schoolSettings });

  // Promotion States
  const [promoteFromClass, setPromoteFromClass] = useState("");
  const [promoteToClass, setPromoteToClass] = useState("");
  const [promotionSuccess, setPromotionSuccess] = useState(false);

  // Approval filter states
  const [approvalClass, setApprovalClass] = useState("");
  const [approvalSubject, setApprovalSubject] = useState("all");

  // Welcome/Credentials Slip state
  const [welcomeSlipOpen, setWelcomeSlipOpen] = useState(false);
  const [welcomeSlipData, setWelcomeSlipData] = useState<{
    name: string;
    role: string;
    email: string;
    passwordHash: string;
    admissionNo?: string;
  } | null>(null);
  const [copiedText, setCopiedText] = useState(false);

  const triggerDbUpdate = (action: string, details: string) => {
    db.log(action, details, "admin@school.com", "admin");
    db.saveToStorage();
    onUpdateDb(Object.create(db)); // Trigger re-render with a shallow copy
  };

  // Student CRUD
  const handleOpenStudentModal = (student: Student | null = null) => {
    if (student) {
      setSelectedStudent(student);
      setStudentForm({
        name: student.name,
        gender: student.gender,
        classId: student.classId,
        dob: student.dob,
        address: student.address || "",
        parentName: student.parentName,
        parentPhone: student.parentPhone,
        parentEmail: student.parentEmail || "",
        photoUrl: student.photoUrl || "",
      });
    } else {
      setSelectedStudent(null);
      setStudentForm({
        name: "",
        gender: "Male",
        classId: db.classes[0]?.id || "",
        dob: "2012-01-01",
        address: "",
        parentName: "",
        parentPhone: "",
        parentEmail: "",
        photoUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&h=150&fit=crop",
      });
    }
    setStudentModalOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setStudentForm((prev) => ({
          ...prev,
          photoUrl: reader.result as string,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStudent) {
      // Edit Student
      const index = db.students.findIndex((s) => s.id === selectedStudent.id);
      if (index !== -1) {
        db.students[index] = {
          ...db.students[index],
          ...studentForm,
        };
        // Update corresponding user name as well
        const userIdx = db.users.findIndex((u) => u.id === db.students[index].userId);
        if (userIdx !== -1) db.users[userIdx].name = studentForm.name;

        triggerDbUpdate("Student Updated", `Updated student records for ${studentForm.name} (${selectedStudent.admissionNo}).`);
      }
    } else {
      // Add Student
      const newUserId = "user-s" + Date.now();
      const newStudentId = "stud-" + Date.now();
      const admissionNo = `SAA/${new Date().getFullYear()}/${String(db.students.length + 1).padStart(3, "0")}`;

      const generatedEmail = `${studentForm.name.toLowerCase().replace(/\s+/g, "")}@school.com`;
      db.users.push({
        id: newUserId,
        email: generatedEmail,
        name: studentForm.name,
        role: "student",
        passwordHash: "student123",
      });

      db.students.push({
        id: newStudentId,
        userId: newUserId,
        admissionNo,
        ...studentForm,
      });

      // Create attendance record for student in current session/term
      const currentSess = db.getCurrentSession();
      const currentTerm = db.getCurrentTerm();
      db.attendance.push({
        id: "att-" + Date.now(),
        studentId: newStudentId,
        sessionId: currentSess.id,
        termId: currentTerm.id,
        totalDays: 60,
        daysPresent: 60,
      });

      triggerDbUpdate("Student Created", `Registered new student ${studentForm.name} with Admission No: ${admissionNo}.`);

      // Set Welcome Slip Data to show the admin
      setWelcomeSlipData({
        name: studentForm.name,
        role: "student",
        email: generatedEmail,
        passwordHash: "student123",
        admissionNo,
      });
      setWelcomeSlipOpen(true);
    }
    setStudentModalOpen(false);
  };

  const handleDeleteStudent = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete student ${name}? This will remove all their academic and attendance records.`)) {
      db.students = db.students.filter((s) => s.id !== id);
      db.results = db.results.filter((r) => r.studentId !== id);
      db.attendance = db.attendance.filter((a) => a.studentId !== id);
      db.comments = db.comments.filter((c) => c.studentId !== id);
      triggerDbUpdate("Student Deleted", `Deleted student ${name} and all associated academic records.`);
    }
  };

  // Student Promotion
  const handlePromoteStudents = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoteFromClass || !promoteToClass) return;

    const studentsToPromote = db.students.filter((s) => s.classId === promoteFromClass);
    if (studentsToPromote.length === 0) {
      alert("No students found in the selected source class.");
      return;
    }

    studentsToPromote.forEach((student) => {
      student.classId = promoteToClass;
    });

    const fromClassName = db.classes.find((c) => c.id === promoteFromClass)?.name || "";
    const toClassName = db.classes.find((c) => c.id === promoteToClass)?.name || "";

    setPromotionSuccess(true);
    triggerDbUpdate("Students Promoted", `Promoted ${studentsToPromote.length} students from ${fromClassName} to ${toClassName}.`);
    setTimeout(() => {
      setPromotionSuccess(false);
      setPromoteFromClass("");
      setPromoteToClass("");
    }, 3000);
  };

  // Teacher CRUD
  const handleOpenTeacherModal = (teacher: Teacher | null = null) => {
    if (teacher) {
      setSelectedTeacher(teacher);
      setTeacherForm({
        name: teacher.name,
        email: teacher.email,
        phone: teacher.phone,
        qualification: teacher.qualification || "",
      });
    } else {
      setSelectedTeacher(null);
      setTeacherForm({
        name: "",
        email: "",
        phone: "",
        qualification: "",
      });
    }
    setTeacherModalOpen(true);
  };

  const handleSaveTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTeacher) {
      // Edit
      const index = db.teachers.findIndex((t) => t.id === selectedTeacher.id);
      if (index !== -1) {
        db.teachers[index] = {
          ...db.teachers[index],
          ...teacherForm,
        };
        // Update user
        const userIdx = db.users.findIndex((u) => u.id === db.teachers[index].userId);
        if (userIdx !== -1) {
          db.users[userIdx].name = teacherForm.name;
          db.users[userIdx].email = teacherForm.email;
        }
        triggerDbUpdate("Teacher Updated", `Updated teacher records for ${teacherForm.name}.`);
      }
    } else {
      // Add
      const newUserId = "user-t" + Date.now();
      const newTeacherId = "teach-" + Date.now();

      db.users.push({
        id: newUserId,
        email: teacherForm.email,
        name: teacherForm.name,
        role: "teacher",
        passwordHash: "teacher123",
      });

      db.teachers.push({
        id: newTeacherId,
        userId: newUserId,
        assignments: [],
        ...teacherForm,
      });

      triggerDbUpdate("Teacher Created", `Registered new teacher ${teacherForm.name}.`);

      // Set Welcome Slip Data to show the admin
      setWelcomeSlipData({
        name: teacherForm.name,
        role: "teacher",
        email: teacherForm.email,
        passwordHash: "teacher123",
      });
      setWelcomeSlipOpen(true);
    }
    setTeacherModalOpen(false);
  };

  const handleDeleteTeacher = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete teacher ${name}? This will unassign them from all classes.`)) {
      db.teachers = db.teachers.filter((t) => t.id !== id);
      triggerDbUpdate("Teacher Deleted", `Deleted teacher ${name} from the system.`);
    }
  };

  // Teacher Assignments
  const handleOpenAssignModal = (teacherId: string) => {
    setAssignTeacherId(teacherId);
    setAssignForm({
      classId: db.classes[0]?.id || "",
      subjectId: db.subjects[0]?.id || "",
    });
    setAssignModalOpen(true);
  };

  const handleSaveAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    const teacher = db.teachers.find((t) => t.id === assignTeacherId);
    if (!teacher) return;

    // Check if duplicate assignment
    const isDuplicate = teacher.assignments.some(
      (as) => as.classId === assignForm.classId && as.subjectId === assignForm.subjectId
    );

    if (isDuplicate) {
      alert("This subject and class are already assigned to this teacher.");
      return;
    }

    teacher.assignments.push({
      classId: assignForm.classId,
      subjectId: assignForm.subjectId,
    });

    const clsName = db.classes.find((c) => c.id === assignForm.classId)?.name || "";
    const subName = db.subjects.find((s) => s.id === assignForm.subjectId)?.name || "";

    triggerDbUpdate("Subject Assigned", `Assigned ${subName} (${clsName}) to teacher ${teacher.name}.`);
    setAssignModalOpen(false);
  };

  const handleRemoveAssignment = (teacherId: string, classId: string, subjectId: string) => {
    const teacher = db.teachers.find((t) => t.id === teacherId);
    if (!teacher) return;

    teacher.assignments = teacher.assignments.filter(
      (as) => !(as.classId === classId && as.subjectId === subjectId)
    );

    const clsName = db.classes.find((c) => c.id === classId)?.name || "";
    const subName = db.subjects.find((s) => s.id === subjectId)?.name || "";

    triggerDbUpdate("Assignment Removed", `Removed assignment of ${subName} (${clsName}) from teacher ${teacher.name}.`);
  };

  // Classes & Subjects CRUD
  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classFormName) return;

    const exists = db.classes.some((c) => c.name.toLowerCase() === classFormName.toLowerCase());
    if (exists) {
      alert("Class already exists.");
      return;
    }

    db.classes.push({
      id: "class-" + Date.now(),
      name: classFormName,
    });

    triggerDbUpdate("Class Created", `Created academic class: ${classFormName}.`);
    setClassFormName("");
    setClassModalOpen(false);
  };

  const handleDeleteClass = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete class ${name}? This will delete all student associations for this class.`)) {
      db.classes = db.classes.filter((c) => c.id !== id);
      triggerDbUpdate("Class Deleted", `Deleted academic class: ${name}.`);
    }
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectForm.name || !subjectForm.code) return;

    const exists = db.subjects.some(
      (s) => s.name.toLowerCase() === subjectForm.name.toLowerCase() || s.code.toLowerCase() === subjectForm.code.toLowerCase()
    );
    if (exists) {
      alert("Subject name or code already exists.");
      return;
    }

    db.subjects.push({
      id: "sub-" + Date.now(),
      name: subjectForm.name,
      code: subjectForm.code.toUpperCase(),
    });

    triggerDbUpdate("Subject Created", `Created subject: ${subjectForm.name} (${subjectForm.code.toUpperCase()}).`);
    setSubjectForm({ name: "", code: "" });
    setSubjectModalOpen(false);
  };

  const handleDeleteSubject = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete subject ${name}? This will delete all grades entered for this subject.`)) {
      db.subjects = db.subjects.filter((s) => s.id !== id);
      db.results = db.results.filter((r) => r.subjectId !== id);
      triggerDbUpdate("Subject Deleted", `Deleted subject: ${name}.`);
    }
  };

  // Academic Settings (Session & Term switches)
  const handleToggleSession = (id: string) => {
    db.sessions.forEach((s) => {
      s.isCurrent = s.id === id;
    });
    const sName = db.sessions.find((s) => s.id === id)?.name || "";
    triggerDbUpdate("Active Session Changed", `Set ${sName} as the active current school session.`);
  };

  const handleToggleTerm = (id: string) => {
    db.terms.forEach((t) => {
      t.isCurrent = t.id === id;
    });
    const tName = db.terms.find((t) => t.id === id)?.name || "";
    triggerDbUpdate("Active Term Changed", `Set ${tName} as the active current academic term.`);
  };

  const handleCreateSession = () => {
    const name = prompt("Enter Session Name (e.g., 2025/2026):");
    if (!name) return;
    const exists = db.sessions.some((s) => s.name === name);
    if (exists) {
      alert("Session already exists.");
      return;
    }
    db.sessions.push({
      id: "sess-" + Date.now(),
      name,
      isCurrent: false,
    });
    triggerDbUpdate("Session Added", `Added new academic session: ${name}.`);
  };

  // Results Approvals & Publishing
  const handleApproveAll = (classId: string, subjectId: string) => {
    const currentSess = db.getCurrentSession();
    const currentTerm = db.getCurrentTerm();

    const pendingResults = db.results.filter(
      (r) =>
        r.classId === classId &&
        (subjectId === "all" ? true : r.subjectId === subjectId) &&
        r.sessionId === currentSess.id &&
        r.termId === currentTerm.id &&
        r.submitted &&
        !r.approved
    );

    if (pendingResults.length === 0) {
      alert("No pending results found to approve for this selection.");
      return;
    }

    pendingResults.forEach((r) => {
      r.approved = true;
    });

    const clsName = db.classes.find((c) => c.id === classId)?.name || "";
    triggerDbUpdate("Results Approved & Published", `Approved and published ${pendingResults.length} academic results for class ${clsName}.`);
  };

  const handleRejectAll = (classId: string, subjectId: string) => {
    const currentSess = db.getCurrentSession();
    const currentTerm = db.getCurrentTerm();

    const pendingResults = db.results.filter(
      (r) =>
        r.classId === classId &&
        (subjectId === "all" ? true : r.subjectId === subjectId) &&
        r.sessionId === currentSess.id &&
        r.termId === currentTerm.id &&
        r.submitted &&
        !r.approved
    );

    if (pendingResults.length === 0) {
      alert("No pending results found to reject.");
      return;
    }

    pendingResults.forEach((r) => {
      r.submitted = false; // Send back to draft for teacher to edit
    });

    const clsName = db.classes.find((c) => c.id === classId)?.name || "";
    triggerDbUpdate("Results Rejected", `Rejected results for class ${clsName}. Scores returned to draft for teacher corrections.`);
  };

  // School Settings Save
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    db.schoolSettings = { ...settingsForm };
    triggerDbUpdate("School Settings Updated", "Updated general school settings, resumption date, and logo configurations.");
    alert("School settings updated successfully!");
  };

  // Filter students based on state
  const filteredStudents = db.students.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(studentSearch.toLowerCase()) || s.admissionNo.toLowerCase().includes(studentSearch.toLowerCase());
    const matchesClass = studentClassFilter === "all" || s.classId === studentClassFilter;
    return matchesSearch && matchesClass;
  });

  const filteredTeachers = db.teachers.filter((t) => t.name.toLowerCase().includes(teacherSearch.toLowerCase()) || t.email.toLowerCase().includes(teacherSearch.toLowerCase()));

  const filteredLogs = db.auditLogs.filter(
    (l) =>
      l.action.toLowerCase().includes(logSearch.toLowerCase()) ||
      l.details.toLowerCase().includes(logSearch.toLowerCase()) ||
      l.user.toLowerCase().includes(logSearch.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-4 lg:p-6 print:hidden">
      {/* 1. ADMIN OVERVIEW TAB */}
      {activeTab === "admin-overview" && (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <GraduationCap size={160} />
            </div>
            <div className="relative z-10 space-y-2">
              <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                Welcome, Admin! <Sparkles className="text-yellow-300 fill-yellow-300" size={24} />
              </h1>
              <p className="text-blue-100 max-w-xl text-xs leading-relaxed">
                You have full operational command over St. Augustine Academy. Monitor registration, manage academic records, assign teacher duties, and publish termly reports.
              </p>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-lg">
                <Users size={24} />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Total Students</span>
                <h3 className="text-2xl font-bold text-slate-800 dark:text-white leading-none mt-1">{db.students.length}</h3>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg">
                <UserSquare2 size={24} />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Total Teachers</span>
                <h3 className="text-2xl font-bold text-slate-800 dark:text-white leading-none mt-1">{db.teachers.length}</h3>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-lg">
                <BookOpen size={24} />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Total Classes</span>
                <h3 className="text-2xl font-bold text-slate-800 dark:text-white leading-none mt-1">{db.classes.length}</h3>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-lg">
                <CalendarDays size={24} />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Active Term</span>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mt-1 leading-tight">
                  {db.getCurrentTerm().name}
                  <span className="block text-[10px] font-medium text-slate-500">{db.getCurrentSession().name}</span>
                </h3>
              </div>
            </div>
          </div>

          {/* Quick Analytics & Recent Logs */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Box: Result Statistics */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4 lg:col-span-1">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">Academic Results Summary</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800/60 pb-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Published Results</span>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-full">
                    {db.results.filter((r) => r.approved).length} records
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800/60 pb-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Pending Approvals</span>
                  <span className="text-xs font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/30 px-2 py-0.5 rounded-full">
                    {db.results.filter((r) => r.submitted && !r.approved).length} records
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800/60 pb-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Draft Results</span>
                  <span className="text-xs font-bold text-slate-600 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                    {db.results.filter((r) => !r.submitted).length} records
                  </span>
                </div>
              </div>

              {/* Quick Grading Scale Preview */}
              <div className="pt-2">
                <h4 className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-2">Grading System</h4>
                <div className="grid grid-cols-3 gap-1 text-[10px] font-semibold text-center">
                  <div className="p-1.5 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 rounded">70-100: A</div>
                  <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded">60-69: B</div>
                  <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded">50-59: C</div>
                  <div className="p-1.5 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 rounded">45-49: D</div>
                  <div className="p-1.5 bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 rounded">40-44: E</div>
                  <div className="p-1.5 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 rounded">0-39: F</div>
                </div>
              </div>
            </div>

            {/* Right Box: Recent Audit Logs */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4 lg:col-span-2">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">Recent System Activities</h3>
                <span className="text-[10px] text-slate-400 font-medium">Auto-updated</span>
              </div>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {db.auditLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="flex gap-3 text-xs border-b border-slate-100 dark:border-slate-800/40 pb-2.5 last:border-0 last:pb-0">
                    <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 shrink-0 mt-0.5">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                    <div className="space-y-0.5 flex-1">
                      <div className="font-bold text-slate-800 dark:text-slate-200">{log.action}</div>
                      <div className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">{log.details}</div>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold h-fit capitalize">
                      {log.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. MANAGE STUDENTS TAB */}
      {activeTab === "admin-students" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Student Directory</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Register new students, modify details, or run class promotions.</p>
            </div>
            <button
              onClick={() => handleOpenStudentModal()}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-blue-600/10 hover:bg-blue-700 transition-all cursor-pointer"
            >
              <Plus size={16} /> Add New Student
            </button>
          </div>

          {/* Filters & Search */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search by name or admission number..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
            <div className="flex gap-2 shrink-0">
              <div className="relative flex items-center">
                <Filter className="absolute left-3 text-slate-400" size={14} />
                <select
                  value={studentClassFilter}
                  onChange={(e) => setStudentClassFilter(e.target.value)}
                  className="pl-8 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all cursor-pointer"
                >
                  <option value="all">All Classes</option>
                  {db.classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Students List Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="p-4">Student Info</th>
                    <th className="p-4">Admission No</th>
                    <th className="p-4">Class</th>
                    <th className="p-4">Gender</th>
                    <th className="p-4">Parent Contact</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((student) => {
                      const className = db.classes.find((c) => c.id === student.classId)?.name || "Unassigned";
                      return (
                        <tr key={student.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-850/40 transition-colors">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={student.photoUrl || "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&h=150&fit=crop"}
                                alt={student.name}
                                className="h-9 w-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                              />
                              <div>
                                <div className="font-bold text-slate-900 dark:text-white">{student.name}</div>
                                <div className="text-[10px] text-slate-400 dark:text-slate-500">DOB: {student.dob}</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 font-mono font-bold text-slate-600 dark:text-slate-400">{student.admissionNo}</td>
                          <td className="p-4">
                            <span className="px-2 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 text-[10px] font-bold">
                              {className}
                            </span>
                          </td>
                          <td className="p-4 text-slate-500 dark:text-slate-400">{student.gender}</td>
                          <td className="p-4">
                            <div className="text-slate-700 dark:text-slate-300 font-medium">{student.parentName}</div>
                            <div className="text-[10px] text-slate-400">{student.parentPhone}</div>
                          </td>
                          <td className="p-4 text-right space-x-1">
                            <button
                              onClick={() => {
                                const user = db.users.find((u) => u.id === student.userId);
                                setWelcomeSlipData({
                                  name: student.name,
                                  role: "student",
                                  email: user?.email || "",
                                  passwordHash: user?.passwordHash || "",
                                  admissionNo: student.admissionNo,
                                });
                                setWelcomeSlipOpen(true);
                              }}
                              className="p-1.5 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg transition-colors cursor-pointer"
                              title="View Login Credentials"
                            >
                              <Key size={14} />
                            </button>
                            <button
                              onClick={() => handleOpenStudentModal(student)}
                              className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors cursor-pointer"
                              title="Edit Details"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteStudent(student.id, student.name)}
                              className="p-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                              title="Delete Student"
                            >
                              <Trash size={14} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        No students found matching the criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Student Promotion System */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
              <ArrowUpRight className="text-blue-600" size={18} /> Class Promotion System
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
              Promote an entire cohort of students from one class to the next level at the end of the academic session.
            </p>

            {promotionSuccess && (
              <div className="bg-emerald-50 dark:bg-emerald-950/30 border-l-4 border-emerald-500 p-4 rounded-r-lg text-emerald-700 dark:text-emerald-400 text-xs">
                Students promoted successfully! Class lists updated.
              </div>
            )}

            <form onSubmit={handlePromoteStudents} className="flex flex-col sm:flex-row gap-4 items-end">
              <div className="space-y-1 flex-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Promote From</label>
                <select
                  value={promoteFromClass}
                  required
                  onChange={(e) => setPromoteFromClass(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all cursor-pointer"
                >
                  <option value="">Select Source Class</option>
                  {db.classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 flex-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Promote To</label>
                <select
                  value={promoteToClass}
                  required
                  onChange={(e) => setPromoteToClass(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all cursor-pointer"
                >
                  <option value="">Select Destination Class</option>
                  {db.classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shrink-0 cursor-pointer"
              >
                Promote Cohort
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. MANAGE TEACHERS TAB */}
      {activeTab === "admin-teachers" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Teacher Registry</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Manage school educators and assign their class subjects.</p>
            </div>
            <button
              onClick={() => handleOpenTeacherModal()}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-blue-600/10 hover:bg-blue-700 transition-all cursor-pointer"
            >
              <Plus size={16} /> Add New Teacher
            </button>
          </div>

          {/* Search */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search teachers by name, email or qualification..."
                value={teacherSearch}
                onChange={(e) => setTeacherSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Teachers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredTeachers.map((teacher) => (
              <div key={teacher.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <div className="h-10 w-10 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm shrink-0">
                      {teacher.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm">{teacher.name}</h3>
                      <p className="text-[10px] text-slate-400 font-mono">{teacher.email}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        const user = db.users.find((u) => u.id === teacher.userId);
                        setWelcomeSlipData({
                          name: teacher.name,
                          role: "teacher",
                          email: user?.email || "",
                          passwordHash: user?.passwordHash || "",
                        });
                        setWelcomeSlipOpen(true);
                      }}
                      className="p-1 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded cursor-pointer"
                      title="View Login Credentials"
                    >
                      <Key size={14} />
                    </button>
                    <button
                      onClick={() => handleOpenTeacherModal(teacher)}
                      className="p-1 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded cursor-pointer"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => handleDeleteTeacher(teacher.id, teacher.name)}
                      className="p-1 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded cursor-pointer"
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[11px] border-t border-slate-100 dark:border-slate-800/60 pt-3">
                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{teacher.phone}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Qualification</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300 truncate block" title={teacher.qualification}>
                      {teacher.qualification || "Not provided"}
                    </span>
                  </div>
                </div>

                {/* Assigned Subjects */}
                <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/60 pt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assigned Subjects ({teacher.assignments.length})</span>
                    <button
                      onClick={() => handleOpenAssignModal(teacher.id)}
                      className="text-[10px] text-blue-600 dark:text-blue-400 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      <Plus size={10} /> Assign Subject
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {teacher.assignments.length > 0 ? (
                      teacher.assignments.map((as, idx) => {
                        const clsName = db.classes.find((c) => c.id === as.classId)?.name || "Unassigned";
                        const subName = db.subjects.find((s) => s.id === as.subjectId)?.name || "Unassigned";
                        return (
                          <div
                            key={idx}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 text-indigo-700 dark:text-indigo-400 text-[10px] font-medium"
                          >
                            <span>{subName} - <strong>{clsName}</strong></span>
                            <button
                              onClick={() => handleRemoveAssignment(teacher.id, as.classId, as.subjectId)}
                              className="text-red-500 hover:text-red-700 font-bold ml-1 cursor-pointer"
                              title="Remove Assignment"
                            >
                              ×
                            </button>
                          </div>
                        );
                      })
                    ) : (
                      <span className="text-[10px] text-slate-400 italic">No classes or subjects assigned yet.</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. CLASSES & SUBJECTS TAB */}
      {activeTab === "admin-classes" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Class Management */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">School Classes</h2>
              <button
                onClick={() => setClassModalOpen(true)}
                className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} /> Add Class
              </button>
            </div>

            <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
              {db.classes.map((c) => {
                const classStudentCount = db.students.filter((s) => s.classId === c.id).length;
                return (
                  <div key={c.id} className="flex justify-between items-center p-3 border border-slate-100 dark:border-slate-800/60 rounded-lg hover:bg-slate-50/50 dark:hover:bg-slate-850/50 transition-all">
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">{c.name}</h4>
                      <span className="text-[10px] text-slate-400">{classStudentCount} Students enrolled</span>
                    </div>
                    <button
                      onClick={() => handleDeleteClass(c.id, c.name)}
                      className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded cursor-pointer"
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Subject Management */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Academic Subjects</h2>
              <button
                onClick={() => setSubjectModalOpen(true)}
                className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} /> Add Subject
              </button>
            </div>

            <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
              {db.subjects.map((s) => (
                <div key={s.id} className="flex justify-between items-center p-3 border border-slate-100 dark:border-slate-800/60 rounded-lg hover:bg-slate-50/50 dark:hover:bg-slate-850/50 transition-all">
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">{s.name}</h4>
                    <span className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded mt-1 inline-block">
                      {s.code}
                    </span>
                  </div>
                  <button
                    onClick={() => handleDeleteSubject(s.id, s.name)}
                    className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded cursor-pointer"
                  >
                    <Trash size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. ACADEMIC SETTINGS TAB */}
      {activeTab === "admin-academic" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Sessions Management */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">Academic Sessions</h3>
                <p className="text-[11px] text-slate-400">Select which session is currently active.</p>
              </div>
              <button
                onClick={handleCreateSession}
                className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} /> Add Session
              </button>
            </div>

            <div className="space-y-2">
              {db.sessions.map((sess) => (
                <div
                  key={sess.id}
                  onClick={() => handleToggleSession(sess.id)}
                  className={`flex justify-between items-center p-3 border rounded-lg cursor-pointer transition-all ${
                    sess.isCurrent
                      ? "border-blue-500 bg-blue-50/40 dark:bg-blue-950/20"
                      : "border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-850/50"
                  }`}
                >
                  <span className="font-bold text-xs text-slate-800 dark:text-slate-200">{sess.name}</span>
                  {sess.isCurrent ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-[10px] font-bold">
                      <Check size={10} /> Active Session
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-medium">Click to activate</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Terms Management */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">Academic School Terms</h3>
              <p className="text-[11px] text-slate-400">Select which term is currently active.</p>
            </div>

            <div className="space-y-2">
              {db.terms.map((term) => (
                <div
                  key={term.id}
                  onClick={() => handleToggleTerm(term.id)}
                  className={`flex justify-between items-center p-3 border rounded-lg cursor-pointer transition-all ${
                    term.isCurrent
                      ? "border-blue-500 bg-blue-50/40 dark:bg-blue-950/20"
                      : "border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-850/50"
                  }`}
                >
                  <span className="font-bold text-xs text-slate-800 dark:text-slate-200">{term.name}</span>
                  {term.isCurrent ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-[10px] font-bold">
                      <Check size={10} /> Active Term
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-medium">Click to activate</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. APPROVE & PUBLISH RESULTS TAB */}
      {activeTab === "admin-approvals" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Approve & Publish Academic Scores</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
              Teachers enter student CA and exam scores and submit them for review. Review submitted scores and bulk publish them. Published grades are instantly accessible in student portals.
            </p>

            {/* Filter class for approval */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Class to Review</label>
                <select
                  value={approvalClass}
                  onChange={(e) => {
                    setApprovalClass(e.target.value);
                    setApprovalSubject("all");
                  }}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a Class...</option>
                  {db.classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Filter Subject</label>
                <select
                  value={approvalSubject}
                  disabled={!approvalClass}
                  onChange={(e) => setApprovalSubject(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  <option value="all">All Subjects</option>
                  {db.subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {approvalClass ? (
            <div className="space-y-4">
              {/* Approval Actions Banner */}
              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-center gap-3">
                <div className="text-xs">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    Reviewing: {db.classes.find((c) => c.id === approvalClass)?.name}
                  </span>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                    Showing pending result submissions for the current term ({db.getCurrentTerm().name}).
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleRejectAll(approvalClass, approvalSubject)}
                    className="px-3.5 py-1.5 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 bg-red-50/50 dark:bg-red-950/20 hover:bg-red-100 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <XCircle size={14} /> Reject & Return to Draft
                  </button>
                  <button
                    onClick={() => handleApproveAll(approvalClass, approvalSubject)}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-md shadow-emerald-600/10 transition-colors cursor-pointer"
                  >
                    <CheckCircle size={14} /> Approve & Publish Results
                  </button>
                </div>
              </div>

              {/* Table of results matching filters */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="p-4">Student Name</th>
                      <th className="p-4">Subject</th>
                      <th className="p-4">CA Score (30)</th>
                      <th className="p-4">Exam Score (70)</th>
                      <th className="p-4">Total (100)</th>
                      <th className="p-4">Calculated Grade</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                    {db.results.filter(
                      (r) =>
                        r.classId === approvalClass &&
                        (approvalSubject === "all" ? true : r.subjectId === approvalSubject) &&
                        r.sessionId === db.getCurrentSession().id &&
                        r.termId === db.getCurrentTerm().id
                    ).length > 0 ? (
                      db.results
                        .filter(
                          (r) =>
                            r.classId === approvalClass &&
                            (approvalSubject === "all" ? true : r.subjectId === approvalSubject) &&
                            r.sessionId === db.getCurrentSession().id &&
                            r.termId === db.getCurrentTerm().id
                        )
                        .map((res) => {
                          const studentName = db.students.find((s) => s.id === res.studentId)?.name || "Unknown";
                          const subjectName = db.subjects.find((s) => s.id === res.subjectId)?.name || "Unknown";
                          return (
                            <tr key={res.id}>
                              <td className="p-4 font-bold text-slate-800 dark:text-white">{studentName}</td>
                              <td className="p-4 font-medium text-slate-600 dark:text-slate-400">{subjectName}</td>
                              <td className="p-4 font-mono">{res.caScore}</td>
                              <td className="p-4 font-mono">{res.examScore}</td>
                              <td className="p-4 font-mono font-bold text-slate-900 dark:text-white">{res.totalScore}</td>
                              <td className="p-4">
                                <span className={`px-2 py-0.5 rounded font-bold ${
                                  res.grade === "A" ? "bg-emerald-50 text-emerald-700" :
                                  res.grade === "B" || res.grade === "C" ? "bg-blue-50 text-blue-700" :
                                  "bg-red-50 text-red-700"
                                }`}>
                                  {res.grade} ({calculateGrade(res.totalScore).remark})
                                </span>
                              </td>
                              <td className="p-4">
                                {res.approved ? (
                                  <span className="inline-flex items-center gap-1 text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-full text-[10px]">
                                    <CheckCircle size={10} /> Published
                                  </span>
                                ) : res.submitted ? (
                                  <span className="inline-flex items-center gap-1 text-amber-600 font-bold bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded-full text-[10px]">
                                    <RefreshCw size={10} className="animate-spin" /> Pending Approval
                                  </span>
                                ) : (
                                  <span className="text-slate-400 font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full text-[10px]">
                                    Draft
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })
                    ) : (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-slate-400">
                          No results submitted for review yet in this class or subject.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-slate-400 text-xs">
              Please select a class from the dropdown above to review academic records.
            </div>
          )}
        </div>
      )}

      {/* 7. SCHOOL SETTINGS & CONFIG TAB */}
      {activeTab === "admin-settings" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* General School Settings Form */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm lg:col-span-2 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Portal Configuration Settings</h2>
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">School Name</label>
                  <input
                    type="text"
                    required
                    value={settingsForm.schoolName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, schoolName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">School Email</label>
                  <input
                    type="email"
                    required
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Contact Phone</label>
                  <input
                    type="text"
                    required
                    value={settingsForm.phone}
                    onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Website URL</label>
                  <input
                    type="text"
                    required
                    value={settingsForm.website}
                    onChange={(e) => setSettingsForm({ ...settingsForm, website: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">School Physical Address</label>
                  <textarea
                    required
                    rows={2}
                    value={settingsForm.address}
                    onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Principal Full Name</label>
                  <input
                    type="text"
                    required
                    value={settingsForm.principalName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, principalName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Next Term Resumption Date</label>
                  <input
                    type="date"
                    required
                    value={settingsForm.nextTermResumptionDate}
                    onChange={(e) => setSettingsForm({ ...settingsForm, nextTermResumptionDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Continuous Assessment Max (CA)</label>
                  <input
                    type="number"
                    max={100}
                    required
                    value={settingsForm.caMaxScore}
                    onChange={(e) => setSettingsForm({ ...settingsForm, caMaxScore: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Exam Max Score</label>
                  <input
                    type="number"
                    max={100}
                    required
                    value={settingsForm.examMaxScore}
                    onChange={(e) => setSettingsForm({ ...settingsForm, examMaxScore: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-blue-600/10 transition-colors cursor-pointer"
                >
                  <Save size={14} /> Save Portal Settings
                </button>
              </div>
            </form>
          </div>

          {/* School Brand / Logo Upload Preview Box */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">School Branding Assets</h3>
            
            {/* Logo Preview */}
            <div className="space-y-2 border-b border-slate-100 dark:border-slate-800/60 pb-4">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">School Seal / Logo</span>
              <div className="flex items-center gap-4">
                <img
                  src={settingsForm.logoUrl}
                  alt="School Logo"
                  className="h-16 w-16 rounded-xl border border-slate-200 dark:border-slate-700 object-cover bg-slate-50"
                />
                <div className="space-y-1">
                  <input
                    type="text"
                    value={settingsForm.logoUrl}
                    onChange={(e) => setSettingsForm({ ...settingsForm, logoUrl: e.target.value })}
                    className="px-2.5 py-1 border border-slate-200 dark:border-slate-700 rounded text-[10px] font-mono bg-slate-50 dark:bg-slate-950 w-full focus:outline-none"
                    placeholder="Logo URL"
                  />
                  <p className="text-[9px] text-slate-400">Provide an image URL to simulate changing the logo.</p>
                </div>
              </div>
            </div>

            {/* Principal Signature Preview */}
            <div className="space-y-2">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Principal's Signature</span>
              <div className="flex items-center gap-4">
                <img
                  src={settingsForm.principalSignatureUrl}
                  alt="Signature"
                  className="h-10 w-24 border border-slate-200 dark:border-slate-700 object-contain bg-white px-2 py-1 rounded"
                />
                <div className="space-y-1">
                  <input
                    type="text"
                    value={settingsForm.principalSignatureUrl}
                    onChange={(e) => setSettingsForm({ ...settingsForm, principalSignatureUrl: e.target.value })}
                    className="px-2.5 py-1 border border-slate-200 dark:border-slate-700 rounded text-[10px] font-mono bg-slate-50 dark:bg-slate-950 w-full focus:outline-none"
                    placeholder="Signature URL"
                  />
                  <p className="text-[9px] text-slate-400">Provide an image URL for the principal's signature block.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. AUDIT LOGS TAB */}
      {activeTab === "admin-logs" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Audit Logs</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Track and monitor all portal activities and transactions.</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Filter logs by keyword, user, or action..."
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="p-4">Timestamp</th>
                  <th className="p-4">Action</th>
                  <th className="p-4">Details</th>
                  <th className="p-4">Triggered By</th>
                  <th className="p-4">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                {filteredLogs.length > 0 ? (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-850/40 transition-all">
                      <td className="p-4 font-mono text-[10px] text-slate-400 shrink-0">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="p-4 font-bold text-slate-800 dark:text-white">{log.action}</td>
                      <td className="p-4 text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm">{log.details}</td>
                      <td className="p-4 font-medium text-slate-700 dark:text-slate-300">{log.user}</td>
                      <td className="p-4">
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold uppercase">
                          {log.role}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400">
                      No matching audit logs found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= MODALS ================= */}

      {/* 1. STUDENT MODAL */}
      {studentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-blue-600 text-white p-4 flex justify-between items-center">
              <h3 className="font-bold text-sm">{selectedStudent ? "Edit Student Details" : "Register New Student"}</h3>
              <button onClick={() => setStudentModalOpen(false)} className="text-white hover:text-slate-200 font-bold cursor-pointer">×</button>
            </div>
            <form onSubmit={handleSaveStudent} className="p-6 space-y-4 max-h-[500px] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    required
                    value={studentForm.name}
                    onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Gender</label>
                  <select
                    value={studentForm.gender}
                    onChange={(e) => setStudentForm({ ...studentForm, gender: e.target.value as "Male" | "Female" })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Class</label>
                  <select
                    value={studentForm.classId}
                    required
                    onChange={(e) => setStudentForm({ ...studentForm, classId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300"
                  >
                    <option value="">Select Class</option>
                    {db.classes.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date of Birth</label>
                  <input
                    type="date"
                    required
                    value={studentForm.dob}
                    onChange={(e) => setStudentForm({ ...studentForm, dob: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Residential Address</label>
                  <input
                    type="text"
                    required
                    value={studentForm.address}
                    onChange={(e) => setStudentForm({ ...studentForm, address: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Parent Full Name</label>
                  <input
                    type="text"
                    required
                    value={studentForm.parentName}
                    onChange={(e) => setStudentForm({ ...studentForm, parentName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Parent Phone</label>
                  <input
                    type="text"
                    required
                    value={studentForm.parentPhone}
                    onChange={(e) => setStudentForm({ ...studentForm, parentPhone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Parent Email</label>
                  <input
                    type="email"
                    value={studentForm.parentEmail}
                    onChange={(e) => setStudentForm({ ...studentForm, parentEmail: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Student Passport Photo</label>
                  <div className="flex items-center gap-4 p-3 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950">
                    <img
                      src={studentForm.photoUrl || "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&h=150&fit=crop"}
                      alt="Preview"
                      className="h-14 w-14 rounded-full object-cover border border-slate-200 dark:border-slate-700 bg-white shadow-sm"
                    />
                    <div className="space-y-1 flex-1">
                      <label
                        htmlFor="student-photo-upload-input"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                      >
                        <Upload size={14} />
                        <span>Choose Image File</span>
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        id="student-photo-upload-input"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                      <p className="text-[9px] text-slate-400">Supported formats: JPG, PNG, WebP. Recommended square aspect ratio.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setStudentModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
                >
                  Save Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. TEACHER MODAL */}
      {teacherModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-blue-600 text-white p-4 flex justify-between items-center">
              <h3 className="font-bold text-sm">{selectedTeacher ? "Edit Teacher Details" : "Register New Teacher"}</h3>
              <button onClick={() => setTeacherModalOpen(false)} className="text-white hover:text-slate-200 font-bold cursor-pointer">×</button>
            </div>
            <form onSubmit={handleSaveTeacher} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  required
                  value={teacherForm.name}
                  onChange={(e) => setTeacherForm({ ...teacherForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                <input
                  type="email"
                  required
                  value={teacherForm.email}
                  onChange={(e) => setTeacherForm({ ...teacherForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</label>
                <input
                  type="text"
                  required
                  value={teacherForm.phone}
                  onChange={(e) => setTeacherForm({ ...teacherForm, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Qualification</label>
                <input
                  type="text"
                  required
                  value={teacherForm.qualification}
                  onChange={(e) => setTeacherForm({ ...teacherForm, qualification: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  placeholder="e.g. B.Sc. Ed. Mathematics"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setTeacherModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
                >
                  Save Teacher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. ASSIGN SUBJECT MODAL */}
      {assignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-blue-600 text-white p-4 flex justify-between items-center">
              <h3 className="font-bold text-sm">Assign Subject & Class</h3>
              <button onClick={() => setAssignModalOpen(false)} className="text-white hover:text-slate-200 font-bold cursor-pointer">×</button>
            </div>
            <form onSubmit={handleSaveAssignment} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Class</label>
                <select
                  value={assignForm.classId}
                  required
                  onChange={(e) => setAssignForm({ ...assignForm, classId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300"
                >
                  {db.classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Subject</label>
                <select
                  value={assignForm.subjectId}
                  required
                  onChange={(e) => setAssignForm({ ...assignForm, subjectId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300"
                >
                  {db.subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setAssignModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
                >
                  Assign Duty
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. CLASS MODAL */}
      {classModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-blue-600 text-white p-4 flex justify-between items-center">
              <h3 className="font-bold text-sm">Add New Class</h3>
              <button onClick={() => setClassModalOpen(false)} className="text-white hover:text-slate-200 font-bold cursor-pointer">×</button>
            </div>
            <form onSubmit={handleAddClass} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Class Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SSS 3"
                  value={classFormName}
                  onChange={(e) => setClassFormName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setClassModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
                >
                  Create Class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. SUBJECT MODAL */}
      {subjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-blue-600 text-white p-4 flex justify-between items-center">
              <h3 className="font-bold text-sm">Add New Academic Subject</h3>
              <button onClick={() => setSubjectModalOpen(false)} className="text-white hover:text-slate-200 font-bold cursor-pointer">×</button>
            </div>
            <form onSubmit={handleAddSubject} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Subject Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Physics"
                  value={subjectForm.name}
                  onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Subject Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. PHY"
                  value={subjectForm.code}
                  onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSubjectModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
                >
                  Create Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. WELCOME & CREDENTIALS SLIP MODAL */}
      {welcomeSlipOpen && welcomeSlipData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="bg-gradient-to-r from-amber-600 to-amber-750 text-white p-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Key size={16} />
                <h3 className="font-bold text-sm">Account Portal Credentials</h3>
              </div>
              <button onClick={() => setWelcomeSlipOpen(false)} className="text-white hover:text-slate-200 font-bold cursor-pointer">×</button>
            </div>

            {/* Slip Document to Print */}
            <div id="credentials-print-area" className="p-6 space-y-4 text-xs">
              {/* Seal */}
              <div className="text-center pb-3 border-b border-slate-100 dark:border-slate-800/60">
                <h4 className="font-serif font-extrabold text-blue-900 dark:text-blue-400 text-sm uppercase leading-tight">
                  {db.schoolSettings.schoolName}
                </h4>
                <p className="text-[10px] text-slate-400">Welcome & Access Credential Slip</p>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Account Name:</span>
                  <span className="col-span-2 font-bold text-slate-800 dark:text-white text-xs">{welcomeSlipData.name}</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Assigned Role:</span>
                  <span className="col-span-2 font-semibold text-slate-700 dark:text-slate-300 capitalize text-xs">{welcomeSlipData.role}</span>
                </div>

                {welcomeSlipData.admissionNo && (
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Admission No:</span>
                    <span className="col-span-2 font-mono font-bold text-slate-700 dark:text-slate-300 text-xs">{welcomeSlipData.admissionNo}</span>
                  </div>
                )}

                <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 rounded-xl space-y-2">
                  <div className="grid grid-cols-3 gap-1">
                    <span className="text-amber-700 dark:text-amber-400 font-bold uppercase text-[9px] tracking-wider">Portal Email:</span>
                    <span className="col-span-2 font-mono font-bold text-slate-900 dark:text-white select-all">{welcomeSlipData.email}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-1">
                    <span className="text-amber-700 dark:text-amber-400 font-bold uppercase text-[9px] tracking-wider">Password:</span>
                    <span className="col-span-2 font-mono font-bold text-slate-900 dark:text-white select-all">{welcomeSlipData.passwordHash}</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-100 dark:border-slate-800/60 text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong>Important Security Notice:</strong> Please navigate to the school web portal, login with these credentials, and change your temporary password immediately from your profile settings.
              </div>
            </div>

            {/* Actions Footer */}
            <div className="bg-slate-50 dark:bg-slate-900 p-4 border-t border-slate-100 dark:border-slate-800/60 flex justify-end gap-2">
              <button
                onClick={() => {
                  const textToCopy = `Portal URL: ${window.location.origin}\nEmail: ${welcomeSlipData.email}\nPassword: ${welcomeSlipData.passwordHash}`;
                  navigator.clipboard.writeText(textToCopy);
                  setCopiedText(true);
                  setTimeout(() => setCopiedText(false), 2000);
                }}
                className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
              >
                {copiedText ? "Copied!" : "Copy Details"}
              </button>
              <button
                onClick={() => {
                  const printContents = document.getElementById("credentials-print-area")?.innerHTML;
                  const originalContents = document.body.innerHTML;
                  if (printContents) {
                    // Simple print trick
                    document.body.innerHTML = printContents;
                    window.print();
                    document.body.innerHTML = originalContents;
                    window.location.reload(); // reload to restore state
                  }
                }}
                className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                Print Slip
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
