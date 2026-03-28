import { useEffect, useMemo, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { useMutation } from "@tanstack/react-query";
import { firebaseAuth } from "@/hooks/use-firebase";

export function useAuth() {
  const auth = useMemo(() => {
    try {
      return firebaseAuth();
    } catch {
      return null;
    }
  }, []);
  const [user, setUser] = useState<User | null>(auth?.currentUser ?? null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    if (!auth) {
      setUser(null);
      setInitializing(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setInitializing(false);
    });
    return () => unsub();
  }, [auth]);

  const login = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      if (!auth) throw new Error("Firebase is not configured.");
      const res = await signInWithEmailAndPassword(auth, email, password);
      return res.user;
    },
  });

  const signup = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      if (!auth) throw new Error("Firebase is not configured.");
      const res = await createUserWithEmailAndPassword(auth, email, password);
      // Sign out immediately after creating account to force manual sign-in
      await signOut(auth);
      return res.user;
    },
  });

  const logout = useMutation({
    mutationFn: async () => {
      if (!auth) return;
      await signOut(auth);
    },
  });

  return {
    user,
    initializing,
    isConfigured: !!auth,
    login,
    signup,
    logout,
  };
}
