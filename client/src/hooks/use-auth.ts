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
  const auth = useMemo(() => firebaseAuth(), []);
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setInitializing(false);
    });
    return () => unsub();
  }, [auth]);

  const login = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const res = await signInWithEmailAndPassword(auth, email, password);
      return res.user;
    },
  });

  const signup = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const res = await createUserWithEmailAndPassword(auth, email, password);
      return res.user;
    },
  });

  const logout = useMutation({
    mutationFn: async () => {
      await signOut(auth);
    },
  });

  return {
    user,
    initializing,
    login,
    signup,
    logout,
  };
}
