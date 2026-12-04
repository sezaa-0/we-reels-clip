"use client";

import type { Session, User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

import type { AppRole } from "@/lib/auth";
import { resolveRoleFromUser } from "@/lib/auth/redirect";
import { createClient } from "@/lib/supabase/client";
import { getClientAuthSession } from "@/lib/supabase/auth-session";

export type AuthSessionState = {
  status: "loading" | "authed" | "guest";
  session: Session | null;
  user: User | null;
  role: AppRole | null;
};

export function useAuthSession(): AuthSessionState {
  const [state, setState] = useState<AuthSessionState>({
    status: "loading",
    session: null,
    user: null,
    role: null,
  });

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    function applySession(session: Session | null) {
      if (!active) return;
      const user = session?.user ?? null;
      setState({
        status: user ? "authed" : "guest",
        session,
        user,
        role: user ? resolveRoleFromUser(user) : null,
      });
    }

    void getClientAuthSession().then(applySession);

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      applySession(session);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return state;
}
