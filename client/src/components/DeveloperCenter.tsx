import React, { useState } from "react";
import { Copy, Check, Server, Database, Code, Shield, Cpu, ExternalLink } from "lucide-react";

export default function DeveloperCenter() {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const handleCopy = (text: string, section: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const prismaSchema = `// prisma/schema.prisma

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  ADMIN
  TEACHER
  STUDENT
}

enum Gender {
  MALE
  FEMALE
}

model User {
  id           String    @id @default(uuid())
  email        String    @unique
  name         String
  passwordHash String
  role         Role      @default(STUDENT)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
  
  // Relations
  teacher      Teacher?
  student      Student?
  auditLogs    AuditLog[]
}

model Session {
  id        String    @id @default(uuid())
  name      String    @unique // e.g. "2024/2025"
  isCurrent Boolean   @default(false)
  createdAt DateTime  @default(now())
  
  // Relations
  results     Result[]
  attendance  Attendance[]
  comments    TermComment[]
}

model Term {
  id        String    @id @default(uuid())
  name      String    // e.g. "1st Term", "2nd Term", "3rd Term"
  isCurrent Boolean   @default(false)
  createdAt DateTime  @default(now())
  
  // Relations
  results     Result[]
  attendance  Attendance[]
  comments    TermComment[]
  
  @@unique([name, isCurrent])
}

model Class {
  id        String    @id @default(uuid())
  name      String    @unique // e.g. "JSS 1", "SSS 3"
  createdAt DateTime  @default(now())
  
  // Relations
  students           Student[]
  teacherAssignments TeacherAssignment[]
  results            Result[]
}

model Subject {
  id        String    @id @default(uuid())
  name      String    @unique // e.g. "Mathematics"
  code      String    @unique // e.g. "MTH"
  createdAt DateTime  @default(now())
  
  // Relations
  teacherAssignments TeacherAssignment[]
  results            Result[]
}

model Teacher {
  id            String    @id @default(uuid())
  userId        String    @unique
  user          User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  phone         String?
  qualification String?
  createdAt     DateTime  @default(now())
  
  // Relations
  assignments   TeacherAssignment[]
}

model TeacherAssignment {
  id        String   @id @default(uuid())
  teacherId String
  teacher   Teacher  @relation(fields: [teacherId], references: [id], onDelete: Cascade)
  classId   String
  class     Class    @relation(fields: [classId], references: [id], onDelete: Cascade)
  subjectId String
  subject   Subject  @relation(fields: [subjectId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@unique([teacherId, classId, subjectId])
}

model Student {
  id          String   @id @default(uuid())
  userId      String   @unique
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  admissionNo String   @unique // e.g. "SCH/2024/001"
  gender      Gender
  dob         DateTime
  address     String?
  parentName  String
  parentPhone String
  parentEmail String?
  photoUrl    String?
  classId     String
  class       Class    @relation(fields: [classId], references: [id])
  createdAt   DateTime @default(now())

  // Relations
  results     Result[]
  attendance  Attendance[]
  comments    TermComment[]
}

model Result {
  id         String   @id @default(uuid())
  studentId  String
  student    Student  @relation(fields: [studentId], references: [id], onDelete: Cascade)
  classId    String
  class      Class    @relation(fields: [classId], references: [id])
  subjectId  String
  subject    Subject  @relation(fields: [subjectId], references: [id])
  sessionId  String
  session    Session  @relation(fields: [sessionId], references: [id])
  termId     String
  term       Term     @relation(fields: [termId], references: [id])
  caScore    Float    @default(0.0) // Max 30 or 40
  examScore  Float    @default(0.0) // Max 60 or 70
  totalScore Float    @default(0.0)
  grade      String   // A, B, C, D, E, F
  remark     String?  // e.g. "Excellent"
  submitted  Boolean  @default(false)
  approved   Boolean  @default(false)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@unique([studentId, classId, subjectId, sessionId, termId])
}

model Attendance {
  id          String   @id @default(uuid())
  studentId   String
  student     Student  @relation(fields: [studentId], references: [id], onDelete: Cascade)
  sessionId   String
  session     Session  @relation(fields: [sessionId], references: [id])
  termId      String
  term        Term     @relation(fields: [termId], references: [id])
  totalDays   Int      @default(60)
  daysPresent Int      @default(0)
  createdAt   DateTime @default(now())

  @@unique([studentId, sessionId, termId])
}

model TermComment {
  id             String   @id @default(uuid())
  studentId      String
  student        Student  @relation(fields: [studentId], references: [id], onDelete: Cascade)
  sessionId      String
  session        Session  @relation(fields: [sessionId], references: [id])
  termId         String
  term           Term     @relation(fields: [termId], references: [id])
  teacherComment String?  @db.Text
  principalComment String? @db.Text
  createdAt      DateTime @default(now())

  @@unique([studentId, sessionId, termId])
}

model SchoolSettings {
  id                    Int      @id @default(1)
  schoolName            String   @default("Apex International Academy")
  address               String   @db.Text
  phone                 String
  email                 String
  website               String?
  logoUrl               String?
  principalName         String
  principalSignatureUrl String?
  nextTermResumptionDate String?
  caMaxScore            Float    @default(30.0)
  examMaxScore          Float    @default(70.0)
}

model AuditLog {
  id        String   @id @default(uuid())
  action    String
  details   String   @db.Text
  userId    String?
  user      User?    @relation(fields: [userId], references: [id], onDelete: SetNull)
  role      String
  timestamp DateTime @default(now())
}`;

  const sqlSchema = `-- SQL DDL for School Management System

CREATE TABLE IF NOT EXISTS Users (
  id VARCHAR(191) PRIMARY KEY,
  email VARCHAR(191) UNIQUE NOT NULL,
  name VARCHAR(191) NOT NULL,
  passwordHash VARCHAR(191) NOT NULL,
  role ENUM('ADMIN', 'TEACHER', 'STUDENT') DEFAULT 'STUDENT',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Sessions (
  id VARCHAR(191) PRIMARY KEY,
  name VARCHAR(191) UNIQUE NOT NULL,
  isCurrent BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Terms (
  id VARCHAR(191) PRIMARY KEY,
  name VARCHAR(191) NOT NULL,
  isCurrent BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(name, isCurrent)
);

CREATE TABLE IF NOT EXISTS Classes (
  id VARCHAR(191) PRIMARY KEY,
  name VARCHAR(191) UNIQUE NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Subjects (
  id VARCHAR(191) PRIMARY KEY,
  name VARCHAR(191) UNIQUE NOT NULL,
  code VARCHAR(191) UNIQUE NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Teachers (
  id VARCHAR(191) PRIMARY KEY,
  userId VARCHAR(191) UNIQUE NOT NULL,
  phone VARCHAR(191),
  qualification VARCHAR(191),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS TeacherAssignments (
  id VARCHAR(191) PRIMARY KEY,
  teacherId VARCHAR(191) NOT NULL,
  classId VARCHAR(191) NOT NULL,
  subjectId VARCHAR(191) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (teacherId) REFERENCES Teachers(id) ON DELETE CASCADE,
  FOREIGN KEY (classId) REFERENCES Classes(id) ON DELETE CASCADE,
  FOREIGN KEY (subjectId) REFERENCES Subjects(id) ON DELETE CASCADE,
  UNIQUE(teacherId, classId, subjectId)
);

CREATE TABLE IF NOT EXISTS Students (
  id VARCHAR(191) PRIMARY KEY,
  userId VARCHAR(191) UNIQUE NOT NULL,
  admissionNo VARCHAR(191) UNIQUE NOT NULL,
  gender ENUM('MALE', 'FEMALE') NOT NULL,
  dob DATE NOT NULL,
  address TEXT,
  parentName VARCHAR(191) NOT NULL,
  parentPhone VARCHAR(191) NOT NULL,
  parentEmail VARCHAR(191),
  photoUrl TEXT,
  classId VARCHAR(191) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE,
  FOREIGN KEY (classId) REFERENCES Classes(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS Results (
  id VARCHAR(191) PRIMARY KEY,
  studentId VARCHAR(191) NOT NULL,
  classId VARCHAR(191) NOT NULL,
  subjectId VARCHAR(191) NOT NULL,
  sessionId VARCHAR(191) NOT NULL,
  termId VARCHAR(191) NOT NULL,
  caScore DOUBLE PRECISION DEFAULT 0.0,
  examScore DOUBLE PRECISION DEFAULT 0.0,
  totalScore DOUBLE PRECISION DEFAULT 0.0,
  grade VARCHAR(10) NOT NULL,
  remark VARCHAR(191),
  submitted BOOLEAN DEFAULT FALSE,
  approved BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (studentId) REFERENCES Students(id) ON DELETE CASCADE,
  FOREIGN KEY (classId) REFERENCES Classes(id) ON DELETE RESTRICT,
  FOREIGN KEY (subjectId) REFERENCES Subjects(id) ON DELETE RESTRICT,
  FOREIGN KEY (sessionId) REFERENCES Sessions(id) ON DELETE RESTRICT,
  FOREIGN KEY (termId) REFERENCES Terms(id) ON DELETE RESTRICT,
  UNIQUE(studentId, classId, subjectId, sessionId, termId)
);

CREATE TABLE IF NOT EXISTS Attendance (
  id VARCHAR(191) PRIMARY KEY,
  studentId VARCHAR(191) NOT NULL,
  sessionId VARCHAR(191) NOT NULL,
  termId VARCHAR(191) NOT NULL,
  totalDays INT DEFAULT 60,
  daysPresent INT DEFAULT 0,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (studentId) REFERENCES Students(id) ON DELETE CASCADE,
  FOREIGN KEY (sessionId) REFERENCES Sessions(id) ON DELETE RESTRICT,
  FOREIGN KEY (termId) REFERENCES Terms(id) ON DELETE RESTRICT,
  UNIQUE(studentId, sessionId, termId)
);

CREATE TABLE IF NOT EXISTS TermComments (
  id VARCHAR(191) PRIMARY KEY,
  studentId VARCHAR(191) NOT NULL,
  sessionId VARCHAR(191) NOT NULL,
  termId VARCHAR(191) NOT NULL,
  teacherComment TEXT,
  principalComment TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (studentId) REFERENCES Students(id) ON DELETE CASCADE,
  FOREIGN KEY (sessionId) REFERENCES Sessions(id) ON DELETE RESTRICT,
  FOREIGN KEY (termId) REFERENCES Terms(id) ON DELETE RESTRICT,
  UNIQUE(studentId, sessionId, termId)
);`;

  const expressApi = `// server/src/routes/result.routes.ts
import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateJWT, checkRole } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

// 1. Enter/Save Scores (Teacher only)
router.post("/save", authenticateJWT, checkRole(["TEACHER"]), async (req, res) => {
  const { studentId, classId, subjectId, caScore, examScore, remark } = req.body;
  const currentSession = await prisma.session.findFirst({ where: { isCurrent: true } });
  const currentTerm = await prisma.term.findFirst({ where: { isCurrent: true } });

  if (!currentSession || !currentTerm) {
    return res.status(400).json({ error: "Active academic session or term not found." });
  }

  const totalScore = parseFloat(caScore) + parseFloat(examScore);
  
  // Grading logic
  let grade = "F";
  if (totalScore >= 70) grade = "A";
  else if (totalScore >= 60) grade = "B";
  else if (totalScore >= 50) grade = "C";
  else if (totalScore >= 45) grade = "D";
  else if (totalScore >= 40) grade = "E";

  try {
    const result = await prisma.result.upsert({
      where: {
        studentId_classId_subjectId_sessionId_termId: {
          studentId,
          classId,
          subjectId,
          sessionId: currentSession.id,
          termId: currentTerm.id
        }
      },
      update: { caScore, examScore, totalScore, grade, remark, submitted: false },
      create: {
        studentId,
        classId,
        subjectId,
        sessionId: currentSession.id,
        termId: currentTerm.id,
        caScore,
        examScore,
        totalScore,
        grade,
        remark,
        submitted: false
      }
    });

    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Submit Results to Admin for Approval (Teacher only)
router.post("/submit-class", authenticateJWT, checkRole(["TEACHER"]), async (req, res) => {
  const { classId, subjectId } = req.body;
  const currentSession = await prisma.session.findFirst({ where: { isCurrent: true } });
  const currentTerm = await prisma.term.findFirst({ where: { isCurrent: true } });

  try {
    await prisma.result.updateMany({
      where: {
        classId,
        subjectId,
        sessionId: currentSession.id,
        termId: currentTerm.id
      },
      data: { submitted: true }
    });
    res.json({ success: true, message: "Class results submitted to Admin for approval." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Approve and Publish Results (Admin only)
router.post("/approve-publish", authenticateJWT, checkRole(["ADMIN"]), async (req, res) => {
  const { classId, sessionId, termId } = req.body;

  try {
    const updated = await prisma.result.updateMany({
      where: { classId, sessionId, termId, submitted: true },
      data: { approved: true }
    });

    res.json({ success: true, message: \`Successfully approved and published \${updated.count} records.\` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Calculate Class Rankings & Averages
export async function computeClassRankings(classId: string, sessionId: string, termId: string) {
  const students = await prisma.student.findMany({ where: { classId } });
  const rankings = [];

  for (const stud of students) {
    const results = await prisma.result.findMany({
      where: { studentId: stud.id, sessionId, termId, approved: true }
    });

    if (results.length === 0) continue;

    const total = results.reduce((sum, r) => sum + r.totalScore, 0);
    const avg = total / results.length;

    rankings.push({ studentId: stud.id, average: avg });
  }

  // Sort descending
  rankings.sort((a, b) => b.average - a.average);

  return rankings.map((r, idx) => ({
    studentId: r.studentId,
    average: r.average,
    position: idx + 1
  }));
}`;

  const currentTabCode = {
    prisma: prismaSchema,
    sql: sqlSchema,
    api: expressApi,
  };

  const [activeTab, setActiveTab] = useState<"prisma" | "sql" | "api">("prisma");

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-4 lg:p-6 print:hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Cpu size={160} />
        </div>
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 bg-blue-800/60 border border-blue-700 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-200">
            <Server size={12} /> Technical Reference Center
          </div>
          <h1 className="text-3xl font-bold tracking-tight">System Architecture & Codebase Blueprint</h1>
          <p className="text-blue-100 max-w-2xl text-sm leading-relaxed">
            This module provides the complete, production-ready specifications, database structures, and backend API routes required to scale this interactive frontend prototype into a full-scale Node.js + MySQL system.
          </p>
        </div>
      </div>

      {/* Grid of System Architecture Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex gap-4">
          <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-lg h-fit">
            <Cpu size={24} />
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-slate-900 dark:text-white text-sm">Frontend Architecture</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Vite + React 19 + TypeScript. Styled with Tailwind CSS v4. Rich components using Lucide Icons and Framer Motion.
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex gap-4">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg h-fit">
            <Server size={24} />
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-slate-900 dark:text-white text-sm">Express REST API Gateway</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Node.js + Express. JWT authentication, Argon2/bcrypt password hashing, role-based authorization middleware.
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex gap-4">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-lg h-fit">
            <Database size={24} />
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-slate-900 dark:text-white text-sm">Data Persistence Layer</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              MySQL database with Prisma ORM. Auto-generated migrations, strict foreign key constraints, and performance-optimized indexes.
            </p>
          </div>
        </div>
      </div>

      {/* Code / Schema Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
        {/* Tab Controls */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-2 justify-between items-center flex-wrap gap-2">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab("prisma")}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === "prisma"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Code size={14} /> Prisma Schema (ORM)
            </button>
            <button
              onClick={() => setActiveTab("sql")}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === "sql"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Database size={14} /> MySQL DDL (SQL)
            </button>
            <button
              onClick={() => setActiveTab("api")}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === "api"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Server size={14} /> Express API Controller
            </button>
          </div>

          <button
            onClick={() => handleCopy(currentTabCode[activeTab], activeTab)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-all"
          >
            {copiedSection === activeTab ? (
              <>
                <Check size={14} className="text-emerald-600" />
                <span className="text-emerald-600">Copied!</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>Copy Code</span>
              </>
            )}
          </button>
        </div>

        {/* Code Content */}
        <div className="p-4 overflow-auto max-h-[500px] bg-slate-950 text-slate-300 font-mono text-xs leading-relaxed">
          <pre>{currentTabCode[activeTab]}</pre>
        </div>
      </div>

      {/* Deployment & Production Guide */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Shield className="text-blue-600" size={20} /> Production Deployment Blueprint
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div className="space-y-2 border-r border-slate-100 dark:border-slate-800 pr-4 last:border-0">
            <div className="font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
              <span>1. Database Setup</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Deploy a cloud MySQL instance on <strong>Railway</strong>, <strong>Aiven</strong>, or <strong>PlanetScale</strong>. 
              Configure your connection string inside <code>.env</code>:
            </p>
            <div className="bg-slate-100 dark:bg-slate-950 p-2 rounded text-[10px] font-mono text-slate-600 dark:text-slate-400">
              DATABASE_URL="mysql://user:pass@host:3306/db"
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Run migrations to initialize tables:
              <code className="block mt-1 bg-slate-100 dark:bg-slate-950 p-1 rounded font-mono text-[10px]">npx prisma db push</code>
            </p>
          </div>

          <div className="space-y-2 border-r border-slate-100 dark:border-slate-800 pr-4 last:border-0">
            <div className="font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
              <span>2. Backend Server Deployment</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Deploy the Node.js/Express API to <strong>Render</strong> or <strong>Railway</strong>. Set the following environmental variables:
            </p>
            <div className="bg-slate-100 dark:bg-slate-950 p-2 rounded text-[10px] font-mono text-slate-600 dark:text-slate-400 space-y-1">
              <div>PORT=5000</div>
              <div>JWT_SECRET=super_secure_hash</div>
              <div>NODE_ENV=production</div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ensure CORS is configured to allow requests only from your verified frontend domain.
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <span>3. Frontend Deployment</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Deploy the Vite/Next.js client to <strong>Vercel</strong>. Link the project to your GitHub repository for continuous integration (CI/CD).
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
              Required build settings:
            </p>
            <div className="bg-slate-100 dark:bg-slate-950 p-2 rounded text-[10px] font-mono text-slate-600 dark:text-slate-400 space-y-0.5">
              <div>Build Command: <span className="text-blue-500">npm run build</span></div>
              <div>Output Directory: <span className="text-blue-500">dist</span></div>
              <div>API URL Env: <span className="text-blue-500">VITE_API_URL</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
