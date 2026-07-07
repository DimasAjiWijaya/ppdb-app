"use client";

import { useEffect, useState } from "react";
import { getAllApplications, getAdminStats } from "@/lib/firebase/firestore";
import { Application } from "@/lib/types";

export function useAdmin() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState({
    totalApplicants: 0,
    pendingVerification: 0,
    verifiedStudents: 0,
    totalRevenue: 0,
    gradeACount: 0,
    gradeBCount: 0,
    gagalCount: 0,
  });
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    const [apps, s] = await Promise.all([getAllApplications(), getAdminStats()]);
    setApplications(apps);
    setStats(s);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  return { applications, stats, loading, refresh };
}
