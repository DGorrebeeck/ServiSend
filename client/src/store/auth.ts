import { Session } from "@supabase/supabase-js";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { supabase } from "../lib/supabase";

interface AuthState {
  session: Session | null;
  initializing: boolean;
  isSuperAdmin: boolean;
  setSession: (session: Session | null) => void;
  clearSession: () => void;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      initializing: true,
      isSuperAdmin: false,
      setSession: (session) => set({
        session,
        initializing: false,
        isSuperAdmin: session?.user?.app_metadata?.is_superadmin === true,
      }),
      clearSession: () => set({ session: null, initializing: false, isSuperAdmin: false }),
      signOut: async () => {
        await supabase.auth.signOut();
        set({ session: null, initializing: false, isSuperAdmin: false });
      },
    }),
    {
      name: "servisend-auth",
      partialize: (state) => ({ session: state.session }),
    }
  )
);

// Supabase fires this once on load with the current session (or null),
// then again on every sign-in / sign-out / token refresh.
supabase.auth.onAuthStateChange((_event, session) => {
  useAuthStore.getState().setSession(session);
});
