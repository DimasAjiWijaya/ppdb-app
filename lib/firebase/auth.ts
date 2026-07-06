// ============================================================
// Firebase Authentication Helpers
// ============================================================

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
  updateProfile,
} from "firebase/auth";
import { auth, db } from "./firebaseConfig";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { PPDBUser, UserRole } from "../types";

// ---- Register ----
export async function registerUser(
  email: string,
  password: string,
  displayName: string,
  role: UserRole = "student"
): Promise<PPDBUser> {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName });

  const userData: Omit<PPDBUser, "uid"> = {
    email,
    displayName,
    role,
    createdAt: serverTimestamp() as any,
  };

  await setDoc(doc(db, "users", cred.user.uid), userData);

  return { uid: cred.user.uid, ...userData } as PPDBUser;
}

// ---- Login ----
export async function loginUser(
  email: string,
  password: string
): Promise<{ user: User; ppdbUser: PPDBUser }> {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const snap = await getDoc(doc(db, "users", cred.user.uid));

  if (!snap.exists()) {
    throw new Error("User profile not found in Firestore.");
  }

  return { user: cred.user, ppdbUser: snap.data() as PPDBUser };
}

// ---- Sign Out ----
export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

// ---- Get Current User Role ----
export async function getUserRole(uid: string): Promise<UserRole | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return (snap.data() as PPDBUser).role;
}

// ---- Auth State Observer ----
export function onAuthChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}
