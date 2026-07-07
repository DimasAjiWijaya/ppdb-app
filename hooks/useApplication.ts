"use client";

import { useEffect, useState } from "react";
import {
  getApplication,
  getApplicationByUserId,
  getPaymentsByApplication,
} from "@/lib/firebase/firestore";
import { Application, Payment } from "@/lib/types";

export function useApplication(userId: string | undefined) {
  const [application, setApplication] = useState<Application | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    let mounted = true;

    async function load() {
      try {
        const app = await getApplicationByUserId(userId!);
        if (mounted) {
          setApplication(app);
          if (app) {
            const pmts = await getPaymentsByApplication(app.id);
            if (mounted) setPayments(pmts);
          }
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => { mounted = false; };
  }, [userId]);

  const refresh = async () => {
    if (!userId) return;
    const app = await getApplicationByUserId(userId);
    setApplication(app);
    if (app) {
      const pmts = await getPaymentsByApplication(app.id);
      setPayments(pmts);
    }
  };

  return { application, payments, loading, refresh };
}
