// ============================================================
// Firestore CRUD Helpers
// ============================================================

import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
  writeBatch,
  onSnapshot,
  QuerySnapshot,
  DocumentData,
} from "firebase/firestore";
import { db } from "./firebaseConfig";
import {
  Application,
  Payment,
  Score,
  PPDBUser,
  ApplicationStatus,
  Major,
  PersonalInfo,
  AcademicHistory,
  Documents,
} from "../types";
import { getWaveInfo } from "../wave";
import { routeByScore } from "../grading";

// ============================================================
// Applications
// ============================================================

export async function createApplication(
  userId: string,
  major: Major,
  personalInfo: PersonalInfo
): Promise<string> {
  const waveInfo = getWaveInfo();
  const count = await getApplicationCount();

  const regId = `PPDB-${new Date().getFullYear()}-${String(count + 1).padStart(3, "0")}`;

  const appData: Omit<Application, "id"> = {
    userId,
    registrationId: regId,
    wave: waveInfo.wave,
    registrationFee: waveInfo.fee,
    status: "draft",
    internalGrade: null,
    classAssignment: null,
    major,
    personalInfo,
    academicHistory: { gpa: "", schoolType: "", graduationYear: "" },
    documents: { kk: "", ijazah: "", foto: "", aktaLahir: "" },
    examDate: null,
    examScore: null,
    createdAt: serverTimestamp() as unknown as Timestamp,
    updatedAt: serverTimestamp() as unknown as Timestamp,
  };

  const docRef = await addDoc(collection(db, "applications"), appData);

  // Link application to user
  await updateDoc(doc(db, "users", userId), { applicationId: docRef.id });

  // Create registration payment
  await createPayment(docRef.id, "registration", waveInfo.fee, [
    { label: "Biaya Pendaftaran", amount: waveInfo.fee },
  ]);

  return docRef.id;
}

export async function getApplication(appId: string): Promise<Application | null> {
  const snap = await getDoc(doc(db, "applications", appId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Application;
}

export async function getApplicationByUserId(
  userId: string
): Promise<Application | null> {
  const q = query(
    collection(db, "applications"),
    where("userId", "==", userId),
    limit(1)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as Application;
}

export async function getAllApplications(): Promise<Application[]> {
  const snap = await getDocs(
    query(collection(db, "applications"), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Application));
}

export async function updateApplicationStatus(
  appId: string,
  status: ApplicationStatus
): Promise<void> {
  await updateDoc(doc(db, "applications", appId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function updateApplicationPersonalInfo(
  appId: string,
  personalInfo: PersonalInfo
): Promise<void> {
  await updateDoc(doc(db, "applications", appId), {
    personalInfo,
    updatedAt: serverTimestamp(),
  });
}

export async function updateApplicationAcademicHistory(
  appId: string,
  academicHistory: AcademicHistory
): Promise<void> {
  await updateDoc(doc(db, "applications", appId), {
    academicHistory,
    updatedAt: serverTimestamp(),
  });
}

export async function updateApplicationDocuments(
  appId: string,
  documents: Documents
): Promise<void> {
  await updateDoc(doc(db, "applications", appId), {
    documents,
    updatedAt: serverTimestamp(),
  });
}

export async function submitApplication(appId: string): Promise<void> {
  const waveInfo = getWaveInfo();
  await updateDoc(doc(db, "applications", appId), {
    status: "pending_verification",
    examDate: Timestamp.fromDate(waveInfo.examDate),
    updatedAt: serverTimestamp(),
  });
}

// Admin: verify a document
export async function verifyApplication(appId: string): Promise<void> {
  await updateDoc(doc(db, "applications", appId), {
    status: "verified",
    updatedAt: serverTimestamp(),
  });
}

// Admin: enter exam score and auto-route
export async function gradeApplication(
  appId: string,
  score: number,
  adminUid: string
): Promise<void> {
  const result = routeByScore(score);

  const batch = writeBatch(db);

  batch.update(doc(db, "applications", appId), {
    examScore: score,
    internalGrade: result.internalGrade,
    classAssignment: result.classAssignment,
    status: result.publicStatus === "accepted" ? "exam_scheduled" : "rejected",
    updatedAt: serverTimestamp(),
  });

  const scoreRef = doc(collection(db, "scores"));
  batch.set(scoreRef, {
    applicationId: appId,
    examDate: serverTimestamp(),
    rawScore: score,
    internalGrade: result.internalGrade,
    gradedBy: adminUid,
    gradedAt: serverTimestamp(),
  });

  await batch.commit();
}

// Admin: announce result and unlock fee breakdown
export async function announceResult(appId: string): Promise<void> {
  const app = await getApplication(appId);
  if (!app) return;

  if (app.internalGrade === "Gagal") {
    await updateApplicationStatus(appId, "rejected");
    return;
  }

  await updateDoc(doc(db, "applications", appId), {
    status: "accepted",
    updatedAt: serverTimestamp(),
  });

  // Create tuition payment
  await createPayment(appId, "tuition", 8750000, [
    { label: "Uang Pangkal / Gedung", amount: 5000000 },
    { label: "SPP Bulan Pertama", amount: 500000 },
    { label: "Seragam & Atribut", amount: 1500000 },
    { label: "Buku & Modul Ajar", amount: 750000 },
    { label: "Kegiatan MOS / MPLS", amount: 500000 },
    { label: "Asuransi Siswa", amount: 500000 },
  ]);
}

// Bulk auto-approve all pending
export async function bulkApproveAllPending(): Promise<void> {
  const q = query(
    collection(db, "applications"),
    where("status", "==", "pending_verification")
  );
  const snap = await getDocs(q);
  const batch = writeBatch(db);
  snap.docs.forEach((d) => {
    batch.update(d.ref, { status: "verified", updatedAt: serverTimestamp() });
  });
  await batch.commit();
}

// Bulk generate random scores for verified applications
export async function bulkGenerateScores(adminUid: string): Promise<void> {
  const { generateRandomScore } = await import("../grading");
  const q = query(
    collection(db, "applications"),
    where("status", "==", "verified")
  );
  const snap = await getDocs(q);
  const batch = writeBatch(db);

  snap.docs.forEach((d) => {
    const score = generateRandomScore("mix");
    const result = routeByScore(score);
    batch.update(d.ref, {
      examScore: score,
      internalGrade: result.internalGrade,
      classAssignment: result.classAssignment,
      status: result.publicStatus === "accepted" ? "exam_scheduled" : "rejected",
      updatedAt: serverTimestamp(),
    });
  });

  await batch.commit();
}

// ============================================================
// Payments
// ============================================================

export async function createPayment(
  applicationId: string,
  type: "registration" | "tuition",
  amount: number,
  breakdown: { label: string; amount: number }[]
): Promise<string> {
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 7); // 7-day due

  const paymentData = {
    applicationId,
    type,
    amount,
    breakdown,
    status: "pending",
    dueDate: Timestamp.fromDate(dueDate),
    paidAt: null,
    proofUrl: null,
    createdAt: serverTimestamp(),
  };

  const ref = await addDoc(collection(db, "payments"), paymentData);
  return ref.id;
}

export async function getPaymentsByApplication(
  applicationId: string
): Promise<Payment[]> {
  const q = query(
    collection(db, "payments"),
    where("applicationId", "==", applicationId)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Payment));
}

export async function markPaymentAsPaid(paymentId: string): Promise<void> {
  await updateDoc(doc(db, "payments", paymentId), {
    status: "paid",
    paidAt: serverTimestamp(),
  });
}

// ============================================================
// Admin Stats
// ============================================================

export async function getAdminStats() {
  const allApps = await getAllApplications();

  const totalRevenue = allApps.reduce(
    (sum, a) => (a.status !== "draft" ? sum + a.registrationFee : sum),
    0
  );

  return {
    totalApplicants: allApps.length,
    pendingVerification: allApps.filter(
      (a) => a.status === "pending_verification"
    ).length,
    verifiedStudents: allApps.filter(
      (a) =>
        a.status === "verified" ||
        a.status === "exam_scheduled" ||
        a.status === "accepted"
    ).length,
    totalRevenue,
    gradeACount: allApps.filter((a) => a.internalGrade === "Lulus_Grade_A").length,
    gradeBCount: allApps.filter((a) => a.internalGrade === "Lulus_Grade_B").length,
    gagalCount: allApps.filter((a) => a.internalGrade === "Gagal").length,
  };
}

// ============================================================
// Helpers
// ============================================================

async function getApplicationCount(): Promise<number> {
  const snap = await getDocs(collection(db, "applications"));
  return snap.size;
}

// Seed demo data (used by mock login / simulator)
export async function seedDemoData(studentUid: string): Promise<void> {
  // Check if user already has an application
  const existing = await getApplicationByUserId(studentUid);
  if (existing) return;

  const waveInfo = getWaveInfo();
  const regId = `PPDB-${new Date().getFullYear()}-001`;

  const appData: Omit<Application, "id"> = {
    userId: studentUid,
    registrationId: regId,
    wave: waveInfo.wave,
    registrationFee: waveInfo.fee,
    status: "pending_verification",
    internalGrade: null,
    classAssignment: null,
    major: "Software Engineering",
    personalInfo: {
      fullName: "Dimas Saputra",
      birthDate: "2008-05-14",
      schoolOrigin: "SMP Negeri 1 Jakarta",
      nisn: "008123456789",
      phone: "+62 812-3456-7890",
    },
    academicHistory: {
      gpa: "88.5",
      schoolType: "SMP Negeri",
      graduationYear: "2024",
    },
    documents: {
      kk: "https://example.com/kk.pdf",
      ijazah: "https://example.com/ijazah.pdf",
      foto: "https://example.com/foto.jpg",
      aktaLahir: "https://example.com/akta.pdf",
    },
    examDate: Timestamp.fromDate(waveInfo.examDate),
    examScore: null,
    createdAt: serverTimestamp() as unknown as Timestamp,
    updatedAt: serverTimestamp() as unknown as Timestamp,
  };

  const docRef = await addDoc(collection(db, "applications"), appData);
  await updateDoc(doc(db, "users", studentUid), { applicationId: docRef.id });

  await createPayment(docRef.id, "registration", waveInfo.fee, [
    { label: "Biaya Pendaftaran", amount: waveInfo.fee },
  ]);
}
