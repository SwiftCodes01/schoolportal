export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'teacher' | 'student';
  passwordHash: string; // Plaintext for demo representation
}

export interface Class {
  id: string;
  name: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
}

export interface Session {
  id: string;
  name: string;
  isCurrent: boolean;
}

export interface Term {
  id: string;
  name: string;
  isCurrent: boolean;
}

export interface TeacherAssignment {
  classId: string;
  subjectId: string;
}

export interface Teacher {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  qualification: string;
  assignments: TeacherAssignment[];
}

export interface Student {
  id: string;
  userId: string;
  admissionNo: string;
  name: string;
  gender: 'Male' | 'Female';
  classId: string;
  dob: string;
  address: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  photoUrl: string;
}

export interface Result {
  id: string;
  studentId: string;
  classId: string;
  subjectId: string;
  sessionId: string;
  termId: string;
  caScore: number; // Max 30 or 40 depending on config, let's say max 30 CA, max 70 Exam (Total 100)
  examScore: number; // Max 70
  totalScore: number;
  grade: string;
  remark: string;
  submitted: boolean;
  approved: boolean;
}

export interface Attendance {
  id: string;
  studentId: string;
  sessionId: string;
  termId: string;
  totalDays: number;
  daysPresent: number;
}

export interface TermComment {
  id: string;
  studentId: string;
  sessionId: string;
  termId: string;
  teacherComment: string;
  principalComment: string;
}

export interface SchoolSettings {
  schoolName: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  logoUrl: string;
  principalName: string;
  principalSignatureUrl: string;
  nextTermResumptionDate: string;
  caMaxScore: number;
  examMaxScore: number;
}

export interface AuditLog {
  id: string;
  action: string;
  details: string;
  user: string;
  role: string;
  timestamp: string;
}

// Initial Data Seeds
export const DEFAULT_SCHOOL_SETTINGS: SchoolSettings = {
  schoolName: "St. Augustine Academy",
  address: "45 Academic Avenue, Lekki Phase 1, Lagos, Nigeria",
  phone: "+234 1 450 9000",
  email: "info@staugustine.edu.ng",
  website: "www.staugustine.edu.ng",
  logoUrl: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=120&h=120&fit=crop",
  principalName: "Dr. Gregory House, PhD",
  principalSignatureUrl: "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=150&h=60&fit=crop",
  nextTermResumptionDate: "2025-09-15",
  caMaxScore: 30,
  examMaxScore: 70,
};

export const INITIAL_SESSIONS: Session[] = [
  { id: "sess-1", name: "2023/2024", isCurrent: false },
  { id: "sess-2", name: "2024/2025", isCurrent: true },
];

export const INITIAL_TERMS: Term[] = [
  { id: "term-1", name: "1st Term", isCurrent: false },
  { id: "term-2", name: "2nd Term", isCurrent: false },
  { id: "term-3", name: "3rd Term", isCurrent: true },
];

export const INITIAL_CLASSES: Class[] = [
  { id: "class-j1", name: "Junior Secondary 1 (JSS 1)" },
  { id: "class-j2", name: "Junior Secondary 2 (JSS 2)" },
  { id: "class-s1", name: "Senior Secondary 1 (SSS 1)" },
  { id: "class-s2", name: "Senior Secondary 2 (SSS 2)" },
];

export const INITIAL_SUBJECTS: Subject[] = [
  { id: "sub-math", name: "Mathematics", code: "MTH" },
  { id: "sub-eng", name: "English Language", code: "ENG" },
  { id: "sub-sci", name: "Basic Science", code: "SCI" },
  { id: "sub-phy", name: "Physics", code: "PHY" },
  { id: "sub-chm", name: "Chemistry", code: "CHM" },
  { id: "sub-civ", name: "Civic Education", code: "CIV" },
  { id: "sub-lit", name: "Literature in English", code: "LIT" },
];

export const INITIAL_USERS: User[] = [
  { id: "user-admin", email: "admin@school.com", name: "System Administrator", role: "admin", passwordHash: "admin123" },
  { id: "user-t1", email: "okafor@school.com", name: "Mr. Chinedu Okafor", role: "teacher", passwordHash: "teacher123" },
  { id: "user-t2", email: "adebayo@school.com", name: "Mrs. Funmi Adebayo", role: "teacher", passwordHash: "teacher123" },
  { id: "user-s1", email: "david@school.com", name: "David Alao", role: "student", passwordHash: "student123" },
  { id: "user-s2", email: "amara@school.com", name: "Amara Obi", role: "student", passwordHash: "student123" },
  { id: "user-s3", email: "tunde@school.com", name: "Tunde Bakare", role: "student", passwordHash: "student123" },
];

export const INITIAL_TEACHERS: Teacher[] = [
  {
    id: "teach-1",
    userId: "user-t1",
    name: "Mr. Chinedu Okafor",
    email: "okafor@school.com",
    phone: "+234 803 111 2222",
    qualification: "B.Sc. Ed. Mathematics (UNILAG)",
    assignments: [
      { classId: "class-j1", subjectId: "sub-math" },
      { classId: "class-j2", subjectId: "sub-math" },
      { classId: "class-s1", subjectId: "sub-phy" },
    ],
  },
  {
    id: "teach-2",
    userId: "user-t2",
    name: "Mrs. Funmi Adebayo",
    email: "adebayo@school.com",
    phone: "+234 802 333 4444",
    qualification: "B.A. Ed. English (UI)",
    assignments: [
      { classId: "class-j1", subjectId: "sub-eng" },
      { classId: "class-j1", subjectId: "sub-civ" },
      { classId: "class-j2", subjectId: "sub-eng" },
      { classId: "class-s1", subjectId: "sub-lit" },
    ],
  },
];

export const INITIAL_STUDENTS: Student[] = [
  {
    id: "stud-1",
    userId: "user-s1",
    admissionNo: "SAA/2023/001",
    name: "David Alao",
    gender: "Male",
    classId: "class-j1",
    dob: "2012-04-15",
    address: "15, Admiralty Way, Lekki Phase 1, Lagos",
    parentName: "Mr. Samuel Alao",
    parentPhone: "+234 805 555 6666",
    parentEmail: "samuel.alao@gmail.com",
    photoUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&h=150&fit=crop",
  },
  {
    id: "stud-2",
    userId: "user-s2",
    admissionNo: "SAA/2023/002",
    name: "Amara Obi",
    gender: "Female",
    classId: "class-j1",
    dob: "2012-09-22",
    address: "24, Chevron Drive, Lekki, Lagos",
    parentName: "Mrs. Ngozi Obi",
    parentPhone: "+234 812 777 8888",
    parentEmail: "ngozi.obi@yahoo.com",
    photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
  },
  {
    id: "stud-3",
    userId: "user-s3",
    admissionNo: "SAA/2023/003",
    name: "Tunde Bakare",
    gender: "Male",
    classId: "class-j1",
    dob: "2011-11-05",
    address: "8, Jakande Estate, Lekki, Lagos",
    parentName: "Chief Kola Bakare",
    parentPhone: "+234 809 999 0000",
    parentEmail: "kola.bakare@outlook.com",
    photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop",
  },
];

// Seed some results for session-2, term-3 (the current ones)
// Max CA: 30, Max Exam: 70
export const INITIAL_RESULTS: Result[] = [
  // David Alao (stud-1) results
  { id: "res-1", studentId: "stud-1", classId: "class-j1", subjectId: "sub-math", sessionId: "sess-2", termId: "term-3", caScore: 26, examScore: 61, totalScore: 87, grade: "A", remark: "Excellent, keep it up!", submitted: true, approved: true },
  { id: "res-2", studentId: "stud-1", classId: "class-j1", subjectId: "sub-eng", sessionId: "sess-2", termId: "term-3", caScore: 22, examScore: 54, totalScore: 76, grade: "A", remark: "Great command of English.", submitted: true, approved: true },
  { id: "res-3", studentId: "stud-1", classId: "class-j1", subjectId: "sub-sci", sessionId: "sess-2", termId: "term-3", caScore: 18, examScore: 45, totalScore: 63, grade: "B", remark: "Very good performance.", submitted: true, approved: true },
  { id: "res-4", studentId: "stud-1", classId: "class-j1", subjectId: "sub-civ", sessionId: "sess-2", termId: "term-3", caScore: 25, examScore: 48, totalScore: 73, grade: "A", remark: "Excellent understanding.", submitted: true, approved: true },

  // Amara Obi (stud-2) results
  { id: "res-5", studentId: "stud-2", classId: "class-j1", subjectId: "sub-math", sessionId: "sess-2", termId: "term-3", caScore: 28, examScore: 65, totalScore: 93, grade: "A", remark: "Brilliant mind, outstanding!", submitted: true, approved: true },
  { id: "res-6", studentId: "stud-2", classId: "class-j1", subjectId: "sub-eng", sessionId: "sess-2", termId: "term-3", caScore: 25, examScore: 58, totalScore: 83, grade: "A", remark: "Superb communication skills.", submitted: true, approved: true },
  { id: "res-7", studentId: "stud-2", classId: "class-j1", subjectId: "sub-sci", sessionId: "sess-2", termId: "term-3", caScore: 22, examScore: 50, totalScore: 72, grade: "A", remark: "Wonderful result.", submitted: true, approved: true },
  { id: "res-8", studentId: "stud-2", classId: "class-j1", subjectId: "sub-civ", sessionId: "sess-2", termId: "term-3", caScore: 24, examScore: 52, totalScore: 76, grade: "A", remark: "Excellent work.", submitted: true, approved: true },

  // Tunde Bakare (stud-3) results
  { id: "res-9", studentId: "stud-3", classId: "class-j1", subjectId: "sub-math", sessionId: "sess-2", termId: "term-3", caScore: 15, examScore: 32, totalScore: 47, grade: "D", remark: "Fair effort, needs more practice.", submitted: true, approved: true },
  { id: "res-10", studentId: "stud-3", classId: "class-j1", subjectId: "sub-eng", sessionId: "sess-2", termId: "term-3", caScore: 18, examScore: 36, totalScore: 54, grade: "C", remark: "Good result, can do better.", submitted: true, approved: false }, // Teacher submitted but admin not yet approved for demo
  { id: "res-11", studentId: "stud-3", classId: "class-j1", subjectId: "sub-sci", sessionId: "sess-2", termId: "term-3", caScore: 14, examScore: 28, totalScore: 42, grade: "E", remark: "Pass. Needs intensive study.", submitted: false, approved: false }, // Not yet submitted (draft)
  { id: "res-12", studentId: "stud-3", classId: "class-j1", subjectId: "sub-civ", sessionId: "sess-2", termId: "term-3", caScore: 20, examScore: 41, totalScore: 61, grade: "B", remark: "Very good performance.", submitted: true, approved: true },
];

export const INITIAL_ATTENDANCE: Attendance[] = [
  { id: "att-1", studentId: "stud-1", sessionId: "sess-2", termId: "term-3", totalDays: 60, daysPresent: 57 },
  { id: "att-2", studentId: "stud-2", sessionId: "sess-2", termId: "term-3", totalDays: 60, daysPresent: 60 },
  { id: "att-3", studentId: "stud-3", sessionId: "sess-2", termId: "term-3", totalDays: 60, daysPresent: 48 },
];

export const INITIAL_COMMENTS: TermComment[] = [
  {
    id: "comm-1",
    studentId: "stud-1",
    sessionId: "sess-2",
    termId: "term-3",
    teacherComment: "David is an active and enthusiastic learner. He shows excellent understanding in Mathematics and is highly respectful.",
    principalComment: "An outstanding report card. David has shown great character and academic dedication. Keep it up!",
  },
  {
    id: "comm-2",
    studentId: "stud-2",
    sessionId: "sess-2",
    termId: "term-3",
    teacherComment: "Amara is a brilliant and exceptional student. She consistently tops her class and leads class discussions with maturity.",
    principalComment: "Exceptional performance! Amara is a shining star of this academy. We are very proud of her.",
  },
  {
    id: "comm-3",
    studentId: "stud-3",
    sessionId: "sess-2",
    termId: "term-3",
    teacherComment: "Tunde is a friendly student but easily distracted. He needs to sit up in Mathematics and Science subjects.",
    principalComment: "A average performance. Tunde has potential to excel if he curtails playfulness and focuses on his studies.",
  },
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  { id: "log-1", action: "System Initialized", details: "Initial database seed completed successfully.", user: "System", role: "system", timestamp: "2025-05-20T08:00:00.000Z" },
  { id: "log-2", action: "User Login", details: "Admin logged into the system.", user: "admin@school.com", role: "admin", timestamp: "2025-05-29T10:15:30.000Z" },
  { id: "log-3", action: "Scores Uploaded", details: "Mr. Chinedu Okafor uploaded Mathematics scores for JSS 1.", user: "okafor@school.com", role: "teacher", timestamp: "2025-05-29T14:22:10.000Z" },
];

// Helper functions for score calculations
export function calculateGrade(total: number): { grade: string; remark: string } {
  if (total >= 70) return { grade: "A", remark: "Excellent" };
  if (total >= 60) return { grade: "B", remark: "Very Good" };
  if (total >= 50) return { grade: "C", remark: "Good" };
  if (total >= 45) return { grade: "D", remark: "Fair" };
  if (total >= 40) return { grade: "E", remark: "Pass" };
  return { grade: "F", remark: "Fail" };
}

// Memory database implementation with local storage sync
export class MockDatabase {
  users: User[] = [];
  classes: Class[] = [];
  subjects: Subject[] = [];
  sessions: Session[] = [];
  terms: Term[] = [];
  teachers: Teacher[] = [];
  students: Student[] = [];
  results: Result[] = [];
  attendance: Attendance[] = [];
  comments: TermComment[] = [];
  schoolSettings: SchoolSettings = DEFAULT_SCHOOL_SETTINGS;
  auditLogs: AuditLog[] = [];

  constructor() {
    this.loadFromStorage();
  }

  loadFromStorage() {
    const data = localStorage.getItem("sms_db");
    if (data) {
      try {
        const parsed = JSON.parse(data);
        this.users = parsed.users || INITIAL_USERS;
        this.classes = parsed.classes || INITIAL_CLASSES;
        this.subjects = parsed.subjects || INITIAL_SUBJECTS;
        this.sessions = parsed.sessions || INITIAL_SESSIONS;
        this.terms = parsed.terms || INITIAL_TERMS;
        this.teachers = parsed.teachers || INITIAL_TEACHERS;
        this.students = parsed.students || INITIAL_STUDENTS;
        this.results = parsed.results || INITIAL_RESULTS;
        this.attendance = parsed.attendance || INITIAL_ATTENDANCE;
        this.comments = parsed.comments || INITIAL_COMMENTS;
        this.schoolSettings = parsed.schoolSettings || DEFAULT_SCHOOL_SETTINGS;
        this.auditLogs = parsed.auditLogs || INITIAL_AUDIT_LOGS;
      } catch (e) {
        console.error("Failed to parse local storage sms_db, resetting...", e);
        this.resetToDefault();
      }
    } else {
      this.resetToDefault();
    }
  }

  saveToStorage() {
    const data = {
      users: this.users,
      classes: this.classes,
      subjects: this.subjects,
      sessions: this.sessions,
      terms: this.terms,
      teachers: this.teachers,
      students: this.students,
      results: this.results,
      attendance: this.attendance,
      comments: this.comments,
      schoolSettings: this.schoolSettings,
      auditLogs: this.auditLogs,
    };
    localStorage.setItem("sms_db", JSON.stringify(data));
  }

  resetToDefault() {
    this.users = [...INITIAL_USERS];
    this.classes = [...INITIAL_CLASSES];
    this.subjects = [...INITIAL_SUBJECTS];
    this.sessions = [...INITIAL_SESSIONS];
    this.terms = [...INITIAL_TERMS];
    this.teachers = JSON.parse(JSON.stringify(INITIAL_TEACHERS));
    this.students = JSON.parse(JSON.stringify(INITIAL_STUDENTS));
    this.results = JSON.parse(JSON.stringify(INITIAL_RESULTS));
    this.attendance = JSON.parse(JSON.stringify(INITIAL_ATTENDANCE));
    this.comments = JSON.parse(JSON.stringify(INITIAL_COMMENTS));
    this.schoolSettings = { ...DEFAULT_SCHOOL_SETTINGS };
    this.auditLogs = [...INITIAL_AUDIT_LOGS];
    this.saveToStorage();
  }

  log(action: string, details: string, user: string, role: string) {
    const newLog: AuditLog = {
      id: "log-" + Date.now(),
      action,
      details,
      user,
      role,
      timestamp: new Date().toISOString(),
    };
    this.auditLogs.unshift(newLog); // Put new logs at the top
    this.saveToStorage();
  }

  // Get current active session
  getCurrentSession() {
    return this.sessions.find(s => s.isCurrent) || this.sessions[this.sessions.length - 1];
  }

  // Get current active term
  getCurrentTerm() {
    return this.terms.find(t => t.isCurrent) || this.terms[this.terms.length - 1];
  }

  // Class Position Calculation Algorithm
  // Calculates student average scores and assigns position (e.g. 1st, 2nd, 3rd...) in their class
  getClassRankings(classId: string, sessionId: string, termId: string) {
    // Get all students in this class
    const classStudents = this.students.filter(s => s.classId === classId);
    
    // For each student, get approved results for this session and term
    const studentAverages = classStudents.map(student => {
      const studentResults = this.results.filter(
        r => r.studentId === student.id && 
             r.classId === classId && 
             r.sessionId === sessionId && 
             r.termId === termId &&
             r.approved // Only count approved results
      );

      const totalScore = studentResults.reduce((sum, r) => sum + r.totalScore, 0);
      const count = studentResults.length;
      const average = count > 0 ? Number((totalScore / count).toFixed(2)) : 0;

      return {
        studentId: student.id,
        name: student.name,
        totalScore,
        count,
        average,
      };
    });

    // Sort students by average descending
    const sorted = [...studentAverages].sort((a, b) => b.average - a.average);

    // Assign rank (handling ties)
    const rankings: { [studentId: string]: { rank: number; suffix: string; average: number; totalSubjects: number } } = {};
    
    let currentRank = 1;
    for (let i = 0; i < sorted.length; i++) {
      if (i > 0 && sorted[i].average < sorted[i - 1].average) {
        currentRank = i + 1;
      }
      
      // Determine rank suffix
      let suffix = "th";
      const r = currentRank % 10;
      const r100 = currentRank % 100;
      if (r === 1 && r100 !== 11) suffix = "st";
      else if (r === 2 && r100 !== 12) suffix = "nd";
      else if (r === 3 && r100 !== 13) suffix = "rd";

      rankings[sorted[i].studentId] = {
        rank: currentRank,
        suffix: `${currentRank}${suffix}`,
        average: sorted[i].average,
        totalSubjects: sorted[i].count,
      };
    }

    return rankings;
  }
}
