// ============================================================
// PPDB Online — Core TypeScript Types
// ============================================================

import { Timestamp } from "firebase/firestore";

// ------ User / Auth ------
export type UserRole = "student" | "admin";

export interface PPDBUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  applicationId?: string;
  createdAt: Timestamp;
}

// ------ Application Status State Machine ------
export type ApplicationStatus =
  | "draft"
  | "pending_verification"
  | "verified"
  | "exam_scheduled"
  | "accepted"
  | "rejected";

// Hidden from student — only visible on admin side
export type InternalGrade = "Lulus_Grade_A" | "Lulus_Grade_B" | "Gagal" | null;
export type ClassAssignment = "A" | "B" | null;

export type Major =
  | "Software Engineering"
  | "Hospitality"
  | "Graphic Design"
  | "Mechatronics";

// ------ Sub-documents ------
export interface PersonalInfo {
  fullName: string;
  birthDate: string;        // ISO date string
  schoolOrigin: string;
  nisn: string;
  phone: string;
}

export interface AcademicHistory {
  gpa: string;
  schoolType: string;
  graduationYear: string;
}

export interface Documents {
  kk: string;               // URL or mock path
  ijazah: string;
  foto: string;
  aktaLahir: string;
}

// ------ Application ------
export interface Application {
  id: string;
  userId: string;
  registrationId: string;   // e.g. "PPDB-2024-001"
  wave: 1 | 2;
  registrationFee: 30000 | 50000;
  status: ApplicationStatus;
  internalGrade: InternalGrade;   // NEVER expose to student UI
  classAssignment: ClassAssignment; // NEVER expose to student UI
  major: Major;
  personalInfo: PersonalInfo;
  academicHistory: AcademicHistory;
  documents: Documents;
  examDate: Timestamp | null;
  examScore: number | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ------ Payment ------
export type PaymentType = "registration" | "tuition";
export type PaymentStatus = "pending" | "paid" | "expired";

export interface PaymentBreakdownItem {
  label: string;
  amount: number;
}

export interface Payment {
  id: string;
  applicationId: string;
  type: PaymentType;
  amount: number;
  breakdown: PaymentBreakdownItem[];
  status: PaymentStatus;
  dueDate: Timestamp;
  paidAt: Timestamp | null;
  proofUrl: string | null;
}

// ------ Score ------
export interface Score {
  id: string;
  applicationId: string;
  examDate: Timestamp;
  rawScore: number;
  internalGrade: Exclude<InternalGrade, null>;
  gradedBy: string;
  gradedAt: Timestamp;
}

// ------ Wave Info ------
export interface WaveInfo {
  wave: 1 | 2;
  fee: 30000 | 50000;
  examDate: Date;
  label: string;
}

// ------ Admin Dashboard Stats ------
export interface AdminStats {
  totalApplicants: number;
  pendingVerification: number;
  verifiedStudents: number;
  totalRevenue: number;
  gradeACount: number;
  gradeBCount: number;
  gagalCount: number;
  waveLabel: string;
}

// ------ Routing Logic Panel ------
export interface RoutingStats {
  gradeACount: number;
  gradeBCount: number;
  gagalCount: number;
  gradeACapacity: number;
  gradeBCapacity: number;
}
